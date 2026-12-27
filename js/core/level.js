// Three levels: reading, numbers (recognize, compare) and adding. Levels change only in the
// parents' corner. Each answer is logged so the parent can see how it is going.
import { get, update } from './store.js';

export const level = skill => get().levels[skill] || 1;

export function record(skill, { firstTry }) {
  update(s => {
    s.stats = s.stats || {};
    const a = (s.stats[skill] = s.stats[skill] || []);
    a.push(firstTry ? 1 : 0);
    if (a.length > 10) a.splice(0, a.length - 10);
  });
  return 0;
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

// A list that is shown in a random order, with no repeats until all of it has appeared.
// upNext looks at the next n; passed marks them as shown (when a game was finished).
export function upNext(list, len, n = 1) {
  const o = (get().orders || {})[list];
  if (o && o.order.length === len && o.at + n <= len) return o.order.slice(o.at, o.at + n);
  const last = o?.order[o.at - 1];
  let order = shuffle([...Array(len).keys()]);
  if (len > 1 && order[0] === last) order.push(order.shift());
  update(s => { s.orders = s.orders || {}; s.orders[list] = { order, at: 0 }; });
  return order.slice(0, n);
}
export function passed(list, n = 1) { update(s => { if (s.orders?.[list]) s.orders[list].at += n; }); }
