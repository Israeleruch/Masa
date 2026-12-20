// Everything personal lives here, on this device only: never uploaded.
const KEY = 'masa:v1';

const fresh = () => ({
  profile: { name: '', home: '', look: null },
  levels: { reading: 1, num: 1, add: 1 },   // reading; numbers (recognize, compare); adding
  stats: {},             // { reading: [1,0,1,…] } the last answers per skill, 1 = right on the first try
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
    const lv = { ...f.levels, ...s.levels };
    if (s.levels && s.levels.math && !s.levels.num) { lv.num = s.levels.math; lv.add = s.levels.math; }   // older single math level
    delete lv.math; delete s.streak;
    return { ...f, ...s, profile: { ...f.profile, ...s.profile }, levels: lv };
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
