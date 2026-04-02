/**
 * floatingText.js — floating damage numbers (Stage 5 requirement)
 *
 * Numbers rise upward and fade out over ~0.9 seconds.
 * Colour scales with damage magnitude.
 */
import { state } from '../app/state.js';
import { ctx }   from '../shared/canvas.js';

export function createFloatingText(x, y, value) {
  // Colour by damage magnitude
  let color;
  if (value >= 80)      color = '#ff2200';
  else if (value >= 40) color = '#ff8800';
  else if (value >= 15) color = '#ffdd00';
  else                  color = '#ffffff';

  state.floatingTexts.push({
    x,
    y,
    text: Math.ceil(value).toString(),
    color,
    life: 0.9,
    maxLife: 0.9,
    vy: -70,
  });
}

export function updateFloatingTexts(dt) {
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const f = state.floatingTexts[i];
    f.y   += f.vy * dt;
    f.vy  *= 0.88;          // decelerate as it rises
    f.life -= dt;
    if (f.life <= 0) state.floatingTexts.splice(i, 1);
  }
}

export function renderFloatingTexts() {
  ctx.save();
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';

  state.floatingTexts.forEach(f => {
    const alpha = f.life / f.maxLife;
    const scale = 0.8 + alpha * 0.4;  // slightly larger when fresh

    ctx.globalAlpha = alpha;
    ctx.font        = `bold ${Math.round(14 * scale)}px "Segoe UI", sans-serif`;

    // Drop shadow for readability
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillText(f.text, f.x + 1, f.y + 1);

    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  });

  ctx.globalAlpha  = 1;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}
