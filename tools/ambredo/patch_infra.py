#!/usr/bin/env python3
"""patch_infra.py: the shared groundwork for the ambush / Alley Cat redo (Ernest t4404u, Dec 15 2026). Idempotent (each edit is skipped once applied).
1. FFF_SPV pupPaint FLEX: a move may ask for more bend at his hip / knee / neck (P.flex 0..1) on the beats where his source frame keeps the hands
   clear of the cuts; the joint bands overlap more as they bend, so a bent knee or a folded waist never opens a gap. flex 0 = exactly as before.
2. FFF_AMB2: a move with pupOn paints the enemy as the cut puppet (his own frame, bending with the skeleton) with his reaction faces (mood), like
   the Alley Cat / Cheap Shot; the others are unchanged.
3. FFF_AMB2 FX: no decorative FX (Ernest's rule): the white burst becomes a small warm impact glow (alpha <= 0.26), the white downswing arc and the
   blue-white spin arcs are gone, the fight-start afterimages are neutral dark (like the Cheap Shot dash) and the whole-figure flash is capped."""
import pathlib, sys
IDX = pathlib.Path(__file__).resolve().parents[2] / 'index.html'
t = IDX.read_text(encoding='utf-8'); n0 = len(t)
def rep(old, new, tag):
    global t
    if new in t and old not in t: print('skip', tag); return
    c = t.count(old); assert c == 1, (tag, c); t = t.replace(old, new); print('ok', tag)
# 1. puppet flex
rep("G.aTh = G.aT + wr(aTh0 - aT0) + cl(wr(G.aTh - G.aT - wr(aTh0 - aT0)), 0.2); G.aSh = G.aTh + wr(aSh0 - aTh0) + cl(wr(G.aSh - G.aTh - wr(aSh0 - aTh0)), 0.25); G.aH = G.aT + wr(aH0 - aT0) + cl(wr(G.aH - G.aT - wr(aH0 - aT0)), 0.18);",
    "var fx = Math.max(0, Math.min(1, +P.flex || 0)), mH = 0.2 + 0.85 * fx, mK = 0.25 + 1.15 * fx, mN = 0.18 + 0.42 * fx; /* @@AMBREDO flex: a move asks for real bends on its beats (his hands clear of the cuts) */\n    G.aTh = G.aT + wr(aTh0 - aT0) + cl(wr(G.aTh - G.aT - wr(aTh0 - aT0)), mH); G.aSh = G.aTh + wr(aSh0 - aTh0) + cl(wr(G.aSh - G.aTh - wr(aSh0 - aTh0)), mK); G.aH = G.aT + wr(aH0 - aT0) + cl(wr(G.aH - G.aT - wr(aH0 - aT0)), mN);", 'flex')
rep("var ov = 0.035 * H; /* band overlaps hide the cuts */",
    "var ov = 0.035 * H, bH = Math.abs(wr(G.aTh - G.aT - wr(aTh0 - aT0))), bK = Math.abs(wr(G.aSh - G.aTh - wr(aSh0 - aTh0))), ovH = ov * (1 + 1.6 * bH), ovK = ov * (1 + 1.6 * bK); /* band overlaps hide the cuts (@@AMBREDO: deeper as the joint bends) */", 'ov')
old_pcs = "legs0.forEach(function (L) { PCS.push([A.kn[1] - ov * 1.8, A.y1 + 3, A.kn, A.an, [G.hp[0] + Math.cos(L[0]) * Lth, G.hp[1] + Math.sin(L[0]) * Lth], L[1]]); PCS.push([A.hp[1] - ov, A.kn[1] + ov * 1.8, A.hp, A.kn, G.hp, L[0]]); });\n    PCS.push([A.nk[1] - ov * 0.5, A.hp[1] + ov * 1.2, A.hp, A.nk, G.hp, G.aT]);"
new_pcs = "legs0.forEach(function (L) { PCS.push([A.kn[1] - ovK * 1.8, A.y1 + 3, A.kn, A.an, [G.hp[0] + Math.cos(L[0]) * Lth, G.hp[1] + Math.sin(L[0]) * Lth], L[1]]); PCS.push([A.hp[1] - ovH, A.kn[1] + ovK * 1.8, A.hp, A.kn, G.hp, L[0]]); });\n    PCS.push([A.nk[1] - ov * 0.5, A.hp[1] + ovH * 1.2, A.hp, A.nk, G.hp, G.aT]);"
rep(old_pcs, new_pcs, 'pcs')
rep("legs.forEach(function (L) { pupPc(g, c, pre, kx, ky, A.kn[1] - ov * 1.8, A.y1 + 3,", "legs.forEach(function (L) { pupPc(g, c, pre, kx, ky, A.kn[1] - ovK * 1.8, A.y1 + 3,", 'shin')
rep("pupPc(g, c, pre, kx, ky, A.hp[1] - ov, A.kn[1] + ov * 1.8, A.hp, A.kn, G.hp, L[0], false); });", "pupPc(g, c, pre, kx, ky, A.hp[1] - ovH, A.kn[1] + ovK * 1.8, A.hp, A.kn, G.hp, L[0], false); });", 'thigh')
rep("pupPc(g, c, pre, kx, ky, A.nk[1] - ov * 0.5, A.hp[1] + ov * 1.2, A.hp, A.nk, G.hp, G.aT, false); /* torso + arms */", "pupPc(g, c, pre, kx, ky, A.nk[1] - ov * 0.5, A.hp[1] + ovH * 1.2, A.hp, A.nk, G.hp, G.aT, false); /* torso + arms */", 'torso')
# 2. AMB2 puppet + faces
rep("if (root.FFF_SPV) root.FFF_SPV.tick(f, S); ghostDraw(); F.AMB2.paint(g, S, K);",
    "if (root.FFF_SPV) { if (M.pupOn) root.FFF_SPV.tick(f, S, M.mood ? M.mood(f) : null); else root.FFF_SPV.tick(f, S); } /* @@AMBREDO: pupOn = his own frame cut onto the skeleton + his reaction faces */ ghostDraw(); F.AMB2.paint(g, S, K);", 'amb2tick')
# 3. FX
rep("function burst(g, fl, k) { var u = fl.u, R = (fl.big ? 26 : 18) * k * (0.5 + u), a = Math.max(0, 1 - u); g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineCap = 'round';",
    "function burst(g, fl, k) { if (!fl.old) { var u0 = Math.max(0, Math.min(1, fl.u)), R0 = (fl.big ? 15 : 11) * k * (0.7 + 0.6 * u0), a0 = 0.26 * (1 - u0) * (1 - u0); if (a0 <= 0.01) return; g.save(); var gr = g.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, R0); gr.addColorStop(0, 'rgba(255,214,150,' + a0 + ')'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(fl.x, fl.y, R0, 0, 7); g.fill(); g.restore(); return; } /* @@AMBREDO: a small warm impact glow, alpha <= .26, no white rays */ var u = fl.u, R = (fl.big ? 26 : 18) * k * (0.5 + u), a = Math.max(0, 1 - u); g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineCap = 'round';", 'burst')
rep("function smear(g, s) { var u = s.u,", "function smear(g, s) { if (!s.old) return; /* @@AMBREDO: no decorative spin arcs */ var u = s.u,", 'smear')
rep("function arcFx(g, c, k) { var u = c.u,", "function arcFx(g, c, k) { if (!c.old) return; /* @@AMBREDO: no white downswing smear */ var u = c.u,", 'arc')
rep("gx.fillStyle = 'rgba(170,225,255,.62)'; gx.fillRect(0, 0, gc.width, gc.height);", "gx.fillStyle = 'rgba(28,24,38,.55)'; gx.fillRect(0, 0, gc.width, gc.height); /* @@AMBREDO: neutral dark afterimage (was pale blue) */", 'ghost')
rep("try { cv.animate([{ filter: 'brightness(1.9) saturate(1.2)' }, { filter: 'none' }], { duration: 190 }); } catch (eF) {}", "try { cv.animate([{ filter: 'brightness(1.12)' }, { filter: 'none' }], { duration: 190 }); } catch (eF) {} /* @@AMBREDO: capped (was a 1.9x white-out) */", 'snapflash')
IDX.write_text(t, encoding='utf-8'); print('bytes', n0, '->', len(t))
