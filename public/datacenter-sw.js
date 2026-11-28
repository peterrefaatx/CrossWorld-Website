// CrossWorld Study Data Center Service Worker (Offline-First Consultation Cache)
const CACHE_NAME = 'cw-datacenter-v1';
const SHELL_URLS = [
  '/datacenter',
  '/datacenter/public-universities',
  '/datacenter/private-universities',
  '/datacenter/public-fp',
  '/datacenter/private-fp',
  '/datacenter/equivalency',
  '/datacenter.webmanifest',
  '/team-manifest-192x192.png',
  '/team-manifest-512x512.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k.startsWith('cw-datacenter-')).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/navigation so updates arrive fast, fallback to cached shell when offline
  if (event.request.mode === 'navigate' || url.pathname.startsWith('/datacenter')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/datacenter')))
    );
    return;
  }

  // Cache-first for static Vite assets (/assets/*)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return res;
        });
      })
    );
  }
});
