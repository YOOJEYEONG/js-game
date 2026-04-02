/**
 * Single source of mutable game state.
 * Import and mutate this object — never replace the reference itself.
 */
export const state = {
  player:        null,
  enemies:       [],
  projectiles:   [],
  gems:          [],
  particles:     [],
  floatingTexts: [],   // floating damage numbers (Stage 5)
  camera:        { x: 0, y: 0 },
  elapsed:       0,
  kills:         0,
  spawnTimer:    0,
  paused:        false,
  keys:          {},
};
