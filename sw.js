const CACHE = 'angelus-v11';
const assets = [
  './',
  './index.html',
  './manifest.json',
  './icons/favicon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/badge-72.png',
  ...[
    'style.css',
    'app.js',
    'audio.js',
    'prayers.js',
    'streaks.js',
    'notifications.js',
    'storage.js',
  ].map((file) => './' + file + '?v=11'),
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(assets)));
});
// Allow the previous revision to finish open prayers before activation.
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (/^angelus-v\d+$/.test(name) && name !== CACHE) await caches.delete(name);
      }
      try {
        await self.registration.periodicSync?.unregister('angelus-bell');
      } catch {}
      await clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const root = self.registration.scope;
  const shell =
    request.mode === 'navigate' && [root, root + 'index.html'].includes(url.origin + url.pathname);
  if (!shell && !assets.some((file) => new URL(file, root).href === url.href)) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then(async (cache) => (await cache.match(shell ? './index.html' : request)) || fetch(request)),
  );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients
      .matchAll({ type: 'window' })
      .then((tabs) => (tabs.length ? tabs[0].focus() : clients.openWindow('./'))),
  );
});
