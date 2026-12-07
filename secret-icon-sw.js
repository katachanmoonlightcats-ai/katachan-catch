// Retired secret-icon experiment. No request interception.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{try{await caches.delete('katachan-secret-icon-v1:'+new URL(self.registration.scope).pathname);}finally{await self.registration.unregister();}})()));
