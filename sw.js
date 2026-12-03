/* Service worker: الشبكة أولاً (عشان التحديثات تظهر فوراً) وبعدين الكاش لو مفيش نت + إشعارات Web Push */
const C="tm-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./")||caches.match("index.html"))))});

/* ---- طابور أوامر من الإشعار (رد / تحديد كمقروء) بتتنفذ من الصفحة لأنها اللي معاها تسجيل الدخول ---- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open("yly-sw",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function idbPush(item){
  const db=await idb();
  return new Promise((res,rej)=>{const tx=db.transaction("kv","readwrite"),st=tx.objectStore("kv"),g=st.get("pending");
    g.onsuccess=()=>{const a=Array.isArray(g.result)?g.result:[];a.push(item);st.put(a.slice(-30),"pending")};
    tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}

/* ---- رقم على أيقونة التطبيق = مجموع الرسايل في الإشعارات الظاهرة ---- */
async function setBadge(){
  try{
    const L=await self.registration.getNotifications();let n=0;
    L.forEach(x=>{n+=(x.data&&x.data.count)||1});
    if(n>0&&self.navigator.setAppBadge)await self.navigator.setAppBadge(n);
    else if(self.navigator.clearAppBadge)await self.navigator.clearAppBadge()}catch(_){}}

/* ---- إشعارات الجهاز ---- */
self.addEventListener("push",e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():""}}
  e.waitUntil((async()=>{
    const reg=self.registration;
    let title=d.title||"YLY Dakahlia";
    const opt={body:d.body||"",icon:d.icon||"icon-192.png",badge:"icon-192.png",dir:"rtl",lang:"ar",
      tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||"./",room:d.room||""}};
    /* رسايل الشات: إشعار واحد لكل محادثة، الرسايل الجديدة بتتجمع فيه زي الواتس */
    if(d.kind==="chat"&&d.room){
      const tag="room:"+d.room;
      let prev=[],cnt=0;
      try{const L=await reg.getNotifications({tag});if(L[0]&&L[0].data){prev=Array.isArray(L[0].data.msgs)?L[0].data.msgs:[];cnt=L[0].data.count||prev.length}}catch(_){}
      const msgs=prev.concat([{w:d.who||"",t:d.text||""}]).slice(-6),count=cnt+1;
      if(count===1){
        title=d.who||title;
        opt.body=d.dm?(d.text||""):((d.label||"")+"\n"+(d.text||""));
      }else{
        title=d.dm?`${d.who||""} (${count})`:`${d.label||""} (${count} رسالة)`;
        opt.body=msgs.slice(-5).map(m=>d.dm?m.t:(m.w+": "+m.t)).join("\n")}
      opt.tag=tag;opt.renotify=true;opt.timestamp=Date.now();
      opt.actions=[{action:"reply",type:"text",title:"رد",placeholder:"اكتب ردك…"},{action:"read",title:"تحديد كمقروء"}];
      opt.data={url:d.url||"./",room:d.room,msgs,count,dm:!!d.dm,who:d.who||"",label:d.label||""}}
    await reg.showNotification(title,opt);
    await setBadge()})())});

self.addEventListener("notificationclose",e=>{e.waitUntil(setBadge())});

self.addEventListener("notificationclick",e=>{
  const n=e.notification,d=n.data||{},room=d.room||"",act=e.action;
  n.close();
  e.waitUntil((async()=>{
    const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    /* تحديد كمقروء / رد سريع */
    if(room&&(act==="read"||(act==="reply"&&String(e.reply||"").trim()))){
      await idbPush(act==="reply"?{t:"reply",room,text:String(e.reply).trim()}:{t:"read",room});
      if(cs.length)cs.forEach(c=>c.postMessage({type:"pending"}));
      else if(act==="reply")await self.clients.openWindow("./?chat="+encodeURIComponent(room));
      await setBadge();return}
    /* ضغطة عادية: افتح المحادثة */
    for(const c of cs){if("focus" in c){if(room)c.postMessage({type:"open-chat",room});await setBadge();return c.focus()}}
    await setBadge();
    return self.clients.openWindow(room?"./?chat="+encodeURIComponent(room):(d.url||"./"))})())});
