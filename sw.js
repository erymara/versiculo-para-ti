/* Guarda la app en el teléfono para que abra sin internet; busca la versión nueva cuando hay conexión */
const CACHE='versiculos-v37';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/libro-ancho.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{
      if(res.redirected||res.type==='opaqueredirect'){return fetch(res.url||r.url).then(x=>new Response(x.body,{status:x.status,headers:x.headers}))}
      if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./',cp))}
      return res}).catch(()=>caches.match('./').then(m=>m||caches.match('index.html')).then(m=>m||Response.error())));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res})));
});
