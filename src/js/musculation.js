(function(){"use strict";
const HOST=document.getElementById("muscRoot");const SR=HOST.attachShadow({mode:"open"});
const $=s=>SR.querySelector(s);const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const todayISO=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const fmtDate=iso=>{if(!iso)return"";const[y,m,d]=iso.split("-");return new Date(+y,m-1,+d).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})};
const fmtN=(n,d=0)=>(Math.round(n*10**d)/10**d).toLocaleString("fr-FR");
/* ---------- groupes musculaires ---------- */
const GROUPS={jambes:{l:"Jambes",c:"#2E9E5B"},fessiers:{l:"Fessiers",c:"#7AA83A"},pecs:{l:"Pectoraux",c:"#D2483D"},dos:{l:"Dos",c:"#2E67C9"},epaules:{l:"Épaules",c:"#E08A1E"},bras:{l:"Bras",c:"#8B3FC7"},abdos:{l:"Abdos / gainage",c:"#C2255C"},cardio:{l:"Cardio",c:"#0B7285"}};
/* ---------- pictogrammes ---------- */
const IC={
 press:'<rect x="6" y="26" width="16" height="5" rx="2"/><path d="M10 26V14h8"/><path d="M26 8v28M34 8v28"/><rect x="22" y="12" width="16" height="4" rx="1"/><circle cx="30" cy="30" r="3"/>',
 legpress:'<path d="M6 34h28"/><path d="M8 34l10-12h6"/><rect x="24" y="8" width="5" height="18" rx="1" transform="rotate(-25 26 17)"/><circle cx="12" cy="24" r="3"/><path d="M33 12l3 22"/>',
 legext:'<rect x="6" y="20" width="16" height="5" rx="2"/><path d="M10 20V8"/><path d="M22 24l8 8"/><circle cx="31" cy="33" r="3"/><path d="M8 34h26"/>',
 pulley:'<path d="M8 4v34M32 4v34M8 6h24"/><circle cx="20" cy="9" r="3"/><path d="M20 12v14"/><path d="M14 26h12"/><rect x="11" y="30" width="18" height="6" rx="1"/>',
 row:'<rect x="6" y="28" width="28" height="4" rx="2"/><path d="M10 28v-6h6"/><path d="M34 22h-10"/><circle cx="34" cy="22" r="3"/><path d="M28 10v12"/>',
 bench:'<rect x="6" y="22" width="26" height="5" rx="2"/><path d="M10 27v9M28 27v9"/><path d="M6 14h28"/><rect x="4" y="11" width="4" height="6" rx="1"/><rect x="32" y="11" width="4" height="6" rx="1"/>',
 dumbbell:'<rect x="6" y="14" width="5" height="12" rx="1"/><rect x="29" y="14" width="5" height="12" rx="1"/><rect x="2" y="16" width="4" height="8" rx="1"/><rect x="34" y="16" width="4" height="8" rx="1"/><path d="M11 20h18"/>',
 barbell:'<path d="M4 20h32"/><rect x="7" y="12" width="4" height="16" rx="1"/><rect x="29" y="12" width="4" height="16" rx="1"/><path d="M14 36l6-10 6 10"/>',
 smith:'<path d="M7 4v34M33 4v34"/><path d="M4 16h32"/><rect x="9" y="12" width="3" height="8"/><rect x="28" y="12" width="3" height="8"/><path d="M13 36h14"/>',
 pullup:'<path d="M6 6h28"/><path d="M8 6v30M32 6v30"/><circle cx="20" cy="14" r="3"/><path d="M14 6l3 8M26 6l-3 8M20 17v10M16 34l4-7 4 7"/>',
 bike:'<circle cx="11" cy="28" r="7"/><circle cx="30" cy="28" r="7"/><path d="M11 28l7-12h8l4 12M18 16l-2-4h-4M26 16l2-5"/>',
 tread:'<path d="M4 32l30-4"/><rect x="4" y="30" width="32" height="5" rx="2" transform="rotate(-7 20 32)"/><path d="M30 28V8h4"/>',
 rower:'<path d="M4 32h32"/><rect x="18" y="26" width="8" height="4" rx="1"/><circle cx="8" cy="26" r="5"/><path d="M13 26h20M30 20l4-6"/>',
 ellip:'<ellipse cx="20" cy="30" rx="12" ry="5"/><path d="M14 30l6-20 6 20M20 10l-6-4M20 10l6-4"/>',
 mat:'<rect x="4" y="22" width="32" height="8" rx="3"/><path d="M8 18c4-6 10-8 16-6"/><circle cx="28" cy="12" r="3"/>',
 kettle:'<path d="M14 14a6 6 0 0 1 12 0"/><path d="M12 16h16l3 8a11 11 0 1 1-22 0z"/>',
 ab:'<path d="M8 34c2-12 8-20 18-22"/><circle cx="28" cy="10" r="3"/><path d="M8 34h24"/><path d="M14 24l10 4"/>',
 dips:'<path d="M8 10v26M32 10v26M6 16h8M26 16h8"/><circle cx="20" cy="12" r="3"/><path d="M20 15v10M14 18l6-2 6 2M16 34l4-9 4 9"/>',
 trx:'<path d="M20 4v14M20 18l-6 10M20 18l6 10"/><rect x="11" y="27" width="6" height="3" rx="1"/><rect x="23" y="27" width="6" height="3" rx="1"/><path d="M14 4h12"/>',
 stepper:'<rect x="8" y="30" width="24" height="5" rx="2"/><path d="M12 30l4-10h4M28 30l-4-8h-4"/><path d="M18 20V6h6"/><rect x="11" y="18" width="8" height="3" rx="1"/><rect x="22" y="20" width="8" height="3" rx="1"/>',
 cage:'<path d="M6 4v34M34 4v34M6 4h28"/><path d="M6 14h4M34 14h-4"/><path d="M3 14h34"/><rect x="8" y="10" width="3" height="8"/><rect x="29" y="10" width="3" height="8"/><circle cx="20" cy="20" r="3"/><path d="M20 23v6M16 36l4-7 4 7"/>',
 benchinc:'<path d="M8 34l6-12h18"/><rect x="8" y="10" width="5" height="16" rx="2" transform="rotate(30 10 18)"/><path d="M4 10h30"/><rect x="2" y="7" width="4" height="6" rx="1"/><rect x="32" y="7" width="4" height="6" rx="1"/><path d="M14 34h18"/>',
 ball:'<circle cx="20" cy="22" r="12"/><path d="M8 22h24M20 10c-5 6-5 18 0 24M20 10c5 6 5 18 0 24"/>'
};
function icon(t,size=38){return `<svg class="mic" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IC[t]||IC.dumbbell}</svg>`}
/* ---------- catalogue ---------- */
const M=(k,n,ic,g,mus,poly,cardio,kg)=>({k,n,ic,g,mus,poly:!!poly,cardio:!!cardio,kg:kg||0});
const CATALOG=[
 M("presse","Presse à cuisses horizontale","legpress","jambes",["Quadriceps","Fessiers","Ischio-jambiers"],1,0,40),
 M("presseinc","Presse à cuisses inclinée","legpress","jambes",["Quadriceps","Fessiers"],1,0,50),
 M("molletsassis","Mollets assis","press","jambes",["Mollets"],0,0,20),
 M("mollets","Mollets debout","press","jambes",["Mollets"],0,0,20),
 M("legext","Leg extension (assis, relever les jambes)","legext","jambes",["Quadriceps"],0,0,15),
 M("legcurl","Leg curl allongé (ischio-jambiers)","legext","jambes",["Ischio-jambiers"],0,0,15),
 M("bancjambes","Banc multifonction jambes (quadriceps / ischios)","legext","jambes",["Quadriceps","Ischio-jambiers"],0,0,15),
 M("adduct","Machine à adducteurs","press","jambes",["Adducteurs"],0,0,20),
 M("abduct","Machine à abducteurs","press","fessiers",["Moyen fessier","Hanches"],0,0,20),
 M("cage","Cage à squat","cage","jambes",["Quadriceps","Fessiers","Gainage"],1,0,20),
 M("squatg","Squat guidé","smith","jambes",["Quadriceps","Fessiers"],1,0,20),
 M("hipthrust","Hip thrust machine","press","fessiers",["Fessiers","Ischio-jambiers"],1,0,30),
 M("lombaires","Banc à lombaires","ab","fessiers",["Lombaires","Fessiers"],0,0,0),
 M("pecdeck","Papillon (pec deck)","press","pecs",["Pectoraux"],0,0,15),
 M("dcouche","Développé couché","bench","pecs",["Pectoraux","Triceps","Épaules"],1,0,20),
 M("dcincline","Développé couché incliné","benchinc","pecs",["Haut des pectoraux","Épaules","Triceps"],1,0,15),
 M("dcguide","Développé couché guidé","smith","pecs",["Pectoraux","Triceps"],1,0,20),
 M("dcmach","Développé pectoral machine","press","pecs",["Pectoraux","Triceps"],1,0,20),
 M("cross","Poulie vis-à-vis","pulley","pecs",["Pectoraux","Épaules"],0,0,10),
 M("depaules","Développé épaules machine","press","epaules",["Épaules","Triceps"],1,0,15),
 M("elevlat","Élévations latérales machine","press","epaules",["Épaules"],0,0,10),
 M("tirvert","Tirage vertical assis (barre du haut vers le bas)","pulley","dos",["Grand dorsal","Biceps"],1,0,25),
 M("tirhoriz","Tirage horizontal (rowing assis)","row","dos",["Dos","Biceps","Arrière d’épaules"],1,0,25),
 M("traction","Barre de traction","pullup","dos",["Grand dorsal","Biceps"],1,0,0),
 M("pullover","Pull-over machine","press","dos",["Grand dorsal","Pectoraux"],0,0,15),
 M("poulieb","Poulie basse (biceps)","pulley","bras",["Biceps","Avant-bras"],0,0,10),
 M("poulieh","Poulie haute avec barre (triceps)","pulley","bras",["Triceps"],0,0,10),
 M("curl","Curl biceps machine","press","bras",["Biceps"],0,0,10),
 M("triceps","Extension triceps machine","press","bras",["Triceps"],0,0,10),
 M("dips","Barres à dips","dips","bras",["Triceps","Pectoraux"],1,0,0),
 M("halteres","Atelier haltères","dumbbell","bras",["Bras","Épaules","Complet"],0,0,6),
 M("crunch","Machine à abdos (crunch)","ab","abdos",["Abdominaux"],0,0,10),
 M("bancabdos","Banc à abdominaux (assis / incliné)","ab","abdos",["Abdominaux"],0,0,0),
 M("romaine","Chaise romaine (appui coudes, relevés de jambes)","dips","abdos",["Abdominaux","Hanches"],0,0,0),
 M("tapis","Tapis de sol / gainage","mat","abdos",["Abdominaux","Gainage"],0,0,0),
 M("smith","Cadre guidé (Smith machine)","smith","jambes",["Quadriceps","Fessiers","Pectoraux"],1,0,20),
 M("barre","Barre olympique","barbell","jambes",["Complet"],1,0,20),
 M("kettle","Kettlebell","kettle","fessiers",["Fessiers","Gainage","Complet"],1,0,8),
 M("trx","Sangles TRX","trx","dos",["Dos","Gainage","Complet"],1,0,0),
 M("medball","Médecine-ball","ball","abdos",["Gainage","Complet"],0,0,3),
 M("rameur","Atelier rameur","rower","cardio",["Cardio","Dos","Jambes"],0,1,0),
 M("stepper","Atelier stepper","stepper","cardio",["Cardio","Fessiers","Mollets"],0,1,0),
 M("velo","Vélo","bike","cardio",["Cardio","Jambes"],0,1,0),
 M("tapisc","Tapis de course","tread","cardio",["Cardio"],0,1,0),
 M("ellip","Vélo elliptique","ellip","cardio",["Cardio","Complet"],0,1,0)
];
const CAT=Object.fromEntries(CATALOG.map(m=>[m.k,m]));
/* ---------- objectifs ---------- */
const GOALS={
 silhouette:{l:"Affiner la silhouette",emo:"✨",sets:3,r:[15,20],rest:45,n:6,cardio:10,pct:.5,d:"Charges légères, beaucoup de répétitions, peu de récupération : on enchaîne en circuit."},
 force:{l:"Gagner en force",emo:"🏋️",sets:5,r:[5,6],rest:150,n:4,cardio:0,pct:.85,poly:true,d:"Peu de répétitions, charges lourdes, longue récupération, exercices poly-articulaires."},
 volume:{l:"Gagner en volume",emo:"💪",sets:4,r:[8,12],rest:90,n:5,cardio:0,pct:.72,d:"Séries de 8 à 12 répétitions, charges moyennes à lourdes, récupération 1 min 30."},
 endurance:{l:"Endurance musculaire",emo:"🫀",sets:2,r:[20,25],rest:30,n:5,cardio:12,pct:.4,d:"Charges très légères, longues séries, cardio en échauffement."},
 forme:{l:"Remise en forme",emo:"🌱",sets:2,r:[12,15],rest:60,n:5,cardio:8,pct:.55,d:"Découverte des machines, gestes techniques et charges modérées."}
};
const ORDER={silhouette:["jambes","pecs","dos","fessiers","epaules","abdos","bras"],force:["jambes","pecs","dos","epaules","fessiers"],volume:["pecs","dos","jambes","epaules","bras","fessiers","abdos"],endurance:["jambes","dos","pecs","abdos","fessiers","epaules"],forme:["jambes","dos","pecs","abdos","fessiers","epaules"]};
/* ---------- données ---------- */
const LS="musculation_eps_v1";
function freshRoom(){return {length:30,width:4,v:2,n1:12,n2:12,slots:[]}}
function migrateRoom(o){const r=o.room;if(!r||r.v===2)return o;const ns=[];(r.slots||[]).forEach((x,i)=>{if(!x)return;ns[i<10?i:100+(i-10)]=x});
  r.slots=ns;r.n1=Math.max(12,r.n1||0);r.n2=Math.max(12,r.n2||0);r.v=2;const mv=i=>i>=10&&i<20?i+90:i;
  Object.values(o.classes||{}).forEach(c=>{(c.logs||[]).forEach(l=>{l.slot=mv(l.slot)});Object.values(c.prog||{}).forEach(pr=>(pr.items||[]).forEach(it=>{it.slot=mv(it.slot)}))});return o}
/* complète des données venant d’une ancienne version (rien n’est supprimé) */
function normData(o){o.room=Object.assign(freshRoom(),o.room);o.room.slots=o.room.slots||[];if(o.room.v!==2)delete o.room.v;o.classes=o.classes||{};
  Object.keys(o.classes).forEach(k=>{const c=o.classes[k];if(!c||typeof c!=="object"){delete o.classes[k];return}c.sessions=c.sessions||[];c.logs=(c.logs||[]).filter(Boolean);c.goals=c.goals||{};Object.keys(c.goals).forEach(p=>{if(!GOALS[c.goals[p]])delete c.goals[p]});
    Object.entries(c.prog||{}).forEach(([p,pr])=>{if(!pr||!GOALS[pr.goal]||!Array.isArray(pr.items))delete c.prog[p]});if(c.max&&typeof c.max!=="object")delete c.max});return o}
function upgrade(o){const v=o.room&&o.room.v;normData(o);o.room.v=v;migrateRoom(o);const R=o.room;R.slots.forEach((x,i)=>{if(!x)return;if(i>=100)R.n2=Math.max(R.n2||12,i-99);else R.n1=Math.max(R.n1||12,i+1)});return o}
const lab=i=>i>=200?"Ancienne machine":(i>=100?"B":"A")+((i%100)+1);
const total=()=>(S.room.n1||12)+(S.room.n2||12);
let S={room:freshRoom(),classes:{}};
try{const o=JSON.parse(EPSStore.getItem(LS)||"null");if(o&&o.room)S=upgrade(o)}catch(e){}
let DB=null,UID=null;const dirty=new Set();let flushT=null;
function saveLocal(){try{EPSStore.setItem(LS,JSON.stringify(S))}catch(e){}}
function mark(k){BC.clear();dirty.add(k);saveLocal();if(window.EPS)EPS.fileSoon();clearTimeout(flushT);flushT=setTimeout(flush,800)}
async function flush(){if(!DB||!UID){dirty.clear();return}const ks=[...dirty];dirty.clear();for(const k of ks){const ref=DB.collection("data/users/"+UID).doc("mus_"+k);const o=k==="room"?S.room:S.classes[k.slice(2)];try{if(o)await ref.set(JSON.parse(JSON.stringify(o)));else await ref.delete()}catch(e){dirty.add(k)}}}
const wt=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("t")),ms))]);
(async()=>{try{if(!window.claude||typeof claude.use!=="function")return;const db=await wt(claude.use("db"),10000);if(!db)return;const u=await wt(claude.use("user"),10000);if(!u)return;const id=await u.id();if(!id)return;
  const snap=await wt(db.collection("data/users/"+id).get(),10000);DB=db;UID=id;const mine=snap.docs.filter(d=>d.id.startsWith("mus_"));
  if(!mine.length){mark("room");Object.keys(S.classes).forEach(k=>mark("c_"+k))}else{const n={room:freshRoom(),classes:{}};mine.forEach(d=>{const v=d.data();if(!v)return;const k=d.id.slice(4);if(k==="room")n.room=v;else if(k.startsWith("c_"))n.classes[k.slice(2)]=v});S=upgrade(n);saveLocal();if(!HOST.hidden)render()}
  if(window.EPS)EPS.refresh()}catch(e){}})();
const UI={cid:null,sid:null,st:null,tab:"salle",edit:false,q:""};
function cls(){return S.classes[UI.cid]}
function ensureClass(id){if(!S.classes[id]){S.classes[id]={sessions:[],logs:[],goals:{}};mark("c_"+id)}return S.classes[id]}
function players(){const d=window.EPS?EPS.get(UI.cid):null;return ((d&&d.players)||[]).filter(p=>p.active!==false).slice().sort((a,b)=>(a.nom||"").localeCompare(b.nom||"","fr"))}
function pName(p){return p?`${p.prenom||""} ${(p.nom||"").toUpperCase()}`.trim():"?"}
function P(id){const d=window.EPS?EPS.get(UI.cid):null;return ((d&&d.players)||[]).find(p=>p.id===id)}
function cur(){const c=cls();return c&&c.sessions.find(s=>s.id===UI.sid)}
/* room.old : machines d’avant l’import d’une salle, gardées (n° 200 et plus) pour l’historique des élèves */
function slot(i){return S.room.slots[i]||(i>=200&&S.room.old&&S.room.old[i])||undefined}
function cleanRoom(r){const n=(v,a,b,d)=>Number.isFinite(+v)&&+v>0?Math.max(a,Math.min(b,+v)):d;if(!Array.isArray(r.slots))throw new Error("salle illisible");
  const o={length:n(r.length,1,200,30),width:n(r.width,1,200,4),v:2,n1:Math.round(n(r.n1,1,40,12)),n2:Math.round(n(r.n2,1,40,12)),slots:[]};
  r.slots.forEach((x,i)=>{if(!x||!CAT[x.k]||(i%100)>=40||i>=140)return;o.slots[i]={k:x.k,name:String(x.name||"").slice(0,80),kg:Number.isFinite(+x.kg)&&x.kg!=null?Math.max(0,+x.kg):CAT[x.k].kg,inc:n(x.inc,.5,50,2.5),mus:Array.isArray(x.mus)&&x.mus.length?x.mus.map(m=>String(m).slice(0,40)):null};
    if(i>=100)o.n2=Math.max(o.n2,i-99);else o.n1=Math.max(o.n1,i+1)});return o}
/* installe une salle : les exercices déjà notés suivent leur machine (même type, d’abord même nom) */
function installRoom(nr){const O=S.room,idx=o=>Object.keys(o).map(Number).filter(i=>o[i]);const prev={...(O.old||{})};O.slots.forEach((x,i)=>{if(x)prev[i]=x});
  const map={},taken=new Set(),ord=idx(prev).sort((a,b)=>a-b),free=idx(nr.slots);
  const same=[(a,b,i,j)=>i===j&&a.k===b.k&&(a.name||"")===(b.name||""),(a,b)=>a.k===b.k&&(a.name||"")===(b.name||""),(a,b)=>a.k===b.k];
  same.forEach(f=>ord.forEach(i=>{if(map[i]!=null)return;const j=free.find(j=>!taken.has(j)&&f(prev[i],nr.slots[j],i,j));if(j!=null){map[i]=j;taken.add(j)}}));
  const used=new Set();Object.values(S.classes).forEach(c=>{(c.logs||[]).forEach(l=>used.add(l.slot));Object.values(c.zz||{}).forEach(z=>(z.logs||[]).forEach(l=>used.add(l.slot)))});
  const old={};let nx=200;[...used].filter(i=>map[i]==null).sort((a,b)=>a-b).forEach(i=>{map[i]=nx;if(prev[i])old[nx]=prev[i];nx++});
  const mv=i=>map[i]!=null?map[i]:i;
  Object.entries(S.classes).forEach(([k,c])=>{(c.logs||[]).forEach(l=>{l.slot=mv(l.slot)});Object.values(c.zz||{}).forEach(z=>(z.logs||[]).forEach(l=>{l.slot=mv(l.slot)}));
    Object.values(c.skip||{}).forEach(o=>Object.keys(o).forEach(sid=>{o[sid]=o[sid].map(i=>map[i]!=null?map[i]:-1).filter(i=>i>=0)}));
    Object.entries(c.prog||{}).forEach(([p,pr])=>{const it=pr.items||[];if(it.some(x=>map[x.slot]==null||map[x.slot]>=200))delete c.prog[p];else it.forEach(x=>{x.slot=map[x.slot]})});mark("c_"+k)});
  S.room={...O,...nr};if(Object.keys(old).length)S.room.old=old;else delete S.room.old;mark("room")}
function slotInfo(i){const s=slot(i);if(!s)return null;const m=CAT[s.k]||CATALOG[0];return {...m,...s,kg:s.kg??m.kg,inc:+s.inc>0?+s.inc:2.5,mus:s.mus&&s.mus.length?s.mus:m.mus,name:s.name||m.n,i}}
const filled=()=>S.room.slots.filter(Boolean).length;
const isUnl=()=>window.EPS?EPS.isUnl():true;
document.addEventListener("eps-lock",()=>{UI.edit=false;if(UI.tab==="config"||UI.tab==="notes")UI.tab="salle";try{if(!HOST.hidden&&cls())render()}catch(e){}});
let DRG=null;
function swapSlots(a,b){const sl=S.room.slots;const t=sl[a];sl[a]=sl[b];sl[b]=t;const mv=x=>x===a?b:x===b?a:x;
  Object.entries(S.classes).forEach(([k,c])=>{(c.logs||[]).forEach(l=>{l.slot=mv(l.slot)});Object.values(c.prog||{}).forEach(pr=>(pr.items||[]).forEach(it=>{it.slot=mv(it.slot)}));
    Object.values(c.skip||{}).forEach(o=>Object.keys(o).forEach(sid=>{o[sid]=o[sid].map(mv)}));mark("c_"+k)});mark("room")}
SR.addEventListener("dragstart",e=>{const el=e.target.closest&&e.target.closest(".slot[draggable]");if(!el||!UI.edit)return;DRG=+el.dataset.i;try{e.dataTransfer.setData("text/plain",String(DRG));e.dataTransfer.effectAllowed="move"}catch(x){}el.classList.add("dragging")});
SR.addEventListener("dragover",e=>{if(DRG==null)return;const el=e.target.closest&&e.target.closest(".slot[data-i]");SR.querySelectorAll(".slot.dropover").forEach(x=>{if(x!==el)x.classList.remove("dropover")});if(!el)return;e.preventDefault();if(+el.dataset.i!==DRG)el.classList.add("dropover")});
SR.addEventListener("drop",e=>{if(DRG==null)return;const el=e.target.closest&&e.target.closest(".slot[data-i]");e.preventDefault();const a=DRG,b=el?+el.dataset.i:null;DRG=null;
  if(b==null||b===a){render();return}const ma=slotInfo(a),mb=slotInfo(b);swapSlots(a,b);render();toast(mb?`${ma.name} ⇄ ${mb.name}`:`${ma.name} déplacé en ${lab(b)}`)});
SR.addEventListener("dragend",()=>{DRG=null;SR.querySelectorAll(".dragging,.dropover").forEach(x=>x.classList.remove("dragging","dropover"))});
function toast(t){if(window.EPS_TOAST)return EPS_TOAST(t);const e=$("#toast");e.innerHTML=`<div class="toast">${esc(t)}</div>`;clearTimeout(e._t);e._t=setTimeout(()=>e.innerHTML="",2600)}
function openModal(h,wide){$("#modal").innerHTML=`<div class="ov" data-act="ov"><div class="sheet ${wide?"wide":""}" role="dialog" aria-modal="true">${h}</div></div>`}
function closeModal(){$("#modal").innerHTML=""}

/* ---------- badges ---------- */
const TICO=["","🥉","🥈","🥇"],TIER=["","bronze","argent","or"];
const BADGES=[
 {k:"first",ico:"👟",t:"Premier pas",d:"Noter son premier exercice",v:x=>x.n},
 {k:"assidu",ico:"📅",t:"Assidu",tiers:[3,6,9],unit:"séances",d:n=>`Venir à ${n} séances`,v:x=>x.sess},
 {k:"reps",ico:"🔁",t:"Machine à répétitions",tiers:[300,1000,2500],unit:"répétitions",d:n=>`Cumuler ${n} répétitions`,v:x=>x.reps},
 {k:"tonnage",ico:"🏋️",t:"Gros soulèvement",tiers:[2000,8000,20000],unit:"kg",d:n=>`Soulever ${n.toLocaleString("fr-FR")} kg au total`,v:x=>x.ton},
 {k:"explo",ico:"🧭",t:"Explorateur",tiers:[5,10,15],unit:"machines",d:n=>`Utiliser ${n} machines différentes`,v:x=>x.mach},
 {k:"tour",ico:"🗺️",t:"Tour de salle",d:"Utiliser toutes les machines de la salle",v:x=>x.allRoom?1:0},
 {k:"complet",ico:"🧩",t:"Corps complet",d:"Travailler les 7 groupes musculaires",v:x=>x.groups>=7?1:0},
 {k:"cardio",ico:"🫀",t:"Cœur solide",tiers:[30,90,180],unit:"min de cardio",d:n=>`Cumuler ${n} minutes de cardio`,v:x=>x.cmin},
 {k:"jambes",ico:"🦵",t:"Jambes de feu",tiers:[5,15,30],unit:"exercices jambes",d:n=>`Faire ${n} exercices de jambes`,v:x=>x.legs},
 {k:"haut",ico:"💪",t:"Haut du corps",tiers:[5,15,30],unit:"exercices",d:n=>`Faire ${n} exercices pectoraux, dos, épaules ou bras`,v:x=>x.upper},
 {k:"gainage",ico:"🧘",t:"Gainage d’acier",tiers:[3,10,20],unit:"exercices abdos",d:n=>`Faire ${n} exercices d’abdos ou de gainage`,v:x=>x.abs},
 {k:"intense",ico:"⚡",t:"Séance intense",d:"Faire 8 exercices dans une même séance",v:x=>x.maxDay>=8?1:0},
 {k:"courage",ico:"😤",t:"Courageux",tiers:[3,8,15],unit:"exercices difficiles",d:n=>`Terminer ${n} exercices ressentis « difficiles »`,v:x=>x.dur},
 {k:"progres",ico:"📈",t:"En progrès",d:"Augmenter la charge sur une machine",v:x=>x.prog?1:0},
 {k:"record",ico:"🚀",t:"Record",d:"Gagner 10 kg sur une même machine depuis le début",v:x=>x.rec10?1:0},
 {k:"guide",ico:"🎯",t:"Séance parfaite",tiers:[1,3,6],unit:"séances",d:n=>`Valider tous les exercices de ${n} séance${n>1?"s":""} guidée${n>1?"s":""}`,v:x=>x.perfect},
 {k:"serie",ico:"🔥",t:"Régulier",d:"Venir à 3 séances d’affilée",v:x=>x.streak>=3?1:0},
 {k:"cycle",ico:"🏆",t:"Fin de cycle",d:"Atteindre la 8e séance du cycle en ayant noté au moins 6 séances",v:x=>x.lastSessIdx>=7&&x.sess>=6?1:0},
 {k:"centurion",ico:"💯",t:"Centurion",tiers:[100,200,350],unit:"répétitions en une séance",d:n=>`Faire ${n} répétitions dans une même séance`,v:x=>x.dayReps},
 {k:"titan",ico:"🐘",t:"Titan du jour",tiers:[1000,2500,5000],unit:"kg en une séance",d:n=>`Soulever ${n.toLocaleString("fr-FR")} kg dans une même séance`,v:x=>x.dayTon},
 {k:"toutatout",ico:"🎪",t:"Touche-à-tout",tiers:[4,6,8],unit:"machines en une séance",d:n=>`Utiliser ${n} machines différentes dans une même séance`,v:x=>x.dayMach},
 {k:"equilibre",ico:"⚖️",t:"Équilibré",tiers:[3,5,7],unit:"groupes musculaires en une séance",d:n=>`Travailler ${n} groupes musculaires dans une même séance`,v:x=>x.dayGroups},
 {k:"briseur",ico:"💥",t:"Briseur de records",tiers:[1,5,15],unit:"records battus",d:n=>`Battre ${n} fois son record de charge`,v:x=>x.recs}
];
const BUNITS=BADGES.reduce((a,b)=>a+(b.tiers?b.tiers.length:1),0);
const BC=new Map();
function mstats(stId){const key=UI.cid+"|"+stId+"|"+cls().logs.length+"|"+filled();if(BC.has(key))return BC.get(key);
  const c=cls();const L=c.logs.filter(l=>l.st===stId).sort((a,b)=>a.ts-b.ts);const sids=new Set(L.map(l=>l.sid));
  const x={n:L.length,sess:sids.size,reps:0,ton:0,mach:0,groups:0,cmin:0,legs:0,upper:0,abs:0,maxDay:0,dur:0,prog:false,rec10:false,perfect:0,streak:0,allRoom:false,lastSessIdx:-1};
  const ms=new Set(),gs=new Set(),first={},per={};
  L.forEach(l=>{const m=slotInfo(l.slot);const g=m?m.g:"";if(!l.min){x.reps+=(l.sets||0)*(l.reps||0);x.ton+=(l.sets||0)*(l.reps||0)*(l.kg||0)}else x.cmin+=l.min;
    if(m){ms.add(l.slot);if(g!=="cardio")gs.add(g)}if(g==="jambes"||g==="fessiers")x.legs++;if(["pecs","dos","epaules","bras"].includes(g))x.upper++;if(g==="abdos")x.abs++;if(l.feel==="dur")x.dur++;
    per[l.sid]=(per[l.sid]||0)+1;if(!l.min&&l.kg){if(first[l.slot]==null)first[l.slot]=l.kg;else{if(l.kg>first[l.slot])x.prog=true;if(l.kg-first[l.slot]>=10)x.rec10=true}}});
  const D=ptsRaw(stId);x.recs=D.recs;x.dayReps=x.dayTon=x.dayMach=x.dayGroups=0;Object.values(D.days).forEach(d=>{x.dayReps=Math.max(x.dayReps,d.reps);x.dayTon=Math.max(x.dayTon,d.ton);x.dayMach=Math.max(x.dayMach,d.mach.size);x.dayGroups=Math.max(x.dayGroups,d.grp.size)});
  x.mach=ms.size;x.groups=gs.size;x.maxDay=Math.max(0,...Object.values(per));
  const room=S.room.slots.map((s,i)=>s?i:null).filter(i=>i!==null);x.allRoom=room.length>=5&&room.every(i=>ms.has(i));
  x.perfect=((c.perfect||{})[stId]||[]).length;
  let st=0,best=0;c.sessions.forEach((se,i)=>{if(sids.has(se.id)){st++;best=Math.max(best,st);x.lastSessIdx=i}else if(se.closed)st=0});x.streak=best;
  BC.set(key,x);return x}
function mbadges(stId){const x=mstats(stId);return BADGES.map(b=>{const v=b.v(x);let level=0,next=null;if(b.tiers){b.tiers.forEach((t,i)=>{if(v>=t)level=i+1});next=b.tiers[level]??null}else level=v>=1?1:0;
  return {...b,val:v,level,got:level>0,next,desc:b.tiers?(next!=null?b.d(next)+(level?` (palier ${TIER[level+1]})`:""):"Niveau or atteint !"):b.d}})}
function bunits(stId){return mbadges(stId).reduce((a,b)=>a+b.level,0)}
function bicons(stId,max){const bl=mbadges(stId).filter(b=>b.got);const sh=max?bl.slice(0,max):bl;return sh.map(b=>`<span class="bi" title="${esc(b.t+(b.tiers?" "+TIER[b.level]:""))}">${b.ico}${b.tiers?`<sup>${TICO[b.level]}</sup>`:""}</span>`).join("")+(max&&bl.length>max?`<span class="bmore">+${bl.length-max}</span>`:"")}
function blevels(stId){return Object.fromEntries(mbadges(stId).map(b=>[b.k,b.level]))}
function badgeCheck(stId,before){BC.clear();const nb=mbadges(stId).filter(b=>b.level>(before[b.k]||0));if(!nb.length)return;const b=nb[0];if(window.EPS_CONFETTI)EPS_CONFETTI();setTimeout(()=>window.EPS_SND&&EPS_SND("badge"),300);
  toast(`🏅 ${pName(P(stId))} gagne le badge ${b.ico} ${b.t}${b.tiers?" "+TIER[b.level]:""}${nb.length>1?` (+${nb.length-1} autre${nb.length>2?"s":""})`:""} !`)}
/* ---------- points et classement : recalculés d’après les exercices notés (rien à stocker) ---------- */
const PTD=[["ex","✅ Exercice noté",2],["reps","🔁 Toutes les 10 répétitions",1],["ton","🏋️ Tous les 200 kg soulevés",1],["card","🫀 Toutes les 2 minutes de cardio",1],["neuf","🧭 Machine utilisée pour la première fois du cycle",10],["div","🧩 Groupe musculaire différent travaillé dans la séance",3],["rec","📈 Record personnel de charge battu sur une machine",10],["parf","🎯 Séance guidée entièrement terminée",15],["badge","🏅 Badge ou palier de badge gagné",5],["bp","➕ Point ＋/− donné par l’enseignant",5]];
const PMAX=3; /* passages comptés par machine et par séance */
const ptCfg=()=>{const u=S.room.pts||{};return Object.fromEntries(PTD.map(([k,,d])=>[k,Number.isFinite(u[k])?u[k]:d]))};
function ptsRaw(stId){const key="raw|"+UI.cid+"|"+stId;if(BC.has(key))return BC.get(key);
  const c=cls(),days={},seen=new Set(),best={};let recs=0;
  c.logs.filter(l=>l.st===stId).sort((a,b)=>a.ts-b.ts).forEach(l=>{const m=slotInfo(l.slot),mk=m?m.k+"|"+m.name:"?"+l.slot;
    const d=days[l.sid]=days[l.sid]||{ex:0,reps:0,ton:0,card:0,neuf:0,rec:0,mach:new Set(),grp:new Set(),cnt:{},rk:new Set()};
    d.cnt[mk]=(d.cnt[mk]||0)+1;d.mach.add(mk);if(m)d.grp.add(m.g);
    if(!seen.has(mk)){seen.add(mk);d.neuf++}
    if(d.cnt[mk]<=PMAX){d.ex++;if(l.min)d.card+=l.min;else{d.reps+=(l.sets||0)*(l.reps||0);d.ton+=(l.sets||0)*(l.reps||0)*(l.kg||0)}}
    if(!l.min&&l.kg>0){const rk=mk+"|"+(l.var||"");if(best[rk]==null)best[rk]=l.kg;else if(l.kg>best[rk]){best[rk]=l.kg;if(!d.rk.has(rk)){d.rk.add(rk);d.rec++;recs++}}}});
  const r={days,recs};BC.set(key,r);return r}
/* sid : points de cette séance ; sans sid : points du cycle (avec les badges) */
function ptsDetail(stId,sid){const K=ptCfg(),D=ptsRaw(stId).days,c=cls(),o=Object.fromEntries(PTD.map(x=>[x[0],0]));
  Object.entries(D).forEach(([s,d])=>{if(sid&&s!==sid)return;o.ex+=d.ex*K.ex;o.reps+=Math.floor(d.reps/10)*K.reps;o.ton+=Math.floor(d.ton/200)*K.ton;o.card+=Math.floor(d.card/2)*K.card;o.neuf+=d.neuf*K.neuf;o.div+=d.grp.size*K.div;o.rec+=d.rec*K.rec});
  const pf=((c.perfect||{})[stId]||[]).filter(s=>!sid||s===sid).length;o.parf=pf*K.parf;
  o.bp=((c.bp||{})[stId]||[]).filter(e=>!sid||e.sid===sid).reduce((a,e)=>a+(+e.pts||0),0)*K.bp;
  if(!sid)o.badge=bunits(stId)*K.badge;return o}
function ptsOf(stId,sid){const key="pts|"+UI.cid+"|"+stId+"|"+(sid||"");if(BC.has(key))return BC.get(key);const v=Math.max(0,Math.round(Object.values(ptsDetail(stId,sid)).reduce((a,b)=>a+b,0)));BC.set(key,v);return v}
function ranking(sid){const L=players().map(p=>({p,v:ptsOf(p.id,sid),u:bunits(p.id)})).sort((a,b)=>b.v-a.v||b.u-a.u||(a.p.nom||"").localeCompare(b.p.nom||"","fr"));
  L.forEach((x,i)=>{x.r=!x.v?0:i&&L[i-1].v===x.v?L[i-1].r:i+1});return L}
const RK=r=>r===0?"–":r<=3?TICO[4-r]:r;
/* le badge le plus proche d’être gagné */
function nextBadge(stId){return mbadges(stId).filter(b=>b.tiers&&b.next!=null).map(b=>({b,p:b.val/b.next})).sort((a,b)=>b.p-a.p)[0]||null}
function nextHtml(stId){const n=nextBadge(stId);if(!n)return"";return `<div class="nbdg">🎯 Prochain badge : <b>${n.b.ico} ${esc(n.b.t)} ${TICO[n.b.level+1]}</b> · plus que ${fmtN(Math.ceil(n.b.next-n.b.val))} ${esc(n.b.unit)}<span class="bar"><i style="width:${Math.min(100,Math.round(n.p*100))}%"></i></span></div>`}
function openPts(){const K=ptCfg(),sel=P(UI.st),D=sel?ptsDetail(sel.id):null;
  openModal(`<div class="sh"><h2>🏆 Points et badges</h2><button class="x" data-act="close">✕</button></div>
   <div class="ptgrid"><section><h3 class="sub">Comment gagner des points ?</h3><table class="tb"><tr><th>Action</th><th>Points</th>${sel?`<th>${esc(sel.prenom||pName(sel))}</th>`:""}</tr>${PTD.map(([k,l])=>`<tr><td>${l}</td><td><b>${K[k]>0?"+":""}${fmtN(K[k],1)}</b></td>${D?`<td>${fmtN(D[k])}</td>`:""}</tr>`).join("")}${sel?`<tr><td><b>Total du cycle</b></td><td></td><td><b>${ptsOf(sel.id)}</b></td></tr>`:""}</table>
   <p class="small muted">Au maximum ${PMAX} passages par machine comptent dans une séance : change de machine pour gagner plus ! Les records se battent contre soi-même. La charge maximale testée ne donne pas de points.</p>
   <button class="btn sm" data-act="ptcfg">⚙️ Régler les points 🔒</button></section>
   <section><h3 class="sub">🏅 ${BUNITS} badges à gagner</h3><div class="mbadges">${(sel?mbadges(sel.id):BADGES.map(b=>({...b,level:0,got:true}))).map(b=>`<div class="mb ${b.got?"got":""}"><span class="mbi">${b.ico}${sel&&b.tiers&&b.level?`<sup>${TICO[b.level]}</sup>`:""}</span><div><b>${esc(b.t)}</b><span>${esc(sel?b.desc:b.tiers?b.d(b.tiers[0])+" ("+b.tiers.map(x=>fmtN(x)).join(" / ")+")":b.d)}</span></div></div>`).join("")}</div></section></div>`,true)}
function openPtCfg(){const K=ptCfg();openModal(`<div class="sh"><h2>⚙️ Points du classement</h2><button class="x" data-act="close">✕</button></div><p class="small muted">Mets 0 pour ne pas compter une action. Le classement est recalculé aussitôt, y compris pour les séances passées.</p>
   <div class="ptform">${PTD.map(([k,l])=>`<label><span>${l}</span><input type="number" min="0" max="100" step="1" data-pt="${k}" value="${K[k]}"></label>`).join("")}</div><div class="actions"><button class="btn ghost" data-act="ptreset">Valeurs d’origine</button><button class="btn primary" data-act="ptsave">Enregistrer</button></div>`)}
/* ---------- calcul des séances ---------- */
function lastLog(stId,slotI){const c=cls();return c.logs.filter(l=>l.st===stId&&l.slot===slotI).sort((a,b)=>b.ts-a.ts)[0]}
function progCount(stId){const c=cls();return new Set(c.logs.filter(l=>l.st===stId&&l.prog).map(l=>l.sid)).size}
const rStep=(v,st)=>{st=+st>0?+st:2.5;return Math.max(0,Math.round(Math.round(v/st)*st*100)/100)};
function capab(stId,k){const c=cls();let best=null,last=null;
  c.logs.filter(l=>l.st===stId&&!l.min).forEach(l=>{const m=slotInfo(l.slot);if(!m||m.k!==k)return;if(!last||l.ts>last.ts)last=l;
    const e=(l.kg||0)*(1+(l.reps||0)/30)*(l.feel==="dur"?.95:l.feel==="facile"?1.05:1);const sc=l.kg>0?e:(l.reps||0);if(!best||sc>best.sc)best={sc,e,l}});return best?{...best,last}:null}
/* ---------- charge maximale : c.max[élève][machine|exercice] = [{kg,ts,sid}…], la dernière compte ---------- */
const canMax=m=>!!m&&!m.cardio;
/* machine au poids du corps : le max est un lest, il ne sert pas à calculer les charges proposées */
const useMax=m=>canMax(m)&&(m.kg>0||(CAT[m.k]||{}).kg>0);
/* charge maximale sur 1 répétition estimée d’après 1, 2 ou 3 répétitions : formule de Brzycki, arrondie au 0,5 kg inférieur */
const est1=(w,r)=>r>1?Math.floor(w*36/(37-r)*2+1e-9)/2:Math.round(w*100)/100;
function maxOpen(){const h=maxHist(UI.st,slotInfo(LOG.slot).k,LOG.var),x=h[h.length-1];LOG.mxkg=x?(x.w||x.kg):"";LOG.mxr=x&&x.r||1}
const mxKey=(k,v)=>k+"|"+(v||"");
function maxHist(stId,k,v){return ((cls().max||{})[stId]||{})[mxKey(k,v)]||[]}
/* sans exercice précisé sur une machine à plusieurs exercices : la plus petite charge maximale (prudence) */
function maxOf(stId,k,v){if(v||!VARS[k]){const h=maxHist(stId,k,v);return h[h.length-1]||null}
  return VARS[k].map(x=>maxOf(stId,k,x[0])).filter(Boolean).sort((a,b)=>a.kg-b.kg)[0]||null}
const pctKg=(mx,pct,st)=>{const k=rStep(mx*pct,st);return k>0?Math.min(k,mx):Math.min(st,mx)};
function fromMax(stId,m,goalK,v){if(!useMax(m))return null;const mx=maxOf(stId,m.k,v);if(!mx)return null;const g=GOALS[goalK]||GOALS.forme,st=m.inc||2.5;
  const n=cls().logs.filter(l=>l.st===stId&&!l.min&&l.ts>mx.ts&&(slotInfo(l.slot)||{}).k===m.k&&(!v||l.var===v)).reduce((a,l)=>a+(l.feel==="facile"?1:l.feel==="dur"?-1:0),0);
  const adj=Math.max(-3,Math.min(3,n));const base=pctKg(mx.kg,g.pct,st);let kg=base;
  if(adj>0)kg=Math.max(base,Math.min(base+adj*st,rStep(Math.floor(mx.kg*.95/st)*st,st)));else if(adj<0)kg=Math.max(Math.min(st,base),base+adj*st);
  kg=Math.round(kg*100)/100;const up=kg>base;
  return {kg,pm:Math.round(kg/mx.kg*100),trend:up?"up":"",why:`${up?`↑ +${fmtN(kg-base,1)} kg : c’était facile · `:kg<base?`↓ −${fmtN(base-kg,1)} kg : c’était dur · `:""}${Math.round(kg/mx.kg*100)} % de ta charge maximale (${fmtN(mx.kg,1)} kg)`}}
/* la séance guidée en cours suit la nouvelle charge maximale (sauf exercices déjà faits) */
function syncProg(stId,k){const c=cls(),pr=curProg(stId);if(!pr)return;const done=new Set(c.logs.filter(l=>l.sid===UI.sid&&l.st===stId&&l.prog).map(l=>l.slot));
  pr.items.forEach(x=>{const m=slotInfo(x.slot);if(!m||x.cardio||m.k!==k||done.has(x.slot))return;const f=fromMax(stId,m,pr.goal);if(f)Object.assign(x,f);else if(x.pm!=null){const y=propose(stId,pr.goal,pr.variant).find(z=>z.slot===x.slot);delete x.pm;x.trend="";if(y)Object.assign(x,{kg:y.kg,why:y.why,trend:y.trend||""});else{x.kg=m.kg;x.why="charge de découverte (à ajuster)"}}})}
function cardioCap(stId,k){const c=cls();let mx=0,last=null;c.logs.filter(l=>l.st===stId&&l.min&&!l.str).forEach(l=>{const m=slotInfo(l.slot);if(!m||m.k!==k)return;mx=Math.max(mx,l.min);if(!last||l.ts>last.ts)last=l});return mx?{mx,last}:null}
/* ---------- taille, poids, IMC : c.body[élève]=[{cm,kg,ts}…], le dernier compte ----------
   Avant 18 ans, l’IMC se lit selon l’âge et le sexe : seuils IOTF (Cole) de 10 à 18 ans, équivalents de 18,5 et 25 à l’âge adulte. */
const IOTF={G:{lo:[14.64,14.97,15.35,15.84,16.41,16.98,17.54,18.05,18.5],hi:[19.84,20.55,21.22,21.91,22.62,23.29,23.90,24.46,25]},
  F:{lo:[14.61,15.05,15.62,16.26,16.88,17.45,17.91,18.25,18.5],hi:[19.86,20.74,21.68,22.58,23.34,23.94,24.37,24.70,25]}};
function bodyOf(id){const L=(cls().body||{})[id],b=L&&L[L.length-1];if(!b||!(b.cm>0)||!(b.kg>0))return null;const h=b.cm/100,imc=b.kg/h/h,p=P(id)||{};
  const d=p.naissance?new Date(p.naissance):null;let age=d&&!isNaN(d)?(b.ts-d.getTime())/31557600000:null;if(!(age>=9&&age<100))age=null;
  let z="",hi=25;if(age!=null){const at=k=>{const x=Math.max(0,Math.min(8,age-10)),i=Math.floor(x),j=Math.min(8,i+1);const v=s=>IOTF[s][k][i]+(IOTF[s][k][j]-IOTF[s][k][i])*(x-i);return p.sexe==="F"||p.sexe==="G"?v(p.sexe):(v("F")+v("G"))/2};
    hi=at("hi");z=imc<at("lo")?"bas":imc>=hi?"haut":"moy"}
  const ref=Math.min(b.kg,hi*h*h);return {...b,imc,age,z,fac:Math.max(.6,Math.min(1.3,ref/60))}}
const BZ={bas:"en dessous des repères de ton âge",moy:"dans les repères de ton âge",haut:"au-dessus des repères de ton âge"};
function openBody(){const p=P(UI.st);if(!p)return;const b=bodyOf(p.id),show=b&&(isUnl()||UI.bodyJust===p.id);
  openModal(`<div class="sh"><h2>📏 Taille et poids de ${esc(pName(p))}</h2><button class="x" data-act="close">✕</button></div>
   ${b&&!show?`<p class="small muted">Déjà renseigné le ${new Date(b.ts).toLocaleDateString("fr-FR")}. Les valeurs sont cachées ; tu peux en noter de nouvelles.</p>`:""}
   <div class="formgrid bodyf"><label class="f">Taille (cm)<input type="number" id="bdCm" min="100" max="230" step="1" inputmode="numeric" value="${show?b.cm:""}" data-chg="body"></label><label class="f">Poids (kg)<input type="number" id="bdKg" min="20" max="200" step="0.5" inputmode="decimal" value="${show?b.kg:""}" data-chg="body"></label></div>
   <div class="sumup" id="bdImc">IMC : ${show?fmtN(b.imc,1):"–"}</div>
   ${show?`<p class="small muted">${b.z?`Ton IMC est ${BZ[b.z]}. `:"Sans date de naissance, l’IMC ne peut pas être situé par rapport à ton âge. "}C’est un simple repère : il ne distingue pas le muscle de la graisse et ne remplace pas l’avis d’un médecin.</p>`:""}
   <p class="small muted">🔒 Facultatif. Ces données ne s’affichent ni dans le classement ni sur le plan de la salle ; elles servent à adapter les séances proposées.</p>
   <div class="actions">${b?`<button class="btn ghost danger" data-act="bddel">🗑 Effacer</button>`:""}<button class="btn ghost" data-act="close">Fermer</button><button class="btn primary" data-act="bdsave">Enregistrer</button></div>`)}
const bdRead=()=>{const n=s=>parseFloat(String(SR.querySelector(s).value).replace(",","."));return {cm:n("#bdCm"),kg:n("#bdKg")}};
const bdOk=x=>x.cm>=100&&x.cm<=230&&x.kg>=20&&x.kg<=200;
function propose(stId,goalK,variant){
  const B=bodyOf(stId);const g={...GOALS[goalK]};let avail=S.room.slots.map((s,i)=>s?slotInfo(i):null).filter(Boolean);
  if(B&&B.z==="haut"){g.rest+=15;const ok=avail.filter(m=>!["traction","dips","romaine","trx"].includes(m.k));if(ok.filter(m=>!m.cardio).length>=g.n)avail=ok;
    const soft=avail.filter(m=>!m.cardio||!["tapisc","stepper"].includes(m.k));if(soft.some(m=>m.cardio))avail=soft;if(g.cardio)g.cardio+=2}
  else if(B&&B.z==="bas"&&g.cardio)g.cardio=Math.max(5,Math.round(g.cardio*.7));if(!avail.length)return [];
  const done=progCount(stId);const c0=cls();const cs0=cur();const prevL=c0.logs.filter(l=>l.st===stId&&l.sid!==cs0.id);const lastSid=prevL.length?prevL.slice().sort((a,b)=>b.ts-a.ts)[0].sid:null;const prev=new Set(prevL.filter(l=>l.sid===lastSid).map(l=>l.slot));const nS=new Set(prevL.map(l=>l.sid)).size;const rot=done+nS+(variant||0)*3;const plan=[];const used=new Set();
  const cardio=avail.filter(m=>m.cardio);if(g.cardio&&cardio.length){const cf=cardio.filter(m=>!prev.has(m.i));const cp=cf.length?cf:cardio;const m=cp[rot%cp.length];plan.push(mk(m,true));used.add(m.i)}
  const order=ORDER[goalK];let gi=0,guard=0;
  while(plan.filter(x=>!x.cardio).length<g.n&&guard<80){guard++;const grp=order[(gi+rot)%order.length];gi++;
    let cands=avail.filter(m=>!m.cardio&&!used.has(m.i)&&m.g===grp);if(g.poly&&cands.some(m=>m.poly))cands=cands.filter(m=>m.poly);{const fr=cands.filter(m=>!prev.has(m.i));if(fr.length)cands=fr}
    if(!cands.length)continue;const m=cands[(rot+gi+(variant||0))%cands.length];plan.push(mk(m,false));used.add(m.i)}
  if(plan.filter(x=>!x.cardio).length<g.n)avail.filter(m=>!m.cardio&&!used.has(m.i)).slice(0,g.n-plan.filter(x=>!x.cardio).length).forEach(m=>{plan.push(mk(m,false));used.add(m.i)});
  return plan;
  function mk(m,isC){const extraSet=Math.min(1,Math.floor(done/3));let trend="";
    if(isC){const cc=cardioCap(stId,m.k);const min=cc?Math.min(30,(cc.last.feel==="dur"?cc.last.min:cc.mx+(B&&B.z==="bas"?0:2))):g.cardio;return {slot:m.i,cardio:true,min,why:cc?`ton record : ${cc.mx} min`:"échauffement"}}
    const span=g.r[1]-g.r[0];let reps=g.r[0]+Math.min(span,Math.round(span*Math.min(1,done/4)));if(done>=4&&nS%2)reps=g.r[0]+Math.round(span/2);
    {const f=fromMax(stId,m,goalK);if(f)return {slot:m.i,sets:g.sets+(goalK==="force"?0:extraSet),reps,rest:g.rest,...f}}
    const cap=capab(stId,m.k);let kg,why;
    if(cap&&cap.l.kg>0){const st=m.inc||2.5,stT=fmtN(st,1);kg=rStep(cap.e/(1+reps/30),st);const L=cap.last;let tw="";
      const H=c0.logs.filter(l=>l.st===stId&&!l.min&&l.kg>0&&(slotInfo(l.slot)||{}).k===m.k).sort((a,b)=>b.ts-a.ts);
      if(L&&L.feel==="facile"){kg=rStep(Math.max(kg,L.kg||0)+st,st);tw=`↑ +${stT} kg : c’était facile la dernière fois`}
      else if(L&&L.feel==="dur"){kg=rStep(Math.min(kg,L.kg),st);tw="= même charge : c’était dur la dernière fois"}
      else if(H.length>=2&&H[1].feel!=="dur"&&kg<=H[0].kg){kg=rStep(H[0].kg+st,st);tw=`↑ +${stT} kg : deux séances réussies`}
      kg=Math.max(st,kg);if(tw[0]==="↑")trend="up";
      why=(tw?tw+" · ":"")+`d’après ton meilleur passage : ${cap.l.sets}×${cap.l.reps} à ${fmtN(cap.l.kg,1)} kg`}
    else if(cap){kg=0;const best=cap.l.reps||0;why=`ton meilleur : ${best} répétitions`;return {slot:m.i,sets:g.sets+(goalK==="force"?0:extraSet),reps:Math.max(3,Math.min(g.r[1],best+(cap.last.feel==="dur"?0:1))),kg:0,rest:g.rest,why}}
    else{kg=m.kg?Math.max(m.inc||2.5,rStep(m.kg*Math.min(1,g.pct/0.6)*(B?B.fac*(B.z==="bas"?.85:1):1),m.inc)):0;why=`première fois : charge de découverte${B&&m.kg?" adaptée à ton gabarit":""} (à ajuster)`}
    return {slot:m.i,sets:g.sets+(goalK==="force"?0:extraSet),reps,kg,rest:g.rest,why,trend}}
}
/* ---------- défis et badges de classe ----------
   c.cbad["défi|palier"]={n,ts,sid} : badges obtenus ; c.cobj[défi]=[3 paliers] : objectifs modifiés ; c.cdef=[{id,t,k,n,ts}] : défis ajoutés (comptés depuis leur création) */
const CD=[
 {k:"ton",ico:"🏋️",t:"Tonnes ensemble",u:"kg",tiers:[5000,20000,60000],v:L=>L.reduce((a,l)=>a+(l.min?0:(l.sets||0)*(l.reps||0)*(l.kg||0)),0)},
 {k:"reps",ico:"🔁",t:"Répétitions en chaîne",u:"répétitions",tiers:[1000,5000,15000],v:L=>L.reduce((a,l)=>a+(l.min?0:(l.sets||0)*(l.reps||0)),0)},
 {k:"ex",ico:"✅",t:"Classe active",u:"exercices",tiers:[50,200,600],v:L=>L.length},
 {k:"min",ico:"🫀",t:"Grand cœur",u:"min de cardio",tiers:[60,240,720],v:L=>Math.round(L.reduce((a,l)=>a+(l.min||0),0)*10)/10},
 {k:"mach",ico:"🧭",t:"Toute la salle",u:"machines",auto:()=>filled(),v:L=>new Set(L.filter(l=>l.slot<200&&slot(l.slot)).map(l=>l.slot)).size},
 {k:"tous",ico:"🤝",t:"Tous ensemble",u:"élèves",auto:()=>players().length,v:L=>{const ok=new Set(players().map(p=>p.id));return new Set(L.map(l=>l.st).filter(x=>ok.has(x))).size}}];
const cTiers=d=>{if(d.auto){const n=d.auto();return n>0?[...new Set([Math.ceil(n/3),Math.ceil(n*2/3),n])]:[]}const o=(cls().cobj||{})[d.k];return Array.isArray(o)&&o.length===3&&o.every(x=>x>0)?o:d.tiers};
const cQty=(v,u)=>u==="kg"&&v>=1000?fmtN(Math.ceil(v/10)/100,2)+" t":fmtN(Math.ceil(v))+" "+u;
/* tous les défis avec leur avancement ; next : prochain objectif à atteindre */
function cDefis(){const c=cls(),B=c.cbad||{};
  const A=CD.map(d=>{const v=d.v(c.logs),T=cTiers(d),lv=T.filter((n,i)=>B[d.k+"|"+(i+1)]).length,i=T.findIndex(n=>v<n);return {id:d.k,ico:d.ico,t:d.t,u:d.u,v,T,lv,next:i<0?null:T[i],ni:i}});
  (c.cdef||[]).forEach(x=>{const d=CD.find(y=>y.k===x.k);if(!d)return;const v=d.v(c.logs.filter(l=>l.ts>=x.ts));A.push({id:"x"+x.id,ico:"⭐",t:x.t,u:d.u,v,T:[x.n],lv:B["x"+x.id+"|1"]?1:0,next:v<x.n?x.n:null,ni:0,own:x.id})});return A}
const CPOP=[];
function cCheck(){const c=cls();if(!c||!cur())return;const first=!c.cbad,B=c.cbad||{};let ch=first;
  const N=[];cDefis().forEach(d=>d.T.forEach((n,i)=>{const k=d.id+"|"+(i+1);if(B[k]){if(d.v<B[k].n){delete B[k];ch=true}}else if(d.v>=n){B[k]={n,ts:Date.now(),sid:UI.sid};ch=true;N.push({d,i,n})}}));
  Object.keys(B).forEach(k=>{if(k[0]==="x"&&!(c.cdef||[]).some(x=>k==="x"+x.id+"|1")){delete B[k];ch=true}});
  if(!ch)return;c.cbad=B;mark("c_"+UI.cid);if(first)return;N.forEach(x=>CPOP.push({...x,cid:UI.cid}));if(N.length)setTimeout(cPop,900)}
function cPop(){const b=SR.querySelector(".esc-body");if(!CPOP.length||b.querySelector(".cpop"))return;if(HOST.hidden){CPOP.length=0;return}const x=CPOP.shift();
  if(x.cid!==UI.cid||!(cls().cbad||{})[x.d.id+"|"+(x.i+1)]){cPop();return}
  const last=x.d.T.length===1?3:x.i+1,o=document.createElement("div");o.className="cpop";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Défi de classe réussi");
  o.innerHTML=`<div class="cpop-b"><div class="cpop-k">Défi de classe réussi !</div><div class="cpop-i">${x.d.ico}<sup>${TICO[last]}</sup></div><h2>${esc(x.d.t)}</h2><p>${esc(EPS.name(UI.cid))} gagne un <b>badge collectif${x.d.T.length>1?" "+TIER[last]:""}</b></p><div class="cpop-n">${cQty(x.n,x.d.u)}</div><p class="small muted">Bravo à toute la classe !</p><button class="btn primary">🎉 Bravo !</button></div>`;
  const close=()=>{o.remove();setTimeout(cPop,250)};o.querySelector("button").onclick=close;o.addEventListener("click",e=>{if(e.target===o)close()});o.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}});
  b.appendChild(o);o.querySelector("button").focus();if(window.EPS_CONFETTI)EPS_CONFETTI();window.EPS_SND&&EPS_SND("badge")}
const cBar=(v,n)=>`<span class="bar"><i style="width:${Math.min(100,Math.round(100*v/n))}%"></i></span>`;
function cBadges(){return cDefis().filter(d=>d.lv).map(d=>`<span class="bi" title="Badge de classe : ${esc(d.t)}">${d.ico}<sup>${TICO[d.T.length===1?3:d.lv]}</sup></span>`).join("")}
function cLine(){const A=cDefis().filter(d=>d.next!=null).sort((a,b)=>b.v/b.next-a.v/a.next),d=A.find(x=>x.own)||A[0];
  return `<div class="cline"><b>🎯 Défi de classe</b>${d?`<span class="cl-t">${d.ico} ${esc(d.t)}</span>${cBar(d.v,d.next)}<span class="cl-n">encore <b>${cQty(d.next-d.v,d.u)}</b></span>`:`<span class="cl-t">Tous les défis sont réussis !</span>`}<span class="cl-b">${cBadges()}</span><button class="btn sm" data-act="objtog" aria-pressed="${objOn()}">📊 Objectifs</button></div>`}
let OBJ=null;const objOn=()=>{if(OBJ==null)try{OBJ=EPSStore.getItem("musc.obj")==="1"}catch(e){OBJ=false}return OBJ};
/* panneau latéral : ce qu’il manque à la classe, puis à l’élève choisi */
function objPanel(){const s=P(UI.st);const row=(ico,t,v,n,u,q,cl)=>`<li class="${cl||""}"><div><b>${ico} ${esc(t)}</b><span>encore <strong>${q}</strong></span></div>${cBar(v,n)}<small>${u==="kg"?cQty(v,u)+" / "+cQty(n,u):fmtN(v)+" / "+fmtN(n)+" "+esc(u)}</small></li>`;
  const D=cDefis(),by=(a,b)=>b.v/b.next-a.v/a.next,todo=D.filter(d=>d.next!=null).sort(by),fin=D.filter(d=>d.next==null&&d.T.length);
  const me=s?mbadges(s.id).filter(b=>b.tiers&&b.next!=null).sort(by):[];
  return `<aside class="objp"><div class="objh"><b>📊 Objectifs</b><button class="btn sm" data-act="cdcfg" title="Régler les défis (code enseignant)">⚙️</button><button class="x" data-act="objtog" aria-label="Fermer le panneau">✕</button></div>
   <h4>👥 La classe</h4><ul>${todo.map(d=>row(d.ico,d.t+(d.T.length>1?" "+TICO[d.ni+1]:""),d.v,d.next,d.u,cQty(d.next-d.v,d.u),d.own?"own":"")).join("")}${fin.map(d=>`<li class="fin"><b>${d.ico} ${esc(d.t)}</b> <span>✔ réussi</span></li>`).join("")}</ul>
   <h4>${s?"🧍 "+esc(pName(s)):"🧍 Élève"}</h4>${s?`<ul>${me.map(b=>row(b.ico,b.t+" "+TICO[b.level+1],b.val,b.next,b.unit,fmtN(Math.ceil(b.next-b.val))+" "+esc(b.unit))).join("")}</ul>`:`<p class="small muted">Choisis un élève pour voir ce qu’il lui manque.</p>`}</aside>`}
function openCD(){const c=cls();openModal(`<div class="sh"><h2>🎯 Défis de la classe</h2><button class="x" data-act="close">✕</button></div>
  <h3 class="sub">Ajouter un défi</h3><div class="formgrid"><label class="f">Nom du défi<input type="text" id="cdT" maxlength="40" placeholder="ex. 10 tonnes avant Noël"></label><label class="f">On compte<select id="cdK">${CD.filter(d=>!d.auto).map(d=>`<option value="${d.k}">${d.ico} ${d.u==="kg"?"kg soulevés":d.u}</option>`).join("")}</select></label><label class="f">Objectif<input type="number" id="cdN" min="1" step="1" placeholder="ex. 10000"></label></div><div class="actions"><button class="btn primary" data-act="cdadd">＋ Ajouter</button></div>
  ${(c.cdef||[]).map(x=>{const d=CD.find(y=>y.k===x.k);return `<div class="lrow"><span class="ln"><b>⭐ ${esc(x.t)}</b><span class="small muted">${d?cQty(x.n,d.u):""}</span></span><button class="btn sm ghost danger" data-act="cddel" data-id="${x.id}">Supprimer</button></div>`}).join("")}
  <h3 class="sub">Objectifs des défis permanents (bronze, argent, or)</h3><div class="cdg">${CD.filter(d=>!d.auto).map(d=>`<label>${d.ico} ${d.t} (${d.u})</label>${cTiers(d).map((n,i)=>`<input type="number" min="1" data-cd="${d.k}" data-i="${i}" value="${n}" aria-label="${d.t} ${TIER[i+1]}">`).join("")}`).join("")}</div>
  <p class="small muted">« Toute la salle » et « Tous ensemble » s’adaptent au nombre de machines et d’élèves. Un badge déjà gagné reste acquis si tu changes les objectifs.</p>
  <div class="actions"><button class="btn ghost" data-act="cdreset">Objectifs d’origine</button><button class="btn primary" data-act="cdsave">Enregistrer les objectifs</button></div>`,true)}
/* ---------- rendu ---------- */
function render(){BC.clear();cCheck();
  const c=cls();if(!c){$("#app").innerHTML="";return}
  const ss=c.sessions;const s=cur();const idx=ss.indexOf(s);const unl=isUnl();
  const tabs=[["salle","Salle"],["eleves","Élèves"],["notes",(unl?"":"🔒 ")+"📝 Notes"],["config","⚙️ Configuration de la salle"]];
  const head=`<header class="etop"><div class="etop-in"><div class="ebrand"><h1>Musculation</h1><span class="eclass">${window.EPS&&EPS.emo(UI.cid)?EPS.emo(UI.cid)+" ":""}${esc(EPS.name(UI.cid))}</span><span class="esport">Salle ${S.room.length} × ${S.room.width} m · ${filled()}/${total()} machines</span></div><div class="spacer"></div>
   <div class="eseance"><span>Séance</span><b class="ecirc">${idx+1}</b>${s?`<span class="pill ${s.closed?"":"open"}">${s.closed?"Clôturée":"En cours"}</span>`:""}${s&&!s.closed?`<button class="ebtn eclose" data-act="closesess">🏁 Clôturer la séance</button>`:""}</div>
   <button class="eico ehome" data-act="home" title="Retour à l’accueil" aria-label="Accueil"><span>🏠</span> Accueil</button>
   <button class="elock ${unl?"on":""}" data-act="lock">${unl?"🔓 Enseignant":"🔒 Enseignant"}</button>${window.EPS_LOOKBAR?EPS_LOOKBAR():""}</div>
   <nav class="etabs">${tabs.map(t=>`<button class="${UI.tab===t[0]||(t[0]==="salle"&&UI.tab==="seance")?"on":""}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join("")}${UI.tab==="salle"?`<button class="efs" data-act="full" ${unl?'style="margin-right:440px"':""}>${document.fullscreenElement?"✕ Quitter le plein écran":"⛶ Plein écran"}</button>`:""}</nav></header>`;
  let body="";
  if(UI.tab==="salle"||UI.tab==="config")body=tabSalle();else if(UI.tab==="seance")body=tabSeance();else if(UI.tab==="notes")body=tabNotes();else body=tabEleves();
  $("#app").innerHTML=head+`<main>${body}</main>`;
}
function stList(){const s=cur();const c=cls();const q=UI.q.toLowerCase();
  const per=UI.rkS?"s":"c";const rows=ranking(per==="s"?s.id:null).filter(x=>!q||pName(x.p).toLowerCase().includes(q)).map(x=>({...x,L:c.logs.filter(l=>l.sid===s.id&&l.st===x.p.id),t:ptsOf(x.p.id,s.id)}));
  return `<aside class="plist"><div class="plh"><b>🏆 Classement</b><button class="btn sm" data-act="ptinfo">Points et badges</button></div><div class="rkt" role="group" aria-label="Période du classement"><button data-act="rkper" data-v="c" aria-pressed="${per==="c"}">Cycle</button><button data-act="rkper" data-v="s" aria-pressed="${per==="s"}">Séance du jour</button></div><input type="search" placeholder="Chercher un élève" value="${esc(UI.q)}" data-chg="q" aria-label="Chercher un élève"><div class="items">${rows.map(({p,u,L,r,v,t})=>{const g=c.goals[p.id];
   return `<button class="mrow ${UI.st===p.id?"on":""} ${v?"":"zero"} ${r&&r<=3?"top"+r:""}" data-act="pick" data-id="${p.id}"><span class="rkn">${RK(r)}</span><span class="pn"><span class="n"><b>${esc((p.nom||"").toUpperCase())}</b> ${esc(p.prenom||"")}${window.EPS_AD?EPS_AD(UI.cid,p.id):""}</span><span class="bis">${bicons(p.id,9)||`<span class="small muted">Premier badge à gagner !</span>`}</span><span class="mt"><span class="pmw"><span class="ipb plus" role="button" tabindex="0" data-act="bpplus" data-id="${p.id}" title="Ajouter des points (code enseignant)">＋</span><span class="ipb minus" role="button" tabindex="0" data-act="bpminus" data-id="${p.id}" title="Retirer des points (code enseignant)">−</span>${bpSum(p.id)?`<i class="ipv ${bpSum(p.id)>0?"pos":"neg"}">${bpSum(p.id)>0?"+":""}${bpSum(p.id)}</i>`:""}</span> ${g?GOALS[g].emo+" "+GOALS[g].l+" · ":""}${L.length} exercice${L.length>1?"s":""} aujourd’hui${t&&per==="c"?` · <b class="tpt">+${t}</b>`:""}</span></span><span class="pt">${fmtN(v)}<small>point${v>1?"s":""}</small><small>🏅 ${u}</small></span></button>`}).join("")}</div></aside>`}
function usedMap(stId){const c=cls();const s=cur();const u={};if(!stId)return u;c.logs.filter(l=>l.sid===s.id&&l.st===stId).sort((a,b)=>a.ts-b.ts).forEach(l=>{const e=u[l.slot]=u[l.slot]||{n:0,list:[]};e.n++;e.list.push(l)});return u}
/* cardio : minutes, ou coups de bras au rameur (l.str ; l.min est alors la durée estimée à 25 coups/min, pour les points et badges) */
const STR=[10,25,50,75,100],strMin=n=>Math.round(n/25*10)/10,carTxt=l=>l.str?`${l.str} coups`:`${l.min} min`;
function usedTag(e){if(!e)return"";const t=e.list.map(l=>l.min?carTxt(l):`${l.sets}×${l.reps}${l.kg?" · "+fmtN(l.kg,1)+" kg":""}`);return `<span class="used" title="${esc(t.join(" puis "))}">✔ ${esc(t[t.length-1])}${e.n>1?` <b>×${e.n}</b>`:""}</span>`}
function planMap(stId){const c=cls();const s=cur();const pr=stId?curProg(stId):null;if(!pr)return {};
  const done=new Set(c.logs.filter(l=>l.sid===s.id&&l.st===stId&&l.prog).map(l=>l.slot));const skip=new Set(((c.skip||{})[stId]||{})[s.id]||[]);
  const out={};let nextFound=false;pr.items.forEach((x,i)=>{const st=done.has(x.slot)?"done":skip.has(x.slot)?"skip":"todo";const nx=st==="todo"&&!nextFound;if(nx)nextFound=true;out[x.slot]={o:i+1,x,st,next:nx}});return out}
/* max de l’élève en bas de l’étiquette ; plusieurs exercices possibles sur la machine : le plus lourd (le détail au survol) */
function slotMax(m){if(UI.edit||!UI.st||!canMax(m))return "";const A=[null,...(VARS[m.k]||[]).map(v=>v[0])].map(v=>{const h=maxHist(UI.st,m.k,v);return {v,x:h[h.length-1]}}).filter(o=>o.x&&o.x.kg>0);if(!A.length)return `<span class="smax none" title="Max pas encore noté"><mark>Max</mark><i>?</i></span>`;
  const b=A.reduce((a,o)=>o.x.kg>a.x.kg?o:a);return `<span class="smax" title="${esc(A.map(o=>`Max${o.v?" "+o.v:""} : ${fmtN(o.x.kg,1)} kg`).join("\n"))}"><mark>Max</mark><i>${fmtN(b.x.kg,1)}<small>kg</small></i></span>`}
function plan(highlight,used){
  const hl=highlight||{};const us=used||{};const card=i=>{const m=slotInfo(i);
    if(!m)return `<div role="button" tabindex="0" class="slot empty" data-act="slot" data-i="${i}"><span class="sn">${lab(i)}</span><span class="add">${UI.edit?"＋ Ajouter une machine":"Emplacement libre"}</span></div>`;
    const g=GROUPS[m.g]||GROUPS.cardio;const P0=typeof hl[i]==="object"?hl[i]:null;const ord=P0?P0.o:hl[i];
    let top="",bottom="",acts="",cl="";
    if(UI.edit){bottom=m.cardio?"":`<span class="kg">${m.kg?fmtN(m.kg,1)+" kg":"poids du corps"}${m.kg?` · pas ${fmtN(m.inc||2.5,1)}`:""}</span>`}
    else if(P0){const x=P0.x;const up=x.trend==="up"?` <i class="tup" title="${esc(x.why||"")}">↑</i>`:"";cl=" st-"+P0.st+(P0.next?" next":"");top=`<span class="rep">${x.cardio?x.min+" min":x.sets+" × "+x.reps}</span>`;bottom=x.cardio?"":`<span class="kg">${x.kg?fmtN(x.kg,1)+" kg":"poids du corps"}${up}</span>`;
      acts=""}
    return `<div role="button" tabindex="0" ${UI.edit?'draggable="true"':""} class="slot ${ord?"hl":""} ${us[i]&&!P0?"isused":""}${cl}${slotMax(m)?" hasmax":""}" data-act="slot" data-i="${i}" style="--g:${g.c}"><span class="sn">${lab(i)}</span>${ord?`<span class="ord">${ord}</span>`:""}${P0?"":usedTag(us[i])}${UI.edit?"":`<span class="eye" data-eye="${i}" role="button" aria-label="Voir les muscles travaillés" title="Voir les muscles travaillés">👁</span>`}${top}<span class="sic">${icon(m.ic,30)}</span><b>${esc(m.name)}</b><span class="mus">${m.mus.slice(0,2).map(x=>esc(x)).join(" · ")}</span>${bottom}${slotMax(m)}${acts}</div>`};
  const row=(side)=>{const n=side===1?S.room.n1:S.room.n2;const base=side===1?0:100;const lastEmpty=n>1&&!slot(base+n-1);const cols=n;
    return `<div class="sidelab">Côté ${side===1?"A":"B"} · ${n} emplacements</div><div class="roomrow ${cols<n?"two":""}" style="grid-template-columns:repeat(${cols},minmax(0,1fr))${UI.edit?" 64px":""}">${Array.from({length:n},(_,p)=>card(base+p)).join("")}${UI.edit?`<div class="pm" style="grid-column:${cols+1};grid-row:1 / span ${cols<n?2:1}"><button class="plusb" data-act="addslot" data-side="${side}" title="Ajouter un emplacement côté ${side===1?"A":"B"}" aria-label="Ajouter un emplacement">＋</button>${lastEmpty?`<button class="minusb" data-act="rmslot" data-side="${side}" title="Retirer le dernier emplacement vide" aria-label="Retirer un emplacement">−</button>`:""}</div>`:""}</div>`};
  return `<div class="room">${row(1)}<div class="aisle"><span>⬅ Allée centrale · ${S.room.length} m × ${S.room.width} m ➡</span></div>${row(2)}</div>
   <div class="legend">${Object.values(GROUPS).map(g=>`<span><i style="background:${g.c}"></i>${g.l}</span>`).join("")}</div>`}

function tabSalle(){
  const c=cls();const s=cur();const sel=P(UI.st);const n=filled();
  const prog=sel?curProg(sel.id):null;const hl=sel&&!UI.edit?planMap(sel.id):{};
  const info=UI.edit?`<div class="banner edit">⚙️ <b>Configuration de la salle</b> : touche un emplacement pour choisir la machine, son nom, sa charge et les muscles travaillés. ${n<total()?`<span class="cnt">${n}/${total()} machines</span>`:`<span class="cnt ok">✅ Salle complète : ${n} machines</span>`} <span class="small muted">Le bouton ＋ au bout de chaque rangée ajoute un emplacement.</span> <button class="btn sm" data-act="rmexp">📤 Exporter la salle</button> <button class="btn sm" data-act="rmimp">📥 Importer une salle</button> <button class="btn sm" data-act="pmcfg">⚙️ Boutons ＋/−</button></div>`
    :n===0?`<div class="banner">La salle est vide. Ouvre l’onglet « ⚙️ Configuration de la salle » (code enseignant) pour placer les machines.</div>`
    :n>=total()?`<div class="banner ok">✅ Salle complète : les ${n} machines sont en place. Le plan ci-dessous indique le nom et les muscles travaillés de chaque machine. <button class="btn sm" data-act="legendTbl">📋 Voir le plan détaillé</button></div>`
    :`<div class="banner">${n}/${total()} machines placées.</div>`;
  const climber=sel&&!UI.edit?`<div class="climber"><div><div class="small muted">Élève</div><div class="who">${esc(pName(sel))}</div><div class="bis big">${bicons(sel.id)}</div>${nextHtml(sel.id)}</div>
     <div class="kpis">${(()=>{const x=ranking().find(y=>y.p.id===sel.id)||{r:0,v:0};return `<div class="kpi"><b>${RK(x.r)}</b><span>rang</span></div><div class="kpi"><b>${fmtN(x.v)}</b><span>points</span></div>`})()}<div class="kpi"><b>${bunits(sel.id)}/${BUNITS}</b><span>badges</span></div>${(()=>{const L=c.logs.filter(l=>l.sid===s.id&&l.st===sel.id);const ton=L.reduce((a,l)=>a+(l.sets||0)*(l.reps||0)*(l.kg||0),0);return `<div class="kpi"><b>${L.length}</b><span>exercices</span></div><div class="kpi"><b>${fmtN(ton)}</b><span>kg soulevés</span></div><div class="kpi"><b>${progCount(sel.id)}</b><span>séances guidées</span></div>`})()}</div>
     <div class="spacer"></div><button class="btn sm" data-act="bdopen">📏 Taille / poids${bodyOf(sel.id)?" ✓":""}</button>${prog?`<button class="btn sm" data-act="unprog">↩ Changer de séance</button><button class="btn sm autob" data-act="autonome">🧭 Je préfère être autonome</button>`:`<button class="btn primary" data-act="tab" data-v="seance">✨ Me proposer une séance</button>`}</div>${prog?(()=>{const nx=Object.entries(hl).find(([k,v])=>v.next);const dn=Object.values(hl).filter(v=>v.st==="done").length;const m=nx?slotInfo(+nx[0]):null;
       return `<div class="nextbar ${nx?"":"fin"}">${nx?`➡ <b>Machine suivante : ${lab(+nx[0])} · ${esc(m.name)}</b> <span>${nx[1].x.cardio?nx[1].x.min+" min":nx[1].x.sets+" × "+nx[1].x.reps+(nx[1].x.kg?" à "+fmtN(nx[1].x.kg,1)+" kg":"")}</span>`:`🎉 <b>Séance terminée !</b>`}<span class="spacer"></span><span class="prg">${dn}/${prog.items.length} faits</span></div>`})():""}`:"";
  return `<div class="wg salle ${!UI.edit&&objOn()?"hasobj":""}">${stList()}<section>${UI.edit?"":cLine()}${UI.edit||(!sel&&n<total())?info:""}${climber}${!sel&&!UI.edit&&n?`<p class="small muted">Choisis l’élève à gauche, puis touche la machine utilisée pour noter ses séries.</p>`:""}<div class="roomwrap ${prog&&!UI.edit?"hasprog":""}">${plan(hl,usedMap(UI.st))}</div>${sel?todayList(sel.id):""}</section>${!UI.edit&&objOn()?objPanel():""}</div>`}
function todayList(stId){const c=cls();const s=cur();const L=c.logs.filter(l=>l.sid===s.id&&l.st===stId).sort((a,b)=>a.ts-b.ts);
  if(!L.length)return `<p class="small muted" style="margin-top:12px">Rien de noté aujourd’hui pour cet élève.</p>`;
  return `<h3 class="sub">Fiche de séance du jour</h3><div class="logs">${L.map(l=>{const m=slotInfo(l.slot)||{name:l.name||"Machine",ic:"dumbbell",mus:[]};return `<div class="lrow">${icon(m.ic,26)}<span class="ln"><b>${esc(m.name)}${l.var?` · ${esc(l.var)}`:""}</b><span class="small muted">${esc((m.mus||[]).slice(0,2).join(" · "))}</span></span><span class="lv">${l.min?carTxt(l)+(l.str?" de bras":""):`${l.sets} × ${l.reps}${l.kg?` à ${fmtN(l.kg,1)} kg`:""}`}</span><span class="feel">${l.feel==="facile"?"😊":l.feel==="dur"?"😣":"🙂"}</span>${l.prog?`<span class="pill">séance guidée</span>`:""}<button class="btn sm ghost" data-act="dellog" data-id="${l.id}" aria-label="Supprimer">✕</button></div>`}).join("")}</div>`}
function curProg(stId){const c=cls();const s=cur();return c.prog&&c.prog[stId]&&c.prog[stId].sid===s.id?c.prog[stId]:null}
function exLine(x,m){return x.cardio?`${x.min} min`:`${x.sets} × ${x.reps}${x.kg?` · ${fmtN(x.kg,1)} kg`:" · poids du corps"}`}
function tabSeance(){
  const c=cls();const s=cur();const sel=P(UI.st);
  if(!sel)return `<div class="wg">${stList()}<section><div class="banner">Choisis ton nom à gauche pour qu’on te propose une séance.</div></section></div>`;
  if(!filled())return `<div class="wg">${stList()}<section><div class="banner">Aucune machine dans la salle : l’enseignant doit d’abord la remplir dans l’onglet « ⚙️ Configuration de la salle ».</div></section></div>`;
  const prog=curProg(sel.id);const goal=UI.pgoal||c.goals[sel.id];
  const top=`<div class="climber"><div><div class="small muted">Élève</div><div class="who">${esc(pName(sel))}</div></div><div class="spacer"></div>${prog?`<button class="btn primary" data-act="viewProg">📋 Voir ma séance (plein écran)</button>`:""}</div>`;
  if(prog){const doneSet=new Set(c.logs.filter(l=>l.sid===s.id&&l.st===sel.id&&l.prog).map(l=>l.slot));
    return `<div class="wg">${stList()}<section>${top}<div class="banner ok">${GOALS[prog.goal].emo} <b>Séance choisie : ${GOALS[prog.goal].l}</b> · ${doneSet.size}/${prog.items.length} exercices faits <span class="spacer"></span><button class="btn sm" data-act="viewProg">📋 Voir ma séance</button><button class="btn sm ghost" data-act="unprog">↩ Changer de séance</button></div>
     <div class="roomwrap">${plan(planMap(sel.id),usedMap(sel.id))}</div>${todayList(sel.id)}</section></div>`}
  const gsel=`<div class="goals ${goal?"picked":""}">${Object.entries(GOALS).map(([k,g])=>`<button class="goal ${goal===k?"on":""}" data-act="goal" data-v="${k}"><span class="ge">${g.emo}</span><b>${g.l}</b><span>${g.d}</span></button>`).join("")}</div>`;
  let props="";
  if(goal){const base=UI.pv||0;const P3=[0,1,2].map(v=>propose(sel.id,goal,base+v));
    props=`
     <div class="props">${P3.map((pl,v)=>`<div class="propc"><div class="pch"><div><b>Séance ${String.fromCharCode(65+v)}</b><span class="small muted">${pl.length} exercices</span></div><span class="pbody">${bodySVG(musZones(pl.flatMap(x=>{const m=slotInfo(x.slot);return m?m.mus:[]})))}</span></div><ol>${pl.map(x=>{const m=slotInfo(x.slot);return m?`<li style="--g:${(GROUPS[m.g]||GROUPS.cardio).c}"><span class="pl">${lab(x.slot)}</span><span class="pn2"><b>${esc(m.name)}</b><span>${esc(m.mus.slice(0,3).join(" · "))}</span>${x.pm!=null?`<span class="pmx">${x.pm} % du max<br>(max ${fmtN(maxOf(sel.id,m.k).kg,1)} kg)</span>`:""}</span><span class="prep">${exLine(x,m)}${x.trend==="up"?`<i class="tup" title="${esc(x.why)}">↑</i>`:""}</span></li>`:""}).join("")}</ol><button class="btn primary" data-act="accept" data-v="${base+v}">✅ Choisir cette séance</button></div>`).join("")}</div>`}
  return `<div class="wg">${stList()}<section><div class="ph"><h3 class="sub">${esc(pName(sel))} : choisis ton objectif</h3><span class="spacer"></span><button class="btn sm" data-act="bdopen">📏 Taille / poids${bodyOf(sel.id)?" ✓":""}</button>${goal?`<button class="btn sm" data-act="morep">🔄 Autres propositions</button>`:""}<button class="btn sm autob" data-act="autonome">🧭 Je préfère être autonome</button><button class="btn sm ghost" data-act="tab" data-v="salle">↩ Salle</button></div>${gsel}${props}${todayList(sel.id)}</section></div>`}
function progSheet(){const c=cls();const s=cur();const sel=P(UI.st);const prog=curProg(UI.st);if(!sel||!prog)return;const g={...GOALS[prog.goal],rest:(prog.items.find(x=>x.rest)||GOALS[prog.goal]).rest};
  const doneSet=new Set(c.logs.filter(l=>l.sid===s.id&&l.st===sel.id&&l.prog).map(l=>l.slot));const n=prog.items.length;const cols=n<=4?2:n<=6?3:4;
  $("#modal").innerHTML=`<div class="fullsheet" role="dialog" aria-modal="true"><div class="fsh"><span class="fse">${g.emo}</span><div><b>${esc(pName(sel))}</b><span>${g.l} · récupération ${g.rest>=60?Math.floor(g.rest/60)+" min"+(g.rest%60?" "+g.rest%60:""):g.rest+" s"} entre les séries · ${doneSet.size}/${n} faits</span></div><span class="spacer"></span><button class="btn" data-act="unprog">↩ Changer de séance</button><button class="btn" data-act="autonome">🧭 Je préfère être autonome</button><button class="btn primary" data-act="close">Fermer</button></div>
   <div class="fsg" style="grid-template-columns:repeat(${cols},1fr)">${prog.items.map((x,i)=>{const m=slotInfo(x.slot);if(!m)return"";const ok=doneSet.has(x.slot);
     return `<div class="fsc ${ok?"ok":""}" style="--g:${(GROUPS[m.g]||GROUPS.cardio).c}"><div class="fct"><span class="fo">${i+1}</span>${icon(m.ic,44)}<div><span class="fl">Machine ${lab(x.slot)}</span><b>${esc(m.name)}</b></div></div>
      <div class="fbig">${exLine(x,m)}</div><div class="fmus">${esc(m.mus.slice(0,3).join(" · "))}</div><div class="fwhy">${esc(x.why)}</div>
      ${ok?`<div class="fdone">✔ Fait</div>`:`<div class="fb"><button class="btn sm" data-act="pdone" data-i="${i}" data-f="facile">😊 Facile</button><button class="btn sm" data-act="pdone" data-i="${i}" data-f="moyen">🙂 OK</button><button class="btn sm" data-act="pdone" data-i="${i}" data-f="dur">😣 Dur</button></div>`}</div>`}).join("")}</div></div>`}
function tabEleves(){const c=cls();const s=cur();
  return `<div class="tosalle-w"><button class="btn tosalle" data-act="tosalle">🏋️ Retour à la salle de muscu</button></div><div class="cards">${players().map(p=>{const L=c.logs.filter(l=>l.st===p.id);const LT=L.filter(l=>l.sid===s.id);const ton=L.reduce((a,l)=>a+(l.sets||0)*(l.reps||0)*(l.kg||0),0);const g=c.goals[p.id];
   return `<button class="card" data-act="fiche" data-id="${p.id}"><b>${esc(pName(p))}</b><span class="bis">${bicons(p.id,10)}</span><span>${g?GOALS[g].emo+" "+GOALS[g].l:"Objectif non choisi"}</span><span>Aujourd’hui : ${LT.length} exercice${LT.length>1?"s":""}</span><span>Cycle : ${new Set(L.map(l=>l.sid)).size} séance(s) · ${fmtN(ton)} kg</span></button>`}).join("")}</div>`}
const BP_PLUS=["Entraide","Solidarité","Rangement du matériel","Parade / aide d’un camarade","Encourage les autres","Bonne exécution technique"];
const BP_MOINS=["Problème de sécurité","Agité","Perturbe les autres","Matériel mal rangé","Ne s’investit pas","Bavardage"];
function musPMdef(){return {steps:[1,2,3],val:0.5,plus:BP_PLUS.map(t=>({t,pts:null})),minus:BP_MOINS.map(t=>({t,pts:null}))}}
function musCfg(){const c=S.room.pm;return c&&c.plus?c:musPMdef()}
function musPMcfg(){window.EPS_PMCFG.open({title:"Musculation",cfg:musCfg(),defaults:musPMdef(),valHelp:"Valeur d’un point dans la note « 💪 Investissement » (sans dépasser son maximum). Exemple : 0,5 → un bonus de +2 ajoute 1 point à la note.",valUnit:"point(s) de note",valStep:0.25,onSave:c=>{S.room.pm=c;mark("room");render()}})}
function musPM(id,sg){const p=P(id);if(!p)return;const C=musCfg();window.EPS_PM.open({name:pName(p),sign:sg,plus:C.plus,minus:C.minus,steps:C.steps,onCfg:musPMcfg,note:`1 point = ${fmtN(C.val,2)} dans la note d’investissement`,
  get:()=>({total:bpSum(id),hist:bpList(id)}),
  onAdd:(reason,pts)=>{const c=cls();c.bp=c.bp||{};const _f=rowsPos();(c.bp[id]=c.bp[id]||[]).push({ts:Date.now(),sid:UI.sid,pts,reason});mark("c_"+UI.cid);render();animRows(_f,id,pts>0);window.EPS_SND&&EPS_SND(pts>0?"ok":"lose");toast(`${pName(p)} : ${pts>0?"+":""}${pts} (${reason})`)},
  onDel:ts=>{const c=cls();c.bp=c.bp||{};c.bp[id]=(c.bp[id]||[]).filter(e=>String(e.ts)!==String(ts));mark("c_"+UI.cid);render()}})}
function bpList(id){const c=cls();c.bp=c.bp||{};return c.bp[id]||[]}
function bpSum(id){return bpList(id).reduce((a,e)=>a+e.pts,0)}
function openBP(id){const p=P(id);UI.bpn=UI.bpn||1;const L=bpList(id);
  openModal(`<div class="sh"><h2>＋/− Points · ${esc(pName(p))}</h2><button class="x" data-act="close">✕</button></div>
   <p class="small muted">Total actuel : <b>${bpSum(id)>0?"+":""}${bpSum(id)}</b> · chaque point compte dans la note d’investissement.</p>
   <div class="bp-n"><span>Nombre de points :</span>${[1,2,3].map(v=>`<button class="chip" aria-pressed="${UI.bpn===v}" data-act="bpn" data-v="${v}" data-id="${id}">${v}</button>`).join("")}</div>
   <h3 class="bp-h plus">➕ Ajouter des points</h3><div class="bp-r">${BP_PLUS.map((r,i)=>`<button class="bp-b plus" data-act="bpgo" data-id="${id}" data-s="1" data-i="${i}">${esc(r)}</button>`).join("")}</div>
   <h3 class="bp-h minus">➖ Retirer des points</h3><div class="bp-r">${BP_MOINS.map((r,i)=>`<button class="bp-b minus" data-act="bpgo" data-id="${id}" data-s="-1" data-i="${i}">${esc(r)}</button>`).join("")}</div>
   ${L.length?`<h3 class="sub">Historique</h3><div class="bp-hist">${L.slice().reverse().map(e=>`<div><b class="${e.pts>0?"pos":"neg"}">${e.pts>0?"+":""}${e.pts}</b> ${esc(e.reason)} <small>${new Date(e.ts).toLocaleDateString("fr-FR")}</small><button class="ax" data-act="bpdel" data-id="${id}" data-ts="${e.ts}" aria-label="Annuler">✕</button></div>`).join("")}</div>`:""}`)}
function mchart(L){if(L.length<1)return `<p class="muted">Pas encore de données.</p>`;const W=780,H=180,pl=44,pr=44,pt=20,pb=28;const n=L.length;
  const kgs=L.map(l=>+l.kg||0),rps=L.map(l=>+l.reps||0);const kMax=Math.max(5,...kgs)*1.15,rMax=Math.max(5,...rps)*1.15;
  const X=i=>pl+(n===1?(W-pl-pr)/2:i*(W-pl-pr)/(n-1)),YK=v=>pt+(H-pt-pb)*(1-v/kMax),YR=v=>pt+(H-pt-pb)*(1-v/rMax);
  const path=(f,arr)=>arr.map((v,i)=>`${i?"L":"M"}${X(i).toFixed(1)},${f(v).toFixed(1)}`).join(" ");const hasK=kgs.some(v=>v>0);
  let g="";for(let k=0;k<=4;k++){const y=pt+(H-pt-pb)*k/4;g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#DCE4EF" stroke-dasharray="3 4"/>`;
    if(hasK)g+=`<text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="#E8590C">${fmtN(kMax*(1-k/4),0)}</text>`;g+=`<text x="${W-pr+6}" y="${y+4}" font-size="11" fill="#1C7ED6">${fmtN(rMax*(1-k/4),0)}</text>`}
  const xl=L.map((l,i)=>`<text x="${X(i)}" y="${H-12}" text-anchor="middle" font-size="11" fill="#56657F">${new Date(l.ts).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</text>`).join("");
  return `<svg class="mchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution des charges et des répétitions">${g}${xl}
   <path d="${path(YR,rps)}" fill="none" stroke="#1C7ED6" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>${rps.map((v,i)=>`<circle cx="${X(i)}" cy="${YR(v)}" r="5" fill="#fff" stroke="#1C7ED6" stroke-width="2.5"/>`).join("")}
   ${hasK?`<path d="${path(YK,kgs)}" fill="none" stroke="#E8590C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${kgs.map((v,i)=>`<circle cx="${X(i)}" cy="${YK(v)}" r="6" fill="#E8590C" stroke="#fff" stroke-width="2"/><text x="${X(i)}" y="${YK(v)-11}" text-anchor="middle" font-size="12" font-weight="800" fill="#E8590C">${fmtN(v,1)}</text>`).join("")}`:""}</svg>
   <div class="mlegend">${hasK?`<span><i style="background:#E8590C"></i>Charge (kg)</span>`:""}<span><i class="d" style="border-color:#1C7ED6"></i>Répétitions par série</span></div>`}
function openFiche(id){const c=cls();const p=P(id);if(!p)return;const bySid={};c.logs.filter(l=>l.st===id).forEach(l=>(bySid[l.sid]=bySid[l.sid]||[]).push(l));
  const best={};c.logs.filter(l=>l.st===id&&!l.min).sort((a,b)=>a.ts-b.ts).forEach(l=>{const k=l.slot+"|"+(l.var||"");best[k]=best[k]||{first:l,last:l,n:0};best[k].last=l;best[k].n++});
  const L=c.logs.filter(l=>l.st===id);const ton=L.reduce((a,l)=>a+(l.sets||0)*(l.reps||0)*(l.kg||0),0);const nS=Object.keys(bySid).length;const bl=mbadges(id);
  const K=(v,t)=>`<div class="mf-k"><b>${v}</b><span>${t}</span></div>`;
  const ex=l=>l.min?carTxt(l):`${l.sets}×${l.reps}${l.kg?" · "+fmtN(l.kg,1)+" kg":""}`;
  openModal(`<div class="mf-h"><h2>${esc(pName(p))}</h2><span class="mf-g">${c.goals[id]?GOALS[c.goals[id]].emo+" "+GOALS[c.goals[id]].l:"Objectif non choisi"}</span>${isUnl()&&bodyOf(id)?K(fmtN(bodyOf(id).imc,1),"IMC"):""}${K(bunits(id)+"/"+BUNITS,"badges")}${K(nS,"séance"+(nS>1?"s":""))}${K(L.length,"exercices")}${K(fmtN(ton),"kg soulevés")}<span class="spacer"></span><button class="btn tosalle" data-act="tosalle">🏋️ Retour à la salle de muscu</button><button class="x" data-act="close">✕</button></div>
   ${secBox(id)}
   <div class="mf-b"><section class="mf-c"><h3>🏅 Badges</h3><div class="mbadges mf-bd">${bl.map(b=>{const pct=b.tiers&&b.next?Math.min(100,Math.round(100*b.val/b.next)):b.got?100:0;return `<div class="mb ${b.got?"got":""}" title="${esc(b.desc)}${b.tiers?` · ${b.next==null?"Complet":fmtN(b.val)+" / "+fmtN(b.next)+" "+b.unit}`:""}"><span class="mbi">${b.ico}${b.tiers&&b.level?`<sup>${TICO[b.level]}</sup>`:""}</span><div><b>${esc(b.t)}${b.tiers&&b.level?" "+TIER[b.level]:""}</b>${b.tiers?`<div class="bar"><i style="width:${b.next==null?100:pct}%"></i></div>`:""}</div></div>`}).join("")}</div></section>
   <section class="mf-c"><h3>📈 Progression par machine <small>${Object.keys(best).length} exercice${Object.keys(best).length>1?"s":""}</small></h3>${(()=>{const keys=Object.keys(best);if(!keys.length)return `<div class="mf-sc"><p class="muted">Pas encore d’exercice noté.</p></div>`;if(!keys.includes(UI.mfm))UI.mfm=keys[0];
     const chips=keys.map(k=>{const b=best[k];const m=slotInfo(+k.split("|")[0]);const d=(b.last.kg||0)-(b.first.kg||0);const gc=m?(GROUPS[m.g]||GROUPS.cardio).c:"#1E4F8F";return `<button class="mstk ${UI.mfm===k?"on":""}" data-act="mfm" data-k="${esc(k)}" data-id="${id}" style="--g:${gc}"><span class="mstk-i">${m?icon(m.ic,34):""}</span><b>${esc(m?m.name.split(" (")[0]:"Machine")}${b.last.var?" · "+esc(b.last.var):""}</b><small class="${d>0?"up":d<0?"dn":""}">${d>0?"▲ +"+fmtN(d,1)+" kg":d<0?"▼ "+fmtN(d,1)+" kg":b.n+"×"}</small></button>`}).join("");
     const LL=c.logs.filter(l=>l.st===id&&!l.min&&(l.slot+"|"+(l.var||""))===UI.mfm).sort((a,b)=>a.ts-b.ts);const b=best[UI.mfm];
     return `<div class="mfm-c">${chips}</div><div class="mf-sc mf-ch"><div class="mf-sum">1re fois : <b>${ex(b.first)}</b> · Dernière : <b>${ex(b.last)}</b> · ${b.n} fois${(()=>{const m=slotInfo(b.last.slot),x=m&&maxOf(id,m.k,b.last.var);return x?` · 🏋️ Charge max : <b>${fmtN(x.kg,1)} kg</b>`:""})()}</div>${mchart(LL)}</div>`})()}</section></div>`,true);
  const sh=$("#modal .sheet");if(sh)sh.classList.add("mfiche")}
/* ---------- fenêtres ---------- */
let LOG=null;
/* charge préremplie : d’après la charge maximale si elle est plus récente que le dernier passage */
function sugKg(){const m=slotInfo(LOG.slot),v=LOG.var||null,mx=maxOf(UI.st,m.k,v),pr=LOG.prog&&curProg(UI.st);if(!mx)return;
  if(!pr&&LOG.last&&LOG.last.ts>mx.ts&&(LOG.last.var||null)===v)return;const f=fromMax(UI.st,m,pr?pr.goal:cls().goals[UI.st],v);if(f)LOG.kg=f.kg}
function openLog(i){const m=slotInfo(i);const sel=P(UI.st);if(!m||!sel)return;const last=lastLog(sel.id,i);
  const c=cls();const pr=c.prog&&c.prog[sel.id]&&c.prog[sel.id].sid===cur().id?c.prog[sel.id].items.find(x=>x.slot===i):null;
  LOG={slot:i,sets:pr?pr.sets:(last?last.sets:3),reps:pr?pr.reps:(last?last.reps:10),kg:pr?pr.kg:(last?last.kg:m.kg),min:pr&&pr.cardio?pr.min:(last&&last.min&&!last.str?last.min:10),um:!!(m.k==="rameur"&&!(pr&&pr.cardio)&&last&&last.str),str:last&&last.str||50,feel:"moyen",cardio:m.cardio,prog:!!pr,last:last||null};if(!VARS[m.k]&&!pr)sugKg();if(VARS[m.k])drawVar();else drawLog()}
/* ---------- règles de sécurité par machine ---------- */
const SAFE={
 presse:["Dos et bassin collés au dossier","Ne jamais verrouiller les genoux en poussant","Genoux dans l’axe des pieds"],
 presseinc:["Dos et bassin collés au dossier","Ne jamais verrouiller les genoux","Remettre les sécurités avant de descendre"],
 molletsassis:["Monter et descendre lentement","Bloquer la machine avant de sortir"],
 mollets:["Dos droit, épaules sous les appuis","Mouvement lent et contrôlé, sans rebond"],
 legext:["Genou aligné avec l’axe de la machine","Monter et descendre sans à-coups","Ne pas verrouiller le genou en haut"],
 legcurl:["Bassin collé au banc","Mouvement lent, pas d’élan"],
 bancjambes:["Régler l’appui sur la cheville avant de commencer","Mouvement lent, sans à-coups","Ne pas verrouiller le genou"],
 adduct:["Régler l’écartement avant de s’asseoir","Revenir lentement, sans laisser claquer les charges"],
 abduct:["Dos collé au dossier","Revenir lentement, sans laisser claquer les charges"],
 cage:["Régler les barres de sécurité juste sous la hauteur basse","Dos droit, regard devant","Genoux dans l’axe des pieds","Un pareur derrière pour les charges lourdes"],
 squatg:["Régler les butées de sécurité","Dos droit, genoux dans l’axe des pieds","Verrouiller la barre avant de sortir"],
 hipthrust:["Haut du dos bien calé sur l’appui","Ne pas cambrer en haut du mouvement"],
 lombaires:["Monter seulement jusqu’à l’alignement du corps","Pas d’hyper-extension, mouvement lent"],
 pecdeck:["Coudes légèrement fléchis","Revenir lentement, sans laisser claquer les charges"],
 dcouche:["Toujours un pareur derrière la barre","Pieds au sol, fesses sur le banc","Pouces autour de la barre","Reposer la barre sur les supports avant de lâcher"],
 dcincline:["Toujours un pareur derrière la barre","Pieds au sol, dos collé au banc","Reposer la barre avant de lâcher"],
 dcmach:["Poignées à hauteur de poitrine","Ne pas verrouiller les coudes","Revenir lentement"],
 cross:["Pieds stables, un pied en avant","Coudes légèrement fléchis","Ne pas lâcher les poignées en position ouverte"],
 depaules:["Dos collé au dossier","Ne pas verrouiller les coudes en haut","Descendre lentement"],
 elevlat:["Ne pas monter les bras au-dessus des épaules","Mouvement lent, sans élan"],
 tirvert:["Tirer la barre devant, vers la poitrine (jamais derrière la nuque)","Cuisses calées sous les appuis","Remonter lentement"],
 tirhoriz:["Dos droit, sans se pencher en arrière","Pieds calés sur les appuis","Revenir lentement"],
 traction:["Vérifier la prise avant de se suspendre","Descendre lentement, ne pas se laisser tomber","Ne pas se balancer"],
 pullover:["Dos collé au dossier","Amplitude contrôlée, sans forcer sur les épaules"],
 poulieb:["Dos droit, coudes collés au corps","Ne pas lâcher la poignée en bas"],
 poulieh:["Coudes fixes le long du corps","Ne pas lâcher la barre en haut"],
 curl:["Coudes calés sur l’appui","Pas d’élan avec le dos"],
 triceps:["Coudes calés sur l’appui","Mouvement lent, sans à-coups"],
 dips:["Épaules basses, ne pas descendre trop bas","Descendre lentement"],
 halteres:["Prendre et reposer les haltères en pliant les jambes, dos droit","Vérifier le serrage des disques","Reposer les haltères au sol, jamais les lâcher"],
 crunch:["Ne pas tirer sur la nuque","Mouvement lent, souffler en montant"],
 bancabdos:["Pieds bien calés","Ne pas tirer sur la nuque","Descendre lentement"],
 romaine:["Avant-bras bien calés","Dos collé au dossier, pas de balancement"],
 tapis:["Dos plat, ne pas creuser","Respirer pendant le gainage","Arrêter en cas de douleur au dos"],
 smith:["Régler les butées de sécurité","Verrouiller la barre en tournant les poignets avant de lâcher","Dos droit"],
 barre:["Colliers de serrage obligatoires sur les disques","Dos droit, la barre près du corps","Un pareur pour les charges lourdes"],
 kettle:["Dos droit, mouvement venu des hanches","Espace libre autour de soi","Ne jamais lâcher la kettlebell"],
 trx:["Vérifier l’accroche avant de commencer","Corps gainé et aligné","Mouvement lent et contrôlé"],
 medball:["Vérifier que personne n’est dans la zone de lancer","Dos droit pour ramasser le ballon","Lancer contre le mur, jamais vers quelqu’un"],
 rameur:["Pieds bien sanglés","Dos droit, pousser d’abord avec les jambes"],
 stepper:["Se tenir aux poignées","Pieds entiers sur les marches"],
 velo:["Régler la selle à hauteur de hanche","Pieds bien calés dans les pédales"],
 tapisc:["Attacher la clé de sécurité","Démarrer lentement, se tenir pour monter et descendre"],
 ellip:["Se tenir aux poignées","Pieds entiers sur les pédales"]
};
function safeOf(m){return SAFE[m.k]||(m.cardio?["S’échauffer progressivement","S’arrêter en cas de malaise"]:["Régler la machine avant de commencer","Mouvement lent et contrôlé","Ne jamais lâcher les charges"])}
function tipHtml(i,m){return `<b>${esc(lab(i))} · ${esc(m.name)}</b>${bodySVG(musZones(m.mus))}<span>${esc(m.mus.join(" · "))}${m.cardio?" ❤️":""}</span><div class="tsafe"><b>⚠️ Sécurité</b><ul>${safeOf(m).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`}
/* ---------- exercices au choix (haltères, tapis, kettlebell…) ---------- */
const VARS={
 halteres:[["Curl biceps","Biceps"],["Développé épaules assis","Épaules · Triceps"],["Rowing un bras","Dos · Biceps"],["Élévations latérales","Épaules"],["Fentes avec haltères","Quadriceps · Fessiers"]],
 tapis:[["Planche (gainage ventral)","Abdominaux · Gainage"],["Gainage latéral","Obliques · Gainage"],["Crunch","Abdominaux"],["Pont fessier","Fessiers · Ischio-jambiers"],["Superman","Lombaires · Dos"],["Relevés de jambes allongé","Abdominaux"]],
 kettle:[["Swing","Fessiers · Ischio-jambiers · Gainage"],["Goblet squat","Quadriceps · Fessiers"],["Soulevé de terre kettlebell","Fessiers · Ischio-jambiers · Dos"],["Rowing kettlebell","Dos · Biceps"],["Développé épaule kettlebell","Épaules · Triceps"]],
 medball:[["Lancer contre le mur (wall ball)","Quadriceps · Épaules"],["Rotations du buste (russian twist)","Obliques · Abdominaux"],["Slam (lancer au sol)","Abdominaux · Dos · Épaules"],["Passe poitrine à deux","Pectoraux · Triceps"],["Squat avec ballon","Quadriceps · Fessiers"]],
 traction:[["Tractions prise large (paumes vers l’avant)","Grand dorsal · Biceps"],["Tractions prise serrée (paumes vers soi)","Biceps · Grand dorsal"],["Tractions assistées (élastique ou pieds au sol)","Grand dorsal · Biceps"],["Tractions négatives (descente lente)","Grand dorsal · Biceps"],["Relevés de genoux suspendu","Abdominaux"],["Suspension active","Épaules · Avant-bras"]],
 bancjambes:[["Quadriceps (assis, tendre les jambes)","Quadriceps"],["Ischio-jambiers (plier les jambes)","Ischio-jambiers"]],
 cage:[["Squat pieds parallèles (largeur d’épaules)","Quadriceps · Fessiers"],["Squat pieds écartés (sumo)","Adducteurs · Fessiers · Quadriceps"],["Squat pied décalé (un pied sur un step)","Quadriceps · Fessiers"],["Squat bulgare (pied arrière sur un banc)","Quadriceps · Fessiers"],["Fentes avant dans la cage","Quadriceps · Fessiers"],["Soulevé de terre roumain","Ischio-jambiers · Fessiers · Lombaires"]]
};
/* ---------- schémas et explications des exercices au choix ---------- */
const VI="#1E4F8F",VG="#9AA7B8";
function vfig(J){const L=(a,b,c)=>J[a]&&J[b]?`<line x1="${J[a][0]}" y1="${J[a][1]}" x2="${J[b][0]}" y2="${J[b][1]}" stroke="${c}"/>`:"";
  return `<g stroke-width="3.6" stroke-linecap="round" fill="none">${L("S","Re","#7FA3D6")}${L("Re","Rh","#7FA3D6")}${L("P","Rk","#7FA3D6")}${L("Rk","Rf","#7FA3D6")}${L("S","P",VI)}${L("S","Le",VI)}${L("Le","Lh",VI)}${L("P","Lk",VI)}${L("Lk","Lf",VI)}</g><circle cx="${J.H[0]}" cy="${J.H[1]}" r="5" fill="${VI}"/>`}
const VE={
 db:(x,y)=>`<g fill="#495057"><rect x="${x-6}" y="${y-1.2}" width="12" height="2.4"/><rect x="${x-8}" y="${y-3.5}" width="3" height="7" rx="1"/><rect x="${x+5}" y="${y-3.5}" width="3" height="7" rx="1"/></g>`,
 kb:(x,y)=>`<path d="M${x-3},${y-4} q3,-6 6,0" fill="none" stroke="#495057" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#495057"/>`,
 ball:(x,y)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#E8590C" stroke="#9C3A07" stroke-width="1"/><path d="M${x-5},${y} h10" stroke="#9C3A07" stroke-width="1"/>`,
 plate:(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#495057" opacity=".9"/><circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`,
 barF:(x1,x2,y)=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#495057" stroke-width="2.4"/><rect x="${x1-2}" y="${y-7}" width="4" height="14" rx="1" fill="#495057"/><rect x="${x2-2}" y="${y-7}" width="4" height="14" rx="1" fill="#495057"/>`,
 pull:(x1,x2,y)=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#495057" stroke-width="3"/><line x1="${x1}" y1="${y}" x2="${x1}" y2="78" stroke="${VG}" stroke-width="2"/><line x1="${x2}" y1="${y}" x2="${x2}" y2="78" stroke="${VG}" stroke-width="2"/>`,
 bench:(x1,x2,y)=>`<rect x="${x1}" y="${y}" width="${x2-x1}" height="4" rx="1.5" fill="#868E96"/><line x1="${x1+3}" y1="${y+4}" x2="${x1+3}" y2="77" stroke="#868E96" stroke-width="2"/><line x1="${x2-3}" y1="${y+4}" x2="${x2-3}" y2="77" stroke="#868E96" stroke-width="2"/>`,
 mat:()=>`<rect x="6" y="74" width="88" height="3" rx="1.5" fill="#74C0FC"/>`,
 step:(x1,x2,y)=>`<rect x="${x1}" y="${y}" width="${x2-x1}" height="${77-y}" rx="2" fill="#ADB5BD"/>`,
 wall:x=>`<rect x="${x}" y="0" width="5" height="78" fill="#CED4DA"/>`,
 elastic:(x,y1,y2)=>`<path d="M${x},${y1} C${x-10},${(y1+y2)/2} ${x+10},${(y1+y2)/2} ${x},${y2}" fill="none" stroke="#F08C00" stroke-width="2.2"/>`,
 ar:(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=5;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F2BE22" stroke-width="2.6" stroke-linecap="round"/><polygon points="${x2},${y2} ${(x2-h*Math.cos(a-.5)).toFixed(1)},${(y2-h*Math.sin(a-.5)).toFixed(1)} ${(x2-h*Math.cos(a+.5)).toFixed(1)},${(y2-h*Math.sin(a+.5)).toFixed(1)}" fill="#F2BE22"/>`}
};
const ST=(o)=>Object.assign({H:[50,10],S:[50,19],P:[50,42],Le:[50,31],Lh:[50,42],Re:[50,31],Rh:[50,42],Lk:[49,58],Rk:[51,58],Lf:[48,75],Rf:[53,75]},o);
const VX={
 halteres:[
  ["Debout, coudes collés au corps. Plie les bras pour monter les haltères vers les épaules, puis redescends lentement.",()=>vfig(ST({Le:[50,31],Lh:[59,23],Re:[50,31],Rh:[59,23]}))+VE.db(59,23)+VE.ar(67,38,67,22)],
  ["Assis sur un banc, dos droit. Pousse les haltères au-dessus de la tête sans verrouiller les coudes, puis redescends à hauteur d’oreilles.",()=>VE.bench(36,64,52)+vfig({H:[50,21],S:[50,30],P:[50,51],Le:[42,24],Lh:[42,10],Re:[58,24],Rh:[58,10],Lk:[44,56],Rk:[56,56],Lf:[44,76],Rf:[56,76]})+VE.db(42,10)+VE.db(58,10)+VE.ar(72,26,72,10)],
  ["Un genou et une main sur le banc, dos plat. Tire l’haltère vers la hanche en gardant le coude près du corps.",()=>VE.bench(18,62,46)+vfig({H:[67,30],S:[59,33],P:[35,38],Le:[58,40],Lh:[57,46],Re:[50,30],Rh:[55,41],Lk:[30,46],Lf:[20,46],Rk:[38,58],Rf:[38,76]})+VE.db(55,43)+VE.ar(68,62,68,42)],
  ["Debout, bras légèrement fléchis. Monte les haltères sur les côtés jusqu’à hauteur d’épaules, pas plus haut.",()=>vfig(ST({Le:[39,21],Lh:[28,21],Re:[61,21],Rh:[72,21],Lk:[46,58],Rk:[54,58],Lf:[45,76],Rf:[55,76]}))+VE.db(28,21)+VE.db(72,21)+VE.ar(22,38,22,22)+VE.ar(78,38,78,22)],
  ["Un grand pas en avant, haltères le long du corps. Descends le genou arrière vers le sol, le genou avant reste au-dessus du pied.",()=>vfig({H:[50,17],S:[50,26],P:[50,48],Le:[50,37],Lh:[50,49],Re:[51,37],Rh:[51,49],Lk:[63,59],Lf:[63,76],Rk:[40,70],Rf:[29,75]})+VE.db(50,51)+VE.ar(78,32,78,50)]],
 tapis:[
  ["Sur les avant-bras et la pointe des pieds. Corps bien droit de la tête aux pieds, ventre serré. Tiens sans bouger.",()=>VE.mat()+vfig({H:[19,55],S:[28,58],P:[55,64],Le:[28,72],Lh:[16,72],Re:[29,72],Rh:[17,72],Lk:[70,68],Rk:[70,68],Lf:[86,72],Rf:[86,72]})],
  ["Sur un avant-bras, sur le côté. Monte le bassin pour aligner épaules, hanches et pieds. Tiens, puis change de côté.",()=>VE.mat()+vfig({H:[23,44],S:[30,50],P:[56,60],Le:[30,72],Lh:[20,72],Re:[30,38],Rh:[30,27],Lk:[71,66],Rk:[71,66],Lf:[87,72],Rf:[87,72]})],
  ["Allongé sur le dos, genoux pliés. Décolle les épaules du sol en soufflant, sans tirer sur la nuque.",()=>VE.mat()+vfig({H:[29,56],S:[36,62],P:[55,71],Le:[30,54],Lh:[25,52],Re:[31,55],Rh:[26,53],Lk:[70,57],Rk:[70,57],Lf:[82,73],Rf:[82,73]})+VE.ar(18,68,18,50)],
  ["Allongé sur le dos, genoux pliés, pieds au sol. Monte les fesses pour aligner épaules, hanches et genoux. Serre les fessiers.",()=>VE.mat()+vfig({H:[13,70],S:[22,70],P:[50,55],Le:[32,73],Lh:[42,73],Re:[32,73],Rh:[42,73],Lk:[66,53],Rk:[66,53],Lf:[72,73],Rf:[72,73]})+VE.ar(50,70,50,46)],
  ["Allongé sur le ventre. Décolle en même temps bras et jambes tendus, regard vers le sol. Tiens 2 secondes.",()=>VE.mat()+vfig({H:[22,64],S:[30,68],P:[52,71],Le:[19,66],Lh:[8,60],Re:[20,67],Rh:[9,61],Lk:[69,69],Rk:[69,69],Lf:[87,62],Rf:[87,62]})+VE.ar(8,72,8,54)+VE.ar(92,72,92,54)],
  ["Allongé sur le dos, bras au sol. Monte les jambes tendues à la verticale, puis redescends lentement sans toucher le sol.",()=>VE.mat()+vfig({H:[14,70],S:[22,70],P:[48,70],Le:[32,73],Lh:[42,73],Re:[32,73],Rh:[42,73],Lk:[51,52],Rk:[51,52],Lf:[53,34],Rf:[53,34]})+VE.ar(72,70,62,38)]],
 kettle:[
  ["Pieds écartés, dos droit. Pousse les hanches vers l’avant pour lancer la kettlebell jusqu’à hauteur d’épaules. Ce sont les fessiers qui travaillent, pas les bras.",()=>vfig(ST({Le:[56,24],Lh:[66,26],Re:[56,25],Rh:[66,27],Lk:[52,58],Rk:[54,58]}))+VE.kb(70,30)+VE.ar(70,64,76,36)],
  ["Kettlebell tenue contre la poitrine. Descends en squat, dos droit, genoux dans l’axe des pieds, puis remonte.",()=>vfig({H:[50,19],S:[48,28],P:[42,52],Le:[56,36],Lh:[58,31],Re:[56,37],Rh:[58,32],Lk:[60,55],Rk:[61,56],Lf:[56,76],Rf:[58,76]})+VE.kb(61,32)+VE.ar(80,62,80,40)],
  ["Kettlebell entre les pieds. Plie les hanches dos droit, attrape-la, puis redresse-toi en poussant les hanches vers l’avant.",()=>vfig({H:[70,34],S:[62,36],P:[40,40],Le:[62,48],Lh:[60,61],Re:[63,48],Rh:[61,61],Lk:[44,58],Rk:[46,58],Lf:[46,76],Rf:[48,76]})+VE.kb(60,66)+VE.ar(80,66,80,40)],
  ["Penché en avant, dos plat. Tire la kettlebell vers la hanche en serrant les omoplates, puis redescends.",()=>vfig({H:[72,33],S:[64,36],P:[40,42],Le:[62,48],Lh:[62,60],Re:[54,33],Rh:[62,44],Lk:[46,58],Rk:[47,58],Lf:[46,76],Rf:[48,76]})+VE.kb(62,48)+VE.ar(80,62,80,40)],
  ["Debout, kettlebell à l’épaule. Pousse-la au-dessus de la tête bras tendu, ventre serré, puis redescends.",()=>vfig(ST({H:[50,14],S:[50,23],P:[50,45],Re:[54,14],Rh:[56,5],Le:[50,34],Lh:[50,45],Lk:[49,60],Rk:[51,60]}))+VE.kb(57,6)+VE.ar(68,24,68,6)]],
 medball:[
  ["Face au mur, ballon contre la poitrine. Descends en squat puis lance le ballon haut contre le mur en te relevant. Rattrape-le.",()=>VE.wall(90)+vfig({H:[50,14],S:[50,23],P:[48,45],Le:[56,14],Lh:[60,7],Re:[56,15],Rh:[61,8],Lk:[56,58],Rk:[57,59],Lf:[52,76],Rf:[54,76]})+VE.ball(65,6)+VE.ar(72,8,86,8)],
  ["Assis, pieds décollés, buste penché en arrière. Tourne le buste pour poser le ballon d’un côté puis de l’autre.",()=>VE.mat()+vfig({H:[30,40],S:[36,48],P:[50,67],Le:[46,52],Lh:[55,58],Re:[46,53],Rh:[55,59],Lk:[64,56],Rk:[64,56],Lf:[78,63],Rf:[78,63]})+VE.ball(57,60)+VE.ar(34,74,62,74)+VE.ar(62,74,34,74)],
  ["Ballon au-dessus de la tête, bras tendus. Lance-le fort vers le sol devant toi en pliant les jambes. Vérifie que personne n’est devant.",()=>vfig(ST({Le:[52,9],Lh:[54,2],Re:[53,9],Rh:[55,2]}))+VE.ball(55,3)+VE.ar(70,8,70,70)],
  ["Face à un partenaire, à 3 mètres. Pousse le ballon depuis la poitrine vers lui, bras tendus. Il le rattrape et te le renvoie.",()=>vfig({H:[22,10],S:[22,19],P:[22,42],Le:[28,27],Lh:[34,25],Re:[28,28],Rh:[34,26],Lk:[21,58],Rk:[23,58],Lf:[20,76],Rf:[25,76]})+vfig({H:[78,10],S:[78,19],P:[78,42],Le:[72,27],Lh:[66,25],Re:[72,28],Rh:[66,26],Lk:[77,58],Rk:[79,58],Lf:[75,76],Rf:[80,76]})+VE.ball(39,25)+VE.ar(44,34,60,34)],
  ["Ballon contre la poitrine. Descends en squat, fesses en arrière, dos droit, puis remonte.",()=>vfig({H:[50,19],S:[48,28],P:[42,52],Le:[56,36],Lh:[58,31],Re:[56,37],Rh:[58,32],Lk:[60,55],Rk:[61,56],Lf:[56,76],Rf:[58,76]})+VE.ball(62,32)+VE.ar(80,62,80,40)]],
 traction:[
  ["Mains plus écartées que les épaules, paumes vers l’avant. Monte le menton au-dessus de la barre, puis redescends bras tendus.",()=>VE.pull(20,80,6)+vfig({H:[50,10],S:[50,18],P:[50,40],Le:[37,18],Lh:[32,6],Re:[63,18],Rh:[68,6],Lk:[48,56],Rk:[52,56],Lf:[47,70],Rf:[53,70]})+VE.ar(86,46,86,22)],
  ["Mains serrées, paumes vers toi. Monte le menton au-dessus de la barre en gardant les coudes devant toi.",()=>VE.pull(20,80,6)+vfig({H:[50,10],S:[50,18],P:[50,40],Le:[41,19],Lh:[45,6],Re:[59,19],Rh:[55,6],Lk:[48,56],Rk:[52,56],Lf:[47,70],Rf:[53,70]})+VE.ar(86,46,86,22)],
  ["Un élastique sous les pieds (ou les pieds sur un banc) t’aide à monter. Tire jusqu’au menton au-dessus de la barre.",()=>VE.pull(20,80,6)+VE.elastic(50,6,74)+vfig({H:[50,10],S:[50,18],P:[50,40],Le:[37,18],Lh:[32,6],Re:[63,18],Rh:[68,6],Lk:[48,56],Rk:[52,56],Lf:[49,70],Rf:[51,70]})+VE.ar(86,46,86,22)],
  ["Pars en haut (menton au-dessus de la barre, avec un banc). Redescends le plus lentement possible jusqu’aux bras tendus.",()=>VE.pull(20,80,6)+vfig({H:[50,10],S:[50,18],P:[50,40],Le:[37,18],Lh:[32,6],Re:[63,18],Rh:[68,6],Lk:[48,56],Rk:[52,56],Lf:[47,70],Rf:[53,70]})+VE.ar(86,22,86,58)],
  ["Suspendu bras tendus, sans te balancer. Monte les genoux vers la poitrine, puis redescends lentement.",()=>VE.pull(20,80,6)+vfig({H:[45,15],S:[50,21],P:[50,43],Le:[50,13],Lh:[50,6],Re:[51,13],Rh:[51,6],Lk:[64,40],Rk:[64,40],Lf:[64,56],Rf:[64,56]})+VE.ar(76,60,72,40)],
  ["Suspendu bras tendus, épaules engagées : tire les épaules vers le bas, sans plier les bras. Tiens le temps demandé.",()=>VE.pull(20,80,6)+vfig({H:[50,16],S:[50,24],P:[50,46],Le:[43,15],Lh:[40,6],Re:[57,15],Rh:[60,6],Lk:[49,60],Rk:[51,60],Lf:[48,74],Rf:[52,74]})]],
 bancjambes:[
  ["Assis, dos contre le dossier, rouleau sur le bas des tibias. Tends les jambes jusqu’à l’horizontale, puis redescends lentement.",()=>VE.bench(24,56,50)+vfig({H:[38,14],S:[40,23],P:[45,48],Le:[44,36],Lh:[50,48],Re:[44,36],Rh:[50,48],Lk:[62,48],Rk:[62,48],Lf:[80,44],Rf:[80,44]})+VE.ar(84,64,84,46)],
  ["Allongé sur le ventre, rouleau derrière les chevilles. Plie les jambes pour amener les talons vers les fesses, puis redescends.",()=>VE.bench(12,66,50)+vfig({H:[17,43],S:[26,46],P:[50,46],Le:[28,52],Lh:[24,58],Re:[28,52],Rh:[24,58],Lk:[66,46],Rk:[66,46],Lf:[66,30],Rf:[66,30]})+VE.ar(82,46,74,28)]],
 cage:[
  ["Barre sur le haut du dos, pieds écartés de la largeur des épaules. Descends fesses en arrière, cuisses parallèles au sol, dos droit, puis remonte.",()=>vfig({H:[52,19],S:[48,28],P:[40,52],Le:[44,35],Lh:[50,27],Re:[45,36],Rh:[51,28],Lk:[58,54],Rk:[59,55],Lf:[55,76],Rf:[57,76]})+VE.plate(48,27)+VE.ar(80,62,80,38)],
  ["Pieds très écartés, pointes vers l’extérieur. Descends en gardant les genoux dans l’axe des pieds. Travaille l’intérieur des cuisses.",()=>VE.barF(22,78,27)+vfig({H:[50,19],S:[50,28],P:[50,52],Le:[40,32],Lh:[34,27],Re:[60,32],Rh:[66,27],Lk:[32,58],Rk:[68,58],Lf:[26,76],Rf:[74,76]})+VE.ar(90,62,90,38)],
  ["Un pied posé sur un step devant toi. Descends en pliant surtout la jambe du step, puis remonte en poussant sur ce pied.",()=>VE.step(60,76,64)+vfig({H:[50,15],S:[48,24],P:[48,46],Le:[44,31],Lh:[50,24],Re:[45,32],Rh:[51,25],Lk:[62,52],Lf:[67,64],Rk:[44,60],Rf:[40,76]})+VE.plate(48,24)+VE.ar(86,58,86,34)],
  ["Pied arrière posé sur un banc derrière toi. Descends le genou arrière vers le sol, le genou avant reste au-dessus du pied avant.",()=>VE.bench(6,28,50)+vfig({H:[50,17],S:[48,26],P:[46,48],Le:[44,33],Lh:[50,26],Re:[45,34],Rh:[51,27],Lk:[62,56],Lf:[61,76],Rk:[40,66],Rf:[24,50]})+VE.plate(48,26)+VE.ar(84,34,84,58)],
  ["Barre sur le dos, grand pas en avant. Descends le genou arrière vers le sol, puis reviens pieds joints.",()=>vfig({H:[50,17],S:[50,26],P:[50,48],Le:[46,33],Lh:[52,26],Re:[47,34],Rh:[53,27],Lk:[63,59],Lf:[63,76],Rk:[40,70],Rf:[29,75]})+VE.plate(50,26)+VE.ar(80,32,80,50)],
  ["Barre tenue bras tendus. Jambes presque tendues, descends la barre le long des cuisses en reculant les fesses, dos bien plat, puis remonte.",()=>vfig({H:[72,36],S:[64,38],P:[40,40],Le:[63,50],Lh:[61,62],Re:[64,50],Rh:[62,62],Lk:[43,58],Rk:[45,58],Lf:[45,76],Rf:[47,76]})+VE.plate(61,63)+VE.ar(84,66,84,42)]]
};
function vxSvg(k,i){const v=VX[k]&&VX[k][i];return v?`<svg class="vsv" viewBox="0 0 100 80" aria-hidden="true"><line x1="2" y1="77" x2="98" y2="77" stroke="#CED4DA" stroke-width="1.5"/>${v[1]()}</svg>`:""}
function vxTxt(k,i){const v=VX[k]&&VX[k][i];return v?v[0]:""}

function drawVar(){const L=LOG;const m=slotInfo(L.slot);const V=VARS[m.k];
  openModal(`<div class="sh">${icon(m.ic,40)}<h2>Machine ${lab(L.slot)} : ${esc(m.name)}</h2><button class="x" data-act="close">✕</button></div>
   <p class="vq">Quel exercice as-tu fait ?</p><div class="vgrid">${V.map((v,i)=>`<button class="vbtn vx" data-act="lvar" data-i="${i}">${vxSvg(m.k,i)}<div class="vxt"><b>${esc(v[0])}</b><span class="vmus">${esc(v[1])}</span><span class="vdesc">${esc(vxTxt(m.k,i))}</span></div></button>`).join("")}</div>`,true)}

const QREPS=[10,15,20,30],QSETS=[1,2,3,4,5].map(s=>[s,QREPS]),QKG=[5,10,15,20,25,30,45,50];
function drawQuick(m,fs){const L=LOG,inc=m.inc||2.5;const std=QSETS.some(([s,r])=>s===L.sets&&r.includes(L.reps));
  if(!L.std0&&!L.ref&&!std&&!L.oth)L.ref=[L.sets,L.reps];L.std0=true;
  const cb=(s,r,x)=>`<button class="qb" aria-pressed="${L.sets===s&&L.reps===r}" data-act="combo" data-s="${s}" data-r="${r}">${x||""}${s} × ${r}</button>`;
  const ar=(d,v,c)=>`<button class="qar" data-act="kg" data-v="${d*v}" aria-label="${d>0?"Ajouter":"Retirer"} ${fmtN(v,1)} kg">${c} ${fmtN(v,1)}</button>`;
  return `<div class="qgrid"><section><label class="f">Séries × répétitions</label>${L.ref?`<div class="qrow">${cb(L.ref[0],L.ref[1],L.prog?"🎯 Prévu : ":"↺ Dernière fois : ")}</div>`:""}
   ${QSETS.map(([s,r])=>`<div class="qrow q4">${r.map(x=>cb(s,x)).join("")}</div>`).join("")}
   ${L.oth?`<div class="kgrow qoth"><input type="number" min="1" max="20" value="${L.sets}" data-chg="qs" aria-label="Séries"><b>×</b><input type="number" min="1" max="200" value="${L.reps}" data-chg="qr" aria-label="Répétitions"></div>`:`<button class="linkbtn" data-act="qoth">Autre format…</button>`}</section>
  <section><label class="f">Poids (kg)</label><div class="qkg">${QKG.map(k=>`<button class="qb" aria-pressed="${+L.kg===k}" data-act="kgset" data-v="${k}">${k} kg</button>`).join("")}</div>
   <label class="f">Ajuster le poids exact</label><div class="qadj">${ar(-1,inc,"▼")}${inc!==.5?ar(-1,.5,"▼"):""}<input type="number" step="0.5" min="0" value="${L.kg}" data-chg="kg" aria-label="Charge en kg">${inc!==.5?ar(1,.5,"▲"):""}${ar(1,inc,"▲")}</div><span class="small muted">0 = poids du corps</span>${fs}</section></div>`}
function drawLog(){const L=LOG;const m=slotInfo(L.slot);const sel=P(UI.st);
  const fs=`   <label class="f">Ressenti</label><div class="chips"><button class="chip" aria-pressed="${L.feel==="facile"}" data-act="lv" data-k="feel" data-v="facile">😊 Facile</button><button class="chip" aria-pressed="${L.feel==="moyen"}" data-act="lv" data-k="feel" data-v="moyen">🙂 Moyen</button><button class="chip" aria-pressed="${L.feel==="dur"}" data-act="lv" data-k="feel" data-v="dur">😣 Difficile</button></div>
   <div class="sumup">${L.cardio?(L.um?`${L.str} coups de bras`:`${L.min} minutes`):`${L.sets} × ${L.reps}${L.kg?` à ${fmtN(L.kg,1)} kg`:" au poids du corps"}`}</div>
`;
  const ch=(k,vals,suf="")=>`<div class="chips">${vals.map(v=>`<button class="chip" aria-pressed="${L[k]===v}" data-act="lv" data-k="${k}" data-v="${v}">${v}${suf}</button>`).join("")}</div>`;
  openModal(`<div class="sh">${icon(m.ic,40)}<h2>Machine ${lab(L.slot)} : ${esc(m.name)}${L.var?` · ${esc(L.var)}`:""}</h2>${canMax(m)?(()=>{const x=maxOf(UI.st,m.k,L.var);return `<button class="mxico" data-act="mxopen" aria-pressed="${!!L.mx}" title="Noter mon poids maximum" aria-label="Noter mon poids maximum sur cette machine"><span>🏋️</span><b>${x?fmtN(x.kg,1)+" kg":"Max ?"}</b></button>`})():""}<button class="x" data-act="close">✕</button></div>
   ${L.var?`<button class="linkbtn" data-act="chvar">↩ Changer d’exercice</button>`:""}
   <p class="small muted">${esc(pName(sel))} · ${esc(m.mus.join(" · "))}</p>
   ${canMax(m)?`<label class="f" for="lgMode">Que veux-tu noter ?</label><select id="lgMode" class="lgmode" data-chg="lmode"><option value="series" ${L.mx?"":"selected"}>📝 Mes séries</option><option value="max" ${L.mx?"selected":""}>🏋️ Charge maximale</option></select>`:""}
   ${L.mx?drawMax(m):`${L.cardio?`${m.k==="rameur"?`<label class="f">Que veux-tu noter ?</label><div class="rowm"><button class="qb" data-act="rowm" data-v="0" aria-pressed="${!L.um}">⏱ Minutes</button><button class="qb" data-act="rowm" data-v="1" aria-pressed="${!!L.um}">🚣 Coups de bras</button></div>`:""}${L.um?`<label class="f">Nombre de coups de bras</label><div class="rowm">${STR.map(v=>`<button class="qb" aria-pressed="${L.str===v}" data-act="lv" data-k="str" data-v="${v}">${v}</button>`).join("")}</div>`:`<label class="f">Durée (minutes)</label>${ch("min",[5,8,10,12,15,20,25,30]," min")}`}`:`${drawQuick(m,fs)}`}
   ${L.cardio?fs:""}
   <div class="actions">${L.prog?`<button class="btn ghost" data-act="lskip">✗ Pas fait</button><button class="btn primary" data-act="logsave">✔ Fait</button>`:`<button class="btn ghost" data-act="close">Annuler</button><button class="btn primary" data-act="logsave">Enregistrer dans ma fiche</button>`}</div>`}`,!L.cardio)}
function maxPrev(m,kg){return kg>0?Object.values(GOALS).map(g=>`<span><b>${g.emo} ${g.l}</b><i>${fmtN(pctKg(kg,g.pct,m.inc||2.5),1)} kg</i><small>${Math.round(g.pct*100)} %</small></span>`).join(""):`<em>Indique un poids pour voir les charges qui te seront proposées.</em>`}
function maxSum(){const w=+LOG.mxkg||0,r=LOG.mxr;return w>0?(r>1?`Max estimé : ${fmtN(est1(w,r),1)} kg <small>(${fmtN(w,1)} kg × ${r} rép.)</small>`:`Max : ${fmtN(w,1)} kg`):"Max : –"}
function drawMax(m){const L=LOG,h=maxHist(UI.st,m.k,L.var),last=h[h.length-1],inc=m.inc||2.5;
  return `<label class="f" >Sur combien de répétitions ?</label><div class="mxreps" role="group">${[1,2,3].map(r=>`<button class="qb" aria-pressed="${L.mxr===r}" data-act="mxr" data-v="${r}">${r} rép.</button>`).join("")}</div><label class="f" for="lgMax">Poids soulevé (kg)</label><div class="kgrow"><button class="btn" data-act="mxkg" data-v="-${inc}">−${fmtN(inc,1)}</button><input id="lgMax" type="number" inputmode="decimal" step="0.5" min="0" value="${L.mxkg||""}" placeholder="0" data-chg="mxkg"><button class="btn" data-act="mxkg" data-v="${inc}">+${fmtN(inc,1)}</button><span class="small muted">le plus lourd que tu peux soulever <b>${L.mxr} fois</b>, avec un geste correct${useMax(m)?"":" (lest ajouté au poids du corps)"}</span></div><div class="sumup mxsum">${maxSum()}</div>
   ${last?`<p class="small mxlast">📈 Évolution : ${h.slice(-5).map(x=>`<span><b>${fmtN(x.kg,1)} kg</b>${x.r>1?` (${fmtN(x.w,1)} × ${x.r})`:""} <i>${new Date(x.ts).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</i></span>`).join(" → ")}${h.length>1&&last.kg!==h[0].kg?` · <b class="${last.kg>h[0].kg?"up":"dn"}">${last.kg>h[0].kg?"+":"−"}${fmtN(Math.abs(last.kg-h[0].kg),1)} kg</b>`:""} <button class="linkbtn" data-act="mxdel">Supprimer la dernière valeur</button></p>`:""}
   ${useMax(m)?`<label class="f">Charges qui te seront proposées</label><div class="mxprev">${maxPrev(m,est1(+L.mxkg||0,L.mxr))}</div>`:""}
   <div class="tsafe"><b>⚠️ Sécurité</b><ul><li>S’échauffer avec des charges légères et monter progressivement</li><li>Toujours avec un pareur et l’accord de l’enseignant</li><li>S’arrêter dès que le geste se dégrade</li></ul></div>
   <div class="actions"><button class="btn ghost" data-act="close">Annuler</button><button class="btn primary" data-act="mxsave">Enregistrer ma charge maximale</button></div>`}
let CFG=null;
function openCfg(i){const s=slot(i);CFG={i,k:s?s.k:null,name:s?s.name||"":"",kg:s?s.kg:null,inc:s&&+s.inc>0?+s.inc:2.5,mus:s&&s.mus?s.mus.join(", "):"",g:"all"};drawCfg()}
function drawCfg(){const C=CFG;const m=C.k?CAT[C.k]:null;const list=CATALOG.filter(x=>C.g==="all"||x.g===C.g);
  openModal(`<div class="sh"><h2>Emplacement ${lab(C.i)}</h2><button class="x" data-act="close">✕</button></div>
   <div class="chips" style="margin-bottom:10px"><button class="chip" aria-pressed="${C.g==="all"}" data-act="cg" data-v="all">Toutes</button>${Object.entries(GROUPS).map(([k,g])=>`<button class="chip" aria-pressed="${C.g===k}" data-act="cg" data-v="${k}"><i class="dot" style="background:${g.c}"></i>${g.l}</button>`).join("")}</div>
   <div class="catalog">${list.map(x=>`<button class="cat ${C.k===x.k?"on":""}" data-act="ck" data-v="${x.k}" style="--g:${GROUPS[x.g].c}">${icon(x.ic,34)}<b>${esc(x.n)}</b><span>${esc(x.mus.slice(0,2).join(" · "))}</span></button>`).join("")}</div>
   ${m?`<div class="formgrid"><label class="f">Nom affiché<input type="text" value="${esc(C.name||m.n)}" data-chg="cname"></label>${m.cardio?"":`<label class="f">Charge de départ (kg)<input type="number" step="0.5" min="0" value="${C.kg??m.kg}" data-chg="ckg"></label><label class="f">Augmentation des charges (kg, à 0,5 près)<span class="incrow"><input type="number" step="0.5" min="0.5" value="${C.inc||2.5}" data-chg="cinc" id="cincIn">${[1,2,2.5,5,10].map(v=>`<button type="button" class="chip" aria-pressed="${+C.inc===v}" data-act="cincv" data-v="${v}">${fmtN(v,1)}</button>`).join("")}</span><small class="muted">Les charges proposées aux élèves augmentent de ce pas sur cette machine.</small></label>`}
   <label class="f" style="grid-column:1/-1">Muscles travaillés (séparés par des virgules)<input type="text" value="${esc(C.mus||m.mus.join(", "))}" data-chg="cmus"></label></div>`:`<p class="small muted">Choisis une machine dans la liste.</p>`}
   <div class="actions">${slot(C.i)?`<button class="btn ghost danger" data-act="cclear">Vider l’emplacement</button>`:""}<button class="btn primary" data-act="csave" ${m?"":"disabled"}>Enregistrer</button></div>`,true)}
function askMode(){const c=cls();const s=cur();const md=(c.mode||{})[UI.st];
  if(curProg(UI.st)||(md&&md.sid===s.id)||c.logs.some(l=>l.sid===s.id&&l.st===UI.st))return;
  openModal(`<div class="sh"><h2>${esc(pName(P(UI.st)))} : comment veux-tu travailler ?</h2><button class="x" data-act="close">✕</button></div>
   <div class="mchoice"><button data-act="mode" data-v="guide"><span class="ge">✨</span><b>Le logiciel me propose une séance</b><span>Je choisis mon objectif puis une séance parmi trois propositions. L’écran m’indique les machines, les séries, les répétitions et la charge.</span></button>
   <button data-act="mode" data-v="auto"><span class="ge">🧭</span><b>Je suis autonome</b><span>Je construis ma séance moi-même : je touche chaque machine utilisée et je note ce que j’ai fait au fur et à mesure.</span></button></div>`,true)}
function rowsPos(){const m={};SR.querySelectorAll(".mrow[data-id],.k-name[data-id]").forEach(r=>{m[r.dataset.id]=r.getBoundingClientRect().top});return m}
function animRows(first,id,up){SR.querySelectorAll(".mrow[data-id],.k-name[data-id]").forEach(r=>{const f=first[r.dataset.id];if(f===undefined)return;const dy=f-r.getBoundingClientRect().top;if(Math.abs(dy)>1)r.animate([{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}],{duration:1800,delay:500,easing:"cubic-bezier(.65,0,.35,1)",fill:"backwards"})});SR.querySelectorAll(`.mrow[data-id="${id}"],.k-name[data-id="${id}"],tr[data-row="${id}"]`).forEach(t=>{t.classList.remove("fx-up","fx-down");void t.offsetWidth;t.classList.add(up?"fx-up":"fx-down");if(t.tagName!=="TR")setTimeout(()=>t.scrollIntoView({block:"nearest",behavior:"smooth"}),2350);setTimeout(()=>t.classList.remove("fx-up","fx-down"),3400)})}
/* ---------- notes ---------- */
const NCRIT=["Ponctualité et tenue","Engagement dans l’effort","Concentration et sérieux","Respect des consignes","Rangement du matériel"];
const INV_L=["Non","Peu","Bien","Très bien"],ENT_L=["Jamais","Parfois","Souvent","Toujours"];
function ncfg(){const c=cls();c.notes=c.notes||{};const n=c.notes;n.w=n.w||{ex:8,inv:5,sec:4,ent:3};n.target=n.target||5;n.inv=n.inv||{};n.ent=n.ent||{};n.sec=n.sec||{};return n}
function noteOf(id){const c=cls();const n=ncfg();const ss=c.sessions;const per=ss.map(x=>c.logs.filter(l=>l.sid===x.id&&l.st===id).length);
  const adv=ss.map(x=>window.EPS_ADON?EPS_ADON(UI.cid,id,x.date):"");const nA=adv.filter(v=>v==="A").length,nD=adv.filter(v=>v==="D").length;const np=ss.length-nA-nD;const cyc0=per.reduce((a,b)=>a+b,0);const neutral=ss.length>0&&np<=0&&!cyc0;
  const ratio=ss.length?Math.min(1,per.reduce((a,x)=>a+Math.min(1,x/n.target),0)/Math.max(1,np)):0;const ex=neutral?0:n.w.ex*ratio;
  const iv=n.inv[id]||{};const ivn=NCRIT.filter((_,i)=>iv[i]!=null).length;const inv=Math.max(0,Math.min(n.w.inv,n.w.inv*NCRIT.reduce((a,_,i)=>a+(iv[i]||0),0)/(3*NCRIT.length)+bpSum(id)*(+musCfg().val||0)));
  const pen=(n.sec[id]||[]).length;const sec=Math.max(0,n.w.sec-pen);const ev=n.ent[id];const ent=ev==null?0:n.w.ent*ev/3;
  const mx=n.w.ex+n.w.inv+n.w.sec+n.w.ent;const raw=ex+inv+sec+ent;
  return {ex,inv,sec,ent,tot:neutral?raw/Math.max(1,mx-n.w.ex)*mx:raw,max:mx,today:per[ss.indexOf(cur())]||0,cyc:cyc0,pen,ivn,ev,nA,nD,neutral}}
function tabNotes(){const n=ncfg();const r=x=>fmtN(x,1);const W=(k,l)=>`<span class="nw"><b>${l}</b><button class="btn sm ghost" data-act="nw" data-k="${k}" data-d="-1">−</button><b>${k==="target"?n.target:n.w[k]}</b><button class="btn sm ghost" data-act="nw" data-k="${k}" data-d="1">＋</button></span>`;
  const tot=n.w.ex+n.w.inv+n.w.sec+n.w.ent;
  return `<div class="notes"><div class="banner">📝 <b>Barème</b> (total sur ${tot}) : ${W("ex","🏋️ Exercices")}${W("inv","💪 Investissement")}${W("sec","🦺 Sécurité")}${W("ent","🤝 Entraide")}${W("target","Objectif d’exercices par séance")}</div>
   <p class="small muted">🏋️ Exercices : calculé automatiquement d’après les exercices notés à chaque séance du cycle (objectif ${n.target} par séance) ; les séances où l’élève est coché A (absent) ou D (dispensé) ne sont pas comptées contre lui. 💪 Investissement : 5 critères notés par l’enseignant. 🦺 Sécurité : chaque retrait enlève 1 point. 🤝 Entraide et solidarité : noté par l’enseignant.</p>
   <table class="ntb"><tr><th>Élève</th><th>🏋️ Exercices<small>/${n.w.ex}</small></th><th>💪 Investissement<small>/${n.w.inv}</small></th><th>🦺 Sécurité<small>/${n.w.sec}</small></th><th>🤝 Entraide<small>/${n.w.ent}</small></th><th>Note<small>/${tot}</small></th></tr>
   ${players().map(p=>{const q=noteOf(p.id);return `<tr data-row="${p.id}"><td><button class="nname" data-act="fiche" data-id="${p.id}"><b>${esc((p.nom||"").toUpperCase())}</b> ${esc(p.prenom||"")}</button></td>
     <td><b>${q.neutral?"—":r(q.ex)}</b><small>séance : ${q.today} · cycle : ${q.cyc}${q.nA?` · <b style="color:#E03131">${q.nA} abs.</b>`:""}${q.nD?` · <b style="color:#1C7ED6">${q.nD} disp.</b>`:""}</small></td>
     <td><button class="btn sm" data-act="inv" data-id="${p.id}">${q.ivn?`<b>${r(q.inv)}</b> · ${q.ivn}/${NCRIT.length} critères`:"Noter"}</button></td>
     <td><span class="nsec"><b>${r(q.sec)}</b><button class="btn sm nminus" data-act="secMinus" data-id="${p.id}">−1</button>${q.pen?`<button class="btn sm ghost" data-act="secUndo" data-id="${p.id}" title="Annuler le dernier retrait">↩</button>`:""}</span></td>
     <td><span class="nent">${[0,1,2,3].map(v=>`<button class="${q.ev===v?"on":""}" data-act="ent" data-id="${p.id}" data-v="${v}" title="${ENT_L[v]}">${ENT_L[v]}</button>`).join("")}</span></td>
     <td class="ntot">${r(q.tot)}</td></tr>`}).join("")}</table></div>`}
function openInv(id){const n=ncfg();const iv=n.inv[id]||{};const q=noteOf(id);
  openModal(`<div class="sh"><h2>💪 Investissement · ${esc(pName(P(id)))}</h2><button class="x" data-act="close">✕</button></div><p class="small muted">Note : <b>${fmtN(q.inv,1)} / ${n.w.inv}</b></p>
   ${NCRIT.map((cr,i)=>`<div class="ncr"><span>${cr}</span><div class="chips">${[0,1,2,3].map(v=>`<button class="chip" aria-pressed="${iv[i]===v}" data-act="invSet" data-id="${id}" data-i="${i}" data-v="${v}">${INV_L[v]}</button>`).join("")}</div></div>`).join("")}
   <div class="actions"><button class="btn primary" data-act="close">Terminé</button></div>`)}
function secBox(id){const n=ncfg();const a=n.sec[id]||[];const c=cls();
  return `<div class="secbox"><div><b>🦺 Sécurité : ${Math.max(0,n.w.sec-a.length)} / ${n.w.sec}</b><span class="small muted">${a.length?a.map(x=>{const k=c.sessions.findIndex(z=>z.id===x.sid);return `−1 le ${new Date(x.ts).toLocaleDateString("fr-FR")}${k>=0?" (séance "+(k+1)+")":""}`}).join(" · "):"Aucun retrait"}</span></div><span class="spacer"></span><button class="btn sm nminus" data-act="secMinus" data-id="${id}" data-f="1">−1 sécurité 🔒</button>${a.length?`<button class="btn sm ghost" data-act="secUndo" data-id="${id}" data-f="1">↩ Annuler le dernier</button>`:""}</div>`}
function gainTxt(id,before){const g=ptsOf(id)-before;return g>0?`✅ Noté : +${g} point${g>1?"s":""} !`:"✅ Noté dans la fiche de séance"}
/* ---------- actions ---------- */
const ACT={
 home(){exit()},
 tab(t){const v=t.dataset.v;if(v==="notes"){EPS.withPin(()=>{UI.tab="notes";UI.edit=false;render()});return}if(v==="config"){EPS.withPin(()=>{UI.tab="config";UI.edit=true;render()});return}UI.tab=v;UI.edit=false;render()},
 lock(){if(isUnl()){EPS.setUnl(false);render()}else EPS.withPin(()=>render())},
 edit(){EPS.withPin(()=>{UI.edit=true;UI.tab="config";render()})},
 nw(t){const n=ncfg();const k=t.dataset.k,d=+t.dataset.d;if(k==="target")n.target=Math.max(1,Math.min(20,n.target+d));else n.w[k]=Math.max(0,Math.min(20,n.w[k]+d));mark("c_"+UI.cid);render()},
 inv(t){openInv(t.dataset.id)},
 invSet(t){const n=ncfg();const id=t.dataset.id;const iv=n.inv[id]=n.inv[id]||{};const i=+t.dataset.i,v=+t.dataset.v;if(iv[i]===v)delete iv[i];else iv[i]=v;mark("c_"+UI.cid);render();openInv(id)},
 ent(t){const n=ncfg();const id=t.dataset.id,v=+t.dataset.v;if(n.ent[id]===v)delete n.ent[id];else n.ent[id]=v;mark("c_"+UI.cid);render()},
 secMinus(t){const id=t.dataset.id,f=t.dataset.f;EPS.withPin(()=>{const _f=rowsPos();const n=ncfg();(n.sec[id]=n.sec[id]||[]).push({ts:Date.now(),sid:UI.sid});mark("c_"+UI.cid);render();animRows(_f,id,false);window.EPS_SND&&EPS_SND("lose");if(f)openFiche(id);toast(`🦺 −1 sécurité : ${pName(P(id))}`)})},
 secUndo(t){const id=t.dataset.id,f=t.dataset.f;EPS.withPin(()=>{const n=ncfg();const a=n.sec[id];if(a&&a.length)a.pop();mark("c_"+UI.cid);render();if(f)openFiche(id);toast("Retrait annulé")})},
 pick(t){if(UI.st!==t.dataset.id&&window.EPS_ADON&&EPS_ADON(UI.cid,t.dataset.id,todayISO())==="A"){toast("⛔ "+pName(P(t.dataset.id))+" est coché absent (A) aujourd’hui : on ne peut rien lui noter.");return}if(UI.st!==t.dataset.id&&window.EPS_ISD&&EPS_ISD(UI.cid,t.dataset.id)){EPS_DISPOP(pName(P(t.dataset.id)),"musculation");return}if(UI.tab==="seance")UI.tab="salle";UI.st=UI.st===t.dataset.id?null:t.dataset.id;UI.pgoal=null;UI.pv=0;render();if(UI.st&&UI.tab==="salle"&&!UI.edit&&!curProg(UI.st))askMode()},
 mode(t){const c=cls();const v=t.dataset.v;c.mode=c.mode||{};c.mode[UI.st]={sid:UI.sid,m:v};mark("c_"+UI.cid);closeModal();
   if(v==="guide"){UI.tab="seance";render()}else{render();toast("Clique sur chaque machine utilisée pour noter ce que tu as fait")}},
 autonome(){const c=cls();c.mode=c.mode||{};c.mode[UI.st]={sid:UI.sid,m:"auto"};if(c.prog&&c.prog[UI.st]&&c.prog[UI.st].sid===UI.sid)delete c.prog[UI.st];mark("c_"+UI.cid);closeModal();UI.tab="salle";render();toast("🧭 Mode autonome : touche chaque machine utilisée pour noter ce que tu as fait")},
 lskip(){const c=cls();const i=LOG.slot;c.skip=c.skip||{};const a=c.skip[UI.st]=c.skip[UI.st]||{};const sk=a[UI.sid]=a[UI.sid]||[];
   c.logs=c.logs.filter(l=>!(l.sid===UI.sid&&l.st===UI.st&&l.prog&&l.slot===i));if(!sk.includes(i))sk.push(i);mark("c_"+UI.cid);closeModal();render();toast(`✗ ${lab(i)} pas fait`)},
 bpopen(t,e){if(e)e.stopPropagation();EPS.withPin(()=>{UI.bpn=1;openBP(t.dataset.id)})},
 pmcfg(){EPS.withPin(musPMcfg)},
 rmexp(){if(!filled()){toast("La salle est vide : place d’abord des machines");return}const r=S.room;EPS.shareSave("salle",filled()+(filled()>1?" machines":" machine"),JSON.parse(JSON.stringify({length:r.length,width:r.width,v:2,n1:r.n1,n2:r.n2,slots:r.slots})))},
 rmimp(){EPS.withPin(()=>EPS.sharePick("salle"))},
 bpplus(t,e){if(e)e.stopPropagation();EPS.withPin(()=>musPM(t.dataset.id,1))},
 bpminus(t,e){if(e)e.stopPropagation();EPS.withPin(()=>musPM(t.dataset.id,-1))},
 bpn(t){UI.bpn=+t.dataset.v;openBP(t.dataset.id)},
 bpgo(t){const id=t.dataset.id,sg=+t.dataset.s;const L=sg>0?BP_PLUS:BP_MOINS;const c=cls();c.bp=c.bp||{};const _f=rowsPos();(c.bp[id]=c.bp[id]||[]).push({ts:Date.now(),sid:UI.sid,pts:sg*(UI.bpn||1),reason:L[+t.dataset.i]});mark("c_"+UI.cid);closeModal();render();animRows(_f,id,sg>0);window.EPS_SND&&EPS_SND(sg>0?"ok":"lose");toast(`${pName(P(id))} : ${sg>0?"+":"−"}${UI.bpn||1} (${L[+t.dataset.i]})`)},
 bpdel(t){const c=cls();c.bp=c.bp||{};c.bp[t.dataset.id]=(c.bp[t.dataset.id]||[]).filter(e=>String(e.ts)!==t.dataset.ts);mark("c_"+UI.cid);render();openBP(t.dataset.id)},
 mfm(t){UI.mfm=t.dataset.k;openFiche(t.dataset.id)},
 closesess(){EPS.withPin(()=>{const c=cls();const s=cur();if(!s||!confirm(`Clôturer la séance ${c.sessions.indexOf(s)+1} de musculation ?\n\nÀ l’accueil, le logiciel proposera ensuite de démarrer la séance ${c.sessions.indexOf(s)+2}.`))return;s.closed=true;mark("c_"+UI.cid);toast("🏁 Séance clôturée");exit()})},
 tosalle(){closeModal();UI.tab="salle";render()},
 slot(t){const i=+t.dataset.i;if(UI.edit){openCfg(i);return}if(!slot(i)){toast("Emplacement libre");return}if(!UI.st){toast("Choisis d’abord l’élève dans la liste");return}openLog(i)},
 lvar(t){const m=slotInfo(LOG.slot);if(LOG.kg0==null)LOG.kg0=LOG.kg;LOG.kg=LOG.kg0;LOG.var=VARS[m.k][+t.dataset.i][0];sugKg();LOG.mx=false;drawLog()},
 mxopen(){if(LOG.mx)LOG.mx=false;else{LOG.mx=true;maxOpen()}drawLog()},
 mxr(t){LOG.mxr=+t.dataset.v;drawLog()},
 mxkg(t){LOG.mxkg=Math.max(0,Math.round((+(LOG.mxkg||0)+(+t.dataset.v))*2)/2);drawLog()},
 mxsave(){const L=LOG,m=slotInfo(L.slot),w=Math.round((+L.mxkg||0)*100)/100,r=L.mxr||1,kg=est1(w,r);if(!(kg>0)){toast("Indique le poids de ta charge maximale");return}if(kg>500){toast("Ce poids semble trop élevé : vérifie ta saisie");return}
   const c=cls();c.max=c.max||{};const a=c.max[UI.st]=c.max[UI.st]||{},k=mxKey(m.k,L.var);(a[k]=a[k]||[]).push({kg,w,r,ts:Date.now(),sid:UI.sid});syncProg(UI.st,m.k);mark("c_"+UI.cid);closeModal();render();window.EPS_SND&&EPS_SND("ok");toast(`🏋️ Charge maximale enregistrée : ${fmtN(kg,1)} kg${r>1?" (estimée)":""}.${useMax(m)?" Les charges proposées sont adaptées.":""}`)},
 mxdel(){const L=LOG,m=slotInfo(L.slot),h=maxHist(UI.st,m.k,L.var);if(!h.length||!confirm(`Supprimer la charge maximale de ${fmtN(h[h.length-1].kg,1)} kg ?`))return;h.pop();maxOpen();syncProg(UI.st,m.k);mark("c_"+UI.cid);render();drawLog()},
 chvar(){drawVar()},
 lv(t){const k=t.dataset.k;LOG[k]=k==="feel"?t.dataset.v:+t.dataset.v;drawLog()},
 combo(t){LOG.sets=+t.dataset.s;LOG.reps=+t.dataset.r;drawLog()},
 bdopen(){UI.bodyJust=null;openBody()},
 bdsave(){const x=bdRead();if(!bdOk(x)){toast("Indique une taille de 100 à 230 cm et un poids de 20 à 200 kg");return}const c=cls();c.body=c.body||{};(c.body[UI.st]=c.body[UI.st]||[]).push({cm:x.cm,kg:x.kg,ts:Date.now()});mark("c_"+UI.cid);UI.bodyJust=UI.st;render();openBody();toast("📏 Enregistré : les prochaines séances proposées en tiennent compte")},
 bddel(){const c=cls();if(!confirm("Effacer la taille et le poids de cet élève ?"))return;if(c.body)delete c.body[UI.st];mark("c_"+UI.cid);closeModal();render()},
 objtog(){OBJ=!objOn();try{EPSStore.setItem("musc.obj",OBJ?"1":"0")}catch(e){}render()},
 cdcfg(){EPS.withPin(openCD)},
 cdadd(){const t=($("#cdT").value||"").trim(),k=$("#cdK").value,n=Math.round(parseFloat($("#cdN").value));if(!t||!(n>0)){toast("Donne un nom et un objectif au défi");return}const c=cls();(c.cdef=c.cdef||[]).push({id:uid(),t,k,n,ts:Date.now()});mark("c_"+UI.cid);render();openCD();toast("⭐ Défi ajouté")},
 cddel(t){const c=cls();if(!confirm("Supprimer ce défi et son badge de classe ?"))return;c.cdef=(c.cdef||[]).filter(x=>x.id!==t.dataset.id);mark("c_"+UI.cid);render();openCD()},
 cdreset(){const c=cls();delete c.cobj;mark("c_"+UI.cid);render();openCD()},
 cdsave(){const o={};let bad=false;SR.querySelectorAll("[data-cd]").forEach(e=>{(o[e.dataset.cd]=o[e.dataset.cd]||[])[+e.dataset.i]=Math.round(+e.value)});Object.values(o).forEach(a=>{if(!a.every((n,i)=>n>0&&(!i||n>a[i-1])))bad=true});if(bad){toast("Les trois objectifs doivent être croissants");return}cls().cobj=o;mark("c_"+UI.cid);closeModal();render();toast("✓ Objectifs enregistrés")},
 rowm(t){LOG.um=t.dataset.v==="1";drawLog()},
 kgset(t){LOG.kg=+t.dataset.v;drawLog()},
 qoth(){LOG.oth=true;drawLog()},
 kg(t){LOG.kg=Math.max(0,Math.round((+LOG.kg+(+t.dataset.v))*2)/2);drawLog()},
 rkper(t){UI.rkS=t.dataset.v==="s";render()},
 ptinfo(){openPts()},
 ptcfg(){EPS.withPin(()=>{render();openPtCfg()})},
 ptreset(){delete S.room.pts;mark("room");render();openPtCfg();toast("Points d’origine rétablis")},
 ptsave(){const o={};SR.querySelectorAll("[data-pt]").forEach(e=>{const v=parseFloat(e.value);if(Number.isFinite(v))o[e.dataset.pt]=Math.max(0,Math.min(100,v))});S.room.pts=o;mark("room");closeModal();render();toast("✓ Points du classement enregistrés")},
 logsave(){const _f=rowsPos();const pb=ptsOf(UI.st);const c=cls();const L=LOG;const bu=blevels(UI.st);c.logs.push({id:uid(),sid:UI.sid,st:UI.st,slot:L.slot,var:L.var||null,sets:L.cardio?null:L.sets,reps:L.cardio?null:L.reps,kg:L.cardio?null:+L.kg||0,min:L.cardio?(L.um?strMin(L.str):L.min):null,...(L.cardio&&L.um?{str:L.str}:{}),feel:L.feel,prog:L.prog,ts:Date.now()});
   if(L.prog){const sk=((c.skip||{})[UI.st]||{})[UI.sid];if(sk){const k=sk.indexOf(L.slot);if(k>=0)sk.splice(k,1)}const pr=curProg(UI.st);const ds=new Set(c.logs.filter(l=>l.sid===UI.sid&&l.st===UI.st&&l.prog).map(l=>l.slot));if(pr&&pr.items.every(it=>ds.has(it.slot))){c.perfect=c.perfect||{};const a=c.perfect[UI.st]=c.perfect[UI.st]||[];if(!a.includes(UI.sid)){a.push(UI.sid);if(window.EPS_CONFETTI)setTimeout(()=>EPS_CONFETTI(),500)}}}
   mark("c_"+UI.cid);closeModal();render();animRows(_f,UI.st,true);window.EPS_SND&&EPS_SND("ok");toast(gainTxt(UI.st,pb));setTimeout(()=>badgeCheck(UI.st,bu),900)},
 dellog(t){const c=cls();c.logs=c.logs.filter(l=>l.id!==t.dataset.id);mark("c_"+UI.cid);render()},
 goal(t){const c=cls();c.goals[UI.st]=t.dataset.v;UI.pgoal=t.dataset.v;UI.pv=0;mark("c_"+UI.cid);render()},
 morep(){UI.pv=(UI.pv||0)+3;render()},
 accept(t){const c=cls();const g=UI.pgoal||c.goals[UI.st];c.prog=c.prog||{};c.prog[UI.st]={sid:UI.sid,goal:g,variant:+t.dataset.v,items:propose(UI.st,g,+t.dataset.v)};mark("c_"+UI.cid);UI.tab="salle";render();toast(`✅ Séance enregistrée pour ${pName(P(UI.st))}`)},
 unprog(){const c=cls();if(c.prog&&c.prog[UI.st]&&confirm("Abandonner cette séance et revenir aux propositions ?")){delete c.prog[UI.st];mark("c_"+UI.cid);closeModal();UI.tab="seance";UI.full=false;render()}},
 viewProg(){progSheet()},
 mdone(t){const i=+t.dataset.i;const c=cls();const pr=curProg(UI.st);if(!pr)return;const x=pr.items.find(it=>it.slot===i);if(!x)return;const bu=blevels(UI.st);
   c.logs.push({id:uid(),sid:UI.sid,st:UI.st,slot:i,sets:x.cardio?null:x.sets,reps:x.cardio?null:x.reps,kg:x.cardio?null:x.kg,min:x.cardio?x.min:null,feel:"moyen",prog:true,ts:Date.now()});
   const sk=((c.skip||{})[UI.st]||{})[UI.sid];if(sk){const k=sk.indexOf(i);if(k>=0)sk.splice(k,1)}
   const doneSlots=new Set(c.logs.filter(l=>l.sid===UI.sid&&l.st===UI.st&&l.prog).map(l=>l.slot));if(pr.items.every(it=>doneSlots.has(it.slot))){c.perfect=c.perfect||{};const a=c.perfect[UI.st]=c.perfect[UI.st]||[];if(!a.includes(UI.sid))a.push(UI.sid)}
   mark("c_"+UI.cid);render();toast(`✔ ${lab(i)} fait`);setTimeout(()=>badgeCheck(UI.st,bu),900)},
 mundo(t){const i=+t.dataset.i;const c=cls();const L=c.logs.filter(l=>l.sid===UI.sid&&l.st===UI.st&&l.prog&&l.slot===i).sort((a,b)=>b.ts-a.ts)[0];if(L){c.logs=c.logs.filter(l=>l!==L);mark("c_"+UI.cid);render()}},
 mskip(t){const i=+t.dataset.i;const c=cls();c.skip=c.skip||{};const a=c.skip[UI.st]=c.skip[UI.st]||{};const sk=a[UI.sid]=a[UI.sid]||[];
   const L=c.logs.filter(l=>l.sid===UI.sid&&l.st===UI.st&&l.prog&&l.slot===i);if(L.length){c.logs=c.logs.filter(l=>!L.includes(l))}
   const k=sk.indexOf(i);if(k>=0)sk.splice(k,1);else sk.push(i);mark("c_"+UI.cid);render()},
 full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>toast("Plein écran non autorisé ici"));else document.exitFullscreen().catch(()=>{})}catch(e){}},
 regen(){UI.tab="seance";render()},
 pdone(t){const _f=rowsPos();const pb=ptsOf(UI.st);const c=cls();const bu=blevels(UI.st);const x=c.prog[UI.st].items[+t.dataset.i];c.logs.push({id:uid(),sid:UI.sid,st:UI.st,slot:x.slot,sets:x.cardio?null:x.sets,reps:x.cardio?null:x.reps,kg:x.cardio?null:x.kg,min:x.cardio?x.min:null,feel:t.dataset.f,prog:true,ts:Date.now()});
   const doneSlots=new Set(c.logs.filter(l=>l.sid===UI.sid&&l.st===UI.st&&l.prog).map(l=>l.slot));if(c.prog[UI.st].items.every(it=>doneSlots.has(it.slot))){c.perfect=c.perfect||{};const a=c.perfect[UI.st]=c.perfect[UI.st]||[];if(!a.includes(UI.sid))a.push(UI.sid)}
   mark("c_"+UI.cid);const sheet=!!SR.querySelector(".fullsheet");render();if(sheet)progSheet();else animRows(_f,UI.st,true);toast(gainTxt(UI.st,pb));setTimeout(()=>badgeCheck(UI.st,bu),900)},
 fiche(t){openFiche(t.dataset.id)},
 legendTbl(){openModal(`<div class="sh"><h2>Plan détaillé de la salle</h2><button class="x" data-act="close">✕</button></div><table class="tb"><tr><th>N°</th><th>Machine</th><th>Muscles travaillés</th><th>Charge</th></tr>${[...Array.from({length:S.room.n1},(_,p)=>p),...Array.from({length:S.room.n2},(_,p)=>100+p)].map(i=>{const m=slotInfo(i);return `<tr><td><b>${lab(i)}</b></td><td>${m?esc(m.name):"—"}</td><td>${m?esc(m.mus.join(", ")):""}</td><td>${m&&!m.cardio?(m.kg?fmtN(m.kg,1)+" kg":"poids du corps"):""}</td></tr>`}).join("")}</table>`,true)},
 cg(t){CFG.g=t.dataset.v;drawCfg()},
 ck(t){CFG.k=t.dataset.v;CFG.name="";CFG.kg=null;CFG.mus="";drawCfg()},
 cincv(t){CFG.inc=+t.dataset.v;drawCfg()},
 csave(){const C=CFG;const m=CAT[C.k];if(!m)return;const mus=String(C.mus||"").split(",").map(x=>x.trim()).filter(Boolean);
   S.room.slots[C.i]={k:C.k,name:(C.name||"").trim()&&C.name.trim()!==m.n?C.name.trim():"",kg:C.kg==null||C.kg===""?m.kg:+C.kg,inc:Math.max(.5,Math.round((+C.inc||2.5)*2)/2),mus:mus.length&&mus.join(", ")!==m.mus.join(", ")?mus:null};mark("room");closeModal();render();
   const n=filled();toast(n>=total()?`✅ Salle complète : les ${n} machines sont en place !`:`Machine enregistrée (${n}/${total()})`)},
 addslot(t){const k=t.dataset.side==="1"?"n1":"n2";if(S.room[k]>=40){toast("40 emplacements maximum par côté");return}S.room[k]++;mark("room");render();toast(`Emplacement ${t.dataset.side==="1"?"A":"B"}${S.room[k]} ajouté`)},
 rmslot(t){const k=t.dataset.side==="1"?"n1":"n2";const base=t.dataset.side==="1"?0:100;if(S.room[k]<=1||slot(base+S.room[k]-1))return;S.room[k]--;mark("room");render()},
 cclear(){S.room.slots[CFG.i]=null;mark("room");closeModal();render()},
 close(){closeModal()},
 ov(t,e){if(e.target===t)closeModal()}
};
function qSum(){const L=LOG,s=SR.querySelector(".sumup");if(s)s.textContent=`${L.sets} × ${L.reps}${L.kg?` à ${fmtN(L.kg,1)} kg`:" au poids du corps"}`;SR.querySelectorAll(".qb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.act==="kgset"?+b.dataset.v===+L.kg:+b.dataset.s===L.sets&&+b.dataset.r===L.reps))}
const CHG={body(){const x=bdRead(),e=SR.querySelector("#bdImc");if(e)e.textContent="IMC : "+(bdOk(x)?fmtN(x.kg/(x.cm/100)**2,1):"–")},qs(t){LOG.sets=Math.max(1,Math.min(20,Math.round(+t.value)||1));qSum()},qr(t){LOG.reps=Math.max(1,Math.min(200,Math.round(+t.value)||1));qSum()},lmode(t){LOG.mx=t.value==="max";if(LOG.mx)maxOpen();drawLog();const f=SR.querySelector("#lgMode");if(f)f.focus()},mxkg(t){LOG.mxkg=Math.max(0,+t.value||0);const p=SR.querySelector(".mxprev");if(p)p.innerHTML=maxPrev(slotInfo(LOG.slot),est1(LOG.mxkg,LOG.mxr));const s=SR.querySelector(".mxsum");if(s)s.innerHTML=maxSum()},q(t){UI.q=t.value;const p=t.selectionStart;render();const n=SR.querySelector('[data-chg="q"]');if(n){n.focus();n.setSelectionRange(p,p)}},kg(t){LOG.kg=Math.max(0,+t.value||0);qSum()},cname(t){CFG.name=t.value},ckg(t){CFG.kg=t.value},cinc(t){CFG.inc=Math.max(.5,Math.round((+t.value||2.5)*2)/2)},cmus(t){CFG.mus=t.value}};
SR.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const f=ACT[t.dataset.act];if(f)f(t,e)});
SR.addEventListener("input",e=>{const t=e.target.closest("[data-chg]");if(t&&CHG[t.dataset.chg])CHG[t.dataset.chg](t)});
SR.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches('[role="button"][data-act]')){e.preventDefault();e.target.click();return}if(e.key==="Escape"){if($("#modal").innerHTML)closeModal();else if(UI.full){UI.full=false;render()}}});
function exit(){UI.full=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});HOST.hidden=true;document.documentElement.classList.remove("esc-on");closeModal();if(window.EPS)EPS.home(UI.cid,"musculation")}
/* ---------- schéma des muscles au survol ---------- */
const MZ=[["pecs",/pector/],["delt",/epaule/],["deltb",/arriere.*epaule/],["bic",/biceps/],["tri",/triceps/],["avb",/avant-bras/],["abs",/abdo/],["obl",/oblique|gainage/],["trap",/trapeze|^dos$/],["lat",/dorsal|^dos$/],["lomb",/lombaire|gainage|^dos$/],["glu",/fessier|hanche/],["quad",/quadri/],["isch",/ischio/],["mol",/mollet/],["add",/adducteur|hanche/]];
const MALL=["pecs","delt","deltb","bic","tri","avb","abs","obl","trap","lat","lomb","glu","quad","isch","mol","add"];
function musZones(list){const z=new Set();(list||[]).forEach(t=>{const n=String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[’']/g," ").trim();
  if(/complet/.test(n))MALL.forEach(k=>z.add(k));if(/^bras$/.test(n))["bic","tri","avb"].forEach(k=>z.add(k));if(/jambe/.test(n))["quad","isch","mol","glu","add"].forEach(k=>z.add(k));
  if(/arriere.*epaule/.test(n)){z.add("deltb");return}if(/epaule/.test(n)){z.add("delt");z.add("deltb");return}
  MZ.forEach(([k,r])=>{if(r.test(n))z.add(k)})});return z}
function bodySVG(z){const E=(id,cx,cy,rx,ry)=>`<ellipse data-z="${id}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><ellipse data-z="${id}" cx="${120-cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  const sil=`<g class="sil"><circle cx="60" cy="18" r="12"/><rect x="54" y="27" width="12" height="10"/><path d="M34,38 Q60,31 86,38 L84,100 Q60,108 36,100 Z"/><path d="M36,98 Q60,108 84,98 L87,122 L33,122 Z"/>${E("",28,60,8,20)}${E("",24,95,6,19)}${E("",22,118,5,6)}${E("",47,148,12,28)}${E("",46,190,8,21)}${E("",45,214,8,4)}</g>`;
  const F=`${E("delt",34,45,9,8)}<path data-z="pecs" d="M59,44 Q46,39 40,48 Q40,63 50,67 Q58,67 59,62 Z"/><path data-z="pecs" d="M61,44 Q74,39 80,48 Q80,63 70,67 Q62,67 61,62 Z"/>${E("bic",28,62,6,13)}${E("avb",24,94,5,14)}<rect data-z="abs" x="52" y="69" width="16" height="31" rx="5"/>${E("obl",43,84,5,13)}${E("quad",47,147,9,22)}${E("add",55,132,3.5,12)}${E("mol",46,189,5,15)}`;
  const B=`<path data-z="trap" d="M49,30 L71,30 L81,41 L60,58 L39,41 Z"/>${E("deltb",34,45,9,8)}<path data-z="lat" d="M40,50 Q37,80 53,96 L57,66 Z"/><path data-z="lat" d="M80,50 Q83,80 67,96 L63,66 Z"/><rect data-z="lomb" x="53" y="78" width="14" height="21" rx="4"/>${E("tri",28,62,6,13)}${E("avb",24,94,5,14)}${E("glu",49,112,11,10)}${E("isch",47,149,9,20)}${E("mol",46,187,7,15)}`;
  const on=s=>s.replace(/data-z="([a-z]+)"/g,(m,k)=>`class="mz ${z.has(k)?"on":""}"`);
  return `<svg viewBox="0 0 250 236" width="250" height="236" aria-hidden="true"><g>${sil}${on(F)}<path class="bh-hair" d="M48.5,15 Q49,5 60,5.5 Q71,5 71.5,15 Q66,9.5 60,10.5 Q54,9.5 48.5,15 Z"/><circle class="bh-eye" cx="55.5" cy="17" r="1.5"/><circle class="bh-eye" cx="64.5" cy="17" r="1.5"/><path class="bh-smile" d="M55,22 Q60,26.5 65,22"/><text x="60" y="233">Face</text></g><g transform="translate(130,0)">${sil}${on(B)}<circle class="bh-hair" cx="60" cy="17.5" r="12.4"/><text x="60" y="233">Dos</text></g></svg>`}
(()=>{const tip=document.createElement("div");tip.className="mtip";tip.hidden=true;let cur=-1;
  const place=e=>{const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+18,y=e.clientY+18;if(x+w>innerWidth-8)x=e.clientX-w-18;if(y+h>innerHeight-8)y=innerHeight-h-8;tip.style.left=Math.max(8,x)+"px";tip.style.top=Math.max(8,y)+"px"};
  SR.addEventListener("mousemove",e=>{if(!tip.isConnected)SR.querySelector(".esc-body").appendChild(tip);const el=e.target.closest&&e.target.closest(".slot[data-i]:not(.empty)");
    if(!el){if(!tip.hidden){tip.hidden=true;cur=-1}return}const i=+el.dataset.i;
    if(i!==cur){const m=slotInfo(i);if(!m){tip.hidden=true;return}cur=i;const z=musZones(m.mus);
      tip.innerHTML=tipHtml(i,m);tip.hidden=false}
    place(e)});
  SR.addEventListener("mouseleave",()=>{tip.hidden=true;cur=-1},true);SR.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("[data-eye]"))return;tip.hidden=true;cur=-1},true);
  SR.addEventListener("click",e=>{const ey=e.target.closest&&e.target.closest("[data-eye]");if(!ey){if(!tip.hidden&&cur===-2)tip.hidden=true;return}e.stopImmediatePropagation();e.preventDefault();
    if(!tip.isConnected)SR.querySelector(".esc-body").appendChild(tip);const i=+ey.dataset.eye;const m=slotInfo(i);if(!m)return;
    if(!tip.hidden&&tip.dataset.i==String(i)){tip.hidden=true;cur=-1;return}
    tip.innerHTML=tipHtml(i,m);tip.dataset.i=i;tip.hidden=false;cur=-2;
    const r=ey.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;let x=r.right+8,y=r.top;if(x+w>innerWidth-8)x=r.left-w-8;if(y+h>innerHeight-8)y=innerHeight-h-8;tip.style.left=Math.max(8,x)+"px";tip.style.top=Math.max(8,y)+"px"},true);
  document.addEventListener("fullscreenchange",()=>{if(!HOST.hidden&&cls())render()});})();
window.MUSC={
 info(id){const c=S.classes[id];if(!c||!c.sessions.length)return {n:0,machines:filled(),total:total()};const l=c.sessions[c.sessions.length-1];return {n:c.sessions.length,date:l.date,today:l.date===todayISO(),open:!l.closed,logs:c.logs.filter(x=>x.sid===l.id).length,machines:filled(),total:total(),list:c.sessions.map((x,k)=>({id:x.id,n:k+1,date:x.date,closed:!!x.closed,k:c.logs.filter(y=>y.sid===x.id).length}))}},
 start(id,mode,sid){const c=ensureClass(id);UI.cid=id;UI.st=null;UI.tab="salle";UI.edit=false;
   if(mode==="archive"&&c.sessions.some(x=>x.id===sid)){UI.sid=sid}else if(mode==="new"||!c.sessions.length){c.sessions.forEach(s=>s.closed=true);const s={id:uid(),date:todayISO(),closed:false};c.sessions.push(s);UI.sid=s.id}else{const l=c.sessions[c.sessions.length-1];l.closed=false;UI.sid=l.id}
   mark("c_"+id);HOST.hidden=false;HOST.scrollTop=0;document.documentElement.classList.add("esc-on");render();toast(`${EPS.name(id)} : séance de musculation ${c.sessions.indexOf(cur())+1}`);if(window.EPS&&EPS.guide)EPS.guide("musculation",UI.sid,"Séance de musculation : comment ça marche",["Choisis ton nom dans la liste.","Choisis ta séance : proposée par le logiciel, ou en autonomie.","Touche la machine quand l’exercice est fini : elle passe au <b>vert</b> ✅. Le 👁 montre les muscles travaillés."])},
 importRoom(r){const nr=cleanRoom(r),n=nr.slots.filter(Boolean).length;if(!n)throw new Error("aucune machine reconnue");
   if(!confirm(`📥 Installer cette salle de musculation (${n} machine${n>1?"s":""}) ?\n\n${filled()?`Elle remplace le plan actuel (${filled()} machines), pour toutes les classes. `:""}Les élèves, les exercices notés, les charges maximales et le barème sont conservés.`))return false;
   const bak=JSON.stringify(S);try{installRoom(nr)}catch(e){S=JSON.parse(bak);mark("room");Object.keys(S.classes).forEach(k=>mark("c_"+k));throw e}
   closeModal();if(!HOST.hidden&&cls())render();toast(`✅ Salle installée : ${n} machines`);if(window.EPS)EPS.refresh();return true},
 exportData(){return JSON.parse(JSON.stringify(S))},
 importData(o,opt){if(!o||!(o.room||o.classes))return;opt=opt||{};const old=S.classes;const u=upgrade(JSON.parse(JSON.stringify({room:o.room||S.room,classes:o.classes||{}})));
   const n={};Object.entries(u.classes).forEach(([k,c])=>{n[(opt.map||{})[k]||k]=c});S={room:u.room,classes:opt.merge?{...old,...n}:n};BC.clear();mark("room");new Set([...Object.keys(old),...Object.keys(S.classes)]).forEach(k=>mark("c_"+k))},
 adChanged(pid,v){if(UI.st===pid&&!HOST.hidden){UI.st=null;closeModal();render()}},
 sess(id){const c=S.classes[id];if(!c)return [];const L=c.sessions.map((s,i)=>({id:s.id,n:i+1,date:s.date,closed:!!s.closed,sleep:false,i,k:c.logs.filter(l=>l.sid===s.id).length}));
   Object.values(c.zz||{}).forEach(z=>L.push({id:z.s.id,n:0,date:z.s.date,closed:true,sleep:true,i:z.i-.5,k:z.logs.length}));
   return L.sort((a,b)=>a.i-b.i).map(x=>({...x,stat:x.k+" exercice"+(x.k>1?"s":"")}))},
 sop(id,sid,op){const c=S.classes[id];if(!c)return;const i=c.sessions.findIndex(s=>s.id===sid);
   const strip=()=>{const logs=c.logs.filter(l=>l.sid===sid);c.logs=c.logs.filter(l=>l.sid!==sid);const perf=[];Object.entries(c.perfect||{}).forEach(([st,a])=>{if(a.includes(sid)){perf.push(st);c.perfect[st]=a.filter(x=>x!==sid)}});Object.values(c.skip||{}).forEach(o=>delete o[sid]);return {logs,perf}};
   if(op==="del"){if(i>=0){c.sessions.splice(i,1);strip()}else if(c.zz)delete c.zz[sid]}
   else if(op==="reopen"&&i>=0){c.sessions[i].closed=false}
   else if(op==="sleep"&&i>=0){const s=c.sessions.splice(i,1)[0];s.closed=true;c.zz=c.zz||{};c.zz[sid]={s,i,...strip()}}
   else if(op==="wake"&&c.zz&&c.zz[sid]){const z=c.zz[sid];delete c.zz[sid];c.sessions.splice(Math.min(z.i,c.sessions.length),0,z.s);c.logs=c.logs.concat(z.logs);c.perfect=c.perfect||{};z.perf.forEach(st=>(c.perfect[st]=c.perfect[st]||[]).push(sid))}
   else if(i>=0){const j=op==="up"?i-1:i+1;const o=c.sessions[j];if(!o)return;const s=c.sessions[i];[s.date,o.date]=[o.date,s.date];c.sessions[i]=o;c.sessions[j]=s}
   BC.clear();mark("c_"+id)},
 onClassDeleted(id){if(S.classes[id]){delete S.classes[id];mark("c_"+id)}},
 undo:{key:()=>UI.cid,get:id=>({fp:JSON.stringify([S.room.slots,S.room.pts,S.room.pm]),d:S.classes[id]}),set(id,d){S.classes[id]=d;BC.clear();if(!d.sessions.some(s=>s.id===UI.sid)){const l=d.sessions[d.sessions.length-1];UI.sid=l&&l.id}mark("c_"+id);closeModal();render()}},
 isOpen(){return !HOST.hidden}
};
const st=document.createElement("style");st.textContent="@css:modules/musculation.css";SR.appendChild(st);
st.textContent+="@css:modules/musculation-fiche.css";
const w=document.createElement("div");w.className="esc-body";w.innerHTML='<div id="app"></div><div id="modal"></div><div id="toast"></div>';SR.appendChild(w);
})();

