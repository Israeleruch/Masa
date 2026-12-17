// Separate levels for reading and math. Three first-try successes in a row move up;
// two misses on the same item move down. Levels run 1–3.
import { get, update } from './store.js';

export const level = skill => get().levels[skill] || 1;

export function record(skill, { firstTry, misses }) {
  let changed = 0;
  update(s => {
    if (firstTry) {
      s.streak[skill] = (s.streak[skill] || 0) + 1;
      if (s.streak[skill] >= 3 && s.levels[skill] < 3) { s.levels[skill]++; s.streak[skill] = 0; changed = 1; }
    } else {
      s.streak[skill] = 0;
      if (misses >= 2 && s.levels[skill] > 1) { s.levels[skill]--; changed = -1; }
    }
  });
  return changed;
}

// Track words and facts: items that needed help come back more often.
export function seen(key, firstTry) {
  update(s => {
    const v = s.seen[key] || [0, 0];
    v[firstTry ? 0 : 1]++;
    s.seen[key] = v;
  });
}
export function weight(key) {
  const v = get().seen[key];
  if (!v) return 2;                      // new: fairly likely
  return 1 + v[1] * 2 / (1 + v[0]);       // needed help: more likely
}

// Seeded-free random helpers.
export const rand = n => Math.floor(Math.random() * n);
export const pick = a => a[rand(a.length)];
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function weightedPick(keys, wf) {
  const ws = keys.map(wf), t = ws.reduce((a, b) => a + b, 0);
  let r = Math.random() * t;
  for (let i = 0; i < keys.length; i++) { r -= ws[i]; if (r <= 0) return keys[i]; }
  return keys[keys.length - 1];
}
