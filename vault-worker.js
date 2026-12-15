const scope=self.registration.scope
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope)||!e.clientId||req.mode==='navigate')return
 const path=decodeURIComponent(req.url.slice(scope.length).split('?')[0])
 if(!/^(?:vault\/|pieces\/|downloads\/|(?:bonecos|roupas)\/(?:Visualizador|Modelos)\/|(?:armas|vfx)\/(?:geo|data|tex|space|models|blender|previews)\/|library\.json$|items\.js$|(?:armas|vfx)\/catalog\.js$|[^/]+\/(?:Inventario\.csv|[^/]+\.zip)$)/.test(path)||path.endsWith('/app.js'))return
 e.respondWith((async()=>{
  const page=await self.clients.get(e.clientId)
  if(!page||!page.url.startsWith(scope))return fetch(req)
  const ch=new MessageChannel()
  const file=await new Promise(resolve=>{
   let timer=setTimeout(()=>resolve(null),30000)
   ch.port1.onmessage=m=>{clearTimeout(timer);resolve(m.data)}
   page.postMessage({kind:'kim-file',path},[ch.port2])
  })
  ch.port1.close()
  if(!file)return fetch(req)
  if(file.failed)return new Response('Acesso indisponível',{status:403})
  const type={js:'application/javascript',webp:'image/webp',png:'image/png',json:'application/json',glb:'model/gltf-binary',csv:'text/csv',zip:'application/zip'}[path.split('.').pop()]||'application/octet-stream'
  return new Response(file,{headers:{'Content-Type':type,'Cache-Control':'private, no-store'}})
 })())
})
