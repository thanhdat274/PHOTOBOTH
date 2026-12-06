// ==================== SERVICE WORKER — PWA OFFLINE CHO BOOTH ====================
// Wifi quán/tiệc yếu hay rớt: booth tải 1 lần là phải chạy mãi qua reload không
// mạng. Chiến lược:
//  - File local: precache sẵn khi install (?v= trong URL tự bust cache khi bump).
//  - CDN (tailwind/lucide/qrcode/mediapipe bundle + wasm + model AI):
//    cache-first + lưu runtime lần đầu tải về — offline vẫn có AI dùng được.
//  - index.html: network-first (luôn ưu tiên bản mới), offline đọc bản cache.
const CACHE_NAME = 'snapbox-studio-gd076-v1';
const PRECACHE = [
  './index.html',
  './style.css',
  './app.js',
  './gif-encoder.js',
  './print-utils.js',
  './face-props.js',
  './pose-voice.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // index.html: mạng trước, offline đọc cache — nhận bản mới khi online
  if (url.pathname.endsWith('/index.html') || url.pathname === '/') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Còn lại (file local có ?v= + CDN): cache trước, không có mới ra mạng rồi lưu
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        // Chỉ cache phản hồi thành công, cùng origin hoặc CDN đã biết
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
