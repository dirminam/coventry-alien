'use strict';

const cachePrefix = 'c26-pages-';
const cacheName = cachePrefix + '6.1.0';
const scope = new URL(self.registration.scope);
const shell = ['index.html','assets/css/archive.css','assets/css/experience.css','assets/css/orbit.css','assets/css/immersive.css','assets/css/desktop.css','assets/fonts/fonts.css','assets/js/archive.js','assets/js/music.js','assets/icons/favicon.svg','assets/icons/c26.svg'];

self.addEventListener('install',event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell.map(path => new URL(path,scope)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate',event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith(cachePrefix) && key !== cacheName
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch',event => {
  const request = event.request;
  const url = new URL(request.url);
  if(request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) ||
    url.search || url.pathname.includes('/assets/audio/') || url.pathname.endsWith('/assets/js/spacecraft.js') || url.pathname.includes('/assets/images/full/') || request.headers.has('range')) return;
  const network = fetch(request);
  event.respondWith(network.catch(async error => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(request);
    if(saved) return saved;
    if(request.mode === 'navigate') {
      const home = await cache.match(new URL('index.html',scope));
      if(home) return home;
    }
    throw error;
  }));
  event.waitUntil(network.then(response => {
    if(!response.ok || response.type === 'opaque') return;
    const copy = response.clone();
    return caches.open(cacheName).then(cache => cache.put(request,copy));
  }).catch(() => {}));
});
