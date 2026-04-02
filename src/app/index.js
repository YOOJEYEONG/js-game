import { W, H, WORLD }      from '../shared/constants.js';
import { canvas, ctx }       from '../shared/canvas.js';
import { state }             from './state.js';

import { createPlayer }      from '../entities/player.js';
import { renderPlayer, renderOrbs, renderAura } from '../entities/player.js';
import { updateEnemies, renderEnemies }         from '../entities/enemy.js';
import { updateProjectiles, renderProjectiles } from '../entities/projectile.js';
import { updateGems, renderGems }               from '../entities/gem.js';
import { updateParticles, renderParticles }     from '../entities/particle.js';
import { updateFloatingTexts, renderFloatingTexts } from '../entities/floatingText.js';

import { fireWeapons, renderWeaponEffects } from '../features/weapons.js';
import { updateSpawner }                    from '../features/spawner.js';

import { showPanel }       from '../widgets/overlay.js';
import { updateHpUI, updateXpUI, updateKillUI, updateTimerUI, updateLevelUI, updateWeaponUI } from '../widgets/ui.js';
import { drawMinimap }     from '../widgets/minimap.js';
import { forceExcaliburChoice } from '../features/levelup.js';

// ─── Game loop ───────────────────────────────────────────────────────────────
let frameId  = null;
let lastTime = null;

function loop(ts) {
  frameId = requestAnimationFrame(loop);
  if (!lastTime) { lastTime = ts; return; }
  const dt = Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  if (!state.paused) update(dt);
  render();
}

// ─── Update ──────────────────────────────────────────────────────────────────
function update(dt) {
  state.elapsed += dt;

  // Win condition (30 min)
  if (state.elapsed >= 1800) {
    state.paused = true;
    document.getElementById('winKills').textContent = state.kills + '마리';
    document.getElementById('winLevel').textContent = 'Lv.' + state.player.level;
    showPanel('win');
    return;
  }

  updateTimerUI(state.elapsed);

  // Player movement (e.code 기반으로 한영 전환 무관하게 작동)
  const p  = state.player;
  let dx = 0, dy = 0;
  if (state.keys['ArrowUp']    || state.keys['KeyW']) dy -= 1;
  if (state.keys['ArrowDown']  || state.keys['KeyS']) dy += 1;
  if (state.keys['ArrowLeft']  || state.keys['KeyA']) dx -= 1;
  if (state.keys['ArrowRight'] || state.keys['KeyD']) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    p.x += (dx / len) * p.speed * dt;
    p.y += (dy / len) * p.speed * dt;
    p.lastAngle = Math.atan2(dy, dx);
  }
  p.x = Math.max(20, Math.min(WORLD - 20, p.x));
  p.y = Math.max(20, Math.min(WORLD - 20, p.y));

  // Camera lerp
  const cam = state.camera;
  cam.x += (p.x - W / 2 - cam.x) * 0.1;
  cam.y += (p.y - H / 2 - cam.y) * 0.1;
  cam.x  = Math.max(0, Math.min(WORLD - W, cam.x));
  cam.y  = Math.max(0, Math.min(WORLD - H, cam.y));

  // HP recovery
  if (p.recovery > 0) p.hp = Math.min(p.maxHp, p.hp + p.recovery * dt);

  // Weapons, spawning, entities
  fireWeapons(dt);
  updateSpawner(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateGems(dt);
  updateParticles(dt);
  updateFloatingTexts(dt);

  // UI
  updateHpUI();
  updateKillUI(state.kills);

  // Death check
  if (p.hp <= 0) {
    p.hp = 0;
    state.paused = true;
    const m = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
    const s = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
    document.getElementById('goTime').textContent  = `${m}:${s}`;
    document.getElementById('goKills').textContent = `${state.kills}마리`;
    document.getElementById('goLevel').textContent = `Lv.${p.level}`;
    showPanel('gameOver');
  }
}

// ─── Render ──────────────────────────────────────────────────────────────────
function render() {
  const cam = state.camera;
  ctx.save();
  ctx.translate(-Math.floor(cam.x), -Math.floor(cam.y));

  // Background
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(cam.x, cam.y, W, H);
  drawGrid(cam);

  // World border
  ctx.strokeStyle = '#334';
  ctx.lineWidth   = 4;
  ctx.strokeRect(2, 2, WORLD - 4, WORLD - 4);

  // Scene (back → front)
  renderGems();
  renderParticles();
  renderEnemies();
  renderProjectiles();
  renderOrbs();
  renderAura();
  renderPlayer();
  renderWeaponEffects();
  renderFloatingTexts();

  ctx.restore();
  drawMinimap();
}

function drawGrid(cam) {
  const gs  = 64;
  const gx0 = Math.floor(cam.x / gs) * gs;
  const gy0 = Math.floor(cam.y / gs) * gs;
  ctx.strokeStyle = '#161c24';
  ctx.lineWidth   = 1;
  for (let x = gx0; x < cam.x + W + gs; x += gs) {
    ctx.beginPath(); ctx.moveTo(x, cam.y); ctx.lineTo(x, cam.y + H); ctx.stroke();
  }
  for (let y = gy0; y < cam.y + H + gs; y += gs) {
    ctx.beginPath(); ctx.moveTo(cam.x, y); ctx.lineTo(cam.x + W, y); ctx.stroke();
  }
}

// ─── Public: startGame ───────────────────────────────────────────────────────
export function startGame() {
  showPanel('none');
  state.paused      = false;
  state.elapsed     = 0;
  state.kills       = 0;
  state.spawnTimer  = 0;
  state.enemies     = [];
  state.projectiles = [];
  state.gems        = [];
  state.particles   = [];
  state.floatingTexts = [];
  state.keys        = {};
  state.player      = createPlayer();
  state.camera      = { x: state.player.x - W / 2, y: state.player.y - H / 2 };

  updateWeaponUI();
  updateKillUI(0);
  updateTimerUI(0);
  updateLevelUI(1);
  updateHpUI();
  updateXpUI(0, 10);

  if (frameId) cancelAnimationFrame(frameId);
  lastTime = null;
  frameId  = requestAnimationFrame(loop);
}

// ─── Input ───────────────────────────────────────────────────────────────────
// e.code: 물리 키 위치 기반 → 한영 전환(ㅈㅁㄴㅇ) 무관하게 WASD 인식
const CHEAT = '0512';
let cheatBuf = '';

document.addEventListener('keydown', e => {
  state.keys[e.code] = true;   // KeyW, KeyA, KeyS, KeyD, ArrowUp ...

  // 치트코드 버퍼 추적 — 레벨업 창이 열린 상태에서만 발동
  cheatBuf = (cheatBuf + e.key).slice(-CHEAT.length);
  if (cheatBuf === CHEAT) {
    const overlay = document.getElementById('levelUpOverlay');
    if (overlay && !overlay.classList.contains('hidden')) {
      forceExcaliburChoice();
    }
    cheatBuf = '';
  }
});
document.addEventListener('keyup', e => { state.keys[e.code] = false; });

// 우클릭 컨텍스트 메뉴 / 포커스 손실 시 키 상태 초기화 (방향 고착 버그 방지)
document.addEventListener('contextmenu', () => { state.keys = {}; });
window.addEventListener('blur',          () => { state.keys = {}; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) state.keys = {};
});

// Expose to HTML onclick handlers
window.startGame = startGame;

// ─── Boot ────────────────────────────────────────────────────────────────────
showPanel('start');
ctx.fillStyle = '#0d1117';
ctx.fillRect(0, 0, W, H);
