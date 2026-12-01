/* painted2 AOI hook (serve-time injection into the battle scope; capture/prototype only, NOT integrated). Aoi only; Ryo's engine is untouched.
 * Board: the ONE painted Aoi (p2_aoifig.js, same board camera / scale method as Ryo) runs up, plants into the iai crouch and draws a step-through
 * cut through the foe: small push-in + tilt, lunge, hit-stop, a CYAN line-of-light + burst (her blade colour, not Ryo's orange), head snap,
 * knock-back, shake; she runs home and sheathes (click). Power slash: longer coiled crouch, tsuba glint, cyan aura build, bigger cut + burst.
 * Close-ups (single / double / triple / finisher A): board run-up -> ~250 ms push-in with speed lines + a cyan smear -> the first prototype's
 * over-the-shoulder Aoi shots (p2_aoi.js) -> white flash -> board for the knock-back + HP. Finisher A: slow-mo pass-through cut into the game's
 * KO flash + last-kill freeze. Her layer is composited AFTER the foe (the foe's aura never paints over her). rAF only while a move plays. */
(function () {
  if (root._P2A_ENG) return; root._P2A_ENG = 1; if (root.P2A_ON == null) root.P2A_ON = 1;
  var Lb = root.OTS_LIB, SHX = root.OTS_SH, FX = root.P_DRAW, AP = root.P2_AOI, PS = AP.P, AF = root.P2_AOIFIG, add = Lb.add, mul = Lb.mul, sub = Lb.sub;
  var pose = AP.pose, onK = AP.onKatana, AU3 = '98,230,255';
  /* same world->pixel calibration as Ryo's board (his unscaled guard as the reference), so their heights compare 1:1 */
  var G0R = { rx: 0, rz: 0, cr: 0.07, yh: 0.38, yc: 0.45, ln: 0.08, rl: 0, hy: -0.15, hp: 0.06, fl: [-0.08, 1.45, 0.36], fr: [0.1, 1.42, 0.12], pl: [-0.5, -0.8, -0.1], pr: [0.6, -0.8, -0.2], ftl: [-0.15, 0, 0.26], ftr: [0.17, 0, -0.22], kl: [-0.2, 0, 1], kr: [0.25, 0, 1] };
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; } function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); } function lerp(a, b, u) { return a + (b - a) * u; }
  var EI = function (u) { return u * u; }, EO = function (u) { return 1 - (1 - u) * (1 - u); }, EIO = function (u) { return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); };
  var RUNAb = pose(PS.RUNA, { fr: [0.56, 1.0, 0.2], bd: [0.85, -0.36, -0.38] }), RUNBb = pose(PS.RUNB, { fr: [0.54, 1.02, -0.08], bd: [0.85, -0.36, -0.38] }); /* blade held low and OUT to the side: never closes a gap against her leg */
  function runTrack(tr, t0, t1, ph, armed) { for (var t = t0, i = ph || 0; t <= t1; t += 95, i++) tr.push([t, armed ? (i % 2 ? RUNBb : RUNAb) : (i % 2 ? PS.RUNB : PS.RUNA), 'io']); return tr; }
  var BUILD = AP.BUILD, BCAM = { p: [1.25, 2.35, -5.3], t: [0.0, 1.0, 0.4] }, bfov = 0.45;
  function bcam(ax, ay, Ws, Hs) { Lb.setWH(Ws, Hs); return Lb.cam({ p: BCAM.p, t: BCAM.t, fov: bfov, cx: ax / Ws, cy: ay / Hs }); }
  function bladePt(J, f) { var K = AF.katana(J, true); return add(K.hB, mul(K.bd, f * J.S)); }
  function calib(G, Ws, Hs) { Lb.setWH(Ws, Hs); bfov = 0.45; var B = bcam(Ws / 2, Hs / 2, Ws, Hs), J = Lb.solve(G0R, { yaw: 0.24 }), hd = Lb.P(B, Lb.add(J.head, [0, 0.13, 0])), ft = Lb.P(B, [0, 0, 0]); bfov *= G.rh * (root.P2_STAND_SCALE || 1.18) / Math.max(1, ft.y - hd.y);
    B = bcam(Ws / 2, Hs / 2, Ws, Hs); var Jd = Lb.solve(PS.SLASH, BUILD), bp = Lb.P(B, bladePt(Jd, 0.4)), f0 = Lb.P(B, [0, 0, 0]);
    var chest = [G.fx - G.fh * 0.02, G.fy - G.fh * 0.6]; return { foot: [f0.x - Ws / 2, f0.y - Hs / 2], C: [chest[0] - (bp.x - Ws / 2), chest[1] - (bp.y - Hs / 2)], chest: chest }; }
  /* ---------- the board moves ---------- */
  function boardPlan(kind, G, K) {
    var H = [G.rx - K.foot[0], G.ry - K.foot[1]], C = K.C, dv = [C[0] - H[0], C[1] - H[1]], dl = Math.hypot(dv[0], dv[1]) || 1, u = [dv[0] / dl, dv[1] / dl], pw = kind === 'power';
    var back = pw ? 26 : 14, C2 = [C[0] - u[0] * back, C[1] - u[1] * back], tRun = 300, tLoad = pw ? 720 : 385, tc = pw ? 760 : 425, stop = pw ? 120 : 75, tBack = tc + (pw ? 300 : 240), dur = tBack + 330, tSh = dur - 95;
    var tr = [[0, PS.GUARD]]; runTrack(tr, 60, tRun - 40); tr.push([tRun, PS.CROUCH, 'o']);
    if (pw) { tr.push([tRun + 120, PS.CROUCHP, 'o']); tr.push([tLoad, onK(pose(PS.CROUCHP, { cr: 0.28, ln: 0.38 }), 'grip', 'saya'), 'l']); } else tr.push([tLoad, onK(pose(PS.CROUCH, { cr: 0.23 }), 'grip', 'saya'), 'l']);
    tr.push([tc, PS.SLASH, 'x']); tr.push([tc + 60, PS.SLASH]); tr.push([tc + 200, PS.FOLLOW, 'o']); tr.push([tBack, RUNAb, 'io']); runTrack(tr, tBack + 60, tSh - 60, 1, true);
    var SH0 = onK(pose(PS.GUARD, { cr: 0.12, ln: 0.18, bd: [0.1, 0.2, 1] }), 'grip', 'saya'); tr.push([tSh, SH0, 'o']); tr.push([dur, PS.GUARD, 'io']);
    var S = { who: 'aoi', pose: tr, drawn: [[0, 0], [tc - 34, 1, 'cut'], [tSh, 0, 'cut']], hits: [{ t: tc, arm: 'blade', big: pw ? 1 : 0 }], glint: pw ? tLoad - 150 : null, sheath: tSh };
    function tb(t) { return t < tc ? t : t < tc + stop ? tc : t - stop; }
    return { S: S, dur: dur + stop, kind: kind, imp: [tc + 10], tc: tc, stop: stop, tSh: tSh, u: u, at: function (t) {
      var b = tb(t), a; if (b < 60) a = H; else if (b < tRun) { var q = EIO(seg(b, 60, tRun)); a = [lerp(H[0], C2[0], q), lerp(H[1], C2[1], q) - Math.abs(Math.sin((b - 60) / 95 * Math.PI)) * 2.2]; }
      else if (b < tLoad) a = [C2[0] - u[0] * (pw ? 4 : 2) * seg(b, tRun, tLoad), C2[1] - u[1] * (pw ? 4 : 2) * seg(b, tRun, tLoad)];
      else if (b < tc) { var q2 = EI(seg(b, tLoad, tc)); a = [lerp(C2[0], C[0], q2), lerp(C2[1], C[1], q2)]; } else if (b < tBack) a = C; else { var q3 = EIO(seg(b, tBack, tSh)); a = [lerp(C[0], H[0], q3), lerp(C[1], H[1], q3) - (b < tSh ? Math.abs(Math.sin((b - tBack) / 95 * Math.PI)) * 2.2 : 0)]; }
      var z = 1 + (pw ? 0.28 : 0.18) * (t < tc ? EIO(seg(t, pw ? 280 : 220, tc)) : t < tc + stop + 260 ? 1 : 1 - EIO(seg(t, tc + stop + 260, dur + stop - 40)));
      var glow = pw ? (b < tRun ? 0 : b < tc ? 0.15 + 0.85 * EI(seg(b, tRun, tLoad)) : b < tc + 140 ? 1 - seg(b, tc, tc + 140) : 0) : (b >= tLoad - 40 && b < tc + 80 ? 0.45 : 0);
      var dt = t - tc, sh = dt > 0 && dt < stop + 200 ? (pw ? 4 : 2) * (1 - dt / (stop + 200)) : 0;
      return { b: b, a: a, zoom: z, tilt: (pw ? 2.6 : 1.5) * (z - 1) / (pw ? 0.28 : 0.18) * (u[0] < 0 ? -1 : 1), glow: glow, dt: dt, shake: sh, flash: dt >= 0 && dt < 45 ? (pw ? 0.6 : 0.3) : 0, foe: foeR(dt, stop, pw), u: u };
    } };
  }
  function foeR(dt, stop, big) { if (dt < 0) return null; var v = dt < stop ? 0 : dt - stop, k = big ? 1.7 : 1; return { white: dt < Math.min(stop, 70) ? 1 : 0, red: dt < stop ? 0 : Math.max(0, 0.75 - v / 220), snap: dt < stop ? 0.35 : v < 60 ? lerp(0.35, 1, EO(v / 60)) : Math.max(0, 1 - (v - 60) / 380), slide: (big ? 24 : 12) * (dt < stop ? 0.15 : v < 100 ? EO(v / 100) : Math.max(0, 1 - (v - 100) / 460)), rot: 0.07 * k * (v < 100 ? EO(v / 100) : Math.max(0, 1 - (v - 100) / 460)), sq: big && v < 140 ? 1 - 0.07 * Math.sin(v / 140 * Math.PI) : 1 }; }
  /* ---------- her FX, in her colour (cyan/teal blade light; the Ryo FX are orange and stay his) ---------- */
  function rnd(s) { var v = s >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function burstA(g, x, y, k, big, sd, sc0) { if (k <= 0 || k >= 1) return; var r = rnd(sd || 7), R0 = (sc0 || 1) * (big ? 120 : 62) * (0.35 + 0.65 * (1 - Math.pow(1 - Math.min(1, k * 2.2), 3))), fade = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45, n = big ? 16 : 11;
    g.save(); g.globalAlpha *= fade; g.translate(x, y); var cols = ['#0e1a24', '#1fa6c8', '#62e6ff', '#e8fdff'], sc = [1.08, 1, 0.74, 0.46];
    for (var L = 0; L < 4; L++) { var rr = rnd(sd || 7); g.beginPath(); for (var i = 0; i < n * 2; i++) { var an = i / (n * 2) * Math.PI * 2 + 0.2, len = (i % 2 ? 0.42 : 0.8 + rr() * 0.45) * R0 * sc[L]; var px = Math.cos(an) * len, py = Math.sin(an) * len; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fillStyle = cols[L]; g.fill(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, R0 * 0.18, 0, 7); g.fill();
    for (var j = 0; j < (big ? 14 : 8); j++) { var a2 = r() * 6.28, d = R0 * (0.9 + r() * 0.9) * (0.6 + k), s2 = ((big ? 5 : 3) * (1 - k) + 1) * (sc0 || 1); g.fillStyle = j % 3 ? '#62e6ff' : '#0e1a24'; g.beginPath(); g.arc(Math.cos(a2) * d, Math.sin(a2) * d, s2, 0, 7); g.fill(); }
    g.restore(); }
  function lineOfLight(g, x, y, ang, dt, L0, th) { if (dt < 0 || dt > 320) return; var u = Math.min(1, dt / 50), a = dt < 120 ? 1 : 1 - (dt - 120) / 200; g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
    var L = L0 * u, w = th || 1; g.fillStyle = 'rgba(160,245,255,' + 0.5 * a + ')'; g.fillRect(-L / 2, -5 * w, L, 10 * w); g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(-L / 2, -1.5 * w, L, 3 * w); g.restore(); }
  function smearA(g, W, H, k, sd) { if (k <= 0 || k >= 1) return; var D = Math.hypot(W, H), r = rnd(sd || 11), c = -D * 1.1 + k * D * 2.2, bw = D * 0.95;
    g.save(); g.translate(W / 2, H / 2); g.rotate(-1.05); var gr = g.createLinearGradient(c - bw / 2, 0, c + bw / 2, 0); gr.addColorStop(0, 'rgba(31,166,200,0)'); gr.addColorStop(0.12, '#1fa6c8'); gr.addColorStop(0.55, '#2fc6e6'); gr.addColorStop(0.86, '#62e6ff'); gr.addColorStop(0.95, '#e8fdff'); gr.addColorStop(1, 'rgba(232,253,255,0)');
    g.fillStyle = gr; g.fillRect(c - bw / 2, -D, bw, D * 2);
    for (var i = 0; i < 70; i++) { var y = (r() - 0.5) * D * 1.6, x0 = c - bw / 2 + r() * bw * 0.9, L = bw * (0.15 + r() * 0.4), th = 2 + r() * 9; g.fillStyle = ['#e8fdff', '#62e6ff', '#1fa6c8', '#0f6a86', '#0e1a24'][i % 5]; g.globalAlpha = 0.35 + r() * 0.5; g.fillRect(x0, y, L, th); }
    g.restore(); }
  function glint(g, x, y, a, R) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); for (var k = 0; k < 4; k++) { var an = k * Math.PI / 2; g.moveTo(x, y); g.lineTo(x + Math.cos(an + 0.25) * R * 0.15, y + Math.sin(an + 0.25) * R * 0.15); g.lineTo(x + Math.cos(an) * R * a, y + Math.sin(an) * R * a); g.lineTo(x + Math.cos(an - 0.25) * R * 0.15, y + Math.sin(an - 0.25) * R * 0.15); } g.fill(); g.restore(); }
  function slashArc(g, pts, a) { if (pts.length < 2 || a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (var i = 1; i < pts.length; i++) { var p0 = pts[i - 1], p1 = pts[i]; g.strokeStyle = 'rgba(190,250,255,' + (a * i / pts.length).toFixed(3) + ')'; g.lineWidth = 1 + 4 * i / pts.length; g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); } g.restore(); }
  root.P2A_FX = { burstA: burstA, lineOfLight: lineOfLight, smearA: smearA, glint: glint, slashArc: slashArc };
  /* ---------- assets / DOM ---------- */
  var R = {}, bc = null, oc = null;
  function L(k, src) { var i = new Image(); i.decoding = 'async'; R[k] = i; return FX.idleLoad(i, src); } /* v6.5.70 perf: src set in an idle slot; users skip it until loaded */
  function okI(i) { return !!(i && i.complete && i.naturalWidth > 0); }
  root.P2A_PREP = function () { bgIdle(); var AI = (root.ASSETS && root.ASSETS.img) || {}; var F = figOf(1) || {}, base = String(F.key || '').replace(/_fig$/, ''); if (R._foe !== base) { R._foe = base; var u = AI[base]; R.foeHi = typeof u === 'string' && u.indexOf('data:') === 0 ? L('foeHi', u) : null; } return true; };
  function stage() { return document.querySelector('#stage'); }
  function boardCv() { var st = stage(); if (!bc) { bc = document.createElement('canvas'); bc.id = 'p2aBoard'; bc.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:60'; } if (bc.parentNode !== st) st.appendChild(bc); bc.style.display = ''; return bc; }
  function otsCv() { if (!oc) { oc = document.createElement('canvas'); oc.id = 'p2aOts'; oc.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9000;pointer-events:none;display:none'; document.body.appendChild(oc); } return oc; }
  function figCv(si) { return sideEl(si).querySelector('canvas.fig'); }
  root.__P2AFIG0 = function () { return figCv(0); };
  var BGC = null; function bgIdle() { FX.idleRun(function () { BGC = { c: snapBG(), t: performance.now() }; }); } /* v6.5.70 perf: the blurred close-up backdrop is snapshotted in idle time (battle start, after each strike), not on the strike's first frame */
  function snapBG() { var c = document.createElement('canvas'); c.width = 65; c.height = 141; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; ['bfxB', 'bfxA'].forEach(function (id) { var e = document.getElementById(id); if (e) try { x.drawImage(e, 0, 0, 65, 141); } catch (er) {} }); return c; }
  function snapFoe() { var f = figCv(1); if (!f) return null; var c = document.createElement('canvas'); c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); return c; }
  function lethal() { var b = ST.b; try { return !!(b && (b.over || (b.s[1] && b.s[1].hp <= 0))); } catch (e) { return false; } }
  function snd(k, o) { try { AU.play(k, o || {}); } catch (e) {} }
  /* ---------- draw the ONE painted Aoi on the board ---------- */
  var lay = null, bOff = null, hairS = { p: null, v: [0, 0], tl: 0 };
  function drawBoardAoi(g, plan, st, Ws, Hs, t, o2) { o2 = o2 || {}; var B = bcam(st.a[0], st.a[1], Ws, Hs), p = o2.pose || Lb.sample(plan.S.pose, st.b), J = Lb.solve(p, BUILD), ft = Lb.P(B, [J.pel[0], 0, J.pel[2]]);
    var drawn = o2.drawn != null ? o2.drawn : (Lb.sample(plan.S.drawn, st.b) || 0) >= 0.5, rh = Math.max(20, ft.y - Lb.P(B, Lb.add(J.head, [0, 0.13 * J.S, 0])).y);
    g.save(); g.globalAlpha = 0.4; g.fillStyle = '#05040a'; g.beginPath(); g.ellipse(ft.x, ft.y, rh * 0.17, rh * 0.04, 0, 0, 7); g.fill(); g.restore();
    var hp = Lb.P(B, J.head), dtm = Math.max(1, Math.min(50, t - hairS.tl)); if (!hairS.p || t < hairS.tl) { hairS.p = hp; hairS.v = [0, 0]; }
    var vx = -(hp.x - hairS.p.x) / dtm * 16 * 0.5, vy = -(hp.y - hairS.p.y) / dtm * 16 * 0.5; hairS.v = [hairS.v[0] + (clamp(vx, -3, 3) - hairS.v[0]) * 0.16, hairS.v[1] + (clamp(vy, -3, 3) - hairS.v[1]) * 0.16]; hairS.p = hp; hairS.tl = t;
    var hv = [hairS.v[0], hairS.v[1]], dh = st.dt != null ? st.dt : -1; if (dh > 0 && dh < 600) { var wh = (1 - Math.exp(-dh / 25)) * Math.exp(-dh / 170) * Math.cos(dh / 52) * 3.2; hv[0] += wh; hv[1] -= wh * 0.5; }
    var c = g.canvas; if (!bOff) bOff = document.createElement('canvas'); if (bOff.width !== c.width || bOff.height !== c.height) { bOff.width = c.width; bOff.height = c.height; }
    var tr = g.getTransform(), o = bOff.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, bOff.width, bOff.height); o.setTransform(tr);
    var gl = clamp(st.glow || 0, 0, 1); AF.draw(o, B, J, { t: t, hairV: hv, drawn: drawn, glow: 1, bglow: gl, swing: hv[0] * 1.3 });
    /* blade trail: the last ~90 ms of the blade tip */
    if (drawn && plan && !o2.pose) { var pts = []; for (var q = 6; q >= 0; q--) { var bq = st.b - q * 14; if (bq < 0 || (Lb.sample(plan.S.drawn, bq) || 0) < 0.5) continue; var Jq = Lb.solve(Lb.sample(plan.S.pose, bq), BUILD); pts.push(Lb.P(B, bladePt(Jq, 0.72))); }
      var sp = pts.length > 1 ? Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) : 0; if (sp > 6) slashArc(o, pts, Math.min(1, sp / 30)); }
    if (plan && plan.S.glint && st.b > plan.S.glint - 60 && st.b < plan.S.glint + 120) { var Kg = AF.katana(J, false), Gp = Lb.P(B, Kg.hA); glint(o, Gp.x, Gp.y, 1 - Math.abs(st.b - plan.S.glint) / 120, rh * 0.22); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'rgba(' + AU3 + ',' + (0.45 + 0.45 * gl).toFixed(2) + ')'; g.shadowBlur = (3 + 7 * gl) * (tr.a || 1); var Kb = AF.katana(J, drawn), fb = FX.figBox(B, J, bOff, tr.a || 1, rh * 0.5, [Kb.hA, Kb.hB, Kb.sEnd, Kb.mouth, bladePt(J, 1.05), add(Kb.hB, mul(Kb.bd, -0.2 * J.S))], pts); if (fb) g.drawImage(bOff, fb.x, fb.y, fb.w, fb.h, fb.x, fb.y, fb.w, fb.h); g.restore(); /* v6.5.70 perf: glow on the figure's box (incl. the blade + its trail) only */
    if (root.P2A_DBG) { var Js = Lb.solve(pose(PS.IDLE, { rx: p.rx || 0, rz: p.rz || 0 }), BUILD); root.P2A_DBG.last = { ht: Lb.P(B, Lb.add(J.head, [0, 0.13 * J.S, 0])).y, ft: ft.y, dt: st.dt, kind: plan && plan.kind, standTop: Lb.P(B, Lb.add(Js.head, [0, 0.13 * Js.S, 0])).y, standFt: Lb.P(B, [Js.pel[0], 0, Js.pel[2]]).y }; if (st.dt != null && st.dt >= 0 && st.dt < 30) root.P2A_DBG.contact = Object.assign({ bx: Lb.P(B, bladePt(J, 0.4)).x, by: Lb.P(B, bladePt(J, 0.4)).y }, root.P2A_DBG.last); }
    return { mid: Lb.P(B, bladePt(J, 0.4)), rh: rh }; }
  /* ---------- perform one move ---------- */
  function perform(kind, si, impact) { return new Promise(function (res) {
    var st0 = stage(), sr = st0.getBoundingClientRect(), c = boardCv(), dpr = root.P2_LOWRES ? 1 : Math.min(2, root.devicePixelRatio || 1), od = Math.min(dpr, root.P2_OTSRES || 9), fr0 = figCv(0), fr1 = figCv(1), a = fr0.getBoundingClientRect(), b = fr1.getBoundingClientRect(), Ws = sr.width, Hs = sr.height;
    c.width = Math.round(Ws * dpr); c.height = Math.round(Hs * dpr); c.style.width = Ws + 'px'; c.style.height = Hs + 'px';
    var G = { rx: a.left + a.width / 2 - sr.left, ry: a.bottom - sr.top, rh: a.height, fx: b.left + b.width / 2 - sr.left, fy: b.bottom - sr.top, fh: b.height }, K = calib(G, Ws, Hs);
    var foeIm = snapFoe(), bg = (BGC && performance.now() - BGC.t < 30000 ? BGC.c : snapBG()), g = c.getContext('2d'), o = otsCv(), og = o.getContext('2d'), Wd = innerWidth, Hd = innerHeight; o.width = Math.round(Wd * od); o.height = Math.round(Hd * od);
    var board = kind === 'slash' || kind === 'power', plan = board ? boardPlan(kind, G, K) : null, s = board ? null : root.P2A.shot(kind), kill = kind === 'finA';
    var A0 = 190, CUT = A0 + 185, T1 = s ? CUT + s.realDur + 40 : 0, runPlan = board ? null : boardPlan('slash', G, K), after = 720, imgs = R.foeHi && okI(R.foeHi) ? { hi: R.foeHi, neck: 0.15 } : { fig: (figOf(1) || {}).im, hurt: null };
    var dur = board ? plan.dur : (kill ? T1 + 60 : T1 + after + 300), impT = board ? plan.imp : (kill ? [T1 + 20] : s.hits.map(function (h, i) { return T1 + 30 + i * 120; }));
    /* the pass-through finish on the board: past the foe's left shoulder, sheathed, back to us */
    var perp = [-(runPlan || plan).u[1], (runPlan || plan).u[0]]; if (perp[0] > 0) perp = [-perp[0], -perp[1]]; var FIN = onK(pose(PS.BASE, { cr: 0.1, ln: 0.16, yh: 0.08, yc: 0.12, hy: -0.35, hp: 0.16, ftl: [-0.24, 0, 0.2], ftr: [0.2, 0, -0.16] }), 'grip', 'saya');
    if (root.P2A_LIVE) root.P2A_LIVE.pause(); fr0.style.visibility = 'hidden'; var sfx = SFX; SFX = null; var cueAt = (board || !s || !s.hits || !s.hits.length) ? impT[0] : CUT + s.hits[0].t, cq = sfxPlan(sfx, cueAt), mute = cq.length > 0; var t0 = performance.now(), fired = {}, org = null, nF = 0, work = 0, worst = 0; ev('p2a:in:' + kind); snd('whoosh', { gain: 0.6 });
    function clean(keep) { var gmC = document.getElementById('game'); if (gmC && gmC.style.visibility === 'hidden') gmC.style.visibility = ''; st0.style.transform = ''; st0.style.transformOrigin = ''; o.style.display = 'none'; fr1.style.visibility = ''; if (!keep) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); c.style.display = 'none'; /* v6.5.70 perf: no idle full-stage layer */ fr0.style.visibility = ''; } if (root.P2A_LIVE) root.P2A_LIVE.resume(keep); }
    var over = false, wd = setTimeout(function () { ev('p2a:watchdog'); finish(true); }, dur + 2000); function onVis() { if (document.hidden) { ev('p2a:hidden'); finish(true); } } document.addEventListener('visibilitychange', onVis);
    var lastNow = 0, fIv = [], fLast = 0; /* v6.5.70 perf: a device that can't hold ~40 fps steps the close-up canvas down (2 -> 1 -> 0.75 -> 0.5x pixels) and the board canvas to 1x, remembered for later strikes; fast devices keep full resolution */
    function adapt(nw) { if (fLast) { fIv.push(nw - fLast); if (fIv.length >= 4) { var m = fIv.slice().sort(function (x, y) { return x - y; })[2]; fIv = [];
      if (m > 24) { var showing = o.style.display === 'block'; if (showing && od > 0.5) { od = m > 40 ? 0.5 : od > 1 ? 1 : od > 0.75 ? 0.75 : 0.5; root.P2_OTSRES = od; o.width = Math.round(Wd * od); o.height = Math.round(Hd * od); ev('p2:lowres:ots:' + od); }
        else if (!showing && dpr > 1) { dpr = 1; root.P2_LOWRES = 1; c.width = Math.round(Ws); c.height = Math.round(Hs); ev('p2:lowres:board'); } } } } fLast = nw; }
    var lastNow = 0; /* the game's pause / hidden hold (FFF_HELD, its timers are frozen too): the strike clock waits with it */
    function frame() { if (over) return; var nw = performance.now(); if (root.FFF_HELD) { t0 += nw - (lastNow || nw); lastNow = nw; requestAnimationFrame(frame); return; } lastNow = nw; adapt(nw); try { step(); } catch (eF) { ev('p2a:err:' + (eF && eF.message)); finish(true); } }
    function step() {
      var t = performance.now() - t0, w0 = performance.now(); nF++;
      cq.forEach(function (c, i) { if (t >= c.t && !fired['q' + i]) { fired['q' + i] = 1; try { c.f(); } catch (eQ) {} } }); impT.forEach(function (ti, i) { if (t >= ti && !fired['i' + i]) { fired['i' + i] = 1; ev('p2a:impact:' + (i + 1)); impact(i); } });
      var cuOwn = !board && t >= CUT && t < T1; /* v6.5.70 perf: the full-screen close-up owns the frame -> no board work under it */ g.setTransform(dpr, 0, 0, dpr, 0, 0); if (!cuOwn || !fired.cuc) { g.clearRect(0, 0, Ws, Hs); if (cuOwn) fired.cuc = 1; } var gmE = document.getElementById('game'); if (gmE) { var hv0 = cuOwn && t > CUT + 40 ? 'hidden' : ''; if (gmE.style.visibility !== hv0) gmE.style.visibility = hv0; } /* v6.5.70 perf: the opaque close-up covers the screen -> the battle page under it is not composited */ var showO = false, foeState = null, flash = 0, stT = '', origin = null;
      if (!lay) lay = document.createElement('canvas'); if (lay.width !== c.width || lay.height !== c.height) { lay.width = c.width; lay.height = c.height; } var gl = lay.getContext('2d'); gl.setTransform(1, 0, 0, 1, 0, 0); if (!cuOwn) gl.clearRect(0, 0, lay.width, lay.height); gl.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (board) { var bs = plan.at(t), pw = plan.kind === 'power'; origin = [K.C[0], K.C[1] - 20]; stT = 'translate(' + (Math.sin(t * 0.09) * bs.shake).toFixed(1) + 'px,' + (Math.cos(t * 0.11) * bs.shake).toFixed(1) + 'px) rotate(' + bs.tilt.toFixed(2) + 'deg) scale(' + bs.zoom.toFixed(3) + ')';
        if (bs.foe) foeState = bs.foe; var bf = drawBoardAoi(gl, plan, bs, Ws, Hs, t);
        if (bs.dt >= 0 && bs.dt < 420) { var cx = K.chest[0], cy = K.chest[1]; lineOfLight(gl, cx, cy, -0.32, bs.dt, G.fh * (pw ? 3.2 : 2.4), pw ? 0.9 : 0.6); burstA(gl, cx, cy, bs.dt / (pw ? 380 : 300), pw ? 1 : 0, 5, G.rh / (pw ? 300 : 340)); }
        if (pw && bs.glow > 0.05 && bs.dt < 0) { var Ja = Lb.solve(Lb.sample(plan.S.pose, bs.b), BUILD), Ba = bcam(bs.a[0], bs.a[1], Ws, Hs), hz = Lb.P(Ba, Ja.pel), rg = gl.createRadialGradient(hz.x, hz.y, 1, hz.x, hz.y, bf.rh * 0.75); rg.addColorStop(0, 'rgba(' + AU3 + ',' + (0.32 * bs.glow).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(' + AU3 + ',0)'); gl.save(); gl.globalCompositeOperation = 'lighter'; gl.fillStyle = rg; gl.fillRect(hz.x - bf.rh, hz.y - bf.rh, bf.rh * 2, bf.rh * 2); gl.restore(); }
        flash = bs.flash; if (bs.dt >= 0 && !fired.h) { fired.h = 1; ev('p2a:contact'); (mute || snd('hit', { gain: 0.9 })); } if (bs.b >= plan.tSh && !fired.sh) { fired.sh = 1; ev('p2a:sheath'); }
      } else if (t < CUT) { var rs = runPlan.at(Math.min(t, 290)); rs.b = t < 60 ? 0 : Math.min(t, 290); rs.glow = 0; drawBoardAoi(gl, runPlan, rs, Ws, Hs, t);
        if (t >= A0) { if (!org) org = [rs.a[0], rs.a[1] - G.rh * 0.55]; var zq = EI(seg(t, A0, A0 + 170)); origin = org; stT = 'rotate(' + (-3 * zq).toFixed(2) + 'deg) scale(' + (1 + 1.6 * zq).toFixed(3) + ')'; if (!fired.sw) { fired.sw = 1; ev('p2a:push'); snd('whoosh', { gain: 0.9, rate: 1.3 }); } }
        if (t > A0 + 20) showO = true;
      } else if (t < T1) { showO = true; } else if (!kill) { var v = t - T1, bp = runPlan, bsx = bp.at(v < 360 ? bp.tc + 120 : bp.tc + 75 + 240 + (v - 360) * 0.95); if (v < 360) bsx.a = K.C; bsx.glow = 0;
        drawBoardAoi(gl, bp, bsx, Ws, Hs, t); foeState = foeR(v, 0, true); flash = v < 80 ? 0.9 * (1 - v / 80) : 0; if (!fired.ob) { fired.ob = 1; ev('p2a:ots:out'); }
      } else { var hs = { a: [K.C[0] + perp[0] * G.fh * 0.42 + runPlan.u[0] * G.fh * 0.1, K.C[1] + perp[1] * G.fh * 0.42 + runPlan.u[1] * G.fh * 0.1], b: 0, glow: 0 }; drawBoardAoi(gl, runPlan, hs, Ws, Hs, t, { pose: FIN, drawn: false }); flash = t - T1 < 80 ? 0.9 * (1 - (t - T1) / 80) : 0; if (!fired.ob) { fired.ob = 1; ev('p2a:ots:out'); } }
      if (stT && origin) { st0.style.transformOrigin = origin[0] + 'px ' + origin[1] + 'px'; st0.style.transform = stT; } else if (st0.style.transform) st0.style.transform = '';
      if (showO) { if (!fired.oi) { fired.oi = 1; ev('p2a:ots:in'); } o.style.display = 'block'; og.setTransform(od, 0, 0, od, 0, 0); og.clearRect(0, 0, Wd, Hd);
        if (t >= CUT) { var uu = t - CUT, ws = root.P2A.warp(s, Math.min(uu, s.realDur)); SHX.setBackdrop(bg); SHX.render(og, s, ws, imgs, Wd, Hd); og.setTransform(od, 0, 0, od, 0, 0);
          if (s.grade && uu > s.grade[0] && uu < s.grade[1] + 200) { var ga = Math.min(1, (uu - s.grade[0]) / 200) * (uu > s.grade[1] ? 1 - (uu - s.grade[1]) / 200 : 1); og.fillStyle = 'rgba(' + AU3 + ',' + (0.11 * ga).toFixed(3) + ')'; og.fillRect(0, 0, Wd, Hd); }
          if (uu > s.realDur - 40) { og.fillStyle = 'rgba(255,255,255,' + clamp((uu - (s.realDur - 40)) / 40, 0, 1) + ')'; og.fillRect(0, 0, Wd, Hd); }
          s.hits.forEach(function (h, i) { if (ws >= h.t && !fired['h' + i]) { fired['h' + i] = 1; ev('p2a:hit' + (i + 1)); (mute || snd('hit', { gain: 0.9 })); } }); }
        og.setTransform(od, 0, 0, od, 0, 0); var fz = org ? [org[0] + sr.left, org[1] + sr.top] : [Wd / 2, Hd / 2];
        if (t < CUT + 70 && t > A0 + 20) FX.speedLines(og, Wd, Hd, fz[0], fz[1], Math.min(1, (t - A0 - 20) / 60) * 0.8, 4, 80); var sm = seg(t, A0 + 120, A0 + 250); if (sm > 0 && sm < 1) smearA(og, Wd, Hd, sm, 17); }
      else if (o.style.display !== 'none') o.style.display = 'none';
      if (foeState && foeIm) { fr1.style.visibility = 'hidden'; var sl = foeState.slide || 0, uv = (board ? plan : runPlan).u;
        FX.drawFoe(g, foeIm, 'fa' + kind, G.fx + uv[0] * sl, G.fy + uv[1] * sl, G.fh, { white: foeState.white, red: foeState.red, snap: foeState.snap, dir: uv[0] < 0 ? -1 : 1, rot: foeState.rot * (uv[0] < 0 ? -1 : 1), sq: foeState.sq }, { fx: 0.5, fy: 0.12, nk: 0.24 }); }
      else fr1.style.visibility = '';
      if (!cuOwn) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lay, 0, 0); g.restore(); } /* Aoi + her FX AFTER the foe */
      if (flash) { g.fillStyle = 'rgba(255,255,255,' + flash + ')'; g.fillRect(0, 0, Ws, Hs); }
      var wk = performance.now() - w0; work += wk; if (wk > worst) worst = wk;
      if (t < dur && !ST.ff) { requestAnimationFrame(frame); return; }
      ev('p2a:perf:frames=' + nF + ':fps=' + (nF / (t / 1000)).toFixed(1) + ':avgDrawMs=' + (work / nF).toFixed(2) + ':worstDrawMs=' + worst.toFixed(1));
      finish(false);
    }
    function finish(forced) { if (over) return; over = true; bgIdle(); clearTimeout(wd); document.removeEventListener('visibilitychange', onVis);
      impT.forEach(function (ti, i) { if (!fired['i' + i]) { fired['i' + i] = 1; ev('p2a:impact:' + (i + 1) + ':late'); try { impact(i); } catch (eI) { ev('p2a:err:impact'); } } });
      try { if (kill && !ST.ff && !forced) { clean(true); ev('p2a:hold'); var lim = performance.now() + 9000; (function poll() { if (performance.now() > lim || !ST.b || ST.phase !== 'play' || !document.contains(fr0)) { clean(false); ev('p2a:hold:end'); return; } setTimeout(poll, 150); })(); } else clean(false); } catch (eC) { ev('p2a:err:clean'); }
      ev('p2a:out:' + kind); res(); }
    frame(); }); }
  root.P2A_DBG = { boardPlan: boardPlan, BUILD: BUILD };
  var SFX = null; /* v6.5.70: set by the clash/combo wrappers just before perform() */
  function sfxFor(card) { try { var cl = CI.boardClip(card.clip); return cl && cl.cues && cl.cues.length ? { cues: cl.cues, imp: cl.impact || 0 } : null; } catch (e) { return null; } }
  function sfxCombo(si, n) { try { return { combo: comboKey(si, n), ryo: chOfSide(si) === 'ryo' }; } catch (e) { return null; } }
  function sfxPlan(sfx, at) { var L = []; if (!sfx) return L; if (sfx.cues) sfx.cues.forEach(function (q) { L.push({ t: Math.max(0, at + (q.t - sfx.imp) * 1000), f: function () { AU.play(q.snd, q); } }); });
    else if (sfx.combo) { var ck = sfx.combo; if (sfx.ryo) L.push({ t: at, f: function () { AU.play(ck, { gain: COMBO_GAIN_RYO, off: COMBO_HIT0[ck] || 0 }); } });
      else if (COMBO_GAIN_AOI[ck]) L.push({ t: Math.max(0, at - COMBO_LEAD_AOI * 1000), f: function () { AU.play(ck, { gain: COMBO_GAIN_AOI[ck] }); } }); else L.push({ t: at, f: function () { AU.play(ck, { gain: 0.9 }); } }); }
    return L; }
  var clash0 = clashAnim, combo0 = comboAnim, powTurn = -1;
  /* production (v6.5.70): every hero attack card has a shot; the promise ALWAYS resolves and every hit is ALWAYS applied
     (fast-forward, hidden tab, a draw error or a missing canvas fall back to applying the hits at once) */
  function use(si) { try { return !!root.P2A_ON && !root.FFF_P2_OFF && si === 0 && chOfSide(si) === 'aoi' && !ST.ff && !document.hidden && root.P2A_PREP() && !!figOf(0) && !!figOf(1); } catch (e) { return false; } }
  function kindOf(card) { var h = card.hits || 1; if (lethal()) return 'finA'; if (root.P2A_FORCE) return root.P2A_FORCE; if (h >= 3) return 'triple'; if (h === 2) return 'double';
    if ((card.v || 0) <= 4) return 'slash'; var tn = ST.b ? (ST.b.n != null ? ST.b.n : ST.b.turn) : 0, k = powTurn !== tn ? 'single' : 'power'; powTurn = tn; return k; } /* close-up on the first power single each turn; signature cards use the closest shared shot (card shot maps) */
  clashAnim = function (si, card, onImpact, o) {
    if (!card || card.t !== 'atk' || !use(si)) return clash0.apply(this, arguments);
    var kind = kindOf(card), hit = false; function once() { if (hit) return; hit = true; ev('clash:impact:' + si); if (onImpact) onImpact(); }
    ev('clash:start:' + si); ev('p2a:kind:' + kind + ':' + card.id); SFX = sfxFor(card);
    var pr; try { pr = perform(kind, si, function (i) { if (!i) once(); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('p2a:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.P2A_LIVE && root.P2A_LIVE.on()) root.P2A_LIVE.resume(); } catch (eR) {} }).then(function () { once(); return wait(60); }).then(function () { ev('clash:end:' + si); });
  };
  comboAnim = function (si, n, hits) {
    if (!(n >= 2) || !hits || !hits.length || !use(si)) return combo0.apply(this, arguments);
    var ipcs = [], done = {}, kind = n >= 3 ? 'triple' : 'double', nShot = n >= 3 ? 3 : 2; ev('combo:rush:' + si); ev('p2a:kind:' + kind); SFX = sfxCombo(si, n);
    function one(i) { if (done[i]) return; done[i] = 1; var h = hits[i]; if (!h) return; ev('combo:punch:' + (i + 1) + ':' + si); ev('clash:impact:' + si); ipcs.push(impactPhase({ ev: h.part.ev, card: h.part.card, noHurt: i < hits.length - 1 }, h.view)); }
    function all() { for (var j = 0; j < hits.length; j++) one(j); }
    var pr; try { pr = perform(kind, si, function (i) { if (i >= nShot - 1) all(); else one(i); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('p2a:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.P2A_LIVE && root.P2A_LIVE.on()) root.P2A_LIVE.resume(); } catch (eR) {} }).then(function () { all(); return Promise.all(ipcs); }).then(function () { ev('clash:end:' + si); });
  };
})();
