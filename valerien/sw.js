// Service worker de l'appli « VALÉRIEN » (site + jeu, raccourci sur l'écran d'accueil).
// Réseau d'abord : tout reste à jour ; la page d'accueil, le jeu et les icônes restent en
// secours si le réseau est faible. Vidéos, sons et panoramas 8K ne sont pas mis en cache.
const CACHE = 'valerien-v1';
const SHELL = ['./', './index.html', './3d/jeu.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('valerien') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /(8k\.webp|\.mp3|\.mp4|\.webm|\.mov)$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
