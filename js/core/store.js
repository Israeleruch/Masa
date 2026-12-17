// Everything personal lives here, on this device only: never uploaded.
const KEY = 'masa:v1';

const fresh = () => ({
  profile: { name: '', home: '', look: null },
  levels: { reading: 1, math: 1 },
  streak: { reading: 0, math: 0 },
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
    return { ...f, ...s, profile: { ...f.profile, ...s.profile }, levels: { ...f.levels, ...s.levels }, streak: { ...f.streak, ...s.streak } };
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
