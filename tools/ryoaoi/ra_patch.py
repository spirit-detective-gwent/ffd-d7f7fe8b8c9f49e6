#!/usr/bin/env python3
"""ra_patch.py: ra_v7.js (the approved Ryo v7 / Aoi v4 rig, /workspace/ryo-aoi-preview/v7/rig) + wardrobe hooks -> ra.js.
Nothing in the approved school-uniform look changes: every hook is off unless an outfit sets it.
 a. use('RYO_hoodie'): outfit VARS ids (WHO stays 'RYO' / 'AOI' so the walk / run / stance picks stay the same)
 b. CV.emb: a back emblem (vertical kanji, a disc crest, a fox mask, a word, or a small embroidery) painted on the coat's back
 c. V.chest 'stripe': a Breton-stripe tee
 d. V.cap: a cap (crown + band + brim) over the hair; V.bandC / V.bandSun: hachimaki colour and the red sun
 e. CV.strings: hoodie drawstrings + kangaroo-pocket seam on the front
 f. P.prop 'box': a carried cardboard box between both hands (carry / hcarry sheets)"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(H, 'ra_v7.js')).read()
def rep(old, new, cnt=1):
    global src
    n = src.count(old)
    if n != cnt: sys.exit(f'anchor found {n}x (want {cnt}): {old[:100]!r}')
    src = src.replace(old, new)
rep("function use(id) { V = VARS[id]; WHO = id;", "function use(id) { V = VARS[id]; WHO = String(id).split('_')[0];")
# g. P.kdir: the drawn katana's direction (amb / ambv strikes); default unchanged
rep("d = [0.42, 0.42, 0.8];", "d = P.kdir || [0.42, 0.42, 0.8];")
# b. back emblem (after the hood)
rep("    })();\n    /* torso under the coat (reads through the open front) */",
"""      if (CV.emb) { var ey = CV.len > 20 ? shY - (CV.emb.y || 34) : shY - (CV.emb.y || 20), ec = pr([PX, ey, -CV.zM - 4]); add(ec[2] + 4, function () { RAEMB(g, CV.emb, ec[0], ec[1], k, Math.max(0.25, bf), Math.abs(pr([PX, shY, 0])[1] - pr([PX, hemY, 0])[1])); }); }
    })();
    if (CV.strings && fz > 0.3) { var s0 = pr([PX, shY - 3, CV.zT + 2]); add(30, function () { [-1, 1].forEach(function (e) { var x = s0[0] + e * 3.4 * k * fz; g.beginPath(); g.moveTo(x, s0[1]); g.lineTo(x + e * 0.6 * k, s0[1] + 13 * k); g.lineWidth = 1.3 * k; g.strokeStyle = '#f2f0ea'; g.stroke(); g.beginPath(); g.arc(x + e * 0.6 * k, s0[1] + 13.5 * k, 1.1 * k, 0, 7); g.fillStyle = '#c8c6c0'; g.fill(); });
      var p0 = pr([PX, (shY + hemY) / 2 - 6, CV.zM + 2]); g.beginPath(); g.moveTo(p0[0] - 9 * k * fz, p0[1] + 9 * k); g.lineTo(p0[0] - 7 * k * fz, p0[1]); g.lineTo(p0[0] + 7 * k * fz, p0[1]); g.lineTo(p0[0] + 9 * k * fz, p0[1] + 9 * k); g.lineWidth = 1.2 * k; g.strokeStyle = tri(COL.coat).s; g.stroke(); }); }
    /* torso under the coat (reads through the open front) */""")
# c. stripe tee
rep("      else if (V.chest === 'leopard') { g.save(); poly(g, shp); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore(); }",
"""      else if (V.chest === 'leopard') { g.save(); poly(g, shp); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore(); }
      else if (V.chest === 'stripe') { g.save(); poly(g, shp); g.clip(); g.fillStyle = V.stripeC || '#1e2a5a'; for (var sy = nk[1] + 6 * k; sy < pl[1] + 4 * k; sy += 5.4 * k) g.fillRect(cx - w - 2, sy, w * 2 + 4, 2.4 * k); g.restore(); }""")
# d. hachimaki colour / sun, cap
rep("g.closePath(); fillInk(g, '#f4f2ec', 1.6);\n      if (fz > 0.1) {", "g.closePath(); fillInk(g, V.bandC || '#f4f2ec', 1.6);\n      if (fz > 0.1 && V.bandSun !== 0) {")
rep("fillInk(g, '#ecebe4', 1.3); });\n        g.beginPath(); g.arc(kx, ky, 2.6 * k, 0, 7); fillInk(g, '#f4f2ec', 1.3); }\n    }",
"""fillInk(g, V.bandC || '#ecebe4', 1.3); });
        g.beginPath(); g.arc(kx, ky, 2.6 * k, 0, 7); fillInk(g, V.bandC || '#f4f2ec', 1.3); }
    }
    if (V.cap) { var CC = tri(V.cap), cw = HW * 1.16, cy0 = -R * 0.34, sxc = Math.abs(sx);
      g.beginPath(); g.moveTo(-cw, cy0); g.bezierCurveTo(-cw * 1.02, -R * 1.78, cw * 1.02, -R * 1.78, cw, cy0); g.quadraticCurveTo(0, cy0 + (fz > 0 ? 3 : -3) * k, -cw, cy0); g.closePath(); fillInk(g, CC.b, 1.7);
      g.save(); g.clip(); g.fillStyle = CC.s; g.fillRect(sx >= 0 ? cw * 0.35 : -cw * 1.4, -R * 1.9, cw, R * 1.7); g.beginPath(); g.ellipse(-sx * 3 * k - cw * 0.3, -R * 1.05, cw * 0.28, R * 0.22, -0.5, 0, 7); g.fillStyle = CC.h; g.fill(); g.restore();
      g.beginPath(); g.moveTo(-cw, cy0 - 1 * k); g.quadraticCurveTo(0, cy0 + (fz > 0 ? 1 : -4) * k, cw, cy0 - 1 * k); g.lineWidth = 3 * k; g.strokeStyle = V.capBand || '#c4262e'; g.stroke();
      if (fz > -0.3) { var bx = sx * R * 0.72, bw2 = R * (0.62 + 0.3 * sxc) ; g.beginPath(); g.ellipse(bx + sx * 4 * k, cy0 + 1.5 * k, bw2, R * (0.12 + 0.12 * Math.max(0, fz)), 0, 0, 7); fillInk(g, CC.s, 1.4); }
      g.beginPath(); g.arc(0, -R * 1.33, 1.8 * k, 0, 7); g.fillStyle = CC.s; g.fill(); }""")
# f. box prop
rep("    if (P.prop === 'can') {",
"""    if (P.prop === 'box') { var hl = pr(J.handL), bxc = (h[0] + hl[0]) / 2, byc = (h[1] + hl[1]) / 2, bw = Math.max((P.boxW || 26) * k * Math.max(0.8, Math.abs(Math.cos(o.A))), Math.abs(h[0] - hl[0]) + 4 * k), bh = (P.boxH || 18) * k;
      g.beginPath(); g.rect(bxc - bw / 2, byc - bh * 0.62, bw, bh); fillInk(g, '#b98a52', 1.8); g.fillStyle = '#d2a56c'; g.fillRect(bxc - bw / 2 + 1, byc - bh * 0.62 + 1, bw - 2, 3 * k);
      g.fillStyle = '#8e6436'; g.fillRect(bxc - bw / 2 + 1, byc + bh * 0.38 - 4 * k, bw - 2, 3 * k); g.fillStyle = 'rgba(240,230,200,.85)'; g.fillRect(bxc - 1.6 * k, byc - bh * 0.62 + 1, 3.2 * k, bh - 2);
      [h, hl].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1] - 1 * k, 3.4 * k, 3.0 * k, 0, 0, 7); fillInk(g, tri(COL.skin).b, 1.2); }); }
    if (P.prop === 'can') {""")
# g. two-tone garment: CV.lowC paints the coat below the waist another colour (Aoi's long skirts under a top)
rep("        var fc = inside ? T.s : (lx < -0.45 ? T.h : lx > 0.8 ? T.s : T.b); g.fillStyle = fc; g.fill(); g.lineWidth = 1.2; g.strokeStyle = fc; g.stroke();",
"""        var fc = inside ? T.s : (lx < -0.45 ? T.h : lx > 0.8 ? T.s : T.b); g.fillStyle = fc; g.fill(); g.lineWidth = 1.2; g.strokeStyle = fc; g.stroke();
        if (!inside && CV.lowC) { g.save(); path(); g.clip(); var TL = tri(CV.lowC), ybl = pr([PX, J.pel[1] + (CV.lowY || 4), 0])[1]; g.fillStyle = lx < -0.45 ? TL.h : lx > 0.8 ? TL.s : TL.b; g.fillRect(-1e4, ybl, 2e4, 1e4); g.beginPath(); g.moveTo(-1e4, ybl); g.lineTo(1e4, ybl); g.lineWidth = 1.2 * k; g.strokeStyle = 'rgba(15,12,22,.6)'; g.stroke(); g.restore(); }""")
# the emblem painter + exports
rep("  root.RA = { ryoRun: ryoRun,", r"""  function RAEMB(g, E, x, y, k, sq, ht) { /* back emblems, all painted: E = {t: text, v: vertical, c: colour, o: outline, disc: disc colour, fox: colour, sz: em size} */
    g.save(); g.translate(x, y); g.scale(sq, 1); var c = E.c || '#e8a83a', sz = (E.sz || 9) * k;
    if (E.disc) { var r = (E.r || 10) * k; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = E.disc; g.fill(); g.lineWidth = 1.4 * k; g.strokeStyle = 'rgba(20,18,28,.85)'; g.stroke(); }
    if (E.fox) { var f = 9 * k * (E.fs || 1); g.beginPath(); g.moveTo(-f, -f * 0.9); g.lineTo(-f * 0.45, -f * 0.25); g.lineTo(f * 0.45, -f * 0.25); g.lineTo(f, -f * 0.9); g.lineTo(f * 0.85, f * 0.1); g.lineTo(0, f * 0.95); g.lineTo(-f * 0.85, f * 0.1); g.closePath();
      g.fillStyle = E.fox; g.fill(); g.lineWidth = 1.2 * k; g.strokeStyle = 'rgba(30,14,10,.9)'; g.stroke(); g.fillStyle = 'rgba(30,14,10,.9)'; [-1, 1].forEach(function (e) { g.beginPath(); g.moveTo(e * f * 0.2, f * 0.05); g.lineTo(e * f * 0.6, -f * 0.12); g.lineTo(e * f * 0.5, f * 0.12); g.closePath(); g.fill(); });
      g.beginPath(); g.arc(0, f * 0.7, 1.3 * k, 0, 7); g.fill(); }
    if (E.t) { g.font = (E.lat ? '900 ' : 'bold ') + sz + 'px ' + (E.lat ? 'DejaVu Sans, sans-serif' : '"Noto Serif CJK JP", "Noto Sans CJK JP", serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      var ch = E.v ? E.t.split('') : [E.t], step = sz * 1.02, y0 = -(ch.length - 1) * step / 2;
      ch.forEach(function (s, i) { if (E.o) { g.lineWidth = 2.2 * k; g.strokeStyle = E.o; g.strokeText(s, 0, y0 + i * step); } g.fillStyle = c; g.fillText(s, 0, y0 + i * step); }); }
    g.restore(); }
  root.RAEMB = RAEMB;
  root.RA = { ryoRun: ryoRun,""")
rep("FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S };", "FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S, base: base, pocket: pocket, grounded: grounded };")
open(os.path.join(H, 'ra.js'), 'w').write(src); print('ra.js ok', len(src))
