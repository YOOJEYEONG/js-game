import { state }      from '../app/state.js';
import { WEAPON_META } from '../shared/weaponDefs.js';

// ── HP ──────────────────────────────────────────────────────────────────────
export function updateHpUI() {
  const p   = state.player;
  const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));

  const fill = document.getElementById('hpFill');
  fill.style.width = pct + '%';

  // Colour shift based on health
  fill.classList.remove('warn', 'crit');
  if (pct <= 25) fill.classList.add('crit');
  else if (pct <= 50) fill.classList.add('warn');

  document.getElementById('hpText').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
}

// ── XP ──────────────────────────────────────────────────────────────────────
export function updateXpUI(xp, needed) {
  const pct = Math.min(100, (xp / needed) * 100);
  document.getElementById('xpFill').style.width = pct + '%';
  document.getElementById('xpText').textContent = `${Math.floor(xp)} / ${needed}`;
}

// ── Level ────────────────────────────────────────────────────────────────────
export function updateLevelUI(level) {
  document.getElementById('levelBadge').textContent = 'Lv.' + level;
}

// ── Kills ────────────────────────────────────────────────────────────────────
export function updateKillUI(kills) {
  document.getElementById('killCount').textContent = `☠ ${kills}마리 처치`;
}

// ── Timer ────────────────────────────────────────────────────────────────────
export function updateTimerUI(elapsed) {
  const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const s = String(Math.floor(elapsed % 60)).padStart(2, '0');
  document.getElementById('timer').textContent = `${m}:${s}`;
}

// ── Weapons ──────────────────────────────────────────────────────────────────
export function updateWeaponUI() {
  const el = document.getElementById('weaponList');
  el.innerHTML = '';
  Object.entries(state.player.weapons).forEach(([wid, lv]) => {
    const meta = WEAPON_META[wid];
    if (!meta) return;
    const slot = document.createElement('div');
    slot.className = 'weaponSlot';
    slot.innerHTML = `<span class="wi">${meta.icon}</span><span>${meta.name}</span><span class="wlv">Lv${lv}</span>`;
    el.appendChild(slot);
  });
}
