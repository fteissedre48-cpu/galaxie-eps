/* ==================== Stockage des données (IndexedDB) ====================
   Les classes, les matchs, les points de restauration et les données des activités
   (escalade, musculation, acrosport) sont rangés dans IndexedDB, beaucoup plus grand
   que localStorage (quelques Mo seulement). Les petits réglages (thème, son…) restent
   dans localStorage.
   EPSStore garde la même interface synchrone que localStorage : les données sont
   chargées en mémoire au démarrage, puis chaque écriture est recopiée dans IndexedDB.
   Les scripts de l’application ne démarrent qu’une fois ce chargement terminé
   (voir js/lancement.js).
   Si IndexedDB est indisponible, tout continue de passer par localStorage, comme avant. */
(function(){
"use strict";
const DBNAME = "galaxieEPS", STORE = "kv";
const BIG_KEYS = new Set(["escalade_by_claude_v1", "musculation_eps_v1", "acrosport_eps_v1"]);
const isBig = k => k.startsWith("tournoiATP.") || BIG_KEYS.has(k);
const LS = (() => { try { return window.localStorage; } catch(e){ return null; } })();
const mem = new Map();
let db = null, useIdb = false, pending = new Map(), flushTimer = null, lastErr = "";

function lsKeys(){ const out = []; try { for(let i = 0; i < LS.length; i++){ const k = LS.key(i); if(k && isBig(k)) out.push(k); } } catch(e){} return out; }
function openDb(){
  return new Promise((res, rej) => {
    const r = indexedDB.open(DBNAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error("base bloquée"));
  });
}
function readAll(d){
  return new Promise((res, rej) => {
    const out = new Map(), tx = d.transaction(STORE, "readonly"), st = tx.objectStore(STORE);
    const rq = st.openCursor();
    rq.onsuccess = () => { const c = rq.result; if(c){ out.set(String(c.key), c.value); c.continue(); } };
    tx.oncomplete = () => res(out);
    tx.onerror = () => rej(tx.error);
  });
}
function writeMany(entries){            // entries : [[clé, valeur | null pour supprimer]]
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readwrite"), st = tx.objectStore(STORE);
    for(const [k, v] of entries){ if(v === null) st.delete(k); else st.put(v, k); }
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error || new Error("écriture annulée"));
  });
}
function warn(msg){
  if(msg === lastErr) return; lastErr = msg;
  try { console.warn("[stockage]", msg); } catch(e){}
  try { if(typeof window.EPS_TOAST === "function") window.EPS_TOAST(msg); } catch(e){}
}
function flush(){
  flushTimer = null;
  if(!pending.size || !db) return Promise.resolve();
  const batch = [...pending]; pending = new Map();
  return writeMany(batch).then(() => { lastErr = ""; }).catch(e => {
    // On remet les écritures en attente (sans écraser une valeur plus récente) et on réessaie plus tard.
    for(const [k, v] of batch) if(!pending.has(k)) pending.set(k, v);
    warn("Enregistrement impossible dans ce navigateur (" + ((e && (e.name || e.message)) || e) + ") : exportez une sauvegarde.");
    if(!flushTimer) flushTimer = setTimeout(flush, 5000);
  });
}
function schedule(){ if(!flushTimer) flushTimer = setTimeout(flush, 0); }

const EPSStore = {
  getItem(k){
    k = String(k);
    if(!isBig(k)) return LS ? LS.getItem(k) : null;
    return mem.has(k) ? mem.get(k) : null;
  },
  setItem(k, v){
    k = String(k); v = String(v);
    if(!isBig(k) || !useIdb){ LS.setItem(k, v); if(isBig(k)) mem.set(k, v); return; }   // peut lever une erreur « plein », comme localStorage
    mem.set(k, v); pending.set(k, v); schedule();
  },
  removeItem(k){
    k = String(k);
    if(!isBig(k) || !useIdb){ if(LS) LS.removeItem(k); mem.delete(k); return; }
    mem.delete(k); pending.set(k, null); schedule();
  },
  flush,
  get mode(){ return useIdb ? "indexeddb" : "localstorage"; },
  ready: null
};

let started = false;                   // vrai dès que l’application a démarré
function useLocal(reason){
  useIdb = false; db = null; mem.clear();
  for(const k of lsKeys()) mem.set(k, LS.getItem(k));
  try { console.warn("[stockage] IndexedDB indisponible, utilisation de localStorage :", reason); } catch(_){}
}
async function init(){
  try {
    if(!window.indexedDB) throw new Error("IndexedDB absent");
    const d = await openDb();
    if(started){ d.close(); return; }
    const stored = await readAll(d);
    if(started){ d.close(); return; }
    db = d;
    // Données encore dans localStorage : soit une ancienne version (avant IndexedDB), soit une
    // version plus ancienne du logiciel ouverte entre-temps. Dans les deux cas elles sont plus
    // récentes que celles d’IndexedDB : on les recopie, puis on libère localStorage.
    const old = lsKeys(), entries = old.map(k => [k, LS.getItem(k)]);
    if(entries.length) await writeMany(entries);
    if(started){ db.close(); db = null; return; }   // trop tard : localStorage reste la référence
    for(const [k, v] of stored) mem.set(k, v);
    for(const [k, v] of entries) mem.set(k, v);
    for(const k of old){ try { LS.removeItem(k); } catch(e){} }
    useIdb = true;
    db.onversionchange = () => { try { db.close(); } catch(e){} };
  } catch(e){
    if(!started) useLocal(e);
  }
}
// Sécurité : si IndexedDB ne répond pas (rare), on démarre quand même avec localStorage.
EPSStore.ready = Promise.race([
  init(),
  new Promise(res => setTimeout(() => { if(!started && !useIdb) useLocal("délai dépassé"); res(); }, 4000))
]).then(() => { started = true; });

// Dernière chance d’écrire avant de quitter la page.
addEventListener("pagehide", () => { if(pending.size) flush(); });
document.addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden" && pending.size) flush(); });

window.EPSStore = EPSStore;
})();
