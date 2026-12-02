// Starfall Salvage — the simulation: the skiff, falling starlight, mines,
// waves, combos, power-ups, particles and popups. Pure logic, no drawing.
import { FIELD, SKIFF, FALL, SCORE, POWER, waveDef } from './config.js';
import { makeRng, range } from './rng.js';

export const EVENT_OVER = 1;
export const EVENT_WAVE = 2;
export const EVENT_HIT = 4;
export const EVENT_CATCH = 8;

export const KIND_SHARD = 'shard';
export const KIND_CORE = 'core';
export const KIND_MINE = 'mine';
export const KIND_POWER = 'power';

const POWER_KINDS = ['magnet', 'shield', 'slow'];

export class World {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.rng = makeRng(this.seed);
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.status = 'title';
    this.time = 0;
    this.score = 0;
    this.best = 0;
    this.lives = SKIFF.maxLives;
    this.wave = 1;
    this.combo = 0;
    this.bestCombo = 0;
    this.caught = 0;
    this.caughtWave = 0;
    this.missed = 0;
    this.grazed = 0;
    this.cores = 0;
    this.skiff = { x: FIELD.width / 2 - SKIFF.width / 2, vx: 0 };
    this.items = [];
    this.particles = [];
    this.popups = [];
    this.spawnTimer = 0.6;
    this.powerTimer = 14;
    this.breather = 0;
    this.banner = '';
    this.bannerTimer = 0;
    this.magnetTimer = 0;
    this.slowTimer = 0;
    this.shield = false;
    this.invulnerable = 0;
    this.shake = 0;
    this.stars = this.makeStars();
    this.nebulae = this.makeNebulae();
  }

  makeStars() {
    const stars = [];
    for (let layer = 0; layer < 3; layer += 1) {
      const count = 46 - layer * 12;
      for (let i = 0; i < count; i += 1) {
        stars.push({
          x: this.rng() * FIELD.width,
          y: this.rng() * FIELD.height,
          layer,
          size: 0.6 + layer * 0.7 + this.rng() * 0.8,
          twinkle: this.rng() * Math.PI * 2,
        });
      }
    }
    return stars;
  }

  makeNebulae() {
    const blobs = [];
    const hues = [265, 195, 315, 230];
    for (let i = 0; i < 4; i += 1) {
      blobs.push({
        x: 120 + this.rng() * (FIELD.width - 240),
        y: 60 + this.rng() * 420,
        radius: 180 + this.rng() * 160,
        hue: hues[i % hues.length],
      });
    }
    return blobs;
  }

  start() {
    this.reset();
    this.status = 'play';
    this.banner = 'WAVE 1 — CATCH THE LIGHT';
    this.bannerTimer = 2.0;
  }

  multiplier() {
    return Math.min(SCORE.comboCap, 1 + this.combo * SCORE.comboStep);
  }

  spawnItem() {
    const def = waveDef(this.wave);
    const roll = this.rng();
    let kind = KIND_SHARD;
    if (roll < def.mineChance) kind = KIND_MINE;
    else if (roll < def.mineChance + def.coreChance) kind = KIND_CORE;
    const margin = 30;
    const x = margin + this.rng() * (FIELD.width - margin * 2);
    const speedJitter = 0.9 + this.rng() * 0.25;
    const item = {
      kind,
      x,
      y: -30,
      vx: range(this.rng, -1, 1) * 46 * def.drift,
      vy: 0,
      radius: kind === KIND_MINE ? 17 : kind === KIND_CORE ? 15 : 13,
      spin: range(this.rng, -2.2, 2.2),
      angle: this.rng() * Math.PI * 2,
      grazed: false,
      power: null,
    };
    if (kind === KIND_SHARD) item.vy = FALL.shardSpeed * def.speed * speedJitter;
    else if (kind === KIND_CORE) item.vy = FALL.coreSpeed * def.speed * speedJitter;
    else item.vy = FALL.mineSpeed * def.speed * speedJitter;
    this.items.push(item);
  }

  spawnPower() {
    const x = 60 + this.rng() * (FIELD.width - 120);
    this.items.push({
      kind: KIND_POWER,
      x,
      y: -30,
      vx: 0,
      vy: FALL.powerSpeed,
      radius: 15,
      spin: 1.4,
      angle: 0,
      grazed: false,
      power: POWER_KINDS[Math.floor(this.rng() * POWER_KINDS.length)],
    });
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.rng() * Math.PI * 2;
      const v = speed * (0.3 + this.rng() * 0.7);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 40,
        life: 0.45 + this.rng() * 0.4,
        maxLife: 0.85,
        color,
        size: 2 + this.rng() * 3.5,
      });
    }
  }

  popup(x, y, text, color) {
    this.popups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  addScore(base, x, y, label) {
    const gained = Math.round(base * this.multiplier());
    this.score += gained;
    this.popup(x, y, `${label} +${gained}`, '#ffe66d');
    return gained;
  }

  loseLife(x, y) {
    if (this.shield) {
      this.shield = false;
      this.invulnerable = 1.6;
      this.popup(x, y - 40, 'SHIELD SAVED YOU', '#4cc9f0');
      this.burst(x, y, '#4cc9f0', 22, 260);
      return EVENT_HIT;
    }
    this.lives -= 1;
    this.combo = 0;
    this.shake = 16;
    this.invulnerable = 2.2;
    this.burst(x, y, '#ff3b5c', 42, 420);
    this.burst(x, y, '#ffe66d', 18, 300);
    if (this.lives <= 0) {
      this.status = 'over';
      this.best = Math.max(this.best, this.score);
      return EVENT_OVER | EVENT_HIT;
    }
    return EVENT_HIT;
  }

  step(dt, steer) {
    if (this.status !== 'play') return 0;
    let events = 0;
    this.time += dt;
    const def = waveDef(this.wave);

    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.magnetTimer > 0) this.magnetTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 34);

    // Skiff steering: snappy acceleration, hard clamp at the field edges.
    const accel = SKIFF.accel * steer;
    this.skiff.vx += accel * dt;
    this.skiff.vx *= Math.pow(0.0001, dt);
    this.skiff.vx = Math.max(-SKIFF.speed, Math.min(SKIFF.speed, this.skiff.vx));
    this.skiff.x += this.skiff.vx * dt;
    this.skiff.x = Math.max(8, Math.min(FIELD.width - SKIFF.width - 8, this.skiff.x));

    // Spawning, paused during the between-wave breather.
    if (this.breather > 0) {
      this.breather -= dt;
      if (this.breather <= 0) {
        this.banner = `WAVE ${this.wave} — FASTER, DENSER`;
        this.bannerTimer = 2.0;
      }
    } else {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnItem();
        this.spawnTimer = def.interval * (0.85 + this.rng() * 0.3);
      }
      this.powerTimer -= dt;
      if (this.powerTimer <= 0) {
        this.spawnPower();
        this.powerTimer = 13 + this.rng() * 7;
      }
    }

    const slowFactor = this.slowTimer > 0 ? POWER.slowFactor : 1;
    const skiffCentre = this.skiff.x + SKIFF.width / 2;
    const netTop = SKIFF.y - 16;
    const netBottom = SKIFF.y + 20;

    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const item = this.items[i];
      item.angle += item.spin * dt;
      // Magnet pulls shards and cores toward the skiff.
      if (this.magnetTimer > 0 && (item.kind === KIND_SHARD || item.kind === KIND_CORE)) {
        const dx = skiffCentre - item.x;
        item.vx += Math.max(-420, Math.min(420, dx * 3.2)) * dt;
        item.vy += 130 * dt;
      }
      item.x += item.vx * dt;
      item.y += item.vy * slowFactor * dt;
      if (item.x < 14 || item.x > FIELD.width - 14) item.vx *= -1;
      item.x = Math.max(12, Math.min(FIELD.width - 12, item.x));

      const inNetX = Math.abs(item.x - skiffCentre) < SKIFF.width / 2 + item.radius;
      const inNetY = item.y + item.radius > netTop && item.y - item.radius < netBottom;

      if (inNetX && inNetY) {
        if (item.kind === KIND_MINE) {
          if (this.invulnerable <= 0) {
            events |= this.loseLife(item.x, item.y);
            this.items.splice(i, 1);
            if (events & EVENT_OVER) break;
          }
          continue;
        }
        if (item.kind === KIND_SHARD || item.kind === KIND_CORE) {
          this.combo += 1;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.caught += 1;
          events |= EVENT_CATCH;
          if (item.kind === KIND_CORE) {
            this.cores += 1;
            this.addScore(SCORE.core, item.x, item.y - 18, 'NOVA CORE');
            this.burst(item.x, item.y, '#ffb703', 26, 340);
          } else {
            this.addScore(SCORE.shard, item.x, item.y - 18, 'SHARD');
            this.burst(item.x, item.y, '#59f7ff', 12, 220);
          }
          if (item.kind === KIND_SHARD) {
            this.caughtWave += 1;
            if (this.caughtWave >= def.quota) {
              this.wave += 1;
              this.caughtWave = 0;
              this.breather = 2.0;
              const bonus = SCORE.waveBonus * this.wave;
              this.score += bonus;
              this.banner = `WAVE ${this.wave - 1} CLEAR  +${bonus}`;
              this.bannerTimer = 2.0;
              events |= EVENT_WAVE;
            }
          }
          this.items.splice(i, 1);
          continue;
        }
        if (item.kind === KIND_POWER) {
          if (item.power === 'magnet') {
            this.magnetTimer = POWER.magnetSeconds;
            this.popup(item.x, item.y - 18, 'MAGNET 6s', '#c77dff');
          } else if (item.power === 'shield') {
            this.shield = true;
            this.popup(item.x, item.y - 18, 'SHIELD UP', '#4cc9f0');
          } else {
            this.slowTimer = POWER.slowSeconds;
            this.popup(item.x, item.y - 18, 'SLOW-MO 5s', '#80ed99');
          }
          this.burst(item.x, item.y, '#ffffff', 16, 240);
          this.items.splice(i, 1);
          continue;
        }
      }

      // Graze: a mine that threads the net's edge without touching pays for nerve.
      if (item.kind === KIND_MINE && !item.grazed && this.invulnerable <= 0
        && item.y > netTop - 30 && item.y < netBottom + 30
        && Math.abs(item.x - skiffCentre) < SKIFF.width / 2 + 46) {
        item.grazed = true;
        this.grazed += 1;
        this.score += SCORE.graze;
        this.popup(item.x, item.y - 22, `GRAZE +${SCORE.graze}`, '#ff8fa3');
      }

      // Missed light breaks the combo; mines that fall past are simply dodged.
      if (item.y > FIELD.height + 30) {
        if (item.kind === KIND_SHARD || item.kind === KIND_CORE) {
          if (this.combo >= 5) this.popup(item.x, FIELD.height - 60, `COMBO x${this.combo} LOST`, '#ff8fa3');
          this.combo = 0;
          this.missed += 1;
        }
        this.items.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    for (let i = this.popups.length - 1; i >= 0; i -= 1) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= 34 * dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    // Starfield drifts down slowly, twinkling as it goes.
    for (const star of this.stars) {
      star.y += (4 + star.layer * 7) * dt;
      star.twinkle += dt * 2;
      if (star.y > FIELD.height + 2) {
        star.y = -2;
        star.x = this.rng() * FIELD.width;
      }
    }
    return events;
  }
}
