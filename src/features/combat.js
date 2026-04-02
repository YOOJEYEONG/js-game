/**
 * combat.js — hitEnemy, getNearestEnemy
 *
 * Lives in features/ because it orchestrates multiple entities
 * (enemy hp, gem drops, particles, kill tracking).
 *
 * Dependency order (no cycles):
 *   combat → enemy, gem, particle, state, utils
 *   enemy  → (leaf: state, utils, canvas)
 *   gem    → levelup → weaponDefs (leaf)
 */
import { state }               from '../app/state.js';
import { rnd, dist }           from '../shared/utils.js';
import { createParticle }      from '../entities/particle.js';
import { createGem }           from '../entities/gem.js';
import { createFloatingText }  from '../entities/floatingText.js';

/**
 * Deal damage to an enemy.
 * Uses `e.dead` flag — never splices during iteration.
 * Dead enemies are swept out at the end of updateEnemies().
 */
export function hitEnemy(e, dmg) {
  if (e.dead) return;

  e.hp    -= dmg;
  e.flashT = 0.15;
  createParticle(e.x + rnd(-8, 8), e.y - 10, '#ffff88', 4 + Math.random() * 4, 0.25);
  createFloatingText(e.x + rnd(-10, 10), e.y - e.r - 5, dmg);

  if (e.hp <= 0) {
    e.dead = true;
    state.kills++;
    // Gem drops
    const val = e.xpValue || 1;
    for (let i = 0; i < Math.ceil(val / 3); i++) {
      createGem(e.x + rnd(-14, 14), e.y + rnd(-14, 14), Math.min(3, val));
    }
    // Death burst
    for (let i = 0; i < 10; i++) {
      createParticle(e.x, e.y, e.color || '#ff4444', 5 + Math.random() * 6, 0.4 + Math.random() * 0.3);
    }
  }
}

export function getNearestEnemy(origin) {
  let best = null, bd = Infinity;
  state.enemies.forEach(e => {
    if (e.dead) return;
    const d = dist(origin, e);
    if (d < bd) { bd = d; best = e; }
  });
  return best;
}
