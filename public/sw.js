const CACHE_NAME = 'registrame-ya-v2';
const ASSETS_TO_CACHE = [
    '/',
    '/favicon.ico',
    '/images/logo.png',
];

// Instalar el Service Worker y cachear recursos básicos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    self.skipWaiting();
});

// Activar y limpiar caches antiguos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Estrategia de red con caída a cache (Network first, then cache)
// Esto asegura que siempre se vea la última versión si hay internet,
// pero funciona offline si no la hay.
self.addEventListener('fetch', (event) => {
    // Solo manejar peticiones GET propias del sitio; no interferir con APIs ni terceros (PayPhone, etc.)
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/api/')) return;

    event.respondWith(
        fetch(event.request).catch(() => {
            return caches.match(event.request).then((response) => {
                if (response) return response;
                // Si no hay internet ni cache, devolvemos un error amigable o dejamos que falle silenciosamente
                return new Response('Red no disponible', {
                    status: 503,
                    statusText: 'Service Unavailable',
                    headers: new Headers({ 'Content-Type': 'text/plain' })
                });
            });
        })
    );
});
