// Service worker del Generador de Redes Dra. Romero Meyer
// SIEMPRE red primero y revalidando con el servidor (cache: 'no-cache'),
// así cualquier cambio subido (index.html, marca.js, fotos) se ve en la próxima carga.
// La copia guardada solo se usa sin conexión.
const CACHE_NAME = 'msrm-redes-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("msrm-") && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Gemini y CDN: no se tocan
  if (url.pathname.includes('/dra-romero-meyer')) return; // la página de links es aparte: sin la barra final, GitHub redirige y acá daría error

  e.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) {
          const copia = res.clone();
          // marca.js?t=123 → se guarda sin el parámetro para tenerlo offline
          caches.open(CACHE_NAME).then(c => c.put(url.pathname, copia)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(url.pathname).then(r => r || caches.match(req)))
  );
});
