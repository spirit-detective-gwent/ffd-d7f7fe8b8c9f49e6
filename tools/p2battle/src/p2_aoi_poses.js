/* painted2 AOI poses + build (shared by the board engine, the standing/field figure and the dev renders). One build everywhere.
 * Local rig coords (OTS_LIB.solve): x = her right, y up, z toward the foe. Iai: the katana rides the LEFT hip, drawn right-handed. */
(function (root) {
  var Lb = root.OTS_LIB;
  function pose(b, o) { var p = JSON.parse(JSON.stringify(b)); for (var k in o) p[k] = o[k]; return p; }
  function rotY(v, a) { var c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
  function A(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function N(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  /* the sheathed hilt grip + scabbard mouth in local (pre-scale) coords, mirroring P2_AOIFIG.katana() */
  function hiltLocal(p) { var pel = [p.rx || 0, 0.95 - p.cr, p.rz || 0], up = [Math.sin(p.rl || 0), Math.cos(p.ln) * Math.cos(p.rl || 0), Math.sin(p.ln)], lh = rotY([1, 0, 0], p.yh), fh = rotY([0, 0, 1], p.yh);
    var mouth = A(A(A(pel, lh, -0.15), up, 0.03), fh, 0.12), hDir = N(A(A(A([0, 0, 0], fh, 0.85), up, 0.35), lh, 0.25)), sk = Math.max(0, Math.min(1, (p.cr - 0.1) / 0.25)), sDir = N(A(A(A([0, 0, 0], fh, -0.8 - 0.15 * sk), [0, 1, 0], -0.56 + 0.42 * sk), lh, -0.1)); /* deeper crouch: the scabbard tips back (saya-biki) instead of hitting the floor */
    return { mouth: mouth, grip: A(mouth, hDir, 0.12), pommel: A(mouth, hDir, 0.22), saya: A(mouth, sDir, 0.07) }; }
  /* hands on the katana: r = 'grip' | 'pommel', l = 'saya' (thumb on the tsuba) */
  /* left hand on the scabbard: the elbow tucks BACK (toward the camera behind her) so the arm overlaps her back instead of leaving an
     akimbo see-through gap between arm and waist */
  function onKatana(p, r, l) { var h = hiltLocal(p); if (r) p.fr = h[r]; if (l) { p.fl = h[l]; if (l === 'saya') p.pl = [-0.35, -0.55, -0.75]; } return p; }
  var KSA = root.P2_AOI_SCALE || (root.P2_AOI_SCALE = 0.77);
  var BUILD = { yaw: 0.27, tor: 0.42, sw: 0.14, ua: 0.26, fa: 0.27, s: KSA }, BUILD_CU = { yaw: 0.27, tor: 0.42, sw: 0.14, ua: 0.26, fa: 0.27, s: 0.94 };
  var BASE = { rx: 0, rz: 0, cr: 0.08, yh: 0.3, yc: 0.38, ln: 0.1, rl: 0, hy: -0.2, hp: 0.06, fl: [-0.2, 1.0, 0.25], fr: [0.2, 1.0, 0.2], pl: [-0.6, -0.6, -0.2], pr: [0.6, -0.6, -0.2],
    ftl: [-0.27, 0, 0.27], ftr: [0.22, 0, -0.26], kl: [-0.3, 0, 1], kr: [0.3, 0, 1] };
  /* FIELD GUARD: iai ready crouch (the prototype's A_CROUCH, softened): right hand on the hilt, left thumb on the tsuba, weight forward */
  var GUARD = onKatana(pose(BASE, { cr: 0.15, ln: 0.22, yh: 0.42, yc: 0.5, hy: -0.4, hp: 0.1, pl: [-0.7, -0.5, -0.3], pr: [0.7, -0.4, -0.5], ftl: [-0.32, 0, 0.36], ftr: [0.26, 0, -0.32] }), 'grip', 'saya');
  /* RELAXED IDLE (after 5 s): stands tall, weight on the right leg, both hands resting at the left hip on the sheathed katana (left on the
     scabbard mouth, right palm on the pommel), chin a touch down. Calm, "calculating". */
  var IDLE = onKatana(pose(BASE, { cr: 0.035, rx: 0.035, ln: 0.03, rl: -0.05, yh: 0.18, yc: 0.26, hy: -0.32, hp: 0.1, pl: [-0.8, -0.4, -0.4], pr: [0.6, -0.5, -0.6], ftl: [-0.29, 0, 0.12], ftr: [0.18, 0, -0.08], kl: [-0.35, 0, 1], kr: [0.15, 0, 1] }), 'pommel', 'saya');
  var IDLE2 = onKatana(pose(IDLE, { cr: 0.045, ln: 0.045, rl: -0.06, hp: 0.12 }), 'pommel', 'saya');
  /* HURT: doubled over, both hands holding her stomach */
  var HURT = pose(BASE, { cr: 0.3, ln: 0.86, rl: 0.05, yh: 0.2, yc: 0.28, hy: 0.0, hp: 0.5, fl: [-0.04, 0.84, 0.3], fr: [0.07, 0.8, 0.31], pl: [-0.8, -0.3, 0.2], pr: [0.8, -0.3, 0.2], ftl: [-0.28, 0, 0.16], ftr: [0.23, 0, -0.1], kl: [-0.3, 0, 1], kr: [0.3, 0, 1] });
  var HURT2 = pose(HURT, { cr: 0.32, ln: 0.9, hp: 0.55, fl: [-0.04, 0.82, 0.31], fr: [0.07, 0.78, 0.32] });
  var HIT = pose(BASE, { cr: 0.14, ln: -0.12, hp: -0.3, rl: 0.06, fl: [-0.32, 1.12, 0.12], fr: [0.34, 1.08, -0.04] });
  /* VICTORY: tall, cool: a hair flip with the right hand, then the hand settles on the hilt; head turned over the right shoulder, chin up */
  var VFLIP = onKatana(pose(BASE, { cr: 0.02, rx: 0.03, ln: -0.04, rl: 0.06, yh: 0.15, yc: 0.1, hy: 0.55, hp: -0.12, fr: [0.12, 1.66, -0.1], pr: [1, 0.3, -0.4], ftl: [-0.3, 0, 0.1], ftr: [0.16, 0, -0.05], kl: [-0.4, 0, 1], kr: [0.1, 0, 1] }), null, 'saya');
  var VICT = onKatana(pose(VFLIP, { hy: 0.75, hp: -0.1, ln: -0.05 }), 'grip', 'saya');
  var VICT2 = onKatana(pose(VICT, { cr: 0.03, hy: 0.8, rl: 0.07 }), 'grip', 'saya');
  /* RUN: forward lean, left hand steadies the scabbard, right arm pumps */
  var RUNA = onKatana(pose(BASE, { cr: 0.13, ln: 0.36, yc: 0.1, yh: -0.05, hy: 0, fr: [0.26, 1.0, 0.36], pr: [0.6, -0.6, 0.2], ftl: [-0.1, 0.2, 0.5], ftr: [0.12, 0, -0.45], kl: [-0.1, 0.3, 1], kr: [0.1, 0, 1] }), null, 'saya');
  var RUNB = onKatana(pose(BASE, { cr: 0.13, ln: 0.36, yc: -0.1, yh: 0.06, hy: 0, fr: [0.24, 1.06, -0.22], pr: [0.6, -0.6, -0.4], ftl: [-0.12, 0, -0.45], ftr: [0.1, 0.2, 0.5], kl: [-0.1, 0, 1], kr: [0.1, 0.3, 1] }), null, 'saya');
  /* board slash keys (from the prototype's iai set: crouch -> step-through draw cut -> follow-through) */
  var CROUCH = onKatana(pose(BASE, { cr: 0.2, ln: 0.32, yh: 0.5, yc: 0.62, hy: -0.5, hp: 0.12, pl: [-0.6, -0.5, -0.4], pr: [0.6, -0.4, -0.4], ftl: [-0.32, 0, 0.38], ftr: [0.26, 0, -0.32], kl: [-0.3, 0, 1], kr: [0.3, 0, 1], bd: [0.3, 0.3, 1] }), 'grip', 'saya');
  var CROUCHP = onKatana(pose(CROUCH, { cr: 0.25, ln: 0.36, yc: 0.72, yh: 0.56 }), 'grip', 'saya');
  var SLASH = onKatana(pose(CROUCH, { rz: 0.55, cr: 0.16, yh: -0.3, yc: -0.45, ln: 0.25, hy: 0.0, fr: [0.12, 1.22, 1.05], pr: [0.4, -0.8, -0.2], bd: [0.3, 0.04, 1], ftl: [-0.18, 0, 1.0], ftr: [0.22, 0, 0.12] }), null, 'saya');
  var FOLLOW = pose(SLASH, { rz: 0.6, yc: -1.0, fr: [0.62, 1.2, 0.7], bd: [1, -0.12, -0.3] });
  var LOWB = onKatana(pose(RUNA, { fr: [0.42, 0.95, 0.05], bd: [0.35, -0.55, -0.6] }), null, 'saya');
  root.P2_AOI = { BUILD: BUILD, BUILD_CU: BUILD_CU, pose: pose, onKatana: onKatana, hiltLocal: hiltLocal,
    P: { BASE: BASE, GUARD: GUARD, IDLE: IDLE, IDLE2: IDLE2, HURT: HURT, HURT2: HURT2, HIT: HIT, VFLIP: VFLIP, VICT: VICT, VICT2: VICT2, RUNA: RUNA, RUNB: RUNB, CROUCH: CROUCH, CROUCHP: CROUCHP, SLASH: SLASH, FOLLOW: FOLLOW, LOWB: LOWB } };
})(typeof window !== 'undefined' ? window : this);
