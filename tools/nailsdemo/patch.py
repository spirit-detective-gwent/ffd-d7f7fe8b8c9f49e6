#!/usr/bin/env python3
"""tools/nailsdemo/patch.py [index.html] : the reworked Ch2 Alley Cat lesson v2 (Nails secretly rear-chokes Sabu while Ryo and Aoi hide; then Ryo runs the new Alley Cat on the lookout, Aoi watching; Ernest Dec 11 2026) -- was: (Nails rear-choke takedown on Sabu, then Ryo new Alley Cat on Sabu
lookout; Ernest Dec 11 2026). Exact-anchor patch, idempotent guard (@@NAILSDEMO). Inserts tools/nailsdemo/nails_td.js into the takedown rig
(FFF_TD3 pair2 scope) and replaces sabuScene() with tools/nailsdemo/scene.js; small FFF_TD3.play() hooks for 'nails' + cine (scene) takedowns."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
s = open(p, encoding='utf-8').read()
if '@@NAILSDEMO' in s: sys.exit('already patched')
def one(hay, a, b):
    c = hay.count(a)
    if c != 1: sys.exit('anchor count %d != 1: %s' % (c, a[:100]))
    return hay.replace(a, b)
# ---- the takedown block only (two copies of the rig exist in the page; only the FFF_TD3 one is touched)
i0 = s.index('/* @@FFF_TD3_BEGIN'); i1 = s.index('/* @@FFF_TD3_END */'); B = s[i0:i1]
# 1) shoe colours per build (Nails's brown loafers; every other build unchanged: shoeC is new)
B = one(B, "    var C = V.loafer ? { up: '#1f1d23', upH: '#4a4858'", "    var C = V.shoeC ? V.shoeC : V.loafer ? { up: '#1f1d23', upH: '#4a4858'")
# 2) Nails's move + paint, in pair2's scope after Ryo's AC2 move
B = one(B, "  var SC2 = null;\n  F.TD2.paint = function (g, S, K) { A = AR;", open(os.path.join(HERE, 'nails_td.js'), encoding='utf-8').read() + "  var SC2 = null;\n  F.TD2.paint = function (g, S, K) { A = AR;")
# 3) line weight / palette wrapper on the new paint too
B = one(B, "LW.paintOn(R.TD2, 'paintAoi'); }", "LW.paintOn(R.TD2, 'paintAoi'); LW.paintOn(R.TD2, 'paintNails'); }")
# 4) play(): who 'nails' + T.cine (a scripted scene takedown: full AC2 feel, always a KO, he stays down; never a fight, no crew check)
B = one(B, "var F = rig(), q = T.q, s = q.s, ryo = who !== 'aoi', P = F && F.TD2 && F.TD2[ryo ? 'RYO' : 'AOI'];",
           "var F = rig(), q = T.q, s = q.s, nl = who === 'nails', ryo = who !== 'aoi', P = F && F.TD2 && F.TD2[nl ? 'NAILS' : ryo ? 'RYO' : 'AOI'];")
B = one(B, "var A = W.ambOn, demo = !A, crew = !demo && typeof opnMates", "var A = W.ambOn, cine = !!T.cine, demo = !A && !cine, crew = !demo && !cine && typeof opnMates")
B = one(B, "var ko = demo || !!(A.fx && A.fx.ko),", "var ko = demo || cine || !!(A.fx && A.fx.ko),")
B = one(B, "var ofk = typeof ofEq === 'function' ? ofEq(who) : null, ME = ryo ? 'RYO' : 'AOI',", "var ofk = !nl && typeof ofEq === 'function' ? ofEq(who) : null, ME = nl ? 'NAILS' : ryo ? 'RYO' : 'AOI',")
B = one(B, "RS = Math.min(4, 2 * Math.max(1, W.S || 1));", "RS = cine ? 4 : Math.min(4, 2 * Math.max(1, W.S || 1));")
B = B.replace("{ vx: vxC, gy: gyC }", "SO") if B.count("{ vx: vxC, gy: gyC }") == 2 else sys.exit('SO anchor')
B = one(B, "var cv = document.createElement('canvas'); cv.className = 'td3';", "var SO = { vx: vxC, gy: gyC, ak: nl ? (r.k || 1) / (s.k || 1) * 1.076 : 1 }; /* 1.076: his sheet's figure fills 238 of 256 px (Ryo's 235/272 basis) */ /* @@NAILSDEMO: Nails is drawn at his own sprite scale */ var cv = document.createElement('canvas'); cv.className = 'td3';")
B = one(B, "var paint = ryo ? F.TD2.paint : F.TD2.paintAoi,", "var paint = nl ? F.TD2.paintNails : ryo ? F.TD2.paint : F.TD2.paintAoi,")
B = one(B, "    if (!demo) { try { ambStingZ1(s, r); } catch (eZ) {} } else",
           "    var zp0 = ACX.ZP, z10 = AMBS.alley.Z1; if (cine && T.zp) ACX.ZP = T.zp; /* @@NAILSDEMO: a scene can ask for a closer camera */\n    if (!demo) { if (cine && T.z1) AMBS.alley.Z1 = T.z1; try { ambStingZ1(s, r); } catch (eZ) {} AMBS.alley.Z1 = z10; } else")
B = one(B, "function restore() { try { if (AX) AX.unduck(0.4); } catch (eU) {}", "function restore() { try { if (AX) AX.unduck(0.4); } catch (eU) {} if (cine) ACX.ZP = zp0;")
B = one(B, "try { AU.play(ryo ? 'opn_punch' : 'opn_blunt', { gain: 0.9 }); }", "try { AU.play(P.hitSnd || (ryo ? 'opn_punch' : 'opn_blunt'), { gain: 0.9 }); }")
B = one(B, "if (!demo && D && D.dg && typeof lieEl === 'function') { var lk = lieEl(q.id, s.x, s.y, s.k, !mir, 0); if (lk) { layer.appendChild(lk); s.el.style.visibility = 'hidden'; lk.lieFr(1); setTimeout(",
           "if (!demo && (cine || (D && D.dg)) && typeof lieEl === 'function') { var lk = lieEl(q.id, s.x, s.y, s.k, !mir, 0); if (lk) { layer.appendChild(lk); s.el.style.visibility = 'hidden'; lk.lieFr(1); if (cine) { T.lie = lk; try { W.ints.push({ el: lk }); } catch (eI) {} } else setTimeout(")
# 5) where a takedown's creep starts (so a scene can walk the attacker's sprite there first: no pop)
B = one(B, "  root.FFF_TD3 = { play: play, vicOf: vicOf, rig: rig };",
           "  function startDX(who, q) { var F = rig(), nl = who === 'nails', P = F.TD2[nl ? 'NAILS' : who === 'aoi' ? 'AOI' : 'RYO'], s = q.s, K = SPH * (s.k || 1) * (235 / 272) / hOf(nl ? 'NAILS' : who === 'aoi' ? 'AOI' : 'RYO');\n"
           "    var S0 = P.state(START[who] || 0, vicOf(q.id), { vx: 210, gy: 186, ak: nl ? ((root.W && W.c2n && W.c2n.boss && W.c2n.boss.k) || 1.17) / (s.k || 1) * 1.076 : 1 }, K); return 210 - S0.list[0].o.cx; }\n"
           "  root.FFF_TD3 = { play: play, vicOf: vicOf, rig: rig, startDX: startDX };")
s = s[:i0] + B + s[i1:]
# ---- the scene (13u block): sabuScene() replaced; the turn-in / rescue clear the two men left lying
a = s.index('  function sabuScene() {'); b = s.index('  /* ---------------- 6) the apron: the exchange, then Alley Cat as they walk off it')
assert 0 < b - a < 20000, (a, b)
s = s[:a] + open(os.path.join(HERE, 'scene.js'), encoding='utf-8').read() + s[b:]
s = one(s, "      W.c2busy = 0; W.n13closing = 0;\n      dim(0); qClose(QT);",
           "      W.c2busy = 0; W.n13closing = 0;\n      try { ['_sabuLie', '_lookLie'].forEach(function (k) { if (AR[k]) { AR[k].remove(); AR[k] = null; } }); ['sabu', 'look'].forEach(function (k) { if (AR[k]) kill(AR[k]); }); } catch (eL) {} /* @@NAILSDEMO: the two men out cold are gone once the tin is in */\n      dim(0); qClose(QT);")
s = one(s, "    try { if (AR._sabuLie) { AR._sabuLie.remove(); AR._sabuLie = null; } if (AR.sabu) kill(AR.sabu); } catch (e2) {}",
           "    try { ['_sabuLie', '_lookLie'].forEach(function (k) { if (AR[k]) { AR[k].remove(); AR[k] = null; } }); ['sabu', 'look'].forEach(function (k) { if (AR[k]) kill(AR[k]); }); } catch (e2) {}")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
