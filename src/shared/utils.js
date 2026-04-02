export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const rnd  = (min, max) => min + Math.random() * (max - min);
export const rndInt = (min, max) => Math.floor(rnd(min, max + 1));
export const clamp  = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
