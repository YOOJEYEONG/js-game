import { state }          from '../app/state.js';
import { dist }           from '../shared/utils.js';
import { ctx }            from '../shared/canvas.js';
import { hitEnemy }       from '../features/combat.js';
import { createParticle } from './particle.js';

export function createProjectile(opts) {
  state.projectiles.push({ pierce: 1, ...opts });
}

export function updateProjectiles(dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.x    += p.vx * dt;
    p.y    += p.vy * dt;
    p.life -= dt;

    if (p.life <= 0) {
      // Bomb explosion on expiry
      if (p.explodeR) {
        state.enemies.forEach(e => {
          if (!e.dead && dist(p, e) < p.explodeR + e.r) hitEnemy(e, p.dmg);
        });
        for (let k = 0; k < 14; k++) createParticle(p.x, p.y, '#ff8844', 7 + Math.random() * 8, 0.5 + Math.random() * 0.3);
      }
      state.projectiles.splice(i, 1);
      continue;
    }

    // Standard projectile — hit enemies
    if (!p.explodeR) {
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (e.dead) continue;
        if (dist(p, e) < p.r + e.r) {
          hitEnemy(e, p.dmg);
          p.pierce--;
          if (p.pierce <= 0) { state.projectiles.splice(i, 1); break; }
        }
      }
    }
  }
}

export function renderProjectiles() {
  state.projectiles.forEach(p => {
    ctx.save();
    ctx.fillStyle   = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur  = 12;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}
