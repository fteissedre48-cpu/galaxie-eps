/* ==================== Enregistrement « comme un document » ==================== */
const DOCNAME = "Galaxie EPS SC.json";
let docReady = false;   // un fichier a été ouvert ou créé depuis le lancement : la fenêtre obligatoire peut se fermer
/* les fenêtres Ouvrir / Enregistrer sous partent du dossier du dernier fichier utilisé */
async function pickFile(kind, o){ const L = fileHandle || docLast; const f = kind === "open" ? window.showOpenFilePicker : window.showSaveFilePicker;
  const base = Object.assign({types:[{description:"Fichier Galaxie EPS SC", accept:{"application/json":[".json"]}}]}, o);
  if(L){ try { return await f(Object.assign({}, base, {startIn:L})); } catch(e){ if(e && e.name === "AbortError") throw e; } }
  return await f(Object.assign({id:"galaxie-eps"}, base)); }
function docReadyNow(){ docReady = true; const d = $("#dlgSave"); if(d && d.open) d.close(); }
let docLast = null, docDirty = false, docStamp = null, docWhen = null, docDL = null, docOpenedAt = null;
const bundleCount = d => ((d && d.classes) || []).filter(c => c.data && Array.isArray(c.data.players)).length;
const hhmm = d => d.toLocaleTimeString("fr-FR", {hour:"2-digit", minute:"2-digit"});
fileSaveSoon = function(){ docDirty = true; if(!fileHandle || fileErr){ renderHomeSave(); return; } clearTimeout(fileTimer); fileTimer = setTimeout(() => writeFile(false), 1500); renderHomeSave(); };
writeFile = async function(force){
  const H = fileHandle; if(!H) return false;
  try {
    if(H.queryPermission && (await H.queryPermission({mode:"readwrite"})) !== "granted"){
      if(!force || (await H.requestPermission({mode:"readwrite"})) !== "granted"){ fileErr = "perm"; renderHomeSave(); saveStatus(); return false; } }
    const b = bundle(), n = bundleCount(b);
    let cur = null; try { const t = await (await H.getFile()).text(); if(t.trim()) cur = JSON.parse(t); } catch(e){}
    const nc = bundleCount(cur);
    if(!force && cur && docStamp && cur.saved && cur.saved !== docStamp){ fileErr = "conflict"; renderHomeSave(); saveStatus(); return false; }
    if(cur && nc > 0 && n === 0 && !(force && confirm(`⚠️ Le logiciel ne contient aucune classe, alors que le fichier « ${H.name} » en contient ${nc}.\n\nEnregistrer effacerait ces classes du fichier. Continuer quand même ?`))){ fileErr = "empty"; renderHomeSave(); saveStatus(); return false; }
    const w = await H.createWritable(); await w.write(JSON.stringify(b, null, 1)); await w.close();
    docStamp = b.saved; docWhen = new Date(); fileLast = docWhen; docDirty = false; fileErr = "";
  } catch(e){ fileErr = "Écriture impossible (" + (e.message || e) + ")."; }
  renderHomeSave(); saveStatus(); try { renderSaveCfg(); } catch(e){} return !fileErr; };
function docAskReplace(name, d){
  const kind = normBackup(d);
  if(!kind){ toast("Ce fichier n’est pas un fichier Galaxie EPS SC"); return false; }
  if(d.blank) return true;
  if(d.share) return true;      // la confirmation est demandée par l’activité
  if(kind === "module") return confirm(`📂 « ${name} » ne contient que les données d’une activité (${d.escalade ? "escalade" : "musculation"}).\n\nLes installer dans le logiciel ? Les classes actuelles sont conservées.`);
  if(kind === "classe") return true;
  if(!CLS.list.length || !docReady) return true;   // ouverture obligatoire au lancement : le fichier fait foi (une copie de secours du navigateur est gardée)
  return confirm(`📂 Ouvrir « ${name} » (${bundleCount(d)} classe${bundleCount(d) > 1 ? "s" : ""}) ?\n\nLes classes affichées actuellement (${CLS.list.length}) seront remplacées par celles du fichier.${docDirty && !fileHandle ? "\n⚠️ Des modifications n’ont pas été enregistrées dans un fichier : elles seront perdues." : ""}\n\n(Une copie de secours est gardée dans le navigateur.)`);
}
function replaceAll(d){
  if(d.blank){ restoreBundle(d); return true; }
  const kind = normBackup(d);
  if(kind === "module") return importPartial(d);
  if(kind !== "multi") return restoreAny(d);
  snapshot("Avant ouverture d’un fichier");
  return safeImport(() => {
    const cl = backupClasses(d);
    const ids = {}; cl.forEach(c => ids[c.id] = c.id);
    CLS.list.forEach(c => { try { EPSStore.removeItem(CPRE + c.id); if(typeof cloudSoon === "function") cloudSoon(c.id); } catch(e){} });
    CLS.list = cl.map(c => ({id:c.id, name:c.name, emo:c.emo, updated:Date.now()}));
    cl.forEach(c => writeClass(c.id, c.data));
    CLS.current = CLS.list.some(c => c.id === d.current) ? d.current : (CLS.list[0] ? CLS.list[0].id : null);
    S = CLS.current ? (loadClass(CLS.current) || fresh()) : fresh(); migrate(); saveIndex();
    importModules(d, {map:ids});
    renderAll(); showHome();
  });
}
async function openDoc(h){
  try {
    if(!h){ if(!(typeof window.showOpenFilePicker === "function" && topLevel)){ $("#homeFile").click(); return; }
      [h] = await pickFile("open", {}); }
    if(h.requestPermission && (await h.requestPermission({mode:"readwrite"})) !== "granted"){ toast("Le navigateur n’a pas donné l’autorisation d’utiliser ce fichier"); return; }
    const d = JSON.parse(await (await h.getFile()).text());
    if(!docAskReplace(h.name, d)) return;
    const prev = fileHandle; fileHandle = null; dirHandle = null;
    if(!replaceAll(d)){ fileHandle = prev; return; }
    if(d.blank){ fileHandle = null; docDirty = true; renderHomeSave(); toast("🧹 Logiciel remis à zéro. Créez votre fichier avec 💾 Enregistrer."); return; }
    if(d.partial || Array.isArray(d.players)){ fileHandle = prev; docDirty = true; fileSaveSoon(); return; }   // fichier d’une seule classe ou activité : on n’écrit jamais dedans
    fileHandle = h; docLast = h; docStamp = d.saved || null; docWhen = null; docOpenedAt = new Date(); fileLast = null; docDirty = false; fileErr = "";
    try { await idbSet("fileHandle", h); await idbSet("dirHandle", null); } catch(e){}
    docReadyNow(); docAskLoc(h); toast(`📂 « ${h.name} » ouvert : ${bundleCount(d)} classe${bundleCount(d) > 1 ? "s" : ""}. Les modifications y seront enregistrées automatiquement.`);
  } catch(e){ if(e && e.name !== "AbortError") toast("Ce fichier ne peut pas être ouvert (" + (e.message || e) + ")"); }
  renderHomeSave(); saveStatus();
}
function dlBundle(){ const d = new Date(); const nm = `Galaxie EPS SC ${d.toISOString().slice(0,10)} ${String(d.getHours()).padStart(2,"0")}h${String(d.getMinutes()).padStart(2,"0")}.json`;
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(bundle(), null, 1)], {type:"application/json"})); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); } catch(e){ toast("Téléchargement impossible"); return; }
  docDL = d; docDirty = false; docReadyNow(); try { EPSStore.setItem("eps.lastdl", d.toISOString()); } catch(e){} toast(`💾 Fichier téléchargé : « ${nm} »`); renderHomeSave(); }
async function saveAsDoc(){
  if(!(typeof window.showSaveFilePicker === "function" && topLevel)){ dlBundle(); return; }
  try { const h = await pickFile("save", {suggestedName:(fileHandle || docLast) ? (fileHandle || docLast).name : DOCNAME});
    const prev = fileHandle, ps = docStamp; fileHandle = h; dirHandle = null; docStamp = null; fileErr = "";
    if(await writeFile(true)){ docLast = h; docReadyNow(); docAskLoc(h); try { await idbSet("fileHandle", h); await idbSet("dirHandle", null); } catch(e){} toast(`💾 Enregistré dans « ${h.name} ». Les prochaines modifications y seront enregistrées automatiquement.`); }
    else { fileHandle = prev; docStamp = ps; }
  } catch(e){ if(e && e.name !== "AbortError") toast("Enregistrement impossible (" + (e.message || e) + ")"); }
  renderHomeSave(); saveStatus();
}
async function saveDoc(){ if(fileHandle){ if(await writeFile(true)) toast(`💾 Enregistré dans « ${fileHandle.name} » à ${hhmm(new Date())}`); return; } await saveAsDoc(); }
async function docForce(){ if(!fileHandle) return; if(!confirm(`Le fichier « ${fileHandle.name} » a été modifié ailleurs (autre onglet, autre ordinateur…).\n\nRemplacer son contenu par les classes affichées ici ?`)) return; docStamp = null; fileErr = ""; if(await writeFile(true)) toast("💾 Fichier remplacé par les classes affichées ici"); }
autoTarget = () => fileHandle;
function docAskLoc(h){ let loc = "", f = ""; try { loc = EPSStore.getItem("eps.saveloc") || ""; f = EPSStore.getItem("eps.savelocf") || ""; } catch(e){} if(loc && f === h.name) return;
  setTimeout(() => { const v = prompt(`Pour afficher le chemin complet de « ${h.name} » sur l’accueil, colle ici le chemin du dossier qui le contient\n(barre d’adresse de l’Explorateur Windows, ex. C:\\Users\\Prénom\\Documents\\EPS) :`, loc); if(v === null) return; try { EPSStore.setItem("eps.saveloc", v.trim()); EPSStore.setItem("eps.savelocf", h.name); } catch(e){} renderHomeSave(); }, 400); }
renderHomeSave = function(){
  const b = $("#homeDirBtn"); if(!b) return; const H = fileHandle;
  b.classList.toggle("on", !!H && !fileErr && !docDirty);
  let w = $("#homeSaveWhere"); if(!w){ w = document.createElement("div"); w.id = "homeSaveWhere"; } if(w.parentNode !== b.parentNode.parentNode) b.parentNode.insertAdjacentElement("afterend", w);
  const loc = (() => { try { return EPSStore.getItem("eps.saveloc") || ""; } catch(e){ return ""; } })();
  const lastDl = (() => { try { const v = EPSStore.getItem("eps.lastdl"); return v ? new Date(v) : null; } catch(e){ return null; } })();
  let cls = "", h = "";
  if(H && fileErr === "perm"){ cls = "warn"; h = `<span class="sw-l">⏸ Fichier « ${esc(H.name)} » en pause</span><span class="sw-h">Le navigateur demande l’autorisation : clique sur <b>💾 Enregistrer</b>.</span>`; }
  else if(H && fileErr === "conflict"){ cls = "bad"; h = `<span class="sw-l">⚠️ « ${esc(H.name)} » a été modifié ailleurs</span><span class="sw-h">Enregistrement suspendu pour ne rien écraser.</span><button class="sw-e" id="docReload">📂 Recharger le fichier</button><button class="sw-e" id="docForce">💾 Garder ce que j’ai ici</button>`; }
  else if(H && fileErr === "empty"){ cls = "bad"; h = `<span class="sw-l">🛡️ Enregistrement bloqué</span><span class="sw-h">Le logiciel est vide alors que « ${esc(H.name)} » contient des classes : le fichier est protégé.</span><button class="sw-e" id="docReload">📂 Recharger le fichier</button>`; }
  else if(H && fileErr){ cls = "bad"; h = `<span class="sw-l">⚠️ ${esc(fileErr)}</span><button class="sw-e" id="docRetry">↻ Réessayer</button>`; }
  else if(H){ cls = "ok"; const base = loc.replace(/[\\/]+$/, ""); const sep = base.includes("/") && !base.includes("\\") ? "/" : "\\"; h = `<span class="sw-l sw-path" id="homeSaveLoc" title="Cliquer pour corriger le chemin">📄 ${base ? esc(base + sep) : `<i>(dossier non indiqué)</i> `}<b>${esc(H.name)}</b></span><span class="sw-p">${docDirty ? "● enregistrement…" : docWhen ? `✓ enregistré à ${hhmm(docWhen)}` : docOpenedAt ? `✓ ouvert à ${hhmm(docOpenedAt)}` : "✓ ouvert"}</span><span class="sw-h">Enregistrement automatique à chaque modification.</span><button class="sw-e" id="docSaveAs">Enregistrer sous…</button>`; }
  else if(fsSupported){ cls = "bad"; h = `<span class="sw-l">⚠️ Aucun fichier ouvert</span><span class="sw-h">Les modifications restent seulement dans ce navigateur.</span>${docLast ? `<button class="sw-e" id="docReopen">📂 Rouvrir « ${esc(docLast.name)} »</button>` : ""}<button class="sw-e" id="docNew">💾 Créer mon fichier</button>`; }
  else { cls = docDirty ? "bad" : "warn"; h = `<span class="sw-l">💾 Sauvegarde par téléchargement</span><span class="sw-h">${lastDl ? `Dernier fichier téléchargé : ${lastDl.toLocaleDateString("fr-FR")} à ${hhmm(lastDl)}.` : "Aucun fichier téléchargé pour l’instant."} ${docDirty ? "Des modifications ne sont pas encore dans un fichier : clique sur 💾 Enregistrer." : ""}</span>`; }
  w.className = "sw-" + cls; w.innerHTML = h;
  const on = (id, f) => { const e = $("#" + id); if(e) e.onclick = f; };
  on("homeSaveLoc", () => { const v = prompt(`Chemin du dossier qui contient « ${H.name} » :\n(copie-le depuis la barre d’adresse de l’Explorateur Windows, ex. C:\\Users\\Prénom\\Documents\\EPS)`, loc); if(v === null) return; try { EPSStore.setItem("eps.saveloc", v.trim()); EPSStore.setItem("eps.savelocf", H.name); } catch(e){} renderHomeSave(); });
  on("docSaveAs", saveAsDoc); on("docReopen", () => openDoc(docLast)); on("docNew", saveAsDoc); on("docReload", () => openDoc(fileHandle)); on("docForce", docForce); on("docRetry", () => writeFile(true));
};
setTimeout(() => { if(cloudState !== "on") epsSaveCheck(); }, 2500);
/* Avertissement avant de quitter : le navigateur affiche toujours « Quitter le site ? » (son texte ne peut pas être changé),
   et une fenêtre du logiciel rappelle d’enregistrer en revenant à l’accueil. */
let leaveWarnAt = 0;
function leaveWarn(){ if(Date.now() - leaveWarnAt < 15000) return; if($("#dlgSave").open) return; leaveWarnAt = Date.now();
  let m = $("#leaveDlg"); if(m) m.remove(); m = document.createElement("dialog"); m.id = "leaveDlg";
  m.innerHTML = `<div class="lv-c" role="alertdialog" aria-modal="true" aria-labelledby="lvT"><h2 id="lvT">⚠️ Attention !</h2><p>N’oublie pas de faire <b>💾 Enregistrer sous</b> pour ne perdre aucune donnée.</p>${fileHandle && !fileErr && !docDirty ? `<p class="lv-s">✓ Dernières modifications déjà écrites dans « ${esc(fileHandle.name)} ».</p>` : ""}<div class="lv-b"><button class="btn" data-lv="save">💾 Enregistrer sous…</button><button class="btn alt" data-lv="close">Continuer à travailler</button></div></div>`;
  document.body.appendChild(m); try { m.showModal(); } catch(_){ m.setAttribute("open", ""); }   // au-dessus de toute autre fenêtre
  m.addEventListener("cancel", () => m.remove());
  m.addEventListener("click", async e => { const b = e.target.closest("[data-lv]"); if(!b && e.target !== m) return; m.remove(); if(b && b.dataset.lv === "save") await saveAsDoc(); });
}
// Le navigateur ne laisse pas afficher une fenêtre du logiciel au moment où l’on ferme la page :
// le rappel s’affiche donc en revenant à l’accueil (après « Accueil » ou après avoir clôturé une séance).
let homeSeen = false;
{ const _sh = showHome; showHome = function(){ const back = homeSeen && $("#home").hidden; homeSeen = true; _sh.apply(this, arguments); if(back) setTimeout(leaveWarn, 450); }; }
window.addEventListener("beforeunload", e => {
  if(docDirty && fileHandle && !fileErr){ try { clearTimeout(fileTimer); writeFile(false); } catch(_){} }
  if(!docReady && !docDirty) return;   // rien d’ouvert ni de modifié : on laisse partir
  e.preventDefault(); e.returnValue = "Attention, n’oublie pas de faire Enregistrer sous pour ne perdre aucune donnée."; return e.returnValue;
});
$("#homeRestoreBtn").addEventListener("click", () => openDoc());
$("#homeDirBtn").addEventListener("click", () => saveDoc());
$("#homeFile").addEventListener("change", async e => { const f = e.target.files[0]; if(!f) return; try { const d = JSON.parse(await f.text()); if(docAskReplace(f.name, d) && replaceAll(d)){ docDirty = false; docReadyNow(); toast(`📂 « ${f.name} » ouvert`); renderHomeSave(); } } catch(err){ toast("Ce fichier n’est pas un fichier Galaxie EPS SC"); } e.target.value = ""; });
setInterval(() => { if(CLS.current) save(); cloudFlush(); }, 60000);
window.addEventListener("pagehide", () => { if(CLS.current) save(); cloudFlush(); });
document.addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden"){ if(CLS.current) save(); cloudFlush(); } });
renderAll();
showHome();
cloudInit();
/* ==================== EPS : lien avec l’escalade ==================== */

/* ==================== EPS : rôles, pénalités, invités, bilan, sauvegarde ==================== */
const ROLES = [{k:"roleTable", ico:"🧾", t:"Tenir la table de marque", def:3}, {k:"roleRef", ico:"🏁", t:"Arbitrer un match", def:1}, {k:"roleObs", ico:"📊", t:"Observateur / statisticien", def:2}, {k:"roleHelp", ico:"🧹", t:"Aide au matériel", def:1}];

function rolePts(k){ const r = ROLES.find(x => x.k === k); return Number(S.settings.pts?.[k] ?? (r ? r.def : 1)); }
function addEvent(pid, pts, kind, reason, anim){ if(adGet(CLS.current, pid) === "A"){ const pp = S.players.find(q => q.id === pid); toast(`⛔ ${pp ? fullName(pp) : "Cet élève"} est coché absent (A) aujourd’hui : on ne peut rien lui noter.`); return; } S.events = S.events || []; S.events.push({id:uid(), ts:Date.now(), seance:S.seance, pid, pts, kind, reason}); syncBadges(compute(), null); save(); renderAll(!!anim); }
function evList(id){ const ev = (S.events || []).filter(e => e.pid === id).slice().reverse(); if(!ev.length) return `<li><span style="color:var(--muted)">Aucun bonus ni pénalité pour l’instant.</span></li>`;
  return ev.map(e => `<li><span>${e.pts < 0 ? "⚠️" : e.kind === "joint" ? "👥" : e.kind === "exo" ? "🎯" : "🙋"} ${esc(e.reason)} <span style="color:var(--muted)">· séance ${e.seance}</span></span><span><b class="${e.pts < 0 ? "down-t" : "up-t"}">${e.pts > 0 ? "+" : ""}${e.pts}</b>${unlocked ? ` <button class="mini" data-evdel="${e.id}" title="Annuler">✕</button>` : ""}</span></li>`).join(""); }
function missHtml(C, id){
  const bl = badgesOf(C, id).filter(b => b.tiers ? b.next !== undefined : !b.got);
  const sc = b => (b.tiers || b.goal) ? Math.min(.99, (b.val || 0) / (b.next || 1)) : (b.k === "podium" && S.matches.length < Number(S.settings.pts?.podiumMin ?? 20) ? -1 : .3);
  const list = bl.map(b => ({b, s:sc(b)})).sort((x, y) => y.s - x.s).slice(0, 5);
  if(!list.length) return `<li><span>Tous les badges sont gagnés : bravo !</span></li>`;
  const bp = Number(S.settings.pts?.badgePts ?? 5);
  return list.map(({b}) => { const left = (b.tiers || b.goal) && b.next != null ? Math.max(0, b.next - (b.val || 0)) : null;
    return `<li><span>${b.ico} <b>${esc(b.t)}${b.tiers ? " " + TIER[b.level + 1] : ""}</b> · ${esc(left != null ? `encore ${left} ${b.unit}` : (b.tiers ? b.d(b.next) : b.d))}</span><span class="v up-t">+${bp}</span></li>`; }).join("");
}
/* ==================== Exercices badminton (Attaquant / Constructeur / Défenseur) ==================== */
const BX_LV = [{r:"Facile", c:"#FCC5C5"}, {r:"Moyen", c:"#F8CBB5"}, {r:"Difficile", c:"#FDEBB5"}, {r:"Expert", c:"#D9EAD3"}];
const BX_RES = [["ok","✅ Réussi",2],["part","🟡 Partiellement",2],["essai","🔄 Pas encore réussi",2]];
const bxS = {
  court: () => `<rect x="6" y="4" width="68" height="112" fill="#fff" stroke="#14213D" stroke-width="1.4"/><g stroke="#14213D" stroke-width=".8" fill="none"><line x1="12" y1="4" x2="12" y2="116"/><line x1="68" y1="4" x2="68" y2="116"/><line x1="6" y1="12" x2="74" y2="12"/><line x1="6" y1="108" x2="74" y2="108"/><line x1="6" y1="46" x2="74" y2="46"/><line x1="6" y1="74" x2="74" y2="74"/><line x1="40" y1="4" x2="40" y2="46"/><line x1="40" y1="74" x2="40" y2="116"/></g><line x1="2" y1="60" x2="78" y2="60" stroke="#14213D" stroke-width="2.4"/>`,
  p: (x, y, w) => { const top = y < 60; return `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="4.3" fill="${w ? "#fff" : "#1D4ED8"}" stroke="#14213D" stroke-width="1.1"/><path d="${top ? `M${x-7.2},${y+2.6} C${x-7.6},${y-8.5} ${x+7.6},${y-8.5} ${x+7.2},${y+2.6}` : `M${x-7.2},${y-2.6} C${x-7.6},${y+8.5} ${x+7.6},${y+8.5} ${x+7.2},${y-2.6}`}" fill="none" stroke="#14213D" stroke-width="1.7" stroke-linecap="round"/>`; },
  a: (d, red, dash) => `<path d="${d}" fill="none" stroke="${red ? "#E03131" : "#14213D"}" stroke-width="1.5" ${dash ? 'stroke-dasharray="3 2"' : ""} marker-end="url(#${red ? "bxr" : "bxk"})"/>`,
  z: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w || 9}" height="${h || 7}" fill="#B5541C" stroke="#14213D" stroke-width=".8"/>`,
  dl: y => `<line x1="8" y1="${y}" x2="72" y2="${y}" stroke="#E03131" stroke-width="1.3" stroke-dasharray="3 2"/>`,
  t: (x, y, s, sz) => `<text x="${x}" y="${y}" font-size="${sz || 8}" font-weight="800" fill="#14213D" text-anchor="middle">${s}</text>`
};
const BX_SC = {
  top: (w) => bxS.p(40, 28) + bxS.p(40, 94, w !== false),
  att1: () => bxS.p(40,28)+bxS.p(40,94)+bxS.a("M36,35 L36,86")+bxS.a("M44,86 L44,36"),
  att2: () => BX_SC.top()+bxS.a("M34,90 C6,80 10,30 32,28"),
  att3: () => BX_SC.top()+bxS.a("M34,92 C8,80 14,26 34,22")+bxS.a("M44,32 L62,104",1)+bxS.t(12,64,"1")+bxS.t(60,64,"2"),
  att4: () => BX_SC.top()+bxS.a("M34,92 C8,80 14,26 34,22")+bxS.a("M44,32 L58,100",1)+`<rect x="44" y="8" width="30" height="11" rx="5" fill="#F2BE22"/>`+bxS.t(59,16,"BONUS",7),
  att5: () => BX_SC.top()+bxS.a("M36,26 C14,40 18,92 34,100")+bxS.a("M36,96 C30,82 30,70 38,64")+bxS.a("M46,66 L60,92",1)+bxS.t(10,64,"1")+bxS.t(28,70,"2")+bxS.t(58,72,"3"),
  att6: () => BX_SC.top()+bxS.z(13,80,6,26)+bxS.z(61,80,6,26)+bxS.a("M44,32 L64,100",1),
  att7: () => BX_SC.top()+bxS.z(56,40,12,10)+bxS.z(14,84,10,14)+bxS.a("M44,32 L18,92",1),
  con1: () => bxS.p(40,40)+bxS.p(40,84)+bxS.dl(24)+bxS.dl(98)+bxS.a("M44,80 C68,64 66,24 48,10")+bxS.a("M36,44 C12,58 14,100 32,112"),
  con2: () => BX_SC.top()+bxS.dl(66)+bxS.dl(104)+bxS.a("M42,34 C54,40 50,58 44,66")+bxS.a("M46,30 C72,44 70,92 52,110"),
  con3: () => BX_SC.top()+bxS.dl(66)+bxS.dl(104)+bxS.a("M38,34 C30,44 34,58 40,66")+bxS.a("M44,32 C64,50 58,96 48,108")+bxS.t(26,56,"2")+bxS.t(58,56,"1"),
  con4: () => BX_SC.top()+bxS.dl(66)+bxS.dl(104)+bxS.a("M42,34 C54,40 50,58 44,66")+bxS.a("M46,30 C72,44 70,92 52,110")+bxS.a("M36,34 C24,44 28,58 36,66")+bxS.t(16,90,"×2"),
  con5: () => BX_SC.top()+bxS.z(14,64)+bxS.z(57,64)+bxS.z(14,100)+bxS.z(57,100)+bxS.a("M36,34 L20,62")+bxS.a("M44,34 L62,62"),
  con6: () => BX_SC.top()+bxS.z(14,64)+bxS.z(57,64)+bxS.z(14,100)+bxS.z(57,100)+bxS.t(40,10,"4 frappes max",7),
  con7: () => bxS.p(40,28)+bxS.p(40,94)+bxS.z(14,6)+bxS.z(57,6)+bxS.z(14,48)+bxS.z(57,48)+bxS.z(14,64)+bxS.z(57,64)+bxS.z(14,106)+bxS.z(57,106),
  att8: () => BX_SC.top()+bxS.a("M34,92 C8,80 14,26 34,22")+bxS.a("M44,32 L58,98",1)+bxS.a("M56,100 C50,84 46,72 44,66")+bxS.a("M42,40 L36,60",1)+bxS.a("M36,62 L24,84",1)+bxS.t(66,90,"1")+bxS.t(28,56,"2"),
  con8: () => BX_SC.top()+bxS.z(14,64,12,9)+bxS.a("M46,30 C70,46 68,92 52,108")+bxS.a("M38,34 C34,44 36,58 40,66")+bxS.a("M44,32 L22,68",1)+bxS.t(66,64,"1")+bxS.t(30,52,"2")+bxS.t(16,88,"3"),
  def8: () => bxS.p(40,28,true)+bxS.p(40,94)+bxS.a("M40,34 L46,86",1)+bxS.a("M38,88 C24,70 22,44 16,18")+bxS.t(40,16,"smash",7)+bxS.t(12,52,"contre",7),
  def1: () => bxS.p(40,28)+bxS.p(40,94)+bxS.a("M44,32 C64,50 60,80 46,90")+bxS.a("M36,90 C16,72 20,42 34,32")+bxS.a("M48,30 C76,52 70,92 50,96")+bxS.a("M32,92 C6,70 10,30 30,26"),
  def2: () => BX_SC.top()+bxS.a("M46,30 C68,46 70,80 52,94")+bxS.a("M52,98 C78,84 74,40 50,24"),
  def3: () => BX_SC.con3(),
  def4: () => BX_SC.con4(),
  def5: () => BX_SC.top()+bxS.a("M40,34 L52,86",1)+bxS.a("M54,92 C68,74 66,38 48,22")+bxS.t(66,90,"main basse",6),
  def6: () => BX_SC.con6(),
  def7: () => BX_SC.top()+bxS.z(56,64,12,10)+bxS.a("M44,32 L60,66",1)+bxS.t(40,10,"point faible",7)
};
function bxSvg(k){ const f = BX_SC[k]; return `<svg class="bx-sv" viewBox="0 0 80 120" aria-hidden="true"><defs><marker id="bxk" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#14213D"/></marker><marker id="bxr" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#E03131"/></marker></defs>${bxS.court()}${f ? f() : ""}</svg>`; }
const BXT = [
 {k:"att", l:"Attaquant", ico:"🔥", ex:[
  {id:"att1", lv:0, t:"DRIVE (puissant et rasant)", tech:"Appuis décalés (fente avant). Frappe le volant devant moi, à hauteur des yeux. Tamis à la verticale. Je fouette le volant avec un coup de poignet.", ex:"Accélérer le volant. 1v1 – Jouer tous les volants devant soi à hauteur des yeux.", obj:"Jouer devant soi et accélérer le volant."},
  {id:"att2", lv:0, t:"POSITION SMASH", tech:"Appuis décalés, jambe côté raquette en arrière. J’attrape le volant au-dessus de ma tête avec ma main libre. Au moment de la réception du volant, j’ai la raquette dans le dos.", ex:"BLANC envoie un volant haut et central. BLEU doit attraper le volant dans la bonne position.", obj:"Être bien placé pour un smash."},
  {id:"att3", lv:1, t:"Smash puissant et plongeant", tech:"Je frappe le volant haut et devant moi. Je montre le volant du doigt. J’accélère la raquette au moment de la frappe (coup de poignet) pour rabattre le volant dans le terrain adverse.", ex:"BLANC envoie un volant haut et central. BLEU se place juste derrière le volant puis smashe. 1v1 – Validé si je réussis 6/10 (puissant et plongeant).", obj:"Gagner le point avec une frappe très puissante."},
  {id:"att4", lv:1, t:"Détecter un volant favorable", tech:"J’observe la trajectoire du volant produite par mon adversaire. Si le volant est haut (au-dessus de ma tête) et central, alors je me déplace rapidement juste derrière le point de chute pour SMASHER.", ex:"« BONUS » : 1v1 – Match à thème en 21 points. Si je crie « BONUS » avant un smash gagnant, je marque 5 points. Tous les autres points valent 1 point. Je ne peux crier « BONUS » qu’une fois par échange. Validé si je marque 3 bonus dans un match.", obj:"Choisir le bon moment pour attaquer !"},
  {id:"att5", lv:2, t:"Attaque ÉCLAIR : le RUSH", tech:"Je jaillis en fente avant vers le filet. Je fouette le volant pour le rabattre chez l’adversaire.", ex:"BLEU engage un volant haut et long. BLANC essaie de réaliser un amorti de fond de court. BLEU réalise un rush sur le volant court.", obj:"Réaliser une frappe éclair même sur un volant court."},
  {id:"att6", lv:2, t:"L’ARME FATALE : l’attaque placée !", tech:"SMASH, DRIVE ou RUSH : j’oriente mon tamis pour atteindre une zone proche des lignes, loin de mon adversaire.", ex:"1v1 – Match à thème en 21 points. Bonus 5 points si je pique le volant au sol avec une attaque. Tous les autres points valent 1 point. Validé si je marque 3 bonus dans un match.", obj:"Prise de risque dans le placement des volants."},
  {id:"att7", lv:3, t:"Agresser l’adversaire sur son point faible", tech:"Déterminer le point faible adverse grâce à une fiche d’observation. Matérialiser une zone « BONUS » sur le terrain adverse.", ex:"1v1 – Match à thème en 21 points. Bonus 5 points si je marque un point dans la zone choisie. Tous les autres points valent 1 point. Validé si je marque 3 bonus dans un match.", obj:"Éloigner l’adversaire de la zone « BONUS » pour ensuite accélérer le volant dans cette zone."},
  {id:"att8", lv:3, t:"Attaque continue : smash puis rush", tech:"Après mon smash, je reviens vers l’avant en pas chassés, raquette haute devant moi, prêt à rabattre le volant au filet.", ex:"BLANC envoie un volant haut et central. BLEU smashe. BLANC renvoie court près du filet. BLEU enchaîne un rush. 1v1 – Validé si je réussis 5 enchaînements sur 10.", obj:"Ne pas laisser à l’adversaire le temps de se replacer."}]},
 {k:"con", l:"Constructeur", ico:"🏗️", ex:[
  {id:"con1", lv:0, t:"Dégagement de fond (haut et long)", tech:"Appuis décalés / frapper en avançant / bras tendu et frappe de profil. Le doigt montre le volant et la raquette passe dans le dos.", ex:"Faire reculer l’adversaire. 1v1 – 1 point si l’adversaire recule en zone arrière. Validé si je marque 6 points sur 10.", obj:"Envoyer l’adversaire en zone arrière (1,5 m) uniquement avec des dégagements de fond hauts et longs."},
  {id:"con2", lv:0, t:"Frappes longues et courtes", tech:"Dégagement de fond : appuis décalés / frapper en avançant / bras tendu et frappe de profil. Le doigt montre le volant et la raquette passe dans le dos. Amorti : idem + je bloque mon geste à la frappe.", ex:"Alterner jeu court et jeu long. 1v1 – Validé si mon adversaire passe 1 fois en zone avant et 1 fois en zone arrière au cours d’un même échange.", obj:"Être capable d’atteindre la zone avant et la zone arrière."},
  {id:"con3", lv:1, t:"Dégagement de fond agressif", tech:"Idem dégagement de fond + : je frappe le volant haut et devant moi. J’accélère la raquette au moment de la frappe (coup de poignet).", ex:"Marquer le point en enchaînant un amorti + un dégagement de fond agressif. 1v1 – Validé si je réussis 6/10.", obj:"Prendre l’adversaire de vitesse en enchaînant 1 amorti + 1 dégagement de fond agressif (mi-hauteur et puissant)."},
  {id:"con4", lv:1, t:"Alterner frappes longues et courtes", tech:"Dégagement de fond : appuis décalés / frapper en avançant / bras tendu et frappe de profil. Amorti : idem + je bloque mon geste à la frappe (volant court qui rase le filet).", ex:"Alterner jeu court et jeu long. 1v1 – Validé si mon adversaire passe 2 fois en zone avant et 2 fois en zone arrière au cours d’un même échange.", obj:"Obliger l’adversaire à se déplacer en zone avant et arrière."},
  {id:"con5", lv:2, t:"Précision des zones visées (4 coins du terrain)", tech:"Dégagement de fond + amorti. Contre-amorti : je touche le volant près de la bande du filet, type escrime. Mon volant doit raser le filet.", ex:"Match à thème en 11 points gagnants. Seuls les volants piqués (ou touchés par l’adversaire) dans une des 4 zones rapportent 1 point.", obj:"Améliorer la précision des zones visées."},
  {id:"con6", lv:2, t:"Prendre l’adversaire de vitesse", tech:"Dégagement de fond + amorti. Contre-amorti : je touche le volant près de la bande du filet, type escrime. Mon volant doit raser le filet.", ex:"Match à thème en 11 points gagnants. Le joueur ne dispose que de 4 frappes pour marquer le point dans une des 4 zones.", obj:"Prendre des risques pour prendre l’adversaire de vitesse."},
  {id:"con7", lv:3, t:"Feinter l’adversaire", tech:"Modifier l’orientation de sa raquette pour changer le placement du volant au dernier moment. Bloquer ou accélérer son geste au dernier moment pour changer la trajectoire du volant.", ex:"Match à thème en 11 points gagnants. Seuls les volants piqués au sol dans une des 4 zones comptent 1 point.", obj:"Feinter et prendre des risques (placement du volant) pour prendre l’adversaire de vitesse."},
  {id:"con8", lv:3, t:"Construire le point en 3 frappes", tech:"1. Dégagement de fond pour faire reculer l’adversaire. 2. Amorti pour le faire avancer. 3. Accélération du volant dans la zone qu’il vient de quitter.", ex:"Match à thème en 11 points gagnants. Un point gagné avec la séquence dégagement + amorti + attaque vaut 3 points. Validé si je réussis 3 séquences dans le match.", obj:"Prévoir et construire l’échange pour créer une zone libre."}]},
 {k:"def", l:"Défenseur", ico:"🛡️", ex:[
  {id:"def1", lv:0, t:"MACHINE à renvoyer !", tech:"Raquette devant les yeux (prête à jouer main haute ou basse). Appuis sur la plante des pieds, prêt à me déplacer.", ex:"Match en 21 points – smash interdits. 1v1 – Nombre de frappes réalisées = nombre de points marqués (ex. : je gagne le point en 4 frappes = 4 points). Validé si je gagne le match.", obj:"Relancer toutes les frappes et pousser l’adversaire à la faute."},
  {id:"def2", lv:0, t:"Dégagements revers", tech:"Prise raquette marteau. Appuis décalés, jambe côté raquette orientée vers le point de chute du volant. Accélération du tamis avec le poignet et l’avant-bras.", ex:"Répétition de coups côté revers. 1v1 – BLANC joue uniquement sur le revers de BLEU, BLEU enchaîne des coups côté revers. Validé si BLEU enchaîne 6 frappes revers consécutives.", obj:"Être capable de jouer avec son côté revers."},
  {id:"def3", lv:1, t:"Dégagement de fond (main haute et basse)", tech:"Idem dégagement de fond + : je frappe le volant haut et devant moi. J’accélère la raquette au moment de la frappe (coup de poignet).", ex:"Marquer le point en enchaînant un amorti + un dégagement de fond agressif. 1v1 – Validé si je réussis 6/10.", obj:"Prendre l’adversaire de vitesse en enchaînant 1 amorti + 1 dégagement de fond agressif (mi-hauteur et puissant)."},
  {id:"def4", lv:1, t:"Alterner frappes longues et courtes", tech:"Dégagement de fond : appuis décalés / frapper en avançant / bras tendu et frappe de profil. Amorti : idem + je bloque mon geste à la frappe (volant court qui rase le filet).", ex:"Alterner jeu court et jeu long. 1v1 – Validé si mon adversaire passe 2 fois en zone avant et 2 fois en zone arrière au cours d’un même échange.", obj:"Obliger l’adversaire à se déplacer en zone avant et arrière."},
  {id:"def5", lv:2, t:"DÉFENSE de smash (main basse)", tech:"Dégagement de fond + amorti. Contre-amorti : je touche le volant près de la bande du filet, type escrime. Mon volant doit raser le filet.", ex:"Match à thème en 11 points gagnants. Seuls les volants piqués (ou touchés par l’adversaire) dans une des 4 zones rapportent 1 point.", obj:"Améliorer la précision des zones visées."},
  {id:"def6", lv:2, t:"DÉFENSEUR agressif", tech:"Dégagement de fond + amorti. Contre-amorti : je touche le volant près de la bande du filet, type escrime. Mon volant doit raser le filet.", ex:"Match à thème en 11 points gagnants. Le joueur ne dispose que de 4 frappes pour marquer le point dans une des 4 zones.", obj:"Prendre des risques pour prendre l’adversaire de vitesse."},
  {id:"def7", lv:3, t:"POINT FAIBLE adverse", tech:"Modifier l’orientation de sa raquette pour changer le placement du volant au dernier moment. Bloquer ou accélérer son geste au dernier moment pour changer la trajectoire du volant.", ex:"Match à thème en 11 points gagnants. Seuls les volants piqués au sol dans une des 4 zones comptent 1 point.", obj:"Feinter et prendre des risques (placement du volant) pour prendre l’adversaire de vitesse."},
  {id:"def8", lv:3, t:"Contre-attaque sur smash", tech:"Raquette devant moi, prise courte, appuis écartés. Je bloque le smash près du filet ou je le relance en drive rapide le long des lignes.", ex:"BLANC smashe sur BLEU depuis le fond du terrain. BLEU renvoie par un contre-amorti ou un drive le long des lignes. 1v1 – Validé si 6 contre-attaques sur 10 mettent BLANC en difficulté.", obj:"Transformer la défense en attaque."}]}
];
let bxPid = null, bxTh = (() => { try { return EPSStore.getItem("eps.bxth") || "att"; } catch(e){ return "att"; } })();
function bxDef(id){ for(const th of BXT) for(const e of th.ex) if(e.id === id) return e; return null; }
function bxMine(pid){ const m = {}; (S.events || []).forEach(e => { if(e.kind === "exo" && e.pid === pid && e.seance === S.seance) m[e.exo] = e; }); return m; }
function drawBExo(){ const p = P(bxPid); if(!p){ closeBExo(); return; } let ov = $("#bexo"); if(!ov){ ov = document.createElement("div"); ov.id = "bexo"; document.body.appendChild(ov); }
  const th = BXT.find(t => t.k === bxTh) || BXT[0]; const mine = bxMine(bxPid); const tot = Object.values(mine).reduce((a, e) => a + (Number(e.pts) || 0), 0);
  const body = ov.querySelector(".bx-body"); const y = body ? body.scrollTop : 0;
  ov.innerHTML = `<div class="bx-h"><span class="bx-e">🎯</span><div><b>Exercices · ${esc(fullName(p))}</b><span>${Object.keys(mine).length} exercice${Object.keys(mine).length>1?"s":""} noté${Object.keys(mine).length>1?"s":""} cette séance</span></div><span class="bx-leg">${bxS.p ? `<svg viewBox="0 0 20 16" width="26"><ellipse cx="10" cy="9" rx="5.6" ry="4.3" fill="#1D4ED8" stroke="#14213D" stroke-width="1.1"/><path d="M2.8,11.6 C2.4,0.5 17.6,0.5 17.2,11.6" fill="none" stroke="#14213D" stroke-width="1.7" stroke-linecap="round"/></svg> joueur qui travaille <svg viewBox="0 0 20 16" width="26"><ellipse cx="10" cy="9" rx="5.6" ry="4.3" fill="#fff" stroke="#14213D" stroke-width="1.1"/><path d="M2.8,11.6 C2.4,0.5 17.6,0.5 17.2,11.6" fill="none" stroke="#14213D" stroke-width="1.7" stroke-linecap="round"/></svg> partenaire qui aide (coach)` : ""}</span><button class="btn" data-bx="close">Fermer</button></div>
   <nav class="bx-tabs">${BXT.map(t => { const n = t.ex.filter(e => mine[e.id]).length; return `<button class="${t.k === th.k ? "on" : ""}" data-bx="th" data-v="${t.k}">${t.ico} ${t.l}${n ? ` <i>${n}</i>` : ""}</button>`; }).join("")}</nav>
   <div class="bx-body">${BX_LV.map((L, li) => { const ex = th.ex.filter(e => e.lv === li); return `<section class="bx-lv" style="--lc:${L.c}"><div class="bx-lvh">${L.r}</div><div class="bx-grid">${ex.map(e => { const r = mine[e.id]; return `<div class="bx-c ${r ? "r-" + r.res : ""}"><div class="bx-ct"><b>${esc(e.t)}</b></div><div class="bx-cb">${bxSvg(e.id)}<div class="bx-tx"><p><i>Technique :</i> ${esc(e.tech)}</p><p><i>Exercice :</i> ${esc(e.ex)}</p><p><i>Objectif :</i> ${esc(e.obj)}</p></div></div><div class="bx-r">${BX_RES.map(([k, l, pts]) => `<button class="${r && r.res === k ? "on " + k : ""}" data-bx="res" data-id="${e.id}" data-v="${k}">${l}</button>`).join("")}</div></div>`; }).join("")}</div></section>`; }).join("")}</div>`;
  ov.hidden = false; const b2 = ov.querySelector(".bx-body"); if(b2) b2.scrollTop = y; }
function openBExo(pid){ bxPid = pid; drawBExo(); const b = $("#bexo .bx-body"); if(b) b.scrollTop = 0; }
function closeBExo(){ const ov = $("#bexo"); if(ov) ov.hidden = true; bxPid = null; }
document.addEventListener("click", e => { const z = e.target.closest && e.target.closest("#bxzoom"); if(z){ z.remove(); return; }
  const card = e.target.closest && e.target.closest("#bexo .bx-c"); if(!card || e.target.closest("button")) return; const b = card.querySelector("[data-id]"); if(!b) return; const d = bxDef(b.dataset.id); if(!d) return;
  const ov = document.createElement("div"); ov.id = "bxzoom"; ov.innerHTML = `<div class="bxz-b"><div class="bxz-h"><b>${esc(d.t)}</b><span>${BX_LV[d.lv].r}</span></div><div class="bxz-c">${bxSvg(d.id)}<div><p><i>Technique :</i> ${esc(d.tech)}</p><p><i>Exercice :</i> ${esc(d.ex)}</p><p><i>Objectif :</i> ${esc(d.obj)}</p></div></div><small>Touche n’importe où pour fermer</small></div>`; document.body.appendChild(ov); });
{ const st = document.createElement("style"); st.textContent = "@css:badminton/exercices.css"; document.head.appendChild(st); }
function setBExo(id, v){ const d = bxDef(id); if(!d) return; const R = BX_RES.find(x => x[0] === v); S.events = S.events || [];
  const i = S.events.findIndex(e => e.kind === "exo" && e.pid === bxPid && e.exo === id && e.seance === S.seance);
  if(i >= 0 && S.events[i].res === v){ S.events.splice(i, 1); toast("Exercice retiré"); }
  else if(i >= 0){ Object.assign(S.events[i], {res:v, pts:R[2], reason:`Exo « ${d.t} » : ${R[1].replace(/^\S+ /, "")}`, ts:Date.now()}); toast(`${d.t} : noté`); }
  else { S.events.push({id:uid(), ts:Date.now(), seance:S.seance, pid:bxPid, pts:R[2], kind:"exo", exo:id, res:v, reason:`Exo « ${d.t} » : ${R[1].replace(/^\S+ /, "")}`}); toast(`${d.t} : noté`); }
  syncBadges(compute(), null); save(); renderAll(); drawBExo(); if(S.events.some(e => e.kind === "exo" && e.pid === bxPid && e.exo === id && e.seance === S.seance)) EPS_SND("ok"); }
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("#bexo [data-bx]"); if(!t) return; const a = t.dataset.bx;
  if(a === "close") closeBExo(); else if(a === "th"){ bxTh = t.dataset.v; try { EPSStore.setItem("eps.bxth", bxTh); } catch(x){} drawBExo(); const b = $("#bexo .bx-body"); if(b) b.scrollTop = 0; } else if(a === "res") setBExo(t.dataset.id, t.dataset.v); });
document.addEventListener("keydown", e => { if(e.key === "Escape" && $("#bexo") && !$("#bexo").hidden) closeBExo(); });
{ const st = document.createElement("style"); st.textContent = "@css:badminton/exercices-fenetre.css"; document.head.appendChild(st); }


const BAD_PLUS = [...ROLES.map(r => ({t:r.ico + " " + r.t, k:r.k})), {t:"🤝 Entraide"}, {t:"🏅 Fair-play exemplaire"}, {t:"📣 Encourage les autres"}];
const BAD_MOINS = ["Manque de fair-play","Tentative de triche","Triche","Énervement excessif","Contestation ou insulte","Matériel maltraité (raquette jetée…)"];
$("#pmCfgBtn").addEventListener("click", () => withPin(badPMcfg));
function badPMdef(){ return {steps:[1,2,3,5], val:1, plus:BAD_PLUS.map(r => r.k ? {t:r.t, pts:rolePts(r.k)} : {t:r.t, pts:null}), minus:BAD_MOINS.map(t => ({t, pts:null}))}; }
function badCfg(){ const c = S.settings.pm; return c && c.plus ? c : badPMdef(); }
function badPMcfg(){ EPS_PMCFG.open({title:"Badminton", cfg:badCfg(), defaults:badPMdef(), valHelp:"Nombre de points de classement donnés (ou retirés) pour 1 point. Exemple : 1 → un bonus de +3 donne 3 points au classement.", valUnit:"point(s) de classement", valStep:0.5, onSave:c => { S.settings.pm = c; save(); renderAll(); }}); }
function badPM(pid, sg){ const p = P(pid); if(!p) return; const C = badCfg();
  EPS_PM.open({name:fullName(p), sign:sg, plus:C.plus, minus:C.minus, steps:C.steps, onCfg:badPMcfg, stepNote:C.val !== 1 ? `1 point = ${String(C.val).replace(".", ",")} au classement` : "",
    get:() => { const H = (S.events || []).filter(e => e.pid === pid && (e.kind === "role" || e.kind === "pen" || e.kind === "bonus")); return {total:H.reduce((a, e) => a + (Number(e.pts) || 0), 0), hist:H.map(e => ({ts:e.ts, pts:e.pts, reason:e.reason}))}; },
    onAdd:(reason, pts) => { pts = Math.round(pts * (badCfg().val ?? 1) * 10) / 10; if(pts < 0){ flash = {w:null, l:pid, prev:{...compute().rank}}; } if($("#v-classement") && !$("#v-classement").classList.contains("on")) goView("classement"); addEvent(pid, pts, pts > 0 ? "role" : "pen", String(reason), true); toast(`${shortName(p)} : ${pts > 0 ? "+" : ""}${pts} (${reason})`); },
    onDel:ts => { S.events = (S.events || []).filter(e => !(e.pid === pid && String(e.ts) === String(ts))); save(); renderAll(); } }); }
function openPen(pid){ const p = P(pid); if(!p) return; $("#penWho").textContent = fullName(p); $("#penBonus").innerHTML = ROLES.map(r => `<button class="btn alt" data-prole="${r.k}">${r.ico} ${esc(r.t)} <b>+${rolePts(r.k)}</b></button>`).join(""); $("#penEv").innerHTML = evList(pid); $("#dlgPen").dataset.pid = pid; $("#penPts").value = "2"; $("#penOther").value = ""; $$("#penReasons .chip").forEach(c => c.setAttribute("aria-pressed", "false")); $("#dlgPen").showModal(); }
function guestMedian(){ const C = compute(); const v = activePlayers().filter(p => !p.guest).map(p => C.pts[p.id]).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : (Number(S.settings.initTop) || 50); }
function closeGuests(force){
  const gs = S.players.filter(p => p.guest && p.active !== false && (force || (p.gSeance ?? 0) <= S.seance));
  if(!gs.length) return 0; const nm = currentClass() ? currentClass().name : "";
  gs.forEach(g => {
    const se = g.gSeance ?? S.seance; let sum = 0, w = 0, l = 0;
    S.matches.filter(m => m.seance === se).forEach(m => { if(m.w === g.id){ sum += m.wPts; w++; } if(m.l === g.id){ sum += m.lPts; l++; } if(m.cw === g.id) sum += m.cwPts || 0; if(m.cl === g.id) sum += m.clPts || 0; });
    (S.events || []).filter(e => e.pid === g.id).forEach(e => sum += Number(e.pts) || 0);
    if(g.from && g.origId && CLS.list.some(c => c.id === g.from) && (w + l || sum)){
      const D = loadClass(g.from); if(D){ D.events = D.events || []; D.events.push({id:uid(), ts:Date.now(), seance:D.seance || 1, pid:g.origId, pts:sum, kind:"joint", reason:`Séance commune avec ${nm} (${w} V – ${l} D)`}); writeClass(g.from, D); const c = CLS.list.find(x => x.id === g.from); if(c) c.updated = Date.now(); saveIndex(); }
    }
    g.active = false;
  });
  save(); return gs.length;
}
{ const _sns = startNewSeance; startNewSeance = function(){ const n = closeGuests(false); const r = _sns.apply(this, arguments); if(n) toast(`${n} élève${n>1?"s":""} invité${n>1?"s":""} retiré${n>1?"s":""} du classement (leurs points restent acquis)`); return r; }; }
function renderClsExtra(){
  const box = $("#clsExtra"); if(!box) return; const cid = CLS.current; const E = window.ESC ? ESC.info(cid) : {list:[]};
  const others = CLS.list.filter(c => c.id !== cid); const guests = S.players.filter(p => p.guest && p.active !== false);
  box.innerHTML = `<h3 style="margin:16px 0 6px">📅 Séances de la classe</h3>
    <div class="cs-grid"><div><b>🏸 Badminton</b>${S.seances.slice().reverse().map(x => { const k = S.matches.filter(m => m.seance === x.n).length;
      return `<div class="cs-row"><span>Séance ${x.n} · ${frDate(x.date)} · ${k} match${k>1?"s":""}</span><button class="mini" data-cs-view="${x.n}">Voir / corriger</button></div>`; }).join("")}</div>
    <div><b>🧗 Escalade</b>${(E.list || []).slice().reverse().map(x => `<div class="cs-row"><span>Séance ${x.n} · ${frDate(x.date)} · ${x.climbs} voie${x.climbs>1?"s":""}</span><button class="mini" data-es-view="${x.id}">Voir / corriger</button></div>`).join("") || `<div class="cs-row"><span style="color:var(--muted)">Aucune séance d’escalade</span></div>`}</div></div>
    <h3 style="margin:16px 0 6px">👥 Élèves invités pour une séance</h3>
    <p style="margin:0 0 8px;color:var(--muted);font-size:14px">Ils entrent dans le classement pendant la séance ${S.seance} seulement. À la séance suivante ils disparaissent ; les points de leurs adversaires restent acquis. Pour une autre de tes classes, leurs points gagnés sont reportés dans leur propre classe.</p>
    <div class="cls-add">${others.length ? `<select id="gClass" aria-label="Classe à inviter">${others.map(c => `<option value="${c.id}">${c.emo ? c.emo + " " : ""}${esc(c.name)}</option>`).join("")}</select><button class="btn" data-g-class="1">＋ Inviter toute cette classe</button>` : `<span style="color:var(--muted)">Crée d’autres classes pour pouvoir les inviter.</span>`}</div>
    <textarea id="gPaste" rows="3" style="width:100%;margin-top:8px" placeholder="Ou colle des noms d’élèves invités, un par ligne (NOM Prénom)"></textarea>
    <div class="row-actions" style="margin-top:6px"><button class="btn alt" data-g-paste="1">＋ Ajouter ces élèves invités</button>${guests.length ? `<button class="btn warn" data-g-end="1">Terminer la séance commune (${guests.length} invité${guests.length>1?"s":""})</button>` : ""}</div>`;
}
$("#dlgClass").addEventListener("click", e => {
  const t = e.target.closest("[data-cs-view],[data-cs-clear],[data-cs-delcur],[data-es-view],[data-es-del],[data-g-class],[data-g-paste],[data-g-end]"); if(!t) return;
  const cid = CLS.current;
  if(t.dataset.csView){ const n = Number(t.dataset.csView); $("#dlgClass").close(); closeHome(); goView("historique"); const sel = $("#histSeance"); sel.value = String(n); renderHist(); return; }
  if(t.dataset.csDelcur){ if(deleteCurrentSeance()){ renderClassDlg(); renderClsExtra(); } return; }
  if(t.dataset.csClear){ const n = Number(t.dataset.csClear); const ms = S.matches.filter(m => m.seance === n); if(!confirm(`Supprimer les ${ms.length} matchs de la séance ${n} ? Un point de restauration est créé avant.`)) return;
    snapshot(`Avant effacement de la séance ${n}`); ms.forEach(m => dropBadgesOf(m.id)); S.matches = S.matches.filter(m => m.seance !== n); S.events = (S.events || []).filter(x => x.seance !== n); replayFrom(0); save(); renderClsExtra(); toast(`Séance ${n} vidée`); return; }
  if(t.dataset.esView){ $("#dlgClass").close(); closeHome(); ESC.start(cid, "archive", false, t.dataset.esView); return; }
  if(t.dataset.esDel){ if(!confirm("Supprimer cette séance d’escalade et toutes ses voies ?")) return; ESC.delSession(cid, t.dataset.esDel); renderClsExtra(); return; }
  if(t.dataset.gClass){ const oid = $("#gClass").value, D = loadClass(oid), oc = CLS.list.find(c => c.id === oid); if(!D || !oc) return;
    const sv = S; let C2; try { S = D; migrate(); C2 = compute(); } finally { S = sv; }
    let n = 0; (D.players || []).filter(p => p.active !== false).forEach(p => { if(S.players.some(q => q.guest && q.origId === p.id && q.gSeance === S.seance)) return;
      S.players.push({id:uid(), nom:p.nom, prenom:p.prenom, sexe:p.sexe, naissance:p.naissance || "", classe:oc.name, init:C2.pts[p.id] ?? (Number(S.settings.initTop) || 50), active:true, guest:true, gSeance:S.seance, from:oid, origId:p.id}); n++; });
    save(); renderClassDlg(); renderClsExtra(); renderAll(); toast(`${n} élève${n>1?"s":""} de ${oc.name} invité${n>1?"s":""} pour la séance ${S.seance}`); return; }
  if(t.dataset.gPaste){ const lines = $("#gPaste").value.split(/\n+/).map(x => x.trim()).filter(Boolean); if(!lines.length){ $("#gPaste").focus(); return; } const init = guestMedian();
    lines.forEach(l => { const parts = l.split(/[\t;,]+|\s+/).filter(Boolean); const up = parts.filter(x => x === x.toUpperCase() && /[A-ZÀ-Ý]/.test(x)); let nom, prenom;
      if(up.length && up.length < parts.length){ nom = up.join(" "); prenom = parts.filter(x => !up.includes(x)).join(" "); } else { nom = (parts[0] || "").toUpperCase(); prenom = parts.slice(1).join(" "); }
      S.players.push({id:uid(), nom, prenom, sexe:"", naissance:"", classe:"Invité", init, active:true, guest:true, gSeance:S.seance}); });
    save(); $("#gPaste").value = ""; renderClassDlg(); renderClsExtra(); renderAll(); toast(`${lines.length} élève${lines.length>1?"s":""} invité${lines.length>1?"s":""} ajouté${lines.length>1?"s":""} (${init} points)`); return; }
  if(t.dataset.gEnd){ if(!confirm("Terminer la séance commune ? Les invités quittent le classement et leurs points sont reportés dans leur classe.")) return; const n = closeGuests(true); renderClassDlg(); renderClsExtra(); renderAll(); toast(`${n} invité${n>1?"s":""} retiré${n>1?"s":""}`); return; }
});
$("#fiche").addEventListener("click", e => {
  const id = $("#selFiche").value; if(!id || !P(id)) return;
  const r = e.target.closest("[data-role]"); if(r){ const ro = ROLES.find(x => x.k === r.dataset.role); withPin(() => { addEvent(id, rolePts(ro.k), "role", ro.t); toast(`${shortName(P(id))} : +${rolePts(ro.k)} points (${ro.t})`); }); return; }
  if(e.target.closest("[data-pen]")){ withPin(() => openPen(id)); return; }
  const d = e.target.closest("[data-evdel]"); if(d){ withPin(() => { S.events = (S.events || []).filter(x => x.id !== d.dataset.evdel); save(); renderAll(); toast("Annulé"); }); }
});
$("#penReasons").addEventListener("click", e => { const c = e.target.closest(".chip"); if(!c) return; $$("#penReasons .chip").forEach(x => x.setAttribute("aria-pressed", x === c)); });
$("#penEv").addEventListener("click", e => { const d = e.target.closest("[data-evdel]"); if(!d) return; withPin(() => { const pid = $("#dlgPen").dataset.pid; S.events = (S.events || []).filter(x => x.id !== d.dataset.evdel); save(); renderAll(); $("#penEv").innerHTML = evList(pid); toast("Annulé"); }); });
$("#penBonus").addEventListener("click", e => { const b = e.target.closest("[data-prole]"); if(!b) return; const pid = $("#dlgPen").dataset.pid; const ro = ROLES.find(x => x.k === b.dataset.prole); if(!ro || !pid) return; $("#dlgPen").close(); addEvent(pid, rolePts(ro.k), "role", ro.t, true); toast(`${shortName(P(pid))} : +${rolePts(ro.k)} points (${ro.t})`); });
$("#penOk").addEventListener("click", () => { const pid = $("#dlgPen").dataset.pid; const ch = $("#penReasons .chip[aria-pressed=true]"); const reason = $("#penOther").value.trim() || (ch ? ch.textContent : ""); if(!reason){ toast("Choisis une raison"); return; }
  const n = Math.max(1, Number($("#penPts").value) || 1); $("#dlgPen").close(); flash = {w:null, l:pid, prev:{...compute().rank}}; if($("#v-classement") && !$("#v-classement").classList.contains("on")) goView("classement"); addEvent(pid, -n, "pen", reason, true); clearTimeout(addEvent._t); addEvent._t = setTimeout(() => { flash = null; }, 4000); toast(`${shortName(P(pid))} : −${n} point${n>1?"s":""} (${reason})`); EPS_SND("lose"); });
/* ----- bilan séance / cycle ----- */
function renderBilan(){
  const sel = $("#bilScope"), v = sel.value || "cycle";
  sel.innerHTML = `<option value="cycle">Tout le cycle</option>` + S.seances.slice().reverse().map(x => `<option value="${x.n}">Séance ${x.n} (${frDate(x.date)})</option>`).join(""); sel.value = v;
  const C = compute(), BP = Number(S.settings.pts?.badgePts ?? 5), inP = se => v === "cycle" || se === Number(v);
  const ms = S.matches.filter(m => inP(m.seance)), mids = new Set(ms.map(m => m.id));
  const rows = S.players.filter(p => p.active !== false || ms.some(m => m.w === p.id || m.l === p.id)).map(p => {
    let g = 0, w = 0, l = 0, co = 0; ms.forEach(m => { if(m.w === p.id){ g += m.wPts; w++; } if(m.l === p.id){ g += m.lPts; l++; } if(m.cw === p.id){ g += m.cwPts || 0; co++; } if(m.cl === p.id){ g += m.clPts || 0; co++; } });
    const bd = Object.entries(S.badges[p.id] || {}).filter(([k, mid]) => BADGE_KEYS.has(k) && (v === "cycle" || mids.has(mid))).length; g += bd * BP;
    const ev = (S.events || []).filter(e => e.pid === p.id && inP(e.seance) && e.kind !== "reset").reduce((a, e) => a + (Number(e.pts) || 0), 0); g += ev;
    return {p, g: v === "cycle" ? C.pts[p.id] : g, gain: v === "cycle" ? C.pts[p.id] - (Number(p.init) || 0) : g, w, l, co, bd, ev};
  }).sort((a, b) => b.g - a.g || a.p.nom.localeCompare(b.p.nom, "fr"));
  $("#bilLead").textContent = v === "cycle" ? `Classement du cycle : ${S.matches.length} matchs, ${S.seances.length} séance${S.seances.length>1?"s":""}` : `Bilan de la séance ${v} : ${ms.length} match${ms.length>1?"s":""}, classé par points gagnés pendant la séance`;
  let rk = 0, prev = null; $("#bilTable").innerHTML = `<thead><tr><th>Rang</th><th>Élève</th><th>${v === "cycle" ? "Points" : "Points gagnés"}</th>${v === "cycle" ? "<th>Gain depuis le départ</th>" : ""}<th>V – D</th><th>Coachings</th><th>Badges (+${BP})</th><th>Rôles / pénalités</th></tr></thead><tbody>${rows.map((x, i) => { if(x.g !== prev){ rk = i + 1; prev = x.g; }
    return `<tr><td><b>${rk}</b></td><td>${esc(fullName(x.p))}${x.p.guest ? ' <span class="sx">Invité</span>' : ""}</td><td><b>${x.g > 0 && v !== "cycle" ? "+" : ""}${x.g}</b></td>${v === "cycle" ? `<td>${x.gain > 0 ? "+" : ""}${x.gain}</td>` : ""}<td>${x.w} – ${x.l}</td><td>${x.co}</td><td>${x.bd}</td><td>${x.ev ? (x.ev > 0 ? "+" : "") + x.ev : ""}</td></tr>`; }).join("")}</tbody>`;
}
$("#bilScope").addEventListener("change", renderBilan);
{ const _ra = renderAll; renderAll = function(a){ _ra(a); if(current() === "bilan") renderBilan(); }; }
/* ----- alerte sauvegarde automatique ----- */
let saveWarnAt = 0;
function autosaveOk(){ return (autoTarget() && !fileErr) || cloudState === "on"; }
/* À l’ouverture du logiciel, il faut obligatoirement ouvrir son fichier .json (ou en créer un) : la fenêtre ne se ferme pas avant. */
function epsSaveCheck(force){
  if(docReady || fileHandle || cloudState === "on") return; if($("#dlgSave").open) return; saveWarnAt = Date.now();
  const fs = typeof window.showOpenFilePicker === "function" && topLevel, B = [];
  B.push(`<button class="btn doc-main" data-doc="open"><span class="doc-ico">📂</span><span>Ouvrir mon fichier .json…<small>${docLast && fs ? "la fenêtre s’ouvre dans le dossier du dernier fichier" : "le moyen le plus sûr : choisissez votre fichier de classes"}</small></span></button>`);
  if(docLast && fs) B.push(`<button class="btn alt" data-doc="reopen">🔁 Rouvrir « ${esc(docLast.name)} »<small>le fichier utilisé la dernière fois</small></button>`);
  B.push(`<button class="btn alt" data-doc="new">💾 Créer un nouveau fichier…<small>première utilisation, ou nouvelle année</small></button>`);
  $("#saveWarnBtns").innerHTML = B.join(""); $("#dlgSave").showModal();
}
let docSkip = false;   // fermé volontairement avec la croix (test) : on ne le rouvre plus
$("#docSkip").addEventListener("click", () => { docSkip = true; $("#dlgSave").close(); toast("Sans fichier : les modifications restent seulement dans ce navigateur. 📂 Ouvrir reste disponible en haut."); });
$("#dlgSave").addEventListener("cancel", e => { if(!docReady && !docSkip) e.preventDefault(); });
$("#dlgSave").addEventListener("close", () => { if(!docReady && !docSkip && !fileHandle && cloudState !== "on") setTimeout(() => { const d = $("#dlgSave"); if(!d.open) d.showModal(); }, 0); });   // Échap ne suffit pas à fermer la fenêtre obligatoire
$("#saveWarnBtns").addEventListener("click", async e => { const b = e.target.closest("[data-doc]"); if(!b) return; const k = b.dataset.doc;
  if(k === "new" && CLS.list.length && !confirm("Créer un nouveau fichier avec les classes actuellement dans ce navigateur ?\n\nSi vous avez déjà un fichier .json, choisissez plutôt « 📂 Ouvrir mon fichier » : c’est lui qui contient vos dernières données.")) return;
  if(k === "reopen") await openDoc(docLast); else if(k === "open") await openDoc(); else await saveAsDoc(); });
/* ==================== Gestion des séances (espace enseignant) ==================== */
function badSess(cid){ const D = cid === CLS.current ? S : loadClass(cid); if(!D) return []; if(!(D.badStarted || (D.matches || []).length || (D.events || []).length || D.seance > 1)) return [];
  return (D.seances || []).map(x => { const z = D.zz && D.zz[x.n]; const k = z ? z.matches.length : (D.matches || []).filter(m => m.seance === x.n).length;
    return {id:String(x.n), n:x.n, date:x.date, closed:x.n !== D.seance, sleep:!!z, stat:k + " match" + (k>1?"s":"")}; }); }
function badOp(cid, n, op){ if(cid !== CLS.current) switchClass(cid); n = +n; S.zz = S.zz || {}; S.events = S.events || [];
  const fin = () => { S.matches.sort((a, b) => a.seance - b.seance); replayFrom(0); try { syncBadges(compute(), null); } catch(e){} save(); };
  const relab = f => { S.matches.forEach(m => m.seance = f(m.seance)); S.events.forEach(e => { if(e.seance != null) e.seance = f(e.seance); });
    const z = {}; Object.keys(S.zz).forEach(k => { const v = S.zz[k]; v.matches.forEach(m => m.seance = f(m.seance)); v.events.forEach(e => e.seance = f(e.seance)); z[f(+k)] = v; }); S.zz = z; };
  if(op === "sleep"){ if(n === S.seance){ toast("C’est la séance en cours : démarre d’abord une nouvelle séance pour la mettre en veille"); return false; }
    snapshot(`Avant mise en veille de la séance ${n}`); const ms = S.matches.filter(m => m.seance === n); ms.forEach(m => dropBadgesOf(m.id));
    S.zz[n] = {matches:ms, events:S.events.filter(e => e.seance === n)}; S.matches = S.matches.filter(m => m.seance !== n); S.events = S.events.filter(e => e.seance !== n); fin(); return true; }
  if(op === "wake"){ const z = S.zz[n]; if(!z) return false; delete S.zz[n]; S.matches = S.matches.concat(z.matches); S.events = S.events.concat(z.events); fin(); return true; }
  if(op === "del"){ if(n === S.seance && !S.zz[n]){ const r = deleteCurrentSeance(); if(r){ try { syncBadges(compute(), null); } catch(e){} save(); } return r; }
    const ms = S.matches.filter(m => m.seance === n);
    if(!confirm(`Supprimer définitivement la séance ${n}${ms.length ? ` et ses ${ms.length} match${ms.length>1?"s":""}` : ""} ?\nLes séances suivantes sont renumérotées.\n\nUn point de restauration est créé avant.`)) return false;
    snapshot(`Avant suppression de la séance ${n}`); ms.forEach(m => dropBadgesOf(m.id)); S.matches = S.matches.filter(m => m.seance !== n); S.events = S.events.filter(e => e.seance !== n); delete S.zz[n];
    if(S.seances.length > 1){ S.seances = S.seances.filter(x => x.n !== n); const f = k => k > n ? k - 1 : k; relab(f); S.seances.forEach(x => x.n = f(x.n)); S.seance = f(S.seance); S.players.forEach(p => { if(p.gSeance != null) p.gSeance = f(p.gSeance); }); }
    fin(); return true; }
  const act = S.seances.map(x => x.n).filter(k => !S.zz[k]).sort((a, b) => a - b); const i = act.indexOf(n); const m = act[op === "up" ? i - 1 : i + 1]; if(i < 0 || m == null) return false;
  snapshot(`Avant échange des séances ${n} et ${m}`); relab(k => k === n ? m : k === m ? n : k); fin(); return true; }
const SM_A = [["badminton","🏸 Badminton"],["escalade","🧗 Escalade"],["musculation","💪 Musculation"],["acrosport","🤸 Acrosport"]];
const SM_M = {escalade:"ESC", musculation:"MUSC", acrosport:"ACRO"};
function smList(a, cid){ if(a === "badminton") return badSess(cid); const M = window[SM_M[a]]; return M && M.sess ? M.sess(cid) : []; }
function renderSessMgr(){ const m = $("#sessMgr"); if(!m) return; const cid = m.dataset.cid; const c = CLS.list.find(x => x.id === cid) || {};
  m.innerHTML = `<div class="sm-card" role="dialog" aria-label="Gérer les séances"><div class="sm-h"><h2>📅 Gérer les séances</h2>
    <select id="smCls" aria-label="Classe">${CLS.list.map(x => `<option value="${x.id}" ${x.id === cid ? "selected" : ""}>${x.emo ? x.emo + " " : ""}${esc(x.name)}</option>`).join("")}</select>
    <span class="sm-tip"><b>▲▼</b> échanger avec la séance voisine · <b>💤</b> mettre en veille (grisée, ne compte plus) · <b>▶</b> réactiver · <b>🗑</b> supprimer</span><button class="sm-x" data-sm-close="1">✕ Fermer</button></div>
    <div class="sm-g">${SM_A.map(([a, l]) => { const L = smList(a, cid); const act = L.filter(x => !x.sleep); const nz = L.length - act.length;
      return `<section class="sm-col sm-${a}"><h3>${l}<small>${act.length} séance${act.length>1?"s":""}${nz ? ` · ${nz} en veille` : ""}</small></h3><div class="sm-l">${L.length ? L.map(x => { const ai = act.indexOf(x);
        return `<div class="sm-s${x.sleep ? " off" : ""}${!x.sleep && !x.closed ? " cur" : ""}"><div class="sm-t"><b>Séance${x.n ? " " + x.n : ""}</b>${x.sleep ? '<i class="sm-st z">💤 En veille</i>' : !x.closed ? '<i class="sm-st o">En cours</i>' : ""}<span>${x.date ? frDate(x.date) + " · " : ""}${x.stat}</span></div>
        <div class="sm-b" data-a="${a}" data-id="${x.id}">${x.sleep ? `<button data-sm="wake" class="wk" title="Réactiver la séance">▶ Réactiver</button>` : `<button data-sm="up" ${ai <= 0 ? "disabled" : ""} title="Échanger avec la séance précédente" aria-label="Monter">▲</button><button data-sm="down" ${ai >= act.length - 1 ? "disabled" : ""} title="Échanger avec la séance suivante" aria-label="Descendre">▼</button><button data-sm="sleep" title="Mettre en veille" aria-label="Mettre en veille">💤</button>`}<button data-sm="del" class="del" title="Supprimer la séance" aria-label="Supprimer">🗑</button></div></div>`; }).join("") : `<p class="sm-e">Aucune séance</p>`}</div></section>`; }).join("")}</div></div>`; }
function openSessMgr(){ let m = $("#sessMgr"); if(!m){ m = document.createElement("div"); m.id = "sessMgr"; document.body.appendChild(m);
    m.addEventListener("click", e => { if(e.target === m || e.target.closest("[data-sm-close]")){ m.remove(); renderHome(); return; }
      const b = e.target.closest("[data-sm]"); if(!b || b.disabled) return; const w = b.parentElement, a = w.dataset.a, id = w.dataset.id, op = b.dataset.sm, cid = m.dataset.cid;
      let ok = true;
      if(a === "badminton") ok = badOp(cid, id, op);
      else { if(op === "del" && !confirm("Supprimer définitivement cette séance et tout ce qui y a été noté ?")) return; const M = window[SM_M[a]]; if(M && M.sop) M.sop(cid, id, op); }
      if(ok === false) return; renderSessMgr();
      toast({sleep:"💤 Séance mise en veille", wake:"▶ Séance réactivée", del:"🗑 Séance supprimée", up:"⇅ Séances échangées", down:"⇅ Séances échangées"}[op]); });
    m.addEventListener("change", e => { if(e.target.id === "smCls"){ m.dataset.cid = e.target.value; homeSel = e.target.value; renderSessMgr(); } }); }
  m.dataset.cid = homeSel || (CLS.list[0] && CLS.list[0].id) || ""; renderSessMgr(); }
$("#homeSessMgr").addEventListener("click", () => withPin(openSessMgr));
document.addEventListener("keydown", e => { if(e.key === "Escape" && $("#sessMgr")){ $("#sessMgr").remove(); renderHome(); } });
{ const st = document.createElement("style"); st.textContent = "@css:badminton/appel.css"; document.head.appendChild(st); }
$("#homeProf").addEventListener("click", () => { if(homeEdit){ homeEdit = false; renderHome(); return; } withPin(() => { homeEdit = true; if(!homeSel && CLS.list[0]) homeSel = CLS.list[0].id; renderHome(); toast("Glisse les classes et les activités pour les ranger"); }); });
$("#homeEditDone").addEventListener("click", () => { homeEdit = false; renderHome(); });
$("#homeSnd").addEventListener("click", () => { try { EPSStore.setItem("eps.snd", sndOn() ? "0" : "1"); } catch(e){} homePrefs(); if(sndOn()) EPS_SND("ok"); });
$("#homeHC").addEventListener("click", e => { e.stopPropagation(); lookMenu($("#homeHC")); });
$("#homeTheme").addEventListener("click", () => { try { EPSStore.setItem("eps.theme", lookTheme() === "dark" ? "light" : "dark"); } catch(e){} applyLook(); toast(lookTheme() === "dark" ? "🌙 Mode sombre" : "☀️ Mode clair"); });
setTimeout(applyHC, 0);
document.addEventListener("eps-lock", () => { if(homeEdit){ homeEdit = false; if(!$("#home").hidden) renderHome(); } });
{ let drg = null;
  $("#home").addEventListener("dragstart", e => { const el = e.target.closest && e.target.closest("[data-drag]"); if(!el || !homeEdit) return; drg = {k:el.dataset.drag, id:el.dataset.id}; try { e.dataTransfer.setData("text/plain", el.dataset.id); e.dataTransfer.effectAllowed = "move"; } catch(x){} el.classList.add("dragging"); });
  $("#home").addEventListener("dragover", e => { if(!drg) return; const el = e.target.closest && e.target.closest(`[data-drag="${drg.k}"]`); $$("#home .dropover").forEach(x => { if(x !== el) x.classList.remove("dropover"); }); if(!el) return; e.preventDefault(); if(el.dataset.id !== drg.id) el.classList.add("dropover"); });
  $("#home").addEventListener("drop", e => { if(!drg) return; const el = e.target.closest && e.target.closest(`[data-drag="${drg.k}"]`); e.preventDefault(); const d = drg; drg = null; if(!el || el.dataset.id === d.id){ renderHome(); return; }
    const cur = [...$$(`#home [data-drag="${d.k}"]`)].map(x => x.dataset.id); const from = cur.indexOf(d.id); cur.splice(from, 1); let to = cur.indexOf(el.dataset.id); if(from <= to) to++; cur.splice(to, 0, d.id);
    const o = homeOrder(); o[d.k === "cls" ? "cls" : "act"] = cur; homeOrderSave(o); renderHome(); });
  $("#home").addEventListener("dragend", () => { drg = null; $$("#home .dragging, #home .dropover").forEach(x => x.classList.remove("dragging", "dropover")); });
}

function guestAddClass(oid){ const D = loadClass(oid), oc = CLS.list.find(c => c.id === oid); if(!D || !oc || oid === CLS.current) return 0;
  const sv = S; let C2; try { S = D; migrate(); C2 = compute(); } finally { S = sv; }
  let n = 0; (D.players || []).filter(p => p.active !== false && !p.guest).forEach(p => { if(S.players.some(q => q.guest && q.active !== false && q.origId === p.id)) return;
    S.players.push({id:uid(), nom:p.nom, prenom:p.prenom, sexe:p.sexe, naissance:p.naissance || "", classe:oc.name, init:C2.pts[p.id] ?? (Number(S.settings.initTop) || 50), active:true, guest:true, gSeance:S.seance, from:oid, origId:p.id}); n++; });
  save(); return n; }
function guestAddPaste(txt, label){ const lines = String(txt || "").split(/\n+/).map(x => x.trim()).filter(Boolean); if(!lines.length) return 0; const init = guestMedian();
  lines.forEach(l => { const parts = l.split(/[\t;,]+|\s+/).filter(Boolean); const up = parts.filter(x => x === x.toUpperCase() && /[A-ZÀ-Ý]/.test(x)); let nom, prenom;
    if(up.length && up.length < parts.length){ nom = up.join(" "); prenom = parts.filter(x => !up.includes(x)).join(" "); } else { nom = (parts[0] || "").toUpperCase(); prenom = parts.slice(1).join(" "); }
    S.players.push({id:uid(), nom, prenom, sexe:"", naissance:"", classe:label || "Invité", init, active:true, guest:true, gSeance:S.seance}); });
  save(); return lines.length; }
function guestRemove(id){ const g = S.players.find(p => p.id === id && p.guest); if(!g) return; if(!S.matches.some(m => [m.w, m.l, m.cw, m.cl].includes(id)) && !(S.events || []).some(e => e.pid === id)) S.players = S.players.filter(p => p.id !== id); else g.active = false; save(); }
function inviteHtml(){
  const others = CLS.list.filter(c => c.id !== CLS.current), guests = S.players.filter(p => p.guest && p.active !== false);
  const groups = {}; guests.forEach(g => { const k = g.from ? (CLS.list.find(c => c.id === g.from) || {}).name || g.classe : (g.classe || "Invités"); (groups[k] = groups[k] || []).push(g); });
  return `<div class="inv-grid">
   <div class="panel"><h3>🏫 Une de mes classes</h3><p class="lead" style="font-size:14px">Ses élèves rejoignent le classement avec leurs propres points. Leurs points gagnés aujourd’hui retourneront dans leur classe.</p>
     <div class="inv-classes">${others.map(c => { const i = classInfo(c.id); const already = guests.some(g => g.from === c.id); return `<button class="inv-c ${already ? "on" : ""}" data-inv-class="${c.id}" ${already ? "disabled" : ""}><b>${c.emo ? c.emo + " " : ""}${esc(c.name)}</b><span>${i.n} élève${i.n>1?"s":""}${already ? " · déjà invitée" : ""}</span></button>`; }).join("") || `<p style="color:var(--muted)">Aucune autre classe dans l’accueil.</p>`}</div></div>
   <div class="panel"><h3>✍️ Élèves que je ne connais pas</h3><p class="lead" style="font-size:14px">Classe d’un collègue : tape ou colle les noms, un élève par ligne (NOM Prénom). Ils partent avec les points du milieu du classement.</p>
     <input type="text" id="invLabel" placeholder="Nom de leur classe (ex. 4eA de M. Durand)" style="width:100%;margin-bottom:8px">
     <textarea id="invPaste" rows="6" style="width:100%" placeholder="DUPONT Jean&#10;MARTIN Lucie&#10;…"></textarea>
     <div class="row-actions" style="margin-top:8px"><button class="btn" data-inv-paste="1">＋ Ajouter ces élèves</button></div></div>
  </div>
  <div class="panel" style="margin-top:14px"><h3>👥 Invités de la séance ${S.seance} (${guests.length})</h3>
   ${guests.length ? Object.entries(groups).map(([k, gs]) => `<div class="inv-grp"><b>${esc(k)}</b> · ${gs.length} élève${gs.length>1?"s":""}<div class="inv-list">${gs.map(g => `<span class="inv-p">${esc(fullName(g))} <button class="mini" data-inv-del="${g.id}" title="Retirer">✕</button></span>`).join("")}</div></div>`).join("") + `<div class="row-actions" style="margin-top:10px"><button class="btn warn" data-inv-end="1">Terminer la séance commune</button></div>`
     : `<p style="color:var(--muted);margin:0">Aucun invité pour l’instant. Ils resteront le temps de la séance ${S.seance} puis quitteront le classement automatiquement.</p>`}</div>`;
}
function renderInvite(){ const b = $("#invBox"); if(b) b.innerHTML = inviteHtml(); }
function inviteAction(t){
  if(t.dataset.invClass){ const n = guestAddClass(t.dataset.invClass); toast(`${n} élève${n>1?"s":""} invité${n>1?"s":""} pour la séance ${S.seance}`); return true; }
  if(t.dataset.invPaste){ const root = t.closest(".inv-root") || document; const ta = root.querySelector("#invPaste"), lb = root.querySelector("#invLabel"); const n = guestAddPaste(ta.value, lb.value.trim()); if(!n){ ta.focus(); return false; } toast(`${n} élève${n>1?"s":""} ajouté${n>1?"s":""} au classement`); return true; }
  if(t.dataset.invDel){ guestRemove(t.dataset.invDel); return true; }
  if(t.dataset.invEnd){ if(!confirm("Terminer la séance commune ? Les invités quittent le classement et leurs points sont reportés dans leur classe.")) return false; const n = closeGuests(true); toast(`${n} invité${n>1?"s":""} retiré${n>1?"s":""}`); return true; }
  return false;
}
$("#v-inviter").addEventListener("click", e => { const t = e.target.closest("[data-inv-class],[data-inv-paste],[data-inv-del],[data-inv-end]"); if(!t) return; withPin(() => { if(inviteAction(t)){ renderAll(); renderInvite(); } }); });
{ const _ra2 = renderAll; renderAll = function(a){ _ra2(a); if(current() === "inviter") renderInvite(); }; }
const CLASS_EMOS = ["🚀","💪","⭐","🔥","⚡","🌈","🏆","🎯","🦁","🐯","🦊","🐼","🦅","🐬","🐢","🦄","🍀","🌻","🌊","🌋","❄️","☀️","🎸","🎨","⚽","🏀","🏸","🧗"];
function renderEmo(){ const c = currentClass(); $("#clsEmo").innerHTML = CLASS_EMOS.map(e => `<button type="button" class="emo-b ${c && c.emo === e ? "on" : ""}" data-emo="${e}" role="radio" aria-checked="${!!(c && c.emo === e)}">${e}</button>`).join("") + `<button type="button" class="emo-b none ${c && !c.emo ? "on" : ""}" data-emo="" role="radio" aria-checked="${!!(c && !c.emo)}">Aucun</button>`; }
$("#clsEmo").addEventListener("click", e => { const b = e.target.closest("[data-emo]"); if(!b) return; const c = currentClass(); if(!c) return; if(b.dataset.emo) c.emo = b.dataset.emo; else delete c.emo; saveIndex(); renderEmo(); renderClassDlg(); renderAll(); renderHome(); });
window.EPS = {
  inviteHtml(atpId){ if(atpId !== CLS.current) enterClass(atpId); return inviteHtml(); },
  inviteDo(atpId, t){ if(atpId !== CLS.current) enterClass(atpId); return inviteAction(t); },
  withPin(f){ withPin(f); },
  emo: id => (CLS.list.find(c => c.id === id) || {}).emo || "",
  get: id => id === CLS.current ? S : loadClass(id),
  put(id, d){ if(id === CLS.current){ S = d; save(); } else { writeClass(id, d); const c = CLS.list.find(x => x.id === id); if(c) c.updated = Date.now(); saveIndex(); } },
  name: id => (CLS.list.find(c => c.id === id) || {}).name || "",
  list: () => CLS.list,
  create: n => createClass(n),
  pin: () => CLS.pin || "",
  setPin(v){ CLS.pin = v; saveIndex(); if(typeof cloudSoon === "function") cloudSoon("__index"); },
  isUnl: () => unlocked,
  setUnl(v){ unlocked = !!v; try { renderAll(); } catch(e){} },
  ready: () => cloudState !== "pending",
  refresh(){ if(!$("#home").hidden) renderHome(); },
  home(sel, act){ if(act){ homeAct = act; try { EPSStore.setItem("eps.act", act); } catch(e){} } showHome(); if(sel && CLS.list.some(c => c.id === sel)){ homeSel = sel; renderHome(); } },
  editClass(id){ withPin(() => openClassDlg(id)); },
  fileSoon(){ try { fileSaveSoon(); } catch(e){} },
  shareSave, sharePick,
  guide(act, id, name, steps, then){ epsGuide(act, id, name, steps, then); }
};

