const version="5fa7bf044c983155", assets={"runtime/5fa7bf044c983155/commands.js":"sha256-/cUJNGPgfNbRw1IY6pMAaKwdCP4h+U9L0iV03BYM220=","runtime/5fa7bf044c983155/keypad.js":"sha256-gRdCJ3bUNM2zkYiGkx+LHC5r3cJnE1LHLb02bxw9muo=","runtime/5fa7bf044c983155/link.js":"sha256-PH244tnVvCpPnGyctacbJ1PDQRMZSLN4MUEEMOIKi3o=","runtime/5fa7bf044c983155/main.js":"sha256-PBb03+Wkgww0lY0ULPE0O7qkmsfO68AxQFJdT/9UDPw=","runtime/5fa7bf044c983155/studio.js":"sha256-ESJeEGDDavNIWhxTJWGbPbMxrE9ZA1OxMLbaFzNoN1s=","runtime/5fa7bf044c983155/compare.js":"sha256-fL2YLwETWNi5sHlPiIJRYNlrsVW7aPOT8ImJi4SL9BE=","runtime/5fa7bf044c983155/usb.js":"sha256-q5o05o0zJCZ6WEMouj7c9QRRLWL7yLo/XemrHyXCFn4=","runtime/5fa7bf044c983155/wire.js":"sha256-tnZnuU4GlWJPdOVFOkXFJbek7YfdpMRFftm4sWQKnJY=","runtime/5fa7bf044c983155/handheld.js":"sha256-bOnlyUXmtnw1OitpMkpLAknHZY1lEUVfUJP508KD55w=","runtime/5fa7bf044c983155/icons.js":"sha256-IefJjLcFXtez7kTbRiA6QUCwAxPfC7XRu/ehT/Z/wJU=","runtime/5fa7bf044c983155/landscape.js":"sha256-yly4+yRz9HJG5VJHwGFDJLCekZZ3P8w6jz9KTNev+kk=","runtime/5fa7bf044c983155/windows.js":"sha256-GYDUMFyVxaZvHBGzds5QWxZ42dZgHK437WFNC+OfsPQ=","runtime/5fa7bf044c983155/desktop.js":"sha256-14MDl/8uT3gQQmFWPt0LrtLSAAz7XoNH/Irw7Lbados=","runtime/5fa7bf044c983155/files.js":"sha256-im8OTlqFm/zX1Za6qWVqvzsi5GZX6ZDCa6h211UECk0=","runtime/5fa7bf044c983155/programs.js":"sha256-HYrdVVTx/nM8+DC5enHf/G/vPv3Fm36zbQa84VbPxY8=","runtime/5fa7bf044c983155/style.css":"sha256-Y52Ho3cx62UIqwnyQlU2Ldc/8z6A5eOvHz2xxl95r1M=","runtime/5fa7bf044c983155/workspace.css":"sha256-AkcKFNAWgmk0TPTIlpHItLgBB48IRw5qpWvFW4yARxc=","runtime/5fa7bf044c983155/info.css":"sha256-yWUnhJR/7epm4VDisWDXG3wjzfLNvQI0zvV7ZrrwG+o=","runtime/5fa7bf044c983155/desktop.css":"sha256-gefANnWJnFkaF8DlsMoT4cctz2n9UNOPa6X6ry0fd+g=","pyro.svg":"sha256-RJOCLSz7rlecCU8j9d5PqlT7Yx/TnNMG7dYACXvxDfg=","NOTICE.txt":"sha256-V0AiVU8x63Fv4pBuwNAF4tmITOPpEwEftw7c95j8Do4=","pyro-samples.zip":"sha256-8a4PCE01H5XhpU2kgXGav6YZzLMGjogf8SBIZh5a7NM=","index.html":"sha256-+2QzPDQ5E+GetTSl/0yy6Gaf6/M5DUE0E4a9O9shCts=","about.html":"sha256-g2Et4Jb+7dpHGCoYkxpMaD++fmNjHIczVQKxGI5Nh8I=","status.html":"sha256-UvIxTXn3csGtq5S/tMdv9aP8jAOlXFaISjcRq1sAD4Y="};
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
