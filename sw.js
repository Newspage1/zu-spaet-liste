// Offline-Speicher der Zu-spät-Liste. Bei jeder neuen Fassung der App VERSION hochzählen,
// dann holt sich das Gerät beim nächsten Start mit Internet die neuen Dateien.
// Löscht beim Aktualisieren nur eigene alte Fassungen (Name beginnt mit PREFIX), nie fremde Caches
// wie den der Klo-Liste, die unter derselben Adresse (newspage1.github.io) liegen kann.
var PREFIX = 'zu-spaet-liste-';
var VERSION = PREFIX + '1';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Zuerst aus dem Speicher, damit die App ohne WLAN startet
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) { return hit || fetch(e.request); });
  }));
});
