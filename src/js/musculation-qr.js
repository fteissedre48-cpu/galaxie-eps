/* ---------- saisie par téléphone (en plus de la saisie sur le PC) ----------
   Un QR par élève et par séance ; le résultat revient par un second QR, lu à la douchette ou tapé.
   c.qr["élève|séance|téléphone"]=[numéros d’entrées déjà reçues] : évite de compter deux fois. S.room.qurl : adresse de la page. */
const qSid=()=>QP.hash(UI.sid,5),qPid=id=>QP.hash(id,6),qPlan=()=>QP.hash(S.room.slots.map((x,i)=>x?i+x.k:"").join(),3);
const qBase=()=>S.room.qurl||new URL("telephone/index.html",location.href.split("#")[0].split("?")[0]).href;
const qLocal=()=>!/^https:/i.test(qBase());
/* séance proposée au téléphone : calculée quand le QR est fabriqué et gardée dans c.qprop[élève] ;
   elle devient la séance guidée de l’élève s’il la choisit sur son téléphone. */
const qAuto=id=>{const md=(cls().mode||{})[id];return !!(md&&md.sid===UI.sid&&md.m==="auto")};
function qProp(id,make){const c=cls(),x=(c.qprop||{})[id];if(x&&x.sid===UI.sid&&x.plan===qPlan()&&Array.isArray(x.items))return x;if(!make||qAuto(id))return null;
  const goal=GOALS[c.goals[id]]?c.goals[id]:"forme";let items=[];try{items=propose(id,goal,0)}catch(e){}if(!items.length)return null;
  c.qprop=c.qprop||{};c.qprop[id]={sid:UI.sid,plan:qPlan(),goal,items};mark("c_"+UI.cid);return c.qprop[id]}
function qData(id){const c=cls(),p=P(id),pr=curProg(id)||(qAuto(id)?null:qProp(id,true)),mach=[];
  S.room.slots.forEach((x,i)=>{if(!x)return;const m=slotInfo(i);const V=VARS[m.k],max=m.cardio?[]:V?V.map((v,j)=>[j+1,(maxOf(id,m.k,v[0])||{}).kg]).filter(a=>a[1]>0):[[0,(maxOf(id,m.k)||{}).kg]].filter(a=>a[1]>0);
    let kg=m.kg;if(!m.cardio&&!V){const f=fromMax(id,m,pr?pr.goal:c.goals[id]),l=lastLog(id,i);kg=f?f.kg:l&&l.kg!=null?l.kg:m.kg}
    mach.push({i,k:m.k,kg:m.cardio?0:kg,inc:m.cardio||(m.inc||2.5)===2.5?0:m.inc,max,name:m.name!==(CAT[m.k]||{}).n?m.name:""})});
  return QP.pack({sid:qSid(),pid:qPid(id),plan:qPlan(),name:pName(p),cls:EPS.name(UI.cid),n:c.sessions.indexOf(cur())+1,goal:pr?pr.goal:"",n1:S.room.n1,n2:S.room.n2,mach,items:pr?pr.items:[]})}
const qLink=id=>qBase()+"#"+qData(id);
function qBlocked(id){if(window.EPS_ADON&&EPS_ADON(UI.cid,id,todayISO())==="A"){toast("⛔ "+pName(P(id))+" est coché absent (A) aujourd’hui.");return true}if(!filled()){toast("La salle est vide : place d’abord les machines");return true}return false}
function openQR(){const p=P(UI.st);if(!p||qBlocked(p.id))return;const pr=curProg(p.id),qp=pr||qAuto(p.id)?null:qProp(p.id,true);let s;try{s=QRX.svg(qLink(p.id),"L")}catch(e){toast("Le plan de la salle est trop grand pour un QR code");return}
  openModal(`<div class="sh"><h2>📱 ${esc(pName(p))}</h2><button class="x" data-act="close">✕</button></div>
   <div class="qrw"><div class="qrbox">${s}</div><div class="qrs"><div class="sumup">${pr?`${GOALS[pr.goal].emo} Séance préparée<br><small>${GOALS[pr.goal].l} · ${pr.items.length} ateliers conseillés</small>`:qp?`📱 Au choix sur le téléphone<br><small>séance proposée (${GOALS[qp.goal].emo} ${GOALS[qp.goal].l}, ${qp.items.length} ateliers) ou autonome</small>`:`🧭 Séance autonome<br><small>tous les ateliers, sans conseil</small>`}</div>
   <ol class="qrst"><li>Flashe ce code avec l’appareil photo.</li><li>${qp?"Choisis « séance proposée » ou « autonome », puis note":"Note"} tes séries, répétitions et charges à chaque atelier.</li><li>À la fin, touche « Terminer la séance » et montre ton code à l’enseignant.</li></ol>
   ${pr||qp?`<button class="btn" data-act="qrauto">🧭 ${qp?"Imposer l’autonomie":"Plutôt en autonomie"}</button>`:""}${pr?"":`<button class="btn primary" data-act="qrprop">✨ Préparer une séance</button>`}
   <button class="btn" data-act="qrtry">🖥 Essayer sur ce PC</button>
   ${qLocal()?`<p class="qwarn">⚠️ La page du téléphone n’est pas encore en ligne : ce code ne peut pas encore être flashé. <button class="linkbtn" data-act="qrcfg">Régler l’adresse</button></p>`:""}</div></div>`,true);const sh=$("#modal .sheet");if(sh)sh.classList.add("qrsheet")}
function openPhones(){openModal(`<div class="sh"><h2>📱 Saisie par téléphone</h2><button class="x" data-act="close">✕</button></div>
  <p class="small muted">En plus de la saisie sur ce PC, qui marche toujours. Pour le code d’un élève : choisis-le, puis « 📱 QR code ».</p>
  <div class="qmenu"><button class="btn primary" data-act="qrread">📥 Lire les résultats d’un élève</button><button class="btn" data-act="qrprint">🖨 Planche de tous les QR codes</button><button class="btn" data-act="qrcfg">⚙️ Adresse de la page du téléphone</button></div>`)}
let QIN=null;
function openRead(msg){QIN=null;openModal(`<div class="sh"><h2>📥 Lire les résultats</h2><button class="x" data-act="close">✕</button></div>
  <label class="f" for="qrIn">Bipe le QR code de l’élève, ou tape les chiffres affichés dessous. Les résultats normaux sont enregistrés tout de suite ; une valeur inhabituelle demande ta validation.</label><textarea id="qrIn" rows="3" inputmode="numeric" autocomplete="off" spellcheck="false" data-chg="qrin" placeholder="771…"></textarea>
  <div id="qrOut">${msg?`<p class="qok">${msg}</p>`:""}</div>`,true);const t=$("#qrIn");if(t)t.focus()}
/* vérifie un code lu ; renvoie ce qu’il contient, sans rien enregistrer */
function qCheck(txt){const r=QP.unpackR(txt),c=cls();
  if(r.sid!==qSid()){const i=c.sessions.findIndex(s=>QP.hash(s.id,5)===r.sid);throw new Error(i>=0?`Ce code est celui de la séance ${i+1} : ouvre cette séance pour l’enregistrer`:"Ce code vient d’une autre classe ou d’une autre séance")}
  const p=players().find(x=>qPid(x.id)===r.pid);if(!p)throw new Error("Élève introuvable dans cette classe");
  if(window.EPS_ADON&&EPS_ADON(UI.cid,p.id,todayISO())==="A")throw new Error(pName(p)+" est coché absent (A) aujourd’hui");
  const key=p.id+"|"+UI.sid+"|"+r.tok,seen=new Set((c.qr||{})[key]||[]),pr=curProg(p.id)||qProp(p.id);const L=[];let old=0,bad=0;
  r.L.forEach(e=>{if(seen.has(e.q)){old++;return}const m=slotInfo(e.slot),V=m&&VARS[m.k];
    if(!m||e.slot>139||(e.t===1||e.t===4?m.cardio:!m.cardio)||(e.t===3&&m.k!=="rameur")||((e.t===1||e.t===4)&&(V?!V[e.v-1]:e.v))||(e.t===1&&!(e.sets>=1&&e.sets<=20&&e.reps>=1&&e.reps<=200))||((e.t===2||e.t===3)&&!(e.n>=1))||(e.t===4&&!(e.kg>0&&e.reps>=1&&e.reps<=3))){bad++;return}
    const vn=V&&(e.t===1||e.t===4)?V[e.v-1][0]:null,mx=m.cardio?null:maxOf(p.id,m.k,vn);
    const odd=e.kg>300||(mx&&useMax(m)&&e.t===1&&e.kg>mx.kg*1.1)||(mx&&e.t===4&&est1(e.kg,e.reps)>mx.kg*1.5)||e.reps>60||(e.t===2&&e.n>60)||(e.t===3&&e.n>500);
    L.push({...e,m,vn,odd,prog:!!(e.prog&&pr&&pr.items.some(x=>x.slot===e.slot)),txt:e.t===4?`🏋️ Max : ${fmtN(est1(e.kg,e.reps),1)} kg (${fmtN(e.kg,1)} kg × ${e.reps})`:e.t===3?`${e.n} coups de bras`:e.t===2?`${e.n} min`:`${e.sets} × ${e.reps}${e.kg?` à ${fmtN(e.kg,1)} kg`:""}`})});
  return {p,key,L,old,bad,plan:r.plan!==qPlan(),num:r.L.length}}
function qShow(txt){const o=$("#qrOut");QIN=null;if(!o)return;const t=QP.clean(txt);if(!t){o.innerHTML="";return}
  let x;try{x=qCheck(txt)}catch(e){o.innerHTML=`<p class="qwarn">⚠️ ${esc(e.message)}</p>`;return}
  QIN=x;const n=x.L.length;if(n&&!x.plan&&!x.bad&&!x.L.some(e=>e.odd)){qSave();return}
  o.innerHTML=`<h3 class="qname">${esc(pName(x.p))}</h3>${x.plan?`<p class="qwarn">⚠️ Le plan de la salle a changé depuis que cet élève a flashé son code : vérifie bien les machines avant de valider.</p>`:""}
   ${n?`<div class="logs">${x.L.map(e=>`<div class="lrow ${e.odd?"odd":""}">${icon(e.m.ic,24)}<span class="ln"><b>${lab(e.slot)} · ${esc(e.m.name)}${e.vn?" · "+esc(e.vn):""}</b>${e.prog?`<span class="small muted">atelier conseillé</span>`:""}</span><span class="lv">${e.txt}${e.odd?" ⚠️":""}</span>${e.feel?`<span class="feel">${e.feel==="facile"?"😊":e.feel==="dur"?"😣":"🙂"}</span>`:""}</div>`).join("")}</div>`:`<p class="qwarn">Rien de nouveau : ${x.num?"ce code a déjà été enregistré.":"aucun exercice noté."}</p>`}
   ${x.L.some(e=>e.odd)?`<p class="small muted">⚠️ = valeur inhabituelle, à vérifier avec l’élève.</p>`:""}${x.old&&n?`<p class="small muted">${x.old} déjà enregistré${x.old>1?"s":""}, non recompté${x.old>1?"s":""}.</p>`:""}${x.bad?`<p class="qwarn">${x.bad} ligne${x.bad>1?"s":""} impossible${x.bad>1?"s":""} à enregistrer, ignorée${x.bad>1?"s":""}.</p>`:""}
   <div class="actions"><button class="btn ghost" data-act="qrno">✕ ${n?"Refuser":"Suivant"}</button>${n?`<button class="btn primary" data-act="qrok">✔ Valider ${n} ligne${n>1?"s":""}</button>`:""}</div>`}
function qSave(){const x=QIN;if(!x||!x.L.length)return;QIN=null;const c=cls(),id=x.p.id,pb=ptsOf(id),bu=blevels(id),t0=Date.now();
  c.qr=c.qr||{};if(!curProg(id)&&x.L.some(e=>e.prog)){const q=qProp(id);if(q){c.prog=c.prog||{};c.prog[id]={sid:UI.sid,goal:q.goal,variant:0,items:q.items};if(!c.goals[id])c.goals[id]=q.goal}}const sk=((c.skip||{})[id]||{})[UI.sid];
  x.L.forEach((e,i)=>{const ts=t0-x.L.length+i;(c.qr[x.key]=c.qr[x.key]||[]).push(e.q);
    if(e.t===4){c.max=c.max||{};const a=c.max[id]=c.max[id]||{},k=mxKey(e.m.k,e.vn);(a[k]=a[k]||[]).push({kg:est1(e.kg,e.reps),w:e.kg,r:e.reps,ts,sid:UI.sid});syncProg(id,e.m.k);return}
    c.logs.push({id:uid(),sid:UI.sid,st:id,slot:e.slot,var:e.vn,sets:e.t===1?e.sets:null,reps:e.t===1?e.reps:null,kg:e.t===1?e.kg:null,min:e.t===1?null:e.t===3?strMin(e.n):e.n,...(e.t===3?{str:e.n}:{}),feel:e.feel,prog:e.prog,ts});
    if(e.prog&&sk){const j=sk.indexOf(e.slot);if(j>=0)sk.splice(j,1)}});
  const pr=curProg(id);if(pr){const ds=new Set(c.logs.filter(l=>l.sid===UI.sid&&l.st===id&&l.prog).map(l=>l.slot));if(pr.items.every(it=>ds.has(it.slot))){c.perfect=c.perfect||{};const a=c.perfect[id]=c.perfect[id]||[];if(!a.includes(UI.sid))a.push(UI.sid)}}
  mark("c_"+UI.cid);render();window.EPS_SND&&EPS_SND("ok");openRead(`✔ ${esc(pName(x.p))} : ${x.L.length} ligne${x.L.length>1?"s":""} enregistrée${x.L.length>1?"s":""}. ${esc(gainTxt(id,pb))} Au suivant !`);setTimeout(()=>badgeCheck(id,bu),600)}
function printQR(){if(!filled()){toast("La salle est vide : place d’abord les machines");return}const w=window.open("","_blank");if(!w){toast("Le navigateur a bloqué la fenêtre d’impression");return}
  const L=players().filter(p=>!(window.EPS_ADON&&EPS_ADON(UI.cid,p.id,todayISO())==="A"));
  w.document.write(`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>QR codes ${esc(EPS.name(UI.cid))}</title><style>body{font-family:Arial,sans-serif;margin:0}.g{display:grid;grid-template-columns:1fr 1fr;gap:4mm;padding:6mm}.c{border:1px solid #999;border-radius:3mm;padding:2mm;text-align:center;break-inside:avoid}.c svg{width:76mm;height:76mm;display:block;margin:auto}b{font-size:15pt}small{display:block;color:#444}@page{size:A4;margin:5mm}</style><div class="g">${L.map(p=>{const pr=curProg(p.id);return `<div class="c"><b>${esc(pName(p))}</b><small>${esc(EPS.name(UI.cid))} · séance ${cls().sessions.indexOf(cur())+1} · ${pr?GOALS[pr.goal].l:qAuto(p.id)?"autonome":"proposée ou autonome, au choix"}</small>${QRX.svg(qLink(p.id),"L")}</div>`}).join("")}</div></html>`);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},400)}
Object.assign(ACT,{
 qropen(){openQR()},qrmenu(){openPhones()},qrread(){openRead()},qrok(){qSave()},qrno(){openRead()},
 qrprop(){closeModal();UI.tab="seance";render()},
 qrauto(){const c=cls(),pr=curProg(UI.st);if(pr&&!confirm("Abandonner la séance préparée de cet élève et passer en autonomie ?"))return;c.mode=c.mode||{};c.mode[UI.st]={sid:UI.sid,m:"auto"};if(pr)delete c.prog[UI.st];mark("c_"+UI.cid);render();openQR()},
 qrtry(){window.open(qLink(UI.st),"_blank")},
 qrprint(){if(qLocal()&&!confirm("La page du téléphone n’est pas encore en ligne : les codes imprimés ne pourront pas être flashés. Continuer pour voir la planche ?"))return;printQR()},
 qrcfg(){EPS.withPin(()=>{openModal(`<div class="sh"><h2>⚙️ Adresse de la page du téléphone</h2><button class="x" data-act="close">✕</button></div><p class="small muted">Adresse en https:// où le dossier « telephone » a été mis en ligne. Vide : seulement l’essai sur ce PC.</p><label class="f">Adresse<input type="url" id="qrUrl" placeholder="https://…/" value="${esc(S.room.qurl||"")}"></label><div class="actions"><button class="btn primary" data-act="qrurl">Enregistrer</button></div>`)})},
 qrurl(){let v=$("#qrUrl").value.trim();if(v){try{const u=new URL(v);if(u.protocol!=="https:")throw 0;u.hash="";u.search="";v=u.href}catch(e){toast("L’adresse doit commencer par https://");return}}if(v)S.room.qurl=v;else delete S.room.qurl;mark("room");closeModal();render();toast("✓ Adresse enregistrée")}
});
let QT=null;
CHG.qrin=t=>{clearTimeout(QT);QT=setTimeout(()=>{if($("#qrIn"))qShow($("#qrIn").value)},250)};
SR.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="qrIn"){e.preventDefault();e.stopPropagation();clearTimeout(QT);if(QP.clean(e.target.value))qShow(e.target.value)}},true);
/* douchette « à la volée » : dans la musculation, une rafale de chiffres commençant par 771 puis Entrée
   ouvre la lecture et enregistre, sans avoir à ouvrir la fenêtre avant. */
let QB="",QBt=0;
document.addEventListener("keydown",e=>{if(HOST.hidden||e.ctrlKey||e.altKey||e.metaKey)return;const a=e.composedPath?e.composedPath()[0]:e.target;
  if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;
  const now=Date.now();if(now-QBt>150)QB="";QBt=now;
  if(e.key==="Enter"){const t=QP.clean(QB);QB="";if(t.length>=27&&t.startsWith("771")){e.preventDefault();e.stopPropagation();openRead();const x=$("#qrIn");if(x)x.value=t;qShow(t)}return}
  if(e.key&&e.key.length===1){QB+=e.key;if(QB.length>4000)QB=""}},true);
