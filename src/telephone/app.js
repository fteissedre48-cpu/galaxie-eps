/* ==================== Page du téléphone ====================
   Le QR code de l’élève ouvre cette page avec ses données après le # (jamais envoyées à l’hébergeur).
   La séance est gardée sur ce téléphone (localStorage) : rien n’est perdu si l’écran se verrouille.
   « Terminer » fabrique un QR code en chiffres, lu à la douchette par le logiciel. */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=(n,d=1)=>(Math.round(n*10**d)/10**d).toLocaleString("fr-FR");
const lab=i=>(i>=100?"B":"A")+((i%100)+1);
let O=null,ST=null,KEY="",FORM=null,TIMER=null,MORE=false;
const MAXQ=99;

function load(){
  const h=location.hash.slice(1);O=null;ST=null;
  if(!h){render();return}
  try{O=QP.unpack(h)}catch(e){O={err:e.message};render();return}
  KEY="gxmus|"+O.sid+"|"+O.pid+"|"+O.plan;
  try{ST=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){ST=null}
  if(!ST||!Array.isArray(ST.L))ST={tok:1000+Math.floor(Math.random()*9000),mode:null,L:[],q:0,fin:false,ts:Date.now()};
  if(!O.items.length&&!ST.mode)ST.mode="auto";
  cleanup();save();render();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}}
/* on ne garde que les séances des 30 derniers jours sur ce téléphone */
function cleanup(){try{const lim=Date.now()-30*864e5;for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(!k||!k.startsWith("gxmus|")||k===KEY)continue;const v=JSON.parse(localStorage.getItem(k)||"{}");if(!(v.ts>lim))localStorage.removeItem(k)}}catch(e){}}

const machOf=i=>O.mach.find(m=>m.i===i);
const info=i=>{const x=machOf(i);if(!x)return null;const c=CAT[x.k];return {...c,...x,name:x.name||c.n,grp:GROUPS[c.g]||GROUPS.cardio}};
const goal=()=>GOALS[O.goal]||GOALS.forme;
const isProg=slot=>ST.mode==="prop"&&O.items.some(x=>x.slot===slot);
const doneSlots=()=>new Set(ST.L.filter(e=>e.t!==4).map(e=>e.slot));
function entryTxt(e){const m=info(e.slot),V=m&&VARS[m.k],vn=V&&e.v?V[e.v-1][0]:"";
  const t=e.t===4?`🏋️ Test max : ${fmt(e.kg)} kg × ${e.reps}`:e.t===3?`${e.n} coups de bras`:e.t===2?`${e.n} min`:`${e.sets} × ${e.reps}${e.kg?` à ${fmt(e.kg)} kg`:""}`;
  return {title:`${lab(e.slot)} · ${m?m.name:"?"}${vn?" · "+vn:""}`,t}}
const feelE=f=>f==="facile"?"😊":f==="dur"?"😣":"🙂";
const tgtTxt=x=>x.cardio?`${x.min} min`:`${x.sets} × ${x.reps}${x.kg?` · ${fmt(x.kg)} kg`:""}`;

/* ---------- écrans ---------- */
function head(){const g=O.goal&&GOALS[O.goal];
  const chip=ST.mode==="prop"?`${g?g.emo:"✨"} Séance proposée`:ST.mode==="auto"?"🧭 Autonome":"";
  return `<header class="top"><div class="in"><div><h1>${esc(O.name)}</h1><small>${esc(O.cls)} · séance ${O.n} de musculation</small></div>${chip?`<span class="chip">${chip}</span>`:""}</div></header>`}
function render(){
  const a=$("#app");
  if(!O){a.innerHTML=`<div class="wrap empty"><div class="big">📱</div><h2>Ma séance de musculation</h2><p class="muted">Flashe ton QR code personnel avec l’appareil photo du téléphone pour ouvrir ta séance du jour.</p></div>`;return}
  if(O.err){a.innerHTML=`<div class="wrap empty"><div class="big">⚠️</div><h2>QR code non reconnu</h2><p class="muted">${esc(O.err)}. Reflashe ton code ou demande-le à ton enseignant.</p></div>`;return}
  if(ST.fin){a.innerHTML=head()+finView();return}
  if(!ST.mode){a.innerHTML=head()+chooseView();return}
  a.innerHTML=head()+seanceView();
}
function chooseView(){const g=goal(),n=O.items.length;
  return `<div class="wrap"><h2>Comment veux-tu travailler aujourd’hui ?</h2>
  <div class="choice">
   <button data-a="mode" data-v="prop"><span class="e">${g.emo}</span><b>Séance proposée</b><span>${esc(g.l)} · ${n} atelier${n>1?"s":""}. Le téléphone t’indique pour chaque machine les séries, les répétitions et la charge.</span></button>
   <button data-a="mode" data-v="auto"><span class="e">🧭</span><b>Je suis autonome</b><span>Je choisis mes machines moi-même et je note ce que je fais au fur et à mesure.</span></button>
  </div>
  <p class="small muted" style="margin-top:16px">Tu pourras changer d’avis tant que tu n’as rien noté.</p></div>`}
function machBtn(m,opt){opt=opt||{};const done=opt.done,cnt=ST.L.filter(e=>e.slot===m.i&&e.t!==4).length;
  return `<button class="mach ${done?"done":""}" style="--g:${m.grp.c}" data-a="open" data-i="${m.i}"><span class="ic">${icon(m.ic,32)}</span><span>${opt.num?`<span class="n">${done?"✓":opt.num}</span>`:""}<span class="lab">${lab(m.i)}</span><b style="display:inline">${esc(m.name)}</b><span class="sub">${esc((m.mus||[]).slice(0,3).join(" · "))}</span></span><span class="tgt">${opt.tgt?esc(opt.tgt):cnt?`✓ ${cnt}`:""}</span></button>`}
function seanceView(){const ds=doneSlots();let h=`<div class="wrap">`;
  if(ST.mode==="prop"){const g=goal(),n=O.items.length,k=O.items.filter(x=>ds.has(x.slot)).length;
    h+=`<div class="card"><b>${g.emo} ${esc(g.l)}</b> <span class="muted small">· ${k}/${n} faits · récupération ${restTxt(g.rest)} entre les séries</span><p class="small muted" style="margin:6px 0 0">${esc(g.d)}</p></div>
     <h2>Mes ateliers, dans l’ordre</h2><div class="list">${O.items.map((x,j)=>{const m=info(x.slot);return m?machBtn(m,{num:j+1,done:ds.has(x.slot),tgt:tgtTxt(x)}):""}).join("")}</div>
     <details id="more" style="margin-top:14px" ${MORE?"open":""}><summary class="muted">Autres machines de la salle</summary>${allMach(new Set(O.items.map(x=>x.slot)))}</details>`}
  else h+=`<h2>Touche une machine pour noter ce que tu fais</h2>${allMach()}`;
  if(ST.L.length)h+=`<h2>Noté aujourd’hui</h2><div class="logs">${ST.L.map((e,j)=>{const x=entryTxt(e);return `<div class="log"><span>${e.t===4?"🏋️":feelE(e.feel)}</span><span class="t"><b>${esc(x.title)}</b><span class="small muted">${esc(x.t)}</span></span><button class="x" data-a="del" data-j="${j}" aria-label="Supprimer">✕</button></div>`}).join("")}</div>`;
  if(!ST.L.length)h+=`<p class="small muted" style="margin-top:14px"><button class="btn ghost" data-a="remode">↩ Changer de choix (proposée / autonome)</button></p>`;
  h+=`</div><div class="bar"><div class="in"><span class="cnt"><b>${ST.L.length}</b> exercice${ST.L.length>1?"s":""} noté${ST.L.length>1?"s":""}</span><button class="btn pri" data-a="finish" ${ST.L.length?"":"disabled"}>🏁 Terminer la séance</button></div></div>`;
  return h}
function allMach(skip){const L=O.mach.filter(m=>!skip||!skip.has(m.i)).map(m=>info(m.i)).filter(Boolean).sort((a,b)=>a.i-b.i);
  const by={};L.forEach(m=>{(by[m.g]=by[m.g]||[]).push(m)});
  return Object.keys(GROUPS).filter(g=>by[g]).map(g=>`<div class="grp">${esc(GROUPS[g].l)}</div><div class="list">${by[g].map(m=>machBtn(m)).join("")}</div>`).join("")||`<p class="muted small">Aucune autre machine.</p>`}
const restTxt=s=>s>=60?Math.floor(s/60)+" min"+(s%60?" "+s%60:""):s+" s";
function packed(){return QP.packR({sid:O.sid,pid:O.pid,plan:O.plan,tok:ST.tok,L:ST.L})}
function finView(){let s="",code="";try{code=packed();s=QRX.svg(code,"M")}catch(e){s=`<p class="warn">${esc(e.message)}</p>`}
  const n=ST.L.length;
  return `<div class="wrap center"><h2>🏁 Séance terminée : ${n} exercice${n>1?"s":""}</h2>
   <p>Montre ce code à ton enseignant pour qu’il le bipe.</p>
   <div class="qr">${s}</div><p class="digits">${code.replace(/(\d{4})/g,"$1 ")}</p>
   <p class="small muted">Monte la luminosité de l’écran si le code ne passe pas. Sans douchette, l’enseignant peut taper les chiffres.</p>
   <div style="display:grid;gap:8px;margin-top:14px"><button class="btn" data-a="resume">↩ J’ai oublié un exercice : reprendre ma séance</button></div>
   <div class="logs" style="margin-top:16px;text-align:left">${ST.L.map(e=>{const x=entryTxt(e);return `<div class="log"><span>${e.t===4?"🏋️":feelE(e.feel)}</span><span class="t"><b>${esc(x.title)}</b><span class="small muted">${esc(x.t)}</span></span></div>`}).join("")}</div></div>`}

/* ---------- fiche d’un atelier ---------- */
function lastOn(slot,v){for(let j=ST.L.length-1;j>=0;j--){const e=ST.L[j];if(e.slot===slot&&e.t===1&&(!v||e.v===v))return e}return null}
function openForm(i){const m=info(i);if(!m)return;const it=ST.mode==="prop"?O.items.find(x=>x.slot===i):null,g=goal(),V=VARS[m.k];
  const l=lastOn(i);
  FORM={i,m,V,it,v:l&&V?l.v:0,kind:m.cardio?(m.k==="rameur"?"min":"min"):"set",feel:"",
    sets:it&&!it.cardio?it.sets:l?l.sets:g.sets,reps:it&&!it.cardio?it.reps:l?l.reps:g.r[0],
    kg:it&&!it.cardio?it.kg:l?l.kg:m.kg||0,min:it&&it.cardio?it.min:g.cardio||10,str:100,mkg:"",mr:1};
  drawForm()}
function maxTxt(){const F=FORM,mx=(F.m.max||[]).find(x=>x[0]===(F.V?F.v:0));return mx&&mx[1]?`Ta charge maximale : ${fmt(mx[1])} kg`:""}
function stepper(id,val,lbl,sub){return `<div class="field"><label for="f_${id}">${lbl}${sub?`<small>${sub}</small>`:""}</label><div class="step"><button data-a="dec" data-f="${id}" aria-label="moins">−</button><input id="f_${id}" inputmode="decimal" value="${esc(val===""?"":String(val).replace(".",","))}" data-f="${id}"><button data-a="inc" data-f="${id}" aria-label="plus">+</button></div></div>`}
function drawForm(){const F=FORM,m=F.m,inc=m.inc||2.5;let b="";
  const vOk=!F.V||F.v>0;
  if(F.V)b+=`<p class="small muted" style="margin:10px 0 0">Quel exercice ?</p><div class="vars">${F.V.map((x,j)=>`<button class="${F.v===j+1?"on":""}" data-a="var" data-v="${j+1}">${esc(x[0])}</button>`).join("")}</div>`;
  if(m.cardio){
    if(m.k==="rameur")b+=`<div class="seg"><button class="${F.kind==="min"?"on":""}" data-a="kind" data-v="min">⏱ Minutes</button><button class="${F.kind==="str"?"on":""}" data-a="kind" data-v="str">🚣 Coups de bras</button></div>`;
    b+=F.kind==="str"?stepper("str",F.str,"Coups de bras"):stepper("min",F.min,"Durée (minutes)");
  }else if(F.kind==="max"){
    b+=`<div class="tip">🏋️ <b>Test de charge maximale</b> : seulement avec l’accord de l’enseignant, après échauffement, avec un camarade qui pare.</div>`+stepper("mkg",F.mkg,"Charge soulevée (kg)")+`<div class="field"><label>Répétitions réussies</label><div class="seg" style="margin:0">${[1,2,3].map(r=>`<button class="${F.mr===r?"on":""}" data-a="mr" data-v="${r}">${r}</button>`).join("")}</div></div>`;
  }else{
    b+=stepper("sets",F.sets,"Séries")+stepper("reps",F.reps,"Répétitions","par série")+stepper("kg",F.kg,"Charge (kg)",`${m.kg||(CAT[m.k]||{}).kg?"":"0 = poids du corps · "}crans de ${fmt(inc)} kg`);
    const mt=maxTxt();if(mt)b+=`<div class="tip">${mt}</div>`;
  }
  if(F.kind!=="max")b+=`<div class="feel">${[["facile","😊","Facile"],["moyen","🙂","Correct"],["dur","😣","Difficile"]].map(([k,e,t])=>`<button class="${F.feel===k?"on":""}" data-a="feel" data-v="${k}"><span>${e}</span>${t}</button>`).join("")}</div>`;
  const g=goal();
  const tm=!m.cardio&&F.kind!=="max"?`<div class="timer" id="tmr"><button class="btn" data-a="timer">⏱ Récupération ${restTxt(F.it&&F.it.rest||g.rest)}</button><span class="clock" id="clk"></span></div>`:"";
  const can=vOk&&(F.kind==="max"?num(F.mkg)>0:!!F.feel);
  const old=$("#modal .sheet"),sc=old?old.scrollTop:0;
  $("#modal").innerHTML=`<div class="ov" data-a="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="fh">
   <div class="sh"><span style="color:${m.grp.c}">${icon(m.ic,40)}</span><h3 id="fh"><span class="lab">${lab(m.i)}</span> ${esc(m.name)}<br><span class="small muted" style="font-weight:400">${esc((F.V&&F.v?F.V[F.v-1][1]:(m.mus||[]).join(" · ")))}</span></h3><button class="x" data-a="close" aria-label="Fermer">✕</button></div>
   ${F.it?`<div class="tip">🎯 Objectif : <b>${esc(tgtTxt(F.it))}</b></div>`:""}
   ${b}${tm}
   ${!vOk?`<p class="small warn">Choisis d’abord l’exercice.</p>`:F.kind!=="max"&&!F.feel?`<p class="small muted">Comment c’était ? Choisis Facile, Correct ou Difficile.</p>`:""}
   <div class="savebar"><button class="btn ok block" data-a="save" ${can?"":"disabled"}>✔ Enregistrer</button></div>
   ${!m.cardio?`<p class="center" style="margin:10px 0 0"><button class="btn ghost small" data-a="kind" data-v="${F.kind==="max"?"set":"max"}">${F.kind==="max"?"↩ Revenir aux séries":"🏋️ Noter un test de charge maximale"}</button></p>`:""}
  </div></div>`;
  const nw=$("#modal .sheet");if(nw&&sc)nw.scrollTop=sc;document.documentElement.classList.add("lock");
  tickTimer()}
const num=v=>{const x=parseFloat(String(v).replace(",","."));return Number.isFinite(x)?x:NaN};
const LIM={sets:[1,20,1],reps:[1,200,1],kg:[0,600,0],min:[1,99,1],str:[1,999,10],mkg:[0,600,0]};
function readInputs(){if(!FORM)return;document.querySelectorAll("#modal input[data-f]").forEach(x=>{const f=x.dataset.f,v=num(x.value);FORM[f]=x.value.trim()===""?"":Number.isFinite(v)?v:FORM[f]})}
function bump(f,dir){readInputs();const [lo,hi,st0]=LIM[f];const st=f==="kg"||f==="mkg"?(FORM.m.inc||2.5):st0;let v=num(FORM[f]);if(!Number.isFinite(v))v=f==="mkg"?(FORM.kg||0):lo;
  v=Math.round((v+dir*st)/st)*st;FORM[f]=Math.max(lo,Math.min(hi,Math.round(v*100)/100));drawForm()}
function saveForm(){readInputs();const F=FORM,m=F.m;if(ST.q>=MAXQ){alert("Tu as atteint le maximum d’exercices sur ce téléphone : termine la séance.");return}
  const clamp=(f)=>{const [lo,hi]=LIM[f];const v=num(F[f]);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))};
  const q4=v=>Math.round(v*4)/4;let e;
  if(m.cardio)e=F.kind==="str"?{t:3,slot:m.i,n:Math.round(clamp("str")),feel:F.feel}:{t:2,slot:m.i,n:Math.round(clamp("min")),feel:F.feel};
  else if(F.kind==="max"){const kg=q4(clamp("mkg"));if(!(kg>0))return;e={t:4,slot:m.i,v:F.V?F.v:0,kg,reps:F.mr}}
  else e={t:1,slot:m.i,v:F.V?F.v:0,sets:Math.round(clamp("sets")),reps:Math.round(clamp("reps")),kg:q4(clamp("kg")),feel:F.feel};
  if(e.t!==4)e.prog=isProg(m.i)?1:0;
  ST.q++;e.q=ST.q;ST.L.push(e);ST.ts=Date.now();save();closeForm();render();try{navigator.vibrate&&navigator.vibrate(40)}catch(_){}
}
function closeForm(){FORM=null;stopTimer();$("#modal").innerHTML="";document.documentElement.classList.remove("lock")}
/* ---------- minuteur de récupération ---------- */
function stopTimer(){if(TIMER){clearInterval(TIMER.h);TIMER=null}}
function startTimer(sec){stopTimer();TIMER={end:Date.now()+sec*1000,h:setInterval(tickTimer,250)};tickTimer()}
function tickTimer(){const c=$("#clk"),w=$("#tmr");if(!TIMER){if(c)c.textContent="";return}const r=Math.max(0,Math.ceil((TIMER.end-Date.now())/1000));
  if(c)c.textContent=r?Math.floor(r/60)+":"+String(r%60).padStart(2,"0"):"C’est reparti !";if(w)w.classList.toggle("ring",!r);
  if(!r){clearInterval(TIMER.h);TIMER.h=null;try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(_){}}}

/* ---------- événements ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("[data-a]");if(!t)return;const a=t.dataset.a;
  if(a==="ovl"){if(e.target===t)closeForm();return}
  if(a==="mode"){ST.mode=t.dataset.v;save();render();scrollTo(0,0)}
  else if(a==="remode"){if(ST.L.length)return;ST.mode=O.items.length?null:"auto";save();render()}
  else if(a==="open")openForm(+t.dataset.i);
  else if(a==="close")closeForm();
  else if(a==="var"){readInputs();FORM.v=+t.dataset.v;const l=lastOn(FORM.i,FORM.v);if(l){FORM.sets=l.sets;FORM.reps=l.reps;FORM.kg=l.kg}drawForm()}
  else if(a==="kind"){readInputs();FORM.kind=t.dataset.v;drawForm()}
  else if(a==="mr"){readInputs();FORM.mr=+t.dataset.v;drawForm()}
  else if(a==="feel"){readInputs();FORM.feel=t.dataset.v;drawForm()}
  else if(a==="inc"||a==="dec")bump(t.dataset.f,a==="inc"?1:-1);
  else if(a==="timer"){const g=goal();startTimer(FORM.it&&FORM.it.rest||g.rest)}
  else if(a==="save")saveForm();
  else if(a==="del"){const j=+t.dataset.j,x=entryTxt(ST.L[j]);if(confirm("Supprimer « "+x.title+" : "+x.t+" » ?")){ST.L.splice(j,1);save();render()}}
  else if(a==="finish"){if(!ST.L.length)return;
    const miss=ST.mode==="prop"?O.items.filter(x=>!doneSlots().has(x.slot)).length:0;
    if(!confirm(miss?`Il te reste ${miss} atelier${miss>1?"s":""} de ta séance. Terminer quand même ?`:"Terminer la séance et afficher ton code ?"))return;
    ST.fin=true;save();render();scrollTo(0,0)}
  else if(a==="resume"){ST.fin=false;save();render()}
});
document.addEventListener("input",e=>{if(e.target.matches("#modal input[data-f]")){const f=e.target.dataset.f,v=num(e.target.value);if(Number.isFinite(v))FORM[f]=v}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&FORM)closeForm()});
document.addEventListener("toggle",e=>{if(e.target.id==="more")MORE=e.target.open},true);
addEventListener("hashchange",()=>{closeForm();load()});
load();
