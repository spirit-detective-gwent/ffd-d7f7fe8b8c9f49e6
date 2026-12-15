
    /* ================= CSRF: Ryo FRONT (Ernest's reference, final beat list) ================= */
    var RFY = Math.PI + 0.6; /* turned to chase him: facing left in the same front three-quarter view */
    var K1 = { L: { t: 1.25, k: 1.45, f: -0.2 }, R: { t: -0.05, k: 1.75, f: -0.5 } }; /* right knee on the floor, left foot planted forward */
    var RFV = [ [0, UP], [6, UP], [8.5, V({ leg: { L: { t: 0.2, k: 0.3 }, R: { t: -0.25, k: 0.2 } }, lean: -0.12, mouth: 'grit' })],
      [11, V({ leg: { L: { t: 0.6, k: 0.65 }, R: { t: -0.45, k: 0.15 } }, lean: 0.38, nodN: 0.05, dx: -6, mouth: 'grit' })],              /* right straight */
      [12, V({ leg: { L: { t: 0.65, k: 0.8 }, R: { t: -0.5, k: 0.3 } }, lean: 0.55, nodN: 0.25, dx: -12 }), 'out'],                       /* caught, yanked down + across */
      [15, V({ leg: { L: { t: 0.7, k: 1.0 }, R: { t: -0.55, k: 0.6 } }, lean: 0.85, nodN: 0.35, dx: -40 })],                              /* stumbles past, bent, knees buckling */
      [18, V({ leg: { L: { t: -0.25, k: 0.8 }, R: { t: 0.55, k: 1.0 } }, lean: 0.65, nodN: 0.2, dx: -62 })],
      [21, V({ leg: { L: { t: 0.35, k: 0.65 }, R: { t: -0.35, k: 0.45 } }, lean: 0.5, nodN: 0.1, dx: -72 })],
      [24, V({ leg: { L: { t: 0.4, k: 0.55 }, R: { t: -0.25, k: 0.4 } }, lean: 0.35, nodN: -0.1, dx: -74 })],                             /* grabbed again */
      [25.6, V({ leg: { L: { t: 0.4, k: 0.55 }, R: { t: -0.25, k: 0.45 } }, lean: 0.32, dx: -74 })],
      [26, V({ leg: { L: { t: 0.42, k: 0.6 }, R: { t: -0.05, k: 1.0 } }, lean: 0.36, nodN: 0.1, dx: -74 }), 'lin'],                       /* stomp into the back of the right knee */
      [27.6, V({ leg: K1, lean: 0.6, nodN: 0.3, dx: -75 }), 'out'],                                                                      /* the knee slams the floor */
      [29.5, V({ leg: K1, lean: 0.52, nodN: 0.25, dx: -75 })], [31, V({ leg: K1, lean: 0.25, nodN: -0.3, dx: -75 })], [32.4, V({ leg: K1, lean: 0.22, nodN: -0.35, dx: -75 })],
      [33.2, V({ leg: K1, lean: -0.2, nodN: -0.55, eyes: 'shut', dx: -75 }), 'lin'],                                                     /* CHOP: chest caves, thrown back */
      [34.4, V({ leg: { L: { t: 1.0, k: 0.7 }, R: { t: 0.2, k: 1.4 } }, lean: -0.65, nodN: -0.55, eyes: 'shut', dx: -74 }), 'out'],
      [36.6, V({ leg: { L: { t: 1.2, k: 0.25 }, R: { t: 0.8, k: 0.7 } }, lean: -1.1, nodN: -0.35, eyes: 'shut', dx: -72 })],
      [38.4, fl({ dx: -70 }), 'lin'], [39.6, fl({ dx: -70, air: 4, nodN: 0.18 }), 'out'], [41, fl({ dx: -70 })], [64, fl({ dx: -70 })] ];
    var RFK = [
      [6, mk({ leg: { L: { t: 0.35, k: 0.6 }, R: { t: -0.35, k: 0.5 } }, lean: 0.2, nodN: -0.15 })],
      [9, mk({ leg: { L: { t: 0.3, k: 0.6 }, R: { t: -0.4, k: 0.55 } }, lean: 0.12, nodN: -0.08 })],
      [11, mk({ leg: { L: { t: 0.25, k: 0.65 }, R: { t: -0.45, k: 0.6 } }, lean: 0.0 })],                                   /* catch */
      [13, mk({ leg: { L: { t: 0.75, k: 1.0 }, R: { t: -0.4, k: 0.5 } }, lean: 0.38, nodN: -0.15 })],                       /* left step in, yank */
      [15, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: -0.3, k: 0.6 } }, lean: 0.25 })],
      [17, mk({ leg: { L: { t: 0.6, k: 1.1 }, R: { t: -0.4, k: 0.8 } }, lean: 0.45, nodN: -0.3 })], [22.5, mk({ leg: { L: { t: 0.6, k: 1.1 }, R: { t: -0.4, k: 0.8 } }, lean: 0.45, nodN: -0.3 })],
      [24, mk({ leg: { L: { t: 0.3, k: 0.45 }, R: { t: -0.2, k: 0.35 } }, lean: 0.2, nodN: -0.1 })],                        /* re-grab, weight on the left leg */
      [25.3, mk({ leg: { L: { t: 0.25, k: 0.4 }, R: { t: 0.95, k: 1.75 } }, lean: 0.05, nodN: -0.05 })],                    /* chamber */
      [26, mk({ leg: { L: { t: 0.2, k: 0.35 }, R: { t: 0.55, k: 0.15, f: 0.4 } }, lean: 0.18, nodN: 0 }), 'lin'],           /* STOMP */
      [27.6, mk({ leg: { L: { t: 0.35, k: 0.55 }, R: { t: -0.15, k: 0.4 } }, lean: 0.32, nodN: -0.1 })],
      [31, mk({ leg: { L: { t: 0.4, k: 0.65 }, R: { t: -0.25, k: 0.45 } }, lean: 0.2, nodN: -0.1 })],
      [32.4, mk({ leg: { L: { t: 0.4, k: 0.7 }, R: { t: -0.3, k: 0.45 } }, lean: 0.05, nodN: -0.05 })],                     /* wind-up */
      [33.2, mk({ leg: { L: { t: 0.6, k: 1.0 }, R: { t: -0.3, k: 0.5 } }, lean: 0.55, nodN: -0.3 }), 'lin'],                /* CHOP */
      [35, mk({ leg: { L: { t: 0.55, k: 0.9 }, R: { t: -0.3, k: 0.5 } }, lean: 0.4, nodN: -0.25 })],
      [40, mk({ leg: { L: { t: 0.2, k: 0.35 }, R: { t: -0.3, k: 0.4 } }, lean: 0.2 })], [48, STAND] ];
    F.TD2.CSRF = mkMove({ who: 'RYO', side: 'front', meet: [[24.8, 26, 27.2, 'R', 'ank', 'kneeR', [3, 0]]], N: 50, ko: 33.2, slo: 32.4, hs: 0.3, hitSnd: 'opn_punch', ak: RFK, vk: RFV, endTurn: 0,
      ayaw: function (f) { return RFY * ez(seg(f, 13.6, 17)) + (2 * Math.PI - RFY) * ez(seg(f, 27.8, 30.2)); }, /* Ernest Dec 15: once he is on one knee Ryo comes back round to his FRONT (turning through his own front, face showing) for the chop */
      gyo: function (f, K) { return 9 * K * Math.sin(Math.PI * seg(f, 27.8, 30.6)); }, /* the circle passes on the near side of him */
      run: function (f) { var w = ez(seg(f, 15.5, 17)) * (1 - ez(seg(f, 22.4, 24))); return w > 0.01 ? [((f - 15.5) / 6.5) % 1, w] : null; },
      pup: function (f) { return f < 10.5 ? null : f < 15 ? 1 : f < 21 ? 2 : f < 26 ? 0 : f < 28 ? 1 : f < 33.2 ? 3 : f < 38.4 ? 1 : null; },
      mood: function (f) { return f >= 11 && f < 26 ? 'surp' : f >= 26 && f < 28 ? 'pain' : f >= 28 && f < 33.2 ? 'surp' : f >= 33.2 && f < 48 ? 'pain' : null; },
      rate: RT([[6, 1.0], [8.5, 1.1], [11, 1.3], [11.25, 0.07], [15, 1.0], [24, 1.25], [25.3, 1.0], [26, 1.4], [26.25, 0.07], [27.6, 1.0], [29.5, 1.1], [31, 1.0], [32.4, 1.0], [33.2, 0.6], [38.4, 0.95], [44, 1.1], [99, 1.4]]),
      solve: function (C, vic, o, K, va) { var c11 = C.v(11, 'chest'), fx = [c11[0] + Math.sin(va) * 27 * K, c11[1]]; C.xc = fx[0] - C.a(11, 'shL')[0] - 38 * K;
        var kb = C.v(26, 'kneeR'); C.xg = kb[0] + 3 * K - C.a(26, 'toeR', RFY)[0]; C.xh = C.xg - 4 * K;
        var nk = C.v(33.2, 'neck'); C.cb = [nk[0] + Math.sin(va) * 5 * K, nk[1] + 6 * K]; C.xf = C.cb[0] - C.a(33.2, 'shR', 2 * Math.PI)[0] - 30 * K; },
      ax: function (f, C, K) { return f < 11 ? C.xc : f < 15 ? lerp(C.xc, C.xc + 4 * K, ez(seg(f, 11, 13))) : f < 24 ? lerp(C.xc + 4 * K, C.xg, ez(seg(f, 15.5, 23.6))) : f < 27.8 ? C.xg : f < 30.6 ? lerp(C.xg, C.xf, ez(seg(f, 27.8, 30.6))) : f < 35 ? C.xf : lerp(C.xf, C.xf - 18 * K, ez(seg(f, 35, 44))); }, /* round to his front; he falls back away from Ryo, who settles a body length off */
      hands: function (f, aP, ao, vic, vP, vo, va, K, C, out) { var Jv = jts(vic, vP), aJ = jts('RYO', aP), r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao), sh = scr(aJ.shR, ao), w;
        if (f < 16) { w = ez(seg(f, 10.4, 11)) * (1 - ez(seg(f, 14.2, 15.6))); if (w > 0.01) { var fp = fist(Jv, vo, va, K); if (f > 11.5) fp = lerp(fp, [fp[0] + 6 * K, fp[1] + 5 * K], ez(seg(f, 11.5, 13))); rch('RYO', aP, 'L', lerp(l0, fp, w), ao, -6); out.ov = [['handL', 'elL']]; } }
        else if (f < 36) { var ar = sA(Jv.shR, vo, va), hb = sA(Jv.head, vo, va), back = -Math.sin(va); ar = [ar[0] + back * 2 * K, ar[1] + 9 * K]; hb = [hb[0] + back * 4 * K, hb[1] - 1 * K];
          var tL = lerp(ar, hb, ez(seg(f, 29, 31))); w = ez(seg(f, 22.6, 24)) * (1 - ez(seg(f, 33.6, 35.6))); if (w > 0.01) rch('RYO', aP, 'L', lerp(l0, tL, w), ao, -6);
          if (f >= 30) { var up = [sh[0] + 6 * K, sh[1] - 24 * K], tR = f < 32.4 ? lerp(r0, up, ez(seg(f, 30, 32))) : f < 33.2 ? lerp(up, C.cb, Math.pow(seg(f, 32.4, 33.2), 1.3)) : lerp(C.cb, r0, ez(seg(f, 33.8, 36))); rch('RYO', aP, 'R', tR, ao, 6); }
          out.ov = f >= 23 ? [['handL', 'elL'], ['handR', 'elR']] : []; if (f >= 28.6) { out.front = 1; out.ov = []; } }
        if (f >= 25.2 && f < 27) out.ov.push(['kneeR', 'ankR', 8], ['ankR', 'toeR', 7]); },
      fxPt: function (Jv, vP, vo, va, K) { var n = sA(Jv.neck, vo, va); return [n[0] + Math.sin(va) * 5 * K, n[1] + 6 * K]; }, floorX: function (Jv, vo, va) { return sA(Jv.pel, vo, va)[0]; },
      cues: [[8.5, function (X) { X.snd('whoosh_c', 0.26, 1.3); }], [11, function (X) { X.snd('hit_c', 0.42, 1.2); X.shake(1.2, 120); }], [12.5, function (X) { X.snd('whoosh_b', 0.3, 1.1); }], [16, function (X) { X.snd('whoosh_c', 0.2, 1.0); }],
        [24, function (X) { X.snd('hit_c', 0.3, 1.1); }], [26, function (X) { X.snd('kick', 0.62, 0.85); X.thump(0.4); X.shake(2.4, 170); }], [27.6, function (X) { X.snd('hit_c', 0.4, 0.6); X.shake(1.6, 140); }],
        [32.2, function (X) { X.snd('whoosh_c', 0.3, 1.4); }], [38.4, function (X, S, K) { X.slam(S, K); }], [44, function (X) { X.unduck(0.4); }]] });

    var GC = null;
    F.TD2.paintCS = function (g, S, K) { var a = S.list[0], v = S.list[1], ang = S.A, aA = a.A != null ? a.A : ang; A = aA;
      var ro = { A: aA, cx: a.o.cx, gy: a.o.gy, k: K, pitch: 0 }, vo2 = { A: v.o.A, cx: v.o.cx, gy: v.o.gy, k: v.o.k || K, pitch: 0 }, keep = F.VARS.AOI.sword;
      if (S.ghost && S.ghost.length) { var cw = g.canvas.width, ch = g.canvas.height, tr = g.getTransform(); if (!GC) GC = document.createElement('canvas'); if (GC.width !== cw || GC.height !== ch) { GC.width = cw; GC.height = ch; } var x = GC.getContext('2d');
        var g0 = S.ghost[S.ghost.length - 1], yS = a.o.gy - 62 * K; g.save(); var lg = g.createLinearGradient(g0.o.cx - 20 * K, 0, a.o.cx, 0); lg.addColorStop(0, 'rgba(40,44,56,0)'); lg.addColorStop(1, 'rgba(52,56,70,' + Math.min(0.32, S.ghost[0].a * 0.5).toFixed(3) + ')');
        g.fillStyle = lg; g.beginPath(); g.ellipse((g0.o.cx + a.o.cx) / 2, yS, Math.abs(a.o.cx - g0.o.cx) / 2 + 14 * K, 30 * K, 0, 0, 7); g.fill(); g.restore(); /* the dash streak */
        for (var i = S.ghost.length - 1; i >= 0; i--) { var gq = S.ghost[i]; if (gq.a <= 0.02) continue; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cw, ch); x.setTransform(tr);
          F.use(a.who); F.figure(x, cl(gq.P), { A: ang, cx: gq.o.cx, gy: gq.o.gy, k: K, pitch: 0 }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(34,38,50,.78)'; x.fillRect(0, 0, cw, ch); x.globalCompositeOperation = 'source-over';
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = gq.a; g.drawImage(GC, 0, 0); g.restore(); } }
      if (a.sw) F.VARS.AOI.sword = 0;
      try { var J2 = null, swd = function () { if (!a.sw) return; A = aA; J2 = J2 || jts(a.who, a.P); sayaL(g, scr(J2.handR, ro), a.sw.ang, K, a.sw.L); };
        if (a.front) { F.use(v.who); F.figure(g, cl(v.P), vo2); F.use(a.who); F.figure(g, cl(a.P), ro); swd(); }
        else { F.use(a.who); F.figure(g, cl(a.P), ro); if (a.swBack) swd(); F.use(v.who); F.figure(g, cl(v.P), vo2); A = aA;
          if (a.ov && a.ov.length) { var J = jts(a.who, a.P); g.save(); g.beginPath(); a.ov.forEach(function (pr) { var p = scr(J[pr[0]], ro), q = scr(J[pr[1]], ro), r0 = (pr[2] || 6.5) * K; for (var t = 0; t <= 1.001; t += 0.25) { var c0 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; g.moveTo(c0[0] + r0, c0[1]); g.arc(c0[0], c0[1], r0, 0, 7); } });
            g.clip(); F.use(a.who); F.figure(g, cl(a.P), ro); g.restore(); }
          if (!a.swBack) swd(); } } finally { F.VARS.AOI.sword = keep; A = ang; } }; /* @@CSC3_END */
