// Amar Chat PWA. Sob somoy age internet theke notun file ane; internet na thakle saved file dekhay.
const CACHE = 'amar-chat-v1';
const FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('amar-chat-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const wanted = FILES.some(f => new URL(f, self.registration.scope).pathname === url.pathname);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !wanted) return;
  const key = url.origin + url.pathname;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => list.length ? list[0].focus() : clients.openWindow('./')));
});

// App bondho thakleo server theke asha notification dekhay
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data.json(); d = j.data || j; } catch (err) {}
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    if (list.some(c => c.visibilityState === 'visible')) return; // app khola thakle app nijei dekhay
    const call = d.type === 'call';
    return self.registration.showNotification(d.title || 'Amar Chat', {
      body: d.body || 'Notun khobor', tag: d.tag || 'amar', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png',
      requireInteraction: call, vibrate: call ? [600, 300, 600, 300, 600, 300, 600] : [120]
    });
  }));
});
