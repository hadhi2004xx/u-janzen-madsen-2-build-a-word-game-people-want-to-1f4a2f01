// main.js — bootstrap: canvas, sound, input, game, renderer, loop.
// `?shot=start|play|combo|end&seed=1` renders one deterministic frame for
// screenshots instead of starting the live loop.
import { VIEW_W, VIEW_H } from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { Renderer } from './render.js';
import { setupShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isSafeInteger(seedParam) && seedParam > 0
  ? seedParam
  : (Date.now() % 2147483647) + 1;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
const sound = new SoundBank();
const rng = makeRng(seed);
const game = new Game(rng, sound);
const input = new Input(canvas);
const renderer = new Renderer(canvas, input);

// Exposed for headless playtests (Playwright): window.__game.
window.__game = game;

function startGame() {
  sound.resume();
  sound.start();
  game.start(game.mode.id);
}

input.on('letter', (ch) => {
  if (game.state === 'playing') {
    game.typeLetter(ch);
  } else if (game.state === 'paused' && ch === 'P') {
    // P resumes from pause. During play P is just the letter P.
    game.togglePause();
  } else if ((game.state === 'paused' || game.state === 'over') && ch === 'R') {
    game.restart();
  } else if (game.state !== 'playing' && ch === 'M') {
    game.toggleMute();
  }
});
input.on('submit', () => {
  if (game.state === 'title') startGame();
  else if (game.state === 'playing') game.submitGuess();
  else if (game.state === 'over') game.restart();
});
input.on('space', () => {
  if (game.state === 'title') startGame();
  else if (game.state === 'playing') game.submitGuess();
});
input.on('backspace', () => game.backspaceGuess());
input.on('escape', () => {
  // ESC first clears a typed word, then pauses: one key, no conflict with
  // typing, and it can never delete a word by accident.
  if (game.state === 'playing') {
    if (game.guess) game.clearGuess();
    else game.togglePause();
  } else if (game.state === 'paused') game.togglePause();
});
input.on('hint', () => game.useHint());
input.on('mode', (n) => {
  if (game.state === 'title') game.setModeIndex(n - 1);
});
input.on('button', (id) => {
  sound.resume();
  if (id === 'start') startGame();
  else if (id === 'hint') game.useHint();
  else if (id === 'mute') game.toggleMute();
  else if (id === 'gameover') game.restart();
  else if (id.startsWith('mode-')) game.setModeIndex(Number(id.slice(5)));
});

if (shot) {
  // Screenshot mode: one deterministic frame, no live loop.
  setupShot(game, shot);
  renderer.draw(game);
  document.title = `WORD AVALANCHE — shot ${shot}`;
} else {
  // Losing the tab pauses the game instead of letting tiles pile up unseen.
  window.addEventListener('blur', () => {
    if (game.state === 'playing') game.togglePause();
  });
  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    game.update(dt);
    renderer.draw(game);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
