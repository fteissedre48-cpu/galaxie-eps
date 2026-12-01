/* ==================== Compatibilité des anciennes sauvegardes ====================
   Toute sauvegarde ouverte passe par ici : elle est complétée et convertie au format
   actuel AVANT d’être installée. Si quoi que ce soit échoue, l’état précédent est rétabli. */
const cloneJson = o => JSON.parse(JSON.stringify(o));
const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
/* complète les données d’une classe (élèves, matchs, réglages…) */
function normClassData(src){
  const d = cloneJson(src), f = fresh(), s = isObj(d.settings) ? d.settings : {};
  const def = {...f.settings}; delete def.bareme; delete def.pts;      // complétés par migrate()
  d.settings = {...def, ...s};
  d.players = (Array.isArray(d.players) ? d.players : []).filter(isObj);
  d.players.forEach(p => { if(!p.id) p.id = uid(); p.nom = String(p.nom ?? ""); p.prenom = String(p.prenom ?? ""); });
  d.matches = (Array.isArray(d.matches) ? d.matches : []).filter(isObj);
  d.seance = +d.seance > 0 ? +d.seance : 1;
  if(!Array.isArray(d.seances) || !d.seances.length) d.seances = [{n:d.seance, date:today()}];
  if(!isObj(d.badges)) d.badges = {};
  if(!Array.isArray(d.events)) d.events = [];
  if(!d.v) d.v = 1;
  const keep = S; try { S = d; migrate(); } finally { S = keep; }
  return d;
}
/* reconnaît le type de fichier et le met en forme (sur place) ; renvoie "multi", "classe", "module", "vierge" ou "" */
function normBackup(d){
  if(!isObj(d)) return "";
  if(d.blank) return "vierge";
  if(d.partial) return "module";
  if(Array.isArray(d.players)) return "classe";
  if(!d.format && isObj(d.classes) && (isObj(d.sessions) || isObj(d.room))){       // fichier d’une seule activité
    const k = isObj(d.sessions) ? "escalade" : "musculation", o = cloneJson(d);
    Object.keys(d).forEach(x => delete d[x]);
    Object.assign(d, {format:"tournoiATP-multi", partial:true, classes:[], [k]:o}); return "module"; }
  const list = Array.isArray(d.classes) ? d.classes : isObj(d.classes) ? Object.entries(d.classes).map(([id, c]) => ({id, ...c})) : null;
  if(!list || (d.format !== "tournoiATP-multi" && !list.some(c => c && c.data && Array.isArray(c.data.players)))) return "";
  d.format = "tournoiATP-multi"; d.classes = list;
  return "multi";
}
/* classes exploitables d’une sauvegarde, complétées, avec un identifiant unique */
function backupClasses(d){
  const seen = new Set();
  return d.classes.filter(c => isObj(c) && isObj(c.data) && Array.isArray(c.data.players)).map(c => {
    const id = c.id && !seen.has(c.id) ? c.id : uid(); seen.add(id);
    const data = normClassData(c.data);
    return {id, name:String(c.name || guessClassName(data)), emo:c.emo || "", data}; });
}
/* o : {map : ancien id de classe → nouvel id, merge : garder les données des autres classes} */
function importModules(d, o){
  if(window.ESC && isObj(d.escalade)) ESC.importData(d.escalade, {quiet:true, ...o});
  if(window.MUSC && isObj(d.musculation)) MUSC.importData(d.musculation, o);
  if(window.ACRO && isObj(d.acrosport)) ACRO.importData(d.acrosport, o);
}
/* exécute une importation ; en cas d’erreur, remet tout comme avant */
function safeImport(fn){
  if(CLS.current) save();
  const old = {cls:cloneJson(CLS), raw:CLS.list.map(c => [c.id, EPSStore.getItem(CPRE + c.id)]), s:cloneJson(S),
    mod:{escalade:window.ESC ? ESC.exportData() : null, musculation:window.MUSC ? MUSC.exportData() : null, acrosport:window.ACRO ? ACRO.exportData() : null}};
  try { fn(); return true; }
  catch(e){
    console.error("[import]", e);
    try {
      CLS.list.forEach(c => { if(!old.raw.some(r => r[0] === c.id)) EPSStore.removeItem(CPRE + c.id); });
      old.raw.forEach(([id, v]) => { if(v != null) EPSStore.setItem(CPRE + id, v); else EPSStore.removeItem(CPRE + id); });
      CLS = old.cls; S = old.s; saveIndex(); importModules(old.mod, {});
      renderAll(); showHome();
    } catch(e2){ console.error("[import] retour arrière", e2); }
    toast("Ce fichier n’a pas pu être importé : rien n’a été modifié (" + (e.message || e) + ")");
    return false;
  }
}
/* fichier d’une seule activité : les classes du logiciel sont conservées */
/* ---------- partage entre collègues : salle de musculation ou mur d’escalade ---------- */
const sharePack = (kind, data) => ({format:"tournoiATP-multi", partial:true, share:kind, classes:[], [kind]:data});
async function shareSave(kind, name, data){
  const txt = JSON.stringify(sharePack(kind, data));
  const fn = `${kind === "salle" ? "Salle de musculation" : "Mur d’escalade"} - ${name || "EPS"}`.replace(/[\\/:*?"<>|]+/g, " ").trim() + ".json";
  try { if(window.claude && typeof window.claude.use === "function"){ const dl = await window.claude.use("downloads"); if(dl){ await dl.save({filename:fn, data:txt}); toast("Fichier prêt"); return; } } } catch(e){ if(e && e.code === "declined") return; }
  const blob = new Blob([txt], {type:"application/json"});
  try { if(matchMedia("(pointer:coarse)").matches && navigator.canShare){ const f = new File([blob], fn, {type:"application/json"}); if(navigator.canShare({files:[f]})){ try { await navigator.share({files:[f], title:fn}); return; } catch(e){ if(e && e.name === "AbortError") return; } } } } catch(e){}
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`📤 « ${fn} » enregistré dans les téléchargements : il ne contient aucun élève`);
}
function importShare(d){
  try {
    if(d.share === "salle" && isObj(d.salle)) return MUSC.importRoom(d.salle);
    if(d.share === "mur" && isObj(d.mur)) return ESC.importWall(d.mur);
    throw new Error("contenu inconnu");
  } catch(e){ console.error("[partage]", e); toast("Ce fichier n’a pas pu être importé : rien n’a été modifié (" + (e.message || e) + ")"); return false; }
}
function sharePick(kind){
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
  i.onchange = async () => { const f = i.files[0]; if(!f) return; let d = null; try { d = JSON.parse(await f.text()); } catch(e){}
    if(!isObj(d) || d.share !== kind){ toast(kind === "salle" ? "Ce fichier ne contient pas une salle de musculation exportée" : "Ce fichier ne contient pas un mur d’escalade exporté"); return; }
    importShare(d); };
  i.click();
}
function importPartial(d){ if(d.share){ const ok = importShare(d); renderAll(); return ok; } if(!safeImport(() => importModules(d, {merge:true}))) return false; renderAll(); showHome(); toast("Activité restaurée"); return true; }
