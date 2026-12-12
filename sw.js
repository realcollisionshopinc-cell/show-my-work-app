/* Show My Work - offline support.
   Keeps a copy of every app file on the phone so it works with no signal.
   When you publish a new version, change VERSION so phones pick it up. */
const VERSION = 'smw-stage6-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css',
  'js/data.js', 'js/mathparse.js', 'js/units.js', 'js/calc.js', 'js/store.js', 'js/i18n.js', 'js/es.js', 'js/logic.js', 'js/photos.js',
  'js/app.js', 'js/jobs.js', 'js/buy.js', 'js/cal.js', 'js/daily.js', 'js/pdf.js', 'js/report.js', 'js/backup.js', 'js/welcome.js', 'js/start.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Use the saved copy first (fast and offline). Look for an update in the background.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        const fresh = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || fresh;
      })
    )
  );
});

// Tapping the "Is your timer still on?" notification opens the app.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list.length ? list[0].focus() : self.clients.openWindow('./')));
});