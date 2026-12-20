// Service worker: rende l'app installabile e utilizzabile offline.
// I dati offline sono gestiti da Firestore; qui si mettono in cache solo i file dell'app.
const CACHE = 'conti-famiglia-v36';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'firebase-config.js', 'firebase-sdk.js', 'fonts/fonts.css',
  'fonts/plus-jakarta-sans-latin-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-500-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-500-normal.woff2', 'fonts/plus-jakarta-sans-latin-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-800-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'icons/icon-casa-192.png', 'icons/icon-salvadanaio-192.png', 'icons/icon-tetto-192.png', 'icons/icon-ciambella-192.png', 'icons/icon-portafoglio-192.png',
  'manifest-casa.webmanifest', 'manifest-salvadanaio.webmanifest', 'manifest-tetto.webmanifest', 'manifest-ciambella.webmanifest', 'manifest-portafoglio.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // File dell'app: prima la rete (così gli aggiornamenti arrivano subito), poi la cache se offline.
  if (url.origin === location.origin && !url.pathname.startsWith('/__/')) {
    e.respondWith(fetch(req).then(r => keep(req, r))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // Font di Google: dalla cache se presenti.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(x => keep(req, x))));
  }
});
