(function(){"use strict";
/* ==================== ACROSPORT ==================== */
const HOST=document.getElementById("acroRoot");const SR=HOST.attachShadow({mode:"open"});
const $=s=>SR.querySelector(s);const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const todayISO=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const toast=(m,g)=>{if(window.EPS_TOAST)EPS_TOAST(m,g)};
const snd=k=>{if(window.EPS_SND)EPS_SND(k)};
/* ---------- figures (images du document « Toutes les figures acrosport ») ---------- */
const AIMG={"x1":"@asset:acrosport/x1.webp","x2":"@asset:acrosport/x2.webp","x3":"@asset:acrosport/x3.webp","x5":"@asset:acrosport/x5.webp","x6":"@asset:acrosport/x6.webp","x7":"@asset:acrosport/x7.webp","x8":"@asset:acrosport/x8.webp","x9":"@asset:acrosport/x9.webp","x10":"@asset:acrosport/x10.webp","x11":"@asset:acrosport/x11.webp","x12":"@asset:acrosport/x12.webp","x13":"@asset:acrosport/x13.webp","x14":"@asset:acrosport/x14.webp","x15":"@asset:acrosport/x15.webp","x75":"@asset:acrosport/x75.webp","x76":"@asset:acrosport/x76.webp","x77":"@asset:acrosport/x77.webp","x78":"@asset:acrosport/x78.webp","x79":"@asset:acrosport/x79.webp","x80":"@asset:acrosport/x80.webp","x81":"@asset:acrosport/x81.webp","x83":"@asset:acrosport/x83.webp","x84":"@asset:acrosport/x84.webp","x85":"@asset:acrosport/x85.webp","x86":"@asset:acrosport/x86.webp","x87":"@asset:acrosport/x87.webp","x88":"@asset:acrosport/x88.webp","x89":"@asset:acrosport/x89.webp","x90":"@asset:acrosport/x90.webp","x91":"@asset:acrosport/x91.webp","x92":"@asset:acrosport/x92.webp","x93":"@asset:acrosport/x93.webp","x94":"@asset:acrosport/x94.webp","x95":"@asset:acrosport/x95.webp","x96":"@asset:acrosport/x96.webp","x97":"@asset:acrosport/x97.webp","x98":"@asset:acrosport/x98.webp","x99":"@asset:acrosport/x99.webp","x100":"@asset:acrosport/x100.webp","x101":"@asset:acrosport/x101.webp","x102":"@asset:acrosport/x102.webp","x103":"@asset:acrosport/x103.webp","x104":"@asset:acrosport/x104.webp","x105":"@asset:acrosport/x105.webp","x106":"@asset:acrosport/x106.webp","x107":"@asset:acrosport/x107.webp","x108":"@asset:acrosport/x108.webp","x109":"@asset:acrosport/x109.webp","x110":"@asset:acrosport/x110.webp","x111":"@asset:acrosport/x111.webp","x16":"@asset:acrosport/x16.webp","x22":"@asset:acrosport/x22.webp","x23":"@asset:acrosport/x23.webp","x24":"@asset:acrosport/x24.webp","x25":"@asset:acrosport/x25.webp","x26":"@asset:acrosport/x26.webp","x27":"@asset:acrosport/x27.webp","x29":"@asset:acrosport/x29.webp","x30":"@asset:acrosport/x30.webp","x31":"@asset:acrosport/x31.webp","x32":"@asset:acrosport/x32.webp","x33":"@asset:acrosport/x33.webp","x34":"@asset:acrosport/x34.webp","x36":"@asset:acrosport/x36.webp","x37":"@asset:acrosport/x37.webp","x38":"@asset:acrosport/x38.webp","x40":"@asset:acrosport/x40.webp","x41":"@asset:acrosport/x41.webp","x42":"@asset:acrosport/x42.webp","x43":"@asset:acrosport/x43.webp","x44":"@asset:acrosport/x44.webp","x45":"@asset:acrosport/x45.webp","x46":"@asset:acrosport/x46.webp","x48":"@asset:acrosport/x48.webp","x49":"@asset:acrosport/x49.webp","x50":"@asset:acrosport/x50.webp","x57":"@asset:acrosport/x57.webp","x61":"@asset:acrosport/x61.webp","x63":"@asset:acrosport/x63.webp","x64":"@asset:acrosport/x64.webp","x65":"@asset:acrosport/x65.webp","x66":"@asset:acrosport/x66.webp","x69":"@asset:acrosport/x69.webp","x70":"@asset:acrosport/x70.webp","x82":"@asset:acrosport/x82.webp","x28":"@asset:acrosport/x28.webp","x35":"@asset:acrosport/x35.webp","x39":"@asset:acrosport/x39.webp","x47":"@asset:acrosport/x47.webp","x51":"@asset:acrosport/x51.webp","x52":"@asset:acrosport/x52.webp","x53":"@asset:acrosport/x53.webp","x54":"@asset:acrosport/x54.webp","x55":"@asset:acrosport/x55.webp","x56":"@asset:acrosport/x56.webp","x58":"@asset:acrosport/x58.webp","x59":"@asset:acrosport/x59.webp","x60":"@asset:acrosport/x60.webp","x62":"@asset:acrosport/x62.webp","x67":"@asset:acrosport/x67.webp","x68":"@asset:acrosport/x68.webp","x71":"@asset:acrosport/x71.webp","x72":"@asset:acrosport/x72.webp","x73":"@asset:acrosport/x73.webp","x74":"@asset:acrosport/x74.webp"};
const ACAT={duo:[{id:"x1",n:"Debout sur le porteur en pont",l:3},{id:"x2",n:"Brouette tenue debout",l:2},{id:"x3",n:"ATR et équilibre sur une jambe",l:4},{id:"x5",n:"Planche inclinée, porteur à genoux",l:3},{id:"x6",n:"Renversé sur le dos du porteur",l:4},{id:"x7",n:"ATR tenu par le porteur",l:4},{id:"x8",n:"Planche sur pieds et mains du porteur couché",l:4},{id:"x9",n:"Planche inclinée, pieds sur les pieds",l:2},{id:"x10",n:"L’ange : planche ventrale sur les pieds",l:3},{id:"x11",n:"Équilibre face à face, mains tenues",l:1},{id:"x12",n:"Porté à califourchon",l:2},{id:"x13",n:"Équilibre en V, mains tenues",l:1},{id:"x14",n:"Planche horizontale sur les pieds du porteur couché",l:4},{id:"x15",n:"Assis sur les pieds du porteur couché",l:3},{id:"x75",n:"Planche sur les mains du porteur couché",l:4},{id:"x76",n:"Planche, mains sur les pieds du porteur",l:4},{id:"x77",n:"Planche sur les mains, porteur jambes pliées",l:4},{id:"x78",n:"Planche tenue par le porteur à genoux",l:3},{id:"x79",n:"Assis sur les épaules, porteur à genoux",l:4},{id:"x80",n:"Planche, mains sur un banc",l:2},{id:"x81",n:"L’avion sur les épaules",l:4},{id:"x83",n:"Brouette (schéma)",l:2},{id:"x84",n:"Table sur porteur couché (schéma)",l:3},{id:"x85",n:"Le H : appui mains contre pieds (schéma)",l:3},{id:"x86",n:"Appui incliné sur le porteur (schéma)",l:2},{id:"x87",n:"Appui mains contre mains, penchés",l:1},{id:"x88",n:"Planche sur les pieds, porteur en pont d’épaules",l:4},{id:"x89",n:"Table sur le porteur en table",l:3},{id:"x90",n:"ATR tenu par le porteur debout",l:3},{id:"x91",n:"ATR avec pareur à genoux",l:3},{id:"x92",n:"Debout sur le dos du porteur en table",l:2},{id:"x93",n:"Debout sur les cuisses du porteur assis",l:3},{id:"x94",n:"Debout sur le dos du porteur à genoux",l:2},{id:"x95",n:"Assis sur les mains du porteur couché",l:4},{id:"x96",n:"Assis sur les pieds et mains du porteur couché",l:4},{id:"x97",n:"Statue miroir sur une jambe",l:1},{id:"x98",n:"Monté sur les cuisses, porteur en chaise",l:3},{id:"x99",n:"Table sur la table du porteur",l:3},{id:"x100",n:"ATR sur les pieds du porteur couché",l:5},{id:"x101",n:"Double pont, pieds contre pieds",l:2},{id:"x102",n:"Debout sur le dos, bras écartés",l:3},{id:"x103",n:"Le drapeau sur les pieds du porteur",l:5},{id:"x104",n:"À genoux sur les pieds du porteur couché",l:3},{id:"x105",n:"Pont renversé sur les pieds du porteur",l:4},{id:"x106",n:"Planche bras écartés sur les pieds du porteur",l:4},{id:"x107",n:"Pont et table en appui",l:2},{id:"x108",n:"Planche, pieds sur le dos du porteur",l:2},{id:"x109",n:"Appui pieds dans les mains du porteur",l:3},{id:"x110",n:"Debout sur les épaules",l:5},{id:"x111",n:"Debout sur la cuisse en fente arrière",l:4}],trio:[{id:"x16",n:"Assis porté par deux porteurs",l:3},{id:"x22",n:"ATR sur le porteur en table + pareur",l:4},{id:"x23",n:"Debout sur deux dos penchés",l:4},{id:"x24",n:"À quatre pattes sur deux tables",l:3},{id:"x25",n:"Planche sur porteur couché + statue",l:3},{id:"x26",n:"ATR et debout sur la table",l:4},{id:"x27",n:"ATR tenu et debout sur la table",l:4},{id:"x29",n:"Deux debout sur le porteur couché",l:4},{id:"x30",n:"La roue : appui sur porteur au sol",l:4},{id:"x31",n:"La maison : planche entre deux porteurs",l:4},{id:"x32",n:"ATR sur la table, tenu debout",l:4},{id:"x33",n:"Planche sur table + porteur debout",l:3},{id:"x34",n:"Double planche en escalier",l:4},{id:"x36",n:"Colonne : ATR et assis porté",l:5},{id:"x37",n:"Deux ATR tenus par le porteur central",l:5},{id:"x38",n:"Planche inclinée en chaîne",l:3},{id:"x40",n:"Suspendu entre deux porteurs",l:3},{id:"x41",n:"Planche inclinée sur porteur à genoux",l:4},{id:"x42",n:"Chaîne inclinée sur porteur en fente",l:4},{id:"x43",n:"Debout sur deux cuisses en fente",l:3},{id:"x44",n:"Étoile debout sur deux cuisses",l:3},{id:"x45",n:"ATR tenu par deux porteurs à genoux",l:5},{id:"x46",n:"Double planche sur porteur à genoux",l:3},{id:"x48",n:"Debout sur deux tables",l:3},{id:"x49",n:"Étoile debout sur deux tables",l:3},{id:"x50",n:"Planches croisées sur porteur à genoux",l:3},{id:"x57",n:"Debout sur deux tables, bras écartés",l:3},{id:"x61",n:"Chaîne : table, planche et ATR",l:3},{id:"x63",n:"Assis sur le porteur + appui sur table",l:4},{id:"x64",n:"Planche inclinée sur deux porteurs",l:4},{id:"x65",n:"Statues reliées au sol",l:2},{id:"x66",n:"Colonne : appui sur la table",l:4},{id:"x69",n:"Chaîne : table, planche et porteur debout",l:3},{id:"x70",n:"ATR tenu + planche sur porteur couché",l:4},{id:"x82",n:"Ligne de planches et pont",l:3}],quatuor:[{id:"x28",n:"ATR tenu par deux porteurs à genoux + base",l:4},{id:"x35",n:"Double étage : planche sur tables",l:4},{id:"x39",n:"Le cadre : planche portée en hauteur",l:4},{id:"x47",n:"La chaîne de planches",l:4},{id:"x51",n:"Double V sur porteurs couchés",l:4},{id:"x52",n:"Pyramide : ATR au sommet",l:5},{id:"x53",n:"Colonne et planche au sol",l:5},{id:"x54",n:"Pyramide à trois étages",l:5},{id:"x55",n:"Pyramide en arc",l:5},{id:"x56",n:"Le portique : deux debout sur porteurs assis",l:4},{id:"x58",n:"ATR sur double table",l:5},{id:"x59",n:"ATR tenu sur deux tables",l:5},{id:"x60",n:"Double ATR sur tables",l:5},{id:"x62",n:"Le carré : deux assis portés",l:5},{id:"x67",n:"Planche portée par deux porteurs à genoux",l:4},{id:"x68",n:"Pyramide : debout sur deux étages",l:5},{id:"x71",n:"Pyramide : debout au sommet",l:5},{id:"x72",n:"Double V sur porteurs en table",l:4},{id:"x73",n:"ATR au centre, porteurs en étoile",l:5},{id:"x74",n:"Pyramide de planches",l:4}]};
const ALV={1:{l:"Très facile",p:1},2:{l:"Facile",p:2},3:{l:"Moyen",p:4},4:{l:"Difficile",p:6},5:{l:"Très difficile",p:10}};
function afig(f){return `<img class="afig" src="${AIMG[f.id]}" alt="${f.n.replace(/"/g,"&quot;")}" loading="lazy" draggable="false">`}
/* ---------- données ---------- */
const LS="acrosport_eps_v1";const TN=["A","B","C","D","E","F"];
let S={classes:{}};try{const o=JSON.parse(EPSStore.getItem(LS)||"null");if(o&&o.classes)S=o}catch(e){}
let DB=null,UID=null;const dirty=new Set();let flushT=null;
function saveLocal(){try{EPSStore.setItem(LS,JSON.stringify(S))}catch(e){}}
function mark(k){dirty.add(k);saveLocal();if(window.EPS)EPS.fileSoon();clearTimeout(flushT);flushT=setTimeout(flush,800)}
async function flush(){if(!DB||!UID){dirty.clear();return}const ks=[...dirty];dirty.clear();for(const k of ks){const ref=DB.collection("data/users/"+UID).doc("acro_"+k);const o=k==="_cfg"?S.cfg:S.classes[k];try{if(o)await ref.set(JSON.parse(JSON.stringify(o)));else await ref.delete()}catch(e){dirty.add(k)}}}
const wt=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("t")),ms))]);
(async()=>{try{if(!window.claude||typeof claude.use!=="function")return;const db=await wt(claude.use("db"),10000);if(!db)return;const u=await wt(claude.use("user"),10000);if(!u)return;const id=await u.id();if(!id)return;
  const snap=await wt(db.collection("data/users/"+id).get(),10000);DB=db;UID=id;const mine=snap.docs.filter(d=>d.id.startsWith("acro_"));
  if(!mine.length){Object.keys(S.classes).forEach(k=>mark(k))}else{const n={classes:{}};mine.forEach(d=>{const v=d.data();if(!v)return;const k=d.id.slice(5);if(k==="_cfg")n.cfg=v;else n.classes[k]=v});S=n;saveLocal();if(!HOST.hidden)render()}
  if(window.EPS)EPS.refresh()}catch(e){}})();
const UI={cid:null,sid:null,tab:"groupes",cat:"duo",team:null,sel:null,q:""};
function cls(){return S.classes[UI.cid]}
function fpts(f){const v=((S.cfg||{}).pts||{})[f.id];return v!=null?v:ALV[f.l].p}
function fcfg(){S.cfg=S.cfg||{};S.cfg.map=S.cfg.map||{};return S.cfg}
const CATN={duo:"Duo",trio:"Trio",quatuor:"Quatuor et +"};
function figCat(f,k){return fcfg().map[f.id]||k}
function figsOf(cat){const out=[];for(const k in ACAT)for(const f of ACAT[k])if(figCat(f,k)===cat)out.push(f);return out.sort((a,b)=>a.l-b.l)}
function nDel(){return Object.values(fcfg().map).filter(v=>v==="del").length}
function ensureClass(id){if(!S.classes[id]){S.classes[id]={sessions:[],nTeams:5,teams:TN.map(n=>({id:uid(),name:n,m:[]})),val:{}};mark(id)}const c=S.classes[id];if(!c.teams||c.teams.length<6){c.teams=c.teams||[];while(c.teams.length<6)c.teams.push({id:uid(),name:TN[c.teams.length],m:[]})}c.val=c.val||{};return c}
function cur(){const c=cls();return c.sessions.find(s=>s.id===UI.sid)||c.sessions[c.sessions.length-1]}
function players(){const d=window.EPS?EPS.get(UI.cid):null;return ((d&&d.players)||[]).filter(p=>p.active!==false).slice().sort((a,b)=>(a.nom||"").localeCompare(b.nom||"","fr"))}
function P(id){const d=window.EPS?EPS.get(UI.cid):null;return ((d&&d.players)||[]).find(p=>p.id===id)}
const pName=p=>p?`${p.prenom||""} ${(p.nom||"").toUpperCase()}`.trim():"?";
const isUnl=()=>window.EPS?EPS.isUnl():true;
function teams(){const c=cls();return c.teams.slice(0,c.nTeams)}
function teamOf(st){return teams().find(t=>t.m.includes(st))}
function figById(id){for(const k in ACAT)for(const f of ACAT[k])if(f.id===id)return f;return null}
function teamPts(t){const v=cls().val[t.id]||{};return Object.keys(v).reduce((a,id)=>{const f=figById(id);return a+(f?fpts(f):0)},0)}
function teamSessPts(t,sid){const v=cls().val[t.id]||{};return Object.entries(v).filter(([id,x])=>x.sid===sid).reduce((a,[id])=>{const f=figById(id);return a+(f?fpts(f):0)},0)}
/* ---------- rendu ---------- */
function render(){
  const c=cls();if(!c){$("#app").innerHTML="";return}const s=cur();const idx=c.sessions.indexOf(s);const unl=isUnl();
  const tabs=[["groupes","👥 Groupes"],["figures","🤸 Figures"],["oie","🎲 Jeu de l’oie"],["asc","🏔️ L’Ascension"],["roue","🎡 La Roue"],["notes",(isUnl()?"":"🔒 ")+"📝 Notes"],["prof",(isUnl()?"":"🔒 ")+"⚙️ Espace enseignant"]];
  const head=`<header class="etop"><div class="etop-in"><div class="ebrand"><h1>Acrosport</h1><span class="eclass">${window.EPS&&EPS.emo(UI.cid)?EPS.emo(UI.cid)+" ":""}${esc(EPS.name(UI.cid))}</span><span class="esport">${teams().length} équipes · ${teams().reduce((a,t)=>a+t.m.length,0)}/${players().length} élèves placés</span></div><div class="spacer"></div>
   <div class="eseance"><span>Séance</span><b class="ecirc">${idx+1}</b>${s?`<span class="pill ${s.closed?"":"open"}">${s.closed?"Clôturée":"En cours"}</span>`:""}${s&&!s.closed?`<button class="ebtn eclose" data-act="closesess">🏁 Clôturer la séance</button>`:""}</div>
   <button class="eico ehome" data-act="home" title="Retour à l’accueil" aria-label="Accueil"><span>🏠</span> Accueil</button>
   <button class="elock ${unl?"on":""}" data-act="lock">${unl?"🔓 Enseignant":"🔒 Enseignant"}</button>${window.EPS_LOOKBAR?EPS_LOOKBAR():""}</div>
   <nav class="etabs">${tabs.map(t=>`<button class="${UI.tab===t[0]?"on":""}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join("")}<button class="efs" data-act="full" ${unl?'style="margin-right:440px"':""}>${document.fullscreenElement?"✕ Quitter le plein écran":"⛶ Plein écran"}</button></nav></header>`;
  $("#app").innerHTML=head+`<main class="${["oie","asc","roue"].includes(UI.tab)?"gmain":""}">${UI.tab==="figures"?tabFig():UI.tab==="oie"?tabGame():UI.tab==="asc"?tabAsc():UI.tab==="roue"?tabRoue():UI.tab==="prof"?tabAProf():UI.tab==="notes"?tabANotes():tabGroups()}</main>`;
}
function chip(p,extra){return `<span class="achip ${UI.sel===p.id?"sel":""}" draggable="true" data-drag="st" data-id="${p.id}" data-act="selst">${esc(pName(p))}${window.EPS_AD?EPS_AD(UI.cid,p.id):""}${extra||""}</span>`}
function tabGroups(){const c=cls();const q=UI.q.toLowerCase();
  const free=players().filter(p=>!teamOf(p.id)&&(!q||pName(p).toLowerCase().includes(q)));
  return `<div class="ag"><aside class="plist apool" data-drop="pool"><div class="plh"><b>👤 Élèves sans équipe</b><span class="small muted">${free.length}</span></div><input type="search" placeholder="Chercher un élève" value="${esc(UI.q)}" data-chg="q" aria-label="Chercher un élève"><div class="achips">${free.map(p=>chip(p)).join("")||`<p class="small muted">Tous les élèves sont dans une équipe ✅</p>`}</div><p class="small muted ahelp">Glisse un élève dans une équipe, ou touche l’élève puis l’équipe. Pour retirer un élève, glisse-le ici.</p></aside>
   <section><div class="abar"><b>Nombre d’équipes :</b>${[2,3,4,5,6].map(n=>`<button class="btn sm ${c.nTeams===n?"primary":""}" data-act="nteams" data-v="${n}">${n} équipes</button>`).join("")}<span class="spacer"></span><button class="btn sm ghost" data-act="shuffle">🎲 Répartir au hasard tous les élèves</button></div>
   ${(()=>{const s0=cur();const z=s0&&s0.teams0;if(!z)return "";const k=c.sessions.indexOf(s0);const same=z.n===c.nTeams&&z.t.every(x=>{const t=c.teams.find(y=>y.id===x.id);return t&&t.name===x.name&&t.m.length===x.m.length&&t.m.every((v,i)=>v===x.m[i])});
     return `<div class="aprev">♻️ <span>Équipes de la <b>séance ${k}</b> reprises par défaut. Tu peux les modifier : glisse un élève d’une équipe à l’autre, retire-le avec ✕ ou change le nombre d’équipes.</span>${same?"":`<button class="btn sm" data-act="prevTeams">↺ Revenir aux équipes de la séance ${k}</button>`}</div>`})()}<div class="ateams" style="grid-template-columns:repeat(${c.nTeams},minmax(0,1fr))">${teams().map((t,i)=>`<div class="ateam ${UI.sel?"target":""}" data-drop="${t.id}" data-act="toteam" data-id="${t.id}" style="--tc:${TCOL[i]}"><div class="ath"><span class="atl">${esc(TN[i])}</span><input value="${esc(t.name)}" data-chg="tname" data-id="${t.id}" aria-label="Nom de l’équipe ${TN[i]}"><span class="atn">${t.m.length}</span></div><div class="achips">${t.m.map(id=>P(id)).filter(Boolean).map(p=>chip(p,`${isum(p.id)?`<i class="ipv ${isum(p.id)>0?"pos":"neg"}">${isum(p.id)>0?"+":""}${isum(p.id)}</i>`:""}<button class="ipb plus" data-act="iplus" data-id="${p.id}" title="Ajouter des points">＋</button><button class="ipb minus" data-act="imoins" data-id="${p.id}" title="Retirer des points">−</button><button class="ax" data-act="unteam" data-id="${p.id}" aria-label="Retirer du groupe">✕</button>`)).join("")||`<p class="small muted">Dépose des élèves ici</p>`}</div></div>`).join("")}</div></section></div>`}
const TCOL=["#E03131","#1E4F8F","#109A4C","#C26A00","#8B3FC7","#0C8599"];
function tabFig(){const c=cls();const T=teams();if(!UI.team||!T.some(t=>t.id===UI.team))UI.team=T[0]?.id;const s=cur();
  const cats=[["duo","Duo","2 élèves"],["trio","Trio","3 élèves"],["quatuor","Quatuor et +","4 élèves et plus"]];
  const sel=T.find(t=>t.id===UI.team);const v=(c.val[UI.team]||{});const list=figsOf(UI.cat);
  return `<div class="af afx"><aside class="aside-t n${T.length}">${(()=>{const mx=Math.max(1,...T.map(teamPts));return T.slice().sort((a,b)=>teamPts(b)-teamPts(a)).map((t,r)=>`<button class="tcard ${t.id===UI.team?"on":""}" data-act="pickteam" data-id="${t.id}" style="--tc:${TCOL[c.teams.indexOf(t)]}"><span class="tc-n">${teamPts(t)?(["🥇","🥈","🥉"][r]||""):""} ${esc(t.name)}</span><span class="tc-p">${teamPts(t)}<small> pts</small></span><span class="gbar"><i style="width:${Math.round(100*teamPts(t)/mx)}%"></i></span><span class="tc-m">${tPren(t)}</span><span class="tc-s">Séance : +${s?teamSessPts(t,s.id):0} · ${Object.keys(c.val[t.id]||{}).length} figure${Object.keys(c.val[t.id]||{}).length>1?"s":""}</span></button>`).join("")})()}</aside>
   <section><div class="acats">${cats.map(([k,l,d])=>`<button class="acat ${UI.cat===k?"on":""}" data-act="cat" data-v="${k}"><b>${l}</b><span>${d} · ${figsOf(k).length} figures</span></button>`).join("")}</div>
   <p class="small muted" style="margin:6px 0 8px">Équipe sélectionnée : <b style="color:var(--ink)">${esc(sel?sel.name:"—")}</b>. Touche « Valider » quand l’équipe a réalisé la figure (tenue 3 secondes). Les figures sont rangées de la plus facile à la plus difficile.</p>
   ${nDel()?`<p class="small muted" style="margin:-2px 0 8px">${nDel()} figure${nDel()>1?"s":""} supprimée${nDel()>1?"s":""} · <button class="linkbtn" data-act="restoreFigs">↩ Tout rétablir</button></p>`:""}<div class="agrid">${list.map(f=>{const ok=v[f.id];const by=T.filter(t=>(c.val[t.id]||{})[f.id]);return `<div class="acard ${ok?"done":""} lv${f.l}"><div class="ac-top"><span class="ac-lv">${"★".repeat(f.l)}<small> ${ALV[f.l].l}</small></span><span class="ac-p">${fpts(f)} pt${fpts(f)>1?"s":""}</span><label class="ac-mv" title="Déplacer ou supprimer la figure"><span>▾</span><select data-mvfig="${f.id}" aria-label="Déplacer ou supprimer la figure"><option value="" selected disabled>Déplacer vers…</option>${Object.keys(CATN).filter(k=>k!==UI.cat).map(k=>`<option value="${k}">➜ ${CATN[k]}</option>`).join("")}<option value="del">🗑 Supprimer la figure</option></select></label></div><span data-act="zoom" data-id="${f.id}" class="azm" title="Voir en grand">${afig(f)}</span><b class="ac-n">${esc(f.n)}</b><div class="ac-by">${by.map(t=>`<span style="--tc:${TCOL[c.teams.indexOf(t)]}">${esc(t.name)}</span>`).join("")}</div><button class="ac-v ${ok?"on":""}" data-act="val" data-id="${f.id}">${ok?"✔ Validée":"Valider"}</button></div>`}).join("")}</div></section></div>`}
/* ---------- jeu de l'oie de l'acrosport ---------- */
const GLEN={35:{l:"Courte",t:20},48:{l:"Moyenne",t:30},63:{l:"Longue",t:45},80:{l:"Très longue",t:60}};
const GSP=[[11,"bonus"],[19,"gainage"],[26,"etoile"],[38,"recul"],[45,"bonus"],[52,"gainage"],[57,"recul"]];
const GSI={pont:["🌉","Pont","Tu traverses le pont : va directement à la case {to} !"],oie:["🪿","Oie","Une oie ! Avance encore de {d} cases."],echelle:["🪜","Raccourci","Tu prends le raccourci (échelle) jusqu’à la case {to} !"],serpent:["🐍","Serpent","Oh non ! Tu glisses sur le serpent jusqu’à la case {to}."],gainage:["🧘","Pause gainage","Toute l’équipe tient 30 secondes de gainage, puis réalise la figure."],etoile:["⭐","Étoile","Bravo : avance de 3 cases !"],labyrinthe:["🌀","Labyrinthe","Perdu dans le labyrinthe : retour à la case {to}."],bonus:["🎁","Bonus","Figure à points doublés !"],mort:["💀","Tête de mort","Aïe ! Retour à la case {to}."],recul:["↩️","Recul","Petit faux pas : recule de 3 cases."]};

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let GAC=null;function gtick(f,du){try{if(EPSStore.getItem("eps.snd")==="0")return}catch(e){}try{GAC=GAC||new(window.AudioContext||window.webkitAudioContext)();if(GAC.state==="suspended")GAC.resume();const o=GAC.createOscillator(),g=GAC.createGain(),t=GAC.currentTime;o.type="square";o.frequency.value=f||700;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+(du||.05));o.connect(g);g.connect(GAC.destination);o.start(t);o.stop(t+(du||.05)+.02)}catch(e){}}
function game(){const c=cls();return c&&c.game}


function gleft(g){const now=g.pausedAt||Date.now();return g.dur*60000-(now-g.start-(g.paused||0))}
function gfmt(ms){ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60;return m+":"+String(s).padStart(2,"0")}
function grank(g){return teams().slice().sort((a,b)=>{const ia=g.arr.indexOf(a.id),ib=g.arr.indexOf(b.id);if(ia>=0||ib>=0)return(ia<0?99:ia)-(ib<0?99:ib);return(g.pos[b.id]||0)-(g.pos[a.id]||0)||(g.pts[b.id]||0)-(g.pts[a.id]||0)})}
function newGame(N){const c=cls();const T=teams();const sz=T.map(t=>t.m.length).filter(x=>x>0);const minM=sz.length?Math.min(...sz):4;
  const used=new Set();const cases=[{t:"start"}];const PH=["duo","trio","quatuor"];
  for(let i=1;i<=N;i++){const ph=Math.min(2,Math.floor(3*(i-1)/N));const cat=PH[ph];const a0=Math.floor(ph*N/3)+1,a1=Math.floor((ph+1)*N/3);const tt=a1>a0?(i-a0)/(a1-a0):1;
    const lv=figsOf(cat).map(f=>f.l);const mn=Math.min(...lv),mx=Math.max(...lv);const l=Math.round(mn+(mx-mn)*tt);
    let pool=figsOf(cat).filter(f=>f.l===l&&!used.has(f.id));if(!pool.length)pool=figsOf(cat).filter(f=>Math.abs(f.l-l)<=1&&!used.has(f.id));if(!pool.length)pool=figsOf(cat).filter(f=>!used.has(f.id));if(!pool.length)pool=figsOf(cat).filter(f=>Math.abs(f.l-l)<=1);if(!pool.length)pool=figsOf(cat);
    let f=pool[Math.floor(Math.random()*pool.length)];{const fx=((cls().gcfg||{}).oie||{})[N];if(fx&&fx[i]&&figById(fx[i]))f=figById(fx[i])}used.add(f.id);cases.push({f:f.id})}
  cases[N].t="end";
  GSP.forEach(([p,t,to])=>{const i=Math.round(p*N/63);if(i<=1||i>=N||cases[i].t)return;const x={t};if(to!=null){x.to=Math.max(1,Math.min(N-1,Math.round(to*N/63)));if(x.to===i||cases[x.to].t==="end")return}Object.assign(cases[i],x)});
  gPickLadders(N).forEach(([src,dst])=>{cases[src]={f:cases[src].f,t:"echelle",to:dst};if(cases[dst].t)cases[dst]={f:cases[dst].f}});
  c.game={id:uid(),n:N,dur:GLEN[N].t,start:Date.now(),paused:0,pausedAt:null,cases,pos:{},st:{},pts:{},arr:[],log:[]};
  T.forEach(t=>{c.game.pos[t.id]=0;c.game.st[t.id]={s:"ready"};c.game.pts[t.id]=0});UI.gteam=T[0]&&T[0].id;mark(UI.cid)}
function dieFace(v){const P={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]}[v]||[];return `<div class="gdie-f">${[1,2,3,4,5,6,7,8,9].map(k=>`<i class="${P.includes(k)?"on":""}"></i>`).join("")}</div>`}

function drawPawns(){const g=game();if(!g)return;const gp=$("#gpawns");if(gp)gp.innerHTML=gPawnsSvg(g)}




/* ---------- plateau du jeu de l'oie : ruban en serpentin ---------- */
const GPAL=["#F9C440","#14A89A","#9ED8F3","#E0182D","#B7D432"];
const GLAY={};
function gLayout(N){if(GLAY[N])return GLAY[N];const VW=1000,VH=760,K=N<=35?4:N<=63?5:6,mx=30,sp=(VW-2*mx)/K,R=sp/2,W=sp*.56,A=sp*.09;
  const top=R+W/2+14,bot=VH-(R+W/2+14),H=bot-top;const P=[];
  for(let k=0;k<K;k++){const x0=mx+sp*(k+.5);const up=k%2===0;
    for(let q=0;q<=150;q++){const t=q/150;const y=up?bot-t*H:top+t*H;P.push([x0+A*Math.sin(2*Math.PI*t)*(up?1:-1),y])}
    if(k<K-1){const cx=x0+R,cy=up?top:bot;for(let a=1;a<48;a++){const th=Math.PI*a/48;P.push([cx-R*Math.cos(th),up?cy-R*Math.sin(th):cy+R*Math.sin(th)])}}}
  const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1],c=T/N;
  let j=0;const at=s=>{while(j>0&&L[j]>s)j--;while(j<L.length-2&&L[j+1]<s)j++;const a=P[j],b=P[j+1],d=(L[j+1]-L[j])||1,u=Math.max(0,Math.min(1,(s-L[j])/d));const tx=(b[0]-a[0])/d,ty=(b[1]-a[1])/d;return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,nx:-ty,ny:tx,tx,ty}};
  const cells=[null],cent=[];
  for(let i=1;i<=N;i++){const s0=(i-1)*c,s1=i*c;j=0;const lf=[],rt=[];for(let q=0;q<=8;q++){const p=at(s0+(s1-s0)*q/8);lf.push([p.x+p.nx*W/2,p.y+p.ny*W/2]);rt.push([p.x-p.nx*W/2,p.y-p.ny*W/2])}
    cells.push(lf.concat(rt.reverse()));j=0;const m=at((i-.5)*c);cent[i]=[m.x,m.y,m.nx,m.ny]}
  j=0;const p0=at(0),pe=at(T);cent[0]=[p0.x-p0.tx*W*.95,p0.y-p0.ty*W*.95,0,0];const arr=[pe.x+pe.tx*W*.95,pe.y+pe.ty*W*.95];
  return GLAY[N]={VW,VH,W,c,sp,cells,cent,arr,K}}
function gPickLadders(N){const Lo=gLayout(N);const out=[];[.16,.5].forEach(fr=>{for(let i=Math.max(2,Math.floor(N*fr));i<N-6;i++){const a=Lo.cent[i];let best=null;
  for(let k=i+7;k<=Math.min(N-2,i+Math.max(10,Math.round(N*.18)));k++){const b=Lo.cent[k];const d=Math.hypot(b[0]-a[0],b[1]-a[1]),dy=Math.abs(b[1]-a[1]);if(d>Lo.sp*.75&&d<Lo.sp*1.25&&dy<Lo.c*.5&&b[0]>a[0]){best=k;break}}
  if(best&&!out.some(o=>Math.abs(o[0]-i)<6)){out.push([i,best]);break}}});return out}
function gPawnsSvg(g){const Lo=gLayout(g.n);const r=Lo.W*.2;let s="";const by={};teams().forEach(t=>{const k=g.pos[t.id]||0;(by[k]=by[k]||[]).push(t)});
  Object.entries(by).forEach(([k,ts])=>{const [x,y,nx,ny]=Lo.cent[+k];ts.forEach((t,i)=>{const o=(i-(ts.length-1)/2)*r*1.25;const px=x+(nx?nx*o:o),py=y+(ny?ny*o:0);const me=t.id===UI.gteam;
    s+=`<g class="gpw ${me?"me":""}" transform="translate(${px.toFixed(1)},${py.toFixed(1)})"><circle r="${r}" fill="${tcol(t)}" stroke="#fff" stroke-width="${r*.25}"/><text y="${r*.36}" text-anchor="middle" font-size="${r*1.05}" font-weight="900" fill="#fff" font-family="Barlow Condensed,Arial Narrow,sans-serif">${tletter(t)}</text></g>`})});return s}
function gSvgBoard(g){const Lo=gLayout(g.n);const fs=Math.min(Lo.c,Lo.W)*.5;let s=`<svg class="gsvg" viewBox="0 0 ${Lo.VW} ${Lo.VH}" preserveAspectRatio="xMidYMid meet">`;
  const cloud=(x,y,k)=>`<g transform="translate(${x},${y}) scale(${k})" fill="#BFE6FA"><ellipse cx="0" cy="0" rx="34" ry="12"/><ellipse cx="-12" cy="-8" rx="16" ry="12"/><ellipse cx="10" cy="-12" rx="18" ry="15"/></g>`;
  s+=cloud(120,40,1.3)+cloud(560,30,1)+cloud(880,720,1.4)+cloud(330,735,.9)+cloud(760,50,.8);
  // échelles (sous les cases)
  g.cases.forEach((cs,i)=>{if(cs.t!=="echelle"||cs.to==null)return;const a=Lo.cent[i],b=Lo.cent[cs.to];const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,w=Lo.W*.16;
    let r=`<line x1="${a[0]+nx*w}" y1="${a[1]+ny*w}" x2="${b[0]+nx*w}" y2="${b[1]+ny*w}"/><line x1="${a[0]-nx*w}" y1="${a[1]-ny*w}" x2="${b[0]-nx*w}" y2="${b[1]-ny*w}"/>`;
    for(let d=10;d<L;d+=13){const t=d/L,x=a[0]+dx*t,y=a[1]+dy*t;r+=`<line x1="${x+nx*w}" y1="${y+ny*w}" x2="${x-nx*w}" y2="${y-ny*w}"/>`}
    s+=`<g stroke="#2B2B2B" stroke-width="3.2" stroke-linecap="round">${r}</g>`});
  // cases
  g.cases.forEach((cs,i)=>{if(!i)return;const poly=Lo.cells[i];const f=cs.f?figById(cs.f):null;const [x,y]=Lo.cent[i];const end=cs.t==="end";const sp=cs.t&&GSI[cs.t];
    const fill=end?"#F2BE22":GPAL[i%GPAL.length];const tc=fill==="#9ED8F3"||fill==="#F9C440"||fill==="#B7D432"?"#fff":"#fff";
    s+=`<g class="gcellv"><polygon points="${poly.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")}" fill="${fill}" stroke="#fff" stroke-width="3"/>`;
    if(end)s+=`<text x="${x}" y="${y+fs*.38}" text-anchor="middle" font-size="${fs*1.15}">🏆</text>`;
    else if(cs.t==="echelle")s+=`<text x="${x}" y="${y+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${tc}" stroke="rgba(0,0,0,.25)" stroke-width="1.5" paint-order="stroke" font-family="Barlow Condensed,Arial Narrow,sans-serif">${i}</text>`;
    else if(sp)s+=`<text x="${x}" y="${y+fs*.3}" text-anchor="middle" font-size="${fs*.95}">${sp[0]}</text><text x="${x+fs*.55}" y="${y-fs*.35}" text-anchor="middle" font-size="${fs*.42}" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="1.2" paint-order="stroke">${i}</text>`;
    else s+=`<text x="${x}" y="${y+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${tc}" stroke="rgba(0,0,0,.25)" stroke-width="1.5" paint-order="stroke" font-family="Barlow Condensed,Arial Narrow,sans-serif">${i}</text>`;
    s+=`</g>`;
    const ph=Math.min(2,Math.floor(3*(i-1)/g.n));if(f&&(i===1||ph!==Math.min(2,Math.floor(3*(i-2)/g.n)))){const [cx,cy,nx,ny]=Lo.cent[i];const tx=["DUOS","TRIOS","QUATUORS"][ph];const bw=tx.length*14+22;let bx=cx+(nx||0)*Lo.W*.95,by=cy+(ny||0)*Lo.W*.95;if(ph===0){bx=Math.max(bw/2+2,cx-Lo.W*.5-bw/2-4);by=cy}
      s+=`<g pointer-events="none"><rect x="${bx-bw/2}" y="${by-17}" width="${bw}" height="34" rx="9" fill="#14213D"/><text x="${bx}" y="${by+8}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Barlow Condensed,Arial Narrow,sans-serif">${tx}</text></g>`}});
  // départ / arrivée
  const d=Lo.cent[0],R=Lo.W*.82;s+=`<g pointer-events="none"><circle cx="${d[0]}" cy="${d[1]}" r="${R}" fill="#1C9BC0"/><text x="${d[0]}" y="${d[1]+R*.18}" text-anchor="middle" font-size="${R*.5}" font-weight="900" font-style="italic" fill="#fff" font-family="Barlow Condensed,Arial Narrow,sans-serif">Départ</text></g>`;
  s+=`<g pointer-events="none"><circle cx="${Lo.arr[0]}" cy="${Lo.arr[1]}" r="${R}" fill="#1C9BC0"/><text x="${Lo.arr[0]}" y="${Lo.arr[1]+R*.18}" text-anchor="middle" font-size="${R*.46}" font-weight="900" font-style="italic" fill="#fff" font-family="Barlow Condensed,Arial Narrow,sans-serif">Arrivée</text></g>`;
  return s+`<g id="gpawns" pointer-events="none">${gPawnsSvg(g)}</g></svg>`}

function tabGame(){const c=cls();const g=c.game;const T=teams();
  if(!g){const ok=T.some(t=>t.m.length);
    return `<div class="gsetup"><div class="gs-card"><h2>🎲 Le jeu de l’oie de l’acrosport</h2>
     <ol class="gs-rules"><li>Chaque équipe lance le dé et avance son pion sur le plateau.</li><li>Elle réalise la <b>figure de la case</b>. Quand l’enseignant la <b>valide</b>, l’équipe relance le dé.</li><li>Le parcours commence par des <b>duos</b>, continue avec des <b>trios</b> et se termine par des <b>quatuors et plus</b>. Dans chaque partie, les figures sont de plus en plus <b>difficiles</b> et rapportent plus de points.</li><li>Attention aux cases spéciales ! Les <b>🪜 échelles</b> font gagner du temps. La case 🏆 se gagne avec la dernière figure, en tombant pile dessus. Touche une case pour voir sa figure.</li></ol>
     <div class="gs-sp">${["echelle","etoile","recul","bonus","gainage"].map(k=>GSI[k]).map(x=>`<span><b>${x[0]} ${x[1]}</b> ${x[2].replace("{to}","…").replace("{d}","autant de")}</span>`).join("")}</div>
     <h3>Durée de la partie</h3><div class="gs-len">${Object.entries(GLEN).map(([n,x])=>`<button class="gs-l" data-act="gnew" data-n="${n}"><b>${x.l}</b><span>${n} cases · ${x.t} min</span></button>`).join("")}</div>
     ${ok?"":`<p class="banner">⚠️ Forme d’abord les équipes dans l’onglet « Groupes ».</p>`}</div></div>`}
  T.forEach(t=>{if(g.pos[t.id]==null){g.pos[t.id]=0;g.st[t.id]={s:"ready"};g.pts[t.id]=0}});
  if(!UI.gteam||!T.some(t=>t.id===UI.gteam))UI.gteam=T[0]&&T[0].id;
  const left=gleft(g);const over=left<=0;const rk=grank(g);
  
  const cur=T.find(t=>t.id===UI.gteam);const st=cur?g.st[cur.id]:null;const cs=st&&st.c!=null?g.cases[st.c]:null;const f=cs&&cs.f?figById(cs.f):null;
  let ev="";
  if(cur&&st&&st.s==="fig"&&f){const pts=fpts(f)*(st.bonus?2:1);
    ev=`<div class="gev"><div class="gev-h">Case ${st.c} · ${"★".repeat(f.l)} ${ALV[f.l].l}</div>${st.msg?`<div class="gev-m">${st.msg}</div>`:""}<img class="gev-i zoomable" src="${AIMG[f.id]}" alt="" data-act="zoom" data-id="${f.id}" title="Voir en grand"><b class="gev-n">${esc(f.n)}</b><div class="gev-p">${pts} point${pts>1?"s":""}${st.bonus?" (×2 🎁)":""}</div>
     <button class="gbtn ok" data-act="gval">✔ Figure validée</button><div class="gev-row"><button class="gbtn sm" data-act="gretry">↻ On réessaie</button><button class="gbtn sm" data-act="gskip">⏭ Trop dur : recule de 2</button></div></div>`}
  else if(cur&&st&&st.s==="done")ev=`<div class="gev win"><div class="gev-big">🏆</div><b>${esc(cur.name)} est arrivée !</b><span>${g.arr.indexOf(cur.id)+1}${g.arr.indexOf(cur.id)?"e":"re"} place · ${g.pts[cur.id]} points</span></div>`;
  else if(cur)ev=`<div class="gev"><div class="gev-m">${st&&st.msg?st.msg:`À <b>${esc(cur.name)}</b> de lancer le dé !`}</div></div>`;
  const canRoll=cur&&st&&st.s==="ready"&&!over&&!UI.gbusy;
  return `<div class="gg gh"><aside class="aside-t n${teams().length}">${rk.map((t,r)=>{const s=g.st[t.id]||{};const i=cls().teams.indexOf(t);const pc=Math.round(100*(g.pos[t.id]||0)/g.n);
     return `<button class="tcard ${t.id===UI.gteam?"on":""}" data-act="gpick" data-id="${t.id}" style="--tc:${TCOL[i]}"><span class="tc-n">${["🥇","🥈","🥉"][r]||""} ${esc(t.name)}</span><span class="tc-p">${g.pts[t.id]||0}<small> pts</small></span><span class="gbar"><i style="width:${pc}%"></i></span><span class="tc-s">Case ${g.pos[t.id]||0}/${g.n} · ${s.s==="ready"?"🎲 à lancer":s.s==="fig"?"🤸 figure à faire":"🏆 arrivée"}</span><span class="tc-m">${tPren(t)}</span></button>`}).join("")}
     <div class="gctl"><button class="btn sm" data-act="gpause">${g.pausedAt?"▶ Reprendre":"⏸ Pause"}</button><button class="btn sm ghost" data-act="gend">🔄 Nouvelle partie</button></div></aside>
   <div class="gsvgw">${gSvgBoard(g)}</div>
   <aside class="gpanel"><div class="gtime ${left<5*60000?"low":""}"><span>⏱</span><b id="gtime">${gfmt(left)}</b>${g.pausedAt?"<small>en pause</small>":""}</div>
    ${over?`<div class="gev win"><div class="gev-big">⏰</div><b>Temps écoulé !</b><ol class="gfin">${rk.map(t=>`<li>${esc(t.name)} · case ${g.pos[t.id]} · ${g.pts[t.id]} pts</li>`).join("")}</ol></div>`:`
    <div class="gcur" style="--tc:${cur?TCOL[cls().teams.indexOf(cur)]:"#999"}">${cur?esc(cur.name):""}</div>
    <button class="gdie ${UI.grolling?"roll":""}" data-act="groll" ${canRoll?"":"disabled"} aria-label="Lancer le dé">${dieFace(UI.gdie||(st&&st.d)||5)}</button><div class="gdie-l">${canRoll?"Touche le dé pour lancer !":""}</div>${ev}`}${cur&&!over?rHistBox(g,cur):""}</aside></div>`}
function gpath(from,d,n){const p=[];let x=from,dir=1;for(let k=0;k<d;k++){if(x+dir>n)dir=-1;x+=dir;p.push(x)}return p}
async function gmove(tid,path,ms){const g=game();for(const x of path){g.pos[tid]=x;drawPawns();gtick(520+x*6,.04);await sleep(ms||230)}}
function gshow(id,tm){const f=figById(id);if(!f)return;const k=Date.now();UI.gzk=k;
  $("#modal").innerHTML=`<div class="zoomov gauto" data-act="close"><div class="zoombox">${tm?`<span class="gz-t" style="background:${tcol(tm)}">${esc(tm.name)}</span>`:""}<img src="${AIMG[f.id]}" alt=""><b>${esc(f.n)}</b><span>${"★".repeat(f.l)} ${ALV[f.l].l} · ${fpts(f)} point${fpts(f)>1?"s":""}</span><i class="gz-bar"></i></div></div>`;
  setTimeout(()=>{if(UI.gzk===k){const z=$(".gauto");if(z)closeModal()}},6000)}
async function groll(){const g=game();const tid=UI.gteam;const st=g&&g.st[tid];if(!st||st.s!=="ready"||UI.gbusy||gleft(g)<=0)return;UI.gbusy=1;UI.grolling=1;render();
  let d=1;for(let k=0;k<12;k++){d=1+Math.floor(Math.random()*6);const el=$(".gdie");if(el)el.innerHTML=dieFace(d);gtick(300+Math.random()*500,.03);await sleep(70+k*8)}
  UI.grolling=0;UI.gdie=d;const el=$(".gdie");if(el){el.classList.remove("roll");el.innerHTML=dieFace(d)}gtick(980,.12);await sleep(450);
  const tm=teams().find(t=>t.id===tid);let msgs=[`🎲 ${esc(tm.name)} fait <b>${d}</b>.`];
  await gmove(tid,gpath(g.pos[tid],d,g.n));let bonus=false,hops=0;
  {const cs=g.cases[g.pos[tid]];const sp=cs.t&&GSI[cs.t];if(sp&&cs.t!=="end"){const after={etoile:"tu avanceras de 3 cases",recul:"tu reculeras de 3 cases",echelle:`tu prendras l’échelle jusqu’à la case ${cs.to}`,bonus:"tes points seront doublés",gainage:"30 secondes de gainage pour toute l’équipe d’abord"}[cs.t]||"";
    msgs.push(`${sp[0]} <b>${sp[1]}</b> : réussis la figure, puis ${after} !`);if(cs.t==="bonus")bonus=true;snd("badge");toast(`${sp[0]} ${tm.name} : ${sp[1]}`)}}
  g.st[tid]={s:"fig",c:g.pos[tid],d,bonus,msg:msgs.join("<br>")};hpush(g,tid,g.cases[g.pos[tid]].f,"Case "+g.pos[tid]);g.log.push({t:tid,d,to:g.pos[tid],ts:Date.now()});mark(UI.cid);UI.gbusy=0;render();gshow(g.cases[g.pos[tid]].f,tm)}
function gconfetti(){const box=document.createElement("div");box.className="gconf";const C=["#E03131","#1E4F8F","#109A4C","#F2BE22","#8B3FC7","#E08A1E"];
  for(let k=0;k<90;k++){const i=document.createElement("i");i.style.cssText=`left:${Math.random()*100}%;background:${C[k%6]};animation-delay:${Math.random()*.6}s;animation-duration:${1.8+Math.random()*1.4}s;transform:rotate(${Math.random()*360}deg)`;box.appendChild(i)}
  SR.appendChild(box);setTimeout(()=>box.remove(),3800)}
const GACT={
 gnew(t){const go=()=>{newGame(+t.dataset.n);render();snd("win");toast("🎲 Nouvelle partie : bonne chance à toutes les équipes !")};if(game())EPS.withPin(go);else go()},
 gend(){EPS.withPin(()=>{if(!confirm("Arrêter cette partie et en commencer une nouvelle ?"))return;cls().game=null;mark(UI.cid);render()})},
 gpause(){const g=game();if(!g)return;if(g.pausedAt){g.paused+=Date.now()-g.pausedAt;g.pausedAt=null}else g.pausedAt=Date.now();mark(UI.cid);render()},
 gpick(t){if(UI.gbusy)return;UI.gteam=t.dataset.id;UI.gdie=null;render()},
 groll(){groll()},
 gval(){const g=game();const tid=UI.gteam;const st=g.st[tid];if(!st||st.s!=="fig")return;EPS.withPin(()=>{hset(g,tid,"ok");const cs=g.cases[st.c];const f=figById(cs.f);const pts=fpts(f)*(st.bonus?2:1);
   g.pts[tid]=(g.pts[tid]||0)+pts;const c=cls();const v=c.val[tid]=c.val[tid]||{};if(!v[f.id]){const s=cur();v[f.id]={sid:s?s.id:null,ts:Date.now()}}
   const tm=teams().find(t=>t.id===tid);
   if(cs.t==="end"){g.arr.push(tid);g.st[tid]={s:"done"};snd("win");setTimeout(()=>snd("badge"),700);gconfetti();toast(`🏆 ${tm.name} termine le parcours !`,true)}
   else{g.st[tid]={s:"ready",msg:`✔ Figure validée : <b>+${pts} point${pts>1?"s":""}</b>. Relance le dé !`};snd(f.l>=4?"win":"ok");if(f.l>=4)gconfetti();toast(`✔ ${tm.name} : +${pts} pts`,true);
     const L=st.c;let path=null,m="";if(cs.t==="etoile"){path=gpath(L,3,g.n).filter(x=>x<g.n);m="⭐ Étoile : +3 cases !"}else if(cs.t==="recul"){path=[];for(let x=L;x>Math.max(1,L-3);x--)path.push(x-1);m="↩️ Recul de 3 cases."}else if(cs.t==="echelle"&&cs.to!=null){path=[];for(let x=L;x<cs.to;x++)path.push(x+1);m=`🪜 Échelle : direction la case ${cs.to} !`}
     if(path&&path.length){UI.gbusy=1;setTimeout(async()=>{snd(cs.t==="recul"?"lose":"badge");await gmove(tid,path,cs.t==="echelle"?90:170);g.st[tid].msg+=`<br>${m}`;UI.gbusy=0;mark(UI.cid);render()},700)}}
   mark(UI.cid);render()})},
 gretry(){const c=cls();if(UI.tab==="oie"&&c.game)hinc(c.game,UI.gteam);if(UI.tab==="asc"&&c.asc)hinc(c.asc,UI.ateam);mark(UI.cid);render();toast("💪 On se replace et on réessaie !")},
 async gskip(){const g=game();const tid=UI.gteam;const st=g.st[tid];if(!st||st.s!=="fig"||UI.gbusy)return;UI.gbusy=1;const L=g.pos[tid];const to=Math.max(1,L-2);const path=[];for(let x=L;x>to;x--)path.push(x-1);await gmove(tid,path,160);snd("lose");
   hset(g,tid,"ko");g.st[tid]={s:"fig",c:g.pos[tid],d:st.d,bonus:false,msg:`⏭ Recul de 2 cases : nouvelle figure à réaliser.`};hpush(g,tid,g.cases[g.pos[tid]].f,"Case "+g.pos[tid]);mark(UI.cid);UI.gbusy=0;render()}
};
setInterval(()=>{if(HOST.hidden||UI.tab!=="roue")return;const r=cls()&&cls().roue;if(!r||r.dur==null)return;const el=$("#rtime");const l=rLeft(r);if(el)el.textContent=gfmt(l);if(l<=0&&!r.overShown){r.overShown=1;snd("win");gconfetti();setTimeout(()=>snd("badge"),700);render()}},1000);
setInterval(()=>{if(HOST.hidden||UI.tab!=="oie")return;const g=game();if(!g)return;const el=$("#gtime");const l=gleft(g);if(el)el.textContent=gfmt(l);if(l<=0&&!g.overShown){g.overShown=1;snd("win");gconfetti();render()}},1000);

/* ---------- outils communs aux jeux ---------- */
function catsFor(t){const n=t&&t.m?t.m.length:4;return n>=4||n===0?["duo","trio","quatuor"]:n===3?["duo","trio"]:["duo"]}
function pickFig(t,l,excl,only){const cats=catsFor(t);let all=[];cats.forEach(k=>figsOf(k).forEach(f=>all.push(f)));if(only&&only.length){const al=all.filter(f=>only.includes(f.id));if(al.length)all=al}excl=excl||[];
  let pool=all.filter(f=>f.l===l&&!excl.includes(f.id));if(!pool.length)pool=all.filter(f=>Math.abs(f.l-l)<=1&&!excl.includes(f.id));if(!pool.length)pool=all.filter(f=>Math.abs(f.l-l)<=1);if(!pool.length)pool=all;
  return pool[Math.floor(Math.random()*pool.length)]}
function tcol(t){return TCOL[cls().teams.indexOf(t)]}
function tletter(t){return TN[cls().teams.indexOf(t)]}
function figPanel(f,mult,extra){const pts=fpts(f)*(mult||1);return `<div class="gev"><div class="gev-h">${"★".repeat(f.l)} ${ALV[f.l].l}</div>${extra||""}<img class="gev-i zoomable" src="${AIMG[f.id]}" alt="" data-act="zoom" data-id="${f.id}" title="Voir en grand"><b class="gev-n">${esc(f.n)}</b><div class="gev-p">${pts} point${pts>1?"s":""}${mult>1?` (×${mult})`:""}</div>`}
function tPren(t){return t.m.map(id=>{const p=P(id);return p?esc(p.prenom||p.nom||""):""}).filter(Boolean).join(" · ")||"aucun élève"}
function teamCards(list,sel,act,sub){return list.map((t,r)=>`<button class="tcard ${t.id===sel?"on":""}" data-act="${act}" data-id="${t.id}" style="--tc:${tcol(t)}"><span class="tc-n">${["🥇","🥈","🥉"][r]||""} ${esc(t.name)}</span>${sub(t)}<span class="tc-m">${tPren(t)}</span></button>`).join("")}

/* ==================== 🏔️ L'ASCENSION ==================== */
let ASC_N=15;const AZS=()=>ASC_N/5;
const ASC_LEN={6:["Courte","15 à 20 min"],10:["Normale","20 à 30 min"],15:["Longue","30 à 45 min"],20:["Très longue","45 à 60 min"]};
const ACARDS=[
 {k:"aval",i:"❄️",t:"Avalanche !",d:"L’équipe en tête redescend d’une marche."},
 {k:"helico",i:"🚁",t:"Hélicoptère",d:"L’équipe la plus basse est déposée 2 marches plus haut."},
 {k:"echange",i:"🔄",t:"Échange de cordée",d:"Ton équipe échange sa place avec l’équipe juste devant."},
 {k:"orage",i:"🌩️",t:"Orage",d:"Ton équipe redescend d’une marche pour s’abriter."},
 {k:"raccourci",i:"🧗",t:"Raccourci",d:"Ton équipe trouve un passage : +1 marche."},
 {k:"solidaire",i:"🤝",t:"Cordée solidaire",d:"Toutes les équipes derrière vous montent d’une marche."},
 {k:"oxygene",i:"🫁",t:"Bouteille d’oxygène",d:"Ta prochaine figure rapporte le double de points."}];
function ascLevel(k){return Math.min(5,1+Math.floor(k/AZS()))}
function asc(){const a=cls().asc;if(a)ASC_N=+a.n||15;return a}
function ascRank(a){return teams().slice().sort((x,y)=>{const ix=a.arr.indexOf(x.id),iy=a.arr.indexOf(y.id);if(ix>=0||iy>=0)return(ix<0?99:ix)-(iy<0?99:iy);return(a.pos[y.id]||0)-(a.pos[x.id]||0)||(a.pts[y.id]||0)-(a.pts[x.id]||0)})}
function ascNewFig(t){const a=asc();const k=a.pos[t.id]||0;const f=pickFig(t,ascLevel(k),a.done[t.id]||[],gpool("asc"));a.fig[t.id]=f.id;hpush(a,t.id,f.id,`${typeof alt==="function"?alt(k)+" m":"étape "+k}`)}
function ascStart(n){const c=cls();ASC_N=+n||15;c.asc={id:uid(),n:ASC_N,pos:{},pts:{},fig:{},done:{},arr:[],ox:{},card:null};teams().forEach(t=>{c.asc.pos[t.id]=0;c.asc.pts[t.id]=0;ascNewFig(t)});UI.ateam=teams()[0]&&teams()[0].id;mark(UI.cid)}
const AZONES=[["🌲","Forêt"],["🪨","Rochers"],["🧊","Glacier"],["❄️","Arête"],["⛰️","Sommet"]];
const alt=k=>Math.round(k*4808/ASC_N);
function ascBg(){return `<svg class="abg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="asky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A6B"/><stop offset=".45" stop-color="#5C7CFA"/><stop offset=".8" stop-color="#FFB37A"/><stop offset="1" stop-color="#FFD8A8"/></linearGradient>
 <linearGradient id="am1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9ECEF"/><stop offset=".22" stop-color="#ADB5BD"/><stop offset="1" stop-color="#495057"/></linearGradient>
 <linearGradient id="am2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#748FFC"/><stop offset="1" stop-color="#364FC7"/></linearGradient></defs>
 <rect width="1000" height="1000" fill="url(#asky)"/>
 ${[[120,70,1.6],[300,40,1],[520,90,1.3],[780,55,1.1],[900,130,1.5],[60,180,1],[690,160,.9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r*1.6}" fill="#fff" opacity=".85"/>`).join("")}
 <g class="acloud" opacity=".9"><ellipse cx="160" cy="300" rx="90" ry="26" fill="#fff"/><ellipse cx="210" cy="285" rx="55" ry="30" fill="#fff"/></g>
 <g class="acloud c2" opacity=".75"><ellipse cx="760" cy="230" rx="110" ry="28" fill="#fff"/><ellipse cx="820" cy="214" rx="60" ry="30" fill="#fff"/></g>
 <polygon points="0,1000 0,620 140,470 260,560 380,400 500,520 640,380 780,500 900,420 1000,500 1000,1000" fill="url(#am2)" opacity=".55"/>
 <polygon points="40,1000 500,60 960,1000" fill="url(#am1)"/>
 <polygon points="500,60 420,230 460,215 500,250 545,212 585,232" fill="#fff"/>
 <polygon points="500,60 560,1000 960,1000" fill="#000" opacity=".12"/>
 <polygon points="0,1000 0,800 120,720 240,820 360,740 500,860 640,760 780,840 900,750 1000,820 1000,1000" fill="#2B8A3E"/>
 ${Array.from({length:22},(_,i)=>{const x=i*48+10,h=50+(i*37)%40;return `<polygon points="${x},1000 ${x+18},${1000-h} ${x+36},1000" fill="#1B5E20"/>`}).join("")}
</svg>`}
function ascScene(a){const T=teams();const rk=ascRank(a);const lead=rk[0];const n=T.length;
  const zones=AZONES.map(([i,nm],z)=>{const b=z/5*86+5,h=86/5;return `<div class="azone z${z+1}" style="bottom:${b}%;height:${h}%"><span>${i} ${nm}<small>${ALV[z+1].l} · ${alt(Math.round(z*AZS()))} m</small></span></div>`}).join("");
  const prev=UI.aprev||{};
  const lanes=T.map(t=>{const k=a.pos[t.id]||0;const p0=prev[t.id]!=null?prev[t.id]:k;const pc=k=>5+k/ASC_N*86;const top=a.arr.includes(t.id);
    return `<div class="alane ${t.id===UI.ateam?"me":""}" style="--tc:${tcol(t)}" data-act="ascpick" data-id="${t.id}"><div class="arope"></div>${Array.from({length:ASC_N+1},(_,s)=>`<i class="atick ${s<=k?"ok":""}" style="bottom:${pc(s)}%"></i>`).join("")}${[1,2,3,4].map(z=>Math.round(z*AZS())).filter(s=>s<=k).map(s=>`<span class="aflag" style="bottom:${pc(s)}%">🚩</span>`).join("")}
     <div class="aclb ${top?"top":""}" style="bottom:${pc(p0)}%" data-to="${pc(k)}%"><span class="ac-crown">${t===lead&&(a.pos[t.id]||0)>0?"👑":top?"🏆":""}</span><span class="ac-av">🧗</span><b>${tletter(t)}</b><span class="ac-alt">${alt(k)} m</span></div>
     <div class="alab">${esc(t.name)}</div></div>`}).join("");
  T.forEach(t=>{prev[t.id]=a.pos[t.id]||0});UI.aprev=prev;setTimeout(()=>SR.querySelectorAll(".aclb[data-to]").forEach(el=>{el.style.bottom=el.dataset.to}),60);
  return `<div class="arace">${ascBg()}${zones}<div class="asum">🏆 Sommet · ${alt(ASC_N)} m</div><div class="alanes" style="grid-template-columns:repeat(${n},1fr)">${lanes}</div></div>`}

function tabAsc(){const c=cls();const a=c.asc;const T=teams();ASC_N=a?(+a.n||15):15;
  if(!a)return `<div class="gsetup"><div class="gs-card"><h2>🏔️ L’Ascension</h2><ol class="gs-rules"><li>Chaque équipe a sa <b>voie d’escalade</b> et doit atteindre le <b>sommet du Mont-Blanc (4 808 m)</b> en grimpant étape par étape (nombre d’étapes à choisir ci-dessous).</li><li>Une figure réussie et <b>validée</b> par l’enseignant = <b>une marche de plus</b>.</li><li>Plus on monte, plus les figures sont difficiles : 🌲 Forêt, 🪨 Rochers, 🧊 Glacier, ❄️ Arête puis ⛰️ Sommet. Un drapeau 🚩 est planté à chaque nouvelle zone.</li><li>Après une validation, une <b>🃏 carte surprise</b> peut tomber et tout changer !</li></ol>
    <div class="gs-sp">${ACARDS.map(x=>`<span><b>${x.i} ${x.t}</b> ${x.d}</span>`).join("")}</div>
    <h3>Durée de l’ascension : nombre d’étapes jusqu’au sommet</h3><div class="gs-len">${Object.entries(ASC_LEN).map(([n,x])=>`<button class="gs-l" data-act="ascgo" data-n="${n}"><b>🚩 ${x[0]}</b><span>${n} étapes · ${x[1]}</span></button>`).join("")}</div>
    ${T.some(t=>t.m.length)?"":`<p class="banner">⚠️ Forme d’abord les équipes dans l’onglet « Groupes ».</p>`}</div></div>`;
  T.forEach(t=>{if(a.pos[t.id]==null){a.pos[t.id]=0;a.pts[t.id]=0;ascNewFig(t)}});
  if(!UI.ateam||!T.some(t=>t.id===UI.ateam))UI.ateam=T[0]&&T[0].id;
  const rk=ascRank(a);const cur=T.find(t=>t.id===UI.ateam);const f=cur&&a.fig[cur.id]?figById(a.fig[cur.id]):null;const done=cur&&a.arr.includes(cur.id);
  const card=a.card?`<div class="acardx"><div class="acx-i">${a.card.i}</div><b>${a.card.t}</b><span>${a.card.msg}</span></div>`:"";
  return `<div class="gg gh"><aside class="aside-t n${teams().length}">${teamCards(rk,UI.ateam,"ascpick",t=>{const k=a.pos[t.id]||0;return `<span class="tc-p">${a.pts[t.id]||0}<small> pts</small></span><span class="gbar"><i style="width:${Math.round(100*k/ASC_N)}%"></i></span><span class="tc-s">${a.arr.includes(t.id)?"🏆 au sommet !":`${alt(k)} m · étape ${k}/${ASC_N}${a.ox[t.id]?" · 🫁 ×2":""}`}</span>`})}<div class="gctl"><button class="btn sm ghost" data-act="ascend">🔄 Nouvelle ascension</button></div></aside>
   ${ascScene(a)}
   <aside class="gpanel">${cur?`<div class="gcur" style="--tc:${tcol(cur)}">${esc(cur.name)}</div>`:""}${card}
    ${done?`<div class="gev win"><div class="gev-big">🏆</div><b>${esc(cur.name)} a atteint le sommet !</b><span>${a.arr.indexOf(cur.id)+1}${a.arr.indexOf(cur.id)?"e":"re"} place · ${a.pts[cur.id]} pts</span></div>`:
     f?figPanel(f,a.ox[cur.id]?2:1,`<div class="gev-m">${AZONES[Math.min(4,Math.floor(a.pos[cur.id]/AZS()))].join(" ")} · ${alt(a.pos[cur.id])} m → ${alt(a.pos[cur.id]+1)} m</div>`)+`<button class="gbtn ok" data-act="ascval">✔ Figure validée : on monte !</button><div class="gev-row"><button class="gbtn sm" data-act="gretry">↻ On réessaie</button><button class="gbtn sm" data-act="ascswap">🔀 Autre figure</button></div></div>`:""}${cur?rHistBox(a,cur):""}</aside></div>`}
function ascCard(tid){const a=asc();const T=teams();const me=T.find(t=>t.id===tid);const C=ACARDS[Math.floor(Math.random()*ACARDS.length)];let msg=C.d;
  const rk=ascRank(a).filter(t=>!a.arr.includes(t.id));const lead=rk[0],last=rk[rk.length-1];
  const mv=(t,d)=>{a.pos[t.id]=Math.max(0,Math.min(ASC_N,(a.pos[t.id]||0)+d));ascNewFig(t)};
  if(C.k==="aval"&&lead){mv(lead,-1);msg=`${esc(lead.name)} redescend d’une marche !`;snd("lose")}
  else if(C.k==="helico"&&last){mv(last,2);msg=`${esc(last.name)} monte de 2 marches !`;snd("badge")}
  else if(C.k==="echange"){const ahead=T.filter(t=>t.id!==tid&&!a.arr.includes(t.id)&&(a.pos[t.id]||0)>(a.pos[tid]||0)).sort((x,y)=>a.pos[x.id]-a.pos[y.id])[0];if(ahead){const p=a.pos[tid];a.pos[tid]=a.pos[ahead.id];a.pos[ahead.id]=p;ascNewFig(me);ascNewFig(ahead);msg=`${esc(me.name)} prend la place de ${esc(ahead.name)} !`;snd("badge")}else{msg="Personne devant toi : la carte ne fait rien.";}}
  else if(C.k==="orage"){mv(me,-1);msg=`${esc(me.name)} redescend d’une marche.`;snd("lose")}
  else if(C.k==="raccourci"){mv(me,1);msg=`${esc(me.name)} gagne une marche !`;snd("badge")}
  else if(C.k==="solidaire"){const b=T.filter(t=>t.id!==tid&&!a.arr.includes(t.id)&&(a.pos[t.id]||0)<(a.pos[tid]||0));b.forEach(t=>mv(t,1));msg=b.length?`${b.map(t=>esc(t.name)).join(", ")} monte${b.length>1?"nt":""} d’une marche.`:"Personne derrière : la carte ne fait rien.";snd("ok")}
  else if(C.k==="oxygene"){a.ox[tid]=1;msg=`${esc(me.name)} : prochaine figure ×2 !`;snd("badge")}
  a.card={i:C.i,t:C.t,msg};toast(`🃏 ${C.t} !`);}
const AACT={
 ascgo(t){ascStart(t&&t.dataset.n);render();snd("win");toast(`🏔️ L’ascension commence : ${ASC_N} étapes jusqu’au sommet !`)},
 ascend(){EPS.withPin(()=>{if(!confirm("Arrêter cette ascension et en recommencer une ?"))return;cls().asc=null;mark(UI.cid);render()})},
 ascpick(t){if(UI.ateam===t.dataset.id)return;UI.ateam=t.dataset.id;asc().card=null;render()},
 ascswap(){const a=asc();const t=teams().find(x=>x.id===UI.ateam);if(!t)return;const old=a.fig[t.id];const f=pickFig(t,ascLevel(a.pos[t.id]||0),[old,...(a.done[t.id]||[])],gpool("asc"));a.fig[t.id]=f.id;hpush(a,t.id,f.id,`${alt(a.pos[t.id]||0)} m`);mark(UI.cid);render()},
 ascval(){const a=asc();const t=teams().find(x=>x.id===UI.ateam);if(!t||a.arr.includes(t.id))return;EPS.withPin(()=>{hset(a,t.id,"ok");const f=figById(a.fig[t.id]);const mult=a.ox[t.id]?2:1;a.ox[t.id]=0;const pts=fpts(f)*mult;a.pts[t.id]+=pts;(a.done[t.id]=a.done[t.id]||[]).push(f.id);
   const c=cls();const v=c.val[t.id]=c.val[t.id]||{};if(!v[f.id]){const s=cur();v[f.id]={sid:s?s.id:null,ts:Date.now()}}
   a.pos[t.id]=Math.min(ASC_N,(a.pos[t.id]||0)+1);a.card=null;
   if(a.pos[t.id]>=ASC_N){a.arr.push(t.id);snd("win");setTimeout(()=>snd("badge"),700);gconfetti();toast(`🏆 ${t.name} atteint le sommet !`,true)}
   else{snd(f.l>=4?"win":"ok");toast(`⬆ ${t.name} : +${pts} pts, marche ${a.pos[t.id]}`,true);if(Math.floor(a.pos[t.id]/AZS())>Math.floor((a.pos[t.id]-1)/AZS())){gconfetti();toast(`🚩 ${t.name} entre dans la zone ${AZONES[Math.min(4,Math.floor(a.pos[t.id]/AZS()))].join(" ")} !`)}
     if(Math.random()<.35)setTimeout(()=>{ascCard(t.id);mark(UI.cid);render()},900);ascNewFig(t)}
   mark(UI.cid);render()})}
};

/* ==================== 🎡 LA ROUE DES DÉFIS ==================== */
const RSEG=[
 {k:"fig",i:"⭐",t:"Figure",d:"Figure normale",c:"#228BE6"},
 {k:"double",i:"💎",t:"Double",d:"Points ×2",c:"#7048E8"},
 {k:"bombe",i:"💣",t:"Bombe",d:"−3 points tout de suite, puis la figure",c:"#E03131"},
 {k:"super",i:"🔥",t:"Super défi",d:"Figure plus difficile, points ×3",c:"#F76707"},
 {k:"cadeau",i:"🎁",t:"Cadeau",d:"+2 points tout de suite, puis la figure",c:"#37B24D"},
 {k:"voleur",i:"🦹",t:"Voleur",d:"Si validée : vole 3 points à l’équipe en tête",c:"#495057"},
 {k:"fig",i:"⭐",t:"Figure",d:"Figure normale",c:"#1C7ED6"},
 {k:"echange",i:"🔄",t:"Échange",d:"Si validée : échange ton score avec l’équipe juste devant",c:"#F59F00"}];
function rou(){return cls().roue}
function rLevel(r,tid){return Math.min(5,1+Math.floor(((r.ok||{})[tid]||0)/2))}
function rLeft(r){const now=r.pausedAt||Date.now();return r.dur*60000-(now-r.start-(r.paused||0))}
function rRank(r){return teams().slice().sort((a,b)=>(r.pts[b.id]||0)-(r.pts[a.id]||0))}

function rStart(M){const c=cls();c.roue={id:uid(),dur:M,start:Date.now(),paused:0,pausedAt:null,ok:{},spins:{},played:[],pts:{},cur:null,rot:0};teams().forEach(t=>c.roue.pts[t.id]=0);UI.rteam=teams()[0]&&teams()[0].id;mark(UI.cid)}
function wheelSvg(rot){const n=RSEG.length,R=200;let s=`<svg viewBox="-215 -215 430 430" class="rwheel-s"><g class="rwheel" style="transform:rotate(${rot}deg)">`;
  RSEG.forEach((g,i)=>{const a0=(i/n)*2*Math.PI-Math.PI/2,a1=((i+1)/n)*2*Math.PI-Math.PI/2;const x0=Math.cos(a0)*R,y0=Math.sin(a0)*R,x1=Math.cos(a1)*R,y1=Math.sin(a1)*R;const am=(a0+a1)/2;
    s+=`<path d="M0,0 L${x0},${y0} A${R},${R} 0 0,1 ${x1},${y1} Z" fill="${g.c}" stroke="#fff" stroke-width="4"/><g transform="rotate(${am*180/Math.PI}) translate(${R*.62},0) rotate(90)"><text text-anchor="middle" font-size="40" y="6">${g.i}</text><text text-anchor="middle" y="34" font-size="17" font-weight="900" fill="#fff">${g.t}</text></g>`});
  return s+`</g><circle r="36" fill="#fff" stroke="#14213D" stroke-width="5"/><text text-anchor="middle" y="11" font-size="30">🎡</text><polygon points="-20,-222 20,-222 0,-182" fill="#14213D" stroke="#fff" stroke-width="3"/></svg>`}
function tabRoue(){const c=cls();const r=c.roue;const T=teams();
  if(!r)return `<div class="gsetup"><div class="gs-card"><h2>🎡 La Roue des défis</h2><ol class="gs-rules"><li>Chaque équipe joue <b>à son rythme</b> : dès que sa figure est validée, elle peut <b>relancer la roue</b>. Plus on va vite, plus on joue !</li><li>La roue décide du défi : points doublés, super défi, bombe, voleur, échange de score…</li><li>L’équipe réalise la figure ; l’enseignant la <b>valide</b> et les points tombent.</li><li>Toutes les 2 figures réussies, l’équipe passe au <b>niveau supérieur</b> : figures plus difficiles, plus de points. À la fin du temps, l’équipe avec le plus de points gagne !</li></ol>
    <div class="gs-sp">${RSEG.filter((g,i,a)=>a.findIndex(x=>x.k===g.k)===i).map(g=>`<span><b>${g.i} ${g.t}</b> ${g.d}</span>`).join("")}</div>
    <h3>Durée de la partie</h3><div class="gs-len">${[[20,"Courte"],[30,"Moyenne"],[45,"Longue"],[60,"Très longue"]].map(([n,l])=>`<button class="gs-l" data-act="rgo" data-n="${n}"><b>${l}</b><span>${n} minutes</span></button>`).join("")}</div></div></div>`;
  T.forEach(t=>{if(r.pts[t.id]==null)r.pts[t.id]=0});
  if(r.dur==null){r.dur=30;r.start=Date.now();r.paused=0;r.ok=r.ok||{}}const over=rLeft(r)<=0;const rk=rRank(r);const mx=Math.max(1,...rk.map(t=>r.pts[t.id]||0));
  if(!UI.rteam||!T.some(t=>t.id===UI.rteam))UI.rteam=(T[0]||{}).id;
  const cur=T.find(t=>t.id===UI.rteam);r.curs=r.curs||{};if(r.cur&&!r.curs[r.cur.t])r.curs[r.cur.t]=r.cur;const cc=r.curs[UI.rteam]||null;const seg=cc?RSEG[cc.s]:null;const f=cc?figById(cc.f):null;
  const lv=cur?rLevel(r,cur.id):1;
  let panel="";
  if(over)panel=`<div class="gev win"><div class="gev-big">🏆</div><b>Fin de la partie !</b><ol class="gfin">${rk.map(t=>`<li><b>${esc(t.name)}</b> · ${r.pts[t.id]} pts</li>`).join("")}</ol></div>`;
  else if(cc&&f)panel=`<div class="rseg" style="background:${seg.c}">${seg.i} ${seg.t}<small>${seg.d}</small></div>`+figPanel(f,cc.mult)+`<button class="gbtn ok" data-act="rval">✔ Figure validée</button><div class="gev-row"><button class="gbtn sm" data-act="rretry">↻ On réessaie</button><button class="gbtn sm" data-act="rfail">✗ Ratée (0 pt)</button></div></div>`;
  else panel=`<button class="gbtn ok big" data-act="rspin" ${UI.rspin?"disabled":""}>🎡 Faire tourner la roue</button><div class="gev"><div class="gev-m">Niveau de ${esc(cur?cur.name:"")} : <b>${"★".repeat(lv)} ${ALV[lv].l}</b><br>${2-(((r.ok||{})[UI.rteam]||0)%2)} figure(s) réussie(s) avant le niveau suivant${lv>=5?" (niveau maximum)":""}</div></div>`;
  return `<div class="gg rg"><aside class="aside-t n${teams().length}">${teamCards(rk,UI.rteam,"rpick",t=>`<span class="tc-p">${r.pts[t.id]||0}<small> pts</small></span><span class="gbar"><i style="width:${Math.max(0,Math.round(100*(r.pts[t.id]||0)/mx))}%"></i></span><span class="tc-s">${(r.curs||{})[t.id]?"🤸 figure en cours":"🎡 peut lancer"} · ${"★".repeat(rLevel(r,t.id))}</span>`)}<div class="gctl"><button class="btn sm" data-act="rpause">${r.pausedAt?"▶ Reprendre":"⏸ Pause"}</button><button class="btn sm ghost" data-act="rend">🔄 Nouvelle partie</button></div></aside>
   <div class="rcenter"><div class="rmanche ${rLeft(r)<5*60000?"low":""}">${over?"⏰ Partie terminée":`⏱ <b id="rtime">${gfmt(rLeft(r))}</b>${r.pausedAt?" · en pause":""}`}</div><div class="rwrap">${wheelSvg(r.rot)}</div></div>
   <aside class="gpanel">${cur?`<div class="gcur" style="--tc:${tcol(cur)}">${esc(cur.name)}</div>`:""}${panel}${cur?rHistBox(r,cur):""}</aside></div>`}
function hpush(o,tid,f,tag){o.hist=o.hist||{};const h=o.hist[tid]=o.hist[tid]||[];const e=h[h.length-1];if(e&&e.s==="cur")e.s="skip";h.push({f,s:"cur",n:1,tag})}
function hset(o,tid,st){const h=(o.hist||{})[tid]||[];const e=h[h.length-1];if(e&&e.s==="cur")e.s=st}
function hinc(o,tid){const h=(o.hist||{})[tid]||[];const e=h[h.length-1];if(e&&e.s==="cur")e.n=(e.n||1)+1}
function rHistBox(r,t){const h=rHist(r,t.id);const ok=h.filter(e=>e.s==="ok").length,tries=h.reduce((a,e)=>a+(e.n||1),0);
  return `<div class="rhist"><div class="rh-h">📋 Bilan de ${esc(t.name)} <span>${ok} réussie${ok>1?"s":""} · ${h.length} figure${h.length>1?"s":""} · ${tries} essai${tries>1?"s":""}</span></div><div class="rh-l">${h.length?h.slice().reverse().map(e=>{const f=figById(e.f);if(!f)return"";const g=e.tag?{t:e.tag}:(RSEG[e.g]||{});return `<div class="rh-r ${e.s}"><img src="${AIMG[f.id]}" alt="" data-act="zoom" data-id="${f.id}"><div class="rh-t"><b>${esc(f.n)}</b><span>${"★".repeat(f.l)} · ${g.i||""} ${g.t||""} · ${e.n||1} essai${(e.n||1)>1?"s":""}</span></div><span class="rh-s">${e.s==="ok"?"✔":e.s==="ko"?"✗":e.s==="skip"?"↷":"⏳"}</span></div>`}).join(""):`<p class="small muted">Aucune figure pour l’instant : fais tourner la roue !</p>`}</div></div>`}
function rHist(r,tid){r.hist=r.hist||{};return r.hist[tid]=r.hist[tid]||[]}
function rEndTurn(r,tid,ok){{const h=rHist(r,tid);const e=h[h.length-1];if(e&&e.s==="cur")e.s=ok?"ok":"ko"}r.cur=null;if(r.curs)delete r.curs[tid];r.spins=r.spins||{};r.spins[tid]=(r.spins[tid]||0)+1;if(ok){r.ok=r.ok||{};const l0=rLevel(r,tid);r.ok[tid]=(r.ok[tid]||0)+1;const l1=rLevel(r,tid);if(l1>l0){const tm=teams().find(t=>t.id===tid);setTimeout(()=>{snd("badge");toast(`⬆ ${tm.name} passe au niveau ${"★".repeat(l1)} ${ALV[l1].l} !`)},600)}}}
const RACT={
 rgo(t){rStart(+t.dataset.n);render();snd("win");toast("🎡 La roue des défis commence !")},
 rend(){EPS.withPin(()=>{if(!confirm("Arrêter cette partie et en recommencer une ?"))return;cls().roue=null;mark(UI.cid);render()})},
 rpick(t){if(UI.rspin)return;UI.rteam=t.dataset.id;render()},
 rretry(){const r=rou();const h=rHist(r,UI.rteam);const e=h[h.length-1];if(e&&e.s==="cur"){e.n++;mark(UI.cid);render()}toast("💪 On se replace et on réessaie !")},
 rpause(){const r=rou();if(r.pausedAt){r.paused+=Date.now()-r.pausedAt;r.pausedAt=null}else r.pausedAt=Date.now();mark(UI.cid);render()},
 async rspin(){const r=rou();const tm=teams().find(t=>t.id===UI.rteam);if(!tm||(r.curs&&r.curs[tm.id])||UI.rspin||rLeft(r)<=0)return;UI.rspin=1;
   const n=RSEG.length,i=Math.floor(Math.random()*n);const target=360-(i+.5)*360/n;const rot=r.rot+360*5+((target-(r.rot%360))+360)%360;
   const g=$(".rwheel");const b=$('[data-act="rspin"]');if(b)b.disabled=true;
   if(g){g.style.transition="transform 4.2s cubic-bezier(.17,.67,.21,1)";requestAnimationFrame(()=>{g.style.transform=`rotate(${rot}deg)`})}
   for(let k=0;k<26;k++){gtick(500+k*20,.03);await sleep(40+k*k*.35)}await sleep(500);
   r.rot=rot%360;const seg=RSEG[i];let lv=rLevel(r,tm.id),mult=1;if(seg.k==="double")mult=2;if(seg.k==="super"){lv=Math.max(4,Math.min(5,lv+2));mult=3}
   if(seg.k==="bombe"){r.pts[tm.id]=(r.pts[tm.id]||0)-3;snd("lose")}else if(seg.k==="cadeau"){r.pts[tm.id]=(r.pts[tm.id]||0)+2;snd("badge")}else snd(seg.k==="voleur"||seg.k==="echange"||seg.k==="super"?"badge":"ok");
   const f=pickFig(tm,lv,[],gpool("roue"));r.curs=r.curs||{};r.curs[tm.id]={t:tm.id,s:i,f:f.id,mult};r.cur=null;rHist(r,tm.id).push({f:f.id,s:"cur",n:1,g:i,m:mult});toast(`${seg.i} ${tm.name} : ${seg.t} !`);UI.rspin=0;mark(UI.cid);render()},
 rval(){const r=rou();const cc=(r.curs||{})[UI.rteam];if(!cc)return;EPS.withPin(()=>{const tm=teams().find(t=>t.id===cc.t);const f=figById(cc.f);const seg=RSEG[cc.s];const pts=fpts(f)*cc.mult;r.pts[tm.id]=(r.pts[tm.id]||0)+pts;let msg=`✔ ${tm.name} : +${pts} pts`;
   const c=cls();const v=c.val[tm.id]=c.val[tm.id]||{};if(!v[f.id]){const s=cur();v[f.id]={sid:s?s.id:null,ts:Date.now()}}
   if(seg.k==="voleur"){const lead=rRank(r).find(t=>t.id!==tm.id);if(lead){const st=Math.min(3,Math.max(0,r.pts[lead.id]));r.pts[lead.id]-=st;r.pts[tm.id]+=st;msg+=` et vole ${st} pts à ${lead.name} !`}}
   if(seg.k==="echange"){const ahead=rRank(r).filter(t=>t.id!==tm.id&&r.pts[t.id]>r.pts[tm.id]).pop();if(ahead){const x=r.pts[tm.id];r.pts[tm.id]=r.pts[ahead.id];r.pts[ahead.id]=x;msg+=` et échange son score avec ${ahead.name} !`}}
   snd(f.l>=4||cc.mult>1?"win":"ok");if(f.l>=4||cc.mult>=3)gconfetti();toast(msg,true);rEndTurn(r,tm.id,true);mark(UI.cid);render()})},
 rfail(){const r=rou();const cc=(r.curs||{})[UI.rteam];if(!cc)return;snd("lose");toast("✗ Pas de points cette fois…");rEndTurn(r,cc.t,false);mark(UI.cid);render()}
};

/* ---------- espace enseignant : choix des figures des jeux ---------- */
function gcfg(){const c=cls();c.gcfg=c.gcfg||{};const G=c.gcfg;G.oie=G.oie||{};G.asc=G.asc||[];G.roue=G.roue||[];return G}
function gpool(k){const p=(cls().gcfg||{})[k];return p&&p.length?p:null}
let FDRG=null;
function pThumb(id,extra){const f=figById(id);if(!f)return"";return `<img src="${AIMG[f.id]}" alt="" draggable="false">${extra||""}`}
function tabAProf(){const G=gcfg();const sub=UI.psub||"oie";const cat=UI.pcat||"duo";const g=cls().game;const N=UI.pN||(g?g.n:48);UI.pN=N;
  const lib=figsOf(cat).map(f=>`<div class="plib ${UI.psel===f.id?"sel":""}" draggable="true" data-drag="fig" data-id="${f.id}" data-act="psel" title="${esc(f.n)}">${pThumb(f.id)}<span>${"★".repeat(f.l)}</span></div>`).join("");
  let right="";
  if(sub==="pts"){const P0=(S.cfg||{}).pts||{};const nm=Object.keys(P0).length;
    right=`<div class="pbar"><b>🏅 Points de chaque figure · ${CATN[cat]}</b><span class="spacer"></span><span class="small muted">${nm} figure${nm>1?"s":""} modifiée${nm>1?"s":""}</span>${nm?`<button class="btn sm ghost" data-act="ptsreset">Tout remettre par défaut</button>`:""}</div>
     <p class="small muted pinfo">Change les points d’une figure avec − / ＋ ou en tapant le nombre. Par défaut : ${Object.entries(ALV).map(([k,v])=>"★".repeat(+k)+" = "+v.p).join(" · ")}. Valable pour toutes les classes et tous les jeux. Choisis la catégorie à gauche (Duo, Trio, Quatuor).</p>
     <div class="ptsg">${figsOf(cat).map(f=>{const v=fpts(f),mod=P0[f.id]!=null;return `<div class="ptc ${mod?"mod":""}"><img src="${AIMG[f.id]}" alt="" data-act="zoom" data-id="${f.id}"><span class="pts-s">${"★".repeat(f.l)}</span><div class="pts-r"><button class="btn sm ghost" data-act="ptsd" data-id="${f.id}" data-d="-1">−</button><input type="number" min="0" max="99" value="${v}" data-fpts="${f.id}" aria-label="Points"><button class="btn sm ghost" data-act="ptsd" data-id="${f.id}" data-d="1">＋</button></div><small title="${esc(f.n)}">${esc(f.n)}</small></div>`}).join("")}</div>`}
  else if(sub==="oie"){const M=G.oie[N]||{};const n=Object.keys(M).length;
    right=`<div class="pbar"><b>Longueur du plateau :</b>${Object.keys(GLEN).map(k=>`<button class="btn sm ${+k===N?"primary":""}" data-act="pN" data-v="${k}">${k} cases</button>`).join("")}<span class="spacer"></span><span class="small muted">${n} case${n>1?"s":""} choisie${n>1?"s":""}</span>${n?`<button class="btn sm ghost" data-act="pclear">Tout effacer</button>`:""}</div>
     <p class="small muted pinfo">Glisse une figure de la bibliothèque sur une case (ou touche la figure puis la case). Une case « auto » reçoit une figure tirée au sort. Conseil : duos au début, trios au milieu, quatuors à la fin. ${g&&g.n===N?"<b>Les changements s’appliquent aussi à la partie en cours.</b>":"Les changements s’appliqueront à la prochaine partie de "+N+" cases."}</p>
     <div class="pcases">${Array.from({length:N},(_,k)=>{const i=k+1;const ph=Math.min(2,Math.floor(3*(i-1)/N));const id=M[i];return `<div class="pcase ph${ph} ${id?"set":""}" data-fdrop="oie" data-i="${i}" data-act="pcase"><span class="pn">${i}${i===N?" 🏆":""}</span>${id?pThumb(id,`<button class="px" data-act="punset" data-i="${i}" aria-label="Retirer">✕</button>`):`<span class="pauto">auto<small>${["duo","trio","quatuor"][ph]}</small></span>`}</div>`}).join("")}</div>`}
  else{const L=G[sub];const ids=L.slice().sort((a,b)=>(figById(a)||{l:0}).l-(figById(b)||{l:0}).l);
    right=`<div class="pbar"><b>${sub==="asc"?"🏔️ Figures de L’Ascension":"🎡 Figures de La Roue"}</b><span class="spacer"></span><span class="small muted">${L.length} figure${L.length>1?"s":""}</span><button class="btn sm" data-act="paddall">＋ Ajouter les ${figsOf(cat).length} ${cat}s</button>${L.length?`<button class="btn sm ghost" data-act="pclear">Tout effacer</button>`:""}</div>
     <p class="small muted pinfo">Glisse les figures que tu veux utiliser dans ce jeu. Le jeu tire ensuite au sort parmi elles, selon le niveau de difficulté et la taille des équipes. <b>Liste vide = toutes les figures sont utilisées.</b></p>
     <div class="pzone" data-fdrop="${sub}" data-act="pcase">${ids.length?ids.map(id=>{const f=figById(id);return f?`<div class="pchip">${pThumb(id)}<span>${"★".repeat(f.l)}</span><button class="px" data-act="prem" data-id="${id}" aria-label="Retirer">✕</button></div>`:""}).join(""):`<p class="pempty">Dépose des figures ici</p>`}</div>`}
  return `<div class="pp"><aside class="plibw"><div class="pcats">${["duo","trio","quatuor"].map(k=>`<button class="acat ${cat===k?"on":""}" data-act="pcat" data-v="${k}"><b>${CATN[k]}</b></button>`).join("")}</div><p class="small muted" style="margin:4px 0">Bibliothèque (${figsOf(cat).length}) · glisse vers la droite</p><div class="plibg">${lib}</div></aside>
   <section><nav class="psubs">${[["oie","🎲 Jeu de l’oie"],["asc","🏔️ L’Ascension"],["roue","🎡 La Roue"],["pts","🏅 Points des figures"]].map(([k,l])=>`<button class="${sub===k?"on":""}" data-act="psub" data-v="${k}">${l}</button>`).join("")}<button data-act="acpmcfg">⚙️ Boutons ＋/−</button></nav>${right}</section></div>`}
function passign(kind,i,id){const G=gcfg();if(!figById(id))return;
  if(kind==="oie"){const N=UI.pN;(G.oie[N]=G.oie[N]||{})[i]=id;const g=cls().game;if(g&&g.n===N&&g.cases[i])g.cases[i].f=id}
  else if(!G[kind].includes(id))G[kind].push(id);
  UI.psel=null;mark(UI.cid);render()}
const PACT={
 ptsd(t){fcfg();S.cfg.pts=S.cfg.pts||{};const f=figById(t.dataset.id);const v=Math.max(0,Math.min(99,fpts(f)+(+t.dataset.d)));if(v===ALV[f.l].p)delete S.cfg.pts[f.id];else S.cfg.pts[f.id]=v;mark("_cfg");render()},
 ptsreset(){if(!confirm("Remettre les points par défaut pour toutes les figures ?"))return;fcfg();S.cfg.pts={};mark("_cfg");render()},
 psub(t){UI.psub=t.dataset.v;UI.psel=null;render()},pcat(t){UI.pcat=t.dataset.v;render()},pN(t){UI.pN=+t.dataset.v;render()},
 psel(t){UI.psel=UI.psel===t.dataset.id?null:t.dataset.id;render()},
 pcase(t,e){if(e&&e.target.closest(".px"))return;if(!UI.psel)return;passign(t.dataset.fdrop,t.dataset.i,UI.psel)},
 punset(t,e){if(e)e.stopPropagation();const G=gcfg();const M=G.oie[UI.pN]||{};delete M[t.dataset.i];mark(UI.cid);render()},
 prem(t,e){if(e)e.stopPropagation();const G=gcfg();const k=UI.psub;G[k]=G[k].filter(x=>x!==t.dataset.id);mark(UI.cid);render()},
 paddall(){const G=gcfg();const k=UI.psub;figsOf(UI.pcat||"duo").forEach(f=>{if(!G[k].includes(f.id))G[k].push(f.id)});mark(UI.cid);render()},
 pclear(){if(!confirm("Effacer toutes les figures choisies pour ce jeu ?"))return;const G=gcfg();const k=UI.psub||"oie";if(k==="oie")delete G.oie[UI.pN];else G[k]=[];mark(UI.cid);render()}
};
SR.addEventListener("dragstart",e=>{const el=e.target.closest&&e.target.closest('[data-drag="fig"]');if(!el)return;FDRG=el.dataset.id;try{e.dataTransfer.setData("text/plain",FDRG);e.dataTransfer.effectAllowed="copy"}catch(x){}});
SR.addEventListener("dragover",e=>{if(!FDRG)return;const z=e.target.closest&&e.target.closest("[data-fdrop]");SR.querySelectorAll(".pover").forEach(x=>{if(x!==z)x.classList.remove("pover")});if(!z)return;e.preventDefault();z.classList.add("pover")});
SR.addEventListener("drop",e=>{if(!FDRG)return;const z=e.target.closest&&e.target.closest("[data-fdrop]");e.preventDefault();const id=FDRG;FDRG=null;if(z)passign(z.dataset.fdrop,z.dataset.i,id)});
SR.addEventListener("dragend",()=>{FDRG=null;SR.querySelectorAll(".pover").forEach(x=>x.classList.remove("pover"))});

/* ---------- points individuels & notes ---------- */
const fmtN=(n,d=0)=>(Math.round(n*10**d)/10**d).toLocaleString("fr-FR");
const IPLUS=["Force de proposition","Entraide","Parade efficace","Bonne exécution des figures","Encourage le groupe","Rôle de leader","Juge / arbitre des figures","Coach / conseiller du groupe","Aide au matériel / sécurité"];
const IMOINS=["Ne s’investit pas","Mauvais esprit","Manque de solidarité","Non-respect de la sécurité","Refuse un rôle","Bavardage / dispersion"];
const COH_L=["Faible","Moyenne","Bonne","Excellente"];
function indiv(id){const c=cls();c.indiv=c.indiv||{};return c.indiv[id]||[]}
function isum(id){return indiv(id).reduce((a,e)=>a+e.pts,0)}
function ancfg(){const c=cls();c.anotes=c.anotes||{};const n=c.anotes;n.w=n.w||{inv:5,nb:5,dif:5,coh:5};n.step=n.step||0.5;n.target=n.target||15;n.coh=n.coh||{};return n}
function teamFigs(t){const v=cls().val[t.id]||{};return Object.keys(v).map(figById).filter(Boolean)}
function anote(st){const n=ancfg();const t=teamOf(st);const F=t?teamFigs(t):[];
  const inv=Math.max(0,Math.min(n.w.inv,n.w.inv/2+isum(st)*n.step));
  const nb=Math.min(n.w.nb,n.w.nb*F.length/n.target);
  const top=F.map(f=>f.l).sort((a,b)=>b-a).slice(0,5);const dif=top.length?n.w.dif*(top.reduce((a,b)=>a+b,0)/top.length)/5:0;
  const cv=t?n.coh[t.id]:null;const coh=cv==null?0:n.w.coh*cv/3;
  return {inv,nb,dif,coh,tot:inv+nb+dif+coh,max:n.w.inv+n.w.nb+n.w.dif+n.w.coh,nF:F.length,avg:top.length?top.reduce((a,b)=>a+b,0)/top.length:0,t,cv}}
function acroPMdef(){return {steps:[1,2,3],val:ancfg().step,plus:IPLUS.map(t=>({t,pts:null})),minus:IMOINS.map(t=>({t,pts:null}))}}
function acroCfg(){const c=(S.cfg||{}).pm;const d=acroPMdef();return c&&c.plus?{...c,val:ancfg().step}:d}
function acroPMcfg(){window.EPS_PMCFG.open({title:"Acrosport",cfg:acroCfg(),defaults:{...acroPMdef(),val:0.5},valHelp:"Valeur d’un point individuel dans la note « 🤝 Investissement » de cette classe. Exemple : 0,5 → un bonus de +2 ajoute 1 point à la note.",valUnit:"point(s) de note",valStep:0.5,onSave:c=>{S.cfg=S.cfg||{map:{}};S.cfg.pm={steps:c.steps,plus:c.plus,minus:c.minus};mark("_cfg");ancfg().step=Math.max(0.25,+c.val||0.5);mark(UI.cid);render()}})}
function openIndiv(id,sign){const p=P(id);const C=acroCfg();const L=sign>0?C.plus:C.minus;const ST=[...new Set([...C.steps,10,20,30,50])];if(!ST.includes(UI.ipts))UI.ipts=ST[0];
  $("#modal").innerHTML=`<div class="ov" data-act="ov"><div class="sheet" role="dialog"><div class="sh"><h2>${sign>0?"➕ Ajouter":"➖ Retirer"} des points · ${esc(pName(p))}</h2><button class="btn sm ghost" data-act="acpmcfg" title="Régler les nombres, la valeur et les raisons">⚙️ Régler</button><button class="x" data-act="close">✕</button></div>
   <p class="small muted">Points actuels : <b>${isum(id)>0?"+":""}${isum(id)}</b></p>
   <div class="ip-r">${L.map((r,i)=>`<button class="ip-b ${sign>0?"plus":"minus"}" data-act="igo" data-id="${id}" data-s="${sign}" data-i="${i}">${esc(r.t)}${r.pts?` <b style="float:right">${sign>0?"+":"−"}${r.pts}</b>`:""}</button>`).join("")}</div>
   <div class="ip-n"><span>Nombre de points :</span>${ST.map(v=>`<button class="chip" aria-pressed="${UI.ipts===v}" data-act="ipts" data-v="${v}" data-id="${id}" data-s="${sign}">${sign>0?"+":"−"}${v}</button>`).join("")}</div>
   ${indiv(id).length?`<h3 class="sub">Historique</h3><div class="ip-h">${indiv(id).slice().reverse().map(e=>`<div><b class="${e.pts>0?"pos":"neg"}">${e.pts>0?"+":""}${e.pts}</b> ${esc(e.reason)} <small>${new Date(e.ts).toLocaleDateString("fr-FR")}</small><button class="ax" data-act="idel" data-id="${id}" data-ts="${e.ts}" aria-label="Annuler">✕</button></div>`).join("")}</div>`:""}</div></div>`}
function openAFiche(id){const p=P(id);if(!p)return;const t=teamOf(id);const F=t?teamFigs(t):[];const q=anote(id);const L=indiv(id);
  const K=(v,l)=>`<div class="mf-k"><b>${v}</b><span>${l}</span></div>`;
  $("#modal").innerHTML=`<div class="ov" data-act="ov"><div class="sheet mfiche" role="dialog"><div class="mf-h"><h2>${esc(pName(p))}</h2><span class="mf-g">${t?`<span style="color:${TCOL[cls().teams.indexOf(t)]}">●</span> Équipe ${esc(t.name)}`:"Sans équipe"}</span>${K((isum(id)>0?"+":"")+isum(id),"points indiv.")}${K(F.length,"figures de l’équipe")}${K(t?teamPts(t):0,"points de l’équipe")}${K(fmtN(q.tot,1)+"/"+q.max,"note")}<span class="spacer"></span><button class="btn tosalle" data-act="afback">🤸 Retour aux groupes</button><button class="x" data-act="close">✕</button></div>
   <div class="mf-b"><section class="mf-c"><h3>➕➖ Points individuels <span class="pmw"><button class="ipb plus" data-act="iplus" data-id="${id}">＋</button><button class="ipb minus" data-act="imoins" data-id="${id}">−</button></span></h3><div class="mf-sc">${L.length?`<div class="ip-h">${L.slice().reverse().map(e=>`<div><b class="${e.pts>0?"pos":"neg"}">${e.pts>0?"+":""}${e.pts}</b> ${esc(e.reason)} <small>${new Date(e.ts).toLocaleDateString("fr-FR")}</small></div>`).join("")}</div>`:`<p class="muted">Aucun point individuel pour l’instant.</p>`}</div></section>
   <section class="mf-c"><h3>🤸 Figures validées par l’équipe <small>${F.length}</small></h3><div class="mf-sc"><div class="af-figs">${F.length?F.sort((a,b)=>b.l-a.l).map(f=>`<div class="af-fig"><img src="${AIMG[f.id]}" alt=""><b>${esc(f.n)}</b><small>${"★".repeat(f.l)} · ${fpts(f)} pt${fpts(f)>1?"s":""}</small></div>`).join(""):`<p class="muted">Pas encore de figure validée.</p>`}</div></div></section></div></div></div>`}
function tabANotes(){const n=ancfg();const r=x=>fmtN(x,1);const T=teams();const tot=n.w.inv+n.w.nb+n.w.dif+n.w.coh;
  const W=(k,l)=>`<span class="nw"><b>${l}</b><button class="btn sm ghost" data-act="anw" data-k="${k}" data-d="-1">−</button><b>${k==="target"?n.target:k==="step"?fmtN(n.step,1):n.w[k]}</b><button class="btn sm ghost" data-act="anw" data-k="${k}" data-d="1">＋</button></span>`;
  return `<div class="anotes"><div class="banner">📝 <b>Barème</b> (sur ${tot}) : ${W("inv","🤝 Investissement")}${W("nb","🤸 Nombre de figures")}${W("dif","⭐ Difficulté")}${W("coh","💞 Cohésion")} · ${W("target","Objectif de figures")}${W("step","Valeur d’un point indiv.")}</div>
   <p class="small muted">🤝 Investissement : la moitié des points au départ, puis chaque point ajouté ou retiré dans « Groupes » vaut ${fmtN(n.step,1)}. 🤸 Nombre de figures validées par le groupe (objectif ${n.target}). ⭐ Difficulté moyenne des 5 meilleures figures du groupe. 💞 Cohésion et solidarité : noté par groupe ci-dessous.</p>
   <div class="an-coh">${T.map((t,i)=>`<div class="an-t" style="--tc:${TCOL[cls().teams.indexOf(t)]}"><b>${esc(t.name)}</b><span>${teamFigs(t).length} fig.</span><span class="nent">${[0,1,2,3].map(v=>`<button class="${n.coh[t.id]===v?"on":""}" data-act="acoh" data-id="${t.id}" data-v="${v}">${COH_L[v]}</button>`).join("")}</span></div>`).join("")}</div>
   <table class="ntb"><tr><th>Élève</th><th>Groupe</th><th>🤝 Investissement<small>/${n.w.inv}</small></th><th>🤸 Figures<small>/${n.w.nb}</small></th><th>⭐ Difficulté<small>/${n.w.dif}</small></th><th>💞 Cohésion<small>/${n.w.coh}</small></th><th>Note<small>/${tot}</small></th></tr>
   ${players().map(p=>{const q=anote(p.id);const s=isum(p.id);return `<tr><td><button class="nname" data-act="afiche" data-id="${p.id}"><b>${esc((p.nom||"").toUpperCase())}</b> ${esc(p.prenom||"")}</button></td><td>${q.t?`<span class="an-g" style="--tc:${TCOL[cls().teams.indexOf(q.t)]}">${esc(q.t.name)}</span>`:"—"}</td>
     <td><b>${r(q.inv)}</b><small>${s>0?"+":""}${s} pt${Math.abs(s)>1?"s":""} <button class="ipb plus" data-act="iplus" data-id="${p.id}">＋</button><button class="ipb minus" data-act="imoins" data-id="${p.id}">−</button></small></td>
     <td><b>${r(q.nb)}</b><small>${q.nF} figure${q.nF>1?"s":""}</small></td><td><b>${r(q.dif)}</b><small>${q.avg?"moy. "+fmtN(q.avg,1)+" ★":"—"}</small></td><td><b>${r(q.coh)}</b><small>${q.cv==null?"non noté":COH_L[q.cv]}</small></td><td class="ntot">${r(q.tot)}</td></tr>`}).join("")}</table></div>`}
const NACT={
 iplus(t,e){if(e)e.stopPropagation();const _ab=window.EPS_ADON&&EPS_ADON(UI.cid,t.dataset.id,todayISO())==="A";if(_ab){toast("⛔ "+pName(P(t.dataset.id))+" est coché absent (A) aujourd’hui : on ne peut rien lui noter.");return}EPS.withPin(()=>{UI.ipts=1;openIndiv(t.dataset.id,1)})},
 imoins(t,e){if(e)e.stopPropagation();const _ab=window.EPS_ADON&&EPS_ADON(UI.cid,t.dataset.id,todayISO())==="A";if(_ab){toast("⛔ "+pName(P(t.dataset.id))+" est coché absent (A) aujourd’hui : on ne peut rien lui noter.");return}EPS.withPin(()=>{UI.ipts=1;openIndiv(t.dataset.id,-1)})},
 ipts(t){UI.ipts=+t.dataset.v;openIndiv(t.dataset.id,+t.dataset.s)},
 afiche(t){openAFiche(t.dataset.id)},
 closesess(){EPS.withPin(()=>{const c=cls();const s=cur();if(!s||!confirm(`Clôturer la séance ${c.sessions.indexOf(s)+1} d’acrosport ?\n\nÀ l’accueil, le logiciel proposera ensuite de démarrer la séance ${c.sessions.indexOf(s)+2}.`))return;s.closed=true;mark(UI.cid);toast("🏁 Séance clôturée");exit()})},
 afback(){closeModal();UI.tab="groupes";render()},
 acpmcfg(){closeModal();EPS.withPin(acroPMcfg)},
 igo(t){const id=t.dataset.id,s=+t.dataset.s;const C=acroCfg();const L=s>0?C.plus:C.minus;const r=L[+t.dataset.i];const v=r.pts||UI.ipts||1;const c=cls();c.indiv=c.indiv||{};(c.indiv[id]=c.indiv[id]||[]).push({ts:Date.now(),sid:UI.sid,pts:s*v,reason:r.t});mark(UI.cid);closeModal();render();snd(s>0?"ok":"lose");toast(`${pName(P(id))} : ${s>0?"+":"−"}${v} (${r.t})`,s>0)},
 idel(t){const c=cls();const a=c.indiv[t.dataset.id]||[];c.indiv[t.dataset.id]=a.filter(e=>String(e.ts)!==t.dataset.ts);mark(UI.cid);render();openIndiv(t.dataset.id,1)},
 anw(t){const n=ancfg();const k=t.dataset.k,d=+t.dataset.d;if(k==="target")n.target=Math.max(1,Math.min(60,n.target+d));else if(k==="step")n.step=Math.max(.5,Math.min(3,n.step+d*.5));else n.w[k]=Math.max(0,Math.min(20,n.w[k]+d));mark(UI.cid);render()},
 acoh(t){const n=ancfg();const v=+t.dataset.v;if(n.coh[t.dataset.id]===v)delete n.coh[t.dataset.id];else n.coh[t.dataset.id]=v;mark(UI.cid);render()}
};

/* ---------- actions ---------- */
function assign(st,teamId){const c=cls();if(teamId&&teamId!=="pool"&&window.EPS_ISD&&EPS_ISD(UI.cid,st)){UI.sel=null;EPS_DISPOP(pName(P(st)),"acrosport");render();return}c.teams.forEach(t=>{t.m=t.m.filter(x=>x!==st)});if(teamId&&teamId!=="pool"){const t=c.teams.find(x=>x.id===teamId);if(t)t.m.push(st)}UI.sel=null;mark(UI.cid);render()}
const ACT={
 home(){exit()},
 lock(){if(isUnl()){EPS.setUnl(false);render()}else EPS.withPin(()=>render())},
 tab(t){const v=t.dataset.v;if((v==="prof"||v==="notes")&&!isUnl()){EPS.withPin(()=>{UI.tab=v;render()});return}UI.tab=v;UI.sel=null;render()},
 full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>toast("Plein écran non autorisé ici"));else document.exitFullscreen().catch(()=>{})}catch(e){}},
 selst(t,e){if(e&&e.target.closest(".ax,.ipb"))return;UI.sel=UI.sel===t.dataset.id?null:t.dataset.id;render()},
 toteam(t,e){if(!UI.sel||e.target.closest("input,.achip"))return;assign(UI.sel,t.dataset.id)},
 unteam(t){assign(t.dataset.id,null)},
 nteams(t){const c=cls();const n=+t.dataset.v;if(n<c.nTeams){c.teams.slice(n).forEach(x=>{x.m=[]})}c.nTeams=n;mark(UI.cid);render()},
 prevTeams(){const c=cls();const z=cur()&&cur().teams0;if(!z)return;c.nTeams=z.n;z.t.forEach(x=>{const t=c.teams.find(y=>y.id===x.id);if(t){t.name=x.name;t.m=x.m.slice()}});mark(UI.cid);render();toast("↺ Équipes de la séance précédente reprises")},
 shuffle(){const c=cls();const T=teams();const ab=id=>window.EPS_ADON&&/^[AD]$/.test(EPS_ADON(UI.cid,id,todayISO())||"");
   if(c.teams.some(x=>x.m.length)&&!confirm(`Refaire toutes les équipes au hasard en ${T.length} équipes ?`))return;
   c.teams.forEach(x=>{x.m=[]});const all=players().map(p=>p.id).filter(id=>!ab(id)).sort(()=>Math.random()-.5);all.forEach((id,i)=>T[i%T.length].m.push(id));
   const na=players().length-all.length;mark(UI.cid);render();toast(`${all.length} élève${all.length>1?"s":""} réparti${all.length>1?"s":""} en ${T.length} équipes${na?` · ${na} absent${na>1?"s":""} non placé${na>1?"s":""}`:""}`)},
 restoreFigs(){EPS.withPin(()=>{const m=fcfg().map;Object.keys(m).forEach(k=>{if(m[k]==="del")delete m[k]});mark("_cfg");render();toast("Figures supprimées rétablies")})},
 zoom(t,e){if(e)e.stopPropagation();const f=figById(t.dataset.id);if(!f)return;$("#modal").innerHTML=`<div class="zoomov" data-act="close"><div class="zoombox"><img src="${AIMG[f.id]}" alt=""><b>${esc(f.n)}</b><span>${"★".repeat(f.l)} ${ALV[f.l].l} · ${fpts(f)} point${fpts(f)>1?"s":""}</span><small>Touche n’importe où pour fermer</small></div></div>`},
 pickteam(t){UI.team=t.dataset.id;render()},
 cat(t){UI.cat=t.dataset.v;render()},
 val(t){const c=cls();const s=cur();if(!UI.team)return;const v=c.val[UI.team]=c.val[UI.team]||{};const id=t.dataset.id;const f=figById(id);const tm=c.teams.find(x=>x.id===UI.team);
   const _f={};SR.querySelectorAll(".tcard[data-id]").forEach(r=>{_f[r.dataset.id]=r.getBoundingClientRect().top});const add=!v[id];
   if(v[id]){delete v[id];toast(`${f.n} : validation annulée`)}else{v[id]={sid:s?s.id:null,ts:Date.now()};toast(`✔ ${tm.name} : ${f.n} (+${fpts(f)} pt${fpts(f)>1?"s":""})`,true);snd(f.l>=4?"win":"ok")}
   mark(UI.cid);render();
   SR.querySelectorAll(".tcard[data-id]").forEach(r=>{const y=_f[r.dataset.id];if(y===undefined)return;const dy=y-r.getBoundingClientRect().top;if(Math.abs(dy)>1)r.animate([{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}],{duration:1800,delay:500,easing:"cubic-bezier(.65,0,.35,1)",fill:"backwards"})});
   const me=SR.querySelector(`.tcard[data-id="${tm.id}"]`);if(me){me.classList.remove("fx-up","fx-down");void me.offsetWidth;me.classList.add(add?"fx-up":"fx-down");setTimeout(()=>me.classList.remove("fx-up","fx-down"),3400)}
   if(add)setTimeout(()=>gconfetti(),300)},
 ov(t,e){if(e.target===t)closeModal()},close(){closeModal()}
};
Object.assign(ACT,GACT,AACT,RACT,PACT,NACT);
function closeModal(){$("#modal").innerHTML=""}
SR.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const f=ACT[t.dataset.act];if(f)f(t,e)});
SR.addEventListener("input",e=>{const t=e.target.closest("[data-chg]");if(!t)return;if(t.dataset.chg==="q"){UI.q=t.value;const pos=t.selectionStart;render();const n=$('[data-chg="q"]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}});
SR.addEventListener("change",e=>{const fp=e.target.closest("[data-fpts]");if(fp){fcfg();S.cfg.pts=S.cfg.pts||{};const f=figById(fp.dataset.fpts);const v=Math.max(0,Math.min(99,Math.round(+fp.value||0)));if(v===ALV[f.l].p)delete S.cfg.pts[f.id];else S.cfg.pts[f.id]=v;mark("_cfg");render();return}const sl=e.target.closest("[data-mvfig]");if(sl){const id=sl.dataset.mvfig,v=sl.value;sl.value="";const f=figById(id);if(!f||!v)return;
  EPS.withPin(()=>{if(v==="del"&&!confirm(`Supprimer la figure « ${f.n} » ?\n(Elle pourra être rétablie avec « Tout rétablir ».)`))return;fcfg().map[id]=v;mark("_cfg");render();toast(v==="del"?`🗑 « ${f.n} » supprimée`:`« ${f.n} » déplacée vers ${CATN[v]}`)});return}
  const t=e.target.closest('[data-chg="tname"]');if(!t)return;const tm=cls().teams.find(x=>x.id===t.dataset.id);if(tm){tm.name=(t.value||"").trim().slice(0,24)||tm.name;mark(UI.cid);render()}});
SR.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches&&e.target.matches('[data-chg="tname"]'))e.target.blur()});
/* glisser-déposer des élèves (souris ; au doigt : appui long, géré par le module commun) */
let DRG=null;
SR.addEventListener("dragstart",e=>{const el=e.target.closest&&e.target.closest('[data-drag="st"]');if(!el)return;DRG=el.dataset.id;try{e.dataTransfer.setData("text/plain",DRG);e.dataTransfer.effectAllowed="move"}catch(x){}el.classList.add("dragging")});
SR.addEventListener("dragover",e=>{if(!DRG)return;const z=e.target.closest&&e.target.closest("[data-drop]");SR.querySelectorAll(".dropover").forEach(x=>{if(x!==z)x.classList.remove("dropover")});if(!z)return;e.preventDefault();z.classList.add("dropover")});
SR.addEventListener("drop",e=>{if(!DRG)return;const z=e.target.closest&&e.target.closest("[data-drop]");e.preventDefault();const st=DRG;DRG=null;if(!z){render();return}assign(st,z.dataset.drop)});
SR.addEventListener("dragend",()=>{DRG=null;SR.querySelectorAll(".dragging,.dropover").forEach(x=>x.classList.remove("dragging","dropover"))});
document.addEventListener("fullscreenchange",()=>{if(!HOST.hidden&&cls())render()});
document.addEventListener("eps-lock",()=>{if(UI.tab==="prof"||UI.tab==="notes")UI.tab="groupes";try{if(!HOST.hidden&&cls())render()}catch(e){}});
function exit(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});HOST.hidden=true;document.documentElement.classList.remove("esc-on");closeModal();if(window.EPS)EPS.home(UI.cid,"acrosport")}
window.ACRO={
 info(id){const c=S.classes[id];if(!c||!c.sessions.length)return {n:0,teams:c?c.nTeams:4};const l=c.sessions[c.sessions.length-1];const nv=Object.values(c.val||{}).reduce((a,v)=>a+Object.values(v).filter(x=>x.sid===l.id).length,0);return {n:c.sessions.length,date:l.date,today:l.date===todayISO(),open:!l.closed,teams:c.nTeams,figs:nv,list:c.sessions.map((x,k)=>({id:x.id,n:k+1,date:x.date,closed:!!x.closed,k:Object.values(c.val||{}).reduce((a,v)=>a+Object.values(v).filter(y=>y.sid===x.id).length,0)}))}},
 start(id,mode,sid){const c=ensureClass(id);UI.cid=id;UI.sel=null;UI.tab="groupes";UI.q="";
   if(mode==="archive"&&c.sessions.some(x=>x.id===sid)){UI.sid=sid}else if(mode==="new"||!c.sessions.length){const snap={n:c.nTeams,t:c.teams.map(t=>({id:t.id,name:t.name,m:t.m.slice()}))};const pv=c.sessions[c.sessions.length-1];if(pv)pv.teams=snap;c.sessions.forEach(s=>s.closed=true);const s={id:uid(),date:todayISO(),closed:false};if(pv)s.teams0=snap;c.sessions.push(s);UI.sid=s.id}else{const l=c.sessions[c.sessions.length-1];l.closed=false;UI.sid=l.id}
   mark(id);HOST.hidden=false;HOST.scrollTop=0;if(window.EPS_LOOK)EPS_LOOK();document.documentElement.classList.add("esc-on");render();
   toast(`${EPS.name(id)} : séance d’acrosport ${c.sessions.indexOf(cur())+1}`);
   if(window.EPS&&EPS.guide)EPS.guide("acrosport",UI.sid,"Séance d’acrosport : comment ça marche",["Onglet <b>Groupes</b> : glisse chaque élève dans son équipe (A, B, C, D, E). Le nom de l’équipe se modifie directement.","Onglet <b>Figures</b> : choisis ton équipe à gauche, puis Duo, Trio ou Quatuor.","Quand la figure est tenue 3 secondes, l’enseignant la <b>valide</b> : plus la figure est difficile, plus elle rapporte de points."])},
 exportData(){return JSON.parse(JSON.stringify(S))},
 importData(o,opt){if(!o||!o.classes)return;opt=opt||{};o=JSON.parse(JSON.stringify(o));const n={},old=S.classes;
   Object.entries(o.classes).forEach(([k,c])=>{if(!c)return;c.sessions=c.sessions||[];c.nTeams=c.nTeams||5;c.teams=c.teams||[];c.teams.forEach(t=>{t.m=t.m||[]});c.val=c.val||{};c.indiv=c.indiv||{};n[(opt.map||{})[k]||k]=c});
   S={classes:opt.merge?{...old,...n}:n,cfg:o.cfg||(opt.merge&&S.cfg)||{map:{}}};mark("_cfg");new Set([...Object.keys(old),...Object.keys(S.classes)]).forEach(k=>mark(k));Object.keys(n).forEach(k=>ensureClass(k))},
 adChanged(pid,v,cid){if(v!=="D")return;const k=cid||UI.cid;const c=S.classes[k];if(!c||!c.teams||!c.teams.some(t=>t.m.includes(pid)))return;c.teams.forEach(t=>{t.m=t.m.filter(x=>x!==pid)});mark(k);if(!HOST.hidden&&UI.cid===k){render();toast("🩹 "+pName(P(pid))+" est dispensé : retiré de son équipe (il peut être juge ou coach)")}},
 sess(id){const c=S.classes[id];if(!c)return [];const nv=sid=>Object.values(c.val||{}).reduce((a,v)=>a+Object.values(v).filter(x=>x.sid===sid).length,0);
   const L=c.sessions.map((s,i)=>({id:s.id,n:i+1,date:s.date,closed:!!s.closed,sleep:false,i,k:nv(s.id)}));
   Object.values(c.zz||{}).forEach(z=>L.push({id:z.s.id,n:0,date:z.s.date,closed:true,sleep:true,i:z.i-.5,k:Object.values(z.val).reduce((a,v)=>a+Object.keys(v).length,0)}));
   return L.sort((a,b)=>a.i-b.i).map(x=>({...x,stat:x.k+" figure"+(x.k>1?"s":"")+" validée"+(x.k>1?"s":"")}))},
 sop(id,sid,op){const c=S.classes[id];if(!c)return;const i=c.sessions.findIndex(s=>s.id===sid);
   const strip=()=>{const val={},ind={};Object.entries(c.val||{}).forEach(([t,v])=>Object.keys(v).forEach(f=>{if(v[f].sid===sid){(val[t]=val[t]||{})[f]=v[f];delete v[f]}}));
     Object.entries(c.indiv||{}).forEach(([p,a])=>{const x=a.filter(e=>e.sid===sid);if(x.length){ind[p]=x;c.indiv[p]=a.filter(e=>e.sid!==sid)}});return {val,ind}};
   if(op==="del"){if(i>=0){c.sessions.splice(i,1);strip()}else if(c.zz)delete c.zz[sid]}
   else if(op==="reopen"&&i>=0){c.sessions[i].closed=false}
   else if(op==="sleep"&&i>=0){const s=c.sessions.splice(i,1)[0];s.closed=true;c.zz=c.zz||{};c.zz[sid]={s,i,...strip()}}
   else if(op==="wake"&&c.zz&&c.zz[sid]){const z=c.zz[sid];delete c.zz[sid];c.sessions.splice(Math.min(z.i,c.sessions.length),0,z.s);c.val=c.val||{};
     Object.entries(z.val).forEach(([t,v])=>{c.val[t]=c.val[t]||{};Object.entries(v).forEach(([f,x])=>{if(!c.val[t][f])c.val[t][f]=x})});c.indiv=c.indiv||{};Object.entries(z.ind).forEach(([p,a])=>c.indiv[p]=(c.indiv[p]||[]).concat(a))}
   else if(i>=0){const j=op==="up"?i-1:i+1;const o=c.sessions[j];if(!o)return;const s=c.sessions[i];[s.date,o.date]=[o.date,s.date];c.sessions[i]=o;c.sessions[j]=s}
   mark(id)},
 onClassDeleted(id){if(S.classes[id]){delete S.classes[id];mark(id)}},
 undo:{key:()=>UI.cid,get:id=>({fp:JSON.stringify(S.cfg||{}),d:S.classes[id]}),busy:()=>!!(UI.gbusy||UI.rspin),set(id,d){S.classes[id]=d;if(!d.sessions.some(s=>s.id===UI.sid)){const l=d.sessions[d.sessions.length-1];UI.sid=l&&l.id}mark(id);UI.sel=null;closeModal();render()}},
 isOpen(){return !HOST.hidden}
};
/* ---------- styles : mêmes styles que la musculation + styles propres ---------- */
try{const ms=document.getElementById("muscRoot").shadowRoot;ms.querySelectorAll("style").forEach(x=>SR.appendChild(x.cloneNode(true)))}catch(e){}
const st=document.createElement("style");st.textContent="@css:modules/acrosport.css";SR.appendChild(st);
const w=document.createElement("div");w.className="esc-body";w.innerHTML='<div id="app"></div><div id="modal"></div>';SR.appendChild(w);
})();

