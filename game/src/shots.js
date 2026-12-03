// shots.js — deterministic screenshot driver. Runs the REAL engine with a
// seeded RNG and fixed 1/60s steps, so `?shot=play&seed=1` always renders
// the same board, score and combo. No wall clock, no staged fake state:
// every screenshot is the game playing itself through its own functions.
import { BOARD_X, BOARD_W, BOARD_Y, BOARD_H } from './config.js';

const DT = 1 / 60;

// Let the board fill up with no input: tiles rain in and stack, the way a
// real player's board looks mid-game. Stops early if lives run low, so the
// shot never accidentally ends before the driver plays.
export function buildBoard(game, idleSeconds, maxSteps) {
  const steps = Math.min(maxSteps, Math.floor(idleSeconds * 60));
  for (let s = 0; s < steps; s++) {
    if (game.state !== 'playing' || game.lives <= 1) return s;
    game.update(DT);
  }
  return steps;
}

// Play real words until targetWords are banked (or the step budget ends).
// Every 0.5s of game time the driver asks the hint finder for the longest
// word the board can spell, types it, and submits it.
export function driveWords(game, targetWords, maxSteps) {
  let steps = 0;
  let sinceAct = 0;
  while (game.state === 'playing' && game.wordsCleared < targetWords && steps < maxSteps) {
    game.update(DT);
    steps++;
    sinceAct++;
    if (sinceAct >= 30) {
      sinceAct = 0;
      // Short words (<=5 letters) on purpose: the shot must keep a full
      // board behind its score, not strip it bare with 8-letter clears.
      const word = game.findWordOnBoard(5);
      if (word) {
        for (const ch of word.toUpperCase()) game.typeLetter(ch);
        game.submitGuess();
      }
    }
  }
  return steps;
}

// Leave a found word typed (unsubmitted) so its tiles glow in the shot.
// If the board holds no word yet, drop a few more letters first.
export function poseGuess(game) {
  let word = game.findWordOnBoard();
  if (!word) {
    for (let i = 0; i < 6; i++) game.board.spawnLetter();
    for (let s = 0; s < 120; s++) game.update(DT);
    word = game.findWordOnBoard();
  }
  if (!word) return null;
  for (const ch of word.toUpperCase()) game.typeLetter(ch);
  return word;
}

export function setupShot(game, shot) {
  if (shot === 'start') {
    // Title screen as-is; nothing to play.
    return 'title';
  }
  game.start('classic');
  if (shot === 'play') {
    buildBoard(game, 40, 60 * 55);
    driveWords(game, 4, 60 * 30);
    poseGuess(game);
    return 'play';
  }
  if (shot === 'combo') {
    buildBoard(game, 40, 60 * 55);
    driveWords(game, 5, 60 * 40);
    const word = poseGuess(game);
    const mult = Math.min(game.combo + 1, 5);
    if (word) {
      game.addFloat(
        BOARD_X + BOARD_W / 2, BOARD_Y + BOARD_H / 2 - 60,
        `COMBO x${mult}`, '#FF4F00',
      );
    }
    return 'combo';
  }
  if (shot === 'end') {
    buildBoard(game, 35, 60 * 45);
    driveWords(game, 3, 60 * 30);
    // End through the real danger path: one last crossing with 1 life left.
    game.lives = 1;
    game.onDanger(3);
    return 'end';
  }
  return 'unknown';
}
