/* ==================== Annuler la dernière action (les quatre activités) ====================
   À chaque geste (clic, touche, dépôt), l'état de la classe affichée est comparé au précédent.
   S'il a changé, l'ancien état est mis dans une pile : le bouton ↩ le remet en place.
   Les changements différés (animations, badges…) rejoignent le geste qui les a provoqués.
   La pile est vidée quand on change de classe ou d'activité, et quand le plan de la salle,
   le topo ou le barème change (les données notées en dépendent). Rien n'est enregistré sur le disque. */
(function(){
"use strict";
const MAX = 20;
const T = {
  badminton:{key:() => CLS.current && document.getElementById("home").hidden ? CLS.current : null,
    get:id => ({fp:"", d:EPS.get(id)}),
    set:(id, d) => { EPS.put(id, d); flash = null; renderAll(); }},
  escalade:window.ESC && ESC.undo, musculation:window.MUSC && MUSC.undo, acrosport:window.ACRO && ACRO.undo
};
const HOSTS = {escalade:"escRoot", musculation:"muscRoot", acrosport:"acroRoot"};
let act = null, id = null, base = null, fp = null, G = 0, lastG = -1, stack = [];

const btn = document.createElement("button");
btn.id = "epsUndo"; btn.type = "button"; btn.hidden = true;
btn.innerHTML = '<span aria-hidden="true">↩</span> Annuler<i></i>';
document.body.appendChild(btn);

function where(){
  for(const a in HOSTS){ const h = document.getElementById(HOSTS[a]); if(h && !h.hidden){ const k = T[a] && T[a].key(); return k ? [a, k] : null; } }
  const k = T.badminton.key(); return k ? ["badminton", k] : null;
}
function snap(){ const o = T[act].get(id); return o && o.d ? {fp:o.fp, j:JSON.stringify(o.d)} : null; }
function flush(){
  const w = where();
  if(!w || w[0] !== act || w[1] !== id){
    stack = []; base = null; act = w ? w[0] : null; id = w ? w[1] : null; lastG = -1;
    if(act){ const s = snap(); if(s){ base = s.j; fp = s.fp; } }
    show(); return;
  }
  const s = snap(); if(!s){ stack = []; base = null; show(); return; }
  if(s.fp !== fp || base === null){ stack = []; base = s.j; fp = s.fp; show(); return; }
  if(s.j !== base){
    if(lastG !== G || !stack.length){ stack.push({j:base, unl:EPS.isUnl()}); if(stack.length > MAX) stack.shift(); }
    lastG = G; base = s.j;
  }
  show();
}
function modalOpen(){ const h = act && HOSTS[act] && document.getElementById(HOSTS[act]); return !!(h && h.shadowRoot && (h.shadowRoot.querySelector("#modal") || {}).innerHTML) || !!document.querySelector("dialog[open]"); }
function show(){
  btn.hidden = !stack.length || modalOpen();
  if(stack.length){ btn.querySelector("i").textContent = stack.length; btn.title = "Annuler : " + safeDesc(stack[stack.length - 1].j, base); btn.setAttribute("aria-label", btn.title); }
}
/* ce qui a changé, en clair */
function desc(aj, bj){
  const a = JSON.parse(aj), b = JSON.parse(bj);
  const d = EPS.get(act === "escalade" ? (b.c && b.c.atpId) : id) || {}, nm = x => { const p = (d.players || []).find(q => q.id === x); return p ? `${p.prenom || ""} ${(p.nom || "").toUpperCase()}`.trim() : "élève"; };
  const key = x => x.id || JSON.stringify(x), diff = (x, y) => { const A = new Set((x || []).map(key)), B = new Set((y || []).map(key)); return {add:(y || []).filter(e => !A.has(key(e))), del:(x || []).filter(e => !B.has(key(e)))}; };
  const say = (D, f, what) => D.add.length && !D.del.length ? `${what} ${f(D.add[0])}` + (D.add.length > 1 ? ` (et ${D.add.length - 1} autre${D.add.length > 2 ? "s" : ""})` : "") : D.del.length && !D.add.length ? `suppression : ${what} ${f(D.del[0])}` : D.add.length ? `modification : ${what} ${f(D.add[0])}` : "";
  const chg = (x, y) => Object.keys({...x, ...y}).filter(k => JSON.stringify((x || {})[k]) !== JSON.stringify((y || {})[k]));
  let t = "";
  if(act === "musculation"){
    t = say(diff(a.logs, b.logs), l => `de ${nm(l.st)} (${l.min ? (l.str ? l.str + " coups de bras" : l.min + " min") : `${l.sets} × ${l.dur ? (l.dur >= 60 ? Math.floor(l.dur / 60) + " min" + (l.dur % 60 ? " 30" : "") : l.dur + " s") : l.reps}${l.kg ? " à " + String(l.kg).replace(".", ",") + " kg" : ""}`})`, "exercice");
    if(!t) for(const [k, l] of [["max", "charge maximale"], ["body", "taille et poids"], ["bp", "points ＋/−"], ["prog", "séance choisie"], ["goals", "objectif"], ["mode", "choix de travail"], ["skip", "exercice passé"]]){ const c = chg(a[k], b[k]); if(c.length){ t = `${l} de ${nm(c[0])}`; break; } }
    if(!t && JSON.stringify([a.cobj, a.cdef]) !== JSON.stringify([b.cobj, b.cdef])) t = "réglage des défis de classe";
  } else if(act === "badminton"){
    t = say(diff(a.matches, b.matches), m => `${nm(m.w)} – ${nm(m.l)}${m.score ? " (" + m.score + ")" : ""}`, "match") || say(diff(a.events, b.events), e => `de ${nm(e.pid)} (${e.pts > 0 ? "+" : ""}${e.pts} · ${e.reason})`, "points") || (JSON.stringify(a.events) !== JSON.stringify(b.events) ? (a.events.length < b.events.length && b.events.slice(-1)[0].kind === "reset" ? "remise à niveau des points de la classe" : "points modifiés") : "") || (JSON.stringify(a.matches) !== JSON.stringify(b.matches) ? "match corrigé" : "") || (JSON.stringify(a.players) !== JSON.stringify(b.players) ? "liste des élèves" : "");
  } else if(act === "escalade"){
    for(const k in b.s){ const x = (a.s || {})[k]; if(!x) continue; t = say(diff(x.climbs, b.s[k].climbs), c => `de ${nm(c.st)}`, "voie") || say(diff(x.remarks, b.s[k].remarks), c => `de ${nm(c.st)}`, "remarque"); if(t) break; }
    if(!t && JSON.stringify([a.c.cobj, a.c.cdef]) !== JSON.stringify([b.c.cobj, b.c.cdef])) t = "réglage des défis de classe";
  } else {
    const c = chg(a.val, b.val), i = chg(a.indiv, b.indiv);
    if(c.length){ const te = (b.teams || []).find(x => x.id === c[0]); t = `figure de l’équipe ${te ? te.name : ""}`; } else if(i.length) t = `points de ${nm(i[0])}`; else if(JSON.stringify(a.teams) !== JSON.stringify(b.teams)) t = "composition des équipes";
  }
  return t || "dernière modification";
}
function safeDesc(a, b){ try { return desc(a, b); } catch(e){ return "dernière modification"; } }
function undo(){
  flush(); const e = stack[stack.length - 1]; if(!e) return;
  const go = () => {
    if(T[act].busy && T[act].busy()){ toast("Attends la fin de l’animation"); return; }
    const t = safeDesc(e.j, base);
    if(!confirm(`↩ Annuler cette action ?\n\n${t.charAt(0).toUpperCase() + t.slice(1)}`)) return;
    if(stack[stack.length - 1] !== e) return;
    try { T[act].set(id, JSON.parse(e.j)); } catch(x){ console.error("[annuler]", x); try { T[act].set(id, JSON.parse(base)); } catch(y){} toast("Cette action n’a pas pu être annulée"); return; }
    stack.pop(); const s = snap(); base = s.j; fp = s.fp; lastG = G; show(); toast("↩ Annulé : " + t);
  };
  if(e.unl && !EPS.isUnl()) EPS.withPin(go); else go();     // action de l'enseignant : code demandé
}
btn.addEventListener("click", undo);
const gest = e => { if(e.composedPath().includes(btn)) return; flush(); G++; setTimeout(flush, 80); setTimeout(flush, 1500); };
["pointerdown", "keydown", "drop"].forEach(t => document.addEventListener(t, gest, true));
document.addEventListener("click", e => { if(e.detail === 0) gest(e); else if(!e.composedPath().includes(btn)){ setTimeout(flush, 80); setTimeout(flush, 1500); } }, true);
document.addEventListener("change", () => setTimeout(flush, 80), true);
})();
