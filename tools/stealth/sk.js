/* v6.5.68 FFF_SK: Four Corners street takeovers as a stealth ambush operation (Erik t797u / t798u).
 *  - Posts: every man of a takeover crew (Lookout Corner, West Street pushes, Kitsune Hotel door, the west wall, Wagashi Row pushes) stands at his
 *    own SOLO post spread over the street (one short patrol walker on three streets). Same keys, same counts, same quest chain; the staged leader
 *    beats (Flip's south-end clash, the Wagashi middle, Kaneda at the door) stay the finale of their street.
 *  - Facing: each post looks one way, drawn as a soft cone on the ground. Inside the cone and close = spotted ("?" then "!"): that one man fights
 *    head-on. Outside it (behind / beside) = the existing ambush: tap or walk into him from behind for Alley Cat / the free first turn.
 *    No chain aggro: an engagement on a post pulls only that man (c2v2Men / noticedPack); the others keep their pose.
 *  - Distracted poses (exactly four, solo): smoking (the street-act smoke row: raise, drag, lower, puff), phone (hunched, screen glow, scroll),
 *    a konbini snack (onigiri, slow bites, hunched), earbuds (head bob, a note now and then). Overworld idle only, used to start an ambush;
 *    card battles use the normal enemy battle art (no combat animation for these poses). Every few seconds a man glances round:
 *    his cone widens and swings, his pose pauses. Also: about one in three of the purple crew's lean posts on taken streets smokes (crewpose).
 * Wraps only. Timing rides c2Frame at 10 Hz (no new rAF / interval); one-shot puffs / notes are short CSS animations created on screen only. */
(function (root) {
  try {
  if (typeof c2S !== 'function' || typeof g38tSpawn !== 'function' || typeof c2v2Go !== 'function' || typeof ambSide !== 'function' || typeof c2Frame !== 'function' || typeof gangPeace !== 'function') { try { ev('world:sk:skip'); } catch (e0) {} return; }
  var SK = root.FFF_SK = { v: 1, spots: 0, backs: 0, solo: 0, posts: [], crew: [], domi: [], cap: null };
  var PI = Math.PI, E_ = 0, S_ = PI / 2, W_ = PI, N_ = -PI / 2;
  /* ---- the posts: crew key -> one post per man (index = the man's key suffix) ---- */
  var P = SK.P = {
    n13_look: [{ x: 770, y: 3374, fa: S_, pose: 'smoke' }, { x: 880, y: 3386, fa: E_, walk: [[880, 3386], [1010, 3386]] }, { x: 1175, y: 3360, fa: E_, pose: 'music' }],
    nq_w1: [{ x: 1712, y: 2150, fa: N_, pose: 'phone' }, { x: 1912, y: 2215, fa: S_, pose: 'smoke' }],
    nq_w2: [{ x: 1674, y: 2330, fa: S_, pose: 'snack' }, { x: 1735, y: 2440, fa: E_, walk: [[1735, 2440], [1850, 2440]] }, { x: 1912, y: 2392, fa: N_, pose: 'music' }],
    nq_c0: [{ x: 1690, y: 900, fa: S_, pose: 'smoke' }, { x: 1690, y: 1030, fa: W_, pose: 'phone' }],
    nq_c1: [{ x: 1890, y: 1042, fa: S_, pose: 'snack' }, { x: 1890, y: 1180, fa: N_, pose: 'music' }],
    nq_c2: [{ x: 2090, y: 900, fa: S_, pose: 'smoke' }, { x: 2090, y: 1030, fa: N_, pose: 'snack' }],
    nq_p0: [{ x: 224, y: 1035, fa: W_, pose: 'phone' }, { x: 440, y: 990, fa: S_, pose: 'smoke' }],
    nq_p1: [{ x: 224, y: 1200, fa: W_, pose: 'music' }, { x: 330, y: 1290, fa: E_, pose: 'snack' }],
    nq_p2: [{ x: 234, y: 1372, fa: S_, pose: 'smoke' }, { x: 450, y: 1330, fa: N_, pose: 'phone' }],
    s2_w1: [{ x: 2480, y: 3150, fa: W_, pose: 'phone' }, { x: 2640, y: 3230, fa: S_, pose: 'smoke' }],
    s2_w2: [{ x: 2520, y: 2990, fa: S_, pose: 'snack' }, { x: 2560, y: 3110, fa: E_, walk: [[2560, 3110], [2700, 3110]] }, { x: 2650, y: 2920, fa: N_, pose: 'music' }]
  };
  /* sight per pose: half-angle (deg) and range (px); a glance widens and lengthens it */
  var V = SK.V = { smoke: { a: 55, r: 120 }, phone: { a: 38, r: 92 }, snack: { a: 45, r: 104 }, music: { a: 50, r: 110 }, walk: { a: 60, r: 135 }, glance: { a: 80, r: 34 }, spot: 0.6, touch: 40 };
  var CREW_SMOKE = SK.CREW_SMOKE = { west: 1, door: 1 }; /* rare: at most one smoker on a taken street (west, sento door). Overworld idle only; no promo, no extra leans smoke. */
  function now() { return performance.now(); }
  function E() { try { return c2S().e || {}; } catch (e) { return {}; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function town() { try { return on() && c2Room() === 'town'; } catch (e) { return false; } }
  function act() { var e = E(); return on() && e.run_fac === 'arc' && !!(e.c2lMap || (e.roam && e.called)); }
  function busyW() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.c2v2Go); }
  function live(f) { return !!(f && f.s && f.s.el && f.s.el.isConnected && !f.gone && !f.downed && (W.dgF || []).indexOf(f) >= 0); }
  function rowOf(fa) { var c = Math.cos(fa), s = Math.sin(fa); return Math.abs(c) >= Math.abs(s) * 0.9 ? (c < 0 ? 1 : 2) : (s > 0 ? 0 : 3); }
  function seed(k) { var h = 2166136261; String(k).split('').forEach(function (c) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }); h ^= h >>> 13; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 16; return (h % 10007) / 10007; }
  function angDf(a, b) { var d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }
  /* ---- sheets: the idle under another name (so waddle never repaints a posed street foe), the street-act smoke row ---- */
  function idleSheet(s) { var id = String(s.src || '').replace(/_map$/, '').replace(/_cw$/, ''), a = id + '_skI';
    if (!IMG[a] && IMG[id + '_idle']) { IMG[a] = IMG[id + '_idle']; SHC[a] = SHC[id + '_idle'] || 4; try { if (typeof SHR !== 'undefined') SHR[a] = SHR[id + '_idle'] || 4; } catch (e) {} }
    return IMG[a] ? a : null; }
  function actSheet(id, s) { var k = id === 'c2_punk' ? 'c2x_act_' + String((s && s.ykv) || 'c2_punkY1').replace('c2_punk', 'punk') : id === 'c2_hustler' ? 'c2x_act_hustlerY' : 'c2x_act_' + ({ c2_boso: 'boso', c2_suit: 'suit' }[id] || 'x');
    if (!IMG[k]) return null; if (!SHC[k]) SHC[k] = 4; try { if (typeof SHR !== 'undefined' && !SHR[k]) SHR[k] = 5; } catch (e) {}
    if (!SK.pre) SK.pre = {}; if (!SK.pre[k]) { var im = new Image(); im.decoding = 'async'; im.src = IMG[k]; SK.pre[k] = im; } return k; }
  /* smoke row 0: 3 = hand down by the chest, 0 = cigarette at the lips. Long natural loop: hold low, raise, drag, lower, exhale. */
  var SMF = SK.SMF = [3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3], SMMS = 340, PUFF_AT = 16, DRAG = [11, 14];
  function el(cls, parent, txt) { var e = document.createElement('i'); e.className = cls; if (txt) e.textContent = txt; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; }
  function kids(s, keep) { if (!s || !s.el) return; s.el.querySelectorAll('.skov').forEach(function (n) { if (!keep || !n.classList.contains(keep)) n.remove(); }); }
  /* ---- dress a post: overlays for the pose, the right loop for the facing ---- */
  function hunch(s, dir, on1) { s.sq = !on1 ? '' : dir === 2 ? 'skewX(-5deg) scaleY(.975)' : dir === 1 ? 'skewX(5deg) scaleY(.975)' : 'scaleY(.965)'; try { place(s, 0); } catch (e) {} }
  function poseOn(f, look) {
    var s = f.s, p = f.skPost, pose = p.pose, dir = rowOf(look); if (!s || !s.el || !pose) return;
    s.el.style.transformOrigin = '50% 100%'; s.el.dataset.skp = pose; s.el.dataset.skd = dir; if (!f.hpTurn) s.hpFa = null;
    if (pose === 'smoke' && dir === 0) { var k = actSheet(f.id, s); if (k) { celLoop(s, k, 0, { ms: SMMS, frames: SMF, restart: 1 }); s.loop.t0 = now() - seed(f.key) * SMF.length * SMMS; f.skPi = -1; }
      if (!s.el.querySelector('.skemb')) el('skov skemb', s.el); hunch(s, dir, 0); return; }
    var id = idleSheet(s); if (id) { celLoop(s, id, dir, { ms: 330, restart: !s.loop || s.loop.sh !== id || s.loop.row !== dir }); }
    if (pose === 'phone') { if (!s.el.querySelector('.skph')) { var ph = el('skov skph', s.el); el('', ph); el('skov skfg', s.el); } hunch(s, dir, 1); }
    else if (pose === 'snack') { if (!s.el.querySelector('.sksn')) { el('skov sksn', s.el); el('skov skbag', s.el); } hunch(s, dir, 1); }
    else if (pose === 'music') { if (!s.el.querySelector('.skeb')) { el('skov skeb l', s.el); el('skov skeb r', s.el); el('skov skwire', s.el); } hunch(s, dir, 0); }
    else hunch(s, dir, 0);
  }
  function poseOff(f, look) { var s = f.s; if (!s || !s.el) return; s.el.classList.add('skglance'); var dir = rowOf(look); var id = idleSheet(s); if (id) celLoop(s, id, dir, { ms: 330, restart: 1 }); s.el.dataset.skd = dir; if (s.el.getAttribute('data-dir') !== '' + dir) s.el.setAttribute('data-dir', dir); s.sq = ''; try { place(s, 0); } catch (e) {} }
  function faceRow(f, fa) { var s = f.s; if (!s || !s.el || fa == null) return; var dir = rowOf(fa); if (s.el.dataset.skd !== '' + dir) { var id = idleSheet(s); if (id) celLoop(s, id, dir, { ms: 330, restart: !s.loop || s.loop.sh !== id || s.loop.row !== dir }); s.el.dataset.skd = dir; } if (s.el.getAttribute('data-dir') !== '' + dir) s.el.setAttribute('data-dir', dir); }
  /* ---- the cone on the ground ---- */
  function coneEl(f) { var c = f.skCone; if (c && c.isConnected) return c; var par = f.s.el.parentNode; if (!par) return null; c = f.skCone = document.createElement('i'); c.className = 'skcone'; c.setAttribute('aria-hidden', 'true'); par.insertBefore(c, f.s.el); return c; }
  /* a clip-path wedge + radial fade (no live conic-gradient; those were costly under 4x) */
  var RMAX = 170;
  function wedge(aDeg) {
    var a = Math.max(8, Math.min(89, aDeg)) * PI / 180, t = Math.tan(a);
    if (t <= 1) { var x = 50 * t; return 'polygon(50% 50%, ' + (50 - x).toFixed(2) + '% 0, ' + (50 + x).toFixed(2) + '% 0)'; }
    var top = (50 - 50 / t).toFixed(2);
    return 'polygon(50% 50%, 0 ' + top + '%, 0 0, 100% 0, 100% ' + top + '%)';
  }
  function coneDraw(f) {
    var c = coneEl(f); if (!c) return; if (c.style.display === 'none') c.style.display = ''; var p = f.skPost, v = V[p.walk ? 'walk' : p.pose] || V.smoke, g = f.skG && f.skG.st > 0, a = v.a + (g ? V.glance.a - v.a : 0), R = v.r + (g ? V.glance.r : 0);
    var st = f.skSpot ? 'sp' : f.skM > 0.15 ? 'ms' : g ? 'gl' : 'ok', key = st + a + ':' + R;
    if (c._k !== key) { c._k = key; var col = st === 'sp' ? 'rgba(255,64,40,.34)' : st === 'ms' ? 'rgba(255,170,60,.30)' : st === 'gl' ? 'rgba(255,236,170,.30)' : 'rgba(255,236,170,.22)';
      if (!c._box) { c._box = 1; c.style.width = c.style.height = (2 * RMAX) + 'px'; c.style.margin = (-RMAX) + 'px 0 0 ' + (-RMAX) + 'px'; }
      c.style.background = 'radial-gradient(closest-side, ' + col + ' 0%, ' + col + ' 42%, transparent 100%)';
      c.style.clipPath = c.style.webkitClipPath = wedge(a); c.dataset.st = st; c._sc = Math.max(0.2, R / RMAX); }
    var x = Math.round(f.s.x), y = Math.round(f.s.y - 6), deg = Math.round((look(f) * 180 / PI + 90) * 10) / 10;
    if (c._x !== x || c._y !== y) { c._x = x; c._y = y; c.style.left = x + 'px'; c.style.top = y + 'px'; }
    if (c._d !== deg) { var d0 = c._d == null ? deg : c._d; while (deg - d0 > 180) deg -= 360; while (deg - d0 < -180) deg += 360; c._d = deg; }
    var tf = 'rotate(' + c._d + 'deg) scale(' + (c._sc || 1) + ')';
    if (c._tf !== tf) { c._tf = tf; c.style.transform = tf; }
  }
  SK.coneDraw = coneDraw;
  /* ---- placing a man at his post ---- */
  function postOf(c, i) { var L = c && P[c.k]; return L && L[i] ? L[i] : null; }
  function apply(f, p) {
    var s = f.s; f.skPost = p; f.skLook = p.fa; f.skM = 0; f.skSpot = 0; f.skG = { st: 0, t: now() + 2500 + seed(f.key) * 5000 };
    s.x = p.x; s.y = p.y; f.hx = p.x; f.hy = p.y; f.tx0 = p.x; f.ty0 = p.y; f.fa = p.fa; f.stuckT = 0; f.clashTo = null;
    if (p.walk) { f.wp = p.walk.map(function (q) { return q.slice(); }); f.wi = 1; f.face = null; f.tr = 0; }
    else { f.wp = null; f.face = p.fa; f.tr = 0; }
    try { place(s, 0); } catch (e) {}
    if (p.walk) { s.hpFa = null; try { waddle(s, 0, p.fa); } catch (e) {} } else poseOn(f, p.fa);
    if (SK.posts.indexOf(f) < 0) SK.posts.push(f); coneDraw(f); ev('world:sk:post:' + f.key + ':' + (p.pose || 'walk')); try { skGhosts(); } catch (eG) {}
  }
  SK.apply = apply;
  var sp0 = g38tSpawn; g38tSpawn = function (c, id, i) { var f = sp0.apply(this, arguments); try { var p = postOf(c, i); if (f && p && act()) apply(f, p); } catch (e) { ev('world:sk:err:spawn:' + (e && e.message)); } return f; };
  /* c2v2Street re-runs on crew syncs: put him back on his post without restarting his pose / glance */
  /* c2v2Street first plants a walker on its route offset (west2: 1677,2277, under the Coin Laundry lamp, on top of the snack post). Snap him onto his own path. Also drop leftover .dgfoe sprites that are not a live foe or crew post, when they sit on one. */
  function skOnWalk(s, walk) { for (var i = 0; i < walk.length; i++) { var a = walk[i], b = walk[i + 1] || walk[i], vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((s.x - a[0]) * vx + (s.y - a[1]) * vy) / L)); if (Math.hypot(s.x - (a[0] + t * vx), s.y - (a[1] + t * vy)) < 8) return true; } return false; }
  function skGhosts() { var live = []; (W.dgF || []).forEach(function (o) { if (o && !o.gone && o.s && o.s.el && o.s.el.parentNode) live.push(o.s); });
    try { var NP = (typeof QS !== 'undefined' && QS.NP) || {}; Object.keys(NP).forEach(function (z) { (NP[z] || []).forEach(function (s) { if (s && s.el && s.el.parentNode) live.push(s); }); }); } catch (eN) {}
    (W.ints || []).forEach(function (s) { if (!s || !s.el || !s.el.parentNode) return; if (!(s.el.classList.contains('c2foe') || s.el.classList.contains('dgfoe'))) return; if (live.indexOf(s) >= 0) return;
      if (live.some(function (t) { return Math.hypot((s.x || 0) - (t.x || 0), (s.y || 0) - (t.y || 0)) < 64; })) { try { s.el.remove(); ev('world:sk:ghost'); } catch (eR) {} } }); }
  function hold(f) { var p = f.skPost, s = f.s; if (!p || f.skSpot) return; f.hx = p.x; f.hy = p.y; f.tx0 = p.x; f.ty0 = p.y; f.tr = 0; f.clashTo = null;
    if (p.walk) { if (!f.wp || !f.wp.length || f.wp.length !== p.walk.length || f.wp[0][0] !== p.walk[0][0] || f.wp[0][1] !== p.walk[0][1]) { f.wp = p.walk.map(function (q) { return q.slice(); }); f.wi = 1; } f.face = null;
      if (!skOnWalk(s, p.walk)) { s.x = p.walk[0][0]; s.y = p.walk[0][1]; f.hx = s.x; f.hy = s.y; f.wi = 1; try { place(s, 0); } catch (e) {} } }
    else { f.wp = null; f.face = p.fa; if (Math.hypot(s.x - p.x, s.y - p.y) > 2) { s.x = p.x; s.y = p.y; try { place(s, 0); } catch (e) {} } }
    try { skGhosts(); } catch (eG) {} }
  if (typeof c2v2Street === 'function') { var st0 = c2v2Street; c2v2Street = function (c, f) { var r = st0.apply(this, arguments); try { if (f && f.skPost) hold(f); } catch (e) {} return r; }; }
  /* ---- sight ---- */
  function look(f) {
    /* v6.5.67: while FFF_HP has turned him, ambush / the cone follow the new facing, not the post's skLook. */
    if (f.hpTurn) { var fa = (f.s && f.s.hpFa != null) ? f.s.hpFa : f.fa; if (fa != null) return fa; }
    return f.skPost && f.skPost.walk ? f.fa : f.skLook; }
  function sight(f) { var p = f.skPost, v = V[p.walk ? 'walk' : p.pose] || V.smoke, g = f.skG && f.skG.st > 0; return { a: (g ? V.glance.a : v.a) * PI / 180, r: v.r + (g ? V.glance.r : 0) }; }
  function inCone(f) { var r = W.ryo, s = f.s; if (!r || !s) return false; return Math.abs(angDf(Math.atan2(r.y - s.y, r.x - s.x), look(f))) <= sight(f).a; }
  SK.inCone = inCone; SK.sight = sight;
  var as0 = ambSide; ambSide = function (q) { try { if (q && q.skPost && !q.skSpot && W.ryo && q.s) return inCone(q) ? 'front' : 'back'; } catch (e) {} return as0.apply(this, arguments); };
  /* the post never wakes by itself at touch range: the tick decides (behind = ambush, in front = spotted) */
  var gp0 = gangPeace; gangPeace = function (f) { try { if (f && typeof f === 'object' && f.skPost && !f.skGo) return true; } catch (e) {} return gp0.apply(this, arguments); };
  /* ---- no chain aggro: only that man ---- */
  function haN() { try { return (root.FFF_HA && root.FFF_HA.n) ? root.FFF_HA.n() : 1; } catch (e) { return 1; } }
  /* HA.n() is pull size per engagement (Normal 1 / Stronger 2 / Strongest 3), not crew size.
   * Posts keep their full counts (same keys, same quest flags). "One left = one" on a 3-man
   * crew under Stronger. Do not pre-mark extras down — that hid nq_w2_2 / n13_look_2 and
   * let allFlags(_, 3) trip after the first 2-man fight. */
  var mn0 = c2v2Men; c2v2Men = function (k) { var L = mn0.apply(this, arguments); try { var c = SK.cap; if (c && c.crew === k && c.skPost) { var n = haN(); if (L.indexOf(c) < 0) L = [c].concat(L); if (L.length > n) L = L.slice(0, n); ev('world:sk:han:' + c.key + ':' + L.length); return L; } } catch (e) {} return L; };
  var go0 = c2v2Go; c2v2Go = function (f, why) { var p = SK.cap; SK.cap = f && f.skPost ? f : null; try { return go0.apply(this, arguments); } finally { SK.cap = p; } };
  if (typeof noticedPack === 'function') { var np0 = noticedPack; noticedPack = function (q) { var g = np0.apply(this, arguments); try { if (q && q.skPost && g) { var n = haN(); if (g.indexOf(q) < 0) g = [q].concat(g); if (g.length > n) { g.slice(n).forEach(function (o) { if (o && o.s && o.s.el) o.s.el.style.visibility = ''; }); g = g.slice(0, n); } ev('world:sk:han:amb:' + q.key + ':' + g.length); } } catch (e) {} return g; }; }
  /* ---- spotted: that one man fights head-on ---- */
  function bub(f, t) { try { bubbleOn(f.s, t); } catch (e) {} }
  function spot(f, why) { if (f.skSpot) return; f.skSpot = 1; f.skGoT = now() + 420; SK.spots++; var r = W.ryo; f.skLook = Math.atan2(r.y - f.s.y, r.x - f.s.x);
    kids(f.s); try { celLoopOff(f.s); } catch (e) {} f.s.sq = ''; f.s.hpFa = f.skLook; f.fa = f.skLook; f.face = f.skLook; f.wp = null; try { waddle(f.s, 0, f.skLook); } catch (e) {}
    bub(f, '!'); coneDraw(f); ev('world:sk:spot:' + f.key + ':' + (why || 'sight'));
    if (!SK.said) { SK.said = 1; try { comment([['aoi', 'He saw us. Just him, then. The others haven\u2019t looked up.']]); } catch (e) {} } }
  function goSpot(f) { if (busyW() || !live(f)) return; f.skGoT = 0; f.skGo = 1; var ok = false; try { ok = c2v2Go(f, 'spot'); } catch (e) { ev('world:sk:err:go:' + (e && e.message)); } f.skGo = 0; if (!ok) f.skGoT = now() + 300; else ev('world:sk:fight:front:' + f.key); }
  function backHit(f) { if (busyW()) return; if (typeof ambCtxOk === 'function' && !ambCtxOk(f)) return; SK.backs++; ev('world:sk:back:' + f.key); W.path = []; try { ambStrike(f, 'tap', 'back'); } catch (e) { ev('world:sk:err:back:' + (e && e.message)); } }
  /* a run-in or tap from the front on a post is not an opener: he saw you coming, so it is the head-on fight */
  var ask0 = ambStrike; ambStrike = function (q, via, sd) { try { if (q && q.skPost && !q.skGo && (q.skSpot || (sd || ambSide(q)) === 'front')) { W.path = []; W.ambT = null; if (!q.skSpot) { ev('world:sk:front:' + via + ':' + q.key); spot(q, via); } return; } } catch (e) {} return ask0.apply(this, arguments); };
  SK.spot = spot;
  /* ---- the glance: every few seconds he looks round (pose pauses, cone widens and swings) ---- */
  function glance(f, t) { var G = f.skG, p = f.skPost; if (p.walk || f.skSpot || f.hpTurn) return;
    if (G.st === 0) { if (t < G.t) return; G.st = 1; G.sg = seed(f.key + G.n) > 0.5 ? 1 : -1; G.n = (G.n | 0) + 1; G.t = t + 1000; f.skLook = p.fa + G.sg * 0.95; poseOff(f, f.skLook); ev('world:sk:glance:' + f.key); return; }
    if (G.st === 1 && t >= G.t) { G.st = 2; G.t = t + 1000; f.skLook = p.fa - G.sg * 0.95; poseOff(f, f.skLook); return; }
    if (G.st === 2 && t >= G.t) { G.st = 0; G.t = t + 5200 + seed(f.key + 'g' + G.n) * 4200; f.skLook = p.fa; f.s.el.classList.remove('skglance'); poseOn(f, p.fa); } }
  /* ---- the little lives of the four poses (10 Hz, on screen only) ---- */
  function oneShot(s, cls, txt, ms) { var e = el('skov ' + cls, s.el, txt); setTimeout(function () { if (e.parentNode) e.remove(); }, ms || 1700); return e; }
  function smokeTick(s, t) { var L = s.loop; if (!L || !/^c2x_act_/.test(L.sh)) return; var i = Math.floor((t - L.t0) / L.ms) % L.frames.length, em = s.el.querySelector('.skemb');
    if (em) { var hot = i >= DRAG[0] && i <= DRAG[1]; if (em._h !== hot) { em._h = hot; em.classList.toggle('on', hot); } }
    if (s.skPi !== i) { if (i === PUFF_AT) { oneShot(s, 'skpuff', '', 1800); ev('world:sk:puff'); } s.skPi = i; } }
  function poseTick(f, t) { var s = f.s, p = f.skPost; if (!s.el || s.el.classList.contains('skglance') || f.skSpot) return;
    if (p.pose === 'smoke') smokeTick(s, t);
    else if (p.pose === 'phone') { if (!f.skN || t >= f.skN) { f.skN = t + 900 + seed(f.key + t) * 900; var b = s.el.querySelector('.skph > i'); if (b) b.classList.toggle('sc'); } }
    else if (p.pose === 'snack') { var sn = s.el.querySelector('.sksn'); if (!sn) return; if (!f.skN) { f.skN = t + 1500 + seed(f.key) * 2000; f.skB = 0; f.skU = 0; }
      if (t >= f.skN) { if (!f.skU) { f.skU = 1; sn.classList.add('up'); f.skN = t + 900; } else { f.skU = 0; sn.classList.remove('up'); f.skB = (f.skB + 1) % 5; sn.dataset.b = f.skB; f.skN = t + (f.skB === 0 ? 5200 : 3400 + seed(f.key + f.skB) * 1800); if (f.skB === 0) ev('world:sk:snack:new:' + f.key); } } }
    else if (p.pose === 'music') { var beat = 470, ph = Math.floor((t + seed(f.key) * 999) / beat), dn = ((t + seed(f.key) * 999) % beat) < 150; if (f.skDn !== dn) { f.skDn = dn; var d = +s.el.dataset.skd; s.sq = dn ? 'translateY(1.5px) scaleY(.985)' : ''; try { place(s, 0); } catch (e) {} }
      if (dn && ph % 7 === 0 && f.skNp !== ph) { f.skNp = ph; oneShot(s, 'sknote', '\u266a', 1500); } } }
  /* ---- the tick ---- */
  var acc = 0, wasF = 0, calmT = 0;
  function tick(dt) {
    acc += dt || 0; if (acc < 0.1) return; var step = Math.min(acc, 0.5); acc = 0;
    if (!SK.posts.length && !SK.crew.length && !(SK.domi && SK.domi.length)) return; if (!town()) return;
    var t = now(), r = W.ryo, fz = busyW();
    if (!SK.gT || t >= SK.gT) { SK.gT = t + 800; try { skGhosts(); } catch (eG) {} }
    if (wasF && !W.dgFight) calmT = t + 2500; wasF = !!W.dgFight;
    SK.posts = SK.posts.filter(function (f) { if (live(f)) return true; if (f.skCone && f.skCone.parentNode) f.skCone.remove(); return false; });
    SK.posts.forEach(function (f) {
      /* FFF_HP turnTick owns facing on held crews. Do not wipe hpTurn, and drop the
       * wall-flush / distracted pose while they face Ryo so the sprite row follows
       * the new facing (data-dir). Restore the pose when he leaves. */
      if (f.hpTurn) {
        var faT = (f.s.hpFa != null) ? f.s.hpFa : f.fa;
        if (!f.skTurned) {
          f.skTurned = 1;
          try { kids(f.s); if (f.s.el) delete f.s.el.dataset.skp; poseOff(f, faT); } catch (eT) {}
        } else try { faceRow(f, faT); } catch (eR) {}
      } else if (f.skTurned) {
        f.skTurned = 0;
        try { if (f.s && f.s.el) f.s.el.classList.remove('skglance'); } catch (eC) {}
        if (!f.skSpot && f.skPost && !f.skPost.walk) try { poseOn(f, f.skPost.fa); } catch (eP) {}
      }
      var vis = typeof visible !== 'function' || visible(f.s.x, f.s.y, 160);
      if (!fz) glance(f, t);
      if (vis) { poseTick(f, t); coneDraw(f); }
      else if (f.skCone && f.skCone.style.display !== 'none') f.skCone.style.display = 'none'; /* off-camera cones stay out of the compositor (street-walk heat) */
      if (f.skSpot) { if (f.skGoT && t >= f.skGoT) goSpot(f); return; }
      if (fz || t < calmT || !r || (typeof QSimm === 'function' && QSimm())) { f.skM = Math.max(0, f.skM - step); return; }
      var d = Math.hypot(r.x - f.s.x, r.y - f.s.y), seen = inCone(f), sg = sight(f);
      if (SK.dbg) SK.dbg.push([f.key, Math.round(t), Math.round(d), seen ? 1 : 0, Math.round(f.skM * 100), Math.round(r.x), Math.round(r.y), Math.round(look(f) * 100) / 100]);
      if (seen && d < sg.r * 0.5 && !W.hid) f.skFr = t; /* in his face: he has seen you, even if you slip past */
      if (f.skFr && t - f.skFr < 700 && d < sg.r * 0.6) { spot(f, 'face'); return; }
      if (d < V.touch) { if (seen) spot(f, 'touch'); else backHit(f); return; }
      if (seen && d < sg.r && !W.hid) { f.skM += step * (d < sg.r * 0.55 ? 1.8 : 1); if (f.skM > 0.2 && !f.skQ) { f.skQ = 1; bub(f, '?'); ev('world:sk:notice:' + f.key); } if (f.skM >= V.spot) spot(f); }
      else { f.skM = Math.max(0, f.skM - step * 0.7); if (!f.skM) f.skQ = 0; }
    });
    SK.crew = SK.crew.filter(function (s) { return s && s.el && s.el.isConnected && s.skSmoke; });
    SK.crew.forEach(function (s) { if (typeof visible !== 'function' || visible(s.x, s.y, 160)) smokeTick(s, t); });
    SK.domi = (SK.domi || []).filter(function (s) { return s && s.el && s.el.isConnected && s.skDom; });
    if (SK.domi.length) skDomTick(t);
  }
  SK.tick = tick;
  function QSimm() { var Q = root.FFF_QS; return !!(Q && Q.imm && now() < Q.imm); }
  var cf0 = c2Frame; c2Frame = function (dt) { var r = cf0.apply(this, arguments); try { tick(dt); } catch (e) { ev('world:sk:err:tick:' + (e && e.message)); } return r; };
  /* ---- the purple crew on taken streets: about one in three lean posts smokes (crewpose dressPost calls this) ---- */
  SK.crewSmoke = function (s, z, i) { try { if (!s || !s.el || !z || !CREW_SMOKE[z.id] || i !== 0) return false; var k = actSheet('c2_punk', s); if (!k) return false;
      if (!s.loop || s.loop.sh !== k) { celLoop(s, k, 0, { ms: SMMS + 30, frames: SMF, restart: 1 }); s.loop.t0 = now() - seed(z.id) * SMF.length * SMMS; s.skPi = -1; }
      if (!s.el.querySelector('.skemb')) el('skov skemb', s.el); s.el.dataset.skp = 'smoke'; s.el.dataset.skd = 0; s.skSmoke = 1; if (SK.crew.indexOf(s) < 0) { SK.crew.push(s); ev('world:sk:crewsmoke:' + z.id); } return true; } catch (e) { return false; } };
  /* ---- a 3-4 man taken-street crew: two sit at a crate and place tiles; the other two stand guard. Smaller groups get none. ---- */
  var DOMI = SK.DOMI = { z: 'door', x: 300, y: 962 };
  function skDomTable() {
    var d = document.querySelector('.skdom'); if (d && d.isConnected) return d;
    var par = (SK.domi[0] && SK.domi[0].el && SK.domi[0].el.parentNode) || document.getElementById('wisp') || document.getElementById('wimap');
    if (!par) return null;
    d = document.createElement('i'); d.className = 'skdom'; d.setAttribute('aria-hidden', 'true');
    for (var n = 0; n < 6; n++) { var t = document.createElement('i'); t.className = 'skdt'; t.dataset.n = String(n); d.appendChild(t); }
    par.appendChild(d); d.style.left = DOMI.x + 'px'; d.style.top = DOMI.y + 'px'; return d;
  }
  function skDomTick(t) {
    var d = skDomTable(); if (!d) return;
    if (SK.domT && t < SK.domT) return;
    SK.domT = t + 2400 + seed('dom' + (SK.domN || 0)) * 900; SK.domN = (SK.domN || 0) + 1;
    d.querySelectorAll('.skdt.go').forEach(function (n) { n.classList.remove('go', 'l', 'r'); });
    var tiles = d.querySelectorAll('.skdt'), tile = tiles[(SK.domN - 1) % tiles.length];
    if (tile) { tile.classList.add('go', SK.domN % 2 ? 'l' : 'r'); ev('world:sk:domino:place'); }
  }
  SK.crewDomino = function (s, z, i, p) {
    try {
      if (!s || !s.el || !p || p.pose !== 'domino') return false;
      s.sq = 'translateY(10px) scale(1.02,.9)'; s.skDom = 1;
      try { place(s, 0); } catch (eP) {}
      var sh = (s.ykv && IMG[s.ykv + '_kn']) ? s.ykv + '_kn' : 'c2_punk_kn', row = rowOf(p.fa != null ? p.fa : 0);
      try { if (typeof celLoop === 'function' && IMG[sh]) { celLoop(s, sh, row, { ms: 320 }); if (s.el) s.el.setAttribute('data-dir', String(row)); } } catch (eC) {}
      if (SK.domi.indexOf(s) < 0) SK.domi.push(s);
      skDomTable(); ev('world:sk:domino:' + ((z && z.id) || '') + ':' + i); return true;
    } catch (e) { return false; }
  };

  /* corner hint: FFF_HA owns the one “holding the corner” line; do not wrap comment here. */
  /* ---- art: cone, smoke ember + puff, phone + glow, onigiri + konbini bag, earbuds + note. All drawn here, no files. ---- */
  try { var css = document.createElement('style'); css.id = 'skcss'; css.textContent = [
    '.skcone{position:absolute;left:0;top:0;pointer-events:none;z-index:60;transform-origin:50% 50%;transition:transform .32s ease-out,clip-path .32s ease-out}',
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
    '.skdom{position:absolute;left:0;top:0;width:34px;height:20px;margin:-12px 0 0 -17px;z-index:45;pointer-events:none;background:linear-gradient(#9a6a3c 0 55%,#6a4324 55%);border:1px solid #3a2414;border-radius:2px;box-shadow:0 2px 0 #2a1810,inset 0 1px 0 rgba(220,180,120,.45)}',
    '.skdom:before{content:"";position:absolute;left:3px;right:3px;top:2px;height:6px;background:repeating-linear-gradient(90deg,#8a5a32 0 6px,#5c3a20 6px 7px);opacity:.65}',
    '.skdt{position:absolute;width:6px;height:9px;background:#f3eee3;border:1px solid #2a2218;border-radius:1px;box-shadow:inset 1px 1px 0 #fff}',
    '.skdt:nth-child(1){left:5px;top:8px}.skdt:nth-child(2){left:12px;top:7px}.skdt:nth-child(3){left:19px;top:9px}',
    '.skdt:nth-child(4){left:8px;top:12px}.skdt:nth-child(5){left:16px;top:12px}.skdt:nth-child(6){left:23px;top:11px}',
    '.skdt:after{content:"";position:absolute;left:2px;top:2px;width:1.5px;height:1.5px;border-radius:50%;background:#2a2218;box-shadow:1.5px 3px 0 #2a2218}',
    '.skdt.go.l{animation:skdpl .7s ease-out}.skdt.go.r{animation:skdpr .7s ease-out}',
    '@keyframes skdpl{0%{transform:translate(-16px,-10px);opacity:0}30%{opacity:1}100%{transform:translate(0,0)}}',
    '@keyframes skdpr{0%{transform:translate(16px,-10px);opacity:0}30%{opacity:1}100%{transform:translate(0,0)}}',
    '@media (prefers-reduced-motion:reduce){.skpuff,.sknote,.skdt.go{animation-duration:.01s}.skcone{transition:none}}'
  ].join(''); document.head.appendChild(css); } catch (eS) {}
  ev('world:sk:ready');
  } catch (eK) { try { ev('world:sk:err:init:' + (eK && eK.message)); } catch (e2) {} }
})(window);
