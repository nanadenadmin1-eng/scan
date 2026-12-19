/* Service worker ขั้นต่ำสำหรับให้เบราว์เซอร์ยอมติดตั้งเป็นแอป
   เก็บเฉพาะหน้าแอปและไอคอนไว้ในเครื่อง (ข้อมูลพนักงานไม่ถูกเก็บ — แดชบอร์ดโหลดสดจาก Google ทุกครั้ง) */
const CACHE = 'scan-app-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/favicon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
/* หน้าแอปของเราเอง: ใช้ของใหม่จากเน็ตก่อน ถ้าออฟไลน์ค่อยใช้ของในเครื่อง */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok){ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
