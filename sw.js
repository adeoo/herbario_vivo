// Service worker: keeps the app shell offline and caches art as it is seen.
// Pictures stay on the phone through updates. art/pictures.json (tools/picture-list.js) says which ones changed.
// Bump VERSION on every release so phones pick up the new files.
const VERSION = 'hv-2.11.0', PICS = 'hv-pictures', LIST = 'art/pictures.json';
const SHELL = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'vendor/supabase.js', 'icons/icon-192.png', 'art/plants/manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(keepPictures().catch(() => {}).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
async function keepPictures() {
  const r = await fetch(LIST, { cache: 'no-cache' }); if (!r.ok) return;
  const now = await r.clone().json(), pics = await caches.open(PICS), had = await pics.match(LIST), before = had && await had.json(), name = q => q.url.slice(self.registration.scope.length);
  if (before) await Promise.all((await pics.keys()).filter(q => q.url.startsWith(self.registration.scope) && name(q) !== LIST && before[name(q)] !== now[name(q)]).map(q => pics.delete(q)));
  else for (const old of ['hv-2.9.0', 'hv-2.10.0']) {   // the first time: take over what these versions kept (their pictures are the same)
    if (!(await caches.has(old))) continue;
    const c = await caches.open(old); for (const q of await c.keys()) if (now[name(q)]) await pics.put(q, await c.match(q));
  }
  await pics.put(LIST, r);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin && !u.host.includes('fonts.g')) return; // never cache the database API
  // pictures: cache first. code: network first so updates arrive, cache when offline.
  if (/\.(webp|png|svg|woff2?)$/.test(u.pathname) || u.host.includes('fonts.g')) {
    e.respondWith(caches.open(PICS).then(async c => (await c.match(e.request)) || fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
  } else {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) caches.open(VERSION).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
  }
});
