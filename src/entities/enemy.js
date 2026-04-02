/**
 * enemy.js — factory, update (movement + separation + knockback + player damage), render
 *
 * Stage 2 requirements implemented:
 *   ✅ Enemies spawn from off-screen edges   (spawner.js)
 *   ✅ Enemies track toward player
 *   ✅ Separation / swarm logic              ← this file
 *
 * Stage 5 requirements implemented:
 *   ✅ Knockback velocity (vx, vy)           ← applied by combat.js, resolved here
 *   ✅ Flash on hit                          ← flashT
 */
import { state } from '../app/state.js';
import { clamp } from '../shared/utils.js';
import { WORLD } from '../shared/constants.js';
import { ctx }   from '../shared/canvas.js';

// ─── Enemy type pool ──────────────────────────────────────────────────────────
export function getEnemyPool(wl) {
  const pool = [
    { hp: 30 + wl * 8,   maxHp: 30 + wl * 8,   speed: 55 + wl * 3,  dmg: 8  + wl * 2, r: 14, color: '#cc3333', xpValue: 1 },
    { hp: 20 + wl * 5,   maxHp: 20 + wl * 5,   speed: 90 + wl * 5,  dmg: 6  + wl * 2, r: 10, color: '#cc7733', xpValue: 1 },
  ];
  if (wl >= 2) pool.push({ hp: 120 + wl * 20, maxHp: 120 + wl * 20, speed: 35 + wl * 2,  dmg: 15 + wl * 3, r: 22, color: '#884444', xpValue: 3 });
  if (wl >= 3) pool.push({ hp: 60  + wl * 10, maxHp: 60  + wl * 10, speed: 70 + wl * 4,  dmg: 10 + wl * 2, r: 16, color: '#9933cc', xpValue: 2 });
  if (wl >= 4) pool.push({ hp: 40  + wl * 8,  maxHp: 40  + wl * 8,  speed: 110 + wl * 6, dmg: 8  + wl * 2, r: 12, color: '#33cc88', xpValue: 2 });
  if (wl >= 5) pool.push({ hp: 300 + wl * 40, maxHp: 300 + wl * 40, speed: 45 + wl * 2,  dmg: 25 + wl * 4, r: 30, color: '#cc4400', xpValue: 6 });
  if (wl >= 7) pool.push({ hp: 80  + wl * 12, maxHp: 80  + wl * 12, speed: 85 + wl * 5,  dmg: 12 + wl * 3, r: 14, color: '#4488ff', xpValue: 3 });
  if (wl >= 9) pool.push({ hp: 500 + wl * 60, maxHp: 500 + wl * 60, speed: 55 + wl * 3,  dmg: 30 + wl * 5, r: 35, color: '#ff2200', xpValue: 10 });
  return pool;
}

export function createEnemy(type, x, y) {
  return {
    ...type,
    x, y,
    dead:        false,
    flashT:      0,
    orbCooldown: 0,
    vx: 0,          // knockback velocity X
    vy: 0,          // knockback velocity Y
  };
}

// ─── Update ───────────────────────────────────────────────────────────────────
export function updateEnemies(dt) {
  const p = state.player;

  // Pass 1: individual movement, timers, knockback decay, player damage
  state.enemies.forEach(e => {
    if (e.dead) return;

    // Knockback velocity (Stage 5) — decays with friction
    if (e.vx !== 0 || e.vy !== 0) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= 0.75;
      e.vy *= 0.75;
      if (Math.abs(e.vx) < 1) e.vx = 0;
      if (Math.abs(e.vy) < 1) e.vy = 0;
    }

    // Move toward player
    const dx = p.x - e.x, dy = p.y - e.y;
    const d  = Math.hypot(dx, dy);
    if (d > 0) {
      e.x += (dx / d) * e.speed * dt;
      e.y += (dy / d) * e.speed * dt;
    }

    // Keep inside world bounds
    e.x = clamp(e.x, e.r, WORLD - e.r);
    e.y = clamp(e.y, e.r, WORLD - e.r);

    // Timers
    if (e.flashT      > 0) e.flashT      -= dt;
    if (e.orbCooldown > 0) e.orbCooldown -= dt;

    // Contact damage to player
    if (d < e.r + 16) {
      p.hp -= Math.max(1, e.dmg - p.armor) * dt;
    }
  });

  // Pass 2: enemy–enemy separation (Stage 2 — swarm/collision)
  // Using i < j trick so each pair is processed exactly once → O(n(n-1)/2)
  const enemies = state.enemies;
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (a.dead) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (b.dead) continue;
      const dx   = a.x - b.x, dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      const minD = a.r + b.r + 1;
      if (dist < minD && dist > 0) {
        // Push both enemies apart equally
        const push = (minD - dist) * 0.4;
        const px   = (dx / dist) * push;
        const py   = (dy / dist) * push;
        a.x += px; a.y += py;
        b.x -= px; b.y -= py;
      }
    }
  }

  // Remove dead enemies (safe — done after full iteration)
  state.enemies = state.enemies.filter(e => !e.dead);
}

// ─── Render ───────────────────────────────────────────────────────────────────
export function renderEnemies() {
  state.enemies.forEach(e => {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Body
    ctx.fillStyle = e.flashT > 0 ? '#ffffff' : e.color;
    ctx.beginPath();
    ctx.arc(0, 0, e.r, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(e.r * 0.35, -e.r * 0.2, e.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(e.r * 0.35, -e.r * 0.22, e.r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // HP bar
    const pct = clamp(e.hp / e.maxHp, 0, 1);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-e.r, e.r + 4, e.r * 2, 4);
    ctx.fillStyle = pct > 0.5 ? '#44dd44' : pct > 0.25 ? '#ffaa00' : '#ff3333';
    ctx.fillRect(-e.r, e.r + 4, e.r * 2 * pct, 4);

    ctx.restore();
  });
}
