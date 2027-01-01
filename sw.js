const CACHE_NAME = 'shop-manager-v31';
const ASSETS = [
  './',
  './index.html',
  './pdf.js',
  './barcode.js',
  './photo-picker.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
  'https://unpkg.com/@zxing/library@0.20.0/umd/index.min.js',
  'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r && r.status === 200) {
          const cl = r.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, cl));
        }
        return r;
      })
      .catch(() =>
        caches.match(e.request).then((c) => c || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});
