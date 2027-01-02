/* GTT · funciona sin Internet: guarda la aplicación la primera vez y busca la versión nueva cuando hay red */
const CACHE = 'gtt-1.7.3', FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => fetch(u + '?v=1.7.3', { cache: 'reload' }).then(r => { if (!r.ok) throw new Error(u); return c.put(u, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gtt-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  if (q.mode === 'navigate') { e.respondWith(fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put('./index.html', c)); } return r; }).catch(() => caches.match('./index.html'))); return; }
  /* la ficha de instalación se pide siempre a la red: es la que le dice a Chrome qué aplicación es esta */
  if (/manifest\.webmanifest$/.test(new URL(q.url).pathname)) { e.respondWith(fetch('./manifest.webmanifest?v=1.7.3', { cache: 'no-cache' }).then(r => r.ok ? r : Promise.reject()).catch(() => caches.match('./manifest.webmanifest'))); return; }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r || fetch(q)));
});
