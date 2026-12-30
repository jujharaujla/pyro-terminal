const version="5f8bb7855711376c", assets={"runtime/5f8bb7855711376c/commands.js":"sha256-QmZqitFm2sQbhlYcanySdqjPeYiC6Chx6ogklsQf2h0=","runtime/5f8bb7855711376c/keypad.js":"sha256-FTg+43QA7E42LuQo0FlqOKMOT/tn8812Dv9gY4WsP2M=","runtime/5f8bb7855711376c/link.js":"sha256-0dvZowjAHfDV9zPLhvJUnxcTOQEnv5LeOESP6bkSDtk=","runtime/5f8bb7855711376c/main.js":"sha256-sZ3iqWFUGnmdOfk+zMWxWYJR+n35lXcucGgifJQKeEY=","runtime/5f8bb7855711376c/studio.js":"sha256-6GsotIXuWDFFHMFx0mO2W4BrdBD6evwIz+bH6VSolAA=","runtime/5f8bb7855711376c/usb.js":"sha256-xI1PKNvOR0L4MBY+4tgpm2SEIuUpSwVefXU8Czrv8Y4=","runtime/5f8bb7855711376c/style.css":"sha256-Y52Ho3cx62UIqwnyQlU2Ldc/8z6A5eOvHz2xxl95r1M=","runtime/5f8bb7855711376c/workspace.css":"sha256-gvuvyaLR1Em+lI1yl+0qxHit6oFKPmQDq24rCZTyW7A=","runtime/5f8bb7855711376c/info.css":"sha256-yWUnhJR/7epm4VDisWDXG3wjzfLNvQI0zvV7ZrrwG+o=","pyro.svg":"sha256-RJOCLSz7rlecCU8j9d5PqlT7Yx/TnNMG7dYACXvxDfg=","index.html":"sha256-6NHGZ2+nTCarjGCMZB65GTWsSxvCozX4C2qamnWUpH8=","about.html":"sha256-vLtKWV9DxyQ20ibidMiQe2MNUprM/SB3vXMYAbRexr0=","status.html":"sha256-t+SY4a2J4AEcn1I4YiJnXPFi/0fDyogDQWyzymOTLzQ="};
// Generated manifest contains only this application. Calculator and user
// data belong to the sibling Firebird application and its own worker.
const prefix='pyro:'+self.registration.scope+':';
const cacheName=prefix+version;
const paths=new Map(Object.entries(assets).map(([n,integrity])=>[new URL(n,self.registration.scope).href,integrity]));
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const store=await caches.open(cacheName);
    await store.addAll([...paths].map(([url,integrity])=>
      new Request(url,{integrity,cache:'reload',credentials:'omit'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix)&&key!==cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search=url.hash='';
  const path=url.href===self.registration.scope?url.href+'index.html':url.href;
  if (!paths.has(path)) return;
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(path))||fetch(event.request)));
});
