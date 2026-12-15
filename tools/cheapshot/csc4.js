  /* @@CSC3 v4 (Gwent Game, Ernest t4359u-t4367u, Dec 15 2026): the four Cheap Shot follow-ups rebuilt from Ernest's own descriptions + his reference clips,
   * on THIS takedown engine exactly like the Alley Cats (tools/cheapshot/csc4.js, patched in by tools/cheapshot/patch.py): the hero is the cel rig with 7-step IK
   * (reach) gluing hands / knee / foot / the sheathed sword onto the enemy's joints; the enemy is his own sprite cut onto a skeleton track keyed on the SAME
   * story frames (FFF_SPV pupPaint, @@AC2PUP: he reacts on every hit) with his face reacting (@@AC2FACE startle -> surp -> pain). Grounded, fast, a short
   * slowdown + hit-pause on each contact (rate curve), the final hit = ko (slow motion over the last inches, hit-stop, push-in, capped warm flash, shake,
   * dust); battle starts on that impact frame when his crew fights on, else the move plays out and the hero recovers. No fox fire, no name cards, no blood,
   * Aoi's sword stays sheathed (saya / blunt side only). Frames 0-6 = the dash (crouch-run on the lead's own rig + indigo afterimages + streak).
   * CSAB Aoi BACK (Sifu): two-handed sweep of the saya into the backs of his knees -> he drops onto both knees; the saya under his arm cranks an arm bar (arch
   *      back, then forced down nearly double); knee while the lock holds; a sharp knee to his face just before he hits the floor; flat on his stomach; the
   *      saya held vertical, its blunt end driven into the middle of his upper back (FINAL IMPACT).
   * CSAF Aoi FRONT (Sifu): he steps in with a right punch, she catches the wrist, steps deep behind his leg (pivots to his back), the saya under his armpit
   *      bends him BACKWARD over her bent knee; her other knee into the back of his head; saya pulled free, his head smashed to the floor (FINAL IMPACT).
   * CSRB Ryo BACK = German suplex (Benoit, short man): waist lock, hips dropped LOW with the legs slid under, pop + bridge (about 0.5 s, brief slowdown at the
   *      top), he lands on his upper back / shoulders (FINAL IMPACT), Ryo lets go on impact, back-rolls over his shoulder and snaps up facing him.
   * CSRF Ryo FRONT: punch caught at the wrist, yanked so he stumbles past; Ryo runs in behind his right shoulder, re-grabs, stomp kick into the BACK of his
   *      right knee (he drops onto that knee), left hand to the back of his head, rigid open-hand chop across the collarbone (FINAL IMPACT), he falls back flat. */
  (function () {
    function sA(p, o, ang) { return [o.cx + (p[0] * Math.cos(ang) + p[2] * Math.sin(ang)) * o.k, o.gy - p[1] * o.k]; }
    function dashX(f, C) { var u = 1 - Math.pow(1 - Math.max(0, Math.min(1, f / 6)), 2.2); return C.x0 + (C.xc - C.x0) * u; }
    function RT(t) { return function (f) { for (var i = 0; i < t.length; i++) if (f < t[i][0]) return t[i][1]; return t[t.length - 1][1]; }; } /* rate table [[f below, rate], ...] */
    /* reach() that survives the attacker yaw (ayaw) passing behind the victim: Jacobian-transpose step on the forward (z) and lateral (x) offsets */
    /* numeric Gauss-Newton on the 3 ik offsets: holds through any yaw and through inverted torsos (bridges, rolls) */
    function rch(who, P, sd, tgt, o, lat) { var a = P.arm[sd]; if (!a.ik) { var J0 = jts(who, P); a.ik = [lat || 0, J0['sh' + sd][1] - J0.pel[1] - 20, 20]; } var hn = 'hand' + sd;
      for (var it = 0; it < 5; it++) { var h = scr(jts(who, P)[hn], o), ex = tgt[0] - h[0], ey = tgt[1] - h[1]; if (ex * ex + ey * ey < 0.04) break; var Jc = [];
        for (var i = 0; i < 3; i++) { a.ik[i] += 1; var h2 = scr(jts(who, P)[hn], o); a.ik[i] -= 1; Jc.push([h2[0] - h[0], h2[1] - h[1]]); }
        var m00 = 0.02, m01 = 0, m11 = 0.02; for (i = 0; i < 3; i++) { m00 += Jc[i][0] * Jc[i][0]; m01 += Jc[i][0] * Jc[i][1]; m11 += Jc[i][1] * Jc[i][1]; }
        var det = m00 * m11 - m01 * m01, u = (m11 * ex - m01 * ey) / det, v = (m00 * ey - m01 * ex) / det; for (i = 0; i < 3; i++) a.ik[i] += Jc[i][0] * u + Jc[i][1] * v; } return P; }
    /* leg IK for contacts: Gauss-Newton on the thigh (knee strikes) or thigh + knee bend (foot strikes) so the attacker's knee / ankle lands on the point; what the leg can't reach
     * upward is made up by a small hop (air), so knees and stomps truly meet every build's head, chest and knees */
    function legTo(who, P, sd, jn, tgt, o) { var L = P.leg[sd], ks = jn === 'ank' ? ['t', 'k'] : ['t'], nm = jn + sd, h, e = [0, 0];
      for (var it = 0; it < 6; it++) { h = scr(jts(who, P)[nm], o); e = [tgt[0] - h[0], tgt[1] - h[1]]; if (e[0] * e[0] + e[1] * e[1] < 0.04) break; var Jc = [];
        for (var i = 0; i < ks.length; i++) { L[ks[i]] += 0.02; var h2 = scr(jts(who, P)[nm], o); L[ks[i]] -= 0.02; Jc.push([(h2[0] - h[0]) / 0.02, (h2[1] - h[1]) / 0.02]); }
        if (ks.length === 1) { var d1 = Jc[0][0] * Jc[0][0] + Jc[0][1] * Jc[0][1] + 1e-3; L.t += (Jc[0][0] * e[0] + Jc[0][1] * e[1]) / d1; }
        else { var a = Jc[0][0], b = Jc[1][0], c = Jc[0][1], d = Jc[1][1], det = a * d - b * c; if (Math.abs(det) < 1e-3) det = det < 0 ? -1e-3 : 1e-3; L.t += (d * e[0] - b * e[1]) / det; L.k += (-c * e[0] + a * e[1]) / det; }
        L.t = Math.max(-1.3, Math.min(2.3, L.t)); if (L.k != null) L.k = Math.max(0, Math.min(2.4, L.k)); }
      h = scr(jts(who, P)[nm], o); return [tgt[0] - h[0], tgt[1] - h[1]]; }
    /* D.meet: [[f0, fc, f1, side, 'knee' | 'ank', his joint, [dx, dy] rig units on him]]: blended in to fc and out by f1 */
    function torsoPt(who, aP, sd, ao, p, q) { var k = scr(jts(who, aP)['knee' + sd], ao), vx = q[0] - p[0], vy = q[1] - p[1], u = Math.max(0.25, Math.min(0.85, ((k[0] - p[0]) * vx + (k[1] - p[1]) * vy) / (vx * vx + vy * vy || 1))); return [p[0] + vx * u, p[1] + vy * u]; } /* the nearest point of his trunk (belly to upper chest) */
    function meetAll(D, f, aP, ao, vic, vP, vo, va) { if (!D.meet) return; var Jv = null;
      D.meet.forEach(function (m) { if (f <= m[0] || f >= m[2]) return; var w = f < m[1] ? ez(seg(f, m[0], m[1])) : 1 - ez(seg(f, m[1], m[2])); if (w < 0.01) return; Jv = Jv || jts(vic, vP);
        var t = m[5] === 'torso' ? torsoPt(aP._who, aP, m[3], ao, sA(Jv.pel, vo, va), sA(Jv.neck, vo, va)) : sA(Jv[m[5]], vo, va), off = m[6] || [0, 0]; t = [t[0] + off[0] * vo.k, t[1] - off[1] * vo.k]; var o0 = cl(aP.leg[m[3]]), air0 = aP.air || 0, r = legTo(aP._who, aP, m[3], m[4], t, ao), sol = cl(aP.leg[m[3]]);
        for (var kk in sol) if (typeof sol[kk] === 'number' && typeof o0[kk] === 'number') aP.leg[m[3]][kk] = o0[kk] + (sol[kk] - o0[kk]) * w;
        if (Math.abs(r[0]) > 0.3) ao.cx += Math.max(-30 * ao.k, Math.min(30 * ao.k, r[0])) * w; /* what the leg can't reach sideways: she steps in */
        if (r[1] < 0) aP.air = air0 + Math.min(18, -r[1] / ao.k) * w;
        else if (r[1] > 1.5 * ao.k && m[4] === 'knee') { var os = aP.leg[m[3] === 'R' ? 'L' : 'R'], dk = Math.min(1.1, r[1] / (38 * ao.k)) * w; os.k = (os.k || 0) + dk; os.t = (os.t || 0) + dk * 0.5; legTo(aP._who, aP, m[3], m[4], t, ao); } }); } /* a short man: she sinks on her standing leg */
    function seg(f, a, b) { return Math.max(0, Math.min(1, (f - a) / (b - a))); }
    function eIn(u) { u = Math.max(0, Math.min(1, u)); return u * u; }
    /* pelvis height held free of the floor (thrown / bridging / rolling bodies): P.ph rig units, blended in by P.gw (grounded otherwise) */
    function fix(who, P) { if (!P.gw) return P; var Q = cl(P); Q.air = 0; F.use(who); F.grounded(Q); var J = F.joints(Q); P.air = (P.ph - J.pel[1]) * P.gw; var hh = Math.min(J.head[1], J.neck[1]) + P.air; if (hh < 11 && (who === 'RYO' || who === 'AOI')) P.air += 11 - hh; return P; } /* Ernest Dec 15: the HERO's head never goes under the floor (the victim's suplex impact is left as approved) (Ryo's roll after the suplex release drew it below the floor line, cut off from his body) */
    function at(who, P, o, ang, jn) { var a0 = A; A = ang; var J = jts(who, P), p = scr(J[jn], o); A = a0; return p; }
    function V(o) { return mk(Object.assign({ mouth: 'pain' }, o)); }
    function G(o, ph, gw) { var P = mk(o); P.ph = ph || 0; P.gw = gw == null ? (ph != null ? 1 : 0) : gw; return P; } /* a pose that can leave the floor */
    /* the sheathed sword: grip at the right hand, ang = screen direction of the blunt end (kojiri), L = foreshortening (1 = side on); line weight unchanged */
    function sayaL(g, h, ang, k, L) { L = L == null ? 1 : Math.max(0.18, L); var c = Math.cos(ang), s = Math.sin(ang), tip = [h[0] + c * 92 * k * L, h[1] + s * 92 * k * L], hil = [h[0] - c * 20 * k * L, h[1] - s * 20 * k * L];
      g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(h[0] + c * 5 * k * L, h[1] + s * 5 * k * L); g.lineTo(tip[0], tip[1]); g.lineWidth = 6.4 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 4.2 * k; g.strokeStyle = '#1a1822'; g.stroke();
      g.beginPath(); g.arc(tip[0], tip[1], 2.6 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill();
      g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(hil[0], hil[1]); g.lineWidth = 5.6 * k; g.strokeStyle = '#0c0b10'; g.stroke(); g.lineWidth = 3.6 * k; g.strokeStyle = '#2a2236'; g.stroke();
      g.beginPath(); g.arc(hil[0], hil[1], 3 * k, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#111'; g.stroke();
      g.beginPath(); g.ellipse(h[0] + c * 4 * k * L, h[1] + s * 4 * k * L, 2 * k, 5.6 * k, ang, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); g.stroke();
      g.beginPath(); g.ellipse(h[0], h[1], 4.4 * k, 4.2 * k, 0, 0, 7); g.fillStyle = '#f0c8a8'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#111'; g.stroke(); g.restore(); }
    function swTip(h, sw, K) { return [h[0] + Math.cos(sw.ang) * 92 * K * (sw.L == null ? 1 : sw.L), h[1] + Math.sin(sw.ang) * 92 * K * (sw.L == null ? 1 : sw.L)]; }
    function gripFor(pt, ang, L, u, K) { return [pt[0] - Math.cos(ang) * 92 * K * L * u, pt[1] - Math.sin(ang) * 92 * K * L * u]; } /* where the grip goes so the saya point u (0 grip .. 1 blunt end) sits on pt */
    var AFACE = Math.PI / 2 - 0.3; /* the attacker's front three-quarter view (Ryo's AR) */
    function mkMove(D) {
      var M = { N: D.N, ko: D.ko, slo: D.slo, hs: D.hs || 0.12, side: D.side, hitSnd: D.hitSnd, rate: D.rate, mood: D.mood, cues: D.cues, cs: 1, endTurn: D.endTurn || 0, lk: 1 };
      if (D.rate && D.lift) M.rate = function (f) { var r = D.rate(f); return f >= D.lift[0] && f < D.lift[1] ? r * M.lk : r; }; /* FFF_BODY: heavier builds lift slower */
      M.state = function (f, vic, o, K) { var b0 = D.who === 'AOI' ? AA : AR, aB = D.who === 'AOI' ? AFACE : AR, yw = D.yaw ? D.yaw(f) : 0, ang = b0 + yw, aang = aB + yw + (D.ayaw ? D.ayaw(f) : 0), /* Ernest Dec 15: Aoi's face shows (front three-quarter), never the back of her head */ vb = D.side === 'front' ? -b0 : b0, va = vb + yw, CS = root.FFF_CSC || {}; A = ang;
        var VS = o.vk || 1, KV = K * VS; M.lk = o.lift || 1; M.gw = o.girth || 1; /* FFF_BODY: the victim skeleton is sized to his own art (vk), the attacker to the hero */
        var C = this._c; if (!C || C.vic !== vic || C.K !== K || C.vs !== VS || C.vx !== o.vx || C.dxs !== CS.dx || C.dys !== CS.dy) { C = this._c = { vic: vic, K: K, vs: VS, vx: o.vx, gy: o.gy, dxs: CS.dx, dys: CS.dy };
          C.dx = Math.max(36, Math.min(130, Math.abs(CS.dx || 70))); C.dy = Math.max(-60, Math.min(10, CS.dy || 0));
          C.v = function (fr, jn) { var P = fix(vic, trk(D.vk, fr)), J = jts(vic, P); return sA(J[jn], { cx: o.vx + (P.dx || 0) * KV, gy: o.gy, k: KV }, vb); };
          C.a = function (fr, jn, ya) { var P = fix(D.who, trk(D.ak, fr)); return at(D.who, P, { cx: 0, gy: o.gy, k: K }, aB + (ya || 0), jn); };
          D.solve(C, vic, o, K, vb); C.x0 = Math.min(o.vx - C.dx, C.xc - 10 * K); }
        var vP = fix(vic, trk(D.vk, f)), dr = (vP.dx || 0) * KV, vo = { cx: o.vx + dr, gy: o.gy, k: KV }, pf = D.pup(f); if (pf != null) { vP.pup = 1; vP.pupF = pf; }
        var aP, ax, gy = o.gy + C.dy * (1 - ez(Math.min(1, f / 6))) + (D.gyo ? D.gyo(f, K) : 0);
        if (f < 6) { aP = F.rotoCw(f / 7, D.who); ax = dashX(f, C); if (f > 4) aP = lerp(aP, trk(D.ak, 6), ez((f - 4) / 2)); } else { aP = trk(D.ak, f); ax = D.ax(f, C, K); }
        if (D.run) { var rp = D.run(f); if (rp) aP = lerp(aP, F.rotoCw(rp[0], D.who), rp[1]); }
        fix(D.who, aP); aP.mouth = 'grit'; F.VARS[D.who].scowl = 1;
        A = aang; var ao = { cx: ax, gy: gy, k: K }, out = { sw: null, ov: [], front: 0, swBack: 0 }; aP._who = D.who; meetAll(D, f, aP, ao, vic, vP, vo, va); delete aP._who; D.hands(f, aP, ao, vic, vP, vo, va, K, C, out); A = ang;
        var Jv = jts(vic, vP), hd = sA(Jv.head, vo, va), pel = sA(Jv.pel, vo, va), gh = [];
        if (f < 13) { var fade = f < 6 ? 1 : 1 - (f - 6) / 7; for (var i = 1; i <= 4; i++) { var fb = Math.min(f, 6) - i * 1.15; if (fb < 0) break; gh.push({ P: F.rotoCw(fb / 7, D.who), o: { cx: dashX(fb, C), gy: o.gy + C.dy * (1 - ez(fb / 6)), k: K }, a: (0.66 - 0.11 * i) * fade }); } }
        return { f: f, A: ang, list: [{ who: D.who, P: aP, o: ao, A: aang, sw: out.sw, ov: out.ov, front: out.front, swBack: out.swBack, hk: out.ov.length > 0 }, { who: vic, P: vP, o: { cx: vo.cx, gy: vo.gy, k: KV, A: va } }], ghost: gh,
          fxPt: D.fxPt ? D.fxPt(Jv, vP, vo, va, K, out) : hd, floorX: D.floorX ? D.floorX(Jv, vo, va) : pel[0], slamX: pel[0], drift: dr }; };
      return M; }
    var UPg = { leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.06, k: 0.08 } } };
    var FDOWN = mk({ leg: { L: { t: -1.54, k: 0.04 }, R: { t: -1.5, k: 0.06, s: 0.06 } }, arm: { L: { a: 1.25, b: 0.3, s: 0.6 }, R: { a: 0.45, b: 0.2, s: 0.3 } }, lean: 1.56, nodN: 0.05, tilt: 0.3, eyes: 'shut', mouth: 'pain' }); /* face down, limp */
    var STAND = mk({ leg: { L: { t: 0.08, k: 0.14 }, R: { t: -0.1, k: 0.1 } }, arm: { L: { a: 0.15, b: 1.3, s2: -0.3 }, R: { a: 0.12, b: 1.4, s2: -0.3 } }, lean: 0.12, nodN: -0.12 });
    var ASTAND = mk({ leg: { L: { t: 0.06, k: 0.1 }, R: { t: -0.08, k: 0.12 } }, lean: 0.06, nodN: -0.08 });
    function fl(o) { return mk(Object.assign({}, FLAT, o || {})); }

    /* ================= CSAB: Aoi BACK (Sifu) ================= */
    var KNL = { L: { t: 0.1, k: 1.75, f: -0.5 }, R: { t: 0.05, k: 1.8, f: -0.5 } };
    var ABV = [ [0, UP], [7, UP], [13, V({ leg: UPg.leg, lean: 0.02, nodN: -0.05 })],
      [15, V({ leg: UPg.leg, lean: 0.0, nodN: -0.05 })],
      [15.8, V({ leg: { L: { t: 0.55, k: 1.25 }, R: { t: 0.5, k: 1.3 } }, lean: -0.3, nodN: -0.35 }), 'out'],                         /* the saya takes both knees: they fold */
      [18, V({ leg: { L: { t: 0.25, k: 1.6 }, R: { t: 0.2, k: 1.65 } }, lean: 0.25, nodN: 0.1 })],
      [19.5, V({ leg: KNL, lean: 0.2, nodN: 0.15 }), 'lin'],                                                                           /* both knees hit the floor */
      [21.5, V({ leg: KNL, lean: -0.02, nodN: -0.12 })], [25, V({ leg: KNL, lean: -0.05, nodN: -0.1 })],                                 /* upright, arms out for balance */
      [28, V({ leg: KNL, lean: -0.42, nodN: -0.55 }), 'out'],                                                                          /* the arm bar wrenches him: arch back */
      [33, V({ leg: { L: { t: 0.22, k: 1.85, f: -0.5 }, R: { t: 0.18, k: 1.9, f: -0.5 } }, lean: 1.12, nodN: 0.25 })],                  /* cranked forward, nearly double */
      [36.8, V({ leg: { L: { t: 0.22, k: 1.85, f: -0.5 }, R: { t: 0.18, k: 1.9, f: -0.5 } }, lean: 1.08, nodN: 0.2 })],
      [37.2, V({ leg: { L: { t: 0.24, k: 1.9, f: -0.5 }, R: { t: 0.2, k: 1.95, f: -0.5 } }, lean: 1.3, nodN: 0.45, eyes: 'shut' }), 'lin'], /* the knee: he jolts lower */
      [38.4, V({ leg: { L: { t: 0.24, k: 1.9, f: -0.5 }, R: { t: 0.2, k: 1.95, f: -0.5 } }, lean: 1.2, nodN: 0.3 }), 'out'],
      [43.6, V({ leg: KNL, lean: 1.22, nodN: 0.35, dx: 2 })],                           /* the lock lets go: pitching to the floor */
      [44.2, V({ leg: KNL, lean: 0.95, nodN: -0.95, eyes: 'shut', dx: 2 }), 'lin'],      /* KNEE TO THE FACE: head snaps back */
      [45.6, V({ leg: { L: { t: 0.2, k: 1.5, f: -0.5 }, R: { t: 0.15, k: 1.55, f: -0.5 } }, lean: 0.8, nodN: -0.6, eyes: 'shut', dx: 4 }), 'out'],
      [47.6, V({ leg: { L: { t: -0.6, k: 0.6 }, R: { t: -0.55, k: 0.65 } }, lean: 1.3, nodN: -0.1, eyes: 'shut', dx: 9 })],
      [49, mk(Object.assign({}, FDOWN, { dx: 12 })), 'lin'], [50.4, mk(Object.assign({}, FDOWN, { dx: 12, air: 3, nodN: -0.15 })), 'out'], [52, mk(Object.assign({}, FDOWN, { dx: 12 }))],
      [60.4, mk(Object.assign({}, FDOWN, { dx: 12, nodN: 0.12 })), 'lin'], [61.4, mk(Object.assign({}, FDOWN, { dx: 12, air: 2.5, nodN: -0.08 })), 'out'], [62.8, mk(Object.assign({}, FDOWN, { dx: 12 }))], [86, mk(Object.assign({}, FDOWN, { dx: 12 }))] ];
    var ABK = [
      [6, mk({ leg: { L: { t: 0.55, k: 1.0 }, R: { t: -0.45, k: 0.75 } }, lean: 0.45, nodN: -0.25 })],
      [9, mk({ leg: { L: { t: 0.6, k: 1.1 }, R: { t: -0.6, k: 0.7 } }, lean: 0.28, nodN: -0.1 })],
      [13, mk({ leg: { L: { t: 0.66, k: 1.25 }, R: { t: -0.72, k: 0.75 } }, lean: 0.12, nodN: 0.0 })],                       /* wind-up: coiled, saya back */
      [15, mk({ leg: { L: { t: 0.9, k: 1.4 }, R: { t: -0.78, k: 0.4 } }, lean: 0.5, nodN: -0.15 }), 'lin'],                 /* SWEEP */
      [17.5, mk({ leg: { L: { t: 0.85, k: 1.35 }, R: { t: -0.7, k: 0.45 } }, lean: 0.55, nodN: -0.15 })],
      [21.5, mk({ leg: { L: { t: 0.35, k: 0.62 }, R: { t: -0.32, k: 0.5 } }, lean: 0.22 })],                               /* steps in at his side */
      [25, mk({ leg: { L: { t: 0.45, k: 0.9 }, R: { t: -0.5, k: 0.6 } }, lean: 0.3, nodN: -0.1 })],                         /* saya under his arm */
      [28, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: -0.55, k: 0.5 } }, lean: -0.08, nodN: 0.05 })],                       /* cranks it back */
      [33, mk({ leg: { L: { t: 0.75, k: 1.3 }, R: { t: -0.5, k: 0.6 } }, lean: 0.6, nodN: -0.25 })],                        /* drives him down */
      [35.6, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.2, k: 1.4 } }, lean: 0.45, nodN: -0.2 })],
      [37.2, mk({ leg: { L: { t: 0.15, k: 0.3 }, R: { t: 0.95, k: 2.05 } }, lean: 0.3, nodN: -0.15 }), 'lin'],             /* KNEE */
      [39, mk({ leg: { L: { t: 0.4, k: 0.7 }, R: { t: -0.2, k: 0.6 } }, lean: 0.35 })],
      [42.6, mk({ leg: { L: { t: 0.15, k: 0.35 }, R: { t: 0.15, k: 1.6 } }, lean: 0.12, nodN: -0.15 })],
      [44.2, mk({ leg: { L: { t: 0.05, k: 0.25 }, R: { t: 1.3, k: 2.1 } }, lean: -0.12, nodN: 0.1 }), 'lin'],              /* KNEE TO THE FACE */
      [46, mk({ leg: { L: { t: 0.15, k: 0.3 }, R: { t: 0.6, k: 1.3 } }, lean: 0.05 })],
      [49.5, mk({ leg: { L: { t: 0.45, k: 0.75 }, R: { t: -0.35, k: 0.5 } }, lean: 0.05 })],
      [57, mk({ leg: { L: { t: 0.5, k: 0.85 }, R: { t: -0.4, k: 0.6 } }, lean: -0.1, nodN: 0.25 })],                       /* saya up, vertical: held */
      [59.6, mk({ leg: { L: { t: 0.6, k: 1.0 }, R: { t: -0.4, k: 0.65 } }, lean: 0.12, nodN: 0.1 })],
      [60.4, mk({ leg: { L: { t: 0.95, k: 1.7 }, R: { t: -0.4, k: 0.9 } }, lean: 0.72, nodN: -0.3 }), 'lin'],              /* BLUNT END into his back */
      [63, mk({ leg: { L: { t: 0.95, k: 1.7 }, R: { t: -0.4, k: 0.9 } }, lean: 0.64, nodN: -0.25 })], [74, mk({ leg: { L: { t: 0.9, k: 1.6 }, R: { t: -0.4, k: 0.85 } }, lean: 0.6, nodN: -0.25 })],
      [84, ASTAND] ];
    F.TD2.CSAB = mkMove({ who: 'AOI', side: 'back', meet: [[35.6, 37.2, 38.8, 'R', 'knee', 'torso', [0, 0]], [42.6, 44.2, 45.8, 'R', 'knee', 'head', [2, -2]]], N: 86, ko: 60.4, slo: 59.0, hs: 0.3, hitSnd: 'opn_blunt', ak: ABK, vk: ABV,
      pup: function (f) { return f < 15 ? null : f < 19.5 ? 1 : f < 25 ? 2 : f < 33 ? 3 : f < 44.2 ? 0 : f < 48 ? 1 : f < 49 ? 2 : null; } /* down: his own lie art (flat) */,
      mood: function (f) { return f >= 6 && f < 10 ? 'startle' : f >= 10 && f < 15 ? 'surp' : f >= 15 && f < 19.5 ? 'pain' : f >= 19.5 && f < 37.2 ? 'surp' : f >= 37.2 && f < 72 ? 'pain' : null; },
      rate: RT([[6, 1.0], [9, 0.9], [13, 0.62], [15, 1.3], [15.25, 0.06], [19.5, 1.25], [19.8, 0.3], [25, 1.35], [33, 0.7], [36.8, 1.35], [37.2, 1.0], [37.45, 0.08], [43.6, 1.3], [44.2, 0.9], [44.5, 0.045], [49, 1.15], [57, 1.4], [59.0, 0.9], [60.4, 0.75], [66, 0.85], [76, 1.1], [99, 1.4]]),
      yaw: function (f) { return 0.16 * ez(seg(f, 23, 33)) * (1 - ez(seg(f, 39, 48))); },
      solve: function (C, vic, o, K, va) { var kb = C.v(15.8, 'kneeL'); C.xc = kb[0] - 4 * K - 104 * K;                        /* the saya (92 + grip) reaches the backs of his knees at the sweep */
        var sh = C.v(28, 'shL'); C.xs = sh[0] - C.a(28, 'shR')[0] - 26 * K;                                                    /* beside him for the arm bar */
        var ch = C.v(37.2, 'chest'); C.xk = ch[0] - C.a(37.2, 'kneeR')[0] - 4 * K;                                              /* knee meets his flank */
        var hd = C.v(44.2, 'head'); C.xf = hd[0] - C.a(44.2, 'kneeR')[0] - 3 * K;                                               /* knee meets his face */
        var bk = C.v(60.4, 'chest'); C.bk = [bk[0] + 2 * K, bk[1] - 4 * K]; C.xb = C.bk[0] - C.a(60.4, 'shR')[0] - 6 * K; },     /* the blunt end on the middle of his upper back */
      ax: function (f, C, K) { return f < 17.5 ? C.xc : f < 25 ? lerp(C.xc, C.xs, ez(seg(f, 17.5, 25))) : f < 35.6 ? C.xs : f < 37.2 ? lerp(C.xs, C.xk, ez(seg(f, 35.6, 37.2))) : f < 42.6 ? lerp(C.xk, C.xf, ez(seg(f, 38, 42.6))) : f < 46 ? C.xf : f < 57 ? lerp(C.xf, C.xb, ez(seg(f, 46, 57))) : f < 76 ? C.xb : lerp(C.xb, C.xb - 18 * K, ez(seg(f, 76, 84))); },
      hands: function (f, aP, ao, vic, vP, vo, va, K, C, out) { var Jv = jts(vic, vP), aJ = jts('AOI', aP), pl = scr(aJ.pel, ao), sh = scr(aJ.shR, ao), ang, L = 1, hp;
        if (f < 19.5) { /* the horizontal sweep: blunt end from behind her (left) round to the backs of his knees (right); foreshortened as it swings past the camera */
          var th = f < 9 ? 0.35 - 0.2 * seg(f, 6, 9) : f < 13 ? 0.15 - 0.15 * ez(seg(f, 9, 13)) : f < 15 ? Math.PI * eIn(seg(f, 13, 15)) : Math.PI + 0.3 * ez(seg(f, 15, 17.5)) - 0.3 * ez(seg(f, 17.5, 19.5)), dyv = f < 15 ? 0.32 - 0.1 * seg(f, 13, 15) : 0.22;
          var dxv = -Math.cos(th); ang = Math.atan2(dyv, dxv); L = Math.min(1, Math.hypot(dxv, dyv));
          hp = [pl[0] + 8 * K, pl[1] + 6 * K]; if (f >= 14 && f < 17) { var kb = sA(Jv.kneeL, vo, va), ex = gripFor([kb[0] - 4 * K, kb[1] - 2 * K], ang, L, 0.97, K); hp = lerp(hp, ex, ez(seg(f, 14, 15)) * (1 - ez(seg(f, 15.6, 17)))); } }
        else if (f < 42.6) { /* the arm bar: the saya threaded under his near arm, cranked back then down */
          ang = f < 25 ? lerp(0.6, 0.02, ez(seg(f, 19.5, 25))) : f < 28 ? lerp(0.02, -0.38, ez(seg(f, 25, 28))) : f < 33 ? lerp(-0.38, 0.72, ez(seg(f, 28, 33))) : f < 39 ? 0.72 : lerp(0.72, -0.7, ez(seg(f, 39, 42.6))); L = 0.86;
          var ap = sA(Jv.shL, vo, va); ap = [ap[0] + 2 * K, ap[1] + 7 * K]; var lk = gripFor(ap, ang, L, 0.5, K), fr = [pl[0] + 6 * K, pl[1] - 6 * K];
          hp = lerp(fr, lk, ez(seg(f, 20, 24)) * (1 - ez(seg(f, 38.5, 41)))); }
        else if (f < 60.4) { /* free: up to vertical over his back, held, driven down */
          var top = [sh[0] + 4 * K, sh[1] - 34 * K]; ang = f < 49.5 ? lerp(-0.7, Math.PI / 2 - 0.25, ez(seg(f, 42.6, 49.5))) : lerp(Math.PI / 2 - 0.25, Math.PI / 2 + 0.06, ez(seg(f, 49.5, 57))); L = 1;
          var bk = gripFor(C.bk, Math.PI / 2 + 0.06, 1, 1, K); hp = f < 49.5 ? lerp([pl[0] + 6 * K, pl[1] - 10 * K], top, ez(seg(f, 42.6, 49.5))) : f < 59.0 ? lerp(top, [top[0], top[1] - 3 * K], ez(seg(f, 54, 57))) : lerp([top[0], top[1] - 3 * K], bk, Math.pow(seg(f, 59.0, 60.4), 1.8)); } /* Ernest Dec 15: the saya comes down FAST; the impact is the slow frame */
        else { ang = Math.PI / 2 + 0.06; L = 1; var bk2 = gripFor(C.bk, ang, 1, 1, K); hp = f < 74 ? [bk2[0], bk2[1] + 2.5 * K * Math.sin(Math.PI * seg(f, 60.4, 62.4))] : lerp(bk2, [pl[0] + 6 * K, pl[1] + 4 * K], ez(seg(f, 74, 84))); ang = f < 74 ? ang : lerp(ang, Math.PI / 2 + 0.45, ez(seg(f, 74, 84))); }
        rch('AOI', aP, 'R', hp, ao, 4); var lh = [hp[0] - Math.cos(ang) * 10 * K * L, hp[1] - Math.sin(ang) * 10 * K * L]; if (f >= 20 && f < 41) lh = [hp[0] + Math.cos(ang) * 16 * K * L, hp[1] + Math.sin(ang) * 16 * K * L]; rch('AOI', aP, 'L', lh, ao, -4);
        out.sw = { ang: ang, L: L }; out.ov = f >= 20 && f < 42 ? [['handR', 'elR'], ['handL', 'elL']] : []; if (f >= 36 && f < 38.6) out.ov.push(['kneeR', 'ankR', 8.5]); if (f >= 43.2 && f < 45.8) out.ov.push(['kneeR', 'ankR', 8.5], ['hipR', 'kneeR', 8]); },
      fxPt: function (Jv, vP, vo, va, K) { var c = sA(Jv.chest, vo, va); return [c[0], c[1] - 3 * K]; }, floorX: function (Jv, vo, va) { return sA(Jv.chest, vo, va)[0]; },
      cues: [[9, function (X) { X.snd('whoosh_c', 0.22, 0.8); }], [13.4, function (X) { X.snd('whoosh_b', 0.34, 1.2); }], [15, function (X) { X.snd('kick', 0.62, 0.85); X.thump(0.45); X.shake(2.2, 170); }],
        [19.5, function (X) { X.snd('hit_c', 0.36, 0.62); X.shake(1.3, 140); }], [25, function (X) { X.snd('hit_c', 0.26, 1.1); }], [27, function (X) { X.snd('whoosh_c', 0.2, 0.7); }],
        [37.2, function (X) { X.snd('kick', 0.5, 0.95); X.thump(0.42); X.shake(2.0, 150); }], [43.2, function (X) { X.snd('whoosh_c', 0.3, 1.25); }],
        [44.2, function (X) { X.snd('hit_b', 0.46, 0.72); X.snd('opn_punch', 0.5, 1.0); X.shake(3.2, 230); X.punch(); }], [49, function (X, S, K) { X.slam(S, K); }],
        [56.5, function (X) { X.snd('whoosh_b', 0.3, 0.9); }], [61.4, function (X) { X.thud(); }], [76, function (X) { X.unduck(0.4); }]] });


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
      [29.5, V({ leg: K1, lean: 0.52, nodN: 0.25, dx: -75 })], [30.8, V({ leg: K1, lean: 0.4, nodN: -0.25, dx: -75 })],                     /* Ernest Dec 15: the CLOTHESLINE (The Rock's). He looks up... */
      [32, V({ leg: { L: { t: 0.85, k: 1.05 }, R: { t: 0.25, k: 1.1 } }, lean: 0.36, nodN: -0.1, dx: -74.5 })],                                /* ...pushes up off the knee */
      [33, V({ leg: { L: { t: 0.45, k: 0.75 }, R: { t: 0.05, k: 0.7 } }, lean: 0.36, nodN: 0.1, dx: -74 })],      /* up, but still hunched and groggy */                               /* staggers upright, wobbly */
      [33.6, V({ leg: { L: { t: 0.4, k: 0.7 }, R: { t: 0.0, k: 0.65 } }, lean: 0.5, nodN: 0.05, mouth: 'grit', dx: -74 }), 'lin'],
      [33.8, V({ leg: { L: { t: 0.5, k: 0.6 }, R: { t: 0.2, k: 0.55 } }, lean: 0.3, nodN: -0.55, eyes: 'shut', dx: -73.5 }), 'out'],          /* IMPACT: Ryo's arm through his neck / chest at full speed */
      [34.8, V({ leg: { L: { t: 0.5, k: 0.2 }, R: { t: 0.4, k: 0.25 } }, lean: -1.2, nodN: -0.4, eyes: 'shut', air: 10, dx: -70 })],        /* legs fly up */
      [36, V({ leg: { L: { t: 0.5, k: 0.25 }, R: { t: 0.4, k: 0.3 } }, lean: -2.0, nodN: -0.3, eyes: 'shut', air: 16, dx: -66 })],          /* flipped back past level, feet over his head */
      [37.4, V({ leg: { L: { t: 0.4, k: 0.25 }, R: { t: 0.3, k: 0.3 } }, lean: -1.75, nodN: -0.2, eyes: 'shut', air: 6, dx: -63 })],
      [38.6, fl({ dx: -61 }), 'lin'], [39.8, fl({ dx: -60.5, air: 4, nodN: 0.18 }), 'out'], [40.9, fl({ dx: -60.5 })], [64, fl({ dx: -60.5 })] ];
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
      [30.6, mk({ leg: { L: { t: 0.35, k: 0.6 }, R: { t: -0.3, k: 0.5 } }, lean: 0.15, nodN: -0.1 })],                     /* round at his front, well back: room for the run-up */
      [31.4, mk({ leg: { L: { t: 0.5, k: 0.8 }, R: { t: -0.45, k: 0.6 } }, lean: 0.3, nodN: -0.15 })],                     /* pushes off (run legs blend in) */
      [33.8, mk({ leg: { L: { t: 0.6, k: 0.8 }, R: { t: -0.5, k: 0.5 } }, lean: -0.1, nodN: -0.3 })],                      /* IMPACT mid-stride: he runs THROUGH */
      [37.2, mk({ leg: { L: { t: 0.5, k: 0.7 }, R: { t: -0.4, k: 0.5 } }, lean: 0.3, nodN: -0.15 })],                      /* still running past */
      [38.4, mk({ leg: { L: { t: 0.35, k: 0.55 }, R: { t: -0.3, k: 0.5 } }, lean: 0.12, nodN: -0.1 })],                    /* braking */
      [41, mk({ leg: { L: { t: 0.25, k: 0.4 }, R: { t: -0.25, k: 0.4 } }, lean: 0.15, nodN: -0.1 })], [46, STAND] ];        /* turned back to him, settles */
    F.TD2.CSRF = mkMove({ who: 'RYO', side: 'front', meet: [[24.8, 26, 27.2, 'R', 'ank', 'kneeR', [3, 0]]], N: 50, ko: 33.8, slo: 33.0, hs: 0.3, hitSnd: 'opn_punch', ak: RFK, vk: RFV, endTurn: 0,
      ayaw: function (f) { return 0.15 * Math.sin(Math.PI * seg(f, 24.2, 27.8)) /* a slight turn into the stomp: keeps the coat tail's edge off dead vertical (sprite_check C2) */ + RFY * ez(seg(f, 13.6, 17)) + (2 * Math.PI - RFY) * ez(seg(f, 27.8, 30.2)) + (RFY - 2 * Math.PI) * ez(seg(f, 38.2, 40.6)); }, /* ...and after running past him, turns back to face him */ /* Ernest Dec 15: once he is on one knee Ryo comes back round to his FRONT (turning through his own front, face showing) for the clothesline */
      gyo: function (f, K) { return 9 * K * Math.sin(Math.PI * seg(f, 27.8, 30.6)) + 10 * K * ez(seg(f, 30.6, 32)) * (1 - ez(seg(f, 39, 44))); }, /* the circle passes on the near side of him; the run passes on his near side too (they never collide) */
      run: function (f) { var w = ez(seg(f, 15.5, 17)) * (1 - ez(seg(f, 22.4, 24))); if (w > 0.01) return [((f - 15.5) / 6.5) % 1, w]; w = ez(seg(f, 31.4, 31.9)) * (1 - ez(seg(f, 37.6, 38.6))) * (1 - 0.75 * Math.sin(Math.PI * seg(f, 33.0, 34.6))); return w > 0.01 ? [((f - 31.4) / 2.6) % 1, w] : null; }, /* the RUNNING clothesline: full run-up, through him, and on past */
      pup: function (f) { return f < 10.5 ? null : f < 15 ? 1 : f < 21 ? 2 : f < 26 ? 0 : f < 28 ? 1 : f < 31.6 ? 3 : f < 33.8 ? 0 : f < 38.6 ? 1 : null; },
      mood: function (f) { return f >= 11 && f < 26 ? 'surp' : f >= 26 && f < 28 ? 'pain' : f >= 28 && f < 33.8 ? 'surp' : f >= 33.8 && f < 48 ? 'pain' : null; },
      rate: RT([[6, 1.0], [8.5, 1.1], [11, 1.3], [11.25, 0.07], [15, 1.0], [24, 1.25], [25.3, 1.0], [26, 1.4], [26.25, 0.07], [27.6, 1.0], [29.5, 1.1], [31.4, 1.05], [33.0, 1.35], [33.8, 1.35], [35.4, 0.7], [38.6, 1.0], [44, 1.1], [99, 1.4]]), /* full-speed run; the impact is the slow frame (the engine's slo + hit-stop) */
      solve: function (C, vic, o, K, va) { var c11 = C.v(11, 'chest'), fx = [c11[0] + Math.sin(va) * 27 * K, c11[1]]; C.xc = fx[0] - C.a(11, 'shL')[0] - 38 * K;
        var kb = C.v(26, 'kneeR'); C.xg = kb[0] + 3 * K - C.a(26, 'toeR', RFY)[0]; C.xh = C.xg - 4 * K;
        var nk = C.v(33.8, 'neck'), ch = C.v(33.8, 'chest'); var Ha = C.gy - C.v(0, 'head')[1]; C.cb = [nk[0], C.gy - 0.95 * Ha]; /* his DRAWN height (the art stands taller than the hunched skeleton): neck / upper chest */ C.xf = C.cb[0] - C.a(33.8, 'shR', 2 * Math.PI)[0] - 54 * K; C.xr = C.xf - 70 * K; var s0 = C.a(33.8, 'shR', 2 * Math.PI), dx0 = C.cb[0] - (C.xf + s0[0]), dy0 = C.cb[1] - s0[1], dl = Math.hypot(dx0, dy0) || 1; C.ld = [dx0 / dl, dy0 / dl]; }, /* the lariat line: neck / upper chest; at impact the wide arm (foreshortened, out to his side) is across it; the run-up starts 78 back */
      ax: function (f, C, K) { return f < 11 ? C.xc : f < 15 ? lerp(C.xc, C.xc + 4 * K, ez(seg(f, 11, 13))) : f < 24 ? lerp(C.xc + 4 * K, C.xg, ez(seg(f, 15.5, 23.6))) : f < 27.8 ? C.xg : f < 30.6 ? lerp(C.xg, C.xr, ez(seg(f, 27.8, 30.6))) : f < 31.4 ? C.xr : f < 33.8 ? lerp(C.xr, C.xf, eIn(seg(f, 31.4, 33.8)) * 0.35 + seg(f, 31.4, 33.8) * 0.65) : f < 37.4 ? C.xf + 34 * K * (f - 33.8) : lerp(C.xf + 122.4 * K, C.xf + 300 * K, ez(seg(f, 37.4, 41))); }, /* round to his front well back; the run-up; THROUGH him at full speed and on past; brakes, turns, settles */
      hands: function (f, aP, ao, vic, vP, vo, va, K, C, out) { var Jv = jts(vic, vP), aJ = jts('RYO', aP), r0 = scr(aJ.handR, ao), l0 = scr(aJ.handL, ao), sh = scr(aJ.shR, ao), w;
        if (f < 16) { w = ez(seg(f, 10.4, 11)) * (1 - ez(seg(f, 14.2, 15.6))); if (w > 0.01) { var fp = fist(Jv, vo, va, K); if (f > 11.5) fp = lerp(fp, [fp[0] + 6 * K, fp[1] + 5 * K], ez(seg(f, 11.5, 13))); rch('RYO', aP, 'L', lerp(l0, fp, w), ao, -6); out.ov = [['handL', 'elL']]; } }
        else if (f < 36) { var ar = sA(Jv.shR, vo, va), hb = sA(Jv.head, vo, va), back = -Math.sin(va); ar = [ar[0] + back * 2 * K, ar[1] + 9 * K]; hb = [hb[0] + back * 4 * K, hb[1] - 1 * K];
          var tL = lerp(ar, hb, ez(seg(f, 29, 31))); w = ez(seg(f, 22.6, 24)) * (1 - ez(seg(f, 29.6, 31.2))); if (w > 0.01) rch('RYO', aP, 'L', lerp(l0, tL, w), ao, -6);

          out.ov = f >= 23 ? [['handL', 'elL'], ['handR', 'elR']] : []; if (f >= 28.6) { out.front = 1; out.ov = []; } }
        else if (f >= 28.6) { out.front = 1; out.ov = []; }
        var ww = ez(seg(f, 31.4, 32.8)) * (1 - ez(seg(f, 36.4, 38.2))); if (ww > 0.01) { var ar = aP.arm.R; delete ar.ik; var J0 = jts('RYO', aP), cA = Math.cos(A), sA0 = Math.sin(A), sw = J0.shR, rh = J0.handR,
            T = [sw[0] + 59 * (0.8 * cA * C.ld[0] - 0.6 * sA0), sw[1] - 59 * 0.8 * C.ld[1], sw[2] + 59 * (0.8 * sA0 * C.ld[0] + 0.6 * cA)] /* angled across his body toward him (37 deg off the picture plane), so the straight arm reads at a natural length: sprite_check C7 */, Tt = [rh[0] + (T[0] - rh[0]) * ww, rh[1] + (T[1] - rh[1]) * ww, rh[2] + (T[2] - rh[2]) * ww];
          ar.ik = [Tt[0] - J0.pel[0], Tt[1] - J0.pel[1], Tt[2] - J0.pel[2]]; for (var it = 0; it < 6; it++) { var hh = jts('RYO', aP).handR; ar.ik[0] += Tt[0] - hh[0]; ar.ik[1] += Tt[1] - hh[1]; ar.ik[2] += Tt[2] - hh[2]; } }
        /* the Rock's running clothesline: the arm held out wide and STRAIGHT in the picture plane, aimed at his neck line for the whole run; the hand sits 59 from the shoulder against the rig's 60.5 arm (the rig clamps it), so it is never longer */
        if (f >= 25.2 && f < 27) out.ov.push(['kneeR', 'ankR', 8], ['ankR', 'toeR', 7]); },
      fxPt: function (Jv, vP, vo, va, K) { var n = sA(Jv.neck, vo, va); return [n[0] + Math.sin(va) * 5 * K, n[1] + 6 * K]; }, floorX: function (Jv, vo, va) { return sA(Jv.pel, vo, va)[0]; },
      cues: [[8.5, function (X) { X.snd('whoosh_c', 0.26, 1.3); }], [11, function (X) { X.snd('hit_c', 0.42, 1.2); X.shake(1.2, 120); }], [12.5, function (X) { X.snd('whoosh_b', 0.3, 1.1); }], [16, function (X) { X.snd('whoosh_c', 0.2, 1.0); }],
        [24, function (X) { X.snd('hit_c', 0.3, 1.1); }], [26, function (X) { X.snd('kick', 0.62, 0.85); X.thump(0.4); X.shake(2.4, 170); }], [27.6, function (X) { X.snd('hit_c', 0.4, 0.6); X.shake(1.6, 140); }],
        [32.8, function (X) { X.snd('whoosh_c', 0.3, 1.4); }], [38.6, function (X, S, K) { X.slam(S, K); }], [44, function (X) { X.unduck(0.4); }]] });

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
