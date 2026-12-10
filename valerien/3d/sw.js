// Ancien service worker (raccourci limité au jeu) : remplacé par ../sw.js, il se retire.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('valerien-jeu-')).map(k => caches.delete(k)))).then(() => self.registration.unregister())); });
