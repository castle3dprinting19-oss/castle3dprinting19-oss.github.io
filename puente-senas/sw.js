// Puente de Señas: funciona sin internet.
// - Página y código: primero la red (siempre la versión nueva); sin conexión, la copia guardada.
// - Modelos, señas y archivos con huella (no cambian nunca): primero la copia guardada.
const C = 'puente-senas-v6';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
    // las pestañas abiertas con una versión vieja se recargan con la nueva
    .then(() => self.clients.matchAll({ type: 'window' })).then((cs) => Promise.all(cs.map((c) => c.navigate(c.url).catch(() => {}))))
));
const guardar = (req, r) => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(req, cp)); } return r; };
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  const fijo = /\/(models|wasm)\//.test(u.pathname) || /lsrd-pack\.json$|demo-pack\.json$/.test(u.pathname) || /\/assets\/.+-[A-Za-z0-9_-]{8}\.(js|css)$/.test(u.pathname);
  if (fijo) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => guardar(req, r))));
  } else {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((r) => guardar(req, r)).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))));
  }
});
