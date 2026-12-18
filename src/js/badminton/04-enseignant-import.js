/* ==================== Espace enseignant ==================== */
function renderProf(){
  const st = S.settings;
  $("#initTop").value = st.initTop; $("#initStep").value = st.initStep;
  // élèves
  const C = compute();
  const list = S.players.slice().sort((a,b) => (b.init - a.init) || fullName(a).localeCompare(fullName(b),"fr"));
  $("#tblPlayers").innerHTML = `<thead><tr><th>Départ</th><th>Nom</th><th>Prénom</th><th>Sexe</th><th>Naissance</th><th>Classe</th><th>Pts initiaux</th><th>✏️ Total actuel</th><th>Actif</th><th></th></tr></thead><tbody>${list.map((p,i) => `<tr data-pid="${p.id}">
    <td style="white-space:nowrap"><button class="mini" data-mv="-1" aria-label="Monter" ${i===0?"disabled":""}>▲</button> <button class="mini" data-mv="1" aria-label="Descendre" ${i===list.length-1?"disabled":""}>▼</button></td>
    <td><input type="text" data-f="nom" value="${esc(p.nom)}"></td><td><input type="text" data-f="prenom" value="${esc(p.prenom)}"></td>
    <td><select data-f="sexe"><option value=""></option><option ${p.sexe==="F"?"selected":""}>F</option><option ${p.sexe==="G"?"selected":""}>G</option></select></td>
    <td><input type="date" data-f="naissance" value="${esc(p.naissance||"")}" style="min-width:140px"></td>
    <td><input type="text" data-f="classe" value="${esc(p.classe||"")}" style="width:80px"></td>
    <td><input type="number" data-f="init" value="${p.init}" style="width:80px"></td>
    <td><input type="number" step="any" data-tot="${p.id}" value="${Math.round(C.pts[p.id] * 100) / 100}" style="width:90px;font-weight:800" aria-label="Total de points de ${esc(fullName(p))}" title="Modifier directement le total de points"></td>
    <td><input type="checkbox" data-f="active" ${p.active!==false?"checked":""} aria-label="Actif"></td>
    <td><button class="mini" data-delp="${p.id}">Retirer</button></td></tr>`).join("")}</tbody>`;
  if(!list.length) $("#tblPlayers").innerHTML = `<tr><td class="empty">Aucun élève. Importez un fichier Excel ou ajoutez les élèves un par un.</td></tr>`;
  // barème
  $("#tblBareme").innerHTML = `<thead><tr><th>Écart à partir de</th><th>jusqu’à</th><th>Points vainqueur</th><th>Points perdant</th><th></th></tr></thead><tbody>${baremeRows().map((t,i) => `<tr data-bi="${i}">
    <td><input type="number" data-b="min" value="${t.min}"></td><td>${t.max === null ? "et plus" : t.max}</td>
    <td><input type="number" data-b="win" value="${t.win}"></td><td><input type="number" data-b="lose" value="${t.lose}"></td>
    <td><button class="mini" data-bdel="${i}">Supprimer</button></td></tr>`).join("")}</tbody>`;
  renderPtsCfg();
  renderSim();
  // séances
  $("#tblSeances").innerHTML = `<thead><tr><th>Séance</th><th>Date</th><th>Matchs</th><th></th></tr></thead><tbody>${S.seances.slice().reverse().map(s => `<tr><td><b>${s.n}</b>${s.n===S.seance?" (en cours)":""}</td><td>${frDate(s.date)}</td><td>${S.matches.filter(m => m.seance===s.n).length}</td><td><button class="mini" data-snap="${s.n}">Classement de fin de séance</button></td></tr>`).join("")}</tbody>`;
  // réglages
  $("#setClass").value = currentClass() ? currentClass().name : "";
  $("#setTitle").value = st.title; $("#setSport").value = st.sport; $("#setGap").value = st.refuseGap; $$("[data-objq]").forEach(el => el.value = badObjBonus()[+el.dataset.objq]); $("#setObjM").value = st.objM ?? 4; $("#setObjC").value = st.objC ?? 2;
  $("#setOne").value = st.onePerSeance ? "1" : "0"; $("#setTheme").value = st.theme || ""; $("#setRules").value = rulesText();
  renderSaveCfg();
  renderProfMatches();
}
/* total de points fixé par l’enseignant : enregistré comme une correction (bonus ou malus) visible et annulable dans la fiche */
function setTotal(pid, val){
  const p = P(pid), v = parseFloat(String(val).replace(",", ".")); if(!p) return;
  const r2 = x => Math.round(x * 100) / 100, old = r2(compute().pts[pid]);
  if(!Number.isFinite(v)){ renderProf(); toast("Indique un nombre de points"); return; }
  if(r2(v) === old){ renderProf(); return; }
  S.events = S.events || [];
  const lastM = S.matches.reduce((a, m) => Math.max(a, m.ts || 0), 0);
  let ev = S.events.find(e => e.kind === "total" && e.pid === pid && e.seance === S.seance && e.ts > lastM);
  if(!ev){ ev = {id:uid(), ts:Date.now(), seance:S.seance, pid, pts:0, kind:"total", reason:"Total modifié par l’enseignant"}; S.events.push(ev); }
  // un badge gagné au passage change le total : on recale pour tomber sur le nombre demandé
  for(let k = 0; k < 6; k++){ const d = r2(v - compute().pts[pid]); if(d) ev.pts = r2(ev.pts + d); const b = syncBadges(compute(), null); if(!d && !b) break; }
  if(!ev.pts) S.events = S.events.filter(e => e !== ev);
  save(); renderAll(); toast(`${fullName(p)} : ${old} → ${r2(compute().pts[pid])} points`);
}
/* remise à niveau de toute la classe en cours de cycle : une correction « reset » par élève, visible dans sa fiche */
function resetAll(val){
  const v = parseFloat(String(val).replace(",", ".")), L = activePlayers(); if(!Number.isFinite(v) || !L.length){ toast("Indique un nombre de points"); return; }
  if(!confirm(`Remettre les ${L.length} élèves actifs à ${v} point${Math.abs(v) > 1 ? "s" : ""} ?\n\nLes matchs, badges et historiques sont conservés : seuls les totaux repartent de ${v}. Le classement redevient égal pour tous.`)) return;
  const r2 = x => Math.round(x * 100) / 100, ts = Date.now(), E = {}; S.events = S.events || [];
  L.forEach(p => { E[p.id] = {id:uid(), ts, seance:S.seance, pid:p.id, pts:0, kind:"reset", reason:`Points remis à ${v} par l’enseignant`}; S.events.push(E[p.id]); });
  for(let k = 0; k < 6; k++){ const C = compute(); let d = false; L.forEach(p => { const x = r2(v - C.pts[p.id]); if(x){ E[p.id].pts = r2(E[p.id].pts + x); d = true; } }); const b = syncBadges(compute(), null); if(!d && !b) break; }
  S.events = S.events.filter(e => e.kind !== "reset" || e.ts !== ts || e.pts);
  save(); renderAll(); toast(`🔄 Tous les élèves actifs repartent de ${v} point${Math.abs(v) > 1 ? "s" : ""}`);
}
function renderProfMatches(){
  const sel = $("#pmSeance"); if(!sel) return;
  const v = sel.value || "all";
  sel.innerHTML = `<option value="all">Toutes les séances</option>` + S.seances.map(s => `<option value="${s.n}">Séance ${s.n} (${frDate(s.date)})</option>`).join("");
  sel.value = [...sel.options].some(o => o.value === v) ? v : "all";
  const q = ($("#pmSearch").value || "").trim().toLowerCase();
  const list = S.matches.filter(m => (sel.value === "all" || m.seance === Number(sel.value)) && (!q || fullName(P(m.w)).toLowerCase().includes(q) || fullName(P(m.l)).toLowerCase().includes(q))).slice().reverse();
  $("#pmLead").textContent = `${list.length} match${list.length > 1 ? "s" : ""}`;
  $("#pmList").innerHTML = list.length ? `<table class="t"><thead><tr><th>Séance</th><th>Date</th><th>Vainqueur</th><th></th><th>Perdant</th><th></th><th>Score</th><th></th></tr></thead><tbody>${list.map(m => `<tr>
    <td>${m.seance}</td><td>${new Date(m.ts).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</td>
    <td><b>${esc(fullName(P(m.w)))}</b>${coachTag(m.cw, m.cwPts)}</td><td class="res-w">${sign(m.wPts)}</td>
    <td>${esc(fullName(P(m.l)))}${coachTag(m.cl, m.clPts)}</td><td class="res-l">${sign(m.lPts)}</td><td>${esc(m.score || "–")}</td>
    <td style="white-space:nowrap"><button class="mini" data-edit="${m.id}">✏️ Corriger</button> <button class="mini" data-del="${m.id}">🗑️ Supprimer</button></td></tr>`).join("")}</tbody></table>` : `<div class="empty">Aucun match.</div>`;
}
function deleteMatch(id){
  if(!confirm("Supprimer ce match ? Les points des deux joueurs seront retirés.")) return;
  snapshot("Avant suppression d’un match");
  S.matches = S.matches.filter(m => m.id !== id); dropBadgesOf(id); save(); renderAll(); toast("Match supprimé");
}
function renderPtsCfg(){
  const c = S.settings.pts;
  $$("#s-bareme [data-p]").forEach(el => { const v = c[el.dataset.p]; if(el.type === "checkbox") el.checked = !!v; else el.value = v; });
  $$("#s-bareme .cfg[data-c]").forEach(el => el.classList.toggle("disabled", !c[el.dataset.c]));
  $("#pProg").hidden = c.mode !== "progressif"; $("#pGrid").hidden = c.mode !== "paliers";
  $("#pModeHelp").textContent = c.mode === "progressif" ? "Gain = base + écart × bonus, arrondi, borné entre le minimum et le maximum. Chaque place d’écart compte, sans effet de palier." : "Le gain dépend de la tranche dans laquelle tombe l’écart, comme dans la fiche Excel d’origine.";
  const diffs = [-20,-15,-10,-5,0,5,10,15,20], g = diffs.map(d => rawGain(d).win), mx = Math.max(1, ...g.map(Math.abs));
  $("#barBars").innerHTML = g.map(v => `<div style="height:${Math.abs(v)/mx*100}%"><span>${sign(v)}</span></div>`).join("");
  $("#barAxis").innerHTML = diffs.map(d => `<span>${d > 0 ? "+" + d : d}</span>`).join("");
  $$("#presets .chip").forEach(b => { const pr = PRESETS[b.dataset.preset]; b.setAttribute("aria-pressed", Object.keys(pr).every(k => String(pr[k]) === String(c[k]))); });
}
function renderSim(){
  const w = numVal("#simW"), l = numVal("#simL"), sw = numVal("#simSW"), sl = numVal("#simSL"), n = numVal("#simN") || 24;
  if(!w || !l || w === l){ $("#simOut").textContent = ""; return; }
  const k = calcPoints(w, l, n, sw, sl, 0, 0);
  $("#simOut").innerHTML = `<div class="line">Le ${ord(w)} bat le ${ord(l)}${sw != null && sl != null ? " " + sw + "-" + sl : ""} : écart de <b>${k.d > 0 ? "+" + k.d : k.d}</b>.</div>
   <div class="line"><span class="pp up-t">Vainqueur ${sign(k.win)}</span> · <span class="pp down-t">Perdant ${sign(k.lose)}</span></div>
   <div class="detail">Vainqueur : ${detTxt(k.wd)}<br>Perdant : ${detTxt(k.ld)}</div>`;
}
function snapshotAt(n){
  const pts = {}; S.players.forEach(p => pts[p.id] = Number(p.init)||0);
  for(const m of S.matches){ if(m.seance > n) break; if(pts[m.w]===undefined||pts[m.l]===undefined) continue; pts[m.w]+=m.wPts; pts[m.l]+=m.lPts; if(m.cw && pts[m.cw]!==undefined) pts[m.cw]+=m.cwPts||0; if(m.cl && pts[m.cl]!==undefined) pts[m.cl]+=m.clPts||0; }
  const r = rankMap(pts);
  return activePlayers().sort((a,b) => r[a.id]-r[b.id]).map(p => ({p, r:r[p.id], pts:pts[p.id]}));
}

/* ==================== Navigation ==================== */
function goView(v, animate){
  if(v === "prof" && !unlocked){ askPin(); return; }
  $$("nav.tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.v === v));
  { const bf = $("#btnFull"); if(bf) bf.hidden = v !== "classement"; }
  $$(".view").forEach(s => s.classList.toggle("on", s.id === "v-"+v));
  renderAll(animate);
  if(v !== "classement") window.scrollTo({top:0});
}
function current(){ return ($(".view.on")||{}).id?.slice(2); }
function renderAll(animate){
  if(syncBadges(compute(), null)) save();
  const st = S.settings;
  $("#tTitle").textContent = (!st.title || st.title === "Tournoi ATP") ? "Badminton" : st.title;
  $("#tClass").textContent = currentClass() ? (currentClass().emo ? currentClass().emo + " " : "") + currentClass().name : ""; $("#tClass").hidden = !currentClass();
  $("#tSport").textContent = st.sport || ""; $("#tSport").hidden = !st.sport || $("#tTitle").textContent === st.sport;
  $("#tSeance").textContent = S.seance; { const se = S.seances.find(x => x.n === S.seance); const bc = $("#btnCloseSeance"); if(bc) bc.hidden = !!(se && se.closed) || !(S.badStarted || S.matches.length || S.seance > 1); }
  if(window.EPS_LOOK) EPS_LOOK();
  $("#tabProf").hidden = false; $("#tabProf").textContent = (unlocked ? "" : "🔒 ") + "⚙️ Espace enseignant";
  $("#btnLock").textContent = unlocked ? "🔓 Enseignant déverrouillé" : "🔒 Enseignant"; $("#btnLock").classList.toggle("on", unlocked);
  $("#btnLock").title = unlocked ? "Ouvrir l’espace enseignant" : "Espace réservé à l’enseignant : un code est demandé";
  $("#btnHeadRelock").hidden = !unlocked;
  $("#footInfo").textContent = `${S.players.length} élèves · ${S.matches.length} matchs`;
  saveStatus();
  fillSelects();
  const v = current();
  if(v === "classement") renderBoard(animate);
  if(v === "defi") openDuelTab();
  if(v === "fiche") renderFiche();
  if(v === "medailles") renderMedals();
  if(v === "historique") renderHist();
  if(v === "reglement") renderReglement();
  if(v === "prof") renderProf();
}

/* ==================== Code enseignant ==================== */
let pinThen = null;
function askPin(then){
  pinThen = typeof then === "function" ? then : null;
  const d = $("#dlgPin"); $("#pinInput").value = ""; $("#pinErr").textContent = "";
  $("#pinMsg").textContent = CLS.pin ? "Saisissez le code enseignant." : "Première ouverture : choisissez un code enseignant (4 caractères minimum). Il protège le barème, la liste des élèves et la suppression des matchs.";
  d.showModal(); setTimeout(() => $("#pinInput").focus(), 50);
}
function pinOk(){
  const v = $("#pinInput").value;
  if(!CLS.pin){
    if(v.length < 4){ $("#pinErr").textContent = "Le code doit faire au moins 4 caractères."; return; }
    CLS.pin = v; saveIndex();
  } else if(v !== CLS.pin){ $("#pinErr").textContent = "Code incorrect."; $("#pinInput").select(); return; }
  unlocked = true; $("#dlgPin").close(); if(pinThen){ const f = pinThen; pinThen = null; f(); } else goView("prof"); toast("Espace enseignant déverrouillé");
}

/* ==================== Import Excel ==================== */
const FIELDS = [
  {k:"nom", l:"Nom", re:/^(nom|name|nom de famille|last)/i, req:true},
  {k:"prenom", l:"Prénom", re:/pr[ée]nom|first/i},
  {k:"sexe", l:"Sexe", re:/sexe|genre|sex|^f\/?g$|^g\/?f$/i},
  {k:"naissance", l:"Date de naissance", re:/naiss|n[ée]\(?e?\)? le|date|birth|ddn/i},
  {k:"classe", l:"Classe", re:/classe|div|groupe|class/i},
  {k:"rang", l:"Rang initial", re:/^rang|place|class(e)?ment|rank/i},
  {k:"points", l:"Points initiaux", re:/point|pts|score/i}
];
let IMP = {rows:[], map:{}, wb:null};
function colName(i){ let s = ""; i++; while(i){ const r = (i-1)%26; s = String.fromCharCode(65+r) + s; i = Math.floor((i-1)/26); } return s; }
function parseCSV(text){
  const first = text.split(/\r?\n/)[0] || ""; const sep = (first.match(/;/g)||[]).length >= (first.match(/,/g)||[]).length ? ";" : (first.includes("\t") ? "\t" : ",");
  const rows = []; let row = [], cur = "", q = false;
  for(let i=0;i<text.length;i++){ const c = text[i];
    if(q){ if(c === '"' && text[i+1] === '"'){ cur += '"'; i++; } else if(c === '"') q = false; else cur += c; }
    else if(c === '"') q = true; else if(c === sep){ row.push(cur); cur = ""; } else if(c === "\n"){ row.push(cur.replace(/\r$/,"")); rows.push(row); row = []; cur = ""; } else cur += c; }
  if(cur || row.length){ row.push(cur); rows.push(row); }
  return rows;
}
async function readImportFile(file){
  IMP = {rows:[], map:{}, wb:null};
  $("#impSheetWrap").hidden = true;
  const isCsv = /\.(csv|txt)$/i.test(file.name);
  try {
    if(isCsv){ IMP.rows = parseCSV(await file.text()); }
    else {
      if(typeof XLSX === "undefined"){ $("#impPreview").innerHTML = `<div class="warnbox">Le module Excel n’a pas pu démarrer. Enregistrez votre fichier au format CSV depuis Excel puis importez-le.</div>`; return; }
      const wb = XLSX.read(await file.arrayBuffer(), {type:"array", cellDates:true});
      IMP.wb = wb;
      if(wb.SheetNames.length > 1){ $("#impSheet").innerHTML = wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join(""); $("#impSheetWrap").hidden = false; }
      loadSheet(wb.SheetNames[0]); return;
    }
  } catch(e){ $("#impPreview").innerHTML = `<div class="warnbox">Ce fichier n’a pas pu être lu (${esc(e.message)}). Vérifiez qu’il s’agit bien d’un tableau Excel ou CSV.</div>`; return; }
  afterRows();
}
function loadSheet(name){
  const ws = IMP.wb.Sheets[name];
  IMP.rows = XLSX.utils.sheet_to_json(ws, {header:1, raw:true, defval:""});
  afterRows();
}
function afterRows(){
  IMP.rows = IMP.rows.filter(r => r.some(c => String(c).trim() !== ""));
  // détection des en-têtes sur la première ligne
  const head = (IMP.rows[0]||[]).map(c => String(c).trim());
  const hasHead = head.some(h => FIELDS.some(f => f.re.test(h)));
  $("#impStart").value = hasHead ? 2 : 1;
  IMP.map = {};
  if(hasHead){ for(const f of FIELDS){ const i = head.findIndex((h, j) => f.re.test(h) && !Object.values(IMP.map).includes(j)); if(i >= 0) IMP.map[f.k] = i; } }
  else { IMP.map.nom = 0; if((IMP.rows[0]||[]).length > 1) IMP.map.prenom = 1; }
  if(IMP.map.classe !== undefined && new Set(importRows().map(r => r.classe).filter(Boolean)).size >= 2) $("#impMode").value = "split";
  renderImport();
}
function cellToDate(v){
  if(v instanceof Date && !isNaN(v)) { const d = new Date(v.getTime() - v.getTimezoneOffset()*60000); return d.toISOString().slice(0,10); }
  if(typeof v === "number" && v > 1000 && v < 80000){ const d = new Date(Math.round((v - 25569) * 86400000)); return d.toISOString().slice(0,10); }
  const s = String(v).trim(); let m;
  if((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/))){ let y = Number(m[3]); if(y < 100) y += y > 30 ? 1900 : 2000; return `${y}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`; }
  if((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  return "";
}
function normSexe(v){ const s = String(v).trim().toLowerCase(); if(!s) return ""; if(/^(f|fille|féminin|feminin|femme|w)/.test(s)) return "F"; if(/^(g|m|h|garçon|garcon|masculin|homme)/.test(s)) return "G"; return ""; }
function cellText(v){ return v instanceof Date ? frDate(cellToDate(v)) : String(v); }
/* ---------- nettoyage des noms importés ---------- */
const GHOST_RE = /^(noms?|pr[ée]noms?|nom (et )?pr[ée]noms?|nom\s*-\s*pr[ée]nom|[ée]l[èe]ves?|date de naissance|naissance|n[ée]\(e\) le|sexe|genre|classe|division|identifiant)$/i;
function isGhostRow(nom, prenom, naissance){ const n = String(nom || "").trim(), p = String(prenom || "").trim(), d = String(naissance || "").trim();
  return !n && !p || GHOST_RE.test(n) || GHOST_RE.test(n + " " + p) || /^[ée]dit[ée] le/i.test(n) || /^date de naissance$/i.test(d) || /^(total|effectif)\b/i.test(n); }
function titleCase(w){ return String(w).toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); }
function splitNomPrenom(nom, prenom){ nom = String(nom || "").trim().replace(/\s+/g, " "); prenom = String(prenom || "").trim();
  if(prenom || !nom.includes(" ")) return {nom, prenom};
  const parts = nom.split(" "); const isUp = w => w === w.toUpperCase() && /\p{Lu}/u.test(w); const up = parts.filter(isUp);
  if(up.length && up.length < parts.length) return {nom:up.join(" "), prenom:parts.filter(w => !isUp(w)).join(" ")};
  if(up.length === parts.length && parts.length >= 2) return {nom:parts.slice(0, -1).join(" "), prenom:titleCase(parts[parts.length - 1])};
  return {nom, prenom}; }
const personKey = (nom, prenom) => (String(nom || "") + "|" + String(prenom || "")).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z|]/g, "");
function importRows(){
  const start = Math.max(1, Number($("#impStart").value)||1) - 1;
  return IMP.rows.slice(start).map(r => {
    const g = k => IMP.map[k] === undefined ? "" : r[IMP.map[k]];
    let nom = String(g("nom")).trim(), prenom = String(g("prenom")).trim();
    if(IMP.map.prenom === undefined && nom.includes(" ")){ /* « NOM Prénom » dans une seule colonne */
      const parts = nom.split(/\s+/); const up = parts.filter(w => w === w.toUpperCase() && /[A-Z]/.test(w));
      if(up.length && up.length < parts.length){ nom = up.join(" "); prenom = parts.filter(w => !up.includes(w)).join(" "); }
    }
    if(isGhostRow(nom, prenom, g("naissance"))) return null;
    ({nom, prenom} = splitNomPrenom(nom, prenom));
    return {nom, prenom, sexe:normSexe(g("sexe")), naissance:cellToDate(g("naissance")), classe:String(g("classe")).trim(), rang:Number(g("rang"))||null, points:g("points")===""?null:Number(g("points"))};
  }).filter(x => x && x.nom).filter((x, i, a) => a.findIndex(y => personKey(y.nom, y.prenom) === personKey(x.nom, x.prenom) && (y.classe || "") === (x.classe || "")) === i);
}
function renderImport(){
  const rows = IMP.rows; if(!rows.length){ $("#impPreview").innerHTML = `<div class="warnbox">Le fichier ne contient aucune ligne.</div>`; return; }
  const ncol = Math.max(...rows.slice(0,8).map(r => r.length));
  const start = Math.max(1, Number($("#impStart").value)||1);
  const mappedCols = Object.values(IMP.map);
  const revMap = {}; for(const f of FIELDS) if(IMP.map[f.k] !== undefined) revMap[IMP.map[f.k]] = f.l;
  $("#impPreview").innerHTML = `<h3>Aperçu des 5 premières lignes</h3><div class="tw"><table class="preview5"><thead><tr><th>Ligne</th>${Array.from({length:ncol},(_,i) => `<th class="${mappedCols.includes(i)?"mapped":""}">${colName(i)}${revMap[i] ? " · "+esc(revMap[i]) : ""}</th>`).join("")}</tr></thead>
    <tbody>${rows.slice(0,5).map((r,ri) => `<tr class="${ri < start-1 ? "hdr" : ""}"><td>${ri+1}</td>${Array.from({length:ncol},(_,i) => `<td>${esc(cellText(r[i] ?? ""))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const head = start > 1 ? rows[start-2] || [] : [];
  const colOpts = sel => `<option value="">(aucune)</option>` + Array.from({length:ncol},(_,i) => `<option value="${i}" ${sel===i?"selected":""}>Colonne ${colName(i)}${head[i] ? " – "+esc(String(head[i]).slice(0,22)) : ""}</option>`).join("");
  $("#impMap").innerHTML = `<h3 style="margin-top:14px">Quelle colonne contient…</h3><div class="map-grid">${FIELDS.map(f => `<div><label class="f" for="map-${f.k}">${f.l}${f.req?" *":""}</label><select id="map-${f.k}" data-map="${f.k}">${colOpts(IMP.map[f.k])}</select></div>`).join("")}</div>`;
  $("#impOpts").hidden = false;
  const ir = importRows(), n = ir.length, split = $("#impMode").value === "split";
  const groups = [...new Set(ir.map(r => r.classe || "Sans classe"))].sort((a,b) => a.localeCompare(b, "fr", {numeric:true}));
  $("#impCount").textContent = IMP.map.nom === undefined ? "Indiquez la colonne du nom." : split ? (IMP.map.classe === undefined ? "Indiquez la colonne de la classe pour répartir les élèves." : `${n} élèves répartis dans ${groups.length} classe${groups.length>1?"s":""} : ${groups.join(", ")}`) : `${n} élève${n>1?"s":""} à importer dans la classe ${currentClass() ? currentClass().name : ""}`;
  $("#btnDoImport").disabled = IMP.map.nom === undefined || !n || (split && IMP.map.classe === undefined);
}
function orderRows(rows, init){ const o = rows.slice(); if(init === "rank") o.sort((a,b) => (a.rang ?? 9999) - (b.rang ?? 9999)); if(init === "points") o.sort((a,b) => (b.points ?? -9999) - (a.points ?? -9999)); return o; }
function makePlayer(r, idx, init, st){ const top = Number(st.initTop) || 50, step = Number(st.initStep) || 0; const pts = init === "equal" ? top : init === "points" && r.points !== null ? r.points : top - idx * step; return {id:uid(), nom:r.nom, prenom:r.prenom, sexe:r.sexe, naissance:r.naissance, classe:r.classe, init:pts, active:true}; }
const samePerson = (p, r) => (p.nom || "").toLowerCase() === (r.nom || "").toLowerCase() && (p.prenom || "").toLowerCase() === (r.prenom || "").toLowerCase();
function doImport(){
  const rows = importRows(); if(!rows.length) return;
  const mode = $("#impMode").value, init = $("#impInit").value;
  if(mode === "split") return importSplit(rows, init);
  if(mode === "replace" && S.matches.length && !confirm("Remplacer la liste efface aussi les matchs déjà saisis. Continuer ?")) return;
  snapshot("Avant import Excel");
  if(mode === "replace"){ S.players = []; S.matches = []; S.badges = {}; }
  const offset = mode === "add" ? S.players.length : 0; const have = new Set(mode === "add" ? S.players.map(p => personKey(p.nom, p.prenom)) : []); let dup = 0;
  orderRows(rows, init).filter(r => { if(have.has(personKey(r.nom, r.prenom))){ dup++; return false; } return true; }).forEach((r, i) => S.players.push(makePlayer(r, i + offset, init, S.settings)));
  save(); $("#dlgImport").close(); toast(`${rows.length - dup} élève${rows.length - dup > 1 ? "s" : ""} importé${rows.length - dup > 1 ? "s" : ""}${dup ? ` · ${dup} déjà présent${dup > 1 ? "s" : ""}, ignoré${dup > 1 ? "s" : ""}` : ""}`); renderAll(); if($("#dlgClass").open) renderClassDlg();
}
function importSplit(rows, init){
  if(IMP.map.classe === undefined){ toast("Indiquez la colonne qui contient la classe"); return; }
  snapshot("Avant import Excel"); save();
  const groups = {}; rows.forEach(r => { const k = (r.classe || "Sans classe").trim(); (groups[k] = groups[k] || []).push(r); });
  const names = Object.keys(groups).sort((a,b) => a.localeCompare(b, "fr", {numeric:true}));
  const cur = currentClass(), curEmpty = cur && !S.players.length && !S.matches.length;
  let added = 0, firstId = null;
  for(const nm of names){
    let c = CLS.list.find(x => x.name.toLowerCase() === nm.toLowerCase());
    if(!c){ const id = createClass(nm); c = CLS.list.find(x => x.id === id); }
    const data = c.id === CLS.current ? S : (loadClass(c.id) || fresh());
    const nouveaux = orderRows(groups[nm], init).filter(r => !data.players.some(p => samePerson(p, r)));
    const off = data.players.length;
    nouveaux.forEach((r, i) => data.players.push(makePlayer(r, off + i, init, data.settings)));
    added += nouveaux.length;
    if(c.id === CLS.current) save(); else writeClass(c.id, data);
    if(!firstId) firstId = c.id;
  }
  if(curEmpty && !names.some(n => n.toLowerCase() === cur.name.toLowerCase())){ EPSStore.removeItem(CPRE + cur.id); CLS.list = CLS.list.filter(x => x.id !== cur.id); CLS.current = null; saveIndex(); }
  switchClass(firstId);
  $("#dlgImport").close(); renderAll(); if($("#dlgClass").open){ $("#clsName").value = currentClass() ? currentClass().name : ""; renderClassDlg(); }
  toast(`${added} élèves répartis dans ${names.length} classe${names.length>1?"s":""} : ${names.join(", ")}`);
}

