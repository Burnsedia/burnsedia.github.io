// Self-destructing cleanup Service Worker.
// Clears any stale cache-first HTML snapshots (e.g. 'baileyburnsed-v2') that
// could reference old Astro hashed CSS filenames after a Netlify redeploy,
// then unregisters itself so browsers always load fresh HTML and CSS.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => Promise.all(cacheNames.map((name) => caches.delete(name))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .then((clients) => {
        for (const client of clients) {
          client.navigate(client.url);
        }
      })
  );
});
