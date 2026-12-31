const CACHE_NAME = 'calcnote-stealth-v8';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/decoy.css',
  './css/vault.css',
  './css/animations.css',
  './css/themes.css',
  './js/app.js',
  './js/db.js',
  './js/onboarding.js',
  './js/decoy.js',
  './js/tracker.js',
  './js/reframer.js',
  './js/guides.js',
  './js/toolkit.js',
  './js/quiz.js',
  './js/about.js',
  './js/install.js',
  './data/content-en.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/images/founder.jpg',
  './404.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
