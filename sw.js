const scope = self.registration.scope;
const prefix = 'xgear-shell:' + scope + ':';
const cacheName = prefix + '0.5.7';
const shell = new URL('./index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(new Request(shell, {cache:'reload'}))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  if(url.href.split(/[?#]/,1)[0] !== scope && url.pathname !== new URL(shell).pathname) return;
  event.respondWith(fetch(event.request,{cache:"no-cache"}).catch(async () => {
    const cached = await (await caches.open(cacheName)).match(shell);
    return cached || Response.error();
  }));
});
