// CrossWorld Admin Service Worker (PWA installability, standalone shell & lifecycle)
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Let standard fetch passthrough to browser network cache
self.addEventListener('fetch', (event) => {
  // Pass through without interfering with dynamic auth API requests
});
