// CrossWorld Study Data Center Service Worker (Reliable PWA Caching & Offline Shell)
// v5: Strategy-per-resource (Cache-first hashed assets, SWR images/manifest, Network-first navigation, Network-only API)
const CACHE_NAME = 'cw-datacenter-v5';

const KNOWN_DATACENTER_PATHS = new Set([
  '/datacenter',
  '/datacenter/universities',
  '/datacenter/public-universities',
  '/datacenter/private-universities',
  '/datacenter/fp',
  '/datacenter/public-fp',
  '/datacenter/private-fp',
  '/datacenter/equivalency',
  '/datacenter/admissions',
  '/datacenter/eligibility',
]);

const PRECACHE_URLS = [
  '/datacenter',
  '/datacenter.webmanifest',
  '/images/logofooter.svg',
  '/images/logofooterdark.svg',
  '/images/logofavicon.svg',
  '/images/logostencil-white.svg',
  '/images/email-official-logo.png',
];

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function isDatacenterPath(pathname) {
  const norm = normalizePath(pathname);
  return norm === '/datacenter' || norm.startsWith('/datacenter/');
}

function isKnownDatacenterPath(pathname) {
  return KNOWN_DATACENTER_PATHS.has(normalizePath(pathname));
}

function isCacheableBasicResponse(res) {
  return Boolean(res && res.ok && !res.redirected && res.type === 'basic');
}

function offlineResponse(title, message, status = 503) {
  return new Response(
    `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:32px 20px;max-width:480px;margin:0 auto;text-align:center;color:#202124;background:#F0F4F9;"><h2 style="margin:0 0 8px;font-size:18px;">${title}</h2><p style="margin:0 0 16px;font-size:14px;color:#5F6368;line-height:1.5;">${message}</p><a href="/datacenter" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#1A73E8;color:#fff;text-decoration:none;font-size:13px;font-weight:600;">العودة إلى مركز البيانات / Data Center</a></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-CrossWorld-Offline-Fallback': '1',
      },
    }
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url, { credentials: 'same-origin', cache: 'no-cache' })
              .then((res) => (isCacheableBasicResponse(res) ? cache.put(url, res) : null))
              .catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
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

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/datacenter-sw.js') return;

  // Never cache authenticated, personalized, or API endpoints
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/') ||
    event.request.headers.has('authorization')
  ) {
    return;
  }

  // 1. Navigation & known Data Center routes: Network-first with safe offline fallback
  if (event.request.mode === 'navigate' || isDatacenterPath(url.pathname)) {
    if (!isDatacenterPath(url.pathname)) return;
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (isCacheableBasicResponse(res) && isKnownDatacenterPath(url.pathname)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: false }).then((exactMatch) => {
            if (exactMatch) return exactMatch;
            // For valid deep links, serve cached app shell if available
            if (isKnownDatacenterPath(url.pathname)) {
              return caches.match('/datacenter').then(
                (shell) =>
                  shell ||
                  offlineResponse(
                    'CrossWorld Data Center — وضع عدم الاتصال',
                    'الاتصال بالإنترنت غير متاح ولم يتم تخزين هذا المسار محلياً بعد.'
                  )
              );
            }
            // Do not mask unknown routes as valid pages when offline
            return offlineResponse(
              'المسار غير متاح بدون اتصال (Offline)',
              'هذا الرابط غير مخزن مسبقاً أو غير معروف. يرجى إعادة المحاولة عند عودة الاتصال.',
              404
            );
          })
        )
    );
    return;
  }

  async function trimAssetsCache(cache, maxEntries) {
    try {
      const keys = await cache.keys();
      const assetKeys = keys.filter((req) => {
        try {
          return new URL(req.url).pathname.startsWith('/assets/');
        } catch {
          return false;
        }
      });
      if (assetKeys.length > maxEntries) {
        const excess = assetKeys.length - maxEntries;
        await Promise.all(assetKeys.slice(0, excess).map((req) => cache.delete(req)));
      }
    } catch {}
  }

  // 2. Hashed static build bundles (/assets/*): Cache-first (content-addressed filenames)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (isCacheableBasicResponse(res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(async (cache) => {
              await cache.put(event.request, copy);
              await trimAssetsCache(cache, 80);
            }).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // 3. Brand images & web manifest (/images/*, /datacenter.webmanifest): Stale-While-Revalidate
  if (url.pathname.startsWith('/images/') || url.pathname === '/datacenter.webmanifest') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          const networkPromise = fetch(event.request)
            .then((res) => {
              if (isCacheableBasicResponse(res)) {
                cache.put(event.request, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);

          return cached || networkPromise;
        })
      )
    );
  }
});
