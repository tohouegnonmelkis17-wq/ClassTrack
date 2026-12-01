// Only public, immutable application assets are cached. Never cache HTML, API responses or tokens.
const CACHE='classtrack-static-v1';
const ASSETS=['./assets/css/main.css','./assets/images/icon.svg','./assets/vendor/lucide.min.js','./assets/vendor/chart.umd.js','./assets/vendor/qrcode.min.js','./assets/vendor/html5-qrcode.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!ASSETS.some(a=>u.pathname.endsWith(a.slice(1))))return;e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));});
