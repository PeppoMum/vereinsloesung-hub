/* ===== U13 Teamzentrale – Web-Variante (Firebase) =====
   Ersetzt die Artifact-Umgebung durch Firebase (Anmeldung + Firestore) und stellt der App dieselbe Schnittstelle bereit
   (window.claude.use("db" | "downloads" | "artifact")). Die Spielerlinks lesen nur das öffentliche, verschlüsselte Fach „pub“. */
(function(){
"use strict";
if(window.__WEBINIT)return;window.__WEBINIT=true;
const CFG=window.U13_FIREBASE||{};
/* Vereinsname für die Anmeldeseite: zuletzt auf diesem Gerät geladen (verein/main.name) */
const nmWeb=()=>{let k="";try{k=localStorage.getItem("u13vn")||""}catch(e){}if(!k)try{k=vKurz()}catch(e){}return String(k||"Teamzentrale").replace(/ · Teamzentrale$/,"").replace(/[<>&"]/g,"")||"Verein"};
const SDK=(CFG.sdkBase||"https://www.gstatic.com/firebasejs/10.14.1/");
const XIDS=["full","anon","plan","demo","demosp"];
window.__WEB=true;
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if(IOS){const vp=document.querySelector('meta[name="viewport"]');if(vp&&!/maximum-scale/.test(vp.content))vp.content+=",maximum-scale=1"}   /* iPhone/iPad: kein Heranzoomen beim Tippen in Eingabefelder (z. B. Schwerpunkte); Zoomen mit zwei Fingern geht weiter */
/* Vorschau für Trainer (?vorschau=s|e, in der Trainer-App eingebettet): Spieler- bzw. Elternansicht ohne Konto.
   Eigener Speicher nur für dieses Fenster: nichts wird auf dem Gerät gemerkt, Eingaben gehen nicht an den Server (siehe __vidNet unten). */
const VS=((location.search.match(/[?&]vorschau=([se])(?:&|$)/)||[])[1])||"";
window.__VORSCHAU=VS;window.__TRAINERDEV=(()=>{try{return!VS&&!!localStorage.getItem("u13role")}catch(e){return false}})();
if(VS){
  const M=new Map();try{const t=localStorage.getItem("u13theme");if(t)M.set("u13theme",t)}catch(e){}
  const pm=location.hash.match(/^#([A-Za-z0-9]+)\./);if(pm)M.set("u13wer."+pm[1],JSON.stringify(VS==="s"?{r:"s"}:{r:"e",n:"Elternteil"}));
  const mem={getItem:(k)=>M.has(String(k))?M.get(String(k)):null,setItem:(k,v)=>{M.set(String(k),String(v))},removeItem:(k)=>{M.delete(String(k))},clear:()=>M.clear(),key:(i)=>[...M.keys()][i]||null,get length(){return M.size}};
  try{Object.defineProperty(window,"localStorage",{configurable:true,get:()=>mem})}catch(e){}}
/* Trainer-Gerät (hier hat sich schon jemand vom Verein angemeldet): Die App startet immer in der Vereinsansicht, nie in einem gemerkten Link */
const TRAINER=window.__TRAINERDEV;
/* Start der installierten Link-App („./?link“ ohne Link): den auf diesem Gerät gespeicherten Link wieder einsetzen */
if(/[?&]link\b/.test(location.search)&&!location.hash){try{const s=localStorage.getItem("u13link");
  if(TRAINER)history.replaceState(null,"",location.pathname);
  else if(s&&/^#/.test(s))history.replaceState(null,"",location.pathname+location.search+s)}catch(e){}}
window.__WEB_BASE0=location.origin+location.pathname.replace(/index\.html$/,"");
window.__WEB_BASE=window.__WEB_BASE0;
const H=location.hash;
const isScout=/^#scout\.[A-Za-z0-9_-]{16,}$/.test(H);
window.__SCOUTKEY=isScout?H.slice(7):"";
/* Verein: Jede Mannschaft hat eigene Sammlungen („d1__players“ …). Gemeinsame Sammlungen des Vereins stehen in GLOB. */
const KABKEY=/^#kabq?\.[A-Za-z0-9_-]{16,}$/.test(H)?H.slice(H.indexOf(".")+1):"";
window.__KAB=!!KABKEY;window.__KABQ=/^#kabq\./.test(H); /* kabq = QR-Code an der Kabinentür: nur lesen */
const TQ=(new URLSearchParams(location.search).get("t")||"").toLowerCase().replace(/[^a-z0-9]/g,"");
const skt=()=>String(window.__SCOUTKEY||"").split("-")[0].toLowerCase().replace(/[^a-z0-9]/g,"");
window.__TID="";
const GLOB=new Set(["verein","mitglieder","plaene","kabinen","kablinks","kabzugang","protokoll","pub","aliasin","aliasauth","ownercheck","prefs","einladungen","anfragen","spielereinl","mteinl","kverkn","kzaehl","kanfr","kview","kabm","kabw","kfrei","kclaim","anliegen","aufg","antw","aufgauth","antwauth","push","pushq"]);
const T=(p)=>{const i=p.indexOf("/"),c=i<0?p:p.slice(0,i);return GLOB.has(c)?p:window.__TID+"__"+p};
window.__T=T;
const isKurz=/^#k\/[A-Za-z0-9_-]{4,40}$/.test(H);
const EINKEY=/^#ein\/[A-Za-z0-9_-]{16,}$/.test(H)?H.slice(5):"";
if(EINKEY){try{localStorage.setItem("vein",EINKEY+"|"+Date.now())}catch(e){}}
const einKey=()=>{if(EINKEY)return EINKEY;try{const v=(localStorage.getItem("vein")||"").split("|");return v[0]&&Date.now()-(+v[1]||0)<3*864e5?v[0]:""}catch(e){return ""}};
const einClear=()=>{try{localStorage.removeItem("vein")}catch(e){}};
/* Konten für Spieler und Eltern: Spielerlink (#sp/…) verknüpft ein Kind, Mannschaftslink (#mt/…) stellt eine Anfrage an den Trainer */
const SPKEY=/^#sp\/[A-Za-z0-9_-]{16,}$/.test(H)?H.slice(4):"",MTKEY=/^#mt\/[A-Za-z0-9_-]{16,}$/.test(H)?H.slice(4):"";
if(SPKEY){try{localStorage.setItem("vsp",SPKEY+"|"+Date.now())}catch(e){}}
if(MTKEY){try{localStorage.setItem("vmt",MTKEY+"|"+Date.now())}catch(e){}}
const kKey=(n,cur)=>{if(cur)return cur;try{const v=(localStorage.getItem(n)||"").split("|");return v[0]&&Date.now()-(+v[1]||0)<3*864e5?v[0]:""}catch(e){return ""}};
const kClear=(n)=>{try{localStorage.removeItem(n)}catch(e){}};
const mkeyOf=(em)=>String(em||"").toLowerCase().replace(/[.]/g,"_").replace(/@/g,"_at_");
/* Neue Konto-Anfrage: Benachrichtigung an die Trainer der Mannschaft (ohne Namen) */
const kanfrPush=(tid)=>{if(tid)fs.doc("pushq/"+tid+"_q"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({art:"kanfr",t:Date.now(),tid}).catch(()=>{})};
const isViewerHash=(/^#[A-Za-z0-9]+\.[A-Za-z0-9_-]{16,}$/.test(H)&&!/^#co[A-Za-z0-9]+\./.test(H)&&!isScout&&!KABKEY)||isKurz;
/* Start: Aussehen (hell/dunkel, Hintergrund) steht vor dem ersten Bild fest. Wer hier schon als Trainer oder Leitung angemeldet war, sieht sofort Vereinsleiste und graue Vorschau
   (Klasse laedt, siehe start.js), bis die Daten da sind; auf neuen Geräten bleibt die Seite bis zur Anmeldung ohne Menü (Klasse lohne).
   Links für Spieler und Eltern und der Scouting-Link bleiben leer, bis ihre Ansicht steht (Klasse vlink), statt kurz das Trainer-Menü zu zeigen. */
{const DE=document.documentElement;
  if(isViewerHash||isScout){DE.classList.add("vlink");document.addEventListener("DOMContentLoaded",()=>DE.classList.remove("vlink"))}
  else if(!KABKEY){DE.classList.add("laedt");if(!TRAINER)DE.classList.add("lohne");
    try{const t=localStorage.getItem("u13theme")||"";if(t)DE.setAttribute("data-theme",t);const c=localStorage.getItem((t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches)?"u13bgD":"u13bgL");if(c)DE.style.setProperty("--bg",c)}catch(e){}}}
/* Spieler-, Eltern- und externe Links als eigene App. Rechte ändern sich nicht: Die App zeigt dasselbe wie der Link im Browser.
   Android/Computer: eigene App-Datei (manifest-link) mit Startadresse „./?link“; beim Start wird der zuletzt geöffnete Link auf diesem Gerät wieder eingesetzt (siehe oben).
   iPhone/iPad: ohne App-Datei, dann speichert das iPhone genau die geöffnete Adresse samt Link. */
/* Gemerkter Link: der persönliche Spielerlink geht vor. Wer zwischendurch den Teamlink oder eine Demo öffnet, landet beim nächsten Start trotzdem wieder in seiner eigenen Ansicht. */
const lRank=(h)=>new RegExp("^#("+XIDS.join("|")+")\\.").test(h)?1:h?2:0;
if(isViewerHash&&!VS)try{if(lRank(H)>=lRank(localStorage.getItem("u13link")||""))localStorage.setItem("u13link",H)}catch(e){}
/* Trainer-Gerät in einer Link-Ansicht: Leiste oben mit dem Weg zurück zur eigenen Ansicht */
if(isViewerHash&&TRAINER)document.addEventListener("DOMContentLoaded",()=>{if(document.getElementById("u13tback"))return;const d=document.createElement("div");d.id="u13tback";
  d.style.cssText="position:sticky;top:0;z-index:70;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 14px;padding-top:calc(8px + env(safe-area-inset-top,0px));background:#004AAD;color:#fff;font-size:14px";
  d.innerHTML='<span>Du siehst gerade einen Link wie Spieler und Eltern.</span><button type="button" style="flex:none;border:0;border-radius:99px;padding:6px 14px;background:#fff;color:#004AAD;font:inherit;font-weight:600;cursor:pointer">Zur Trainer-Ansicht</button>';
  d.querySelector("button").onclick=()=>{location.replace(location.pathname)};document.body.insertAdjacentElement("afterbegin",d)});
if(VS)document.addEventListener("DOMContentLoaded",()=>{const st=document.createElement("style");st.textContent="#u13vinst,#u13push,#u13tback{display:none!important}";document.head.appendChild(st);
  if(window.top===window){const d=document.createElement("div");d.style.cssText="padding:8px 14px;background:var(--ys,#fff7e0);color:var(--tx,#111);font-size:14px;text-align:center";d.textContent="Vorschau für Trainer · Eingaben werden nicht gespeichert";document.body.insertAdjacentElement("afterbegin",d)}});
{const mf=VS||IOS&&(EINKEY||SPKEY||MTKEY)?"":isViewerHash?(IOS?"":"manifest-link.webmanifest"):"manifest.webmanifest";   /* App-Datei steht deshalb nicht fest in index.html */
  if(mf){const l=document.createElement("link");l.rel="manifest";l.href=mf;document.head.appendChild(l)}}
const cfgOk=()=>!!(CFG.apiKey&&CFG.projectId&&CFG.authDomain&&!/DEIN|EINTRAGEN|XXXX/i.test(CFG.apiKey+CFG.projectId));
const E=(s)=>String(s==null?"":s).replace(/[&<>"]/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clean=(o)=>o==null?o:JSON.parse(JSON.stringify(o));

/* ---------- Download: Datei direkt speichern ---------- */
const MIME={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",json:"application/json",zip:"application/zip",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
function nativeSave(o){
  const name=o.filename,data=o.data,ext=String(name).split(".").pop().toLowerCase();
  const blob=data instanceof Blob?data:new Blob([data],{type:MIME[ext]||"application/octet-stream"});
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.style.display="none";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},5000);return Promise.resolve();
}

/* ---------- Öffentliche Link-Fächer lesen (ohne Anmeldung, ohne Firebase-Bibliothek) ---------- */
/* Allererstes Öffnen: der Gerätespeicher (sw.js) ist noch nicht aktiv. Sobald er läuft, die Fächer noch einmal holen, damit der Link ab dem zweiten Öffnen auch ohne Netz geht. */
const gelesen=new Set();let ersteP=null;
const erstMerken=()=>{const SW=navigator.serviceWorker;if(ersteP||!SW||!SW.addEventListener||SW.controller||VS)return;ersteP=1;SW.addEventListener("controllerchange",()=>{gelesen.forEach((id)=>{restDoc(id).catch(()=>{})})},{once:true})};
async function restDoc(id){
  gelesen.add(id);
  const url="https://firestore.googleapis.com/v1/projects/"+encodeURIComponent(CFG.projectId)+"/databases/(default)/documents/pub/"+encodeURIComponent(id)+"?key="+encodeURIComponent(CFG.apiKey);
  const r=await fetch(url);
  if(r.status===404)return null;
  if(!r.ok)throw new Error("http "+r.status);
  const j=await r.json(),o={};
  Object.keys(j.fields||{}).forEach((k)=>{const v=j.fields[k];o[k]=v.stringValue!=null?v.stringValue:v.integerValue!=null?+v.integerValue:v.booleanValue!=null?v.booleanValue:null});
  return o;
}
async function restBlob(id){
  const m=await restDoc(id);if(!m||typeof m.b!=="string")return null;
  let b=m.b;for(let i=1;i<(m.n||1);i++){const c=await restDoc(id+"~"+i);if(!c)return null;b+=c.b}
  return b;
}
/* ---------- Scouting-Eingabe ohne Anmeldung: nur Schreiben in den Posteingang, abgesichert durch den geheimen Schlüssel im Link ---------- */
const FSB=()=>"https://firestore.googleapis.com/v1/projects/"+encodeURIComponent(CFG.projectId)+"/databases/(default)/documents/";
function toFs(v){if(v==null)return{nullValue:null};if(typeof v==="boolean")return{booleanValue:v};if(typeof v==="number")return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};if(Array.isArray(v))return{arrayValue:{values:v.map(toFs)}};if(typeof v==="object"){const f={};Object.keys(v).forEach((k)=>{f[k]=toFs(v[k])});return{mapValue:{fields:f}}}return{stringValue:String(v)}}
const scoutGet=async()=>{let aus=false;try{const m=await restDoc("scout_"+skt());aus=!!(m&&m.aus)}catch(e){}return{exists:true,data:()=>({kaderAus:aus})}};
window.__scoutDb=()=>scoutDb;
const kjCache={t:0,v:null};
async function kjAll(){
  if(kjCache.v&&Date.now()-kjCache.t<3e5)return kjCache.v;
  const idx=await restDoc("kj_idx"),tids=((idx&&idx.t)||"").split(",").filter(Boolean),out={};
  let bad=0;await Promise.all(tids.map(async(t)=>{try{const j=await restDoc("kj_"+t);if(j&&j.j)out[t]=String(j.j).split(",").filter(Boolean)}catch(e){bad++}}));
  if(!bad&&Object.keys(out).length){kjCache.v=out;kjCache.t=Date.now()}return out}   /* Fehlgeschlagene Abrufe nicht zwischenspeichern, sonst bleibt die Jahrgangsliste fünf Minuten leer */
window.__clubYears=async()=>{try{const a=await kjAll(),s=new Set();Object.keys(a).forEach((t)=>a[t].forEach((y)=>s.add(y)));return Array.from(s).sort().reverse()}catch(e){return[]}};
async function postInbox(coll,id,f){
  const r=await fetch(FSB()+coll+"?documentId="+encodeURIComponent(id)+"&key="+encodeURIComponent(CFG.apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
  if(r.status===409)return;
  if(!r.ok)throw{code:r.status===403?"permission-denied":"http-"+r.status}}
const scoutDb={doc:()=>({get:scoutGet}),collection:(c)=>({doc:(id)=>({get:scoutGet,set:async(o)=>{
  if(c!=="kinbox")throw{code:"unsupported"};
  if(skt()==="club"){
    /* Vereinsweiter Link: Kopien in den Eingang aller Mannschaften, deren Kaderplanung den Jahrgang umfasst; sonst in den allgemeinen Eingang */
    const m=/(19|20)\d\d/.exec(String(o.geb||"")),jg=m?[m[0]]:(o.jg||[]).map(String).filter((y)=>/^(19|20)\d\d$/.test(y)).slice(0,5);
    const all=await kjAll(),tg=Object.keys(all).filter((t)=>jg.some((y)=>all[t].indexOf(y)>=0));
    const rec={...o,jg,gid:o.gid||o.id},f={};Object.keys(rec).forEach((k)=>{f[k]=toFs(rec[k])});
    const dest=tg.length?tg:["club"];
    for(const t of dest)await postInbox(t+"__kinbox",id,f);
    return}
  const f={};Object.keys(o).forEach((k)=>{f[k]=toFs(o[k])});
  await postInbox(skt()+"__kinbox",id,f)}})})};
/* Kurzlinks: Passwort-Paket lesen und (mit Nachweis des alten Passworts) ersetzen, ohne Anmeldung */
{const hd={"Content-Type":"application/json"},K=()=>"key="+encodeURIComponent(CFG.apiKey),fail=(r)=>{throw{code:r.status===403?"permission-denied":"http-"+r.status}};
window.__kurzNet={
  get:(aid)=>restDoc(aid),
  async setPw(aid,t,o){
    let r=await fetch(FSB()+"aliasin/"+encodeURIComponent(aid)+"?"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:{t:{stringValue:t}}})});if(!r.ok)fail(r);
    r=await fetch(FSB()+"pub/"+encodeURIComponent(aid)+"?updateMask.fieldPaths=s&updateMask.fieldPaths=w&updateMask.fieldPaths=v&currentDocument.exists=true&"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:{s:{stringValue:o.s},w:{stringValue:o.w},v:{integerValue:String(o.v|0)}}})});
    fetch(FSB()+"aliasin/"+encodeURIComponent(aid)+"?"+K(),{method:"DELETE"}).catch(()=>{});
    if(!r.ok)fail(r)}};}
/* Spielerlink ohne Anmeldung: Aufgaben abhaken und Antworten (geheimer Pfad, Antworten verschlüsselt). Gleiche Schnittstelle wie in der Mannschafts-App. */
{const hd={"Content-Type":"application/json"},K=()=>"key="+encodeURIComponent(CFG.apiKey),P=(p)=>p.split("/").map(encodeURIComponent).join("/"),fail=(r)=>{throw{code:r.status===403?"permission-denied":"http-"+r.status}};
const fromFs=(v)=>v.stringValue!=null?v.stringValue:v.integerValue!=null?+v.integerValue:v.doubleValue!=null?v.doubleValue:v.booleanValue!=null?v.booleanValue:v.timestampValue!=null?v.timestampValue:null;
window.__vidNet={
  async list(path){const out=[];let tok="";
    do{const r=await fetch(FSB()+P(path)+"?pageSize=300&"+K()+(tok?"&pageToken="+encodeURIComponent(tok):""));if(r.status===404)return out;if(!r.ok)fail(r);const j=await r.json();
      (j.documents||[]).forEach((x)=>{const o={id:x.name.split("/").pop()},F=x.fields||{};Object.keys(F).forEach((k)=>{o[k]=fromFs(F[k])});if(F.at&&F.at.timestampValue!=null){o.server=true;o.at=new Date(F.at.timestampValue).toISOString()}out.push(o)});tok=j.nextPageToken||""}while(tok&&out.length<3000);
    return out},
  async create(coll,id,obj,ts){const f={};Object.keys(obj).forEach((k)=>{f[k]=toFs(obj[k])});if(ts)f.at={timestampValue:new Date().toISOString()};
    const r=await fetch(FSB()+P(coll)+"?documentId="+encodeURIComponent(id)+"&"+K(),{method:"POST",headers:hd,body:JSON.stringify({fields:f})});if(!r.ok)fail(r)},
  async update(path,obj){const ks=Object.keys(obj),f={};ks.forEach((k)=>{f[k]=toFs(obj[k])});
    const r=await fetch(FSB()+P(path)+"?"+ks.map((k)=>"updateMask.fieldPaths="+encodeURIComponent(k)).join("&")+"&currentDocument.exists=true&"+K(),{method:"PATCH",headers:hd,body:JSON.stringify({fields:f})});if(!r.ok)fail(r)}};}
/* Vorschau: Lesen wie gewohnt, Eingaben bleiben nur in diesem Fenster */
if(VS){const real=window.__vidNet,S={};window.__vidNet={
  async list(p){const a=await real.list(p),loc=S[p]||[];return a.filter((x)=>!loc.some((y)=>y.id===x.id)).concat(loc.map((x)=>({...x})))},
  async create(c,id,o){const L=S[c]=(S[c]||[]).filter((x)=>x.id!==id);L.push({...o,id,at:new Date().toISOString(),server:true})},
  async update(p,o){const q=p.split("/"),id=q.pop(),c=q.join("/"),L=S[c]=S[c]||[],x=L.find((y)=>y.id===id);if(x)Object.assign(x,o)}};
  window.__kurzNet={get:async()=>null,setPw:async()=>{}}}
/* Eigentraining: verschlüsselte Datei (pub/f_<mannschaft>_<id>) */
window.__webFile=(fid)=>{const tt=String(window.__KTID||TQ).toLowerCase().replace(/[^a-z0-9]/g,"");return/^[0-9a-f]{24}$/.test(fid)&&tt?restBlob("f_"+tt+"_"+fid):Promise.resolve(null)};
window.__webSnap=async function(pid){
  if(!cfgOk())throw new Error("config");
  const sp=String(pid).split("~"),tt=(sp.length>1?sp[0]:(window.__KTID||TQ)).toLowerCase().replace(/[^a-z0-9]/g,""),pp=sp.length>1?sp[1]:String(pid);
  const x=XIDS.indexOf(pp)>=0,[b,bg]=await Promise.all([restBlob((x?"x_":"p_")+tt+"_"+pp),restDoc("bg_"+tt).catch(()=>null)]),s={p:{},x:{}};
  erstMerken();
  if(b)(x?s.x:s.p)[pid]=b;
  if(bg)s.bg={L:bg.L||"",D:bg.D||"",i:bg.i||""};
  return s;
};

/* ---------- Anmeldung ---------- */
let fb=null,fs=null,auth=null;
/* Gemeinsames Gerät: nichts dauerhaft speichern (Anmeldung gilt nur bis zum Schließen, kein Offline-Speicher). Abmelden räumt immer auf. */
const SHARED=(()=>{try{return localStorage.getItem("u13shared")==="1"}catch(e){return false}})();
async function wipeLocal(){
  try{await fs.terminate()}catch(e){}
  try{await fs.clearPersistence()}catch(e){}
  try{Object.keys(localStorage).filter((k)=>/^(u13v:|u13rolle$|u13role$|u13kz\.|u13wer\.|u13kpid$|u13uid$|u13at$|u13vstart$)/.test(k)).forEach((k)=>localStorage.removeItem(k))}catch(e){}
}
async function signOutClean(){try{await auth.signOut()}catch(e){}await wipeLocal();location.reload()}

/* Firebase-Bausteine: gleichzeitig laden, ausgeführt wird in dieser Reihenfolge. Beginnt schon, während die Seite noch gelesen wird. */
let sdkP=null;const sdkLaden=()=>sdkP||(sdkP=Promise.all(["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"].map((f)=>loadScript(SDK+f))));
if(!window.__DEMO&&cfgOk()&&!isViewerHash&&!isScout)sdkLaden().catch(()=>{});
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.async=false;s.onload=res;s.onerror=()=>rej(new Error("Konnte "+src+" nicht laden"));document.head.appendChild(s)})}
/* ===== Anmeldefenster (beide Apps) =====
   build_web.py setzt diese Datei in web.js an der Stelle ANMELDEN ein. Hier liegen das Aussehen (Spielfeld in den App-Farben) und alle Wege:
   Start (zwei Knöpfe) → mit Google | mit E-Mail (Anmelden, neues Passwort) | Konto anlegen (Passwort zweimal).
   overlay() benutzen auch die Hinweise danach (Bestätigen, Nicht freigegeben, „Wer bist du?“ …). */
const anD="--e:#FF7373;--fl:#30343c;--rd:#2C2F36";
const CSS='#u13login{position:fixed;inset:0;z-index:9999;overflow:auto;overscroll-behavior:contain;background:var(--bg,#F2F5FA);color:var(--tx,#000);font:400 16px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;--e:#D61F1F;--fl:#CBD5E5;--rd:#C9D1DE;--p:var(--ac,#004AAD);--k:var(--bt,var(--ac,#004AAD));--f:var(--card,#fff);--m:var(--mu,#596273);--l:var(--ln,#DDE3EE)}'
+'@media(prefers-color-scheme:dark){html:not([data-theme="light"]) #u13login{'+anD+'}}html[data-theme="dark"] #u13login{'+anD+'}'
+'#u13login *{box-sizing:border-box}#u13login [hidden]{display:none!important}'
+'#u13login .lc{position:relative;display:flex;flex-direction:column;width:100%;max-width:390px;min-height:100%;margin:0 auto;padding:calc(24px + env(safe-area-inset-top,0px)) 24px calc(24px + env(safe-area-inset-bottom,0px))}'
+'#u13login h1{font-size:30px;font-weight:800;line-height:1.1;letter-spacing:-.03em;margin:0;color:inherit;overflow-wrap:anywhere}'
+'#u13login .lgz{display:block;width:var(--w,52px);height:var(--w,52px);flex:none;border-radius:50%}'
+'#u13login .mk{display:flex;align-items:center;gap:14px;margin:0 0 24px}#u13login .mk h1{flex:1;min-width:0}'
/* Knöpfe und Felder */
+'#u13login button{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:54px;margin:0 0 12px;padding:8px 16px;font:inherit;font-size:17px;font-weight:600;line-height:1.25;border-radius:16px;border:0;box-shadow:inset 0 0 0 1px var(--l);background:var(--f);color:inherit;cursor:pointer}'
+'#u13login button.pr{background:var(--p);color:#fff;box-shadow:none}#u13login button:disabled,#u13login button.aus{opacity:.45;cursor:default}'
+'#u13login button.ln{display:inline-flex;width:auto;min-height:44px;margin:0;padding:0 2px;background:none;box-shadow:none;color:var(--k);font-size:16px}#u13login button.li{width:100%}'
+'#u13login :is(button,input):focus-visible{outline:2px solid var(--p);outline-offset:2px}'
+'#u13login input{width:100%;min-height:54px;margin:0 0 12px;padding:10px 16px;font:inherit;font-size:17px;color:inherit;background:var(--f);border:0;border-radius:16px;box-shadow:inset 0 0 0 1px var(--l)}'
+'#u13login .sb{display:block;height:auto;max-height:none;overflow:visible;border-radius:0;background:none;border:0;padding:0;color:var(--m);font-size:15px;line-height:1.45;margin:0 0 16px}'   /* .sb ist in der App ein Balken (feste Höhe), hier normaler Text */
+'#u13login .ms{min-height:22px;font-size:15px;font-weight:500;margin:4px 2px 10px}#u13login.an .ms:empty{min-height:0;margin:0}#u13login .ms.er{color:var(--e)}#u13login .ms.ok{color:var(--g,#22A06B)}'
/* Anmelden: Felder mit Beschriftung im Feld */
+'#u13login .an-kz{display:flex;margin:0 0 12px -14px}#u13login .an-kz button{width:48px;min-height:48px;margin:0;padding:0;background:none;box-shadow:none}'
+'#u13login .fe{position:relative;margin:0 0 12px}#u13login .fe label{position:absolute;left:16px;top:9px;font-size:13px;line-height:1.4;color:var(--m);pointer-events:none}'
+'#u13login .fe input{height:60px;margin:0;padding:24px 16px 6px;font-weight:500}#u13login .fe.au input{padding-right:56px}#u13login .fe input:focus{outline:0;box-shadow:inset 0 0 0 2px var(--p)}#u13login .fe.er input{box-shadow:inset 0 0 0 2px var(--e)}'
+'#u13login .fx{margin:7px 2px 0;color:var(--e);font-size:15px;font-weight:500}#u13login .fx:empty{display:none}#u13login #lf.im{margin:-6px 0 6px 2px;padding:0}'
+'#u13login button.auge{position:absolute;right:4px;top:6px;width:48px;min-height:48px;margin:0;padding:0;background:none;box-shadow:none;color:var(--m)}#u13login .hak{position:absolute;right:17px;top:18px;color:#22A06B}'
+'#u13login .sw{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;margin:0 2px 14px;font-size:16px;font-weight:500;cursor:pointer}'
+'#u13login .sw input{appearance:none;-webkit-appearance:none;position:relative;flex:none;width:50px;height:30px;min-height:0;margin:0;padding:0;border-radius:15px;background:#8A93A3;box-shadow:none;cursor:pointer;transition:background .15s}#u13login .sw input:after{content:"";position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:50%;background:#fff;transition:transform .15s}#u13login .sw input:checked{background:var(--p)}#u13login .sw input:checked:after{transform:translateX(20px)}@media(prefers-reduced-motion:reduce){#u13login .sw input,#u13login .sw input:after{transition:none}}'
/* Start: Zeichen im Anstoßkreis, unten die Knöpfe */
+'#u13login.start .lc{max-width:none;overflow:hidden;align-items:center}#u13login.start .kf{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(56px,20vh,172px) 0 32px;text-align:center}'
+'#u13login.start .lz{position:relative;--w:132px;display:grid;place-items:center}#u13login.start .lz:before{content:"";position:absolute;width:236px;height:236px;border-radius:50%;border:2px solid var(--fl);background:var(--bg,#F2F5FA);z-index:1}#u13login.start .lgz,#u13login.start h1,#u13login.start .un{position:relative;z-index:2}'
+'#u13login.start h1{font-size:32px;margin:76px 0 0}#u13login.start .un{width:100%;max-width:342px}'
+'#u13login .lz .tb{display:none}'
+'#u13login .feld,#u13login .feldq{display:none;color:var(--fl);pointer-events:none}#u13login.start .lz .feld{display:block;position:absolute;left:50%;top:50%;height:max(118vh,160vw);width:auto;max-width:none;transform:translate(-50%,-50%)}'
+'#u13login .un button:not(.ln){justify-content:flex-start;gap:14px;padding:8px 14px 8px 20px}#u13login .un .tl{flex:1;text-align:left}#u13login .un svg{flex:none}#u13login button.go{background:#fff;color:#1f1f1f;box-shadow:inset 0 0 0 1px var(--rd)}'
+'#u13login .chz{font-size:14px;font-weight:600;line-height:30px;padding:0 12px;border-radius:15px;background:#E6EEFA;color:#004AAD}#u13login .pr .chz{background:#ffffff2e;color:#fff}'
+'@media(max-width:699px) and (max-height:640px){#u13login.start .lz{--w:96px}#u13login.start .lz:before{width:170px;height:170px}#u13login.start .kf{padding:44px 0 20px}#u13login.start h1{font-size:28px;margin-top:50px}}'
/* Tablet und Computer: alles in der Mitte, dahinter das Spielfeld mit großem Anstoßkreis */
+'@media(min-width:700px){#u13login .lc,#u13login.start .lc{max-width:400px;justify-content:center;padding-left:0;padding-right:0;overflow:visible}#u13login.start .kf{flex:none;padding:0 0 34px}#u13login.start .lz{--w:124px}#u13login.start .lz:before,#u13login.start .lz .feld{display:none}#u13login.start h1{margin-top:22px}#u13login.start .un{max-width:none}'
+'#u13login:not(.an) .lc{min-height:0;max-width:460px;margin:max(24px,8vh) auto;padding:32px;background:var(--f);border-radius:28px;box-shadow:inset 0 0 0 1px var(--l)}#u13login:not(.an) :is(input,button:not(.pr,.ln)){background:var(--bg,#F2F5FA)}}'
+'@media(min-width:700px) and (min-height:760px){#u13login.an{background-image:radial-gradient(circle at 50% 50%,var(--bg,#F2F5FA) 348px,var(--fl) 349px,var(--fl) 350px,transparent 351px)}#u13login.an>.feldq{display:block;position:fixed;inset:0;width:100%;height:100%;z-index:0}#u13login.an>.kreis{position:fixed;left:50%;top:50%;width:700px;height:700px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--fl);background:var(--bg,#F2F5FA)}#u13login.an .lc{z-index:1}}'
+'@media(min-width:700px) and (min-height:760px) and (orientation:portrait){#u13login.an>.feldq{display:none}#u13login.an>.feld{display:block;position:fixed;inset:0;width:100%;height:100%}}'
+'#u13login input[type=checkbox]:not([id=lsh],[data-r],[data-t],[data-alle],#ivs){width:20px;height:20px;min-height:0;margin:0;flex:none;box-shadow:none}'
+'#u13login .iv0{font-size:22px;font-weight:700;letter-spacing:-.01em;margin:0 0 2px}#u13login .ivh{font-weight:600;margin:18px 0 8px}#u13login label.ivh{display:block}#u13login .ivh small{font-weight:400;color:var(--m);font-size:13px}'
+'#u13login .ivk{display:flex;flex-wrap:wrap;gap:8px}#u13login .ivk label{position:relative;display:block;cursor:pointer}#u13login .ivk input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}'
+'#u13login .ivk span{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 15px;border-radius:99px;background:var(--f);border:1px solid var(--l);font-weight:500}#u13login .ivk.t span{min-width:54px;padding:0 10px}#u13login .ivk input:checked+span{background:var(--p);border-color:var(--p);color:#fff;font-weight:700}#u13login .ivk input:focus-visible+span{outline:2px solid var(--p);outline-offset:2px}'
+'#u13login .ivx{display:flex!important;margin:6px auto 0!important}'
/* Postfach, Warten auf die Freigabe, „Zuerst die App“ */
+'#u13login.start.mi h1{font-size:28px}#u13login .et{margin:10px auto 0;max-width:310px;color:var(--m);font-size:17px;line-height:1.45;overflow-wrap:anywhere}#u13login.mi .un button{justify-content:center}'
+'#u13login .es{width:min(290px,100%);margin:20px auto 0;text-align:left}#u13login .es div{display:flex;align-items:center;gap:14px;min-height:44px;font-size:17px;font-weight:500;line-height:1.3}#u13login .es i{width:28px;height:28px;border-radius:50%;flex:none;display:grid;place-items:center;background:#22A06B;color:#fff}#u13login .es .j{font-weight:700}#u13login .es .j i{background:none;border:3px solid var(--l);border-top-color:var(--p);animation:anDreh 1.1s linear infinite}@keyframes anDreh{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){#u13login .es .j i{animation:none}}'
+'#u13login.ap .lc{padding-top:calc(72px + env(safe-area-inset-top,0px))}#u13login.ap .mk{margin:0 0 6px}#u13login.ap .et{margin:0 0 14px;max-width:none}#u13login .aps div{display:flex;align-items:center;gap:16px;min-height:76px;padding:8px 0;font-size:17px;line-height:1.4}#u13login .aps div+div{border-top:1px solid var(--l)}#u13login .aps i{width:48px;height:48px;border-radius:14px;flex:none;display:grid;place-items:center;background:var(--f);color:var(--k);box-shadow:inset 0 0 0 1px var(--l)}#u13login.ap .un{margin-top:auto;padding-top:24px}#u13login.ap .un button{justify-content:center}'
+'@media(max-width:359px){#u13login .un button:not(.ln){font-size:16px;gap:10px;padding:8px 10px 8px 14px}}'
+'#u13out{margin-left:10px;font:inherit;font-size:13px;padding:3px 9px;border-radius:8px;border:1px solid var(--ln,#e5e7eb);background:var(--card,#fff);color:var(--tx,#1c1f24);cursor:pointer;vertical-align:middle}';
const ERR={"auth/invalid-credential":"E-Mail oder Passwort stimmt nicht.","auth/wrong-password":"E-Mail oder Passwort stimmt nicht.","auth/invalid-login-credentials":"E-Mail oder Passwort stimmt nicht.","auth/user-not-found":"E-Mail oder Passwort stimmt nicht.","auth/invalid-email":"Diese E-Mail-Adresse ist ungültig.","auth/email-already-in-use":"Zu dieser E-Mail gibt es schon ein Konto. Bitte anmelden.","auth/weak-password":"Das Passwort ist zu schwach (mindestens 10 Zeichen, am besten mehrere Wörter).","auth/too-many-requests":"Zu viele Versuche. Bitte kurz warten und erneut versuchen.","auth/network-request-failed":"Keine Verbindung zum Server.","auth/popup-closed-by-user":"Die Anmeldung wurde abgebrochen.","auth/cancelled-popup-request":"Die Anmeldung wurde abgebrochen.","auth/unauthorized-domain":"Diese Internetadresse ist in Firebase noch nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains).","auth/operation-not-allowed":"Diese Anmeldeart ist in Firebase noch nicht eingeschaltet.","auth/missing-password":"Bitte das Passwort eintragen.","auth/missing-email":"Bitte die E-Mail-Adresse eintragen."};
const errTxt=(e)=>ERR[e&&e.code]||("Das hat nicht geklappt"+(e&&(e.code||e.message)?" ("+(e.code||e.message)+")":"")+".");
const anLogo='<img class="lgz" src="icon-512.png" alt="">',anName=nmWeb;
if(cfgOk()&&!isViewerHash&&!isScout)new Image().src="icon-512.png";   /* Wappen schon laden, damit es mit der Anmeldeseite da ist */
const anSvg=(p,g,w)=>'<svg viewBox="0 0 24 24" width="'+g+'" height="'+g+'" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const anG='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.9 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const anFeld='<svg class="feld" viewBox="0 0 680 1050" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M20 20H660V1030H20zM20 525H660M138 20V185H542V20M248 20V75H432V20M267 185a92 92 0 0 0 146 0"/><path class="tb" d="M138 1030V865H542V1030M248 1030V975H432V1030M267 865a92 92 0 0 1 146 0"/></svg>';
const anFeldq='<svg class="feldq" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M28 28H1412V872H28zM720 28V872M28 200H238V700H28M28 330H98V570H28M1412 200H1202V700H1412M1412 330H1342V570H1412M238 372a110 110 0 0 1 0 156M1202 372a110 110 0 0 0 0 156"/></svg>';
let ov=null;
const laedtWeg=()=>document.documentElement.classList.remove("laedt","lohne");   /* Anmeldung, Hinweis oder Konto-Ansicht statt der grauen Vorschau */
/* art: "" = Hinweis mit Kopf (Zeichen und Name), "an" = Anmeldeseite, "an start" = erste Seite */
function overlay(html,art){
  laedtWeg();
  if(!document.getElementById("u13css")){const st=document.createElement("style");st.id="u13css";st.textContent=CSS;document.head.appendChild(st)}
  if(!ov){ov=document.createElement("div");ov.id="u13login";(document.body||document.documentElement).appendChild(ov)}
  ov.className=art||"";
  ov.innerHTML=(art?anFeld+anFeldq+'<div class="kreis"></div>':"")+'<div class="lc">'+(art?"":'<div class="mk"><h1>'+anName()+'</h1>'+anLogo+'</div>')+html+"</div>";ov.scrollTop=0;return ov;
}
const hideOverlay=()=>{if(ov){ov.remove();ov=null}};
function showSetup(){overlay('<div class="ms er">Die Verbindung zu Firebase ist noch nicht eingerichtet.</div><p class="sb">Bitte die Datei <b>firebase-config.js</b> mit den Werten aus dem Firebase-Projekt ausfüllen (siehe Anleitung) und die Dateien erneut hochladen.</p>')}
const anHk=anSvg('<path d="m5 12.500 4.500 4.500L19 7.500"/>',16,3.2);
/* Mit Einladung hier (Verein, Spieler oder Mannschaft): Die meisten brauchen zuerst ein Konto */
const anEinl=()=>!!(einKey()||kKey("vsp",SPKEY)||kKey("vmt",MTKEY));
/* Seite mit dem Wappen im Anstoßkreis, darunter Überschrift und Text, unten die Knöpfe */
const anMitte=(t,html,un)=>overlay('<div class="kf"><div class="lz">'+anFeld+anLogo+'</div><h1>'+t+'</h1>'+html+'</div><div class="un">'+un+'</div>',"an start mi");
/* Zuerst die App (Handy, Einladungslink, noch nicht angemeldet): Das iPhone übernimmt die Anmeldung aus dem Browser nicht in die App */
const anApp=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&anEinl()&&!STANDALONE()&&!anInApp()&&!anGeteilt()&&anLs("vappx")!=="1"&&!anLs("u13letzt");
function showApp(){return new Promise((res)=>{
  const z=(p,t)=>'<div><i>'+anSvg(p,26,1.8)+'</i><span>'+t+'</span></div>',P={teil:'<path d="M12 14.500V3.500M8 7l4-3.500L16 7M7 11H5.500v9.500h13V11H17"/>',plus:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>',haus:'<path d="M4 11.500 12 4.500l8 7M6 10v9.500h12V10"/>',mehr:'<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3"/>'},auf=z(P.haus,"Die App vom Startbildschirm öffnen und dort anmelden");
  const o=overlay('<div class="mk"><h1>Zuerst die App</h1>'+anLogo+'</div><p class="et">Dann meldest du dich nur einmal an.</p><div class="aps"></div><div class="un"><button type="button" class="pr" id="apin" hidden>App installieren</button><button type="button" class="ln li" id="apw">Im Browser weitermachen</button></div>',"an ap"),b=o.querySelector("#apin");
  const mal=()=>{b.hidden=!instEv;o.querySelector(".aps").innerHTML=(IOS?z(P.teil,"Auf <b>Teilen</b> tippen, bei neueren iPhones vorher unten auf <b>•••</b>")+z(P.plus,"<b>Zum Home-Bildschirm</b> wählen, dann <b>Hinzufügen</b>")
    :instEv?z(P.plus,"Unten auf <b>App installieren</b> tippen und bestätigen"):z(P.mehr,"Oben rechts auf <b>⋮</b> tippen")+z(P.plus,"<b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> wählen"))+auf};
  mal();window.addEventListener("u13inst",mal);
  b.onclick=async()=>{const ev=instEv;if(!ev)return;try{await ev.prompt();const w=await ev.userChoice;if(w&&w.outcome==="accepted"){b.hidden=true;o.querySelector(".aps").innerHTML=auf}else{instEv=null;mal()}}catch(e){instEv=null;mal()}};
  o.querySelector("#apw").onclick=()=>{anLs("vappx","1");anLs("u13appw",Date.now()+".1");window.removeEventListener("u13inst",mal);res()}})}
/* Warten auf die Freigabe. L: was schon erledigt ist, wer: wer noch freigibt, kn: [Text, Aktion] */
function showWarten(name,L,wer,kn){const vn=String(name||"").trim().split(/\s+/)[0];
  const o=anMitte("Gleich geht’s los"+(vn?", "+E(vn):""),'<div class="es" role="status">'+L.map((t)=>'<div><i>'+anHk+'</i><span>'+E(t)+'</span></div>').join("")+'<div class="j"><i></i><span>'+E(wer)+' gibt frei</span></div></div>','<button type="button" class="ln li" id="warb">'+kn[0]+'</button>');
  o.querySelector("#warb").onclick=kn[1];return o}
function showVerify(user){
  /* Sieht selbst nach (alle 4 Sekunden und beim Zurückkehren), ob der Link in der E-Mail angetippt wurde */
  return new Promise((res)=>{
    const o=anMitte("Schau in dein Postfach",'<p class="et">Tippe in der E-Mail an <b>'+E(user.email)+'</b> auf den Link. Hier geht es dann von allein weiter.</p>','<div class="ms" id="vm" role="alert" style="text-align:center"></div><button type="button" id="vre">Noch einmal senden</button><button type="button" class="ln li" id="vso">Andere E-Mail-Adresse</button>'),m=o.querySelector("#vm");
    let fertig=false,laeuft=false;
    const nach=async()=>{if(fertig||laeuft||document.hidden)return;laeuft=true;try{await user.reload();const u=auth.currentUser;if(u&&u.emailVerified&&!fertig){await u.getIdToken(true);fertig=true;clearInterval(t);document.removeEventListener("visibilitychange",nach);res()}}catch(e){}laeuft=false};
    const t=setInterval(nach,window.__VWAIT||4000);document.addEventListener("visibilitychange",nach);
    o.querySelector("#vre").onclick=async()=>{const b=o.querySelector("#vre");b.disabled=true;try{await user.sendEmailVerification();m.className="ms ok";m.textContent="Gesendet. Schau auch im Spam-Ordner nach."}catch(e){m.className="ms er";m.textContent=errTxt(e)}b.disabled=false};
    o.querySelector("#vso").onclick=()=>{fertig=true;clearInterval(t);signOutClean()};
  });
}
/* „Angemeldet bleiben“ aus = Gemeinsames Gerät (u13shared), siehe SHARED. „Zuletzt“ (u13letzt: google | mail) merkt sich das Gerät nur, wenn man angemeldet bleibt; ein Name oder eine Adresse wird nie gemerkt */
const anLs=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}return null};
const anGeteilt=()=>anLs("u13shared")==="1";
const anInApp=()=>{const ua=navigator.userAgent||"";return/FBAN|FBAV|Instagram|WhatsApp|Snapchat|TikTok|musical_ly|Line\/|GSA\//i.test(ua)||(/iPhone|iPad|iPod/.test(ua)&&!/Safari\//.test(ua)&&navigator.standalone!==true)||/; wv\)/.test(ua)};
function showLogin(){
  if(window.__googleVor)window.__googleVor();
  return new Promise((res)=>{
    let o,mail="",weg="",arbeit=Promise.resolve(),drin=false;
    const q=(s)=>o.querySelector(s);
    const msg=(t,k)=>{const m=q("#lm");m.className="ms"+(k?" "+k:"");m.textContent=t||""};
    const busy=(b)=>o.querySelectorAll("button").forEach((x)=>{x.disabled=b});
    const run=(f)=>{const s=o.firstChild;busy(true);msg("");const p=(async()=>{try{await f()}catch(e){if(o.firstChild===s)fehler(e)}if(!drin)busy(false)})();arbeit=p;return p};
    /* Fehler direkt am Feld (id des Eingabefelds), sonst über den Knöpfen */
    const feld=(id,t)=>{const i=q(id),f=i.closest(".fe");f.classList.toggle("er",!!t);f.querySelector(".fx").textContent=t||"";i.setAttribute("aria-invalid",t?"true":"false");return i};
    const fehler=(e)=>{const c=String(e&&e.code||""),wo=/invalid-email|missing-email|already-in-use/.test(c)?"#le":/credential|password|user-not-found/.test(c)?"#lp":"";
      if(wo&&o.querySelector(wo)){feld(wo,errTxt(e));if(/credential|wrong-password|user-not-found/.test(c))pwNeu(true);setTimeout(()=>{if(!drin)q(wo)&&q(wo).focus()},0)}else msg(errTxt(e),"er")};
    /* „Passwort vergessen?“ steht unten; nach einem falschen Passwort rückt der Knopf als „Neues Passwort schicken“ direkt unter das Feld */
    const pwNeu=(an)=>{const b=q("#lf");if(!b)return;b.classList.toggle("im",an);b.classList.toggle("li",!an);b.textContent=an?"Neues Passwort schicken":"Passwort vergessen?";if(an)q("#lp").closest(".fe").after(b);else q("form").append(b)};
    const fe=(id,l,x,mehr)=>'<div class="fe'+(mehr?" au":"")+'"><label for="'+id+'">'+l+'</label><input id="'+id+'" '+x+' aria-describedby="'+id+'x">'+(mehr||"")+'<p class="fx" id="'+id+'x" role="alert"></p></div>';
    const auge='<button type="button" class="auge" id="lsp" aria-pressed="false" aria-label="Passwort anzeigen">'+anSvg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="zu" d="M4 20 20 4" hidden/>',22,1.8)+'</button>';
    const kopf=(t)=>'<div class="an-kz"><button type="button" id="anzu" aria-label="Zurück">'+anSvg('<path d="M15 5l-7 7 7 7"/>',24,2)+'</button></div><div class="mk"><h1>'+t+'</h1>'+anLogo+'</div>';
    const adr=()=>fe("le","E-Mail",'type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="200"');
    const seite=(html,art)=>{o=overlay(html,art);const z=q("#anzu");if(z)z.onclick=()=>{mail=q("#le").value;start()};
      const le=q("#le");if(le){le.value=mail;o.querySelectorAll(".fe input").forEach((i)=>i.addEventListener("input",()=>feld("#"+i.id,"")))}
      const a=q("#lsp");if(a)a.onclick=()=>{const an=q("#lp").type==="password";o.querySelectorAll("#lp,#lp2").forEach((i)=>{i.type=an?"text":"password"});a.setAttribute("aria-pressed",String(an));a.setAttribute("aria-label",an?"Passwort verbergen":"Passwort anzeigen");a.querySelector(".zu").toggleAttribute("hidden",!an)};
      if(le)(mail?q("#lp"):le).focus({preventScroll:true})};
    /* Google-Anmeldung nur als eigenes Fenster: In App-Fenstern (WhatsApp, Instagram …) geht das nicht, und der Umweg über eine Weiterleitung endet dort auf einer Fehlerseite („missing initial state“). Stattdessen erklären und den Link zum Kopieren anbieten */
    const inApp=anInApp;
    const gNo=()=>{const m=q("#lm");m.className="ms er";const sa=navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);m.innerHTML=(sa?"Die Anmeldung mit Google klappt in der App vom Startbildschirm nicht.":"Die Anmeldung mit Google klappt in diesem Fenster nicht (z. B. in WhatsApp).")+' Bitte melde dich mit E-Mail an. Oder öffne den Link in Safari oder Chrome.<button type="button" class="ln" id="lgk" style="display:flex">Link kopieren</button>';const k=m.querySelector("#lgk");k.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(location.href);ok=true}catch(e){}k.textContent=ok?"Kopiert. Jetzt Safari oder Chrome öffnen und oben einfügen.":location.href}};
    const start=()=>{const z=anGeteilt()?"":anLs("u13letzt"),ch=(w)=>z===w?'<span class="chz">Zuletzt</span>':"";const neu=!z&&anEinl();
      seite('<div class="kf"><div class="lz">'+anFeld+anLogo+'</div><h1>'+anName()+'</h1></div><div class="un"><div class="ms" id="lm" role="alert"></div>'
        +'<button type="button" class="go" id="lgoo">'+anG+'<span class="tl">Mit Google weiter</span>'+ch("google")+'</button>'+(neu?'<button type="button" class="pr" id="ankn">'+anSvg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>',22,2)+'<span class="tl">Konto anlegen</span></button><button type="button" class="ln li" id="anma">Ich habe schon ein Konto</button>':'<button type="button" class="pr" id="anma">'+anSvg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>',22,2)+'<span class="tl">Mit E-Mail weiter</span>'+ch("mail")+'</button><button type="button" class="ln li" id="ankn">Neu hier? Konto anlegen</button>')+'</div>',"an start");
      q("#lgoo").onclick=()=>run(async()=>{if(inApp()){gNo();return}weg="google";const p=new fb.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p)}catch(e){weg="";if(e&&/popup-blocked|operation-not-supported|web-storage-unsupported/.test(String(e.code))){gNo();return}throw e}});
      q("#anma").onclick=anmelden;q("#ankn").onclick=konto};
    const anmelden=()=>{
      seite(kopf("Anmelden")+'<form novalidate>'+adr()+fe("lp","Passwort",'type="password" autocomplete="current-password"',auge)
        +'<label class="sw"><span>Angemeldet bleiben</span><input type="checkbox" role="switch" id="lsh"></label><div class="ms" id="lm" role="alert"></div><button class="pr" id="li">Anmelden</button><button type="button" class="ln li" id="lf">Passwort vergessen?</button></form>',"an");
      q("form").onsubmit=(e)=>{e.preventDefault();mail=q("#le").value.trim();const pw=q("#lp").value;
        if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}if(!pw){feld("#lp",ERR["auth/missing-password"]).focus();return}
        feld("#le","");feld("#lp","");pwNeu(false);run(async()=>{weg="mail";try{await auth.signInWithEmailAndPassword(mail,pw)}catch(x){weg="";throw x}})};
      q("#lf").onclick=()=>{mail=q("#le").value.trim();if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}
        run(async()=>{try{await auth.sendPasswordResetEmail(mail)}catch(x){if(!/user-not-found/.test(String(x&&x.code)))throw x}feld("#lp","");pwNeu(false);msg("Die E-Mail für ein neues Passwort ist unterwegs. Schau auch im Spam-Ordner nach.","ok")})};
      const sh=q("#lsh");sh.checked=!anGeteilt();
      sh.onchange=()=>{anLs("u13shared",sh.checked?null:"1");if(!sh.checked)anLs("u13letzt",null);
        try{const P=fb.auth.Auth.Persistence;auth.setPersistence(sh.checked?P.LOCAL:P.SESSION).catch(()=>{})}catch(e){}}};
    const konto=()=>{
      seite(kopf("Konto anlegen")+'<form novalidate>'+adr()+fe("lp","Passwort (mindestens 10 Zeichen)",'type="password" autocomplete="new-password"',auge)+fe("lp2","Passwort wiederholen",'type="password" autocomplete="new-password"','<span class="hak" hidden>'+anSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',24,2.6)+'</span>')
        +'<div class="ms" id="lm" role="alert"></div><button class="pr aus" id="lr">Konto anlegen</button><button type="button" class="ln li" id="anhab">Ich habe schon ein Konto</button></form>',"an");
      const p1=q("#lp"),p2=q("#lp2"),lang=()=>p1.value.length>=10,gleich=()=>!!p2.value&&p1.value===p2.value,UN="Die Passwörter sind nicht gleich.",KZ="Bitte mindestens 10 Zeichen, am besten mehrere Wörter.";
      /* Beim Tippen: Haken, sobald beide gleich sind; der Fehler kommt erst, wenn der bisher getippte Anfang nicht mehr passt oder man das Feld verlässt */
      const sehen=()=>{q(".hak").hidden=!(lang()&&gleich());q("#lr").classList.toggle("aus",!(q("#le").value.trim()&&lang()&&gleich()));feld("#lp2",p2.value&&p1.value.indexOf(p2.value)!==0?UN:"")};
      [q("#le"),p1,p2].forEach((i)=>i.addEventListener("input",sehen));
      const raus=(i,f)=>i.addEventListener("blur",()=>setTimeout(()=>{if(i.isConnected&&document.activeElement!==i)f()},250));   /* kurz warten: sonst rutscht der Knopf unter dem Finger weg */
      raus(p1,()=>{if(p1.value&&!lang())feld("#lp",KZ)});raus(p2,()=>{if(p2.value&&!gleich())feld("#lp2",UN)});
      q("#anhab").onclick=()=>{mail=q("#le").value;anmelden()};
      q("form").onsubmit=(e)=>{e.preventDefault();mail=q("#le").value.trim();
        if(!mail){feld("#le",ERR["auth/missing-email"]).focus();return}
        if(!lang()){feld("#lp",p1.value?KZ:ERR["auth/missing-password"]).focus();return}
        if(!gleich()){feld("#lp2",p2.value?UN:"Bitte das Passwort noch einmal eintragen.").focus();return}
        const pw=p1.value;run(async()=>{weg="mail";let c;try{c=await auth.createUserWithEmailAndPassword(mail,pw)}catch(x){weg="";throw x}try{await c.user.sendEmailVerification()}catch(x){}})}};
    start();
    try{if(sessionStorage.getItem("u13expired")){sessionStorage.removeItem("u13expired");msg("Aus Sicherheitsgründen bitte neu anmelden.")}}catch(e){}
    const un=auth.onAuthStateChanged((u)=>{if(!u||drin)return;drin=true;un();busy(true);if(weg)anLs("u13letzt",anGeteilt()?null:weg);
      /* „Angemeldet bleiben“ umgestellt: Der Gerätespeicher ist schon anders gestartet. Einmal neu laden, die Anmeldung bleibt dabei erhalten */
      if(anGeteilt()!==SHARED)arbeit.then(()=>location.reload());else res()});
  });
}
   /* Anmeldefenster (overlay, showLogin, showVerify …): web/anmelden.js im Gemeinsamen Kern, build_web.py setzt es hier ein */
const needsVerify=(u)=>u&&!u.emailVerified&&(u.providerData||[]).every((p)=>p&&p.providerId==="password");
/* Anmeldung beim Start nicht am Internet hängen lassen (28.12.): Firebase fragt vor dem ersten Bild nach, ob das Konto noch gilt (bis zu 60 s Wartezeit),
   und lädt in Safari vorher noch ein unsichtbares Google-Fenster. Bei schlechtem Netz blieb die App deshalb bei „Verbinde …“ stehen.
   Jetzt: nach 4 s geht es mit der gemerkten Anmeldung weiter (die Rechte prüft die Datenbank ohnehin), das Google-Fenster lädt erst mit dem Anmeldefenster. */
let zaeh=false;   /* das Netz hat beim Start schon einmal nicht geantwortet: danach nicht jedes Mal wieder 4 s warten */
function anmeldungSanft(){
  const r=auth._delegate&&auth._delegate._popupRedirectResolver;
  try{if(r)Object.defineProperty(r,"_shouldInitProactively",{value:false,configurable:true})}catch(e){}
  window.__googleVor=()=>{window.__googleVor=null;try{if(r)Promise.resolve(r._initialize(auth._delegate)).catch(()=>{})}catch(e){}};
  const f0=window.fetch,neu=function(u,o){
    if(!/accounts:lookup|securetoken\./.test(String((u&&u.url)||u))||typeof AbortController==="undefined")return f0.apply(window,arguments);
    const a=new AbortController(),t=setTimeout(()=>{zaeh=true;a.abort()},4000);return f0.call(window,u,{...o,signal:a.signal}).finally(()=>clearTimeout(t))};
  window.fetch=neu;return()=>{if(window.fetch===neu)window.fetch=f0};
}
function firstUser(){const zurueck=anmeldungSanft();return new Promise((res)=>{const un=auth.onAuthStateChanged((u)=>{un();zurueck();res(u)})})}
/* Lesen mit Rückfall: kommt nach 4 s nichts aus dem Netz, gilt der letzte Stand vom Gerät (sofern vorhanden) */
const holNah=(ref)=>{const n=ref.get();n.catch(()=>{});return Promise.race([n,new Promise((res)=>setTimeout(()=>ref.get({source:"cache"}).then((s)=>{if(s.docs?!s.empty:s.exists){zaeh=true;res(s)}}).catch(()=>{}),zaeh?300:4000))])};

/* ---------- Datenbank-Hülle: gleiche Aufrufe wie in der Artifact-Umgebung, mit Mannschafts-Präfix ---------- */
const KPATH=/__k(plan|person|obs|inbox)\//;
const noWrite=(ref)=>(window.__ROLE==="lesen"||(window.__KRO&&ref&&KPATH.test(String(ref.path||ref._path||""))))?Promise.reject({code:"permission-denied"}):null;
/* patch: nur die genannten Stellen ändern (Liste [Pfad, Wert], ohne Wert = entfernen); setm: anlegen und mit Vorhandenem zusammenführen. Gibt es nur mit der echten Firebase-Bibliothek; in der Demo (eigener Nachbau) wird wie bisher das ganze Dokument gespeichert */
const patchArgs=(ch)=>{const F=fb.firestore,a=[];ch.forEach((c)=>{a.push(new F.FieldPath(...c[0]),c.length>1?clean(c[1]):F.FieldValue.delete())});return a};
function docW(ref){return{get:()=>ref.get(),set:(d)=>noWrite(ref)||ref.set(clean(d)),update:(d)=>noWrite(ref)||ref.update(clean(d)),...(fb&&fb.firestore.FieldPath?{patch:(ch)=>noWrite(ref)||ref.update(...patchArgs(ch)),setm:(d)=>noWrite(ref)||ref.set(clean(d),{merge:true})}:{}),delete:()=>noWrite(ref)||ref.delete(),onSnapshot:(a,b)=>ref.onSnapshot(a,b),collection:(n)=>colW(ref.collection(n))}}
function colW(ref){return{get:()=>ref.get(),neueste:(f,n)=>(ref.orderBy?ref.orderBy(f,"desc").limit(n):ref).get(),onSnapshot:(a,b)=>ref.onSnapshot(a,b),doc:(id)=>docW(ref.doc(id)),where:(f,o,v)=>({get:()=>ref.where(f,o,v).get(),onSnapshot:(a,b)=>ref.where(f,o,v).onSnapshot(a,b)})}}
const wrap=()=>({collection:(n)=>colW(fs.collection(T(n))),doc:(p)=>docW(fs.doc(T(p)))});

/* ---------- Verein: Rollen, Mannschaften ---------- */
/* Globale Rollen: admin, jugendleiter, platzwart, team. Bei "team" ergeben sich die Rechte je Mannschaft aus den Trainerarten (verein/main.arten). */
const ROLLEN_V=["admin","jugendleiter","platzwart","team"];
const RECHTE_ALLE=["sehen","bearbeiten","einstellungen","notizen","kader","kaderbearb","hinweise","fachlesen","tw","ath"];
const ARTEN_STD=[
 {id:"trainer",name:"Trainer",rechte:["sehen","bearbeiten","einstellungen","notizen","kader","kaderbearb","fachlesen"],gl:["kurz"]},
 {id:"cotrainer",name:"Co-Trainer",rechte:["sehen","bearbeiten","notizen","kader","kaderbearb","fachlesen"],gl:["kurz"]},
 {id:"sportleiter",name:"Sportlicher Leiter",rechte:["sehen","notizen","kader","hinweise"],gl:["plan"]},
 {id:"torwart",name:"Torwarttrainer",rechte:["sehen","tw"],gl:[]},
 {id:"athletik",name:"Athletiktrainer",rechte:["sehen","ath"],gl:[]},
 {id:"lesen",name:"Nur lesen",rechte:["sehen","notizen","kader"],gl:[]},
 {id:"scout",name:"Scout",rechte:["kader","kaderbearb"],gl:[]},
 {id:"platzwart",name:"Platzwart",rechte:[],gl:["plan"]}];
window.__ARTEN_STD=ARTEN_STD;window.__RECHTE_ALLE=RECHTE_ALLE;
/* Vereinslogo: zentral (verein/main.logo) oder das mitgelieferte TuS-Wappen; gilt für alle Mannschaften */
const LOGO_STD="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAAFACAYAAADNkKWqAAAQAElEQVR4nOydBZgT19fGz78uSAUKxaW4uzvFvRR3d3df3N3di7u7eymLS1ukhTr9WirUv/ve3QmT2cjcZDKSvT~e~2STnSy7yeTMuUfe8wJJJBJJLOUFkkgkkliKNIASiSTWIg2gRCKJtUgDKAmI//77LyG7ScRWfLbieFmvs/UKWy95WK~rftxvbP3pYf0R/b1fvKwnbH37v//97yFJJAHwP5JIPMAMHIxbarZSRd~qv05BUUbMLvzDFozg3eh1T/P1Q2Yk/yWJRIM0gBIYu1fZTU62crOVK/o2C9nLyAXKf2x9ytZF9WIG8TFJYj3SAMYymLHDllVr7DKy9TwZxLfffks//d9P9NNPP9Fvv/1Gv//~Oz19~pT~~OMP1~0fT9nXfzwlZojo1VdepZdfeZlefvlleuWVV/gt7uPxuHHjUrz48eiNN96gt956iwzkPsU0il~TJFYhDWCYwwzey~wmH1tFoldhtt6mALh37x7dv3ef7t~/T188~ILff/ToEf3f//2fy~DBwIWS1~O8TvHjx6c34r9Bb775JiVLnoxSpU5FKVKkoJQpU/KV~N3EFAC/snWWrRNsnWTrNDOIT0gS1kgDGGYwg4f3FB7e~9GrKEUlInQBY3b9~nW6ffM23blzh27cuEH37t6jL774gpwCPMgUKVNQ6tSpKVOmTJQ~Q3rKkDEDZciQgXuYOkFc8Txb~6PXWWYQ/yRJWCENYBjAjF4ydlOWogwebt/R87y7d~/S2TNn6XLkZW70bt28Rd9//z2FM/AQYQgzZc5EefLmoUKFC/HttQ6QjT5K0QaRGcOrJHE80gA6FGb0krCbxmzVpahYnk/~/fdfunbtGp05fYYbvTNnztA3X39DEuIeYsFCBalgwYL8Nnny5HqehgzzGixmDC~TxJFIA~ggmNGDZ1eHoowe4nk~3z94c9u3bad9e/fR6VOn6ddffyWJfxIlSkSly5SmipUq8qWD2xRlDFcxY3ibJI5BGkCbw4weUp~12arHVgm2nvN1/J3bd2j3rt20a9cu~vjCxyQJjldffZVKlCxBlSpX4sZQx3b5E4oyhuuZMbxLElsjDaBNYYYP2dqWFOXxxfF17Lmz52jv3r20eeNmy5MVr732Gs/MfvvNtzyh4o8iRYtQ7jy56envT3kGGWUzuOWLPYat~~3bt~mHH34gO4BtcsXKFala9WqULFkyX4f~zdYOthaxtYcZw79JYjukAbQR0d5eM7ZaUFQhskf~/vtvOn7sOO3cuZP27NpD33xjTixPMW5JkiShpEmT8tt3k7zr~hq3cePF5ce2bdOWNm3Y5PdnDosYRh07d/R73MWPL1LE0Ag6deoU2YWsWbNS5aqVqXLlyjyp4gO8QcvZms8M4acksQ3SAFoMM3ooQC5DUd5eDfLRfbFzx04e04O398uTX8hs7nx~R2/GlIYNHUazZszye9yEiROoWYtmpAcY/gb1GtDhQ4d1HY~fmyplKoqMjKRLn1ziWe9QkSpVKqpUpRJVq1aNZ5d9cIyivEJskX8niaVIMQQLYcavGLvpx1Ylb8d8/vnntHTxUlq7Zi09fhya7q2076WlQoUK0coVK30eh6JnfwYQXR/wSNHpoYdXX3vV7f6qlavon3/~obfffpsXPKdMldKVlX3hhRdo0pRJlC93Pn6MPz6o/QHfsiq0btmatmzeQqEAReGzZ87mC95gk6ZNqE7dOhQvXjztocWjV0/2/o9jt2uZIfT/x0hCgvQATSa6UPkDtvqyldfTMWgV27plK61YtoKXqxgJWs~yZMnC69946Qdb77wTVTZYoVwFn4mTj9Z~RGXfL~u6P33qdLp58yZ9/fXX3Oh9/dXX9PPPP5MIS5YtoSpVq7juFy5YmCdy1L/v/oP7KUfOHK7HKpavSBfOXyB/f~e9L~7xbbsCvOcWzVq4Hde0eVNKmSIl9xKxzTYyhoqia8QKGzdt7GaINcAtncDWEvY7h7aNRhID6QGaBDN8L7KbJmz1ZiuDp2Pg7S1euJhWrVpl2BYXXhOSDDB08PLyF8jvySvhFC9e3KcBhKFTs3v3br~GyB~vv/66231tqQ573XhWW20AUczs7/9FB4ja~IEKFStwo6Ru16tatSrP8oK//vqLUiRNwbfaRoD/Z93adXxhi9yydUtq3Lgxb~dTAXWd2WwNZX/rVHY7hxnCn0hiCtIAhphow9ecojy~NJ6OOXH8BM2ZPYfX6xkJvI858~bQSy/5FnVBF8jRI0fp2LFjPo/76tFXbvffffdd19fYsiIR8k6id3ii5NLFS9yr8kecOO4J7t9~/S3GMfh5avT0G~fKHbM2/MUXX~TlLJs2PkvO5MyV0/U1OmKMMn5asEUePHAwjRs7jpo0aUJt27WlJEmTqA~B/NgYtvqxc2YGu50iFWtCjzSAIYKdxLjMY78Fjy9GawG8jY0bNtK8OfPo6tXQdFWhh9eX8fv1l18pV45c9OOPP5IevvrK3QAOHjqYhkYM5YZQ~/~MGTVGlwF87XV3Lw2e3t9/PTNChYsUprr16rodc/7cefJH7ty5PT6Oi4JiAJHBRpxR4eLFixRq4NnPnjWb5s6ZS1WrVaVOnTu5GWGKEpgdxFZ3dg7NYbcTmSGULTshQhpAg4mWm~rCVlfyoLqCOrcF8xdww/fdd99RKIFhxQfur7//4mUz8DTheSDpARRllUANIMQGvAFvUA/aLfCGTRt8Hj9h/AQut~WPHLmebZmRMHn~~Si1L8Qw8X9iq40yFjWIAZoF6hsR58VC1rhHzx5Urnw59SF4YXqx1YmdUwvZ7ThmCL8kiaE8RxJDYCfpc2y1Yl/eYms4aYwfPL6FCxZS3lx5aeTwkQEbP8S1kN3UAz5kJYuXpPRp01PL5i1pyeIlMba5SIboRbsFVgOD8tmnn3FDi5jX6dOnSQ/aOJ03kAEf0G8AjR873u~xiPOpjdv~fft5dhpAKaZ8hfL86~zZs7s975OLn5AVIO7asH5DKv9~eTp79qz225Cv6cTWLXZ~DWFL3wsm0YX0AA2AnZSIok9jK4f2ezBCG9ZvoHFjxtGDBw8oUJBFbNWmFf/w4gOOhMTJEyf9Pg/afWoghtC8RXPXfXRifLT6I9LDw4fuozdu37pNLVu0pEcPHwlnfxXUMUD8DHjG4P1y77ttDbt06kJ79~zV9TOzZsvq8vjA~fPn~X38TKDEAbNlz~b2f3/22WdkJfBAq1Sswr3UIUOHaIurYfgi2GrNzrc~FCXC8B9JgkJ6gEHATsQ0bG1kXx4hD8Zvz~49VKJYCerYvmNQxg/gQ129RnWXnl2tD2pRIGAbrAYxNr2gtU2dJED87uaNmwEbP/4zVB4g1GnGjxvPV8/uPd2O69u/L~klZ063mBovgt61c5frPgwMYpZ4TdXH2IUD~w9Q8aLFeTeNh/MGGaHVbJ1m514BkgSFNIABwE68uNFFrNfZimGJUBtXuUJlatywMTcQRoBYEUpCFBDMf~458bcP8TOU2yigyFipA9TDl18~C0MlThyQ8rILTTkI/fLLs9Kfy5cv8~20QrZs2VxbV3/kzedeXhl5KdItw44YIIQNUE6jYEYCRBS0EhbIW4B31XhQ8oHxgxFcEa0HKQkAaQAFYScbPD18MrENeVn9PXhCfXr1oRJFS9C5c~fISBAzVHtv6MiAZFMgQBpLjVIHpwd0gyigxhCGuH6D~tSlWxcaOXokzV84nzZv3UynzpzirXOVq1T2~rPivO5eAqM2gGDSxElu9/V6geoSGJSfQKofhv/ggYOux5EMUmNGAgRbWnU9ox7gcaOlEIYQ3UDqiyBFNTI0Yusie7w2SYSRBlAnqOdjaxhFyaS7ncWI8y1etJgnOJBowP1QsHnTZrf7NWvVpEA4ddJdUEBkG4xuDzWLliyi6TOn0~Ahg7lRwe9UtFhRSpc~HTfSvrxEbQZYawAR44TSjYIeLzBO3DiUJs2zckv11hbJGYV8~fO5Pe~TT0KbAIEk/7Yd2~jAoQO0fuN6XpQuAjptOnXoRGVLl/VUNoUZzevZ~bk~el6zRCfSAOog2uuD4RvK1ovq70FdGZnWvr376i4nCZRtW7e59cBWqlSJe2GiaA2gUZlgT6DWzhu4UGB7Ci~ND1b6KWYDhNYL7NOvD/kib1737e~lS88MIOKASjZYDYRjtYbdSJCR3rFrh6uPumSpkrRt57YYXqgeUKxdqngp6tyxsyeJMHiB16Q3qB~ZBfZBdBfHQLYGkMbw4UODyn5keEVBASxKM0QnqMFAHDx4kMqVi6oXg7cDjwgqMSIgjgePAsrHIG3atDwOqKe~Tl0LiEJq3MdCVhrGUbmvPObLsMDwwaPxxaGDh6hm9Zq80wQtfJDbSpgwodcyoly53DtA1B4gXm9kkmvUrOF2jJ7C6kCB8du8bbNHEYlguk7WfLSGtwjC827SrAnvfY5G8QZxYrZmj/sXZYzFSAPoBXYCoQZhFWnmbcBrQSEzWpqe/Cw2NRF9uKPHjOZxIMScPvzgQ~EMKkRPFQMIsOUUNYAArW9QK1FAOYx2i~0JlI8cOnSIGzfRvz9QtJlrX~DCAmOQJ18eypMnT4xuFPz~WgMYKuXsHDly0JZtW/iFCijeJ1SmQbADqHBB7NWzFy1btoymTptK2XO41TXCCyzEzuOm7PU4SBKPyC2wBqi1sNWNooZluxk/GC1sPwYNGCT84Y8YHkE7d~90BcEhULB7726XF6YXXPXVniO6BwRGPboIdBsMzwtqLWYZP1EQH5s8aTI1rNeQMqbLGENUAgZS~5h6m2wUeJ/Vxg9069LNZfyAURP4rly~wj1pGENNGCEpW/shssCW~EkSC5AGUAU7SfgJw9YUUs3SRfsaTl5U6kM4IBA0je8cTCPbu38vvZfuPdILyiHUJR34QEGIUwGlMcgOz5ozixYuXuj15ygGEMW/SNwgvhgbwLazbp26vKMExhBxNKNLYNDatnX7VjfjB~kwlPaoMXIEKbLDy5Ys44k4tdgDRWWK0ZZ5MXrMgkSF3AJHw04ODB1C87lbsAY1fY0bNObxqmBQd2T8~eefLvGApMmSck~wTu06uluxcIKj/EShZs2adP/efar9YW1eLI0YGUDCBL2~npILUEfGh0XbKRIbQGZZnV02EtQgrt~w3i3DvXrVahoxfISbliL4/jvjZzAjmdS2dVteQzl2/Fje~hcNQjrHoutXh7Ft8V8kkR4gOyFeYmsB~xL9YG7GD0rMZUuVDdr4ARgoBWTyUNOlgAA5PAZkB/WAQD4SEArQuduzbw~1at3KZfwA2r98dYzERuMXSlBas2HjBjfPD7HWrp278q/V4hHw2EQHPeH91BaPewPq3u~Xfp8~/~xztx9BUQk9GMJ3SRK7PcDokwD7BTe5XhiXrl268u4Lo1AbG8SHqlWJ8uAUqSdsZaG43KFdB7/JCGzjMBBJncRQg0QNEgeQ29q~fTuFGmVYEmSxkK3Feuvtt1xfAfSCIgAAEABJREFUY~Hv4~u1qNvXXn3NNUAJXsvvv/1Ov/3~G08U8K9Z2OGH73~g73/4nh7/8Jh~ePwDvw9RhC~/~NJ2xhsJrnUb1rl5fvi7WrVo5boPeX~FQLa/KAGqV68edWjfQVcf~I0bN6h0ydI0eepk7YUQ5/vH7PyvxTxBYyXHHUasNYDszcdJAOPndiVEEL1Z42aGf8DUHiCEOaFYjMJWGLOGjRryx1HTh04KbItnTp/p8~fBSGoNILKZ2B5jGRlfAiiTQcwSv3eKlCl4Cx2MHm7feustCgZ4wHqHLalB2Q0k7GEQUdpz584dunXrFh~jqfaQQw33/DZtcEtwAPxNh48d5jHW5UuXU~o0zzzAHx~L1Ywio9ytezce40VyBWUwA/oP8JuMQswYW2JcEGEIVeC8P8o~B02YEVxLsZRYORMkWrYKI8vcVDyhigLVkVCA7cvX3z2riUNSBQOAwJRpU6hR40Zux2O4ztAhQ73~PHwQbn16iwsIwOChHjFYwQUFGDrI42fOkpnSp0/PW7i8yejbFSjUwBhi4cKApI~eOkdRoNKzdsNaN1EHZMoTJEigrs3jcd~//vzLtYXF71O9anVd/wcM6/FTx916lwH~njat2ujyBgE6aZavWu5pnvFEtvrFxuFMscoDRLyPogxfK/XjODn79elHK5av0PVzsM1Ba5NI/ygSEvBWlAlnaikm6AOWLVuWEr/7rG2sQ6cOlCBhAm6QPU1AwzYXSjP4oAcL/pYiRYrwWsBixYvRm2~~SU4HWXesUqVLuR779M6n3FicPHmSGyAj5il/8eUX/MLZoGEDbqgQ1ytXphz38nv27sm1G~HZI~mlVs0W8dBHjhrpZvzw3uMCCK9cRJDiypUrVLxIcT6IStP/DeHV3OzzUYcZQXtMoDeJWOMBsjcXAqVr2HJLxWEb1aB~A7p6RZ8sPbYii5ct5tnVooWLCrVQbdqyiRsYgAHfzZs0p85dOvNhOdrtkwI6IZo1aeaxhStQUHaDft2iRYtyowdvJTYCg4it4YkTJ/itaFJCDV7D9h3a85iruvskRYoU1KNXD6pXv56bRuGihYv4RdcfyBwjNqyAiyiMHgwspgdmSJchoO1~n759qFefXm5eKuMeWxXZY8ZIGDmAWGEAmfHLyG52s5VK/fiRw0d4kNpTmYgn0HI0fsJ414mMPuCqlatqFTq8ot7qQiEanqc6aI4TGWMwy5Qt4/Y8eIjTpk6jQMH2DPJPEASF4RMtvo4toMYT5SO7duziFygjQW3m2vXPQm2oQ4S8vy9wkT119pRLrgw7ARjONm3b8PtI0qmTLKLgPEPMWRPeQGvSB8wIHqBYQNiXwTDjBI8POuOp1I9PmTyFt6LpNX7g1s1bbhp8BQoWoAGDBuh~/hcPns2cxRVcMX4whvPnzecDiurVqefKPmPLUrli5YCNH5SPcYIjVjh3/ly~HZPGzzuZM2fmAgVbd2ylqzeuUsSICGH5Km8gE65Gj7c5Y9YMN63GqVOm8t9RQVPwzEEp1cEjB3X93pAHK1akmLa4H9ZwD/vctKNYQFgbwOg3cQ9FvakuUGoyeuRoEgUeHwynmq7duvJtpB481RPiJC5coDAN7D/QpSaDrF2TRk2odInSwgW7hQsXpmkzptHd~3dp2YplvFc4kFa52A4uFB06duDyVRc~ucC1CH0p2/hDm~X2NxMGGovw2hVw8V26ZKnrXMNuQTtGFVUBa9at4bNOUFyPrLFmixsDxJArlqvIQy0qsMWZg6l0bD1PYUxYboGj3zTUkbhdxVCX1ah~I0~DZ3SDEwpFx~jlVUBtWtFCRf2e1GiRwnMVMB5x6OChFCzwLurWr8tnfWAAtyQ0INSBsMmypcv4uANPySlfIGPctXtXHterUbUGT8Z4AmVQJ0~fdO0Q8P~gIB87DnR3AJTBQBJLYdCQQfxirAUXUMxt8Rerxnk9acokatyksfZb2ArXC9fkSNh5gBAzYDfLSGP80PqF7Jwe44erP/TalIyt5udTs6bN3LbOqINDZs3f1fbBffcyFU8/XwR4e~j3vXnnJhdbkMYvtOD9RVZ56fKlFHk1koc/YKz0gvhu/br1qWSxkrxW0RsYZq~ODU~fNp3Xp1av~axsBkXuAKEUhDnUxg/JEQUUaE~eMpn8gfO6R7ceNGTQEO23EELaxr7v/NIAD4SVAWRvEsp6UMvSUP04Tjy0BcEI~gMnDIpXodgLo6bO3Cn8~8~/MQqlcXXu3ae3z58NDxEdDgpJk~r/8Cjg90Es7~iJozxWhd5fifngItm9R3f6~JOPuQFCdYBerl275nW30KlLJze1aGx9J46fyEuklMdRQoNkDbbVKIpWK4Nj4LpaWRuF0BjToJc5s~dQg3oN3M5TBkQUDoWjEQwbA8jeHHR9QwTSzfhB5aRqpaq6kh0YGA7ZcqWfFoFkCE6qgfzUyTMnY8yUBb379vYbD4QXiNIbxPyUdjg9IJOLmNTFSxd5QkMdDJdYBy5IMEAHDh/gZU56Bzd5Au9p/wH9XfdR74eJgqgWqF792YUORe~oC9x3cB~/YCugeD5LlixuCZf~ffu7DbLSA1RycG5qPjMYtQcjGFZZtLAohI42flAFdasfgQqH0oiuBwz23rJ5i9vg8Y6dO9KRI0d44SyyghAcUIO4ojrADW8Axabesnyo/cI2XK8aMPplu3TtQi1btnT1zjoBeB6IjWL9/NPP3KPgfb7R6~nvT3nvL7LqSm/wK6~~4uoZxhbwjTffoLfefMutQNzOoMYTC5MAJ06YKNxLju00XielYHrG9BkuQVe1iCv0GPfs3~MqWEcVQfeu3SlR4kSuOlMA7Ui9M5~1YFRBpQqVuIepEtiAEUT7XAkWDgi~itwGOD4Jwt4MBEtwprkZP/Rfirj~CvC0Dh09xGXiFbDlQNuR2utCzASZZLSznTh9wq0f9tjRY/RBzQ8oGNAy1a5dO~rYqaMtDR~C6ui9xbp39x4vpYC8E0QLQjFfAwYRrzFEFrD9hKeTJm0aSpcuHWXMmFG3SoqZ4DUZNWJUjGytL1D2Mn7ieP53lSpRint/aF375HKUVBqyvxCUUMqxsJXG~FUAwV0lZIMuF1yIcQEKBhRyI9SiaZ~7xVZ5ZgQdLyfkaAMYHfOD8aukfnzCuAl8uHagoBf24OGDXstHUK4CwQSlWBZX3Y2bN7olQcaMGsOViUWB94POEHh9dmlJg04hPAJ4I/hQ37h~w9DOFCOAl4KWPsjCIzyBmJyI0GwoQWfIqJGjeAZZL9jGKrsI7EKGRQyLcQwEVhvWb0hPnjyh4yePuyXVUE~qHgMaDPAst23fxi84KqCzVYyd88H3YlqIYw0gM364BK5mq6768YEDBtL8ufMpWND1MWnypBiPwxA0btQ4xnS0/gP7U4~ePVz34SGiVxfGQi~o4xoydAg/4awCni48FgwKwt~KgL1TgdcIY4g5wYjNogtGLVpgNtgZ9O3Tl7fgiYD4ojbJgu014oPI~CIrrZ6/DGVoyOMbCS7GGO4Ez1sFTo4STi6RcbIBhJVrrX4MaXy9ggZ6wMxbtfIywEwQD3NZufeH0hnUemHbgolxmBWsB9QHjh03lnLmyklmg1gkasUwbe7QgUMe/7ZwAbE1zD5BCxjEJzC72ArQzjZyxMgYs0m8ARkrdX0eQi9KQb72Qv3555/zMptQeOgIxWzeslnbZYKRemXY~W/PITF~cKQBZMYPTZRulzgkF3BiGQniSsdOHONxEAXM0ChRtIRbrZUCOgWWLF3CxVRRvuAPBPfh8UHK3l8NoZEg0I4Zudu3baejR4~aqp1nJxDXgudUpVoVfuEyE4RRxo0Zx7s79BRUo~Zz1NhRNHb0WK4IDrShGuw6MLdG72iFQIgbNy4v5sf/reIIRYkoiM15tQGOM4DsTUYpfF/1Y~imQFdFKIDLv//Qfl5wqiCaXdYCY9eiZQsaPHSwW8FrKIHRwwcHZUEH9h8Qnkkc7iDsUK1aNapWoxoVKFDAtAsSYqod23UU9rwx6wO1oOpkXbCxb70gPrlrzy5tTHAHWzXZ6xb4sGMLcJQBZMYP~kFj1I/pUdUIFpS~jBnn9t9yIUo9c3S1QBV4/oL5pm13UdOFtqnYMvXNCGAM4ZU3atTIlEQK6v1mzZjFjZfeC9PAwQN5r68CtCkrlKugW5koWN5J9A43ghqRVtTcNGJG8F9yCI4xgOyNRTAOFsdVvD1r5iwaNmQYmcHylcvdmtPhUSEeiJiLHiCKiXYlaMOphTFDAUQXVq1YRWvWrAlJSUpsAvFZiJ3WqlXLbdhRKMD7hjEJEN3wB5I5w0cM5zFAhGPQi272nJQkSZLQrr27tB1N05gB7EYOwREGkBm/0hRV6OyqS0GCoW/vvmQWiAdqSw301hpCUn7e/Hn8NpTA04PhQ~ufxFiw5cRgIYQuQu29i5zbyG7DY920YRNZAfrPd~/brRXV7c6M4FRyALY3gMz4ZWU3KLhzVQOjngpzdM1y9xVw4kNmCGDrDX02f79Dy1YtafjI4SHz~tCuhA8MlvT2zAFDkKAbWKVqFY~94kaAedStmrfiM03sDj4XO3btUM8gxha4KTOCK8nm2NoAMuOShKLS7EmUxzDnFBXymmZt08B2CCenv3kgqJuaM38OlSlThkIBasmQ~Fm/br1MaFgEWtdatWrFt6GhGBqFrS0SfEZXN4QClIuhbEwFkiHoFjlENsa2BjB6hscRtrIqj6GtB7pomItgZ1BwO2/BPDc1X6OAog3aq4ycWSwJDsQGMdsFM0G8zXYJBhSmo~gZfed2xoMmIWoDCzMjaNviUlsawOguD6QtXeXtaPiuVrkaXbhwgewKtkPoCEEbm9FlFOhHRpnD8mXLdQspSMwFsTgMG8KcZ6O3xug8atm8JZ0/f57MAEmW1m1a8y4afPYunL9Aa9es9WuEV6xaQRUqVlA/hMxMTvZ5sKX1tqsBHMZu3KSSIRPvaQaCXUBZwLLlyyhvvrxkJFBVwVYXGe/YWrDsNNBhAhk1ddWAEaBgGoXQiD2HEsT0lq9YHmMEAEItEUMjaOGChV6fi6JsjBFAX7aK7WzVsGN5jO0MIDN~xdnNYVKVu0Ck0YNSbQyw/YBiL9qdrl~7HrAUkCiYtjZ77uwYcx~CBXWGgwcN5sPPJc6jYKGCNH3mdEqdOjUZyeFDh6ldm3ZBK714Au1ukZcjfSoQ~Su4Rmz08NHDWjGPCGYAh5HNsJUgKjN~6DlbT6rfCzp8/owfauwwSByTvDAIqF37dpTwnYRkBtjyrl6z2lDjhzhfzeo1ebG1NH7O5czpM1SkYBHeu2tkogoXebRoaoQJDAHCq2rjB68TveLq3x/Cv4hze~Phlw/5zGsNg9nnuyTZDNsYQPbioNcMhc6uzAHKOpo2burzedCIQ28iZmKoM3E/Pv6RQgn02DC7Qa0AEyzI~uHDgqJWDOqWOB/EzyBcUCBvAe3ktaBAvBGlJ9jtGOVtrGwAABAASURBVAmKm9Wg3AujWXPnyO028H3mrJk~Ez4Y~BQxLEL9EGzNGvY5T0k2wk4e4Ay2XKPWcOI0qN/AZ9AVYgKHjhxyU6dAzAyFwKKSQyLgjV~3YR1vlzIKaAsWyl~If1igJiMJLx49ekR1P6xLLZq14AktI0D2GTqUWsWiYNDOzVFUZSC8imFgiieIba6/eTQzp8~kHdt3qB~CztvGaGfHFtjCALIXBFNd2qof69m9J125fMXn8yA/r0zlgquOrXKG9zLwGSCnT5/mAgaYo3Hi1An69O6ntHjpYq2yrTBoBN~5ZyeVKFmCjAAn1IB~A6h6leq2L~~RBA8UeHChw1hNI8A5jvq7Lt26kChTpk3hg7~QtVZCOBBRVVcZoOBbUdvG1nbdmnWu7~lxADCDGxL~KvKwFdrmfQEsN4DM~KViN27CeSj18JfA4MkO1fSsJg2b8GSJIlOVJk0a7h1ijgcyUvHjx6eq1apyY6geJCMCZLEwiCZbtmxkBBAchWz5gvkLSBJ7wK4GMvZIZOgZ1qUHZJ1Hjx0t9Bxsd9HNMnX6VG4MARIr6vZOOBhqvcGTp57NMk6fPr2//4J7kBAQ1lQwdGWf~7JkAyw1gNH1fmvZcmUQbty4wbX9/FG/QX3X19C227fv2dwFNLBDwipjpowxnoer2bTp00gUqF4g5qLWBgyGEcNHUNnSZXWN6pSEJ5jtW6RQETp65CgZAer2ME9EL~rxmQkSPuvlhaiwMu4BYEiYUt715x/PwjN6h1Vh2FiXzjE81BXs82/5tCurPUCkd13uGGJfzZo04/E/f6i9MPVVFG8WJln5ak2CxJHIHFcYP6heaOuiAgEFreXKlqPpU6eTRIIsf~1atXl3D2SxgqV5i~a6jeC1q8/GHeTLl089/Y0G9B3g9vuMmzCOF/fv3LGTK07DS0Qbplon0xeQY8M4TxUwfsbJtweIZQaQWX80yboN3UXfI3p99aCOU2CWBra6Cxcv5DNz1cOMcDVLkTQFffjBh27P1yuHjlnBMH5GtLXhSl~8aPGQKvZKnAmKm2tUq2FIggRGUM8uByNgFdC50qlzJ9d9zIJZtnSZ6z5mq1SqXImLf~B7UEJCe54eZ0Whd6/e9PDhQ/VDZdnPs1Q6yxIDyP5obHlXqv9/BF99VZhrOXHiWZkI3jwkO9RZKWVWKuaEIA4BBRn1m6WnLgtGEqMGgzV~SNBgy4srvd37OSXWcfrUaT5u4dy5cxQsDRo14LE9X0DLEvF2BdTSqucKa8d5Bpv4wwwU1LZqGMfsQQGyCKs8QLwzrv0/xv8hWyT0AyZP5bNPPQFDhyDzyhXP1HhQKqN211Fg7QtU72/bsY1nfYMBBq9mtZpyyyvRBabyVa5QmStEBwuyuxio5ItBAwbR7Vu3XfdR3oV~Zhi75i3di5nRcBAsKKrWjIuFTtwsZgRDoyvmB9Nb4aJb3dyivhgijpGBoiCWhyFE6mQH1HTRpqP9eWvWreHTwABKEVCP5Q2InkLkEQO4gwFX2No1a8vyFklAILQDL05vnM0b2Fn179vf6/chaorqBn9zqPGZwWcnWLBj23dgH5/hrMISEVVTDSAzfrD2kMZxBeCCHTCEjgz04iJWB69OXa0OIEQ6YdIEruMHkGiBnqD6qqcGiY49e/dQkqRJKBjwuzRs0FD36EOJxBMY0LR67eqg9Qb9jY9AUnHZymVuiudqMFCrUYNGZBT4vKIkTeVV4oOSiRnBL8lEzDaAw0il8oKtL1qEjKqFUsCkNcj45MmTh1q3be3myaHAWh33UIMsGIqcg21eh1FH/NGIrJ5Egulra9ev5Z5aMGAM58QJE71~H85Cuw7tqHv37m7zT1BfO3L4SMM7lPr060O9~/RWP7SVGcAaZCKmGUBm/OD1wftzacMHOlnNH4hfbNi0Icbj6BTBm~kJ6J9h25s5c2YKBl//h0QSKPAAEcaBHH8wdOnUxW~TAbwyeGgJ3k5At2/f5m1woqDjasasGbyXGF1ZnsBWGF6gZvIeRmtuIZMwMwmCFK/L~CErGwrjB1Kmcu~3RlIEdUveDBPqmzD1LRjjh/IAVPZL4ycJBT///DPVqlGLK8wEAzo~/AkooMTs1s1bXNBA1Pjhs4SKjJNnTnLFmJlzZnqNYaI6onPHztqHZ7DPUmjH76kwxQCyP6gZuymu3EdZSudOnX0~58M6H1L5CuUpEFKmiDKAmBuCq12~PPl43ZI3Jk6eGFSKHydMqxateGW/RBIqULqFhOGBAwcoUOB1rVq9SncdrAiYenjwyEFek4sdFUDnVN/~3ifcQeF92ZJl6ofQrD~STCLkW2Bm/DAqCt3Qrugqmv999b~i7u7chXO8bQ3Z3N49e~uevwvQ96s3rtixc0caFjGMAgW9x00bNaWDBw~SRGIGMGKYOeNPjcUXjx4~ovfLvM/LboIFscO~/fryOkJPpTLw9EoUK8G9Sk8gZn/2wll1rP4ftrIzb/I6hRgzPEDk313GLzIy0m/zP9puFAWK4iWK04nTJ7jen/KYP/QaP3iYwRg/eJh1a9eVxk9iKjAo2HEEo3iOKgcI~QZLwYIF~XYXajTe6gRhsKGYjooNT0DCbvBAt6Yw1AT6LmA0iJAaQOb9wfC5KRv06tHL53MwYBnDntVwWSt2dbl46SIv7jQCZNTQNhcoyIhB3w1xEonEClA~FsycHDQHTJw0kQIBqtGoUdy~a7vH7PSaj9ZwVXMYa4BWOii1ewP5AHTCqCjP7EfIM8Kh9gCh~~WalowXRVunpwW9kHlz5aXlS2OWqkD9GS/6keNH3KSwRIGgKa5~ceIEFmvFm9qkUZOgA9ISSTAg8da~bfsYLWsiNG3eVFjYF1tvhKi8OSO9evbiyQ2oms~Z9SwpiPERvtSU8DzFYEYzLTqEFjJCFgOMFjtwRWtREJwnVx6hQS64QsHgZc2a1eP3oZ4MCXlRIAIJHbRAwEnXumVrOZdXYhuwQ1q/cX2MnZNeEMcuV6YcXb/uO~SGGN3kaZOpXLlyPo~7~PFFKv9~VAITwiTYIiuGDzJbEP/1xphxY6hV61bqh/qzWOBYChEh8QCj~/pmqh9De5roFCsIhpYuUZr3KyJOoKV7j~40ZKj/aXFqWrZqGbDxAxBXkMZPYidQ5lW/bv2AVYZefvllWvnRSp6M8AUSL56MH0ZQQOJNKZnJnSc3HxIPkLnu2K6j69jChQtT3Xp1vf4fGPupEQwZwOxJyCachWoL3JgtV4MuJLHnzZ1HgQCPC89Fxwg0xbQgiwv1Zz3Akxw~cjgFCsYBqgUWJBK7gNIySL4FOgsHLXAoXPbFwP4D3bqbkASEeDFGUMD49u39rNxlwKABro4qGEh1SAtyXd5AAnNExAj1QxhRN5BChOEGMNr7c0vpDOg/wGdbGPp0kSVSCzJqgfJLy~Yt~Zt8//591~PILDVr0Yz8AVd88bLFPGUfCGgC9zULVSKxGhiPOrXr8BbTQMDIiCbNmnj9PnQA5855ljj86f9~4nF9BXxGlCFI~Lypk4xDBg/hn2FUgFStXJV8gVbVG9dvqB9qw~zKexQCDI8BRhc9u6qO1fEATyCxcf7ied7qgzhhREQELV28lHyB50DyXokr4AqDq5AvMECpZq2aFAh44xEjkdPaJE4AsfPtO7f7HFvpDWxZUbPnTZgYP/PU2VOu4WL4rELoVAFVHKfPnXYNWYJXuHhR1MgffMbR0aKHipUq8u4sFctYLLAZGYyhHqAn7w9CoL5A1biidIEG7AkTJ9CBQwd8StYjlrhu7bPpVM8/51tKDLJCgRo/XLXqfFBHGj~JY0DsHLulQMQ44LktXb6UxwU9ga024uAK2H0hrqeAKo6~faK2wohNvvraMyOs1/iB3bt2awunG4bCCzR6C9yaLVdADtp8/gZ8e5LUxhXswOEDfLaBekq9mrRp07q~9tUlAi9RZFCMGmTHYPyMqJaXSMxk/779XJgjEDJlyuQzVn740GG3Pv5pM6e5jaHYtGETV50pWqhoUMKuY0aPUd9FlfUgMhjDtsDMOuMVwIgzl9IzZhycPOG/UBgKF5OnTPY4xQ3GZ/CgwfxFVYCB3L13t6vJGmUp6vkGavbu38uzUhKJRAzE6rzVuiJef~b8GdfuDbFBTTeHIUAtBmNto8EgIGgGBpbp8YCRBhDDTaYo9/3F/rQgmYFuj379~3l0vy~cv0CLFi7iHiNkvpUXHlO1cufM7XGLCvccW2qJRCLOgwcPqGC~gl4HHzVu0tgluY9qDXzejR745SEWuJYZwHpkEIYYQPbHwz3FjD3XpOQaVWsE1CaGHsUpU6dQ6TKldR3fsH5Dj5XwmFl6~uzpgLs9JBIJ0YxpM2h4hPftMFrh0A8MkCzEyEyj8eAFZmVG8BYZgFExQPTSuIwfBp8E2iMLlQr02GL~wJdfelfHxhUHCRZvbUBTp02Vxk8iCZLOXTvzPl5vdOvcjcvBIfHSvElzCgWa8jM4W93JIIL2AJkhws/AHL~8ymOYyLZn9x4KFsT4mjZrSl26dnEbSo7sECSyvCnNYjh6MEIHEonkGVeuXOEdWd5AFhifRTglgYIaRNQQevsZKJVTiS78zlZS5gX~SEFihAGswG52K/cRN8iTMw8ZCWR2SpUuxd3g69eu8yyUtxcKdUoXIy/yeiSJRGIMECrQCJcGDT7XaIvDQHbI4vuaOocW1rHj3VqCI5gBHEZBYoQBPMJuXHLKvoYOgcpVKvNtq8hEeRH6DehHPXv1JIlEYhzoz82VI5chUw7RcwwVmvbt2/NYvQJCZ5UrVvb4HDg2kVcj1aM74f3BC/ydgiCoGCAzfoh~uowfXiRfIo3oxUWR5SeXP~FCBkbzTqJ3~NVEIpEYCzo7evfuTcHw9ttv08DBA~nytctc4Fht/ED~AvkpS5YsHp~LAuylS5aqH4IlbEtBEmwSxE3sdN6ceT49O4yoBJDVKVCwABnNyFEjvVawSySS4MDnV2mBEwHPgfDqpSuXqFv3bj5nHENZ2hsL5i3gzQkqekVXoARMwAaQ/ccIslVS7qMOz5fUPa4gSE4oYFq9kaDYOdB2N4lE4h8kJUeNGaX7eAxJWrh4IY/JY8ur7hZRQM5AXUBdrXo1SpQ4kcefB7mtDevdxt0mZasoBUEwHiDGxLvm3a1ds9bnLI7GTRu7vLO7d~/Sgf2BT7byxKjR~t8YiUQSGJUqV6Js2bP5PAaagRs3b6RjJ45x9WiMyvQEBI2h/o4ukn37osrZkBhp06aN15~NXaYG7zr7OgjGADZT31HL5GjBC9CyZUvX/buf3~WKLkZRrHgxypsvL0kkktAzYOAAn98fNnwYH2bmia~/~tr1NfQClWqOubOf2Q9v3iK4ceMGfXzhY/VDtYIRTA3IALL/MCe7ccm1YM7H7Vu3vR5foWIFSposqes~ujyuXL/CNQDz5A2~ZMbfGyKRSIyj7PtlfXqBs2fNdrv/8MuH3NtDeVzZMmV54TS4CdAdAAAQAElEQVTAdhdCrOD4seMuG4KxtvUb1Pf68zXJEOxCA56UFqgH2M7HLxQDjcY/B8KkGH6~Z98eLn9Vr369gMRKpfcnkZhP/wH9vX4P4TBFHh9A0R2zexDvQ~~~oiSD/n80OSjMmf1sgBJ0AbyBSXgaaa1mFCDCBpB5fxgc0Ei5/~TnJ7R~3Xqvx6N625s7rAB1F8hxwyvEjA/0A~tFen8Sifm8X~59r14gKkGQsVXAfBB1HHDG9GfS~w0aNeAeH4DG548/RjV3wG7g//AEEq5qJWpGjuhdqTCBeIAfsuWanrJ27VqfYqHtOjxzFo8cPsILHWHBPZXLIC6I3sNPIj~hlatXUslSJckXRYsVld6fRGIRffv19fo9qECjdg~gjRXJEAXI3R86eIh/jV2fYiNgR5YsXsIl8EYOH~m11RXgOA3NKACEO0GYpYXwnuuvKVq4qFa51QUUnq9ev~qaNqVWbnnnnXeoSdMm1Lxlc/61N2bPnE1Dhwz1~L11G9bxFjmJRGINhQoU8jqIaeTokdS2XVStMmSyMDlOASM8t2yL0vBEYiRblihvEgLIT39/qqtTbMeuHep6YmRXUjJPU0i6XcgDZMYP8syu2r~rV696NX4gTeo0rnGWUHaBSq0CrDxUY7NnyU5tW7f1au29Tb5PkzaNNH4SicV06Og9VoeYnjLoPFfuXFz4WAFCydgRjhszjooVKeZ6HCE1vW2y69e7hd7QVqJPQ0~FkAeoHXiEwCayO75AXQ8KlDGfYOOGjT6PhSJ0q1atqG79ujwNfv7ceapUoZLHY2fOnulzvqhEIgk96MzIlT2XW9JDDWYJ1/qgFv96185d1LRxUzIKNFfc/uy2Or44j30tVBcoagChceWSec6fJz8vajYabJ0bNGjAZ314KphGT~HVG1e5cZVIJNaCnRw8OU9kzpyZjp44yr9GzR8Kn5ENNoqt27dS4SKuoUzC22DdW2D2y6M/xeViQv01FMYPQHFi/rz5XrtFOnbqKI2fRGITIFXlrYTt~vXrvMYP/PrLrx7n/gTD1i1b1XeFt8G6PUBmAOFaugp1xowaQ5MnTSazwQt98/ZNr9PiJOJgrvI/f//j9zj0W/uaNYsT/NKlSx6/B1Vhve~Zt0Fa6TOk58N4fAFJJT0xJAThjeC3336j~/fu81GtIiRPkdw11zoc6NalG61aucrj94oUKUJZsmbh31dyAkaBBCp2g6ptsND8YBEDeIRU0leh2v76A3E/xP/ChUEDBvFC0VAByaEr1654/f60qdN4yYEeoOJz~Nhhr0bIl3IwpvjpKVlCP/l7qT2Pf1XHkzzhqyJBC4rw0YkkCjKWGM518MBBun//vtCsWzW9~/SmPv36ULigzfKaybad26hQoULK3SdsJdC7Dda1BWbGD5WKrv8Bbq0Vxg80a96MJMaBAdR6wZD440ePk2X4UFyPjIzUbfzA7t36/26AbOakiZO4KOjUKVO5sQ/U~IUjyPJinrAVbN/qpiKNbYbubbDeGGBFtlybfJEPjZFkyJBBFj4bjFKmoJe///nb6/d8zYQIZl6E62f4sID//vMvCf0sgd8HBbqoYR07eqyrjzVYnnveqHlk9sFTy6sZ7NixQ/tQBdKJ3nfB7QfC/beCQF7gL774giSSYEB8y~hzPhyTeB98~AG99tprZDZfPfqK7ty~o37IOAMYPfXN1ZSHGA3q88wGWoK1P6xNorRu2ZpvVySSQEAG01eve6C88Ly9DSASSaJJTnR8qUWPzeTgQbcLVAZmt1LpeZ6edwGyVy51AkxkswJMiEd9oAioI4R2WK8evWjv/r1kR9DRgrGCvrh77y6/ymnBRSFPHt9yYm8neJskgeNL5RxAuCNVylQkCrLAdgZiBpMmTOKtbEorqx6QpFqxfAWZDXqL27V3q4GGF~h3Nq4eA2iL7W8gcveLFizitxc/vsi7UKy6OvmiRcsWfPliyKAhblJBCokTJ6atO7aSJDTAC/JWiwoppwWLFvB5tt4Uj53K999/T~PHj~exT0hb~Ts/1aC8CKUpaHU1E5ROoStFNROoBukwgHpigDXUdxQxAzN5Pc7rXqVxvIEXY/Xq1a77QwYP4TVbEoleIM3kraYQo1ch6Bluxg~MGjGK13SCpYuXkgh4PXBRMBsYa6XgOpqSbBvsd0KaTwPIfgB0qV0dzJcvXxYu~DSCypUr84EsImDKvHqG6bfffEszps0giUQvf//lPeNrhJK5HUG8fOWKla77kKDHDkqEGrVqkBUoElvRwPj5VUvx5wEWVB9z7MgxsgJfxa/egLiilunTpnNVGolED5gz7Y1rV69ROIJ4uRaN~KhfChYsyDUAzebYsRj2qaC/5/gzgCXVd06fOk1mg~1vmbJlhJ6DAe2Q2tECN3no4KEkkegBpSopU6b0~D3EZI1s6rcDWzZv8ejtQcJetI6zSpUqZDYohFcUpaMJ2gC6/YCTJ0~S2ZQoUUL0KVxDEPJbnti2dZt2qpRE4hVvyTckCsqXLU~bNmwypMjbahAzHzhgoMfvwaE4dfIUiVCydEmygjOnz6jv5mHvjU8b5/Wb0U90tV2g/c3oRmY9lCkj5v0BbyKqCnDzw~GklYQezLP2VrQMI9i2TVvKlzsfl2jXK~RpRxAeQpzcGxrVFb/AcXn~~efJbCDsoSIBW~l9He/LOuKJriKys2fOkhVgBJ8Ijx4~8vu7QsnailolifOAYou/wVsQRejTqw/lzpmbCyUY1S5nFpjUNnXyVJ/HiG6DUY6i0ukzDQ~ffZ/bYF8G0O2JGtfSFNKlTyc0IQ546Av0COS81FliicQbnbp04pp3/oBSTL8~/ahQ/kI8ceAtDGM3MHPH12AzgG2waAdY6dLCCvVBgxnlT58~VT9U0tfxvgxgSfWdE8dPkNkEsv3du0dfxwcv9hw3niQSf6C2bez4sVyOy9cAL4V79~5R546dqXCBwjzmbOdwC~Lh/kZVKGjKTPxSuqz5BhDiHppETsAeoEu6FZPdza7sBiVKiiVAMIZPxFCjzQntchKJHlCOde7jc1zLD9UJ/vjss8~oZfOWVDBfQS4GakeP0FPZizcOHxZrg4UcfoIECchszp07p76bLnqWuUc8GsDoBIhr6jHk760A9UQioG1J5CRDrGZg/4EkkegFfbEQMr12/RqNGjPKa5mMGlxkoShTr049LiZiF1avWs3j4XqBZyX6~~cvkJ/MRlOj6WbLtHjzAJEAcenaIANsNpkyZxIWPwikTQ9G01PNoETiC3iAbdq2obMXztKsObMoVapUfp8DIRGUziDpYDVoCx0~bDiJcuyoWDNE/vzmG0B0r2jI6e1YbwbQ7QmY5G42gVw5RGMUCr179iaJJBBQ6lGnbh06c/4MzZg1g5IlS~bzeGyLq1erzpMKVoJJbj/88AOJcvToUaHjrfAAb9~6rd0JBmcArfAARbe/2GYEGqdE0HruHL/CERKJV2AI69Wvxz3CiBERFD9~fK/HfvbpZzRzunVzbdAOOmfWHAoE0WRozlw5TRd/RdLp5s2b6ocCN4CwpCKzFoxC9MoRbJ3i2DFjLb8qS5wPphZ26NiBLkZe9Cngu3jxYsvUifr37R9wrSKMt4ggCkRMME3QbG5edzOAWb11hPg1gDB~ZqfxkTkSHRkYbJ0i5H9GDB9BEokRxIsXj~bMm0MdO3f0~P0nPz~hmzduktmgn3/P7j0UDKJtcVbM8dHEAZEF9tgREsMAMmOH4cKJlPtWbH~zZstKohjRqbJ86XJLvF1J~DJk6BCvJTOIB5oJauR69dRf9uINUWcD5TBm48FuedwGe/IAE6vvIKBoNhiiLAKCuUadTDIh4htfAqC~vqe3PEl0Sp2e/9tKoBydOFFij9/TKJeEnGVLlxnyedb02/pF9PNsBJ/e~VT7kMc3wZMBTKW~c~/~PTKbLFnEXrDIS5FkFKdPn~bV~xLPBDr6EjOF9fD1119TINi12~Lc2XNeL85JkyYls0B8e/TI0WQElyMv~22dU5M~fXrTL1Doz9acE6k8HefXAN6/d5/MRvSKcf2asdt0zOCAPFBsQPTE9HX86695747QGzfylWX0NZzHyL8jWNBjjosyBqg3bdzU63F585oXG8NMY6OKsGFYbt/W70kiMZQ~Q3oyE~wkHj58qH4olafjPOWn3Q402wAiZZ4xY0ah5xjdqYIXbuaMmXzug0Q/b771ptfvQSUl7XtpqXWb1l6PgeKILy/F7LYqbPWqVgrNfIuixYpSosSJyAwQ14Zcl5HA6ciaVX~sHrs6s~PrD~4/UNdlpvJ0jE8DiDQ9RAPM5L107/G4iQhGe4Bg2pRp1KhRI9NO0nDgrbfeooQJE9J3333n8fsD~g2gEREjKGOmjPTqK6~6Hv/zrz953ZY/dZ5MmTKRmYRyWz0sYhiZBRIfRvchizodZnuAAIrdKkmuVJ6O8WkArdj~pkguVv6CN9ZD60vQQFhh2NBhvJQhnDH6Qw7PBp6cN/C6fnLxExIFtWR6BAj0oufvDtU2eeiwoZQjZw4yA5S8hELKTtTpEC1rMwKN/YrP3vM32HvqVuzrMwZoxcyDFCnFXqg7t~~E7Eq9Yf2GgD6sTsLoD3m3Ht0oFPTt15eMxIqsMbpFho8czvUFzWLQgEEUCjSdFn6xYhA8EiEaUmkfcDOAzJAgiOPq4XGCAbx79y6Fkh7depBEP6j5gjiAkUQMj6DSZczXljOSChUr0JFjR6h9h/ZkFhgD68EIGALEX0W6SUR3dkbw5RcxJkAm1D6g3QK/rb5jhWqFqKscqjdYAXJBUPdFn6dVpE6TmgoXjikvnjhJYgqWUHjPEAfImTMnDRo4iCugBAq2vaNGjwpJJ0Eo43tI5CH4DkVzvG8VK1XkCSAzQex~wvgJFErw2UubVt/fhTGZ8IADrfMMBA/aADHqjrQGMJ76jhVD0EU9QDPilMOGDKNq1avRa6~9RlbQvEVzvkKBaMJJLwh6r9uwji5fvsxLQpCRw44C9YD//evZ~CR8JyGXlcJFMHOWzCFtodLzd0OQ47vH35ETQbIJ8dZQAg9LrwFEyCF58uRceMQsPKjdxPAYbGcA8SKJEGoPEOCFnDRxEg0eMpjCDdHsoKjnlD17dr5Cjejv5ZR5HYFw5coVLnYaakRDZMmSJzPVAHoQN3lD~4D2Mug28ODxD~YbwDfeeEPoeLPilLNnzuYyQhKJ3RGRuQ8GDzE2n7z99ttkNhonzq8BdAsS/vBYXDAxGFBDJoqm2jtkIOAbqoyaRGIUmImtGQoUMr766iuh41EnajY/Pnbrt/ZrAOP7eHLIeettsRcIg6ghK2QWO3fs5HJCEokdQfvm4EHmhWlEFaWtMIAaDzBGDFBrAN1igN4q~kPF22~Jucg/fG~uhwpQVW9mJksi0Qu6l779xrzpjaJqNr5aJUOF5nfUbwAhEGo2bycQNICPzTeAkBOCrFBsRUQFxEz~~DN2iFd4AyVr06ZOfhM5OgAAEABJREFUIzMRNYBWxAA1v~Mr2u9rDeDLyhdWyAu9~abYFcKKJA1Aw364yOeLdkRs37ad7Mi6NeuEjrerfmCgoObS7IuTaIhM9PNtBD///LP6bgwDqC2DcR1ghQFEoaQIgUy1MgLICo0bM47GjBtDTkf0fcbkvYRviSer7IZd9QMD4eMLH9OWzVvIbETL5EQrPIzAnwH06gFawT//isXWfvnlF7KKxYsWS/l8ieXAkJtV9uLp//71V/2hMl~T8kLFkyduSVK/BtCFFVsEbx0C3vjnb~uSESikNWK~gkQSDKtWruLtmlbx9OlT3cfGf8MCA~heJRLDwbOXByiYXf37n8BG~xkFZIb27tlLEokVQD9x5PCRZCVPf9dvAK1Igmg8wBh4NYBWeICi7UmBzjY1ksEDB/N6RInEbCZMmGBZHFxBxANE//Wrr75KZqKJAWLb7mbYQtMJHyCiHqCVW2AFyHHNmzOPJBIz~fzzz2n~3PlkNb8/FRNcMHsbHLAHaKT6rl5EkyB2aWifOGGi6aMDJLEbDO6yww7oj6di9Ze~BmeFAg9bdJ8eoKXVpH/~IVbH9MKLL5AdQCYM8kMSiRkcOXzENrFn0VCZ2dMWPdgIt0yrTwMoWpcXLKKFnBi3ZxcgPwQZIokklCBM1KdXH7ILL770otDxZhdrv/yS77yuTwP48svmJoVFkwkvvij24ocaq~qxJLEHjBcN9RgIEV56UcwJMdsAag0081h9eoDuTzbZwIhuge3kAQLIEG3asIkkklCA9svxY8eTnbC9B~juxMXYf/v0AM02MJgPK4LdPEAwePBg0~McktgBetDRhmknRG2E2Z8Nze8XIyOijRC6HfDSy~YaQNEtcJw4cchuQI4IskR9~tknTuML0ZkgaGjv3bc3n/5mF6AKDs9IRLE7VLNQQgXaLu2oQvT662JZXbOl5DQeoF8D6GaeX3zBXA/rp/8Tu7pZ0VuoB8gSNW3WlBIlTkR2R1QUoFefXtS6TWuyE0XYP3QZNKzfUPdznCaGgLZLO84xERE4EJXPMgLNLjGGAdReBt2qBs32sETVJexqABHngDyRExA1BFYoeuhBdJyCkwzgrp27eNul3YgXL55QGYwV8nUaG~Y3Bujmgr3xprknO~IbIlc5u34YAeSJIFMkkQQDwkID~g0gOyKq72dF255Ghj~GC~rTAFoyxETATbZCXUIElMWEk~6cxHxmz5pt2uAvUUQdECvG7Gpk~GOoGGsNoFvnsNkeIBBxk81urBYFMkWQK5JIAgFD5CeOn0h2RXSImQ08QDED~Nablk9x8kvq1KnJzkCuCLJFEokoaK8UUVsxm6RJkwodb0UMULNN/1r7fa0B/NbHk00BVz0RkiYTexPMBlc9yBZJJCKgrXLtmrVkZ5KnSC50/Ndff01mo/EA/RpAtzmYVoyx~~LBF0LHJ0uWjOwOZIsgXySR6MUJbZUpUqQQOh71mmYjGgN0S4JY4QGKvkiibrgVQLZo8ADzBlZLnM2G9Rt4W6XdSZ5czAN8cN98A6gJ44nFABMnjjFHOOR88YWYByjqhlvFvn376Pix4ySR~OL333~nYUOHkRNIlTqVyOH06aefkpmgDS5uvLjqh2IYFzcD~L///Q~FgveV~ylSirm4RiDqAaZ9Ly05hZ7de5reCiRxFlMnT~VDzu3Oa6~9RokS6e90Qnmb2UIIHmxDjHoiTw2R95QvEEB85ZVXyEzu37svdHzWrFnJKUDGaOGChSSReAK9zDNnzCQnkClzJqHjrdj~amKU8Dx8e4DR3FPfSZvWXA8Laf9vv/1W9/FodRG5ElnNmNFjuKyRRKJl6OChpntJgZIhQwah463QMNSUyH3Jdrgxtl9~DaAVMbZrV68JHZ8ho9ibYSW//vIrjRxh7ShDif04feo0bdu6jZyCqAG8esX82cWaEN49T8f4NYApU6Yks7l~7brQ8XaSZtLDsiXL6Pp1sb9REt7Ytd/XG6JOhxXnu8Z23fN0jF8DaEUi5No1MQ8wR84c5DT69u5LEglYvmw5b5t0Ejlz5RQ63oq/zxADaEWr2Y3rN4SOz50nNzkNyBvt2L6DJLEbtElC6dlJILkA/UW9QOXpq0dfkdmkTOVmAG96OsaTAUS65lflTsZMGclsbt26JSSLlSZNGoobNy45jUEDBkn5/FjO~HHjLREJCIY8efMIHW9F/A82QVPBcs/TcTEMIMuUwPK4fmNUe0P40EyggSYaM8hfID85DcgcQe5IEjtBe~SC~QvIaYjuuC5fvkxmkyVrFvVd2DSPv4S3wQiX1HdEa36M4NzZc0LH582Xl5zIlElThAUgJOEBdgBok3Qa~fLlEzreCjXrzFncEqN3mGP3m6fjdBlAK7KsogawcOHC5ETQ~hQxNIIksYsjh4/Q/n37yWmgA0Q06YgSH7PJksXNA7zk7ThvBvCmjx9mCqIGEFtgswe5G8X6deu5/JEkdoB2yD69nDE1UEvhIoXphRde0H08tvlWDEPSeIDBGUDNDzMFiCKIBIfxphQsVJCcihPkjyTGgLifFZ0RRlCseDGh48~eOUtmA6V4TQmMmAFk~2UIB7oCU1YYQHDyxEmh40XfHDsB~aN1a9eRJLxBG~TYMWPJqRQvUVzoeNGdnBFky55N~5CwBwgilS8w/Dhd~nRkNqKxg5IlS5KTQSzwt99~I0n4gjZItEM6kQQJEgiLj1gR/8ud2y1L/TjaofOILwPo9puLZn6M4NDBQ0LHZ8~R3ZJJdkYBEQhkhSXhya2bt3gbpFMpV76c0PGPHj6izz77jMxGUxHiM7juywAeUd/Jl998A4gAKiSC9IIhzRUqViAng7pAkb9Z4hx69XR2nLdK1SpCx~/du5esQBMKO~LrWF8GENFLVztG/vzWFBof2HdA6HinG0DIIaE~TBJebN~23ZJ6OKN4Pc7rVKJkCaHnHDxwkMwGjRuaXeARX8d7NYDMm/qdVO5j~gzpKU7cOGQ2Bw~KvYh4k1588UVyMjt37LQkdiIJDWh3HDzQ2TNhylcozyXm9YJSHytGQOQr4LZThQPn86rjywMER9R3ChY0v8zk2NFjQtXyKNQsVboUOZ1~ffqRJDxAWANtj06mevXqQsfjAm5FQq9AgQLqu1eYI~dzsLI/A~hmPa3ot8WLKOoN1fqgFjkd9EIvXbyUJM4G8z2cnthCFcj75d4Xeo5VXS4FCroZwCP~jhcygJofbhpbtmwROr5ylcr8TXM6KJmAXJLEuUQMi~Dtjk4GnyfRsNKmTZvIbBCi03StHfH3HJ8GkLmP99jNbeU~3EtsMc1m25ZtQtPUIIMjmrGyI9BRwwwRiTP5~MLHvM3R6YjuqE6fPk1ff/U1mY2HOuDz/p7jzwMEu5Uvnn/~eeFKcCNA9fzRI0eFnlO3Xl0KBzBFDuVAEucRDu2N8ePHp5KlSoo8hbZsEtuxGUWZsmXUdyOZA~c38KrHAO5x~0/KlCEr2LJZ7EVFLVCSpEnI6UAYVvYJOw~0NTpN5t4TtT~szR0fvWCntnHDRrKCipUqqu/u0fMcPQbwMFsu2WLRanCj2LZtm/DIwCZNm1A4gHKCfXv3kcQZIHGH2F840K5DO6HjTxw/wUM3ZgPJPo1MvzEGkLmRMH6uZAi8qvfSvUdmg/7JPbt1/U0uGjVuxLtDwgEUR0MpW2J/kPX99hv9s63tCsrJUqVKJfIUWvPRGrKCMu~77UxhgXWVjujxAIEttsHLlor1UWJgejgkQwDkk~bPnU8Se4M2xnAZc9CmbRuh45/8/MSy2cYam3Qk2nHzS0AGsOz7ZckKUBQtqqPWrHkzChcmTJhA33//PRmJqLpHzpxi4xDNAhc7ETDZLBTAUxcN1dgR6Olpkgp~WbFihSV/O0reihQton5I91ZRl7Qrs6aX/vvvP0yL42cNEgxvvPEGz86aDbzAYRHDdB~PrDXa~G7fuk1OB2GAUSNG0ZRpxhXWjhw1kpImS0r//uN7Ct//nvsfVatWjb~WdgShmZWrV1LkpUhdx1epZvzO4NSpU7yNMRzo1LmTcPjIqsJ9TfID7CKd6P4LmQGcym66Kve7delGq1auIrNBo/PVG1eFCjNRi9WhXQcKFw4dPUTZsmUjiX1gnw8qWrhoWFxoUfpy/dZ1od5f7M4~qPkBWcGqNauoXDlXcvYsM9y6e3b1boGBW3SzZq2aZAWPHz~m7Vu3Cz0HvytUIsIFWRZjP6DzFw7GD7Rq3UrI~IEli5eQFcBYq4wfEKqXEzGAkMe6o9wpWqwo3wZbwYzpM4SOx7yQzl07U7gA~fzNmzaTxB6gXRFti~EAdlYtW7cUes6DBw8s2/pXrVZVffc/tjaQALoNIHMr8cNdDX4ojrTKC0SBqei8kOYtmmvrhBzNsKHD6OnTpySxHsz4sKL2LRTUb1CfEiZMKPScWTNm8RCAFWhs0Dlmpz4lAUQ8QODmXtaoVYOsYvZM8VKDnr17UrgAufEZ08Q8YYnxoE0RU97CAWx7e/fpLfQcJEJXr1pNVgBDrVF/Fi5CFDWAbttgDCNP/G5isoJ9~/bRp3eEjD01bdaUkiRxfnucwtQpU7ncksQ6MN8X7YrhALo~RD/PixYusmwnUr1GdXWmGi7oRySIkAHUboNB3brWiQ7MmjlL6Hhc4fr0c~ZAak~g5mrI4CEksQZchEVFOuwKkgndunUTeg7OvwXzrPN~mzZvqr57jNknYW9A1AMEqH35z8svYSpr16wV9oAQ49AMTXY0mzZu4rJLEnNBW~Kg/uEzu6Vv/74UN15coeesWL6CfvjhB7KC7NmzU8aMGdUPLaUAEDaAzMpiTsgx5T7KSzRV2KaBk3DKZLGi4Oeee44iRoRHo7oCtmESc4FMmWhXkl1JkyYNtW7TWug58P4mT5pMVtG4SWP1XWjvr6MACMQDBEvJ~y9jKsuXLRf2AqFwqwmeOprLly9bUpQeW0E74rix4yhcGDZ8GIkC788qwQeEsurUq6N~aAVzzAIaQBKoAYTMraspFYIDceOKuc9GAS8QyQBRJk~dzOsDw4URESOkfL5JjB45mrclhgOFChfy1ErmE6u9PyhUa5Tp51KABGQAmbXFu~9yOV5~~WVLFZjRHyzqBULmR1TrzM4gFjNx4kSShJYrV65w7ydcmDBxAolipfcHNDtOtL5dogAJ1AMEi0iVDLFSfBRe4LSp00gU1DxZVcYTClCQeu/ePZKEjnAaVwpDkiFjBqHnoORFNO5uJOnSp9NOpwzY~wMBG0BtMiRT5kyWJUMA6pFEZ2fAjZ42Xdxw2pmB/QeSJDRs3bKVzp09R~HAO4neoYjh4slAtKFaWXvarr3brg0p6ICSHwrBeIDAzfp27NSRrALFqIMHDCZRSpcpzQsqwwVI54vOUZb4548//qChg4dSuDB/wXzhshcYPiu7j9DKWq9~PfVDKwNNfigEawDRePylcgdCqXBRrQKFqadOniJRxk8cT/HixaNwoVfPXnFtvTwAABAASURBVEJjRCX~gefz8KHfIWOOAH3xgezWrJ5x3KqNm0rN32yJBzA1BGUAmfXFLzFJdZ86dLRWd693r97CjdnQGBw5OjzUPABkmRYvWkwSY8CM22lTwiNUguTf8JHDSRQkf6yccYxZ35DpUrFRz9hLfwTrAQIMqnis3MEgIitVV/DhhzabKOgQsWrWSSgYN2acJYrd4cjQoUPDRnln4eKF3JiI0runmEiC0TRo2EArvyde~~aBoA1g9B7crSGwdVuxqnKjGR4xnL79VjxNP2P2DMs0Do0G8kyoV5MEB9oMN23YROFAx84dKUfOHCQKpO6tbLfEzhK/uwqUvpwhAzBkZiTbciZjN~gL4pXFUG3OniU7DxxbBbo9li5fSqJAaLRNK7FpWHYFbX/HThwTLnWQPKNU8VJhMeAco2yPHj8qrPT81aOvqGD~gnzWsVVA9HTxUreQTn1mAA2Zv2nEFhgWGokQ1zh4xNSs9gKhUBvIMHEILIZLVhiZ8b59~pIkMDDjNhyMH5g7f66w8QMdO3S01PiB/gP6q~/eIkHVZ18YYgCjQXOkK/uAqVKBxBqMBIObfv75ZxIFbXJp30tL4QCUs8NlUpmZ4EM/bMgwCgeQ4MuRQ3zrC6Wh48eOk5XA~9NUloyNTr4agmEGkP1Sn5CqKBGJEKu9wO~~~y6g2i2UxKxZt8ay/majQXE0umUk~pk0cZJlUk9GglBQ23ZtSZQff/zRFl0vffq6KR2h08HQPkQjPUAAgTSXdUZhtNVe4MoVK2n/vv0kCsoFEEMUnY1qR1C/NnuW~AiB2MqXX34Z0MgFu4FzePbcwP6O9m3bcyNoJdWqV6OMmdw0/0awz6OhBa6GGsDogSQukQR4gShetBq8md98I96~g6HqgdRM2ZHJEycH9BrERuAx//23YbssS0Cb56qPVmlVU3Qxb~48OnjgIFlNv/5uHqjh3h8w2gMEqCh2nT12iAWiJKRVi1YBzW5A72E4JEUQ04JklsQ3aCPctXMXORnsWpavXE7pM6QnUW7evEkRQ60XDMZnThP7G2i09wcMN4CevEAYQas5c/pMwBpms~bMoqzZspLTwQgBVPRLPIP2QbQROp2JkydSiZIlSBRcJJs1bmaLeLEm8xtpVNmLllB4gABeoKtpEEPJ303yLlkNuiNOnxYXCoDe4Zq1a8JirnCvHs7/gIcK6Eqik8jJIOERqDQdzo3PPvuMrAbttJoqjJCpUITEAEZ7gdOV~4hDDB9hj1hay2YtA~oSSZQ4EY~pwBg6mYsfX6SNGzaSxB2EScaOHktOplLlSgH3tKN91MpeXwXUEGtmE59n9mQrhYhQeYBgFFvfKXdq1KxBBQsVJKtBaUzTRk0DCnLnyZuHG8EXX3yRnAxGaVpd3Go3YPysznoGQ~nSpWnRkkUUCJcjL1O/vvYQekXSMU7cOMpdxPxCqrEXMgPIrPYTduNWxDNx0kTenmU1Fy5coOHDAvNIEVtBgPn5558npwI583BRNzGCWzdvOVo9p2ixorRi9YqAZtzA6Deo38AWWe~cuXJqR2ssZHbkPIWQkFoj9ssvZTdnlfvoSYUWmR2YM3sO7d2zlwIBuofoTbSDMQ~UmTNm8no3SZR~YiAVAnagQIEC9NHajwJqc8Pf3KRRE0sVntVMne4m8AIHKuSDl834BHdV3~k/sL9tkgltW7el69evUyAg3jJvwTxyKpjsNWTQEIrtoF8cFQJOpEiRIrRu47qAy8ygmmSXv71Zi2aUJUsW9UNDmAP1PYUYU9oc/vvvP6SwXb4tgvDt2thjIhuy0/sP7qdEiRJRIKDPtmXzlo5VYN62YxsfjRgbQblHkYJFHDngvHCRwrRuw7qAk3KYp92ze0~yAwkTJqRzH5~jOHFcsb~bbGUNRd2fFrP2cN0oaoAJ54PaH1Cp0qXIDkDup84HdejXXwOb84peyxWrVjg2Jojtn6iCdrgwb848Rxo/xKGDMX5Hjxy1VTkURlKojB/obIbxA6YYQPbHfM1u3F7xqdOmWt4hooBtcNPGTQOOA71f7n2eGHEiqHtbsSx85tzqBdUAEyc4b44yzrUNmzYEbPxwriPuZ5eLHv6eKlWrqB9axuzFATIJ06L40QkR1xjNJEmT0IBBA8gu4KoYjHZeufLlaOPmjbYx6iIgFvTLk18oNjFqxKiAvX6rgDhAMBfaRw8f0Ye1PrRNCdTrcV6nKdPcZgxjxkcPMhGz05hQRnB90tq0bUPZc2QnuwDp72BGH0I8YfPWzeo6JkfAi4DHOLsIWAS0A65auYqcRP2G9fk8j0BKXQCEMKpUqhJQE0CoGDpsqDb23ok5So/JREzXemKuN~KBLrOPk7F0idJkJ/oN6Ec9ewUeIL527RrVrFbTUYW1KOk5fe40pUmThsKd8u~X5x0xTqFNuzY0avQoCpTvv/~eKleoTJ9//jnZhQIFC9COXTvUD61lxq8emYwVhWyYrOzaCmfLlo369reXbDu6AmbNnEWBgnT~voP7HDWLA/HP/n37U7iDmS9OMn4TJk4IyvjhIly1clVbGT~0xmpKyOD1WTJP1xK1T~YFQqfnlnIfH75KFSpZOnnKE2PGjdHOIhUCQ6Q7tu9I27dtJ6ewes1qHpgORzCkK3fO3LwTxu4kfjcxrf5oNWXLno0CBeMgqlSsQjdu3CA7MXP2TG3HR2Pm/a0kC7CklYH9sZDc6K7cx/YLfYx2i53BI1qyeAkFyquvvso7RmBIA43dmE04y~dPnzrdEcYPdZmY5heM8cNM6OpVqtvO~CHjqzF~a60yfsCyXi72R6PvxdWLljRpUho3fhzZjT69~vB6sWCAF4l4BxRl7A7q4hYtDKyp3s4gAzptqv37nzEDA8Xpb775JgUKjB88P7tNtEuSJAnNmDlD/dBXbLUnC7F04AXbCkMk8BpbrncbXRXbtm4juzFy1Ehq2158uIwaxGPat2lPBw9aLzfuC5QnXLh4gRIkSEDhAmY9I/5nVyADtWzlMipYMDjFJAxygud369Ytsht79u3hikoqyjNHSHx2rYFY2s3P/nhcAdyCnyiQRo2g3Rg0cFDQg3JwVV~zfg0Nixhm686RX3/5lUaPHE3hAmLLdjZ~EDQ4fup40MYPxd1IeNjR~HXv0V1r/KZZbfyALUaeaXuFIyMjqWypsmRHunTrQoOHDKZgQSYSYgz37t0ju3L42GHKmtX5owDKlCxDly9fJjsCcZAePYOv/X3w4AHVqV2HPvvUekVnLZDrQn2sCsxlyMsM4J9kMXbRc0IcwNWUiSHO02bYM16DQHrjho2DrqbPnSc3v~p36tLJtrJa4VAWg4JnOxo/xMN2791tiPE7dfIUr6W1o/FD3BuJQA2N7WD8gC0~eezFQMVwbbZcVqVBwwbUuEljsiN7du~h8mXL09dffU3BgLY5VMPvO7BPOwPBFkAqaeuWkKmRhxy099lxEl7FShX5xS9vvrwULKtXraaa1Wvybh67AY1ClPJoEjrt2ec9kmyCbVwP9qKgOrW1~rFxE8YFVQoQSjA~sFSJUvTJxU8oWHLkzMHLHuAN2K1cBq2BqJ9zIhMnTuRJAbuQPHlyWrJsCe/njRcvHgUD5Nd69~pNXTt3ta2Y6/SZ07WtrvPY53wu2Qhb7b3Yi7Oa3bhqYTB7A1eQN954g~wIbzGqWJnWrV1HwYKrJeJBB48ctFXc7eHDhzRj~gxyGuh8CLZ8yShQD9qnXx/eaqhRPgmIx48fU/Wq1Xnvul1p2rwpl71TcYKtzmQzbJEEUcMSIjDKqIOprDx26tQpntq3M5D6h66ZUcycPpPGjR1HT58~JavBVv38x~d5d4JTaNSgUcAjD4ykZq2aPOtvVGUDEoT424INv4SSfPnz0a49bsPlv2ArD3NwviObYbvoO3uR4M83ZOuB8ljhwoVp7nxbec4xQMdIhXIVuFdoBEiOoBavXn3T~8NjACM8dGjIRrMazulTpy03ftj6oe5t/sL5hhm/LZu3UKXylWxt/FKnTs3bKVVgPnh1Oxo/YDsPUIF5gggewG2OqzwGAUsMN7czyHqtWLmCcuXORUaBiv6~vfrSuXPnyEo8FLLaDsTGihctbtmAc3jJgwYPojp16~BiTkYxoN8AWjB/AdkZFHNDBCRlypTqhy3r89WDbceasRcNtQsIIrgivL1696L6DeqTncGELQg7YAtrlOouYoI79~zkAfSMmTKSVfTtbS/VHk/AE7fC~GHQF2banrtwjve6GmX8UCdavEhx2xs/hEnWb1yvNX4RdjZ~wLYeoIJWPxBXeKT9sc2xO0WKFqF58~cZ2gMMo7pr5y6aOH6iJb2eyOzZ9SKEHti8ufKaWhLyzjvv8HBFs~bNeLLDSFYsX0GDBgyy/RB7GHtsezEuVsUS9ngLsjm2N4CAfeghnOAar/nk5ydUvlx5unP7Dtmd~PHj05x5c0IiMYWJdJjve~H8BTILfODPXzzPNd3sRr8~/UwTckiRIgV17NyRXwyMNnw4v9u1bcdHdjqBSVMmUZOmTdQPwTspwQyg7WWFnGIAsVXfw5bLikDiu8L7FRwz3BsnSMTwiJBIfkFVG33KKFo2Q8qqc9fONGSovWYK37p5i8f~Ql0Th2mGGOVQpmwZQ2N8CgcPHKTu3brzaYVOoFv3bjRw8ED1Q/BKCpsx09cIHGEAATOCqBw9zparshLSTejIcIr0/DuJ3uFiD6ESHMW8B9SGrV69mh5~~ZBCyYVPLmjjPZZSo1oNOnniJIUCeHjw9Fq3aU3vpXuPQgG27xjKtWnDJnIKqFCYMcutRhRGD8bP/luzaBxjAAEzgqgngBF0Da64cvkKVa1SlSuYOIXqNarzLhcEzkPF6dOnae1Ha2nr1q0hmfhWoWIFPg/ZDiAmirGmRoP2xJatWlL9~vVDKta7Yf0GLkSLAmengIJuiBir~thRsFqWGb/QXIVChKMMIGBGEMYPRtBVXIVmcFTGOwm0Qg0bPizk/c6o4du1YxetW7eOb6~MBAofUPqwmjw583A1FCNAjLNqtar8Ax7qvw0ZXmTWDx08RE7Cg7rL3xRV67eLHIbjDCBgRjALuznKlsuFgkBBMMPNrQIDlBBENqO~DnpxGzds5B5H5KXg~9Ex9OnEqRNkJTOmzeBzjYMB70H5CuW5SEHOXDkp1GAe8YTxE2j~3PmOGz~A12fr9q3qJBiMXyNm/NaSA3GkAQTMCOZjN3BpXIXSa9espU4dOpETqVW7Fg0fPtw02fwvvviCZ5Fx4YDqC8qLAiHYwVHBgK6b3Dly8~FTIkBwAnM3sI2vXLkyJU2WlMxi5YqVNHL4SFuJNOglU~ZMtH3ndl7ZEA28jQZONX7AsQYQMCNYkt3sZusV5TFkQlu1sOYDGSwoJu3StQt16NiBy9KbBaaHoeQCSQR4hsgq6wVCFSiLsUKwonPHzrTmozW6joW3Wrx4cb59K1asGMWNF5fMBOGH4cOG0/Xr18mJoLMJhc5BxFFzAAAQAElEQVQq4wfaMONn7wptPzjaAAJmBKuyG8ixuIzggQMHqGmjpvTnn7bQXBQG~mmdu3SmVm1aGV5jppdLn1zixhDN95cjL/NbbyBRMHb8WDIT/G5lS3tWDcfFI1vWbPxDi8b8YsWLWaYodObMGRoZMZLOnj1LTgVDzNeuX0uvv~52UR7AjN8YcjiON4CAGcFS7AbDd13vELZ1dT~sa/sqel8kTJiQuvXoRk2bNaWXX36ZrAaeIYwhWs0~vfMp3X9wn~7fu88TLafOnKJ06dORWUB4ArM~UJaSJnUaypwlM9~iQU3cDuKyuICMHDGSjh45Sk6mTJkyfFiT6vxDf2cfZvwmUhgQFgYQMCOYn6KM4DvKYzgJa9WsxSvrnQwa7Nu1a8fbrczcGusFNYcoh3g3ybtkBoj5PXr0iNKmtZ~K9vFjx2nO7Dm0f99~cjrQ89OoMCHhAXEDfXEHBxA2BhAwI4gqVdQUJFceu3H9Bn1Y~0MuUuB0YPxatGxBbdu1pUSJ7D9jODYBUdw5s~bYbhZvoEDQdOIkNycPsuC1mfHbQWFEWBlAwIwgjB~MoKtkH8avXp16YXNygtof1uZN~CjhkFgDCsw/~ugjmjVzVsg7b8wEqjbtO7jNK/8/tmox43eYwoywM4CAGUFsg5Edzq08hlhgsybN6PCh8HoPMV0Ofca1PqhlWcIktnH~3Hlavmw5rzgQLcGxMzh/li5fSqXLlFY/DPXVcsz46S8NcBBhaQABM4Ko1NzAVkXlMRRJDx44mObPm0/hBlq1PvzwQ2rWohllzpyZJMaCUiHUmcLw3bxxk8INxJnXrFuj3VFco6gOD/vN2zSIsDWAgBnB59kNrJ2bLhl01np272mYYKndwEkMj7DmBzX5JDJJYCC7DWn9TRs30YH9BxxbVuUPXDDXb1rP2wBVIH0N42e/eZsGEtYGUIEZumHsxm2oBbbCLZq3CIlQgJ3A7NkaNWtwg4iyGol/YPQ2b9pMu3ftdnQZlR7Q9wxFF02N33qKyvY6cx6qALHCAAJmBOEFzmbLVdAELcEGdRvQjRs3KNyBdh2k9VEUXKRYESpcqHBIFU6cAsIiUBQ6cfwEnThxgqvoOElZKFCef/55runYoVMH7bcgPtyDnS/huT3SEGsMIGBGsAS72cKWW1uASEtVOIHGdhhETN0rVKiQLWsMQwG6WqAgBKMHg~f0OlFRMLwIxc0FCxbUfqszM3wzKRYRqwwgYEYwBUW5~PnVjy9fupz69~sftnEef8AjyJEzB59jUqRIEf7hCAeDiDjv5cuXucFDrzNmySChEVvJly8fLVm~RFtHikxvPWb8nN22EgCxzgAC9qF4id2gytNtUj36S5s0bkKPHj4iCVGqVKkofYb0XEggQ4aohft2nAcCPvv0M7pz5w4PaUAiH~16t27dssVweTvQrn07GjFqhPZhGD0YP/sOGw4hsdIAKjBDWJvdLCaVpBa8gx7devAaL4lnEiRIQClTpaQkSZLwLHOy5Mm4scTjb739FiV4O4Hh3iOGgX//w/f0~IfHXPz0yy~~5JJeDx8~pAf3H/CvJZ5B8mvWnFl8nokKxPgwZHsQM36BaaGFAbHaAAJmBNHBv5GtbOrH169bT7169Ar7LGAoQW0ZjGH8N~JzrxFyXyi2ffU1tl55lT/29z9/0~~//c5fZxQV41ZZ337zLf3w~IdYkZQIFZg/g1GmuDipgPY~REx3Uywn1htAEF00PYutZurH4VW0aNaCiypIJE4CF5qIERHUvEVz7bcg4Q3jd58k0gCqYYawEbuZw5arPgRKyZMnTaZJEyYFrJoskZhJpkyZeEtbmrRp1A9jyzuJrX6xecurRRpADcwIQmMJEt9uQzqghdexXcdYUTMocSYvvfQS9ejVg6uKv/jii~pvQQqpCTN8zpi0biLSAHqAGUGcPaPY6kWq1wge4IzpM2ji~In0xx9hXyQvcRAYqjV7zmyt1wdg9GD8nK8HFwKkAfQBM4Tl2M1Kttx6yDDOsF2bdlyRWGJfoJSDZEvk5ciwbXlEth0dHYj1odtHQ3f22FSSeEUaQD8wI4j02Wi2MGnpf6rHadmSZRQRERH2/cQAw4QwVwOS~EbN4A0FaPdr274t733GlhAguzxl0hSaOmVqWAlglCxVkmbOmulpkiDmZrdkxu8OSXwiDaBO2AenGLtZxJbb4AvM2h06eCgvmwlXunTrQn369nHNhciUPhMfSekPZCJTp07Ny14wO0TPc9Tg/8uWPRv98ssvvKj577//9nk8ulg2bt7Iu1o8AYGDNq3akNNJkSIFFy2tXKWy9lt4gRG2WR5benmDRRpAAZgRhAWAqgxOMrcoM7bDkNi6du0ahQPde3TnHgaKnPGBU/jpp5/ovdTv~XwuDNfosaO5UKuaffv2UYe2HfjP8AUGHY0dN5YbNMzwBfDipk~dzjPynobfI~h/7uNzlCxZMn4f7wcGY9VvWJ/3viqUKl7KscrguKB07d6VOnXu5GlI1mq2ujLDJ3aVieVIAxgAzBCiaBqxldKax7nW4OiRox05~FrN/oP7uViClgvnL1DF8hV9Pnfe/Hl80Lsn0Jdb4f0K9Ndff3n8fpKkSejkqZNelWoQdujVs1eMx0uULEEbNm3gXyMkkSFdBt7XjULg1WtWu44bMmgIH1rkNCBpNnLUSE/bXYiVdpAZ3sB4jiTCQB6crTLsywZsfal6nHs9Zy~c5UNlnMyEcRNo/NjxNGL4CLet6~3bt30~D6Mx1cZv7py51L5te5fXlz17dqpTt47X5/fs1dNl/CBX1rpla67CrIDX9e23347xPHWnw7///esStYDii5o33rRmPnCgIKa5Y9cOWrBogdb4QcKmL1tZpPELHGkAg4CdeB~xmwwUtS129czFjx~fT9S6ev0qn~KmBOOdBLarE8ZPoLmz57oZl08//dTn89SS6ojbYQTBhvUb3GKkWbNl9fp89WzhFctW0JbNW3ho4dtvv3U9jhnAWhAnBChVgvetGEntzI7vvv2OnACUeZavXE6Hjx3mg8lVYP~/kK332Pk3PjaIloYSaQCDhJ2Av7E1nKIMIUpmXMFnXLHHTRhHFy9dpNZtWttiuLko2iHjd277TixiXq~CepuLfl9Pj2tBllkBPcSu56sM2d3P78Z43smTJ6lg/oKUNHFSyp8nvysEoZ2ad/bMWbIzqOdbtWYVHTh0gCpWihFqgHJLbna~tWbrW5IEjTSABsFOyC/Zasy~LExRJ6oLGEIkBS5GXuTjBp00vS1dOrekN5eb8sW5s~d41wyAdFbxEsUpW7ZsfIynwo7t3kfLLlm8xGUgMQi~Xv16NGrMKEqZMiV/DIOJsDXWgrgf5LC07YoY7q0ATUDld7Mb8PLWbVhHe/btoXLlymm/jTgfZvKWZCuSJIYhkyAhgiVESrKbMWzFkN1FTA1by0WLFtm~hhAxuX4D~vGvYVySJEriMQurBtJYiFtpA/ZQeBk7eqzfJAQUqhcvWxwj1odtcK0atbjWnx4w7OfgkYM8k4zfuWypsrYzgEjeIOOOjLcHIFgAAb9lzPD9TRLDkR5giGAn7BG2CrEvkRFwq41BTG3QkEEUeSWSG5c333yT7Io6JgcPy5/xQwKjY6eOFDde3BjfQ/vgkyf~5ecRI/QkuoqpZUePH/WaYVaD0p2NWza6ymiQ/bWT8atQsQI3zshcezB~X7HVia307BxaJI1f6JAGMMSwk3czu8lOURljt/1jvHjxuIcVeTWSSxdpZMptAWryFPxtf8G8BfP4bGIYsIsfX6SUyVLywmlIi8HQT5k2hTp27uj1~fUb1OdbXoQJHj9~TB/U/IDH9ZCUAShynjptqs/EEv4fzLhVkjcQt503dx5ZzXPPPceN94lTJ2jFqhU8I65BKWROy86bWWzFzvkMJiINoAmwE/nf6IxxJoryCI~pv48Pe4eOHejqjas0bcY03sNqFzJmzOj62p8BxJZXHb~CcAS2vdjyI3an0LhJY68/A4XLCjBcx44e4yUtUyc/a2nF6~WpRhFAdBXGT/Fcz587TwvnL~T/J~Tgt~7Yyl9nD32zIQMGGUYfhdqokcSIAQ3X2WrHVgr2e01i63eSmMILJDGNaB02eISbo4upu1OUZ~hKDzdo2IAvxLmWLV1G69au89s5ESpQlKzOXPvLACd6x92DVSvmqLe~SkLD4/~ZJInra/X/rR1k5G3G8cTJE90uIPny56Ptu7bHOA7ZbZTphBLE92B40bKmbMVVoFpgJ1vT2XmxnySWID1Ai4gupsasYvRuDWLLbRITvARkjq/dvEaz5872NMIw5IhmgCGSoM7CYui24mmVLFnS9bivLpmbN266vq5eozovBYEIQ7fu3dyO81aPqDagWvC73b51m/cEYzsaChDGwO~KjD/ie/gbNMYPV4LpFFXHV1UaP2uRWWCbEK1BWJOigt/FPB2D8g~UkOzcvpPOnj0bcmUTGJ/xE8bz2R4gdcrUfrPWqz5aReXKP9sGI/b3448/usW7Fi9aTH179/X4fNTBoRTEF4cPHaY6tT13k4wcPZLatmtL33zzDV2/dp1uXL/B~7PxNSbE~apBDJSkyZJSpUqVuKdXsFBBb2IMUNLF2AUIFcSuQcQ2RhpAGxK9PcbIzoZseZxBCS9q185dfB09cjQkH2wFxNXee~89XSICiAMuX7HcaxwTvcA1q9X0OZsXBmxoxFCtqjFn/779fJC9Ny8SxhpF16EOG8BDV4weuja8AHcY~~~ZzOgdJIntkAbQxjBDiMZVTLVB2jStt~MwNe3w4cN87d29l3s/VoLtZeOmjbknGOf1qL5eSFkdPHCQ5s~b71fWCsCrSpUyFdWuU5uSJk1KR44coUMHD7ltkc0EF4HCRQrzuB5KWNKkSePr8B/ZWsLWVGb45LxOGyMNoANghhDvE2aUVGerBltZfR2POBc3iGyriO4HbT~sRB9ooytVphSVKlWKb2399HSjdm8bWxgofVCWsDgDaQAdCDOISKN~SFHGEMXWPiP6UEQ5feo0nTp1iuvkSYPomUyZM/EuFBg7KGBrZul6AjEBGDwYvvNShNR5SAPocKIl~yENXI0tZB/i~DoemVAIDpw~fZoLA2A5XbswEODN5cqdi/fgIsOO5al7xQOo4YTB28wM3uckcTTSAIYRzBhij1aKooxhVbaS63ne/fv3KfJSJEVGRkbdsvV///d/FC7A2MG7Q7IiR46ohfs6ZcqQTdlLUUZvFzN6P5IkbJAGMIxhBhFxQ3iHRSlKlEGXiwMw~Q6GEOUjd~/e5UYScz3s7C2i/S5FyhS80BqzSNANohg9Qc5RlKLPHmbwDpEkbJEGMJbAjCHihCjGKxK9YBR1eYhq0NoG4/jg/gN~i4zzzz/9zD1GlJ7gVrmP~r9gwbY0frz4vBgaQrPx4sdzfZ0gYQJKnjw5N3gwfN66Q/wAV/c0Wyej1xlm9J6SJFYgDWAshhlFdKHkANBaeAAAANBJREFUYytz9EKvMpp/DRUsfPLzE3r6x1PeGvfH0z~ivma3f/z5Bz33v~d4iQna3l559RV65eVX~C3uh0A38Ub0uh59G8mMXXhMsZIEhDSAkhgww4iaQ8UgouAtdfRKR/YHGnqQjL7HFpIUKBy8Lg2dxBPSAEqEYMYRzbaKQUQ5DrzIxJr1CoWGh2x9Hb2~il6Y0s4NHjNyn5FEIoA0gBLDYUYS3f9IsaKXLdhzDD1~fzLjFrpeP0msRRpAiUQSa5F6gBKJJNYiDaBEIom1/D8AAAD//8WXuqgAAAAGSURBVAMAHm7VMwdy/aQAAAAASUVORK5CYII=".split("~").join("+");
window.__LOGO_STD=LOGO_STD;
Object.defineProperty(window,"__CLUBLOGO",{configurable:true,get(){return (window.__VEREIN&&window.__VEREIN.logo)||LOGO_STD}});
const STD_TEAMS=[["a1","A1","U19",1],["a2","A2","U18",1],["b1","B1","U17",1],["b2","B2","U16",1],["c1","C1","U15",1],["c2","C2","U14",1],["d1","D1","U13",1],["d2","D2","U12",1],["e1","E1","U11",1],["e2","E2","U10",1],["f1","F1","U9",1],["f2","F2","U8",1],["g1","G1","U7",1],["g2","G2","U6",1]];
/* Mannschaften heißen A1 bis G2. Das Alter (ak, „U13“) bleibt nur zum Rechnen gespeichert (Saisonwechsel, Spielform, Kaderplanung) und wird nirgends angezeigt:
   U19 = A1, U18 = A2, U17 = B1 … U7 = G1, U6 und jünger = G2. teamsK benennt alte Namen („U13“, „G“, „Minis“) beim Laden um, wenn der neue Name frei ist. */
const akK=window.__akK=(u)=>{const m=/^U\s?(\d{1,2})$/i.exec(String(u||"").trim()),n=m?+m[1]:0;return !n||n>19?String(u||""):n<7?"G2":"ABCDEFG"[(19-n)>>1]+(n%2?1:2)};
const teamsK=window.__teamsK=(L)=>{const da=new Set((L||[]).map((t)=>String(t.name||"").toUpperCase()));return(L||[]).map((t)=>{const n=String(t.name||"").trim(),k=/^G$/i.test(n)?"G1":/^(Minis?|Bambinis?)$/i.test(n)?"G2":akK(n);if(k===t.name||da.has(k))return t;da.add(k);return{...t,name:k}})};
const vereinK=(V)=>V&&V.teams?{...V,teams:teamsK(V.teams)}:V;
/* Rechte einer Person in einer Mannschaft (Liste), unter Berücksichtigung der Kaderfreigabe mit Ablaufzeit */
function rightsIn(me,rolle,tid){
  if(rolle==="admin"||rolle==="jugendleiter")return RECHTE_ALLE.slice();
  const r=((me&&me.tr&&me.tr[tid])||[]).slice();
  if(me&&me.kader&&(me.kader[tid]||0)>Date.now()){["kader","kaderbearb"].forEach((x)=>{if(r.indexOf(x)<0)r.push(x)})}
  return kfApply(me,tid,r);
}
/* Einzelfreigaben der Kaderplanung (kfrei): kein / sehen / bearbeiten, mit Ablaufzeit */
function kfApply(me,tid,r){
  const k=me&&me.kf&&me.kf[tid];if(!k||(k.bis&&k.bis<=Date.now()))return r;
  if(k.stufe==="kein")return r.filter((x)=>x!=="kader"&&x!=="kaderbearb");
  if(k.stufe==="sehen")r=r.filter((x)=>x!=="kaderbearb");
  if(r.indexOf("kader")<0)r.push("kader");
  if(k.stufe==="bearbeiten"&&r.indexOf("kaderbearb")<0)r.push("kaderbearb");
  return r;
}
window.__kfApply=kfApply;
/* Betriebsart der bisherigen Mannschafts-App: voll (bearbeiten), lesen (nur ansehen), scout (nur Kader & Scouting) */
function modeOf(rights){return rights.indexOf("bearbeiten")>=0?"voll":rights.indexOf("sehen")>=0?"lesen":(rights.indexOf("kader")>=0||rights.indexOf("kaderbearb")>=0)?"scout":null}
const lowC=(s)=>String(s||"").trim().toLowerCase();
/* Einladung per Link: angemeldete, noch nicht freigegebene Person schickt Name, Rolle(n) und Mannschaft(en) als Anfrage */
/* Mehrere Aufgaben mit verschiedenen Mannschaften: steht kurz im Feld „wo“ (höchstens 80 Zeichen): „#“, dann je Aufgabe die Nummern ihrer Mannschaften in „teams“, getrennt mit „|“.
   Beispiel: rollen [trainer, cotrainer], teams [d1, b1], wo „#0|1“ = Trainer der D1, Co-Trainer der B1. ivJe liest es wieder (auch verein3.js). */
const ivWo=(rollen,teams,L)=>{const w="#"+rollen.map((r)=>{const x=L.find((y)=>y.r===r);return x?x.teams.map((t)=>teams.indexOf(t)).filter((i)=>i>=0).join(","):""}).join("|");return w.length<=80&&L.some((x)=>x.teams.length!==teams.length)?w:""};
const ivJe=(a)=>{const T=a.teams||[],m=/^#([\d,|]*)$/.exec(a.wo||""),Z=m?m[1].split("|"):null;return(a.rollen||[]).map((r,i)=>({r,teams:Z?(Z[i]||"").split(",").filter(Boolean).map((n)=>T[+n]).filter(Boolean):T.slice()}))};
window.__ivJe=ivJe;
async function showInvite(em,tk){
  let inv=null,own=null;const FREI=!tk;
  if(FREI)inv={rollen:ARTEN_STD.filter((a)=>a.id!=="platzwart").map((a)=>({id:a.id,name:a.name})),teams:[]};
  else try{const s=await fs.doc("einladungen/"+tk).get();inv=s.exists?s.data():null}catch(e){}
  try{const s=await fs.doc("anfragen/"+em).get();own=s.exists?s.data():null}catch(e){}
  /* Wartet auf die Freigabe: Der eigene Eintrag unter mitglieder ist lesbar, sobald es ihn gibt, lädt die Seite neu */
  const warten=(aendern)=>{const nT=(id)=>(teamsK((inv||{}).teams||[]).find((t)=>t.id===id)||{}).name||String(id).toUpperCase(),nR=(id)=>id==="jugendleiter"?"Jugendleiter":(((inv||{}).rollen||[]).concat(ARTEN_STD).find((a)=>a.id===id)||{}).name||id,und=(L)=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" und "+L[L.length-1];
    const L=ivJe(own).map((x)=>{const f=/^#/.test(own.wo||"")?"":own.wo||"";return nR(x.r)+(x.r==="jugendleiter"?"":x.teams.length>4?", "+x.teams.length+" Mannschaften":x.teams.length?" der "+und(x.teams.map(nT)):f?", "+f:"")}).concat(own.sonst?[own.sonst]:[]);
    showWarten(own.name,["Konto angelegt"].concat(L),"Jugendleitung",aendern?["Angaben ändern",aendern]:["Abmelden",()=>signOutClean()]);
    kWait(async()=>{const s=await fs.doc("mitglieder/"+em).get();if(s.exists&&ROLLEN_V.indexOf((s.data()||{}).rolle)>=0)return true;
      const a=await fs.doc("anfragen/"+em).get({source:"server"});return!a.exists})};   /* abgelehnt: nicht ewig warten, das Formular kommt wieder */
  if(!inv){
    if(own&&own.status==="offen"){warten();return}
    showInfo("Dieser Einladungslink gilt nicht mehr.","Angemeldet als <b>"+E(em)+"</b>. Der Link ist abgelaufen oder wurde beendet. Bitte die Jugendleitung um einen neuen Link.");return}
  return new Promise(()=>{
    const form=(pre)=>{
      /* Aufgaben und Mannschaften zum Antippen, beides mehrfach. Bei mehreren Aufgaben hat jede ihre eigenen Mannschaften (zj: Aufgabe → Mannschaften). */
      pre=pre||{};const R=(inv.rollen||[]).filter((r)=>r.id!=="jugendleiter").concat([{id:"jugendleiter",name:"Jugendleiter"}]),TL=teamsK(inv.teams),zj={},ohneT=(r)=>r==="jugendleiter";let gemein=(pre.teams||[]).slice();
      ivJe(pre).forEach((x)=>{zj[x.r]=x.teams});
      const o=overlay('<div class="iv0">Wer bist du?</div>'+(FREI?'<p class="sb" style="margin:0 0 4px">Dieses Konto ist noch nicht freigegeben. Eltern und Spieler öffnen bitte den Link vom Trainer.</p>':"")
        +'<label class="ivh" for="ivn">Name</label><input id="ivn" maxlength="60" placeholder="Vor- und Nachname" autocomplete="name" value="'+E(pre.name||(auth.currentUser&&auth.currentUser.displayName)||"")+'">'
        +'<div class="ivh">Aufgabe <small>mehrere möglich</small></div><div class="ivk">'+R.map((r)=>'<label><input type="checkbox" data-r="'+E(r.id)+'"'+((pre.rollen||[]).indexOf(r.id)>=0?" checked":"")+'><span>'+E(r.name)+'</span></label>').join("")
        +'<label><input type="checkbox" id="ivs"'+(pre.sonst?" checked":"")+'><span>Sonstiges</span></label></div><input id="ivst" maxlength="80" placeholder="Welche Aufgabe genau?" aria-label="Welche Aufgabe genau?" style="margin-top:10px" value="'+E(pre.sonst||"")+'"'+(pre.sonst?"":" hidden")+'>'
        +(FREI?'<label class="ivh" for="ivwo">Mannschaft <small>mehrere möglich</small></label><input id="ivwo" maxlength="80" placeholder="Zum Beispiel D1 und B1" value="'+E(pre.wo||"")+'">':'<div id="ivt"></div>')
        +'<div class="ms" id="ivm" role="alert"></div><button class="pr" id="ivgo">Fertig</button><button class="ln ivx" id="u13so">Abmelden</button>');
      const m=o.querySelector("#ivm"),gew=()=>[...o.querySelectorAll("[data-r]:checked")].map((x)=>x.dataset.r),mitT=()=>gew().filter((r)=>!ohneT(r)),istS=()=>o.querySelector("#ivs").checked;
      const malT=()=>{const b=o.querySelector("#ivt");if(!b)return;const G=mitT(),je=G.length>1,nur=!G.length&&!istS()&&gew().length,offen=!G.some((r)=>zj[r]),S0={};
        if(G.length===1&&zj[G[0]])gemein=zj[G[0]];G.forEach((r)=>{S0[r]=zj[r]||(offen?gemein:[])});
        b.innerHTML=nur?"":(je?G:[""]).map((r)=>{if(je)zj[r]=S0[r];const S=je?S0[r]:gemein,nm=(R.find((x)=>x.id===r)||{}).name;
          return'<div class="ivh">Mannschaft'+(je?" als "+E(nm):"")+' <small>mehrere möglich</small></div><div class="ivk t" data-je="'+E(r)+'">'+TL.map((t)=>'<label><input type="checkbox" data-t="'+E(t.id)+'"'+(S.indexOf(t.id)>=0?" checked":"")+'><span>'+E(t.name)+'</span></label>').join("")+(TL.length>4?'<label><input type="checkbox" data-alle'+(TL.every((t)=>S.indexOf(t.id)>=0)?" checked":"")+'><span>Alle</span></label>':"")+'</div>'}).join("")};
      const merkT=(k)=>{const L=[...k.querySelectorAll("[data-t]:checked")].map((x)=>x.dataset.t),r=k.dataset.je;if(r)zj[r]=L;else{gemein=L;const G=mitT();Object.keys(zj).forEach((x)=>{delete zj[x]});if(G.length===1)zj[G[0]]=L}};
      malT();
      o.onchange=(e)=>{const t=e.target;m.textContent="";
        if(t.id==="ivs"){const i=o.querySelector("#ivst");i.hidden=!t.checked;malT();if(!i.hidden)i.focus();return}
        if(t.dataset.r!==undefined){malT();return}
        const k=t.closest(".ivk.t");if(!k)return;const A=[...k.querySelectorAll("[data-t]")],al=k.querySelector("[data-alle]");
        if(t===al)A.forEach((x)=>{x.checked=al.checked});else if(al)al.checked=A.every((x)=>x.checked);merkT(k)};
      o.querySelector("#u13so").onclick=()=>signOutClean();
      o.querySelector("#ivgo").onclick=async()=>{
        const name=o.querySelector("#ivn").value.trim(),rollen=gew(),G=mitT(),sonst=istS()?o.querySelector("#ivst").value.trim():"",je=!FREI&&G.length>1,
          teams=FREI?[]:TL.map((t)=>t.id).filter((id)=>[...o.querySelectorAll("#ivt [data-t]:checked")].some((x)=>x.dataset.t===id));
        const er=(t)=>{m.className="ms er";m.textContent=t;m.scrollIntoView({block:"nearest"})};
        if(!name){er("Bitte deinen Namen eintragen.");return}
        if(!rollen.length&&!sonst){er(istS()?"Bitte bei „Sonstiges“ die Aufgabe nennen.":"Bitte mindestens eine Aufgabe antippen.");return}
        const wo=FREI?o.querySelector("#ivwo").value.trim():je?ivWo(rollen,teams,G.map((r)=>({r,teams:zj[r]}))):"",brauchtT=G.length||!rollen.length;
        const leer=je&&G.find((r)=>!o.querySelector('#ivt [data-je="'+r+'"] [data-t]:checked'));
        if(leer){er("Bitte noch die Mannschaft als "+((R.find((x)=>x.id===leer)||{}).name||"")+" antippen.");return}
        if(brauchtT&&(FREI?!wo:!teams.length)){er("Bitte die Mannschaft "+(FREI?"eintragen.":"antippen."));return}
        const b=o.querySelector("#ivgo");b.disabled=true;m.className="ms";m.textContent="";
        try{
          const dd={name,rollen,sonst,teams,at:new Date().toISOString(),status:"offen"};if(wo)dd.wo=wo;if(!FREI)dd.s=tk;
          await fs.doc("anfragen/"+em).set(dd);
          own={name,rollen,sonst,teams,wo,status:"offen"};
          warten(()=>form(own));
        }catch(e){b.disabled=false;er("Das hat nicht geklappt. Bitte erneut versuchen. Falls es wieder nicht geht, ist der Link vielleicht abgelaufen.")}};
    };
    if(own&&own.status==="offen")warten(()=>form(own));else form(null);
  });
}
function showInfo(title,html,btn){
  const o=overlay('<div class="ms er" style="font-size:15px">'+E(title)+'</div><p class="sb">'+html+'</p><button id="u13so">'+(btn||"Abmelden")+'</button>');
  o.querySelector("#u13so").onclick=()=>signOutClean();
}
function showClubSetup(email){
  return new Promise((res)=>{
    const o=overlay('<p class="sb" style="margin-top:0">Der Verein ist noch nicht eingerichtet. Du bist als Besitzer eingetragen und legst ihn jetzt an. Mannschaften kannst du später jederzeit ergänzen.</p><label class="sb">Name des Vereins<input id="vn" value="" placeholder="z. B. TuS Musterstadt"></label><label class="sb">Saison<input id="vs" value="2026/27"></label><div class="sb"><b>Mannschaften</b></div><div id="vt" style="margin:0 0 10px">'+STD_TEAMS.map((t)=>'<label style="display:flex;gap:8px;align-items:center;margin:2px 0"><input type="checkbox" data-t="'+t[0]+'" checked style="width:auto;margin:0"> '+E(t[1])+'</label>').join("")+'</div><div class="ms" id="vm"></div><button class="pr" id="vgo">Verein anlegen</button><button class="ln" id="vso">Abmelden</button>'),m=o.querySelector("#vm");
    o.querySelector("#vso").onclick=()=>signOutClean();
    o.querySelector("#vgo").onclick=async()=>{
      const teams=STD_TEAMS.filter((t)=>o.querySelector('[data-t="'+t[0]+'"]').checked).map((t)=>({id:t[0],name:t[1],ak:t[2],aktiv:!!t[3]}));
      if(!teams.length){m.className="ms er";m.textContent="Bitte mindestens eine Mannschaft wählen.";return}
      const v={name:o.querySelector("#vn").value.trim()||"Verein",saison:o.querySelector("#vs").value.trim()||"2026/27",teams,arten:ARTEN_STD,bereiche:[],settings:{ausgrauenTage:42,erinnerungTage:21,loeschMonate:24},erstellt:new Date().toISOString()};
      try{
        await fs.doc("verein/main").set(v);
        await fs.doc("plaene/platz").set({plaetze:[],kabinen:["0","1","2","3","4"],extern:[{id:"erste",name:"1. Mannschaft"},{id:"ah",name:"Alte Herren"}],stdKabine:{},slots:[]});
        res(v)}catch(e){m.className="ms er";m.textContent=errTxt(e)}};
  });
}
function chooseTeam(V,me,rolle){
  const act=(V.teams||[]);
  const allowed=act.filter((t)=>rightsIn(me,rolle,t.id).length>0);
  let want=TQ;
  try{want=want||localStorage.getItem("u13team")||""}catch(e){}
  const hit=allowed.find((t)=>t.id===want);
  const mine=allowed.find((t)=>t.aktiv!==false&&rightsIn(me,rolle,t.id).indexOf("bearbeiten")>=0&&rolle==="team");
  const first=mine||allowed.find((t)=>t.aktiv!==false)||allowed[0];
  return{allowed,team:hit||first||null};
}
/* ---------- Konten für Spieler und Eltern ----------
   Spielerlink (#sp/<Schlüssel>): Konto anlegen, ohne Genehmigung mit dem Spieler verknüpft (höchstens 4 Konten je Spieler).
   Mannschaftslink (#mt/<Schlüssel>): Konto anlegen und Anfrage schicken, der Trainer ordnet zu und genehmigt.
   Danach: Der Schlüssel zum verschlüsselten Spielerstand kommt aus „kview/<mannschaft>~<spieler>“ (nur für verknüpfte Konten lesbar),
   die Ansicht ist dieselbe wie beim Spielerlink (links.js showViewer). Rolle und Name stehen im Konto. Ein Konto kann mehrere Kinder zeigen. */
const kls={get:(k)=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const nm2=(s)=>String(s||"").trim().split(/\s+/).filter(Boolean).length>=2;
async function myLinks(em){try{const r=await holNah(fs.collection("kverkn").where("email","==",em));return r.docs.map((d)=>({id:d.id,...d.data()}))}catch(e){return []}}
async function myAnfr(em){try{const r=await fs.collection("kanfr").where("email","==",em).get();return r.docs.map((d)=>({id:d.id,...d.data()}))}catch(e){return []}}
const kSo='<button class="ln" id="u13so" style="margin-top:6px">Abmelden</button>';
/* Wer bist du? Erst Spieler oder Elternteil, danach nur die Namen, die noch fehlen (nie zweimal derselbe Name).
   o.sp = Name des Spielers (Spielerlink: Spieler müssen gar nichts eintippen), sonst Mannschaftslink. */
function kForm(em,o){
  return new Promise((res)=>{
    const sp=o.sp||"",step=(r)=>{
      const kid=!sp&&(r==="eltern"||r==="beide");
      const ov=overlay('<div style="font-size:17px;font-weight:600;margin:0 0 4px">Wer bist du?</div><p class="sb" style="margin-bottom:12px">Angemeldet als&nbsp;<b>'+E(em)+'</b></p>'
        +(r?'<div style="margin:0 0 2px;font-weight:600">'+(r==="spieler"?"Ich bin Spieler":r==="beide"?"Beides: "+(sp?E(sp):"Spieler")+" und ich als Elternteil":"Ich bin Elternteil"+(sp?" von "+E(sp):""))+'</div><button class="ln" id="kfz" style="margin:0 0 12px">Auswahl ändern</button>'
          +'<label class="sb" for="kfn" style="display:block;margin:0 0 4px">'+(r==="spieler"?"Dein Vor- und Nachname":"Dein Vor- und Nachname (Elternteil)")+'</label><input id="kfn" maxlength="60" autocomplete="name" placeholder="Vor- und Nachname" value="'+E(r==="eltern"?((auth.currentUser&&auth.currentUser.displayName)||""):"")+'">'
          +(kid?'<label class="sb" for="kfk" style="display:block;margin:0 0 4px">Vor- und Nachname deines Kindes</label><input id="kfk" maxlength="60" placeholder="Vor- und Nachname des Kindes">':"")
          +'<div class="ms" id="kfm"></div><button class="pr" id="kfgo">'+E(o.btn)+'</button>'
        :'<button class="pr" data-kr="spieler">Ich bin '+(sp?E(sp):"Spieler")+'</button><button data-kr="eltern">Ich bin Elternteil'+(sp?" von "+E(sp):"")+'</button><button data-kr="beide">Beides: '+(sp?E(sp):"Spieler")+' und ich als Elternteil</button>')
        +kSo);
      ov.querySelector("#u13so").onclick=()=>signOutClean();
      ov.querySelectorAll("[data-kr]").forEach((b)=>{b.onclick=()=>{const v=b.dataset.kr;if(v==="spieler"&&sp){res({rolle:"spieler",name:sp,kind:sp});return}step(v)}});
      const z=ov.querySelector("#kfz");if(z)z.onclick=()=>step("");
      const go=ov.querySelector("#kfgo");if(!go)return;const n=ov.querySelector("#kfn");n.focus();
      go.onclick=()=>{const name=n.value.trim(),k=kid?ov.querySelector("#kfk").value.trim():"",m=ov.querySelector("#kfm");
        if(!nm2(name)){m.className="ms er";m.textContent="Bitte Vor- und Nachnamen eintragen.";return}
        if(kid&&!nm2(k)){m.className="ms er";m.textContent="Bitte Vor- und Nachnamen deines Kindes eintragen.";return}
        /* „Beides“: Spieler und Elternteil im selben Konto. Spielerlink: Konto des Spielers mit dem Elternteil als zweiter Person (zw);
           Mannschaftslink: Anfrage als Elternteil, nach der Freigabe kommt der Spieler als zweite Person dazu (u13kzw, siehe kontoView) */
        if(r==="beide"){res(sp?{rolle:"spieler",name:sp,kind:sp,zw:name}:{rolle:"eltern",name,kind:k,zw:"1"});return}
        res({rolle:r,name,kind:r==="spieler"?name:k})};
    };step("");
  });
}
async function kMsg(em,title,text){return new Promise(()=>{const o=overlay('<div class="ms ok" style="font-size:15px">'+E(title)+'</div><p class="sb">'+text+'</p><button id="u13so">Abmelden</button>');o.querySelector("#u13so").onclick=()=>signOutClean()})}
/* Spieler und Eltern warten auf den Trainer */
async function kWartet(em){const a=(await myAnfr(em))[0]||{};return new Promise(()=>showWarten(a.name,["Konto angelegt","Anfrage geschickt"],"Trainer",["Abmelden",()=>signOutClean()]))}
/* Warten auf die Freigabe: alle 15 Sekunden (und beim Zurückkehren auf die Seite) nachsehen; sobald es weitergeht, lädt die Seite von allein neu */
let kWaitOn=false;
function kWait(chk){if(kWaitOn)return;kWaitOn=true;const f=async()=>{try{if(await chk())location.reload()}catch(e){}};setInterval(f,window.__KWAIT||15000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)f()})}
async function claimSpieler(em,tk){
  let e=null;try{const s=await fs.doc("spielereinl/"+tk).get();e=s.exists?s.data():null}catch(x){e=null}
  if(!e||e.aktiv!==true||(e.bis&&e.bis<Date.now())){kClear("vsp");return"bad"}
  const kid=e.tid+"~"+e.pid+"~"+mkeyOf(em);
  try{const ex=await fs.doc("kverkn/"+kid).get();if(ex.exists){kClear("vsp");return"ok"}}catch(x){}
  const f=await kForm(em,{sp:e.n||"",btn:"Weiter"});
  const zr=fs.doc("kzaehl/"+e.tid+"~"+e.pid);let n=0;
  try{const z=await zr.get();if(z.exists)n=+z.data().n||0}catch(x){}
  if(n>=4)return"voll";
  const b=fs.batch();b.set(fs.doc("kverkn/"+kid),{tid:e.tid,pid:e.pid,email:em,rolle:f.rolle,name:f.name.slice(0,60),pn:String(e.n||"").slice(0,80),at:new Date().toISOString(),s:tk,...(f.zw?{zw:f.zw.slice(0,60)}:{})});
  if(n)b.update(zr,{n:n+1});else b.set(zr,{n:1});
  try{await b.commit();kClear("vsp");kls.set("u13kpid",e.tid+"~"+e.pid);kls.set("u13kzwh","1");return"ok"}catch(x){return denied(x)?"voll":"fehler"}
}
async function anfrageTeam(em,tk){
  let e=null;try{const s=await fs.doc("mteinl/"+tk).get();e=s.exists?s.data():null}catch(x){e=null}
  if(!e||e.aktiv!==true||(e.bis&&e.bis<Date.now())){kClear("vmt");return"bad"}
  /* Schon freigeschaltet in dieser Mannschaft: direkt in die Ansicht, keine neue Anfrage (ein weiteres Kind geht über „Einstellungen“) */
  if((await myLinks(em)).some((l)=>l.tid===e.tid&&l.gesperrt!==true)){kClear("vmt");return"drin"}
  let own=null;try{const s=await fs.doc("kanfr/"+e.tid+"~"+mkeyOf(em)).get();own=s.exists?s.data():null}catch(x){}
  if(own){kClear("vmt");return"offen"}
  const f=await kForm(em,{btn:"Anfrage senden"});
  try{await fs.doc("kanfr/"+e.tid+"~"+mkeyOf(em)).set({tid:e.tid,email:em,name:f.name.slice(0,60),kind:f.kind.slice(0,60),rolle:f.rolle,at:new Date().toISOString(),s:tk,status:"offen"});kanfrPush(e.tid);kClear("vmt");kls.set("u13kzwh","1");if(f.zw)kls.set("u13kzw","1");return"gesendet"}catch(x){return"fehler"}
}
async function elternStart(em){
  let links=await myLinks(em);const sp=kKey("vsp",SPKEY),mt=kKey("vmt",MTKEY);
  const waitLinks=async()=>(await myLinks(em)).some((l)=>l.gesperrt!==true);
  if(sp){const r=await claimSpieler(em,sp);
    if(r==="bad"&&!links.length)await kMsg(em,"Dieser Link gilt nicht mehr.","Der Link ist abgelaufen oder wurde erneuert. Bitte den Trainer um einen neuen Link.");
    if(r==="voll")await kMsg(em,"Dieser Link ist schon vergeben.","Pro Spieler können sich höchstens 4 Personen über den Link verknüpfen. Bitte den Trainer, dich freizugeben.");
    if(r==="fehler")await kMsg(em,"Das hat nicht geklappt.","Bitte öffne den Link noch einmal. Wenn es wieder nicht geht, frag den Trainer nach einem neuen Link.");
    links=await myLinks(em)}
  if(mt){const r=await anfrageTeam(em,mt);
    if(r==="bad"&&!links.length)await kMsg(em,"Dieser Link gilt nicht mehr.","Der Link ist abgelaufen oder wurde beendet. Bitte den Trainer um einen neuen Link.");
    if(r==="gesendet"||r==="offen"){const n0=links.filter((l)=>l.gesperrt!==true).length;kWait(async()=>(await myLinks(em)).filter((l)=>l.gesperrt!==true).length>n0);
      return kWartet(em)}
    if(r==="fehler")await kMsg(em,"Das hat nicht geklappt.","Bitte öffne den Link noch einmal.")}
  /* Ist das Konto verknüpft, wird der lange Einladungsteil aus der Adresszeile entfernt: Lesezeichen und Startbildschirm speichern dann die normale Adresse */
  if(links.length&&(SPKEY||MTKEY)){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
  if(!links.length&&!sp&&!mt&&(await myAnfr(em)).length){kWait(waitLinks);return kWartet(em)}
  return links.length?{links}:null;
}
/* Zwei Personen im Konto (Feld zw): Name des Elternteils, wer gerade schaut, Auswahl beim ersten Öffnen und Wechsel oben rechts */
const kEltern=(c)=>c.rolle==="eltern"?c.name:c.zw;
const kVn=(n)=>String(n||"").trim().split(/\s+/)[0];
function kWho(c){return new Promise((res)=>{
  const ov=overlay('<div style="font-size:17px;font-weight:600;margin:0 0 12px">Wer schaut gerade?</div><button class="pr" data-kw="s">'+E(c.pn||"Spieler")+'</button><button data-kw="e">'+E(kEltern(c))+' (Elternteil)</button>'+kSo);
  ov.querySelector("#u13so").onclick=()=>signOutClean();
  ov.querySelectorAll("[data-kw]").forEach((b)=>{b.onclick=()=>res(b.dataset.kw)})})}
function kPick(btn){
  const K=window.__KONTO,c=K.cur;let m=document.getElementById("vkwm");if(m){m.remove();return}
  const r=btn.getBoundingClientRect(),row=(w,n,sub)=>'<button type="button" data-kwp="'+w+'" class="vkwr'+(K.wer===w?" on":"")+'"><span class="vkwa'+(w==="e"?" e":"")+'">'+E(kVn(n).charAt(0).toUpperCase())+'</span><span style="flex:1;min-width:0;text-align:left"><b>'+E(n)+'</b><span class="note" style="display:block;margin:0">'+sub+'</span></span>'+(K.wer===w?'<i class="sy" data-sy="ok"></i>':"")+'</button>';
  m=document.createElement("div");m.id="vkwm";m.className="card";m.style.top=Math.round(r.bottom+8)+"px";m.style.left=Math.max(8,Math.round(r.right-260))+"px";
  m.innerHTML=row("s",c.pn||"Spieler","Spieler")+row("e",kEltern(c),"Elternteil von "+E(kVn(c.pn)));
  document.body.appendChild(m);btn.setAttribute("aria-expanded","true");
  m.onclick=(e)=>{const b=e.target.closest("[data-kwp]");if(!b)return;if(b.dataset.kwp!==K.wer){kls.set("u13kwer."+c.tid+"~"+c.pid,b.dataset.kwp);location.reload()}else{m.remove();btn.setAttribute("aria-expanded","false")}};
  setTimeout(()=>document.addEventListener("click",function f(e){if(m.contains(e.target)||btn.contains(e.target))return;m.remove();btn.setAttribute("aria-expanded","false");document.removeEventListener("click",f)}),0);
}
/* Ansicht über das Konto: Schlüssel aus kview holen und den Spielerstand wie beim Spielerlink zeigen */
let KONTO=false;
async function kvGet(l){try{const s=await holNah(fs.doc("kview/"+l.tid+"~"+l.pid));return s.exists?s.data():null}catch(e){return undefined}}
async function kontoView(links,em){
  const act=links.filter((l)=>l.gesperrt!==true);
  if(!act.length)return kMsg(em,"Dein Zugang ist gesperrt.","Bitte wende dich an den Trainer.");
  const want=kls.get("u13kpid"),ord=act.slice().sort((a,b)=>(b.tid+"~"+b.pid===want)-(a.tid+"~"+a.pid===want));
  let cur=null,kv=null,off=false;
  for(const l of ord){const x=await kvGet(l);if(x===undefined){off=true;continue}if(x&&x.k){cur=l;kv=x;break}}
  if(!cur){if(off)return kMsg(em,"Keine Verbindung.","Bitte die Internetverbindung prüfen und die Seite neu laden.");
    kWait(async()=>{for(const l of act){const x=await kvGet(l);if(x&&x.k)return true}return false});
    return kMsg(em,"Gleich geht’s los.","Der Trainer hat die Ansicht für "+E(ord[0].pn||"deinen Spieler")+" noch nicht freigeschaltet. Sobald das passiert ist, geht es hier von allein weiter.")}
  kls.set("u13kpid",cur.tid+"~"+cur.pid);
  /* Mannschaftslink mit „Beides“: nach der Freigabe kommt der Spieler als zweite Person ins Konto */
  if(kls.get("u13kzw")){if(cur.rolle==="eltern"&&!cur.zw&&cur.pn){try{await fs.doc("kverkn/"+cur.id).update({zw:String(cur.pn).slice(0,60)});cur.zw=String(cur.pn).slice(0,60)}catch(e){}}kls.set("u13kzw",null)}
  /* Spieler und Elternteil im selben Konto: dieses Gerät merkt sich, wer gerade schaut (Wechsel oben rechts in der Ansicht) */
  const wk="u13kwer."+cur.tid+"~"+cur.pid;let wr=cur.rolle==="spieler"?"s":"e";
  if(cur.zw){wr=kls.get(wk);if(wr!=="s"&&wr!=="e"){wr=await kWho(cur);kls.set(wk,wr)}}
  kls.set("u13wer."+cur.pid,JSON.stringify(wr==="s"?{r:"s"}:{r:"e",n:kEltern(cur)}));
  window.__KTID=cur.tid;KONTO=true;
  window.__KONTO={email:em,links:act,cur,render:kRender,wer:wr,pick:kPick,abm:kv.abm===true?{fs,em,tid:cur.tid,pid:cur.pid,ev:kv.ev||{},name:(wr==="e"?kEltern(cur):cur.rolle==="spieler"?cur.name:cur.pn)||""}:null};
  hideOverlay();
  const go=()=>{if(window.__showViewer)window.__showViewer(cur.pid,kv.k);else setTimeout(go,100)};go();
  viewerInstall();viewerPush();
}
/* Karte „App und Benachrichtigungen“ in den Einstellungen: im Browser die Anleitung zum Speichern als App, in der App der Schalter.
   Benachrichtigungen erst ab Stufe Standard (sonst nur die Anleitung zum Speichern). */
function kNotif(){
  const pc=window.__pushCtx&&window.__pushCtx(),h='<div class="card" id="kstp" style="margin:0 0 12px"><h3 style="margin-top:0">'+(pc?"App und Benachrichtigungen":"Als App speichern")+'</h3>',was=pc?'<div class="note" style="margin:0 0 8px">Mit Benachrichtigungen bekommst du Bescheid bei '+pushWas(pc,1)+', auch wenn die App geschlossen ist. In den Nachrichten stehen keine Namen.</div>':"";
  if(STANDALONE()){
    if(!pc)return h+'<div class="note"><i class=sy data-sy=ok></i> Die App ist auf diesem Gerät eingerichtet.</div></div>';
    if(!PUSH_OK())return h+'<div class="note">Die App ist auf diesem Gerät eingerichtet. Benachrichtigungen gehen auf diesem Gerät leider nicht.</div></div>';
    if(pushPerm()==="denied")return h+'<div class="note" style="margin:0 0 6px"><i class=sy data-sy=ok></i> Die App ist auf diesem Gerät eingerichtet.</div><div class="note"><i class=sy data-sy=glockeaus></i> Benachrichtigungen sind auf diesem Gerät blockiert. Du kannst sie in den Einstellungen des Handys erlauben (iPhone: Einstellungen → Mitteilungen → diese App → Mitteilungen erlauben). Danach die App neu öffnen.</div></div>';
    const on=pushApi.on();
    return h+'<div class="note" style="margin:0 0 6px"><i class=sy data-sy=ok></i> Die App ist auf diesem Gerät eingerichtet.</div>'+was+'<div class="bar" style="align-items:center;margin:0"><span style="flex:1">'+(on?"<i class=sy data-sy=glocke></i> Benachrichtigungen sind an.":"<i class=sy data-sy=glockeaus></i> Benachrichtigungen sind aus.")+'</span><button class="btn" data-ks="'+(on?"poff":"pon")+'"'+(on?"":' style="background:var(--ac,#2563eb);color:#fff;border-color:var(--ac,#2563eb);font-weight:600"')+'>'+(on?"Ausschalten":"Einschalten")+'</button></div>'+(on?pwHtml(pc):"")+'</div>';
  }
  const dev=IOS?"ios":/Android/i.test(navigator.userAgent)?"android":"pc",ol=(k)=>'<ol style="margin:4px 0 6px 20px;padding:0">'+VSTEP[k].slice(1).map((t)=>"<li>"+t+"</li>").join("")+"</ol>";
  return '<details class="card" id="kstp" style="margin:0 0 12px"><summary style="cursor:pointer;font-weight:600">'+(pc?"App und Benachrichtigungen einrichten":"Als App speichern")+'</summary>'+was+(pc?'<div style="font-weight:600;margin:6px 0 2px">1. Seite als App speichern</div>':"")+(instEv?'<button class="btn" data-ks="inst" style="margin:4px 0 6px">App jetzt installieren</button>':"")
    +ol(dev)+'<details style="margin:0 0 6px"><summary class="note" style="cursor:pointer">Anleitung für andere Geräte</summary>'+["ios","android","pc"].filter((k)=>k!==dev).map((k)=>'<b style="font-size:13px">'+VSTEP[k][0]+'</b>'+ol(k)).join("")+'</details>'
    +(pc?'<div style="font-weight:600;margin:6px 0 2px">2. Benachrichtigungen einschalten</div><div class="note">Die App auf dem Startbildschirm öffnen, einmal mit deinem Konto anmelden und hier unter <b>Einstellungen</b> auf <b>Einschalten</b> tippen. Auf dem iPhone geht das nur in der App, nicht im Browser.</div>':"")+'</details>';
}
/* Reiter „Einstellungen“ in der Konto-Ansicht */
const KS={msg:"",bad:false,arm:"",anf:undefined,r:"",n:null,ed:false,zw:false};   /* r, n: gewählte Rolle und eingetippter Name, bis gespeichert; ed: „Ändern“ offen; zw: Feld „Elternteil hinzufügen“ offen */
function kRender(el){
  const K=window.__KONTO;if(!K||!el)return;const c=K.cur,rr=KS.r||c.rolle,sp=rr==="spieler",me=(l)=>l.tid===c.tid&&l.pid===c.pid;
  if(KS.anf===undefined){KS.anf=null;fs.doc("kanfr/"+c.tid+"~"+mkeyOf(K.email)).get().then((a)=>{KS.anf=a.exists?a.data():false;kRender(el)}).catch(()=>{KS.anf=false;kRender(el)})}
  const pn=(l,i)=>l.pn||(me(l)&&window.__hnCtx&&window.__hnCtx.d&&window.__hnCtx.d.n)||"Kind "+(i+1);
  const radio=(v,t)=>'<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="radio" name="krl" value="'+v+'"'+(rr===v?" checked":"")+' style="width:auto;margin:0">'+t+'</label>';
  /* Wer nutzt das Konto: eine Person (wie bisher, „Ändern“ öffnet Spieler/Elternteil und Name) oder Spieler und Elternteil zusammen (zw) */
  const pr=(w,n,sub,btn)=>'<div class="vd-row" style="gap:10px;align-items:center"><span class="vkwa'+(w==="e"?" e":"")+'">'+E(kVn(n).charAt(0).toUpperCase())+'</span><div style="flex:1;min-width:0"><b>'+E(n)+'</b><div class="note">'+sub+'</div></div>'+btn+'</div>';
  const pSp=pr("s",c.pn||"Spieler","Spieler",""),pEl=(btn)=>pr("e",kEltern(c),"Elternteil"+(c.pn?" von "+E(kVn(c.pn)):""),btn);
  el.innerHTML='<div class="card" style="margin:0 0 12px"><h3 style="margin-top:0">Dein Konto</h3><div class="note">Angemeldet als <b>'+E(K.email)+'</b></div>'
    +'<div style="margin:10px 0 4px;font-weight:600">Wer nutzt dieses Konto?</div>'
    +(c.zw?(c.rolle==="spieler"?pSp+pEl('<button class="btn" data-ks="zwrm">'+(KS.arm==="zwrm"?"Wirklich entfernen?":"Entfernen")+'</button>'):pEl("")+pr("s",c.pn||"Spieler","Spieler",'<button class="btn" data-ks="zwrm">'+(KS.arm==="zwrm"?"Wirklich entfernen?":"Entfernen")+'</button>'))
      :(c.rolle==="spieler"?pr("s",c.pn||"Spieler","Spieler",KS.ed?"":'<button class="btn" data-ks="ed">Ändern</button>'):pEl(KS.ed?"":'<button class="btn" data-ks="ed">Ändern</button>'))
       +(KS.ed?'<div style="margin:10px 0 4px;font-weight:600">Ich bin</div>'+radio("spieler",(c.pn?E(c.pn):"der Spieler")+" selbst")+radio("eltern","Elternteil"+(c.pn?" von "+E(c.pn):""))
         +'<div id="kstn"'+(sp?" hidden":"")+'><label class="note" for="kstni">Dein Vor- und Nachname</label><input id="kstni" maxlength="60" autocomplete="name" value="'+E(KS.n!=null?KS.n:c.rolle==="spieler"?"":c.name)+'" style="width:100%;box-sizing:border-box;margin-top:2px"></div>'
         +'<div class="bar" style="margin:10px 0 0"><button class="btn" data-ks="edx">Abbrechen</button><button class="btn" data-ks="save">Speichern</button></div>'
        :KS.zw?'<div style="margin-top:10px"><b>Elternteil hinzufügen</b><label class="note" for="kstz" style="display:block;margin:6px 0 2px">Vor- und Nachname des Elternteils</label><input id="kstz" maxlength="60" autocomplete="name" style="width:100%;box-sizing:border-box"><div class="bar" style="margin:8px 0 0"><button class="btn" data-ks="zwx">Abbrechen</button><button class="btn" data-ks="zwok" style="background:var(--ac);color:#fff;border-color:var(--ac);font-weight:600">Hinzufügen</button></div></div>'
        :'<div class="bar" style="margin:10px 0 0"><button class="btn" data-ks="zw">'+(c.rolle==="spieler"?"+ Elternteil hinzufügen":"+ "+E(kVn(c.pn)||"Spieler")+" als Spieler hinzufügen")+'</button></div>'))
    +'</div>'
    +(K.links.length>1?'<div class="card" style="margin:0 0 12px"><h3 style="margin-top:0">Deine Spieler</h3>'
    +K.links.map((l,i)=>'<div class="vd-row"><div style="flex:1;min-width:0"><b>'+E(pn(l,i))+'</b><div class="note">'+(l.zw?"als Spieler und Elternteil":l.rolle==="spieler"?"als Spieler":"als Elternteil")+'</div></div>'+(me(l)?'<span class="note">wird gerade angezeigt</span>':'<button class="btn" data-ks="go" data-kp="'+E(l.tid+"~"+l.pid)+'">Anzeigen</button>')+'</div>').join("")+"</div>":"")
    +'<details class="card" style="margin:0 0 12px"'+(KS.anf?" open":"")+'><summary style="cursor:pointer;font-weight:600">Weiteres Kind hinzufügen</summary>'
    +(KS.anf?'<div class="note" style="margin-top:4px">Deine Anfrage für <b>'+E(KS.anf.kind)+'</b> wartet auf den Trainer.</div>'
      :KS.anf===null?'<div class="note">Wird geladen …</div>'
      :'<div class="note" style="margin:2px 0 6px">In derselben Mannschaft: Der Trainer bekommt eine Anfrage und schaltet das Kind frei. Für eine andere Mannschaft öffnest du den Link von deren Trainer.</div><input id="kstk" maxlength="60" placeholder="Vor- und Nachname des Kindes" style="width:100%;box-sizing:border-box"><div class="bar" style="margin:6px 0 0"><button class="btn" data-ks="kid">Anfrage senden</button></div>')
    +'</details>'
    +kNotif()
    +'<div class="card" style="margin:0 0 12px"><div class="bar" style="margin:0"><button class="btn" data-ks="out">Abmelden</button><button class="btn" data-ks="del">'+(KS.arm==="del"?"Wirklich löschen?":"Konto löschen")+'</button></div><div class="note" style="margin-top:6px"><a href="anleitungen/eltern.pdf" target="_blank" rel="noopener">Anleitung für Eltern und Spieler (PDF)</a></div></div>'
    +'<div class="note'+(KS.bad?" warn":"")+'" id="kstm" role="status">'+E(KS.msg)+'</div>';
  el.querySelectorAll('[name="krl"]').forEach((r)=>{r.onchange=()=>{if(r.checked)KS.r=r.value;el.querySelector("#kstn").hidden=KS.r==="spieler"}});
  const ni=el.querySelector("#kstni");if(ni)ni.oninput=(ev)=>{KS.n=ev.target.value};
  el.onclick=async(ev)=>{const b=ev.target.closest&&ev.target.closest("[data-ks]");if(!b)return;const k=b.dataset.ks,say=(t,bad)=>{KS.msg=t;KS.bad=!!bad;kRender(el)};
    if(k!=="del"&&k!=="zwrm")KS.arm="";
    if(k==="ed"||k==="edx"){KS.ed=k==="ed";KS.r="";KS.n=null;KS.msg="";kRender(el);return}
    /* Zweite Person: Elternteil (Name nötig) bzw. der Spieler selbst (Name ist bekannt); dieses Gerät bleibt bei der Person, die gerade schaut */
    const wk="u13kwer."+c.tid+"~"+c.pid;
    if(k==="zw"){if(c.rolle==="spieler"){KS.zw=true;KS.msg="";kRender(el);const i=el.querySelector("#kstz");if(i)i.focus();return}
      try{await fs.doc("kverkn/"+c.id).update({zw:String(c.pn||"Spieler").slice(0,60)});kls.set(wk,"e");location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="zwx"){KS.zw=false;KS.msg="";kRender(el);return}
    if(k==="zwok"){const n=el.querySelector("#kstz").value.trim();if(!nm2(n)){say("Bitte Vor- und Nachnamen des Elternteils eintragen.",1);return}
      try{await fs.doc("kverkn/"+c.id).update({zw:n.slice(0,60)});kls.set(wk,"s");location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="zwrm"){if(KS.arm!=="zwrm"){KS.arm="zwrm";kRender(el);return}KS.arm="";
      try{await fs.doc("kverkn/"+c.id).update({zw:""});kls.set(wk,null);location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="save"){const r=(el.querySelector('[name="krl"]:checked')||{}).value||c.rolle,n=r==="spieler"?(c.rolle==="spieler"?c.name:(c.pn||c.name)):el.querySelector("#kstni").value.trim();
      if(r==="eltern"&&!nm2(n)){say("Bitte deinen Vor- und Nachnamen eintragen.",1);return}
      try{await fs.doc("kverkn/"+c.id).update({name:String(n).slice(0,60),rolle:r});kls.set("u13wer."+c.pid,JSON.stringify(r==="spieler"?{r:"s"}:{r:"e",n}));KS.msg="";location.reload()}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="go"){kls.set("u13kpid",b.dataset.kp);location.reload();return}
    if(k==="inst"){const e2=instEv;if(!e2)return;instEv=null;try{await e2.prompt()}catch(x){}kRender(el);return}
    if(k==="pon"||k==="poff"){const pc=window.__pushCtx&&window.__pushCtx();if(!pc)return;b.disabled=true;
      if(k==="poff"){await pushApi.disable(pc);say("Benachrichtigungen sind aus.");return}
      let r;try{r=await pushApi.enable(pc)}catch(x){r="fehler"}
      if(r==="ok")say("Benachrichtigungen sind an.");else say(pushMsg(r),1);return}
    if(k==="kid"){const n=el.querySelector("#kstk").value.trim();if(!nm2(n)){say("Bitte Vor- und Nachnamen des Kindes eintragen.",1);return}
      const a={tid:c.tid,email:K.email,name:String(c.rolle==="spieler"?c.pn||c.name:c.name).slice(0,60),kind:n.slice(0,60),rolle:"eltern",at:new Date().toISOString(),via:c.tid+"~"+c.pid,status:"offen"};
      try{await fs.doc("kanfr/"+c.tid+"~"+mkeyOf(K.email)).set(a);kanfrPush(c.tid);KS.anf=a;say("Anfrage gesendet. Der Trainer schaltet das Kind frei.")}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1)}return}
    if(k==="out"){signOutClean();return}
    if(k==="del"){if(KS.arm!=="del"){KS.arm="del";kRender(el);return}KS.arm="";
      try{const l=await myLinks(K.email);for(const x of l)await fs.doc("kverkn/"+x.id).delete();for(const x of await myAnfr(K.email)){try{await fs.doc("kanfr/"+x.id).delete()}catch(y){}}}catch(x){say("Das hat nicht geklappt. Bitte später noch einmal versuchen.",1);return}
      try{await auth.currentUser.delete();signOutClean()}
      catch(x){say("Deine Verbindungen zu den Spielern sind gelöscht. Um auch das Konto selbst zu löschen, melde dich bitte ab, wieder an und tippe noch einmal auf „Konto löschen“.",1)}
      return}
  };
}
/* Angaben vom Server (alles gleichzeitig): Besitzer, eigener Eintrag, Verein, Einzelfreigaben. Ohne Netz: zuletzt gemerkter Stand (cache) */
async function clubLaden(em){
  let offline=false;const lies=(p,f)=>fs.doc(p).get().then(f).catch((e)=>{if(!denied(e))offline=true;return null});
  const nurJa=(p)=>fs.doc(p).get().then(()=>true).catch((e)=>{if(!denied(e))offline=true;return false}),dat=(x)=>x.exists?x.data():null;
  let[fixed,owner,frei,me,V,kf]=await Promise.all([nurJa("ownercheck/x"),nurJa("ownercheck/owner"),lies("ownercheck/frei",(x)=>!!x.exists),lies("mitglieder/"+em,dat),lies("verein/main",dat),
    window.__DEMO?null:fs.collection("kfrei").where("email","==",em).get().then((r)=>{const k={};r.docs.forEach((d)=>{const x=d.data();if(x&&x.tid)k[x.tid]={stufe:x.stufe,ein:x.ein!==false,bis:x.bis||0,plan:x.plan||""}});return k}).catch(()=>null)]);
  frei=!!frei;V=vereinK(V);const cache=clubCache(em);
  if(!offline&&V&&V.name)try{localStorage.setItem("u13vn",String(V.name).trim().replace(/\s+(am|an der|an|im|in der|ob der|bei)\s+\S.*$/i,""))}catch(x){}
  if(offline){if(!cache)return{offline,leer:true};return{fixed:cache.fixed,me:cache.me,V:cache.V,owner:!!cache.owner,frei:!!cache.frei,offline}}
  if(me&&kf&&!fixed&&me.rolle==="team")me={...me,kf};
  return{fixed,me,V,owner,frei,offline}}
const clubCache=(em)=>{try{const c=JSON.parse(localStorage.getItem("u13v:"+em)||"null");if(c)c.V=vereinK(c.V);return c}catch(e){return null}};
const clubMerken=(em,o)=>{if(!SHARED)try{localStorage.setItem("u13v:"+em,JSON.stringify({fixed:!!o.fixed,me:o.me,V:o.V,owner:o.owner,frei:o.frei}))}catch(e){}};
const clubRolle=(o)=>o.fixed?"admin":(o.me&&o.me.rolle)||"";
const clubMe=(o,em,rolle)=>{let me=o.me||{email:em,rolle:rolle,zu:[],tr:{},g:[],kader:{}};if(o.fixed&&me.rolle!=="admin")me={...me,rolle:"admin"};return me};
async function clubInit(u){
  const em=lowC(u&&u.email);
  const o=await clubLaden(em);
  if(o.leer){showInfo("Keine Verbindung","Die App wurde auf diesem Gerät noch nie online geöffnet. Bitte einmal mit Internet öffnen.","Neu laden");return null}
  let{fixed,me,V}=o;const{owner,frei,offline}=o;
  if(!fixed&&!me&&!offline&&(!window.__DEMO||window.__DEMOKONTO)){const ek=await elternStart(em);if(ek)return{eltern:ek}}   /* Demo „Spieler/Eltern mit Konto“: Konto im Demo-Speicher */
  if(!V){
    if(!fixed&&!me&&!offline&&!window.__DEMO){await showInvite(em,einKey());return null}
    if(!fixed){showInfo(me?"Der Verein ist noch nicht eingerichtet.":"Dieses Konto ist nicht freigegeben.","Angemeldet als <b>"+E(em)+"</b>. "+(me?"Bitte den Besitzer der App fragen.":"Zugriff haben nur Personen, die der Verein freigegeben hat."));return null}
    V=await showClubSetup(em);hideOverlay();
  }
  if(owner&&frei&&!fixed&&!me){
    const o=overlay('<div class="ms er" style="font-size:15px">Du hast deine Besitzerrechte abgegeben</div><p class="sb">Angemeldet als <b>'+E(em)+'</b>. Zurzeit hast du keine Rolle im Verein. Du kannst die Besitzerrechte jederzeit zurücknehmen – du bist dann wieder Administrator.</p><button id="u13ow">Besitzerrechte zurücknehmen</button> <button id="u13so">Abmelden</button>');
    o.querySelector("#u13so").onclick=()=>signOutClean();
    o.querySelector("#u13ow").onclick=async()=>{try{await fs.doc("ownercheck/frei").delete();location.reload()}catch(e){o.querySelector("#u13ow").textContent="Hat nicht geklappt – erneut versuchen"}};
    return null}
  const rolle=clubRolle({fixed,me});
  if((!rolle||ROLLEN_V.indexOf(rolle)<0)&&!offline&&!window.__DEMO){await showInvite(em,einKey());return null}
  if(!rolle||ROLLEN_V.indexOf(rolle)<0){showInfo("Dieses Konto ist nicht freigegeben.","Angemeldet als <b>"+E(em)+"</b>. Zugriff haben nur Personen, die der Verein freigegeben hat.");return null}
  einClear();
  me=clubMe({fixed,me},em,rolle);
  clubMerken(em,{fixed,me,V,owner,frei});
  if(rolle==="admin"||rolle==="jugendleiter")await anmeldeFrist();
  return clubSetzen(em,{fixed,me,V,owner,frei},rolle);
}
/* Administratoren und Jugendleitung müssen sich mindestens alle 30 Tage neu anmelden (die Zugriffsregeln verlangen es ebenfalls) */
const FRIST=30*864e5;let fristAn=false;
async function anmeldeFrist(){
  if(window.__DEMO)return;
  const check=async()=>{try{const r=await auth.currentUser.getIdTokenResult(),t=Date.parse(r.authTime);if(t&&!SHARED)try{localStorage.setItem("u13at",String(t))}catch(e){}if(t&&Date.now()-t>FRIST){try{sessionStorage.setItem("u13expired","1")}catch(e){}await signOutClean()}}catch(e){}};
  await check();if(fristAn)return;fristAn=true;setInterval(check,36e5);document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});
}
/* Rolle, Mannschaft und Rechte für die App setzen */
function clubSetzen(em,o,rolle){
  const{fixed,me,V,owner,frei}=o;
  const ch=chooseTeam(V,me,rolle);
  window.__VEREIN=V;window.__VROLLE=rolle;window.__VFIXED=!!fixed;window.__VOWNER=owner;window.__VFREI=frei;window.__VALLOWED=ch.allowed.map((t)=>t.id);
  window.__VME={email:em,rolle,name:me.name||"",zu:me.zu||[],tr:me.tr||{},g:me.g||[],kader:me.kader||{},kf:me.kf||{},kat:me.kat||[],teams:ch.allowed.map((t)=>t.id)};
  if(rolle==="platzwart"){window.__KABACCT=true;return{kabOnly:true}}
  if(rolle==="team"&&!ch.team&&(me.zu||[]).some((z)=>z.art==="platzwart")){window.__KABACCT=true;window.__KABRO=(me.g||[]).indexOf("plan")<0;return{kabOnly:true}}
  if(!ch.team){showInfo("Du bist noch keiner Mannschaft zugeordnet.","Angemeldet als <b>"+E(em)+"</b>. Bitte die Jugendleitung bitten, dich unter „Personen &amp; Rechte“ einer Mannschaft zuzuordnen.");return null}
  const rights=rightsIn(me,rolle,ch.team.id);
  window.__VRIGHTS=rights;window.__VMODE=modeOf(rights)||"lesen";window.__KRO=rights.indexOf("kader")>=0&&rights.indexOf("kaderbearb")<0&&rolle!=="admin"&&rolle!=="jugendleiter";
  /* Einzelfreigabe nur für eine Kaderplanung (kfrei.plan): nur diese Planung und ihre Spieler; ansehen oder bearbeiten */
  {const k=rolle==="team"&&me.kf&&me.kf[ch.team.id];window.__KPLAN=k&&k.plan&&(k.stufe==="sehen"||k.stufe==="bearbeiten")&&!(k.bis&&k.bis<=Date.now())?{id:k.plan,edit:rights.indexOf("kaderbearb")>=0}:null}
  window.__TID=ch.team.id;window.__TEAM=ch.team;window.__WEB_BASE=window.__WEB_BASE0+"?t="+ch.team.id;
  try{localStorage.setItem("u13team",ch.team.id)}catch(e){}
  return{team:ch.team};
}
/* Platzwart-Link: anonyme Anmeldung, dann Eintrag „kabzugang/<uid>“ mit dem geheimen Schlüssel aus dem Link */
async function kabStart(){
  let u=await firstUser();
  try{
    if(!u){await auth.signInAnonymously();u=auth.currentUser}
    await fs.doc("kabzugang/"+u.uid).set({s:KABKEY,at:new Date().toISOString()});
    window.__kabFs=fs;window.__kabUid=u.uid;window.__kabOk=true;
  }catch(e){window.__kabOk=false;window.__kabErr=(e&&e.code)||"fehler"}
  window.__kabReady=true;document.dispatchEvent(new Event("u13kab"));
}

/* Wächter für den Start (Phil 08.12.: App blieb bei „Verbinde …“ / „Daten werden geladen …“ hängen, nur ein Neustart half).
   Bekannte Safari-Schwäche: der Gerätespeicher (IndexedDB) antwortet manchmal nicht, dann warten Anmeldung und Datenbank ewig.
   Hängt der Start 20 s (nur sichtbare Zeit, nicht während Anmeldefenster/Fehlermeldung): Seite selbst neu laden, höchstens 2-mal
   in 3 Minuten, beim 2. Mal ohne Gerätespeicher (wenn Internet da ist). Hilft das nicht: Hinweis oben zum Antippen. */
const WD="u13wd";let wdStep="",wdOff=false;
const wdGet=()=>{try{const o=JSON.parse(sessionStorage.getItem(WD)||"{}");return Date.now()-(o.t||0)<18e4?o:{n:0}}catch(e){return{n:0}}};
const wdNoPers=()=>wdGet().n>=2&&navigator.onLine!==false;
const wdReady=()=>{try{return typeof D!=="undefined"&&!!D&&!!D.ready}catch(e){return false}};
function wdStart(){
  let vis=0;
  const iv=setInterval(()=>{
    if(wdReady()){clearInterval(iv);try{sessionStorage.removeItem(WD)}catch(e){}return}
    if(wdOff){clearInterval(iv);return}
    const st=document.getElementById("st");
    if(ov||(st&&/\berr\b/.test(st.className))){vis=0;return}
    if(document.hidden||++vis<20)return;
    clearInterval(iv);
    const o=wdGet();try{console.warn("Start hängt bei: "+wdStep)}catch(e){}
    if((o.n|0)<2){try{sessionStorage.setItem(WD,JSON.stringify({n:(o.n|0)+1,t:o.t||Date.now(),s:wdStep}))}catch(e){}location.reload();return}
    if(st){st.textContent="Verbindung hängt – hier tippen";st.title="Neu laden ("+wdStep+")";st.className="pill err";st.style.cursor="pointer";
      st.onclick=()=>{try{sessionStorage.removeItem(WD)}catch(e){}location.reload()}}
  },1000);
}
async function start(){
  if(window.__DEMO&&document.readyState!=="complete")await new Promise((r)=>window.addEventListener("load",r));
  if(!window.__DEMO&&!cfgOk()){showSetup();{wdOff=true;return new Promise(()=>{})}}
  if(!window.__DEMO)wdStart();wdStep="bausteine";
  try{
    if(!window.__DEMO)await sdkLaden();
  }catch(e){overlay('<div class="ms er">Die Firebase-Bausteine konnten nicht geladen werden. Bitte die Internetverbindung prüfen und die Seite neu laden.</div>');{wdOff=true;return new Promise(()=>{})}}
  fb=window.firebase;fb.initializeApp(CFG);auth=fb.auth();fs=fb.firestore();wdStep="speicher";
  if(SHARED){try{await auth.setPersistence(fb.auth.Auth.Persistence.SESSION)}catch(e){}try{await fs.clearPersistence()}catch(e){}}
  else if(!wdNoPers()){try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}}
  if(KABKEY){await kabStart();{wdOff=true;return new Promise(()=>{})}}
  wdStep="anmeldung";let u=await firstUser();
  if(!u){if(anApp())await showApp();await showLogin();u=auth.currentUser}
  if(needsVerify(u)){try{await u.reload()}catch(e){}u=auth.currentUser;if(needsVerify(u)){await showVerify(u);u=auth.currentUser}}
  {const c=schnell(u);if(c){hideOverlay();wdStep="daten";const em=lowC(u.email);clubSetzen(em,c,clubRolle(c));window.__zugriffOk=true;window.__frisch=false;window.__fsFrueh=fs;addSignOut();setzeRolle();
    window.__CLUB=true;document.dispatchEvent(new Event("u13club"));pruefen(u,c);wdOff=true;return wrap()}}
  window.__webFs=fs;
  wdStep="verein";const ci=await clubInit(u);
  if(!ci){wdOff=true;return new Promise(()=>{})};
  if(ci.eltern||ci.kabOnly)laedtWeg();else document.documentElement.classList.add("laedt");   /* nach dem Anmelden: graue Vorschau, bis die Daten da sind */
  if(ci.eltern){window.__ELTERN=true;await kontoView(ci.eltern.links,lowC(u.email));{wdOff=true;return new Promise(()=>{})}}
  if(ci.kabOnly){hideOverlay();document.documentElement.classList.add("kabmode");window.__KAB=true;window.__kabFs=fs;window.__kabOk=true;window.__kabReady=true;document.dispatchEvent(new Event("u13kab"));addSignOut();{wdOff=true;return new Promise(()=>{})}}
  /* Zugriffstest; bei leerer Mannschaft ein Grundgerüst anlegen, damit die Sicherung eingespielt werden kann */
  try{
    const c=await fs.doc(T("config/main")).get();
    if(!c.exists&&(window.__VROLLE==="admin"||window.__VROLLE==="jugendleiter"||window.__VMODE==="voll"))await fs.doc(T("config/main")).set({saison:window.__VEREIN.saison||"2026/27",mannschaft:window.__TEAM.ak||"",zaehlendeAbwesenheiten:{e:true,u:true,v:false,t:false}});
  }catch(e){
    if(denied(e)){showInfo("Kein Zugriff auf diese Mannschaft.","Angemeldet als <b>"+E(u&&u.email)+"</b>.");{wdOff=true;return new Promise(()=>{})}}
    /* offline: weiter, die Daten kommen aus dem Gerätespeicher */
  }
  hideOverlay();addSignOut();
  wdStep="rolle";await afterLogin();wdStep="daten";if(!SHARED&&!window.__DEMO)try{localStorage.setItem("u13uid",u.uid||"")}catch(e){}
  window.__CLUB=true;document.dispatchEvent(new Event("u13club"));
  wdOff=true;   /* Vereins-App: es gibt Ansichten ohne Mannschaftsdaten, darum endet der Wächter hier */
  return wrap();
}
/* Schnellstart: Dieses Konto war auf diesem Gerät schon in der Mannschafts- oder Vereinsansicht. Dann erscheint sofort der letzte Stand vom Gerät, geprüft wird nebenher.
   Bis die Prüfung durch ist (__frisch=false), schreibt die App nichts von selbst. Nicht für Scouts, Platzwarte und einzelne Kaderplanungen. */
const lsG=(k)=>{try{return localStorage.getItem(k)||""}catch(e){return""}};
function schnell(u){
  if(!u||!u.uid||SHARED||window.__DEMO||wdNoPers()||lsG("u13uid")!==u.uid)return null;
  const em=lowC(u.email),c=clubCache(em);if(!c||!c.V||!Array.isArray(c.V.teams))return null;
  const rolle=clubRolle(c);if(["admin","jugendleiter","team"].indexOf(rolle)<0)return null;
  if(rolle!=="team"&&!(Date.now()-(+lsG("u13at")||0)<FRIST))return null;
  const o={...c,me:clubMe(c,em,rolle)},t=chooseTeam(o.V,o.me,rolle).team;if(!t)return null;
  if(["voll","lesen"].indexOf(modeOf(rightsIn(o.me,rolle,t.id)))<0)return null;
  const k=o.me.kf&&o.me.kf[t.id];if(k&&k.plan)return null;
  return o}
/* Rechte als Text: Ist der Text nach der Prüfung ein anderer, startet die App mit den neuen Rechten neu */
const fest=(x)=>Array.isArray(x)?x.map(fest):x&&typeof x==="object"?Object.keys(x).sort().map((k)=>[k,fest(x[k])]):x;
const rechteTxt=(o)=>{const me=o.me||{};return JSON.stringify(fest([!!o.fixed,clubRolle(o),me.zu||[],me.tr||{},me.g||[],me.kader||{},me.kf||{},!!o.owner,!!o.frei,((o.V&&o.V.teams)||[]).map((t)=>[t.id,t.name,t.ak,t.aktiv!==false])]))};
async function pruefen(u,alt){
  const em=lowC(u.email),o=await clubLaden(em),rolle=clubRolle(o);
  const neuStart=()=>{try{localStorage.removeItem("u13uid")}catch(e){}location.reload()};   /* über den vollen Weg mit allen Hinweisen */
  if(!o.offline){
    if(!o.V||ROLLEN_V.indexOf(rolle)<0||(o.owner&&o.frei&&!o.fixed&&!o.me)){neuStart();return}
    o.me=clubMe(o,em,rolle);clubMerken(em,o);
    if(rechteTxt(o)!==rechteTxt(alt)){const g=clubCache(em);if(g&&g.V&&rechteTxt(g)===rechteTxt(o))location.reload();else neuStart();return}
    try{const c=await fs.doc(T("config/main")).get();if(!c.exists&&window.__VMODE==="voll")await fs.doc(T("config/main")).set({saison:o.V.saison||"2026/27",mannschaft:window.__TEAM.ak||"",zaehlendeAbwesenheiten:{e:true,u:true,v:false,t:false}})}
    catch(e){if(denied(e)){neuStart();return}}
    if(rolle==="admin"||rolle==="jugendleiter")await anmeldeFrist();
    window.__VEREIN=o.V;window.__VME.name=o.me.name||"";window.__VME.kat=o.me.kat||[];
  }
  window.__webFs=fs;window.__frisch=true;document.dispatchEvent(new Event("u13frisch"));
  await scoutUndKarten();
}
/* ---------- Nach der Anmeldung: Rolle, Scouting-Schlüssel ---------- */
let scoutKey="";
const rndKey=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return window.__TID+"-"+btoa(String.fromCharCode.apply(null,a)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")};
const rndClub=()=>"club-"+rndKey().replace(/^[^-]*-/,"");
const denied=(e)=>!!(e&&/permission|denied|insufficient/i.test(String(e.code)+" "+String(e.message)));
async function afterLogin(){setzeRolle();await scoutUndKarten()}
function setzeRolle(){
  const rolle=window.__VROLLE,rights=window.__VRIGHTS||[],owner=rolle==="admin"||rolle==="jugendleiter"||rights.indexOf("einstellungen")>=0;
  window.__webOwner=owner;
  window.__ROLE=window.__VMODE;window.__ACCT=(((auth.currentUser&&auth.currentUser.email)||"")+"").toLowerCase().replace(/[^a-z0-9@._-]/g,"_")||"main";
  if(!owner)document.body.classList.add("co");
  if(!SHARED&&!window.__DEMO)try{localStorage.setItem("u13role",rolle||"team")}catch(e){}
  instCard();
  if(window.__ROLE!=="scout")pushCard();
  if(window.__ROLE==="scout"){document.body.classList.add("scoutonly");const o=document.getElementById("u13out"),t=document.querySelector(".top .note");if(o&&t)t.appendChild(o)}   /* Scouts sehen keine Einstellungen: Abmelden bleibt oben */
  const lbl=window.__ROLE==="scout"&&window.__KPLAN?(window.__KPLAN.edit?"· Nur Kaderplanung":"· Nur Kaderplanung (ansehen)"):{lesen:"· Nur Ansicht",scout:"· Scouting-Zugang"}[window.__ROLE];
  if(lbl){const t=document.querySelector(".top .note");if(t){const sp=document.createElement("span");sp.style.marginLeft="8px";sp.textContent=lbl;t.appendChild(sp)}}
  if(window.__ROLE==="scout"){window.__scoutLink=()=>"(nur für Trainer sichtbar)";return}
  window.__scoutLink=()=>scoutKey?window.__WEB_BASE0+"#scout."+scoutKey:window.__ROLE==="lesen"?"(nicht verfügbar)":"";
  if(window.__ROLE==="voll"){window.__scoutNew=rolle==="admin"||rolle==="jugendleiter";window.__scoutClub=true}
}
async function scoutUndKarten(){
  const rolle=window.__VROLLE;if(window.__ROLE==="scout")return;
  if(window.__ROLE==="lesen"){try{const r=await fs.doc(T("config/scout")).get();scoutKey=(r.exists&&r.data()&&r.data().k)||""}catch(e){}return}
  /* Ein dauerhafter Scouting-Link für den ganzen Verein (verein/scout). Ihn legt automatisch die Leitung an; erneuern (Notfall) nur Leitung/Administrator. */
  const isLeit=rolle==="admin"||rolle==="jugendleiter";
  try{const r=await fs.doc("verein/scout").get();let k=r.exists&&r.data()&&r.data().k;if(!k&&isLeit){k=rndClub();await fs.doc("verein/scout").set({k})}
    if(!k){const r2=await fs.doc(T("config/scout")).get();k=r2.exists&&r2.data()&&r2.data().k}
    scoutKey=k||""}catch(e){}
  window.__scoutClub=/^club-/.test(scoutKey||"");{const i=document.getElementById("sclink");if(i)i.value=window.__scoutLink()}
  let last=null;const tid=window.__TID;
  fs.doc(T("config/main")).onSnapshot((d)=>{const aus=!!(d.exists&&d.data()&&d.data().kaderAus);if(aus===last)return;const first=last===null;last=aus;
    const w=()=>fs.doc("pub/scout_"+tid).set({aus}).catch(()=>{});
    if(first)fs.doc("pub/scout_"+tid).get().then((x)=>{if(!x.exists||!!(x.data()&&x.data().aus)!==aus)w()}).catch(()=>{});else w()},()=>{});
  document.addEventListener("click",async(ev)=>{const b=ev.target.closest&&ev.target.closest("[data-scn]");if(!b)return;
    if(!b.dataset.arm){b.dataset.arm="1";b.textContent="Wirklich neu erzeugen?";return}
    const k=rndClub();try{await fs.doc("verein/scout").set({k});scoutKey=k;window.__scoutClub=true;const i=document.getElementById("sclink");if(i)i.value=window.__scoutLink();b.dataset.arm="";b.textContent="Neu erzeugen";document.dispatchEvent(new Event("u13scoutkey"))}catch(e){b.textContent="Hat nicht geklappt"}});
  if(rolle==="admin")cards();
}
function cards(){
  const put=()=>{
    const m=document.getElementById("etp-m"),sv=document.getElementById("etp-s");if(!m||!sv){setTimeout(put,500);return}
    if(!document.getElementById("u13upd")){
      const c=document.createElement("details");c.className="card";c.id="u13upd";
      c.innerHTML='<summary style="cursor:pointer;font-weight:600">Weiteres</summary><h3 style="margin-top:12px">Update der App einspielen (GitHub)</h3><p class="note" style="margin-top:0">Nur nötig, wenn Claude dir eine neue ZIP-Datei gibt. Löschen musst du nichts: Gleichnamige Dateien werden beim Hochladen ersetzt.</p><ol style="margin:6px 0 6px 20px;padding:0"><li>Neue ZIP-Datei auf dem Computer entpacken.</li><li>Auf github.com das Repository öffnen → <b>Add file</b> → <b>Upload files</b>.</li><li>Alle Dateien aus dem entpackten Ordner in das Fenster ziehen (den <b>Inhalt</b>, nicht den Ordner selbst; <b>index.html</b> muss ganz oben im Repository liegen, nicht in einem Unterordner).</li><li>Unten <b>Commit changes</b> klicken.</li><li>1–3 Minuten warten (Reiter <b>Actions</b>: grüner Haken). Dann die App neu laden, am iPad und Handy gegebenenfalls zweimal.</li><li>Nur wenn Claude es ausdrücklich sagt: <b>firestore.rules</b> in Firebase unter Firestore → Regeln einfügen und <b>Veröffentlichen</b>.</li></ol><p class="note" style="margin-bottom:0">Deine Daten bleiben bei einem Update unverändert.</p>';
      sv.appendChild(c);
    }
  };put();
}
function addSignOut(){
  const put=()=>{if(!document.getElementById("u13css")){const st=document.createElement("style");st.id="u13css";st.textContent=CSS;document.head.appendChild(st)}const t=(!document.body.classList.contains("scoutonly")&&document.getElementById("mebar"))||document.querySelector(".top .note")||document.querySelector(".top");if(!t||document.getElementById("u13out"))return;const b=document.createElement("button");b.id="u13out";b.type="button";b.textContent="Abmelden";b.title=(auth.currentUser&&auth.currentUser.email)||"";b.onclick=()=>signOutClean();t.appendChild(b)};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",put);else put();setTimeout(put,800);
}

/* ---------- Spielerlinks veröffentlichen (verschlüsselte Fächer in „pub“) ---------- */
const CH=600000;
async function publishSnap(snap){
  const keep=new Set(),put=async(id,b)=>{const parts=[];for(let i=0;i<b.length;i+=CH)parts.push(b.slice(i,i+CH));if(!parts.length)parts.push("");
    keep.add(id);await fs.doc("pub/"+id).set({b:parts[0],n:parts.length});
    for(let i=1;i<parts.length;i++){keep.add(id+"~"+i);await fs.doc("pub/"+id+"~"+i).set({b:parts[i]})}};
  const tid=window.__TID,pre=(k)=>k+"_"+tid+"_";
  for(const pid of Object.keys(snap.p||{}))await put(pre("p")+pid,snap.p[pid]);
  for(const k of Object.keys(snap.x||{}))await put(pre("x")+k,snap.x[k]);
  /* Eigentraining-Dateien (auch Videos): Teile zuerst, dann ein kleiner Kopf {b:"",n} – liegt der Kopf da, ist die Datei vollständig.
     So lässt sich „ist online?“ mit einem winzigen Lesezugriff prüfen, ohne die ganze Datei zu laden (Phil 13.11.: Videos). */
  const putF=async(id,b)=>{const parts=[];for(let i=0;i<b.length;i+=CH)parts.push(b.slice(i,i+CH));if(!parts.length)parts.push("");
    for(let i=0;i<parts.length;i++){keep.add(id+"~"+(i+1));await fs.doc("pub/"+id+"~"+(i+1)).set({b:parts[i]})}
    keep.add(id);await fs.doc("pub/"+id).set({b:"",n:parts.length+1});return parts.length+1};
  const kopf=async(id)=>{try{const d=await fs.doc("pub/"+id).get();const x=d.exists?d.data():null;return x&&x.b===""&&(x.n|0)>1?x.n|0:0}catch(e){return 0}};
  const blobOf=async(v)=>{try{return typeof v==="function"?await v():v}catch(e){return null}};
  /* Eigentraining-Dateien: ändern sich nie (neue Datei = neue ID), deshalb nur neue hochladen; Liste mit Teilezahl in linkmeta */
  let m0=null;try{const m=await fs.doc(T("linkmeta/main")).get();m0=m.exists?m.data():null}catch(e){}
  const ff={};
  /* nur überspringen, wenn der Kopf online liegt (Fehler 10.11.: Plan beim Spieler nicht ladbar); Dateien im alten Format werden einmal neu hochgeladen */
  for(const fid of Object.keys(snap.f||{})){const id=pre("f")+fid,n=await kopf(id);if(n){ff[fid]=n;keep.add(id);for(let i=1;i<n;i++)keep.add(id+"~"+i);continue}
    const b=await blobOf(snap.f[fid]);if(typeof b!=="string")continue;ff[fid]=await putF(id,b)}
  if(snap.bg){let bg=clean(snap.bg);if(JSON.stringify(bg).length>900000)bg={L:bg.L||"",D:bg.D||"",i:""};keep.add("bg_"+tid);await fs.doc("pub/bg_"+tid).set(bg)}
  keep.add("scout_"+tid);
  /* Alte Fächer aufräumen: die Liste vom letzten Mal steht in linkmeta (spart das Lesen der ganzen Sammlung aller Mannschaften) */
  let prev=m0&&Array.isArray(m0.ids)?m0.ids:null;
  if(!prev){const all=await fs.collection("pub").get();prev=all.docs.map((d)=>d.id).filter((id)=>id.indexOf(pre("p"))===0||id.indexOf(pre("x"))===0||id.indexOf(pre("f"))===0||id==="bg_"+tid)}
  for(const id of prev)if(!keep.has(id))await fs.doc("pub/"+id).delete();
  await fs.doc(T("linkmeta/main")).set({u:snap.u,k:snap.k||{},xk:snap.xk||{},fp:snap.fp||"",fa:snap.fa||"",fs:snap.fs||"",dzs:snap.dzs||"",ok:snap.ok?1:0,ff,ids:[...keep].filter((id)=>id!=="scout_"+tid)});
}
/* Konten: Schlüssel und Terminliste fürs Kind bereitstellen (kview/<mannschaft>~<spieler>, lesen nur verknüpfte Konten) */
if(!isViewerHash&&!isScout)window.__kvPut=async function(tid,pid,m){
  await (dbP||(dbP=start()));await fs.doc("kview/"+tid+"~"+pid).set({k:m.k||"",ev:m.ev||{},u:m.u||"",abm:!!m.abm,fp:m.fp||""})};
/* Kurzlinks (Trainer): Passwort-Paket veröffentlichen/entfernen; das geheime Zeichen liegt nur für Trainer lesbar in „aliasauth“ */
if(!isViewerHash&&!isScout)window.__kurzTr={
  async put(aid,o,t){await (dbP||(dbP=start()));await fs.doc("aliasauth/"+aid).set({t});await fs.doc("pub/"+aid).set(o.v===2?{s:"",w:"",v:2,i:o.i,k:o.k}:{s:o.s,w:o.w,v:o.v|0})},
  async del(aid){await (dbP||(dbP=start()));await fs.doc("pub/"+aid).delete();await fs.doc("aliasauth/"+aid).delete()}};
/* Trainer-Ansicht: Stand der veröffentlichten Links (für Statusanzeige und Prüfung) */
window.__webOwnerSnap=function(cb){
  if(!fs){const t=setInterval(()=>{if(fs){clearInterval(t);window.__webOwnerSnap(cb)}},300);return}
  let docs=null,meta=null,tm=null;
  const build=()=>{
    if(docs==null||meta==null)return;
    const raw={};docs.forEach((d)=>{raw[d.id]=d.data()});
    const join=(id)=>{const m=raw[id];if(!m||typeof m.b!=="string")return null;let b=m.b;for(let i=1;i<(m.n||1);i++){const c=raw[id+"~"+i];if(!c)return null;b+=c.b}return b};
    const s={u:meta.u||"",k:meta.k||{},xk:meta.xk||{},fp:meta.fp||"",fa:meta.fa||"",fs:meta.fs||"",dzs:meta.dzs||"",ok:meta.ok|0,p:{},x:{},a:{}},tp="_"+window.__TID+"_";
    s.fh={...fhC};   /* Eigentraining-Dateien, die vollständig online sind */
    Object.keys(raw).forEach((id)=>{if(id.indexOf("~")>=0)return;if(id.slice(0,2)==="a_"){s.a[id]={s:raw[id].s,w:raw[id].w,v:raw[id].v|0};return}if(id.indexOf("p"+tp)===0){const b=join(id);if(b)s.p[id.slice(tp.length+1)]=b}else if(id.indexOf("x"+tp)===0){const b=join(id);if(b)s.x[id.slice(tp.length+1)]=b}});
    window.__webSnapReady=true;cb(s);
  };
  const later=()=>{clearTimeout(tm);tm=setTimeout(build,window.__lkLaeuft?1200:150)/* beim Veröffentlichen kommt jedes Fach einzeln zurück: einmal am Ende auswerten reicht */};
  /* Sparsam: nicht die ganze Sammlung „pub“ (alle Mannschaften) beobachten, sondern nur den eigenen Stand (linkmeta)
     und nach jeder Veröffentlichung gezielt die eigenen Fächer lesen; Kurzlink-Fächer einzeln beobachten. */
  const own={},al={},alU={},fhC={};let tok=0;const tp="_"+window.__TID+"_";
  const merge=()=>{docs=Object.keys(own).concat(Object.keys(al)).map((id)=>{const v=own[id]||al[id];return{id,data:()=>v}});later()};
  const one=async(id)=>{try{const s=await fs.doc("pub/"+id).get();return s.exists?s.data():null}catch(e){return null}};
  const fetchOwn=async(m)=>{const my=++tok,o={},bases=Object.keys(m.k||{}).map((k)=>"p"+tp+k).concat(Object.keys(m.xk||{}).map((k)=>"x"+tp+k));
    await Promise.all(bases.map(async(id)=>{const d=await one(id);if(!d)return;o[id]=d;for(let i=1;i<(d.n||1);i++){const c=await one(id+"~"+i);if(c)o[id+"~"+i]=c}}));
    /* Eigentraining-Dateien: nur der kleine Kopf wird gelesen (altes Format zählt als fehlend und wird beim nächsten Veröffentlichen neu hochgeladen) */
    for(const fid of Object.keys(m.ff||{})){if(fhC[fid])continue;const h=await one("f"+tp+fid);if(h&&h.b===""&&(h.n|0)>1)fhC[fid]=1}
    if(my!==tok)return;Object.keys(own).forEach((k)=>delete own[k]);Object.assign(own,o);merge()};
  const watchA=()=>{const want=new Set(((window.__kzAids&&window.__kzAids())||[]).filter(Boolean));
    Object.keys(alU).forEach((id)=>{if(!want.has(id)){alU[id]();delete alU[id];delete al[id];merge()}});
    want.forEach((id)=>{if(alU[id])return;alU[id]=fs.doc("pub/"+id).onSnapshot((s)=>{if(s.exists)al[id]=s.data();else delete al[id];merge()},()=>{})})};
  watchA();setInterval(watchA,3000);
  let lastU=null;
  fs.doc(T("linkmeta/main")).onSnapshot((s)=>{meta=s.exists?s.data():{};const u=JSON.stringify([meta.u,meta.k,meta.xk,meta.ff]);if(u===lastU){later();return}lastU=u;fetchOwn(meta).catch(()=>{})},()=>{});
};

/* Karte „Als App installieren“ unter Einstellungen → Für mich (für alle Angemeldeten, auch eingeschränkte Ansicht) */
let instEv=null;   /* Installations-Angebot des Browsers (Chrome/Edge/Android), siehe unten */
const STANDALONE=()=>!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
function instCard(){
  const put=()=>{
    const pp=document.getElementById("etp-p");if(!pp){setTimeout(put,500);return}
    if(!document.getElementById("u13inst")){
      const c=document.createElement("div");c.className="card";c.id="u13inst";c.style.display="block";
      const done=STANDALONE();
      c.innerHTML='<h3>Als App installieren</h3>'+(done?'<p class="note" style="margin-top:0">Die App ist auf diesem Gerät schon installiert.</p>':'<button class="btn" id="u13instb" style="display:none;margin:4px 0 8px">App jetzt installieren</button><ul style="margin:6px 0 6px 20px;padding:0"><li><b>iPhone/iPad:</b> in Safari auf <b>Teilen</b> (Quadrat mit Pfeil, bei neueren iPhones vorher unten auf <b>•••</b>) → <b>Zum Home-Bildschirm</b>.</li><li><b>Android:</b> in Chrome oben rechts auf <b>⋮</b> → <b>App installieren</b> (oder „Zum Startbildschirm hinzufügen“).</li><li><b>Mac/PC:</b> in Chrome oder Edge rechts in der Adresszeile auf das Symbol <b>Installieren</b>. In Safari auf dem Mac: <b>Ablage</b> → <b>Zum Dock hinzufügen</b>.</li></ul><p class="note">Die App startet auch ohne Netz. Ohne Netz kannst du ansehen und ändern, die Änderungen werden geschickt, sobald wieder Netz da ist. Anmelden und Spielerlinks brauchen Netz. Auf einem gemeinsam genutzten Gerät wird nichts gespeichert, dort geht es nur mit Netz.</p>');
      const b=c.querySelector("#u13instb"),show=()=>{if(b&&instEv)b.style.display=""};show();window.addEventListener("u13inst",show);
      if(b)b.onclick=async()=>{const ev=instEv;if(!ev)return;instEv=null;b.style.display="none";try{await ev.prompt()}catch(e){}};
      const me=document.getElementById("mecard");pp.insertBefore(c,me&&me.parentNode===pp?me.nextSibling:pp.firstChild);   /* nach „Darstellung“ */
    }
  };put();
}
/* Hinweis „Als App speichern“ in der Link-Ansicht (nicht in der installierten App): zuerst oben mit Anleitung; ausgeblendet wandert er zugeklappt nach unten */
const VSTEP={ios:["iPhone/iPad","Auf <b>Teilen</b> tippen (Quadrat mit Pfeil nach oben). Bei neueren iPhones vorher unten auf <b>•••</b>.","Nach unten wischen und <b>Zum Home-Bildschirm</b> wählen.","Oben rechts auf <b>Hinzufügen</b> tippen."],
  android:["Android","In Chrome oben rechts auf <b>⋮</b> tippen.","<b>App installieren</b> wählen (oder „Zum Startbildschirm hinzufügen“).","Mit <b>Installieren</b> bestätigen."],
  pc:["Computer","In Chrome oder Edge rechts in der Adresszeile auf das Symbol <b>Installieren</b> klicken.","Mit <b>Installieren</b> bestätigen.","In Safari auf dem Mac stattdessen: <b>Ablage</b> → <b>Zum Dock hinzufügen</b>."]};
function viewerInstall(){
  if(STANDALONE())return;
  const dev=IOS?"ios":/Android/i.test(navigator.userAgent)?"android":"pc",gone=()=>{try{return localStorage.getItem("u13vinstx")==="1"}catch(e){return false}};
  /* Terminplan-Link (planOnly in links.js setzt data-plan): Hinweis nur zugeklappt unten, keine Benachrichtigungen, kein Passwort */
  const plan=()=>{const v=document.getElementById("vw2");return!!(v&&v.dataset.plan)};
  /* Benachrichtigungen gibt es ab Stufe Standard (der Link hat dann den Feedback-Schlüssel der Mannschaft) */
  const pz=()=>!plan()&&!!(window.__pushCtx&&window.__pushCtx());
  const ol=(k)=>'<ol style="margin:6px 0 6px 20px;padding:0">'+VSTEP[k].slice(1).map((t)=>"<li>"+t+"</li>").join("")+(pz()?"<li>Die App auf dem Startbildschirm öffnen und oben auf <b>Einschalten</b> (Benachrichtigungen) tippen.</li>":"")+"</ol>";
  /* Eltern: Rolle aus dem Konto, sonst die im Link gewählte Rolle */
  const eltern=()=>{const K=window.__KONTO;if(K&&K.cur)return K.wer?K.wer==="e":K.cur.rolle==="eltern";const c=window.__pushCtx&&window.__pushCtx();return!!c&&c.ro==="e"};
  const body=()=>(plan()?'<p style="margin:4px 0 6px;font-size:14.5px">Dann öffnet sich der Terminplan mit einem Tipp vom Startbildschirm, auch ohne Netz (letzter Stand).</p>'
      :!pz()?'<p style="margin:4px 0 6px;font-size:14.5px">Dann öffnest du deine Seite mit einem Tipp vom Startbildschirm, auch ohne Netz (letzter Stand). Die App zeigt genau das, was du hier siehst.</p>'
      :(eltern()?'<p style="margin:4px 0 6px;font-size:14.5px">Für Eltern ist das freiwillig. Wer mag, kann die Seite als App speichern und dort die Benachrichtigungen einschalten, zum Beispiel für Antworten vom Trainer und neue Hinweise.</p>'
        :'<p style="margin:4px 0 6px;font-size:14.5px"><b>Für Spieler: Bitte speichere diese Seite als App auf deinem Handy und schalte danach in der App die Benachrichtigungen ein.</b> Nur dann bekommst du Bescheid, wenn es '+pushWas(window.__pushCtx())+' gibt, auch wenn die App geschlossen ist. Danke!</p><p class="note" style="margin:0 0 6px">Eltern brauchen die App nicht unbedingt, können sie aber natürlich auch speichern.</p>')
        +'<p class="note" style="margin:0 0 6px">Außerdem öffnest du die Seite dann mit einem Tipp vom Startbildschirm, auch ohne Netz (letzter Stand). Die App zeigt genau das, was du hier siehst.</p>')
    +'<button class="btn" data-vib style="display:none;margin:2px 0 8px">App jetzt installieren</button><b style="font-size:14px">So geht’s ('+VSTEP[dev][0]+'):</b>'+ol(dev)
    +'<details style="margin:4px 0"><summary class="note" style="cursor:pointer">Anleitung für andere Geräte</summary>'+["ios","android","pc"].filter((k)=>k!==dev).map((k)=>'<b style="font-size:13px">'+VSTEP[k][0]+'</b>'+ol(k)).join("")+"</details>"
    +(plan()?"":KONTO?'<p class="note" style="margin:4px 0 0">In der App meldest du dich einmal mit deinem Konto an. Diese Anleitung findest du auch jederzeit unter <b>Einstellungen</b>.</p>':isKurz?'<p class="note" style="margin:4px 0 0">Beim ersten Öffnen der App einmal das Passwort eingeben und „Auf diesem Gerät angemeldet bleiben“ anhaken.</p>':'<p class="note" style="margin:4px 0 0">Den Link bitte nicht weitergeben. Er gehört nur dir.</p>');
  const wire=(c)=>{const b=c.querySelector("[data-vib]"),show=()=>{if(instEv)b.style.display=""};show();window.addEventListener("u13inst",show);
    b.onclick=async()=>{const ev=instEv;if(!ev)return;instEv=null;b.style.display="none";try{await ev.prompt()}catch(e){}}};
  const sig=()=>(pz()?"p":"")+(eltern()?"e":"")+(plan()?"t":"");   /* Rolle und Benachrichtigungen stehen erst nach dem Laden fest: dann neu aufbauen */
  const top=()=>{const c=document.createElement("div");c.id="u13vinst";c.className="card";c.dataset.k=sig();c.style.cssText="margin:0 0 14px;border-color:var(--ac,#2563eb)";
    c.innerHTML='<div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1;font-size:16px">'+(pz()?"<i class=sy data-sy=handy></i> Spieler: Bitte als App speichern":"<i class=sy data-sy=handy></i> Als App auf dem Handy speichern")+'</b><button type="button" class="xcl" data-vix style="position:static;flex:none;margin:-5px -6px 0 0" aria-label="Ausblenden" title="Ausblenden">✕</button></div>'+body();
    wire(c);c.querySelector("[data-vix]").onclick=()=>{try{localStorage.setItem("u13vinstx","1")}catch(e){}c.remove();put()};return c};
  const low=()=>{const c=document.createElement("details");c.id="u13vinst";c.className="card";c.dataset.k=sig();c.style.cssText="margin:14px 0 0";
    c.innerHTML='<summary style="cursor:pointer;font-weight:600"><span style="display:inline-flex;gap:8px;align-items:center;width:calc(100% - 24px)"><span style="flex:1"><i class=sy data-sy=handy></i> Als App auf dem Handy speichern'+(eltern()||plan()?" (freiwillig)":"")+'</span><button type="button" class="xcl" data-vioff style="position:static;flex:none;margin:-5px 0" aria-label="Ausblenden" title="Ausblenden">✕</button></span></summary>'+body();wire(c);
    c.querySelector("[data-vioff]").onclick=(e)=>{e.preventDefault();e.stopPropagation();try{localStorage.setItem("u13vinstx","2")}catch(x){}c.remove()};return c};
  const off=()=>{try{return localStorage.getItem("u13vinstx")==="2"}catch(e){return false}};   /* ganz ausgeblendet */
  const bottom=(v,el)=>{const f=v.querySelector(":scope>.vf");if(f)v.insertBefore(el,f);else v.appendChild(el)};   /* „Stand“ bleibt ganz unten */
  const put=()=>{const v=document.getElementById("vw2");if(!v||off())return;
    const was=document.getElementById("u13vinst");if(was){if(was.dataset.k===sig()||was.open)return;was.remove()}
    if(gone()||eltern()||plan()||KONTO){bottom(v,low());return}
    const hd=v.querySelector(".vh");if(!hd)return;   /* erst wenn die Ansicht da ist (nicht auf der Passwortseite) */
    const kf=document.getElementById("kzf"),at=kf&&kf.parentNode===v?kf:hd;at.insertAdjacentElement("afterend",top())};
  /* Spieler mit Konto am Handy: statt der langen Karte ein kurzes Fenster „hol dir die App“. „Später“: nach 7 Tagen noch einmal, höchstens dreimal. Eltern: nur die Zeile unten. */
  const fenGeht=()=>!!(KONTO&&window.__KONTO&&dev!=="pc"&&!eltern()&&!plan());
  const fenster=()=>{if(!fenGeht()||!window.__hnCtx||!document.querySelector("#vw2 .vh"))return;
    const n=(pls.get("u13appw")||"").split(".").map(Number);if(n[1]>=3||n[0]&&Date.now()-n[0]<7*864e5)return;
    const nm=((window.__hnCtx.d||{}).n||"").split(" ")[0],Z=[ZI3.teil,ZI3.plus,ZI3.haus];
    vFenster("u13appw",(nm?"Hey "+nm+", hol":"Hol")+" dir die App",'<button type="button" class="btn vfp" data-vib style="display:none">App installieren</button>'+VSTEP[dev].slice(1).map((t,i)=>'<div class="vfz"><span>'+Z[i]+'</span><div>'+t+'</div></div>').join(""),()=>pls.set("u13appw",Date.now()+"."+((n[1]||0)+1)),wire)};
  new MutationObserver(()=>{put();fenster()}).observe(document.documentElement,{childList:true,subtree:true});put();
}
const zI=(p)=>'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const ZI3={teil:zI('<path d="M12 14.500V3.500M8 7l4-3.500L16 7M7 11H5.500v9.500h13V11H17"/>'),plus:zI('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),haus:zI('<path d="M4 11.500 12 4.500l8 7M6 10v9.500h12V10"/>'),glocke:zI('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>')};
/* Kurzes Fenster in der Ansicht für Spieler und Eltern. zu(): „Später“, ✕, Klick daneben. Wartet, solange ein anderes Fenster offen ist. Gibt das Fenster zurück oder null. */
function vFenster(id,titel,html,zu,an){
  if(document.getElementById(id)||window.__escOben&&window.__escOben())return null;
  if(!document.getElementById("vfcss")){const s=document.createElement("style");s.id="vfcss";s.textContent='.vfz{display:flex;align-items:center;gap:14px;min-height:66px;padding:6px 0;box-sizing:border-box;border-top:1px solid var(--ln);font-size:16px;line-height:1.4}.vfz:first-of-type{border-top:0}.vfz>span{width:46px;height:46px;border-radius:12px;background:var(--acs);color:var(--bt,var(--ac));display:grid;place-items:center;flex:none}.vff{display:grid;gap:10px;margin-top:14px}.vff .btn,.vfp{width:100%;min-height:46px!important;justify-content:center;font-weight:600}.vfp{background:var(--ac)!important;border-color:var(--ac)!important;color:#fff!important;margin:0 0 6px}';document.head.appendChild(s)}
  const o=document.createElement("div");o.id=id;o.className="qa";
  o.innerHTML='<div class="qa-bg"></div><div class="qa-box" role="dialog" aria-modal="true" aria-labelledby="'+id+'h" tabindex="-1"><h3 id="'+id+'h">'+E(titel)+'</h3>'+html+'<div class="vff"><button type="button" class="btn" data-vfsp>Später</button></div></div>';
  const weg=()=>{o.remove();zu()};o.addEventListener("click",(e)=>{if(e.target.closest(".qa-bg,[data-vfsp]"))weg()});
  document.body.appendChild(o);if(an)an(o);o.querySelector(".qa-box").focus({preventScroll:true});return o}
/* Trainer: „App auf dem Handy speichern“ aus „Erste Schritte“ (einrichtung.js) */
window.__appFen=()=>{const dev=IOS?"ios":/Android/i.test(navigator.userAgent)?"android":"pc",Z=dev==="ios"?[ZI3.teil,ZI3.plus,ZI3.haus]:[ZI3.plus,ZI3.plus,ZI3.haus];
  vFenster("u13appf","App auf dem Handy speichern",'<button type="button" class="btn vfp" data-vib hidden>App installieren</button>'+VSTEP[dev].slice(1).map((t,i)=>'<div class="vfz"><span>'+Z[i]+'</span><div>'+t+'</div></div>').join(""),()=>{},(o)=>{const b=o.querySelector("[data-vib]");b.hidden=!instEv;b.onclick=async()=>{const ev=instEv;if(!ev)return;instEv=null;b.hidden=true;try{await ev.prompt()}catch(e){}}})};
if(isViewerHash&&!VS)document.addEventListener("DOMContentLoaded",viewerInstall);
/* ---------- Benachrichtigungen (Web-Push) ----------
   Das Gerät meldet sich unter einem geheimen Pfad an (push/<mannschaft>_<64 Zeichen>), abgesichert mit dem Feedback-Schlüssel der Mannschaft.
   Verschickt wird von einem Zeitplan bei GitHub alle paar Minuten (siehe push/LIESMICH.md). Die Nachrichten enthalten keine Namen.
   Erst ab Stufe Standard (Hinweise, Nachrichten). Spielerlinks: nur in der installierten App (iPhone kann es nur dort). Trainer: Einstellungen → Für mich. */
const VAPID="BKiX-60wgm3sN-vhKxj2GYt6_Ro7YioB2CwqE9UILd3nW7G0xiYyMCzC1jZ4l2VsfIbZdgVhltJpmB63jwoROSU";
const PUSH_OK=()=>!!window.__DEMO||("serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window);
/* Demo: Ein- und Ausschalten wird nur gespielt – kein Gerät wird angemeldet, keine Erlaubnis abgefragt, es kommt nie eine Benachrichtigung */
const DEMOSUB={endpoint:"https://demo.invalid/push",toJSON(){return{endpoint:this.endpoint,keys:{}}},async unsubscribe(){return true}};
const pls={get:(k)=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const pushSid=()=>{let s=pls.get("u13push");if(!/^[0-9a-f]{64}$/.test(s||"")){const a=new Uint8Array(32);crypto.getRandomValues(a);s=Array.from(a,(x)=>x.toString(16).padStart(2,"0")).join("");pls.set("u13push",s)}return s};
const pushPerm=()=>{if(window.__DEMO)return"default";try{return Notification.permission}catch(e){return"default"}};
const u8=(s)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),(c)=>c.charCodeAt(0));
async function pushSub(ask){
  if(window.__DEMO)return ask||pls.get("u13pushon")==="1"?DEMOSUB:null;
  if(ask&&pushPerm()!=="granted"&&await Notification.requestPermission()!=="granted")return null;
  if(pushPerm()!=="granted")return null;
  const reg=await navigator.serviceWorker.ready,old=await reg.pushManager.getSubscription();
  return old||(ask?reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)}):null);
}
/* Je Mannschaft ein Eintrag (ein Trainer mit zwei Mannschaften bekommt die Nachrichten beider) */
const pushId=(c)=>String(c.tid||"").toLowerCase().replace(/[^a-z0-9]/g,"")+"_"+pushSid();
/* Anmeldung speichern: Trainer über die Datenbank-Verbindung, Links ohne Anmeldung direkt */
async function pushSave(sub,c){
  const j=sub.toJSON?sub.toJSON():sub,ky=j.keys||{},id=pushId(c),o={e:j.endpoint,p:ky.p256dh||"",a:ky.auth||"",k:c.k,pid:c.pid||"",ro:c.ro||"",r:c.r||"",at:Date.now(),tid:id.split("_")[0],x:pwAus().join(",")};
  if(c.ro==="t"&&fs){await fs.doc("push/"+id).set(o);return}
  const f={};Object.keys(o).forEach((x)=>{f[x]=toFs(o[x])});
  const r=await fetch(FSB()+"push/"+id+"?key="+encodeURIComponent(CFG.apiKey),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
  if(!r.ok)throw{code:"http-"+r.status};
}
/* c: Feedback-Schlüssel k, Mannschaft tid, Spieler pid, Rolle ro (s Spieler, e Elternteil, t Trainer), Antwort-Pfad r */
const pushApi={
  on:()=>pls.get("u13pushon")==="1",
  async enable(c){const s=await pushSub(true);if(!s)return pushPerm()==="denied"?"denied":"no";await pushSave(s,c);pls.set("u13pushon","1");return"ok"},
  async disable(c){pls.set("u13pushon",null);pls.set("u13pushx","1");if(!window.__DEMO)try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}
    const id=pushId(c);try{if(c.ro==="t"&&fs)await fs.doc("push/"+id).delete();else await fetch(FSB()+"push/"+id+"?key="+encodeURIComponent(CFG.apiKey),{method:"DELETE"})}catch(e){}},
  /* beim Öffnen: Anmeldung auffrischen (Rolle oder Adresse des Geräts können sich ändern) */
  async sync(c){if(!pushApi.on())return;try{const s=await pushSub(false);if(s)await pushSave(s,c);else pls.set("u13pushon",null)}catch(e){}}
};
/* Wofür dieses Gerät Bescheid bekommt: abgewählte Arten stehen im Feld x der Anmeldung (durch Komma getrennt, siehe push/senden.mjs).
   Spieler/Eltern sehen nur, was der Trainer für die Mannschaft eingeschaltet hat (pz im Link), Clips nur Spieler und nur mit Videos. */
const PW={hinweis:"Neue Hinweise und Aufgaben",termin:"Abgesagte oder verlegte Termine",afrist:"Erinnerung an Aufgaben",dienst:"Erinnerung an Dienste (montags)",etplan:"Neue Eigentrainingspläne",clip:"Neue Clips",spielv:"Neue Spielvideos",frist:"Erinnerung an Clips",antwort:"Antworten vom Trainer",zusage:"Erinnerung an fehlende Zusagen",
  fb:"Nachrichten von Spielern und Eltern",aantw:"Antworten auf Aufgaben",skom:"Clip-Kommentare von Spielern",kanfr:"Neue Konto-Anfragen",todo:"Fällige To-Dos (fällig am) und Probetraining"};
const pwAus=()=>(pls.get("u13pushw")||"").split(",").filter((k)=>k in PW);
function pwHtml(c){const A=pwAus(),vid=c.ro==="t"?!!(window.__vid&&window.__vid.on&&window.__vid.on()):!!c.v,
    L=(c.ro==="t"?["fb","aantw","skom","kanfr","todo"]:String(c.pz!=null?c.pz:"hinweis,notiz,clip,frist,antwort").split(",")).filter((k)=>k in PW&&!((k==="clip"||k==="spielv"||k==="frist"||k==="skom")&&!vid)&&!(c.ro==="e"&&(k==="clip"||k==="spielv"||k==="frist"||k==="etplan")));
  return L.length?'<div class="pwl" style="display:flex;flex-direction:column;gap:6px;margin:10px 0 0">'+L.map((k)=>'<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-pw="'+k+'"'+(A.includes(k)?"":" checked")+"> "+PW[k]+"</label>").join("")+"</div>":""}
document.addEventListener("change",(e)=>{const i=e.target.closest&&e.target.closest("input[data-pw]");if(!i)return;const A=new Set(pwAus());if(i.checked)A.delete(i.dataset.pw);else A.add(i.dataset.pw);pls.set("u13pushw",[...A].join(",")||null);
  const c=i.closest("#u13pushc")?{k:(window.__vid&&window.__vid.fbKey)||"",ro:"t",tid:window.__TID||""}:window.__pushCtx&&window.__pushCtx();if(c&&c.k)pushApi.sync(c)});
const pushMsg=(r)=>r==="denied"?"Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Einstellungen des Geräts erlauben.":"Das hat nicht geklappt. Bitte später noch einmal versuchen.";
/* Wofür es Nachrichten gibt (d: „bei einem …“); Clips nur, wenn der Link Videos hat */
const pushWas=(c,d)=>(d?"einem neuen Hinweis, einer Antwort vom Trainer":"einen neuen Hinweis, eine Antwort vom Trainer")+(c&&c.v?(d?", einem neuen Clip oder einer Erinnerung an eine Clip-Aufgabe":", einen neuen Clip oder eine Erinnerung an eine Clip-Aufgabe"):"");
let vpOn=false;
function viewerPush(){
  if(vpOn)return;vpOn=true;
  const ctx=()=>window.__pushCtx&&window.__pushCtx();
  let synced=false;
  const put=()=>{
    const v=document.getElementById("vw2"),c=ctx();if(!v||!c||!c.k||!STANDALONE()||!PUSH_OK()||v.dataset.plan)return;
    const hd=v.querySelector(".vh");if(!hd)return;
    if(!synced){synced=true;pushApi.sync(c).then(put)}
    const x=pls.get("u13pushx")||"",later=/^s\d+$/.test(x)&&Date.now()-+x.slice(1)<7*864e5;   /* „Später“: Bitte erst nach 7 Tagen wieder oben */
    const st=pushApi.on()?"an":pushPerm()==="denied"?"zu":x==="1"||later||c.ro==="e"?"aus":"frage",old=document.getElementById("u13push");
    if(old&&old.dataset.st===st)return;if(old)old.remove();
    /* Spieler mit Konto: Fenster statt Karte; die Zeile unten bleibt */
    const fen=st==="frage"&&KONTO&&!window.__DEMO;
    const el=document.createElement("div");el.id="u13push";el.className="card";el.dataset.st=st;
    if(fen)setTimeout(()=>pFen(c),600);
    if(st==="frage"&&!fen){el.style.cssText="margin:0 0 14px;border-color:var(--ac,#2563eb)";
      el.innerHTML='<b style="font-size:16px"><i class=sy data-sy=glocke></i> Bitte Benachrichtigungen einschalten</b><p class="note" style="margin:4px 0 8px">Dann bekommst du Bescheid, wenn es '+pushWas(c)+' gibt, auch wenn die App geschlossen ist. In den Nachrichten stehen keine Namen.</p><div class="bar"><button class="btn" data-pon style="background:var(--ac,#2563eb);color:#fff;border-color:var(--ac,#2563eb);font-weight:600;min-height:44px">Einschalten</button><button class="btn" data-plater style="min-height:44px">Später</button></div><div class="note" style="margin-top:6px">Einschalten geht auch später jederzeit: ganz unten in der App.</div><div class="note warn" data-pm></div>';
      const kf=document.getElementById("kzf");(kf&&kf.parentNode===v?kf:hd).insertAdjacentElement("afterend",el)}
    else{el.style.cssText="margin:14px 0 0";
      el.innerHTML=st==="zu"?'<div class="note"><i class=sy data-sy=glockeaus></i> Benachrichtigungen sind auf diesem Gerät blockiert. Du kannst sie in den Einstellungen des Handys erlauben (iPhone: Einstellungen → Mitteilungen → diese App → Mitteilungen erlauben). Danach die App neu öffnen.</div>'
        :'<div class="bar" style="align-items:center"><span style="flex:1">'+(st==="an"?"<i class=sy data-sy=glocke></i> Benachrichtigungen sind an.":"<i class=sy data-sy=glockeaus></i> Benachrichtigungen sind aus. Hier kannst du sie jederzeit einschalten.")+'</span><button class="btn" '+(st==="an"?"data-poff>Ausschalten":"data-pon>Einschalten")+'</button></div>'+(st==="an"?pwHtml(c):"")+'<div class="note warn" data-pm></div>';
      {const f=v.querySelector(":scope>.vf");if(f)v.insertBefore(el,f);else v.appendChild(el)}}
  };
  const spaeter=()=>{pls.set("u13pushx","s"+Date.now());put()};
  const pFen=(c)=>{const x=pls.get("u13pushx")||"";if(pushApi.on()||x&&!(/^s/.test(x)&&Date.now()-+x.slice(1)>=7*864e5))return;
    const o=vFenster("u13pushw2","Benachrichtigungen",'<div class="vfz"><span>'+ZI3.glocke+'</span><div>'+(c.v?"Neue Videos, Aufgaben und Hinweise":"Neue Hinweise und Aufgaben")+' direkt aufs Handy</div></div><div class="note warn" data-pm></div><button type="button" class="btn vfp" data-vfan style="margin-top:12px">Einschalten</button>',spaeter);
    if(!o){if(!document.getElementById("u13pushw2"))setTimeout(()=>pFen(c),1500);return}
    const b=o.querySelector("[data-vfan]");b.onclick=async()=>{b.disabled=true;let r;try{r=await pushApi.enable(ctx()||c)}catch(x){r="fehler"}if(r==="ok"){o.remove();put();return}o.querySelector("[data-pm]").textContent=pushMsg(r);b.disabled=false}};
  document.addEventListener("click",async(e)=>{const t=e.target.closest&&e.target.closest("#u13push button");if(!t)return;const c=ctx();if(!c)return;
    if(t.hasAttribute("data-plater")){pls.set("u13pushx","s"+Date.now());put();return}
    t.disabled=true;
    if(t.hasAttribute("data-poff")){await pushApi.disable(c);put();return}
    let r;try{r=await pushApi.enable(c)}catch(x){r="fehler"}
    if(r!=="ok"){const m=document.querySelector("#u13push [data-pm]");if(m)m.textContent=pushMsg(r);t.disabled=false}
    put()});
  new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});put();
}
if(isViewerHash)document.addEventListener("DOMContentLoaded",viewerPush);
/* Trainer: Karte unter Einstellungen → Für mich (nach „Als App installieren“). Gibt es erst ab Stufe Standard. */
function pushCard(){
  const key=()=>(window.__vid&&window.__vid.fbKey)||"",tid=()=>window.__TID||"";
  const put=()=>{
    const pp=document.getElementById("etp-p");if(!pp||!window.__vid){setTimeout(put,500);return}
    let c=document.getElementById("u13pushc");
    if(!window.__vid.msgOn()){if(c)c.remove();return}
    if(!c){c=document.createElement("div");c.className="card";c.id="u13pushc";c.style.display="block";const i=document.getElementById("u13inst");if(i&&i.parentNode===pp)i.insertAdjacentElement("afterend",c);else pp.appendChild(c)}
    const st=!PUSH_OK()?"nein":IOS&&!STANDALONE()&&!window.__DEMO?"ios":!key()?"warte":pushApi.on()?"an":pushPerm()==="denied"?"zu":"aus";
    if(c.dataset.st===st)return;c.dataset.st=st;
    c.innerHTML='<h3>Meine Benachrichtigungen</h3>'
      +(st==="nein"?'<p class="note">Dieser Browser kann keine Benachrichtigungen empfangen.</p>'
      :st==="ios"?'<p class="note"><b>Auf dem iPhone und iPad geht das nur in der App vom Home-Bildschirm.</b> Bitte zuerst als App installieren (siehe oben) und dort einschalten.</p>'
      :st==="warte"?'<p class="note">Wird vorbereitet …</p>'
      :st==="zu"?'<p class="note warn">Benachrichtigungen sind auf diesem Gerät blockiert. Bitte in den Einstellungen des Geräts für diese App erlauben.</p>'
      :'<div class="bar" style="align-items:center"><span style="flex:1">'+(st==="an"?"<i class=sy data-sy=glocke></i> Auf diesem Gerät eingeschaltet.":"<i class=sy data-sy=glockeaus></i> Auf diesem Gerät aus.")+'</span><button class="btn" id="u13pushb">'+(st==="an"?"Ausschalten":"Einschalten")+'</button></div>'+(st==="an"?pwHtml({ro:"t"}):"")+(window.__DEMO?'<p class="note">In der Demo wird das nur gespielt: Es kommt keine echte Benachrichtigung.</p>':"")+'<div class="note warn" id="u13pushm"></div>');
    const b=c.querySelector("#u13pushb");
    if(b)b.onclick=async()=>{b.disabled=true;const cx={k:key(),ro:"t",tid:tid()};let r="ok";
      if(st==="an")await pushApi.disable(cx);else{try{r=await pushApi.enable(cx)}catch(e){r="fehler"}}
      if(r!=="ok"){c.querySelector("#u13pushm").textContent=pushMsg(r);b.disabled=false;return}
      c.dataset.st="";put()};
    if(st==="warte")setTimeout(put,1000);
  };put();
  const syn=()=>{if(!key()){setTimeout(syn,1500);return}if(!window.__vid.msgOn())return;pushApi.sync({k:key(),ro:"t",tid:tid()}).then(()=>{const c=document.getElementById("u13pushc");if(c)c.dataset.st="";put()})};if(PUSH_OK())syn();
}
/* ---------- Schnittstelle zur App ---------- */
let dbP=null;
window.claude={use:async function(name){
  if(name==="db")return isScout?scoutDb:isViewerHash?null:(dbP||(dbP=start()));
  if(name==="downloads")return isViewerHash?null:{save:nativeSave};
  if(name==="artifact")return isViewerHash?null:{publish:async(snap)=>{await (dbP||(dbP=start()));return publishSnap(snap)}};
  return null;
}};

/* ---------- Offline-Start (Service Worker) und Installation ---------- */
window.addEventListener("beforeinstallprompt",(e)=>{e.preventDefault();instEv=e;window.dispatchEvent(new Event("u13inst"))});
window.addEventListener("appinstalled",()=>{instEv=null;const b=document.getElementById("u13instb");if(b)b.style.display="none"});
if("serviceWorker" in navigator&&/^https:|^http:\/\/localhost/.test(location.protocol+"//"+location.hostname)){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})});
  /* Neue Fassung: die App startet vom Gerät, sw.js holt Neues im Hintergrund. Ist etwas Neues da, erscheint für Trainer und Leitung ein kleiner Hinweis; antippen lädt neu.
     Links für Spieler und Eltern bekommen die neue Fassung einfach beim nächsten Öffnen. */
  const SW=navigator.serviceWorker,VK=document.documentElement.dataset.v||"";let ts=0;
  const frag=()=>{const c=SW.controller;if(!c||!VK)return;ts=Date.now();try{c.postMessage({u13check:VK})}catch(e){}};
  if(SW.addEventListener){
    window.addEventListener("load",()=>setTimeout(frag,1500));
    SW.addEventListener("controllerchange",()=>setTimeout(frag,1500));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-ts>6e5)frag()});
    SW.addEventListener("message",(e)=>{if(!e.data||!e.data.u13neu||isViewerHash||isScout||document.getElementById("u13neu"))return;
      const b=document.createElement("button");b.type="button";b.id="u13neu";b.textContent="Neue Version · antippen";b.onclick=()=>{b.disabled=true;location.reload()};document.body.appendChild(b)})}}
})();


/* ---------- Zurück-Wischen (iPhone) und Zurück-Taste (Android) wie in anderen Apps ----------
   Zurück schließt zuerst ein offenes Fenster oder Menü, sonst geht es eine Seite zurück. Auf der ersten Seite verlässt Zurück die App. */
(function(){
  const W=window,H=W.history;if(!H||!H.pushState)return;
  let curK=null,ovPushed=false,ignore=0,busy=false;
  /* Fremde replaceState(null, …) (Adresse aufräumen) sollen den gemerkten Seitenstand nicht löschen */
  {const oR=H.replaceState.bind(H);H.replaceState=function(s,t,u){if(s==null&&H.state&&H.state.u13k)s=H.state;return oR(s,t,u)}}
  const vis=(e)=>{if(!e||e.hidden)return false;const s=getComputedStyle(e);return s.display!=="none"&&s.visibility!=="hidden"};
  const sheets=()=>[...document.querySelectorAll(".mobsheet")].filter(vis);
  const SKIP=/^(SCRIPT|STYLE|LINK|META|TITLE|NAV|TEMPLATE)$/;
  const ovs=()=>{const app=document.querySelector("body > .app");const c=[...document.body.children].concat(app?[...app.children]:[]);
    return c.filter((e)=>{if(SKIP.test(e.tagName)||e.id==="u13demo"||e.id==="vnav"||e.classList.contains("mobsheet"))return false;if(e.hidden)return false;
      const s=getComputedStyle(e);if(s.position!=="fixed"||s.display==="none"||s.visibility==="hidden")return false;const r=e.getBoundingClientRect();if(!(r.width>=W.innerWidth*0.9&&r.height>=W.innerHeight*0.85))return false;return!(e.querySelector&&e.querySelector("#li,#u13so"))})};
  const open=()=>sheets().length>0||ovs().length>0;
  const key=()=>{const vt=document.querySelector("#vtab button.on[data-v]");if(vt&&vis(vt.parentElement))return "l:"+vt.dataset.v;
    const V=W.__V;if(V&&V.cur)return "v:"+V.cur+(V.vk?":"+V.vk:"");
    const b=document.querySelector("body > .app > nav button[data-s].on")||document.querySelector("nav button[data-s].on");return b?"s:"+b.dataset.s:""};
  const go=(k)=>{const t=k.slice(0,1),v=k.slice(2),V=W.__V;
    if(t==="l"){const b=document.querySelector('#vtab button[data-v="'+v+'"]');if(b)b.click();return}
    if(t==="v"){if(V&&V.open)V.open(v);return}
    if(V&&V.cur&&V.app){V.app(v);return}
    const b=document.querySelector('body > .app > nav button[data-s="'+v+'"]')||document.querySelector('nav button[data-s="'+v+'"]');if(b)b.click()};
  const closeTop=()=>{const sh=sheets();if(sh.length){sh.forEach((x)=>{x.hidden=true});return true}
    const o=ovs();if(!o.length)return false;const el=o[o.length-1];
    (el.querySelector(":focus")||el).dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));
    if(ovs().indexOf(el)<0)return true;
    const btn=[...el.querySelectorAll("button,[role=button]")].find((b)=>vis(b)&&/^(✕|×|schließen|fenster schließen|abbrechen|zurück|fertig)$/i.test((b.getAttribute("aria-label")||b.textContent||"").trim()));
    if(btn)btn.click();return true};
  W.addEventListener("popstate",(e)=>{if(ignore){ignore--;return}const st=e.state||{};busy=true;
    try{if(closeTop()){ovPushed=false;if(!(st.u13k===curK&&!st.ov))H.pushState({u13k:curK},"");return}
      if(st.u13k&&st.u13k!==curK){go(st.u13k);curK=st.u13k}}finally{setTimeout(()=>{busy=false},80)}});
  const tick=()=>{if(busy||Date.now()-lastKey<1200)return;const k=key();if(!k)return;
    if(curK===null){curK=k;H.replaceState({u13k:k},"");return}
    const o=open();
    if(k!==curK){curK=k;if(ovPushed&&H.state&&H.state.ov)H.replaceState({u13k:k},"");else H.pushState({u13k:k},"");ovPushed=false}
    if(o&&!ovPushed){H.pushState({u13k:curK,ov:1},"");ovPushed=true}
    else if(!o&&ovPushed){ovPushed=false;if(H.state&&H.state.ov){ignore++;H.back()}}};
  /* Beim Tippen nicht prüfen: die Prüfung zwingt den Browser jedes Mal, die Seite neu zu vermessen (Ruckeln in Safari) */
  let lastKey=0;document.addEventListener("keydown",()=>{lastKey=Date.now()},true);document.addEventListener("input",()=>{lastKey=Date.now()},true);
  setInterval(tick,250);
  document.addEventListener("click",()=>{setTimeout(tick,60)},true);
})();
/*v:a9ab753e36db*/
