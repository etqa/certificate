/* Service Worker — يعمل بدون إنترنت بعد أول زيارة.
   عند نشر تعديل جديد غيّر رقم VERSION ليتحدّث التطبيق عند المستخدمين. */
const VERSION = 'v1.0.15';
const CACHE = 'cert-pwa-' + VERSION;
const ASSETS = [
  './', 'index.html', 'style.css', 'fonts.css', 'app.js', 'js/html-to-image.js', 'manifest.webmanifest',
  'icons/logo.png', 'icons/quran.png', 'icons/stamp.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-48.png',
  'fonts/amiri-arabic-400-normal.woff2', 'fonts/amiri-arabic-700-normal.woff2',
  'fonts/amiri-latin-400-normal.woff2', 'fonts/amiri-latin-700-normal.woff2',
  'fonts/cairo-arabic-400-normal.woff2', 'fonts/cairo-arabic-600-normal.woff2', 'fonts/cairo-arabic-700-normal.woff2',
  'fonts/cairo-latin-400-normal.woff2', 'fonts/cairo-latin-600-normal.woff2', 'fonts/cairo-latin-700-normal.woff2',
  'fonts/reem-kufi-arabic-500-normal.woff2', 'fonts/reem-kufi-arabic-700-normal.woff2',
  'fonts/reem-kufi-latin-500-normal.woff2', 'fonts/reem-kufi-latin-700-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('cert-pwa-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// الكاش أولًا مع تحديث في الخلفية (stale-while-revalidate)
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => null);
      if (cached) { e.waitUntil(network); return cached; }
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    })
  );
});
