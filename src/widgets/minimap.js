import { state } from '../app/state.js';
import { WORLD, W } from '../shared/constants.js';
import { ctx }  from '../shared/canvas.js';

const MW = 100, MH = 100;

export function drawMinimap() {
  const mx = W - MW - 10, my = 10;
  const sx = MW / WORLD, sy = MH / WORLD;

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(mx, my, MW, MH);
  ctx.strokeStyle = '#445';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, MW, MH);

  // Enemies
  ctx.fillStyle = '#ff4444';
  state.enemies.forEach(e => {
    if (!e.dead) ctx.fillRect(mx + e.x * sx - 1, my + e.y * sy - 1, 2, 2);
  });

  // Gems
  ctx.fillStyle = '#44ff88';
  state.gems.forEach(g => ctx.fillRect(mx + g.x * sx - 0.5, my + g.y * sy - 0.5, 1, 1));

  // Player
  ctx.fillStyle = '#4488ff';
  ctx.beginPath();
  ctx.arc(mx + state.player.x * sx, my + state.player.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
}
