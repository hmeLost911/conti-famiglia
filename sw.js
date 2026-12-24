// Service worker: rende l'app installabile e utilizzabile offline.
// I dati offline sono gestiti da Firestore; qui si mettono in cache solo i file dell'app.
const CACHE = 'conti-famiglia-v42';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'firebase-config.js', 'firebase-sdk.js', 'fonts/fonts.css',
  'fonts/plus-jakarta-sans-latin-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-500-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-500-normal.woff2', 'fonts/plus-jakarta-sans-latin-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-800-normal.woff2', 'fonts/plus-jakarta-sans-latin-ext-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'icons/icon-casa-192.png', 'icons/icon-salvadanaio-192.png', 'icons/icon-tetto-192.png', 'icons/icon-ciambella-192.png', 'icons/icon-portafoglio-192.png',
  'manifest-casa.webmanifest', 'manifest-salvadanaio.webmanifest', 'manifest-tetto.webmanifest', 'manifest-ciambella.webmanifest', 'manifest-portafoglio.webmanifest'];

self.addEventListener('install', e => {
  // scarica sempre dalla rete (non dalla cache del browser) i file della nuova versione
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const keep = (req, res) => { if (res && res.ok && res.type !== 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
const fromCache = req => caches.match(req, { ignoreSearch: true });

// Pagina e configurazione: prima la rete, ma se non risponde entro 2,5 secondi si usa la copia salvata
// (la rete intanto aggiorna la copia per la prossima apertura).
const PAGE = /\/(index\.html|firebase-config\.js)?$/;
function pageFirst(e, req) {
  const net = fetch(req).then(r => keep(req, r));
  const late = new Promise(ok => setTimeout(ok, 2500)).then(() => fromCache(req));
  e.waitUntil(net.catch(() => {}));
  return Promise.race([net, late.then(r => r || net)]).then(r => r || net).catch(() => fromCache(req).then(r => r || caches.match('index.html')));
}
// Tutto il resto (Firebase, librerie, caratteri, icone): subito dalla copia salvata, aggiornata in sottofondo.
function cacheFirst(e, req) {
  return fromCache(req).then(hit => {
    const net = fetch(req).then(r => keep(req, r));
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/__/') || url.pathname.endsWith('/sw.js')) return;
  e.respondWith(req.mode === 'navigate' || PAGE.test(url.pathname) ? pageFirst(e, req) : cacheFirst(e, req));
});
