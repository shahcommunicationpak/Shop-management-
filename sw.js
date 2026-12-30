const CACHE_NAME = 'shop-manager-v10';
const ASSETS = ['./','./index.html','https://unpkg.com/@zxing/library@0.20.0/umd/index.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x=>x!==CACHE_NAME).map(x=>caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && r.status === 200) { const cl = r.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, cl)); }
      return r;
    }).catch(() => caches.match(e.request).then(c => c || (e.request.mode==='navigate' ? caches.match('./index.html') : undefined)))
  );
});
