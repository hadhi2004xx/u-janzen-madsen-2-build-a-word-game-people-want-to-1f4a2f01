// game.js — WORD AVALANCHE rules: type letters on the board, submit words,
// harvest tiles, keep the stack below the danger line.
// One engine, three modes (Classic / Blitz 90 / Zen) as parameter sets.
import {
  COLS, ROWS, TILE, CELL, BOARD_X, BOARD_Y, BOARD_W, BOARD_H,
  MODES, MODE_ORDER, MIN_WORD, MAX_GUESS, HINT_COST, MAX_COMBO_MULT,
  DANGER_FLASH_MS, BEST_KEY,
} from './config.js';
import { Board } from './board.js';
import { WORD_LIST, WORD_SET, isWord, wordScore } from './words.js';

// Longest words first: the hint finder returns the most valuable word the
// board can spell, not the shortest.
const WORDS_LONGEST_FIRST = WORD_LIST.slice().sort(
  (a, b) => b.length - a.length || (a < b ? -1 : 1),
);

export class Game {
  constructor(rng, sound) {
    this.rng = rng;
    this.sound = sound;
    this.board = new Board(rng);
    this.state = 'title'; // title | playing | paused | over
    this.modeIndex = 0;
    this.mode = MODES[MODE_ORDER[0]];
    this.now = 0; // game clock, ms (drives all timers: deterministic in shots)
    this.resetRun();
    this.best = 0;
    try { this.best = Number(window.localStorage.getItem(BEST_KEY) || 0) || 0; } catch (e) { /* no storage */ }
    this.muted = false;
  }

  get modeId() { return this.mode.id; }

  resetRun() {
    this.board.reset();
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.level = 1;
    this.wordsCleared = 0;
    this.lives = this.mode ? this.mode.lives : 3;
    this.timeLeft = this.mode ? this.mode.timeLimit : 0;
    this.guess = '';
    this.matched = [];
    this.missing = null;
    this.feedback = null;
    this.hintWord = null;
    this.hintUntil = 0;
    this.banner = null;
    this.particles = [];
    this.floats = [];
    this.wordsFound = [];
    this.longestWord = '';
    this.shake = 0;
    this.spawnTimer = 0.6;
    this.elapsed = 0;
    this.bonusTime = 0; // Blitz: seconds earned back by levelling up
    this.overReason = '';
    this.startedAt = 0;
  }

  fallSpeed() {
    return this.mode.fallSpeed * (1 + 0.12 * (this.level - 1));
  }

  spawnEvery() {
    return Math.max(0.5, this.mode.spawnEvery - 0.06 * (this.level - 1));
  }

  start(modeId) {
    this.mode = MODES[modeId] || MODES.classic;
    this.modeIndex = MODE_ORDER.indexOf(this.mode.id);
    this.resetRun();
    this.state = 'playing';
    this.startedAt = this.now;
    // Opening deal: two real words spread across the board, so the first
    // screen already shows playable letters.
    this.board.dealOpening(this.rng.pick(WORD_LIST.filter((w) => w.length === 5)));
    this.board.dealOpening(this.rng.pick(WORD_LIST.filter((w) => w.length === 4)));
    this.setFeedback('TYPE A WORD FROM THE BOARD — THEN ENTER', 'info');
  }

  setModeIndex(i) {
    this.modeIndex = ((i % MODE_ORDER.length) + MODE_ORDER.length) % MODE_ORDER.length;
    this.mode = MODES[MODE_ORDER[this.modeIndex]];
  }

  setFeedback(text, kind) {
    this.feedback = { text, kind: kind || 'info', until: this.now + 1800 };
  }

  setBanner(text) {
    this.banner = { text, until: this.now + 1600 };
  }

  addFloat(x, y, text, color) {
    // Every float anchors at the same point and stacks upward by its index
    // among live floats: fast successive clears (+points, then COMBO) print
    // as a tidy column instead of on top of each other.
    const stack = this.floats.length;
    const ax = BOARD_X + BOARD_W / 2;
    const ay = BOARD_Y + BOARD_H / 2 - 40 - stack * 30;
    this.floats.push({ x: ax, y: ay, text, color: color || '#F2F0EB', born: this.now, life: 1100 });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rng.next() * Math.PI * 2;
      const sp = 60 + this.rng.next() * 220;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        born: this.now, life: 450 + this.rng.next() * 350,
        color, size: 3 + this.rng.next() * 5,
      });
    }
  }

  burstTiles(tiles, color) {
    for (const t of tiles) {
      const r = Board.tileRect(t);
      this.burst(r.x + TILE / 2, r.y + TILE / 2, color, 7);
    }
  }

  // ---- input intents -------------------------------------------------
  typeLetter(ch) {
    if (this.state !== 'playing') return;
    if (this.guess.length >= MAX_GUESS) return;
    this.sound.resume();
    this.guess += ch;
    this.sound.key();
    this.refreshMatch();
  }

  backspaceGuess() {
    if (this.state !== 'playing') return;
    if (!this.guess) return;
    this.guess = this.guess.slice(0, -1);
    this.sound.backspace();
    this.refreshMatch();
  }

  clearGuess() {
    this.guess = '';
    this.refreshMatch();
  }

  refreshMatch() {
    if (!this.guess) { this.matched = []; this.missing = null; return; }
    const m = this.board.matchGuess(this.guess);
    this.matched = m.matched;
    this.missing = m.missing;
  }

  submitGuess() {
    if (this.state !== 'playing') return;
    const word = this.guess;
    if (word.length < MIN_WORD) {
      this.failGuess(`TOO SHORT — ${MIN_WORD}+ LETTERS`);
      return;
    }
    const m = this.board.matchGuess(word);
    if (m.missing) {
      this.failGuess(`NO "${m.missing}" ON THE BOARD`);
      return;
    }
    if (!isWord(word.toLowerCase())) {
      this.failGuess(`"${word}" IS NOT A WORD`);
      return;
    }
    // Success: harvest the matched tiles.
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const mult = Math.min(this.combo, MAX_COMBO_MULT);
    const points = wordScore(word.toLowerCase()) * word.length * mult;
    this.score += points;
    this.board.clearTiles(m.matched);
    this.burstTiles(m.matched, '#FF4F00');
    // A new clear replaces the old floats: the latest feedback is the one
    // that matters, and stacked generations print on top of each other.
    this.floats = [];
    this.addFloat(0, 0, `+${points}`, '#FFB000');
    if (mult > 1) this.addFloat(0, 0, `COMBO x${mult}`, '#FF4F00');
    this.sound.clear(this.combo);
    this.wordsCleared += 1;
    this.wordsFound.unshift(word);
    if (this.wordsFound.length > 6) this.wordsFound.pop();
    if (word.length > this.longestWord.length) this.longestWord = word;
    const newLevel = Math.floor(this.wordsCleared / this.mode.levelStep) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      // Blitz rewards the level-up with +5s: the clock is a resource too.
      if (this.mode.timeLimit > 0) {
        this.bonusTime += 5;
        this.setBanner(`LEVEL ${this.level} — FASTER! +5S`);
      } else {
        this.setBanner(`LEVEL ${this.level} — FASTER!`);
      }
      this.sound.levelUp();
    }
    this.guess = '';
    this.refreshMatch();
  }

  failGuess(text) {
    this.combo = 0;
    this.setFeedback(text, 'bad');
    this.sound.invalid();
    this.shake = 9;
    this.guess = '';
    this.refreshMatch();
  }

  useHint() {
    if (this.state !== 'playing') return;
    const word = this.findWordOnBoard();
    if (!word) {
      this.setFeedback('NO WORD ON THE BOARD — WAIT FOR LETTERS', 'info');
      return;
    }
    this.score = Math.max(0, this.score - HINT_COST);
    this.combo = 0;
    this.hintWord = word.toUpperCase();
    this.hintUntil = this.now + 4500;
    this.setFeedback(`HINT: ${this.hintWord}  (−${HINT_COST} PTS)`, 'info');
    this.sound.hint();
  }

  // Longest dictionary word whose letters are all on the board.
  // maxLen caps the word length: the shot driver prefers short words so
  // banking a few does not strip the board bare; the hint button (no cap)
  // still returns the most valuable word.
  findWordOnBoard(maxLen = 8) {
    const counts = this.board.letterCounts();
    for (const word of WORDS_LONGEST_FIRST) {
      if (word.length < MIN_WORD || word.length > maxLen) continue;
      const need = {};
      let ok = true;
      for (const ch of word) {
        need[ch] = (need[ch] || 0) + 1;
        if (need[ch] > (counts[ch.toUpperCase()] || 0)) { ok = false; break; }
      }
      if (ok) return word;
    }
    return null;
  }

  togglePause() {
    if (this.state === 'playing') { this.state = 'paused'; this.sound.click(); }
    else if (this.state === 'paused') { this.state = 'playing'; this.sound.click(); }
  }

  restart() {
    this.start(this.mode.id);
  }

  toggleMute() {
    this.muted = !this.muted;
    this.sound.setMuted(this.muted);
  }

  // ---- simulation ----------------------------------------------------
  update(dt) {
    this.now += dt * 1000;
    // Particles + floats always animate, even on title/over screens.
    this.updateFx(dt);
    if (this.feedback && this.now > this.feedback.until) this.feedback = null;
    if (this.banner && this.now > this.banner.until) this.banner = null;
    if (this.hintWord && this.now > this.hintUntil) this.hintWord = null;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.state !== 'playing') return;
    this.elapsed += dt;

    // Spawn.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.spawnEvery();
      this.board.spawnLetter();
    }
    // Fall.
    const dangers = this.board.update(dt, this.fallSpeed(), this.now);
    for (const col of dangers) this.onDanger(col);
    // Match follows the moving tiles.
    this.refreshMatch();
    // Blitz clock.
    if (this.mode.timeLimit > 0) {
      this.timeLeft = Math.max(0, this.mode.timeLimit - this.elapsed + this.bonusTime);
      if (this.timeLeft <= 0) this.endRound('TIME UP — BLITZ OVER');
    }
  }

  onDanger(col) {
    const cleared = this.board.clearTopTiles(col, 4);
    this.burstTiles(cleared, '#E5484D');
    this.board.dangerCol = col;
    this.board.dangerUntil = this.now + DANGER_FLASH_MS;
    this.shake = 12;
    if (this.mode.lives > 0) {
      this.lives -= 1;
      this.combo = 0;
      this.sound.lifeLost();
      this.setFeedback('DANGER LINE CROSSED — 1 LIFE LOST', 'bad');
      if (this.lives <= 0) {
        this.endRound('THE LETTERS REACHED THE TOP');
        return;
      }
    } else {
      this.setFeedback('COLUMN CLEARED AT THE DANGER LINE', 'info');
    }
  }

  endRound(reason) {
    this.state = 'over';
    this.overReason = reason;
    if (this.score > this.best) {
      this.best = this.score;
      try { window.localStorage.setItem(BEST_KEY, String(this.best)); } catch (e) { /* no storage */ }
    }
    this.sound.gameOver();
  }

  updateFx(dt) {
    const now = this.now;
    this.particles = this.particles.filter((p) => now - p.born < p.life);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
    }
    this.floats = this.floats.filter((f) => now - f.born < f.life);
    // Floats do NOT drift: they fade in place. Drifting floats from one
    // clear rise into the next clear's floats and print on top of them.
  }
}
