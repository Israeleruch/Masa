// Everything personal lives here, on this device only: never uploaded.
const KEY = 'masa:v1';

// Levels used to be set per skill. The skill each game followed, to carry those levels over once.
const OLD_SKILL = {
  'paris/packing': 'reading', 'paris/flight': 'num', 'paris/arriving': 'reading', 'paris/bakery': 'add',
  'paris/museum': 'add', 'paris/tower': 'num', 'paris/letter': 'reading',
  'space/fuel': 'add', 'space/solar': 'reading', 'space/walk': 'add', 'space/stories': 'reading', 'space/rover': 'add',
};
function fromSkills(old = {}) {
  const of = k => old[k] || (k !== 'reading' && old.math) || 1;      // math: an even older single level
  return Object.fromEntries(Object.entries(OLD_SKILL).map(([game, k]) => [game, of(k)]));
}

const fresh = () => ({
  profile: { name: '', home: '', look: null },
  gameLevels: {},        // { 'paris/packing': 2 } 1 when missing
  gameStats: {},         // { 'paris/packing': [1,0,1,…] } the last answers, 1 = right on the first try
  wordTap: false,        // tapping a single word reads it aloud
  stickers: {},          // { 'paris/packing': true }
  seen: {},              // item mastery: { 'word:hat': [firstTryRight, needHelp] }
});

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    const f = fresh();
    if (!s.gameLevels) s.gameLevels = fromSkills(s.levels);
    return { ...f, ...s, profile: { ...f.profile, ...s.profile } };
  } catch { return fresh(); }
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export const get = () => state;
export function update(fn) { fn(state); save(); }
export function reset() { state = fresh(); save(); }

// Ask the browser to keep our storage even when space is low.
try { navigator.storage?.persist?.(); } catch {}

// ---------- Recordings (IndexedDB) ----------
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('masa', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('rec'); r.result.createObjectStore('art'); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode), s = t.objectStore(store);
    const r = fn(s);
    t.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
    t.onerror = () => rej(t.error);
  });
}
export const putRec = (k, blob) => tx('rec', 'readwrite', s => s.put(blob, k));
export const getRec = k => tx('rec', 'readonly', s => s.get(k)).catch(() => null);
export const delRec = k => tx('rec', 'readwrite', s => s.delete(k));
export const recKeys = () => tx('rec', 'readonly', s => s.getAllKeys()).catch(() => []);

// ---------- Her artwork and letters (IndexedDB, this device only) ----------
export const putArt = (k, v) => tx('art', 'readwrite', s => s.put(v, k));
export const clearArt = () => tx('art', 'readwrite', s => s.clear());
export const getArt = k => tx('art', 'readonly', s => s.get(k)).catch(() => null);
export async function allArt() {
  try {
    const keys = await tx('art', 'readonly', s => s.getAllKeys());
    const vals = await tx('art', 'readonly', s => s.getAll());
    return keys.map((k, i) => ({ key: String(k), value: vals[i] }));
  } catch { return []; }
}
