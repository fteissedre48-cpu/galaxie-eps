/* ==================== Accessibilité des fenêtres ====================
   Les fenêtres natives (<dialog> + showModal) gèrent déjà le clavier.
   Ce module s'occupe des fenêtres « maison » créées en JavaScript :
   - elles sont annoncées comme fenêtres (role="dialog", aria-modal, titre),
   - le focus clavier entre dedans à l'ouverture et revient au bouton d'origine à la fermeture,
   - la touche Tab reste à l'intérieur de la fenêtre ouverte,
   - la touche Échap ferme la fenêtre (quand c'est sans risque).
   Il couvre aussi les fenêtres des activités (escalade, musculation, acrosport). */
(function(){
"use strict";
// fenêtre -> bouton qui la ferme avec Échap (null : Échap déjà géré ailleurs ou fermeture non souhaitée)
const OVERLAYS = {
  "pmDlg":   '[data-pm="close"]',
  "pmCfg":   '[data-pcb="close"]',
  "absPop":  ".ap-ok",
  "epsGuide": ".eg-go",
  "lookMenu": "__remove",
  "bxzoom":  "__click",
  "rollCall": null,        // l'appel doit être validé : pas de fermeture par Échap
  "sessMgr": null,         // Échap déjà géré
  "bexo":    null          // Échap déjà géré
};
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
const MODULES = ["escRoot", "muscRoot", "acroRoot"];
const returnTo = new Map();               // fenêtre -> élément à refocaliser à la fermeture
let uid = 0;

function visible(el){ return !!el && el.isConnected && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; }
function focusables(box){ return [...box.querySelectorAll(FOCUSABLE)].filter(visible); }
function deepActive(){ let a = document.activeElement; while(a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a; }

/* fenêtre ouverte au premier plan : d'abord celles des activités, puis celles du document */
function topDialog(){
  for(const id of MODULES){
    const h = document.getElementById(id);
    if(!h || h.hidden || !h.shadowRoot) continue;
    const s = h.shadowRoot.querySelector("#modal .sheet");
    if(s && visible(s)) return {box:s, id:"module"};
  }
  let best = null, bestZ = -Infinity;
  for(const id of Object.keys(OVERLAYS)){
    const el = document.getElementById(id);
    if(!visible(el)) continue;
    const z = parseInt(getComputedStyle(el).zIndex, 10) || 0;
    if(z >= bestZ){ best = el; bestZ = z; }
  }
  return best ? {box:best, id:best.id} : null;
}

function label(el){
  if(!el.hasAttribute("role")) el.setAttribute("role", el.id === "lookMenu" ? "menu" : "dialog");
  if(el.getAttribute("role") === "dialog") el.setAttribute("aria-modal", "true");
  if(!el.hasAttribute("aria-labelledby") && !el.hasAttribute("aria-label")){
    const h = el.querySelector("h1,h2,h3,b");
    if(h){ if(!h.id) h.id = "a11y-t" + (++uid); el.setAttribute("aria-labelledby", h.id); }
  }
}
function opened(el){
  label(el);
  if(!returnTo.has(el)){ const a = deepActive(); if(a && a !== document.body && !el.contains(a)) returnTo.set(el, a); }
  if(!el.contains(document.activeElement)){
    const f = focusables(el);
    // on évite de mettre le focus d'emblée sur un bouton qui supprime
    const first = f.find(b => !/del|suppr|danger/i.test(b.className + " " + (b.getAttribute("aria-label") || ""))) || f[0];
    if(first) setTimeout(() => { if(el.isConnected && !el.contains(document.activeElement)) first.focus({preventScroll:true}); }, 30);
  }
}
function closed(el){
  const back = returnTo.get(el); returnTo.delete(el);
  if(back && back.isConnected && visible(back)){
    const a = deepActive();
    if(!a || a === document.body || !a.isConnected) back.focus({preventScroll:true});
  }
}

/* surveille l'apparition / disparition des fenêtres du document */
const seen = new Set();
function scan(){
  for(const id of Object.keys(OVERLAYS)){
    const el = document.getElementById(id), on = visible(el);
    if(on && !seen.has(el)){ seen.add(el); opened(el); }
  }
  for(const el of [...seen]) if(!visible(el)){ seen.delete(el); closed(el); }
}
new MutationObserver(scan).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:["hidden", "class", "style"]});

/* fenêtres des activités : rôle déjà présent ; on ajoute le focus d'entrée et de retour */
const modSeen = new Map();
function scanModules(){
  for(const id of MODULES){
    const h = document.getElementById(id); if(!h || !h.shadowRoot) continue;
    const m = h.shadowRoot.getElementById("modal"); if(!m || m.__a11y) continue;
    m.__a11y = true;
    new MutationObserver(() => {
      const s = m.querySelector(".sheet");
      if(s && !modSeen.has(m)){
        const a = deepActive(); modSeen.set(m, a);
        if(!s.contains(h.shadowRoot.activeElement)){ const f = focusables(s); if(f[0]) setTimeout(() => { if(s.isConnected && !s.contains(h.shadowRoot.activeElement)) f[0].focus({preventScroll:true}); }, 30); }
        if(!s.hasAttribute("role")) s.setAttribute("role", "dialog");
        s.setAttribute("aria-modal", "true");
        const t = s.querySelector("h1,h2,h3"); if(t && !s.hasAttribute("aria-labelledby")){ if(!t.id) t.id = "a11y-t" + (++uid); s.setAttribute("aria-labelledby", t.id); }
      } else if(!s && modSeen.has(m)){
        const back = modSeen.get(m); modSeen.delete(m);
        if(back && back.isConnected && visible(back)) back.focus({preventScroll:true});
      }
    }).observe(m, {childList:true});
  }
}
scanModules(); setTimeout(scanModules, 1000);

/* clavier : Tab reste dans la fenêtre, Échap la ferme */
document.addEventListener("keydown", e => {
  if(e.key !== "Tab" && e.key !== "Escape") return;
  if(document.querySelector("dialog[open]")) return;          // fenêtre native : le navigateur s'en charge
  const top = topDialog(); if(!top) return;
  const box = top.box;
  if(e.key === "Tab"){
    const f = focusables(box); if(!f.length){ e.preventDefault(); return; }
    const a = deepActive(), i = f.indexOf(a);
    if(e.shiftKey && (i <= 0)){ e.preventDefault(); f[f.length - 1].focus(); }
    else if(!e.shiftKey && (i === -1 || i === f.length - 1)){ e.preventDefault(); f[0].focus(); }
    return;
  }
  // Échap
  if(top.id === "module"){
    // l'escalade et la musculation gèrent déjà Échap ; l'acrosport non
    const host = box.getRootNode().host;
    if(host && host.id === "acroRoot"){ e.preventDefault(); const m = box.closest("#modal"); if(m) m.innerHTML = ""; }
    return;
  }
  const how = OVERLAYS[top.id];
  if(!how) return;
  e.preventDefault(); e.stopPropagation();
  if(how === "__remove") box.remove();
  else if(how === "__click") box.click();
  else { const b = box.querySelector(how); if(b) b.click(); }
}, true);
})();
