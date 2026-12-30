const version="50b6a31dcd2d7ecc", assets={"runtime/50b6a31dcd2d7ecc/commands.js":"sha256-QmZqitFm2sQbhlYcanySdqjPeYiC6Chx6ogklsQf2h0=","runtime/50b6a31dcd2d7ecc/keypad.js":"sha256-RKxga05kuSUYy/LuV3+Os0WgGRW591lEhkP9Nu/pvzc=","runtime/50b6a31dcd2d7ecc/link.js":"sha256-0dvZowjAHfDV9zPLhvJUnxcTOQEnv5LeOESP6bkSDtk=","runtime/50b6a31dcd2d7ecc/main.js":"sha256-f51E/3L5YB4bDQU25iU1cUneY1Tkw3ttgFvF5uKoyW0=","runtime/50b6a31dcd2d7ecc/studio.js":"sha256-ESJeEGDDavNIWhxTJWGbPbMxrE9ZA1OxMLbaFzNoN1s=","runtime/50b6a31dcd2d7ecc/compare.js":"sha256-fL2YLwETWNi5sHlPiIJRYNlrsVW7aPOT8ImJi4SL9BE=","runtime/50b6a31dcd2d7ecc/usb.js":"sha256-q5o05o0zJCZ6WEMouj7c9QRRLWL7yLo/XemrHyXCFn4=","runtime/50b6a31dcd2d7ecc/wire.js":"sha256-tnZnuU4GlWJPdOVFOkXFJbek7YfdpMRFftm4sWQKnJY=","runtime/50b6a31dcd2d7ecc/handheld.js":"sha256-bOnlyUXmtnw1OitpMkpLAknHZY1lEUVfUJP508KD55w=","runtime/50b6a31dcd2d7ecc/style.css":"sha256-Y52Ho3cx62UIqwnyQlU2Ldc/8z6A5eOvHz2xxl95r1M=","runtime/50b6a31dcd2d7ecc/workspace.css":"sha256-AkcKFNAWgmk0TPTIlpHItLgBB48IRw5qpWvFW4yARxc=","runtime/50b6a31dcd2d7ecc/info.css":"sha256-yWUnhJR/7epm4VDisWDXG3wjzfLNvQI0zvV7ZrrwG+o=","pyro.svg":"sha256-RJOCLSz7rlecCU8j9d5PqlT7Yx/TnNMG7dYACXvxDfg=","NOTICE.txt":"sha256-V0AiVU8x63Fv4pBuwNAF4tmITOPpEwEftw7c95j8Do4=","index.html":"sha256-8kOOQu7BDK87zyf81IAbDnT0QhlEf5KPsCUZZOj2z2o=","about.html":"sha256-2bTN/njsGAxwUbOHXPc7oohCFA5mMkPKOuuD9wD29ec=","status.html":"sha256-DhoYAV2Clhrmqh+4CImL0hhdu5LTgjoXjYhqUkQLg08="};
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
