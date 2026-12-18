/* ---------- escalade : défis de classe, badges collectifs et objectifs de l’élève ----------
   Même principe qu’en musculation. Enregistré dans la classe :
   c.cbad["défi|palier"]={n,ts,sid} (badges collectifs), c.cobj[défi]=[3 paliers] (objectifs modifiés), c.cdef=[{id,t,k,n,ts}] (défis ajoutés).
   Les objectifs de l’élève sont recalculés d’après les voies notées : rien n’est stocké. */
const OT=["","🥉","🥈","🥇"],OTN=["","bronze","argent","or"];
const oSum=(L,f)=>L.reduce((a,k)=>a+f(k),0);
const oMaxSess=(X,f)=>Math.max(0,...X.ss.map(s=>f(s.climbs)));
const oSix=(X,k)=>k.top&&X.rt[k.route]&&gIdx(X.rt[k.route].grade)>=gIdx("6A");
/* contexte de calcul : toutes les séances du cycle */
function oCtx(){const c=cls(),ss=sessList(c.id);return {c,ss,rt:RT(),st:students(c),w:classWall(),K:ss.flatMap(s=>s.climbs||[])}}
/* fv(X,L) : valeur pour une liste de voies (défis qu’on peut aussi ajouter soi-même) ; v(X) : valeur pour le cycle */
const ED=[
 {k:"m",ico:"🗻",t:"Vers les sommets",u:"m",tiers:[330,828,4806],lab:["la tour Eiffel (330 m)","la plus haute tour du monde (828 m)","le mont Blanc (4 806 m)"],fv:(X,L)=>oSum(L,k=>climbM(k,X.rt))},
 {k:"voies",ico:"🧗",t:"Toujours sur le mur",u:"voies",tiers:[50,200,500],fv:(X,L)=>L.length},
 {k:"tops",ico:"🔔",t:"Chasseurs de tops",u:"tops",tiers:[25,100,300],fv:(X,L)=>L.filter(k=>k.top).length},
 {k:"ms",ico:"🚀",t:"Séance record : hauteur",u:"m",one:1,tiers:[100,200,400],v:X=>oMaxSess(X,L=>oSum(L,k=>climbM(k,X.rt)))},
 {k:"vs",ico:"⚡",t:"Séance record : voies",u:"voies",one:1,tiers:[25,50,80],v:X=>oMaxSess(X,L=>L.length)},
 {k:"topo",ico:"🗺️",t:"Tout le topo",u:"voies du mur",auto:X=>(X.w.routes||[]).length,v:X=>{const R=new Set((X.w.routes||[]).map(r=>r.id));return new Set(X.K.filter(k=>k.top&&R.has(k.route)).map(k=>k.route)).size}},
 {k:"coul",ico:"🛤️",t:"Tous les couloirs",u:"couloirs",auto:X=>new Set((X.w.routes||[]).map(r=>r.lane)).size,v:X=>{const R=Object.fromEntries((X.w.routes||[]).map(r=>[r.id,r.lane]));return new Set(X.K.filter(k=>k.top&&R[k.route]).map(k=>R[k.route])).size}},
 {k:"six",ico:"💎",t:"Dans le dur (6A et plus)",u:"tops en 6A et +",tiers:[3,15,40],fv:(X,L)=>L.filter(k=>oSix(X,k)).length},
 {k:"tete",ico:"🦁",t:"En tête de cordée",u:"tops en tête",tiers:[5,25,75],fv:(X,L)=>L.filter(k=>k.top&&k.mode==="tete").length},
 {k:"ass",ico:"🤝",t:"Assureurs au travail",u:"assurages",tiers:[30,120,300],fv:(X,L)=>L.filter(k=>k.ass).length},
 {k:"perm",ico:"🪢",t:"Classe d’assureurs",u:"assureurs confirmés",auto:X=>X.st.length,v:X=>X.st.filter(p=>permit(X.c.id,p.id).validated).length},
 {k:"secu",ico:"🛡️",t:"Séances sans faute de sécurité",u:"séances",tiers:[1,3,6],v:X=>X.ss.filter(s=>s.closed&&s.climbs.length>=5&&!(s.remarks||[]).length).length},
 {k:"tous",ico:"👥",t:"Tous sur le mur",u:"élèves",auto:X=>X.st.length,v:X=>{const a=new Set(X.K.map(k=>k.st));return X.st.filter(p=>a.has(p.id)).length}},
 {k:"tt",ico:"🎉",t:"Chacun son top",u:"élèves",auto:X=>X.st.length,v:X=>{const a=new Set(X.K.filter(k=>k.top).map(k=>k.st));return X.st.filter(p=>a.has(p.id)).length}},
 {k:"prog",ico:"📈",t:"Tous en progrès",u:"élèves",auto:X=>X.st.length,v:X=>X.st.filter(p=>progression(X.ss,p.id)>=1).length},
 {k:"defi",ico:"🎯",t:"Défis du jour réussis",u:"défis",tiers:[30,100,250],v:X=>oSum(X.st,p=>xpData(X.c.id,p.id,X.ss.length-1).defisDone)},
 {k:"exo",ico:"🏅",t:"Exercices réussis",u:"exercices",tiers:[10,40,120],v:X=>oSum(X.ss,s=>(s.exos||[]).filter(e=>e.res==="ok").length)}
];
const oTiers=(X,d)=>{if(d.auto){const n=d.auto(X);return n>0?[...new Set([Math.ceil(n/3),Math.ceil(n*2/3),n])]:[]}const o=(X.c.cobj||{})[d.k];return Array.isArray(o)&&o.length===3&&o.every(x=>x>0)?o:d.tiers};
const oQty=(v,u)=>{const n=u==="m"?Math.ceil(v*10-1e-6)/10:Math.ceil(v);return fmtN(n,1)+" "+(n===1?u.replace(/s(?= |$)/g,""):u)};
let OD_C=null;
function eDefis(){if(OD_C)return OD_C;const X=oCtx(),B=X.c.cbad||{};
  const A=ED.map(d=>{const v=d.fv?d.fv(X,X.K):d.v(X),T=oTiers(X,d),i=T.findIndex(n=>v<n);return {id:d.k,ico:d.ico,t:d.t,u:d.u,v,T,lv:T.filter((n,j)=>B[d.k+"|"+(j+1)]).length,next:i<0?null:T[i],ni:i,one:d.one,lab:d.lab&&T===d.tiers?d.lab:null}});
  (X.c.cdef||[]).forEach(x=>{const d=ED.find(y=>y.k===x.k&&y.fv);if(!d)return;const v=d.fv(X,X.K.filter(k=>k.ts>=x.ts));A.push({id:"x"+x.id,ico:"⭐",t:x.t,u:d.u,v,T:[x.n],lv:B["x"+x.id+"|1"]?1:0,next:v<x.n?x.n:null,ni:0,own:x.id})});
  return OD_C=A}
const EPOP=[];
function eCheck(){OD_C=null;const c=cls();if(!c||UI.view==="editor"||UI.view==="home"||!curSess())return;const first=!c.cbad,B=c.cbad||{},N=[];let ch=first;
  eDefis().forEach(d=>d.T.forEach((n,i)=>{const k=d.id+"|"+(i+1);if(B[k]){if(d.v<B[k].n-1e-6){delete B[k];ch=true}}else if(d.v>=n-1e-6){B[k]={n,ts:Date.now(),sid:UI.sessionId};ch=true;N.push({d,i,n})}}));
  Object.keys(B).forEach(k=>{if(k[0]==="x"&&!(c.cdef||[]).some(x=>k==="x"+x.id+"|1")){delete B[k];ch=true}});
  if(!ch)return;OD_C=null;c.cbad=B;markClass(c.id);if(first)return;
  /* plusieurs paliers d’un même défi franchis d’un coup : on annonce le plus haut */
  N.filter(x=>!N.some(y=>y.d===x.d&&y.i>x.i)).forEach(x=>EPOP.push({...x,cid:c.id}));if(N.length)setTimeout(ePop,2600)}
function ePop(){const b=SR.querySelector(".esc-body");if(!EPOP.length||b.querySelector(".cpop"))return;if(HOST.hidden){EPOP.length=0;return}if($("#bravo")&&!$("#bravo").hidden){setTimeout(ePop,500);return}const x=EPOP.shift();
  if(x.cid!==UI.classId||!(cls().cbad||{})[x.d.id+"|"+(x.i+1)]){ePop();return}
  const last=x.d.T.length===1?3:x.d.T.length===2?x.i+2:x.i+1,o=document.createElement("div");o.className="cpop";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Défi de classe réussi");
  o.innerHTML=`<div class="cpop-b"><div class="cpop-k">Défi de classe réussi !</div><div class="cpop-i">${x.d.ico}<sup>${OT[last]}</sup></div><h2>${esc(x.d.t)}</h2><p>${esc(cls().name)} gagne un <b>badge collectif${x.d.T.length>1?" "+OTN[last]:""}</b></p><div class="cpop-n">${oQty(x.n,x.d.u)}</div>${x.d.lab?`<p>La classe a gravi l’équivalent de <b>${esc(x.d.lab[x.i])}</b> !</p>`:""}<p class="small muted">${x.d.one?"En une seule séance ! ":""}Bravo à toute la classe !</p><button class="btn primary">🎉 Bravo !</button></div>`;
  const close=()=>{o.remove();setTimeout(ePop,250)};o.querySelector("button").onclick=close;o.addEventListener("click",e=>{if(e.target===o)close()});o.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}});
  b.appendChild(o);o.querySelector("button").focus();if(window.EPS_CONFETTI)EPS_CONFETTI();window.EPS_SND&&EPS_SND("badge")}

/* ---------- objectifs de l’élève ---------- */
const EO=[
 {k:"m",ico:"🗻",t:"Hauteur totale",u:"m",tiers:[50,150,400],v:(X,L)=>oSum(L,k=>climbM(k,X.rt))},
 {k:"ms",ico:"🚀",t:"Hauteur en une séance",u:"m",tiers:[20,40,70],v:(X,L,p)=>oMaxSess(X,M=>oSum(M.filter(k=>k.st===p),k=>climbM(k,X.rt)))},
 {k:"v",ico:"🧗",t:"Voies grimpées",u:"voies",tiers:[10,30,70],v:(X,L)=>L.length},
 {k:"vs",ico:"⚡",t:"Voies en une séance",u:"voies",tiers:[4,6,9],v:(X,L,p)=>oMaxSess(X,M=>M.filter(k=>k.st===p).length)},
 {k:"t",ico:"🔔",t:"Voies différentes réussies",u:"voies",tiers:[5,12,25],v:(X,L)=>new Set(L.filter(k=>k.top).map(k=>k.route)).size},
 {k:"c",ico:"🛤️",t:"Couloirs réussis",u:"couloirs",tiers:[3,6,9],v:(X,L)=>new Set(L.filter(k=>k.top&&X.rt[k.route]).map(k=>X.rt[k.route]._w+"|"+X.rt[k.route].lane)).size},
 {k:"col",ico:"🎨",t:"Couleurs de prises réussies",u:"couleurs",tiers:[3,5,7],v:(X,L)=>new Set(L.filter(k=>k.top&&X.rt[k.route]).map(k=>X.rt[k.route].color)).size},
 {k:"g",ico:"💎",t:"Niveau atteint",gr:["4B","5B","6A"],v:(X,L)=>Math.max(-1,...L.filter(k=>k.top&&X.rt[k.route]).map(k=>gIdx(X.rt[k.route].grade)))},
 {k:"r",ico:"🔁",t:"Voies réussies après un échec",u:"voies",tiers:[1,3,8],v:(X,L)=>{const f=new Set(),o=new Set();L.slice().sort((a,b)=>a.ts-b.ts).forEach(k=>{if(!k.top)f.add(k.route);else if(f.has(k.route))o.add(k.route)});return o.size}},
 {k:"l",ico:"🦁",t:"Voies réussies en tête",u:"voies",tiers:[1,4,10],v:(X,L)=>new Set(L.filter(k=>k.top&&k.mode==="tete").map(k=>k.route)).size},
 {k:"a",ico:"🤝",t:"Assurages",u:"assurages",tiers:[5,15,40],v:(X,L,p)=>X.K.filter(k=>k.ass===p&&k.st!==p).length},
 {k:"ad",ico:"🫂",t:"Camarades différents assurés",u:"camarades",tiers:[2,5,10],v:(X,L,p)=>new Set(X.K.filter(k=>k.ass===p&&k.st!==p).map(k=>k.st)).size},
 {k:"d",ico:"🎯",t:"Défis du jour",u:"défis",tiers:[4,12,25],v:(X,L,p)=>xpData(X.c.id,p,X.ss.length-1).defisDone},
 {k:"e",ico:"🏅",t:"Exercices réussis",u:"exercices",tiers:[3,8,16],v:(X,L,p)=>new Set(X.ss.flatMap(s=>(s.exos||[]).filter(e=>e.st===p&&e.res==="ok").map(e=>e.ex))).size},
 {k:"s",ico:"📅",t:"Assiduité",u:"séances",tiers:[3,6,10],v:(X,L,p)=>X.ss.filter(s=>s.climbs.some(k=>k.st===p||k.ass===p)).length}
];
function eObj(p,X){X=X||oCtx();const L=X.K.filter(k=>k.st===p);return EO.map(o=>{const v=o.v(X,L,p),T=o.gr?o.gr.map(gIdx):o.tiers,i=T.findIndex(n=>v<n-1e-6);return {...o,val:v,T,level:i<0?T.length:i,next:i<0?null:T[i]}})}
const eLevels=p=>Object.fromEntries(eObj(p).map(o=>[o.k,o.level]));
/* paliers gagnés depuis « before » (annoncés avec les autres réussites) */
function eGains(p,before,nm){return eObj(p).filter(o=>o.level>(before[o.k]||0)).map(o=>({emo:o.ico+OT[o.level],t:`${nm} : palier ${OTN[o.level]} !`,d:o.t+" : "+(o.gr?"top en "+o.gr[o.level-1]+" ou plus":oQty(o.T[o.level-1],o.u))}))}

/* ---------- affichage ---------- */
const eBar=(v,n)=>`<span class="obar"><i style="width:${Math.max(0,Math.min(100,Math.round(100*v/n)))}%"></i></span>`;
let EOBJ=null;const eOn=()=>{if(EOBJ==null)try{EOBJ=EPSStore.getItem("esc.obj")==="1"}catch(e){EOBJ=false}return EOBJ};
function eLine(){const D=eDefis(),A=D.filter(d=>d.next!=null).sort((a,b)=>b.v/b.next-a.v/a.next),d=A.find(x=>x.own)||A[0],G=D.filter(x=>x.lv);
  return `<div class="cline"><b>🏆 Cycle</b>${d?`<span class="cl-t">${d.ico} ${esc(d.t)}</span>${eBar(d.v,d.next)}<span class="cl-n">encore <b>${oQty(d.next-d.v,d.u)}</b></span>`:`<span class="cl-t">Tous les défis sont réussis !</span>`}<span class="cl-b" title="Badges de classe">🎖 ${G.reduce((a,x)=>a+x.lv,0)}</span><button class="btn sm" data-act="objTog" aria-pressed="${eOn()}">📊 Objectifs</button></div>`}
function ePanel(){const s=stById(UI.st),D=eDefis(),by=(a,b)=>b.v/b.next-a.v/a.next;
  const row=(ico,t,v,n,q,sub,cl)=>`<li class="${cl||""}"><div><b>${ico} ${esc(t)}</b><span>${q}</span></div>${eBar(v,n)}<small>${sub}</small></li>`;
  const todo=D.filter(d=>d.next!=null).sort(by),fin=D.filter(d=>d.next==null&&d.T.length),med=d=>d.T.length===3?OT[d.ni+1]:"";
  let me="";if(s){const O=eObj(s.id),a=O.filter(o=>o.next!=null).map(o=>({...o,p:o.gr?Math.max(0,o.val+1)/(o.next+1):o.val/o.next})).sort((x,y)=>y.p-x.p),f=O.filter(o=>o.next==null),n=O.reduce((z,o)=>z+o.level,0);
    const L=xpData(UI.classId,s.id,curIdx()),lv=L.level;
    const B=badgeData(cls(),s.id).filter(b=>!b.ok);
    me=`<p class="small"><b>${n}/${EO.length*3}</b> paliers gagnés</p><ul>${lv.next!=null?row(lv.emo,`Niveau ${lv.nextName} ${lv.nextEmo}`,L.xp-lv.min,lv.next-lv.min,`encore <strong>${lv.next-L.xp} XP</strong>`,`${L.xp} / ${lv.next} XP`,"own"):""}${a.map(o=>o.gr?row(o.ico,o.t+" "+OT[o.level+1],o.val+1,o.next+1,`vise un <strong>top en ${o.gr[o.level]}</strong>`,`meilleur top : ${idxLabel(o.val)}`):row(o.ico,o.t+" "+OT[o.level+1],o.val,o.next,`encore <strong>${oQty(o.next-o.val,o.u)}</strong>`,`${fmtN(o.val,1)} / ${fmtN(o.next)} ${o.u}`)).join("")}${f.map(o=>`<li class="fin"><b>${o.ico} ${esc(o.t)}</b> <span>✔ or</span></li>`).join("")}</ul>${B.length?`<h4>🎖 Badges à gagner</h4><ul>${B.map(b=>`<li class="bdo">${b.icon}<div><b>${esc(b.n)}</b><small>${esc(b.d)}</small></div></li>`).join("")}</ul>`:""}`}
  return `<aside class="objp"><div class="objh"><b>📊 Objectifs</b><button class="btn sm" data-act="edCfg" title="Régler les défis (code enseignant)">⚙️</button><button class="x" data-act="objTog" aria-label="Fermer le panneau">✕</button></div>
   <h4>${s?"🧍 "+esc(stName(s)):"🧍 Élève"}</h4>${s?me:`<p class="small muted">Choisis un élève pour voir ce qu’il lui manque.</p>`}
   <h4 class="cmp-h">👥 La classe <button class="btn sm cmpb" data-act="cmpCls" title="Comparer les objectifs avec les autres classes">🏫 Comparer les classes</button></h4><ul>${todo.map(d=>row(d.ico,d.t+" "+med(d),d.v,d.next,`encore <strong>${oQty(d.next-d.v,d.u)}</strong>`,`${fmtN(d.v,1)} / ${fmtN(d.next)} ${esc(d.u)}${d.lab?" · "+esc(d.lab[d.ni]):""}`,d.own?"own":"")).join("")}${fin.map(d=>`<li class="fin"><b>${d.ico} ${esc(d.t)}</b> <span>✔ réussi</span></li>`).join("")}</ul></aside>`}
function openED(){const X=oCtx(),c=X.c,F=ED.filter(d=>d.fv);openModal(`<div class="sheet-h"><h2>🎯 Défis de la classe</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <h3 class="sub">Ajouter un défi</h3><div class="formgrid"><label class="f">Nom du défi<input type="text" id="cdT" maxlength="40" placeholder="ex. 100 voies avant Noël"></label><label class="f">On compte<select id="cdK">${F.map(d=>`<option value="${d.k}">${d.ico} ${d.u==="m"?"mètres grimpés":d.u}</option>`).join("")}</select></label><label class="f">Objectif<input type="number" id="cdN" min="1" step="1" placeholder="ex. 100"></label></div><div class="actions"><button class="btn primary" data-act="cdAdd">＋ Ajouter</button></div>
  ${(c.cdef||[]).map(x=>{const d=ED.find(y=>y.k===x.k);return `<div class="crow"><span class="rn"><b>⭐ ${esc(x.t)}</b> ${d?oQty(x.n,d.u):""}</span><button class="btn sm ghost danger" data-act="cdDel" data-id="${x.id}">Supprimer</button></div>`}).join("")}
  <h3 class="sub">Objectifs des défis permanents (bronze, argent, or)</h3><div class="cdg">${ED.filter(d=>!d.auto).map(d=>`<label>${d.ico} ${d.t} (${d.u})</label>${oTiers(X,d).map((n,i)=>`<input type="number" min="1" data-cd="${d.k}" data-i="${i}" value="${n}" aria-label="${d.t} ${OTN[i+1]}">`).join("")}`).join("")}</div>
  <p class="small muted">Les autres défis s’adaptent au nombre d’élèves et au topo du mur. Un badge déjà gagné reste acquis si tu changes les objectifs.</p>
  <div class="actions"><button class="btn ghost" data-act="cdReset">Objectifs d’origine</button><button class="btn primary" data-act="cdSave">Enregistrer les objectifs</button></div>`,true)}
/* v145 : objectifs de chaque classe, pour le comparatif entre classes (fenêtre commune EPS_CMPOPEN) */
window.EPS_CMP_ESC=function(){const keep=UI.classId,out=[];
  try{Object.values(S.classes).forEach(c=>{if(!c||!c.atpId)return;const ss=sessList(c.id);if(!ss.length)return;UI.classId=c.id;OD_C=null;XP_C.clear();SP_C.clear();
    const D=eDefis().filter(d=>!d.own);out.push({id:c.atpId,n:ss.length,rows:Object.fromEntries(D.map(d=>[d.id,{v:d.v,T:d.T,lv:d.T.filter(n=>d.v>=n-1e-6).length}]))})})}
  finally{UI.classId=keep;OD_C=null;XP_C.clear();SP_C.clear()}
  return {act:"Escalade",unit:"séance",defs:ED.map(d=>({k:d.k,ico:d.ico,t:d.t,u:d.u})),classes:out}};
Object.assign(ACT,{
 cmpCls(){if(window.EPS_CMPOPEN)EPS_CMPOPEN("esc",cls()&&cls().atpId)},
 objTog(){EOBJ=!eOn();try{EPSStore.setItem("esc.obj",EOBJ?"1":"0")}catch(e){}render()},
 edCfg(){requireTeacher(openED)},
 cdAdd(){const t=($("#cdT").value||"").trim(),k=$("#cdK").value,n=Math.round(parseFloat($("#cdN").value));if(!t||!(n>0)){toast("Donne un nom et un objectif au défi");return}const c=cls();(c.cdef=c.cdef||[]).push({id:uid(),t,k,n,ts:Date.now()});markClass(c.id);render();openED();toast("⭐ Défi ajouté")},
 cdDel(t){const c=cls();if(!confirm("Supprimer ce défi et son badge de classe ?"))return;c.cdef=(c.cdef||[]).filter(x=>x.id!==t.dataset.id);markClass(c.id);render();openED()},
 cdReset(){const c=cls();delete c.cobj;markClass(c.id);render();openED()},
 cdSave(){const o={};SR.querySelectorAll("[data-cd]").forEach(e=>{(o[e.dataset.cd]=o[e.dataset.cd]||[])[+e.dataset.i]=Math.round(+e.value)});
   if(!Object.values(o).every(a=>a.every((n,i)=>n>0&&(!i||n>a[i-1])))){toast("Les trois objectifs doivent être croissants");return}
   const c=cls();c.cobj={};ED.forEach(d=>{if(o[d.k]&&d.tiers.join()!==o[d.k].join())c.cobj[d.k]=o[d.k]});markClass(c.id);closeModal();render();toast("✓ Objectifs enregistrés")}
});
