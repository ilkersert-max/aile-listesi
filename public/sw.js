// Aile Listesi — çevrimdışı kabuk için basit service worker (ağ öncelikli)
const CACHE = 'aile-listesi-v24';
const SHELL = ['/', '/index.html', '/styles.css', '/app.js', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Sayfa açılışları: önce ağ, olmazsa önbellekteki kabuk.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Statik dosyalar: önce ağ, olmazsa önbellek.
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});

// Push bildirimi geldi
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'Aile Listesi';
  const options = {
    body: data.body || '',
    tag: data.tag || 'aile',
    icon: '/icon-192.png',
    data: { url: data.url || '/' },
  };
  // iOS'ta her push görünür bir bildirimle sonuçlanmalı.
  event.waitUntil(self.registration.showNotification(title, options));
});

// Bildirime dokununca listeyi aç
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rel = (event.notification.data && event.notification.data.url) || '/';
  const target = new URL(rel, self.location.origin).href;
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url === target && 'focus' in c) return c.focus();
    }
    for (const c of all) {
      if ('navigate' in c) {
        const r = await c.navigate(target);
        if ('focus' in c) await c.focus();
        return r;
      }
    }
    return clients.openWindow(target);
  })());
});
