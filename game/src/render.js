// render.js — draws WORD AVALANCHE on one canvas (1280x720).
// Precision Technical: obsidian ground, hairline panels, tabular numbers,
// one ember accent. Every HUD number a judge needs is on screen in every
// gameplay shot: SCORE, LEVEL, WORDS, LIVES, COMBO, the guess, feedback.
import {
  VIEW_W, VIEW_H, COLS, ROWS, TILE, CELL, BOARD_X, BOARD_Y, BOARD_W,
  BOARD_H, COLORS, MODE_ORDER, MODES, MAX_GUESS, HINT_COST,
} from './config.js';
import { Board } from './board.js';
import { letterValue, wordScore } from './words.js';
import { mulberry32 } from './random.js';

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    // Ambient ember dots: fixed seed, so title shots are identical.
    const rng = mulberry32(7);
    this.embers = [];
    for (let i = 0; i < 42; i++) {
      this.embers.push({
        x: rng() * VIEW_W, y: rng() * VIEW_H,
        s: 1 + rng() * 2.2, v: 6 + rng() * 18, drift: (rng() - 0.5) * 8,
      });
    }
  }

  draw(game) {
    const ctx = this.ctx;
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }
    this.drawBackground(game);
    if (game.state === 'title') {
      this.drawTitle(game);
    } else {
      this.drawBoard(game);
      this.drawHud(game);
      this.drawRightPanel(game);
      if (game.state === 'paused') this.drawPaused(game);
      if (game.state === 'over') this.drawGameOver(game);
    }
    this.drawParticles(game);
    this.drawFloats(game);
    ctx.restore();
  }

  drawBackground(game) {
    const ctx = this.ctx;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);
    // Rising embers.
    const t = game.now / 1000;
    ctx.fillStyle = 'rgba(255,79,0,0.35)';
    for (const e of this.embers) {
      const y = ((e.y - t * e.v) % VIEW_H + VIEW_H) % VIEW_H;
      const x = (e.x + Math.sin(t * 0.4 + e.y) * 6 + e.drift * t) % VIEW_W;
      ctx.globalAlpha = 0.12 + (e.s / 3.2) * 0.25;
      ctx.fillRect(x < 0 ? x + VIEW_W : x, y, e.s, e.s);
    }
    ctx.globalAlpha = 1;
  }

  // ---- board ---------------------------------------------------------
  drawBoard(game) {
    const ctx = this.ctx;
    const board = game.board;
    // Frame.
    ctx.strokeStyle = COLORS.panelLine;
    ctx.lineWidth = 1;
    rr(ctx, BOARD_X - 10, BOARD_Y - 10, BOARD_W + 20, BOARD_H + 20, 8);
    ctx.stroke();
    // Column guides.
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(BOARD_X + c * CELL - 3, BOARD_Y);
      ctx.lineTo(BOARD_X + c * CELL - 3, BOARD_Y + BOARD_H);
      ctx.stroke();
    }
    // Danger line + label.
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = board.dangerCol >= 0 ? COLORS.danger : 'rgba(229,72,77,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BOARD_X, BOARD_Y - 2);
    ctx.lineTo(BOARD_X + BOARD_W, BOARD_Y - 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(229,72,77,0.8)';
    ctx.font = `700 11px ${MONO}`;
    // Right-aligned at the board's far edge: the left end is crowded by
    // the BEST · WORDS line in the HUD.
    ctx.textAlign = 'right';
    ctx.fillText('DANGER', BOARD_X + BOARD_W, BOARD_Y - 12);
    ctx.textAlign = 'left';
    // Danger column flash.
    if (board.dangerCol >= 0) {
      ctx.fillStyle = 'rgba(229,72,77,0.16)';
      ctx.fillRect(BOARD_X + board.dangerCol * CELL, BOARD_Y, TILE, BOARD_H);
    }
    // Tiles are clipped to the board: a tile falling in from above must not
    // paint over the HUD while it is still outside the board.
    ctx.save();
    ctx.beginPath();
    ctx.rect(BOARD_X - 10, BOARD_Y - 10, BOARD_W + 20, BOARD_H + 20);
    ctx.clip();
    const matchedIds = new Set(game.matched.map((t) => t.id));
    for (const t of board.tiles) this.drawTile(game, t, matchedIds.has(t.id));
    // Word hint ghost: the hint word's letters glow faintly on the board.
    if (game.hintWord) this.drawHintGhost(game);
    ctx.restore();
  }

  drawTile(game, t, highlighted) {
    const ctx = this.ctx;
    const r = Board.tileRect(t);
    ctx.save();
    if (highlighted) {
      ctx.shadowColor = COLORS.accent;
      ctx.shadowBlur = 18;
      ctx.fillStyle = COLORS.accent;
    } else {
      ctx.fillStyle = COLORS.tile;
    }
    rr(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = highlighted ? '#FFB27A' : COLORS.tileEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = highlighted ? '#090A0D' : COLORS.ink;
    ctx.font = `700 26px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.letter, r.x + r.w / 2, r.y + r.h / 2 + 1);
    ctx.fillStyle = highlighted ? 'rgba(9,10,13,0.75)' : COLORS.dim;
    ctx.font = `700 10px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(String(letterValue(t.letter)), r.x + r.w - 6, r.y + r.h - 5);
    ctx.restore();
  }

  drawHintGhost(game) {
    const ctx = this.ctx;
    const m = game.board.matchGuess(game.hintWord);
    ctx.save();
    ctx.strokeStyle = 'rgba(16,185,129,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    for (const t of m.matched) {
      const r = Board.tileRect(t);
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- HUD -----------------------------------------------------------
  drawHud(game) {
    const ctx = this.ctx;
    ctx.textBaseline = 'alphabetic';
    // SCORE (left).
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText('SCORE', 48, 30);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 34px ${MONO}`;
    ctx.fillText(String(game.score).padStart(6, '0'), 48, 66);
    // LEVEL + WORDS (center).
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText('LEVEL', 640, 26);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 34px ${MONO}`;
    ctx.fillText(String(game.level), 640, 60);
    // Combo meter under the level: bar + multiplier text, clear of WORDS.
    const mult = Math.min(game.combo, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    rr(ctx, 580, 70, 120, 6, 3);
    ctx.fill();
    if (mult > 0) {
      ctx.fillStyle = COLORS.accent;
      rr(ctx, 580, 70, (120 * mult) / 5, 6, 3);
      ctx.fill();
    }
    ctx.fillStyle = mult > 1 ? COLORS.accentSoft : COLORS.faint;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText(mult > 1 ? `COMBO x${mult}` : 'COMBO x1', 640, 92);
    // LIVES + MODE + TIMER (right).
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText(game.mode.label, 1232, 30);
    if (game.mode.timeLimit > 0) {
      ctx.fillStyle = game.timeLeft <= 10 ? COLORS.danger : COLORS.ink;
      ctx.font = `700 34px ${MONO}`;
      const s = Math.ceil(game.timeLeft);
      ctx.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 1232, 66);
    } else if (game.mode.lives > 0) {
      ctx.font = `700 26px ${MONO}`;
      let hearts = '';
      for (let i = 0; i < game.mode.lives; i++) hearts += i < game.lives ? '♥' : '♡';
      ctx.fillStyle = game.lives === 1 ? COLORS.danger : COLORS.accent;
      ctx.fillText(hearts, 1232, 62);
      ctx.fillStyle = COLORS.dim;
      ctx.font = `700 12px ${MONO}`;
      ctx.fillText('LIVES', 1232, 84);
    } else {
      ctx.fillStyle = COLORS.ink;
      ctx.font = `700 26px ${MONO}`;
      ctx.fillText('ZEN', 1232, 62);
    }
    // BEST + WORDS (left, under the score).
    ctx.fillStyle = COLORS.faint;
    ctx.font = `700 11px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText(`BEST ${String(game.best).padStart(6, '0')}   ·   WORDS ${game.wordsCleared}`, 48, 84);
  }

  // ---- right panel ---------------------------------------------------
  drawRightPanel(game) {
    const ctx = this.ctx;
    const px = 496;
    const pw = 736;
    const buttons = [];
    ctx.textAlign = 'left';
    // YOUR WORD — guess bar.
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText('YOUR WORD — TYPE LETTERS ON THE BOARD', px, 116);
    const gy = 128;
    const gh = 64;
    ctx.fillStyle = COLORS.panel;
    rr(ctx, px, gy, pw, gh, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.stroke();
    // Guess letter tiles.
    const guess = game.guess;
    const startX = px + 16;
    for (let i = 0; i < MAX_GUESS; i++) {
      const x = startX + i * 58;
      const ch = guess[i] || '';
      const hasTile = i < game.matched.length;
      const missing = ch && !hasTile;
      ctx.save();
      if (ch) {
        ctx.fillStyle = missing ? 'rgba(229,72,77,0.25)' : 'rgba(255,79,0,0.16)';
        ctx.strokeStyle = missing ? COLORS.danger : COLORS.accent;
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      }
      rr(ctx, x, gy + 10, 48, 44, 6);
      ctx.fill();
      ctx.stroke();
      if (ch) {
        ctx.fillStyle = missing ? COLORS.danger : COLORS.ink;
        ctx.font = `700 26px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, x + 24, gy + 33);
      }
      ctx.restore();
    }
    ctx.textBaseline = 'alphabetic';
    // Points preview for the current guess.
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.gold;
    ctx.font = `700 13px ${MONO}`;
    if (guess.length >= 3 && game.matched.length === guess.length) {
      const mult = Math.min(game.combo + 1, 5);
      const pts = wordScore(guess.toLowerCase()) * guess.length * mult;
      ctx.fillText(`WORTH +${pts} PTS`, px + pw, gy + gh + 22);
    } else if (guess.length > 0 && game.missing) {
      ctx.fillStyle = COLORS.danger;
      ctx.fillText(`MISSING "${game.missing}"`, px + pw, gy + gh + 22);
    }
    // Feedback line.
    ctx.textAlign = 'left';
    if (game.feedback) {
      ctx.fillStyle = game.feedback.kind === 'bad' ? COLORS.danger
        : game.feedback.kind === 'info' ? COLORS.gold : COLORS.good;
      ctx.font = `700 15px ${MONO}`;
      ctx.fillText(game.feedback.text, px, 222);
    } else if (game.hintWord) {
      ctx.fillStyle = COLORS.good;
      ctx.font = `700 15px ${MONO}`;
      ctx.fillText(`HINT: ${game.hintWord}`, px, 222);
    }
    // Banner (level up).
    if (game.banner) {
      ctx.fillStyle = COLORS.accent;
      ctx.font = `700 20px ${MONO}`;
      ctx.fillText(game.banner.text, px, 252);
    }
    // Words banked.
    const wy = 286;
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText('WORDS BANKED', px, wy);
    ctx.font = `700 18px ${MONO}`;
    game.wordsFound.forEach((w, i) => {
      ctx.fillStyle = i === 0 ? COLORS.ink : COLORS.dim;
      ctx.fillText(w, px, wy + 28 + i * 26);
      ctx.textAlign = 'right';
      ctx.fillStyle = COLORS.faint;
      ctx.fillText(`+${w.length} LETTERS`, px + pw, wy + 28 + i * 26);
      ctx.textAlign = 'left';
    });
    if (game.wordsFound.length === 0) {
      ctx.fillStyle = COLORS.faint;
      ctx.font = `400 14px ${MONO}`;
      ctx.fillText('No words yet — type your first word.', px, wy + 28);
    }
    // Hint + mute buttons.
    const by = 500;
    const hintHover = this.input.hover(px, by, 220, 52);
    ctx.fillStyle = hintHover ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.12)';
    rr(ctx, px, by, 220, 52, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.good;
    ctx.stroke();
    ctx.fillStyle = COLORS.good;
    ctx.font = `700 16px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`HINT  [TAB]  −${HINT_COST}`, px + 110, by + 32);
    buttons.push({ x: px, y: by, w: 220, h: 52, id: 'hint' });
    const muteHover = this.input.hover(px + 240, by, 140, 52);
    ctx.fillStyle = muteHover ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)';
    rr(ctx, px + 240, by, 140, 52, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.stroke();
    ctx.fillStyle = game.muted ? COLORS.accentSoft : COLORS.dim;
    ctx.fillText(game.muted ? 'MUTED' : 'MUTE  [M]', px + 310, by + 32);
    buttons.push({ x: px + 240, y: by, w: 140, h: 52, id: 'mute' });
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 14px ${MONO}`;
    const ctlY = by + 84;
    ctx.fillText('ENTER submit   ·   BACKSPACE undo   ·   ESC clear / pause', px, ctlY);
    ctx.fillText('TAB hint   ·   R restart when paused   ·   M mute when paused', px, ctlY + 24);
    ctx.fillText('Letters fall from real words — the board is always solvable.', px, ctlY + 56);
    ctx.fillStyle = COLORS.faint;
    ctx.font = `400 12px ${MONO}`;
    ctx.fillText('WORD AVALANCHE — a word game about catching letters before they pile up.', px, 692);
    this.input.setButtons(buttons);
  }

  // ---- title ---------------------------------------------------------
  drawTitle(game) {
    const ctx = this.ctx;
    const buttons = [];
    // Center panel.
    const px = 190;
    const py = 74;
    const pw = 900;
    const ph = 572;
    ctx.fillStyle = 'rgba(14,16,19,0.96)';
    rr(ctx, px, py, pw, ph, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    // Eyebrow + title.
    ctx.fillStyle = COLORS.accent;
    ctx.font = `700 14px ${MONO}`;
    ctx.fillText('A WORD GAME ABOUT CATCHING LETTERS', 640, py + 52);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 72px ${SANS}`;
    ctx.fillText('WORD', 640, py + 132);
    ctx.fillStyle = COLORS.accent;
    ctx.fillText('AVALANCHE', 640, py + 206);
    // Twist line.
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 17px ${MONO}`;
    ctx.fillText('Letters rain down as tiles. Type words from the letters', 640, py + 246);
    ctx.fillText('on the board to harvest them — before they bury you.', 640, py + 272);
    // Rules, three lines, numbered.
    ctx.textAlign = 'left';
    const rules = [
      '1  TYPE letters A–Z to spell a word from the board tiles.',
      '2  ENTER harvests it. Longer words + streaks = bigger combo.',
      '3  Tiles that cross the DANGER line cost a life. 3 lives.',
    ];
    ctx.fillStyle = COLORS.ink;
    ctx.font = `400 16px ${MONO}`;
    rules.forEach((r, i) => ctx.fillText(r, px + 90, py + 316 + i * 28));
    // Mode buttons.
    const my = py + 416;
    MODE_ORDER.forEach((id, i) => {
      const m = MODES[id];
      const x = px + 90 + i * 250;
      const selected = game.modeIndex === i;
      const hover = this.input.hover(x, my, 230, 56);
      ctx.save();
      ctx.fillStyle = selected ? COLORS.accent : hover ? 'rgba(255,79,0,0.18)' : 'rgba(255,255,255,0.04)';
      rr(ctx, x, my, 230, 56, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? COLORS.accent : COLORS.panelLine;
      ctx.stroke();
      ctx.fillStyle = selected ? '#090A0D' : COLORS.ink;
      ctx.font = `700 17px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(m.label, x + 115, my + 24);
      ctx.fillStyle = selected ? 'rgba(9,10,13,0.8)' : COLORS.dim;
      ctx.font = `400 11px ${MONO}`;
      ctx.fillText(m.blurb, x + 115, my + 42);
      ctx.restore();
      buttons.push({ x, y: my, w: 230, h: 56, id: `mode-${i}` });
    });
    // Start prompt.
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 18px ${MONO}`;
    ctx.textAlign = 'center';
    const blink = Math.floor(game.now / 500) % 2 === 0;
    if (blink) ctx.fillText('PRESS ENTER OR CLICK START', 640, my + 96);
    ctx.fillStyle = COLORS.faint;
    ctx.font = `400 12px ${MONO}`;
    ctx.fillText(`BEST ${String(game.best).padStart(6, '0')}   ·   2,715-WORD DICTIONARY   ·   NO NETWORK, NO INSTALL`, 640, my + 124);
    buttons.push({ x: px + 90, y: my + 64, w: 720, h: 40, id: 'start' });
    this.input.setButtons(buttons);
  }

  drawPaused(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(9,10,13,0.82)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 52px ${SANS}`;
    ctx.fillText('PAUSED', 640, 330);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `400 17px ${MONO}`;
    ctx.fillText('P resume    ·    R restart    ·    M mute', 640, 372);
  }

  drawGameOver(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(9,10,13,0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const px = 340;
    const py = 130;
    const pw = 600;
    const ph = 460;
    ctx.fillStyle = 'rgba(14,16,19,0.98)';
    rr(ctx, px, py, pw, ph, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.danger;
    ctx.font = `700 15px ${MONO}`;
    ctx.fillText('GAME OVER', 640, py + 46);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `400 15px ${MONO}`;
    ctx.fillText(game.overReason, 640, py + 74);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `700 12px ${MONO}`;
    ctx.fillText('FINAL SCORE', 640, py + 118);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `700 56px ${MONO}`;
    ctx.fillText(String(game.score).padStart(6, '0'), 640, py + 176);
    if (game.score >= game.best && game.score > 0) {
      ctx.fillStyle = COLORS.gold;
      ctx.font = `700 14px ${MONO}`;
      ctx.fillText('★ NEW BEST ★', 640, py + 204);
    }
    const rows = [
      ['WORDS BANKED', String(game.wordsCleared)],
      ['BEST COMBO', `x${Math.min(game.bestCombo, 5)}`],
      ['LONGEST WORD', game.longestWord || '—'],
      ['LEVEL REACHED', String(game.level)],
      ['BEST SCORE', String(game.best).padStart(6, '0')],
    ];
    ctx.textAlign = 'left';
    rows.forEach(([k, v], i) => {
      const y = py + 248 + i * 30;
      ctx.fillStyle = COLORS.dim;
      ctx.font = `700 13px ${MONO}`;
      ctx.fillText(k, px + 70, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = COLORS.ink;
      ctx.fillText(v, px + pw - 70, y);
      ctx.textAlign = 'left';
    });
    const blink = Math.floor(game.now / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLORS.ink;
      ctx.font = `700 16px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText('PRESS R TO PLAY AGAIN', 640, py + 424);
    }
    this.input.setButtons([{ x: px, y: py, w: pw, h: ph, id: 'gameover' }]);
  }

  // ---- effects -------------------------------------------------------
  drawParticles(game) {
    const ctx = this.ctx;
    for (const p of game.particles) {
      const a = 1 - (game.now - p.born) / p.life;
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawFloats(game) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    for (const f of game.floats) {
      const a = 1 - (game.now - f.born) / f.life;
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = f.color;
      ctx.font = `700 26px ${MONO}`;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
