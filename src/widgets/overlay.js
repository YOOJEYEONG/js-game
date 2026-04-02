/**
 * overlay.js — shows/hides the correct full-screen overlay.
 *
 * Each panel lives in its own element so there is no shared #overlay div
 * that could accidentally bleed between states.
 *
 *   'start'    → #startOverlay      (opaque, first boot only)
 *   'levelUp'  → #levelUpOverlay    (semi-transparent backdrop, game still visible)
 *   'gameOver' → #gameOverOverlay   (shown only on death)
 *   'win'      → #winOverlay        (shown only on 30-min survival)
 *   'none'     → all hidden
 */
const OVERLAYS = ['startOverlay', 'levelUpOverlay', 'gameOverOverlay', 'winOverlay'];

export function showPanel(name) {
  // Hide everything first
  OVERLAYS.forEach(id => document.getElementById(id).classList.add('hidden'));

  const map = {
    start:    'startOverlay',
    levelUp:  'levelUpOverlay',
    gameOver: 'gameOverOverlay',
    win:      'winOverlay',
  };

  const id = map[name];
  if (id) document.getElementById(id).classList.remove('hidden');
}
