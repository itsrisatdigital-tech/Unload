/* keeps the app's page on the device so it opens without internet; saved hisab is not touched here */
const CACHE='shs-unload-v1';
const PAGE=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(PAGE,{cache:'reload'}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
/* newest page when the internet answers quickly, the stored page otherwise */
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),stored=await cache.match(PAGE);
    const fresh=fetch(PAGE,{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected){await cache.put(PAGE,r.clone());return r}return stored||r});
    if(!stored)return fresh;
    e.waitUntil(fresh.catch(()=>{}));
    return Promise.race([fresh.catch(()=>stored),new Promise(res=>setTimeout(()=>res(stored),3000))])
  })())
});
