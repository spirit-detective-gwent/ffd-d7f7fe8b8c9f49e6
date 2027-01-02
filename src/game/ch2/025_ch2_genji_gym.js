/* ===================== v6.5.38 batch 1: Genji's gym (Chapter 2) =====================
   Staging, ring fade, group camera, Genji walks home, lessons only start in the gym, new lesson lines.
   Plain walking only (110-130, under the 160 run cutoff in c2Walk). No new art. */
var G38 = {
  HOME: [740, 740],
  ROUTE_IN: [[850, 690], [880, 600]],
  STAGE: {
    fierce: { r: [898, 398, 2], a: [1085, 540, 1], g: [935, 480] },
    strategic: { r: [850, 455, 1], a: [955, 470, 1], g: [905, 585] },
    balanced: { r: [1040, 612, 0], a: [975, 600, 2], g: [890, 545] }
  },
  ROPES: { r: [842, 500], a: [842, 590] },
  RING: { r: [500, 520, 2], a: [650, 520, 1] },
  OUT: { r: [955, 505, 1], a: [1015, 508, 1] }, /* Release 3B: Aoi side-by-side with Ryo on ring exit (was [955, 595]: same column 90 px below, stacked on Ryo) */
  REF: [850, 470],
  RINGBOX: [340, 300, 800, 650],
  SP: 110, WSP: 120
};
function g38Ch2() { return typeof chN !== 'function' || chN() === 2; }
function g38Gym() { return !!(W.inside && W.inside.id === 'c2_gym' && g38Ch2()); }
function g38G() { return W.c2n && W.c2n.genji && W.c2n.genji.el ? W.c2n.genji : null; }
function g38Ang(s, x, y) { return Math.atan2(y - s.y, x - s.x); }
function g38FaceNpc(g, x, y) { if (!g) return; g.fa = g38Ang(g, x, y); if (typeof waddle === 'function') waddle(g, 0, g.fa); place(g, 0); }
function g38Put(s, x, y, dir) { if (!s || !s.el) return; s.actMove = 0; s.x = x; s.y = y; if (s.walker) { if (typeof v640MapStand === 'function') v640MapStand(s, dir); else { s.dir = dir; animWalk(s, 0); place(s, 0); } } else place(s, 0); }
function g38InRing(s) { s = s || W.ryo; var b = G38.RINGBOX; return !!(s && s.x > b[0] && s.x < b[2] && s.y > b[1] && s.y < b[3]); }
function g38Near(s, p, d) { return !!(s && p && Math.hypot(s.x - p[0], s.y - p[1]) <= (d || 12)); }
function g38Path() { return typeof v640LossPath === 'function' ? v640LossPath() : 'balanced'; }
/* place Ryo + Aoi (and Genji if asked) at the path's stage spots, all in the same tick */
function g38Place(p, withG) { var P = G38.STAGE[p] || G38.STAGE.balanced, r = W.ryo, a = W.aoi, g = g38G();
  g38Put(r, P.r[0], P.r[1], P.r[2]); if (a) g38Put(a, P.a[0], P.a[1], P.a[2]);
  g38Trail();
  if (withG && g) { g.actMove = 0; g.x = P.g[0]; g.y = P.g[1]; g38FaceNpc(g, r.x, r.y); }
  ev('world:g38:place:' + p + (withG ? ':g' : '')); }
function g38Staged(p) { var P = G38.STAGE[p] || G38.STAGE.balanced, g = g38G(); return g38Near(W.ryo, P.r) && g38Near(W.aoi, P.a) && (!g || g38Near(g, P.g)); }
/* a walk that steps around one standing sprite (keeps 60 px clear of it) */
function g38Detour(x0, y0, pts, o) { if (!o) return pts; var out = [], px = x0, py = y0;
  pts.forEach(function (q) { var dx = q[0] - px, dy = q[1] - py, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((o.x - px) * dx + (o.y - py) * dy) / L2)) : 0, cx = px + dx * t, cy = py + dy * t, d = Math.hypot(o.x - cx, o.y - cy);
    if (d < 56 && t > 0.02 && t < 0.98) { var L = Math.sqrt(L2) || 1, nx = -dy / L, ny = dx / L; if ((o.x - cx) * nx + (o.y - cy) * ny > 0) { nx = -nx; ny = -ny; }
      var k = 62 - d, w = [cx + nx * k, cy + ny * k]; if (typeof walkableAt !== 'function' || walkableAt(w[0], w[1])) out.push(w); else out.push([cx - nx * (62 + d), cy - ny * (62 + d)]); }
    out.push(q); px = q[0]; py = q[1]; }); return out; }
function g38Route(s, x, y, avoid) { var pts = null; try { pts = typeof findPath === 'function' ? findPath(s.x, s.y, x, y) : null; } catch (e) { pts = null; }
  if (!pts || !pts.length) pts = [[x, y]]; var last = pts[pts.length - 1]; if (Math.hypot(last[0] - x, last[1] - y) > 2) pts.push([x, y]);
  return g38Detour(s.x, s.y, pts, avoid); }
function g38WalkTo(s, x, y, sp, done, avoid) { if (!s || !s.el) { if (done) done(); return; } if (Math.hypot(s.x - x, s.y - y) < 3) { if (done) done(); return; } c2WalkPath(s, g38Route(s, x, y, avoid), sp || G38.WSP, done); }
/* Genji walks in from home on his fixed clear route, then one short last step */
function g38GenjiIn(p, done) { var g = g38G(), P = G38.STAGE[p] || G38.STAGE.balanced, r = W.ryo; if (!g) { if (done) done(); return; }
  if (g38Near(g, P.g, 8)) { g38FaceNpc(g, r.x, r.y); if (done) done(); return; }
  var pts = g38Near(g, G38.HOME, 20) ? G38.ROUTE_IN.concat([P.g]) : g38Route(g, P.g[0], P.g[1]);
  ev('world:g38:genji:in:' + p); c2WalkPath(g, pts, G38.SP, function () { g38FaceNpc(g, r.x, r.y); if (W.aoi) c2Face(W.aoi, g.x, g.y); ev('world:g38:genji:at:' + p); if (done) done(); }); }
/* the walk home after the closing line */
function c2GenjiHome(done) { var g = g38G(); if (!g || !g38Gym()) { if (done) done(); return; }
  var H = G38.HOME; if (g38Near(g, H, 8)) { g.x = H[0]; g.y = H[1]; g.fa = Math.PI / 2; waddle(g, 0, g.fa); place(g, 0); if (done) done(); return; }
  if (W.g38Home) { if (done) done(); return; } W.g38Home = 1; ev('world:g38:genji:home:go');
  var pts; if (g.x > 820 && g.y < 700) pts = (g.y < 590 ? [[880, 600]] : []).concat([[850, 690], H]); else pts = g38Route(g, H[0], H[1]);
  c2WalkPath(g, pts, G38.SP, function () { W.g38Home = 0; g.x = H[0]; g.y = H[1]; g.fa = Math.PI / 2; waddle(g, 0, g.fa); place(g, 0); ev('world:g38:genji:home'); if (done) done(); }); }
/* hand control back (the scene is over and no lesson took over) */
/* Aoi's follow trail runs from where she stands to Ryo, so she keeps her place instead of cutting into him */
function g38Trail() { var r = W.ryo, a = W.aoi; if (!r || !a) return; W.trail = []; for (var i = 0; i <= 20; i++) W.trail.push([a.x + (r.x - a.x) * i / 20, a.y + (r.y - a.y) * i / 20]); }
function g38Release(force) { if (!force && (W.c2lesBusy || W.dlg || W.fading || W.busy || W.g38Ring)) return false; g38Trail(); W.cut = false; W.g5busy = 0; W.camFocus = null; c2GenjiHome(); ev('world:g38:release'); return true; }

/* ---------- group camera: while W.camFocus is set, frame the group's middle instead of Ryo ---------- */
function g38CamAt() { var L = (W.camFocus || []).filter(function (s) { return s && s.el && s.x != null; }); if (!L.length) return null;
  var x = 0, y = 0; L.forEach(function (s) { x += s.x; y += s.y; }); x /= L.length; y /= L.length; var chh = W.vh / W.S; return camAt(x, y + chh * 0.12); }

/* ---------- dialogue (PLAN.md section 2) ---------- */
var G38_DIM = function (t) { return ['', '<p class="dim">' + t + '</p>']; };
C2SC.lesSneak = [['kurogane', 'Sneak Attack. First lesson.'], ['kurogane', 'Hit them before they square up.'],
  G38_DIM('Genji steps off the bag\u2019s blind side and taps it before it finishes swinging.'),
  ['kurogane', 'Front ambush: ten Spirit. From behind: twenty.'], ['aoi', 'Not on a boss. We earn that ourselves.'],
  ['aoi', 'So in the ring, one of us opens fast and the other one learns to read it.'],
  ['kurogane', 'Into the ring. Real cards, each other. Win the round and it sticks.']];
C2SC.lesAssist = [['kurogane', 'Sync Break. Your partner is not furniture.'],
  ['kurogane', 'Some of them hide behind a guard. Some of them only know how to swing. Look for the shield or the fist over their head.'],
  ['kurogane', 'Ryo. Your guard break lands on a shield while it is guarding: that guard shatters. Aoi. Your counter lands on a fist: that swing shatters.'],
  ['aoi', 'And then?'], ['kurogane', 'Then the one on the bench is already moving. The tag is free. They hit before the other side can breathe.'],
  ['ryo', 'And after that?'], ['kurogane', 'You pick who stays in. Once a round. A boss only breaks once a fight.'],
  ['kurogane', 'Watch. I raise a guard, then I give you a reason to swing.'],
  G38_DIM('Genji lifts his gloves, then drops one an inch. Aoi\u2019s eyes go straight to the gap.'),
  ['aoi', 'You\u2019re the shield, I\u2019m the fist. We find the break on each other first.'],
  ['kurogane', 'Spar each other. I call the tag when you earn it. Land the break and it sticks.']];
C2SC.lesCover = [['kurogane', 'Cover Up. Third lesson.'], ['kurogane', 'A string is not three fresh hits.'],
  ['kurogane', 'The first lands. Every hit after it, on that same card, is one lighter.'], ['aoi', 'A single punch is still a single punch.'],
  G38_DIM('Genji throws three slow jabs at Ryo\u2019s raised forearms. The first one stings. The next two barely land.'),
  ['ryo', '{quiet}\u2026Only the first one counted.{/quiet}'],
  ['kurogane', 'Now without me. One of you throws strings, the other covers. Then switch.'],
  ['aoi', 'Strings are half my deck. This will be quick.'], ['kurogane', 'Real cards. Clean round. Then it sticks.']];
var G38_BRIDGE = { ko: 'Since you\u2019re on my canvas anyway. Next lesson.', quest: 'You\u2019ve been busy out there. Good. Next lesson.' };
function g38PathLine(p) { if (p === 'fierce') return 'You charge before you look. So you learn to land first.'; if (p === 'strategic') return 'You see the tell. You just move late. So you learn to move first.';
  return 'You keep checking on ' + (SAVE.act === 'aoi' ? 'him' : 'her') + ' mid-fight. Fine. Then end it before it starts.'; }
function g38LessonLines(which, why) { var base = which === 'sneak' ? C2SC.lesSneak : which === 'assist' ? C2SC.lesAssist : C2SC.lesCover;
  return (which !== 'sneak' && G38_BRIDGE[why] ? [['kurogane', G38_BRIDGE[why]]] : []).concat(base); }
function g38WinLines(les, o) {
  if (les === 'sneak') return [['kurogane', 'There. You moved before ' + (o === 'aoi' ? 'she set her' : 'he set his') + ' feet.'], ['aoi', 'Front, ten. Behind, twenty. Now we do it to the coat\u2019s crews.']];
  if (les === 'assist') return [['kurogane', 'Felt how fast that tag came? Out there, your partner\u2019s already moving.'], ['ryo', 'Break it, tag, hit. Got it.']];
  return [['kurogane', 'First one lands, the rest come up short. That\u2019s a guard that thinks.'], ['kurogane', 'Good. Now do that to the gray coat.']]; }
function g38SparLines(win, o, les) {
  var L = win ? [[o, o === 'aoi' ? 'Fine. You win this one. Don\u2019t get used to it.' : 'Okay, okay. That counter was real.'], ['kurogane', 'Good. Now do that to the gray coat.']]
    : [[o, o === 'aoi' ? 'Elbows, Ryo. You keep dropping them.' : 'Ha! Gotcha. Rematch whenever.', { hype: o === 'ryo' ? 1 : 0 }], ['kurogane', '{slow}Lost a round, kept your teeth.{/slow}{p} Again tomorrow.']];
  if (les && win) return g38WinLines(les, o);
  if (les) L.push(['kurogane', 'The lesson\u2019s still open. Come find me when you want the round back.']);
  return L; }
var G38_READY_LINE = [['aoi', 'Genji will want to hear about this. He said he had another lesson for us.']];

/* ---------- ring: walk to the east ropes, fade in, Genji ringside as referee; and back out the same way ---------- */
function g38IntoRing(done) { var r = W.ryo, a = W.aoi, g = g38G(), n = 2; W.cut = true; W.path = []; W.g38Ring = 1; ev('world:g38:ring:walk');
  function both() { if (--n) return; fadeBlack(function () {
      g38Put(r, G38.RING.r[0], G38.RING.r[1], 2); g38Put(a, G38.RING.a[0], G38.RING.a[1], 1); g38Trail(); try { g38MatClamp(); } catch (eM) {}
      if (g) { g.actMove = 0; g.x = G38.REF[0]; g.y = G38.REF[1]; g.fa = Math.PI; waddle(g, 0, g.fa); place(g, 0); }
      rdyOn(r, 2); rdyOn(a, 1); W.camFocus = [r, a, g].filter(Boolean); camera(true); ev('world:g38:ring:in'); } /* the referee stays in frame */, function () { if (done) done(); }); }
  g38WalkTo(r, G38.ROPES.r[0], G38.ROPES.r[1], G38.WSP, function () { c2Face(r, G38.ROPES.r[0] - 50, G38.ROPES.r[1]); both(); }, g);
  if (a) g38WalkTo(a, G38.ROPES.a[0], G38.ROPES.a[1], G38.WSP, function () { c2Face(a, G38.ROPES.a[0] - 50, G38.ROPES.a[1]); both(); }, g); else both(); }
function g38OutOfRing(done) { var r = W.ryo, a = W.aoi, g = g38G(); W.cut = true; W.path = []; ev('world:g38:ring:outgo');
  fadeBlack(function () { if (r) rdyOff(r); if (a) rdyOff(a);
    g38Put(r, G38.OUT.r[0], G38.OUT.r[1], G38.OUT.r[2]); if (a) g38Put(a, G38.OUT.a[0], G38.OUT.a[1], G38.OUT.a[2]); g38Trail();
    if (g) { if (!g38Near(g, G38.REF, 30)) { g.x = G38.REF[0]; g.y = G38.REF[1]; } g38FaceNpc(g, r.x, r.y + 40); }
    W.camFocus = [r, a, g].filter(Boolean); camera(true); W.g38Ring = 0; ev('world:g38:ring:out'); }, function () { if (done) done(); }); }
/* HBX: the ring mat inside the ropes (world px; posts ~345-794 x 281-578). While Ryo is in the ring, partner-follow can never pull Aoi through or over the ropes */
var G38MAT = [384, 330, 760, 552];
function g38MatClamp() { var a = W.aoi, r = W.ryo, M = G38MAT; if (!a || !r || !a.el || !g38Gym() || !(W.g38Ring || g38InRing(r))) return false; if (r.x < M[0] || r.x > M[2] || r.y < M[1] || r.y > M[3]) return false;
  var nx = Math.max(M[0], Math.min(M[2], a.x)), ny = Math.max(M[1], Math.min(M[3], a.y)); var sep = Math.hypot(nx - r.x, ny - r.y); if (sep < 48) { var sx = nx >= r.x ? 1 : -1; nx = Math.max(M[0], Math.min(M[2], r.x + sx * 64)); if (Math.abs(nx - r.x) < 48) nx = Math.max(M[0], Math.min(M[2], r.x - sx * 64)); } if (nx === a.x && ny === a.y) return false; a.x = nx; a.y = ny; place(a, 0); return true; }
(function () { if (typeof follow !== 'function' || follow.g38m) return; var f0 = follow; follow = function (dt) { f0.apply(this, arguments); try { g38MatClamp(); } catch (e) {} }; follow.g38m = 1; })();
/* Back from the free ring menu: out the same way */
function g38RingBack() { if (!g38Gym() || !g38InRing()) return false; W.g5busy = 1; g38OutOfRing(function () { W.g5busy = 0; g38Release(true); }); return true; }

var c2SparGo37 = c2SparGo;
c2SparGo = function (lesson) { if (!g38Gym() || lesson === 'charge') return c2SparGo37(lesson);
  var r = W.ryo, a = W.aoi, o = other(SAVE.act); if (!a) return; W.g5busy = 1; W.cut = true; W.path = []; ev('world:c2:spar:enter:' + (lesson || 'free'));
  if (lesson === 'sneak' || lesson === 'assist' || lesson === 'cover') c2TrainHeal('start:' + lesson);
  c2SparSnap();
  g38IntoRing(function () {
    scene(null, [[o, o === 'aoi' ? 'Guard up, Ryo. I won\u2019t go easy.' : 'Don\u2019t cry when I win, Aoi.', { hype: o === 'ryo' ? 1 : 0 }], ['kurogane', 'Touch gloves.{p} Clean round.{p} Go.']], function () {
      rdyOff(r); rdyOff(a); W.cut = false; var id = c2SparFoe(o); ev('world:c2:spar:fight:' + id + ':' + (lesson || '')); fight([id], false, { dg: 'c2', dgk: 'spar', c2spar: 1, c2lesson: lesson || '', flv: 5 }); }); }); };
var c2SparEnter37 = c2SparEnter;
c2SparEnter = function () { if (!g38Gym()) return c2SparEnter37(); var a = W.aoi; if (!a) return; W.g5busy = 1; W.cut = true; W.path = []; ev('world:c2:spar:enter:free');
  g38IntoRing(function () { W.g5busy = 0; W.cut = false; c2RingMenu(); }); };

/* ---------- after the spar: fade out to the east ropes, the closing lines, then Genji walks home ---------- */
function g38LessonDone(which, after) { var L = SAVE.c2les = SAVE.c2les && typeof SAVE.c2les === 'object' ? SAVE.c2les : {}; if (which !== 'sneak' && which !== 'assist' && which !== 'cover') { if (after) after(); return; }
  L[which] = 1; W.c2lesBusy = 0; if (SAVE.c2lesReady === which) SAVE.c2lesReady = ''; var n = c2Condition(); cxAdd({ sneak: 'c2sneak', assist: 'c2assist', cover: 'c2cover' }[which], 1); save();
  c2TechShow(which, function () { if (typeof vitFlo === 'function' && n) vitFlo('hp', n); ev('world:c2:lesson:done:' + which); if (after) after(); }); }
var c2SparAfter37 = c2SparAfterArt;
c2SparAfterArt = function (win, st) { if (!g38Gym()) return c2SparAfter37(win, st);
  var les = st && st.ctx && st.ctx.c2lesson || '';
  if (les && !win) { W.c2lesBusy = 0; c2TrainHeal('loss:' + les); ev('world:c2:lesson:fail:' + les); }
  var o = other(SAVE.act), L = g38SparLines(win, o, les);
  function close() { ev('world:c2:spar:end:' + (win ? 'win' : 'lose')); W.dlg = false; if (!les && g38InRing()) { g38Trail(); W.cut = false; W.g5busy = 0; c2RingMenu(); return; } g38Release(true); }
  function talk() { var g = g38G(); W.camFocus = [W.ryo, W.aoi, g].filter(Boolean); W.cut = true;
    scene(null, L, function () { W.dlg = false; if (les && win) g38LessonDone(les, close); else close(); }); }
  if (les && g38InRing()) { W.cut = true; setTimeout(function () { g38OutOfRing(talk); }, 300); } else if (g38InRing()) { g38Put(W.ryo, G38.RING.r[0], G38.RING.r[1], 2); if (W.aoi) g38Put(W.aoi, G38.RING.a[0], G38.RING.a[1], 1); g38Trail(); rdyOn(W.ryo, 2); if (W.aoi) rdyOn(W.aoi, 1); setTimeout(talk, 300); } else setTimeout(talk, 500); };

/* ---------- 3rd loss: staged per path, Genji walks in from home ---------- */
var v640LossCine37 = v640LossCine;
v640LossCine = function (done) { if (!g38Gym()) return v640LossCine37(done);
  var p = g38Path(), r = W.ryo, a = W.aoi; if (!r || !r.el) { if (done) done(); return; }
  W.cut = true; W.dlg = true; W.path = []; r.v = 0; if (typeof sLock === 'function') sLock(1, 'loss3'); ev('world:v640:cin:start:' + p);
  if (!g38Near(r, G38.STAGE[p].r)) g38Place(p, false); var g = g38G(), dead = false;
  W.camFocus = [r, a, g].filter(Boolean); camera(true);
  function finish() { if (dead) return; dead = true; v640ClearPose(r); if (a) v640ClearPose(a);
    SAVE.sc = SAVE.sc || {}; SAVE.sc.v640LossCin = 1; SAVE.hp = MAXHP; save(); if (typeof hud === 'function') hud();
    try { if (AU) AU.play('pl_heal', { gain: 0.6 }); } catch (e) {}
    W.dlg = false; if (typeof sLock === 'function') sLock(0, 'loss3'); ev('world:v640:cin:end:' + p);
    if (done) done(); setTimeout(function () { g38Release(); }, 700); }
  function talk() { scene(null, c2sBreakRyo(p), function () {
      g38GenjiIn(p, function () { c2Face(r, g ? g.x : r.x, g ? g.y : r.y + 50);
        scene(null, c2sBreakGenji(p).concat([['kurogane', 'Losing three times isn\u2019t the problem. Not knowing WHY is. Get up.'], ['kurogane', g38PathLine(p)],
          ['kurogane', 'I\u2019m not fighting your fights for you. I show you once. You two work it out on each other.']]), finish); }); }); }
  if (p === 'fierce' && typeof g5Strip === 'function' && G5BAGSEQ && G5BAGSEQ[actWho(r)]) { var H = G5BAGSEQ[actWho(r)].red.hit, k = 0;
    var hit = { on: function (f) { if (H[f]) g5BagHit('bag_red', H[f]); } };
    (function round() { r.dir = 2; place(r, 0); g5Strip(r, G5ROW.red, [0, 1, 2, 3, 4, 5, 6, 7], 105, function () { if (++k < 2) round(); else { r.dir = 2; animWalk(r, 0); place(r, 0); setTimeout(talk, 250); } }, hit); })();
  } else setTimeout(talk, 900); };
/* the wake puts Ryo and Aoi on their stage spots in the same tick, so nobody snaps on screen */
var v640GymTravel37 = v640GymTravel;
v640GymTravel = function () { var S = c2S(); if (!g38Ch2() || S.e.lossArc || (S.e.c2loss | 0) < 3) return v640GymTravel37();
  ev('world:c2:wake:gym'); var p = g38Path(), P = G38.STAGE[p];
  c2Go('gym', [P.r[0], P.r[1], P.r[2]]); W.cool = Math.max(W.cool, 1.5); g38Place(p, false); W.cut = true; };
/* KO wakes that lead into lesson 2 or 3: wake on the stage spots, Genji walks over, then the wake lines */
function g38NextLesson() { var L = SAVE.c2les || {}, S = c2S(), kos = (SAVE.c2kos | 0) + 1, fac = typeof c2FacN === 'function' ? c2FacN() : 0; if (W.c2lesBusy || !(S.e && S.e.lossArc)) return '';
  if (!L.sneak) return 'sneak'; if (!L.assist) return kos >= 2 || fac >= 4 ? 'assist' : ''; if (!L.cover) return kos >= 3 || fac >= 6 ? 'cover' : ''; return ''; }
var c2GymWakeArt37 = c2GymWakeArt;
c2GymWakeArt = function () { if (!g38Ch2() || !g38NextLesson()) return c2GymWakeArt37();
  ev('world:c2:wake:gym'); var p = g38Path(), P = G38.STAGE[p]; c2Go('gym', [P.r[0], P.r[1], P.r[2]]); W.cool = Math.max(W.cool, 1.5);
  g38Place(p, false); W.cut = true; ev('world:g38:wake:stage:' + p);
  setTimeout(function () { var g = g38G(); W.camFocus = [W.ryo, W.aoi, g].filter(Boolean);
    g38GenjiIn(p, function () { scene(null, C2SC.gymWake, function () { W.dlg = false; ev('world:c2:wake:gym:end'); c2AfterKo(); setTimeout(function () { g38Release(); }, 700); }); }); }, 350); };

/* ---------- lessons start only in the gym; elsewhere they wait for you at Genji ---------- */
var c2LessonCheck37 = c2LessonCheck;
c2LessonCheck = function (why) { W.g38Why = why === 'ko' || why === 'quest' ? why : ''; try { return c2LessonCheck37(why); } finally { W.g38Why = ''; } };
function g38LesReady() { var w = SAVE.c2lesReady, L = SAVE.c2les || {}; return w && !L[w] ? w : ''; }
function g38MarkReady(which) { var L = SAVE.c2les = SAVE.c2les || {}; if (L[which] || g38LesReady() === which) return; SAVE.c2lesReady = which; save(); ev('world:g38:lesson:ready:' + which);
  c2Now(function () { scene(null, G38_READY_LINE, function () { W.dlg = false; toast('New lesson at Genji\u2019s gym.'); ev('world:g38:lesson:toast:' + which); }); }); }
function g38LessonGo(which, why) { var L = SAVE.c2les = SAVE.c2les || {}; if (L[which] || W.c2lesBusy === which) return;
  if (!why && g38LesReady() === which) why = 'quest'; if (SAVE.c2lesReady === which) { SAVE.c2lesReady = ''; save(); }
  if (which === 'sneak') { v640MarkDescent(); if (AU && AU.music) AU.music('c2descent'); }
  W.c2lesBusy = which; ev('world:c2:lesson:offer:' + which); ev('world:g38:lesson:why:' + (why || 'menu'));
  var lines = g38LessonLines(which, why), tip = which === 'sneak' ? 'c2sneak' : which === 'assist' ? 'c2assist' : 'c2cover', p = g38Path();
  function talk() { var g = g38G(); W.cut = true; W.camFocus = [W.ryo, W.aoi, g].filter(Boolean);
    scene(null, lines, function () { helpTip(tip, { modal: 1, done: function () { c2LessonSpar(which); } }); }); }
  c2Now(function () { W.cut = true; W.path = [];
    if (g38Staged(p)) { talk(); return; }
    if (g38Near(W.ryo, G38.STAGE[p].r) && g38Near(W.aoi, G38.STAGE[p].a)) { g38GenjiIn(p, talk); return; }
    fadeBlack(function () { g38Place(p, true); W.camFocus = [W.ryo, W.aoi, g38G()].filter(Boolean); camera(true); }, talk); }); }
var c2LessonOffer37 = c2LessonOffer;
c2LessonOffer = function (which, why) { if (which !== 'sneak' && which !== 'assist' && which !== 'cover') return; why = why || W.g38Why || '';
  if (!g38Ch2()) return c2LessonOffer37(which);
  if (c2Room() !== 'gym') { g38MarkReady(which); return; }
  if (!g38Gym()) return c2LessonOffer37(which);
  g38LessonGo(which, why); };
/* talking to Genji while a lesson waits starts it, with the quest bridge */
var c2Genji37 = c2Genji;
c2Genji = function () { if (g38Gym() && g38LesReady() && !W.c2lesBusy) { var w = g38LesReady(); ev('world:g38:genji:ready:' + w); c2LessonOffer(w, 'quest'); return; } return c2Genji37(); };

/* ---------- Genji's Talk spot follows his sprite whenever he is away from home; quest marker while a lesson waits ---------- */
function g38Spot() { var D = INT.c2_gym; return D && D.spots && D.spots.find(function (s) { return s.id === 'genji'; }); }
var G38_SPOT0 = null;
function g38SpotSync() { var s = g38Spot(), g = g38G(); if (!s) return; if (!G38_SPOT0) G38_SPOT0 = { r: s.r.slice(), at: s.at.slice() };
  if (g && g38Gym() && Math.hypot(g.x - G38.HOME[0], g.y - G38.HOME[1]) > 8) { var x = Math.round(g.x), y = Math.round(g.y); s.r = [x - 50, y - 110, x + 50, y + 30]; s.at = [x, y + 60]; }
  else { s.r = G38_SPOT0.r.slice(); s.at = G38_SPOT0.at.slice(); } }
var c2Tags37 = c2Tags;
c2Tags = function (id, D) { if (id === 'c2_gym') g38SpotSync(); var out = c2Tags37(id, D);
  if (id === 'c2_gym') g38Mark(); return out; };
/* the same '!' quest marker the street quest givers wear, over Genji while a lesson waits */
function g38Mark() { var g = g38G(); if (!g) return; var m = g.el.querySelector('.qmark'), on = g38Ch2() && !!g38LesReady();
  if (!on) { if (m && m.dataset.g38) m.remove(); return; } if (!m) { m = document.createElement('i'); m.className = 'qmark sqw'; m.dataset.g38 = 1; g.el.appendChild(m); } m.textContent = '!'; m.style.color = '#fff'; }
var c2Sig37 = c2Sig;
c2Sig = function () { var g = g38G(), k = ''; if (g && W.inside && W.inside.id === 'c2_gym') { k = Math.hypot(g.x - G38.HOME[0], g.y - G38.HOME[1]) > 8 ? Math.round(g.x / 6) + ',' + Math.round(g.y / 6) : 'h'; }
  return c2Sig37() + ':g38' + k + (g38LesReady() ? 'r' : ''); };
/* ===================== end v6.5.38 batch 1 ===================== */

