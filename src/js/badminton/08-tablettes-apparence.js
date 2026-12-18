/* ==================== Compatibilité tablettes (Android, iPad) et écrans tactiles ==================== */
(() => {
  // Plein écran : variante Safari (iPad) et message clair si non disponible (iPhone)
  const E = Element.prototype;
  if(!E.requestFullscreen){
    if(E.webkitRequestFullscreen) E.requestFullscreen = function(){ try { this.webkitRequestFullscreen(); return Promise.resolve(); } catch(e){ return Promise.reject(e); } };
    else E.requestFullscreen = function(){ return Promise.reject(new Error("plein écran indisponible")); };
  }
  if(!document.exitFullscreen) document.exitFullscreen = function(){ try { if(document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch(e){} return Promise.resolve(); };
  if(!("fullscreenElement" in document)) Object.defineProperty(document, "fullscreenElement", {get(){ return document.webkitFullscreenElement || null; }});
  if(!("onfullscreenchange" in document)) document.addEventListener("webkitfullscreenchange", () => document.dispatchEvent(new Event("fullscreenchange")));
  // Demande au navigateur de ne pas effacer les données enregistrées (Safari, Chrome Android)
  try { if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch(e){}
  // Glisser-déposer au doigt : appui long puis glisser (classes, activités, machines de la salle)
  let src = null, timer = null, ghost = null, active = false, last = null, sx = 0, sy = 0, native = false;
  const deep = (x, y) => { let el = document.elementFromPoint(x, y); while(el && el.shadowRoot){ const i = el.shadowRoot.elementFromPoint(x, y); if(!i || i === el) break; el = i; } return el; };
  const fire = (el, type) => { if(!el) return; const ev = new Event(type, {bubbles:true, cancelable:true, composed:true}); ev.dataTransfer = {setData(){}, getData(){ return ""; }, effectAllowed:"move", dropEffect:"move"}; el.dispatchEvent(ev); };
  document.addEventListener("dragstart", e => { if(e.isTrusted) native = true; }, true);
  document.addEventListener("touchstart", e => {
    if(e.touches.length !== 1) return; const d = e.composedPath().find(n => n && n.getAttribute && n.getAttribute("draggable") === "true"); if(!d) return;
    native = false; src = d; const t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(timer);
    timer = setTimeout(() => { if(native || !src) return; active = true; fire(src, "dragstart");
      const r = src.getBoundingClientRect(); ghost = src.cloneNode(true);
      Object.assign(ghost.style, {position:"fixed", left:r.left + "px", top:r.top + "px", width:r.width + "px", height:r.height + "px", margin:"0", opacity:".8", pointerEvents:"none", zIndex:"2147483002", transform:"scale(1.05)", boxShadow:"0 12px 30px rgba(0,0,0,.4)"});
      ghost._dx = sx - r.left; ghost._dy = sy - r.top; const root = src.getRootNode(); (root instanceof ShadowRoot ? root : document.body).appendChild(ghost);
      try { if(navigator.vibrate) navigator.vibrate(25); } catch(x){} }, 350);
  }, {passive:true});
  document.addEventListener("touchmove", e => { if(!src) return; const t = e.touches[0];
    if(!active){ if(Math.hypot(t.clientX - sx, t.clientY - sy) > 10){ clearTimeout(timer); src = null; } return; }
    e.preventDefault(); ghost.style.left = (t.clientX - ghost._dx) + "px"; ghost.style.top = (t.clientY - ghost._dy) + "px"; last = deep(t.clientX, t.clientY); fire(last, "dragover"); }, {passive:false});
  const end = e => { clearTimeout(timer);
    if(active){ if(e.cancelable) e.preventDefault(); if(last) fire(last, "drop"); fire(src, "dragend"); if(ghost) ghost.remove(); ghost = null;
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener("click", stop, true); setTimeout(() => document.removeEventListener("click", stop, true), 450); }
    active = false; src = null; last = null; };
  document.addEventListener("touchend", end, {passive:false}); document.addEventListener("touchcancel", end, {passive:false});
})();

{ const st2 = document.createElement("style"); st2.textContent = "@css:accueil.css"; document.head.appendChild(st2); }
/* ---------- sons du jeu (désactivables) ---------- */
let EPS_AC = null;
function sndOn(){ try { return EPSStore.getItem("eps.snd") !== "0"; } catch(e){ return true; } }
function EPS_SND(kind){ if(!sndOn()) return; try { EPS_AC = EPS_AC || new (window.AudioContext || window.webkitAudioContext)(); if(EPS_AC.state === "suspended") EPS_AC.resume();
  const seq = {win:[[523,0,.13],[659,.11,.13],[784,.22,.13],[1047,.33,.3]], badge:[[880,0,.09],[1175,.09,.09],[1568,.18,.09],[2093,.27,.28]], lose:[[440,0,.18],[370,.17,.18],[294,.34,.36]], ok:[[660,0,.09],[990,.08,.18]]}[kind] || [];
  const t0 = EPS_AC.currentTime + .02;
  seq.forEach(([f, dt, du]) => { const o = EPS_AC.createOscillator(), g = EPS_AC.createGain(); o.type = kind === "lose" ? "triangle" : "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(.22, t0 + dt + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dt + du);
    o.connect(g); g.connect(EPS_AC.destination); o.start(t0 + dt); o.stop(t0 + dt + du + .05); }); } catch(e){} }
window.EPS_SND = EPS_SND;
/* ---------- apparence : thème clair / sombre + 4 niveaux de contraste ---------- */
const LOOK_GRAD_L="linear-gradient(160deg,#1E4F8F 0%,#2E67C9 100%)";
const LOOK_GRAD_D="radial-gradient(ellipse at 15% 0%,#2B3A8C 0%,#0E1640 55%,#070B24 100%)";
function lookTheme(){ try { return EPSStore.getItem("eps.theme") === "dark" ? "dark" : "light"; } catch(e){ return "light"; } }
function lookC(){ try { const v = +EPSStore.getItem("eps.hcl"); if(v >= 0 && v <= 3) return v; return EPSStore.getItem("eps.hc") === "1" ? 2 : 0; } catch(e){ return 0; } }
const CNAME = ["Normal","Léger","Fort","Maximum"];
/* variables des modules (escalade, musculation, acrosport) */
const SH_LOOK = "@css:modules/apparence.css";
/* document principal (accueil, badminton, fenêtres communes) */
const MAIN_LOOK = "@css:apparence.css";
function applyLook(){ const th = lookTheme(), c = lookC(), h = document.documentElement;
  h.setAttribute("data-theme", th); h.classList.toggle("eps-dark", th === "dark");
  [1,2,3].forEach(k => h.classList.toggle("eps-c" + k, c === k)); h.classList.remove("eps-hc");
  ["escRoot","muscRoot","acroRoot"].forEach(id => { const x = document.getElementById(id); if(!x) return; x.setAttribute("data-th", th); x.setAttribute("data-c", String(c)); x.removeAttribute("data-hc");
    const sr = x.shadowRoot; if(sr && !sr.getElementById("epslook")){ const st = document.createElement("style"); st.id = "epslook"; st.textContent = SH_LOOK; sr.appendChild(st); } });
  if(!document.getElementById("epsMainLook")){ const st = document.createElement("style"); st.id = "epsMainLook"; st.textContent = MAIN_LOOK; document.head.appendChild(st); }
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.content = th === "dark" ? "#0E1640" : "#1E4F8F";
  homePrefs(); }
window.EPS_LOOK = applyLook;
function applyHC(){ applyLook(); }
function homePrefs(){ try { lookBarsRefresh(); } catch(e){} const a = $("#homeSnd"), b = $("#homeHC"), t = $("#homeTheme"); const c = lookC();
  if(a){ a.innerHTML = sndOn() ? '<span class="ti">🔊</span><span class="tt">Sons : oui</span>' : '<span class="ti">🔇</span><span class="tt">Sons : non</span>'; a.classList.toggle("on", sndOn()); }
  if(b){ b.innerHTML = `<span class="ti">${c ? "🔆" : "🔅"}</span><span class="tt">Contraste${c ? " : " + CNAME[c].toLowerCase() : ""}</span>`; b.classList.toggle("on", c > 0); }
  if(t){ const d = lookTheme() === "dark"; t.innerHTML = d ? '<span class="ti">☀️</span><span class="tt">Mode clair</span>' : '<span class="ti">🌙</span><span class="tt">Mode sombre</span>'; } }


/* ---------- Absent / Dispensé (par classe et par jour, commun à toutes les activités) ---------- */
function adData(cid){ return cid === CLS.current ? S : loadClass(cid); }
function adGet(cid, pid){ const D = adData(cid); return ((D && D.ad && D.ad[today()]) || {})[pid] || ""; }
function adSet(cid, pid, k){ const cur = cid === CLS.current; const D = adData(cid); if(!D) return; D.ad = D.ad || {}; const d = D.ad[today()] = D.ad[today()] || {};
  if(d[pid] === k) delete d[pid]; else d[pid] = k;
  if(cur) save(); else { writeClass(cid, D); if(typeof fileSaveSoon === "function") fileSaveSoon(); } absCache = null; absScanSoon(); }
window.EPS_ADON = (cid, pid, date) => { try { const D = adData(cid); return (D && D.ad && D.ad[date] && D.ad[date][pid]) || ""; } catch(e){ return ""; } };
window.EPS_AD = () => "";


/* ---------- Élève absent : case rouge clair + aucune saisie possible ---------- */
let absCache = null, absT = 0;
function absMap(){ if(absCache && Date.now() - absT < 4000) return absCache; const m = {}; const d0 = today();
  (CLS.list || []).forEach(c => { const D = adData(c.id); const d = D && D.ad && D.ad[d0]; if(!d) return; for(const k in d) if(d[k] === "A"){ const pp = (D.players || []).find(q => q.id === k); m[k] = pp ? `${pp.prenom || ""} ${(pp.nom || "").toUpperCase()}`.trim() : "Cet élève"; } });
  absCache = m; absT = Date.now(); return m; }
const ABS_ATTR = ["data-id","data-row","data-add","data-penrow","data-bexo","data-pid","data-st"];
function absRoots(){ const r = [document]; ["escRoot","muscRoot","acroRoot"].forEach(id => { const h = document.getElementById(id); if(h && h.shadowRoot) r.push(h.shadowRoot); }); return r; }
function absScan(){ const m = absMap(); const ids = Object.keys(m);
  absRoots().forEach(r => { r.querySelectorAll(".eps-abs").forEach(e => e.classList.remove("eps-abs")); if(!ids.length) return;
    const sel = ids.map(id => ABS_ATTR.map(a => `[${a}="${id}"]`).join(",")).join(",");
    r.querySelectorAll(sel).forEach(e => { if(e.closest("#rollCall")) return; const t = e.closest("li,tr,.mrow,.scard,.card,.achip,.prow,.sm-s") || e; t.classList.add("eps-abs"); }); });
  const dm = dispMap(); const dids = Object.keys(dm);
  absRoots().forEach(r => { r.querySelectorAll(".eps-disp").forEach(e => e.classList.remove("eps-disp")); if(!dids.length) return;
    const sel = dids.map(id => ABS_ATTR.map(a => `[${a}="${id}"]`).join(",")).join(",");
    r.querySelectorAll(sel).forEach(e => { if(e.closest("#rollCall")) return; const t = e.closest("li,tr,.mrow,.scard,.card,.achip,.prow,.sm-s") || e; if(!t.classList.contains("eps-abs")) t.classList.add("eps-disp"); }); }); }
function dispMap(){ const m = {}; const d0 = today(); (CLS.list || []).forEach(c => { const D = adData(c.id); const d = D && D.ad && D.ad[d0]; if(d) for(const k in d) if(d[k] === "D") m[k] = 1; }); return m; }
let absRaf = 0; function absScanSoon(){ if(absRaf) return; absRaf = requestAnimationFrame(() => { absRaf = 0; try { absScan(); } catch(e){} }); }
function absWho(path){ const m = absMap(); if(!Object.keys(m).length) return null;
  if(path.some(x => x && (x.id === "rollCall" || (x.dataset && (x.dataset.ad || x.dataset.adp))))) return null;
  for(const x of path){ if(!x || !x.getAttribute) continue; for(const a of ABS_ATTR){ const v = x.getAttribute(a); if(v && m[v]) return m[v]; } }
  for(const x of path){ if(x && x.classList && x.classList.contains("eps-abs")){ const y = x.querySelector && x.querySelector(ABS_ATTR.map(a => `[${a}]`).join(",")); if(y) for(const a of ABS_ATTR){ const v = y.getAttribute(a); if(v && m[v]) return m[v]; } return "Cet élève"; } }
  return null; }
function absPopup(name){ let o = document.getElementById("absPop"); if(o) o.remove(); o = document.createElement("div"); o.id = "absPop";
  o.innerHTML = `<div class="ap-c" role="alertdialog" aria-modal="true"><div class="ap-i">⛔</div><h2>Élève absent</h2><p><b>${esc(name)}</b> est coché absent (A) aujourd’hui.<br>Tu ne peux rien enregistrer pour cet élève.</p><p class="ap-s">Pour le réactiver, décoche la case <b>A</b> à côté de son nom.</p><button class="ap-ok">OK</button></div>`;
  document.body.appendChild(o); const b = o.querySelector(".ap-ok"); b.focus(); o.addEventListener("click", e => { if(e.target === o || e.target === b) o.remove(); }); }
["click","dblclick","dragstart","contextmenu"].forEach(t => document.addEventListener(t, e => { const n = absWho(e.composedPath()); if(n == null) return; e.stopPropagation(); e.preventDefault(); if(t === "click") absPopup(n); }, true));
document.addEventListener("keydown", e => { if(e.key !== "Enter" && e.key !== " ") return; const n = absWho(e.composedPath()); if(n == null) return; e.stopPropagation(); e.preventDefault(); absPopup(n); }, true);
{ const mo = new MutationObserver(absScanSoon); const watch = () => { mo.observe(document.body, {childList:true, subtree:true}); ["escRoot","muscRoot","acroRoot"].forEach(id => { const h = document.getElementById(id); if(h && h.shadowRoot) mo.observe(h.shadowRoot, {childList:true, subtree:true}); }); absScanSoon(); };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(watch, 0)); else setTimeout(watch, 0); }

/* ---------- Élève dispensé : pas de pratique physique, seulement des rôles ---------- */
const DISP_TXT = {
  badminton:["je ne peux pas rentrer son match de badminton ni ses exercices.","Il peut gagner des points par les rôles : coach, arbitrage, table de marque, observateur, aide au matériel (bouton ＋/− Points)."],
  escalade:["je ne peux pas rentrer sa grimpe ni ses exercices.","Il peut gagner des points par son rôle d’assureur, s’il peut assurer un camarade."],
  musculation:["je ne peux pas rentrer ses exercices de musculation.","Il peut gagner des points par l’investissement, l’entraide et la sécurité (onglet Notes)."],
  acrosport:["il ne peut pas faire partie d’une équipe pour réaliser des figures.","Il peut gagner des points par les rôles : juge, coach, aide (boutons ＋ dans l’onglet Notes)."]};
window.EPS_DISPOP = (name, act) => { const t = DISP_TXT[act] || DISP_TXT.badminton; let o = document.getElementById("absPop"); if(o) o.remove(); o = document.createElement("div"); o.id = "absPop"; o.className = "disp";
  o.innerHTML = `<div class="ap-c" role="alertdialog" aria-modal="true"><div class="ap-i">🩹</div><h2>Élève dispensé</h2><p><b>${esc(name)}</b> est dispensé (D) aujourd’hui : ${esc(t[0])}</p><p class="ap-s">${esc(t[1])}</p><button class="ap-ok">OK</button></div>`;
  document.body.appendChild(o); const b = o.querySelector(".ap-ok"); b.focus(); o.addEventListener("click", e => { if(e.target === o || e.target === b) o.remove(); }); };
window.EPS_ISD = (cid, pid) => !!(window.EPS_ADON && EPS_ADON(cid, pid, today()) === "D");
document.addEventListener("click", e => { const path = e.composedPath(); if(path.some(x => x && x.dataset && (x.dataset.ad || x.dataset.adp))) return;
  const b = path.find(x => x && x.dataset && (x.dataset.add || x.dataset.bexo)); if(!b) return; const pid = b.dataset.add || b.dataset.bexo;
  if(!CLS.current || adGet(CLS.current, pid) !== "D") return; e.stopPropagation(); e.preventDefault(); const pp = S.players.find(q => q.id === pid); EPS_DISPOP(pp ? fullName(pp) : "Cet élève", "badminton"); }, true);

/* ---------- Appel du jour (absents / dispensés) ---------- */
function adPut(cid, pid, v){ const cur = cid === CLS.current; const D = adData(cid); if(!D) return; D.ad = D.ad || {}; const d = D.ad[today()] = D.ad[today()] || {};
  if(v) d[pid] = v; else delete d[pid];
  if(cur) save(); else { writeClass(cid, D); if(typeof fileSaveSoon === "function") fileSaveSoon(); } absCache = null; }
function openRollCall(cid, label, fresh){ if(!cid) return; const D = adData(cid); if(!D) return;
  if(fresh && D.ad && D.ad[today()] && Object.keys(D.ad[today()]).length){ D.ad[today()] = {}; if(cid === CLS.current) save(); else { writeClass(cid, D); if(typeof fileSaveSoon === "function") fileSaveSoon(); } absCache = null; absScanSoon(); } const c = CLS.list.find(x => x.id === cid) || {};
  const L = (D.players || []).filter(p => p.active !== false).slice().sort((a, b) => (a.nom || "").localeCompare(b.nom || "", "fr") || (a.prenom || "").localeCompare(b.prenom || "", "fr"));
  const before = {}; L.forEach(p => before[p.id] = adGet(cid, p.id));
  let o = document.getElementById("rollCall"); if(o) o.remove(); o = document.createElement("div"); o.id = "rollCall";
  const row = p => { const v = adGet(cid, p.id); return `<div class="rc-r ${v === "A" ? "a" : v === "D" ? "d" : ""}" data-pid="${p.id}"><span class="rc-n"><b>${esc((p.nom || "").toUpperCase())}</b> ${esc(p.prenom || "")}</span><button class="rc-b rc-a ${v === "A" ? "on" : ""}" data-rc="A">Absent</button><button class="rc-b rc-d ${v === "D" ? "on" : ""}" data-rc="D">Dispensé</button></div>`; };
  const cnt = () => { const a = L.filter(p => adGet(cid, p.id) === "A").length, d = L.filter(p => adGet(cid, p.id) === "D").length; return `<b>${L.length - a - d}</b> présent${L.length - a - d > 1 ? "s" : ""} · <b class="ca">${a}</b> absent${a > 1 ? "s" : ""} · <b class="cd">${d}</b> dispensé${d > 1 ? "s" : ""}`; };
  o.innerHTML = `<div class="rc-c" role="dialog" aria-modal="true" aria-label="Appel"><div class="rc-h"><h2>📋 Appel du jour · ${c.emo ? c.emo + " " : ""}${esc(c.name || "")}</h2><span>${esc(label || "")}</span></div>
    <p class="rc-t">Touche <b class="ca">Absent</b> ou <b class="cd">Dispensé</b> pour les élèves concernés. Les autres sont présents.</p>
    <div class="rc-g">${L.map(row).join("") || `<p>Aucun élève dans cette classe.</p>`}</div>
    <div class="rc-f"><span class="rc-cnt">${cnt()}</span><button class="rc-ok">✓ Valider l’appel</button></div></div>`;
  document.body.appendChild(o);
  o.addEventListener("click", e => { const b = e.target.closest("[data-rc]"); if(b){ const r = b.closest(".rc-r"); const pid = r.dataset.pid; const v = adGet(cid, pid) === b.dataset.rc ? "" : b.dataset.rc; adPut(cid, pid, v);
      r.outerHTML = row(L.find(p => p.id === pid)); o.querySelector(".rc-cnt").innerHTML = cnt(); return; }
    if(e.target.closest(".rc-ok")){ o.remove(); absCache = null; const ch = L.filter(p => adGet(cid, p.id) !== before[p.id]);
      ch.forEach(p => { const v = adGet(cid, p.id); if(v) [window.ESC, window.MUSC, window.ACRO].forEach(M => { try { if(M && M.adChanged) M.adChanged(p.id, v, cid); } catch(_){} }); });
      absScanSoon(); const a = L.filter(p => adGet(cid, p.id) === "A").length, d = L.filter(p => adGet(cid, p.id) === "D").length; toast(`📋 Appel enregistré : ${a} absent${a > 1 ? "s" : ""}, ${d} dispensé${d > 1 ? "s" : ""}`); } }); }
window.EPS_ROLL = openRollCall;
function rollCid(){ return ((window.ESC && ESC.isOpen && ESC.isOpen()) || (window.MUSC && MUSC.isOpen()) || (window.ACRO && ACRO.isOpen())) ? (homeSel || CLS.current) : CLS.current; }
{ const _sn = startNewSeance; startNewSeance = function(){ const r = _sn.apply(this, arguments); const id = CLS.current; setTimeout(() => openRollCall(id, `Badminton · séance ${S.seance}`, true), 450); return r; }; }
$("#homeActions").addEventListener("click", e => { const b = e.target.closest("[data-home]"); if(!b) return; const k = b.dataset.home; const L = {"esc-new":"Escalade","mus-new":"Musculation","acro-new":"Acrosport"}; if(!L[k]) return; const id = homeSel; setTimeout(() => openRollCall(id, L[k] + " · nouvelle séance", true), 450); });

/* ---------- Plein écran : pas de bouton Accueil ---------- */
function fsHome(){ const on = !!(document.fullscreenElement || document.webkitFullscreenElement); document.documentElement.classList.toggle("eps-fs", on);
  ["escRoot","muscRoot","acroRoot"].forEach(id => { const h = document.getElementById(id); if(h) h.toggleAttribute("data-fs", on); }); }
["fullscreenchange","webkitfullscreenchange"].forEach(t => document.addEventListener(t, fsHome));
document.addEventListener("click", e => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) return; const b = e.composedPath().find(x => x && x.classList && (x.id === "btnHome" || x.classList.contains("ehome"))); if(b){ e.stopPropagation(); e.preventDefault(); } }, true);

/* ---------- Fenêtre ＋/− commune aux 4 activités (modèle acrosport) ---------- */
window.EPS_PM = (function(){ let O = null, step = 1;
  function draw(){ if(!O) return; const g = O.get(); const L = O.sign > 0 ? O.plus : O.minus; const steps = [...new Set([...(O.steps || [1,2,3]), 10, 20, 30, 50])]; if(!steps.includes(step)) step = steps[0];
    let m = document.getElementById("pmDlg"); if(!m){ m = document.createElement("div"); m.id = "pmDlg"; document.body.appendChild(m); m.addEventListener("click", click); }
    m.innerHTML = `<div class="pm-c" role="dialog" aria-modal="true"><div class="pm-h"><h2>${O.sign > 0 ? "➕ Ajouter" : "➖ Retirer"} des points · ${esc(O.name)}</h2>${O.onCfg ? `<button class="pm-cfg" data-pm="cfg" title="Régler les nombres, la valeur et les raisons">⚙️ Régler</button>` : ""}<button class="pm-x" data-pm="close" aria-label="Fermer">✕</button></div>
      <p class="pm-m">Points actuels : <b>${g.total > 0 ? "+" : ""}${g.total}</b>${O.note ? ` · ${O.note}` : ""}</p>
      <div class="pm-r">${L.map((r, i) => `<button class="pm-b ${O.sign > 0 ? "plus" : "minus"}" data-pm="go" data-i="${i}">${esc(r.t || r)}${r.pts ? ` <b>${O.sign > 0 ? "+" : "−"}${Math.abs(r.pts)}</b>` : ""}</button>`).join("")}</div>
      <div class="pm-n"><span>Nombre de points :</span>${steps.map(v => `<button class="pm-chip" aria-pressed="${step === v}" data-pm="step" data-v="${v}">${O.sign > 0 ? "+" : "−"}${v}</button>`).join("")}${O.stepNote ? `<small>${O.stepNote}</small>` : ""}</div>
      ${g.hist.length ? `<h3>Historique</h3><div class="pm-hist">${g.hist.slice().reverse().map(e => `<div><b class="${e.pts > 0 ? "pos" : "neg"}">${e.pts > 0 ? "+" : ""}${e.pts}</b> ${esc(e.reason || "")} <small>${new Date(e.ts).toLocaleDateString("fr-FR")}</small>${e.del === false ? "" : `<button class="pm-del" data-pm="del" data-ts="${e.ts}" aria-label="Annuler">✕</button>`}</div>`).join("")}</div>` : ""}</div>`; }
  function click(e){ const b = e.target.closest("[data-pm]"); const m = document.getElementById("pmDlg"); if(!b){ if(e.target === m) close(); return; }
    const k = b.dataset.pm; if(k === "close") return close(); if(k === "cfg"){ const f = O.onCfg; close(); f(); return; } if(k === "step"){ step = +b.dataset.v; draw(); return; }
    if(k === "del"){ O.onDel(b.dataset.ts); draw(); return; }
    if(k === "go"){ const L = O.sign > 0 ? O.plus : O.minus; const r = L[+b.dataset.i]; const pts = O.sign * (r.pts != null ? Math.abs(r.pts) : step); const o = O; close(); o.onAdd(r.t || r, pts); } }
  function close(){ const m = document.getElementById("pmDlg"); if(m) m.remove(); O = null; }
  return { open(o){ O = o; step = (o.steps || [1])[0]; draw(); }, close }; })();

/* ---------- Réglages des boutons ＋/− (commun aux 4 activités) ---------- */
window.EPS_PMCFG = (function(){ let O = null, C = null;
  const norm = r => typeof r === "string" ? {t:r} : {t:r.t || "", pts:r.pts == null || r.pts === "" ? null : Math.abs(+r.pts) || null};
  function draw(){ let m = document.getElementById("pmCfg"); if(!m){ m = document.createElement("div"); m.id = "pmCfg"; document.body.appendChild(m); m.addEventListener("click", click); m.addEventListener("input", inp); }
    const L = (k, sg) => C[k].map((r, i) => `<div class="pc-row"><input type="text" value="${esc(r.t)}" data-pc="t" data-k="${k}" data-i="${i}" aria-label="Raison"><label class="pc-fix">valeur fixe <input type="number" min="0" step="0.5" value="${r.pts ?? ""}" placeholder="—" title="Vide = nombre choisi au clic" data-pc="pts" data-k="${k}" data-i="${i}"></label><button class="pc-del" data-pcb="del" data-k="${k}" data-i="${i}" aria-label="Supprimer">🗑</button></div>`).join("");
    m.innerHTML = `<div class="pc-c" role="dialog" aria-modal="true"><div class="pm-h"><h2>⚙️ Boutons ＋/− · ${esc(O.title)}</h2><button class="pm-x" data-pcb="close" aria-label="Fermer">✕</button></div>
      <h3>1. Nombres proposés au clic</h3><p class="pc-help">Séparés par des espaces ou des virgules (6 au maximum), par exemple : 1 2 5 10</p><input type="text" class="pc-steps" value="${C.steps.join(" ")}" data-pc="steps">
      <h3>2. Valeur d’un point</h3><p class="pc-help">${esc(O.valHelp)}</p><label class="pc-val"><input type="number" min="0" step="${O.valStep || 0.5}" value="${C.val}" data-pc="val"> ${esc(O.valUnit)}</label>
      <div class="pc-g"><section><h3 class="plus">➕ Raisons pour ajouter</h3>${L("plus")}<button class="pc-add" data-pcb="add" data-k="plus">＋ Ajouter une raison</button></section>
      <section><h3 class="minus">➖ Raisons pour retirer</h3>${L("minus")}<button class="pc-add" data-pcb="add" data-k="minus">＋ Ajouter une raison</button></section></div>
      <p class="pc-help">« Valeur fixe » : la raison donne toujours ce nombre de points (comme « Table de marque +3 »). Laisser vide pour choisir le nombre au moment du clic.</p>
      <div class="pc-f"><button class="pc-reset" data-pcb="reset">↺ Valeurs par défaut</button><span style="flex:1"></span><button class="pc-cancel" data-pcb="close">Annuler</button><button class="pc-save" data-pcb="save">✓ Enregistrer</button></div></div>`; }
  function inp(e){ const t = e.target; const k = t.dataset.pc; if(!k) return;
    if(k === "steps") C.steps = String(t.value).split(/[\s,;]+/).map(x => +String(x).replace(",", ".")).filter(x => x > 0).slice(0, 6);
    else if(k === "val") C.val = Math.max(0, +String(t.value).replace(",", ".") || 0);
    else if(k === "t") C[t.dataset.k][+t.dataset.i].t = t.value;
    else if(k === "pts") C[t.dataset.k][+t.dataset.i].pts = t.value === "" ? null : Math.abs(+t.value) || null; }
  function click(e){ const b = e.target.closest("[data-pcb]"); const m = document.getElementById("pmCfg"); if(!b){ if(e.target === m) close(); return; }
    const k = b.dataset.pcb;
    if(k === "close") return close();
    if(k === "add"){ C[b.dataset.k].push({t:"", pts:null}); draw(); const ins = m.querySelectorAll(`input[data-k="${b.dataset.k}"][data-pc="t"]`); if(ins.length) ins[ins.length - 1].focus(); return; }
    if(k === "del"){ C[b.dataset.k].splice(+b.dataset.i, 1); draw(); return; }
    if(k === "reset"){ if(!confirm("Revenir aux nombres, à la valeur et aux raisons par défaut ?")) return; C = prep(O.defaults); draw(); return; }
    if(k === "save"){ if(!C.steps.length) C.steps = [1,2,3]; C.plus = C.plus.filter(r => r.t.trim()).map(r => ({t:r.t.trim(), pts:r.pts})); C.minus = C.minus.filter(r => r.t.trim()).map(r => ({t:r.t.trim(), pts:r.pts}));
      if(!C.plus.length || !C.minus.length){ toast("Garde au moins une raison pour ajouter et une pour retirer"); return; }
      const o = O; const c = JSON.parse(JSON.stringify(C)); close(); o.onSave(c); toast("✓ Réglages des boutons ＋/− enregistrés"); } }
  function prep(c){ return {steps:(c.steps || [1,2,3]).slice(), val:c.val, plus:(c.plus || []).map(norm), minus:(c.minus || []).map(norm)}; }
  function close(){ const m = document.getElementById("pmCfg"); if(m) m.remove(); O = null; }
  return { open(o){ O = o; C = prep(o.cfg); draw(); }, norm }; })();
function lookBarHTML(){ const d = lookTheme() === "dark", c = lookC(), so = sndOn();
  return `<button data-look="theme" title="${d ? "Passer en mode clair" : "Passer en mode sombre"}" aria-label="${d ? "Mode clair" : "Mode sombre"}">${d ? "☀️" : "🌙"}</button><button data-look="hc" class="${c ? "on" : ""}" title="Contraste : ${CNAME[c]}" aria-label="Contraste">${c ? "🔆" : "🔅"}</button><button data-look="snd" class="${so ? "" : "off"}" title="Sons : ${so ? "oui" : "non"}" aria-label="Sons">${so ? "🔊" : "🔇"}</button><button data-look="roll" title="Appel du jour : absents et dispensés" aria-label="Appel">📋</button>`; }
window.EPS_LOOKBAR = () => `<span class="lookbar">${lookBarHTML()}</span>`;
function lookBarsRefresh(){ const h = lookBarHTML(); const roots = [document]; ["escRoot","muscRoot","acroRoot"].forEach(id => { const r = document.getElementById(id); if(r && r.shadowRoot) roots.push(r.shadowRoot); });
  roots.forEach(r => r.querySelectorAll(".lookbar").forEach(x => { x.innerHTML = h; })); }
document.addEventListener("click", e => { const b = e.composedPath().find(x => x && x.dataset && x.dataset.look); if(!b) return; e.stopPropagation(); const k = b.dataset.look;
  if(k === "theme"){ try { EPSStore.setItem("eps.theme", lookTheme() === "dark" ? "light" : "dark"); } catch(x){} applyLook(); toast(lookTheme() === "dark" ? "🌙 Mode sombre" : "☀️ Mode clair"); }
  else if(k === "snd"){ try { EPSStore.setItem("eps.snd", sndOn() ? "0" : "1"); } catch(x){} homePrefs(); if(sndOn()) EPS_SND("ok"); }
  else if(k === "hc"){ lookMenu(b); }
  else if(k === "roll"){ withPin(() => openRollCall(rollCid(), "Modifier l’appel")); } }, true);
function lookMenu(btn){ let m = document.getElementById("lookMenu"); if(m){ m.remove(); return; } const c = lookC();
  m = document.createElement("div"); m.id = "lookMenu";
  m.innerHTML = `<b>🔆 Niveau de contraste</b>` + CNAME.map((n, k) => `<button data-c="${k}" class="${k === c ? "on" : ""}"><span class="lv">${[1,2,3].map(j => `<i class="${j <= k ? "f" : ""}"></i>`).join("")}</span>${n}${k === 3 ? " (vidéoprojecteur)" : ""}</button>`).join("");
  document.body.appendChild(m); const r = btn.getBoundingClientRect(); m.style.top = (r.bottom + 8) + "px"; m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + "px";
  m.addEventListener("click", e => { const b = e.target.closest("[data-c]"); if(!b) return; try { EPSStore.setItem("eps.hcl", b.dataset.c); } catch(x){} applyLook(); m.remove(); toast("Contraste : " + CNAME[+b.dataset.c]); });
  setTimeout(() => document.addEventListener("click", function off(e){ if(!e.target.closest("#lookMenu") && e.target !== btn && !btn.contains(e.target)){ const mm = document.getElementById("lookMenu"); if(mm) mm.remove(); document.removeEventListener("click", off); } }), 0); }
function epsGuide(act, id, name, steps, then){ let G = {}; try { G = JSON.parse(EPSStore.getItem("eps.guide.v1") || "{}"); } catch(e){}
  if(!id || (G[act] && G[act][id])){ if(then) then(); return; }
  const ov = document.createElement("div"); ov.id = "epsGuide";
  ov.innerHTML = `<div class="eg-card" role="dialog" aria-modal="true"><h2>👋 ${esc(name)}</h2><ol>${steps.map((x,i) => `<li><span class="eg-n">${i+1}</span><span>${x}</span></li>`).join("")}</ol><button class="eg-go">C’est parti !</button></div>`;
  document.body.appendChild(ov); const go = ov.querySelector(".eg-go"); go.focus();
  go.addEventListener("click", () => { G[act] = G[act] || {}; G[act][id] = 1; try { EPSStore.setItem("eps.guide.v1", JSON.stringify(G)); } catch(e){} ov.remove(); if(then) then(); });
}
{ const HC = "@css:bouton-accueil.css"; const st = document.createElement("style"); st.textContent = "@css:guide.css"+HC; st.textContent += "@css:entete.css"; document.head.appendChild(st); }
/* ---------- indicateur « enseignant déverrouillé » + verrouillage automatique ---------- */
(() => { const LOCK_MS = 5*60*1000; let since = null;
  const el = document.createElement("div"); el.id = "unlBadge"; el.hidden = true;
  el.innerHTML = '<button id="unlLock" title="Verrouiller maintenant"><span class="ub-ico">🔓</span><span class="ub-t"><b>Enseignant déverrouillé</b><small id="unlTime"></small></span><span class="ub-act">🔒 Verrouiller</span></button><button id="unlMore" title="Prolonger de 5 minutes (10 min maximum)">+5 min</button>';
  document.body.appendChild(el);
  const st = document.createElement("style");
  st.textContent = "@css:deverrouillage.css";
  document.head.appendChild(st);
  function lockAll(msg){ unlocked = false; since = null; try { if($("#v-prof") && $("#v-prof").classList.contains("on")) goView("classement"); renderAll(); } catch(e){} document.dispatchEvent(new Event("eps-lock")); tick(); toast(msg || "Espace enseignant verrouillé"); }
  function tick(){ document.body.classList.toggle("eps-unl", !!unlocked); if(!unlocked){ since = null; el.hidden = true; return; } if(!since) since = Date.now(); const left = LOCK_MS - (Date.now() - since);
    if(left <= 0){ lockAll("🔒 Espace enseignant verrouillé automatiquement"); return; }
    el.hidden = false; const m = Math.floor(left/60000), s = Math.floor(left/1000) % 60; $("#unlTime").textContent = "Verrouillage auto dans " + m + ":" + String(s).padStart(2,"0"); $("#unlTime").dataset.t = m + ":" + String(s).padStart(2,"0"); }
  el.querySelector("#unlLock").addEventListener("click", () => lockAll());
  el.querySelector("#unlMore").addEventListener("click", () => { if(since){ since = Math.min(since + 5*60000, Date.now() + 5*60000); tick(); } });
  setInterval(tick, 1000); tick();
})();
{ const _b = bundle; bundle = function(){ const b = _b(); try { if(window.ESC) b.escalade = ESC.exportData(); if(window.MUSC) b.musculation = MUSC.exportData(); if(window.ACRO) b.acrosport = ACRO.exportData(); } catch(e){} return b; }; }
{ const _r = restoreBundle; restoreBundle = function(d){
  if(d && d.blank){ if(!confirm("🧹 Repartir d’un logiciel vierge ?\n\nToutes les classes, élèves, séances et notes de ce navigateur seront SUPPRIMÉS. Seuls les murs d’escalade et la salle de musculation du fichier seront installés.\n\nConseil : gardez une copie de votre fichier de sauvegarde avant de continuer.")) return;
    snapshot("Avant remise à zéro"); CLS.list.forEach(c => { try { EPSStore.removeItem(CPRE + c.id); if(typeof cloudSoon === "function") cloudSoon(c.id); } catch(e){} });
    CLS.list = []; CLS.current = null; S = fresh(); migrate(); saveIndex();
    try { importModules(d, {}); } catch(e){ console.warn(e); }
    renderAll(); showHome(); toast("🧹 Logiciel remis à zéro : aucune classe"); return; }
  return _r(d); }; }
{ const _d = deleteClassById; deleteClassById = function(id){ if(window.ESC) ESC.hold(true); try { _d(id); } finally { if(window.ESC){ if(!CLS.list.some(c => c.id === id)){ ESC.onClassDeleted(id); if(window.MUSC) MUSC.onClassDeleted(id); if(window.ACRO) ACRO.onClassDeleted(id); } ESC.hold(false); } } EPS.refresh(); }; }

/* v143 : bulle « badges de l’élève » qui sort de la ligne cliquée (musculation, escalade) */
window.EPS_BPOP = function(root, row, name, list){
  const old = root.querySelector(".bpop"); if(old){ old._off && old._off(); old.remove(); }
  if(!row || !list || !list.length) return;
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const got = list.filter(b => b.got), off = list.filter(b => !b.got);
  const cell = b => `<span class="bp-b ${b.got ? "got" : "off"}" title="${E(b.t + (b.d ? " : " + b.d : "") + (b.got ? "" : " (à gagner)"))}"><span class="bp-i">${b.ico}${b.tier ? `<sup>${b.tier}</sup>` : ""}</span><small>${E(b.t)}</small></span>`;
  const p = document.createElement("div"); p.className = "bpop"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Badges de " + name);
  p.innerHTML = `<div class="bp-h"><b>🏅 ${E(name)}</b><span>${got.length}/${list.length} badges</span><button class="bp-x" type="button" aria-label="Fermer">✕</button></div>`
    + `<div class="bp-g">${got.map(cell).join("")}${off.map(cell).join("")}</div>`
    + (got.length ? "" : `<p class="bp-e">Pas encore de badge : les badges grisés sont à gagner !</p>`);
  root.appendChild(p);
  const place = () => {
    const r = row.getBoundingClientRect(), W = Math.min(400, innerWidth - 16); p.style.width = W + "px"; const H = p.offsetHeight;
    if(r.bottom < 0 || r.top > innerHeight){ close(); return; }
    let left = Math.max(8, Math.min(r.left + 8, innerWidth - W - 8)), top = r.top - H - 12, below = false;
    if(top < 8){ top = r.bottom + 12; below = true; }
    if(below && top + H > innerHeight - 8) top = Math.max(8, innerHeight - H - 8);
    p.style.left = left + "px"; p.style.top = top + "px";
    p.classList.toggle("below", below);
    p.style.setProperty("--tx", Math.max(16, Math.min(W - 26, r.left + 60 - left)) + "px");
  };
  const close = () => { p._off(); p.remove(); };
  const down = e => { const path = e.composedPath(); if(path.includes(p) || path.includes(row)) return; if(path.some(n => n && n.nodeType === 1 && (n.tagName === "DIALOG" || n.classList.contains("ov")))) return; close(); };
  const key = e => { if(e.key === "Escape") close(); };
  const scr = e => { if(!p.contains(e.target)) close(); };
  p._off = () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key, true); root.removeEventListener("scroll", scr, true); removeEventListener("resize", close); };
  document.addEventListener("pointerdown", down, true); document.addEventListener("keydown", key, true); root.addEventListener("scroll", scr, true); addEventListener("resize", close);
  p.querySelector(".bp-x").addEventListener("click", close);
  place();
};

/* v145 : comparatif des objectifs de classe entre classes d’un même niveau (T-Pro1/T-Pro2…, 1 Pro 1/1 Pro 2…)
   Chaque activité fournit ses chiffres : EPS_CMP_ESC() (escalade), EPS_CMP_MUSC() (musculation). */
window.EPS_CMPOPEN = function(act, cur){
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const key = n => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s\-_.]*\d+\s*$/, "").replace(/[\s\-_.]+/g, "");
  const lab = n => String(n || "").replace(/[\s\-_.]*\d+\s*$/, "").trim() || String(n || "");
  const MED = ["", "🥉", "🥈", "🥇"];
  const fmt = (v, u) => { v = Number(v) || 0; if(u === "kg" && v >= 1000) return (Math.round(v / 100) / 10).toLocaleString("fr-FR") + " t"; return (Math.round(v * 10) / 10).toLocaleString("fr-FR") + " " + u; };
  const SRC = {esc:() => window.EPS_CMP_ESC && EPS_CMP_ESC(), musc:() => window.EPS_CMP_MUSC && EPS_CMP_MUSC()};
  const TABS = [["esc","🧗 Escalade"],["musc","💪 Musculation"],["bad","🏸 Badminton"],["acro","🤸 Acrosport"]];
  const list = (window.EPS ? EPS.list() : []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), "fr", {numeric:true}));
  const G = {}; list.forEach(c => { const k = key(c.name); (G[k] = G[k] || {lab:lab(c.name), ids:[]}).ids.push(c.id); });
  const curName = window.EPS ? EPS.name(cur) : "";
  let tab = act, grp = G[key(curName)] ? key(curName) : "*";
  const cache = {};
  let d = document.getElementById("cmpDlg"); if(d) d.remove();
  d = document.createElement("dialog"); d.id = "cmpDlg"; d.setAttribute("aria-label", "Comparer les classes");
  const draw = () => {
    const ids = grp === "*" ? list.map(c => c.id) : G[grp].ids;
    const data = SRC[tab] ? (cache[tab] = cache[tab] || SRC[tab]()) : null;
    const cols = ids.map(id => ({id, name:(list.find(c => c.id === id) || {}).name || "?", r:data ? data.classes.find(x => x.id === id) : null}));
    let body;
    if(!SRC[tab]) body = `<p class="cmp-none">${tab === "bad" ? "🏸 Le badminton" : "🤸 L’acrosport"} n’a pas encore d’objectifs de classe (défis collectifs avec paliers bronze, argent, or) : il n’y a donc rien à comparer pour l’instant.</p>`;
    else if(!cols.some(c => c.r)) body = `<p class="cmp-none">Aucune de ces classes n’a encore commencé son cycle de ${E(data.act.toLowerCase())}.</p>`;
    else {
      const tot = cols.map(c => c.r ? Object.values(c.r.rows).reduce((a, x) => a + x.lv, 0) : -1), best = Math.max(...tot);
      const head = `<tr><th>Défi de classe</th>${cols.map(c => `<th class="${c.id === cur ? "me" : ""}">${E(c.name)}${c.id === cur ? "<small>ma classe</small>" : c.r ? `<small>${c.r.n} ${data.unit}${c.r.n > 1 ? "s" : ""}</small>` : "<small>pas de cycle</small>"}</th>`).join("")}</tr>`;
      const totR = `<tr class="cmp-tot"><td>🎖 Badges de classe gagnés</td>${cols.map((c, i) => `<td class="${c.id === cur ? "me" : ""}">${c.r ? `<b>${tot[i]}</b>${tot[i] === best && best > 0 ? " 🏆" : ""}` : "—"}</td>`).join("")}</tr>`;
      const rows = data.defs.map(df => `<tr><td><span class="cmp-i">${df.ico}</span> ${E(df.t)}</td>${cols.map(c => { const x = c.r && c.r.rows[df.k]; if(!x) return `<td class="${c.id === cur ? "me" : ""}">—</td>`;
        const n = x.T.length, top = n && x.lv === n ? 3 : x.lv, next = x.T[x.lv];
        return `<td class="${c.id === cur ? "me" : ""} ${top === 3 ? "gold" : ""}"><span class="cmp-m">${top ? MED[top] : "·"}</span> ${fmt(x.v, df.u)}${next != null ? `<small>palier suivant : ${fmt(next, df.u)}</small>` : n ? "<small>✔ tout réussi</small>" : ""}</td>`; }).join("")}</tr>`).join("");
      body = `<div class="cmp-tw"><table class="cmp-t"><thead>${head}</thead><tbody>${totR}${rows}</tbody></table></div><p class="cmp-note">🥉🥈🥇 : palier le plus haut atteint par la classe. Les chiffres comptent tout le cycle, avec les objectifs réglés dans chaque classe.</p>`;
    }
    d.innerHTML = `<div class="cmp-c"><div class="cmp-hd"><h2>🏫 Comparer les classes</h2><button class="cmp-x" data-cmp="x" aria-label="Fermer">✕</button></div>
      <div class="cmp-tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? "on" : ""}" data-cmp-tab="${k}">${l}</button>`).join("")}</div>
      <div class="cmp-g"><span>Niveau :</span>${Object.entries(G).map(([k, g]) => `<button class="${k === grp ? "on" : ""}" data-cmp-g="${E(k)}">${E(g.lab)} <small>(${g.ids.length})</small></button>`).join("")}<button class="${grp === "*" ? "on" : ""}" data-cmp-g="*">Toutes les classes</button></div>${body}</div>`;
  };
  d.addEventListener("click", e => {
    if(e.target === d){ d.close(); return; }
    const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.cmp === "x"){ d.close(); return; }
    if(b.dataset.cmpTab){ tab = b.dataset.cmpTab; draw(); }
    else if(b.dataset.cmpG){ grp = b.dataset.cmpG; draw(); }
  });
  d.addEventListener("close", () => d.remove());
  draw(); document.body.appendChild(d); d.showModal();
};
