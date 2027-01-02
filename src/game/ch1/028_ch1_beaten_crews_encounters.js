/* ===================== fix (Ernest 9:32 PM EST, live v6.5.38): beaten Chapter 1 crews stay down =====================
   Bug: after you beat a roaming crew (all waves), the very next syncPacks tick (0.5 s) saw 0 bodies for that crew and spawned a
   fresh one at the route point nearest Ryo, i.e. right where the beaten crew stood. Base-door flank crews did the same (any
   cluster short of 8 dropped the rest and respawned both). A lone leftover that backed off was replaced the same way.
   Fix: a crew you beat (or whose last man backed off) is marked down in SAVE.crewDown[<group id>] (P1..P12, GB1..GB4,
   FL_<base>_a / _b). A down crew does not respawn and its standing leftovers are not swapped for a fresh crew. The mark clears
   when you walk away (the same range at which the crew would respawn on approach: packWanted's 1000 px, 1800 px on the gym
   approach, +50 px; flanks: 1000 px from the base door), so "they respawn when you come back" is unchanged.
   Saved, so a reload next to the spot keeps them gone. Losing or escaping never marks anything. */
var CREWX = { pad: 50 };
function crewDownS() { return SAVE.crewDown || (SAVE.crewDown = {}); }
function crewIsDown(k) { return !!(k && SAVE && SAVE.crewDown && SAVE.crewDown[k]); }
function crewKey(q) { return q ? (q.grpO && q.grpO.id) || q.pack || null : null; }
function crewMark(keys, why) { var S = crewDownS(), n = 0; (keys || []).forEach(function (k) { if (k && !S[k]) { S[k] = 1; n++; ev('world:crew:down:' + k + ':' + why); } }); if (n) save(); }
function crewUp(k, why) { var S = crewDownS(); if (!S[k]) return; delete S[k]; ev('world:crew:up:' + k + ':' + why); save(); }
function crewAwayR() { return (typeof gymBiasOn === 'function' && gymBiasOn() ? 1800 : 1000) + CREWX.pad; }
function crewSweep() { /* clear path-crew marks once Ryo is out of their (re)spawn range */
  var S = SAVE && SAVE.crewDown; if (!S || !W.ryo) return; var r = W.ryo, R = crewAwayR(), defs = PACK_DEF.concat(GYM_BIAS_DEF);
  Object.keys(S).forEach(function (k) { if (/^FL_/.test(k)) return; var d = defs.find(function (x) { return x.id === k; }); if (!d) { crewUp(k, 'nodef'); return; }
    if (!(d.pts || []).some(function (p) { return Math.hypot(r.x - p[0], r.y - p[1]) < R; })) crewUp(k, 'away'); });
}
/* record which crew a gang fight is with (walk-up, chase, sneak pull-in all go through g38PackFight) */
var crewPackFight0 = g38PackFight;
g38PackFight = function (q, extra) {
  var mates = packMates(q); if (!mates.length) mates = [q];
  var keys = []; mates.forEach(function (m) { var k = crewKey(m); if (k && keys.indexOf(k) < 0) keys.push(k); });
  var r = crewPackFight0.apply(this, arguments);
  W.crewF = r && keys.length ? { keys: keys, t: performance.now() } : null;
  return r;
};
/* a lone leftover that backs off takes its crew's slot with it */
var crewLoneOff0 = g38LoneOff;
g38LoneOff = function (q) { var k = crewKey(q); var r = crewLoneOff0.apply(this, arguments); if (k) crewMark([k], 'lone'); return r; };
/* the final back() of a won gang fight (wave 2 not starting) marks the crew down */
var crewBack0 = back;
back = function (win, st) {
  var F = W.crewF, r = crewBack0.apply(this, arguments);
  try {
    if (F && !W.waveGo) { W.crewF = null; if (win && st && !st.escaped && st.ctx && st.ctx.outGang) crewMark(F.keys, 'win'); }
  } catch (eCx) { ev('world:crew:err'); }
  return r;
};
/* path crews: a down crew never respawns; marks clear by distance */
var crewPackWanted0 = packWanted;
packWanted = function (def) { if (def && crewIsDown(def.id)) return false; return crewPackWanted0.apply(this, arguments); };
var crewSyncPath0 = syncPathPacks;
syncPathPacks = function () { try { crewSweep(); } catch (eSw) {} return crewSyncPath0.apply(this, arguments); };
root.FFF_CREWX = { isDown: crewIsDown, mark: crewMark, up: crewUp, sweep: crewSweep, key: crewKey };

/* ===================== v6.5.39: Chapter 1 street encounters, plan B (approved by Ernest 10:01 PM EST, as written, WITHOUT the optional -1 HP lever) =====================
   Plan: /workspace/ch1-encounters/plan_b/PLAN.md (groups.json). Ch1 grounds only (g38Ch1()); base interiors untouched.
   - ONE patrol (PT) on a set clockwise loop over South Road / Sakura Ave / North Road / Ring Road: 3 men, 2 once gangs are Lv 4+ (packLvAt).
     It walks the loop (look-around pause at each corner), notices / alerts / fast-walk charge / give-up exactly as the old path crews.
     It keeps a patrol clock while it has no bodies (out of range), so it re-appears where the loop has carried it, always off screen.
   - 8 FIXED groups G1-G8 (two 5s in the Library corner, six 4s), standing in the existing talking pose. They never see, chase or leave
     their spot: a fight starts only when Ryo or Aoi comes within 140 px (or a sneak attack from behind, which pulls the whole group).
     Start: they turn, "!", the existing "A GANG STEPS OUT!" banner, then the existing fast-walk charge and waves (4 = 2+2, 5 = 3+2).
     Level: zone route level (Library 1, Art 2, Cafeteria 3, Storehouse 4) clamped to party level +-1; G3/G4 use packLvAt;
     a beaten zone's group comes back calm (Lv 1; Grinder keeps no calming, like LV.calm).
   - Door crews at the next base: none in Chapter 1. The old P1-P12 / GB1-GB4 crews are gone.
   - Ambushes: always 2; only the 9 allow-listed bush/tree spots fire; 60 s between ambushes in Chapter 1.
   - Respawn: SAVE.crewDown[id] = a timestamp (the crew-clear fix's key; any truthy value = down). A beaten patrol / group returns only
     after 3 min (patrol) / 5 min (group), 2 min each in Grinder, AND when Ryo is >= 1050 px away and it is off screen.
     The patrol re-forms at the loop corner farthest from Ryo. Losing or escaping never marks anything. */
var C1E = {
  LOOP: [[1100, 2700], [2860, 2700], [2860, 2200], [3130, 2200], [3130, 1050], [2040, 1050], [2040, 2700]],
  GROUPS: [
    { id: 'G1', n: 3, at: [820, 2640], zone: null, nm: 'Library south mouth' },
    { id: 'G2', n: 3, at: [2000, 3600], zone: null, nm: 'Gate Plaza bikes' },
    { id: 'G3', n: 3, at: [1720, 1690], zone: null, nm: 'Courtyard east' },
    { id: 'G4', n: 3, at: [3120, 2400], zone: null, nm: 'East Gate south' },
    { id: 'G5', n: 3, at: [3640, 1080], zone: 'mb_art', nm: 'Art Road' },
    { id: 'G6', n: 3, at: [4440, 2880], zone: 'mb_field', nm: 'Science yard south' },
    { id: 'G7', n: 3, at: [3620, 3140], zone: 'mb_field', nm: 'Storehouse dumpster' },
    { id: 'G8', n: 3, at: [350, 3650], zone: 'mb_cafe', nm: 'Back Lot' }],
  AMB_OK: [54, 25, 34, 30, 31, 62, 37, 38, 49],
  WALKUP: 140, SPAWN_R: 1000, AWAY_R: 1050, AMB_GAP: 32,
  RESPAWN: { PT: 32, G: 300 }, /* seconds (GGD-362: the Grinder 120 s timer is gone) */
  PAUSE: 2.2 /* avg corner look-around used by the patrol clock (AW.pause) */
};
function c1eOn() { return typeof g38Ch1 === 'function' && g38Ch1() && !W.inside; }
function c1eDownS() { return SAVE.crewDown || (SAVE.crewDown = {}); }
function c1eIsDown(k) { return !!(SAVE && SAVE.crewDown && SAVE.crewDown[k]); }
function c1eMark(k, why) { if (!k || !/^(PT|G[1-8]|S_[A-Z0-9]+)$/.test(k)) return; var S = c1eDownS(); S[k] = Date.now(); save(); ev('world:c1e:down:' + k + ':' + why); }
function c1eRespawnS(k) { return k === 'PT' ? C1E.RESPAWN.PT : C1E.RESPAWN.G; }
function c1eBodies(id) { return W.roam.filter(function (q) { return q.pack === id && q.s; }); }
function c1eClamp(lv) { var pl = playerLv(); return Math.max(1, Math.min(5, Math.max(pl - 1, Math.min(pl + 1, lv)))); }
function c1eGroupLv(G) { if (!G.zone) return packLvAt(G.at[0], G.at[1]); if (beaten(G.zone) && !(typeof xpGrind === 'function' && xpGrind())) return 1; return c1eClamp(LV.zone[G.zone] || 1); }

/* the old crews: none of P1-P12 / GB1-GB4; PACK_DEF holds the new defs (other code reads ids / pts from it) */
PACK_DEF.length = 0; GYM_BIAS_DEF.length = 0;
PACK_DEF.push({ id: 'PT', n: 3, kind: 'path', patrol: 1, pts: C1E.LOOP.concat([C1E.LOOP[0]]) });
C1E.GROUPS.forEach(function (G) { PACK_DEF.push({ id: G.id, n: G.n, kind: 'talk', fixed: 1, after: 'nurse', pts: [G.at] }); });

/* ---- the patrol clock ---- */
function c1ePerim() { var L = 0, P = C1E.LOOP; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; }
/* W.c1pv = { x, y, ri (the corner it walks to), t (ms) }: advance it along the loop at the walk speed, counting the corner pauses */
function c1eAdvance(V, sec) { var P = C1E.LOOP, sp = SP.wander || 70, dist = sec * sp, lap = c1ePerim() + P.length * C1E.PAUSE * sp; if (dist > lap) dist = dist % lap;
  var g = 0; while (dist > 0 && g++ < 40) { var w = P[V.ri % P.length], seg = Math.hypot(w[0] - V.x, w[1] - V.y);
    if (dist < seg) { V.x += (w[0] - V.x) * dist / seg; V.y += (w[1] - V.y) * dist / seg; dist = 0; break; }
    V.x = w[0]; V.y = w[1]; dist -= seg + C1E.PAUSE * sp; V.ri = (V.ri + 1) % P.length; } return V; }
function c1eFar() { var r = W.ryo, P = C1E.LOOP, bi = 0, bd = -1; P.forEach(function (p, i) { var d = Math.hypot(p[0] - r.x, p[1] - r.y); if (d > bd) { bd = d; bi = i; } }); return { x: P[bi][0], y: P[bi][1], ri: (bi + 1) % P.length, t: performance.now() }; }
function c1ePatrolTick() { if (W.u1WinHold) return; var B = c1eBodies('PT'), now = performance.now();
  if (B.length) { var L = B[0]; W.c1pv = { x: L.s.x, y: L.s.y, ri: (L.ploop && L.ri != null ? L.ri : 0) % C1E.LOOP.length, t: now }; return; }
  if (c1eIsDown('PT')) { W.c1pv = null; return; }
  if (!W.c1pv) W.c1pv = c1eFar();
  var V = W.c1pv; c1eAdvance(V, (now - V.t) / 1000); V.t = now; var r = W.ryo;
  if (Math.hypot(V.x - r.x, V.y - r.y) < C1E.SPAWN_R && !visSpawn(V.x, V.y, 80) && !(typeof inEnergyBan === 'function' && inEnergyBan(V.x, V.y)) && openAway(V.x, V.y)) c1eSpawnPatrol(V); }
function c1eSpawnPatrol(V) { var lv = packLvAt(V.x, V.y), n = lv >= 4 ? 2 : 3; if (packBodies('path').length + n > PACK_CAP) return;
  var ids = ['bully1', 'bully2', 'bully3', 'bully4'], grp = { id: 'PT', mem: [] }, P = C1E.LOOP, to = P[V.ri % P.length], hd = Math.atan2(to[1] - V.y, to[0] - V.x), ca = Math.cos(hd), sa = Math.sin(hd);
  for (var i = 0; i < n; i++) { var off = fileOffsets(i, n), x = V.x - off[1] * ca - off[0] * sa, y = V.y - off[1] * sa + off[0] * ca; if (!walkableAt(x, y)) { x = V.x; y = V.y; }
    var q = packMember(ids[i % 4], x, y, { pack: 'PT', st: 'patrol', fa: hd, route: P, lv: lv }); q.ploop = 1; q.ri = V.ri % P.length; q.dirR = 1; q.path = [to.slice()]; q.grpO = grp; grp.mem.push(q); }
  ev('world:c1e:patrol:spawn:' + n + ':lv' + lv + ':' + Math.round(V.x) + ',' + Math.round(V.y)); }
/* the patrol keeps its clockwise loop (the old path crews bounced back and forth); after a chase it rejoins the loop */
var c1eRouteNext0 = routeNext;
routeNext = function (q) { if (q && q.ploop) { q.ri = (q.ri + 1) % C1E.LOOP.length; return C1E.LOOP[q.ri]; } return c1eRouteNext0(q); };
var c1eRouteOn0 = routeOn;
routeOn = function (q, ok0, toward) { if (q && q.ploop) { var P = C1E.LOOP, bi = 0, bd = 1e9; P.forEach(function (p, i) { var d = Math.hypot(p[0] - q.s.x, p[1] - q.s.y); if (d < bd) { bd = d; bi = i; } });
    q.route = P; q.ri = bi; q.dirR = 1; q.st = 'patrol'; q.path = findPath(q.s.x, q.s.y, P[bi][0], P[bi][1]) || [P[bi].slice()]; ev('world:c1e:patrol:rejoin:' + q.id); return; } return c1eRouteOn0.apply(this, arguments); };

/* ---- fixed groups ---- */
function c1eSpawnGroup(G) { var lv = c1eGroupLv(G), ids = ['bully1', 'bully2', 'bully3', 'bully4'], grp = { id: G.id, mem: [] };
  for (var i = 0; i < G.n; i++) { var off = talkOffsets(i), x = G.at[0] + off[0], y = G.at[1] + off[1]; if (!walkableAt(x, y)) { x = G.at[0]; y = G.at[1] + i * 20; }
    var fa = Math.atan2(G.at[1] + 18 - y, G.at[0] - x); /* facing in */
    var q = packMember(ids[i % 4], x, y, { pack: G.id, st: 'talk', fa: fa, lv: lv }); q.talk = 1; q.fixed = 1; q.fa0 = fa; q.s.flip = Math.cos(fa) < 0; q.flip0 = q.s.flip; q.grpO = grp; grp.mem.push(q); waddle(q.s, 0, fa); }
  ev('world:c1e:group:spawn:' + G.id + ':' + G.n + ':lv' + lv); }
function c1eGroupsTick() { if (W.u1WinHold) return; var r = W.ryo; if (!nurseDone()) return;
  C1E.GROUPS.forEach(function (G) { var B = c1eBodies(G.id), d = Math.hypot(r.x - G.at[0], r.y - G.at[1]);
    if (B.length) { if (d > C1E.AWAY_R && !visible(G.at[0], G.at[1], 80) && !B.some(function (q) { return q.st === 'force' || W.waveQ && W.waveQ.next && W.waveQ.next.indexOf(q) >= 0; })) B.forEach(dropPack); return; }
    if (c1eIsDown(G.id) || d >= C1E.SPAWN_R || visSpawn(G.at[0], G.at[1], 80)) return;
    if (typeof inEnergyBan === 'function' && inEnergyBan(G.at[0], G.at[1])) return;
    if (packBodies('path').length + G.n > PACK_CAP) return; c1eSpawnGroup(G); }); }
/* fixed men never see from afar, never get pulled into a chase */
/* seeK is replaced whole later in the file (v6.5.30 sight), so it is wrapped on the first roam frame */
function c1eHookSee() { if (seeK.c1e) return; var s0 = seeK; seeK = function (q) { if (q && q.fixed) return 0; return s0.apply(this, arguments); }; seeK.c1e = 1; }
var c1eAlert0 = alertOn;
alertOn = function (q, L, why) { if (q && q.fixed && why !== 'walkup') return; return c1eAlert0.apply(this, arguments); };
/* walk-up: Ryo or Aoi within 140 px of a member */
function c1eWalkUpTick() { if (W.u1WinHold) return; if (W.busy || W.dlg || W.cut || W.fading || W.cool > 0 || W.forced || W.runUp || W.ambT || W.ambOn || W.c1eGo || !SAVE.intro || !nurseDone()) return;
  var r = W.ryo, a = W.aoi, hit = null;
  for (var i = 0; i < W.roam.length && !hit; i++) { var q = W.roam[i]; if (!q.fixed || !q.s || q.st !== 'talk') continue;
    if (Math.hypot(q.s.x - r.x, q.s.y - r.y) < C1E.WALKUP || (a && Math.hypot(q.s.x - a.x, q.s.y - a.y) < C1E.WALKUP)) hit = q; }
  if (hit) c1eStart(hit); }
function c1eStart(q) { var r = W.ryo, M = packMates(q), G = C1E.GROUPS.find(function (g) { return g.id === q.pack; }) || {};
  M.sort(function (a, b) { return Math.hypot(a.s.x - r.x, a.s.y - r.y) - Math.hypot(b.s.x - r.x, b.s.y - r.y); }); q = M[0] || q;
  W.c1eGo = 1; W.busy = true; W.path = []; W.arrive = null; r.v = 0; if (typeof stickEnd === 'function') stickEnd();
  M.forEach(function (m) { m.fa = Math.atan2(r.y - m.s.y, r.x - m.s.x); m.s.flip = r.x < m.s.x; waddle(m.s, 0, m.fa); bubbleOn(m.s, '!'); });
  AU.play('select', { gain: 0.7 }); ev('world:c1e:walkup:' + q.pack + ':' + M.length);
  var bn = $('#wban'); bn.innerHTML = '<em>A GANG STEPS OUT!</em><small>' + M.length + ' of them \u00b7 ' + (G.nm || areaName(r.x, r.y)) + (SAVE.hp < MAXHP ? ' \u00b7 HP ' + SAVE.hp + '/' + MAXHP : '') + '</small>'; bn.className = 'on'; AU.play('cutin', { gain: 0.6 }); ev('world:beat');
  setTimeout(function () { $('#wban').className = ''; W.busy = false; W.c1eGo = 0; if (W.roam.indexOf(q) < 0 || W.dlg || W.cut) return; g38PackFight(q); }, root.FFF_C1E_BAN_MS != null ? root.FFF_C1E_BAN_MS : 1100); }

/* ---- door crews: none in Chapter 1 ---- */
var c1eFlanks0 = syncFlanks;
syncFlanks = function () { if (g38Ch1()) { packBodies('flank').forEach(dropPack); return; } return c1eFlanks0.apply(this, arguments); };

/* ---- the sync (every 0.5 s from roam): marks, patrol, groups ---- */
function c1eSweep() { var S = SAVE && SAVE.crewDown; if (!S) return;
  /* GG-427 (Ernest): Ch1 outdoor bully groups (G1-G8, PT, S_*) are one-time fights. Once beaten, SAVE.crewDown[k] stays permanently for the playthrough. Only drop legacy FL_/old-pack keys. */
  var dirty = false;
  Object.keys(S).forEach(function (k) {
    if (/^c2_/.test(k)) return;
    if (/^FL_/.test(k)) { delete S[k]; dirty = true; return; }
    if (/^(PT|G[1-8]|S_[A-Z0-9]+)$/.test(k) && (k === 'PT' || /^S_/.test(k) || C1E.GROUPS.some(function (g) { return g.id === k; }))) return;
    delete S[k]; dirty = true; ev('world:c1e:up:' + k + ':old');
  });
  if (dirty) save(); }
var c1eSync0 = syncPathPacks;
syncPathPacks = function () { if (!g38Ch1()) return c1eSync0.apply(this, arguments);
  if (!packsLive()) { packBodies('path').forEach(dropPack); return; }
  try { c1eSweep(); c1ePatrolTick(); c1eGroupsTick(); } catch (eC) { ev('world:c1e:err:' + (eC && eC.message)); } };
if (typeof crewSweep === 'function') crewSweep = c1eSweep; /* crew-clear's distance-only sweep -> time + distance */

/* ---- marks: the final win of a gang fight, or the last man backing off (timestamps) ---- */
var c1ePF0 = g38PackFight;
g38PackFight = function (q, extra) { var k = q && q.grpO ? q.grpO.id : q && q.pack; var r = c1ePF0.apply(this, arguments); W.c1eF = r && k && /^(PT|G[1-8]|S_[A-Z0-9]+)$/.test(k) ? k : null; return r; };
var c1eLone0 = g38LoneOff;
g38LoneOff = function (q) { var k = q && q.grpO ? q.grpO.id : q && q.pack; var r = c1eLone0.apply(this, arguments); if (k) c1eMark(k, 'lone'); return r; };
var c1eBack0 = back;
back = function (win, st) { var k = W.c1eF, r = c1eBack0.apply(this, arguments);
  try { if (k && !W.waveGo) { W.c1eF = null; if (win && st && !st.escaped && st.ctx && st.ctx.outGang) { c1eMark(k, 'win'); } } } catch (eB) { ev('world:c1e:err:back'); }
  return r; };

/* ---- ambushes: always 2, the 9 kept spots, 60 s apart ---- */
var c1eAmbN0 = g38AmbN;
g38AmbN = function (p, n) { if (p && p.amb && g38Ch1()) return 2; /* ambushes only; the locked-door spawn trio is not an ambush and is unchanged */ return c1eAmbN0.apply(this, arguments); };
var c1eAmb0 = ambCheck;
ambCheck = function () { if (g38Ch1()) { SP.ambGap = C1E.AMB_GAP; W.ambArm = W.ambArm || {}; for (var i = 0; i < AMB.length; i++) if (C1E.AMB_OK.indexOf(i) < 0) W.ambArm[i] = 1e12; } return c1eAmb0.apply(this, arguments); };

/* ---- per frame: the walk-up check (Chapter 1 grounds) ---- */
var c1eRoam0 = roam;
roam = function (dt) { c1eHookSee(); var r = c1eRoam0.apply(this, arguments); try { if (c1eOn()) c1eWalkUpTick(); } catch (eW) { ev('world:c1e:err:walkup'); } return r; };
root.FFF_C1E = { C: C1E, down: c1eIsDown, mark: c1eMark, sweep: c1eSweep, advance: c1eAdvance, groupLv: c1eGroupLv };

