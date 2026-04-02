import { WORLD } from '../shared/constants.js';
import { state } from '../app/state.js';
import { ctx }   from '../shared/canvas.js';

export function createPlayer() {
  return {
    x: WORLD / 2, y: WORLD / 2,
    hp: 100, maxHp: 100,
    speed: 160,
    level: 1, xp: 0,
    recovery: 0, armor: 0, magnetR: 100,
    lastAngle: 0,
    orbAngle: 0,
    orbs: [],
    weapons: { orb: 1 },
  };
}

export function renderPlayer() {
  const p = state.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#4488ff';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = '#88aaff';
  ctx.beginPath();
  ctx.arc(-4, -4, 8, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (follow lastAngle)
  const a  = p.lastAngle;
  const ex = Math.cos(a) * 6, ey = Math.sin(a) * 6;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(ex - Math.sin(a) * 4, ey + Math.cos(a) * 4, 4, 0, Math.PI * 2);
  ctx.arc(ex + Math.sin(a) * 4, ey - Math.cos(a) * 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#002288';
  ctx.beginPath();
  ctx.arc(ex - Math.sin(a) * 4 + Math.cos(a) * 1.5, ey + Math.cos(a) * 4 + Math.sin(a) * 1.5, 2, 0, Math.PI * 2);
  ctx.arc(ex + Math.sin(a) * 4 + Math.cos(a) * 1.5, ey - Math.cos(a) * 4 + Math.sin(a) * 1.5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderOrbs() {
  (state.player.orbs || []).forEach(orb => {
    ctx.save();
    ctx.fillStyle   = '#aa88ff';
    ctx.shadowColor = '#aa88ff';
    ctx.shadowBlur  = 18;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();
    // Specular
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(orb.x - orb.r * 0.3, orb.y - orb.r * 0.3, orb.r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

export function renderAura() {
  const p = state.player;
  if (!p.weapons.aura) return;
  const lv = p.weapons.aura;
  const r  = 60 + lv * 12;
  ctx.save();
  const g = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, r);
  g.addColorStop(0, 'rgba(255,120,0,0.18)');
  g.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
