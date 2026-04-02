/**
 * weapons.js — all weapon fire logic + visual effects rendering.
 *
 * Orb collision is handled here (not in enemy.js) to avoid import cycles.
 * Key bug fixes:
 *   - Orb rotation speed corrected (was ~0.0008 rad/frame, now ~0.024 rad/frame)
 *   - Orb damage uses per-enemy cooldown, not a stuck orbHit flag
 *   - Whip/aura use [...state.enemies] snapshot before calling hitEnemy
 */
import { state }           from '../app/state.js';
import { dist, rnd }       from '../shared/utils.js';
import { ctx }             from '../shared/canvas.js';
import { WEAPON_META }     from '../shared/weaponDefs.js';
import { hitEnemy, getNearestEnemy } from './combat.js';
import { createProjectile } from '../entities/projectile.js';
import { createParticle }   from '../entities/particle.js';

// ─── Fire definitions ────────────────────────────────────────────────────────
const FIRE = {
  orb(p, dt) {
    const lv     = p.weapons.orb;
    const count  = 1 + Math.floor(lv / 2);
    const dmg    = 10 + lv * 8;
    const radius = 90 + lv * 10;
    // Fixed rotation speed: 1.5 rad/s base, +0.12/lv (was broken at ~0.05 rad/s)
    p.orbAngle = (p.orbAngle || 0) + dt * (1.5 + lv * 0.12);

    p.orbs = [];
    for (let i = 0; i < count; i++) {
      const a = p.orbAngle + (Math.PI * 2 / count) * i;
      p.orbs.push({ x: p.x + Math.cos(a) * radius, y: p.y + Math.sin(a) * radius, dmg, r: 14 + lv });
    }

    // Orb hit detection — cooldown per enemy prevents stuck damage
    p.orbs.forEach(orb => {
      state.enemies.forEach(e => {
        if (e.dead) return;
        if (Math.hypot(e.x - orb.x, e.y - orb.y) < e.r + orb.r) {
          if ((e.orbCooldown || 0) <= 0) {
            hitEnemy(e, orb.dmg);
            e.orbCooldown = 0.4;
          }
        }
      });
    });
  },

  dagger(p, dt) {
    const lv  = p.weapons.dagger;
    const cd  = Math.max(0.25, 1.2 - lv * 0.1);
    p.daggerCd = (p.daggerCd || 0) - dt;
    if (p.daggerCd > 0) return;
    p.daggerCd = cd;

    const count  = 1 + Math.floor(lv / 3);
    const dmg    = 15 + lv * 12;
    const speed  = 360 + lv * 20;
    const target = getNearestEnemy(p);
    const ang    = target ? Math.atan2(target.y - p.y, target.x - p.x) : (p.lastAngle || 0);

    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.2;
      createProjectile({
        x: p.x, y: p.y,
        vx: Math.cos(ang + spread) * speed,
        vy: Math.sin(ang + spread) * speed,
        dmg, r: 6, color: '#88ccff', life: 1.2,
        pierce: 1 + Math.floor(lv / 4),
      });
    }
  },

  whip(p, dt) {
    const lv = p.weapons.whip;
    p.whipCd  = (p.whipCd || 0) - dt;
    const cd  = Math.max(0.4, 1.8 - lv * 0.15);
    if (p.whipCd > 0) return;
    p.whipCd = cd;

    const dmg = 20 + lv * 15;
    const w   = 120 + lv * 15, h = 60 + lv * 8;
    const dir = p.lastAngle || 0;
    p.whipAnim = { t: 0.3, dir };

    // Snapshot enemies before hitEnemy can mark any dead
    [...state.enemies].forEach(e => {
      if (e.dead) return;
      const dx =  (e.x - p.x) * Math.cos(-dir) - (e.y - p.y) * Math.sin(-dir);
      const dy =  (e.x - p.x) * Math.sin(-dir) + (e.y - p.y) * Math.cos(-dir);
      if (Math.abs(dx) < w / 2 && Math.abs(dy) < h / 2) hitEnemy(e, dmg);
    });
    createParticle(p.x + Math.cos(dir) * 60, p.y + Math.sin(dir) * 60, '#ff8844', 16, 0.3);
  },

  bomb(p, dt) {
    const lv  = p.weapons.bomb;
    p.bombCd  = (p.bombCd || 0) - dt;
    const cd  = Math.max(0.8, 3.5 - lv * 0.3);
    if (p.bombCd > 0) return;
    p.bombCd = cd;

    const target = getNearestEnemy(p);
    if (!target) return;
    createProjectile({
      x: target.x, y: target.y, vx: 0, vy: 0,
      dmg: 40 + lv * 25,
      r: 8, color: '#ff6600',
      life: 0.05,
      explodeR: 80 + lv * 15,
    });
  },

  lightning(p, dt) {
    const lv = p.weapons.lightning;
    p.lightCd = (p.lightCd || 0) - dt;
    const cd  = Math.max(0.5, 2.5 - lv * 0.2);
    if (p.lightCd > 0) return;
    p.lightCd = cd;

    const dmg    = 30 + lv * 20;
    const chains = 1 + Math.floor(lv / 2);
    const targets = [...state.enemies]
      .filter(e => !e.dead)
      .sort((a, b) => dist(p, a) - dist(p, b))
      .slice(0, chains);

    targets.forEach(e => {
      hitEnemy(e, dmg);
      p.lightFlash = { x: e.x, y: e.y, t: 0.2 };
      for (let i = 0; i < 7; i++) createParticle(e.x, e.y, '#aaeeff', 5, 0.3);
    });
  },

  aura(p, dt) {
    const lv = p.weapons.aura;
    p.auraTick = (p.auraTick || 0) - dt;
    if (p.auraTick > 0) return;
    p.auraTick = 0.5;

    const dmg = 5 + lv * 4;
    const r   = 60 + lv * 12;
    [...state.enemies].forEach(e => {
      if (!e.dead && dist(p, e) < r) hitEnemy(e, dmg);
    });
  },

  excalibur(p, dt) {
    const lv = p.weapons.excalibur;
    p.excaliburCd = (p.excaliburCd || 0) - dt;
    const cd = Math.max(1.5, 3.0 - (lv - 1) * 0.3);
    if (p.excaliburCd > 0) return;
    p.excaliburCd = cd;

    const dmg = 150 + lv * 80;
    const r   = 200 + lv * 30;

    // 광역 피해
    [...state.enemies].forEach(e => {
      if (!e.dead && dist(p, e) < r) hitEnemy(e, dmg);
    });

    // 시각 효과: 황금빛 충격파
    p.excaliburAnim = { t: 0.5, r };
    // 파티클 방사
    for (let i = 0; i < 24; i++) {
      const a  = (Math.PI * 2 / 24) * i;
      const pr = r * (0.6 + Math.random() * 0.4);
      createParticle(
        p.x + Math.cos(a) * pr,
        p.y + Math.sin(a) * pr,
        '#ffd700', 8 + Math.random() * 6, 0.5 + Math.random() * 0.3
      );
    }
    for (let i = 0; i < 12; i++) {
      createParticle(
        p.x + rnd(-40, 40), p.y + rnd(-40, 40),
        '#ffffff', 6 + Math.random() * 4, 0.4
      );
    }
  },
};

// ─── Public API ──────────────────────────────────────────────────────────────
export function fireWeapons(dt) {
  const p = state.player;
  Object.keys(p.weapons).forEach(wid => {
    if (FIRE[wid]) FIRE[wid](p, dt);
  });
}

export function renderWeaponEffects() {
  const p = state.player;

  // Lightning line
  if (p.lightFlash && p.lightFlash.t > 0) {
    p.lightFlash.t -= 0.016;
    ctx.save();
    ctx.strokeStyle = '#aaeeff';
    ctx.lineWidth   = 3;
    ctx.shadowColor = '#aaeeff';
    ctx.shadowBlur  = 20;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.lightFlash.x, p.lightFlash.y);
    ctx.stroke();
    ctx.restore();
  }

  // Whip arc
  if (p.whipAnim && p.whipAnim.t > 0) {
    p.whipAnim.t -= 0.016;
    ctx.save();
    ctx.strokeStyle = `rgba(255,136,68,${Math.min(1, p.whipAnim.t * 3)})`;
    ctx.lineWidth   = 7;
    ctx.shadowColor = '#ff8844';
    ctx.shadowBlur  = 18;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 80, p.whipAnim.dir - 0.8, p.whipAnim.dir + 0.8);
    ctx.stroke();
    ctx.restore();
  }

  // Excalibur shockwave
  if (p.excaliburAnim && p.excaliburAnim.t > 0) {
    p.excaliburAnim.t -= 0.016;
    const progress = 1 - p.excaliburAnim.t / 0.5;
    const alpha    = Math.max(0, 1 - progress * 1.6);
    const radius   = p.excaliburAnim.r * (0.3 + progress * 0.7);
    ctx.save();
    ctx.globalAlpha = alpha;
    // 외곽 충격파 원
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth   = 6 - progress * 4;
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur  = 40;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    // 내부 빛 채움
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
    grad.addColorStop(0,   `rgba(255,255,200,${alpha * 0.25})`);
    grad.addColorStop(0.6, `rgba(255,215,0,${alpha * 0.08})`);
    grad.addColorStop(1,   'rgba(255,215,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
