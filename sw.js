const CACHE='withdrawal-tracker-v13';
const ASSETS=['./','./index.html','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png'];
const CDN_HOST='cdn.jsdelivr.net';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){e.respondWith(staleWhileRevalidate(req));return}
  if(url.hostname===CDN_HOST)e.respondWith(cacheFirst(req));
});
async function staleWhileRevalidate(req){
  const c=await caches.open(CACHE);
  const cached=await c.match(req);
  const net=fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r}).catch(()=>null);
  return cached||(await net)||(await caches.match('./index.html'));
}
async function cacheFirst(req){
  const c=await caches.open(CACHE);
  const hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r;
}
