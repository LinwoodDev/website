// Retire the pre-opt-in worker on its next update. New installations use offline.js.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await caches.delete("workbox-precache-v2-" + self.registration.scope);
    await self.registration.unregister();
  })());
});
