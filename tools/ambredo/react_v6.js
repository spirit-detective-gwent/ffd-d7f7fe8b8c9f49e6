/* @@REACT v5 (Ernest Dec 16: "the enemy still looks flat and stiff and the six moves look extremely similar"; docs/AMBUSH_SCRIPT.md rules b-d): after each
   * move's last contact the struck enemy's skeleton follows a reaction of its own, drawn from a reference (tools/ambredo/REFS.md): RYOB = drops straight down
   * onto his knees and face-plants, arms limp; AOIB = launched forward, two failing steps, belly-flop and slide; RYOF = blown back off his feet, lands on his
   * back, his legs rock up over him and slap back down; AOIF = reels back two steps, knees give, he twists toward the camera and crumples onto his side;
   * Alley Cat Ryo = slammed on his back off the drape, bounces, head lolls, one knee slides out flat; Alley Cat Aoi = feet swept up over his head, drops flat
   * on his back from hip height, bounces. Continuous to the end (his puppet stays on: no swap to a laid-flat walk frame), ending flat on the floor.
   * Keys: [f, partial pose merged onto the previous key, ease]; pup(f) -> [hurt frame, flex, turn (0 own facing, 1 toward the camera, 2 the other way)]. Hit
   * frames, contact and timing before cfg.from are untouched. */
  root.FFF_REACT = root.FFF_REACT || (function () {
    function isN(x) { return typeof x === 'number'; }
    function merge(a, b) { var o = Array.isArray(a) ? a.slice() : {}; var k; for (k in a) o[k] = a[k] && typeof a[k] === 'object' ? merge(a[k], {}) : a[k]; for (k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(o[k] || {}, b[k]) : b[k]; return o; }
    function lerp(a, b, u) { if (isN(a) && isN(b)) return a + (b - a) * u; if (a && b && typeof a === 'object' && typeof b === 'object') { var o = {}, k; for (k in a) o[k] = k in b ? lerp(a[k], b[k], u) : a[k]; for (k in b) if (!(k in a)) o[k] = b[k]; return o; } return u < 0.5 ? (a === undefined ? b : a) : (b === undefined ? a : b); }
    function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); } function eo(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u); } function ei(u) { u = Math.max(0, Math.min(1, u)); return u * u; }
    function pick(P) { var o = { leg: { L: {}, R: {} }, arm: { L: {}, R: {} } }; ['L', 'R'].forEach(function (s) { ['t', 'k', 's'].forEach(function (k) { o.leg[s][k] = (P.leg && P.leg[s] && isN(P.leg[s][k])) ? P.leg[s][k] : 0; }); ['a', 'b', 's'].forEach(function (k) { o.arm[s][k] = (P.arm && P.arm[s] && isN(P.arm[s][k])) ? P.arm[s][k] : 0; }); });
      ['lean', 'nodN', 'tilt', 'turn', 'air', 'rx', 'breath'].forEach(function (k) { o[k] = isN(P[k]) ? P[k] : 0; }); if (P.coat) o.coat = merge(P.coat, {}); return o; }
    function build(base, keys) { var out = [], cur = base; keys.forEach(function (q) { cur = merge(cur, q[1]); out.push([q[0], cur, q[2]]); }); return out; }
    function trk(K, f) { if (f <= K[0][0]) return K[0][1]; for (var i = 1; i < K.length; i++) if (f <= K[i][0]) { var a = K[i - 1], b = K[i], u = (f - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], b[2] === 'o' ? eo(u) : b[2] === 'i' ? ei(u) : b[2] === 'l' ? u : ez(u)); } return K[K.length - 1][1]; }
    var L = function (t, k) { return { t: t, k: k }; };
    var CFG = {
      /* RYOB, ref: Days Gone / MGS V stealth knockout from behind (blow to the back of the neck: the legs go first, the body drops straight down, face-first) */
      'AMB2.RYOB': { from: 11.7, slo: 0.5, back: 1, keys: [
        [12.6, { lean: 0.38, nodN: 0.95, tilt: 0.1, leg: { L: L(0.2, 0.5), R: L(0.1, 0.55) }, rx: 2 }, 'o'],          /* head snapped down, shoulders hunch, knees start to go */
        [14.8, { lean: 0.3, nodN: 0.8, leg: { L: L(0.45, 1.05), R: L(0.35, 1.1) }, rx: 3 }, 'i'],                       /* drops straight down, knees folding */
        [15.6, { lean: 0.12, nodN: 0.6, leg: { L: L(0.02, 1.72), R: L(-0.04, 1.75) }, rx: 3, knTip: 0 }, 'i'],           /* knees hit the floor: on his own kneel art */
        [16.3, { knTip: -0.08, rx: 3 }, 'o'],                                                                                  /* the jolt rocks him back */
        [18.0, { knTip: 0.25, rx: 4 }, 'i'],                                                                                   /* sags forward on his knees */
        [19.8, { knTip: 0.6, rx: 5 }, 'i'],                                                                                    /* slumps forward */
        [21.4, { knTip: 0.92, rx: 6 }, 'i'],                                                                                    /* pitches face-first */
        [22.6, { knTip: 1.12, rx: 7 }, 'i'],                                                                                    /* hands-free, onto his face */
        [22.7, { lean: 1.57, nodN: 0.05, tilt: 0.28, leg: { L: L(-1.42, 0.35), R: L(-1.46, 0.3) }, rx: 14 }],                /* face-down on the floor (his own lie art) */
        [23.5, { lean: 1.5, air: 1.6, rx: 14.5 }, 'o'],                                                                       /* the body rebounds a touch */
        [24.6, { lean: 1.57, air: 0, tilt: 0.34, leg: { L: L(-1.5, 0.18), R: L(-1.52, 0.14) }, rx: 15 }, 'i'],           /* settles flat */
        [26, { lean: 1.57, tilt: 0.34, rx: 15 }]],
        pup: function (f) { return [1, f < 12.6 ? 0.6 + 0.4 * ez((f - 11.7) / 0.9) : 1, 2, 1.2, 1.0, f >= 15.5 && f < 22.65 ? 'kn' : f >= 22.65 ? 'lie' : null]; } },  /* v6: turn 2 = his hurt art faces AWAY from Ryo, as in the live back ambush; the kneel and the topple are his own kneel art pitched about the knees */
      /* AOIB, ref: push-kick to the back (Arkham-style shove takedown): launched forward, the feet cannot catch up, belly-flop and slide */
      'AMB2.AOIB': { from: 21, slo: 0.5, acc: [[9, { lean: -0.4, nodN: -0.7, tilt: 0.15, kn: 0.25, rx: 4 }, 8], [19, { lean: -0.35, nodN: -0.45, kn: 0.2, rx: 5 }, 3]], back: 1, keys: [
        [22.2, { lean: 0.55, nodN: -0.35, air: 2, leg: { L: L(-0.55, 0.3), R: L(0.45, 0.5) }, rx: 33 }, 'o'],           /* torso whips forward, first failing step */
        [23.4, { lean: 0.78, nodN: -0.4, air: 1, leg: { L: L(0.5, 0.45), R: L(-0.6, 0.3) }, rx: 44 }],                  /* second step, too late */
        [24.6, { lean: 1.02, nodN: -0.45, air: 3, leg: { L: L(-0.35, 0.9), R: L(0.15, 0.65) }, rx: 54 }],               /* the feet give, he is falling */
        [25.8, { lean: 1.32, nodN: -0.4, air: 5, leg: { L: L(-0.95, 0.4), R: L(-0.8, 0.5) }, rx: 63 }],                 /* dives */
        [27.0, { lean: 1.57, nodN: -0.2, air: 0, leg: { L: L(-1.45, 0.3), R: L(-1.4, 0.35) }, rx: 70 }, 'i'],           /* belly-flops */
        [28.6, { nodN: 0, leg: { L: L(-1.5, 0.2), R: L(-1.2, 0.95) }, rx: 79 }, 'o'],                                    /* slides on, one knee drawn up */
        [30.2, { tilt: 0.3, rx: 82 }, 'o'],
        [37, { rx: 82 }]],
        pup: function (f) { return [f < 27 ? 1 : 0, 1, 0]; } },
      /* RYOF, ref: MGS CQC throw / judo osoto-gari slam: blown back off his feet, back-first landing, the legs rock up over him and slap down */
      'AMB2.RYOF': { from: 49, slo: 0.5, acc: [[8, { nodN: -0.7, lean: -0.3, tilt: 0.18, rx: 4 }, 5], [20, { lean: 0.55, nodN: 0.7, kn: 0.45, rx: 3 }, 6], [25, { lean: -0.4, nodN: -0.75, tilt: -0.22, kn: 0.2, rx: 4 }, 5], [33, { lean: -0.5, nodN: -0.65, tilt: 0.3, air: 4, rx: 5 }, 7]], back: 1, keys: [
        [50.2, { lean: -0.95, nodN: -0.55, air: 30, leg: { L: L(0.7, 0.55), R: L(0.55, 0.7) } }, 'o'],                  /* off his feet, head whipped back */
        [51.6, { lean: -1.45, nodN: -0.35, air: 50, leg: { L: L(1.15, 0.45), R: L(1.0, 0.55) } }],                       /* flat in the air */
        [53.4, { lean: -1.62, nodN: -0.25, air: 24, leg: { L: L(1.45, 0.3), R: L(1.35, 0.4) } }, 'i'],
        [55.0, { lean: -1.57, nodN: -0.45, air: 0, leg: { L: L(1.5, 0.2), R: L(1.45, 0.25) } }, 'i'],                   /* slammed onto his back */
        [56.2, { lean: -1.9, nodN: -0.2, air: 3, leg: { L: L(2.15, 0.5), R: L(2.0, 0.65) } }, 'o'],                     /* momentum: hips curl, legs rock up over him */
        [57.6, { lean: -1.57, air: 0, leg: { L: L(1.4, 0.35), R: L(1.55, 0.2) } }, 'i'],                                /* legs slap back down */
        [58.4, { air: 1.2, leg: { L: L(1.48, 0.45), R: L(1.6, 0.3) } }, 'o'],
        [59.6, { air: 0, nodN: 0.15, tilt: -0.3, leg: { L: L(1.52, 0.2), R: L(1.5, 0.3) } }, 'i'],
        [79, {}]],
        pup: function (f) { return [f < 55 ? 1 : f < 58 ? 2 : 0, 1, 0]; } },
      /* AOIF, ref: uppercut knockout (boxing "chin check"): head snaps back, reels two steps, the knees go, he twists and crumples onto his side */
      'AMB2.AOIF': { from: 27.2, slo: 0.5, acc: [[21, { lean: 0.6, nodN: 0.7, kn: 0.45, rx: 4 }, 5]], back: 0, keys: [
        [28.3, { lean: -0.62, nodN: -0.75, air: 0, leg: { L: L(-0.4, 0.12), R: L(0.28, 0.1) }, rx: -18 }, 'o'],         /* head snapped back, first step back */
        [29.6, { lean: -0.5, nodN: -0.5, air: 0, leg: { L: L(0.28, 0.25), R: L(-0.3, 0.2) }, rx: -28 }],                 /* second step, knees going */
        [31.0, { lean: -0.2, nodN: 0.35, tilt: 0.25, leg: { L: L(0.38, 1.15), R: L(0.3, 1.25) }, rx: -32 }, 'i'],      /* the knees give, he twists toward the camera */
        [32.0, { lean: -0.45, nodN: 0.45, leg: { L: L(0.6, 1.35), R: L(0.5, 1.4) }, rx: -34 }],                          /* folding at hips and knees as he goes */
        [33.0, { lean: -0.8, nodN: 0.4, leg: { L: L(0.95, 1.4), R: L(0.85, 1.45) }, rx: -36 }],
        [34.0, { lean: -1.2, nodN: 0.3, leg: { L: L(1.3, 1.3), R: L(1.15, 1.35) }, rx: -39 }, 'i'],
        [34.8, { lean: -1.55, nodN: 0.15, tilt: 0.2, leg: { L: L(1.5, 1.05), R: L(1.35, 1.2) }, rx: -41 }, 'i'],       /* down on his side, knees bent */
        [35.6, { air: 1.5 }, 'o'], [36.6, { air: 0, leg: { L: L(1.4, 0.55), R: L(1.25, 0.9) } }, 'i'],
        [47, {}]],
        pup: function (f) { return [1, 1, f < 30.6 ? 0 : 1, 1.6, 1.5]; } },
      /* Alley Cat Ryo, ref: judo ura-nage / "slam and go limp": off the drape onto his back, the bounce, head lolls, one knee slides out flat */
      'TD2.RYO': { from: 24, back: 1, front: 21.5, keys: [
        [24.9, { lean: -1.5, air: 3.5, nodN: -0.5, leg: { L: L(1.7, 0.6), R: L(1.55, 0.75) }, rx: 14 }, 'o'],          /* the bounce: legs jolt up, the slam skids him out from under Ryo */
        [26.0, { lean: -1.57, air: 0, nodN: -0.2, leg: { L: L(1.2, 1.2), R: L(1.45, 0.4) }, rx: 24 }, 'i'],           /* back down, one knee up */
        [28.5, { nodN: 0.25, tilt: -0.35, leg: { L: L(1.3, 0.9), R: L(1.5, 0.25) }, rx: 30 }],                           /* head lolls toward the camera */
        [32, { leg: { L: L(1.5, 0.2), R: L(1.52, 0.15) }, rx: 32 }, 'i'],                                               /* the knee slides out flat */
        [55, { rx: 32 }]],
        pup: function (f) { return [f < 26 ? 0 : 1, 1, 0, 1.6, 1.2]; } ,
        /* v6: Ryo eases back off him after the slam so the bounce and the limp read clear of his crouch (both stay in view) */
        ax: function (f) { var e = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }; return 0 * e((f - 24) / 3) * (1 - e((f - 40) / 6)); } },
      /* Alley Cat Aoi, ref: judo de-ashi-barai / leg sweep: the feet fly up over his head, he drops flat on his back from hip height and bounces */
      'TD2.AOI': { from: 37.4, back: 1, keys: [
        [40.0, { lean: -0.6, nodN: -0.45, air: 10, leg: { L: L(1.1, 0.3), R: L(0.9, 0.5) } }, 'o'],                    /* feet swept out forward, he tips back */
        [43.5, { lean: -1.15, nodN: -0.4, air: 20, leg: { L: L(1.7, 0.25), R: L(1.5, 0.45) } }],                         /* feet up past his hips */
        [47.0, { lean: -1.6, nodN: -0.3, air: 22, leg: { L: L(2.1, 0.2), R: L(1.95, 0.35) } }],                          /* flat in the air, feet above his head */
        [50.5, { lean: -1.58, air: 9, leg: { L: L(1.8, 0.25), R: L(1.7, 0.35) } }, 'i'],
        [53.0, { lean: -1.55, nodN: -0.5, air: 0, leg: { L: L(1.5, 0.2), R: L(1.48, 0.3) } }, 'i'],                     /* lands flat on his back */
        [55.0, { air: 2.5, nodN: -0.2, leg: { L: L(1.65, 0.35), R: L(1.6, 0.45) } }, 'o'],                               /* bounce */
        [57.5, { air: 0, nodN: 0.1, tilt: 0.25, leg: { L: L(1.5, 0.2), R: L(1.52, 0.15) } }, 'i'],
        [100, {}]],
        pup: function (f) { return [f < 53 ? 1 : 0, 1, 0]; } }
    };
    function accent(C, f, v, o, K, shift) { var P = merge(v.P, {}), hit = 0, dx = 0; C.acc.forEach(function (a) { var u = f - a[0], du = a[2] || 5, d = a[1]; if (u < 0 || u >= du) return; var w = Math.max(0, u < 1 ? u : 1 - (u - 1) / (du - 1)); ['lean', 'nodN', 'tilt', 'air'].forEach(function (k) { if (d[k]) P[k] = (+P[k] || 0) + d[k] * w; }); if (d.kn) { P.leg = merge(P.leg || {}, {}); ['L', 'R'].forEach(function (s) { P.leg[s] = merge(P.leg[s] || {}, {}); P.leg[s].k = (+P.leg[s].k || 0) + d.kn * w; }); } if (d.rx) dx += d.rx * w; hit = 1; }); if (!hit) return; if (dx) { var vo = merge(v.o, {}); shift(vo, (C.back ? 1 : -1) * dx * K, o, v); v.o = vo; } P.flex = Math.max(+P.flex || 0, 1); P.hipMax = 1.0; P.kneeMax = 1.0; v.P = P; } /* v6: every earlier hit visibly moves him: an additive accent (one-frame attack, decay) on head, torso, knees and a knock-back, before the final reaction */
    function wrap(M, id, shift) { var C = CFG[id]; if (!M || !C || M.reactW) return; M.reactW = 1; M.reactCfg = C; var s0 = M.state, cache = {};
      M.state = function (f, vic, o, K, ko) { var S = s0.apply(this, arguments), v = S && S.list && S.list[1]; if (root.FFF_REACT_OFF || !v || !v.P) return S; if (f < C.from) { if (C.acc) accent(C, f, v, o, K, shift); return S; }
        var ck = String(vic) + ':' + ((o && o.view) || 'side') + ':' + K.toFixed(4); if (!cache[ck]) { var Sb = s0.call(this, C.from, vic, o, K, ko); var B = pick(Sb.list[1].P); cache[ck] = build(B, [[C.from, {}]].concat(C.keys)); }
        var P = trk(cache[ck], f), oR = isN(v.P.rx) ? v.P.rx : 0, dR = (P.rx || 0) - oR, vo = merge(v.o, {}); shift(vo, (C.back ? 1 : -1) * dR * K, o, v);
        var p = C.pup(f), Q = merge(v.P, {}); ['leg', 'arm'].forEach(function (k) { Q[k] = merge(v.P[k] || {}, P[k]); }); ['lean', 'nodN', 'tilt', 'turn', 'air', 'rx'].forEach(function (k) { Q[k] = P[k]; });
        Q.pup = 1; Q.pupF = p[0]; Q.flex = p[1]; Q.pupTurn = p[2] || 0; Q.kneeMax = p[3] || 0; Q.hipMax = p[4] || 0; if (id === 'AMB2.RYOB') Q.knPre = 1; if (p[5] === 'kn') { Q.pup = 0; Q.knForce = 1; Q.knTip = +P.knTip || 0; } else if (p[5] === 'lie') Q.pup = 0; v.P = Q; v.o = vo;  /* v6b: Ryo is drawn in front of him */ if (C.ax) { var a0 = S.list[0], axv = C.ax(f); if (axv && a0 && a0.o) { a0.o = merge(a0.o, {}); a0.o.cx -= (C.back ? 1 : -1) * axv * K; } } if (M.fixHand) M.fixHand(S, f, K, vic); /* v6b: the pinning hand follows the reacted chest */ S.react = id; return S; }; }
    function apply(F, eng) { if (!F) return; if (eng === 'AMB2' && F.AMB2) ['RYOB', 'AOIB', 'RYOF', 'AOIF'].forEach(function (m) { wrap(F.AMB2[m], 'AMB2.' + m, function (vo, ax, o, v) { var vw = (o && o.view) || 'side'; if (vw === 'down') vo.gy += ax * (v.o.pitch || 0); else if (vw === 'up') vo.gy -= ax * (v.o.pitch || 0); else vo.cx += ax; }); });
      if (eng === 'TD2' && F.TD2) ['RYO', 'AOI'].forEach(function (m) { wrap(F.TD2[m], 'TD2.' + m, function (vo, ax) { vo.cx += ax; }); }); }
    return { CFG: CFG, apply: apply, wrap: wrap, /* the AMB2 KO clock runs at cfg.slo from the later of the reaction start and the KO hit to the last key, so the fall reads (hit cues untouched) */ slo: function (M, f) { var C = M && M.reactCfg; if (!C || !C.slo) return 1; var a = Math.max(C.from, M.ko || 0), b = C.keys[C.keys.length - 2][0]; return f >= a && f < b ? C.slo : 1; } }; })();
  