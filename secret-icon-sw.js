// Secret icon v2. Only handles the per-installation manifest; no game or ranking caching.
const ROOT=new URL(self.registration.scope);
const CACHE='katachan-secret-icon-v1:'+ROOT.pathname;
const tokenOK=t=>/^[a-f0-9]{32}$/.test(t||'');
const slotOK=s=>/^(0[0-9]|1[0-2])$/.test(s||'');
const marker=(s,t)=>new URL('secret/revealed-'+s+'-'+t,ROOT).href;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 const d=e.data||{};if(d.type!=='katachan-secret-reveal'||!slotOK(d.slot)||!tokenOK(d.token))return;
 e.waitUntil((async()=>{try{const c=await caches.open(CACHE);await c.put(marker(d.slot,d.token),new Response('1'));e.ports[0]?.postMessage({ok:true});}catch(err){e.ports[0]?.postMessage({ok:false});}})());
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);if(u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname+'secret/'))return;
 const m=/^(0[0-9]|1[0-2])\.webmanifest$/.exec(u.pathname.slice((ROOT.pathname+'secret/').length));
 const t=u.searchParams.get('t');if(!m||!tokenOK(t))return;
 e.respondWith((async()=>{
  const s=m[1];let revealed=false;try{const c=await caches.open(CACHE);revealed=!!(await c.match(marker(s,t)));}catch(err){}
  const start=new URL(ROOT);start.searchParams.set('secretIcon',s);start.searchParams.set('t',t);
  const icon=n=>new URL(revealed?'install/'+s+'-'+n+'.png?reveal=v2':'secret/question-'+n+'.png',ROOT).href;
  const manifest={name:'かたちゃんキャッチ',short_name:'かたちゃんキャッチ',lang:'ja',id:ROOT.pathname+'?secret-app=1',start_url:start.href,scope:ROOT.href,display:'standalone',background_color:'#ffffff',theme_color:'#ffffff',icons:[192,512].map(n=>({src:icon(n),sizes:n+'x'+n,type:'image/png',purpose:'any'}))};
  return new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'no-store, max-age=0'}});
 })());
});
