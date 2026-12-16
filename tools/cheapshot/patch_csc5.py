#!/usr/bin/env python3
"""patch_csc5.py: wires the Cheap Shot window's steady phaser (steady05 'Dark Twin Phasers') and the White Focus marker into the @@FFF_CSC block of index.html.
Sources: csc_warp.js (from /workspace/cheapshot-cue/warp_steady/dropin_steady.js, only steady05 kept) and csc_focus.js. Idempotent: the inserted block sits between
'/* @@CSCW_BEGIN */' and '/* @@CSCW_END */' and is replaced on every run; the hook edits are applied once."""
import re
from pathlib import Path
HERE = Path(__file__).resolve().parent; IDX = HERE.parent.parent / 'index.html'
t = IDX.read_text(encoding='utf-8')
blk = '/* @@CSCW_BEGIN */\n' + (HERE / 'csc_warp.js').read_text(encoding='utf-8').rstrip() + '\n' + (HERE / 'csc_focus.js').read_text(encoding='utf-8').rstrip() + '\n/* @@CSCW_END */\n'
if '/* @@CSCW_BEGIN */' in t:
    i = t.index('/* @@CSCW_BEGIN */'); j = t.index('/* @@CSCW_END */') + len('/* @@CSCW_END */\n'); t = t[:i] + blk + t[j:]
else:
    A = '  function ringPos(T) {'; assert t.count(A) == 1; i = t.index(A); t = t[:i] + blk + t[i:]
def rep(old, new, once=True):
    global t
    if new in t: return
    assert t.count(old) >= 1, ('anchor', old[:60]); k = t.index(old); t = t[:k] + new + t[k + len(old):]
rep("if (n) { CSC.arm = q; ev('world:csc:armed:' + q.id + ':' + n); } return n > 0;", "if (n) { CSC.arm = q; ev('world:csc:armed:' + q.id + ':' + n); if (CSC.FOCUS !== false) fwarm(); } return n > 0;")  # decode + halve the room picture ahead of the window
# css: hide the old foot ring + chevron under the focus marker (the TAP prompt stays), hide floor sprites that were redrawn blurred
rep("'#wv.cscslo{filter:saturate(.5) contrast(1.04) brightness(.92)}';", "'#wv.cscslo{filter:saturate(.5) contrast(1.04) brightness(.92)}' +\n      '#world.cscwf .cscring:not(.csctap){display:none}.cscbg{visibility:hidden!important}.cscgl{position:absolute;pointer-events:none}';")
# close(): the phaser stops with the window, the focus layers go
rep("function close(why, keepBusy) { var O = CSC.on; if (!O) return; CSC.on = null;", "function close(why, keepBusy) { var O = CSC.on; if (!O) return; CSC.on = null; try { CSC.warpStop(); } catch (eW) {} try { if (O.foc) O.foc.off(); } catch (eF) {}")
# slo(): the marker + the sound (the first whoosh/duck line after CSC.slo is the slo one)
s0 = t.index('CSC.slo = function (q1)'); s1 = t.index('CSC.open = function (q1)')
seg = t[s0:s1]
a = "if (wd) { O.fx = document.createElement('div'); O.fx.id = 'cscFx'; wd.appendChild(O.fx); if (!lo('cscblur')) { O.bl = document.createElement('div'); O.bl.id = 'cscBl'; wd.appendChild(O.bl); } } if (wv && !lo('cscgrade')) wv.classList.add('cscslo'); camFrame(O, L[0]);"
b = "if (wd && CSC.FOCUS !== false) { try { O.foc = foc(O, L); } catch (eF) { O.foc = null; ev('world:csc:foc:err:' + (eF && eF.message)); } } var old = !O.foc || CSC.GRADE; /* @@CSCF: the White Focus marker replaces the blue vignette / muted grade / edge blur (CSC.GRADE brings them back) */\n    if (wd && old) { O.fx = document.createElement('div'); O.fx.id = 'cscFx'; wd.appendChild(O.fx); if (!lo('cscblur') && !O.foc) { O.bl = document.createElement('div'); O.bl.id = 'cscBl'; wd.appendChild(O.bl); } } if (wv && old && !lo('cscgrade')) wv.classList.add('cscslo'); camFrame(O, L[0]);"
assert seg.count(a) == 1 or b in seg, 'slo grade line'
seg = seg.replace(a, b)
a = "try { AU.play('whoosh_b', { gain: 0.3, rate: 0.55 }); AU.duckK && AU.duckK(0.35, 0.1, 2600); } catch (e) {}"
b = "try { AU.play('whoosh_b', { gain: 0.3, rate: 0.55 }); AU.duckK && AU.duckK(0.35, 0.1, CSC.WIN + 700); } catch (e) {} try { CSC.warpStart('steady05'); } catch (e) {} /* @@CSCW: the 'Cheap Shot is available' phaser plays for the whole window (the music duck is held as long), stops at the tap / close; no pitch rise */"
assert seg.count(a) == 1 or b in seg, 'slo sound line'
seg = seg.replace(a, b)
a = "O.raf = root.requestAnimationFrame(loop); })();\n    var pickQ"
b = "if (O.foc) { try { O.foc.tick(); } catch (eF) {} } O.raf = root.requestAnimationFrame(loop); })();\n    var pickQ"
assert seg.count(a) == 1 or b in seg, 'slo loop'
seg = seg.replace(a, b)
t = t[:s0] + seg + t[s1:]

# ---- v6_multi (Ernest 4:50 PM): no TAP prompt, every eligible man in reach is marked (no cap of 3), the camera frames them all, a Cheap Shot battle opens with him down
import re as _re
t = _re.sub(r"      '#world \.cscring\.csctap\{[^\n]*\n", '', t)
t = t.replace("'#world.cscwf .cscring:not(.csctap){display:none}", "'#world.cscwf .cscring{display:none}")
s0 = t.index('CSC.slo = function (q1)'); s1 = t.index('CSC.open = function (q1)'); seg = t[s0:s1]
seg = seg.replace("var L = near(q1.s.x, q1.s.y, q1, CSC.R * 1.3).slice(0, 3);", "var L = near(q1.s.x, q1.s.y, q1, CSC.R * 1.3); /* @@CSC6: every eligible man in reach is marked (was the nearest 3) */")
seg = seg.replace("var e3 = null; if (i === 0) { e3 = document.createElement('i'); e3.className = 'cscring csctap'; e3.textContent = 'TAP'; (wd || layer).appendChild(e3); }", "var e3 = null; /* @@CSC6: no TAP prompt: the cue + the highlight are the signal */")
seg = seg.replace("camFrame(O, L[0]);", "camFrame(O, L[0], L);")
t = t[:s0] + seg + t[s1:]
t = t.replace("same grade / marker / lock, a TAP prompt;", "same grade / marker / lock (no prompt text);")
rep("function camFrame(O, q) {", "function camFrame(O, q, all) {")
rep("span = Math.abs(a[0] - b[0]) + 120;", "gx = [a[0], b[0]], gy = [a[1], b[1]], span = 0; (all || []).forEach(function (o) { try { var p = loc(o.s.el, wv, c.z); gx.push(p[0]); gy.push(p[1]); } catch (eG) {} }); span = Math.max.apply(null, gx) - Math.min.apply(null, gx) + 120; /* @@CSC6: the frame holds the hero + every marked man */")
rep("(a[0] + b[0]) / 2))", "(Math.max.apply(null, gx) + Math.min.apply(null, gx)) / 2))")
rep("(a[1] + b[1]) / 2));", "(Math.max.apply(null, gy) + Math.min.apply(null, gy)) / 2));")
# the battle a Cheap Shot starts opens with him DOWN (the Alley Cat's down opening: his own lying painting on his row, he gets up after the swirl, nothing flips)
rep("amb = { k: A.fx.k, side: A.side }, I = W.inside", "amb = { k: A.fx.k, side: A.side, cs: A.fx.cs ? 1 : 0 }, I = W.inside")
rep("  W.opnFighting = 1; return opnFight0.apply(this, arguments); };", "  if (ctx && ctx.amb && ctx.amb.cs && !boss && !(ctx.wave && ctx.wave.n !== 1) && !ctx.mini) { ctx.acDown = 1; ev('world:csc:down:open'); } /* @@CSC6 (Ernest 4:56 PM): a Cheap Shot that does not KO opens the battle with him in his down pose (acDownOpen) */\n  W.opnFighting = 1; return opnFight0.apply(this, arguments); };")
IDX.write_text(t, encoding='utf-8'); print('patched; block', len(blk), 'chars')
