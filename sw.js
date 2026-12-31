const version="c28f3e78347bfe73", assets={"runtime/c28f3e78347bfe73/commands.js":"sha256-/RwmbOAtQxus2rFCIeCSKSJM0rZlfIuvm7aI4ayiC58=","runtime/c28f3e78347bfe73/keypad.js":"sha256-XCcjmvcikWLRNP2Py+bgffMsh6d2NyzICDR3CNkZsYs=","runtime/c28f3e78347bfe73/link.js":"sha256-PH244tnVvCpPnGyctacbJ1PDQRMZSLN4MUEEMOIKi3o=","runtime/c28f3e78347bfe73/main.js":"sha256-rJymJ/2dNj3ot01LEcB/nfKyxG65b1Mlu4qcwfBTZzg=","runtime/c28f3e78347bfe73/studio.js":"sha256-ESJeEGDDavNIWhxTJWGbPbMxrE9ZA1OxMLbaFzNoN1s=","runtime/c28f3e78347bfe73/compare.js":"sha256-fL2YLwETWNi5sHlPiIJRYNlrsVW7aPOT8ImJi4SL9BE=","runtime/c28f3e78347bfe73/usb.js":"sha256-q5o05o0zJCZ6WEMouj7c9QRRLWL7yLo/XemrHyXCFn4=","runtime/c28f3e78347bfe73/wire.js":"sha256-tnZnuU4GlWJPdOVFOkXFJbek7YfdpMRFftm4sWQKnJY=","runtime/c28f3e78347bfe73/handheld.js":"sha256-bOnlyUXmtnw1OitpMkpLAknHZY1lEUVfUJP508KD55w=","runtime/c28f3e78347bfe73/icons.js":"sha256-IefJjLcFXtez7kTbRiA6QUCwAxPfC7XRu/ehT/Z/wJU=","runtime/c28f3e78347bfe73/landscape.js":"sha256-yly4+yRz9HJG5VJHwGFDJLCekZZ3P8w6jz9KTNev+kk=","runtime/c28f3e78347bfe73/windows.js":"sha256-e+CQBb0rhKAuzwzj/3EH1mNMEgpKjMShCz8hB/Q2u9E=","runtime/c28f3e78347bfe73/desktop.js":"sha256-1D09wOhxAOtDCxuyBIpR08FfAR64Wnf0IB7sdNYmsXs=","runtime/c28f3e78347bfe73/files.js":"sha256-qIzcreDtgCnFflu0FtkyDg8YFw+x/FOvwiQ8KwUHMl0=","runtime/c28f3e78347bfe73/programs.js":"sha256-ZhKx8apDugZqrHyxnKiz9empe3jc9bTL4g9x+KmnbAA=","runtime/c28f3e78347bfe73/style.css":"sha256-M5NJ86FsECjeIYn0HNoBQm8EOLUuVkswZPFKIlltO/w=","runtime/c28f3e78347bfe73/workspace.css":"sha256-AkcKFNAWgmk0TPTIlpHItLgBB48IRw5qpWvFW4yARxc=","runtime/c28f3e78347bfe73/info.css":"sha256-yWUnhJR/7epm4VDisWDXG3wjzfLNvQI0zvV7ZrrwG+o=","runtime/c28f3e78347bfe73/desktop.css":"sha256-V+illIYT59YAImw00MXccea7bcXNJxNpovXLfy/BlO4=","pyro.svg":"sha256-RJOCLSz7rlecCU8j9d5PqlT7Yx/TnNMG7dYACXvxDfg=","NOTICE.txt":"sha256-V0AiVU8x63Fv4pBuwNAF4tmITOPpEwEftw7c95j8Do4=","pyro-samples.zip":"sha256-8a4PCE01H5XhpU2kgXGav6YZzLMGjogf8SBIZh5a7NM=","index.html":"sha256-zrMfRPXHwG7+d438r6iKjnGbL0Ta5S5t4WC0yHrghCY=","about.html":"sha256-Df+z5HzEsqjWUiiWKcLo186TpaGtE5e5sRIOPtNnlFg=","status.html":"sha256-jijNmEG8Sb2InkY7JetRbo67Atf7LlwMuXi2vaSSQpo="};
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
