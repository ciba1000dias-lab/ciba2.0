/* CIBA · caché esencial del recetario para conectividad intermitente/offline. */
const CACHE = 'ciba-recetario-shell-v1';
const BASE = self.registration.scope;
const FILES = [
  'c/C1/recetario/',
  'assets/css/ciba-recetario.css',
  'assets/js/ciba-recetario.js',
  'assets/js/ciba-recetario-motor.js',
  'assets/js/ciba-recetario-local.js',
  'assets/data/alimentos-busqueda.json',
  'assets/data/recetario/recetas.json'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new URL(path, BASE).href))));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('ciba-recetario-shell-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE)) return;
  const isShell = FILES.some(path => url.href === new URL(path, BASE).href);
  if (!isShell) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      if (request.mode === 'navigate') {
        const page = await cache.match(new URL('c/C1/recetario/', BASE).href);
        if (page) return page;
      }
      return new Response('Este recurso aún no está disponible sin conexión.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
