// Only the offline notice is cached. Pages hold balances and history, so they are never stored.
const CACHE = "transafer-offline-v1";

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.add("/offline.html")));
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
    if (event.request.mode !== "navigate") return;
    event.respondWith(fetch(event.request).catch(() => caches.match("/offline.html")));
});
