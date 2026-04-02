/**
 * Static weapon metadata — no game-logic imports allowed here.
 * Fire functions live in features/weapons.js.
 */
export const WEAPON_META = {
  orb:        { name: '마법 오브',  icon: '🔮', maxLevel: 8 },
  dagger:     { name: '단검',       icon: '🗡️', maxLevel: 8 },
  whip:       { name: '채찍',       icon: '🌀', maxLevel: 8 },
  bomb:       { name: '폭탄',       icon: '💣', maxLevel: 8 },
  lightning:  { name: '번개',       icon: '⚡', maxLevel: 8 },
  aura:       { name: '화염 오라',  icon: '🔥', maxLevel: 8 },
  excalibur:  { name: '엑스칼리버', icon: '⚔️', maxLevel: 5 },
};

export const ALL_WEAPONS = Object.keys(WEAPON_META);

const UPGRADE_DESCS = {
  orb:        ['마법 오브가 주위를 돕니다', '오브 수 +1', '피해량 증가', '속도 증가', '오브 수 +1', '피해량 대폭 증가', '범위 증가', '오브 수 +1'],
  dagger:     ['전방에 단검을 던집니다', '발사 속도 증가', '피해량 증가', '단검 수 +1', '관통 추가', '발사 속도 증가', '피해량 대폭 증가', '단검 수 +1'],
  whip:       ['넓은 범위를 휩쓸어 피해를 줍니다', '범위 증가', '피해량 증가', '쿨타임 감소', '범위 대폭 증가', '피해량 증가', '쿨타임 감소', '피해량 대폭 증가'],
  bomb:       ['가장 가까운 적에게 폭탄을 던집니다', '폭발 범위 증가', '피해량 증가', '쿨타임 감소', '폭발 범위 대폭 증가', '피해량 증가', '쿨타임 감소', '피해량 대폭 증가'],
  lightning:  ['주변 적에게 번개를 내리칩니다', '연쇄 +1', '피해량 증가', '쿨타임 감소', '연쇄 +1', '피해량 증가', '쿨타임 감소', '연쇄 +1'],
  aura:       ['주변에 지속적인 화염 피해를 줍니다', '범위 증가', '피해량 증가', '틱 속도 증가', '범위 대폭 증가', '피해량 증가', '틱 속도 증가', '피해량 대폭 증가'],
  excalibur:  ['3초마다 전방위 성검 파동으로 광역 강력 피해를 줍니다', '피해량 대폭 증가', '범위 증가', '쿨타임 감소', '피해량·범위 최대 강화'],
};

export function weaponUpgradeDesc(wid, lv) {
  return (UPGRADE_DESCS[wid] || [])[lv - 1] ?? '강화됩니다';
}
