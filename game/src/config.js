// Starfall Salvage — tuning: field size, skiff, falling things, waves, scoring.
// One rule, learned in ten seconds: catch the light, dodge the mines.
export const FIELD = { width: 1280, height: 720 };

export const SKIFF = {
  width: 96,
  height: 30,
  y: 648,
  speed: 620,
  accel: 4200,
  maxLives: 3,
};

export const FALL = {
  shardSpeed: 185,
  mineSpeed: 165,
  coreSpeed: 330,
  powerSpeed: 140,
};

// A wave is a quota of shards to catch plus a spawn recipe. Later waves fall
// faster, spawn closer together and hide more mines between the shards.
export const WAVES = [
  { quota: 10, interval: 0.78, mineChance: 0.14, coreChance: 0.05, speed: 1.0, drift: 0.2 },
  { quota: 14, interval: 0.68, mineChance: 0.18, coreChance: 0.06, speed: 1.12, drift: 0.3 },
  { quota: 18, interval: 0.60, mineChance: 0.22, coreChance: 0.07, speed: 1.25, drift: 0.4 },
  { quota: 22, interval: 0.54, mineChance: 0.26, coreChance: 0.08, speed: 1.38, drift: 0.5 },
  { quota: 26, interval: 0.48, mineChance: 0.30, coreChance: 0.09, speed: 1.52, drift: 0.6 },
  { quota: 30, interval: 0.42, mineChance: 0.33, coreChance: 0.10, speed: 1.66, drift: 0.7 },
];

export function waveDef(wave) {
  if (wave <= WAVES.length) return WAVES[wave - 1];
  const last = WAVES[WAVES.length - 1];
  const extra = wave - WAVES.length;
  return {
    quota: last.quota + extra * 4,
    interval: Math.max(0.34, last.interval - extra * 0.04),
    mineChance: Math.min(0.42, last.mineChance + extra * 0.02),
    coreChance: Math.min(0.14, last.coreChance + extra * 0.01),
    speed: last.speed + extra * 0.12,
    drift: Math.min(1.0, last.drift + extra * 0.05),
  };
}

export const SCORE = {
  shard: 100,
  core: 500,
  graze: 25,
  waveBonus: 250,
  // Combo multiplies shard/core points: 1 + combo * 0.1, capped at 3x.
  comboStep: 0.1,
  comboCap: 3,
};

export const POWER = {
  magnetSeconds: 6,
  shieldHits: 1,
  slowSeconds: 5,
  slowFactor: 0.5,
};

export const COLORS = {
  bg: '#05060f',
  shard: '#59f7ff',
  shardCore: '#ffd166',
  core: '#ffb703',
  mine: '#ff3b5c',
  mineGlow: '#ff8fa3',
  magnet: '#c77dff',
  shield: '#4cc9f0',
  slow: '#80ed99',
  hull: '#e8f6ff',
  hullDark: '#7fa8c9',
  accent: '#ffe66d',
};
