// config.js — every tunable number for WORD AVALANCHE lives here.
// One archetype (Precision Technical): obsidian #090A0D, hairline borders,
// tabular numbers, a single ember accent #FF4F00.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const COLS = 7;
export const ROWS = 10;
export const TILE = 52;
export const GAP = 6;
export const CELL = TILE + GAP;
export const BOARD_X = 48;
export const BOARD_Y = 92;
export const BOARD_W = COLS * CELL - GAP;
export const BOARD_H = ROWS * CELL - GAP;

export const COLORS = {
  bg: '#090A0D',
  panel: '#0E1013',
  panelLine: 'rgba(255,255,255,0.08)',
  ink: '#F2F0EB',
  dim: '#9A978E',
  faint: '#5C5A54',
  accent: '#FF4F00',
  accentSoft: '#FF7A33',
  tile: '#1B1E24',
  tileEdge: '#33373F',
  danger: '#E5484D',
  good: '#10B981',
  gold: '#FFB000',
};

export const MODES = {
  classic: {
    id: 'classic', label: 'CLASSIC', lives: 3, timeLimit: 0,
    fallSpeed: 58, spawnEvery: 1.15, levelStep: 6, blurb: '3 lives. Endless.',
  },
  blitz: {
    id: 'blitz', label: 'BLITZ 90', lives: 0, timeLimit: 90,
    fallSpeed: 74, spawnEvery: 0.95, levelStep: 6, blurb: '90 seconds. Max score.',
  },
  zen: {
    id: 'zen', label: 'ZEN', lives: 0, timeLimit: 0,
    fallSpeed: 32, spawnEvery: 1.7, levelStep: 8, blurb: 'No lives. Slow fall.',
  },
};

export const MODE_ORDER = ['classic', 'blitz', 'zen'];

// Scrabble-like letter values.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export const MIN_WORD = 3;
export const MAX_GUESS = 8;
// Spawned words are 3-6 letters: short enough to drop fast, long enough to
// keep the board interesting.
export const SPAWN_WORD_MIN_LEN = 3;
export const SPAWN_WORD_MAX_LEN = 6;
export const HINT_COST = 25;
export const MAX_COMBO_MULT = 5;
export const DANGER_FLASH_MS = 900;
export const BEST_KEY = 'word-avalanche-best';
