// ===== غيّر القيمتين دول من Supabase: Project Settings > API =====
const SUPABASE_URL="https://zmvjnowrossvksctwhad.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_SCBl9-EXW9bkG8vyXNwezg_UOorLfa_";
// ===============================================================
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const MO=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const KEYS=[["sh","النزولات الميدانية"],["tk","التاسكات"],["se","السيشنات والورش"],["mt","الاجتماعات الدورية"]];
const $=s=>document.querySelector(s);
const L2=(ar,en)=>(typeof LANG!=="undefined"&&LANG==="ar")?ar:en;     // نصوص بالعربي/الإنجليزي (عام: بيستخدمه الشات وشاشة بيلو)
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct=a=>a&&a[1]?Math.min(100,Math.round(a[0]/a[1]*100)):0;
const COM=["PR","HR","OR","SM","TR","Board"];
const XF=[["tec","TEC"],["int","التفاعل"],["car","التدرج الوظيفي"],["bon","البونص"]];
// أوزان كل لجنة: g = مجموعات [[البنود],الدرجة]، x = أقصى درجة للتفاعل/التدرج/البونص
// لتغيير لجنة أضف سطرها هنا (مثال: HR:{g:[[["sh"],20],[["tk"],40]],x:{int:10,car:10,bon:10}})
const PRHR={g:[[["tk"],30,{q:10,dl:10}],[["mt","se"],30],[["sh"],20]],x:{int:10,car:10,bon:10}};
const CFG={
 PR:PRHR,HR:PRHR,
 SM:{g:[[["sh"],20],[["mt","se"],10]],x:{tec:50,int:10,car:10,bon:10}},
 OR:{g:[[["sh"],30],[["mt","se"],30],[["tk"],20,{q:5,dl:5}]],x:{int:10,car:10,bon:10}}
};
// أي لجنة مش مكتوبة هنا (Board حاليا) بتتحسب بأوزان OR
const cfg=c=>CFG[c]||CFG.OR;
const ks=c=>KEYS.filter(([k])=>cfg(c).g.some(g=>g[0].includes(k)));
const xs=c=>XF.filter(([k])=>k in cfg(c).x);
const maxS=c=>{const f=cfg(c);return f.g.reduce((a,x)=>a+x[1],0)+Object.values(f.x).reduce((a,b)=>a+b,0)};
const KN=Object.fromEntries(KEYS);
const r1=x=>Math.round(x*100)/100;
const grade=t=>t>=90?"A":t>=80?"B":t>=70?"C":t>=60?"D":t>0?"F":"";
const gx=(r,k)=>((r.exc||{})[k]||[]).reduce((s,x)=>s+(x.a?0.5:0.25),0);
const gparts=(r,g)=>{let d=0,t=0,e=0,sq=0,sl=0,n=0;g[0].forEach(k=>{const a=r[k]||[0,0];d+=a[0];t+=a[1];e+=gx(r,k);n+=((r.exc||{})[k]||[]).length;((r.log||{})[k]||[]).forEach(x=>{n++;sq+=Math.min(5,+x.q||0);sl+=x.l?1:0})});const o=g[2]||{},q=o.q||0,l=o.dl||0;if(!t)return{b:0,q:0,l:0};return{b:(g[1]-q-l)*Math.min(1,(d+e)/t),q:q*Math.min(1,sq/(5*t)),l:l*Math.min(1,sl/t)}};
const gpts=(r,g)=>{const p=gparts(r,g);return p.b+p.q+p.l};
const RND={PR:0,HR:0,OR:2,SM:1};
const mscore=(r,c)=>{if(r.man!=null)return r.man;const f=cfg(c);let s=0;f.g.forEach(g=>{let p=gpts(r,g);if(g[2])p=Math.round(p*100)/100;s+=p});for(const k in f.x)s+=Math.min(f.x[k],+r[k]||0);const d=RND[c]==null?2:RND[c],m=Math.pow(10,d);return Math.round(s*m+1e-9)/m};
const months=m=>Object.keys(m.rec||{}).sort();
const last=m=>{const k=months(m);return k.length?k[k.length-1]:null};
const score=m=>{const k=last(m);return k?mscore(m.rec[k],m.committee):0};
const delta=m=>{const k=months(m);return k.length<2?0:mscore(m.rec[k[k.length-1]],m.committee)-mscore(m.rec[k[k.length-2]],m.committee)};
const comms=()=>[...new Set(D.members.map(m=>m.committee).filter(Boolean))];
const isBrd=m=>m.role==="Board";
const rankIn=m=>D.members.filter(x=>x.committee===m.committee&&isBrd(x)===isBrd(m)).sort((a,b)=>score(b)-score(a));
const trend=d=>!isAdm()?"":d>=5?'<span class="pill up">↗ +'+Math.round(d)+'%</span>':d<=-5?'<span class="pill dn">↘ '+Math.round(d)+'%</span>':'<span class="pill st">➡ مستقر</span>';
function theme(){const r=document.documentElement;r.dataset.theme=r.dataset.theme==="light"?"dark":"light";const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=r.dataset.theme==="light"?"#eef1fb":"#0b1020";try{localStorage.setItem("tm-theme",r.dataset.theme)}catch(e){}}
{let t=null;try{t=localStorage.getItem("tm-theme")}catch(e){}if(!t&&window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches)t="light";if(t)document.documentElement.dataset.theme=t}
function chart(m){
  const k=months(m);if(!k.length)return'<p class="mu">لا توجد تقييمات بعد.</p>';
  const W=420,H=170,P=28,MX=maxS(m.committee),pts=k.map((x,i)=>[P+(k.length>1?i*(W-2*P)/(k.length-1):(W-2*P)/2),H-P-(mscore(m.rec[x],m.committee)/MX)*(H-2*P),mscore(m.rec[x],m.committee),x]);
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="تطور التقييم">`+[0,Math.round(MX/2),MX].map(v=>{const y=H-P-(v/MX)*(H-2*P);return`<line x1="${P}" x2="${W-P}" y1="${y}" y2="${y}" stroke="var(--bd)"/><text x="4" y="${y+4}" font-size="10" fill="var(--mu)">${v}</text>`}).join("")+
  `<defs><linearGradient id="cga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pr)" stop-opacity=".28"/><stop offset="1" stop-color="var(--pr)" stop-opacity="0"/></linearGradient></defs><polygon points="${pts[0][0]},${H-P} ${pts.map(p=>p[0]+","+p[1]).join(" ")} ${pts[pts.length-1][0]},${H-P}" fill="url(#cga)"/><polyline points="${pts.map(p=>p[0]+","+p[1]).join(" ")}" fill="none" stroke="var(--pr)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`+
  pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--card)" stroke="var(--pr)" stroke-width="2.4"/><text x="${p[0]}" y="${p[1]-9}" font-size="11" text-anchor="middle" fill="var(--tx)">${p[2]}</text><text x="${p[0]}" y="${H-8}" font-size="10" text-anchor="middle" fill="var(--mu)">${MO[+p[3].split("-")[1]-1]}</text>`).join("")+`</svg>`;
}
/* تفاصيل كل نشاط (نزولة / تاسك / سيشن / اجتماع): الاسم + صح/غلط/اكسكيوز + الدرجة */
const fmtPts=x=>{const v=Math.round((+x||0)*100)/100;return String(v)};
const dmy=d=>{const p=String(d||"").slice(0,10).split("-");return p.length===3?(+p[2])+"/"+(+p[1]):""};
function actRows(m,mo,r,g){
  const o=g[2]||{},q=o.q||0,l=o.dl||0,wAtt=g[1]-q-l;let t=0;g[0].forEach(k=>{t+=(r[k]||[0,0])[1]});if(!t)return"";
  const sh=wAtt/t,sq=q/t,sl=l/t,rows=[],pts=(cr,e)=>({a:sh*cr,q:e&&e.q!=null?sq*Math.min(5,+e.q||0)/5:0,l:e&&e.l?sl:0});
  g[0].forEach(k=>{
    const a=r[k]||[0,0],log=(r.log||{})[k]||[],exc=(r.exc||{})[k]||[],used={};
    const evs=(r.evk||[]).includes(k)?D.ev.filter(e=>evMo(e.d)===mo&&e.kind===k&&evApplies(e,m)).sort((x,y)=>String(x.d).localeCompare(y.d)):null;
    if(evs)evs.forEach(e=>{
      const li=log.findIndex((x,i)=>!used["l"+i]&&x.d===e.d&&x.n===e.title);if(li>=0){used["l"+li]=1;rows.push({st:"p",n:e.title,d:e.d,p:pts(1,log[li]),x:log[li]});return}
      const ei=exc.findIndex((x,i)=>!used["e"+i]&&x.d===e.d&&x.n===e.title);if(ei>=0){used["e"+ei]=1;rows.push({st:"x",n:e.title,d:e.d,p:pts(exc[ei].a?.5:.25)});return}
      rows.push({st:"a",n:e.title,d:e.d,p:pts(0)})});
    log.forEach((x,i)=>{if(!used["l"+i])rows.push({st:"p",n:x.n||KN[k],d:x.d,p:pts(1,x),x})});
    exc.forEach((x,i)=>{if(!used["e"+i])rows.push({st:"x",n:x.n||KN[k],d:x.d,p:pts(x.a?.5:.25)})});
    if(!evs){const ep=Math.max(0,a[0]-log.length),ab=Math.max(0,a[1]-a[0]-exc.length);
      if(ep)rows.push({st:"p",n:KN[k]+" (حضور)",cnt:ep,p:pts(1)});if(ab)rows.push({st:"a",n:KN[k]+" (غياب)",cnt:ab,p:pts(0)})}});
  rows.sort((x,y)=>String(x.d||"~").localeCompare(String(y.d||"~")));
  const max=g[1]/t;
  return rows.map(x=>{const c=x.cnt||1,tot=(x.p.a+x.p.q+x.p.l)*c,tk=!!(o.q||o.dl)&&x.st==="p";
    return`<div class="act"><span class="an">${esc(x.n)}${x.d?` <span class="mu">(${dmy(x.d)})</span>`:""}${c>1?` <span class="mu">×${c}</span>`:""}</span><span class="as ${x.st}">${x.st==="p"?"✓ صح":x.st==="a"?"✗ غلط":"اكسكيوز"}</span><span style="flex:1"></span><b class="ap" dir="ltr">${fmtPts(tot)}<span class="mu" style="font-weight:500"> / ${fmtPts(max*c)}</span></b></div>${tk?`<div class="mu act-sub">التسليم ${fmtPts(x.p.a*c)} · الجودة ${fmtPts(x.p.q*c)} · الديدلاين ${fmtPts(x.p.l*c)}</div>`:""}`}).join("")}
function breakdown(m){
  const k=last(m);if(!k)return'<p class="mu">لا توجد تقييمات بعد.</p>';const r=m.rec[k];
  const f=cfg(m.committee);
  return f.g.map(g=>{let d=0,t=0;g[0].forEach(k=>{const a=r[k]||[0,0];d+=a[0];t+=a[1]});const pp=gparts(r,g),p=r1(pp.b+pp.q+pp.l),o=g[2]||{};return`<div style="margin:9px 0"><div class="row" style="justify-content:space-between"><span>${g[0].map(k=>KN[k]).join(" + ")}</span><span class="mu">${d} / ${t} · <b>${p}</b> من ${g[1]}</span></div><div class="bar"><i style="width:${g[1]?p/g[1]*100:0}%"></i></div>${o.q||o.dl?`<div class="mu">التسليم ${r1(pp.b)} من ${g[1]-(o.q||0)-(o.dl||0)} · الجودة ${r1(pp.q)} من ${o.q||0} · الديدلاين ${r1(pp.l)} من ${o.dl||0}</div>`:""}${actRows(m,k,r,g)}</div>`}).join("")+xs(m.committee).map(([k,l])=>{const v=Math.min(f.x[k],+r[k]||0);return`<div style="margin:9px 0"><div class="row" style="justify-content:space-between"><span>${l}</span><span class="mu"><b>${v}</b> من ${f.x[k]}</span></div><div class="bar"><i style="width:${f.x[k]?v/f.x[k]*100:0}%"></i></div></div>`}).join("")+`<p class="mu">الاعتذارات المسجلة هذا الشهر: <b>${r.ex||0}</b></p>${r.man!=null?'<p class="mu">الدرجة الإجمالية مُدخلة يدوياً من الأدمن.</p>':""}`;
}
const curCom=()=>(D.members.find(x=>x.id===(S.modal||{}).id)||{}).committee;
const hasQ=(c,k)=>cfg(c).g.some(g=>g[0].includes(k)&&g[2]&&(g[2].q||g[2].dl));
function addLog(i,d,n,q,l){const e=document.createElement("div");e.className="row";e.style.marginTop="6px";const fq=hasQ(curCom(),i);e.innerHTML=`<input type="date" class="ld" value="${esc(d||"")}" style="flex:1"><input class="ln" placeholder="ملاحظة (اختياري)" value="${esc(n||"")}" style="flex:2">${fq?`<input type="number" class="lq" min="0" max="5" step="0.5" placeholder="جودة /5" value="${q??""}" style="flex:1;min-width:80px"><label style="display:flex;gap:5px;align-items:center;margin:0;color:var(--tx)"><input type="checkbox" class="ll" style="width:auto" ${l?"checked":""}> سلّم في الديدلاين</label>`:""}<button type="button" class="g" onclick="this.parentNode.remove();syncCnt('${i}')">×</button>`;$("#lg_"+i).appendChild(e);syncCnt(i)}
function addEx(i,d,n,a){const e=document.createElement("div");e.className="row";e.style.marginTop="6px";e.innerHTML=`<input type="date" class="ed" value="${esc(d||"")}" style="flex:1"><input class="en" placeholder="سبب الاعتذار" value="${esc(n||"")}" style="flex:2"><select class="ea" style="flex:1"><option value="1" ${a===false?"":"selected"}>مقبول</option><option value="0" ${a===false?"selected":""}>غير مقبول</option></select><button type="button" class="g" onclick="this.parentNode.remove()">×</button>`;$("#ex_"+i).appendChild(e)}
function syncCnt(i){const n=$("#lg_"+i).children.length;if(n)$("#"+i+"a").value=n}
function fillRec(id){const m=D.members.find(x=>x.id===id),r=(m.rec||{})[$("#rm").value]||{};ks(m.committee).forEach(([i])=>{const a=r[i]||["",""];$("#lg_"+i).innerHTML="";((r.log||{})[i]||[]).forEach(x=>addLog(i,x.d,x.n,x.q,x.l));$("#ex_"+i).innerHTML="";((r.exc||{})[i]||[]).forEach(x=>addEx(i,x.d,x.n,x.a));$("#"+i+"a").value=a[0];$("#"+i+"b").value=a[1]});xs(m.committee).forEach(([k])=>{$("#"+k).value=r[k]??""});$("#rmn").value=r.man??"";S.modal.mo=$("#rm").value;applyDraft(id)}
const logs=(r,id)=>((r.log||{})[id]||[]).length?'<div class="mu" style="margin-top:4px">'+KN[id]+": "+r.log[id].map(x=>esc(x.d.slice(5).split("-").reverse().join("/"))+(x.n?" ("+esc(x.n)+")":"")+(x.q!=null?" جودة "+x.q:"")+(x.l!=null?(x.l?" ✓ في الميعاد":" ✗ متأخر"):"")).join(" · ")+'</div>':"";
const excs=(r,id)=>((r.exc||{})[id]||[]).length?'<div class="mu" style="margin-top:4px">اعتذارات '+KN[id]+": "+r.exc[id].map(x=>esc(x.d.slice(5).split("-").reverse().join("/"))+(x.n?" ("+esc(x.n)+")":"")+(x.a?" ✓مقبول":" ✗غير مقبول")).join(" · ")+'</div>':"";
/* تعديل الاعتذار/الحضور من شاشة التقييم لازم يتكتب في جدول الحضور (هو المصدر)، وإلا الدمج بيرجّع القديم */
async function recSyncAtt(m,mo,r){
  const evs=D.ev.filter(e=>evMo(e.d)===mo&&evApplies(e,m)).sort((a,b)=>String(a.d).localeCompare(String(b.d)));
  if(!evs.length)return r;
  const AM={};D.att.forEach(a=>{if(a.member_id===m.id)AM[a.event_id]=a});
  const uL={},uE={},ups=[],dels=[];
  const pick=(list,e,used,tg)=>{let i=list.findIndex((x,j)=>!used[tg+j]&&x.d===e.d&&x.n===e.title);
    if(i<0&&evs.filter(z=>z.kind===e.kind&&z.d===e.d).length===1)i=list.findIndex((x,j)=>!used[tg+j]&&x.d===e.d);
    if(i>=0)used[tg+i]=1;return i>=0?list[i]:null};
  evs.forEach(e=>{
    const cur=AM[e.id],li=pick((r.log||{})[e.kind]||[],e,uL,e.kind+"l"),ei=pick((r.exc||{})[e.kind]||[],e,uE,e.kind+"e");
    let st=null,q=cur?cur.q:null,l=cur?cur.l:null;
    if(li&&ei)st=cur&&cur.status==="present"?(ei.a?"ex_ok":"ex_no"):"present";
    else if(li)st="present";else if(ei)st=ei.a?"ex_ok":"ex_no";
    if(st==="present"&&li){if(li.q!==undefined)q=li.q;if(li.l!==undefined)l=!!li.l}
    if(!st){if(cur&&cur.status!=="absent")dels.push(e.id);return}
    if(st!=="present"){q=null;l=null}
    const nq=v=>v==null?null:+v,nl=v=>v==null?null:!!v;
    if(!cur||cur.status!==st||nq(cur.q)!==nq(q)||nl(cur.l)!==nl(l))ups.push({event_id:e.id,member_id:m.id,status:st,q:nq(q),l:nl(l),by_member:me.id,updated_at:new Date().toISOString()});
  });
  if(ups.length){const x=await sb.from("attendance").upsert(ups,{onConflict:"event_id,member_id"});if(x.error)throw x.error}
  if(dels.length){const x=await sb.from("attendance").delete().eq("member_id",m.id).in("event_id",dels);if(x.error)throw x.error}
  if(ups.length||dels.length)D.att=D.att.filter(a=>!(a.member_id===m.id&&(dels.includes(a.event_id)||ups.some(u=>u.event_id===a.event_id)))).concat(ups);
  const keep=m.rec[mo];m.rec[mo]=r;let out;try{out=evMerge(m,mo)}finally{m.rec[mo]=keep}
  return out;
}
async function saveRec(id){
  const k=$("#rm").value;if(!k)return;const r={};
  const cm=(D.members.find(x=>x.id===id)||{}).committee;ks(cm).forEach(([i])=>r[i]=[+$("#"+i+"a").value||0,+$("#"+i+"b").value||0]);xs(cm).forEach(([k])=>{const v=$("#"+k).value.trim();if(v!=="")r[k]=Math.max(0,+v)});
  const lg={};ks(cm).forEach(([i])=>{const L=[...$("#lg_"+i).children].map(e=>({d:e.querySelector(".ld").value,n:e.querySelector(".ln").value.trim(),q:e.querySelector(".lq")?Math.max(0,Math.min(5,+e.querySelector(".lq").value||0)):undefined,l:e.querySelector(".ll")?(e.querySelector(".ll").checked?1:0):undefined})).filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d));if(L.length)lg[i]=L});if(Object.keys(lg).length)r.log=lg;const ex={};ks(cm).forEach(([i])=>{const L=[...$("#ex_"+i).children].map(e=>({d:e.querySelector(".ed").value,n:e.querySelector(".en").value.trim(),a:e.querySelector(".ea").value==="1"})).filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d));if(L.length)ex[i]=L});if(Object.keys(ex).length)r.exc=ex;r.ex=Object.values(ex).reduce((a,l)=>a+l.length,0);const mv=$("#rmn").value.trim();if(mv!=="")r.man=Math.max(0,Math.min(maxS((D.members.find(x=>x.id===id)||{}).committee),+mv));
  let data=r;try{data=await recSyncAtt(D.members.find(z=>z.id===id),k,r)}catch(e){$("#mm").textContent="تعذر تحديث الحضور: "+(e.message||e);return}
  const x=await sb.from("records").upsert({member_id:id,month:k,data},{onConflict:"member_id,month"});
  if(x.error){$("#mm").textContent=x.error.message;return}
  clearDraft(id,k);S.modal=null;await reload(["records"],"تقييم "+nm2((D.members.find(z=>z.id===id)||{}).name||"")+" · "+ml(k));render();
}
let D={members:[],warn:[],ann:[],signups:[],follows:[],board:[],ev:[],att:[],nt:[]},S={tab:"members",modal:null,auth:"in",msg:"",em:"",recover:false},session=null,me=null,myWarn=0,loaded=false;
const isAdm=()=>!!(me&&me.is_admin);
const isSMHead=()=>!!(me&&D.board.some(b=>b.member_id===me.id&&isHeadPos(b.position)&&(evCom(b).includes("SM")||bCom(b).includes("SM"))));
const tecTab=()=>(me&&!me.is_admin&&isSMHead())?[["tec","TEC"]]:[];
const recTec=m=>!!(me&&(me.is_admin||isHRHead()||(m&&m.committee==="SM"&&isSMHead())));
const recLim=()=>!!(me&&!me.is_admin&&me.committee==="HR"&&roleSel(me.role)!=="Board");
const ml=k=>{const[y,m]=k.split("-");return MO[+m-1]+" "+y};
const wc=m=>(me&&m.id===me.id&&!isAdm())?myWarn:D.warn.filter(x=>x.member_id===m.id).length;
const avatar=(m,lg)=>m.avatar_url?imgT(m.avatar_url,"av"+(lg?" lg":"")):`<div class="av${lg?" lg":""}">${esc((m.name||"?")[0])}</div>`;
const gpill=m=>{const g=grade(score(m));return g?`<span class="pill ${"AB".includes(g)?"up":g==="C"?"st":"dn"}">التقدير ${g}</span>`:""};
const errAr=m=>/rate limit/i.test(m)?"وصلنا للحد المسموح من رسائل الإيميل حاليًا. حاول بعد ساعة، أو كلّم الأدمن.":/invalid login/i.test(m)?"الإيميل أو كلمة المرور غلط.":/already registered|already been registered/i.test(m)?"الإيميل ده عنده حساب بالفعل، سجّل دخول.":/not confirmed/i.test(m)?"لازم تأكد الإيميل الأول من الرسالة اللي وصلتك.":m;
const today=()=>new Date().toISOString().slice(0,10);

async function resetPw(){
  const email=$("#ae").value.trim();S.em=email;
  if(!email){S.msg="اكتب إيميلك الأول ثم اضغط نسيت كلمة المرور.";return render()}
  const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  S.msg=r.error?errAr(r.error.message):"تم إرسال رابط تغيير كلمة المرور على إيميلك.";render();
}
async function setNewPw(){
  const p=$("#np").value;if(p.length<6){S.msg="كلمة المرور 6 حروف على الأقل.";return render()}
  const r=await sb.auth.updateUser({password:p});
  if(r.error){S.msg=r.error.message;return render()}
  S.recover=false;S.msg="";await load();render();
}
async function logout(){try{await pushForget()}catch(e){}await sb.auth.signOut();PUSH_SYNC=false;session=null;me=null;S.modal=null;S.more=false;S.nt=false;S.landed=false;LASTME=null;S.tab="members";S.hard=true;render()}

function recoverView(){
  return`<div class="auth"><div class="box"><img class="crest" src="logo.png" alt="YLY"><h1 class="ttl">كلمة مرور جديدة</h1>
  <div class="card" style="margin-top:18px"><label>كلمة المرور الجديدة</label><input id="np" type="password" dir="ltr" autocomplete="new-password"><p class="err">${esc(S.msg)}</p><button style="width:100%;padding:12px" onclick="setNewPw()">حفظ</button></div></div></div>`;
}
const topbar=(extra)=>`<div class="top"><div class="row" style="gap:10px;flex-wrap:nowrap"><img class="tlogo" src="logo.png" alt="YLY"><div><div class="logo">YLY Dakahlia</div></div></div><div class="row" style="flex-wrap:nowrap">${extra||""}${unBtns()}${me?`<button class="g ico" onclick="gsOpen()" aria-label="بحث">${yi("search")}</button>`:""}${me?`<button class="g ico bellb" onclick="ntOpen()" aria-label="الإشعارات">${yi("bell")}${ntCnt()?`<em>${ntCnt()}</em>`:""}</button>`:""}<button class="g" onclick="setLang()" data-nt style="padding:0 11px;font-weight:800;font-size:12.5px;min-width:44px">${LANG==='en'?'عربي':'English'}</button><button class="g ico" onclick="theme()" aria-label="الوضع">${yi("moon")}</button>${me?"":`<button class="g" onclick="logout()">خروج</button>`}</div></div>`;

function avatarBanner(){
  return`<div class="card" style="border-color:var(--pr)"><b>📸 ارفع صورتك الشخصية</b><p class="mu" style="margin:4px 0 10px">هتظهر في حسابك وعند الإدارة.</p><label class="btn" style="margin:0;color:#fff">اختيار صورة<input type="file" accept="image/*" hidden onchange="upAvatar(this.files[0])"></label></div>`;
}
const denseRank=(list,sc=score)=>{const v=list.map(x=>Math.round(sc(x)));const u=[...new Set(v)].sort((a,b)=>b-a);return v.map(x=>u.indexOf(x)+1)};
const top5List=()=>{const S2=D.members.filter(m=>m.role!=="Board").sort((a,b)=>score(b)-score(a));if(S2.length<=5)return S2;const cut=score(S2[4]);return S2.filter(m=>score(m)>=cut)};
function memberView(m,own){
  const rk=rankIn(m),pos=denseRank(rk)[rk.findIndex(x=>x.id===m.id)],has=months(m).length>0;
  const w=own?myWarn:(isAdm()?D.warn.filter(x=>x.member_id===m.id).length:null);
  const head=`<div class="card"><div class="row">${own?(m.avatar_url?`<div class="avw" style="margin:0;cursor:pointer" title="طلب تغيير الصورة" onclick="chgOpen()">${avatar(m,1)}</div>`:`<label class="avw" style="margin:0" title="رفع الصورة">${avatar(m,1)}<input type="file" accept="image/*" hidden onchange="upAvatar(this.files[0])"></label>`):avatar(m,1)}<div style="flex:1"><b style="font-size:18px">${esc(nm(m.name))}</b>${axBadge(m,1)}<div class="mu">${esc(m.role||"عضو")} · لجنة ${esc(m.committee)}</div></div>${has?gpill(m)+trend(delta(m)):""}</div><div class="row" style="margin-top:10px">${own?`<button class="g" onclick="chgOpen()">✏️ تعديل بياناتي</button>`:""}<button class="g" onclick="exportPDF('${m.id}')">📄 تصدير PDF</button>${!own&&isAdm()&&has?`<button class="g" onclick="exportPDF('${m.id}',1)">📚 PDF كامل (كل الشهور)</button>`:""}</div></div>`;
  if(!has)return(own&&!m.avatar_url?avatarBanner():"")+head+(own?ckMemberCard():"")+(own?qrCard():"")+(w!=null?`<div class="card"><div class="mu">الإنذارات المستلمة</div><div class="big" style="color:${w?"var(--bad)":"var(--ok)"}">${w}</div></div>`:"")+`<div class="card"><p style="margin:0">لم يتم إعلان أي تقييم بعد. هيظهر هنا أول ما الإدارة تعلن نتيجة الشهر.</p></div>`;
  if(own&&pos>0&&pos<=3&&rk.length>3&&!S.conf){S.conf=1;setTimeout(confetti,500)}
  return(own&&!m.avatar_url?avatarBanner():"")+head+(()=>{const pc=score(m)/maxS(m.committee);return`<div class="card"><div class="row" style="flex-wrap:nowrap;gap:16px">${ringSvg(pc,Math.round(pc*100)+"%")}<div style="flex:1;min-width:0"><div class="mu">تقييمك الحالي</div><div class="big">${score(m)}<span class="mu">/${maxS(m.committee)}</span></div><div class="mu">الترتيب ${pos} من ${rk.length} في اللجنة</div><div class="mu">آخر إعلان: ${ml(last(m))}</div></div>${w!=null?`<div style="text-align:center"><div class="mu">الإنذارات</div><div class="big" style="color:${w?"var(--bad)":"var(--ok)"}">${w}</div></div>`:""}</div></div>`})()+(own?ckMemberCard():"")+badgesHtml(m,pos,rk.length)+`
  ${own?qrCard():""}<div class="card" style="margin-top:12px"><b>تطور أدائك عبر الشهور</b>${chart(m)}${monthsCmp(m)}</div>${own?"":trendsHtml(m)}
  <div class="card"><b>تفاصيل آخر شهر (${ml(last(m))})</b>${breakdown(m)}</div>
  <div class="card"><b>🏆 ترتيب اللجنة</b>${rk.filter(x=>months(x).length).map((x,i)=>`<div class="lb ${x.id===m.id?"me":""}"><span>${denseRank(rk.filter(y=>months(y).length))[i]}</span><span style="flex:1">${esc(nm(x.name))}</span>${gpill(x)}<b>${score(x)}</b></div>`).join("")}</div>`;
}
async function delMem(id){if(!confirm("حذف العضو وكل تقييماته نهائياً؟"))return;const r=await sb.from("members").delete().eq("id",id);if(r.error)return alert(r.error.message);S.modal=null;await reload(UNT,"حذف عضو");render()}
async function addWarn(id){const r=await sb.from("warnings").insert({member_id:id,d:$("#wd").value||today(),reason:$("#wr").value.trim()});if(r.error){$("#mm").textContent=r.error.message;return}await reload(["warn"],"إضافة إنذار");render()}
async function delWarn(wid){if(!confirm("حذف الإنذار؟"))return;const w=D.warn.find(x=>x.id===wid);if(!w)return;try{await trashPut("warning",(D.members.find(m=>m.id===w.member_id)||{}).name+" · "+w.d,{warnings:[w]})}catch(e){return alert(e.message)}const r=await sb.from("warnings").delete().eq("id",wid);if(r.error)return alert(r.error.message);await reload(["warn"]);render()} async function announce(k,on){
   if(on){const miss=D.members.filter(m=>m.role!=="Board"&&!(m.rec&&m.rec[k]));if(miss.length){const by={};miss.forEach(m=>by[m.committee]=(by[m.committee]||0)+1);if(!confirm(`ناقص تقييم ${miss.length} عضو:\n`+Object.entries(by).map(([c,n])=>`${c}: ${n}`).join("\n")+`\n\nتكمّل الإعلان؟`))return}}
  if(!confirm(on?`هتعلن تقييمات شهر ${ml(k)} لكل الأعضاء في نفس الوقت. متأكد؟`:`هتسحب إعلان شهر ${ml(k)} وهيختفي من حسابات الأعضاء. متأكد؟`))return;
  const r=on?await sb.from("announced").insert({month:k}):await sb.from("announced").delete().eq("month",k);
  if(r.error)return alert(r.error.message);await load();render();
}
/* تفاصيل كل شهر للتقرير الكامل: الدرجة والترتيب والبنود والأحداث */
function pdfMonths(m){
  const ST={present:"حاضر",ex_ok:"بعذر مقبول",ex_no:"بعذر",absent:"غايب"},mx=maxS(m.committee),ms=months(m);
  return ms.slice().reverse().map(k=>{
    const sc=mscore(m.rec[k],m.committee),peers=D.members.filter(x=>x.committee===m.committee&&x.rec&&x.rec[k]).map(x=>mscore(x.rec[k],x.committee)),pos=1+new Set(peers.filter(v=>v>sc)).size;
    const upto={...m,rec:Object.fromEntries(ms.filter(x=>x<=k).map(x=>[x,m.rec[x]]))};
    const evs=D.ev.filter(e=>evMo(e.d)===k&&evApplies(e,m)).sort((a,b)=>a.d.localeCompare(b.d));
    const rows=evs.map(e=>{const a=D.att.find(x=>x.event_id===e.id&&x.member_id===m.id);return`<tr><td>${esc(e.title)}</td><td>${fmtD(e.d)}</td><td>${a?ST[a.status]||esc(a.status):"مش متسجل"}${a&&a.q!=null?` · جودة ${a.q}/5`:""}${a&&a.l!=null?` · ${a.l?"في الميعاد":"متأخر"}`:""}</td></tr>`}).join("");
    return`<div class="card pm"><b style="font-size:17px">${ml(k)}</b><div class="mu">الدرجة ${sc} / ${mx} · الترتيب ${pos} من ${peers.length}</div>${breakdown(upto).replace(/<details/g,"<details open")}${rows?`<table class="rt" style="margin-top:8px"><tr><th>الحدث</th><th>التاريخ</th><th>الحالة</th></tr>${rows}</table>`:""}</div>`}).join("")}
function exportPDF(id,full){
  const m=D.members.find(x=>x.id===id),rk=rankIn(m),pos=denseRank(rk)[rk.findIndex(x=>x.id===m.id)],mx=maxS(m.committee),ms=months(m);
  const w=(me&&m.id===me.id&&!isAdm())?myWarn:D.warn.filter(x=>x.member_id===m.id).length;
  const el=document.createElement("div");el.id="rpt";
  el.innerHTML=`<div dir="${LANG==='ar'?'rtl':'ltr'}" style="font-family:'Segoe UI',Tahoma,'Noto Sans Arabic',sans-serif">
  <div class="rh"><div style="display:flex;align-items:center"><img src="${new URL('logo.png',location.href).href}" alt=""><div><div style="font-size:20px;font-weight:800">YLY Dakahlia</div><div style="opacity:.85;font-size:13px">تقرير تقييم الأداء</div></div></div><div style="font-size:13px">${new Date().toLocaleDateString(LOC)}</div></div>
  <div class="card"><div class="row">${avatar(m,1)}<div style="flex:1"><b style="font-size:20px">${esc(nm(m.name))}</b><div class="mu">${esc(m.role||"عضو")} · لجنة ${esc(m.committee)}</div></div>${ms.length?gpill(m):""}</div></div>
  ${ms.length?`<div class="grid3"><div class="card"><div class="mu">التقييم الحالي</div><div class="big">${score(m)}<span class="mu">/${mx}</span></div></div><div class="card"><div class="mu">الترتيب في اللجنة</div><div class="big">${pos}<span class="mu">/${rk.length}</span></div></div><div class="card"><div class="mu">الإنذارات</div><div class="big">${w}</div></div></div>
  <div class="card" style="margin-top:12px"><b>تطور الأداء</b>${chart(m)}</div>
  <div class="card"><b>الدرجات الشهرية</b><table class="rt"><tr><th>الشهر</th><th>الدرجة</th></tr>${ms.map(k=>`<tr><td>${ml(k)}</td><td>${mscore(m.rec[k],m.committee)} / ${mx}</td></tr>`).join("")}</table></div>
  ${full?pdfMonths(m):`<div class="card"><b>تفاصيل شهر ${ml(last(m))}</b>${breakdown(m)}</div>`}`:'<div class="card">لا توجد تقييمات معلنة بعد.</div>'}
  <div style="text-align:center;direction:ltr;font-size:12px;color:#59628a;margin-top:18px;padding-top:10px;border-top:1px solid #dfe3f0">Developed by Mr. Yousef El-Gharbawy · v3.12-D</div></div>`;
  if(window.TRN)TRN(el);
  /* الآيفون والتطبيق المتثبت: الطباعة مش مضمونة، فبنعمل ملف PDF حقيقي */
  if(isStandalone()||/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)){pdfFile(el,"تقرير "+nm(m.name)+(full?" - كامل":"")+".pdf");return}
  const css=[...document.querySelectorAll("style")].map(x=>x.textContent).join("\n");
  const doc=`<!doctype html><html lang="${LANG}" dir="${LANG==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تقرير ${esc(nm(m.name))}</title><style>${css}
html,body{background:#fff!important;color:#141a2e;min-height:0}#rpt{display:block!important;padding:4px}.ft{display:none}.pm{break-inside:avoid;page-break-inside:avoid}</style></head><body>${el.outerHTML}<script>
addEventListener("load",function(){var im=[].slice.call(document.images);Promise.race([Promise.all(im.map(function(i){return i.complete?0:new Promise(function(r){i.onload=i.onerror=r})})),new Promise(function(r){setTimeout(r,3000)})]).then(function(){setTimeout(function(){print()},300)})});
<\/script></body></html>`;
  const pw=window.open("","_blank");
  if(pw){pw.document.open();pw.document.write(doc);pw.document.close();return}
  const f=document.createElement("iframe");f.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0";
  f.srcdoc=doc;document.body.appendChild(f);setTimeout(()=>f.remove(),60000);
}
function backup(){
  const H=["الاسم","الإيميل","اللجنة","الشهر","الدرجة","النزولات","التاسكات","السيشنات","الاجتماعات","TEC","التفاعل","التدرج","البونص","الإنذارات"],R=[];
  D.members.forEach(m=>{const w=wc(m);months(m).forEach(k=>{const r=m.rec[k],a=x=>r[x]?r[x][0]+"/"+r[x][1]:"";R.push([m.name,m.email,m.committee,k,mscore(r,m.committee),a("sh"),a("tk"),a("se"),a("mt"),r.tec??"",r.int??"",r.car??"",r.bon??"",w])})});
  const csv="\ufeff"+[H,...R].map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="backup.csv";a.click();
}
/* ===== الجولة 3: طلبات التسجيل، متابعة HR، النشاط، البورد، الصور، سجل الشهور، الحفظ التلقائي ===== */
let touched=false,restored=false,bFile=null,dT=null,PH=[];
const emptyD=()=>({members:[],warn:[],ann:[],signups:[],follows:[],board:[],ev:[],att:[],nt:[]});
const nm=n=>String(n||"").trim().replace(/\s+/g," ");const nm2=n=>String(n||"").trim().split(/\s+/).slice(0,2).join(" ");
const bCom=b=>Array.isArray(b.committees)&&b.committees.length?b.committees:(b.committee?[b.committee]:[]);
const COM4=COM.filter(c=>c!=="Board");
const myBoard=()=>me?D.board.filter(b=>b.member_id===me.id):[];
const myBCom=()=>[...new Set(myBoard().flatMap(bCom))];
const isBoardAcc=()=>!!(me&&!me.is_admin&&myBCom().length);
const roleOpts=cur=>{const b=["Member","Board"];if(cur&&!["عضو","Member","Board"].includes(cur))b.push(cur);return b};
const roleSel=cur=>cur==="Board"?"Board":(!cur||cur==="عضو"||cur==="Member")?"Member":cur;
const comOpts=cur=>[...COM4,...(cur&&!COM4.includes(cur)?[cur]:[])];
const chipsHtml=(sel,cid)=>`<div class="row" id="${cid}">${COM4.map(c=>`<button type="button" class="g chip bcm ${sel.includes(c)?"on":""}" data-c="${c}" onclick="this.classList.toggle('on');draftSave()">${c}</button>`).join("")}</div>`;
const chipsVal=cid=>[...document.querySelectorAll("#"+cid+" .bcm.on")].map(x=>x.dataset.c);
const evCom=b=>Array.isArray(b.eval_committees)?b.eval_committees:[];
const evChipsHtml=(sel,cid)=>`<div class="row" id="${cid}">${COM4.map(c=>`<button type="button" class="g chip evc ${sel.includes(c)?"on":""}" data-c="${c}" onclick="this.classList.toggle('on')">${c}</button>`).join("")}</div>`;
const evVal=cid=>[...document.querySelectorAll("#"+cid+" .evc.on")].map(x=>x.dataset.c);
const bPhoto=b=>b.photo_url||((D.members.find(x=>x.id===b.member_id)||{}).avatar_url)||null;
function evcFor(evs,ex,pos,cs){return evs===undefined?(ex&&Array.isArray(ex.eval_committees)?ex.eval_committees:[]):evs}
async function syncBoard(mid,name,isB,cs,pos,evs){
  const ex=D.board.find(b=>b.member_id===mid);
  if(!isB){if(!ex)return null;return(await sb.from("board").delete().eq("member_id",mid)).error}
  const row={name,position:pos||(ex&&ex.position)||"Board",committees:cs,committee:cs.length===1?cs[0]:null,member_id:mid,eval_committees:evcFor(evs,ex,pos,cs),can_evaluate:evcFor(evs,ex,pos,cs).length>0};
  return(ex?await sb.from("board").update(row).eq("id",ex.id):await sb.from("board").insert(row)).error;
}
function togRole(){const w=document.getElementById("bdw"),r=document.getElementById("mr");if(w&&r)w.style.display=r.value==="Board"?"block":"none"}
const myEvalCom=()=>me?[...new Set(D.board.filter(b=>b.member_id===me.id).flatMap(evCom))]:[];
const isHeadPos=p=>/head|هيد|رئيس|vice|فايس|فيس|نائب/i.test(String(p||""));
const myWarnCom=()=>me?[...new Set(D.board.filter(b=>b.member_id===me.id&&isHeadPos(b.position)).flatMap(evCom))]:[];
const canWarnFor=m=>!!(me&&(isAdm()||myWarnCom().includes(m.committee)));
const isMgr=()=>!!(me&&!me.is_admin&&(D.follows.some(f=>f.manager_id===me.id)||myEvalCom().length));
const curMonth=()=>new Date().toISOString().slice(0,7);
const ago=t=>{if(!t)return"لم يدخل بعد";const s=(Date.now()-new Date(t))/1000;if(s<90)return"دلوقتي";if(s<3600)return"من "+Math.round(s/60)+" دقيقة";if(s<86400)return"من "+Math.round(s/3600)+" ساعة";return"من "+Math.round(s/86400)+" يوم"};
const dk=(id,mo)=>`tm-draft:${id}:${mo}`;
const isHRHead=()=>!!(me&&D.board.some(b=>b.member_id===me.id&&isHeadPos(b.position)&&evCom(b).includes("HR")));
const myFollows=()=>{const ids=new Set(D.follows.filter(f=>f.manager_id===(me&&me.id)).map(f=>f.member_id)),ec=myEvalCom(),hr=isHRHead();return D.members.filter(x=>ids.has(x.id)||(ec.includes(x.committee)&&!(me&&x.id===me.id)&&(x.role!=="Board"||hr)))};
const tabBar=l=>{if(me&&session&&window.formsTabs&&!l.some(x=>x[0]==="forms")){const ft=formsTabs();if(ft.length){l=l.slice();const ci=l.findIndex(x=>x[0]==="chat");l.splice(ci>=0?ci+1:Math.min(1,l.length),0,ft[0])}}if(me&&!me.is_admin&&isSMHead()){l=l.filter(x=>x[0]!=="tec");const i=l.findIndex(x=>x[0]==="leaders");if(i>=0)l[i]=["tec","TEC"];else l.push(["tec","TEC"]);if(S.tab==="leaders")S.tab="tec"}if(me&&!me.is_admin&&isHRHead()){const i=l.findIndex(x=>x[0]==="tec"),j=l.findIndex(x=>x[0]==="cards");if(i>=0&&j>=0){l=l.slice();const t=l[i];l[i]=l[j];l[j]=t}}if(me&&session&&!l.some(x=>x[0]==="chat")){l=l.slice();l.splice(Math.min(1,l.length),0,["chat","💬 الشات"])}NAV=l;return""};

async function load(){
  const[a,b,w,n,su,fo,bd]=await Promise.all([sb.from("members").select("*"),sb.from("records").select("*"),sb.from("warnings").select("*"),sb.from("announced").select("month"),sb.from("signups").select("*").order("created_at"),sb.from("follows").select("*"),sb.from("board").select("*").order("sort")]);
  if(a.error||b.error){S.msg=(a.error||b.error).message;D.members=[];loaded=true;return}
  const by={};a.data.forEach(m=>{m.rec={};m.meta={};by[m.id]=m});
  b.data.forEach(r=>{const m=by[r.member_id];if(m){m.rec[r.month]=r.data;m.meta[r.month]={by:r.by_member,at:r.updated_at}}});
  D.members=a.data;D.warn=w.data||[];D.ann=(n.data||[]).map(x=>x.month);D.signups=su.data||[];D.follows=fo.data||[];D.board=bd.data||[];await chgLoad();await ckLoad();{const al=await sb.from("event_albums").select("*").order("event_date",{ascending:false}),ap=await sb.from("event_photos").select("*").order("created_at");D.albums=al.data||[];D.albPhotos=ap.data||[];D.albUrl={};D.albUrlReady=false}await loadEv();
  me=D.members.find(m=>m.user_id===session.user.id)||null;document.documentElement.classList.toggle("nosel",!(me&&me.is_admin&&localStorage.getItem("selText")==="1"));if(isAdm()&&S.tab==="trash"){const tq=await sb.from("trash").select("*").order("deleted_at",{ascending:false});D.trash=tq.data||[];D.trashLoaded=true}
if(isAdm()){const bq=await sb.from("member_birthdays").select("member_id,birth_date");D.bdays={};(bq.data||[]).forEach(x=>D.bdays[x.member_id]=x.birth_date)}
setTimeout(evReconcile,0);if(isAdm())setTimeout(()=>{try{sb.rpc("backup_if_due").then(()=>{},()=>{})}catch(e){}},2000);setTimeout(()=>loadNt().then(()=>render()),0);loadCfg().then(()=>{RECB=false;evReconcile()});
  const c=await sb.rpc("my_warning_count");myWarn=c.data||0;
  if(me&&!touched){touched=true;startPing()}
  else{const st=await sb.rpc("my_signup_status");S.signup=st.data||null}
  const AT=["forms","chat","bello","mod","home","members","req","committees","evals","dash","announce","seen","hr","hrmap","board","photos","albums","birthdays","cards","trash","designs","events","att","security","sheets","tasks","axes","phones"];
  if(me&&LASTME!==me.id){LASTME=me.id;S.more=false;S.nt=false;S.landed=false;UN.st=[];UN.rd=[]}
  if(isAdm()&&!S.landed){S.landed=1;S.tab="home"}
  else if(isAdm()&&!AT.includes(S.tab))S.tab="home";
  else if(isMgr()&&!S.landed){S.landed=1;S.tab="follow"}
  else if(isMgr()&&!["chat","follow","evals","hrmap","announce","me","leaders","events","bcom","designs","photos","albums","cards","tec","tasks"].includes(S.tab))S.tab="follow";
  else if(me&&!isAdm()&&!isMgr()&&!["chat","me","leaders","bcom","designs","events","photos","tec","tasks"].includes(S.tab))S.tab="me";
  if(!restored){restored=true;try{const o=JSON.parse(localStorage.getItem("tm-open-modal")||"null");
    if(o&&me&&["rec","mem"].includes(o.t)&&(isAdm()||(o.t==="rec"&&D.follows.some(f=>f.manager_id===me.id&&f.member_id===o.id)))&&(!o.id||D.members.find(x=>x.id===o.id)))S.modal=o}catch(e){}}
  loaded=true;
}

/* ---------- تحميل جزئي + تراجع/إعادة (Undo/Redo) ---------- */
const UN={st:[],rd:[],busy:0},UNT=["members","records","warn","follows","board"],TBL={members:"members",records:"records",warn:"warnings",follows:"follows",board:"board"};
const unKey={members:r=>r.id,records:r=>r.member_id+"|"+r.month,warn:r=>r.id,follows:r=>r.manager_id+"|"+r.member_id,board:r=>r.id};
function unRows(t){
  if(t==="members")return D.members.map(m=>{const{rec,meta,last_seen,session_seconds,session_start,total_seconds,visits,updated_at,...r}=m;return r});
  if(t==="records"){const o=[];D.members.forEach(m=>Object.keys(m.rec||{}).forEach(k=>{const mt=(m.meta||{})[k]||{};o.push({member_id:m.id,month:k,data:m.rec[k],by_member:mt.by})}));return o}
  return t==="warn"?D.warn:t==="follows"?D.follows:D.board}
function unSnap(parts){const o={};parts.filter(t=>unKey[t]).forEach(t=>{const m=new Map();unRows(t).forEach(r=>m.set(unKey[t](r),r));o[t]=m});return o}
function unDiff(pre,post){
  const ops={},j=JSON.stringify;let any=false;
  for(const t in post){const c=[],r=[],h=[];
    post[t].forEach((row,k)=>{const o=pre[t].get(k);if(!o)c.push(row);else if(j(o)!==j(row))h.push({b:o,a:row})});
    pre[t].forEach((row,k)=>{if(!post[t].has(k))r.push(row)});
    if(c.length||r.length||h.length){ops[t]={c,r,h};any=true}}
  return any?ops:null}
async function reload(parts,label){
  const P=new Set(parts),pre=unSnap(parts),get=t=>sb.from(t).select("*");
  const[a,b,w,fo,bd]=await Promise.all([P.has("members")?get("members"):null,P.has("records")?get("records"):null,P.has("warn")?get("warnings"):null,P.has("follows")?get("follows"):null,P.has("board")?sb.from("board").select("*").order("sort"):null]);
  if([a,b,w,fo,bd].some(x=>x&&x.error)){await load();return}
  if(a||b){
    const old={};D.members.forEach(m=>old[m.id]={rec:m.rec,meta:m.meta});
    if(a)D.members=a.data.map(m=>{const o=old[m.id]||{};m.rec=o.rec||{};m.meta=o.meta||{};return m});
    if(b){const by={};D.members.forEach(m=>{m.rec={};m.meta={};by[m.id]=m});b.data.forEach(r=>{const m=by[r.member_id];if(m){m.rec[r.month]=r.data;m.meta[r.month]={by:r.by_member,at:r.updated_at}}})}
    me=D.members.find(m=>m.user_id===session.user.id)||me;setTimeout(evReconcile,0)}
  if(w)D.warn=w.data||[];if(fo)D.follows=fo.data||[];if(bd)D.board=bd.data||[];
  if(label&&!UN.busy){const d=unDiff(pre,unSnap(parts));if(d){UN.st.push({label,ops:d});if(UN.st.length>30)UN.st.shift();UN.rd=[]}}
}
async function unDel(t,rows){
  if(t==="follows"){const by={};rows.forEach(r=>(by[r.manager_id]=by[r.manager_id]||[]).push(r.member_id));for(const m in by){const x=await sb.from("follows").delete().eq("manager_id",m).in("member_id",by[m]);if(x.error)throw x.error}return}
  if(t==="records"){const by={};rows.forEach(r=>(by[r.member_id]=by[r.member_id]||[]).push(r.month));for(const m in by){const x=await sb.from("records").delete().eq("member_id",m).in("month",by[m]);if(x.error)throw x.error}return}
  const ids=rows.map(r=>r.id);for(let i=0;i<ids.length;i+=100){const x=await sb.from(TBL[t]).delete().in("id",ids.slice(i,i+100));if(x.error)throw x.error}}
async function unPut(t,rows){
  if(t==="follows"){for(let i=0;i<rows.length;i+=100){const x=await sb.from("follows").insert(rows.slice(i,i+100));if(x.error)throw x.error}return}
  const oc=t==="records"?"member_id,month":"id";
  for(let i=0;i<rows.length;i+=100){const x=await sb.from(TBL[t]).upsert(rows.slice(i,i+100),{onConflict:oc});if(x.error)throw x.error}}
async function unApply(e,dir){
  const del={},put={};
  for(const t in e.ops){const o=e.ops[t];if(dir==="u"){del[t]=o.c;put[t]=o.r.concat(o.h.map(x=>x.b))}else{del[t]=o.r;put[t]=o.c.concat(o.h.map(x=>x.a))}}
  for(const t of["follows","warn","records","board","members"])if(del[t]&&del[t].length)await unDel(t,del[t]);
  for(const t of["members","board","records","follows","warn"])if(put[t]&&put[t].length)await unPut(t,put[t])}
async function unRun(dir){
  if(UN.busy)return;const from=dir==="u"?UN.st:UN.rd,e=from[from.length-1];if(!e)return;
  UN.busy=1;render();
  try{await unApply(e,dir);from.pop();(dir==="u"?UN.rd:UN.st).push(e);await reload(Object.keys(e.ops));toast((dir==="u"?"↶ اتراجع: ":"↷ اتعاد: ")+e.label,"ok")}
  catch(err){alert("تعذر التنفيذ: "+(err.message||err));try{await reload(UNT)}catch(x){}}
  UN.busy=0;render()}
const unBtns=()=>me?`<button class="g ico" onclick="unRun('u')" ${UN.st.length&&!UN.busy?"":"disabled"} style="${UN.st.length?"":"opacity:.35"}" aria-label="تراجع" title="${UN.st.length?"تراجع: "+esc(UN.st[UN.st.length-1].label):"مفيش حاجة للتراجع"}">↶</button><button class="g ico" onclick="unRun('r')" ${UN.rd.length&&!UN.busy?"":"disabled"} style="${UN.rd.length?"":"opacity:.35"}" aria-label="إعادة" title="${UN.rd.length?"إعادة: "+esc(UN.rd[UN.rd.length-1].label):"مفيش حاجة للإعادة"}">↷</button>`:"";
/* ---------- صفحة توزيع HR ---------- */
function hrData(){
  const by={};D.members.forEach(m=>by[m.id]=m);
  const hrs=D.members.filter(x=>x.committee==="HR"&&(x.role!=="Board"||D.follows.some(f=>f.manager_id===x.id))).sort((a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar"));
  const fol={};D.follows.forEach(f=>{if(by[f.member_id])(fol[f.manager_id]=fol[f.manager_id]||[]).push(by[f.member_id])});
  const has=new Set(D.follows.map(f=>f.member_id));
  const un=D.members.filter(x=>x.role!=="Board"&&!x.is_admin&&x.committee!=="HR"&&!has.has(x.id));
  const ord=c=>{const i=COM4.indexOf(c);return i<0?99:i},srt=L=>L.slice().sort((a,b)=>ord(a.committee)-ord(b.committee)||nm2(a.name).localeCompare(nm2(b.name),"ar"));
  const lm=new Map();D.board.forEach(b=>{if(b.member_id&&evCom(b).includes("HR")&&!lm.has(b.member_id)&&by[b.member_id])lm.set(b.member_id,{m:by[b.member_id],pos:b.position})});
  const leads=[],hid=new Set(lm.keys());
  const dm=new Map();D.follows.forEach(f=>{if(by[f.member_id]&&by[f.manager_id]&&!hid.has(f.manager_id)){const a=dm.get(f.member_id)||[];if(!a.some(x=>x.id===f.manager_id))a.push(by[f.manager_id]);dm.set(f.member_id,a)}});
  const dups=[...dm.entries()].filter(([k,a])=>a.length>1).map(([k,a])=>({m:by[k],H:a.sort((x,y)=>nm2(x.name).localeCompare(nm2(y.name),"ar"))})).sort((x,y)=>nm2(x.m.name).localeCompare(nm2(y.m.name),"ar"));
  return{hrs:hrs.filter(h=>!hid.has(h.id)),fol,un,srt,leads,dups,dm}}
function hrMapView(){
  const com=S.hrc||"all",{hrs,fol,un,srt,leads,dups,dm}=hrData(),inC=x=>com==="all"||x.committee===com;
  const noF=hrs.filter(h=>!(fol[h.id]||[]).length),unF=un.filter(inC),grp=L=>COM4.concat(["Board"]).map(c=>[c,L.filter(x=>x.committee===c)]).filter(x=>x[1].length);
  const rowOf=(h,all,tag)=>{if(S.hrf==="un"||(S.hrf==="nof"&&all.length))return"";const F=!!S.hrdupIn,L=all.filter(x=>inC(x)&&(!F||((dm.get(x.id)||[]).length>1&&(dm.get(x.id)||[]).some(y=>y.id===h.id))));if(F&&!L.length)return"";
    if(tview())return`<tr><td class="s">${esc(nm2(h.name))}${tag?` <span class="pill up" style="font-size:10.5px">${esc(tag)}</span>`:""}</td><td>${com==="all"&&!F?all.length:L.length+"/"+all.length}</td><td style="white-space:normal;text-align:start;min-width:240px">${grp(L).map(([c,A])=>`<span class="pill st" style="font-size:10.5px">${esc(c)}</span> ${A.map(x=>esc(nm2(x.name))+(F?` <span class="mu" style="font-size:11px">(كمان عند: ${(dm.get(x.id)||[]).filter(y=>y.id!==h.id).map(y=>esc(nm2(y.name))).join("، ")})</span>`:"")).join("، ")}`).join("<br>")||"—"}</td><td>${isAdm()?`<button class="g chip" style="padding:4px 10px;font-size:12px" onclick="S.modal={t:'mem',id:'${h.id}'};render()">تعديل</button>`:""}</td></tr>`;
    return`<div class="lb" style="align-items:flex-start;gap:8px;${all.length?"":"background:rgba(248,113,113,.1);border-radius:10px"}">${avatar(h)}<div style="flex:1;min-width:0"><b>${esc(nm2(h.name))}</b> ${tag?`<span class="pill up" style="font-size:11px">${esc(tag)}</span>`:""} <span class="mu" style="font-size:12px">${com==="all"&&!F?all.length:L.length+"/"+all.length} عضو</span> ${all.length?"":`<span class="pill dn" style="font-size:11px">مش بيتابع حد</span>`}
      ${grp(L).map(([c,A])=>`<div style="font-size:12.5px;margin-top:3px"><span class="pill st" style="font-size:10.5px">${esc(c)}</span> ${A.map(x=>esc(nm2(x.name))+(F?` <span class="mu" style="font-size:11px">(كمان عند: ${(dm.get(x.id)||[]).filter(y=>y.id!==h.id).map(y=>esc(nm2(y.name))).join("، ")})</span>`:"")).join("، ")}</div>`).join("")||(all.length?`<div class="mu" style="font-size:12px">مفيش من ${esc(com)}</div>`:"")}</div>
      ${isAdm()?`<button class="g chip" onclick="S.modal={t:'mem',id:'${h.id}'};render()">تعديل</button>`:""}</div>`};
  const leadIds=new Set(leads.map(x=>x.m.id));
  const rows=leads.map(x=>rowOf(x.m,srt(x.L),x.pos||"قيادة HR")).join("")+hrs.filter(h=>!leadIds.has(h.id)).map(h=>rowOf(h,srt(fol[h.id]||[]),"")).join("");
  const unHtml=grp(unF).map(([c,A])=>`<div style="margin-top:10px"><b>${esc(c)}</b> <span class="mu">(${A.length})</span> <a href="#" class="lnk" style="font-size:12px;margin-inline-start:8px" onclick="event.preventDefault();hrSelAll('${esc(c)}')">تحديد الكل</a>${A.sort((a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar")).map(x=>`<div class="lb" style="gap:8px;align-items:center"><input type="checkbox" style="width:auto;min-height:0;padding:0;flex:none" ${(S.hrSel||[]).includes(x.id)?"checked":""} onchange="hrSelT('${x.id}')">${avatar(x)}<span style="flex:1;min-width:0">${esc(nm2(x.name))}</span><select style="max-width:46%" onchange="hrAssign('${x.id}',this.value)"><option value="">تعيين HR…</option>${hrs.filter(h=>h.id!==x.id).map(h=>`<option value="${h.id}">${esc(nm2(h.name))}</option>`).join("")}</select></div>`).join("")}</div>`).join("");
  return`<div class="row" style="margin-bottom:10px;flex-wrap:wrap"><span class="pill up">${hrs.length} HR</span><button class="g chip ${S.hrf==="nof"?"on":""}" style="padding:3px 10px;font-size:12px" onclick="S.hrf=S.hrf==='nof'?'':'nof';render()">HR بدون متابعين: ${noF.length}</button><button class="g chip ${S.hrf==="un"?"on":""}" style="padding:3px 10px;font-size:12px" onclick="S.hrf=S.hrf==='un'?'':'un';render()">أعضاء بدون HR: ${un.length}</button><button class="g chip ${S.hrdup?"on":""}" style="${dups.length&&!S.hrdup?"border-color:var(--warn)":""}" onclick="S.hrdup=!S.hrdup;render()">⚠ ليهم أكتر من HR: ${dups.length}</button><span style="flex:1"></span><button class="g" onclick="hrAuto()">⚡ توزيع المتبقين تلقائي</button><button class="g" onclick="hmOpen()">🔀 نقل متابعين</button><button class="g" onclick="hrExport()">⬇ تصدير التوزيع</button>${isAdm()?`<button class="g" onclick="S.modal={t:'flimp'};S.flImp=null;render()">🔗 استيراد</button>`:""}</div>
  <div class="row" style="margin-bottom:10px;flex-wrap:wrap">${["all"].concat(COM4).map(c=>`<button class="g chip ${com===c?"on":""}" onclick="S.hrc='${c}';render()">${c==="all"?"كل اللجان":c}</button>`).join("")}</div>
  ${tvSeg()}
  ${S.hrdup?(()=>{const L=dups.filter(d=>inC(d.m));return`<div class="card"><b>أعضاء ليهم أكتر من HR</b> <span class="mu" style="font-size:12px">(${L.length}) · شيل المتابعة الزيادة بـ ✕ (وتقدر تتراجع بـ ↶)</span>${L.map(d=>`<div class="lb" style="gap:8px;align-items:flex-start">${avatar(d.m)}<div style="flex:1;min-width:0"><b>${esc(nm2(d.m.name))}</b> <span class="pill st" style="font-size:10.5px">${esc(d.m.committee)}</span><div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:6px">${d.H.map(h=>`<span class="pill up" style="font-size:12px">${esc(nm2(h.name))} <a href="#" onclick="event.preventDefault();hrUnfollow('${h.id}','${d.m.id}')" style="color:var(--bad);text-decoration:none;margin-inline-start:4px">✕</a></span>`).join("")}</div></div></div>`).join("")||'<p class="mu" style="margin:8px 0 0">✓ مفيش أعضاء ليهم أكتر من HR.</p>'}</div>`})():`
  <div class="card"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="flex:1">كل HR بيتابع مين</b><button class="g chip ${S.hrdupIn?"on":""}" onclick="S.hrdupIn=!S.hrdupIn;render()">⚠ الأعضاء اللي ليهم أكتر من HR (${dups.filter(d=>inC(d.m)).length})</button></div><div style="margin-top:6px">${rows?(tview()?`<div class="attw"><table class="att tb"><tr><th class="s">HR</th><th>العدد</th><th>الأعضاء</th><th></th></tr>${rows}</table></div>`:rows):(S.hrf?'<p class="mu">الفلتر شغال — دوس على الزرار تاني لإلغائه.</p>':S.hrdupIn?'<p class="mu">✓ مفيش أعضاء ليهم أكتر من HR.</p>':'<p class="mu">مفيش أعضاء في لجنة HR.</p>')}</div></div>
  <div class="card" style="margin-top:12px"><b>أعضاء مفيش HR بيتابعهم</b> <span class="mu" style="font-size:12px">(البورد والأدمن وأعضاء HR مستثنين)</span>${(S.hrSel||[]).length?`<div class="row" style="gap:8px;margin:8px 0;flex-wrap:wrap;position:sticky;top:6px;background:var(--bg);border:1px solid var(--pr);border-radius:14px;padding:8px;z-index:2"><b>${S.hrSel.length} محدد</b><select id="hrBulk" style="flex:1;min-width:140px"><option value="">تعيين للـ HR…</option>${hrs.map(h=>`<option value="${h.id}">${esc(nm2(h.name))}</option>`).join("")}</select><button onclick="hrBulkAssign()">تعيين</button><button class="g" onclick="S.hrSel=[];render()">إلغاء</button></div>`:""}${unHtml||'<p class="mu" style="margin:8px 0 0">✓ كل الأعضاء ليهم HR.</p>'}</div>`}`}
async function hrUnfollow(hid,mid){
  const r=await sb.from("follows").delete().eq("manager_id",hid).eq("member_id",mid);
  if(r.error)return alert(r.error.message);
  await reload(["follows"],"شيل متابعة زيادة");render();toast("اتشالت ✓","ok")}
async function hrAssign(mid,hid){
  if(!hid)return;const r=await sb.from("follows").insert({manager_id:hid,member_id:mid});
  if(r.error)return alert(r.error.message);
  await reload(["follows"],"تعيين HR");render();toast("اتعيّن ✓","ok")}
function hrExport(){
  const{hrs,fol,srt}=hrData(),rows=[["اسم الـ HR","الأعضاء اللي بيتابعهم (كل اسم في سطر)","لجان الأعضاء (بنفس الترتيب)"]];
  hrs.forEach(h=>{const L=srt(fol[h.id]||[]);rows.push([nm(h.name),L.map(x=>nm(x.name)).join("\n"),L.map(x=>x.committee).join(", ")])});
  csvDl(rows,"hr-distribution.csv")}
async function refresh(){loaded=false;render();await load();render()}
async function boot(){
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  const{data}=await sb.auth.getSession();session=data.session;
  sb.auth.onAuthStateChange((ev,s)=>{session=s;setTimeout(async()=>{
    if(ev==="PASSWORD_RECOVERY")S.recover=true;
    else if(!s){me=null;loaded=false;touched=false;D=emptyD();UN.st=[];UN.rd=[]}
    else if(ev!=="INITIAL_SESSION"){if(!me)loaded=false;render();await load()}
    render()},0)});
  if(typeof document.addEventListener==="function"){document.addEventListener("input",draftSave);document.addEventListener("change",draftSave);document.addEventListener("keydown",e=>{const t=e.target,g=(t&&t.tagName)||"";if(!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(g)||(t&&t.isContentEditable))return;const k=(e.key||"").toLowerCase();if(k==="z"&&!e.shiftKey){e.preventDefault();unRun("u")}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();unRun("r")}})}
  if(session)await load();
  render();
}
async function doAuth(signup){
  const email=$("#ae").value.trim(),password=$("#ap").value,full=signup?$("#an").value.trim():"";S.msg="";S.em=email;S.fn=full;
  if(!email||password.length<6){S.msg="اكتب الإيميل وكلمة مرور 6 حروف على الأقل.";return render()}
  if(signup&&full.split(/\s+/).length<2){S.msg="اكتب اسمك ثنائي على الأقل.";return render()}
  const rr=signup?$("#ar").value:"",cc=signup?$("#ac").value:"",bb=signup?chipsVal("abcs"):[];
  if(signup){S.fr=rr;S.fc=cc;S.fb=bb;if(rr==="Board"&&!bb.length){S.msg="اختار إنت مسؤول في لجنة إيه (واحدة على الأقل).";return render()}}
  const r=signup?await sb.auth.signUp({email,password,options:{data:{full_name:full,req_role:rr,req_committee:cc,req_board:rr==="Board"?bb.join(","):""}}}):await sb.auth.signInWithPassword({email,password});
  if(r.error)S.msg=errAr(r.error.message);
  else if(signup&&!r.data.session)S.msg="تم إنشاء الحساب. افتح إيميلك وأكد الحساب ثم سجل دخول.";
  render();
}
function loginView(){
  const su=S.auth==="up";
  return`<div class="auth"><div style="position:fixed;top:calc(12px + env(safe-area-inset-top,0px));inset-inline-end:12px;z-index:5;display:flex;gap:8px"><button class="g" onclick="setLang()" data-nt style="padding:0 12px;font-weight:800;font-size:12.5px">${LANG==='en'?'عربي':'English'}</button><button class="g ico" onclick="theme()" aria-label="الوضع">${yi("moon")}</button></div><div class="box">
  <img class="crest" src="logo.png" alt="YLY"><h1 class="ttl">YLY Dakahlia</h1><p class="sub">منصة تقييم الأداء</p><p class="mu" style="max-width:340px;margin:0 auto 12px">تابع تقييمك الشهري وترتيبك في لجنتك، واطّلع على تقارير الأداء في مكان واحد.</p>
  <div class="chips"><span>📊 تقييم شهري</span><span>🏆 ترتيب اللجان</span><span>📄 تقارير PDF</span></div>
  <div class="card" style="margin-top:18px">
  <div class="seg"><button class="${su?"g":""}" onclick="S.auth='in';S.msg='';render()">تسجيل الدخول</button><button class="${su?"":"g"}" onclick="S.auth='up';S.msg='';render()">حساب جديد</button></div>
  ${su?`<label>الاسم (ثنائي على الأقل)</label><input id="an" autocomplete="name" value="${esc(S.fn||"")}">
  <label>المنصب</label><select id="ar" onchange="document.getElementById('abw').style.display=this.value==='Board'?'block':'none'">${["Member","Board"].map(r=>`<option ${r===(S.fr||"Member")?"selected":""}>${r}</option>`).join("")}</select>
  <label>اللجنة</label><select id="ac">${COM4.map(c=>`<option ${c===(S.fc||"PR")?"selected":""}>${c}</option>`).join("")}</select>
  <div id="abw" style="display:${S.fr==="Board"?"block":"none"}"><label>مسؤول في لجنة إيه؟ (دوس على واحدة أو أكتر)</label>${chipsHtml(S.fb||[],"abcs")}</div>`:""}
  <label>البريد الإلكتروني</label><input id="ae" type="email" autocomplete="email" dir="ltr" value="${esc(S.em)}">
  <label>كلمة المرور</label><input id="ap" type="password" autocomplete="${su?"new-password":"current-password"}" dir="ltr" onkeydown="if(event.key==='Enter')doAuth(${su})">
  <p class="err">${esc(S.msg)}</p>
  <button style="width:100%;padding:12px" onclick="doAuth(${su})">${su?"إرسال طلب التسجيل":"دخول"}</button>
  ${su?'<p class="mu" style="margin:10px 0 0">الحساب بيتفعّل بعد موافقة الإدارة.</p>':'<p style="text-align:center;margin:14px 0 0"><a href="#" class="lnk" onclick="resetPw();return false">نسيت كلمة المرور؟</a></p>'}
  </div><p class="mu" style="text-align:center;margin:0 0 6px">تحتاج مساعدة؟ تواصل مع رئيس لجنتك أو مع الإدارة.</p><p class="mu" style="text-align:center">© YLY Dakahlia</p></div></div>`;
}
async function resizeImg(f,n,q){const bm=await createImageBitmap(f),k=Math.min(1,n/Math.max(bm.width,bm.height)),w=Math.round(bm.width*k),h=Math.round(bm.height*k),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.imageSmoothingQuality="high";x.drawImage(bm,0,0,w,h);return new Promise(r=>c.toBlob(r,"image/jpeg",q||0.97))}
const thumb=u=>u?u.replace(/\.jpg(\?|$)/,"_t.jpg$1"):u;
const imgT=(u,cls,st)=>u?`<img ${cls?`class="${cls}"`:""} ${st?`style="${st}"`:""} src="${esc(thumb(u))}" onerror="this.onerror=null;this.src='${esc(u)}'" loading="lazy" decoding="async" alt="">`:"";
/* ---------- محرر الصور: قص / لف (90° + زاوية حرة) / قلب قبل الرفع (بيرجّع File معدّل، أو null لو اتلغى) ---------- */
function imgEdit(file,opt){
  opt=opt||{};
  return new Promise(async res=>{
    let bm;try{bm=await createImageBitmap(file)}catch(e){res(file);return}
    const MAXS=4096,k0=Math.min(1,MAXS/Math.max(bm.width,bm.height)),PAD=14,MIN=24;
    const mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
    let base=mk(Math.max(1,Math.round(bm.width*k0)),Math.max(1,Math.round(bm.height*k0)));
    {const x=base.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(bm,0,0,base.width,base.height)}
    const orig=mk(base.width,base.height);orig.getContext("2d").drawImage(base,0,0);
    let crop={x:0,y:0,w:base.width,h:base.height},asp=0,ang=0,dirty=false,sc=1,FW=1,FH=1,cssW=0,cssH=0,ox=PAD,oy=PAD,small=null,dispC=null,drag=null;
    const ov=document.createElement("div");ov.className="ov";ov.style.zIndex=60;ov.id="imged";
    const ASP=[["حر",0],["1:1",1],["4:5",.8],["3:4",.75],["16:9",16/9]];
    ov.innerHTML=`<div class="card" style="max-width:540px"><b>✂️ ${opt.title||"تعديل الصورة قبل الرفع"}</b><p class="mu" style="margin:4px 0 8px;font-size:13px">اسحب الإطار أو أطرافه عشان تقص. تقدر تلف الصورة بأي زاوية أو تقلبها.</p>
    <div style="display:flex;justify-content:center"><canvas id="iec" style="touch-action:none;max-width:100%;border-radius:12px"></canvas></div>
    <div class="row" style="gap:8px;margin:10px 0 6px;flex-wrap:nowrap"><span class="mu" style="white-space:nowrap;font-size:13px">ميل الصورة <b id="iev" style="display:inline-block;min-width:44px;direction:ltr">0°</b></span><input type="range" id="ier" min="-45" max="45" step="0.5" value="0" style="flex:1;min-width:100px;direction:ltr;margin:0"><button type="button" class="g" data-a="a0" style="padding:5px 11px;font-size:12px">0°</button></div>
    <div class="row" style="gap:6px;margin:6px 0 4px;justify-content:center"><button type="button" class="g" data-a="rl" title="لف 90° شمال">↺ 90°</button><button type="button" class="g" data-a="rr" title="لف 90° يمين">↻ 90°</button><button type="button" class="g" data-a="fh">⇋ قلب أفقي</button><button type="button" class="g" data-a="fv">⇅ قلب رأسي</button><button type="button" class="g" data-a="rs">إعادة ضبط</button></div>
    <div class="row" id="iea" style="gap:6px;margin:4px 0 10px;justify-content:center"><span class="mu">النسبة:</span>${ASP.map(([t,v])=>`<button type="button" class="g" data-r="${v}" style="padding:5px 11px;font-size:12px">${t}</button>`).join("")}</div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="g" data-a="cancel">إلغاء</button><button type="button" class="g" data-a="skip">بدون تعديل</button><button type="button" data-a="ok">✔ تأكيد</button></div></div>`;
    document.body.appendChild(ov);
    const cv=ov.querySelector("#iec"),cx=cv.getContext("2d"),rg=ov.querySelector("#ier"),rv=ov.querySelector("#iev");
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const rad=()=>ang*Math.PI/180,BW=()=>base.width*Math.abs(Math.cos(rad()))+base.height*Math.abs(Math.sin(rad())),BH=()=>base.width*Math.abs(Math.sin(rad()))+base.height*Math.abs(Math.cos(rad()));
    const full=()=>crop.x<1&&crop.y<1&&crop.w>BW()-2&&crop.h>BH()-2;
    const showAng=()=>{rg.value=ang;rv.textContent=(ang>0?"+":"")+(Math.round(ang*10)/10)+"°"};
    function autoFit(){ /* أكبر مستطيل جوه الصورة الملفوفة من غير ركن أبيض */
      const t=Math.abs(rad()),c=Math.cos(t),s=Math.sin(t),W=base.width,H=base.height,rho=asp||(W/H);
      const w=Math.min(W/(c+s/rho),H/(s+c/rho)),h=w/rho;crop={x:(BW()-w)/2,y:(BH()-h)/2,w,h};
    }
    function layoutFrame(){
      const mw=Math.min(window.innerWidth-70,500),mh=Math.max(180,Math.min(window.innerHeight*.45,500)),s0=Math.min(mw/base.width,mh/base.height);
      FW=Math.max(1,Math.round(base.width*s0));FH=Math.max(1,Math.round(base.height*s0));
      cssW=FW+PAD*2;cssH=FH+PAD*2;const dpr=Math.min(window.devicePixelRatio||1,2);
      cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);cv.style.width=cssW+"px";cv.style.height=cssH+"px";cx.setTransform(dpr,0,0,dpr,0,0);
      small=mk(FW,FH);const x=small.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(base,0,0,FW,FH);
      layoutImg();
    }
    function layoutImg(){
      const bw=BW(),bh=BH();sc=Math.min(FW/bw,FH/bh);
      const dw=Math.max(1,Math.round(bw*sc)),dh=Math.max(1,Math.round(bh*sc));ox=PAD+(FW-dw)/2;oy=PAD+(FH-dh)/2;
      dispC=mk(dw,dh);const x=dispC.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,dw,dh);x.imageSmoothingQuality="high";
      x.translate(dw/2,dh/2);x.rotate(rad());x.drawImage(small,-base.width*sc/2,-base.height*sc/2,base.width*sc,base.height*sc);
      draw();
    }
    const HP=()=>{const X=[crop.x,crop.x+crop.w/2,crop.x+crop.w],Y=[crop.y,crop.y+crop.h/2,crop.y+crop.h],n=[["tl",0,0],["tr",2,0],["bl",0,2],["br",2,2],["t",1,0],["b",1,2],["l",0,1],["r",2,1]];return n.map(([k,i,j])=>({k,x:ox+X[i]*sc,y:oy+Y[j]*sc}))};
    function draw(){
      cx.clearRect(0,0,cssW,cssH);
      const dw=dispC.width,dh=dispC.height;cx.drawImage(dispC,ox,oy);
      const l=ox+crop.x*sc,t=oy+crop.y*sc,w=crop.w*sc,h=crop.h*sc;
      cx.fillStyle="rgba(0,0,0,.55)";
      cx.fillRect(ox,oy,dw,t-oy);cx.fillRect(ox,t+h,dw,oy+dh-t-h);cx.fillRect(ox,t,l-ox,h);cx.fillRect(l+w,t,ox+dw-l-w,h);
      cx.strokeStyle="rgba(255,255,255,.35)";cx.lineWidth=1;cx.beginPath();
      for(let i=1;i<3;i++){cx.moveTo(l+w*i/3,t);cx.lineTo(l+w*i/3,t+h);cx.moveTo(l,t+h*i/3);cx.lineTo(l+w,t+h*i/3)}cx.stroke();
      cx.strokeStyle="#fff";cx.lineWidth=2;cx.strokeRect(l,t,w,h);
      cx.fillStyle="#fff";cx.strokeStyle="#5b7cff";HP().forEach(p=>{cx.beginPath();cx.arc(p.x,p.y,7,0,7);cx.fill();cx.stroke()});
      [...ov.querySelectorAll("#iea button")].forEach(b=>{const on=+b.dataset.r===asp;b.style.background=on?"var(--pr)":"";b.style.color=on?"#fff":"";b.style.borderColor=on?"transparent":""});
    }
    function fitAsp(r,hk){ /* بيفرض النسبة على المستطيل r حسب المقبض */
      if(!asp)return r;
      const W=BW(),H=BH();let w=r.rr-r.l,h=r.b-r.t;
      if(hk==="t"||hk==="b"){h=clamp(h,MIN,H);let nw=h*asp;if(nw>W){nw=W;h=nw/asp}const cxm=(r.l+r.rr)/2;r.l=clamp(cxm-nw/2,0,W-nw);r.rr=r.l+nw;if(hk==="t")r.t=r.b-h;else r.b=r.t+h;return r}
      if(hk==="l"||hk==="r"){w=clamp(w,MIN,W);let nh=w/asp;if(nh>H){nh=H;w=nh*asp}const cym=(r.t+r.b)/2;r.t=clamp(cym-nh/2,0,H-nh);r.b=r.t+nh;if(hk==="l")r.l=r.rr-w;else r.rr=r.l+w;return r}
      h=w/asp;
      const maxH=hk.includes("t")?r.b:H-r.t;if(h>maxH){h=maxH;w=h*asp}
      const maxW=hk.includes("l")?r.rr:W-r.l;if(w>maxW){w=maxW;h=w/asp}
      if(hk.includes("l"))r.l=r.rr-w;else r.rr=r.l+w;if(hk.includes("t"))r.t=r.b-h;else r.b=r.t+h;return r;
    }
    const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*(cssW/r.width),y:(e.clientY-r.top)*(cssH/r.height)}};
    cv.addEventListener("pointerdown",e=>{
      const p=pos(e);let hit=null,bd=24;HP().forEach(h=>{const d=Math.hypot(h.x-p.x,h.y-p.y);if(d<bd){bd=d;hit=h.k}});
      const bx=(p.x-ox)/sc,by=(p.y-oy)/sc;
      if(!hit&&bx>=crop.x&&bx<=crop.x+crop.w&&by>=crop.y&&by<=crop.y+crop.h)hit="move";
      if(!hit)return;
      drag={k:hit,sx:p.x,sy:p.y,c:{...crop}};cv.setPointerCapture(e.pointerId);e.preventDefault();
    });
    cv.addEventListener("pointermove",e=>{
      if(!drag)return;const p=pos(e),dx=(p.x-drag.sx)/sc,dy=(p.y-drag.sy)/sc,c0=drag.c,W=BW(),H=BH();
      if(drag.k==="move"){crop.x=clamp(c0.x+dx,0,W-c0.w);crop.y=clamp(c0.y+dy,0,H-c0.h)}
      else{
        const k=drag.k;let r={l:c0.x,t:c0.y,rr:c0.x+c0.w,b:c0.y+c0.h};
        if(k.includes("l"))r.l=clamp(c0.x+dx,0,r.rr-MIN);if(k.includes("r"))r.rr=clamp(c0.x+c0.w+dx,r.l+MIN,W);
        if(k.includes("t"))r.t=clamp(c0.y+dy,0,r.b-MIN);if(k.includes("b"))r.b=clamp(c0.y+c0.h+dy,r.t+MIN,H);
        r=fitAsp(r,k);crop={x:r.l,y:r.t,w:r.rr-r.l,h:r.b-r.t};
      }
      draw();
    });
    const up=()=>{if(drag){drag=null;dirty=dirty||!full()}};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
    function setAsp(v){asp=v;if(v){const cxm=crop.x+crop.w/2,cym=crop.y+crop.h/2;let w=crop.w,h=w/v;if(h>crop.h){h=crop.h;w=h*v}crop={x:clamp(cxm-w/2,0,BW()-w),y:clamp(cym-h/2,0,BH()-h),w,h};dirty=true}draw()}
    function xf(kind){
      const W=base.width,H=base.height,c=crop;let nb,nc=null;
      if(kind==="rr"||kind==="rl"){nb=mk(H,W);const x=nb.getContext("2d");
        if(kind==="rr"){x.translate(H,0);x.rotate(Math.PI/2);nc={x:H-c.y-c.h,y:c.x,w:c.h,h:c.w}}else{x.translate(0,W);x.rotate(-Math.PI/2);nc={x:c.y,y:W-c.x-c.w,w:c.h,h:c.w}}
        x.drawImage(base,0,0)}
      else{nb=mk(W,H);const x=nb.getContext("2d");if(kind==="fh"){x.translate(W,0);x.scale(-1,1);nc={x:W-c.x-c.w,y:c.y,w:c.w,h:c.h}}else{x.translate(0,H);x.scale(1,-1);nc={x:c.x,y:H-c.y-c.h,w:c.w,h:c.h}}x.drawImage(base,0,0);ang=-ang}
      const had=ang!==0;base=nb;dirty=true;showAng();
      if(had)autoFit();else{crop=nc;if(asp){let r={l:crop.x,t:crop.y,rr:crop.x+crop.w,b:crop.y+crop.h};r=fitAsp(r,"br");crop={x:r.l,y:r.t,w:r.rr-r.l,h:r.b-r.t}}}
      layoutFrame();
    }
    function close(v){window.removeEventListener("resize",layoutFrame);ov.remove();res(v)}
    async function ok(){
      if(!dirty&&ang===0&&full()){close(file);return}
      const k=Math.min(1,MAXS/Math.max(crop.w,crop.h)),w=Math.max(1,Math.round(crop.w*k)),h=Math.max(1,Math.round(crop.h*k)),o=mk(w,h),x=o.getContext("2d");
      x.fillStyle="#fff";x.fillRect(0,0,w,h);x.imageSmoothingQuality="high";x.scale(k,k);
      x.translate(-crop.x,-crop.y);x.translate(BW()/2,BH()/2);x.rotate(rad());x.drawImage(base,-base.width/2,-base.height/2);
      o.toBlob(b=>{if(!b){close(file);return}close(new File([b],((file.name||"photo").replace(/\.\w+$/,"")||"photo")+".jpg",{type:"image/jpeg"}))},"image/jpeg",.97);
    }
    rg.addEventListener("input",()=>{ang=+rg.value;dirty=true;rv.textContent=(ang>0?"+":"")+(Math.round(ang*10)/10)+"°";autoFit();layoutImg()});
    ov.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;
      if(b.dataset.r!==undefined){setAsp(+b.dataset.r);return}
      const a=b.dataset.a;
      if(a==="rl"||a==="rr"||a==="fh"||a==="fv")xf(a);
      else if(a==="a0"){ang=0;showAng();autoFit();layoutImg()}
      else if(a==="rs"){base=mk(orig.width,orig.height);base.getContext("2d").drawImage(orig,0,0);ang=0;asp=0;dirty=false;showAng();crop={x:0,y:0,w:base.width,h:base.height};layoutFrame()}
      else if(a==="cancel")close(null);else if(a==="skip")close(file);else if(a==="ok")ok();
    });
    window.addEventListener("resize",layoutFrame);
    layoutFrame();
  });
}
async function bPick(i){const f0=i.files[0];if(!f0){bFile=null;return}let f=await heicFix(f0).catch(()=>f0);f=await imgEdit(f,{title:"تعديل صورة العضو قبل الرفع"});if(!f){bFile=null;i.value="";return}bFile=f}
async function upAvatar(f){f=await heicFix(f).catch(()=>null);
  if(!f)return;
  f=await imgEdit(f,{title:"تعديل صورتك قبل الرفع"});if(!f)return false;
  {const sm=$("#agm");if(sm)sm.textContent="جاري الرفع…"}
  try{
    const blob=await resizeImg(f,4096,.97),path=session.user.id+".jpg";
    const up=await upXhr("avatars",path,blob,true,"image/jpeg");if(up.error)throw up.error;
    try{const tb=await resizeImg(f,640,.9);await upXhr("avatars",session.user.id+"_t.jpg",tb,true,"image/jpeg")}catch(e){}
    const url=sb.storage.from("avatars").getPublicUrl(path).data.publicUrl+"?v="+Date.now();
    const r=await sb.rpc("set_my_avatar",{u:url});if(r.error)throw r.error;
    await load();render();
  }catch(e){alert("تعذر رفع الصورة: "+(e.message||e)+"\nلو الصورة HEIC (من الآيفون) حوّلها JPG الأول.")}
}

/* ---------- طلبات تعديل بيانات العضو (الاسم / الميلاد / اللجنة / الصورة) ---------- */
const CHG_LBL={name:"الاسم",birth_date:"تاريخ الميلاد",committee:"اللجنة",avatar:"الصورة"};
const chgPend=f=>(D.chg||[]).find(x=>x.field===f&&x.status==="pending");
async function chgLoad(){const r=await sb.from("change_requests").select("*").order("created_at",{ascending:false}).limit(300);D.chg=r.error?[]:(r.data||[])}
function chgOpen(){S.modal={t:"myedit"};render()}
function myEditHtml(){
  const m=me,say=t=>`<div class="mu" style="margin:6px 0">⏳ ${t}</div>`;
  const box=(f,inner)=>{const p=chgPend(f);return`<div class="card" style="margin:8px 0"><b>${CHG_LBL[f]}</b>${p?say("طلبك قيد المراجعة"+(f==="avatar"?"":": "+esc(p.new_value)))+`<button class="g" onclick="chgCancel('${p.id}')">إلغاء الطلب</button>`:inner}</div>`};
  return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card" style="max-width:480px;max-height:88vh;overflow:auto">
  <div class="row" style="justify-content:space-between"><b style="font-size:17px">✏️ تعديل بياناتي</b><button class="g ico" onclick="closeM()">✕</button></div>
  <p class="mu" style="margin:6px 0">أي تعديل بيروح للإدارة الأول، ولما توافق عليه بيتغيّر عندك. هيوصلك إشعار بالنتيجة.</p>
  ${box("name",`<input id="ce-name" value="${esc(m.name||"")}" maxlength="80"><button style="margin-top:8px" onclick="chgSend('name',$('#ce-name').value)">إرسال الطلب</button>`)}
  ${box("birth_date",`<input id="ce-bd" type="date"><button style="margin-top:8px" onclick="chgSend('birth_date',$('#ce-bd').value)">إرسال الطلب</button>`)}
  ${box("committee",`<select id="ce-com">${COM4.filter(c=>c!==m.committee).map(c=>`<option>${esc(c)}</option>`).join("")}</select><button style="margin-top:8px" onclick="chgSend('committee',$('#ce-com').value)">إرسال الطلب</button>`)}
  ${box("avatar",`<div class="row" style="align-items:center">${avatar(m,1)}<label class="btn g" style="margin:0">📸 اختيار صورة جديدة<input type="file" accept="image/*" hidden onchange="chgPhoto(this.files[0]);this.value=''"></label></div>`)}
  <p class="err" id="ce-m"></p></div></div>`}
async function chgSend(f,v){
  const e=$("#ce-m");if(e)e.textContent="";v=String(v||"").trim();
  if(!v){if(e)e.textContent="اكتب القيمة الجديدة الأول";return}
  const r=await sb.rpc("request_change",{p_field:f,p_value:v});
  if(r.error){if(e)e.textContent=r.error.message;return}
  await chgLoad();render()}
async function chgCancel(id){const r=await sb.rpc("cancel_change",{p_id:id});if(r.error)return alert(r.error.message);await chgLoad();render()}
async function chgPhoto(f){
  const e=$("#ce-m"),say=t=>{const x=$("#ce-m");if(x)x.textContent=t};if(!f)return;say("");
  f=await heicFix(f).catch(()=>null);if(!f)return say("مقدرتش أقرا الصورة. لو من الآيفون حوّلها JPG.");
  f=await imgEdit(f,{title:"تعديل صورتك قبل الإرسال"});if(!f)return;
  say("جاري الرفع…");
  try{const id=session.user.id,tag="_p"+Date.now();
    const blob=await resizeImg(f,4096,.97),up=await upXhr("avatars",id+tag+".jpg",blob,false,"image/jpeg");if(up.error)throw up.error;
    try{const tb=await resizeImg(f,640,.9);await upXhr("avatars",id+tag+"_t.jpg",tb,false,"image/jpeg")}catch(x){}
    const url=sb.storage.from("avatars").getPublicUrl(id+tag+".jpg").data.publicUrl;
    const r=await sb.rpc("request_change",{p_field:"avatar",p_value:url});if(r.error)throw r.error;
    await chgLoad();render()
  }catch(x){say("تعذر إرسال الصورة: "+(x.message||x))}}
/* كروت الأدمن في تبويب الطلبات */
function chgReqHtml(){
  const P=(D.chg||[]).filter(x=>x.status==="pending"),H=(D.chg||[]).filter(x=>x.status!=="pending").slice(0,10);
  const mem=id=>D.members.find(m=>m.id===id)||{name:"؟",committee:""};
  const val=(x,v)=>x.field==="avatar"?(v?`<img src="${esc(thumb(v))}" onerror="this.onerror=null;this.src='${esc(v)}'" style="width:64px;height:64px;border-radius:16px;object-fit:cover" alt="">`:'<span class="mu">بدون صورة</span>'):`<b>${esc(v||"غير مسجّل")}</b>`;
  const card=x=>{const m=mem(x.member_id);return`<div class="card" style="border-color:var(--warn)"><div class="row">${avatar(m)}<div style="flex:1"><b>${esc(nm(m.name))}</b> <span class="mu">· ${esc(m.committee||"")} · ${ntAgo(x.created_at)}</span><div style="margin-top:4px">عايز يغيّر <b>${CHG_LBL[x.field]}</b></div></div></div>
    <div class="row" style="margin:8px 0;align-items:center;gap:10px">${val(x,x.old_value)}<span style="font-size:20px">←</span>${val(x,x.new_value)}</div>
    ${x.field==="committee"?'<p class="mu" style="font-size:12px;margin:0 0 8px">تنبيه: تغيير اللجنة بيخلّي درجات العضو تتحسب بأوزان لجنته الجديدة في كل الشهور.</p>':""}
    <div class="row"><button onclick="chgDecide('${x.id}',true)">✅ موافقة</button><button class="d" onclick="chgDecide('${x.id}',false)">❌ رفض</button></div></div>`};
  return`<div class="card"><b>✏️ طلبات تعديل البيانات</b><p class="mu" style="margin:4px 0 0">الأعضاء بيطلبوا تعديل الاسم أو تاريخ الميلاد أو اللجنة أو الصورة. التعديل ما بيتطبّقش غير لما توافق.</p></div>`
   +(P.map(card).join("")||'<div class="card"><p class="mu" style="margin:0">لا توجد طلبات تعديل معلّقة.</p></div>')
   +(H.length?`<div class="card"><b>آخر القرارات</b>${H.map(x=>`<div class="lb"><span style="flex:1">${esc(nm(mem(x.member_id).name))} · ${CHG_LBL[x.field]}</span><span class="pill ${x.status==="approved"?"ok":"st"}">${x.status==="approved"?"اتقبل":"اترفض"}</span></div>`).join("")}</div>`:"")}
async function chgDecide(id,ok){
  let note=null;
  if(ok){if(!confirm("تأكيد الموافقة؟ التعديل هيتطبّق فوراً."))return}
  else{note=prompt("سبب الرفض (اختياري، هيظهر للعضو):");if(note===null)return}
  const r=await sb.rpc("decide_change",{p_id:id,p_approve:ok,p_note:note||null});
  if(r.error)return alert(r.error.message);
  await load();render()}

/* ---------- حضور الأونلاين (سيشن / اجتماع): كود متغيّر + استيراد تقرير Zoom / Meet / Teams ---------- */
let CKT=null;
let CK_SIG="";
const ckSig=L=>JSON.stringify((L||[]).map(c=>[c.event_id,c.present,c.until]));
async function ckLoad(){if(!me){D.ck=[];return}const r=await sb.rpc("open_checkins");D.ck=r.error?[]:(r.data||[]);CK_SIG=ckSig(D.ck)}
/* فحص خفيف كل 10 ثواني: لما المسؤول يفتح/يقفل الحضور الكارت يظهر/يختفي عند العضو من غير ما الموقع يحمّل كل حاجة */
async function ckPoll(){
  if(document.hidden||!me||!loaded)return;
  const r=await sb.rpc("open_checkins");if(r.error)return;
  const L=r.data||[],sg=ckSig(L);if(sg===CK_SIG)return;
  CK_SIG=sg;D.ck=L;
  if(S.modal||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||""))return;
  render()}
setInterval(ckPoll,10000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)ckPoll()});
const ckLeft=u=>{const m=Math.max(0,Math.round((new Date(u)-Date.now())/6e4));return m<1?"أقل من دقيقة":"بعد "+m+" دقيقة"};
/* كارت العضو: "الحضور مفتوح" + خانة الكود */
function ckMemberCard(){
  const L=D.ck||[];if(!L.length)return"";
  return L.map(c=>`<div class="card" style="border-color:var(--ok)"><div class="row" style="align-items:center;flex-wrap:nowrap"><span style="font-size:26px">🟢</span><div style="flex:1;min-width:0"><b>الحضور مفتوح: ${esc(c.title)}</b><div class="mu" style="font-size:12px">${esc(KN[c.kind]||c.kind)} · ${fmtD(c.d)} · بيقفل ${ckLeft(c.until)}</div></div></div>
  ${c.present?'<div style="margin-top:8px;color:var(--ok)"><b>✅ حضورك متسجّل</b></div>':`<div class="row" style="margin-top:8px;gap:8px"><input id="ck_${c.event_id}" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="كود الحضور" style="max-width:150px;font-size:20px;text-align:center;letter-spacing:4px" onkeydown="if(event.key==='Enter')ckSend('${c.event_id}')"><button onclick="ckSend('${c.event_id}')">✋ حضّرني</button></div><p class="err" id="ckm_${c.event_id}"></p>`}</div>`).join("")}
async function ckSend(eid){
  const i=$("#ck_"+eid),m=$("#ckm_"+eid),code=(i&&i.value||"").replace(/\D/g,"");
  if(code.length!==4){if(m)m.textContent="اكتب الكود (4 أرقام)";return}
  const r=await sb.rpc("online_checkin",{p_event:eid,p_code:code});
  if(r.error){if(m)m.textContent=r.error.message;return}
  const d=r.data||{};
  if(!d.ok){const msg={code:"الكود غلط أو اتغيّر (بيتغيّر كل دقيقة)، اكتب الكود اللي على الشاشة دلوقتي",closed:"الحضور اتقفل",notyours:"الحدث ده مش بتاع لجنتك",throttle:"حاولت كتير، استنى كام دقيقة وجرّب"}[d.error]||"تعذر التسجيل";
    if(m)m.textContent=msg;if(d.error==="closed"){await ckLoad();render()}return}
  toast(d.result==="already"?"حضورك متسجّل من قبل ✓":"اتسجّل حضورك ✓","ok");await load();render()}
/* شاشة المسؤول: الكود الكبير */
async function ckHostOpen(eid){S.modal={t:"ckhost",eid};S.ckh={};render();await ckFetch();render();if(S.ckh.open)ckStartTimer()}
function ckHostClose(){S.modal=null;clearInterval(CKT);CKT=null;render();loadEv().then(()=>render()).catch(()=>{})}
async function ckFetch(){
  const t=S.modal;if(!t||t.t!=="ckhost")return;
  const r=await sb.rpc("checkin_status",{p_event:t.eid}),was=!!(S.ckh&&S.ckh.open);
  if(r.error){S.ckh=Object.assign(S.ckh||{},{err:r.error.message});return}
  const d=r.data||{};S.ckh=Object.assign(S.ckh||{},{open:!!d.open,code:d.code,present:d.present||0,total:d.total||0,err:"",endsAt:Date.now()+(d.secs_left||0)*1000});
  if(was&&!S.ckh.open)render();else ckPaint()}
function ckPaint(){const h=S.ckh||{},a=$("#ckcode"),b=$("#ckleft"),c=$("#ckcnt");
  if(a&&h.code)a.textContent=h.code;if(c)c.textContent="حضّر "+(h.present||0)+" من "+(h.total||0);
  if(b)b.textContent="بيتغيّر بعد "+Math.max(0,Math.ceil(((h.endsAt||0)-Date.now())/1000))+" ثانية"}
function ckStartTimer(){clearInterval(CKT);let n=0;
  CKT=setInterval(()=>{if(!S.modal||S.modal.t!=="ckhost"||!S.ckh||!S.ckh.open){clearInterval(CKT);CKT=null;return}
    n++;ckPaint();if(Math.ceil(((S.ckh.endsAt||0)-Date.now())/1000)<=0||n%8===0)ckFetch()},1000)}
async function ckOpen(){const t=S.modal,m=+($("#ckmin")||{}).value||60;
  const r=await sb.rpc("checkin_open",{p_event:t.eid,p_minutes:m});
  if(r.error){S.ckh=Object.assign(S.ckh||{},{err:r.error.message});render();return}
  await ckFetch();render();ckStartTimer()}
async function ckClose(){
  if(!confirm("تقفل الحضور؟ الأعضاء مش هيقدروا يحضّروا نفسهم بعد كده."))return;
  const r=await sb.rpc("checkin_close",{p_event:S.modal.eid});
  if(r.error){S.ckh=Object.assign(S.ckh||{},{err:r.error.message});render();return}
  S.ckh=Object.assign(S.ckh||{},{open:false});clearInterval(CKT);CKT=null;render()}
function ckCopy(){const e=D.ev.find(x=>x.id===(S.modal||{}).eid),h=S.ckh||{};
  const t="🟢 حضور "+(e?e.title:"")+"\nادخل الموقع ← صفحتك ← اكتب كود الحضور: "+(h.code||"")+"\n(الكود بيتغيّر كل دقيقة)";
  try{navigator.clipboard.writeText(t);toast("اتنسخت الرسالة ✓","ok")}catch(x){prompt("انسخ الرسالة:",t)}}
function ckHostHtml(){
  const t=S.modal,e=D.ev.find(x=>x.id===t.eid),h=S.ckh||{};
  return`<div class="ov" onclick="if(event.target===this)ckHostClose()"><div class="card" style="text-align:center;max-width:460px"><div class="row" style="justify-content:space-between"><b style="font-size:17px">🟢 حضور أونلاين</b><button class="g ico" onclick="ckHostClose()">✕</button></div>
  <div class="mu">${esc(e?e.title:"")}</div>
  ${h.open?`<div class="mu" style="margin-top:12px">كود الحضور الحالي</div><div id="ckcode" style="font-size:64px;font-weight:800;letter-spacing:10px;margin:6px 0;direction:ltr">${esc(h.code||"····")}</div><div class="mu" id="ckleft"></div>
   <div class="row" style="justify-content:center;margin:12px 0"><span class="pill up" id="ckcnt">حضّر ${h.present||0} من ${h.total||0}</span></div>
   <p class="mu" style="font-size:13px;margin:0 0 10px">قول الكود في الميتنج أو حطه في الشات. العضو يفتح الموقع ← صفحته ← يكتب الكود ويدوس "حضّرني". الكود بيشتغل في نفس الدقيقة بس، فمينفعش يتبعت للي مش حاضر.</p>
   <div class="row" style="justify-content:center"><button class="g" onclick="ckCopy()">📋 انسخ رسالة للجروب</button><button class="d" onclick="ckClose()">إغلاق الحضور</button></div>`
  :`<p class="mu" style="margin:12px 0">افتح الحضور لمدة محدّدة وهيظهر للأعضاء في صفحتهم أول ما يفتحوا الموقع.</p><label>مدة فتح الحضور</label><select id="ckmin"><option value="30">30 دقيقة</option><option value="60" selected>ساعة</option><option value="90">ساعة ونص</option><option value="120">ساعتين</option><option value="180">3 ساعات</option></select><button style="margin-top:10px;width:100%" onclick="ckOpen()">🟢 فتح الحضور</button>`}
  ${h.err?`<p class="err">${esc(h.err)}</p>`:""}</div></div>`}

/* ---------- استيراد تقرير الحضور (Zoom / Meet / Teams / قايمة أسماء) ---------- */
const rpMapGet=()=>{try{return JSON.parse(localStorage.getItem("rpMap")||"{}")}catch(e){return{}}};
const rpMapSet=(k,id)=>{try{const m=rpMapGet();m[k]=id;localStorage.setItem("rpMap",JSON.stringify(m))}catch(e){}};
function rpDec(buf){const u=new Uint8Array(buf);if(u[0]===0xFF&&u[1]===0xFE)return new TextDecoder("utf-16le").decode(buf);if(u[0]===0xFE&&u[1]===0xFF)return new TextDecoder("utf-16be").decode(buf);return new TextDecoder("utf-8").decode(buf)}
function rpRows(txt){
  txt=String(txt).replace(/^\uFEFF/,"");
  const lines=txt.split(/\r?\n/).filter(l=>l.trim()),head=lines.slice(0,30),cnt=d=>head.reduce((a,l)=>a+l.split(d).length-1,0),tab=cnt("\t"),com=cnt(","),sem=cnt(";");
  if(tab>0&&tab>=com&&tab>=sem)return lines.map(l=>l.split("\t").map(x=>x.trim().replace(/^"(.*)"$/,"$1")));
  return csvParse(txt)}
const RP_NAME=/^(?:\d+\.\s*)?(?:name(?: \(original name\))?|full ?name|display ?name|user ?name|participants?|attendee|الاسم(?: الكامل)?|اسم(?: المشارك| الحاضر)?|المشارك|المشاركين)$/i,RP_WEAK=/^(?:\d+\.\s*)?(?:participants?|attendee|المشارك|المشاركين)$/i;
function rpHeader(rows){
  for(const weak of[false,true])for(let i=0;i<rows.length;i++){const r=rows[i].map(c=>String(c==null?"":c).trim().toLowerCase());
    if(r.filter(Boolean).length<2)continue;
    const ni=r.findIndex(c=>RP_NAME.test(c)&&(weak||!RP_WEAK.test(c))),fi=weak?-1:r.findIndex(c=>/^(first ?name|الاسم الأول)$/.test(c));
    if(ni>=0||fi>=0)return{i,r,ni,fi,li:r.findIndex(c=>/^(last ?name|اسم العائلة|الاسم الأخير)$/.test(c))}}
  return null}
function rpNum(n,h){h=String(h||"");if(/sec|ثاني/.test(h))return n/60;if(/hour|ساع/.test(h))return n*60;if(n>0&&n<1&&!/min|دقيق/.test(h))return n*1440;return n}
function rpDur(v,hdr){
  if(v==null||v==="")return null;if(typeof v==="number")return rpNum(v,hdr);
  const s=String(v).trim().toLowerCase();if(!s)return null;
  const t=s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);if(t)return t[3]!=null?(+t[1])*60+(+t[2])+(+t[3])/60:(+t[1])*60+(+t[2]);
  const h=s.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours|س|ساعة|ساعات)(?![a-z])/),mi=s.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes|د|دقيقة|دقائق)(?![a-z])/),se=s.match(/(\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds|ث|ثانية|ثواني)(?![a-z])/);
  if(h||mi||se)return(h?+h[1]*60:0)+(mi?+mi[1]:0)+(se?+se[1]/60:0);
  if(/^\d+(\.\d+)?$/.test(s))return rpNum(+s,hdr);return null}
function rpNames(raw){
  let s=String(raw==null?"":raw).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,"").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,"").trim();
  s=s.replace(/\s*[-–|]\s*(?:iphone|ipad|android|mobile|phone|zoom|guest)\b.*$/i,"");
  const bad=/^(host|co-?host|guest|you|me|organizer|presenter|unverified|iphone|ipad|android|mobile|phone|zoom|مضيف|انت|أنت)$/i,v=[],m=s.match(/^(.*?)\s*\((.+?)\)\s*$/);
  if(m){const a=m[1].trim(),b=m[2].trim();if(a&&!bad.test(a))v.push(a);if(b&&!bad.test(b))v.push(b)}else if(s&&!bad.test(s))v.push(s);
  return v.map(x=>x.replace(/\s+/g," ").trim()).filter(x=>flX(x).length>=2)}
function rpParse(rows){
  const H=rpHeader(rows),out=new Map();let fmt="قايمة أسماء";
  const add=(vars,email,mins)=>{if(!vars.length)return;const k=flX(vars[0]);if(!k)return;let o=out.get(k);if(!o){o={name:vars[0],variants:[],email:"",mins:null};out.set(k,o)}
    vars.forEach(v=>{if(!o.variants.includes(v))o.variants.push(v)});if(!o.email&&email)o.email=email;if(mins!=null)o.mins=(o.mins||0)+mins};
  if(H){const r=H.r,col=re=>r.findIndex(c=>re.test(c)),di=col(/duration|in-meeting|المدة|مدة|دقائق|minutes/),ji=col(/join|joined|دخول|انضم/),li=col(/leav|exit|left|خروج|غادر/),ei=col(/e-?mail|البريد|upn/),j=r.join("|");
    fmt=/user email|guest/.test(j)?"Zoom":/in-meeting duration|first join/.test(j)?"Teams":(H.fi>=0||/time joined/.test(j))?"Meet":"تقرير";
    for(let i=H.i+1;i<rows.length;i++){const x=rows[i],ne=x.filter(c=>String(c).trim()!=="");
      if(ne.length===1&&/^\d+\.\s*\D/.test(String(ne[0]).trim()))break;
      const raw=H.ni>=0?x[H.ni]:[x[H.fi],H.li>=0?x[H.li]:""].filter(Boolean).join(" "),nv=rpNames(raw);if(!nv.length)continue;
      let mins=di>=0?rpDur(x[di],r[di]):null;
      if(mins==null&&ji>=0&&li>=0){const a=Date.parse(x[ji]),b=Date.parse(x[li]);if(!isNaN(a)&&!isNaN(b)&&b>=a)mins=(b-a)/6e4}
      add(nv,ei>=0?String(x[ei]||"").trim():"",mins)}}
  else rows.forEach(x=>{const c=x.map(z=>String(z==null?"":z).trim()).filter(Boolean);if(!c.length)return;let nc=c[0],mins=null;
    const mt=nc.match(/^(.*[^\d\s])\s+(\d+(?:[.:]\d+){0,2}\s*(?:min|mins|minutes|m|hr|hrs|h|د|دقيقة|دقائق|س|ساعة|ساعات)?)\s*$/i);
    if(mt){const d=rpDur(mt[2],"");if(d!=null){nc=mt[1];mins=d}}
    for(let j=1;j<c.length&&mins==null;j++)mins=rpDur(c[j],"");add(rpNames(nc),"",mins)});
  const people=[...out.values()];return{people,hasDur:people.some(p=>p.mins!=null),fmt}}
function rpFuzzy(n,pool){const k=flTwo(n);if(k.length<5)return[];const t=Math.max(1,Math.floor(k.length*.2));return pool.map(x=>({x,d:flLev(k,flTwo(x.name))})).filter(o=>o.d<=t).sort((a,b)=>a.d-b.d).slice(0,5).map(o=>o.x)}
function rpMatch(people,e){
  const pool=evMems(e),ids=new Set(pool.map(m=>m.id)),map=rpMapGet(),byMail=new Map(pool.filter(m=>m.email).map(m=>[String(m.email).toLowerCase(),m])),ok=[],amb=[],un=[];
  const uniq=a=>a.filter((x,i)=>a.findIndex(y=>y.id===x.id)===i);
  people.forEach(p=>{
    const al=map[flX(p.name)];if(al&&ids.has(al)){ok.push({p,mem:al,how:"محفوظ"});return}
    const em=p.email&&byMail.get(p.email.toLowerCase());if(em){ok.push({p,mem:em.id,how:"إيميل"});return}
    let h=uniq([].concat(...p.variants.map(v=>flFind(v).filter(x=>ids.has(x.id)))));
    if(h.length===1){ok.push({p,mem:h[0].id,how:"اسم"});return}
    if(h.length>1){amb.push({p,cands:h.map(x=>x.id),pick:""});return}
    let c=uniq([].concat(...p.variants.map(v=>rpFuzzy(v,pool))));
    if(!c.length&&p.variants.every(v=>flKey(v).split(/\s+/).length===1)){const t=flX(p.variants[0]);c=pool.filter(x=>flX(flKey(x.name).split(/\s+/)[0])===t).slice(0,8)}
    if(c.length){amb.push({p,cands:c.map(x=>x.id),pick:"",fuzzy:1});return}
    un.push({p,pick:"",out:p.variants.some(v=>flFind(v).length>0)})});
  return{ok,amb,un}}
function rpFinal(R){
  const M=new Map(),add=(id,p)=>{const o=M.get(id)||{mins:0,has:false,names:[]};if(p.mins!=null){o.mins+=p.mins;o.has=true}o.names.push(p.name);M.set(id,o)};
  R.res.ok.forEach(x=>add(x.mem,x.p));R.res.amb.forEach(a=>{if(a.pick)add(a.pick,a.p)});R.res.un.forEach(u=>{if(u.pick)add(u.pick,u.p)});return M}
const rpThr=R=>{if(!R.hasDur||R.thr==="any")return 0;return Math.round((+R.thr||50)/100*(R.max||0)*10)/10};
/* بيحسب هيتعمل إيه لكل عضو: present / absent / null (سيبه زي ما هو) */
function rpPlan(R,e){
  const F=rpFinal(R),thr=rpThr(R),AM=evAM(),pool=evMems(e),rows=[],sum={pass:0,low:0,already:0,keepEx:0,abs:0};
  F.forEach((o,id)=>{const cur=(AM[e.id+"|"+id]||{}).status,pass=!o.has||o.mins>=thr;
    if(pass){if(cur==="present")sum.already++;else if(cur==="ex_ok"||cur==="ex_no")sum.keepEx++;else{sum.pass++;rows.push({id,st:"present"})}}
    else{sum.low++;if(R.absent&&!cur){sum.abs++;rows.push({id,st:"absent"})}}});
  if(R.absent)pool.forEach(m=>{if(F.has(m.id))return;if(AM[e.id+"|"+m.id])return;sum.abs++;rows.push({id:m.id,st:"absent"})});
  return{F,thr,rows,sum}}
function rpOpen(eid){S.rp={eid,res:null,thr:"50",absent:false};S.modal={t:"rpimp"};render()}
function rpLoad(rows){
  const R=S.rp,e=D.ev.find(x=>x.id===R.eid),P=rpParse(rows);
  if(!P.people.length){R.err="مفيش أسماء في الملف أو الشكل مش مفهوم";R.res=null;render();return}
  R.err="";R.fmt=P.fmt;R.hasDur=P.hasDur;R.max=Math.max(0,...P.people.map(p=>p.mins||0));R.total=P.people.length;R.res=rpMatch(P.people,e);render()}
async function rpFile(file){
  if(!file||!S.rp)return;const R=S.rp;R.err="";
  try{let rows;
    if(/\.xlsx$/i.test(file.name)){const sh=await xlsxSheets(await file.arrayBuffer());rows=(sh.find(s=>s.rows&&s.rows.length)||{rows:[]}).rows}
    else rows=rpRows(rpDec(await file.arrayBuffer()));
    rpLoad(rows)}catch(x){R.err="مقدرتش أقرا الملف";render()}}
function rpPaste(){const t=($("#rptxt")||{}).value||"";if(!t.trim()||!S.rp)return;rpLoad(rpRows(t))}
function rpPick(kind,i,v){const R=S.rp,a=R&&R.res&&(kind==="a"?R.res.amb:R.res.un)[i];if(!a)return;a.pick=v;render()}
async function rpGo(){
  const R=S.rp,e=R&&D.ev.find(x=>x.id===R.eid);if(!e||R.busy)return;
  const pl=rpPlan(R,e);if(!pl.rows.length)return;R.busy=true;R.err="";render();
  try{
    const now=new Date().toISOString(),rows=pl.rows.map(x=>({event_id:e.id,member_id:x.id,status:x.st,q:null,l:null,by_member:me.id,updated_at:now}));
    const old=new Map(D.att.filter(a=>a.event_id===e.id).map(a=>[a.member_id,a]));
    rows.forEach(r=>{const o=old.get(r.member_id);if(o){r.q=o.q;r.l=o.l}});
    for(let i=0;i<rows.length;i+=100){const r=await sb.from("attendance").upsert(rows.slice(i,i+100),{onConflict:"event_id,member_id"});if(r.error)throw r.error}
    D.att=D.att.filter(a=>!(a.event_id===e.id&&rows.some(r=>r.member_id===a.member_id))).concat(rows);
    R.res.amb.forEach(a=>{if(a.pick)rpMapSet(flX(a.p.name),a.pick)});R.res.un.forEach(u=>{if(u.pick)rpMapSet(flX(u.p.name),u.pick)});
    rows.forEach(r=>evSyncSoon(r.member_id,evMo(e.d)));
    R.busy=false;R.done={present:pl.sum.pass,absent:pl.sum.abs};render();toast("اتسجّل الحضور ✓","ok")
  }catch(x){R.busy=false;R.err=x.message||String(x);render()}}
function rpImpHtml(){
  const R=S.rp||{},e=D.ev.find(x=>x.id===R.eid);if(!e)return"";
  const pool=evMems(e),nOf=id=>{const x=D.members.find(z=>z.id===id)||{};return nm2(x.name||"?")+" · "+(x.committee||"")};
  const sorted=[...pool].sort((a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar")),opts=(sel)=>sorted.map(x=>`<option value="${x.id}" ${sel===x.id?"selected":""}>${esc(nm2(x.name))} · ${esc(x.committee||"")}</option>`).join("");
  const has=!!R.res,pl=has?rpPlan(R,e):null,open=has?R.res.amb.filter(a=>!a.pick).length:0,mn=m=>Math.round(m)+" د";
  const rowsH=has?[...pl.F.entries()].sort((a,b)=>nOf(a[0]).localeCompare(nOf(b[0]),"ar")).map(([id,o])=>{const pass=!o.has||o.mins>=pl.thr,cur=((evAM())[e.id+"|"+id]||{}).status;
    const tag=!pass?'<span class="pill dn" style="font-size:11px">أقل من الحد</span>':cur==="present"?'<span class="pill st" style="font-size:11px">متسجّل قبل كده</span>':(cur==="ex_ok"||cur==="ex_no")?'<span class="pill st" style="font-size:11px">معتذر (هيفضل)</span>':'<span class="pill up" style="font-size:11px">حضور</span>';
    return`<div class="lb" style="padding:6px 10px"><div style="flex:1;min-width:0">${esc(nOf(id))}<div class="mu" style="font-size:11px">${esc(o.names.slice(0,2).join(" / "))}</div></div>${o.has?`<span class="mu" style="font-size:12px">${mn(o.mins)}</span>`:""}${tag}</div>`}).join(""):"";
  return`<div class="ov"><div class="card" style="max-height:92vh;overflow:auto"><div class="row" style="justify-content:space-between"><b style="font-size:17px">⬆ استيراد تقرير الحضور</b><button class="g ico" onclick="S.modal=null;S.rp=null;render()">✕</button></div>
  <div class="mu" style="margin:4px 0">${esc(e.title)} · ${fmtD(e.d)}</div>
  <p class="mu" style="margin:6px 0;font-size:13px">ارفع تقرير المشاركين من <b>Zoom</b> (Reports ← Usage ← Participants، CSV) أو <b>Google Meet</b> (تقرير الحضور) أو <b>Teams</b> (Download attendance report)، أو الصق قايمة أسماء. بنطابق الأسماء بأعضاء الحدث وبتختار بنفسك لو في تشابه.</p>
  <div class="row"><label class="btn" style="margin:0;color:#fff">📁 اختيار الملف<input type="file" hidden accept=".csv,.xlsx,.txt,.tsv,text/csv" onchange="const i=this;Promise.resolve(rpFile(i.files[0])).finally(()=>{i.value=''})"></label></div>
  <label style="margin-top:8px">أو الصق قايمة الأسماء (اسم في كل سطر، ويفضّل معاه المدة)</label><textarea id="rptxt" rows="3" placeholder="أحمد محمد 45 دقيقة"></textarea><button class="g" style="margin-top:6px" onclick="rpPaste()">تحليل القايمة</button>
  ${R.err?`<p class="err">${esc(R.err)}</p>`:""}
  ${R.done?`<div class="card" style="margin:10px 0;padding:12px"><b>✓ تم</b><div class="mu">اتسجّل حضور ${R.done.present}${R.done.absent?` · غياب ${R.done.absent}`:""}</div></div>`:""}
  ${has?`<div class="row" style="margin:10px 0"><span class="pill st">${esc(R.fmt)} · ${R.total} اسم</span><span class="pill up">هيتسجّل حضور ${pl.sum.pass}</span>${pl.sum.low?`<span class="pill dn">أقل من الحد ${pl.sum.low}</span>`:""}${pl.sum.keepEx?`<span class="pill st">معتذرين هيفضلوا ${pl.sum.keepEx}</span>`:""}${open?`<span class="pill st">محتاج اختيار ${open}</span>`:""}${R.res.un.length?`<span class="pill dn">مش لاقي ${R.res.un.length}</span>`:""}</div>
  ${R.hasDur?`<label style="margin:0 0 6px">أقل مدة تتحسب حضور</label><select onchange="S.rp.thr=this.value;render()">${[["any","أي مدة"],["25","25% من مدة الاجتماع"],["50","50% من مدة الاجتماع"],["75","75% من مدة الاجتماع"]].map(([v,l])=>`<option value="${v}" ${R.thr===v?"selected":""}>${l}</option>`).join("")}</select><div class="mu" style="font-size:12px;margin:4px 0">مدة الاجتماع (أطول مشارك): ${mn(R.max||0)} · الحد: ${mn(pl.thr)}</div>`:'<div class="mu" style="font-size:12px;margin:4px 0">التقرير من غير مدة، فكل اللي فيه هيتسجّل حضور.</div>'}
  <label style="display:flex;gap:6px;align-items:center;color:var(--tx);margin:8px 0"><input type="checkbox" style="width:auto" ${R.absent?"checked":""} onchange="S.rp.absent=this.checked;render()"> سجّل غياب للي مش في التقرير ولسه متسجّلوش (الاعتذارات بتفضل زي ما هي)</label>
  <div style="max-height:30vh;overflow:auto;border:1px solid var(--bd);border-radius:12px;margin-top:8px">${rowsH||'<p class="mu" style="padding:10px;margin:0">مفيش حد متطابق لسه.</p>'}</div>
  ${R.res.amb.length?`<div style="margin-top:10px;max-height:28vh;overflow:auto;border:1px solid var(--warn);border-radius:12px;padding:8px 10px"><b style="font-size:13px">أسماء متشابهة، اختار العضو الصح (اللي مش هتختاره مش هيتسجّل):</b>${R.res.amb.map((a,i)=>`<div style="margin-top:8px"><div style="font-size:13px"><b>${esc(a.p.name)}</b>${a.p.mins!=null?` <span class="mu">${mn(a.p.mins)}</span>`:""}${a.fuzzy?` <span class="pill st" style="font-size:10px">أقرب أسماء</span>`:""}</div><select onchange="rpPick('a',${i},this.value)"><option value="">— اختار —</option>${a.cands.map(id=>`<option value="${id}" ${a.pick===id?"selected":""}>${esc(nOf(id))}</option>`).join("")}</select></div>`).join("")}</div>`:""}
  ${R.res.un.length?`<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--bad)">مش لاقي ${R.res.un.length} اسم (ضيوف أو أسماء مختلفة). اختار العضو لو تعرفه</summary><div style="max-height:26vh;overflow:auto;margin-top:6px">${R.res.un.map((u,i)=>`<div style="margin-top:8px"><div style="font-size:13px">${esc(u.p.name)}${u.p.mins!=null?` <span class="mu">${mn(u.p.mins)}</span>`:""}${u.out?` <span class="pill st" style="font-size:10px">موجود بس مش من أعضاء الحدث</span>`:""}</div><select onchange="rpPick('u',${i},this.value)"><option value="">— تجاهل —</option>${opts(u.pick)}</select></div>`).join("")}</div></details>`:""}
  <p class="mu" style="font-size:12px;margin:8px 0 0">الموقع بيفتكر الأسماء اللي اخترتها هنا وبيطابقها لوحده المرة الجاية.</p>`:""}
  <div class="row" style="margin-top:12px"><button ${has&&pl.rows.length&&!R.busy?"":"disabled"} onclick="rpGo()">${R.busy?"جاري الحفظ…":has?`حفظ (${pl.rows.length})`:"حفظ"}</button><button class="g" onclick="S.modal=null;S.rp=null;render()">${R.done?"إغلاق":"إلغاء"}</button></div></div></div>`}

/* ---------- كروت ولوحات ---------- */
const MSRT=[["name_asc","الاسم ↑"],["name_desc","الاسم ↓"],["score_desc","التقييم ↓"],["score_asc","التقييم ↑"],["committee","اللجنة"],["role","الدور"]];
function mlistItems(){
  const cs=comms(),cf=cs.includes(S.mcf)||S.mcf==="__b"?S.mcf:"all",q=(S.mq||"").trim().toLowerCase(),k=S.msrt||"name_asc";
  let L=cf==="__b"?D.members.filter(m=>m.role==="Board"):(cf==="all"?D.members:D.members.filter(m=>m.committee===cf)).filter(m=>q||m.role!=="Board");
  const lm=latestMonth(),wset=new Set((D.warn||[]).map(w=>w.member_id)),fl=S.mflt||"all";
  if(fl==="warn")L=L.filter(m=>wset.has(m.id));
  if(fl==="need")L=L.filter(m=>m.role!=="Board"&&months(m).length&&(score(m)/maxS(m.committee)<.75||delta(m)<=-5));
  if(fl==="low")L=L.filter(m=>m.role!=="Board"&&lm&&m.rec&&m.rec[lm]&&mscore(m.rec[lm],m.committee)<80);
  if(fl==="noeval")L=L.filter(m=>m.role!=="Board"&&lm&&!(m.rec&&m.rec[lm]));
  if(q)L=L.filter(m=>`${m.name||""} ${m.committee||""} ${m.role||""}`.toLowerCase().includes(q));
  const byN=(a,b)=>nm(a.name).localeCompare(nm(b.name),"ar");
  const cmp={name_asc:byN,name_desc:(a,b)=>byN(b,a),score_desc:(a,b)=>score(b)-score(a),score_asc:(a,b)=>score(a)-score(b),committee:(a,b)=>(a.committee||"").localeCompare(b.committee||"")||byN(a,b),role:(a,b)=>(a.role||"").localeCompare(b.role||"")||byN(a,b)}[k]||byN;
  return [...L].sort(cmp);
}
function mlistHtml(){
  const L=mlistItems();
  if(!L.length)return D.members.length?emptyCard("🔎","مفيش أعضاء بالبحث ده","جرّب تغيّر البحث أو الفلتر","مسح الفلاتر","S.mq='';S.mflt='all';S.mcf='all';render()"):emptyCard("👥","لسه مفيش أعضاء","ضيف أول عضو أو استورد قايمة","➕ عضو جديد","S.modal={t:'mem'};render()");
  if(tview())return mlistTable(L);
  return L.map(m=>{const on=(S.sel||[]).includes(m.id);return `<div data-mid="${m.id}" style="border-radius:16px;${on?"outline:2px solid var(--pr);":""}">${memberRow(m)}</div>`}).join("");
}
let _lpT=null,_lpFired=false,_lpX=0,_lpY=0;
document.documentElement.classList.add("nosel");
document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("[data-mid]");if(!c||!c.closest("#mlist"))return;_lpFired=false;_lpX=e.clientX;_lpY=e.clientY;clearTimeout(_lpT);_lpT=setTimeout(()=>{_lpFired=true;const id=c.dataset.mid,on=!(S.sel||[]).includes(id);selT(id,on);c.style.outline=on?"2px solid var(--pr)":"";if(navigator.vibrate)navigator.vibrate(20)},450)});
document.addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-_lpX,e.clientY-_lpY)>12)clearTimeout(_lpT)});
["pointerup","pointerleave","pointercancel"].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(_lpT)));
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("[data-mid]"))e.preventDefault()});
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("[data-mid]");if(!c||!c.closest("#mlist"))return;if(_lpFired){_lpFired=false;e.preventDefault();e.stopPropagation();return}if((S.sel||[]).length){e.preventDefault();e.stopPropagation();const id=c.dataset.mid,on=!(S.sel||[]).includes(id);selT(id,on);c.style.outline=on?"2px solid var(--pr)":""}},true);
const SEL_CSS=`.nosel,.nosel *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.nosel input,.nosel textarea,.nosel select,.nosel [contenteditable]{-webkit-user-select:text;user-select:text}`;
(()=>{const st=document.createElement("style");st.textContent=SEL_CSS;document.head.appendChild(st)})();
document.addEventListener("selectstart",e=>{if(document.documentElement.classList.contains("nosel")&&!(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]")))e.preventDefault()});
function toggleSel(){if(!isAdm())return;const on=localStorage.getItem("selText")!=="1";localStorage.setItem("selText",on?"1":"0");document.documentElement.classList.toggle("nosel",!on);render()}
function selT(id,on){const cur=(S.sel||[]).filter(x=>x!==id);S.sel=on?[...cur,id]:cur;const bb=document.getElementById("bulkbar");if(bb)bb.innerHTML=bulkHtml()}
function selAll(){S.sel=mlistItems().map(m=>m.id);render()}
function bulkHtml(){
  const n=(S.sel||[]).length;if(!n)return"";
  return `<div class="card" style="position:sticky;top:8px;z-index:5;border-color:var(--pr)"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><b>✔ مختار ${n} عضو</b><div class="row" style="gap:6px"><button class="g" onclick="selAll()">تحديد كل المعروض</button><button class="g" onclick="S.sel=[];render()">إلغاء</button></div></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="bxa"><option value="">— اختار الإجراء —</option><option value="committee">نقل للجنة</option><option value="role">تغيير الدور</option><option value="photo">إزالة الصور</option><option value="copy">نسخ تقييم شهر لشهر</option><option value="warn">إضافة إنذار</option><option value="delete">حذف</option></select><button onclick="bulkRun()">تنفيذ</button></div></div>`;
}
async function bulkRun(){
  const act=($("#bxa")||{}).value,ids=[...(S.sel||[])];
  if(!act){alert("اختار الإجراء الأول");return}
  if(!ids.length){alert("مفيش أعضاء مختارين");return}
  try{
    if(act==="committee"){const c=(prompt("اكتب اللجنة: "+COM4.join(" / "))||"").trim().toUpperCase();if(!COM4.includes(c))return alert("اللجنة مش صح");const r=await sb.from("members").update({committee:c}).in("id",ids);if(r.error)throw r.error}
    else if(act==="role"){const r0=(prompt("اكتب الدور: Member أو Board")||"").trim();const role=r0.toLowerCase()==="board"?"Board":r0.toLowerCase()==="member"?"Member":"";if(!role)return alert("الدور لازم يكون Member أو Board");const r=await sb.from("members").update({role}).in("id",ids);if(r.error)throw r.error}
    else if(act==="photo"){await bulkPhotos(ids)}
    else if(act==="warn"){const reason=(prompt("سبب الإنذار؟")||"").trim();if(!reason)return;const d=today();const r=await sb.from("warnings").insert(ids.map(id=>({member_id:id,d,reason})));if(r.error)throw r.error}
    else if(act==="copy"){const src=(prompt("الشهر اللي هتنسخ منه (مثال: 2026-10)")||"").trim(),tgt=(prompt("الشهر اللي هتنسخ له (مثال: 2026-11)")||"").trim();if(!/^\d{4}-\d{2}$/.test(src)||!/^\d{4}-\d{2}$/.test(tgt))return alert("صيغة الشهر لازم تكون YYYY-MM");const rows=D.members.filter(m=>ids.includes(m.id)&&m.rec&&m.rec[src]).map(m=>({member_id:m.id,month:tgt,data:m.rec[src]}));if(!rows.length)return alert("مفيش تقييم في الشهر ده للأعضاء المختارين");const r=await sb.from("records").upsert(rows,{onConflict:"member_id,month"});if(r.error)throw r.error;toast(`اتنسخ تقييم ${rows.length} عضو ✓`,"ok")}
    else if(act==="delete"){if(!confirm(`حذف ${ids.length} عضو وكل تقييماتهم نهائياً؟`))return;await trashMembers(ids)}
    S.sel=[];toast(act==="delete"?`اتحذف ${ids.length} عضو · تقدر تستعيدهم من 🗑 المحذوفات`:`اتعدّل ${ids.length} عضو ✓`,"ok");await load();render();
  }catch(e){alert("حصلت مشكلة: "+(e.message||e))}
}
async function bulkPhotos(ids){
  const r=await sb.from("members").update({avatar_url:null}).in("id",ids);if(r.error)throw r.error;
  const paths=ids.flatMap(id=>[`m_${id}.jpg`,`m_${id}_t.jpg`]);
  try{await sb.storage.from("avatars").remove(paths)}catch(e){}
}
async function rmPhoto(mid){if(!confirm("إزالة صورة العضو؟"))return;try{await bulkPhotos([mid]);S.modal=null;await load();render();toast("اتشالت الصورة ✓","ok")}catch(e){alert("حصلت مشكلة: "+(e.message||e))}}

let _heicP=null;
function loadHeic(){if(window.heic2any)return Promise.resolve();if(_heicP)return _heicP;_heicP=new Promise((res,rej)=>{const t=document.createElement("script");t.src="https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";t.onload=()=>res();t.onerror=()=>{_heicP=null;rej(new Error("تعذر تحميل مكتبة تحويل الصور"))};document.head.appendChild(t)});return _heicP}
async function heicFix(f){
  if(!f)return f;
  const isH=/heic|heif/i.test(f.type||"")||/\.(heic|heif)$/i.test(f.name||"");
  if(!isH)return f;
  prgShow("جاري تحويل صورة الآيفون (HEIC) إلى JPG…");
  try{await loadHeic();const out=await window.heic2any({blob:f,toType:"image/jpeg",quality:0.95});const b=Array.isArray(out)?out[0]:out;return new File([b],(f.name||"photo").replace(/\.(heic|heif)$/i,"")+".jpg",{type:"image/jpeg"})}
  finally{prgHide()}
}
function memberRow(m,adm=true){
  const w=wc(m),mx=maxS(m.committee),B="padding:4px 9px;font-size:12px;border-radius:8px";
  return`<div class="card" style="padding:8px 10px;margin-bottom:6px;${gbd(m)}${w>=3?"border-color:var(--bad)":""}"><div class="row" style="gap:8px;flex-wrap:nowrap">${avatar(m)}<div style="flex:1;min-width:0"><b style="font-size:14px">${esc(nm(m.name))}</b>${axBadge(m)}<div class="mu" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.role||"")} · ${esc(m.committee)}${m.user_id?"":" · لم يسجّل بعد"}</div><div class="bar" style="height:4px;margin-top:4px"><i style="width:${Math.min(100,score(m)/mx*100)}%"></i></div></div><div style="text-align:center;flex:none"><div class="big" style="font-size:20px">${score(m)}</div><div style="display:flex;gap:3px;justify-content:center;align-items:center">${gpill(m)}${trend(delta(m))}</div></div></div>
  <div class="row" style="gap:5px;margin-top:6px">${w?`<span class="pill dn">⚠️ ${w}</span>`:""}<span style="flex:1"></span><button class="g" style="${B}" onclick="S.modal={t:'rec',id:'${m.id}'};render()">+ تقييم</button><button class="g" style="${B}" onclick="S.modal={t:'hist',id:'${m.id}'};render()">الشهور</button><button class="g" style="${B}" onclick="S.modal={t:'view',id:'${m.id}'};render()">عرض</button>${adm||canWarnFor(m)?`<button class="g" style="${B}" onclick="S.modal={t:'warn',id:'${m.id}'};render()">إنذار</button>`:""}${adm?`<button class="g" style="${B}" onclick="S.modal={t:'mem',id:'${m.id}'};render()">تعديل</button>`:""}</div></div>`}
function memberCard(m,adm){
  const w=wc(m),mx=maxS(m.committee);
  return`<div class="card" ${w>=3?'style="border-color:var(--bad)"':""}><div class="row">${avatar(m)}<div style="flex:1"><b>${esc(nm(m.name))}</b>${axBadge(m)}<div class="mu">${esc(m.role||"")} · ${esc(m.committee)}${m.user_id?"":" · لم يسجّل بعد"}</div></div><div class="big" style="font-size:26px">${score(m)}</div></div>
  <div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,score(m)/mx*100)}%"></i></div>
  <div class="row">${gpill(m)}${trend(delta(m))}${w?`<span class="pill dn">⚠️ ${w} إنذار</span>`:""}<span style="flex:1"></span>
  <button class="g" onclick="S.modal={t:'rec',id:'${m.id}'};render()">+ تقييم شهر</button><button class="g" onclick="S.modal={t:'hist',id:'${m.id}'};render()">الشهور</button><button class="g" onclick="S.modal={t:'view',id:'${m.id}'};render()">عرض</button>
  ${adm||canWarnFor(m)?`<button class="g" onclick="S.modal={t:'warn',id:'${m.id}'};render()">إنذار</button>`:""}${adm?`<button class="g" onclick="S.modal={t:'mem',id:'${m.id}'};render()">تعديل</button>`:""}</div></div>`;
}
const boardCard=(b,adm,two)=>`<div class="card" style="text-align:center">${bPhoto(b)?`<div class="${adm?"":"nodl"}">${imgT(bPhoto(b),"","width:96px;height:96px;border-radius:24px;object-fit:cover")}</div>`:`<div class="av lg" style="margin:0 auto;width:96px;height:96px;font-size:36px">${esc((b.name||"?")[0])}</div>`}<div style="margin-top:8px"><b>${esc(two?nm2(b.name):nm(b.name))}</b></div><div class="mu">${esc(b.position)}</div><div class="mu">${(()=>{const c=bCom(b);return!c.length||c.length>=COM4.length?"كل اللجان":"لجنة "+c.map(esc).join(" + ")})()}</div>${adm&&b.member_id?`<div class="mu" style="font-size:12px">🔑 ${esc(nm((D.members.find(x=>x.id===b.member_id)||{}).name||"حساب"))} · يشوف تقييمات لجنته أول بأول</div>`:""}${adm?`<div class="row" style="justify-content:center;margin-top:8px"><button class="g" onclick="bFile=null;S.modal={t:'brd',id:'${b.id}'};render()">تعديل</button><button class="g" onclick="delBoard('${b.id}')">حذف</button></div>`:""}</div>`;
const BC_SORT=[["score_desc","التقييم ↓"],["score_asc","التقييم ↑"],["name_asc","الاسم ↑"],["name_desc","الاسم ↓"]];
function bcCmp(sc){const k=S.bcsrt||"score_desc",byN=(a,b)=>nm(a.name).localeCompare(nm(b.name),"ar");return({score_desc:(a,b)=>sc(b)-sc(a),score_asc:(a,b)=>sc(a)-sc(b),name_asc:byN,name_desc:(a,b)=>byN(b,a)})[k]||((a,b)=>0)}
function bcomView(){
  const cs=myBCom();
  if(!cs.length)return'<div class="card"><p class="mu" style="margin:0">لم تُحدد لك لجنة بعد.</p></div>';
  const c=cs.includes(S.bcc)?S.bcc:cs[0],L=D.members.filter(m=>m.committee===c);
  const opts=[...new Set(L.flatMap(m=>months(m)))].sort().reverse(),mo=opts.includes(S.bcm)?S.bcm:(opts[0]||null);
  const sc=m=>mo&&m.rec[mo]?mscore(m.rec[mo],m.committee):-1,rows=[...L].sort(bcCmp(sc)),bck=S.bcsrt||"score_desc";
  const ann=mo&&D.ann.includes(mo);
  return`<div class="card">${cs.length>1?`<label style="margin:0 0 6px">اللجنة</label><select onchange="S.bcc=this.value;S.bcm=null;render()">${cs.map(x=>`<option ${x===c?"selected":""}>${esc(x)}</option>`).join("")}</select>`:`<b>لجنة ${esc(c)}</b>`}
  ${opts.length?`<label>الشهر</label><select onchange="S.bcm=this.value;render()">${opts.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}</option>`).join("")}</select> <span class="pill ${ann?"up":"st"}" style="margin-top:8px">${ann?"معلن":"غير معلن · لسه مخفي عن الأعضاء"}</span>`:'<p class="mu" style="margin:8px 0 0">لا توجد تقييمات مسجلة بعد.</p>'}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${BC_SORT.map(([v,t])=>`<button class="g" style="padding:5px 11px;font-size:12px;${bck===v?"background:var(--pr);color:#fff":""}" onclick="S.bcsrt='${v}';render()">${t}</button>`).join("")}</div></div>`+
  rows.map(m=>{const v=sc(m),g=v>=0?grade(v):"",mx=maxS(m.committee);return`<div class="card"><div class="row">${avatar(m)}<div style="flex:1"><b>${esc(nm(m.name))}</b><div class="mu">${esc(m.role||"")}</div></div>${g?`<span class="pill ${"AB".includes(g)?"up":g==="C"?"st":"dn"}">التقدير ${g}</span>`:""}<div class="big" style="font-size:26px">${v>=0?v:"—"}</div></div>
  ${v>=0?`<div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,v/mx*100)}%"></i></div>`:'<div class="mu" style="margin-top:6px">لم يُسجَّل تقييم لهذا الشهر</div>'}
  <div class="row"><span style="flex:1"></span><button class="g" onclick="S.modal={t:'hist',id:'${m.id}'};render()">الشهور</button><button class="g" onclick="S.modal={t:'view',id:'${m.id}'};render()">عرض</button></div></div>`}).join("");
}
function leadersView(c){
  const L=D.board.filter(b=>!bCom(b).length||bCom(b).includes(c));
  const tier=b=>{const p=String(b.position||"");if(/advis|مستشار/i.test(p))return 0;if(/vice|فايس|فيس|نائب/i.test(p))return 1;if(/head|هيد|رئيس/i.test(p))return 0;return 2};
  const top=L.filter(b=>tier(b)<2).sort((x,y)=>tier(x)-tier(y)),rest=L.filter(b=>tier(b)===2);
  const node=b=>`<div class="lt-n">${boardCard(b,false,true)}</div>`;
  const css=`<style>
.lt-tree{display:flex;flex-direction:column;align-items:center}
.lt-tier{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:100%}
.lt-n{flex:0 0 calc(50% - 6px);max-width:300px;position:relative}
.lt-n>.card{margin:0;height:100%}
.lt-line{width:2px;height:24px;background:#5b7cff;opacity:.7;margin:0 auto}
.lt-bus{height:2px;width:calc(100% - 40px);background:#5b7cff;opacity:.7;margin:0 auto}
.lt-two{margin-top:0}
.lt-two .lt-n{margin-top:24px}
.lt-two .lt-n::before{content:"";position:absolute;top:-24px;left:50%;width:2px;height:24px;background:#5b7cff;opacity:.7}
.lt-solo .lt-n{margin-top:0}
.nodl{pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.nodl img{-webkit-user-drag:none;user-drag:none;pointer-events:none}
</style>`;
  let tree="";
  if(top.length){
    tree+=`<div class="lt-tier">${top.map(node).join("")}</div>`;
    if(rest.length){
      tree+=`<div class="lt-line"></div>`+(rest.length>1?`<div class="lt-bus"></div>`:"")+`<div class="lt-tier lt-two">${rest.map(node).join("")}</div>`;
    }
  }else if(rest.length){
    tree+=`<div class="lt-tier">${rest.map(node).join("")}</div>`;
  }
  return`${css}<div class="card"><b>👥 مسؤولو لجنة ${esc(c)}</b></div>`+(L.length?`<div class="lt-tree">${tree}</div>`:'<div class="card"><p class="mu" style="margin:0">لم تتم إضافة مسؤولين بعد.</p></div>');
}
function reqView(){
  const P=D.signups.filter(s=>s.status==="pending"),R=D.signups.filter(s=>s.status==="rejected");
  return chgReqHtml()+`<div class="card"><b>🆕 طلبات التسجيل</b><p class="mu" style="margin:4px 0 0">أكّد الإيميل وراجع المنصب واللجنة اللي طلبهم الشخص (تقدر تعدّلهم) ثم اضغط قبول.</p></div>`+
  (P.map(s=>`<div class="card"><div class="row" style="justify-content:space-between"><b dir="ltr">${esc(s.email)}</b><span class="mu">${new Date(s.created_at).toLocaleDateString(LOC)}</span></div>
  <label>الاسم</label><input id="sn_${s.user_id}" value="${esc(s.full_name||"")}"><label>المنصب</label><select id="sr_${s.user_id}" onchange="document.getElementById('sbw_${s.user_id}').style.display=this.value==='Board'?'block':'none'"><option>Member</option><option ${s.req_role==="Board"?"selected":""}>Board</option></select>
  <div id="sbw_${s.user_id}" style="display:${s.req_role==="Board"?"block":"none"}"><label>مسؤول في لجنة إيه؟</label>${chipsHtml(s.req_board||[],"sbcs_"+s.user_id)}<label>المنصب في البورد (اختياري)</label><input id="sbp_${s.user_id}" placeholder="مثال: Vice President"></div>
  <label>اللجنة</label><select id="sc_${s.user_id}" onchange="document.getElementById('fw_${s.user_id}').style.display=this.value==='HR'?'block':'none'">${COM4.map(c=>`<option ${c===s.req_committee?"selected":""}>${c}</option>`).join("")}</select>
  <div id="fw_${s.user_id}" style="display:${s.req_committee==="HR"?"block":"none"}"><label>الأعضاء اللي هيضيفهم ويعدّل تقييمهم</label><div style="max-height:170px;overflow:auto">${D.members.map(x=>`<label style="display:flex;gap:6px;align-items:center;margin:2px 0;color:var(--tx)"><input type="checkbox" class="fp_${s.user_id}" value="${x.id}" style="width:auto">${esc(nm(x.name))} <span class="mu">${esc(x.committee)}</span></label>`).join("")}</div></div>
  <p class="err" id="se_${s.user_id}"></p><div class="row"><button onclick="approve('${s.user_id}')">✓ قبول</button><button class="d" onclick="setReq('${s.user_id}','rejected')">رفض</button></div></div>`).join("")||'<div class="card"><p class="mu" style="margin:0">لا توجد طلبات جديدة.</p></div>')+
  (R.length?`<div class="card"><b>المرفوضة</b>${R.map(s=>`<div class="lb"><span style="flex:1" dir="ltr">${esc(s.email)}</span><button class="g" onclick="setReq('${s.user_id}','pending')">إعادة</button></div>`).join("")}</div>`:"");
}
async function approve(uid){
  const s=D.signups.find(x=>x.user_id===uid),v=i=>$("#"+i+"_"+uid).value.trim(),name=v("sn");
  if(!name){$("#se_"+uid).textContent="اكتب الاسم";return}
  if(v("sr")==="Board"&&!chipsVal("sbcs_"+uid).length){$("#se_"+uid).textContent="اختار هو مسؤول في لجنة إيه";return}
  const r=await sb.from("members").insert({email:s.email.toLowerCase(),name,role:v("sr")||"Member",committee:v("sc"),user_id:uid}).select("id").single();
  if(r.error){$("#se_"+uid).textContent=r.error.message;return}
  if(v("sr")==="Board"){const bs=chipsVal("sbcs_"+uid);if(bs.length){const be=await syncBoard(r.data.id,name,true,bs,v("sbp"));if(be){$("#se_"+uid).textContent="اتقبل العضو لكن البورد ما اتحفظش: "+be.message;await load();return}}}
  if(v("sc")==="HR"){const picks=[...document.querySelectorAll(".fp_"+uid+":checked")].map(x=>x.value);
    if(picks.length){const f=await sb.from("follows").insert(picks.map(p=>({manager_id:r.data.id,member_id:p})));if(f.error){$("#se_"+uid).textContent="اتقبل العضو لكن المتابعات ما اتحفظتش: "+f.error.message;await load();return}}}
  await sb.from("signups").delete().eq("user_id",uid);await load();render();
}
async function setReq(uid,st){const r=await sb.from("signups").update({status:st}).eq("user_id",uid);if(r.error)return alert(r.error.message);await load();render()}
async function ping(){
  if(!me||document.visibilityState==="hidden")return;
  let r=await sb.rpc("ping_seen");
  if(r.error)r=await sb.rpc("touch_seen");
  S.seenErr=r.error?r.error.message:null;
}
function startPing(){ping();setInterval(ping,45000);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")ping()})}
async function refreshSeen(){await load();render()}
const dur=sec=>{sec=Math.round(+sec||0);if(sec<60)return sec>0?"أقل من دقيقة":"—";const h=Math.floor(sec/3600),m=Math.round((sec%3600)/60);return h?h+" س"+(m?" "+m+" د":""):m+" د"};
function seenView(){
  const L=[...D.members].sort((a,b)=>(b.last_seen||"").localeCompare(a.last_seen||"")),age=m=>m.last_seen?Date.now()-new Date(m.last_seen):Infinity;
  const on=L.filter(m=>age(m)<12e4).length;
  const err=S.seenErr?`<div class="card"><b style="color:var(--bad)">تسجيل الدخول مش شغال</b><p class="mu" style="margin:6px 0 0">شغّل ملف setup.sql في Supabase (SQL Editor) عشان اللوحة دي تشتغل. تفاصيل الخطأ: ${esc(S.seenErr)}</p></div>`:"";
  return err+`<div class="row" style="margin-bottom:12px"><span class="pill up">🟢 متصل الآن: ${on}</span><span style="flex:1"></span><button class="g" onclick="refreshSeen()">↻ تحديث</button></div>
  <div class="grid3"><div class="card"><div class="mu">آخر 24 ساعة</div><div class="big">${L.filter(m=>age(m)<864e5).length}</div></div><div class="card"><div class="mu">آخر أسبوع</div><div class="big">${L.filter(m=>age(m)<6048e5).length}</div></div><div class="card"><div class="mu">لم يدخلوا</div><div class="big">${L.filter(m=>!m.last_seen).length}</div></div></div>
  <div class="card" style="margin-top:12px">${L.map(m=>{const live=age(m)<12e4;return`<div class="lb" style="align-items:flex-start">${avatar(m)}<span style="flex:1">${esc(nm(m.name))} <span class="mu">· ${esc(m.committee)}</span>${m.last_seen?`<div class="mu" style="font-size:12px">${m.session_seconds!=null?`آخر جلسة: ${dur(m.session_seconds)} · `:""}${m.total_seconds!=null?`إجمالي: ${dur(m.total_seconds)} · `:""}${m.visits!=null?`${m.visits} زيارة`:""}</div>`:""}</span><span class="pill ${m.last_seen?(live?"up":age(m)<864e5?"up":"st"):"dn"}">${live?"🟢 متصل الآن":ago(m.last_seen)}</span></div>`}).join("")||'<p class="mu">لا يوجد أعضاء.</p>'}</div>`;
}
function hrView(){
  const mo=S.hm||curMonth(),mg=D.members.filter(m=>D.follows.some(f=>f.manager_id===m.id)),opts=[...new Set([curMonth(),...D.members.flatMap(m=>months(m))])].sort().reverse();
  return`<div class="card"><label style="margin:0 0 6px">الشهر</label><select onchange="S.hm=this.value;render()">${opts.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}</option>`).join("")}</select></div>`+lateSummary(mo)+
  (mg.map(g=>{
    const fl=D.follows.filter(f=>f.manager_id===g.id).map(f=>D.members.find(x=>x.id===f.member_id)).filter(Boolean);
    const mine=x=>x.rec[mo]&&x.meta[mo]&&x.meta[mo].by===g.id,done=fl.filter(mine),byAdm=fl.filter(x=>x.rec[mo]&&!mine(x)),miss=fl.filter(x=>!x.rec[mo]);
    const at=done.map(x=>x.meta[mo].at).filter(Boolean).sort().pop();
    const st=!fl.length?["st","لا يتابع أحد"]:!miss.length?["up","✓ سجّل الكل"]:done.length?["st","⏳ جزئي"]:["dn","✗ لم يسجّل"];
    return`<div class="card"><div class="row">${avatar(g)}<div style="flex:1"><b>${esc(nm(g.name))}</b><div class="mu">${esc(g.committee)} · يتابع ${fl.length}</div></div><span class="pill ${st[0]}">${st[1]}</span></div>
    <div class="mu" style="margin-top:8px">سجّل ${done.length} من ${fl.length}${byAdm.length?` · سجّلهم الأدمن ${byAdm.length}`:""}${at?` · آخر تسجيل ${ago(at)}`:""}</div>
    ${miss.length?`<div class="mu" style="margin-top:4px">لم يُسجَّل: ${miss.map(x=>esc(nm(x.name))).join("، ")}</div>`:""}</div>`}).join("")||'<div class="card"><p class="mu" style="margin:0">لا يوجد أعضاء HR بيتابعوا حد. حدد المتابَعين من تعديل العضو.</p></div>');
}
function boardAdminView(){
  return`<div class="row" style="margin-bottom:12px"><button onclick="bFile=null;S.modal={t:'brd'};render()">+ إضافة للبورد</button></div>`+(D.board.length?`<div class="grid">${D.board.map(b=>boardCard(b,true)).join("")}</div>`:'<div class="card"><p class="mu" style="margin:0">لسه مفيش أعضاء بورد.</p></div>');
}


let ALBPEND={aid:null,fail:[],dfail:[],msg:""};
function prgShow(t){let e=document.getElementById("prg");if(!e){e=document.createElement("div");e.id="prg";e.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99;background:#151a33;color:#fff;padding:8px 14px;font-size:13px;box-shadow:0 2px 10px #0008";e.innerHTML='<div id="prgt"></div><div style="height:6px;background:#2a3050;border-radius:6px;margin-top:6px;overflow:hidden"><i id="prgb" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#5b7cff,#8b5cf6);transition:width .15s"></i></div>';document.body.appendChild(e)}e.style.display="block";document.getElementById("prgt").textContent=t||"";prgSet(0)}
function prgSet(f){const b=document.getElementById("prgb");if(b)b.style.width=Math.round(Math.max(0,Math.min(1,f||0))*100)+"%"}
function prgHide(){const e=document.getElementById("prg");if(e)e.style.display="none"}
function upXhr(bucket,path,file,upsert,ct){return new Promise(res=>{
  const e=document.getElementById("prg"),own=!(e&&e.style.display==="block");
  if(own)prgShow("جاري الرفع: "+String((file&&file.name)||path).slice(0,40));
  const done=v=>{if(own)prgHide();res(v)};
  const x=new XMLHttpRequest();const p=String(path).split("/").map(encodeURIComponent).join("/");
  x.open("POST",SUPABASE_URL+"/storage/v1/object/"+bucket+"/"+p);x.setRequestHeader("apikey",SUPABASE_ANON_KEY);x.setRequestHeader("Authorization","Bearer "+(session&&session.access_token||SUPABASE_ANON_KEY));x.setRequestHeader("x-upsert",upsert?"true":"false");x.setRequestHeader("Content-Type",ct||(file&&file.type)||"application/octet-stream");
  x.upload.onprogress=ev=>{if(ev.lengthComputable)prgSet(ev.loaded/ev.total)};
  x.onload=()=>{let why="";try{const j=JSON.parse(x.responseText||"{}");why=j.message||j.error||""}catch(e){why=x.responseText||""}done(x.status<300?{error:null}:{error:{message:"رفع الملف فشل ("+x.status+")"+(why?": "+why:"")}})};
  x.onerror=()=>done({error:{message:"مشكلة في الاتصال، جرّب تاني"}});
  x.send(file)})}
async function dlUrl(url,name){
  const ext=(String(url).split("?")[0].split(".").pop()||"jpg").toLowerCase();
  const fn=String(name||"photo").endsWith("."+ext)?String(name||"photo"):String(name||"photo")+"."+ext;
  prgShow("جاري تحميل: "+fn);
  try{
    const res=await fetch(url);if(!res.ok)throw new Error("status "+res.status);
    const total=+res.headers.get("content-length")||0,reader=res.body.getReader(),chunks=[];let got=0;
    while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);got+=value.length;if(total)prgSet(got/total)}
    const blob=new Blob(chunks,{type:res.headers.get("content-type")||"image/jpeg"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }catch(e){alert("تعذر التحميل، جرّب تاني")}finally{prgHide()}
}
async function dlEl(el){dlUrl(el.dataset.u,el.dataset.n)}
async function dlPhoto(i){const x=PH[i];if(!x)return;dlUrl(x.u,nm(x.n||"photo"))}
const urlOf=p=>(D.albUrl&&D.albUrl[p.path])||"";
async function bdaySave(){const id=$("#bdm").value,d=$("#bdd").value;if(!id||!d){$("#mm").textContent="اختار العضو والتاريخ";return}const r=await sb.from("member_birthdays").upsert({member_id:id,birth_date:d},{onConflict:"member_id"});if(r.error){$("#mm").textContent=r.error.message;return}S.modal=null;await load();render();toast("اتحفظ ✓","ok")}
async function bdayImport(file){
  if(!file)return;
  try{
    const sheets=/\.xlsx$/i.test(file.name)?await xlsxSheets(await file.arrayBuffer()):[{rows:csvParse(await file.text())}];
    const rows=((sheets[0]||{}).rows)||[];
    const nk=IMPH.name.map(impNorm),bk=IMPH.birth.map(impNorm);
    const hi=rows.findIndex(r=>r.some(c=>nk.includes(impNorm(c))));
    if(hi<0)return alert("ملقتش عمود الاسم في الملف");
    const hdr=rows[hi].map(c=>impNorm(c));
    const ni=hdr.findIndex(h=>nk.includes(h)),bi=hdr.findIndex(h=>bk.includes(h));
    if(bi<0)return alert("ملقتش عمود تاريخ الميلاد في الملف");
    const ok=[],miss=[];
    rows.slice(hi+1).forEach(r=>{const v=String(r[ni]||"").trim();if(!v)return;const d=impBirth(r[bi]);if(!d){miss.push(v+" (تاريخ غلط)");return}const m=D.members.find(x=>impNorm(x.name)===impNorm(v));if(!m){miss.push(v+" (مش موجود)");return}ok.push({member_id:m.id,birth_date:d})});
    S.bdImp={ok,miss};render();
  }catch(e){alert("مقدرتش أقرا الملف")}
}
async function bdayImportSave(){const ok=(S.bdImp||{}).ok||[];if(!ok.length)return;for(let i=0;i<ok.length;i+=100){const r=await sb.from("member_birthdays").upsert(ok.slice(i,i+100),{onConflict:"member_id"});if(r.error)return alert(r.error.message)}const n=ok.length;S.bdImp=null;S.modal=null;await load();render();toast(`اتحفظ ${n} تاريخ ✓`,"ok")}
function bdayView(){
  const B=D.bdays||{},mem=D.members.filter(m=>B[m.id]),mo=S.bdm||(new Date().getMonth()+1);
  const cnt=k=>mem.filter(m=>+B[m.id].slice(5,7)===k).length;
  const tabs=`<div class="tabs" style="flex-wrap:wrap">${MO.map((n,i)=>`<button class="${i+1===mo?"on":""}" onclick="S.bdm=${i+1};render()">${n} (${cnt(i+1)})</button>`).join("")}</div>`;
  const L=mem.filter(m=>+B[m.id].slice(5,7)===mo).sort((a,b)=>B[a.id].slice(8,10).localeCompare(B[b.id].slice(8,10))||nm(a.name).localeCompare(nm(b.name),"ar"));
  window._bdayTxt=L.map(m=>`🎂 ${+B[m.id].slice(8,10)} ${MO[mo-1]} — ${nm(m.name)}`).join("\n");
  const no=D.members.filter(m=>!B[m.id]).sort((a,b)=>nm(a.name).localeCompare(nm(b.name),"ar")),showNo=S.bdNo!==false;
  const noHtml=showNo?`<div class="card"><b>👤 أعضاء بدون تاريخ ميلاد (${no.length})</b>${no.length?no.map(m=>`<div class="lb" style="gap:8px;flex-wrap:nowrap">${avatar(m)}<span style="flex:1;min-width:0">${esc(nm2(m.name))} <span class="mu" style="font-size:11px">${esc(m.committee||"")}</span></span><input id="bdi_${m.id}" type="date" style="width:150px;min-height:38px;padding:4px 8px"><button style="padding:6px 12px" onclick="bdInline('${m.id}')">حفظ</button></div>`).join(""):'<p class="mu" style="margin:8px 0 0">✓ كل الأعضاء ليهم تاريخ ميلاد.</p>'}</div>`:"";
  const head=`<div style="margin-bottom:8px"><b>🎂 أعياد الميلاد</b> <span class="mu">(للأدمن بس)</span><div class="row" style="gap:6px;margin-top:6px"><button onclick="S.modal={t:'bdayadd'};render()">+ إضافة يدوي</button><button class="g chip ${showNo?"on":""}" style="padding:8px 14px" onclick="S.bdNo=${!showNo};render()">👤 بدون تاريخ (${no.length})</button><button class="g" onclick="S.modal={t:'bdayimp'};S.bdImp=null;render()">⬆ استيراد Excel</button></div></div>`;
  const copy=L.length?`<div class="row" style="justify-content:space-between;margin:10px 0"><span class="mu">${L.length} عيد ميلاد في ${MO[mo-1]}</span><button class="g" onclick="bdayCopy()">📋 نسخ القايمة</button></div>`:"";
  return head+noHtml+tabs+copy+(L.length?L.map(m=>`<div class="card" style="padding:8px 10px;margin-bottom:6px;display:flex;gap:10px;align-items:center">${avatar(m)}<div style="flex:1;min-width:0"><b>${esc(nm(m.name))}</b><div class="mu">${esc(m.committee)}</div></div><b style="font-size:18px">${+B[m.id].slice(8,10)}</b></div>`).join(""):`<p class="mu">مفيش أعياد ميلاد في ${MO[mo-1]}.</p>`);
}
async function bdInline(id){const el=$("#bdi_"+id),d=el&&el.value;if(!d)return alert("اختار التاريخ الأول");
  const r=await sb.from("member_birthdays").upsert({member_id:id,birth_date:d},{onConflict:"member_id"});if(r.error)return alert(r.error.message);
  D.bdays=D.bdays||{};D.bdays[id]=d;render();toast("اتحفظ ✓","ok")}
function bdayCopy(){const t=window._bdayTxt||"";if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("اتنسخت القايمة ✓","ok")).catch(()=>alert(t));else alert(t)}

const COMEN={OR:"Operations",HR:"Human Resources",PR:"Public Relations",SM:"Social Media"};
const COMAR={OR:"العمليات",HR:"الموارد البشرية",PR:"العلاقات العامة",SM:"السوشيال ميديا"};
const ENM=["January","February","March","April","May","June","July","August","September","October","November","December"];
const CARD_W="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
let _zipP=null;
function loadJSZip(){if(window.JSZip)return Promise.resolve();if(_zipP)return _zipP;_zipP=new Promise((res,rej)=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";t.onload=()=>res();t.onerror=()=>{_zipP=null;rej(new Error("تعذر تحميل مكتبة الملفات"))};document.head.appendChild(t)});return _zipP}
function cardRows(c,mo){
  const list=D.members.filter(m=>m.committee===c&&m.role!=="Board"&&m.rec&&m.rec[mo]).map(m=>({name:nm(m.name),total:Math.round(mscore(m.rec[mo],c))}));
  list.sort((a,b)=>b.total-a.total);
  const distinct=[...new Set(list.map(x=>x.total))];
  list.forEach(x=>{const r=distinct.indexOf(x.total)+1;x.top=r<=3?String(r):"-----";x.gpa=grade(x.total)||"-"});
  return list;
}
function cardLeaders(){
  const nameOf=id=>{const m=D.members.find(x=>x.id===id);return m?nm(m.name):""};
  const head=D.board.find(b=>isHeadPos(b.position)&&evCom(b).includes("HR"));
  const tl=D.members.find(m=>/youssef\s+elghrbawy/i.test(String(m.name||"")));
  return{head:head?nameOf(head.member_id):"",leader:tl?nm(tl.name):"Youssef Elghrbawy"};
}
function cardTxt(el){return [...el.getElementsByTagNameNS(CARD_W,"t")].map(t=>t.textContent).join("")}
function cardSetCell(tc,text){
  const doc=tc.ownerDocument,p=tc.getElementsByTagNameNS(CARD_W,"p")[0];if(!p)return;
  const r0=p.getElementsByTagNameNS(CARD_W,"r")[0],rPr=r0?r0.getElementsByTagNameNS(CARD_W,"rPr")[0]:null;
  [...p.childNodes].forEach(n=>{if(!(n.nodeType===1&&n.localName==="pPr"))p.removeChild(n)});
  const r=doc.createElementNS(CARD_W,"w:r");if(rPr)r.appendChild(rPr.cloneNode(true));
  const t=doc.createElementNS(CARD_W,"w:t");t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve");t.textContent=String(text==null?"":text);r.appendChild(t);p.appendChild(r);
}
async function cardDocx(c,mo){
  const ver=await sb.storage.from("card-templates").download(c+".docx");
  if(ver.error||!ver.data)throw new Error("ارفع نموذج الكارت للجنة دي الأول");
  await loadJSZip();
  const zip=await JSZip.loadAsync(ver.data);
  let xml=await zip.file("word/document.xml").async("string");
  const mi=+mo.slice(5,7)-1,dashes=[`الدقهلية`,MO[mi],`Dakahlia`,ENM[mi]];let k=0;
  xml=xml.replace(/-{4,}/g,()=>dashes[k++]!==undefined?dashes[k-1]:"");
  const doc=new DOMParser().parseFromString(xml,"application/xml");
  const tbls=[...doc.getElementsByTagNameNS(CARD_W,"tbl")];
  const rows=cardRows(c,mo),L=cardLeaders();
  const dataRows=[];
  tbls.forEach(t=>{const trs=[...t.getElementsByTagNameNS(CARD_W,"tr")];if(!trs.length||trs[0].getElementsByTagNameNS(CARD_W,"tc").length!==6)return;trs.forEach(r=>{if(!cardTxt(r).includes("TOP"))dataRows.push(r)})});
  while(dataRows.length<rows.length){const last=dataRows[dataRows.length-1],nr=last.cloneNode(true);last.parentNode.insertBefore(nr,last.nextSibling);dataRows.push(nr)}
  dataRows.forEach((r,i)=>{const tcs=[...r.getElementsByTagNameNS(CARD_W,"tc")];
    if(i<rows.length){const x=rows[i];cardSetCell(tcs[0],x.top);cardSetCell(tcs[1],x.gpa);cardSetCell(tcs[2],x.total);cardSetCell(tcs[3],COMEN[c]);cardSetCell(tcs[4],x.name);cardSetCell(tcs[5],i+1)}
    else r.parentNode.removeChild(r)});
  const foot=tbls.find(t=>cardTxt(t).includes("Head HR"));
  if(foot){const r2=foot.getElementsByTagNameNS(CARD_W,"tr")[1];if(r2){const tcs=[...r2.getElementsByTagNameNS(CARD_W,"tc")];cardSetCell(tcs[0],L.head);cardSetCell(tcs[1],L.leader)}}
  zip.file("word/document.xml",new XMLSerializer().serializeToString(doc));
  return await zip.generateAsync({type:"blob",mimeType:DOCX_MIME});
}
const ctOk=()=>!!(me&&(isAdm()||isHRHead()||D.board.some(b=>b.member_id===me.id&&b.can_evaluate&&evCom(b).includes("HR"))));
const ctTabs=()=>(!isAdm()&&ctOk())?[["cards","📄 الكروت"]]:[];
function loadLib(src,g){if(window[g])return Promise.resolve();return new Promise((res,rej)=>{const t=document.createElement("script");t.src=src;t.onload=()=>res();t.onerror=()=>rej(new Error("تعذر تحميل مكتبة التحويل"));document.head.appendChild(t)})}
/* ===== تصدير الكارت PDF حقيقي (من نفس نموذج الـ Word) — بيتنزّل ملف مباشرة من غير طباعة ===== */
const DOCXP_SRC="https://cdn.jsdelivr.net/npm/docx-preview@0.3.2/dist/docx-preview.min.js",H2C_SRC="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js",JSPDF_SRC="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";
const cSleep=ms=>new Promise(r=>setTimeout(r,ms));
const CARD_SYSFONTS=/^(calibri|calibri light|arial|arial unicode ms|times new roman|cambria|cambria math|tahoma|segoe ui|verdana|georgia|courier new|symbol|wingdings|traditional arabic|simplified arabic|sakkal majalla|microsoft sans serif|trebuchet ms|consolas|candara|helvetica|sans-serif|serif|cairo|anton|pacifico)$/i;
async function cardMeta(blob){
  await loadJSZip();
  const z=await JSZip.loadAsync(blob),fonts=new Set();
  const dx=await z.file("word/document.xml").async("string");
  const bm=dx.match(/<w:background\b[^>]*\bw:color="([0-9A-Fa-f]{6})"/);
  for(const p of["word/document.xml","word/styles.xml"]){
    const f=z.file(p);if(!f)continue;const x=p==="word/document.xml"?dx:await f.async("string");
    for(const mm of x.matchAll(/w:(?:ascii|hAnsi|cs)="([^"]+)"/g)){const n=mm[1].trim();if(n&&!CARD_SYSFONTS.test(n))fonts.add(n)}
  }
  return{bg:bm?bm[1]:"",fonts:[...fonts].slice(0,8)};
}
function cardFrame(){return new Promise(res=>{const f=document.createElement("iframe");f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;left:0;top:0;width:1000px;height:1400px;border:0;opacity:0;pointer-events:none;z-index:-1";f.onload=()=>res(f);f.srcdoc='<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>';document.body.appendChild(f)})}
function cardPageH(sec){const m=String(sec.style.minHeight||"").match(/^([\d.]+)(pt|px|mm|cm|in)$/);if(!m)return sec.offsetHeight;const v=+m[1],u=m[2],h=Math.round(u==="pt"?v*4/3:u==="px"?v:u==="mm"?v*96/25.4:u==="cm"?v*96/2.54:v*96);return h>100?h:sec.offsetHeight}
async function cardPdf(blob,c,mo){
  prgShow("جاري تجهيز الـ PDF…");
  let fr=null;
  try{
    await Promise.all([loadLib(DOCXP_SRC,"docx"),loadLib(H2C_SRC,"html2canvas"),loadLib(JSPDF_SRC,"jspdf")]);
    prgSet(.15);
    const meta=await cardMeta(blob);
    fr=await cardFrame();
    const d=fr.contentDocument;
    // الصفحة بتتعرض جوه iframe معزول عشان ستايل الموقع (الدارك مود/الألوان) مايأثرش على الكارت
    const st=d.createElement("style");
    st.textContent="html,body{margin:0;padding:0;background:#fff;color:#000}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}section.docx{margin:0!important;box-shadow:none!important;position:relative!important;z-index:0}";
    d.head.appendChild(st);
    const addL=h=>{const l=d.createElement("link");l.rel="stylesheet";l.href=h;d.head.appendChild(l)};
    addL("https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Anton&family=Pacifico&display=swap");
    meta.fonts.forEach(n=>{const q=encodeURIComponent(n).replace(/%20/g,"+");addL("https://fonts.googleapis.com/css2?family="+q+"&display=swap");addL("https://fonts.googleapis.com/css2?family="+q+":wght@400;700&display=swap")});
    const host=d.createElement("div");d.body.appendChild(host);
    await window.docx.renderAsync(blob,host,host,{className:"docx",inWrapper:false,ignoreWidth:false,ignoreHeight:false,ignoreFonts:false,breakPages:true,experimental:true,useBase64URL:true,renderHeaders:true,renderFooters:true,renderFootnotes:true,renderEndnotes:true});
    prgSet(.35);
    const secs=[...d.querySelectorAll("section.docx")];
    if(!secs.length)throw new Error("مقدرتش أعرض نموذج الكارت، جرّب ترفع النموذج تاني");
    await Promise.race([d.fonts.ready,cSleep(4000)]);
    await Promise.all(meta.fonts.map(f=>Promise.race([d.fonts.load('16px "'+f+'"'),cSleep(2500)]).catch(()=>0)));
    await Promise.all([...d.images].map(im=>im.complete?0:Promise.race([new Promise(r=>{im.onload=im.onerror=r}),cSleep(4000)])));
    await cSleep(250);
    const rows=cardRows(c,mo);
    if(rows.length&&!(d.body.textContent||"").replace(/\s+/g,"").includes(rows[0].name.replace(/\s+/g,"")))console.warn("card pdf: الأسماء مش ظاهرة في الرندر");
    if(meta.bg)secs.forEach(s=>{if(!s.style.backgroundColor)s.style.backgroundColor="#"+meta.bg});
    const W=Math.ceil(secs[0].offsetWidth),PH=cardPageH(secs[0]),SC=2;
    fr.style.width=(W+60)+"px";
    const wpt=W*.75,hpt=PH*.75,orient=wpt>hpt?"landscape":"portrait";
    let pdf=null;
    for(let i=0;i<secs.length;i++){
      const sec=secs[i];
      const cv=await window.html2canvas(sec,{scale:SC,backgroundColor:"#ffffff",useCORS:true,logging:false,scrollX:0,scrollY:0,windowWidth:W+60,windowHeight:Math.max(sec.offsetHeight,1400),
        onclone:cd=>{cd.querySelectorAll("section.docx span,section.docx p,section.docx td").forEach(e=>{if(/[\u0600-\u06FF]/.test(e.textContent))e.style.setProperty("letter-spacing","normal","important")})}});
      const sliceH=Math.round(PH*SC),parts=Math.max(1,Math.ceil((cv.height-6)/sliceH));
      for(let k=0;k<parts;k++){
        let srcCv=cv;const y=k*sliceH,h=Math.min(sliceH,cv.height-y);
        if(parts>1){srcCv=document.createElement("canvas");srcCv.width=cv.width;srcCv.height=h;const g=srcCv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,h);g.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h)}
        if(pdf)pdf.addPage([wpt,hpt],orient);else pdf=new window.jspdf.jsPDF({unit:"pt",format:[wpt,hpt],orientation:orient,compress:true});
        pdf.addImage(srcCv.toDataURL("image/jpeg",.95),"JPEG",0,0,wpt,wpt*h/cv.width);
      }
      prgSet(.35+.6*(i+1)/secs.length);
    }
    const out=pdf.output("blob"),a=document.createElement("a");
    a.href=URL.createObjectURL(out);a.download=`${COMEN[c]}_${mo}.pdf`;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),8000);
    toast("اتصدّر الـ PDF ✓","ok");
  }finally{if(fr)fr.remove();prgHide()}
}
async function cardPdfServer(blob){
  const tok=(typeof session!=="undefined"&&session&&session.access_token)||"";
  if(!tok)throw new Error("سجّل دخول تاني");
  const r=await fetch(SUPABASE_URL+"/functions/v1/docx-to-pdf",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+tok,"Content-Type":"application/octet-stream"},body:blob});
  if(!r.ok){let m="";try{m=(await r.json()).error}catch(e){}throw new Error(m||("HTTP "+r.status))}
  return new Blob([await r.arrayBuffer()],{type:"application/pdf"});
}
async function cardExport(fmt){
  const c=($("#cdc")||{}).value,mo=($("#cdm")||{}).value;
  if(!c||!mo)return alert("اختار اللجنة والشهر");
  if(c==="TR")return alert("لجنة TR مفيهاش كارت تقييم");
  try{
    if(!cardRows(c,mo).length)return alert("مفيش تقييمات للجنة دي في الشهر ده");
    const blob=await cardDocx(c,mo);
    if(fmt==="docx"){
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${COMEN[c]}_${mo}.docx`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    }else{
      prgShow("جاري تحويل الكارت لـ PDF…");
      let pdf=null;
      try{pdf=await cardPdfServer(blob)}
      catch(e){
        prgHide();
        if(!confirm("خدمة تحويل الـ PDF مش شغالة ("+(e.message||e)+").\nتطلع نسخة تقريبية من المتصفح؟ (الشكل مش هيطابق الـ Word)"))return;
        await cardPdf(blob,c,mo);return;
      }
      prgHide();
      const a=document.createElement("a");a.href=URL.createObjectURL(pdf);a.download=`${COMEN[c]}_${mo}.pdf`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
      toast("اتصدّر الـ PDF ✓","ok");
    }
  }catch(e){prgHide();alert(e.message||"حصلت مشكلة")}
}
async function cardUpload(c,file){
  if(!file)return;
  if(!/\.docx$/i.test(file.name))return alert("لازم ملف Word (.docx)");
  const r=await upXhr("card-templates",c+".docx",file,true,DOCX_MIME);
  if(r.error)return alert(r.error.message);
  toast("اترفع نموذج "+COMAR[c]+" ✓","ok");
}
function cardsView(){
  const mos=[...new Set(D.members.flatMap(m=>months(m)))].sort().reverse();
  const mo=(S.cdm&&mos.includes(S.cdm))?S.cdm:(mos[0]||"");
  const cs=["OR","HR","PR","SM","TR"];
  const up=COM4.filter(c=>c!=="TR").map(c=>`<div class="row" style="justify-content:space-between;margin:6px 0"><span>${COMAR[c]}</span><label class="btn g" style="margin:0">📎 رفع نموذج Word<input type="file" accept=".docx" hidden onchange="cardUpload('${c}',this.files[0])"></label></div>`).join("");
  return `<div class="card"><b>📄 كروت التقييم</b><p class="mu" style="margin:6px 0">اختار اللجنة والشهر، وصدّر Word أو PDF. أعضاء البورد مش بيظهروا في الكارت.</p>
  <label>اللجنة</label><select id="cdc">${cs.map(c=>`<option value="${c}">${c==="TR"?"TR (مفيهاش كارت)":COMAR[c]}</option>`).join("")}</select>
  <label>الشهر</label><select id="cdm" onchange="S.cdm=this.value">${mos.map(m=>`<option value="${m}" ${m===mo?"selected":""}>${MO[+m.slice(5,7)-1]} ${m.slice(0,4)}</option>`).join("")}</select>
  <div class="row" style="gap:8px;margin-top:10px"><button onclick="cardExport('docx')">⬇ Word</button><button class="g" onclick="cardExport('pdf')">⬇ PDF</button><button class="g" onclick="cardCsv()">⬇ Excel (CSV)</button></div></div>
  ${isAdm()?`<div class="card"><b>نماذج الـ Word</b><p class="mu" style="margin:6px 0">ارفع نموذج كل لجنة مرة واحدة، والنموذج بيتحفظ.</p>${up}</div>`:""}`;
}

const TRASH_KIND={member:"عضو",warning:"إنذار",album:"فعالية",photo:"صورة",record:"تقييم"};
async function trashPut(kind,label,payload){const r=await sb.from("trash").insert({kind,label:String(label||""),payload,deleted_by:me?me.id:null});if(r.error)throw r.error}
async function trashMembers(ids){
  const sel=async(t,col)=>{const r=await sb.from(t).select("*").in(col,ids);if(r.error)throw r.error;return r.data||[]};
  const mem=await sel("members","id"),recs=await sel("records","member_id"),wrn=await sel("warnings","member_id"),brd=await sel("board","member_id"),bd=await sel("member_birthdays","member_id");
  const fo=await sb.from("follows").select("*").or(`manager_id.in.(${ids.join(",")}),member_id.in.(${ids.join(",")})`);if(fo.error)throw fo.error;
  for(const m of mem){await trashPut("member",m.name,{members:[m],records:recs.filter(x=>x.member_id===m.id),warnings:wrn.filter(x=>x.member_id===m.id),follows:(fo.data||[]).filter(x=>x.manager_id===m.id||x.member_id===m.id),board:brd.filter(x=>x.member_id===m.id),birthdays:bd.filter(x=>x.member_id===m.id)})}
  const d=await sb.from("members").delete().in("id",ids);if(d.error)throw d.error;
}
async function trashRestore(id){
  const t=(D.trash||[]).find(x=>x.id===id);if(!t)return;const p=t.payload||{};
  const ins=async(table,rows)=>{if(!rows||!rows.length)return;const r=await sb.from(table).upsert(rows);if(r.error)throw r.error};
  if(t.kind==="member"){await ins("members",p.members);await ins("records",p.records);await ins("warnings",p.warnings);await ins("follows",p.follows);await ins("board",p.board);await ins("member_birthdays",p.birthdays)}
  else if(t.kind==="warning")await ins("warnings",p.warnings);
  else if(t.kind==="album"){await ins("event_albums",p.albums);await ins("event_photos",p.photos)}
  else if(t.kind==="photo")await ins("event_photos",p.photos);
  else if(t.kind==="record"){const rows=p.records||[],ex=rows.filter(r=>{const m=D.members.find(x=>x.id===r.member_id);return m&&m.rec&&m.rec[r.month]!==undefined}).length;
    if(ex&&!confirm(ex+" تقييم موجود دلوقتي لنفس الشهر — هيتبدّل بالمستعاد. تكمل؟"))return;
    const r=await sb.from("records").upsert(rows,{onConflict:"member_id,month"});if(r.error)return alert("تعذرت الاستعادة: "+r.error.message);await tombSet(rows.map(x=>[x.member_id,x.month]),false)}
  const d=await sb.from("trash").delete().eq("id",id);if(d.error)throw d.error;
  toast("اتعادت ✓","ok");await load();render();
}
async function trashPurge(id){
  const t=(D.trash||[]).find(x=>x.id===id);if(!t)return;
  if(!confirm("حذف نهائي؟ مش هيرجع تاني."))return;
  const paths=t.kind==="album"?(t.payload.photos||[]).map(p=>p.path):t.kind==="photo"?(t.payload.photos||[]).map(p=>p.path):[];
  for(let i=0;i<paths.length;i+=100){try{await sb.storage.from("event-photos").remove(paths.slice(i,i+100))}catch(e){}}
  const d=await sb.from("trash").delete().eq("id",id);if(d.error)return alert(d.error.message);
  await load();render();
}
async function trashLoad(){const tq=await sb.from("trash").select("*").order("deleted_at",{ascending:false});D.trash=tq.data||[];D.trashLoaded=true;render()}
function trashView(){
  if(!D.trashLoaded){trashLoad();return skel(3)}
  const T=D.trash||[];
  if(!T.length)return emptyCard("🗑","السلة فاضية","أي حاجة تتحذف (أعضاء، تقييمات، إنذارات…) هتلاقيها هنا وتقدر تستعيدها.");
  return`<div class="card"><b>🗑 المحذوفات</b><p class="mu" style="margin:6px 0">استعيد أي حاجة اتحذفت بالغلط، أو احذفها نهائي.</p></div>`+T.map(t=>`<div class="card" style="padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:150px"><b>${esc(t.label||"—")}</b><div class="mu">${TRASH_KIND[t.kind]||t.kind} · ${new Date(t.deleted_at).toLocaleString(LOC)}</div></div><button onclick="trashRestore('${t.id}')">↩ استعادة</button><button class="g" style="color:#fca5a5" onclick="trashPurge('${t.id}')">حذف نهائي</button></div>`).join("");
}
async function albZip(aid){
  const a=D.albums.find(x=>x.id===aid),ps=(D.albPhotos||[]).filter(p=>p.album_id===aid);
  if(!ps.length)return alert("مفيش صور في الفعالية دي");
  await loadJSZip();prgShow("جاري تجهيز الألبوم…");
  try{
    const z=new JSZip();
    for(let i=0;i<ps.length;i++){prgSet(i/ps.length);const r=await fetch(urlOf(ps[i]));if(!r.ok)throw new Error("تعذر تحميل صورة");const b=await r.blob();z.file(`${i+1}.${(ps[i].path.split(".").pop()||"jpg")}`,b)}
    const out=await z.generateAsync({type:"blob"},m=>prgSet(m.percent/100));
    const aa=document.createElement("a");aa.href=URL.createObjectURL(out);aa.download=`${a.name}.zip`;aa.click();setTimeout(()=>URL.revokeObjectURL(aa.href),5000);
  }catch(e){alert(e.message||"حصلت مشكلة")}finally{prgHide()}
}
function cardCsv(){
  const c=($("#cdc")||{}).value,mo=($("#cdm")||{}).value;
  if(!c||!mo||c==="TR")return alert("اختار لجنة غير TR وشهر");
  const rows=cardRows(c,mo);if(!rows.length)return alert("مفيش تقييمات للجنة دي في الشهر ده");
  const lines=["N,NAME,COMMITTEE,TOTAL,GPA,TOP",...rows.map((x,i)=>[i+1,x.name,COMEN[c],x.total,x.gpa,x.top].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(","))];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\uFEFF"+lines.join("\n")],{type:"text/csv;charset=utf-8"}));a.download=`${COMEN[c]}_${mo}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function latestMonth(){return [...new Set(D.members.flatMap(m=>months(m)))].sort().reverse()[0]||null}
let albTs=0;
function albNav(i){S.modal.i=i;render()}
function albSwipe(x,n,i){const d=x-albTs;if(Math.abs(d)<50)return;if(d<0&&i<n-1)albNav(i+1);if(d>0&&i>0)albNav(i-1)}
function albDraftSave(){localStorage.setItem("albDraft",JSON.stringify({name:($("#an")||{}).value||"",date:($("#ad")||{}).value||""}))}
async function albSignAll(){
  D.albUrlReady=true;const ps=(D.albPhotos||[]).map(p=>p.path);
  for(let i=0;i<ps.length;i+=200){const sg=await sb.storage.from("event-photos").createSignedUrls(ps.slice(i,i+200),3600);(sg.data||[]).forEach(x=>{if(x.signedUrl)D.albUrl[x.path]=x.signedUrl})}
  render();
}
const sortBar=(key,opts,cur)=>`<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 10px;align-items:center"><span class="mu">ترتيب:</span>${opts.map(([v,t])=>`<button class="g" style="padding:5px 11px;font-size:12px;${cur===v?"background:var(--pr);color:#fff;border-color:transparent":""}" onclick="S.${key}='${v}';render()">${t}</button>`).join("")}</div>`;
const albPs=id=>{const l=(D.albPhotos||[]).filter(p=>p.album_id===id);return S.albpsrt==="new"?[...l].reverse():l};
function albumsView(){if(!D.albUrlReady&&(D.albPhotos||[]).length)albSignAll();
  const A=D.albums||[],P=D.albPhotos||[];
  if(S.alb&&A.some(a=>a.id===S.alb))return albumDetail(S.alb);
  const byMo={};A.forEach(a=>{const mo=String(a.event_date).slice(0,7);(byMo[mo]=byMo[mo]||[]).push(a)});
  const months=Object.keys(byMo).sort().reverse();
  const head=`<div class="row" style="justify-content:space-between;margin-bottom:10px"><b>📸 صور الفعاليات</b><button onclick="S.modal={t:'album'};render()">+ فعالية جديدة</button></div>`;
  if(!months.length)return head+`<p class="mu">لسه مفيش فعاليات. اضغط + وابدأ.</p>`;
  const sk=["new","old","name","count"].includes(S.albsrt)?S.albsrt:"new",nP=a=>P.filter(p=>p.album_id===a.id).length;
  const bar=A.length>1?sortBar("albsrt",[["new","الأحدث"],["old","الأقدم"],["name","الاسم"],["count","الأكثر صور"]],sk):"";
  const card=a=>{const ps=P.filter(p=>p.album_id===a.id);return`<div class="card" style="margin-bottom:8px;cursor:pointer" onclick="S.alb='${a.id}';render()"><b>${esc(a.name)}</b><div class="mu">${fmtD(a.event_date)} · ${ps.length} صورة</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:8px">${ps.slice(0,4).map(p=>`<img loading="lazy" src="${esc(urlOf(p))}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;background:#0003">`).join("")}</div></div>`};
  if(sk==="name"||sk==="count"){const L=[...A].sort(sk==="name"?(x,y)=>String(x.name).localeCompare(String(y.name),"ar"):(x,y)=>nP(y)-nP(x)||String(y.event_date).localeCompare(String(x.event_date)));return head+bar+L.map(card).join("")}
  const asc=sk==="old",mos=asc?[...months].reverse():months,dc=(x,y)=>asc?String(x.event_date).localeCompare(String(y.event_date)):String(y.event_date).localeCompare(String(x.event_date));
  return head+bar+mos.map(mo=>`<div style="font-weight:800;margin:14px 2px 8px">📅 ${ml(mo)}</div>`+[...byMo[mo]].sort(dc).map(card).join("")).join("");
}
function albumDetail(id){
  const a=D.albums.find(x=>x.id===id),ps=albPs(id);
  return `<div class="card" style="padding:12px 14px;margin-bottom:12px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><button class="g" onclick="S.alb=null;render()">→ رجوع</button><div style="flex:1;min-width:140px;text-align:right"><b style="font-size:16px">${esc(a.name)}</b><div class="mu">${fmtD(a.event_date)} · ${ps.length} صورة</div></div><div class="row" style="gap:4px"><button class="g" style="padding:4px 9px" title="تعديل" onclick="S.modal={t:'albedit',alb:'${id}'};render()">✏️</button><button class="g" style="padding:4px 9px;color:#fca5a5" title="حذف" onclick="albDelAlbum('${id}')">🗑</button></div></div><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="g" onclick="S.modal={t:'albadd',alb:'${id}'};render()">+ صور</button><button class="g" onclick="albZip('${id}')">⬇ ZIP</button></div></div>`+(ps.length>1?sortBar("albpsrt",[["old","الأقدم رفعًا"],["new","الأحدث رفعًا"]],S.albpsrt==="new"?"new":"old"):"")+ps.map((p,i)=>`<div class="card" style="padding:0;overflow:hidden;margin-bottom:12px"><img loading="lazy" src="${esc(urlOf(p))}" onclick="S.modal={t:'albphoto',i:${i},alb:'${id}'};render()" style="width:100%;display:block;cursor:pointer;background:#0003"><div class="row" style="justify-content:space-between;padding:8px 12px"><span class="mu">${i+1} / ${ps.length}</span>${p.src_drive?`<a class="g" style="padding:4px 10px;font-size:12px;text-decoration:none;border:1px solid var(--bd);border-radius:10px" href="https://drive.google.com/uc?export=download&id=${p.src_drive}" target="_blank" rel="noopener">⬇ تحميل</a>`:`<button class="g" style="padding:4px 10px;font-size:12px" data-u="${esc(urlOf(p))}" data-n="${esc(a.name)}_${i+1}" onclick="dlEl(this)">⬇ تحميل</button>`}</div></div>`).join("");
}
async function albUpload(aid,files){
  let ok=0;const fail=[];
  for(let i=0;i<files.length;i++){
    let f;try{f=await heicFix(files[i])}catch(e){fail.push(files[i]);continue}prgShow(`جاري رفع ${i+1} من ${files.length}: ${f.name}`);
    const ext=((f.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,""))||"jpg";
    const path=aid+"/"+crypto.randomUUID()+"."+ext;
    const up=await upXhr("event-photos",path,f,false,f.type||"image/jpeg");
    if(up.error){fail.push(f);continue}
    const r=await sb.from("event_photos").insert({album_id:aid,path});
    if(r.error){fail.push(f);continue}
    ok++;
  }
  prgHide();
  return{ok,fail};
}
function albDriveIds(txt){return String(txt||"").split(/\s+/).map(x=>x.trim()).filter(Boolean).map(l=>{const m=l.match(/\/file\/d\/([\w-]{10,})/)||l.match(/\/d\/([\w-]{10,})/)||l.match(/[?&]id=([\w-]{10,})/);return m?m[1]:null}).filter(Boolean)}
let ALBPICK={items:[],sel:new Set(),done:new Set()};
const albPickReset=()=>{ALBPICK={items:[],sel:new Set(),done:new Set()}};
const albTokens=t=>String(t||"").split(/\s+/).map(x=>x.trim()).filter(Boolean);
const albFolderIdOf=l=>(String(l).match(/\/folders\/([\w-]{10,})/)||[])[1]||null;
async function albFolderFiles(fid){
  prgShow("جاري قراءة الفولدر…");
  try{
    const tok=(session&&session.access_token)||"";
    const r=await fetch(SUPABASE_URL+"/functions/v1/drive-folder?id="+encodeURIComponent(fid),{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+tok}});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||(r.status===404?"دالة drive-folder مش منشورة لسه":"HTTP "+r.status));
    return(j.files||[]).map(f=>({id:f.id,name:f.name||"",fid}));
  }finally{prgHide()}
}
async function albPickLoad(txt){
  for(const l of albTokens(txt)){const f=albFolderIdOf(l);if(!f||ALBPICK.done.has(f))continue;
    const files=await albFolderFiles(f);if(!files.length)throw new Error("الفولدر مفيهوش صور، أو مش مفتوح لأي حد معاه اللينك");
    ALBPICK.done.add(f);files.forEach(x=>{if(!ALBPICK.items.some(y=>y.id===x.id)){ALBPICK.items.push(x);ALBPICK.sel.add(x.id)}})}
}
function albPickHtml(){
  if(!ALBPICK.items.length)return'<div id="adpick"></div>';
  const bs='padding:5px 11px;font-size:12px';
  return`<div id="adpick" style="margin-top:10px"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><b>صور الفولدر (${ALBPICK.items.length})</b><span class="mu">· المحدد <b id="adpc">${ALBPICK.sel.size}</b></span><span style="flex:1"></span><button type="button" class="g" style="${bs}" onclick="albPickAll(true)">تحديد الكل</button><button type="button" class="g" style="${bs}" onclick="albPickAll(false)">إلغاء التحديد</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;max-height:46vh;overflow:auto">${ALBPICK.items.map(x=>`<label style="position:relative;display:block;cursor:pointer;margin:0"><img src="https://drive.google.com/thumbnail?id=${x.id}&sz=w240" loading="lazy" referrerpolicy="no-referrer" alt="${esc(x.name)}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;display:block;background:var(--bd)"><input type="checkbox" ${ALBPICK.sel.has(x.id)?"checked":""} onchange="albPickTog('${x.id}',this.checked)" style="position:absolute;top:6px;right:6px;width:20px;height:20px;margin:0"></label>`).join("")}</div></div>`;
}
function albPickRefresh(){const el=$("#adpick");if(el)el.outerHTML=albPickHtml()}
function albPickTog(id,on){if(on)ALBPICK.sel.add(id);else ALBPICK.sel.delete(id);const c=$("#adpc");if(c)c.textContent=ALBPICK.sel.size}
function albPickAll(on){ALBPICK.sel=new Set(on?ALBPICK.items.map(x=>x.id):[]);albPickRefresh()}
async function albPickGo(){const m=$("#mm");
  if(!albTokens(($("#adl")||{}).value).some(albFolderIdOf)){m.textContent="حط لينك فولدر درايف الأول";return}
  try{await albPickLoad(($("#adl")||{}).value);albPickRefresh();m.textContent="حدّد الصور اللي عايزها واضغط رفع"}catch(e){m.textContent="تعذر قراءة الفولدر: "+(e.message||e)}}
/* بيرجّع ids الصور المطلوبة (لينكات صور + المحدد من الفولدرات)، أو needPick لو فولدر لسه ما اتعرضش */
async function albResolve(txt){
  const toks=albTokens(txt),single=[],present=new Set();let pending=false;
  for(const l of toks){const f=albFolderIdOf(l);if(f){present.add(f);if(!ALBPICK.done.has(f))pending=true}else single.push(...albDriveIds(l))}
  if(pending){await albPickLoad(txt);albPickRefresh();return{needPick:true,ids:[]}}
  return{needPick:false,ids:[...new Set([...single,...ALBPICK.items.filter(x=>present.has(x.fid)&&ALBPICK.sel.has(x.id)).map(x=>x.id)])]};
}
async function albGetDrive(){
  let r;try{r=await albResolve(($("#adl")||{}).value)}catch(e){$("#mm").textContent="تعذر قراءة لينك درايف: "+(e.message||e);return null}
  if(r.needPick){$("#mm").textContent=`لقيت ${ALBPICK.items.length} صورة في الفولدر. حدّد اللي عايزها واضغط رفع`;return null}
  return r.ids;
}
async function albDriveOne(aid,fid){
  try{
    const r=await fetch(SUPABASE_URL+"/functions/v1/drive-photo?url="+encodeURIComponent("https://drive.google.com/file/d/"+fid+"/view"),{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY}});
    if(!r.ok)return false;
    const th=await resizeImg(await r.blob(),1200,.8);
    const path=aid+"/"+crypto.randomUUID()+".jpg";
    const up=await upXhr("event-photos",path,th,false,"image/jpeg");if(up.error)return false;
    const ins=await sb.from("event_photos").insert({album_id:aid,path,src_drive:fid});
    return !ins.error;
  }catch(e){return false}
}
async function albRun(aid,files,driveIds){
  driveIds=driveIds||[];
  let dOk=0,done=0;const dfail=[],q=[...driveIds];
  if(driveIds.length)prgShow(`جاري نسخ الصور من درايف 0 من ${driveIds.length}`);
  const work=async()=>{while(q.length){const id=q.shift();if(await albDriveOne(aid,id))dOk++;else dfail.push(id);done++;prgShow(`جاري نسخ الصور من درايف ${done} من ${driveIds.length}`)}};
  await Promise.all([work(),work(),work()]);prgHide();
  const r=await albUpload(aid,files);
  const okN=r.ok+dOk,failN=r.fail.length+dfail.length;
  ALBPEND={aid,fail:r.fail,dfail,msg:failN?`اتحفظ ${okN} صورة، و${failN} فشلت. اضغط إعادة الرفع للصور اللي فشلت.`:`اتحفظ ${okN} صورة ✓`};
  if(!failN){S.modal=null;localStorage.removeItem("albDraft");albPickReset()}
  S.alb=aid;await load();render();
  if(!failN)toast(ALBPEND.msg,"ok");
}
async function albSave(){
  const name=$("#an").value.trim(),date=$("#ad").value,files=[...$("#af").files];
  if(!name||!date){$("#mm").textContent="الاسم والتاريخ مطلوبين";return}
  const dl=await albGetDrive();if(!dl)return;
  if(!files.length&&!dl.length){$("#mm").textContent="اختار صور أو حدّد صور من فولدر درايف أو حط لينكات";return}
  const ins=await sb.from("event_albums").insert({name,event_date:date,created_by:me.id}).select("id").single();
  if(ins.error){$("#mm").textContent=ins.error.message;return}
  await albRun(ins.data.id,files,dl);
}
async function albAddSave(aid){
  const files=[...$("#af").files];
  const dl=await albGetDrive();if(!dl)return;
  if(!files.length&&!dl.length){$("#mm").textContent="اختار صور أو حدّد صور من فولدر درايف أو حط لينكات";return}
  await albRun(aid,files,dl);
}
async function albRetry(){const aid=ALBPEND.aid,files=ALBPEND.fail,df=ALBPEND.dfail||[];if(!aid||(!files.length&&!df.length))return;ALBPEND.fail=[];ALBPEND.dfail=[];await albRun(aid,files,df)}
async function albEditSave(aid){
  const name=$("#an").value.trim(),date=$("#ad").value;
  if(!name||!date){$("#mm").textContent="الاسم والتاريخ مطلوبين";return}
  const r=await sb.from("event_albums").update({name,event_date:date}).eq("id",aid);
  if(r.error){$("#mm").textContent=r.error.message;return}
  S.modal=null;await load();render();toast("اتحفظ التعديل ✓","ok");
}
async function albDelPhoto(pid){
  if(!confirm("حذف الصورة؟ تقدر تستعيدها من 🗑 المحذوفات"))return;
  const p=(D.albPhotos||[]).find(x=>x.id===pid);if(!p)return;
  try{await trashPut("photo","صورة من "+((D.albums.find(a=>a.id===p.album_id)||{}).name||""),{photos:[p]})}catch(e){return alert(e.message)}
  const r=await sb.from("event_photos").delete().eq("id",pid);if(r.error)return alert(r.error.message);
  S.modal=null;await load();render();
}
async function albDelAlbum(aid){
  if(!confirm("حذف الفعالية وكل صورها؟ تقدر تستعيدها من 🗑 المحذوفات"))return;
  const al=D.albums.find(x=>x.id===aid),ps=(D.albPhotos||[]).filter(p=>p.album_id===aid);
  try{await trashPut("album",al?al.name:"فعالية",{albums:al?[al]:[],photos:ps})}catch(e){return alert(e.message)}
  const r=await sb.from("event_albums").delete().eq("id",aid);if(r.error)return alert(r.error.message);
  S.alb=null;S.modal=null;await load();render();
}
function photosView(){
  const g=COM.includes(S.pg)?S.pg:COM[0],grp=c=>D.members.filter(m=>m.committee===c);
  PH=grp(g).map(m=>({n:m.name,u:m.avatar_url,id:m.id})).concat(g==="Board"?D.board.filter(b=>!grp("Board").some(m=>m.id===b.member_id)).map(b=>({n:b.name,u:bPhoto(b)})):[]);
  return`<div class="tabs">${COM.map(c=>`<button class="${c===g?"on":""}" onclick="S.pg='${c}';render()">${c} (${grp(c).filter(m=>m.avatar_url).length}/${grp(c).length})</button>`).join("")}</div>
  ${(()=>{const k=S.phsrt||"def";if(k==="name")PH.sort((a,b)=>nm(a.n).localeCompare(nm(b.n),"ar"));else if(k==="miss")PH.sort((a,b)=>(a.u?1:0)-(b.u?1:0));else if(k==="has")PH.sort((a,b)=>(b.u?1:0)-(a.u?1:0));else if(k==="score"){const sc=x=>{const m=x.id&&D.members.find(z=>z.id===x.id);return m?score(m):-1};PH.sort((a,b)=>sc(b)-sc(a))}return sortBar("phsrt",[["def","الافتراضي"],["name","الاسم"],["score","التقييم ↓"],["miss","ناقص صورة أولًا"],["has","عنده صورة أولًا"]],k)})()}
  <div class="grid3">${PH.map((x,i)=>`<div class="card" style="padding:8px;text-align:center;cursor:${x.u?"pointer":"default"}" ${x.u?`onclick="S.modal={t:'photo',i:${i}};render()"`:""}>${x.u?imgT(x.u,"","width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block"):`<div class="av" style="width:100%;height:auto;aspect-ratio:1;border-radius:12px;font-size:28px">${esc((x.n||"?")[0])}</div>`}<div style="font-size:12px;margin-top:6px">${esc(nm(x.n))}</div>${x.id&&isAdm()?`<label class="btn g" style="margin:6px 0 0;padding:5px 8px;font-size:12px;color:var(--tx);display:block" onclick="event.stopPropagation()">📷 ${x.u?"تغيير":"رفع"}<input type="file" hidden accept="image/*" onchange="adminAvatar('${x.id}',this.files[0]);this.value=''"></label>`:""}</div>`).join("")||'<p class="mu">لا يوجد.</p>'}</div>`;
}
function announceView(){const all=[...new Set(D.members.flatMap(m=>months(m)))].sort().reverse();
  return`<div class="card"><b>📢 إعلان تقييم الشهر</b><p class="mu">تقييمات أي شهر بتفضل مخفية عن الأعضاء لحد ما تعلنها من هنا، وبتظهر لكل الأعضاء في نفس الوقت.</p>${all.map(k=>{const on=D.ann.includes(k),n=D.members.filter(m=>m.rec[k]).length;return`<div class="lb"><span style="flex:1"><b>${ml(k)}</b> <span class="mu">· ${n} تقييم من ${D.members.length}</span></span>${on?`<span class="pill up">معلن</span><button class="g" onclick="announce('${k}',false)">سحب الإعلان</button>`:`<span class="pill st">غير معلن</span><button class="g" onclick="annReady('${k}')">🧭 جاهزية</button><button onclick="annReady('${k}')">📢 إعلان</button>`}</div>`}).join("")||'<p class="mu">سجّل تقييمات أولاً.</p>'}</div>`;}
function adminView(){
  const pend=D.signups.filter(s=>s.status==="pending").length,chgN=(D.chg||[]).filter(x=>x.status==="pending").length;
  const tabs=[["home","الرئيسية"],["members","الأعضاء"],["req","🆕 الطلبات"+(pend+chgN?` (${pend+chgN})`:"")],["committees","اللجان"],["evals","📊 التقييمات"],["dash","لوحة الشرف"],["announce","📢 الإعلان"],["bc","📣 رسالة جماعية"],["seen","👁 الدخول"],["hr","✅ تسجيلات HR"],["hrmap","🔗 توزيع HR"],["events","📅 الأحداث"],["tasks","📝 التاسكات"],["axes","💚 لأهلنا"],["bello","💙 بيلو"],["mod","🛡️ رقابة"],["att","📋 سجل الحضور"],["security","🛡 الأمان"],["sheets","🔗 مزامنة الشيتات"],["phones","📱 أرقام التليفونات"],["board","🏛 البورد"],["photos","🖼 الصور"],["albums","📸 صور الفعاليات"],["birthdays","🎂 أعياد الميلاد"],["cards","📄 الكروت"],["trash","🗑 المحذوفات"],["designs","🎨 الديزاينات"]];
  const sc=D.members.map(score),avg=sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):0;
  let sub="";
  if(S.tab==="chat")sub="";else if(S.tab==="home")sub=ckMemberCard()+homeView();
  else if(S.tab==="members")sub=`<div class="row" style="margin-bottom:12px"><button onclick="S.modal={t:'mem'};render()">➕ عضو جديد</button><button class="g" onclick="S.modal={t:'imp'};render()">⬆ استيراد</button><button class="g" onclick="S.modal={t:'flimp'};S.flImp=null;render()">🔗 استيراد المتابعة</button><button class="g" onclick="backup()">⬇ Excel</button></div>`+(pend?`<div class="card" style="border-color:var(--warn)"><div class="row"><b style="flex:1">🆕 ${pend} طلب تسجيل جديد</b><button onclick="S.tab='req';render()">مراجعة</button></div></div>`:"")+`<div class="grid"><div class="card" style="cursor:pointer" onclick="S.mflt='all';S.mcf='all';S.mq='';render()"><div class="mu">إجمالي الأعضاء</div><div class="big">${D.members.length}</div></div><div class="card" style="cursor:pointer" onclick="navGo('dash')"><div class="mu">متوسط التقييم</div><div class="big">${avg}</div></div></div><div style="height:12px"></div>`+(()=>{const nb=D.members.filter(m=>m.role!=="Board"),bd=D.members.filter(m=>m.role==="Board"),cs=comms().filter(c=>nb.some(m=>m.committee===c)),cf=cs.includes(S.mcf)||S.mcf==="__b"?S.mcf:"all";return`<div class="tabs"><button class="${cf==="all"?"on":""}" onclick="S.mcf='all';render()">الكل (${nb.length})</button>${cs.map(c=>`<button class="${cf===c?"on":""}" onclick="S.mcf='${esc(c)}';render()">${esc(c)} (${nb.filter(m=>m.committee===c).length})</button>`).join("")}${bd.length?`<button class="${cf==="__b"?"on":""}" onclick="S.mcf='__b';render()">🏛 البورد (${bd.length})</button>`:""}</div><div class="row" style="gap:8px;margin:10px 0;flex-wrap:wrap"><input id="mq" placeholder="🔎 بحث بالاسم أو اللجنة أو الدور" value="${esc(S.mq||"")}" oninput="S.mq=this.value;$('#mlist').innerHTML=mlistHtml()" style="flex:1;min-width:160px"><select onchange="S.mflt=this.value;render()">${[["all","كل الأعضاء"],["need","محتاجين متابعة (أقل من 75% أو نازل)"],["warn","عندهم إنذارات"],["low","تقدير C أو أقل (آخر شهر)"],["noeval","مالهومش تقييم آخر شهر"]].map(([v,t])=>`<option value="${v}" ${(S.mflt||"all")===v?"selected":""}>${t}</option>`).join("")}</select><select onchange="S.msrt=this.value;render()">${MSRT.map(([v,t])=>`<option value="${v}" ${(S.msrt||"name_asc")===v?"selected":""}>${t}</option>`).join("")}</select></div>${tvSeg()}<div id="bulkbar">${bulkHtml()}</div><div id="mlist">${mlistHtml()}</div>`})();
  else if(S.tab==="evals")sub=evalsView();
  else if(S.tab==="events")sub=dupCard()+eventsView();
  else if(S.tab==="tasks")sub=tasksView();
  else if(S.tab==="axes")sub=axesView();
  else if(S.tab==="bello")sub=belloView();
  else if(S.tab==="mod")sub=modView();
  else if(S.tab==="att")sub=attView();
  else if(S.tab==="security")sub=secView();
  else if(S.tab==="sheets")sub=sheetsView();
  else if(S.tab==="phones")sub=phonesView();
  else if(S.tab==="bc")sub=bcView();
  else if(S.tab==="req")sub=reqView();
  else if(S.tab==="committees")sub=comReportCard()+comms().map((c,ci)=>{
    const all=D.members.filter(m=>m.committee===c),cnt={};all.forEach(m=>Object.keys(m.rec||{}).forEach(k=>cnt[k]=(cnt[k]||0)+1));
    const mos=Object.keys(cnt).sort().reverse(),sel=(S.comMo||{})[c],mo=cnt[sel]?sel:mos[0];
    const sc=m=>mo&&m.rec&&m.rec[mo]?mscore(m.rec[mo],c):null;
    const r=[...all].sort((a,b)=>(sc(b)??-1)-(sc(a)??-1)),rated=r.filter(m=>sc(m)!=null),a=rated.length?Math.round(rated.reduce((s,m)=>s+sc(m),0)/rated.length):0,rank=[...new Set(rated.map(sc))];
    return`<div class="card"><div class="row" style="justify-content:space-between"><b>لجنة ${esc(c)}</b><span class="mu">${r.length} أعضاء · متوسط ${a}</span></div>${mos.length?`<div class="row" style="gap:8px;margin:8px 0;flex-wrap:wrap"><select id="dcm_${ci}" style="flex:1;min-width:150px;margin:0" onchange="comPick(${ci},this.value)">${mos.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)} (${cnt[k]} تقييم)</option>`).join("")}</select><button class="g" style="color:#fca5a5" onclick="delComMonth(${ci})">🗑 حذف تقييم الشهر للجنة كلها</button></div>`:""}${r.map(m=>{const v=sc(m);return`<div class="lb"><span>${v==null?"—":rank.indexOf(v)+1}</span>${avatar(m)}<span style="flex:1">${esc(nm(m.name))}</span>${v==null?'<span class="mu">مفيش تقييم</span>':`<b>${v}</b>`}</div>`}).join("")}</div>`}).join("")||'<p class="mu">أضف أعضاء أولاً.</p>';
  else if(S.tab==="dash"){const wl=D.members.map(m=>[m,wc(m)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    sub=`<div class="card"><b>🏆 أفضل 5 في الفريق</b>${top5List().map((m,i)=>`<div class="lb"><span style="flex:1"><b>${denseRank(top5List())[i]}.</b> ${esc(nm(m.name))} <span class="mu">· ${esc(m.committee)}</span></span>${trend(delta(m))}<b>${score(m)}</b></div>`).join("")}</div>
    <div class="card"><b>⚠️ يحتاجون متابعة (أقل من 75% أو في النازل)</b>${D.members.filter(m=>m.role!=="Board"&&(score(m)/maxS(m.committee)<0.75||delta(m)<=-5)).map(m=>`<div class="lb"><span style="flex:1">${esc(nm(m.name))}</span>${trend(delta(m))}<b>${score(m)}</b></div>`).join("")||'<p class="mu">لا أحد 👏</p>'}</div>
    <div class="card"><b>🚨 الإنذارات</b>${wl.map(([m,n])=>`<div class="lb"><span style="flex:1">${esc(nm(m.name))} <span class="mu">· ${esc(m.committee)}</span></span><span class="pill dn">${n}</span></div>`).join("")||'<p class="mu">لا توجد إنذارات.</p>'}</div>`;}
  else if(S.tab==="announce")sub=announceView();
  else if(S.tab==="seen")sub=seenView();
  else if(S.tab==="hr")sub=hrView();
  else if(S.tab==="hrmap")sub=lateCard()+hrMapView();
  else if(S.tab==="board")sub=boardAdminView();
  else if(S.tab==="designs")sub=designsView();
  else if(S.tab==="albums")sub=albumsView();else if(S.tab==="birthdays")sub=bdayView();else if(S.tab==="cards")sub=cardsView();else if(S.tab==="trash")sub=trashView();else sub=photosView();
  return topbar()+tabBar(tabs)+sub;
}


/* رجوع من المحادثة المفتوحة جوه التابات (زرار الشاشة وزرار الموبايل) */
function subOpen(){try{if(!(history.state&&history.state.sub))history.pushState({tab:S.tab,sub:1},"")}catch(e){}}
function subClose(){const had=history.state&&history.state.sub;S.blt=null;S.mdt=null;D.blTh=null;D.mdTh=null;render();if(had){_ign++;try{history.back()}catch(e){_ign--}}}
/* ============ تاب الرقابة (الأدمن): شاتات خاصة + بلاغات + سجل ============ */
let MD_LOAD=false;
async function loadMd(){
  const [a,b,c]=await Promise.all([sb.rpc("dm_admin_rooms"),sb.rpc("chat_reports_list"),sb.rpc("audit_list",{p_limit:300})]);
  D.md={ok:true,dms:a.data||[],rp:b.data||[],au:c.data||[],err:(a.error||b.error||c.error||{}).message||""};render()}
const MD_ACT={kb_insert:"أضاف معلومة لبيلو",kb_update:"عدّل معلومة لبيلو",kb_delete:"مسح معلومة من بيلو",group_insert:"أنشأ مجموعة",group_delete:"مسح مجموعة",member_add:"أضاف عضو",member_delete:"مسح عضو",member_update:"عدّل بيانات عضو",dm_view:"فتح محادثة خاصة",bello_view:"فتح محادثة بيلو",report_done:"قفل بلاغ",bello_voice:"بعت رسالة صوتية لبيلو",bello_voice_reply:"بيلو رد بصوت",bello_live:"مكالمة لحظية مع بيلو",bello_undo_last:"تراجع عن أوامر بيلو"};
function mdDetail(x){
  const d=x.detail||{};
  if(x.action==="dm_view"&&d.names)return d.names.join(" ↔ ");
  if(x.action==="bello_view"&&d.name)return d.name;
  if(x.action==="bello_voice")return(d.seconds||0)+" ثانية"+(d.chars?" · النص "+d.chars+" حرف":"");
  if(x.action==="bello_voice_reply")return(d.seconds||0)+" ثانية";
  if(x.action==="bello_live")return(d.seconds||0)+" ثانية · "+(d.turns||0)+" رسالة";
  if(x.action==="member_update")return["role","committee","is_admin"].filter(k=>d[k]&&String(d[k][0])!==String(d[k][1])).map(k=>({role:"الدور",committee:"اللجنة",is_admin:"أدمن"}[k])+": "+d[k][0]+" ← "+d[k][1]).join(" | ");
  return""}
function modView(){
  if(!D.md||!D.md.ok)return`<div class="card"><p class="mu">بحمّل…</p></div>`;
  const B=D.md,sec=S.mds||"dm",open=B.rp.filter(x=>x.status==="open").length;
  const top=`<div class="row" style="justify-content:space-between;margin-bottom:10px"><b style="font-size:18px">🛡️ الرقابة</b><button class="g" onclick="D.md=null;render()">🔄 تحديث</button></div>`;
  const err=B.err?`<div class="card" style="border-color:#ef4444"><b>مشكلة في التحميل</b><p class="mu">${esc(B.err)}<br>لو دي أول مرة، شغّل ملف dm_private.sql في Supabase.</p></div>`:"";
  const note=`<p class="mu" style="font-size:12px;margin:0 0 8px">🔍 أي فتح لمحادثة خاصة بيتسجّل في السجل باسمك، والأعضاء متنبّهين إن الإدارة ممكن تراجع الشاتات الخاصة.</p>`;
  const tabs=[["dm","💬 الشاتات الخاصة ("+B.dms.length+")"],["rp","🚩 بلاغات"+(open?" ("+open+")":"")],["au","📜 السجل"]];
  const bar=`<div class="tabs">${tabs.map(([k,l])=>`<button class="${sec===k?"on":""}" onclick="S.mds='${k}';S.mdt=null;render()">${l}</button>`).join("")}</div>`;
  return top+err+note+bar+(sec==="dm"?mdDmHtml(B):sec==="rp"?mdRpHtml(B):mdAuHtml(B))}
function mdDmHtml(B){
  if(S.mdt){
    const th=D.mdTh&&D.mdTh.room===S.mdt?D.mdTh:null,m=B.dms.find(x=>x.room===S.mdt);
    const head=`<div class="row" style="margin-bottom:10px"><button class="g" onclick="event.stopPropagation();subClose()">← رجوع</button><b>${m?esc(nm2(m.a_name))+" ↔ "+esc(nm2(m.b_name)):""}</b></div>`;
    if(!th)return head+`<div class="card"><p class="mu">بحمّل المحادثة…</p></div>`;
    if(th.err)return head+`<div class="card"><p class="mu">${esc(th.err)}</p></div>`;
    const nmOf=id=>m?(id===m.a_id?m.a_name:id===m.b_id?m.b_name:""):"";
    return head+(th.rows.length?`<div class="card" style="padding:8px 10px">${th.rows.map(x=>`<div class="bl-m ${m&&x.mid===m.a_id?"u":"a"}"><div class="bl-n">${esc(nm2(nmOf(x.mid)))}</div>${x.deleted?`<i>🚫 رسالة محذوفة</i>`:esc(x.body)}<span class="bl-t">${ntAgo(x.at)}</span></div>`).join("")}</div>`:emptyCard("💬","المحادثة فاضية",""))}
  return B.dms.length?B.dms.map(m=>`<div class="card" style="padding:10px;margin:6px 0;cursor:pointer" onclick="mdOpen('${m.room}')"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b>${esc(nm2(m.a_name))} ↔ ${esc(nm2(m.b_name))}</b><span class="pill up">${m.n} رسالة</span></div><div class="mu" style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.last_body||"")}</div><div class="mu" style="font-size:11px">${ntAgo(m.last_at)}</div></div>`).join(""):emptyCard("💬","مفيش شاتات خاصة لسه","")}
async function mdOpen(room){S.mdt=room;D.mdTh=null;subOpen();render();const r=await sb.rpc("dm_admin_thread",{p_room:room,p_limit:300});D.mdTh={room,rows:r.data||[],err:r.error?r.error.message:""};render()}
function mdRpHtml(B){
  return B.rp.length?B.rp.map(x=>`<div class="card" style="padding:10px;margin:6px 0;${x.status==="done"?"opacity:.6":""}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b>${esc(nm2(x.reporter_name||"؟"))} ← ${esc(nm2(x.reported_name||"؟"))}</b><span class="pill ${x.status==="open"?"st":"up"}">${x.status==="open"?"مفتوح":"تم"}</span></div><div style="margin:4px 0"><b>السبب:</b> ${esc(x.reason)}</div><div class="mu" style="white-space:pre-wrap">${esc(x.snippet||"")}</div><div class="mu" style="font-size:11px;margin:4px 0">${ntAgo(x.created_at)}</div><div class="row" style="gap:6px">${x.room.indexOf("d:")===0?`<button class="g" onclick="S.mds='dm';mdOpen('${x.room}')">💬 افتح المحادثة</button>`:""}${x.status==="open"?`<button class="g" onclick="mdDone('${x.id}')">✓ تم التعامل</button>`:""}</div></div>`).join(""):emptyCard("🚩","مفيش بلاغات","")}
async function mdDone(id){const x=await sb.rpc("chat_report_done",{p_id:id});if(x.error){toast(x.error.message,"bad");return}D.md=null;render()}
function mdAuHtml(B){
  return B.au.length?B.au.map(x=>`<div class="card" style="padding:9px 12px;margin:5px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b>${esc(nm2(x.actor_name||"النظام"))}</b><span class="mu" style="font-size:11px">${ntAgo(x.at)}</span></div><div>${esc(MD_ACT[x.action]||x.action)}${x.target?` · <b>${esc(x.target.indexOf("d:")===0||x.target.indexOf("ai:")===0?"":x.target)}</b>`:""}</div><div class="mu" style="font-size:12px">${esc(mdDetail(x))}</div></div>`).join(""):emptyCard("📜","السجل فاضي","")}
/* ============ تاب بيلو (الأدمن): معلومات + متابعة محادثات الأعضاء معاه ============ */
let BL_LOAD=false;
async function loadBl(){
  const [k,r,m,g,uu,ll]=await Promise.all([
    sb.from("ai_knowledge").select("*").order("sort").order("created_at"),
    sb.rpc("bello_admin_recent",{p_limit:400}),
    sb.rpc("bello_admin_members"),
    sb.from("bello_admins").select("member_id"),
    sb.rpc("ai_usage_today"),sb.rpc("ai_limits_all")]);
  D.bl={ok:true,kb:k.data||[],recent:r.data||[],mem:m.data||[],ag:g.data||[],agErr:g.error?g.error.message:"",use:uu.data||[],lims:ll.data||[],useErr:uu.error?uu.error.message:"",err:(k.error||r.error||m.error||{}).message||""};
  render()}
const blNorm=s=>String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();
const BL_STOP=new Set(("في من على علي الى إلى ال ايه إيه اية ازاي إزاي ليه ليش هو هي هم انا أنا انت أنت ده دي دا دول اللي الي عن مع لو بس كان كانت كل يعني عايز عاوز عايزه عاوزه ممكن طيب لا اه ايوه يا هل ما ماذا كيف لماذا بيلو مساعد لسه لسة هنا هناك بعد قبل زي اكتر أكتر تاني ثاني كده كدا عشان علشان حاجه حاجة شوية فين امتى إمتى مين كام قولي قولى عايزة اعرف هو هيا انتا").split(/\s+/).map(blNorm));
function blKeywords(rows){
  const c=new Map(),disp=new Map();
  rows.forEach(r=>{const seen=new Set();String(r.body||"").replace(/@\S+/g," ").split(/[^\u0621-\u063A\u0641-\u064A\u064B-\u0652a-zA-Z0-9]+/).forEach(w0=>{
    const w=blNorm(w0);if(w.length<3||BL_STOP.has(w)||/^\d+$/.test(w)||seen.has(w))return;seen.add(w);c.set(w,(c.get(w)||0)+1);if(!disp.has(w))disp.set(w,w0.replace(/[\u064B-\u0652]/g,""))})});
  return [...c.entries()].filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"ar")).slice(0,24).map(([k,n])=>({k,n,d:disp.get(k)||k}))}
function belloView(){
  if(!D.bl||!D.bl.ok)return`<div class="card"><p class="mu">بحمّل بيانات بيلو…</p></div>`;
  const B=D.bl,sec=S.bls||"kb",unans=B.recent.filter(x=>!x.answered).length;
  const top=`<div class="row" style="justify-content:space-between;margin-bottom:10px"><b style="font-size:18px">💙 بيلو</b><button class="g" onclick="D.bl=null;render()">🔄 تحديث</button></div>`;
  const err=B.err?`<div class="card" style="border-color:#ef4444"><b>مشكلة في التحميل</b><p class="mu">${esc(B.err)}<br>لو دي أول مرة، شغّل ملف full_setup.sql في Supabase.</p></div>`:"";
  const stats=`<div class="grid3" style="margin-bottom:10px"><div class="card" style="text-align:center"><div class="big">${B.mem.length}</div><div class="mu">عضو كلّموه</div></div><div class="card" style="text-align:center"><div class="big">${B.recent.length}</div><div class="mu">سؤال (آخر 400)</div></div><div class="card" style="text-align:center"><div class="big" style="${unans?"color:var(--warn)":""}">${unans}</div><div class="mu">من غير رد</div></div></div>`;
  const tabs=[["kb","📚 معلومات بيلو ("+B.kb.length+")"],["q","❓ بيسألوه في إيه"],["m","👥 المحادثات ("+B.mem.length+")"],["ag","👑 أدمن بيلو ("+(B.ag||[]).length+")"],["u","📊 الاستهلاك"]];
  const bar=`<div class="tabs">${tabs.map(([k,l])=>`<button class="${sec===k?"on":""}" onclick="S.bls='${k}';render()">${l}</button>`).join("")}</div>`;
  return top+err+blSafe(()=>blUWarn(B))+stats+bar+(sec==="kb"?blKbHtml(B):sec==="q"?blQHtml(B):sec==="ag"?blAgHtml(B):sec==="u"?blSafe(()=>blUHtml(B)):blMHtml(B))}
/* ---- استهلاك Gemini (اليوم بتوقيت المحيط الهادي PT زي حصص Google) ---- */
function blSafe(f){try{return f()}catch(e){console.error(e);return`<div class="card"><p class="mu">⚠️ ${esc(String(e&&e.message||e))}</p></div>`}}
function blUAgg(B){
  const by={};
  for(const x of B.use||[]){const o=by[x.model]||(by[x.model]={model:x.model,n:0,lim:0,kinds:[],rpd:x.rpd||0});o.n+=x.n;o.lim+=x.limited;o.kinds.push(x.kind+" "+x.n);if(x.rpd)o.rpd=x.rpd}
  return Object.values(by).sort((a,b)=>b.n-a.n)}
function blUWarn(B){
  const w=blUAgg(B).filter(o=>o.lim>0||(o.rpd&&o.n>=o.rpd*.8));
  if(!w.length)return"";
  return`<div class="card" data-nt style="border-color:var(--warn);margin-bottom:10px"><b>⚠️ ${esc(L2("قرّبت من حد Gemini المجاني","You're close to the Gemini free limit"))}</b><div class="mu" dir="auto">${w.map(o=>esc(o.model)+": "+o.n+(o.rpd?" / "+o.rpd:"")+(o.lim?" — "+esc(L2("اترفض "+o.lim+" مرة","rejected "+o.lim+"×")):"")).join("<br>")}</div></div>`}
function blUHtml(B){
  const rows=blUAgg(B);
  const list=rows.length?rows.map((o,i)=>{
    const p=o.rpd?Math.min(100,Math.round(o.n/o.rpd*100)):0,col=o.lim>0||p>=90?"var(--bad)":p>=70?"var(--warn)":"var(--ok)";
    return`<div class="card" data-nt style="margin-bottom:8px"><div class="row" style="justify-content:space-between"><b dir="ltr">${esc(o.model)}</b><span>${o.n}${o.rpd?" / "+o.rpd:""}</span></div>${o.rpd?`<div style="height:8px;border-radius:4px;background:rgba(127,127,127,.2);margin:8px 0"><div style="height:100%;width:${p}%;border-radius:4px;background:${col}"></div></div>`:`<div class="mu" style="margin:6px 0">${esc(L2("مفيش حد يومي متسجّل للموديل ده","No daily limit set for this model"))}</div>`}<div class="mu" dir="ltr">${esc(o.kinds.join(" · "))}${o.lim?" · rejected "+o.lim:""}</div><div class="row" style="margin-top:8px;gap:6px"><input type="number" min="0" inputmode="numeric" id="blu-${i}" placeholder="${esc(L2("الحد اليومي","Daily limit"))}" value="${o.rpd||""}" style="max-width:130px"><button class="g" onclick="blLimSave(${esc(JSON.stringify(o.model))},'blu-${i}')">${esc(L2("حفظ الحد","Save limit"))}</button></div></div>`}).join(""):`<div class="card" data-nt><p class="mu">${esc(B.useErr?L2("شغّل bello_v2.sql في Supabase عشان العدّاد يشتغل.","Run bello_v2.sql in Supabase to enable the meter."):L2("لسه مفيش استهلاك متسجّل النهارده.","No usage recorded today yet."))}</p></div>`;
  const add=`<div class="card" data-nt><b>${esc(L2("حد يومي لموديل جديد","Daily limit for a model"))}</b><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input id="blu-new-m" dir="ltr" placeholder="model id" style="flex:1;min-width:150px"><input id="blu-new-r" type="number" min="0" inputmode="numeric" placeholder="${esc(L2("الحد","Limit"))}" style="max-width:100px"><button class="g" onclick="blLimSave(($('#blu-new-m')||{}).value||'','blu-new-r')">${esc(L2("إضافة","Add"))}</button></div><p class="mu" style="margin:8px 0 0">${esc(L2("الأرقام من طلبات بيلو والشات العام. اليوم بيتحسب بتوقيت المحيط الهادي (PT) زي حصص Google، والحد اللي بتكتبه بتاخده من AI Studio.","Counts come from Bilo and the group chat. The day follows Pacific Time like Google's quotas; take each limit from AI Studio."))}</p></div>`;
  return list+add}
window.blLimSave=async function(model,id){
  const v=parseInt((($("#"+id)||{}).value)||"0",10)||0;
  const x=await sb.rpc("ai_limit_set",{p_model:model,p_rpd:v});
  if(x.error){toast(x.error.message,"bad");return}
  toast(L2("اتحفظ","Saved"));D.bl=null;render()};
function blAgHtml(B){
  const ag=B.ag||[],ids=new Set(ag.map(x=>x.member_id)),cand=D.members.filter(m=>m.is_admin&&!ids.has(m.id));
  const ex=["ضيف نزول يوم الخميس الجاي اسمه نزول المنصورة لكل اللجان","سجّل حضور أحمد محمود ومريم علي في نزول الخميس","اعمل فورم تسجيل للنزول فيه الاسم والمواصلات وعدد أماكن 40","فيه كام واحد سجّل في فورم النزول؟ ونزّلي الردود CSV","ضيف تاسك للـ PR اسمه تصميم بوستر ديدلاينه بعد 3 أيام","ابعت إشعار لكل HR إن الاجتماع اتأجل لبكرة","امسح نزول الأسبوع اللي فات (هيطلب تأكيد)"];
  return`<div class="card"><b>👑 أدمن بيلو</b><p class="mu" style="margin:6px 0 10px">الأسماء دي بس تقدر تدّي بيلو أوامر تنفيذ على الموقع من محادثته الخاصة: أحداث ونزولات وتاسكات، تسجيل حضور، فورمز وردودها، إشعارات، وتصدير ملفات CSV. لازم يكون العضو أدمن في الموقع.</p>${B.agErr?`<p class="mu" style="color:#ef4444">${esc(/relation|schema/i.test(B.agErr)?"شغّل ملف forms.sql الأول":B.agErr)}</p>`:""}${ag.length?ag.map(x=>{const m=D.members.find(y=>y.id===x.member_id)||{};return`<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(m.name||"عضو")}</b> <span class="mu">${esc(m.committee||"")}</span></span><button class="g d" onclick="blAgDel('${x.member_id}')">إزالة</button></div>`}).join(""):'<p class="mu">لسه ما حطيتش حد — بيلو مش هينفّذ أوامر لحد.</p>'}<div class="row" style="margin-top:12px;gap:8px"><select id="bl-ag" style="flex:1">${cand.map(m=>`<option value="${m.id}">${esc(m.name)} — ${esc(m.committee||"")}</option>`).join("")||'<option value="">مفيش أدمن تاني</option>'}</select><button onclick="blAgAdd()">إضافة</button></div></div>
  <div class="card"><b>💡 أمثلة أوامر (اكتبها لبيلو في شات بيلو)</b><ul style="margin:8px 0 0;padding-inline-start:18px;line-height:1.9">${ex.map(e=>`<li>${esc(e)}</li>`).join("")}</ul></div>
  <div class="card"><b>⚙️ التشغيل</b><p class="mu" style="margin:6px 0 0;line-height:1.8">لازم الـ Edge Function <code>bello-agent</code> تكون منشورة، وبتستخدم نفس سيكريتات Gemini بتاعة بيلو (<code>GEMINI_API_KEY</code> و<code>GEMINI_MODEL</code> و<code>GEMINI_FALLBACK_MODEL</code>). العمليات الخطيرة (المسح، إشعار لأكتر من 20 عضو) بيطلب تأكيد منك الأول، وكل عملية بتتسجّل في سجل الأدمن.</p></div>`}
async function blAgAdd(){const v=(document.getElementById("bl-ag")||{}).value;if(!v)return;const r=await sb.from("bello_admins").insert({member_id:v,added_by:me.id});if(r.error){toast(/relation|schema/i.test(r.error.message)?"شغّل ملف forms.sql الأول":r.error.message,"bad");return}toast("اتضاف أدمن بيلو ✓","ok");D.bl=null;window.BL_AGENT=undefined;chtAgentCheck&&chtAgentCheck();render()}
async function blAgDel(id){if(!confirm("تشيل الأدمن ده من أدمن بيلو؟"))return;const r=await sb.from("bello_admins").delete().eq("member_id",id);if(r.error){toast(r.error.message,"bad");return}D.bl=null;window.BL_AGENT=undefined;chtAgentCheck&&chtAgentCheck();render()}
function blKbHtml(B){
  const ed=S.ble?B.kb.find(x=>x.id===S.ble):null;
  const form=`<div class="card"><b>${ed?"✏️ تعديل معلومة":"➕ معلومة جديدة لبيلو"}</b>
  <label>العنوان (مثال: ميعاد الاجتماع، سياسة الغياب)</label><input id="bl-t" maxlength="120" value="${esc(ed?ed.title:"")}">
  <label>المعلومة</label><textarea id="bl-b" class="bl-ta" rows="5" maxlength="3000">${esc(ed?ed.content:"")}</textarea>
  <div class="row" style="margin-top:10px"><button onclick="blSave()">${ed?"حفظ التعديل":"إضافة"}</button>${ed?`<button class="g" onclick="S.ble=null;render()">إلغاء</button>`:""}</div>
  <p class="mu" style="font-size:12px;margin:8px 0 0">⚠️ بيلو ممكن يقول أي معلومة هنا لأي عضو يسأله، فما تكتبش حاجة سرية. بيلو بيقرا أول 40 معلومة بس (عندك ${B.kb.length}).</p></div>`;
  const list=B.kb.length?B.kb.map(k=>`<div class="card"><b>${esc(k.title)}</b><div style="white-space:pre-wrap;margin:6px 0;line-height:1.7">${esc(k.content)}</div><div class="row" style="gap:6px"><button class="g" onclick="blEdit('${k.id}')">✏️ تعديل</button><button class="g d" onclick="blDel('${k.id}')">🗑 مسح</button></div></div>`).join(""):emptyCard("📚","لسه مفيش معلومات","اكتب أي حاجة عايز بيلو يعرفها (مواعيد، قواعد، لينكات…) وهيستخدمها في إجاباته.");
  return form+list}
function blQHtml(B){
  const kws=blKeywords(B.recent),k=S.blk||"",kn=blNorm(k);
  const rows=B.recent.filter(r=>!kn||blNorm(r.body).includes(kn));
  const chips=kws.length?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px"><button class="g chip ${k?"":"on"}" style="font-size:12.5px;padding:5px 11px" onclick="S.blk='';render()">الكل</button>${kws.map(w=>`<button class="g chip ${k===w.d?"on":""}" style="font-size:12.5px;padding:5px 11px" onclick="S.blk='${esc(w.d).replace(/'/g,"")}';render()">${esc(w.d)} <b>${w.n}</b></button>`).join("")}</div>`:`<p class="mu">الكلمات الأكتر تكرارًا هتظهر هنا لما الأسئلة تزيد.</p>`;
  const list=rows.length?rows.slice(0,120).map(r=>`<div class="card" style="padding:10px;margin:6px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><a class="lnk" href="javascript:void 0" onclick="S.bls='m';blOpen('${r.mid}')"><b>${esc(nm2(r.mname))}</b> <span class="mu">· ${esc(r.mcommittee||"")}</span></a>${r.answered?"":`<span class="pill st">من غير رد</span>`}</div><div style="margin:4px 0;white-space:pre-wrap;line-height:1.6">${esc(r.body)}</div><div class="mu" style="font-size:11px">${ntAgo(r.at)}</div></div>`).join(""):emptyCard("❓","مفيش أسئلة","لما الأعضاء يكلموا بيلو هتظهر أسئلتهم هنا.");
  return`<p class="mu" style="margin:0 0 8px">الكلمات المتكررة في أسئلة الأعضاء — دوس على كلمة تفلتر.</p>`+chips+list}
function blMHtml(B){
  if(S.blt){const th=D.blTh&&D.blTh.mid===S.blt?D.blTh:null,m=B.mem.find(x=>x.mid===S.blt);
    const head=`<div class="row" style="margin-bottom:10px"><button class="g" onclick="event.stopPropagation();subClose()">← رجوع</button><b>${esc(m?nm2(m.mname):"")}</b><span class="mu">${esc(m?m.mcommittee||"":"")}</span></div>`;
    if(!th)return head+`<div class="card"><p class="mu">بحمّل المحادثة…</p></div>`;
    if(th.err)return head+`<div class="card"><p class="mu">${esc(th.err)}</p></div>`;
    return head+(th.rows.length?`<div class="card" style="padding:8px 10px">${th.rows.map(x=>`<div class="bl-m ${x.kind==="ai"?"a":"u"}">${esc(x.body)}<span class="bl-t">${x.kind==="ai"?"💙 بيلو · ":""}${ntAgo(x.at)}</span></div>`).join("")}</div>`:emptyCard("💬","المحادثة فاضية","")) }
  return B.mem.length?B.mem.map(m=>`<div class="card" style="padding:10px;margin:6px 0;cursor:pointer" onclick="blOpen('${m.mid}')"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><div><b>${esc(nm2(m.mname))}</b> <span class="mu">· ${esc(m.mcommittee||"")}</span></div><span class="pill up">${m.n_user} سؤال</span></div><div class="mu" style="margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.last_q||"")}</div><div class="mu" style="font-size:11px">${ntAgo(m.last_at)}</div></div>`).join(""):emptyCard("👥","لسه حد ما كلّم بيلو","");}
async function blOpen(mid){S.blt=mid;D.blTh=null;subOpen();render();const r=await sb.rpc("bello_admin_thread",{p_member:mid,p_limit:300});D.blTh={mid,rows:r.data||[],err:r.error?r.error.message:""};render()}
async function blSave(){
  const t=($("#bl-t").value||"").trim(),b=($("#bl-b").value||"").trim();
  if(!t||!b){toast("اكتب العنوان والمعلومة","bad");return}
  const x=S.ble?await sb.from("ai_knowledge").update({title:t,content:b}).eq("id",S.ble):await sb.from("ai_knowledge").insert({title:t,content:b,sort:D.bl.kb.reduce((a,k)=>Math.max(a,k.sort||0),0)+1});
  if(x.error){toast(x.error.message,"bad");return}
  S.ble=null;toast("اتحفظت ✓","ok");await loadBl()}
function blEdit(id){S.ble=id;render();window.scrollTo(0,0)}
async function blDel(id){if(!confirm("تمسح المعلومة دي؟"))return;const x=await sb.from("ai_knowledge").delete().eq("id",id);if(x.error){toast(x.error.message,"bad");return}await loadBl()}
/* ============ الإشعارات الإجبارية (Web Push) ============ */
const PUSH_REQUIRED=true;                         // غيّرها false لو عايز تلغي الإجبار
const VAPID_PUBLIC="BAoHW1L-blXmg1uawn6nvQqzXyrZK5MyNlYj8Zp8DTLpH58R3y7Qw9gAVimQ-dYdRt_Kvs7x2-FDm4m4Axnh7gQ"; // المفتاح العام من: npx web-push generate-vapid-keys
let PUSH_SYNC=false;
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isStandalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){return false}};
function pushState(){
  if(isIOS&&!isStandalone())return"install";
  if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window))return"unsupported";
  return Notification.permission==="granted"?"ok":Notification.permission==="denied"?"denied":"ask"}
/* اللي فاتح لينك فورم يملاه من المتصفح عادي من غير ما نطلب منه التثبيت أو الإشعارات */
const FORM_LINK=/[?&]form=[^&]/.test(location.search);let FORM_SEEN=false;
const pushNeeded=()=>{if(!PUSH_REQUIRED||!session||!me||!loaded)return false;
  if(FORM_LINK){if(S.tab==="forms")FORM_SEEN=true;if(!FORM_SEEN||S.tab==="forms")return false}const st=pushState();return st!=="ok"&&!(st==="unsupported"&&S.pushSkip)};
const b64u8=b=>{const p="=".repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function pushSubscribe(){
  if(!/^[A-Za-z0-9_-]{60,}$/.test(VAPID_PUBLIC))return;
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(!sub){try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u8(VAPID_PUBLIC)})}catch(e){const o=await reg.pushManager.getSubscription();if(o){await o.unsubscribe();sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u8(VAPID_PUBLIC)})}else throw e}}
  const j=sub.toJSON();if(!j.endpoint||!j.keys)return;
  const r=await sb.rpc("push_save",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_ua:navigator.userAgent});
  if(r.error)console.warn("push_save",r.error.message)}
async function pushForget(){
  const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();
  if(sub)await sb.rpc("push_remove",{p_endpoint:sub.endpoint})}
async function pushEnable(){
  try{const p=await Notification.requestPermission();if(p==="granted"){PUSH_SYNC=true;await pushSubscribe().catch(e=>console.warn("push",e))}}catch(e){console.warn(e)}
  render()}
function pushGateView(){
  const st=pushState();let ic="🔔",t="فعّل الإشعارات",d="عشان أي رسالة جديدة في الشات أو إشعار من الإدارة توصلك فورًا حتى لو الموقع مقفول.",btn=`<button style="width:100%;padding:13px;font-size:16px" onclick="pushEnable()">🔔 تفعيل الإشعارات</button>`;
  if(st==="install"){ic="📲";t="ثبّت التطبيق الأول";d=`على الآيفون الإشعارات بتشتغل بس لما التطبيق يكون على الشاشة الرئيسية:<ol><li>اضغط زر المشاركة <b>⬆️</b> في Safari</li><li>اختار <b>إضافة إلى الشاشة الرئيسية</b></li><li>افتح التطبيق من الأيقونة الجديدة</li><li>اضغط <b>تفعيل الإشعارات</b> ووافق</li></ol>`;btn=`<button style="width:100%;padding:13px" onclick="location.reload()">فتحت التطبيق؟ حدّث</button>`}
  else if(st==="denied"){ic="🔕";t="الإشعارات متقفلة";d=isIOS?`افتح <b>الإعدادات ← الإشعارات ← YLY Dakahlia</b> وفعّل السماح بالإشعارات، وبعدين ارجع هنا.`:`افتح إعدادات الموقع في المتصفح (أيقونة القفل جنب العنوان) وغيّر <b>الإشعارات</b> إلى <b>سماح</b>، وبعدين ارجع هنا.`;btn=`<button style="width:100%;padding:13px" onclick="location.reload()">فعّلتها؟ جرّب تاني</button>`}
  else if(st==="unsupported"){ic="⚠️";t="المتصفح ده مش بيدعم الإشعارات";d="جرّب تفتح الموقع من Chrome أو Safari محدّث.";btn=`<button style="width:100%;padding:13px" onclick="S.pushSkip=1;render()">كمّل من غير إشعارات</button>`}
  return`<div class="pg"><div class="box"><img class="crest" src="logo.png" alt="YLY"><div style="font-size:44px">${ic}</div><h2 style="margin:6px 0 8px">${t}</h2><div class="mu" style="font-size:14px;line-height:1.8">${d}</div><div style="margin-top:16px">${btn}</div><button class="g" style="margin-top:10px;width:100%" onclick="logout()">تسجيل خروج</button></div></div>`}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&pushNeeded())render()});
/* ---------- تاب التقييمات (الأدمن + هيد HR): تابس لكل لجنة + "كل اللجان" + اختيار الشهر ---------- */
const hhTabs=()=>(!isAdm()&&isHRHead())?[["hrmap","🔗 توزيع HR"],["announce","📢 الإعلان"]]:[];
const evalsTabs=()=>(!isAdm()&&isHRHead())?[["evals","📊 التقييمات"]]:[];
function evalsCols(){
  const isB=m=>m.role==="Board",allowed=isAdm()?COM4:myEvalCom();
  const cols=COM4.filter(c=>allowed.includes(c)&&D.members.some(m=>m.committee===c&&!isB(m))).map(c=>({k:c,t:c,list:D.members.filter(m=>m.committee===c&&!isB(m))}));
  const bl=D.members.filter(isB);
  if((isAdm()||isHRHead())&&bl.length)cols.push({k:"Board",t:"🏛 البورد",list:bl});
  return cols;
}
function evRanks(list,mo){
  const v=list.map(m=>mo&&m.rec[mo]?mscore(m.rec[mo],m.committee):-1),u=[...new Set(v.filter(x=>x>=0))].sort((a,b)=>b-a);
  return new Map(list.map((m,i)=>[m.id,v[i]>=0?u.indexOf(v[i])+1:0]));
}
function evRow(m,mo,rank){
  const v=mo&&m.rec[mo]?mscore(m.rec[mo],m.committee):-1,g=v>=0?grade(v):"",mx=maxS(m.committee);
  return`<div class="card"><div class="row">${rank?`<span class="pill st">#${rank}</span>`:""}${avatar(m)}<div style="flex:1"><b>${esc(nm(m.name))}</b><div class="mu">${esc(m.role||"")}</div></div>${g?`<span class="pill ${"AB".includes(g)?"up":g==="C"?"st":"dn"}">التقدير ${g}</span>`:""}<div class="big" style="font-size:24px">${v>=0?v:"—"}</div></div>
  ${v>=0?`<div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,v/mx*100)}%"></i></div>`:'<div class="mu" style="margin-top:6px">لم يُسجَّل تقييم لهذا الشهر</div>'}
  <div class="row"><span style="flex:1"></span><button class="g" onclick="S.modal={t:'hist',id:'${m.id}'};render()">الشهور</button><button class="g" onclick="S.modal={t:'view',id:'${m.id}'};render()">عرض</button></div></div>`;
}
function evalsView(){
  const cols=evalsCols();
  if(!cols.length)return'<div class="card"><p class="mu" style="margin:0">لا توجد لجان متاحة لك.</p></div>';
  const keys=["all",...cols.map(c=>c.k)],cur=keys.includes(S.evt)?S.evt:"all";
  const pool=cur==="all"?cols.flatMap(c=>c.list):cols.find(c=>c.k===cur).list;
  const opts=[...new Set(pool.flatMap(m=>months(m)))].sort().reverse(),mo=opts.includes(S.evm)?S.evm:(opts[0]||null);
  const ann=mo&&D.ann.includes(mo),bck=S.bcsrt||"score_desc",sc=m=>mo&&m.rec[mo]?mscore(m.rec[mo],m.committee):-1;
  const gOf=m=>{const v=sc(m);return v>0?grade(v):"-"},GF=[["all","الكل"],["A","A"],["B","B"],["C","C"],["D","D"],["F","F"],["-","غير مقيَّم"]],gf=GF.some(x=>x[0]===S.evg)?S.evg:"all";
  const cnt=k=>k==="all"?pool.length:pool.filter(m=>gOf(m)===k).length;
  const tabs=`<div class="tabs" style="flex-wrap:wrap"><button class="${cur==="all"?"on":""}" onclick="S.evt='all';render()">🌐 كل اللجان</button>${cols.map(c=>`<button class="${c.k===cur?"on":""}" onclick="S.evt='${c.k}';render()">${esc(c.t)} (${c.list.length})</button>`).join("")}</div>`;
  const head=`<div class="card">${opts.length?`<label style="margin:0 0 6px">الشهر</label><select onchange="S.evm=this.value;render()">${opts.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}</option>`).join("")}</select> <span class="pill ${ann?"up":"st"}" style="margin-top:8px">${ann?"معلن":"غير معلن · لسه مخفي عن الأعضاء"}</span>`:'<p class="mu" style="margin:0">لا توجد تقييمات مسجلة بعد.</p>'}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${BC_SORT.map(([v,t])=>`<button class="g" style="padding:5px 11px;font-size:12px;${bck===v?"background:var(--pr);color:#fff":""}" onclick="S.bcsrt='${v}';render()">${t}</button>`).join("")}</div>${opts.length?`<label style="margin:10px 0 6px">فلتر التقدير</label><div class="row" style="gap:6px;flex-wrap:wrap">${GF.map(([k,t])=>`<button class="g" style="padding:5px 11px;font-size:12px;${gf===k?"background:var(--pr);color:#fff;border-color:transparent":""}" onclick="S.evg='${k}';render()">${t} (${cnt(k)})</button>`).join("")}</div>`:""}</div>`;
  const sect=(c,withHead)=>{
    const rk=evRanks(c.list,mo),rows=c.list.filter(m=>gf==="all"||gOf(m)===gf).sort(bcCmp(sc)),done=c.list.filter(m=>sc(m)>=0),avg=done.length?Math.round(done.reduce((a,m)=>a+sc(m),0)/done.length*10)/10:"—";
    if(gf!=="all"&&!rows.length)return"";
    return(withHead?`<div class="row" style="margin:16px 0 6px;gap:8px"><b style="font-size:16px">${esc(c.t)}</b><span class="mu">· ${done.length}/${c.list.length} متقيّم · المتوسط ${avg}</span></div>`:"")+rows.map(m=>evRow(m,mo,rk.get(m.id))).join("");
  };
  const body=cur==="all"?cols.map(c=>sect(c,true)).join(""):sect(cols.find(c=>c.k===cur),false);
  return tabs+head+(body||(gf!=="all"?'<div class="card"><p class="mu" style="margin:0">لا يوجد أعضاء بالتقدير ده في الشهر ده.</p></div>':""));
}
function mgrList(mine){
  if(!mine.length)return"";
  const k=S.msort||"name_asc";
  const cmp={name_asc:(a,b)=>nm(a.name).localeCompare(nm(b.name),"ar"),name_desc:(a,b)=>nm(b.name).localeCompare(nm(a.name),"ar"),score_desc:(a,b)=>score(b)-score(a),score_asc:(a,b)=>score(a)-score(b)}[k]||((a,b)=>0);
  const opts=[["name_asc","الاسم ↑"],["name_desc","الاسم ↓"],["score_desc","التقييم ↓"],["score_asc","التقييم ↑"]];
  const bar=`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${opts.map(([v,t])=>`<button class="g" style="padding:5px 11px;font-size:12px;${k===v?"background:var(--pr);color:#fff;border-color:transparent":""}" onclick="S.msort='${v}';render()">${t}</button>`).join("")}</div>`;
  const isB=m=>m.role==="Board",BT="🏛 البورد";
  const hasBoard=isHRHead()&&mine.some(isB);
  const comms=[...new Set(mine.filter(m=>!isB(m)).map(m=>m.committee))].sort();
  const tabsList=[...comms,...(hasBoard?[BT]:[])];
  if(!tabsList.length)return bar;
  const cur=S.mgt&&tabsList.includes(S.mgt)?S.mgt:tabsList[0];
  const inTab=m=>cur===BT?isB(m):(!isB(m)&&m.committee===cur);
  const tabs=`<div class="tabs" style="flex-wrap:wrap">${tabsList.map(t=>`<button class="${t===cur?"on":""}" onclick="S.mq='';S.mgt='${t}';render()">${esc(t)} (${mine.filter(m=>t===BT?isB(m):(!isB(m)&&m.committee===t)).length})</button>`).join("")}</div>`;
  const q=impNorm(S.mq||""),keyOf=m=>isB(m)?BT:m.committee,list=mine.filter(m=>!isB(m)||hasBoard).sort(cmp),mo=curMonth(),isMiss=m=>!(m.rec&&m.rec[mo]),pmiss=list.filter(isMiss).length,mf=!!(S.mgMiss&&pmiss),vis=m=>(q?impNorm(m.name).includes(q):keyOf(m)===cur)&&(!mf||isMiss(m));
  S.mgc=cur;S.mgf=mf;
  const ptot=list.length,pdone=ptot-pmiss,prog=ptot?`<div class="card" style="padding:12px 14px;${pmiss&&new Date().getDate()>=20?"border-color:var(--warn)":""}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>📝 تقييمات ${ml(mo)}: ${pdone} من ${ptot}</b>${pmiss?`<button class="g" style="padding:5px 12px;font-size:12px;white-space:nowrap" onclick="S.mgMiss=!S.mgMiss;render()">${S.mgMiss?"عرض الكل":"الناقصين ("+pmiss+")"}</button>`:`<span class="pill up">✓ كمّلت</span>`}</div><div class="bar" style="margin-top:8px"><i style="width:${pdone/ptot*100}%"></i></div></div>`:"";
  const srch=`<div class="row" style="gap:8px;margin-bottom:8px;flex-wrap:nowrap"><input id="mgq" type="search" placeholder="🔍 ابحث بالاسم…" value="${esc(S.mq||"")}" oninput="mgFilter(this.value)" style="flex:1;margin:0"><span class="mu" id="mgc" style="font-size:12px;white-space:nowrap">${q||mf?list.filter(vis).length+" نتيجة":""}</span></div>`;
  return prog+srch+bar+tabs+list.map(m=>`<div class="mgr" data-x="${isMiss(m)?1:0}" data-n="${esc(impNorm(m.name))}" data-t="${esc(keyOf(m))}" style="${vis(m)?"":"display:none"}">${memberRow(m,false)}</div>`).join("");
}
function mgFilter(v){S.mq=v;const q=impNorm(v);let n=0;document.querySelectorAll(".mgr").forEach(e=>{const ok=(q?e.dataset.n.includes(q):e.dataset.t===S.mgc)&&(!S.mgf||e.dataset.x==="1");e.style.display=ok?"":"none";if(ok)n++});const c=document.getElementById("mgc");if(c)c.textContent=q||S.mgf?n+" نتيجة":""}
function mgrView(){
  const mine=myFollows();
  return topbar()+tabBar([["follow","متابعة الأعضاء"]].concat(evalsTabs(),hhTabs(),[["me","حسابي"],["leaders","👥 المسؤولون"]],isBoardAcc()?[["bcom","📊 لجنتي"]]:[],tkTab(),dTab(),evTab(),phTab(),ctTabs(),tecTab()))+
  (S.tab==="chat"?"":S.tab==="me"?memberView(me,true):S.tab==="leaders"?leadersView(me.committee):S.tab==="tasks"?tasksView():S.tab==="events"&&evOk()?eventsView():S.tab==="designs"&&canDesign()?designsView():S.tab==="photos"&&canDesign()?photosView():S.tab==="albums"&&canDesign()?albumsView():S.tab==="cards"&&ctOk()?cardsView():S.tab==="hrmap"&&isHRHead()?hrMapView():S.tab==="announce"&&isHRHead()?announceView():S.tab==="evals"&&evalsTabs().length?evalsView():S.tab==="tec"&&isSMHead()?tecView():S.tab==="bcom"&&isBoardAcc()?bcomView():`<p class="mu">بتتابع ${mine.length} عضو</p>`+(mgrList(mine)||emptyCard("👥","لسه مفيش أعضاء متابَعين","الأدمن هيحدّدلك الأعضاء اللي هتتابعهم.")));
}

/* ===== التاسكات: تسليم من الأعضاء + مراجعة (قبول / طلب تعديل / رفض نهائي) ===== */
let TK_OFF=0,TK_LOAD=false,TK_SW=false,TK_C=0;const TK_SEEN={},TK_DONE={};
const tkSubs=()=>(D.tk&&D.tk.subs)||[];
const tkNow=()=>Date.now()+TK_OFF;
const tkIsTask=e=>!!(e&&e.kind==="tk"&&e.submit_open&&e.deadline);
const tkDl=e=>new Date(e.deadline).getTime();
const tkSubOf=(eid,mid)=>tkSubs().find(s=>s.event_id===eid&&s.member_id===mid);
const tkEnd=(e,s)=>Math.max(tkDl(e),s&&s.extended_until?new Date(s.extended_until).getTime():0);
const tkOpenFor=(e,s)=>tkNow()<tkEnd(e,s);
const tkHas=s=>!!(s&&((s.content||"").trim()||(s.link||"").trim()));
const tkTab=()=>(me&&!me.is_admin)?[["tasks","📝 التاسكات"]]:[];
/* هيد / فايس اللجنة: يضيف تاسكات للجنته من تاب التاسكات ويراجعها */
const tkHeadCom=()=>me?[...new Set(D.board.filter(b=>b.member_id===me.id&&isHeadPos(b.position)).flatMap(b=>[...bCom(b),...evCom(b)]))].filter(c=>COM4.includes(c)):[];
const tkFormComs=()=>(isAdm()||canEv())?[...COM4]:tkHeadCom();
const tkCanCreate=()=>!!(me&&(isAdm()||canEv()||tkHeadCom().length));
const tkCanReview=()=>!!(me&&(isAdm()||canMark()||tkHeadCom().length));
const tkCanEditTask=e=>!!(me&&(isAdm()||canEv()||(e.created_by===me.id&&tkHeadCom().length)));
const tkRevMems=e=>{const base=evMems(e);if(isAdm()||!me)return base;const hc=tkHeadCom(),ids=new Set(base.map(m=>m.id));return base.concat(D.members.filter(m=>!ids.has(m.id)&&m.id!==me.id&&hc.includes(m.committee)&&evApplies(e,m)))};
const tkLocal=ms=>{const d=new Date(ms),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
const tkDlTxt=ms=>new Date(ms).toLocaleString(LOC,{dateStyle:"medium",timeStyle:"short"});
function tkFmt(ms){if(ms<=0)return"انتهى";const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,"0");return(d?d+" يوم ":"")+p(h)+":"+p(m)+":"+p(x)}
const tkCls=ms=>ms<=0?"z":ms<3*36e5?"r":ms<864e5?"y":"g";
const tkTimer=(e,s)=>{const end=tkEnd(e,s),ms=end-tkNow();return`<span class="tkt ${tkCls(ms)}" data-end="${end}" data-k="${e.id}">${tkFmt(ms)}</span>`};
function tkTick(){
  document.querySelectorAll(".tkt[data-end]").forEach(el=>{const ms=+el.dataset.end-tkNow(),k=el.dataset.k+"|"+el.dataset.end;
    el.textContent=tkFmt(ms);el.className="tkt "+tkCls(ms);
    if(ms>0)TK_SEEN[k]=1;else if(TK_SEEN[k]&&!TK_DONE[k]){TK_DONE[k]=1;setTimeout(()=>{render();if(tkCanReview())tkSweep()},400)}});
  if(S.tab==="tasks"&&D.tk&&D.tk.ok&&++TK_C%45===0)tkRefresh()}
setInterval(tkTick,1000);
async function loadTk(){
  try{const t=await sb.rpc("server_now");if(t&&t.data)TK_OFF=new Date(t.data).getTime()-Date.now()}catch(e){}
  const r=await sb.from("task_subs").select("*");
  D.tk={subs:r.data||[],ok:true,err:r.error?r.error.message:""};
  render();if(!r.error&&tkCanReview())tkSweep()}
async function tkRefresh(){
  if(!session||!me)return;const r=await sb.from("task_subs").select("*");if(r.error)return;
  const sig=a=>JSON.stringify((a||[]).map(x=>[x.id,x.state,x.updated_at,x.extended_until,x.note])),ch=sig(tkSubs())!==sig(r.data);
  D.tk={subs:r.data||[],ok:true,err:""};
  if(ch&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))render()}
/* بعد الديدلاين: اللي ما سلّمش يتسجل له "لم يتم" (صفر) تلقائي، واللي سلّم ينتظر المراجعة */
async function tkSweep(){
  if(TK_SW||!me)return;TK_SW=true;
  try{
    const AM=evAM(),rows=[];
    D.ev.filter(e=>tkIsTask(e)&&tkNow()>=tkDl(e)).forEach(e=>{tkRevMems(e).forEach(m=>{
      const s=tkSubOf(e.id,m.id);
      if(AM[e.id+"|"+m.id]||tkHas(s)||isTomb(m.id,evMo(e.d)))return;
      if(s&&s.extended_until&&tkNow()<new Date(s.extended_until).getTime())return;
      rows.push({event_id:e.id,member_id:m.id,status:"absent",q:null,l:false,by_member:me.id,updated_at:new Date().toISOString()})})});
    if(!rows.length)return;
    const r=await sb.from("attendance").upsert(rows,{onConflict:"event_id,member_id",ignoreDuplicates:true});
    if(r.error){console.warn(r.error.message);return}
    D.att=D.att.concat(rows);
    rows.forEach(x=>{const e=D.ev.find(z=>z.id===x.event_id);if(e)evSyncSoon(x.member_id,evMo(e.d))});
    render()
  }catch(e){console.warn(e)}finally{TK_SW=false}}
function tkNew(){const cs=tkFormComs();S.tkF={id:null,title:"",com:[...cs],st:"link",dl:tkLocal(Date.now()+3*864e5),det:""};render();window.scrollTo(0,0)}
function tkEdit(id){const e=D.ev.find(x=>x.id===id);if(!e)return;S.tkF={id:e.id,title:e.title,com:(e.committees||[]).length?[...e.committees]:[...tkFormComs()],st:e.submit_type||"link",dl:e.deadline?tkLocal(new Date(e.deadline).getTime()):tkLocal(Date.now()+3*864e5),det:e.details||""};render();window.scrollTo(0,0)}
const tkFormCom=c=>{const a=S.tkF.com;S.tkF.com=a.includes(c)?a.filter(x=>x!==c):[...a,c];render()};
function tkFormHtml(){const f=S.tkF;if(!f)return"";const cs=tkFormComs();
  return`<div class="card" style="border-color:var(--pr);margin-bottom:12px"><b>${f.id?"✏️ تعديل التاسك":"➕ تاسك جديد"}</b>
<label>اسم التاسك</label><input value="${esc(f.title)}" oninput="S.tkF.title=this.value" placeholder="مثال: تصميم بوستر الفعالية">
<label>اللجنة</label><div class="row" style="gap:6px;flex-wrap:wrap">${cs.map(c=>`<button type="button" class="g chip ${f.com.includes(c)?"on":""}" onclick="tkFormCom('${c}')">${c}</button>`).join("")}</div>
<label>الديدلاين (التاريخ والوقت)</label><input type="datetime-local" value="${esc(f.dl)}" oninput="S.tkF.dl=this.value">
<label>التسليم يكون على</label><select onchange="S.tkF.st=this.value"><option value="link" ${f.st!=="text"?"selected":""}>🔗 لينك</option><option value="text" ${f.st==="text"?"selected":""}>📝 نص</option></select>
<label>تفاصيل التاسك (اختياري)</label><textarea rows="3" oninput="S.tkF.det=this.value">${esc(f.det||"")}</textarea>
<div id="tkfm" class="mu" style="color:#ef4444;margin-top:6px"></div>
<div class="row" style="margin-top:10px"><button onclick="tkFormSave()">${f.id?"حفظ التعديل":"إنشاء التاسك"}</button><button class="g" onclick="S.tkF=null;render()">إلغاء</button></div></div>`}
async function tkFormSave(){
  const f=S.tkF,m=$("#tkfm");if(!f||!m)return;
  if(!f.title.trim()){m.textContent="اكتب اسم التاسك";return}
  if(!f.com.length){m.textContent="اختار لجنة واحدة على الأقل";return}
  const dl=new Date(f.dl);if(!f.dl||isNaN(dl)){m.textContent="حدد الديدلاين";return}
  const full=(isAdm()||canEv())&&f.com.length===COM4.length;
  const row={kind:"tk",title:f.title.trim(),d:f.dl.slice(0,10),committees:full?[]:f.com,submit_open:true,submit_type:f.st==="text"?"text":"link",deadline:dl.toISOString(),details:(f.det||"").trim()||null},
  old=f.id&&D.ev.find(x=>x.id===f.id),oldMems=old?evAffected(old):[];
  const r=f.id?await sb.from("events").update(row).eq("id",f.id):await sb.from("events").insert(Object.assign({created_by:me.id},row));
  if(r.error){m.textContent=/row-level|policy/i.test(r.error.message)?"مفيش صلاحية تضيف تاسك للجنة دي (راجع ملف الـSQL)":r.error.message;return}
  S.tkF=null;await loadEv();
  if(old&&(evMo(old.d)!==evMo(row.d)||JSON.stringify(old.committees||[])!==JSON.stringify(row.committees)))await evResyncMems(oldMems,evMo(old.d));
  RECB=false;await evReconcile();toast(f.id?"اتحفظ التعديل ✓":"اتضاف التاسك ✓","ok");render()}
async function tkSubmit(eid){
  const e=D.ev.find(x=>x.id===eid);if(!e||!me)return;
  const isT=e.submit_type==="text",c=isT?((document.getElementById("tkc_"+eid)||{}).value||"").trim():"",l=isT?"":((document.getElementById("tkl_"+eid)||{}).value||"").trim(),s=tkSubOf(eid,me.id);
  if(!tkOpenFor(e,s)){toast("الديدلاين خلص","err");render();return}
  if(!c&&!l){toast(isT?"اكتب تسليمك الأول":"حط لينك التسليم","err");return}
  if(l&&!/^https?:\/\//i.test(l)){toast("اللينك لازم يبدأ بـ https://","err");return}
  const r=await sb.from("task_subs").upsert({event_id:eid,member_id:me.id,content:c||null,link:l||null,state:"pending"},{onConflict:"event_id,member_id"}).select().single();
  if(r.error){toast(/row-level|policy/i.test(r.error.message)?"الديدلاين خلص أو التسليم اتقفل":r.error.message,"err");await tkRefresh();render();return}
  D.tk.subs=tkSubs().filter(x=>x.id!==r.data.id).concat(r.data);toast("اتسلّم ✓","ok");render()}
async function tkDecide(sid,act){
  const s=tkSubs().find(x=>x.id===sid);if(!s)return;
  const e=D.ev.find(x=>x.id===s.event_id),m=D.members.find(x=>x.id===s.member_id);if(!e||!m)return;
  const nEl=document.getElementById("tkn_"+sid),note=nEl?nEl.value.trim():"",qEl=document.getElementById("tkq_"+sid);
  let qv=null;
  if(act==="accept"){
    if(!qEl||qEl.value===""||isNaN(+qEl.value)||+qEl.value<0||+qEl.value>5){toast("اكتب الجودة من 0 لـ 5 قبل القبول","err");if(qEl)qEl.focus();return}
    qv=+qEl.value}
  const over=tkNow()>=tkEnd(e,s),patch={state:act==="accept"?"accepted":act==="reject"?"rejected":"revise",note:note||null,reviewed_by:me.id,reviewed_at:new Date().toISOString()};
  if(act==="revise"&&over)patch.extended_until=new Date(tkNow()+864e5).toISOString();
  const u=await sb.from("task_subs").update(patch).eq("id",sid);
  if(u.error){toast(u.error.message,"err");return}
  Object.assign(s,patch);S.tkr=null;
  const cur=D.att.find(a=>a.event_id===e.id&&a.member_id===m.id);
  if(act==="revise"){
    if(cur){const d=await sb.from("attendance").delete().eq("event_id",e.id).eq("member_id",m.id);if(!d.error){D.att=D.att.filter(a=>a!==cur);evSyncSoon(m.id,evMo(e.d))}}
  }else{
    const onTime=new Date(s.updated_at||s.created_at||Date.now()).getTime()<=tkDl(e);
    const row={event_id:e.id,member_id:m.id,status:act==="accept"?"present":"absent",q:act==="accept"?qv:null,l:act==="accept"&&onTime,by_member:me.id,updated_at:new Date().toISOString()};
    const r=await sb.from("attendance").upsert(row,{onConflict:"event_id,member_id"});
    if(r.error){toast("اتحفظ القرار بس التسجيل فشل: "+r.error.message,"err");render();return}
    D.att=D.att.filter(a=>a!==cur).concat(row);evSyncSoon(m.id,evMo(e.d))}
  toast(act==="accept"?"اتقبل واتسجل ✓":act==="reject"?"اترفض واتسجل صفر":over?"رجع للعضو للتعديل (اتمدّد 24 ساعة)":"رجع للعضو للتعديل","ok");render()}
const tkEditOpen=sid=>{S.tkr=S.tkr===sid?null:sid;render()};
async function tkExtend(eid,mid){
  const e=D.ev.find(x=>x.id===eid);if(!e)return;
  const until=new Date(Math.max(tkNow(),tkDl(e))+864e5).toISOString(),r=await sb.from("task_subs").upsert({event_id:eid,member_id:mid,extended_until:until,state:"revise",reviewed_by:me.id,reviewed_at:new Date().toISOString()},{onConflict:"event_id,member_id"}).select().single();
  if(r.error){toast(r.error.message,"err");return}
  D.tk.subs=tkSubs().filter(x=>x.id!==r.data.id).concat(r.data);
  const cur=D.att.find(a=>a.event_id===eid&&a.member_id===mid&&a.status==="absent");
  if(cur){const d=await sb.from("attendance").delete().eq("event_id",eid).eq("member_id",mid);if(!d.error){D.att=D.att.filter(a=>a!==cur);evSyncSoon(mid,evMo(e.d))}}
  toast("اتمدّد 24 ساعة للعضو","ok");render()}
async function tkDelSub(sid){
  if(!confirm("مسح التسليم ده؟"))return;
  const r=await sb.from("task_subs").delete().eq("id",sid);if(r.error){toast(r.error.message,"err");return}
  D.tk.subs=tkSubs().filter(x=>x.id!==sid);render()}
function tkExport(eid,all){
  const e=D.ev.find(x=>x.id===eid);if(!e)return;
  const cc=S.tkc&&COM4.includes(S.tkc)?S.tkc:COM4[0],
  mems=(isAdm()?D.members.filter(m=>evApplies(e,m)&&(all||m.committee===cc)):tkRevMems(e)).slice().sort((a,b)=>String(a.committee).localeCompare(String(b.committee))||nm(a.name).localeCompare(nm(b.name))),
  AM=evAM(),stt={pending:"بانتظار المراجعة",accepted:"مقبول",revise:"رجع للتعديل",rejected:"مرفوض نهائي"},rec={present:"تم",absent:"لم يتم",ex_ok:"اعتذار مقبول",ex_no:"اعتذار غير مقبول"},
  fm=t=>t?tkLocal(new Date(t).getTime()).replace("T"," "):"",sf=v=>{v=v==null?"":String(v);return/^[=+\-@]/.test(v)?"'"+v:v},
  by=id=>{const x=D.members.find(m=>m.id===id);return x?nm(x.name):""};
  const rows=[["الاسم","اللجنة","التاسك","نوع التسليم","الديدلاين","حالة التسليم","وقت التسليم","في الميعاد","التسليم","الجودة /5","ملاحظة المراجع","راجعه","وقت المراجعة","التسجيل في الحضور"]];
  mems.forEach(m=>{const s=tkSubOf(e.id,m.id),has=tkHas(s),a=AM[e.id+"|"+m.id],t=has?new Date(s.updated_at||s.created_at).getTime():0;
    rows.push([sf(nm(m.name)),m.committee,sf(e.title),e.submit_type==="text"?"نص":"لينك",fm(e.deadline),has?stt[s.state]:"لم يسلّم",has?fm(t):"",has?(t<=tkDl(e)?"أيوه":"متأخر (ممدّد)"):"",has?sf(s.content||s.link||""):"",a&&a.q!=null?a.q:"",has&&s.note?sf(s.note):"",has&&s.reviewed_by?by(s.reviewed_by):"",has&&s.reviewed_at?fm(s.reviewed_at):"",a?(rec[a.status]||a.status):""])});
  if(rows.length<2){toast("مفيش أعضاء للتصدير","err");return}
  csvDl(rows,"task-"+String(e.title).replace(/[\\\/:*?"<>|]+/g,"_").slice(0,40)+".csv")}
function tkSheetBanner(){
  if(!isAdm())return"";
  const L=D.ev.filter(e=>e.kind==="tk"&&!e.submit_open&&!e.created_by).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,10);
  if(!L.length)return"";
  return`<div class="card" style="border-color:var(--warn)"><b>📥 تاسكات جت من الشيت ولسه مش مفتوحة للأعضاء</b><p class="mu" style="margin:4px 0 8px;font-size:13px">الأعضاء مش هيشوفوها في صفحة التاسكات ولا هيوصلهم إشعار غير لما تفتح التسليم وتحدد الديدلاين.</p>${L.map(e=>`<div class="lb"><div style="flex:1;min-width:0"><b>${esc(e.title)}</b><div class="mu" style="font-size:12px">${fmtD(e.d)} · ${(e.committees||[]).length?e.committees.map(esc).join(" + "):"كل اللجان"}</div></div><button onclick="tkEdit('${e.id}')">فتح للأعضاء</button></div>`).join("")}</div>`}
function tasksView(){
  if(!D.tk||!D.tk.ok)return`<div class="card"><p class="mu">بحمّل التاسكات…</p></div>`;
  const err=D.tk.err?`<div class="card" style="border-color:#ef4444"><b>مشكلة في تحميل التاسكات</b><p class="mu">${esc(D.tk.err)}<br>لو دي أول مرة، لازم تشغّل ملف الـSQL الخاص بالتاسكات في Supabase.</p></div>`:"";
  const top=`<div class="row" style="margin-bottom:10px;justify-content:space-between"><b style="font-size:18px">📝 التاسكات</b><div class="row">${tkCanCreate()?`<button onclick="tkNew()">➕ تاسك جديد</button>`:""}<button class="g" onclick="tkRefresh().then(render)">🔄</button></div></div>`;
  return top+tkFormHtml()+err+(isAdm()?tkSheetBanner()+tkAdminHtml():tkMyHtml()+(tkCanReview()?tkRevHtml():""))}
function tkMyHtml(){
  const L=D.ev.filter(e=>tkIsTask(e)&&evApplies(e,me)),op=[],dn=[];
  L.forEach(e=>(tkOpenFor(e,tkSubOf(e.id,me.id))?op:dn).push(e));
  op.sort((a,b)=>tkDl(a)-tkDl(b));dn.sort((a,b)=>tkDl(b)-tkDl(a));
  const card=e=>{const s=tkSubOf(e.id,me.id),o=tkOpenFor(e,s),has=tkHas(s),canEdit=o&&(!has||(s&&s.state==="revise"));
    return`<div class="card tkc" style="margin:8px 0"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b style="font-size:16px">${EVI.tk} ${esc(e.title)}</b><div class="mu" style="font-size:12px;margin-top:2px">⏰ ${esc(tkDlTxt(tkEnd(e,s)))}</div></div>${o?tkTimer(e,s):`<span class="tkt z">انتهى</span>`}</div>
${e.details?`<div class="tkb" style="white-space:pre-wrap">${esc(e.details)}</div>`:""}
${s&&s.state==="revise"&&o?`<div style="background:rgba(245,158,11,.12);border:1px solid #f59e0b;border-radius:12px;padding:8px 12px;margin:8px 0"><b>↺ مطلوب منك تعديل</b>${s.note?`<div style="margin-top:2px">${esc(s.note)}</div>`:""}</div>`:""}
${canEdit?`${e.submit_type==="text"?`<label>تسليمك (نص)</label><textarea id="tkc_${e.id}" rows="4" placeholder="اكتب تسليمك هنا">${esc(s&&s.content||"")}</textarea>`:`<label>لينك التسليم</label><input id="tkl_${e.id}" placeholder="https://..." value="${esc(s&&s.link||"")}">`}<div class="row" style="margin-top:10px"><button onclick="tkSubmit('${e.id}')">${has?"إرسال التعديل":"تسليم"}</button></div>`
:has?`<div class="mu" style="margin-top:8px;font-weight:700">✓ تم التسليم</div>`
:`<div class="mu" style="margin-top:8px">🔒 التسليم اتقفل</div>`}</div>`};
  if(!L.length)return emptyCard("📝","مفيش تاسكات عليك دلوقتي","أول ما يتضاف تاسك هيظهر هنا ومعاه تايمر الديدلاين.");
  return(op.length?`<div class="tkh">🟢 مفتوحة (${op.length})</div>`+op.map(card).join(""):"")+(dn.length?`<div class="tkh">⚫ خلصت (${dn.length})</div>`+dn.slice(0,6).map(card).join(""):"")}
function tkRevHtml(){
  const L=D.ev.filter(e=>tkIsTask(e)&&tkRevMems(e).length);
  return`<div class="tkh" style="margin-top:22px">📥 مراجعة التسليمات</div>`+(L.length?tkSections(L.map(e=>[e,tkRevMems(e)]),false):emptyCard("📥","مفيش تاسكات للمراجعة","مفيش تاسكات بتسليم على الأعضاء اللي بتتابعهم."))}
function tkSections(pairs,adm){
  const op=pairs.filter(x=>tkNow()<tkDl(x[0])).sort((a,b)=>tkDl(a[0])-tkDl(b[0])),dn=pairs.filter(x=>tkNow()>=tkDl(x[0])).sort((a,b)=>tkDl(b[0])-tkDl(a[0]));
  return(op.length?`<div class="tkh">🟢 مفتوحة (${op.length})</div>`+op.map(x=>tkRevCard(x[0],x[1],adm)).join(""):"")+(dn.length?`<div class="tkh">⚫ منتهية (${dn.length})</div>`+dn.map(x=>tkRevCard(x[0],x[1],adm)).join(""):"")}
function tkAdminHtml(){
  const c=S.tkc&&COM4.includes(S.tkc)?S.tkc:COM4[0],inC=(e,k)=>tkIsTask(e)&&(!(e.committees||[]).length||e.committees.includes(k)),
  pend=k=>D.ev.filter(e=>inC(e,k)).reduce((a,e)=>a+tkSubs().filter(s=>s.event_id===e.id&&s.state==="pending"&&tkHas(s)&&(D.members.find(m=>m.id===s.member_id)||{}).committee===k).length,0);
  const tabs=`<div class="row" style="margin-bottom:12px;gap:6px;flex-wrap:wrap">${COM4.map(k=>`<button class="g chip ${k===c?"on":""}" onclick="S.tkc='${k}';render()">${k}${pend(k)?` <span class="pill" style="background:#f59e0b;color:#000">${pend(k)}</span>`:""}</button>`).join("")}</div>`;
  const L=D.ev.filter(e=>inC(e,c));
  return tabs+(L.length?tkSections(L.map(e=>[e,D.members.filter(m=>m.committee===c&&evApplies(e,m))]),true):emptyCard("📝","مفيش تاسكات للجنة "+c,"ضيف تاسك بتسليم من زرار تاسك جديد."))}
function tkRevCard(e,mems,adm){
  const subs=mems.map(m=>[m,tkSubOf(e.id,m.id)]),over=tkNow()>=tkDl(e),open=S.tko===e.id,AM=evAM(),F=S.tkf||"all",
  kind=x=>tkHas(x[1])?x[1].state:"none",cnt=k=>subs.filter(x=>kind(x)===k).length,
  pill=(t,c)=>`<span class="pill" style="background:${c}22;color:${c}">${t}</span>`;
  const ST={pending:["بانتظار المراجعة","#f59e0b"],accepted:["مقبول ✓","#22c55e"],revise:["رجع للتعديل ↺","#38bdf8"],rejected:["مرفوض نهائي ✕","#ef4444"],none:["لم يسلّم","#94a3b8"]},RK={pending:0,revise:1,accepted:2,rejected:3,none:4};
  const fl=[["all","الكل"],["pending","بانتظار"],["accepted","مقبول"],["revise","تعديل"],["rejected","مرفوض"],["none","لم يسلّم"]];
  const row=(m,s)=>{
    const has=tkHas(s),k=has?s.state:"none",ext=s&&s.extended_until&&tkNow()<new Date(s.extended_until).getTime(),at=AM[e.id+"|"+m.id],panel=has&&(s.state==="pending"||S.tkr===s.id),qTxt=at&&at.q!=null?at.q:null;
    const lbl=pill(ext&&!has?"ممدّد لحد "+tkDlTxt(new Date(s.extended_until)):(k==="none"&&!over?"لسه ما سلّمش":ST[k][0]),ST[k][1]);
    return`<div class="tkr"><div class="row" style="justify-content:space-between;gap:8px">${avatar(m)}<div style="flex:1;min-width:110px"><b style="font-size:14px">${esc(nm(m.name))}</b><div class="mu" style="font-size:11px">${esc(m.committee)}${at?" · مسجّل: "+({present:"تم",absent:"لم يتم",ex_ok:"½",ex_no:"¼"}[at.status]||at.status):""}</div></div>${lbl}</div>
${has?`<div class="tkb">${s.content?`<div style="white-space:pre-wrap">${esc(s.content)}</div>`:""}${s.link?`<div style="margin-top:4px"><a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(s.link.length>60?s.link.slice(0,57)+"…":s.link)}</a></div>`:""}<div class="mu" style="font-size:11px;margin-top:4px">اتسلّم ${esc(tkDlTxt(s.updated_at||s.created_at))}</div></div>`:""}
${has&&!panel?`<div class="row" style="gap:8px;align-items:center">${s.state==="accepted"?`<span class="mu">الجودة: <b>${qTxt!=null?qTxt:"—"}</b>/5</span>`:""}${s.note?`<span class="mu">📝 ${esc(s.note)}</span>`:""}<button class="g chip" style="font-size:12px" onclick="tkEditOpen('${s.id}')">✏️ تعديل القرار</button></div>`:""}
${panel?`<div class="tkp"><div class="row" style="gap:6px;flex-wrap:wrap"><div><label style="margin:0">الجودة /5 <span style="color:#ef4444">*</span></label><input type="number" id="tkq_${s.id}" min="0" max="5" step="0.5" placeholder="0 - 5" value="${qTxt!=null?qTxt:""}" style="width:110px"></div><div style="flex:1;min-width:150px"><label style="margin:0">ملاحظة (اختياري)</label><input id="tkn_${s.id}" placeholder="ملاحظة للعضو" value="${esc(s.note||"")}"></div></div>
<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button onclick="tkDecide('${s.id}','accept')">✓ قبول وتسجيل</button><button class="g" onclick="tkDecide('${s.id}','revise')">↺ رجّع للتعديل</button><button class="g" style="color:#ef4444" onclick="tkDecide('${s.id}','reject')">✕ رفض نهائي</button>${s.state!=="pending"?`<button class="g" onclick="tkEditOpen('${s.id}')">إلغاء</button>`:""}${adm?`<button class="g" onclick="tkDelSub('${s.id}')">🗑</button>`:""}</div></div>`:""}
${(over||!has)&&!panel?`<div class="row" style="margin-top:6px"><button class="g chip" style="font-size:12px" onclick="tkExtend('${e.id}','${m.id}')">⏱ مدّد 24 ساعة</button></div>`:""}</div>`};
  const list=subs.filter(x=>F==="all"||kind(x)===F).sort((a,b)=>RK[kind(a)]-RK[kind(b)]);
  const body=open?`<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0 2px">${fl.map(([k,l])=>`<button class="g chip ${F===k?"on":""}" style="font-size:12px;padding:4px 10px" onclick="S.tkf='${k}';render()">${l}${k==="all"?"":" "+cnt(k)}</button>`).join("")}</div>`+(list.length?list.map(x=>row(x[0],x[1])).join(""):`<div class="mu" style="padding:12px 0">مفيش حد في الفلتر ده.</div>`):"";
  return`<div class="card tkc" style="margin:8px 0"><div class="row" style="justify-content:space-between;cursor:pointer;align-items:flex-start;gap:8px" onclick="S.tko=S.tko==='${e.id}'?null:'${e.id}';S.tkf='all';render()"><div style="flex:1;min-width:0"><b style="font-size:16px">${EVI.tk} ${esc(e.title)}</b><div class="mu" style="font-size:12px;margin-top:2px">⏰ ${esc(tkDlTxt(tkDl(e)))} · التسليم: ${e.submit_type==="text"?"📝 نص":"🔗 لينك"} · ${subs.length} عضو</div></div>${over?`<span class="tkt z">انتهى</span>`:tkTimer(e,null)}</div>
<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">${pill("بانتظار "+cnt("pending"),"#f59e0b")}${pill("مقبول "+cnt("accepted"),"#22c55e")}${pill("تعديل "+cnt("revise"),"#38bdf8")}${pill("مرفوض "+cnt("rejected"),"#ef4444")}${pill("لم يسلّم "+cnt("none"),"#94a3b8")}<span style="flex:1"></span><button class="g chip" style="font-size:12px" onclick="tkExport('${e.id}',false)">⬇ Excel</button>${adm?`<button class="g chip" style="font-size:12px" onclick="tkExport('${e.id}',true)">⬇ كل اللجان</button>`:""}${tkCanEditTask(e)?`<button class="g chip" style="font-size:12px" onclick="tkEdit('${e.id}')">✏️ تعديل</button><button class="g chip" style="font-size:12px" onclick="evDel('${e.id}')">🗑 حذف</button>`:""}</div>${body}${open?"":`<div class="mu" style="font-size:12px;margin-top:6px">دوس على التاسك عشان تشوف التسليمات</div>`}</div>`}

/* ===== لأهلنا: محاور الأعضاء (6 محاور) ===== */
const AXES=[["health","الصحة","🩺","#ef4444"],["aware","الوعي","💡","#f59e0b"],["edu","التعليم","📚","#3b82f6"],["econ","التمكين الاقتصادي","💼","#22c55e"],["serv","الخدمات","🤝","#a855f7"],["env","البيئة","🌿","#14b8a6"]];
const AX_RE={health:/صح|health/,aware:/وعي|aware/,edu:/تعليم|educ|\bedu/,econ:/اقتصاد|تمكين|econ|empower/,serv:/خدم|serv/,env:/بيئ|\benv|environ/};
let AX_LOAD=false;
const axBy=k=>AXES.find(a=>a[0]===k);
const axRows=()=>(D.ax&&D.ax.rows)||[];
const axOf=mid=>axRows().filter(r=>r.member_id===mid).map(r=>r.axis);
const axMems=()=>D.members.filter(m=>m.role!=="Board");
const axN=s=>String(s==null?"":s).toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim();
function axKeysIn(txt){const n=axN(txt),out=AXES.filter(a=>AX_RE[a[0]].test(n)).map(a=>a[0]);
  if(!out.length)(n.match(/(?:^|[^0-9])([1-6])(?![0-9])/g)||[]).forEach(t=>{const k=AXES[+t.replace(/\D/g,"")-1][0];if(!out.includes(k))out.push(k)});return out}
const axChip=k=>{const a=axBy(k);return a?`<span class="pill" style="background:${a[3]}2e;color:${a[3]};margin:1px 2px">${a[2]} ${a[1]}</span>`:""};
const axBadge=(m,lbl)=>axOf(m.id).map(k=>{const a=axBy(k);return a?`<span title="محور ${a[1]}" style="display:inline-flex;align-items:center;gap:4px;margin-inline-start:6px;vertical-align:middle;${lbl?"padding:2px 9px 2px 6px;border-radius:999px;font-size:12px;font-weight:700":"width:22px;height:22px;justify-content:center;border-radius:50%;font-size:12px"};background:${a[3]}2e;border:1.5px solid ${a[3]};color:${a[3]}">${a[2]}${lbl?`<span>${a[1]}</span>`:""}</span>`:""}).join("");
async function loadAx(){const r=await sb.from("axis_members").select("*");D.ax={rows:r.data||[],err:r.error?r.error.message:"",ok:true};render()}
async function axToggle(mid,k){
  const has=axOf(mid).includes(k);
  const r=has?await sb.from("axis_members").delete().eq("member_id",mid).eq("axis",k):await sb.from("axis_members").insert({member_id:mid,axis:k});
  if(r.error){toast(r.error.message,"err");return}
  D.ax.rows=has?axRows().filter(x=>!(x.member_id===mid&&x.axis===k)):axRows().concat({member_id:mid,axis:k});render()}
function axFilter(v){S.axq=v;const q=axN(v);document.querySelectorAll(".axr").forEach(e=>{e.style.display=!q||e.dataset.n.includes(q)?"":"none"})}
function axExport(){
  const rows=[["الاسم","اللجنة","المحاور","عدد المحاور"]];
  axMems().slice().sort((a,b)=>nm(a.name).localeCompare(nm(b.name),"ar")).forEach(m=>{const ks=axOf(m.id);rows.push([nm(m.name),m.committee,ks.map(k=>axBy(k)[1]).join(" + "),ks.length])});
  csvDl(rows,"axes-ahlena.csv")}
function axTemplate(){csvDl([["الاسم","المحور"],["أحمد محمد","الصحة"],["سارة علي","التعليم"],["منى حسن","الصحة + الوعي"]],"axes-template.csv")}
function axesView(){
  if(!D.ax||!D.ax.ok)return`<div class="card"><p class="mu">بحمّل المحاور…</p></div>`;
  const err=D.ax.err?`<div class="card" style="border-color:#ef4444"><b>مشكلة في تحميل المحاور</b><p class="mu">${esc(D.ax.err)}<br>لو دي أول مرة، شغّل ملف full_setup.sql في Supabase.</p></div>`:"";
  const M=axMems(),cnt=k=>M.filter(m=>axOf(m.id).includes(k)).length,none=M.filter(m=>!axOf(m.id).length),multi=M.filter(m=>axOf(m.id).length>1),F=S.axf||"all",q=axN(S.axq||"");
  const fl=[["all","الكل",M.length],...AXES.map(a=>[a[0],a[2]+" "+a[1],cnt(a[0])]),["none","⚠️ بدون محور",none.length],["multi","🔀 في أكتر من محور",multi.length]];
  const L=M.filter(m=>F==="all"||(F==="none"?!axOf(m.id).length:F==="multi"?axOf(m.id).length>1:axOf(m.id).includes(F))).sort((a,b)=>nm(a.name).localeCompare(nm(b.name),"ar"));
  const top=`<div class="row" style="margin-bottom:10px;justify-content:space-between"><b style="font-size:18px">💚 لأهلنا</b><div class="row"><button onclick="S.modal={t:'aximp'};S.axi=null;render()">⬆ استيراد المحاور</button><button class="g" onclick="axExport()">⬇ Excel</button></div></div>`;
  const chips=`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${fl.map(([k,l,n])=>{const a=axBy(k),c=a?a[3]:k==="none"?"#ef4444":k==="multi"?"#f59e0b":"",on=F===k;return`<button class="g chip ${on?"on":""}" style="font-size:12.5px;padding:5px 11px;${c?`border:1.5px solid ${c};${on?`background:${c};color:#fff`:`color:${c}`}`:""}" onclick="S.axf='${k}';render()">${l} <b>${n}</b></button>`}).join("")}</div>`;
  const srch=`<input type="search" placeholder="🔍 ابحث بالاسم…" value="${esc(S.axq||"")}" oninput="axFilter(this.value)" style="margin-bottom:8px">`;
  const rows=L.map(m=>{const ks=axOf(m.id);return`<div class="card axr" data-n="${esc(axN(m.name))}" style="padding:10px;margin:6px 0;${!ks.length?"border-color:#ef4444":ks.length>1?"border-color:#f59e0b":""};${q&&!axN(m.name).includes(q)?"display:none":""}"><div class="row" style="gap:8px;flex-wrap:nowrap">${avatar(m)}<div style="flex:1;min-width:0"><b style="font-size:14px">${esc(nm(m.name))}</b><div class="mu" style="font-size:11.5px">${esc(m.role||"")} · ${esc(m.committee)}</div></div>${ks.length>1?`<span class="pill st">${ks.length} محاور</span>`:!ks.length?`<span class="pill dn">بدون محور</span>`:""}</div>
<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${AXES.map(a=>{const on=ks.includes(a[0]);return`<button class="g" style="font-size:12px;padding:4px 10px;border-radius:999px;border:1.5px solid ${a[3]};${on?`background:${a[3]};color:#fff`:`background:transparent;color:${a[3]}`}" onclick="axToggle('${m.id}','${a[0]}')">${a[2]} ${a[1]}</button>`}).join("")}</div></div>`}).join("");
  return top+err+chips+srch+(L.length?rows:emptyCard("💚","مفيش أعضاء في الفلتر ده","غيّر الفلتر أو استورد المحاور من ملف."))}
/* ---- استيراد المحاور من ملف ---- */
const AX_NAMEH=["الاسم","اسم","name","fullname","اسمالعضو","العضو","member","الاسمالكامل"];
function axParse(sheets){
  const items=[];
  sheets.forEach(sh=>{
    const rows=(sh.rows||[]).filter(r=>r&&r.some(c=>String(c||"").trim()));if(!rows.length)return;
    const hd=rows[0].map(c=>axN(c).replace(/\s+/g,"")),ni=hd.findIndex(h=>AX_NAMEH.includes(h)||(h.includes("اسم")&&!h.includes("محور"))),ai=hd.findIndex(h=>h.includes("محور")||h==="axis"||h==="axes"),
    cols=rows[0].map((c,i)=>({i,k:axKeysIn(c)})).filter(x=>x.k.length===1&&x.i!==ni&&x.i!==ai),sk=axKeysIn(sh.name||"");
    if(ni>=0&&ai>=0){rows.slice(1).forEach((r,j)=>{const n=String(r[ni]||"").trim(),cell=String(r[ai]||"").trim();if(n||cell)items.push({line:j+2,name:n,axes:axKeysIn(cell),cell})});return}
    if(ni>=0&&cols.length&&!sk.length){rows.slice(1).forEach((r,j)=>{const n=String(r[ni]||"").trim(),ks=cols.filter(c=>{const v=String(r[c.i]||"").trim();return v&&!/^(0|لا|no|false|-)$/i.test(v)}).map(c=>c.k[0]);if(n)items.push({line:j+2,name:n,axes:ks})});return}
    if(cols.length&&ni<0){rows.slice(1).forEach((r,j)=>cols.forEach(c=>{const n=String(r[c.i]||"").trim();if(n)items.push({line:j+2,name:n,axes:[c.k[0]]})}));return}
    if(sk.length){const c=ni>=0?ni:0,st=(ni>=0||AX_NAMEH.includes(hd[c]))?1:0;rows.slice(st).forEach((r,j)=>{const n=String(r[c]||"").trim();if(n)items.push({line:j+st+1,name:n,axes:sk})})}
  });
  return items}
function axMatch(items){
  const rows=[],amb=[];
  items.forEach(it=>{
    if(!it.name){rows.push(Object.assign({},it,{err:"الاسم فاضي"}));return}
    if(!it.axes.length){rows.push(Object.assign({},it,{err:"المحور مش مفهوم"+(it.cell?" ("+it.cell+")":"")}));return}
    const h=flFind(it.name),exact=h.length===1&&flX(h[0].name)===flX(it.name);
    if(exact){rows.push(Object.assign({},it,{mid:h[0].id}));return}
    if(h.length===1){const o=flFuzzy(it.name).filter(x=>x.id!==h[0].id);amb.push(Object.assign({},it,{cands:[h[0],...o].map(x=>x.id),pick:h[0].id,fuzzy:2}));return}
    const c=h.length?h:flFuzzy(it.name);
    if(c.length){amb.push(Object.assign({},it,{cands:c.map(x=>x.id),pick:"",fuzzy:h.length?0:1}));return}
    rows.push(Object.assign({},it,{err:"الاسم مش موجود في الأعضاء"}))});
  return{rows,amb}}
function axPairs(I){const m=new Map(),add=(mid,ks)=>{if(!m.has(mid))m.set(mid,new Set());ks.forEach(k=>m.get(mid).add(k))};
  ((I&&I.rows)||[]).forEach(r=>{if(r.mid)add(r.mid,r.axes)});((I&&I.amb)||[]).forEach(a=>{if(a.pick)add(a.pick,a.axes)});return m}
async function axImpFile(f){
  if(!f)return;S.axi={fn:f.name,rows:[],amb:[],err:"",replace:!!(S.axi&&S.axi.replace),done:null};
  try{const items=axParse(await impSheetsFrom(f));
    if(!items.length)S.axi.err="مقدرتش ألاقي أسماء ومحاور في الملف. اعمل عمودين (الاسم + المحور) أو شيت لكل محور، وجرّب النموذج الجاهز.";
    else{const m=axMatch(items);S.axi.rows=m.rows;S.axi.amb=m.amb}}
  catch(e){const nf=(e&&e.name==="NotFoundError")||/could not be found|not found/i.test(String(e&&e.message||e));S.axi.err=nf?"الموبايل مش قادر يوصل للملف. نزّله على الموبايل واختاره من Downloads وجرّب تاني.":"مقدرتش أقرا الملف ("+String(e&&e.message||e)+")."}
  render()}
function axImpPick(i,v){const a=S.axi&&S.axi.amb&&S.axi.amb[i];if(!a)return;a.pick=v;render()}
async function axImpGo(){
  const I=S.axi,P=axPairs(I);if(!P.size||I.busy)return;I.busy=true;render();
  const mids=[...P.keys()],rows=[];P.forEach((ks,mid)=>ks.forEach(k=>rows.push({member_id:mid,axis:k})));
  try{
    if(I.replace){const d=await sb.from("axis_members").delete().in("member_id",mids);if(d.error)throw d.error}
    const r=await sb.from("axis_members").upsert(rows,{onConflict:"member_id,axis",ignoreDuplicates:true});if(r.error)throw r.error;
    I.done={members:mids.length,links:rows.length};I.rows=[];I.amb=[];I.err="";await loadAx()
  }catch(e){I.err=String(e&&e.message||e)}
  I.busy=false;render()}
function axImpHtml(){
  const I=S.axi||{rows:[],amb:[]},P=axPairs(I),bad=I.rows.filter(r=>r.err).length,pend=(I.amb||[]).filter(a=>!a.pick).length;
  let multiF=0,multiAfter=0;P.forEach((ks,mid)=>{if(ks.size>1)multiF++;const ex=new Set(axOf(mid));if(!I.replace)ks.forEach(k=>ex.add(k));else ex.clear(),ks.forEach(k=>ex.add(k));if(ex.size>1)multiAfter++});
  const amb=(I.amb||[]).length?`<div style="margin-top:10px;max-height:30vh;overflow:auto;border:1px solid var(--warn);border-radius:12px;padding:8px 10px"><b style="font-size:13px">أسماء محتاجة تتأكد منها (${pend} لسه مختارتش). اللي تسيبه "متحفظش" مش هيتسجّل له محور:</b>${I.amb.map((a,i)=>`<div style="margin-top:8px"><div style="font-size:13px">سطر ${a.line}: <b>${esc(a.name)}</b> ${a.axes.map(axChip).join("")}<span class="pill st" style="font-size:10px">${a.fuzzy===2?"تطابق تقريبي، اتأكد":a.fuzzy===1?"أقرب أسماء":"أكتر من عضو بنفس الاسم"}</span></div><select onchange="axImpPick(${i},this.value)"><option value="">— متحفظش / لسه —</option>${a.cands.map(id=>{const x=D.members.find(z=>z.id===id)||{};return`<option value="${id}" ${a.pick===id?"selected":""}>${esc(nm(x.name))} · ${esc(x.committee||"")}</option>`}).join("")}</select></div>`).join("")}</div>`:"";
  const rowH=r=>{const mm=r.mid&&D.members.find(x=>x.id===r.mid);return`<div style="border-top:1px solid var(--bd);padding:6px 0;font-size:13px">${r.err?`<span style="color:var(--bad)">❌ سطر ${r.line}: ${esc(r.name||"")} — ${esc(r.err)}</span>`:`✓ ${esc(r.name)}${mm&&nm(mm.name)!==nm(r.name)?` ← ${esc(nm(mm.name))}`:""} ${r.axes.map(axChip).join("")}`}</div>`};
  return`<div class="ov"><div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:17px">⬆ استيراد محاور الأعضاء (لأهلنا)</b><button class="g ico" onclick="S.modal=null;S.axi=null;render()">✕</button></div>
<p class="mu" style="margin:6px 0;font-size:13px">ملف Excel (xlsx) أو CSV. أي شكل من دول: <b>عمودين الاسم + المحور</b> (ولو العضو في أكتر من محور اكتبهم في نفس الخانة: الصحة + الوعي)، أو <b>شيت لكل محور</b> باسم المحور وتحته الأسماء، أو <b>أعمدة عناوينها المحاور</b> والأسماء تحتها. المحاور: الصحة، الوعي، التعليم، التمكين الاقتصادي، الخدمات، البيئة. لو الاسم مختلف شوية بيطلعلك أقرب الأسماء تختار منها.</p>
<div class="row"><label class="btn" style="margin:0;color:#fff">📁 اختيار الملف<input type="file" hidden accept=".xlsx,.xls,.csv,.txt,text/csv" onchange="const i=this;Promise.resolve(axImpFile(i.files[0])).finally(()=>{i.value=''})"></label><button class="g" onclick="axTemplate()">⬇ نموذج جاهز</button>
<label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" style="width:auto" ${I.replace?"checked":""} onchange="S.axi=S.axi||{rows:[],amb:[]};S.axi.replace=this.checked;render()"> استبدل المحاور الحالية للأعضاء اللي في الملف</label></div>
${I.err?`<p class="err">${esc(I.err)}</p>`:""}
${I.done?`<div class="card" style="margin:10px 0;padding:12px"><b>✓ اتسجّل</b><div class="mu">${I.done.members} عضو · ${I.done.links} ربط بمحور</div></div>`:""}
${I.rows.length||(I.amb||[]).length?`${amb}<div class="row" style="margin:10px 0"><span class="pill up">جاهز ${P.size} عضو</span>${bad?`<span class="pill dn">فيه مشكلة ${bad}</span>`:""}${multiF?`<span class="pill st">${multiF} في أكتر من محور في الملف</span>`:""}${multiAfter&&!I.replace?`<span class="pill st">${multiAfter} هيبقوا في أكتر من محور بعد الاستيراد</span>`:""}</div>
<div style="max-height:34vh;overflow:auto">${I.rows.slice(0,150).map(rowH).join("")}${I.rows.length>150?`<div class="mu" style="padding:6px 0">… و${I.rows.length-150} سطر كمان</div>`:""}</div>
<div class="row" style="margin-top:12px"><button ${P.size&&!I.busy?"":"disabled"} onclick="axImpGo()">${I.busy?"جاري الاستيراد…":"استيراد "+P.size+" عضو"}</button><button class="g" onclick="S.modal=null;S.axi=null;render()">إلغاء</button></div>`:""}
</div></div>`}

/* ---------- الأحداث والحضور (نزولات / تاسكات / سيشنات / اجتماعات) ---------- */
const EVI={sh:"🚶",tk:"✅",se:"🎓",mt:"👥"};
const canEv=()=>!!(me&&(isAdm()||myBCom().includes("HR")||(roleSel(me.role)==="Board"&&me.committee==="HR")));
const canMark=()=>!!(me&&(isAdm()||isMgr()));
const evOk=()=>canEv()||canMark();
const evTab=()=>evOk()&&!isAdm()?[["events","📅 الأحداث"]]:[];
const fmtD=d=>String(d).slice(5).split("-").reverse().join("/");
const evApplies=(e,m)=>(!(e.committees||[]).length||e.committees.includes(m.committee))&&ks(m.committee).some(([k])=>k===e.kind);
const evMems=e=>(isAdm()?D.members:myFollows()).filter(m=>evApplies(e,m));
const evAM=()=>{const o={};D.att.forEach(a=>o[a.event_id+"|"+a.member_id]=a);return o};
async function allAtt(cols,filter){const out=[];for(let i=0;;i+=1000){let q=sb.from("attendance").select(cols).order("event_id").order("member_id").range(i,i+999);if(filter)q=filter(q);const r=await q;if(r.error)return{error:r.error,data:out};out.push(...(r.data||[]));if((r.data||[]).length<1000)return{data:out}}}
async function loadEv(){const[e,a]=await Promise.all([sb.from("events").select("*").order("d"),allAtt("*")]);S.evErr=e.error?e.error.message:(a.error?a.error.message:null);D.ev=e.data||[];D.att=a.data||[]}
/* دمج الحضور في سجل الشهر: الحضور → [حضر، الإجمالي] + log، والاعتذار → exc (المقبول نص والغير مقبول ربع حسب gx) */
function evMerge(m,mo){
  const r=JSON.parse(JSON.stringify(m.rec[mo]||{})),AMl={};D.att.forEach(a=>{if(a.member_id===m.id)AMl[a.event_id]=a});
  const old=((m.rec[mo]||{}).log)||{},evs=D.ev.filter(e=>evMo(e.d)===mo&&evApplies(e,m)),st=e=>(AMl[e.id]||{}).status||"";
  const keys=new Set(evs.map(e=>e.kind));(r.evk||[]).forEach(k=>keys.add(k));
  r.log=r.log||{};r.exc=r.exc||{};const live=[];
  keys.forEach(k=>{const L=evs.filter(e=>e.kind===k).sort((a,b)=>a.d.localeCompare(b.d));
    if(!L.length){delete r[k];delete r.log[k];delete r.exc[k];return}
    live.push(k);const P=L.filter(e=>st(e)==="present"),X=L.filter(e=>/^ex_/.test(st(e)));
    r[k]=[P.length,L.length];
    const lg=P.map(e=>{const a=AMl[e.id]||{},o={d:e.d,n:e.title};if(hasQ(m.committee,k)){const ol=(old[k]||[]).find(x=>x.d===e.d&&x.n===e.title);o.q=Math.max(0,Math.min(5,a.q!=null?+a.q:ol&&ol.q!=null?+ol.q:0));o.l=a.l!=null?(a.l?1:0):ol&&ol.l!=null?ol.l:0}return o});
    if(lg.length)r.log[k]=lg;else delete r.log[k];
    const ex=X.map(e=>({d:e.d,n:e.title,a:st(e)==="ex_ok"}));
    if(ex.length)r.exc[k]=ex;else delete r.exc[k]});
  r.evk=live;if(!Object.keys(r.log).length)delete r.log;if(!Object.keys(r.exc).length)delete r.exc;
  r.ex=Object.values(r.exc||{}).reduce((a,l)=>a+l.length,0);return r}
const EVT={};
function evSyncSoon(mid,mo,q){clearTimeout(EVT[mid+mo]);EVT[mid+mo]=setTimeout(()=>evSync(mid,mo,q),500)}
async function evSync(mid,mo,quiet,auto){const m=D.members.find(x=>x.id===mid);if(!m)return;if(!auto&&isTomb(mid,mo))tombSet([[mid,mo]],false);const r=evMerge(m,mo);
  const x=await sb.from("records").upsert({member_id:mid,month:mo,data:r},{onConflict:"member_id,month"});
  if(x.error){if(!quiet){S.evMsg="تعذر تحديث تقييم "+nm(m.name)+": "+x.error.message;if(S.tab==="events")render()}return}
  m.rec[mo]=r}
async function evResync(eid,mos){const mids=[...new Set(D.att.filter(a=>a.event_id===eid).map(a=>a.member_id))];await Promise.all(mids.flatMap(mid=>[...new Set(mos)].map(mo=>evSync(mid,mo))))}
function evForm(id){const e=id&&D.ev.find(x=>x.id===id);S.evf=e?{id:e.id,kind:e.kind,title:e.title,d:e.d,tm:e.starts_at?tmLocal(e.starts_at):"",com:(e.committees||[]).length?[...e.committees]:[...COM4],sub:!!e.submit_open,st:e.submit_type||"link",dl:e.deadline?tkLocal(new Date(e.deadline).getTime()):tkLocal(Date.now()+3*864e5),det:e.details||""}:{id:null,kind:"sh",title:"",d:today(),tm:"",com:[...COM4],sub:false,st:"link",dl:tkLocal(Date.now()+3*864e5),det:""};render()}
const evTogC=c=>{const a=S.evf.com;S.evf.com=a.includes(c)?a.filter(x=>x!==c):[...a,c];render()};
const evOpen=id=>{S.evo=S.evo===id?null:id;render()};
async function evSave(){const f=S.evf,m=$("#evfm");if(!f.title.trim()||!f.d){m.textContent="اكتب الاسم والتاريخ";return}
  if(!f.com.length){m.textContent="اختار لجنة واحدة على الأقل";return}
  const tkOn=f.kind==="tk"&&!!f.sub;if(tkOn&&!f.dl){m.textContent="حدد الديدلاين";return}
  const row={kind:f.kind,title:f.title.trim(),d:f.d,committees:f.com.length===COM4.length?[]:f.com},old=f.id&&D.ev.find(x=>x.id===f.id),oldMems=old?evAffected(old):[];
  if(f.kind!=="tk"&&(f.tm||(old&&old.starts_at))){const st=f.tm?new Date(f.d+"T"+f.tm).toISOString():null;Object.assign(row,{starts_at:st});if(!old||!old.starts_at||new Date(old.starts_at).toISOString()!==st)row.rem_sent_at=null}
  if(tkOn||(old&&old.submit_open))Object.assign(row,{submit_open:tkOn,submit_type:tkOn?(f.st==="text"?"text":"link"):"link",deadline:tkOn?new Date(f.dl).toISOString():null,details:tkOn?((f.det||"").trim()||null):null});
  const r=f.id?await sb.from("events").update(row).eq("id",f.id):await sb.from("events").insert(Object.assign({created_by:me.id},row));
  if(r.error){m.textContent=r.error.message;return}
  S.evf=null;S.evm=evMo(f.d);await loadEv();
  if(old&&(evMo(old.d)!==evMo(f.d)||old.kind!==f.kind||JSON.stringify(old.committees||[])!==JSON.stringify(row.committees)))await evResyncMems(oldMems,evMo(old.d));
  RECB=false;await evReconcile();render()}
const evAffected=e=>{const ids=new Set(D.att.filter(a=>a.event_id===e.id).map(a=>a.member_id));return D.members.filter(m=>ids.has(m.id)||evApplies(e,m))};
const evResyncMems=(mems,mo)=>Promise.all(mems.filter(m=>m.rec[mo]).map(m=>evSync(m.id,mo,true)));
async function evDel(id){const e=D.ev.find(x=>x.id===id);if(!e)return;if(!confirm("حذف الحدث ده نهائيًا من كل الأعضاء ومن التقييمات؟"))return;
  const mo=evMo(e.d),mems=evAffected(e);
  const r=await sb.from("events").delete().eq("id",id);if(r.error){S.evMsg=r.error.message;toast(/row-level|policy/i.test(r.error.message)?"مفيش صلاحية تحذف التاسك ده":r.error.message,"err");return render()}
  S.evf=null;S.evo=null;await loadEv();await evResyncMems(mems,mo);RECB=false;await evReconcile();render()}
async function evMark(eid,mid,st){
  const e=D.ev.find(x=>x.id===eid),cur=D.att.find(a=>a.event_id===eid&&a.member_id===mid);let err;
  if(cur&&cur.status===st){D.att=D.att.filter(a=>a!==cur);render();err=(await sb.from("attendance").delete().eq("event_id",eid).eq("member_id",mid)).error}
  else{const row={event_id:eid,member_id:mid,status:st,q:cur?cur.q:null,l:cur?cur.l:null,by_member:me.id,updated_at:new Date().toISOString()};D.att=D.att.filter(a=>a!==cur).concat(row);render();err=(await sb.from("attendance").upsert(row,{onConflict:"event_id,member_id"})).error}
  if(err){S.evMsg=err.message;render();return}
  evSyncSoon(mid,evMo(e.d))}
async function evQL(eid,mid){const e=D.ev.find(x=>x.id===eid),cur=D.att.find(a=>a.event_id===eid&&a.member_id===mid);if(!cur)return;
  const qv=$("#q_"+eid+"_"+mid).value;cur.q=qv===""?null:Math.max(0,Math.min(5,+qv));cur.l=$("#l_"+eid+"_"+mid).checked;cur.updated_at=new Date().toISOString();
  const r=await sb.from("attendance").upsert(cur,{onConflict:"event_id,member_id"});if(r.error){S.evMsg=r.error.message;return render()}evSyncSoon(mid,evMo(e.d))}
async function evAll(eid){const e=D.ev.find(x=>x.id===eid),AM=evAM(),rows=evMems(e).filter(m=>!AM[eid+"|"+m.id]).map(m=>({event_id:eid,member_id:m.id,status:"present",q:null,l:null,by_member:me.id,updated_at:new Date().toISOString()}));
  if(!rows.length)return;D.att=D.att.concat(rows);render();const r=await sb.from("attendance").upsert(rows,{onConflict:"event_id,member_id"});
  if(r.error){S.evMsg=r.error.message;return render()}rows.forEach(x=>evSyncSoon(x.member_id,evMo(e.d)))}
function evPanel(e,mem,AM){
  if(!mem.length)return'<p class="mu" style="margin-top:8px">مفيش أعضاء من متابعينك ينطبق عليهم الحدث ده.</p>';
  const cnt=s=>mem.filter(m=>(AM[e.id+"|"+m.id]||{}).status===s).length,un=mem.filter(m=>!AM[e.id+"|"+m.id]).length,tk=e.kind==="tk";
  return`<div style="margin-top:8px;border-top:1px solid var(--bd);padding-top:8px"><div class="row"><button class="g" onclick="evAll('${e.id}')">✓ حضّر اللي لسه</button><span class="mu">${tk?"تم":"حضر"} ${cnt("present")} · ${tk?"لم يتم":"غاب"} ${cnt("absent")} · ½ ${cnt("ex_ok")} · ¼ ${cnt("ex_no")}${un?` · ⬜ ${un} لسه`:""}</span></div>`+
  mem.map(m=>{const a=AM[e.id+"|"+m.id]||{},s=a.status,q=tk&&hasQ(m.committee,"tk")&&s==="present";
    return`<div class="lb" style="flex-wrap:wrap;gap:6px">${avatar(m)}<div style="flex:1;min-width:110px"><b style="font-size:14px">${esc(nm(m.name))}</b><div class="mu" style="font-size:11px">${esc(m.committee)}</div></div>
    <div class="row" style="gap:4px">${[["present",tk?"تم":"حضر"],["absent",tk?"لم يتم":"غاب"],["ex_ok","½ مقبول"],["ex_no","¼ غير مقبول"]].map(([st,l])=>`<button class="g chip ${s===st?"on":""}" style="padding:4px 9px;font-size:12px;border-radius:8px" onclick="evMark('${e.id}','${m.id}','${st}')">${l}</button>`).join("")}</div>
    ${q?`<div class="row" style="width:100%;gap:8px"><input type="number" id="q_${e.id}_${m.id}" min="0" max="5" step="0.5" placeholder="الجودة /5" value="${a.q??""}" style="width:110px" onchange="evQL('${e.id}','${m.id}')"><label style="display:flex;gap:5px;align-items:center;margin:0;color:var(--tx)"><input type="checkbox" id="l_${e.id}_${m.id}" style="width:auto" ${a.l?"checked":""} onchange="evQL('${e.id}','${m.id}')"> سلّم في الديدلاين</label></div>`:""}</div>`}).join("")+`</div>`}
function evFormHtml(){const f=S.evf;return`<div class="card" style="border-color:var(--pr)"><b>${f.id?"تعديل الحدث":"حدث جديد"}</b>
  <label>النوع</label><select onchange="S.evf.kind=this.value;render()">${KEYS.map(([k,n])=>`<option value="${k}" ${f.kind===k?"selected":""}>${EVI[k]||"•"} ${n}</option>`).join("")}</select>
  <label>الاسم / الوصف</label><input value="${esc(f.title)}" oninput="S.evf.title=this.value" placeholder="مثال: نزولة مستشفى أبو الريش">
  <label>التاريخ</label><input type="date" value="${esc(f.d)}" oninput="S.evf.d=this.value">${f.kind!=="tk"?`<label>الساعة (اختياري، بنبعت تذكير للأعضاء قبلها بساعة)</label><input type="time" value="${esc(f.tm||"")}" oninput="S.evf.tm=this.value">`:""}${f.kind==="tk"?`<label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" style="width:auto" ${f.sub?"checked":""} onchange="S.evf.sub=this.checked;render()"> تسليم من الأعضاء عبر الموقع (بديدلاين)</label>${f.sub?`<label>الديدلاين (التاريخ والوقت)</label><input type="datetime-local" value="${esc(f.dl)}" oninput="S.evf.dl=this.value"><label>التسليم يكون على</label><select onchange="S.evf.st=this.value"><option value="link" ${f.st!=="text"?"selected":""}>🔗 لينك</option><option value="text" ${f.st==="text"?"selected":""}>📝 نص</option></select><label>تفاصيل التاسك (اختياري)</label><textarea rows="3" oninput="S.evf.det=this.value">${esc(f.det||"")}</textarea>`:""}`:""}
  <label>اللجان المشاركة</label><div class="row">${COM4.map(c=>`<button type="button" class="g chip ${f.com.includes(c)?"on":""}" onclick="evTogC('${c}')">${c}</button>`).join("")}</div>
  <p class="err" id="evfm"></p><div class="row"><button onclick="evSave()">حفظ</button><button class="g" onclick="S.evf=null;render()">إلغاء</button>${f.id?`<button class="d" onclick="evDel('${f.id}')">حذف</button>`:""}</div></div>`}
function eventsView(){
  if(S.evErr)return`<div class="card"><b>📅 الأحداث والحضور</b><p class="err">الأحداث مش شغالة: ${esc(S.evErr)} — شغّل setup.sql في Supabase.</p></div>`;
  const ms=[...new Set([...D.ev.map(e=>evMo(e.d)),evMo(today())])].sort().reverse(),mo=ms.includes(S.evm)?S.evm:ms[0],AM=evAM();
  const esk=["new","old","kind"].includes(S.evsrt)?S.evsrt:"new",L=D.ev.filter(e=>evMo(e.d)===mo).sort(esk==="old"?(a,b)=>a.d.localeCompare(b.d):esk==="kind"?(a,b)=>String(a.kind).localeCompare(String(b.kind))||b.d.localeCompare(a.d):(a,b)=>b.d.localeCompare(a.d));
  return`<div class="card"><div class="row"><b style="flex:1">📅 الأحداث والحضور</b>${canEv()?`<button onclick="evForm()">➕ إضافة حدث</button>`:""}</div>
  <label>الشهر</label><select onchange="S.evm=this.value;S.evo=null;render()">${ms.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}</option>`).join("")}</select>${L.length>1?sortBar("evsrt",[["new","الأحدث"],["old","الأقدم"],["kind","النوع"]],esk):""}
  ${S.evMsg?`<p class="err">${esc(S.evMsg)}</p>`:""}
  <p class="mu" style="margin:8px 0 0">${canMark()?"دوس على الحدث وسجّل حضور أعضائك. الاعتذار المقبول بيتحسب نص والغير مقبول ربع، وتقييم الشهر بيتحدّث تلقائي. اللي مش متسجّل مش بيتحسب عليه حاجة.":"ضيف الحدث (نزولة / تاسك / سيشن / اجتماع) بتاريخه، وبعدها مسؤولو الـHR يسجّلوا الحضور لأعضائهم."}</p></div>`+
  (S.evf&&canEv()?evFormHtml():"")+
  (L.map(e=>{const mem=canMark()?evMems(e):[],done=mem.filter(m=>AM[e.id+"|"+m.id]).length,open=S.evo===e.id&&canMark();
    return`<div class="card" style="padding:10px"><div class="row" style="flex-wrap:nowrap"><span style="font-size:22px">${EVI[e.kind]||"•"}</span><div style="flex:1;min-width:0"><b>${esc(e.title)}</b><div class="mu">${fmtD(e.d)}${e.starts_at?" · "+tmFmt(e.starts_at):""} · ${esc(KN[e.kind]||e.kind)} · ${(e.committees||[]).length?e.committees.map(esc).join(" + "):"كل اللجان"}</div>${canMark()?`<div class="mu">اتسجّل ${done} من ${mem.length}</div>`:""}</div></div>
    <div class="row" style="margin-top:6px">${canScan()?`<button onclick="scnOpen('${e.id}')">📷 مسح الحضور</button>`:""}${canScan()&&(e.kind==="se"||e.kind==="mt")?`<button class="g" onclick="ckHostOpen('${e.id}')">🟢 حضور أونلاين</button>`:""}${canMark()&&(e.kind==="se"||e.kind==="mt")?`<button class="g" onclick="rpOpen('${e.id}')">⬆ استيراد تقرير</button>`:""}${canMark()?`<button class="g" onclick="evOpen('${e.id}')">${open?"إغلاق":"تسجيل يدوي"}</button>`:""}${canEv()?`<button class="g" onclick="evForm('${e.id}')">تعديل</button>`:""}</div>${open?evPanel(e,mem,AM):""}</div>`}).join("")||'<p class="mu">مفيش أحداث في الشهر ده.</p>')}

/* ---------- QR (مولّد داخلي بدون مكتبات: ECC=M، إصدارات 1-3) ---------- */
function qrMatrix(text){
  const data=[...new TextEncoder().encode(text)],cap=[0,16,28,44];let v=1;
  while(v<=3&&data.length>Math.floor((cap[v]*8-12)/8))v++;
  if(v>3)throw new Error("QR text too long");
  const dcw=cap[v],ecl=[0,10,16,26][v],size=17+4*v;
  let bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
  put(4,4);put(data.length,8);data.forEach(b=>put(b,8));put(0,Math.min(4,dcw*8-bits.length));
  while(bits.length%8)bits.push(0);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(""),2));
  for(let p=0xEC;cw.length<dcw;p^=0xEC^0x11)cw.push(p);
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z&255};
  let div=new Array(ecl).fill(0);div[ecl-1]=1;let root=1;
  for(let i=0;i<ecl;i++){for(let j=0;j<ecl;j++){div[j]=mul(div[j],root);if(j+1<ecl)div[j]^=div[j+1]}root=mul(root,2)}
  const rem=new Array(ecl).fill(0);cw.forEach(b=>{const f=b^rem.shift();rem.push(0);div.forEach((c,i)=>rem[i]^=mul(c,f))});
  const all=cw.concat(rem);
  const M=Array.from({length:size},()=>new Array(size).fill(false)),F=Array.from({length:size},()=>new Array(size).fill(false));
  const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
  for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  [[3,3],[size-4,3],[3,size-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)set(x,y,d!==2&&d!==4)}});
  if(v>=2){const a=size-7;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(a+dx,a+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
  const fmt=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)!==0;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(size-1-i,8,g(i));for(let i=8;i<15;i++)set(8,size-15+i,g(i));set(8,size-8,true)};
  fmt(0);
  let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)!==0;i++}}}
  const mk=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&mk[m](x,y))M[y][x]=!M[y][x]};
  const pen=()=>{let p=0;
    for(let t=0;t<2;t++){for(let a=0;a<size;a++){let run=1,prev=null;for(let b=0;b<size;b++){const c=t?M[b][a]:M[a][b];if(c===prev){run++;if(run===5)p+=3;else if(run>5)p++}else{run=1;prev=c}}}}
    for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    const pat=[true,false,true,true,true,false,true];
    for(let t=0;t<2;t++)for(let a=0;a<size;a++)for(let b=0;b+7<=size;b++){let ok=true;for(let k=0;k<7;k++){const c=t?M[b+k][a]:M[a][b+k];if(c!==pat[k]){ok=false;break}}if(ok)p+=40}
    let dark=0;M.forEach(r=>r.forEach(c=>{if(c)dark++}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p};
  let best=0,bp=1e9;for(let m=0;m<8;m++){apply(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}apply(m)}
  apply(best);fmt(best);return{size,get:(x,y)=>M[y][x]}}
function qrCanvas(text,px,quiet){const q=qrMatrix(text),Q=quiet==null?4:quiet,n=q.size+Q*2,c=document.createElement("canvas");c.width=c.height=n*px;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#000";
  for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++)if(q.get(x,y))g.fillRect((x+Q)*px,(y+Q)*px,px,px);return c}
const QRP="TM1:";
async function qrLoad(){S.qr="loading";const r=await sb.rpc("my_qr");S.qr=r.error?"ERR:"+r.error.message:(r.data||"ERR:no member");render()}
function qrCard(){
  if(S.qr===undefined)qrLoad();
  if(S.qr===undefined||S.qr==="loading")return`<div class="card"><b>🪪 كود الحضور بتاعك</b><p class="mu">جاري التحميل…</p></div>`;
  if(String(S.qr).startsWith("ERR"))return`<div class="card"><b>🪪 كود الحضور بتاعك</b><p class="err">مش متاح دلوقتي (${esc(String(S.qr).slice(4))}). لو انت الأدمن شغّل setup.sql في Supabase.</p></div>`;
  if(S.qrUrl_t!==S.qr){S.qrUrl=qrCanvas(QRP+S.qr,16,4).toDataURL();S.qrW=(qrMatrix(QRP+S.qr).size+8)*8;S.qrUrl_t=S.qr}
  return`<div class="card" style="text-align:center"><b>🪪 كود الحضور بتاعك</b><p class="mu" style="margin:4px 0 10px">اعرض الكود ده للـHR في أي نزولة أو اجتماع، بيمسحوه وحضورك بيتسجّل لوحده. ما تبعتهوش لحد.</p><img src="${S.qrUrl}" alt="QR" style="width:${S.qrW}px;max-width:100%;height:auto;background:#fff;border-radius:14px;image-rendering:pixelated"><div class="row" style="justify-content:center;margin-top:10px"><button onclick="qrSave()">⬇ حفظ كصورة</button></div></div>`}
function qrSave(){
  if(!S.qr||String(S.qr).startsWith("ERR")||!me)return;const W=900,H=1150,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  g.fillStyle="#0b1b66";g.fillRect(0,0,W,H);g.fillStyle="#fff";g.beginPath();g.roundRect?g.roundRect(60,170,780,780,36):g.rect(60,170,780,780);g.fill();
  g.drawImage(qrCanvas(QRP+S.qr,20,0),110,220,680,680);
  g.fillStyle="#fff";g.textAlign="center";g.direction="ltr";g.font="800 60px sans-serif";g.fillText("YLY Dakahlia",W/2,110);
  g.font="800 56px sans-serif";g.fillText(nm(me.name),W/2,1030);g.fillStyle="#c9d3ff";g.font="700 38px sans-serif";g.fillText((me.committee||"")+" · كود الحضور",W/2,1095);
  c.toBlob(b=>dlBlob(b,"attendance-qr.png"))}
/* ---------- صفحة سجل الحضور (للأدمن) + تحميل شيت ---------- */
const stL=(k,s)=>s==="present"?(k==="tk"?"تم":"حضر"):s==="absent"?(k==="tk"?"لم يتم":"غاب"):s==="ex_ok"?"اعتذار مقبول":s==="ex_no"?"اعتذار غير مقبول":"";
function attSel(){
  const ms=[...new Set(D.ev.map(e=>evMo(e.d)))].sort().reverse(),mo=ms.includes(S.atm)?S.atm:ms[0],cf=S.atc||"all",ef=S.ate||"all";
  const all=D.ev.filter(e=>evMo(e.d)===mo).sort((a,b)=>a.d.localeCompare(b.d)||a.title.localeCompare(b.title));
  const evs=ef==="all"?all:all.filter(e=>e.id===ef);
  const mem=D.members.filter(m=>(cf==="all"||m.committee===cf)&&evs.some(e=>evApplies(e,m))).sort((a,b)=>String(a.committee).localeCompare(String(b.committee))||nm(a.name).localeCompare(nm(b.name)));
  return{ms,mo,cf,ef,all,evs,mem,AM:evAM()}}
function attCell(X,e,m){return evApplies(e,m)?(X.AM[e.id+"|"+m.id]||false):null}
function attView(){
  if(S.evErr)return`<div class="card"><b>📋 سجل الحضور</b><p class="err">مش شغال: ${esc(S.evErr)} — شغّل setup.sql في Supabase.</p></div>`;
  const X=attSel();
  if(!X.ms.length)return`<div class="card"><b>📋 سجل الحضور</b><p class="mu">مفيش أحداث لسه. ضيف أحداث من تبويب 📅 الأحداث وسجّل الحضور.</p></div>`;
  const tot={present:0,absent:0,ex_ok:0,ex_no:0,none:0};
  X.mem.forEach(m=>X.evs.forEach(e=>{const c=attCell(X,e,m);if(c===null)return;tot[c?c.status:"none"]++}));
  const sym=(e,c)=>c===null?'<span class="mu">·</span>':!c?'<span class="mu">–</span>':c.status==="present"?`<b style="color:var(--ok)">✓</b>${e.kind==="tk"&&c.q!=null?`<span class="mu"> ${c.q}</span>`:""}`:c.status==="absent"?'<b style="color:var(--bad)">✗</b>':c.status==="ex_ok"?'<b style="color:var(--warn)">½</b>':'<b style="color:var(--warn)">¼</b>';
  const head=`<div class="card"><div class="row"><b style="flex:1">📋 سجل الحضور</b><button onclick="attCsv('m')">⬇ شيت (مصفوفة)</button><button class="g" onclick="attCsv('d')">⬇ تفصيلي</button></div>
  <div class="grid3"><div><label>الشهر</label><select onchange="S.atm=this.value;S.ate='all';render()">${X.ms.map(k=>`<option value="${k}" ${k===X.mo?"selected":""}>${ml(k)}</option>`).join("")}</select></div>
  <div><label>اللجنة</label><select onchange="S.atc=this.value;render()"><option value="all">كل اللجان</option>${COM4.map(c=>`<option ${X.cf===c?"selected":""}>${c}</option>`).join("")}</select></div>
  <div><label>الحدث</label><select onchange="S.ate=this.value;render()"><option value="all">كل الأحداث</option>${X.all.map(e=>`<option value="${e.id}" ${X.ef===e.id?"selected":""}>${fmtD(e.d)} · ${esc(e.title)}</option>`).join("")}</select></div></div>
  <div class="row" style="margin-top:10px"><span class="pill up">✓ ${tot.present}</span><span class="pill dn">✗ ${tot.absent}</span><span class="pill st">½ ${tot.ex_ok}</span><span class="pill st">¼ ${tot.ex_no}</span><span class="pill">– لسه ${tot.none}</span></div></div>`;
  if(!X.mem.length)return head+'<p class="mu">مفيش أعضاء ينطبق عليهم الفلتر ده.</p>';
  const th=X.evs.map(e=>`<th title="${esc(e.title)}">${EVI[e.kind]||""}<br>${fmtD(e.d)}<span>${esc(e.title)}</span></th>`).join("");
  const foot=X.evs.map(e=>{const c=s=>X.mem.filter(m=>{const a=attCell(X,e,m);return a&&a.status===s}).length,n=X.mem.filter(m=>attCell(X,e,m)===false).length;return`<td>✓${c("present")} ✗${c("absent")}<br>½${c("ex_ok")} ¼${c("ex_no")}${n?`<br><span class="mu">–${n}</span>`:""}</td>`}).join("");
  const rows=X.mem.map(m=>{let p=0,xo=0,xn=0,a=0;const tds=X.evs.map(e=>{const c=attCell(X,e,m);if(c){if(c.status==="present")p++;else if(c.status==="absent")a++;else if(c.status==="ex_ok")xo++;else xn++}return`<td>${sym(e,c)}</td>`}).join("");
    return`<tr><td class="s">${esc(nm(m.name))} <span class="mu">${esc(m.committee)}</span></td>${tds}<td><b>${p}</b></td><td>${xo+xn?`${xo}½ ${xn}¼`:"0"}</td><td>${a}</td></tr>`}).join("");
  return head+`<div class="attw"><table class="att"><thead><tr><th class="s">العضو</th>${th}<th>حضر</th><th>اعتذار</th><th>غاب</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td class="s">الإجمالي</td>${foot}<td></td><td></td><td></td></tr></tfoot></table></div>`}
function csvDl(rows,name){const csv="\ufeff"+rows.map(r=>r.map(c=>'"'+String(c==null?"":c).replace(/"/g,'""')+'"').join(",")).join("\n");dlBlob(new Blob([csv],{type:"text/csv;charset=utf-8"}),name)}
function attCsv(kind){
  const X=attSel(),by=id=>{const m=D.members.find(x=>x.id===id);return m?m.name:""},tm=t=>t?new Date(t).toLocaleString("en-GB",{hour12:false}).replace(",",""):"";let R;
  if(kind==="m"){
    R=[["الاسم","اللجنة",...X.evs.map(e=>fmtD(e.d)+" - "+e.title),"حضر","اعتذار مقبول","اعتذار غير مقبول","غاب","لم يُسجّل"]];
    X.mem.forEach(m=>{const c={present:0,ex_ok:0,ex_no:0,absent:0,none:0};
      const cells=X.evs.map(e=>{const a=attCell(X,e,m);if(a===null)return"-";if(!a){c.none++;return""}c[a.status]++;return stL(e.kind,a.status)});
      R.push([m.name,m.committee,...cells,c.present,c.ex_ok,c.ex_no,c.absent,c.none])})}
  else{
    R=[["الشهر","التاريخ","النوع","الحدث","الاسم","اللجنة","الحالة","الجودة","سلّم في الميعاد","وقت التسجيل","سجّله"]];
    X.evs.forEach(e=>X.mem.forEach(m=>{const a=attCell(X,e,m);if(a===null)return;R.push([X.mo,e.d,KN[e.kind]||e.kind,e.title,m.name,m.committee,a?stL(e.kind,a.status):"لم يُسجّل",a&&a.q!=null?a.q:"",a&&a.l!=null?(a.l?"نعم":"لا"):"",a?tm(a.updated_at):"",a?by(a.by_member):""])}))}
  csvDl(R,"attendance-"+X.mo+(kind==="m"?"":"-details")+".csv")}
/* ---------- سكانر الحضور (QR) ---------- */
const canScan=()=>!!(me&&(canMark()||canEv()));
let SC=null,RECB=false;
const evSig=r=>JSON.stringify([r.sh,r.tk,r.se,r.mt,r.log,r.exc,r.evk,r.ex]);
/* مطابقة سجلات الشهور مع الحضور المتسجّل (مثلاً لو الحضور اتسجّل بالمسح من HR مش متابع للعضو) */
async function evReconcile(){
  if(RECB||!canMark())return;RECB=true;let n=0;
  try{const mine=isAdm()?D.members:myFollows(),jobs=[],mos=[...new Set(D.ev.map(e=>evMo(e.d)))];
    mos.forEach(mo=>mine.forEach(m=>{if(!D.ev.some(e=>evMo(e.d)===mo&&evApplies(e,m))||isTomb(m.id,mo))return;
      if(evSig(m.rec[mo]||{})!==evSig(evMerge(m,mo))){n++;jobs.push(evSync(m.id,mo,true,true))}}));
    await Promise.all(jobs)}catch(e){console.error(e)}
  RECB=false;if(n)render()}
let _jq=null;
function scnLoadScript(u){return new Promise((res,rej)=>{const t=document.createElement("script");t.src=u;t.onload=()=>res();t.onerror=()=>rej(new Error("jsqr"));document.head.appendChild(t)})}
function scnLoadJsQR(){return _jq||(_jq=(async()=>{if(window.jsQR)return;try{await scnLoadScript("https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js")}catch(e){await scnLoadScript("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js")}if(!window.jsQR)throw new Error("jsqr")})().catch(e=>{_jq=null;throw e}))}
async function scnDecoder(){
  if("BarcodeDetector" in window){try{const d=new BarcodeDetector({formats:["qr_code"]});return{name:"المتصفح",f:async(v)=>{const r=await d.detect(v);return r&&r[0]?r[0].rawValue:null}}}catch(e){}}
  await scnLoadJsQR();const c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});let n=0;
  return{name:"jsQR",f:async(v,boost)=>{const vw=v.videoWidth||v.width||640,vh=v.videoHeight||v.height||480,tries=boost?[1400,960,640]:[n++%2?520:960];
    for(const mw of tries){const k=Math.min(1,mw/vw);c.width=Math.max(8,Math.round(vw*k));c.height=Math.max(8,Math.round(vh*k));g.drawImage(v,0,0,c.width,c.height);
      const d=g.getImageData(0,0,c.width,c.height),r=window.jsQR(d.data,c.width,c.height,{inversionAttempts:boost||n%3===0?"attemptBoth":"dontInvert"});if(r&&r.data)return r.data}
    return null}}}
let _ac=null;
function beep(ok){try{_ac=_ac||new(window.AudioContext||window.webkitAudioContext)();const o=_ac.createOscillator(),g=_ac.createGain();o.frequency.value=ok?880:220;g.gain.value=.15;o.connect(g);g.connect(_ac.destination);o.start();o.stop(_ac.currentTime+(ok?.12:.3))}catch(e){}if(navigator.vibrate)navigator.vibrate(ok?60:[80,60,80])}
async function scnOpen(eid){
  const e=D.ev.find(x=>x.id===eid);if(!e)return;scnClose();
  SC={e,stream:null,busy:false,last:"",lastT:0,log:[],tm:0,dead:false};
  const el=document.createElement("div");el.id="scn";el.className="scn";document.body.appendChild(el);document.body.style.overflow="hidden";
  el.innerHTML=`<div class="scn-top"><button class="g" onclick="scnClose(true)">✕ إغلاق</button><div style="flex:1;min-width:0"><b>📷 مسح الحضور</b><div class="mu" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${EVI[e.kind]||""} ${esc(e.title)} · ${fmtD(e.d)}</div></div><span class="pill up" id="scnc">0</span></div>
  <div class="scn-cam"><video id="scv" playsinline webkit-playsinline muted autoplay></video><div class="scn-frame"></div></div>
  <div class="row" style="padding:6px 12px;justify-content:space-between;background:#0d1226"><span class="mu" id="scns">…</span><label class="btn g" style="margin:0;padding:6px 12px;font-size:13px;color:#fff">📸 صوّر الكود<input type="file" accept="image/*" capture="environment" hidden onchange="scnPhoto(this.files[0]);this.value=''"></label></div>
  <div id="scnr" class="scn-res">جاري فتح الكاميرا…</div><div id="scnl" class="scn-list"></div>`;
  try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("nomedia");
    try{_ac=_ac||new(window.AudioContext||window.webkitAudioContext)();if(_ac.state==="suspended")_ac.resume()}catch(e){}
    SC.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false}).catch(()=>navigator.mediaDevices.getUserMedia({video:true,audio:false}));
    const v=$("#scv");if(!v||SC.dead){scnStop();return}v.muted=true;v.setAttribute("playsinline","");v.srcObject=SC.stream;await v.play().catch(()=>{});
    scnSt("بحمّل قارئ الكود…");SC.det=await scnDecoder();scnSt("الكاميرا شغالة · القارئ: "+SC.det.name);scnRes("","وجّه الكاميرا على كود العضو… قرّبه لحد ما يملا الإطار");scnTick()
  }catch(er){scnRes("bad",er&&er.message==="jsqr"?"محتاج إنترنت عشان يحمّل قارئ الكود. جرّب تاني.":"مقدرتش أفتح الكاميرا. اسمح للموقع بالكاميرا من إعدادات المتصفح (ولازم الموقع يكون https).")}}
const scnSt=t=>{const e=$("#scns");if(e)e.textContent=t};
function scnStop(){if(!SC)return;SC.dead=true;clearTimeout(SC.tm);if(SC.stream)SC.stream.getTracks().forEach(t=>t.stop())}
function scnClose(done){if(!SC&&!$("#scn"))return;const had=SC&&SC.log.length;scnStop();const el=$("#scn");if(el)el.remove();document.body.style.overflow="";SC=null;if(done&&had){render();evReconcile()}}
function scnRes(cls,html){const r=$("#scnr");if(r){r.className="scn-res "+cls;r.innerHTML=html}}
async function scnTick(){
  if(!SC||SC.dead)return;const v=$("#scv");let raw=null;
  try{if(v&&v.readyState>=2&&!SC.busy){raw=await SC.det.f(v);SC.fr=(SC.fr||0)+1;if(SC.fr%8===0)scnSt("الكاميرا شغالة · القارئ: "+SC.det.name+" · "+(v.videoWidth||0)+"×"+(v.videoHeight||0))}}catch(e){scnSt("خطأ في القراءة: "+(e.message||e))}
  if(raw&&!SC.busy){const now=Date.now();if(raw!==SC.last||now-SC.lastT>4000){SC.last=raw;SC.lastT=now;await scnHandle(raw)}else SC.lastT=now}
  if(SC&&!SC.dead)SC.tm=setTimeout(scnTick,250)}
async function scnPhoto(f){
  if(!f||!SC)return;scnRes("","جاري قراءة الصورة…");
  try{const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
    const raw=await SC.det.f(c,true);if(!raw){beep(false);scnRes("bad","❌ مقدرتش أقرا كود في الصورة. قرّب أكتر والكود يملا الصورة وجرّب تاني.");return}
    SC.last="";await scnHandle(raw)}catch(e){scnRes("bad","❌ "+esc(e.message||String(e)))}}
async function scnHandle(raw){
  SC.busy=true;const e=SC.e;
  if(!raw.startsWith(QRP)){beep(false);scnRes("bad","❌ ده مش كود حضور بتاع الموقع");SC.busy=false;return}
  scnRes("","جاري التسجيل…");
  const r=await sb.rpc("scan_checkin",{p_event:e.id,p_token:raw.slice(QRP.length)});
  if(!SC){return}
  const d=r.data;
  if(r.error||!d||!d.ok){beep(false);scnRes("bad",r.error?"❌ "+esc(r.error.message):d&&d.error==="token"?"❌ كود غير صالح (العضو ممكن يكون جدّده)":"❌ الحدث مش موجود");SC.busy=false;return}
  const m=d.member,ok=d.result!=="already",tm=new Date(d.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
  beep(ok);
  const msg=d.result==="new"?"✓ اتسجّل حضوره":d.result==="updated"?"✓ اتسجّل حضوره (كان متسجّل غايب/معتذر)":"⚠ مسجّل حضوره قبل كده الساعة "+tm;
  scnRes(ok?"ok":"warn",`<div class="row" style="flex-wrap:nowrap;justify-content:center;gap:12px">${m.avatar_url?imgT(m.avatar_url,"av lg","width:72px;height:72px"):`<div class="av lg" style="width:72px;height:72px">${esc((m.name||"?")[0])}</div>`}<div style="text-align:start"><b style="font-size:19px">${esc(nm(m.name))}</b><div>${esc(m.committee)}</div><div>${msg}</div></div></div>${d.applies?"":`<div style="margin-top:8px;color:#ffd27a">⚠ لجنته مش من لجان الحدث ده — حضوره مش هيتحسب في تقييمه.</div>`}`);
  if(d.result!=="already"){
    const row={event_id:e.id,member_id:m.id,status:"present",q:null,l:null,by_member:me.id,updated_at:d.at};
    D.att=D.att.filter(a=>!(a.event_id===e.id&&a.member_id===m.id)).concat(row);
    if(d.applies)evSyncSoon(m.id,evMo(e.d),true)}
  if(!SC.log.some(x=>x.id===m.id))SC.log.unshift({id:m.id,name:nm(m.name),c:m.committee,t:tm,w:d.applies});
  const c=$("#scnc");if(c)c.textContent=SC.log.length;const l=$("#scnl");if(l)l.innerHTML=SC.log.map(x=>`<div class="lb"><span style="flex:1">${esc(x.name)} <span class="mu">${esc(x.c)}</span></span><span class="mu">${x.t}</span></div>`).join("");
  SC.busy=false}
/* ---------- واجهة: تنقل سفلي / انتقالات / إشعارات / تحديث ناعم ---------- */
let CUR_ADJ=null,NAV=null,RKEY="",MKEY="",DEFI=null,LASTME=null;
const YI_P={
phones:"M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1",
home:"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
chat:"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
members:"M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 5.2a3.5 3.5 0 0 1 0 6.6",
user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
userplus:"M15 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 3 18.5V20M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 8v6M16 11h6",
grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
trophy:"M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3",
announce:"M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11",
eye:"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
check:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.7 2.7L16 9.8",
events:"M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 10h16M8 3v4M16 3v4",
att:"M9 4h6v3H9zM8 5.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-2M9 14l2 2 4-4",
security:"M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6zM9 12l2 2 4-4",
shield:"M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z",
alert:"M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6zM12 8v4M12 15.5h.01",
link:"M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1",
board:"M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18",
photos:"M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 16l-5-5-8 8",
albums:"M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
palette:"M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.3-1.8-.4-.9.2-2 1.2-2H17a4 4 0 0 0 4-4c0-5-4-10-9-10zM7.5 12h.01M10 7.5h.01M15 7.5h.01",
chart:"M4 20V10M10 20V4M16 20v-7M21 20H3",
flask:"M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3M7.5 14h9",
network:"M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9",
tasks:"M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17",
heart:"M12 20s-8-4.9-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.1 12 20 12 20z",
bot:"M12 3v3M7 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM9 13h.01M15 13h.01M9.5 17h5",
forms:"M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 17h6",
cake:"M4 21h16M5 21v-8a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v8M5 16c2 1.5 3.5 1.5 5 0s3.5-1.5 5 0 2.5 1 4 0M12 12V9M12 6.5c.8-1 .8-1.7 0-2.6-.8.9-.8 1.6 0 2.6z",
card:"M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 12.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM5.5 16c.4-1.6 1.4-2.3 2.5-2.3s2.1.7 2.5 2.3M14 10h4M14 14h3",
trash:"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
menu:"M4 7h16M4 12h16M4 17h16",
search:"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
send:"M21 3 10 14M21 3l-7 18-4-7-7-4z",
back:"M5 12h14M13 6l6 6-6 6",
smile:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
dots:"M12 5h.01M12 12h.01M12 19h.01",
filter:"M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
down:"M6 9l6 6 6-6",
x:"M6 6l12 12M18 6L6 18",
bell:"M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4",
moon:"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
dot:"M12 12h.01"};
const yi=(n,c)=>`<svg class="yi${c?" "+c:""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${YI_P[n]||YI_P.dot}"/></svg>`;
window.yi=yi;
const NI={forms:yi("forms"),chat:yi("chat"),home:yi("home"),members:yi("members"),req:yi("userplus"),committees:yi("grid"),dash:yi("trophy"),announce:yi("announce"),seen:yi("eye"),hr:yi("check"),events:yi("events"),att:yi("att"),security:yi("security"),sheets:yi("link"),board:yi("board"),photos:yi("photos"),designs:yi("palette"),follow:yi("members"),me:yi("user"),leaders:yi("shield"),bcom:yi("chart"),evals:yi("chart"),tec:yi("flask"),hrmap:yi("network"),tasks:yi("tasks"),axes:yi("heart"),bello:yi("bot"),mod:yi("alert")};
const NLB={forms:"الفورمز",chat:"الشات",home:"الرئيسية",members:"الأعضاء",req:"الطلبات",committees:"اللجان",dash:"لوحة الشرف",announce:"الإعلان",seen:"الدخول",hr:"تسجيلات HR",events:"الأحداث",att:"سجل الحضور",security:"الأمان",sheets:"الشيتات",board:"البورد",photos:"الصور",designs:"الديزاينات",follow:"المتابعة",me:"حسابي",leaders:"المسؤولون",bcom:"لجنتي",evals:"التقييمات",tec:"TEC",hrmap:"توزيع HR",tasks:"التاسكات",axes:"لأهلنا",bello:"بيلو",mod:"رقابة"};
const ADM_MAIN=["home","members","events","req"];
const chatFirst=a=>a.includes("chat")?["chat"].concat(a.filter(x=>x!=="chat")):a;
const navSplit=()=>{const ids=(NAV||[]).map(t=>t[0]);if(!isAdm()&&ids.length<=4)return[chatFirst(ids),[]];let pins=null;try{pins=JSON.parse(localStorage.getItem("tm-pins:"+(me&&me.id))||"null")}catch(e){}pins=Array.isArray(pins)?pins.filter(x=>ids.includes(x)).slice(0,4):[];let m=pins.length?pins:(isAdm()?ADM_MAIN.filter(x=>ids.includes(x)):ids.slice(0,4));if(ids.includes("chat")&&!m.includes("chat"))m=m.concat("chat");m=chatFirst(m);return[m,ids.filter(x=>!m.includes(x))]};
function navHtml(){
  if(!NAV||!me)return"";const[main,rest]=navSplit(),pend=isAdm()?D.signups.filter(s=>s.status==="pending").length:0;
  const b=id=>`<button class="${S.tab===id?"on":""}" onclick="navGo('${id}')"><i>${NI[id]||(MM_EXTRA[id]||[])[0]||"•"}</i><span>${NLB[id]||(MM_EXTRA[id]||[])[1]||id}</span>${id==="chat"?(window.chtBadgeHtml?chtBadgeHtml():""):""}${id==="req"&&pend?`<em>${pend}</em>`:""}</button>`;
  return`<div class="nav"><div class="nav-in">${main.map(b).join("")}<button class="${rest.includes(S.tab)||S.more?"on":""}" onclick="S.more=!S.more;render()"><i>${yi("menu")}</i><span>المزيد</span></button></div></div>`}
function navGo(id,fresh){if(id==="security")S.auLoaded=0;if(id==="sheets")S.ssLoaded=0;if(fresh)delete SCR[id];
  try{if(OVH){OVH=false;if(id===S.tab){_ign++;history.back()}else history.replaceState({tab:id},"")}else if(id!==S.tab){if(!(history.state&&history.state.tab))history.replaceState({tab:S.tab},"");history.pushState({tab:id},"")}}catch(e){}
  S.tab=id;S.more=false;render()}
const MM_EXTRA={albums:[yi("albums"),"صور الفعاليات"],birthdays:[yi("cake"),"أعياد الميلاد"],cards:[yi("card"),"الكروت"],trash:[yi("trash"),"المحذوفات"]};
const MM_GROUPS=[["الأعضاء",["members","req","committees","board","leaders","axes"]],["التقييم والحضور",["evals","dash","hr","hrmap","att","events","tasks"]],["المحتوى",["phones","forms","announce","photos","albums","birthdays","cards","designs"]],["النظام",["bello","mod","security","sheets","seen","trash"]]];
function moreHtml(){
  if(!S.more||!NAV||!me)return"";const[main,rest]=navSplit(),canPin=(NAV||[]).length>4,all=canPin?[...main,...rest]:rest,ios=/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone;
  const used=new Set(),btn=id=>`<button class="mm-btn" onclick="navGo('${id}')">${canPin?`<span class="pin" onclick="event.stopPropagation();pinTog('${id}')">${main.includes(id)?"⭐":"☆"}</span>`:""}<i>${NI[id]||(MM_EXTRA[id]||[])[0]||"•"}</i><span>${NLB[id]||(MM_EXTRA[id]||[])[1]||id}</span></button>`;
  const sec=(t,items)=>items.length?`<div class="mm-sec"><div class="mm-h">${t}</div><div class="mm-grid">${items.join("")}</div></div>`:"";
  const groups=MM_GROUPS.map(([t,ids])=>{const L=ids.filter(id=>all.includes(id));L.forEach(id=>used.add(id));return sec(t,L.map(btn))}).join("");
  const other=sec("أخرى",all.filter(id=>!used.has(id)).map(btn));
  const acts=[];
  if(isAdm()){acts.push(`<button class="mm-btn" onclick="S.more=false;S.modal={t:'mem'};render()"><i>➕</i><span>عضو جديد</span></button>`,`<button class="mm-btn" onclick="S.more=false;S.modal={t:'imp'};render()"><i>⬆</i><span>استيراد أعضاء</span></button>`,`<button class="mm-btn" onclick="S.more=false;S.modal={t:'flimp'};S.flImp=null;render()"><i>🔗</i><span>استيراد المتابعة</span></button>`,`<button class="mm-btn" onclick="backup()"><i>⬇</i><span>نسخة Excel</span></button>`)}
  if(me&&isAdm())acts.push(`<button class="mm-btn mm-un" onclick="unRun('u')" ${UN.st.length&&!UN.busy?"":"disabled"}><i>↶</i><span>تراجع</span></button><button class="mm-btn mm-un" onclick="unRun('r')" ${UN.rd.length&&!UN.busy?"":"disabled"}><i>↷</i><span>إعادة</span></button>`);
  acts.push(`<button class="mm-btn" onclick="setLang()"><i>🌐</i><span data-nt>${LANG==='en'?'عربي':'English'}</span></button>`);
  acts.push(`<button class="mm-btn" onclick="theme()"><i>🌓</i><span>الوضع</span></button>`);
  if(isAdm())acts.push(`<button class="mm-btn" onclick="toggleSel()"><i>🔤</i><span>${localStorage.getItem("selText")==="1"?"إيقاف تحديد النص":"تحديد النص"}</span></button>`);
  if(DEFI)acts.push(`<button class="mm-btn" onclick="installApp()"><i>📲</i><span>تثبيت التطبيق</span></button>`);
  acts.push(`<button class="mm-btn mm-out" onclick="logout()"><i>🚪</i><span>خروج</span></button>`);
  const css=`<style>.mm-sec{margin-bottom:16px}.mm-h{font-size:13px;font-weight:800;opacity:.85;margin:0 4px 8px}.mm-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.mm-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:86px;padding:10px 6px;border-radius:16px;font-size:13px;text-align:center;background:var(--inp);border:1px solid var(--bd);color:var(--tx)}.mm-btn i{font-style:normal;font-size:24px;line-height:1}.mm-btn span{line-height:1.25}.mm-out{color:#fca5a5}</style>`;
  return`${css}<div class="ov" onclick="if(event.target===this){S.more=false;render()}"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px"><b style="font-size:17px">القائمة</b><button class="g ico" onclick="S.more=false;render()">✕</button></div>
  ${groups}${other}${sec("⚡ إجراءات",acts)}
  ${ios?`<p class="mu" style="margin:6px 0 0">لتثبيت التطبيق على الآيفون: زرار المشاركة ثم "إضافة إلى الشاشة الرئيسية".</p>`:""}</div></div>`}
async function installApp(){if(!DEFI)return;DEFI.prompt();try{await DEFI.userChoice}catch(e){}DEFI=null;S.more=false;render()}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();DEFI=e;if(S.more)render()});
/* تحديث الـDOM بدل استبداله (من غير رمشة ولا فقدان للسكرول) */
function morphKids(a,b){const ac=[...a.childNodes],bc=[...b.childNodes],n=Math.max(ac.length,bc.length);
  for(let i=0;i<n;i++){const x=ac[i],y=bc[i];if(!y){a.removeChild(x);continue}if(!x){a.appendChild(y);continue}morphNode(x,y,a)}}
function morphNode(x,y,p){
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName){p.replaceChild(y,x);return}
  if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;return}
  const tag=x.nodeName,act=document.activeElement===x,isF=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT";
  const oldVal=x.getAttribute("value"),oldChk=x.hasAttribute("checked"),oldSel=tag==="SELECT"?[...x.options].findIndex(o=>o.hasAttribute("selected")):0;
  [...x.attributes].forEach(at=>{if(!y.hasAttribute(at.name)){if(!(isF&&(at.name==="value"||at.name==="checked")))x.removeAttribute(at.name)}});
  [...y.attributes].forEach(at=>{if(x.getAttribute(at.name)!==at.value){if(tag==="CANVAS"&&(at.name==="width"||at.name==="height")&&x.getAttribute(at.name)===at.value)return;x.setAttribute(at.name,at.value)}});
  if(tag==="INPUT"){const t=(x.type||"").toLowerCase();
    if(t==="checkbox"||t==="radio"){if(!act&&oldChk!==y.hasAttribute("checked"))x.checked=y.hasAttribute("checked")}
    else if(t!=="file"&&!act&&oldVal!==y.getAttribute("value"))x.value=y.getAttribute("value")||""}
  else if(tag==="TEXTAREA"){if(!act&&x.textContent!==y.textContent){x.textContent=y.textContent;x.value=y.textContent}return}
  if(tag==="CANVAS"||tag==="VIDEO")return;
  morphKids(x,y);
  if(tag==="SELECT"&&!act){const ns=[...x.options].findIndex(o=>o.hasAttribute("selected"));if(ns!==oldSel)x.selectedIndex=ns<0?0:ns}}
function morphInto(el,html){const t=document.createElement("div");t.innerHTML=html;morphKids(el,t)}
/* إشعارات صغيرة بدل alert */
function toast(t,type){const box=$("#tst");if(!box)return;const d=document.createElement("div");d.className="toast "+(type||"");d.textContent=t;box.appendChild(d);setTimeout(()=>d.classList.add("out"),2600);setTimeout(()=>d.remove(),3000)}
window.alert=m=>toast(String(m),"bad");
function confetti(){const c=document.createElement("div");c.className="cf";const cols=["#5b7cff","#7c5cff","#34d399","#fbbf24","#f87171","#22d3ee"];
  for(let i=0;i<46;i++){const s=document.createElement("i");s.style.cssText=`left:${Math.random()*100}%;background:${cols[i%6]};animation-delay:${Math.random()*.5}s;animation-duration:${1.6+Math.random()*1.2}s;transform:rotate(${Math.random()*360}deg);width:${6+Math.random()*6}px;height:${10+Math.random()*8}px`;c.appendChild(s)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),3200)}
/* سحب للتحديث */
async function softRefresh(){try{await load();loaded=true;render();toast("تم التحديث ✓")}catch(e){}}
(()=>{let y0=null,dy=0;const P=()=>$("#ptr");
  document.addEventListener("touchstart",e=>{y0=(window.scrollY<=0&&!S.modal&&!S.more&&!$("#ed")&&!$("#scn")&&e.touches.length===1)?e.touches[0].clientY:null;dy=0},{passive:true});
  document.addEventListener("touchmove",e=>{if(y0===null)return;dy=e.touches[0].clientY-y0;const p=P();if(p&&dy>8){p.style.opacity=Math.min(1,dy/90);p.style.transform=`translate(-50%,${Math.min(dy,120)/2}px) rotate(${dy*3}deg)`;p.classList.toggle("go",dy>90)}},{passive:true});
  document.addEventListener("touchend",async()=>{if(y0===null)return;const p=P();y0=null;if(!p)return;if(dy>90){p.classList.add("spin");await softRefresh()}p.classList.remove("spin","go");p.style.opacity=0;p.style.transform="translate(-50%,-50px)"},{passive:true})})();
/* ---------- الصفحة الرئيسية للأدمن ---------- */
function homeView(){
  const pend=D.signups.filter(s=>s.status==="pending").length,sc=D.members.map(score),avg=sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):0,td=today();
  const evT=(D.ev||[]).filter(e=>e.d===td),need=D.members.filter(m=>m.role!=="Board"&&months(m).length&&(score(m)/maxS(m.committee)<.75||delta(m)<=-5)).length,hr=new Date().getHours();
  const top=D.members.filter(m=>m.role!=="Board").sort((a,b)=>score(b)-score(a)).slice(0,5),warns=D.members.filter(m=>wc(m)).length;
  const tile=(n,l,go,cls)=>`<button class="stat ${cls||""}" onclick="${go}"><b>${n}</b><span>${l}</span></button>`;
  return`<div class="hello"><div class="mu">${hr<12?"صباح الخير":hr<18?"نهارك سعيد":"مساء الخير"} 👋</div><h2>${esc(nm(me.name))}</h2></div>
  <div class="grid">${tile(D.members.length,"عضو في الفريق","S.mflt='all';S.mcf='all';S.mq='';navGo('members',1)")}${tile(avg,"متوسط التقييم","navGo('dash')")}${tile(pend,"طلب تسجيل منتظر","navGo('req')",pend?"warn":"")}${tile(need,"محتاجين متابعة","S.mflt='need';S.mcf='all';S.mq='';navGo('members',1)",need?"bad":"")}</div>
  <div class="qa"><button onclick="S.modal={t:'mem'};render()"><i>${yi("userplus")}</i>عضو</button><button onclick="S.tab='events';render();evForm()"><i>${yi("events")}</i>حدث جديد</button><button onclick="navGo('announce')"><i>${yi("announce")}</i>إعلان</button><button onclick="navGo('att')"><i>${yi("att")}</i>الحضور</button></div>
  ${isAdm()?absCard():""}<div class="card"><div class="row" style="justify-content:space-between"><b>📅 أحداث النهارده</b><button class="g" style="padding:5px 12px;font-size:13px" onclick="navGo('events')">كل الأحداث</button></div>
  ${evT.length?evT.map(e=>{const n=(D.att||[]).filter(a=>a.event_id===e.id&&a.status==="present").length;return`<div class="lb"><span style="font-size:22px">${EVI[e.kind]||"•"}</span><div style="flex:1;min-width:0"><b>${esc(e.title)}</b><div class="mu">حضر ${n} · ${esc(KN[e.kind]||e.kind)}</div></div><button onclick="scnOpen('${e.id}')">📷 مسح</button></div>`}).join(""):`<p class="mu" style="margin:8px 0 0">مفيش أحداث النهارده.</p>`}</div>
  <div class="card"><b>🏆 أفضل 5 في الفريق</b>${top.map((m,i)=>`<div class="lb"><span class="rk" style="${i<3?['background:#f6c453;color:#1a1200','background:#c9d3ff;color:#101532','background:#d89a5b;color:#1f1000'][i]:''}">${i+1}</span>${avatar(m)}<span style="flex:1;min-width:0">${esc(nm(m.name))} <span class="mu">· ${esc(m.committee)}</span></span>${trend(delta(m))}<b>${score(m)}</b></div>`).join("")}</div>
  ${warns?`<div class="card"><div class="row" style="justify-content:space-between"><span>🚨 ${warns} أعضاء عليهم إنذارات</span><button class="g" style="padding:5px 12px;font-size:13px" onclick="S.mflt='warn';S.mcf='all';S.mq='';navGo('members',1)">عرض</button></div></div>`:""}`}
const ringSvg=(p,t)=>{const r=34,c=2*Math.PI*r,pp=Math.max(0,Math.min(1,p));return`<svg class="ring" viewBox="0 0 84 84" width="84" height="84"><circle cx="42" cy="42" r="${r}" fill="none" stroke="var(--bd)" stroke-width="8"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="url(#rg)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-pp)}" transform="rotate(-90 42 42)" style="transition:stroke-dashoffset .9s cubic-bezier(.22,.8,.28,1)"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><text x="42" y="47" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">${t}</text></svg>`};
function badgesHtml(m,pos,total){
  const b=[];if(pos===1&&total>1)b.push("🥇 الأول في لجنتك");else if(pos>0&&pos<=3&&total>3)b.push("🏅 ضمن أفضل 3");
  if(months(m).length&&!wc(m))b.push("🛡 بدون إنذارات");if(delta(m)>0)b.push("🔥 في تصاعد +"+delta(m));if(grade(score(m))==="A")b.push("⭐ تقدير A");
  return b.length?`<div class="badges">${b.map(x=>`<span>${x}</span>`).join("")}</div>`:""}
/* ---------- صور الأعضاء (للأدمن) + إلزام الصورة + إدارة الحساب ---------- */
async function adminAvatar(mid,f){
  if(!f||!(isAdm()||canDesign()))return;f=await heicFix(f).catch(()=>null);if(!f)return;
  f=await imgEdit(f,{title:"تعديل صورة العضو قبل الرفع"});if(!f)return;
  try{const blob=await resizeImg(f,4096,.97),p="m_"+mid+".jpg";
    let up=await upXhr("avatars",p,blob,true,"image/jpeg");if(up.error)throw up.error;
    try{const tb=await resizeImg(f,640,.9);await upXhr("avatars","m_"+mid+"_t.jpg",tb,true,"image/jpeg")}catch(e){}
    const url=sb.storage.from("avatars").getPublicUrl(p).data.publicUrl+"?v="+Date.now(),r=isAdm()?await sb.from("members").update({avatar_url:url}).eq("id",mid):await sb.rpc("set_member_avatar",{p_member:mid,p_url:url});
    if(r.error)throw r.error;await load();render();toast("اتحدّثت الصورة ✓");
    if(E){const id=E.pvs[E.pv]&&E.pvs[E.pv].m.id;E.pvs=edPvList();if(!E.pvs.length)E.pvs.push({c:"HR",m:{name:"Youssef Mohamed"},r:1,mo:today().slice(0,7)});const i=E.pvs.findIndex(x=>x.m.id===id);E.pv=i>=0?i:0;await edLoadPv();edPanel();edQ()}
  }catch(e){alert("تعذر رفع الصورة: "+(e.message||e)+"\nلو الصورة HEIC (من الآيفون) حوّلها JPG الأول.")}}
async function adminPw(mid){
  const pw=($("#npw")||{}).value||"";if(pw.length<6){alert("كلمة السر لازم 6 حروف على الأقل");return}
  if(!confirm("تغيير كلمة سر العضو؟ هيتسجّل خروجه من كل أجهزته."))return;
  const r=await sb.rpc("admin_set_password",{p_member:mid,p_password:pw});if(r.error){alert(r.error.message);return}
  $("#npw").value="";toast("اتغيّرت كلمة السر ✓ — بلّغ العضو بيها","ok")}
async function adminReset(mid){
  const m=D.members.find(x=>x.id===mid);if(!m)return;
  const r=await sb.auth.resetPasswordForEmail(m.email,{redirectTo:location.origin+location.pathname});
  if(r.error){alert(r.error.message);return}toast("اتبعت رابط الاستعادة على "+m.email,"ok")}
function avatarGate(){
  return`<div class="auth"><div class="box"><img class="crest" src="logo.png" alt="YLY"><h1 class="ttl" style="font-size:24px">ارفع صورتك الشخصية</h1>
  <p class="sub">خطوة لازم تتعمل مرة واحدة قبل ما تدخل حسابك: صورة <b>واضحة لوجهك</b> (الوش باين، من غير نظارة شمس أو فلتر).</p>
  <div class="card" style="margin-top:18px;text-align:center"><div id="agp" class="av lg" style="width:120px;height:120px;font-size:44px;margin:0 auto 12px;border-radius:30px">${esc((me.name||"?")[0])}</div>
  <label class="btn" style="margin:0;color:#fff;display:block">📸 اختيار صورة أو تصوير<input type="file" accept="image/*" hidden onchange="gateUp(this.files[0]);this.value=''"></label><p class="err" id="agm"></p></div>
  <div class="row" style="justify-content:center"><button class="g" onclick="logout()">خروج</button></div></div></div>`}
async function gateUp(f){
  const m=$("#agm"),say=t=>{if(m)m.textContent=t};if(!f)return;say("");
  if(!/^image\//.test(f.type)&&!/\.(jpe?g|png|webp|heic)$/i.test(f.name)){say("اختار ملف صورة");return}
  if(f.size>25*1024*1024){say("الصورة كبيرة قوي (أكتر من 25MB)");return}
  try{const bm=await createImageBitmap(f);
    if(Math.min(bm.width,bm.height)<300){say("الصورة صغيرة قوي. اختار صورة أوضح.");return}
    if("FaceDetector" in window){try{const fs=await new FaceDetector().detect(bm);if(!fs.length){say("مش باين وش في الصورة. اختار صورة واضحة لوجهك.");return}}catch(e){}}
    const pv=$("#agp");if(pv){pv.outerHTML=`<img id="agp" class="av lg" style="width:120px;height:120px;border-radius:30px;margin:0 auto 12px;display:block" src="${URL.createObjectURL(f)}">`}
  }catch(e){say("مقدرتش أقرا الصورة. لو من الآيفون حوّلها JPG.");return}
  say("");if(await upAvatar(f)===false)say("اتلغى رفع الصورة.")}
/* ---------- إشعارات داخل الموقع (إنذار / إعلان التقييم) ---------- */
const ntCnt=()=>(D.nt||[]).filter(n=>!n.read_at).length;
const ntAgo=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<1?"دلوقتي":m<60?"من "+m+" دقيقة":m<1440?"من "+Math.round(m/60)+" ساعة":m<2880?"من يوم":m<43200?"من "+Math.round(m/1440)+" يوم":String(t).slice(0,10)};
async function loadNt(quiet){
  if(!me)return;const r=await sb.from("notifications").select("*").order("created_at",{ascending:false}).limit(40);
  if(r.error){D.nt=D.nt||[];return}
  const old=new Set((D.nt||[]).map(n=>n.id)),fresh=(r.data||[]).filter(n=>!old.has(n.id)&&!n.read_at);D.nt=r.data||[];
  if(quiet&&fresh.length){toast("🔔 "+fresh[0].title,"ok");ntSys(fresh[0]);render()}}
function ntSys(n){try{if("Notification" in window&&Notification.permission==="granted"&&document.hidden&&navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification(n.title,{body:n.body||"",icon:"icon-192.png",tag:n.id}))}catch(e){}}
function ntOpen(){S.ntNew=new Set((D.nt||[]).filter(n=>!n.read_at).map(n=>n.id));S.nt=true;S.more=false;
  if(S.ntNew.size){D.nt.forEach(n=>{if(!n.read_at)n.read_at=new Date().toISOString()});sb.rpc("mark_notifs_read")}render()}
function ntGo(k){S.nt=false;const to=k==="reminder"?"follow":k==="task"?"tasks":"me";if(NAV&&NAV.some(t=>t[0]===to))S.tab=to;render()}
function ntAsk(){pushEnable()}
function ntHtml(){
  if(!S.nt||!me)return"";const L=D.nt||[],nw=S.ntNew||new Set();
  return`<div class="ov" onclick="if(event.target===this){S.nt=false;render()}"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b style="font-size:17px">🔔 الإشعارات</b><button class="g ico" onclick="S.nt=false;render()">✕</button></div>
  ${L.length?L.map(n=>`<div class="lb nt ${nw.has(n.id)?"new":""}" onclick="ntGo('${n.kind}')"><span style="font-size:24px">${n.kind==="warn"?"⚠️":n.kind==="announce"?"📣":n.kind==="reminder"?"⏳":n.kind==="task"?"📝":n.kind==="change"?"✏️":n.kind==="session"?"⏰":n.kind==="checkin"?"🟢":n.kind==="msg"?"📢":"🔔"}</span><div style="flex:1;min-width:0"><b>${esc(n.title)}</b><div class="mu">${esc(n.body||"")}</div><div class="mu" style="font-size:11px;margin-top:2px">${ntAgo(n.created_at)}</div></div></div>`).join(""):'<p class="mu">مفيش إشعارات لسه.</p>'}
  ${"Notification" in window&&Notification.permission==="default"?`<button class="g" style="margin-top:10px;width:100%" onclick="ntAsk()">🔔 تفعيل تنبيهات الجهاز</button><p class="mu" style="font-size:12px;margin:6px 0 0">بتظهر وانت فاتح الموقع أو التطبيق في الخلفية.</p>`:""}</div></div>`}
setInterval(()=>{if(!document.hidden&&me&&loaded)loadNt(true)},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&me&&loaded)loadNt(true)});
/* ---------- تحديث تلقائي لما البيانات تتغيّر (مثلاً من الشيت): بصمة صغيرة كل 30 ثانية، ولو اتغيّرت بنعمل تحميل هادي ---------- */
let LIVE_ST=null,LIVE_BUSY=false;
async function liveTick(){
  if(LIVE_BUSY||document.hidden||!me||!loaded||S.modal||S.more||S.nt||$("#ed")||$("#scn"))return;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||""))return;
  LIVE_BUSY=true;
  try{const r=await sb.rpc("data_stamp");if(r.error||r.data==null)return;
    if(LIVE_ST===null){LIVE_ST=r.data;return}
    if(r.data!==LIVE_ST){LIVE_ST=r.data;await load();loaded=true;render()}
  }catch(e){}finally{LIVE_BUSY=false}}
setInterval(liveTick,30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)liveTick()});
/* ---------- الأمان: سجل التعديلات + النسخ الاحتياطي (للأدمن) ---------- */
const AUT={records:"التقييمات",warnings:"الإنذارات",members:"الأعضاء",announced:"إعلان التقييم",follows:"المتابعة",board:"البورد",task_subs:"التاسكات"};
async function loadAudit(more){
  const from=more?(D.au||[]).length:0,r=await sb.from("audit_log").select("*").order("id",{ascending:false}).range(from,from+199);
  if(r.error){S.auErr=r.error.message;S.auLoaded=1;render();return}
  S.auErr=null;S.auMore=(r.data||[]).length===200;D.au=more?(D.au||[]).concat(r.data||[]):(r.data||[]);S.auLoaded=1;render()}
async function loadBk(){const r=await sb.from("backups").select("id,at,kind,counts").order("at",{ascending:false}).limit(30);D.bk=r.error?[]:(r.data||[]);S.bkErr=r.error?r.error.message:null;S.bkLoaded=1;render()}
async function bkNow(btn){btn.disabled=true;const r=await sb.rpc("take_backup",{p_kind:"manual"});btn.disabled=false;if(r.error){alert(r.error.message);return}toast("اتاخدت نسخة احتياطية ✓","ok");loadBk()}
async function bkDl(id){const r=await sb.from("backups").select("data,at").eq("id",id).single();if(r.error){alert(r.error.message);return}
  dlBlob(new Blob([JSON.stringify(r.data.data)],{type:"application/json"}),"backup-"+String(r.data.at).slice(0,10)+".json")}
const auTime=t=>{const d=new Date(t);return d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})};
function auScore(e){
  if(e.tbl!=="records"||e.action==="delete"&&!e.old_data)return"";const m=D.members.find(x=>x.id===e.target_id);if(!m)return"";
  const f=d=>d?mscore(d,m.committee):null,a=f(e.old_data),b=f(e.new_data);
  return a!=null&&b!=null&&a!==b?`<div style="margin-top:3px"><span class="pill ${b>a?"up":"dn"}">الدرجة ${a} ← ${b}</span></div>`:(a==null&&b!=null?`<div class="mu">الدرجة ${b}</div>`:"")}
function auFiltered(){const f=S.auf||"all",q=(S.auq||"").trim().toLowerCase();
  return(D.au||[]).filter(e=>(S.auAuto||!e.auto)&&(f==="all"||(f==="password"?e.action==="password":e.tbl===f&&e.action!=="password"))&&(!q||[e.summary,e.target_name,e.actor_name].join(" ").toLowerCase().includes(q)))}
function auCsv(){const L=auFiltered();csvDl([["الوقت","اللي عدّل","العملية","الجزء","العضو","التفاصيل"],...L.map(e=>[e.at,e.actor_name||"النظام",e.action,AUT[e.tbl]||e.tbl,e.target_name||"",e.summary||""])],"audit-log.csv")}
function secView(){
  if(!S.auLoaded){loadAudit();loadBk()}
  const bk=D.bk||[],last=bk[0];
  const bkCard=`<div class="card"><div class="row" style="justify-content:space-between"><b>💾 النسخ الاحتياطي</b><div class="row"><button class="g" style="padding:6px 12px;font-size:13px" onclick="backup()">⬇ Excel</button><button style="padding:6px 12px;font-size:13px" onclick="bkNow(this)">📸 نسخة الآن</button></div></div>
  ${S.bkErr?`<p class="err">${esc(S.bkErr)} — شغّل setup.sql في Supabase.</p>`:`<p class="mu" style="margin:8px 0">${last?`آخر نسخة: ${auTime(last.at)} (${last.kind==="manual"?"يدوية":"تلقائية"}). بتتاخد نسخة تلقائية يومياً وبتتحفظ آخر 30.`:"لسه مفيش نسخ. أول نسخة بتتاخد تلقائي، أو دوس 'نسخة الآن'."}</p>`}
  ${bk.slice(0,6).map(b=>`<div class="lb"><span style="flex:1">${auTime(b.at)} <span class="mu">${b.kind==="manual"?"يدوية":"تلقائية"} · ${b.counts?`${b.counts.members||0} عضو · ${b.counts.records||0} تقييم`:""}</span></span><button class="g" style="padding:5px 11px;font-size:12px" onclick="bkDl(${b.id})">⬇ JSON</button></div>`).join("")}
  <p class="mu" style="font-size:12px;margin:8px 0 0">ملف الـJSON فيه كل البيانات. لو حصلت مشكلة كبيرة ابعتهولي وأرجّعلك البيانات.</p></div>`;
  const L=auFiltered(),f=S.auf||"all";
  const flt=`<div class="tabs" style="margin-top:10px">${[["all","الكل"],["records","التقييمات"],["warnings","الإنذارات"],["members","الأعضاء"],["password","كلمات السر"],["announced","الإعلان"],["follows","المتابعة"],["board","البورد"]].map(([k,l])=>`<button class="${f===k?"on":""}" onclick="S.auf='${k}';render()">${l}</button>`).join("")}</div>`;
  const list=S.auErr?`<p class="err">${esc(S.auErr)} — شغّل setup.sql في Supabase.</p>`:L.length?L.map(e=>`<div class="lb" style="align-items:flex-start;flex-wrap:nowrap"><span style="font-size:20px">${e.tbl==="records"?"📝":e.tbl==="warnings"?"⚠️":e.action==="password"?"🔑":e.tbl==="members"?"👤":e.tbl==="announced"?"📣":"🧩"}</span><div style="flex:1;min-width:0"><b style="font-size:14px">${esc(e.summary||"")}</b>${e.auto?` <span class="pill st" style="font-size:10px">تلقائي</span>`:""}${auScore(e)}<div class="mu" style="font-size:12px;margin-top:2px">${esc(e.actor_name||"النظام")} · ${auTime(e.at)}</div></div></div>`).join(""):'<p class="mu">مفيش تعديلات مسجّلة بالفلتر ده.</p>';
  return bkCard+`<div class="card"><div class="row" style="justify-content:space-between"><b>🕵 سجل التعديلات</b><button class="g" style="padding:6px 12px;font-size:13px" onclick="auCsv()">⬇ CSV</button></div>
  <p class="mu" style="margin:6px 0">بيسجّل مين غيّر درجة أو مسح إنذار أو عدّل عضو أو غيّر كلمة سر، ومتى. السجل للأدمن بس ومحدش يقدر يمسحه.</p>
  <input placeholder="🔍 دوّر باسم أو كلمة…" value="${esc(S.auq||"")}" oninput="S.auq=this.value;clearTimeout(window.__auT);window.__auT=setTimeout(render,250)">
  ${flt}<label style="display:flex;gap:8px;align-items:center;color:var(--tx);margin:8px 0"><input type="checkbox" style="width:auto" ${S.auAuto?"checked":""} onchange="S.auAuto=this.checked;render()">إظهار التعديلات التلقائية (من تسجيل الحضور)</label>${list}
  ${S.auMore?`<button class="g" style="width:100%;margin-top:8px" onclick="loadAudit(true)">تحميل أقدم</button>`:""}</div>`}
/* ---------- استيراد الأعضاء من Excel / CSV ---------- */
function csvParse(txt){
  txt=txt.replace(/^\uFEFF/,"");const first=txt.split(/\r?\n/,1)[0],cnt=c=>first.split(c).length-1,del=[[",",cnt(",")],[";",cnt(";")],["\t",cnt("\t")]].sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],cur="",q=false;
  for(let i=0;i<txt.length;i++){const c=txt[i];
    if(q){if(c==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"')q=true;else if(c===del){row.push(cur);cur=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[i+1]==="\n")i++;row.push(cur);cur="";if(row.some(x=>x.trim()!==""))rows.push(row);row=[]}
    else cur+=c}
  row.push(cur);if(row.some(x=>x.trim()!==""))rows.push(row);return rows}
async function zipEntries(buf){
  const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("zip");
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={},dec=new TextDecoder();
  for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;if(!/^xl\/(sharedStrings\.xml|workbook\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^\/]+\.xml)$/.test(name))continue;
    const ln=dv.getUint16(lo+26,true),lx=dv.getUint16(lo+28,true),st=lo+30+ln+lx,data=u.subarray(st,st+cs);let bytes;
    if(meth===0)bytes=data;else if(meth===8){const ds=new DecompressionStream("deflate-raw"),w=ds.writable.getWriter();w.write(data);w.close();bytes=new Uint8Array(await new Response(ds.readable).arrayBuffer())}else continue;
    out[name]=dec.decode(bytes)}
  return out}
async function xlsxRows(buf){
  const z=await zipEntries(buf),sh=Object.keys(z).filter(k=>/worksheets\//.test(k)).sort((a,b)=>parseInt(a.match(/\d+/)[0])-parseInt(b.match(/\d+/)[0]))[0];if(!sh)throw new Error("sheet");
  const P=new DOMParser(),ss=[];
  if(z["xl/sharedStrings.xml"])P.parseFromString(z["xl/sharedStrings.xml"],"application/xml").querySelectorAll("si").forEach(si=>ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join("")));
  const doc=P.parseFromString(z[sh],"application/xml"),rows=[];
  doc.querySelectorAll("row").forEach(r=>{const row=[];r.querySelectorAll("c").forEach(c=>{const ref=c.getAttribute("r")||"",col=[...ref.replace(/\d+/g,"")].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1,t=c.getAttribute("t"),v=c.querySelector("v");
    let val="";if(t==="s"&&v)val=ss[+v.textContent]||"";else if(t==="inlineStr")val=[...c.getElementsByTagName("t")].map(x=>x.textContent).join("");else if(v)val=v.textContent;row[col]=String(val).trim()});
    for(let i=0;i<row.length;i++)if(row[i]==null)row[i]="";if(row.some(x=>x!==""))rows.push(row)});
  return rows}

async function xlsxSheets(buf){
  const z=await zipEntries(buf),P=new DOMParser(),ss=[];
  if(z["xl/sharedStrings.xml"])P.parseFromString(z["xl/sharedStrings.xml"],"application/xml").querySelectorAll("si").forEach(si=>ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join("")));
  const list=[];
  if(z["xl/workbook.xml"]&&z["xl/_rels/workbook.xml.rels"]){
    const rmap={};P.parseFromString(z["xl/_rels/workbook.xml.rels"],"application/xml").querySelectorAll("Relationship").forEach(r=>{rmap[r.getAttribute("Id")]=r.getAttribute("Target")});
    P.parseFromString(z["xl/workbook.xml"],"application/xml").querySelectorAll("sheet").forEach(sh=>{const tg=rmap[sh.getAttribute("r:id")];if(tg)list.push({name:sh.getAttribute("name")||"",path:"xl/"+tg.replace(/^\/?xl\//,"")})});
  }
  if(!list.length)Object.keys(z).filter(k=>/^xl\/worksheets\//.test(k)).sort((a,b)=>parseInt((a.match(/\d+/)||[0])[0])-parseInt((b.match(/\d+/)||[0])[0])).forEach(k=>list.push({name:"",path:k}));
  if(!list.length)throw new Error("sheet");
  return list.filter(x=>z[x.path]).map(x=>{
    const doc=P.parseFromString(z[x.path],"application/xml"),rows=[];
    doc.querySelectorAll("row").forEach(r=>{const row=[];r.querySelectorAll("c").forEach(c=>{const ref=c.getAttribute("r")||"",col=[...ref.replace(/\d+/g,"")].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1,t=c.getAttribute("t"),v=c.querySelector("v");
      let val="";if(t==="s"&&v)val=ss[+v.textContent]||"";else if(t==="inlineStr")val=[...c.getElementsByTagName("t")].map(y=>y.textContent).join("");else if(v)val=v.textContent;row[col]=String(val).trim()});
      for(let i=0;i<row.length;i++)if(row[i]==null)row[i]="";if(row.some(y=>y!==""))rows.push(row)});
    return{name:x.name,rows:rows};
  });
}
const impNorm=h=>String(h||"").trim().toLowerCase().replace(/[\s_\-.:]+/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
const IMPH={name:["name","fullname","الاسم","اسم","الاسمالكامل"],email:["email","mail","emailaddress","الايميل","البريد","البريدالالكتروني","ايميل"],password:["password","pass","pwd","كلمهالسر","كلمهالمرور","الباسورد","باسورد","الرقمالسري"],committee:["committee","com","اللجنه","لجنه"],role:["role","position","المنصب","منصب","الدور"],photo:["photo","image","pic","الصورة","صورة","لينكالصورة","رابطالصورة","صورةالعضو"],birth:["birth","birthday","dob","birthdate","تاريخالميلاد","الميلاد","ميلاد","تاريخميلاد"]};
const pad2=n=>String(n).padStart(2,"0");
function impMonthOf(h,year){
  const raw=String(h||"").trim();if(!raw)return null;const t=raw.toLowerCase();
  let m=t.match(/^(\d{4})\s*[-\/]\s*(\d{1,2})$/);if(m&&+m[2]>=1&&+m[2]<=12)return m[1]+"-"+pad2(+m[2]);
  m=t.match(/^(\d{1,2})\s*[-\/]\s*(\d{4})$/);if(m&&+m[1]>=1&&+m[1]<=12)return m[2]+"-"+pad2(+m[1]);
  m=t.match(/(?:شهر|month|m)\s*[:\-]?\s*0?(\d{1,2})(?!\d)/i)||t.match(/^0?(\d{1,2})$/);
  if(m){const n=+m[m.length-1];if(n>=1&&n<=12)return year+"-"+pad2(n)}
  const nt=impNorm(raw),ar=["يناير","فبراير","مارس","ابريل","مايو","يونيو","يوليو","اغسطس","سبتمبر","اكتوبر","نوفمبر","ديسمبر"],
        en=["january","february","march","april","may","june","july","august","september","october","november","december"],
        sh=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  let i=ar.findIndex(x=>nt.includes(impNorm(x)));
  if(i<0)i=en.findIndex(x=>t.includes(x));
  if(i<0)i=sh.findIndex(x=>new RegExp("(^|[^a-z])"+x+"([^a-z]|$)").test(t));
  return i>=0?year+"-"+pad2(i+1):null}
function impBirth(raw){
  const t=String(raw||"").trim();if(!t)return null;
  const ymd=(y,mo,d)=>{const dt=new Date(Date.UTC(y,mo-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return undefined;return `${y}-${String(mo).padStart(2,"0")}-${String(d).padStart(2,"0")}`};
  if(/^\d{5}(\.\d+)?$/.test(t)){const n=Math.round(+t);if(n>20000&&n<80000)return new Date(Date.UTC(1899,11,30)+n*86400000).toISOString().slice(0,10)}
  let m=t.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);if(m)return ymd(+m[1],+m[2],+m[3]);
  m=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/);if(m){let y=+m[3];if(y<100)y+=y<30?2000:1900;return ymd(y,+m[2],+m[1])}
  return undefined;
}
function impBuild(rows,year,defMonth){
  if(!rows.length)return{rows:[],months:[],amb:[]};
  const hd=rows[0],hn=hd.map(impNorm),f={},mcol={};
  Object.keys(IMPH).forEach(k=>{const i=hn.findIndex(h=>IMPH[k].map(impNorm).includes(h));if(i>=0)f[k]=i});
  hd.forEach((h,i)=>{if(Object.values(f).includes(i))return;const mo=impMonthOf(h,year);if(mo)mcol[i]=mo});
  if(defMonth&&!Object.keys(mcol).length){const k=hd.findIndex((h,i)=>!Object.values(f).includes(i)&&/اجمالي|مجموع|تقييم|درجه|total|score/.test(impNorm(h)));if(k>=0)mcol[k]=defMonth}
  let idx,start=0;
  if(Object.keys(f).length>=2||(f.name>=0&&Object.keys(mcol).length)){idx=Object.assign({name:-1,email:-1,password:-1,committee:-1,role:-1,photo:-1,birth:-1},f);start=1}
  else idx={name:0,email:1,committee:2,role:3,password:-1,photo:-1,birth:-1};
  const have=new Map(D.members.map(m=>[String(m.email).toLowerCase(),m])),seen=new Set(),out=[],amb=[];
  rows.slice(start).forEach((r,i)=>{
    const g=k=>idx[k]>=0?String(r[idx[k]]==null?"":r[idx[k]]).trim():"",name=g("name").replace(/\s+/g," "),email0=g("email").toLowerCase(),password=g("password"),comRaw=g("committee"),roleRaw=g("role"),photo=g("photo"),bdRaw=g("birth");
    let email=email0;const com=COM4.find(c=>c.toLowerCase()===comRaw.toLowerCase()),err=[],scores={};let role="Member";let bday=null;if(bdRaw){bday=impBirth(bdRaw);if(bday===undefined){err.push("تاريخ الميلاد مش مفهوم (اكتبه dd/mm/yyyy)");bday=null}}
    Object.keys(mcol).forEach(ci=>{const raw=String(r[ci]==null?"":r[ci]).trim();if(raw==="")return;const v=parseFloat(raw.replace(",","."));if(isNaN(v))err.push("تقييم "+mcol[ci]+" مش رقم");else scores[mcol[ci]]=Math.round(v*100)/100});
    const hasS0=Object.keys(scores).length>0;if(!name&&!email&&!hasS0)return;
    let byName=false,nameErr="";
    if(!email&&name){let h=flFind(name);
      if(h.length>1&&comRaw){const f=h.filter(x=>impNorm(x.committee)===impNorm(comRaw));if(f.length)h=f}
      const exact=h.length===1&&flX(h[0].name)===flX(name);
      if(exact){email=String(h[0].email||"").toLowerCase();byName=true}
      else if(h.length===1){const o=flFuzzy(name).filter(x=>x.id!==h[0].id),c=[h[0],...o];
        if(hasS0&&!err.length)amb.push({line:i+start+1,name,scores,cands:c.map(x=>x.id),pick:h[0].id,fuzzy:2});
        else out.push({line:i+start+1,mode:"skip",name,email:"",password:"",committee:"",role:"Member",scores,photo:"",birth:null,err:hasS0?err.join(" · "):"مفيش تقييم في الصف"});return}
      else{const c=h.length?h:flFuzzy(name);
        if(c.length){if(hasS0&&!err.length)amb.push({line:i+start+1,name,scores,cands:c.map(x=>x.id),pick:"",fuzzy:h.length?0:1});else if(!hasS0)out.push({line:i+start+1,mode:"skip",name,email:"",password:"",committee:"",role:"Member",scores,photo:"",birth:null,err:"مفيش تقييم في الصف"});else out.push({line:i+start+1,mode:"skip",name,email:"",password:"",committee:"",role:"Member",scores,photo:"",birth:null,err:err.join(" · ")});return}
        nameErr="الاسم مش موجود في الأعضاء (ولو عضو جديد لازم تكتب إيميله)"}}
    const exist=have.get(email),hasS=Object.keys(scores).length>0;let mode="new";
    if(nameErr)err.push(nameErr);
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))err.push("إيميل غير صحيح");
    else if(seen.has(email))err.push("مكرر في الملف");
    else if(exist){if(hasS)mode="update";else{mode="skip";err.push(byName?"مفيش تقييم في الصف":"الإيميل موجود قبل كده")}}
    if(mode==="new"&&!nameErr){
      if(!name)err.push("الاسم ناقص");
      if(!com)err.push(comRaw?"لجنة مش معروفة ("+comRaw+")":"اللجنة ناقصة");
      if(roleRaw&&/^board$/i.test(roleRaw))err.push("منصب Board يتضاف من تعديل العضو");else if(roleRaw&&!/^(member|عضو)$/i.test(roleRaw))role=roleRaw;
      if(password&&password.length<6)err.push("كلمة السر أقل من 6 حروف")}
    if(!err.length)seen.add(email);
    out.push({line:i+start+1,mode,name:mode==="update"?exist.name:name,email,password:mode==="new"?password:"",committee:mode==="update"?exist.committee:(com||comRaw),role,scores,photo,birth:bday,err:err.join(" · ")})});
  return{rows:out,months:[...new Set(Object.values(mcol))],amb}}
function impMerge(parts){
  const by=new Map(),nomail=[],months=new Set(),amb=[];
  parts.forEach(p=>{amb.push(...(p.amb||[]));p.months.forEach(m=>months.add(m));p.rows.forEach(r=>{if(!r.email){nomail.push(r);return}if(!by.has(r.email))by.set(r.email,[]);by.get(r.email).push(r)})});
  const out=[];
  by.forEach(group=>{const ok=group.filter(r=>!r.err),base=Object.assign({},ok[0]||group[0]);
    base.scores=Object.assign({},...group.map(r=>r.scores||{}));
    base.err=ok.length?"":(group.map(r=>r.err).filter(Boolean)[0]||"");
    out.push(base)});
  return{rows:[...nomail,...out].sort((x,y)=>x.line-y.line),months:[...months].sort(),amb}}
function impCompute(I){
  const parts=(I.sheets||[]).filter(s=>s.rows&&s.rows.length).map(s=>impBuild(s.rows,I.year,impMonthOf(s.name,I.year)));
  const m=impMerge(parts);I.rows=m.rows;I.months=m.months;I.amb=m.amb||[];I.sheetCount=parts.length;
  I.err=(I.rows.length||I.amb.length)?"":"الملف فاضي أو شكله مش مفهوم.";
}
const IMP_SHEETJS="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
async function impSheetJS(buf){
  await loadLib(IMP_SHEETJS,"XLSX");
  const wb=window.XLSX.read(buf,{type:"array"});
  return wb.SheetNames.map(n=>({name:n,rows:window.XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:""}).map(r=>r.map(x=>String(x==null?"":x).trim())).filter(r=>r.some(x=>x!==""))}));
}
async function impSheetsFrom(f){
  const buf=await f.arrayBuffer(),h=new Uint8Array(buf.slice(0,4));
  if(!buf.byteLength)throw new Error("الملف فاضي");
  if(h[0]===0x50&&h[1]===0x4b){try{return await xlsxSheets(buf)}catch(e){return await impSheetJS(buf)}}
  if((h[0]===0xd0&&h[1]===0xcf)||/\.xls$/i.test(f.name))return await impSheetJS(buf);
  return[{name:"",rows:csvParse(new TextDecoder().decode(buf))}];
}
async function impFile(f){
  if(!f)return;const year=(S.imp&&S.imp.year)||new Date().getFullYear();S.imp={fn:f.name,rows:[],months:[],busy:false,err:"",year,file:f,done:null,sheets:[]};
  try{S.imp.sheets=await impSheetsFrom(f)}
  catch(e){const nf=(e&&e.name==="NotFoundError")||/could not be found|not found/i.test(String(e&&e.message||e));S.imp.err=nf?"الموبايل مش قادر يوصل للملف (غالباً اختارته من درايف أو من \"الأخيرة\" أو اتعدّل بعد ما اخترته). نزّله على الموبايل واختاره من Downloads أو تطبيق الملفات، وجرّب تاني.":"مقدرتش أقرا الملف ("+String(e&&e.message||e)+"). اتأكد إنه xlsx أو CSV، ولو xlsx اتأكد إن النت شغال وجرّب تاني.";render();return}
  try{impCompute(S.imp)}catch(e){S.imp.err="حصل خطأ وانا بحلل الملف: "+String(e&&e.message||e)}
  render()}
function impYear(v){if(!S.imp)return;S.imp.year=Math.max(2000,Math.min(2100,+v||new Date().getFullYear()));if(S.imp.sheets&&S.imp.sheets.length)impCompute(S.imp);render()}
function impTemplate(){const y=new Date().getFullYear();csvDl([["الاسم","الإيميل","كلمة السر","اللجنة","المنصب","شهر 9","شهر 10"],["أحمد محمد","ahmed@example.com","Pass1234","PR","Member","85","90"],["سارة علي","sara@example.com","Pass5678","HR","Member","78","88"]],"members-template.csv")}
let _tc=null;
const impTmpClient=()=>_tc||(_tc=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"tm-import-tmp"}}));
async function impMakeAccount(x){
  const r=await sb.rpc("admin_create_user",{p_email:x.email,p_password:x.password,p_name:x.name});
  if(!r.error)return{ok:true};
  if(/موجود|مسجّل|already|exists/i.test(r.error.message||""))return{ok:false,msg:"الإيميل عنده حساب قبل كده"};
  try{const t=await impTmpClient().auth.signUp({email:x.email,password:x.password,options:{data:{full_name:x.name}}});
    if(t.error)return{ok:false,msg:errAr?errAr(t.error.message):t.error.message};
    if(t.data&&t.data.user&&t.data.user.identities&&!t.data.user.identities.length)return{ok:false,msg:"الإيميل عنده حساب قبل كده"};
    return{ok:true,fb:true}}catch(e){return{ok:false,msg:(r.error.message||"")}}}
async function impPhoto(mid,link){
  const id=(String(link).match(/\/d\/([\w-]{10,})/)||String(link).match(/[?&]id=([\w-]{10,})/)||String(link).match(/\/file\/d\/([\w-]{10,})/)||[])[1];
  if(!id)return{ok:false,msg:"لينك الصورة مش صحيح"};
  try{
    const res=await fetch(SUPABASE_URL+"/functions/v1/drive-photo?url="+encodeURIComponent(link),{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY}});
    if(!res.ok)return{ok:false,msg:"الصورة مش متحمّلة (تأكد إنها مفتوحة لأي حد عنده اللينك)"};
    const blob=await res.blob(),big=await resizeImg(blob,4096,.97),p="m_"+mid+".jpg";
    let up=await upXhr("avatars",p,big,true,"image/jpeg");if(up.error)throw up.error;
    try{const tb=await resizeImg(blob,640,.9);await upXhr("avatars","m_"+mid+"_t.jpg",tb,true,"image/jpeg")}catch(e){}
    const url=sb.storage.from("avatars").getPublicUrl(p).data.publicUrl+"?v="+Date.now();
    const r=await sb.from("members").update({avatar_url:url}).eq("id",mid);if(r.error)throw r.error;
    return{ok:true};
  }catch(e){return{ok:false,msg:e.message||"فشل رفع الصورة"}}
}
function impAll(I){
  const out=(I.rows||[]).filter(r=>!r.err).map(r=>Object.assign({},r)),by=new Map(out.map(r=>[r.email,r]));
  (I.amb||[]).forEach(a=>{if(!a.pick)return;const m=D.members.find(x=>x.id===a.pick);if(!m)return;const e=String(m.email||"").toLowerCase(),ex=by.get(e);
    if(ex){ex.scores=Object.assign({},ex.scores,a.scores);if(ex.mode==="skip")ex.mode="update";return}
    const r={line:a.line,mode:"update",name:m.name,email:e,password:"",committee:m.committee,role:"Member",scores:a.scores,photo:"",birth:null,err:""};out.push(r);by.set(e,r)});
  return out}
function impPick(i,v){const a=S.imp&&S.imp.amb&&S.imp.amb[i];if(!a)return;a.pick=v;render()}
function impAmbHtml(I){const A=I.amb||[];if(!A.length)return"";
  return`<div style="margin-top:10px;max-height:30vh;overflow:auto;border:1px solid var(--warn);border-radius:12px;padding:8px 10px"><b style="font-size:13px">أسماء محتاجة تتأكد منها (${A.filter(x=>!x.pick).length} لسه مختارتش). اختار العضو الصح، واللي هتسيبه "متحفظش" مش هيتسجل له تقييم:</b>${A.map((a,i)=>`<div style="margin-top:8px"><div style="font-size:13px">سطر ${a.line}: <b>${esc(a.name)}</b> <span class="mu">${Object.keys(a.scores).map(k=>k.slice(5)+": "+a.scores[k]).join(" · ")}</span><span class="pill st" style="font-size:10px">${a.fuzzy===2?"تطابق تقريبي، اتأكد":a.fuzzy===1?"أقرب أسماء":"أكتر من عضو بنفس الاسم"}</span></div><select onchange="impPick(${i},this.value)"><option value="">— متحفظش / لسه —</option>${a.cands.map(id=>{const x=D.members.find(z=>z.id===id)||{};return`<option value="${id}" ${a.pick===id?"selected":""}>${esc(nm(x.name))} · ${esc(x.committee||"")}</option>`}).join("")}</select></div>`).join("")}</div>`}
async function impGo(){
  const I=S.imp,ok=impAll(I);if(!ok.length||I.busy)return;I.busy=true;render();
  const res={members:0,accounts:0,scores:0,fails:[]},fbEmails=[],ids=new Map(D.members.map(m=>[m.email.toLowerCase(),m.id]));
  try{
    const news=ok.filter(r=>r.mode==="new");
    for(let i=0;i<news.length;i+=100){const ch=news.slice(i,i+100),r=await sb.from("members").insert(ch.map(x=>({email:x.email,name:x.name,role:x.role,committee:x.committee}))).select("id,email");
      if(r.error){res.fails.push("إضافة الأعضاء توقفت بعد "+i+": "+r.error.message);break}
      (r.data||[]).forEach(m=>ids.set(String(m.email).toLowerCase(),m.id));res.members+=ch.length}
    for(const x of news.filter(r=>r.password&&ids.has(r.email))){const a=await impMakeAccount(x);if(a.ok){res.accounts++;if(a.fb)fbEmails.push(x.email)}else res.fails.push(x.name+": "+a.msg)}
    if(fbEmails.length){const c=await sb.rpc("admin_confirm_emails",{p_emails:fbEmails});if(c.error)res.fails.push("حسابات اتعملت لكن محتاجة تأكيد الإيميل (شغّل setup.sql): "+c.error.message)}
    const recs=[];ok.forEach(x=>{const mid=ids.get(x.email);if(!mid)return;const m=D.members.find(z=>z.id===mid);Object.keys(x.scores).forEach(mo=>recs.push({member_id:mid,month:mo,data:Object.assign({},(m&&m.rec&&m.rec[mo])||{},{man:x.scores[mo]})}))});
    for(let i=0;i<recs.length;i+=100){const r=await sb.from("records").upsert(recs.slice(i,i+100),{onConflict:"member_id,month"});if(r.error){res.fails.push("حفظ التقييمات توقف بعد "+i+": "+r.error.message);break}res.scores+=Math.min(100,recs.length-i)}
    const bds=ok.filter(r=>r.birth&&ids.has(r.email)).map(r=>({member_id:ids.get(r.email),birth_date:r.birth}));for(let i=0;i<bds.length;i+=100){const br=await sb.from("member_birthdays").upsert(bds.slice(i,i+100),{onConflict:"member_id"});if(br.error){res.fails.push("حفظ تواريخ الميلاد: "+br.error.message);break}res.births=(res.births||0)+Math.min(100,bds.length-i)}
    for(const x of ok.filter(r=>r.photo&&ids.has(r.email))){const p=await impPhoto(ids.get(x.email),x.photo);if(p.ok)res.photos=(res.photos||0)+1;else res.fails.push(x.name+" (صورة): "+p.msg)}
  }catch(e){res.fails.push(e.message||String(e))}
  I.busy=false;I.done=res;I.rows=[];I.amb=[];await load();render();
  if(!res.fails.length){toast(`اتضاف ${res.members} عضو · ${res.accounts} حساب · ${res.scores} تقييم${res.photos?` · ${res.photos} صورة`:""}${res.births?` · ${res.births} ميلاد`:""} ✓`,"ok");S.imp=null;S.modal=null;render()}}
function impHtml(){
  const I=S.imp||{rows:[],months:[]},ok=impAll(I),bad=I.rows.filter(r=>r.err).length,nNew=ok.filter(r=>r.mode==="new").length,nUp=ok.length-nNew,nAcc=ok.filter(r=>r.password).length,nSc=ok.reduce((a,r)=>a+Object.keys(r.scores).length,0);
  const dn=I.done;
  return`<div class="ov"><div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:17px">⬆ استيراد أعضاء من شيت</b><button class="g ico" onclick="S.modal=null;S.imp=null;render()">✕</button></div>
  <p class="mu" style="margin:6px 0;font-size:13px">ملف Excel (xlsx) أو CSV. لو الملف فيه أكتر من شيت، كل شيت بيتقري، ولو اسم الشيت شهر (زي أكتوبر أو Oct) بيتحسب تقييماته على الشهر ده. الأعمدة: <b>الاسم، الإيميل، كلمة السر، اللجنة، المنصب، الصورة (لينك درايف، اختياري)</b> وبعدهم أعمدة التقييم الإجمالي لأي شهر، زي <b>شهر 9</b> أو <b>شهر 11</b> أو <b>2026-11</b> أو اسم الشهر، وتقدر تضيف أي عدد من الشهور. كلهم اختياري ما عدا الإيميل (والاسم واللجنة للعضو الجديد). <b>ولو الملف فيه الاسم والتقييم بس (من غير إيميل)</b>، بيتعرف على العضو بالاسم، ولو الاسم مختلف شوية بيطلعلك أقرب الأسماء تختار منها.</p>
  <div class="row"><label class="btn" style="margin:0;color:#fff">📁 اختيار الملف<input type="file" hidden accept=".xlsx,.csv,.txt,text/csv" onchange="const i=this;Promise.resolve(impFile(i.files[0])).finally(()=>{i.value=''})"></label><button class="g" onclick="impTemplate()">⬇ نموذج جاهز</button><button class="g" onclick="S.modal=null;S.imp=null;render();phPick()">📱 استيراد أرقام تليفونات</button>
  <label style="display:flex;gap:6px;align-items:center;margin:0">سنة التقييمات<input type="number" style="width:90px;min-height:38px" value="${I.year||new Date().getFullYear()}" onchange="impYear(this.value)"></label></div>
  ${I.err?`<p class="err">${esc(I.err)}</p>`:""}
  ${dn?`<div class="card" style="margin:10px 0;padding:12px"><b>النتيجة</b><div class="mu">اتضاف ${dn.members} عضو · ${dn.accounts} حساب · ${dn.scores} تقييم</div>${dn.fails.map(x=>`<div style="color:var(--bad);font-size:13px;margin-top:4px">❌ ${esc(x)}</div>`).join("")}</div>`:""}
  ${I.rows.length||(I.amb||[]).length?`${impAmbHtml(I)}<div class="row" style="margin:10px 0"><span class="pill up">جاهز ${ok.length}</span>${bad?`<span class="pill dn">فيه مشكلة ${bad}</span>`:""}${nUp?`<span class="pill st">تحديث تقييم ${nUp}</span>`:""}<span class="mu">${nNew} جديد · ${nAcc} حساب · ${nSc} تقييم${I.months&&I.months.length?" ("+I.months.join("، ")+")":""}</span></div>
  <div style="max-height:36vh;overflow:auto;border:1px solid var(--bd);border-radius:12px">${I.rows.slice(0,200).map(r=>`<div class="lb" style="align-items:flex-start;padding:8px 10px;${r.err?"background:rgba(248,113,113,.1)":""}"><span>${r.err?"❌":r.mode==="update"?"🔄":"✅"}</span><div style="flex:1;min-width:0"><b style="font-size:14px">${esc(r.name||"—")}</b> <span class="mu">${esc(r.committee||"")}</span>${r.password?` <span class="pill up" style="font-size:10px">حساب ••••</span>`:""}<div class="mu" dir="ltr" style="text-align:right;font-size:12px">${esc(r.email||"—")}</div>${Object.keys(r.scores).length?`<div class="mu" style="font-size:12px">${Object.keys(r.scores).map(k=>k.slice(5)+": "+r.scores[k]).join(" · ")}</div>`:""}${r.err?`<div style="color:var(--bad);font-size:12px">${esc(r.err)}</div>`:""}</div></div>`).join("")}</div>
  ${I.rows.length>200?`<p class="mu">بيعرض أول 200 صف.</p>`:""}
  <div class="row" style="margin-top:12px"><button ${ok.length&&!I.busy?"":"disabled"} onclick="impGo()">${I.busy?"جاري الاستيراد…":`استيراد ${ok.length} صف`}</button><button class="g" onclick="S.modal=null;S.imp=null;render()">إلغاء</button></div>
  <p class="mu" style="font-size:12px;margin:8px 0 0">${bad?"الصفوف اللي فيها مشكلة مش هتتضاف. ":""}الأعضاء اللي بإيميل موجود وفي ملفك تقييم بيتحدّث تقييمهم بس. كلمات السر بتتحوّل لحسابات جاهزة، بلّغ كل عضو بكلمة سره وامسح الملف بعد الاستيراد.</p>`:""}</div></div>`}
/* ---------- شهور قبل الإعلان + ضبط الصورة + فريمات + مكتبة ديزاينات ---------- */
const recAt=(m,mo)=>m.rec[mo]||(D.dr&&D.dr[mo]&&D.dr[mo][m.id])||null;
function dMonthsAll(){const set=new Set(dMonths());
  if(isAdm())D.members.forEach(m=>Object.keys(m.rec||{}).forEach(mo=>set.add(mo)));
  else if(D.dr)Object.keys(D.dr).forEach(mo=>{if(Object.keys(D.dr[mo]).length)set.add(mo)});
  return[...set].sort().reverse()}
async function drLoad(){if(isAdm()||D.dr!==undefined)return;D.dr={};const d=new Date(),c=[0,1,2].map(i=>{const x=new Date(d.getFullYear(),d.getMonth()-i,1);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")});
  await Promise.all(c.map(async mo=>{const r=await sb.rpc("design_records",{p_month:mo});D.dr[mo]={};if(!r.error)(r.data||[]).forEach(x=>{D.dr[mo][x.member_id]=x.data})}));render()}
const PADJ=id=>(D.pat&&D.pat[id])||(D.pa&&D.pa[id])||null;
async function loadPA(){const r=await sb.from("design_photo_adjust").select("*");D.pa={};if(!r.error)(r.data||[]).forEach(x=>{D.pa[x.member_id]={z:+x.zoom,x:+x.x,y:+x.y}})}
function drawPhoto(g,im,x,y,w,h,a){
  if(!a)return drawFit(g,im,x,y,w,h,"cover",.15);
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,z=Math.min(3,Math.max(.6,a.z||1)),cl=v=>Math.min(1,Math.max(0,v)),xf=cl(a.x==null?.5:a.x),yf=cl(a.y==null?.15:a.y),k=Math.max(w/iw,h/ih)*z,dw=iw*k,dh=ih*k;
  if(z<1){g.save();try{if("filter" in g)g.filter="blur(28px) brightness(.75)"}catch(e){}drawFit(g,im,x-30,y-30,w+60,h+60,"cover",.3);g.restore()}
  drawQ(g,im,0,0,iw,ih,x+(w-dw)*xf,y+(h-dh)*yf,dw,dh)}
function edAdj(k,v){const o=E.o;o.adj=Object.assign({z:1,x:.5,y:.15},o.adj||{});o.adj[k]=v;edQ()}
async function edAdjSave(){const p=E.pvs[E.pv];if(!p||!p.m.id)return;const a=Object.assign({z:1,x:.5,y:.15},E.o.adj||{});
  const r=await sb.from("design_photo_adjust").upsert({member_id:p.m.id,zoom:a.z,x:a.x,y:a.y,updated_by:me.id,updated_at:new Date().toISOString()},{onConflict:"member_id"});
  if(r.error){alert(r.error.message);return}D.pa=D.pa||{};D.pa[p.m.id]=a;toast("اتحفظ ضبط صورة "+nm2(p.m.name)+" ✓","ok");if(S.tab==="designs")dDrawAll()}
async function edAdjReset(){const p=E.pvs[E.pv];if(!p||!p.m.id)return;await sb.from("design_photo_adjust").delete().eq("member_id",p.m.id);if(D.pa)delete D.pa[p.m.id];E.o.adj=null;edPanel();edQ();if(S.tab==="designs")dDrawAll()}
/* فريمات جاهزة بتتحط حوالين صورة العضو */
function edFramePop(show){const p=$("#edpop");if(!p)return;p.style.display=(show===false||p.style.display==="flex")?"none":"flex"}
function edFrame(kind){
  const ph=E.sc.layers.find(l=>l.t==="photo"&&l.vis)||E.sc.layers.find(l=>l.t==="photo"),b=ph?{x:ph.x,y:ph.y,w:ph.w,h:ph.h,r:ph.rot||0}:{x:540,y:520,w:560,h:560,r:0},G="#d4af37";
  const mk=(name,shape,pad,sw,op)=>mkShape({name,shape,x:b.x,y:b.y,w:b.w+pad*2,h:b.h+pad*2,rot:b.r,nofill:true,stroke:G,sw,op:op==null?1:op,rad:ph&&ph.rad?ph.rad:12});
  const sh={ring:["circle",0],ring2:["circle",0],sq:["rect",0],sq2:["rect",0],rnd:["rounded",0],rnd2:["rounded",0],hex:["hexagon",0],hex2:["hexagon",0],dia:["diamond",0]}[kind],two=/2$/.test(kind),nm0={ring:"فريم دايرة",sq:"فريم مربع",rnd:"فريم بحواف",hex:"فريم سداسي",dia:"فريم معين"}[kind.replace(/2$/,"")];
  const L=[mk(nm0,sh[0],18,14)];if(two)L.push(mk(nm0+" داخلي",sh[0],50,5,.8));
  edPush();const i=ph?E.sc.layers.indexOf(ph)+1:E.sc.layers.length;E.sc.layers.splice(i,0,...L);E.sel=L[0].id;E.tab="props";edFramePop(false);edPanel();edQ();toast("اتضاف "+nm0+" — غيّر لونه وسمكه من الخصائص","ok")}
/* ---------- مكتبة ديزاينات جاهزة (أزرق وذهبي) — كلها طبقات قابلة للتعديل ---------- */
const GL="#d4af37",GL2="#f6e27a",NV="#071a52",NV2="#12338f";
const PRESETS=[
 {name:"ملكي أزرق وذهبي",make:()=>({bg:{t:"grad",c1:NV,c2:NV2,ang:135},layers:[
  mkShape({name:"حلقة خارجية",shape:"circle",x:540,y:560,w:700,h:700,nofill:true,stroke:GL,sw:4,op:.5}),
  mkPhoto({x:540,y:560,w:560,h:560,bw:14,bc:GL,shadow:44}),
  mkShape({name:"حلقة ذهبية",shape:"circle",x:540,y:560,w:620,h:620,nofill:true,stroke:GL,sw:9}),
  mkShape({name:"معين يمين",shape:"diamond",x:760,y:150,w:46,h:60,fill:GL}),mkShape({name:"معين شمال",shape:"diamond",x:320,y:150,w:46,h:60,fill:GL}),
  mkText({name:"عنوان",text:"BEST MEMBER",x:540,y:74,size:34,color:GL2,wt:700}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:152,size:92,color:GL,wt:900,shadow:18}),
  mkShape({name:"شريط الاسم",shape:"rounded",x:540,y:925,w:820,h:118,rad:22,fill:GL,fill2:GL2,ang:0}),
  mkText({name:"الاسم",text:"{name}",x:540,y:925,w:760,size:66,color:NV,wt:900}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1018,size:34,color:"#cfd9ff",wt:700})]})},
 {name:"بطاقة بيضاء وذهبي",make:()=>({bg:{t:"solid",c1:NV2,c2:NV,ang:135},layers:[
  mkShape({name:"البطاقة",shape:"rounded",x:540,y:555,w:900,h:900,rad:5,fill:"#f5f7ff"}),
  mkShape({name:"شريط علوي",shape:"rect",x:540,y:170,w:900,h:120,fill:GL,fill2:GL2,ang:0}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:172,size:76,color:NV,wt:900}),
  mkPhoto({x:540,y:500,w:500,h:500,shape:"rounded",rad:10,bw:12,bc:GL,shadow:30}),
  mkText({name:"الاسم",text:"{name}",x:540,y:835,w:820,size:66,color:NV,wt:900}),
  mkShape({name:"خط ذهبي",shape:"rect",x:540,y:895,w:300,h:6,fill:GL}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:945,size:38,color:NV2,wt:800})]})},
 {name:"شريط قطري ذهبي",make:()=>({bg:{t:"grad",c1:NV2,c2:NV,ang:45},layers:[
  mkShape({name:"شريط ذهبي",shape:"rect",x:540,y:540,w:1700,h:150,rot:-35,fill:GL,fill2:GL2,ang:0,op:.96}),
  mkShape({name:"شريط رفيع",shape:"rect",x:592,y:614,w:1700,h:22,rot:-35,fill:GL,op:.8}),
  mkPhoto({x:540,y:500,w:560,h:560,bw:14,bc:"#ffffff",shadow:50}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:150,size:104,color:GL,wt:900,shadow:24}),
  mkText({name:"الاسم",text:"{name}",x:540,y:880,w:900,size:74,color:"#ffffff",wt:900,shadow:16}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:965,size:40,color:GL2,wt:700})]})},
 {name:"سداسي ذهبي",make:()=>({bg:{t:"grad",c1:NV,c2:NV2,ang:160},layers:[
  mkShape({name:"سداسي كبير",shape:"hexagon",x:540,y:520,w:860,h:860,nofill:true,stroke:GL,sw:4,op:.35}),
  mkPhoto({x:540,y:520,w:600,h:600,shape:"hexagon",bw:14,bc:GL,shadow:40}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:110,size:90,color:GL,wt:900}),
  mkShape({name:"شريط الاسم",shape:"rect",x:540,y:905,w:760,h:104,fill:GL,fill2:GL2,ang:0}),
  mkText({name:"الاسم",text:"{name}",x:540,y:905,w:700,size:62,color:NV,wt:900}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1004,size:34,color:"#cfd9ff",wt:700})]})},
 {name:"رقم عملاق وإطار",make:()=>({bg:{t:"grad",c1:NV,c2:NV2,ang:90},layers:[
  mkText({name:"رقم كبير",text:"{r}",x:540,y:540,w:1000,size:900,color:GL,wt:900,op:.13}),
  mkShape({name:"إطار ذهبي",shape:"rounded",x:540,y:540,w:990,h:990,rad:3,nofill:true,stroke:GL,sw:6}),
  mkPhoto({x:540,y:470,w:520,h:520,bw:14,bc:"#ffffff",shadow:44}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:130,size:70,color:GL,wt:900}),
  mkShape({name:"شريط الاسم",shape:"rounded",x:540,y:850,w:800,h:112,rad:20,fill:GL,fill2:GL2,ang:0}),
  mkText({name:"الاسم",text:"{name}",x:540,y:850,w:740,size:64,color:NV,wt:900}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:945,size:38,color:"#cfd9ff",wt:700})]})},
 {name:"نجوم ذهبية",make:()=>({bg:{t:"grad",c1:"#0a2a7a",c2:NV,ang:120},layers:[
  mkShape({name:"معين وسط",shape:"diamond",x:540,y:118,w:62,h:82,fill:GL}),mkShape({name:"معين يمين",shape:"diamond",x:640,y:128,w:40,h:54,fill:GL2}),mkShape({name:"معين شمال",shape:"diamond",x:440,y:128,w:40,h:54,fill:GL2}),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:230,size:84,color:GL,wt:900,shadow:18}),
  mkShape({name:"حلقة",shape:"circle",x:540,y:590,w:590,h:590,nofill:true,stroke:GL2,sw:3,op:.7}),
  mkPhoto({x:540,y:590,w:520,h:520,bw:16,bc:GL,shadow:40}),
  mkText({name:"الاسم",text:"{name}",x:540,y:940,w:900,size:72,color:"#ffffff",wt:900,shadow:14}),
  mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1015,size:36,color:GL,wt:800})]})},
 {name:"زمردي وذهبي",make:()=>({bg:{t:"grad",c1:"#063b2c",c2:"#0f6b50",ang:135},layers:[
   mkShape({name:"حلقة خارجية",shape:"circle",x:540,y:560,w:700,h:700,nofill:true,stroke:GL,sw:4,op:.5}),
   mkPhoto({x:540,y:560,w:560,h:560,bw:14,bc:GL,shadow:40}),
   mkShape({name:"حلقة ذهبية",shape:"circle",x:540,y:560,w:620,h:620,nofill:true,stroke:GL2,sw:6}),
   mkShape({name:"ورقة يمين",shape:"diamond",x:800,y:200,w:40,h:56,fill:GL2}),mkShape({name:"ورقة شمال",shape:"diamond",x:280,y:200,w:40,h:56,fill:GL2}),
   mkText({name:"عنوان",text:"TOP MEMBER",x:540,y:74,size:34,color:GL2,wt:700}),
   mkText({name:"الترتيب",text:"TOP {r}",x:540,y:190,size:88,color:"#ffffff",wt:900,shadow:18}),
   mkShape({name:"شريط الاسم",shape:"rounded",x:540,y:925,w:820,h:118,rad:22,fill:GL,fill2:GL2,ang:0}),
   mkText({name:"الاسم",text:"{name}",x:540,y:925,w:760,size:66,color:"#063b2c",wt:900}),
   mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1018,size:34,color:"#cdeee2",wt:700})]})},
 {name:"أسود وفضي",make:()=>({bg:{t:"grad",c1:"#0b0b0f",c2:"#26262e",ang:160},layers:[
   mkShape({name:"إطار فضي",shape:"rounded",x:540,y:540,w:960,h:960,rad:18,nofill:true,stroke:"#c9ced6",sw:4,op:.6}),
   mkPhoto({x:540,y:500,w:520,h:520,shape:"rounded",rad:18,bw:12,bc:"#c9ced6",shadow:44}),
   mkText({name:"الترتيب",text:"TOP {r}",x:540,y:130,size:96,color:"#f1f3f7",wt:900,shadow:12}),
   mkShape({name:"خط فضي",shape:"rect",x:540,y:820,w:420,h:4,fill:"#c9ced6"}),
   mkText({name:"الاسم",text:"{name}",x:540,y:895,w:880,size:68,color:"#f1f3f7",wt:900}),
   mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:985,size:36,color:"#c9ced6",wt:700})]})},
 {name:"عنابي وذهبي",make:()=>({bg:{t:"grad",c1:"#4a0d1f",c2:"#7a1a33",ang:135},layers:[
   mkShape({name:"سداسي",shape:"hexagon",x:540,y:520,w:860,h:860,nofill:true,stroke:GL,sw:4,op:.4}),
   mkPhoto({x:540,y:520,w:600,h:600,shape:"hexagon",bw:14,bc:GL,shadow:40}),
   mkShape({name:"شريط علوي",shape:"rect",x:540,y:110,w:900,h:100,fill:GL,fill2:GL2,ang:0}),
   mkText({name:"الترتيب",text:"TOP {r}",x:540,y:112,size:72,color:"#4a0d1f",wt:900}),
   mkText({name:"الاسم",text:"{name}",x:540,y:925,w:880,size:66,color:"#ffffff",wt:900,shadow:14}),
   mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1010,size:36,color:GL2,wt:800})]})},
 {name:"أبيض وأزرق مينيمال",make:()=>({bg:{t:"solid",c1:"#f4f6ff",c2:"#f4f6ff",ang:90},layers:[
   mkShape({name:"شريط أزرق",shape:"rect",x:540,y:0,w:1080,h:260,fill:NV2,fill2:NV,ang:0}),
   mkText({name:"الترتيب",text:"TOP {r}",x:540,y:130,size:96,color:"#ffffff",wt:900}),
   mkPhoto({x:540,y:520,w:560,h:560,bw:12,bc:NV2,shadow:30}),
   mkText({name:"الاسم",text:"{name}",x:540,y:945,w:900,size:66,color:NV,wt:900}),
   mkShape({name:"خط ذهبي",shape:"rect",x:540,y:1000,w:260,h:6,fill:GL}),
   mkText({name:"اللجنة",text:"{c} COMMITTEE",x:540,y:1042,size:34,color:NV2,wt:800})]})},
 {name:"أفضل ليدر أكتوبر (أزرق بنفسجي)",make:()=>({bg:{t:"grad",c1:"#2a1fa8",c2:"#0b1f7a",ang:160},layers:[
   mkText({name:"Best",text:"Best",x:380,y:150,w:420,size:120,color:"#ffffff",fam:"Pacifico,'Brush Script MT',cursive",wt:400,shadow:8}),
   mkText({name:"Leader",text:"Leader",x:740,y:150,w:460,size:120,color:GL,fam:"Pacifico,'Brush Script MT',cursive",wt:400,shadow:8}),
   mkText({name:"october",text:"october",x:540,y:330,w:700,size:110,color:"#ffffff",fam:"Pacifico,'Brush Script MT',cursive",wt:400}),
   mkShape({name:"ظل ذهبي",shape:"rect",x:545,y:625,w:600,h:620,rot:-2,fill:GL}),
   mkShape({name:"إطار أزرق",shape:"rect",x:540,y:615,w:560,h:600,rot:1,fill:"#1d4fd8"}),
   mkPhoto({x:540,y:615,w:500,h:520,shape:"rect",rad:0,bw:0}),
   mkShape({name:"شريط التوب",shape:"rect",x:120,y:820,w:260,h:110,fill:GL}),
   mkText({name:"الترتيب",text:"Top {r}",x:120,y:820,w:240,size:70,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkShape({name:"شارة القسم",shape:"circle",x:960,y:780,w:250,h:250,fill:GL}),
   mkText({name:"اللجنة",text:"{c}",x:960,y:780,w:240,size:76,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkShape({name:"شريط الاسم ١",shape:"rect",x:800,y:1120,w:460,h:100,rot:-4,fill:"#1d4fd8",sw:4,stroke:"#ffffff"}),
   mkShape({name:"شريط الاسم ٢",shape:"rect",x:560,y:1205,w:700,h:100,rot:2,fill:"#1d4fd8",sw:4,stroke:"#ffffff"}),
   mkText({name:"الاسم",text:"{name}",x:560,y:1205,w:660,size:56,color:"#ffffff",wt:800})]})},
 {name:"عضو أكتوبر هالويين",make:()=>({bg:{t:"grad",c1:"#0b2a9a",c2:"#1a3fb8",ang:90},layers:[
   mkText({name:"عنوان",text:"BEST MEMBER OF OCTOBER",x:540,y:110,w:1000,size:78,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkShape({name:"قوس برتقالي",shape:"rounded",x:540,y:620,w:660,h:780,rad:330,fill:"#f09a2b"}),
   mkShape({name:"سهم أزرق خلفي",shape:"rounded",x:540,y:780,w:920,h:640,rad:40,fill:"#2a52b8",op:.7}),
   mkPhoto({x:540,y:640,w:460,h:520,shape:"rounded",rad:230,bw:0}),
   mkText({name:"الترتيب",text:"TOP {r}",x:820,y:380,w:360,size:110,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"اللجنة",text:"{c}",x:820,y:490,w:360,size:72,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"الاسم",text:"{name}",x:540,y:955,w:900,size:58,color:"#ffffff",fam:"Pacifico,'Brush Script MT',cursive",wt:400,shadow:10}),
   mkText({name:"اللجنة السفلية",text:"{c} COMMITTEE",x:540,y:1030,w:700,size:30,color:"#ffe08a",wt:800})]})},
 {name:"بولارويد أفضل ليدر",make:()=>({bg:{t:"grad",c1:"#0f2a7a",c2:"#0a1d55",ang:135},layers:[
   mkText({name:"BEST",text:"BEST",x:380,y:130,w:520,size:150,color:"#ffffff",fam:"Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"LEADER",text:"LEADER",x:760,y:130,w:560,size:150,color:GL,fam:"Impact,Haettenschweiler,sans-serif",wt:400}),
   mkShape({name:"ورقة خلفية ٢",shape:"rect",x:560,y:650,w:760,h:800,rot:5,fill:"#dfe4ee",rad:4}),
   mkShape({name:"ورقة خلفية ١",shape:"rect",x:540,y:630,w:780,h:800,rot:-1,fill:"#ffffff",rad:4,shadow:24}),
   mkPhoto({x:540,y:580,w:620,h:620,shape:"rect",rad:0,bw:0}),
   mkText({name:"الترتيب",text:"#{r}",x:130,y:620,w:260,size:110,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"الشهر",text:"{month}",x:950,y:920,w:260,size:90,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"اللجنة",text:"{c}",x:150,y:920,w:260,size:90,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"الاسم",text:"{name}",x:540,y:1015,w:760,size:66,color:"#0b3fa0",fam:"Impact,Haettenschweiler,sans-serif",wt:400})]})},
 {name:"أفضل عضو نجوم",make:()=>({bg:{t:"solid",c1:"#1d3fa3",c2:"#1d3fa3",ang:90},layers:[
   mkText({name:"عنوان",text:"BEST MEMBER",x:540,y:170,w:1000,size:170,color:"#f5c518",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"oct",text:"oct",x:660,y:340,w:300,size:110,color:"#ffffff",fam:"Pacifico,'Brush Script MT',cursive",wt:400,sw:6,sc:"#1d3fa3"}),
   mkShape({name:"إطار مايل",shape:"rect",x:540,y:745,w:620,h:640,rot:2,fill:"#ffffff"}),
   mkPhoto({x:540,y:745,w:580,h:600,rot:2,shape:"rect",rad:0,bw:0}),
   mkShape({name:"نجمة يسار",shape:"diamond",x:150,y:760,w:380,h:380,fill:"#f5c518"}),
   mkShape({name:"نجمة يمين",shape:"diamond",x:880,y:520,w:300,h:300,fill:"#f5c518"}),
   mkText({name:"SM",text:"{c}",x:150,y:760,w:300,size:90,color:"#1d3fa3",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkText({name:"الترتيب",text:"#{r}",x:880,y:520,w:260,size:80,color:"#1d3fa3",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}),
   mkShape({name:"شريط الاسم",shape:"rounded",x:540,y:1040,w:680,h:100,rad:50,fill:"#ff8a1f"}),
   mkText({name:"الاسم",text:"{name}",x:540,y:1040,w:640,size:52,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400})]})},
 {name:"ترتيب اجتماعي بإطار مربع",make:()=>{const L=[];
   const cx=540,cy=485,hs=240,tk=[];
   mkPhoto;
   L.push(mkShape({name:"خلفية الصورة",shape:"rect",x:cx,y:cy,w:hs*2,h:hs*2,fill:"#0f1e7a"}));
   for(let i=0;i<7;i++){const d=-180+i*60;
     L.push(mkShape({name:"علامة علوية",shape:"rect",x:cx+d,y:cy-hs-22,w:10,h:26,fill:GL}));
     L.push(mkShape({name:"علامة سفلية",shape:"rect",x:cx+d,y:cy+hs+22,w:10,h:26,fill:GL}));}
   for(let i=0;i<6;i++){const d=-150+i*60;
     L.push(mkShape({name:"علامة يسار",shape:"rect",x:cx-hs-40,y:cy+d,w:26,h:10,fill:GL}));
     L.push(mkShape({name:"علامة يمين",shape:"rect",x:cx+hs+40,y:cy+d,w:26,h:10,fill:GL}));}
   L.push(mkPhoto({x:cx,y:cy,w:hs*2,h:hs*2,shape:"rect",rad:0,bw:0}));
   L.push(mkText({name:"عنوان",text:"BEST MEMBER",x:540,y:120,w:1000,size:120,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   L.push(mkText({name:"الترتيب",text:"TOP {r}",x:150,y:480,w:240,size:84,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   L.push(mkText({name:"اللجنة",text:"{c}",x:930,y:480,w:240,size:84,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   L.push(mkText({name:"الشهر يسار",text:"SOCIAL MEDIA",x:300,y:830,w:460,size:60,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   L.push(mkText({name:"الشهر يمين",text:"{month}",x:780,y:830,w:400,size:60,color:GL,fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   L.push(mkText({name:"الاسم",text:"{name}",x:540,y:950,w:1000,size:110,color:"#ffffff",fam:"Anton,Impact,Haettenschweiler,sans-serif",wt:400}));
   return{bg:{t:"solid",c1:"#1b2b9e",c2:"#1b2b9e",ang:90},layers:L}}}];
function PSET(){return`<div class="card"><b>📚 مكتبة الديزاينات الجاهزة</b><p class="mu" style="margin:4px 0 8px">ديزاينات أزرق وذهبي جاهزة (كل عنصر فيها قابل للتعديل). دوس على أي واحد يفتح في المحرر، تعدّل وتسميه وتحفظه، وبعدها يظهر في "قوالبي" وتطبّقه على الكروت.</p>
  <div class="pset-row">${PRESETS.map((p,i)=>`<button class="pset" onclick="edPreset(${i})"><canvas id="ps${i}" width="260" height="260"></canvas><span>${esc(p.name)}</span></button>`).join("")}</div></div>`}
async function drawPresets(){
  const x=D_LIST[0],img=x?await dImg(x.m.avatar_url):null,o={name:x?nm2(x.m.name):"Youssef Mohamed",c:x?x.c:"HR",r:x?x.r:1,mo:x?x.mo:today().slice(0,7),img};
  for(let i=0;i<PRESETS.length;i++){const c=$("#ps"+i);if(!c)continue;const sc=PRESETS[i].make();try{await scenePre(sc,o);const g=c.getContext("2d");g.setTransform(c.width/1080,0,0,c.width/1080,0,0);g.clearRect(0,0,1080,1080);sceneDraw(g,sc,o)}catch(e){}}}
function edPreset(i){edStart({sc:PRESETS[i].make(),name:PRESETS[i].name})}
/* ---------- مزامنة الشيتات (موقع ← Google Sheets) ---------- */
const CYC=()=>{const c=D.cfg&&+D.cfg.cycle_day;return c>=1&&c<=28?c:26};
function evMo(d){const[y,m,dd]=String(d).slice(0,10).split("-").map(Number),c=CYC();if(c>1&&dd>=c){const n=new Date(y,m,1);return n.getFullYear()+"-"+pad2(n.getMonth()+1)}return y+"-"+pad2(m)}
async function loadCfg(){const r=await sb.from("app_settings").select("*");D.cfg={};if(!r.error)(r.data||[]).forEach(x=>{D.cfg[x.key]=x.value})}
/* تقييم اتحذف يفضل محذوف: علامات "اتحذف" (شخص|شهر) محفوظة في app_settings عشان المزامنة التلقائية (الأحداث والتاسكات) ماترجعوش */
const tombList=()=>{let v=D.cfg&&D.cfg.rec_tombs;try{if(typeof v==="string")v=JSON.parse(v)}catch(e){v=[]}return Array.isArray(v)?v:[]};
const isTomb=(mid,mo)=>tombList().includes(mid+"|"+mo);
async function tombSet(pairs,add){
  try{const cur=new Set(tombList());pairs.forEach(p=>{const k=p[0]+"|"+p[1];add?cur.add(k):cur.delete(k)});
    const arr=[...cur].slice(-3000),val=JSON.stringify(arr);D.cfg=D.cfg||{};D.cfg.rec_tombs=val;
    const r=await sb.from("app_settings").upsert({key:"rec_tombs",value:val},{onConflict:"key"});if(r.error)console.warn(r.error.message)}catch(e){console.warn(e)}}
async function loadSS(){S.ssLoaded=1;S.ssAt=Date.now();const r=await sb.from("sheet_sync").select("*");D.ss={};S.ssErr=r.error?r.error.message:null;if(!r.error)(r.data||[]).forEach(x=>{D.ss[x.committee]=x});render()}
async function ssRotate(c){if(D.ss&&D.ss[c]&&!confirm("تجديد الرمز هيوقف الشيت الحالي لحد ما تلزق الكود الجديد فيه. تكمل؟"))return;
  const r=await sb.rpc("sheet_token_rotate",{p_committee:c});if(r.error){alert(r.error.message);return}toast("اتعمل رمز جديد للجنة "+c+" ✓","ok");loadSS()}
function ssCode(c){const t=D.ss&&D.ss[c]&&D.ss[c].token;if(!t)return"";return document.getElementById("gs-src").textContent.replace("__URL__",SUPABASE_URL).replace("__KEY__",SUPABASE_ANON_KEY).replace("__TOKEN__",t).replace("__COMMITTEE__",c)}
async function ssCopy(c){const code=ssCode(c);if(!code){alert("اعمل رمز الأول");return}
  try{await navigator.clipboard.writeText(code);toast("اتنسخ كود شيت "+c+" ✓ — الصقه في Apps Script","ok")}catch(e){const ta=document.createElement("textarea");ta.value=code;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();toast("اتنسخ ✓","ok")}}
async function ssTest(c){const t=D.ss&&D.ss[c]&&D.ss[c].token;if(!t){alert("اعمل رمز الأول");return}
  try{const r=await fetch(SUPABASE_URL+"/rest/v1/rpc/sheet_export",{method:"POST",headers:{"Content-Type":"application/json",apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY},body:JSON.stringify({p_token:t,p_month:null})});
    const j=await r.json();if(!r.ok){alert("فشل الاختبار: "+(j.message||r.status));return}
    toast(`شغّال ✓ شهر ${j.month}: ${j.events.length} حدث · ${j.members.length} عضو`,"ok")}catch(e){alert("فشل الاتصال: "+e.message)}}
async function ssCycle(v){v=Math.max(1,Math.min(28,+v||26));const r=await sb.from("app_settings").upsert({key:"cycle_day",value:v},{onConflict:"key"});if(r.error){alert(r.error.message);return}D.cfg=D.cfg||{};D.cfg.cycle_day=v;toast("اتحفظ ✓","ok");RECB=false;evReconcile();render()}
function ssAgo(t){const sec=Math.max(0,Math.round((Date.now()-new Date(t))/1000));return sec<90?"من "+sec+" ثانية":sec<5400?"من "+Math.round(sec/60)+" دقيقة":sec<172800?"من "+Math.round(sec/3600)+" ساعة":"من "+Math.round(sec/86400)+" يوم"}
function ssStat(s){
  if(!s||!s.token)return"";
  const seen=s.last_seen?Date.now()-new Date(s.last_seen):null,i=s.info||{},R=[];
  R.push(seen==null?"🔴 الشيت عمره ما اتصل بالموقع (الكود مش متركّب أو setup ما اتشغّلش)":(seen<180000?"🟢":"🟠")+" آخر اتصال من الشيت "+ssAgo(s.last_seen)+(seen<180000?"":" — واقف؟ افتح الشيت وشغّل 🔍 فحص المزامنة"));
  if(seen!=null)R.push(s.script_ver?"✅ كود الشيت الجديد ("+esc(s.script_ver)+")":"⚠ مفيش مزامنة عكسية: الشيت لسه بالكود القديم، أو sheet_health.sql لسه ما اتشغّلش");
  if(s.script_ver){R.push(`أحداث متربطة بالشيت ${i.ev??"؟"} من ${i.evTotal??"؟"} · أعضاء متربطين ${i.mem??"؟"} من ${i.memTotal??"؟"}${i.pending?` · عناوين جديدة مستنية ${i.pending}`:""} · شهر ${esc(i.month||"")}`);
    R.push(s.last_import_at?"📥 آخر تعديل وصل من الشيت "+ssAgo(s.last_import_at):"📥 لسه ولا تعديل وصل من الشيت");
    if(i.err)R.push(`<span style="color:var(--bad)">❌ ${esc(i.err)}</span>`);else if(i.notes)R.push(`<span class="mu">${esc(i.notes)}</span>`)}
  return`<div style="margin-top:8px;font-size:13px;line-height:1.8">${R.map(x=>`<div>${x}</div>`).join("")}</div>`}
const SS_GROUPS=[["sh","النزولات"],["tk","التاسكات"],["mt","السيشنات والاجتماعات"],["int","التفاعل"],["car","التدرج"],["bon","البونص"],["tec","TEC"]];
const SS_DIRS=[["both","⇄ اتجاهين"],["out","الموقع ← الشيت بس"],["in","الشيت ← الموقع بس"],["off","⏸ مقفولة"]];
function ssPrefs(c){let v=D.cfg&&D.cfg["sheet_opts_"+c];try{if(typeof v==="string")v=JSON.parse(v)}catch(e){v=null}v=v||{};return{auto:v.auto!==false,req:v.req||0,dir:{...(v.dir||{})}}}
async function ssSavePrefs(c,p,msg){const val=JSON.stringify(p),r=await sb.from("app_settings").upsert({key:"sheet_opts_"+c,value:val},{onConflict:"key"});
  if(r.error){alert(r.error.message);render();return}D.cfg=D.cfg||{};D.cfg["sheet_opts_"+c]=val;toast(msg||"اتحفظ ✓","ok");render()}
function ssDir(c,g,v){const p=ssPrefs(c);p.dir[g]=v;ssSavePrefs(c,p)}
function ssAuto(c,on){const p=ssPrefs(c);p.auto=on;ssSavePrefs(c,p,on?"المزامنة التلقائية اشتغلت":"المزامنة التلقائية اتقفلت")}
async function ssNow(c){const p=ssPrefs(c);p.req=Date.now();await ssSavePrefs(c,p,"اتطلبت المزامنة، الشيت هينفذها خلال دقيقة تقريبًا");setTimeout(loadSS,75000)}
function ssOpts(c){const p=ssPrefs(c),old=D.ss[c].script_ver&&D.ss[c].script_ver!=="2w-6";
  return`<div style="margin-top:10px">${old?`<p class="err" style="font-size:13px">الاختيارات دي مش هتشتغل غير لما تلزق كود الشيت الجديد.</p>`:""}
  <div class="row" style="justify-content:space-between"><button onclick="ssNow('${c}')">⚡ زامن دلوقتي</button>
  <label class="row" style="flex-wrap:nowrap;margin:0"><input type="checkbox" style="width:auto" ${p.auto?"checked":""} onchange="ssAuto('${c}',this.checked)"> مزامنة تلقائية</label></div>
  ${SS_GROUPS.map(([g,n])=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin-top:6px"><span style="font-size:13px">${n}</span><select style="width:190px" onchange="ssDir('${c}','${g}',this.value)">${SS_DIRS.map(([v,t])=>`<option value="${v}" ${(p.dir[g]||"both")===v?"selected":""}>${t}</option>`).join("")}</select></div>`).join("")}</div>`}
function sheetsView(){
  if(!S.ssLoaded||Date.now()-(S.ssAt||0)>20000)loadSS();
  const cy=CYC();
  const head=`<div class="card"><b>🔗 مزامنة الشيتات (موقع ⇄ Google Sheets)</b>
  <p class="mu" style="margin:6px 0">أي نزولة أو اجتماع أو تاسك أو حضور بيتسجّل على الموقع بيتكتب لوحده في شيت اللجنة بتاعته (كل دقيقة)، في الأعمدة والخانات بتاعة الشيت، والمعادلات بتحسب زي ما هي. <b>والعكس كمان:</b> أي حاجة بتتسجّل أو تتعدّل في الشيت (حضور، جودة، ميعاد، تفاعل، تدرج، بونص، TEC، أو عنوان نزولة/تاسك جديد) بتوصل للموقع لوحدها وتظهر عند الكل. لازم الشيت يكون <b>Google Sheet</b> (لو ملف Excel ارفعه على Drive وافتحه بـ Google Sheets).</p>
  <label>أول يوم في الشهر التقييمي (الشيتات بتبدأ يوم 26 وتخلص يوم 25)</label>
  <div class="row" style="flex-wrap:nowrap"><input type="number" min="1" max="28" value="${cy}" id="cyc" style="width:100px"><button onclick="ssCycle($('#cyc').value)">حفظ</button><span class="mu" style="font-size:12px">الحدث يوم ${cy} أو بعده بيتحسب على الشهر اللي بعده. اكتب 1 لو عايز شهور تقويمية.</span></div></div>`;
  const body=S.ssErr?`<div class="card"><p class="err">${esc(S.ssErr)} — شغّل setup.sql في Supabase.</p></div>`:COM4.map(c=>{const s=D.ss&&D.ss[c];return`<div class="card"><div class="row" style="justify-content:space-between"><b>لجنة ${c}</b><span class="pill ${s?"up":"st"}">${s?"الرمز جاهز":"لسه"}</span></div>
    <div class="row" style="margin-top:8px"><button class="${s?"g":""}" onclick="ssRotate('${c}')">${s?"🔄 تجديد الرمز":"🔑 إنشاء الرمز"}</button>${s?`<button onclick="ssCopy('${c}')">📋 انسخ كود الشيت</button><button class="g" onclick="ssTest('${c}')">🔌 اختبار</button><button class="g" onclick="loadSS()">🔄 الحالة</button>`:""}</div>${s?ssOpts(c):""}${s&&!ssPrefs(c).auto?`<p class="mu" style="font-size:13px">⏸ التلقائي مقفول: طبيعي إن "آخر اتصال" يقدم لحد ما تدوس زامن دلوقتي.</p>`:""}${ssStat(s)}</div>`}).join("");
  const how=`<div class="card"><b>طريقة التركيب (مرة واحدة لكل لجنة — ولو كنت مركّب النسخة القديمة اعمل نفس الخطوات تاني)</b><ol class="mu" style="margin:8px 0 0;padding-inline-start:20px;line-height:1.9"><li>اضغط <b>إنشاء الرمز</b> (لو مش موجود) ثم <b>📋 انسخ كود الشيت</b> للجنة.</li><li>افتح شيت اللجنة في Google Sheets ← <b>Extensions</b> ← <b>Apps Script</b>.</li><li>امسح أي كود موجود (حتى القديم)، <b>الصق الكود الجديد</b> واحفظ (💾).</li><li>اختار الدالة <b>setup</b> من القايمة فوق ودوس <b>Run</b>، ووافق على الصلاحيات.</li><li>اكتب الشهر اللي الشيت ده بيمثله (مثلاً <b>2026-10</b>).</li><li>هيوريك الفرق بين اللي في الشيت واللي في الموقع: <b>YES</b> يبعت اللي في الشيت للموقع، <b>NO</b> الموقع يكتب بياناته فوق الشيت.</li><li>خلاص ✅ التعديل في أي اتجاه بيوصل (من الشيت في ثواني، ومن الموقع كل دقيقة). وفي الشيت قايمة <b>مزامنة</b> فيها \"مزامنة الآن\" و\"استيراد اللي في الشيت للموقع\".</li></ol>
  <p class="mu" style="font-size:12px;margin:8px 0 0">اللي بيتبعت من الشيت للموقع: الحضور (<b>1</b> حضر · <b>0.5</b> اعتذار مقبول · <b>0.25</b> اعتذار غير مقبول · <b>0</b> غياب · فاضي = مفيش تسجيل)، جودة التاسك (0 لـ 5) والتسليم في الميعاد (1 أو 0)، والتفاعل والتدرج والبونص و TEC. لو كتبت عنوان جديد فيه تاريخ زي <b>12/11</b> (ولو سيشن/اجتماع اكتب Session أو Meeting) في خانة عنوان فاضية وسجّلت حضور تحته، الموقع بيعمل الحدث للجنة دي لوحده. أي قيمة غلط بتتجاهل وبترجع للقيمة اللي في الموقع. تنبيه: أي حد معاه صلاحية تعديل الشيت يقدر يشوف الرمز من Apps Script، فلو اتسرّب دوس <b>تجديد الرمز</b>. لو حاجة مش واصلة افتح قايمة <b>مزامنة ← 🔍 فحص المزامنة</b> وهيقولك السبب بالظبط (وفي الخانة A1 بالشيت ملاحظة بتبيّن حالة المزامنة). أول شهر جديد: انسخ الشيت وغيّر الشهر من قايمة مزامنة.</p></div>`;
  return head+(isAdm()?shiCard()+impLogCard():"")+body+how}
/* ---------- ضبط صورة العضو جوا الديزاين (رفع / تنزيل / تكبير / تصغير / سحب) ---------- */
const PA_STEP=0.04,PA_ZSTEP=0.1,PA_ZMIN=0.6,PA_ZMAX=3;
const paClamp=a=>({z:Math.min(PA_ZMAX,Math.max(PA_ZMIN,+a.z||1)),x:Math.min(1,Math.max(0,a.x==null?.5:+a.x)),y:Math.min(1,Math.max(0,a.y==null?.15:+a.y))});
let PAS=null;
function paOpen(i){
  const x=D_LIST[i];if(!x)return;paClose(true);
  PAS={i,mid:x.m.id,adj:paClamp(Object.assign({z:1,x:.5,y:.15},PADJ(x.m.id)||{})),drag:null,pts:{}};
  D.pat=D.pat||{};D.pat[PAS.mid]=Object.assign({},PAS.adj);
  const el=document.createElement("div");el.id="pad";el.className="ov";el.onclick=e=>{if(e.target===el)paClose()};document.body.appendChild(el);document.body.style.overflow="hidden";
  el.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b style="font-size:16px">🖼 ضبط صورة ${esc(nm2(x.m.name))}</b><button class="g ico" onclick="paClose()">✕</button></div>
  <p class="mu" style="margin:0 0 8px;font-size:12.5px">اسحب الصورة بصباعك أو استخدم الأزرار. الضبط بيتحفظ للعضو ده وبيتطبّق على كل ديزايناته.</p>
  <div style="display:grid;place-items:center"><canvas id="pac" style="width:min(100%,340px);aspect-ratio:1;border-radius:14px;touch-action:none;background:#000;cursor:grab"></canvas></div>
  <div class="pa-ctl"><button class="g" onclick="paZoom(-${PA_ZSTEP})">➖ تصغير</button><input type="range" id="paz" min="${PA_ZMIN}" max="${PA_ZMAX}" step="0.02" oninput="paSet('z',+this.value)"><button class="g" onclick="paZoom(${PA_ZSTEP})">➕ تكبير</button></div>
  <div class="pa-pad"><span></span><button class="g" onclick="paMove(0,-1)">⬆ فوق</button><span></span><button class="g" onclick="paMove(-1,0)">⬅</button><button class="g" onclick="paReset()">↺</button><button class="g" onclick="paMove(1,0)">➡</button><span></span><button class="g" onclick="paMove(0,1)">⬇ تحت</button><span></span></div>
  <div class="row" style="margin-top:10px"><button onclick="paSave()">💾 حفظ</button><label class="btn g" style="margin:0;color:var(--tx)">📷 تغيير الصورة<input type="file" hidden accept="image/*" onchange="paPhoto(this.files[0]);this.value=''"></label><button class="g" onclick="paClose()">إلغاء</button></div></div>`;
  const c=$("#pac");c.onpointerdown=paDown;c.onpointermove=paMoveP;c.onpointerup=c.onpointercancel=paUp;c.onwheel=e=>{e.preventDefault();paZoom(e.deltaY<0?.06:-.06)};
  paSync();paDraw()}
function paSync(){const z=$("#paz");if(z)z.value=PAS.adj.z}
async function paDraw(){if(!PAS)return;const c=$("#pac"),x=D_LIST[PAS.i];if(!c||!x)return;D.pat[PAS.mid]=Object.assign({},PAS.adj);await dPaint(c,x,.42)}
function paSet(k,v){PAS.adj=paClamp(Object.assign({},PAS.adj,{[k]:v}));paSync();paDraw()}
function paZoom(d){paSet("z",Math.round((PAS.adj.z+d)*100)/100)}
function paMove(dx,dy){const a=PAS.adj,sg=a.z<1?1:-1;PAS.adj=paClamp({z:a.z,x:a.x+sg*dx*PA_STEP,y:a.y+sg*dy*PA_STEP});paSync();paDraw()}
function paReset(){PAS.adj={z:1,x:.5,y:.15};paSync();paDraw()}
function paDown(e){const c=e.target;c.setPointerCapture(e.pointerId);PAS.pts[e.pointerId]={x:e.clientX,y:e.clientY};PAS.drag={pd:null,x0:e.clientX,y0:e.clientY};c.style.cursor="grabbing"}
function paMoveP(e){if(!PAS||!PAS.pts[e.pointerId])return;const c=e.target,prev=PAS.pts[e.pointerId],ids=Object.keys(PAS.pts);
  if(ids.length>=2){const other=PAS.pts[ids.find(k=>+k!==e.pointerId)],d0=Math.hypot(prev.x-other.x,prev.y-other.y);PAS.pts[e.pointerId]={x:e.clientX,y:e.clientY};const d1=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(d0>0)paSet("z",Math.round(PAS.adj.z*d1/d0*100)/100);return}
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y,W=c.clientWidth,a=PAS.adj,sg=a.z<1?1:-1;PAS.pts[e.pointerId]={x:e.clientX,y:e.clientY};
  PAS.adj=paClamp({z:a.z,x:a.x+sg*dx/(W*.5),y:a.y+sg*dy/(W*.5)});paDraw()}
function paUp(e){if(!PAS)return;delete PAS.pts[e.pointerId];const c=$("#pac");if(c)c.style.cursor="grab"}
async function paSave(){const a=PAS.adj,r=await sb.from("design_photo_adjust").upsert({member_id:PAS.mid,zoom:a.z,x:a.x,y:a.y,updated_by:me.id,updated_at:new Date().toISOString()},{onConflict:"member_id"});
  if(r.error){alert(r.error.message);return}D.pa=D.pa||{};D.pa[PAS.mid]=Object.assign({},a);toast("اتحفظ ضبط الصورة ✓","ok");paClose()}
async function paPhoto(f){if(!f||!PAS)return;const mid=PAS.mid;await adminAvatar(mid,f);await dImg(((D.members.find(m=>m.id===mid)||{}).avatar_url)||"");D_LIST.forEach(x=>{if(x.m.id===mid)x.m=D.members.find(m=>m.id===mid)||x.m});paDraw()}
function paClose(silent){if(D.pat&&PAS)delete D.pat[PAS.mid];const el=$("#pad");if(el)el.remove();document.body.style.overflow="";PAS=null;if(!silent&&S.tab==="designs")dDrawAll()}
/* ---------- ديزاينات بأسلوب بوستات فروع YLY + شعارات ثابتة ---------- */
const LOGOK={"@logoL":"logo_l","@logoR":"logo_r","@logoS":"logo_s"};
const BR=(light)=>{const c=light?"#0d2a66":"#ffffff";return[
  mkImage({name:"شعار شمال",src:"@logoL",x:98,y:100,w:130,h:130,fit:"contain"}),mkImage({name:"شعار يمين",src:"@logoR",x:982,y:100,w:160,h:130,fit:"contain"}),
  mkImage({name:"شعار الموسم",src:"@logoS",x:540,y:1034,w:230,h:76,fit:"contain"}),
  mkText({name:"الموقع",text:"www.ylyunion.com",x:240,y:1034,w:360,size:24,color:c,wt:800,align:"left"}),
  mkText({name:"سوشيال",text:"/ YLYMINISTRY",x:840,y:1034,w:360,size:22,color:c,wt:800,align:"right"})]};
const AN="Anton,Impact,Haettenschweiler,sans-serif",PAC="Pacifico,'Brush Script MT',cursive";
PRESETS.push(
 {name:"فرع أزرق (زي قنا)",make:()=>({bg:{t:"grad",c1:"#f6f6f8",c2:"#e3e6ee",ang:90},layers:[
  mkShape({name:"هلال أزرق سفلي شمال",shape:"circle",x:-60,y:1250,w:1000,h:1000,fill:"#1740c0"}),mkShape({name:"فاصل",shape:"circle",x:-20,y:1310,w:1000,h:1000,fill:"#f1f2f6"}),
  mkShape({name:"هلال أزرق سفلي يمين",shape:"circle",x:1180,y:1240,w:1000,h:1000,fill:"#1740c0"}),mkShape({name:"فاصل 2",shape:"circle",x:1140,y:1310,w:1000,h:1000,fill:"#f1f2f6"}),
  mkShape({name:"ركن أزرق علوي",shape:"circle",x:-30,y:-60,w:620,h:620,fill:"#1740c0"}),mkShape({name:"ركن فاتح",shape:"circle",x:-90,y:-120,w:560,h:560,fill:"#f1f2f6"}),
  mkShape({name:"ركن أزرق يمين",shape:"circle",x:1130,y:230,w:560,h:560,fill:"#1740c0",op:.85}),
  mkShape({name:"ظل الكارت",shape:"rounded",x:628,y:508,w:510,h:730,rot:6,rad:5,fill:"#0a2a9a"}),
  mkShape({name:"كارت الصورة",shape:"rounded",x:612,y:500,w:510,h:730,rot:-3,rad:5,fill:"#0f4fe0"}),
  mkPhoto({x:610,y:502,w:464,h:684,shape:"rounded",rad:4,rot:-3,shadow:30}),
  mkText({name:"رقم",text:"#{r}",x:860,y:215,w:230,size:170,color:"#ffc20e",fam:AN,wt:900,sw:3,sc:"#ffffff",shadow:14}),
  mkText({name:"شهر",text:"{mon}",x:860,y:325,w:230,size:92,color:"#cfe0ff",fam:AN,wt:900}),
  mkText({name:"Best member",text:"Best member",x:140,y:560,w:700,size:122,color:"#1740c0",fam:PAC,wt:700,rot:-90,shadow:0}),
  mkText({name:"اسم الفرع",text:"YLY Dakahlia",x:252,y:580,w:380,size:42,color:"#1a2a66",fam:"Georgia,serif",ital:true,wt:700,rot:-90}),
  mkText({name:"الاسم",text:"{name}",x:540,y:925,w:760,size:80,color:"#ffc20e",fam:AN,wt:900,shadow:10}),
  mkText({name:"اللجنة",text:"{cn}",x:540,y:985,w:700,size:44,color:"#ffffff",fam:AN,wt:700}),
  ...BR(false)]})},
 {name:"ليدر بنفسجي (زي دمياط)",make:()=>({bg:{t:"grad",c1:"#0e0646",c2:"#3b22d8",ang:165},layers:[
  mkShape({name:"ظلال داكنة",shape:"circle",x:150,y:620,w:520,h:520,fill:"#05022a",op:.35}),mkShape({name:"ظلال 2",shape:"circle",x:930,y:300,w:420,h:420,fill:"#05022a",op:.3}),
  mkText({name:"Best",text:"Best",x:345,y:190,w:330,size:118,color:"#ffffff",fam:"Georgia,serif",wt:900,align:"right"}),
  mkText({name:"Leader",text:"Leader",x:765,y:190,w:440,size:118,color:"#ffb400",fam:"Georgia,serif",wt:900,align:"left"}),
  mkText({name:"الشهر",text:"{month}",x:540,y:305,w:800,size:124,color:"#ffffff",fam:PAC,wt:700,shadow:12}),
  mkShape({name:"إطار ذهبي",shape:"rect",x:548,y:610,w:470,h:500,rot:-3,fill:"#ffb400"}),mkShape({name:"إطار أزرق",shape:"rect",x:548,y:610,w:436,h:466,rot:-3,fill:"#1640cf"}),
  mkPhoto({x:548,y:612,w:392,h:430,shape:"rect",rot:-3}),
  mkShape({name:"مربع صغير 1",shape:"rect",x:770,y:392,w:38,h:38,rot:-3,fill:"#ffb400"}),mkShape({name:"مربع صغير 2",shape:"rect",x:322,y:836,w:38,h:38,rot:-3,fill:"#ffb400"}),
  mkShape({name:"شارة اللجنة",shape:"burst",x:860,y:610,w:200,h:200,fill:"#ffb400"}),mkText({name:"اللجنة",text:"{c}",x:860,y:610,w:170,size:88,color:"#ffffff",fam:AN,wt:900}),
  mkShape({name:"شريط الترتيب",shape:"pent",x:118,y:555,w:236,h:96,fill:"#ffb400"}),mkText({name:"الترتيب",text:"Top {r}",x:132,y:555,w:200,size:70,color:"#ffffff",fam:AN,wt:900}),
  mkShape({name:"شريط الاسم",shape:"tag",x:500,y:960,w:520,h:112,fill:"#1640cf",stroke:"#ffffff",sw:4}),mkText({name:"الاسم",text:"{name}",x:500,y:960,w:430,size:66,color:"#ffffff",fam:"Georgia,serif",wt:800}),
  mkShape({name:"شريط الفرع",shape:"tag",x:740,y:850,w:330,h:92,fill:"#1640cf",stroke:"#ffffff",sw:4,rot:-2}),mkText({name:"الفرع",text:"Dakahlia",x:740,y:850,w:250,size:56,color:"#ffffff",fam:"Georgia,serif",wt:800,rot:-2}),
  ...BR(false)]})},
 {name:"جدول معلومات (زي إسكندرية)",make:()=>({bg:{t:"grad",c1:"#061a63",c2:"#0b3cb3",ang:150},layers:[
  mkShape({name:"زاوية برتقالي 1",shape:"rect",x:20,y:230,w:150,h:70,rot:22,fill:"#ff8a00"}),mkShape({name:"زاوية زرقا",shape:"rect",x:10,y:380,w:60,h:200,rot:12,fill:"#1d4fe0"}),
  mkShape({name:"زاوية برتقالي 2",shape:"rect",x:1060,y:880,w:130,h:150,rot:16,fill:"#ff8a00"}),mkShape({name:"زاوية زرقا 2",shape:"rect",x:20,y:760,w:50,h:200,rot:-8,fill:"#1d4fe0"}),
  mkShape({name:"حدود الصورة",shape:"rounded",x:315,y:560,w:545,h:715,rad:8,fill:"#1d4fe0"}),mkPhoto({x:315,y:560,w:512,h:683,shape:"rounded",rad:6}),
  mkText({name:"الشهر",text:"{MONTH}",x:830,y:265,w:440,size:80,color:"#ffffff",fam:AN,wt:900,ital:true,align:"left"}),
  mkShape({name:"شريط برتقالي",shape:"rect",x:832,y:352,w:450,h:84,fill:"#ff8a00"}),mkText({name:"الفرع",text:"DAKAHLIA",x:832,y:352,w:420,size:70,color:"#111111",fam:AN,wt:900,ital:true}),
  mkShape({name:"خانة الاسم",shape:"rect",x:687,y:503,w:163,h:90,fill:"#0a0a0a"}),mkShape({name:"قيمة الاسم",shape:"rect",x:908,y:503,w:280,h:90,fill:"#ffffff"}),
  mkText({name:"عنوان الاسم",text:"Name",x:687,y:503,w:150,size:40,color:"#ffffff",fam:"Georgia,serif",wt:800}),mkText({name:"الاسم",text:"{name}",x:908,y:503,w:262,size:38,color:"#111111",fam:"Georgia,serif",wt:800}),
  mkShape({name:"خانة اللجنة",shape:"rect",x:687,y:614,w:163,h:90,fill:"#ff8a00"}),mkShape({name:"قيمة اللجنة",shape:"rect",x:908,y:614,w:280,h:90,fill:"#ffffff"}),
  mkText({name:"عنوان اللجنة",text:"Committee",x:687,y:614,w:150,size:30,color:"#ffffff",fam:"Georgia,serif",wt:800}),mkText({name:"اللجنة",text:"{cn}",x:908,y:614,w:262,size:38,color:"#ff7a00",fam:"Georgia,serif",wt:800}),
  mkShape({name:"خانة الترتيب",shape:"rect",x:687,y:725,w:163,h:90,fill:"#1d4fe0"}),mkShape({name:"قيمة الترتيب",shape:"rect",x:908,y:725,w:280,h:90,fill:"#ffffff"}),
  mkText({name:"عنوان الترتيب",text:"Position",x:687,y:725,w:150,size:36,color:"#ffffff",fam:"Georgia,serif",wt:800}),mkText({name:"الترتيب",text:"#{r} Member",x:908,y:725,w:262,size:40,color:"#1d4fe0",fam:"Georgia,serif",wt:800}),
  ...BR(false)]})},
 {name:"ورق كراسة وطابع (زي SM)",make:()=>({bg:{t:"solid",c1:"#dbe8f6",c2:"#dbe8f6",ang:0},layers:[
  mkShape({name:"شبكة الكراسة",shape:"grid",x:540,y:540,w:1080,h:1080,gs:72,stroke:"#7ea2d4",sw:2,op:.55}),
  mkShape({name:"إطار الطابع",shape:"stamp",x:548,y:660,w:590,h:690,fill:"#0d2a66",rad:20}),
  mkPhoto({x:548,y:668,w:440,h:560,shape:"rect",shadow:0}),
  mkShape({name:"ورقة برتقالي علوية",shape:"rect",x:735,y:272,w:450,h:112,rot:-1.5,fill:"#f39a2b"}),
  mkText({name:"الترتيب",text:"#{r} {c} LEADER",x:735,y:272,w:420,size:62,color:"#0d2a66",fam:AN,wt:900,rot:-1.5}),
  mkShape({name:"ورقة زرقا",shape:"rect",x:820,y:378,w:380,h:92,rot:1.2,fill:"#34578f"}),
  mkText({name:"الشهر",text:"{MONTH} | {c}",x:820,y:378,w:350,size:56,color:"#f39a2b",fam:AN,wt:900,rot:1.2}),
  mkShape({name:"ورقة الاسم",shape:"rect",x:350,y:970,w:470,h:118,rot:1.5,fill:"#f39a2b"}),
  mkText({name:"الاسم",text:"{name}",x:350,y:970,w:430,size:72,color:"#0d2a66",fam:AN,wt:900,rot:1.5}),
  mkShape({name:"ختم",shape:"circle",x:858,y:915,w:190,h:190,nofill:true,stroke:"#f39a2b",sw:9,rot:-18}),mkText({name:"ختم نص",text:"THANK YOU",x:858,y:915,w:170,size:34,color:"#f39a2b",fam:AN,wt:900,rot:-18}),
  ...BR(true)]})}
);
const LOGOS=[["logo_l","شعار أعلى الشمال"],["logo_r","شعار أعلى اليمين"],["logo_s","شعار الموسم (تحت)"]];
async function logoUp(k,f){if(!f)return;try{const ext=/png/i.test(f.type)?"png":"jpg",path="logo-"+k+"-"+Date.now()+"."+ext;
  const up=await upXhr("designs",path,f,true,f.type||"image/png");if(up.error)throw up.error;
  const url=sb.storage.from("designs").getPublicUrl(path).data.publicUrl,r=await sb.from("app_settings").upsert({key:k,value:url},{onConflict:"key"});if(r.error)throw r.error;
  D.cfg=D.cfg||{};D.cfg[k]=url;toast("اتحفظ الشعار ✓","ok");render()}catch(e){alert("تعذر رفع الشعار: "+(e.message||e))}}
async function logoDel(k){if(!confirm("مسح الشعار ده؟"))return;await sb.from("app_settings").delete().eq("key",k);if(D.cfg)delete D.cfg[k];render()}
function LOGOCARD(){return`<div class="card"><b>🏷 شعارات الديزاينات الجديدة</b><p class="mu" style="margin:4px 0 8px;font-size:13px">ارفع الشعارات مرة واحدة (PNG بخلفية شفافة) وتظهر تلقائي في كل الديزاينات اللي فيها شعارات (اللي جوّه "الديزاينات الجاهزة" الجديدة)، ولو غيّرتها بتتغيّر في الكل.</p>
  <div class="row" style="gap:8px;align-items:stretch">${LOGOS.map(([k,n])=>{const u=D.cfg&&D.cfg[k];return`<div style="flex:1;min-width:96px;text-align:center;background:var(--inp);border:1px solid var(--bd);border-radius:14px;padding:8px"><div style="height:64px;display:grid;place-items:center;background:#fff3;border-radius:10px">${u?`<img src="${esc(u)}" style="max-width:100%;max-height:60px;object-fit:contain">`:`<span class="mu">—</span>`}</div><div class="mu" style="font-size:11.5px;margin:5px 0">${n}</div><label class="btn g" style="margin:0;padding:5px 8px;font-size:12px;color:var(--tx);display:block">${u?"تغيير":"رفع"}<input type="file" hidden accept="image/png,image/jpeg,image/webp" onchange="logoUp('${k}',this.files[0]);this.value=''"></label>${u?`<button class="d" style="margin-top:5px;padding:3px 8px;font-size:11px;width:100%" onclick="logoDel('${k}')">مسح</button>`:""}</div>`}).join("")}</div></div>`}
/* ---------- النوافذ ---------- */
function modal(){
  const t=S.modal,m=D.members.find(x=>x.id===t.id);
  if(t.t==="imp")return impHtml();
  if(t.t==="flimp")return flImpHtml();
  if(t.t==="aximp")return axImpHtml();
  if(t.t==="myedit")return myEditHtml();
  if(t.t==="ckhost")return ckHostHtml();
  if(t.t==="annready")return annReadyHtml();
  if(t.t==="rpimp")return rpImpHtml();
  if(t.t==="bdayadd"){const opts=[...D.members].sort((a,b)=>nm(a.name).localeCompare(nm(b.name),"ar")).map(m=>`<option value="${m.id}">${esc(nm(m.name))} · ${esc(m.committee||"")}</option>`).join("");return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card"><b>🎂 إضافة تاريخ ميلاد</b><label>العضو</label><select id="bdm">${opts}</select><label>تاريخ الميلاد</label><input id="bdd" type="date"><p class="err" id="mm"></p><div class="row"><button onclick="bdaySave()">حفظ</button><button class="g" onclick="closeM()">إلغاء</button></div></div></div>`}
   if(t.t==="bdayimp"){const r=S.bdImp;return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card"><b>⬆ استيراد أعياد الميلاد من Excel</b><p class="mu" style="margin:6px 0">لازم الملف يكون فيه عمود للاسم وعمود لتاريخ الميلاد (زي: الاسم، تاريخ الميلاد).</p><input type="file" accept=".xlsx,.csv" onchange="bdayImport(this.files[0])">${r?`<p style="margin:10px 0 4px"><b>${r.ok.length}</b> تاريخ جاهز للحفظ</p>${r.miss.length?`<p class="mu" style="font-size:12px">مش هيتحفظوا (${r.miss.length}): ${esc(r.miss.join("، "))}</p>`:""}`:""}<p class="err" id="mm"></p><div class="row"><button ${r&&r.ok.length?"":"disabled"} onclick="bdayImportSave()">حفظ</button><button class="g" onclick="S.bdImp=null;closeM()">إلغاء</button></div></div></div>`}
   if(t.t==="album"||t.t==="albadd"){const isNew=t.t==="album";const dr=JSON.parse(localStorage.getItem("albDraft")||"{}");const a=isNew?null:D.albums.find(x=>x.id===t.alb);return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card"><b>${isNew?"فعالية جديدة":"إضافة صور لـ "+esc(a?a.name:"")}</b>${isNew?`<label>اسم الفعالية</label><input id="an" value="${esc(dr.name||"")}" oninput="albDraftSave()"><label>التاريخ</label><input id="ad" type="date" value="${esc(dr.date||today())}" oninput="albDraftSave()">`:""}<label>الصور (تقدر تختار كذا صورة، بترفع بالحجم الأصلي)</label><input id="af" type="file" accept="image/*" multiple><label>أو لينكات درايف (صورة أو فولدر كامل، سطر لكل لينك)</label><textarea id="adl" rows="4" style="width:100%"></textarea><button type="button" class="g" style="margin-top:6px" onclick="albPickGo()">📂 عرض صور الفولدر واختيار منها</button>${albPickHtml()}<p class="mu" id="mm" style="margin:8px 0">${esc(ALBPEND.msg||"")}</p>${(ALBPEND.fail.length+(ALBPEND.dfail||[]).length)?`<button onclick="albRetry()">🔁 إعادة رفع اللي فشل (${ALBPEND.fail.length+(ALBPEND.dfail||[]).length})</button>`:""}<div class="row"><button onclick="${isNew?"albSave()":`albAddSave('${t.alb}')`}">رفع</button><button class="g" onclick="closeM()">إلغاء</button></div></div></div>`}
   if(t.t==="albedit"){const a=D.albums.find(x=>x.id===t.alb)||{};return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card"><b>تعديل الفعالية</b><label>الاسم</label><input id="an" value="${esc(a.name||"")}"><label>التاريخ</label><input id="ad" type="date" value="${esc(a.event_date||"")}"><p class="err" id="mm"></p><div class="row"><button onclick="albEditSave('${t.alb}')">حفظ</button><button class="g" onclick="closeM()">إلغاء</button></div></div></div>`}
   if(t.t==="albphoto"){const ps=albPs(t.alb),p=ps[t.i];if(!p)return"";const a=D.albums.find(x=>x.id===t.alb)||{};return`<div class="ov" onclick="if(event.target===this)closeM()" ontouchstart="albTs=event.touches[0].clientX" ontouchend="albSwipe(event.changedTouches[0].clientX,${ps.length},${t.i})"><div class="card" style="text-align:center"><div class="row" style="justify-content:space-between;align-items:center"><button class="g" ${t.i<=0?"disabled":""} onclick="albNav(${t.i-1})">‹</button><span class="mu">${t.i+1} / ${ps.length}</span><button class="g" ${t.i>=ps.length-1?"disabled":""} onclick="albNav(${t.i+1})">›</button></div><img src="${esc(urlOf(p))}" alt="" style="max-width:100%;max-height:66vh;border-radius:12px;margin-top:8px"><p class="mu">${esc(a.name||"")} · ${fmtD(a.event_date||"")}</p><div class="row" style="justify-content:center;gap:6px"><button data-u="${esc(urlOf(p))}" data-n="${esc(a.name||"photo")}_${t.i+1}" onclick="dlEl(this)">⬇ تحميل</button><button class="g" style="color:#fca5a5" onclick="albDelPhoto('${p.id}')">🗑</button><button class="g" onclick="closeM()">إغلاق</button></div></div></div>`}
   if(t.t==="photo"){const x=PH[t.i];if(!x)return"";return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card" style="text-align:center"><img src="${esc(x.u)}" alt="" style="max-width:100%;max-height:60vh;border-radius:14px" onload="if(this.naturalWidth<800){const q=document.getElementById('lq');q.style.display='block';q.textContent='⚠ الصورة دي مرفوعة بجودة قليلة ('+this.naturalWidth+'×'+this.naturalHeight+' بيكسل). اطلب من العضو يرفعها تاني من حسابه.'}"><p id="lq" class="mu" style="display:none;color:var(--warn);margin:8px 0 0"></p><p><b>${esc(nm2(x.n))}</b></p><div class="row" style="justify-content:center"><button onclick="dlPhoto(${t.i})">⬇ تحميل بجودة كاملة</button><button class="g" onclick="closeM()">إغلاق</button></div></div></div>`}
  if(t.t==="brd"){const b=D.board.find(x=>x.id===t.id);return`<div class="ov"><div class="card"><b>${b?"تعديل":"إضافة"} عضو بورد</b>
    <label>الاسم</label><input id="bn" value="${esc(b?.name)}"><label>المنصب</label><select id="bp">${(()=>{const P=["Head","Vice Head","Leader","Advisor"],cur=b?.position||"";const L=cur&&!P.includes(cur)?[cur,...P]:P;return L.map(p=>`<option value="${esc(p)}" ${p===cur?"selected":""}>${esc(p)}</option>`).join("")})()}</select>
    <label>مسؤول في لجنة إيه؟ (دوس على واحدة أو أكتر)</label><div class="row" id="bcs">${COM4.map(c=>`<button type="button" class="g chip bcm ${b&&bCom(b).includes(c)?"on":""}" data-c="${c}" onclick="this.classList.toggle('on')">${c}</button>`).join("")}<button type="button" class="g chip" onclick="document.querySelectorAll('#bcs .bcm').forEach(x=>x.classList.add('on'))">كل اللجان</button><button type="button" class="g chip" onclick="document.querySelectorAll('#bcs .bcm').forEach(x=>x.classList.remove('on'))">مسح</button></div>
    <label>يقيّم تقييمات لجان إيه؟</label>${evChipsHtml(b?evCom(b):[],"bevcs")}
    <label>حساب المسؤول (اختياري)</label><select id="bm"><option value="">بدون حساب (عرض فقط في صفحة المسؤولين)</option>${[...D.members].sort((x,y)=>nm2(x.name).localeCompare(nm2(y.name),"ar")).map(x=>`<option value="${x.id}" ${b?.member_id===x.id?"selected":""}>${esc(nm2(x.name))} · ${esc(x.committee)}</option>`).join("")}</select>
    <p class="mu" style="font-size:12px;margin:4px 0 0">لو اخترت حساب: صاحبه هيشوف تقييمات اللجان المختارة كلها أول بأول حتى قبل الإعلان (عرض فقط).</p>
    <label>الصورة</label><input type="file" accept="image/*" onchange="bPick(this)">${b?.photo_url?'<p class="mu">سيب الصورة فاضية للإبقاء على الحالية.</p>':""}
    <p class="err" id="mm"></p><div class="row" style="margin-top:12px"><button onclick="saveBoard('${b?.id||""}')">حفظ</button><button class="g" onclick="closeM(true)">إلغاء</button></div></div></div>`}
  if(t.t==="mem"){
    const fl=D.follows.filter(f=>f.manager_id===m?.id).map(f=>f.member_id);
    return`<div class="ov"><div class="card"><b>${m?"تعديل عضو":"إضافة عضو"}</b> <span class="mu" id="ds"></span>
    <label>الإيميل (هيسجل بيه)</label><input id="me" type="email" dir="ltr" value="${esc(m?.email)}"><label>الاسم</label><input id="mn" value="${esc(m?.name)}">${isAdm()?`<label>تاريخ الميلاد (اختياري)</label><input id="mbd" type="date" value="${esc((D.bdays||{})[m?.id]||"")}">`:""}<label>المنصب</label><select id="mr" onchange="togRole()">${roleOpts(m?.role).map(r=>`<option ${r===roleSel(m?.role)?"selected":""}>${esc(r)}</option>`).join("")}</select>
    <label>اللجنة</label><select id="mc" onchange="togFl()">${comOpts(m?.committee).map(c=>`<option ${c===(m?.committee||"PR")?"selected":""}>${esc(c)}</option>`).join("")}</select>
    ${(()=>{const be=m?D.board.find(b=>b.member_id===m.id):null;return`<div id="bdw" style="display:${roleSel(m?.role)==="Board"?"block":"none"}"><label>مسؤول في لجنة إيه؟ (دوس على واحدة أو أكتر)</label>${chipsHtml(be?bCom(be):[],"mbcs")}<label>المنصب في البورد</label><select id="mbp">${(()=>{const P=["Head","Vice Head","Leader","Advisor"],cur=be?.position||"";const L=cur&&!P.includes(cur)?[cur,...P]:P;return L.map(p=>`<option value="${esc(p)}" ${p===cur?"selected":""}>${esc(p)}</option>`).join("")})()}</select><button type="button" class="g chip" style="margin-top:6px" onclick="document.querySelectorAll('#mbcs .bcm').forEach(x=>x.classList.add('on'))">كل اللجان (مسؤول فيها)</button><label>يقيّم تقييمات لجان إيه؟ (مستقل عن المسؤولية)</label>${evChipsHtml(be?evCom(be):[],"mbevcs")}<button type="button" class="g chip" style="margin-top:6px" onclick="document.querySelectorAll('#mbevcs .evc').forEach(x=>x.classList.add('on'))">كل اللجان (تقييم)</button><p class="mu" style="font-size:12px;margin:6px 0 0">الهيد والفايس هيد بيكتبوا ويشيلوا الإنذارات في اللجان دي. الليدر بيعدّل التقييمات بس.</p></div>`})()}
    <div id="flw" style="display:${(m?.committee||"PR")==="HR"?"block":"none"}"><label>الأعضاء اللي هيضيفهم ويعدّل تقييمهم (هو بس يشوفهم)</label><input placeholder="بحث بالاسم..." oninput="filterFl(this.value)">
    ${flListHtml(m?.id,fl)}</div>
    ${m?`<div class="card" style="margin:14px 0 0;padding:12px"><b>👤 الصورة والحساب</b>
      <div class="row" style="margin-top:8px">${avatar(m)}<label class="btn g" style="margin:0;color:var(--tx)">📷 ${m.avatar_url?"تغيير":"رفع"} صورة<input type="file" hidden accept="image/*" onchange="adminAvatar('${m.id}',this.files[0]);this.value=''"></label></div>
      ${m.user_id?`<label>كلمة سر جديدة (٦ حروف على الأقل)</label><div class="row" style="flex-wrap:nowrap"><input id="npw" type="text" dir="ltr" autocomplete="off" placeholder="كلمة السر الجديدة"><button type="button" onclick="adminPw('${m.id}')">تغيير</button></div>
      <div class="row" style="margin-top:8px"><button class="g" type="button" onclick="adminReset('${m.id}')">📧 رابط استعادة بالإيميل</button><button class="g" type="button" onclick="S.modal={t:'view',id:'${m.id}'};render()">👁 عرض حسابه</button></div>`:`<p class="mu" style="margin:8px 0 0">العضو لسه ماسجّلش حساب، فمفيش كلمة سر.</p>`}</div>`:""}
    <p class="err" id="mm"></p><div class="row" style="margin-top:12px"><button onclick="saveMem('${m?.id||""}')">حفظ</button><button class="g" onclick="closeM(true)">إلغاء</button>${m&&m.id!==me?.id?`<button class="d" onclick="delMem('${m.id}')">حذف</button>`:""}</div></div></div>`;}
  if(!m)return"";
  if(t.t==="view")return`<div class="ov" onclick="if(event.target===this)closeM()"><div class="card">${memberView(m,false)}<button class="g" onclick="closeM()">إغلاق</button></div></div>`;
  if(t.t==="hist"){const ms=months(m).sort().reverse(),mx=maxS(m.committee);
    return`<div class="ov"><div class="card"><b>سجل تقييمات: ${esc(nm(m.name))}</b>${ms.map(k=>{const sc=mscore(m.rec[k],m.committee),g=grade(sc);return`<div class="lb" style="flex-wrap:wrap"><span style="flex:1"><b>${ml(k)}</b> <span class="mu">${sc} / ${mx}</span> ${g?`<span class="pill up">${g}</span>`:""} ${D.ann.includes(k)?'<span class="pill up">معلن</span>':'<span class="pill st">غير معلن</span>'}</span>${isAdm()?`<button class="g" onclick="S.modal={t:'rec',id:'${m.id}',mo:'${k}'};render()">تعديل</button><button class="g" onclick="editTotal('${m.id}','${k}')">الإجمالي</button><button class="g" onclick="delRec('${m.id}','${k}')">×</button>`:""}</div>`}).join("")||'<p class="mu">لا توجد تقييمات.</p>'}${isAdm()?histLogHtml(m):""}<div class="row" style="margin-top:12px"><button class="g" onclick="closeM()">إغلاق</button></div></div></div>`;}
  if(t.t==="warn"){const L=D.warn.filter(x=>x.member_id===m.id).sort((a,b)=>b.d.localeCompare(a.d));
    return`<div class="ov"><div class="card"><b>إنذارات: ${esc(nm(m.name))}</b> <span class="pill dn">${L.length}</span>${L.map(x=>`<div class="lb"><span class="mu">${esc(x.d)}</span><span style="flex:1">${esc(x.reason||"—")}</span><button class="g" onclick="delWarn('${x.id}')">×</button></div>`).join("")}
    <label>تاريخ الإنذار</label><input id="wd" type="date" value="${today()}"><label>السبب</label><input id="wr"><p class="err" id="mm"></p>
    <div class="row" style="margin-top:12px"><button class="d" onclick="addWarn('${m.id}')">إضافة إنذار</button><button class="g" onclick="closeM()">إغلاق</button></div></div></div>`;}
  const now=curMonth();
  return`<div class="ov"><div class="card"><b>تقييم شهر: ${esc(nm(m.name))}</b> <span class="mu" id="ds"></span><label>الشهر</label><input id="rm" type="month" value="${t.mo||now}" onchange="fillRec('${m.id}')">
  ${recLim()?`<p class="mu" style="font-size:12px;margin:8px 0 0">النزولات والتاسكات والسيشنات وباقي البنود بتتسجل تلقائي من الأحداث (يدوي أو QR). هنا بس التفاعل والتدرج والبونص.</p>`:""}
  <div ${recLim()?'style="display:none"':""}>${ks(m.committee).map(([id,l])=>`<label>${l} (المنجز / المطلوب)</label><div class="row"><input id="${id}a" type="number" min="0" placeholder="منجز"><input id="${id}b" type="number" min="0" placeholder="مطلوب"></div><div id="lg_${id}"></div><button type="button" class="g" style="margin-top:6px" onclick="addLog('${id}')">+ إضافة تاريخ</button><div id="ex_${id}"></div><button type="button" class="g" style="margin-top:6px" onclick="addEx('${id}')">+ إضافة اعتذار</button>`).join("")}</div>
  ${xs(m.committee).map(([k,l])=>`<div ${k==="tec"&&!recTec(m)?'style="display:none"':""}><label>${l} (من ${cfg(m.committee).x[k]})</label><input id="${k}" type="number" min="0" max="${cfg(m.committee).x[k]}" step="0.5"></div>`).join("")}
  <div ${recLim()?'style="display:none"':""}><label>درجة إجمالية يدوية من 0 إلى ${maxS(m.committee)} (اختياري، لو كتبتها بتحل محل الحساب التلقائي)</label><input id="rmn" type="number" min="0" max="${maxS(m.committee)}" placeholder="سيبها فاضية للحساب التلقائي"></div>
  <p class="err" id="mm"></p><div class="row" style="margin-top:12px"><button onclick="saveRec('${m.id}')">حفظ التقييم</button><button class="g" onclick="closeM(true)">إلغاء</button></div></div></div>`;
}
function tecView(){
  const mo=S.tecMo||curMonth(),mx=cfg("SM").x.tec,L=D.members.filter(m=>m.committee==="SM").sort((a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar"));
  return`<div class="card"><b>TEC · أعضاء السوشيال</b><p class="mu" style="margin:4px 0 8px;font-size:13px">اكتب درجة TEC لكل عضو (من ${mx}) واضغط حفظ. الدرجة بتتضاف لتقييم الشهر من غير ما تعدّل أي بند تاني.</p>
  <label>الشهر</label><input type="month" value="${esc(mo)}" onchange="S.tecMo=this.value;render()">
  <div style="margin-top:8px">${L.map(m=>{const v=((m.rec||{})[mo]||{}).tec;return`<div class="lb" style="gap:8px;align-items:center">${avatar(m)}<span style="flex:1;min-width:0"><b>${esc(nm2(m.name))}</b></span><input class="tci" type="number" min="0" max="${mx}" step="0.5" data-m="${m.id}" data-o="${v==null?"":esc(v)}" value="${v==null?"":esc(v)}" style="width:84px" placeholder="—"></div>`}).join("")||'<p class="mu">مفيش أعضاء في SM.</p>'}</div>
  <p class="err" id="tcm"></p><div class="row" style="margin-top:10px"><button onclick="tecSave()">حفظ</button></div></div>`}
async function tecSave(){
  const mo=S.tecMo||curMonth(),mx=cfg("SM").x.tec,msg=$("#tcm"),els=[...document.querySelectorAll(".tci")].filter(e=>e.value.trim()!==e.dataset.o);
  if(!els.length){msg.textContent="مفيش تغيير للحفظ";return}
  for(const e of els){const t=e.value.trim();if(t==="")continue;const v=+t;if(isNaN(v)||v<0||v>mx){msg.textContent="الدرجة لازم تكون من 0 لـ "+mx;return}}
  let n=0;
  for(const e of els){const r=await sb.rpc("set_tec",{p_member:e.dataset.m,p_month:mo,p_value:e.value.trim()===""?null:+e.value});if(r.error){msg.textContent=r.error.message+(n?" (اتحفظ "+n+" قبلها)":"");if(n){await reload(["records"],"TEC");render()}return}n++}
  await reload(["records"],"TEC لـ "+n+" عضو");render();toast("اتحفظ TEC لـ "+n+" عضو ✓","ok")}
function togFl(){const w=document.getElementById("flw"),c=$("#mc");if(w&&c)w.style.display=c.value==="HR"?"block":"none"}
function filterFl(q){q=impNorm(q);document.querySelectorAll(".fli").forEach(e=>e.style.display=(!q||e.dataset.n.includes(q))?"flex":"none");document.querySelectorAll(".flg").forEach(g=>{g.style.display=[...g.querySelectorAll(".fli")].some(e=>e.style.display!=="none")?"block":"none"})}
function flListHtml(mid,sel){
  sel=sel||[];const by={};
  D.members.filter(x=>x.id!==mid).forEach(x=>{const c=x.committee||"—";(by[c]=by[c]||[]).push(x)});
  const keys=[...COM4.filter(c=>by[c]),...Object.keys(by).filter(c=>!COM4.includes(c)).sort()];
  const cmp=(a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar"),tot=keys.reduce((a,c)=>a+by[c].length,0);
  return`<div id="flc" class="mu" style="font-size:13px;margin:6px 0 4px">${flCountTxt(sel.filter(i=>D.members.some(x=>x.id===i&&x.id!==mid)).length,tot)}</div>
  <div style="max-height:340px;overflow:auto;border:1px solid var(--bd);border-radius:12px;padding:2px 10px" onchange="flCount()">${keys.map(c=>{const L=by[c].slice().sort(cmp);
    return`<div class="flg" style="margin:8px 0"><div class="row" style="justify-content:space-between;align-items:center;border-bottom:1px solid var(--bd);padding-bottom:4px"><b>${esc(c)} <span class="mu flgn">${L.filter(x=>sel.includes(x.id)).length}/${L.length}</span></b><span><button type="button" class="g chip" onclick="flGrp(this,1)">تحديد الكل</button> <button type="button" class="g chip" onclick="flGrp(this,0)">مسح</button></span></div>
    ${L.map(x=>`<label class="fli" data-n="${esc(impNorm(x.name)+" "+impNorm(x.committee))}" style="display:flex;gap:6px;align-items:center;margin:3px 0;color:var(--tx)"><input type="checkbox" class="fl" value="${x.id}" style="width:auto" ${sel.includes(x.id)?"checked":""}>${esc(nm2(x.name))}</label>`).join("")}</div>`}).join("")}</div>`}
const flCountTxt=(n,t)=>`اتحدد <b>${n}</b> من ${t} عضو`;
function flCount(){
  const all=document.querySelectorAll(".fl"),n=[...all].filter(x=>x.checked).length,c=document.getElementById("flc");
  if(c)c.innerHTML=flCountTxt(n,all.length);
  document.querySelectorAll(".flg").forEach(g=>{const a=g.querySelectorAll(".fl"),s=g.querySelector(".flgn");if(s)s.textContent=[...a].filter(x=>x.checked).length+"/"+a.length})}
function flGrp(btn,v){const g=btn.closest(".flg");if(!g)return;g.querySelectorAll(".fli").forEach(e=>{if(e.style.display!=="none"){const i=e.querySelector("input");if(i)i.checked=!!v}});flCount();try{draftSave()}catch(e){}}
/* ---------- استيراد المتابعة (HR ← أعضاء) من شيت ---------- */
const flSplit=c=>String(c==null?"":c).split(/[\n\r,،؛;|\/]+/).map(x=>x.replace(/^\s*(?:[\d\u0660-\u0669]+\s*[-.)\u060C:]|[•▪●*-])\s*/,"").trim()).filter(Boolean);
const flKey=s=>String(s==null?"":s).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00a0]/g," ").replace(/[()\[\]{}"'`.]+/g," ").trim();
const flX=s=>impNorm(flKey(s)).replace(/y/g,"i").replace(/(.)\1+/g,"$1");
const flTwo=s=>flKey(s).split(/\s+/).slice(0,2).map(flX).join("");
function flLev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function flFind(n){
  const q=flX(n);if(!q)return[];const P=D.members;
  let h=P.filter(x=>flX(x.name)===q);if(h.length)return h;
  const nw=flKey(n).split(/\s+/).length;
  h=P.filter(x=>{const k=flX(x.name),w=flKey(x.name).split(/\s+/).length;return Math.min(nw,w)>=2&&(k.startsWith(q)||q.startsWith(k))});if(h.length)return h;
  const k2=flTwo(n);if(nw>=2&&k2)h=P.filter(x=>flTwo(x.name)===k2);
  return h}
function flFuzzy(n){const k=flTwo(n);if(k.length<5)return[];const t=Math.max(1,Math.floor(k.length*.2));
  return D.members.map(x=>({x,d:flLev(k,flTwo(x.name))})).filter(o=>o.d<=t).sort((a,b)=>a.d-b.d).slice(0,5).map(o=>o.x)}
function flBuild(rows){
  const pairs=[],bad=[],amb=[],seen=new Set(),cell=(r,i)=>String(r[i]==null?"":r[i]).trim();let hrTxt="",start=0;
  if(rows.length){const r=rows[0];if(![cell(r,0),...flSplit(cell(r,1))].some(n=>n&&flFind(n).length))start=1}
  let hr=null,hrErr="";
  rows.slice(start).forEach((r,i)=>{
    const line=i+start+1,a=cell(r,0),b=cell(r,1),c=cell(r,2);
    if(a){hrTxt=a;hr=null;hrErr="";const h=flFind(a);
      if(!h.length)hrErr="الـ HR مش موجود في الأعضاء";
      else{const hh=h.filter(x=>x.committee==="HR");if(!hh.length)hrErr="مش في لجنة HR (لجنته "+h[0].committee+")";else if(hh.length>1)hrErr="أكتر من HR بنفس الاسم، اكتب الاسم أكمل";else hr=hh[0]}}
    if(!b)return;
    const names=flSplit(b),coms=flSplit(c);
    names.forEach((n,k)=>{
      const com=coms.length===names.length?coms[k]:coms.length===1?coms[0]:"",tag=`سطر ${line}: ${n}`;
      if(!hrTxt){bad.push(tag+" ← مفيش اسم HR فوقه");return}
      if(!hr){bad.push(tag+" ← "+hrTxt+": "+hrErr);return}
      let h=flFind(n);
      if(!h.length){let c=flFuzzy(n);if(com){const f=c.filter(x=>impNorm(x.committee)===impNorm(com));if(f.length)c=f}
        if(c.length){amb.push({line,n,hr:hr.id,hrName:hr.name,cands:c.map(x=>x.id),pick:"",fuzzy:1});return}
        bad.push(tag+" ← مش موجود في الأعضاء");return}
      if(com){const f=h.filter(x=>impNorm(x.committee)===impNorm(com));if(!f.length){bad.push(tag+" ← موجود في لجنة "+h[0].committee+" مش "+com);return}h=f}
      if(h.length>1){amb.push({line,n,hr:hr.id,hrName:hr.name,cands:h.map(x=>x.id),pick:""});return}
      const m=h[0];if(m.id===hr.id){bad.push(tag+" ← نفس الـ HR");return}
      const key=hr.id+"|"+m.id;if(seen.has(key))return;seen.add(key);
      pairs.push({hr:hr.id,hrName:hr.name,mem:m.id,memName:m.name,com:m.committee,line})})});
  return{pairs,bad,amb}}
async function flImpFile(file){
  if(!file)return;
  try{
    const sheets=/\.xlsx$/i.test(file.name)?await xlsxSheets(await file.arrayBuffer()):[{rows:csvParse(await file.text())}];
    const res=sheets.map(s=>flBuild(s.rows||[])),pairs=[],bad=[],amb=[],seen=new Set();
    res.forEach(r=>{r.pairs.forEach(p=>{const k=p.hr+"|"+p.mem;if(!seen.has(k)){seen.add(k);pairs.push(p)}});bad.push(...r.bad);amb.push(...r.amb)});
    S.flImp={pairs,bad,amb,mode:(S.flImp&&S.flImp.mode)||"add"};render();
  }catch(e){alert("مقدرتش أقرا الملف")}
}
function flAll(I){
  const out=I.pairs.slice(),seen=new Set(out.map(p=>p.hr+"|"+p.mem));
  (I.amb||[]).forEach(a=>{if(!a.pick)return;const m=D.members.find(x=>x.id===a.pick);if(!m||m.id===a.hr)return;const k=a.hr+"|"+m.id;if(seen.has(k))return;seen.add(k);out.push({hr:a.hr,hrName:a.hrName,mem:m.id,memName:m.name,com:m.committee,line:a.line})});
  return out}
function flPick(i,v){const a=S.flImp&&S.flImp.amb&&S.flImp.amb[i];if(!a)return;a.pick=v;render()}
function flTemplate(){csvDl([["اسم الـ HR","الأعضاء اللي بيتابعهم (كل اسم في سطر أو بينهم فاصلة)","لجان الأعضاء (اختياري، بنفس ترتيب الأسماء)"],["أحمد محمد","سارة علي, منى حسن, كريم يوسف","PR, SM, OR"],["نور خالد","هدى سامي","PR"],["","محمود عادل","SM"]],"follows-template.csv")}
async function flImpGo(){
  const I=S.flImp,ALL=I?flAll(I):[];if(!I||I.busy||!ALL.length)return;
  I.busy=true;I.err="";render();
  try{
    const by=new Map();ALL.forEach(p=>{if(!by.has(p.hr))by.set(p.hr,[]);by.get(p.hr).push(p.mem)});
    let added=0,removed=0;
    for(const[hr,mems]of by){
      const cur=D.follows.filter(f=>f.manager_id===hr).map(f=>f.member_id);
      if(I.mode==="replace"){const rm=cur.filter(x=>!mems.includes(x));if(rm.length){const d=await sb.from("follows").delete().eq("manager_id",hr).in("member_id",rm);if(d.error)throw d.error;removed+=rm.length}}
      const add=mems.filter(x=>!cur.includes(x));
      for(let i=0;i<add.length;i+=100){const r=await sb.from("follows").insert(add.slice(i,i+100).map(m=>({manager_id:hr,member_id:m})));if(r.error)throw r.error}
      added+=add.length}
    await reload(["follows"],"استيراد متابعة");S.flImp=Object.assign({},I,{busy:false,done:{added,removed,hrs:by.size}});render();toast("اتحفظت المتابعة ✓","ok")
  }catch(e){I.busy=false;I.err=e.message||String(e);render()}
}
function flImpHtml(){
  const I=S.flImp||{pairs:[],bad:[],amb:[],mode:"add"},by=new Map(),ALL=flAll(I),open=(I.amb||[]).filter(a=>!a.pick).length;
  ALL.forEach(p=>{if(!by.has(p.hr))by.set(p.hr,{name:p.hrName,L:[]});by.get(p.hr).L.push(p)});
  const cur=h=>new Set(D.follows.filter(f=>f.manager_id===h).map(f=>f.member_id)),dn=I.done;
  const cards=[...by.entries()].sort((a,b)=>nm2(a[1].name).localeCompare(nm2(b[1].name),"ar")).map(([h,g])=>{
    const c=cur(h),ids=new Set(g.L.map(p=>p.mem)),nw=g.L.filter(p=>!c.has(p.mem)).length,ex=g.L.length-nw,gone=I.mode==="replace"?[...c].filter(x=>!ids.has(x)).length:0;
    return`<div class="lb" style="align-items:flex-start;padding:8px 10px"><div style="flex:1;min-width:0"><b>${esc(nm2(g.name))}</b> <span class="mu">HR · ${g.L.length} عضو</span> <span class="pill up" style="font-size:11px">جديد ${nw}</span>${ex?` <span class="pill st" style="font-size:11px">موجود ${ex}</span>`:""}${gone?` <span class="pill dn" style="font-size:11px">هيتشال ${gone}</span>`:""}
    <div class="mu" style="font-size:12px;margin-top:3px">${g.L.slice().sort((a,b)=>nm2(a.memName).localeCompare(nm2(b.memName),"ar")).map(p=>esc(nm2(p.memName))+" ("+esc(p.com)+")").join("، ")}</div></div></div>`}).join("");
  return`<div class="ov"><div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:17px">🔗 استيراد المتابعة من شيت</b><button class="g ico" onclick="S.modal=null;S.flImp=null;render()">✕</button></div>
  <p class="mu" style="margin:6px 0;font-size:13px">ملف Excel (xlsx) أو CSV بـ 3 أعمدة: <b>اسم الـ HR</b> | <b>الأعضاء اللي بيتابعهم</b> (كل اسم في سطر داخل الخانة أو بينهم فاصلة، أو اسم في كل صف وسيب خانة الـ HR فاضية تحت أول واحد) | <b>اللجان</b> (اختياري، بنفس ترتيب الأسماء، أو لجنة واحدة للكل). اللجنة بتساعد لو في اسمين متشابهين. الصف الأول لو عناوين بيتجاهل تلقائي.</p>
  <div class="row"><label class="btn" style="margin:0;color:#fff">📁 اختيار الملف<input type="file" hidden accept=".xlsx,.csv,.txt,text/csv" onchange="const i=this;Promise.resolve(flImpFile(i.files[0])).finally(()=>{i.value=''})"></label><button class="g" onclick="flTemplate()">⬇ نموذج جاهز</button></div>
  ${I.err?`<p class="err">${esc(I.err)}</p>`:""}
  ${dn?`<div class="card" style="margin:10px 0;padding:12px"><b>✓ تم</b><div class="mu">اتضاف ${dn.added} متابعة لـ ${dn.hrs} HR${dn.removed?` · اتشال ${dn.removed}`:""}</div></div>`:""}
  ${ALL.length||I.bad.length||(I.amb||[]).length?`<div class="row" style="margin:10px 0"><span class="pill up">${by.size} HR</span><span class="pill up">${ALL.length} متابعة جاهزة</span>${open?`<span class="pill st">محتاج اختيار ${open}</span>`:""}${I.bad.length?`<span class="pill dn">فيه مشكلة ${I.bad.length}</span>`:""}</div>
  <label style="margin:0 0 6px">طريقة الحفظ</label><select onchange="S.flImp.mode=this.value;render()"><option value="add" ${I.mode==="add"?"selected":""}>إضافة فوق المتابعات الحالية (آمن)</option><option value="replace" ${I.mode==="replace"?"selected":""}>استبدال متابعات كل HR في الملف بالموجود فيه</option></select>
  <div style="max-height:34vh;overflow:auto;border:1px solid var(--bd);border-radius:12px;margin-top:10px">${cards||'<p class="mu" style="padding:10px;margin:0">مفيش متابعات صالحة لحد دلوقتي.</p>'}</div>
  ${(I.amb||[]).length?`<div style="margin-top:10px;max-height:28vh;overflow:auto;border:1px solid var(--warn);border-radius:12px;padding:8px 10px"><b style="font-size:13px">أسماء متشابهة، اختار العضو الصح (اللي مش هتختاره مش هيتحفظ):</b>${I.amb.map((a,i)=>`<div style="margin-top:8px"><div style="font-size:13px">سطر ${a.line}: <b>${esc(a.n)}</b> <span class="mu">← HR: ${esc(nm2(a.hrName))}</span>${a.fuzzy?` <span class="pill st" style="font-size:10px">أقرب أسماء</span>`:""}</div><select onchange="flPick(${i},this.value)"><option value="">— اختار —</option>${a.cands.map(id=>{const x=D.members.find(z=>z.id===id)||{};return`<option value="${id}" ${a.pick===id?"selected":""}>${esc(nm(x.name))} · ${esc(x.committee||"")}${x.email?" · "+esc(x.email):""}</option>`}).join("")}</select></div>`).join("")}</div>`:""}
  ${I.bad.length?`<div style="margin-top:10px;max-height:20vh;overflow:auto;background:rgba(248,113,113,.1);border-radius:12px;padding:8px 10px"><b style="font-size:13px;color:var(--bad)">مش هيتحفظوا:</b>${I.bad.slice(0,100).map(x=>`<div style="color:var(--bad);font-size:12px;margin-top:3px">❌ ${esc(x)}</div>`).join("")}${I.bad.length>100?`<div class="mu" style="font-size:12px">وكمان ${I.bad.length-100}…</div>`:""}</div>`:""}`:""}
  <div class="row" style="margin-top:12px"><button ${ALL.length&&!I.busy?"":"disabled"} onclick="flImpGo()">${I.busy?"جاري الحفظ…":`حفظ ${ALL.length} متابعة`}</button><button class="g" onclick="S.modal=null;S.flImp=null;render()">${dn?"إغلاق":"إلغاء"}</button></div></div></div>`}
async function saveMem(id){
  const v=s=>$(s).value.trim(),row={email:v("#me").toLowerCase(),name:v("#mn"),role:v("#mr")||"Member",committee:v("#mc")},isB=row.role==="Board",bcs=chipsVal("mbcs");
  if(!row.email||!row.name||!row.committee){$("#mm").textContent="الإيميل والاسم واللجنة مطلوبين";return}
  if(isB&&!bcs.length){$("#mm").textContent="اختار هو مسؤول في لجنة إيه (واحدة على الأقل)";return}
  let mid=id;
  if(id){const r=await sb.from("members").update(row).eq("id",id);if(r.error){$("#mm").textContent=r.error.message;return}}
  else{const r=await sb.from("members").insert(row).select("id").single();if(r.error){$("#mm").textContent=r.error.message;return}mid=r.data.id}
  if(isAdm()){const bdv=(document.getElementById("mbd")||{}).value;if(bdv){const br=await sb.from("member_birthdays").upsert({member_id:mid,birth_date:bdv},{onConflict:"member_id"});if(br.error){$("#mm").textContent=br.error.message;return}}else{await sb.from("member_birthdays").delete().eq("member_id",mid)}}
   const picks=row.committee==="HR"?[...document.querySelectorAll(".fl:checked")].map(x=>x.value):[];
  const d=await sb.from("follows").delete().eq("manager_id",mid);if(d.error){$("#mm").textContent=d.error.message;return}
  if(picks.length){const f=await sb.from("follows").insert(picks.map(p=>({manager_id:mid,member_id:p})));if(f.error){$("#mm").textContent=f.error.message;return}}
  const be=await syncBoard(mid,row.name,isB,bcs,v("#mbp"),evVal("mbevcs"));if(be){$("#mm").textContent="اتحفظ العضو لكن البورد ما اتحفظش: "+be.message;await load();return}
  try{localStorage.removeItem("tm-draft:mem:"+(id||"new"))}catch(e){}
  S.modal=null;await reload(["members","follows","board"],(id?"تعديل عضو: ":"إضافة عضو: ")+nm2(row.name));render();
}
async function saveBoard(id){
  const v=s=>$(s).value.trim(),cs=[...document.querySelectorAll("#bcs .bcm.on")].map(x=>x.dataset.c),row={name:v("#bn"),position:v("#bp"),committees:cs,committee:cs.length===1?cs[0]:null,member_id:v("#bm")||null,eval_committees:evVal("bevcs"),can_evaluate:evVal("bevcs").length>0};
  if(!row.name||!row.position){$("#mm").textContent="الاسم والمنصب مطلوبين";return}
  if(row.member_id&&!cs.length){$("#mm").textContent="اختار لجنة واحدة على الأقل لحساب المسؤول";return}
  try{
    if(bFile){const base=id||crypto.randomUUID(),blob=await resizeImg(bFile,4096,.97),path=base+".jpg";
      const up=await upXhr("board",path,blob,true,"image/jpeg");if(up.error)throw up.error;
      try{await upXhr("board",base+"_t.jpg",await resizeImg(bFile,640,.9),true,"image/jpeg")}catch(e){}
      row.photo_url=sb.storage.from("board").getPublicUrl(path).data.publicUrl+"?v="+Date.now()}
    const r=id?await sb.from("board").update(row).eq("id",id):await sb.from("board").insert(row);if(r.error)throw r.error;
  }catch(e){$("#mm").textContent=e.message||String(e);return}
  bFile=null;S.modal=null;await reload(["board","members"],"تعديل بورد: "+row.name);render();
}
async function delBoard(id){if(!confirm("حذف من البورد؟"))return;const r=await sb.from("board").delete().eq("id",id);if(r.error)return alert(r.error.message);await reload(["board"],"حذف من البورد");render()}
async function editTotal(id,k){
  const m=D.members.find(x=>x.id===id),r={...m.rec[k]},mx=maxS(m.committee);
  const v=prompt(`الدرجة الإجمالية لشهر ${ml(k)} (من ${mx}).\nسيبها فاضية للرجوع للحساب التلقائي.`,r.man!=null?r.man:mscore(r,m.committee));
  if(v===null)return;
  if(v.trim()==="")delete r.man;else r.man=Math.max(0,Math.min(mx,+v||0));
  const x=await sb.from("records").upsert({member_id:id,month:k,data:r},{onConflict:"member_id,month"});if(x.error)return alert(x.error.message);
  await reload(["records"],"تعديل درجة إجمالية");render();
}
async function delComMonth(ci){
  const c=comms()[ci],sel=document.getElementById("dcm_"+ci),k=sel&&sel.value;
  if(!c||!k)return alert("اختار الشهر الأول");
  const ms=D.members.filter(m=>m.committee===c&&m.rec&&m.rec[k]!==undefined);
  if(!ms.length)return alert("مفيش تقييمات للجنة دي في الشهر ده");
  if(!confirm("هتحذف تقييم "+ml(k)+" لـ "+ms.length+" عضو في لجنة "+c+(D.ann.includes(k)?"\n⚠ الشهر ده معلن للأعضاء":"")+"\nهيروح سلة المحذوفات وتقدر تستعيده."))return;
  const g=await sb.from("records").select("*").eq("month",k).in("member_id",ms.map(m=>m.id));if(g.error)return alert(g.error.message);
  const rows=g.data||[];if(!rows.length)return alert("مفيش تقييمات للجنة دي في الشهر ده");
  try{await trashPut("record","تقييم لجنة "+c+" — "+ml(k)+" ("+rows.length+" عضو)",{records:rows})}catch(e){return alert(e.message)}
  const x=await sb.from("records").delete().eq("month",k).in("member_id",rows.map(r=>r.member_id));
  if(x.error)return alert(x.error.message);
  await tombSet(rows.map(r=>[r.member_id,k]),true);await reload(["records"]);render();toast("اتنقل لسلة المحذوفات: "+rows.length+" تقييم ✓","ok")}
async function delRec(id,k){
  if(!confirm("حذف تقييم الشهر ده؟ هيروح سلة المحذوفات وتقدر تستعيده."))return;
  const g=await sb.from("records").select("*").eq("member_id",id).eq("month",k);if(g.error)return alert(g.error.message);
  const rows=g.data||[],m=D.members.find(x=>x.id===id);
  if(rows.length){try{await trashPut("record","تقييم "+(m?nm(m.name):"")+" — "+ml(k),{records:rows})}catch(e){return alert(e.message)}}
  const x=await sb.from("records").delete().eq("member_id",id).eq("month",k);if(x.error)return alert(x.error.message);
  await tombSet([[id,k]],true);await reload(["records"]);render();toast("اتنقل لسلة المحذوفات ✓","ok")}

/* ---------- الحفظ التلقائي للمسودات ---------- */
function clearDraft(id,mo){try{localStorage.removeItem(dk(id,mo))}catch(e){}}
function closeM(discard){S.hlog=null;albPickReset();
  if(discard&&S.modal){
    if(S.modal.t==="rec")clearDraft(S.modal.id,S.modal.mo||($("#rm")&&$("#rm").value));
    if(S.modal.t==="mem"){try{localStorage.removeItem("tm-draft:mem:"+(S.modal.id||"new"))}catch(e){}}
  }
  S.modal=null;try{localStorage.removeItem("tm-open-modal")}catch(e){}render();
}
function draftCollect(){
  const g=i=>document.getElementById(i),v=i=>g(i)?g(i).value:"",m=D.members.find(x=>x.id===S.modal.id),o={f:{},log:{},exc:{}};
  ks(m.committee).forEach(([i])=>{o.f[i+"a"]=v(i+"a");o.f[i+"b"]=v(i+"b");
    o.log[i]=[...g("lg_"+i).children].map(e=>({d:e.querySelector(".ld").value,n:e.querySelector(".ln").value,q:e.querySelector(".lq")?e.querySelector(".lq").value:"",l:e.querySelector(".ll")?e.querySelector(".ll").checked:false}));
    o.exc[i]=[...g("ex_"+i).children].map(e=>({d:e.querySelector(".ed").value,n:e.querySelector(".en").value,a:e.querySelector(".ea").value==="1"}))});
  xs(m.committee).forEach(([k])=>o.f[k]=v(k));o.f.rmn=v("rmn");return o;
}
function applyDraft(id){
  let raw=null;try{raw=localStorage.getItem(dk(id,S.modal.mo))}catch(e){}
  if(!raw)return;
  try{const o=JSON.parse(raw).data,m=D.members.find(x=>x.id===id);
    ks(m.committee).forEach(([i])=>{$("#lg_"+i).innerHTML="";$("#ex_"+i).innerHTML="";(o.log[i]||[]).forEach(x=>addLog(i,x.d,x.n,x.q,x.l));(o.exc[i]||[]).forEach(x=>addEx(i,x.d,x.n,x.a))});
    Object.keys(o.f).forEach(k=>{const el=document.getElementById(k);if(el)el.value=o.f[k]});
    const ds=document.getElementById("ds");if(ds)ds.textContent="↺ تم استرجاع مسودتك";
  }catch(e){}
}
function memDraftCollect(){return{me:$("#me").value,mn:$("#mn").value,mr:$("#mr").value,mc:$("#mc").value,fl:[...document.querySelectorAll(".fl:checked")].map(x=>x.value),bc:chipsVal("mbcs"),bp:($("#mbp")||{}).value||""}}
function applyMemDraft(){
  let raw=null;try{raw=localStorage.getItem("tm-draft:mem:"+(S.modal.id||"new"))}catch(e){}
  if(!raw)return;
  try{const o=JSON.parse(raw).data;["me","mn","mr","mc"].forEach(k=>{if(o[k]!=null&&$("#"+k))$("#"+k).value=o[k]});document.querySelectorAll(".fl").forEach(x=>x.checked=o.fl.includes(x.value));flCount();document.querySelectorAll("#mbcs .bcm").forEach(x=>x.classList.toggle("on",(o.bc||[]).includes(x.dataset.c)));if($("#mbp")&&o.bp!=null)$("#mbp").value=o.bp;togFl();togRole();const ds=document.getElementById("ds");if(ds)ds.textContent="↺ تم استرجاع مسودتك"}catch(e){}
}
function draftSave(e){
  if(!S.modal||!me||(e&&e.target&&e.target.id==="rm"))return;
  clearTimeout(dT);
  dT=setTimeout(()=>{try{
    const ds=document.getElementById("ds");
    if(S.modal.t==="rec"&&document.getElementById("rm")){
      localStorage.setItem(dk(S.modal.id,S.modal.mo||$("#rm").value),JSON.stringify({data:draftCollect(),ts:Date.now()}));
      localStorage.setItem("tm-open-modal",JSON.stringify(S.modal));if(ds)ds.textContent="✓ تم الحفظ التلقائي";
    }else if(S.modal.t==="mem"&&document.getElementById("mn")){
      localStorage.setItem("tm-draft:mem:"+(S.modal.id||"new"),JSON.stringify({data:memDraftCollect(),ts:Date.now()}));
      localStorage.setItem("tm-open-modal",JSON.stringify(S.modal));if(ds)ds.textContent="✓ تم الحفظ التلقائي";
    }
  }catch(err){}},350);
}
/* ---------- الديزاينات المقترحة (توب كل شهر) ---------- */
const DT=["ورق وصحيفة","أزرق وذهبي","داكن وذهبي","أبيض نظيف","حلقة ذهبية","سبوت لايت","سداسي أزرق","نيون"];
let DS={};try{DS=JSON.parse(localStorage.getItem("tm-dsg")||"{}")}catch(e){}
const dSave=()=>{try{localStorage.setItem("tm-dsg",JSON.stringify(DS))}catch(e){}};
const canDesign=()=>!!(me&&(isAdm()||myBCom().includes("SM")||(roleSel(me.role)==="Board"&&me.committee==="SM")));
const dTab=()=>canDesign()&&!isAdm()?[["designs","🎨 الديزاينات"]]:[];
const phTab=()=>canDesign()&&!isAdm()?[["photos","🖼 الصور"],["albums","📸 صور الفعاليات"]]:[];
const DK=[1,2,4,5,6,7];let FR_ON=false;
const FRAME_SRC="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAACHAAAAhwCAYAAABPzFtpAAEAAElEQVR42uzdd5xU9b3/8dfnzMxWFhBYdqkLCCKKHSUSxGDBgtF4NSReE6M/FbFGY9fYoxh7VJSgXnNNvFGTXBNjiYoS0agoigVFinSRpcOydeacz++Pc7ZRVNQbJHk/H4997OzM6XP2O3983/P5mLsjIiIiIiIiIiIiIiIiIiIiIltPoEsgIiIiIiIiIiIiIiIiIiIisnUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIiIiIiIiIispUpwCEiIiIiIiIiIiIiIiIiIiKylSnAISIiIiIiIiIiIiIiIiIiIrKVKcAhIiIiIiIiIiIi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DJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOAAAAAAAAAAABkzAAQAAAAAAAAAwYAIOAAAAAAAAAIABE3AAAAAAAAAAAAyYgAMAAAAAAAAAYMAEHAAAAAAAAAAAAybgAAAAAAAAAAAYMAEHAAAAAAAAAMCACTgAAAAAAAAAAAZMwAEAAAAAAAAAMGACDgAAAAAAAACAARNwAAAAAAAAAAAMmIADAAAAAAAAAGDABBwAAAAAAAAAAAMm4AAAAAAAAAAAGDABBwAAAAAAAADAgAk4AAAAAAAAAAAGTMABAAAAAAAAADBgAg4AAAAAAAAAgAETcAAAAAAAAAAADJiAAwAAAAAAAABgwAQcAAAAAAAAAAADJuAAAAAAAAAAABgwAQcAAAAAAAAAwIAJOOD/s2vHAgAAAACD/K2Hsac4AgAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAAwEzgAAAAAAAAAACYCRwAAAAAAAAAADOBAwAAAAAAAABgJnAAAAAAAAAAAMwEDgAAAAAAAACAmcABAAAAAAAAADATOAAAAAAAAAAAZgIHAAAAAAAAAMBM4AAAAAAAAAAAmAkcAAAAAAAAAAAzgQMAAAAAAAAAYCZwAAAAAAAAAADMBA4AAAAAAAAAgJnAAQAAAAAAAAAwEzgAAAAAAAAAAGYCBwAAAAAAAADATOAAAAAAAAAAAJgJHAAAAAAAAAAAM4EDAAAAAAAAAGAmcAAAAAAAAAAAzAQOAAAAAAAAAICZwAEAAAAAAAAAMBM4AAAAAAAAAABmAgcAAAAAAAAQe38fJ9lZ1wn/n+tUV09Pz0wySWYyYQgkIMiDwSg3iHAj3rguyOqi3mqUe11WFFRWRVzXJ1jUVVEQ8SGIT4CoP3dRdNfV1WX1h3KrrC6QleVBMDxjkklCHicz09PdVXWu+4863V3d093TM5mkMvB+v16Vrqquc851rnNq0tXn098vAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAAAAAAAAAAUybAAQAAAAAAAAAwZQIcAAAAAAAAAABTJsABAAAAAAAAADBlAhwAAAAAAAAAAFMmwAEAAAAAAAAAMGUCHAAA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SZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zAxwSJIkSZIkSZIkSZIkLTMDHJIkSZIkSZIkSZIkScvMAIckSZIkSZIkSZIkSdIyM8AhSZIkSZIkSZIkSZK0zP5/lMhXaoHB+OsAAAAASUVORK5CYII=";
let D_LIST=[];const IMGC={};
let TPL=[],TPL_OK=false;
async function loadTpl(){try{const r=await sb.from("design_templates").select("*").order("created_at");TPL=r.error?[]:(r.data||[]);S.tplErr=r.error?r.error.message:null}catch(e){TPL=[];S.tplErr=String(e)}TPL_OK=true;try{await loadPA()}catch(e){D.pa={}}}
const tplList=()=>DT.map((n,i)=>({id:"b"+i,name:n})).concat(TPL.map(t=>({id:"c"+t.id,name:t.name+" ★",t})));
const tplById=id=>tplList().find(x=>x.id===id);
function dMonths(){return[...D.ann].sort().reverse().filter(mo=>D.members.some(m=>m.rec&&m.rec[mo]))}
function dTops(mo){const o={};COM4.forEach(c=>{const a=D.members.filter(m=>m.committee===c&&recAt(m,mo)).map(m=>({m,s:mscore(recAt(m,mo),c)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s),ms=[],rk=[];let r=0,prev=null;a.forEach(x=>{if(prev===null||x.s!==prev){r++;prev=x.s}if(r<=3){ms.push(x.m);rk.push(r)}});ms.ranks=rk;o[c]=ms});return o}
const dKey=x=>x.mo+"|"+x.c+"|"+x.r;
const dTplId=x=>{let v=DS[dKey(x)];if(v==null)v=DS[x.mo+"|*"];if(typeof v==="number")v="b"+v;if(v==null||!tplById(v))v="b0";return v};
function designsView(){
  const ms=dMonthsAll(),tl=tplList();
  const head=`<div class="card"><div class="row"><b style="flex:1">🎨 الديزاينات المقترحة</b><button class="g" onclick="dReload()">↻ تحديث</button></div>
  <p class="mu" style="margin:6px 0 0">ديزاين جاهز لكل واحد من توب 3 في كل لجنة. بدّل بين التصاميم بـ ◀ ▶، وزرار <b>✏️ تعديل</b> بيفتحلك محرر زي كانفا: كل عنصر (الصورة، الاسم، اللجنة، الترتيب، الفريم، أي نص أو شكل) تقدر تحرّكه وتكبّره وتلوّنه وتخفيه.</p>
  <div class="dz" ondragover="event.preventDefault();this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="event.preventDefault();this.classList.remove('on');edNewFile(event.dataTransfer.files[0])">
    <b>➕ إضافة ديزاين جاهز</b>
    <p class="mu" style="margin:4px 0 8px">ارفع تصميمك الجاهز (PNG فيه فتحة شفافة للصورة، أو JPG) — هيتحط فيه <b>صورة التوب واسمه ولجنته وترتيبه تلقائي</b>، وتقدر تظبط أي حاجة بعدها. (اسحب الملف هنا أو اختاره)</p>
    <div class="row"><label class="btn" style="margin:0;color:#fff">📁 اختيار ملف التصميم<input type="file" hidden accept="image/png,image/jpeg,image/webp" onchange="edNewFile(this.files[0]);this.value=''"></label><button class="g" onclick="edNew()">✏️ ابدأ من صفحة جديدة</button></div></div>
  ${S.tplErr?`<p class="err" style="margin:8px 0 0">القوالب مش شغالة: ${esc(S.tplErr)} — شغّل setup.sql في Supabase.</p>`:""}
  ${TPL.length?`<label>قوالبي</label>${TPL.map(t=>`<div class="lb"><span style="flex:1">${esc(t.name)}</span><button class="g" onclick="edOpenTpl('${t.id}')">✏️ تعديل</button><button class="g" onclick="edOpenTpl('${t.id}',1)">⧉ نسخة</button>${t.canva_url?`<button class="g" onclick="window.open('${esc(t.canva_url)}','_blank')">↗ كانفا</button>`:""}</div>`).join("")}`:""}</div>`;
  if(!ms.length)return head+PSET()+'<div class="card"><p class="mu" style="margin:0">لسه مفيش شهور فيها تقييمات. أول ما تتسجّل تقييمات شهر بتظهر هنا ديزاينات التوب بتاعته حتى قبل الإعلان.</p></div>';
  const mo=ms.includes(S.dmo)?S.dmo:ms[0],T=dTops(mo),cf=COM4.includes(S.dcf)?S.dcf:"all",L=[];
  COM4.forEach(c=>{if(cf==="all"||cf===c)T[c].forEach((m,i)=>L.push({c,m,r:T[c].ranks[i],mo}))});
  D_LIST=L;
  return head+PSET()+LOGOCARD()+`<div class="card"><label style="margin-top:0">الشهر</label><select onchange="S.dmo=this.value;render()">${ms.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}${D.ann.includes(k)?"":" — قبل الإعلان"}</option>`).join("")}</select>${D.ann.includes(mo)?"":`<p class="mu" style="margin:8px 0 0;color:var(--warn)">⚠️ الشهر ده لسه ما اتعلنش في الموقع — الديزاينات دي للنشر على فيسبوك الأول، والأعضاء مش شايفين الدرجات.</p>`}
  <label>طبّق تصميم على الكل</label><div class="row">${tl.map(t=>`<button class="g chip" onclick="dAll('${t.id}')">${esc(t.name)}</button>`).join("")}</div></div>
  <div class="tabs"><button class="${cf==="all"?"on":""}" onclick="S.dcf='all';render()">الكل</button>${COM4.map(c=>`<button class="${cf===c?"on":""}" onclick="S.dcf='${c}';render()">${c}</button>`).join("")}</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">${L.map((x,i)=>`<div class="card" style="padding:8px"><canvas id="dc${i}" width="1080" height="1080" style="width:100%;border-radius:10px;display:block;background:#0003"></canvas>
  <div style="margin:6px 0 2px"><b>${x.c} · TOP ${x.r}</b> <span class="mu">${esc(nm2(x.m.name))}</span></div>
  <div class="row" style="justify-content:space-between"><button class="g" onclick="dNext(${i},-1)">◀</button><span class="mu" id="dl${i}">${esc(tplById(dTplId(x)).name)}</span><button class="g" onclick="dNext(${i},1)">▶</button></div>
  <div class="row" style="margin-top:6px"><button onclick="dDown(${i},this)">⬇ تحميل 2160px</button><button class="g" onclick="edOpenCard(${i})">✏️ تعديل</button><button class="g" onclick="paOpen(${i})">🖼 ضبط الصورة</button><button class="g" onclick="dCanva(${i},this)">↗ كانفا</button><button class="g" onclick="dRedraw(${i})">🔄</button></div></div>`).join("")||'<p class="mu">لا يوجد توب في اللجنة دي للشهر ده.</p>'}</div>`;
}
async function dReload(){D.dr=undefined;await load();await loadTpl();render()}
function dNext(i,d){const x=D_LIST[i],L=tplList().map(t=>t.id),cur=L.indexOf(dTplId(x)),id=L[(cur+d+L.length)%L.length];DS[dKey(x)]=id;dSave();document.getElementById("dl"+i).textContent=tplById(id).name;dDraw(i)}
function dAll(id){D_LIST.forEach((x,i)=>{DS[dKey(x)]=id;document.getElementById("dl"+i).textContent=tplById(id).name});if(D_LIST[0])DS[D_LIST[0].mo+"|*"]=id;dSave();dDrawAll()}
function dRedraw(i){const u=D_LIST[i].m.avatar_url;if(u){const t=thumb(u);delete IMGC[u];delete IMGS[u];delete IMGC[t];delete IMGS[t]}dDraw(i)}
let _ddT=0;async function dDrawAll(){const t=++_ddT;for(let i=0;i<D_LIST.length;i++){if(t!==_ddT)return;try{await dDraw(i)}catch(e){}}}
function dCanva(i,btn){const x=D_LIST[i],T=tplById(dTplId(x));if(T&&T.t&&T.t.canva_url){window.open(T.t.canva_url,"_blank");return}window.open("https://www.canva.com/","_blank");dDown(i,btn)}
function dImg(u){
  if(!u)return Promise.resolve(null);
  return IMGC[u]||(IMGC[u]=new Promise(res=>{const a=new Image();a.crossOrigin="anonymous";
    a.onload=()=>{IMGS[u]=a;res(a)};
    a.onerror=()=>{const b=new Image();b.onload=()=>{b.tainted=true;IMGS[u]=b;res(b)};b.onerror=()=>res(null);b.src=u};
    a.src=u}));
}
async function dPaint(c,x,scale){
  const au=x.m.avatar_url;let img=null;if(au&&scale<=1.01&&thumb(au)!==au)img=await dImg(thumb(au));if(!img)img=await dImg(au);
  const id=dTplId(x),T=tplById(id);
  c.width=c.height=1080*scale;const ctx=c.getContext("2d");ctx.setTransform(scale,0,0,scale,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  const o={name:nm2(x.m.name),c:x.c,r:x.r,mo:x.mo,img,adj:PADJ(x.m.id)},sc=T.t?tplScene(T.t):builtinScene(+id.slice(1));
  try{await scenePre(sc,o);sceneDraw(ctx,sc,o)}catch(e){console.error(e)}
}
async function dDraw(i){const x=D_LIST[i],c=document.getElementById("dc"+i);if(x&&c)await dPaint(c,x,1)}
async function dDown(i,btn){
  const x=D_LIST[i],old=btn?btn.textContent:"";if(btn){btn.disabled=true;btn.textContent="جاري التجهيز…"}
  try{
    const c=document.createElement("canvas");await dPaint(c,x,2);
    const b=await new Promise((res,rej)=>{try{c.toBlob(res,"image/png")}catch(e){rej(e)}});
    if(!b)throw new Error("empty");
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`${x.c}-TOP${x.r}-${nm2(x.m.name)}-${x.mo}.png`;a.click();
  }catch(e){alert("تعذر التحميل لأن صورة العضو محمية. جرّب زرار 🔄 وحمّل تاني.")}
  if(btn){btn.disabled=false;btn.textContent=old}
}
/* ---- القوالب المخصصة + محرر الطبقات (زي كانفا) ---- */
const dtDefault=()=>({photo:{x:540,y:520,w:520,h:520,shape:"circle"},name:{on:true,x:540,y:880,size:72,color:"#ffffff",align:"center",max:900,wt:900},rank:{on:true,x:540,y:215,size:60,color:"#f6c453",align:"center",max:900,text:"TOP {r} · {c}",wt:900},month:{on:false,x:540,y:950,size:34,color:"#c9d3ff",align:"center",max:900,text:"{month}",wt:700}});
const dtCfg=c=>{const d=dtDefault(),o={};Object.keys(d).forEach(k=>o[k]=Object.assign({},d[k],(c&&c[k])||{}));return o};
const dtPat=(t,o)=>String(t||"").replace(/\{r\}/g,o.r).replace(/\{c\}/g,o.c).replace(/\{name\}/g,o.name).replace(/\{cn\}/g,CN_FULL[o.c]||o.c).replace(/\{mon\}/g,monEn(o.mo).slice(0,3).toUpperCase()).replace(/\{MONTH\}/g,monEn(o.mo).toUpperCase()).replace(/\{month\}/g,monEn(o.mo)).replace(/\{year\}/g,"").trim();
const CN_FULL={PR:"Public Relations",HR:"Human Resources",OR:"Organizing",SM:"Social Media"};
const LID=()=>"l"+Math.random().toString(36).slice(2,9);
const FONTS=[["Anton,Impact,Haettenschweiler,sans-serif","Anton (عريض مضغوط)"],["Pacifico,'Brush Script MT',cursive","Pacifico (خط يدوي)"],["sans-serif","عادي"],["Georgia,serif","كلاسيك (سيريف)"],["Tahoma,sans-serif","Tahoma (عربي)"],["Impact,Haettenschweiler,sans-serif","عريض ضخم"],["'Courier New',monospace","آلة كاتبة"]];
const LBASE=()=>({rot:0,op:1,vis:true,lock:false});
const mkPhoto=(o)=>Object.assign({id:LID(),t:"photo",name:"صورة العضو",x:540,y:520,w:520,h:520,shape:"circle",rad:12,bw:0,bc:"#ffffff",shadow:0},LBASE(),o);
const mkText=(o)=>Object.assign({id:LID(),t:"text",name:"نص",x:540,y:540,w:900,h:90,text:"نص جديد",size:72,color:"#ffffff",align:"center",wt:800,fam:"sans-serif",ital:false,up:false,sw:0,sc:"#000000",shadow:0},LBASE(),o);
const mkImage=(o)=>Object.assign({id:LID(),t:"image",name:"صورة",src:"",x:540,y:540,w:1080,h:1080,fit:"stretch",flip:false},LBASE(),o);
const mkShape=(o)=>Object.assign({id:LID(),t:"shape",name:"شكل",x:540,y:540,w:400,h:400,shape:"rect",fill:"#f6c453",sw:0,stroke:"#ffffff",rad:12},LBASE(),o);
const defaultScene=()=>({bg:{t:"solid",c1:"#0b1b66",c2:"#142f9c",ang:135},layers:[
  mkPhoto(),
  mkText({name:"الترتيب",text:"TOP {r}",x:540,y:215,size:70,color:"#f6c453",wt:900}),
  mkText({name:"الاسم",text:"{name}",x:540,y:880,size:72,color:"#ffffff",wt:900}),
  mkText({name:"اللجنة",text:"{c} MEMBER",x:540,y:960,size:44,color:"#c9d3ff",wt:800}),
  mkText({name:"الشهر",text:"{month}",x:540,y:1030,size:30,color:"#c9d3ff",wt:700,vis:false})]});
function legacyToScene(t){
  const c=dtCfg(t.config),img=t.image_url,L=[];
  const ph=mkPhoto({x:c.photo.x,y:c.photo.y,w:c.photo.w,h:c.photo.h,shape:c.photo.shape||"circle"});
  const im=img?mkImage({name:t.mode==="frame"?"الفريم":"التصميم",src:img}):null;
  const tx=(k,name)=>{const e=c[k],w=e.max||900,cx=e.align==="left"?e.x+w/2:e.align==="right"?e.x-w/2:e.x;
    return mkText({name,text:k==="name"?"{name}":e.text,x:cx,y:e.y,w,h:Math.round(e.size*1.3),size:e.size,color:e.color,align:e.align,wt:e.wt||800,vis:!!e.on})};
  if(t.mode==="bg"){if(im)L.push(im);L.push(ph)}else{L.push(ph);if(im)L.push(im)}
  L.push(tx("name","الاسم"),tx("rank","الترتيب واللجنة"),tx("month","الشهر"));
  return{bg:{t:"solid",c1:t.bg_color||"#0b1b66",c2:"#142f9c",ang:135},layers:L};
}
const jclone=x=>JSON.parse(JSON.stringify(x,(k,v)=>k[0]==="_"?undefined:v));
function tplScene(t){const cfg=t.config||{};if(cfg.v===2&&Array.isArray(cfg.layers))return jclone({bg:cfg.bg||{t:"solid",c1:t.bg_color||"#0b1b66",c2:"#142f9c",ang:135},layers:cfg.layers});return legacyToScene(t)}
function builtinScene(n){const fr=DK.includes(n);return{bg:{t:"none",c1:"#000000",c2:"#000000",ang:135},layers:[
  Object.assign({id:LID(),t:"code",name:"التصميم الأساسي",n,x:540,y:540,w:1080,h:1080,noFoot:fr},LBASE()),
  ...(fr?[mkImage({name:"الفريم",src:"@frame"})]:[])]}}
const srcOf=L=>L.src==="@frame"?FRAME_SRC:(typeof LOGOK!=="undefined"&&LOGOK[L.src])?((D.cfg&&D.cfg[LOGOK[L.src]])||""):L.src;
const IMGS={},IPEND={};
function imgOf(L){const u=srcOf(L);if(!u)return null;if(IMGS[u])return IMGS[u];if(!IPEND[u]){IPEND[u]=1;dImg(u).then(()=>{delete IPEND[u];edQ()})}return null}
async function scenePre(sc,o){await Promise.all(sc.layers.filter(l=>l.t==="image"&&l.src).map(l=>dImg(srcOf(l))));const fm=[...new Set(sc.layers.filter(l=>l.t==="text"&&l.fam&&/Anton|Pacifico/.test(l.fam)).map(l=>l.fam.split(",")[0].replace(/['"]/g,"")))];await Promise.all(fm.map(f=>document.fonts?document.fonts.load("700 48px "+f).catch(()=>{}):0))}
/* رسم الصورة بجودة عالية (تصغير على مراحل) */
function drawQ(g,im,sx,sy,sw,sh,dx,dy,dw,dh){
  const tr=g.getTransform?g.getTransform():{a:1,b:0},sc=Math.hypot(tr.a,tr.b)||1,tw=Math.max(8,Math.round(dw*sc));
  let src=im,cx=sx,cy=sy,cw=sw,ch=sh;
  while(cw>tw*2&&cw>16){const nw=Math.max(1,Math.round(cw/2)),nh=Math.max(1,Math.round(ch/2)),t=document.createElement("canvas");t.width=nw;t.height=nh;const tg=t.getContext("2d");tg.imageSmoothingQuality="high";tg.drawImage(src,cx,cy,cw,ch,0,0,nw,nh);src=t;cx=0;cy=0;cw=nw;ch=nh}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(src,cx,cy,cw,ch,dx,dy,dw,dh)}
function drawFit(g,im,x,y,w,h,mode,by){
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  if(mode==="cover"){const k=Math.max(w/iw,h/ih),sw=w/k,sh=h/k;drawQ(g,im,(iw-sw)/2,(ih-sh)*(by==null?.5:by),sw,sh,x,y,w,h)}
  else if(mode==="contain"){const k=Math.min(w/iw,h/ih),dw=iw*k,dh=ih*k;drawQ(g,im,0,0,iw,ih,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
  else drawQ(g,im,0,0,iw,ih,x,y,w,h)}
function shapePath(g,sh,w,h,rad){g.beginPath();if(sh==="circle"||sh==="ellipse")g.ellipse(0,0,w/2,h/2,0,0,7);else if(sh==="rounded")rr(g,-w/2,-h/2,w,h,Math.min(w,h)*(rad==null?12:rad)/100);else if(sh==="burst"){const n=18;for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?.86:1,px=Math.cos(a)*w/2*r,py=Math.sin(a)*h/2*r;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()}else if(sh==="tag"){const p=Math.min(h*.45,w/3);g.moveTo(-w/2,0);g.lineTo(-w/2+p,-h/2);g.lineTo(w/2-p,-h/2);g.lineTo(w/2,0);g.lineTo(w/2-p,h/2);g.lineTo(-w/2+p,h/2);g.closePath()}else if(sh==="pent"){const p=Math.min(h*.5,w/2);g.moveTo(-w/2,0);g.lineTo(-w/2+p,-h/2);g.lineTo(w/2,-h/2);g.lineTo(w/2,h/2);g.lineTo(-w/2+p,h/2);g.closePath()}else if(sh==="hexagon"||sh==="diamond"){const n=sh==="hexagon"?6:4;for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,px=Math.cos(a)*w/2,py=Math.sin(a)*h/2;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()}else g.rect(-w/2,-h/2,w,h)}
function drawLayer(g,L,o){
  if(!L.vis)return;
  g.save();g.globalAlpha=L.op==null?1:L.op;g.translate(L.x,L.y);if(L.rot)g.rotate(L.rot*Math.PI/180);
  const w=L.w,h=L.h;
  try{
  if(L.t==="photo"){
    if(L.shadow){g.save();g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=L.shadow;g.shadowOffsetY=L.shadow/3;g.fillStyle="#222";shapePath(g,L.shape,w,h,L.rad);g.fill();g.restore()}
    g.save();shapePath(g,L.shape,w,h,L.rad);g.clip();
    if(o.img)drawPhoto(g,o.img,-w/2,-h/2,w,h,o.adj);
    else{g.fillStyle="#2a4fc4";g.fillRect(-w/2,-h/2,w,h);g.fillStyle="#fff";g.font="800 "+(Math.min(w,h)*.4)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText((o.name||"?")[0],0,0)}
    g.restore();
    if(L.bw>0){shapePath(g,L.shape,w,h,L.rad);g.lineWidth=L.bw;g.strokeStyle=L.bc;g.stroke()}
  }else if(L.t==="text"){
    let txt=dtPat(L.text,o);if(L.up)txt=txt.toUpperCase();
    const fam=L.fam||"sans-serif",f=sz=>`${L.ital?"italic ":""}${L.wt||800} ${sz}px ${fam}`;let s=L.size;
    g.font=f(s);g.direction=/[\u0590-\u08ff]/.test(txt)?"rtl":"ltr";
    while(L.fit!==false&&g.measureText(txt).width>w&&s>16){s-=2;g.font=f(s)}
    L.h=Math.round(s*1.3);L._fs=s;
    g.textBaseline="middle";g.textAlign=L.align||"center";const ax=L.align==="left"?-w/2:L.align==="right"?w/2:0;
    if(L.shadow){g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=L.shadow;g.shadowOffsetY=L.shadow/3}
    if(L.sw>0){g.lineJoin="round";g.lineWidth=L.sw;g.strokeStyle=L.sc;g.strokeText(txt,ax,0)}
    g.fillStyle=L.color;g.fillText(txt,ax,0);
  }else if(L.t==="image"){
    const im=imgOf(L);
    if(im){if(L.flip)g.scale(-1,1);drawFit(g,im,-w/2,-h/2,w,h,L.fit||"stretch",.5)}
    else if(o._ed){g.fillStyle="rgba(255,255,255,.12)";g.fillRect(-w/2,-h/2,w,h)}
  }else if(L.t==="shape"){
    if(L.shape==="grid"){g.strokeStyle=L.stroke;g.lineWidth=L.sw||2;const gs=Math.max(16,L.gs||72);g.beginPath();for(let x=-w/2;x<=w/2+.1;x+=gs){g.moveTo(x,-h/2);g.lineTo(x,h/2)}for(let y=-h/2;y<=h/2+.1;y+=gs){g.moveTo(-w/2,y);g.lineTo(w/2,y)}g.stroke()}
    else if(L.shape==="stamp"){const c=document.createElement("canvas"),k=Math.hypot(g.getTransform().a,g.getTransform().b)||1;c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const t=c.getContext("2d");t.scale(k,k);t.fillStyle=L.fill;t.fillRect(0,0,w,h);t.globalCompositeOperation="destination-out";const r=L.rad||20,st=r*2.9;
      for(let x=st/2;x<w;x+=st){t.beginPath();t.arc(x,0,r,0,7);t.fill();t.beginPath();t.arc(x,h,r,0,7);t.fill()}for(let y=st/2;y<h;y+=st){t.beginPath();t.arc(0,y,r,0,7);t.fill();t.beginPath();t.arc(w,y,r,0,7);t.fill()}g.drawImage(c,-w/2,-h/2,w,h)}
    else{shapePath(g,L.shape,w,h,L.rad);if(!L.nofill){if(L.fill2){const a=(L.ang==null?90:L.ang)*Math.PI/180,dx=Math.cos(a)*w/2,dy=Math.sin(a)*h/2,gr=g.createLinearGradient(-dx,-dy,dx,dy);gr.addColorStop(0,L.fill);gr.addColorStop(1,L.fill2);g.fillStyle=gr}else g.fillStyle=L.fill;g.fill()}if(L.sw>0){g.lineWidth=L.sw;g.strokeStyle=L.stroke;g.lineJoin="round";g.stroke()}}
  }else if(L.t==="code"){
    g.scale(w/1080,h/1080);g.translate(-540,-540);FR_ON=!!L.noFoot;CUR_ADJ=o.adj||null;try{DR[L.n](g,o)}finally{FR_ON=false;CUR_ADJ=null}
  }
  }catch(e){console.error(e)}
  g.restore();
}
function sceneDraw(g,sc,o,only){
  const b=sc.bg||{t:"solid",c1:"#0b1b66"};
  if(b.t==="solid"){g.fillStyle=b.c1;g.fillRect(0,0,1080,1080)}
  else if(b.t==="grad"){const a=(b.ang||0)*Math.PI/180,dx=Math.cos(a)*540,dy=Math.sin(a)*540,gr=g.createLinearGradient(540-dx,540-dy,540+dx,540+dy);gr.addColorStop(0,b.c1);gr.addColorStop(1,b.c2||b.c1);g.fillStyle=gr;g.fillRect(0,0,1080,1080)}
  sc.layers.forEach(L=>{if(!only||only===L.id)drawLayer(g,L,o)});
}
/* كشف فتحة الفريم الشفافة تلقائي */
function detectHole(cv){
  const N=cv.width,d=cv.getContext("2d").getImageData(0,0,N,N).data,T=new Uint8Array(N*N),lab=new Int32Array(N*N).fill(-1),C=[];
  for(let i=0;i<N*N;i++)T[i]=d[i*4+3]<40?1:0;
  for(let s=0;s<N*N;s++){if(!T[s]||lab[s]>=0)continue;const id=C.length,q=[s];lab[s]=id;let a=0,x0=N,y0=N,x1=0,y1=0,ed=false;
    for(let h=0;h<q.length;h++){const p=q[h],px=p%N,py=(p/N)|0;a++;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;if(!px||!py||px===N-1||py===N-1)ed=true;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=px+dx,ny=py+dy;if(nx<0||ny<0||nx>=N||ny>=N)continue;const n=ny*N+nx;if(T[n]&&lab[n]<0){lab[n]=id;q.push(n)}}}
    C.push({a,x0,y0,x1,y1,ed})}
  let c=C.filter(k=>!k.ed).sort((p,q)=>q.a-p.a)[0];
  if(!c||c.a<N*N*.02)c=C.filter(k=>k.a>N*N*.12&&k.a<N*N*.85).sort((p,q)=>q.a-p.a)[0];
  if(!c)return null;
  const k=1080/N,bw=(c.x1-c.x0+1),bh=(c.y1-c.y0+1),fill=c.a/(bw*bh),pad=.04;
  return{x:Math.round((c.x0+bw/2)*k),y:Math.round((c.y0+bh/2)*k),w:Math.round(bw*k*(1+pad*2)),h:Math.round(bh*k*(1+pad*2)),shape:fill>.68&&fill<.86?"circle":fill>.86&&fill<.95?"rounded":"rect"};
}
async function holeOfLayer(L){
  await dImg(srcOf(L));const N=128,c=document.createElement("canvas");c.width=c.height=N;const g=c.getContext("2d");g.scale(N/1080,N/1080);
  drawLayer(g,Object.assign({},L,{vis:true,op:1}),{img:null,name:"",c:"",r:1,mo:"2000-01"});
  try{return detectHole(c)}catch(e){return null}}
/* ---------- حالة المحرر ---------- */
let E=null,EQ=0;
function edQ(){if(!E||EQ)return;EQ=1;requestAnimationFrame(()=>{EQ=0;edDraw()})}
function edPvList(){const ms=dMonthsAll();if(!ms.length)return[];const mo=ms.includes(S.dmo)?S.dmo:ms[0],T=dTops(mo),L=[];COM4.forEach(c=>T[c].forEach((m,i)=>L.push({c,m,r:T[c].ranks[i],mo})));return L}
async function edLoadPv(){const p=E.pvs[E.pv],img=p.m&&p.m.avatar_url?await dImg(p.m.avatar_url):null;E.o={name:nm2(p.m.name||"Youssef Mohamed"),c:p.c,r:p.r,mo:p.mo,img,_ed:true,adj:p.m.id?PADJ(p.m.id):null}}
async function edStart(opt){
  const pvs=edPvList();if(!pvs.length)pvs.push({c:"HR",m:{name:"Youssef Mohamed"},r:1,mo:new Date().toISOString().slice(0,7)});
  let pv=0;if(opt.card){const i=pvs.findIndex(p=>dKey(p)===opt.card);if(i>=0)pv=i}
  E={id:opt.id||null,name:opt.name||"",canva:opt.canva||"",sc:opt.sc,sel:null,undo:[],redo:[],files:{},pvs,pv,o:null,card:opt.card||null,dirty:false,burst:0,drag:null,guide:null,tab:"props"};
  E.sel=(E.sc.layers.find(l=>l.t==="photo")||E.sc.layers[E.sc.layers.length-1]||{}).id||null;
  edMount();await edLoadPv();await scenePre(E.sc,E.o);edPanel();edDraw();
}
function edNew(){edStart({sc:defaultScene()})}
async function edNewFile(f){
  if(!f)return;const url=URL.createObjectURL(f);
  const im=mkImage({name:"التصميم",src:url}),sc=defaultScene();
  const img=await dImg(url);
  if(img&&(img.width/img.height<.95||img.width/img.height>1.05))im.fit="cover";
  const ph=sc.layers.find(l=>l.t==="photo"),texts=sc.layers.filter(l=>l.t==="text");
  const hole=await holeOfLayer(im);
  if(hole){Object.assign(ph,hole);im.name="الفريم";sc.layers=[ph,im,...texts];
    const top=Math.max(90,hole.y-hole.h/2-60),bot=Math.min(1000,hole.y+hole.h/2);
    texts.forEach(t=>{if(t.text==="TOP {r}")t.y=top;if(t.text==="{name}")t.y=Math.min(1010,bot+80);if(t.text==="{c} MEMBER")t.y=Math.min(1050,bot+150);if(t.text==="{month}")t.y=Math.min(1060,bot+200)});
  }else{sc.layers=[im,ph,...texts]}
  sc.bg={t:"solid",c1:"#0b1b66",c2:"#142f9c",ang:135};
  edStart({sc,name:f.name.replace(/\.[^.]+$/,""),files:{[im.id]:f}}).then(()=>{E.files[im.id]=f;E.dirty=true;if(hole){toastEd("اتعرّف على فتحة الفريم وصورة التوب اتحطت فيها تلقائي ✓")}else{toastEd("ارفع تصميمك ✓ — اسحب صورة العضو والأسماء على المكان المناسب")}});
}
function edOpenTpl(id,copy){const t=TPL.find(x=>x.id===id);if(!t)return;edStart({id:copy?null:t.id,name:copy?t.name+" (نسخة)":t.name,canva:t.canva_url||"",sc:tplScene(t)})}
function edOpenCard(i){const x=D_LIST[i];if(!x)return;const T=tplById(dTplId(x));
  if(T.t)edStart({id:T.t.id,name:T.t.name,canva:T.t.canva_url||"",sc:tplScene(T.t),card:dKey(x)});
  else edStart({name:T.name+" (معدّل)",sc:builtinScene(+T.id.slice(1)),card:dKey(x)})}
function edSnap(){return JSON.stringify({bg:E.sc.bg,layers:E.sc.layers},(k,v)=>k[0]==="_"?undefined:v)}
function edPush(){E.undo.push(edSnap());if(E.undo.length>80)E.undo.shift();E.redo=[];E.dirty=true;edBtns()}
function edBurst(){if(!E.burst)edPush();clearTimeout(E.burst);E.burst=setTimeout(()=>{if(E)E.burst=0},700)}
function edRestore(s){const o=JSON.parse(s);E.sc.bg=o.bg;E.sc.layers=o.layers;if(!E.sc.layers.find(l=>l.id===E.sel))E.sel=null;edPanel();edQ()}
function edUndo(){if(!E.undo.length)return;E.redo.push(edSnap());edRestore(E.undo.pop());edBtns()}
function edRedo(){if(!E.redo.length)return;E.undo.push(edSnap());edRestore(E.redo.pop());edBtns()}
function edBtns(){const u=ed$("edu"),r=ed$("edr");if(u)u.disabled=!E.undo.length;if(r)r.disabled=!E.redo.length}
const ed$=id=>document.getElementById(id);
const edSelL=()=>E&&E.sc.layers.find(l=>l.id===E.sel);
function toastEd(t){const m=ed$("edm");if(m){m.style.color="var(--ok)";m.textContent=t;setTimeout(()=>{if(m.textContent===t)m.textContent=""},4000)}}
/* ---------- بناء الواجهة ---------- */
function edMount(){
  let el=ed$("ed");if(el)el.remove();
  el=document.createElement("div");el.id="ed";el.className="edx";document.body.appendChild(el);document.body.style.overflow="hidden";
  el.innerHTML=`<div class="ed-top">
    <button class="g" onclick="edClose()">✕</button>
    <input id="edn" placeholder="اسم الديزاين" value="${esc(E.name)}" oninput="E.name=this.value;E.dirty=true" style="flex:1;min-width:120px;max-width:260px">
    <button class="g" id="edu" onclick="edUndo()" title="تراجع">↶</button><button class="g" id="edr" onclick="edRedo()" title="إعادة">↷</button>
    <span class="ed-sep"></span>
    <button class="g" onclick="edAdd('text')">➕ نص</button>
    <button class="g" onclick="edFramePop()">🖼 فريم</button>
    <button class="g" onclick="edAdd('shape')">⬛ شكل</button>
    <button class="g" onclick="edAdd('photo')">👤 صورة عضو</button>
    <span style="flex:1"></span>
    <select id="edpv" onchange="E.pv=+this.value;edLoadPv().then(()=>edQ())" style="width:auto;max-width:190px">${E.pvs.map((p,i)=>`<option value="${i}" ${i===E.pv?"selected":""}>معاينة: ${esc(p.c)} · TOP ${p.r} · ${esc(nm2(p.m.name||""))}</option>`).join("")}</select>
  </div>
  <div class="ed-main">
    <div class="ed-stage"><canvas id="edc" width="1080" height="1080" onpointerdown="edP(event,0)" onpointermove="edP(event,1)" onpointerup="edP(event,2)" onpointercancel="edP(event,2)"></canvas></div>
    <div class="ed-side">
      <div class="ed-tabs"><button class="g chip on" id="edt1" onclick="edTab('props')">⚙️ الخصائص</button><button class="g chip" id="edt2" onclick="edTab('layers')">🗂 الطبقات</button></div>
      <div id="edlay" class="ed-box"></div><div id="edprop" class="ed-box"></div>
      <div class="ed-box"><label style="margin-top:0">رابط التصميم على كانفا (اختياري)</label><input dir="ltr" id="edcv" value="${esc(E.canva)}" oninput="E.canva=this.value;E.dirty=true" placeholder="https://www.canva.com/design/...">
        <div class="row" style="margin-top:8px"><button class="g" onclick="edCanva()">↗ فتح كانفا</button><button class="g" onclick="edPng(this)">⬇ PNG</button><button class="g" onclick="edZip(this)" title="كل طبقة PNG لوحدها تتفتح في كانفا">📦 طبقات لكانفا</button></div></div>
      <p class="err" id="edm"></p>
      <div class="row ed-save"><button onclick="edSave(false)">💾 ${E.id?"حفظ":"حفظ الديزاين"}</button>${E.id?`<button class="g" onclick="edSave(true)">💾 حفظ كنسخة</button><button class="d" onclick="edDelTpl()">🗑</button>`:""}<button class="g" onclick="edClose()">إلغاء</button></div>
    </div></div>
    <div id="edpop" class="edpop" style="display:none" onclick="if(event.target===this)edFramePop(false)"><div class="edpop-in"><div class="row" style="justify-content:space-between"><b style="font-size:16px">🖼 إضافة فريم</b><button class="g ico" onclick="edFramePop(false)">✕</button></div>
      <p class="mu" style="margin:4px 0 10px;font-size:13px">بيتحط حوالين صورة العضو. بعد ما تضيفه تقدر تغيّر لونه وسمكه وحجمه وترتيبه.</p>
      <div class="mgrid">${[["ring","⭕","دايرة"],["ring2","◎","دايرة مزدوجة"],["sq","⬜","مربع"],["sq2","▣","مربع مزدوج"],["rnd","▢","بحواف"],["rnd2","❏","بحواف مزدوج"],["hex","⬡","سداسي"],["hex2","⬢","سداسي مزدوج"],["dia","◇","معين"]].map(f=>`<button class="g" onclick="edFrame('${f[0]}')"><i>${f[1]}</i>${f[2]}</button>`).join("")}</div>
      <label class="btn g" style="margin:6px 0 0;color:var(--tx);display:block;text-align:center">📁 رفع فريم / صورة من جهازك (PNG)<input type="file" hidden accept="image/png,image/jpeg,image/webp" onchange="edAddImg(this.files[0]);edFramePop(false);this.value=''"></label></div></div>`;
  edBtns();document.addEventListener("keydown",edKey);window.addEventListener("resize",edQ);
}
function edTab(t){E.tab=t;edPanel()}
function edClose(force){if(!E)return;if(!force&&E.dirty&&!confirm("فيه تعديلات متحفظتش. تقفل بدون حفظ؟"))return;document.removeEventListener("keydown",edKey);window.removeEventListener("resize",edQ);const el=ed$("ed");if(el)el.remove();document.body.style.overflow="";E=null}
const edN=(id,lab,k,val,step)=>`<div><label>${lab}</label><input type="number" id="n_${id}" step="${step||1}" value="${Math.round(val*100)/100}" oninput="edSet('${k}',+this.value)"></div>`;
const edR=(lab,k,min,max,val,step,id)=>`<label>${lab}</label><input type="range" id="r_${id||k}" min="${min}" max="${max}" step="${step||1}" value="${val}" oninput="edSet('${k}',+this.value)">`;
const edC=(lab,k,val)=>`<div><label>${lab}</label><input type="color" value="${val}" oninput="edSet('${k}',this.value)" style="padding:2px;height:38px"></div>`;
const edS=(lab,k,opts,val)=>`<label>${lab}</label><select onchange="edSet('${k}',this.value,1)">${opts.map(o=>`<option value="${o[0]}" ${String(o[0])===String(val)?"selected":""}>${o[1]}</option>`).join("")}</select>`;
const edCk=(lab,k,val)=>`<label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" style="width:auto" ${val?"checked":""} onchange="edSet('${k}',this.checked,1)">${lab}</label>`;
function edPanel(){
  const lay=ed$("edlay"),pr=ed$("edprop");if(!lay||!E)return;
  ed$("edt1").classList.toggle("on",E.tab==="props");ed$("edt2").classList.toggle("on",E.tab==="layers");
  /* الطبقات */
  const ls=[...E.sc.layers].reverse(),ic={photo:"👤",text:"T",image:"🖼",shape:"⬛",code:"🎨"};
  lay.style.display=E.tab==="layers"?"block":"none";pr.style.display=E.tab==="props"?"block":"none";
  lay.innerHTML=ls.map(l=>`<div class="lb ed-l ${l.id===E.sel?"on":""}" onclick="edSel('${l.id}')"><span class="ed-ic">${ic[l.t]||"▫"}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;${l.vis?"":"opacity:.45"}">${esc(l.name)}</span>
    <button class="g ed-mini" title="إظهار/إخفاء" onclick="event.stopPropagation();edTog('${l.id}','vis')">${l.vis?"👁":"🚫"}</button><button class="g ed-mini" title="قفل" onclick="event.stopPropagation();edTog('${l.id}','lock')">${l.lock?"🔒":"🔓"}</button>
    <button class="g ed-mini" onclick="event.stopPropagation();edMove('${l.id}',1)">▲</button><button class="g ed-mini" onclick="event.stopPropagation();edMove('${l.id}',-1)">▼</button></div>`).join("")+
    `<div class="lb ed-l ${E.sel===null?"on":""}" onclick="edSel(null)"><span class="ed-ic">▭</span><span style="flex:1">الخلفية</span></div>`;
  /* الخصائص */
  const L=edSelL();let h="";
  if(!L){const b=E.sc.bg;h=`<b>الخلفية</b>${edS("النوع","bg.t",[["solid","لون"],["grad","تدرّج"],["none","شفاف"]],b.t)}<div class="grid">${b.t!=="none"?edC(b.t==="grad"?"اللون 1":"اللون","bg.c1",b.c1):""}${b.t==="grad"?edC("اللون 2","bg.c2",b.c2||b.c1):""}</div>${b.t==="grad"?edR("الزاوية","bg.ang",0,360,b.ang||0,1):""}`}
  else{
    h=`<div class="row"><b style="flex:1">${esc(L.name)}</b><button class="g ed-mini" onclick="edDup()" title="تكرار">⧉</button><button class="d ed-mini" onclick="edDel()" title="حذف">🗑</button></div>
    <label>اسم الطبقة</label><input value="${esc(L.name)}" oninput="edSet('name',this.value,0,1)">
    <div class="grid3">${edN("x","X","x",L.x)}${edN("y","Y","y",L.y)}${edN("rot","دوران°","rot",L.rot||0)}</div>
    <div class="grid">${edN("w","العرض","w",L.w)}${L.t==="text"?`<div><label>حجم الخط</label><input type="number" id="n_size" value="${L.size}" oninput="edSet('size',+this.value)"></div>`:edN("h","الارتفاع","h",L.h)}</div>
    ${edR("الشفافية","op",0,1,L.op==null?1:L.op,.05)}`;
    if(L.t==="photo")h+=edS("شكل الصورة","shape",[["circle","دايرة"],["rounded","مربع بحواف"],["rect","مستطيل"],["hexagon","سداسي"],["diamond","معين"]],L.shape)+(L.shape==="rounded"?edR("استدارة الحواف","rad",0,50,L.rad):"")+`<div class="grid">${edC("لون الإطار","bc",L.bc)}<div>${edR("سُمك الإطار","bw",0,40,L.bw)}</div></div>`+edR("ظل","shadow",0,80,L.shadow)+`<button class="g" style="margin-top:8px" onclick="edFitHole()">🎯 ضبط تلقائي على فتحة الفريم</button><button class="g" style="margin-top:8px" onclick="edCutout()">✂️ شيل خلفية الصورة</button>`+(()=>{const pp=E.pvs[E.pv],a=Object.assign({z:1,x:.5,y:.15},E.o&&E.o.adj||{});
      return`<div style="margin-top:12px;border-top:1px solid var(--bd);padding-top:10px"><b>🖼 ضبط صورة ${esc(nm2((pp.m&&pp.m.name)||""))}</b><p class="mu" style="font-size:12px;margin:2px 0 6px">بيتحفظ للعضو ده في كل الديزاينات.</p>`+(pp.m&&pp.m.id?`<label>تكبير / تصغير الصورة</label><input type="range" min="0.6" max="3" step="0.02" value="${a.z}" oninput="edAdj('z',+this.value)"><label>إزاحة أفقية</label><input type="range" min="0" max="1" step="0.01" value="${a.x}" oninput="edAdj('x',+this.value)"><label>إزاحة رأسية</label><input type="range" min="0" max="1" step="0.01" value="${a.y}" oninput="edAdj('y',+this.value)"><div class="row" style="margin-top:8px"><button onclick="edAdjSave()">💾 حفظ الضبط</button><button class="g" onclick="edAdjReset()">↺ افتراضي</button></div><button class="g" style="margin:8px 0 0;color:#fca5a5" onclick="rmPhoto('${pp.m.id}')">🗑 إزالة الصورة</button><label class="btn g" style="margin:8px 0 0;color:var(--tx)">📷 تغيير صورة العضو<input type="file" hidden accept="image/*" onchange="adminAvatar('${pp.m.id}',this.files[0]);this.value=''"></label>`:'<p class="mu">المعاينة دلوقتي عضو تجريبي، اختار عضو حقيقي من القايمة فوق.</p>')+`</div>`})();
    if(L.t==="text"){h+=`<label>النص <span class="mu">(بيتبدّل تلقائي)</span></label><input id="edtx" value="${esc(L.text)}" oninput="edSet('text',this.value)">
      <div class="row" style="margin-top:6px">${[["{name}","الاسم"],["{c}","اللجنة"],["{r}","الترتيب"],["{month}","الشهر"]].map(t=>`<button class="g chip" style="padding:3px 10px;font-size:12px" onclick="edTok('${t[0]}')">${t[1]}</button>`).join("")}</div>
      <div class="grid">${edC("اللون","color",L.color)}${edS("المحاذاة","align",[["center","وسط"],["left","شمال"],["right","يمين"]],L.align||"center")}</div>
      ${edS("الخط","fam",FONTS,L.fam||"sans-serif")}${edS("السُمك","wt",[[500,"خفيف"],[700,"عادي"],[800,"عريض"],[900,"عريض جداً"]],L.wt||800)}
      <div class="row" style="margin-top:6px">${edCk("مائل","ital",L.ital)}${edCk("حروف كبيرة","up",L.up)}</div>
      <div class="grid">${edC("لون الحدود","sc",L.sc||"#000000")}<div>${edR("سُمك الحدود","sw",0,30,L.sw||0)}</div></div>${edR("ظل","shadow",0,60,L.shadow||0)}`}
    if(L.t==="image"){h+=`<label class="btn g" style="margin:10px 0 0;color:var(--tx)">🔄 استبدال الصورة<input type="file" hidden accept="image/png,image/jpeg,image/webp" onchange="edRepl(this.files[0]);this.value=''"></label>
      ${edS("الملء","fit",[["stretch","تمدد على الصندوق"],["cover","ملء (قص)"],["contain","احتواء"]],L.fit||"stretch")}${edCk("قلب أفقي","flip",L.flip)}
      <div class="row" style="margin-top:8px"><button class="g" onclick="edBox(0)">ملء الصفحة</button><button class="g" onclick="edBox(1)">وسط</button></div>`}
    if(L.t==="shape"){h+=edS("الشكل","shape",[["rect","مستطيل"],["rounded","حواف مدورة"],["circle","دايرة"],["hexagon","سداسي"],["diamond","معين"],["burst","نجمة مسننة (شارة)"],["tag","شريط بسهمين"],["pent","شريط بسهم"],["stamp","إطار طابع بريد"],["grid","شبكة كراسة"]],L.shape)+(L.shape==="grid"?edR("مسافة الخطوط","gs",24,200,L.gs||72):"")+(L.shape==="stamp"?edR("حجم الفتحات","rad",6,50,L.rad||20):"")+(L.shape==="rounded"?edR("استدارة","rad",0,50,L.rad):"")+`<div class="row" style="margin-top:6px">${edCk("بدون تعبئة (إطار فقط)","nofill",L.nofill)}${edCk("تدرّج","grad",!!L.fill2)}</div><div class="grid">${L.nofill?"":edC(L.fill2?"اللون 1":"اللون","fill",L.fill)}${!L.nofill&&L.fill2?edC("اللون 2","fill2",L.fill2):""}${edC("لون الحدود","stroke",L.stroke)}</div>`+(!L.nofill&&L.fill2?edR("زاوية التدرّج","ang",0,360,L.ang==null?90:L.ang):"")+edR("سُمك الحدود","sw",0,40,L.sw||0)}
    if(L.t==="code"){h+=`<p class="mu">ده التصميم الأساسي الجاهز (مرسوم بالكود، فيه صورة التوب واسمه ولجنته جواه). تقدر تحرّكه/تكبّره/تخفيه، وتضيف فوقه أي نصوص أو فريمات أو صور.</p>${edCk("إخفاء الفوتر (لما يكون فيه فريم)","noFoot",L.noFoot)}`}
  }
  pr.innerHTML=h;
}
const edSelId=id=>{E.sel=id;edPanel();edQ()};
function edSel(id){edSelId(id)}
function edTog(id,k){const L=E.sc.layers.find(l=>l.id===id);if(!L)return;edPush();L[k]=!L[k];edPanel();edQ()}
function edMove(id,d){const a=E.sc.layers,i=a.findIndex(l=>l.id===id),j=i+d;if(i<0||j<0||j>=a.length)return;edPush();[a[i],a[j]]=[a[j],a[i]];edPanel();edQ()}
function edAdd(t){edPush();const L=t==="text"?mkText():t==="shape"?mkShape():mkPhoto({name:"صورة عضو",x:540,y:540,w:360,h:360});E.sc.layers.push(L);E.sel=L.id;E.tab="props";edPanel();edQ()}
async function edAddImg(f){if(!f)return;const url=URL.createObjectURL(f),im=await dImg(url);edPush();
  const L=mkImage({name:"صورة / فريم",src:url});const k=im?Math.min(1,1080/Math.max(im.width,im.height)):1;
  if(im){const sq=Math.abs(im.width/im.height-1)<.05;L.w=Math.round(sq?1080:im.width*k);L.h=Math.round(sq?1080:im.height*k)}
  E.files[L.id]=f;E.sc.layers.push(L);E.sel=L.id;E.tab="props";edPanel();edQ();
  const hole=await holeOfLayer(L);if(hole){const ph=E.sc.layers.find(l=>l.t==="photo");if(ph&&confirm("اتعرّفت على فتحة شفافة في الفريم. أضبط صورة العضو عليها تلقائي؟")){edPush();Object.assign(ph,hole);edPanel();edQ()}}}
async function edRepl(f){const L=edSelL();if(!f||!L)return;f=await heicFix(f).catch(()=>null);if(!f)return;edPush();const url=URL.createObjectURL(f);await dImg(url);L.src=url;E.files[L.id]=f;edQ()}
/* ---------- شيل خلفية صورة العضو (داخل المتصفح بدون رفع لأي خدمة) ---------- */
const MP_VER="0.1.1675465747",MP_BASE="https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@"+MP_VER+"/";
let _mpSeg=null;
function mpLoad(){if(window.SelfieSegmentation)return Promise.resolve();return new Promise((res,rej)=>{const t=document.createElement("script");t.src=MP_BASE+"selfie_segmentation.js";t.onload=()=>res();t.onerror=()=>rej(new Error("تعذر تحميل مكتبة القص"));document.head.appendChild(t)})}
async function mpSeg(im){
  await mpLoad();
  if(!_mpSeg){_mpSeg=new SelfieSegmentation({locateFile:f=>MP_BASE+f});_mpSeg.setOptions({modelSelection:1})}
  const out=await new Promise((res,rej)=>{_mpSeg.onResults(r=>res(r));_mpSeg.send({image:im}).catch(rej)});
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
  g.drawImage(out.segmentationMask,0,0,w,h);
  g.globalCompositeOperation="source-in";
  g.drawImage(out.image,0,0,w,h);
  return c;
}
async function edCutout(){
  const p=E.pvs&&E.pvs[E.pv],L0=E.sc.layers.find(l=>l.t==="photo"&&l.vis!==false);
  if(!p||!p.m||!p.m.avatar_url||!L0){alert("مفيش صورة عضو في التصميم");return}
  toast("جاري شيل الخلفية… (أول مرة بتتحمّل المكتبة)","ok");
  try{
    const im=await dImg(p.m.avatar_url);if(!im)throw new Error("تعذر تحميل الصورة");
    const c=await mpSeg(im);
    const blob=await new Promise(r=>c.toBlob(r,"image/png"));if(!blob)throw new Error("تعذر حفظ الصورة");
    const f=new File([blob],"cutout.png",{type:"image/png"}),url=URL.createObjectURL(blob);
    edPush();
    const L=mkImage({name:"صورة بدون خلفية",src:url,x:L0.x,y:L0.y,w:L0.w,h:L0.h,fit:"contain",rot:L0.rot||0});
    E.files[L.id]=f;
    L0.vis=false;
    const i=E.sc.layers.indexOf(L0);E.sc.layers.splice(i+1,0,L);E.sel=L.id;E.tab="props";
    edPanel();edQ();
    toast("اتشالت الخلفية ✓ الصورة الأصلية اتخفت ومتقدرش تتشال من الطبقات","ok");
  }catch(e){alert("تعذر شيل الخلفية: "+((e&&e.message)||"جرّب تاني بعد تحديث الصفحة"))}
}
function edBox(m){const L=edSelL();if(!L)return;edPush();if(m===0){L.x=540;L.y=540;L.w=1080;L.h=1080}else{L.x=540;L.y=540}edPanel();edQ()}
function edDup(){const L=edSelL();if(!L)return;edPush();const c=jclone(L);c.id=LID();c.name=L.name+" (نسخة)";c.x+=30;c.y+=30;if(E.files[L.id])E.files[c.id]=E.files[L.id];const i=E.sc.layers.indexOf(L);E.sc.layers.splice(i+1,0,c);E.sel=c.id;edPanel();edQ()}
function edDel(){const L=edSelL();if(!L)return;edPush();E.sc.layers=E.sc.layers.filter(l=>l.id!==L.id);E.sel=null;edPanel();edQ()}
async function edFitHole(){const L=edSelL();if(!L)return;const a=E.sc.layers,fr=[...a].reverse().find(l=>l.t==="image"&&l.vis);if(!fr){alert("مفيش فريم/صورة في التصميم. ضيف فريم الأول.");return}
  const hole=await holeOfLayer(fr);if(!hole){alert("معرفتش ألاقي فتحة شفافة في الفريم ده. حرّك الصورة بإيدك.");return}edPush();Object.assign(L,hole);edPanel();edQ()}
function edTok(t){const L=edSelL();if(!L||L.t!=="text")return;edPush();L.text+=t;const i=ed$("edtx");if(i)i.value=L.text;edQ()}
function edSet(k,v,rebuild,noPush){
  const L=edSelL();edBurst();
  if(k.startsWith("bg.")){E.sc.bg[k.slice(3)]=v;if(k==="bg.t")edPanel();edQ();return}
  if(!L)return;
  if(k==="grad"){if(v){L.fill2=L.fill2||"#f6e27a";if(L.ang==null)L.ang=90}else delete L.fill2}
  else if(k==="size"&&L.t==="text"){L.size=Math.max(10,v)}else L[k]=v;
  if(k==="name")edPanelLay();
  if(rebuild===1)edPanel();edSyncN();edQ();
}
function edPanelLay(){const el=ed$("edlay");if(!el||E.tab!=="layers")return;const keep=el.scrollTop;edPanel();el.scrollTop=keep}
function edSyncN(){const L=edSelL();if(!L)return;["x","y","w","h","rot"].forEach(k=>{const i=ed$("n_"+k);if(i&&document.activeElement!==i)i.value=Math.round((L[k]||0)*100)/100});const s=ed$("n_size");if(s&&document.activeElement!==s)s.value=L.size}
/* ---------- رسم المحرر + التحديد ---------- */
const edScale=()=>{const c=ed$("edc");return c?c.getBoundingClientRect().width/1080:1};
function edHandles(L){const hw=L.w/2,hh=L.h/2,ts=L.t==="text";const all=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];return all.filter(([sx,sy])=>!ts||sy===0||(sx!==0&&sy!==0)).filter(([sx,sy])=>!(ts&&sx===0)).map(([sx,sy])=>({sx,sy,x:sx*hw,y:sy*hh}))}
function loc2w(L,lx,ly){const a=(L.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{x:L.x+lx*c-ly*s,y:L.y+lx*s+ly*c}}
function w2loc(L,px,py){const a=-(L.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=px-L.x,dy=py-L.y;return{x:dx*c-dy*s,y:dx*s+dy*c}}
function edDraw(){
  const c=ed$("edc");if(!c||!E||!E.o)return;const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1080,1080);
  c.style.background=E.sc.bg.t==="none"?"repeating-conic-gradient(#8885 0% 25%,#fff3 0% 50%) 50%/32px 32px":"#000";
  sceneDraw(g,E.sc,E.o);
  const sc=edScale()||.5,L=edSelL();
  if(E.guide){g.save();g.strokeStyle="#ff4fd8";g.lineWidth=2/sc;g.setLineDash([10/sc,8/sc]);if(E.guide.x){g.beginPath();g.moveTo(540,0);g.lineTo(540,1080);g.stroke()}if(E.guide.y){g.beginPath();g.moveTo(0,540);g.lineTo(1080,540);g.stroke()}g.restore()}
  if(L&&L.vis){g.save();g.translate(L.x,L.y);g.rotate((L.rot||0)*Math.PI/180);g.strokeStyle="#00e5ff";g.lineWidth=2.5/sc;g.strokeRect(-L.w/2,-L.h/2,L.w,L.h);
    if(!L.lock){const hs=16/sc;g.fillStyle="#fff";edHandles(L).forEach(h=>{g.fillRect(h.x-hs/2,h.y-hs/2,hs,hs);g.strokeRect(h.x-hs/2,h.y-hs/2,hs,hs)});
      const ry=-L.h/2-48/sc;g.beginPath();g.moveTo(0,-L.h/2);g.lineTo(0,ry);g.stroke();g.beginPath();g.arc(0,ry,10/sc,0,7);g.fill();g.stroke()}
    g.restore()}
}
function edPt(ev){const c=ed$("edc"),r=c.getBoundingClientRect();return{x:(ev.clientX-r.left)/r.width*1080,y:(ev.clientY-r.top)/r.height*1080}}
function edHit(px,py){let best=null,ba=1e12;const a=E.sc.layers;for(let i=a.length-1;i>=0;i--){const L=a[i];if(!L.vis)continue;const p=w2loc(L,px,py);if(Math.abs(p.x)<=L.w/2&&Math.abs(p.y)<=L.h/2){const ar=L.w*L.h;if(ar<ba-1){best=L;ba=ar}}}return best}
function edP(ev,ph){
  if(!E)return;const p=edPt(ev),c=ed$("edc"),sc=edScale()||.5;
  if(ph===0){
    const L=edSelL();let dr=null;
    if(L&&L.vis&&!L.lock){
      const rp=loc2w(L,0,-L.h/2-48/sc);if(Math.hypot(p.x-rp.x,p.y-rp.y)<26/sc)dr={m:"rot"};
      else for(const h of edHandles(L)){const wp=loc2w(L,h.x,h.y);if(Math.hypot(p.x-wp.x,p.y-wp.y)<24/sc){dr={m:"rs",h,x0:L.x,y0:L.y,w0:L.w,h0:L.h,s0:L.size};break}}}
    if(!dr){const H=edHit(p.x,p.y);
      if(H){if(H.id!==E.sel){E.sel=H.id;E.tab="props";edPanel()}if(!H.lock)dr={m:"mv",dx:p.x-H.x,dy:p.y-H.y}}else{if(E.sel!==null){E.sel=null;edPanel()}}}
    if(dr){E.drag=dr;try{c.setPointerCapture(ev.pointerId)}catch(e){}}edQ();return}
  const L=edSelL();
  if(ph===1&&E.drag&&L){const d=E.drag;E.guide=null;if(!d.pushed){d.pushed=true;edPush()}
    if(d.m==="mv"){let x=p.x-d.dx,y=p.y-d.dy;const th=8/sc;if(Math.abs(x-540)<th){x=540;E.guide={x:1}}if(Math.abs(y-540)<th){y=540;(E.guide=E.guide||{}).y=1}L.x=Math.round(x);L.y=Math.round(y)}
    else if(d.m==="rot"){let a=Math.atan2(p.y-L.y,p.x-L.x)*180/Math.PI+90;a=((a%360)+360)%360;if(a>180)a-=360;for(const s of[-180,-90,0,90,180])if(Math.abs(a-s)<4)a=s;L.rot=Math.round(a*10)/10}
    else if(d.m==="rs"){
      const q=w2loc({x:d.x0,y:d.y0,rot:L.rot},p.x,p.y),h=d.h,min=24;let nw=d.w0,nh=d.h0;
      if(h.sx)nw=Math.max(min,h.sx*q.x+d.w0/2);if(h.sy)nh=Math.max(min,h.sy*q.y+d.h0/2);
      const corner=h.sx&&h.sy;
      if(corner&&(L.t==="photo"||L.t==="image"||L.t==="text"||L.t==="code")){const k=Math.max(nw/d.w0,nh/d.h0);nw=d.w0*k;nh=d.h0*k;if(L.t==="text")L.size=Math.max(10,Math.round(d.s0*k))}
      const lx=h.sx?-h.sx*d.w0/2+h.sx*nw/2:0,ly=h.sy?-h.sy*d.h0/2+h.sy*nh/2:0,ctr=loc2w({x:d.x0,y:d.y0,rot:L.rot},lx,ly);
      L.w=Math.round(nw);if(L.t!=="text")L.h=Math.round(nh);L.x=Math.round(ctr.x);L.y=Math.round(ctr.y);}
    edSyncN();edQ()}
  if(ph===2&&E.drag){E.drag=null;E.guide=null;edSyncN();edQ()}
}
function edKey(ev){
  if(!E)return;const t=ev.target&&ev.target.tagName;if(t==="INPUT"||t==="SELECT"||t==="TEXTAREA")return;
  const L=edSelL(),k=ev.key;
  if((ev.ctrlKey||ev.metaKey)&&k.toLowerCase()==="z"){ev.preventDefault();ev.shiftKey?edRedo():edUndo();return}
  if((ev.ctrlKey||ev.metaKey)&&k.toLowerCase()==="y"){ev.preventDefault();edRedo();return}
  if((ev.ctrlKey||ev.metaKey)&&k.toLowerCase()==="d"){ev.preventDefault();edDup();return}
  if(!L||L.lock)return;
  if(k==="Delete"||k==="Backspace"){ev.preventDefault();edDel();return}
  const st=ev.shiftKey?10:1,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];
  if(mv){ev.preventDefault();edBurst();L.x+=mv[0];L.y+=mv[1];edSyncN();edQ()}
}
/* ---------- حفظ / حذف / تصدير ---------- */
async function edSave(asNew){
  const m=ed$("edm");m.style.color="var(--bad)";
  if(!E.name.trim()){m.textContent="اكتب اسم للديزاين";return}
  m.style.color="var(--mu)";m.textContent="جاري الحفظ…";
  try{
    for(const L of E.sc.layers){
      if(L.t==="image"&&L.src&&L.src.startsWith("blob:")){
        const f=E.files[L.id];if(!f)throw new Error("ملف الصورة ضاع، اختاره تاني ("+L.name+")");
        const ext=f.type==="image/png"?"png":f.type==="image/webp"?"webp":"jpg",path=crypto.randomUUID()+"-"+Date.now()+"."+ext;
        const up=await upXhr("designs",path,f,true,f.type||"image/png");if(up.error)throw new Error("رفع الصورة/الفريم فشل: "+up.error.message+(/row-level|policy|permission/i.test(up.error.message)?" — شغّل fix-designs-storage.sql في Supabase":""));
        L.src=sb.storage.from("designs").getPublicUrl(path).data.publicUrl;delete E.files[L.id];
      }}
    const a=E.sc.layers,first=a.find(l=>l.t==="image"&&l.src&&l.src!=="@frame"),pi=a.findIndex(l=>l.t==="photo"),fi=a.findIndex(l=>l.t==="image"||l.t==="code");
    const row={name:E.name.trim(),image_url:first?first.src:"",mode:(fi>=0&&pi>=0&&fi<pi)?"bg":"frame",bg_color:E.sc.bg.c1||"#0b1b66",canva_url:(E.canva||"").trim()||null,config:{v:2,bg:E.sc.bg,layers:jclone(a)}};
    let id=E.id;
    if(E.id&&!asNew){const r=await sb.from("design_templates").update(row).eq("id",E.id);if(r.error)throw new Error("حفظ الديزاين فشل: "+r.error.message+(/row-level|policy/i.test(r.error.message)?" — شغّل fix-designs-storage.sql في Supabase":""))}
    else{const r=await sb.from("design_templates").insert(row).select("id").single();if(r.error)throw new Error("حفظ الديزاين فشل: "+r.error.message+(/row-level|policy/i.test(r.error.message)?" — شغّل fix-designs-storage.sql في Supabase":""));id=r.data.id}
    if(E.card){DS[E.card]="c"+id;dSave()}
    E.dirty=false;edClose(true);await loadTpl();render();
  }catch(er){m.style.color="var(--bad)";m.textContent=(er&&er.message)||String(er)}
}
async function edDelTpl(){if(!E.id||!confirm("حذف الديزاين ده؟"))return;const r=await sb.from("design_templates").delete().eq("id",E.id);if(r.error){const m=ed$("edm");m.style.color="var(--bad)";m.textContent=r.error.message;return}E.dirty=false;edClose(true);await loadTpl();render()}
function edCanva(){const u=(E.canva||"").trim();window.open(/^https?:\/\//.test(u)?u:"https://www.canva.com/","_blank")}
async function edRender(scale,only){const c=document.createElement("canvas");c.width=c.height=1080*scale;const g=c.getContext("2d");g.setTransform(scale,0,0,scale,0,0);const o=Object.assign({},E.o,{_ed:false});await scenePre(E.sc,o);
  if(only){const b=E.sc.bg;sceneDraw(g,{bg:only==="bg"?b:{t:"none"},layers:E.sc.layers},o,only==="bg"?"-":only)}else sceneDraw(g,E.sc,o);return c}
const toBlob=(c,t)=>new Promise((res,rej)=>{try{c.toBlob(b=>b?res(b):rej(new Error("empty")),t||"image/png")}catch(e){rej(e)}});
function dlBlob(b,name){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function edPng(btn){const old=btn.textContent;btn.disabled=true;btn.textContent="…";try{dlBlob(await toBlob(await edRender(2)),(E.name||"design")+".png")}catch(e){alert("تعذر التحميل لأن صورة العضو محمية. جرّب تاني بعد تحديث الصفحة.")}btn.disabled=false;btn.textContent=old}
/* ZIP بدون ضغط (store) */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function zipStore(files){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;const now=new Date(),dt=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),tm=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  files.forEach(f=>{const nb=enc.encode(f.name),crc=crc32(f.data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nb.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),nb,f.data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,f.data.length,true);c.setUint32(24,f.data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+f.data.length});
  const cdSize=cd.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:"application/zip"})}
async function edZip(btn){
  const old=btn.textContent;btn.disabled=true;btn.textContent="جاري التجهيز…";
  try{const files=[],info=[];let n=0;
    if(E.sc.bg.t!=="none"){n++;files.push({name:`${String(n).padStart(2,"0")}-background.png`,data:new Uint8Array(await(await toBlob(await edRender(2,"bg"))).arrayBuffer())})}
    for(const L of E.sc.layers){if(!L.vis)continue;n++;const nm0=`${String(n).padStart(2,"0")}-${L.t}-${L.name.replace(/[^\w\u0600-\u06FF-]+/g,"_")}.png`;
      files.push({name:nm0,data:new Uint8Array(await(await toBlob(await edRender(2,L.id))).arrayBuffer())});
      if(L.t==="text")info.push(`${nm0}\n   النص: ${dtPat(L.text,E.o)}\n   الخط: ${L.fam||"sans-serif"} · الحجم: ${Math.round(L._fs||L.size)} · اللون: ${L.color}`)}
    files.push({name:"README.txt",data:new TextEncoder().encode("كل ملف PNG هنا بحجم 2160×2160 شفاف، فوّتهم كلهم في كانفا على صفحة 1080×1080 وهيتطابقوا فوق بعض بالظبط.\nالنصوص بتتصدّر صور؛ لو عايزها نص قابل للتعديل اكتبها في كانفا بالبيانات دي:\n\n"+info.join("\n\n"))});
    dlBlob(zipStore(files),(E.name||"design")+"-layers.zip");window.open("https://www.canva.com/","_blank");
  }catch(e){alert("تعذر التصدير: "+(e.message||e))}
  btn.disabled=false;btn.textContent=old}
/* ---- رسم التصاميم (1080×1080) ---- */
const monEn=mo=>new Date(mo+"-01T00:00:00").toLocaleString("en-US",{month:"long"});
const yrEn=mo=>"";
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function cover(g,img,x,y,w,h){if(CUR_ADJ)return drawPhoto(g,img,x,y,w,h,CUR_ADJ);
  const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k,sc=g.getTransform?Math.hypot(g.getTransform().a,g.getTransform().b)||1:1,tw=Math.max(8,Math.round(w*sc));
  let src=img,cx=(img.width-sw)/2,cy=(img.height-sh)*0.15,cw=sw,ch=sh;
  while(cw>tw*2){const nw=Math.round(cw/2),nh=Math.round(ch/2),t=document.createElement("canvas");t.width=nw;t.height=nh;const tg=t.getContext("2d");tg.imageSmoothingQuality="high";tg.drawImage(src,cx,cy,cw,ch,0,0,nw,nh);src=t;cx=0;cy=0;cw=nw;ch=nh}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(src,cx,cy,cw,ch,x,y,w,h)}
function ph(g,o,x,y,w,h,r,col){g.save();rr(g,x,y,w,h,r);g.clip();
  if(o.img)cover(g,o.img,x,y,w,h);else{g.fillStyle=col||"#2a4fc4";g.fillRect(x,y,w,h);g.fillStyle="#fff";g.font="800 "+(h*.4)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText((o.name||"?")[0],x+w/2,y+h/2)}
  g.restore()}
function star(g,cx,cy,r,col){g.save();g.fillStyle=col;g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,rad=k%2?r*.28:r;g.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}g.closePath();g.fill();g.restore()}
function fit(g,txt,max,size,wt,fam){let s=size;g.font=`${wt} ${s}px ${fam}`;while(g.measureText(txt).width>max&&s>24){s-=2;g.font=`${wt} ${s}px ${fam}`}return s}
function foot(g,col){if(FR_ON)return;g.fillStyle=col;g.font="600 28px sans-serif";g.textBaseline="alphabetic";g.textAlign="left";g.fillText("www.ylyunion.com",50,1040);g.textAlign="right";g.fillText("YLY Dakahlia",1030,1040)}
const DR=[
/* 0) ورق وصحيفة */
(g,o)=>{
  g.fillStyle="#f6f3ec";g.fillRect(0,0,1080,1080);
  g.strokeStyle="rgba(120,110,90,.07)";g.lineWidth=2;for(let k=0;k<46;k++){g.beginPath();g.moveTo((k*97)%1080,0);g.lineTo((k*211+300)%1080,1080);g.stroke()}
  g.fillStyle="#1e3fae";g.beginPath();g.moveTo(0,0);g.lineTo(260,0);g.lineTo(0,210);g.closePath();g.fill();
  g.save();g.translate(60,300);g.rotate(-.2);g.fillStyle="#d9cdb4";g.fillRect(-20,-50,500,330);g.fillStyle="#16339b";g.textAlign="left";g.textBaseline="alphabetic";
  g.font="italic 800 64px Georgia,serif";g.fillText("Best Members",0,20);g.fillText("We Have",0,92);
  g.fillStyle="#f2a31b";g.font="800 30px sans-serif";g.fillText("DAKAHLIA · "+monEn(o.mo),0,150);
  g.fillStyle="#8a7f66";g.font="italic 700 90px Georgia,serif";g.fillText("YLY",90,250);g.restore();
  g.save();g.shadowColor="rgba(0,0,0,.3)";g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle="#fff";rr(g,372,150,400,640,34);g.fill();g.restore();
  ph(g,o,382,160,380,620,28);
  g.fillStyle="#16339b";g.textAlign="center";g.textBaseline="alphabetic";g.font="italic 900 120px Georgia,serif";g.fillText("TOP",900,300);g.font="italic 900 250px Georgia,serif";g.fillText(String(o.r),900,540);
  g.strokeStyle="#f2a31b";g.lineWidth=12;g.lineCap="round";g.beginPath();g.moveTo(800,600);g.lineTo(980,560);g.stroke();
  g.fillStyle="#f2a31b";g.textAlign="left";g.font="italic 900 110px Georgia,serif";g.fillText(o.c,120,860);
  g.fillStyle="#1e3fae";g.beginPath();g.moveTo(150,870);g.lineTo(930,850);g.lineTo(950,985);g.lineTo(170,975);g.closePath();g.fill();
  g.fillStyle="#fff";g.textAlign="center";const s=fit(g,o.name,700,76,"800","Georgia,serif");g.fillText(o.name,545,945+s*.05);
  foot(g,"#1e3fae")},
/* 1) أزرق وذهبي */
(g,o)=>{
  const gr=g.createLinearGradient(0,0,1080,1080);gr.addColorStop(0,"#2358e8");gr.addColorStop(1,"#142f9c");g.fillStyle=gr;g.fillRect(0,0,1080,1080);
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(520,0);g.lineTo(0,520);g.closePath();g.moveTo(1080,1080);g.lineTo(1080,560);g.lineTo(560,1080);g.closePath();g.clip();
  g.strokeStyle="rgba(240,180,60,.5)";g.lineWidth=3;for(let k=-1100;k<2200;k+=44){g.beginPath();g.moveTo(k,0);g.lineTo(k+1080,1080);g.stroke();g.beginPath();g.moveTo(k+1080,0);g.lineTo(k,1080);g.stroke()}g.restore();
  star(g,640,230,60,"#f2b63a");star(g,90,860,36,"#f59a4a");star(g,175,925,34,"#f59a4a");
  g.textBaseline="alphabetic";g.textAlign="right";fit(g,o.name,540,70,"900","sans-serif");g.lineWidth=8;g.strokeStyle="#e98a1f";g.lineJoin="round";g.strokeText(o.name,1040,215);g.fillStyle="#fff6c9";g.fillText(o.name,1040,215);
  g.save();g.translate(70,440);g.rotate(-.12);g.textAlign="left";g.fillStyle="#fff";g.font="italic 900 170px sans-serif";g.fillText("BEST",60,0);
  g.lineWidth=5;g.strokeStyle="#f2b63a";g.font="italic 900 120px sans-serif";g.strokeText("member",10,110);
  g.fillStyle="#fff";g.font="italic 700 44px sans-serif";g.fillText("of "+monEn(o.mo).toLowerCase(),150,170);g.restore();
  g.fillStyle="#fff";g.textAlign="left";g.font="900 110px sans-serif";g.fillText("TOP "+o.r,60,720);
  g.strokeStyle="#f2b63a";g.lineWidth=5;g.beginPath();g.moveTo(60,745);g.lineTo(420,735);g.stroke();
  g.font="900 64px sans-serif";g.fillText(o.c+" MEMBER",60,820);
  g.save();g.shadowColor="rgba(0,0,0,.35)";g.shadowBlur=26;g.fillStyle="#f2b63a";rr(g,520,300,520,640,40);g.fill();g.restore();
  ph(g,o,534,314,492,612,30);
  foot(g,"#fff")},
/* 2) داكن وذهبي */
(g,o)=>{
  const gr=g.createLinearGradient(0,0,0,1080);gr.addColorStop(0,"#0a1130");gr.addColorStop(1,"#1a2a66");g.fillStyle=gr;g.fillRect(0,0,1080,1080);
  g.save();g.translate(540,540);g.strokeStyle="rgba(240,190,70,.16)";g.lineWidth=14;for(let k=0;k<24;k++){g.rotate(Math.PI/12);g.beginPath();g.moveTo(0,0);g.lineTo(820,0);g.stroke()}g.restore();
  g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle="#f2c14e";g.font="800 42px sans-serif";g.fillText("BEST MEMBER OF "+monEn(o.mo).toUpperCase(),540,205);
  g.fillStyle="#f2c14e";g.beginPath();g.moveTo(460,300);g.lineTo(478,248);g.lineTo(512,278);g.lineTo(540,235);g.lineTo(568,278);g.lineTo(602,248);g.lineTo(620,300);g.closePath();g.fill();
  g.save();g.shadowColor="rgba(0,0,0,.5)";g.shadowBlur=40;g.beginPath();g.arc(540,560,250,0,7);g.fillStyle="#f2c14e";g.fill();g.restore();
  g.save();g.beginPath();g.arc(540,560,236,0,7);g.clip();if(o.img)cover(g,o.img,304,324,472,472);else{g.fillStyle="#2a4fc4";g.fillRect(304,324,472,472);g.fillStyle="#fff";g.font="800 190px sans-serif";g.textBaseline="middle";g.fillText((o.name||"?")[0],540,560);g.textBaseline="alphabetic"}g.restore();
  g.fillStyle="#f2c14e";rr(g,390,780,300,76,38);g.fill();g.fillStyle="#0a1130";g.font="900 42px sans-serif";g.textBaseline="middle";g.fillText("TOP "+o.r+" · "+o.c,540,819);g.textBaseline="alphabetic";
  g.fillStyle="#fff";fit(g,o.name,900,80,"900","sans-serif");g.fillText(o.name,540,930);
  foot(g,"#c9d3ff")},
/* 3) أبيض نظيف */
(g,o)=>{
  g.fillStyle="#fff";g.fillRect(0,0,1080,1080);
  g.fillStyle="#1e3fae";g.beginPath();g.moveTo(0,0);g.lineTo(1080,0);g.lineTo(1080,250);g.lineTo(0,420);g.closePath();g.fill();
  g.textBaseline="alphabetic";g.textAlign="left";g.fillStyle="#fff";g.font="800 40px sans-serif";g.fillText("BEST MEMBER · "+monEn(o.mo).toUpperCase(),60,100);
  g.font="600 30px sans-serif";g.fillText("YLY Dakahlia",60,148);
  g.fillStyle="#f2a31b";g.font="900 330px sans-serif";g.fillText(String(o.r),50,720);
  g.fillStyle="#1e3fae";g.font="900 100px sans-serif";g.fillText("TOP",60,560);
  g.fillStyle="#1e3fae";rr(g,60,760,200,70,35);g.fill();g.fillStyle="#fff";g.textAlign="center";g.font="800 40px sans-serif";g.textBaseline="middle";g.fillText(o.c,160,796);g.textBaseline="alphabetic";
  g.fillStyle="#f2a31b";rr(g,530,230,470,640,36);g.fill();
  g.save();g.shadowColor="rgba(0,0,0,.25)";g.shadowBlur=24;g.fillStyle="#fff";rr(g,510,210,470,640,36);g.fill();g.restore();
  ph(g,o,520,220,450,620,30);
  g.fillStyle="#111a3d";g.textAlign="left";fit(g,o.name,900,76,"900","sans-serif");g.fillText(o.name,60,960);
  foot(g,"#6b76a3")},
/* 4) حلقة ذهبية */
(g,o)=>{
  const gr=g.createRadialGradient(540,540,60,540,540,820);gr.addColorStop(0,"#1647c9");gr.addColorStop(.55,"#0b2380");gr.addColorStop(1,"#050c3a");g.fillStyle=gr;g.fillRect(0,0,1080,1080);
  g.fillStyle="rgba(120,160,255,.07)";[[180,330,150],[900,420,190],[820,800,120],[220,780,110]].forEach(c=>{g.beginPath();g.arc(c[0],c[1],c[2],0,7);g.fill()});
  g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle="#f6c453";g.font="900 60px sans-serif";g.fillText("TOP "+o.r+" · "+o.c+" MEMBER",540,222);
  const rg=g.createLinearGradient(260,300,820,820);rg.addColorStop(0,"#fff0a8");rg.addColorStop(.5,"#e0a82e");rg.addColorStop(1,"#fff0a8");
  g.strokeStyle=rg;g.lineWidth=9;g.beginPath();g.arc(540,560,272,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(540,560,292,0,7);g.stroke();g.beginPath();g.arc(540,560,254,0,7);g.stroke();
  g.save();g.beginPath();g.arc(540,560,246,0,7);g.clip();if(o.img)cover(g,o.img,294,314,492,492);else{g.fillStyle="#2a4fc4";g.fillRect(294,314,492,492);g.fillStyle="#fff";g.font="800 200px sans-serif";g.textBaseline="middle";g.fillText((o.name||"?")[0],540,560);g.textBaseline="alphabetic"}g.restore();
  g.fillStyle="#fff";g.font="800 42px sans-serif";g.textAlign="left";g.fillText(monEn(o.mo),60,700);g.textAlign="right";g.fillText("Dakahlia",1020,700);
  g.textAlign="center";fit(g,o.name,900,82,"900","sans-serif");g.fillStyle="#fff";g.fillText(o.name,540,925)},
/* 5) سبوت لايت */
(g,o)=>{
  g.fillStyle="#070a1c";g.fillRect(0,0,1080,1080);
  const bm=g.createLinearGradient(0,0,0,900);bm.addColorStop(0,"rgba(110,150,255,.38)");bm.addColorStop(1,"rgba(110,150,255,0)");g.fillStyle=bm;g.beginPath();g.moveTo(440,0);g.lineTo(640,0);g.lineTo(1000,900);g.lineTo(80,900);g.closePath();g.fill();
  g.textAlign="center";g.textBaseline="alphabetic";g.lineWidth=4;g.strokeStyle="rgba(255,255,255,.2)";g.font="900 420px sans-serif";g.strokeText("TOP",540,560);
  g.save();g.shadowColor="rgba(240,190,70,.55)";g.shadowBlur=40;g.fillStyle="#f2c14e";rr(g,300,214,480,580,36);g.fill();g.restore();
  ph(g,o,308,222,464,564,30);
  g.fillStyle="#f2c14e";g.font="900 150px sans-serif";g.textAlign="left";g.fillText(String(o.r),70,520);g.fillStyle="#fff";g.font="800 48px sans-serif";g.fillText(o.c,76,580);
  const pg=g.createLinearGradient(220,0,860,0);pg.addColorStop(0,"#f6d36a");pg.addColorStop(1,"#e2a52f");g.fillStyle=pg;rr(g,190,810,700,92,46);g.fill();
  g.fillStyle="#0a1130";g.textAlign="center";g.textBaseline="middle";fit(g,o.name,640,64,"900","sans-serif");g.fillText(o.name,540,857);g.textBaseline="alphabetic";
  g.fillStyle="#c9d3ff";g.font="700 34px sans-serif";g.fillText("BEST MEMBER · "+monEn(o.mo).toUpperCase(),540,945)},
/* 6) سداسي أزرق */
(g,o)=>{
  const gr=g.createLinearGradient(0,0,1080,1080);gr.addColorStop(0,"#1240c8");gr.addColorStop(1,"#061a66");g.fillStyle=gr;g.fillRect(0,0,1080,1080);
  g.fillStyle="rgba(255,255,255,.06)";g.beginPath();g.moveTo(0,300);g.lineTo(620,0);g.lineTo(1080,0);g.lineTo(1080,200);g.lineTo(300,1080);g.lineTo(0,1080);g.closePath();g.fill();
  g.fillStyle="rgba(242,193,78,.12)";g.beginPath();g.moveTo(1080,500);g.lineTo(1080,1080);g.lineTo(600,1080);g.closePath();g.fill();
  const hex=(cx,cy,R)=>{g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R)}g.closePath()};
  g.save();g.shadowColor="rgba(0,0,0,.4)";g.shadowBlur=30;hex(700,540,300);g.fillStyle="#f2c14e";g.fill();g.restore();
  g.save();hex(700,540,284);g.clip();if(o.img)cover(g,o.img,416,256,568,568);else{g.fillStyle="#2a4fc4";g.fillRect(416,256,568,568);g.fillStyle="#fff";g.font="800 220px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText((o.name||"?")[0],700,540)}g.restore();
  g.textBaseline="alphabetic";g.textAlign="left";g.fillStyle="#fff";g.font="900 120px sans-serif";g.fillText("TOP",56,400);
  g.fillStyle="#f2c14e";g.font="900 320px sans-serif";g.fillText(String(o.r),44,690);
  g.fillStyle="#f2c14e";rr(g,60,730,190,64,32);g.fill();g.fillStyle="#0a1130";g.textAlign="center";g.textBaseline="middle";g.font="900 38px sans-serif";g.fillText(o.c,155,762);g.textBaseline="alphabetic";
  g.fillStyle="#fff";g.textAlign="center";fit(g,o.name,900,78,"900","sans-serif");g.fillText(o.name,540,900);
  g.fillStyle="#c9d3ff";g.font="700 32px sans-serif";g.fillText("BEST MEMBER · "+monEn(o.mo).toUpperCase(),540,945)},
/* 7) نيون */
(g,o)=>{
  g.fillStyle="#04050d";g.fillRect(0,0,1080,1080);
  g.strokeStyle="rgba(90,200,255,.09)";g.lineWidth=2;for(let k=0;k<=1080;k+=60){g.beginPath();g.moveTo(k,0);g.lineTo(k,1080);g.stroke();g.beginPath();g.moveTo(0,k);g.lineTo(1080,k);g.stroke()}
  const gl=g.createRadialGradient(540,500,100,540,500,520);gl.addColorStop(0,"rgba(242,193,78,.28)");gl.addColorStop(1,"rgba(242,193,78,0)");g.fillStyle=gl;g.fillRect(0,0,1080,1080);
  g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle="#7fe3ff";g.font="800 42px sans-serif";g.fillText("BEST MEMBER OF "+monEn(o.mo).toUpperCase(),540,215);
  g.save();g.shadowColor="#f2c14e";g.shadowBlur=50;g.strokeStyle="#f2c14e";g.lineWidth=10;g.beginPath();g.arc(540,500,236,0,7);g.stroke();g.restore();
  g.save();g.beginPath();g.arc(540,500,226,0,7);g.clip();if(o.img)cover(g,o.img,314,274,452,452);else{g.fillStyle="#2a4fc4";g.fillRect(314,274,452,452);g.fillStyle="#fff";g.font="800 190px sans-serif";g.textBaseline="middle";g.fillText((o.name||"?")[0],540,500);g.textBaseline="alphabetic"}g.restore();
  g.save();g.shadowColor="#7fe3ff";g.shadowBlur=24;g.fillStyle="#fff";g.font="900 84px sans-serif";g.fillText("TOP "+o.r,540,815);g.restore();
  g.fillStyle="#f2c14e";g.font="800 44px sans-serif";g.fillText(o.c+" MEMBER",540,865);
  g.fillStyle="#fff";fit(g,o.name,900,66,"900","sans-serif");g.fillText(o.name,540,935)}
];

function render(){
  let h;NAV=null;
  if(S.recover)h=recoverView();
  else if(!session)h=loginView();
  else if(!loaded)h=`<div class="auth"><div class="box"><img class="crest" src="logo.png" alt="YLY"><p class="sub">جاري تحميل بياناتك…</p><div class="sk" style="height:14px;margin:18px auto 10px;width:70%"></div><div class="sk" style="height:14px;margin:0 auto;width:45%"></div></div></div>`;
  else if(!me){const st=S.signup;h=topbar()+`<div class="card"><b>${st==="rejected"?"تم رفض طلبك":"طلبك قيد المراجعة"}</b><p>${st==="rejected"?"تواصل مع الإدارة لو فيه خطأ.":st==="pending"?"تم استلام طلب تسجيلك، وهيتفعّل حسابك أول ما الإدارة توافق عليه.":(S.msg?esc(S.msg):"الإيميل ده مش مسجل عند الأدمن. كلّمه عشان يضيفك ثم سجل دخول تاني.")}</p><button class="g" onclick="refresh()">تحديث</button></div>`}
  else if(pushNeeded())h=pushGateView();
  else if(!isAdm()&&!me.avatar_url)h=avatarGate();
  else if(S.tab==="forms"&&window.formsAllowed&&formsAllowed())h=topbar()+tabBar((window.NAV_LAST||[]).filter(x=>x[0]!=="forms").slice())+formsView();
  else if(isAdm())h=adminView();
  else if(isMgr())h=mgrView();
  else if(isBoardAcc())h=topbar()+tabBar([["bcom","📊 تقييمات لجنتي"],["me","حسابي"],["leaders","👥 مسؤولو اللجنة"]].concat(tkTab(),dTab(),evTab(),phTab(),ctTabs(),tecTab()))+(S.tab==="chat"?"":S.tab==="me"?memberView(me,true):S.tab==="leaders"?leadersView(me.committee):S.tab==="tasks"?tasksView():S.tab==="events"&&evOk()?eventsView():S.tab==="designs"&&canDesign()?designsView():S.tab==="photos"&&canDesign()?photosView():S.tab==="albums"&&canDesign()?albumsView():S.tab==="cards"&&ctOk()?cardsView():S.tab==="tec"&&isSMHead()?tecView():bcomView());
  else h=topbar()+tabBar([["me","حسابي"],["leaders","👥 مسؤولو اللجنة"]].concat(tkTab(),dTab(),evTab(),phTab(),ctTabs(),tecTab()))+(S.tab==="chat"?"":S.tab==="tec"&&isSMHead()?tecView():S.tab==="leaders"?leadersView(me.committee):S.tab==="tasks"?tasksView():S.tab==="events"&&evOk()?eventsView():S.tab==="designs"&&canDesign()?designsView():S.tab==="photos"&&canDesign()?photosView():S.tab==="albums"&&canDesign()?albumsView():S.tab==="cards"&&ctOk()?cardsView():memberView(me,true));
  const ok=!!(S.modal&&me&&(isAdm()||(canDesign()&&["photo","album","albadd","albedit","albphoto"].includes(S.modal.t))||(isAdm()&&["bdayadd","bdayimp"].includes(S.modal.t))||(isMgr()&&["rec","view","hist"].includes(S.modal.t))||(S.modal.t==="warn"&&myWarnCom().length>0)||S.modal.t==="myedit"||(canScan()&&["ckhost","rpimp"].includes(S.modal.t))||(isBoardAcc()&&["view","hist"].includes(S.modal.t))));
  const navH=navHtml(),key=[session?1:0,loaded?1:0,me?me.id:0,S.tab,S.recover?1:0,S.signup||"",pushNeeded()?1:0].join("|"),same=key===RKEY&&!S.hard;RKEY=key;S.hard=false;
  const app=$("#app"),mdl=$("#mdl"),y=window.scrollY,mc0=mdl.querySelector(".card"),my=mc0?mc0.scrollTop:0;
  if(same&&app.firstElementChild&&!app.querySelector(".sk")){try{morphInto(app,h)}catch(e){console.error(e);app.innerHTML=h}}
  else{app.innerHTML=h;app.classList.remove("pg-in");void app.offsetWidth;app.classList.add("pg-in")}
  try{morphInto($("#nv"),navH)}catch(e){$("#nv").innerHTML=navH}
  const mk=JSON.stringify([ok?S.modal:null,!!S.more&&!!navH,!!S.nt]);let mh="";if(ok)try{mh=modal()||""}catch(e){console.error(e);S.modal=null;setTimeout(()=>toast("حصل خطأ في فتح النافذة: "+e.message,"bad"),0)}
  mdl.innerHTML=mh+moreHtml()+ntHtml();
  if(mk===MKEY){const o=mdl.querySelector(".ov");if(o)o.classList.add("still")}MKEY=mk;
  if(loaded&&me&&!HINIT){HINIT=true;try{history.replaceState({tab:S.tab},"")}catch(e){}}
  {const ov=!!(ok||(S.more&&navH)||S.nt);if(ov&&!OVH){OVH=true;try{history.pushState({ov:1},"")}catch(e){}}else if(!ov&&OVH){OVH=false;_ign++;try{history.back()}catch(e){_ign--}}}
  document.body.classList.toggle("hasSb",!!(NAV&&me&&session));try{morphInto($("#sb"),sideHtml())}catch(e){$("#sb").innerHTML=sideHtml()}
  const nc=mdl.querySelector(".card");if(nc&&my)nc.scrollTop=my;
  window.scrollTo(0,same?y:(SCR[S.tab]||0));CURT=S.tab;_rn=true;setTimeout(()=>{_rn=false},80);
  if(session&&me&&S.tab==="designs"&&canDesign()){if(!TPL_OK){TPL_OK=true;loadTpl().then(render)}if(!isAdm()&&D.dr===undefined)drLoad();setTimeout(()=>{dDrawAll();drawPresets()},0)}
  if(session&&me&&S.tab==="tasks"&&!(D.tk&&D.tk.ok)&&!TK_LOAD){TK_LOAD=true;loadTk().finally(()=>{TK_LOAD=false})}
  if(session&&me&&!(D.ax&&D.ax.ok)&&!AX_LOAD){AX_LOAD=true;loadAx().finally(()=>{AX_LOAD=false})}
  if(session&&me&&isAdm()&&S.tab==="mod"&&!(D.md&&D.md.ok)&&!MD_LOAD){MD_LOAD=true;loadMd().finally(()=>{MD_LOAD=false})}
  if(session&&me&&isAdm()&&S.tab==="bello"&&!(D.bl&&D.bl.ok)&&!BL_LOAD){BL_LOAD=true;loadBl().finally(()=>{BL_LOAD=false})}
  if(session&&me&&loaded&&!PUSH_SYNC&&"Notification" in window&&Notification.permission==="granted"){PUSH_SYNC=true;pushSubscribe().catch(e=>console.warn("push",e))}
  if(ok&&S.modal.t==="rec")fillRec(S.modal.id);
  if(ok&&S.modal.t==="mem")applyMemDraft();
  try{if(ok&&["rec","mem"].includes(S.modal.t))localStorage.setItem("tm-open-modal",JSON.stringify(S.modal));else if(!S.modal)localStorage.removeItem("tm-open-modal")}catch(e){}
  window.chtOnRender&&chtOnRender();window.fmOnRender&&fmOnRender();
}

/* ===== v2: تنقل أسهل (بحث شامل / سايدبار / تثبيت / رجوع) ===== */
const SCR={};let CURT=null,_rn=false,OVH=false,_ign=0,HINIT=false;
addEventListener("scroll",()=>{if(!_rn&&CURT)SCR[CURT]=window.scrollY},{passive:true});
addEventListener("popstate",e=>{
  if(_ign>0){_ign--;return}
  if(S.blt||S.mdt){S.blt=null;S.mdt=null;D.blTh=null;D.mdTh=null;render();return}
  if(OVH){OVH=false;S.more=false;S.nt=false;if(S.modal)closeM();else render();return}
  const t=e.state&&e.state.tab;
  if(t&&NAV&&NAV.some(x=>x[0]===t)&&t!==S.tab){S.tab=t;S.more=false;render()}
});
const emptyCard=(ic,t,sub,btn,go)=>`<div class="card" style="text-align:center;padding:22px 16px"><div style="font-size:34px">${ic}</div><b>${t}</b>${sub?`<div class="mu" style="margin:4px 0 0">${sub}</div>`:""}${btn?`<button class="g" style="margin-top:12px" onclick="${go}">${btn}</button>`:""}</div>`;
const skel=(n=3)=>Array.from({length:n},()=>'<div class="sk" style="height:72px;margin-bottom:10px"></div>').join("");
function pinTog(id){const[main]=navSplit();let a=main.slice();if(a.includes(id))a=a.filter(x=>x!==id);else{if(a.length>=4){toast("أقصى حاجة 4 تابات مثبّتة — شيل واحدة الأول","bad");return}a.push(id)}try{localStorage.setItem("tm-pins:"+(me&&me.id),JSON.stringify(a))}catch(e){}render()}
/* ---- سايدبار للشاشات الكبيرة ---- */
function sideHtml(){
  if(!NAV||!me)return"";const ids=NAV.map(t=>t[0]),pend=isAdm()?D.signups.filter(s=>s.status==="pending").length:0;
  const lbl=id=>{const t=NAV.find(x=>x[0]===id);return NLB[id]||(MM_EXTRA[id]||[])[1]||(t&&t[1])||id},ico=id=>NI[id]||(MM_EXTRA[id]||[])[0]||"•";
  const item=id=>`<button class="sbi ${S.tab===id?"on":""}" onclick="navGo('${id}')"><i>${ico(id)}</i><span>${esc(lbl(id))}</span>${id==="chat"?(window.chtBadgeHtml?chtBadgeHtml():""):""}${id==="req"&&pend?`<em>${pend}</em>`:""}</button>`;
  let h="";
  if(isAdm()){const used=new Set(["home","chat"]);h+=item("home")+(ids.includes("chat")?item("chat"):"");MM_GROUPS.forEach(([t,L])=>{const l=L.filter(id=>ids.includes(id)&&!used.has(id));l.forEach(id=>used.add(id));if(l.length)h+=`<div class="sbh">${t}</div>`+l.map(item).join("")});const o=ids.filter(id=>!used.has(id));if(o.length)h+=`<div class="sbh">أخرى</div>`+o.map(item).join("")}
  else h+=ids.map(item).join("");
  h+=`<div class="sbh">⚡ أدوات</div><button class="sbi" onclick="gsOpen()"><i>🔍</i><span>بحث <kbd>Ctrl K</kbd></span></button><button class="sbi" onclick="S.more=true;render()"><i>☰</i><span>إجراءات وإعدادات</span></button>`;
  return`<div class="sbx">${h}</div>`}
/* ---- بحث شامل ---- */
function gsOpen(){if(!me||!NAV||document.getElementById("gs"))return;
  const d=document.createElement("div");d.id="gs";d.className="ov gs";d.onclick=e=>{if(e.target===d)gsClose()};
  d.innerHTML=`<div class="card"><input id="gsq" type="search" placeholder="🔍 ابحث عن عضو أو صفحة…" autocomplete="off" oninput="gsRun(this.value)" onkeydown="gsKey(event)"><div id="gsr" style="margin-top:6px"></div></div>`;
  document.body.appendChild(d);gsRun("");setTimeout(()=>{const i=document.getElementById("gsq");if(i)i.focus()},30)}
function gsClose(){const d=document.getElementById("gs");if(d)d.remove()}
function gsKey(e){if(e.key==="Escape"){gsClose();return}if(e.key==="Enter"){const f=document.querySelector("#gsr [data-go]");if(f){e.preventDefault();f.click()}}}
function gsMem(id,t){gsClose();S.modal={t,id};render()}
function gsPage(id){gsClose();navGo(id)}
function gsRun(v){
  const box=document.getElementById("gsr");if(!box)return;const q=impNorm(v||"");
  const pool=isAdm()?D.members:(isMgr()?myFollows():[]);
  const ms=q?pool.filter(m=>impNorm((m.name||"")+" "+(m.committee||"")+" "+(m.role||"")).includes(q)).slice(0,8):[];
  const pg=(NAV||[]).filter(t=>!q||impNorm(t[1]+" "+(NLB[t[0]]||"")).includes(q)).slice(0,q?6:9);
  const B="padding:4px 9px;font-size:12px;border-radius:8px";let first=true;const go=()=>{if(first){first=false;return" data-go=\"1\""}return""};
  let h="";
  if(ms.length)h+=`<div class="gsh">👥 أعضاء</div>`+ms.map(m=>`<div class="lb gsm" style="gap:8px"><span style="display:flex;gap:8px;align-items:center;flex:1;min-width:0;cursor:pointer"${go()} onclick="gsMem('${m.id}','view')">${avatar(m)}<span style="flex:1;min-width:0"><b style="font-size:14px">${esc(nm(m.name))}</b><div class="mu" style="font-size:11.5px">${esc(m.role||"")} · ${esc(m.committee)}</div></span>${gpill(m)}</span><button class="g" style="${B}" onclick="gsMem('${m.id}','rec')">+ تقييم</button><button class="g" style="${B}" onclick="gsMem('${m.id}','hist')">الشهور</button>${isAdm()?`<button class="g" style="${B}" onclick="gsMem('${m.id}','mem')">تعديل</button>`:""}</div>`).join("");
  if(pg.length)h+=`<div class="gsh">صفحات</div>`+pg.map(t=>`<div class="lb gsp"${go()} onclick="gsPage('${t[0]}')"><span style="font-size:20px;width:26px;text-align:center">${NI[t[0]]||(MM_EXTRA[t[0]]||[])[0]||"•"}</span><span style="flex:1">${esc(NLB[t[0]]||(MM_EXTRA[t[0]]||[])[1]||t[1])}</span></div>`).join("");
  box.innerHTML=h||'<p class="mu" style="margin:10px 4px">مفيش نتايج.</p>'}
document.addEventListener("keydown",e=>{
  const a=document.activeElement,typing=a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();gsOpen()}
  else if(e.key==="/"&&!typing&&me&&!document.getElementById("gs")){e.preventDefault();gsOpen()}
  else if(e.key==="Escape"&&document.getElementById("gs"))gsClose()});

/* ===== v2: شكل + إضافات ===== */
const GC={A:"#34d399",B:"#22d3ee",C:"#fbbf24",D:"#fb923c",F:"#f87171"};
const gbd=m=>{const g=grade(score(m));return g?`border-inline-start:4px solid ${GC[g]};`:""};
const tview=()=>{if(S.tv)return S.tv==="table";try{return localStorage.getItem("tm-tview")==="table"}catch(e){return false}};
function setTv(v){S.tv=v;try{localStorage.setItem("tm-tview",v)}catch(e){}render()}
const tvSeg=()=>`<div class="row" style="gap:6px;margin:0 0 8px"><span class="mu">العرض:</span><button class="g chip ${!tview()?"on":""}" style="padding:4px 12px;font-size:13px" onclick="setTv('cards')">▦ كروت</button><button class="g chip ${tview()?"on":""}" style="padding:4px 12px;font-size:13px" onclick="setTv('table')">☰ جدول</button></div>`;
const gPill=g=>g?`<span class="pill ${"AB".includes(g)?"up":g==="C"?"st":"dn"}">${g}</span>`:"—";
function mlistTable(L){
  const B="padding:4px 9px;font-size:12px;border-radius:8px";
  return`<div class="attw"><table class="att tb"><tr>${["الاسم","اللجنة","الدور","الدرجة","التقدير","التغير","إنذارات",""].map(h=>`<th>${h}</th>`).join("")}</tr>${L.map(m=>{const w=wc(m);return`<tr data-mid="${m.id}" style="cursor:pointer;${gbd(m)}" onclick="S.modal={t:'view',id:'${m.id}'};render()"><td class="s"><span style="display:flex;gap:8px;align-items:center">${avatar(m)}<b>${esc(nm(m.name))}</b>${axBadge(m)}</span></td><td>${esc(m.committee)}</td><td>${esc(m.role||"")}</td><td><b>${score(m)}</b><span class="mu">/${maxS(m.committee)}</span></td><td>${gPill(grade(score(m)))}</td><td>${months(m).length?trend(delta(m)):"—"}</td><td>${w?`<span class="pill dn">⚠️ ${w}</span>`:"—"}</td><td onclick="event.stopPropagation()"><button class="g" style="${B}" onclick="S.modal={t:'rec',id:'${m.id}'};render()">+ تقييم</button> <button class="g" style="${B}" onclick="S.modal={t:'hist',id:'${m.id}'};render()">الشهور</button>${isAdm()?` <button class="g" style="${B}" onclick="S.modal={t:'mem',id:'${m.id}'};render()">تعديل</button>`:""}</td></tr>`}).join("")}</table></div>`}
/* ---- تنبيه التقييمات الناقصة ---- */
function hrLate(mo){
  const by={};D.follows.forEach(f=>{(by[f.manager_id]=by[f.manager_id]||[]).push(f.member_id)});const out=[];
  for(const id in by){const g=D.members.find(x=>x.id===id);if(!g)continue;const L=by[id].map(i=>D.members.find(x=>x.id===i)).filter(x=>x&&x.role!=="Board"),miss=L.filter(x=>!(x.rec&&x.rec[mo]));if(miss.length)out.push({g,miss,total:L.length})}
  return out.sort((a,b)=>b.miss.length-a.miss.length)}
function lateCard(){const mo=curMonth();if(!isAdm())return"";const late=hrLate(mo);if(!late.length)return`<div class="card"><b>✓ كل الـHR كمّلوا تقييمات ${ml(mo)}</b></div>`;
  const n=late.reduce((a,x)=>a+x.miss.length,0);
  return`<div class="card" style="border-color:var(--warn)"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>⏳ ${late.length} HR لسه ما كمّلوش تقييمات ${ml(mo)} (${n} عضو ناقص)</span><button class="g" style="padding:5px 12px;font-size:13px" onclick="navGo('hr',1)">عرض</button></div>${isAdm()?lateWa(late,mo):""}</div>`}
function lateSummary(mo){const late=hrLate(mo);
  if(!late.length)return`<div class="card"><b>✓ كل الـHR كمّلوا تقييمات ${ml(mo)}</b></div>`;
  const n=late.reduce((a,x)=>a+x.miss.length,0);
  return`<div class="card" style="border-color:var(--warn)"><div class="row" style="flex-wrap:wrap"><b style="flex:1;min-width:180px">⏳ ${late.length} HR ناقص عندهم تقييمات (${n} عضو)</b><button onclick="sendReminders('${mo}')">🔔 ذكّر المتأخرين</button></div></div>`}
async function sendReminders(mo){
  const late=hrLate(mo);if(!late.length)return;
  if(!confirm("هتبعت تذكير لـ "+late.length+" HR إن تقييمات "+ml(mo)+" ناقصة؟"))return;
  const r=await sb.rpc("send_hr_reminders",{p_month:mo});
  if(r.error)return alert("تعذر الإرسال: "+r.error.message+"\nشغّل ملف patch_reminders.sql في Supabase الأول.");
  toast("اتبعت التذكير لـ "+(r.data??late.length)+" HR ✓","ok")}
/* ---- جدول مقارنة الشهور في صفحة العضو ---- */
function monthsCmp(m){
  const ks=months(m).slice(-6);if(ks.length<2)return"";const mx=maxS(m.committee);
  return`<div style="margin-top:10px">${ks.slice().reverse().map(k=>{const sc=mscore(m.rec[k],m.committee),pk=ks[ks.indexOf(k)-1],d=pk?Math.round((sc-mscore(m.rec[pk],m.committee))*10)/10:null;
    return`<div class="lb" style="padding:6px 0"><span style="flex:1"><b>${ml(k)}</b></span><span>${sc}<span class="mu">/${mx}</span></span>${gPill(grade(sc))}${isAdm()&&d!=null?`<span class="pill ${d>0?"up":d<0?"dn":"st"}" style="min-width:52px;text-align:center">${d>0?"↗ +"+d:d<0?"↘ "+d:"➡ 0"}</span>`:""}</div>`}).join("")}</div>`}
/* ---------- رسالة جماعية من الأدمن ---------- */
async function bcLoad(){const r=await sb.from("broadcasts").select("*").order("created_at",{ascending:false}).limit(20);D.bcl=r.error?[]:(r.data||[]);S.bcErr=r.error?r.error.message:null;S.bcLoaded=1;render()}
function bcTog(c){const b=S.bc=S.bc||{t:[],title:"",body:""};b.t=c==="ALL"?(b.t.includes("ALL")?[]:["ALL"]):(b.t.includes(c)?b.t.filter(x=>x!==c):b.t.filter(x=>x!=="ALL").concat(c));render()}
const bcCount=t=>D.members.filter(m=>m.user_id&&(t.includes("ALL")||t.includes(m.committee))).length;
function bcView(){
  if(!S.bcLoaded){S.bcLoaded=1;bcLoad()}
  const b=S.bc=S.bc||{t:[],title:"",body:""},n=bcCount(b.t);
  const chip=c=>`<button type="button" class="g chip ${b.t.includes(c)?"on":""}" onclick="bcTog('${c}')">${c==="ALL"?"كل الأعضاء":esc(c)} <span class="mu">${bcCount([c])}</span></button>`;
  const hist=(D.bcl||[]).map(x=>`<div class="lb" style="flex-wrap:wrap"><div style="flex:1;min-width:0"><b>${esc(x.title)}</b><div class="mu" style="font-size:13px;white-space:pre-wrap">${esc(x.body)}</div><div class="mu" style="font-size:11.5px;margin-top:2px">${(x.targets||[]).includes("ALL")?"كل الأعضاء":(x.targets||[]).map(esc).join(" + ")} · وصلت لـ ${x.sent_count} · ${ntAgo(x.created_at)}</div></div></div>`).join("");
  return`<div class="card"><b>📣 رسالة جماعية</b><p class="mu" style="margin:4px 0 8px">بتوصل للأعضاء كإشعار في الموقع (وكتنبيه على الجهاز لو مفعّلينه). اكتب نص الرسالة واختار مين يستلمها.</p>
  <label>العنوان (اختياري)</label><input maxlength="80" value="${esc(b.title)}" oninput="S.bc.title=this.value" placeholder="رسالة من الإدارة">
  <label>نص الرسالة</label><textarea rows="5" maxlength="1000" oninput="S.bc.body=this.value;const c=$('#bcn');if(c)c.textContent=this.value.length+'/1000'" placeholder="اكتب الرسالة هنا">${esc(b.body)}</textarea><div class="mu" style="font-size:11px" id="bcn">${(b.body||"").length}/1000</div>
  <label>تبعتها لـ</label><div class="row">${["ALL",...COM].map(chip).join("")}</div>
  <div class="mu" style="margin:8px 0">هتوصل لـ <b>${n}</b> عضو (اللي ليهم حساب على الموقع).</div>
  <p class="err" id="bcm">${S.bcErr?esc(S.bcErr):""}</p>
  <button onclick="bcSend()" ${n?"":"disabled"}>📣 إرسال</button></div>
  ${hist?`<div class="card"><b>آخر الرسائل</b>${hist}</div>`:""}`}
async function bcSend(){
  const b=S.bc||{},m=$("#bcm"),body=(b.body||"").trim();
  if(!body){m.textContent="اكتب نص الرسالة";return}
  if(!(b.t||[]).length){m.textContent="اختار اللجنة أو كل الأعضاء";return}
  const n=bcCount(b.t);if(!confirm("هتبعت الرسالة دي لـ "+n+" عضو. متأكد؟"))return;
  const r=await sb.rpc("broadcast_send",{p_title:(b.title||"").trim(),p_body:body,p_targets:b.t});
  if(r.error){m.textContent=r.error.message;return}
  toast("اتبعتت لـ "+r.data.count+" عضو ✓","ok");S.bc={t:[],title:"",body:""};await bcLoad()}

/* ---------- لوحة جاهزية الإعلان ---------- */
function annReady(k){S.modal={t:"annready",k};if(!S.ssLoaded)loadSS();render()}
function annChecks(k){
  const C=[],mem=D.members.filter(m=>m.role!=="Board"),nmH=m=>esc(nm2(m.name)),td=today();
  const byCom=L=>{const g={};L.forEach(m=>(g[m.committee]=g[m.committee]||[]).push(m));return Object.entries(g).map(([c,a])=>`<b>${esc(c)}</b> (${a.length}): ${a.slice(0,25).map(nmH).join("، ")}${a.length>25?" …":""}`)};
  const miss=mem.filter(m=>!(m.rec&&m.rec[k]));
  C.push({lvl:miss.length?"bad":"ok",t:"تقييم الشهر",ok:"كل الأعضاء ليهم تقييم للشهر ده",s:miss.length+" عضو من غير تقييم للشهر",L:byCom(miss)});
  const rr=m=>m.rec&&m.rec[k],man=m=>rr(m)&&rr(m).man!=null;
  const part=mem.filter(m=>rr(m)&&!man(m)&&(rr(m).int==null||rr(m).car==null));
  C.push({lvl:part.length?"warn":"ok",t:"التفاعل والتدرج",ok:"التفاعل والتدرج مسجّلين للكل",s:part.length+" عضو لسه التفاعل أو التدرج بتاعهم ما اتسجّلش",L:byCom(part)});
  const tec=mem.filter(m=>m.committee==="SM"&&rr(m)&&!man(m)&&rr(m).tec==null);
  if(mem.some(m=>m.committee==="SM"))C.push({lvl:tec.length?"bad":"ok",t:"TEC (لجنة SM)",ok:"درجة TEC مسجّلة لكل أعضاء SM",s:tec.length+" عضو من SM درجة TEC بتاعتهم ناقصة",L:byCom(tec)});
  const evs=D.ev.filter(e=>evMo(e.d)===k&&!tkIsTask(e)),past=evs.filter(e=>e.d<=td),fut=evs.filter(e=>e.d>td);
  const ap=e=>mem.filter(m=>evApplies(e,m)),marked=e=>new Set(D.att.filter(a=>a.event_id===e.id).map(a=>a.member_id));
  const none=past.filter(e=>!marked(e).size&&ap(e).length);
  C.push({lvl:none.length?"warn":"ok",t:"أحداث من غير أي تسجيل حضور",ok:"كل الأحداث اللي عدّت فيها تسجيل",s:none.length+" حدث عدّى وما اتسجّلش فيه حضور لحد",L:none.map(e=>`${esc(e.title)} · ${fmtD(e.d)} · ${(e.committees||[]).length?e.committees.map(esc).join(" + "):"كل اللجان"}`)});
  const part2=past.map(e=>{const mk=marked(e),a=ap(e),u=a.filter(m=>!mk.has(m.id)).length;return{e,u,n:a.length,mk:mk.size}}).filter(x=>x.mk&&x.u);
  if(part2.length)C.push({lvl:"info",t:"أحداث فيها أعضاء لسه من غير تسجيل",s:"اللي مش متسجّل مش بيتحسب عليه حاجة (زي الغياب)",L:part2.slice(0,15).map(x=>`${esc(x.e.title)} · ${fmtD(x.e.d)} — ${x.u} من ${x.n} من غير تسجيل`)});
  if(fut.length)C.push({lvl:"info",t:"أحداث لسه ما حصلتش",s:fut.length+" حدث في الشهر ده تاريخه لسه جاي، فنتايجه مش هتتحسب لحد ما يحصل",L:fut.map(e=>`${esc(e.title)} · ${fmtD(e.d)}`)});
  const tks=D.ev.filter(e=>tkIsTask(e)&&evMo(e.d)===k).map(e=>({e,n:tkSubs().filter(s=>s.event_id===e.id&&s.state==="pending"&&tkHas(s)).length})).filter(x=>x.n);
  C.push({lvl:tks.length?"warn":"ok",t:"تسليمات تاسكات مستنية مراجعة",ok:"مفيش تسليمات متعلّقة",s:tks.reduce((a,x)=>a+x.n,0)+" تسليم لسه ما اتراجعش",L:tks.map(x=>`${esc(x.e.title)} — ${x.n} تسليم`)});
  const ss=Object.values(D.ss||{}).filter(s=>s.token&&s.enabled!==false);
  if(ss.length){const bad=ss.map(s=>{const a=s.last_seen?Date.now()-new Date(s.last_seen):null;return a==null?`${esc(s.committee)}: الشيت عمره ما اتصل بالموقع`:a>30*60000?`${esc(s.committee)}: الشيت واقف ${ssAgo(s.last_seen)}`:null}).filter(Boolean);
    C.push({lvl:bad.length?"warn":"ok",t:"مزامنة الشيتات",ok:"كل الشيتات متصلة",s:bad.length+" شيت مش بيتصل بالموقع",L:bad})}
  const pend=D.signups.filter(s=>s.status==="pending").length,chg=(D.chg||[]).filter(x=>x.status==="pending").length;
  if(pend||chg)C.push({lvl:"info",t:"طلبات معلّقة عندك",s:(pend?pend+" طلب تسجيل":"")+(pend&&chg?" و":"")+(chg?chg+" طلب تعديل بيانات":""),L:[]});
  return C}
function annReadyHtml(){
  const k=S.modal.k,C=annChecks(k),bad=C.filter(c=>c.lvl==="bad").length,warn=C.filter(c=>c.lvl==="warn").length;
  const col={bad:"var(--bad)",warn:"var(--warn)",info:"var(--bd)",ok:"var(--ok)"},ic={bad:"❌",warn:"⚠️",info:"ℹ️",ok:"✅"};
  return`<div class="ov"><div class="card" style="max-height:92vh;overflow:auto"><div class="row" style="justify-content:space-between"><b style="font-size:17px">🧭 جاهزية إعلان ${ml(k)}</b><button class="g ico" onclick="closeM()">✕</button></div>
  <div class="row" style="margin:8px 0"><span class="pill ${bad?"dn":warn?"st":"up"}">${bad?bad+" مشكلة"+(warn?" و"+warn+" ملاحظة":""):warn?warn+" ملاحظة":"جاهز للإعلان ✓"}</span>${D.ann.includes(k)?'<span class="pill st">الشهر ده معلن بالفعل</span>':""}</div>
  ${C.map(c=>`<div class="card" style="padding:10px;margin:8px 0;border-color:${col[c.lvl]}"><b>${ic[c.lvl]} ${c.t}</b><div class="mu" style="font-size:13px">${c.lvl==="ok"?c.ok:c.s}</div>${c.L&&c.L.length?`<details style="margin-top:6px"><summary style="cursor:pointer;font-size:13px">التفاصيل (${c.L.length})</summary>${c.L.map(x=>`<div style="font-size:13px;margin-top:6px">${x}</div>`).join("")}</details>`:""}</div>`).join("")}
  <div class="row" style="margin-top:12px"><button class="${bad?"d":""}" onclick="S.modal=null;announce('${k}',true)">${bad||warn?"📢 إعلان رغم الملاحظات":"📢 إعلان الآن"}</button><button class="g" onclick="closeM()">رجوع</button></div></div></div>`}

/* ---------- سجل تعديلات العضو (خط زمني) ---------- */
async function histLog(id,f){S.hlog={id,rows:null,f:f||"all"};render();
  const r=await sb.from("audit_log").select("*").eq("target_id",id).in("tbl",["records","warnings","members","follows","task_subs"]).order("id",{ascending:false}).limit(150);
  S.hlog={id,f:f||"all",rows:r.error?[]:(r.data||[]),err:r.error?r.error.message:null};render()}
const hlSrc=e=>/^Google Sheet/.test(e.actor_name||"")?["📊 الشيت","up"]:e.actor_name?["👤 الموقع","st"]:["⚙ النظام","st"];
const hlDay=t=>new Date(t).toLocaleDateString(LOC,{weekday:"long",day:"numeric",month:"long"});
function histLogHtml(m){
  const h=S.hlog&&S.hlog.id===m.id?S.hlog:null;
  if(!h)return`<button class="g" style="margin-top:10px;width:100%" onclick="histLog('${m.id}')">🕘 سجل التعديلات (مين عدّل وإمتى)</button>`;
  if(!h.rows)return`<div style="margin-top:10px">${skel(2)}</div>`;
  const f=h.f||"all",rows=h.rows.filter(e=>f==="all"||(f==="records"?e.tbl==="records":f==="warnings"?e.tbl==="warnings":!["records","warnings"].includes(e.tbl)));
  const sc=e=>e.action==="delete"&&e.old_data&&e.tbl==="records"?`<div class="mu">كان ${mscore(e.old_data,m.committee)}</div>`:auScore(e);
  let last="",out="";
  rows.forEach(e=>{const d=String(e.at).slice(0,10);if(d!==last){last=d;out+=`<div class="mu" style="margin:12px 0 2px;font-weight:700">${hlDay(e.at)}</div>`}
    const[sl,sk]=hlSrc(e);
    out+=`<div style="display:flex;gap:10px;margin:0"><div style="display:flex;flex-direction:column;align-items:center"><span style="width:10px;height:10px;border-radius:50%;background:var(--pr);margin-top:6px"></span><span style="flex:1;width:2px;background:var(--bd)"></span></div><div style="flex:1;min-width:0;padding:2px 0 12px"><div style="font-size:13px">${esc(e.summary||"")}</div><div class="row" style="gap:6px;margin-top:3px"><span class="pill ${sk}" style="font-size:10.5px">${sl}</span>${e.auto?'<span class="pill st" style="font-size:10.5px">⚙ تلقائي</span>':""}<span class="mu" style="font-size:11.5px">${esc(e.actor_name||"النظام")} · ${auTime(e.at)}</span></div>${sc(e)}</div></div>`});
  const chips=[["all","الكل"],["records","التقييمات"],["warnings","الإنذارات"],["other","بيانات العضو"]];
  return`<div style="margin-top:12px"><b>🕘 سجل التعديلات</b>${h.err?`<p class="err">${esc(h.err)}</p>`:""}<div class="row" style="margin:8px 0">${chips.map(([v,l])=>`<button class="g chip ${f===v?"on":""}" style="padding:4px 10px;font-size:12px" onclick="S.hlog.f='${v}';render()">${l}</button>`).join("")}</div>${out||'<p class="mu" style="margin:6px 0 0">مفيش تعديلات مسجّلة.</p>'}</div>`}

/* ---------- ساعة الحدث + تشغيل التذكيرات ---------- */
const tmLocal=iso=>{const d=new Date(iso);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const tmFmt=iso=>{const d=new Date(iso),h=d.getHours(),m=String(d.getMinutes()).padStart(2,"0");return(h%12||12)+":"+m+" "+(h<12?"ص":"م")};
/* أي حد فاتح الموقع بيشغّل فحص التذكيرات كل 5 دقايق (احتياطي لو pg_cron مش متفعّل) */
setInterval(()=>{if(!document.hidden&&me&&loaded)sb.rpc("send_event_reminders").then(()=>{},()=>{})},300000);

/* ---- تقرير شهري للجان ---- */
function prevMonthKey(k){const[y,m]=k.split("-").map(Number),d=new Date(Date.UTC(y,m-2,1));return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")}
const rd1=x=>Math.round(x*10)/10;
function comStats(c,mo){
  const pk=prevMonthKey(mo),L=D.members.filter(m=>m.committee===c&&(c==="Board"||m.role!=="Board"));
  const rows=L.filter(m=>m.rec&&m.rec[mo]).map(m=>{const sc=mscore(m.rec[mo],c),pv=m.rec[pk]?mscore(m.rec[pk],c):null;return{m,sc,pv,d:pv==null?null:rd1(sc-pv),g:grade(sc),w:D.warn.filter(x=>x.member_id===m.id).length}}).sort((a,b)=>b.sc-a.sc);
  const pvs=L.filter(m=>m.rec&&m.rec[pk]).map(m=>mscore(m.rec[pk],c)),dist={A:0,B:0,C:0,D:0,F:0};rows.forEach(r=>{if(dist[r.g]!=null)dist[r.g]++});
  return{c,L,rows,miss:L.filter(m=>!(m.rec&&m.rec[mo])),avg:rows.length?rd1(rows.reduce((a,r)=>a+r.sc,0)/rows.length):null,pavg:pvs.length?rd1(pvs.reduce((a,b)=>a+b,0)/pvs.length):null,dist,mx:maxS(c)}}
function comReportCard(){
  const ks=[...new Set(D.members.flatMap(m=>months(m)))].sort().reverse();if(!ks.length)return"";
  const mo=ks.includes(S.crm)?S.crm:ks[0],cs=["all",...comms()],cc=cs.includes(S.crc)?S.crc:"all";
  return`<div class="card"><b>📄 تقرير شهري للجان</b><div class="row" style="gap:8px;margin:8px 0;flex-wrap:nowrap"><select onchange="S.crm=this.value;render()">${ks.map(k=>`<option value="${k}" ${k===mo?"selected":""}>${ml(k)}</option>`).join("")}</select><select onchange="S.crc=this.value;render()">${cs.map(c=>`<option value="${esc(c)}" ${c===cc?"selected":""}>${c==="all"?"كل اللجان":esc(c)}</option>`).join("")}</select></div><div class="row"><button onclick="comReport('pdf')">📄 PDF</button><button class="g" onclick="comReport('csv')">⬇ Excel (CSV)</button></div></div>`}
function openPrintDoc(title,body){
  if(window.TRN){const _t=document.createElement("div");_t.innerHTML=body;TRN(_t);body=_t.innerHTML;title=TR(title)}
  const css=[...document.querySelectorAll("style")].map(x=>x.textContent).join("\n");
  const doc=`<!doctype html><html lang="${LANG}" dir="${LANG==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}
html,body{background:#fff!important;color:#141a2e;min-height:0}#rpt{display:block!important;padding:4px}.ft{display:none}</style></head><body><div id="rpt" dir="${LANG==='ar'?'rtl':'ltr'}" style="font-family:'Segoe UI',Tahoma,'Noto Sans Arabic',sans-serif">${body}</div><script>addEventListener("load",function(){setTimeout(function(){print()},300)})<\/script></body></html>`;
  const pw=window.open("","_blank");if(pw){pw.document.open();pw.document.write(doc);pw.document.close();return}
  const f=document.createElement("iframe");f.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0";f.srcdoc=doc;document.body.appendChild(f);setTimeout(()=>f.remove(),60000)}
function comReport(fmt){
  const ks=[...new Set(D.members.flatMap(m=>months(m)))].sort().reverse();if(!ks.length)return;
  const mo=ks.includes(S.crm)?S.crm:ks[0],cs=S.crc&&comms().includes(S.crc)?[S.crc]:comms(),T=cs.map(c=>comStats(c,mo)).filter(t=>t.L.length);
  const dl=d=>d==null?"—":d>0?"↗ +"+d:d<0?"↘ "+d:"➡ 0";
  if(fmt==="csv"){const rows=[["اللجنة","الشهر","الترتيب","الاسم","الدرجة","التقدير","درجة الشهر السابق","التغير","الإنذارات"]];
    T.forEach(t=>{rows.push(["ملخص لجنة "+t.c,ml(mo),"","المتوسط",t.avg??"","","",t.avg!=null&&t.pavg!=null?rd1(t.avg-t.pavg):"",""]);t.rows.forEach((r,i)=>rows.push([t.c,ml(mo),i+1,nm(r.m.name),r.sc,r.g,r.pv??"",r.d??"",r.w]));t.miss.forEach(m=>rows.push([t.c,ml(mo),"",nm(m.name),"غير مقيَّم","","","",""]))});
    csvDl(rows,"committee-report-"+mo+".csv");return}
  const sec=t=>{const top=t.rows[0],low=t.rows[t.rows.length-1];
    return`<div class="card" style="break-inside:avoid"><div class="row" style="justify-content:space-between"><b style="font-size:17px">لجنة ${esc(t.c)}</b><span class="mu">${t.rows.length} من ${t.L.length} متقيّم</span></div>
    <div class="grid3" style="margin:10px 0"><div class="card"><div class="mu">المتوسط</div><div class="big">${t.avg??"—"}</div>${t.avg!=null&&t.pavg!=null?`<div class="mu">${dl(rd1(t.avg-t.pavg))} عن الشهر السابق</div>`:""}</div><div class="card"><div class="mu">الأعلى</div><div><b>${top?esc(nm2(top.m.name)):"—"}</b> ${top?top.sc:""}</div></div><div class="card"><div class="mu">الأقل</div><div><b>${low?esc(nm2(low.m.name)):"—"}</b> ${low?low.sc:""}</div></div></div>
    <div class="mu" style="margin-bottom:6px">التقديرات: A ${t.dist.A} · B ${t.dist.B} · C ${t.dist.C} · D ${t.dist.D} · F ${t.dist.F}</div>
    <table class="rt"><tr><th>#</th><th>الاسم</th><th>الدرجة</th><th>التقدير</th><th>التغير</th><th>إنذارات</th></tr>${t.rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(nm(r.m.name))}</td><td>${r.sc} / ${t.mx}</td><td>${r.g||"—"}</td><td>${dl(r.d)}</td><td>${r.w||"—"}</td></tr>`).join("")}</table>
    ${t.miss.length?`<div class="mu" style="margin-top:8px">غير مقيَّم: ${t.miss.map(x=>esc(nm2(x.name))).join("، ")}</div>`:""}</div>`};
  openPrintDoc("تقرير "+ml(mo),`<div class="rh"><div><div style="font-size:20px;font-weight:800">YLY Dakahlia</div><div style="opacity:.85;font-size:13px">تقرير تقييم اللجان — ${ml(mo)}</div></div><div style="font-size:13px">${new Date().toLocaleDateString(LOC)}</div></div>${T.map(sec).join("")||'<div class="card">لا توجد بيانات.</div>'}<div style="text-align:center;direction:ltr;font-size:12px;color:#59628a;margin-top:18px;padding-top:10px;border-top:1px solid #dfe3f0">Developed by Mr. Yousef El-Gharbawy · v3.12-D</div>`)}
/* ---- توزيع HR: تحديد جماعي / توزيع تلقائي / نقل ---- */
function hrSelT(id){const a=S.hrSel||[];S.hrSel=a.includes(id)?a.filter(x=>x!==id):[...a,id];render()}
function hrSelAll(c){const{un}=hrData(),ids=un.filter(x=>x.committee===c).map(x=>x.id),a=new Set(S.hrSel||[]),all=ids.every(i=>a.has(i));ids.forEach(i=>all?a.delete(i):a.add(i));S.hrSel=[...a];render()}
async function hrBulkAssign(){
  const hid=($("#hrBulk")||{}).value,ids=(S.hrSel||[]).filter(i=>i!==hid);if(!hid)return alert("اختار الـ HR الأول");if(!ids.length)return;
  const rows=ids.filter(i=>!D.follows.some(f=>f.manager_id===hid&&f.member_id===i)).map(i=>({manager_id:hid,member_id:i}));
  if(rows.length){const r=await sb.from("follows").insert(rows);if(r.error)return alert(r.error.message)}
  S.hrSel=[];await reload(["follows"],"تعيين جماعي");render();toast("اتعيّن "+rows.length+" عضو ✓","ok")}
async function hrAuto(){
  const{hrs,fol,un}=hrData(),com=S.hrc||"all",L=un.filter(x=>com==="all"||x.committee===com);
  if(!L.length)return alert("مفيش أعضاء بدون HR");if(!hrs.length)return alert("مفيش HR");
  const ld={};hrs.forEach(h=>ld[h.id]=(fol[h.id]||[]).length);const plan=[],byN=(a,b)=>nm2(a.name).localeCompare(nm2(b.name),"ar");
  L.slice().sort(byN).forEach(x=>{const c=hrs.filter(h=>h.id!==x.id).sort((a,b)=>ld[a.id]-ld[b.id]||byN(a,b))[0];if(!c)return;ld[c.id]++;plan.push({manager_id:c.id,member_id:x.id})});
  const v=hrs.map(h=>ld[h.id]);
  if(!confirm("هتوزّع "+plan.length+" عضو على "+hrs.length+" HR بالتساوي (كل عضو بيروح للـHR الأقل متابعين).\nبعد التوزيع: من "+Math.min(...v)+" لـ "+Math.max(...v)+" عضو لكل HR.\nتقدر تتراجع بـ ↶."))return;
  for(let i=0;i<plan.length;i+=100){const r=await sb.from("follows").insert(plan.slice(i,i+100));if(r.error)return alert(r.error.message)}
  await reload(["follows"],"توزيع تلقائي");render();toast("اتوزّع "+plan.length+" عضو ✓","ok")}
function hmOpen(){
  if(document.getElementById("hm"))return;const{hrs,fol}=hrData(),from=hrs.filter(h=>(fol[h.id]||[]).length);
  if(!from.length)return alert("مفيش HR عنده متابَعين");
  const d=document.createElement("div");d.id="hm";d.className="ov";d.onclick=e=>{if(e.target===d)hmClose()};
  d.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:17px">🔀 نقل متابَعين من HR لـ HR</b><button class="g ico" onclick="hmClose()">✕</button></div><label>من</label><select id="hmf" onchange="hmList()">${from.map(h=>`<option value="${h.id}">${esc(nm2(h.name))} (${(fol[h.id]||[]).length})</option>`).join("")}</select><div id="hml" style="margin:8px 0"></div><label>إلى</label><select id="hmt"></select><div class="row" style="margin-top:12px"><button onclick="hmGo()">نقل المحدد</button><button class="g" onclick="hmClose()">إلغاء</button></div></div>`;
  document.body.appendChild(d);hmList()}
function hmList(){
  const{hrs,fol,srt}=hrData(),f=document.getElementById("hmf").value,L=srt(fol[f]||[]);
  document.getElementById("hml").innerHTML=`<label class="row" style="margin:0 0 6px;gap:8px;color:var(--tx)"><input type="checkbox" style="width:auto;min-height:0;padding:0" onchange="document.querySelectorAll('.hmc').forEach(c=>c.checked=this.checked)"> تحديد الكل (${L.length})</label><div style="max-height:34dvh;overflow:auto">${L.map(x=>`<label class="lb" style="margin:0;gap:8px;color:var(--tx);font-size:14px"><input class="hmc" type="checkbox" value="${x.id}" style="width:auto;min-height:0;padding:0"><span style="flex:1">${esc(nm2(x.name))}</span><span class="pill st" style="font-size:10.5px">${esc(x.committee)}</span></label>`).join("")}</div>`;
  document.getElementById("hmt").innerHTML=hrs.filter(h=>h.id!==f).map(h=>`<option value="${h.id}">${esc(nm2(h.name))} (${(fol[h.id]||[]).length})</option>`).join("")}
function hmClose(){const d=document.getElementById("hm");if(d)d.remove()}
async function hmGo(){
  const f=document.getElementById("hmf").value,t=document.getElementById("hmt").value,ids=[...document.querySelectorAll(".hmc:checked")].map(c=>c.value);
  if(!t)return alert("اختار الـ HR اللي هتنقل له");if(!ids.length)return alert("حدد أعضاء الأول");
  const ex=new Set(D.follows.filter(x=>x.manager_id===t).map(x=>x.member_id)),add=ids.filter(i=>i!==t&&!ex.has(i)).map(i=>({manager_id:t,member_id:i}));
  if(add.length){const r=await sb.from("follows").insert(add);if(r.error)return alert(r.error.message)}
  const d=await sb.from("follows").delete().eq("manager_id",f).in("member_id",ids);if(d.error)return alert(d.error.message);
  hmClose();await reload(["follows"],"نقل متابَعين");render();toast("اتنقل "+ids.length+" عضو ✓","ok")}

if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
boot();


;

(function(){
"use strict";
const BELLO="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwMDAgQDAwMEBAQFBgoGBgUFBgwICQcKDgwPDg4MDQ0PERYTDxAVEQ0NExoTFRcYGRkZDxIbHRsYHRYYGRj/2wBDAQQEBAYFBgsGBgsYEA0QGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBj/wAARCADYANgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7Cz70Z96ZmjNe/Y8C4/PvRn3pmaM0WC4/PvRn3pmaM0WC4/PvRn3pmaM0WC4/PvRn3rJ1vXrHQbD7VfSoi9BubaPzrybWP2hNLs7h4LK3jk2tt3vnj146fma3pYWrVV4rQ4sRmNCg+WctT2/PvRn3rxHw9+0Jo1zOsWtQNDG5+WeI7wOe+O3vXq8+s20/hZtX0pzqEUkebc2n7wyseAFx3z+VFXDVKTSmtww+YUa8XKnLbddTL8V+NbXw0MSNEMDJaRup/ugZ615H4g+Pk0E220u1iG5htRRk8e/uf0qXXPhdrHiPVn1Tx34tXR7UR7U06yUS3KjPG5idiH6ZPNcfqvgP4O26fZYbvXfNHyvJHqMbPn3Bj2/hXpYalStpHm87aHz+LxuIlJ3lyp7Gja/tEavazgzXCXSgfMsiAAn0H+e9ey/D/wCKug+PIBBCy2mpBdzWjPncPVD/ABe46ivlLxB8J9PuI2bwR4rM13j5dM1VVhkc/wB1JF+Rj6A7c+teT2Xi3xF4O8Zq8X2nTtV0+cHEo2NE6n7pB9ferxVKi4/DysrL8Riozup866o/UHPvSFwoJY4A6k14fbeN/GXi3w/BezXsfhS2niR+YPNumBGSyxfw57FyB7GuS1PX/hrpcwt9X1rxbrUx+eQyagifN6bFGB1zwa4I4GT0b18lf/I9CpnUV8MdPN2/zPp7OOuaM+9fOvhz42eAdDu4lit/EFtCwKhbm/8AOiA9w3fv65r1rwz8S/B/iyQQ6VqqC4Y4WCf5Hf8A3ecN+BrKphKkNeV2OvDZlRrpapN9DsM+9GfemZNGa57HoXH596M+9MzRmiwXH596M+9MzRmiwXH596KZmiiwXGZFGRTM0ZqrE3H5FGRTM1w3xE8fR+ENN2wrG9yy5O9sKgPc/wA//wBdaUqMqslCO5jiMRChTdSeyO4knhiUtJKiADJJOMCsu88UaNZMFlu1JJx8tfJutfF+6u5gk9/dyDO1mjOxcZ7AcdPc/nVqx8WpdadHcW8sskWMF2wce2Pzr1KeVr7TPn6ufSa9yNj6q0vxLour3L21leo1wmd0D/LIMd8Hr+FTazrFnoeiz6nevtiiUnHdj6Cvk3QfEUj/ABN0JElm8wXiMx+6Ov3c+mPx9a+h9ct9PudO+3eK7q4Fgx3x2KOVL4AxuI6A4zgcmsK+CjSmkndP7zfDZxKtSleNpL7j5f8Ai18UbjVdUd57ku5yi26vgRjPCqAeeOvvz7V4TceO55LjaxUfNwqHgfgK+ifiN498DwwtYzeAfDL2JVmEZsgrqhPygSAhgx6k5r590XwB4d1fxRPqM2pyx6RvDRRE7T/uZ746fhXXU+sLlhTSXl2OHB/VZRlVxF2+9t2dppthqzWVverCm+YZiPTd2+meRX1P4O12D4bfCYaTa3LTXUjm4upHZsCVhghF/hAxjAxk8186aprNhBb2umWMe2GIqkcCZLDkfmx68e1epaT4Pt9G8G2138SdXuj5m6aLR1mPmsCcr5zjlRj+Ec4rorwjJKM9fI82jVnCUpw0RzPiv4jz39zMPtLT87hJjdswePlB2/nmvPrnxVdXDsn26UAkkqyAA/QYruPEninwQN8Nn4E0VLccLMxdW444IbP4/jXkPia50X57/RpbiCTGWtJZPOUf7jnn8D+db8/so7WJpUliZ2bbZ0iarINspI354I4DfX1rTk1fSNXks9W1SzWbXdJy1rdyKG80Dojg/eK8lCc4PtiuM0y9hvNKinVuDyc9jWbrd+bVXaOQqSeCKdWpB0+aWqKoYacavJBtPY918I38vjvT7jVdY1C7s/Dlu7B0il23F/IMFwZO0a5+ZuSSdo9qmtePvDGglrHRvC+iRw4OfNs0bcM8El9zsemcmuE8N+ILi1+GVjaicKgLyFF7EuSf1rzLxpqNxJOywsSVJZj/AHiea5K9RUaftZa+R2YfDvEV3Qholpc9lbxP4D8RB7TVfDtrpzyEYv8ARR5EsPuYifLkHsQCfUVwWvX+q+BvG50qXUftCBUuLS9tmKpPC3KSL3U8EEHlSCO1eZaPqN5cyKgLmQHOBkkfhW18Q/Ea634ttpIEdIrSwgtEVlK52qSxAP8AtM1edPHN0/aR0PaoZPyVXSqPmVvmj7u/Z4+NI8aWA8K65cs+qQITbTyNlrhByQT3YCvfsivyx+EvjO58NfEHStRjkI8m4R1APUhhx9CMg/Wv1FF3B9iF2zrHCUEm5zgKpGeT9K5atpWnHr+Z3YZyp81KfTb0/wCAWcijIrhLz4u+ArK5aGTXI3K9WQcfhkgmum0bX9H8QWAvNG1CC7hPUxtyvsR1FTKjOKvJaGlPFUakuWE036mrkUZFMzRms7G9x+RRTM0UWC5Huo3U3d9KN30qybji3GT0r4s+K+v6r4n+IVzY6dbz3VxNMyW1tbAu8rdAAvrgAY+tfaDfMpXjnivmrwlb6doHjTxl4huV8q+spPscC/xQCRmLup/vFVA49TXoYDRTcdzwM8d/Zxltd/geV/8ACivEmnaPHqfjTW7bTJ3wRZRusjRk9FZieWz/AAqG+tdP4e+EvijRtDv5NQns7S3kJ8pL6bZK6kcN5YBIB4POPpW94b8WWt98RrvWtUmhlbTYDLbIWyomY7QcdDtUnHvXLeM/Gl5qUc0k1407SfMzZ6ZPQHvxgV6dKhOMrX9WfPYnFRqKy+SJfh14fvLn4620mrNDFY6cpvpXR8rJ5fART2JJGc84zXe/Ebx0Lm4uojN8wPyDOQB0GB+deFeCfGElv4p1VGkcpJalTz3LDn61Dr2vNLePJIwJyTz71vCEHJ1GZzlVjahFWZS8TNFrqywzspkPRm6E/WvPbzSvF1hKhtITc20f3DbyA4+q9a177VQZz/D+NXfBkB8Q+NLWweTdbKfNmy3GxeT+fT8a4cUoVppJtPyPYwXtMHSbaTitdT2L4S+GG8OeHLfxz4nhWTVXh8zTbSX5jD6zOP72Pu+g56kVD4v8TXVzdTSXE7SMW3OCchm9PoP6mtHxBr7vEw3+WxwqiM8KvGAB24A/M15drmob5JBu3YyT+H+TXowpKhC73PCnXli6tkrLscx4m1hvMaWaTLEk7QMEf/Wrzy+1WWct9nWRj6rzXUTWf9t67LbyOUtIPmmcdSf7v4816T8OfCdhCB4o1Czi8uOUpYQuvBZeshHfb2968SpRq4ypaLsj62OJw+W0eaorvt+Rk+B/Amvx+E7e78QXEWkpPl0inVnnKdm8scgemcVY13wXpd7GY18RiJgdoaS3OCfwY4H610/iDWZZbid5HcO3LnOSx9zXn2p6ow3EuA3ZF6CvTlQo0aPs5a2PBoYvEYvEOtBcvkXW0u90jRPI8+C6gjUAzQPkfl1FVfCvhm28U6zLNqbyJptuQ85TAeTsEUnoT69hk1yk3iK4g3lXyrcEFuo9KveHvF4tdKltFbYCSxxXCsRRlJQk9D13g8VTpznD4n1PXV8Sab4Zh+weFdPsdKjHyl7SEK7epaRsux/H8KmPjdNYthY+JtNsde05htktr6BXOP8AZfAeMjsQa8JbxLNc62qSu212wuT0NehxW7Q6Q0jE+YFBPPWuyhWpYhSjGKsjzcVhK2Fcak5vml1uX9U+COiXTjxV4N8SfZfDbMouYLpGmudNkJ+4+3GUP8L8Z6HmvZdY8Z6L4r0uw0rVfG3iCO1s7aO1EVjbRxJJtQLkgkkscZyT3ryDwb4ui0PxILe7TzdNvIza39uzcTROMEfUdQexFczNo1zH431HTLfxPZ20dtMRA9wGyydVZsA9iK5vZUqMrxjc6KlXEYhWqTtZdtz0jU/hPda/HK/w/wDHcN3d/M66VqkYtZZB6CUMUZvY7ea5TwN8SfGvwu+I62WrWt9YzwzeXNZXasCQOCuD1BHfp0IrI1G48UeDr61GpsfKnHmW95BIJIZ1HUo44yO46juK9SsfiJ4Z+IXhqLQviFFHdxQqDHfEYuIV6b4nxlXU4JHKsOCOM1nUjzNuD17MunL2dNe1imukon2boms2eveHrPWbBy1vdRCVM9RnqD7g5B+lX91ef/CXSF0DwKNLtdSXVNPEnn2l+pGJkcAngE7SCOV9T713276V5c48smkfSYer7WnGb6jt1FN3fSipNrjMikyKZupks0cUZeWQIvqTirSuQ5JK7MvXvE+naDas1xIGlGMR5wTXkU3h5/Ft5qviKaOHR9J1aJS80asZrpkJw6IcDgE/McA+9drc+EfCHiXWptYutR1O7t7KVfNguNojlbGdh4GR3OO3HGa82+I/jia8RvJACE+TFbnK7l7Fhx8oHzbR7V6mDpvmtD5s+VzTEua5qnw9Ejl9R/4V34UFzBo+lT3s7x+RLc3V0z+aDyThcKDkdhxXkXinWtNS2b7HC8RzypkLLj2zVTxT4kkW6l8sysQSCxA7foPwrzLVvEZuFkjZm5BB5rpxOLhh4uKepz5dldTFTVSa0NzQNSlXxxFDAju12piVU5LHPpXp4+HGq39rJeatdppkcZ2nd87E9xgcZ7detR/B7w9aeH/CaeMdRjjbVL+PFoZBnyIugI9GPXPoRXTa74oae3jhDeVHkEImMDHT8e/41pgaEpUr1dnqY5tjIxxPs8OtY6N+h5nrXgOCAuE1m54yMyxBc/hmtf4X6ZHodrq+oeelxIXSGOTZjav/AOs/pWH4t10ppkojcqRjnd2p/wAP9UeXwTJly5+1HdURhQWKjGK1Oiq8VPL5SqS0bS2Osv77cw3SEkvuJPoP8iuKv7pma7bHHB5/OtK/vDtGMjDHvXK385WCUlsfKTW2NraWMcswlnsX/DVt9o01SoxJe3GWb2zj+VetXN9HaaNFYRbQscYiXPOxRya8k8G3fFkm4nbuOK6rVdQbGwOccDrVYBxjRUjPNqU6uJ5XsVtUvcws4Pbp6GvPtXuUGW8w89K6DUrwCGTe2QowPeuC1m9Idt3Dd/QV5mY4jc97JsHrsZd5dA5wTVS3mnLlY25Pviop5Q52jFa2iaIL+VWeRgueQBzXzK5q1RKJ9lJwoU3KoX/D2i3uq69aiTB2yByc9ADk17DfziO2lHbFY2iWVjo1lsth+8I+aRjzVTV9XTyyFBCjrzjJ9K+owlKOFpNyerPhswrSzDEJRXux2Ma6v3j1HchyCcf/AF6xta1u5PjW4nEhaQKqnafQAVHPe4Zp2OAnPJrnDcvPqMlxnl2ya8jE4l7RfU+iwWCjq2ulj13T9ZbWvh3ruiX8oMUds1/Bu/5YzR4O4emQWU+uR6Vw+k63JbxuwbJ2E89qrQapJb6dcWschRrmPyW/3T1rT0bTPD6xiO+891Ycsr7cVrGrOrOPIzL2FOhTkprRvRHu37Onxxm8LaqdG1Ri+jyMDKP+efP3lr7f0rV4dUW5VCu+3l8ttpyHUqHR1/2WRlYfiO1fnH4c+HFpqM8V94D1lrvUISHbSbk/vJk6kROMB2xn5Dg+ma+3PhbqDyCxsnZjIvh2zecEYIcSSIobvkIMc9gK0nTm43mtUcFPEQhiFClL3JdOqZ6jkUVHuornsetczNZ1e10XSZL66Y7V4VR1Y+nt9a8M1/4rxajeSx209uzKCNvmZZeent9a3vjdqMg/s/RBemzivGSOSYcmNC+GbH0/lXAeKfF3hbwvpkvhzwvptpa2gBjZvKV3mH9+Rz8zEnrnP0xXr4SglFSa3Plc1xspVJUovRfmejX+ueR8H9JiU+Ub2Hz3w27lz0OfbH5V4F4l1MyXBQYCrkofc+ldZqHiWPWfhvojQCNY0txEuzkq6Nj8AP615pqN0GkbIGSewr1cPRVODa6s+fxFeVWah2PP9etpru6mgBJJ5UZ715xqmj6lDflVt5GjY9VGdtexXccUkpE+F9GzyKqS2pUDlJFHcEZryMZgI13rofVZbmksNFK10dml+sXhbTbaJjsitYlVe2BGv65FctquqDBw4B9hVL+02SzNu7Fdhwu49qwNR1DOUJruqYlRgoroebhcucqsptbso65dtNEYy3XvU/w91JraK90qTHzHzk+o4NYF3KZHOCaqW11LZX4uoDyv5EV4Lr8ldVex9Z9TU8M6Hf8AM9Hvrjhs/XPpXOahNuLqOhHarZ1Fb+wF1CwO4fMq/wANYl5MXkO6uvEVeZXWzODBYZwlZ9DR8J6gIdZt7dz8pZlHtXUahebpSSwGDmvMYrhrS+W4Xqjbga7CTUkvLYTREEMMnFTg8XaDpvcrMMEnWVVIh1G8Bi3E5OTwfrXK6hC1yG2nnP51pXc5c7e1ZsjZbHpXDinzbnp4On7NJoxjaMrYIPB5rsfDsgWMHn8PWubu5NsZA644qTTtRaBPmbb25rhw8o0atzuxVOdei0eg3GplIGBwg9+prmdS1PzWw0h4rLn1YMvDFie1V7ey1DVJdoXbGOuRXdWxjq+7DVnn4fLoUFzz0Kt5fmc+WG+UHp61DC6pkkE/Suz0/wAHWi4e5yx7g9BW1Bo2lWhDJbJux6CsYZdWn70tDepm2HpLlgrnJeFNKk1jV1luFkFshyzYxn2zXrlg3hiOSLTtU0S3ns3cI4T5JAv95H6hh19D3FczJqMdnD5UKqPoKZpLy6lrkITnDcJnpnpn+ftXp4aFPDR5Hq2eFjatTFS9rrGK2LeqG7+G/wAWbm00u+VhBJHcWs6N8rxnDxufRsEZHY5r768A232vxJrXipJoJbfUobUWrW+DH5XlBsBh1be0mfTivzw8WalH4l+Jt3PEDJZwiOzjkUcskahA344Jr6W8PeIr/wCD3wP0rxHo17JJZG7VLixlfzYpkkJXdg/dcFe3UGlBSqc/LsVW5aU6UpK8nvb0PreiuT8A+PtD+IfhGLXNEmBBws0G7LQv6H1HoaK53Fp2Z6cJqa5o7GF8Xvh1P8QPB3laTdR2utWp8y0llJEbHqUbHQHse1fDHi/w58T9N8Yr4f8AFekX1lcshlBuBw0Q/iVgSGXsCCa/SOe4jtoDLKwVR3rwCbQG8beMvFOsaleBLK1v1jkuZMkxRIp2rH68nhfxrroQdX3ZStFHj5hXp4aXNCCc3/Vz508G3eq6bo9xoWoSTSxI5lV/4UYjkE+/pT729WOPdvz1w3r9a9b8a3WjxgaXo9hDa2MPKoRlmPcv6k+9eU6npds+6SGXymPofl/KvdjB06SitkfLrE06+IlOSs32Odur5S2HXPckVl3F8kafKMDPSpNS026ic+U8bKPRwK5q+N1Fw6Y/EYryK9acW7n1GEwsJ7MlvtRcsxRgtVbKa71W+Wxt7ea4nY4VI13E1mNJcT3CW8MJaWRwir6mvrX4HfB+30fS01fVYidQuFwzsAdin+Ff8awwVGeLqN3tBbv9DpzTG0croKUleT2X9dD5zl8C+LPtO0aJcAnj5sDFdF4f+C2t6rdRnWHMcJOTFGcE+2a+vfEGheHPD+ni71acQgkhI1Xc8hHUKvc/p715vqXxL0rR1cW0emWEXUSX0gkk+oA4H6167w+W0Pfm3J9j5ejn2c49OnhKSXn/AMFmVbfAvTovD7W0VkbZiOJl+9n3z1ryHxb8K/Euh3bhbN72Ich4Rzj6V6g/xp1y4RotB1i/1C4GWit7LTxJGW7LgJjBPXnvX0WmkDWPDlje6rZC1u57aOSWArt8p2ALIfTFVKvhMauRw5bdVoc062bZRL2laSnzdG7n58ReB/FV45SLRbhRn70w24rpdL+EniGKEzS3ixMwyYwmRX2Dd+ELRJNyINoGOD96sq50FIIzhQBjP4V14TJ8BF8zvJ+en5HJi+OsdbljTUV958gaz4J1jTVZ2XzscnaMfpXIT2l5G3NtIM+or7G1jQ4pl2tECp6EivG/idZX3h+yt59LtfkkbEkixb8ex9KwzTJMPCm60G0l0Wp7eQcWyxtSNCUVzP5HjcWl3Nw4328h98Vpr4Z81NptpUI7kdasxeMdTjP71bKfH8LxhM10GleNNJuHWHVbb7HIx4kX5o/xPavFwlPLpvknNpvurH1mKrY6nHmhDTyZwx0RrC+xLFkZyC1dVpzQx26lBErHrmuq1HR7S+sd0ex0cZV1INecauL7RrllK74xwrdK0xWXfUH7SmrxZzUcX/aK5G7SOpuL4+X1i9OGrIudUbGFIGO9cwdWuJlykTEe3eoWl1FyCluVPbJryqmYc3wnZRytQ+I2Wu3lkJeZlHc9KBr7WtrJaaYxiaQENKOuO4Hpn1rAlt9ScgzKxUdgKms1BfDDkHFcbxEm9jueFgld62Ow8LRAalDtBdgQQFXJJ+le1fFHxBLafsyw6V5yM9/qUSBAFIRY1Z2A4yDkqSR64ry7wXbWCSG71S6Wzskw00ijLsg6gZ4FfQnws1L4NfHWPUvh54x0AadcPuTw/q8dwwkgJAG0DOA+QGGQQw+XsK9Tn9nhmurPn3D2uOjUfwx3f5GB+x/4ruofHFz4ccs0N7AzgDorpzz7EfqKK9G+CX7O/iL4VfFHUNV1zU9Mu7e3SS3tpLQlvPDH7+CBs4HI554orNNyimzvhHllPtc7X4zeLX0LR7TT4ZRHJcOrFi2MDcAP1PPtXM+JfEVt4b+Dvn6dIA+pX09xNKDgMdxXP0wo/OtTx74Pi8c/GzR9Av5pINOktHnupIiA/lxEsVU9txZRmvPvi9pL3HhC30XQVi8qykkWOGWYrtUngZb72MHn39q9igoKKS6a/mfJYyU5V5Sbtrb0R47rPipWunZ7gHBwApwCK5S88T2mTubPsDWfqnhTxOBJJcvBCoJA8tsg/Q965aHw7q9/rCaZZu8s8h6dgO5J7AVxYjH4hOyg7HtYHKsHy351obd74ht2JCucemawrrVIW5B3E9Fzmu7h+GNhp9kj6jPJdXJGWxwP+Aj0rltc0CwtVYQo0e3sa5sRSxXLeaS8j0MHicFKfJSbZ6P8A/AX/CSeIzrupQ/uYmxACMgt619pWy2fh7Qpb6WLbBZwNLJgZIVQWOPyrgfg74ctdG+H2nJBAuPs6MxYckkA162EgktHjkRWjkQqykZByOQc9ucV9E4LDUI0IdtfXqfnWaY2WOxc6stlol5I+W9MtfHPx98a3l1Z37aR4dik2XWqld3/AGxt16HAxk+vXrXsnhz4M/CvwiFaPQY9V1AAZ1DV2+1Sse5w3yr+ArpLuTTfDWjrpekWNtZW0ClkggVURQeTx+PJrz238Wa54t1Way8C+H9Y8TzwMY5n0mLNvEfR53IQN7Ak+1csMJTivbV5KK7v9DaeZYrEP6rgKbsukfzbPXLR7KzxHZRW9nGo4WBAg/JQPypZHLMSMkZLcnrXn8cfxK0NDdeKfAOv6ZZqNz3LGO7iQf7RiYsg9yMV1FlqUV5ZxvDIJQ6B1aNtwcHoQelbRhSkuajNSXkediYYnDS9niqbi/P/ADH3ijjIBABwTx+NYV+F2OUXocDByfeta9LxxkllYDjB6/jXP6hIyqwP3j1A/pXo4VPQ8fFNWOe1FF85uT1zzXPXccZBDBSCMEHvWxqU+JG+bBPJbrmuE1rWpV1m00fTLK71TVr1/LtNOsozJNO3so6D3PAr3eeFGm6lR2S3bOHA4Stia6hQV5PsGpaJot6pjudKspgeu6FSfzxXB698KNAv4ZH0pTptyckCPmNj7g9K9qtPgb8fLyxF5P4b0DTyy7ltLzVwJsejbVKg+2a53UNH8R+HNUXSfF3h670a+lBaFZiJIrgDqYpVyr/Tg+1eTHE5VmTdFNN+lvuPt3g85yeHt22orzuvmrs8D0A6v4f1ubwzqkTKpBeI9QMeh9DUniaxjuLNwRkkZH1r1zW7SNowzxjcB1IzxXnWtQKVZQucVMsu+r4d0XLmWtr9F2PVwWbRxdaNdR5ZaXt1fc4LQLCGSMBkGQcHPaunk022WLiMdOuK5y3uDYa09ueA5yAK3mvi8Z+YY9Cf6V8nh4QgnFrY+gxrqSqKS2ZQnghR8dK5/WbDyb62ntGCpMSrDHQitO8uzv2kg471Tv5jJpcMnQxzg/mOf6Vy4rllFpHbg+eEk2bnh2wS41S2sr6Qy2tw6wSRg4GGIGfwzVnws83gv4xNp6ylls71oPMHyk7XwG9j0qHw5cLL4i06McD7RFuI6AbgSfwqlrGorffFXVtQt2DLNqMskZHRgZDihzjFwlHuZuMqiqwls0fpr4V1g694M07VnI3zwgvj++OG/UUVyvwZuJJ/hDYb+fLlmjBznOHOf1zRW9RJSaROFm5UYuW9jo9TsrS31yHxKZTFcW1rNbHC7vMRx09sEA5/CvmLxp4nMWqzoDsCsSMjAA7EY7V7p8Ydfn8PfDGfUbZtsizIA3oO/t/k18Q674sN7cyeRMqsedhOePTPeu/DVI0oOcnqeFj8LLEYnkprTqT+JPEZZGVJCR1DOeR61f8AANvDaeHJdclG+6vidrsPuxqcYH1IzXk2r6tNcSFpCWweleo6RqaSfD7Tmh+UJbBcZ6EE5/Ws8LiY1sQ79Fc6MwwEsNg1CP2nZ+hNrupyMHWLMjP94g4P59hXnWpu1xdeQpVnYhAi88k4/GtLWNSZoiiyct1xT/hvpB174v6Lp5G6OOcTyjGeF5qcRVdeqqcerOrL8PHCUJVZfZTf3H3t4TslsvC1hb8YS2iTIGckKK6OW5W2tWbOFQEgmqNihjtFhBxtHUfTiquvXiWulyPLwiL5hYnsBn8Ohr1nDnqWPzXE1OW8l1OX0nwvqPxp+KLeDzLNZ+G9KjS48Q3cDbZJt5Jjs0YfdLYJYjkKPUivrjQtB0Xw14ettC0HTLXTdNtUEcFpaxiOONR6Afz6nvXmn7OPh5NE+BFhqs0eL/xBLJrV05HLtMfkB+kYjUfSmHVNa+Ld5qq6B4qvvDnhHT7t9PW90goLzVJoziVklYERQq3ygqNzkMcqAM/C5ti5YrES192OiR+0ZBl1PLMFCml7zV33bPXSEII2kfgRXhXj/wAH2fhvxAmo6VEtvpuoyHzbeMYSGfk5Qdg4ycf3hnvXxr8c/EfjH4S/H3UvDmg+M9Zd7NYZ4r4alcCbEibwHy5G4dD2PHHNeufBz9pW/wDip4J1LwH48MUviWxhW/0/U0UJ9uSJx5iuowBKqknI4ZcnAINLLKksPiIuL0bs/mYcQ4aGOwFRSWsVdeqO+uhiHDMR6Z6VzOrkbSWZfm5OOpx/SuquwUZkOQwP09q4rWXJduSx7Z4x/nNfp2C1Z+D4t2jZnHa3fJbwSzyNtSNGdifQDNe+fsu/DS20XwCnxL1m1EnibxLH9oWSRctaWROYoU/u5XDt6kgdAK+bPFcLX2lzaeh+a5ZLYc4/1kip+eGr6sjtPCvxi8N6toZ1XUv+EZ0G+k0D+zdLvXtEne3VUdpmiw7LuyETIXC5IbPHhca15xVLDrZ3bP0jw5wkFTq4lr3tF+p6bJqulXVw9pa6lZT3Cn5oYbhHcf8AAQxP6Vw/jfQtL8RaBNpeqW6XFu7bsHhkYDh1PVWHYivzJ+Mnhqy+Gv7QfiPwz4b1WWS3066UW9yr4mj3Kr7GdcHem7aTx0r6B/Zr/aK13xHqqfDjx5qMmo3Msbf2Vqlw+ZmZRkwSt/GSoJVjzwQc8Gvh6U3CSadmfo9WKqRaktGS+ItDnsLm80u7PmXFm23zMAebGeUfA6Ejr7g15JrsXD8Yr6X8c2q3evO6j52haP8A3u4/r+dfPPiS323EiKOcmv1vB4h4vAxnLe2p+PexjgsyqYaGyd16M8f1lRba5b3BGFIwT7100M9pc2ilkVhjnI/rWXr9qs1q+4fMvKn0Ncpa6pe24ZAGO04OK+KxlT6vXfMtz7+FB4ujFxdmjpNRsLdpC1q5XBztc5rn9YufsdvHa4JcsHb6dq1JLrdAkoPJGTVfXY4rrRLGRs/aRKw/4BgEfrXDirOLcDrwicJxjU1RTsdWuoIXW0QrI42+YTygPp71u+EdMa51+3RYzKVfPI4JHNVbLw9fz6V9qt4zKVP3EHIX1NfSn7Ofwnk1S4HiLWo8WUDghGX/AFrdQvuO5NGGoybUpbIwx+JjyunRtzPT+vQ+lvhxpQ0b4cabahDGGiEgQ9VBHf3PU/WiunBCqAAABwAB0orslq7kUqfs4KHYwvFnhrT/ABh4PvfDupl1t7pNpkjxujPZlz3FfLfjP9lSy8N+AdX8Qx+Lrm8vbbYbe2FmqIylwGLsWJBA6YHWvrrdWH4x0+XV/AOrabAhaWa2YIo6lgMgfpQ6cZtKWxNSUoRlOHxWPzlf4d6nqMU8tvKpWE4YscZPpWtpOi6poXhua0vHV13HYF52g9fwr0bSL6NJNa0soqzxFJwpAy2PlYfyrJ1HU1Ebjyy2eCQQMV6VLL6FJ+1jo9T5yecYus/YzScdH5nkeoHFw+4g4OK9W/Zk0gX3xLvdXmTKxIIlJGcE/wCFeY+IEtvtZkiwuWyFU5FfRv7MGjm08Cyawww95cSbeOWA4GK5sBTTxnvdE3+n6nqZ3ifZZVKS3lZfifSdoCqBC74xjLHmsDxzay3PhvUIIkO57SVFPXLFGAz+JroLRSbcKi7uu4HrU1/Ytc2ZRow+1c7dv3sY4zXqKooVLvY/NKsW4XXTU7hNal0P9jRNcsW2zWXhBZomX+F1tOD+Dfyr4R0P4+fEP4T6PcaR4T1K0+xz4cw31qLhY3wAXTJG0nHPUHuK+3/hvb2mu/BvVvhhqchRoLeewAY5ZrSYMI3HrtDFT6FfpX5w/EjwzrvhbX7vw1r1nJb6rpz/AGe4Vh97HSRfVHGGU+h9Qa+BrUnRrVIS3ufttPErFUaOJpP3Wvx7HDeJfEes+KfFF94h8Q6hLf6nfSma5uZTlpGPf0AxgADgAYFdR8DDOf2iPCqWzuGa9CHHdGRlcfTBIrz6VyrsGVhj9a+qf2VPhHqEes/8LJ1+ykgiRCmlQyLteQtw0uD0UDgHvkmqwUHOvFx6O5nm2Jhh8JOU3urfefTGoW7Lkg9DjOM4rzrXoiGZgm3bxjFetTGKYMm0OUJBYNtU+ozjJI9q878WX1lHJJ+5g3kY+Utiv0bLK0nO1j8KzFRaujyTX3e3iN2i7nt2W5VcZyY2Dj/0GvmzSfiN458Manql14V8WaxoralK7Xa2Ny0QlJYn5gOp5OD15r6Y1DU9PlvzbsVViOjHg+1fOnxC8DXWg61NqNhA76ZMS29OREx7N6D36VxcZYKpWp069NX5dGfecBY6NBTw1XRy1V+pxFxPNcXMlxcTSTSyMXkkkYszseSSTySfU10HgG4urD4gaRqlmzCa11C3mQr2IlUf1I/GucVTIRtBbPoM17b8Avh7ca54qg12+gK6Hptyl1d3LDCOUO5IAe7MwXIHRQSe1fn1GLnNRW5+l1qqhBtux9N+Jz9p+JMEMeRHDO5Y9gFVic+3FeF+J1Bu5CBxuJr2W6mImvtVunInnR1iAb+8fmb8uK8j8QIXnkfIySa/Xsswzo4blfkfh8sesXmVStF6XPLtVhDhwfyNcbZQK2pXET/eDcZ9K9Gvrfe5OPrXBXiNY+KiuOHUEV8tnVGzUn3P0bKa3NCUFvYq6nbzQEGEkqc8dqpxGWV1eQliBtGe3tXQoFuJUSTJDdR65NO8Z6ONF8Tafb2EhUz2UU0qg/dc5z+mK8OrQaXOtj1aOITapPezPXfgxa21toepatq8CSWyWkohjYZMjiNmOB1wqqWJHAH1r6C/Zw1PWNX+FL6hquQrz4gG3aAu0EgD05/WvO/hB8ENZvPAN1qHiK+ubKbVYFtUaXLSJaMwaTYp4UuAFGexJ5r6U0bSNO0DQ7bSNJtlt7S3TZHGPT1J7k9zXpRm/ZqJ49PDJ13W89H8rfcaWaKj3UVFj0BmfejPvTM0ZqrEnjXxH+C/hq51C/8AHmnane6NqEVvI729tGkkV1IRgKVbG3ccZwffGa+RdWh1e91C6tYkBmiDM6A5HHpX2j8c9YudO+HSWtmSJ72cQqQfu5HX9TXitl4Bh0uJZ0BeZlIkZurkjmvcwOWSxNBu9j5nMs3pYHEe8lokl67v5ao+cptF1FY/OvJCn+yB0r7L+Btgtl8E/DyFSCYC3P8AFuZiTXzV4vjktr2a3kXaUcivp34TXaf8KL8NzJnb9l+bb3IdhXHgMNGhXlCOrsZcQ42dfAQnJaX6ejPVrEqW24OeMZ/Ot+DYzPkk56j1ribXUGjb5ZCR057GrketfZyW3FTnr7+9dNbCzk9D4+hiIJXZ0YtvsWpxajp80kFzF9ySM8rnqPdT3B4rF8e+E/DXxTsoIPHOgaZqF3aoUh1C3D211GPQOjcr/snI9q5Pxf8AEJtCs3lVZJ5NnEcS5P8A+uua+HHjbxV4nl1O41aCLTIrfCrYXCsLrnBEjZ6KR0Pfn0rmq5Wp2dZK/Q9TC5hiqFOc8LJqC31/Q3fD37PPwn8PamL9NHbULlDlf7QlMqL6fL0/OvRdS1GOLTZorXbHJsKxgDgHGBiufl1WYFiWQKVxweBWZdagZrYhyFBGOe/pit6GWqDVkcGMzWpVX7xtvzOG1n4mrbTNZXMzWkqDa0UhxjHpXnuv+P7aWKRhd789TkV3fijQdN15XkvYBKx6P3rybVvhhphlPl+bt9Nxr6XklTj+4irnPl0sBWlfESaf3o4a98VSX3iWLyGZzuySvQV6po16Ly0WO6RWUrghhkEehB61yNr4LtLCbEMTDB6nk1uCeDSIDLcuI4IwWZ2OABRg6VWkpSxLWv4Hv5lPD4iMKeFWq27nR2/g7wS94l3L4b0ySUHILwgrn/d6H8q7T+1BFZw2pkC20K7YreMBI4x/souAPyrz3w9rw1jQxqaW8sEDuRC0g5lQfx47An+VW7nUWVCS1XRw2FdqtOC162R83i4Y6Unh6tSVlpZtm5qurGWMqGUqBgDHSuA1q6UlhkH8amvtUIz8xrlNQv8ALYJ7VpXqxpxZ6WV5Y4O4u0SsdvJPauL8faY1ndWOoBcBiY84rsNMk867Udia0/iloLj4P2GorE3mPqKwoT/uEnH4CvlsztUw8mfVZdiXQx1Om/tafgeZ+FbN9T1+2hUMwaVQcDjGau+M9Qj1Xx5eXcCBrVCIIiB1RRtBo0qdNF0uSKBs3kq7fMU/6sHr+J6fSqrRoYmyo6V4tCi/Z2kfQuV67qW02R9ufs/ePrvxt8LUh1W8a61LS2FrJNI2Wljx+7Y+pAG3P+yK9Yz718qfskvOmsa3Fz5LWiM3oCH4/ma+qM1Uocrsi4Svcfn3opmaKmxYzPvRn3pmaM1dhXOD+Lei3GqeE7e4ij3C2l84e5XBI/I5rDaxW90+GaBQUZQSQeBx/OvVbq3XUNLl092RS5DxNJ91ZB03f7JBKn2Oe1cVDpslldzWX2aUgMcwDGYT9fT+Y5Fe7luO5afsnuvyPz7ijAP2/tZfDL87Wt+B4l8QPhvD4l0/zrSVbe9UYDkfK/sfeuw+E9lfaJ8EodK1OMfadMupIDtIIZGbeh/8eNd5d6TG43x+Y+OSHTZt5/Wuajv7PStXk0mS5RYtQ+QvnhJf4D7DPH412ezp1pfWIL3lv6HgRzCv7D6jJ3huu6f+RPPqSBmRWIGeRgf1qGfUC6Y3qTnnmsa8d4LqRJWKuhw2eMmqRvQrct19DXqww8Wk0eJz1GdJ9pO47goccFnGTik1SGz1xbeS4mnsry1Ui21Kzb97Fnnaw6OmTypyPpXOrfsygF+B71Ib0jADnAOevtSnhFNamtLEVaUuaOjJ5vEHibQoidf0f+0bNcD+1dGQyoR6yRfeQ/TIqKLx94Wv5SsGvWZk6FZH8tx/wFsGli1i4tpN0U0isvBKvjP+NVdSudG1Rc6xoGl6icY3XEClv++hg1zxwtan8FmvM7vrGHr/AMWDT/u/5P8AzLFxrGnsm7+0LYqf4hKP8awNS8R+HrON2u9asYgP70q/41SuvDnw3lLPJ4H09TjpFLKmfyeqSab4C03Eln4H0ZZOcNMjTf8AobGrvjHtBL5nRQweX3veo/lFfqzAvPHFhf3bWnhTTb/X7nkA2kRMYPqW6YqBPCmoX95FqPj27idVO5NGtH/dgjp5rDr9BXS3Ovz/AGb7PbCKzhxtEVrGIlx24XFYUt5ubLMWPqTS+q1KjTxMr+S0X/BPfo1vZLlwtPl827y+/ZfLU1ptQ3EgBUQABUQYVQOgA7Csm6vvl61nzXwAI3d6ybq/JBww4962qYiNNWQ8PgW3dli/viMmueuJzI+ATzRdXjO/DUy0ge6ulxk57V4eIxDm7I+hw9CNKHNI6fwtbPPeIqqdx7Y5rr/2grr+y/Bng3wijZnCS6pcoOqhv3cefqFc1s/DPwxaxSPrOtOlppenxNeXlzIfljhQZYn/AA6ngd68p8Z+J5fiP8RNS8TWwEkM8gS3t1+9DAg2xpj2UDPuTXDimpctG+u7ObLl7bFSxX2Y6X8zio5FA7VYjV7h/JiTcTx7Ct+w8Fazql55Nl4e1S6lY4CQWsjfyFe7fDP9nfUEvo9U8d2YsLSMhk00sGmnIPAkA+4nqM7j04rlso/Ez3vac3wI7r9nrwgfDnw1/tSeLy7jVCJFBXBES8L+Zy35V69n3qNQqIqIoVVGAoGAB6ClzWEm5O5vCPLFIfn3opmaKmxdxmfejPvTM0Zq7E3H596bPHDdQiG6j8yMdMMUYfRhyKTNGaLEThGpFxmrow9T8IxX6EWfiS/sQRgpPCtz+TblP5185/tA+Htf8EfYJ7DUpNR0+9U7b3yTEY5V6xnJOD0I55FfVGazte0LSPE/h250LXbJLyxuB88bcFWHR1P8LDsf6Vv9cxMYOEJuz9DzoZNgqc1UhSSZ8xfD34gL4+0lNG1RhF4oto8MrH/j/RR/rE/2wPvL36jvWpcyvDIVfIwOCa3tE/ZX8N2fxNtNb1PxRqEujQSmX7Nax+TdE4+UCUNgYODkAHj3rD8WX6eFvHF54S8bOyKuHsvECx7Y7yEn5HlUfdbszLwGByB1r0MozmVP9ziemzPns84d/efWcJHR7xXR91/kUv7SxxmnLqqbcE4/Gq2qaLdwxpcQ4mt3XdHPCwdJB6qw4I+lczcz3ML4KnHvX1UcRCSuj56ngYVNOp1jaqoOQeB61WfVFIJznmuPfVXCkNxVWTVgEIDVTrxR208o7I66XURgjIrMudQQNgn8q5iTVeTlqpzaiWOa5qmM5WejQymz1Rv3GpKP4vwFZtxqQPIOMe9Ykt25Y9aqs7vnJPNefUxUpPQ9ejl8YpXNC41D5Sd3eqDXDvxnINLDayTsAoLA10WleFp7yYAI3XsOlcb5pnROrRw8bydjDtdPmvJFVQRmvVvAXw+n1K8VmRURV3PLIdqIo5LMTwAByTV6y8O+H/CmmR6r4qvo7GB/9WH5kmPpFGPmc/Tj1Ir134U/8VRY3+r3vh+O28Mx5tLPTrxVl/tByBuknHRlUdEHyhiM5IrlrVYYZe7rI8h1cRmU1Topxp9Zf5dz5y+M3xSsdV07/hW/geZn0GJ1a/vlGP7RlXoB38lSMj+8eemK7P8AZh+F0V5fyeL9c0/OnWYzboVwk8+RhCT1UfeIHoAete9D4UfC4XRuB8PfDwcnPFscfluxXWwQwWtnFaWsEVvbxLtjhhQIiD0CjgV4SpVJVHUqO7Z9XChTpUY4ekrQX4+pdkvbuV2eS6mYt975zz+FQZ96ZmjNdCjbY1uPz70Z96ZmjNOwXH596KZmiiwXGbvejd71HRVk3JN3vRu96jooC5Ju96N3vUdFAXJN3vXO+NPBPh7x94cGj+IbZpERt8FxFhZrdu5RiOh7qeDW9RUyipKzC55t4I+B/hbwNdTG21jXdTs5gQ+n3kypbHPfYnceoIq9r3we8MaurNpl7Ppkp6R3C+fF/wB9DDD9a7a6uraxsJ769uYra1t4zLNPM4RIkHJZmPAA9TXFa38ZPh9o1r5kGrTa1Ky7kj0mIyK3p+9bCflmtsLGqpcmHvfsrv8AA5MVg8PW9+tFeu34nmfiH9nXx5a6RcaxpNhBq1hAGZ5rGZWICjJyjYYYA6YNeCvc2jPhZ1YMMjnrXvPij9rj4g6d4Vv7H4faBpuirgyfar1fts5OMEgECMcezVl2fwZPi34UaN8TvDllFqGm6tai5u7a2jy9ncZImVUHJjDhuByuemK7qeKxdGv7DGJR5tYt9fXoZ1MDQo0PbUW5Jb9bHirbD/Ev51C4UH76/nXaah8N7bbvjt8A9McZrk7/AMD/AGdiEjevSrUcTF3UU/n/AMA4sNj8JW0U/wACjJJCq/vJUAP+0Kk0qMaprNrpdl+/ubmZIIo0IJZ2YKo54HJAzWXL4dmhfaiOSTgAc5NRXT6n4Rgj1eB2tr6KVWt343JIDlWHuCM14eMx1Wgm5RSZ7VKhSqNQjK7Z9aaL+y74t0qCG78XSado0bHaEMv2iRjjsqcfm1ekad8MfB+l6ZJbRHUp7h1wLwOsLRH+8i4YZ/3s/Svnrwv+2X4+bRbHSPiDp1r4lS36XyH7NdnIwdxAKP8AiAeOtex+G/j98MPEUah9ck0W5IyYNVjMY/CRcqf0rjpYvEVIXrNp+WiIxGTYaNXm5eb11/Db8B8XwE+HZ1z+2tVbxDreoZz52pajvzznBwoOPYEV6VbxQWljBY2kMdva26CKGCJdqRqOwH5n3qnpWraZrmjQavouoW+oWFxkw3VtIHjkwcHaw64IINW6IRja8f8AM1a5XqrMk3e9G73qOitAuSbvejd71HRQFyTd70bveo6KAuSbveio6KAuM3UbqKKoQbqN1FFABuo3UUUAG6rul6Xf6zfrZ6fAZZDyTnAUepPYUUVhiajp0pTjuka0IKpUjB7M4v8Aa10KTwj+ybfW1tdGS/1vUbPSpZV4CxvJuZVHodgBJrxuTwCLayjt0i2RRIsagDAwBgD9KKK7ODMVUc61VvV2/U+f4/nLDRw9Oi7L3v0MqfwTCI2zEcMCCCKu/B34qax+zbq1zoXibTrzVvhxqFybhLq0XfPpUxwC23up43DvgEc8Eor3+J8PDGYJ1Ku8dj5/hDOcVDHRoXvGejufVt54H+GXxg8Op4s8G6tZSi7GV1PTGDKzHtIn971BCsK8wuf2btbn1hor/VbGGxB4uLdWkkk9ghwFP+8fzoor86wfEGOw9N04T089beh+lYrhnL69b28oWl5aX9Tzz4i6p8Gfg5LJpNsf7b8TY2DT7J1nuC3/AE1f7sX0HPtXzT4hTxF4515ta1mwh0+2i/49tOhyRHnux/iPqT+lFFe1kdH+0ZSqYluVvuMMxccujH6tFJvr1MttGmjYgpg1Yj0ycW7MzYG0nJ9MUUV9ZHDU7N2OD61Udrn2P+xx4gvbT9nnTdL1jT4L/Q3vbrYJFBeImTnaeoGcmvofxH4UtF046z4dYyWqrulgLZMY/vDvj1FFFfnFOcqThKD3tddD3ZpVZ1Iz6XOL3GjdRRX0R5IbqN1FFABuo3UUUAG6iiigD//Z";
const FW="↪ محوّلة\n";
const stars=()=>C._st||(C._st=ls.get("chtstar:"+me.id,{}));
const AI_RE=/@بيلو|@مساعد|@ai\b/i;
const QR=["👍","❤️","😂","😮","😢","🙏"];
const EMO=["😀","😃","😄","😁","😆","😅","😂","🤣","😊","😇","🙂","😉","😍","🥰","😘","😋","😛","😜","🤪","🤔","😐","😶","🙄","😏","😴","😌","😔","😷","🤒","🤯","🤠","😎","🤓","😕","🙁","😮","😲","😳","🥺","😢","😭","😱","😖","😞","😓","😩","😤","😡","🤬","👍","👎","👏","🙌","🙏","🤝","💪","👌","✌️","🤞","👋","🤗","❤️","🧡","💛","💚","💙","💜","🖤","💔","🔥","✨","🎉","🎊","💯","✅","❌","⭐","🌟","💡","📌","📢","📅","📝","🏆","🎯","🚀","🌹","☕","🍕"];
const PAL=["#e8604c","#e29a2d","#3aa675","#2fa0d9","#8a6be0","#d6538f","#16a3a3","#b7791f"];
const C={dms:[],blocks:[],mutes:null,polls:{},lp:{},sts:[],groups:{},gm:{},rcfg:{},rov:[],pk:null,ready:false,cur:null,msgs:{},byId:{},more:{},loading:{},rx:{},st:{},_sig:{},ov:{},typing:{},online:new Set(),pin:{},draft:{},
  reply:null,edit:null,newBelow:0,divider:{},openUnread:0,q:"",db:null,live:null,aiTyping:{},sending:false,mn:[],lastMe:null,srch:0};
const $=s=>document.querySelector(s);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const isMob=()=>!matchMedia("(min-width:1000px)").matches;
const onChat=()=>!!(S&&S.tab==="chat"&&session&&me&&loaded);
let _mmSrc=null,_mm=null;
const mem=id=>{if(_mmSrc!==D.members||_mm.size!==D.members.length){_mmSrc=D.members;_mm=new Map(D.members.map(m=>[m.id,m]))}return _mm.get(id)};
const fname=n=>String(n||"عضو").trim().split(/\s+/)[0];
const memName=id=>{const m=mem(id);return m?m.name:"عضو"};
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const col=id=>PAL[hash(id)%PAL.length];
/* لون مميّز لكل عضو جوه الروم: 48 خانة (24 درجة × حلقتين) بدون تكرار، والخانة بتتثبت أول ما العضو يظهر */
const NSLOT=48;
function ucolSlot(r,id){
  const M=C._cm||(C._cm={}),R=M[r]||(M[r]={});
  if(R[id]!=null)return R[id];
  const used=new Set(Object.values(R));let s=hash(id)%NSLOT,k=0;
  while(used.has(s)&&k<NSLOT){s=(s+1)%NSLOT;k++}
  return R[id]=s}
function ucolParts(r,id){const s=ucolSlot(r||"x",id),h=((s%24)*7%24)*15;return{h,ring:s>=24?1:0}}
const ucol=(r,id)=>{const p=ucolParts(r,id);return`hsl(${p.h} 70% calc(var(--nl) + ${p.ring?12:0}%))`};
const ucolBg=(r,id)=>{const p=ucolParts(r,id);return`hsl(${p.h} 55% ${p.ring?58:44}%)`};
const aiRoom=()=>"ai:"+me.id;
const isPriv=r=>!!r&&r.indexOf("ai:")===0;
const isDm=r=>!!r&&r.indexOf("d:")===0;
const dmRoom=(a,b)=>"d:"+(a<b?a+"_"+b:b+"_"+a);
const dmOther=r=>{const p=String(r).slice(2).split("_");return p[0]===me.id?p[1]:p[0]};
const reg=m=>!("user_id" in m)||!!m.user_id;
const isGrp=r=>!!r&&r.indexOf("g:")===0;
const gOf=r=>C.groups[String(r).slice(2)];
const gAdmin=r=>(C.gm[String(r).slice(2)]||[]).some(x=>x.member_id===me.id&&x.role==="admin");
/* ---- الجروبات القديمة (عام / لجان / بورد): نفس إعدادات المجموعات ---- */
const rIs=r=>!!r&&!isGrp(r)&&!isDm(r)&&r.indexOf("ai:")!==0;
const rcfg=r=>C.rcfg[r]||{send_admins_only:false,edit_admins_only:true,add_admins_only:true,description:"",avatar:null};
function rAdminOf(r,mid){
  const m=mem(mid);if(m&&m.is_admin)return true;
  if(C.rov.some(o=>o.room===r&&o.member_id===mid&&o.admin&&!o.removed))return true;
  if(r!=="general"){
    if(m&&m.role==="Board"&&m.committee===r)return true;
    if((D.board||[]).some(b=>b.member_id===mid&&(b.committees||[]).includes(r)))return true}
  return false}
const rAdmin=r=>rAdminOf(r,me.id);
const sendRO=r=>isGrp(r)?(()=>{const g=gOf(r);return!!(g&&g.send_admins_only&&!gAdmin(r))})():rIs(r)?(!!rcfg(r).send_admins_only&&!rAdmin(r)):false;
const byTime=(a,b)=>a.created_at<b.created_at?-1:a.created_at>b.created_at?1:0;
function rooms(){
  const s=new Set(["general"]);
  if(me.committee)s.add(me.committee);
  if(me.is_admin)D.members.forEach(m=>m.committee&&s.add(m.committee));
  (D.board||[]).filter(b=>b.member_id===me.id).forEach(b=>(b.committees||[]).forEach(c=>s.add(c)));
  C.rov.forEach(o=>{if(o.member_id!==me.id)return;if(o.extra&&!o.removed)s.add(o.room);if(o.removed&&!me.is_admin)s.delete(o.room)});
  Object.keys(C.groups).forEach(g=>s.add("g:"+g));
  C.dms.forEach(r=>s.add(r));
  return[...s]}
const allRooms=()=>rooms().concat([aiRoom()]);
const roomName=r=>isDm(r)?(memName(dmOther(r))||"عضو"):isGrp(r)?((gOf(r)||{}).name||"مجموعة"):r==="general"?"عام — كل الأعضاء":isPriv(r)?"بيلو":((typeof COMAR!=="undefined"&&COMAR[r])||(r==="Board"?"البورد":r));
function recips(r){
  if(isPriv(r))return[];
  if(isDm(r)){const m=mem(dmOther(r));return m?[m]:[]}
  if(isGrp(r))return(C.gm[r.slice(2)]||[]).map(x=>mem(x.member_id)).filter(Boolean);
  const L=(r==="general"?D.members.filter(reg):D.members.filter(m=>reg(m)&&m.committee===r));
  (D.board||[]).filter(b=>(b.committees||[]).includes(r)).forEach(b=>{const m=mem(b.member_id);if(m&&!L.includes(m))L.push(m)});
  C.rov.filter(o=>o.room===r&&o.extra&&!o.removed).forEach(o=>{const m=mem(o.member_id);if(m&&!L.includes(m))L.push(m)});
  const rem=new Set(C.rov.filter(o=>o.room===r&&o.removed).map(o=>o.member_id));
  return L.filter(m=>!rem.has(m.id))}
const muted=()=>C.mutes||ls.get("chtmute:"+me.id,[]);
const pinnedChats=()=>ls.get("chtpin:"+me.id,[]);
const fmtT=t=>new Date(t).toLocaleTimeString(LOC,{hour:"numeric",minute:"2-digit"});
const sameDay=(a,b)=>new Date(a).toDateString()===new Date(b).toDateString();
function dayLbl(t){const d=new Date(t),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);
  if(sameDay(d,n))return"النهاردة";if(sameDay(d,y))return"امبارح";
  return d.toLocaleDateString(LOC,{weekday:"long",day:"numeric",month:"long"})}
function listTime(t){if(!t)return"";const d=new Date(t),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);
  if(sameDay(d,n))return fmtT(t);if(sameDay(d,y))return"امبارح";
  if(n-d<6*864e5)return d.toLocaleDateString(LOC,{weekday:"long"});
  return d.toLocaleDateString(LOC,{day:"numeric",month:"numeric",year:"2-digit"})}
const oneLine=s=>String(s||"")===VPH?vphLabel():String(s||"").replace(/\s+/g," ").trim().slice(0,90);
/* ============ الرسايل الصوتية (أدمن بيلو بس) ============ */
const VPH="🎤 رسالة صوتية",REC_MAX=120000;
const vphLabel=()=>L2("🎤 رسالة صوتية","🎤 Voice message");
const vLoad=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:+v}catch(e){return d}};
const vSave=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
const V={a:null,id:null,urls:{},rate:[1,1.5,2].includes(vLoad("bl_vrate",1))?vLoad("bl_vrate",1):1,hide:vLoad("bl_vhide",0)?1:0};
const R={st:"idle",mr:null,stream:null,chunks:[],t0:0,tk:null,blob:null,ms:0,url:null,cancel:false,auto:false};
const K={on:false,st:"idle",room:null,ctx:null,stream:null,src:null,node:null,gain:null,el:null,lock:null,res:null,tk:null,mute:false,
  pre:[],preMs:0,utt:[],uttMs:0,voiced:0,hotMs:0,silMs:0,calMs:0,noiseSum:0,noise:.01,thr:.02,lvl:0,t0:0,idleAt:0,cap:"",fast:false,wait:null,mode:"fast",live:false,waitTxt:"",confirm:null};
const CALL_MAX=30*60e3,CALL_IDLE=120e3,CALL_SIL=1000,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SVG_MIC='<svg class="yi" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const SVG_MUTE='<svg class="yi" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/></svg>';
const SVG_STOP='<svg class="yi" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
const vmFmt=ms=>{const s=Math.max(0,Math.round((ms||0)/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function vmBars(w){return w.split("").map(c=>`<i style="height:${Math.max(14,Math.round(parseInt(c,36)/35*100))}%"></i>`).join("")}
function vmHtml(m){
  const wv=m.audio_wave&&/^[0-9a-z]{8,64}$/.test(m.audio_wave);
  return`<div class="vm" data-id="${m.id}" data-nt dir="ltr"><button class="vp" onclick="event.stopPropagation();vmToggle('${m.id}')" aria-label="${L2("تشغيل","Play")}">▶</button><div class="vb${wv?" wv":""}" onclick="event.stopPropagation();vmSeek('${m.id}',event)">${wv?vmBars(m.audio_wave):"<i></i>"}</div><span class="vt">${vmFmt(m.audio_ms)}</span><button class="vs" onclick="event.stopPropagation();vmRate()" title="${L2("سرعة التشغيل","Playback speed")}" aria-label="${L2("سرعة التشغيل","Playback speed")}">${V.rate}×</button></div>${m.kind==="ai"?`<button class="vx" data-nt onclick="event.stopPropagation();vmHide()">${V.hide?L2("إظهار النص","Show text"):L2("إخفاء النص","Hide text")}</button>`:""}`}
function vmSync(id){
  const el=document.querySelector('.vm[data-id="'+id+'"]');if(!el)return;
  const a=V.id===id?V.a:null,m=C.byId[id]||{};
  const d=a&&isFinite(a.duration)&&a.duration>0?a.duration:(m.audio_ms||0)/1000;
  el.querySelector(".vp").textContent=a&&!a.paused?"⏸":"▶";
  {const vb=el.querySelector(".vb"),p=a&&d?Math.min(1,a.currentTime/d):0;
   if(vb.classList.contains("wv")){const bs=vb.children,n=bs.length,k=Math.round(p*n);for(let i=0;i<n;i++)bs[i].classList.toggle("on",i<k)}
   else vb.firstElementChild.style.width=p*100+"%"}
  el.querySelector(".vt").textContent=vmFmt(a&&!a.paused&&a.currentTime?a.currentTime*1000:(m.audio_ms||d*1000))}
window.vmToggle=async function(id){
  const m=C.byId[id];if(!m||!m.audio_path)return;
  if(V.id===id&&V.a){if(V.a.paused)V.a.play().catch(()=>{});else V.a.pause();return}
  const prev=V.id;if(V.a){try{V.a.pause()}catch(e){}}
  let u=V.urls[m.audio_path];
  if(!u||u.exp<Date.now()){
    const x=await sb.storage.from("bello-voice").createSignedUrl(m.audio_path,3600);
    if(x.error||!x.data){toast(L2("مقدرتش أشغّل الصوت","Couldn't play the audio"),"bad");return}
    u=V.urls[m.audio_path]={u:x.data.signedUrl,exp:Date.now()+3000*1000}}
  const a=new Audio(u.u);V.a=a;V.id=id;a.playbackRate=V.rate;
  const up=()=>vmSync(id);
  a.addEventListener("timeupdate",up);a.addEventListener("play",up);a.addEventListener("pause",up);a.addEventListener("loadedmetadata",up);
  a.addEventListener("ended",()=>{a.currentTime=0;up()});
  a.addEventListener("error",()=>{toast(L2("مقدرتش أشغّل الصوت","Couldn't play the audio"),"bad");up()});
  if(prev&&prev!==id)vmSync(prev);
  a.play().catch(()=>{});vmSync(id)};
window.vmSeek=function(id,ev){
  if(V.id!==id||!V.a||!isFinite(V.a.duration)||!V.a.duration)return;
  const r=ev.currentTarget.getBoundingClientRect();
  V.a.currentTime=Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))*V.a.duration};
window.vmRate=function(){
  V.rate=V.rate===1?1.5:V.rate===1.5?2:1;vSave("bl_vrate",V.rate);
  document.querySelectorAll(".vm .vs").forEach(b=>b.textContent=V.rate+"×");
  if(V.a)V.a.playbackRate=V.rate};
window.vmHide=function(){V.hide=V.hide?0:1;vSave("bl_vhide",V.hide);if(C.cur)paintMsgs({mode:"keep"})};
/* مراحل معالجة بيلو: الصوت = 3 خطوات (بيسمع ← بيفكر ← بيرد)، النص = وصف المرحلة الحالية */
function aiStage(room){
  const m=C.byId[(C.aiMsg||{})[room]]||{},voice=!!m.audio_path,st=m.ai_stage||"start";
  const L={start:L2("بيستلم رسالتك…","Getting your message…"),listening:L2("بيسمع التسجيل…","Listening to the recording…"),thinking:L2("بيفكر…","Thinking…"),working:L2("بينفّذ على الموقع…","Working on the site…"),replying:L2("بيكتب الرد…","Writing the reply…"),speaking:L2("بيسجّل الرد الصوتي…","Recording the voice reply…")};
  const steps=voice?[["🎧",["listening"]],["🧠",["thinking","working"]],["🎙️",["replying","speaking"]]]:[];
  let cur=steps.findIndex(s=>s[1].includes(st));if(cur<0)cur=st==="start"?-1:0;
  return{text:L[st]||L2("بيكتب…","Typing…"),steps,cur}}
/* ============ مكالمة بيلو (اتصال صوتي هاندز-فري) ============ */
/* اتكلم → الصمت بيتكشف تلقائي → كلامك يتبعت لبيلو → رده يتشغّل لوحده → يرجع يسمعك. نفس مسار الرسايل الصوتية (يعني نفس الأدوات والسجل). */
function wavBlob(pcm,SR){
  const dv=new DataView(new ArrayBuffer(44+pcm.length*2));
  const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  w(0,"RIFF");dv.setUint32(4,36+pcm.length*2,true);w(8,"WAVEfmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
  dv.setUint32(24,SR,true);dv.setUint32(28,SR*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,"data");dv.setUint32(40,pcm.length*2,true);
  for(let i=0;i<pcm.length;i++)dv.setInt16(44+i*2,pcm[i],true);
  return new Blob([dv],{type:"audio/wav"})}
function pcmWav(chunks,sr){
  let n=0;for(const c of chunks)n+=c.length;
  const all=new Float32Array(n);let o=0;for(const c of chunks){all.set(c,o);o+=c.length}
  const ratio=sr/16000,len=Math.floor(n/ratio),pcm=new Int16Array(len);
  for(let i=0;i<len;i++){const a=Math.floor(i*ratio),b=Math.max(a+1,Math.min(n,Math.floor((i+1)*ratio)));let s=0;for(let j=a;j<b;j++)s+=all[j];const v=Math.max(-1,Math.min(1,s/(b-a)));pcm[i]=v<0?v*0x8000:v*0x7fff}
  return wavBlob(pcm,16000)}
function callListen(){K.st="listen";K.pre=[];K.preMs=0;K.utt=[];K.uttMs=0;K.voiced=0;K.hotMs=0;K.silMs=0;K.idleAt=Date.now();callPaint()}
function callChunk(f){
  if(!K.on||!K.ctx)return;
  const dur=f.length/K.ctx.sampleRate*1000;
  let s=0;for(let i=0;i<f.length;i++)s+=f[i]*f[i];
  const rms=Math.sqrt(s/f.length);K.lvl=K.lvl*.85+rms*.15;
  if(K.live){liveChunk(f);return}
  if(K.st!=="listen"&&K.st!=="speech")return;
  if(K.mute)return;
  if(K.st==="listen"){
    if(K.calMs<700){K.calMs+=dur;K.noiseSum+=rms*dur;K.noise=K.noiseSum/K.calMs;K.thr=Math.min(.08,Math.max(.015,K.noise*3));return}
    K.pre.push(f);K.preMs+=dur;while(K.preMs>400&&K.pre.length>1){K.preMs-=K.pre[0].length/K.ctx.sampleRate*1000;K.pre.shift()}
    if(rms>K.thr){K.hotMs+=dur;if(K.hotMs>=140){K.st="speech";K.utt=K.pre;K.uttMs=K.preMs;K.voiced=K.hotMs;K.silMs=0;K.pre=[];K.preMs=0;callPaint()}}
    else{K.hotMs=0;K.noise=K.noise*.98+rms*.02;K.thr=Math.min(.08,Math.max(.015,K.noise*3))}
    return}
  K.utt.push(f);K.uttMs+=dur;
  if(rms>K.thr){K.silMs=0;K.voiced+=dur}else K.silMs+=dur;
  if(K.silMs>=CALL_SIL||K.uttMs>=60000)callSend()}
async function callFindReply(id){
  for(let i=0;i<4;i++){
    const x=await sb.from("chat_messages").select("*").eq("reply_to",id).eq("kind","ai").order("created_at",{ascending:false}).limit(1);
    if(x.data&&x.data[0]){const m=x.data[0];C.byId[m.id]=Object.assign(C.byId[m.id]||{},m);return m}
    await sleep(1200)}
  return null}
const arVoice=()=>{try{const vs=speechSynthesis.getVoices()||[];return vs.find(v=>/^ar[-_]EG/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null}catch(e){return null}};
function callSpeakText(t){return new Promise(res=>{
  try{const ss=window.speechSynthesis;if(!ss||!t){res();return}
    const clean=String(t).replace(/https?:\/\/\S+/g,"").replace(/[*_`#>|~]/g,"").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu,"").replace(/\s*\n+\s*/g,". ").trim().slice(0,600);
    if(!clean){res();return}
    const u=new SpeechSynthesisUtterance(clean),v=arVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang="ar-EG";u.rate=V.rate;
    u.onend=u.onerror=()=>{K.res=null;res()};K.res=res;ss.cancel();ss.speak(u)}
  catch(e){res()}})}
window.callVoice=function(){
  const modes=arVoice()?["fast","nat","live"]:["nat","live"];
  const nx=modes[(modes.indexOf(K.mode)+1)%modes.length];
  const cross=K.on&&(nx==="live"||K.mode==="live");      // الدخول/الخروج من اللحظي محتاج مكالمة جديدة
  K.mode=nx;K.fast=nx==="fast";try{localStorage.setItem("bl_callmode",nx)}catch(e){}
  if(cross){callEnd();setTimeout(()=>window.chtCall(),300);return}
  callPaint()};
async function callPlay(m){
  K.st="play";K.cap=m.body||"";callPaint();
  if(m.audio_path&&!K.fast){
    const x=await sb.storage.from("bello-voice").createSignedUrl(m.audio_path,600);
    if(!x.error&&x.data&&K.on){
      await new Promise(res=>{const a=K.el;K.res=res;a.onended=a.onerror=()=>{K.res=null;res()};a.src=x.data.signedUrl;a.playbackRate=V.rate;a.play().catch(()=>{K.res=null;res()})});
      return}}
  if(K.on)await callSpeakText(m.body)}   // النطق فشل → صوت المتصفح كاحتياطي
async function callSend(){
  if(K.st!=="speech")return;
  const utt=K.utt,ms=Math.round(K.uttMs),voiced=K.voiced,sr=K.ctx.sampleRate;
  K.utt=[];K.st="send";callPaint();
  if(voiced<400){callListen();return}                     // ضجة قصيرة مش كلام
  try{
    const wav=pcmWav(utt,sr),path=me.id+"/call-"+(K.fast?"f-":"")+Date.now()+"-"+Math.random().toString(36).slice(2,7)+".wav";
    const u=await sb.storage.from("bello-voice").upload(path,wav,{contentType:"audio/wav"});
    if(u.error)throw new Error(u.error.message);
    const x=await sb.from("chat_messages").insert({room:K.room,member_id:me.id,body:VPH,audio_path:path,audio_ms:ms}).select().single();
    if(x.error){sb.storage.from("bello-voice").remove([path]);throw new Error(x.error.message)}
    onMsgIns(x.data);
    K.st="wait";callPaint();
    const id=x.data.id,room=K.room;
    // أول واحد يوصل يكسب: رد بيلو عبر الـ realtime (أسرع) أو رد الدالة + استعلام احتياطي
    const rep=await new Promise(done=>{
      let fin=false;const ok=m=>{if(!fin){fin=true;K.wait=null;done(m)}};
      K.wait={id,res:ok};
      callAI(id,room).then(()=>callFindReply(id)).then(m=>{if(m)ok(m);else setTimeout(()=>ok(null),2500)}).catch(()=>ok(null));
      setTimeout(()=>ok(null),100000)});
    if(!K.on)return;
    if(rep)await callPlay(rep);else toast(L2("بيلو ماردّش — كمّل كلامك","Bilo didn't reply — keep talking"),"bad");
    await sleep(350)}                                      // ذيل الصدى قبل ما نرجع نسمع
  catch(e){toast("المكالمة: "+(e.message||e),"bad")}
  if(K.on)callListen()}
function callPaint(){
  const o=$("#bl-call");if(!o)return;
  o.className="on "+K.st+(K.mute?" mute":"")+(K.live?" live":"");
  const L={conn:L2("بيتصل…","Connecting…"),listen:K.mute?L2("المايك مكتوم","Mic muted"):L2("سامعك… اتكلم","Listening… speak"),speech:L2("بسمعك…","Hearing you…"),send:L2("بيبعت كلامك…","Sending…"),wait:K.waitTxt||(L2("بيلو ","Bilo ")+aiStage(K.room).text),play:L2("بيلو بيتكلم…","Bilo is speaking…")};
  $("#cl-st").textContent=L[K.st]||"";
  $("#cl-cap").textContent=K.st==="play"?K.cap:"";
  const m=$("#cl-mute");if(m){m.innerHTML=K.mute?SVG_MUTE:SVG_MIC;m.setAttribute("aria-pressed",K.mute?"true":"false")}
  const md=$("#cl-mode");if(md)md.textContent=K.mode==="live"?L2("الوضع: لحظي 🔴 (تجريبي)","Mode: Live 🔴 (beta)"):K.mode==="fast"?L2("الصوت: سريع ⚡ (صوت الجهاز)","Voice: fast ⚡ (device voice)"):L2("الصوت: طبيعي 🎙️ (أبطأ)","Voice: natural 🎙️ (slower)")}
window.callMute=function(){
  K.mute=!K.mute;
  if(K.mute){K.pre=[];K.preMs=0;K.hotMs=0;if(K.st==="speech"){K.utt=[];K.st="listen"}}
  callPaint()};
window.callSendNow=function(){if(K.st==="speech")callSend()};
function callEnd(msg){
  if(!K.on)return;liveStop();if(K.confirm)window.callConfirmDone(false);K.on=false;K.st="idle";K.mute=false;K.waitTxt="";clearInterval(K.tk);
  try{K.node&&K.node.disconnect();K.src&&K.src.disconnect();K.gain&&K.gain.disconnect()}catch(e){}
  try{K.stream&&K.stream.getTracks().forEach(t=>t.stop())}catch(e){}
  try{K.ctx&&K.ctx.close()}catch(e){}
  try{K.el&&K.el.pause()}catch(e){}
  try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
  try{K.lock&&K.lock.release()}catch(e){}
  if(K.res){const r=K.res;K.res=null;r()}
  K.ctx=K.stream=K.node=K.src=K.gain=K.lock=null;K.pre=[];K.utt=[];
  const o=$("#bl-call");if(o)o.className="";
  if(msg)toast(msg);
  paintMic()}
window.chtCall=async function(){
  if(K.on){callEnd();return}
  if(!micOk()||R.st!=="idle")return;
  K.room=C.cur;K.mute=false;K.cap="";K.wait=null;
  try{speechSynthesis.getVoices()}catch(e){}
  {let pm="";try{pm=localStorage.getItem("bl_callmode")||""}catch(e){}
   if(!["fast","nat","live"].includes(pm))pm="live";   // الافتراضي: لحظي (Gemini Live)
   if(pm==="fast"&&!arVoice())pm="nat";
   K.mode=pm;K.fast=pm==="fast";K.live=false}
  K.el=new Audio();K.el.src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";K.el.play().catch(()=>{});   // فتح الصوت بلمسة المستخدم (iOS)
  try{K.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){toast(L2("لازم تسمح للمتصفح يستخدم المايك","Allow microphone access in the browser"),"bad");return}
  try{
    const AC=window.AudioContext||window.webkitAudioContext;K.ctx=new AC();await K.ctx.resume();
    K.src=K.ctx.createMediaStreamSource(K.stream);K.gain=K.ctx.createGain();K.gain.gain.value=0;
    try{
      const url=URL.createObjectURL(new Blob(['class P extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor("blcap",P)'],{type:"application/javascript"}));
      await K.ctx.audioWorklet.addModule(url);URL.revokeObjectURL(url);
      K.node=new AudioWorkletNode(K.ctx,"blcap");K.node.port.onmessage=e=>callChunk(e.data)}
    catch(e){K.node=K.ctx.createScriptProcessor(4096,1,1);K.node.onaudioprocess=e=>callChunk(new Float32Array(e.inputBuffer.getChannelData(0)))}
    K.src.connect(K.node);K.node.connect(K.gain);K.gain.connect(K.ctx.destination)}
  catch(e){try{K.stream.getTracks().forEach(t=>t.stop())}catch(_){}try{K.ctx&&K.ctx.close()}catch(_){}K.ctx=null;toast(L2("المتصفح مش بيدعم المكالمات الصوتية","This browser doesn't support voice calls"),"bad");return}
  try{K.lock=await navigator.wakeLock.request("screen")}catch(e){}
  K.on=true;K.calMs=0;K.noiseSum=0;K.noise=.01;K.thr=.02;K.lvl=0;K.t0=Date.now();
  $("#cl-av").innerHTML=avHtml(K.room);
  if(K.mode==="live"){K.live=true;liveStart()}else callListen();
  paintMic();
  K.tk=setInterval(()=>{
    if(!K.on)return;
    const el=Date.now()-K.t0,t=$("#cl-t"),ring=$("#cl-ring");
    if(t)t.textContent=vmFmt(el);
    if(ring)ring.style.setProperty("--lv",Math.min(1,K.lvl*14).toFixed(2));
    if(el>=CALL_MAX)callEnd(L2("المكالمة خلصت (30 دقيقة)","Call ended (30 min limit)"));
    else if(K.st==="listen"&&Date.now()-K.idleAt>CALL_IDLE)callEnd(L2("المكالمة اتقفلت لإنك ساكت من فترة","Call ended due to inactivity"))},100)};
/* ============ الوضع اللحظي (Gemini Live) — تجريبي ============ */
/* المتصفح بيتكلم مع Gemini مباشرة بتوكن مؤقت من الدالة. صوت لحظي + مقاطعة. أدوات بيلو للقراءة بس (بتتنفذ على السيرفر). */
const LV={lang:true,ws:null,cfg:null,handle:null,ready:false,ever:false,ended:true,tries:0,ep:0,pend:[],pendN:0,srcs:[],nextT:0,turns:[],cu:"",ca:"",t0:0};
const LV_EP=["wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent","wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained"];
const u8b64=u8=>{let s="";for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
async function blFn(body){
  const go=tok=>fetch(SUPABASE_URL+"/functions/v1/bello-agent",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+tok,"Content-Type":"application/json"},body:JSON.stringify(body)});
  let s=(await sb.auth.getSession()).data.session;
  let r=await go(s?s.access_token:SUPABASE_ANON_KEY);
  if(r.status===401){                                   // التوكن قديم/ناقص: جدّد الجلسة وجرّب مرة تانية
    try{const x=await sb.auth.refreshSession();s=x&&x.data&&x.data.session}catch(e){s=null}
    if(s)r=await go(s.access_token)}
  const o=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error((o.detail||o.error||o.message||"خطأ")+" (HTTP "+r.status+")");
  return o}
/* لو الوضع اللحظي مش متاح (موديل/حصة/اتصال) المكالمة بتكمّل بالوضع السريع أو الطبيعي من غير ما تتقفل — ومن غير ما نحفظ الاختيار ده */
function liveFallback(why){
  if(!K.on)return;
  LV.ended=true;try{LV.ws&&LV.ws.close()}catch(e){}LV.ws=null;liveFlush();
  K.live=false;K.mode=arVoice()?"fast":"nat";K.fast=K.mode==="fast";
  toast("الوضع اللحظي مش متاح ("+String(why).slice(0,120)+") — كمّلت بالوضع "+(K.fast?"السريع":"الطبيعي"),"bad");
  callListen()}
function liveSend(o){try{if(LV.ws&&LV.ws.readyState===1)LV.ws.send(JSON.stringify(o))}catch(e){}}
async function liveStart(){
  Object.assign(LV,{lang:true,ended:false,handle:null,tries:0,ep:0,ever:false,ready:false,pend:[],pendN:0,srcs:[],nextT:0,turns:[],cu:"",ca:"",t0:Date.now()});
  K.st="conn";callPaint();
  try{LV.cfg=await blFn({mode:"live_token"})}
  catch(e){liveFallback(e.message||"خطأ");return}
  liveOpen()}
function liveOpen(){
  if(!K.on||LV.ended)return;
  LV.ready=false;
  const ws=new WebSocket(LV_EP[LV.ep]+"?access_token="+encodeURIComponent(LV.cfg.token));LV.ws=ws;
  ws.onopen=()=>liveSend({setup:{
    model:LV.cfg.model,
    generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:LV.cfg.voice}}}},
    systemInstruction:{parts:[{text:LV.cfg.system}]},
    tools:LV.cfg.tools,
    inputAudioTranscription:(LV.lang&&LV.cfg.sttLang&&LV.cfg.sttLang!=="off")?{languageCodes:[LV.cfg.sttLang]}:{},outputAudioTranscription:{},
    sessionResumption:LV.handle?{handle:LV.handle}:{}}});
  ws.onmessage=async ev=>{let t=ev.data;try{if(t instanceof Blob)t=await t.text();liveMsg(JSON.parse(t))}catch(e){console.warn("live msg",e)}};
  ws.onerror=()=>{};
  ws.onclose=ev=>{if(LV.ws!==ws)return;LV.ws=null;liveClosed(ev)}}
function liveClosed(ev){
  if(!K.on||LV.ended)return;
  if(!LV.ever&&LV.lang&&LV.cfg&&LV.cfg.sttLang&&LV.cfg.sttLang!=="off"){LV.lang=false;liveOpen();return}   // الموديل رفض تحديد لغة التفريغ: جرّب من غيره
  if(!LV.ever&&LV.ep===0){LV.ep=1;liveOpen();return}                         // العنوان الأول مفتحش: جرّب التاني
  if(LV.ever&&LV.handle&&LV.tries<3){LV.tries++;setTimeout(liveOpen,300);return}  // استئناف الجلسة بنفس الهاندل
  if(!LV.ever){liveFallback((ev&&ev.reason)||"الاتصال فشل");return}
  toast("الوضع اللحظي اتقطع"+(ev&&ev.reason?": "+ev.reason:""),"bad");callEnd()}
function liveMsg(m){
  K.idleAt=Date.now();
  if(m.setupComplete){LV.ready=true;LV.ever=true;LV.tries=0;K.st="listen";callPaint();return}
  if(m.sessionResumptionUpdate){const u=m.sessionResumptionUpdate;if(u.newHandle&&u.resumable!==false)LV.handle=u.newHandle;return}
  if(m.goAway){try{LV.ws&&LV.ws.close()}catch(e){}return}
  if(m.toolCall){liveTools(m.toolCall.functionCalls||[]);return}
  const sc=m.serverContent;if(!sc)return;
  if(sc.interrupted){liveFlush();liveTurnEnd()}
  if(sc.inputTranscription&&sc.inputTranscription.text){LV.cu+=sc.inputTranscription.text;if(!LV.srcs.length&&K.st!=="wait"){K.st="speech";callPaint()}}
  if(sc.outputTranscription&&sc.outputTranscription.text){LV.ca+=sc.outputTranscription.text;K.cap=LV.ca;if(K.st!=="wait"){K.st="play";callPaint()}}
  const parts=(sc.modelTurn&&sc.modelTurn.parts)||[];
  for(const p of parts)if(p.inlineData&&p.inlineData.data)livePlay(p.inlineData.data);
  if(sc.turnComplete)liveTurnEnd()}
function liveTurnEnd(){
  const u=LV.cu.trim(),a=LV.ca.trim();LV.cu="";LV.ca="";
  if(u)LV.turns.push({role:"user",text:u});
  if(a)LV.turns.push({role:"ai",text:a});
  if(K.on&&!LV.srcs.length&&K.st!=="wait"){K.st="listen";callPaint()}}
/* عمليات خطيرة (مسح / إشعار جماعي / تعديل جماعي / تراجع): السيرفر مش بينفّذ غير لما الأدمن يدوس "موافق" هنا على الشاشة */
function callConfirm(summary){return new Promise(res=>{
  const box=$("#cl-confirm");if(!box){res(false);return}
  $("#cl-cf-h").textContent=L2("⚠️ تأكيد التنفيذ","⚠️ Confirm action");
  $("#cl-cf-t").textContent=summary;
  $("#cl-cf-no").textContent=L2("إلغاء","Cancel");$("#cl-cf-ok").textContent=L2("موافق، نفّذ","Yes, do it");
  box.classList.add("on");K.waitTxt=L2("مستني تأكيدك على الشاشة…","Waiting for your confirmation…");callPaint();
  try{navigator.vibrate&&navigator.vibrate(60)}catch(_){}
  K.confirm={res,tm:setTimeout(()=>window.callConfirmDone(false),60000)}})}
window.callConfirmDone=function(ok){
  const c=K.confirm;if(!c)return;K.confirm=null;clearTimeout(c.tm);
  const box=$("#cl-confirm");if(box)box.classList.remove("on");
  c.res(!!ok)};
async function liveTools(calls){
  if(!calls.length)return;
  K.st="wait";K.waitTxt="بيلو بيشتغل على طلبك…";callPaint();
  const out=[];let did=0;
  for(const c of calls){
    let res;
    try{let j=await blFn({mode:"live_tool",name:c.name,args:c.args||{}});
      if(j.pending){const ok=await callConfirm(j.pending.summary);K.waitTxt=L2("بيلو بيشتغل على طلبك…","Bilo is working on it…");callPaint();j=await blFn({mode:"live_confirm",token:j.pending.token,approve:ok})}
      res=j.result;if(j.mutating&&!(res&&(res.error||res.cancelled)))did++}
    catch(e){res={error:String(e.message||e)}}
    out.push({id:c.id,name:c.name,response:{result:res}})}
  K.waitTxt="";if(did)toast(L2("اتنفّذ على الموقع ✅","Done on the site ✅"));
  liveSend({toolResponse:{functionResponses:out}});
  if(K.on&&!LV.srcs.length){K.st="listen";callPaint()}}
/* صوت المايك → PCM16 16kHz → Gemini (كل ~100ms) */
function liveChunk(f){
  if(!LV.ready||K.mute||!K.ctx)return;
  LV.pend.push(f);LV.pendN+=f.length;
  if(LV.pendN<Math.round(K.ctx.sampleRate*.1))return;
  const all=new Float32Array(LV.pendN);let o=0;for(const c of LV.pend){all.set(c,o);o+=c.length}
  LV.pend=[];LV.pendN=0;
  const ratio=K.ctx.sampleRate/16000,len=Math.floor(all.length/ratio),pcm=new Int16Array(len);
  for(let i=0;i<len;i++){const a=Math.floor(i*ratio),b=Math.max(a+1,Math.min(all.length,Math.floor((i+1)*ratio)));let s=0;for(let j=a;j<b;j++)s+=all[j];const v=Math.max(-1,Math.min(1,s/(b-a)));pcm[i]=v<0?v*0x8000:v*0x7fff}
  liveSend({realtimeInput:{audio:{data:u8b64(new Uint8Array(pcm.buffer)),mimeType:"audio/pcm;rate=16000"}}})}
/* رد Gemini (PCM16 24kHz) → تشغيل متتابع بدون فجوات */
function livePlay(b64s){
  if(!K.ctx)return;
  const u8=Uint8Array.from(atob(b64s),c=>c.charCodeAt(0)),n=u8.length>>1,dv=new DataView(u8.buffer),f=new Float32Array(n);
  for(let i=0;i<n;i++)f[i]=dv.getInt16(i*2,true)/32768;
  const ab=K.ctx.createBuffer(1,n,24000);ab.copyToChannel(f,0);
  const s=K.ctx.createBufferSource();s.buffer=ab;s.connect(K.ctx.destination);
  LV.nextT=Math.max(LV.nextT,K.ctx.currentTime+.05);s.start(LV.nextT);LV.nextT+=ab.duration;
  LV.srcs.push(s);
  s.onended=()=>{LV.srcs=LV.srcs.filter(x=>x!==s);if(K.on&&!LV.srcs.length&&K.st==="play"){K.st="listen";callPaint()}};
  if(K.st!=="wait"&&K.st!=="play"){K.st="play";callPaint()}}
function liveFlush(){for(const s of LV.srcs){try{s.onended=null;s.stop()}catch(e){}}LV.srcs=[];LV.nextT=0}
function liveStop(){
  if(!K.live)return;K.live=false;LV.ended=true;
  liveFlush();
  try{LV.ws&&LV.ws.close()}catch(e){}LV.ws=null;
  liveTurnEnd();
  const turns=LV.turns,secs=Math.round((Date.now()-LV.t0)/1000);LV.turns=[];
  if(turns.length||secs>5)blFn({mode:"live_log",turns,seconds:secs}).catch(()=>{})}
/* --- التسجيل --- */
function micOk(){return !!(me&&me.is_admin&&window.BL_AGENT&&C.cur&&isPriv(C.cur)&&navigator.mediaDevices&&window.MediaRecorder)}
/* واتساب ستايل: اضغط مطوّلًا وسجّل، سيب الإصبع = إرسال، اسحب بعيد = إلغاء. ضغطة قصيرة = التسجيل يكمّل لحد ما تدوس تاني */
const CHIPS_AG=[["مين غايب النهارده؟","Who is absent today?"],["مين متأخر في التاسكات؟","Who is late on tasks?"],["إيه الأحداث الجاية؟","What are the upcoming events?"],["أعلى 5 تقييمات الشهر ده","Top 5 ratings this month"],["ملخص الحضور الأسبوع ده","This week's attendance summary"],["↩️ تراجع عن آخر أمر","↩️ Undo my last command"]];
const CHIPS_MB=[["درجتي كام؟","What's my score?"],["إيه المواعيد الجاية؟","What's coming up?"],["إيه اللي نزّل درجتي؟","What lowered my score?"],["أحسّن تقييمي إزاي؟","How can I improve my rating?"]];
function chipSet(){return(me&&me.is_admin&&window.BL_AGENT)?CHIPS_AG:CHIPS_MB}
function paintChips(){
  const box=$("#cp-chips"),ta=$("#cht-ta"),r=C.cur;if(!box||!ta)return;
  if(!ta.dataset.chip){ta.dataset.chip="1";ta.addEventListener("input",paintChips)}
  const show=r&&isPriv(r)&&!C.edit&&!ta.value.trim()&&!K.on&&R.st==="idle"&&!C.aiTyping[r];
  if(!show){box.innerHTML="";box.style.display="none";return}
  box.style.display="";
  box.innerHTML=chipSet().map((c,i)=>`<button type="button" data-i="${i}" data-nt>${esc(L2(c[0],c[1]))}</button>`).join("");
  box.onclick=e=>{const b=e.target.closest("button[data-i]");if(!b)return;const c=chipSet()[+b.dataset.i];if(!c)return;ta.value=L2(c[0],c[1]);window.chtSend()}}
const H={t:0,x:0,y:0,wasRec:false,active:false};
function micBind(){
  const b=$("#cht-mic");if(!b||b.dataset.hold)return;b.dataset.hold="1";
  b.addEventListener("pointerdown",e=>{
    if(b.disabled||K.on||R.st==="proc"||R.st==="rdy")return;
    e.preventDefault();H.wasRec=R.st==="rec";H.t=Date.now();H.x=e.clientX;H.y=e.clientY;H.active=true;
    try{b.setPointerCapture(e.pointerId)}catch(_){}
    if(!H.wasRec)window.chtMic()});
  b.addEventListener("pointermove",e=>{
    if(!H.active||H.wasRec||R.st!=="rec")return;
    if(Math.hypot(e.clientX-H.x,e.clientY-H.y)>90){H.active=false;window.chtVoiceCancel();try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}}});
  b.addEventListener("pointerup",()=>{
    if(!H.active)return;H.active=false;
    if(H.wasRec){recStop();return}
    if(R.st!=="rec")return;
    if(Date.now()-H.t>=600){R.auto=true;recStop()}});
  b.addEventListener("pointercancel",()=>{if(H.active&&!H.wasRec&&R.st==="rec"){H.active=false;window.chtVoiceCancel()}});
  b.addEventListener("click",e=>{if(e.detail===0)window.chtMic()});                 // الكيبورد
}
function paintMic(){
  const b=$("#cht-mic"),bar=$("#cp-voice");if(!b||!bar)return;
  micBind();
  const ok=micOk();
  if(!ok&&K.on)callEnd();
  if(!ok&&(R.st==="rdy"||R.st==="rec")){window.chtVoiceCancel();return}
  b.style.display=ok?"":"none";
  b.classList.toggle("rec",R.st==="rec");
  b.innerHTML=R.st==="rec"?SVG_STOP:SVG_MIC;
  b.disabled=R.st==="proc"||R.st==="rdy"||K.on;
  const cb=$("#cht-call");if(cb){cb.style.display=ok?"":"none";cb.disabled=R.st!=="idle"&&!K.on;cb.classList.toggle("live",K.on)}
  b.title=R.st==="rec"?"إيقاف التسجيل":"تسجيل صوتي";
  bar.className=R.st==="idle"?"":"on "+R.st;
  const h=$("#vr-h");if(h)h.textContent=R.st==="proc"?L2("بجهّز التسجيل…","Preparing…"):L2("بيسجّل… سيب الإصبع للإرسال · اسحب للإلغاء · أو دوس ⏹","Recording… release to send · slide away to cancel · or tap ⏹")}
function recFree(){clearInterval(R.tk);if(R.stream){R.stream.getTracks().forEach(t=>t.stop());R.stream=null}}
function recStop(){clearInterval(R.tk);try{R.mr.stop()}catch(e){recFree();R.st="idle";paintMic()}}
function voiceReset(){
  if(R.url){try{URL.revokeObjectURL(R.url)}catch(e){}}
  R.blob=null;R.url=null;R.ms=0;R.st="idle";
  const a=$("#vr-a");if(a){try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}}
  paintMic()}
window.chtVoiceCancel=function(){
  if(R.st==="rec"){R.cancel=true;recStop();return}
  if(R.st==="rdy")voiceReset()};
window.chtMic=async function(){
  if(R.st==="rec"){recStop();return}
  if(K.on||R.st!=="idle"||!micOk())return;
  try{R.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){toast(L2("لازم تسمح للمتصفح يستخدم المايك","Allow microphone access in the browser"),"bad");return}
  const mt=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  try{R.mr=mt?new MediaRecorder(R.stream,{mimeType:mt}):new MediaRecorder(R.stream)}
  catch(e){recFree();toast(L2("المتصفح مش بيدعم التسجيل","This browser can't record audio"),"bad");return}
  R.chunks=[];R.cancel=false;
  R.mr.ondataavailable=e=>{if(e.data&&e.data.size)R.chunks.push(e.data)};
  R.mr.onstop=recDone;
  R.mr.start(250);R.t0=Date.now();R.st="rec";
  const t=$("#vr-t");if(t)t.textContent="0:00";
  R.tk=setInterval(()=>{const ms=Date.now()-R.t0;if(t)t.textContent=vmFmt(ms);if(ms>=REC_MAX)recStop()},250);
  paintMic()};
async function recDone(){
  const ms=Date.now()-R.t0,type=(R.mr&&R.mr.mimeType)||"audio/webm";recFree();
  if(R.cancel){R.cancel=false;R.chunks=[];R.st="idle";paintMic();return}
  R.st="proc";paintMic();
  const raw=new Blob(R.chunks,{type});R.chunks=[];
  if(ms<700){R.st="idle";paintMic();toast(L2("التسجيل قصير أوي","Recording is too short"),"bad");return}
  let out=raw;
  try{out=await toWav(raw)}catch(e){console.warn("wav",e)}
  R.blob=out;R.ms=ms;R.url=URL.createObjectURL(out);
  const a=$("#vr-a");if(a)a.src=R.url;
  R.st="rdy";paintMic();
  if(R.auto){R.auto=false;window.chtSend()}}
/* تحويل لـ WAV مونو 16kHz: بيشتغل على كل المتصفحات وجيميناي بيقبله مباشرة */
async function toWav(blob){
  const buf=await blob.arrayBuffer(),AC=window.AudioContext||window.webkitAudioContext,ac=new AC();
  let dec;try{dec=await new Promise((ok,no)=>ac.decodeAudioData(buf,ok,no))}finally{try{ac.close()}catch(e){}}
  const SR=16000,off=new OfflineAudioContext(1,Math.max(1,Math.ceil(dec.duration*SR)),SR),src=off.createBufferSource();
  src.buffer=dec;src.connect(off.destination);src.start();
  const pcm=(await off.startRendering()).getChannelData(0),dv=new DataView(new ArrayBuffer(44+pcm.length*2));
  const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  w(0,"RIFF");dv.setUint32(4,36+pcm.length*2,true);w(8,"WAVEfmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
  dv.setUint32(24,SR,true);dv.setUint32(28,SR*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,"data");dv.setUint32(40,pcm.length*2,true);
  for(let i=0;i<pcm.length;i++){const s=Math.max(-1,Math.min(1,pcm[i]));dv.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true)}
  const out=new Blob([dv],{type:"audio/wav"});out.wave=peaksOf(pcm);return out}
/* موجة الصوت: 40 عمود (0..35 بصيغة base36) */
function peaksOf(f,bins=40){
  const n=f.length;if(n<bins)return"";
  const per=Math.floor(n/bins),r=[];let mx=1e-6;
  for(let b=0;b<bins;b++){let s=0;for(let i=b*per;i<(b+1)*per;i++)s+=f[i]*f[i];const v=Math.sqrt(s/per);r.push(v);if(v>mx)mx=v}
  return r.map(v=>Math.min(35,Math.round(v/mx*35)).toString(36)).join("")}
function body(t,ai){
  /* لينك ماركداون [اسم](رابط) يظهر باسمه، والرابط العادي ما ياخدش القوس أو النقطة اللي بعده */
 let h=E(t).replace(/\[([^\]\n]+)\]\s*\((https?:\/\/[^\s<)]+)\)|(https?:\/\/[^\s<]*[^\s<)\].,،؛:!؟])/g,(m,label,u1,u2)=>`<a href="${u1||u2}" target="_blank" rel="noopener noreferrer">${label?"📎 "+label:u2}</a>`).replace(/\n/g,"<br>");
  if(ai)h=h.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
  h=h.replace(/(^|[\s>])@([^\s@<]+)/g,(m,p,n)=>`${p}<span class="mn${n===fname(me.name)?" me":""}">@${n}</span>`);
  return h}
/* ============ أفاتار ============ */
function avHtml(r,cls,st){
  cls=cls||"";st=st||"";
  if(isPriv(r))return`<div class="cav ${cls}" style="${st}"><img src="${BELLO}" alt=""></div>`;
  if(isDm(r)){const o=dmOther(r),m=mem(o);return m&&m.avatar_url?`<div class="cav ${cls}" style="${st}"><img src="${E(m.avatar_url)}" alt=""></div>`:`<div class="cav ${cls}" style="background:${col(o)};${st}">${E((memName(o)||"؟").trim()[0]||"؟")}</div>`}
  if(isGrp(r)){const g=gOf(r)||{};return g.avatar?`<div class="cav ${cls}" style="${st}"><img src="${E(g.avatar)}" alt=""></div>`:`<div class="cav ${cls}" style="background:${col(r)};${st}">${E((g.name||"م").trim()[0]||"م")}</div>`}
  if(rIs(r)){const c=C.rcfg[r];if(c&&c.avatar)return`<div class="cav ${cls}" style="${st}"><img src="${E(c.avatar)}" alt=""></div>`}
  const t=r==="general"?"🌐":r==="Board"?"🏛":E(r.length<=3?r:r[0]);
  return`<div class="cav ${cls}" style="background:${r==="general"?"linear-gradient(135deg,#3b82f6,#06b6d4)":col(r)};${st}">${t}</div>`}
const initAv=(id,r)=>{const n=memName(id),m=mem(id),bg=ucolBg(r||C.cur,id);
  if(m&&m.avatar_url)return`<div class="cav" style="background:${bg}" onclick="event.stopPropagation();chtPhoto('${id}')">${imgT(m.avatar_url)}</div>`;
  return`<div class="cav" style="background:${bg}">${E((n||"?").trim()[0]||"?")}</div>`};
/* شارة الأدمن + تاج العضو */
function admKind(r,mid){
  if(!r||isPriv(r)||isDm(r))return"";
  if(isGrp(r))return(C.gm[r.slice(2)]||[]).some(x=>x.member_id===mid&&x.role==="admin")?"أدمن":"";
  if(!rAdminOf(r,mid))return"";
  const m=mem(mid);
  if(m&&m.is_admin)return"أدمن";
  if(C.rov.some(o=>o.room===r&&o.member_id===mid&&o.admin&&!o.removed))return"أدمن";
  return"هيد اللجنة"}
const tagOf=(r,mid)=>((C.tags||{})[r]||{})[mid]||"";
/* التاج التلقائي = اللجنة + المنصب: HR Member / HR Head / HR Leader ... */
function autoTag(mid){
  const m=mem(mid);if(!m)return"";
  const ok=c=>COM4.includes(c);
  const b=(D.board||[]).find(x=>x.member_id===mid);
  if(b){const cs=bCom(b).filter(ok),c=cs.length>1?cs.join("/"):(cs[0]||(ok(m.committee)?m.committee:""));
    return((c?c+" ":"")+(b.position||"Board")).trim()}
  if(m.role==="Board")return((ok(m.committee)?m.committee+" ":"")+"Board").trim();
  const rl=(!m.role||m.role==="عضو"||m.role==="Member")?"Member":m.role;
  return((ok(m.committee)?m.committee+" ":"")+rl).trim()}
const tagShow=(r,mid)=>tagOf(r,mid)||autoTag(mid);
async function loadTags(){
  try{const q=await sb.from("chat_member_tags").select("room,member_id,tag");if(q.error)return;
    const T={};(q.data||[]).forEach(x=>{(T[x.room]||(T[x.room]={}))[x.member_id]=x.tag});C.tags=T;
    if(C.cur&&$("#cm"))paintMsgs({mode:"keep"});if(document.getElementById("gi"))giPaint()}catch(e){}}
let _tT=null;function tSoon(){clearTimeout(_tT);_tT=setTimeout(loadTags,400)}
/* صورة صغيرة في قايمة الشات */
function miniAv(mid){const s=mem(mid);if(!s)return"";
  const bg=ucolBg(C.cur||"x",mid);
  return`<span class="pa" style="background:${bg}">${s.avatar_url?imgT(s.avatar_url):E((s.name||"؟").trim()[0]||"؟")}</span>`}
/* بانر إشعار داخل التطبيق بصورة المرسل */
function chatAlert(m){
  try{
    if(m.kind!=="user"||isPriv(m.room)||muted().includes(m.room))return;
    const s=mem(m.member_id);if(!s)return;
    const grp=!isDm(m.room),bg=ucolBg(m.room,m.member_id);
    const old=document.getElementById("cbn");if(old)old.remove();
    const d=document.createElement("div");d.id="cbn";d.className="cbn";
    const txt=m.body.startsWith(FW)?m.body.slice(FW.length):m.body;
    d.innerHTML=`<span class="cav" style="background:${bg}">${s.avatar_url?imgT(s.avatar_url):E((s.name||"؟").trim()[0]||"؟")}</span><div><b>${E(s.name||"عضو")}${grp?` <small>في ${E(roomName(m.room))}</small>`:""}</b><span>${E(oneLine(txt))}</span></div>`;
    d.onclick=()=>{d.remove();if(!onChat())navGo("chat");setTimeout(()=>chtOpen(m.room),60)};
    document.body.appendChild(d);setTimeout(()=>d.classList.add("out"),4200);setTimeout(()=>d.remove(),4600)}catch(e){}}
/* صورة العضو جنب الرسالة */
function msgAv(m,ai){
  if(ai)return`<div class="cav"><img src="${BELLO}" alt=""></div>`;
  const s=mem(m.member_id),bg=ucolBg(m.room,m.member_id),on=C.online.has(m.member_id)?'<i class="dot"></i>':"";
  const inner=s&&s.avatar_url?imgT(s.avatar_url):E(((s&&s.name)||"؟").trim()[0]||"؟");
  return`<div class="avw2"><div class="cav" style="background:${bg}" onclick="chtProfile('${m.member_id}')">${inner}</div>${on}</div>`}
/* ============ المجموعات (زي واتساب) ============ */
async function loadGroups(){
  const [g,m]=await Promise.all([sb.from("chat_groups").select("*"),sb.from("chat_group_members").select("group_id,member_id,role,joined_at")]);
  if(g.error||m.error){console.warn("chat groups:",(g.error||m.error).message);return false}
  const G={},M={};
  (g.data||[]).forEach(x=>{G[x.id]=x});(m.data||[]).forEach(x=>{(M[x.group_id]=M[x.group_id]||[]).push(x)});
  const gone=Object.keys(C.groups).filter(id=>!G[id]);
  C.groups=G;C.gm=M;
  gone.forEach(id=>{const r="g:"+id;delete C.ov[r];delete C.msgs[r];if(C.cur===r){closeConv();toast("مبقيتش عضو في المجموعة دي","bad")}});
  paintList();
  if(C.cur&&isGrp(C.cur)){paintHeader();paintComposer()}
  return true}
async function loadDms(){
  const x=await sb.rpc("chat_dm_rooms");
  if(x.error){console.warn("chat_dm_rooms",x.error.message);return false}
  (x.data||[]).forEach(o=>{if(o.room&&!C.dms.includes(o.room))C.dms.push(o.room)});
  return true}
async function loadMutes(){
  const x=await sb.from("chat_mutes").select("room");
  if(x.error){console.warn("chat_mutes",x.error.message);return false}
  const srv=(x.data||[]).map(o=>o.room),flag="chtmute_mig:"+me.id;let u=srv;
  if(!ls.get(flag,false)){const loc=ls.get("chtmute:"+me.id,[]);u=[...new Set(srv.concat(loc))];
    loc.filter(r=>!srv.includes(r)).forEach(r=>sb.rpc("chat_mute_set",{p_room:r,p_muted:true}).then(()=>{},()=>{}));ls.set(flag,true)}
  C.mutes=u;ls.set("chtmute:"+me.id,u);paintList();paintBadge();return true}
async function loadBlocks(){
  const x=await sb.from("chat_blocks").select("blocked");
  if(x.error){console.warn("chat_blocks",x.error.message);return false}
  C.blocks=(x.data||[]).map(o=>o.blocked);if(C.cur)paintComposer();return true}
async function loadRooms(){
  const [c,o]=await Promise.all([sb.from("chat_room_cfg").select("*"),sb.from("chat_room_ov").select("*")]);
  if(c.error||o.error){console.warn("chat rooms cfg:",(c.error||o.error).message);return false}
  const K={};(c.data||[]).forEach(x=>{K[x.room]=x});
  C.rcfg=K;C.rov=o.data||[];
  if(C.cur&&rIs(C.cur)&&!allRooms().includes(C.cur)){closeConv();toast("مبقيتش عضو في المجموعة دي","bad")}
  paintList();
  if(C.cur&&rIs(C.cur)){paintHeader();paintComposer()}
  return true}
let _rT=null;function rSoon(){clearTimeout(_rT);_rT=setTimeout(()=>loadRooms().then(()=>loadOv()),400)}
let _gT=null;
function gSoon(){clearTimeout(_gT);_gT=setTimeout(()=>loadGroups().then(()=>loadOv()),400)}
function paintComposer(){
  const r=C.cur;if(!r)return;paintMic();paintChips();
  const blk=isDm(r)&&C.blocks.includes(dmOther(r)),ro=sendRO(r)||blk;
  const cin=document.querySelector("#cht .cin");if(cin)cin.style.display=ro?"none":"";
  const b=$("#cp-ro");if(b){b.style.display=ro?"block":"none";b.textContent=blk?"🚫 انت حاظر الشخص ده. ألغِ الحظر من القائمة ⋮ عشان تبعتله.":"🔒 الأدمن بس هو اللي يقدر يبعت رسايل في المجموعة دي"}}
/* ============ تحميل البيانات ============ */
async function loadOv(){
  const x=await sb.rpc("chat_overview",{p_rooms:allRooms()});
  if(x.error){console.warn("chat_overview",x.error.message);return false}
  (x.data||[]).forEach(o=>{const keep=C.ov[o.room]&&C.cur===o.room&&onChat()&&!document.hidden;
    C.ov[o.room]={id:o.last_id,body:o.last_body,mid:o.last_member,kind:o.last_kind,at:o.last_at,del:o.last_deleted,unread:keep?0:(+o.unread||0)}});
  paintList();paintBadge();return true}
async function loadRx(ids){
  if(!ids.length)return;
  const x=await sb.from("chat_reactions").select("message_id,member_id,emoji").in("message_id",ids);
  if(x.error)return;
  ids.forEach(id=>{C.rx[id]={}});
  (x.data||[]).forEach(r=>{(C.rx[r.message_id]=C.rx[r.message_id]||{})[r.member_id]=r.emoji})}
async function loadQuoted(rows){
  const need=[...new Set(rows.map(m=>m.reply_to).filter(id=>id&&!C.byId[id]))];
  if(!need.length)return;
  const x=await sb.from("chat_messages").select("*").in("id",need);
  (x.data||[]).forEach(m=>{C.byId[m.id]=m});
  need.forEach(id=>{if(!C.byId[id])C.byId[id]={id,missing:true}})}
async function loadRoom(r,older){
  if(C.loading[r])return;C.loading[r]=true;
  try{
    const cur=C.msgs[r]||[];
    let q=sb.from("chat_messages").select("*").eq("room",r).order("created_at",{ascending:false}).limit(50);
    if(older&&cur.length)q=q.lt("created_at",cur[0].created_at);
    const x=await q;
    if(x.error){toast("تعذر تحميل الرسايل: "+x.error.message,"bad");return}
    const rows=(x.data||[]).reverse();
    C.more[r]=(x.data||[]).length===50;
    rows.forEach(m=>{C.byId[m.id]=m});
    if(older){const seen=new Set(cur.map(m=>m.id));C.msgs[r]=rows.filter(m=>!seen.has(m.id)).concat(cur)}
    else{const ids=new Set(rows.map(m=>m.id)),oldest=rows.length?rows[0].created_at:"";
      C.msgs[r]=rows.concat(cur.filter(m=>!ids.has(m.id)&&(!oldest||m.created_at>oldest))).sort(byTime)}
    await Promise.all([loadRx(rows.map(m=>m.id)),loadQuoted(rows),loadPolls(rows)])
  }finally{C.loading[r]=false}}
async function refreshPin(r){
  if(isPriv(r)){C.pin[r]=null;return}
  const x=await sb.from("chat_messages").select("*").eq("room",r).is("deleted_at",null).not("pinned_at","is",null).order("pinned_at",{ascending:false}).limit(1);
  if(x.error)return;C.pin[r]=(x.data||[])[0]||null;if(C.cur===r)paintPin()}
async function refreshStatus(r){
  if(isPriv(r))return;
  const x=await sb.rpc("chat_msg_status",{p_room:r});if(x.error)return;
  const m={};(x.data||[]).forEach(s=>{m[s.id]={t:s.n_total,d:s.n_delivered,r:s.n_read}});
  const sig=JSON.stringify(m);if(sig===C._sig[r])return;C._sig[r]=sig;C.st[r]=m;
  if(C.cur===r)paintMsgs({mode:"auto"})}
/* ============ استلام لحظي ============ */
function viewing(r){return C.cur===r&&onChat()&&!document.hidden}
function onMsgIns(m){
  if(K.on&&K.wait&&m&&m.kind==="ai"&&m.reply_to===K.wait.id)K.wait.res(m);
  if(m&&m.poll_id)loadPolls([m]).then(()=>{if(C.cur===m.room)paintMsgs({mode:"auto"})});
  if(m&&isDm(m.room)&&m.room.indexOf(me.id)>0&&!C.dms.includes(m.room))C.dms.push(m.room);
  if(!m||!allRooms().includes(m.room))return;
  const had=!!(C.msgs[m.room]||[]).find(x=>x.id===m.id);
  C.byId[m.id]=Object.assign(C.byId[m.id]||{},m);
  const arr=C.msgs[m.room];
  if(arr&&!had){arr.push(m);arr.sort(byTime)}
  const o=C.ov[m.room]||(C.ov[m.room]={unread:0});
  const isNew=!had&&(!o.at||m.created_at>=o.at);
  if(isNew){o.id=m.id;o.body=m.body;o.mid=m.member_id;o.kind=m.kind;o.at=m.created_at;o.del=false}
  if(m.kind==="ai")C.aiTyping[m.room]=false;
  const mine=m.member_id===me.id&&m.kind!=="ai";
  const hist=(Date.now()-new Date(m.created_at))>120000; /* رسالة قديمة (اتسترجعت من السلة): من غير إشعار ولا عدّاد */
  if(!had&&!mine&&!hist){
    if(viewing(m.room)){markReadSoon(m.room)}
    else{o.unread=(o.unread||0)+1;ackSoon();if(!document.hidden&&C.cur!==m.room)chatAlert(m)}
  }
  if(m.reply_to&&!C.byId[m.reply_to])loadQuoted([m]).then(()=>{if(C.cur===m.room)paintMsgs({mode:"auto"})});
  if(hist){
    if(C.cur===m.room&&arr){clearTimeout(C._pdT);C._pdT=setTimeout(()=>paintMsgs({mode:"keep"}),150)}
    clearTimeout(C._ovT);C._ovT=setTimeout(()=>{loadOv();paintList();paintBadge()},600);return}
  if(C.cur===m.room&&arr){
    const el=$("#cm"),near=el&&el.scrollHeight-el.scrollTop-el.clientHeight<140;
    if(!near&&!mine&&!had&&m.kind!=="ai")C.newBelow++;
    paintMsgs({mode:(mine||m.kind==="ai")?"bottom":"auto"});
  }
  paintList();paintBadge()}
function onMsgUpd(m){
  if(!m)return;
  const old=C.byId[m.id];C.byId[m.id]=Object.assign(old||{},m);
  const arr=C.msgs[m.room];if(arr){const i=arr.findIndex(x=>x.id===m.id);if(i>=0)arr[i]=C.byId[m.id]}
  const o=C.ov[m.room];if(o&&o.id===m.id){o.body=m.body;o.del=!!m.deleted_at}
  if(m.pinned_at||(C.pin[m.room]&&C.pin[m.room].id===m.id)||(old&&old.pinned_at))refreshPin(m.room);
  if(C.cur===m.room){paintMsgs({mode:"auto"});if(C.aiTyping[m.room])paintHeader()}
  if(K.on)callPaint();
  paintList()}
function onMsgDel(old){
  if(!old||!old.id)return;
  for(const r in C.msgs){const i=C.msgs[r].findIndex(x=>x.id===old.id);if(i>=0){C.msgs[r].splice(i,1);if(C.cur===r){clearTimeout(C._pdT);C._pdT=setTimeout(()=>paintMsgs({mode:"auto"}),120)}}}
  delete C.byId[old.id];clearTimeout(C._ovT);C._ovT=setTimeout(loadOv,500)}
function onRx(p){
  const ev=p.eventType||p.event,row=ev==="DELETE"?p.old:p.new;
  if(!row||!row.message_id)return;
  if(ev==="DELETE"){if(C.rx[row.message_id])delete C.rx[row.message_id][row.member_id]}
  else(C.rx[row.message_id]=C.rx[row.message_id]||{})[row.member_id]=row.emoji;
  if(C.cur&&(C.msgs[C.cur]||[]).some(m=>m.id===row.message_id))paintMsgs({mode:"auto"})}
function startDb(){
  if(C.db)return;
  const T="chat_messages";
  C.db=sb.channel("yly-chat-db")
    .on("postgres_changes",{event:"INSERT",schema:"public",table:T},p=>onMsgIns(p.new))
    .on("postgres_changes",{event:"UPDATE",schema:"public",table:T},p=>onMsgUpd(p.new))
    .on("postgres_changes",{event:"DELETE",schema:"public",table:T},p=>onMsgDel(p.old))
    .on("postgres_changes",{event:"*",schema:"public",table:"chat_reactions"},onRx)
    .on("postgres_changes",{event:"*",schema:"public",table:"chat_poll_votes"},p=>pollTouch((p.new&&p.new.poll_id)||(p.old&&p.old.poll_id)))
    .on("postgres_changes",{event:"UPDATE",schema:"public",table:"chat_polls"},p=>pollTouch(p.new&&p.new.id))
    .subscribe(st=>{if(st==="SUBSCRIBED"&&C.ready)resync()});
  C.dbg=sb.channel("yly-chat-groups").on("postgres_changes",{event:"*",schema:"public",table:"chat_groups"},gSoon).on("postgres_changes",{event:"*",schema:"public",table:"chat_group_members"},gSoon).subscribe();
  C.dbr=sb.channel("yly-chat-rooms").on("postgres_changes",{event:"*",schema:"public",table:"chat_room_cfg"},rSoon).on("postgres_changes",{event:"*",schema:"public",table:"chat_room_ov"},rSoon).on("postgres_changes",{event:"*",schema:"public",table:"chat_member_tags"},tSoon).subscribe();loadTags();window.chtAgentCheck()}
function startLive(){
  if(C.live||!me)return;
  const ch=sb.channel("yly-chat-live",{config:{broadcast:{self:false},presence:{key:me.id}}});
  ch.on("broadcast",{event:"typing"},({payload})=>onTyping(payload))
    .on("presence",{event:"sync"},()=>{try{C.online=new Set(Object.keys(ch.presenceState()))}catch(e){}paintHeader()})
    .subscribe(async st=>{if(st==="SUBSCRIBED"){try{await ch.track({at:Date.now()})}catch(e){}}});
  C.live=ch}
function stopAll(){
  try{if(C.db)sb.removeChannel(C.db)}catch(e){}try{if(C.live)sb.removeChannel(C.live)}catch(e){}try{if(C.dbg)sb.removeChannel(C.dbg)}catch(e){}C.dbg=null;try{if(C.dbr)sb.removeChannel(C.dbr)}catch(e){}C.dbr=null;
  C.db=null;C.live=null;C.msgs={};C.byId={};C.rx={};C.st={};C._sig={};C.ov={};C.typing={};C.online=new Set();C.pin={};C._st=null;C.groups={};C.gm={};C.rcfg={};C.rov=[];C.dms=[];C.blocks=[];C.mutes=null;C.polls={};C.lp={};C.sts=[];C.pk=null;C.cur=null;C.ready=false;
  const r=$("#cht");if(r)r.classList.remove("conv");paintBadge()}
async function resync(){await loadGroups();await loadRooms();await loadDms();await loadStatus();await loadOv();if(C.cur){await loadRoom(C.cur);paintMsgs({mode:"auto"});refreshStatus(C.cur);markReadSoon(C.cur)}ackSoon()}
/* ============ وصلت / اتقرت ============ */
let _ackT=null,_rdT={};
function ackSoon(){clearTimeout(_ackT);_ackT=setTimeout(()=>{sb.rpc("chat_ack_delivered",{p_rooms:rooms()}).then(()=>{},()=>{})},1200+Math.random()*2500)}
function swClose(r){try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(g=>g&&g.getNotifications({tag:"room:"+r}).then(a=>a.forEach(n=>n.close())).catch(()=>{})).catch(()=>{})}catch(e){}}
function markReadSoon(r){
  const o=C.ov[r];if(o)o.unread=0;paintList();paintBadge();swClose(r);
  clearTimeout(_rdT[r]);_rdT[r]=setTimeout(()=>{sb.rpc("chat_mark_read",{p_room:r}).then(()=>{},()=>{})},700)}
/* ============ كتابة... ============ */
let _lastTy=0;
function typingPing(){
  if(!C.live||!C.cur||isPriv(C.cur))return;
  const n=Date.now();if(n-_lastTy<2500)return;_lastTy=n;
  try{C.live.send({type:"broadcast",event:"typing",payload:{room:C.cur,mid:me.id}})}catch(e){}}
function onTyping(p){
  if(!p||!p.room||p.mid===me.id)return;
  (C.typing[p.room]=C.typing[p.room]||{})[p.mid]=Date.now();
  if(C.cur===p.room)paintHeader();paintList()}
function typingNames(r){
  const t=C.typing[r]||{};
  const ids=Object.keys(t).filter(id=>Date.now()-t[id]<4500);
  if(C.aiTyping[r]&&!ids.length)return L2("بيلو ","Bilo ")+aiStage(r).text;
  if(!ids.length)return"";
  return ids.length===1?fname(memName(ids[0]))+" بيكتب…":ids.length+" بيكتبوا…"}
setInterval(()=>{let ch=false;for(const r in C.typing){for(const id in C.typing[r])if(Date.now()-C.typing[r][id]>=4500){delete C.typing[r][id];ch=true}}if(ch){paintHeader();paintList()}},1200);
/* ============ الرسم: القايمة ============ */
function previewHtml(r){
  const o=C.ov[r],ty=typingNames(r);
  if(ty)return`<span class="ty">${E(ty)}</span>`;
  if(C.draft[r]&&r!==C.cur)return`<span class="dr">مسودة:</span> ${E(oneLine(C.draft[r]))}`;
  if(!o||!o.id)return isPriv(r)?"اسألني عن تقييمك أو أي حاجة":"لسه مفيش رسايل";
  if(o.del)return"🚫 تم حذف هذه الرسالة";
  let who="";
  if(o.kind==="sys")who="";else if(o.kind==="ai")who="بيلو: ";else if(o.mid===me.id)who="أنت: ";else if(!isPriv(r)&&!isDm(r))who=fname(memName(o.mid))+": ";
  const pre=(o.kind==="user"&&o.mid!==me.id&&!isPriv(r)&&!isDm(r))?miniAv(o.mid):"";
  return pre+E(who+oneLine(o.body))}
function paintList(){paintList0();gAppend()}
function paintList0(){
  const el=$("#cht-rows");if(!el||!me)return;
  const ng=$("#cht-ng");if(ng)ng.style.display=canGroup()?"":"none";
  const q=(C.q||"").trim().toLowerCase(),pins=pinnedChats(),mu=muted();
  const fb=$("#cht-f");if(fb)fb.innerHTML=[["all","الكل"],["un","غير مقروءة"],["pin","مثبّتة"]].map(([k,t])=>`<button class="${(C.f||"all")===k?"on":""}" onclick="chtChip('${k}')">${t}${k==="un"&&totalUnread(false)+totalUnread(true)?" ("+(totalUnread(false)+totalUnread(true))+")":""}</button>`).join("");
  let L=allRooms().map(r=>({r,o:C.ov[r]||{},n:roomName(r)}));
  if(C.f==="un")L=L.filter(x=>(x.o.unread||0)>0);else if(C.f==="pin")L=L.filter(x=>pins.includes(x.r));
  if(q)L=L.filter(x=>x.n.toLowerCase().includes(q)||String(x.o.body||"").toLowerCase().includes(q));
  const rank=x=>pins.includes(x.r)?0:1;
  L.sort((a,b)=>rank(a)-rank(b)||(b.o.at||"").localeCompare(a.o.at||"")||a.n.localeCompare(b.n,"ar"));
  if(!L.length){el.innerHTML=`<div class="cl-none">مفيش نتايج</div>`;return}
  el.innerHTML=L.map(({r,o,n})=>{
    const un=o.unread||0,isMu=mu.includes(r);
    return`<div class="cr ${r===C.cur?"on":""} ${un&&!isMu?"un":""}" onclick="chtOpen('${E(r)}')">${avHtml(r)}<div class="cr-m"><div class="cr-a"><b>${E(n)}</b>${isMu?"<i>🔇</i>":""}${pins.includes(r)?"<i>📌</i>":""}<small>${listTime(o.at)}</small></div><div class="cr-b"><span class="pv">${previewHtml(r)}</span>${un?`<b class="ub ${isMu?"mu":""}">${un>99?"99+":un}</b>`:""}</div></div></div>`}).join("")}
function totalUnread(ai){const mu=muted();return Object.keys(C.ov).filter(r=>isPriv(r)===!!ai&&!mu.includes(r)).reduce((a,r)=>a+(+C.ov[r].unread||0),0)}
function paintBadge(){
  if(!me)return;
  const n=totalUnread(false)+totalUnread(true);window.CHT_UNREAD=n;
  try{if(n>0){if(navigator.setAppBadge)navigator.setAppBadge(n).catch(()=>{})}else if(navigator.clearAppBadge)navigator.clearAppBadge().catch(()=>{})}catch(e){}
  document.querySelectorAll("#nv button,#sb .sbi").forEach(b=>{
    if(b.getAttribute("onclick")!=="navGo('chat')")return;
    const old=b.querySelector("em");
    if(n>0){if(old)old.textContent=n>99?"99+":n;else b.insertAdjacentHTML("beforeend",`<em>${n>99?"99+":n}</em>`)}else if(old)old.remove()});
  fab()}
window.chtBadgeHtml=function(){const n=window.CHT_UNREAD||0;return n>0?`<em>${n>99?"99+":n}</em>`:""};
function fab(){
  const f=$("#cht-ai-fab");if(!f)return;bmPlace(f);
  const ok=!!(session&&me&&loaded&&(me.is_admin||me.avatar_url)&&!onChat()&&!document.querySelector("#mdl .ov"));
  f.classList.toggle("show",ok);
  const k=me?(C.ov[aiRoom()]||{}).unread||0:0,b=f.querySelector("em");
  if(k){if(b)b.textContent=k;else f.insertAdjacentHTML("beforeend",`<em>${k}</em>`)}else if(b)b.remove()}
/* ============ الرسم: الهيدر/المثبّتة/الشريط ============ */
function subtitle(r){
  const ty=typingNames(r);if(ty)return`<small class="ty">${E(ty)}</small>`;
  if(isPriv(r))return`<small>المساعد الذكي · خاص بيك</small>`;
  if(isDm(r)){const o=dmOther(r);return`<small>${C.online.has(o)?"متصل الآن":E((mem(o)||{}).committee||"")}</small>`}
  const L=recips(r),on=L.filter(m=>C.online.has(m.id)).length;
  return`<small>${isGrp(r)?(C.gm[r.slice(2)]||[]).length:L.length} عضو${on?` · ${on} متصل`:""}</small>`}
function paintHeader(){
  const r=C.cur;if(!r||!$("#ch-n"))return;
  $("#ch-av").outerHTML=avHtml(r).replace('<div class="cav','<div id="ch-av" class="cav');
  $("#ch-n").textContent=roomName(r);
  const s=$("#ch-s");s.outerHTML=subtitle(r).replace("<small",'<small id="ch-s"')}
function paintPin(){
  const b=$("#cp-pin");if(!b)return;const p=C.pin[C.cur];
  b.classList.toggle("on",!!p);if(p)$("#cp-pint").textContent=oneLine(p.body)}
function paintBar(){
  const b=$("#cp-bar");if(!b)return;const x=C.edit||C.reply;
  b.classList.toggle("on",!!x);if(!x)return;
  const m=C.byId[x.id]||{};
  $("#cp-bq").innerHTML=C.edit?`<b>✏️ تعديل الرسالة</b><span>${E(oneLine(m.body))}</span>`:`<b>↩ رد على ${E(m.kind==="ai"?"بيلو":m.member_id===me.id?"نفسك":fname(memName(m.member_id)))}</b><span>${E(oneLine(m.body))}</span>`}
/* ============ الرسم: الرسايل ============ */
function ticksHtml(m){
  const st=(C.st[m.room]||{})[m.id];let c="tk",t="✓",n="";
  if(st&&st.t>0){
    if(st.r>=st.t){t="✓✓";c+=" rd"}else if(st.d>=st.t){t="✓✓";c+=" dv"}
    if(st.r>0&&st.t>1&&st.r<st.t)n=`<span class="rc">👁${st.r}</span>`}
  return`${n}<span class="${c}">${t}</span>`}
function rxHtml(id){
  const r=C.rx[id];if(!r)return"";
  const g={};Object.keys(r).forEach(mid=>{(g[r[mid]]=g[r[mid]]||[]).push(mid)});
  const es=Object.keys(g);if(!es.length)return"";
  return`<div class="rx" onclick="chtRxList('${id}')">`+es.sort((a,b)=>g[b].length-g[a].length).map(e=>`<span class="${g[e].includes(me.id)?"mi":""}">${e}${g[e].length>1?`<b>${g[e].length}</b>`:""}</span>`).join("")+`</div>`}
function quoteHtml(id){
  const q=C.byId[id];
  if(!q||q.missing)return`<div class="qt"><b>رسالة</b><span>غير متاحة</span></div>`;
  const who=q.kind==="ai"?"بيلو":q.member_id===me.id?"أنت":fname(memName(q.member_id));
  return`<div class="qt" onclick="event.stopPropagation();chtJump('${q.id}')"><b>${E(who)}</b><span>${q.deleted_at?"🚫 رسالة محذوفة":E(oneLine(q.body))}</span></div>`}
function msgHtml(m,prev){
  if(m.kind==="sys")return`<div class="sysm">${E(m.body)}</div>`;
  const ai=m.kind==="ai",mine=!ai&&m.member_id===me.id,priv=isPriv(m.room),s=mem(m.member_id);
  const cont=prev&&prev.member_id===m.member_id&&prev.kind===m.kind&&!prev.deleted_at&&sameDay(prev.created_at,m.created_at)&&(new Date(m.created_at)-new Date(prev.created_at))<600000;
  const gv=!mine&&!priv&&!isDm(m.room);
  const cls=`mr ${ai?"ai ot":mine?"me":"ot"} ${cont?"cont":""} ${gv?"gv":""} ${C.sel&&C.sel.has(m.id)?"sel":""}`;
  const av=gv?`<div class="mav">${cont?"":msgAv(m,ai)}</div>`:"";
  if(m.deleted_at)return`<div class="${cls}" id="m-${m.id}" data-id="${m.id}">${av}<div class="mcol"><div class="mb del">🚫 ${mine?"حذفت هذه الرسالة":"تم حذف هذه الرسالة"}<div class="mf">${fmtT(m.created_at)}</div></div></div></div>`;
  const ak=(gv&&!ai)?admKind(m.room,m.member_id):"",tg=(gv&&!ai)?tagShow(m.room,m.member_id):"",uc=ucol(m.room,m.member_id);
  const nm=(gv&&!cont)?`<div class="mn1" style="color:${ai?"var(--ok)":uc}"${ai?"":` onclick="event.stopPropagation();chtProfile('${m.member_id}')"`}><span class="nn">${ai?"💙 بيلو":E(s?s.name:"عضو")}</span>${ak?`<em class="bdg adm" style="--uc:${uc}">${ak}</em>`:""}${tg?`<em class="bdg tg" style="--uc:${uc}">${E(tg)}</em>`:""}</div>`:"";
  const qt=m.reply_to?quoteHtml(m.reply_to):"";
  const tk=(mine&&!priv)?ticksHtml(m):"";
  const bub=`<div class="mb${ak?" adm":""}"${ak?` style="--uc:${uc}"`:""}>${nm}${qt}${m.audio_path?vmHtml(m):""}<div class="mt" dir="auto"${m.audio_path&&(m.body===VPH||(ai&&V.hide))?' style="display:none"':""}>${m.poll_id?pollHtml(m):(m.body.startsWith(FW)?`<div class="fw">↪ محوّلة</div>`+body(m.body.slice(FW.length),ai):body(m.body,ai))}</div>${lpCard(m)}<div class="mf">${stars()[m.id]?"⭐":""}${m.pinned_at?"📌":""}${m.edited_at?"<span>معدّلة</span>":""}<span>${fmtT(m.created_at)}</span>${tk}</div><button class="mx" onclick="chtMenuMsg('${m.id}',event)">⌄</button></div>${rxHtml(m.id)}`;
  return`<div class="${cls}" id="m-${m.id}" data-id="${m.id}">${av}${gv?`<div class="mcol">${bub}</div>`:bub}</div>`}
function paintMsgs(o){
  o=o||{};const el=$("#cm");if(!el||!C.cur)return;applyBg();
  const r=C.cur,ms=C.msgs[r]||[];
  const prevTop=el.scrollTop,near=el.scrollHeight-el.scrollTop-el.clientHeight<140;
  let h="",last="";
  if(C.more[r])h+=`<button class="more" onclick="chtOlder()">⬆ رسايل أقدم</button>`;
  if(isPriv(r))h+=`<div class="pvt">💙 المحادثة دي بينك وبين بيلو. بيلو بيشوف تقييماتك المعلنة عشان يجاوب عليك، ومحدش في اللجنة بيشوفها. الأدمن بس ممكن يطّلع على الأسئلة عشان يعرف الأعضاء محتاجين إيه ويطوّر بيلو.</div>`;
  if(isDm(r))h+=`<div class="pvt">🔒 محادثة خاصة بينك وبين ${E(roomName(r))}. باقي الأعضاء مش بيشوفوها، لكن إدارة المنظمة (الأدمن) ممكن تراجعها للرقابة.</div>`;
  if(!ms.length)h+=isDm(r)?`<div class="cemp">💬<br>ابدأ المحادثة مع ${E(roomName(r))}</div>`:isPriv(r)?`<div class="cemp">💙<br>أنا بيلو! اسألني عن درجتك وترتيبك وتفاصيل تقييمك<br><small>مثال: ليه درجتي نزلت الشهر ده؟</small></div>`:`<div class="cemp">💬<br>ابدأ المحادثة في ${E(roomName(r))}<br><small>اكتب @بيلو عشان تسأل المساعد الذكي</small></div>`;
  ms.forEach((m,i)=>{
    const dl=dayLbl(m.created_at);if(dl!==last){h+=`<div class="dday">${dl}</div>`;last=dl}
    if(C.divider[r]===m.id)h+=`<div class="ud" id="dv">⬇ رسايل غير مقروءة</div>`;
    h+=msgHtml(m,ms[i-1])});
  if(C.aiTyping[r]){const a=aiStage(r);h+=`<div class="mty">${a.steps.length?`<span class="ais">${a.steps.map((s,i)=>`<i class="${i<a.cur?"dn":i===a.cur?"on":""}">${i<a.cur?"✓":s[0]}</i>`).join("")}</span>`:""}💙 ${L2("بيلو","Bilo")} ${a.text}</div>`}
  el.innerHTML=h;
  const mode=o.mode||"auto";
  if(mode==="bottom"||(mode==="auto"&&near)){el.scrollTop=el.scrollHeight;C.newBelow=0}
  else if(mode==="divider"){const d=$("#dv");if(d)el.scrollTop=Math.max(0,d.offsetTop-60);else el.scrollTop=el.scrollHeight}
  else el.scrollTop=prevTop;
  if(V.id)vmSync(V.id);
  paintChips();
  updDown()}
function updDown(){
  const el=$("#cm"),b=$("#cp-down");if(!el||!b)return;
  const far=el.scrollHeight-el.scrollTop-el.clientHeight>220;
  b.classList.toggle("on",far);
  if(!far)C.newBelow=0;
  const n=$("#cp-dn");n.style.display=C.newBelow?"grid":"none";n.textContent=C.newBelow}
/* ============ فتح/قفل المحادثة ============ */
function setDivider(r){
  const n=C.openUnread;delete C.divider[r];if(n<=0)return;
  const ms=C.msgs[r]||[];let c=0;
  for(let i=ms.length-1;i>=0;i--){const m=ms[i];if(m.deleted_at||(m.member_id===me.id&&m.kind==="user"))continue;c++;if(c===n){C.divider[r]=m.id;return}}}
function saveDraft(){if(!C.cur)return;const v=$("#cht-ta").value;if(v.trim()&&!C.edit)C.draft[C.cur]=v;else delete C.draft[C.cur]}
window.chtOpen=async function(room){
  if(C.cur&&C.cur!==room)saveDraft();
  selReset();window.giClose();
  C.cur=room;C.reply=null;C.edit=null;C.newBelow=0;
  const rt=$("#cht");rt.classList.add("conv");
  $("#cp-srch").classList.remove("on");$("#cp-emo").classList.remove("on");$("#cp-men").classList.remove("on");
  if(isMob()&&!(history.state&&history.state.conv)){try{history.pushState({tab:"chat",conv:1},"")}catch(e){}}
  C.openUnread=(C.ov[room]||{}).unread||0;
  const ta=$("#cht-ta");ta.value=C.draft[room]||"";grow();
  paintHeader();paintComposer();paintPin();paintBar();paintMsgs({mode:"bottom"});paintList();vv();
  await loadRoom(room);
  if(C.cur!==room)return;
  setDivider(room);paintMsgs({mode:C.divider[room]?"divider":"bottom"});
  markReadSoon(room);refreshStatus(room);refreshPin(room);
  if(!isMob())setTimeout(()=>ta.focus(),50)};
function closeConv(){
  if(K.on)callEnd();
  try{if(V.a)V.a.pause()}catch(e){}
  try{$("#cht-ta").blur()}catch(e){}
  selReset();window.giClose();saveDraft();C.cur=null;C.divider={};C.reply=null;C.edit=null;
  $("#cht").classList.remove("conv");chtSheetClose();vv();paintList()}
window.chtBack=function(){const had=isMob()&&history.state&&history.state.conv;closeConv();if(had){try{history.back()}catch(e){}}};
addEventListener("popstate",e=>{if(C.cur&&isMob()&&!(e.state&&e.state.conv))closeConv()});
window.chtOlder=async function(){
  const el=$("#cm"),h0=el.scrollHeight,t0=el.scrollTop;
  await loadRoom(C.cur,true);paintMsgs({mode:"keep"});el.scrollTop=el.scrollHeight-h0+t0};
window.chtDown=function(){const el=$("#cm");el.scrollTo({top:el.scrollHeight,behavior:"smooth"});C.newBelow=0;updDown()};
window.chtFilter=function(v){C.q=v;gTrig()};
window.chtChip=function(k){C.f=k;paintList()};
window.chtAI=function(){if(!onChat())navGo("chat");chtOpen(aiRoom())};
window.chtPinJump=function(){const p=C.pin[C.cur];if(p)chtJump(p.id)};
window.chtJump=async function(id){
  if(!C.cur)return;let t=0;
  while(!(C.msgs[C.cur]||[]).some(m=>m.id===id)&&C.more[C.cur]&&t<10){await loadRoom(C.cur,true);t++}
  paintMsgs({mode:"keep"});
  const el=document.getElementById("m-"+id);
  if(!el){toast("الرسالة قديمة أوي أو اتحذفت","bad");return}
  el.scrollIntoView({block:"center"});el.classList.add("hl");setTimeout(()=>el.classList.remove("hl"),1700)};
/* ============ الإرسال ============ */
async function callAI(id,room){
  (C.aiMsg=C.aiMsg||{})[room]=id;
  C.aiTyping[room]=true;if(C.cur===room){paintMsgs({mode:"bottom"});paintHeader()}paintList();
  const stop=()=>{if(C.aiTyping[room]){C.aiTyping[room]=false;if(C.cur===room){paintMsgs({mode:"auto"});paintHeader()}paintList()}};
  const kill=setTimeout(()=>{if(C.aiTyping[room]){stop();toast(L2("بيلو اتأخر في الرد — جرّب تاني","Bilo took too long — try again"),"bad")}},90000);
  try{
    const s=(await sb.auth.getSession()).data.session;
    const call=fn=>fetch(SUPABASE_URL+"/functions/v1/"+fn,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+(s?s.access_token:SUPABASE_ANON_KEY),"Content-Type":"application/json"},body:JSON.stringify({message_id:id,context:isPriv(room)?evalText():""})});
    let r=null;
    if(window.BL_AGENT&&isPriv(room)){try{r=await call("bello-agent")}catch(e){r=null}if(r&&(r.status===403||r.status===404||r.status===500))r=null}
    if(!r)r=await call("chat-ai");
    if(!r.ok&&r.status!==502){stop();toast("بيلو مش متاح دلوقتي","bad")}
  }catch(e){stop();toast("بيلو مش متاح دلوقتي","bad")}
  finally{clearTimeout(kill)}}
function evalText(){
  try{
    const m=me,c=m.committee,mx=maxS(c),ann=new Set(D.ann||[]),f=cfg(c);
    const ks=Object.keys(m.rec||{}).filter(k=>ann.has(k)).sort();
    if(!ks.length)return"لسه مفيش تقييم معلن للعضو ده (الإدارة لسه ماعلنتش نتيجة أي شهر).";
    const k=ks[ks.length-1],r=m.rec[k],L=[],sc=mscore(r,c);
    L.push("اللجنة: "+c+" | الدرجة الكاملة: "+mx+" | آخر شهر معلن: "+ml(k)+" | التقدير: "+grade(Math.round(sc/mx*100)));
    L.push("الدرجات الشهرية المعلنة: "+ks.map(x=>ml(x)+" = "+mscore(m.rec[x],c)+"/"+mx).join("، "));
    const lastAnn=[...ann].sort().pop();
    if(lastAnn===k){
      const peers=D.members.filter(x=>x.committee===c&&isBrd(x)===isBrd(m)&&x.rec&&x.rec[k]);
      const v=peers.map(x=>Math.round(mscore(x.rec[k],x.committee))),u=[...new Set(v)].sort((a,b)=>b-a);
      if(peers.length>1)L.push("الترتيب في اللجنة (شهر "+ml(k)+"): "+(u.indexOf(Math.round(sc))+1)+" من "+peers.length);
    }
    L.push("");
    L.push("تفاصيل شهر "+ml(k)+" (الدرجة "+sc+" من "+mx+(r.man!=null?" — الدرجة اتحددت يدويًا من الإدارة":"")+"):");
    const t50=x=>String(x||"").slice(0,50);
    f.g.forEach(g=>{
      let d=0,t=0;g[0].forEach(x=>{const a=r[x]||[0,0];d+=a[0];t+=a[1]});
      const pp=gparts(r,g),p=r1(pp.b+pp.q+pp.l),o=g[2]||{};
      let s="- "+g[0].map(x=>KN[x]).join(" + ")+": حضور/تسليم "+d+" من "+t+" ← "+p+" من "+g[1]+" درجة";
      if(o.q||o.dl)s+=" (التسليم "+r1(pp.b)+" من "+(g[1]-(o.q||0)-(o.dl||0))+"، الجودة "+r1(pp.q)+" من "+(o.q||0)+"، الديدلاين "+r1(pp.l)+" من "+(o.dl||0)+")";
      L.push(s);
      g[0].forEach(x=>{
        const lg=((r.log||{})[x]||[]).slice(0,8),ex=((r.exc||{})[x]||[]).slice(0,8);
        if(lg.length)L.push("   سجل "+KN[x]+": "+lg.map(y=>(y.d||"")+(y.n?" ("+t50(y.n)+")":"")+(y.q!=null?" جودة "+y.q+"/5":"")+(y.l!=null?(y.l?" في الميعاد":" متأخر"):"")).join(" · "));
        if(ex.length)L.push("   اعتذارات "+KN[x]+": "+ex.map(y=>(y.d||"")+(y.n?" ("+t50(y.n)+")":"")+(y.a?" مقبول (بيتحسب نص حضور)":" غير مقبول (بيتحسب ربع حضور)")).join(" · "));
      })});
    xs(c).forEach(([x,l])=>L.push("- "+l+": "+Math.min(f.x[x],+r[x]||0)+" من "+f.x[x]));
    return L.join("\n").slice(0,4000);
  }catch(e){console.error(e);return""}}

window.chtSend=async function(){
  if(C.sending||!C.cur)return;
  const ta=$("#cht-ta"),txt=ta.value.trim(),vc=(R.st==="rdy"&&R.blob&&isPriv(C.cur))?R:null;if(!txt&&!vc)return;
  if(C.edit){if(!txt)return;return doEdit(txt)}
  try{ta.focus({preventScroll:true})}catch(e){}
  C.sending=true;$("#cht-send").disabled=true;
  const room=C.cur,row={room,member_id:me.id,body:txt||VPH};if(C.reply)row.reply_to=C.reply.id;
  let up=null;
  if(vc){
    const mt=String(vc.blob.type||"audio/wav").split(";")[0],ext=mt.includes("wav")?"wav":mt.includes("mp4")?"m4a":mt.includes("ogg")?"ogg":"webm";
    up=me.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
    const u=await sb.storage.from("bello-voice").upload(up,vc.blob,{contentType:mt});
    if(u.error){C.sending=false;$("#cht-send").disabled=false;toast("مقدرتش أرفع الصوت: "+u.error.message,"bad");return}
    row.audio_path=up;row.audio_ms=vc.ms;if(vc.blob.wave)row.audio_wave=vc.blob.wave}
  const x=await sb.from("chat_messages").insert(row).select().single();
  C.sending=false;$("#cht-send").disabled=false;
  if(x.error){if(up)sb.storage.from("bello-voice").remove([up]);toast(isDm(room)&&/row-level|policy/i.test(x.error.message)?"مش قادر تبعت في المحادثة دي":x.error.message,"bad");return}
  ta.value="";grow();C.reply=null;paintBar();delete C.draft[room];if(vc)voiceReset();
  $("#cp-men").classList.remove("on");
  onMsgIns(x.data);
  setTimeout(()=>refreshStatus(room),1800);
  if((AI_RE.test(txt)&&!isDm(room))||isPriv(room))callAI(x.data.id,room);
  try{ta.focus({preventScroll:true})}catch(e){}};
async function doEdit(txt){
  const id=C.edit.id,x=await sb.from("chat_messages").update({body:txt}).eq("id",id).select().single();
  if(x.error){toast(x.error.message,"bad");return}
  C.edit=null;const ta=$("#cht-ta");ta.value="";grow();paintBar();onMsgUpd(x.data)}
window.chtCancelBar=function(){if(C.edit){$("#cht-ta").value="";grow()}C.edit=null;C.reply=null;paintBar()};
function grow(){const t=$("#cht-ta");if(!t)return;t.style.height="auto";t.style.height=Math.min(120,t.scrollHeight)+"px"}
/* ============ الإيموجي والمنشن ============ */
window.chtEmoji=function(){
  const p=$("#cp-emo");
  if(!p.firstChild)p.innerHTML=EMO.map(e=>`<button onclick="chtInsEmo(this.textContent)">${e}</button>`).join("");
  p.classList.toggle("on")};
window.chtInsEmo=function(e){const t=$("#cht-ta"),s=t.selectionStart||t.value.length;t.value=t.value.slice(0,s)+e+t.value.slice(t.selectionEnd||s);t.focus();t.selectionStart=t.selectionEnd=s+e.length;grow()};
function mentionCheck(){
  const t=$("#cht-ta"),box=$("#cp-men");if(!t||!C.cur||isPriv(C.cur)){box&&box.classList.remove("on");return}
  const mt=t.value.slice(0,t.selectionStart).match(/(?:^|\s)@([^\s@]*)$/);
  if(!mt){box.classList.remove("on");return}
  const q=mt[1].toLowerCase();
  const L=[{bello:1,name:"بيلو",sub:"المساعد الذكي"}].concat(recips(C.cur).filter(m=>m.id!==me.id).map(m=>({id:m.id,name:fname(m.name),full:m.name,sub:m.committee||""})));
  C.mn=L.filter(x=>!q||String(x.full||x.name).toLowerCase().includes(q)).slice(0,6);
  if(!C.mn.length){box.classList.remove("on");return}
  box.innerHTML=C.mn.map((x,i)=>`<div class="mi1" onclick="chtPickMn(${i})">${x.bello?`<div class="cav"><img src="${BELLO}" alt=""></div>`:initAv(x.id)}<b>${E(x.full||x.name)}</b><small>${E(x.sub)}</small></div>`).join("");
  box.classList.add("on")}
window.chtPickMn=function(i){
  const x=C.mn[i];if(!x)return;const t=$("#cht-ta"),pos=t.selectionStart;
  const before=t.value.slice(0,pos).replace(/@([^\s@]*)$/,"@"+x.name+" ");
  t.value=before+t.value.slice(pos);t.focus();t.selectionStart=t.selectionEnd=before.length;
  $("#cp-men").classList.remove("on");grow()};
/* ============ القوائم (sheet) ============ */
function sheet(html){const s=$("#cht-sheet");s.innerHTML=`<div class="cs">${html}</div>`;s.classList.add("on")}
window.chtSheetClose=function(){const s=$("#cht-sheet");if(s){s.classList.remove("on");s.innerHTML=""}};
function canPin(r){
  if(isPriv(r))return false;if(isDm(r))return true;if(isGrp(r))return gAdmin(r);if(me.is_admin||rAdmin(r))return true;
  if(me.role==="Board"&&(r==="general"||me.committee===r))return true;
  return(D.board||[]).some(b=>b.member_id===me.id&&(r==="general"||(b.committees||[]).includes(r)))}
window.chtMenuMsg=function(id,ev){
  if(ev){ev.stopPropagation()}
  const m=C.byId[id];if(!m||m.deleted_at)return;
  const mine=m.member_id===me.id&&m.kind==="user",priv=isPriv(m.room);
  const canEdit=mine&&!m.poll_id&&Date.now()-new Date(m.created_at)<15*60000;
  const canDel=priv||mine||(isGrp(m.room)?gAdmin(m.room):rAdmin(m.room));
  const canInfo=!priv&&(mine||(me.is_admin&&!isGrp(m.room)));
  let a=`<button onclick="chtReply('${id}')"><i>↩</i>رد</button><button onclick="chtCopy('${id}')"><i>📋</i>نسخ</button><button onclick="chtFwd('${id}')"><i>↪</i>تحويل</button><button onclick="chtSheetClose();chtSelStart('${id}')"><i>☑️</i>تحديد</button>`;
  if(!priv&&!mine&&m.kind==="user")a+=`<button class="bad" onclick="chtReport('${id}')"><i>🚩</i>إبلاغ</button>`;
  let more=`<button onclick="chtStar('${id}')"><i>⭐</i>${stars()[id]?"إزالة التمييز":"تمييز بنجمة"}</button>`;
  if(canEdit)more+=`<button onclick="chtEditMsg('${id}')"><i>✏️</i>تعديل</button>`;
  if(canInfo)more+=`<button onclick="chtMsgInfo('${id}')"><i>ℹ️</i>معلومات الرسالة</button>`;
  if(canPin(m.room))more+=`<button onclick="chtPinMsg('${id}',${m.pinned_at?"false":"true"})"><i>📌</i>${m.pinned_at?"إلغاء التثبيت":"تثبيت"}</button>`;
  if(canDel)more+=`<button class="bad" onclick="chtDelMsg('${id}')"><i>🗑</i>${priv?"حذف":"حذف للجميع"}</button>`;
  sheet(`<div class="qr">${QR.map(e=>`<button onclick="chtReact('${id}','${e}')">${e}</button>`).join("")}<button onclick="chtMoreEmo('${id}')">➕</button></div><div class="mpv" dir="auto">${E(oneLine(m.body))}</div><div class="ac">${a}<button id="mm-b" onclick="this.style.display='none';document.getElementById('mm-more').style.display='block'"><i>⋯</i>المزيد</button><div id="mm-more" style="display:none">${more}</div></div>`)};
window.chtMoreEmo=function(id){sheet(`<div class="eg">${EMO.map(e=>`<button onclick="chtReact('${id}','${e}')">${e}</button>`).join("")}</div>`)};
window.chtReact=async function(id,e){
  chtSheetClose();const r=C.rx[id]=C.rx[id]||{},cur=r[me.id];
  if(cur===e){delete r[me.id];paintMsgs({mode:"auto"});
    const x=await sb.from("chat_reactions").delete().eq("message_id",id).eq("member_id",me.id);
    if(x.error){toast(x.error.message,"bad");r[me.id]=cur;paintMsgs({mode:"auto"})}}
  else{r[me.id]=e;paintMsgs({mode:"auto"});
    const x=await sb.from("chat_reactions").upsert({message_id:id,member_id:me.id,emoji:e});
    if(x.error){toast(x.error.message,"bad");if(cur)r[me.id]=cur;else delete r[me.id];paintMsgs({mode:"auto"})}}};
window.chtRxList=function(id){
  const r=C.rx[id]||{},g={};Object.keys(r).forEach(mid=>{(g[r[mid]]=g[r[mid]]||[]).push(mid)});
  const es=Object.keys(g);if(!es.length)return;
  sheet(`<h4>الريأكشن (${Object.keys(r).length})</h4>`+es.sort((a,b)=>g[b].length-g[a].length).map(e=>g[e].map(mid=>`<div class="pr1" ${mid===me.id?`onclick="chtReact('${id}','${e}')" style="cursor:pointer"`:""}>${initAv(mid)}<b>${E(memName(mid))}${mid===me.id?` <small>(اضغط لإزالته)</small>`:""}</b><span style="font-size:22px">${e}</span></div>`).join("")).join(""))};
window.chtReply=function(id){chtSheetClose();C.edit=null;C.reply={id};paintBar();$("#cht-ta").focus()};
window.chtEditMsg=function(id){chtSheetClose();const m=C.byId[id];C.reply=null;C.edit={id};const t=$("#cht-ta");t.value=m.body;grow();paintBar();t.focus()};
window.chtCopy=async function(id){
  chtSheetClose();const m=C.byId[id];if(!m)return;
  try{await navigator.clipboard.writeText(m.body)}catch(e){const t=document.createElement("textarea");t.value=m.body;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(_){}t.remove()}
  toast("اتنسخت ✓","ok")};
window.chtPinMsg=async function(id,pin){
  chtSheetClose();const m=C.byId[id];
  const x=await sb.rpc("chat_pin",{p_msg:id,p_pin:pin});
  if(x.error){toast(x.error.message,"bad");return}
  refreshPin(m.room);toast(pin?"اتثبّتت ✓":"اتشال التثبيت","ok")};
window.chtDelMsg=async function(id){
  chtSheetClose();const m=C.byId[id];if(!m)return;
  if(!confirm(isPriv(m.room)?"تمسح الرسالة دي؟":"تمسح الرسالة للجميع؟"))return;
  if(isPriv(m.room)){const x=await sb.from("chat_messages").delete().eq("id",id);if(x.error)toast(x.error.message,"bad");else onMsgDel({id});return}
  const x=await sb.from("chat_messages").update({deleted_at:new Date().toISOString()}).eq("id",id).select().single();
  if(x.error)toast(x.error.message,"bad");else onMsgUpd(x.data)};
window.chtStar=function(id){
  chtSheetClose();const m=C.byId[id];if(!m)return;const st=stars();
  if(st[id])delete st[id];else st[id]={room:m.room,body:String(m.body).slice(0,200),at:m.created_at,mid:m.member_id,kind:m.kind};
  ls.set("chtstar:"+me.id,st);paintMsgs({mode:"keep"});toast(st[id]?"اتميّزت ⭐":"اتشال التمييز","ok")};
window.chtStarList=function(){
  const r=C.cur,L=Object.keys(stars()).map(id=>Object.assign({id},stars()[id])).filter(x=>x.room===r).sort((a,b)=>a.at<b.at?1:-1);
  sheet(`<h4>⭐ الرسايل المميزة (${L.length})</h4>`+(L.length?L.map(x=>`<div class="sr" onclick="chtSheetClose();chtJump('${x.id}')"><small>${E(x.kind==="ai"?"بيلو":x.mid===me.id?"أنت":memName(x.mid))} · ${dayLbl(x.at)} ${fmtT(x.at)}</small>${E(oneLine(x.body))}</div>`).join(""):`<div class="mu2">مفيش رسايل مميزة في المحادثة دي</div>`))};
/* ============ تحديد رسايل متعددة (زي الواتس) ============ */
const selSet=()=>C.sel||(C.sel=new Set());
const selCanDel=m=>isPriv(m.room)||(m.member_id===me.id&&m.kind==="user")||(isGrp(m.room)?gAdmin(m.room):rAdmin(m.room));
function selMsgs(){return[...selSet()].map(id=>C.byId[id]).filter(m=>m&&!m.deleted_at).sort(byTime)}
function selMark(id,on){const el=document.getElementById("m-"+id);if(el)el.classList.toggle("sel",on)}
const SVG_STAR='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>';
const SVG_STAR_ON='<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';
function selUpd(){
  const S=selSet(),mn=$("#cp-main");if(!mn)return;
  let L=selMsgs();
  if(S.size&&!L.length){[...S].forEach(id=>selMark(id,false));S.clear()}
  const on=S.size>0;mn.classList.toggle("selmode",on);
  const rx=$("#cp-selrx"),mnu=$("#cp-selmenu");
  if(mnu)mnu.classList.remove("on");
  if(!on){if(rx)rx.innerHTML="";return}
  $("#sel-n").textContent=L.length;
  const one=L.length===1,st=stars();
  $("#sel-rp").style.display=one?"":"none";
  $("#sel-dl").style.display=L.every(selCanDel)?"":"none";
  $("#sel-st").innerHTML=L.every(m=>st[m.id])?SVG_STAR_ON:SVG_STAR;
  rx.innerHTML=one?QR.map(e=>`<button onclick="chtSelReact('${L[0].id}','${e}')">${e}</button>`).join("")+`<button class="more" onclick="chtSelReact('${L[0].id}','')">+</button>`:"";
  selPosRx()}
/* مكان شريط الإيموجي: فوق الرسالة المحددة (أو تحتها لو مفيش مكان) */
function selPosRx(){
  const rx=$("#cp-selrx"),mn=$("#cp-main");if(!rx||!mn||!rx.innerHTML)return;
  const L=selMsgs();if(L.length!==1)return;
  const el=document.getElementById("m-"+L[0].id),cm=$("#cm");if(!el||!cm)return;
  const h=mn.getBoundingClientRect(),r=el.getBoundingClientRect(),c=cm.getBoundingClientRect(),bar=$("#cp-sel").getBoundingClientRect();
  const ph=rx.offsetHeight||58,minT=bar.bottom-h.top+6,maxT=c.bottom-h.top-ph-6;
  let top=r.top-h.top-ph-8;
  if(top<minT)top=Math.min(r.bottom-h.top+8,maxT);
  rx.style.top=Math.max(minT,Math.min(top,maxT))+"px"}
function selStart(id){
  const m=C.byId[id];if(!m||m.deleted_at||m.kind==="sys")return;
  const S=selSet();if(S.has(id))return;
  S.add(id);selMark(id,true);C._selT=Date.now();
  try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
  selUpd()}
function selToggle(id){
  const m=C.byId[id];if(!m||m.deleted_at||m.kind==="sys")return;
  const S=selSet(),on=!S.has(id);
  if(on)S.add(id);else S.delete(id);
  selMark(id,on);selUpd()}
window.chtSelStart=function(id){selStart(id)};
window.chtSelExit=function(){const S=selSet();[...S].forEach(id=>selMark(id,false));S.clear();selUpd()};
function selReset(){if(C.sel&&C.sel.size)window.chtSelExit()}
window.chtSelMenu=function(k){
  const L=selMsgs();if(!L.length)return;const m=L[0],id=m.id;
  if(k==="copy")return window.chtSelDo("copy");
  window.chtSelExit();
  if(k==="info")window.chtMsgInfo(id);
  else if(k==="edit")window.chtEditMsg(id);
  else if(k==="pin")window.chtPinMsg(id,!m.pinned_at);
  else if(k==="report")window.chtReport(id)};
window.chtSelReact=function(id,e){
  window.chtSelExit();
  if(e)window.chtReact(id,e);else window.chtMoreEmo(id)};
window.chtSelDo=async function(k){
  const L=selMsgs();if(!L.length)return;
  if(k==="reply"){const id=L[0].id;window.chtSelExit();return window.chtReply(id)}
  if(k==="more"){
    const mnu=$("#cp-selmenu");if(mnu.classList.contains("on")){mnu.classList.remove("on");return}
    const one=L.length===1,m=L[0],mine=m.member_id===me.id&&m.kind==="user",priv=isPriv(m.room);
    let h=`<button onclick="chtSelMenu('copy')">نسخ</button>`;
    if(one){
      if(!priv&&(mine||(me.is_admin&&!isGrp(m.room))))h+=`<button onclick="chtSelMenu('info')">معلومات الرسالة</button>`;
      if(mine&&!m.poll_id&&Date.now()-new Date(m.created_at)<15*60000)h+=`<button onclick="chtSelMenu('edit')">تعديل</button>`;
      if(canPin(m.room))h+=`<button onclick="chtSelMenu('pin')">${m.pinned_at?"إلغاء التثبيت":"تثبيت"}</button>`;
      if(!priv&&!mine&&m.kind==="user")h+=`<button onclick="chtSelMenu('report')">إبلاغ</button>`}
    mnu.innerHTML=h;mnu.classList.add("on");return}
  if(k==="star"){
    const st=stars(),all=L.every(m=>st[m.id]);
    L.forEach(m=>{if(all)delete st[m.id];else st[m.id]={room:m.room,body:String(m.body).slice(0,200),at:m.created_at,mid:m.member_id,kind:m.kind}});
    ls.set("chtstar:"+me.id,st);window.chtSelExit();paintMsgs({mode:"keep"});
    return toast(all?"اتشال التمييز":"اتميّزت ⭐","ok")}
  if(k==="copy"){
    const nm=m=>m.kind==="ai"?"بيلو":(m.member_id===me.id?"أنت":memName(m.member_id));
    const txt=L.length===1?L[0].body:L.map(m=>`[${dayLbl(m.created_at)} ${fmtT(m.created_at)}] ${nm(m)}: ${m.body}`).join("\n");
    try{await navigator.clipboard.writeText(txt)}catch(e){const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(_){}t.remove()}
    window.chtSelExit();return toast(L.length>1?`اتنسخت ${L.length} رسايل ✓`:"اتنسخت ✓","ok")}
  if(k==="fwd"){const ids=L.map(m=>m.id);window.chtSelExit();return window.chtFwdMany(ids)}
  if(k==="del"){
    const priv=isPriv(L[0].room);
    if(!confirm(L.length>1?`تمسح ${L.length} رسايل${priv?"":" للجميع"}؟`:(priv?"تمسح الرسالة دي؟":"تمسح الرسالة للجميع؟")))return;
    const ids=L.map(m=>m.id);window.chtSelExit();
    if(priv){const x=await sb.from("chat_messages").delete().in("id",ids);if(x.error)toast(x.error.message,"bad");else ids.forEach(id=>onMsgDel({id}));return}
    const x=await sb.from("chat_messages").update({deleted_at:new Date().toISOString()}).in("id",ids).select();
    if(x.error)toast(x.error.message,"bad");else(x.data||[]).forEach(r=>onMsgUpd(r))}};
window.chtFwdMany=function(ids){
  C._fwl=ids;C._fw=null;
  const L=ids.map(id=>C.byId[id]).filter(Boolean);
  sheet(`<h4>↪ تحويل ${L.length>1?L.length+" رسايل":"الرسالة"} إلى…</h4><div class="mpv" dir="auto">${E(oneLine(L[0]?L[0].body:""))}${L.length>1?` <small>+${L.length-1}</small>`:""}</div>`+rooms().map(r=>`<div class="pr1" style="cursor:pointer" onclick="chtFwdTo('${E(r)}')">${avHtml(r)}<b>${E(roomName(r))}</b></div>`).join(""))};
window.chtFwd=function(id){
  const m=C.byId[id];if(!m)return;
  C._fw=id;C._fwl=null;
  sheet(`<h4>↪ تحويل الرسالة إلى…</h4><div class="mpv" dir="auto">${E(oneLine(m.body))}</div>`+rooms().map(r=>`<div class="pr1" style="cursor:pointer" onclick="chtFwdTo('${E(r)}')">${avHtml(r)}<b>${E(roomName(r))}</b></div>`).join(""))};
window.chtFwdTo=async function(room){
  const ids=(C._fwl&&C._fwl.length)?C._fwl:[C._fw];C._fwl=null;chtSheetClose();
  let ok=0;
  for(const id of ids){
    const m=C.byId[id];if(!m||m.deleted_at)continue;
    const txt=(m.body.startsWith(FW)?m.body:FW+m.body).slice(0,2000);
    const x=await sb.from("chat_messages").insert({room,member_id:me.id,body:txt}).select().single();
    if(x.error){toast(x.error.message,"bad");break}
    onMsgIns(x.data);ok++}
  if(ok)toast((ok>1?`اتحوّلت ${ok} رسايل إلى `:"اتحوّلت إلى ")+roomName(room)+" ✓","ok")};
const canGroup=()=>!!(me&&(me.is_admin||(D.board||[]).some(b=>b.member_id===me.id&&/(head|هيد|رئيس|vice|فايس|فيس|نائب)/i.test(b.position||"")&&(b.eval_committees||[]).includes("HR"))));
window.chtNewDm=function(){C.dq="";dmSheet()};
function dmSheet(){sheet(`<h4>✉️ محادثة خاصة</h4><input id="dm-q" type="search" placeholder="🔍 ابحث عن عضو أو لجنة" oninput="chtDmQ(this.value)" autocomplete="off"><div id="dm-l" style="max-height:50vh;overflow:auto"></div>`);dmList();if(!isMob())setTimeout(()=>{const i=$("#dm-q");i&&i.focus()},50)}
const dmSeen=m=>C.online.has(m.id)?"🟢 متصل الآن":(m.last_seen?"آخر ظهور "+ntAgo(m.last_seen):"");
function dmList(){
  const el=$("#dm-l");if(!el)return;const q=(C.dq||"").trim().toLowerCase();
  const all=D.members.filter(m=>reg(m)&&m.id!==me.id&&(!q||String(m.name).toLowerCase().includes(q)||String(m.committee||"").toLowerCase().includes(q)));
  const has=new Set(C.dms.map(dmOther)),at=m=>String((C.ov[dmRoom(me.id,m.id)]||{}).at||"");
  const rec=all.filter(m=>has.has(m.id)).sort((a,b)=>at(b).localeCompare(at(a))),rest=all.filter(m=>!has.has(m.id)).sort((a,b)=>(C.online.has(b.id)-C.online.has(a.id))||String(a.name).localeCompare(String(b.name),"ar"));
  const row=m=>{const r=dmRoom(me.id,m.id),un=(C.ov[r]||{}).unread||0;
    return`<div class="pr1" style="cursor:pointer" onclick="chtDmGo('${m.id}')"><span class="dmav">${avHtml(r)}${C.online.has(m.id)?'<i class="dot"></i>':""}</span><b>${E(m.name)}<small>${E(m.committee||"")}</small><small class="dmsub">${E(dmSeen(m))}</small></b>${un?`<b class="ub">${un>99?"99+":un}</b>`:""}</div>`};
  const sec=(t,L)=>L.length?`<div class="dmh">${t}</div>`+L.slice(0,120).map(row).join(""):"";
  el.innerHTML=(sec("المحادثات الأخيرة",rec)+sec("كل الأعضاء",rest))||`<div class="mu2">مفيش أعضاء</div>`}
window.chtDmQ=function(v){C.dq=v;dmList()};
window.chtDmGo=function(id){const r=dmRoom(me.id,id);if(!C.dms.includes(r))C.dms.push(r);chtSheetClose();paintList();chtOpen(r)};

/* ---- حظر / بلاغات / فتح الشات من الإشعار ---- */
window.chtBlock=async function(){
  const r=C.cur;if(!r||!isDm(r))return;const o=dmOther(r),was=C.blocks.includes(o);chtSheetClose();
  if(!was&&!confirm("تحظر "+roomName(r)+"؟ مش هتقدروا تبعتوا لبعض لحد ما تلغي الحظر."))return;
  const x=await sb.rpc("chat_block",{p_member:o,p_block:!was});
  if(x.error){toast(x.error.message,"bad");return}
  C.blocks=was?C.blocks.filter(i=>i!==o):C.blocks.concat(o);paintComposer();toast(was?"اتلغى الحظر":"اتحظر","ok")};

/* ===== خلفيات المحادثة ===== */
const BGS=[["def","افتراضي"],["dots","نقط"],["blue","أزرق"],["green","أخضر"],["sun","غروب"],["night","ليلي"],["paper","ورق"],["mono","رمادي"]];
function bgFor(r){const p=ls.get("chtbg:"+me.id+":"+r,"");if(p)return p;if(isGrp(r)){const g=gOf(r);if(g&&g.bg)return g.bg}return ls.get("chtbg:"+me.id+":*","")||""}
function applyBg(){const cm=$("#cm");if(!cm||!C.cur)return;const b=bgFor(C.cur);if(b)cm.setAttribute("data-cbg",b);else cm.removeAttribute("data-cbg")}
window.chtBgSheet=function(){
  const r=C.cur,cur=ls.get("chtbg:"+me.id+":"+r,"")||"";
  const sw=(id,l,fn,on)=>`<button class="sw ${on?"on":""}" data-cbg="${id==="def"?"":id}" onclick="${fn}('${id}')"><span>${l}</span></button>`;
  let h=`<h4>🎨 خلفية المحادثة</h4><div class="bgs">${BGS.map(([id,l])=>sw(id,l,"chtBgSet",(cur||"def")===id)).join("")}</div><div class="mu2">دي خلفيتك انت بس في المحادثة دي. "افتراضي" بيرجّعك لخلفية المجموعة.</div>`;
  if(isGrp(r)&&(me.is_admin||gAdmin(r)))h+=`<h4 style="margin-top:14px">👥 خلفية المجموعة للكل</h4><div class="bgs">${BGS.map(([id,l])=>sw(id,l,"chtBgGroup",((gOf(r)||{}).bg||"def")===id)).join("")}</div>`;
  sheet(h)};
window.chtBgSet=function(id){ls.set("chtbg:"+me.id+":"+C.cur,id==="def"?"":id);chtSheetClose();applyBg()};
window.chtBgGroup=async function(id){
  const r=C.cur;if(!isGrp(r))return;chtSheetClose();
  const x=await sb.rpc("chat_group_set_bg",{p_gid:r.slice(2),p_bg:id==="def"?"":id});
  if(x.error){toast(x.error.message,"bad");return}
  await loadGroups();applyBg();toast("اتغيّرت خلفية المجموعة","ok")};

/* ===== استطلاعات الرأي ===== */
async function loadPolls(rows){
  const ids=[...new Set((rows||[]).filter(m=>m.poll_id).map(m=>m.poll_id))];if(!ids.length)return;
  const need=ids.filter(id=>!C.polls[id]);
  if(need.length){const x=await sb.from("chat_polls").select("*").in("id",need);
    (x.data||[]).forEach(p=>{C.polls[p.id]={...p,cnt:[],mine:[]}})}
  const st=await sb.rpc("chat_poll_state",{p_polls:ids});
  ids.forEach(id=>{const p=C.polls[id];if(p){p.cnt=p.options.map(()=>0);p.mine=[]}});
  (st.data||[]).forEach(r=>{const p=C.polls[r.poll_id];if(!p)return;p.cnt[r.opt]=+r.n;if(r.mine)p.mine.push(r.opt)})}
let _pT={};
function pollTouch(id){if(!id)return;clearTimeout(_pT[id]);_pT[id]=setTimeout(async()=>{
  const x=await sb.from("chat_polls").select("closed").eq("id",id).maybeSingle();
  if(x.data&&C.polls[id])C.polls[id].closed=x.data.closed;
  await loadPolls([{poll_id:id}]);if(C.cur)paintMsgs({mode:"auto"})},300)}
function pollHtml(m){
  const p=C.polls[m.poll_id];
  if(!p)return`<div class="poll"><b>📊 ${E(String(m.body).replace(/^📊 /,""))}</b><small>جاري التحميل…</small></div>`;
  const tot=p.cnt.reduce((a,b)=>a+b,0),can=p.created_by===me.id||me.is_admin||(isGrp(p.room)?gAdmin(p.room):rAdmin(p.room));
  return`<div class="poll"><b>📊 ${E(p.question)}</b><small>${p.closed?"🔒 الاستطلاع اتقفل":p.multi?"تقدر تختار أكتر من إجابة":"اختار إجابة واحدة"}</small>${p.options.map((o,i)=>{const n=p.cnt[i]||0,pc=tot?Math.round(100*n/tot):0,on=p.mine.includes(i);return`<button class="po ${on?"on":""}" ${p.closed?"disabled":""} onclick="chtVote('${p.id}',${i})"><span class="pb" style="width:${pc}%"></span><span class="pl">${on?"✔ ":""}${E(o)}</span><span class="pn">${n}</span></button>`}).join("")}<div class="pf"><span>${tot} صوت</span>${can?`<button class="pc" onclick="chtPollMenu('${p.id}')">إدارة</button>`:""}</div></div>`}
window.chtVote=async function(id,i){
  const p=C.polls[id];if(!p||p.closed)return;const on=!p.mine.includes(i);
  if(on){if(!p.multi)p.mine.forEach(k=>{p.cnt[k]=Math.max(0,(p.cnt[k]||0)-1)});if(!p.multi)p.mine=[];p.mine.push(i);p.cnt[i]=(p.cnt[i]||0)+1}
  else{p.mine=p.mine.filter(k=>k!==i);p.cnt[i]=Math.max(0,(p.cnt[i]||0)-1)}
  paintMsgs({mode:"keep"});
  const x=await sb.rpc("chat_poll_vote",{p_poll:id,p_opt:i,p_on:on});
  if(x.error){toast(x.error.message,"bad");await loadPolls([{poll_id:id}]);paintMsgs({mode:"keep"})}};
window.chtPollMenu=function(id){
  const p=C.polls[id];if(!p)return;
  sheet(`<h4>إدارة الاستطلاع</h4><div class="ac"><button onclick="chtPollVoters('${id}')"><i>👥</i>مين صوّت</button>${p.closed?"":`<button class="bad" onclick="chtPollClose('${id}')"><i>🔒</i>قفل الاستطلاع</button>`}</div>`)};
window.chtPollClose=async function(id){chtSheetClose();const x=await sb.rpc("chat_poll_close",{p_poll:id});if(x.error){toast(x.error.message,"bad");return}if(C.polls[id])C.polls[id].closed=true;paintMsgs({mode:"keep"})};
window.chtPollVoters=async function(id){
  const p=C.polls[id];chtSheetClose();const x=await sb.rpc("chat_poll_voters",{p_poll:id});
  if(x.error){toast(x.error.message,"bad");return}
  const g={};(x.data||[]).forEach(r=>{(g[r.opt]=g[r.opt]||[]).push(r.name)});
  sheet(`<h4>مين صوّت</h4>${p.options.map((o,i)=>`<div class="card" style="padding:8px 10px;margin:6px 0"><b>${E(o)}</b> <span class="mu2">(${(g[i]||[]).length})</span><div class="mu2">${(g[i]||[]).map(E).join("، ")||"—"}</div></div>`).join("")}`)};
C.pq=null;
function pqRead(){if(!C.pq)return;const q=$("#pl-q");if(q)C.pq.q=q.value;C.pq.opts=[...document.querySelectorAll("#cht-sheet .pq-i")].map(i=>i.value);const m=$("#pl-m");if(m)C.pq.multi=m.checked}
function pollSheet(){
  const q=C.pq;
  sheet(`<h4>📊 استطلاع رأي جديد</h4><input id="pl-q" class="pq-i" maxlength="200" placeholder="السؤال" value="${E(q.q||"")}"><div>${q.opts.map((o,i)=>`<input class="pq-i" maxlength="80" placeholder="اختيار ${i+1}" value="${E(o)}">`).join("")}</div>${q.opts.length<8?`<button class="g" onclick="chtPollAdd()" style="margin:4px 0">➕ اختيار تاني</button>`:""}<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="pl-m" ${q.multi?"checked":""}> السماح باختيار أكتر من إجابة</label><button onclick="chtPollGo()" style="width:100%">إرسال الاستطلاع</button>`)}
window.chtPollNew=function(){chtSheetClose();C.pq={q:"",opts:["",""],multi:false};pollSheet()};
window.chtPollAdd=function(){pqRead();if(C.pq.opts.length<8)C.pq.opts.push("");pollSheet()};
window.chtPollGo=async function(){
  pqRead();const q=(C.pq.q||"").trim(),o=C.pq.opts.map(x=>x.trim()).filter(Boolean);
  if(!q){toast("اكتب السؤال","bad");return}if(o.length<2){toast("اكتب اختيارين على الأقل","bad");return}
  const room=C.cur;chtSheetClose();
  const x=await sb.rpc("chat_poll_create",{p_room:room,p_question:q,p_options:o,p_multi:!!C.pq.multi});
  if(x.error){toast(x.error.message,"bad");return}C.pq=null};

/* ===== معاينة اللينكات ===== */
const LP_RE=/https?:\/\/[^\s<>"'،]+/i;
function lpUrl(m){const x=LP_RE.exec(m.body||"");return x?x[0].replace(/[).,!؟؛:]+$/,""):""}
let _lpQ=[],_lpBusy=0;
function lpPump(){
  while(_lpBusy<2&&_lpQ.length){const u=_lpQ.shift();_lpBusy++;
    sb.functions.invoke("link-preview",{body:{url:u}}).then(r=>{C.lp[u]=(r&&r.data&&r.data.ok)?r.data:false}).catch(()=>{C.lp[u]=false}).finally(()=>{_lpBusy--;if(C.cur&&C.lp[u])paintMsgs({mode:"keep"});lpPump()})}}
function lpCard(m){
  if(m.kind!=="user"||m.poll_id||isPriv(m.room))return"";
  const u=lpUrl(m);if(!u)return"";
  const d=C.lp[u];
  if(d===undefined){C.lp[u]=0;_lpQ.push(u);setTimeout(lpPump,0);return""}
  if(!d)return"";
  return`<a class="lp" href="${E(u)}" target="_blank" rel="noopener noreferrer"><b>${E(d.title)}</b>${d.description?`<span>${E(d.description)}</span>`:""}<small>🔗 ${E(d.site||"")}</small></a>`}

/* ===== حالة المنظمة ===== */
async function loadStatus(){
  const x=await sb.rpc("status_list");
  if(x.error){console.warn("status_list",x.error.message);return false}
  C.sts=x.data||[];paintStatus();return true}
function paintStatus(){
  const el=$("#cht-st");if(!el)return;
  const poster=canGroup();
  if(!C.sts.length&&!poster){el.innerHTML="";return}
  const L=C.sts.slice().sort((a,b)=>(a.seen-b.seen)||(new Date(b.created_at)-new Date(a.created_at)));
  el.innerHTML=`<div class="stp">${poster?`<div class="sti add" onclick="chtStNew()"><div class="rg">＋</div><span>حالتي</span></div>`:""}${L.map((s,i)=>`<div class="sti ${s.seen?"seen":""}" onclick="stvOpen(${i})"><div class="rg"><div class="in" style="background:${col(s.author)}">${E((String(s.author_name||"؟").trim()[0])||"؟")}</div></div><span>${E(fname(s.author_name||"الإدارة"))}</span></div>`).join("")}</div>`;
  C._stL=L}
window.chtStNew=function(){C.stbg="blue";
  sheet(`<h4>📢 حالة جديدة للمنظمة</h4><textarea id="st-t" class="bl-ta" maxlength="400" placeholder="اكتب الحالة (بتظهر لكل الأعضاء 24 ساعة)"></textarea><div class="stpal">${["blue","green","sun","pink","purple","dark"].map(b=>`<button class="stbg-${b} ${b==="blue"?"on":""}" onclick="chtStBg('${b}',this)"></button>`).join("")}</div><button onclick="chtStPost()" style="width:100%">نشر الحالة</button><div class="mu2" style="margin-top:6px">هيوصل إشعار لكل الأعضاء.</div>`)};
window.chtStBg=function(b,el){C.stbg=b;document.querySelectorAll(".stpal button").forEach(x=>x.classList.remove("on"));el.classList.add("on")};
window.chtStPost=async function(){
  const t=(($("#st-t")||{}).value||"").trim();if(!t){toast("اكتب الحالة","bad");return}
  chtSheetClose();const x=await sb.rpc("status_post",{p_body:t,p_bg:C.stbg||"blue"});
  if(x.error){toast(x.error.message,"bad");return}toast("اتنشرت الحالة ✓","ok");loadStatus()};
let _stv=null;
window.stvOpen=function(i){
  const L=C._stL||[];if(!L.length)return;stvClose(true);
  const el=document.createElement("div");el.className="stv";el.id="stv";document.body.appendChild(el);
  _stv={i:Math.max(0,Math.min(i,L.length-1)),t:null,el};stvShow()};
function stvShow(){
  const L=C._stL||[],v=_stv;if(!v)return;const s=L[v.i];if(!s){stvClose();return}
  clearTimeout(v.t);
  const own=s.author===me.id||me.is_admin;
  v.el.className="stv stbg-"+(s.bg||"blue");
  v.el.innerHTML=`<div class="bars">${L.map((x,k)=>`<i class="${k<v.i?"done":""}"><b></b></i>`).join("")}</div><div class="hd"><b>${E(s.author_name||"الإدارة")} · ${ntAgo(s.created_at)}</b>${own?`<button onclick="event.stopPropagation();stvViewers('${s.id}')">👁 ${s.views||0}</button><button onclick="event.stopPropagation();stvDel('${s.id}')">🗑</button>`:""}<button onclick="event.stopPropagation();stvClose()">✕</button></div><div class="tx" dir="auto">${E(s.body)}</div><div id="stv-w"></div>`;
  v.el.onclick=e=>{const r=v.el.getBoundingClientRect();if(e.clientX<r.left+r.width/2)stvNext();else stvPrev()};
  if(!s.seen){s.seen=true;sb.rpc("status_seen",{p_id:s.id}).then(()=>{},()=>{})}
  requestAnimationFrame(()=>{const b=v.el.querySelectorAll(".bars i")[v.i];if(b)b.classList.add("run")});
  v.t=setTimeout(stvNext,6000)}
function stvNext(){if(!_stv)return;if(_stv.i>=(C._stL||[]).length-1){stvClose();return}_stv.i++;stvShow()}
function stvPrev(){if(!_stv)return;if(_stv.i>0)_stv.i--;stvShow()}
function stvClose(silent){if(_stv){clearTimeout(_stv.t);_stv.el.remove();_stv=null}if(!silent)paintStatus()}
window.stvClose=stvClose;
window.stvViewers=async function(id){
  if(_stv)clearTimeout(_stv.t);const x=await sb.rpc("status_viewers",{p_id:id}),w=$("#stv-w");if(!w)return;
  w.innerHTML=`<div class="vw"><b>شافوها (${(x.data||[]).length})</b><br>${(x.data||[]).map(r=>E(r.name)).join("، ")||"لسه محدش"}</div>`};
window.stvDel=async function(id){
  if(!confirm("تمسح الحالة دي؟"))return;const x=await sb.rpc("status_delete",{p_id:id});
  if(x.error){toast(x.error.message,"bad");return}stvClose();loadStatus()};
setInterval(()=>{if(C.ready&&!document.hidden)loadStatus()},300000);

const RPT=["مضايقة أو إساءة","محتوى غير لائق","إزعاج أو سبام","سبب تاني"];
window.chtReport=function(id){sheet(`<h4>🚩 إبلاغ عن رسالة</h4><div class="ac">${RPT.map((t,i)=>`<button onclick="chtReportGo('${id}',${i})"><i>🚩</i>${t}</button>`).join("")}</div>`)};
window.chtReportGo=async function(id,i){
  let why=RPT[i];if(i===3){const t=prompt("اكتب السبب");if(!t||!t.trim())return;why=t.trim()}
  chtSheetClose();const x=await sb.rpc("chat_report",{p_msg:id,p_reason:why});
  if(x.error){toast(x.error.message,"bad");return}toast("اتبعت البلاغ للإدارة ✓","ok")};
function openRoomFromPush(room){
  if(!room)return;let n=0,nav=false;
  const t=setInterval(()=>{
    if(++n>40){clearInterval(t);return}
    if(!(session&&me&&loaded))return;
    if(isDm(room)&&room.indexOf(me.id)>0&&!C.dms.includes(room))C.dms.push(room);
    if(!onChat()&&!nav){nav=true;navGo("chat")}
    if(C.ready&&allRooms().includes(room)){clearInterval(t);chtOpen(room)}},400)}
window.openRoomFromPush=openRoomFromPush;
/* أوامر جاية من أزرار الإشعار (رد / تحديد كمقروء) */
function idbTake(){return new Promise(res=>{try{
  const r=indexedDB.open("yly-sw",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onerror=()=>res([]);
  r.onsuccess=()=>{const db=r.result,tx=db.transaction("kv","readwrite"),st=tx.objectStore("kv"),g=st.get("pending");let out=[];
    g.onsuccess=()=>{out=Array.isArray(g.result)?g.result:[];if(out.length)st.put([],"pending")};
    tx.oncomplete=()=>res(out);tx.onerror=()=>res([])}}catch(e){res([])}})}
function swPending(){
  let n=0;
  const t=setInterval(async()=>{
    if(++n>60){clearInterval(t);return}
    if(!(session&&me&&loaded&&C.ready))return;
    clearInterval(t);
    const L=await idbTake();
    for(const it of L){try{
      if(!it||!it.room)continue;
      if(it.t==="read"){if(C.ov[it.room])markReadSoon(it.room);else sb.rpc("chat_mark_read",{p_room:it.room}).then(()=>{},()=>{})}
      else if(it.t==="reply"&&it.text){
        const x=await sb.from("chat_messages").insert({room:it.room,member_id:me.id,body:String(it.text).slice(0,4000)}).select().single();
        if(x.error){toast(x.error.message,"bad");continue}
        onMsgIns(x.data);markReadSoon(it.room);toast("✅ اتبعت ردك","ok")}
    }catch(e){}}},500)}
try{if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",e=>{if(!e.data)return;if(e.data.type==="open-chat")openRoomFromPush(e.data.room);else if(e.data.type==="pending")swPending()})}catch(e){}
swPending();
try{const q=new URLSearchParams(location.search).get("chat");if(q){openRoomFromPush(q);history.replaceState(history.state,"",location.pathname+location.hash)}}catch(e){}
window.chtNewGroup=function(){if(!canGroup()){toast("إنشاء المجموعات للأدمن وهيد الـ HR بس","bad");return}C.pk={mode:"new",sel:new Set(),q:"",gid:null};pkSheet()};
window.chtGAdd=function(){if(!C.cur||isPriv(C.cur))return;C.pk={mode:"add",sel:new Set(),q:"",gid:isGrp(C.cur)?C.cur.slice(2):null,room:C.cur};pkSheet()};
function pkSheet(){
  const p=C.pk,nw=p.mode==="new";
  sheet(`<h4>${nw?"➕ مجموعة جديدة":"➕ إضافة أعضاء"}</h4>`+(nw?`<input id="pk-n" maxlength="60" placeholder="اسم المجموعة" autocomplete="off"><input id="pk-d" maxlength="500" placeholder="وصف المجموعة (اختياري)" autocomplete="off">`:"")+`<input id="pk-q" type="search" placeholder="🔍 ابحث عن عضو أو لجنة" oninput="chtPkQ(this.value)" autocomplete="off"><div id="pk-c" class="mu2" style="padding:4px"></div><div id="pk-l" style="max-height:36vh;overflow:auto"></div><div class="ac"><button onclick="chtPkGo()"><i>✅</i>${nw?"إنشاء المجموعة":"إضافة"}</button></div>`);
  pkList()}
function pkCands(){
  const p=C.pk,ex=new Set(p.mode==="add"&&C.cur&&ent(C.cur)?ent(C.cur).members.map(x=>x.id):[]),q=(p.q||"").trim().toLowerCase();
  return D.members.filter(m=>reg(m)&&m.id!==me.id&&!ex.has(m.id)&&(!q||String(m.name).toLowerCase().includes(q)||String(m.committee||"").toLowerCase().includes(q))).sort((a,b)=>String(a.name).localeCompare(String(b.name),"ar"))}
function pkList(){
  const p=C.pk,el=$("#pk-l");if(!el||!p)return;
  const L=pkCands().slice(0,200);
  el.innerHTML=L.length?L.map(m=>`<div class="pr1" style="cursor:pointer" onclick="chtPkTog('${m.id}')">${initAv(m.id)}<b>${E(m.name)}<small>${E(m.committee||"")}</small></b><span style="font-size:20px">${p.sel.has(m.id)?"☑️":"⬜"}</span></div>`).join(""):`<div class="mu2">مفيش أعضاء</div>`;
  const c=$("#pk-c");if(c)c.textContent=p.sel.size?`اخترت ${p.sel.size}`:""}
window.chtPkQ=function(v){if(!C.pk)return;C.pk.q=v;pkList()};
window.chtPkTog=function(id){const p=C.pk;if(!p)return;if(p.sel.has(id))p.sel.delete(id);else p.sel.add(id);pkList()};
window.chtPkGo=async function(){
  const p=C.pk;if(!p)return;const ids=[...p.sel];
  if(p.mode==="new"){
    const name=($("#pk-n").value||"").trim();if(!name){toast("اكتب اسم المجموعة","bad");return}
    const x=await sb.rpc("chat_group_create",{p_name:name,p_desc:($("#pk-d").value||"").trim(),p_members:ids});
    if(x.error){toast(x.error.message,"bad");return}
    chtSheetClose();await loadGroups();await loadOv();chtOpen("g:"+x.data);toast("اتعملت المجموعة ✓","ok")
  }else{
    if(!ids.length){toast("اختار عضو واحد على الأقل","bad");return}
    const x=p.gid?await sb.rpc("chat_group_add",{p_group:p.gid,p_members:ids}):await sb.rpc("chat_room_add",{p_room:p.room,p_members:ids});
    if(x.error){toast(x.error.message,"bad");return}
    await reloadEnt();toast("اتضافوا ✓","ok");gInfo()}};
/* ---- كيان موحّد: مجموعة (g:) أو جروب قديم (عام/لجنة/بورد) ---- */
function ent(r){
  if(isGrp(r)){const g=gOf(r);if(!g)return null;
    return{room:r,grp:true,id:g.id,name:g.name,desc:g.description||"",avatar:g.avatar||null,send:!!g.send_admins_only,edit:!!g.edit_admins_only,add:!!g.add_admins_only,
      members:(C.gm[g.id]||[]).map(x=>({id:x.member_id,admin:x.role==="admin"})),admin:gAdmin(r)}}
  if(!rIs(r))return null;
  const c=rcfg(r);
  return{room:r,grp:false,name:roomName(r),desc:c.description||"",avatar:c.avatar||null,send:!!c.send_admins_only,edit:c.edit_admins_only!==false,add:c.add_admins_only!==false,
    members:recips(r).map(m=>({id:m.id,admin:rAdminOf(r,m.id)})),admin:rAdmin(r)}}
const eRpc={
  info:(e,a)=>e.grp?sb.rpc("chat_group_info",Object.assign({p_group:e.id},a)):sb.rpc("chat_room_info",Object.assign({p_room:e.room},a)),
  set:(e,v)=>e.grp?sb.rpc("chat_group_settings",{p_group:e.id,p_send_admins:v.send,p_edit_admins:v.edit,p_add_admins:v.add}):sb.rpc("chat_room_settings",{p_room:e.room,p_send_admins:v.send,p_edit_admins:v.edit,p_add_admins:v.add}),
  adm:(e,mid,f)=>e.grp?sb.rpc("chat_group_admin",{p_group:e.id,p_member:mid,p_admin:f}):sb.rpc("chat_room_admin",{p_room:e.room,p_member:mid,p_admin:f}),
  rem:(e,mid)=>e.grp?sb.rpc("chat_group_remove",{p_group:e.id,p_member:mid}):sb.rpc("chat_room_remove",{p_room:e.room,p_member:mid})};
async function reloadEnt(){await loadGroups();await loadRooms();await loadOv()}
/* ============ معلومات الجروب: صفحة كاملة زي واتساب ============ */
const GI_IC={
 back:'<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>',
 more:'<path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>',
 search:'<path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
 msg:'<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM6 12h12v2H6zm0-3h12v2H6zm0-3h12v2H6z"/>',
 bell:'<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>',
 belloff:'<path d="M20 18.69L7.84 6.14 5.27 3.49 4 4.76l2.8 2.8v.01c-.52.99-.8 2.16-.8 3.42v5l-2 2v1h13.73l2 2L21 19.72l-1-1.03zM12 22c1.11 0 2-.89 2-2h-4c0 1.11.89 2 2 2zm6-7.32V11c0-3.08-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68c-.15.03-.29.08-.42.12L18 14.68z"/>',
 pin:'<path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>',
 person:'<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>',
 people:'<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>',
 label:'<path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z"/>',
 shield:'<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>',
 block:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>',
 at:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10h5v-2h-5c-4.34 0-8-3.66-8-8s3.66-8 8-8 8 3.66 8 8v1.43c0 .79-.71 1.57-1.5 1.57s-1.5-.78-1.5-1.57V12c0-2.76-2.24-5-5-5s-5 2.24-5 5 2.24 5 5 5c1.38 0 2.64-.56 3.54-1.47.65.89 1.77 1.47 2.96 1.47 1.97 0 3.5-1.6 3.5-3.57V12c0-5.52-4.48-10-10-10zm0 13c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/>',
 image:'<path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>',
 padd:'<path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>'};
const gii=(k,z)=>`<svg viewBox="0 0 24 24" width="${z||24}" height="${z||24}" fill="currentColor">${GI_IC[k]}</svg>`;
function gInfo(){
  const r=C.cur,e=ent(r);if(!e)return;
  chtSheetClose();window.pfClose&&window.pfClose();
  const mn=$("#cp-main");if(!mn)return;
  let pg=$("#gi");
  if(!pg){pg=document.createElement("div");pg.id="gi";pg.className="gi";mn.appendChild(pg)}
  if(!C.gi||C.gi.room!==r)C.gi={room:r,tab:"m",q:"",sq:false};
  giPaint()}
window.gInfo=gInfo;
window.giClose=function(){const p=$("#gi");if(p)p.remove();const q=$("#pf");if(q)q.remove();C.gi=null};
function giPaint(){
  const pg=$("#gi"),r=C.cur,e=ent(r);
  if(!pg||!e){window.giClose();return}
  const g=e.grp?gOf(r):null,adm=e.admin,canEdit=adm||!e.edit,mu=muted().includes(r),pn=pinnedChats().includes(r);
  const w=e.grp?"المجموعة":"الجروب",kind=e.grp?"مجموعة":r==="general"?"الجروب العام":"جروب اللجنة",n=e.members.length;
  const body=pg.querySelector(".gi-b"),sc=body?body.scrollTop:0;
  const T=[["m","الأعضاء"],["s","المميزة"],["g","الإعدادات"]];
  const ab=(ic,t,fn)=>`<button class="gi-ab" onclick="${fn}"><i>${gii(ic,26)}</i><span>${t}</span></button>`;
  pg.innerHTML=`<div class="gi-t"><button class="ib" onclick="giClose()" title="رجوع"><span style="display:block;transform:scaleX(-1)">${gii("back")}</span></button><span class="sp"></span><button class="ib" onclick="giMenu()" title="المزيد">${gii("more")}</button></div><div class="gi-menu" id="gi-menu"></div>`
   +`<div class="gi-b"><div class="gi-h"><div class="gi-av" onclick="giAvatarTap()">${avHtml(r,"","width:132px;height:132px;font-size:48px;margin:0 auto")}</div>`
   +`<div class="gi-n">${E(e.name)}</div><div class="gi-s">${kind} · ${n} عضو</div>`
   +(e.desc?`<div class="gi-d" dir="auto"${canEdit?` onclick="chtGEdit('desc')"`:""}>${E(e.desc)}</div>`:(canEdit?`<div class="gi-add" onclick="chtGEdit('desc')">إضافة وصف ${w}</div>`:""))
   +`</div><div class="gi-act">`
   +ab("msg","رسالة","giClose();setTimeout(()=>{const t=document.getElementById('cht-ta');t&&t.focus()},60)")
   +ab("search","بحث","giClose();chtSearchToggle()")
   +ab(mu?"bell":"belloff",mu?"تفعيل":"كتم","chtMute();giPaint()")
   +ab("pin",pn?"إلغاء التثبيت":"تثبيت","chtPinChat();giPaint()")
   +`</div><div class="gi-hr"></div><div class="gi-tabs">${T.map(([k,t])=>`<button class="${C.gi.tab===k?"on":""}" onclick="giSetTab('${k}')">${t}</button>`).join("")}</div><div id="gi-tc"></div></div>`;
  giTab();
  const nb=pg.querySelector(".gi-b");if(nb)nb.scrollTop=sc}
window.giPaint=giPaint;
window.giSetTab=function(k){C.gi.tab=k;document.querySelectorAll("#gi .gi-tabs button").forEach((b,i)=>b.classList.toggle("on",["m","s","g"][i]===k));giTab()};
window.giAvatarTap=function(){
  const e=ent(C.cur);if(!e)return;
  if(e.avatar)chtPhotoUrl(e.avatar,e.name);
  else if(e.admin||!e.edit)chtGAvatar()};
window.giMenu=function(){
  const m=$("#gi-menu"),e=ent(C.cur);if(!m||!e)return;
  if(m.classList.contains("on")){m.classList.remove("on");return}
  const r=C.cur,adm=e.admin,canEdit=adm||!e.edit,canAdd=(e.grp||r!=="general")&&(adm||!e.add),w=e.grp?"المجموعة":"الجروب";
  const it=(k,t)=>`<button onclick="giMenuGo('${k}')">${t}</button>`;
  let h="";
  if(canAdd)h+=it("add","إضافة أعضاء");
  if(canEdit&&e.grp)h+=it("name","تعديل الاسم");
  if(canEdit)h+=it("desc","تعديل الوصف")+it("avatar","تغيير الصورة");
  if(adm)h+=it("perm","صلاحيات "+w);
  if(h)h+="<hr>";
  if(canGroup())h+=it("similar","إنشاء مجموعة مشابهة");
  h+=it("export","تصدير المحادثة");
  m.innerHTML=h;m.classList.add("on")};
window.giMenuGo=function(k){
  const m=$("#gi-menu");if(m)m.classList.remove("on");
  if(k==="add")chtGAdd();
  else if(k==="name")chtGEdit("name");
  else if(k==="desc")chtGEdit("desc");
  else if(k==="avatar")chtGAvatar();
  else if(k==="perm")gSettings();
  else if(k==="similar")chtGSimilar();
  else if(k==="export")chtExport()};
window.chtGSimilar=function(){
  const e=ent(C.cur);if(!e)return;
  if(!canGroup()){toast("إنشاء المجموعات للأدمن وهيد الـ HR بس","bad");return}
  C.pk={mode:"new",sel:new Set(e.members.map(x=>x.id).filter(id=>id!==me.id)),q:"",gid:null};
  pkSheet();setTimeout(()=>{const i=$("#pk-n");if(i)i.focus()},80)};
/* تصدير المحادثة كملف نصي (زي واتساب) */
window.chtExport=async function(){
  const r=C.cur;if(!r)return;
  toast("جاري تجهيز ملف المحادثة…","ok");
  let all=[],from=0;const PAGE=1000;
  while(all.length<30000){
    const x=await sb.from("chat_messages").select("member_id,kind,body,created_at").eq("room",r).is("deleted_at",null).order("created_at",{ascending:true}).range(from,from+PAGE-1);
    if(x.error){toast(x.error.message,"bad");return}
    all=all.concat(x.data||[]);if((x.data||[]).length<PAGE)break;from+=PAGE}
  if(!all.length){toast("مفيش رسايل تتصدّر","bad");return}
  const nm=m=>m.kind==="ai"?"بيلو":(memName(m.member_id)||"عضو");
  const fmt=t=>{const d=new Date(t);return d.toLocaleDateString("en-GB")+", "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})};
  const txt="\ufeff"+all.map(m=>m.kind==="sys"?`[${fmt(m.created_at)}] ${m.body}`:`[${fmt(m.created_at)}] ${nm(m)}: ${m.body}`).join("\n");
  const blob=new Blob([txt],{type:"text/plain;charset=utf-8"}),a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=("محادثة "+roomName(r)).replace(/[\\/:*?"<>|]+/g,"-")+".txt";
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  toast(`اتصدّرت ${all.length} رسالة ✓`,"ok")};
function giTab(){
  const tc=$("#gi-tc"),r=C.cur,e=ent(r);if(!tc||!e)return;
  const adm=e.admin,canAdd=(e.grp||r!=="general")&&(adm||!e.add),w=e.grp?"المجموعة":"الجروب",tab=C.gi.tab;
  if(tab==="m"){
    tc.innerHTML=`<div class="gi-mh"><span>${e.members.length} عضو</span><button class="ib" onclick="giSearch()" title="بحث">${gii("search")}</button></div>`
     +`<div class="gi-sq ${C.gi.sq?"on":""}"><input id="gi-q" type="search" placeholder="ابحث عن عضو" autocomplete="off" value="${E(C.gi.q||"")}" oninput="giQ(this.value)"></div>`
     +(canAdd?`<div class="gi-m" onclick="chtGAdd()"><div class="gi-ic">${gii("padd",26)}</div><div class="gi-mi"><b>إضافة أعضاء</b></div></div>`:"")
     +`<div id="gi-ml"></div>`;
    giMembers();return}
  if(tab==="s"){
    const L=Object.keys(stars()).map(id=>Object.assign({id},stars()[id])).filter(x=>x.room===r).sort((a,b)=>a.at<b.at?1:-1);
    tc.innerHTML=L.length?L.map(x=>`<div class="gi-r" style="display:block" onclick="giClose();chtJump('${x.id}')"><small style="color:var(--mu);display:block">${E(x.kind==="ai"?"بيلو":x.mid===me.id?"أنت":memName(x.mid))} · ${dayLbl(x.at)} ${fmtT(x.at)}</small>${E(oneLine(x.body))}</div>`).join(""):`<div class="gi-none">⭐<br>مفيش رسايل مميزة في المحادثة دي</div>`;return}
  const sw=(on)=>`<span class="gsw ${on?"on":""}"></span>`;
  let h="";
  if(adm){
    h+=`<div class="gi-st">صلاحيات ${w}</div>`
     +`<div class="gi-r" onclick="chtGSet('send')"><span>الأدمن بس يبعتوا رسايل</span>${sw(e.send)}</div>`
     +`<div class="gi-r" onclick="chtGSet('edit')"><span>الأدمن بس يعدّلوا معلومات ${w}</span>${sw(e.edit)}</div>`
     +((e.grp||r!=="general")?`<div class="gi-r" onclick="chtGSet('add')"><span>الأدمن بس يضيفوا أعضاء</span>${sw(e.add)}</div>`:"")}
  h+=`<div class="gi-st">المحادثة</div>`
   +`<div class="gi-r" onclick="chtMute();giPaint()"><span>كتم الإشعارات</span>${sw(muted().includes(r))}</div>`
   +`<div class="gi-r" onclick="chtBgSheet()"><span>خلفية المحادثة</span></div>`;
  if(e.grp||adm||canWipe(r))h+=`<div class="gi-st"></div>`;
  if(canWipe(r))h+=`<div class="gi-r" onclick="chtTrash()"><span>سلة المسح</span></div><div class="gi-r bad" onclick="chtWipe()"><span>مسح كل الرسايل</span></div>`;
  if(e.grp)h+=`<div class="gi-r bad" onclick="chtLeave()"><span>مغادرة المجموعة</span></div>`;
  if(e.grp&&adm)h+=`<div class="gi-r bad" onclick="chtGDelete()"><span>حذف المجموعة</span></div>`;
  tc.innerHTML=h}
window.giSearch=function(){C.gi.sq=!C.gi.sq;const b=document.querySelector("#gi .gi-sq");if(b)b.classList.toggle("on",C.gi.sq);const i=$("#gi-q");if(C.gi.sq&&i)i.focus();else{C.gi.q="";if(i)i.value="";giMembers()}};
window.giQ=function(v){C.gi.q=v;giMembers()};
function giMembers(){
  const el=$("#gi-ml"),r=C.cur,e=ent(r);if(!el||!e)return;
  const q=(C.gi.q||"").trim().toLowerCase(),g=e.grp?gOf(r):null;
  let L=e.members.slice().sort((a,b)=>((b.id===me.id)-(a.id===me.id))||(b.admin-a.admin)||String(memName(a.id)).localeCompare(String(memName(b.id)),"ar"));
  if(q)L=L.filter(x=>{const m=mem(x.id)||{};return(String(m.name||"")+" "+String(m.committee||"")+" "+tagShow(r,x.id)).toLowerCase().includes(q)});
  el.innerHTML=L.map(x=>{
    const mine=x.id===me.id,tg=tagShow(r,x.id),own=tagOf(r,x.id);
    const bd=x.admin?(e.grp?"أدمن المجموعة":(admKind(r,x.id)||"أدمن")):"";
    return`<div class="gi-m" onclick="chtProfile('${x.id}')"><span class="gi-av2">${initAv(x.id,r)}${C.online.has(x.id)?'<i class="dot"></i>':""}</span><div class="gi-mi"><b>${E(mine?"أنت":memName(x.id))}</b>${tg?`<small>${E(tg)}</small>`:""}${mine?`<small class="gi-link" onclick="event.stopPropagation();chtTagEdit('${x.id}')">${own?"تعديل التاج":"إضافة تاج"}</small>`:""}</div>${bd?`<span class="gi-adm">${E(bd)}</span>`:""}</div>`}).join("")||`<div class="gi-none">مفيش نتايج</div>`}
window.chtPhotoUrl=function(url,name){
  const old=document.getElementById("plb");if(old)old.remove();
  const d=document.createElement("div");d.id="plb";d.className="plb";
  d.innerHTML=`<div class="plb-h"><button onclick="chtPhotoClose()" aria-label="إغلاق">✕</button><b>${E(name||"")}</b></div><img src="${E(url)}" alt="">`;
  d.addEventListener("click",e=>{if(e.target.tagName!=="IMG")chtPhotoClose()});
  document.body.appendChild(d)};
window.chtGMem=function(mid){
  const r=C.cur,e=ent(r);if(!e||!e.admin)return;
  const x=e.members.find(y=>y.id===mid);if(!x)return;
  const m=mem(mid);let a="";
  if(e.grp){
    const g=gOf(r);
    a+=`<button onclick="chtGAdm('${mid}',${x.admin?"false":"true"})"><i>🛡</i>${x.admin?"إزالة من الأدمن":"تعيين كأدمن"}</button>`;
    if(mid!==g.created_by)a+=`<button class="bad" onclick="chtGRem('${mid}')"><i>🚫</i>إزالة من المجموعة</button>`}
  else{
    const explicit=C.rov.some(o=>o.room===r&&o.member_id===mid&&o.admin&&!o.removed);
    if(x.admin&&!explicit)a+=`<div class="mu2" style="padding:8px">أدمن تلقائي (${m&&m.is_admin?"أدمن الموقع":"بورد اللجنة"}) — مينفعش يتشال من هنا</div>`;
    else a+=`<button onclick="chtGAdm('${mid}',${explicit?"false":"true"})"><i>🛡</i>${explicit?"إزالة من الأدمن":"تعيين كأدمن"}</button>`;
    if(!(m&&m.is_admin))a+=`<button class="bad" onclick="chtGRem('${mid}')"><i>🚫</i>إزالة من الجروب</button>`}
  a+=`<button onclick="gInfo()"><i>↩</i>رجوع</button>`;
  sheet(`<h4>${E(memName(mid))}</h4><div class="ac">${a}</div>`)};
window.gInfo=gInfo;
window.chtGAdm=async function(mid,flag){
  const e=ent(C.cur);if(!e)return;
  const x=await eRpc.adm(e,mid,flag);
  if(x.error){toast(x.error.message,"bad");return}
  await reloadEnt();gInfo()};
window.chtGRem=async function(mid){
  const e=ent(C.cur);if(!e)return;
  if(!confirm("تشيل "+memName(mid)+" من "+(e.grp?"المجموعة":"الجروب")+"؟"))return;
  const x=await eRpc.rem(e,mid);
  if(x.error){toast(x.error.message,"bad");return}
  await reloadEnt();gInfo()};
window.gSettings=function(){
  const e=ent(C.cur);if(!e||!e.admin)return;
  const w=e.grp?"المجموعة":"الجروب";
  const row=(k,t,v)=>`<div class="pr1" style="cursor:pointer" onclick="chtGSet('${k}')"><b>${t}</b><span class="tg">${v?"الأدمن بس":"كل الأعضاء"}</span></div>`;
  sheet(`<h4>⚙️ إعدادات ${w}</h4><div class="mu2" style="padding:4px">اضغط على الإعداد عشان تبدّله</div>`+row("send","إرسال الرسايل",e.send)+row("edit","تعديل معلومات "+w,e.edit)+((e.grp||C.cur!=="general")?row("add","إضافة أعضاء",e.add):"")+`<div class="ac"><button onclick="gInfo()"><i>↩</i>رجوع</button></div>`)};
window.chtGSet=async function(k){
  const e=ent(C.cur);if(!e)return;
  const v={send:e.send,edit:e.edit,add:e.add};v[k]=!v[k];
  const x=await eRpc.set(e,v);
  if(x.error){toast(x.error.message,"bad");return}
  await reloadEnt();if(document.getElementById("gi"))giPaint();else gSettings()};
window.chtGEdit=function(mode){
  const e=ent(C.cur);if(!e)return;
  const w=e.grp?"المجموعة":"الجروب",nm=mode!=="desc"&&e.grp,ds=mode!=="name";
  const ttl=mode==="name"?"✏️ تعديل الاسم":mode==="desc"?"✏️ تعديل الوصف":"✏️ تعديل "+w;
  sheet(`<h4>${ttl}</h4>`+(nm?`<input id="ge-n" maxlength="60" value="${E(e.name)}" placeholder="اسم المجموعة">`:"")+(ds?`<textarea id="ge-d" rows="3" maxlength="500" placeholder="وصف ${w}">${E(e.desc||"")}</textarea>`:"")+`<div class="ac"><button onclick="chtGSave()"><i>💾</i>حفظ</button>${(!mode&&e.avatar)?`<button class="bad" onclick="chtGAvatarDel()"><i>🗑</i>إزالة الصورة</button>`:""}<button onclick="gInfo()"><i>↩</i>رجوع</button></div>`);
  setTimeout(()=>{const i=$("#ge-n")||$("#ge-d");if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(_){}}},80)};
window.chtGSave=async function(){
  const e=ent(C.cur);if(!e)return;
  const a={},d=$("#ge-d"),n=$("#ge-n");
  if(d)a.p_desc=(d.value||"").trim();
  if(e.grp&&n){a.p_name=(n.value||"").trim();if(!a.p_name){toast("اكتب اسم المجموعة","bad");return}}
  const x=await eRpc.info(e,a);
  if(x.error){toast(x.error.message,"bad");return}
  await reloadEnt();toast("اتحفظ ✓","ok");gInfo()};
window.chtGAvatarDel=async function(){
  const e=ent(C.cur);if(!e)return;
  const x=await eRpc.info(e,{p_avatar:null,p_set_avatar:true});
  if(x.error){toast(x.error.message,"bad");return}
  await reloadEnt();gInfo()};
window.chtGAvatar=function(){const f=$("#cht-gf");if(f){f.value="";f.click()}};
function gResize(file){return new Promise((ok,no)=>{
  const fr=new FileReader();
  fr.onerror=()=>no(new Error("مقدرتش أقرا الصورة"));
  fr.onload=()=>{const im=new Image();im.onerror=()=>no(new Error("الصورة مش مقروءة"));
    im.onload=()=>{const S=192,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d");
      const m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;
      x.drawImage(im,sx,sy,m,m,0,0,S,S);ok(c.toDataURL("image/jpeg",.82))};
    im.src=fr.result};
  fr.readAsDataURL(file)})}
setTimeout(()=>{const f=$("#cht-gf");if(f)f.addEventListener("change",async()=>{
  const file=f.files&&f.files[0],e=ent(C.cur);if(!file||!e)return;
  try{const url=await gResize(file);
    const x=await eRpc.info(e,{p_avatar:url,p_set_avatar:true});
    if(x.error){toast(x.error.message,"bad");return}
    await reloadEnt();toast("اتغيّرت الصورة ✓","ok");gInfo()}catch(err){toast(err.message||"حصل خطأ","bad")}})},0);
window.chtLeave=async function(){
  const r=C.cur;if(!r||!isGrp(r))return;
  if(!confirm("تخرج من المجموعة؟"))return;
  const x=await sb.rpc("chat_group_leave",{p_group:r.slice(2)});
  if(x.error){toast(x.error.message,"bad");return}
  chtSheetClose();closeConv();await loadGroups();await loadOv();toast("خرجت من المجموعة","ok")};
window.chtGDelete=async function(){
  const r=C.cur;if(!r||!isGrp(r))return;
  if(!confirm("تحذف المجموعة وكل رسايلها لكل الأعضاء؟ مينفعش ترجّعها."))return;
  const x=await sb.rpc("chat_group_delete",{p_group:r.slice(2)});
  if(x.error){toast(x.error.message,"bad");return}
  chtSheetClose();closeConv();await loadGroups();await loadOv();toast("اتحذفت المجموعة","ok")};
window.chtMsgInfo=async function(id){
  const m=C.byId[id];sheet(`<div class="mpv" dir="auto">${E(oneLine(m.body))}</div><div class="mu2">جاري التحميل…</div>`);
  const x=await sb.rpc("chat_msg_info",{p_msg:id});
  if(x.error){sheet(`<div class="mu2">${E(x.error.message)}</div>`);return}
  const L=x.data||[],rd=L.filter(r=>r.read_at).sort((a,b)=>a.read_at<b.read_at?-1:1),
        dv=L.filter(r=>!r.read_at&&r.delivered_at).sort((a,b)=>a.delivered_at<b.delivered_at?-1:1),
        pn=L.filter(r=>!r.read_at&&!r.delivered_at);
  const row=(r,t)=>`<div class="pr1">${initAv(r.member_id)}<b>${E(memName(r.member_id))}</b><small>${t?(sameDay(t,new Date())?fmtT(t):listTime(t)+" "+fmtT(t)):""}</small></div>`;
  const sec=(t,ar,f)=>ar.length?`<h4>${t} (${ar.length})</h4>`+ar.map(f).join(""):"";
  sheet(`<div class="mpv" dir="auto">${E(oneLine(m.body))}</div><div class="mf" style="justify-content:flex-start;margin-bottom:4px"><span>${dayLbl(m.created_at)} ${fmtT(m.created_at)}</span></div>`+
    (L.length?sec("✓✓ اتقرت",rd,r=>row(r,r.read_at))+sec("✓✓ وصلت",dv,r=>row(r,r.delivered_at))+sec("✓ لسه ما وصلتش",pn,r=>row(r,null)):`<div class="mu2">مفيش مستلمين</div>`))};
/* ============ هيدر: قائمة ومعلومات ============ */
window.chtMenu=function(){
  const r=C.cur,mu=muted().includes(r),pn=pinnedChats().includes(r);
  let a=`<button onclick="chtSheetClose();chtSearchToggle()"><i>🔍</i>بحث في المحادثة</button>`;
  a+=`<button onclick="chtMute()"><i>${mu?"🔔":"🔇"}</i>${mu?"إلغاء الكتم":"كتم الإشعارات"}</button>`;
  a+=`<button onclick="chtPinChat()"><i>📌</i>${pn?"إلغاء تثبيت المحادثة":"تثبيت المحادثة في الأعلى"}</button>`;
  a+=`<button onclick="chtStarList()"><i>⭐</i>الرسايل المميزة</button><button onclick="chtBgSheet()"><i>🎨</i>خلفية المحادثة</button>`;
  if(!isPriv(r)&&!isDm(r))a+=`<button onclick="chtPollNew()"><i>📊</i>استطلاع رأي جديد</button>`;
  if(!isPriv(r)&&!isDm(r))a+=`<button onclick="chtInfo()"><i>👥</i>معلومات المجموعة</button>`;
  if(isDm(r)){const bk=C.blocks.includes(dmOther(r));a+=`<button class="bad" onclick="chtBlock()"><i>${bk?"✅":"🚫"}</i>${bk?"إلغاء حظر":"حظر"} ${E(fname(roomName(r)))}</button>`}
  if(canWipe(r))a+=`<button class="bad" onclick="chtWipe()"><i>🧹</i>مسح الشات بالكامل</button><button onclick="chtTrash()"><i>🗑</i>سلة المسح</button>`;
  if(isGrp(r))a+=`<button class="bad" onclick="chtLeave()"><i>🚪</i>مغادرة المجموعة</button>`;
  else if(isPriv(r))a+=`<button class="bad" onclick="chtClear()"><i>🗑</i>مسح المحادثة</button>`;
  sheet(`<div class="ac">${a}</div>`)};
window.chtMute=function(){const r=C.cur,m=muted(),i=m.indexOf(r);if(i>=0)m.splice(i,1);else m.push(r);ls.set("chtmute:"+me.id,m);C.mutes=m;sb.rpc("chat_mute_set",{p_room:r,p_muted:i<0}).then(x=>{if(x.error)toast("تعذر حفظ الكتم على السيرفر","bad")});chtSheetClose();paintList();paintBadge();toast(i>=0?"اتفعّلت الإشعارات":"اتكتمت المحادثة","ok")};
window.chtPinChat=function(){const r=C.cur,p=pinnedChats(),i=p.indexOf(r);if(i>=0)p.splice(i,1);else p.push(r);ls.set("chtpin:"+me.id,p);chtSheetClose();paintList()};
const canWipe=r=>!!r&&!isPriv(r)&&!isDm(r)&&(!!me.is_admin||(isGrp(r)&&gAdmin(r)));
window.chtWipe=async function(){
  const r=C.cur;if(!r||!canWipe(r))return;
  if(!confirm("تمسح كل رسايل الشات ده؟\nهتروح لسلة المسح (30 يوم) وتقدر ترجّعها من ⋮ ← سلة المسح.\nالأعضاء مش هيظهرلهم أي أثر للمسح."))return;
  chtSheetClose();window.giClose&&window.giClose();
  const x=await sb.rpc("chat_wipe_room",{p_room:r});
  if(x.error){toast(trashErr(x.error.message),"bad");return}
  (C.msgs[r]||[]).forEach(m=>{delete C.byId[m.id]});
  C.msgs[r]=[];if(C.pin)delete C.pin[r];
  C.divider={};
  try{await loadRoom(r)}catch(e){}
  await loadOv();paintMsgs({mode:"bottom"});try{paintPin()}catch(e){}paintList();paintBadge();
  toast("اتنقل الشات لسلة المسح 🗑","ok")};
const trashErr=m=>/function|schema cache/i.test(m||"")?"شغّل ملف chat_wipe_room.sql الأول":m;
window.chtTrash=async function(){
  const r=C.cur;if(!r||!canWipe(r))return;
  sheet(`<h4>🗑 سلة المسح</h4><div class="mu2">جاري التحميل…</div>`);
  const x=await sb.rpc("chat_trash_list",{p_room:r});
  if(x.error){sheet(`<h4>🗑 سلة المسح</h4><div class="mu2">${E(trashErr(x.error.message))}</div>`);return}
  const L=x.data||[];
  sheet(`<h4>🗑 سلة المسح</h4><div class="mu2" style="padding:4px;font-size:12px">الشات اللي بتمسحه بيفضل هنا 30 يوم، وتقدر ترجّعه بكل رسايله وتفاعلاته.</div>`
   +(L.length?L.map(t=>`<div class="mpv" style="margin:8px 0"><b>${t.msg_count} رسالة</b> <small>من ${E(dayLbl(t.first_at))} لـ ${E(dayLbl(t.last_at))}</small><br><small>اتمسح ${E(dayLbl(t.wiped_at))} ${fmtT(t.wiped_at)}${t.wiped_by_name?" · "+E(fname(t.wiped_by_name)):""}</small><div class="ac" style="margin-top:6px"><button onclick="chtTrashRestore('${t.id}')"><i>↩</i>استرجاع</button><button class="bad" onclick="chtTrashPurge('${t.id}')"><i>🗑</i>حذف نهائي</button></div></div>`).join(""):`<div class="mu2" style="padding:16px;text-align:center">السلة فاضية</div>`))};
window.chtTrashRestore=async function(id){
  const r=C.cur;chtSheetClose();
  const x=await sb.rpc("chat_trash_restore",{p_id:id});
  if(x.error){toast(trashErr(x.error.message),"bad");return}
  try{await loadRoom(r)}catch(e){}
  await loadOv();paintMsgs({mode:"bottom"});try{paintPin()}catch(e){}paintList();paintBadge();
  toast(`رجعت ${x.data||0} رسالة ✓`,"ok")};
window.chtTrashPurge=async function(id){
  if(!confirm("تحذف النسخة دي نهائياً من السلة؟ مينفعش ترجّعها بعد كده."))return;
  const x=await sb.rpc("chat_trash_purge",{p_id:id});
  if(x.error){toast(trashErr(x.error.message),"bad");return}
  chtTrash()};
window.chtClear=async function(){
  if(!confirm("تمسح المحادثة مع بيلو كلها؟"))return;chtSheetClose();
  const x=await sb.from("chat_messages").delete().eq("room",aiRoom());
  if(x.error){toast(x.error.message,"bad");return}
  C.msgs[aiRoom()]=[];C.ov[aiRoom()]={unread:0};paintMsgs({mode:"bottom"});paintList()};
window.chtInfo=function(){
  const r=C.cur;if(!r)return;chtSheetClose();
  if(isDm(r)){chtProfile(dmOther(r));return}
  if(isGrp(r)||rIs(r)){gInfo();return}
  if(isPriv(r)){sheet(`<div style="text-align:center;padding:8px"><div class="cav" style="width:84px;height:84px;margin:0 auto 8px"><img src="${BELLO}" alt=""></div><b style="font-size:18px">بيلو</b><div class="mu2">المساعد الذكي لمنظمة YLY Dakahlia 💙<br>المحادثة دي بينك وبين بيلو، ومحدش في اللجنة بيشوفها. الأدمن بس ممكن يطّلع على الأسئلة عشان يطوّر بيلو.</div></div>`);return}
  const L=recips(r).slice().sort((a,b)=>(C.online.has(b.id)-C.online.has(a.id))||String(a.name).localeCompare(String(b.name),"ar"));
  sheet(`<div style="text-align:center;padding:4px 0 8px">${avHtml(r,"","width:76px;height:76px;margin:0 auto 6px;font-size:22px")}<b style="font-size:18px">${E(roomName(r))}</b><div class="mu2" style="padding:4px">${L.length} عضو</div></div><div class="ac"><button onclick="chtMute()"><i>${muted().includes(r)?"🔔":"🔇"}</i>${muted().includes(r)?"إلغاء الكتم":"كتم الإشعارات"}</button></div><h4>الأعضاء</h4>`+L.map(m=>`<div class="pr1">${initAv(m.id)}<b>${E(m.name)}${m.id===me.id?" <small>(أنت)</small>":""}</b><small>${E(m.role==="Board"?"بورد":m.committee||"")}</small>${C.online.has(m.id)?`<span class="dot" title="متصل"></span>`:""}</div>`).join(""))};
/* ============ بروفايل العضو + فتح الصورة (زي واتساب) ============ */
window.chtPhoto=function(mid){
  const m=mem(mid);if(!m||!m.avatar_url)return;
  const old=document.getElementById("plb");if(old)old.remove();
  const d=document.createElement("div");d.id="plb";d.className="plb";
  d.innerHTML=`<div class="plb-h"><button onclick="chtPhotoClose()" aria-label="إغلاق">✕</button><b>${E(m.name||"عضو")}</b></div><img src="${E(thumb(m.avatar_url))}" alt="" onerror="this.onerror=null;this.src='${E(m.avatar_url)}'">`;
  d.addEventListener("click",e=>{if(e.target.tagName!=="IMG")chtPhotoClose()});
  document.body.appendChild(d);
  const im=d.querySelector("img"),f=new Image();f.onload=()=>{if(document.getElementById("plb"))im.src=m.avatar_url};f.src=m.avatar_url};
window.chtPhotoClose=function(){const d=document.getElementById("plb");if(d)d.remove()};
addEventListener("keydown",e=>{if(e.key==="Escape")chtPhotoClose()});
window.chtProfile=function(mid){
  const m=mem(mid),mn=$("#cp-main");if(!m||!mn)return;
  window.pfClose();
  const pg=document.createElement("div");pg.id="pf";pg.className="gi";pg.dataset.mid=mid;mn.appendChild(pg);
  pfPaint()};
window.pfClose=function(){const p=$("#pf");if(p)p.remove()};
function pfPaint(){
  const pg=$("#pf");if(!pg)return;
  const mid=pg.dataset.mid,m=mem(mid),r=C.cur;if(!m){window.pfClose();return}
  const mine=mid===me.id,dm=!!r&&isDm(r)&&dmOther(r)===mid,grp=!!r&&!isDm(r)&&!isPriv(r),e=grp?ent(r):null;
  const tg=grp?tagShow(r,mid):autoTag(mid),own=grp?tagOf(r,mid):"",bk=grp?admKind(r,mid):"";
  const canTag=grp&&(mine||(e&&e.admin&&e.members.some(y=>y.id===mid)));
  const on=C.online.has(mid),st=on?"متصل الآن":(m.last_seen?"آخر ظهور "+ntAgo(m.last_seen):"");
  const sc=pg.querySelector(".gi-b"),keep=sc?sc.scrollTop:0;
  const ab=(ic,t,fn)=>`<button class="gi-ab" onclick="${fn}"><i>${gii(ic,26)}</i><span>${t}</span></button>`;
  const row=(ic,t,sub,fn,cls)=>`<div class="pf-r ${cls||""}"${fn?` onclick="${fn}"`:""}><span class="pf-i">${gii(ic,24)}</span><div class="pf-t"><b>${t}</b>${sub?`<small>${sub}</small>`:""}</div></div>`;
  const av=m.avatar_url?`<div class="cav" style="width:132px;height:132px;margin:0 auto;font-size:48px">${imgT(m.avatar_url)}</div>`:`<div class="cav pf-ph">${gii("person",72)}</div>`;
  let acts="";
  if(!mine&&reg(m))acts+=ab("msg","رسالة",`chtDmGo('${mid}')`);
  if(!mine&&grp&&!sendRO(r))acts+=ab("at","منشن",`chtMention('${mid}')`);
  if(canTag)acts+=ab("label","التاج",`chtTagEdit('${mid}')`);
  if(m.avatar_url&&!acts.includes("الصورة")&&acts.split("gi-ab").length<4)acts+=ab("image","الصورة",`chtPhoto('${mid}')`);
  let rows=row("people",E(tg||"عضو"),E(m.committee==="Board"?"البورد":"لجنة "+(m.committee||"")),"");
  if(bk)rows+=row("shield",E(bk),E(grp&&e&&e.grp?"في المجموعة":"في الجروب"),"");
  if(canTag)rows+=row("label",own?"تاج مخصص: "+E(own):"إضافة تاج",own?"دوس للتعديل":"التاج التلقائي: "+E(autoTag(mid)),`chtTagEdit('${mid}')`);
  let rows2="";
  if(dm){
    const mu=muted().includes(r),bl=C.blocks.includes(mid);
    rows2+=row(mu?"belloff":"bell","الإشعارات",mu?"مكتومة":"مفعّلة","chtMute();pfPaint()")
         +row("block",(bl?"إلغاء حظر ":"حظر ")+E(fname(m.name||"")),"",`chtBlock();setTimeout(pfPaint,400)`,"bad")}
  if(grp&&!mine&&e&&e.admin&&e.members.some(y=>y.id===mid))rows2+=row("shield","إدارة العضو في "+(e.grp?"المجموعة":"الجروب"),"تعيين أدمن أو إزالة",`chtGMem('${mid}')`);
  pg.innerHTML=`<div class="gi-t"><button class="ib" onclick="pfClose()" title="رجوع"><span style="display:block;transform:scaleX(-1)">${gii("back")}</span></button><span class="sp"></span><button class="ib" onclick="pfMenu()" title="المزيد">${gii("more")}</button></div><div class="gi-menu" id="pf-menu"></div>`
   +`<div class="gi-b"><div class="gi-h"><div class="gi-av"${m.avatar_url?` onclick="chtPhoto('${mid}')"`:""}>${av}</div><div class="gi-n">${E(mine?(m.name||"")+" (أنت)":(m.name||"عضو"))}</div>${tg?`<div class="gi-s" style="font-size:19px">${E(tg)}</div>`:""}${st?`<div class="pf-on ${on?"on":""}">${on?"● ":""}${E(st)}</div>`:""}</div>`
   +(acts?`<div class="gi-act">${acts}</div>`:"")+`<div class="gi-hr"></div><div class="pf-sec">${rows}</div>`+(rows2?`<div class="gi-hr"></div><div class="pf-sec">${rows2}</div>`:"")+`</div>`;
  const nb=pg.querySelector(".gi-b");if(nb)nb.scrollTop=keep}
window.pfPaint=pfPaint;
window.pfMenu=function(){
  const mn=$("#pf-menu"),pg=$("#pf");if(!mn||!pg)return;
  if(mn.classList.contains("on")){mn.classList.remove("on");return}
  const m=mem(pg.dataset.mid)||{};
  mn.innerHTML=`<button onclick="pfMenuGo('copy')">نسخ الاسم</button>`+(m.avatar_url?`<button onclick="pfMenuGo('photo')">فتح الصورة</button>`:"");
  mn.classList.add("on")};
window.pfMenuGo=async function(k){
  const mn=$("#pf-menu"),pg=$("#pf");if(mn)mn.classList.remove("on");if(!pg)return;
  const m=mem(pg.dataset.mid)||{};
  if(k==="photo")return chtPhoto(pg.dataset.mid);
  try{await navigator.clipboard.writeText(m.name||"")}catch(e){}
  toast("اتنسخ الاسم ✓","ok")};
window.chtTagEdit=function(mid){
  const r=C.cur,m=mem(mid),cur=tagOf(r,mid);
  const sug=[autoTag(mid)].map(t=>`<button class="tgs" onclick="$('#cht-tag-in').value='${t}'">${t}</button>`).join("");
  sheet(`<div class="pf"><b class="pf-n">تاج ${E(m?m.name:"")}</b><div class="mu2" style="padding:2px;font-size:12px">التاج التلقائي: ${E(autoTag(mid))} · اكتب تاج مخصص بدله (حد أقصى 24 حرف) أو احذفه ويرجع التلقائي</div></div><input id="cht-tag-in" class="tgi" maxlength="24" value="${E(cur)}" placeholder="${E(autoTag(mid))}" dir="auto"><div class="tgsw">${sug}</div><div class="ac"><button onclick="chtTagSave('${mid}')"><i>✅</i>حفظ</button>${cur?`<button class="bad" onclick="chtTagSave('${mid}',true)"><i>↩</i>رجوع للتاج التلقائي</button>`:""}</div>`);
  setTimeout(()=>{const i=$("#cht-tag-in");if(i)i.focus()},80)};
window.chtTagSave=async function(mid,del){
  const r=C.cur,v=del?"":(($("#cht-tag-in")||{}).value||"").trim();
  const x=await sb.rpc("chat_tag_set",{p_room:r,p_member:mid,p_tag:v});
  if(x.error){toast(/function|does not exist|schema cache/i.test(x.error.message)?"شغّل ملف chat_member_tags.sql الأول":x.error.message,"bad");return}
  const T=C.tags||(C.tags={});T[r]=T[r]||{};if(v)T[r][mid]=v;else delete T[r][mid];
  chtSheetClose();paintMsgs({mode:"keep"});if(document.getElementById("gi"))giPaint();if(document.getElementById("pf"))pfPaint();toast(v?"✅ اتحفظ التاج":"اتحذف التاج","ok")};
window.chtMention=function(mid){
  chtSheetClose();window.giClose();const t=$("#cht-ta");if(!t)return;
  const m=mem(mid),n="@"+fname(m&&m.name)+" ",p=t.selectionStart==null?t.value.length:t.selectionStart;
  t.value=t.value.slice(0,p)+n+t.value.slice(t.selectionEnd==null?p:t.selectionEnd);
  t.focus();t.selectionStart=t.selectionEnd=p+n.length;grow()};
/* ============ البحث داخل المحادثة ============ */
let _sT=null;
window.chtSearchToggle=function(){
  const p=$("#cp-srch"),on=!p.classList.contains("on");
  const hd=$("#cp-head");if(hd)p.style.setProperty("--chh",hd.offsetHeight+"px");
  p.classList.toggle("on",on);
  if(on){$("#cp-sq").value="";C.sf={who:"",from:"",to:"",type:"all"};sfFill();$("#cp-sr").innerHTML=`<div class="cl-none">اكتب كلمة أو اختار فلتر</div>`;setTimeout(()=>$("#cp-sq").focus(),30)}};
/* ============ بحث الشات بفلاتر: مين / من تاريخ / لتاريخ / نوع ============ */
C.sf=C.sf||{who:"",from:"",to:"",type:"all"};
function sfFill(){
  const sel=$("#sf-who");if(!sel)return;
  const e=C.cur?ent(C.cur):null,mem=e?e.members:[];
  sel.innerHTML=`<option value="">كل الأعضاء</option><option value="__ai">بيلو</option>`+mem.map(x=>`<option value="${E(x.id)}">${E(x.id===me.id?"أنا":memName(x.id))}</option>`).join("");
  sel.value=C.sf.who||"";
  $("#sf-from").value=C.sf.from||"";$("#sf-to").value=C.sf.to||"";
  document.querySelectorAll("#cp-srch .sf-chips button[id^=sf-t-]").forEach(b=>b.classList.toggle("on",b.id==="sf-t-"+C.sf.type))}
window.chtSFset=function(k,v){
  C.sf[k]=v;
  if(k==="type")sfFill();
  const q=($("#cp-sq")||{}).value||"";
  if(q.trim().length>=2||C.sf.who||C.sf.from||C.sf.to||C.sf.type!=="all")chtSearch(q)};
window.chtSFreset=function(){C.sf={who:"",from:"",to:"",type:"all"};sfFill();chtSearch(($("#cp-sq")||{}).value||"")};
window.chtSearch=function(q){
  clearTimeout(_sT);q=(q||"").trim();const box=$("#cp-sr"),F=C.sf||{};
  const hasF=F.who||F.from||F.to||F.type!=="all";
  if(q.length<2&&!hasF){box.innerHTML=`<div class="cl-none">اكتب كلمة أو اختار فلتر</div>`;return}
  _sT=setTimeout(async()=>{
    const my=++C.srch,esc=q.replace(/[%_\\]/g,"\\$&");
    let rq=sb.from("chat_messages").select("id,member_id,kind,body,created_at").eq("room",C.cur).is("deleted_at",null);
    if(q.length>=2)rq=rq.ilike("body","%"+esc+"%");
    if(F.who==="__ai")rq=rq.eq("kind","ai");
    else if(F.who)rq=rq.eq("member_id",F.who).eq("kind","user");
    if(F.from)rq=rq.gte("created_at",new Date(F.from+"T00:00:00").toISOString());
    if(F.to)rq=rq.lt("created_at",new Date(new Date(F.to+"T00:00:00").getTime()+86400000).toISOString());
    if(F.type==="link")rq=rq.ilike("body","%http%");
    if(F.type==="ai")rq=rq.eq("kind","ai");
    const x=await rq.order("created_at",{ascending:false}).limit(60);
    if(my!==C.srch)return;
    if(x.error){box.innerHTML=`<div class="cl-none">${E(x.error.message)}</div>`;return}
    const L=x.data||[];
    box.innerHTML=L.length?`<div class="sr-n">${L.length}${L.length>=60?"+":""} نتيجة</div>`+L.map(m=>`<div class="sr" onclick="chtSearchGo('${m.id}')"><small>${E(m.kind==="ai"?"بيلو":m.member_id===me.id?"أنت":memName(m.member_id))} · ${dayLbl(m.created_at)} ${fmtT(m.created_at)}</small>${E(oneLine(m.body))}</div>`).join(""):`<div class="cl-none">مفيش نتايج</div>`},350)};
window.chtSearchGo=function(id){$("#cp-srch").classList.remove("on");chtJump(id)};
/* ============ بحث عام في كل المحادثات بفلاتر (مرسل / محادثة / تاريخ / نوع) ============ */
C.gf=C.gf||{room:"",who:"",from:"",to:"",type:"all",open:false};C.gres=null;C.gseq=0;
const gFilt=()=>!!(C.gf.room||C.gf.who||C.gf.from||C.gf.to||C.gf.type!=="all");
const gActive=()=>((C.q||"").trim().length>=2)||gFilt();
let _gsT=0;
function gTrig(){clearTimeout(_gsT);if(!gActive()){C.gres=null;C.gseq++;paintList();return}paintList();_gsT=setTimeout(gRun,380)}
async function gRun(){
  const my=++C.gseq,F=C.gf,q=(C.q||"").trim(),esc=q.replace(/[%_\\]/g,"\\$&");
  C.gres={busy:true,L:[]};paintList();
  let rq=sb.from("chat_messages").select("id,room,member_id,kind,body,created_at").is("deleted_at",null).neq("kind","sys").in("room",F.room?[F.room]:allRooms());
  if(q.length>=2)rq=rq.ilike("body","%"+esc+"%");
  if(F.who==="__ai")rq=rq.eq("kind","ai");else if(F.who)rq=rq.eq("member_id",F.who).eq("kind","user");
  if(F.from)rq=rq.gte("created_at",new Date(F.from+"T00:00:00").toISOString());
  if(F.to)rq=rq.lt("created_at",new Date(new Date(F.to+"T00:00:00").getTime()+86400000).toISOString());
  if(F.type==="link")rq=rq.ilike("body","%http%");
  if(F.type==="ai")rq=rq.eq("kind","ai");
  if(F.type==="mine")rq=rq.eq("member_id",me.id).eq("kind","user");
  const x=await rq.order("created_at",{ascending:false}).limit(80);
  if(my!==C.gseq)return;
  C.gres=x.error?{err:x.error.message,L:[]}:{L:x.data||[]};paintList()}
function hl(t,q){
  const s=E(oneLine(t));if(!q||q.length<2)return s;
  const e=E(q).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  try{return s.replace(new RegExp(e,"gi"),m=>`<mark>${m}</mark>`)}catch(x){return s}}
function gAppend(){
  const el=$("#cht-rows");if(!el)return;
  const p=$("#cht-gf-p");if(p)p.classList.toggle("on",!!C.gf.open);
  const fb=$("#cht-fb");if(fb)fb.classList.toggle("on",gFilt());
  if(!gActive()||!C.gres)return;
  if(gFilt()&&(C.q||"").trim().length<2)el.innerHTML="";
  const g=C.gres,q=(C.q||"").trim();
  let h=`<div class="gr-h">نتايج الرسايل${g.busy?"":` · ${g.L.length}${g.L.length>=80?"+":""}`}</div>`;
  if(g.busy)h+=`<div class="cl-none">بدوّر…</div>`;
  else if(g.err)h+=`<div class="cl-none">${E(g.err)}</div>`;
  else if(!g.L.length)h+=`<div class="cl-none">مفيش رسايل مطابقة</div>`;
  else h+=g.L.map(m=>`<div class="gr" onclick="chtGOpen('${E(m.room)}','${m.id}')"><div class="gr-a"><b>${E(roomName(m.room))}</b><small>${dayLbl(m.created_at)} ${fmtT(m.created_at)}</small></div><div class="gr-s">${E(m.kind==="ai"?"بيلو":m.member_id===me.id?"أنت":fname(memName(m.member_id)))}: ${hl(m.body,q)}</div></div>`).join("");
  el.insertAdjacentHTML("beforeend",h)}
function gfBuild(){
  const p=$("#cht-gf-p");if(!p)return;const F=C.gf;
  const rs=allRooms().map(r=>`<option value="${E(r)}">${E(roomName(r))}</option>`).join("");
  const ms=new Map();allRooms().filter(r=>!isPriv(r)).forEach(r=>{try{recips(r).forEach(m=>{if(m.id!==me.id)ms.set(m.id,m.name)})}catch(e){}});
  const who=[...ms].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),"ar")).map(([id,n])=>`<option value="${E(id)}">${E(n)}</option>`).join("");
  const T=[["all","الكل"],["mine","رسايلي"],["link","لينكات"],["ai","ردود بيلو"]];
  p.innerHTML=`<div class="gf-r"><select id="gf-room" aria-label="المحادثة" onchange="chtGFset('room',this.value)"><option value="">كل المحادثات</option>${rs}</select><select id="gf-who" aria-label="المرسل" onchange="chtGFset('who',this.value)"><option value="">كل المرسلين</option><option value="__ai">بيلو</option>${who}</select></div>
<div class="gf-r"><label>من تاريخ<input id="gf-from" type="date" onchange="chtGFset('from',this.value)"></label><label>لحد تاريخ<input id="gf-to" type="date" onchange="chtGFset('to',this.value)"></label></div>
<div class="gf-c">${T.map(([k,t])=>`<button type="button" data-t="${k}" class="${F.type===k?"on":""}" onclick="chtGFset('type','${k}')">${t}</button>`).join("")}<button type="button" class="rs" onclick="chtGFreset()">مسح الفلاتر</button></div>`;
  $("#gf-room").value=F.room||"";$("#gf-who").value=F.who||"";$("#gf-from").value=F.from||"";$("#gf-to").value=F.to||""}
window.chtGFTog=function(){C.gf.open=!C.gf.open;if(C.gf.open)gfBuild();paintList()};
window.chtGFset=function(k,v){
  C.gf[k]=v;
  if(k==="type")document.querySelectorAll("#cht-gf-p .gf-c button[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===v));
  gTrig()};
window.chtGFreset=function(){C.gf={room:"",who:"",from:"",to:"",type:"all",open:true};gfBuild();gTrig()};
window.chtGOpen=async function(room,id){await chtOpen(room);chtJump(id)};

/* ============ بيلو: مكان الشخصية فوق الشريط السفلي + فقاعة الكلام ============ */
function bmPlace(f){
  const nv=document.querySelector(".nav"),n=document.querySelector(".nav-in");
  let b=16;
  if(nv&&n&&getComputedStyle(nv).display!=="none"){const r=n.getBoundingClientRect();b=Math.max(8,document.documentElement.clientHeight-r.top-5)}
  f.style.setProperty("--bm-b",b+"px")}
const BM_MSGS=["أنا بيلو ومستعد لمساعدتك","عايز تعرف درجتك وترتيبك؟ اسألني","اضغط عليّا واسألني أي حاجة عن تقييمك","محتاج مساعدة؟ أنا هنا"];
let _bmI=0,_bmT=0,_bmH=0,_bmG=false;
function bmSay(t,ms){
  const b=$("#bm-bub"),f=$("#cht-ai-fab");if(!b||!f||!f.classList.contains("show"))return;
  $("#bm-t").textContent=t;b.classList.add("on");f.classList.add("talk");clearTimeout(_bmH);_bmH=setTimeout(()=>{b.classList.remove("on");f.classList.remove("talk")},ms||6500)}
/* بيلو: قفزة لما تضغط عليه */
(function(){
  addEventListener("pointerdown",function(e){var f=document.getElementById("cht-ai-fab");if(!f||!f.classList.contains("show"))return;
    if(!e.target.closest||!e.target.closest("#cht-ai-fab"))return;
    var g=f.querySelector(".bm-fig");if(!g)return;g.classList.remove("hop");void g.offsetWidth;g.classList.add("hop");
    setTimeout(function(){g.classList.remove("hop")},600);try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}},{passive:true});
})();
window.bmClose=function(e){if(e)e.stopPropagation();const b=$("#bm-bub");if(b)b.classList.remove("on");try{sessionStorage.setItem("bm-quiet","1")}catch(x){}};
setInterval(()=>{
  const f=$("#cht-ai-fab");if(!f||!f.classList.contains("show")||!me)return;
  _bmT++;let quiet=false;try{quiet=sessionStorage.getItem("bm-quiet")==="1"}catch(x){}
  const un=((C.ov||{})[aiRoom()]||{}).unread||0;
  if(un&&_bmT%25===3){bmSay("عندك رد جديد من بيلو",7000);return}
  if(quiet)return;
  if(!_bmG&&_bmT>=2){_bmG=true;bmSay(BM_MSGS[0],7000)}
  else if(_bmG&&_bmT%60===0){_bmI=(_bmI+1)%BM_MSGS.length;bmSay(BM_MSGS[_bmI],6000)}
},1000);
/* الكيبورد: يفضل مفتوح بعد الإرسال، ويتقفل بس بالضغط على الشات أو رجوع */
const rdyBm=fn=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",fn):fn();
rdyBm(()=>{
  const cm=$("#cm"),ta=$("#cht-ta"),sb2=$("#cht-send");
  if(sb2){sb2.addEventListener("mousedown",e=>{if(document.activeElement===ta)e.preventDefault()})}
  if(cm)cm.addEventListener("click",e=>{
    if(document.activeElement!==ta)return;
    if(C.sel&&C.sel.size)return;
    if(e.target.closest("a,button,.rx,.poll,.lp,.qt,.mx"))return;
    const s=window.getSelection&&String(window.getSelection());if(s)return;
    ta.blur()})});
/* ============ لمس: ضغطة طويلة وسحب للرد ============ */
function bindTouch(){
  const cm=$("#cm");let sx=0,sy=0,tm=null,mb=null,id=null,drag=false,done=false;
  const clr=()=>{clearTimeout(tm);tm=null};
  cm.addEventListener("touchstart",e=>{
    if(C.sel&&C.sel.size){mb=null;return}
    mb=e.target.closest(".mb");if(!mb||e.touches.length!==1){mb=null;return}
    id=mb.closest(".mr").dataset.id;sx=e.touches[0].clientX;sy=e.touches[0].clientY;drag=false;done=false;
    tm=setTimeout(()=>{if(!drag&&id){done=true;selStart(id)}},480)},{passive:true});
  cm.addEventListener("touchmove",e=>{
    if(!mb)return;const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(Math.abs(dy)>10)clr();
    if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.4){drag=true;clr();mb.style.transform=`translateX(${Math.max(-70,Math.min(70,dx))}px)`}},{passive:true});
  const end=e=>{
    clr();if(!mb)return;
    const dx=(e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientX:sx)-sx;
    mb.style.transform="";
    if(drag&&Math.abs(dx)>55&&id&&!done){try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}chtReply(id)}
    mb=null};
  cm.addEventListener("touchend",end,{passive:true});cm.addEventListener("touchcancel",end,{passive:true});
  cm.addEventListener("contextmenu",e=>{
    const b=e.target.closest(".mb");if(!b)return;e.preventDefault();
    const id=b.closest(".mr").dataset.id,touch=matchMedia("(pointer:coarse)").matches;
    if(C.sel&&C.sel.size){if(Date.now()-(C._selT||0)>700)selToggle(id);return}
    if(touch){if(Date.now()-(C._selT||0)>700)selStart(id)}else chtMenuMsg(id)});
  cm.addEventListener("click",e=>{
    if(!(C.sel&&C.sel.size))return;
    e.stopPropagation();e.preventDefault();
    const r=e.target.closest(".mr");
    const mnu=$("#cp-selmenu");if(mnu&&mnu.classList.contains("on")){mnu.classList.remove("on");return}
    if(!r||!r.dataset.id||Date.now()-(C._selT||0)<450)return;
    selToggle(r.dataset.id)},true);
  cm.addEventListener("scroll",()=>{
    updDown();if(C.sel&&C.sel.size===1)selPosRx();
    if(cm.scrollTop<50&&C.cur&&C.more[C.cur]&&!C.loading[C.cur])chtOlder()},{passive:true})}
/* ============ تخطيط الموبايل مع الكيبورد + تشغيل ============ */
function vv(){
  const rt=$("#cht"),v=window.visualViewport;if(!rt)return;
  if(v&&C.cur&&isMob()&&onChat()){rt.style.top=v.offsetTop+"px";rt.style.height=v.height+"px";rt.style.bottom="auto"}
  else{rt.style.top="";rt.style.height="";rt.style.bottom=""}}
if(window.visualViewport){visualViewport.addEventListener("resize",()=>{vv();const el=$("#cm");if(el&&C.cur)el.scrollTop=el.scrollHeight});visualViewport.addEventListener("scroll",vv)}
window.chtOnRender=function(){
  try{
    const on=onChat();document.body.classList.toggle("chat-on",on);
    if(on){if(!C.ready)boot();if(!C.live)startLive();paintList();if(C.cur)paintHeader();vv()}
    fab()
  }catch(e){console.error("chat render",e)}};
function boot(){
  if(!(session&&me&&loaded)||C.ready)return;
  C.ready=true;C.lastMe=me.id;startDb();
  loadGroups().then(()=>loadRooms()).then(()=>loadDms()).then(()=>loadMutes()).then(()=>loadBlocks()).then(()=>loadStatus()).then(()=>loadOv()).then(()=>ackSoon())}
addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(C.sel&&C.sel.size)window.chtSelExit();else if(document.getElementById("pf")&&!document.querySelector("#cht-sheet.on"))window.pfClose();else if(document.getElementById("gi")&&!document.querySelector("#cht-sheet.on"))window.giClose()});
const onReady=fn=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",fn):fn();
onReady(()=>{
  const t=$("#cht-ta");
  t.addEventListener("input",()=>{grow();typingPing();mentionCheck();if(C.cur)C.draft[C.cur]=t.value});
  t.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();chtSend()}
    if(e.key==="Escape"){if(C.edit||C.reply)chtCancelBar();$("#cp-emo").classList.remove("on");$("#cp-men").classList.remove("on")}});
  const rt=$("#cht");["touchstart","touchmove"].forEach(ev=>rt.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  bindTouch()});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden||!C.ready)return;
  loadOv().then(()=>{if(viewing(C.cur)){loadRoom(C.cur).then(()=>paintMsgs({mode:"auto"}));markReadSoon(C.cur);refreshStatus(C.cur)}});ackSoon()});
setInterval(()=>{
  const ok=!!(session&&me&&loaded);
  if(ok&&!C.ready)boot();
  if(ok&&C.lastMe&&C.lastMe!==me.id){stopAll();boot()}
  if(!ok&&C.ready){stopAll();document.body.classList.remove("chat-on")}
  fab()},1500);
setInterval(()=>{if(C.cur&&!document.hidden&&onChat()&&!isPriv(C.cur))refreshStatus(C.cur)},15000);
window.chtAgentCheck=function(){try{sb.rpc("bello_is_agent").then(r=>{window.BL_AGENT=!!(r&&r.data);try{paintMic();paintChips()}catch(e){}},()=>{})}catch(e){}};
window.__cht={C,paintList,paintMsgs,onMsgIns,onMsgUpd,onRx,rooms,allRooms};
})();

;

/* ===================== الفورمز (زي Google Forms) ===================== */
(function(){
"use strict";
const FM=window.FM={ok:false,loading:false,tried:false,err:"",list:[],counts:{},mine:[],view:"list",cur:null,tab:"q",resp:null,rtab:"sum",ri:0,saving:"",fill:null,ans:{},done:false,preview:false,deep:null,busy:false};
window.NAV_LAST=null;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>"q"+Math.random().toString(36).slice(2,9);
const isLead=p=>/leader|ليدر|قائد/i.test(String(p||""));
const TY={short:["إجابة قصيرة","✏️"],long:["فقرة","📝"],radio:["اختيار واحد","🔘"],check:["اختيارات متعددة","☑️"],select:["قائمة منسدلة","🔽"],scale:["مقياس خطي","📊"],date:["تاريخ","📅"],time:["وقت","🕐"],number:["رقم","🔢"],header:["عنوان / نص","🔠"]};
const HASOPT=t=>t==="radio"||t==="check"||t==="select";
/* تعبئة تلقائية من بروفايل العضو: الاسم / اللجنة / الإيميل / الموبايل (الموبايل بيتحفظ لما العضو يسجّل أول مرة) */
const AUTO={name:["الاسم"],committee:["اللجنة"],email:["الإيميل"],phone:["رقم الموبايل"]};
function autoKey(q){
  if(!q||q.type==="header")return null;
  if(q.auto)return q.auto==="none"?null:(AUTO[q.auto]?q.auto:null);
  if(!["short","number","select","radio"].includes(q.type))return null;
  const t=String(q.title||"").trim();
  if(/^(الاسم|اسمك|اسم العضو)|^(full\s*)?name\b/i.test(t))return"name";
  if(/^(اللجنة|اللجنه|لجنتك)|لجنتك|committee/i.test(t))return"committee";
  if(/موبايل|تليفون|هاتف|واتس|whats|phone|mobile|رقم(ك| التواصل)/i.test(t))return"phone";
  if(/ايميل|إيميل|بريد|e-?mail/i.test(t))return"email";
  return null}
function autoVal(q,k){
  const v=k==="name"?me.name:k==="committee"?me.committee:k==="email"?me.email:k==="phone"?FM.phone:"";
  if(!v)return null;
  if(q.type==="short")return String(v);
  if(q.type==="number")return k==="phone"?String(v).replace(/\D/g,""):null;
  if(HASOPT(q.type)){
    if(k!=="committee")return null;
    const w=String(v).toLowerCase(),o=(q.options||[]);
    return o.find(x=>String(x).trim().toLowerCase()===w)||o.find(x=>String(x).toLowerCase().includes(w))||null}
  return null}
function fmAutofill(f){
  for(const q of f.questions||[]){
    const k=autoKey(q);if(!k)continue;
    if(FM.ans[q.id]!=null&&FM.ans[q.id]!=="")continue;
    const v=autoVal(q,k);if(v!=null)FM.ans[q.id]=v}}
async function loadPhone(){
  try{const x=await sb.from("member_contacts").select("phone").eq("member_id",me.id).maybeSingle();FM.phone=(x.data&&x.data.phone)||""}
  catch(e){FM.phone=""}}
const COLORS=["#5b7cff","#8b5cf6","#ec4899","#ef4444","#f59e0b","#10b981","#06b6d4","#64748b"];
const memBy=id=>(D.members||[]).find(x=>x.id===id);
const err=e=>/relation|schema cache|function|does not exist/i.test((e&&e.message)||"")?"شغّل ملف forms.sql الأول":((e&&e.message)||"حصل خطأ");

window.canForms=()=>!!(me&&(me.is_admin||(D.board||[]).some(b=>b.member_id===me.id&&(isHeadPos(b.position)||isLead(b.position))&&([...evCom(b),...bCom(b)].includes("HR")))));
window.formsAllowed=()=>canForms()||FM.mine.length>0||FM.view==="fill";
window.formsTabs=()=>{
  if(!me)return[];
  if(canForms())return[["forms","📝 الفورمز"]];
  const n=FM.mine.filter(f=>!f.answered).length;
  return FM.mine.length?[["forms","📝 الفورمز"+(n?` (${n})`:"")]]:[]};

/* ---------- تحميل ---------- */
async function loadForms(){
  if(FM.loading)return;FM.loading=true;
  try{
    if(canForms()){
      const x=await sb.from("forms").select("*").order("created_at",{ascending:false});
      if(x.error)throw x.error;FM.list=x.data||[];
      const c=await sb.from("form_responses").select("form_id");FM.counts={};
      (c.data||[]).forEach(r=>{FM.counts[r.form_id]=(FM.counts[r.form_id]||0)+1})}
    const m=await sb.rpc("forms_for_me");
    if(m.error&&!canForms())throw m.error;
    FM.mine=m.data||[];FM.err=""
  }catch(e){FM.err=err(e)}
  FM.ok=true;FM.loading=false;render()}
window.fmReload=()=>{FM.ok=false;FM.tried=true;loadForms()};
window.fmOnRender=function(){
  window.NAV_LAST=NAV||window.NAV_LAST;
  if(session&&me&&loaded&&!FM.tried){FM.tried=true;loadForms()}
  if(FM.deep&&window.NAV_LAST&&FM.ok){const id=FM.deep;FM.deep=null;S.tab="forms";fmOpenById(id)}};
try{const q=new URLSearchParams(location.search).get("form");if(q){FM.deep=q;history.replaceState(history.state,"",location.pathname+location.hash)}}catch(e){}

/* ---------- العرض الرئيسي ---------- */
window.formsView=function(){
  if(FM.err)return`<div class="card"><b>📝 الفورمز</b><p class="mu">${E(FM.err)}</p><button class="g" onclick="fmReload()">إعادة المحاولة</button></div>`;
  if(!FM.ok)return`<div class="card"><b>📝 الفورمز</b></div>`+skel(3);
  if(FM.view==="edit"&&FM.cur)return editView();
  if(FM.view==="fill")return fillView();
  return listView()};

function chip(t,c){return`<span class="fm-chip" style="--c:${c}">${t}</span>`}
function listView(){
  const mgr=canForms();let h="";
  if(mgr){
    h+=`<div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:17px">📝 الفورمز</b><button onclick="fmNew()">＋ فورم جديد</button></div><p class="mu" style="margin:6px 0 0">اعمل فورمز تسجيل للأعضاء (نزول، فعالية، استبيان…) وتابع الردود. ${me.is_admin?"":"متاحة للأدمن وهيد/ليدرز الـ HR بس."}</p></div>`;
    h+=`<div class="fm-tpls">${[["blank","➕","فورم فاضي"],["trip","🚌","تسجيل نزول"],["event","🎟","تسجيل فعالية"],["poll","📊","استبيان رأي"]].map(t=>`<button class="fm-tpl" onclick="fmNew('${t[0]}')"><i>${t[1]}</i><span>${t[2]}</span></button>`).join("")}</div>`;
    h+=FM.list.length?FM.list.map(f=>{
      const s=f.settings||{},open=s.open!==false&&!(s.deadline&&new Date(s.deadline)<new Date()),n=FM.counts[f.id]||0;
      return`<div class="card fm-li" onclick="fmEdit('${f.id}')"><div class="fm-sw" style="background:${s.color||COLORS[0]}"></div><div class="fm-lb"><b>${E(f.title)}</b><small>${me.is_admin?`${n} رد${s.limit?` من ${s.limit}`:""} · `:""}${new Date(f.created_at).toLocaleDateString(LOC)}</small><div>${open?chip("مفتوح","#10b981"):chip("مقفول","#ef4444")}</div></div><div class="fm-la" onclick="event.stopPropagation()"><button class="g" title="نسخ اللينك" onclick="fmCopyLink('${f.id}')">🔗</button><button class="g" title="الردود" onclick="fmEdit('${f.id}','r')">📊</button><button class="g" title="نسخة" onclick="fmDup('${f.id}')">⧉</button><button class="g" title="حذف" onclick="fmDel('${f.id}')">🗑</button></div></div>`}).join(""):emptyCard("📝","لسه مفيش فورمز","ابدأ بقالب جاهز من فوق أو فورم فاضي")}
  const mine=FM.mine.filter(f=>!mgr||true);
  if(mine.length){
    h+=`<div class="card"><b>📥 فورمز متاحة ليك</b></div>`+mine.map(f=>`<div class="card fm-li" onclick="fmOpenById('${f.id}')"><div class="fm-sw" style="background:${(f.settings&&f.settings.color)||COLORS[0]}"></div><div class="fm-lb"><b>${E(f.title)}</b><small>${me.is_admin?(f.settings&&f.settings.limit?`المتبقي ${Math.max(0,f.settings.limit-(f.total||0))} من ${f.settings.limit}`:`${f.total||0} رد`):""}</small><div>${f.answered?chip("✓ اتسجّل ردك","#10b981"):f.is_full?chip("العدد اكتمل","#ef4444"):chip("لسه ما رديتش","#f59e0b")}</div></div><span class="mu">‹</span></div>`).join("")}
  else if(!mgr)h+=emptyCard("📝","مفيش فورمز متاحة دلوقتي","");
  return h}

/* ---------- قوالب ---------- */
function tpl(k){
  const q=(type,title,extra)=>Object.assign({id:uid(),type,title,help:"",required:false,options:[]},extra||{});
  if(k==="trip")return{title:"تسجيل نزول",description:"سجّل بياناتك للنزول. الأماكن محدودة.",questions:[
    q("short","الاسم",{required:true,auto:"name"}),q("short","اللجنة",{auto:"committee"}),q("short","رقم الموبايل للتواصل",{required:true,auto:"phone"}),
    q("radio","هتحضر النزول؟",{required:true,options:["أيوه هحضر","لأ مش هقدر"]}),
    q("radio","وسيلة المواصلات",{required:true,options:["هركب مع الفريق","بوصل لوحدي"]}),
    q("long","ملاحظات (حساسية، طلبات خاصة…)")],settings:{limit:null}};
  if(k==="event")return{title:"تسجيل فعالية",description:"",questions:[
    q("short","الاسم",{required:true,auto:"name"}),q("short","اللجنة",{auto:"committee"}),q("short","رقم الموبايل",{auto:"phone"}),
    q("radio","هتحضر؟",{required:true,options:["أكيد","ممكن","مش هقدر"]}),
    q("number","هتجيب معاك كام ضيف؟"),
    q("long","أي ملاحظات؟")],settings:{}};
  if(k==="poll")return{title:"استبيان رأي",description:"رأيك يهمنا.",questions:[
    q("scale","تقييمك العام",{required:true,min:1,max:5,minLabel:"سيء",maxLabel:"ممتاز"}),
    q("check","إيه اللي عجبك؟",{options:["التنظيم","المحتوى","الأجواء"]}),
    q("long","اقتراحاتك")],settings:{}};
  return{title:"فورم بدون عنوان",description:"",questions:[q("short","سؤال بدون عنوان",{})],settings:{}}}
window.fmNew=async function(k){
  if(FM.busy)return;FM.busy=true;
  const t=tpl(k||"blank");t.settings=Object.assign({open:true,once:true,editable:false,color:COLORS[0],committees:[],done_msg:"تم تسجيل ردك ✅ شكراً ليك."},t.settings);
  const x=await sb.from("forms").insert({title:t.title,description:t.description,questions:t.questions,settings:t.settings,created_by:me.id}).select().single();
  FM.busy=false;
  if(x.error){toast(err(x.error),"bad");return}
  FM.list.unshift(x.data);FM.cur=x.data;FM.view="edit";FM.tab="q";render()};
window.fmEdit=function(id,tab){
  const f=FM.list.find(x=>x.id===id);if(!f)return;
  FM.cur=JSON.parse(JSON.stringify(f));FM.view="edit";FM.tab=tab||"q";FM.resp=null;FM.ri=0;render();
  if(tab==="r")fmLoadResp()};
window.fmBack=async function(){
  if(FM.view==="edit")await fmSave();
  FM.view="list";FM.cur=null;FM.fill=null;FM.done=false;FM.preview=false;FM.ans={};
  if(FM.ok)loadForms();else render()};
window.fmDup=async function(id){const x=await sb.rpc("form_duplicate",{p_id:id});if(x.error){toast(err(x.error),"bad");return}toast("اتعمل نسخة (مقفولة) ✓","ok");fmReload()};
window.fmDel=async function(id){
  const f=FM.list.find(x=>x.id===id);if(!f)return;
  if(!confirm(`تمسح الفورم "${f.title}" وكل ردوده نهائياً؟`))return;
  const x=await sb.from("forms").delete().eq("id",id);if(x.error){toast(err(x.error),"bad");return}
  FM.list=FM.list.filter(y=>y.id!==id);toast("اتمسح الفورم","ok");render()};
const linkOf=id=>location.origin+location.pathname+"?form="+id;
window.fmCopyLink=async function(id){
  const l=linkOf(id||FM.cur.id);
  try{await navigator.clipboard.writeText(l);toast("اتنسخ اللينك 🔗","ok")}catch(e){prompt("انسخ اللينك:",l)}};
window.fmShare=function(){const f=FM.cur;if(navigator.share)navigator.share({title:f.title,url:linkOf(f.id)}).catch(()=>{});else fmCopyLink()};

/* ---------- حفظ تلقائي ---------- */
let _t=null;
function dirty(){FM.saving="جاري الحفظ…";const el=document.getElementById("fm-st");if(el)el.textContent=FM.saving;clearTimeout(_t);_t=setTimeout(fmSave,800)}
async function fmSave(){
  clearTimeout(_t);const f=FM.cur;if(!f)return;
  const x=await sb.from("forms").update({title:f.title,description:f.description,questions:f.questions,settings:f.settings,updated_at:new Date().toISOString()}).eq("id",f.id);
  FM.saving=x.error?"⚠ "+err(x.error):"اتحفظ ✓";
  const el=document.getElementById("fm-st");if(el)el.textContent=FM.saving;
  const i=FM.list.findIndex(y=>y.id===f.id);if(i>=0&&!x.error)FM.list[i]=JSON.parse(JSON.stringify(f))}
window.fmSave=fmSave;
window.fmField=(k,v)=>{FM.cur[k]=v;dirty()};
window.fmSet=(k,v)=>{FM.cur.settings=FM.cur.settings||{};FM.cur.settings[k]=v;dirty()};
window.fmSetR=(k,v)=>{fmSet(k,v);render()};
window.fmQ=(i,k,v)=>{FM.cur.questions[i][k]=v;dirty()};
window.fmType=(i,t)=>{
  const q=FM.cur.questions[i];q.type=t;
  if(HASOPT(t)&&!(q.options||[]).length)q.options=["خيار 1"];
  if(t==="scale"){q.min=q.min??1;q.max=q.max??5}
  dirty();render()};
window.fmOpt=(i,j,v)=>{FM.cur.questions[i].options[j]=v;dirty()};
window.fmOptAdd=i=>{const o=FM.cur.questions[i].options=FM.cur.questions[i].options||[];o.push("خيار "+(o.length+1));dirty();render()};
window.fmOptDel=(i,j)=>{const o=FM.cur.questions[i].options;if(o.length<=1)return;o.splice(j,1);dirty();render()};
window.fmAddQ=(h)=>{FM.cur.questions.push({id:uid(),type:h?"header":"short",title:h?"عنوان قسم":"سؤال بدون عنوان",help:"",required:false,options:[]});dirty();render();setTimeout(()=>{const c=document.querySelectorAll(".fm-q");const l=c[c.length-1];if(l)l.scrollIntoView({behavior:"smooth",block:"center"})},60)};
window.fmDupQ=i=>{const c=JSON.parse(JSON.stringify(FM.cur.questions[i]));c.id=uid();FM.cur.questions.splice(i+1,0,c);dirty();render()};
window.fmDelQ=i=>{if(FM.cur.questions.length<=1){toast("لازم يفضل سؤال واحد على الأقل","bad");return}FM.cur.questions.splice(i,1);dirty();render()};
window.fmMove=(i,d)=>{const a=FM.cur.questions,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];dirty();render()};
window.fmCom=c=>{const s=FM.cur.settings=FM.cur.settings||{},a=s.committees||[],i=a.indexOf(c);if(i>=0)a.splice(i,1);else a.push(c);s.committees=a;dirty();render()};

/* ---------- المحرر ---------- */
function editView(){
  const f=FM.cur,s=f.settings||{},n=FM.counts[f.id]||0,col=s.color||COLORS[0];
  let h=`<div class="fm-bar"><button class="g" onclick="fmBack()">→ رجوع</button><span class="mu" id="fm-st" style="flex:1;text-align:center;font-size:12px">${E(FM.saving)}</span><button class="g" onclick="fmPreview()">👁 معاينة</button><button onclick="fmShare()">🔗 مشاركة</button></div>`;
  h+=`<div class="fm-tabs">${[["q","الأسئلة"],["r","الردود"+(n&&me.is_admin?` (${n})`:"")],["s","الإعدادات"]].map(t=>`<button class="${FM.tab===t[0]?"on":""}" onclick="fmTab('${t[0]}')">${t[1]}</button>`).join("")}</div>`;
  if(FM.tab==="q"){
    h+=`<div class="fm-card fm-head" style="border-top-color:${col}"><input class="fm-t1" value="${E(f.title)}" placeholder="عنوان الفورم" oninput="fmField('title',this.value)"><textarea class="fm-d1" rows="2" placeholder="وصف الفورم (اختياري)" oninput="fmField('description',this.value)">${E(f.description)}</textarea></div>`;
    h+=f.questions.map((q,i)=>qCard(q,i)).join("");
    h+=`<div class="fm-add"><button onclick="fmAddQ()">＋ إضافة سؤال</button><button class="g" onclick="fmAddQ(1)">Tт عنوان</button></div>`}
  else if(FM.tab==="r")h+=respView();
  else h+=settingsView();
  return h}
window.fmTab=t=>{FM.tab=t;render();if(t==="r")fmLoadResp()};
function qCard(q,i){
  const t=q.type;
  let body="";
  if(t==="header")body=`<textarea class="fm-d1" rows="2" placeholder="نص توضيحي (اختياري)" oninput="fmQ(${i},'help',this.value)">${E(q.help||"")}</textarea>`;
  else{
    body=`<input class="fm-hl" value="${E(q.help||"")}" placeholder="وصف السؤال (اختياري)" oninput="fmQ(${i},'help',this.value)">`;
    if(HASOPT(t))body+=(q.options||[]).map((o,j)=>`<div class="fm-op"><span class="fm-ic">${t==="radio"?"○":t==="check"?"□":(j+1)+"."}</span><input value="${E(o)}" oninput="fmOpt(${i},${j},this.value)"><button class="g" onclick="fmOptDel(${i},${j})" title="حذف">✕</button></div>`).join("")+`<div class="fm-op add" onclick="fmOptAdd(${i})"><span class="fm-ic">＋</span><span class="mu">إضافة خيار</span></div>`;
    else if(t==="scale"){const mn=q.min??1,mx=q.max??5;body+=`<div class="fm-sc"><span>من</span><select onchange="fmQ(${i},'min',+this.value);render()">${[0,1].map(v=>`<option ${mn===v?"selected":""}>${v}</option>`).join("")}</select><span>إلى</span><select onchange="fmQ(${i},'max',+this.value);render()">${[2,3,4,5,6,7,8,9,10].map(v=>`<option ${mx===v?"selected":""}>${v}</option>`).join("")}</select></div><input class="fm-hl" value="${E(q.minLabel||"")}" placeholder="تسمية أقل قيمة (اختياري)" oninput="fmQ(${i},'minLabel',this.value)"><input class="fm-hl" value="${E(q.maxLabel||"")}" placeholder="تسمية أعلى قيمة (اختياري)" oninput="fmQ(${i},'maxLabel',this.value)">`}
    else body+=`<div class="fm-ph">${t==="long"?"إجابة طويلة":t==="date"?"يوم / شهر / سنة":t==="time"?"ساعة : دقيقة":t==="number"?"رقم":"إجابة قصيرة"}</div>`}
  const autoSel=["short","number","radio","select"].includes(t)?`<label class="fm-hl" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mu">⚡ تعبئة تلقائية من بيانات العضو</span><select onchange="fmQ(${i},'auto',this.value);render()"><option value="">${autoKey(q)&&!q.auto?"تلقائي ("+AUTO[autoKey(q)][0]+")":"بدون"}</option><option value="none" ${q.auto==="none"?"selected":""}>ماتتملاش</option>${Object.keys(AUTO).map(k=>`<option value="${k}" ${q.auto===k?"selected":""}>${AUTO[k][0]}</option>`).join("")}</select></label>`:"";
  return`<div class="fm-card fm-q"><div class="fm-qr"><input class="fm-qt" value="${E(q.title)}" placeholder="${t==="header"?"العنوان":"السؤال"}" oninput="fmQ(${i},'title',this.value)"><select class="fm-ty" onchange="fmType(${i},this.value)">${Object.keys(TY).map(k=>`<option value="${k}" ${k===t?"selected":""}>${TY[k][1]} ${TY[k][0]}</option>`).join("")}</select></div>${body}${autoSel}<div class="fm-qf"><button class="g" title="أعلى" onclick="fmMove(${i},-1)">↑</button><button class="g" title="أسفل" onclick="fmMove(${i},1)">↓</button><button class="g" title="نسخ" onclick="fmDupQ(${i})">⧉</button><button class="g" title="حذف" onclick="fmDelQ(${i})">🗑</button>${t==="header"?"":`<label class="fm-req"><span>إجباري</span><span class="gsw ${q.required?"on":""}" onclick="fmQ(${i},'required',${!q.required});render()"></span></label>`}</div></div>`}
function settingsView(){
  const s=FM.cur.settings||{},sw=(k,l,sub)=>`<div class="gi-r" onclick="fmSetR('${k}',${!(k==="open"?s.open!==false:!!s[k])})"><span>${l}${sub?`<small class="mu" style="display:block">${sub}</small>`:""}</span><span class="gsw ${(k==="open"?s.open!==false:!!s[k])?"on":""}"></span></div>`;
  const dl=s.deadline?new Date(new Date(s.deadline).getTime()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16):"";
  return`<div class="fm-card">${sw("open","قبول الردود","اقفلها لما التسجيل يخلص")}${sw("editable","السماح بتعديل الرد بعد الإرسال","")}</div>
  <div class="fm-card"><b>⏰ آخر موعد للتسجيل</b><input type="datetime-local" class="fm-in" value="${dl}" onchange="fmSet('deadline',this.value?new Date(this.value).toISOString():'')"><small class="mu">فاضي = من غير موعد</small></div>
  <div class="fm-card"><b>🎟 عدد الأماكن</b><input type="number" min="1" class="fm-in" value="${s.limit||""}" placeholder="من غير حد" oninput="fmSet('limit',this.value?+this.value:null)"><small class="mu">لما العدد يكمل التسجيل بيقفل لوحده</small></div>
  <div class="fm-card"><b>👥 متاح للجان</b><div class="fm-chips">${COM4.map(c=>`<button class="fm-cc ${(s.committees||[]).includes(c)?"on":""}" onclick="fmCom('${c}')">${c}</button>`).join("")}</div><small class="mu">${(s.committees||[]).length?"متاح للجان المختارة بس":"متاح لكل الأعضاء"}</small></div>
  <div class="fm-card"><b>💬 رسالة بعد الإرسال</b><textarea class="fm-d1" rows="2" oninput="fmSet('done_msg',this.value)">${E(s.done_msg||"")}</textarea></div>
  <div class="fm-card"><b>🎨 لون الفورم</b><div class="fm-chips">${COLORS.map(c=>`<button class="fm-col ${s.color===c?"on":""}" style="background:${c}" onclick="fmSetR('color','${c}')"></button>`).join("")}</div></div>
  <div class="fm-card"><b>🔗 اللينك</b><div class="fm-lnk">${E(linkOf(FM.cur.id))}</div><div class="row" style="gap:8px;margin-top:8px"><button class="g" onclick="fmCopyLink()">نسخ</button><button class="g" onclick="fmShare()">مشاركة</button></div><small class="mu">العضو لازم يكون مسجّل دخول عشان يملّا.</small></div>`}

/* ---------- الملء / المعاينة ---------- */
window.fmPreview=async function(){await fmSave();FM.fill=JSON.parse(JSON.stringify(FM.cur));FM.fill.answered=false;FM.fill.total=FM.counts[FM.cur.id]||0;FM.ans={};if(FM.phone===undefined)await loadPhone();fmAutofill(FM.fill);FM.done=false;FM.preview=true;FM.view="fill";render()};
window.fmOpenById=async function(id){
  let f=FM.mine.find(x=>x.id===id);
  if(!f){const x=await sb.rpc("form_get",{p_id:id});f=(x.data||[])[0];
    if(!f){FM.fill={missing:true};FM.view="fill";render();return}}
  FM.fill=JSON.parse(JSON.stringify(f));FM.ans=f.my_answers?JSON.parse(JSON.stringify(f.my_answers)):{};
  if(FM.phone===undefined)await loadPhone();
  if(!f.answered)fmAutofill(FM.fill);
  FM.done=false;FM.preview=false;FM.view="fill";FM.cur=null;S.tab="forms";render()};
function qLine(q){return`<div class="fm-ttl">${E(q.title)}${q.required?'<b style="color:#ef4444"> *</b>':""}</div>${q.help?`<small class="mu">${E(q.help)}</small>`:""}`}
function fillView(){
  const f=FM.fill;
  if(f&&f.missing)return`<div class="fm-bar"><button class="g" onclick="fmBack()">→ رجوع</button></div>`+emptyCard("🔒","الفورم مش متاح","ممكن يكون اتقفل أو مش متاح للجنتك أو اللينك غلط","","");
  const s=f.settings||{},col=s.color||COLORS[0],isOpen=s.open!==false&&!(s.deadline&&new Date(s.deadline)<new Date()),full=(f.is_full!=null?f.is_full:(s.limit&&(f.total||0)>=s.limit))&&!f.answered;
  let h=`<div class="fm-bar"><button class="g" onclick="fmBack()">→ رجوع</button>${FM.preview?`<span class="fm-chip" style="--c:#f59e0b">وضع المعاينة</span>`:""}</div>`;
  h+=`<div class="fm-card fm-head" style="border-top-color:${col}"><div class="fm-t1 ro">${E(f.title)}</div>${f.description?`<div class="fm-desc">${E(f.description)}</div>`:""}<div class="fm-meta">${E(me.name||"")}${s.limit&&me.is_admin?` · المتبقي ${Math.max(0,s.limit-(f.total||0))} من ${s.limit}`:""}${s.deadline?` · آخر موعد ${new Date(s.deadline).toLocaleString(LOC,{dateStyle:"medium",timeStyle:"short"})}`:""}</div></div>`;
  if(FM.done)return h+`<div class="fm-card" style="text-align:center;padding:26px"><div style="font-size:40px">✅</div><b>${E(s.done_msg||"تم تسجيل ردك ✅")}</b>${s.editable?`<div style="margin-top:12px"><button class="g" onclick="FM.done=false;render()">تعديل ردي</button></div>`:""}</div>`;
  if(!isOpen&&!FM.preview)return h+emptyCard("🔒","التسجيل مقفول","الفورم ده مابيقبلش ردود دلوقتي","","");
  if(full&&!FM.preview)return h+emptyCard("🎟","العدد اكتمل","للأسف الأماكن خلصت","","");
  if(f.answered&&!s.editable&&!FM.preview)return h+`<div class="fm-card" style="text-align:center;padding:22px"><div style="font-size:34px">✅</div><b>اتسجّل ردك قبل كده</b></div>`;
  h+=(f.questions||[]).map(q=>{
    if(q.type==="header")return`<div class="fm-card"><div class="fm-ttl" style="font-size:18px">${E(q.title)}</div>${q.help?`<div class="fm-desc">${E(q.help)}</div>`:""}</div>`;
    const v=FM.ans[q.id],t=q.type;let inp="";
    if(t==="short")inp=`<input class="fm-in" value="${E(v||"")}" oninput="fmAns('${q.id}',this.value)">`;
    else if(t==="long")inp=`<textarea class="fm-in" rows="3" oninput="fmAns('${q.id}',this.value)">${E(v||"")}</textarea>`;
    else if(t==="number")inp=`<input class="fm-in" type="number" value="${E(v==null?"":v)}" oninput="fmAns('${q.id}',this.value)">`;
    else if(t==="date")inp=`<input class="fm-in" type="date" value="${E(v||"")}" onchange="fmAns('${q.id}',this.value)">`;
    else if(t==="time")inp=`<input class="fm-in" type="time" value="${E(v||"")}" onchange="fmAns('${q.id}',this.value)">`;
    else if(t==="select")inp=`<select class="fm-in" onchange="fmAns('${q.id}',this.value)"><option value="">اختر…</option>${(q.options||[]).map(o=>`<option ${v===o?"selected":""}>${E(o)}</option>`).join("")}</select>`;
    else if(t==="radio")inp=(q.options||[]).map((o,j)=>`<label class="fm-ch"><input type="radio" name="r-${q.id}" ${v===o?"checked":""} onchange="fmAns('${q.id}',this.parentNode.querySelector('span').textContent)"><span>${E(o)}</span></label>`).join("");
    else if(t==="check")inp=(q.options||[]).map(o=>`<label class="fm-ch"><input type="checkbox" ${Array.isArray(v)&&v.includes(o)?"checked":""} onchange="fmCheck('${q.id}',this.parentNode.querySelector('span').textContent,this.checked)"><span>${E(o)}</span></label>`).join("");
    else if(t==="scale"){const mn=q.min??1,mx=q.max??5;inp=`<div class="fm-scale"><small>${E(q.minLabel||"")}</small><div>${Array.from({length:mx-mn+1},(_,k)=>mn+k).map(n=>`<label><span>${n}</span><input type="radio" name="r-${q.id}" ${v===n?"checked":""} onchange="fmAns('${q.id}',${n})"></label>`).join("")}</div><small>${E(q.maxLabel||"")}</small></div>`}
    return`<div class="fm-card" id="fq-${q.id}">${qLine(q)}<div class="fm-in-w">${inp}</div></div>`}).join("");
  h+=`<div class="fm-add"><button ${FM.busy?"disabled":""} onclick="fmSubmit()">${f.answered?"حفظ التعديل":"إرسال"}</button><button class="g" onclick="FM.ans={};render()">مسح الإجابات</button>${f.answered&&!FM.preview?`<button class="g" onclick="fmWithdraw()">سحب ردي</button>`:""}</div>`;
  return h}
window.fmAns=(id,v)=>{FM.ans[id]=v};
window.fmCheck=(id,o,on)=>{const a=Array.isArray(FM.ans[id])?FM.ans[id]:[];const i=a.indexOf(o);if(on&&i<0)a.push(o);if(!on&&i>=0)a.splice(i,1);FM.ans[id]=a};
window.fmSubmit=async function(){
  const f=FM.fill;if(FM.preview){toast("ده وضع المعاينة — مابيتسجلش","bad");return}
  for(const q of f.questions||[]){
    if(q.type==="header"||!q.required)continue;
    const v=FM.ans[q.id];
    if(v==null||v===""||(Array.isArray(v)&&!v.length)){toast(`السؤال "${q.title}" إجباري`,"bad");const el=document.getElementById("fq-"+q.id);if(el){el.classList.add("fm-miss");el.scrollIntoView({block:"center",behavior:"smooth"})}return}}
  FM.busy=true;render();
  const x=await sb.rpc("form_submit",{p_form:f.id,p_answers:FM.ans});
  FM.busy=false;
  if(x.error){toast(err(x.error),"bad");render();return}
  const was=f.answered;FM.done=true;f.answered=true;f.total=(f.total||0)+(was?0:1);
  {const pq=(f.questions||[]).find(q=>autoKey(q)==="phone"),pv=pq&&FM.ans[pq.id];                       // افتكر رقم الموبايل للفورمز الجاية
   if(pv&&String(pv).replace(/\D/g,"").length>=8&&String(pv)!==FM.phone){FM.phone=String(pv);sb.from("member_contacts").upsert({member_id:me.id,phone:String(pv)}).then(()=>{},()=>{})}}
  const i=FM.mine.findIndex(y=>y.id===f.id);if(i>=0){FM.mine[i].answered=true;FM.mine[i].my_answers=FM.ans}
  render();window.scrollTo(0,0)};
window.fmWithdraw=async function(){
  if(!confirm("تسحب ردك؟"))return;
  const x=await sb.rpc("form_withdraw",{p_form:FM.fill.id});if(x.error){toast(err(x.error),"bad");return}
  FM.fill.answered=false;FM.ans={};const i=FM.mine.findIndex(y=>y.id===FM.fill.id);if(i>=0)FM.mine[i].answered=false;toast("اتسحب ردك","ok");render()};

/* ---------- الردود ---------- */
async function fmLoadResp(){
  const f=FM.cur;if(!f)return;FM.resp=null;
  const x=await sb.from("form_responses").select("*").eq("form_id",f.id).order("created_at",{ascending:true});
  if(x.error){FM.resp=[];toast(err(x.error),"bad");render();return}
  FM.resp=x.data||[];FM.counts[f.id]=FM.resp.length;render()}
function valTxt(q,v){if(v==null||v==="")return"—";return Array.isArray(v)?v.join(" | "):String(v)}
function respView(){
  const f=FM.cur,R=FM.resp;
  if(R===null)return skel(2);
  const qs=(f.questions||[]).filter(q=>q.type!=="header");
  let h=`<div class="fm-card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><b style="font-size:18px">${me.is_admin?`${R.length} رد${f.settings&&f.settings.limit?` / ${f.settings.limit}`:""}`:"الردود"}</b><div class="row" style="gap:6px"><button class="g" onclick="fmLoadResp()">↻</button><button onclick="fmCsv()">⬇ CSV</button></div></div>
  <div class="fm-tabs sm">${[["sum","ملخص"],["ind","فردي"],["tbl","جدول"]].map(t=>`<button class="${FM.rtab===t[0]?"on":""}" onclick="FM.rtab='${t[0]}';render()">${t[1]}</button>`).join("")}</div></div>`;
  if(!R.length)return h+emptyCard("📭","لسه مفيش ردود","ابعت اللينك للأعضاء","","");
  if(FM.rtab==="sum")h+=qs.map(q=>{
    const vs=R.map(r=>r.answers&&r.answers[q.id]).filter(v=>v!=null&&v!==""&&!(Array.isArray(v)&&!v.length));
    let b="";
    if(HASOPT(q.type)||q.type==="scale"){
      const opts=q.type==="scale"?Array.from({length:(q.max??5)-(q.min??1)+1},(_,k)=>(q.min??1)+k):(q.options||[]),cnt={};
      opts.forEach(o=>cnt[o]=0);vs.forEach(v=>(Array.isArray(v)?v:[v]).forEach(x=>{cnt[x]=(cnt[x]||0)+1}));
      const tot=Math.max(1,vs.length);
      b=Object.keys(cnt).map(o=>`<div class="fm-bs"><span>${E(o)}</span><div><i style="width:${Math.round(cnt[o]/tot*100)}%"></i></div><b>${cnt[o]}</b></div>`).join("");
      if(q.type==="scale"&&vs.length)b+=`<small class="mu">المتوسط ${(vs.reduce((a,v)=>a+(+v||0),0)/vs.length).toFixed(2)}</small>`}
    else b=`<div class="fm-tx">${vs.slice(-30).reverse().map(v=>`<div>${E(valTxt(q,v))}</div>`).join("")||'<small class="mu">—</small>'}</div>`;
    return`<div class="fm-card"><b>${E(q.title)}</b><small class="mu" style="display:block;margin-bottom:6px">${vs.length} إجابة</small>${b}</div>`}).join("");
  else if(FM.rtab==="ind"){
    const i=Math.min(FM.ri,R.length-1),r=R[i],m=memBy(r.member_id)||{};
    h+=`<div class="fm-card"><div class="row" style="justify-content:space-between"><button class="g" onclick="FM.ri=Math.max(0,${i}-1);render()">›</button><b>${i+1} من ${R.length}</b><button class="g" onclick="FM.ri=Math.min(${R.length-1},${i}+1);render()">‹</button></div><div style="margin:10px 0"><b>${E(m.name||"عضو محذوف")}</b> <small class="mu">${E(m.committee||"")} · ${new Date(r.created_at).toLocaleString(LOC)}</small></div>${qs.map(q=>`<div class="fm-ia"><small class="mu">${E(q.title)}</small><div>${E(valTxt(q,r.answers&&r.answers[q.id]))}</div></div>`).join("")}<button class="g bad" style="margin-top:10px" onclick="fmDelResp('${r.id}')">🗑 حذف الرد</button></div>`}
  else h+=`<div class="card" style="padding:0;overflow:auto"><table class="fm-tb"><thead><tr><th>العضو</th><th>اللجنة</th>${qs.map(q=>`<th>${E(q.title)}</th>`).join("")}<th></th></tr></thead><tbody>${R.map(r=>{const m=memBy(r.member_id)||{};return`<tr><td>${E(m.name||"—")}</td><td>${E(m.committee||"")}</td>${qs.map(q=>`<td>${E(valTxt(q,r.answers&&r.answers[q.id]))}</td>`).join("")}<td><button class="g" onclick="fmDelResp('${r.id}')">🗑</button></td></tr>`}).join("")}</tbody></table></div>`;
  return h}
window.fmDelResp=async function(id){
  if(!confirm("تمسح الرد ده؟"))return;
  const x=await sb.from("form_responses").delete().eq("id",id);if(x.error){toast(err(x.error),"bad");return}
  FM.resp=FM.resp.filter(r=>r.id!==id);FM.counts[FM.cur.id]=FM.resp.length;render()};
window.fmCsv=function(){
  const f=FM.cur,R=FM.resp||[],qs=(f.questions||[]).filter(q=>q.type!=="header");
  const cell=v=>`"${String(v==null?"":Array.isArray(v)?v.join(" | "):v).replace(/"/g,'""')}"`;
  const rows=[["التاريخ","العضو","اللجنة",...qs.map(q=>q.title)]].concat(R.map(r=>{const m=memBy(r.member_id)||{};return[new Date(r.created_at).toLocaleString(LOC),m.name||"",m.committee||"",...qs.map(q=>r.answers&&r.answers[q.id])]}));
  const blob=new Blob(["\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=("ردود "+f.title).replace(/[\\/:*?"<>|]+/g,"-")+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
})();


;

/* ===================== حماية صور الشات ===================== */
(function(){
"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const find=id=>(typeof D!=="undefined"&&D.members||[]).find(x=>x.id===id);
function pOpen(url,name){
  const old=document.getElementById("plb");if(old)old.remove();
  const d=document.createElement("div");d.id="plb";d.className="plb prot";
  const who=((typeof me!=="undefined"&&me&&me.name)||"")+" • "+new Date().toLocaleString(LOC);
  const svg="<svg xmlns='http://www.w3.org/2000/svg' width='320' height='190'><text x='14' y='115' transform='rotate(-24 160 95)' font-family='sans-serif' font-size='15' fill='white' fill-opacity='0.22'>"+E(who)+"</text></svg>";
  const th=(typeof thumb==="function")?thumb(url):url;
  d.innerHTML='<div class="plb-h"><button onclick="chtPhotoClose()" aria-label="إغلاق">✕</button><b>'+E(name||"")+'</b></div><div class="plb-img" style="background-image:url(\''+E(th)+'\')"></div><div class="plb-wm" style="background-image:url(&quot;data:image/svg+xml;utf8,'+encodeURIComponent(svg)+'&quot;)"></div><div class="plb-note">🔒 الصورة محمية — اسمك ووقت المشاهدة ظاهرين عليها</div>';
  d.addEventListener("click",e=>{if(!e.target.closest("button"))window.chtPhotoClose&&chtPhotoClose()});
  document.body.appendChild(d);
  const f=new Image();f.onload=()=>{const el=d.querySelector(".plb-img");if(el)el.style.backgroundImage='url("'+url+'")'};f.src=url}
window.chtPhoto=function(mid){const m=find(mid);if(m&&m.avatar_url)pOpen(m.avatar_url,m.name)};
window.chtPhotoUrl=function(url,name){if(url)pOpen(url,name)};
window.chtPhotoClose=function(){const d=document.getElementById("plb");if(d)d.remove()};

/* منع الحفظ بالضغطة الطويلة / كليك يمين / السحب على صور الشات */
const guard=e=>{const t=e.target;if(t&&t.closest&&t.closest("#cht img,#plb,.cav,.gi,#pf"))e.preventDefault()};
document.addEventListener("contextmenu",guard,true);
document.addEventListener("dragstart",guard,true);
/* تعتيم الصورة لما الصفحة تخرج من الشاشة (مبدّل التطبيقات / تسجيل الشاشة) */
const dim=()=>{const p=document.getElementById("plb");if(p)p.classList.toggle("hide",document.hidden||!document.hasFocus())};
document.addEventListener("visibilitychange",dim);addEventListener("blur",dim);addEventListener("focus",dim);
/* زرار PrintScreen / Ctrl+P: تعتيم لحظي */
function flash(){let s=document.getElementById("shield");if(!s){s=document.createElement("div");s.id="shield";document.body.appendChild(s)}s.classList.add("on");setTimeout(()=>s.classList.remove("on"),1500)}
addEventListener("keyup",e=>{if(e.key==="PrintScreen"){try{navigator.clipboard.writeText(" ")}catch(_){}flash()}});
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&["p","s"].includes(String(e.key).toLowerCase())&&document.getElementById("cht")&&document.getElementById("plb")){e.preventDefault();flash()}});
addEventListener("beforeprint",flash);
})();


;

/* نصوص الشرح الطويلة تتطوي لسطرين مع زرار "عرض المزيد" */
(function(){
  var T=0,en=window.LANG!=="ar";
  function run(){
    T=0;
    var els=document.querySelectorAll(".card p.mu,.card>.mu,.card>div>p.mu");
    for(var i=0;i<els.length;i++){
      var e=els[i];
      if(e.dataset.mc||e.closest("#cht,.mt,[data-nt]")||(e.textContent||"").length<190)continue;
      e.dataset.mc="1";e.classList.add("mu-c");
      var b=document.createElement("button");b.type="button";b.className="g mu-more";b.setAttribute("data-nt","");
      b.textContent=en?"Show more":"عرض المزيد";
      b.onclick=function(ev){var p=ev.currentTarget.previousElementSibling;var c=p.classList.toggle("mu-c");ev.currentTarget.textContent=c?(en?"Show more":"عرض المزيد"):(en?"Show less":"عرض أقل")};
      e.insertAdjacentElement("afterend",b);
    }
  }
  new MutationObserver(function(){if(!T)T=setTimeout(function(){if(document.hidden){T=0;return}run()},700)}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* ============ استيراد شيت تقييم قديم (Excel) بمراجعة قبل الحفظ ============ */
let SHI=null;
const shiCard=()=>`<div class="card"><b>📥 استيراد شيت تقييم</b><p class="mu" style="margin:6px 0;font-size:13px">نزّل الشيت من Google Sheets (File ← Download ← Excel) واختار اللجنة والشهر. مفيش حاجة بتتحفظ قبل ما تراجع وتأكد.</p>
  <div class="row" style="flex-wrap:nowrap"><select id="shi_c">${COM4.map(c=>`<option>${c}</option>`).join("")}</select><input type="month" id="shi_m" value="${curMonth()}"></div>
  <label class="btn" style="display:block;text-align:center;margin-top:8px">اختار ملف الشيت<input type="file" accept=".xlsx,.xls" hidden onchange="shiLoad(this.files[0]);this.value=''"></label></div>`;
const shiCore=()=>new Function(document.getElementById("gs-src").textContent+";return{detectLayout,normName,cellNorm,colsOf,parseEvDate,titleKind}")();
const shiExpand=f=>f.replace(/\$/g,"").replace(/([A-Z]+)5:([A-Z]+)5/g,(m,a,b)=>{const x=XLSX.utils.decode_col(a),y=XLSX.utils.decode_col(b),o=[];for(let c=x;c<=y&&o.length<200;c++)o.push(XLSX.utils.encode_col(c)+"5");return o.join(",")});
async function shiLoad(file){
  const com=$("#shi_c").value,mo=$("#shi_m").value;if(!file)return;if(!/^\d{4}-\d{2}$/.test(mo)){alert("اختار الشهر");return}
  try{
    await loadLib(IMP_SHEETJS,"XLSX");await loadEv();
    const wb=XLSX.read(await file.arrayBuffer(),{type:"array"}),G=shiCore();
    const names=[...wb.SheetNames].sort((a,b)=>(b==="Member Evaluation")-(a==="Member Evaluation"));
    let ws=null,L=null,maxR=0;
    for(const n of names){const s=wb.Sheets[n];if(!s["!ref"])continue;const rg=XLSX.utils.decode_range(s["!ref"]),f5=[],row2=[];
      for(let c=0;c<=rg.e.c;c++){const a=s[XLSX.utils.encode_cell({r:4,c})],b=s[XLSX.utils.encode_cell({r:1,c})];f5.push(a&&a.f?"="+a.f.replace(/^=/,""):"");row2.push(b?b.v:"")}
      const l=G.detectLayout(f5.map(shiExpand),row2);if(l.sections.length){ws=s;L=l;maxR=Math.min(rg.e.r+1,600);break}}
    if(!ws){alert("مقدرتش أتعرف على تنسيق الشيت. لازم يكون نفس قالب التقييم ومعاه المعادلات (Excel مش CSV).");return}
    const val=(r,c)=>{const x=ws[XLSX.utils.encode_cell({r:r-1,c:c-1})];return x&&x.v!=null?x.v:""};
    const rows=[];
    for(let r=5;r<=maxR;r++){const name=nm(val(r,1));if(name)rows.push({r,name,att:{},x:{}})}
    const bad=[],events=[],cd=CYC(),SM={"1":"present","0.5":"ex_ok","0.25":"ex_no","0":"absent"};
    L.sections.forEach(sec=>sec.titles.forEach((tc,i)=>{
      const cl=G.colsOf(sec,i);if(!cl)return;const th=ws[XLSX.utils.encode_cell({r:2,c:tc-1})],title=String(th?th.w||th.v||"":"").trim();let n=0;const cells={};
      rows.forEach(w=>{const a=G.cellNorm(val(w.r,cl.a));if(a==="")return;
        if(!SM[a]){bad.push(`${w.name}: قيمة حضور غير صحيحة "${a}"${title?" في "+title:""}`);return}
        const o={s:SM[a],q:null,l:null};
        if(cl.q!=null){const q=G.cellNorm(val(w.r,cl.q)),l=G.cellNorm(val(w.r,cl.l));
          if(q!==""){if(+q>=0&&+q<=5)o.q=+q;else bad.push(`${w.name}: جودة غير صحيحة "${q}"`)}
          if(l==="1"||l==="0")o.l=l==="1";else if(l!=="")bad.push(`${w.name}: قيمة الميعاد غير صحيحة "${l}"`)}
        cells[w.r]=o;n++});
      if(!n)return;if(!title){bad.push(`عمود من غير عنوان فيه ${n} تسجيل (مش هيتستورد)`);return}
      let kind=sec.kind;if(kind==="mt")kind=G.titleKind(title)==="se"?"se":"mt";
      if(!ks(com).some(([k])=>k===kind)){bad.push(`${title}: النوع ده مش محسوب للجنة ${com} (مش هيتستورد)`);return}
      events.push({title,kind,d:G.parseEvDate(title,mo,cd)||"",on:true,cells,n})}));
    const covered=new Set(Object.values(L.extras));L.sections.forEach(s=>{s.titles.forEach(c=>covered.add(c));s.parts.forEach(p=>p.cells.forEach(c=>covered.add(c)))});
    const lastC=XLSX.utils.decode_range(ws["!ref"]).e.c+1;
    for(let c=2;c<=lastC;c++){if(covered.has(c))continue;
      const th=ws[XLSX.utils.encode_cell({r:2,c:c-1})],title=String(th?th.w||th.v||"":"").trim();if(!title)continue;
      const vals=rows.map(w=>[w.r,G.cellNorm(val(w.r,c))]).filter(x=>x[1]!=="");if(!vals.length||!vals.every(x=>SM[x[1]]))continue;
      const tk=G.titleKind(title),kind=tk==="se"?"se":tk||"sh";if(!ks(com).some(([k])=>k===kind))continue;
      const d=G.parseEvDate(title,mo,cd)||"",cells={};vals.forEach(([r,a])=>cells[r]={s:SM[a],q:null,l:null});
      events.push({title,kind,d,on:!!(d||/نزول|field|visit/i.test(title)),cells,n:vals.length});
      bad.push(`"${title}" (عمود ${XLSX.utils.encode_col(c-1)}) مش جوه قسم معروف في القالب، راجع نوعه وتاريخه`)}
    if(ks(com).some(([k])=>k==="sh")&&!events.some(e=>e.kind==="sh"))bad.push("ملقتش أي نزولة فيها بيانات في الشيت");
    rows.forEach(w=>{xs(com).forEach(([k,label])=>{const c=L.extras[k];if(!c)return;const v=G.cellNorm(val(w.r,c));if(v==="")return;
      const max=cfg(com).x[k],num=+v;if(!(num>=0)){bad.push(`${w.name}: ${label} قيمة غير صحيحة "${v}"`);return}
      if(num>max)bad.push(`${w.name}: ${label} = ${num} أكبر من ${max}، هيتسجل ${max}`);w.x[k]=Math.min(num,max)})});
    const members=D.members.filter(m=>m.committee===com&&m.role!=="Board");
    const used=rows.filter(w=>Object.keys(w.x).length||events.some(e=>e.cells[w.r]));
    used.forEach(w=>shiMatch(w,members,G.normName));
    SHI={com,mo,events,rows:used,members,bad,busy:false};shiDraw();
  }catch(e){console.error(e);alert("تعذر قراءة الملف: "+e.message)}}
/* تشابه الأسماء: كلمات متطابقة أو فيها غلطة/غلطتين إملائيتين */
function shiDist(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
function shiMatch(w,members,norm){
  const k=norm(w.name),exact=members.filter(m=>norm(m.name)===k);
  if(exact.length===1){w.mid=exact[0].id;w.ok=true;w.cands=[];return}
  const t=k.split(" ");
  w.cands=members.map(m=>{const u=norm(m.name).split(" ");let hit=0;t.forEach(x=>{if(u.some(y=>y===x||(x.length>3&&shiDist(x,y)<=(x.length>6?2:1))))hit++});return{m,sc:hit/t.length,hit}}).filter(c=>c.hit>=2||c.sc===1).sort((a,b)=>b.sc-a.sc).slice(0,5);
  const [a,b]=w.cands;w.ok=false;w.mid=a&&a.sc>=.66&&(!b||a.sc-b.sc>.2)?a.m.id:""}
function shiEvOld(e){const L=D.ev.filter(x=>x.d===e.d&&x.kind===e.kind&&evApplies(x,{committee:SHI.com})),same=L.find(x=>nm(x.title)===nm(e.title));
  return same||(L.length===1&&SHI.events.filter(y=>y.on&&y.d===e.d&&y.kind===e.kind).length<2?L[0]:undefined)||(e.share===false?undefined:shiEvShared(e))}
const shiEvShared=e=>D.ev.find(x=>x.d===e.d&&x.kind===e.kind&&!x.submit_open&&(x.committees||[]).length&&!x.committees.includes(SHI.com)&&nm(x.title)===nm(e.title));
function shiSet(i,k,v){SHI.events[i][k]=v;shiDraw()}
function shiName(i,v){SHI.rows[i].mid=v;shiDraw()}
function shiClose(){const el=document.getElementById("shim");if(el)el.remove();document.body.style.overflow="";SHI=null}
function shiCheck(){
  const S_=SHI,err=[];
  S_.events.filter(e=>e.on).forEach(e=>{if(!e.d)err.push(`حدد تاريخ "${e.title}"`);else if(evMo(e.d)!==S_.mo)err.push(`تاريخ "${e.title}" (${e.d}) بيتحسب على شهر ${evMo(e.d)} مش ${S_.mo}`)});
  const seen={};S_.rows.forEach(r=>{if(r.mid)(seen[r.mid]=seen[r.mid]||[]).push(r.name)});
  Object.values(seen).filter(a=>a.length>1).forEach(a=>err.push(`أكتر من صف متربط بنفس العضو: ${a.join(" / ")}`));
  const on=S_.events.filter(e=>e.on),olds=on.map(e=>({e,old:shiEvOld(e)}));
  const ids=olds.filter(o=>o.old).map(o=>o.old.id);if(new Set(ids).size!==ids.length)err.push("فيه عمودين بيشيروا لنفس الحدث الموجود على الموقع، غيّر تاريخ واحد منهم أو شيل علامته");
  return err}
function shiDraw(){
  let el=document.getElementById("shim"),top=0;
  if(!el){el=document.createElement("div");el.id="shim";el.style.cssText="position:fixed;inset:0;z-index:80;background:var(--bg);overflow:auto;padding:max(14px,env(safe-area-inset-top)) 12px 90px";document.body.appendChild(el);document.body.style.overflow="hidden"}else top=el.scrollTop;
  const {com,mo,events,rows,members,bad}=SHI,err=shiCheck();
  const unsure=rows.filter(r=>!r.ok),linked=rows.filter(r=>r.mid),skipped=rows.length-linked.length;
  const has=linked.filter(r=>{const m=members.find(x=>x.id===r.mid);return m&&m.rec&&m.rec[mo]}).length;
  const overwrite=events.filter(e=>e.on).reduce((n,e)=>{const o=shiEvOld(e);return n+(o?linked.filter(r=>e.cells[r.r]&&D.att.some(a=>a.event_id===o.id&&a.member_id===r.mid)).length:0)},0);
  const opt=r=>{const ids=new Set(r.cands.map(c=>c.m.id));return`<option value="">— تجاهل الصف ده —</option>${r.cands.map(c=>`<option value="${c.m.id}" ${r.mid===c.m.id?"selected":""}>⭐ ${esc(nm(c.m.name))}</option>`).join("")}${members.filter(m=>!ids.has(m.id)).map(m=>`<option value="${m.id}" ${r.mid===m.id?"selected":""}>${esc(nm(m.name))}</option>`).join("")}`};
  const sum=r=>{const n=events.filter(e=>e.on&&e.cells[r.r]),p=n.filter(e=>e.cells[r.r].s==="present").length;return`حضر ${p} من ${events.filter(e=>e.on).length}${Object.entries(r.x).map(([k,v])=>` · ${XF.find(x=>x[0]===k)[1]} ${v}`).join("")}`};
  el.innerHTML=`<div class="w" style="padding:0"><div class="row" style="justify-content:space-between"><b>مراجعة استيراد ${com} · ${mo}</b><button class="g" onclick="shiClose()">✕ إلغاء</button></div>
  ${has?`<div class="card" style="border-color:var(--warn)">⚠ ${has} عضو ليهم تقييم متسجل للشهر ده. أرقام الحضور والدرجات اللي في الشيت هتحل محل القديمة.</div>`:""}
  ${overwrite?`<div class="card" style="border-color:var(--warn)">⚠ ${overwrite} تسجيل حضور موجود على الموقع هيتكتب فوقه.</div>`:""}
  <div class="card"><b>الفعاليات (${events.length})</b>${events.map((e,i)=>`<div style="border-top:1px solid var(--bd);padding:8px 0;margin-top:6px">
    <label class="row" style="flex-wrap:nowrap"><input type="checkbox" style="width:auto" ${e.on?"checked":""} onchange="shiSet(${i},'on',this.checked)"><b>${esc(e.title)}</b></label>
    <div class="row" style="flex-wrap:nowrap;margin-top:4px"><select onchange="shiSet(${i},'kind',this.value)">${ks(com).map(([k,t])=>`<option value="${k}" ${e.kind===k?"selected":""}>${esc(t)}</option>`).join("")}</select><input type="date" value="${e.d}" onchange="shiSet(${i},'d',this.value)"></div>
    ${e.d&&shiEvShared(e)?`<label class="row" style="flex-wrap:nowrap;font-size:13px;margin-top:4px"><input type="checkbox" style="width:auto" ${e.share===false?"":"checked"} onchange="shiSet(${i},'share',this.checked)"> نفس حدث ${esc(shiEvShared(e).committees.join(" + "))}، ضم ${com} عليه</label>`:""}<div class="mu" style="font-size:12px">${e.n} تسجيل · ${e.d&&shiEvOld(e)?"موجود على الموقع، هيتحدّث":"حدث جديد"}</div></div>`).join("")||`<p class="mu">مفيش فعاليات</p>`}</div>
  <div class="card"><b>أسماء محتاجة مراجعة (${unsure.length})</b>${unsure.map(r=>`<div style="margin-top:8px"><div>${esc(r.name)} <span class="mu" style="font-size:12px">صف ${r.r}${r.mid?" · اقتراح، اتأكد منه":""}</span></div><select onchange="shiName(${rows.indexOf(r)},this.value)">${opt(r)}</select></div>`).join("")||`<p class="mu">كل الأسماء مطابقة ✓</p>`}</div>
  <details class="card"><summary><b>التقييمات (${linked.length} عضو)</b></summary>${linked.map(r=>`<div style="margin-top:6px"><b>${esc(nm(members.find(x=>x.id===r.mid)?.name))}</b><div class="mu" style="font-size:12px">${sum(r)}</div></div>`).join("")}</details>
  <details class="card"><summary>أعضاء في اللجنة مش في الشيت (${members.filter(m=>!linked.some(r=>r.mid===m.id)).length})</summary><div class="mu">${members.filter(m=>!linked.some(r=>r.mid===m.id)).map(m=>esc(nm(m.name))).join("، ")}</div></details>
  ${bad.length?`<details class="card" style="border-color:var(--warn)" open><summary>ملاحظات على الشيت (${bad.length})</summary>${bad.map(b=>`<div style="font-size:13px">• ${esc(b)}</div>`).join("")}</details>`:""}
  ${err.length?`<div class="card" style="border-color:var(--bad)">${err.map(b=>`<div class="err">${esc(b)}</div>`).join("")}</div>`:""}
  <button style="width:100%;padding:13px" ${err.length||!linked.length||SHI.busy?"disabled":""} onclick="shiRun()">${SHI.busy?"جاري الاستيراد…":`✅ استيراد الكل (${events.filter(e=>e.on).length} فعالية · ${linked.length} عضو${skipped?` · ${skipped} متجاهَل`:""})`}</button></div>`;
  el.scrollTop=top}
async function shiRun(){
  if(!SHI||SHI.busy||shiCheck().length)return;SHI.busy=true;shiDraw();
  const {com,mo}=SHI,rows=SHI.rows.filter(r=>r.mid);
  const ok=r=>{if(r.error)throw new Error(r.error.message);return r};
  try{
    await loadEv();const now=new Date().toISOString(),att=[];
    const undo=await shiSnapshot(SHI,rows,mo);if(undo===false){SHI.busy=false;shiDraw();return}
    for(const e of SHI.events.filter(x=>x.on)){
      let ev=shiEvOld(e);
      if(!ev){ev=ok(await sb.from("events").insert({created_by:me.id,kind:e.kind,title:e.title,d:e.d,committees:[com]}).select().single()).data;D.ev.push(ev);if(undo){undo.data.created.push(ev.id);ok(await sb.from("import_log").update({data:undo.data}).eq("id",undo.id))}}
      else if((ev.committees||[]).length&&!ev.committees.includes(com)){const cs=comsUnion([...ev.committees,com],ev.kind);ok(await sb.from("events").update({committees:cs}).eq("id",ev.id));ev.committees=cs}
      rows.forEach(r=>{const c=e.cells[r.r];if(c)att.push({event_id:ev.id,member_id:r.mid,status:c.s,q:c.q,l:c.l,by_member:me.id,updated_at:now})})}
    for(let i=0;i<att.length;i+=200)ok(await sb.from("attendance").upsert(att.slice(i,i+200),{onConflict:"event_id,member_id"}));
    await loadEv();
    const recs=rows.map(r=>{const m=D.members.find(x=>x.id===r.mid);return{member_id:r.mid,month:mo,data:{...evMerge(m,mo),...r.x}}});
    await tombSet(rows.map(r=>[r.mid,mo]),false);
    ok(await sb.from("records").upsert(recs,{onConflict:"member_id,month"}));
    recs.forEach(x=>{const m=D.members.find(y=>y.id===x.member_id);m.rec[mo]=x.data});
    shiClose();toast(`اتستورد ${recs.length} تقييم لشهر ${mo} ✓`,"ok");S.impLog=null;render()
  }catch(e){console.error(e);if(SHI){SHI.busy=false;shiDraw()}alert("الاستيراد وقف: "+e.message+"\nممكن يكون جزء اتحفظ. تقدر تعيد الاستيراد بأمان، الفعاليات اللي اتعملت مش هتتكرر.")}}

/* ============ أرقام التليفونات (جدول member_contacts) + واتساب ============ */
let PHI=null;
/* بيوحّد الرقم المصري لشكل 01xxxxxxxxx ، ويرجّع "" لو مش رقم موبايل صحيح */
function phNorm(v){
  let s=String(v||"").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).trim();const plus=s.startsWith("+");
  s=s.replace(/[\s\-().‎‏‪-‮]/g,"");if(s.startsWith("+"))s=s.slice(1);
  if(!/^\d+$/.test(s))return"";const intl=plus||s.startsWith("00");if(s.startsWith("00"))s=s.slice(2);
  if(/^20?1[0125]\d{8}$/.test(s)&&s.startsWith("20"))s="0"+s.slice(2);else if(/^201[0125]\d{8}$/.test(s))s="0"+s.slice(2);
  if(/^1[0125]\d{8}$/.test(s)&&!intl)s="0"+s;
  if(/^01[0125]\d{8}$/.test(s))return s;
  return intl&&s.length>=10&&s.length<=15&&!s.startsWith("20")?"+"+s:""}
const phWa=p=>"https://wa.me/"+(p.startsWith("+")?p.slice(1):"2"+p);
async function phLoad(){S.phLoading=1;const r=await sb.from("member_contacts").select("member_id,phone").limit(5000);S.phLoading=0;S.phErr=r.error?r.error.message:"";D.phones={};(r.data||[]).forEach(x=>{D.phones[x.member_id]=x.phone});render()}
function phFilter(v){S.phQ=v;const q=String(v).trim().toLowerCase();document.querySelectorAll(".phrow").forEach(el=>{el.style.display=!q||el.dataset.n.includes(q)?"":"none"});document.querySelectorAll(".phcom").forEach(d=>{if(q)d.open=true;d.style.display=[...d.querySelectorAll(".phrow")].some(el=>el.style.display!=="none")?"":"none"})}
function phTog(c,o){S.phOpen=S.phOpen||{};S.phOpen[c]=o}
async function phSave(rows){const r=await sb.from("member_contacts").upsert(rows);if(r.error)throw new Error(/row-level|policy|permission/i.test(r.error.message)?"مفيش صلاحية. شغّل phones.sql في Supabase الأول.":r.error.message);D.phones=D.phones||{};rows.forEach(x=>{D.phones[x.member_id]=x.phone})}
async function phEdit(id){const m=D.members.find(x=>x.id===id),v=prompt("رقم "+nm(m.name),(D.phones||{})[id]||"");if(v===null||!v.trim())return;const p=phNorm(v);if(!p){alert("الرقم مش صحيح");return}
  try{await phSave([{member_id:id,phone:p}]);toast("اتحفظ ✓","ok");render()}catch(e){alert(e.message)}}
function phonesView(){
  if(!D.phones){if(!S.phLoading)phLoad();return`<div class="card">📱 بيحمّل الأرقام…</div>`}
  setTimeout(()=>{if(S.phQ)phFilter(S.phQ)},0);
  const total=D.members.filter(m=>D.phones[m.id]).length;
  return`<div class="card"><b>📱 أرقام التليفونات</b><p class="mu" style="margin:4px 0">${total} من ${D.members.length} عضو ليهم رقم</p>${S.phErr?`<p class="err">${esc(S.phErr)}</p>`:""}
  <div class="row"><button onclick="phPick()">⬆ استيراد أرقام من شيت</button><button class="g" onclick="phLoad()">🔄 تحديث</button></div>
  <input placeholder="🔍 دوّر بالاسم أو الرقم" style="margin-top:8px" value="${esc(S.phQ||"")}" oninput="phFilter(this.value)"></div>
  ${COM.map(c=>{const L=D.members.filter(m=>m.committee===c).sort((a,b)=>nm(a.name).localeCompare(nm(b.name)));if(!L.length)return"";
    return`<details class="card phcom" ${(S.phOpen||{})[c]?"open":""} ontoggle="phTog('${c}',this.open)"><summary><b>${c}</b> <span class="mu">${L.filter(m=>D.phones[m.id]).length} / ${L.length}</span></summary>${L.map(m=>{const p=D.phones[m.id]||"",n=p?phNorm(p):"";
      return`<div class="row phrow" data-n="${esc((nm(m.name)+" "+p).toLowerCase())}" style="flex-wrap:nowrap;justify-content:space-between;border-top:1px solid var(--bd);padding:8px 0;margin-top:6px"><div style="min-width:0"><b style="font-size:14px">${esc(nm(m.name))}</b><div class="mu" dir="ltr" style="text-align:right">${esc(p||"مفيش رقم")}</div></div>
      <div class="row" style="flex-wrap:nowrap">${n?`<a class="btn" style="background:#25d366;color:#04210f;text-decoration:none;white-space:nowrap" href="${phWa(n)}" target="_blank" rel="noopener noreferrer">💬 واتساب</a>`:""}<button class="g" onclick="phEdit('${m.id}')">✏️</button></div></div>`}).join("")}</details>`}).join("")}`}
/* ---- الاستيراد ---- */
function phPick(){const i=document.createElement("input");i.type="file";i.accept=".xlsx,.xls,.csv";i.onchange=()=>phFile(i.files[0]);i.click()}
async function phFile(file){
  if(!file)return;
  try{
    const buf=await file.arrayBuffer();await loadLib(IMP_SHEETJS,"XLSX");
    const wb=/\.csv$/i.test(file.name)?XLSX.read(new TextDecoder().decode(buf),{type:"string",raw:true}):XLSX.read(buf,{type:"array"});
    const G=shiCore(),rows=[],bad=[],H={name:/^(الاسم|اسم|.*name)/i,phone:/موبايل|تليفون|تلفون|هاتف|واتس|رقم|phone|mobile|whats/i,email:/mail|الايميل|الإيميل|البريد/i};
    wb.SheetNames.forEach(sn=>{const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:false,defval:""});if(!A.length)return;
      let hi=-1,cn=-1,cp=-1,ce=-1;
      for(let i=0;i<Math.min(A.length,10);i++){const h=A[i].map(x=>String(x).trim()),p=h.findIndex(x=>H.phone.test(x)&&!phNorm(x)),n=h.findIndex((x,j)=>j!==p&&H.name.test(x));if(p>=0&&n>=0){hi=i;cp=p;cn=n;ce=h.findIndex(x=>H.email.test(x));break}}
      if(hi<0){const w=Math.max(...A.map(r=>r.length));for(let j=0;j<w;j++)if(A.filter(r=>phNorm(r[j])).length>A.length/2){cp=j;break}cn=cp===0?1:0;if(cp<0){bad.push(`شيت "${sn}": مش لاقي عمود أرقام`);return}}
      A.slice(hi+1).forEach(r=>{const name=nm(r[cn]),raw=String(r[cp]||"").trim(),email=ce>=0?String(r[ce]).trim().toLowerCase():"";if(!name&&!raw)return;
        const phone=phNorm(raw);if(!phone){if(raw)bad.push(`${name||"بدون اسم"}: رقم غير صحيح "${raw}"`);return}rows.push({name:name||email,email,phone})})});
    if(!rows.length){alert("مفيش أرقام صالحة في الملف."+(bad.length?"\n"+bad.slice(0,5).join("\n"):""));return}
    if(!D.phones)await phLoad();
    rows.forEach(w=>{const by=w.email&&D.members.find(m=>String(m.email||"").toLowerCase()===w.email);if(by){w.mid=by.id;w.ok=true;w.cands=[]}else shiMatch(w,D.members,G.normName)});
    PHI={rows,bad,busy:false};phDraw();
  }catch(e){console.error(e);alert("تعذر قراءة الملف: "+e.message)}}
function phClose(){const el=document.getElementById("phm");if(el)el.remove();document.body.style.overflow="";PHI=null}
function phName(i,v){PHI.rows[i].mid=v;phDraw()}
function phDraw(){
  let el=document.getElementById("phm"),top=0;
  if(!el){el=document.createElement("div");el.id="phm";el.style.cssText="position:fixed;inset:0;z-index:80;background:var(--bg);overflow:auto;padding:max(14px,env(safe-area-inset-top)) 12px 90px";document.body.appendChild(el);document.body.style.overflow="hidden"}else top=el.scrollTop;
  const {rows,bad}=PHI,all=[...D.members].sort((a,b)=>nm(a.name).localeCompare(nm(b.name))),byId=Object.fromEntries(all.map(m=>[m.id,m]));
  const linked=rows.filter(r=>r.mid),seen={};linked.forEach(r=>(seen[r.mid]=seen[r.mid]||new Set()).add(r.phone));
  const dup=Object.keys(seen).filter(k=>seen[k].size>1),unsure=rows.filter(r=>!r.ok),change=linked.filter(r=>D.phones[r.mid]&&D.phones[r.mid]!==r.phone);
  const label=m=>`${esc(nm(m.name))} (${esc(m.committee)})`;
  el.innerHTML=`<div class="w" style="padding:0"><div class="row" style="justify-content:space-between"><b>مراجعة الأرقام</b><button class="g" onclick="phClose()">✕ إلغاء</button></div>
  <div class="card"><b>أسماء محتاجة مراجعة (${unsure.length})</b>${unsure.map(r=>{const ids=new Set(r.cands.map(c=>c.m.id));return`<div style="margin-top:8px"><div>${esc(r.name)} · <span dir="ltr">${r.phone}</span></div><select onchange="phName(${rows.indexOf(r)},this.value)"><option value="">— تجاهل —</option>${r.cands.map(c=>`<option value="${c.m.id}" ${r.mid===c.m.id?"selected":""}>⭐ ${label(c.m)}</option>`).join("")}${all.filter(m=>!ids.has(m.id)).map(m=>`<option value="${m.id}" ${r.mid===m.id?"selected":""}>${label(m)}</option>`).join("")}</select></div>`}).join("")||`<p class="mu">كل الأسماء مطابقة ✓</p>`}</div>
  ${change.length?`<details class="card" style="border-color:var(--warn)" open><summary>أرقام هتتغير (${change.length})</summary>${change.map(r=>`<div style="font-size:13px">${label(byId[r.mid])}: <span dir="ltr">${esc(D.phones[r.mid])} → ${r.phone}</span></div>`).join("")}</details>`:""}
  <details class="card"><summary>المطابقين (${linked.length})</summary>${linked.map(r=>`<div style="font-size:13px">${label(byId[r.mid])} · <span dir="ltr">${r.phone}</span></div>`).join("")}</details>
  ${bad.length?`<details class="card" style="border-color:var(--warn)" open><summary>مش هيتستورد (${bad.length})</summary>${bad.map(b=>`<div style="font-size:13px">• ${esc(b)}</div>`).join("")}</details>`:""}
  ${dup.length?`<div class="card" style="border-color:var(--bad)">${dup.map(k=>`<div class="err">${label(byId[k])} متربط بأكتر من رقم</div>`).join("")}</div>`:""}
  <button style="width:100%;padding:13px" ${dup.length||!linked.length||PHI.busy?"disabled":""} onclick="phRun()">${PHI.busy?"جاري الحفظ…":`✅ حفظ ${Object.keys(seen).length} رقم`}</button></div>`;
  el.scrollTop=top}
async function phRun(){if(!PHI||PHI.busy)return;PHI.busy=true;phDraw();
  const u={};PHI.rows.filter(r=>r.mid).forEach(r=>{u[r.mid]={member_id:r.mid,phone:r.phone}});const L=Object.values(u);
  try{for(let i=0;i<L.length;i+=200)await phSave(L.slice(i,i+200));phClose();toast(`اتحفظ ${L.length} رقم ✓`,"ok");render()}catch(e){if(PHI){PHI.busy=false;phDraw()}alert(e.message)}}

/* ============ كيرفات العضو على مدار الشهور ============ */
/* نسبة الحضور لنوع معيّن في شهر (null = مفيش حاجة من النوع ده في الشهر) */
const kindPct=(r,k)=>{const a=r[k]||[0,0];return a[1]?Math.round(100*Math.min(1,(a[0]+gx(r,k))/a[1])):null};
function lineChart(ms,series,label){
  const W=Math.max(320,ms.length*56+50),H=150,L=34,R=18,T=18,B=24,x=i=>L+(ms.length>1?i*(W-L-R)/(ms.length-1):(W-L-R)/2),y=v=>H-B-v/100*(H-T-B);
  const yrs=new Set(ms.map(k=>k.slice(0,4))).size>1;
  return`<div style="overflow-x:auto;direction:ltr"><svg viewBox="0 0 ${W} ${H}" style="min-width:${W}px;width:100%;max-width:${Math.max(W,460)}px" role="img" aria-label="${esc(label)}">`+
  [0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--bd)"/><text x="2" y="${y(v)+3}" font-size="9" fill="var(--mu)">${v}%</text>`).join("")+
  ms.map((k,i)=>`<text x="${x(i)}" y="${H-7}" font-size="9" text-anchor="middle" fill="var(--mu)">${MO[+k.slice(5)-1]}${yrs?" "+k.slice(2,4):""}</text>`).join("")+
  series.map((s,n)=>{let d="",pen=false,dots="";s.v.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?"L":"M")+x(i)+" "+y(v);pen=true;
    dots+=`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="var(--card)" stroke="${s.c}" stroke-width="2"/><text x="${x(i)}" y="${y(v)+(n?14:-7)}" font-size="10" text-anchor="middle" fill="${s.c}">${v}</text>`});
    return`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${dots}`}).join("")+`</svg></div>`}
function trendsHtml(m){
  const ms=months(m);if(!ms.length)return"";
  const c=m.committee,recs=ms.map(k=>m.rec[k]),kinds=ks(c),COL={sh:"var(--pr)",tk:"#f59e0b",se:"#22c55e",mt:"#ec4899"};
  const ser=(k,name)=>({name,c:COL[k]||"var(--pr)",v:recs.map(r=>kindPct(r,k))}),has=s=>s.v.some(v=>v!=null);
  const legend=L=>`<div class="row" style="font-size:13px;margin:4px 0">${L.map(s=>`<span><span style="color:${s.c}">●</span> ${esc(s.name)}</span>`).join("")}</div>`;
  const block=(title,L)=>`<div style="margin-top:14px"><b style="font-size:14px">${esc(title)}</b>${L.length>1?legend(L):""}${lineChart(ms,L,title)}</div>`;
  const all=kinds.map(([k,n])=>ser(k,n)).filter(has),cmp=all.filter(s=>s.c===COL.sh||s.c===COL.tk);
  const q=recs.map(r=>{const L=(r.log||{}).tk||[];return L.length?Math.round(100*L.reduce((a,x)=>a+Math.min(5,+x.q||0),0)/(5*L.length)):null});
  const extra=xs(c).map(([k,n])=>({name:n,c:"var(--pr)",v:recs.map(r=>r[k]==null?null:Math.round(100*Math.min(1,(+r[k]||0)/cfg(c).x[k])))})).filter(has);
  return`<div class="card"><b>📈 مقارنة على مدار الشهور</b>
  ${cmp.length>1?block("النزولات مقابل التاسكات (نسبة الحضور)",cmp):""}
  ${all.map(s=>block("حضور "+s.name,[s])).join("")}
  ${q.some(v=>v!=null)?block("جودة التاسكات",[{name:"الجودة",c:COL.tk,v:q}]):""}
  ${extra.map(s=>block(s.name,[s])).join("")}
  <div class="attw" style="margin-top:14px"><table class="att tb"><tr><th>الشهر</th>${all.map(s=>`<th>${esc(s.name)}</th>`).join("")}<th>الدرجة</th></tr>${[...ms].reverse().map(mo=>`<tr><td>${ml(mo)}</td>${kinds.filter(([k])=>recs.some(r=>kindPct(r,k)!=null)).map(([k])=>{const a=m.rec[mo][k];return`<td dir="ltr">${a&&a[1]?a[0]+" / "+a[1]:"—"}</td>`}).join("")}<td>${mscore(m.rec[mo],c)}</td></tr>`).join("")}</table></div></div>`}

function comPick(ci,v){S.comMo=S.comMo||{};S.comMo[comms()[ci]]=v;render()}

/* ============ 1) تراجع عن استيراد الشيت ============ */
async function shiSnapshot(S_,rows,mo){
  const ids=rows.map(r=>r.mid),old=[...new Set(S_.events.filter(e=>e.on).map(e=>(shiEvOld(e)||{}).id).filter(Boolean))];
  const rec=await sb.from("records").select("member_id,month,data").eq("month",mo).in("member_id",ids);if(rec.error)throw new Error(rec.error.message);
  let att={data:[]};if(old.length){att=await allAtt("*",q=>q.in("event_id",old).in("member_id",ids));if(att.error)throw new Error(att.error.message)}
  const coms=D.ev.filter(x=>old.includes(x.id)).map(x=>({id:x.id,committees:x.committees||[]}));
  const data={members:ids,recs:rec.data||[],att:att.data,old,created:[],coms};
  const r=await sb.from("import_log").insert({com:S_.com,month:mo,data}).select("id").single();
  if(r.error)return confirm("مش هقدر أحفظ نسخة للتراجع (شغّل import_undo.sql الأول).\n\nتكمّل الاستيراد من غير زرار تراجع؟")?null:false;
  return{id:r.data.id,data}}
async function impLogLoad(){S.impLogBusy=1;const r=await sb.from("import_log").select("id,com,month,created_at").order("created_at",{ascending:false}).limit(10);S.impLogBusy=0;S.impLog=r.error?[]:r.data||[];S.impLogErr=!!r.error;render()}
function impLogCard(){
  if(!S.impLog){if(!S.impLogBusy)impLogLoad();return""}
  if(S.impLogErr)return`<div class="card"><b>↩️ تراجع عن الاستيراد</b><p class="mu">شغّل import_undo.sql في Supabase عشان الزرار يشتغل.</p></div>`;
  if(!S.impLog.length)return"";
  return`<div class="card"><b>↩️ آخر الاستيرادات</b><p class="mu" style="font-size:12px;margin:4px 0">التراجع بالترتيب من الأحدث.</p>${S.impLog.map((x,i)=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin-top:6px"><span style="font-size:13px">${esc(x.com)} · ${ml(x.month)}<br><span class="mu">${new Date(x.created_at).toLocaleString(LOC)}</span></span>${i===0?`<button class="g" ${S.undoing?"disabled":""} style="color:var(--bad)" onclick="impUndo('${x.id}')">${S.undoing?"جاري…":"تراجع"}</button>`:""}</div>`).join("")}</div>`}
async function impUndo(id){
  if(S.undoing)return;
  const ok=r=>{if(r.error)throw new Error(r.error.message);return r};
  try{
    const x=ok(await sb.from("import_log").select("*").eq("id",id).single()).data,d=x.data;
    if(!confirm(`هترجّع تقييمات وحضور ${d.members.length} عضو (${x.com} · ${ml(x.month)}) لحالتهم قبل الاستيراد.\nأي تعديل عملته عليهم بعد الاستيراد هيضيع. متأكد؟`))return;
    S.undoing=1;render();
    for(const c of d.coms||[])ok(await sb.from("events").update({committees:c.committees}).eq("id",c.id));
    const all=[...d.old,...d.created];
    if(all.length)ok(await sb.from("attendance").delete().in("event_id",all).in("member_id",d.members));
    for(let i=0;i<d.att.length;i+=200)ok(await sb.from("attendance").upsert(d.att.slice(i,i+200),{onConflict:"event_id,member_id"}));
    /* الفعاليات اللي الاستيراد عملها تتمسح، إلا لو حد تاني اتسجل عليها بعد كده */
    for(const ev of d.created){const left=ok(await sb.from("attendance").select("member_id").eq("event_id",ev).limit(1)).data;if(!left.length)ok(await sb.from("events").delete().eq("id",ev))}
    const had=new Set(d.recs.map(r=>r.member_id)),gone=d.members.filter(m=>!had.has(m));
    if(gone.length)ok(await sb.from("records").delete().eq("month",x.month).in("member_id",gone));
    if(d.recs.length)ok(await sb.from("records").upsert(d.recs,{onConflict:"member_id,month"}));
    ok(await sb.from("import_log").delete().eq("id",id));
    await load();await loadEv();S.impLog=null;toast("اتعمل تراجع ✓","ok")
  }catch(e){alert("التراجع وقف: "+e.message+"\nدوس تراجع تاني، آمن إنك تعيده.")}
  S.undoing=0;render()}

/* ============ 2) تنبيه الغياب المتكرر ============ */
const waLink=(id,text)=>{const p=phNorm((D.phones||{})[id]);return p?`<a class="btn" style="background:#25d366;color:#04210f;text-decoration:none;padding:5px 10px;font-size:13px;white-space:nowrap" href="${phWa(p)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer">💬 واتساب</a>`:`<span class="mu" style="font-size:12px">مفيش رقم</span>`};
async function absLoad(){
  S.absBusy=1;
  try{
    const day=n=>new Date(Date.now()-n*864e5).toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
    const e=await sb.from("events").select("id,kind,title,d,committees").gte("d",day(60)).lt("d",day(0)).order("d");if(e.error)throw e.error;
    let att=[];if((e.data||[]).length){const a=await allAtt("event_id,member_id,status",q=>q.in("event_id",e.data.map(x=>x.id)));if(a.error)throw a.error;att=a.data}
    const st={};att.forEach(a=>st[a.event_id+"|"+a.member_id]=a.status);
    const list=[];
    D.members.filter(m=>m.role!=="Board").forEach(m=>{
      /* بنحسب بس الأحداث اللي لجنة العضو اتاخد فيها حضور فعلاً */
      const mine=e.data.filter(ev=>evApplies(ev,m)&&att.some(a=>a.event_id===ev.id&&(D.members.find(x=>x.id===a.member_id)||{}).committee===m.committee));
      const run=kinds=>{const L=mine.filter(ev=>kinds.includes(ev.kind));let n=0;for(let i=L.length-1;i>=0;i--){const s=st[L[i].id+"|"+m.id];if(!s||s==="absent")n++;else break}return n};
      const a=run(["sh","se","mt"]),t=run(["tk"]),why=[];
      if(a>=2)why.push(`غاب ${a} مرات ورا بعض`);if(t>=2)why.push(`ما سلمش ${t} تاسكات ورا بعض`);
      if(why.length)list.push({id:m.id,why:why.join(" · "),n:a+t})});
    S.abs=list.sort((x,y)=>y.n-x.n);S.absErr=""
  }catch(err){S.abs=[];S.absErr=err.message}
  S.absBusy=0;render()}
function absCard(){
  if(!D.phones&&!S.phLoading)phLoad();
  if(!S.abs){if(!S.absBusy&&D.members.length)absLoad();return""}
  if(!S.abs.length&&!S.absErr)return"";
  const by={};S.abs.forEach(x=>{const m=D.members.find(y=>y.id===x.id);if(m)(by[m.committee]=by[m.committee]||[]).push({...x,m})});
  return`<details class="card" style="border-color:var(--warn)" ${S.absOpen?"open":""} ontoggle="S.absOpen=this.open"><summary><b>🔔 غياب متكرر (${S.abs.length})</b></summary>${S.absErr?`<p class="err">${esc(S.absErr)}</p>`:""}
  <button class="g" style="margin-top:6px;padding:5px 12px;font-size:13px" onclick="S.abs=null;render()">🔄 تحديث</button>
  ${Object.entries(by).map(([c,L])=>`<div style="margin-top:10px"><b>${esc(c)}</b>${L.map(x=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;border-top:1px solid var(--bd);padding:7px 0"><div style="min-width:0"><div style="font-size:14px">${esc(nm(x.m.name))}</div><div class="mu" style="font-size:12px">${x.why}</div></div>${waLink(x.id,`أهلاً ${nm(x.m.name).split(" ")[0]}، لاحظنا إنك ${x.why.replace(" · "," و")}. طمنا عليك، لو فيه حاجة معطلاك قولنا 🙏`)}</div>`).join("")}</div>`).join("")}</details>`}

/* ============ 3) تذكير الـHR المتأخرين بالواتساب ============ */
function lateWa(late,mo){
  if(!D.phones&&!S.phLoading)phLoad();
  return`<details ${S.lateOpen?"open":""} ontoggle="S.lateOpen=this.open" style="margin-top:8px"><summary style="font-size:13px">تذكير بالواتساب</summary>${late.map(x=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;border-top:1px solid var(--bd);padding:7px 0"><div style="min-width:0"><div style="font-size:14px">${esc(nm(x.g.name))}</div><div class="mu" style="font-size:12px">ناقص ${x.miss.length} من ${x.total}</div></div>${waLink(x.g.id,`أهلاً ${nm(x.g.name).split(" ")[0]}، لسه ناقص تقييمات ${ml(mo)} للأعضاء دول:\n${x.miss.map(m=>"- "+nm(m.name)).join("\n")}\nياريت تكمّلهم 🙏`)}</div>`).join("")}</details>`}

/* ============ دمج الأحداث المكررة بين اللجان ============ */
/* لو كل اللجان اللي عندها النوع ده موجودة → [] يعني "كل اللجان" */
const comsUnion=(list,kind)=>{const u=[...new Set(list)];return COM4.filter(c=>ks(c).some(([k])=>k===kind)).every(c=>u.includes(c))?[]:u};
function dupGroups(){
  const g={};D.ev.forEach(e=>{if(e.submit_open||!(e.committees||[]).length)return;const k=e.kind+"|"+e.d+"|"+nm(e.title).toLowerCase();(g[k]=g[k]||[]).push(e)});
  /* بندمج بس لو مفيش لجنة متكررة بين الأحداث */
  return Object.entries(g).filter(([,L])=>{const c=L.flatMap(e=>e.committees);return L.length>1&&new Set(c).size===c.length}).sort((a,b)=>b[1][0].d.localeCompare(a[1][0].d))}
function dupCard(){
  if(!isAdm())return"";const G=dupGroups();if(!G.length)return"";S.dupOff=S.dupOff||{};const n=G.filter(([k])=>!S.dupOff[k]).length;
  return`<details class="card" style="border-color:var(--warn)" ${S.dupOpen?"open":""} ontoggle="S.dupOpen=this.open"><summary><b>🔗 أحداث متكررة بين اللجان (${G.length})</b></summary>
  ${G.map(([k,L],i)=>`<label class="row" style="flex-wrap:nowrap;border-top:1px solid var(--bd);padding:8px 0;margin-top:6px"><input type="checkbox" style="width:auto" ${S.dupOff[k]?"":"checked"} onchange="dupTog(${i},this.checked)"><div><div style="font-size:14px">${esc(L[0].title)} · ${fmtD(L[0].d)}</div><div class="mu" style="font-size:12px">${L.map(e=>esc(e.committees.join(" + "))).join(" ، ")}</div></div></label>`).join("")}
  <button style="width:100%;margin-top:8px" ${n&&!S.merging?"":"disabled"} onclick="dupMerge()">${S.merging?"جاري الدمج…":`دمج المحدد (${n})`}</button></details>`}
function dupTog(i,on){const G=dupGroups();if(G[i])S.dupOff[G[i][0]]=!on;render()}
async function dupMerge(){
  if(S.merging)return;const G=dupGroups().filter(([k])=>!(S.dupOff||{})[k]);
  if(!G.length||!confirm(`هتدمج ${G.length} حدث. الحضور هيتنقل كله، والدمج مالوش تراجع. متأكد؟`))return;
  const ok=r=>{if(r.error)throw new Error(r.error.message);return r};S.merging=1;render();let done=0;
  try{
    for(const[,L]of G){
      const[keep,...rest]=L,cs=comsUnion(L.flatMap(e=>e.committees),keep.kind);
      ok(await sb.from("events").update({committees:cs}).eq("id",keep.id));
      for(const o of rest){
        ok(await sb.from("attendance").update({event_id:keep.id}).eq("event_id",o.id));
        /* ما نمسحش الحدث القديم غير لما نتأكد إن حضوره اتنقل */
        const left=ok(await sb.from("attendance").select("member_id").eq("event_id",o.id).limit(1)).data;if(left.length)throw new Error("الحضور ما اتنقلش (صلاحيات)");
        ok(await sb.from("events").delete().eq("id",o.id))}
      done++}
    /* نسخ التراجع اللي بتشاور على أحداث اتدمجت مبقتش صالحة */
    const gone=G.flatMap(([,L])=>L.map(e=>e.id)),lg=await sb.from("import_log").select("id,data");
    for(const x of lg.data||[]){if([...(x.data.old||[]),...(x.data.created||[])].some(id=>gone.includes(id)))await sb.from("import_log").delete().eq("id",x.id)}
    toast(`اتدمج ${done} حدث ✓`,"ok")
  }catch(e){alert(`اتدمج ${done} ووقف: ${e.message}`)}
  await loadEv();S.merging=0;S.impLog=null;render()}

/* ============ ملف PDF حقيقي + مشاركة (للآيفون والتطبيق المتثبت) ============ */
let PDFF=null;
function pdfBox(html){let b=document.getElementById("pdfbox");if(!b){b=document.createElement("div");b.id="pdfbox";b.style.cssText="position:fixed;inset:0;z-index:120;background:rgba(5,8,20,.85);display:flex;align-items:center;justify-content:center;padding:20px";document.body.appendChild(b)}
  b.innerHTML=`<div class="card" style="max-width:340px;width:100%;text-align:center">${html}</div>`}
function pdfClose(){const b=document.getElementById("pdfbox");if(b)b.remove();PDFF=null}
async function pdfFile(el,name){
  if(document.getElementById("pdfbox"))return;
  pdfBox(`<b>📄 بيجهّز الملف…</b><p class="mu" id="pdfp">استنى شوية</p>`);
  el.style.cssText="display:block;position:absolute;left:-10000px;top:0;width:760px";document.body.appendChild(el);
  try{
    await loadLib("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js","html2canvas");
    await loadLib("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js","jspdf");
    if(document.fonts)await document.fonts.ready;
    const pdf=new jspdf.jsPDF({unit:"mm",format:"a4"}),W=190,H=277,parts=[...el.firstElementChild.children];let y=10;
    for(let i=0;i<parts.length;i++){
      const p=document.getElementById("pdfp");if(p)p.textContent=`${i+1} من ${parts.length}`;
      if(!parts[i].offsetHeight)continue;
      const c=await html2canvas(parts[i],{scale:1.6,useCORS:true,backgroundColor:"#ffffff",logging:false}),mm=W/c.width,h=c.height*mm;
      if(y>10&&y+Math.min(h,H)>10+H){pdf.addPage();y=10}
      if(h<=H){pdf.addImage(c.toDataURL("image/jpeg",.9),"JPEG",10,y,W,h);y+=h+4;continue}
      /* جزء أطول من صفحة: بنقسمه على كذا صفحة */
      const step=Math.floor(H/mm);
      for(let top=0;top<c.height;top+=step){const s=document.createElement("canvas");s.width=c.width;s.height=Math.min(step,c.height-top);s.getContext("2d").drawImage(c,0,-top);
        if(top){pdf.addPage()}else if(y>10){pdf.addPage()}
        pdf.addImage(s.toDataURL("image/jpeg",.9),"JPEG",10,10,W,s.height*mm);y=10+s.height*mm+4}}
    PDFF=new File([pdf.output("blob")],name,{type:"application/pdf"});
    pdfBox(`<b>✓ الملف جاهز</b><button style="width:100%;margin-top:12px" onclick="pdfSend()">⬆ حفظ / مشاركة</button><button class="g" style="width:100%;margin-top:8px" onclick="pdfClose()">إغلاق</button>`)
  }catch(e){console.error(e);pdfBox(`<p class="err">تعذر عمل الملف: ${esc(e.message)}</p><button class="g" onclick="pdfClose()">إغلاق</button>`)}
  finally{el.remove()}}
async function pdfSend(){
  if(!PDFF)return;
  try{if(navigator.canShare&&navigator.canShare({files:[PDFF]})){await navigator.share({files:[PDFF]});pdfClose();return}}catch(e){if(e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(PDFF);a.download=PDFF.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
