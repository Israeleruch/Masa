// Router: #dress, #home, #paris, #play/paris/<stop>, #parent
import { dress, home, paris, parent } from './screens.js';
import { get, update } from './core/store.js';
import { line } from './core/audio.js';
import { factFor, askFact, pendingFact, markAsked } from './core/facts.js';
import './modules/paris/facts.js';

const host = document.getElementById('app');
const GAMES = {
  'paris/packing': () => import('./modules/paris/packing.js'),
  'paris/flight': () => import('./modules/paris/flight.js'),
  'paris/arriving': () => import('./modules/paris/arriving.js'),
  'paris/bakery': () => import('./modules/paris/bakery.js'),
  'paris/museum': () => import('./modules/paris/museum.js'),
  'paris/tower': () => import('./modules/paris/tower.js'),
  'paris/letter': () => import('./modules/paris/letter.js'),
};

async function route() {
  let h = location.hash.slice(1) || 'home';
  if (!get().profile.look && h !== 'parent') h = 'dress';
  host.className = '';
  document.querySelectorAll('.overlay').forEach(o => o.remove());
  try { speechSynthesis.cancel(); } catch {}
  window.scrollTo(0, 0);
  if (h === 'dress') return dress(host);
  if (h === 'paris') return paris(host);
  if (h === 'parent') return parent(host);
  if (h.startsWith('play/')) {
    const key = h.slice(5), load = GAMES[key];
    if (!load) { location.hash = '#paris'; return; }
    const mod = await load();
    // Spaced recall: one question about the card from an earlier game.
    const p = pendingFact(key);
    if (p) {
      host.innerHTML = '<div class="screen recall"></div>';
      await askFact(factFor(p));
      markAsked(p);
      if (location.hash.slice(1) !== h) return;
    }
    return mod.play(host, {
      onDone: () => { update(s => { s.stickers[key] = true; }); location.hash = '#paris'; },
      onExit: () => { location.hash = '#paris'; },
    });
  }
  return home(host);
}

addEventListener('hashchange', route);
route();

// Say hello once per session, at the first touch.
addEventListener('pointerdown', () => { if (location.hash === '' || location.hash === '#home') line('welcome'); }, { once: true });

// Offline support.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
