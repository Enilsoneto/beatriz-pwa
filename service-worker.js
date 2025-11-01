const CACHE_NAME = 'beatriz-pwa-v1';
const FILES = [
  './index.html',
  './manifest.json',
  './icon-512.png'
];

self.addEventListener('install', evt => {
  evt.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', evt => {
  evt.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => { if(k !== CACHE_NAME) return caches.delete(k); }))));
  self.clients.claim();
});

self.addEventListener('fetch', evt => {
  // Network-first for API calls, cache-first for navigation/static
  const url = new URL(evt.request.url);
  if(url.origin !== location.origin){
    // for external APIs try network first then cache
    evt.respondWith(fetch(evt.request).catch(()=>caches.match(evt.request)));
    return;
  }
  evt.respondWith(caches.match(evt.request).then(resp => resp || fetch(evt.request).then(r => {
    return caches.open(CACHE_NAME).then(cache => { cache.put(evt.request, r.clone()); return r; });
  }).catch(()=>caches.match('./index.html'))));
});

self.addEventListener('push', evt => {
  let data = {title:'Beatriz', body:'Nova notificação'};
  try{ data = evt.data.json(); }catch(e){}
  evt.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: './icon-512.png' }));
});

self.addEventListener('notificationclick', evt => {
  evt.notification.close();
  evt.waitUntil(clients.openWindow('./index.html'));
});
