// CrossWorld Study Data Center Service Worker (Offline-First Consultation Cache)
// v4: Strict /datacenter scoping, caches official brand logos, resilient fallbacks
const CACHE_NAME = 'cw-datacenter-v4';
const SHELL_URLS = [
  '/datacenter',
  '/datacenter/public-universities',
  '/datacenter/private-universities',
  '/datacenter/public-fp',
  '/datacenter/private-fp',
  '/datacenter/equivalency',
  '/datacenter/admissions',
  '/datacenter/professions',
  '/datacenter.webmanifest',
  '/images/logofooter.svg',
  '/images/logofooterdark.svg',
  '/images/logofavicon.svg',
  '/images/logostencil-white.svg',
  '/images/email-official-logo.png',
];

function isDatacenterPath(pathname) {
  return pathname === '/datacenter' || pathname.startsWith('/datacenter/');
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        SHELL_URLS.map((url) =>
          fetch(url, { credentials: 'same-origin' })
            .then((res) => (res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k.startsWith('cw-datacenter-'))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/datacenter-sw.js') return;

  // 1. Navigation or sub-routes strictly inside /datacenter
  if (isDatacenterPath(url.pathname) || url.pathname === '/datacenter.webmanifest') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request).then(
            (cached) =>
              cached ||
              caches.match('/datacenter').then(
                (shell) =>
                  shell ||
                  new Response(
                    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>Offline</title><body style="font-family:sans-serif;padding:24px;text-align:center;"><h2>CrossWorld Data Center — وضع عدم الاتصال</h2><p>الصفحة المطلوبة غير مخزنة محلياً بعد.</p></body></html>',
                    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
                  )
              )
          )
        )
    );
    return;
  }

  // 2. Hashed build assets or official images requested from /datacenter pages
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/images/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
  }
});
