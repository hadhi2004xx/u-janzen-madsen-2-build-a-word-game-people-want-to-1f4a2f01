// board.js — the falling letter board: 7 columns, tiles fall, land, stack.
// Every spawned letter belongs to a real dictionary word, so the board is
// always solvable. A tile that arrives at a full column crosses the danger
// line instead of landing.
import {
  COLS, ROWS, TILE, CELL, BOARD_X, BOARD_Y,
} from './config.js';
import { SPAWN_WORDS } from './words.js';

let nextTileId = 1;

export class Board {
  constructor(rng) {
    this.rng = rng;
    this.tiles = []; // all live tiles {id, letter, col, y, targetY, state}
    this.stacks = Array.from({ length: COLS }, () => []);
    this.dangerCol = -1; // column currently flashing after a danger event
    this.dangerUntil = 0;
    this.spawnQueue = []; // letters of the current spawn word, shuffled
  }

  reset() {
    this.tiles = [];
    this.stacks = Array.from({ length: COLS }, () => []);
    this.dangerCol = -1;
    this.dangerUntil = 0;
    this.spawnQueue = [];
  }

  // How many tiles a column already owns (landed + still falling into it).
  assigned(col) {
    let n = this.stacks[col].length;
    for (const t of this.tiles) if (t.col === col && t.state === 'falling') n++;
    return n;
  }

  stackHeight(col) { return this.stacks[col].length; }

  // Drop one letter now. Letters come from a queue filled with one whole
  // dictionary word at a time, so every spawned word's letters all arrive
  // and the board always holds playable words. Tiles store UPPERCASE
  // letters: input, matching, hints and letter values all speak uppercase.
  spawnLetter() {
    if (this.spawnQueue.length === 0) {
      const word = this.rng.pick(SPAWN_WORDS);
      this.spawnQueue = this.rng.shuffled(word.split(''));
    }
    const letter = this.spawnQueue.shift().toUpperCase();
    const col = this.rng.int(COLS);
    const slot = this.assigned(col);
    const tile = {
      id: nextTileId++,
      letter,
      col,
      y: BOARD_Y - CELL,
      targetY: BOARD_Y + (ROWS - 1 - Math.min(slot, ROWS - 1)) * CELL,
      state: 'falling',
      doomed: slot >= ROWS,
      born: 0,
    };
    if (tile.doomed) tile.targetY = BOARD_Y - 4;
    this.tiles.push(tile);
    return tile;
  }

  // Drop a whole word's letters at once (opening deal): one letter per
  // column, so the first board always spells playable words.
  dealOpening(word) {
    const cols = this.rng.shuffled([0, 1, 2, 3, 4, 5, 6]);
    word.toUpperCase().split('').forEach((letter, i) => {
      const col = cols[i % COLS];
      const slot = this.assigned(col);
      this.tiles.push({
        id: nextTileId++,
        letter,
        col,
        y: BOARD_Y - CELL - i * 14,
        targetY: BOARD_Y + (ROWS - 1 - slot) * CELL,
        state: 'falling',
        doomed: false,
        born: 0,
      });
    });
  }

  // Move falling tiles toward their rest row. Returns columns where a doomed
  // tile crossed the danger line this tick.
  update(dt, fallSpeed, now) {
    const dangers = [];
    for (const t of this.tiles) {
      if (t.state !== 'falling') continue;
      t.y += fallSpeed * dt;
      if (t.y >= t.targetY) {
        t.y = t.targetY;
        if (t.doomed) {
          dangers.push(t.col);
          t.state = 'gone';
        } else {
          t.state = 'rest';
          // A tile re-falling after a clear is still in its stack array;
          // only add it when it is not there already, or the stack height
          // (and the danger math) inflates with duplicates.
          if (!this.stacks[t.col].includes(t)) this.stacks[t.col].push(t);
        }
      }
    }
    if (dangers.length) this.tiles = this.tiles.filter((t) => t.state !== 'gone');
    if (this.dangerCol >= 0 && now > this.dangerUntil) this.dangerCol = -1;
    return dangers;
  }

  // Greedy match: for each guessed letter in order, take the first unmatched
  // tile with that letter, scanning top row first, left column first.
  matchGuess(guess) {
    const used = new Set();
    const matched = [];
    const ordered = this.tiles.slice().sort((a, b) => {
      const ra = Math.round((a.y - BOARD_Y) / CELL);
      const rb = Math.round((b.y - BOARD_Y) / CELL);
      return ra - rb || a.col - b.col;
    });
    for (const ch of guess) {
      const tile = ordered.find((t) => t.letter === ch && !used.has(t.id));
      if (!tile) return { matched, missing: ch };
      used.add(tile.id);
      matched.push(tile);
    }
    return { matched, missing: null };
  }

  // Remove tiles (a cleared word or a danger clear) and let the tiles above
  // drop to fill the gaps.
  clearTiles(tiles) {
    const ids = new Set(tiles.map((t) => t.id));
    const cols = new Set(tiles.map((t) => t.col));
    this.tiles = this.tiles.filter((t) => !ids.has(t.id));
    for (const col of cols) {
      this.stacks[col] = this.stacks[col].filter((t) => !ids.has(t.id));
      // Re-stack: bottom tile sits on the floor, the rest above it.
      this.stacks[col].forEach((t, i) => {
        t.targetY = BOARD_Y + (ROWS - 1 - i) * CELL;
        if (t.y < t.targetY) t.state = 'falling';
      });
    }
  }

  // Remove the top n landed tiles of a column (the ones nearest the danger
  // line) and let the rest drop. Used by the danger event: losing a life
  // shatters the top of the stack, not the whole column, so the board stays
  // playable and a single crossing is not a wipe.
  clearTopTiles(col, n) {
    const stack = this.stacks[col];
    const cut = stack.slice(-n);
    this.clearTiles(cut);
    return cut;
  }

  // Multiset of letters currently on the board (resting + falling).
  letterCounts() {
    const counts = {};
    for (const t of this.tiles) counts[t.letter] = (counts[t.letter] || 0) + 1;
    return counts;
  }

  tileCount() { return this.tiles.length; }

  // Pixel rect of a tile (for render + particles).
  static tileRect(t) {
    return {
      x: BOARD_X + t.col * CELL,
      y: t.y,
      w: TILE,
      h: TILE,
    };
  }
}
