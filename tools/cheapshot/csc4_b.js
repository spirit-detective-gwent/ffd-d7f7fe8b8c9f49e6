
    /* ================= CSAF: Aoi FRONT (Sifu) ================= */
    var AFY = -(Math.PI - 0.6); /* same end angle as PI + 0.6, but the pivot turns through her FRONT (face always shows) */ /* was 2.38 (rear three-quarter); now she ends facing left showing her face, like Ryo's RFY */ /* her pivot behind him: she ends facing left in the same rear three-quarter view */
    var LK = { L: { t: 0.95, k: 1.25 }, R: { t: 0.55, k: 1.3 } };
    var AFV = [ [0, UP], [6, UP], [9, V({ leg: { L: { t: 0.2, k: 0.3 }, R: { t: -0.25, k: 0.2 } }, lean: -0.12, nodN: -0.05, mouth: 'grit' })],
      [12, V({ leg: { L: { t: 0.6, k: 0.65 }, R: { t: -0.45, k: 0.15 } }, lean: 0.38, nodN: 0.05, dx: -6, mouth: 'grit' })],          /* the right punch */
      [13, V({ leg: { L: { t: 0.62, k: 0.7 }, R: { t: -0.45, k: 0.2 } }, lean: 0.46, nodN: 0.2, dx: -8 }), 'out'],                      /* caught, jerked */
      [16, V({ leg: { L: { t: 0.4, k: 0.55 }, R: { t: -0.15, k: 0.4 } }, lean: -0.32, nodN: -0.35, dx: -8 })],
      [20.5, V({ leg: LK, lean: -1.2, nodN: -0.6, dx: -6 })], [22.6, V({ leg: LK, lean: -1.32, nodN: -0.68, dx: -6 })],                 /* bent BACKWARD over her knee */
      [23, V({ leg: LK, lean: -1.15, nodN: 0.45, eyes: 'shut', dx: -6 }), 'lin'],                                                        /* her knee into the back of his head */
      [24.4, V({ leg: LK, lean: -1.25, nodN: 0.15, dx: -6 }), 'out'],
      [27, V({ leg: { L: { t: 1.3, k: 0.7 }, R: { t: 1.05, k: 0.85 } }, lean: -1.3, nodN: -0.35, dx: -4 })],
      [28.4, V({ leg: { L: { t: 1.5, k: 0.5 }, R: { t: 1.35, k: 0.6 } }, lean: -1.5, nodN: -0.45, dx: -2 })],
      [29, V({ leg: { L: { t: 1.55, k: 0.3 }, R: { t: 1.42, k: 0.45 } }, lean: -1.56, nodN: -0.12, eyes: 'shut', dx: -2 }), 'lin'],      /* head smashed to the floor */
      [30.2, fl({ air: 4, nodN: 0.18, dx: -2, leg: { L: { t: 1.45, k: 0.4 }, R: { t: 1.38, k: 0.5, s: 0.16 } } }), 'out'], [31.6, fl({ dx: -2 })], [52, fl({ dx: -2 })] ];
    var AFK = [
      [6, mk({ leg: { L: { t: 0.4, k: 0.7 }, R: { t: -0.4, k: 0.6 } }, lean: 0.3, nodN: -0.15 })],
      [10, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.35, k: 0.5 } }, lean: 0.08, nodN: -0.05 })],
      [12, mk({ leg: { L: { t: 0.2, k: 0.55 }, R: { t: -0.5, k: 0.7 } }, lean: -0.06 })],                                    /* catch */
      [13.5, mk({ leg: { L: { t: 0.3, k: 0.6 }, R: { t: -0.4, k: 0.6 } }, lean: 0.1 })],
      [17, mk({ leg: { L: { t: -0.25, k: 0.35 }, R: { t: 0.7, k: 1.2 } }, lean: 0.25 })],                                    /* deep step behind his leg */
      [20.5, mk({ leg: { L: { t: -0.35, k: 0.45 }, R: { t: 0.75, k: 1.55 } }, lean: 0.28, nodN: -0.1 })],                    /* her knee is the fulcrum */
      [22.4, mk({ leg: { L: { t: 0.6, k: 1.6 }, R: { t: 0.6, k: 1.4 } }, lean: 0.1 })],
      [23, mk({ leg: { L: { t: 1.3, k: 2.1 }, R: { t: 0.55, k: 1.3 } }, lean: -0.08 }), 'lin'],                             /* KNEE */
      [24.6, mk({ leg: { L: { t: 0.4, k: 0.9 }, R: { t: 0.5, k: 1.2 } }, lean: 0.05 })],
      [27, mk({ leg: { L: { t: -0.4, k: 0.5 }, R: { t: 0.55, k: 0.9 } }, lean: -0.15, nodN: 0.15 })],                       /* saya up */
      [28.3, mk({ leg: { L: { t: -0.45, k: 0.6 }, R: { t: 0.7, k: 1.2 } }, lean: 0.2 })],
      [29, mk({ leg: { L: { t: -0.5, k: 0.7 }, R: { t: 0.95, k: 1.75 } }, lean: 0.7, nodN: -0.3 }), 'lin'],                 /* SMASH */
      [32, mk({ leg: { L: { t: -0.5, k: 0.7 }, R: { t: 0.95, k: 1.75 } }, lean: 0.62, nodN: -0.25 })], [42, mk({ leg: { L: { t: -0.45, k: 0.65 }, R: { t: 0.9, k: 1.65 } }, lean: 0.58, nodN: -0.25 })],
      [50, ASTAND] ];
    function fist(Jv, vo, va, K) { var c = sA(Jv.chest, vo, va), s = Math.sin(va); return [c[0] + s * 27 * K, c[1] + 3 * K]; } /* his punching hand, out in front of his chest */
    F.TD2.CSAF = mkMove({ who: 'AOI', side: 'front', meet: [[21.4, 23, 24.4, 'L', 'knee', 'head', [0, -2]]], N: 52, ko: 29, slo: 28.2, hs: 0.3, hitSnd: 'opn_blunt', ak: AFK, vk: AFV, endTurn: 1,
      ayaw: function (f) { return AFY * ez(seg(f, 13.2, 17.5)); },
      yaw: function (f) { return 0.14 * ez(seg(f, 15, 21)) * (1 - ez(seg(f, 25, 32))); },
      pup: function (f) { return f < 11 ? null : f < 13.5 ? 1 : f < 20.5 ? 2 : f < 23 ? (f < 21.8 ? 0 : 3) : f < 27 ? 1 : f < 29 ? 0 : null; },
      mood: function (f) { return f >= 12 && f < 23 ? 'surp' : f >= 23 && f < 26 ? 'pain' : f >= 26 && f < 29 ? 'surp' : f >= 29 && f < 42 ? 'pain' : null; },
      rate: RT([[6, 1.0], [9, 1.1], [12, 1.3], [12.25, 0.07], [16, 1.2], [20.5, 0.75], [22.4, 1.25], [23, 1.0], [23.25, 0.06], [26.5, 1.35], [28.2, 1.1], [29, 0.7], [34, 0.85], [44, 1.1], [99, 1.4]]),
      solve: function (C, vic, o, K, va) { var c12 = C.v(12, 'chest'), fx = [c12[0] + Math.sin(va) * 27 * K, c12[1]]; C.xc = fx[0] - C.a(12, 'shL')[0] - 38 * K;
        var p20 = C.v(20.5, 'pel'); C.xp = p20[0] + 8 * K - C.a(20.5, 'kneeR', AFY)[0];
        var h23 = C.v(23, 'head'); C.xk = h23[0] + 4 * K - C.a(23, 'kneeL', AFY)[0];
        var h29 = C.v(29, 'head'); C.h29 = [h29[0], h29[1] - 3 * K]; var gp = gripFor(C.h29, Math.PI - 0.25, 1, 0.5, K); C.xs = gp[0] + 16 * K - C.a(29, 'shR', AFY)[0]; },
      ax: function (f, C, K) { return f < 13.2 ? C.xc : f < 20.5 ? lerp(C.xc, C.xp, ez(seg(f, 13.2, 18))) : f < 23 ? lerp(C.xp, C.xk, ez(seg(f, 21.2, 23))) : f < 29 ? lerp(C.xk, C.xs, ez(seg(f, 24.6, 28.6))) : f < 42 ? C.xs : lerp(C.xs, C.xs + 14 * K, ez(seg(f, 42, 50))); },
      hands: function (f, aP, ao, vic, vP, vo, va, K, C, out) { var Jv = jts(vic, vP), aJ = jts('AOI', aP), pl = scr(aJ.pel, ao), sh = scr(aJ.shR, ao), l0 = scr(aJ.handL, ao);
        if (f < 16) { var w = ez(seg(f, 10.6, 12)) * (1 - ez(seg(f, 14.5, 16))); if (w > 0.01) rch('AOI', aP, 'L', lerp(l0, fist(Jv, vo, va, K), w), ao, -4); }
        if (f >= 14) { var ang, hp, L = 1;
          if (f < 24.6) { ang = lerp(Math.PI / 2 + 0.4, Math.PI - 0.12, ez(seg(f, 14, 18))); L = lerp(1, 0.85, ez(seg(f, 14, 18))); var ap = sA(Jv.shR, vo, va); ap = [ap[0], ap[1] + 6 * K]; hp = lerp([pl[0] - 4 * K, pl[1] + 4 * K], gripFor(ap, ang, L, 0.5, K), ez(seg(f, 14.5, 18.5))); }
          else if (f < 27) { var u = ez(seg(f, 24.6, 27)); ang = lerp(Math.PI - 0.12, 4.71, u); L = lerp(0.85, 1, u); var ap2 = sA(Jv.shR, vo, va); hp = lerp(gripFor([ap2[0], ap2[1] + 6 * K], Math.PI - 0.12, 0.85, 0.5, K), [sh[0] - 4 * K, sh[1] - 30 * K], u); }
          else if (f < 29) { var d = Math.pow(seg(f, 27.6, 29), 1.5); ang = lerp(4.71, Math.PI - 0.25, d); hp = lerp([sh[0] - 4 * K, sh[1] - 32 * K], gripFor(C.h29, Math.PI - 0.25, 1, 0.5, K), d); }
          else if (f < 42) { ang = Math.PI - 0.25; var g2 = gripFor(C.h29, ang, 1, 0.5, K); hp = [g2[0], g2[1] - 2.5 * K * Math.sin(Math.PI * seg(f, 29, 31.2))]; }
          else { var r = ez(seg(f, 42, 50)); ang = lerp(Math.PI - 0.25, 2.55, r); hp = lerp(gripFor(C.h29, Math.PI - 0.25, 1, 0.5, K), [pl[0] - 4 * K, pl[1] + 4 * K], r); }
          rch('AOI', aP, 'R', hp, ao, 4); var lh = f >= 16 && f < 25 ? [hp[0] + Math.cos(ang) * 16 * K * L, hp[1] + Math.sin(ang) * 16 * K * L] : [hp[0] - Math.cos(ang) * 10 * K * L, hp[1] - Math.sin(ang) * 10 * K * L]; if (f >= 15.5) rch('AOI', aP, 'L', lh, ao, -4);
          out.sw = { ang: ang, L: L }; }
        out.ov = f >= 10.5 && f < 15.5 ? [['handL', 'elL']] : f >= 16 && f < 25 ? [['handR', 'elR'], ['handL', 'elL']] : f >= 28.5 && f < 42 ? [['handR', 'elR']] : []; if (f >= 22 && f < 24.6) out.ov.push(['kneeL', 'ankL', 8.5], ['hipL', 'kneeL', 8]); if (f >= 18 && f < 22.4) out.ov.push(['kneeR', 'ankR', 7.5]); },
      fxPt: function (Jv, vP, vo, va, K) { return sA(Jv.head, vo, va); }, floorX: function (Jv, vo, va) { return sA(Jv.head, vo, va)[0]; },
      cues: [[9, function (X) { X.snd('whoosh_c', 0.25, 1.3); }], [12, function (X) { X.snd('hit_c', 0.4, 1.2); X.shake(1.2, 120); }], [15.5, function (X) { X.snd('whoosh_c', 0.22, 0.8); }], [20.5, function (X) { X.snd('hit_c', 0.32, 0.7); }],
        [23, function (X) { X.snd('kick', 0.55, 0.9); X.thump(0.42); X.shake(2.6, 190); X.punch(); }], [26.8, function (X) { X.snd('whoosh_b', 0.34, 1.1); }], [30.2, function (X) { X.thud(); }], [40, function (X) { X.unduck(0.4); }]] });

    /* ================= CSRB: Ryo BACK = German suplex (Benoit) ================= */
    function SV(o, ph, gw) { return G(Object.assign({ mouth: 'pain' }, o), ph, gw); }
    var PI2 = Math.PI * 2;
    var RBV = [ [0, SV({ leg: UPg.leg, lean: 0.02 }, 96, 0)], [7, SV({ leg: UPg.leg, lean: 0.02 }, 96, 0)],
      [9, SV({ leg: UPg.leg, lean: -0.12, nodN: -0.3 }, 97, 0), 'out'],                                                                       /* waist locked */
      [12.5, SV({ leg: { L: { t: 0.06, k: 0.18 }, R: { t: -0.04, k: 0.22 } }, lean: -0.06, nodN: -0.15 }, 97, 0)],
      [13.6, SV({ leg: { L: { t: 0.35, k: 0.35 }, R: { t: 0.25, k: 0.4 } }, lean: -0.32, nodN: -0.3, dx: -2 }, 106, 1)],                     /* off his feet */
      [15, SV({ leg: { L: { t: 1.0, k: 0.45 }, R: { t: 0.85, k: 0.55 } }, lean: -0.92, nodN: -0.35, dx: -10 }, 120, 1)],
      [16.5, SV({ leg: { L: { t: 1.7, k: 0.35 }, R: { t: 1.55, k: 0.45 } }, lean: -1.62, nodN: -0.3, dx: -24 }, 124, 1)],
      [17.7, SV({ leg: { L: { t: 2.25, k: 0.3 }, R: { t: 2.1, k: 0.4 } }, lean: -2.12, nodN: -0.2, dx: -34 }, 112, 1)],                       /* top of the arc */
      [19, SV({ leg: { L: { t: 2.55, k: 0.35 }, R: { t: 2.4, k: 0.45 } }, lean: -2.45, nodN: 0.1, dx: -42 }, 88, 1)],
      [19.6, SV({ leg: { L: { t: 2.55, k: 0.45 }, R: { t: 2.4, k: 0.55 } }, lean: -2.4, nodN: 0.55, eyes: 'shut', dx: -46 }, 44, 1), 'lin'],    /* IMPACT: upper back + shoulders */
      [20.6, SV({ leg: { L: { t: 2.3, k: 0.9 }, R: { t: 2.15, k: 1.0 } }, lean: -2.3, nodN: 0.5, eyes: 'shut', dx: -46 }, 46, 1), 'out'],
      [22, SV({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.4, k: 0.25, s: 0.16 } }, lean: -1.55, nodN: -0.1, tilt: -0.45, eyes: 'shut', dx: -44 }, 14, 1), 'lin'], /* folds, slaps flat */
      [23.2, SV({ leg: { L: { t: 1.45, k: 0.3 }, R: { t: 1.38, k: 0.4, s: 0.16 } }, lean: -1.55, nodN: 0.15, tilt: -0.45, eyes: 'shut', dx: -44 }, 18, 1), 'out'],
      [24.6, Object.assign(fl({ dx: -44, eyes: 'shut', mouth: 'pain' }), { ph: 0, gw: 0 })], [60, Object.assign(fl({ dx: -44, eyes: 'shut', mouth: 'pain' }), { ph: 0, gw: 0 })] ]; /* flat on his back, grounded */
    var RBK = [
      [6, G({ leg: { L: { t: 0.6, k: 1.1 }, R: { t: -0.4, k: 0.8 } }, lean: 0.45, nodN: -0.3 }, 80, 0)],
      [9, G({ leg: { L: { t: 0.42, k: 0.75 }, R: { t: -0.3, k: 0.6 } }, lean: 0.22, nodN: -0.1 }, 80, 0)],                    /* waist lock */
      [12.5, G({ leg: { L: { t: 1.0, k: 2.1 }, R: { t: 0.75, k: 1.9 } }, lean: 0.12, nodN: 0 }, 60, 0)],                      /* hips LOW, legs slid under him */
      [13.6, G({ leg: { L: { t: 0.35, k: 0.6 }, R: { t: 0.25, k: 0.7 } }, lean: -0.32, nodN: -0.2 }, 85, 0)],                 /* pop */
      [15, G({ leg: { L: { t: 0.5, k: 0.95 }, R: { t: 0.4, k: 1.05 } }, lean: -0.95, nodN: -0.45 }, 80, 0)],
      [16.5, G({ leg: { L: { t: 0.62, k: 1.2 }, R: { t: 0.56, k: 1.25 } }, lean: -1.6, nodN: -0.45 }, 80, 0)],              /* the back arches, hips driven up and forward, FEET STAY PLANTED, knees bent */
      [17.7, G({ leg: { L: { t: 0.68, k: 1.34 }, R: { t: 0.62, k: 1.38 } }, lean: -2.05, nodN: -0.3 }, 80, 0)],
      [19.6, G({ leg: { L: { t: 0.72, k: 1.42 }, R: { t: 0.66, k: 1.46 } }, lean: -2.45, nodN: -0.1 }, 80, 0), 'lin'],     /* the bridge: head and shoulders on the floor behind him, the enemy over his upper back */
      [21, G({ leg: { L: { t: 0.72, k: 1.42 }, R: { t: 0.66, k: 1.46 } }, lean: -2.45, nodN: -0.1 }, 80, 0)],
      [22.2, G({ leg: { L: { t: 1.25, k: 2.5 }, R: { t: 1.2, k: 2.55 } }, lean: -1.62, nodN: 0.1 }, 80, 0)],               /* lets go, lowers his hips: flat on his back, knees up, feet planted */
      [23.4, G({ leg: { L: { t: 0.95, k: 2.0 }, R: { t: -0.15, k: 1.3 } }, lean: 0.5, nodN: -0.2 }, 50, 0)],              /* sits up and snaps into a crouch */
      [26, G({ leg: { L: { t: 0.9, k: 1.9 }, R: { t: -0.1, k: 1.25 } }, lean: 0.45, nodN: -0.25 }, 50, 0)], [40, G({ leg: { L: { t: 0.85, k: 1.8 }, R: { t: -0.1, k: 1.2 } }, lean: 0.42, nodN: -0.25 }, 50, 0)],
      [48, G({ leg: { L: { t: 0.08, k: 0.14 }, R: { t: -0.1, k: 0.1 } }, lean: 0.12, nodN: -0.12 }, 50, 0)] ];
    F.TD2.CSRB = mkMove({ who: 'RYO', side: 'back', lift: [12.5, 19.6], N: 50, ko: 19.6, slo: 19.0, hs: 0.28, hitSnd: 'opn_blunt', ak: RBK, vk: RBV,
      ayaw: function (f) { return 0; },
      pup: function (f) { return f < 9 ? null : f < 13.6 ? 1 : f < 16.5 ? 0 : f < 17.7 ? 3 : f < 19.6 ? 0 : f < 22 ? 1 : null; },
      mood: function (f) { return f >= 6 && f < 8.5 ? 'startle' : f >= 8.5 && f < 19.6 ? 'surp' : f >= 19.6 && f < 34 ? 'pain' : null; },
      rate: RT([[6, 1.0], [9, 1.0], [12.5, 0.9], [13.6, 0.8], [16.9, 0.75], [17.9, 0.35], [19, 0.8], [19.6, 0.12], [21, 0.9], [24.6, 1.1], [30, 1.0], [44, 1.2], [99, 1.4]]),
      solve: function (C, vic, o, K, va) { var p9 = C.v(9, 'pel'); C.xc = p9[0] - 16 * K - C.a(9, 'pel')[0];
        var h22 = C.v(22, 'head'); C.xr = h22[0] - 58 * K - C.a(26, 'pel')[0]; },
      ax: function (f, C, K) { return f < 20.4 ? C.xc : f < 23.4 ? lerp(C.xc, C.xr, ez(seg(f, 20.4, 23.4))) : C.xr; },
      hands: function (f, aP, ao, vic, vP, vo, va, K, C, out) { var w = ez(seg(f, 7.5, 9)) * (1 - ez(seg(f, 19.8, 20.5)));
        if (f >= 12.5 && f < 20.6) { /* Ernest Dec 15: his arms stay LOCKED round the waist at a normal bent length, never stretched: as he arches back the enemy rides in over his chest, so the waist is never further than a bent arm from his shoulder */
          var Jq = jts(vic, vP), pq = Jq.pel, bq = sA([pq[0], pq[1] + 6, pq[2] + 11 * (F.TD2.CSRB.gw || 1)], vo, va), sq = scr(jts('RYO', aP).shR, ao), ddx = bq[0] - sq[0], ddy = bq[1] - sq[1], dd = Math.hypot(ddx, ddy), Dm = 36 * K;
          if (dd > Dm) { var sc = (dd - Dm) / dd; vo.cx -= ddx * sc; vP.air = (vP.air || 0) + ddy * sc / vo.k; } } if (w > 0.01) { var Jv = jts(vic, vP), aJ = jts('RYO', aP), r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao);
          var p = Jv.pel, b = sA([p[0], p[1] + 6, p[2] + 11 * (F.TD2.CSRB.gw || 1)], vo, va); rch('RYO', aP, 'R', lerp(r0, b, w), ao, 6); rch('RYO', aP, 'L', lerp(l0, [b[0] - 1 * K, b[1] + 3 * K], w), ao, -6); out.ov = [['handR', 'elR'], ['handL', 'elL']]; }
        if (f >= 20.2) out.front = 1; },
      fxPt: function (Jv, vP, vo, va, K) { var a = sA(Jv.shL, vo, va), b = sA(Jv.shR, vo, va); return [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) - 2 * K]; },
      floorX: function (Jv, vo, va) { var a = sA(Jv.shL, vo, va), b = sA(Jv.shR, vo, va); return (a[0] + b[0]) / 2; },
      cues: [[8.5, function (X) { X.snd('hit_c', 0.36, 0.9); X.shake(1.2, 120); }], [12.2, function (X) { X.snd('whoosh_c', 0.25, 0.7); }], [13.6, function (X) { X.snd('whoosh_b', 0.38, 0.9); }],
        [20.8, function (X) { X.snd('whoosh_c', 0.2, 1.3); }], [22, function (X, S, K) { X.slam(S, K); }], [23.4, function (X) { X.snd('hit_c', 0.2, 1.4); }], [40, function (X) { X.unduck(0.4); }]] });
