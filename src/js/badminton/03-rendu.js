/* ==================== Médailles ==================== */
function medals(C, scope){
  const ms = matchesOf(scope);
  const base = scope === "seance" ? C.startRank[S.seance] : C.initRank;
  const out = [];
  const act = activePlayers();
  // Plus belle progression
  let bp = null, bv = 0;
  for(const p of act){ const v = (base[p.id] ?? C.rank[p.id]) - C.rank[p.id]; if(v > bv){ bv = v; bp = p; } }
  out.push({ico:"🚀", t:"Plus belle progression", p:bp, why: bp ? `Gagne ${bv} place${bv>1?"s":""} : de ${ord(base[bp.id])} à ${ord(C.rank[bp.id])}` : "Personne n’a encore gagné de place"});
  // Exploit
  let ex = null;
  for(const m of ms){ if(m.diff > 0 && (!ex || m.diff > ex.diff)) ex = m; }
  out.push({ico:"⚡", t:"Exploit du jour", p: ex ? P(ex.w) : null, why: ex ? `${ord(ex.wRank)}, a battu ${shortName(P(ex.l))} (${ord(ex.lRank)}) : ${ex.diff} places d’écart` : "Battre un mieux classé pour décrocher cette médaille"});
  // Points gagnés, matchs, séries
  const agg = {};
  for(const m of ms){
    for(const id of [m.w, m.l]){ agg[id] = agg[id] || {pts:0, n:0, w:0, l:0, cur:0, best:0}; }
    const a = agg[m.w], b = agg[m.l];
    a.pts += m.wPts; a.n++; a.w++; a.cur++; a.best = Math.max(a.best, a.cur);
    b.pts += m.lPts; b.n++; b.l++; b.cur = 0;
  }
  const best = (f) => { let id = null, v = 0; for(const k in agg){ if(!P(k)) continue; const x = f(agg[k]); if(x > v){ v = x; id = k; } } return [id ? P(id) : null, v]; };
  let [pp, pv] = best(a => a.pts);
  out.push({ico:"💎", t:"Plus de points gagnés", p:pp, why: pp ? `${sign(pv)} points` : "Aucun point gagné pour l’instant"});
  let [sp, sv] = best(a => a.best);
  out.push({ico:"🔥", t:"Meilleure série", p: sv >= 2 ? sp : null, why: sv >= 2 ? `${sv} victoires d’affilée` : "Enchaîner deux victoires pour l’obtenir"});
  let [ap, av] = best(a => a.n);
  out.push({ico:"🏸", t:"Le plus actif", p:ap, why: ap ? `${av} match${av>1?"s":""} joué${av>1?"s":""}` : "Aucun match joué"});
  const inv = Object.keys(agg).filter(k => P(k) && agg[k].w >= 3 && agg[k].l === 0).map(P);
  out.push({ico:"🛡️", t:"Invaincu", p: inv[0] || null, list: inv, why: inv.length ? (inv.length > 1 ? inv.map(shortName).join(", ") : "3 victoires ou plus, aucune défaite") : "3 victoires sans défaite"});
  // ----- Médailles accessibles à tout le classement -----
  const msSet = new Set(ms.map(m => m.id)), extra = [];
  const worse = (a, b) => (C.rank[a] ?? 0) > (C.rank[b] ?? 0); // départage en faveur du moins bien classé
  const gapOf = m => { if(m.sw != null && m.sl != null) return m.sw - m.sl; const mm = String(m.score || "").match(/(\d+)\D+(\d+)/); return mm ? Math.abs(mm[1] - mm[2]) : null; };
  // Première victoire : la plus récente sur la période
  const winners = new Set(); let fv = null;
  for(const m of S.matches){ const first = !winners.has(m.w); winners.add(m.w); if(first && msSet.has(m.id) && P(m.w)) fv = m; }
  extra.push({ico:"🌱", t:"Première victoire", p: fv ? P(fv.w) : null, why: fv ? `Sa toute première victoire du tournoi, contre ${shortName(P(fv.l))}` : "Le prochain élève qui gagne pour la première fois la décroche"});
  // Révélation : meilleure progression parmi la moitié basse du classement de départ
  const half = activePlayers().length / 2; let rv = null, rvg = 0;
  for(const p of act){ const b0 = base[p.id] ?? C.rank[p.id], g = b0 - C.rank[p.id]; if(b0 > half && (g > rvg || (g === rvg && g > 0 && rv && worse(p.id, rv.id)))){ rvg = g; rv = p; } }
  extra.push({ico:"🌟", t:"Révélation", p: rv, why: rv ? `Partie de la moitié basse, gagne ${rvg} place${rvg>1?"s":""} (${ord(base[rv.id])} → ${ord(C.rank[rv.id])})` : "Pour un joueur de la moitié basse qui remonte"});
  // Accrocheur : défaite la plus serrée
  let ac = null;
  for(const m of ms){ const g = gapOf(m); if(g == null || !P(m.l)) continue; if(!ac || g < ac.g || (g === ac.g && worse(m.l, ac.m.l))) ac = {m, g}; }
  extra.push({ico:"😤", t:"Accrocheur", p: ac ? P(ac.m.l) : null, why: ac ? `Défaite la plus serrée : ${ac.m.score} contre ${shortName(P(ac.m.w))}` : "Perdre de très peu (score à saisir)"});
  // Audacieux : a affronté un joueur beaucoup mieux classé, même en perdant
  let au = null;
  for(const m of ms){ const g = m.lRank - m.wRank; if(g > 0 && P(m.l) && (!au || g > au.g)) au = {id:m.l, g, op:m.wRank}; }
  extra.push({ico:"🦁", t:"Audacieux", p: au ? P(au.id) : null, why: au ? `A défié le ${ord(au.op)} avec ${au.g} places de retard` : "Oser affronter un joueur bien mieux classé"});
  // Rebond : dernier joueur à gagner juste après une défaite
  const lastRes = {}; let rb = null;
  for(const m of S.matches){ if(msSet.has(m.id) && lastRes[m.w] === "l" && P(m.w)) rb = m; lastRes[m.w] = "w"; lastRes[m.l] = "l"; }
  extra.push({ico:"🔄", t:"Rebond", p: rb ? P(rb.w) : null, why: rb ? `Se relève et bat ${shortName(P(rb.l))} juste après une défaite` : "Gagner juste après une défaite"});
  // Explorateur : le plus d’adversaires différents (départage : le moins bien classé)
  const opps = {};
  for(const m of ms){ (opps[m.w] = opps[m.w] || new Set()).add(m.l); (opps[m.l] = opps[m.l] || new Set()).add(m.w); }
  let ep = null, ev = 1;
  for(const k in opps){ if(!P(k)) continue; const v = opps[k].size; if(v > ev || (v === ev && v > 1 && ep && worse(k, ep))){ ev = v; ep = k; } }
  extra.push({ico:"🧭", t:"Explorateur", p: ep ? P(ep) : null, why: ep ? `${ev} adversaires différents affrontés` : "Affronter au moins 2 adversaires différents"});
  // Meilleur coach de la période
  const ca = {};
  for(const m of ms){ for(const [cid, cp] of [[m.cw, m.cwPts], [m.cl, m.clPts]]){ if(!cid || !P(cid)) continue; ca[cid] = ca[cid] || {pts:0, n:0}; ca[cid].pts += cp || 0; ca[cid].n++; } }
  let bc = null;
  for(const k in ca){ if(!bc || ca[k].pts > ca[bc].pts || (ca[k].pts === ca[bc].pts && (ca[k].n > ca[bc].n || (ca[k].n === ca[bc].n && worse(k, bc))))) bc = k; }
  extra.push({ico:"🎓", t:"Meilleur coach", p: bc ? P(bc) : null, why: bc ? `${ca[bc].n} coaching${ca[bc].n>1?"s":""}, ${sign(ca[bc].pts)} points` : "Coacher un camarade pendant son match"});
  out.splice(2, 0, ...extra);
  // Couronne : points gagnés + places gagnées sur la période (départage : victoires)
  let kp = null, ks = -Infinity, kw = -1;
  for(const k in agg){ const p = P(k); if(!p || p.active === false) continue; const g = (base[k] ?? C.rank[k]) - C.rank[k]; const sc = agg[k].pts + g; if(sc > ks || (sc === ks && agg[k].w > kw)){ ks = sc; kp = p; kw = agg[k].w; } }
  if(kp && ks <= 0) kp = null;
  const kg = kp ? (base[kp.id] ?? C.rank[kp.id]) - C.rank[kp.id] : 0;
  out.unshift({ico:"👑", t: scope === "seance" ? "Meilleur joueur du jour" : "Meilleur joueur du cycle", p:kp, crown:true,
    why: kp ? `${sign(agg[kp.id].pts)} points, ${kg > 0 ? kg + " place" + (kg>1?"s":"") + " gagnée" + (kg>1?"s":"") : "place conservée"}, ${agg[kp.id].w} victoire${agg[kp.id].w>1?"s":""}` : "Gagner des points et des places pour porter la couronne"});
  return out;
}

/* ==================== Rendu : classement ==================== */
function badObjBonus(){ const b = S.settings.objBonus; return Array.isArray(b) && b.length === 4 ? b : [10,20,30,50]; }
function badObjOk(id){ const om = S.settings.objM ?? 4, oc = S.settings.objC ?? 2; if(!om && !oc) return false; let m = 0, c = 0; S.matches.forEach(x => { if(x.seance !== S.seance) return; if(x.w === id || x.l === id) m++; if(x.cw === id || x.cl === id) c++; }); return m >= om && c >= oc; }
function renderBoard(animate){
  const C = compute();
  const board = $("#board");
  const first = {};
  if(animate) $$(".prow", board).forEach(r => first[r.dataset.id] = r.getBoundingClientRect().top + scrollY);
  const q = ($("#boardSearch").value || "").trim().toLowerCase();
  const list = sortedPlayers(C).filter(p => (!sexF || p.sexe === sexF) && (!q || fullName(p).toLowerCase().includes(q)));
  const base = C.startRank[S.seance];
  const medMap = {}; let king = null;
  medals(C, "seance").forEach(m => {
    if(m.crown){ king = m.p ? m.p.id : null; return; }
    const ws = m.list && m.list.length ? m.list : (m.p ? [m.p] : []);
    ws.forEach(p => (medMap[p.id] = medMap[p.id] || []).push(m));
  });
  $("#boardLead").textContent = activePlayers().length ? `${activePlayers().length} joueurs, ${S.matches.length} matchs joués, ${matchesOf("seance").length} aujourd’hui` : "";
  if(!activePlayers().length){
    board.innerHTML = `<li class="panel empty"><h3>Aucun élève pour l’instant</h3><p>L’enseignant importe la liste de la classe depuis son espace (bouton « 🔒 Enseignant » en haut à droite).</p><div class="row-actions" style="justify-content:center"><button class="btn" data-act="openProf">Ouvrir l’espace enseignant</button><button class="btn alt" data-act="demo">Essayer avec une classe fictive</button></div></li>`;
  } else {
    board.innerHTML = list.map(p => {
      const r = C.rank[p.id], d = (base[p.id] ?? r) - r, s = C.st[p.id];
      const form = s.form.slice(-5); while(form.length < 5) form.unshift("");
      let cls = "prow" + (r <= 3 ? " p"+r : "") + (p.id === king ? " king" : "") + (badObjOk(p.id) ? " objok" : "");
      if(flash){ if(p.id === flash.w) cls += " fw"; else if(p.id === flash.l) cls += " fl"; else if(flash.prev[p.id] !== undefined && flash.prev[p.id] !== r) cls += " fm"; }
      const moved = flash && flash.prev[p.id] !== undefined ? flash.prev[p.id] - r : 0;
      return `<li class="${cls}" data-id="${p.id}" tabindex="0" aria-label="${esc(fullName(p))}, ${ord(r)}, ${C.pts[p.id]} points">
        <span class="rk">${r}</span>
        <span class="pname"><div class="n"><span class="nm">${p.id === king ? `<span class="crown" title="Meilleur joueur du jour" role="img" aria-label="Meilleur joueur du jour">👑</span>` : ""}${esc((p.nom||"").toUpperCase())} <span>${esc(p.prenom||"")}</span></span>${(medMap[p.id]||[]).length ? `<span class="meds">${medMap[p.id].map(m => `<span title="${esc(m.t)}" role="img" aria-label="${esc(m.t)}">${m.ico}</span>`).join("")}</span>` : ""}</div>
          <div class="meta"><span class="pmw"><button class="ipb plus" data-pmp="${p.id}" title="Ajouter des points (code enseignant)" aria-label="Ajouter des points à ${esc(fullName(p))}">＋</button><button class="ipb minus" data-pmm="${p.id}" title="Retirer des points (code enseignant)" aria-label="Retirer des points à ${esc(fullName(p))}">−</button>${(() => { const v = (S.events || []).filter(e => e.pid === p.id && (e.kind === "role" || e.kind === "pen" || e.kind === "bonus")).reduce((a, e) => a + (Number(e.pts) || 0), 0); return v ? `<i class="ipv ${v > 0 ? "pos" : "neg"}">${v > 0 ? "+" : ""}${v}</i>` : ""; })()}</span>${p.guest ? `<span class="sx" title="Élève invité pour cette séance">Invité</span>` : ""}${p.sexe ? `<span class="sx">${p.sexe}</span>` : ""}<span>${s.wins} V – ${s.losses} D</span>${(() => { const nb = badgeUnits(C, p.id); return nb ? `<span title="Badges débloqués">🏅 ${nb}</span>` : ""; })()}${s.streak >= 3 ? `<span>🔥 ${s.streak}</span>` : ""}</div></span>
        <span class="delta ${d>0?"up":d<0?"down":"eq"}" title="Depuis le début de la séance">${d>0?"▲ "+d:d<0?"▼ "+(-d):"="}</span>
        <span class="pts" title="points">${C.pts[p.id]}<small>points</small></span>
        <span class="racts"><button class="addm" data-add="${p.id}" aria-label="Ajouter un match pour ${esc(fullName(p))}" title="Ajouter un match">＋ <span class="al">Ajouter un match</span><span class="as">Match</span></button><button class="exom" data-bexo="${p.id}" title="Exercices de progression">🎯 Exo</button></span>
        ${moved > 0 && flash && (p.id === flash.w) ? `<span class="badge-new">+${moved} place${moved>1?"s":""}</span>` : ""}
      </li>`;
    }).join("") || `<li class="panel empty">Aucun joueur ne correspond.</li>`;
  }
  if(animate){
    const DELAY = 900, DUR = 2400, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$(".prow", board).forEach(r => {
      const f = first[r.dataset.id]; if(f === undefined) return;
      const dy = f - (r.getBoundingClientRect().top + scrollY); if(!dy) return;
      r.animate([{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}], {duration: reduce ? 1 : DUR, delay: reduce ? 0 : DELAY, easing:"cubic-bezier(.65,0,.35,1)", fill:"backwards"});
    });
    const wr = flash && board.querySelector(`[data-id="${flash.w}"]`);
    if(wr && !reduce && first[flash.w] !== undefined){
      // la caméra suit le vainqueur pendant sa remontée
      const oldY = first[flash.w], newY = wr.getBoundingClientRect().top + scrollY, vh = innerHeight;
      const maxS = Math.max(0, document.documentElement.scrollHeight - vh);
      const tgt = y => Math.max(0, Math.min(maxS, y - vh * 0.45));
      const fits = y => y + 80 < vh;
      const s0 = fits(oldY) && fits(newY) ? 0 : tgt(oldY), s1 = fits(oldY) && fits(newY) ? 0 : tgt(newY);
      window.scrollTo(0, s0);
      if(s1 !== s0){
        const t0 = performance.now() + DELAY, ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
        const step = now => { const t = Math.min(1, Math.max(0, (now - t0) / DUR)); window.scrollTo(0, s0 + (s1 - s0) * ease(t)); if(t < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    }
  }
  renderSide(C);
}
function renderSide(C){
  const base = C.startRank[S.seance];
  const deltas = activePlayers().map(p => ({p, d:(base[p.id] ?? C.rank[p.id]) - C.rank[p.id]}));
  const ups = deltas.filter(x => x.d > 0).sort((a,b) => b.d-a.d).slice(0,5);
  const downs = deltas.filter(x => x.d < 0).sort((a,b) => a.d-b.d).slice(0,5);
  $("#sideUp").innerHTML = ups.map(x => `<li><span>${esc(fullName(x.p))}</span><span class="v up-t">▲ ${x.d}</span></li>`).join("") || `<li><span style="color:var(--muted)">Pas encore de montée</span></li>`;
  $("#sideDown").innerHTML = downs.map(x => `<li><span>${esc(fullName(x.p))}</span><span class="v down-t">▼ ${-x.d}</span></li>`).join("") || `<li><span style="color:var(--muted)">Personne ne recule</span></li>`;
  $("#sideMedals").innerHTML = medals(C, "seance").filter(m => m.p).map(m => `<li><span>${m.ico} ${esc(m.t)}</span><span><b>${esc(shortName(m.p))}</b></span></li>`).join("") || `<li><span style="color:var(--muted)">Les médailles arrivent avec les premiers matchs</span></li>`;
}
function showTicker(m, nb){
  const w = P(m.w), l = P(m.l), C = compute();
  const gain = flash ? (flash.prev[m.w] - C.rank[m.w]) : 0;
  const loss = flash ? (C.rank[m.l] - flash.prev[m.l]) : 0;
  const t = $("#ticker");
  t.innerHTML = `<span class="ball">${m.diff > 0 ? "⚡" : "🏸"}</span><div><div class="big">${esc(shortName(w))} bat ${esc(shortName(l))} ${m.score ? "("+esc(m.score)+")" : ""}</div>
    <div class="tsub late">${esc(shortName(w))} ${sign(m.wPts)} pts${gain>0 ? `, monte de ${gain} place${gain>1?"s":""} (${ord(C.rank[m.w])})` : ` (${ord(C.rank[m.w])})`} · ${esc(shortName(l))} ${sign(m.lPts)} pts${loss>0 ? `, recule de ${loss} place${loss>1?"s":""}` : ""}</div>${m.cw || m.cl ? `<div class="tsub late">🎓 Coaching : ${[m.cw ? esc(shortName(P(m.cw))) + " " + sign(m.cwPts || 0) : "", m.cl ? esc(shortName(P(m.cl))) + " " + sign(m.clPts || 0) : ""].filter(Boolean).join(" · ")}</div>` : ""}${nb && nb.length ? `<div class="tsub late">🏅 Nouveau badge : ${nb.map(x => `${x.b.ico} ${esc(x.b.t)} (${esc(shortName(x.p))})`).join(", ")}</div>` : ""}</div>`;
  t.classList.remove("on"); void t.offsetWidth; t.classList.add("on");
  clearTimeout(showTicker._t);
  showTicker._t = setTimeout(() => { lastUndo = null; }, 1000);
}

/* ==================== Rendu : défi ==================== */
function fillSelects(){
  const C = compute();
  const opts = sortedPlayers(C).map(p => `<option value="${p.id}">${C.rank[p.id]}. ${esc(fullName(p))} (${C.pts[p.id]} pts)</option>`).join("");
  const f = $("#selFiche"), fv = f.value;
  f.innerHTML = `<option value="">Choisir mon nom…</option>` + sortedPlayers(C).slice().sort((a,b) => fullName(a).localeCompare(fullName(b),"fr")).map(p => `<option value="${p.id}">${esc(fullName(p))}</option>`).join("");
  if(fv && P(fv)) f.value = fv;
}
function projection(w, l, sw, sl, cw, cl){
  const C = compute();
  const rw = C.rank[w], rl = C.rank[l], diff = rw - rl;
  const k = calcPoints(rw, rl, activePlayers().length, sw ?? null, sl ?? null, playedInSeance(w), playedInSeance(l), isPlacement(totalPlayed(w), totalPlayed(l)));
  const b = {win:k.win, lose:k.lose};
  const cwPts = cw ? calcCoach(true, coachedInSeance(cw)) : 0, clPts = cl ? calcCoach(false, coachedInSeance(cl)) : 0;
  const pts = {...C.pts}; pts[w] += b.win; pts[l] += b.lose;
  if(cw && pts[cw] !== undefined) pts[cw] += cwPts; if(cl && pts[cl] !== undefined) pts[cl] += clPts;
  const r2 = rankMap(pts);
  return {C, rw, rl, diff, b, k, cwPts, clPts, nrw:r2[w], nrl:r2[l]};
}
function matchProblem(w, l, sw, sl, cw, cl, except){
  if(!w || !l) return "";
  { const dd = [w, l].find(x => x && adGet(CLS.current, x) === "D"); if(dd){ const pp = S.players.find(q => q.id === dd); return `🩹 ${pp ? fullName(pp) : "Cet élève"} est dispensé (D) aujourd’hui : je ne peux pas rentrer son match de badminton (il peut être coach).`; } }
  { const ab = [w, l, cw, cl].find(x => x && adGet(CLS.current, x) === "A"); if(ab){ const pp = S.players.find(q => q.id === ab); return `⛔ ${pp ? fullName(pp) : "Cet élève"} est coché absent (A) aujourd’hui : on ne peut rien lui noter.`; } }
  if(w === l) return "Le vainqueur et le perdant doivent être deux joueurs différents.";
  if(sw !== null && sl !== null && sw <= sl) return "Le score du vainqueur doit être supérieur à celui du perdant.";
  if(noRepeat() && facedToday(w, except).has(l)) return "Interdit : ces deux joueurs se sont déjà affrontés pendant cette séance.";
  if(cw && (cw === w || cw === l)) return "Un joueur ne peut pas être son propre coach ni celui de son adversaire.";
  if(cl && (cl === w || cl === l)) return "Un joueur ne peut pas être son propre coach ni celui de son adversaire.";
  if(cw && cl && cw === cl) return "Le même élève ne peut pas coacher les deux joueurs.";
  return "";
}
function coachLine(x, cw, cl){
  const parts = [];
  if(cw) parts.push(`${esc(shortName(P(cw)))} ${sign(x.cwPts)}`);
  if(cl) parts.push(`${esc(shortName(P(cl)))} ${sign(x.clPts)}`);
  return parts.length ? `<div class="detail">🎓 Coaching : ${parts.join(" · ")}</div>` : "";
}


function validateMatch(){
  const w = $("#selW").value, l = $("#selL").value;
  if(!w || !l || w === l) return;
  const sw = numVal("#scoreW"), sl = numVal("#scoreL"), cw = $("#coachW").value, cl = $("#coachL").value;
  const pb = matchProblem(w, l, sw, sl, cw, cl); if(pb){ toast(pb); return; }
  $("#selW").value = ""; $("#selL").value = ""; $("#scoreW").value = ""; $("#scoreL").value = ""; $("#coachW").value = ""; $("#coachL").value = "";
  recordMatch(w, l, sw, sl, cw, cl);
}
function recordMatch(w, l, sw, sl, cw, cl){
  if(matchProblem(w, l, sw ?? null, sl ?? null, cw, cl)){ toast(matchProblem(w, l, sw ?? null, sl ?? null, cw, cl)); return; }
  const x = projection(w, l, sw, sl, cw, cl);
  const before = badgeSnapshot(x.C);
  const hasScore = sw != null && sl != null;
  const m = {id:uid(), ts:Date.now(), seance:S.seance, w, l, wRank:x.rw, lRank:x.rl, diff:x.diff, wPts:x.b.win, lPts:x.b.lose, sw: hasScore ? sw : null, sl: hasScore ? sl : null, score: hasScore ? `${sw}-${sl}` : "", wDet:x.k.wd, lDet:x.k.ld, cw:cw || null, cl:cl || null, cwPts:cw ? x.cwPts : 0, clPts:cl ? x.clPts : 0};
  flash = {w, l, prev:{...x.C.rank}};
  S.matches.push(m); lastUndo = m.id;
  // deux matchs de suite avec le même score gagnant : il devient le score par défaut
  { const sc = S.matches.filter(x => x.sw != null); if(sc.length >= 2 && sc[sc.length-1].sw === sc[sc.length-2].sw && sc[sc.length-1].sw > 0) S.settings.winPts = sc[sc.length-1].sw; }
  syncBadges(compute(), m.id); save();
  if(S.matches.length % 10 === 0) snapshot(`Après ${S.matches.length} matchs`);
  const after = badgeSnapshot(compute()), nb = [];
  for(const id of [w, l, cw, cl].filter(Boolean)) for(const k of after[id]) if(!before[id] || !before[id].has(k)) nb.push({p:P(id), b:keyInfo(k)});
  window.scrollTo({top:0});
  goView("classement", true);
  showTicker(m, nb); EPS_SND("win"); if(nb.length) setTimeout(() => EPS_SND("badge"), 750);
  if(m.diff >= 5 || (x.nrw === 1 && x.rw !== 1)) confetti();
  clearTimeout(validateMatch._t); validateMatch._t = setTimeout(() => { flash = null; }, 4000);
}

/* ==================== Rendu : fiche ==================== */
function renderFiche(){
  quickWin = "";
  const id = $("#selFiche").value, box = $("#fiche");
  if(!id || !P(id)){ box.innerHTML = activePlayers().length ? `<div class="panel empty">Choisis ton nom pour voir ta fiche.</div>` : `<div class="panel empty">Aucun élève inscrit.</div>`; return; }
  const C = compute(), p = P(id), s = C.st[id], r = C.rank[id];
  const base = C.startRank[S.seance][id] ?? r, dj = base - r, dc = (C.initRank[id] ?? r) - r;
  const last3 = S.matches.filter(m => m.w===id || m.l===id).slice(-3);
  const mom = last3.reduce((a,m) => a + (m.w===id ? m.wPts : m.lPts), 0);
  const trend = !last3.length ? `<span class="trend eq">Pas encore de match</span>` : mom > 0 ? `<span class="trend up">↗ En pleine ascension</span>` : mom < 0 ? `<span class="trend down">↘ En baisse, à toi de rebondir</span>` : `<span class="trend eq">→ Stable</span>`;
  const n = activePlayers().length;
  const hist = S.matches.filter(m => m.w===id || m.l===id).slice().reverse();
  box.innerHTML = `<div class="fx"><div class="fx-l">
    <div class="panel" style="margin-bottom:14px">
      <div class="fiche-top">
        <div class="bigrank">${ord(r)}<small>sur ${n}</small></div>
        <div style="flex:1;min-width:220px">
          <h3 style="font-size:28px;margin:0">${esc(fullName(p))}</h3>
          <div style="margin:6px 0 10px">${trend}</div>
          <div class="kpis">
            <div class="kpi"><b>${C.pts[id]}</b><span>points</span></div>
            <div class="kpi"><b class="${dj>0?"up-t":dj<0?"down-t":""}">${dj>0?"▲ "+dj:dj<0?"▼ "+(-dj):"="}</b><span>aujourd’hui</span></div>
            <div class="kpi"><b class="${dc>0?"up-t":dc<0?"down-t":""}">${dc>0?"▲ "+dc:dc<0?"▼ "+(-dc):"="}</b><span>depuis le début</span></div>
            <div class="kpi"><b>${s.wins} – ${s.losses}</b><span>victoires – défaites</span></div>
            <div class="kpi"><b>${s.best}</b><span>meilleure série</span></div>
            <div class="kpi"><b>${s.coach}</b><span>coaching${s.coach>1?"s":""}</span></div>
          </div>
        </div>
      </div>
      <div class="row-actions" style="margin-top:14px"><button class="btn big" data-act="addmatch">➕ Ajouter un MATCH</button></div>
      ${palmaresHtml(C, id)}
    </div>
    ${(() => { const bl = badgesOf(C, id); return `<div class="panel fx-bdg" style="margin-bottom:14px"><h3>Mes badges (${badgeUnits(C, id)}/${BADGE_UNITS})</h3><div class="badges">${bl.map(b => {
      const top = b.tiers ? b.tiers[b.tiers.length - 1] : 1, pct = (b.tiers || b.goal) ? Math.min(100, Math.round(100 * (b.val || 0) / (b.next ?? top))) : 0;
      return `<div class="bdg ${b.got ? "got" : "off"} ${b.tiers && b.level === b.tiers.length ? "gold" : ""}"><div class="bi">${b.ico}${b.tiers && b.level ? `<small>${TICO[b.level]}</small>` : ""}</div><b>${esc(b.t)}${b.tiers && b.level ? " " + TIER[b.level] : ""}</b><span>${esc(b.desc)}</span>${b.tiers || b.goal ? `<div class="prog"><i style="width:${b.next == null ? 100 : pct}%"></i></div><span>${b.next == null ? "Complet" : `${b.val || 0} / ${b.next} ${b.unit}`}</span>` : ""}</div>`; }).join("")}</div></div>`; })()}
    </div><div class="fx-r grid2">
      <div class="panel"><h3>Mes matchs</h3>
        <div class="tw">${hist.length ? `<table class="t"><thead><tr><th>Séance</th><th>Adversaire</th><th>Résultat</th><th>Points</th></tr></thead><tbody>${hist.map(m => { const won = m.w===id, o = P(won?m.l:m.w); return `<tr><td>${m.seance}</td><td>${esc(fullName(o))} <span style="color:var(--muted)">(${ord(won?m.lRank:m.wRank)})</span></td><td class="${won?"res-w":"res-l"}">${won?"Victoire":"Défaite"} ${m.score?esc(m.score):""}</td><td>${sign(won?m.wPts:m.lPts)}</td></tr>`; }).join("")}</tbody></table>` : `<p class="lead">Aucun match pour l’instant.</p>`}</div>
      </div>
      <div class="panel"><h3>🎯 Ce qui te manque</h3><p class="lead" style="font-size:14px">Chaque badge gagné rapporte <b>+${Number(S.settings.pts?.badgePts ?? 5)} points</b> au classement. Les plus proches :</p>
        <ul class="mini-list miss">${missHtml(C, id)}</ul>
      </div>
    </div></div></div>`;
  quickPreview();
}

/* ==================== Palmarès des médailles ==================== */
let palCache = {key:"", data:null};
function palmares(){
  const key = CLS.current + "|" + S.seance + "|" + S.matches.map(m => [m.id, m.w, m.l, m.wPts, m.lPts, m.cw || "", m.cl || "", m.seance].join(",")).join(";") + JSON.stringify(S.settings.pts);
  if(palCache.key === key) return palCache.data;
  const allM = S.matches, curSe = S.seance, out = {};
  try {
    for(let n = 1; n < curSe; n++){
      if(!allM.some(m => m.seance === n)) continue;
      S.matches = allM.filter(m => m.seance <= n); S.seance = n;
      const C = compute();
      for(const md of medals(C, "seance")){
        const ws = md.list && md.list.length ? md.list : (md.p ? [md.p] : []);
        for(const p of ws){ const o = out[p.id] = out[p.id] || {}; (o[md.t] = o[md.t] || {ico:md.ico, n:0, se:[]}).n++; o[md.t].se.push(n); }
      }
    }
  } finally { S.matches = allM; S.seance = curSe; }
  palCache = {key, data:out}; return out;
}
function palmaresHtml(C, id){
  const past = palmares()[id] || {}, now = medals(C, "seance").filter(m => (m.p && m.p.id === id) || (m.list || []).some(x => x.id === id));
  const items = Object.entries(past).sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], "fr"));
  const total = items.reduce((t, [, v]) => t + v.n, 0);
  return `<div class="palm"><h4>🏅 Palmarès des médailles${total ? ` <small>(${total} médaille${total > 1 ? "s" : ""} gagnée${total > 1 ? "s" : ""} lors des séances terminées)</small>` : ""}</h4>
    ${now.length ? `<div class="chips"><span class="palm-l">En ce moment :</span>${now.map(m => `<span class="chip now">${m.ico} ${esc(m.t)}</span>`).join("")}</div>` : ""}
    ${items.length ? `<div class="chips" style="margin-top:6px">${items.map(([t, v]) => `<span class="chip" title="Séance${v.se.length > 1 ? "s" : ""} ${v.se.join(", ")}">${v.ico} ${esc(t)}${v.n > 1 ? ` <b>× ${v.n}</b>` : ""}</span>`).join("")}</div>`
      : `<p class="lead" style="font-size:14px;margin:4px 0 0">${now.length ? "Les médailles du jour s’ajoutent au palmarès à la fin de la séance." : "Pas encore de médaille : à chaque séance, de nouvelles médailles sont à prendre !"}</p>`}
  </div>`;
}

/* ==================== Saisie rapide depuis la fiche ==================== */
function quickState(){
  const num = s => { const el = $(s); return !el || el.value === "" ? null : Number(el.value); };
  return {me:duelMe(), o:$("#qOpp").value || "", a:num("#qMe"), b:num("#qOp"), cm:$("#qCm").value || "", co:$("#qCo").value || ""};
}
function coachOptions(excl){ return `<option value="">Aucun coach</option>` + activePlayers().filter(q => !excl.includes(q.id)).sort((a,b) => fullName(a).localeCompare(fullName(b),"fr")).map(q => `<option value="${q.id}">${esc(fullName(q))}</option>`).join(""); }
function duelMe(){ return duelMode === "tab" ? $("#qMeSel").value : $("#selFiche").value; }
function fillOpp(me, keep){
  const C = compute(), faced = noRepeat() && me ? facedToday(me) : new Set(), v = keep ? $("#qOpp").value : "";
  $("#qOpp").innerHTML = `<option value="">Choisir l’adversaire…</option>` + sortedPlayers(C).filter(q => q.id !== me).map(q => `<option value="${q.id}" ${faced.has(q.id) ? "disabled" : ""}>${C.rank[q.id]}. ${esc(fullName(q))} (${C.pts[q.id]} pts)${faced.has(q.id) ? " – déjà affronté cette séance" : ""}</option>`).join("");
  $("#qOpp").value = v && v !== me && !faced.has(v) ? v : "";
}
const norm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const COMBOS = {
  opp:{inp:"#qOppSearch", sel:"#qOpp", list:"#qOppList", btn:"#qOppAll", up:false},
  cm:{inp:"#qCmSearch", sel:"#qCm", list:"#qCmList", btn:"#qCmAll", up:true},
  co:{inp:"#qCoSearch", sel:"#qCo", list:"#qCoList", btn:"#qCoAll", up:true}
};
let comboOpen = "", comboAct = 0, comboKeyNav = false;
function comboFiltering(k){ const c = COMBOS[k], q = $(c.inp).value.trim(), id = $(c.sel).value; return q !== "" && !(id && P(id) && q === fullName(P(id))); }
function comboItems(k){
  const c = COMBOS[k], me = duelMe(), C = compute();
  let base;
  if(k === "opp"){ const faced = noRepeat() && me ? facedToday(me) : new Set(); base = activePlayers().filter(p => p.id !== me).map(p => ({p, info: faced.has(p.id) ? "déjà affronté" : ord(C.rank[p.id]), dis: faced.has(p.id)})); }
  else { const o = $("#qOpp").value, other = $(k === "cm" ? "#qCo" : "#qCm").value; base = activePlayers().filter(p => p.id !== me && p.id !== o && p.id !== other).map(p => ({p, info:"", dis:false})); }
  if(comboFiltering(k)){
    const toks = norm($(c.inp).value).split(/[\s\-']+/).filter(Boolean);
    base = base.filter(r => { const words = norm((r.p.prenom || "") + " " + (r.p.nom || "")).split(/[\s\-']+/); return toks.every(t => words.some(w => w.startsWith(t))); });
  }
  const key = p => norm((p.nom || "") + " " + (p.prenom || ""));
  return base.sort((a, b) => (a.dis - b.dis) || key(a.p).localeCompare(key(b.p), "fr"));
}
function renderCombos(){
  for(const k in COMBOS){
    const c = COMBOS[k], list = $(c.list); $(c.btn).classList.toggle("on", comboOpen === k);
    if(comboOpen !== k){ list.innerHTML = ""; continue; }
    const items = comboItems(k), en = items.filter(r => !r.dis), selId = $(c.sel).value, q = $(c.inp).value.trim();
    comboAct = Math.max(0, Math.min(comboAct, en.length - 1));
    const head = `<div class="opp-h">${comboFiltering(k) ? `${items.length} élève${items.length > 1 ? "s" : ""} pour « ${esc(q)} »` : `Tous les élèves (${items.length}) · tape une lettre pour filtrer`}</div>`;
    const none = k !== "opp" ? `<button type="button" role="option" data-pick="" class="none ${!selId ? "sel" : ""}"><span>Aucun coach</span></button>` : "";
    list.innerHTML = head + none + (items.length ? items.map(r => `<button type="button" role="option" data-pick="${r.p.id}" ${r.dis ? "disabled" : ""} class="${!r.dis && en[comboAct] && en[comboAct].p.id === r.p.id ? "act" : ""} ${r.p.id === selId ? "sel" : ""}"><span><b>${esc((r.p.nom || "").toUpperCase())}</b> ${esc(r.p.prenom || "")}</span><span>${r.info}</span></button>`).join("") : `<div class="opp-none">Aucun élève ne correspond</div>`);
    const bd = $("#dlgMatchBody").getBoundingClientRect(), ir = $(c.inp).getBoundingClientRect();
    if(bd.height){ const avail = c.up ? ir.top - bd.top - 8 : bd.bottom - ir.bottom - 8; list.style.maxHeight = Math.max(170, Math.round(avail)) + "px"; }
    const target = comboKeyNav ? list.querySelector(".act") : list.querySelector(".sel");
    if(target) target.scrollIntoView({block:"nearest"});
  }
}
function pickCombo(k, id, kb){
  const c = COMBOS[k]; $(c.sel).value = id || ""; $(c.inp).value = id ? fullName(P(id)) : ""; comboOpen = ""; renderCombos();
  if(k === "opp"){ quickWin = ""; fillCoach(); quickPreview(); if(kb){ $("#qOp").focus(); $("#qOp").select(); } }
  else quickPreview();
}
function setWinSelect(v){
  const sel = $("#qWinPts");
  if(![...sel.options].some(o => Number(o.value) === v)){ const o = document.createElement("option"); o.textContent = String(v); sel.appendChild(o); [...sel.options].sort((a, b) => Number(a.value) - Number(b.value)).forEach(x => sel.appendChild(x)); }
  sel.value = String(v);
}
function openDuelTab(){
  const box = $("#duelBox"), host = $("#defiHost");
  if(box.parentElement !== host){ host.appendChild(box); }
  duelMode = "tab"; $("#qMeSel").hidden = false; $("#mMeName").hidden = true;
  const C = compute(), v = $("#qMeSel").value;
  $("#qMeSel").innerHTML = `<option value="">Choisir le joueur…</option>` + sortedPlayers(C).map(q => `<option value="${q.id}">${C.rank[q.id]}. ${esc(fullName(q))} (${C.pts[q.id]} pts)</option>`).join("");
  $("#qMeSel").value = v && P(v) ? v : "";
  fillOpp($("#qMeSel").value, true); fillCoach(); quickPreview();
}
function resetDuel(){ quickWin = ""; ["#qMeSel","#qOpp","#qMe","#qOp","#qCm","#qCo"].forEach(sel => { $(sel).value = ""; }); }
function fillCoach(){ const me = duelMe(), o = $("#qOpp").value; for(const sel of ["#qCm","#qCo"]){ const v = $(sel).value; $(sel).innerHTML = coachOptions([me, o].filter(Boolean)); if(v && v !== me && v !== o) $(sel).value = v; $(sel + "Search").value = $(sel).value ? fullName(P($(sel).value)) : ""; } }
function openMatchDlg(opp){
  const id = $("#selFiche").value, p = P(id); if(!p) return;
  $("#dlgMatchBody").appendChild($("#duelBox"));
  duelMode = "fiche"; $("#qMeSel").hidden = true; $("#mMeName").hidden = false;
  const C = compute(); quickWin = "";
  $("#mTitle").textContent = `Ajouter un match de ${fullName(p)}`;
  fillOpp(id, false);
  if(opp) $("#qOpp").value = [...$("#qOpp").options].some(o => o.value === opp && !o.disabled) ? opp : "";
  $("#mMeName").textContent = fullName(p);
  const wp = Number(S.settings.winPts) || 11; setWinSelect(wp); padTarget = "qOp";
  $("#qMe").value = wp; $("#qOp").value = ""; $("#qCm").innerHTML = ""; $("#qCo").innerHTML = "";
  $("#qOppSearch").value = $("#qOpp").value ? fullName(P($("#qOpp").value)) : ""; comboOpen = ""; renderCombos();
  fillCoach(); quickPreview(); $("#dlgMatch").showModal();
  setTimeout(() => (opp && $("#qOpp").value ? $("#qOp") : $("#qOppSearch")).focus(), 50);
}
function quickResult(){
  const q = quickState();
  if(!q.me || !q.o) return null;
  const both = q.a !== null && q.b !== null;
  let meW;
  if(quickWin) meW = quickWin === "me";          // le bouton « Vainqueur » décide
  else if(both && q.a !== q.b) meW = q.a > q.b;  // sinon, le score décide
  else return null;
  let sw = null, sl = null;
  if(both){ const ws = meW ? q.a : q.b, ls = meW ? q.b : q.a; if(ws <= ls) return null; sw = ws; sl = ls; }
  return {w: meW ? q.me : q.o, l: meW ? q.o : q.me, sw, sl, score: sw !== null ? `${sw}-${sl}` : "", cw: meW ? q.cm : q.co, cl: meW ? q.co : q.cm};
}
function showAlert(msg){ $("#alertMsg").textContent = msg; $("#dlgAlert").showModal(); setTimeout(() => $("#alertOk").focus(), 30); }
function paintCards(){
  const q = quickState(), r = quickResult(), C = compute();
  $("#mMeInfo").textContent = q.me && P(q.me) ? `${ord(C.rank[q.me])} · ${C.pts[q.me]} points` : "";
  $("#mOpInfo").textContent = q.o && P(q.o) ? `${ord(C.rank[q.o])} · ${C.pts[q.o]} points` : "";
  for(const [card, id] of [["#cardMe", q.me], ["#cardOp", q.o]]){
    const el = $(card); el.classList.remove("is-win", "is-lose");
    if(r && id) el.classList.add(r.w === id ? "is-win" : "is-lose");
  }
}
let padTarget = "qOp";
function renderPads(){
  const wp = Number(S.settings.winPts) || 11;
  $$("#duelBox .pad").forEach(pd => { const v = $("#" + pd.dataset.pad).value; pd.innerHTML = Array.from({length:wp + 1}, (_, i) => `<button type="button" data-v="${i}" class="${String(i) === v ? "on" : ""}">${i}</button>`).join(""); });
}
function quickPreview(){
  const box = $("#qPrev"), btn = $("#qOk"); if(!box) return;
  renderPads();
  $$("[data-qwin]").forEach(b => b.setAttribute("aria-pressed", b.dataset.qwin === quickWin));
  paintCards();
  const q = quickState(); btn.disabled = true;
  if(!q.me || !q.o){ box.innerHTML = `<span class="lead">${q.me ? "Choisis l’adversaire" : "Choisis les deux joueurs"}, puis entre les scores. Score inconnu ? Touche « 🏆 Vainqueur » sous le gagnant.</span>`; return; }
  const C = compute(), rm = C.rank[q.me], ro = C.rank[q.o], O = P(q.o), M = P(q.me);
  let html = `<div class="line">En jeu : <span class="up-t"><b>${sign(calcPoints(rm, ro, activePlayers().length, null, null, playedInSeance(q.me), playedInSeance(q.o), isPlacement(totalPlayed(q.me), totalPlayed(q.o))).win)}</b> si ${esc(shortName(M))} gagne</span>, <span class="down-t"><b>${sign(calcPoints(ro, rm, activePlayers().length, null, null, playedInSeance(q.o), playedInSeance(q.me), isPlacement(totalPlayed(q.o), totalPlayed(q.me))).lose)}</b> s’il perd</span>.</div>`;
  if(noRepeat() && facedToday(q.me).has(q.o)){ box.innerHTML = `<div class="warnbox">Interdit : ces deux joueurs se sont déjà affrontés pendant cette séance.</div>`; return; }
  if(q.cm && q.co && q.cm === q.co){ box.innerHTML = html + `<div class="warnbox">Le même élève ne peut pas coacher les deux joueurs.</div>`; return; }
  if(q.a !== null && q.b !== null && quickWin && (quickWin === "me" ? q.a <= q.b : q.b <= q.a)){ box.innerHTML = html + `<div class="warnbox">Le score ne correspond pas au vainqueur choisi : corrigez le score ou le bouton « Vainqueur ».</div>`; return; }
  if(q.a !== null && q.a === q.b){ box.innerHTML = html + `<div class="warnbox">Score à égalité : il faut un vainqueur.</div>`; return; }
  const r = quickResult();
  if(!r){ box.innerHTML = html; return; }
  const x = projection(r.w, r.l, r.sw, r.sl, r.cw, r.cl), W = P(r.w), L = P(r.l);
  box.innerHTML = `<div class="line"><span class="pp">${esc(shortName(W))} gagne ${r.score || "(score non noté)"}</span></div>
    <div class="line"><span class="pp up-t">${esc(shortName(W))} ${sign(x.b.win)}</span> &nbsp;·&nbsp; <span class="pp down-t">${esc(shortName(L))} ${sign(x.b.lose)}</span></div>
    <div class="line">Nouveau classement : ${esc(shortName(W))} ${ord(x.rw)} → <b>${ord(x.nrw)}</b>, ${esc(shortName(L))} ${ord(x.rl)} → <b>${ord(x.nrl)}</b></div>${detHtml(x, W, L)}${coachLine(x, r.cw, r.cl)}` + html.replace(/^<div class="line">En jeu.*?<\/div>/, "");
  btn.disabled = false;
}
function quickValidate(){
  const r = quickResult(); if(!r) return;
  const pb = matchProblem(r.w, r.l, r.sw, r.sl, r.cw, r.cl); if(pb){ toast(pb); return; }
  if(duelMode === "fiche") $("#dlgMatch").close(); else resetDuel();
  recordMatch(r.w, r.l, r.sw, r.sl, r.cw, r.cl);
}

/* ==================== Rendu : médailles, historique, règlement ==================== */
function renderMedals(){
  const C = compute();
  const own = {}; activePlayers().forEach(p => own[p.id] = badgesOf(C, p.id));
  $("#badgesAll").innerHTML = BADGES.map((b, i) => { const who = activePlayers().filter(p => own[p.id][i].got);
    const tc = b.tiers ? b.tiers.map((_, l) => activePlayers().filter(p => own[p.id][i].level > l).length) : null;
    return `<div class="bdg ${who.length ? "got" : "off"}" title="${esc(who.map(fullName).join(", "))}"><div class="bi">${b.ico}</div><b>${esc(b.t)}</b><span>${esc(b.tiers ? `Paliers : ${b.tiers.join(" / ")} ${b.unit}` : b.d)}</span><span>${tc ? tc.map((c, l) => `${TICO[l+1]} ${c}`).join(" · ") : `<b>${who.length}</b> élève${who.length > 1 ? "s" : ""}`}</span></div>`; }).join("");
  $("#medals").innerHTML = medals(C, medalScope).map(m => `<div class="medal ${m.p ? "" : "none"}"><div class="ico">${m.ico}</div><h3>${esc(m.t)}</h3>
    <div class="winner">${m.p ? esc(m.list && m.list.length > 1 ? m.list.length + " joueurs" : fullName(m.p)) : "À décrocher"}</div><div class="why">${esc(m.why)}</div></div>`).join("");
}
function renderHist(){
  const sel = $("#histSeance"), v = sel.value || "all";
  sel.innerHTML = `<option value="all">Toutes les séances</option>` + S.seances.map(s => `<option value="${s.n}">Séance ${s.n} (${frDate(s.date)})</option>`).join("");
  sel.value = v;
  const list = S.matches.filter(m => v === "all" || m.seance === Number(v)).slice().reverse();
  $("#histLead").textContent = `${list.length} match${list.length>1?"s":""}` + (unlocked ? " · « Corriger » permet de modifier un résultat" : " · correction des résultats réservée à l’enseignant (🔒)");
  $("#hist").innerHTML = list.length ? `<table class="t"><thead><tr><th>Séance</th><th>Heure</th><th>Vainqueur</th><th></th><th>Perdant</th><th></th><th>Score</th>${unlocked?"<th></th>":""}</tr></thead><tbody>${list.map(m => `<tr>
    <td>${m.seance}</td><td>${new Date(m.ts).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</td>
    <td><b>${esc(fullName(P(m.w)))}</b> <span style="color:var(--muted)">(${ord(m.wRank)})</span>${coachTag(m.cw, m.cwPts)}</td><td class="res-w">${sign(m.wPts)}</td>
    <td>${esc(fullName(P(m.l)))} <span style="color:var(--muted)">(${ord(m.lRank)})</span>${coachTag(m.cl, m.clPts)}</td><td class="res-l">${m.lPts}</td><td>${esc(m.score||"")}</td>
    ${unlocked ? `<td style="white-space:nowrap"><button class="mini" data-edit="${m.id}">✏️ Corriger</button> <button class="mini" data-del="${m.id}">Supprimer</button></td>` : ""}</tr>`).join("")}</tbody></table>` : `<div class="empty">Aucun match enregistré.</div>`;
}
function rulesText(){ return (S.settings.rules || RULES[S.settings.sport] || RULES.Autre).replaceAll("{gap}", S.settings.refuseGap); }
function baremeRows(){
  const b = [...S.settings.bareme].sort((a,b) => a.min-b.min);
  return b.map((t,i) => ({...t, max: i < b.length-1 ? b[i+1].min - 1 : null}));
}
function renderReglement(){
  $("#reglementText").textContent = rulesText();
  const c = S.settings.pts, L = [];
  if(c.mode === "progressif") L.push(`Le vainqueur gagne ${c.base} points, plus ${c.coef} point par place d’écart s’il était moins bien classé (et moins s’il était mieux classé), entre ${c.min} et ${c.max} points.`);
  else L.push("Le vainqueur gagne des points selon la grille ci-dessous.");
  L.push(c.lossPct >= 100 ? "Le perdant perd ce que gagne le vainqueur." : `Le perdant ne perd que ${c.lossPct} % de ce que gagne le vainqueur : tenter un défi coûte peu.`);
  if(c.partOn) L.push(`Chaque match joué rapporte ${c.partPts} point de participation (${c.partMax} matchs maximum par séance), même en cas de défaite.`);
  if(c.closeOn) L.push(`Défaite serrée (${c.closeGap} points d’écart ou moins) : la perte est réduite de ${c.closeBonus}.`);
  if(c.scoreOn) L.push(`Large victoire : +${c.scoreWinPts} point par tranche de ${c.scoreStep} points d’écart au score (${c.scoreMax} tranches maximum)${Number(c.scoreLosePts) ? `, et le perdant perd ${c.scoreLosePts} point de plus par tranche` : ""}.`);
  if(c.lowOn) L.push(`Les joueurs du bas du classement (les ${c.lowPct} % derniers) gagnent ${c.lowBonus} point bonus à chaque victoire.`);
  if(c.placeMode !== "never") L.push(`Matchs de placement${c.placeMode === "auto" ? " (quand tout le monde part à égalité)" : ""} : pendant ses ${c.placeN} premiers matchs, le vainqueur gagne ${c.placeWin} points et le perdant en perd ${c.placeLose}, quel que soit le classement.`);
  if(c.coachOn) L.push(`Coacher un camarade rapporte ${c.coachWin} point${c.coachWin>1?"s":""} si ton joueur gagne, ${c.coachLose} s’il perd (${c.coachMax} coachings maximum par séance).`);
  if(c.capOn) L.push(`Battre un joueur classé ${c.capGap} places ou plus derrière soi rapporte ${c.capMax} point au maximum.`);
  const ex = [-10,-5,-2,0,2,5,10];
  $("#baremeRO").innerHTML = `<ul style="margin:0 0 12px;padding-left:20px;line-height:1.6">${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
   <table class="t"><thead><tr><th>Écart de places*</th><th>Vainqueur</th><th>Perdant</th></tr></thead><tbody>${ex.map(d => { const g = rawGain(d); return `<tr><td>${d > 0 ? "+" + d : d}</td><td class="res-w">${sign(g.win)}</td><td class="res-l">${-Math.round(g.lossBase * c.lossPct / 100) || 0}</td></tr>`; }).join("")}</tbody></table>
   <p class="lead" style="font-size:14px;margin-top:10px">* place du vainqueur − place du perdant, avant les bonus. Exemple : le 15e qui bat le 10e a un écart de +5, c’est un exploit.</p>`;
}

