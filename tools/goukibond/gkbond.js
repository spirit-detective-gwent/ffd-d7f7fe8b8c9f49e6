/*GKBOND_BEGIN*/
/* gouki-bondchoice (Erik t1338u / t1343u / t1344u / t1346u / t1347u): the round-two bond question. Right after the drain show (gouki-r2show)
 * Gouki keeps Tanaka, Mori and Kimura (the three Ryo freed in the opening) for last and pulls them down to the court. Aoi's card
 * 'gk_stands' is the Ch1 Gouki bond question (it replaces the gym-doors question 'dg_gouki' and pays its XP, graded best/mid/clash
 * against the locked path; B.path never changes). The outcome is ONE dice roll per path (GKBC_ODDS), played out in the scene: tethers
 * snap or the kid's spirit is torn out (he dies; no blood). Stored in SAVE.gkBC / SAVE.gkSaved so a reload never re-rolls.
 * Payoff: each survivor gives a one-time assist in the final round (all three: a fourth, special one), Gouki names only the dead in
 * the Bond moment, survivors stand at the shrine (none: a darker beat for Ryo), Ch2 stubs in GKBC_CH2. No per-frame loop: WAAPI and
 * a few timeouts that stop. Test hooks: root.FFF_BOND = path (existing), root.FFF_GKBC = { n: 0-3 } or { saved: ['tut1', ...] }.
 * Source: tools/goukibond/gkbond.js */
var GKBC_ODDS = { /* chance of 0 / 1 / 2 / 3 saved, by the answer picked (tune here) */
  balanced: [0, 0.65, 0.35, 0],      /* Compassionate: Ryo always gets one out; about 35% two; never three */
  strategic: [0.05, 0.40, 0.40, 0.15], /* Strategic: mostly one or two; about 15% all three; a small chance of none */
  fierce: [0.25, 0.25, 0.25, 0.25] }; /* Fierce: a coin flip */
var GKBC_PAY = { best: 85, mid: 43, clash: 17 }; /* the removed gym-doors question's pay (dg_gouki), moved here */
var GKBC_KIDS = ['tut1', 'tut2', 'tut3'], GKBC_SH = { tut1: 'stu_tanaka', tut2: 'stu_mori', tut3: 'stu_kimura' }, GKBC_FN = { tut1: 'Tanaka', tut2: 'Mori', tut3: 'Kimura' };
var GKBC_AS = { /* the one-time assists in the final round, matched to the opening: Kimura hits hardest, Tanaka is Ryo's loud classmate, Mori felt the pull */
  tut3: { fx: 'chair', t: 'CHAIR', h: 'Kimura hurls a folding chair. Gouki staggers and loses his next turn.' },
  tut1: { fx: 'shout', t: 'WARNING', h: 'Tanaka yells a warning. Gouki\u2019s next hit misses.' },
  tut2: { fx: 'chain', t: 'CHAIN', h: 'Mori grabs the medallion chain and yanks. Gouki\u2019s next hit is 4 weaker.' },
  all: { fx: 'three', t: 'ALL THREE', h: 'All three at once: \u201cGet him, Ryo!\u201d His Guard breaks and your next hit is 3 stronger.' } };
var GKBC_CH2 = { /* Ch2 stubs: a flag and one line each; nothing calls these yet except gkBcCh2() */
  rumor: { kid: 'tut1', line: 'Tanaka hears everything in Class 1-A. If the coat comes back, he\u2019ll hear it first.' },
  tip: { kid: 'tut2', line: 'Mori\u2019s family runs the corner shop. He won\u2019t take your yen. Not this week.' },
  crew: { kid: 'tut3', line: 'Kimura cracks his knuckles. \u201cYou go somewhere ugly, I\u2019m going too.\u201d' },
  memorial: { line: 'A row of paper cranes by the gym doors. Names on every wing.' } };
if (typeof BOND_Q !== 'undefined') BOND_Q.gk_stands = { q: '<b>Aoi\u2019s call</b><p>He\u2019s pulling Tanaka, Mori and Kimura down to the court. What do we do?</p>',
  o: { fierce: ['Hit him while he feeds', 'Fierce'], strategic: ['Go for the medallion', 'Strategic'], balanced: ['Try to reach them', 'Compassionate'] } };
if (typeof BOND_TXT !== 'undefined') BOND_TXT.gk_stands = { _noReact: 1,
  balanced: [['ryo', 'I pulled them out once already. I\u2019m not watching it again. {fast}Go!{/fast}', { mood: 'angry' }], ['aoi', 'Ryo, wait\u2014', { mood: 'neutral' }], ['gouki', '{slow}Go on. Run.{/slow}', { mood: 'calm' }]],
  fierce: [['ryo', 'I pulled them out once already. {shout}You don\u2019t get them back.{/shout}', { mood: 'angry', hype: 1 }], ['aoi', 'He\u2019s open. {fast}Now!{/fast}', { mood: 'neutral' }], ['gouki', 'Bold. {slow}Hit me. They still go.{/slow}', { mood: 'calm' }]],
  strategic: [['aoi', 'It\u2019s the medallion. It\u2019s pulling them through it. I\u2019ve got the pattern\u2014', { mood: 'neutral' }], ['ryo', 'I saved them once. Tell me where to break it.', { mood: 'neutral' }], ['gouki', '{slow}Read it all you like.{/slow}', { mood: 'calm' }]] };
if (typeof BOND_MID !== 'undefined') BOND_MID.gk_stands = 'strategic';
if (typeof BCALL_NAME !== 'undefined') BCALL_NAME.gk_stands = 'Gouki\u2019s three';
function gkBcSt() { var o = SAVE.gkBC; return o && o.ng === (SAVE.ngp | 0) && o.saved ? o : null; } /* null = not played on this run (old saves: nothing changes) */
function gkBcSaved() { var o = gkBcSt(); return o ? o.saved.slice() : []; }
function gkBcDead() { var o = gkBcSt(); return o ? o.dead.slice() : []; }
function gkBcNames(L) { L = L.map(function (k) { return GKBC_FN[k]; }); return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
function gkBcRoll(p) { /* once per run; a reload reads SAVE.gkBC */
  var o = gkBcSt(); if (o) return o; var F = root.FFF_GKBC, n, ids = GKBC_KIDS.slice(), saved;
  if (F && F.saved) saved = F.saved.filter(function (k) { return GKBC_KIDS.indexOf(k) >= 0; });
  else { if (F && F.n != null) n = Math.max(0, Math.min(3, F.n | 0)); else { var O = GKBC_ODDS[p] || GKBC_ODDS.fierce, r = Math.random(), acc = 0; n = 3; for (var i = 0; i < 4; i++) { acc += O[i]; if (r < acc) { n = i; break; } } }
    for (var j = ids.length - 1; j > 0; j--) { var q = Math.floor(Math.random() * (j + 1)), t = ids[j]; ids[j] = ids[q]; ids[q] = t; } saved = ids.slice(0, n); }
  saved = GKBC_KIDS.filter(function (k) { return saved.indexOf(k) >= 0; });
  o = SAVE.gkBC = { p: p, saved: saved, dead: GKBC_KIDS.filter(function (k) { return saved.indexOf(k) < 0; }), ng: SAVE.ngp | 0, forced: F ? 1 : 0 }; SAVE.gkSaved = saved.slice();
  SAVE.sc = SAVE.sc || {}; if (saved.length === 3) SAVE.sc.gkbc3 = 1; save(); ev('world:gkbc:roll:' + p + ':' + saved.length + ':' + (saved.join(',') || 'none')); return o; }
/* --- the three on the court --- */
function gkBcSpot(i) { var g = gkSpr(); if (!g) return [0, 0]; return [g.x + (i - 1) * 66, g.y + 66 + (i === 1 ? 12 : 0)]; }
function gkBcCam(on) { /* frame Gouki and the three a little closer for the question and the outcome; released by gkBcCam(0) */
  if (typeof sotaCamGo !== 'function') return; if (!on) { if (W.gkBcCam) { W.gkBcCam = 0; sotaCamEnd(); camera(true); } return; }
  var g = gkSpr(); if (!g) return; var S = W.S * 1.3, cw = W.vw / S, ch = W.vh / S, cx = g.x, cy = g.y + 20, x = Math.max(0, Math.min(MW - cw, cx - cw / 2)), y = Math.max(0, Math.min(MH - ch, cy - ch * 0.42));
  W.gkBcCam = 1; sotaCamGo([{ S: S, x: x, y: y }], Math.round(900 * cinK()), 'cubic-bezier(.45,0,.25,1)', null); }
function gkBcKid(k) { return (W.gkBcKids || []).filter(function (c) { return c.k === k; })[0]; }
function gkBcNm(x, y, txt, cls) { var e = document.createElement('div'); e.className = 'gkbcNm ' + (cls || ''); e.innerHTML = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.zIndex = 6000; layer.appendChild(e); setTimeout(function () { if (e.parentNode) e.remove(); }, Math.round(2600 * cinK())); return e; }
function gkBcTeth(c) { var g = gkSpr(); if (!g || !c || !c.s) return null; if (c.t && c.t.parentNode) return c.t;
  var x0 = c.s.x, y0 = c.s.y - SPH * 0.55, x1 = g.x + (c.s.x < g.x ? -10 : 10), y1 = g.y - SPH * (g.k || 1) * 0.55, L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI - 90;
  var t = document.createElement('i'); t.className = 'gkbcT'; t.style.height = L.toFixed(1) + 'px'; t.style.transform = 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) rotate(' + a.toFixed(1) + 'deg)'; t.style.zIndex = 4990; layer.appendChild(t); c.t = t; c.tx = [x0, y0, x1, y1]; return t; }
function gkBcPull(nx) { /* Gouki drags the three out of the stands to the court in front of Ryo and Aoi, each on a purple tether */
  var K = W.gkBcKids || [], k = cinK(), left = 0; if (!K.length) { nx(); return; } ev('world:gkbc:pull:' + K.length); AU.play('swirl', { gain: 0.55 }); var g = gkSpr(); if (g && g.el) g.el.classList.add('gkaura');
  K.forEach(function (c, i) { var s = c.s, P = gkBcSpot(i), x0 = s.x, y0 = s.y, d = Math.round(1300 * k), t0 = performance.now() + i * 160 * k; left++; s.el.classList.add('gkr2tug'); s.el.style.visibility = '';
    (function st() { if (!s.el || !s.el.parentNode) { if (!--left) fin(); return; } var u = Math.max(0, Math.min(1, (performance.now() - t0) / d)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      s.x = x0 + (P[0] - x0) * e; s.y = y0 + (P[1] - y0) * e - Math.sin(u * Math.PI) * 34; place(s, 0); s.el.style.zIndex = 100 + Math.round(s.y); if (u < 1) requestAnimationFrame(st); else { s.x = P[0]; s.y = P[1]; place(s, 0); waddle(s, 0, -Math.PI / 2); gkBcTeth(c); if (!--left) fin(); } })(); });
  gkBcCam(1); function fin() { AU.play('rumble', { gain: 0.45 }); setTimeout(nx, Math.round(260 * k)); } }
function gkBcSnap(c, nx) { /* the tether breaks: a flash, he drops to his knees, then stays down on the boards, alive */
  var k = cinK(), t = gkBcTeth(c), s = c.s; if (!s) { nx(); return; } AU.play('shatter', { gain: 0.6 }); AU.play('clash', { gain: 0.5 }); if (typeof wShake === 'function') wShake();
  if (t) { t.classList.add('snap'); setTimeout(function () { if (t.parentNode) t.remove(); }, Math.round(700 * k)); }
  var sp = document.createElement('i'); sp.className = 'gkbcSpark'; sp.style.transform = 'translate3d(' + s.x.toFixed(1) + 'px,' + (s.y - SPH * 0.55).toFixed(1) + 'px,0)'; sp.style.zIndex = 5001; layer.appendChild(sp); setTimeout(function () { sp.remove(); }, Math.round(700 * k));
  s.el.classList.remove('gkr2tug', 'gkfeed', 'hollow'); var w = s.el.querySelector('.gkw'); if (w) w.remove(); s.el.classList.add('gkbcFree'); s.el.dataset.gkbc = 'saved';
  gkBcNm(s.x, s.y - SPH * 1.05, GKBC_FN[c.k].toUpperCase() + '<small>FREE</small>', 'ok'); ev('world:gkbc:snap:' + c.k); setTimeout(nx, Math.round(900 * k)); }
function gkBcDie(c, nx) { /* the tether pulls tight, the spirit tears out and pours into Gouki, the body drops (gouki-r2show's drop sheets; no gore) */
  var k = cinK(), t = gkBcTeth(c), s = c.s, g = gkSpr(); if (!s) { nx(); return; } if (t) t.classList.add('pull'); AU.play('swirl', { gain: 0.5 }); s.el.classList.add('gkr2tug');
  var x = s.x, y = s.y - SPH * 0.55, G = g ? [g.x, g.y - SPH * (g.k || 1) * 0.6] : [x, y - 80], e = document.createElement('i'); e.className = typeof gkR2Show === 'function' ? 'gkr2sp' : 'gkbcSp'; e.style.zIndex = 5000; layer.appendChild(e);
  var T = function (X, Y, sc) { return 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) scale(' + sc + ')'; };
  if (e.animate) e.animate([{ transform: T(x, y, 0.3), opacity: 0 }, { transform: T(x, y - 36, 1.1), opacity: 1, offset: 0.35 }, { transform: T((x + G[0]) / 2, Math.min(y, G[1]) - 70, 1.4), opacity: 1, offset: 0.7 }, { transform: T(G[0], G[1], 0.3), opacity: 0 }], { duration: Math.round(1500 * k), easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(function () { e.remove(); }, Math.round(1600 * k));
  setTimeout(function () { if (t && t.parentNode) t.remove(); s.el.classList.remove('gkr2tug'); var b = null;
    if (typeof gkR2El === 'function' && typeof gkR2Key === 'function' && IMG[gkR2Key(c.sh)]) { b = gkR2El(gkR2Key(c.sh), s.x, s.y, s.x > (g ? g.x : s.x), 0); b.dataset.gkbc = 'dead'; s.el.style.visibility = 'hidden'; W.ints.push({ el: b });
      setTimeout(function () { b.fr(1); }, Math.round(140 * k)); setTimeout(function () { b.fr(2); AU.play('place', { gain: 0.35 }); }, Math.round(300 * k)); setTimeout(function () { b.fr(3); b.classList.add('dead'); }, Math.round(460 * k)); }
    else { s.el.style.transition = 'opacity .5s'; s.el.style.opacity = '0.25'; }
    c.b = b; gkBcNm(s.x, s.y - SPH * 1.05, GKBC_FN[c.k].toUpperCase() + '<small>GONE</small>', 'gone'); AU.play('tap', { gain: 0.3 }); ev('world:gkbc:die:' + c.k); setTimeout(nx, Math.round(900 * k)); }, Math.round(700 * k)); }
/* --- the scene: lines per outcome --- */
var GKBC_SNAP = { balanced: 'Ryo gets both hands on {N}\u2019s tether and tears it loose. {N} hits the boards, gasping. Alive.',
  fierce: 'Ryo\u2019s strike rocks Gouki back a step. {N}\u2019s tether snaps. {N} hits the boards, gasping. Alive.',
  strategic: 'Aoi\u2019s blade finds the line where it meets the medallion. {N}\u2019s tether snaps. {N} hits the boards, gasping. Alive.' };
var GKBC_GONE = 'The tether goes tight. {N}\u2019s spirit tears out of him and pours into Gouki. {N} drops and doesn\u2019t move.';
function gkBcOutcome(o) { var p = o.p, L = [], K = W.gkBcKids || [];
  GKBC_KIDS.forEach(function (k) { var c = gkBcKid(k), ok = o.saved.indexOf(k) >= 0, N = GKBC_FN[k];
    L.push(['@fn', function (nx) { if (!c) { nx(); return; } if (ok) gkBcSnap(c, nx); else gkBcDie(c, nx); }]);
    L.push(['', '<p class="dim">' + (ok ? GKBC_SNAP[p] || GKBC_SNAP.fierce : GKBC_GONE).replace(/\{N\}/g, N) + '</p>']); });
  var n = o.saved.length, D = gkBcNames(o.dead), S = gkBcNames(o.saved);
  if (n === 0) L.push(['gouki', 'You pulled them out once, Ryo. {slow}I only needed the once.{/slow}', { mood: 'calm' }], ['ryo', '{slow}' + D + '.{/slow}', { mood: 'sad' }], ['aoi', 'They\u2019re gone, Ryo. Don\u2019t let him have you too.', { mood: 'neutral' }]);
  else if (n === 3) L.push(['gouki', 'You\u2019d rather lose to me than lose them. {slow}Fine. Then lose.{/slow}', { mood: 'rage' }], ['ryo', 'All three. {shout}Again.{/shout}', { mood: 'angry', hype: 1 }], ['aoi', 'Tanaka, Mori, Kimura. Behind us. Now.', { mood: 'neutral' }]);
  else L.push(['gouki', 'Keep the scraps. {slow}I\u2019ve had my fill.{/slow}', { mood: 'calm' }], ['ryo', '{slow}' + D + (o.dead.length > 1 ? '. Both of them.' : '.') + '{/slow} That\u2019s on him.', { mood: 'sad' }], ['aoi', S + ', stay behind us. Don\u2019t look at the stands.', { mood: 'neutral' }]);
  L.push(['@fn', function (nx) { gkBcCam(0); if (n) gkBcBack(); nx(); }]);
  return L; }
function gkBcBack() { /* the survivors back off to the side of the court; the dead stay where they fell */ var k = cinK();
  (W.gkBcKids || []).forEach(function (c, i) { if (gkBcSaved().indexOf(c.k) < 0 || !c.s || !c.s.el) return; var P = gkBcSafe(i); if (typeof actTo === 'function') actTo(c.s, P[0], P[1], 120, function () { waddle(c.s, 0, -Math.PI / 2); }); }); }
function gkBcSafe(i) { var g = gkSpr(); return g ? [g.x + (i - 1) * 46 + (i === 1 ? 0 : (i ? 150 : -150)), g.y + 120] : [0, 0]; }
/* the mid-fight script (GK_FIN.mid) with the question spliced in after the drain show */
function gkBcMidLines() { var L = pathLines(GK_FIN.mid).slice(), o = gkBcSt(); if (o || !STORY || !STORY.bond || !STORY.bond(SAVE).path) return L;
  var si = -1; L.forEach(function (ln, i) { if (si < 0 && (ln[0] === '@fn' || (ln[0] === '' && /whole row slumps|stands go still/.test(ln[1] || '')))) si = i; });
  if (si < 0) return L; var A = L.slice(0, si + 1), rest = L.slice(si + 1), keep = rest.filter(function (ln) { return ln[0] === 'gouki' && /He gave me this|Alone, you break/.test(ln[1] || ''); });
  if (A[si][0] === '@fn' && rest[0] && rest[0][0] === '') A.push(['', '<p class="dim">The stands go still. Nobody up there is breathing. Gouki keeps three for last.</p>', { kneel: 0 }]);
  else if (A[si][0] === '') A[si] = ['', '<p class="dim">Up in the bleachers, a whole row slumps at once. Gouki keeps three for last.</p>', { kneel: 0 }];
  var Q = A.concat([['@fn', function (nx) { gkBcPull(nx); }],
    ['gouki', 'The rest were rows. {slow}These three I kept for last.{/slow}', { kneel: 0, mood: 'calm' }],
    ['gouki', 'You pulled them out of my hands once, Ryo. {slow}Watch me take them back.{/slow}', { kneel: 0, mood: 'calm' }],
    ['@fn', function (nx) { var B = STORY.bond(SAVE); STORY.BOND.PAY.gk_stands = B.picks && B.picks.dg_gouki ? { best: 0, mid: 0, clash: 0 } : GKBC_PAY; /* an old save that answered the gym doors keeps that XP; this pays nothing more */ nx(); }],
    ['@bond', 'gk_stands'],
    ['@fn', function (nx) { var B = STORY.bond(SAVE), p = (B.picks && B.picks.gk_stands) || root.FFF_BOND || 'fierce', o2 = gkBcRoll(p); scene(null, gkBcOutcome(o2), nx); /* played as its own scene (scene wrappers copy the row list, so no splicing) */ }]]);
  return Q.concat(keep.length ? keep : rest.slice(-1)); }
/* gouki-r2show: the drain show takes the six; the three stay up for the question */
if (typeof gkR2Show === 'function') { var _gkBcR2 = gkR2Show; gkR2Show = function (done) {
  if (gkBcSt() || SAVE.gouki || SAVE.ch1 || !(W.gkCrowd || []).length) return _gkBcR2(done);
  W.gkBcKids = []; W.gkCrowd = W.gkCrowd.filter(function (c) { var k = c.s && c.s.el && c.s.el.dataset.kn, id = k ? GKBC_KIDS.filter(function (q) { return GKBC_SH[q] === k; })[0] : null; if (id) { W.gkBcKids.push({ k: id, s: c.s, sh: c.sh, p: c.p }); return false; } return true; });
  W.gkBcKids.sort(function (a, b) { return GKBC_KIDS.indexOf(a.k) - GKBC_KIDS.indexOf(b.k); }); ev('world:gkbc:keep:' + W.gkBcKids.length);
  return _gkBcR2(done); }; }
if (typeof gkR2Rest === 'function') { var _gkBcRest = gkR2Rest; gkR2Rest = function (R, sh, p) { /* re-entry while the bodies stay: the dead three lie on the court, the saved stand at the side */
  var o = gkBcSt(), id = GKBC_KIDS.filter(function (q) { return GKBC_SH[q] + '_map' === sh; })[0]; if (!o || !id) return _gkBcRest(R, sh, p);
  var i = GKBC_KIDS.indexOf(id), g = gkSpr();
  if (o.saved.indexOf(id) >= 0) { var P = gkBcSafe(i), s = intSprite(sh, SPH, 'gkbcFree'); s.x = P[0]; s.y = P[1]; s.el.dataset.gkbc = 'saved'; place(s, 0); waddle(s, 0, -Math.PI / 2); ev('world:gkbc:stand:' + id); return; }
  var Q = gkBcSpot(i), e = gkR2El(gkR2Key(sh), Q[0], Q[1], g ? Q[0] > g.x : false, 3); e.classList.add('dead'); e.dataset.gkbc = 'dead'; W.ints.push({ el: e }); ev('world:gkr2:body'); }; }
/* the Bond moment: Gouki names only the dead */
function gkBcBondLines() { var L = pathLines(GK_FIN.bond).slice(), o = gkBcSt(); if (!o) return L; var D = o.dead.map(function (k) { return GKBC_FN[k]; });
  var ln = D.length ? ['gouki', D.join('. ') + '. {slow}They didn\u2019t fight it either.{/slow}', { mood: 'calm' }] : ['gouki', 'You kept all three. {slow}Who keeps you?{/slow}', { mood: 'calm' }];
  L.splice(1, 0, ln); return L; }
function gkBcAssist() { var o = gkBcSt(); if (!o || !o.saved.length) return null; var A = o.saved.map(function (k) { var a = GKBC_AS[k]; return { k: k, nm: GKBC_FN[k], fx: a.fx, t: a.t, h: a.h, url: ptPaintUrl(k, 'clean') || '' }; });
  if (o.saved.length === 3) A.push({ k: 'all', nm: 'Tanaka, Mori, Kimura', fx: 'three', t: GKBC_AS.all.t, h: GKBC_AS.all.h, url: '' }); return A; }
/* the shrine: survivors stand with the others; none saved = a darker beat */
var GKBC_SHRINE_AT = [[600, 1360], [626, 1300], [330, 1330]];
if (typeof sotaShrineSet === 'function') { var _gkBcShSet = sotaShrineSet; sotaShrineSet = function () { var r = _gkBcShSet.apply(this, arguments), at = sotaShrineAt();
  gkBcSaved().forEach(function (k, i) { var p = GKBC_SHRINE_AT[i], sh = GKBC_SH[k]; if (!IMG[sh + '_map']) return; var x = p[0] - 380 + at[0], y = p[1] - 1300 + at[1], s = sotaSpr(sh, x, y, Math.atan2(at[1] + 40 - y, at[0] - x)); s.el.dataset.gkbc = k; });
  ev('world:gkbc:shrine:' + gkBcSaved().length); return r; }; }
function gkBcShrineX() { var o = gkBcSt(), S = o ? o.saved : []; if (!o) return null;
  if (!S.length) return [['ryo', 'Tanaka. Mori. Kimura. {slow}I got them out once.{/slow}', { mood: 'sad' }], ['aoi', 'Ryo\u2014', { mood: 'neutral' }], ['ryo', '{slow}Once wasn\u2019t enough.{/slow}', { mood: 'sad' }]];
  var X = [[S[0], S.length === 3 ? 'All three of us. Twice now. {slow}We owe you twice.{/slow}' : 'You came back for us. {slow}Again.{/slow}', { mood: 'neutral' }]];
  if (o.dead.length) X.push(['ryo', '{slow}' + gkBcNames(o.dead) + '.{/slow} I won\u2019t forget ' + (o.dead.length > 1 ? 'them' : 'him') + '.', { mood: 'sad' }]); return X; }
/* the shrine rows: through gouki-ending's single hook gkEndShrineRows() when it exists (Aoi's turn toward the gym and back stay), else by wrapping sotaShrineLines */
function gkBcShrineSplice(L) { var X = gkBcShrineX(); if (!X) return L; var at = -1; L.forEach(function (ln, i) { if (at < 0 && ln[0] === 'ryo' && /too slow for them/.test(ln[1] || '')) at = i + 1; }); if (at < 0) return L;
  var R = L.slice(); [].splice.apply(R, [at, 0].concat(X)); ev('world:gkbc:shrine:lines:' + gkBcSaved().length); return R; }
if (typeof gkEndShrineRows === 'function') { var _gkBcEnd = gkEndShrineRows; gkEndShrineRows = function () { return gkBcShrineSplice(_gkBcEnd.apply(this, arguments)); }; }
else if (typeof sotaShrineLines === 'function') { var _gkBcShL = sotaShrineLines; sotaShrineLines = function () { return gkBcShrineSplice(_gkBcShL.apply(this, arguments)); }; }
/* survivors' busts: the freed (_beaten) bust with the purple wisps painted out (portraits/stu_*_clean.webp, tools/goukibond/clean_wisps.py) */
if (typeof PT_HAS === 'object') ['stu_tanaka', 'stu_mori', 'stu_kimura'].forEach(function (id) { PT_HAS[id + '_clean'] = 1; });
if (typeof ptSceneMood === 'function') { var _gkBcPM = ptSceneMood; ptSceneMood = function (who, mood) { var id = typeof ptPaintId === 'function' ? ptPaintId(who) : null; if (id && PT_FREED[id] && gkBcSt() && PT_HAS[id + '_clean']) return 'clean'; return _gkBcPM(who, mood); }; }
function gkBcCh2(kind) { var o = gkBcSt(), H = GKBC_CH2[kind]; if (!o || !H) return null; if (kind === 'memorial') return o.dead.length ? H.line : null; return o.saved.indexOf(H.kid) >= 0 ? H.line : null; } /* Ch2 stub: a line when the hook applies, else null */
/*GKBOND_END*/
