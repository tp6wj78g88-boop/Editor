const SCOPE=self.registration.scope;
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method==='POST'&&u.pathname.endsWith('/share-target')){
  e.respondWith((async()=>{
   try{
    const fd=await r.formData();const files=fd.getAll('file').filter(f=>f&&f.name);
    const c=await caches.open('wr-shared');
    for(const k of await c.keys())await c.delete(k);
    let i=0;
    for(const f of files){await c.put(new Request(SCOPE+'__shared/'+(i++)+'/'+encodeURIComponent(f.name)),new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream'}}))}
    return Response.redirect(SCOPE+'?shared='+i,303);
   }catch(err){return Response.redirect(SCOPE,303)}
  })());
  return;
 }
 if(/cdnjs|sheetjs|gstatic/.test(r.url)){
  e.respondWith(caches.open('wr-cdn-v1').then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));
 }
});
