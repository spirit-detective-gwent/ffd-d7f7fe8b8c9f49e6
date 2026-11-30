/* OTS shots: poses, cameras, timelines (ms, real speed), FX and the player. */
(function (root) {
  'use strict';
  var Lb = root.OTS_LIB, CH = root.OTS_CH, add = Lb.add, sub = Lb.sub, mul = Lb.mul, nrm = Lb.nrm, P = Lb.P, sample = Lb.sample, mix = Lb.mix, INK = Lb.INK, PI = Math.PI, seed = Lb.seed, clamp = Lb.clamp;
  function pose(base, o) { var p = JSON.parse(JSON.stringify(base)); for (var k in o) p[k] = o[k]; return p; }
  /* ---------------- Ryo (orthodox: left lead, right power hand). Local: x = his right, z = toward the foe ---------------- */
  var RYAW = 0.24, E0 = { x: 0.344, z: 1.408, lift: 0, back: 0, rot: 0, snap: 0, snapDir: 1, hurt: 0, white: 0, red: 0, sil: 0, sq: 1 };
  var FACE = [0.0, 1.6, 1.26], BODY = [0.0, 1.15, 1.26];
  var R_GUARD = { rx: 0, rz: 0, cr: 0.07, yh: 0.38, yc: 0.45, ln: 0.08, rl: 0, hy: -0.15, hp: 0.06,
    fl: [-0.08, 1.45, 0.36], fr: [0.1, 1.42, 0.12], pl: [-0.5, -0.8, -0.1], pr: [0.6, -0.8, -0.2], ftl: [-0.15, 0, 0.26], ftr: [0.17, 0, -0.22], kl: [-0.2, 0, 1], kr: [0.25, 0, 1] };
  var R_WIND = pose(R_GUARD, { rz: -0.05, cr: 0.13, yh: 0.7, yc: 1.1, ln: 0.03, rl: -0.05, hy: -0.55, fr: [0.8, 1.16, -0.22], pr: [0.5, -0.6, -0.6], fl: [-0.04, 1.47, 0.44], pl: [-0.6, -0.7, 0.1] });
  var R_WIND_S = pose(R_GUARD, { cr: 0.1, yh: 0.6, yc: 0.85, hy: -0.4, fr: [0.34, 1.4, -0.14], pr: [0.6, -0.6, -0.5], fl: [-0.05, 1.47, 0.42] });
  var R_DRIVE = pose(R_GUARD, { rz: 0.4, cr: 0.08, yh: -0.22, yc: -0.48, ln: 0.2, rl: 0.05, hy: 0.15, fr: FACE, pr: [0.5, -0.6, 0], fl: [-0.12, 1.42, 0.32], pl: [-0.6, -0.7, 0], ftl: [-0.16, 0, 0.72], ftr: [0.14, 0, 0.02] });
  var R_FOLLOW = pose(R_DRIVE, { rz: 0.45, yh: -0.32, yc: -0.72, ln: 0.25, fr: [-0.1, 1.56, 1.36] });
  var R_RECOVER = pose(R_GUARD, { rz: 0.32, ftl: [-0.15, 0, 0.6], ftr: [0.17, 0, 0.12], fl: [-0.08, 1.45, 0.68], fr: [0.1, 1.42, 0.44] });
  var R_JAB = pose(R_GUARD, { rz: 0.3, yh: 0.5, yc: 0.82, ln: 0.14, hy: -0.4, fl: [0.0, 1.6, 1.24], pl: [-0.3, -0.9, 0], ftl: [-0.15, 0, 0.58] });
  var R_HOOK_LOAD = pose(R_GUARD, { rz: 0.34, cr: 0.25, yh: -0.15, yc: -0.4, ln: 0.26, rl: -0.12, hy: 0.2, fl: [-0.42, 1.1, 0.4], pl: [-0.8, -0.2, -0.3], fr: [0.12, 1.36, 0.24], ftl: [-0.2, 0, 0.64], ftr: [0.18, 0, 0.08] });
  var R_HOOK = pose(R_HOOK_LOAD, { yh: 0.4, yc: 0.75, rl: 0.1, hy: -0.3, fl: [0.0, 1.12, 1.22], pl: [-1, -0.35, -0.2] });
  var R_UP_LOAD = pose(R_GUARD, { rz: 0.36, cr: 0.32, yh: 0.6, yc: 0.85, ln: 0.25, rl: 0.14, hy: -0.4, fr: [0.32, 0.92, 0.44], pr: [0.6, -0.6, -0.5], fl: [-0.12, 1.32, 0.56], ftl: [-0.18, 0, 0.7], ftr: [0.18, 0, 0.12] });
  var R_UPPER = pose(R_UP_LOAD, { cr: -0.04, rz: 0.46, yh: -0.25, yc: -0.42, ln: -0.06, rl: -0.05, hy: 0.1, hp: -0.35, fr: [0.02, 1.86, 1.22], pr: [0.4, -0.9, 0.1], ftl: [-0.16, 0, 0.76], ftr: [0.15, 0, 0.18] });
  /* cameras (world = Ryo at the origin facing +z, the foe at z 1.32) */
  function C(p, t, fov, roll, cx, cy) { return { p: p, t: t, fov: fov || 0.8, roll: roll || 0, cx: cx == null ? 0.5 : cx, cy: cy == null ? 0.5 : cy }; }
  var CR0 = C([0.55, 1.42, -1.25], [0.2, 1.52, 1.45], 0.74, 0.02), CR1 = C([0.55, 1.42, -1.17], [0.2, 1.52, 1.45], 0.76, 0.02), CRW = C([0.58, 1.38, -1.3], [0.19, 1.5, 1.45], 0.74, -0.04),
    CRH = C([0.6, 1.45, -0.95], [0.26, 1.56, 1.45], 0.8, 0.05), CRF = C([0.6, 1.45, -0.9], [0.26, 1.55, 1.45], 0.82, 0.03);
  var CL0 = C([-0.85, 1.42, -1.0], [0.05, 1.52, 1.45], 0.74, -0.02), CLH = C([-0.85, 1.45, -0.82], [0.1, 1.56, 1.45], 0.8, -0.05);
  var CLOW = C([0.62, 0.92, -1.0], [0.22, 1.2, 1.45], 0.72, 0.08), CLOWH = C([0.6, 0.92, -0.86], [0.22, 1.18, 1.45], 0.78, 0.11);
  var CUP0 = C([0.66, 0.85, -1.05], [0.24, 1.5, 1.45], 0.72, -0.05), CUP1 = C([0.66, 0.8, -0.95], [0.3, 2.4, 1.45], 0.74, -0.1);
  var CSIDE = C([2.6, 1.32, 0.95], [0.2, 1.32, 1.05], 0.7, 0), CSIDE2 = C([2.7, 1.3, 1.2], [0.25, 1.3, 1.35], 0.68, 0);
  function hit(t, arm, big, o) { return Object.assign({ t: t, arm: arm, big: big }, o || {}); }
  function enHit(tr, t, big, o) { o = o || {}; var b = big || 0; tr.push([t, Object.assign({}, o.pre || E0), 'cut']);
    tr.push([t + 50, Object.assign({}, E0, { snap: 1, white: 1, back: 0.06 + b * 0.05, rot: 0.04 * (o.dir || 1), snapDir: o.dir || 1, hurt: b > 0 ? 1 : 0, lift: o.lift || 0 }, o.at || {}), 'x']);
    tr.push([t + 90, Object.assign({}, E0, { snap: 0.9, white: 0, red: 0.5, back: 0.12 + b * 0.1, rot: 0.08 * (o.dir || 1), snapDir: o.dir || 1, hurt: 1, lift: o.lift || 0 }, o.at2 || {}), 'o']);
    return tr; }
  /* ---- Ryo shots ---- */
  var SH = {};
  SH.regular = function () { return { who: 'ryo', dur: 680, label: 'regular hit',
    pose: [[0, R_GUARD], [150, R_WIND_S, 'o'], [250, R_DRIVE, 'x'], [320, R_DRIVE], [470, R_FOLLOW, 'o'], [660, R_RECOVER, 'io']],
    cam: [[0, CR0], [150, CR1, 'o'], [250, CRH, 'x'], [660, CRF, 'o']],
    en: enHit([[0, E0]], 250, 0).concat([[660, Object.assign({}, E0, { back: 0.1, hurt: 1, snap: 0.2, red: 0 }), 'o']]),
    hits: [hit(250, 'R', 0, { stop: 70 })], lines: [[0, 0], [150, 0.4], [250, 1, 'x'], [400, 0, 'o']] }; };
  SH.single = function (fin) { var tc = fin ? 640 : 500, w0 = fin ? 560 : 420;
    var s = { who: 'ryo', dur: fin ? 1600 : 1020, label: 'single',
      pose: [[0, R_GUARD], [190, R_WIND, 'o'], [w0, pose(R_WIND, { yc: 1.16, fr: [0.82, 1.15, -0.26] }), 'l'], [tc, R_DRIVE, 'x'], [tc + 110, R_DRIVE], [tc + 320, R_FOLLOW, 'o'], [tc + 500, R_RECOVER, 'io']],
      cam: [[0, CR0], [190, CRW, 'o'], [w0, CRW], [tc, CRH, 'x'], [tc + 500, CRF, 'o']],
      en: enHit([[0, E0]], tc, 1).concat([[tc + 500, Object.assign({}, E0, { back: 0.2, hurt: 1, snap: 0.3, rot: 0.06 }), 'o']]),
      hits: [hit(tc, 'R', 1, { stop: 110 })], glow: [[0, 0], [190, 0.25], [w0, fin ? 1 : 0.55, 'i'], [tc, 0.9], [tc + 120, 0, 'o']],
      lines: [[0, 0], [190, 0.5, 'o'], [w0, 0.8], [tc, 1, 'x'], [tc + 200, 0, 'o']] };
    return s; };
  SH.finHold = function () { var s = SH.single(true), tc = 640; s.label = 'finisher: hold over the shoulder';
    s.warp = { at: tc + 40, rate: 0.13 }; s.dur = tc + 40 + 1000; s.fin = 'hold';
    s.en = enHit([[0, E0]], tc, 2).concat([[tc + 260, Object.assign({}, E0, { back: 0.35, hurt: 1, snap: 1, rot: 0.15, white: 0, red: 0.6 }), 'o']]);
    s.hits[0].big = 2; s.hits[0].stop = 0; return s; };
  SH.finWhip = function () { var s = SH.single(true), tc = 640, w = tc + 70; s.label = 'finisher: whip to profile'; s.dur = 1900; s.fin = 'whip';
    s.cam = [[0, CR0], [190, CRW, 'o'], [560, CRW], [tc, CRH, 'x'], [w, CRH], [w + 110, CSIDE, 'io'], [1900, CSIDE2, 'o']];
    s.pose = s.pose.slice(0, 5).concat([[w + 110, R_FOLLOW, 'o'], [1900, pose(R_FOLLOW, { rz: 0.34, fr: [-0.1, 1.6, 1.4] }), 'o']]);
    s.en = enHit([[0, E0]], tc, 2).concat([[w, Object.assign({}, E0, { back: 0.15, hurt: 1, snap: 1, rot: 0.1, red: 0.5 })], [w + 160, Object.assign({}, E0, { back: 0.9, lift: 0.35, hurt: 1, snap: 1, rot: -0.5, red: 0.4 }), 'o'],
      [1900, Object.assign({}, E0, { back: 2.1, lift: 0.18, hurt: 1, snap: 1, rot: -1.25, red: 0 }), 'o']]);
    s.hits[0].big = 2; s.hits[0].stop = 0; s.whip = [w, w + 110]; s.lines = [[0, 0], [190, 0.5, 'o'], [560, 0.8], [tc, 1, 'x'], [w + 110, 0.2, 'o'], [1900, 0, 'o']]; return s; };
  SH.double = function () { return { who: 'ryo', dur: 980, label: 'double',
    pose: [[0, R_GUARD], [110, R_GUARD], [200, R_JAB, 'x'], [250, R_JAB], [330, R_GUARD, 'o'], [340, R_WIND_S, 'cut'], [430, pose(R_WIND_S, { yc: 0.95 }), 'l'], [500, R_DRIVE, 'x'], [600, R_DRIVE], [800, R_FOLLOW, 'o'], [960, R_RECOVER, 'io']],
    cam: [[0, CL0], [200, CLH, 'x'], [330, CLH], [340, CRW, 'cut'], [430, CRW], [500, CRH, 'x'], [960, CRF, 'o']],
    en: enHit(enHit([[0, E0]], 200, 0, { dir: -1 }).concat([[330, Object.assign({}, E0, { hurt: 0 }), 'o']]), 500, 1).concat([[960, Object.assign({}, E0, { back: 0.2, hurt: 1, snap: 0.3 }), 'o']]),
    hits: [hit(200, 'L', 0, { stop: 50 }), hit(500, 'R', 1, { stop: 100 })], glow: [[0, 0], [335, 0], [340, 0.3, 'cut'], [500, 0.6], [620, 0, 'o']], lines: [[0, 0], [200, 0.7, 'x'], [320, 0], [340, 0.5, 'cut'], [500, 1, 'x'], [700, 0, 'o']] }; };
  SH.triple = function () { return { who: 'ryo', dur: 1320, label: 'triple',
    pose: [[0, R_GUARD], [110, R_GUARD], [200, R_JAB, 'x'], [250, R_JAB], [310, R_GUARD, 'o'], [320, R_HOOK_LOAD, 'cut'], [400, R_HOOK_LOAD], [470, R_HOOK, 'x'], [540, R_HOOK], [560, R_UP_LOAD, 'cut'], [760, pose(R_UP_LOAD, { cr: 0.35 }), 'l'], [830, R_UPPER, 'x'], [960, R_UPPER], [1300, pose(R_UPPER, { cr: 0.02, fr: [0.0, 1.9, 1.1] }), 'o']],
    cam: [[0, CL0], [200, CLH, 'x'], [310, CLH], [320, CLOW, 'cut'], [470, CLOWH, 'x'], [540, CLOWH], [560, CUP0, 'cut'], [760, CUP0], [830, mix(CUP0, CUP1, 0.3), 'x'], [1300, CUP1, 'o']],
    en: (function () { var tr = enHit([[0, E0]], 200, 0, { dir: -1 }); tr.push([310, Object.assign({}, E0, { hurt: 0 }), 'o']);
      tr = enHit(tr, 470, 0, { dir: 1, at: { sq: 0.9, snap: -0.6 }, at2: { sq: 0.88, snap: -0.5 } }); tr.push([560, Object.assign({}, E0, { hurt: 1, sq: 0.9, snap: -0.4 })]);
      tr = enHit(tr, 830, 1, { pre: Object.assign({}, E0, { hurt: 1, sq: 0.9 }), at: { lift: 0.18, snap: 1, rot: -0.06 }, at2: { lift: 0.32, snap: 1, rot: -0.12 } });
      tr.push([1080, Object.assign({}, E0, { hurt: 1, lift: 0.5, snap: 1, rot: -0.2, back: 0.3 }), 'o']); tr.push([1300, Object.assign({}, E0, { hurt: 1, lift: 0.22, snap: 0.8, rot: -0.25, back: 0.42 }), 'i']); return tr; })(),
    hits: [hit(200, 'L', 0, { stop: 50 }), hit(470, 'L', 0, { stop: 70, body: 1 }), hit(830, 'R', 1, { stop: 130 })],
    glow: [[0, 0], [555, 0], [560, 0.3, 'cut'], [760, 1, 'i'], [830, 0.9], [950, 0, 'o']], lines: [[0, 0], [200, 0.7, 'x'], [310, 0], [320, 0.5, 'cut'], [470, 0.9, 'x'], [550, 0], [560, 0.4, 'cut'], [830, 1, 'x'], [1050, 0, 'o']] }; };
  /* ---------------- Aoi (iai: right hand draws from the left hip) ---------------- */
  var AYAW = 0.27, EA = Object.assign({}, E0, { x: 0.41, z: 1.5 });
  var A_CROUCH = { rx: 0, rz: 0, cr: 0.2, yh: 0.5, yc: 0.62, ln: 0.32, rl: 0, hy: -0.5, hp: 0.12, fl: [-0.18, 0.8, 0.2], fr: [-0.06, 0.88, 0.36], pl: [-0.6, -0.5, -0.4], pr: [0.6, -0.4, -0.4],
    ftl: [-0.2, 0, 0.42], ftr: [0.24, 0, -0.32], kl: [-0.3, 0, 1], kr: [0.3, 0, 1], bd: [0.3, 0.3, 1] };
  var A_SLASH = pose(A_CROUCH, { rz: 0.55, cr: 0.16, yh: -0.3, yc: -0.45, ln: 0.25, hy: 0.0, fr: [0.12, 1.22, 1.05], pr: [0.4, -0.8, -0.2], fl: [-0.32, 1.0, 0.05], bd: [0.3, 0.04, 1], ftl: [-0.18, 0, 1.0], ftr: [0.22, 0, 0.12] });
  var A_FOLLOW = pose(A_SLASH, { rz: 0.6, yc: -1.0, fr: [0.62, 1.2, 0.7], bd: [1, -0.12, -0.3] });
  var A_BACK_LOAD = pose(A_SLASH, { yc: -0.9, fr: [0.5, 1.55, 0.6], bd: [0.3, 0.9, -0.4] });
  var A_BACK = pose(A_SLASH, { rz: 0.7, yc: 0.4, yh: 0.2, fr: [-0.38, 0.95, 0.95], pr: [-0.2, -0.9, -0.3], bd: [-0.8, -0.5, 0.3], ftl: [-0.2, 0, 1.15], ftr: [0.2, 0, 0.3] });
  var A_RISE_LOAD = pose(A_BACK, { cr: 0.3, fr: [-0.28, 0.72, 0.62], bd: [-0.6, -0.6, 0.5] });
  var A_RISE = pose(A_BACK, { cr: 0.0, yc: -0.5, yh: -0.2, hp: -0.25, fr: [0.28, 1.7, 0.95], pr: [0.5, -0.8, 0], bd: [0.35, 0.9, 0.3] });
  var CAR0 = C([-0.95, 1.1, -1.05], [0.3, 1.25, 1.5], 0.74, -0.02), CAR1 = C([-0.92, 1.08, -0.92], [0.3, 1.25, 1.5], 0.78, -0.03), CARH = C([-0.85, 1.12, -0.72], [0.34, 1.3, 1.5], 0.84, -0.05);
  var CAL = C([0.75, 1.12, -0.85], [0.3, 1.3, 1.5], 0.78, 0.04), CALOW = C([-0.95, 0.68, -0.9], [0.32, 1.2, 1.5], 0.74, -0.06), CALUP = C([-0.92, 0.64, -0.8], [0.34, 2.0, 1.5], 0.76, -0.1);
  var CREV = C([0.75, 1.2, 4.7], [0.45, 1.1, 2.0], 0.82, 0), CREV2 = C([0.75, 1.17, 4.45], [0.45, 1.06, 2.0], 0.86, 0);
  var AE = function (o) { return Object.assign({}, EA, o); };
  function enHitA(tr, t, big, o) { o = o || {}; tr.push([t, o.pre || EA, 'cut']); tr.push([t + 50, AE(Object.assign({ white: 1, snap: 0.6, back: 0.05, hurt: big ? 1 : 0, snapDir: o.dir || 1 }, o.at || {})), 'x']); tr.push([t + 100, AE(Object.assign({ red: 0.5, snap: 0.5, back: 0.1, hurt: 1, snapDir: o.dir || 1 }, o.at2 || {})), 'o']); return tr; }
  SH.aSingle = function () { return { who: 'aoi', dur: 900, label: 'single',
    pose: [[0, A_CROUCH], [380, pose(A_CROUCH, { cr: 0.23 }), 'l'], [440, A_SLASH, 'x'], [520, A_SLASH], [820, A_FOLLOW, 'o']],
    drawn: [[0, 0], [395, 1, 'cut']], cam: [[0, CAR0], [380, CAR1, 'l'], [440, CARH, 'x'], [880, CARH, 'o']],
    en: enHitA([[0, EA]], 430, 1).concat([[880, AE({ hurt: 1, back: 0.16, snap: 0.2 }), 'o']]),
    hits: [hit(430, 'blade', 1, { stop: 80 })], glint: 300, lines: [[0, 0], [380, 0.6, 'l'], [440, 1, 'x'], [640, 0, 'o']] }; };
  SH.aTriple = function () { return { who: 'aoi', dur: 1180, label: 'triple',
    pose: [[0, A_CROUCH], [220, pose(A_CROUCH, { cr: 0.23 }), 'l'], [280, A_SLASH, 'x'], [360, A_SLASH], [400, A_BACK_LOAD, 'cut'], [470, A_BACK_LOAD], [540, A_BACK, 'x'], [610, A_BACK], [640, A_RISE_LOAD, 'cut'], [760, A_RISE_LOAD], [830, A_RISE, 'x'], [1160, pose(A_RISE, { fr: [0.3, 1.78, 0.85] }), 'o']],
    drawn: [[0, 0], [235, 1, 'cut']], cam: [[0, CAR0], [220, CAR1, 'l'], [280, CARH, 'x'], [360, CARH], [400, CAL, 'cut'], [540, mix(CAL, CARH, 0.15), 'x'], [610, CAL], [640, CALOW, 'cut'], [760, CALOW], [830, mix(CALOW, CALUP, 0.4), 'x'], [1160, CALUP, 'o']],
    en: (function () { var tr = enHitA([[0, EA]], 270, 0); tr = enHitA(tr, 530, 0, { dir: -1 }); tr = enHitA(tr, 820, 1, { at: { lift: 0.12, snap: 1 }, at2: { lift: 0.22, snap: 1, back: 0.2 } }); tr.push([1160, AE({ hurt: 1, lift: 0.08, back: 0.3, snap: 0.6, rot: -0.12 }), 'o']); return tr; })(),
    hits: [hit(270, 'blade', 0, { stop: 50 }), hit(530, 'blade', 0, { stop: 60 }), hit(820, 'blade', 1, { stop: 110 })],
    lines: [[0, 0], [220, 0.5], [280, 0.9, 'x'], [360, 0], [400, 0.5, 'cut'], [540, 0.9, 'x'], [620, 0], [640, 0.5, 'cut'], [830, 1, 'x'], [1000, 0, 'o']] }; };
  SH.aFin = function () { var tc = 500; var PASS = pose(A_SLASH, { rx: -0.45, rz: 2.45, cr: 0.24, yc: -0.35, yh: -0.3, ln: 0.25, hy: 0.15, fr: [0.15, 1.05, 2.75], bd: [0.85, -0.25, -0.45], fl: [-0.75, 0.95, 2.35], ftl: [-0.6, 0, 2.85], ftr: [-0.25, 0, 2.05], kl: [-0.3, 0, 1], kr: [0.3, 0, 1] });
    var SHEATH = pose(PASS, { cr: 0.2, ln: 0.2, fr: [-0.42, 0.9, 2.6], bd: [-0.1, 0.4, -0.9], fl: [-0.62, 0.82, 2.55] });
    return { who: 'aoi', dur: 1950, label: 'finisher: pass-through', fin: 'pass',
      pose: [[0, A_CROUCH], [460, pose(A_CROUCH, { cr: 0.24 }), 'l'], [tc, pose(A_SLASH, { rx: -0.25, rz: 1.2 }), 'x'], [560, PASS, 'o'], [1350, PASS, 'l'], [1500, SHEATH, 'io'], [1950, SHEATH]],
      drawn: [[0, 0], [470, 1, 'cut'], [1480, 0, 'cut']], cam: [[0, CAR0], [460, CAR1, 'l'], [tc, CARH, 'x'], [560, CARH], [570, CREV, 'cut'], [1950, CREV2, 'l']],
      en: [[0, EA], [tc, EA, 'cut'], [tc + 50, AE({ white: 1, snap: 0.4 }), 'x'], [570, AE({ sil: 1, white: 0, flip: 1 }), 'cut'], [1480, AE({ sil: 1, flip: 1, rot: 0.03 })], [1560, AE({ sil: 1, flip: 1, rot: 0.05, white: 0.9, lift: -0.02 }), 'x'],
        [1950, AE({ sil: 1, flip: 1, rot: -1.25, back: -0.3, lift: -0.05, white: 0 }), 'i']],
      hits: [hit(tc, 'blade', 2, { stop: 0, pass: 1 })], sheath: 1480, lines: [[0, 0], [460, 0.8, 'l'], [tc, 1, 'x'], [560, 0], [1480, 0.6, 'x'], [1700, 0, 'o']], swing: [[0, 0], [560, 0.25, 'o'], [1950, -0.05, 'io']], flare: [[0, 0], [tc, 1, 'x'], [1400, 0.2, 'o']] }; };
  SH.aDouble = function () { var s = SH.aTriple(); s.dur = 760; s.label = 'double'; s.hits = s.hits.slice(0, 2); s.cam = s.cam.slice(0, 9).concat([[760, CAL, 'o']]); s.pose = s.pose.slice(0, 8).concat([[760, A_BACK, 'o']]); return s; };
  /* ---------------- FX ---------------- */
  function speedLines(g, cx, cy, a, W, H, sd, horiz) { if (a <= 0.01) return; var R = seed(sd); g.save(); g.fillStyle = 'rgba(20,14,30,' + 0.55 * a + ')';
    for (var i = 0; i < 46; i++) { if (horiz) { var y = R() * H, w = 1 + R() * 3, x0 = R() * W * 0.4; g.fillRect(x0, y, W * (0.4 + R() * 0.5) * a, w); continue; }
      var an = R() * 2 * PI, r0 = (0.32 + R() * 0.25) * H * (1.15 - a * 0.35), r1 = H * 1.1, w2 = 0.004 + R() * 0.012;
      g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); g.lineTo(cx + Math.cos(an - w2) * r1, cy + Math.sin(an - w2) * r1); g.lineTo(cx + Math.cos(an + w2) * r1, cy + Math.sin(an + w2) * r1); g.closePath(); g.fill(); } g.restore(); }
  /* the radial fox-fire ink burst: flame tongues + ink rim + splatter, sized by the hit tier */
  function burst(g, x, y, dt, big, sd, col) { if (dt < 0 || dt > 420) return; var u = Math.min(1, dt / 70), fade = dt < 200 ? 1 : 1 - (dt - 200) / 220, R = seed(sd), n = 12 + big * 3, rad = (70 + big * 38) * (0.35 + 0.65 * Lb.EZ.o(u));
    var c1 = col ? col[0] : '#ff6a2a', c2 = col ? col[1] : '#ffb040', c3 = col ? col[2] : '#fff1c8';
    g.save(); g.globalAlpha = Math.max(0, fade);
    function star(r, inner, fill) { g.beginPath(); for (var i = 0; i < n; i++) { var a = (i / n) * 2 * PI + sd, a2 = a + PI / n, L = r * (0.75 + R() * 0.5); var bx = x + Math.cos(a) * r * inner, by = y + Math.sin(a) * r * inner;
      if (i === 0) g.moveTo(bx, by); else g.lineTo(bx, by); g.quadraticCurveTo(x + Math.cos(a + 0.12) * L * 0.8, y + Math.sin(a + 0.12) * L * 0.8, x + Math.cos(a2 - 0.05) * L, y + Math.sin(a2 - 0.05) * L); } g.closePath(); g.fillStyle = fill; g.fill(); }
    star(rad, 0.42, c1); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); R = seed(sd); star(rad * 0.7, 0.45, c2); R = seed(sd + 1); star(rad * 0.38, 0.5, c3);
    /* ink splatter dots */
    R = seed(sd + 7); g.fillStyle = INK; for (var i = 0; i < 9 + big * 4; i++) { var a = R() * 2 * PI, d = rad * (1.0 + R() * 0.7) * (0.6 + 0.6 * u), s = 2 + R() * 4; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * (1 - dt / 520), 0, 2 * PI); g.fill(); }
    g.restore(); }
  /* small spray off the face (sweat / spit), flying away from the punch */
  function spray(g, x, y, dt, dir, big, sd) { if (dt < 0 || dt > 520) return; var R = seed(sd + 3), tt = dt / 1000; g.save(); g.fillStyle = 'rgba(235,245,255,.9)'; g.strokeStyle = INK; g.lineWidth = 1.2;
    for (var i = 0; i < 8 + big * 5; i++) { var vx = (R() - 0.5) * 520 + dir[0] * 260, vy = -R() * 420 - 80 + dir[1] * 200, px = x + vx * tt, py = y + vy * tt + 900 * tt * tt, r = (2 + R() * 3) * (1 - dt / 600);
      g.beginPath(); g.ellipse(px, py, r * 1.4, r, Math.atan2(vy + 1800 * tt, vx), 0, 2 * PI); g.fill(); g.stroke(); } g.restore(); }
  function slashArc(g, pts, a, col) { if (pts.length < 2 || a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (var i = 1; i < pts.length; i++) { var p0 = pts[i - 1], p1 = pts[i], w = 2 + 10 * i / pts.length; g.strokeStyle = 'rgba(' + col + ',' + a * i / pts.length + ')'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); }
    g.restore(); }
  function lineOfLight(g, x, y, ang, dt, W) { if (dt < 0 || dt > 320) return; var u = Math.min(1, dt / 50), a = dt < 120 ? 1 : 1 - (dt - 120) / 200; g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
    var L = W * 1.6 * u; g.fillStyle = 'rgba(160,245,255,' + 0.5 * a + ')'; g.fillRect(-L / 2, -5, L, 10); g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(-L / 2, -1.5, L, 3); g.restore(); }
  /* ---------------- render one frame ---------------- */
  var BG = null;
  function setBackdrop(c) { BG = c; }
  function warpT(s, t) { return s.warp && t > s.warp.at ? s.warp.at + (t - s.warp.at) * s.warp.rate : t; }
  function solveAt(s, t) { var p = sample(s.pose, t); return Lb.solve(p, s.who === 'aoi' ? { s: 0.94, sw: 0.155, tor: 0.44, yaw: AYAW } : { yaw: RYAW }); }
  function render(g, s, tReal, imgs, W, H) {
    Lb.setWH(W, H); var t = warpT(s, tReal), camv = sample(s.cam, t), B = Lb.cam(camv);
    /* shake: decays after each hit */
    var sx = 0, sy = 0; (s.hits || []).forEach(function (h, i) { var dt = t - h.t; if (dt >= 0 && dt < 420) { var A = (6 + h.big * 7) * Math.exp(-dt / 110); sx += Math.sin(dt * 0.11 + i) * A; sy += Math.cos(dt * 0.13 + i) * A * 0.7; } });
    g.save(); g.fillStyle = '#0c0b14'; g.fillRect(0, 0, W, H); g.translate(sx, sy);
    /* backdrop: the current battle stage, blurred and darkened, panned with the camera */
    if (BG) { var yaw = Math.atan2(B.f[0], B.f[2]), pit = Math.asin(clamp(B.f[1], -1, 1)), sc = 1.7, bw = W * sc, bh = H * sc; g.save(); g.translate(W / 2, H / 2); g.rotate(B.roll * 0.6);
      if (Math.cos(yaw) < 0) g.scale(-1, 1); var ox = clamp(-Math.sin(yaw) * W * 0.9, -(bw - W) / 2 + 30, (bw - W) / 2 - 30), oy = clamp(pit * H * 0.6 - H * 0.05, -(bh - H) / 2 + 30, (bh - H) / 2 - 30); g.drawImage(BG, -bw / 2 + ox, -bh / 2 + oy, bw, bh); g.restore(); g.fillStyle = 'rgba(10,8,22,.38)'; g.fillRect(-20, -20, W + 40, H + 40); }
    var vg = g.createRadialGradient(W / 2, H * 0.42, H * 0.2, W / 2, H * 0.45, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,2,10,.6)'); g.fillStyle = vg; g.fillRect(-20, -20, W + 40, H + 40);
    var ln = sample(s.lines, t) || 0, en = Object.assign({}, sample(s.en, t)), J = solveAt(s, t), drawn = s.drawn ? sample(s.drawn, t) >= 0.5 : false;
    var eFeet = Lb.P(B, [en.x, 0, en.z + (en.back || 0)]), cPel = Lb.P(B, J.pel), faceP = Lb.P(B, [en.x, 1.6, en.z]);
    if (ln > 0.01) speedLines(g, faceP.x, faceP.y, ln, W, H, 11 + Math.floor(t / 70), s.whip && t > s.whip[0]);
    var glow = s.glow ? { side: 'R', a: sample(s.glow, t), t: tReal } : null, ER = null;
    function drawE() { ER = CH.drawEnemy(g, B, en, imgs); }
    function drawC() { if (s.who === 'aoi') CH.drawAoi(g, B, J, { drawn: drawn, swing: s.swing ? sample(s.swing, t) : 0.05, flare: s.flare ? sample(s.flare, t) : 0 }); else CH.drawRyo(g, B, J, glow); }
    if (eFeet.z > cPel.z) { drawE(); drawC(); } else { drawC(); drawE(); }
    /* blade trail */
    if (s.who === 'aoi' && drawn) { var pts = []; for (var q = 6; q >= 0; q--) { var tq = t - q * 14; if (tq < 0) continue; var Jq = solveAt(s, tq), bd = Jq.bd; if (!bd) continue; var tip = add(Jq.fiR, mul(bd, 0.85 * Jq.S)); pts.push(Lb.P(B, tip)); }
      var sp = pts.length > 1 ? Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) : 0; if (sp > 40) slashArc(g, pts, Math.min(1, sp / 200), '190,250,255'); }
    if (s.who === 'aoi' && s.glint && t > s.glint - 60 && t < s.glint + 120) { var Jg = J, mth = add(Jg.pel, add(mul(Jg.lh, -0.15 * Jg.S), mul(Jg.fh, 0.13 * Jg.S))), Gp = Lb.P(B, mth), ga = 1 - Math.abs(t - s.glint) / 120; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,' + ga + ')';
      g.beginPath(); for (var k2 = 0; k2 < 4; k2++) { var a2 = k2 * PI / 2; g.moveTo(Gp.x, Gp.y); g.lineTo(Gp.x + Math.cos(a2 + 0.2) * 3, Gp.y + Math.sin(a2 + 0.2) * 3); g.lineTo(Gp.x + Math.cos(a2) * 22 * ga, Gp.y + Math.sin(a2) * 22 * ga); g.lineTo(Gp.x + Math.cos(a2 - 0.2) * 3, Gp.y + Math.sin(a2 - 0.2) * 3); } g.fill(); g.restore(); }
    /* contact FX */
    if (!root.OTS_NOFX) (s.hits || []).forEach(function (h, i) { var dt = t - h.t; if (dt < 0 || dt > 560) return; var Jh = solveAt(s, h.t), cp, dir = [0, -1];
      if (h.arm === 'blade') { var e2 = sample(s.en, h.t); cp = Lb.P(B, [e2.x, h.pass ? 1.25 : 1.3, e2.z]); } else { var e3 = sample(s.en, h.t); var fist = h.arm === 'R' ? Jh.fiR : Jh.fiL; cp = Lb.P(B, h.body ? [e3.x, 1.12, e3.z - 0.1] : [e3.x, 1.58, e3.z - 0.1]); var fp = Lb.P(B, fist); cp = { x: (cp.x + fp.x) / 2, y: (cp.y + fp.y) / 2 }; dir = [cp.x - W / 2, cp.y - H / 2]; var dl = Math.hypot(dir[0], dir[1]) || 1; dir = [dir[0] / dl, dir[1] / dl]; }
      if (h.arm === 'blade') { lineOfLight(g, cp.x, cp.y, h.pass ? 0.05 : (i % 2 ? 0.5 : -0.25), dt, W); burst(g, cp.x, cp.y, dt, h.big, 3 + i, ['#3fc8e8', '#9ff3ff', '#ffffff']); }
      else { burst(g, cp.x, cp.y, dt, h.big, 5 + i * 3); spray(g, cp.x, cp.y - 10, dt, dir, h.big, 9 + i); } });
    g.restore();
    /* white frame on contact */
    if (!root.OTS_NOFX) (s.hits || []).forEach(function (h) { var dt = t - h.t; if (dt >= 0 && dt < 45) { g.fillStyle = 'rgba(255,255,255,' + (h.big >= 1 ? 0.92 : 0.7) + ')'; g.fillRect(0, 0, W, H); } });
    if (s.sheath && t >= s.sheath && t < s.sheath + 60) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); }
    if (s.warp && tReal > s.warp.at) { var wa = Math.min(1, (tReal - s.warp.at) / 300); g.fillStyle = 'rgba(255,120,40,' + 0.12 * wa + ')'; g.fillRect(0, 0, W, H); }
    /* letterbox */
    var lb = H * 0.065; g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb);
  }
  root.OTS_SH = { SH: SH, render: render, setBackdrop: setBackdrop, solveAt: solveAt, warpT: warpT };
})(typeof window !== 'undefined' ? window : this);
