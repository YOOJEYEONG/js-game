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
  renderChoices(buildChoices());
  showPanel('levelUp');
}

// 치트코드(0512) 입력 시 엑스칼리버를 카드에 강제 삽입
export function forceExcaliburChoice() {
  const p = state.player;
  const ex = buildExcaliburChoice(p);
  if (!ex) return; // 이미 최대 레벨이면 무시

  const others = buildNormalPool(p)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);
  renderChoices([ex, ...others].sort(() => Math.random() - 0.5));
}

function renderChoices(choices) {
  const cards = document.getElementById('upgradeCards');
  cards.innerHTML = '';

  choices.forEach(u => {
    const card = document.createElement('div');
    const isExcalibur = u.icon === '⚔️';
    card.className = isExcalibur ? 'upgradeCard excalibur-card' : 'upgradeCard';
    card.innerHTML = `<div class="uc-icon">${u.icon}</div><div class="uc-name">${u.name}</div><div class="uc-desc">${u.desc}</div>`;
    card.onclick = () => {
      u.apply(state.player);
      updateWeaponUI();
      showPanel('none');
      state.paused = false;
    };
    cards.appendChild(card);
  });
}

function buildChoices() {
  const p    = state.player;
  const pool = [];

  // 엑스칼리버: 1% 확률로 등장 (미보유 + 슬롯 여유 있을 때)
  const excaliburChoice = buildExcaliburChoice(p);
  if (excaliburChoice && Math.random() < 0.01) {
    // 1% 당첨 시 나머지 2장과 함께 강제 포함
    const others = buildNormalPool(p).sort(() => Math.random() - 0.5).slice(0, 2);
    return [excaliburChoice, ...others].sort(() => Math.random() - 0.5);
  }

  buildNormalPool(p).forEach(u => pool.push(u));

  return pool.sort(() => Math.random() - 0.5).slice(0, 3);
}

function buildExcaliburChoice(p) {
  const lv = p.weapons['excalibur'] || 0;
  const meta = WEAPON_META['excalibur'];
  if (lv === 0 && Object.keys(p.weapons).length < 6) {
    return {
      icon: '⚔️',
      name: '★ 엑스칼리버 습득 ★',
      desc: weaponUpgradeDesc('excalibur', 1),
      apply: p => { p.weapons['excalibur'] = 1; },
    };
  }
  if (lv > 0 && lv < meta.maxLevel) {
    return {
      icon: '⚔️',
      name: `★ 엑스칼리버 강화 Lv${lv + 1} ★`,
      desc: weaponUpgradeDesc('excalibur', lv + 1),
      apply: p => { p.weapons['excalibur'] = lv + 1; },
    };
  }
  return null;
}

function buildNormalPool(p) {
  const pool = [];

  // Upgrades for owned weapons (excalibur은 별도 처리)
  ALL_WEAPONS.filter(wid => wid !== 'excalibur').forEach(wid => {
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

  // New weapons (cap at 6 slots, excalibur 제외)
  if (Object.keys(p.weapons).length < 6) {
    ALL_WEAPONS.filter(wid => wid !== 'excalibur').forEach(wid => {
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

  return pool;
}

const STAT_UPGRADES = [
  { icon: '❤️', name: '최대 체력+',   desc: '최대 HP +40, 현재 HP 회복',    apply: p => { p.maxHp += 40; p.hp = Math.min(p.hp + 40, p.maxHp); } },
  { icon: '👟', name: '이동속도+',    desc: '이동 속도 +15%',              apply: p => { p.speed *= 1.15; } },
  { icon: '💚', name: '재생+',        desc: '초당 HP 재생 +1',             apply: p => { p.recovery += 1; } },
  { icon: '🧲', name: '흡수 범위+',   desc: '경험치 젬 흡수 범위 +30',     apply: p => { p.magnetR += 30; } },
  { icon: '🛡️', name: '방어구+',      desc: '받는 피해 감소 +1',           apply: p => { p.armor += 1; } },
];
