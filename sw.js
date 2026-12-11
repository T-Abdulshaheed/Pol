const CACHE_NAME = 'polakam-pwa-v3';
const CORE_ASSETS = [
  './',
  './app.html',
  './index.html',
  './arena.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/js/tailwind-config.js',
  './assets/js/i18n.js',
  './assets/js/core.js',
  './assets/js/navigation.js',
  './assets/js/home-reports.js',
  './assets/js/classroom-tools.js',
  './assets/js/lesson-activities.js',
  './assets/js/star-certificate.js',
  './assets/js/pwa-init.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept Firebase / Google APIs / external CDNs
  if (url.origin !== self.location.origin) return;

  // Network-first strategy with cache fallback for same-origin app files
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./app.html')))
  );
});
