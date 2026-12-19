/* ==================== Classes et accueil ==================== */
function guessClassName(d){ const cnt = {}; (d.players || []).forEach(p => { if(p.classe) cnt[p.classe] = (cnt[p.classe] || 0) + 1; }); return Object.keys(cnt).sort((a,b) => cnt[b] - cnt[a])[0] || "Ma classe"; }
function initClasses(){
  let idx = null; try { idx = JSON.parse(EPSStore.getItem(IDXKEY)); } catch(e){}
  if(idx && Array.isArray(idx.list)) CLS = idx;
  else {
    CLS = {current:null, list:[], pin:""};
    let old = null; try { old = JSON.parse(EPSStore.getItem(KEY)); } catch(e){}
    if(old && Array.isArray(old.players)){ const id = uid(); CLS.list.push({id, name:guessClassName(old), updated:Date.now()}); CLS.current = id; CLS.pin = (old.settings && old.settings.pin) || ""; writeClass(id, old); }
    saveIndex();
  }
  if(!CLS.list.some(c => c.id === CLS.current)) CLS.current = CLS.list[0] ? CLS.list[0].id : null;
  S = CLS.current ? (loadClass(CLS.current) || fresh()) : fresh(); migrate();
}
function createClass(name){
  const id = uid(), d = fresh();
  if(S && S.settings) d.settings = {...d.settings, ...JSON.parse(JSON.stringify(S.settings))};
  writeClass(id, d); CLS.list.push({id, name, updated:Date.now()}); saveIndex(); return id;
}
function switchClass(id){
  if(CLS.current && CLS.list.some(c => c.id === CLS.current)) save();
  CLS.current = id; S = loadClass(id) || fresh(); migrate(); saveIndex();
  flash = null; lastUndo = null; quickWin = ""; sexF = "";
  $("#boardSearch").value = ""; $$("#sexFilter .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.s === ""));
  $("#ticker").classList.remove("on");
}
function daySnapshot(){
  const sn = loadSnaps().filter(x => x.cid === CLS.current);
  if(S.players.length && (!sn.length || new Date(sn[0].ts).toDateString() !== new Date().toDateString())) snapshot("Ouverture du " + new Date().toLocaleDateString("fr-FR"));
}
let homeSel = null;
let homeEdit = false;
function homeOrder(){ try { return JSON.parse(EPSStore.getItem("eps.order.v1") || "{}"); } catch(e){ return {}; } }
function homeOrderSave(o){ try { EPSStore.setItem("eps.order.v1", JSON.stringify(o)); } catch(e){} }
function lastDate(d){ return d ? frDate(d) : ""; }
let homeArch = false;
let homeAct = (() => { try { return EPSStore.getItem("eps.act") || "badminton"; } catch(e){ return "badminton"; } })();
function classInfo(id){
  const d = id === CLS.current ? S : loadClass(id); if(!d) return {n:0, m:0, seance:1, date:"", mSea:0};
  const se = (d.seances || []).find(x => x.n === d.seance) || {date:""};
  const started = !!(d.badStarted || d.matches.length || (d.events || []).length || d.seance > 1);
  return {n:d.players.length, m:d.matches.length, seance:d.seance, date:se.date, mSea:d.matches.filter(x => x.seance === d.seance).length, started, closed:!!se.closed};
}
function showHome(){
  homeSel = CLS.list.some(c => c.id === CLS.current) ? CLS.current : (CLS.list[0] ? CLS.list[0].id : null);
  $("#homeNewForm").hidden = !!CLS.list.length;
  $("#home").hidden = false; document.body.classList.add("homeopen"); renderHome(); renderHomeSave();
}
function closeHome(){ $("#home").hidden = true; document.body.classList.remove("homeopen"); }
function renderHome(){
  const OR = homeOrder(); const oc = OR.cls || [];
  const list = CLS.list.slice().sort((a,b) => { const ia = oc.indexOf(a.id), ib = oc.indexOf(b.id); if(ia >= 0 || ib >= 0) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib); return a.name.localeCompare(b.name, "fr", {numeric:true}); });
  $("#homeEditBar").hidden = !homeEdit; $("#home").classList.toggle("editing", homeEdit);
  $("#homeClasses").innerHTML = list.length ? list.map(c => { const i = classInfo(c.id); const E = window.ESC ? ESC.info(c.id) : {n:0}; const Mu = window.MUSC ? MUSC.info(c.id) : {n:0}; const Ac = window.ACRO ? ACRO.info(c.id) : {n:0}; const ln = (ico, n, d) => `<span class="hc-a">${ico} ${n ? `<b>${n}</b> séance${n>1?"s":""}<i class="hc-ld">${d ? " · " + lastDate(d) : ""}</i>` : `<i class="hc-0l">aucune séance</i><i class="hc-0s">—</i>`}</span>`; return `<div class="hcw" ${homeEdit ? `draggable="true" data-drag="cls" data-id="${c.id}"` : ""}><button class="hc" data-cid="${c.id}" aria-pressed="${c.id === homeSel}"><b>${c.emo ? `<span class="hc-emo">${c.emo}</span>` : ""}${esc(c.name)}</b>${ln("🏸", i.started ? i.seance : 0, i.date)}${ln("🧗", E.n, E.date)}${ln("💪", Mu.n, Mu.date)}${ln("🤸", Ac.n, Ac.date)}</button><button class="hcedit" data-edit-cid="${c.id}" title="Modifier la classe ${esc(c.name)} (code enseignant)" aria-label="Modifier la classe ${esc(c.name)}">✏️</button><button class="hcdel" data-del-cid="${c.id}" title="Supprimer la classe ${esc(c.name)} (code enseignant)" aria-label="Supprimer la classe ${esc(c.name)}">🗑</button></div>`; }).join("")
    : `<p class="empty-h">Aucune classe dans ce navigateur. Donnez un nom à votre première classe, puis importez la liste des élèves depuis Excel (un seul fichier peut contenir plusieurs classes).</p><p class="empty-h">Vous avez déjà un fichier Galaxie EPS SC ? Cliquez sur « 📂 Ouvrir » et choisissez-le.${cloudState === "pending" ? " Recherche d’une copie dans votre compte Claude…" : ""}</p>`;
  const a = $("#homeActions");
  const EPIH = window.EPI ? EPI.homeBlock() : "";
  if(!homeSel){ a.innerHTML = EPIH; return; }
  const i = classInfo(homeSel), isToday = i.date === today(), nm = (() => { const c0 = CLS.list.find(c => c.id === homeSel) || {}; return (c0.emo ? c0.emo + " " : "") + esc(c0.name || ""); })();
  if(!i.n){ a.innerHTML = `<h2 class="home-h" data-n="2">Préparer la classe ${nm}</h2><button class="ha primary" data-home="open"><b>📥 Importer les élèves</b><span>La classe est vide : l’enseignant importe la liste depuis Excel</span></button>` + EPIH; return; }
  const newFirst = i.closed || (!isToday && i.mSea > 0);
  const E = window.ESC ? ESC.info(homeSel) : {n:0, wall:""};
  const AB = {badminton:`<button class="ha act ${homeAct === "badminton" ? "primary" : ""}" data-act-pick="badminton" aria-pressed="${homeAct === "badminton"}"><b>🏸 Badminton</b><span>${i.started ? `Séance ${i.seance} · ${i.m} match${i.m>1?"s":""}` : "Classement par matchs · aucune séance pour l’instant"}</span></button>`, escalade:`<button class="ha act ${homeAct === "escalade" ? "primary" : ""}" data-act-pick="escalade" aria-pressed="${homeAct === "escalade"}"><b>🧗 Escalade</b><span>${E.n ? `${E.n} séance${E.n>1?"s":""} · ${esc(E.wall || "")}` : "Mur d’escalade · aucune séance pour l’instant"}</span></button>`, musculation:`<button class="ha act ${homeAct === "musculation" ? "primary" : ""}" data-act-pick="musculation" aria-pressed="${homeAct === "musculation"}"><b>💪 Musculation</b><span>${(() => { const Mu = window.MUSC ? MUSC.info(homeSel) : {n:0, machines:0, total:24}; return Mu.n ? `${Mu.n} séance${Mu.n>1?"s":""} · ${Mu.machines}/${Mu.total||24} machines` : `Salle de musculation · ${Mu.machines}/${Mu.total||24} machines`; })()}</span></button>`, acrosport:`<button class="ha act ${homeAct === "acrosport" ? "primary" : ""}" data-act-pick="acrosport" aria-pressed="${homeAct === "acrosport"}"><b>🤸 Acrosport</b><span>${(() => { const A = window.ACRO ? ACRO.info(homeSel) : {n:0, teams:4}; return A.n ? `${A.n} séance${A.n>1?"s":""} · ${A.teams} équipes` : "Groupes et figures · aucune séance pour l’instant"; })()}</span></button>`};
  const ao = (homeOrder().act || []).filter(k => AB[k]); ["badminton","escalade","musculation","acrosport"].forEach(k => { if(!ao.includes(k)) ao.push(k); });
  const actH = `<h2 class="home-h" data-n="2">Choisir l’activité</h2>` + ao.map(k => homeEdit ? AB[k].replace('<button class="ha act', `<button draggable="true" data-drag="act" data-id="${k}" class="ha act`) : AB[k]).join("") + EPIH;
  if(homeAct === "acrosport"){
    const A = window.ACRO ? ACRO.info(homeSel) : {n:0};
    a.innerHTML = actH + `<h2 class="home-h" data-n="3">Choisir la séance d’acrosport pour ${nm}</h2>
    ${A.n ? `<button class="ha ${A.open ? "primary" : ""}" data-home="acro-continue"><b>${A.open ? "▶ Poursuivre" : "↩ Rouvrir"} la séance ${A.n}</b><span>${A.open ? "" : "Clôturée · "}${A.today ? "Commencée aujourd’hui" : "Du " + frDate(A.date)} · ${A.figs} figure${A.figs>1?"s":""} validée${A.figs>1?"s":""}</span></button>` : ""}
    <button class="ha ${A.n && A.open ? "" : "primary"}" data-home="acro-new"><b>＋ Démarrer la séance ${A.n + 1}</b><span>Équipes conservées, nouvelles figures à valider</span></button>
    ${A.n ? `<button class="ha" data-home="arch" aria-pressed="${homeArch}"><b>📚 Séances passées</b><span>Consulter une séance clôturée</span></button>` : ""}
    ${homeArch && A.n ? `<div class="arch-list">${(A.list || []).slice().reverse().map(x => `<div class="arch-r"><button class="arch-b" data-home="acro-arch" data-sid="${x.id}"><b>Séance ${x.n}</b><span>${frDate(x.date)} · ${x.k} figure(s)${x.closed ? " · clôturée" : " · en cours"}</span></button>${x.closed ? `<button class="arch-a re" data-home="arch-re" data-a="acrosport" data-id="${x.id}" title="Réactiver pour la poursuivre">↩ Réactiver</button>` : ""}<button class="arch-a del" data-home="arch-del" data-a="acrosport" data-id="${x.id}" title="Supprimer la séance">🗑</button></div>`).join("")}</div>` : ""}`;
    return;
  }
  if(homeAct === "musculation"){
    const Mu = window.MUSC ? MUSC.info(homeSel) : {n:0, machines:0, total:24};
    a.innerHTML = actH + `<h2 class="home-h" data-n="3">Choisir la séance de musculation pour ${nm}</h2>
    ${Mu.n ? `<button class="ha ${Mu.open ? "primary" : ""}" data-home="mus-continue"><b>${Mu.open ? "▶ Poursuivre" : "↩ Rouvrir"} la séance ${Mu.n}</b><span>${Mu.open ? "" : "Clôturée · "}${Mu.today ? "Commencée aujourd’hui" : "Du " + frDate(Mu.date)} · ${Mu.logs} exercice${Mu.logs>1?"s":""} noté${Mu.logs>1?"s":""}</span></button>` : ""}
    <button class="ha ${Mu.n && Mu.open ? "" : "primary"}" data-home="mus-new"><b>＋ Démarrer la séance ${Mu.n + 1}</b><span>${Mu.machines < 20 ? `Salle : ${Mu.machines}/${Mu.total||24} machines placées` : "Séances guidées et fiches de séance"}</span></button>
    ${Mu.n ? `<button class="ha" data-home="arch" aria-pressed="${homeArch}"><b>📚 Séances passées</b><span>Consulter une séance clôturée</span></button>` : ""}
    ${homeArch && Mu.n ? `<div class="arch-list">${(Mu.list || []).slice().reverse().map(x => `<div class="arch-r"><button class="arch-b" data-home="mus-arch" data-sid="${x.id}"><b>Séance ${x.n}</b><span>${frDate(x.date)} · ${x.k} exercice(s)${x.closed ? " · clôturée" : " · en cours"}</span></button>${x.closed ? `<button class="arch-a re" data-home="arch-re" data-a="musculation" data-id="${x.id}" title="Réactiver pour la poursuivre">↩ Réactiver</button>` : ""}<button class="arch-a del" data-home="arch-del" data-a="musculation" data-id="${x.id}" title="Supprimer la séance">🗑</button></div>`).join("")}</div>` : ""}`;
    return;
  }
  if(homeAct === "escalade"){
    a.innerHTML = actH + `<h2 class="home-h" data-n="3">Choisir la séance d’escalade pour ${nm}</h2>
    ${E.n ? `<button class="ha ${E.open ? "primary" : ""}" data-home="esc-continue"><b>${E.open ? "▶ Poursuivre" : "↩ Rouvrir"} la séance ${E.n}</b><span>${E.open ? "" : "Clôturée · "}${E.today ? "Commencée aujourd’hui" : "Du " + frDate(E.date)} · ${E.climbs} voie${E.climbs>1?"s":""} notée${E.climbs>1?"s":""}</span></button>` : ""}
    <button class="ha ${E.n && E.open ? "" : "primary"}" data-home="esc-new"><b>＋ Démarrer la séance ${E.n + 1}</b><span>Défis du jour, XP et classement continuent</span></button>
    ${E.n ? `<button class="ha" data-home="arch" aria-pressed="${homeArch}"><b>📚 Séances passées</b><span>Consulter ce qu’ont fait les élèves et corriger une séance clôturée</span></button>` : ""}
    ${homeArch && E.n ? `<div class="arch-list">${E.list.slice().reverse().map(x => `<div class="arch-r"><button class="arch-b" data-home="esc-arch" data-sid="${x.id}"><b>Séance ${x.n}</b><span>${frDate(x.date)} · ${x.climbs} voie${x.climbs>1?"s":""}${x.closed ? " · clôturée" : " · en cours"}</span></button>${x.closed ? `<button class="arch-a re" data-home="arch-re" data-a="escalade" data-id="${x.id}" title="Réactiver pour la poursuivre">↩ Réactiver</button>` : ""}<button class="arch-a del" data-home="arch-del" data-a="escalade" data-id="${x.id}" title="Supprimer la séance">🗑</button></div>`).join("")}</div>` : ""}
    <label class="esc-k"><input type="checkbox" id="escKiosk"> Ouvrir directement le mur en plein écran</label>`;
    return;
  }
  if(!i.started){ a.innerHTML = actH + `<h2 class="home-h" data-n="3">Choisir la séance de badminton pour ${nm}</h2>
    <button class="ha primary" data-home="start1"><b>＋ Démarrer la séance 1</b><span>Le classement commence, les élèves peuvent saisir leurs matchs</span></button>`; return; }
  a.innerHTML = actH + `<h2 class="home-h" data-n="3">Choisir la séance de badminton pour ${nm}</h2>
    <button class="ha ${newFirst ? "" : "primary"}" data-home="continue"><b>${i.closed ? "↩ Rouvrir" : "▶ Poursuivre"} la séance ${i.seance}</b><span>${i.closed ? "Clôturée · " : ""}${i.date ? (isToday ? "Commencée aujourd’hui" : "Commencée le " + frDate(i.date)) + " · " : ""}${i.mSea} match${i.mSea>1?"s":""} joué${i.mSea>1?"s":""}</span></button>
    <button class="ha ${newFirst ? "primary" : ""}" data-home="new"><b>＋ Démarrer la séance ${i.seance + 1}</b><span>Nouvelles médailles du jour, le classement continue</span></button>
    ${i.seance > 1 || i.closed ? `<button class="ha" data-home="arch" aria-pressed="${homeArch}"><b>📚 Séances passées</b><span>Consulter les matchs des séances précédentes et corriger un résultat</span></button>` : ""}
    ${homeArch && (i.seance > 1 || i.closed) ? (() => { const D = EPS.get(homeSel) || {seances:[], matches:[]}; return `<div class="arch-list">${(D.seances || []).slice().reverse().map(x => { const k2 = (D.matches || []).filter(m => m.seance === x.n).length; return `<div class="arch-r"><button class="arch-b" data-home="atp-arch" data-n="${x.n}"><b>Séance ${x.n}</b><span>${frDate(x.date)} · ${k2} match${k2>1?"s":""}${x.n === D.seance ? (x.closed ? " · clôturée" : " · en cours") : " · clôturée"}</span></button>${x.n === D.seance && x.closed ? `<button class="arch-a re" data-home="arch-re" data-a="badminton" data-id="${x.n}" title="Réactiver pour la poursuivre">↩ Réactiver</button>` : ""}<button class="arch-a del" data-home="arch-del" data-a="badminton" data-id="${x.n}" title="Supprimer la séance">🗑</button></div>`; }).join("")}</div>`; })() : ""}
`;
}
function enterClass(id){ if(id !== CLS.current) switchClass(id); daySnapshot(); }

/* ==================== Démo ==================== */
function loadDemo(){
  const noms = [["MARTIN","Léa","F"],["BERNARD","Hugo","G"],["DUBOIS","Chloé","F"],["THOMAS","Nathan","G"],["ROBERT","Manon","F"],["RICHARD","Lucas","G"],["PETIT","Inès","F"],["DURAND","Enzo","G"],["LEROY","Jade","F"],["MOREAU","Louis","G"],["SIMON","Camille","F"],["LAURENT","Gabriel","G"],["LEFEBVRE","Lina","F"],["MICHEL","Arthur","G"],["GARCIA","Zoé","F"],["DAVID","Raphaël","G"],["BERTRAND","Emma","F"],["ROUX","Tom","G"],["VINCENT","Sarah","F"],["FOURNIER","Noah","G"]];
  S.players = noms.map((n,i) => ({id:uid(), nom:n[0], prenom:n[1], sexe:n[2], naissance:`2011-0${1+i%9}-1${i%9}`, classe:"4eB", init:60-i, active:true}));
  S.matches = []; S.badges = {}; S.seance = 1; S.seances = [{n:1, date:today()}];
  // quelques matchs pour animer
  const ids = S.players.map(p => p.id);
  const pairs = [[5,2],[12,8],[3,1],[17,15],[9,4],[1,0],[14,10]];
  for(const [a,b] of pairs){ const C = compute(); const w = ids[a], l = ids[b]; const d = C.rank[w]-C.rank[l];
    const sw = 15, sl = 4 + Math.floor(Math.random()*10), k = calcPoints(C.rank[w], C.rank[l], S.players.length, sw, sl, playedInSeance(w), playedInSeance(l));
    S.matches.push({id:uid(), ts:Date.now()-60000*(10-S.matches.length), seance:1, w, l, wRank:C.rank[w], lRank:C.rank[l], diff:d, wPts:k.win, lPts:k.lose, sw, sl, score:`${sw}-${sl}`, wDet:k.wd, lDet:k.ld}); }
  save(); toast("Classe de démonstration chargée"); renderAll();
}

/* ==================== Événements ==================== */
$$("nav.tabs button").forEach(b => b.addEventListener("click", () => goView(b.dataset.v)));
$("#btnLock").addEventListener("click", () => unlocked ? goView("prof") : askPin());
$("#footLock").addEventListener("click", () => unlocked ? goView("prof") : askPin());
$("#btnRelock").addEventListener("click", () => { unlocked = false; goView("classement"); toast("Espace enseignant verrouillé"); });
$("#btnHeadRelock").addEventListener("click", () => { unlocked = false; goView("classement"); toast("Espace enseignant verrouillé"); });
document.addEventListener("keydown", e => { if(e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e"){ e.preventDefault(); unlocked ? goView("prof") : askPin(); } });
$("#btnPinOk").addEventListener("click", pinOk);
$("#pinInput").addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); pinOk(); } });
$$("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));

$("#btnFull").addEventListener("click", () => { try { if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => toast("Plein écran non autorisé ici")); else document.exitFullscreen().catch(() => {}); } catch(e){} });
document.addEventListener("fullscreenchange", () => { document.body.classList.toggle("fs", !!document.fullscreenElement); const bf = $("#btnFull"); if(bf) bf.textContent = document.fullscreenElement ? "✕ Quitter le plein écran" : "⛶ Plein écran"; });

$("#sexFilter").addEventListener("click", e => { const b = e.target.closest(".chip"); if(!b) return; sexF = b.dataset.s; $$("#sexFilter .chip").forEach(c => c.setAttribute("aria-pressed", c === b)); renderBoard(); });
$("#boardSearch").addEventListener("input", () => renderBoard());
$("#board").addEventListener("click", e => {
  const bx = e.target.closest("[data-bexo]"); if(bx){ e.stopPropagation(); openBExo(bx.dataset.bexo); return; }
  const pr = e.target.closest("[data-penrow]"); if(pr){ e.stopPropagation(); const pid = pr.dataset.penrow; withPin(() => openPen(pid)); return; }
  const pmb = e.target.closest("[data-pmp],[data-pmm]"); if(pmb){ e.stopPropagation(); const pid = pmb.dataset.pmp || pmb.dataset.pmm, sg = pmb.dataset.pmp ? 1 : -1; withPin(() => badPM(pid, sg)); return; }
  const ad = e.target.closest("[data-add]"); if(ad){ e.stopPropagation(); const pid = ad.dataset.add; fillSelects(); $("#selFiche").value = pid; openMatchDlg(); return; }
  const a = e.target.closest("[data-act]"); if(a){ if(a.dataset.act === "demo") loadDemo(); else askPin(); return; }
  const r = e.target.closest(".prow"); if(r){ $("#selFiche").value = r.dataset.id; goView("fiche"); }
});
$("#board").addEventListener("keydown", e => { if(e.target.closest("[data-add]")) return; if(e.key === "Enter"){ const r = e.target.closest(".prow"); if(r){ fillSelects(); $("#selFiche").value = r.dataset.id; goView("fiche"); } } });
$("#ticker").addEventListener("click", e => {
  if(!e.target.closest("[data-act=undo]") || !lastUndo) return;
  S.matches = S.matches.filter(m => m.id !== lastUndo); dropBadgesOf(lastUndo); lastUndo = null; save();
  $("#ticker").classList.remove("on"); flash = null; toast("Résultat annulé"); renderAll(true);
});
$("#v-fiche").addEventListener("click", e => {
  if(!e.target.closest("[data-act=back]")) return;
  sexF = ""; $("#boardSearch").value = ""; $$("#sexFilter .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.s === ""));
  goView("classement"); window.scrollTo({top:0});
});
$("#selFiche").addEventListener("change", renderFiche);
$("#alertOk").addEventListener("click", () => $("#dlgAlert").close());
$("#duelBox").addEventListener("input", e => { if(e.target.closest("#qMe,#qOp,#qCm,#qCo")) quickPreview(); });
$("#duelBox").addEventListener("change", e => { if(e.target.closest("#qMeSel")){ quickWin = ""; fillOpp($("#qMeSel").value, true); fillCoach(); quickPreview(); $("#qOpp").focus(); return; } if(e.target.closest("#qOpp")){ fillCoach(); quickPreview(); $("#qMe").focus(); } else if(e.target.closest("#qCm,#qCo")) quickPreview(); });
$("#fiche").addEventListener("click", e => {
  if(e.target.closest("[data-act=addmatch]")){ openMatchDlg(); return; }
  const s = e.target.closest("[data-sugg]"); if(s) openMatchDlg(s.dataset.sugg);
});
for(const k in COMBOS){
  const c = COMBOS[k], inp = $(c.inp), list = $(c.list), btn = $(c.btn), sel = $(c.sel);
  const open = () => { if(comboOpen !== k){ comboOpen = k; comboAct = 0; renderCombos(); } };
  inp.addEventListener("focus", open);
  inp.addEventListener("click", open);
  inp.addEventListener("input", () => {
    if(sel.value && inp.value !== fullName(P(sel.value))){ sel.value = ""; if(k === "opp") fillCoach(); quickPreview(); }
    comboOpen = k; comboAct = 0; renderCombos();
  });
  inp.addEventListener("keydown", e => {
    const en = comboItems(k).filter(r => !r.dis);
    if(e.key === "ArrowDown"){ e.preventDefault(); comboOpen = k; comboKeyNav = true; comboAct = Math.min(comboAct + 1, en.length - 1); renderCombos(); comboKeyNav = false; }
    else if(e.key === "ArrowUp"){ e.preventDefault(); comboKeyNav = true; comboAct = Math.max(comboAct - 1, 0); renderCombos(); comboKeyNav = false; }
    else if(e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); if(comboOpen === k && en[comboAct]) pickCombo(k, en[comboAct].p.id, true); }
    else if(e.key === "Escape" && comboOpen === k){ e.preventDefault(); e.stopPropagation(); comboOpen = ""; renderCombos(); }
    else if(e.key === "Tab"){ comboOpen = ""; renderCombos(); }
  });
  // ▾ : ouvre toute la liste sans faire apparaître le clavier de la tablette
  btn.addEventListener("pointerdown", e => { e.preventDefault(); comboOpen = comboOpen === k ? "" : k; comboAct = 0; renderCombos(); });
  btn.addEventListener("click", e => { if(e.detail === 0){ comboOpen = comboOpen === k ? "" : k; renderCombos(); } });
  // un simple toucher choisit ; faire glisser le doigt fait défiler sans choisir
  list.addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if(!b || b.disabled) return; pickCombo(k, b.dataset.pick, false); });
}
document.addEventListener("pointerdown", e => { if(comboOpen && !e.target.closest(".oppsearch")){ comboOpen = ""; renderCombos(); } });
["#qMe", "#qOp"].forEach(sel => $(sel).addEventListener("focus", () => { padTarget = sel.slice(1); renderPads(); }));
$("#qWinPts").addEventListener("change", e => {
  const old = String(Number(S.settings.winPts) || 11), v = Number(e.target.value);
  S.settings.winPts = v; save();
  for(const sel of ["#qMe", "#qOp"]) if($(sel).value === old) $(sel).value = v;
  quickPreview();
});
$("#duelBox").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.closest("#qMe,#qOp")){ e.preventDefault(); if(e.target.id === "qMe") $("#qOp").focus(); else if(!$("#qOk").disabled) quickValidate(); } });
$("#duelBox").addEventListener("click", e => {
  const pb = e.target.closest(".pad [data-v]");
  if(pb){ $("#" + pb.closest(".pad").dataset.pad).value = pb.dataset.v; quickWin = ""; quickPreview(); return; }
  if(e.target.closest("#qOk")){ quickValidate(); return; }
  const qw = e.target.closest("[data-qwin]");
  if(qw){
    const side = qw.dataset.qwin, q = quickState(), wp = Number(S.settings.winPts) || 11;
    // score par défaut (points gagnants) du mauvais côté : on le bascule plutôt que d’afficher une erreur
    const onlyOther = side === "me" ? (q.a === null && q.b === wp) : (q.b === null && q.a === wp);
    if(onlyOther){ $("#qMe").value = side === "me" ? wp : ""; $("#qOp").value = side === "me" ? "" : wp; quickWin = side; quickPreview(); return; }
    if(q.a !== null && q.b !== null && Math.max(q.a, q.b) === wp && (side === "me" ? q.a < q.b : q.b < q.a)){ const t = $("#qMe").value; $("#qMe").value = $("#qOp").value; $("#qOp").value = t; quickWin = ""; quickPreview(); return; }
    if(quickWin !== side && q.a !== null && q.b !== null){
      const meN = shortName(P(q.me)), opN = q.o && P(q.o) ? shortName(P(q.o)) : "l’adversaire", chosen = side === "me" ? meN : opN;
      if(q.a === q.b){ showAlert(`Le score est à égalité (${q.a}-${q.b}). Corrigez le score, ou effacez-le si vous ne le connaissez pas, avant de désigner ${chosen} comme vainqueur.`); return; }
      if(side === "me" ? q.a < q.b : q.b < q.a){ const wN = q.a > q.b ? meN : opN; showAlert(`Le score indique que ${wN} a gagné (${Math.max(q.a,q.b)}-${Math.min(q.a,q.b)}). ${chosen} ne peut pas être désigné vainqueur : corrigez d’abord le score, ou effacez-le si vous ne le connaissez pas.`); return; }
    }
    quickWin = quickWin === side ? "" : side; quickPreview(); return;
  }
  const s = e.target.closest("[data-sugg]");
  if(s && $("#qOpp")){ $("#qOpp").value = s.dataset.sugg; quickPreview(); $("#qOpp").scrollIntoView({behavior:"smooth", block:"center"}); $("#qMe").focus({preventScroll:true}); }
});
$("#medalScope").addEventListener("click", e => { const b = e.target.closest(".chip"); if(!b) return; medalScope = b.dataset.m; $$("#medalScope .chip").forEach(c => c.setAttribute("aria-pressed", c === b)); renderMedals(); });
$("#histSeance").addEventListener("change", renderHist);
$("#hist").addEventListener("click", e => { const ed = e.target.closest("[data-edit]"); if(ed && unlocked){ openEdit(ed.dataset.edit); return; } const b = e.target.closest("[data-del]"); if(!b || !unlocked) return; if(!confirm("Supprimer ce match ? Les points des deux joueurs seront retirés.")) return; snapshot("Avant suppression d’un match"); S.matches = S.matches.filter(m => m.id !== b.dataset.del); dropBadgesOf(b.dataset.del); save(); renderAll(); toast("Match supprimé"); });

// sous-onglets prof
$$(".subtabs button").forEach(b => b.addEventListener("click", () => { $$(".subtabs button").forEach(x => x.setAttribute("aria-selected", x === b)); $$(".sub").forEach(s => s.classList.toggle("on", s.id === "s-"+b.dataset.s)); }));
// élèves
$("#tblPlayers").addEventListener("change", e => {
  if(e.target.dataset.tot){ setTotal(e.target.dataset.tot, e.target.value); return; }
  const tr = e.target.closest("tr[data-pid]"); const f = e.target.dataset.f; if(!tr || !f) return;
  const p = P(tr.dataset.pid); if(!p) return;
  p[f] = f === "active" ? e.target.checked : f === "init" ? Number(e.target.value)||0 : e.target.value;
  save(); if(f === "init" || f === "active") renderProf();
});
$("#tblPlayers").addEventListener("click", e => {
  const mv = e.target.closest("[data-mv]"), del = e.target.closest("[data-delp]");
  if(mv){
    const list = S.players.slice().sort((a,b) => (b.init - a.init) || fullName(a).localeCompare(fullName(b),"fr"));
    const i = list.findIndex(p => p.id === mv.closest("tr").dataset.pid), j = i + Number(mv.dataset.mv);
    if(j < 0 || j >= list.length) return;
    const a = list[i], b = list[j];
    if(a.init === b.init){ a.init += mv.dataset.mv === "-1" ? 1 : -1; } else { const t = a.init; a.init = b.init; b.init = t; }
    save(); renderProf();
  }
  if(del){ const p = P(del.dataset.delp); const n = S.matches.filter(m => m.w===p.id||m.l===p.id).length;
    if(!confirm(`Retirer ${fullName(p)} du tournoi ?${n ? ` Ses ${n} matchs seront aussi supprimés. Pour une absence, décochez plutôt « Actif ».` : ""}`)) return;
    S.players = S.players.filter(x => x.id !== p.id); S.matches = S.matches.filter(m => m.w!==p.id && m.l!==p.id); save(); renderAll(); }
});
$("#btnAddPlayer").addEventListener("click", () => {
  const min = S.players.length ? Math.min(...S.players.map(p => p.init)) : (Number(S.settings.initTop)||60) + (Number(S.settings.initStep)||1);
  S.players.push({id:uid(), nom:"NOUVEAU", prenom:"", sexe:"", naissance:"", classe:"", init:min - (Number(S.settings.initStep)||1), active:true});
  save(); renderProf(); const inputs = $$("#tblPlayers input[data-f=nom]"); const last = inputs.find(i => i.value === "NOUVEAU"); if(last){ last.focus(); last.select(); }
});
document.querySelector(".resetpts").addEventListener("click", e => { const b = e.target.closest("[data-reset]"); if(!b) return; const v = b.dataset.reset === "" ? $("#resetVal").value : b.dataset.reset; withPin(() => resetAll(v)); });
$("#initTop").addEventListener("change", e => { S.settings.initTop = Number(e.target.value)||0; save(); });
$("#initStep").addEventListener("change", e => { S.settings.initStep = Number(e.target.value)||0; save(); });
$("#btnReinit").addEventListener("click", () => {
  if(!confirm("Réattribuer les points initiaux selon l’ordre actuel (1er = points du 1er, puis en retirant l’écart choisi à chaque place) ?")) return;
  const list = S.players.slice().sort((a,b) => (b.init - a.init) || fullName(a).localeCompare(fullName(b),"fr"));
  list.forEach((p,i) => p.init = (Number(S.settings.initTop)||0) - i*(Number(S.settings.initStep)||0)); save(); renderAll();
});
// import
$("#btnImport").addEventListener("click", () => { $("#impFile").value = ""; $("#impPreview").innerHTML = ""; $("#impMap").innerHTML = ""; $("#impOpts").hidden = true; $("#impCount").textContent = ""; $("#btnDoImport").disabled = true; $("#impSheetWrap").hidden = true; $("#dlgImport").showModal(); });
$("#impFile").addEventListener("change", e => { const f = e.target.files[0]; if(f) readImportFile(f); });
$("#impSheet").addEventListener("change", e => loadSheet(e.target.value));
$("#impStart").addEventListener("input", () => { if(IMP.rows.length) renderImport(); });
$("#impMap").addEventListener("change", e => { const k = e.target.dataset.map; if(!k) return; if(e.target.value === "") delete IMP.map[k]; else IMP.map[k] = Number(e.target.value); renderImport(); });
$("#btnDoImport").addEventListener("click", doImport);
$("#impMode").addEventListener("change", () => { if(IMP.rows.length) renderImport(); });
// barème
$("#tblBareme").addEventListener("change", e => {
  const tr = e.target.closest("tr[data-bi]"); if(!tr) return;
  const rows = baremeRows(); const t = rows[Number(tr.dataset.bi)]; t[e.target.dataset.b] = Number(e.target.value)||0;
  S.settings.bareme = rows.map(({min,win,lose}) => ({min,win,lose})); save(); renderProf();
});
$("#tblBareme").addEventListener("click", e => { const b = e.target.closest("[data-bdel]"); if(!b) return; if(S.settings.bareme.length <= 1) return; const rows = baremeRows(); rows.splice(Number(b.dataset.bdel),1); S.settings.bareme = rows.map(({min,win,lose}) => ({min,win,lose})); save(); renderProf(); });
$("#btnBarAdd").addEventListener("click", () => { const rows = baremeRows(); const last = rows[rows.length-1]; S.settings.bareme.push({min:last.min+10, win:last.win+1, lose:last.lose-1}); save(); renderProf(); });
$("#btnBarReset").addEventListener("click", () => { if(!confirm("Revenir au barème d’origine ?")) return; S.settings.bareme = JSON.parse(JSON.stringify(DEFAULT_BAREME)); save(); renderProf(); });
$("#btnBarRecalc").addEventListener("click", () => {
  if(!confirm("Recalculer les points de tous les matchs déjà joués avec le barème actuel ? Le classement peut changer.")) return;
  snapshot("Avant recalcul des matchs");
  replayFrom(0); syncBadges(compute(), null);
  save(); renderAll(); toast("Matchs recalculés");
});
["#simW","#simL","#simSW","#simSL","#simN"].forEach(sel => $(sel).addEventListener("input", renderSim));
$("#s-bareme").addEventListener("change", e => {
  const el = e.target.closest("[data-p]"); if(!el) return;
  const k = el.dataset.p; S.settings.pts[k] = el.type === "checkbox" ? el.checked : k === "mode" || k === "placeMode" ? el.value : (Number(el.value) || 0);
  save(); renderPtsCfg(); renderSim();
});
$("#presets").addEventListener("click", e => {
  const b = e.target.closest("[data-preset]"); if(!b) return;
  S.settings.pts = {...PRESETS[b.dataset.preset]};
  if(b.dataset.preset === "origine") S.settings.bareme = JSON.parse(JSON.stringify(DEFAULT_BAREME));
  save(); renderProf(); toast("Modèle appliqué aux prochains matchs");
});
// séances
function startNewSeance(){
  snapshot(`Fin de la séance ${S.seance}`);
  if(S.settings.dlOnSeance === true && S.matches.some(m => m.seance === S.seance)) dlBundle();
  S.seance++; S.seances.push({n:S.seance, date:today()}); save(); toast(`Séance ${S.seance} démarrée`);
}
$("#btnCloseSeance").addEventListener("click", () => withPin(() => { const se = S.seances.find(x => x.n === S.seance); if(!se || !confirm(`Clôturer la séance ${S.seance} de badminton ?\n\nÀ l’accueil, le logiciel proposera ensuite de démarrer la séance ${S.seance + 1}. Les matchs restent consultables dans « Séances passées ».`)) return; se.closed = true; save(); toast("🏁 Séance clôturée"); showHome(); }));
$("#btnNewSeance").addEventListener("click", () => { if(!confirm(`Clôturer la séance ${S.seance} et démarrer la séance ${S.seance+1} ?`)) return; startNewSeance(); renderAll(); });
$("#tblSeances").addEventListener("click", e => { const b = e.target.closest("[data-snap]"); if(!b) return; const n = Number(b.dataset.snap);
  $("#infoTitle").textContent = `Classement à la fin de la séance ${n}`;
  $("#infoBody").innerHTML = `<table class="t"><thead><tr><th>Rang</th><th>Joueur</th><th>Points</th></tr></thead><tbody>${snapshotAt(n).map(x => `<tr><td><b>${x.r}</b></td><td>${esc(fullName(x.p))}</td><td>${x.pts}</td></tr>`).join("")}</tbody></table><div class="row-actions"><button class="btn alt" onclick="window.print()">Imprimer</button></div>`;
  $("#dlgInfo").showModal(); });
// réglages
$("#setTitle").addEventListener("change", e => { S.settings.title = e.target.value.trim() || "Tournoi ATP"; save(); renderAll(); });
$("#setSport").addEventListener("change", e => { const wasDefault = !S.settings.rules; S.settings.sport = e.target.value; if(!wasDefault && confirm("Remplacer aussi le règlement par le règlement type de cette activité ?")) S.settings.rules = null; save(); renderAll(); });
$$("[data-objq]").forEach(el => el.addEventListener("change", e => { const b = badObjBonus().slice(); b[+e.target.dataset.objq] = Math.max(0, Number(e.target.value) || 0); S.settings.objBonus = b; save(); renderAll(); }));
$("#setObjM").addEventListener("change", e => { S.settings.objM = Math.max(0, parseInt(e.target.value) || 0); save(); renderAll(); });
$("#setObjC").addEventListener("change", e => { S.settings.objC = Math.max(0, parseInt(e.target.value) || 0); save(); renderAll(); });
$("#setGap").addEventListener("change", e => { S.settings.refuseGap = Math.max(0, Number(e.target.value)||0); save(); renderAll(); });
$("#setOne").addEventListener("change", e => { S.settings.onePerSeance = e.target.value === "1"; save(); });
$("#setTheme").addEventListener("change", e => { S.settings.theme = e.target.value; save(); renderAll(); });
$("#setRules").addEventListener("change", e => { S.settings.rules = e.target.value; save(); });
$("#btnRulesDefault").addEventListener("click", () => { S.settings.rules = null; save(); renderProf(); toast("Règlement type rétabli"); });
$("#btnPin").addEventListener("click", () => { const v = $("#setPin").value; if(v.length < 4){ toast("Le code doit faire au moins 4 caractères"); return; } CLS.pin = v; saveIndex(); $("#setPin").value = ""; toast("Code enseignant modifié"); });
// sauvegarde
$("#btnExportJson").addEventListener("click", () => saveFile("Galaxie EPS SC.json", JSON.stringify(S, null, 1), "application/json"));
$("#fileJson").addEventListener("change", async e => { const f = e.target.files[0]; if(!f) return; try { const d = JSON.parse(await f.text()); const kind = normBackup(d); if(kind === "multi" || kind === "module" || kind === "vierge"){ e.target.value = ""; restoreBundle(d); return; } if(kind !== "classe") throw new Error("format"); const nd = normClassData(d); if(!confirm(`Restaurer cette sauvegarde (${nd.players.length} élèves, ${nd.matches.length} matchs) ? Les données actuelles seront remplacées.`)) return; snapshot("Avant restauration d’un fichier"); S = nd; migrate(); save(); renderAll(); toast("Sauvegarde restaurée"); } catch(err){ toast("Ce fichier n’est pas une sauvegarde du tournoi"); } e.target.value = ""; });
$("#btnExportXlsx").addEventListener("click", exportXlsx);
$("#btnDemo").addEventListener("click", () => { if(S.players.length && !confirm("Remplacer les données actuelles par une classe fictive ?")) return; if(S.players.length) snapshot("Avant la classe de démonstration"); loadDemo(); });
$("#btnResetMatches").addEventListener("click", () => { if(!confirm("Effacer tous les matchs ? Les élèves et leurs points initiaux sont conservés.")) return; snapshot("Avant effacement des matchs"); S.matches = []; S.badges = {}; S.seance = 1; S.seances = [{n:1, date:today()}]; save(); renderAll(); toast("Matchs effacés"); });
$("#btnResetAll").addEventListener("click", () => { if(!confirm("Tout effacer dans cette classe : élèves, matchs et réglages ?")) return; snapshot("Avant remise à zéro complète"); S = fresh(); save(); renderAll(); toast("Classe remise à zéro"); });
const withPin = fn => unlocked ? fn() : askPin(fn);
function deleteClassById(id){
  const c = CLS.list.find(x => x.id === id); if(!c) return;
  const i = classInfo(id);
  if(!confirm(`Supprimer définitivement la classe « ${c.name} » (${i.n} élève${i.n>1?"s":""}, ${i.m} match${i.m>1?"s":""}, badges) ?\n\nUn point de restauration est créé avant la suppression.`)) return;
  if(id !== CLS.current) switchClass(id);
  snapshot("Avant suppression de la classe"); EPSStore.removeItem(CPRE + c.id); cloudSoon(c.id);
  CLS.list = CLS.list.filter(x => x.id !== c.id); CLS.current = CLS.list[0] ? CLS.list[0].id : null;
  S = CLS.current ? (loadClass(CLS.current) || fresh()) : fresh(); migrate(); saveIndex();
  toast(`Classe « ${c.name} » supprimée`); renderAll(); showHome();
}
function openClassDlg(id){
  enterClass(id); homeSel = id;
  $("#clsName").value = currentClass() ? currentClass().name : "";
  $("#clsNom").value = ""; $("#clsPrenom").value = ""; $("#clsSexe").value = "";
  renderClassDlg(); renderEmo(); renderClsExtra(); $("#dlgClass").showModal();
}
function renderClassDlg(){
  const list = S.players.slice().sort((a, b) => fullName(a).localeCompare(fullName(b), "fr"));
  $("#clsTitle").textContent = `Modifier la classe ${currentClass() ? currentClass().name : ""}`;
  $("#clsCount").textContent = `Élèves (${list.length})`;
  $("#clsTable").innerHTML = list.length ? `<thead><tr><th>NOM</th><th>Prénom</th><th>Sexe</th><th title="Décocher pour un élève absent ou dispensé">Actif</th><th></th></tr></thead><tbody>${list.map(p => `<tr data-cp="${p.id}">
    <td><input type="text" data-cf="nom" value="${esc(p.nom)}" aria-label="Nom"></td>
    <td><input type="text" data-cf="prenom" value="${esc(p.prenom || "")}" aria-label="Prénom"></td>
    <td><select data-cf="sexe" aria-label="Sexe"><option value=""></option><option ${p.sexe === "F" ? "selected" : ""}>F</option><option ${p.sexe === "G" ? "selected" : ""}>G</option></select></td>
    <td><input type="checkbox" data-cf="active" ${p.active !== false ? "checked" : ""} aria-label="Actif"></td>
    <td><button class="mini" data-cdel="${p.id}" title="Retirer l’élève de la classe">🗑 Retirer</button></td></tr>`).join("")}</tbody>`
    : `<tr><td class="empty">Aucun élève. Ajoutez-les un par un ci-dessus ou importez un fichier Excel.</td></tr>`;
}
function addStudent(){
  const nom = $("#clsNom").value.trim(); if(!nom){ $("#clsNom").focus(); return; }
  const pl = S.players, step = Number(S.settings.initStep) || 1;
  const equal = pl.length > 0 && pl.every(p => Number(p.init) === Number(pl[0].init));
  const init = !pl.length ? (Number(S.settings.initTop) || 60) : equal ? Number(pl[0].init) : Math.min(...pl.map(p => Number(p.init) || 0)) - step;
  S.players.push({id:uid(), nom:nom.toUpperCase(), prenom:$("#clsPrenom").value.trim(), sexe:$("#clsSexe").value, naissance:"", classe:currentClass() ? currentClass().name : "", init, active:true});
  save(); toast(`${nom.toUpperCase()} ${$("#clsPrenom").value.trim()} ajouté à la classe`);
  $("#clsNom").value = ""; $("#clsPrenom").value = ""; $("#clsSexe").value = "";
  renderClassDlg(); $("#clsNom").focus();
}
function deleteCurrentSeance(){
  const n = S.seance, ms = S.matches.filter(m => m.seance === n);
  if(!confirm(`Supprimer la séance ${n}${ms.length ? ` et ses ${ms.length} match${ms.length>1?"s":""}` : ""} ?${n > 1 ? `\nLa classe reviendra à la séance ${n-1}.` : ""}\n\nUn point de restauration est créé avant la suppression.`)) return false;
  snapshot(`Avant suppression de la séance ${n}`);
  ms.forEach(m => dropBadgesOf(m.id)); S.matches = S.matches.filter(m => m.seance !== n);
  if(n > 1){ S.seances = S.seances.filter(x => x.n !== n); S.seance = n - 1; }
  save(); toast(`Séance ${n} supprimée`); return true;
}
$("#btnDelClass").addEventListener("click", () => { const c = currentClass(); if(c) deleteClassById(c.id); });
$("#clsName").addEventListener("change", e => {
  const c = currentClass(), v = e.target.value.trim(); if(!c) return;
  if(!v || CLS.list.some(x => x.id !== c.id && x.name.toLowerCase() === v.toLowerCase())){ toast(v ? "Une autre classe porte déjà ce nom" : "Le nom ne peut pas être vide"); e.target.value = c.name; return; }
  c.name = v; saveIndex(); renderClassDlg(); renderAll(); renderHome(); toast("Classe renommée");
});
$("#clsTable").addEventListener("change", e => {
  const tr = e.target.closest("tr[data-cp]"), f = e.target.dataset.cf; if(!tr || !f) return;
  const p = P(tr.dataset.cp); if(!p) return;
  p[f] = f === "active" ? e.target.checked : f === "nom" ? e.target.value.trim().toUpperCase() : e.target.value.trim();
  if(f === "nom") e.target.value = p.nom;
  save();
});
$("#clsTable").addEventListener("click", e => {
  const b = e.target.closest("[data-cdel]"); if(!b) return;
  const p = P(b.dataset.cdel); if(!p) return;
  const ms = S.matches.filter(m => m.w === p.id || m.l === p.id);
  if(!confirm(`Retirer ${fullName(p)} de la classe ?${ms.length ? `\nSes ${ms.length} match${ms.length > 1 ? "s" : ""} seront aussi supprimés. Pour une absence, décochez plutôt « Actif ».` : ""}`)) return;
  snapshot("Avant retrait d’un élève");
  ms.forEach(m => dropBadgesOf(m.id));
  S.players = S.players.filter(x => x.id !== p.id); S.matches = S.matches.filter(m => m.w !== p.id && m.l !== p.id);
  S.matches.forEach(m => { if(m.cw === p.id){ m.cw = null; m.cwPts = 0; } if(m.cl === p.id){ m.cl = null; m.clPts = 0; } });
  delete S.badges[p.id];
  save(); renderClassDlg(); toast(`${fullName(p)} retiré de la classe`);
});
$("#clsAddBtn").addEventListener("click", addStudent);
["#clsNom", "#clsPrenom"].forEach(sel => $(sel).addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); if(sel === "#clsNom" && !$("#clsPrenom").value.trim()) $("#clsPrenom").focus(); else addStudent(); } }));
$("#clsImport").addEventListener("click", () => $("#btnImport").click());
$("#clsMore").addEventListener("click", () => { $("#dlgClass").close(); closeHome(); goView("prof"); });
$("#clsDone").addEventListener("click", () => $("#dlgClass").close());
function cleanClass(){ const used = id => S.matches.filter(m => m.w === id || m.l === id || m.cw === id || m.cl === id).length;
  const ghosts = S.players.filter(p => isGhostRow(p.nom, p.prenom, p.naissance));
  const rest = S.players.filter(p => !ghosts.includes(p));
  const splits = rest.map(p => ({p, n:splitNomPrenom(p.nom, p.prenom)})).filter(x => x.n.nom !== p0(x.p).nom || x.n.prenom !== p0(x.p).prenom);
  function p0(p){ return {nom:String(p.nom || "").trim(), prenom:String(p.prenom || "").trim()}; }
  const keyOf = p => { const sp = splits.find(x => x.p === p); const n = sp ? sp.n : p0(p); return personKey(n.nom, n.prenom); };
  const groups = {}; rest.forEach(p => (groups[keyOf(p)] = groups[keyOf(p)] || []).push(p));
  const dups = []; Object.values(groups).forEach(g => { if(g.length < 2) return; g.sort((a, b) => used(b.id) - used(a.id)); g.slice(1).forEach(p => { if(!used(p.id)) dups.push(p); }); });
  const gm = ghosts.reduce((a, p) => a + used(p.id), 0);
  if(!ghosts.length && !splits.length && !dups.length){ toast("✅ La classe est déjà propre : rien à nettoyer"); return; }
  const lst = a => a.slice(0, 6).map(p => "• " + (p.nom || "") + (p.prenom ? " " + p.prenom : "")).join("\n") + (a.length > 6 ? `\n• … (+${a.length - 6})` : "");
  if(!confirm(`🧹 Nettoyer la classe ?\n\n${ghosts.length ? `${ghosts.length} ligne(s) d’en-tête importée(s) par erreur, supprimée(s)${gm ? ` (avec leurs ${gm} match(s))` : ""} :\n${lst(ghosts)}\n\n` : ""}${splits.length ? `${splits.length} nom(s) où NOM et prénom étaient collés, séparé(s) :\n${splits.slice(0, 6).map(x => `• ${x.p.nom} → ${x.n.nom} / ${x.n.prenom}`).join("\n")}${splits.length > 6 ? `\n• … (+${splits.length - 6})` : ""}\n\n` : ""}${dups.length ? `${dups.length} doublon(s) sans match, supprimé(s) :\n${lst(dups)}\n\n` : ""}Un point de restauration est créé avant.`)) return;
  snapshot("Avant nettoyage de la classe");
  const gid = new Set(ghosts.map(p => p.id)), did = new Set(dups.map(p => p.id));
  S.matches.filter(m => gid.has(m.w) || gid.has(m.l)).forEach(m => dropBadgesOf(m.id));
  S.matches = S.matches.filter(m => !gid.has(m.w) && !gid.has(m.l)); S.matches.forEach(m => { if(gid.has(m.cw)) m.cw = null; if(gid.has(m.cl)) m.cl = null; });
  S.events = (S.events || []).filter(e => !gid.has(e.pid) && !did.has(e.pid));
  splits.forEach(x => { x.p.nom = x.n.nom; x.p.prenom = x.n.prenom; });
  S.players = S.players.filter(p => !gid.has(p.id) && !did.has(p.id));
  [...gid, ...did].forEach(id => { if(S.badges) delete S.badges[id]; });
  try { replayFrom(0); } catch(e){} save(); renderClassDlg(); renderAll(); if(typeof renderHome === "function" && !$("#home").hidden) renderHome();
  toast(`🧹 Classe nettoyée : ${ghosts.length} en-tête(s), ${splits.length} nom(s) séparé(s), ${dups.length} doublon(s)`); }
$("#clsClean").addEventListener("click", () => withPin(cleanClass));

function openStudentsDlg(id){ const d = $("#dlgClass"); d.classList.add("only-st"); openClassDlg(id); $("#clsTitle").textContent = "👥 Élèves de la classe"; $("#clsDone").textContent = "✓ Terminer"; }
$("#dlgClass").addEventListener("close", () => { const st = $("#dlgClass").classList.contains("only-st"); $("#dlgClass").classList.remove("only-st"); $("#clsTitle").textContent = "Modifier la classe"; $("#clsDone").textContent = "Terminé"; renderAll(); if(st){ showHome(); homeSel = CLS.current; renderHome(); } else if(!$("#home").hidden) renderHome(); });

/* Sauvegarde : événements et démarrage */
["#eW","#eL","#eCW","#eCL"].forEach(sel => $(sel).addEventListener("change", editPreview));
["#eSW","#eSL"].forEach(sel => $(sel).addEventListener("input", editPreview));
$("#eSwap").addEventListener("click", () => { const a = $("#eW").value; $("#eW").value = $("#eL").value; $("#eL").value = a; editPreview(); });
$("#eSave").addEventListener("click", saveEdit);
$("#eDel").addEventListener("click", () => { if(!confirm("Supprimer ce match ? Les points des deux joueurs seront retirés.")) return; snapshot("Avant suppression d’un match"); S.matches = S.matches.filter(m => m.id !== editId); dropBadgesOf(editId); save(); $("#dlgEdit").close(); renderAll(); toast("Match supprimé"); });
$("#saveCfg").addEventListener("click", e => {
  const b = e.target.closest("[data-sv],[data-snapi]"); if(!b) return;
  if(b.dataset.sv === "open") openDoc();
  else if(b.dataset.sv === "save") saveDoc();
  else if(b.dataset.sv === "saveas") saveAsDoc();
  else if(b.dataset.sv === "dlcopy") dlBundle();
  else if(b.dataset.sv === "snapnow"){ snapshot("Point créé manuellement"); renderSaveCfg(); toast("Point de restauration créé"); }
  else if(b.dataset.snapi !== undefined){
    const s = loadSnaps()[Number(b.dataset.snapi)]; if(!s) return;
    if(!confirm(`Revenir à l’état du ${new Date(s.ts).toLocaleString("fr-FR")} (${s.n} élèves, ${s.m} matchs) ? L’état actuel est conservé dans un nouveau point de restauration.`)) return;
    snapshot("Avant restauration d’un point"); S = JSON.parse(s.data); migrate(); save(); renderAll(); toast("Point de restauration rétabli");
  }
});
$("#saveCfg").addEventListener("change", e => { if(e.target.dataset.sv === "dl"){ S.settings.dlOnSeance = e.target.checked; save(); } });
$("footer").addEventListener("click", e => { if(e.target.closest("#btnReact")) reactivateFile(); });
$("#pmList").addEventListener("click", e => {
  if(!unlocked) return;
  const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
  if(ed) openEdit(ed.dataset.edit); else if(del) deleteMatch(del.dataset.del);
});
$("#pmSeance").addEventListener("change", renderProfMatches);
$("#pmSearch").addEventListener("input", renderProfMatches);
try { if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch(e){}
initClasses();
$("#btnHome").addEventListener("click", () => { save(); showHome(); });
$("#homeClasses").addEventListener("click", e => {
  const d = e.target.closest("[data-del-cid]"); if(d){ const id = d.dataset.delCid; withPin(() => deleteClassById(id)); return; }
  const ed = e.target.closest("[data-edit-cid]"); if(ed){ const id = ed.dataset.editCid; withPin(() => openClassDlg(id)); return; }
  const b = e.target.closest("[data-cid]"); if(!b) return; homeSel = b.dataset.cid; homeArch = false; renderHome();
});
$("#homeActions").addEventListener("click", e => {
  if(e.target.closest("[data-epi]")){ if(window.EPI) withPin(() => EPI.open()); return; }
  const ap = e.target.closest("[data-act-pick]"); if(ap){ homeArch = false; homeAct = ap.dataset.actPick; try { EPSStore.setItem("eps.act", homeAct); } catch(_){} renderHome(); return; }
  const b = e.target.closest("[data-home]"); if(!b || !homeSel) return;
  if(b.dataset.home === "arch-del"){ const id = homeSel, a = b.dataset.a, k = b.dataset.id; withPin(() => { if(a === "badminton"){ if(!badOp(id, k, "del")) return; } else { if(!confirm("Supprimer définitivement cette séance et tout ce qui y a été noté ?")) return; const M = window[SM_M[a]]; if(M && M.sop) M.sop(id, k, "del"); } toast("🗑 Séance supprimée"); renderHome(); }); return; }
  if(b.dataset.home === "arch-re"){ const id = homeSel, a = b.dataset.a, k = b.dataset.id; withPin(() => {
      if(a === "badminton"){ enterClass(id); const se = S.seances.find(x => x.n === +k); if(se) delete se.closed; S.badStarted = true; save(); closeHome(); goView("classement"); toast(`↩ Séance ${k} réactivée`); return; }
      const M = window[SM_M[a]]; if(!M) return; if(M.sop) M.sop(id, k, "reopen"); closeHome(); if(a === "escalade") M.start(id, "archive", false, k); else M.start(id, "archive", k); toast("↩ Séance réactivée : tu peux la poursuivre"); }); return; }
  if(b.dataset.home === "mus-arch" && window.MUSC){ const id = homeSel; closeHome(); MUSC.start(id, "archive", b.dataset.sid); return; }
  if(b.dataset.home === "acro-arch" && window.ACRO){ const id = homeSel; closeHome(); ACRO.start(id, "archive", b.dataset.sid); return; }
  if(b.dataset.home === "arch"){ homeArch = !homeArch; renderHome(); return; }
  if(b.dataset.home.startsWith("acro-")){ if(!window.ACRO) return; const id = homeSel; closeHome(); ACRO.start(id, b.dataset.home === "acro-new" ? "new" : "continue"); return; }
  if(b.dataset.home.startsWith("mus-")){ if(!window.MUSC) return; const id = homeSel; closeHome(); MUSC.start(id, b.dataset.home === "mus-new" ? "new" : "continue"); return; }
  if(b.dataset.home === "arch"){ homeArch = !homeArch; renderHome(); return; }
  if(b.dataset.home === "atp-arch"){ const n = Number(b.dataset.n); enterClass(homeSel); closeHome(); goView("historique"); const sel = $("#histSeance"); if(sel){ sel.value = String(n); renderHist(); } toast(`Séance ${n} : ${unlocked ? "« Corriger » pour modifier un résultat" : "déverrouille l’espace enseignant pour corriger"}`); return; }
  if(b.dataset.home === "esc-arch"){ const id = homeSel; closeHome(); ESC.start(id, "archive", false, b.dataset.sid); return; }
  if(b.dataset.home.startsWith("esc-")){ if(!window.ESC) return; const k = !!($("#escKiosk") || {}).checked; const id = homeSel; closeHome(); ESC.start(id, b.dataset.home === "esc-new" ? "new" : "continue", k); return; }
  if(b.dataset.home === "open"){ openStudentsDlg(homeSel); return; }
  if(b.dataset.home === "delseance"){ const id = homeSel; withPin(() => { enterClass(id); if(deleteCurrentSeance()){ renderAll(); renderHome(); } }); return; }
  enterClass(homeSel);
  const act = b.dataset.home;
  if(act === "start1"){ S.badStarted = true; const se0 = S.seances.find(x => x.n === S.seance); if(se0) se0.date = today(); save(); const id0 = CLS.current; setTimeout(() => { if(window.EPS_ROLL) EPS_ROLL(id0, "Badminton · séance 1", true); }, 450); }
  if(act === "new"){ S.badStarted = true; startNewSeance(); }
  if(act === "continue"){ S.badStarted = true; const sc = S.seances.find(x => x.n === S.seance); if(sc && sc.closed) delete sc.closed; save(); }
  if(act === "continue"){ const se = S.seances.find(x => x.n === S.seance); if(se && !S.matches.some(m => m.seance === S.seance) && se.date !== today()){ se.date = today(); save(); } }
  closeHome();
  if(act === "open"){ goView("prof"); } else { goView("classement"); epsGuide("badminton", (currentClass()||{}).id + "_" + S.seance, "Séance de badminton : comment ça marche", ["Trouve ton nom dans le classement.", "Après ton match, touche <b>＋ Ajouter un match</b> : choisis ton adversaire et le score.", "Regarde ta place et tes médailles évoluer 🏅."]); if(act === "continue") toast(`${currentClass().name} : séance ${S.seance}`); }
});
$("#homeNew").addEventListener("click", () => { const go = () => { $("#homeNewForm").hidden = false; $("#homeNewName").focus(); }; (CLS.pin && !unlocked) ? askPin(go) : go(); });
function homeCreate(){
  const nm = $("#homeNewName").value.trim(); if(!nm) return;
  if(CLS.list.some(c => c.name.toLowerCase() === nm.toLowerCase())){ toast("Une classe porte déjà ce nom"); return; }
  if(CLS.current) save();
  homeSel = createClass(nm); $("#homeNewName").value = ""; $("#homeNewForm").hidden = true; renderHome();
}
$("#homeNewOk").addEventListener("click", homeCreate);
$("#homeNewName").addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); homeCreate(); } });
$("#homeDemo").addEventListener("click", () => { const id = createClass("Classe démo"); switchClass(id); loadDemo(); homeSel = id; renderHome(); });
$("#setClass").addEventListener("change", e => { const c = currentClass(), v = e.target.value.trim(); if(c && v){ c.name = v; saveIndex(); renderAll(); } });
$("#btnExportAll").addEventListener("click", () => saveFile("Galaxie EPS SC.json", JSON.stringify(bundle(), null, 1), "application/json"));
if(fsSupported) (async () => { try { docLast = await idbGet("fileHandle"); } catch(e){} renderHomeSave(); saveStatus(); })();

