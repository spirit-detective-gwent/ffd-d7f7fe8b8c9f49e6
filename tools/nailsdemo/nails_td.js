  /* @@NAILSDEMO (Ernest, Dec 11 2026): the Ch2 Alley Cat lesson. Nails's own takedown on Sabu, shown to Ryo: he slips up behind him, a REAR CHOKE
   * (right forearm across the throat, left hand behind the head), hauls him back onto his chest and up on his toes, Sabu kicks and claws, goes limp,
   * then Nails sinks to one knee and drives him down flat on his back (KO; non-lethal, out cold). Same rig, shading and ink as every sprite (Nails's
   * overworld sheets were baked from this rig's VARS by tools/bossredraw/boss.js); Sabu is his own sprite on the skeleton (FFF_SPV), so he reacts
   * (startle half-turn, surprise, pain face, flailing frames) and lies flat on the floor at his own scale. Grounded: a brief slowdown + a hit-stop on
   * the grab, push-in + small shake, then slow motion over the last inches of the drive into the floor, hit-stop, shake, dust (AC2 fx). No decorations. */
  F.VARS.NAILS = F.VARS.NAILS || { S: { hipY: 90, hipX: 12.5, thigh: 46, shin: 43, foot: 19, torso: 62, shX: 31, uarm: 29, farm: 27, neck: 4, headR: 21 },
    COL: { coat: '#e8dcb8', coatIn: '#b8a67a', trim: '#cbbd94', shirt: '#d9a03a', spot: '#6a3a10', pants: '#e2d6b2', shoe: '#5a3420', sole: '#2a1a12',
      skin: '#e0a882', hair: '#1e1a1c', hairD: '#3a3236', cuff: '#cbbd94', belt: '#3a2a1c', mouth: '#7a3a34', brow: '#1a1416' },
    coat: { len: 24, cut: 9, rT: 32, rM: 28, rB: 33, fl: 0.25, zT: 15, zM: 17, zB: 18, lining: 0, kanji: 0, gap: 0.1, back: 'vent' }, chest: 'leopard', chain: 1, lapel: 1,
    hair: 'perm', pk: 1, shades: 'rect', band: 0, legR: [15.5, 13.5, 9], armR: [11.5, 10], nails: 1, collar: 4.6, scowl: 1,
    loafer: 1, shoeC: { up: '#5a3420', upH: '#7e5236', upS: '#3a2012', sole: '#2a1a12', welt: '#4a2c1a', lace: '#2a1a12' } }; /* tools/bossredraw/boss.js VARS.NAILS + his brown loafers */
  var AN = PI / 2 - 0.7; /* camera for this pair: more frontal than Ryo's (his face, behind the shades, reads instead of the shaded side) */
  function r0k(S, K) { return S.list[0].o.k || K; }
  function nAng(f) { return AN + (PI / 2 - 0.06 - AN) * ez((f - 61) / 10); } /* at the end he turns square to us, as his overworld sprite stands (the hand-off to the sprite is seamless) */
  var NKN = { L: { t: 1.3, k: 2.5, f: -0.6 }, R: { t: 0.25, k: 1.75, f: -0.3 } }; /* one knee down, the other foot planted */
  function nh(l, o) { return mk(Object.assign({ leg: { L: { t: 0.4, k: 0.45 }, R: { t: -0.45, k: 0.25 } }, lean: l, nodN: 0.2 }, o || {})); } /* the standing hold: wide base, hips in */
  var NK = [ /* Nails, facing right, behind him */
    [12, mk({ leg: { L: { t: 0.55, k: 0.95 }, R: { t: -0.25, k: 0.5 } }, arm: { L: { a: 0.45, b: 0.9 }, R: { a: 0.35, b: 0.9 } }, lean: 0.45, nodN: -0.25 })],    /* last soft step, low */
    [15.5, mk({ leg: { L: { t: 0.45, k: 0.6 }, R: { t: -0.3, k: 0.35 } }, arm: { L: { a: 1.75, b: 1.1, s: 0.35 }, R: { a: 1.85, b: 1.0, s: 0.35 } }, lean: 0.22, nodN: -0.1 })], /* rises behind him, arms open */
    [18, mk({ leg: { L: { t: 0.38, k: 0.38 }, R: { t: -0.38, k: 0.22 } }, lean: -0.02, nodN: 0.1 }), 'lin'],                                                    /* the arm snaps round the neck */
    [21, nh(-0.34)], [25, nh(-0.22)], [28, nh(-0.38)], [31, nh(-0.26)], [34, nh(-0.34)], [38, nh(-0.3)],                                                          /* hauls him back; rides the kicks */
    [44, mk({ leg: { L: { t: 1.1, k: 1.9 }, R: { t: 0.0, k: 1.4 } }, lean: 0.3, nodN: 0.1 })],                                                                  /* sinks, lowering him */
    [45.5, mk({ leg: NKN, lean: 0.5, nodN: -0.1 })],
    [47, mk({ leg: NKN, lean: 0.92, nodN: -0.35 }), 'lin'],                                                                                                           /* drives him into the floor = KO */
    [49, mk({ leg: NKN, lean: 0.74, nodN: -0.25 })], [57, mk({ leg: NKN, lean: 0.66, nodN: -0.3 })],                                                                   /* holds a beat */
    [60, mk({ leg: NKN, arm: { L: { a: 0.6, b: 0.6 }, R: { a: 0.55, b: 0.6 } }, lean: 0.6, nodN: -0.3 })],                                                             /* lets go */
    [65, mk({ leg: { L: { t: 0.6, k: 1.0 }, R: { t: -0.15, k: 0.6 } }, arm: { L: { a: 0.3, b: 0.9 }, R: { a: 0.3, b: 0.9 } }, lean: 0.35, nodN: -0.15 })],          /* rising */
    [72, mk({ leg: { L: { t: 0.06, k: 0.1 }, R: { t: -0.08, k: 0.08 } }, arm: { L: { a: 0.12, b: 0.5 }, R: { a: 0.1, b: 0.45 } }, lean: 0.04, nodN: -0.05 })]          /* stands over him */
  ];
  function vm(o) { return mk(Object.assign({ mouth: 'pain' }, o)); }
  function vlimp(air) { return mk({ leg: { L: { t: 0.22, k: 0.5 }, R: { t: 0.3, k: 0.6 } }, arm: { L: { a: 0.3, b: 0.25 }, R: { a: 0.25, b: 0.3 } }, lean: -0.4, nodN: 0.45, air: air, eyes: 'shut', mouth: 'pain' }); }
  var VN = [ /* Sabu, facing away (right) */
    [0, UP], [17.4, UP],
    [18, vm({ leg: { L: { t: 0.1, k: 0.15 }, R: { t: -0.05, k: 0.1 } }, arm: { L: { a: 1.2, b: 1.3 }, R: { a: 1.1, b: 1.4 } }, lean: -0.16, nodN: -0.3, air: 2 }), 'lin'],        /* the arm takes his neck */
    [21, vm({ leg: { L: { t: 0.35, k: 0.5 }, R: { t: 0.05, k: 0.2 } }, arm: { L: { a: 2.0, b: 1.5 }, R: { a: 1.9, b: 1.6 } }, lean: -0.36, nodN: -0.45, air: 6 }), 'out'],        /* hauled back, up on his toes */
    [24, vm({ leg: { L: { t: 0.95, k: 1.3 }, R: { t: 0.15, k: 0.3 } }, arm: { L: { a: 2.1, b: 1.4 }, R: { a: 1.8, b: 1.6 } }, lean: -0.42, nodN: -0.35, air: 9 })],             /* kicks */
    [27, vm({ leg: { L: { t: 0.2, k: 0.35 }, R: { t: 1.05, k: 1.4 } }, arm: { L: { a: 1.9, b: 1.6 }, R: { a: 2.1, b: 1.3 } }, lean: -0.34, nodN: -0.5, air: 7 })],
    [30, vm({ leg: { L: { t: 0.85, k: 1.1 }, R: { t: 0.3, k: 0.5 } }, arm: { L: { a: 2.0, b: 1.5 }, R: { a: 1.8, b: 1.5 } }, lean: -0.44, nodN: -0.3, air: 9 })],
    [33, vm({ leg: { L: { t: 0.35, k: 0.6 }, R: { t: 0.55, k: 0.85 } }, arm: { L: { a: 1.5, b: 1.2 }, R: { a: 1.4, b: 1.3 } }, lean: -0.4, nodN: -0.15, air: 7 })],           /* weaker */
    [36, vlimp(6)], [40, vlimp(5)],                                                                                                                                          /* goes limp: arms drop, head lolls */
    [44, mk({ leg: { L: { t: 1.45, k: 0.6 }, R: { t: 1.3, k: 0.75 } }, arm: { L: { a: 0.4, b: 0.3 }, R: { a: 0.35, b: 0.3 } }, lean: -0.45, nodN: 0.3, air: 0, eyes: 'shut', mouth: 'pain' })], /* sat down on the floor in the hold, legs out */
    [46.2, mk({ leg: { L: { t: 1.55, k: 0.55 }, R: { t: 1.4, k: 0.7 } }, arm: { L: { a: 0.9, b: 0.3, s: 0.4 }, R: { a: 0.8, b: 0.3, s: 0.4 } }, lean: -0.95, nodN: 0.05, air: 0, eyes: 'shut', mouth: 'pain' })], /* tipped back off his seat */
    [46.6, mk({ leg: { L: { t: 1.7, k: 0.45 }, R: { t: 1.5, k: 0.6 } }, arm: { L: { a: 1.4, b: 0.3, s: 0.5 }, R: { a: 1.2, b: 0.4, s: 0.5 } }, lean: -1.25, nodN: -0.2, air: 0, eyes: 'shut', mouth: 'pain' }), 'lin'], /* the last inches (slow motion) */
    [47, mk(Object.assign({}, FLAT, { leg: { L: { t: 1.9, k: 1.1 }, R: { t: 1.8, k: 1.0 } }, arm: { L: { a: 2.2, b: 0.3, s: 0.6 }, R: { a: 2.0, b: 0.4, s: 0.6 } }, nodN: -0.6, air: 0 })), 'lin'], /* slammed flat: knees jerk up, head snaps */
    [48.2, mk(Object.assign({}, FLAT, { air: 3.5, leg: { L: { t: 1.45, k: 0.4 }, R: { t: 1.4, k: 0.5, s: 0.16 } }, nodN: 0.25 })), 'out'],                                  /* the bounce */
    [49.6, mk(FLAT)], [72, mk(FLAT)]
  ];
  function pupN(f) { return f < 17.4 || f >= 47 ? null : f >= 36 ? 2 : [2, 0, 3, 0][Math.floor((f - 17.4) / 2.6) % 4]; } /* flailing hurt frames while he fights the hold; limp after */
  F.TD2.NAILS = { N: 73, ko: 47, slo: 46.2, hs: 0.12, hitSnd: 'opn_blunt',
    mood: function (f) { return f >= 13.6 && f < 16.6 ? 'startle' : f >= 16.6 && f < 19.5 ? 'surp' : f >= 19.5 && f < 36 ? 'pain' : null; },
    rate: function (f) { return f < 12 ? 0.85 : f < 16.4 ? 1.05 : f < 18 ? 0.32 : f < 18.14 ? 0.03 : f < 21 ? 1.25 : f < 36 ? 0.55 : f < 40 ? 0.8 : f < 46.2 ? 0.95 : f < 47 ? 0.08 : f < 58 ? 0.9 : 1.2; },
    state: function (f, vic, o, K) { A = AN; var KA = K * (o.ak || 1);
      var vx = o.vx, pull = -7 * K * ez((f - 18) / 3), vo = { cx: vx + pull, gy: o.gy, k: K }, z0 = { cx: 0, gy: 0, k: KA }, vP = trk(VN, f), aP, ax, C = this._c, pf = pupN(f); if (pf != null) { vP.pup = 1; vP.pupF = pf; }
      if (!C || C.vic !== vic || C.K !== K || C.KA !== KA) { C = this._c = { vic: vic, K: K, KA: KA, xs: [] }; var r = 0, prev = null;
        for (var i = 0; i <= 12; i++) { var P = F.rotoCw(i / 12, 'NAILS'), J = jts('NAILS', P), st = P.stance, x = { L: J.ankL[0] * Math.cos(A) + J.ankL[2] * Math.sin(A), R: J.ankR[0] * Math.cos(A) + J.ankR[2] * Math.sin(A) }; if (prev) r -= x[st] - prev[st]; prev = x; C.xs.push(r); }
        var vo21 = { cx: vx - 7 * K, gy: o.gy, k: K }, Jv = jts(vic, VN[3][1]), vch = scr(Jv.pel, vo21), Jn = jts('NAILS', NK[3][1]), nch = scr(Jn.pel, z0);
        C.xC = vch[0] - nch[0] - 26 * K; /* his hips tight behind Sabu's */
        var Jf = jts(vic, mk(FLAT)), vh = scr(Jf.head, vo21), Jk = jts('NAILS', NK[7][1]), kk = scr(Jk.kneeL, z0); C.xK = vh[0] - kk[0] - 30 * K; /* kneels at his head */
        C.x12 = C.xC - 40 * K; }
      if (f < 12) { aP = F.rotoCw(f / 12, 'NAILS'); ax = C.x12 + (C.xs[Math.floor(f)] - C.xs[12]) * KA; }
      else { aP = trk(NK, f); ax = f < 18 ? lerp(C.x12, C.xC, ez((f - 12) / 6)) : f < 38 ? C.xC + 2 * K * Math.sin((f - 18) * 0.9) * (1 - ez((f - 34) / 4)) : f < 44 ? lerp(C.xC, C.xC - 8 * K, ez((f - 38) / 6)) : f < 46.8 ? lerp(C.xC - 8 * K, C.xK, ez((f - 44) / 2.8)) : f < 60 ? C.xK : lerp(C.xK, C.xK - 18 * K, ez((f - 60) / 12)); }
      aP.mouth = 'grit'; var ao = { cx: ax, gy: o.gy, k: KA };
      /* the choke: right forearm across the front of his throat, left hand cupping the back of his head (f16.6 -> lets go f60) */
      var w = ez((f - 16.6) / 1.4) * (1 - ez((f - 57) / 3)), hk = w > 0.01;
      if (hk) { var Jv2 = jts(vic, vP), nk = scr(Jv2.neck, vo), hd = scr(Jv2.head, vo), aJ = jts('NAILS', aP), r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao);
        reach('NAILS', aP, 'R', lerp(r0, [nk[0] + 11 * K, nk[1] + 2 * K], w), ao, 6);
        reach('NAILS', aP, 'L', lerp(l0, [hd[0] - 9 * K, hd[1] + 1 * K], w), ao, -6); }
      var Jv3 = jts(vic, vP);
      return { f: f, list: [{ who: 'NAILS', P: aP, o: ao, hk: hk }, { who: vic, P: vP, o: vo }], fxPt: scr(Jv3.chest, vo), floorX: scr(Jv3.chest, vo)[0], slamX: scr(Jv3.pel, vo)[0], drift: 0 }; },
    cues: [[13.6, function (X) { X.snd('whoosh_c', 0.22, 0.9); }], /* the soft last step: he hears it */ [16.4, function (X) { X.snd('whoosh_b', 0.3, 0.7); X.duck(); }], /* the grab coming: music ducks */
      [18, function (X) { X.thump(0.46); X.snd('hit_c', 0.3, 0.6); X.shake(2.4, 180); X.push(260); }], /* the forearm takes his throat: hit-stop (rate), push-in, shake */
      [21.5, function (X) { X.snd('kick', 0.16, 0.7); }], [26.5, function (X) { X.snd('kick', 0.14, 0.65); }], [31, function (X) { X.snd('kick', 0.1, 0.6); }], /* heels scuffing the floor */
      [48.2, function (X) { X.thud(); }], /* the bounce */ [60, function (X) { X.unduck(0.4); }] /* he lets go: the music comes back up */] };
  /* paint: Nails behind (drawn first), Sabu over him, then Nails's choking forearm + the hand behind the head laid back over Sabu (clip of the same figure) */
  F.TD2.paintNails = function (g, S, K) { A = AN; var KA = r0k(S, K); var r = S.list[0], v = S.list[1];
    var ro = { A: nAng(S.f), cx: r.o.cx, gy: r.o.gy, k: KA, pitch: 0 }, vo2 = { A: A, cx: v.o.cx, gy: v.o.gy, k: K, pitch: 0 };
    g.save(); g.fillStyle = 'rgba(8,10,22,.34)'; g.beginPath(); g.ellipse(r.o.cx, r.o.gy + 1, 22 * KA, 6 * KA, 0, 0, 7); g.fill(); g.restore(); /* the contact shadow his sprite has */
    F.use('NAILS'); F.figure(g, cl(r.P), ro); F.use(v.who); F.figure(g, cl(v.P), vo2); if (!r.hk) return;
    var J = jts('NAILS', r.P), P = function (k) { return scr(J[k], ro); }, M = function (a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    g.save(); g.beginPath(); var R0 = 6.8 * KA, ci = function (p, rr) { g.moveTo(p[0] + rr, p[1]); g.arc(p[0], p[1], rr, 0, 7); };
    var h = P('handR'), e = P('elR'); ci(h, R0); ci(M(h, e, 0.33), R0 * 0.9); ci(M(h, e, 0.66), R0 * 0.85); ci(e, R0 * 0.8);
    var h2 = P('handL'); ci(h2, R0 * 0.95); if (S.f < 44) { var hh = P('head'); ci([hh[0], hh[1] - 2 * KA], 18 * KA); } /* his head over Sabu's in the standing hold: his face reads */
    g.clip(); F.use('NAILS'); F.figure(g, cl(r.P), ro); g.restore(); };
