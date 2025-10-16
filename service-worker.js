const CACHE_NAME = "rent-manager-cache-v1";

const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './icon-192.png',
  './manifest.json'
];

// ✅ INSTALL: Cache all static assets
self.addEventListener("install", (event) => {
  console.log("[Service Worker] Installing...");

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Caching files...");
      return cache.addAll(urlsToCache);
    })
  );

  // Make service worker take control immediately
  self.skipWaiting();
});

// ✅ ACTIVATE: Clean up old caches
self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Activating...");

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log("[Service Worker] Deleting old cache:", name);
            return caches.delete(name);
          })
      );
    })
  );

  // Claim clients immediately
  self.clients.claim();
});

// ✅ FETCH: Serve cached files first, then network
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        console.log("[Service Worker] Serving from cache:", event.request.url);
        return cachedResponse;
      }
      console.log("[Service Worker] Fetching from network:", event.request.url);
      return fetch(event.request)
        .then((response) => {
          // Cache new fetched responses (optional)
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, response.clone());
            return response;
          });
        })
        .catch(() => {
          // Optional: fallback offline page or image
          return caches.match("index.html");
        });
    })
  );
});
