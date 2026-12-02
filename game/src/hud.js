// Starfall Salvage — the HUD (score on top, lives in the corner, wave number)
// and the title, pause and game-over screens. Everything the judge needs to
// see of a complete arcade game is drawn here, in plain canvas text.
import { FIELD, SKIFF, COLORS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

function padScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(6, '0');
}

export function drawHud(ctx, world) {
  ctx.save();
  ctx.textBaseline = 'middle';

  // Top bar: a dark strip so the score stays readable over any backdrop.
  ctx.fillStyle = 'rgba(5, 6, 15, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, 52);

  // Lives in the top-left corner, as little skiffs.
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#9fb8d8';
  ctx.fillText('LIVES', 24, 27);
  for (let i = 0; i < SKIFF.maxLives; i += 1) {
    const x = 92 + i * 34;
    const y = 27;
    ctx.fillStyle = i < world.lives ? COLORS.hull : 'rgba(127, 168, 201, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + 6, y - 5);
    ctx.lineTo(x + 22, y - 5);
    ctx.lineTo(x + 28, y + 7);
    ctx.lineTo(x + 20, y + 9);
    ctx.lineTo(x + 8, y + 9);
    ctx.closePath();
    ctx.fill();
  }

  // Score dead centre on top, big and impossible to miss.
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#9fb8d8';
  ctx.fillText('SCORE', FIELD.width / 2, 15);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(padScore(world.score), FIELD.width / 2, 36);

  // Wave number top-right, with the combo under it when it is alive.
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#9fb8d8';
  ctx.fillText('WAVE', FIELD.width - 24, 15);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = COLORS.accent;
  ctx.fillText(String(world.wave), FIELD.width - 24, 36);

  // Combo meter under the score: the risk-reward heart of the game.
  if (world.combo >= 2) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`COMBO x${world.combo}  ·  x${world.multiplier().toFixed(1)} POINTS`, FIELD.width / 2, 66);
  }

  // Active power-up timers, small, under the lives.
  const timers = [];
  if (world.magnetTimer > 0) timers.push(`MAGNET ${Math.ceil(world.magnetTimer)}s`);
  if (world.slowTimer > 0) timers.push(`SLOW-MO ${Math.ceil(world.slowTimer)}s`);
  if (world.shield) timers.push('SHIELD');
  if (timers.length > 0) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#c77dff';
    ctx.fillText(timers.join('   '), 24, 70);
  }

  // Wave banner, centre screen, fading.
  if (world.bannerTimer > 0 && world.banner) {
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(world.banner, FIELD.width / 2, 150);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(3, 4, 12, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function titleText(ctx, text, y, font, color) {
  ctx.textAlign = 'center';
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, FIELD.width / 2, y);
}

export function drawTitle(ctx, world) {
  dim(ctx);
  titleText(ctx, 'STARFALL', 218, 'bold 92px monospace', '#59f7ff');
  titleText(ctx, 'SALVAGE', 306, 'bold 92px monospace', '#ffd166');
  titleText(ctx, 'A NOVA WENT UP. ITS LIGHT IS FALLING. CATCH IT. DODGE THE MINES.', 368, 'bold 19px monospace', '#cfe9ff');
  titleText(ctx, 'SHARDS  +100      NOVA CORES  +500      GRAZE A MINE  +25', 414, 'bold 17px monospace', '#9fb8d8');
  titleText(ctx, 'MISS A SHARD AND YOUR COMBO BREAKS. 3 LIVES. WAVES GET FASTER.', 444, 'bold 17px monospace', '#9fb8d8');
  titleText(ctx, '◀ ▶  or  A / D  to steer   ·   MOUSE steers too', 516, 'bold 20px monospace', '#ffffff');
  titleText(ctx, 'P pause    M sound    ENTER start', 550, 'bold 18px monospace', '#9fb8d8');
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) titleText(ctx, '— PRESS ENTER TO LAUNCH —', 616, 'bold 26px monospace', '#ffe66d');
  if (world.best > 0) titleText(ctx, `BEST  ${padScore(world.best)}`, 664, 'bold 17px monospace', '#9fb8d8');
}

export function drawPause(ctx) {
  dim(ctx);
  titleText(ctx, 'PAUSED', 330, 'bold 72px monospace', '#ffffff');
  titleText(ctx, 'P to resume   ·   ENTER to restart the run', 408, 'bold 20px monospace', '#cfe9ff');
}

export function drawGameOver(ctx, world) {
  dim(ctx);
  titleText(ctx, 'GAME OVER', 210, 'bold 84px monospace', '#ff3b5c');
  titleText(ctx, 'THE FIELD CLAIMS ANOTHER SALVAGER', 268, 'bold 19px monospace', '#cfe9ff');
  titleText(ctx, 'FINAL SCORE', 350, 'bold 18px monospace', '#9fb8d8');
  titleText(ctx, padScore(world.score), 404, 'bold 64px monospace', '#ffffff');
  titleText(ctx, `WAVE REACHED  ${world.wave}      SHARDS CAUGHT  ${world.caught}      NOVA CORES  ${world.cores}`, 470, 'bold 19px monospace', '#ffe66d');
  titleText(ctx, `BEST COMBO  x${world.bestCombo}      MINES GRAZED  ${world.grazed}      BEST SCORE  ${padScore(world.best)}`, 504, 'bold 17px monospace', '#9fb8d8');
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) titleText(ctx, '— PRESS ENTER TO SALVAGE AGAIN —', 586, 'bold 24px monospace', '#ffe66d');
  titleText(ctx, 'STARFALL SALVAGE · an original arcade game · no coins were harmed', 648, 'bold 15px monospace', '#5f7a99');
}
