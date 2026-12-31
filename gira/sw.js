// Guarda la app completa para usarla sin señal. Con señal, siempre busca primero la versión nueva.
const CACHE = 'gira-v5';
const ARCHIVOS = ['./', 'app.css', 'app.js', 'datos.json', 'icono.png', 'portada.webp', '../assets/img/muro-portada.webp',
  '../assets/img/estampa-1.webp', '../assets/img/estampa-2.webp', '../assets/img/estampa-3.webp', '../assets/img/estampa-4.webp',
  '../assets/fonts/barlow-condensed-latin-700.woff2', '../assets/fonts/source-sans-3-latin-wght-normal.woff2', '../assets/fonts/caveat-latin-700-normal.woff2', '../assets/fonts/bodoni-moda-latin-700-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('gira-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: true });
  // «no-cache» pregunta siempre al servidor si hay versión nueva; así no se mezclan archivos de dos versiones.
  const red = fetch(u.pathname.includes('/assets/') ? e.request : new Request(u.href, { cache: 'no-cache' })).then((r) => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
    return r;
  });
  if (u.pathname.includes('/assets/')) { red.catch(() => {}); e.respondWith(guardado().then((r) => r || red)); return; }
  // Con señal mala no se espera más de 3 segundos si ya hay copia.
  const espera = new Promise((ok) => setTimeout(ok, 3000)).then(guardado);
  e.respondWith(Promise.race([red.catch(guardado), espera]).then((r) => r || red));
});
