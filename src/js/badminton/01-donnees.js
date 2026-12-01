"use strict";
/* ==================== Données ==================== */
const KEY = "tournoiATP.v1";
const DEFAULT_BAREME = [
  {min:-50, win:1, lose:-1}, {min:-10, win:2, lose:-2}, {min:-4, win:3, lose:-3},
  {min:0, win:4, lose:-4}, {min:5, win:5, lose:-5}, {min:11, win:6, lose:-6}
];
const RULES = {
  "Badminton": "Règlement du tournoi ATP en badminton\n\nBut : être premier du classement.\n\nOrganisation : je défie qui je veux dans la classe. Selon notre écart de places, le vainqueur prend plus ou moins de points, et le perdant en perd plus ou moins.\n\n• Match en 1 contre 1, en 15 points (deux points d’écart).\n• Reprise de service et alternance droite/gauche.\n• Un élève défié par un moins bien classé n’a pas le droit de refuser.\n• S’il y a {gap} places d’écart ou moins entre vous, le défi ne peut pas être refusé.\n• Un élève défié par un mieux classé de plus de {gap} places a le droit de refuser.\n• Interdit de jouer deux fois contre le même adversaire pendant la même séance.\n• Je peux coacher un camarade pendant son match : le coaching rapporte aussi des points.\n\nBarème : si je gagne contre un joueur beaucoup mieux classé que moi, je gagne plus de points. Si je perds contre un joueur moins bien classé, je perds plus de points.",
  "Tennis de table": "Règlement du tournoi ATP en tennis de table\n\nBut : être premier du classement.\n\nOrganisation : je défie qui je veux dans la classe. Selon notre écart de places, le vainqueur prend plus ou moins de points, et le perdant en perd plus ou moins.\n\n• Match en 1 contre 1.\n• On change de serveur tous les 2 points.\n• Un élève défié par un moins bien classé n’a pas le droit de refuser.\n• S’il y a {gap} places d’écart ou moins entre vous, le défi ne peut pas être refusé.\n• Un élève défié par un mieux classé de plus de {gap} places a le droit de refuser.\n• Interdit de jouer deux fois contre le même adversaire pendant la même séance.\n• Je peux coacher un camarade pendant son match : le coaching rapporte aussi des points.\n\nBarème : si je gagne contre un joueur beaucoup mieux classé que moi, je gagne plus de points. Si je perds contre un joueur moins bien classé, je perds plus de points."
};
RULES["Tennis"] = RULES["Badminton"].replace("en badminton","en tennis").replace("Match en 1 contre 1, en 15 points (deux points d’écart).","Match en 1 contre 1, en un set court.").replace("\n• Reprise de service et alternance droite/gauche.","");
RULES["Squash"] = RULES["Tennis"].replace("en tennis","en squash");
RULES["Autre"] = RULES["Badminton"].replace(" en badminton","").replace("\n• Match en 1 contre 1, en 15 points (deux points d’écart).\n• Reprise de service et alternance droite/gauche.","\n• Match en 1 contre 1.");

const PRESETS = {
  origine:   {mode:"paliers", base:4, coef:0.25, min:1, max:8, lossPct:100, partOn:false, partPts:1, partMax:3, closeOn:false, closeGap:2, closeBonus:1, lowOn:false, lowPct:33, lowBonus:1, capOn:false, capGap:10, capMax:1, scoreOn:false, scoreStep:5, scoreWinPts:1, scoreLosePts:0, scoreMax:2, coachOn:true, coachWin:2, coachLose:1, coachMax:3, placeMode:"never", placeN:2, placeWin:4, placeLose:0},
  equitable: {mode:"progressif", base:4, coef:0.25, min:1, max:8, lossPct:50, partOn:true, partPts:1, partMax:3, closeOn:true, closeGap:2, closeBonus:1, lowOn:true, lowPct:33, lowBonus:1, capOn:true, capGap:10, capMax:1, scoreOn:true, scoreStep:5, scoreWinPts:1, scoreLosePts:0, scoreMax:2, coachOn:true, coachWin:2, coachLose:1, coachMax:3, placeMode:"auto", placeN:2, placeWin:4, placeLose:0}
};
const BADGES = [
  {k:"first", ico:"👟", t:"Premier match", d:"Jouer son premier match"},
  {k:"regular", ico:"📋", t:"Habitué", tiers:[5,12,20], unit:"matchs", d:n => `Jouer ${n} matchs`},
  {k:"assidu", ico:"📅", t:"Assidu", tiers:[3,6,8], unit:"séances", d:n => `Jouer pendant ${n} séances`},
  {k:"explorer", ico:"🧭", t:"Explorateur", d:"Affronter 4 adversaires différents dans une même séance"},
  {k:"tour", ico:"🌍", t:"Tour de classe", goal:true, unit:"adversaires", d:"Affronter au moins 75 % des élèves de la classe"},
  {k:"dare", ico:"🦁", t:"Audacieux", d:"Affronter un joueur classé 5 places ou plus devant soi"},
  {k:"close", ico:"😤", t:"Accrocheur", d:"Perdre de 2 points ou moins"},
  {k:"win1", ico:"🌱", t:"Première victoire", d:"Gagner un match"},
  {k:"revelation", ico:"🌟", t:"Révélation", d:"Gagner un match en étant dans le bas du classement"},
  {k:"rebound", ico:"🔄", t:"Rebond", d:"Gagner juste après une défaite"},
  {k:"upset", ico:"⚡", t:"Tombeur", d:"Battre un joueur mieux classé"},
  {k:"streak", ico:"🔥", t:"En feu", d:"Gagner 3 matchs d’affilée"},
  {k:"climber", ico:"🧗", t:"Grimpeur", d:"Gagner 3 places dans une séance"},
  {k:"remontada", ico:"🏔️", t:"Remontada", d:"Remonter de 5 places après avoir été moins bien classé"},
  {k:"podium", ico:"🏆", t:"Podium", d:"Entrer dans le top 3 (à partir du 20e match de la classe)"},
  {k:"coach", ico:"🧑‍🏫", t:"Coach", tiers:[1,5,10], unit:"coachings", d:n => n === 1 ? "Coacher un camarade pendant un match" : `Coacher ${n} matchs`},
  {k:"bestcoach", ico:"🎓", t:"Meilleur coach", d:"Être le meilleur coach d’une séance terminée"}
];
const TIER = ["", "bronze", "argent", "or"], TICO = ["", "🥉", "🥈", "🥇"];
const BADGE_UNITS = BADGES.reduce((t, b) => t + (b.tiers ? b.tiers.length : 1), 0);
const BADGE_KEYS = new Set(BADGES.flatMap(b => b.tiers ? b.tiers.map((_, i) => `${b.k}_${i+1}`) : [b.k]));
function today(){ return new Date().toISOString().slice(0,10); }
function fresh(){
  return { v:1, settings:{ title:"Tournoi ATP", sport:"Badminton", pin:"", initTop:50, initStep:0, refuseGap:5, onePerSeance:true, theme:"",
    bareme: JSON.parse(JSON.stringify(DEFAULT_BAREME)), rules:null, pts:{...PRESETS.equitable} },
    players:[], matches:[], seance:1, seances:[{n:1, date:today()}], badges:{} };
}
let S;
S = fresh();
const IDXKEY = "tournoiATP.index", CPRE = "tournoiATP.c.";
let CLS = {current:null, list:[], pin:""};
function migrate(){
  if(!S.settings.bareme) S.settings.bareme = JSON.parse(JSON.stringify(DEFAULT_BAREME));
  if(!S.settings.pts) S.settings.pts = {...PRESETS.equitable};
  for(const [k, v] of Object.entries({badgePts:5, podiumMin:20, roleTable:3, roleRef:1, roleObs:2, roleHelp:1})) if(!(k in S.settings.pts)) S.settings.pts[k] = v;
  for(const k in PRESETS.equitable) if(!(k in S.settings.pts)) S.settings.pts[k] = k === "scoreOn" ? S.settings.pts.mode === "progressif" : PRESETS.equitable[k];
  if(!S.badges) S.badges = {};
  if(!S.events) S.events = [];
  const ren = {regular:"regular_1", tireless:"regular_2", assidu:"assidu_1", coach1:"coach_1", coach5:"coach_2"};
  for(const id in S.badges){ const o = S.badges[id]; for(const k in ren) if(k in o){ if(!(ren[k] in o)) o[ren[k]] = o[k]; delete o[k]; } }
}
migrate();
let lastSaved = null;
function saveIndex(){ try { EPSStore.setItem(IDXKEY, JSON.stringify(CLS)); } catch(e){} if(typeof cloudSoon === "function") cloudSoon(); try { if(typeof fileSaveSoon === "function") fileSaveSoon(); } catch(e){} }
function loadClass(id){ try { return JSON.parse(EPSStore.getItem(CPRE + id)); } catch(e){ return null; } }
function writeClass(id, data){ if(typeof cloudSoon === "function") cloudSoon(id); try { EPSStore.setItem(CPRE + id, JSON.stringify(data)); } catch(e){ toast("Espace de stockage plein : exportez une sauvegarde."); } }
function currentClass(){ return CLS.list.find(c => c.id === CLS.current) || null; }
function save(){
  if(!CLS.current) return;
  try { EPSStore.setItem(CPRE + CLS.current, JSON.stringify(S)); lastSaved = new Date(); const c = currentClass(); if(c) c.updated = Date.now(); saveIndex(); } catch(e){ toast("Sauvegarde impossible dans ce navigateur : exportez une sauvegarde."); }
  if(typeof saveStatus === "function") saveStatus();
  if(typeof fileSaveSoon === "function") fileSaveSoon();
  if(typeof cloudSoon === "function" && CLS.current) cloudSoon(CLS.current);
}

let unlocked = false;
let flash = null;          // {w, l, prev:{id:rank}, ts}
let lastUndo = null;       // id du dernier match saisi (annulation rapide)
let sexF = "", medalScope = "seance", quickWin = "", duelMode = "fiche";

