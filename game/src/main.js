// Starfall Salvage — entry point: the loop, the screens, the wiring between
// input, world, render and sound. Also exposes window.__game for play-testing
// and window.__shotReady once a staged screenshot scene has been painted.
import { FIELD } from './config.js';
import { World, EVENT_OVER, EVENT_WAVE, EVENT_HIT, EVENT_CATCH } from './world.js';
import { drawField } from './render.js';
import { drawHud, drawTitle, drawPause, drawGameOver, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './hud.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? Math.floor(seedParam) : (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
const shotName = params.get('shot');

const world = new World(seed);
const input = new Input(canvas);
const sounds = new SoundBank();

let screen = SCREEN_TITLE;
let best = 0;
let lastTime = performance.now();

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = Math.max(best, staged.best);
  world.best = best;
  // Pin the clock to a blink-on moment so the PRESS ENTER prompt is visible
  // in the staged frame instead of landing on a blink-off fraction of a second.
  world.time = Math.floor(world.time) + 0.25;
  render();
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

function render() {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawField(ctx, world);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSE) drawHud(ctx, world);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  else if (screen === SCREEN_PAUSE) drawPause(ctx);
  else if (screen === SCREEN_OVER) {
    drawHud(ctx, world);
    drawGameOver(ctx, world);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (input.take('Enter') || input.take('NumpadEnter') || input.take('PointerDown')) {
    sounds.unlock();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      best = Math.max(best, world.score);
      world.start();
      world.best = best;
      screen = SCREEN_PLAY;
      sounds.waveStart(1);
    } else if (screen === SCREEN_PAUSE) {
      screen = SCREEN_PLAY;
    }
  }
  if (input.take('KeyP') && (screen === SCREEN_PLAY || screen === SCREEN_PAUSE)) {
    screen = screen === SCREEN_PLAY ? SCREEN_PAUSE : SCREEN_PLAY;
  }
  if (input.take('KeyM')) {
    sounds.unlock();
    sounds.toggleMute();
  }

  if (screen === SCREEN_PLAY) {
    const steer = input.steer(world.skiff.x, 96);
    const events = world.step(dt, steer);
    if (events & EVENT_CATCH) sounds.catchShard(world.combo);
    if (events & EVENT_HIT) sounds.explosion();
    if (events & EVENT_WAVE) sounds.waveStart(world.wave);
    if (events & EVENT_OVER) {
      best = Math.max(best, world.score);
      world.best = best;
      screen = SCREEN_OVER;
      sounds.gameOver();
    }
  } else if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    world.time += dt;
    for (const star of world.stars) {
      star.y += 6 * dt;
      star.twinkle += dt * 2;
      if (star.y > FIELD.height + 2) star.y = -2;
    }
  }

  render();
  requestAnimationFrame(frame);
}

window.__game = { world, screen: () => screen, sounds, input };
