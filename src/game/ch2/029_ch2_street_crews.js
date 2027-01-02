/* ===================== v6.5.40 batch 5 (v2): Chapter 2 street crews per CREWS_v2 (approved by Ernest 10:13 PM EST, NOT published) =====================
   Plan: /workspace/c2-quests/CREWS_v2.md + crews_plan_v2.json + SKILLS.md (Backup), WITH proposals (5) G_bath 3-man wave 9 HP/man and
   (6) Backup takes only 1 man of a 4- or 5-man rival door group. Replaces v1 (no crew-sleep code; a 700 px spawn-in radius instead).
   - 4 fixed walk-up groups (one per base door, merged post + set piece): G_bath 5 H, G_arcade 4 P, G_bridge 5 R, G_gamecenter 5 S.
     Talking pose, never see / chase / leave their spot; a fight starts when Ryo or Aoi comes within 140 px of a member (hostile gang only;
     a neutral gang's group still takes the Fight tag), or by touch. "!", "A GANG STEPS OUT!", then waves (5 = 3+2, 4 = 2+2).
     The merged groups carry the old turf ids (bath = alley, bridge = bridge, game center = neon) so the turf quest still counts them.
   - 4 street patrols on set loops: P_hus 3, P_pnk 2, P_rid 3, P_syn 3 (batch 4 sight / leash). A patrol of 3 fights as ONE wave of 3.
   - 3 ambushes of exactly 2 (A_H, A_P, A_S): spawned on the trigger (100 px circle), 25% per pass, 60 s re-arm per spot, 60 s between any two,
     hostile or provoked gang only, never in a no-gang zone, Fewer / Normal / More (gpAmbK).
   - The 8 border standoffs are unchanged (1 v 1 at rest, the 3 v 3 clash on the event).
   - Fight numbers (Normal; foeStrength still multiplies): HP per man
       2-man wave of a 2-wave group: H 14, P 20, R 18, S 18.5;  3-man wave of a 2-wave group: H 10 (G_bath 9), P 12, R 10, S 10;
       one wave of 3 (patrol of 3, clash): 14 (Hustler patrol of 3: 15); Punk Backup leftover of 3: 16 (11-21, about +10 over no Backup);  lone pair (P_pnk, ambushes): batch 4 pair HP (35 / 34 / 27 / 26).
       Backup on a 5-man group: the 4 left fight 2+2 at BK2 (H 15+14, R 17+16, S 17+17.5), Backup damage rule (-1 for R / S).
       (11-21 balance pass: S 18.5 rounds to 19 at L6 and 20 / 21 / 22 at L8 / L9 / L10, so the Suits sit in their pre-Genji band and stay ~60-65 after.)
     Riders / Suits attack cards: -2 in a 3-man wave and -1 in a 2-man wave of a 2-wave group; -1 for a Backup leftover; full otherwise.
     Level: HP x (1 + 0.05 x (L - 6)), L = the foe level (min 6: stage 0). No damage scaling.
   - One fight at a time: while a fight, its walk-in or a banner runs, and for 6 s after it ends, patrols do not notice, groups do not trigger,
     ambushes do not fire, nobody is pulled in (no group pull in the town).
   - Respawn: SAVE.crewDown['c2_<crew>'] = a timestamp; back after 5 min (group) / 3 min (patrol), 2 min each in Grinder, and only when
     Ryo is >= 1050 px away and it is off screen. The patrol re-forms at its loop corner farthest from Ryo.
   - Spawn-in: groups and standoffs have bodies only within 700 px of Ryo (out past 760 px when calm). Patrols are always loaded.
   - Backup (gang runs: c2S().e.run_fac; for now also the gang you backed in a clash, 60 s): a rival group of 4 or 5 -> 1 man held off.
   - Defeated rivals stand down: a gang with c2S().e['down_' + fac] set has no group, patrol or ambush (nothing sets it yet: quests later).
   - bondGain: Grinder's x0.5 story halving now covers chapter <= 2. */
var C2V2 = {
  WALKUP: 140, SPAWN_R: 700, DESPAWN_R: 760, AWAY_R: 1050, FREEZE_MS: 6000, BAN_MS: 900,
  RESPAWN: { group: 300, street: 180 }, /* GGD-362: Grinder timer removed */
  AMB: { r: 100, p: 0.25, rearm: 60, gap: 60 },
  SPLIT: { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2] },
  HP2: { H: 14, P: 20, R: 18, S: 18.5 }, BK2: { H: [15, 14], R: [17, 16], S: [17, 17.5] }, HP_PAT3: { H: 15 }, BK3: { P: 16 }, PAIR: { H: 35, P: 34, R: 27, S: 26 }, HP3: { H: 10, P: 12, R: 10, S: 10 }, HP3_BATH: 9, HP_ONE3: 14,
  DMG: { R: { 3: -2, 2: -1, bk: -1 }, S: { 3: -2, 2: -1, bk: -1 } },
  G: { c2_hustler: 'H', c2_punk: 'P', c2_boso: 'R', c2_suit: 'S' },
  WORD: { arc: ['PUNK', 'PUNKS'], neo: ['SUIT', 'SUITS'], bat: ['HUSTLER', 'HUSTLERS'], dep: ['RIDER', 'RIDERS'] },
  BK_MS: 60000,
  KIND: {},
  AMBS: [
    { k: 'p_amb_hus', id: 'c2_hustler', at: [1340, 1970], pts: [[1305, 1950], [1345, 1935]] /* plan [1370,1970] is inside a wall in the game's walk mask */, z: 'the Chūō-dōri south edge' },
    { k: 'p_amb_pnk', id: 'c2_punk', at: [2660, 2860], pts: [[2630, 2860], [2690, 2860]], z: 'the Shōtengai south alley' },
    { k: 'p_amb_syn', id: 'c2_suit', at: [2800, 1830], pts: [[2770, 1830], [2830, 1830]], z: 'Club Kitsune\u2019s door line' }]
};
/* ---- crew data (crews_plan_v2.json; all checks pass there) ---- */
(function () { var H = 'c2_hustler', P = 'c2_punk', R = 'c2_boso', U = 'c2_suit';
  function rep(id, n) { var a = []; for (var i = 0; i < n; i++) a.push(id); return a; }
  var GONE = ['p_hus_post', 't_alley', 'p_pnk_post', 't_arcade', 'p_rid_post', 't_bridge', 'p_syn_post', 't_neon'];
  for (var i = C2CREW.length - 1; i >= 0; i--) if (GONE.indexOf(C2CREW[i].k) >= 0) C2CREW.splice(i, 1);
  var GROUPS = [
    { k: 'p_g_bath', ids: rep(H, 5), at: [370, 2672], pts: [[330, 2645], [410, 2645], [370, 2690], [290, 2690], [450, 2690]], face: 'S', z: 'Kitsune-no-Yu door (Bath Row)', turf: 'alley', n: 'the Hustler door crew', bath: 1 },
    { k: 'p_g_arcade', ids: rep(P, 4), at: [2180, 3358], pts: [[2140, 3335], [2220, 3335], [2160, 3380], [2200, 3380]], face: 'N', z: 'Ginko arcade gate', n: 'the Punk toll line' },
    { k: 'p_g_bridge', ids: rep(R, 5), at: [3626, 3708], pts: [[3570, 3700], [3650, 3700], [3610, 3735], [3690, 3735], [3610, 3670]], face: 'N', z: 'East Bridge (south foot)', turf: 'bridge', n: 'the B\u014ds\u014dzoku blockade' },
    { k: 'p_g_gamecenter', ids: rep(U, 5), at: [3680, 1635], pts: [[3630, 1640], [3730, 1640], [3680, 1615], [3780, 1640], [3580, 1640]], face: 'S', z: 'Neon Game Center door', turf: 'neon', n: 'the Suit wall' }];
  GROUPS.forEach(function (g) { g.sh = 1; g.tr = 0; g.v2group = 1; C2CREW.push(g); C2V2.KIND[g.k] = 'group'; });
  var ST = {
    p_hus_street: { ids: rep(H, 3), route: [[260, 1720], [1100, 1720], [1100, 1880], [260, 1880]], tr: 40, z: 'Chūō-dōri (west)' },
    p_pnk_street: { ids: rep(P, 2), route: [[1765, 2810], [1840, 2810], [1840, 2950], [1765, 2950]] /* plan 1740..2960: the outer file's SW corner clipped a wall */, tr: 30, z: 'West side street (south)' },
    p_rid_street: { ids: rep(R, 3), route: [[3540, 3060], [3680, 3060], [3680, 3240], [3540, 3240]], tr: 30, z: 'East side street (garage)' },
    p_syn_street: { ids: rep(U, 3), route: [[4250, 1720], [4800, 1720], [4800, 1880], [4250, 1880]], tr: 40, z: 'Chūō-dōri (Joyride end)' } };
  C2CREW.forEach(function (c) { var s = ST[c.k]; if (s) { c.ids = s.ids; c.route = s.route; c.at = s.route[0].slice(); c.tr = s.tr; c.z = s.z; delete c.pts; C2V2.KIND[c.k] = 'street'; } else if (c.bd) C2V2.KIND[c.k] = 'standoff'; });
})();
function c2v2Kind(k) { return C2V2.KIND[k] || null; }
function c2v2G(f) { return C2V2.G[f && f.id || f] || null; }
function c2v2Town() { return typeof chN === 'function' && chN() === 2 && typeof c2Room === 'function' && c2Room() === 'town'; }
function c2v2Down(fac) { var e = c2S().e || {}; return !!(fac && e['down_' + fac]); }
function c2v2Grind() { return false; } /* GGD-362: Grinder removed */
function c2v2Now() { return performance.now(); }
function c2v2Frozen() { return !!(W.dgFight || W.busy || W.g39ambd || W.c2v2Go || W.dlg || W.cut || W.fading || c2v2Now() < (W.c2v2FrzT || 0)); }
function c2v2Men(k) { return (W.dgF || []).filter(function (f) { return f.crew === k && f.s && f.s.el && !f.downed && !f.g39ally; }); }
/* ---- stage levels (CREWS_BALANCE section 2 / CREWS_v2 3.2): by story stage, not territory ----
   stage 0 arrival..M3 (before the lock) | 1 after the lock (c2S().e.run_fac; hard run: e.m4) | 2/3 after the 1st/2nd rival medallion | 4 after the 3rd.
   Street crews, patrols, ambushes, clashes: L6 / L7 / L8 / L9 / L9.  Rival base door groups: stage + 1 (L8 / L9 / L10 / L10); stage 0 doors = L6.
   HP x (1 + 0.05 x (L - 6)); no damage scaling. f.lv carries the level (XP falloff uses it too). */
var C2STAGE = { street: [6, 7, 8, 9, 9], door: [6, 8, 9, 10, 10] };
function c2v2Stage() { var e = c2S().e || {}, s = typeof c2Seals === 'function' ? c2Seals() : 0; if (root.FFF_C2STAGE != null) return root.FFF_C2STAGE | 0;
  return s >= 3 ? 4 : s === 2 ? 3 : s === 1 ? 2 : (e.run_fac || e.m4) ? 1 : 0; }
function c2v2StageLv(crewK) { var st = c2v2Stage(); return (c2v2Kind(crewK) === 'group' ? C2STAGE.door : C2STAGE.street)[st]; }
var c2v2Spawn0 = g38tSpawn;
g38tSpawn = function (c, id, i, key, at) { var f = c2v2Spawn0.apply(this, arguments); try { if (f && c && !c.gaunt && G38T.FAC[id] && c.k !== 'g39bk') f.lv = c2v2StageLv(c.k); } catch (eL) {} return f; };
function c2v2One3Hp() { return Math.max(1, Math.round(C2V2.HP_ONE3 * (1 + 0.05 * (C2STAGE.street[c2v2Stage()] - 6)))); }
function c2v2Lv(men) { var L = 6; (men || []).forEach(function (f) { if (f && f.crew && c2v2Kind(f.crew)) f.lv = c2v2StageLv(f.crew); else if (f && f.v2amb) f.lv = C2STAGE.street[c2v2Stage()]; L = Math.max(L, f.lv || 6); }); return L; }
function c2v2LvK(men) { return 1 + 0.05 * (c2v2Lv(men) - 6); }
/* per-wave HP / damage for a set of men. role: 'w2' (2-wave group wave) | 'bk2' / 'bk2b' (waves 1 / 2 of a Backup leftover of 4) | 'one3' (one wave of 3) | 'pat3' (patrol of 3) | 'bk3' (Backup leftover of 3) | 'pair' */
function c2v2Num(men, role, crew) { var g = c2v2G(men[0]), n = men.length, c = crew ? c2Crew(crew) : null, hp, dmg = 0;
  if (role === 'w2') { hp = n === 3 ? (c && c.bath ? C2V2.HP3_BATH : C2V2.HP3[g]) : C2V2.HP2[g]; dmg = (C2V2.DMG[g] || {})[n] || 0; }
  else if ((role === 'bk2' || role === 'bk2b') && C2V2.BK2[g]) { hp = C2V2.BK2[g][role === 'bk2' ? 0 : 1]; dmg = (C2V2.DMG[g] || {}).bk || 0; }
  else if (role === 'pat3') { hp = C2V2.HP_PAT3[g] || C2V2.HP_ONE3; }
  else if (role === 'one3' || role === 'bk3' || role === 'bk2' || role === 'bk2b') { hp = n === 3 ? (role === 'bk3' && C2V2.BK3[g] || C2V2.HP_ONE3) : C2V2.HP2[g]; if (role !== 'one3') dmg = (C2V2.DMG[g] || {}).bk || 0; if (role === 'bk3') dmg = (C2V2.DMG[g] || {}).bk || 0; }
  else { var k = c2v2LvK(men); return { toughHp: k > 1 && C2V2.PAIR[g] ? Math.round(C2V2.PAIR[g] * k) : undefined, c2dmg: 0 }; }
  return { toughHp: Math.max(1, Math.round(hp * c2v2LvK(men))), c2dmg: dmg }; }

/* ---- spawning: the original c2Crews spawns patrols + gaunt (groups / standoffs are spawned in by distance) ---- */
function c2v2Track(route, side) { var xs = route.map(function (q) { return q[0]; }), ys = route.map(function (q) { return q[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), o = 23 * side;
  return route.map(function (q) { return [q[0] === x0 ? x0 - o : x1 + o, q[1] === y0 ? y0 - o : y1 + o]; }); }
function c2v2Perim(wp) { var L = 0; for (var i = 0; i < wp.length; i++) { var a = wp[i], b = wp[(i + 1) % wp.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; }
function c2v2Street(c, f, i, start) { var side = i % 2 ? 1 : -1, row = i >> 1, wp = c2v2Track(c.route, side), s0 = start || 0;
  f.wp = wp; f.wi = (s0 + 1) % wp.length; f.g38sp = 46 * c2v2Perim(wp) / c2v2Perim(c.route); f.s.x = wp[s0][0]; f.s.y = wp[s0][1];
  if (row) { f.wi = s0; var a = wp[(s0 + wp.length - 1) % wp.length], b = wp[s0], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, back = Math.min(45, L - 1); f.s.x = b[0] + (a[0] - b[0]) * back / L; f.s.y = b[1] + (a[1] - b[1]) * back / L; }
  f.hx = f.s.x; f.hy = f.s.y; place(f.s, 0); }
function c2v2Lazy(c) { var k = c2v2Kind(c.k); return k === 'group' || k === 'standoff'; }
var c2v2Crews0 = c2Crews;
c2Crews = function () { var held = []; for (var i = C2CREW.length - 1; i >= 0; i--) { var c = C2CREW[i]; if (c2v2Lazy(c) || (c2v2Kind(c.k) === 'street' && c2v2Down(g38tFacOf(c.ids[0])))) { held.unshift(C2CREW[i]); C2CREW.splice(i, 1); } }
  try { c2v2Crews0.apply(this, arguments); } finally { held.forEach(function (c) { C2CREW.push(c); }); }
  W.g39bk = null; W.c2v2Sp = {}; var S = c2S();
  (W.dgF || []).forEach(function (f) { if (!f.crew || f.c2v2) return; f.c2v2 = 1; var c = c2Crew(f.crew); if (!c) return; if (c2v2Kind(c.k) === 'street' && c.route) c2v2Street(c, f, +String(f.key).split('_').pop(), 0); });
  c2v2SpawnTick(true); ev('world:c2v2:crews:' + (W.dgF || []).length); };
function c2v2Calm(f) { var C = W.g38c, B = W.g39bk; return f.st === 'g38' && !f.clashTo && !f.g38x && !(f.stun > 0) && W.dgFight !== f && !(C && g38tMen(C).indexOf(f) >= 0) && !(B && B.trim.indexOf(f) >= 0); }
function c2v2SpawnGroup(c) { var S = c2S(), out = []; if ((SAVE.crewDown || {})['c2_' + c.k]) return out;
  c.ids.forEach(function (id, i) { var key = c.k + '_' + i; if (S.f[key] || (W.dgF || []).some(function (o) { return o.key === key; })) return; var f = g38tSpawn(c, id, i, key); f.c2v2 = 1;
    if (c2v2Kind(c.k) === 'group') { f.v2fix = 1; f.face = null; f.fa = Math.atan2(c.at[1] - f.s.y, c.at[0] - f.s.x) || G38T.FACE[c.face || 'S']; f.s.flip = Math.cos(f.fa) < 0; waddle(f.s, 0, f.fa); } out.push(f); });
  if (out.length) ev('world:c2v2:in:' + c.k + ':' + out.length); return out; }
function c2v2SpawnTick(force) { if (!W.dgF || !c2v2Town() || !c2S().e.genji) return; var r = W.ryo, roam = g38tRoam();
  C2CREW.forEach(function (c) { if (!c2v2Lazy(c)) return; if (c.pre && roam) return; var men = c2v2Men(c.k), d = Math.hypot(r.x - c.at[0], r.y - c.at[1]);
    if (c2v2Kind(c.k) === 'group' && c2v2Down(g38tFacOf(c.ids[0]))) { men.forEach(g38tDrop); return; }
    if (men.length) { if (d > C2V2.DESPAWN_R && men.every(c2v2Calm)) { men.forEach(function (f) { var i = W.dgF.indexOf(f); if (i >= 0) W.dgF.splice(i, 1); if (f.s && f.s.el) f.s.el.remove(); }); ev('world:c2v2:out:' + c.k); } return; }
    if (d < C2V2.SPAWN_R && (force || !visSpawn(c.at[0], c.at[1], 40) || d < 300)) c2v2SpawnGroup(c); }); }

/* ---- respawn: timestamps in SAVE.crewDown['c2_<crew>'] ---- */
function c2v2DownS() { return SAVE.crewDown || (SAVE.crewDown = {}); }
function c2v2Mark(k, why) { var S = c2v2DownS(); S['c2_' + k] = Date.now(); save(); ev('world:c2v2:down:' + k + ':' + why); }
function c2v2Far(c) { var r = W.ryo, bi = 0, bd = -1; c.route.forEach(function (p, i) { var d = Math.hypot(p[0] - r.x, p[1] - r.y); if (d > bd) { bd = d; bi = i; } }); return bi; }
function c2v2Sweep() { var D = SAVE.crewDown; if (!D) return; var r = W.ryo, now = Date.now(), CS = c2S();
  Object.keys(D).forEach(function (kk) { if (!/^c2_/.test(kk)) return; var k = kk.slice(3), c = c2Crew(k); if (!c) { delete D[kk]; return; }
    var kind = c2v2Kind(k), T = kind === 'street' ? C2V2.RESPAWN.street : C2V2.RESPAWN.group; if (now - D[kk] < T * 1000) return;
    var at = kind === 'street' ? c.route[c2v2Far(c)] : c.at; if (Math.hypot(r.x - at[0], r.y - at[1]) < C2V2.AWAY_R || visSpawn(at[0], at[1], 80)) return;
    delete D[kk]; c.ids.forEach(function (id, i) { delete CS.f[k + '_' + i]; });
    if (kind === 'street') { var bi = c2v2Far(c); c.ids.forEach(function (id, i) { var key = k + '_' + i; if (W.dgF.some(function (o) { return o.key === key; })) return; var f = g38tSpawn(c, id, i, key); f.c2v2 = 1; c2v2Street(c, f, i, bi); }); }
    save(); ev('world:c2v2:up:' + k); }); }
/* batch 4's room-entry respawn (c2Respawn clears every p_ flag) must not bring back a crew whose respawn timer is still running */
var c2v2Resp0 = c2Respawn;
c2Respawn = function () { var D = SAVE.crewDown || {}, CS = c2S(), keep = {};
  Object.keys(CS.f).forEach(function (k) { var ck = k.replace(/_\d+$/, ''); if (D['c2_' + ck]) keep[k] = CS.f[k]; });
  var r = c2v2Resp0.apply(this, arguments); Object.keys(keep).forEach(function (k) { CS.f[k] = keep[k]; }); return r; };
/* a win: once every man of a group / patrol is flagged, the crew is down (timestamp) */
function c2v2AfterWin(keys) { var CS = c2S(), seen = {};
  (keys || []).forEach(function (key) { var k = String(key).replace(/_\d+$/, ''); if (seen[k] || !c2v2Kind(k) || c2v2Kind(k) === 'standoff') return; seen[k] = 1; var c = c2Crew(k); if (!c) return;
    if (c.ids.every(function (id, i) { return CS.f[k + '_' + i]; })) c2v2Mark(k, 'win'); }); }

/* ---- sight / pull: fixed men never look; nobody notices while a fight is on; no group pull in the town ---- */
function c2v2HookSee() { if (seeK.c2v2) return; var s0 = seeK; seeK = function (q) { if (q && q.c2 && c2v2Town() && (q.v2fix || c2v2Frozen())) return 0; return s0.apply(this, arguments); }; seeK.c2v2 = 1; if (seeK.c1e === undefined && s0.c1e) seeK.c1e = 1; }
var c2v2Pull0 = groupPull;
groupPull = function (q) { if (q && q.c2 && c2v2Town()) return; return c2v2Pull0.apply(this, arguments); };
var c2v2Alert0 = alertOn;
alertOn = function (q, L, why) { if (q && q.c2 && q.v2fix && why !== 'walkup') return; return c2v2Alert0.apply(this, arguments); };

/* ---- splits + Backup (1 man of a rival group of 4-5) ---- */
function c2v2Order(men) { var r = W.ryo; return men.slice().sort(function (a, b) { return Math.hypot(a.s.x - r.x, a.s.y - r.y) - Math.hypot(b.s.x - r.x, b.s.y - r.y); }); }
function c2v2BackupFac() { var e = c2S().e || {}; if (e.run_fac) return e.run_fac; var A = W.g39ally; return A && c2v2Now() - A.t < C2V2.BK_MS ? A.fac : null; }
function c2v2BackupStart(f, men) { var fac = c2v2BackupFac(), ff = g38tFacOf(f); if (!fac || !ff || fac === ff || (W.g38c && g38tMen(W.g38c).some(function (q) { return q.s && Math.hypot(q.s.x - W.ryo.x, q.s.y - W.ryo.y) < C2V2.SPAWN_R; })) || W.g39bk || men.length < 4 || c2v2Kind(f.crew) !== 'group') return null;
  var r = W.ryo, o = c2v2Order(men).reverse(), trim = o.filter(function (q) { return q !== f; }).slice(0, 1), id = Object.keys(G38T.FAC).find(function (i) { return G38T.FAC[i] === fac; });
  var B = W.g39bk = { fac: fac, trim: trim, men: [], t: 0, ht: 0, crew: f.crew };
  trim.forEach(function (q, j) { var ax = q.s.x - r.x, ay = q.s.y - r.y, al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
    var st = [q.s.x + ax * 420, q.s.y + ay * 420], m = g38tSpawn({ k: 'g39bk', at: st, tr: 0 }, id, 20 + j, 'p_g39bk_' + j, st);
    m.g38x = { home: st.slice() }; m.grp = 'g39bk'; m.g39ally = 1; m.g38sh = 1; m.st = 'g38'; m.face = null; m.clashTo = [q.s.x + ax * 30, q.s.y + ay * 30]; m.clashFa = Math.atan2(-ay, -ax); B.men.push(m);
    q.st = 'g38'; q.path = []; q.clashTo = [q.s.x, q.s.y]; q.clashFa = Math.atan2(ay, ax); });
  ev('world:c2v2:backup:' + fac + ':' + trim.length + ':' + f.crew); return B; }
function c2v2BackupTick(dt) { var B = W.g39bk; if (!B) return; B.ht -= dt;
  if (B.ht <= 0 && !B.done) { B.ht = 0.6 + Math.random() * 0.4; var M = B.trim.concat(B.men).filter(function (q) { return W.dgF.indexOf(q) >= 0; }), q = M[Math.floor(Math.random() * M.length)]; if (q && visible(q.s.x, q.s.y, 160) && typeof hurtPlay === 'function') hurtPlay(q.s, q.id); }
  if (B.done && !B.men.some(function (m) { return W.dgF.indexOf(m) >= 0; })) { W.g39bk = null; ev('world:c2v2:backup:end'); } }
function c2v2BackupEnd(win) { var B = W.g39bk; if (!B || B.done) return; B.done = 1; var S = c2S();
  B.men.forEach(function (m) { m.clashTo = null; m.clashFa = null; });
  B.trim.forEach(function (q) { q.clashTo = null; q.clashFa = null; if (!win || W.dgF.indexOf(q) < 0) return; if (typeof c2Smoke === 'function') c2Smoke(q.s.x, q.s.y); q.s.el.remove(); W.dgF.splice(W.dgF.indexOf(q), 1); S.f[q.key] = 1; });
  save(); ev('world:c2v2:backup:' + (win ? 'win' : 'home')); if (win) c2v2AfterWin(B.trim.map(function (q) { return q.key; })); }
var c2v2Peace0 = gangPeace;
gangPeace = function (f) { if (f && typeof f === 'object' && f.g39ally) return true; return c2v2Peace0(f); };

/* start a crew fight: groups (1 or 2 waves, Backup), patrols (one wave of 2-3). tag = the Fight tag (provokes, free first turn) */
function c2v2Go(f, why) { var c = c2Crew(f.crew), kind = c2v2Kind(f.crew); if (!c || !kind || W.dgFight) return false;
  var men = c2v2Men(f.crew).filter(function (o) { return !(o.stun > 0); }); if (men.indexOf(f) < 0) men.push(f);
  var bk = kind === 'group' ? c2v2BackupStart(f, men) : null; if (bk) men = men.filter(function (o) { return bk.trim.indexOf(o) < 0; });
  var o = c2v2Order(men); if (o.length > 5) o = o.slice(0, 5); var sp = C2V2.SPLIT[o.length] || [Math.min(3, o.length)];
  if (kind !== 'group') sp = [Math.min(3, o.length)];
  var w1 = o.slice(0, sp[0]), w2 = sp[1] ? o.slice(sp[0], sp[0] + sp[1]) : [];
  if (w1.indexOf(f) < 0 && w1.length) { var bump = w1[w1.length - 1]; w1[w1.length - 1] = f; w2 = w2.filter(function (q) { return q !== f; }); w2.unshift(bump); }
  var part = kind === 'group' && !bk && !w2.length && o.length < c.ids.length; /* what is left of a group after a lost / fled wave 2 keeps the wave table */
  var role = bk && w2.length ? 'bk2' : w2.length || part ? 'w2' : bk && w1.length === 3 ? 'bk3' : w1.length === 3 ? (kind === 'street' ? 'pat3' : 'one3') : 'pair', N = c2v2Num(w1, role, f.crew);
  W.c2v2Wv = w2.length ? { crew: f.crew, bk: !!bk } : null;
  W.wavePend = w2.length ? { t: c2v2Now(), grp: w1.slice(), list: W.dgF, cap: Math.min(WAVE.max, 3), next: w2.slice(), inside: !!W.inside, dgm: W.inside && W.inside.id } : null;
  W.dgFight = f; W.path = []; W.ryo.v = 0;
  w1.forEach(function (q) { if (q !== f && q.s && q.s.el) q.s.el.style.visibility = 'hidden'; });
  W.fLv = grpLv(w1); var ids = w1.map(function (q) { return q.id; }), pk = role === 'pair' && typeof c2StreetPack === 'function' ? c2StreetPack(ids, null) : { ids: ids, join: null };
  ev('world:c2v2:fight:' + f.crew + ':' + why + ':' + w1.length + (w2.length ? '+' + w2.length : '') + ':hp' + (N.toughHp || 'pair') + ':dmg' + N.c2dmg + (bk ? ':bk' + bk.trim.length : ''));
  fight(pk.ids, false, { dg: 'c2', dgk: f.key, dgks: w1.map(function (q) { return q.key; }), dgm: W.inside && W.inside.id, c2pos: w1.map(function (q) { return [q.id, q.s.x, q.s.y]; }), toughHp: N.toughHp, c2dmg: N.c2dmg || undefined, joinIn: pk.join || undefined, freeOpen: why === 'tag' && GANG_RULE.ambush === 'freeOpen' ? 1 : 0, g39bk: bk ? 1 : undefined, c2v2: role });
  return true; }
/* wave 2 of a 2-wave group: the table's HP / damage for that wave (called from the wave-2 builder) */
function c2v2W2(ctx2, grp) { var V = W.c2v2Wv; W.c2v2Wv = null; if (!V || !grp || !grp.length || !grp[0].c2) return; var rl = V.bk ? 'bk2b' : 'w2', N = c2v2Num(grp, rl, V.crew); ctx2.toughHp = N.toughHp; if (N.c2dmg) ctx2.c2dmg = N.c2dmg; ctx2.c2v2 = rl;
  ev('world:c2v2:wave2:' + V.crew + ':' + grp.length + ':hp' + N.toughHp + ':dmg' + N.c2dmg); }

/* touch path (dgFrame): crews take over the town touch (whole crew, our split); 'defer' never used */
function c2v2Touch(f, grp, D, I) { if (!(f && f.c2 && f.crew && c2v2Kind(f.crew)) || !c2v2Town() || c2v2Kind(f.crew) === 'standoff') return 0;
  if (c2v2Go(f, 'touch')) return 'defer'; return 0; }

/* ---- walk-up: Ryo or Aoi within 140 px of a hostile group member ---- */
function c2v2WalkUpTick() { if (c2v2Frozen() || W.hid) return; var r = W.ryo, a = W.aoi; if (g38tSafeAt(r.x, r.y)) return;
  if (W.c2v2Grace) { if ((W.dgF || []).some(function (f) { return f.v2fix && f.s && Math.hypot(f.s.x - r.x, f.s.y - r.y) < C2V2.WALKUP + 120; })) return; W.c2v2Grace = 0; ev('world:c2v2:grace:end'); }
  var hit = null; (W.dgF || []).some(function (f) { if (!f.v2fix || !f.s || !f.s.el || f.stun > 0 || gangPeace(f)) return false;
    if (Math.hypot(f.s.x - r.x, f.s.y - r.y) < C2V2.WALKUP || (a && Math.hypot(f.s.x - a.x, f.s.y - a.y) < C2V2.WALKUP)) { hit = f; return true; } return false; });
  if (hit) c2v2Step(hit); }
function c2v2Step(f) { var r = W.ryo, c = c2Crew(f.crew), men = c2v2Men(f.crew); W.c2v2Go = 1; W.busy = true; W.path = []; r.v = 0; if (typeof stickEnd === 'function') stickEnd();
  men.forEach(function (m) { m.fa = Math.atan2(r.y - m.s.y, r.x - m.s.x); m.s.flip = r.x < m.s.x; waddle(m.s, 0, m.fa); bubbleOn(m.s, '!'); });
  AU.play('select', { gain: 0.7 }); ev('world:c2v2:walkup:' + f.crew + ':' + men.length);
  var bn = $('#wban'); bn.innerHTML = '<em>A GANG STEPS OUT!</em><small>' + men.length + ' of them \u00b7 ' + (c && c.z || areaName(r.x, r.y)) + (SAVE.hp < MAXHP ? ' \u00b7 HP ' + SAVE.hp + '/' + MAXHP : '') + '</small>'; bn.className = 'on'; AU.play('cutin', { gain: 0.6 }); ev('world:beat');
  setTimeout(function () { $('#wban').className = ''; W.busy = false; W.c2v2Go = 0; if (W.dgF.indexOf(f) < 0 || W.dlg || W.cut || W.dgFight) return; c2v2Go(f, 'walkup'); }, root.FFF_C2V2_BAN_MS != null ? root.FFF_C2V2_BAN_MS : C2V2.BAN_MS); }

/* ---- ambushes of 2 (spawned on the trigger) ---- */
function c2v2AmbTick() { if (!g38tRoam() || c2v2Frozen() || W.hid || (root.FFF_AMB === false && !root.FFF_FORCE_AMB)) return; var r = W.ryo, now = c2v2Now(); W.c2v2In = W.c2v2In || {}; W.c2v2Arm = W.c2v2Arm || {};
  if (now < (W.c2v2AmbNext || 0)) return;
  for (var i = 0; i < C2V2.AMBS.length; i++) { var A = C2V2.AMBS[i], fac = G38T.FAC[A.id], inside = Math.hypot(r.x - A.at[0], r.y - A.at[1]) < C2V2.AMB.r;
    if (!inside) { W.c2v2In[A.k] = 0; continue; } if (W.c2v2In[A.k]) continue; W.c2v2In[A.k] = 1;
    if ((W.c2v2Arm[A.k] || 0) > now || c2v2Down(fac) || !(g38tHot(fac) || !gangPeace({ c2: 1, crew: A.k, id: A.id })) || g38tSafeAt(r.x, r.y) || g38tNoGo(A.at[0], A.at[1])) continue;
    W.c2v2Arm[A.k] = now + C2V2.AMB.rearm * 1000; var K = typeof gpAmbK === 'function' ? gpAmbK() : 1, hit = root.FFF_FORCE_AMB || Math.random() < Math.min(1, C2V2.AMB.p * K);
    ev('world:c2v2:amb:roll:' + A.k + ':' + (hit ? 1 : 0)); if (!hit) continue;
    W.c2v2AmbNext = now + C2V2.AMB.gap * 1000; c2v2Ambush(A); return; } }
/* v6.5.62: no Ch2 lane jump-out ambushes. Visible door crews, patrols, walk-ups, and story fights stay. */
c2v2AmbTick = function () { return; };
function c2v2Ambush(A) { var r = W.ryo, men = A.pts.map(function (p, i) { var f = g38tSpawn({ k: A.k, at: A.at, tr: 0, z: A.z }, A.id, i, A.k + '_' + i, p); f.c2v2 = 1; f.v2amb = 1; f.st = 'g38'; f.g38x = null; f.fa = Math.atan2(r.y - p[1], r.x - p[0]); waddle(f.s, 0, f.fa); return f; });
  W.g39ambd = 1; W.busy = true; W.path = []; r.v = 0; ev('world:c2v2:ambush:' + A.k + ':' + men.length); AU.play('hit', { gain: 0.5 });
  var bn = $('#wban'); bn.innerHTML = '<em>AMBUSH! A GANG JUMPS OUT!</em><small>' + men.length + ' of them, from ' + A.z + (SAVE.hp < MAXHP ? ' \u00b7 HP ' + SAVE.hp + '/' + MAXHP : '') + '</small>'; bn.className = 'on'; ev('world:beat'); AU.play('cutin', { gain: 0.6 });
  setTimeout(function () { W.g39ambd = 0; $('#wban').className = ''; W.busy = false; var fac = G38T.FAC[A.id]; if (fac && typeof c2GangProvoke === 'function') c2GangProvoke(fac, 'fight');
    var live = men.filter(function (f) { return W.dgF.indexOf(f) >= 0; }); if (!live.length) return; var ids = live.map(function (f) { return f.id; }), pk = typeof c2StreetPack === 'function' ? c2StreetPack(ids, null) : { ids: ids, join: null };
    W.dgFight = live[0]; live.slice(1).forEach(function (f) { f.s.el.style.visibility = 'hidden'; }); W.fLv = grpLv(live);
    var Np = c2v2Num(live, 'pair'); ev('world:c2v2:fight:' + A.k + ':ambush:' + live.length + ':hp' + (Np.toughHp || 'pair') + ':dmg0'); fight(pk.ids, false, { dg: 'c2', dgk: live[0].key, dgks: live.map(function (f) { return f.key; }), dgm: W.inside && W.inside.id, c2pos: live.map(function (f) { return [f.id, f.s.x, f.s.y]; }), toughHp: Np.toughHp, joinIn: pk.join || undefined, c2v2: 'amb' }); }, 1400); }

/* ---- after a fight: Backup end, crew-down marks, ambush men leave, the 6 s freeze ---- */
var c2v2After0 = dgAfter;
dgAfter = function (win, st) { var c = st && st.ctx || {}; var r = c2v2After0.apply(this, arguments);
  try { if (c.dg === 'c2') { var fin = !win || (st && st.escaped) || !c.wave || c.wave.n === 2 || !W.waveQ; W.c2v2FrzT = c2v2Now() + C2V2.FREEZE_MS;
      if (W.g39bk && !W.g39bk.done && fin) c2v2BackupEnd(!!win && !(st && st.escaped));
      if (win && !(st && st.escaped)) c2v2AfterWin(c.dgks || [c.dgk]); else W.c2v2Grace = 1; /* lost / fled: no group walk-up until Ryo has left them (260 px) */
      if (fin) { var CS = c2S(); (W.dgF || []).filter(function (f) { return f.v2amb; }).forEach(function (f) { g38tDrop(f); }); Object.keys(CS.f).forEach(function (k) { if (/^p_amb_/.test(k)) delete CS.f[k]; }); W.c2v2Wv = null; } } } catch (eA) { ev('world:c2v2:err:after:' + (eA && eA.message)); }
  return r; };
var c2v2Back0 = c2BackX;
c2BackX = function (win, st) { c2v2Back0(win, st); var c = st && st.ctx || {}; if (c.g38clash && win && !(st && st.escaped)) { W.g39ally = { fac: c.g38clash.backed, t: c2v2Now() }; ev('world:c2v2:ally:' + c.g38clash.backed); } };

/* ---- Fight tags: crews take our path (provoke first, free first turn as before); no Fight tag on Backup men ---- */
var c2v2Tags0 = c2Tags;
c2Tags = function (id, D) { var out = c2v2Tags0(id, D); if (c2Room() !== 'town') return out;
  return out.filter(function (t) { if (typeof t.key !== 'string' || t.key.indexOf('c2_town:gf:') !== 0) return true; var k = t.key.slice(11), f = (W.dgF || []).find(function (o) { return o.key === k; });
    if (!f) return true; if (f.g39ally) return false; var kind = c2v2Kind(f.crew); if (kind && kind !== 'standoff') t.fn = function () { if (W.dgFight || W.busy) return; var fac = g38tFacOf(f); if (fac && g38tRoam()) c2GangProvoke(fac, 'fight'); ev('world:c2:disguise:fight:' + f.id); c2v2Go(f, 'tag'); }; return true; }); };

/* ---- clashes: 3 v 3 (2 extra men a side); the join fights one wave of 3 at 14 HP ---- */
g38tMen = function (C) { return [C.A, C.Z, C.xa, C.xz, C.xa2, C.xz2].filter(function (f) { return f && W.dgF.indexOf(f) >= 0; }); };
g38tSide = function (C, f) { return f === C.A || f === C.xa || f === C.xa2 ? 'A' : 'Z'; };
var c2v2Tick0 = g38tClashTick;
g38tClashTick = function (dt) { var C = W.g38c; if (!C) return;
  if (C.ph === 'home') { C.t += dt; var X = [C.xa, C.xz, C.xa2, C.xz2], busy = X.some(function (x) { return x && W.dgF.indexOf(x) >= 0; });
    if (!busy || C.t > 60) { X.forEach(function (x) { if (x && W.dgF.indexOf(x) >= 0 && x.st === 'g38') g38tDrop(x); }); g38tEnd(C, 'done'); } return; }
  var ph0 = C.ph; c2v2Tick0(dt); if (W.g38c !== C) { [C.xa2, C.xz2].forEach(function (x) { if (x && W.dgF.indexOf(x) >= 0 && x.st === 'g38') g38tDrop(x); }); return; }
  if (ph0 === 'call' && C.ph === 'gather' && !C.x2) { C.x2 = 1; var B = G38T.BORDER[C.b], ux = Math.cos(C.faA), uy = Math.sin(C.faA), vx = -uy, vy = ux, cx = B.at[0], cy = B.at[1];
    var sa2 = [B.sa[0] + vx * 34, B.sa[1] + vy * 34], sb2 = [B.sb[0] + vx * 34, B.sb[1] + vy * 34];
    C.xa2 = g38tSpawn(g38tCrewOf(C.A), C.A.id, 10, 'p_g38x_' + C.b + '_a2', sa2); C.xz2 = g38tSpawn(g38tCrewOf(C.Z), C.Z.id, 10, 'p_g38x_' + C.b + '_b2', sb2);
    [C.xa2, C.xz2].forEach(function (x, j) { x.g38x = { home: (j ? sb2 : sa2).slice() }; x.grp = (j ? C.Z : C.A).grp; x.g38sh = 1; x.st = 'g38'; x.face = null; });
    function at(sg, k) { return [cx + sg * ux * 24 + vx * 44 * k, cy + sg * uy * 24 + vy * 44 * k]; }
    C.A.clashTo = at(-1, 0); C.xa.clashTo = at(-1, -1); C.xa2.clashTo = at(-1, 1); C.Z.clashTo = at(1, 0); C.xz.clashTo = at(1, -1); C.xz2.clashTo = at(1, 1);
    C.xa2.clashFa = C.faA; C.xz2.clashFa = C.faZ;
    if (g38tHot(G38T.FAC[C.A.id]) && g38tHot(G38T.FAC[C.Z.id])) { var g = 'g38c_' + C.b + '_mix'; g38tMen(C).forEach(function (f) { f.grp = g; }); }
    ev('world:c2v2:clash3:' + C.b + ':' + g38tMen(C).length); } };
var c2v2End0 = g38tEnd;
g38tEnd = function (C, why) { g38tMen(C).forEach(function (f) { if (/^g38c_/.test(String(f.grp))) { var c = c2Crew(f.crew); f.grp = c ? c.k : f.crew; } }); return c2v2End0(C, why); };

/* the wave-2 banner's gang word */
root.FFF_WAVE_WORD = function (g) { if (!(typeof chN === 'function' && chN() === 2) || !g || !g.length) return null; var cnt = {}, best = null;
  g.forEach(function (s) { var id = String(s && (s.ch || s.id) || '').replace(/g$/, ''), fac = G38T.FAC[id]; if (fac) { cnt[fac] = (cnt[fac] | 0) + 1; if (!best || cnt[fac] > cnt[best]) best = fac; } });
  if (!best) return null; var w = C2V2.WORD[best]; return g.length + ' MORE ' + (g.length > 1 ? w[1] : w[0]) + ' SAW YOU'; };

/* ---- per frame (town only) ---- */
var c2v2Frame0 = c2Frame;
c2Frame = function (dt) { c2v2HookSee();
  try { if (c2v2Town() && W.dgF) { var nw = c2v2Now(), rr = W.ryo, jump = Math.hypot(rr.x - (W.c2v2rx || 0), rr.y - (W.c2v2ry || 0)) > 240; if (jump || !(nw - (W.c2v2acc || 0) < 500)) { W.c2v2acc = nw; W.c2v2rx = rr.x; W.c2v2ry = rr.y; c2v2SpawnTick(false); c2v2Sweep(); } } } catch (e8) { ev('world:c2v2:err:' + (e8 && e8.message)); }
  var r = c2v2Frame0.apply(this, arguments);
  try { if (c2v2Town() && W.dgF) { c2v2BackupTick(dt); c2v2WalkUpTick(); c2v2AmbTick(); } } catch (e9) { ev('world:c2v2:err:' + (e9 && e9.message)); }
  return r; };
root.FFF_C2V2 = { C: C2V2, stage: c2v2Stage, stageLv: c2v2StageLv, num: c2v2Num, go: c2v2Go, frozen: c2v2Frozen, sweep: c2v2Sweep, spawnTick: c2v2SpawnTick, ambush: c2v2Ambush, kind: c2v2Kind };

/* v6.5.40 Ch1 bond+fog (Ernest 12:04 AM EST Nov 21): the Bond tip names only the locked path;
 * Aoi's after-nurse flood line is a comment-box hint when walking into locked energy the wrong way. */
function bondPathLabel() {
  try {
    var p = (STORY && STORY.bond && typeof SAVE !== 'undefined') ? STORY.bond(SAVE).path : null;
    var names = { fierce: 'Fierce', strategic: 'Strategic', balanced: 'Compassionate' };
    return (p && names[p]) || null;
  } catch (eB) { return null; }
}
function bondHelpBody() {
  var name = bondPathLabel();
  var mid = name
    ? 'locked Ryo\u2019s <b>path</b>, <b>' + name + '</b>, for the whole game'
    : 'locked Ryo\u2019s <b>path</b> for the whole game';
  return '<p>Ryo and Aoi share one <b>Bond</b>. Your courtyard answer ' + mid
    + ': it decides both specials, Ryo\u2019s and Aoi\u2019s.</p>'
    + '<p>Every win and every one of Aoi\u2019s calls adds <b>Bond XP</b> to the whole party. Answers that fit your path give the most. Enemies weaker than you give less.</p>'
    + '<p>Your level and XP bar: <b>Menu \u2192 Player \u2192 Bond</b>.</p>'
    + (typeof mxCh === 'function' && mxCh() >= 2 ? '<p>Once you reach them, <b>Bond Moments</b> in the same tab list the big calls you and Aoi made, and what each one changed.</p>' : ''); /* menu-fixes 1: Codex carries the Bond Moments list (shown only from Chapter 2) */
}

var FOG_HINT_COOL = 20000;
var FOG_HINT_PLACES = {
  mb_lib: 'the library',
  mb_art: 'the Art & Music Wing',
  mb_cafe: 'the cafeteria',
  mb_field: 'the sports storehouse'
};
function fogHintDest() {
  if (typeof nextRelay !== 'function') return null;
  if (typeof nurseDone === 'function' && !nurseDone()) return null;
  if (typeof dgOn === 'function' && !dgOn()) return null;
  var n = nextRelay();
  if (!n) return null;
  if (typeof baseUnlocked === 'function' && !baseUnlocked(n.id)) return null;
  var door = (typeof FLANK_DEF !== 'undefined' && FLANK_DEF[n.id] && FLANK_DEF[n.id].door) || [n.x, n.y];
  var place = FOG_HINT_PLACES[n.id] || ((n.b && String(n.b)) ? ('the ' + String(n.b).replace(/^The\s+/i, '').toLowerCase()) : 'the next building');
  return { id: n.id, x: door[0], y: door[1], place: place };
}
function fogHintDir(from, dest) {
  var dx = dest.x - from.x, dy = dest.y - from.y;
  if (!dx && !dy) return '';
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'West' : 'East';
  return dy < 0 ? 'North' : 'South';
}
function fogHintLine() {
  var r = W && W.ryo, dest = fogHintDest();
  if (!r || !dest) return null;
  var dir = fogHintDir(r, dest);
  var line = 'Everything else is flooding... ' + dest.place + '\u2019s still clear.';
  return dir ? (line + ' ' + dir + '.') : line;
}
function fogHeading(r) {
  var hx, hy;
  if (W.path && W.path.length) { hx = W.path[0][0] - r.x; hy = W.path[0][1] - r.y; }
  else { hx = r.x - (W._fogHX != null ? W._fogHX : r.x); hy = r.y - (W._fogHY != null ? W._fogHY : r.y); }
  return { hx: hx, hy: hy, len: Math.hypot(hx, hy) };
}
function fogCosTo(r, x, y, h) {
  var dx = x - r.x, dy = y - r.y, len = Math.hypot(dx, dy);
  if (!h || h.len < 0.4 || len < 1) return 0;
  return (h.hx * dx + h.hy * dy) / (h.len * len);
}
function fogSrcXY(src) {
  if (!src) return null;
  if (src.k === 'gym') return { x: (typeof GYM !== 'undefined' && GYM && GYM.x) || 1470, y: (typeof GYM !== 'undefined' && GYM && GYM.y) || 930 };
  if (typeof FLANK_DEF !== 'undefined' && FLANK_DEF[src.k] && FLANK_DEF[src.k].door) return { x: FLANK_DEF[src.k].door[0], y: FLANK_DEF[src.k].door[1] };
  return null;
}
function fogCommentBusy() {
  var box = document.getElementById('wcomment');
  return !!(box && (box.classList.contains('on') || box.classList.contains('go')) && box.innerHTML);
}
function fogHintTick() {
  try {
    if (!W || !W.ryo) return;
    if (SAVE.ch1 || SAVE.gouki || W.inside || W.cut || W.dlg || W.busy || W.lying || W.fading || W.energyKo) {
      if (W && W.ryo) { W._fogHX = W.ryo.x; W._fogHY = W.ryo.y; }
      return;
    }
    var srcFn = (root.FFF_T37 && FFF_T37.energySrc) || (typeof energySrc === 'function' ? energySrc : null);
    var stFn = (root.FFF_T37 && FFF_T37.energyStageOf) || (typeof energyStageOf === 'function' ? energyStageOf : null);
    var src = srcFn ? srcFn() : null;
    var st = (src && stFn) ? stFn(src) : 0;
    if (st <= 0 || !src) {
      W._fogHintIn = 0;
      W._fogHX = W.ryo.x; W._fogHY = W.ryo.y;
      return;
    }
    var dest = fogHintDest();
    var h = fogHeading(W.ryo);
    var into = false, towardDest = false;
    var at = fogSrcXY(src);
    if (at && h.len >= 0.4) into = fogCosTo(W.ryo, at.x, at.y, h) > 0.15;
    if (dest && h.len >= 0.4) towardDest = fogCosTo(W.ryo, dest.x, dest.y, h) >= 0.5;
    if (st >= 1 && into && dest && !towardDest && !(typeof fogTowardSide === 'function' && fogTowardSide(h))) {
      var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!(W._fogHintIn) && !(W._fogHintAt && (now - W._fogHintAt) < FOG_HINT_COOL) && !fogCommentBusy()) {
        var line = fogHintLine();
        var say = (typeof root.comment === 'function') ? root.comment : (typeof comment === 'function' ? comment : null);
        if (line && say) {
          W._fogHintAt = now;
          W._fogHintIn = 1;
          say([['aoi', line]]);
          ev('world:foghint:' + (src.k || 'fog') + ':' + dest.id);
          if (root.FFF_BONDFOG) root.FFF_BONDFOG.last = { line: line, src: src.k, dest: dest.id, dir: fogHintDir(W.ryo, dest), t: now };
        }
      }
    }
    W._fogHX = W.ryo.x; W._fogHY = W.ryo.y;
  } catch (eF) {}
}

root.bondHelpBody = bondHelpBody;
root.bondPathLabel = bondPathLabel;
root.FFF_BONDFOG = {
  bondHelpBody: bondHelpBody,
  bondPathLabel: bondPathLabel,
  fogHintTick: fogHintTick,
  fogHintLine: fogHintLine,
  fogHintDest: fogHintDest,
  fogHintDir: fogHintDir,
  COOL: FOG_HINT_COOL,
  last: null
};

(function wrapEnergyTick() {
  var prev = energyTick;
  energyTick = function () {
    prev.apply(this, arguments);
    fogHintTick();
  };
  if (root.FFF_T37) root.FFF_T37.energyTick = energyTick;
})();
/* v6.5.40 batch 7: kit_open (C3) + ginger_pick (G6) */
if (!root.ASSETS) root.ASSETS = {};
if (!root.ASSETS.snd) root.ASSETS.snd = {};
root.ASSETS.snd['kit_open'] = 'data:audio/mpeg;base64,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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqkxBTUUzLjEwMP/7osQEg8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=';
root.ASSETS.snd['ginger_pick'] = 'data:audio/mpeg;base64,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2F9+ttP627l4nlp0lTF4vnCs1JxJLxTLpcO1itS8zbNp8zarSZDOD9SZEkrF0UiYKyQWygWlrTD8R8YnSVInbY3K2ZghhYXoj4xKxdKReL4QWMKVqFBWWWUKCBo5Gslhk1n///kasFDAwglMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBV//ugxAUDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAw//uixASDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';
