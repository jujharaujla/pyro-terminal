const version="6a4c4baec3b7abf8", assets={"runtime/6a4c4baec3b7abf8/keypad.js":"sha256-DMkcqPWvJOynDFx76gQZ3GpqYf4W9LE7D2v7cOT+1nI=","runtime/6a4c4baec3b7abf8/link.js":"sha256-6cqsNru63EhOKTxAISvOf+giRKZD1ouMyz9YAwi5bLM=","runtime/6a4c4baec3b7abf8/main.js":"sha256-JugDguB7mFVLxtt1R3RLl6xQuELbWnFBIYrcROq5Gaw=","runtime/6a4c4baec3b7abf8/studio.js":"sha256-ESJeEGDDavNIWhxTJWGbPbMxrE9ZA1OxMLbaFzNoN1s=","runtime/6a4c4baec3b7abf8/compare.js":"sha256-fL2YLwETWNi5sHlPiIJRYNlrsVW7aPOT8ImJi4SL9BE=","runtime/6a4c4baec3b7abf8/usb.js":"sha256-q5o05o0zJCZ6WEMouj7c9QRRLWL7yLo/XemrHyXCFn4=","runtime/6a4c4baec3b7abf8/wire.js":"sha256-tnZnuU4GlWJPdOVFOkXFJbek7YfdpMRFftm4sWQKnJY=","runtime/6a4c4baec3b7abf8/handheld.js":"sha256-bOnlyUXmtnw1OitpMkpLAknHZY1lEUVfUJP508KD55w=","runtime/6a4c4baec3b7abf8/style.css":"sha256-ZmbAVtGhyLGR+TVVONXxMPME1pC7JuKWlrJpR7fQp/o=","runtime/6a4c4baec3b7abf8/workspace.css":"sha256-ODxmtHmBsOciWso0q6DUdn4Xjbiy6EMrGu1QizmRuTE=","runtime/6a4c4baec3b7abf8/info.css":"sha256-yWUnhJR/7epm4VDisWDXG3wjzfLNvQI0zvV7ZrrwG+o=","pyro.svg":"sha256-RJOCLSz7rlecCU8j9d5PqlT7Yx/TnNMG7dYACXvxDfg=","NOTICE.txt":"sha256-V0AiVU8x63Fv4pBuwNAF4tmITOPpEwEftw7c95j8Do4=","pyro-samples.zip":"sha256-8a4PCE01H5XhpU2kgXGav6YZzLMGjogf8SBIZh5a7NM=","index.html":"sha256-jxan5ARc07aDhjgvX4DYB6UDExxHqAqwR/qujgeoE5c=","about.html":"sha256-F0ibA7reBqkY7yPlBC0qFkhamJoQ0dnUqvyrykxO+28=","status.html":"sha256-FPTX+yerd84qNrgZjutf/DQhnbze0r4cDfPNxeb1Ngs="};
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
