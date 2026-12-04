/* অ্যাপের ফাইল নেটওয়ার্ক থেকে আগে আনে; নেট না থাকলে জমানো কপি দেখায়।
   Apps Script (POST) কখনো জমানো হয় না, তাই হিসাব সবসময় নতুন আসে। */
const CACHE = 'hp-v1';
const SHELL = ['./', 'index.html', 'account.html', 'manifest.webmanifest', 'assets/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;           // ফন্ট, CDN, Google — ব্রাউজারের হাতে
  if (/admin(\.html)?$|admin\.js$/.test(url.pathname)) return;   // অ্যাডমিন পেজ জমানো হয় না
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./')))
  );
});
