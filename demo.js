/* ===== Demo-Ansicht der Vereinslösung =====
   Wird nur aktiv, wenn die Adresse mit #demo:<rolle> endet. Alles läuft im Browser mit ERFUNDENEN Daten (erfundene Namen und Vereine).
   Es gibt keine Verbindung zur echten Datenbank, nichts wird gespeichert, ein Neuladen setzt alles zurück.
   Nichts geht nach draußen: keine Datenbank, keine Benachrichtigung, kein Kalender, kein WhatsApp/E-Mail/Teilen (siehe „Schutz“ unten).
   Die Demo hat einen eigenen Gerätespeicher und berührt nichts, was die echte App auf diesem Gerät gemerkt hat. */
(function(){
"use strict";
const ARTEN=[
  {id:"trainer",name:"Trainer",rechte:["sehen","bearbeiten","einstellungen","notizen","kader","kaderbearb","fachlesen"],gl:["kurz"]},
  {id:"cotrainer",name:"Co-Trainer",rechte:["sehen","bearbeiten","notizen","kader","kaderbearb","fachlesen"],gl:["kurz"]},
  {id:"sportleiter",name:"Sportlicher Leiter",rechte:["sehen","notizen","kader","hinweise"],gl:["plan"]},
  {id:"torwart",name:"Torwarttrainer",rechte:["sehen","tw"],gl:[]},
  {id:"athletik",name:"Athletiktrainer",rechte:["sehen","ath"],gl:[]},
  {id:"lesen",name:"Nur lesen",rechte:["sehen","notizen","kader"],gl:[]},
  {id:"scout",name:"Scout",rechte:["kader","kaderbearb"],gl:[]},
  {id:"platzwart",name:"Platzwart",rechte:[],gl:["plan"]}];
/* Rollen, die ein Demo-Link darstellen kann (konto: Spieler bzw. Eltern mit eigenem Konto, Mannschaft D1) */
const ROLLEN={
  "administrator":{n:"Administrator",rolle:"admin"},
  "jugendleiter":{n:"Jugendleiter",rolle:"jugendleiter"},
  "sportleiter-alle":{n:"Sportlicher Leiter (alle Mannschaften)",art:"sportleiter",teams:"*"},
  "sportleiter-d":{n:"Sportlicher Leiter (nur D1 und D2)",art:"sportleiter",teams:["d1","d2"]},
  "trainer":{n:"Trainer (D1, Stufe Voll)",art:"trainer",teams:["d1"]},
  "trainer-standard":{n:"Trainer (D2, Stufe Standard)",art:"trainer",teams:["d2"]},
  "trainer-basis":{n:"Trainer (E2, Stufe Basis)",art:"trainer",teams:["e2"]},
  "trainer-spielefeste":{n:"Trainer (F1, Spielefeste)",art:"trainer",teams:["f1"]},
  "cotrainer":{n:"Co-Trainer (D1)",art:"cotrainer",teams:["d1"]},
  "torwarttrainer":{n:"Torwarttrainer (alle)",art:"torwart",teams:"*"},
  "athletiktrainer":{n:"Athletiktrainer (alle)",art:"athletik",teams:"*"},
  "nur-lesen":{n:"Nur Ansicht (D1)",art:"lesen",teams:["d1"]},
  "scout":{n:"Scout (D1)",art:"scout",teams:["d1"]},
  "nur-planung":{n:"Nur eine Kaderplanung (D1, bearbeiten)",art:"scout",teams:[],kplan:"d1"},
  "platzwart":{n:"Platzwart",rolle:"platzwart"},
  "spieler":{n:"Spieler mit Konto (D1)",konto:"spieler"},
  "eltern":{n:"Eltern mit Konto (D1)",konto:"eltern"},
  "beides":{n:"Spieler und Elternteil in einem Konto (D1)",konto:"spieler",zw:"Demo-Elternteil"}};
window.__DEMO_ROLLEN=ROLLEN;
/* Eingebettete Fenster einer Demo arbeiten mit den Daten des Hauptfensters:
   die Vorschau für Trainer (?vorschau=s|e) und die unsichtbare Vorbereitung der Spieler-/Elternansicht (#demo:vorbereiten). */
let PAR=null;try{if(window.parent!==window&&window.parent.__DEMOSTORE)PAR=window.parent}catch(e){}
const m=/^#demo:([a-z0-9-]{2,30})$/.exec(location.hash||"");
const VSF=!!PAR&&/[?&]vorschau=[se](&|$)/.test(location.search);
if(!m&&!VSF)return;
const PREP=!!PAR&&!!m&&m[1]==="vorbereiten";
/* Die Demo braucht keine echten Zugangswerte. Fehlen sie (z. B. eine Kopie ohne firebase-config.js), bekommt die Seite erfundene,
   damit Spieler-/Elternansicht und Vorschau trotzdem laufen – alle Anfragen beantwortet ohnehin der Demo-Speicher (siehe „Schutz“). */
{const c=window.U13_FIREBASE||{};if(!(c.apiKey&&c.projectId&&c.authDomain)||/DEIN|EINTRAGEN|XXXX/i.test(String(c.apiKey)+c.projectId))window.U13_FIREBASE={apiKey:"demo",projectId:"demo",authDomain:"demo.invalid",appId:"demo"};}

/* ---------- Eigener Gerätespeicher ----------
   Die echte App merkt sich auf dem Gerät z. B. noch nicht gesendete Änderungen und die gewählte Mannschaft. Die Demo darf das weder sehen
   noch verändern: localStorage und sessionStorage zeigen hier auf einen eigenen Bereich (je Rolle, nur in diesem Fenster). Nur die Darstellung
   (Hell/Dunkel) wird einmal übernommen. */
{const RS=(()=>{try{return window.sessionStorage}catch(e){return null}})(),M=new Map();
  const mk=(pre)=>{
    const keys=()=>{const o=[];try{for(let i=0;i<RS.length;i++){const k=RS.key(i);if(k&&k.indexOf(pre)===0)o.push(k.slice(pre.length))}}catch(e){M.forEach((v,k)=>{if(k.indexOf(pre)===0)o.push(k.slice(pre.length))})}return o};
    const g=(k)=>{try{return RS.getItem(pre+k)}catch(e){return M.has(pre+k)?M.get(pre+k):null}};
    const s=(k,v)=>{try{RS.setItem(pre+k,String(v))}catch(e){M.set(pre+k,String(v))}};
    const r=(k)=>{try{RS.removeItem(pre+k)}catch(e){}M.delete(pre+k)};
    return{getItem:(k)=>g(String(k)),setItem:(k,v)=>s(String(k),v),removeItem:(k)=>r(String(k)),clear:()=>keys().forEach(r),key:(i)=>keys()[i]||null,get length(){return keys().length}}};
  const tag=VSF?"vorschau":m[1],th=(()=>{try{return window.localStorage.getItem("u13theme")}catch(e){return null}})();
  const LS=mk("demo."+tag+".l."),SS=mk("demo."+tag+".s.");
  if(th&&LS.getItem("u13theme")==null)LS.setItem("u13theme",th);
  try{Object.defineProperty(window,"localStorage",{configurable:true,get:()=>LS})}catch(e){}
  try{Object.defineProperty(window,"sessionStorage",{configurable:true,get:()=>SS})}catch(e){}}

/* ---------- Schutz: aus der Demo geht nichts nach draußen ----------
   Anfragen an die Datenbank über das Netz (wie sie Spielerlinks und Konten stellen) beantwortet der Demo-Speicher, ohne dass etwas gesendet wird.
   Alles andere außerhalb dieser Seite wird abgewiesen. WhatsApp, E-Mail, Teilen und Kalender gibt es in der Demo nicht. */
const same=(u)=>{try{return new URL(String(u),location.href).origin===location.origin}catch(e){return false}};
const BLOCK=/^(mailto|sms|tel|whatsapp|intent|webcal):|^https?:\/\/([a-z0-9-]+\.)*(wa\.me|whatsapp\.com|t\.me|telegram\.me|signal\.me|accounts\.google\.com|calendar\.google\.com|outlook\.live\.com|outlook\.office\.com)(\/|$)/i;
let noteT=null;
const note=(t)=>{const sh=()=>{let n=document.getElementById("demonote");if(!n){n=document.createElement("div");n.id="demonote";n.setAttribute("role","status");n.style.cssText="position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99999;max-width:min(92vw,460px);background:#7c3aed;color:#fff;font:14px/1.4 system-ui,sans-serif;padding:10px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);text-align:center";document.body.appendChild(n)}
  n.textContent=t;n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>{n.hidden=true},4500)};if(document.body)sh();else document.addEventListener("DOMContentLoaded",sh)};
window.__demoNote=note;
const toFs=(v)=>{if(v==null)return{nullValue:null};if(typeof v==="boolean")return{booleanValue:v};if(typeof v==="number")return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};if(Array.isArray(v))return{arrayValue:{values:v.map(toFs)}};if(typeof v==="object"){const f={};Object.keys(v).forEach((k)=>{f[k]=toFs(v[k])});return{mapValue:{fields:f}}}return{stringValue:String(v)}};
const fromFs=(v)=>!v?null:v.stringValue!=null?v.stringValue:v.integerValue!=null?+v.integerValue:v.doubleValue!=null?v.doubleValue:v.booleanValue!=null?v.booleanValue:v.timestampValue!=null?v.timestampValue:v.arrayValue?(v.arrayValue.values||[]).map(fromFs):v.mapValue?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,fromFs(x)])):null;
const ISO=/^\d{4}-\d\d-\d\dT\d\d:\d\d/;
const fields=(o)=>{const f={};Object.keys(o||{}).forEach((k)=>{f[k]=k==="at"&&typeof o[k]==="string"&&ISO.test(o[k])?{timestampValue:o[k]}:toFs(o[k])});return f};
function guard(store,kick){
  const NAME="projects/demo/databases/(default)/documents/";
  const res=(code,body)=>Promise.resolve(new Response(JSON.stringify(body||{}),{status:code,headers:{"Content-Type":"application/json"}}));
  /* Firestore über das Netz (REST): nur der Demo-Speicher antwortet */
  const rest=(u,meth,body)=>{
    const mm=/\/databases\/[^/]+\/documents\/(.+)$/.exec(u.pathname);if(!mm)return res(403,{});
    const key=mm[1].split("/").map(decodeURIComponent).join("/"),seg=key.split("/").length,qs=u.searchParams;
    if(meth==="GET"){
      if(seg%2===0){const d=store.get(key);return d===undefined?res(404,{}):res(200,{name:NAME+key,fields:fields(d)})}
      const dep=seg+1,docs=[];store.forEach((v,k)=>{if(k.indexOf(key+"/")===0&&k.split("/").length===dep)docs.push({name:NAME+k,fields:fields(v)})});return res(200,docs.length?{documents:docs}:{})}
    let b={};try{b=body?JSON.parse(body):{}}catch(e){}
    const o={};Object.keys(b.fields||{}).forEach((k)=>{o[k]=fromFs(b.fields[k])});
    if(meth==="POST"){const id=qs.get("documentId")||Math.random().toString(36).slice(2),k=key+"/"+id;if(store.has(k))return res(409,{});store.set(k,o);kick();return res(200,{name:NAME+k,fields:b.fields||{}})}
    if(meth==="PATCH"){const mask=qs.getAll("updateMask.fieldPaths");if(qs.get("currentDocument.exists")==="true"&&!store.has(key))return res(404,{});
      if(mask.length){const cur={...(store.get(key)||{})};mask.forEach((f)=>{if(f in o)cur[f]=o[f];else delete cur[f]});store.set(key,cur)}else store.set(key,o);kick();return res(200,{name:NAME+key,fields:fields(store.get(key))})}
    if(meth==="DELETE"){store.delete(key);kick();return res(200,{})}
    return res(403,{})};
  const F0=window.fetch.bind(window);
  window.fetch=function(inp,init){
    const url=typeof inp==="string"?inp:inp&&inp.url?inp.url:String(inp);
    if(same(url))return F0(inp,init);
    let u=null;try{u=new URL(url)}catch(e){}
    const meth=String((init&&init.method)||(inp&&typeof inp==="object"&&inp.method)||"GET").toUpperCase();
    if(u&&u.hostname==="firestore.googleapis.com")return rest(u,meth,init&&init.body);
    return Promise.reject(new TypeError("Demo: keine Verbindung nach außen"))};
  try{const XO=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(meth,u){if(!same(u))throw new TypeError("Demo: keine Verbindung nach außen");return XO.apply(this,arguments)}}catch(e){}
  try{navigator.sendBeacon=()=>false}catch(e){}
  for(const C of["WebSocket","EventSource"]){const O=window[C];if(!O)continue;const W=function(u,x){if(!same(String(u).replace(/^ws/i,"http")))throw new TypeError("Demo: keine Verbindung nach außen");return new O(u,x)};W.prototype=O.prototype;try{window[C]=W}catch(e){}}
  /* Skripte und eingebettete Seiten nur von dieser Seite (z. B. keine Google-Anmeldung für den Kalender) */
  for(const [El,a] of[[window.HTMLScriptElement,"src"],[window.HTMLIFrameElement,"src"]]){if(!El)continue;const d=Object.getOwnPropertyDescriptor(El.prototype,a);if(!d||!d.set)continue;
    Object.defineProperty(El.prototype,a,{configurable:true,enumerable:d.enumerable,get:d.get,set(v){if(!same(v)){const me=this;setTimeout(()=>{try{me.dispatchEvent(new Event("error"))}catch(e){}},0);return}d.set.call(this,v)}})}
  {const SA=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(String(n).toLowerCase()==="src"&&(this instanceof HTMLScriptElement||this instanceof HTMLIFrameElement)&&!same(v))return;return SA.call(this,n,v)}}
  /* Nachrichten, E-Mail, Teilen, Kalender: nur ein Hinweis */
  const WO=window.open;window.open=function(u){if(u&&BLOCK.test(String(u))){note("In der Demo wird nichts verschickt.");return null}return WO.apply(window,arguments)};
  document.addEventListener("click",(e)=>{const a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a&&BLOCK.test(a.getAttribute("href")||"")){e.preventDefault();e.stopPropagation();note("In der Demo wird nichts verschickt.")}},true);
  try{Object.defineProperty(navigator,"share",{configurable:true,value:()=>{note("In der Demo wird nichts geteilt.");return Promise.reject(Object.assign(new Error("Demo"),{name:"AbortError"}))}})}catch(e){}
  try{Object.defineProperty(navigator,"canShare",{configurable:true,value:()=>false})}catch(e){}
  try{if(window.Notification)Object.defineProperty(Notification,"requestPermission",{configurable:true,value:()=>Promise.resolve("denied")})}catch(e){}
}
if(VSF){const st=PAR.__DEMOSTORE;guard(st,()=>{try{PAR.__DEMOKICK()}catch(e){}});window.__DEMOVS=true;return}

const P=PREP?{n:"Vorbereitung",art:"trainer",teams:["d1"]}:ROLLEN[m[1]]||ROLLEN.administrator;
const KONTO=P.konto?P:null;
window.__DEMO={key:m[1],label:P.n,roles:ROLLEN};window.__DEMODB=true;   /* Demo mit eigenem Demo-Speicher (anders als der Link „Demo Trainer“, der nur einen festen Stand zeigt) */
if(KONTO)window.__DEMOKONTO=true;
const EMAIL=PREP?"vorbereitung@beispiel.test":"demo@beispiel.test";

/* ---------- Zufall mit festem Startwert: jede Demo sieht gleich aus ---------- */
let sd=20260901;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=(a)=>a[Math.floor(R()*a.length)],shuf=(a)=>a.map((x)=>[R(),x]).sort((p,q)=>p[0]-q[0]).map((x)=>x[1]);
const pad=(n)=>String(n).padStart(2,"0"),iso=(d)=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const addD=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const TODAY=iso(new Date());
const dow=(s)=>{const g=new Date(s+"T12:00:00").getDay();return g===0?7:g};
const MON=addD(TODAY,1-dow(TODAY));
const FN="Max Leon Finn Noah Paul Ben Luca Elias Jonas Felix Tim Malte Emil Anton Jan Moritz Lukas Kilian Carl Ole Mats Hugo Levi Niklas".split(" ");
const LN="Muster Beispiel Probe Demo Test Platzhalter Exempel Sample Vorlage Modell Schema Entwurf Beleg Kopie Attrappe Nachbau Muster-Meier Probst Beispieler".split(" ");
const CL="SV Musterstadt|FC Beispieldorf|TuS Platzhausen|SC Testfeld|Spvgg Demotal|BV Probeheim|VfL Zufallsburg|SG Loremberg|DJK Ipsumhagen|FSV Sampledorf|TSV Fiktivstadt|RW Exempelau".split("|");
const TEAMS=[["g2","G2","U6"],["g1","G1","U7"],["f2","F2","U8"],["f1","F1","U9"],["e2","E2","U10"],["e1","E1","U11"],["d2","D2","U12"],["d1","D1","U13"],["c2","C2","U14"],["c1","C1","U15"],["b2","B2","U16"],["b1","B1","U17"],["a2","A2","U18"],["a1","A1","U19"]];
/* Alter in Jahren → Name: 19 = A1, 18 = A2 … 7 = G1, 6 = G2 */
const kz=(n)=>n<7?"G2":"ABCDEFG"[(19-n)>>1]+(n%2?1:2);
/* Anstoßzeiten am Wochenende je Mannschaft verteilt (für die Kabinen-Automatik); Kleine zuerst */
const ANSTOSS={g2:"09:30",g1:"09:30",f2:"10:00",f1:"10:00",e2:"11:00",e1:"11:00",d2:"12:15",d1:"12:15",c2:"13:30",c1:"13:30",b2:"15:00",b1:"15:00",a2:"16:30",a1:"16:30"},anstoss=(tid)=>ANSTOSS[tid]||"10:30";
const FORM={g2:["3gg3",3],g1:["4gg4",4],f1:["5gg5",5],f2:["5gg5",5],e1:["7gg7",7],e2:["7gg7",7],d1:["9gg9",9],d2:["9gg9",9],c1:["11gg11",11],c2:["9gg9",9],b2:["11gg11",11],b1:["11gg11",11],a2:["11gg11",11],a1:["11gg11",11]};

/* Trainer je Mannschaft (die G2 sucht noch einen), steht bei Notizen, Aufgaben und Kontakten */
const TRAINER={a1:"Karl Entwurf",a2:"Ralf Skizze",b1:"Peter Exempel",b2:"Eva Entwurf",c1:"Holger Modell",c2:"Nina Schema",d1:"Max Mustermann",d2:"Erika Beispiel",e1:"Sven Beleg",e2:"Mia Kopie",f1:"Tom Sample",f2:"Anna Test",g1:"Jule Platzhalter"},trainer=(tid)=>TRAINER[tid]||"Max Mustermann";
/* Spieldauer je Altersklasse */
const DAUER={a:90,b:80,c:70,d:60,e:50,f:40,g:40};
/* ---------- Trainingswoche ----------
   A- bis D-Jugend dreimal, E- und F-Jugend zweimal, G-Jugend einmal pro Woche. Sommer draußen, im Winter (November bis März) auf dem Kunstrasen und in den drei Hallen.
   Mannschaft: [Platz, Tage, von, bis, Teile, Kabine an einzelnen Tagen]. Platzplan und Termine entstehen beide daraus. */
const WOCHE={
  sommer:{g2:[["p1",[1],"15:30","16:30",[1]]],g1:[["p1",[3],"16:00","17:00",[1]]],f2:[["p1",[1,3],"16:00","17:00",[3,4]]],f1:[["p1",[2,4],"16:00","17:00",[1,2]]],
    e2:[["p1",[1,3],"17:00","18:30",[3,4]]],e1:[["p1",[2,4],"17:00","18:30",[1,2]]],
    d2:[["p2",[1,3],"17:30","19:00",[3,4]],["p2",[5],"17:00","18:30",[3,4],{5:"2"}]],d1:[["p2",[2,4],"17:30","19:00",[1,2],{4:"0"}],["p2",[5],"17:00","18:30",[1,2]]],
    c2:[["p1",[1,3],"18:30","20:00",[1,2,3,4]],["p1",[5],"17:00","18:30",[1,2,3,4],{5:"1"}]],c1:[["p1",[2,5],"18:30","20:00",[1,2,3,4]],["p1",[4],"18:30","20:00",[1,2]]],
    b2:[["p3",[1],"18:30","20:00",[1,2]],["p3",[3],"18:30","20:00",[3,4]],["p1",[4],"18:30","20:00",[3,4]]],a2:[["p3",[1],"18:30","20:00",[3,4]],["p3",[3],"20:00","21:30",[1,2]],["p2",[5],"18:30","20:00",[1,2]]],
    b1:[["p2",[1],"18:30","20:00",[3,4]],["p3",[3,5],"18:30","20:00",[1,2],{3:"1"}]],a1:[["p3",[2,4],"19:00","20:30",[1,2,3,4],{2:"1"}],["p3",[5],"19:00","20:30",[3,4],{5:"3"}]],
    x1:[["p2",[2,4],"19:00","20:30",[1,2,3,4],{4:"1"}]],x2:[["p1",[3],"20:00","21:30",[1,2],{3:"2"}]]},
  winter:{g2:[["h3",[1],"15:30","16:30",[1]]],g1:[["h1",[3],"16:00","17:00",[1]]],f2:[["h1",[1,3],"16:30","17:30",[2,3]]],f1:[["h1",[2,4],"16:00","17:00",[1,2]]],
    e2:[["p1",[1],"17:00","18:30",[1,2],{1:"2"}],["h2",[3],"17:00","18:30",[1,2]]],e1:[["p1",[2],"17:00","18:30",[3,4]],["h1",[4],"17:00","18:30",[1,2,3]]],
    d2:[["p1",[1,3],"17:00","18:30",[3,4],{3:"3"}],["h2",[5],"17:00","18:30",[1,2]]],d1:[["p1",[2,4],"17:00","18:30",[1,2],{4:"0"}],["h1",[5],"16:00","17:30",[1,2,3]]],
    c2:[["p1",[1,3,5],"18:30","20:00",[1,2]]],c1:[["p1",[2,4],"18:30","20:00",[1,2]],["p1",[5],"17:00","18:30",[1,2],{5:"2"}]],
    b2:[["h1",[1],"18:30","20:00",[1,2,3]],["p1",[3],"17:00","18:30",[1,2]],["p1",[4],"17:00","18:30",[3,4]]],a2:[["p1",[1],"20:00","21:30",[1,2]],["p1",[3],"20:00","21:30",[3,4]],["p1",[5],"20:00","21:30",[1,2]]],
    b1:[["p1",[1,3,5],"18:30","20:00",[3,4],{3:"1",5:"3"}]],a1:[["p1",[2,4],"18:30","20:00",[3,4],{2:"1"}],["p1",[5],"17:00","18:30",[3,4],{5:"3"}]],
    x1:[["p1",[2,4],"20:00","21:30",[1,2,3,4],{4:"1"}]],x2:[["p1",[3],"20:00","21:30",[1,2],{3:"2"}]]}};
const STDK={g2:"1",b2:"2",a2:"1",c2:"4",g1:"1",f1:"1",f2:"2",e1:"2",e2:"3",d1:"3",d2:"4",c1:"4",b1:"0",a1:"0",x1:"0",x2:"2"};
const WINTER=/^(11|12|01|02|03)$/.test(TODAY.slice(5,7)),PLAN=WINTER?"winter":"sommer";
/* Auch in den Ferien wird trainiert, frei ist nur an den Feiertagen zum Jahreswechsel */
const FREI=(d)=>/-(12-2[456]|12-31|01-01)$/.test(d);
const einheit=(tid,d)=>FREI(d)?null:WOCHE[PLAN][tid].find((x)=>x[1].includes(dow(d)))||null;
const WERKTAG=(d)=>{while(FREI(d))d=addD(d,1);return d};
const ORT={p1:"Sportanlage Musterstadt",p2:"Sportanlage Musterstadt",p3:"Sportanlage Musterstadt",h1:"Sporthalle Musterstadt",h2:"Doppelhalle Musterstadt",h3:"Turnhalle Grundschule"};

/* Erzeugt wird immer (gleicher Zufall), eingebettete Fenster benutzen danach aber die Daten des Hauptfensters (DB unten) */
const store=new Map();
const put=(p,d)=>store.set(p,JSON.parse(JSON.stringify(d)));

/* ---------- Mannschaften mit erfundenen Daten ---------- */
const SPT=["Passspiel unter Druck","Umschalten nach Ballgewinn","1 gegen 1 offensiv","Torabschluss nach Flanke","Spielaufbau über außen","Ballannahme in Bewegung"];
TEAMS.forEach(([tid,name],ti)=>{
  const [form,nF]=FORM[tid],cnt=nF+ri(4,6)+(nF>9?3:0),dau=DAUER[tid[0]],klein=/^[fg]/.test(tid),doppelt=/^[cd]/.test(tid),pl=[];
  for(let i=0;i<cnt;i++){const k=(ti*3+i*5)%FN.length;pl.push({id:"p"+(i+1),slot:i+1,vorname:FN[k],name:LN[(k*7+i+ti)%LN.length],geburtsdatum:(2027-TEAMS[ti][2].slice(1))+"-"+pad(ri(1,12))+"-"+pad(ri(1,28)),positionen:i===0?["TW"]:shuf(["IV","AV","ZM","OM","ST","FL"]).slice(0,ri(1,2)),torwart:i===0,aktiv:true,nr:i+1})}
  pl.forEach((p)=>put(tid+"__players/"+p.id,p));
  const ids=pl.map((p)=>p.id);
  /* Trainings der letzten zwölf Wochen: hohe Beteiligung, jeder Spieler mit eigener Zuverlässigkeit. t0 bis t4 sind die letzten fünf. */
  const fleiss={};ids.forEach((id,j)=>{fleiss[id]=j%6===5?.7+R()*.08:.85+R()*.12});
  const alt=[];for(let d=addD(TODAY,-84);d<TODAY;d=addD(d,1))if(einheit(tid,d))alt.push(d);
  let da=0,moegl=0;
  /* Spielefest: alle Kinder spielen gleich lang */
  const festZeit=(sp)=>{const L=Object.values(sp).filter((x)=>x.status==="k");L.forEach((x)=>{x.minuten=Math.min(42,Math.round(2*3*42/L.length))});return sp};
  /* ein Spieler der D1 ist seit fünf Trainings verletzt, Ende offen (Karte „Länger weg“) */
  const LV=tid==="d1"&&alt.length>5?ids[12]:"",LVD=LV?alt[alt.length-5]:"";
  alt.forEach((d,i)=>{const sp={},k=i-(alt.length-5),id=k>=0?"t"+k:"ta"+i;ids.forEach((p)=>{const r=R();sp[p]=p===LV&&k>=0?"v":r<fleiss[p]?"x":r<fleiss[p]+(1-fleiss[p])*.55?"e":r<fleiss[p]+(1-fleiss[p])*.7?"u":"v";if(sp[p]!=="v"){moegl++;if(sp[p]==="x")da++}});put(tid+"__trainings/"+id,{id,datum:d,spieler:sp})});
  /* Spiele: jede Woche eins, D- und C-Jugend regelmäßig Samstag und Sonntag, G-Jugend alle zwei Wochen */
  const gl=[],SA=addD(TODAY,(13-dow(TODAY))%7),tage=[];let gmin=0,gzahl=0,TP=addD(TODAY,-15);while(dow(TP)!==6)TP=addD(TP,-1);
  for(let w=-12;w<=10;w++){if(/^g/.test(tid)&&(w+12+ti)%2)continue;const sa=addD(SA,7*w);if(sa===TP)continue;const d=FREI(sa)?addD(sa,1):sa;if(!FREI(d))tage.push([d,/^g/.test(tid)?((w+12+ti)>>1)%2:(w+12+ti)%2]);
    if(doppelt&&d===sa&&(w<0?w%3===0:w>=5&&w%3===2)&&!FREI(addD(sa,1)))tage.push([addD(sa,1),(w+13+ti)%2])}
  tage.forEach(([d,aus],i)=>{const past=d<TODAY,sp={};
    ids.forEach((id)=>{const r=R(),z=Math.round(dau*(.5+R()*.5));if(LV&&id===LV&&d>=LVD)sp[id]={status:"v",minuten:0};else if(past)sp[id]=r<.86?{status:"k",minuten:z}:{status:"t",minuten:0};if(past&&r<.86&&sp[id].status==="k"){gmin+=z;gzahl++}});
    const PK=past&&!klein&&i===tage.filter((x)=>x[0]<TODAY).length-3;   /* ein Pokalspiel, entschieden im Elfmeterschießen */
    let to=past&&!klein?pick([1,1,2,2,3,3,4,5]):null,gg=past&&!klein?pick([[0,0,1,1,2,2,3],[0,1,1,2,2,3,3],[1,1,2,2,3,3,4]][ti%3]):null;if(PK)to=gg=2;else if(past&&!klein)gl.push([d,to,gg]);   /* F- und G-Jugend: Spiele ohne Wertung, keine Ergebnisse */
    put(tid+"__games/g"+(i+1),{id:"g"+(i+1),nr:i+1,datum:d,art:klein?"Spielefest":PK?"Pokal":"Meisterschaft",...(PK?{elf:[4,3]}:{}),dauer:klein?42:dau,form,gewichtet:!klein,spielerzahl:nF,gegner:pick(CL),ha:klein?"":aus?"A":"H",tore:to,gt:gg,wertung:!klein,spieler:klein?festZeit(sp):sp,...(klein?{fest:{f:2,k:3,r:7,m:6,tw:/^g/.test(tid)?"ohne":"wechselt",mz:past,te:1,tz:{},sp:[]}}:{})})});
  /* Kommende Spiele: Treffen 45 Minuten vor dem Anstoß, für die nächsten zwei steht der Kader */
  if(!klein){let nk=0;tage.forEach(([d,aus],i)=>{if(d<TODAY)return;const g=store.get(tid+"__games/g"+(i+1)),[h,m]=anstoss(tid).split(":").map(Number),x=h*60+m-45;
    if(g&&nk++<2)put(tid+"__games/g"+(i+1),{...g,spieler:Object.fromEntries(ids.map((id,k)=>[id,{status:LV&&id===LV&&d>=LVD?"v":k===5+nk?"t":"k",minuten:0}]))});
    put(tid+"__events/eg"+(i+1),{id:"eg"+(i+1),datum:d,typ:"Meisterschaft",gegner:g.gegner,ha:g.ha,spielId:g.id,treffen:String(x/60|0).padStart(2,"0")+":"+String(x%60).padStart(2,"0"),beginn:anstoss(tid),ort:"",eltern:true})})}
  /* Termine für die nächsten elf Wochen, damit die Demo zu jeder Jahreszeit gefüllt ist (Auswertungen zählen trotzdem nur bis heute) */
  {const END=addD(TODAY,77);let n=0;
   for(let d=TODAY;d<=END;d=addD(d,1)){const u=einheit(tid,d);if(!u)continue;
     const da={};if(d===TODAY)ids.forEach((p,i)=>{da[p]=i===7?"e":"x"});if(LV)da[LV]="v";   /* heute schon eingetragen, wer da ist */
     put(tid+"__trainings/tf"+(n++),{id:"tf"+(n-1),datum:d,spieler:da});
     put(tid+"__events/et"+n,{id:"et"+n,datum:d,typ:"Training",trainId:"tf"+(n-1),schwerpunkt:SPT[n%SPT.length],detail:n%2?"Rondo 5 gegen 2, danach Spielform 6 gegen 6":"",ctask:n%3?"":"Torwarttraining",beginn:u[2],ende:u[3],ort:ORT[u[0]],eltern:true})}
   [[19,"Termin","Trainersitzung","20:00",false],[32,"Teamevent","Bowlingabend","18:00",true],[46,"Termin","Mannschaftsfoto","17:00",true],[61,"Termin","Infoabend zur neuen Saison","19:00",true]].map((e)=>[WERKTAG(addD(TODAY,e[0])),...e.slice(1)]).forEach((e,i)=>{if(e[0]>TODAY)put(tid+"__events/ef"+i,{id:"ef"+i,datum:e[0],typ:e[1],titel:e[2],zeit:e[3],ort:e[4]?"Vereinsheim Musterstadt":"",eltern:e[4]})})}
  {const bet=moegl?da/moegl:0,zt=gzahl?gmin/gzahl/dau:0;put(tid+"__vstat/main",{tid,ak:TEAMS[ti][2],n:cnt,tr:alt.length,sp:tage.filter((x)=>x[0]<TODAY).length,bet,betl:bet,zeit:zt,min:Math.round(zt*dau),low:ri(0,2),lt:alt[alt.length-1]||null,ls:gl.length?gl.sort().slice(-1)[0][0]:null,naechste:[],fbet:bet>.9?4:bet>.8?3:2,fzeit:zt>.7?4:zt>.6?3:2,form:gl.slice().sort((x,y)=>y[0].localeCompare(x[0])).slice(0,5).map((g)=>g[1]>g[2]?"S":g[1]<g[2]?"N":"U").join(""),at:new Date().toISOString(),upd:new Date().toISOString()})}
  /* Turnier mit Spielzeiten und Turnierplan (Sonntag in etwa zwei Wochen) */
  {let d=addD(TODAY,12);while(dow(d)!==7)d=addD(d,1);
   put(tid+"__games/gtu",{id:"gtu",nr:60,datum:d,art:"Hallenturnier",dauer:36,form,gewichtet:false,spielerzahl:nF,gegner:"Hallencup Musterstadt",ha:"",tore:null,gt:null,wertung:false,spieler:{},tu:{sp:[{g:CL[0],z:"10:00",t:null,gt:null},{g:CL[1],z:"10:36",t:null,gt:null},{g:CL[2],z:"11:24",t:null,gt:null}],mo:"dabei",min:12,pl:null,ln:"https://example.com/turnierplan"}});
   put(tid+"__events/etu",{id:"etu",datum:d,typ:"Hallenturnier",gegner:"Hallencup Musterstadt",ha:"",spielId:"gtu",treffen:"09:15",beginn:"10:00",ende:"13:00",ort:"Sporthalle Musterstadt",eltern:true})}
  /* gespieltes Turnier: unter Spiele steht die Platzierung */
  {let d=addD(TODAY,-15);while(dow(d)!==6)d=addD(d,-1);
   put(tid+"__games/gtp",{id:"gtp",nr:61,datum:d,art:"Hallenturnier",dauer:36,form,gewichtet:false,spielerzahl:nF,gegner:"Winterturnier Beispieldorf",ha:"",tore:/^[fg]/.test(tid)?null:3,gt:/^[fg]/.test(tid)?null:3,wertung:!/^[fg]/.test(tid),spieler:{},tu:{sp:[{g:CL[3],z:"10:00",t:2,gt:1},{g:CL[4],z:"10:36",t:0,gt:0},{g:CL[5],z:"11:24",t:1,gt:2}],mo:"dabei",min:12,pl:/^[fg]/.test(tid)?null:"3/4"}})}
  put(tid+"__events/e1",{id:"e1",datum:WERKTAG(addD(TODAY,6)),typ:"Termin",titel:"Elternabend",beginn:"19:00",ort:"Vereinsheim Musterstadt",eltern:true});
  put(tid+"__events/e2",{id:"e2",datum:WERKTAG(addD(TODAY,9)),typ:"Termin",titel:"Trainersitzung",zeit:"20:00",eltern:false});
  put(tid+"__events/e3",{id:"e3",datum:WERKTAG(addD(TODAY,3)),typ:"Teamevent",titel:"Kinoabend",treffen:"17:45",beginn:"18:00",ende:"20:30",ort:"Kino Musterstadt",detail:"Eintritt 8 € bitte passend mitbringen.\nAbholung 20:30 Uhr am Kino.",eltern:true});
  /* Dienste: Material wechselt jede Woche (diese Woche Gruppe 1 mit dem Konto-Spieler ids[1]), Leibchen heute und bei jedem ersten Training der Woche, Obst & Gemüse bei jedem Spiel */
  {const n=ids.length,GR=[ids.slice(0,Math.ceil(n/3)),ids.slice(Math.ceil(n/3),Math.ceil(2*n/3)),ids.slice(Math.ceil(2*n/3))];
   for(let w=-6;w<=9;w++){const m=addD(MON,7*w),g=((w%3)+3)%3;put(tid+"__dienste/d1"+(w?"w"+(w+6):""),{id:"d1"+(w?"w"+(w+6):""),art:"Materialdienst",datum:m,bis:addD(m,6),label:"Gruppe "+(g+1),spieler:GR[g]});
     let t=m;while(t<=addD(m,6)&&!einheit(tid,t))t=addD(t,1);if(w&&t<=addD(m,6))put(tid+"__dienste/dl"+(w+6),{id:"dl"+(w+6),art:"Leibchen",datum:t,bis:null,label:"",spielText:"",spieler:[ids[(w+9)%n]]})}
   put(tid+"__dienste/d4",{id:"d4",art:"Leibchen",datum:TODAY,bis:null,label:"",spielText:"",spieler:[ids[3]]});
   let k=0;tage.filter((x)=>x[0]>=addD(TODAY,-42)).map((x)=>x[0]).sort().forEach((d)=>{const o=d>=TODAY?k++:-1;put(tid+"__dienste/do"+d.replace(/-/g,""),{id:"do"+d.replace(/-/g,""),art:"Obst & Gemüse",datum:d,bis:null,label:"",spielText:"",spieler:[ids[o===0?0:o===1?1:(+d.slice(8)+3)%n]]})})}
  put(tid+"__todos/t1",{id:"t1",typ:"todo",text:"Bälle aufpumpen",datum:addD(TODAY,3),wer:trainer(tid),done:false});
  put(tid+"__todos/t2",{id:"t2",typ:"todo",text:"Trikots abholen",datum:null,wer:null,done:true});
  put(tid+"__notes/n1",{id:"n1",pid:ids[1],datum:addD(TODAY,-10),art:"beobachtung",kategorie:"Allgemein",text:"Sehr aufmerksam, setzt Hinweise sofort um.",sichtbar:false});
  /* Kaderplanung für die kommende Saison + Scouting-Datenbank (erfundene Personen) */
  {const n0=+TEAMS[ti][2].slice(1),n=Math.min(19,n0+1),sa="2027/28",plid="kp"+tid,pt=n%2===0?n+1:n-1,auto=Array.from(new Set([n-1,n,pt])).filter((x)=>x>=6&&x<=19);
   const TWn=n<=10?0:2,POS=n<=11?[...(TWn?[["Torwart",TWn,1]]:[]),["Abwehr",4,0],["Mittelfeld",5,0],["Angriff",3,0]]:[["Torwart",2,1],["Innenverteidiger",n<=13?3:4,0],["Außenverteidiger",n<=13?2:4,0],["Zentrales MF",n<=13?4:5,0],["Außenmittelfeld",0,0],["Flügel",3,0],["Stürmer",2,0]];
   const lk=(id,name,c,z)=>({id,name,c,z:z||0});
   const plan={id:plid,name:kz(n)+" "+sa,stufe:"U"+n,saison:sa,ziel:{f:n<=11?12:n<=13?14:18,t:TWn},min:{f:n<=11?11:n<=13?13:17,t:TWn?1:0},max:{f:n<=11?14:n<=13?16:20,t:TWn},frist:"2028-04-30",fristName:"Go/No-Go-Entscheidung",
    pos:POS.map((x,i)=>({id:"x"+i,name:x[0],soll:x[1],tw:!!x[2]})),
    status:[lk("go","Fest eingeplant (Go)","g",1),lk("gof","Wackelkandidat (Go mit Frist)","y",1),lk("ngf","Entwicklungsfall (No-Go mit Frist)","o",1),lk("ng","Keine Perspektive (No-Go)","r",0)],
    rollen:[{id:"an",name:"Ankerspieler",c:"g"},{id:"st",name:"Startelf",c:"b"},{id:"sr",name:"Startelf bis Rotation",c:"ac"},{id:"rp",name:"Rotation, großes Entwicklungspotenzial",c:"p"},{id:"ro",name:"Rotation",c:"be"}],
    phasen:[lk("be","Im Blick","b"),lk("ka","Kontakt & Gespräch","ac"),lk("pe","Probetraining eingeladen","y"),lk("pa","Probetraining","o"),lk("en","Entscheidungsfindung","y"),lk("zu","Zusage","g",1),{id:"ab",name:"Absage",c:"r",z:0,aus:1}],
    prios:[{id:"a",name:"A – Wunschspieler",c:"n1"},{id:"b",name:"B – hoch",c:"n2"},{id:"c",name:"C – mittel",c:"n3"},{id:"d",name:"D – niedrig",c:"n4"}],
    wk:[{id:"zu",name:"Zugesagt",c:"g",p:100,z:1},{id:"sw",name:"Sehr wahrscheinlich",c:"g",p:80},{id:"wa",name:"Wahrscheinlich",c:"y",p:60},{id:"un",name:"Unsicher",c:"o",p:40},{id:"en",name:"Eher nicht",c:"r",p:20},{id:"ab",name:"Abgang / Absage",c:"gr",p:0,a:1}],
    krit:[{id:"te",name:"Technik"},{id:"ta",name:"Taktik"},{id:"at",name:"Athletik"},{id:"pe",name:"Persönlichkeit"}]};
   put(tid+"__kplan/"+plid,plan);
   const posNames=POS.map((x)=>x[0]),mk=(id,o)=>put(tid+"__kperson/"+id,(x=>({...x,pl:Object.keys(x.plans||{}).sort()}))(Object.assign({id,typ:"extern",vorname:"",name:"",geb:"",verein:"",mannschaft:"",nr:"",fuss:"",groesse:"",telM:"",telV:"",mail:"",adresse:"",pos:{},kr:{},manuell:null,staerken:"",schwaechen:"",notiz:"",beob:[],kontakt:[],probe:[],plans:{}},o)));
   /* eigene Spieler: bleiben sie? */
   pl.forEach((pp,i)=>{const r=R(),wk=r<.4?"zu":r<.75?"sw":r<.92?"wa":"un";mk("kq_e"+pp.id,{typ:"eigen",sid:pp.id,sp:{name:pp.name,vorname:pp.vorname,geburtsdatum:pp.geburtsdatum,positionen:pp.positionen},pos:{[pp.torwart&&TWn?posNames[0]:posNames[(TWn?1:0)+i%(posNames.length-(TWn?1:0))]]:2},plans:{[plid]:{status:r<.8?"go":r<.92?"gof":"ngf",rolle:pick(["an","st","sr","rp","ro"]),wk,phase:"",prio:"",kontakt:false,wunsch:"",next:{}}}})});
   /* gescoutete Spieler: Jahrgänge nach Regel sichtbar, zwei bewusst außerhalb */
   const TRD=[...store.entries()].filter(([k,x])=>k.indexOf(tid+"__events/")===0&&x.typ==="Training"&&x.datum>=TODAY).map(([,x])=>x.datum).sort(),TRN=(t)=>TRD.find((d)=>d>=addD(TODAY,t))||addD(TODAY,t);   /* Probetraining nur an echten Trainingstagen */
   const ages=auto.concat([n+3<=19?n+3:n-3,n-3>=6?n-3:n+4]);
   ages.forEach((a,i)=>{for(let k=0;k<(i<auto.length?5:2);k++){const id="kq_x"+i+"_"+k,vor=pick(FN),nach=pick(LN),r=R(),ph=pick(["be","ka","ka","pe","pa","pa","en","en","zu","zu","zu","ab"]),st=["be","ka","pe","pa","en","zu"].indexOf(ph),NX=[["be","Noch einmal beim Spiel ansehen"],["ka","Eltern anrufen"],["pe","Termin fürs Probetraining bestätigen"],["pa","Eindruck mit dem Trainerteam besprechen"],["en","Rückmeldung der Familie abwarten"]].find((x)=>x[0]===ph),by=2028-a,inP=i<auto.length&&k<4;
      mk(id,{vorname:vor,name:nach,geb:by+"-"+pad(ri(1,12))+"-"+pad(ri(1,28)),verein:pick(CL),mannschaft:kz(a-1),nr:String(ri(2,18)),fuss:pick(["rechts","links","beidfüßig"]),groesse:String(ri(140,175)),
        pos:{[pick(posNames)]:2},kr:{te:ri(5,9),ta:ri(4,9),at:ri(4,9),pe:ri(5,9)},staerken:"Schnell, gutes Auge.",schwaechen:"Zweikampfverhalten.",notiz:"Erfundene Demo-Person.",
        beob:[[ri(5,20),"Schnell im Umschalten, sucht mutig das Eins-gegen-Eins."],[ri(28,60),"Gute Ballkontrolle, stellt den Körper früh richtig."]].slice(0,k%2?1:2).map((b,q)=>({id:"b"+q+id,datum:addD(TODAY,-b[0]),anlass:"Spielbeobachtung",bew:ri(6,9),notiz:b[1]})),
        kontakt:inP&&(st>=1||st<0)?[{id:"c"+id,datum:addD(TODAY,-ri(3,25)),kanal:"Telefon",mit:"Eltern",text:"Freundliches Gespräch, Interesse ist da."}]:[],
        probe:inP&&st>=2?[{id:"t"+id,datum:st===2?TRN(ri(3,12)):addD(TODAY,-ri(2,18)),rueck:st>2?"da":"",notiz:st>2?"Hat gut in die Gruppe gepasst.":""}]:[],
        plans:inP?{[plid]:{phase:ph,prio:pick(["a","b","c"]),rolle:"",kontakt:st!==0,wk:{zu:"zu",en:"sw",pa:"wa",ab:"ab"}[ph]||"un",wunsch:"",next:NX?{text:NX[1],datum:addD(TODAY,ri(-1,14)),wer:pick(["Max Mustermann","Erika Beispiel"])}:{}}}:{}})}});
   /* Probetraining: ein Gast beim nächsten Training, vom Jugendleiter eingeladen (steht beim Trainer unter „Von der App“) */
   {const g=[...store.entries()].find(([k,x])=>k.indexOf(tid+"__kperson/kq_x")===0&&x.plans[plid]&&/^(pe|ka|be)$/.test(x.plans[plid].phase)&&!x.pos.Torwart);if(g&&TRD[0]){g[1].plans[plid].phase="pe";g[1].probe=[{id:"tgast",datum:TRD[0],rueck:"zu",notiz:"",von:"demo"}];put(g[0],g[1])}}
   /* Kader glaubwürdig halten: zugesagt und wahrscheinlich zusammen knapp am Ziel, meist fehlen noch ein bis drei Spieler */
   {const P=[...store.entries()].filter(([k,x])=>k.indexOf(tid+"__kperson/")===0&&x.plans[plid]),zaehlt=(x)=>/^(zu|sw|wa)$/.test(x.plans[plid].wk),tor=(x)=>!!x.pos.Torwart;
    [[(x)=>!tor(x),plan.ziel.f+[-2,1,-1,0,-3,-1][ti%6]],[tor,TWn]].forEach(([f,max])=>{let zu=P.filter(([,x])=>f(x)&&zaehlt(x)).length-max;
     for(const eigen of[false,true])for(const wk of["wa","sw","zu"])for(const [k,x] of P){if(zu<=0)break;const m=x.plans[plid];if(!f(x)||m.wk!==wk||(x.typ==="eigen")!==eigen)continue;
      if(eigen){m.wk=zu%2?"en":"un";m.status="ngf"}else{m.wk="un";m.phase="ka";m.next={text:"Eltern anrufen",datum:addD(TODAY,ri(1,14)),wer:"Erika Beispiel"};x.probe=[]}put(k,x);zu--}})}
   put(tid+"__kobs/ko1",{id:"ko1",verein:CL[ti%CL.length],mannschaft:kz(n-1),datum:WERKTAG(addD(TODAY,ri(2,9))),zeit:"11:00",entf:ri(5,40)+" km",status:"geplant",blick:"Beispiel: Rechtsverteidiger beobachten",notiz:"",personIds:[]});
   put(tid+"__kobs/ko3",{id:"ko3",verein:CL[(ti+7)%CL.length],mannschaft:kz(n-1),datum:WERKTAG(addD(TODAY,ri(10,20))),zeit:"12:30",entf:ri(5,40)+" km",status:"geplant",blick:"Zwei Mittelfeldspieler ansehen",notiz:"",personIds:[]});
   put(tid+"__kobs/ko2",{id:"ko2",verein:CL[(ti+4)%CL.length],mannschaft:kz(n),datum:addD(TODAY,-ri(6,20)),zeit:"10:00",entf:ri(5,40)+" km",status:"erledigt",blick:"",notiz:"Erledigt (erfunden)",personIds:[]})}
  put(tid+"__config/main",{...(LV?{ausfaelle:{[LV]:{g:"v",von:LVD,bis:"9999-12-31"}}}:{}),saison:"2026/27",mannschaft:name,kontakte:[{titel:"Trainerteam",zeilen:trainer(tid)+" · 0123 456789"}],zaehlendeAbwesenheiten:{e:true,u:true,v:false,t:false},spielformen:[{id:form,name:nF+" gegen "+nF,spieler:nF}],staff:[{id:"s1",name:trainer(tid),rolle:"Trainer",owner:true}],trainerToDos:[{name:trainer(tid),text:"Aufwärmen und Hauptteil"},{name:"Erika Beispiel",text:"Torwarttraining, Abschlussspiel"}]});
});

/* ---------- FUSSBALL.DE (erfundene Daten: Spielplan, Tabelle, Abweichungen zum Ausprobieren) ---------- */
{
  /* D1 braucht immer mindestens 4 kommende Spiele (das vierte zeigt „Dieser Tag ist schon belegt“) – an manchen Tagen ergab der Kalender nur 3 */
  {const fu=[...store.entries()].filter(([k,g])=>k.indexOf("d1__games/")===0&&g.datum>=TODAY).map(([,g])=>g.datum).sort();
   for(let i=fu.length,d=fu.length?fu[fu.length-1]:TODAY;i<4;i++){d=addD(d,14);put("d1__games/gx"+i,{id:"gx"+i,nr:30+i,datum:d,art:"Meisterschaft",dauer:60,form:FORM.d1[0],gewichtet:true,spielerzahl:FORM.d1[1],gegner:CL[8],ha:"H",tore:null,gt:null,wertung:true,spieler:{}})}}
  const NAMES=["SV Musterstadt","FC Beispieldorf","TuS Platzhausen","SC Testfeld","Spvgg Demotal","BV Probeheim","VfL Zufallsburg","SG Loremberg"];
  const fdid=(t)=>"DEMO"+t.toUpperCase()+"00000000000000000000";
  const gamesOf=(tid)=>[...store.entries()].filter(([k])=>k.indexOf(tid+"__games/")===0).map(([,v])=>v).sort((a,b)=>a.datum.localeCompare(b.datum));
  TEAMS.forEach(([tid])=>gamesOf(tid).forEach((g,i)=>{g.nr=i+1;put(tid+"__games/"+g.id,g)}));   /* Spielnummern fortlaufend nach Datum */
  const idx={v:1,stand:new Date(Date.now()-2*36e5).toISOString(),aktiv:true,teams:{}};
  [["a1",true,2],["a2",true,4],["b1",true,1],["b2",true,3],["c1",true,2],["c2",true,3],["d1",true,3],["d2",true,5],["e1",true,4],["e2",true,4],["f1",false,0],["f2",false,0],["g1",false,0],["g2",false,0]].forEach(([tid,liga,platz])=>{   /* Tabellen für alle Mannschaften bis einschließlich E2 */
    const AK={a:["Bezirksliga A-Junioren","A-Junioren"],b:["Kreisliga A B-Junioren","B-Junioren"],c:["Kreisliga B C-Junioren","C-Junioren"],d:["Kreisliga B D-Junioren","D-Junioren"],e:["Kreisliga C E-Junioren","E-Junioren"],f:["Spielfest","F-Junioren"],g:["Spielfest","G-Junioren"]}[tid[0]];
    const cfg=store.get(tid+"__config/main");
    cfg.fd={team:"https://www.fussball.de/mannschaft/demo/-/saison/2627/team-id/"+fdid(tid)+"#!/",liga:liga?"https://www.fussball.de/spieltagsuebersicht/demo/-/staffel/DEMOSTAFFEL#!/":""};put(tid+"__config/main",cfg);
    const own="TuS Musterstadt "+tid.toUpperCase(),gs=gamesOf(tid),sp=[],fut=gs.filter((g)=>g.datum>=TODAY);
    gs.forEach((g,i)=>{
      const past=g.datum<TODAY,h=g.ha==="H",f={id:"DG"+tid+i,d:g.datum,z:anstoss(tid),wett:g.art==="Pokal"?"Kreispokal":liga?AK[0]:"Spielfest",alt:AK[1],heim:h?own:g.gegner,gast:h?g.gegner:own,st:"",ht:null,gt:null,ort:"Sportanlage Musterstadt, Beispielweg 1, 12345 Musterstadt",ortUrl:"",h};
      if(past){f.ht=h?g.tore:g.gt;f.gt=h?g.gt:g.tore;g.fd=f.id}
      else{const k=fut.indexOf(g);
        if(k===0)g.fd=f.id;                 /* verknüpft, der Ort wird still ergänzt */
        else if(k===1){/* unverknüpft, gleicher Tag und Gegner: wird still verbunden */}
        else if(k===2&&tid==="d1"){g.fd=f.id;f.d=addD(g.datum,1);f.z="11:00"}   /* verlegt: App fragt */
        else if(k===3&&tid==="d1"){const o=NAMES.find((n)=>n!==g.gegner&&n!==NAMES[0]&&n!==own);f.heim=h?own:o;f.gast=h?o:own}  /* gleicher Tag, anderer Gegner: App fragt */}
      put(tid+"__games/"+g.id,g);sp.push(f)});
    if(tid==="d1"){const last=fut[fut.length-1],d=addD(last?last.datum:TODAY,14);sp.push({id:"DG"+tid+"neu",d,z:"10:30",wett:"Kreisliga B D-Junioren",alt:"D-Junioren",heim:NAMES[3],gast:own,st:"",ht:null,gt:null,ort:"Sportplatz Testfeld, Probeweg 2",ortUrl:"",h:false});
      sp.push({id:"DG"+tid+"fr",d:addD(d,7),z:"11:00",wett:"Freundschaftsspiele",alt:"D-Junioren",heim:own,gast:NAMES[6],st:"",ht:null,gt:null,ort:"",ortUrl:"",h:true})}
    sp.sort((a,b)=>(a.d+a.z).localeCompare(b.d+b.z));
    const opps=NAMES.filter((n)=>n!==NAMES[0]).slice(0,7),tab=[own].concat(opps).map((t,i)=>({team:t,sp:6,s:0,u:0,n:0,tore:"",diff:0,pkt:0,auf:false,ab:false}));
    const order=tab.slice(1);order.splice(platz-1,0,tab[0]);
    const T=liga?order.map((r,i)=>{const N=9,w=Math.max(0,N-3-i),u=i%3===0?1:0,l=N-w-u;return{p:i+1,team:r.team,sp:N,s:w,u,n:Math.max(0,l),tore:(w*2+u+3)+":"+(l*2+u+2),diff:(w*2+u+3)-(l*2+u+2),pkt:w*3+u,auf:i===0,ab:i===order.length-1}}):[];
    put("fussball/"+fdid(tid),{v:1,id:fdid(tid),tids:[tid],abgeholt:idx.stand,geaendert:idx.stand,fehler:null,eigen:own,spiele:sp,tabelle:T,tabelleStand:idx.stand,hash:"demo"+tid});
    idx.teams[fdid(tid)]={tids:[tid],ok:true,fehler:null,abgeholt:idx.stand,geaendert:idx.stand,nSpiele:sp.length,nTabelle:T.length,eigen:own}});
  /* Vereinsspielplan: alle Heimspiele der nächsten 14 Tage (Jugend aus den Demo-Spielen, dazu Senioren und Alte Herren) */
  {const bis=addD(TODAY,14),vs=[];
    TEAMS.forEach(([tid,name])=>gamesOf(tid).filter((g)=>g.ha==="H"&&g.datum>=TODAY&&g.datum<=bis).forEach((g)=>vs.push({id:"DV"+g.id,d:g.datum,z:anstoss(tid),heim:"TuS Musterstadt "+tid.toUpperCase(),gast:g.gegner||NAMES[1],mannschaft:name,wett:"Kreisliga",ort:"Sportanlage Musterstadt, Beispielweg 1, 12345 Musterstadt"})));
    [[2,"15:00","TuS Musterstadt","SC Testfeld","Herren","Kreisliga A"],[2,"12:45","TuS Musterstadt II","BV Probeheim 2","Herren","Kreisliga C"],[6,"19:00","TuS Musterstadt","SG Loremberg","Alte Herren","Freundschaftsspiele"],[9,"15:00","TuS Musterstadt","VfL Zufallsburg","Herren","Kreisliga A"]]
      .forEach(([n,z,heim,gast,mannschaft,wett],i)=>vs.push({id:"DVS"+i,d:addD(TODAY,n),z,heim,gast,mannschaft,wett,ort:"Sportanlage Musterstadt, Beispielweg 1, 12345 Musterstadt"}));
    vs.sort((x,y)=>(x.d+x.z).localeCompare(y.d+y.z));
    put("fussball/verein",{v:1,vereinId:"DEMOVEREIN0000000000000000000000",abgeholt:idx.stand,geaendert:idx.stand,fehler:null,eigen:"TuS Musterstadt",spiele:vs,hash:"demoverein"});
    idx.verein={ok:true,fehler:null,abgeholt:idx.stand,nSpiele:vs.length}}
  put("fussball/_index",idx);
  /* Nutzungsstufen (Demo): D1 voll wie bisher, D2 und E1 Standard, E2 Basis */
  [["d2","standard"],["e1","standard"],["e2","basis"],["f1","standard"],["f2","standard"],["g1","standard"],["g2","standard"]].forEach(([tid,st])=>{const c=store.get(tid+"__config/main");if(c){c.stufe=st;put(tid+"__config/main",c)}const v=store.get(tid+"__vstat/main");if(v){v.st=st;put(tid+"__vstat/main",v)}});

  /* Kennzahlen: nächste Spiele (mit Ort) für Übersicht und Wochenende */
  TEAMS.forEach(([tid])=>{const vs=store.get(tid+"__vstat/main");if(!vs)return;
    vs.naechste=gamesOf(tid).filter((g)=>g.datum>=TODAY).slice(0,8).map((g)=>({d:g.datum,z:anstoss(tid),g:g.gegner,h:g.ha,o:"Sportanlage Musterstadt",a:g.art}));if(tid==="a1"||tid==="d1"){const g0=vs.naechste.find((g)=>g.h==="H");if(g0)g0.p=tid==="a1"?"Kunstrasen":"Naturrasen"}put(tid+"__vstat/main",vs)});
}


/* ---------- Verein, Rollen, Personen ---------- */
put("verein/main",{name:"TuS Musterstadt (Demo)",ort:"Musterstadt",heim:"Sportplatz Musterstadt",saison:"2026/27",teams:TEAMS.map(([id,name,ak])=>({id,name,ak,aktiv:true})),arten:ARTEN,bereiche:[{id:"mini",name:"G2 bis F1",teams:["g2","g1","f1","f2"]},{id:"mitte",name:"E2 bis D1",teams:["e1","e2","d1","d2"]},{id:"gross",name:"C2 bis A1",teams:["c1","c2","b1","b2","a1","a2"]}],settings:{ausgrauenTage:42,erinnerungTage:21,loeschMonate:24},kontakteVerein:[],fussball:{vereinLink:"https://www.fussball.de/verein/demo/-/id/DEMOVEREIN0000000000000000000000#!/"}});
const memDoc=(email,name,art,teams)=>{const a=ARTEN.find((x)=>x.id===art),all=TEAMS.map((t)=>t[0]),tl=teams==="*"?all:teams,tr={};tl.forEach((t)=>{tr[t]=a.rechte.slice()});return{email,name,rolle:"team",zu:[{art,teams:teams==="*"?[]:tl,...(teams==="*"?{alle:true}:{})}],tr,g:a.gl.slice(),kader:{}}};
if(KONTO){/* Spieler und Eltern sind keine Mitglieder des Vereins: sie kommen über ihr Konto (siehe „Konten“ unten) */}
else if(P.rolle==="admin"||P.rolle==="jugendleiter"||P.rolle==="platzwart")put("mitglieder/"+EMAIL,{email:EMAIL,name:"Demo-Person",rolle:P.rolle,zu:[],tr:{},g:P.rolle==="platzwart"?[]:["plan","kurz"],kader:{}});
else if(P.kplan)put("mitglieder/"+EMAIL,{email:EMAIL,name:"Demo-Person",rolle:"team",zu:[],tr:{},g:[],kader:{},kf:{[P.kplan]:{stufe:"bearbeiten",ein:true,bis:0,plan:"kp"+P.kplan}}});   /* Einzelfreigabe nur für die Planung der D1 */
else put("mitglieder/"+EMAIL,memDoc(EMAIL,"Demo-Person",P.art,P.teams));
[["erika.beispiel@beispiel.test","Erika Beispiel","trainer",["d2"]],["jonas.probe@beispiel.test","Jonas Probe","cotrainer",["d1"]],["lena.muster@beispiel.test","Lena Muster","sportleiter",["e1","e2"]]].forEach(([e,n,a,t])=>put("mitglieder/"+e,memDoc(e,n,a,t)));
/* Jede Mannschaft hat Trainer, die größeren auch Co-Trainer */
[["Max Mustermann","trainer",["d1"]],["Karl Entwurf","trainer",["a1"]],["Rosa Vorlage","cotrainer",["a1"]],["Peter Exempel","trainer",["b1"]],["Dirk Attrappe","cotrainer",["b1"]],["Holger Modell","trainer",["c1"]],["Nina Schema","trainer",["c2"]],["Uwe Nachbau","cotrainer",["c1","c2"]],["Sven Beleg","trainer",["e1"]],["Mia Kopie","trainer",["e2"]],["Tom Sample","trainer",["f1"]],["Anna Test","trainer",["f2"]],["Jule Platzhalter","trainer",["g1"]],["Bernd Probst","trainer",["g1"]],["Ralf Skizze","trainer",["a2"]],["Eva Entwurf","trainer",["b2"]],["Olaf Muster","torwart","*"]].forEach(([n,a,t])=>{const e=n.toLowerCase().replace(" ",".")+"@beispiel.test";put("mitglieder/"+e,memDoc(e,n,a,t))});
put("anfragen/kai.beispieler@beispiel.test",{name:"Kai Beispieler",rollen:["trainer"],teams:["f1"],sonst:"",at:new Date(Date.now()-5*36e5).toISOString(),status:"offen"});
/* Saisonwechsel: drei Mannschaften haben ihre Spieler schon vorbereitet */
["a1","d1","e1"].forEach((tid,i)=>{const c=store.get(tid+"__config/main"),ids=[...store.entries()].filter(([k])=>k.indexOf(tid+"__players/")===0).map(([,x])=>x.id),n=[5,2,1][i];c.swPrep={keep:ids.slice(0,-n),gehen:ids.slice(-n),neu:[]};put(tid+"__config/main",c)});
put("mitglieder/ina.demo@beispiel.test",{email:"ina.demo@beispiel.test",name:"Ina Demo",rolle:"jugendleiter",zu:[],tr:{},g:["plan","kurz"],kader:{}});

/* ---------- Platzplan (Standardwoche) ---------- */
const PL=[{id:"p1",name:"Kunstrasen",typ:"platz",viertel:true},{id:"p2",name:"Naturrasen",typ:"platz",viertel:true},{id:"p3",name:"Hauptplatz",typ:"platz",viertel:true},{id:"h1",name:"Sporthalle",typ:"halle",felder:3},{id:"h2",name:"Doppelhalle",typ:"halle",felder:2},{id:"h3",name:"Turnhalle",typ:"halle",felder:1}];
const slots=[];let sn=0;
const KTAG={};
["sommer","winter"].forEach((pid)=>Object.keys(WOCHE[pid]).forEach((tid)=>WOCHE[pid][tid].forEach(([platz,tage,von,bis,teil,kt])=>tage.forEach((tag)=>{const k=platz[0]==="h"?null:(kt||{})[tag]||STDK[tid];
  if(k&&pid===PLAN&&k!==STDK[tid])(KTAG[tid]=KTAG[tid]||{})[tag]=k;
  slots.push({id:"s"+(++sn),tid,art:"Training",platz,tag,von,bis,teil:teil.slice(),pid,...(k?{kab:k}:{}),...(pid==="sommer"&&platz==="p2"&&tag===1?{teilen:true}:{})})}))));   /* B1 und D2 teilen sich im Sommer montags kurz die Hälfte 2 */
/* Heimspiele der nächsten 14 Tage haben schon einen Platz, nur je eins der A1 und D1 ist noch offen */
{const zz=(t)=>+t.slice(0,2)*60+ +t.slice(3),hm=(m)=>pad(Math.floor(m/60))+":"+pad(m%60),bis=addD(TODAY,14),offen={a1:1,d1:1};
  const hs=[...store.entries()].filter(([k,g])=>k.indexOf("__games/")>0&&g.ha==="H"&&g.datum>=TODAY&&g.datum<=bis).map(([k,g])=>({tid:k.split("__")[0],g})).sort((x,y)=>(x.g.datum+anstoss(x.tid)).localeCompare(y.g.datum+anstoss(y.tid)));
  hs.forEach(({tid,g})=>{if(offen[tid]){offen[tid]=0;return}
    const a=zz(anstoss(tid)),b=a+DAUER[tid[0]]+15,TL=/^[fg]/.test(tid)?[[1],[2],[3],[4]]:/^[de]/.test(tid)?[[1,2],[3,4]]:[[1,2,3,4]];
    for(const p of["p1","p2","p3"])for(const teil of TL)if(!slots.some((x)=>x.datum===g.datum&&x.platz===p&&zz(x.von)<b&&zz(x.bis)>a&&x.teil.some((q)=>teil.includes(q)))){slots.push({id:"s"+(++sn),tid,art:"Spiel",platz:p,von:hm(a),bis:hm(b),datum:g.datum,txt:"gegen "+g.gegner,teil});return}})}
/* Beispiel: Kabine 3 donnerstags gesperrt (Lauftreff) – die D1 teilt sich dann Kabine 0 mit der A1; weitere Mannschaften außerhalb der App */
put("plaene/platz",{plaetze:PL,kabinen:["0","1","2","3","4"],extern:[{id:"x1",name:"Erste",eigene:true,fd:"Herren · TuS Musterstadt"},{id:"x2",name:"AH",fd:"Alte Herren · TuS Musterstadt"}],kabSperren:[{id:"ks1",kabine:"3",tag:4,grund:"Lauftreff"}],stdKabine:STDK,stdKabineTag:KTAG,slots,plans:[{id:"sommer",name:"Sommerplan"},{id:"winter",name:"Winterplan"}],aktiv:PLAN,aus:[]});
/* Platz frei / übernommen: E1 sagt das nächste Training auf dem Kunstrasen ab, D1 übernimmt ein Viertel zusätzlich, ein Viertel bleibt frei */
{const e1=slots.find((x)=>x.tid==="e1"&&x.platz==="p1"&&x.pid===PLAN);
  if(e1){let d=TODAY;for(let i=0;i<8&&dow(d)!==e1.tag;i++)d=addD(d,1);while(FREI(d))d=addD(d,7);if(d===TODAY&&e1.bis<new Date().toTimeString().slice(0,5))d=addD(d,7);
    const up=new Date().toISOString();
    put("pfrei/f~"+e1.id+"~"+d,{slot:e1.id,datum:d,tid:"e1",platz:"p1",teil:e1.teil.slice(),von:e1.von,bis:e1.bis,up,by:"Lena Muster"});
    put("pnahme/"+d+"~"+e1.id+"~"+e1.teil[0],{datum:d,tid:"d1",platz:"p1",v:e1.teil[0],von:e1.von,bis:e1.bis,art:"Zusätzlich",qs:e1.id,up,by:"Jonas Probe"})}}
/* Wer hat was geändert */
[["anna.test@beispiel.test","Training abgesagt: Hauptplatz",.6,"f2"],[EMAIL,"Einladungslink erstellt",3.2,""],["holger.modell@beispiel.test","Trainingszeit geändert",20,"c1"],["ina.demo@beispiel.test","Nachricht an alle Mannschaften geschickt",27,""],[EMAIL,"Rolle geändert: Scout",91,""],["ina.demo@beispiel.test","Kabinen für Samstag verteilt",94,""]]
  .forEach(([von,was,h,tid],i)=>put("protokoll/demop"+i,{at:new Date(Date.now()-h*36e5).toISOString(),von,was,tid}));
/* To-Dos und ein Anliegen */
put("todos/demo1",{text:"Trikotsatz für die Saison bestellen",von:EMAIL,vname:"Demo-Person",fuer:EMAIL,fname:"",bis:addD(TODAY,5),done:false,at:new Date().toISOString()});
put("todos/demo3",{text:"Rückmeldung an den Platzwart",von:EMAIL,vname:"Demo-Person",fuer:"",fname:"",bis:TODAY,done:false,at:new Date().toISOString()});
/* Nachricht der Leitung an alle Mannschaften, mit einer Antwort aus der D2 */
TEAMS.forEach(([id],i)=>{const at=addD(TODAY,-1)+"T18:30:00.000Z";put(id+"__vhinweise/demoh1",{text:"Bitte bis Sonntag die **Spielzeiten** vom Wochenende eintragen.\n• Tore und Torschützen\n• Minuten je Spieler",von:"Jugendleitung (Demo)",vonm:"leitung.demo@beispiel.test",at,erledigt:i%3===1&&id!=="d1",ack:true,art:"hinweis",gid:"demog1",bis:addD(TODAY,5),...(id==="d2"?{antw:[{von:"erika.beispiel@beispiel.test",vn:"Erika Beispiel",at:addD(TODAY,-1)+"T19:10:00.000Z",t:"Machen wir. Zwei Spieler fehlen mir noch."}]}:{})})});
put("todos/demo2",{text:"Hallenzeiten abstimmen",von:EMAIL,vname:"Demo-Person",fuer:EMAIL,fname:"",bis:"",done:false,at:new Date().toISOString()});
put("anliegen/demoa1",{id:"demoa1",von:"erika.beispiel@beispiel.test",vname:"Erika Beispiel",r_jl:true,r_ad:true,r_sl:false,art:"platz",betreff:"Naturrasen am Freitag",text:"Dürfen wir am Freitag zusätzlich den Naturrasen nutzen?",at:new Date().toISOString(),st:"offen",msgs:[]});
/* Zwei Spiele an Wochentagen (heute bzw. morgen), damit der Hinweis in der Demo zu sehen ist */
let hd=TODAY;if(dow(hd)>5)hd=addD(hd,8-dow(hd));
put("kabinen/"+hd,{datum:hd,eintraege:[{id:"k1",kabine:"1",art:"Heim",tid:"d1",von:"18:00",bis:"20:15",txt:"gegen "+CL[0]},{id:"k2",kabine:"2",art:"Gast",fremd:CL[0],von:"18:00",bis:"20:15",txt:"bei D1"}]});

/* ---------- Weitere Beispiele für alle Mannschaften mit Stufe Voll oder Standard (Basis bleibt schlank, die G2 hat noch keinen Trainer) ----------
   Spielerlinks, Hinweise und Aufgaben, Notizen und Ziele, Eingang, Videos, Konten, Abmeldungen, Training bewerten.
   Eigener Zufall, damit die Beispiele oben gleich bleiben. Was die App selbst verschlüsselt (Clip-Kommentare, Antworten auf Aufgaben,
   Abhaken, Eigentraining-Datei), entsteht beim Start (siehe „Beispiele beim Start“ unten). */
let sd2=20261028;const R2=()=>{sd2|=0;sd2=sd2+0x6D2B79F5|0;let t=Math.imul(sd2^sd2>>>15,1|sd2);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const key16=()=>{let s="";for(let i=0;i<16;i++)s+=String.fromCharCode(Math.floor(R2()*256));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const hexN=(n)=>{let s="";for(let i=0;i<n;i++)s+=Math.floor(R2()*16).toString(16);return s};
const plOf=(tid)=>[...store.entries()].filter(([k])=>k.indexOf(tid+"__players/")===0).map(([,v])=>v).sort((a,b)=>a.slot-b.slot);
const ago=(h)=>new Date(Date.now()-h*36e5).toISOString();
const mkey=(e)=>String(e).toLowerCase().replace(/[.]/g,"_").replace(/@/g,"_at_");
const SEED={},BWTG=["Einsatz","Technik","Zweikampf","Spielintelligenz","Verhalten"];   /* Rohstoff für „Beispiele beim Start“ */
["d1","d2",...TEAMS.map((t)=>t[0]).reverse().filter((t)=>!/^(d1|d2|e2|g2)$/.test(t))].forEach((tid)=>{
  const pl=plOf(tid),ids=pl.map((p)=>p.id),cfg=store.get(tid+"__config/main"),voll=(cfg.stufe||"voll")==="voll",klein=/^[fg]/.test(tid),TN=trainer(tid),KX=tid==="d1"?"":tid,S=SEED[tid]={links:{},hn:[],kom:[],abh:[],antw:[]},nm=(i)=>pl[i].vorname;
  /* Spielerlinks (alle aktiv), Teamlink und Demo Spielerlink */
  pl.forEach((p)=>{const k=key16();S.links[p.id]=k;put(tid+"__links/"+p.id,{id:p.id,key:k,aktiv:true})});
  put(tid+"__links/xplan",{id:"xplan",key:key16(),aktiv:true});
  if(voll)put(tid+"__links/xdemosp",{id:"xdemosp",key:key16(),aktiv:true});
  /* Hinweise und Aufgaben (Termine → 📌 Hinweise; im Link „Hinweise & Aufgaben“, Antworten und Abhaken siehe unten) */
  const H=[
    {id:"dh1",text:"Zum Heimspiel bitte **30 Minuten vor Anstoß** da sein.",farbe:"blau",wo:"alle"},
    {id:"dh2",text:"Schienbeinschoner nicht vergessen!",farbe:"gruen",wo:"alle",fuer:"s"},
    {id:"dh3",text:"Fahrgemeinschaften zum Auswärtsspiel bitte in der Elterngruppe absprechen.",farbe:"gelb",wo:"alle",fuer:"e"},
    {id:"dh4",text:"Schau dir bis Freitag das *Video vom letzten Spiel* an. Was ist dir aufgefallen?\n• Wo standen wir zu weit weg?\n• Was hat gut geklappt?",farbe:"blau",wo:"alle",art:"a",bis:addD(TODAY,4),rp:"a",rk:key16(),rs:hexN(64)},
    {id:"dh5",text:"Bitte die **Einverständniserklärung** für das Hallenturnier unterschrieben mitbringen.",farbe:"gelb",wo:"alle",art:"c",bis:addD(TODAY,7),rp:"t",rk:key16()},
    {id:"dh6",text:"Extra-Training Torschuss am Samstag um 10 Uhr.",farbe:"rot",wo:"alle",an:ids.slice(1,4)},
    {id:"dh7",text:"Beispiel für einen Hinweis nur im Terminplan: In den Ferien trainieren wir ganz normal weiter.",farbe:"blau",wo:"plan",pm:[TODAY.slice(0,7)]},
    {id:"dh8",text:"Trikot nach dem Spiel bitte waschen und zum nächsten Training mitbringen.",farbe:"gruen",wo:"alle",art:"c",von:addD(TODAY,-20),bis:addD(TODAY,-6)}];
  H.forEach((n)=>{["von","bis","fuer","art","an","pw","rp","rk","rs"].forEach((k)=>{if(n[k]===undefined)n[k]=null});n.pm=n.pm||[]});
  if(klein)H.splice(3,1);   /* G- und F-Jugend: keine Videoaufgabe */
  S.hn=H;
  S.abh=[["dh5",[1,2,4,5,7]],["dh8",[1,2,3,4,6,8,9]]];
  S.antw=[["dh4",1,"Wir standen beim Gegentor viel zu weit auseinander."],["dh4",3,"Das Pressing vorne hat gut geklappt!"],["dh4",5,"Ich war nach dem Ballverlust zu langsam zurück."],["dh5",2,"Mache ich, bringe ich am Donnerstag mit."]];
  Object.assign(cfg,{hinweise:H,aufgQuote:true},voll?{videos:true,abm:true,abmErw:{s:true,t:false,a:true},bw:{win:10,tags:["Einsatz","Technik","Zweikampf","Spielintelligenz","Verhalten"]}}:{});
  /* Eingang: Nachrichten von Spielern und Eltern (eine schon beantwortet) */
  [["df1",30,"Frage",tid==="d1"?"Wann ist das nächste Hallentraining?":"Ist das nächste Training wie immer?",1,klein?"e":"s",tid!=="d1"?"Ja, gleiche Zeit, gleicher Platz. Bis dann!":WINTER?"Freitag um 16 Uhr in der Sporthalle. Bis dann!":"Erst wieder im November, bis dahin trainieren wir freitags draußen."],["df2",5,"Idee","Können wir im Training mal ein kleines Turnier spielen?",2,klein?"e":"s"],["df3",28,"Anliegen","Wir sind in den Ferien eine Woche verreist.",3,"e"]]
    .forEach(([id,h,art,text,i,ro,an])=>put(tid+"__fbin/"+id,{id,at:ago(h),art,text,von:ro==="e"?"Elternteil von "+nm(i):nm(i),rolle:ro,pid:ids[i],r:hexN(32),gelesen:!!an,...(an?{antwort:an,antwortVon:TN,antwortAm:ago(h-3)}:{})}));
  /* Notizen und Entwicklungsziele (mit Schrift und Aufzählung), Beobachtungen nur intern */
  const N=[[1,-12,"ziel",true,"**Ziel für die nächsten Wochen:** schwächerer Fuß\n• jeden Tag 10 Minuten Wand-Pässe links\n• im Training bewusst links abschließen"],[1,-30,"beobachtung",false,"Sehr gute Entwicklung im Spielaufbau, *weiter so*!"],[2,-8,"beobachtung",false,"Gespräch mit den Eltern wegen Schulstress geführt, Training vorerst nur zweimal pro Woche."],
    [3,-18,"ziel",true,"Kopfballspiel verbessern: Absprung und Timing."],[4,-5,"beobachtung",false,"__Kapitän__ beim letzten Spiel, hat das super gemacht."],[5,-22,"ziel",false,"Mehr Mut im Eins-gegen-Eins."],[6,-3,"beobachtung",false,"Toller Einsatz im Training, auch bei Regen."],[7,-40,"ziel",true,"Ausdauer: bis zu den Ferien zweimal pro Woche laufen."],[0,-16,"ziel",true,"Lange Abstöße genauer spielen, erst schauen, dann schießen."]];
  if(voll){N.forEach(([i,d,art,sb,text],k)=>put(tid+"__notes/dn"+k,{id:"dn"+k,pid:ids[i],datum:addD(TODAY,d),art,sichtbar:sb,text,autor:TN}));
    /* fast jeder Spieler hat eine Notiz aus den letzten vier Wochen */
    ids.slice(8,-2).forEach((pid,i)=>put(tid+"__notes/dm"+i,{id:"dm"+i,pid,datum:addD(TODAY,-4-i*2),art:"beobachtung",sichtbar:false,autor:TN,text:["Starke Trainingswoche, sehr präsent in den Zweikämpfen.","Spielt einfacher und schneller ab als noch im Herbst.","Gutes Stellungsspiel, spricht viel mit den Mitspielern.","Braucht noch Ruhe am Ball, wenn er angelaufen wird.","Sucht mutig den Abschluss, auch mit dem schwächeren Fuß.","Hilft den anderen beim Aufbauen, tolle Einstellung."][i%6]}));
    put(tid+"__notes/dnb1",{id:"dnb1",pid:ids[2],datum:addD(TODAY,-6),art:"beobachtung",anlass:"Training",sichtbar:false,text:"Nur intern: wirkte unkonzentriert, nach dem Training kurz nachfragen."});
    put(tid+"__notes/dnt1",{id:"dnt1",pid:"team",datum:addD(TODAY,-2),art:"notiz",sichtbar:false,ort:"start",text:"**Diese Woche:** Fokus auf Umschalten nach Ballverlust.\n• "+(tid==="d1"?"Dienstag: Pressing-Spielformen\n• Donnerstag: Abschlussspiel":"erstes Training: Pressing-Spielformen\n• letztes Training: Abschlussspiel")});
    put(tid+"__notes/dnt2",{id:"dnt2",pid:"team",datum:addD(TODAY,-9),art:"notiz",sichtbar:false,ort:"allg",text:tid==="d1"?"Hallenzeiten im Winter: Freitag 16 bis 17:30 Uhr in der Sporthalle.":"Trikotsatz ist vollständig, zwei Bälle fehlen."})}
  else{put(tid+"__notes/dn0",{id:"dn0",pid:ids[1],datum:addD(TODAY,-7),art:"ziel",sichtbar:true,text:"Passspiel mit dem schwächeren Fuß weiter verbessern."});
    [[2,-4,"Traut sich immer mehr zu, sucht das Eins-gegen-Eins."],[3,-9,"Hört gut zu und setzt Tipps gleich um."],[5,-15,"Viel Spaß am Spiel, steckt die anderen an."],[6,-21,"Ballführung deutlich sicherer geworden."]].forEach(([i,d,text],k)=>put(tid+"__notes/dn"+(k+1),{id:"dn"+(k+1),pid:ids[i],datum:addD(TODAY,d),art:"beobachtung",sichtbar:false,text,autor:TN}));
    put(tid+"__notes/dnt1",{id:"dnt1",pid:"team",datum:addD(TODAY,-2),art:"notiz",sichtbar:false,ort:"start",text:klein?"**Diese Woche:** viele Ballkontakte, kleine Gruppen.\n• Fangspiele mit Ball\n• Spiel auf vier kleine Tore":"**Diese Woche:** Passspiel in Bewegung.\n• kleine Gruppen\n• zum Schluss freies Spiel"})}
  if(!voll){put(tid+"__config/main",cfg);return}
  /* Videos: vier Clips (einer mit Aufgabe und Frist, einer nur für drei Spieler, einer noch nicht freigegeben und ohne Kommentare) und ganze Spiele */
  const C=[{id:"dc1",titel:"Pressing nach Ballverlust",aufgabe:"Wohin hättest du nach dem Ballverlust laufen müssen?",an:"alle",frist:addD(TODAY,1)+"T18:00",at:ago(20)},
    {id:"dc2",titel:"Torchance nach Flanke",aufgabe:"",an:ids.slice(1,4),frist:"",at:ago(70)},
    {id:"dc3",titel:"Spielaufbau über außen",aufgabe:"Was macht der Außenverteidiger in der Szene gut?",an:"alle",frist:"",at:ago(150)},
    {id:"dc4",titel:"Standards: Ecke kurz ausführen",aufgabe:"",an:"alle",frist:"",at:ago(4),aus:true,kaus:true}].map((c)=>({...c,url:"https://example.com/",bis:"",s:hexN(32),ck:key16()}));
  C.forEach((c)=>put(tid+"__clips/"+c.id,c));
  S.clips=C;
  S.kom=[["dc1","dk1",{p:ids[2],n:nm(2),t:"Ich hätte sofort nach innen laufen müssen."},6],["dc1","dk2",{p:ids[3],n:nm(3),t:"Zu spät umgeschaltet. Beim nächsten Mal schneller zurück."},4],["dc1","dk3",{p:"T",n:TN,tr:true,r:"dk1",t:"Genau richtig erkannt!"},3],
    ["dc2","dk4",{p:ids[1],n:nm(1),t:"Der Laufweg an den zweiten Pfosten war gut."},60],["dc2","dk5",{p:"T",n:tid==="d1"?"Erika Beispiel":TN,tr:true,r:"dk4",t:"Stark gemacht, weiter so!"},58],
    ["dc3","dk6",{p:ids[4],n:nm(4),t:"Er schaut vor der Ballannahme über die Schulter."},100],["dc3","dk7",{p:ids[1],n:nm(1),t:"Er spielt den Ball schnell und flach weiter."},96]];
  [...store.entries()].filter(([k,g])=>k.indexOf(tid+"__games/")===0&&g.tore!=null&&g.datum<TODAY).sort((a,b)=>b[1].datum.localeCompare(a[1].datum)).slice(0,4).forEach(([k,g])=>{g.video="https://example.com/";put(k,g)});
  /* Konten: zwei Spieler mit Eltern verknüpft, zwei Anfragen, Mannschaftslink und ein Spielerlink, Abmeldungen */
  [[2,"spieler",nm(2)],[2,"eltern","Sabine "+pl[2].name],[3,"eltern","Thomas "+pl[3].name],[5,"spieler",nm(5)]].forEach(([i,rolle,name],k)=>{const e="konto"+KX+(k+1)+"@beispiel.test";
    put("kverkn/"+tid+"~"+ids[i]+"~"+mkey(e),{tid,pid:ids[i],email:e,rolle,name,pn:pl[i].vorname+" "+pl[i].name,at:addD(TODAY,-25+k)+"T18:00:00.000Z"})});
  put("kanfr/dka1"+KX,{tid,name:"Petra "+pl[6].name,rolle:"eltern",kind:pl[6].vorname+" "+pl[6].name,email:"petra@beispiel.test",at:ago(5)});
  put("kanfr/dka2"+KX,{tid,name:nm(7),rolle:"spieler",kind:pl[7].vorname+" "+pl[7].name,email:"spieler8@beispiel.test",at:ago(26)});
  put("mteinl/"+hexN(24),{tid,aktiv:true,bis:0,am:addD(TODAY,-30)+"T10:00:00.000Z"});
  put("spielereinl/"+hexN(24),{tid,pid:ids[4],n:pl[4].vorname+" "+pl[4].name,aktiv:true,bis:0,am:addD(TODAY,-3)+"T10:00:00.000Z"});
  {let tr=addD(TODAY,1);while((tid==="d1"&&dow(tr)===5)||!einheit(tid,tr))tr=addD(tr,1);
    put("kabm/dab1"+KX,{tid,pid:ids[4],k:"d"+tr.replace(/-/g,"")+"_0",st:"ab",grund:"Arzttermin",name:"Elternteil von "+nm(4),von:Date.parse(tr+"T"+einheit(tid,tr)[2]+":00")})}
  put("kabw/daw1"+KX,{tid,pid:ids[6],von:addD(TODAY,10),bis:addD(TODAY,17),grund:"Familienurlaub",name:"Elternteil von "+nm(6)});
  /* Zusagen für den Kinoabend in 3 Tagen (Treffen 17:45). Sein Platz am Tag ist 0 oder 1, je nachdem, ob an dem Tag auch Training ist: beide eintragen, es zählt nur der passende. */
  {const kd=WERKTAG(addD(TODAY,3)),kv=new Date(+kd.slice(0,4),+kd.slice(5,7)-1,+kd.slice(8,10),17,45).getTime();
    [0,1,2,3,5,8].forEach((i)=>[0,1].forEach((n)=>put("kabm/dzu"+KX+i+"_"+n,{tid,pid:ids[i],k:"d"+kd.replace(/-/g,"")+"_"+n,von:kv,st:"zu",grund:"",name:i%2?"Elternteil von "+nm(i):nm(i)})))}
  /* … dazu das nächste Spiel (Treffen) und der Elternabend, damit die Karte „Zusagen“ gefüllt ist */
  {const zs=(d,z,L)=>L.forEach(([i,st,g])=>(st==="ab"?[0]:[0,1]).forEach((n)=>put("kabm/dz"+KX+d.slice(5).replace("-","")+i+"_"+n,{tid,pid:ids[i],k:"d"+d.replace(/-/g,"")+"_"+n,von:Date.parse(d+"T"+z+":00"),st,grund:g||"",name:i%2?"Elternteil von "+nm(i):nm(i)}))),sp=[...store.entries()].filter(([k,e])=>k.indexOf(tid+"__events/eg")===0&&e.datum>TODAY).map((x)=>x[1]).sort((a,b)=>a.datum.localeCompare(b.datum))[0];
    if(sp)zs(sp.datum,sp.treffen,[[0,"zu"],[1,"zu"],[2,"zu"],[3,"zu"],[4,"zu"],[6,"zu"],[7,"zu"],[9,"zu"],[5,"ab","Familienfeier"]]);zs(WERKTAG(addD(TODAY,6)),"19:00",[[0,"zu"],[3,"zu"],[4,"zu"],[8,"zu"]])}
  if(KONTO&&tid==="d1"){const p=pl[1];put("kverkn/"+tid+"~"+p.id+"~"+mkey(EMAIL),{tid,pid:p.id,email:EMAIL,rolle:KONTO.konto,name:KONTO.konto==="spieler"?p.vorname:"Demo-Elternteil",pn:p.vorname+" "+p.name,at:addD(TODAY,-14)+"T18:00:00.000Z",...(KONTO.zw?{zw:KONTO.zw}:{})});S.konto=p.id}
  /* Training bewerten: Tipps der letzten Trainings */
  [...store.entries()].filter(([k,t])=>k.indexOf(tid+"__trainings/t")===0&&/^t\d$/.test(t.id)).forEach(([,t],i)=>{const taps={},amp={},ts=Date.parse(t.datum+"T18:00:00");
    ids.forEach((pid,j)=>{if((t.spieler||{})[pid]!=="x")return;const n=(i+j)%3;if(n===0)return;taps[pid]=[[ts+j*6e4,n===1?1:-1,BWTG[(i+j)%BWTG.length]]];if(j%4===0)amp[pid]=[["g","y","r"][(i+j)%3],ts]});
    put(tid+"__tipps/"+t.id+"_demo",{id:t.id+"_demo",tid:t.id,datum:t.datum,vk:"demo",taps,amp})});
  /* Größe/Gewicht, Einschätzungen, Gespräche (entw.js, gespraeche.js) und Aufstellungen für die Positionen im Profil. Eigener Zufall, damit alles davor gleich bleibt */
  {let sd=77+TEAMS.findIndex((t)=>t[0]===tid)*(tid==="d1"?0:101);const Q=()=>(sd=(sd*16807)%2147483647)/2147483647,mo=(n)=>{const x=new Date(+TODAY.slice(0,4),+TODAY.slice(5,7)-1-n,15,12);return x.getFullYear()+"-"+pad(x.getMonth()+1)},M=[8,6,4,2,0].map(mo),AT=Date.parse(TODAY+"T00:00:00")-3*864e5,kl=(v)=>Math.max(3,Math.min(9,v));
    ids.forEach((pid,i)=>{const o={id:"ew_"+pid,pid,art:"entw",sichtbar:false,m:{},t:{},s:{}};let g=(({c:149,b:163,a:169})[tid[0]]||142)+Math.floor(Q()*(tid[0]<"c"?17:22)),w=g-107-Q()*8;const f=34+Math.floor((g-140)/4),zu=(i%6===1?2.4:.4+Q()*1.1)*(({b:.5,a:.15})[tid[0]]||1);
      M.forEach((m,j)=>{if(i!==7||j<3)o.m[m]={g:Math.round(g),w:Math.round(w*2)/2,s:Math.round((f+j*.4)*2)/2,at:j===4&&i%4!==1?AT+i:j+1,von:j%2?"s":"t"};g+=zu;w+=zu*.75});
      const tw=(pl[i]||{}).torwart?{tw:1}:{},t=[0,0,0,0,0,0].map(()=>4+Math.floor(Q()*4)),e=t.map((v)=>kl(v+Math.floor(Q()*3)-1));
      [0,2,4].forEach((j)=>{o.t[M[j]]={v:t.slice(),at:j+1,von:"",...tw};if(i%5!==4&&!(i===1&&j===4)&&!(i===6&&j))o.s[M[j]]={v:e.slice(),at:j===4?AT+i:j+1,...tw};for(let q=0;q<(i===2?5:2);q++){const a=i===2?q:Math.floor(Q()*6),b=Math.floor(Q()*6);t[a]=kl(t[a]+(i%7===3?-1:1));e[b]=kl(e[b]+(Q()<.7?1:-1))}});
      put(tid+"__notes/"+o.id,o)});
    [[2,70,"b","Fühlt sich auf der Außenbahn noch nicht wohl. Wir probieren es innen.","Nach vier Spielen noch einmal sprechen"],[4,24,"e","Fahrgemeinschaft am Freitag geklärt.",""]].forEach((x,i)=>put(tid+"__notes/gs_d"+i,{id:"gs_d"+i,pid:ids[x[0]],art:"gesp",sichtbar:false,datum:addD(TODAY,-x[1]),mit:x[2],text:x[3],verein:x[4],autor:TN}));
    /* 9 gegen 9 im 1-3-3-2, 11 gegen 11 im 1-4-4-2 */
    const ELF=FORM[tid][1]===11,FO=ELF?"1-4-4-2":"1-3-3-2",XY=ELF?[[500,900],[140,670],[380,670],[620,670],[860,670],[140,395],[380,395],[620,395],[860,395],[333,120],[667,120]]:[[500,900],[250,670],[500,670],[750,670],[250,395],[500,395],[750,395],[333,120],[667,120]];
    [...store.entries()].filter(([k,g])=>k.indexOf(tid+"__games/")===0&&g.datum<TODAY&&g.dauer===DAUER[tid[0]]).slice(-9).forEach(([,g],n)=>{const k=ids.filter((i)=>((g.spieler||{})[i]||{}).status==="k"),r=k.filter((i)=>i!==ids[0]);for(let q=0;q<(n>>1)%3;q++)r.push(r.shift());const auf=XY.map((c,i)=>({id:(i?r[i-1]:k.includes(ids[0])&&ids[0])||null,x:c[0],y:c[1]}));put(tid+"__spieltag/"+g.id,{a:{f:FO,s:auf,x:[]},...(n===8?{t:{an:"• Mutig nach vorne spielen",st:"• Ecke von links: kurz auf den Rückraum\n• Abstoß flach auf den freien Mann"}}:{}),ts:1});
      /* gespielte Positionen mit Minuten, wie nach der Live-Spielzeit */
      const PO=ELF?["TW","AV","IV","IV","AV","AM","ZM","ZM","AM","ST","ST"]:["TW","AV","IV","AV","AM","ZM","AM","ST","ST"],setP=(id,q)=>{const e=(g.spieler||{})[id];if(e&&e.status==="k"&&e.minuten>0)e.pos={[q]:e.minuten}};auf.forEach((q,i)=>q.id&&setP(q.id,PO[i]));r.slice(XY.length-1).forEach((id,j)=>setP(id,["ZM","AV","ST","IV"][j%4]));put(tid+"__games/"+g.id,g)});
    /* Nächstes Spiel: Spieltag fertig vorbereitet (Aufstellung, Ansprache, Aufgaben, Skizze) */
    {const g=[...store.entries()].filter(([k,g])=>k.indexOf(tid+"__games/")===0&&g.datum>=TODAY&&g.dauer===DAUER[tid[0]]).map(([,g])=>g).sort((a,b)=>a.datum.localeCompare(b.datum))[0],w=ids.slice(-2),k=ids.filter((i)=>w.indexOf(i)<0);
     if(g)put(tid+"__spieltag/"+g.id,{a:{f:FO,s:XY.map((c,i)=>({id:k[i]||null,x:c[0],y:c[1]})),x:w,r:{[w[0]]:"v",[w[1]]:"t"}},t:{an:"• Früh stören und Bälle erobern\n• Mutig ins Eins gegen eins gehen",st:"• Ecke links: kurz spielen\n• Freistoß: zweiter Pfosten",so:"• Alle spielen mindestens eine Halbzeit"},i:{[k[1]]:"Bei Ballbesitz mit nach vorne gehen",[k[5]]:"Immer anspielbar sein",[k[7]]:"Den Torwart anlaufen"},
      k:[{n:"Ecke links",tx:"Kurz spielen, dann flach in die Mitte",s:[{k:0,p:[60,80],n:"6"},{k:0,p:[250,190],n:"5"},{k:0,p:[520,330],n:"8"},{k:1,p:[430,210]},{k:1,p:[560,170]},{k:2,p:[500,60]},{c:0,w:2,p:[95,100,150,130,215,170]},{c:1,w:2,p:[285,205,380,260,485,315]}]}],ts:1})}
    cfg.befr={mon:[1,4,8,11],was:["m","s"],akt:{mo:TODAY.slice(0,7),bis:addD(TODAY,9),at:AT},frei:true}}
  put(tid+"__config/main",cfg);
});

/* ---------- Mini-Firestore im Speicher ----------
   DB: die Demo-Daten dieses Fensters; eingebettete Fenster (Vorbereitung) teilen sie mit dem Hauptfenster. */
const DB=PAR?PAR.__DEMOSTORE:store;
if(PREP)DB.set("mitglieder/"+EMAIL,memDoc(EMAIL,"Vorbereitung","trainer",["d1"]));
const L=new Set();
const norm=(p)=>String(p).replace(/^\/+|\/+$/g,"");
const clone=(x)=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const denyErr=()=>{const e=new Error("Missing or insufficient permissions.");e.code="permission-denied";return e};
const isFixed=P.rolle==="admin";
const snapDoc=(p,d)=>({id:p.split("/").pop(),exists:d!==undefined,data:()=>clone(d)});
const kick=PAR?()=>{try{PAR.__DEMOKICK()}catch(e){}}:()=>setTimeout(()=>L.forEach((f)=>{try{f()}catch(e){}}),0);
if(!PAR){window.__DEMOSTORE=DB;window.__DEMOKICK=kick}
function docRef(path){path=norm(path);return{path,id:path.split("/").pop(),
  async get(){if(path.indexOf("ownercheck/")===0&&!isFixed)throw denyErr();return snapDoc(path,DB.get(path))},
  async set(d,o){if(o&&o.merge)DB.set(path,{...(DB.get(path)||{}),...clone(d)});else DB.set(path,clone(d));kick()},
  async update(d){if(!DB.has(path)){const e=new Error("nf");e.code="not-found";throw e}DB.set(path,{...DB.get(path),...clone(d)});kick()},
  async delete(){DB.delete(path);kick()},
  onSnapshot(a,b){const cb=typeof a==="function"?a:a&&a.next;let last=null;const run=()=>{const s=JSON.stringify(DB.get(path));if(s!==last){last=s;cb&&cb(snapDoc(path,DB.get(path)))}};lsn(run);setTimeout(run,0);return()=>uls(run)},
  collection(n){return colRef(path+"/"+n)}}}
/* Beobachter: im eingebetteten Fenster beim Hauptfenster angemeldet (dort wird bei jeder Änderung geprüft) */
const lsn=(f)=>{if(PAR){f.__prep=1;PAR.__DEMOLSN.add(f)}else L.add(f)},uls=(f)=>{if(PAR)PAR.__DEMOLSN.delete(f);else L.delete(f)};
if(!PAR)window.__DEMOLSN=L;
function colRef(path,flt){path=norm(path);flt=flt||[];
  const rows=()=>{const out=[],dep=path.split("/").length+1;DB.forEach((v,k)=>{const p=k.split("/");if(k.indexOf(path+"/")===0&&p.length===dep&&flt.every(([f,o,x])=>{const y=v[f];return o==="=="?y===x:o==="array-contains"?Array.isArray(y)&&y.indexOf(x)>=0:o===">="?y>=x:o==="<="?y<=x:o===">"?y>x:o==="<"?y<x:o==="in"?x.indexOf(y)>=0:true}))out.push({id:p[p.length-1],data:v})});return out};
  const snap=()=>{const docs=rows().map((r)=>snapDoc(path+"/"+r.id,r.data));return{docs,empty:!docs.length,size:docs.length,forEach:(f)=>docs.forEach(f),docChanges:()=>docs.map((d)=>({type:"added",doc:d}))}};
  return{path,doc:(id)=>docRef(path+"/"+id),where:(f,o,x)=>colRef(path,flt.concat([[f,o,x]])),orderBy(){return this},limit(){return this},
    async get(){if(path==="mitglieder"&&P.rolle!=="admin"&&P.rolle!=="jugendleiter"){throw denyErr()}return snap()},
    onSnapshot(a,b){const cb=typeof a==="function"?a:a&&a.next;let last=null;const run=()=>{const s=JSON.stringify(rows());if(s!==last){last=s;cb&&cb(snap())}};lsn(run);setTimeout(run,0);return()=>uls(run)}}}
const user={email:EMAIL,emailVerified:true,isAnonymous:false,uid:"demo-uid",providerData:[{providerId:"password"}],async reload(){},async getIdToken(){return"demo"},async getIdTokenResult(){return{authTime:new Date().toISOString()}},async delete(){}};
/* Spieler und Eltern: erst wenn die Ansicht vorbereitet ist (siehe unten), geht die Anmeldung weiter */
let ready=Promise.resolve();
const auth={currentUser:user,onAuthStateChanged(f){ready.then(()=>setTimeout(()=>f(user),0));return()=>{}},async signOut(){location.reload()},async signInAnonymously(){return{user}},async setPersistence(){}};
const batch=()=>{const l=[];const b={set(r,d,o){l.push(()=>r.set(d,o));return b},update(r,d){l.push(()=>r.update(d));return b},delete(r){l.push(()=>r.delete());return b},async commit(){for(const f of l)await f()}};return b};
const fsx={doc:docRef,collection:colRef,batch,async enablePersistence(){},async clearPersistence(){},async terminate(){}};
window.firebase={initializeApp(){},auth:Object.assign(()=>auth,{GoogleAuthProvider:function(){},Auth:{Persistence:{SESSION:"session",LOCAL:"local"}}}),firestore:()=>fsx};
guard(DB,kick);

/* ---------- Spieler und Eltern mit Konto ----------
   Ihre Ansicht entsteht aus dem verschlüsselten Stand, den die Trainer-App veröffentlicht. Dafür läuft die Trainer-App von D1 kurz unsichtbar
   in einem eingebetteten Fenster (#demo:vorbereiten) mit denselben Demo-Daten; danach öffnet sich hier die Seite wie für ein echtes Konto. */
if(KONTO){
  const pid=(SEED.d1||{}).konto,done=()=>{const kv=DB.get("kview/d1~"+pid);return!!(kv&&kv.k&&DB.get("pub/p_d1_"+pid))};
  ready=new Promise((res)=>{
    const go=()=>{
      const w=document.createElement("div");w.id="demoprep";w.style.cssText="position:fixed;inset:0;z-index:8000;display:flex;align-items:center;justify-content:center;background:var(--bg,#f5f6f8);color:var(--tx,#111);font:16px/1.4 system-ui,sans-serif;padding:24px;text-align:center";
      w.innerHTML="<div><b>Demo wird vorbereitet …</b><div style=\"margin-top:6px;opacity:.7\">Die Seite für "+(KONTO.konto==="spieler"?"Spieler":"Eltern")+" entsteht gerade aus den Beispieldaten der Mannschaft D1.</div></div>";
      document.body.appendChild(w);
      const f=document.createElement("iframe");f.title="Vorbereitung";f.setAttribute("aria-hidden","true");f.tabIndex=-1;f.style.cssText="position:fixed;left:-20000px;top:0;width:1280px;height:900px;border:0";
      f.src=location.pathname+location.search+"#demo:vorbereiten";document.body.appendChild(f);
      const t0=Date.now(),chk=()=>{if(done()){setTimeout(()=>{f.remove();L.forEach((x)=>{if(x.__prep)L.delete(x)});w.remove();res()},300);return}
        if(Date.now()-t0>60000){w.innerHTML="<div><b>Die Demo konnte nicht vorbereitet werden.</b><div style=\"margin-top:6px\">Bitte die Seite neu laden.</div></div>";return}setTimeout(chk,300)};chk()};
    if(document.body)go();else document.addEventListener("DOMContentLoaded",go)});
}

/* ---------- Beispiele beim Start ----------
   Was die App verschlüsselt, wird hier mit den Bausteinen der App selbst erzeugt, sobald sie geladen ist: Kommentare zu Clips,
   Antworten auf Aufgaben, wer eine Aufgabe abgehakt hat, ein Eigentraining-Plan mit Datei. Danach werden die Links (nur im Demo-Speicher) veröffentlicht,
   damit Vorschau, Konten und Demo Spielerlink sofort gehen. */
const T2=(tid,p)=>tid+"__"+p;
async function seedTeam(tid){
  const S=SEED[tid],lk=window.__lk;if(!S||!lk||DB.get("demoseed/"+tid))return;DB.set("demoseed/"+tid,{at:Date.now()});
  const sig=async(s)=>{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(h)].map((x)=>x.toString(16).padStart(2,"0")).join("")};
  const pn=(pid)=>{const p=DB.get(T2(tid,"players/"+pid));return p?p.vorname:""};
  for(const [c,id,o,h] of S.kom){const cl=(S.clips||[]).find((x)=>x.id===c);if(cl)DB.set(T2(tid,"kom/"+cl.s+"/m/"+id),{b:await lk.seal(cl.ck,{r:"",...o}),at:ago(h)})}
  for(const [hid,idx] of S.abh){const ids=Object.keys(S.links);for(const i of idx){const pid=ids[i];if(pid)DB.set("aufg/"+await sig("aufg|"+hid+"|"+pid+"|"+S.links[pid])+"/m/x",{d:true})}}
  for(const [hid,i,t] of S.antw){const n=S.hn.find((x)=>x.id===hid),pid=Object.keys(S.links)[i];if(!n||!pid)continue;
    const path=n.rp==="t"?await sig("aufg|r"+hid+"|"+pid+"|"+S.links[pid]):n.rs;
    DB.set("antw/"+path+"/m/a"+hid+i,{b:await lk.seal(n.rk,{p:pid,n:pn(pid),ro:"s",t}),at:ago(10+i*3)})}
  if(S.clips){/* Eigentraining (nur Stufe Voll): ein Plan mit zwei Stufen als Bild, für zwei Spieler freigegeben */
    try{const cv=document.createElement("canvas");cv.width=600;cv.height=420;const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,600,420);g.fillStyle="#004aad";g.font="bold 30px sans-serif";g.fillText("Demo: Kräftigung zu Hause",30,56);
      g.fillStyle="#222";g.font="22px sans-serif";["Stufe 1: je 3 × 20 Sekunden","• Unterarmstütz","• Kniebeugen","• Seitstütz links und rechts","Stufe 2: je 3 × 40 Sekunden"].forEach((l,i)=>g.fillText(l,30,120+i*48));
      const d=cv.toDataURL("image/png"),fid="0123456789abcdef01234567",k=key16(),blob=await lk.seal(k,{n:"Kraeftigung.png",t:"image/png",d});
      DB.set(T2(tid,"etdatei/"+fid+"_0"),{b:blob});
      /* dazu ein kurzes Demo-Video (erfunden, 6 Sekunden), damit „Video ansehen“ zu sehen ist (13.11.) */
      const vd="data:video/mp4;base64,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cXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMDAAgAAADABliIQO8mKAAJRUnJycnJycnJycnJycnJycnJycnJycnJycnJycnJ11111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111/8fAOHA1gBRIsbkR+5sR2XARF8pu++48UZJgQXKQISI5dgKjzD02wMNLnr9QVUWQf4ENk+puyTu3HLpbqDqu5wY15dOwHve9LEqSTXAG3AFf4kqabLAWEU/n//FYd/gA+h2S0E4XLHks5YCLNQ088BhyAR0c/g8e5nuHnf/n1dB3+ACmjtjRghIYDKaLMKCbaf7lf8OyQNwn/4DdgNwSJYTlsEdwX/8V3VB3y7K3GR4H3SYMQDfG3iiQu/PGWrUY554qcJzaUeN9//TuKDv8ADC8lb0truJzAYe6BZ4DcHRbxA7/+p+wWnwAsvXdNdvcgNAFwJhTU8/AV69n/FZ6UxxuABheq/rZoEjywAxN33f3+JBjGs4jxa2R84c5ORruXpaZsCC5SBCRHHfxglMybYPc/8cLNZhDgA2yJxhmQt8ATpbeiW1/AGaQaoIu89INJ/sfNTZ84bYMi3n28CI3IEkR5dV8Crwmmm2BmNKevo6/j/u9Xg6Yx/0DELmlEzZ9umNMpGj+b8eLLFH7rjRnDYwY9uymi2FhP3d3/ABFxungCMD7gOogNZgmZyp6orNI0fgIfSp6lxpGe5/E4Cv/gAYXkrels0py3BtElsXYAQn8RUnby4cKbEB6OETcFZo74FimS/nAsf/vgsO8ANqY+zODhalqTENc4CH/luP3zAmg9+Avm9gXnYYL4Yrx//9wQd/gAz0pj6IoxbLpCmIwu4w6qWWviFv/6/YLT4By+6sd/1+A0qwEy5oPPwl/NMK111111111111111///BguDUEe8bXwkc2zC3sMOBRZiwhELkJLDVU0/RPVNLo2npP0H6agJ6zRpyrHFoRfn4e2vBg/b70M2twfebDETASQZYMgKo8cT8hNkskkDjmIn9W0dBKhxiJJCHTT4mHQor5gPK2mCpvVDvxKj10Lx4edBoI2/lTf8UtuIVmYeyPIGb6+UXm854ABqGTxsEhnWl5eUw6IP2YDAFogNpR+FInTdvKLuw0Rxx2DNZEv+I3Bp0vZQAo+FvsbCb7avBmKmma7NqbvhzBhDdzDfJnzV5Y1Zdn3jbe0R+6eHC8HBlXksI9C5X8Nz4YPjAIU+WHSPHNMQD/kG17tW+DdYtHqicURdrtsdL/bDPyKZviCEg+OxMpGEfmHBsXIDR3KRul5g5vDoNKNpjzSo8AyzaT9KOqadPKroGjooZUeIwg5qEnyYSTHcA757ZFeeymzwjD+ajoj91ddbLzM/wQdBwxYJJjtqBLUi1w8tfoBzqiGWE48Hb1N2XomgcLMXG9qatb9T7Y94HiaSYPSWmcagCDpmM+uVSGelTHeEtoYdfvdufMHiQGZmhRpQgk3piq/WG8jrQjJWmgbg3+KTTxSkd4HQDSlpTO/AFWuY49afTXdTN/wCCwLYgia0zoFBmtpiNL0zkoNKfUazBGxHn4A5/RJYyf0QnMM7ZK5SpMKPU0sJZBEzYneV+rFpHgMCMRTlSz19J//CBpFDh4GltkqRM2FO8Y0yU02bMnf9i/odjih9FgkGhXyGNzTAdIaJgEhabKz3+ACvf2nsnwFJATfhR9ukiq088+tKpkv6Mr+xsAdliv6hbGXq6rNoVdaDYBan9wCLNJEwF0r492rl2H5z9t/IkaD5P/gnDOBBJAojxe2Fs9JeLq7E+VV9nnS8zXvkibYrgBO7S8sM4ZVbTK+dtFJd36jTuk73k6dIHsB1k2RR6aHOxDivIXvei8X8lrbMgEX2kwBT9XJA1MgOBNEEOR/eqS+EFLlWhbPZyA36q1wWY13Dj0YGaACjolfVn8fytn1wHr0zkY9CKcwnbBJ75yrwemiTAwGTWvWmBHpqY5cSMS0eyMv7RPGbu19fraeuswg9Chskm5tQFMlmmqOCAc6ozpqC6+un0dl1UQPsxfYbKfezASPc2+tDCEyYWWwOakqPA1uJKgy/3RS03Yf/ARQFi1AZUpnV6/Wz0vof89MN1111111111111112tra2vtbW12tra2u19rtfXXXXXXXXXXXXXXX//84IQtgBVeQGgYweQNSmNKv33/xfDBBwKeSjA6YRPQHU2bSFA5A//4nCvgAaOeOEPAI4fbBWp5MMoZj/2B3NqyRBlP3/xfMYV4FF6t9b4ILt0AFAKf+1gYtvC26ZS7/BEt8VPb//+o4YIOA33pG5CV/iyBIqidmFlqF6666///4IQpwAopsB4YQvn/184V4LfdCIYo5/f+AHViH444N2B/Eiu1X75QrXXXXXXXXXXXXXXXXX+GX24UDXgMXkpnpbMI1LZwojPoM2gr+UHCG7wAotEbJ+Xv85pBKAwoiJ+yK3RZ4S5fHFfa02g2P5wKAbZjqMuAWf0tZmJ+8Y1goX6uju7ZS9wYmrz6pu/QHKm3LE+jOvI8mGlVuqe3CnJ+QF4lS6YdwsW0LVaBnIpTwm0g6XeYGzFKUgBw/eh3ogpts7O8nHnsd/RsZCUOvl5rdB3bRcevHyCyqFEXbkbWEWx3q6pRmeoQ13SKkqsBG8GfejiH1hu8f6HeaS5k+jPJWmeGgpWiPN5VV05C6iqHzv43hFmlHiyHD2+7v6H8hObK1TYkop/3/mPX2xmtGkPP/KoCH7FXXnVuGx49Futk7YqMK9vJGhuH/HULvgP4ApsMJD3gAwi5Qi3nzsHajrxB6wIMLlwOMu34ZvkcRdgE8xPdn1eYn0043yX4WU8oKoCfv0C4ZuRo5H6GdpTe/TV+cKv4BCCFNEZgEg7n7MDyYfj9L2/w1kjyxG//TIX+wAYrlG5/Iyfhee/PvfH9wEQDxOaM0tfHnq+64aukYBcfAKurjDJK/zbOI0HVOHbAOCLtXZD4QP7aA2997T7t3c+PSGkt1rqQ8c3u19b2e/fpx4MtDWIJigAGY3RjExdoglmbJ21s1csnsym0Lvb7+wHSGksAYbmtoABOGR/s+n2z+v75kbjMIChGjqkQDx+soqGrosEp88uJngcQAg/o0EP0tAH8pnbBDGmn4CJl7qMSGktBTYzCZF0C+BMUzkwBgR2YqSH81c1z23uagHicsZpGnx4EP42MpmHe0Bt6BSuMOkoKC3pBP9MMrKda+nbNBXnmvD3/Fxzh8hCyU0ztbnQa8Y9d9j8clttrBK2zcM5Pz8AjqbhwdgROuYZCK5Zha374DBYghORYAV/gMLIBwq/GFNTz8CR6zwEZRueRc68xN1qD0ENLgCtDVkd+D2uWGCkJhTX7pgk7nGBD3vNHgBFMPkIWSDn2K9T7oHV08gSUC/Xzs02IvWRtxF8d6hDCpFrGvQbYVa8jiLmrOj9avXbV594ppyfaQGszjfr2+pufIMxs2RMfF9SKorPHaBNtP1X/2KMW7gEY6jyyPc/+GtLGk6sMdpyry+JlJAPXPoqS5Vi4XW665YIfe/CmMBwY3ShkrWDYfngAzG6MYmLsOz40lytykYz57sbigbGaphnbDL1NbgFRytgS7dcme7+Psmb8hc9uXzFzCrXn0ZsU9XEUX4ND4koRG+RmW7313zwNmvvgvPhpPCir3751crZpY+tyaQr11CS1wJSyg1RSwdF3X/oUN111111111111133+/f8QyX/4fCwFHwHlg3o2/qsSyFMlHO7xxSM0b8uzuX/4e1bZ4rMk+ArGUpps/ifHp4bhd7kF1H/4SDGEU/HJEfn//l2lUQxOgf64c3MXb5/Po7t+N9vcWvD/8PQO38sk5t3vDuGff7/f7/f7/XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXgAAAASQZo4HeAiuUNcCH+8AXDw3AIzAAAAB0GaVAd4B/4AAAAHQZpgO8A/8AAAAAdBmoA7wD/wAAAAB0GaoDvAP/AAAAAHQZrAO8A/8AAAAAdBmuA7wD/wAAAAB0GbADvAP/AAAAAHQZsgO8A/8AAAAAdBm0A7wD/wAAAAB0GbYDvAP/AAAAAHQZuAO8A/8AAAAAdBm6A7wD/wAAAAB0GbwDvAP/AAAAAHQZvgO8A/8AAAAAdBmgA7wD/wAAAAB0GaIDvAP/AAAAAHQZpAO8A/8AAAAAdBmmA7wD/wAAAAB0GagDvAP/AAAAAHQZqgO8A/8AAAAAdBmsA7wD/wAAAAB0Ga4DvAP/AAAAAHQZsAO8A/8AAAAAdBmyA7wD/wAAAAB0GbQDvAP/AAAAAHQZtgO8A/8AAAAAdBm4A7wD/wAAAAB0GboDvAP/AAAAAHQZvAO8A/8AAAAAdBm+A7wD/wAAAAB0GaADvAP/AAAAAHQZogO8A/8AAAAAdBmkA7wD/wAAAAB0GaYDvAP/AAAAAHQZqAO8A/8AAAAAdBmqA7wD/wAAAAB0GawDvAP/AAAAAHQZrgO8A/8AAAAAdBmwA7wD/wAAAAB0GbIDvAP/AAAAAHQZtAO8A/8AAAAAdBm2A7wD/wAAAAB0GbgDvAP/AAAAAHQZugO8A/8AAAAAdBm8A7wD/wAAAAB0Gb4DvAP/AAAAAHQZoAO8A/8AAAAAdBmiA7wD/wAAAAB0GaQDvAP/AAAAAHQZpgO8A/8AAAAAdBmoA7wD/wAAAAB0GaoDvAP/AAAAAHQZrAO8A/8AAAAAdBmuA7wD/wAAAAB0GbADvAP/AAAAAHQZsgO8A/8AAAAAdBm0A7wD/wAAAAB0GbYDvAP/AAAAAHQZuAO8A/8AAAAAdBm6A7wD/wAAAAB0GbwDvAP/AAAAAHQZvgO8A/8AAAAAdBmgA7wD/wAAAAB0GaIDvAP/AAAAAHQZpAO8A/8AAAAAdBmmA7wD/wAAAAB0GagDvAP/AAAAAHQZqgO8A/8AAAAAdBmsA7wD/wAAAAB0Ga4DvAP/AAAAAHQZsAO8A/8AAAAAdBmyA7wD/wAAAAB0GbQDvAP/AAAAAHQZtgO8A/8AAAAAdBm4A7wD/wAAAAB0GboDvAP/AAAAAHQZvAO8A/8AAAAAdBm+A7wD/wAAAAB0GaADvAP/AAAAAHQZogO8A/8AAAAAdBmkA7wD/wAAAAB0GaYDvAP/AAAAAHQZqAO8A/8AAAAAdBmqA7wD/wAAAAB0GawDfAP/AAAAAHQZrgN8A/8AAAAAdBmwA3wD/wAAAAB0GbIC/AP/A=",vfid="0123456789abcdef01234568",vk=key16();
      DB.set(T2(tid,"etdatei/"+vfid+"_0"),{b:await lk.seal(vk,{n:"Kraeftigung.mp4",t:"video/mp4",d:vd})});
      DB.set(T2(tid,"etplan/dep1"),{titel:"Kräftigung zu Hause",hinweis:"Jede Übung sauber ausführen, lieber kürzer als schlampig.",f:{id:fid,k,name:"Kraeftigung.png",typ:"image/png",size:d.length,parts:1},v:{id:vfid,k:vk,name:"Kraeftigung.mp4",typ:"video/mp4",size:5909,parts:1},stufen:[{n:"Stufe 1"},{n:"Stufe 2"}],am:ago(240)});
      const ids=Object.keys(S.links);[[ids[1],0,[1,3]],[ids[3],1,[2,5]]].forEach(([pid,st,tage],i)=>DB.set(T2(tid,"etzu/dez"+i),{pid,plan:"dep1",st,von:addD(TODAY,-7),bis:addD(TODAY,42),tage,ab:null,am:ago(200)}))}catch(e){}}
}
/* Läuft in jeder Rolle, sobald die App da ist; veröffentlicht wird nur, wer die Links der Mannschaft verwaltet (wie in der echten App) */
{let n=0;const t=setInterval(async()=>{if(++n>240){clearInterval(t);return}
  if(!window.__lk||typeof D==="undefined"||!D.ready)return;clearInterval(t);
  try{for(const t of Object.keys(SEED))await seedTeam(t);kick()}catch(e){}
  const tid=window.__TID;if(!tid||window.__ROLE!=="voll"||!window.__lkPublish)return;
  for(let i=0;i<60&&!(window.__links&&Object.keys(window.__links).length);i++)await new Promise((r)=>setTimeout(r,250));
  if(SEED[tid])setTimeout(()=>{try{window.__lkPublish(false)}catch(e){}},500)},250)}

/* ---------- Hinweisleiste oben ---------- */
if(PREP)return;
const bar=()=>{if(document.getElementById("u13demo"))return;
  const st=document.createElement("style");st.textContent="#u13demo{position:relative;z-index:50;background:#7c3aed;color:#fff;font:13px/1.4 system-ui,sans-serif;padding:6px 12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;text-align:center}#u13demo b{font-weight:700}#u13demo a{color:#fff;text-decoration:underline;cursor:pointer}";document.head.appendChild(st);
  const d=document.createElement("div");d.id="u13demo";d.innerHTML="<span><b>Demo</b> · Ansicht als <b>"+P.n.replace(/&/g,"&amp;").replace(/</g,"&lt;")+"</b> · alle Namen und Daten sind erfunden, nichts wird gespeichert oder verschickt</span>";
  document.body.insertBefore(d,document.body.firstChild);
  const fitD=()=>document.documentElement.style.setProperty("--demoh","0px");fitD();window.addEventListener("resize",fitD);setTimeout(fitD,300);setTimeout(fitD,1500)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bar);else bar();
setInterval(bar,1500);
})();
