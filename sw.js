// Retire this scope after an upgrade. Keep existing sessions running and
// leave the calculator's IndexedDB, cookies and offline caches untouched.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const prefix='pyro:'+self.registration.scope+':';
  await self.clients.claim();
  for(const entry of await caches.keys()) if (entry.startsWith(prefix)) await caches.delete(entry);
  await self.registration.unregister();
})()));
