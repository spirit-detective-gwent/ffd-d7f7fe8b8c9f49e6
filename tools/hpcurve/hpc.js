/* v6.5.68 FFF_HPC: the Chapter 2 HP curve + the solo "posts" in the bathhouse and the one-room bases (Erik t807u).
 * 1. ONE table drives every Ch2 fight (street crews, patrols, ambushes, clashes, random street events, scripted quests, base guards,
 *    doormen / lieutenants / base bosses, Ban, Kagero). Columns by role: solo / pair / trio (by the fight's size) / Lt (named lieutenant)
 *    / boss (base sub-boss). Level = 5 + rival seals taken (cap 9); the roof is 10. Kagero 74, Ban's tower rematch 72.
 *    Difficulty: one explicit table per setting (HPC.TD: Weaker / Normal / Stronger / Strongest, t815u); the engine's foeStrength still scales enemy damage.
 *    How: UI.startMatch is wrapped; for a Ch2 fight story.hp becomes a per-man array (newGroup takes an array, engine patch), the round-3
 *    "join in" man gets J.hp (dueJoin patch). This replaces Ch1's GROUP3_HP = 6 fall-through, the 35 / 34 twin pairs and the C2V2 numbers
 *    (c2v2Num keeps only its damage step; toughHp now always comes from here). Ch1 / Ch3 / spars are untouched.
 *    hotelambush (FFF_HA) sets ctx.hpFoes for Kaneda's door trio; this module consumes ctx.hpFoes (same name) and replaces it with the
 *    table, so HA's after-the-fact HP write never runs (merge: drop HA.doorHp + its startMatch hp block, keep HA.n / HA.fit / the count).
 * 2. Posts: solo men at fixed spots, each with a distracted pose (smoke / phone / snack / music) and a facing cone, a glance round every
 *    few seconds. From behind (outside the cone) = the ambush; seen = that one man comes at you. No pairs: every post is its own group.
 *    The pose art, cone, sight and glance code is the stealth branch's (GGD-138, FFF_SK sk.js) under the same names and CSS classes;
 *    on merge keep ONE copy (see tools/hpcurve/MERGE.md). Timing rides c2Frame at 10 Hz (no new loops).
 * All wrappers; the only engine edits are the two 1-line patches above (inject.py). */
(function (root) {
  try {
  if (typeof fight !== 'function' || typeof c2S !== 'function' || typeof chN !== 'function' || !root.FFF_UI) { try { ev('world:hpc:skip'); } catch (e0) {} return; }
  var HPC = root.FFF_HPC = { v: 1, last: null, n: 0, spots: 0, backs: 0, posts: [] };
  /* ---------------- 1. the table ---------------- */
  var T = HPC.T = { 5: [24, 16, 12, 40, 50], 6: [26, 18, 14, 44, 54], 7: [28, 20, 16, 48, 58], 8: [30, 22, 18, 52, 62], 9: [32, 24, 20, 56, 66], 10: [34, 26, 22, 60, 70] };
  /* one explicit table per Difficulty (Erik t815u): Normal = the approved curve; Weaker ~0.67x, Stronger ~1.2x, Strongest ~1.4x, even numbers.
   * Keys are ST.set.foeStr: weak = Weaker, normal = Normal, strong = Stronger, max = Strongest. sp = [Kagero, Ban rematch]. */
  var TD = HPC.TD = {
    weak: { 5: [16, 10, 8, 26, 34], 6: [18, 12, 10, 30, 36], 7: [18, 14, 10, 32, 38], 8: [20, 14, 12, 34, 42], 9: [22, 16, 14, 38, 44], 10: [22, 18, 14, 40, 46], sp: [50, 48] },
    normal: Object.assign({ sp: [74, 72] }, T),
    strong: { 5: [28, 20, 14, 48, 60], 6: [32, 22, 16, 52, 64], 7: [34, 24, 20, 58, 70], 8: [36, 26, 22, 62, 74], 9: [38, 28, 24, 68, 80], 10: [40, 32, 26, 72, 84], sp: [88, 86] },
    max: { 5: [34, 22, 16, 56, 70], 6: [36, 26, 20, 62, 76], 7: [40, 28, 22, 68, 82], 8: [42, 30, 26, 72, 86], 9: [44, 34, 28, 78, 92], 10: [48, 36, 30, 84, 98], sp: [104, 100] } };
  var COL = HPC.COL = { solo: 0, pair: 1, trio: 2, lt: 3, boss: 4 };
  HPC.KAGERO = 74; HPC.BAN_RE = 72; /* Normal; see TD.*.sp */
  var LT = HPC.LT = { c2_doorman: 1, nq_kaji: 1, nq_sada: 1, chinpira1: 1, bouncer: 1, enforcer: 1 };
  var NOCTX = ['c2spar', 'matspar', 'c2sparr', 'tut'];
  function seals() { try { return c2Seals() | 0; } catch (e) { return 0; } }
  HPC.lv = function (ctx) { if (root.FFF_HPC_LV != null) return root.FFF_HPC_LV | 0; if (ctx && (ctx.c2boss || ctx.c2lm === 'roof')) return 10; return Math.min(9, 5 + seals()); };
  function CH() { try { return root.ENGINE.chars() || {}; } catch (e) { return {}; } }
  function baseId(id) { id = String(id || ''); var C = CH(); return /g$/.test(id) && C[id.slice(0, -1)] ? id.slice(0, -1) : id; }
  HPC.baseId = baseId;
  HPC.role = function (id, n, ctx) { var b = baseId(id); ctx = ctx || {};
    if (b === 'c2_boss') return 'kagero';
    if (b === 'enforcer' && ctx.c2ban) return 'banre';
    if (/^mb2_/.test(b) || (ctx.mini && baseId(ctx.mini) === b)) return 'boss';
    if (LT[b] || (ctx.j6nm && n === 1)) return 'lt';
    return n >= 3 ? 'trio' : n === 2 ? 'pair' : 'solo'; };
  function dk() { var u = root.FFF_UI, k = (u && u.ST && u.ST.set && u.ST.set.foeStr) || 'normal'; return TD[k] ? k : 'normal'; }
  HPC.diff = dk;
  /* role -> HP at a level on a Difficulty (default: the current setting) */
  HPC.hpOf = function (role, lv, d) { var D = TD[d || dk()]; if (role === 'kagero') return D.sp[0]; if (role === 'banre') return D.sp[1]; return D[Math.max(5, Math.min(10, lv | 0))][COL[role]]; };
  function mul() { return 1; } /* HP no longer rides foeMul (explicit tables); the engine's foeStrength still scales enemy damage */
  HPC.mul = mul;
  /* which fights: Chapter 2, a world fight (dg 'c2' / the s2 / j6 quest fights), not a spar, lesson spar or the tutorial, not Gouki */
  HPC.covered = function (story) { try {
    if (!story || story.boss || !story.foes || !story.foes.length || chN() !== 2) return false; var c = story.ctx || {};
    for (var i = 0; i < NOCTX.length; i++) if (c[NOCTX[i]]) return false;
    return c.dg === 'c2' || !!c.s2 || !!c.j6k; } catch (e) { return false; } };
  HPC.plan = function (story) { var c = story.ctx || {}, f = story.foes, n = f.length, lv = HPC.lv(c), roles = f.map(function (id) { return HPC.role(id, n, c); });
    return { lv: lv, roles: roles, hp: roles.map(function (r) { return HPC.hpOf(r, lv); }), n: n }; };
  var U = root.FFF_UI;
  if (U && typeof U.startMatch === 'function') { var sm0 = U.startMatch; U.startMatch = function (me, story) {
      try { if (HPC.covered(story)) { var P = HPC.plan(story), c = story.ctx || (story.ctx = {});
          story.hp = P.hp.slice(); story.hpcHp = P.hp.slice(); if (c.hpFoes) { HPC.haOverride = (HPC.haOverride | 0) + 1; delete c.hpFoes; } c.toughHp = undefined;
          if (c.joinIn) { var jn = P.n + 1, jr = HPC.role(c.joinIn.id, jn, {}), jh = HPC.hpOf(jr === 'lt' ? 'lt' : jn >= 3 ? 'trio' : 'pair', P.lv); c.joinIn = Object.assign({}, c.joinIn, { hp: jh }); }
          HPC.n++; HPC.last = { lv: P.lv, roles: P.roles, hp: P.hp, diff: dk(), foes: story.foes.slice(), dgk: c.dgk || null, join: c.joinIn ? c.joinIn.hp : null };
          ev('world:hpc:fight:' + (c.dgk || '?') + ':L' + P.lv + ':' + P.roles.join('-') + ':' + P.hp.join('-') + ':' + dk()); } } catch (e) { try { ev('world:hpc:err:sm:' + (e && e.message)); } catch (e1) {} }
      var r = sm0.apply(this, arguments);
      /* foeStrength just scaled HP by foeMul: put back the explicit table value (the ambush cut on top), like HA's hpFoes write */
      try { var hp = story && story.hpcHp, b = U.ST && U.ST.b; if (hp && b && b.grp) { var AM = story.ctx && story.ctx.amb;
          b.grp.forEach(function (s, i) { if (!hp[i]) return; s.max = hp[i]; s.hp = AM && AM.k ? Math.max(1, Math.round(hp[i] * AM.k)) : hp[i]; });
          if (typeof U.render === 'function') try { U.render(false); } catch (eR) {} } } catch (e2) { try { ev('world:hpc:err:hp:' + (e2 && e2.message)); } catch (e3) {} }
      return r; }; }
  /* the old sources are gone: C2V2 keeps its damage step only, the clash 3-pack uses the table's level, f.lv follows the same level */
  if (typeof c2v2Num === 'function') { var nm0 = c2v2Num; c2v2Num = function (men) { var r = nm0.apply(this, arguments) || {}; return { toughHp: undefined, c2dmg: r.c2dmg || 0 }; }; }
  if (typeof c2v2One3Hp === 'function') c2v2One3Hp = function () { return HPC.hpOf('trio', HPC.lv()); };
  if (typeof C2STAGE === 'object') { C2STAGE.street = [5, 5, 6, 7, 8]; C2STAGE.door = [5, 5, 6, 7, 8]; }
  if (typeof c2v2StageLv === 'function') c2v2StageLv = function () { return HPC.lv(); };

  /* ---------------- 2. posts ---------------- */
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  /* room -> posts. key: the save flag (c2S().f) set when he is down. Wing posts nq_u_* / nq_k_* keep the NQ keys (Tome / the corridor gate read them). */
  var P = HPC.P = {
    sento: [ /* bath side: genkan, changing room, bath hall, steam corridor. The boiler room (Goda) stays quiet. */
      { id: 'c2_hustler', x: 560, y: 1150, fa: U_, pose: 'phone' },
      { id: 'c2_hustler', x: 950, y: 1080, fa: R_, pose: 'music' },
      { id: 'c2_suit', x: 1440, y: 1110, fa: L_, pose: 'phone' },
      { id: 'c2_hustler', x: 1880, y: 1250, fa: U_, pose: 'smoke' },
      { id: 'c2_hustler', x: 2100, y: 760, fa: L_, pose: 'snack' },
      { id: 'c2_suit', x: 1180, y: 460, fa: L_, pose: 'music' },
      { id: 'c2_hustler', x: 900, y: 720, fa: R_, pose: 'smoke' } ],
    sentoU: [ /* staff side: laundry, staff kitchen (the old pair, split), storeroom */
      { key: 'hcp_u_2', id: 'c2_hustler', x: 220, y: 1112, fa: U_, pose: 'smoke' },
      { key: 'hcp_u_3', id: 'c2_suit', x: 880, y: 1000, fa: R_, pose: 'music' },
      { key: 'nq_u_0', id: 'c2_hustler', x: 1450, y: 1150, fa: R_, pose: 'snack' },
      { key: 'nq_u_1', id: 'c2_hustler', x: 2170, y: 1030, fa: U_, pose: 'phone' },
      { key: 'hcp_u_4', id: 'c2_hustler', x: 2240, y: 590, fa: U_, pose: 'music' },
      { key: 'hcp_u_5', id: 'c2_suit', x: 1500, y: 500, fa: D_, pose: 'smoke' } ],
    sentoK: [ /* upstairs: tatami room, Kaneda in the corridor gap (split from his Hustler), trophy room. Altar + deck stay quiet. */
      { key: 'nq_k_1', id: 'c2_doorman', x: 1760, y: 880, fa: D_, pose: 'smoke' },
      { key: 'nq_k_0', id: 'c2_hustler', x: 1400, y: 1150, fa: U_, pose: 'phone' },
      { key: 'hcp_k_2', id: 'c2_hustler', x: 540, y: 1040, fa: D_, pose: 'snack' },
      { key: 'hcp_k_3', id: 'c2_suit', x: 1420, y: 540, fa: R_, pose: 'music' } ],
    arcade: [
      { id: 'c2_hustler', x: 250, y: 250, fa: R_, pose: 'smoke' }, { id: 'c2_punk', x: 1100, y: 400, fa: U_, pose: 'phone' },
      { id: 'c2_hustler', x: 220, y: 820, fa: R_, pose: 'snack' }, { id: 'c2_punk', x: 1130, y: 800, fa: L_, pose: 'music' } ],
    game: [
      { id: 'c2_punk', x: 180, y: 250, fa: R_, pose: 'phone' }, { id: 'c2_suit', x: 1120, y: 260, fa: L_, pose: 'smoke' },
      { id: 'c2_punk', x: 220, y: 800, fa: R_, pose: 'music' }, { id: 'c2_suit', x: 1100, y: 790, fa: L_, pose: 'snack' } ],
    depot: [
      { id: 'c2_boso', x: 1100, y: 230, fa: D_, pose: 'smoke' }, { id: 'c2_suit', x: 150, y: 420, fa: R_, pose: 'phone' },
      { id: 'c2_boso', x: 1120, y: 700, fa: L_, pose: 'music' }, { id: 'c2_suit', x: 170, y: 780, fa: R_, pose: 'snack' } ] };
  var WING = HPC.WING = { sentoU: 1, sentoK: 1 };
  /* the landmark rooms: the bath side's 3 patrols become posts 0-2 (+4 more); the bases keep their 2 patrols (0-1) and get posts 2-5 */
  (function () { if (typeof C2LM !== 'object') return;
    if (C2LM.sento) C2LM.sento.guards = P.sento.map(function (p) { return [p.id, p.x, p.y, 0]; });
    ['arcade', 'game', 'depot'].forEach(function (k) { var L = C2LM[k]; if (!L) return; var g0 = L.guards.slice(0, 2); P[k] = [null, null].concat(P[k]); L.guards = g0.concat(P[k].slice(2).map(function (p) { return [p.id, p.x, p.y, 0]; })); }); })();
  HPC.wingOwn = function (k) { return !!WING[k]; };
  HPC.count = function () { var o = {}; Object.keys(P).forEach(function (k) { o[k] = P[k].filter(Boolean).length; }); return o; };
  /* sight per pose (stealth's SK.V; interiors reach VK x further) */
  var V = HPC.V = { smoke: { a: 55, r: 120 }, phone: { a: 38, r: 92 }, snack: { a: 45, r: 104 }, music: { a: 50, r: 110 }, glance: { a: 80, r: 34 }, spot: 0.6, touch: 40 }, VK = HPC.VK = 1.5;
  function now() { return performance.now(); }
  function rk() { try { return c2Room(); } catch (e) { return null; } }
  function busyW() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.c2v2Go); }
  function live(f) { return !!(f && f.s && f.s.el && f.s.el.isConnected && !f.gone && !f.downed && (W.dgF || []).indexOf(f) >= 0); }
  function rowOf(fa) { var c = Math.cos(fa), s = Math.sin(fa); return Math.abs(c) >= Math.abs(s) * 0.9 ? (c < 0 ? 1 : 2) : (s > 0 ? 0 : 3); }
  function seed(k) { var h = 2166136261; String(k).split('').forEach(function (c) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }); h ^= h >>> 13; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 16; return ((h >>> 0) % 10007) / 10007; } /* t854u: unsigned, so it is 0..1 (it could go negative) */
  function angDf(a, b) { var d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }
  /* ---- sheets (as sk.js): the idle under another name so waddle never repaints a posed man; the street-act smoke row ---- */
  function idleSheet(s) { var id = String(s.src || '').replace(/_map$/, '').replace(/_cw$/, ''), a = id + '_skI';
    if (!IMG[a] && IMG[id + '_idle']) { IMG[a] = IMG[id + '_idle']; SHC[a] = SHC[id + '_idle'] || 4; try { if (typeof SHR !== 'undefined') SHR[a] = SHR[id + '_idle'] || 4; } catch (e) {} }
    return IMG[a] ? a : null; }
  function actSheet(id, s) { var k = id === 'c2_punk' ? 'c2x_act_' + String((s && s.ykv) || 'c2_punkY1').replace('c2_punk', 'punk') : id === 'c2_hustler' ? 'c2x_act_hustlerY' : 'c2x_act_' + ({ c2_boso: 'boso', c2_suit: 'suit' }[id] || 'x');
    if (!IMG[k]) return null; if (!SHC[k]) SHC[k] = 4; try { if (typeof SHR !== 'undefined' && !SHR[k]) SHR[k] = 5; } catch (e) {}
    if (!HPC.pre) HPC.pre = {}; if (!HPC.pre[k]) { var im = new Image(); im.decoding = 'async'; im.src = IMG[k]; HPC.pre[k] = im; } return k; }
  var SMF = [3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3], SMMS = 340, PUFF_AT = 16, DRAG = [11, 14];
  function el(cls, parent, txt) { var e = document.createElement('i'); e.className = cls; if (txt) e.textContent = txt; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; }
  function kids(s) { if (s && s.el) s.el.querySelectorAll('.skov').forEach(function (n) { n.remove(); }); }
  function hunch(s, dir, on1) { s.sq = !on1 ? '' : dir === 2 ? 'skewX(-5deg) scaleY(.975)' : dir === 1 ? 'skewX(5deg) scaleY(.975)' : 'scaleY(.965)'; try { place(s, 0); } catch (e) {} }
  function poseOn(f, look) { var s = f.s, p = f.skPost, pose = p.pose, dir = rowOf(look); if (!s || !s.el || !pose) return;
    s.el.style.transformOrigin = '50% 100%'; s.el.dataset.skp = pose; s.el.dataset.skd = dir; s.hpFa = null;
    var k0 = pose === 'smoke' && dir === 0 ? actSheet(f.id, s) : null; if (k0) { var k = k0; if (k) { celLoop(s, k, 0, { ms: SMMS, frames: SMF, restart: 1 }); s.loop.t0 = now() - seed(f.key) * SMF.length * SMMS; s.skPi = -1; }
      if (!s.el.querySelector('.skemb')) el('skov skemb', s.el); hunch(s, dir, 0); return; }
    var id = idleSheet(s); if (id) celLoop(s, id, dir, { ms: 330, restart: !s.loop || s.loop.sh !== id || s.loop.row !== dir });
    if (pose === 'smoke') { if (!s.el.querySelector('.skemb')) el('skov skemb on', s.el); hunch(s, dir, 0); }
    else if (pose === 'phone') { if (!s.el.querySelector('.skph')) { var ph = el('skov skph', s.el); el('', ph); el('skov skfg', s.el); } hunch(s, dir, 1); }
    else if (pose === 'snack') { if (!s.el.querySelector('.sksn')) { el('skov sksn', s.el); el('skov skbag', s.el); } hunch(s, dir, 1); }
    else if (pose === 'music') { if (!s.el.querySelector('.skeb')) { el('skov skeb l', s.el); el('skov skeb r', s.el); el('skov skwire', s.el); } hunch(s, dir, 0); }
    else hunch(s, dir, 0); }
  function poseOff(f, look) { var s = f.s; if (!s || !s.el) return; s.el.classList.add('skglance'); var id = idleSheet(s); if (id) celLoop(s, id, rowOf(look), { ms: 330, restart: 1 }); s.el.dataset.skd = rowOf(look); s.sq = ''; try { place(s, 0); } catch (e) {} }
  /* ---- the cone on the floor ---- */
  function sight(f) { var p = f.skPost, v = V[p.pose] || V.smoke, g = f.skG && f.skG.st > 0; return { a: (g ? V.glance.a : v.a) * PI / 180, r: (v.r + (g ? V.glance.r : 0)) * VK, ad: g ? V.glance.a : v.a }; }
  function coneEl(f) { var c = f.skCone; if (c && c.isConnected) return c; var par = f.s.el.parentNode; if (!par) return null; c = f.skCone = document.createElement('i'); c.className = 'skcone'; c.setAttribute('aria-hidden', 'true'); par.insertBefore(c, f.s.el); return c; }
  function coneDraw(f) { var c = coneEl(f); if (!c) return; var g = f.skG && f.skG.st > 0, sg = sight(f), a = sg.ad, R = Math.round(sg.r);
    var st = f.skSpot ? 'sp' : f.skM > 0.15 ? 'ms' : g ? 'gl' : 'ok', key = st + a + ':' + R;
    if (c._k !== key) { c._k = key; var col = st === 'sp' ? 'rgba(255,64,40,.34)' : st === 'ms' ? 'rgba(255,170,60,.30)' : st === 'gl' ? 'rgba(255,236,170,.30)' : 'rgba(255,236,170,.22)';
      c.style.width = c.style.height = (2 * R) + 'px'; c.style.margin = (-R) + 'px 0 0 ' + (-R) + 'px';
      c.style.background = 'conic-gradient(from ' + (360 - a) + 'deg, ' + col + ' 0deg ' + (2 * a) + 'deg, transparent ' + (2 * a) + 'deg)'; c.dataset.st = st; }
    var x = Math.round(f.s.x), y = Math.round(f.s.y - 6), deg = Math.round((f.skLook * 180 / PI + 90) * 10) / 10;
    if (c._x !== x || c._y !== y) { c._x = x; c._y = y; c.style.left = x + 'px'; c.style.top = y + 'px'; }
    if (c._d !== deg) { var d0 = c._d == null ? deg : c._d; while (deg - d0 > 180) deg -= 360; while (deg - d0 < -180) deg += 360; c._d = deg; c.style.transform = 'rotate(' + deg + 'deg)'; } }
  HPC.coneDraw = coneDraw; HPC.sight = sight;
  /* ---- placing a man on his post ---- */
  function apply(f, p) { var s = f.s; f.skPost = p; f.hcPost = p; f.skLook = p.fa; f.skM = 0; f.skSpot = 0; f.skG = { st: 0, t: now() + 2500 + seed(f.key) * 5000 };
    s.x = p.x; s.y = p.y; f.hx = p.x; f.hy = p.y; f.tx0 = p.x; f.ty0 = p.y; f.tr = 0; f.fa = p.fa; f.face = p.fa; f.wp = null; f.route = 1; f.st = 'hcp'; f.grp = 'hcp_' + f.key; f.lv = HPC.lv();
    var rk0 = rk(); f.skRot = null; if (ROT.rooms[rk0] && P[rk0]) rotSet(f, rk0); try { place(s, 0); } catch (e) {} poseOn(f, f.skLook); if (HPC.posts.indexOf(f) < 0) HPC.posts.push(f); coneDraw(f); ev('world:hpc:post:' + f.key + ':' + p.pose); }
  HPC.apply = apply;
  function spawn(p, key) { var id = p.id, s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe'); s.el.dataset.cel = 1; s.x = p.x; s.y = p.y; place(s, 0);
    var f = { key: key, id: id, s: s, hx: p.x, hy: p.y, tx0: p.x, ty0: p.y, tr: 0, c2: 1, grp: 'hcp_' + key, crew: 'hcp_' + rk(), tx: null, ty: null, wait: 1, st: 'hcp', stun: 0, lv: HPC.lv() };
    W.dgF.push(f); return f; }
  /* landmark rooms: c2LmPop already made the men (lm_<k>_<i>); dress the ones with a post, give the patrols their own group too (no pairs) */
  if (typeof c2LmPop === 'function') { var lp0 = c2LmPop; c2LmPop = function (k) { var r = lp0.apply(this, arguments);
      try { var L = P[k]; (W.dgF || []).forEach(function (f) { if (f.crew !== 'lm_' + k) return; var i = +String(f.key).split('_').pop(); f.grp = 'hcp_' + f.key; f.lv = HPC.lv(); if (L && L[i]) apply(f, L[i]); }); } catch (e) { ev('world:hpc:err:lmpop:' + (e && e.message)); }
      return r; }; }
  /* the bathhouse wings: NQ's wingPop leaves the guards to us (inject patch, HPC.wingOwn) */
  var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments);
    try { HPC.posts = HPC.posts.filter(function (f) { if (live(f)) return true; if (f.skCone && f.skCone.parentNode) f.skCone.remove(); return false; }); var k = rk();
      /* t814u stuck men: a second c2Pop in the same room (repairs, re-syncs) used to leave the first set of foe sprites standing, outside W.dgF:
       * drawn, but never moving or fighting. Drop any interior foe sprite that no longer belongs to a live man. */
      if (k && k !== 'town') { var gone = 0; [].slice.call(document.querySelectorAll('.wsp.dgfoe')).forEach(function (e) { if (!(W.dgF || []).some(function (f) { return f.s && f.s.el === e; })) { e.remove(); gone++; } });
        [].slice.call(document.querySelectorAll('.skcone')).forEach(function (c) { if (!HPC.posts.some(function (f) { return f.skCone === c; })) c.remove(); });
        if (gone) { HPC.orphans = (HPC.orphans | 0) + gone; ev('world:hpc:orphan:' + k + ':' + gone); } } if (chN() === 2 && WING[k] && P[k]) { var S = c2S(); P[k].forEach(function (p) { if (S.f[p.key]) return; apply(spawn(p, p.key), p); }); ev('world:hpc:wing:' + k + ':' + HPC.posts.length); } } catch (e) { ev('world:hpc:err:pop:' + (e && e.message)); }
    return r; };
  /* sight decides, not touch: the posted man never wakes by himself (as sk.js) */
  var gp0 = gangPeace; gangPeace = function (f) { try { if (f && typeof f === 'object' && f.hcPost && !f.hcGo) return true; } catch (e) {} return gp0.apply(this, arguments); };
  var as0 = ambSide; ambSide = function (q) { try { if (q && q.hcPost && !q.skSpot && W.ryo && q.s) return inCone(q) ? 'front' : 'back'; } catch (e) {} return as0.apply(this, arguments); };
  if (typeof noticedPack === 'function') { var np0 = noticedPack; noticedPack = function (q) { var g = np0.apply(this, arguments); try { if (q && q.hcPost && g && g.length > 1) { g.forEach(function (o) { if (o !== q && o.s && o.s.el) o.s.el.style.visibility = ''; }); g = [q]; } } catch (e) {} return g; }; }
  /* the wings count as safe rooms for the town; a posted man there can still be jumped */
  if (typeof ambCtxOk === 'function') { var ac0 = ambCtxOk; ambCtxOk = function (fq) { var D = W.inside && INT[W.inside.id]; if (fq && fq.hcPost && D && WING[D.c2] && !D.c2lm) { D.c2lm = 1; try { return ac0.apply(this, arguments); } finally { delete D.c2lm; } } return ac0.apply(this, arguments); }; }
  /* after a won post fight in the kitchen / corridor: NQ's own "clear" line once both keys are down */
  if (typeof dgAfter === 'function') { var da0 = dgAfter; dgAfter = function (win, st) { var r = da0.apply(this, arguments);
      try { var c = st && st.ctx, S = c2S(), N = root.FFF_NQ; if (win && c && c.hpcPost && N && N.wingWon) { var ks = c.dgks || [c.dgk];
          if (ks.some(function (k) { return /^nq_u_/.test(k); }) && S.f.nq_u_0 && S.f.nq_u_1) N.wingWon('nq_u');
          /* sun1 GGD-155: Kaneda (nq_k_1) and his Hustler (nq_k_0) are separate posts here. The corridor's won line is Kaneda's own
           * ("…Boss carried this whole alley…"); it used to wait for both keys, so beating the Hustler last put Kaneda's defeat line on
           * his minion. Ask for it right after Kaneda's own fight; NQ.wingWon plays it once and only once he is down. */
          if (ks.indexOf('nq_k_1') >= 0 && S.f.nq_k_1) N.wingWon('nq_k'); } } catch (e) {}
      return r; }; }
  /* ---- sight ---- */
  function inCone(f) { var r = W.ryo, s = f.s; if (!r || !s) return false; return Math.abs(angDf(Math.atan2(r.y - s.y, r.x - s.x), f.skLook)) <= sight(f).a; }
  HPC.inCone = inCone;
  function bub(f, t) { try { bubbleOn(f.s, t); } catch (e) {} }
  function spot(f, why) { if (f.skSpot) return; f.skSpot = 1; f.skGoT = now() + 420; HPC.spots++; var r = W.ryo; f.skLook = Math.atan2(r.y - f.s.y, r.x - f.s.x);
    kids(f.s); try { celLoopOff(f.s); } catch (e) {} f.s.sq = ''; f.s.el.classList.remove('skglance'); f.fa = f.skLook; f.face = f.skLook; try { waddle(f.s, 0, f.skLook); } catch (e) {}
    bub(f, '!'); coneDraw(f); ev('world:hpc:spot:' + f.key + ':' + (why || 'sight')); }
  HPC.spot = spot;
  function goFront(f) { if (busyW() || !live(f)) return; f.skGoT = 0; var I = W.inside; f.hcGo = 1;
    try { W.dgFight = f; W.path = []; if (W.ryo) W.ryo.v = 0; try { W.fLv = grpLv([f]); } catch (e) {}
      fight([f.id], false, { dg: 'c2', dgk: f.key, dgks: [f.key], dgm: I && I.id, c2pos: [[f.id, f.s.x, f.s.y]], hpcPost: 1 }); ev('world:hpc:fight:front:' + f.key); }
    catch (e) { W.dgFight = null; f.skGoT = now() + 400; ev('world:hpc:err:go:' + (e && e.message)); } f.hcGo = 0; }
  function backHit(f) { if (busyW()) return; if (typeof ambCtxOk === 'function' && !ambCtxOk(f)) return; HPC.backs++; ev('world:hpc:back:' + f.key); W.path = []; try { ambStrike(f, 'tap', 'back'); } catch (e) { ev('world:hpc:err:back:' + (e && e.message)); } }
  HPC.goFront = goFront; HPC.backHit = backHit;
  /* the glance: every few seconds he looks round (pose pauses, cone widens and swings) */
  function glance(f, t) { var G = f.skG, p = f.skPost; if (f.skSpot) return;
    if (G.st === 0) { if (t < G.t) return; G.st = 1; HPC.glances = (HPC.glances | 0) + 1; G.sg = seed(f.key + G.n) > 0.5 ? 1 : -1; G.n = (G.n | 0) + 1; G.t = t + 1000; f.skLook = p.fa + G.sg * 0.95; poseOff(f, f.skLook); ev('world:hpc:glance:' + f.key); return; }
    if (G.st === 1 && t >= G.t) { G.st = 2; G.t = t + 1000; f.skLook = p.fa - G.sg * 0.95; poseOff(f, f.skLook); return; }
    if (G.st === 2 && t >= G.t) { G.st = 0; G.t = t + 5200 + seed(f.key + 'g' + G.n) * 4200; f.skLook = p.fa; f.s.el.classList.remove('skglance'); poseOn(f, p.fa); } }
  /* the little lives of the four poses (10 Hz, on screen only) */
  function oneShot(s, cls, txt, ms) { var e = el('skov ' + cls, s.el, txt); setTimeout(function () { if (e.parentNode) e.remove(); }, ms || 1700); return e; }
  function smokeTick(s, t) { var L = s.loop, em = s.el.querySelector('.skemb'); if (!em) return;
    if (!L || !/^c2x_act_/.test(L.sh)) { /* no smoke sheet for this facing: the ember glows on a slow breath, a puff every ~6 s */ var ph = Math.floor((t + seed(s.src || '') * 6000) / 6000), hot2 = ((t + seed(s.src || '') * 6000) % 6000) < 900; if (em._h !== hot2) { em._h = hot2; em.classList.toggle('on', hot2); } if (hot2 && s.skPh !== ph) { s.skPh = ph; oneShot(s, 'skpuff', '', 1800); } return; }
    var i = Math.floor((t - L.t0) / L.ms) % L.frames.length, hot = i >= DRAG[0] && i <= DRAG[1];
    if (em._h !== hot) { em._h = hot; em.classList.toggle('on', hot); }
    if (s.skPi !== i) { if (i === PUFF_AT) { oneShot(s, 'skpuff', '', 1800); ev('world:hpc:puff'); } s.skPi = i; } }
  function poseTick(f, t) { var s = f.s, p = f.skPost; if (!s.el || s.el.classList.contains('skglance') || f.skSpot) return;
    if (p.pose === 'smoke') smokeTick(s, t);
    else if (p.pose === 'phone') { if (!f.skN || t >= f.skN) { f.skN = t + 900 + seed(f.key + t) * 900; var b = s.el.querySelector('.skph > i'); if (b) b.classList.toggle('sc'); } }
    else if (p.pose === 'snack') { var sn = s.el.querySelector('.sksn'); if (!sn) return; if (!f.skN) { f.skN = t + 1500 + seed(f.key) * 2000; f.skB = 0; f.skU = 0; }
      if (t >= f.skN) { if (!f.skU) { f.skU = 1; sn.classList.add('up'); f.skN = t + 900; } else { f.skU = 0; sn.classList.remove('up'); f.skB = (f.skB + 1) % 5; sn.dataset.b = f.skB; f.skN = t + (f.skB === 0 ? 5200 : 3400 + seed(f.key + f.skB) * 1800); } } }
    else if (p.pose === 'music') { var beat = 470, ph = Math.floor((t + seed(f.key) * 999) / beat), dn = ((t + seed(f.key) * 999) % beat) < 150; if (f.skDn !== dn) { f.skDn = dn; s.sq = dn ? 'translateY(1.5px) scaleY(.985)' : ''; try { place(s, 0); } catch (e) {} }
      if (dn && ph % 7 === 0 && f.skNp !== ph) { f.skNp = ph; oneShot(s, 'sknote', '\u266a', 1500); } } }
  /* ---- t854u (Erik): Kaneda's base turns. In the bathhouse rooms each posted man stays planted and turns on a timed cycle:
   * up, one side, down, the other side (order and holds 2.5-3.5 s per man, seeded), staggered round the room so their backs open at
   * different moments. Replaces the random glance there. Timer on the 10 Hz post tick (c2Frame); it only counts while the world runs. ---- */
  var ROT = HPC.ROT = { rooms: { sento: 1, sentoU: 1, sentoK: 1 }, hold: [2.5, 3.5], turn: 0.32 };
  function rotOn(f) { return !!(f && f.skRot); }
  function rotSet(f, k) { var L = (P[k] || []).filter(Boolean), i = L.indexOf(f.skPost), n = Math.max(1, L.length); if (i < 0) i = 0;
    var cw = seed(f.key + 'cw') > 0.5, side = cw ? [R_, L_] : [L_, R_], dirs = [U_, side[0], D_, side[1]];
    var holds = dirs.map(function (d, j) { return Math.round((ROT.hold[0] + seed(f.key + 'h' + j) * (ROT.hold[1] - ROT.hold[0])) * 10) / 10; }), T = holds.reduce(function (a, b) { return a + b; }, 0);
    var off = ((i / n) * T + seed(f.key + 'ph') * 0.6) % T, j = 0; while (off >= holds[j]) { off -= holds[j]; j = (j + 1) % 4; }
    f.skRot = { dirs: dirs, holds: holds, i: j, left: holds[j] - off, n: 0, T: T, cw: cw }; f.skLook = dirs[j]; f.fa = f.face = dirs[j]; f.skTurnT = 0; }
  HPC.rotSet = rotSet;
  function rotTick(f, step, t) { var R = f.skRot; if (!R || f.skSpot) return; R.left -= step; if (R.left > 0) return;
    R.i = (R.i + 1) % 4; R.left += R.holds[R.i]; R.n++; HPC.turns = (HPC.turns | 0) + 1; var a = R.dirs[R.i];
    f.skLook = a; f.fa = f.face = a; f.skTurnT = t + ROT.turn * 1000; kids(f.s); poseOn(f, a); ev('world:hpc:turn:' + f.key + ':' + rowOf(a)); }
  HPC.rotTick = rotTick;
  /* ---- the tick: rides c2Frame, 10 Hz, only while a room with posts is open ---- */
  var acc = 0, wasF = 0, calmT = 0;
  var lastT = 0; function tick(dt) { var tn = now(); if (!(dt > 0) || dt > 0.25) dt = lastT ? Math.min(0.25, (tn - lastT) / 1000) : 0; lastT = tn; acc += dt; if (acc < 0.1) return; /* own clock: some outer c2Frame wrappers call through without dt */ var step = Math.min(acc, 0.5); acc = 0;
    if (!HPC.posts.length) return; var t = now(), r = W.ryo, fz = busyW();
    if (wasF && !W.dgFight) calmT = t + 2500; wasF = !!W.dgFight;
    HPC.posts = HPC.posts.filter(function (f) { if (live(f)) return true; if (f.skCone && f.skCone.parentNode) f.skCone.remove(); return false; });
    HPC.posts.forEach(function (f) {
      var vis = typeof visible !== 'function' || visible(f.s.x, f.s.y, 160);
      if (!fz) { if (f.skRot) rotTick(f, step, t); else glance(f, t); }
      if (vis) { poseTick(f, t); coneDraw(f); }
      if (f.skSpot) { if (f.skGoT && t >= f.skGoT) goFront(f); return; }
      if (fz || t < calmT || !r || W.cool > 0) { f.skM = Math.max(0, f.skM - step); return; }
      var d = Math.hypot(r.x - f.s.x, r.y - f.s.y), seen = inCone(f) && !(f.skTurnT > t), sg = sight(f), clear = d < sg.r && (typeof losClear !== 'function' || losClear(f.s.x, f.s.y, r.x, r.y, okAt));
      if (d < V.touch) { if (inCone(f)) spot(f, 'touch'); else backHit(f); return; }
      if (seen && clear && !W.hid) { f.skM += step * (d < sg.r * 0.55 ? 1.8 : 1); if (f.skM > 0.2 && !f.skQ) { f.skQ = 1; bub(f, '?'); ev('world:hpc:notice:' + f.key); } if (f.skM >= V.spot) spot(f); }
      else { f.skM = Math.max(0, f.skM - step * 0.7); if (!f.skM) f.skQ = 0; } }); }
  HPC.tick = tick;
  var cf0 = c2Frame; c2Frame = function (dt) { var r = cf0.apply(this, arguments); try { tick(dt); } catch (e) { if (!HPC.terr) { HPC.terr = 1; ev('world:hpc:err:tick:' + (e && e.message)); } } return r; };
  /* ---- art (sk.js's, same classes): cone, ember + puff, phone + glow, onigiri + konbini bag, earbuds + note. Drawn here, no files. ---- */
  try { if (!document.getElementById('skcss')) { var css = document.createElement('style'); css.id = 'skcss'; css.textContent = [
    '.skcone{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;z-index:60;transition:transform .32s ease-out;will-change:transform;contain:strict;-webkit-mask-image:radial-gradient(closest-side,#000 35%,rgba(0,0,0,.55) 70%,transparent 100%);mask-image:radial-gradient(closest-side,#000 35%,rgba(0,0,0,.55) 70%,transparent 100%)}',
    '.skov{position:absolute;pointer-events:none;display:block}',
    '.skemb{left:54%;top:19%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#ff8a3c;opacity:.35;transition:opacity .25s,box-shadow .25s}',
    '.skemb.on{opacity:1;box-shadow:0 0 4px 2px rgba(255,140,60,.75)}',
    '.skpuff{left:50%;top:16%;width:13px;height:10px;margin:-5px 0 0 -6px;border-radius:50%;background:rgba(232,232,238,.85);filter:blur(.8px);animation:skpuff 1.7s ease-out forwards}',
    '.skpuff:after{content:"";position:absolute;left:5px;top:-5px;width:8px;height:7px;border-radius:50%;background:rgba(225,225,232,.6)}',
    '@keyframes skpuff{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:.85}100%{transform:translate(9px,-26px) scale(2.1);opacity:0}}',
    '.skph{left:44%;top:40%;width:7px;height:11px;margin:0;background:#15151c;border:1px solid #050508;border-radius:2px;box-shadow:0 0 6px 2px rgba(110,180,255,.45);transition:transform .3s}',
    '.skph>i{position:absolute;left:1px;top:1px;right:1px;bottom:2px;display:block;background:linear-gradient(#bfe0ff 0 2px,#6fa8dc 2px 4px,#bfe0ff 4px 5px,#6fa8dc 5px);background-size:100% 6px;transition:background-position .35s}',
    '.skph>i.sc{background-position:0 -3px}',
    '.skfg{left:30%;top:4%;width:40%;height:24%;border-radius:50%;background:radial-gradient(closest-side,rgba(150,205,255,.55),transparent);mix-blend-mode:screen}',
    '.wsp[data-skd="2"] .skph{left:62%;top:39%}.wsp[data-skd="2"] .skfg{left:44%}',
    '.wsp[data-skd="1"] .skph{left:24%;top:39%}.wsp[data-skd="1"] .skfg{left:16%}',
    '.wsp[data-skd="3"] .skph{opacity:0}.wsp[data-skd="3"] .skfg{top:10%;opacity:.7}',
    '.skglance .skph{transform:translateY(7px) rotate(-20deg);box-shadow:0 0 3px 1px rgba(110,180,255,.25)}.skglance .skfg,.skglance .skemb{opacity:0}',
    '.sksn{left:47%;top:41%;width:9px;height:9px;margin-left:-4px;background:linear-gradient(#fbfbf4 0 58%,#1b2a1e 58%);clip-path:polygon(50% 0,100% 100%,0 100%);transition:transform .45s ease-in-out}',
    '.sksn.up{transform:translate(1px,-17px)}',
    '.sksn[data-b="1"]{clip-path:polygon(50% 0,64% 26%,52% 36%,72% 44%,100% 100%,0 100%)}',
    '.sksn[data-b="2"]{clip-path:polygon(30% 40%,46% 30%,58% 46%,80% 56%,100% 100%,0 100%,18% 64%)}',
    '.sksn[data-b="3"]{clip-path:polygon(10% 74%,30% 62%,48% 72%,70% 66%,100% 100%,0 100%)}',
    '.sksn[data-b="4"]{opacity:0}',
    '.wsp[data-skd="2"] .sksn{left:62%}.wsp[data-skd="1"] .sksn{left:30%}.wsp[data-skd="3"] .sksn{opacity:0}',
    '.skglance .sksn{transform:translateY(6px)}',
    '.skbag{left:60%;bottom:1%;width:11px;height:10px;background:linear-gradient(#f2f2ee 0 62%,#3a7bd5 62% 74%,#f2f2ee 74%);border-radius:2px 2px 3px 3px;box-shadow:0 1px 0 rgba(0,0,0,.35)}',
    '.skbag:before{content:"";position:absolute;left:2px;top:-4px;width:5px;height:5px;border:1.5px solid #e6e6e0;border-bottom:0;border-radius:4px 4px 0 0}',
    '.wsp[data-skd="1"] .skbag{left:26%}',
    '.skeb{top:15%;width:3px;height:4px;border-radius:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.45)}',
    '.skeb.l{left:37%}.skeb.r{left:61%}',
    '.wsp[data-skd="2"] .skeb.l{left:44%}.wsp[data-skd="2"] .skeb.r{opacity:0}.wsp[data-skd="1"] .skeb.l{opacity:0}.wsp[data-skd="1"] .skeb.r{left:53%}',
    '.wsp[data-skd="3"] .skeb.l{left:35%}.wsp[data-skd="3"] .skeb.r{left:62%}',
    '.skwire{left:49%;top:18%;width:1px;height:20%;background:rgba(255,255,255,.7)}.wsp[data-skd="3"] .skwire{opacity:0}',
    '.sknote{left:66%;top:6%;font:700 11px/1 system-ui,sans-serif;color:#f6f1e4;text-shadow:0 1px 1px #000;animation:sknote 1.5s ease-out forwards}',
    '@keyframes sknote{0%{transform:translate(0,4px);opacity:0}20%{opacity:1}100%{transform:translate(6px,-16px);opacity:0}}',
    '@media (prefers-reduced-motion:reduce){.skpuff,.sknote{animation-duration:.01s}.skcone{transition:none}}'
  ].join(''); document.head.appendChild(css); } } catch (eC) {}
  ev('world:hpc:ready');
  } catch (e) { try { ev('world:hpc:err:init:' + (e && e.message)); } catch (e1) {} }
})(window);
