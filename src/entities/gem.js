import { state }   from '../app/state.js';
import { dist }    from '../shared/utils.js';
import { ctx }     from '../shared/canvas.js';
import { gainXp }  from '../features/levelup.js';

export function createGem(x, y, val) {
  state.gems.push({ x, y, val });
}

export function updateGems(dt) {
  const p = state.player;
  // 레벨에 따라 흡수 범위 증가 (Lv5에서 최대, 이후 고정)
  const levelBonus = Math.min(p.level - 1, 4) * 50;
  const magnetR    = p.magnetR + levelBonus;

  for (let i = state.gems.length - 1; i >= 0; i--) {
    const g = state.gems[i];
    const d = dist(p, g);

    // Magnetic pull
    if (d < magnetR) {
      const speed = 200 + (magnetR - d) * 3;
      const ang   = Math.atan2(p.y - g.y, p.x - g.x);
      g.x += Math.cos(ang) * speed * dt;
      g.y += Math.sin(ang) * speed * dt;
    }

    // Collect
    if (dist(p, g) < 20) {
      gainXp(g.val);
      state.gems.splice(i, 1);
    }
  }
}

export function renderGems() {
  const pulse = 1 + Math.sin(Date.now() * 0.005) * 0.18;
  state.gems.forEach(g => {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle   = g.val >= 3 ? '#ffd700' : g.val >= 2 ? '#44aaff' : '#44ff88';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur  = 6;
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}
