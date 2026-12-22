// Service worker: keeps the app shell offline and caches art as it is seen.
// Bump VERSION on every release so phones pick up the new files.
const VERSION = 'hv-2.0.0-test1';
const SHELL = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'vendor/supabase.js', 'icons/icon-192.png', 'art/plants/manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin && !u.host.includes('fonts.g')) return; // never cache the database API
  // pictures: cache first. code: network first so updates arrive, cache when offline.
  if (/\.(webp|png|svg|woff2?)$/.test(u.pathname) || u.host.includes('fonts.g')) {
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
  } else {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(VERSION).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
  }
});
