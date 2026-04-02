import { state }         from '../app/state.js';
import { XP_TABLE }      from '../shared/constants.js';
import { WEAPON_META, ALL_WEAPONS, weaponUpgradeDesc } from '../shared/weaponDefs.js';
import { updateXpUI, updateLevelUI, updateWeaponUI }   from '../widgets/ui.js';
import { showPanel }     from '../widgets/overlay.js';

// ─── XP / Level ──────────────────────────────────────────────────────────────
export function xpForLevel(lv) {
  return XP_TABLE[Math.min(lv - 1, XP_TABLE.length - 1)] ?? lv * 500;
}

export function gainXp(amount) {
  const p      = state.player;
  p.xp        += amount;
  const needed = xpForLevel(p.level);
  if (p.xp >= needed) {
    p.xp -= needed;
    p.level++;
    updateLevelUI(p.level);
    triggerLevelUp();
  }
  updateXpUI(p.xp, xpForLevel(p.level));
}

// ─── Level-up panel ──────────────────────────────────────────────────────────
export function triggerLevelUp() {
  state.paused = true;
  const choices = buildChoices();
  const cards   = document.getElementById('upgradeCards');
  cards.innerHTML = '';

  choices.forEach(u => {
    const card   = document.createElement('div');
    card.className = 'upgradeCard';
    card.innerHTML = `<div class="icon">${u.icon}</div><div class="name">${u.name}</div><div class="desc">${u.desc}</div>`;
    card.onclick = () => {
      u.apply(state.player);
      updateWeaponUI();
      showPanel('none');
      state.paused = false;
    };
    cards.appendChild(card);
  });

  showPanel('levelUp');
}

function buildChoices() {
  const p    = state.player;
  const pool = [];

  // Upgrades for owned weapons
  ALL_WEAPONS.forEach(wid => {
    const lv = p.weapons[wid] || 0;
    if (lv > 0 && lv < WEAPON_META[wid].maxLevel) {
      const meta = WEAPON_META[wid];
      pool.push({
        icon: meta.icon,
        name: `${meta.name} 강화 Lv${lv + 1}`,
        desc: weaponUpgradeDesc(wid, lv + 1),
        apply: p => { p.weapons[wid] = lv + 1; },
      });
    }
  });

  // New weapons (cap at 6 slots)
  if (Object.keys(p.weapons).length < 6) {
    ALL_WEAPONS.forEach(wid => {
      if (!p.weapons[wid]) {
        const meta = WEAPON_META[wid];
        pool.push({
          icon: meta.icon,
          name: `${meta.name} 습득`,
          desc: weaponUpgradeDesc(wid, 1),
          apply: p => { p.weapons[wid] = 1; },
        });
      }
    });
  }

  // Stat upgrades
  STAT_UPGRADES.forEach(u => pool.push({ ...u }));

  return pool.sort(() => Math.random() - 0.5).slice(0, 3);
}

const STAT_UPGRADES = [
  { icon: '❤️', name: '최대 체력+',   desc: '최대 HP +40, 현재 HP 회복',    apply: p => { p.maxHp += 40; p.hp = Math.min(p.hp + 40, p.maxHp); } },
  { icon: '👟', name: '이동속도+',    desc: '이동 속도 +15%',              apply: p => { p.speed *= 1.15; } },
  { icon: '💚', name: '재생+',        desc: '초당 HP 재생 +1',             apply: p => { p.recovery += 1; } },
  { icon: '🧲', name: '흡수 범위+',   desc: '경험치 젬 흡수 범위 +30',     apply: p => { p.magnetR += 30; } },
  { icon: '🛡️', name: '방어구+',      desc: '받는 피해 감소 +1',           apply: p => { p.armor += 1; } },
];
