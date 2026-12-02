// Starfall Salvage — staged screenshots. ?shot=title|play|danger|over&seed=1
// plays the real rules forward from a fresh world with a fixed seed, steered
// by an autopilot, so each frame is what a real game looks like and the same
// seed always gives the same frame. The over scene's pilot is reckless: it
// chases light and ignores mines, so the skiff is caught out and the game
// ends on the game-over screen with its final score.
import { FIELD, SKIFF } from './config.js';
import { EVENT_OVER, KIND_MINE, KIND_SHARD, KIND_CORE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './hud.js';

const STEP = 1 / 60;
const TITLE_SECONDS = 6;
const PLAY_SECONDS = 24;
const DANGER_SECONDS = 52;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

function timeToMineHit(state, direction, horizon) {
  const skiff = state.skiff;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.max(8, Math.min(FIELD.width - SKIFF.width - 8, skiff.x + direction * SKIFF.speed * t));
    const centre = x + SKIFF.width / 2;
    for (const item of state.items) {
      if (!item || item.kind !== KIND_MINE) continue;
      const y = item.y + item.vy * t;
      if (y > SKIFF.y - 30 && y < SKIFF.y + 24
        && Math.abs(item.x - centre) < SKIFF.width / 2 + item.radius) return t;
    }
  }
  return Infinity;
}

// Careful pilot: stay clear of mines, drift toward the lowest shard or core.
export function carefulPilot(state, horizon) {
  let target = null;
  for (const item of state.items) {
    if (item.kind !== KIND_SHARD && item.kind !== KIND_CORE) continue;
    if (target === null || item.y > target.y) target = item;
  }
  const centre = state.skiff.x + SKIFF.width / 2;
  const wanted = target === null ? 0 : target.x > centre + 10 ? 1 : target.x < centre - 10 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToMineHit(state, wanted, horizon);
  for (const direction of [0, -1, 1]) {
    if (direction === wanted) continue;
    const time = timeToMineHit(state, direction, horizon);
    if (time > bestTime) {
      bestTime = time;
      best = direction;
    }
  }
  return best;
}

// Reckless pilot: chase the nearest light, mines be damned.
export function recklessPilot(state) {
  let target = null;
  for (const item of state.items) {
    if (item.kind !== KIND_SHARD && item.kind !== KIND_CORE) continue;
    if (target === null || item.y > target.y) target = item;
  }
  if (target === null) return 0;
  const centre = state.skiff.x + SKIFF.width / 2;
  return target.x > centre + 8 ? 1 : target.x < centre - 8 ? -1 : 0;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    world.status = 'play';
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, carefulPilot(world, 0.7));
    world.status = 'title';
    world.banner = '';
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    world.status = 'play';
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (world.step(STEP, carefulPilot(world, 0.7)) & EVENT_OVER) break;
    }
    return { screen: world.status === 'over' ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'danger') {
    world.status = 'play';
    world.wave = 4;
    world.banner = 'WAVE 4 — FASTER, DENSER';
    world.bannerTimer = 0;
    for (let i = 0; i < DANGER_SECONDS / STEP; i += 1) {
      if (world.step(STEP, carefulPilot(world, 0.55)) & EVENT_OVER) break;
    }
    return { screen: world.status === 'over' ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  // over: start deep in the field with one life, reckless pilot, until it ends.
  world.status = 'play';
  world.wave = 3;
  world.lives = 1;
  for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
    if (world.step(STEP, recklessPilot(world)) & EVENT_OVER) break;
    // If the pilot somehow survives, drop a mine straight onto the skiff.
    if (i > 0 && i % 3600 === 0 && world.status === 'play') {
      world.items.push({
        kind: KIND_MINE,
        x: world.skiff.x + SKIFF.width / 2,
        y: -30,
        vx: 0,
        vy: 420,
        radius: 17,
        spin: 0,
        angle: 0,
        grazed: false,
        power: null,
      });
    }
  }
  // Freeze the explosion shake so the game-over frame is stable and the
  // same seed always renders the same screenshot.
  world.shake = 0;
  return { screen: world.status === 'over' ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
}
