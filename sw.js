/* Service worker: الشبكة أولاً (عشان التحديثات تظهر فوراً) وبعدين الكاش لو مفيش نت + إشعارات Web Push */
const C="tm-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./")||caches.match("index.html"))))});

/* ---- إشعارات الجهاز ---- */
self.addEventListener("push",e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"YLY Dakahlia",{
    body:d.body||"",icon:d.icon||"icon-192.png",badge:"icon-192.png",
    tag:d.tag||undefined,renotify:!!d.tag,dir:"rtl",lang:"ar",
    data:{url:d.url||"./",room:d.room||""}}))});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const d=e.notification.data||{},room=d.room||"";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if("focus" in c){if(room)c.postMessage({type:"open-chat",room});return c.focus()}}
    return self.clients.openWindow(room?"./?chat="+encodeURIComponent(room):(d.url||"./"))}))});
