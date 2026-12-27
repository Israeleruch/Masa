// Offline support: keeps the app working without internet once it has loaded.
// Bump VERSION whenever files change, so the iPad picks up the new version.
const VERSION = 'masa-v15';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/screens.js', 'js/core/he.js', 'js/core/store.js', 'js/core/audio.js', 'js/core/level.js', 'js/core/ui.js',
  'js/art/draw.js', 'js/art/icons.js', 'js/core/game.js', 'js/core/facts.js', 'js/modules/paris/facts.js',
  'js/modules/paris/packing.js', 'js/modules/paris/flight.js', 'js/modules/paris/arriving.js', 'js/modules/paris/bakery.js',
  'js/modules/paris/museum.js', 'js/modules/paris/tower.js', 'js/modules/paris/letter.js',
  'js/core/write.js', 'js/art/space.js', 'js/art/icons-space.js', 'js/modules/space/facts.js', 'js/modules/space/fuel.js',
  'js/modules/space/solar.js', 'js/modules/space/walk.js', 'js/modules/space/stories.js', 'js/modules/space/stories-text.js',
  'js/modules/space/rover.js', 'js/modules/space/planet.js',
  'fonts/rubik-hebrew-500-normal.woff2', 'fonts/rubik-hebrew-700-normal.woff2', 'fonts/rubik-hebrew-800-normal.woff2',
  'fonts/rubik-latin-500-normal.woff2', 'fonts/rubik-latin-700-normal.woff2', 'fonts/rubik-latin-800-normal.woff2',
  'fonts/noto-sans-hebrew-hebrew-600-normal.woff2', 'fonts/noto-sans-hebrew-hebrew-700-normal.woff2', 'fonts/noto-sans-hebrew-latin-700-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive), cache as fallback (so it works offline).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // no-cache: always ask the server whether a file changed (cheap when it hasn't).
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
