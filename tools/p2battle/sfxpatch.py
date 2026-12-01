#!/usr/bin/env python3
"""v6.5.70 sound: the painted2 strikes play the card's own board-clip sound cues (grunts, fire, kicks, slashes; aligned so the
clip's impact lands on the strike's first contact) and the game's recorded combo flurry for 2/3-card combos, instead of the
generic hit; the transition whoosh stays. Run once on src/ (idempotent)."""
import os, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
HELP = r'''  var SFX = null; /* v6.5.70: set by the clash/combo wrappers just before perform() */
  function sfxFor(card) { try { var cl = CI.boardClip(card.clip); return cl && cl.cues && cl.cues.length ? { cues: cl.cues, imp: cl.impact || 0 } : null; } catch (e) { return null; } }
  function sfxCombo(si, n) { try { return { combo: comboKey(si, n), ryo: chOfSide(si) === 'ryo' }; } catch (e) { return null; } }
  function sfxPlan(sfx, at) { var L = []; if (!sfx) return L; if (sfx.cues) sfx.cues.forEach(function (q) { L.push({ t: Math.max(0, at + (q.t - sfx.imp) * 1000), f: function () { AU.play(q.snd, q); } }); });
    else if (sfx.combo) { var ck = sfx.combo; if (sfx.ryo) L.push({ t: at, f: function () { AU.play(ck, { gain: COMBO_GAIN_RYO, off: COMBO_HIT0[ck] || 0 }); } });
      else if (COMBO_GAIN_AOI[ck]) L.push({ t: Math.max(0, at - COMBO_LEAD_AOI * 1000), f: function () { AU.play(ck, { gain: COMBO_GAIN_AOI[ck] }); } }); else L.push({ t: at, f: function () { AU.play(ck, { gain: 0.9 }); } }); }
    return L; }
'''
for f, P in (('p2_engine.js', 'p2'), ('p2_aoi_engine.js', 'p2a')):
    p = os.path.join(D, f); s = open(p, encoding='utf-8').read()
    if 'function sfxPlan' in s: print(f, 'already'); continue
    a = "  var clash0 = clashAnim, combo0 = comboAnim, powTurn = -1;"; assert s.count(a) == 1
    s = s.replace(a, HELP + a)
    a = "var t0 = performance.now(), fired = {}"; assert s.count(a) == 1
    s = s.replace(a, "var sfx = SFX; SFX = null; var cueAt = (board || !s || !s.hits || !s.hits.length) ? impT[0] : CUT + s.hits[0].t, cq = sfxPlan(sfx, cueAt), mute = cq.length > 0; " + a)
    assert s.count("snd('hit', { gain: 0.9 })") == 2
    s = s.replace("snd('hit', { gain: 0.9 })", "(mute || snd('hit', { gain: 0.9 }))")
    a = "impT.forEach(function (ti, i) { if (t >= ti && !fired['i' + i])"; assert s.count(a) == 1
    s = s.replace(a, "cq.forEach(function (c, i) { if (t >= c.t && !fired['q' + i]) { fired['q' + i] = 1; try { c.f(); } catch (eQ) {} } }); " + a)
    a = "ev('%s:kind:' + kind + ':' + card.id);" % P; assert s.count(a) == 1
    s = s.replace(a, a + " SFX = sfxFor(card);")
    a = "ev('%s:kind:' + kind);" % P; assert s.count(a) == 1
    s = s.replace(a, a + " SFX = sfxCombo(si, n);")
    open(p, 'w', encoding='utf-8').write(s); print(f, 'patched')
