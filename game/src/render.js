// Starfall Salvage — canvas drawing of the field: nebulae, starfield, falling
// things, the skiff, particles and popups. HUD and screens live in hud.js.
import { FIELD, SKIFF, COLORS } from './config.js';
import { KIND_SHARD, KIND_CORE, KIND_MINE, KIND_POWER } from './world.js';

export function drawField(ctx, world) {
  const shakeX = world.shake > 0 ? (Math.random() - 0.5) * world.shake : 0;
  const shakeY = world.shake > 0 ? (Math.random() - 0.5) * world.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);

  for (const neb of world.nebulae) {
    const grad = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.radius);
    grad.addColorStop(0, `hsla(${neb.hue}, 85%, 55%, 0.20)`);
    grad.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(neb.x - neb.radius, neb.y - neb.radius, neb.radius * 2, neb.radius * 2);
  }

  for (const star of world.stars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.twinkle));
    ctx.globalAlpha = alpha * (0.4 + star.layer * 0.25);
    ctx.fillStyle = star.layer === 2 ? '#cfe9ff' : '#ffffff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  // Faint horizon glow above the salvage deck.
  const horizon = ctx.createLinearGradient(0, SKIFF.y + 60, 0, FIELD.height);
  horizon.addColorStop(0, 'rgba(89, 247, 255, 0)');
  horizon.addColorStop(1, 'rgba(89, 247, 255, 0.10)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, SKIFF.y + 60, FIELD.width, FIELD.height - SKIFF.y - 60);
  ctx.strokeStyle = 'rgba(89, 247, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, SKIFF.y + 62);
  ctx.lineTo(FIELD.width, SKIFF.y + 62);
  ctx.stroke();

  for (const item of world.items) drawItem(ctx, item, world);
  drawSkiff(ctx, world);
  drawParticles(ctx, world);
  drawPopups(ctx, world);
  ctx.restore();
}

function drawItem(ctx, item, world) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.angle);
  if (item.kind === KIND_SHARD) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
    glow.addColorStop(0, 'rgba(89, 247, 255, 0.55)');
    glow.addColorStop(1, 'rgba(89, 247, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-26, -26, 52, 52);
    ctx.fillStyle = COLORS.shard;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 6);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === KIND_CORE) {
    const pulse = 1 + 0.18 * Math.sin(world.time * 6 + item.x);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 34 * pulse);
    glow.addColorStop(0, 'rgba(255, 183, 3, 0.65)');
    glow.addColorStop(1, 'rgba(255, 183, 3, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-34, -34, 68, 68);
    ctx.fillStyle = COLORS.core;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 16 * pulse : 7;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === KIND_MINE) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
    glow.addColorStop(0, 'rgba(255, 59, 92, 0.5)');
    glow.addColorStop(1, 'rgba(255, 59, 92, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-32, -32, 64, 64);
    ctx.fillStyle = '#2b0a12';
    ctx.strokeStyle = COLORS.mine;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
      ctx.lineTo(Math.cos(angle) * 22, Math.sin(angle) * 22);
      ctx.stroke();
    }
    ctx.fillStyle = COLORS.mineGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === KIND_POWER) {
    const colors = { magnet: '#c77dff', shield: '#4cc9f0', slow: '#80ed99' };
    const color = colors[item.power] || '#ffffff';
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = glow;
    ctx.fillRect(-30, -30, 60, 60);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b1020';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.power === 'magnet' ? 'M' : item.power === 'shield' ? 'S' : 'T', 0, 1);
  }
  ctx.restore();
}

function drawSkiff(ctx, world) {
  const blink = world.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0;
  const x = world.skiff.x;
  const y = SKIFF.y;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;

  // Engine glow and trail.
  const trail = ctx.createLinearGradient(0, y + 14, 0, y + 58);
  trail.addColorStop(0, 'rgba(255, 214, 64, 0.7)');
  trail.addColorStop(1, 'rgba(255, 214, 64, 0)');
  ctx.fillStyle = trail;
  const wobble = Math.sin(world.time * 30) * 3;
  ctx.beginPath();
  ctx.moveTo(x + SKIFF.width / 2 - 8, y + 14);
  ctx.lineTo(x + SKIFF.width / 2 + 8, y + 14);
  ctx.lineTo(x + SKIFF.width / 2 + wobble, y + 52);
  ctx.closePath();
  ctx.fill();

  // Hull: a swept salvage skiff with side wings and a collector net arcing
  // over it. The net's prongs glow cyan so the catch zone reads at a glance.
  ctx.fillStyle = COLORS.hullDark;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 10);
  ctx.lineTo(x + 16, y - 8);
  ctx.lineTo(x + SKIFF.width - 16, y - 8);
  ctx.lineTo(x + SKIFF.width - 2, y + 10);
  ctx.lineTo(x + SKIFF.width - 20, y + 16);
  ctx.lineTo(x + 20, y + 16);
  ctx.closePath();
  ctx.fill();
  // Swept wings.
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 8);
  ctx.lineTo(x - 12, y + 20);
  ctx.lineTo(x + 2, y + 20);
  ctx.lineTo(x + 16, y + 12);
  ctx.closePath();
  ctx.moveTo(x + SKIFF.width - 6, y + 8);
  ctx.lineTo(x + SKIFF.width + 12, y + 20);
  ctx.lineTo(x + SKIFF.width - 2, y + 20);
  ctx.lineTo(x + SKIFF.width - 16, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.hull;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 8);
  ctx.lineTo(x + SKIFF.width - 16, y - 8);
  ctx.lineTo(x + SKIFF.width - 24, y + 8);
  ctx.lineTo(x + 24, y + 8);
  ctx.closePath();
  ctx.fill();

  // Slim canopy, set into the hull — no big round eye.
  ctx.fillStyle = '#12324a';
  ctx.beginPath();
  ctx.moveTo(x + SKIFF.width / 2 - 12, y - 4);
  ctx.lineTo(x + SKIFF.width / 2 - 5, y - 13);
  ctx.lineTo(x + SKIFF.width / 2 + 5, y - 13);
  ctx.lineTo(x + SKIFF.width / 2 + 12, y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(89, 247, 255, 0.85)';
  ctx.fillRect(x + SKIFF.width / 2 - 5, y - 12, 10, 3);

  // Collector net: a thin arc high over the hull, prongs at its ends.
  ctx.strokeStyle = '#59f7ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 6);
  ctx.quadraticCurveTo(x + SKIFF.width / 2, y - 40, x + SKIFF.width - 6, y - 6);
  ctx.stroke();
  ctx.fillStyle = '#59f7ff';
  ctx.beginPath();
  ctx.arc(x + 6, y - 6, 3, 0, Math.PI * 2);
  ctx.arc(x + SKIFF.width - 6, y - 6, 3, 0, Math.PI * 2);
  ctx.fill();

  if (world.shield) {
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + SKIFF.width / 2, y, 58, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (world.magnetTimer > 0) {
    ctx.strokeStyle = 'rgba(199, 125, 255, 0.55)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + SKIFF.width / 2, y, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of world.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.font = 'bold 19px monospace';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
