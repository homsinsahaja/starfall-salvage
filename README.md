# Starfall Salvage

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/homsinsahaja/starfall-salvage/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/homsinsahaja/starfall-salvage/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An entry in [make.fun's "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) — an original neon arcade catcher. A nova went up and its light is falling: pilot your salvage skiff along the deck, catch the starlight shards in your collector net, and dodge the void mines tumbling down with them.

## How to play

Open `game/index.html` in a desktop browser (Chrome). No server needed, no
network requests — everything is local, all art drawn in canvas and all sound
synthesized with WebAudio.

- **← → / A D** steer the skiff · **Mouse** steers too
- **Enter** launch / salvage again · **P** pause · **M** sound on/off

## The run

Catch shards for +100 and rare nova cores for +500. Every catch builds your
combo — up to ×3 points — but a shard that slips past the deck breaks it.
Thread a mine without touching it for a +25 graze bonus: the game pays for
nerve. A mine hit costs one of your 3 lives; at zero lives the run ends on
the game-over screen with your final score, wave reached and best combo.

Waves escalate: more shards, faster falls, denser mines, drifting cores.
Power-ups drop between the shards — **Magnet** pulls light to your net for
6s, **Shield** absorbs one mine hit, **Slow-Mo** halves the fall for 5s.
Clear a wave's quota and the next one comes faster, with a wave bonus.

## What's inside

- `game/index.html` — canvas, HUD and screens
- `game/src/` — the game, plain ES modules:
  - `config.js` — field size, skiff, waves, scoring
  - `rng.js` — seeded RNG (mulberry32) so staged shots reproduce exactly
  - `world.js` — simulation: skiff, falling things, waves, combos, power-ups
  - `render.js` — nebulae, starfield, shards, cores, mines, skiff, particles
  - `hud.js` — score on top, lives in the corner, wave number, title/pause/game-over screens
  - `input.js` — keyboard + mouse
  - `audio.js` — WebAudio synth: catch chimes that climb with the combo, explosions, fanfares
  - `shots.js` — staged screenshot scenes (`?shot=title|play|danger|over&seed=1`)
  - `main.js` — the loop and wiring
- `screenshots/` — four real renders from the running game (first is the cover)
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` (run with `MAKEFUN_OUTPUT_DIR=<dir> node main.ts`)

## Screenshots

1. `1-title.jpg` — title screen over the falling field
2. `2-play.jpg` — wave 2, combo ×5, score on top, lives in the corner
3. `3-danger.jpg` — wave 5, mines closing in, a graze bonus popping
4. `4-over.jpg` — game over with the final score and run stats

All screenshots are 1280×720 JPEG, taken from the game running in headless
Chromium via `?shot=<name>&seed=1`, which stages the scene with a seeded
autopilot and sets `window.__shotReady` once painted. Re-running them
produces byte-identical files.

MIT licensed — see `LICENSE`.
