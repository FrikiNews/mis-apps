// Con internet carga lo más nuevo; sin internet usa la copia guardada.
const C='mi-dia-v8',F=["./", "index.html", "base.css", "fonts.css", "base.js", "app.js", "rapida.js", "super.js", "panel.js", "mapa.js", "salud.js", "manifest.webmanifest", "icono-180.png", "barlow-latin-400-normal.woff2", "barlow-latin-500-normal.woff2", "barlow-latin-600-normal.woff2", "barlow-latin-700-normal.woff2", "barlow-condensed-latin-600-normal.woff2", "barlow-condensed-latin-700-normal.woff2", "jetbrains-mono-latin-600-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mi-dia-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await (await caches.open(C)).put(e.request.url,r.clone());return r});
  const saved=()=>caches.open(C).then(c=>c.match(e.request.url,{ignoreSearch:true}));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved).then(r=>r||net);
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,slow]).catch(async()=>(await saved())||Response.error()));
});
