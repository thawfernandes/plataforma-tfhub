// TF Hub Service Worker for PWA
const CACHE_NAME = 'tfhub-pwa-v12';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Transparent pass-through so dynamic assets and images never fail
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
