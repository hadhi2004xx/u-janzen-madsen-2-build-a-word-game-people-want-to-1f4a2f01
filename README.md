[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hadhi2004xx/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hadhi2004xx/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORD AVALANCHE

Letters rain down as tiles. Type words from the letters on the board to
harvest them — before they bury you.

A small, complete, original word game for the
[make.fun bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
It runs in desktop Chrome from its own files: no install, no network, no
build step. Open `game/index.html` or serve `game/` statically.

## The twist

Most word games hand you a rack of letters. Here the letters are physical
tiles falling into 7 columns. You type a word using the letters that are
actually on the board — the tiles you mean light up as you type, and ENTER
harvests them in a burst of particles. New letters drop from real dictionary
words, so the board always holds playable words: there is no dead board,
only a board you were too slow for.

## Rules

- **Type A–Z** to spell a word from the board tiles (3–8 letters).
- **ENTER** harvests it. Score = letter values × word length × combo
  multiplier (up to ×5 for unbroken streaks).
- **BACKSPACE** undoes a letter, **ESC** clears the word.
- **H** buys a hint (−25 pts): the longest word the board can spell.
  (Hint is on TAB: H, P, R and M are letters first — a word game that
  cannot type FIRE or WORD is broken. P resumes from pause, R restarts
  from pause or game over, M mutes outside active play.)
- Tiles that cross the red **DANGER** line cost a life (Classic: 3 lives).
  The top of the stack shatters; the rest of the column survives.
- Every 6 words the level rises: letters fall and spawn faster.
- **Blitz** is 90 seconds of score attack; levelling up earns +5s.
  **Zen** has no lives and a slow fall.

## Controls

| Key / Click | Action |
| --- | --- |
| A–Z | Type letters (every letter types, including H/P/R/M) |
| ENTER / Space | Submit word / start |
| BACKSPACE | Undo a letter |
| ESC | Clear the word, then pause |
| TAB | Hint (−25 pts) |
| P | Resume from pause |
| R | Restart (from pause or game over) |
| M | Mute (outside active play) / mute button |
| 1 / 2 / 3 | Pick mode on the title screen |
| Mouse / touch | Mode buttons, hint button, mute button |

## Modes

- **Classic** — 3 lives, endless, escalating speed.
- **Blitz 90** — 90 seconds, no lives, max score, +5s per level.
- **Zen** — no lives, slow fall, relaxed.

## Content

- **2,715-word dictionary** (3–8 letters), all common English words.
- Seeded RNG: `?shot=start|play|combo|end&seed=1` reproduces the exact
  screenshot scenes deterministically.
- Procedural WebAudio effects, no audio files. All art is drawn in code.

## Files

- `game/index.html` + `game/style.css` — page and styling.
- `game/src/config.js` — tunables, palette, modes, letter values.
- `game/src/random.js` — seeded RNG (mulberry32).
- `game/src/words.js` — the 2,715-word dictionary and scoring helpers.
- `game/src/audio.js` — procedural WebAudio sound effects.
- `game/src/input.js` — keyboard, mouse and touch input.
- `game/src/board.js` — falling tiles, stacking, danger line, matching.
- `game/src/game.js` — rules, scoring, combo, levels, modes, hints.
- `game/src/render.js` — canvas drawing: board, HUD, panels, effects.
- `game/src/shots.js` — deterministic autopilot for screenshots.
- `game/src/main.js` — bootstrap and game loop.
- `main.ts` — writes `dossier.json` for the make.fun grader.
- `serve.ts` — tiny static server for local playtesting.
