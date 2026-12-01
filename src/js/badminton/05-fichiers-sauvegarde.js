/* ==================== Fichiers (sauvegarde / export) ==================== */
async function saveFile(filename, data, mime){
  if(/\.json$/i.test(filename)){ if(!confirm(`⚠️ Sauvegarde « ${filename} »\n\nLe fichier précédent sera remplacé par le nouveau : tu n’auras qu’un seul fichier de sauvegarde.\n\nContinuer ?`)) return;
    if(fsSupported){ try { const h = await window.showSaveFilePicker({suggestedName:filename, types:[{description:"Sauvegarde Galaxie EPS SC", accept:{"application/json":[".json"]}}]}); const w = await h.createWritable(); await w.write(data); await w.close(); toast("✅ Sauvegarde enregistrée : " + h.name); return; } catch(e){ if(e && e.name === "AbortError") return; } } }
  try {
    if(window.claude && typeof window.claude.use === "function"){
      const dl = await window.claude.use("downloads");
      if(dl){ await dl.save({filename, data}); toast("Fichier prêt"); return; }
    }
  } catch(e){ if(e && e.code === "declined") return; }
  try {
    if(matchMedia("(pointer:coarse)").matches && navigator.canShare && typeof File === "function"){
      const f = new File([data instanceof Blob ? data : new Blob([data], {type:mime})], filename, {type:mime || "application/json"});
      if(navigator.canShare({files:[f]})){ try { await navigator.share({files:[f], title:filename}); toast("Sauvegarde envoyée"); return; } catch(e){ if(e && e.name === "AbortError") return; } }
    }
  } catch(e){}
  try {
    const blob = data instanceof Blob ? data : new Blob([data], {type:mime});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch(e){ toast("Le téléchargement n’est pas disponible ici."); }
}
function exportXlsx(){
  if(typeof XLSX === "undefined"){ toast("Le module Excel n’a pas pu démarrer."); return; }
  const C = compute();
  const wb = XLSX.utils.book_new();
  const cl = sortedPlayers(C).map(p => ({"Rang":C.rank[p.id], "Nom":(p.nom||"").toUpperCase(), "Prénom":p.prenom||"", "Sexe":p.sexe||"", "Classe":p.classe||"", "Date de naissance":frDate(p.naissance), "Points":C.pts[p.id], "Points initiaux":p.init, "Rang initial":C.initRank[p.id], "Matchs":C.st[p.id].played, "Victoires":C.st[p.id].wins, "Défaites":C.st[p.id].losses}));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cl), "Classement");
  const ms = S.matches.map(m => ({"Séance":m.seance, "Date":new Date(m.ts).toLocaleString("fr-FR"), "Vainqueur":fullName(P(m.w)), "Rang vainqueur":m.wRank, "Pts vainqueur":m.wPts, "Perdant":fullName(P(m.l)), "Rang perdant":m.lRank, "Pts perdant":m.lPts, "Écart":m.diff, "Score":m.score||"", "Coach vainqueur":m.cw ? fullName(P(m.cw)) : "", "Pts coach vainqueur":m.cw ? m.cwPts : "", "Coach perdant":m.cl ? fullName(P(m.cl)) : "", "Pts coach perdant":m.cl ? m.clPts : ""}));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ms.length ? ms : [{"Séance":""}]), "Matchs");
  for(const s of S.seances){ if(!S.matches.some(m => m.seance === s.n)) continue; XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(snapshotAt(s.n).map(x => ({"Rang":x.r, "Nom":fullName(x.p), "Points":x.pts}))), ("Fin séance " + s.n).slice(0,31)); }
  const out = XLSX.write(wb, {bookType:"xlsx", type:"array"});
  saveFile(`${(S.settings.title||"tournoi").replace(/[^\wÀ-ÿ -]/g,"")} - ${today()}.xlsx`, new Uint8Array(out), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}

/* ==================== Correction d’un match ==================== */
let editId = null;
function replayFrom(start){
  const pts = {}; S.players.forEach(p => pts[p.id] = Number(p.init) || 0);
  const cnt = {}, ccnt = {}, tcnt = {};
  S.matches.forEach((m, idx) => {
    if(pts[m.w] === undefined || pts[m.l] === undefined) return;
    const kw = m.seance + ":" + m.w, kl = m.seance + ":" + m.l, kcw = m.seance + ":" + m.cw, kcl = m.seance + ":" + m.cl;
    if(idx >= start){
      if(m.sw == null && m.score){ const mm = String(m.score).match(/(\d+)\D+(\d+)/); if(mm){ m.sw = Math.max(+mm[1], +mm[2]); m.sl = Math.min(+mm[1], +mm[2]); } }
      const r = rankMap(pts); m.wRank = r[m.w]; m.lRank = r[m.l]; m.diff = m.wRank - m.lRank;
      const k = calcPoints(m.wRank, m.lRank, activePlayers().length, m.sw ?? null, m.sl ?? null, cnt[kw] || 0, cnt[kl] || 0, isPlacement(tcnt[m.w] || 0, tcnt[m.l] || 0));
      m.wPts = k.win; m.lPts = k.lose; m.wDet = k.wd; m.lDet = k.ld;
      m.cwPts = m.cw && pts[m.cw] !== undefined ? calcCoach(true, ccnt[kcw] || 0) : 0;
      m.clPts = m.cl && pts[m.cl] !== undefined ? calcCoach(false, ccnt[kcl] || 0) : 0;
    }
    cnt[kw] = (cnt[kw] || 0) + 1; cnt[kl] = (cnt[kl] || 0) + 1; tcnt[m.w] = (tcnt[m.w] || 0) + 1; tcnt[m.l] = (tcnt[m.l] || 0) + 1;
    if(m.cw) ccnt[kcw] = (ccnt[kcw] || 0) + 1; if(m.cl) ccnt[kcl] = (ccnt[kcl] || 0) + 1;
    pts[m.w] += m.wPts; pts[m.l] += m.lPts;
    if(m.cw && pts[m.cw] !== undefined) pts[m.cw] += m.cwPts || 0; if(m.cl && pts[m.cl] !== undefined) pts[m.cl] += m.clPts || 0;
  });
}
function openEdit(id){
  const m = S.matches.find(x => x.id === id); if(!m) return; editId = id;
  const opts = S.players.slice().sort((a,b) => fullName(a).localeCompare(fullName(b),"fr")).map(p => `<option value="${p.id}">${esc(fullName(p))}</option>`).join("");
  $("#eW").innerHTML = opts; $("#eL").innerHTML = opts; $("#eW").value = m.w; $("#eL").value = m.l;
  $("#eCW").innerHTML = `<option value="">Aucun coach</option>` + opts; $("#eCL").innerHTML = `<option value="">Aucun coach</option>` + opts; $("#eCW").value = m.cw || ""; $("#eCL").value = m.cl || "";
  $("#eSW").value = m.sw ?? ""; $("#eSL").value = m.sl ?? "";
  $("#editTitle").textContent = `Corriger le match du ${new Date(m.ts).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})} (séance ${m.seance})`;
  editPreview(); $("#dlgEdit").showModal();
}
function editPreview(){
  const w = $("#eW").value, l = $("#eL").value, sw = numVal("#eSW"), sl = numVal("#eSL"), cw = $("#eCW").value, cl = $("#eCL").value;
  const m = S.matches.find(x => x.id === editId);
  let msg = "";
  if((sw === null) !== (sl === null)) msg = "Remplissez les deux scores, ou laissez-les vides tous les deux.";
  else if(m && noRepeat() && S.matches.some(x => x.id !== m.id && x.seance === m.seance && ((x.w === w && x.l === l) || (x.w === l && x.l === w)))) msg = "Interdit : ces deux joueurs ont déjà un autre match dans cette séance.";
  else { const pb = matchProblem(w, l, sw, sl, cw, cl, editId); if(pb && !pb.startsWith("Interdit")) msg = pb; }
  $("#eSave").disabled = !!msg;
  $("#ePrev").innerHTML = msg ? `<div class="warnbox">${msg}</div>` : `<div class="line"><b>${esc(shortName(P(w)))}</b> bat ${esc(shortName(P(l)))}${sw !== null ? ` ${sw}-${sl}` : " (score non noté)"}</div><div class="detail">Les points de ce match et des matchs suivants sont recalculés : le classement devient celui qu’on aurait eu si le bon résultat avait été saisi dès le départ.</div>`;
}
function saveEdit(){
  const i = S.matches.findIndex(x => x.id === editId); if(i < 0) return;
  snapshot("Avant correction d’un match");
  const m = S.matches[i], sw = numVal("#eSW"), sl = numVal("#eSL");
  m.w = $("#eW").value; m.l = $("#eL").value; m.sw = sw; m.sl = sl; m.score = sw !== null ? `${sw}-${sl}` : ""; m.cw = $("#eCW").value || null; m.cl = $("#eCL").value || null;
  replayFrom(i); dropBadgesOf(m.id); syncBadges(compute(), m.id);
  save(); $("#dlgEdit").close(); renderAll(); toast("Match corrigé, classement recalculé");
}

/* ==================== Sauvegarde automatique ==================== */
const SNAPKEY = "tournoiATP.snapshots", SNAPMAX = 30;
function bundle(){ return {format:"tournoiATP-multi", saved:new Date().toISOString(), current:CLS.current, classes:CLS.list.map(c => ({id:c.id, name:c.name, emo:c.emo || "", data: c.id === CLS.current ? S : loadClass(c.id)}))}; }
function restoreBundle(d){
  const kind = normBackup(d);
  if(kind === "module") return importPartial(d);
  const cl = kind === "multi" ? backupClasses(d) : [];
  if(!cl.length){ toast("Ce fichier ne contient aucune classe"); return false; }
  if(!confirm(`Restaurer ${cl.length} classe${cl.length>1?"s":""} : ${cl.map(c => c.name).join(", ")} ? Une classe du même nom sera remplacée, les autres classes sont conservées.`)) return false;
  snapshot("Avant restauration de toutes les classes");
  if(!safeImport(() => {
    const map = {};
    for(const c of cl){
      let ex = CLS.list.find(x => x.name.toLowerCase() === c.name.toLowerCase());
      if(!ex){ ex = {id:CLS.list.some(x => x.id === c.id) ? uid() : c.id, name:c.name, emo:c.emo, updated:Date.now()}; CLS.list.push(ex); }
      map[c.id] = ex.id; writeClass(ex.id, c.data); }
    if(!CLS.current) CLS.current = CLS.list[0].id;
    S = loadClass(CLS.current) || fresh(); migrate(); saveIndex();
    importModules(d, {map, merge:true});
    renderAll(); showHome();
  })) return false;
  toast("Classes restaurées"); return true;
}
const backupName = () => "Galaxie EPS SC.json";
function loadSnaps(){ try { return JSON.parse(EPSStore.getItem(SNAPKEY)) || []; } catch(e){ return []; } }
function snapshot(label){
  if(!S.players.length && !S.matches.length) return;
  let list = loadSnaps(); list.unshift({ts:Date.now(), label, cid:CLS.current, n:S.players.length, m:S.matches.length, data:JSON.stringify(S)});
  list = list.slice(0, SNAPMAX);
  while(list.length){ try { EPSStore.setItem(SNAPKEY, JSON.stringify(list)); break; } catch(e){ if(list.length <= 1) break; list.pop(); } }
}
let fileHandle = null, dirHandle = null, fileTimer = null, fileLast = null, fileErr = "";
let autoTarget = () => dirHandle || fileHandle;
const topLevel = (() => { try { return window.self === window.top; } catch(e){ return false; } })();
const fsSupported = typeof window.showSaveFilePicker === "function" && topLevel;
const dirSupported = typeof window.showDirectoryPicker === "function" && topLevel;
const PAUSED = "La sauvegarde automatique est en pause : cliquez sur « Réactiver ».";
async function chooseDir(){
  try {
    const h = await window.showDirectoryPicker({id:"tournoi-atp", mode:"readwrite"});
    dirHandle = h; fileHandle = null; fileErr = ""; fileSent = "";
    try { await idbSet("dirHandle", h); await idbSet("fileHandle", null); } catch(e){}
    await writeFile(); if(!fileErr) toast(`Sauvegarde automatique : « ${h.name} › Galaxie EPS SC.json », remplacé à chaque modification`);
  } catch(e){ if(e && e.name !== "AbortError") fileErr = "Impossible d’utiliser ce dossier (" + (e.message || e) + ")."; }
  renderSaveCfg(); saveStatus(); renderHomeSave();
}
function renderHomeSave(){
  const b = $("#homeDirBtn"); if(!b) return;
  const H = autoTarget();
  b.innerHTML = !H ? (!dirSupported && cloudState !== "on" ? '<span class="ti">💾</span><span class="tt">Sauvegarder</span>' : '<span class="ti">📁</span><span class="tt">Sauvegarde</span>') : fileErr ? '<span class="ti">⚠️</span><span class="tt">Réactiver</span>' : '<span class="ti">📁</span><span class="tt">Sauvegarde ✓</span>'; b.title = !H ? "Choisir le dossier de sauvegarde automatique" : "Sauvegarde automatique : " + H.name;
  b.classList.toggle("on", !!H && !fileErr);
  let w = $("#homeSaveWhere"); if(!w){ w = document.createElement("div"); w.id = "homeSaveWhere"; } if(w.parentNode !== b.parentNode.parentNode) b.parentNode.insertAdjacentElement("afterend", w);
  const loc = (() => { try { return EPSStore.getItem("eps.saveloc") || ""; } catch(e){ return ""; } })();
  const path = H ? (dirHandle ? `${loc ? esc(loc.replace(/[\\/]+$/, "")) + " › " : ""}${esc(H.name)} › Galaxie EPS SC.json` : `${loc ? esc(loc.replace(/[\\/]+$/, "")) + " › " : ""}${esc(H.name)}`) : cloudState === "on" ? "Compte Claude (automatique)" : "aucun dossier choisi";
  w.innerHTML = `<span class="sw-l">📂 Je retrouve le fichier ici :</span><span class="sw-p">${path}</span>${H && dirHandle ? `<button class="sw-e" id="homeSaveLoc" title="Indiquer où se trouve ce dossier">✏️ ${loc ? "modifier" : "où est ce dossier ?"}</button>` : ""}${!H && cloudState !== "on" ? `<span class="sw-h">Clique sur « 📁 Dossier de sauvegarde automatique » pour en choisir un.</span>` : ""}${fileErr ? `<span class="sw-h">⚠️ En pause : clique sur le bouton 📁 pour la réactiver.</span>` : ""}`;
  const be = $("#homeSaveLoc"); if(be) be.onclick = () => { const v = prompt(`Où se trouve le dossier « ${H.name} » ?\n(exemples : Documents, Bureau, Clé USB E:, OneDrive)`, loc); if(v === null) return; try { EPSStore.setItem("eps.saveloc", v.trim()); } catch(e){} renderHomeSave(); };
}
async function homeDir(){
  if(!dirSupported && cloudState !== "on"){ $("#btnExportAll").click(); return; }
  if(!dirSupported){ showAlert(cloudState === "on" ? "Vos classes sont déjà sauvegardées automatiquement dans votre compte Claude. Le choix d’un dossier de sauvegarde sur l’ordinateur n’est possible qu’avec le fichier HTML téléchargé, ouvert dans Chrome ou Edge." : "Le choix d’un dossier de sauvegarde n’est possible qu’avec le fichier HTML téléchargé, ouvert dans Chrome ou Edge sur ordinateur."); return; }
  if(autoTarget() && fileErr){ await reactivateFile(); renderHomeSave(); return; }
  await chooseDir();
}
/* --- Copie dans le compte Claude (page publiée, enseignant connecté) --- */
let cloud = null, cloudUid = null, cloudState = "pending", cloudLast = null, cloudErr = "", cloudTimer = null, cloudQ = Promise.resolve();
const cloudDirty = new Set(), cloudSent = {};
const cdoc = name => cloud.doc(`data/users/${cloudUid}/${name}`);
const withTimeout = (pr, ms) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej({code:"timeout", message:"délai dépassé"}), ms))]);
function cloudSoon(id){ if(id) cloudDirty.add(id); else cloudDirty.add("__index"); if(cloudState !== "on") return; clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudFlush, 4000); }
function cloudFlush(){
  if(cloudState !== "on" || !cloudDirty.size) return;
  const ids = [...cloudDirty].filter(x => x !== "__index"); cloudDirty.clear();
  cloudQ = cloudQ.then(async () => {
    try {
      for(const id of ids){
        const c = CLS.list.find(x => x.id === id);
        if(!c){ await cdoc("c_" + id).delete(); delete cloudSent[id]; continue; }
        const d = id === CLS.current ? S : loadClass(id); if(!d) continue;
        const json = JSON.stringify(d);
        if(cloudSent[id] === json) continue;
        if(json.length > 250000){ cloudErr = `La classe ${c.name} est trop volumineuse pour la copie en ligne : utilisez aussi la copie dans un fichier.`; continue; }
        await cdoc("c_" + id).set({name:c.name, updated:c.updated || Date.now(), json});
        cloudSent[id] = json;
      }
      const idx = JSON.stringify({list:CLS.list.map(c => ({id:c.id, name:c.name, updated:c.updated || 0})), pin:CLS.pin || ""});
      if(cloudSent.__index !== idx){ await cdoc("index").set({...JSON.parse(idx), saved:Date.now()}); cloudSent.__index = idx; }
      cloudLast = new Date(); if(!cloudErr.startsWith("La classe")) cloudErr = "";
    } catch(e){ cloudErr = "Copie en ligne impossible pour l’instant (" + (e.code || e.message || e) + "). Nouvel essai dans une minute."; ids.forEach(i => cloudDirty.add(i)); cloudDirty.add("__index"); }
    saveStatus(); renderSaveCfg();
  });
}
async function cloudInit(){
  try {
    if(!window.claude || typeof window.claude.use !== "function"){ cloudState = "unavailable"; return; }
    const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    const uidv = db && user ? await user.id() : null;
    if(!db || !uidv){ cloudState = "unavailable"; return; }
    cloud = db; cloudUid = uidv;
    const snap = await withTimeout(cdoc("index").get(), 12000);
    let restored = [];
    if(snap.exists){
      const idx = snap.data() || {};
      if(!CLS.pin && idx.pin){ CLS.pin = idx.pin; }
      for(const c of (idx.list || [])){
        const loc = CLS.list.find(x => x.id === c.id);
        if(loc && (loc.updated || 0) >= (c.updated || 0)) continue;
        const ds = await withTimeout(cdoc("c_" + c.id).get(), 12000);
        if(!ds.exists) continue;
        const body = ds.data() || {}; let data = null; try { data = JSON.parse(body.json); } catch(e){}
        if(!data || !Array.isArray(data.players)) continue;
        writeClass(c.id, data); cloudSent[c.id] = body.json;
        if(loc){ loc.name = c.name; loc.updated = c.updated; } else CLS.list.push({id:c.id, name:c.name, updated:c.updated});
        if(c.id === CLS.current){ S = data; migrate(); }
        restored.push(c.name);
      }
      if(!CLS.current && CLS.list.length){ CLS.current = CLS.list[0].id; S = loadClass(CLS.current) || fresh(); migrate(); }
      saveIndex();
    }
    cloudState = "on";
    CLS.list.forEach(c => cloudDirty.add(c.id)); cloudDirty.add("__index"); cloudFlush();
    if(restored.length){ toast(`Récupéré depuis votre compte Claude : ${restored.join(", ")}`); renderAll(); if(!$("#home").hidden){ showHome(); } }
  } catch(e){ cloudState = "error"; cloudErr = "Compte Claude injoignable pour l’instant (" + (e.code || e.message || e) + ")."; }
  finally { saveStatus(); renderSaveCfg(); }
}
/* --- Restauration après un navigateur vidé --- */
function restoreAny(d){
  const kind = normBackup(d);
  if(kind === "multi" || kind === "module") return restoreBundle(d);
  if(kind === "classe"){
    d = normClassData(d);
    let nm = guessClassName(d), k = 2; const base = nm; while(CLS.list.some(c => c.name.toLowerCase() === nm.toLowerCase())) nm = `${base} (${k++})`;
    if(CLS.current) save();
    const id = createClass(nm); writeClass(id, d); switchClass(id); toast(`Classe « ${nm} » restaurée`); renderAll(); showHome(); return true;
  }
  toast("Ce fichier n’est pas une sauvegarde du tournoi"); return false;
}
async function homeRestore(){
  if(typeof window.showOpenFilePicker === "function" && topLevel){
    try {
      const [h] = await window.showOpenFilePicker({types:[{description:"Sauvegarde du tournoi", accept:{"application/json":[".json"]}}]});
      const d = JSON.parse(await (await h.getFile()).text());
      if(restoreAny(d) && d.format === "tournoiATP-multi"){
        fileHandle = h; try { await idbSet("fileHandle", h); } catch(e){}
        try { fileErr = (await h.requestPermission({mode:"readwrite"})) === "granted" ? "" : "La copie dans le fichier est en pause : cliquez sur « Réactiver »."; } catch(e){ fileErr = "La copie dans le fichier est en pause : cliquez sur « Réactiver »."; }
        if(!fileErr) writeFile();
      }
    } catch(e){ if(e && e.name !== "AbortError") toast("Lecture du fichier impossible"); }
    return;
  }
  $("#homeFile").click();
}
function idb(){ return new Promise((res, rej) => { const r = indexedDB.open("tournoiATP", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbSet(k, v){ const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }
async function idbGet(k){ const db = await idb(); return new Promise((res, rej) => { const rq = db.transaction("kv").objectStore("kv").get(k); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); }
async function chooseFile(){
  try {
    const h = await window.showSaveFilePicker({suggestedName:"Galaxie EPS SC.json", types:[{description:"Sauvegarde du tournoi", accept:{"application/json":[".json"]}}]});
    fileHandle = h; fileErr = ""; try { await idbSet("fileHandle", h); } catch(e){}
    await writeFile(); if(!fileErr) toast("Copie automatique dans le fichier activée");
  } catch(e){ if(e && e.name !== "AbortError") fileErr = "Impossible d’utiliser un fichier depuis cette page. Ouvrez le fichier HTML téléchargé dans Chrome ou Edge."; }
  renderSaveCfg(); saveStatus();
}
let fileSent = "";
async function writeFile(){
  const H = autoTarget(); if(!H) return;
  try {
    if(H.queryPermission && (await H.queryPermission({mode:"readwrite"})) !== "granted"){ fileErr = PAUSED; renderSaveCfg(); saveStatus(); renderHomeSave(); return; }
    const body = JSON.stringify(bundle(), null, 1);
    if(body !== fileSent){
      if(dirHandle){ for(const name of ["Galaxie EPS SC.json"]){ const fh = await dirHandle.getFileHandle(name, {create:true}); const w = await fh.createWritable(); await w.write(body); await w.close(); } }
      else { const w = await fileHandle.createWritable(); await w.write(body); await w.close(); }
      fileSent = body;
    }
    fileLast = new Date(); fileErr = "";
  } catch(e){ fileErr = "Écriture impossible dans le fichier (" + (e.message || e) + ")."; }
  renderSaveCfg(); saveStatus();
}
function fileSaveSoon(){ if(!autoTarget()) return; clearTimeout(fileTimer); fileTimer = setTimeout(writeFile, 1200); }
async function reactivateFile(){ const H = autoTarget(); if(!H) return; try { if((await H.requestPermission({mode:"readwrite"})) === "granted"){ fileErr = ""; await writeFile(); } } catch(e){} renderSaveCfg(); saveStatus(); renderHomeSave(); }
async function stopFile(){ fileHandle = null; dirHandle = null; fileErr = ""; fileLast = null; try { await idbSet("fileHandle", null); await idbSet("dirHandle", null); } catch(e){} renderSaveCfg(); saveStatus(); renderHomeSave(); }
function saveStatus(){
  const el = $("#saveInfo"); if(!el) return;
  const t = d => d.toLocaleTimeString("fr-FR", {hour:"2-digit", minute:"2-digit"});
  let s = lastSaved ? `✓ Enregistré à ${t(lastSaved)}` : "✓ Enregistrement automatique actif";
  if(cloudState === "on" && cloudLast && !cloudErr) s += ` · ☁️ compte Claude à ${t(cloudLast)}`;
  if(cloudState === "on" && cloudErr) s += " · ☁️ copie en ligne en attente";
  if(autoTarget() && !fileErr && fileLast) s += ` · 📁 ${dirHandle ? "dossier" : "fichier"} à ${t(fileLast)}`;
  el.innerHTML = esc(s) + (autoTarget() && fileErr ? ` <button id="btnReact">Réactiver la sauvegarde automatique</button>` : "");
}
function renderSaveCfg(){
  const box = $("#saveCfg"); if(!box) return;
  const t = d => d.toLocaleString("fr-FR", {day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit"});
  let h = `<p>✓ Chaque modification est enregistrée immédiatement dans ce navigateur${lastSaved ? ` (dernier enregistrement : ${t(lastSaved)})` : ""}.</p>`;
  h += `<h3 style="margin-top:16px">☁️ Copie dans votre compte Claude</h3>`;
  if(cloudState === "on") h += `<p>✓ Activée${cloudLast ? ` (dernière copie : ${t(cloudLast)})` : ""}. Toutes vos classes sont copiées, de façon privée, dans votre compte Claude quelques secondes après chaque modification. Si ce navigateur est vidé, ou sur un autre ordinateur, il suffit d’ouvrir cette page en étant connecté : les classes reviennent toutes seules.</p>${cloudErr ? `<div class="warnbox">${esc(cloudErr)}</div>` : ""}`;
  else if(cloudState === "pending") h += `<p class="lead">Connexion au compte Claude en cours…</p>`;
  else if(cloudState === "error") h += `<div class="warnbox">${esc(cloudErr)}</div>`;
  else h += `<p class="lead">Disponible quand cette page est ouverte depuis claude.ai en étant connecté à votre compte. Avec le fichier HTML téléchargé, utilisez la copie dans un fichier ci-dessous.</p>`;
  h += `<h3 style="margin-top:16px">📄 Fichier de travail</h3>`;
  if(fileHandle) h += `<p>Fichier ouvert : <b>${esc(fileHandle.name)}</b>${docWhen ? ` · enregistré ${t(docWhen)}` : ""}. Chaque modification y est enregistrée automatiquement.</p>`;
  else if(fsSupported) h += `<p class="lead">Aucun fichier ouvert : les modifications restent seulement dans ce navigateur. Ouvrez votre fichier ou créez-en un.</p>`;
  else h += `<p class="lead">Ce navigateur ne permet pas d’écrire directement dans un fichier (Safari, Firefox…). « Enregistrer » télécharge un fichier daté, à ouvrir ensuite avec « Ouvrir ».</p>`;
  h += `<div class="row-actions"><button class="btn" data-sv="open">📂 Ouvrir…</button><button class="btn" data-sv="save">💾 Enregistrer</button>${fsSupported ? `<button class="btn alt" data-sv="saveas">Enregistrer sous…</button>` : ""}<button class="btn alt" data-sv="dlcopy">⬇️ Télécharger une copie datée</button></div>`;
  h += `<h3 style="margin-top:16px">Copie à chaque nouvelle séance</h3><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-sv="dl" ${S.settings.dlOnSeance === true ? "checked" : ""}> Télécharger un fichier de sauvegarde quand je démarre une nouvelle séance</label>`;
  const snaps = loadSnaps().map((x, i) => ({...x, i})).filter(x => !x.cid || x.cid === CLS.current);
  h += `<h3 style="margin-top:16px">Points de restauration</h3><p class="lead" style="font-size:14px">Créés automatiquement : à l’ouverture chaque jour, tous les 10 matchs, en fin de séance, et avant chaque correction, suppression, import ou remise à zéro. Les plus récents sont conservés (${SNAPMAX} au total, toutes classes confondues). Le fichier de copie automatique contient toutes les classes.</p>`;
  h += snaps.length ? `<div class="tw"><table class="t"><thead><tr><th>Date</th><th>Moment</th><th>Élèves</th><th>Matchs</th><th></th></tr></thead><tbody>${snaps.map((s, i) => `<tr><td>${t(new Date(s.ts))}</td><td>${esc(s.label)}</td><td>${s.n}</td><td>${s.m}</td><td><button class="mini" data-snapi="${s.i}">Restaurer</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="lead">Aucun point de restauration pour l’instant.</p>`;
  h += `<div class="row-actions"><button class="btn alt" data-sv="snapnow">Créer un point de restauration maintenant</button></div>`;
  h += `<div class="infobox" style="margin-top:16px"><b>Et si le navigateur est vidé ?</b> Vider seulement le cache ne touche pas aux données. En revanche, « effacer les cookies et données de site » supprime les classes et les points de restauration enregistrés dans ce navigateur. Ce qui protège : la copie dans votre compte Claude (récupération automatique), la copie automatique dans un fichier et les fichiers téléchargés en fin de séance. Pour revenir, ouvrez l’application puis « 📂 Ouvrir » sur l’écran d’accueil et choisissez votre fichier.</div>`;
  box.innerHTML = h;
}

