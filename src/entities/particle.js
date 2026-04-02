import { state } from '../app/state.js';
import { rnd }   from '../shared/utils.js';
import { ctx }   from '../shared/canvas.js';

export function createParticle(x, y, color, r, life) {
  const ang = rnd(0, Math.PI * 2);
  const spd = rnd(40, 140);
  state.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color, r, life, maxLife: life });
}

export function updateParticles(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x  += p.vx * dt;
    p.y  += p.vy * dt;
    p.vx *= 0.9;
    p.vy *= 0.9;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

export function renderParticles() {
  state.particles.forEach(p => {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.5, p.r * alpha), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}
