/* ==================== Outils ==================== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4);
const P = id => S.players.find(p => p.id === id);
const fullName = p => p ? `${(p.nom||"").toUpperCase()} ${p.prenom||""}`.trim() : "?";
const shortName = p => p ? (p.prenom ? `${p.prenom} ${(p.nom||"").charAt(0).toUpperCase()}.` : (p.nom||"")) : "?";
const sign = n => n > 0 ? "+" + n : String(n);
const ord = n => n === 1 ? "1er" : n + "e";
const TOASTQ = []; let toastBusy = false;
function toastNext(){ const t = $("#toast"); if(!TOASTQ.length){ toastBusy = false; return; } toastBusy = true; const m = TOASTQ.shift();
  t.textContent = m.msg; t.classList.toggle("good", !!m.good); t.classList.add("on");
  setTimeout(() => { t.classList.remove("on"); setTimeout(toastNext, 300); }, TOASTQ.length ? 1700 : 2600); }
function toast(msg, good){ if(!msg) return; msg = String(msg); const q = TOASTQ[TOASTQ.length - 1];
  if((q && q.msg === msg) || (toastBusy && !TOASTQ.length && $("#toast").textContent === msg)) return;
  TOASTQ.push({msg, good}); if(TOASTQ.length > 4) TOASTQ.splice(0, TOASTQ.length - 4); if(!toastBusy) toastNext(); }
window.EPS_TOAST = toast;

function frDate(iso){ if(!iso) return ""; const [y,m,d] = iso.split("-"); return d && m ? `${d}/${m}/${y}` : iso; }
window.EPS_CONFETTI = () => confetti();
function confetti(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("div"); c.className = "confetti";
  const cols = ["#F2BE22","#1E4F8F","#109A4C","#D23B3B","#ffffff"];
  for(let i=0;i<70;i++){ const e = document.createElement("i"); e.style.left = Math.random()*100+"vw"; e.style.background = cols[i%cols.length]; e.style.animationDelay = Math.random()*.6+"s"; e.style.animationDuration = 1.6+Math.random()*1.4+"s"; c.appendChild(e); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
}

/* ==================== Calculs ==================== */
function bareme(diff){
  const b = [...S.settings.bareme].sort((a,b) => a.min - b.min);
  let r = b[0];
  for(const t of b){ if(diff >= t.min) r = t; }
  return r;
}
const numVal = sel => { const el = $(sel); return !el || el.value === "" ? null : Number(el.value); };
const noRepeat = () => S.settings.onePerSeance !== false;
const facedToday = (id, except) => new Set(S.matches.filter(m => m.seance === S.seance && m.id !== except && (m.w === id || m.l === id)).map(m => m.w === id ? m.l : m.w));
const coachedInSeance = id => S.matches.filter(m => m.seance === S.seance && (m.cw === id || m.cl === id)).length;
function calcCoach(won, count){ const c = S.settings.pts; if(!c.coachOn || count >= Number(c.coachMax)) return 0; return Number(won ? c.coachWin : c.coachLose) || 0; }
function coachTag(id, pts){ return id && P(id) ? `<br><small style="color:var(--muted)">🎓 coach ${esc(shortName(P(id)))} ${sign(pts || 0)}</small>` : ""; }
const playedInSeance = id => S.matches.filter(m => m.seance === S.seance && (m.w === id || m.l === id)).length;
/* Gain de base du vainqueur selon l’écart (place vainqueur − place perdant) */
function rawGain(d){
  const c = S.settings.pts;
  let win, lossBase;
  if(c.mode === "progressif"){ win = Math.round(Number(c.base) + d * Number(c.coef)); win = Math.max(Number(c.min), Math.min(Number(c.max), win)); lossBase = win; }
  else { const b = bareme(d); win = b.win; lossBase = Math.abs(b.lose); }
  let capped = false;
  if(c.capOn && -d >= Number(c.capGap)){ if(win > Number(c.capMax)){ win = Number(c.capMax); lossBase = Math.min(lossBase, win); } capped = true; }
  return {win, lossBase, capped};
}
/* Points du match avec tous les critères réglables */
function placementOn(){ const m = S.settings.pts.placeMode; if(m === "always") return true; if(m !== "auto") return false; const act = activePlayers(); return act.length > 1 && act.every(p => Number(p.init) === Number(act[0].init)); }
const totalPlayed = id => S.matches.filter(m => m.w === id || m.l === id).length;
const isPlacement = (wTot, lTot) => placementOn() && (wTot < Number(S.settings.pts.placeN) || lTot < Number(S.settings.pts.placeN));
function calcPoints(wRank, lRank, n, sw, sl, wPlayed, lPlayed, place){
  const c = S.settings.pts, d = wRank - lRank, wd = [], ld = [];
  const g = place ? {win:Number(c.placeWin) || 0, lossBase:Number(c.placeLose) || 0, capped:false} : rawGain(d);
  let win = g.win;
  wd.push({t: place ? "match de placement" : g.capped ? "victoire facile (plafonnée)" : d > 0 ? "victoire contre un mieux classé" : "victoire", v: win});
  let lose = place ? -g.lossBase : -Math.round(g.lossBase * Number(c.lossPct) / 100);
  ld.push({t: place ? "match de placement" : "défaite", v: lose});
  if(!place && c.lowOn && wRank > n * (1 - Number(c.lowPct) / 100) && Number(c.lowBonus)){ win += Number(c.lowBonus); wd.push({t:"coup de pouce", v:Number(c.lowBonus)}); }
  if(c.closeOn && sw != null && sl != null && sw - sl <= Number(c.closeGap) && lose < 0){ const r = Math.min(-lose, Number(c.closeBonus)); if(r){ lose += r; ld.push({t:"défaite serrée", v:r}); } }
  if(c.scoreOn && !g.capped && sw != null && sl != null && Number(c.scoreStep) > 0){
    const steps = Math.min(Number(c.scoreMax), Math.floor((sw - sl) / Number(c.scoreStep)));
    if(steps > 0){
      const bw = steps * Number(c.scoreWinPts), bl = steps * Number(c.scoreLosePts);
      if(bw){ win += bw; wd.push({t:"large victoire", v:bw}); }
      if(bl){ lose -= bl; ld.push({t:"large défaite", v:-bl}); }
    }
  }
  if(c.partOn && Number(c.partPts)){
    if(wPlayed < Number(c.partMax)){ win += Number(c.partPts); wd.push({t:"participation", v:Number(c.partPts)}); }
    if(lPlayed < Number(c.partMax)){ lose += Number(c.partPts); ld.push({t:"participation", v:Number(c.partPts)}); }
  }
  return {win, lose, wd, ld, d};
}
const detTxt = arr => (arr || []).map((x, i) => `${x.t} ${i === 0 && x.v === 0 ? "0" : sign(x.v)}`).join(" · ");
function detHtml(x, W, L){ return `<div class="detail">${esc(shortName(W))} : ${detTxt(x.k.wd)} = <b>${sign(x.b.win)}</b><br>${esc(shortName(L))} : ${detTxt(x.k.ld)} = <b>${sign(x.b.lose)}</b></div>`; }
function activePlayers(){ return S.players.filter(p => p.active !== false); }
function rankMap(pts){
  const act = activePlayers();
  const m = {};
  for(const p of act){ m[p.id] = 1 + act.filter(q => (pts[q.id] ?? 0) > (pts[p.id] ?? 0)).length; }
  return m;
}
/* Rejoue tout l’historique : points, classements, stats */
function compute(){
  const pts = {}; S.players.forEach(p => pts[p.id] = Number(p.init) || 0);
  const initRank = rankMap(pts);
  const startRank = {};   // séance -> rangs avant son premier match
  const timeline = {};    // id -> [{i, rank}]
  S.players.forEach(p => timeline[p.id] = [{i:-1, rank: initRank[p.id]}]);
  const st = {}; S.players.forEach(p => st[p.id] = {played:0, wins:0, losses:0, gained:0, streak:0, best:0, form:[], opp:{}, sea:{}, dare:false, close:false, rebound:false, upset:false, maxSeaGain:0, bestRank:initRank[p.id] ?? 999, coach:0, coachWins:0, coachPts:0, bestCoach:false, oppSea:{}, maxOppSea:0, reveal:false});
  S.players.forEach(p => { Object.assign(st[p.id], {badgePts:0, evPts:0, worst:initRank[p.id] ?? 1, recov:0, bestLate:999}); });
  const BP = Number(S.settings.pts?.badgePts ?? 5), PMIN = Number(S.settings.pts?.podiumMin ?? 20);
  const bmap = {}; if(BP) for(const pid in S.badges) for(const k in S.badges[pid]){ if(!BADGE_KEYS.has(k)) continue; const mid = S.badges[pid][k] || "_"; (bmap[mid] = bmap[mid] || []).push(pid); }
  (bmap["_"] || []).forEach(pid => { if(pts[pid] !== undefined){ pts[pid] += BP; st[pid].badgePts += BP; } });
  const evs = (S.events || []).slice().sort((a, b) => a.ts - b.ts); let evi = 0;
  const applyEv = lim => { while(evi < evs.length && (lim === null || evs[evi].ts <= lim)){ const e = evs[evi++]; if(pts[e.pid] !== undefined){ pts[e.pid] += Number(e.pts) || 0; st[e.pid].evPts += Number(e.pts) || 0; } } };
  const coachSea = {};
  const closeGap = Number(S.settings.pts?.closeGap ?? 2);
  const lowLim = activePlayers().length * (1 - Number(S.settings.pts?.lowPct ?? 33) / 100);
  S.matches.forEach((m, i) => {
    applyEv(m.ts || 0);
    if(!(m.seance in startRank)) startRank[m.seance] = rankMap(pts);
    if(pts[m.w] === undefined || pts[m.l] === undefined) return;
    pts[m.w] += m.wPts; pts[m.l] += m.lPts;
    for(const [cid, won, cp] of [[m.cw, true, m.cwPts], [m.cl, false, m.clPts]]){
      if(!cid || pts[cid] === undefined) continue;
      pts[cid] += cp || 0; const s = st[cid]; s.coach++; if(won) s.coachWins++; s.coachPts += cp || 0;
      const cs = coachSea[m.seance] = coachSea[m.seance] || {}; cs[cid] = (cs[cid] || 0) + (cp || 0) + 0.001;
    }
    (bmap[m.id] || []).forEach(pid => { if(pts[pid] !== undefined){ pts[pid] += BP; st[pid].badgePts += BP; } });
    const r = rankMap(pts);
    for(const id in r){ const s0 = st[id]; if(!s0) continue; s0.worst = Math.max(s0.worst, r[id]); s0.recov = Math.max(s0.recov, s0.worst - r[id]); if(i + 1 >= PMIN) s0.bestLate = Math.min(s0.bestLate, r[id]); }
    for(const id of [m.w, m.l]){
      const s = st[id]; const won = id === m.w;
      s.played++; won ? s.wins++ : s.losses++; s.gained += won ? m.wPts : m.lPts;
      s.streak = won ? (s.streak > 0 ? s.streak+1 : 1) : (s.streak < 0 ? s.streak-1 : -1);
      s.best = Math.max(s.best, s.streak);
      if(won && s.form[s.form.length-1] === "l") s.rebound = true;
      s.form.push(won ? "w" : "l");
      s.opp[won ? m.l : m.w] = 1; s.sea[m.seance] = 1;
      const os = s.oppSea[m.seance] = s.oppSea[m.seance] || {}; os[won ? m.l : m.w] = 1; s.maxOppSea = Math.max(s.maxOppSea, Object.keys(os).length);
      if(won && m.wRank > lowLim) s.reveal = true;
      const myR = won ? m.wRank : m.lRank, opR = won ? m.lRank : m.wRank;
      if(myR - opR >= 5) s.dare = true;
      if(won && m.diff > 0) s.upset = true;
      if(!won && m.sw != null && m.sl != null && m.sw - m.sl <= closeGap) s.close = true;
    }
    for(const id in r){ const s = st[id]; if(!s) continue; s.bestRank = Math.min(s.bestRank, r[id]); const sr = startRank[m.seance][id]; if(sr !== undefined) s.maxSeaGain = Math.max(s.maxSeaGain, sr - r[id]); }
    for(const id in r){ const tl = timeline[id]; if(tl && tl[tl.length-1].rank !== r[id]) tl.push({i, rank:r[id]}); }
  });
  applyEv(null);
  if(!(S.seance in startRank)) startRank[S.seance] = rankMap(pts);
  for(const se in coachSea){ if(Number(se) >= S.seance) continue; let b = null, bv = 0; for(const id in coachSea[se]){ if(coachSea[se][id] > bv){ bv = coachSea[se][id]; b = id; } } if(b && st[b]) st[b].bestCoach = true; }
  { const OB = badObjBonus(), om = S.settings.objM ?? 4, oc = S.settings.objC ?? 2;
    if((om || oc) && OB.some(v => v)){ const cnt = {}; S.matches.forEach(m => { const c = cnt[m.seance] = cnt[m.seance] || {}; [m.w, m.l].forEach(id => { if(id){ c[id] = c[id] || {m:0, c:0}; c[id].m++; } }); [m.cw, m.cl].forEach(id => { if(id){ c[id] = c[id] || {m:0, c:0}; c[id].c++; } }); });
      const n = Math.max(1, activePlayers().length);
      for(const se in cnt){ const sr = startRank[se] || initRank; const vals = Object.values(sr);
        for(const id in cnt[se]){ const x = cnt[se][id]; if(pts[id] === undefined || x.m < om || x.c < oc) continue; const r = sr[id] ?? n; const g = vals.filter(v => v === r).length; const q = Math.min(3, Math.floor((r - 1 + (g - 1) / 2) * 4 / n)); const b = Number(OB[q]) || 0; pts[id] += b; st[id].objPts = (st[id].objPts || 0) + b; st[id].objN = (st[id].objN || 0) + 1; } } } }
  const rank = rankMap(pts);
  return { pts, rank, initRank, startRank, timeline, st };
}
function rawBadges(C, id){
  const s = C.st[id]; if(!s) return {};
  const n = activePlayers().length;
  const ok = {first:s.played>=1, explorer:s.maxOppSea>=4, tour:n > 2 && Object.keys(s.opp).length >= Math.ceil(0.75 * (n - 1)),
    dare:s.dare, close:s.close, win1:s.wins>=1, revelation:s.reveal, rebound:s.rebound, upset:s.upset, streak:s.best>=3, climber:s.maxSeaGain>=3,
    remontada:s.played>0 && (s.recov || 0) >= 5, podium:s.played>0 && (s.bestLate ?? 999) <= 3 && S.matches.length >= Number(S.settings.pts?.podiumMin ?? 20), bestcoach:!!s.bestCoach};
  const val = {regular:s.played, assidu:Object.keys(s.sea).length, coach:s.coach};
  for(const b of BADGES) if(b.tiers) b.tiers.forEach((t, i) => { ok[`${b.k}_${i+1}`] = (val[b.k] || 0) >= t; });
  return ok;
}
/* Un badge (ou un palier) gagné est conservé pour tout le cycle, sauf annulation du match qui l’a donné */
function keysOf(C, id){
  const ok = rawBadges(C, id), set = new Set();
  for(const k in (S.badges[id] || {})) if(BADGE_KEYS.has(k)) set.add(k);
  for(const k in ok) if(ok[k]) set.add(k);
  return set;
}
function badgeUnits(C, id){ return keysOf(C, id).size; }
function badgesOf(C, id){
  const ks = keysOf(C, id), s = C.st[id] || {};
  const val = {regular:s.played || 0, assidu:Object.keys(s.sea || {}).length, coach:s.coach || 0};
  return BADGES.map(b => {
    if(b.goal){ const need = Math.max(1, Math.ceil(0.75 * (activePlayers().length - 1))), v = Object.keys(s.opp || {}).length, g = ks.has(b.k); return {...b, got:g, level:g ? 1 : 0, val:v, next:g ? null : need, desc:b.d}; }
    if(!b.tiers) return {...b, got:ks.has(b.k), level:ks.has(b.k) ? 1 : 0, desc:b.d};
    let level = 0; b.tiers.forEach((t, i) => { if(ks.has(`${b.k}_${i+1}`)) level = i + 1; });
    const next = b.tiers[level];
    return {...b, got:level > 0, level, val:val[b.k], next, desc: next !== undefined ? b.d(next) + (level ? ` (palier ${TIER[level+1]})` : "") : "Niveau or atteint !"};
  });
}
function keyInfo(k){ const [base, lv] = k.split("_"); const b = BADGES.find(x => x.k === base) || {ico:"🏅", t:k}; return lv ? {ico:`${b.ico}${TICO[lv]}`, t:`${b.t} ${TIER[lv]}`} : {ico:b.ico, t:b.t}; }
function syncBadges(C, mid){
  let ch = false;
  for(const p of S.players){ const ok = rawBadges(C, p.id); for(const k in ok){ if(ok[k] && !(S.badges[p.id] && k in S.badges[p.id])){ (S.badges[p.id] = S.badges[p.id] || {})[k] = mid || null; ch = true; } } }
  return ch;
}
function dropBadgesOf(mid){ if(!mid) return; for(const id in S.badges) for(const k in S.badges[id]) if(S.badges[id][k] === mid) delete S.badges[id][k]; }
function badgeSnapshot(C){ const o = {}; for(const p of S.players) o[p.id] = keysOf(C, p.id); return o; }
function sortedPlayers(C){
  return activePlayers().sort((a,b) => (C.rank[a.id]-C.rank[b.id]) || fullName(a).localeCompare(fullName(b),"fr"));
}
function matchesOf(scope){ return scope === "seance" ? S.matches.filter(m => m.seance === S.seance) : S.matches; }

