/* Show My Work - offline support.
   Keeps a copy of every app file on the phone so it works with no signal.
   When you publish a new version, change VERSION so phones pick it up. */
const VERSION = 'smw-stage6-v4';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css',
  'js/data.js', 'js/mathparse.js', 'js/units.js', 'js/calc.js', 'js/store.js', 'js/i18n.js', 'js/es.js', 'js/logic.js', 'js/photos.js',
  'js/app.js', 'js/jobs.js', 'js/buy.js', 'js/cal.js', 'js/daily.js', 'js/pdf.js', 'js/report.js', 'js/backup.js', 'js/welcome.js', 'js/start.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

// Every file of one version is saved together, fresh from the site (not from the browser's
// short-term memory), so the app never mixes old and new files.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Use this version's saved copy (fast and offline). The saved copy is never changed file by
// file: an update arrives as a whole new version when VERSION changes, and the app then reloads.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then(cache =>
      cache.match(req, { ignoreSearch: true })
        .then(hit => hit || fetch(req).catch(err => {
          // No signal and not saved: for a page, open the app itself
          if (req.mode === 'navigate') return cache.match('index.html').then(page => page || Promise.reject(err));
          throw err;
        }))
    )
  );
});

// Tapping the "Is your timer still on?" notification opens the app.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list.length ? list[0].focus() : self.clients.openWindow('./')));
});