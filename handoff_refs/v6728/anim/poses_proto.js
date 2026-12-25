window.PROTO = {
  ryoWalkLive: function(i,n,r){ return RA.ryoWalk((i+2)%8, 8, r); },
  ryoJogLive: function(i,n,r){ return RA.ryoRun(i, 12, r); },
  aoiWalkLive: function(i,n,r){ return RA.aoiWalk((i+2)%8, 8, r); },
  aoiJogLive: function(i,n,r){ return RA.aoiRun(i, 8, r); }
};
/* ---------- Aoi Fifteen-style walk ---------- */
function cp(o){ return JSON.parse(JSON.stringify(o)); }
/* key poses, side view. legs: [front-of-stride leg, trailing leg] as {t,k,f}. phase: which leg is forward */
var FW = window.FW = {
  lean: 0.14,
  keys: [
    /* F1 contact: front leg reaching forward, heel down; trailing leg back, knee soft, heel lifted */
    { front:{t:0.40,k:0.10,f:0.05}, trail:{t:-0.34,k:0.62,f:-0.55}, bob:0 },
    /* F3: body over the front leg, trailing leg bent softly back, heel lifted high */
    { front:{t:0.10,k:0.22,f:0.0}, trail:{t:-0.30,k:1.05,f:-0.75}, bob:1.5 },
    /* F5 opposite contact */
    { front:{t:0.40,k:0.10,f:0.05}, trail:{t:-0.34,k:0.62,f:-0.55}, bob:0 },
    /* F7 opposite trailing lift */
    { front:{t:0.10,k:0.22,f:0.0}, trail:{t:-0.30,k:1.05,f:-0.75}, bob:1.5 }
  ],
  saya: { she:[-13, 9, 11], sts:[-13, 5, 4], st:[-14, 3, -50] }
};
PROTO.aoiFifteen = function(i, n, r, C){
  var key = FW.keys[i % 4], swap = (i % 4) >= 2, P = RA.base();
  var A = cp(key.front), B = cp(key.trail); A.s = 0.03; B.s = 0.03;
  /* leg L forward on first half, leg R forward on second half */
  if (!swap) { P.leg.L = A; P.leg.R = B; } else { P.leg.R = A; P.leg.L = B; }
  P.lean = FW.lean; P.nodN = -FW.lean + 0.02; P.tilt = 0;
  P.she = FW.saya.she; P.sts = FW.saya.sts; P.st = FW.saya.st;
  /* left hand on the upper sheath near the guard */
  P.arm.L = { a: 0.1, b: 0.8, s: 0.1, ik: [-14, 4, 7], pole: [-1, -0.3, -0.6] };
  /* right hand lowered and ready, small counter-swing */
  var sw = swap ? -1 : 1;
  P.arm.R = { a: -0.12 * sw + 0.02, b: 0.30, s: 0.12, s2: 0.02 };
  P.pony = 0.2; P.coat = { dz: -5, dx: 2, fl: 2, ph: 0 };
  if (C && C.tune) { Object.assign(P, C.tune.P || {}); if (C.tune.lean != null) { P.lean = C.tune.lean; P.nodN = -P.lean + 0.02; } }
  return P;
};
PROTO.aoiTune = function(i, n, r, C){
  var P = RA.base(), T = C.tune;
  P.leg.L = Object.assign({s:0.03}, T.L); P.leg.R = Object.assign({s:0.03}, T.R);
  P.lean = T.lean != null ? T.lean : 0.14; P.nodN = -P.lean + 0.02;
  P.she = FW.saya.she; P.sts = FW.saya.sts; P.st = FW.saya.st;
  P.arm.L = { a: 0.1, b: 0.8, s: 0.1, ik: [-14, 4, 7], pole: [-1, -0.3, -0.6] };
  P.arm.R = { a: 0.02, b: 0.30, s: 0.12, s2: 0.02 };
  P.coat = { dz: -5, dx: 2, fl: 2, ph: 0 };
  return P;
};
/* key poses picked from the tuning renders: contact (Fifteen F1/F5) and trailing bent-knee lift (Fifteen F3/F7) */
FW.K = {
  contact: { front:{t:0.34,k:0.06,f:-0.10}, trail:{t:-0.30,k:0.45,f:1.8}, lean:0.21 },
  lift:    { front:{t:0.18,k:0.12,f:0.0},  trail:{t:-0.38,k:0.70,f:1.4}, lean:0.22 }
};
PROTO.aoiFifteenKey = function(i, n, r, C){
  var key = (i % 2 === 0) ? FW.K.contact : FW.K.lift, swap = i >= 2, P = RA.base();
  var A = cp(key.front), B = cp(key.trail); A.s = 0.03; B.s = 0.03;
  if (!swap) { P.leg.L = A; P.leg.R = B; } else { P.leg.R = A; P.leg.L = B; }
  P.lean = key.lean; P.nodN = -P.lean * 0.75; P.tilt = 0;
  P.she = FW.saya.she; P.sts = FW.saya.sts; P.st = FW.saya.st;
  P.arm.L = { a: 0.1, b: 0.8, s: 0.1, ik: [-14, 4, 7], pole: [-1, -0.3, -0.6] };
  var sw = swap ? -1 : 1;
  P.arm.R = { a: -0.10 * sw - 0.04, b: 0.28, s: 0.14, s2: 0.02 };
  P.pony = 0.25 * (swap ? -1 : 1); P.coat = { dz: -5, dx: 2 * sw, fl: 2, ph: 0 };
  return P;
};
function lerp(a,b,u){ return a + (b-a)*u; }
function lerpObj(a,b,u){ var o={}; var ks={}; Object.keys(a||{}).forEach(function(k){ks[k]=1;}); Object.keys(b||{}).forEach(function(k){ks[k]=1;});
  Object.keys(ks).forEach(function(k){ var x=a?a[k]:undefined, y=b?b[k]:undefined; if(typeof x==='number' && typeof y==='number') o[k]=lerp(x,y,u); else o[k]= (u<0.5? (x!==undefined?x:y) : (y!==undefined?y:x)); }); return o; }
function blendPose(A, B, u){ var P = cp(u < 0.5 ? A : B);
  ['L','R'].forEach(function(sd){ P.leg[sd] = lerpObj(A.leg[sd], B.leg[sd], u); P.arm[sd] = lerpObj(A.arm[sd], B.arm[sd], u); });
  ['lean','nod','nodN','tilt','px','air','pony','ponyB'].forEach(function(k){ if (typeof A[k]==='number' || typeof B[k]==='number') P[k] = lerp(A[k]||0, B[k]||0, u); });
  if (A.coat && B.coat) P.coat = lerpObj(A.coat, B.coat, u);
  return P; }
/* ---------- Ryo: 2 launch frames + 12 Kyo run frames ---------- */
PROTO.ryoLaunchRun = function(i, n, r, C){
  if (i >= 2) return RA.ryoRun(i - 2, 12, r);
  var W = RA.ryoWalk(2, 8, r); /* walk contact frame, upright, hands in pockets */
  var R0 = RA.ryoRun(0, 12, r);
  var side = (r === 1 || r === 2);
  var P;
  if (i === 0) { /* L1: ~8 deg, first push-off, hands leaving the pockets */
    P = blendPose(W, R0, 0.38); P.lean = 0.14; delete P.pocket;
    P.fist = { L: 0, R: 0 };
  } else { /* L2: ~16 deg, trailing foot pushing off, arms coming up into the Kyo pump */
    P = blendPose(W, R0, 0.72); P.lean = 0.28;
    P.fist = { L: 1, R: 1 };
  }
  if (P.nodN == null) P.nodN = -P.lean * 0.6;
  return P;
};
/* ---------- Aoi: 2 launch frames + 12 Hibiki katana run frames ---------- */
var AQ12 = { D: 0.37, t0: 0.66, t1: -0.74, k0: 0.2, kc: 0.2, k1: 0.55, kh: 1.95, kp: 1.4, tb: 0.85, sp: 0.04 };
PROTO.aoiHibiki = function(u, r){
  var P = RA.aoiRun(0, 8, r); var p = u * Math.PI * 2;
  P = cp(P);
  P.leg.L = RA_runLeg(u); P.leg.R = RA_runLeg(u + 0.5);
  var side = (r === 1 || r === 2);
  P.lean = (side ? 0.74 : 0.64) + 0.02 * Math.cos(2 * p);
  P.nodN = -P.lean + 0.10;
  P.tilt = 0.02 * Math.sin(p);
  /* katana held nearly horizontal back across the hip, like Hibiki */
  P.she = [-13, 8, 11]; P.sts = [-13, 6, 5]; P.st = [-14, 7, -52];
  if (side) {
    P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-13.5, 5.0, 7.0], pole: [-0.9, -0.2, -0.8] };
    P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-12.0, 8.5, 10.5], pole: [0.8, -0.3, -0.6] };
  } else {
    P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-19, 1.5, 3.5], pole: [-1, 0.1, -0.5] };
    P.arm.R = { a: 0.4, b: 1.0, s: 0.1, ik: [-13.5, 7.0, 10.5], pole: [0.6, -1, 0.1] };
  }
  P.fist = { L: 1, R: 1 }; P.grip = ['R'];
  P.ponyB = 1.35 + 0.18 * Math.sin(2 * p + 0.6);
  P.coat = { dz: -18, dx: 4 * Math.sin(p), fl: 8 + 3 * Math.cos(2 * p), ph: p * 2, hy: 4 };
  if (r === 3) aoiBackArms(P, Math.round(u * 12) % 12);
  var m = (u * 12) % 6;
  P.air = 5 * Math.sin(Math.PI * Math.max(0, Math.min(1, (m - 2.96) / 1.04)));
  return P;
};
/* runLeg is private inside ra.js; replicate it */
function smp(w){ w = Math.max(0, Math.min(1, w)); return w*w*(3-2*w); }
function RA_runLeg(u){ var Q = AQ12; u = ((u % 1) + 1) % 1; var D = Q.D, t, k, fa, w;
  if (u < D) { var s = u / D; t = Q.t0 - (Q.t0 - Q.t1) * s; k = Q.k0 + Q.kc * Math.sin(Math.PI * Math.min(1, s * 0.95)) + (Q.k1 - Q.k0) * s * s * s; fa = -0.1 + 0.62 * s * s * s; }
  else { w = (u - D) / (1 - D); t = Q.t1 + (Q.t0 - Q.t1) * smp(w) + Q.tb * Math.pow(Math.sin(Math.PI * w), 1.3);
    k = w < 0.3 ? Q.k1 + (Q.kh - Q.k1) * smp(w / 0.3) : w < 0.7 ? Q.kh - (Q.kh - Q.kp) * smp((w - 0.3) / 0.4) : Q.kp - (Q.kp - Q.k0) * smp((w - 0.7) / 0.3);
    fa = 0.42 * (1 - smp(w * 1.15)) - 0.1 * smp(w); }
  return { t: t, k: k, s: Q.sp, f: fa - (t - k) * 0.25 }; }
PROTO.aoiHibikiLaunchRun = function(i, n, r, C){
  if (i >= 2) return PROTO.aoiHibiki((i - 2) / 12, r);
  var W = RA.aoiWalk(2, 8, r);
  var R0 = PROTO.aoiHibiki(0, r);
  var P;
  if (i === 0) { P = blendPose(W, R0, 0.36); P.lean = 0.14; }
  else { P = blendPose(W, R0, 0.70); P.lean = 0.30; }
  P.nodN = -P.lean * 0.7;
  /* sheath moves from the walk's down-angled carry toward the horizontal run carry */
  var u = i === 0 ? 0.4 : 0.75;
  P.she = [-13, 9, 11]; P.sts = [-13, 6, 5];
  P.st = lerp3([-14, -40, -38], [-14, 7, -52], u);
  P.arm.L = cp(R0.arm.L); P.arm.R = i === 0 ? lerpObj(W.arm.R, R0.arm.R, 0.4) : cp(R0.arm.R);
  if (i === 0) { delete P.arm.R.ik; }
  P.ponyB = i === 0 ? 0.4 : 0.9;
  if (r === 3) aoiBackArms(P, i - 2);
  return P;
};
/* GG: UP (back) view - left arm stays at her left side on the left-hip saya; right arm pumps at her RIGHT side (never across her back to the hilt) */
function aoiBackArms(P, f) {
  var sw = f < 0 ? 0.3 : Math.cos(f / 12 * Math.PI * 2);
  P.arm.L = { a: 0.2, b: 1.0, s: 0.1, ik: [-19, 1.5, 3.5], pole: [-1, 0.1, -0.5] };
  delete P.arm.R.ik;
  P.arm.R = { a: -0.25 - 0.45 * sw, b: 1.25 - 0.15 * sw, s: 0.22, s2: 0.06 };
}
function lerp3(a,b,u){ return [lerp(a[0],b[0],u), lerp(a[1],b[1],u), lerp(a[2],b[2],u)]; }

/* ---------- Aoi: 2B-style travel walk + Mitsuru-style poised walk (side, real ra.js rig) ---------- */
var SAYA = { she: [-13, 9, 11], sts: [-13, 5, 4], st: [-14, 3, -50] };
function aoiSwordWalk(P, lean, sw, opt) {
  P.lean = lean; P.nodN = -lean * 0.8; P.tilt = 0;
  P.she = SAYA.she; P.sts = SAYA.sts; P.st = SAYA.st;
  P.arm.L = { a: 0.1, b: 0.8, s: 0.1, ik: [-14, 4, 7], pole: [-1, -0.3, -0.6] };
  P.arm.R = { a: (opt && opt.rArm != null ? opt.rArm : -0.10 * sw), b: (opt && opt.rB != null ? opt.rB : 0.28), s: 0.12, s2: 0.02 };
  P.pony = 0.18 * sw; P.coat = { dz: -5, dx: 2 * sw, fl: 2, ph: 0 };
  return P;
}
/* Option A: 2B travel walk. frames: contact, push-off, trailing bent-knee lift, forward knee sweep */
var A2B = [
  { F: { t: 0.46, k: 0.06, f: -0.18 }, B: { t: -0.40, k: 0.30, f: 0.55 }, bob: 0, sw: 1 },
  { F: { t: 0.14, k: 0.10, f: 0.0 }, B: { t: -0.36, k: 0.40, f: 1.30 }, bob: 0, sw: 0.5 },
  { F: { t: 0.00, k: 0.06, f: 0.0 }, B: { t: -0.15, k: 0.75, f: 0.8 }, bob: 0.5, sw: -0.2 },
  { F: { t: -0.15, k: 0.10, f: 0.30 }, B: { t: 0.55, k: 1.10, f: 0.20 }, bob: 1, sw: -1 }
];
PROTO.aoi2B = function (i, n, r, C) {
  var K = (C && C.K) || A2B, key = K[i % 4], P = RA.base();
  var fwd = cp(key.F), swl = cp(key.B); fwd.s = 0.03; swl.s = 0.03;
  /* alternate which leg leads: frames 0-1 leg L leading, but the 4 keys are one half-cycle; show L leading throughout for readability unless C.alt */
  P.leg.L = fwd; P.leg.R = swl;
  if (key.bob) P.py = -key.bob;
  return aoiSwordWalk(P, 0.09, key.sw, { rArm: -0.16 * key.sw - 0.02 });
};
/* Option B: Mitsuru poised walk: contact, passing, opposite contact, opposite passing */
PROTO.aoiMitsuru = function (i, n, r, C) {
  var P = RA.base(), j = i % 4;
  var contact = { F: { t: 0.30, k: 0.05, f: -0.12 }, B: { t: -0.27, k: 0.22, f: 0.45 } };
  var passing = { F: { t: 0.00, k: 0.04, f: 0.0 }, B: { t: -0.12, k: 0.72, f: 0.7 } };
  var key = (j % 2 === 0) ? contact : passing;
  var A = cp(key.F), B = cp(key.B); A.s = 0.03; B.s = 0.03;
  if (j < 2) { P.leg.L = A; P.leg.R = B; } else { P.leg.R = A; P.leg.L = B; }
  if (j % 2 === 1) P.py = -1.5;
  return aoiSwordWalk(P, 0.045, (j < 2 ? 1 : -1) * (j % 2 ? 0.3 : 1), { rArm: -0.05 * (j < 2 ? 1 : -1), rB: 0.22 });
};
PROTO.aoiTune2 = function (i, n, r, C) {
  var P = RA.base(); P.leg.L = Object.assign({ s: 0.03 }, C.L); P.leg.R = Object.assign({ s: 0.03 }, C.R);
  return aoiSwordWalk(P, C.lean != null ? C.lean : 0.09, 1, {});
};

/* GG: Aoi 12-frame 2B-style side walk. 6 frames per half-cycle across the 4 keys, then legs swap. */
function lerpLeg(a, b, u) { var o = {}; ['t','k','f','s'].forEach(function (kk) { var va = a[kk] || 0, vb = b[kk] || 0; o[kk] = va + (vb - va) * u; }); return o; }
PROTO.aoi2B12 = function (i, n, r, C) {
  var f = ((i % 12) + 12) % 12, half = f >= 6, j = f % 6;
  var pos = j * 4 / 6, k0 = Math.floor(pos), u = pos - k0;
  var A = A2B[k0 % 4], B = A2B[(k0 + 1) % 4];
  var P = RA.base();
  var fwd = lerpLeg(A.F, B.F, u), swl = lerpLeg(A.B, B.B, u);
  if (!half) { P.leg.L = fwd; P.leg.R = swl; } else { P.leg.R = fwd; P.leg.L = swl; }
  var bob = A.bob + (B.bob - A.bob) * u; if (bob) P.py = -bob;
  var sw = A.sw + (B.sw - A.sw) * u;
  aoiSwordWalk(P, 0.09, sw, { rArm: -0.16 * sw - 0.02 });
  if (r === 1) { P.swordZ = 60; P.armZ = { L: 55 }; } /* left-facing: left-hip katana + left arm in foreground */
  return P;
};
