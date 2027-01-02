/* Boss sheets stay on the bosses. Civilians keep the names and art they already had. */
(function () {
  var crew = [
    ['kuroda', 'mb2_arcade'],
    ['jin', 'mb2_game'],
    ['masa', 'mb2_depot']
  ];
  crew.forEach(function (p) {
    var fig = IMG[p[0] + '_fig'], map = IMG[p[0] + '_map'];
    if (fig) { IMG[p[1] + '_fig'] = fig; PT[p[1]] = p[0] + '_fig'; }
    if (map) IMG[p[1] + '_map'] = map;
    ['walk', 'idle', 'hurt'].forEach(function (s) { if (IMG[p[0] + '_' + s]) IMG[p[1] + '_' + s] = IMG[p[0] + '_' + s]; });
  });
  ['kuroda', 'jin', 'masa', 'bouncer', 'enforcer', 'informant', 'mb2_arcade', 'mb2_game', 'mb2_sento', 'mb2_depot'].forEach(function (id) {
    if (IMG[id + '_walk']) { SHC[id + '_walk'] = 8; BW_IDS[id] = 1; }
    if (IMG[id + '_idle']) SHC[id + '_idle'] = 4;
    if (IMG[id + '_hurt']) SHC[id + '_hurt'] = 4;
  });
  if (IMG.enforcer_rdy) SHC.enforcer_rdy = 4;
  if (IMG.enforcer_fig) { PT.enforcer = 'enforcer_fig'; NM.enforcer = 'Alley Enforcer'; }
  if (IMG.informant_fig) { PT.informant = 'informant_fig'; NM.informant = 'Taro'; }
  if (IMG.ryo_sparkn) { SHC.ryo_sparkn = 4; SHR.ryo_sparkn = 4; }
  if (IMG.ryo_sitwrap) { SHC.ryo_sitwrap = 1; SHR.ryo_sitwrap = 1; }
  if (IMG.aoi_sparkn) { SHC.aoi_sparkn = 4; SHR.aoi_sparkn = 4; }
  if (typeof C2K !== 'undefined') C2K.enforcer = 1;
  BW_IDS.enforcer = 1; SHC.enforcer_walk = 8; SHC.enforcer_idle = 4;
})();

function v640HoldSheet(s, sh) {
  if (!s || !s.el || !IMG[sh]) return;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  s.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
  var w = s.el.offsetWidth || SPW, h = s.el.offsetHeight || SPH, f = 0, cols = shCols(sh);
  frameBg(s.el, sh, 0, 0, w, h);
  s._v640t = setInterval(function () {
    if (!s.el || !s.el.isConnected) { clearInterval(s._v640t); s._v640t = 0; return; }
    f = (f + 1) % cols;
    frameBg(s.el, sh, f, 0, s.el.offsetWidth || w, s.el.offsetHeight || h);
  }, 180);
}
var V640_POLE = [3300, 2668]; /* v6.5.60: Ban's lantern post, the lane at the end of Lucky 7 (was the dock lamp 3940,3318) */
function v640Lean(s) {
  if (!s || !s.el) return;
  var img = s.el.querySelector('img.lean'); if (img) img.remove();
  var extra = s.el.querySelector('i.lean-sh'); if (extra) extra.remove();
  var ws = s.el.querySelector('i.wshadow'); if (ws) ws.style.display = '';
  s.k = 1;
  s.el.style.width = Math.round(SPW) + 'px';
  s.el.style.height = Math.round(SPH) + 'px';
  s.el.style.overflow = '';
  s.x = V640_POLE[0];
  s.y = V640_POLE[1] + 22;
  if (s._v640lean) { if (typeof place === 'function') place(s, 0); return; }
  s._v640lean = 1;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  try { if (s.loop && typeof celLoopOff === 'function') celLoopOff(s); } catch (e) {}
  s.el.dataset.bw = '';
  s.bw = undefined;
  s.el.style.backgroundImage = '';
  if (typeof waddle === 'function') waddle(s, 0, Math.PI / 2);
  if (typeof place === 'function') place(s, 0);
}
function v640ScoutLive() { var S = c2S(); return !!(S && S.qa === 'cq2_scout' && (S.e.c2loss | 0) < 3); }
function v640EnfSync() {
  if (c2Room() !== 'town' || !IMG.enforcer_map || !W.c2n) return;
  if (!v640ScoutLive()) {
    if (W.c2n.enforcer && W.c2n.enforcer.el) { try { W.c2n.enforcer.el.remove(); } catch (e) {} W.c2n.enforcer = null; }
    return;
  }
  if (!W.c2n.enforcer) {
    var enf = c2Npc('enforcer', V640_POLE[0] + 34, V640_POLE[1] + 52, 0);
    enf.el.dataset.npc = 'enforcer'; W.c2n.enforcer = enf;
  }
  v640Lean(W.c2n.enforcer);
}
/* v6.5.41 batch 11: the Lantern Alley informant stands like every other town NPC (cel idle loop). */
function v641InfStand(s) {
  if (!s || !s.el) return;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  s.k = C2K.informant || 1.15;
  if (typeof waddle === 'function') waddle(s, 0, Math.PI / 2);
  if (typeof place === 'function') place(s, 0);
}
function v640Dress() {
  if (!W.c2n) return;
  v640HoldSheet(W.c2n.bouncer, 'bouncer_idle');
  v640Lean(W.c2n.enforcer);
  v641InfStand(W.c2n.informant);
}
var V640_GATE = [3196, 2600, 3420, 2780];
function v640EnfGate() {
  if (c2Room() !== 'town' || !W.ryo || !W.c2n) return;
  v640EnfSync();
  if (!W.c2n.enforcer || !v640ScoutLive()) return;
  v640Lean(W.c2n.enforcer);
  var S = c2S();
  if ((S.e.c2loss | 0) >= 3 || W.dlg || W.busy || W.c2busy || W.v640EnfLock) return;
  var r = W.ryo, g = V640_GATE;
  if (r.x < g[0] || r.x > g[2] || r.y < g[1] || r.y > g[3]) return;
  W.v640EnfLock = 1; W.path = []; r.v = 0;
  v640Enforcer();
}
function v640Kneel(who) {
  var s = actorSp(who === 'aoi' ? 'aoi' : 'ryo');
  if (!s || !s.el) return;
  var w = spWho(s), sh = w + '_sparkn';
  if (!IMG[sh]) return;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  var old = s.el.querySelector('.v640kn'); if (old) old.remove();
  s.sheet = sh; s.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
  /* Release 3B: the real one-knee pose. sparkn row 0 / row 3 are standing; row 1 kneels facing left, row 2 kneels facing right.
     Pick the side row from the facing, so a kneel never renders the standing (0,0) frame. */
  var kRow = (s.dir === 1) ? 1 : 2;
  if (s.dir !== 1 && s.dir !== 2) s.dir = 2;
  frameBg(s.el, sh, 0, kRow, SPW * (s.k || 1), SPH * (s.k || 1));
  s.el.dataset.kn = 'still'; s.el.dataset.knRow = String(kRow);
  ev('world:kneel:' + w);
}
if (root.V640) root.V640.kneel = v640Kneel;
if (root.V640) root.V640.lines = function (kind) { return kind === 'report' ? c2ReportLines() : c2TellLines(); };
if (root.V640) root.V640.bando = function (pk) {
  W.v640ForcePk = pk || 'balanced';
  try { var S = fldS(); S.e.bond = 0; S.e.bondRun = 0; S.e.crash = 1; W.fldBondOn = 0; W.fldCue = 1; } catch (e) {}
  if (W.v640BandoT) { clearTimeout(W.v640BandoT); W.v640BandoT = 0; }
  if (typeof fldGo === 'function') fldGo('track');
  W.v640BandoT = setTimeout(function () { W.v640BandoT = 0; W.fldCue = 0; fldBondScene(); }, 250);
};
/* Map kneel and crouch are not used after a spar or in a training scene. Both stay on the standing walk sheet. */
function v640MapStand(s, dir) {
  if (!s || !s.el) return;
  if (s.act && typeof actStop === 'function') actStop(s, true);
  if (typeof rdyOff === 'function') rdyOff(s);
  s.k = 1; s.lean = 0; s.run = 0;
  if (dir != null) s.dir = dir;
  s.el.style.width = Math.round(SPW) + 'px';
  s.el.style.height = Math.round(SPH) + 'px';
  s.el.classList.remove('lying', 'cinL', 'acting');
  delete s.el.dataset.kn; delete s.el.dataset.hurt;
  s.sheet = null; s.el.dataset.bw = ''; s.bw = undefined;
  var old = s.el.querySelector('.v640kn'); if (old) old.remove();
  if (typeof animWalk === 'function') animWalk(s, 0);
  else if (typeof place === 'function') place(s, 0);
}
function v640SparStand() {
  [W.ryo, W.aoi].forEach(function (s) { v640MapStand(s, s && s.dir); });
  document.querySelectorAll('.wlie,.wdown').forEach(function (e) { e.remove(); });
  ev('world:spar:stand');
}
var c2SparAfterArt = c2SparAfter;
c2SparAfter = function (win, st) { W.v640KneelWho = ''; v640SparStand(); return c2SparAfterArt(win, st); };

function v640LossPath() { var p = typeof c2Path === 'function' ? c2Path() : 'balanced'; return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
var V640_LOSS_SAY = {
  fierce: [
    [['aoi', '{fast}You charged in like a bull.{/fast}'], ['ryo', '{slow}They were right there.{/slow}'], ['aoi', '{fast}And now you are on the floor.{/fast}'], ['ryo', '{slow}I had them.{/slow}'], ['aoi', 'I know.{p} {slow}I\u2019m still here.{/slow} Get up.'], ['kurogane', 'Sit.{p} Then get up.']],
    [['aoi', '{fast}You charged in like a bull again.{/fast}'], ['ryo', '{quiet}Don\u2019t.{/quiet}'], ['aoi', '{fast}Same charge. Same floor.{/fast}'], ['ryo', '{fast}I heard you the first time.{/fast}'], ['aoi', 'Then stop making me say it.{p} {quiet}I\u2019m worried.{/quiet}'], ['kurogane', 'Sit.{p} Then get up.']]
  ],
  strategic: [
    [['aoi', 'They read every move before you made it.'], ['ryo', 'Yeah.{p} {slow}First time anyone\u2019s out-read me.{/slow}'], ['aoi', '{brisk}Us. So we read them back.{/brisk}'], ['ryo', 'The tell. Before the hit.'], ['aoi', '{brisk}You find it. I\u2019ll time it.{/brisk}'], ['kurogane', 'Sit.{p} Then get up.']],
    [['aoi', 'Same read. You saw it and still walked in.'], ['ryo', '{slow}I saw it late.{/slow}'], ['aoi', 'Late is how you end up here.'], ['ryo', '{brisk}Then I stop watching hands. Feet move first.{/brisk}'], ['aoi', '{brisk}Feet. Then I take shoulders.{/brisk}'], ['kurogane', 'Sit.{p} Then get up.']]
  ],
  balanced: [
    [['aoi', 'That was bad, Kazan. Really bad.'], ['ryo', '{quiet}You okay? He clipped you too.{/quiet}'], ['aoi', 'You\u2019re on the gym floor. Asking about me.'], ['ryo', '{slow}Peachy.{/slow}'], ['aoi', 'You\u2019re a bad liar. Come on.'], ['kurogane', 'Sit.{p} Then get up.']],
    [['aoi', 'Fine again?'], ['ryo', '{slow}Peachy.{/slow}'], ['aoi', '{quiet}Your hands are shaking.{/quiet}'], ['ryo', '{quiet}It\u2019s cold in here.{/quiet}'], ['aoi', 'It\u2019s not the cold.{p} I can see it. Sit.'], ['kurogane', 'Sit.{p} Then get up.']]
  ]
};
function v640LossSay(n) { var L = V640_LOSS_SAY[v640LossPath()]; return L[n >= 2 ? 1 : 0]; }
function v640Pose(s, sh, row) {
  if (!s || !s.el || !IMG[sh]) return false;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  try { if (s.loop && typeof celLoopOff === 'function') celLoopOff(s); } catch (e) {}
  s.el.dataset.bw = ''; s.bw = undefined; s.sheet = sh;
  s.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
  frameBg(s.el, sh, 0, row || 0, SPW * (s.k || 1), SPH * (s.k || 1));
  s.el.dataset.kn = 'still';
  if (typeof place === 'function') place(s, 0);
  return true;
}
function v640ClearPose(s) {
  if (!s || !s.el) return;
  delete s.el.dataset.kn; s.sheet = null; s.el.dataset.bw = ''; s.bw = undefined;
  if (s._v640t) { clearInterval(s._v640t); s._v640t = 0; }
  if (s.walker && typeof animWalk === 'function') animWalk(s, 0);
  else if (typeof waddle === 'function') waddle(s, 0, s.fa != null ? s.fa : Math.PI / 2);
  if (typeof place === 'function') place(s, 0);
}
function v640Jabs(s, n, done) {
  var i = 0, stopped = false;
  var t = setInterval(function () {
    if (stopped || !s || !s.el) { clearInterval(t); return; }
    if (typeof place === 'function') place(s, i % 2 ? 8 : 0);
    try { if (AU) AU.play(i % 2 ? 'hit' : 'fist', { gain: 0.42 }); } catch (e) {}
    if (++i >= n) { stopped = true; clearInterval(t); if (typeof place === 'function') place(s, 0); if (done) done(); }
  }, 280);
  return t;
}
/* Standing rule: every cinematic uses the in-game characters acting on screen. Never picture plates. */
function v640LossCine(done) {
  var p = v640LossPath(), r = W.ryo, a = W.aoi;
  var line = typeof c2sBreakTxt === 'function' ? c2sBreakTxt(p) : 'I couldn\u2019t beat him.';
  var coach = 'Losing three times isn\u2019t the problem. Not knowing WHY is. Get up.';
  if (!r || !r.el) { if (done) done(); return; }
  W.cut = true; W.dlg = true; W.path = []; r.v = 0;
  if (typeof sLock === 'function') sLock(1, 'loss3');
  ev('world:v640:cin:start:' + p);
  var jabT = 0, dead = false;
  function cam() { try { camera(true); } catch (e) {} }
  var aoiHome = a ? [a.x, a.y] : null;
  function finish() {
    function unlock() {
      if (dead) return; dead = true;
      if (jabT) { clearInterval(jabT); jabT = 0; }
      v640ClearPose(r); if (a) v640ClearPose(a);
      var g0 = W.c2n && W.c2n.genji; if (g0) v640ClearPose(g0);
      SAVE.sc = SAVE.sc || {}; SAVE.sc.v640LossCin = 1;
      SAVE.hp = MAXHP; save(); if (typeof hud === 'function') hud();
      try { if (AU) AU.play('pl_heal', { gain: 0.6 }); } catch (e) {}
      W.dlg = false; W.cut = false;
      if (typeof sLock === 'function') sLock(0, 'loss3');
      ev('world:v640:cin:end:' + p);
      if (done) done();
    }
    if (p === 'balanced' && a && aoiHome && typeof c2WalkPath === 'function') {
      c2WalkPath(a, [[1025, 470], [890, 470], [890, 820], aoiHome], 110, unlock);
      return;
    }
    unlock();
  }
  function genjiIn() {
    if (dead) return;
    if (jabT) { clearInterval(jabT); jabT = 0; }
    var g = W.c2n && W.c2n.genji;
    if (!g && typeof c2Npc === 'function') { g = c2Npc('kurogane', 640, 930, -Math.PI / 2); if (W.c2n) W.c2n.genji = g; }
    scene(null, [['ryo', line]], function () {
      if (dead) return;
      if (!g || typeof c2Walk !== 'function') { scene(null, [['kurogane', coach]], finish); return; }
      g.x = 640; g.y = 930; if (typeof place === 'function') place(g, 0); cam();
      var gx = p === 'strategic' ? 320 : r.x + 46, gy = p === 'strategic' ? 870 : Math.min(r.y + 16, 800);
      c2Walk(g, gx, gy, 110, function () {
        if (typeof waddle === 'function') waddle(g, 0, Math.atan2(r.y - g.y, r.x - g.x));
        scene(null, [['kurogane', coach]], finish);
      });
    });
  }
  if (p === 'fierce') {
    r.x = 570; r.y = 710; r.dir = 2;
    v640MapStand(r, 2); if (a) v640MapStand(a, a.dir);
    if (a && typeof c2Walk === 'function') c2Walk(a, 760, 850, 130, function () { if (typeof c2Face === 'function') c2Face(a, r.x, r.y); });
    cam();
    jabT = v640Jabs(r, 6, genjiIn);
  } else if (p === 'strategic') {
    r.x = 170; r.y = 870; r.dir = 0;
    v640MapStand(r, 0); if (a) v640MapStand(a, a.dir);
    cam();
    if (a && typeof c2Walk === 'function') c2Walk(a, 245, 888, 120, function () { if (typeof c2Face === 'function') c2Face(a, r.x, r.y); try { if (AU) AU.play('tap', { gain: 0.4 }); } catch (e) {} setTimeout(genjiIn, 450); });
    else setTimeout(genjiIn, 600);
  } else {
    /* In the gap between the red bag (body ends x 986) and the black bag (body starts x 1064), feet above the bag (y 230) so the chalkboard shows his whole body. */
    r.x = 1000; r.y = 220; r.dir = 3;
    if (typeof animWalk === 'function') animWalk(r, 0); else if (typeof place === 'function') place(r, 0);
    cam();
    /* Right of the ring (edge x 800, sprite half-width 32), below the bags, then up the gap. */
    var up = [[890, 820], [890, 470], [1025, 470], [1025, 340]];
    var goUp = typeof c2WalkPath === 'function' ? function (fn) { c2WalkPath(a, up, 110, fn); } : function (fn) { c2Walk(a, 1025, 290, 110, fn); };
    if (a && typeof c2Walk === 'function') goUp(function () {
      if (typeof place === 'function') place(r, 0);
      if (typeof c2Face === 'function') c2Face(a, r.x, r.y);
      try { if (AU) AU.play('tap', { gain: 0.35 }); } catch (e) {}
      setTimeout(genjiIn, 400);
    });
    else setTimeout(genjiIn, 500);
  }
}
function v640GymTravel() { ev('world:c2:wake:gym'); c2Go('gym', [640, 780, 3]); W.cool = Math.max(W.cool, 1.5); }
var c2GymWakeArt = c2GymWake;
c2GymWake = function () {
  var S = c2S(); W.v640EnfLock = 0;
  if (S.e.lossArc) { c2GymWakeArt(); return; }
  var kind = W.v640LossKind || 'one'; W.v640LossKind = '';
  S.e.c2loss = (S.e.c2loss | 0) + 1; var n = S.e.c2loss; save(); ev('world:c2:loss:' + n + ':' + kind);
  if (n >= 3 && W.c2n && W.c2n.enforcer && W.c2n.enforcer.el) { try { W.c2n.enforcer.el.remove(); } catch (e) {} W.c2n.enforcer = null; }
  v640GymTravel();
  if (n < 3) {
    setTimeout(function () { scene(null, v640LossSay(n), function () { W.dlg = false; }); }, 350);
    return;
  }
  setTimeout(function () {
    v640LossCine(function () {
      var S2 = c2S(); S2.e.trained = 1; S2.e.lossArc = 1; SAVE.c2kos = (SAVE.c2kos | 0) + 1; save(); ev('world:c2:lossarc');
      SAVE.hp = MAXHP; save(); if (typeof hud === 'function') hud(); W.v640FullSpar = 1; W.dlg = false;
      v640MarkDescent();
      if (c2Room() === 'gym' && AU && AU.music) AU.music('c2descent');
      if (typeof c2LessonOffer === 'function') c2LessonOffer('sneak');
    });
  }, 350);
};
function v640EnforcerFoe() {
  var CH = root.ENGINE && root.ENGINE.chars ? root.ENGINE.chars() : null, base = CH && (CH.c2_hustler || CH.bouncer || {});
  if (CH && base) CH.enforcer = Object.assign({}, base, { name: 'Alley Enforcer', title: 'Lucky 7 lane', hp: base.hp || 46, story: 1, art: 'enforcer_fig', fig: 'enforcer_fig', dbl: 2, dblSp: 40 });
  NM.enforcer = 'Alley Enforcer'; PT.enforcer = 'enforcer_fig';
  return 'enforcer';
}
function v640Enforcer() {
  var S = c2S();
  v640EnforcerFoe();
  if ((S.e.c2loss | 0) >= 3) { scene(null, [['', '<p class="dim">The lane past Lucky 7 is empty. The enforcer is gone.</p>']]); return; }
  var n = S.e.c2loss | 0, job = n === 0 ? 'Turn around. This isn\'t your business.' : n === 1 ? 'I said turn around. You don\'t go further.' : 'Last time. Turn around.';
  var enfLines = [['enforcer', job], ['ryo', n ? 'Move.' : 'We\'re walking.']];
  var goEnf = function () { W.v640EnfLoss = 1; fight(['enforcer'], false, { dg: 'c2', dgk: 'enforcer', flv: 5, enfDoom: 1 }); };
  if (!n) bossEnt('enforcer', enfLines, goEnf); else scene(null, enfLines, goEnf);
}
function v640Informant() {
  if (c2Room() !== 'town') return;
  var S = c2S();
  scene(null, (typeof c2InformantLines === 'function' ? c2InformantLines() : []).concat(typeof c2TellLines === 'function' ? c2TellLines() : []), function () {
    S.e.informant = 1; if (typeof c2ScoutSync === 'function') c2ScoutSync(); if (typeof c2MaskTetsu === 'function') c2MaskTetsu(); save(); if (typeof c2QStep === 'function' && c2QA() === CQ.scout) c2QStep(CQ.scout, 1); ev('world:c2:informant');
  });
}
var c2PopArt = c2Pop;
c2Pop = function () {
  c2PopArt();
  if (c2Room() !== 'town' || !IMG.enforcer_map) return;
  try {
    if (v640ScoutLive()) { var enf = c2Npc('enforcer', V640_POLE[0] + 34, V640_POLE[1] + 52, 0); enf.el.dataset.npc = 'enforcer'; W.c2n.enforcer = enf; }
    if (IMG.informant_map) { var inf = c2Npc('informant', 4352, 3346, Math.PI / 2); inf.el.dataset.npc = 'informant'; W.c2n.informant = inf; }
    v640Dress();
  } catch (e) {}
};
var c2TagsArt = c2Tags;
c2Tags = function (id, D) {
  var out = c2TagsArt(id, D);
  if (c2Room() !== 'town' || !W.c2n) return out;
  if (W.c2n.enforcer) out.push({ key: 'c2_town:enforcer', lab: 'Talk', x: W.c2n.enforcer.x, y: W.c2n.enforcer.y - 96, ax: W.c2n.enforcer.x, ay: W.c2n.enforcer.y + 36, R: 96, fn: v640Enforcer });
  if (W.c2n.informant) out.push({ key: 'c2_town:informant', lab: 'Talk', x: W.c2n.informant.x, y: W.c2n.informant.y - 96, ax: W.c2n.informant.x, ay: W.c2n.informant.y + 36, R: 96, fn: v640Informant });
  return out;
};
var c2FrameEnf = c2Frame;
c2Frame = function (dt) { c2FrameEnf(dt); v640EnfGate(); };

function v640Sheet(s, sh, fr) {
  if (!s || !s.el || !IMG[sh]) return;
  s.el.style.opacity = '1'; s.el.style.visibility = '';
  s.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
  frameBg(s.el, sh, fr || 0, 0, SPW * (s.k || 1), SPH * (s.k || 1));
}
function v640Apart(ax, ay, bx, by, gap) {
  var dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
  return [bx - dx / d * gap, by - dy / d * gap];
}
function v640BandoPlay(pk, done) {
  var R = FLDG.track, r = actorSp('ryo'), a = actorSp('aoi'), ban = fldTakeBando();
  W.cut = 1; W.dlg = true; W.path = []; r.v = 0; if (a) a.v = 0;
  function tell(lines) { scene(null, lines, done); }
  function rise(next) {
    v640Sheet(ban, 'bando_kn', 0);
    setTimeout(function () { v640Sheet(ban, IMG.bando_idle ? 'bando_idle' : 'bando_walk', 2); if (next) next(); }, 700);
  }
  function patrol(next) {
    var x0 = ban.x, y0 = ban.y; ban.runK = 1;
    actTo(ban, x0 + 72, y0, 76, function () {
      actTo(ban, x0 + 72, y0 + 48, 76, function () {
        actTo(ban, x0 + 8, y0 + 48, 76, function () { ban.runK = 0; place(ban, 0); next(); });
      });
    });
  }
  patrol(function () {
    if (pk === 'fierce') {
      r.run = 1; ban.runK = 1;
      /* Meet on each runner's own side of the midpoint. The old targets were each other's start, so they crossed and swapped. */
      var mx = (r.x + ban.x) / 2, my = (r.y + ban.y) / 2;
      var rdx = r.x - mx, rdy = r.y - my, rd = Math.hypot(rdx, rdy) || 1;
      var bdx = ban.x - mx, bdy = ban.y - my, bd = Math.hypot(bdx, bdy) || 1;
      var hold = 34;
      var meet = [mx + rdx / rd * hold, my + rdy / rd * hold];
      var meetB = [mx + bdx / bd * hold, my + bdy / bd * hold];
      var left = 2;
      function both() { if (--left <= 0) clash(); }
      actTo(r, meet[0], meet[1], 150, both);
      actTo(ban, meetB[0], meetB[1], 140, both);
      function clash() {
        r.run = 0; ban.runK = 0;
        if (AU && AU.play) AU.play('clash', { gain: 0.9 });
        if (typeof fldFlash === 'function') fldFlash();
        fldLie(ban, function () {
          v640Kneel('ryo');
          setTimeout(function () {
            if (ban._lie) { try { ban._lie.remove(); } catch (e) {} ban._lie = null; }
            rise(function () {
              if (r.el) { delete r.el.dataset.kn; r.sheet = null; }
              place(r, 0);
              var go = function () { tell([['', '<p class="dim">They both ran in. The clash put Bando down and Ryo on a knee. Bando gets to a knee, then stands. Aoi runs up.</p>'], ['ryo', 'Out of my lane.', { hype: 1 }]]); };
              if (a) actTo(a, r.x + 50, r.y + 28, 170, go); else go();
            });
          }, 520);
        });
      }
      return;
    }
    if (pk === 'strategic') {
      r.run = 1;
      var spot = v640Apart(r.x, r.y, ban.x, ban.y, 40);
      actTo(r, spot[0], spot[1], 155, function () {
        r.run = 0;
        if (AU && AU.play) AU.play('place', { gain: 0.75 });
        var slide = v640Apart(r.x, r.y, ban.x, ban.y, 110);
        fldLie(ban, function () {
          actTo(ban, slide[0], slide[1], 70, function () {
            if (ban._lie && ban.el) ban._lie.style.transform = ban.el.style.transform;
            var near = v640Apart(r.x, r.y, ban.x, ban.y, 64);
            actTo(r, near[0], near[1], 68, function () {
              var up = function () {
                if (ban._lie) { try { ban._lie.remove(); } catch (e) {} ban._lie = null; }
                if (ban.el) ban.el.style.visibility = '';
                rise(function () { tell([['', '<p class="dim">Ryo runs in and trips him. Bando falls and slides. Ryo walks up. Aoi walks up. Bando gets to a knee, then stands.</p>'], ['ryo', 'Moved that hurdle an inch. He never looks down.']]); });
              };
              if (a) actTo(a, r.x + 48, r.y + 30, 68, up); else up();
            });
          });
        });
      });
      return;
    }
    var center = lw(R, [520, 470]);
    actTo(r, center[0], center[1], 68, function () {
      if (typeof actSay === 'function') actSay(r, 'Bando!', 700);
      if (AU && AU.play) AU.play('tick', { gain: 0.45 });
      ban.runK = 0;
      var to = v640Apart(ban.x, ban.y, r.x, r.y, 70);
      actTo(ban, to[0], to[1], 66, function () {
        waddle(ban, 0, Math.atan2(r.y - ban.y, r.x - ban.x));
        tell([['', '<p class="dim">Ryo walks back to the middle and calls. Bando stops and walks over. He stops short of Ryo.</p>'], ['ryo', 'Bando. Stop.']]);
      });
    });
  });
}
/* v6.5.3: the track scene lives in fielddg.js. This file no longer replaces it. */
function v640JobAt(D) {
  if (!D || !C2W || !C2W.doors) return null;
  var loc = D.loc || '', doors = C2W.doors;
  if (/Club|Behind the club/i.test(loc)) return [C2BOUNCER[0], C2BOUNCER[1] + 90];
  if (/Game Center/i.test(loc) && doors.gamectr) return doors.gamectr.at.slice();
  if (/Station gate|Central Station/i.test(D.steps && D.steps[0] || '') && doors.station) return doors.station.at.slice();
  if (/bridge|Freight|Depot/i.test(loc) && C2W.locked && C2W.locked.depot) return C2W.locked.depot.at.slice();
  if (/Bath|Boiler/i.test(loc) && doors.sento) return doors.sento.at.slice();
  return null;
}
var c2FacAcceptJob = c2FacAccept;
c2FacAccept = function (id) {
  var D = C2SQ[id], s = c2Sq(id), at = v640JobAt(D);
  if (at && D.at && Math.hypot(at[0] - D.at[0], at[1] - D.at[1]) > 120) {
    if (s.st !== 1) return;
    s.st = 2; s.jobAt = at; save(); if (typeof comment === 'function') comment(sayFill(SAY.c2.go_to, { loc: D.loc || 'the spot' })); else toast('Go to ' + (D.loc || 'the spot') + '.'); ev('world:c2:sq:place:' + id);
    return;
  }
  return c2FacAcceptJob(id);
};
var c2FrameJob = c2Frame;
c2Frame = function (dt) {
  c2FrameJob(dt);
  if (!W.ryo || W.dlg || W.busy || c2Room() !== 'town') return;
  C2SQ_IDS.forEach(function (id) {
    var s = c2Sq(id), D = C2SQ[id];
    if (!s || !s.jobAt || (s.st | 0) !== 2) return;
    if (Math.hypot(W.ryo.x - s.jobAt[0], W.ryo.y - s.jobAt[1]) > 90) return;
    var at = s.jobAt; delete s.jobAt; save();
    if (D.fight) fight(D.fight, false, { dg: 'c2', dgk: 'fac_' + id, c2fac: id, c2pos: D.fight.map(function (f, i) { return [f, at[0] + i * 36, at[1]]; }) });
    else { s.st = 3; save(); c2FacComplete(id); }
  });
};

/* v6.5.13 (Ernest): every Chapter Two faction job is a real side quest. Accepting adds it to the journal, tracks it and
 * pings the place on the map. Walking there does the job (or starts its fight). Then the giver's ! comes back for the
 * turn-in. Before this, most jobs finished inside the accept dialog, so nothing ever reached the journal or the map. */
var V6513_JOB = {
  sq_c2_arc_1: [2180, 3352, 'Toll booth', 'Swap the fake debt slip at the Sh\u014dtengai toll booth'],
  sq_c2_arc_2: [2150, 3360, 'Sh\u014dtengai', 'Beat 2 Punk Brawlers at the Sh\u014dtengai toll booth'],
  sq_c2_arc_3: [1180, 900, 'Station gate', 'Walk the aunt to the Central Station gate'],
  sq_c2_arc_4: [2180, 3352, 'Toll booth', 'Smudge tonight\u2019s toll chalk at the Sh\u014dtengai booth'],
  sq_c2_arc_5: [2640, 2600, 'Behind Lucky 7', 'Hear who bought the kid\u2019s debt, behind Lucky 7'],
  sq_c2_arc_6: [2180, 3352, 'Arcade', 'Look over Nails\u2019 booth at the Sh\u014dtengai arcade'],
  sq_c2_neo_1: [3680, 1630, 'Game Center', 'Find the student outside the Neon Game Center'],
  sq_c2_neo_2: [3070, 1722, 'Club Kitsune', 'Beat 2 Syndicate Enforcers behind Club Kitsune'],
  sq_c2_neo_3: [3680, 1630, 'Game Center', 'Talk the kid off the cabinet at the Neon Game Center'],
  sq_c2_neo_4: [3680, 1630, 'Game Center', 'Plant a rigged score on the Game Center board'],
  sq_c2_neo_5: [3680, 1630, 'Game Center', 'Look over Jin\u2019s floor at the Neon Game Center'],
  sq_c2_bat_1: [380, 2640, 'Clinic', 'Get blankets to the elders by the clinic'],
  sq_c2_bat_2: [260, 2690, 'Bath Row', 'Beat 2 Hustler Runners on Bath Row', 'crew'],
  sq_c2_bat_3: [330, 900, 'Bathhouse', 'Hear the old regular outside the bathhouse'],
  sq_c2_bat_4: [330, 900, 'Bathhouse', 'Take the private booking slate at the bathhouse'],
  sq_c2_bat_5: [380, 2640, 'Clinic', 'See Dr. Tsukikage at the clinic'],
  sq_c2_bat_6: [330, 900, 'Bathhouse', 'Look over G\u014dda\u2019s bathhouse'],
  sq_c2_dep_1: [1790, 3540, 'Canal bridge', 'Ask after the delivery kid at the canal bridge'],
  sq_c2_dep_2: [3610, 3440, 'East canal bridge', 'Beat 2 B\u014ds\u014dzoku on the east canal bridge'],
  sq_c2_dep_3: [4300, 3720, 'Depot', 'Hear the loader at the depot shutter'],
  sq_c2_dep_4: [4300, 3720, 'Depot', 'Lose the special manifest at the freight depot'],
  sq_c2_dep_5: [4300, 3720, 'Depot', 'Look over Masa\u2019s dock at the freight depot']
};
var V6513_SPOT_LINE = { sq_c2_neo_1: [['', '<p class="dim">The student is by the cabinets. Jin\u2019s floor kept his pass.</p>']] };
function v6513Job(id) { var D = typeof C2SQ !== 'undefined' && C2SQ[id], J = V6513_JOB[id]; if (!D || !J || !D.fac) return null;
  if (!D.v6513) { D.v6513 = 1; D.go = [J[0], J[1]]; D.goLab = J[2]; D.steps = [J[3], 'Return to ' + ((NM && NM[D.who]) || 'the giver')]; } return D; }
function v6513Prep() { try { Object.keys(V6513_JOB).forEach(v6513Job); } catch (e) {} }
function v6513Track(id) { SAVE.qTrack = id; SAVE.qTrackPick = 0; }
/* old saves: a job left half-done (v6.5.12 kept its spot in jobAt and the ping pointed at the giver; a lost fight dropped it) */
function v6513Fix() { if (typeof C2SQ_IDS === 'undefined' || typeof c2On !== 'function' || !c2On()) return; var ch = false;
  Object.keys(V6513_JOB).forEach(function (id) { var D = v6513Job(id); if (!D) return; var s = c2Sq(id); if ((s.st | 0) !== 2) return;
    if (V6513_JOB[id][4] === 'crew') return;
    if (!s.go) { s.go = D.go.slice(); ch = true; ev('world:c2:sq:fix:' + id); } if (s.jobAt) { delete s.jobAt; ch = true; } });
  if (ch) save(); }
var c2FacAccept6513 = c2FacAccept;
c2FacAccept = function (id) {
  var D = v6513Job(id), s = D && c2Sq(id);
  if (!D || !s || s.st !== 1) return c2FacAccept6513(id);
  if (V6513_JOB[id][4] === 'crew') { c2FacAccept6513(id); if ((c2Sq(id).st | 0) === 2) { v6513Track(id); save(); qBanner('NEW QUEST', D.n, D.steps[0]); c2SqRefresh(); } return; }
  s.st = 2; s.go = D.go.slice(); delete s.jobAt; v6513Track(id); save(); ev('world:c2:sq:start:' + id);
  W.v6513Arm = W.v6513Arm || {}; W.v6513Arm[id] = 0;
  var said = (D.accept || []).filter(function (l) { return l[0] === D.who; });
  scene(null, said, function () { W.dlg = false; qBanner('NEW QUEST', D.n, D.steps[0]); if (typeof comment === 'function') comment(sayFill(SAY.c2.marked, { place: D.goLab })); else toast(D.goLab + ' is marked on your map.'); c2SqRefresh(); });
};
function v6513Spot(id) { var D = v6513Job(id), s = c2Sq(id); if (!D || (s.st | 0) !== 2 || !s.go || W.busy || W.dlg) return; ev('world:c2:sq:spot:' + id);
  var lines = (V6513_SPOT_LINE[id] || []).concat((D.accept || []).filter(function (l) { return l[0] !== D.who; })), at = s.go;
  if (!lines.length) lines = [['', '<p class="dim">' + D.steps[0] + '.</p>']];
  W.dlg = true;
  if (D.fight) { scene(null, lines, function () { W.dlg = false; fight(D.fight, false, { dg: 'c2', dgk: 'fac_' + id, dgks: D.fight.map(function (f, i) { return 'fac_' + id + '_' + i; }), c2fac: id, c2pos: D.fight.map(function (f, i) { return [f, at[0] + 40 + i * 36, at[1] - 30]; }) }); }); return; }
  scene(null, lines, function () { s.st = 3; delete s.go; save(); W.dlg = false; if (typeof comment === 'function') comment([['aoi', D.steps[1] + '.']]); else toast(D.steps[1] + '.'); if (typeof v640ReadyPop === 'function') v640ReadyPop(id); c2SqRefresh(); ev('world:c2:sq:ready:' + id); }); }
var c2Frame6513 = c2Frame;
c2Frame = function (dt) {
  if (!W.v6513FixT || W.t - W.v6513FixT > 2) { W.v6513FixT = W.t || 0.001; v6513Fix(); }
  c2Frame6513(dt);
  if (!W.ryo || W.dlg || W.busy || W.cut || W.paused || W.fading || c2Room() !== 'town') return;
  var arm = W.v6513Arm = W.v6513Arm || {};
  Object.keys(V6513_JOB).forEach(function (id) { if (V6513_JOB[id][4] === 'crew' || !v6513Job(id)) return; var s = c2Sq(id); if ((s.st | 0) !== 2 || !s.go) return;
    var d = Math.hypot(W.ryo.x - s.go[0], W.ryo.y - s.go[1]);
    if (d > 130) { arm[id] = 1; return; }
    if (d > 80 || !arm[id]) return;
    arm[id] = 0; v6513Spot(id); });
};
var c2SqTalk6513 = c2SqTalk;
c2SqTalk = function (id) { var D = v6513Job(id), s = D && c2Sq(id);
  if (D && s && (s.st | 0) === 2) { v6513Fix(); var J = V6513_JOB[id]; scene(null, [[D.who, (D.offer && D.offer[D.offer.length - 1] && D.offer[D.offer.length - 1][0] === D.who) ? D.offer[D.offer.length - 1][1] : D.steps[0] + '.'], ['', '<p class="dim">' + D.steps[0] + '. ' + J[2] + ' is marked on your map.</p>']], function () { v6513Track(id); save(); c2SqRefresh(); }); return; }
  return c2SqTalk6513(id); };
var c2FacWin6513 = c2FacWin;
c2FacWin = function (id) { var D = v6513Job(id), s0 = c2Sq(id), was = s0 && (s0.st | 0); c2FacWin6513(id); var s = c2Sq(id);
  if (D && was === 2 && (s.st | 0) === 3) { delete s.go; save(); if (typeof comment === 'function') comment([['aoi', D.steps[1] + '.']]); else toast(D.steps[1] + '.'); ev('world:c2:sq:ready:' + id); } };
var c2FacComplete6513 = c2FacComplete;
c2FacComplete = function (id) { var D = v6513Job(id), was = D ? (c2Sq(id).st | 0) : 0; c2FacComplete6513(id);
  if (D && was !== 9 && (c2Sq(id).st | 0) === 9) { if (SAVE.qTrack === id) { SAVE.qTrack = ''; SAVE.qTrackPick = 0; save(); } qBanner('QUEST COMPLETE', D.n, D.next ? 'New job from ' + ((NM && C2SQ[D.next] && NM[C2SQ[D.next].who]) || (NM && NM[D.who]) || 'them') : ''); } };
var c2SqT6513 = c2SqT;
c2SqT = function (id) { var t = c2SqT6513(id), D = v6513Job(id), s = D && c2Sq(id);
  if (t && D && (s.st | 0) === 2) { var g = s.go || s.jobAt || D.go; t.x = g[0]; t.y = g[1] - 60; t.lab = D.goLab; t.loc = D.steps[0]; }
  return t; };
/* v6.5.13: every faction job shares its giver's Talk tag key, and a tag tap looks up the first tag with that key, so a giver always answered for the first job in the list. Talk now goes to that giver's live job: ready to turn in, then offered, then in progress. */
var c2SqTalkPick = c2SqTalk;
c2SqTalk = function (id) { var D = C2SQ[id]; if (D && D.fac) { var best = null, rank = { 3: 3, 1: 2, 2: 1 };
    C2SQ_IDS.forEach(function (k) { var E = C2SQ[k]; if (!E.fac || E.who !== D.who) return; var r = rank[c2Sq(k).st | 0] || 0; if (r && (!best || r > best[1])) best = [k, r]; });
    if (best && best[0] !== id) { ev('world:c2:sq:talkpick:' + best[0]); id = best[0]; } }
  return c2SqTalkPick(id); };
v6513Prep();

/* Club Kitsune, the Chapter 2 interior. Spliced after v640.
 * Slots, blackjack, and roulette use the same wordless object highlight as a hidden-item search spot.
 * The glow is the yellow .wtag.obj.near edge. It stays off until Ryo is on that stool, about half a tile, facing the machine.
 * Touching the object, or the action button, is the only way to start it. A tap from farther away walks to the stool. */
var CK_CELL = 16, CK_R = 18, CK_WATCH = Math.round(32 * 1.8);
var CK_DOOR = [250, 46, 350, 98]; /* the STAFF door itself. The curtain around it is solid, but only this rectangle enters the office. */
var CK_PINK = '#e7b4c6', CK_NAVY = '#1a3054', CK_TEAL = '#1f8f86';
function ckSt() { var S = c2S(); S.ck = S.ck && typeof S.ck === 'object' ? S.ck : {}; var c = S.ck; c.meter = c.meter || 0; c.look = c.look || 0; c.masks = c.masks | 0; c.step = c.step | 0; c.f = c.f && typeof c.f === 'object' ? c.f : {}; return c; }
function ckRoom() { var k = typeof c2Room === 'function' ? c2Room() : ''; return k === 'club' || k === 'ckback' ? k : ''; }
function ckSuitMode() { try { return typeof ofEq === 'function' && ofEq(SAVE.act) === 'suit'; } catch (e) { return false; } }
function ckShut() { return !!ckSt().shut && !ckSt().f.ck6; }
function ckTownWalk(x, y) {
  var G = C2W && C2W.ground, i, r, ok = false;
  if (!G) return false;
  for (i = 0; i < G.length; i++) { r = G[i][1]; if (x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) { ok = true; break; } }
  if (!ok) return false;
  var B = (typeof c2Blocks !== 'undefined' && c2Blocks) || [];
  for (i = 0; i < B.length; i++) { r = B[i]; if (r && x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) return false; }
  return true;
}
function ckTownPoint(pts) { var i; for (i = 0; i < pts.length; i++) if (ckTownWalk(pts[i][0], pts[i][1])) return pts[i]; return pts[pts.length - 1]; }
function ckFoxDown() {
  var S = ckSt(); if ((S.fox | 0) <= 0) return;
  S.fox = (S.fox | 0) - 1;
  if (S.guard && S.fox < 3) { S.guard = 0; S.rung = 0; c2S().f.bouncer1 = 0; }
  save(); ev('world:ck:fox:' + S.fox); ckDoorSync(); ckFoxMark();
}
function ckGuardOn() { return !!(ckSt().guard && (ckSt().fox | 0) >= 3); }
function ckSnd(name, vol) { try { if (ST.set && ST.set.fx === false) return; if (root.AUDIO && root.AUDIO.playFile) root.AUDIO.playFile('ck/snd/' + name + '.mp3', { gain: vol == null ? 0.9 : vol }); /* GG-415: through AUDIO */ } catch (e) {} }
function ckChar(id, name, base) {
  var CH = root.ENGINE && root.ENGINE.chars ? root.ENGINE.chars() : null; if (!CH) return;
  var b = CH[base] || CH.c2_hustler || CH.bouncer || {}; var g = CH[base + 'g'] || b;
  CH[id] = Object.assign({}, b, { name: name, title: 'Club Kitsune', story: 1 });
  CH[id + 'g'] = Object.assign({}, g, { name: name, title: 'Club Kitsune', story: 1 });
  NM[id] = name; PT[id] = PT[base] || (base + '_fig');
}
function ckFoes() { ckChar('ck_hostess', 'Club Hostess', 'c2_hustler'); ckChar('ck_dealer', 'Club Dealer', 'c2_hustler'); ckChar('ck_brute', 'Back-room Bouncer', 'bouncer'); }
NM.ck_hostess = 'Club Hostess'; NM.ck_dealer = 'Club Dealer'; NM.ck_bartender = 'Club Bartender'; NM.ck_brute = 'Back-room Bouncer'; NM.ck_cashier = 'Cage Cashier';
function ckBit(box, cls, x, y, w, h) { var e = document.createElement('i'); e.className = 'ckbit ' + cls; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; box.appendChild(e); return e; }
function ckSeats() {
  var ys = [1080, 1260, 1440, 1620], out = [], i;
  for (i = 0; i < ys.length; i++) {
    if (i === 1) out.push({ id: 'sl' + i, kind: 'slot', obj: [18, ys[i] - 70, 128, ys[i] + 90], ax: 178, ay: ys[i] + 8, face: 1, open: 1 });
    out.push({ id: 'sr' + i, kind: 'slot', obj: [482, ys[i] - 70, 592, ys[i] + 90], ax: 422, ay: ys[i] + 8, face: 2 });
  }
  out.push({ id: 'team', kind: 'team', obj: [24, 730, 200, 870], ax: 230, ay: 860, face: 1 });
  out.push({ id: 'solo', kind: 'solo', obj: [400, 730, 576, 870], ax: 360, ay: 810, face: 2 });
  out.push({ id: 'rou', kind: 'rou', obj: [160, 400, 440, 560], ax: 300, ay: 660, face: 3 });
  return out;
}
function ckSeatIn(t) { if (!t || !t.ckSeat) return false; if (Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay) > (t.R || CK_R)) return false; if (t.face != null && (W.ryo.dir | 0) !== (t.face | 0)) return false; return true; }
function ckSeatAt(x, y) { var best = null, ba = 1e9; (W.tagL || []).forEach(function (t) { if (!t.obj || !(t.ckSeat || (t.cls && String(t.cls).indexOf('ck') >= 0))) return; var o = t.obj; if (x < o[0] || x > o[2] || y < o[1] || y > o[3]) return; var a = (o[2] - o[0]) * (o[3] - o[1]); if (a < ba) { ba = a; best = t; } }); return best; }
function ckTags(D) {
  var out = [], k = D.c2;
  if (k === 'club') {
    ckSeats().forEach(function (s) { out.push({ key: 'club:' + s.id, ckSeat: 1, obj: s.obj, ax: s.ax, ay: s.ay, face: s.face, R: CK_R, cls: ' ck', fn: function () { ckOpen(s); } }); });
    out.push({ key: 'club:exit', obj: [240, 2048, 360, 2160], ax: 300, ay: 2088, face: 0, R: 40, cls: ' ck', fn: function () { ckLeave(); } });
    out.push({ key: 'club:staff', obj: CK_DOOR, ax: 300, ay: 180, face: 3, R: 40, cls: ' ck', fn: ckStaff });
    out.push({ key: 'club:bar', obj: [16, 80, 240, 252], ax: 195, ay: 296, face: 3, R: 40, cls: ' ck', fn: ckBar });
    out.push({ key: 'club:cage', obj: [400, 150, 568, 400], ax: 480, ay: 300, face: 3, R: 40, cls: ' ck', fn: ckCage });
    out.push({ key: 'club:coat', obj: [28, 1860, 184, 1924], ax: 130, ay: 1940, face: 3, R: 40, cls: ' ck', fn: ckCoat });
  }
  if (k === 'ckback') {
    out.push({ key: 'back:door', obj: [400, 1440, 520, 1504], ax: 500, ay: 1400, face: 0, R: 40, cls: ' ck', fn: function () { ckSnd('door'); intFade(function () { c2Go('club', [320, 160, 0]); }); } });
    out.push({ key: 'back:kit', obj: [40, 1360, 110, 1480], ax: 100, ay: 1270, face: 0, R: 36, cls: ' ck', fn: ckKit });
    out.push({ key: 'back:stairs', obj: [548, 36, 608, 100], ax: 520, ay: 140, face: 3, R: 48, cls: ' ck', fn: ckStairs });
    if (ckSt().f.ck6 && !(window.FFF_CHELD && FFF_CHELD.hideTetsu())) out.push({ key: 'back:punk', lab: 'Talk', x: 460, y: 220, ax: 460, ay: 360, R: 70, fn: function () { scene(null, [['chinpira1', 'You think I feel like talking? Jin owns the club. That is all you get.']]); } });
  }
  return out;
}
function ckPut(id, x, y, fa) { if (!IMG[id + '_map'] && !IMG[id + '_walk']) return null; try { return c2Npc(id, x, y, fa || 0); } catch (e) { return null; } }
function ckDraw() {
  var k = ckRoom(); if (!k) { ckBarEl(false); ckMount(''); return; }
  ckMount(k);
  if (k === 'club') { ckCast(); ckSuitOn(); } else ckBackPeople();
  ckBarEl(!!k); ckSurfWall(k === 'ckback');
  ckShowSolids();
}
function ckShowSolids() {
  var box = document.getElementById('ckset'); if (!box) return;
  box.querySelectorAll('.cksolid').forEach(function (n) { n.remove(); });
  if (!root.CK_SHOW_BLOCK || !W.inside) return;
  var D = INT[W.inside.id]; if (!D || !D.block) return;
  D.block.forEach(function (r) {
    var d = document.createElement('div');
    d.className = 'cksolid';
    d.style.cssText = 'position:absolute;left:' + r[0] + 'px;top:' + r[1] + 'px;width:' + (r[2] - r[0]) + 'px;height:' + (r[3] - r[1]) + 'px;background:rgba(255,51,85,.32);box-shadow:inset 0 0 0 2px #ff3355;z-index:4000;pointer-events:none';
    box.appendChild(d);
  });
  if (D.c2 === 'club') {
    var d2 = document.createElement('div');
    d2.className = 'cksolid door';
    d2.style.cssText = 'position:absolute;left:' + CK_DOOR[0] + 'px;top:' + CK_DOOR[1] + 'px;width:' + (CK_DOOR[2] - CK_DOOR[0]) + 'px;height:' + (CK_DOOR[3] - CK_DOOR[1]) + 'px;background:rgba(80,220,255,.45);box-shadow:inset 0 0 0 3px #14e0ff;z-index:4001;pointer-events:none';
    box.appendChild(d2);
  }
}
function ckProp(box, cls, r, z, html) {
  var d = document.createElement('div');
  d.className = 'ckprop ' + cls;
  d.style.cssText = 'left:' + r[0] + 'px;top:' + r[1] + 'px;width:' + r[2] + 'px;height:' + r[3] + 'px;z-index:' + (z || r[1]);
  if (html) d.innerHTML = html;
  box.appendChild(d);
  return d;
}
function ckMount(k) {
  var m = document.getElementById('wimap'); if (!m) return;
  var cur = document.getElementById('ckset');
  if (!k) { if (cur) cur.remove(); ckClearCast(); return; }
  if (cur && cur.dataset.k === k) return;
  if (cur) cur.remove();
  if (k !== 'club') ckClearCast();
  var box = document.createElement('div'); box.id = 'ckset'; box.dataset.k = k;
  if (k === 'club') {
    var fox = '<svg viewBox="0 0 80 64"><path fill="none" stroke="#7ed9cf" stroke-width="3" d="M8 28 L22 8 L30 26 L40 14 L50 26 L58 8 L72 28 L60 30 L64 48 Q40 58 16 48 L20 30 Z"/></svg>';
    ckProp(box, 'curtain', [230, 36, 140, 70], 40, '');
    ckProp(box, 'door', [250, 46, 100, 52], 80, '<b>STAFF</b>');
    ckProp(box, 'step', [180, 100, 240, 14], 90, '');
    ckProp(box, 'fox', [36, 118, 70, 54], 120, fox);
    var bottles = '', i;
    for (i = 0; i < 9; i++) bottles += '<i class="bottle" style="left:' + (10 + i * 18) + 'px;height:' + (18 + (i % 3) * 4) + 'px"></i>';
    ckProp(box, 'bar', [20, 168, 210, 78], 200, '<i class="shelf"></i>' + bottles);
    ckProp(box, 'stool', [52, 262, 34, 16], 270, '');
    ckProp(box, 'stool', [112, 262, 34, 16], 270, '');
    ckProp(box, 'stool', [172, 262, 34, 16], 270, '');
    ckProp(box, 'cage', [400, 150, 168, 120], 200, '<span>CAGE</span>');
    ckProp(box, 'table ro', [160, 400, 280, 160], 500, '<i class="wheel"></i><span>ROULETTE</span>');
    ckProp(box, 'table team', [24, 730, 176, 140], 820, '<span>21</span><i class="guest a"></i><i class="guest b"></i><i class="guest c"></i>');
    ckProp(box, 'table solo', [400, 730, 176, 140], 820, '<span>21</span><i class="guest a"></i><i class="guest b"></i>');
    var ys = [1080, 1260, 1440, 1620];
    for (i = 0; i < ys.length; i++) {
      var open = i === 1 ? ' open' : '';
      var glass = '<div class="glass"><b>\u72d0</b><b>\u9234</b><b>\u685c</b></div>';
      ckProp(box, 'slot' + open, [18, ys[i] - 48, 100, 112], ys[i], '<div class="marq"></div>' + glass + '<div class="lever"></div>' + (open ? '<div class="open">OPEN</div>' : '') + '<i class="seat"></i>');
      ckProp(box, 'slot', [482, ys[i] - 48, 100, 112], ys[i], '<div class="marq"></div>' + glass + '<div class="lever"></div><i class="seat"></i>');
    }
    ckProp(box, 'coat', [28, 1860, 156, 64], 1900, '<span>COATS</span>');
    ckProp(box, 'plant', [430, 1920, 28, 22], 1940, '');
    ckProp(box, 'plant', [520, 1760, 26, 20], 1780, '');
  }
  m.appendChild(box);
}
function ckClearCast() { (W.ckCast || []).forEach(function (s) { if (s && s.el) s.el.remove(); }); W.ckCast = 0; }
function ckCel(sheet, x, y, dir) {
  if (!IMG[sheet]) return null;
  var s = sprite(sheet, false, 1);
  s.x = x; s.y = y; s.dir = dir || 0; s.sheet = sheet;
  frameBg(s.el, sheet, 0, s.dir, SPW, SPH);
  place(s, 0);
  if (W.ckCast) W.ckCast.push(s);
  return s;
}
function ckCast() {
  if (W.ckCast && W.ckCast.length) return;
  W.ckCast = [];
  var sits = ['boy_sit', 'kenta_sit', 'mio_sit', 'pony_sit'], n = 0, ys = [1080, 1260, 1440, 1620], i;
  function sit(x, y, dir) { ckCel(sits[n++ % 4], x, y, dir); }
  for (i = 0; i < ys.length; i++) { if (i !== 1) sit(178, ys[i] + 8, 1); sit(422, ys[i] + 8, 2); }
  /* Seats sit just outside the table ovals. Props paint over the sprite layer, so a body inside a fixture vanishes. */
  sit(270, 800, 1); sit(270, 900, 3); sit(250, 660, 3); sit(380, 660, 3);
  /* Bar patrons stand at the counter, bodies above it, shoes just behind the front. */
  sit(140, 180, 3); sit(210, 180, 3);
  ckCel('npc_attendant_idle', 270, 820, 2);
  ckCel('npc_attendant_idle', 488, 708, 0);
  ckCel('npc_courier_idle', 300, 372, 0);
  ckCel('npc_patron_idle', 490, 490, 1);
  /* Bartender stands at the bar, head and chest clear of the counter. */
  ckCel('ck_bartender_idle', 170, 172, 0);
  /* Cashier stands in front of the cage, not inside the bars. */
  ckCel('ck_cashier_idle', 500, 378, 0);
  ckCel('ck_hostess_idle', 96, 1844, 0);
  /* Door guard stands to the left of the STAFF sign, clear of the curtain and the step. */
  try { c2Npc('c2_suit', 188, 96, Math.PI / 2); } catch (e) {}
}
function ckSuitOn() {
  if (W.ckSuit && W.ckSuit.el && W.ckSuit.el.parentNode) return;
  if (!IMG.c2_suit_map && !IMG.c2_suit_walk) return;
  try { var s = c2Npc('c2_suit', 248, 1500, Math.PI / 2); s.el.classList.add('ckpatrol'); W.ckSuit = s; W.ckLeg = 0; W.ckPause = 1; } catch (e) {}
  var ring = document.getElementById('ckring'); if (!ring) { ring = document.createElement('i'); ring.id = 'ckring'; ring.style.display = 'none'; if (layer) layer.appendChild(ring); W.ints.push({ el: ring }); }
}
function ckFoePut(fid, id, x, y, fa) {
  if (ckSt().f[fid]) return null;
  var s = ckPut(id, x, y, fa);
  if (s && s.el) s.el.dataset.ckf = fid;
  if (s) { W.ckFoes = W.ckFoes || []; W.ckFoes.push(s); }
  return s;
}
function ckClearFoes(fid) {
  var left = [];
  (W.ckFoes || []).forEach(function (s) {
    var tag = s && s.el && s.el.dataset.ckf;
    var drop = !s || !s.el || (fid ? tag === fid : (tag && ckSt().f[tag]));
    if (drop) { if (s && s.el) try { s.el.remove(); } catch (e) {} }
    else left.push(s);
  });
  W.ckFoes = left;
}
function ckUnlock() {
  W.dlg = false; W.busy = false; W.cut = false; W.scr = 0; W.c2busy = 0; W.runUp = false; W.forced = null;
  if (typeof stickEnd === 'function') stickEnd();
}
function ckRepair() {
  var S = ckSt();
  if (S.fighting && !(ST.inGame)) { S.fighting = 0; save(); }
  if (W.on && !ST.inGame && !W.paused && !W.fading && !(W.scr | 0)) ckUnlock();
}
function ckBackPeople() {
  var S = ckSt();
  ckRepair();
  ckClearFoes();
  ckFoePut('ck1', 'c2_suit', 200, 1400, Math.PI / 2);
  ckFoePut('ck2', 'c2_suit', 430, 1220, Math.PI);
  ckFoePut('ck2', 'ck_hostess', 500, 1420, 0);
  ckFoePut('ck3', 'c2_suit', 160, 800, 0);
  ckFoePut('ck3', 'ck_dealer', 220, 830, 0);
  ckFoePut('ck4', 'c2_suit', 400, 640, Math.PI);
  ckFoePut('ck4', 'c2_suit', 150, 360, Math.PI / 2);
  ckFoePut('ck5', 'bouncer', 360, 540, Math.PI / 2);
  if (!S.f.ck6) ckFoePut('ck6', 'chinpira1', 460, 300, 0); else if (!(window.FFF_CHELD && FFF_CHELD.hideTetsu())) ckPut('chinpira1', 440, 340, 0); /* GGD-388 D3: gone after the boss */
  ckStrip();
}
function ckStrip() {
  var e = document.getElementById('ckstrip'); if (e) e.remove();
}
function ckBarEl(on) {
  var show = !!on && !!ckRoom();
  var e = document.getElementById('ckheat');
  if (!show) { if (e) e.style.display = 'none'; return; }
  if (!e) { e = document.createElement('div'); e.id = 'ckheat'; e.innerHTML = '<b>HEAT</b><div class="bar"><i></i></div><div class="eye"><i></i></div><span></span>'; (document.getElementById('world') || document.body).appendChild(e); }
  e.style.display = 'block'; ckPaint();
}
function ckPaint() {
  var e = document.getElementById('ckheat'); if (!e) return; var S = ckSt(), n = Math.round(S.meter);
  var bar = e.querySelector('.bar i'), eye = e.querySelector('.eye i'), lab = e.querySelector('span');
  if (bar) bar.style.width = Math.max(0, Math.min(100, n)) + '%';
  if (eye) eye.style.width = Math.round((S.look || 0) * 100) + '%';
  if (lab) lab.textContent = n + (ckSuitMode() ? ' · suit' : '') + (S.look > 0.05 ? ' · looking' : '');
}
function ckAnim(from, to, done) {
  var S = ckSt(), t0 = root.FFF_NOW ? root.FFF_NOW() : performance.now();
  function step() { var g = root.FFF_NOW ? root.FFF_NOW() : performance.now(), k = Math.min(1, (g - t0) / 450); S.meter = from + (to - from) * k; ckPaint(); if (k < 1) requestAnimationFrame(step); else { S.meter = to; ckPaint(); if (done) done(); } }
  requestAnimationFrame(step);
}
function ckNote(kind) {
  var S = ckSt(); if (kind === 'push' || S.catching) return;
  if (kind === 'win') S.meter = Math.min(100, S.meter + (ckSuitMode() ? 5 : 25));
  else if (kind === 'lose') S.meter = Math.min(100, S.meter + 5);
  save(); ckPaint(); if (S.meter >= 100) ckCatch();
}
function ckCatch() {
  var S = ckSt(); if (S.catching) return; S.catching = 1; S.playing = 0; S.look = 0; ckClose();
  ckAnim(S.meter, 100, function () {
    var rung = Math.min(4, (S.rung | 0) + 1), who = 'c2_suit';
    var lines = [[who, 'Membership card. Now.']];
    if (rung === 2) lines.push([who, 'Same kid again?']);
    if (rung === 3) lines.push([who, 'Third time. I brought a friend.']);
    if (rung >= 4) lines.push([who, 'Jin said the floor is done with you.']);
    scene(null, lines, function () { S.catching = 0; S.meter = 0; save(); ckPaint(); ckCatchGo(rung); });
  });
}
function ckCatchGo(rung) {
  var S = ckSt();
  S.fox = (S.fox | 0) + 1; S.rung = rung;
  if (rung >= 4) { S.guard = 1; if ((S.fox | 0) < 3) c2S().f.bouncer1 = 0; }
  else c2S().f.bouncer1 = 0;
  save(); ev('world:ck:catch:' + rung + ':' + S.fox);
  var bx = C2BOUNCER[0], by = C2BOUNCER[1];
  var curb = ckTownPoint([[bx, by + 120], [bx + 36, by + 150], [bx - 36, by + 150], [bx, by + 90]]);
  var alley = ckTownPoint([[bx - 170, by + 36], [bx + 170, by + 36], [bx - 210, by + 100], [bx + 210, by + 100], [bx, by + 160]]);
  W.ckQuietGo = 1;
  if (rung <= 1) { c2Go('town', [curb[0], curb[1], 0]); setTimeout(ckDoorSync, 400); return; }
  if (rung >= 4) W.ckDump = 1;
  c2Go('town', [alley[0], alley[1], bx < alley[0] ? 1 : 2]);
  setTimeout(ckDoorSync, 400);
  var ids = rung === 2 ? ['c2_suit'] : ['c2_suit', 'c2_suit'];
  var ctx = { dg: 'c2', dgk: 'ckcatch' + rung, flv: rung >= 3 ? 6 : 5 };
  if (rung >= 4) ctx.ckDoom = 1;
  setTimeout(function () { fight(ids, false, ctx); }, 450);
}
function ckGuardSay() { scene(null, [['c2_suit', 'Door\'s shut. Walk.']]); }
function ckDoorSync() {
  if (c2Room() !== 'town' || !W.c2n) return;
  var guard = ckGuardOn();
  if (guard && W.c2n.bouncer && W.c2n.bouncer.el) { W.c2n.bouncer.el.remove(); W.c2n.bouncer = null; }
  if (guard) { if (!W.ckGuard || !W.ckGuard.el || !W.ckGuard.el.parentNode) { try { W.ckGuard = c2Npc('c2_suit', C2BOUNCER[0], C2BOUNCER[1], Math.PI / 2); } catch (e) {} } }
  else if (W.ckGuard && W.ckGuard.el) { W.ckGuard.el.remove(); W.ckGuard = null; }
  /* GGD-320: no bouncer on the street door any more; he stands just inside the club until bouncer1 (ckBouncerIn) */
  if (W.c2n.bouncer && W.c2n.bouncer.el && W.c2n.bouncer.el.parentNode) { try { W.c2n.bouncer.el.remove(); } catch (e2) {} W.c2n.bouncer = null; }
  ckFoxMark(); ckDoorMark();
}
function ckFoxMark() {
  var e = document.getElementById('ckfox'), show = c2Room() === 'town' && (ckSt().fox | 0) > 0;
  if (!show) { if (e) e.style.display = 'none'; return; }
  if (!e) { e = document.createElement('div'); e.id = 'ckfox'; e.innerHTML = '<i></i><b></b>'; if (layer) layer.appendChild(e); }
  e.style.display = ''; e.style.left = C2BOUNCER[0] + 'px'; e.style.top = (C2BOUNCER[1] - 78) + 'px';
  var b = e.querySelector('b'); if (b) b.textContent = String(ckSt().fox | 0);
}
function ckFrame(dt) {
  var k = ckRoom(); if (k !== 'club') { if (k === 'ckback') ckBackFrame(); return; }
  var S = ckSt(), suit = W.ckSuit, inR = false;
  if (suit && suit.el && suit.el.parentNode) {
    var leg = CKROUTE_LEG(), a = leg[0], b = leg[1];
    if (W.ckPause > 0) W.ckPause -= dt;
    else {
      var dx = b[0] - suit.x, dy = b[1] - suit.y, d = Math.hypot(dx, dy) || 1, slow = suit.y > 520 && suit.y < 680 ? 28 : 46, st = Math.min(d, slow * dt);
      suit.x += dx / d * st; suit.y += dy / d * st; place(suit, 0); waddle(suit, st, Math.atan2(dy, dx));
      if (d < 4) { W.ckLeg = (W.ckLeg + 1) % CKROUTE.length; if (W.ckLeg % 2 === 0) W.ckPause = 1; }
    }
    inR = Math.hypot(suit.x - W.ryo.x, suit.y - W.ryo.y) < CK_WATCH;
    var ring = document.getElementById('ckring'); if (ring) { ring.style.display = S.playing ? '' : 'none'; ring.style.left = suit.x + 'px'; ring.style.top = suit.y + 'px'; }
  }
  if (S.playing && inR && !ckSuitMode()) { S.look = Math.min(1, (S.look || 0) + dt); if (S.look >= 1) ckCatch(); }
  else S.look = Math.max(0, (S.look || 0) - dt / 0.22);
  if (S.playing && inR && ckSuitMode()) S.meter = Math.min(100, S.meter + 4 * dt);
  if (!S.playing && !inR) S.meter = Math.max(0, S.meter - 2 * dt);
  if (S.meter >= 100 && !S.catching && (S.playing || ckSuitMode())) ckCatch();
  ckPaint(); ckSurfWall(false);
}
var CKROUTE = [[248, 1920], [248, 720], [362, 720], [362, 1920]];
function CKROUTE_LEG() { var i = W.ckLeg | 0; return [CKROUTE[i % 4], CKROUTE[(i + 1) % 4]]; }
function ckSurfWall(on) {
  /* v6.5.12: the back-room BGM is exclusive. The old HTML Audio wall-bleed of ck_surf stacked on top of it. */
  var a = W.ckSurfEl; if (!a) return;
  try { a.pause(); a.volume = 0; } catch (e) {}
}
function ckZoneAt(r) {
  var zones = [
    { id: 'ck2', x0: 24, y0: 1160, x1: 616, y1: 1320 },
    { id: 'ck3', x0: 24, y0: 960, x1: 616, y1: 1160 },
    { id: 'ck4', x0: 24, y0: 680, x1: 616, y1: 960 },
    { id: 'ck5', x0: 24, y0: 480, x1: 616, y1: 680 },
    { id: 'ck6', x0: 320, y0: 24, x1: 616, y1: 470 }
  ], i, z;
  if (!r) return '';
  for (i = 0; i < zones.length; i++) { z = zones[i]; if (r.x >= z.x0 && r.x <= z.x1 && r.y >= z.y0 && r.y <= z.y1) return z.id; }
  return '';
}
function ckBackFrame(dt) {
  var S = ckSt(), r = W.ryo, z, prev, next = null, i, order = ['ck1', 'ck2', 'ck3', 'ck4', 'ck5', 'ck6'];
  if (W.ckFightCool > 0) W.ckFightCool = Math.max(0, W.ckFightCool - (dt || 0));
  z = ckZoneAt(r); prev = W.ckZone; W.ckZone = z;
  if (!r || W.dlg || W.busy || S.fighting || W.ckFightCool > 0) return;
  ckSurfWall(false);
  for (i = 0; i < order.length; i++) if (!S.f[order[i]]) { next = order[i]; break; }
  if (!next || next === 'ck1') return;
  /* v6.5.12: edge trigger only \u2014 standing in a zone after the entry fight or a win must not re-fire it. */
  if (z && z === next && prev !== z) { ckFight(next); }
}
function ckDoorBox() {
  var x = C2BOUNCER[0], y = C2BOUNCER[1];
  return [x - 110, y - 170, x + 110, y + 90];
}
/* GGD-320: the club door opens when the bouncer is beaten (bouncer1) OR, before that, when he would let you try him (Genji met, not shut for the night): he waits inside */
function ckDoorOk() { if (ckGuardOn()) return false; var S = c2S(); if (S.f.bouncer1) return true; if (!S.e.genji) return false;
  var shut = typeof c2sOn === 'function' && c2sOn() && (typeof c2Seals === 'function' ? c2Seals() : 0) < 1 && !S.e.ckSlip; return !shut; }
function ckDoorTap(x, y) {
  if (typeof c2Room !== 'function' || c2Room() !== 'town') return null;
  if (!ckDoorOk()) return null;
  var b = ckDoorBox();
  if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return null;
  return { x: C2BOUNCER[0], y: C2BOUNCER[1] + 48 };
}
function ckDoorMark() { /* GGD-386 (Erik, Dec 14, 2026): a regular club door in the facade (always there on the street; the tap logic stays in ckDoorTap/ckEnter) */
  var e = document.getElementById('ckdoor');
  var show = typeof c2Room === 'function' && c2Room() === 'town';
  if (!show) { if (e) e.style.display = 'none'; return; }
  if (!e) {
    var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return;
    e = document.createElement('canvas'); e.id = 'ckdoor'; e.className = 'nqprop'; ckDoorPaint(e); m.appendChild(e);
  }
  e.style.display = '';
  e.style.left = (C2BOUNCER[0] - CKDOOR_W / 2) + 'px'; e.style.top = (CKDOOR_BASE - CKDOOR_H) + 'px'; e.style.width = CKDOOR_W + 'px'; e.style.height = CKDOOR_H + 'px';
}
var CKDOOR_W = 140, CKDOOR_H = 92, CKDOOR_BASE = 1590;
function ckDoorPaint(c) { var K = 2, W0 = CKDOOR_W, H0 = CKDOOR_H; c.width = W0 * K; c.height = H0 * K; var g = c.getContext('2d'); g.scale(K, K); g.lineJoin = 'round';
  var INK = '#16111c';
  function rect(x, y, w, h, f, lw) { g.fillStyle = f; g.fillRect(x, y, w, h); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); } }
  /* steel surround set into the wall, a shadowed recess, two lacquered plum leaves */
  rect(0, 0, W0, H0, '#3a3244', 2.5);
  rect(6, 6, W0 - 12, H0 - 10, '#120c18');
  var lw = (W0 - 16) / 2;
  [8, 8 + lw].forEach(function (x, i) {
    var gr = g.createLinearGradient(x, 0, x + lw, 0); gr.addColorStop(0, i ? '#2c1d36' : '#36243f'); gr.addColorStop(1, i ? '#36243f' : '#2c1d36');
    g.fillStyle = gr; g.fillRect(x, 8, lw, H0 - 14); g.lineWidth = 1.5; g.strokeStyle = INK; g.strokeRect(x + 0.75, 8.75, lw - 1.5, H0 - 15.5);
    rect(x + 6, 14, lw - 12, 26, '#251a2e', 1); /* upper raised panel */
    rect(x + 6, 46, lw - 12, 26, '#251a2e', 1); /* lower raised panel */
    g.fillStyle = '#4a3a56'; g.beginPath(); g.ellipse(x + lw / 2, 27, lw / 2 - 12, 7, 0, 0, 6.2832); g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); /* small smoked window, unlit */
    rect(x + 3, H0 - 16, lw - 6, 8, '#6a6070', 1); /* kick plate */
    var hx = i ? x + 5 : x + lw - 7; rect(hx, 34, 2.5, 22, '#b89058'); g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(hx, 34, 1, 22); /* brass pull bars */
  });
  rect(4, H0 - 5, W0 - 8, 5, '#57505e', 1); /* threshold step */
}
/* GGD-386 (Erik, Dec 14, 2026): the sidewalk tree stood dead centre in front of the Club Kitsune door. It moves across the street into the
 * south tree row (art + its trunk block), clear of the door, Rina, the lamps and the dumpster; nothing stands in front of a door. */
(function () { try { if (!C2W || !C2W.props) return; var ch = 0;
  (C2W.props.place || []).forEach(function (q) { if (q[0] === 'tree' && q[1] === 3060 && q[2] === 1612) { q[1] = 3100; q[2] = 1956; ch = 1; } });
  (C2W.pblocks || []).forEach(function (b) { if (b[0] === 3046 && b[1] === 1596 && b[2] === 3074 && b[3] === 1616) { b[0] = 3086; b[1] = 1940; b[2] = 3114; b[3] = 1960; ch = 1; } });
  if (ch) { try { delete INT.c2_town.G; } catch (eG) {} } } catch (eT) {} })();
/* GGD-386 (Erik's standing rule, Dec 14, 2026): nothing stands in front of a door; the prop moves (art + its collision block together).
 * Street props flagged by building_check doors/no_prop_blocking_door / suite #13b: [type, oldX, oldY, newX, newY, oldBlock, newBlock]. */
(function () { try { if (!C2W || !C2W.props) return; var ch = 0;
  var MV = [
    ['tree', 2260, 1612, 2310, 1956, [2246, 1596, 2274, 1616], [2296, 1940, 2324, 1960]],   /* j6_ramen: into the south tree row, west of the Chuo Shotengai arch */
    ['tree', 2660, 1612, -4000, -4000, [2646, 1596, 2674, 1616], [-4000, -4000, -3972, -3980]],   /* j6_kara: removed (no clean spot: the Shotengai arch, Rina, the lamps, the jsstrip gate and the doors leave no room) */
    ['tree', 4660, 1612, 4900, 1612, [4646, 1596, 4674, 1616], [4886, 1596, 4914, 1616]],   /* j6_hchuo: east past the lamp */
    ['tree', 4460, 1956, 4720, 1956, [4446, 1940, 4474, 1960], [4706, 1940, 4734, 1960]],   /* jsneblk gate */
    ['tree', 260, 1612, 130, 1612, [246, 1596, 274, 1616], [116, 1596, 144, 1616]],         /* gswall gate */
    ['lamp', 3180, 1600, 3168, 1600, [3172, 1588, 3188, 1604], [3160, 1588, 3176, 1604]],   /* j6_ckoff: between the club door and the staff door */
    ['dumpster', 3300, 1650, 3340, 1650, [3244, 1618, 3356, 1654], [3284, 1618, 3396, 1654]], /* j6_ckoff */
    ['taxi', 1800, 1150, 1720, 1150, [1700, 1090, 1900, 1154], [1620, 1090, 1820, 1154]],   /* gshotel gate */
    ['bikes', 1520, 2660, 1560, 2660, [1458, 2628, 1582, 2664], [1498, 2628, 1622, 2664]],  /* nq_laundry */
    [null, 0, 0, 0, 0, [4452, 3306, 4468, 3322], [-4000, -4000, -3984, -3984]]              /* nq_mina: an orphan collision block with no prop (nothing invisible blocks) */
  ];
  MV.forEach(function (m) {
    if (m[0]) (C2W.props.place || []).forEach(function (q) { if (q[0] === m[0] && q[1] === m[1] && q[2] === m[2]) { q[1] = m[3]; q[2] = m[4]; ch = 1; } });
    (C2W.pblocks || []).forEach(function (b) { if (b[0] === m[5][0] && b[1] === m[5][1] && b[2] === m[5][2] && b[3] === m[5][3]) { b[0] = m[6][0]; b[1] = m[6][1]; b[2] = m[6][2]; b[3] = m[6][3]; ch = 1; } });
  });
  if (ch) { try { delete INT.c2_town.G; } catch (eG) {} } } catch (eM) {} })();
function ckBouncerWon() {
  var S = c2S();
  S.f.bouncer1 = 1;
  var bz = W.c2n && W.c2n.bouncer;
  if (bz && bz.el) { try { bz.el.remove(); } catch (e) {} W.c2n.bouncer = null; }
  W.busy = false; W.cut = false; W.c2busy = 0; W.runUp = false;
  if (typeof stickEnd === 'function') stickEnd();
  save();
  W.ckHoldDoor = 1; W.ckDoorCool = 2;
  ckDoorSync(); ckDoorMark();
  if (typeof tagsBuild === 'function') tagsBuild();
  ev('world:ck:bouncer:down');
  setTimeout(function () {
    scene(null, C2SC.bouncerDown, function () {
      W.dlg = false; W.busy = false; W.cut = false; W.on = true; W.c2busy = 0; W.runUp = false; W.ckHoldDoor = 0; W.scr = 0;
      if (typeof stickEnd === 'function') stickEnd();
      save(); ckDoorSync(); ckDoorMark();
      if (typeof tagsBuild === 'function') tagsBuild();
      ev('world:ck:door:ready');
    });
  }, 350);
}
function ckEnter() {
  if (W.ckEntering || W.ckHoldDoor) return;
  if (!ckDoorOk()) return;
  if (typeof c2Room === 'function' && c2Room() !== 'town') return;
  W.ckEntering = 1;
  ev('world:ck:enter'); intFade(function () { c2Go('club'); W.ckEntering = 0; }, function () { ckSnd('door_open', 0.6); });
}
function ckDoorStep(dt) {
  if (W.ckDoorCool > 0) W.ckDoorCool -= dt || 0;
  if (W.ckHoldDoor || W.ckEntering || W.ckDoorCool > 0) return;
  if (!W.on || W.dlg || W.busy || W.cut || W.scr || W.pan || W.fading || !W.ryo) return;
  if (typeof c2Room !== 'function' || c2Room() !== 'town') return;
  if (!ckDoorOk()) return;
  var r = W.ryo, x0 = C2BOUNCER[0] - 80, x1 = C2BOUNCER[0] + 80;
  if (r.x >= x0 && r.x <= x1 && r.y >= 1588 && r.y <= 1720) ckEnter();
}
function ckLeave() { ckClose(); ckSt().playing = 0; var p = ckTownPoint([[C2BOUNCER[0], C2BOUNCER[1] + 160], [C2BOUNCER[0] + 80, C2BOUNCER[1] + 150], [C2BOUNCER[0], C2BOUNCER[1] + 140]]); W.ckQuietGo = 1; W.ckDoorCool = 1.6; W.ckEntering = 0; intFade(function () { c2Go('town', [p[0], p[1], 0]); AU.play('exit', { gain: 0.5 }); /* EXIT-SFX ckLeave */ try { c2StepOut(null, [p[0], p[1]]); } catch (eS) {} /* GGD-347 */ }); }
function ckStaff() {
  var S = c2S();
  if (!S.e.informant && !S.e.tetsuHeard) { scene(null, [['bouncer', 'Staff only, sir. Restrooms are by the coat check.']]); return; } /* CH2FC: Genji naming Tetsu opens the door too */
  if (ckSt().step > 0 || ckSt().f.ck1) { ckBackEnter(); return; }
  scene(null, [['ryo', 'I\'m here to see the manager.'], ['bouncer', '...Not out here. Step through.'], ['ryo', 'Door shuts. Music goes dull.{p} Here we go.']], function () { ckBackEnter(); });
}
function ckBackEnter() { ckClose(); ckSt().playing = 0; intFade(function () { c2Go('ckback'); W.ckZone = ckZoneAt(W.ryo); W.ckFightCool = 0.4; if (typeof ckRepair === 'function') ckRepair(); }, function () { ckSnd('door', 0.7); if (!ckSt().f.ck1 && !ckSt().fighting) setTimeout(function () { if (!ckSt().f.ck1 && !ckSt().fighting) ckFight('ck1'); }, 400); }); }
function ckFight(id) {
  var S = ckSt(); if (S.f[id] || S.fighting) return; S.fighting = id; ckFoes(); W.ckNoYen = 1;
  var ctx = { dg: 'c2', dgk: id, flv: 6, ckOffice: 1 };
  var go = function (ids, extra) { if (extra) Object.keys(extra).forEach(function (k) { ctx[k] = extra[k]; }); fight(ids, false, ctx); };
  if (id === 'ck1') { scene(null, [['bouncer', 'Staff only. The guests do not see this.'], ['ryo', 'Then shut the door.']], function () { go(['c2_suit']); }); return; }
  if (id === 'ck2') { ckSnd('door', 0.8); scene(null, [['ck_hostess', 'Offices. Both sides.']], function () { go(['ck_hostess', 'ck_hostess']); }); return; }
  if (id === 'ck3') { scene(null, [['ck_dealer', 'Count\'s not finished.'], ['c2_suit', 'Neither is the door.']], function () { go(['ck_dealer', 'c2_suit']); }); return; }
  if (id === 'ck4') { scene(null, [['aoi', 'Those files. The vendors\' marks are still on them.']], function () { go(['c2_suit', 'c2_suit']); }); return; }
  if (id === 'ck5') { ckSnd('door', 0.5); scene(null, [['ck_brute', 'Office is past me.']], function () { go(['ck_brute']); }); return; }
  if (id === 'ck6') { ckPunkIn(); return; }
  S.fighting = 0;
}
function ckPath() { var p = typeof c2Path === 'function' ? c2Path() : 'balanced'; return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
function ckPunkIn() {
  var p = ckPath(), ryo = p === 'fierce' ? 'The vendors\' money. Hand it over or I take it off you.' : p === 'strategic' ? 'Your ledger calls it fees. The herbalist calls it theft. I\'m here to settle the books.' : 'The vendors want their stalls back. Easy way\u2019s still open.{p} For now.';
  var punk = p === 'fierce' ? 'Big mouth. Let\'s see if the fists keep up.' : p === 'strategic' ? 'You can read. Shame you won\'t be leaving with it.' : 'Easy isn\'t how I got this office.';
  sLock(1, 'ckpunk'); W.ckBoss = 1;
  scene(null, [['chinpira1', 'Watched you on six screens, kid.{p} {slow}You fight like you owe somebody.{/slow}'], ['ryo', ryo], ['chinpira1', punk], ['aoi', 'He\'s all yours, Ryo. I\'ll watch the door.']], function () {
    sLock(0, 'ckpunk'); try { if (typeof ckSurfWall === 'function') ckSurfWall(false); AU.music('ck_backroom'); } catch (e) {}
    fight(['chinpira1'], false, { dg: 'c2', dgk: 'ck6', flv: 7, mini: 'chinpira1', ckOffice: 1, joinIn: { id: 'ck_dealer', round: 3, nm: 'Club Dealer', line: 'A Club Dealer joins Punk on round 3.' } });
  });
}
function ckWon(id) {
  var S = ckSt(); S.f[id] = 1; S.fighting = 0; W.ckBoss = 0; W.ckNoYen = 0; W.ckFightCool = Math.max(W.ckFightCool || 0, 0.8); save();
  if (typeof ckSurfWall === 'function') ckSurfWall(false);
  if (typeof ckClearFoes === 'function') ckClearFoes(id);
  if (typeof wMus === 'function') wMus();
  if (id === 'ck3') { ckSnd('keys', 0.8); scene(null, [['aoi', 'The dealer had the office key.']]); return; }
  if (id === 'ck6') { ckAfterPunk(); return; }
  if (typeof ckUnlock === 'function') ckUnlock();
  if (id === 'ck1') if (typeof sayKey === 'function') sayKey('c2', 'hall_quiet'); else toast('The hallway is quiet.');
}
function ckAfterPunk() {
  var p = ckPath();
  var ryo = p === 'fierce' ? 'Then tell Jin I\'m coming for him next.' : p === 'strategic' ? 'Keep your secret. Your ledger talks enough for both of us.' : 'The vendors are done paying. That part\'s over tonight.';
  ckSnd('page', 0.7);
  scene(null, [
    ['chinpira1', 'You think this is my club? Jin owns it. He\'ll hear about this.'],
    ['aoi', 'Where did you get the medallions?'],
    ['chinpira1', '...Not a chance. Some people are scarier than you two.'],
    ['ryo', ryo],
    ['aoi', 'He dropped something. Genji should see this.']
  ], function () { var S = ckSt(); S.slip = 1; S.ledger = 1; S.shut = 0; var C = c2S(); C.e.ckSlip = 1; C.f.punk1 = 1; C.e.punkGone = 1; if (typeof c2QA === 'function' && c2QA() === CQ.scout) c2QStep(CQ.scout, 3); save(); ckSnd('book', 0.6); if (typeof sayKey === 'function') sayKey('c2', 'slip'); else toast('Delivery slip. The ledger stays with you.'); });
}
function ckKit() {
  var S = ckSt(); if (!S.f.ck3) { if (typeof sayKey === 'function') sayKey('c2', 'cabinet_shut'); else toast('The cabinet is shut.'); return; }
  if (S.kit) { if (typeof sayKey === 'function') sayKey('c2', 'cabinet_empty'); else toast('Empty.'); return; }
  S.kit = 1; var h0 = SAVE.hp | 0; SAVE.hp = Math.min(MAXHP, h0 + 15); save(); hud(); ckSnd('kit', 0.8); if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0);
}
function ckStairs() {
  if (!ckSt().f.ck6) { if (typeof sayKey === 'function') sayKey('c2', 'stairs'); else toast('The stairs are in Punk\'s office.'); return; }
  scene(null, [['aoi', 'Lantern Alley. One way down.']], function () { c2Go('town', [4760, 2700, 0]); if (typeof sayKey === 'function') sayKey('c2', 'stairs_side'); else toast('The stairwell does not open from this side.'); });
}
function ckCoat() { var S = ckSt(); scene(null, [['ck_hostess', S.coat ? 'Your jacket is still on you. We do not check school coats twice.' : 'Coat check is for guests. The school jacket can stay on your shoulders.']], function () { S.coat = 1; save(); }); }
function ckCage() { scene(null, [['ck_cashier', 'Cage is open. The floor takes five, ten, or twenty. I do not make change into anything else.']]); }
function ckBar() {
  var suit = ckSuitMode();
  scene(null, [['ck_bartender', 'What\'ll it be? House special is the Fox Tail.']], function () {
    scene(null, [['ck_bartender', suit ? 'Nice suit, kid. Still not 20.' : 'Nice try, kid. ID?']], function () {
      ckSt().playing = 0; ckSt().meter = 0; save(); ckCatchGo(Math.min(4, (ckSt().rung | 0) + 1));
    });
  });
}
function ckOpen(s) {
  if (!ckSeatIn(ckSeatBy(s.id))) return;
  if (ckGuardOn()) { ckGuardSay(); return; }
  ckSt().playing = 1; W.dlg = true; W.path = []; W.ryo.v = 0;
  if (s.kind === 'slot') ckMgOpen('slots');
  else if (s.kind === 'team') ckMgOpen('bj', true);
  else if (s.kind === 'solo') ckMgOpen('bj', false);
  else if (s.kind === 'rou') ckMgOpen('roulette');
}
function ckSeatBy(id) { var s = null; (W.tagL || []).forEach(function (t) { if (t.key === 'club:' + id) s = t; }); return s; }
function ckClose() { if (typeof ckMgClose === 'function') ckMgClose(); ckSt().playing = 0; W.dlg = false; }
var ckMgOpen, ckMgClose;
(function () {
  var BETS = [5, 10, 20];
  var CKG = { bet: 5, num: 17, rolling: false, token: 0, game: '', roKind: 'red', wheelRot: 0, ballRot: 0 };
  Object.defineProperty(CKG, 'yen', { get: function () { return SAVE.items | 0; }, set: function (v) { SAVE.items = Math.max(0, Math.round(v)); try { hud(); } catch (e) {} } });
  function ck$(id) { return document.getElementById(id); }
  function yenText(n) { return '¥' + Math.round(n).toLocaleString('en-US'); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function ensureSheet() {
    var sh = ck$('sheet');
    if (!sh) { sh = document.createElement('div'); sh.id = 'sheet'; (document.getElementById('world') || document.body).appendChild(sh); }
    return sh;
  }
  var ryo = { pose: '', x: 0, y: 0 };
  var openMachine = null, view = { classList: { add: function () {}, remove: function () {} } };
  function paint() {}
  function burst() {}
  function lookNear() {}
  function flashMachines() {}
  function bark() {}
  function bumpYen() { try { hud(); } catch (e) {} }
  function paintHud() { bumpYen(); }
  function notePlay(kind) { if (kind === 'win' || kind === 'lose') ckNote(kind); }
  function maybeCatch() {}
  function closeSheet() {
    var sh = ck$('sheet'); if (sh) sh.className = '';
    CKG.rolling = false; CKG.token = (CKG.token | 0) + 1;
    CLUB_AUDIO.whirStop(); CLUB_AUDIO.wheelOff();
  }
  function standUp() { closeSheet(); ckSt().playing = 0; W.dlg = false; try { save(); } catch (e) {} }

var CLUB_AUDIO = (function () {
  var loops = {};
  function quiet() { return ST.set && ST.set.fx === false; }
  function play(name, vol, rate) {
    if (quiet()) return null;
    try {
      return root.AUDIO && root.AUDIO.playFile ? root.AUDIO.playFile('ck/mg/' + name, { gain: vol == null ? 1 : vol, rate: rate }) : null; /* GG-415 */
    } catch (e) { return null; }
  }
  function loop(key, name, vol) {
    if (loops[key] || quiet()) return;
    loops[key] = 1; /* GG-415: loop on the game context through AUDIO */
    if (root.AUDIO && root.AUDIO.loopFile) root.AUDIO.loopFile('ck:' + key, 'ck/mg/' + name, { gain: vol == null ? 0.9 : vol });
  }
  function stop(key) { if (!loops[key]) return; try { if (root.AUDIO && root.AUDIO.stopFile) root.AUDIO.stopFile('ck:' + key); } catch (e) {} loops[key] = null; }
  return {
    bootSlot: function () { play('coin_in.mp3', 1); play('latch.mp3', 0.95); setTimeout(function () { play('latch.mp3', 0.9, 1.18); }, 160); setTimeout(function () { play('bell.mp3', 0.8, 1.15); }, 420); },
    voice: function () { play('latch.mp3', 0.95); play('tick.mp3', 0.55); },
    chair: function () { play('chair.mp3', 1); },
    bet: function (n) { if (n >= 20) play('chip_stack.mp3', 1); else if (n >= 10) { play('chip_two.mp3', 1); setTimeout(function () { play('chip_one.mp3', 0.95); }, 90); } else play('chip_one.mp3', 1); },
    clunk: function () { play('lever.mp3', 1); },
    whir: function () { stop('reel'); loop('reel', 'reel.mp3', 0.95); },
    whirStop: function () { stop('reel'); },
    thunk: function (which) { play(which === 0 ? 'stop_low.mp3' : which === 1 ? 'stop_mid.mp3' : 'stop_high.mp3', 1); },
    tease: function () { play('tick.mp3', 0.85, 0.9); setTimeout(function () { play('tick.mp3', 0.9, 1.15); }, 140); setTimeout(function () { play('tick.mp3', 1, 1.4); }, 280); },
    lose: function () { play('cloth.mp3', 0.9); },
    win: function () { play('bell.mp3', 1); play('coins.mp3', 1); },
    jack: function () { play('jackpot.mp3', 1); play('coins_big.mp3', 1); play('bell_long.mp3', 0.9); },
    felt: function () { play('chip_felt.mp3', 1); },
    card: function () { play('card_slide.mp3', 1); },
    flip: function () { play('card_flip.mp3', 1); },
    tap: function () { play('tick.mp3', 0.9); },
    whoosh: function () { play('card_sweep.mp3', 0.85, 1.15); },
    bust: function () { play('thud.mp3', 1); play('card_sweep.mp3', 0.8); },
    cheer: function () { play('bell.mp3', 0.7, 1.2); },
    groan: function () { play('cloth.mp3', 0.75, 0.85); },
    bjWin: function () { play('bell.mp3', 1); play('coins.mp3', 1); },
    natural: function () { play('bell_long.mp3', 1); play('coins.mp3', 1); },
    drop: function (soft) { play(soft ? 'chip_one.mp3' : 'chip_felt.mp3', soft ? 0.7 : 1); },
    nobets: function () { play('bell.mp3', 0.9); play('tick.mp3', 0.8); },
    wheelOn: function () { loop('wheel', 'wheel.mp3', 1); },
    wheelOff: function () { stop('wheel'); },
    rattle: function () { this.wheelOn(); },
    pocket: function () { play('tick.mp3', 1, 0.8); play('stop_high.mp3', 0.9); },
    sweep: function () { play('card_sweep.mp3', 0.9); }
  };
})();

var ICONS = [
  { id: 'onigiri', w: 18 }, { id: 'dango', w: 16 }, { id: 'sushi', w: 14 },
  { id: 'taiyaki', w: 12 }, { id: 'ramen', w: 12 }, { id: 'cat', w: 10 }, { id: 'fox', w: 8 }
];
function ico(id) {
  var s = {
    onigiri: '<svg viewBox="0 0 64 64"><polygon points="32,6 58,54 6,54" fill="#f7f1e6" stroke="#6d6458" stroke-width="3"/><rect x="18" y="34" width="28" height="10" rx="2" fill="#14383c"/></svg>',
    dango: '<svg viewBox="0 0 64 64"><line x1="14" y1="54" x2="50" y2="8" stroke="#6d6458" stroke-width="3"/><circle cx="22" cy="46" r="9" fill="#e7b4c6" stroke="#6d6458" stroke-width="2"/><circle cx="34" cy="30" r="9" fill="#f7f1e6" stroke="#6d6458" stroke-width="2"/><circle cx="46" cy="16" r="9" fill="#7ed9cf" stroke="#6d6458" stroke-width="2"/></svg>',
    sushi: '<svg viewBox="0 0 64 64"><rect x="6" y="30" width="52" height="20" rx="8" fill="#f7f1e6" stroke="#6d6458" stroke-width="3"/><rect x="6" y="20" width="52" height="14" rx="6" fill="#e7b4c6"/><rect x="28" y="16" width="8" height="34" fill="#16324a"/></svg>',
    taiyaki: '<svg viewBox="0 0 64 64"><ellipse cx="34" cy="34" rx="22" ry="13" fill="#f4e7d4" stroke="#6d6458" stroke-width="3" transform="rotate(-24 34 34)"/><circle cx="48" cy="22" r="3" fill="#1c3458"/><path d="M16 40 L6 48 L18 34 Z" fill="#e7b4c6" stroke="#6d6458" stroke-width="2"/></svg>',
    ramen: '<svg viewBox="0 0 64 64"><path d="M8 30 h48 v8 a24 14 0 0 1 -48 0 z" fill="#e6d3b4" stroke="#6d6458" stroke-width="3"/><path d="M14 32 q8 -8 16 0 t16 0" fill="none" stroke="#f7f1e6" stroke-width="3"/><circle cx="22" cy="30" r="5" fill="#e7b4c6"/><rect x="34" y="18" width="6" height="14" fill="#14383c"/></svg>',
    cat: '<svg viewBox="0 0 64 64"><polygon points="14,30 20,10 30,28" fill="#e7b4c6"/><polygon points="50,30 44,10 34,28" fill="#e7b4c6"/><circle cx="32" cy="38" r="16" fill="#f7f1e6" stroke="#6d6458" stroke-width="3"/><circle cx="26" cy="36" r="2.2" fill="#1c3458"/><circle cx="38" cy="36" r="2.2" fill="#1c3458"/><path d="M24 46 h16" stroke="#7ed9cf" stroke-width="3"/><circle cx="44" cy="46" r="3" fill="#e6c56a"/></svg>',
    fox: '<svg viewBox="0 0 64 64"><polygon points="8,28 22,8 28,30" fill="#e6c56a" stroke="#6d6458" stroke-width="2"/><polygon points="56,28 42,8 36,30" fill="#e6c56a" stroke="#6d6458" stroke-width="2"/><ellipse cx="32" cy="38" rx="16" ry="14" fill="#e6c56a" stroke="#6d6458" stroke-width="3"/><circle cx="26" cy="36" r="2.2" fill="#1c3458"/><circle cx="38" cy="36" r="2.2" fill="#1c3458"/><path d="M32 40 L28 48 L36 48 Z" fill="#e7b4c6"/></svg>'
  };
  return '<div class="ico">' + (s[id] || '') + '</div>';
}
function rollSym() {
  var t = 0, i, r = Math.random() * 100;
  for (i = 0; i < ICONS.length; i++) { t += ICONS[i].w; if (r < t) return ICONS[i].id; }
  return 'onigiri';
}
function slotScore(a, b, c) {
  var fox = [a, b, c].filter(function (s) { return s === 'fox'; }).length;
  if (a === b && b === c) return a === 'fox' ? { mult: 20, kind: 'win', jack: 1 } : { mult: 8, kind: 'win' };
  if (fox === 2) return { mult: 3, kind: 'win' };
  if (a === b || b === c || a === c) return { mult: 1, kind: 'push' };
  return { mult: 0, kind: 'lose' };
}
function chipRow(parent, lock) {
  var row = document.createElement('div'); row.className = 'bets';
  BETS.forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (CKG.bet === n ? ' on' : ''); b.textContent = yenText(n);
    b.disabled = !!lock || CKG.yen < n;
    b.onclick = function (e) { e.stopPropagation(); if (lock || CKG.yen < n) return; CKG.bet = n; CLUB_AUDIO.bet(n); renderGame(); };
    row.appendChild(b);
  });
  parent.appendChild(row);
}
function openSlots() {
  CKG.game = 'slots'; CKG.rolling = false; CKG.slot = null;
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  renderGame();
}
function renderSlots(sh) {
  var sl = CKG.slot, stopped = sl ? sl.stopped : [1, 1, 1], syms = sl ? sl.syms : ['fox', 'ramen', 'onigiri'];
  sh.innerHTML = '';
  var cab = document.createElement('div');
  cab.className = 'cab' + (CKG.rolling ? ' spinning' : '') + (sl && sl.flash ? ' win' : '');
  cab.innerHTML = '<div class="sign">KITSUNE SLOTS<i></i></div><div class="leverBig"></div><div id="winpop"></div>';
  var reels = document.createElement('div'); reels.className = 'reels';
  var i, reel;
  for (i = 0; i < 3; i++) {
    reel = document.createElement('div');
    reel.className = 'reel' + (stopped[i] ? ' stop' : ' go');
    if (stopped[i]) reel.innerHTML = ico(syms[i]);
    else {
      var strip = '', k;
      for (k = 0; k < 5; k++) strip += ico(ICONS[(k + i * 2) % ICONS.length].id);
      reel.innerHTML = '<div class="strip">' + strip + '</div>';
    }
    reels.appendChild(reel);
  }
  cab.appendChild(reels);
  sh.appendChild(cab);
  var pays = document.createElement('div'); pays.className = 'pays';
  pays.innerHTML = '<div>' + ico('fox') + '<b>3 · 20×</b></div><div>' + ico('ramen') + '<b>3 · 8×</b></div><div>' + ico('fox') + '<b>2 · 3×</b></div><div>' + ico('onigiri') + '<b>pair · back</b></div><div>' + ico('cat') + '<b>cat</b></div>';
  sh.appendChild(pays);
  chipRow(sh, CKG.rolling);
  var row = document.createElement('div'); row.className = 'playrow';
  var spin = document.createElement('button'); spin.type = 'button'; spin.className = 'spin'; spin.id = 'spin';
  spin.innerHTML = 'SPIN<small>fox</small>'; spin.disabled = !!CKG.rolling || CKG.yen < CKG.bet;
  spin.onclick = function (e) { e.stopPropagation(); spinSlots(); };
  var leave = document.createElement('button'); leave.type = 'button'; leave.className = 'leave'; leave.id = 'leave'; leave.textContent = 'Leave';
  leave.disabled = !!CKG.rolling; leave.onclick = function (e) { e.stopPropagation(); standUp(); };
  row.appendChild(spin); row.appendChild(leave); sh.appendChild(row);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine';
  sub.textContent = sl && sl.msg ? sl.msg : 'Food on the glass. Foxes pay.';
  sh.appendChild(sub);
  if (sl && sl.winText) { var w = cab.querySelector('#winpop'); w.textContent = sl.winText; w.className = 'on'; }
}
function spinSlots() {
  if (CKG.rolling || CKG.yen < CKG.bet) return;
  var tok = CKG.token || 0;
  CKG.yen -= CKG.bet; bumpYen();
  CLUB_AUDIO.bet(CKG.bet); CLUB_AUDIO.clunk(); CLUB_AUDIO.whir();
  ryo.pose = 'pull';
  var syms = [rollSym(), rollSym(), rollSym()];
  var tease = syms[0] === syms[1];
  var sc = slotScore(syms[0], syms[1], syms[2]);
  CKG.slot = { syms: syms, stopped: [0, 0, 0], msg: '', flash: 0 };
  CKG.rolling = true;
  if (openMachine) openMachine.classList.add('spinning');
  renderGame();
  var stops = [1600, 2300, tease ? 3600 : 3000];
  stops.forEach(function (ms, i) {
    setTimeout(function () {
      if ((CKG.token || 0) !== tok || !CKG.slot) return;
      CKG.slot.stopped[i] = 1;
      CLUB_AUDIO.thunk(i);
      if (i === 1 && tease) CLUB_AUDIO.tease();
      renderGame();
    }, ms);
  });
  setTimeout(function () {
    if ((CKG.token || 0) !== tok || !CKG.slot) return;
    CLUB_AUDIO.whirStop();
    paint(ryo);
    setTimeout(function () { ryo.pose = ''; }, 700);
    if (sc.mult) { CKG.yen += Math.round(CKG.bet * sc.mult); bumpYen(); }
    if (sc.kind === 'win') notePlay('win');
    else if (sc.kind === 'lose') notePlay('lose');
    CKG.slot.msg = sc.jack ? 'Three gold foxes.' : sc.kind === 'win' ? 'The tray pays.' : sc.kind === 'push' ? 'A pair. The bet comes back.' : 'The reels shrug.';
    CKG.slot.winText = sc.mult && sc.kind !== 'push' ? yenText(Math.round(CKG.bet * sc.mult)) : '';
    CKG.slot.flash = sc.kind === 'win';
    CKG.rolling = false;
    if (openMachine) openMachine.classList.remove('spinning');
    if (sc.kind === 'lose') { CLUB_AUDIO.lose(); ryo.pose = 'slump'; }
    else if (sc.jack) { ryo.pose = 'pump'; CLUB_AUDIO.jack(); burst(ryo.x, ryo.y, 20); view.classList.add('pulse'); setTimeout(function () { view.classList.remove('pulse'); }, 700); lookNear(ryo.x, ryo.y); flashMachines(); }
    else if (sc.kind === 'push') { ryo.pose = ''; CLUB_AUDIO.bet(5); }
    else { ryo.pose = 'pump'; CLUB_AUDIO.win(); burst(ryo.x, ryo.y, 5); lookNear(ryo.x, ryo.y); flashMachines(); if (sc.mult >= 8) CLUB_AUDIO.cheer(); }
    renderGame();
    setTimeout(function () { if ((CKG.token || 0) === tok) maybeCatch(); }, 400);
  }, stops[2] + 80);
}

function card() {
  var ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var suitsC = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var r = (Math.random() * 13) | 0, s = (Math.random() * 4) | 0;
  return { r: ranks[r], v: r === 0 ? 11 : (r >= 9 ? 10 : r + 1), red: s === 1 || s === 2, suit: suitsC[s], fly: 1 };
}
function handVal(h) {
  var t = 0, a = 0, i;
  for (i = 0; i < h.length; i++) { if (h[i].down) continue; t += h[i].v; if (h[i].v === 11) a++; }
  while (t > 21 && a) { t -= 10; a--; }
  return t;
}
function handFull(h) {
  var t = 0, a = 0, i;
  for (i = 0; i < h.length; i++) { t += h[i].v; if (h[i].v === 11) a++; }
  while (t > 21 && a) { t -= 10; a--; }
  return t;
}
function cardHTML(c) {
  if (c.down) return '<div class="card back fly"></div>';
  return '<div class="card' + (c.red ? ' red' : '') + (c.fly ? ' fly' : '') + '"><b>' + c.r + '</b><em>' + c.suit + '</em></div>';
}
function openBj(team) {
  CKG.game = 'bj'; CKG.rolling = false;
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  var seats = team ? [
    { name: 'Mika', npc: 1, hand: [], actor: CKG._mika },
    { name: 'You', npc: 0, hand: [], actor: ryo },
    { name: 'Taro', npc: 1, hand: [], actor: CKG._taro }
  ] : [{ name: 'You', npc: 0, hand: [], actor: ryo }];
  CKG.bj = { team: !!team, seats: seats, dealer: { hand: [] }, phase: 'bet', pot: 0, msg: team ? "Ante's on the felt." : 'Bets, please.' };
  renderGame();
}
function renderBj(sh) {
  var bj = CKG.bj; if (!bj) return;
  sh.innerHTML = '';
  var felt = document.createElement('div'); felt.className = 'felt' + (bj.team ? '' : ' solo');
  felt.innerHTML = '<i class="shoe"></i>';
  var dv = bj.dealer.hand.some(function (c) { return c.down; }) ? '' : (bj.dealer.hand.length ? ' ' + handFull(bj.dealer.hand) : '');
  var dealer = document.createElement('div'); dealer.className = 'dealer';
  dealer.innerHTML = '<div class="who">Dealer' + dv + '</div><div class="cards">' + bj.dealer.hand.map(cardHTML).join('') + '</div>';
  felt.appendChild(dealer);
  if (bj.team) { var pot = document.createElement('div'); pot.className = 'pot'; pot.textContent = 'Pot ' + yenText(bj.pot); felt.appendChild(pot); }
  var youN = 0;
  bj.seats.forEach(function (s, i) {
    var slot = bj.team ? i : 1;
    if (!bj.team && bj.seats.filter(function (q) { return !q.npc; }).length > 1) slot = youN++ ? 2 : 0;
    var el = document.createElement('div'); el.className = 'seat s' + slot + (!s.npc && bj.active === i ? ' play' : '');
    var tot = s.hand.length ? handVal(s.hand) : '';
    var stake = !s.npc && s.stake ? ' · ¥' + s.stake : '';
    el.innerHTML = '<div class="who">' + (s.name === 'You' ? 'You' : s.name) + (tot !== '' ? ' ' + tot : '') + stake + (s.tag ? '<span class="tag">' + s.tag + '</span>' : '') + '</div><div class="cards' + (s.bust ? ' bust' : '') + (s.win ? ' win' : '') + '">' + s.hand.map(cardHTML).join('') + '</div>';
    felt.appendChild(el);
  });
  sh.appendChild(felt);
  if (bj.phase === 'bet') chipRow(sh, false);
  var acts = document.createElement('div'); acts.className = 'bjacts';
  if (bj.phase === 'bet') {
    var deal = document.createElement('button'); deal.type = 'button'; deal.className = 'big hit'; deal.id = 'deal'; deal.textContent = 'Deal';
    deal.disabled = CKG.yen < CKG.bet;
    deal.onclick = function (e) { e.stopPropagation(); dealBj(); };
    acts.appendChild(deal);
  }
  if (bj.phase === 'you') {
    var youNow = youSeat(), two = youNow && youNow.hand.length === 2 && !youNow.ace;
    var hit = document.createElement('button'); hit.type = 'button'; hit.className = 'big hit'; hit.id = 'hit'; hit.textContent = 'Hit';
    var stand = document.createElement('button'); stand.type = 'button'; stand.className = 'big stand'; stand.id = 'stand'; stand.textContent = 'Stand';
    hit.onclick = function (e) { e.stopPropagation(); hitYou(); };
    stand.onclick = function (e) { e.stopPropagation(); standYou(); };
    acts.appendChild(hit); acts.appendChild(stand);
    if (!bj.team && two) {
      var dbl = document.createElement('button'); dbl.type = 'button'; dbl.className = 'big bjdb'; dbl.id = 'double'; dbl.textContent = 'Double';
      dbl.disabled = CKG.yen < CKG.bet;
      dbl.onclick = function (e) { e.stopPropagation(); doubleYou(); };
      acts.appendChild(dbl);
      if (!bj.split && bjPair(youNow.hand)) {
        var spl = document.createElement('button'); spl.type = 'button'; spl.className = 'big bjsp'; spl.id = 'split'; spl.textContent = 'Split';
        spl.disabled = CKG.yen < CKG.bet;
        spl.onclick = function (e) { e.stopPropagation(); splitYou(); };
        acts.appendChild(spl);
      }
    }
  }
  var leave = document.createElement('button'); leave.type = 'button'; leave.className = 'leave'; leave.id = 'leave'; leave.textContent = 'Leave';
  leave.disabled = bj.phase === 'deal' || bj.phase === 'npc' || bj.phase === 'dealer';
  leave.onclick = function (e) { e.stopPropagation(); standUp(); };
  acts.appendChild(leave);
  sh.appendChild(acts);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine'; sub.textContent = bj.msg || '';
  sh.appendChild(sub);
  bj.seats.concat([bj.dealer]).forEach(function (s) { s.hand.forEach(function (c) { c.fly = 0; }); });
}
async function dealBj() {
  var bj = CKG.bj; if (!bj || bj.phase !== 'bet' || CKG.yen < CKG.bet) return;
  var tok = CKG.token || 0;
  CKG.yen -= CKG.bet; try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} /* GGD-388 3d: the bet is saved when it is placed */ bj.pot = CKG.bet * (bj.team ? 4 : 1);
  CLUB_AUDIO.bet(CKG.bet); CLUB_AUDIO.felt();
  bj.phase = 'deal'; bj.msg = 'Cards out.';
  renderGame(); paintHud();
  var order = bj.seats.concat([bj.dealer]), round, i, c;
  for (round = 0; round < 2; round++) {
    for (i = 0; i < order.length; i++) {
      if ((CKG.token || 0) !== tok) return;
      c = card();
      if (order[i] === bj.dealer && round === 1) c.down = true;
      order[i].hand.push(c);
      CLUB_AUDIO.card();
      renderGame();
      await wait(250);
    }
  }
  if ((CKG.token || 0) !== tok) return;
  if (!bj.team) { var you0 = youSeat(); if (you0) you0.stake = CKG.bet; }
  await runTurns(tok);
}
function bjPair(h) {
  return !!(h && h.length === 2 && h[0].r === h[1].r);
}
async function npcAct(seat, tok) {
  seat.tag = '\u2026'; renderGame(); await wait(800);
  if ((CKG.token || 0) !== tok) return;
  while (handFull(seat.hand) < 16) {
    seat.tag = 'Hit'; CLUB_AUDIO.tap(); renderGame(); await wait(200);
    if ((CKG.token || 0) !== tok) return;
    seat.hand.push(card()); CLUB_AUDIO.card(); renderGame(); await wait(250);
  }
  if (handFull(seat.hand) > 21) { seat.tag = 'Bust'; seat.bust = 1; CLUB_AUDIO.bust(); if (seat.actor) { seat.actor.pose = 'slump'; seat.actor.hold = 80; } }
  else { seat.tag = 'Stay'; CLUB_AUDIO.whoosh(); }
  renderGame();
}
async function runTurns(tok) {
  var bj = CKG.bj, i;
  for (i = 0; i < bj.seats.length; i++) {
    if ((CKG.token || 0) !== tok) return;
    if (bj.seats[i].npc) { bj.phase = 'npc'; await npcAct(bj.seats[i], tok); }
    else {
      var you = bj.seats[i];
      if (handFull(you.hand) === 21 && you.hand.length === 2 && !bj.team) { you.natural = 1; you.tag = 'Stay'; }
      else { bj.active = i; bj.phase = 'you'; bj.msg = bj.team ? 'Hit or stand.' : 'Hit, stand, double, or split.'; renderGame(); return; }
    }
  }
  await dealerPlay(tok);
}
function youSeat() { var bj = CKG.bj, i, s = bj.seats; if (bj.active != null && s[bj.active] && !s[bj.active].npc) return s[bj.active]; for (i = 0; i < s.length; i++) if (!s[i].npc) return s[i]; }
function hitYou() {
  var bj = CKG.bj, you = youSeat(); if (!you || bj.phase !== 'you') return;
  CLUB_AUDIO.tap();
  setTimeout(function () { CLUB_AUDIO.card(); }, 120);
  you.hand.push(card());
  var v = handFull(you.hand);
  if (v > 21) { you.bust = 1; you.done = 1; you.tag = 'Bust'; ryo.pose = 'slump'; CLUB_AUDIO.bust(); bj.phase = 'npc'; renderGame(); if (bj.team) finishAfterYou(); else soloNext(); }
  else if (v === 21) { you.done = 1; you.tag = 'Stay'; CLUB_AUDIO.whoosh(); bj.phase = 'npc'; renderGame(); if (bj.team) finishAfterYou(); else soloNext(); }
  else renderGame();
}
function standYou() {
  var you = youSeat(); if (!you || CKG.bj.phase !== 'you') return;
  you.done = 1; you.tag = 'Stay'; CLUB_AUDIO.whoosh(); CKG.bj.phase = 'npc'; renderGame(); if (CKG.bj.team) finishAfterYou(); else soloNext();
}
function doubleYou() {
  var bj = CKG.bj, you = youSeat();
  if (!you || bj.team || bj.phase !== 'you' || you.hand.length !== 2 || you.ace || CKG.yen < CKG.bet) return;
  CKG.yen -= CKG.bet; try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} you.stake = (you.stake || CKG.bet) + CKG.bet; you.doubled = 1; you.done = 1;
  CLUB_AUDIO.bet(CKG.bet);
  you.hand.push(card());
  CLUB_AUDIO.card();
  if (handFull(you.hand) > 21) { you.bust = 1; you.tag = 'Bust'; ryo.pose = 'slump'; CLUB_AUDIO.bust(); }
  else { you.tag = 'Double'; CLUB_AUDIO.whoosh(); }
  bj.phase = 'npc'; renderGame(); soloNext();
}
function splitYou() {
  var bj = CKG.bj, you = youSeat(), tok = CKG.token || 0;
  if (!you || bj.team || bj.phase !== 'you' || bj.split || !bjPair(you.hand) || CKG.yen < CKG.bet) return;
  CKG.yen -= CKG.bet; try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} CLUB_AUDIO.bet(CKG.bet);
  var a = you.hand[0], b = you.hand[1], aces = a.r === 'A', c1 = card(), c2 = card();
  you.hand = [a, c1]; you.stake = CKG.bet; you.ace = aces ? 1 : 0; you.done = aces ? 1 : 0; you.tag = aces ? 'Ace' : '';
  var idx = bj.seats.indexOf(you);
  bj.seats.splice(idx + 1, 0, { name: 'You', npc: 0, hand: [b, c2], actor: ryo, stake: CKG.bet, ace: aces ? 1 : 0, done: aces ? 1 : 0, tag: aces ? 'Ace' : '' });
  bj.split = 1; bj.active = idx;
  CLUB_AUDIO.card();
  if (aces) { bj.msg = 'Split aces. One card each.'; bj.phase = 'dealer'; renderGame(); dealerPlay(tok); return; }
  bj.msg = 'First hand.'; bj.phase = 'you'; renderGame();
}
function soloNext() {
  var bj = CKG.bj, i, s;
  if (!bj || bj.team) return;
  for (i = 0; i < bj.seats.length; i++) {
    s = bj.seats[i];
    if (s.npc || s.done || s.ace || s.bust) continue;
    if (handFull(s.hand) >= 21) { s.done = 1; if (!s.tag) s.tag = 'Stay'; continue; }
    bj.active = i; bj.phase = 'you'; bj.msg = bj.split ? 'Next hand.' : 'Hit, stand, double, or split.'; renderGame(); return;
  }
  bj.phase = 'dealer'; dealerPlay(CKG.token || 0);
}
async function finishAfterYou() {
  var tok = CKG.token || 0, bj = CKG.bj, i, seen = false;
  for (i = 0; i < bj.seats.length; i++) {
    if (!bj.seats[i].npc) { seen = true; continue; }
    if (!seen) continue;
    if (!bj.seats[i].tag) await npcAct(bj.seats[i], tok);
  }
  if ((CKG.token || 0) === tok) await dealerPlay(tok);
}
async function dealerPlay(tok) {
  var bj = CKG.bj, i;
  if ((CKG.token || 0) !== tok) return;
  bj.phase = 'dealer';
  for (i = 0; i < bj.dealer.hand.length; i++) if (bj.dealer.hand[i].down) { bj.dealer.hand[i].down = false; bj.dealer.hand[i].flip = 1; }
  CLUB_AUDIO.flip(); renderGame(); await wait(350);
  if (!bj.team || true) {
    while (handFull(bj.dealer.hand) < 17) {
      if ((CKG.token || 0) !== tok) return;
      bj.dealer.hand.push(card()); CLUB_AUDIO.card(); renderGame(); await wait(280);
    }
  }
  resolveBj(tok);
}
function resolveBj(tok) {
  var bj = CKG.bj, you = youSeat(), dv = handFull(bj.dealer.hand), mult = 0, kind = 'lose', i, best, tied, v;
  if (bj.dealer.hand.length === 2 && dv === 21) { /* natural dealer */ }
  if (!bj.team) {
    var seats = bj.seats.filter(function (s) { return !s.npc; }), staked = 0, back = 0, won = 0, lost = 0, pushed = 0;
    seats.forEach(function (s) {
      var stake = s.stake || CKG.bet, yv = handFull(s.hand);
      staked += stake;
      if (s.bust || yv > 21) { lost++; s.tag = 'Bust'; return; }
      if (s.natural && !(bj.dealer.hand.length === 2 && dv === 21)) { back += Math.round(stake * 2.5); won++; s.win = 1; s.tag = 'Blackjack'; return; }
      if (dv > 21 || yv > dv) { back += stake * 2; won++; s.win = 1; s.tag = s.doubled ? 'Double' : 'Win'; return; }
      if (yv === dv) { back += stake; pushed++; s.tag = 'Push'; return; }
      lost++; s.tag = 'Lose';
    });
    if (back) CKG.yen += back;
    if (won && !lost) { kind = 'win'; CLUB_AUDIO[seats.some(function (s) { return s.natural && s.win; }) ? 'natural' : 'bjWin'](); }
    else if (lost && !won && !pushed) { kind = 'lose'; CLUB_AUDIO.lose(); }
    else if (back > staked) { kind = 'win'; CLUB_AUDIO.bjWin(); }
    else if (back < staked) { kind = 'lose'; CLUB_AUDIO.lose(); }
    else kind = 'push';
    bj.msg = (bj.split ? 'Split. ' : '') + (kind === 'win' ? 'Back ¥' + back + ' on ¥' + staked + ' staked.' : kind === 'push' ? 'Push. ¥' + back + ' returns.' : 'The house keeps ¥' + staked + '.');
  } else {
    var hands = bj.seats.map(function (s) { return { s: s, v: s.bust ? 0 : handFull(s.hand) }; });
    hands.push({ s: bj.dealer, v: dv > 21 ? 0 : dv });
    best = 0; hands.forEach(function (h) { if (h.v > best) best = h.v; });
    tied = hands.filter(function (h) { return h.v === best && best > 0; });
    if (!you.bust && handFull(you.hand) === best && best > 0) {
      mult = tied.length; kind = 'win';
      CKG.yen += Math.round(bj.pot / tied.length);
      you.win = 1;
      bj.msg = tied.length > 1 ? 'Split pot.' : 'You take the pot.';
      CLUB_AUDIO.bjWin();
      bj.seats.forEach(function (s) { if (s.npc && s.actor) { s.actor.pose = 'nod'; s.actor.hold = 70; } });
    } else {
      kind = 'lose'; bj.msg = best === 0 ? 'The table busts.' : 'Someone else takes the pot.';
      CLUB_AUDIO.lose();
    }
    bj.seats.forEach(function (s) {
      if (!s.npc) return;
      if (s.bust && s.actor) { s.actor.pose = 'slump'; s.actor.hold = 80; CLUB_AUDIO.groan(); }
      else if (!s.bust && handFull(s.hand) === best && s.actor) { s.actor.pose = 'pump'; s.actor.hold = 80; s.win = 1; CLUB_AUDIO.cheer(); }
    });
  }
  if (kind === 'win') { ryo.pose = 'pump'; lookNear(ryo.x, ryo.y); }
  if (kind === 'win' || kind === 'lose') notePlay(kind);
  bj.phase = 'done';
  renderGame(); paintHud();
  setTimeout(function () { ryo.pose = ''; if ((CKG.token || 0) === tok) maybeCatch(); }, 500);
}

var WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
var REDS = { 1:1,3:1,5:1,7:1,9:1,12:1,14:1,16:1,18:1,19:1,21:1,23:1,25:1,27:1,30:1,32:1,34:1,36:1 };
function pocketColor(n) { return n === 0 ? '#1f8f86' : REDS[n] ? '#e7b4c6' : '#1a3054'; }
function wheelBackground() {
  var parts = [], i, a0, a1;
  for (i = 0; i < 37; i++) {
    a0 = (i / 37 * 360).toFixed(2); a1 = ((i + 1) / 37 * 360).toFixed(2);
    parts.push(pocketColor(WHEEL[i]) + ' ' + a0 + 'deg ' + a1 + 'deg');
  }
  return 'conic-gradient(from ' + (-180 / 37).toFixed(2) + 'deg,' + parts.join(',') + ')';
}
function openRoulette() {
  CKG.game = 'roulette'; CKG.rolling = false;
  if (!CKG.roKind) CKG.roKind = 'red';
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  CKG.ro = { n: null, msg: 'Mika is on red. Taro is on 17. Place your bet.' };
  renderGame();
}
function renderRoulette(sh) {
  var ro = CKG.ro || { msg: '' };
  sh.innerHTML = '';
  var box = document.createElement('div'); box.id = 'wheelbox';
  var wheel = document.createElement('div'); wheel.id = 'wheel';
  var i, lab, ang, rot = CKG.spinFrom != null ? CKG.spinFrom : (CKG.wheelRot || 0);
  wheel.style.background = wheelBackground();
  for (i = 0; i < 37; i++) {
    lab = document.createElement('div'); lab.className = 'wnum' + (ro.n === WHEEL[i] ? ' hit' : '');
    ang = (i + 0.5) / 37 * 360;
    lab.style.transform = 'translate(-50%,-50%) rotate(' + ang + 'deg) translateY(-78px) rotate(' + (-(ang + rot)) + 'deg)';
    lab.textContent = WHEEL[i];
    wheel.appendChild(lab);
  }
  wheel.style.transition = CKG.spinFrom != null ? 'none' : 'transform 3.2s cubic-bezier(.12,.6,.08,1)';
  wheel.style.transform = 'rotate(' + rot + 'deg)';
  var hub = document.createElement('div'); hub.id = 'hub'; hub.textContent = ro.n == null ? '' : String(ro.n);
  wheel.appendChild(hub);
  var ball = document.createElement('div'); ball.id = 'ball';
  ball.style.transition = CKG.ballFrom != null ? 'none' : 'transform 3s cubic-bezier(.1,.55,.12,1)';
  ball.style.transform = 'rotate(' + (CKG.ballFrom != null ? CKG.ballFrom : (CKG.ballRot || 0)) + 'deg)';
  ball.innerHTML = '<i></i>';
  box.appendChild(wheel); box.appendChild(ball); sh.appendChild(box);
  chipRow(sh, CKG.rolling);
  var board = document.createElement('div'); board.className = 'board';
  [['red', 'RED', '#e7b4c6'], ['black', 'BLACK', '#1a3054'], ['odd', 'ODD', '#9ec8ea'], ['even', 'EVEN', '#c8b27a']].forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'k' + k[0]; b.textContent = k[1];
    b.style.background = k[2]; if (k[0] === 'black') b.style.color = '#f4e7d4';
    if (CKG.roKind === k[0]) b.className = 'on';
    b.disabled = !!CKG.rolling;
    b.onclick = function (e) { e.stopPropagation(); CKG.roKind = k[0]; renderGame(); };
    if (k[0] === 'red') b.innerHTML += '<i class="betmark" style="background:#e7b4c6">Mika</i>';
    board.appendChild(b);
  });
  sh.appendChild(board);
  var nums = document.createElement('div'); nums.className = 'nums';
  var z = document.createElement('button'); z.type = 'button'; z.textContent = '0'; z.className = 'zero' + (CKG.roKind === 'num' && CKG.num === 0 ? ' on' : '');
  z.disabled = !!CKG.rolling;
  z.onclick = function (e) { e.stopPropagation(); CKG.roKind = 'num'; CKG.num = 0; renderGame(); };
  nums.appendChild(z);
  for (i = 1; i <= 36; i++) {
    (function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = String(n);
      b.className = (REDS[n] ? 'red' : 'black') + (CKG.roKind === 'num' && CKG.num === n ? ' on' : '') + (ro.n === n ? ' on' : '');
      b.disabled = !!CKG.rolling;
      b.onclick = function (e) { e.stopPropagation(); CKG.roKind = 'num'; CKG.num = n; renderGame(); };
      if (n === 17) b.innerHTML += '<i class="betmark" style="background:#9ec8ea">Taro</i>';
      nums.appendChild(b);
    })(i);
  }
  sh.appendChild(nums);
  var row = document.createElement('div'); row.className = 'playrow';
  var spin = document.createElement('button'); spin.type = 'button'; spin.className = 'spin'; spin.id = 'spin'; spin.textContent = 'SPIN';
  spin.disabled = !!CKG.rolling || CKG.yen < CKG.bet;
  spin.onclick = function (e) { e.stopPropagation(); spinRoulette(); };
  var leave = document.createElement('button'); leave.type = 'button'; leave.className = 'leave'; leave.id = 'leave'; leave.textContent = 'Leave';
  leave.disabled = !!CKG.rolling;
  leave.onclick = function (e) { e.stopPropagation(); standUp(); };
  row.appendChild(spin); row.appendChild(leave); sh.appendChild(row);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine'; sub.textContent = ro.msg || '';
  sh.appendChild(sub);
}
async function spinRoulette() {
  if (CKG.rolling || CKG.yen < CKG.bet) return;
  var tok = CKG.token || 0, kind = CKG.roKind, num = CKG.num || 0;
  CKG.yen -= CKG.bet; CKG.rolling = true;
  CLUB_AUDIO.bet(CKG.bet); CLUB_AUDIO.drop(false);
  CLUB_AUDIO.drop(true); CLUB_AUDIO.drop(true);
  var n = (Math.random() * 37) | 0, idx = 0, i;
  for (i = 0; i < 37; i++) if (WHEEL[i] === n) idx = i;
  var slice = 360 / 37, land = -((idx + 0.5) * slice);
  var base = CKG.wheelRot || 0, mod = ((base % 360) + 360) % 360;
  var delta = ((land - mod) % 360 + 360) % 360;
  CKG.spinFrom = base; CKG.wheelRot = base + 360 * 5 + delta;
  var bend = CKG.ballRot || 0;
  CKG.ballFrom = bend; CKG.ballRot = bend - 360 * 7;
  CKG.ro = { n: null, msg: 'No more bets. Mika red · Taro 17 · You ' + (kind === 'num' ? num : kind) + '.' };
  bark(CKG._croupier, 'No more bets.');
  CLUB_AUDIO.nobets(); CLUB_AUDIO.wheelOn(); CLUB_AUDIO.rattle();
  renderGame();
  await wait(40);
  var wheel = ck$('wheel'), ball = ck$('ball');
  CKG.spinFrom = null; CKG.ballFrom = null;
  if (wheel) { wheel.style.transition = 'transform 3.2s cubic-bezier(.12,.6,.08,1)'; wheel.style.transform = 'rotate(' + CKG.wheelRot + 'deg)'; }
  if (ball) { ball.style.transition = 'transform 3s cubic-bezier(.1,.55,.12,1)'; ball.style.transform = 'rotate(' + CKG.ballRot + 'deg)'; }
  await wait(2000);
  if (CKG._watch) { CKG._watch.pose = 'lean'; CKG._watch.hold = 70; }
  await wait(1100);
  if ((CKG.token || 0) !== tok) return;
  CLUB_AUDIO.wheelOff(); CLUB_AUDIO.pocket();
  if (ball) ball.classList.add('drop');
  var win = false, mult = 0;
  if (kind === 'num') { win = n === num; mult = win ? 36 : 0; }
  else if (kind === 'red') { win = !!REDS[n]; mult = win ? 2 : 0; }
  else if (kind === 'black') { win = n !== 0 && !REDS[n]; mult = win ? 2 : 0; }
  else if (kind === 'odd') { win = n !== 0 && n % 2 === 1; mult = win ? 2 : 0; }
  else if (kind === 'even') { win = n !== 0 && n % 2 === 0; mult = win ? 2 : 0; }
  if (mult) { CKG.yen += Math.round(CKG.bet * mult); bumpYen(); CLUB_AUDIO.bjWin(); }
  else { CLUB_AUDIO.sweep(); CLUB_AUDIO.lose(); }
  var mika = !!REDS[n], taro = n === 17;
  if (mika || taro || win) CLUB_AUDIO.cheer(); else CLUB_AUDIO.groan();
  if (mika && CKG._betA) { CKG._betA.pose = 'pump'; CKG._betA.hold = 70; }
  if (!mika && CKG._betA) { CKG._betA.pose = 'slump'; CKG._betA.hold = 70; }
  notePlay(win ? 'win' : 'lose');
  CKG.ro = { n: n, msg: n + (n === 0 ? ' teal' : REDS[n] ? ' pink' : ' navy') + '. ' + (win ? 'Your chip pays.' : 'The rake takes the losers.') + ' Mika ' + (mika ? 'cheers' : 'groans') + '. Taro ' + (taro ? 'hits 17' : 'misses') + '.' };
  CKG.rolling = false;
  renderGame();
  setTimeout(function () { if ((CKG.token || 0) === tok) maybeCatch(); }, 400);
}

function renderGame() {
  var sh = ck$('sheet'); sh.className = 'on';
  if (CKG.game === 'slots') renderSlots(sh);
  else if (CKG.game === 'bj') renderBj(sh);
  else if (CKG.game === 'roulette') renderRoulette(sh);
}


/* ===== v6.5.41 GG-22: Kitsune Slots, rebuilt (inserted inside the club mini-game closure, so it reuses CKG, CLUB_AUDIO and the chips).
 * Look: a gold-saucer style cabinet panel (gold bevel, starburst, chasing bulbs), docked to the bottom so the floor and the suit stay in view.
 * Rules (shown on the machine): only the MIDDLE line pays. Three of a kind pays its row; any fox on the line pays.
 * Each reel is a 25-stop strip: fox 2, bell 3, blossom 5, dango 6, onigiri 9. Every stop is equally likely (no near-miss weighting).
 * Pays (x bet): 3 fox 100, 3 bell 25, 3 blossom 12, 3 dango 6, 3 onigiri 4, two foxes 6, one fox 2.
 * Exact odds: win on 29.2% of spins (about 1 in 3.4), return 97.2% of everything bet. Old machine: see casino/ODDS.md.
 * STOP buttons land a reel early; the stop itself was drawn at the pull, so tapping never changes the odds. Reels auto-stop in about a second. */
var CK2S_SYM = ['fox', 'bell', 'blossom', 'dango', 'onigiri'];
var CK2S_PAY3 = { fox: 100, bell: 25, blossom: 12, dango: 6, onigiri: 4 };
var CK2S_STRIPS = [
  'onigiri dango bell onigiri blossom onigiri dango fox onigiri blossom dango onigiri bell blossom onigiri dango onigiri blossom fox dango onigiri bell blossom dango onigiri',
  'dango onigiri blossom onigiri bell dango onigiri fox blossom onigiri dango onigiri blossom bell onigiri dango blossom onigiri fox dango onigiri blossom bell onigiri dango',
  'blossom onigiri dango onigiri bell onigiri fox dango blossom onigiri dango bell onigiri blossom onigiri dango fox blossom onigiri dango onigiri bell blossom dango onigiri'
].map(function (s) { return s.split(' '); });
function ck2sDraw(rand) { rand = rand || Math.random; return CK2S_STRIPS.map(function (st) { return Math.floor(rand() * st.length) % st.length; }); }
function ck2sAt(r, i) { var st = CK2S_STRIPS[r], n = st.length; return st[((i % n) + n) % n]; }
function ck2sPay(c) {
  if (c[0] === c[1] && c[1] === c[2]) return { mult: CK2S_PAY3[c[0]], kind: 'win', three: 1, jack: c[0] === 'fox' ? 1 : 0, big: c[0] === 'fox' ? 2 : CK2S_PAY3[c[0]] >= 12 ? 1 : 0 };
  var f = c.filter(function (s) { return s === 'fox'; }).length;
  if (f === 2) return { mult: 6, kind: 'win', big: 0 };
  if (f === 1) return { mult: 2, kind: 'win', big: 0 };
  return { mult: 0, kind: 'lose', big: 0 };
}
root.CK_SLOTS = { strips: CK2S_STRIPS, pay3: CK2S_PAY3, draw: ck2sDraw, at: ck2sAt, pay: ck2sPay,
  state: function () { return CKG; },
  spinOnce: function (bet, rand) { var st = ck2sDraw(rand), c = [0, 1, 2].map(function (r) { return ck2sAt(r, st[r]); }), p = ck2sPay(c); return { c: c, mult: p.mult, win: bet * p.mult }; } };
function ck2sIco(id) {
  var s = {
    bell: '<svg viewBox="0 0 64 64"><path d="M32 8 q4 0 4 4 q14 4 14 22 v8 l6 8 H8 l6-8 v-8 q0-18 14-22 q0-4 4-4z" fill="#e6c56a" stroke="#6d6458" stroke-width="3"/><circle cx="32" cy="54" r="5" fill="#e7b4c6" stroke="#6d6458" stroke-width="2"/><path d="M22 26 q2-8 10-10" stroke="#fff6ea" stroke-width="3" fill="none"/></svg>',
    blossom: '<svg viewBox="0 0 64 64"><g fill="#e7b4c6" stroke="#6d6458" stroke-width="2.5"><ellipse cx="32" cy="16" rx="9" ry="12"/><ellipse cx="32" cy="16" rx="9" ry="12" transform="rotate(72 32 34)"/><ellipse cx="32" cy="16" rx="9" ry="12" transform="rotate(144 32 34)"/><ellipse cx="32" cy="16" rx="9" ry="12" transform="rotate(216 32 34)"/><ellipse cx="32" cy="16" rx="9" ry="12" transform="rotate(288 32 34)"/></g><circle cx="32" cy="34" r="6" fill="#e6c56a"/></svg>'
  };
  if (s[id]) return '<div class="ico">' + s[id] + '</div>';
  return ico(id);
}
function openSlots() {
  CKG.game = 'slots'; CKG.rolling = false; CKG.slot = null;
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  renderGame();
}
function renderGame() {
  var sh = ck$('sheet'); if (!sh) return;
  sh.className = 'on ck-' + CKG.game + (CKG.game === 'slots' ? ' ckslots' : '');
  if (CKG.game === 'slots') renderSlots(sh);
  else if (CKG.game === 'bj') renderBj(sh);
  else if (CKG.game === 'roulette') renderRoulette(sh);
  if (CKG.game !== 'slots' && root.ck2StripHTML && !ck$('ck2strip')) sh.insertAdjacentHTML('afterbegin', root.ck2StripHTML());
  if (root.ck2Paint) root.ck2Paint();
}
function ck2sCells(r, i) { return [-1, 0, 1].map(function (o) { return '<div class="k2c' + (o === 0 ? ' mid' : '') + '">' + ck2sIco(ck2sAt(r, i + o)) + '</div>'; }).join(''); }
function renderSlots(sh) {
  var sl = CKG.slot, i;
  sh.innerHTML = '';
  var top = document.createElement('div'); top.className = 'ck2top';
  top.innerHTML = (root.ck2StripHTML ? root.ck2StripHTML() : '') + '<span class="yen">' + yenText(CKG.yen) + '</span>';
  var lv = document.createElement('button'); lv.type = 'button'; lv.className = 'leave'; lv.id = 'leave'; lv.textContent = 'Leave'; lv.disabled = !!CKG.rolling;
  lv.onclick = function (e) { e.stopPropagation(); standUp(); }; top.appendChild(lv); sh.appendChild(top);
  var cab = document.createElement('div');
  cab.className = 'gs' + (CKG.rolling ? ' spinning' : '') + (sl && sl.flash ? ' win' : '') + (sl && sl.jack ? ' jack' : '');
  var reels = '';
  for (i = 0; i < 3; i++) {
    var stopped = !sl || sl.stopped[i], at = sl ? sl.stops[i] : [4, 4, 4][i];
    reels += '<div class="k2r' + (stopped ? ' stop' : ' go') + (sl && sl.land === i ? ' land' : '') + '" data-r="' + i + '"><div class="k2w">' +
      (stopped ? ck2sCells(i, at) : '<div class="k2s">' + [0, 1, 2, 3, 4, 5, 0, 1, 2].map(function (k) { return '<div class="k2c">' + ck2sIco(CK2S_SYM[(k + i * 2) % 5]) + '</div>'; }).join('') + '</div>') + '</div></div>';
  }
  cab.innerHTML = '<div class="marq"><i class="bulbs"></i><b>LUCKY FOX</b><i class="bulbs b2"></i></div>' +
    '<div class="frame"><div class="burst"></div><div class="reels">' + reels + '</div><div class="k2l"><i></i><i></i></div><div id="winpop"></div></div>';
  sh.appendChild(cab);
  var stops = document.createElement('div'); stops.className = 'stops';
  for (i = 0; i < 3; i++) (function (r) { var b = document.createElement('button'); b.type = 'button'; b.className = 'k2stop'; b.textContent = 'STOP';
    b.disabled = !CKG.rolling || !sl || !!sl.stopped[r]; b.onclick = function (e) { e.stopPropagation(); ck2sStop(r, true); }; stops.appendChild(b); })(i);
  sh.appendChild(stops);
  var pays = document.createElement('div'); pays.className = 'pays2';
  pays.innerHTML = [['fox', 3, 100], ['bell', 3, 25], ['blossom', 3, 12], ['dango', 3, 6], ['onigiri', 3, 4], ['fox', 2, 6], ['fox', 1, 2]].map(function (p) {
    var ic = ''; for (var k = 0; k < p[1]; k++) ic += ck2sIco(p[0]); return '<div class="p' + (sl && sl.hitKey === p[0] + p[1] ? ' hit' : '') + '"><span>' + ic + '</span><b>\u00d7' + p[2] + '</b></div>'; }).join('');
  sh.appendChild(pays);
  var row = document.createElement('div'); row.className = 'playrow2';
  chipRow(row, CKG.rolling);
  var spin = document.createElement('button'); spin.type = 'button'; spin.className = 'spin2'; spin.id = 'spin';
  spin.innerHTML = 'SPIN<small>' + yenText(CKG.bet) + '</small>'; spin.disabled = !!CKG.rolling || CKG.yen < CKG.bet;
  spin.onclick = function (e) { e.stopPropagation(); spinSlots(); };
  row.appendChild(spin); sh.appendChild(row);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine';
  sub.textContent = sl && sl.msg ? sl.msg : 'Middle line pays. Any fox on it pays.';
  sh.appendChild(sub);
  if (sl && sl.winText) { var w = cab.querySelector('#winpop'); w.textContent = sl.winText; w.className = 'on'; }
  if (root.ck2Paint) root.ck2Paint();
}
function ck2sStop(r, byHand) {
  var sl = CKG.slot; if (!sl || !CKG.rolling || sl.stopped[r]) return;
  if (byHand && Date.now() - sl.t0 < 200) return;
  sl.stopped[r] = 1; sl.land = r; CLUB_AUDIO.thunk(r);
  if (r !== 2 && sl.stopped[0] && sl.stopped[1] && !sl.stopped[2] && sl.tease) CLUB_AUDIO.tease();
  var el = document.querySelector('#sheet .k2r[data-r="' + r + '"]');
  if (el) { el.className = 'k2r stop land'; el.innerHTML = '<div class="k2w">' + ck2sCells(r, sl.stops[r]) + '</div>'; }
  var bs = document.querySelectorAll('#sheet .stops .k2stop'); if (bs[r]) bs[r].disabled = true;
  if (sl.stopped[0] && sl.stopped[1] && sl.stopped[2]) ck2sDone(sl.tok);
}
function spinSlots() {
  if (CKG.rolling || CKG.yen < CKG.bet) return;
  var tok = (CKG.token || 0);
  CKG.yen -= CKG.bet; bumpYen(); try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} /* GGD-388 3e: the bet is saved when the reels start, so a reload cannot undo a loss */
  CLUB_AUDIO.bet(CKG.bet); CLUB_AUDIO.clunk(); CLUB_AUDIO.whir();
  var stops = ck2sDraw(), c = [0, 1, 2].map(function (r) { return ck2sAt(r, stops[r]); });
  var tease = c[0] === 'fox' && c[1] === 'fox';
  CKG.slot = { stops: stops, syms: c, stopped: [0, 0, 0], msg: '', flash: 0, t0: Date.now(), tok: tok, tease: tease, bet: CKG.bet };
  CKG.rolling = true; ev('world:ck:slots:spin:' + c.join('-'));
  renderGame();
  [650, 900, tease ? 1500 : 1150].forEach(function (ms, r) { setTimeout(function () { if ((CKG.token || 0) !== tok || CKG.slot == null || CKG.slot.tok !== tok) return; ck2sStop(r, false); }, ms); });
}
function ck2sDone(tok) {
  var sl = CKG.slot; if (!sl || sl.done || (CKG.token || 0) !== tok) return; sl.done = 1;
  CLUB_AUDIO.whirStop();
  var sc = ck2sPay(sl.syms), won = Math.round(sl.bet * sc.mult);
  if (won) { CKG.yen += won; bumpYen(); }
  try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} /* GGD-388 3e: the payout (or the loss) is saved when the reels land */
  var f = sl.syms.filter(function (s) { return s === 'fox'; }).length;
  sl.hitKey = sc.three ? sl.syms[0] + 3 : f ? 'fox' + f : '';
  sl.msg = sc.jack ? 'Three gold foxes!' : sc.three ? 'Three ' + sl.syms[0] + '. The tray pays.' : f === 2 ? 'Two foxes on the line.' : f === 1 ? 'A fox on the line.' : 'No line. Pull again.';
  sl.winText = won ? '+' + yenText(won) : ''; sl.flash = sc.kind === 'win'; sl.jack = sc.jack; sl.land = -1;
  CKG.rolling = false;
  if (sc.kind === 'lose') CLUB_AUDIO.lose();
  else if (sc.jack) CLUB_AUDIO.jack();
  else { CLUB_AUDIO.win(); if (sc.mult >= 8) CLUB_AUDIO.cheer(); }
  ev('world:ck:slots:pay:' + sc.mult);
  renderGame();
  if (sc.kind === 'win' && typeof ckNote === 'function') ckNote('win', sc.big);
}
/* closing the sheet drops its markup too, so the reels and pay grid don't sit hidden in the DOM after you leave */
closeSheet = (function (o) { return function () { o.apply(this, arguments); setTimeout(function () { var sh = ck$('sheet'); if (sh && !/\bon\b/.test(sh.className)) sh.innerHTML = ''; }, 400); }; })(closeSheet);

/* ---------- v6.5.41 GG-22b: the 21 tables and the wheel in the Lucky Fox panel (docked, gold sign, felt, one gold button) ----------
 * Single 21: dealer stands on 17, blackjack 3:2, double any first two, split once.
 * Group 21: you put in one bet, the pot is 4x it; Mika stands on 17, Taro on 16, the dealer on 17; best hand takes the pot,
 *           player ties split it, and the dealer wins any tie with the best hand (best play returns about 97.7%).
 * Roulette (rail players Saki on red, Jun on 17): single zero; red/black/odd/even pay 1:1, a number pays 35:1 (97.3%). */
function ck2tTop(sh, lock) {
  var top = document.createElement('div'); top.className = 'ck2top';
  top.innerHTML = (root.ck2StripHTML ? root.ck2StripHTML() : '') + '<span class="yen">' + yenText(CKG.yen) + '</span>';
  var lv = document.createElement('button'); lv.type = 'button'; lv.className = 'leave'; lv.id = 'leave'; lv.textContent = 'Leave'; lv.disabled = !!lock;
  lv.onclick = function (e) { e.stopPropagation(); if (root.ck2LeaveAnim && CKG.game !== 'slots') root.ck2LeaveAnim(standUp); else standUp(); }; top.appendChild(lv); sh.appendChild(top);
}
function ck2tCab(sh, name, cls) {
  var cab = document.createElement('div'); cab.className = 'gs ck2t ' + (cls || '');
  cab.innerHTML = '<div class="marq"><i class="bulbs"></i><b>' + name + '</b><i class="bulbs b2"></i></div><div class="frame"><div class="felt2"><i class="rail"></i></div><div id="winpop"></div></div>';
  sh.appendChild(cab); return cab;
}
function ck2tPop(cab, txt) { if (!txt) return; var fr = cab.querySelector('.frame') || cab, d = document.createElement('div'); d.className = 'ck2rib'; d.textContent = txt; fr.appendChild(d); } /* GGD-388 3d: results ride a ribbon on the felt's bottom edge, never over the cards (QUEST_MINIGAME_STANDARD section 7) */
function ck2tBtn(cls, id, html, on, dis) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.id = id; b.innerHTML = html; b.disabled = !!dis; b.onclick = function (e) { e.stopPropagation(); if (!b.disabled) on(); }; return b; }
function ck2tCard(c, i) {
  if (c.down) return '<div class="c2 back' + (c.fly ? ' fly' : '') + '" style="--i:' + i + '"></div>';
  return '<div class="c2' + (c.red ? ' red' : '') + (c.fly ? ' fly' : '') + (c.flip ? ' flip' : '') + '" style="--i:' + i + '"><b>' + c.r + '</b><em>' + c.suit + '</em></div>';
}
function ck2tHand(h) { return '<div class="h2">' + h.map(ck2tCard).join('') + '</div>'; }
function ck2tBadge(v, cls) { return v === '' || v == null ? '' : '<span class="tot ' + (cls || '') + '">' + v + '</span>'; }
function openBj(team) {
  CKG.game = 'bj'; CKG.rolling = false;
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  var seats = team ? [{ name: 'Mika', npc: 1, hand: [], stay: 17, role: 'mika' }, { name: 'You', npc: 0, hand: [] }, { name: 'Taro', npc: 1, hand: [], stay: 16, role: 'taro' }]
    : [{ name: 'You', npc: 0, hand: [] }];
  CKG.bj = { team: !!team, seats: seats, dealer: { hand: [] }, phase: 'bet', pot: 0, msg: '' };
  renderGame();
}
function ck2tAgain() { var bj = CKG.bj; if (!bj || bj.phase !== 'done' || CKG.yen < CKG.bet) return; openBj(bj.team); dealBj(); }
function renderBj(sh) {
  var bj = CKG.bj; if (!bj) return;
  var busy = bj.phase === 'deal' || bj.phase === 'npc' || bj.phase === 'dealer';
  sh.innerHTML = ''; ck2tTop(sh, busy);
  var won = bj.phase === 'done' && bj.kind === 'win';
  var cab = ck2tCab(sh, bj.team ? 'KITSUNE TABLE' : 'FOX 21', (bj.team ? 'bjteam' : 'bjsolo') + (busy ? ' spinning' : '') + (won ? ' win' : ''));
  var felt = cab.querySelector('.felt2');
  var hidden = bj.dealer.hand.some(function (c) { return c.down; });
  var dv = bj.dealer.hand.length ? (hidden ? handVal(bj.dealer.hand) : handFull(bj.dealer.hand)) : '';
  var h = '<i class="shoe2"><i></i></i><div class="dl2"><span class="nm">Dealer</span>' + ck2tBadge(dv, dv > 21 ? 'bust' : '') + ck2tHand(bj.dealer.hand) + '</div>';
  if (bj.team) h += '<div class="pot2">POT <b>' + yenText(bj.pot || CKG.bet * 4) + '</b></div>';
  var pos = bj.team ? ['l', 'c', 'r'] : null;
  h += '<div class="seats2' + (bj.team ? ' arc' : '') + '">';
  bj.seats.forEach(function (s, i) {
    var v = s.hand.length ? handFull(s.hand) : '';
    var cls = 'st2 ' + (bj.team ? pos[i] : (bj.seats.length > 1 ? (i ? 'r2' : 'l2') : 'c')) + (s.npc ? ' npc' : ' you') + (!s.npc && bj.active === i && bj.phase === 'you' ? ' play' : '') + (s.bust ? ' bust' : '') + (s.win ? ' win' : '');
    h += '<div class="' + cls + '"><div class="nm">' + s.name + ck2tBadge(v, v > 21 ? 'bust' : v === 21 ? 'bj' : '') + (s.tag ? '<span class="tg">' + s.tag + '</span>' : '') + '</div>' + ck2tHand(s.hand) + '</div>';
  });
  h += '</div>';
  felt.insertAdjacentHTML('beforeend', h);
  var row = document.createElement('div'); row.className = 'playrow2';
  if (bj.phase === 'you') {
    var you = youSeat(), two = you && you.hand.length === 2 && !you.ace;
    var side = document.createElement('div'); side.className = 'side2';
    side.appendChild(ck2tBtn('pill2 teal', 'stand', 'STAND', standYou));
    if (!bj.team && two) side.appendChild(ck2tBtn('pill2', 'double', 'DOUBLE', doubleYou, CKG.yen < CKG.bet));
    if (!bj.team && two && !bj.split && bjPair(you.hand)) side.appendChild(ck2tBtn('pill2', 'split', 'SPLIT', splitYou, CKG.yen < CKG.bet));
    row.appendChild(side);
    row.appendChild(ck2tBtn('spin2', 'hit', 'HIT<small>' + (you ? 'on ' + handFull(you.hand) : '') + '</small>', hitYou));
  } else if (busy) {
    chipRow(row, true);
    row.appendChild(ck2tBtn('spin2', 'deal', (bj.phase === 'dealer' ? 'DEALER' : '\u2026') + '<small>' + yenText(CKG.bet) + '</small>', function () {}, true));
  } else {
    chipRow(row, false);
    if (bj.phase === 'done') row.appendChild(ck2tBtn('spin2', 'again', 'DEAL AGAIN<small>' + yenText(CKG.bet) + '</small>', ck2tAgain, CKG.yen < CKG.bet));
    else row.appendChild(ck2tBtn('spin2', 'deal', 'DEAL<small>' + yenText(CKG.bet) + (bj.team ? ' \u00b7 pot ' + yenText(CKG.bet * 4) : '') + '</small>', function () { dealBj(); }, CKG.yen < CKG.bet));
  }
  sh.appendChild(row);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine';
  sub.textContent = bj.msg || (bj.team ? 'Best hand takes the pot. Dealer wins ties.' : 'Dealer stands on 17. Blackjack pays 3:2.');
  sh.appendChild(sub);
  if (bj.phase === 'done' && bj.pop) ck2tPop(cab, bj.pop);
  bj.seats.concat([bj.dealer]).forEach(function (s) { s.hand.forEach(function (c) { c.fly = 0; c.flip = 0; }); });
}
async function npcAct(seat, tok) {
  seat.tag = '\u2026'; renderGame(); await wait(520);
  if ((CKG.token || 0) !== tok) return;
  while (handFull(seat.hand) < (seat.stay || 16)) {
    seat.tag = 'Hit'; CLUB_AUDIO.tap(); renderGame(); await wait(180);
    if ((CKG.token || 0) !== tok) return;
    seat.hand.push(card()); CLUB_AUDIO.card(); renderGame(); await wait(240);
  }
  if (handFull(seat.hand) > 21) { seat.tag = 'Bust'; seat.bust = 1; CLUB_AUDIO.bust(); if (root.ck2React) root.ck2React(seat.role, 'slump'); }
  else { seat.tag = 'Stay'; CLUB_AUDIO.whoosh(); }
  renderGame();
}
function resolveBj(tok) {
  var bj = CKG.bj, you = youSeat(), dv = handFull(bj.dealer.hand), kind = 'lose', big = 0;
  var dnat = bj.dealer.hand.length === 2 && dv === 21, R = root.ck2React || function () {};
  bj.pop = '';
  if (!bj.team) {
    var seats = bj.seats.filter(function (s) { return !s.npc; }), staked = 0, back = 0, won = 0, lost = 0, pushed = 0;
    seats.forEach(function (s) {
      var stake = s.stake || CKG.bet, yv = handFull(s.hand); staked += stake;
      if (s.bust || yv > 21) { lost++; s.tag = 'Bust'; return; }
      if (s.natural && !dnat) { back += Math.round(stake * 2.5); won++; s.win = 1; s.tag = 'Blackjack'; big = 1; return; }
      if (dv > 21 || yv > dv) { back += stake * 2; won++; s.win = 1; s.tag = s.doubled ? 'Double' : 'Win'; return; }
      if (yv === dv) { back += stake; pushed++; s.tag = 'Push'; return; }
      lost++; s.tag = 'Lose';
    });
    if (back) CKG.yen += back;
    if (back > staked) { kind = 'win'; CLUB_AUDIO[seats.some(function (s) { return s.natural && s.win; }) ? 'natural' : 'bjWin'](); }
    else if (back < staked) { kind = 'lose'; CLUB_AUDIO.lose(); }
    else kind = 'push';
    bj.pop = kind === 'win' ? '+' + yenText(back) : kind === 'push' ? 'PUSH' : '';
    bj.msg = kind === 'win' ? (big ? 'Blackjack. ' : '') + yenText(back) + ' back on ' + yenText(staked) + '.' : kind === 'push' ? 'Push. Your ' + yenText(back) + ' comes back.' : (dv > 21 ? 'Dealer busts, but so did you.' : 'Dealer ' + dv + '. The house keeps ' + yenText(staked) + '.');
    R('solo', kind === 'win' ? 'cheer' : kind === 'lose' ? 'slump' : 'nod'); R('dealS', 'nod');
  } else {
    var hands = bj.seats.map(function (s) { return { s: s, v: s.bust ? 0 : (handFull(s.hand) > 21 ? 0 : handFull(s.hand)) }; });
    var dval = dv > 21 ? 0 : dv, best = dval;
    hands.forEach(function (x) { if (x.v > best) best = x.v; });
    var dealerTakes = best > 0 && dval === best, tied = hands.filter(function (x) { return best > 0 && x.v === best; });
    var yv = you && !you.bust ? handFull(you.hand) : 0;
    if (!dealerTakes && best > 0 && yv === best) {
      var share = Math.round(bj.pot / tied.length); CKG.yen += share; kind = 'win'; you.win = 1; CLUB_AUDIO.bjWin();
      bj.pop = '+' + yenText(share); bj.msg = tied.length > 1 ? 'Split pot. ' + yenText(share) + ' each.' : 'You take the pot, ' + yenText(share) + '.';
    } else {
      kind = 'lose'; CLUB_AUDIO.lose();
      bj.msg = best === 0 ? 'Everyone busts. The house keeps the pot.' : dealerTakes ? 'Dealer ' + dval + ' takes it' + (tied.length ? ' on the tie.' : '.') : tied.map(function (x) { return x.s.name; }).join(' and ') + ' take' + (tied.length > 1 ? '' : 's') + ' the pot with ' + best + '.';
    }
    bj.seats.forEach(function (s) { if (!s.npc) return; var v = s.bust ? 0 : handFull(s.hand);
      if (!dealerTakes && v === best && best > 0) { s.win = 1; R(s.role, 'cheer'); CLUB_AUDIO.cheer(); } else if (s.bust) R(s.role, 'slump'); else R(s.role, kind === 'win' ? 'nod' : 'slump'); });
    R('dealT', 'nod');
  }
  if (root.ck2React) root.ck2React('me', kind === 'win' ? 'cheer' : kind === 'lose' ? 'slump' : 'nod');
  bj.kind = kind; bj.phase = 'done';
  renderGame(); paintHud(); try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} /* GGD-388 3d: the result is saved when it lands, so a reload cannot undo a loss */
  if (kind === 'win' && typeof ckNote === 'function') ckNote('win', big); else if (kind === 'lose') notePlay('lose');
}
/* ---- roulette ---- */
function openRoulette() {
  CKG.game = 'roulette'; CKG.rolling = false;
  if (!CKG.roKind) CKG.roKind = 'red';
  if (CKG.bet > CKG.yen) CKG.bet = 5;
  CKG.ro = { n: null, msg: '', hist: (CKG.ro && CKG.ro.hist) || [] };
  renderGame();
}
function ck2tPick() { var k = CKG.roKind; return k === 'num' ? String(CKG.num) : k.toUpperCase(); }
function renderRoulette(sh) {
  var ro = CKG.ro || { msg: '', hist: [] }, i;
  sh.innerHTML = ''; ck2tTop(sh, CKG.rolling);
  var won = ro.n != null && ro.win;
  var cab = ck2tCab(sh, 'MOON WHEEL', 'rou2' + (CKG.rolling ? ' spinning' : '') + (won ? ' win' : ''));
  var felt = cab.querySelector('.felt2');
  var rot = CKG.spinFrom != null ? CKG.spinFrom : (CKG.wheelRot || 0), lab = '';
  for (i = 0; i < 37; i++) { var ang = (i + 0.5) / 37 * 360; lab += '<i class="wn' + (ro.n === WHEEL[i] && !CKG.rolling ? ' hit' : '') + '" style="transform:rotate(' + ang.toFixed(2) + 'deg)"><b>' + WHEEL[i] + '</b></i>'; }
  var hist = (ro.hist || []).slice(-5).map(function (n) { return '<i class="hn ' + (n === 0 ? 'z' : REDS[n] ? 'p' : 'n') + '">' + n + '</i>'; }).join('');
  felt.insertAdjacentHTML('beforeend', '<div class="wb2"><div id="wheel" class="w2" style="background:' + wheelBackground() + ';transform:rotate(' + rot + 'deg);transition:' + (CKG.spinFrom != null ? 'none' : 'transform 3.2s cubic-bezier(.12,.6,.08,1)') + '">' + lab + '</div><div id="hub" class="hub2">' + (ro.n == null || CKG.rolling ? '' : ro.n) + '</div>' +
    '<div id="ball" class="b2" style="transform:rotate(' + (CKG.ballFrom != null ? CKG.ballFrom : (CKG.ballRot || 0)) + 'deg);transition:' + (CKG.ballFrom != null ? 'none' : 'transform 3s cubic-bezier(.1,.55,.12,1)') + '"><i></i></div><i class="ptr"></i></div>' +
    '<div class="info2"><div class="lbl">YOUR BET</div><div class="mine">' + ck2tPick() + ' <small>' + yenText(CKG.bet) + '</small></div><div class="lbl">PAYS</div><div class="pays">' + (CKG.roKind === 'num' ? '35 : 1' : '1 : 1') + '</div><div class="lbl">LAST</div><div class="hist">' + (hist || '<i class="hn e">\u2013</i>') + '</div></div>');
  var outs = document.createElement('div'); outs.className = 'outs2';
  [['red', 'RED'], ['black', 'BLACK'], ['odd', 'ODD'], ['even', 'EVEN']].forEach(function (k) {
    var b = ck2tBtn('o2 ' + k[0] + (CKG.roKind === k[0] ? ' on' : ''), 'k' + k[0], k[1] + (k[0] === 'red' ? '<i class="npc2 m">Saki</i>' : ''), function () { CKG.roKind = k[0]; CLUB_AUDIO.tap(); renderGame(); }, CKG.rolling);
    outs.appendChild(b); });
  sh.appendChild(outs);
  var bd = document.createElement('div'); bd.className = 'board2';
  var z = ck2tBtn('n2 z' + (CKG.roKind === 'num' && CKG.num === 0 ? ' on' : '') + (ro.n === 0 && !CKG.rolling ? ' hit' : ''), 'n0', '0', function () { CKG.roKind = 'num'; CKG.num = 0; CLUB_AUDIO.tap(); renderGame(); }, CKG.rolling);
  bd.appendChild(z);
  for (var r = 3; r >= 1; r--) for (var c = 0; c < 12; c++) (function (n) {
    var b = ck2tBtn('n2 ' + (REDS[n] ? 'p' : 'n') + (CKG.roKind === 'num' && CKG.num === n ? ' on' : '') + (ro.n === n && !CKG.rolling ? ' hit' : ''), 'n' + n, String(n) + (n === 17 ? '<i class="npc2 t">Jun</i>' : ''), function () { CKG.roKind = 'num'; CKG.num = n; CLUB_AUDIO.tap(); renderGame(); }, CKG.rolling);
    bd.appendChild(b); })(c * 3 + r);
  sh.appendChild(bd);
  var row = document.createElement('div'); row.className = 'playrow2';
  chipRow(row, CKG.rolling);
  row.appendChild(ck2tBtn('spin2', 'spin', 'SPIN<small>' + ck2tPick() + ' \u00b7 ' + yenText(CKG.bet) + '</small>', spinRoulette, CKG.rolling || CKG.yen < CKG.bet));
  sh.appendChild(row);
  var sub = document.createElement('div'); sub.className = 'sub'; sub.id = 'statusLine';
  sub.textContent = ro.msg || 'Red, black, odd, even pay 1:1. A number pays 35:1. Zero is the house\u2019s.';
  sh.appendChild(sub);
  if (won) ck2tPop(cab, '+' + yenText(ro.paid));
}
async function spinRoulette() {
  if (CKG.rolling || CKG.yen < CKG.bet) return;
  var tok = CKG.token || 0, kind = CKG.roKind, num = CKG.num || 0, R = root.ck2React || function () {};
  CKG.yen -= CKG.bet; try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} CKG.rolling = true;
  CLUB_AUDIO.bet(CKG.bet); CLUB_AUDIO.drop(false); CLUB_AUDIO.drop(true); CLUB_AUDIO.drop(true);
  var n = (Math.random() * 37) | 0, idx = 0, i;
  for (i = 0; i < 37; i++) if (WHEEL[i] === n) idx = i;
  var slice = 360 / 37, land = -((idx + 0.5) * slice);
  var base = CKG.wheelRot || 0, mod = ((base % 360) + 360) % 360, delta = ((land - mod) % 360 + 360) % 360;
  CKG.spinFrom = base; CKG.wheelRot = base + 360 * 5 + delta;
  var bend = CKG.ballRot || 0; CKG.ballFrom = bend; CKG.ballRot = bend - 360 * 7;
  var hist = (CKG.ro && CKG.ro.hist) || [];
  CKG.ro = { n: null, msg: 'Ball\u2019s rolling. Saki on red, Jun on 17, you on ' + ck2tPick().toLowerCase() + '.', hist: hist };
  if (root.ck2Say) root.ck2Say('Croupier', 'No more bets.', 'npc_courier_idle');
  CLUB_AUDIO.nobets(); CLUB_AUDIO.wheelOn(); CLUB_AUDIO.rattle();
  renderGame();
  await wait(40);
  var wheel = ck$('wheel'), ball = ck$('ball');
  CKG.spinFrom = null; CKG.ballFrom = null;
  if (wheel) { wheel.style.transition = 'transform 3.2s cubic-bezier(.12,.6,.08,1)'; wheel.style.transform = 'rotate(' + CKG.wheelRot + 'deg)'; }
  if (ball) { ball.style.transition = 'transform 3s cubic-bezier(.1,.55,.12,1)'; ball.style.transform = 'rotate(' + CKG.ballRot + 'deg)'; }
  await wait(3100);
  if ((CKG.token || 0) !== tok) return;
  CLUB_AUDIO.wheelOff(); CLUB_AUDIO.pocket();
  var win = false, mult = 0;
  if (kind === 'num') { win = n === num; mult = win ? 36 : 0; }
  else if (kind === 'red') { win = !!REDS[n]; mult = win ? 2 : 0; }
  else if (kind === 'black') { win = n !== 0 && !REDS[n]; mult = win ? 2 : 0; }
  else if (kind === 'odd') { win = n !== 0 && n % 2 === 1; mult = win ? 2 : 0; }
  else if (kind === 'even') { win = n !== 0 && n % 2 === 0; mult = win ? 2 : 0; }
  var paid = Math.round(CKG.bet * mult);
  if (mult) { CKG.yen += paid; bumpYen(); CLUB_AUDIO.bjWin(); } else { CLUB_AUDIO.sweep(); CLUB_AUDIO.lose(); } try { (root.fffMoneySave || save)('ck'); } catch (eSv) {} 
  var mika = !!REDS[n], taro = n === 17;
  if (mika || taro || win) CLUB_AUDIO.cheer(); else CLUB_AUDIO.groan();
  R('rouM', mika ? 'cheer' : 'slump'); R('rouT', taro ? 'cheer' : 'slump'); R('crou', 'nod'); R('me', win ? 'cheer' : 'slump');
  hist.push(n); if (hist.length > 8) hist.shift();
  CKG.ro = { n: n, win: win, paid: paid, hist: hist, msg: n + (n === 0 ? ' teal' : REDS[n] ? ' pink' : ' navy') + '. ' + (win ? 'You\u2019re paid ' + yenText(paid) + '.' : 'Your chip goes.') + (mika ? ' Saki cheers.' : '') + (taro ? ' Jun hits 17!' : '') };
  CKG.rolling = false;
  renderGame();
  if (win && typeof ckNote === 'function') ckNote('win', kind === 'num' ? 2 : 0); else notePlay('lose');
}
/* opened straight after the sit-down cinematic (tables_world.js), no extra wait */
root.ck2tOpenNow = function (game, team) { ensureSheet(); CLUB_AUDIO.voice(); if (game === 'bj') openBj(!!team); else openRoulette(); };
function renderGame() {
  var sh = ck$('sheet'); if (!sh) return;
  sh.className = 'on ck-' + CKG.game + ' ckslots' + (CKG.game === 'slots' ? '' : ' ck2tab');
  if (CKG.game === 'slots') renderSlots(sh);
  else if (CKG.game === 'bj') renderBj(sh);
  else if (CKG.game === 'roulette') renderRoulette(sh);
  if (root.ck2Paint) root.ck2Paint();
}
/* standing up from a table hands the chair back and Aoi falls in behind again */
closeSheet = (function (o) { return function () { o.apply(this, arguments); if (root.ck2Stand) root.ck2Stand(); }; })(closeSheet);

  ckMgOpen = function (game, team) {
    ensureSheet();
    if (game === 'slots') { CLUB_AUDIO.bootSlot(); setTimeout(function () { if (ckSt().playing) openSlots(); }, 300); }
    else { CLUB_AUDIO.chair(); CLUB_AUDIO.voice(); setTimeout(function () { if (!ckSt().playing) return; if (game === 'bj') openBj(!!team); else openRoulette(); }, 700); }
  };
  ckMgClose = function () { closeSheet(); };
})();
if (C2W && INT) {
  C2R.club = 'c2_club'; C2R.ckback = 'c2_ckback';
  var ckOpenR = [[32, 48, 568, 2048], [240, 2048, 360, 2120], [32, 2120, 568, 2176]];
  /* Solid boxes follow the drawn footprint, including the gold rim, the slot stool, and the bar frame. */
  var ckBlock = [[230, 36, 370, 106], [36, 118, 106, 172], [16, 164, 234, 250], [52, 262, 86, 278], [112, 262, 146, 278], [172, 262, 206, 278], [396, 146, 572, 274], [148, 388, 452, 572], [12, 718, 212, 882], [388, 718, 588, 882], [25, 1857, 187, 1927], [428, 1916, 460, 1950], [516, 1756, 548, 1788]];
  var sy = [1080, 1260, 1440, 1620], si;
  for (si = 0; si < sy.length; si++) { ckBlock.push([15, sy[si] - 66, 124, sy[si] + 84]); ckBlock.push([478, sy[si] - 66, 588, sy[si] + 84]); }
  INT.c2_club = { id: 'c2_club', n: 'Club Kitsune', w: 600, h: 2200, src: 'world/ck_floor.webp', cell: CK_CELL, dg: 'c2', c2: 'club', deep: 1, safe: 1, mus: 'ck_surf', open: ckOpenR, base: ckBlock, block: ckBlock.slice(), 'in': [300, 2140, 3], back: [300, 2140, 3], spots: [] };
  var bkOpen = [[24, 24, 298, 466], [326, 24, 616, 466], [250, 466, 430, 508], [24, 508, 616, 1006], [330, 1006, 500, 1048], [24, 1048, 290, 1496], [290, 1188, 318, 1320], [318, 1048, 616, 1496]];
  var bkBlock = [[36, 70, 187, 123], [200, 60, 271, 191], [70, 150, 135, 203], [36, 250, 187, 361], [360, 54, 548, 123], [556, 28, 616, 108], [430, 150, 503, 207], [340, 250, 481, 351], [508, 280, 591, 391], [40, 520, 201, 591], [500, 530, 591, 640], [48, 636, 201, 764], [240, 720, 391, 767], [456, 772, 591, 908], [36, 1100, 187, 1151], [70, 1180, 135, 1231], [36, 1320, 117, 1461], [140, 1320, 261, 1441], [370, 1103, 471, 1447], [530, 1260, 605, 1311], [400, 1444, 531, 1490]];
  INT.c2_ckback = { id: 'c2_ckback', n: 'Club Kitsune · back', w: 640, h: 1520, src: 'world/ck_back.webp', cell: CK_CELL, dg: 'c2', c2: 'ckback', deep: 1, safe: 1, mus: 'ck_backroom', open: bkOpen, base: bkBlock, block: bkBlock.slice(), 'in': [520, 1360, 3], back: [520, 1360, 3], spots: [] };
}
var c2TagsClub = c2Tags;
c2Tags = function (id, D) { var out = (D && (D.c2 === 'club' || D.c2 === 'ckback')) ? ckTags(D) : c2TagsClub(id, D);
  if (D && D.c2 === 'town' && ckDoorOk()) { var db = ckDoorBox(); out.push({ key: 'c2_town:ckdoor', floor: 1, obj: db, ax: C2BOUNCER[0], ay: C2BOUNCER[1] + 78, face: 3, R: 120, cls: ' ck door', fn: function () { ckEnter(); } }); }
  if (D && D.c2 === 'town' && ckGuardOn()) out.push({ key: 'c2_town:ckguard', lab: 'Talk', x: C2BOUNCER[0], y: C2BOUNCER[1] - 96, ax: C2BOUNCER[0], ay: C2BOUNCER[1] + 64, R: 80, fn: ckGuardSay });
  return out; };
var c2PopClub = c2Pop;
c2Pop = function () { c2PopClub(); if (ckRoom()) ckDraw(); else { ckBarEl(false); ckSurfWall(false); ckDoorSync(); ckStrip(); ckMount(''); } };
var c2FrameClub = c2Frame;
c2Frame = function (dt) { c2FrameClub(dt); if (ckRoom() === 'club') ckFrame(dt); else if (ckRoom() === 'ckback') ckBackFrame(dt); else if (c2Room() === 'town') { ckFoxMark(); ckDoorMark(); ckDoorStep(dt); } };
var c2BouncerClub = c2Bouncer;
c2Bouncer = function () { if (ckGuardOn()) { ckGuardSay(); return; } if (c2S().f.bouncer1) { ckEnter(); return; } c2BouncerClub(); };
var c2BackClub = c2Back;
c2Back = function (win, st) {
  if (st && st.ctx && st.ctx.ckDoom) { W.ckDump = 1; return; }
  if (st && st.ctx && st.ctx.ckOffice) { var id = st.ctx.dgk, K = ckSt(); K.fighting = 0; W.ckBoss = 0; W.ckNoYen = 0; W.ckFightCool = 1.25; if (typeof ckSurfWall === 'function') ckSurfWall(false); if (win && !st.escaped && id) { K.f[id] = 1; save(); if (typeof ckClearFoes === 'function') ckClearFoes(id); if (typeof ckUnlock === 'function') ckUnlock(); setTimeout(function () { ckWon(id); }, 700); } else { W.ckNoYen = 0; if (typeof ckUnlock === 'function') ckUnlock(); } return; }
  c2BackClub(win, st);
};
var c2GymWakeCk = c2GymWake;
c2GymWake = function () {
  if (W.ckDump) { W.ckDump = 0; var p = ckTownPoint([[C2BOUNCER[0], C2BOUNCER[1] + 130], [C2BOUNCER[0], C2BOUNCER[1] + 90]]); c2Go('town', [p[0], p[1], 3]); W.cool = Math.max(W.cool, 1.5); W.dlg = false; ev('world:ck:dump'); return; }
  c2GymWakeCk();
};
var c2GoCk = c2Go;
c2Go = function (k, at) { var quiet = W.ckQuietGo; W.ckQuietGo = 0; c2GoCk(k, at); if (quiet) return; if (typeof c2On === 'function' && !c2On()) return; var S = ckSt(); S.steps = (S.steps | 0) + 1; if (S.steps >= 4) { S.steps = 0; ckFoxDown(); } else save(); };
var c2GenjiClub = c2Genji;
c2Genji = function () { if (typeof c2Room === 'function' && c2Room() !== 'gym') return; var S = c2S(); if (S.e.ckSlip && !S.e.ckSlipIn) { scene(null, [['kurogane', 'A delivery slip. Those numbers are not shop fees.'], ['kurogane', 'Punk will not say who paid him. The ledger already names the fees.']], function () { S.e.ckSlipIn = 1; save(); c2GenjiClub(); }); return; } c2GenjiClub(); };
var v640InformantClub = v640Informant;
v640Informant = function () {
  if (typeof c2Room === 'function' && c2Room() !== 'town') return;
  var S = c2S();
  scene(null, (typeof c2InformantLines === 'function' ? c2InformantLines() : []).concat(typeof c2TellLines === 'function' ? c2TellLines() : []), function () { S.e.informant = 1; S.e.ckNamed = 1; if (typeof c2QStep === 'function' && c2QA() === CQ.scout && (c2QSt(CQ.scout) | 0) < 1) c2QStep(CQ.scout, 1); if (typeof c2ScoutSync === 'function') c2ScoutSync(); if (typeof c2MaskTetsu === 'function') c2MaskTetsu(); save(); ev('world:c2:informant'); });
};
var tagInClub = tagIn;
tagIn = function (t) { if (t && t.ckSeat) return ckSeatIn(t); if (t && t.cls && String(t.cls).indexOf('ck') >= 0 && t.obj) return Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay) < (t.R || 36) && (t.face == null || (W.ryo.dir | 0) === (t.face | 0)); return tagInClub(t); };
var tagNearClub = tagNear;
tagNear = function () { var t = tagNearClub(); if (t && t.ckSeat && !ckSeatIn(t)) return null; if (t && t.cls && String(t.cls).indexOf('ck') >= 0 && !t.ckSeat && !tagIn(t)) return null; return t; };
var walkToClub = walkTo;
walkTo = function (x, y, fromTap, run) { if (fromTap && ckRoom()) { var hit = ckSeatAt(x, y); if (hit) { tagTap(hit); return true; } } return walkToClub(x, y, fromTap, run); };
var tagTapClub = tagTap;
tagTap = function (t) {
  if (t && (t.ckSeat || (t.cls && String(t.cls).indexOf('ck') >= 0))) {
    if (!tagIn(t)) { if (walkToClub(t.ax, t.ay, true)) { W.arrive = { tagFn: function () { if (t.face != null) { W.ryo.dir = t.face; place(W.ryo, 0); } if (tagIn(t)) t.fn(); }, id: 'tag:' + t.key }; ev('world:tag:walkup:' + t.key); return true; } toast('Move closer'); return false; }
    return tagUse(t);
  }
  return tagTapClub(t);
};
var ch2FightYenClub = ch2FightYen;
ch2FightYen = function (ids, boss, ctx) { if (ctx && (ctx.ckOffice || ctx.ckDoom || (ctx.dgk && String(ctx.dgk).indexOf('ckcatch') === 0))) return 0; return ch2FightYenClub(ids, boss, ctx); };
if (root.FFF_YEN) root.FFF_YEN.ch2 = ch2FightYen;
var settleClub = settle;
settle = function (win, st) { if (win && st && st.ctx && st.ctx.ckOffice) { if (st.res) return st.res; st.res = { win: true, cards: [], lines: [], html: 'The back room stays quiet. No yen. No essence.' }; ev('world:settle:ck'); return st.res; } return settleClub(win, st); };
var gearFxClub = typeof gearFx === 'function' ? gearFx : null;
if (gearFxClub) gearFx = function (k, ch) { if (k === 'it' && W.ckNoYen) return 0; return gearFxClub(k, ch); }; /* v6.5.24: keep the wearer (was dropped: the bench used the lead's gear) */
var c2QDoneClub = c2QDone;
c2QDone = function (id) { c2QDoneClub(id); ckFoxDown(); };
var c2SqTurnInClub = c2SqTurnIn;
c2SqTurnIn = function (id) { var before = c2Sq(id).st; c2SqTurnInClub(id); if (before === 3) ckFoxDown(); };
var c2SigClub = c2Sig;
c2Sig = function () { var S = ckSt(); return c2SigClub() + ':ck' + (S.fox | 0) + (S.guard ? 1 : 0) + (c2S().f.bouncer1 ? 1 : 0) + (S.f.ck6 ? 1 : 0); };
var c2SurfClub = c2Surf;
c2Surf = function (x, y) { var k = ckRoom(); if (k) return 'wood'; return c2SurfClub(x, y); };
var wTrackClub = wTrack;
wTrack = function () { if (W.ckBoss || (W.inside && INT[W.inside.id] && INT[W.inside.id].c2 === 'ckback')) return 'ck_backroom'; var D = W.inside && INT[W.inside.id]; if (D && D.c2 === 'club') return 'ck_surf'; return wTrackClub(); };
/* v6.5.64: Chapter One safe rooms play Stay the Course while you are in one (inSafe); leaving puts the room / street track back (wMus on enter, exit and the safe flip) */
var wTrackSafe = wTrack;
wTrack = function () { var D = W.inside && INT[W.inside.id]; if (D && D.id === 'c2_nq_dclock') return 'safe_room'; if ((!D || !D.c2) && (SAVE.chapter | 0) <= 1) { if (typeof ch1IntroHold === 'function' && ch1IntroHold()) return null; try { if (inSafe()) return ch1ActPack() + ':safe'; } catch (e) {} return ch1ActPack() + ':explore'; } return wTrackSafe(); };

function titleReset() { if (typeof wvZoomClear === 'function') wvZoomClear(); W.scGen = (W.scGen | 0) + 1; W.paused = false; W.cut = false; W.dlg = false; W.busy = false; W.scr = 0; W.forced = null; W.runUp = null; W.fading = false; W.pan = null; W.cutRun = null; W.path = []; try { var wp = $('#wpause'); if (wp) wp.className = ''; } catch (eP) {} /* hf-aoi: a New Game / load from the title starts with no lock left over from the world it replaces (a paused menu, a cutscene lock, a Ch2 scene) */ var n = fresh(); Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.keys(n).forEach(function (k) { SAVE[k] = n[k]; }); W.inside = null; W.restored = false; W.placed = false; W.on = false; built = false; var bq = $('#wquest'); if (bq) { bq._qgen = (bq._qgen | 0) + 1; bq.className = ''; bq.style.visibility = 'hidden'; bq.dataset.k = ''; bq.dataset.done = ''; } }
/* v6.5.14 (Ernest): Chapter 1 school grounds come alive, Brave Exvius style. The painted map stays a still picture; light layers
 * go over it: a light rain (40-60 thin faint streaks, screen-space, replacing the old streak tiles here), slow fog banks and
 * puddle ripples on the walkable ground (world-anchored, under the sprites, so they scroll with the camera), and a few muted
 * cherry petals (world-anchored, over the sprites). Outdoor Ch1 map only: rooms, sub-boss rooms and Ch2+ are untouched.
 * Driven from camera(), so it runs only while the map loop runs (stops in fights, the pause menu and when the tab is hidden)
 * and freezes in cinematics and menus. Never takes taps. Reduced motion: only the fog, standing still. */
function wfxOn() { return !!(built && W.ryo && !W.inside && (SAVE.chapter | 0) <= 1); }
root.FFF_CH1OUT = function () { try { return wfxOn(); } catch (e) { return false; } };
var WFX = null;
function wfxRM() { return !!(root.FFF_RM || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (ST.set && ST.set.rm)); }
function wfxR(a, b) { return a + Math.random() * (b - a); }
function wfxInit() {
  var g = document.createElement('canvas'); g.id = 'wfxg'; g.setAttribute('aria-hidden', 'true');
  var s = document.createElement('canvas'); s.id = 'wfxs'; s.setAttribute('aria-hidden', 'true');
  var wm = document.createElement('i'); wm.id = 'wwarm'; wm.setAttribute('aria-hidden', 'true'); var dr = document.createElement('i'); dr.id = 'wdread'; dr.setAttribute('aria-hidden', 'true'); /* sun3-overworld-dread: the pre-Bando dark */
  map.insertBefore(g, $('#wsp')); $('#wsky').appendChild(dr); $('#wsky').appendChild(wm); $('#wsky').appendChild(s);
  var fog = document.createElement('canvas'); fog.width = 256; fog.height = 96; var f = fog.getContext('2d'); // one soft bank, drawn once
  for (var i = 0; i < 14; i++) { var x = 30 + Math.random() * 196, y = 48 + wfxR(-14, 14), r = wfxR(22, 40), rg = f.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(170,164,198,.66)'); rg.addColorStop(1, 'rgba(170,164,198,0)'); /* sun3-overworld-dread: cooler, dirtier banks */ f.fillStyle = rg; f.fillRect(x - r, y - r, r * 2, r * 2); }
  var pet = document.createElement('canvas'); pet.width = pet.height = 24; var q = pet.getContext('2d'); q.fillStyle = '#e8a8b8';
  q.beginPath(); q.moveTo(2, 12); q.bezierCurveTo(7, 3, 18, 4, 22, 10); q.lineTo(20, 12); q.lineTo(22, 14); q.bezierCurveTo(18, 20, 7, 21, 2, 12); q.fill();
  WFX = { g: g, gx: g.getContext('2d'), s: s, sx: s.getContext('2d'), fog: fog, pet: pet, t: 0, last: 0, fogs: [], rip: [], rain: [], pets: [], ripT: 0, key: '', wm: wm, dr: dr, drA: -1, snap: 0, cl: null, pd: 1, pdt: 0, mbr: null, gOff: false, wmA: -1 };
  return WFX;
}
function wfxView() { var S = W.S || 0.7; return { S: S, x: W.cam.x, y: W.cam.y, w: W.vw / S, h: W.vh / S }; }
function wfxFog(f, v, init) { f.w = wfxR(560, 880); f.h = f.w * 0.36; f.a = wfxR(0.50, 0.82); f.vx = -wfxR(6, 12);
  f.x = init ? v.x + wfxR(-0.3, 1) * v.w : v.x + v.w + wfxR(20, 200); f.y = v.y + wfxR(-0.1, 0.95) * v.h - f.h / 2; return f; }
function wfxPet(p, v, init) { p.x = init ? v.x + Math.random() * v.w : v.x + v.w * wfxR(0.2, 1.15); p.y = init ? v.y + Math.random() * v.h : v.y - wfxR(10, 60);
  p.s = wfxR(13, 20); p.vx = -wfxR(14, 26); p.vy = wfxR(26, 40); p.rot = wfxR(0, 6.3); p.vr = wfxR(-1.2, 1.2); p.fl = wfxR(0, 6.3); p.vf = wfxR(1.4, 2.6); p.ph = wfxR(0, 6.3); return p; }
function wfxDrop(d, init) { d.x = wfxR(-20, W.vw + 60); d.y = init ? wfxR(-20, W.vh) : wfxR(-60, -10); d.l = wfxR(14, 24); d.v = wfxR(520, 720); d.a = wfxR(0.38, 0.58); return d; }
