#!/usr/bin/env python3
"""aoi-sfx v2 (Erik t1277u-t1279u): wire Erik's picks into <tree>/index.html. Run once (asserts on every anchor)."""
import sys, re, base64
T = sys.argv[1]; p = T + '/index.html'; s = open(p, encoding='utf-8').read()
b64 = lambda f: base64.b64encode(open('' + __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/' + f, 'rb').read()).decode()
# 1) combo2_aoi / combo3_aoi data URIs (ASSETS.snd JSON) -> set B 'Heavy Steel', cut onsets 0.01 / 0.27 / 0.56 s = the close-up cut frames
for k, f in (('combo2_aoi', 'combo2_aoi_B.mp3'), ('combo3_aoi', 'combo3_aoi_B.mp3')):
    rx = re.compile(r'"%s":"data:audio/mpeg;base64,[A-Za-z0-9+/=]+"' % k); assert len(rx.findall(s)) == 1, k
    s = rx.sub(lambda m: '"%s":"data:audio/mpeg;base64,%s"' % (k, b64(f)), s, count=1)
# 2) gains: the new files are levelled to the first strike at gain 1
a = "var COMBO_LEAD_AOI = 0.02, COMBO_GAIN_AOI = { combo2_aoi: 0.97, combo3_aoi: 1.13 }; // levelled to the old combo2 / combo3 (50 ms RMS); peaks -1.9 dBFS in the files"
assert s.count(a) == 1
s = s.replace(a, "var COMBO_LEAD_AOI = 0.02, COMBO_GAIN_AOI = { combo2_aoi: 1, combo3_aoi: 1 }; /* aoi-sfx v2 (Erik t1277u, set B 'Heavy Steel'): the files are levelled to her first strike at gain 1;\n * cut onsets 0.01 / 0.27 / 0.56 s = the double / triple close-up cut frames (shot hits 270 / 530 / 820 ms), so every slash lands on its cut */")
# 3) pow_aoi asset (power option E 'Shockwave'; impact 0.35 s into the file), next to katana_ring_aoi
a = "if (S.katana_ring_aoi == null) S.katana_ring_aoi = 'data:audio/mpeg;base64,"; assert s.count(a) == 1
i = s.index(a); j = s.index("})(typeof window !== 'undefined' ? window : this);", i) + len("})(typeof window !== 'undefined' ? window : this);")
s = s[:j] + " ;/* aoi-sfx v2: pow_aoi = Erik's pick 'Shockwave' (t1277u): reversed steel swell into a low slash + thump + low boom, airy tail; the slash lands 0.35 s in (2.2 s mono 96 kbps). Built from the game's own slash recordings + synthesized layers (no new outside samples). */ (function (root) { var A = root.ASSETS || (root.ASSETS = {}), S = A.snd || (A.snd = {}); if (S.pow_aoi == null) S.pow_aoi = 'data:audio/mpeg;base64," + b64('pow_aoi_E.mp3') + "'; })(typeof window !== 'undefined' ? window : this);" + s[j:]
# 4) sfxPow: the slash cue becomes pow_aoi, started 0.35 s early so its slash lands on the cut; card whoosh + grunt_f cues stay
a = "function sfxPow(sfx) { if (!sfx || !sfx.cues) return sfx; var cs = []; sfx.cues.forEach(function (q) { if (q.snd === 'slash') { cs.push(Object.assign({}, q, { rate: 0.95, _id: 1 })); cs.push({ t: q.t + 0.02, snd: 'katana_ring_aoi', gain: 0.7 }); } else cs.push(q); }); return { cues: cs, imp: sfx.imp }; }"
assert s.count(a) == 1
s = s.replace(a, "/* aoi-sfx v2 (Erik t1277u): the slash cue -> pow_aoi ('Shockwave'), 0.35 s early so its slash lands on the cut (one sound, no slash / ring under it); the card's whoosh + grunt_f cues stay.\n     Runs on the board power strike (a repeat strike in the round, or a mid-fight lethal) and on the fight-ending finisher (finA) with a non-light card. */\n  var POW_AT = 0.35; function sfxPow(sfx) { if (!sfx || !sfx.cues) return sfx; var cs = []; sfx.cues.forEach(function (q) { if (q.snd === 'slash') cs.push({ t: q.t - POW_AT, snd: 'pow_aoi', gain: 1, _id: 1 }); else cs.push(q); }); return { cues: cs, imp: sfx.imp }; }")
# 5) the slow-mo finisher (finA) with a power (non-light) card gets the power sound too
a = "ev('p2a:kind:' + kind + ':' + card.id); SFX = sfxFor(card); if (kind === 'power') SFX = sfxPow(SFX);"; assert s.count(a) == 1
s = s.replace(a, "ev('p2a:kind:' + kind + ':' + card.id); SFX = sfxFor(card); if (kind === 'power' || (kind === 'finA' && !isLight(card))) SFX = sfxPow(SFX);")
# 6) close-up cue anchor in REAL time: the finisher shot's slow-mo table put its cut 131 ms after the cue (shot ms != real ms)
a = "var cueAt = (board || !s || !s.hits || !s.hits.length) ? impT[0] : CUT + s.hits[0].t, cq = sfxPlan(sfx, cueAt)"
assert s.count(a) == 2  # Ryo's p2 engine + Aoi's p2a engine
k = s.index("/* --- p2battle/p2_aoi_engine.js --- */"); i = s.index(a, k); assert i - k < 200000
s = s[:i] + "var cueAt = (board || !s || !s.hits || !s.hits.length) ? impT[0] : CUT + unwarpA(s, s.hits[0].t), cq = sfxPlan(sfx, cueAt)" + s[i + len(a):]
a = "  function perform(kind, si, impact) { return new Promise(function (res) {"; i = s.index(a, k); assert i - k < 200000
s = s[:i] + "  /* aoi-sfx v2 (Erik t1279u): shot ms -> real ms (inverse of P2A.warp), so the sound cues land on the close-up's cut frame through a slow-mo table */\n  function unwarpA(s, v) { var T = s && s.slow; if (!T) return v; for (var i = 1; i < T.length; i++) if (v <= T[i][1]) { var a = T[i - 1], b = T[i]; return a[0] + (b[0] - a[0]) * (v - a[1]) / Math.max(1, b[1] - a[1]); } return T[T.length - 1][0]; }\n" + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('wired', len(s))
