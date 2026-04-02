import { state }                   from '../app/state.js';
import { rnd, rndInt }             from '../shared/utils.js';
import { WORLD }                   from '../shared/constants.js';
import { getEnemyPool, createEnemy } from '../entities/enemy.js';

export function updateSpawner(dt) {
  const wl       = Math.min(10, Math.floor(state.elapsed / 60) + 1);
  const rate     = Math.max(0.15, 1.0 - state.elapsed / 300);
  state.spawnTimer -= dt;
  if (state.spawnTimer > 0) return;
  state.spawnTimer = rate;

  const count = 1 + Math.floor(state.elapsed / 120);
  for (let i = 0; i < count; i++) spawnOne(wl);
}

function spawnOne(wl) {
  const p     = state.player;
  const types = getEnemyPool(wl);
  const type  = types[rndInt(0, types.length - 1)];
  const range = 520;
  const side  = rndInt(0, 3);

  let x, y;
  if      (side === 0) { x = p.x + rnd(-range, range); y = p.y - range; }
  else if (side === 1) { x = p.x + range;               y = p.y + rnd(-range, range); }
  else if (side === 2) { x = p.x + rnd(-range, range); y = p.y + range; }
  else                 { x = p.x - range;               y = p.y + rnd(-range, range); }

  x = Math.max(20, Math.min(WORLD - 20, x));
  y = Math.max(20, Math.min(WORLD - 20, y));
  state.enemies.push(createEnemy(type, x, y));
}
