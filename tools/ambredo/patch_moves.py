#!/usr/bin/env python3
"""patch_moves.py: the ambush / Alley Cat redo keyframes (Ernest t4404u, Dec 15 2026: "same move, the enemy reacting more in his body, flowing with it,
and Ryo / Aoi completing the moves better"). Beat frames (hit cues, ko, snap, slo, N, fEnd, nFight), rates and every Alley Cat parameter are unchanged;
only pose keys change. Run after patch_infra.py. Idempotent per block (a block already carrying @@AMBREDO is skipped)."""
import pathlib, re
IDX = pathlib.Path(__file__).resolve().parents[2] / 'index.html'
t = IDX.read_text(encoding='utf-8')
def block(a, b, new, tag, keep_b=True):
    global t
    i = t.find(a); assert i >= 0 and t.count(a) == 1, (tag, 'start', t.count(a)); j = t.find(b, i); assert j > i, (tag, 'end')
    if '@@AMBREDO ' + tag in t[i:j]: print('skip', tag); return
    t = t[:i] + new + (t[j:] if keep_b else t[j + len(b):]); print('ok', tag)
def rep(old, new, tag):
    global t
    if new in t: print('skip', tag); return
    assert t.count(old) == 1, (tag, t.count(old)); t = t.replace(old, new); print('ok', tag)
I = "mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02%s })"
def P(lL, lR, aL=None, aR=None, **kw):
    s = "mk({ leg: { L: { %s }, R: { %s } }" % (lL, lR)
    if aL: s += ", arm: { L: { %s }, R: { %s } }" % (aL, aR)
    for k, v in kw.items(): s += ", %s: %s" % (k, ("'%s'" % v) if isinstance(v, str) else v)
    return s + " })"
# ---------------- RYO BACK (double axe handle) ----------------
RYOB = """  var LK = [ /* @@AMBREDO RYOB hero: the same double axe handle; now the swing carries THROUGH him (weight onto the front foot, knees absorb), a beat low over him, then he exhales and settles back into his stance */
    [0, mk({ leg: { L: { t: 0.5, k: 0.25, s: 0.1 }, R: { t: -0.5, k: 0.35, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.5 }, R: { a: -0.2, b: 1.4 } }, lean: 0.2, nodN: -0.1, mouth: 'grit' })],
    [3, mk({ leg: { L: { t: 0.28, k: 0.28, s: 0.1 }, R: { t: -0.3, k: 0.22, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.5 }, R: { a: 0.3, b: 1.4 } }, lean: 0.06, nodN: -0.05, mouth: 'grit' })],
    [5.5, mk({ leg: { L: { t: 0.27, k: 0.2, s: 0.1 }, R: { t: -0.29, k: 0.17, s: 0.1 } }, arm: { L: { a: 3.0, b: 0.12, s: -0.47, sy: 14 }, R: { a: 3.0, b: 0.12, s: -0.47, sy: 14 } }, lean: -0.1, nodN: 0.1, mouth: 'grit' })],
    [6.5, mk({ leg: { L: { t: 0.26, k: 0.24, s: 0.1 }, R: { t: -0.28, k: 0.2, s: 0.1 } }, arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.17, nodN: 0.1, mouth: 'grit' })],
    [9.2, mk({ leg: { L: { t: 0.29, k: 0.3, s: 0.1 }, R: { t: -0.3, k: 0.24, s: 0.1 } }, arm: { L: { a: 2.72, b: -0.05, s: -0.47, sy: 40 }, R: { a: 2.72, b: -0.05, s: -0.47, sy: 40 } }, lean: -0.22, nodN: 0.12, mouth: 'shout' })], /* loaded: knees soften under the raised hands */
    [11, mk({ leg: { L: { t: 0.5, k: 0.5, s: 0.1 }, R: { t: -0.34, k: 0.3, s: 0.1 } }, lean: 0.3, nodN: -0.2, mouth: 'shout' }), 'o'],
    [12.6, mk({ leg: { L: { t: 0.58, k: 0.74, s: 0.1 }, R: { t: -0.36, k: 0.44, s: 0.1 } }, lean: 0.5, nodN: -0.3, mouth: 'grit' })], /* follow-through: the swing carries his weight down onto the front foot */
    [15, mk({ leg: { L: { t: 0.52, k: 0.64, s: 0.1 }, R: { t: -0.34, k: 0.38, s: 0.1 } }, lean: 0.42, nodN: -0.22, mouth: 'grit' })], /* a beat low over him */
    [17.5, mk({ leg: { L: { t: 0.44, k: 0.48, s: 0.12 }, R: { t: -0.38, k: 0.3, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.3, s: 0.3 }, R: { a: 0.45, b: 1.3, s: 0.3 } }, lean: 0.22, nodN: -0.05 })], /* rises, hands come back */
    [20, mk({ leg: { L: { t: 0.3, k: 0.27, s: 0.12 }, R: { t: -0.36, k: 0.22, s: 0.12 } }, arm: { L: { a: 0.5, b: 1.5, s: 0.32 }, R: { a: 0.36, b: 1.45, s: 0.3 } }, lean: 0.06, nodN: 0.08 })], /* exhale */
    [23, mk({ leg: { L: { t: 0.32, k: 0.3, s: 0.12 }, R: { t: -0.34, k: 0.22, s: 0.12 } }, arm: { L: { a: 0.35, b: 1.3, s: 0.35 }, R: { a: 0.3, b: 1.2, s: 0.3 } }, lean: -0.04, nodN: 0.14, tilt: 0.1 })] /* settled, eyes on him */
  ];
"""
ryob_v = """  var LVK = [ /* @@AMBREDO RYOB enemy: he is part of the blow. Senses it (straightens, half-turns), the hands land on the back of his neck: head driven down, shoulders hunch, knees give; he drops onto his knees, tips forward off them, hands out, lands face-down, his head and heels bounce, then he goes still (his own frame cut onto the skeleton, bending at the waist / knees / neck) */
    [0, %(I0)s],
    [5.5, %(I0)s],
    [6.6, %(It)s], /* a small head-turn: he senses something */
    [9.3, %(Iu)s], /* straightens, half-turning as the hands come down */
    [11, %(It2)s],
    [11.7, %(c1)s, 'o'] /* CONTACT: head driven down, shoulders hunch, knees give */
  ];
  var LVKO = LVK.concat([
    [12.8, %(c2)s], /* knees buckle */
    [14.2, %(c3)s, 'o'], /* drops onto his knees */
    [15.6, %(c4)s], /* tips forward off the knees, hands out */
    [17.2, %(c5)s],
    [18.5, %(c6)s, 'o'], /* face-down, flat */
    [19.6, %(c7)s], /* head and heels bounce */
    [21, %(c8)s],
    [23, %(c9)s]
  ]);
""" % dict(I0=I % '', It=I % ', tilt: 0.14', Iu=I % ', tilt: 0.2, nodN: -0.05', It2=I % ', tilt: 0.14',
    c1=P("t: 0.12, k: 0.32", "t: 0.02, k: 0.36", "a: 0.5, b: 0.6, s: 0.3", "a: 0.45, b: 0.65, s: 0.3", lean=0.5, nodN=0.72, mouth='pain', rx=3),
    c2=P("t: 0.3, k: 0.95", "t: 0.18, k: 1.0", "a: 0.7, b: 0.5, s: 0.3", "a: 0.65, b: 0.55, s: 0.3", lean=0.68, nodN=0.5, mouth='pain', rx=5),
    c3=P("t: 0.05, k: 1.55", "t: -0.05, k: 1.6", "a: 0.9, b: 0.5, s: 0.35", "a: 0.85, b: 0.55, s: 0.35", lean=0.5, nodN=0.42, mouth='pain', rx=7),
    c4=P("t: -0.45, k: 1.1", "t: -0.55, k: 1.0", "a: 1.3, b: 0.45, s: 0.4", "a: 1.25, b: 0.5, s: 0.4", lean=1.05, nodN=0.3, mouth='pain', rx=12),
    c5=P("t: -1.05, k: 0.45", "t: -1.1, k: 0.4", "a: 1.8, b: 0.4, s: 0.4", "a: 1.85, b: 0.45, s: 0.4", lean=1.42, nodN=0.2, air=3, mouth='pain', rx=19),
    c6=P("t: -1.5, k: 0.06", "t: -1.48, k: 0.1", "a: 2.0, b: 0.3, s: 0.4", "a: 2.15, b: 0.35, s: 0.4", lean=1.57, nodN=0.3, tilt=0.2, mouth='pain', rx=25),
    c7=P("t: -1.42, k: 0.3", "t: -1.38, k: 0.34", "a: 2.0, b: 0.35, s: 0.4", "a: 2.1, b: 0.4, s: 0.4", lean=1.52, nodN=0.05, tilt=0.22, air=2, mouth='pain', rx=26.5),
    c8=P("t: -1.5, k: 0.05", "t: -1.5, k: 0.08", "a: 2.0, b: 0.3, s: 0.4", "a: 2.15, b: 0.35, s: 0.4", lean=1.57, nodN=0.2, tilt=0.25, rx=27.5),
    c9=P("t: -1.5, k: 0.05", "t: -1.5, k: 0.08", "a: 2.0, b: 0.3, s: 0.4", "a: 2.15, b: 0.35, s: 0.4", lean=1.57, nodN=0.2, tilt=0.25, rx=28))
block("  var LK = [\n", "  var LLAND = 62, LXS = null;", RYOB, 'RYOB')
block("  var LVK = [\n", "  var LVFT = LVK.concat([", ryob_v, 'RYOBV')
# ---------------- AOI BACK (hilt + push-kick) ----------------
aoib_h = """  var BK = [ /* @@AMBREDO AOIB hero: the hilt drives THROUGH his back (she leans into it), the push-kick extends all the way through him, the foot plants forward, then her weight settles back, composed */
    [0, mk({ leg: { L: { t: 0.12, k: 0.16 }, R: { t: -0.12, k: 0.14 } }, arm: { L: { a: 0.25, b: 0.7 }, R: { a: 0.1, b: 0.5 } }, lean: 0.1, nodN: -0.05 })],
    [3, mk({ leg: { L: { t: 0.55, k: 0.25 }, R: { t: -0.45, k: 0.4 } }, arm: { L: { a: 0.5, b: 1.0 }, R: { a: -0.4, b: 0.9 } }, lean: 0.3, nodN: -0.25, pony: 0.3 })],
    [6, mk({ leg: { L: { t: 0.35, k: 0.5, s: 0.12 }, R: { t: -0.4, k: 0.45, s: 0.12 } }, arm: { L: { a: 0.6, b: 1.2, s: 0.25 }, R: { a: -0.6, b: 1.7, s: 0.25 } }, lean: 0.28, nodN: -0.25, pony: 0.25 })], /* coiled */
    [9, mk({ leg: { L: { t: 0.5, k: 0.55, s: 0.12 }, R: { t: -0.5, k: 0.2, s: 0.12 } }, lean: 0.36, nodN: -0.3, pony: 0.4 }), 'o'], /* HILT into his back */
    [10.6, mk({ leg: { L: { t: 0.56, k: 0.6, s: 0.12 }, R: { t: -0.55, k: 0.18, s: 0.12 } }, lean: 0.42, nodN: -0.32, pony: 0.3 })], /* drives through */
    [14, mk({ leg: { L: { t: 0.48, k: 0.52, s: 0.12 }, R: { t: -0.5, k: 0.22, s: 0.12 } }, lean: 0.32, nodN: -0.28, pony: 0.15 })], /* holds while he locks up */
    [17, mk({ leg: { L: { t: 1.3, k: 1.5, s: 0.1 }, R: { t: -0.1, k: 0.22, s: 0.1 } }, arm: { L: { a: 0.7, b: 1.1, s: 0.3 }, R: { a: -0.5, b: 1.5, s: 0.3 } }, lean: -0.1, nodN: -0.15, pony: 0.2 })], /* front foot lifts, knee high */
    [19, mk({ leg: { L: { t: 1.55, k: 0.15, s: 0.1 }, R: { t: -0.14, k: 0.17, s: 0.1 } }, arm: { L: { a: 0.5, b: 0.8, s: 0.45 }, R: { a: -0.8, b: 1.0, s: 0.4 } }, lean: -0.35, nodN: -0.1, pony: 0.45 }), 'o'], /* PUSH-KICK, straight into his lower back */
    [20.8, mk({ leg: { L: { t: 1.5, k: 0.04, s: 0.1 }, R: { t: -0.18, k: 0.2, s: 0.1 } }, arm: { L: { a: 0.45, b: 0.8, s: 0.45 }, R: { a: -0.75, b: 1.0, s: 0.4 } }, lean: -0.28, nodN: -0.08, pony: 0.5 })], /* the leg extends all the way through him */
    [23.5, mk({ leg: { L: { t: 0.62, k: 0.58, s: 0.1 }, R: { t: -0.25, k: 0.32, s: 0.1 } }, arm: { L: { a: 0.45, b: 0.9, s: 0.3 }, R: { a: -0.3, b: 1.0, s: 0.3 } }, lean: 0.06, nodN: -0.12, pony: 0.15 })], /* the foot plants forward */
    [26.5, mk({ leg: { L: { t: 0.5, k: 0.7, s: 0.11 }, R: { t: -0.45, k: 0.55, s: 0.12 } }, arm: { L: { a: 0.42, b: 0.9, s: 0.25 }, R: { a: -0.25, b: 0.95, s: 0.22 } }, lean: -0.06, nodN: -0.1, pony: 0.02 })], /* weight settles back */
    [29, mk({ leg: { L: { t: 0.55, k: 0.75, s: 0.11 }, R: { t: -0.5, k: 0.6, s: 0.12 } }, arm: { L: { a: 0.4, b: 0.9, s: 0.22 }, R: { a: -0.2, b: 0.9, s: 0.2 } }, lean: -0.14, nodN: -0.08, pony: -0.05 })], /* low, composed, weight back */
    [36, mk({ leg: { L: { t: 0.55, k: 0.75, s: 0.11 }, R: { t: -0.5, k: 0.6, s: 0.12 } }, arm: { L: { a: 0.4, b: 0.9, s: 0.22 }, R: { a: -0.2, b: 0.9, s: 0.2 } }, lean: -0.14, nodN: -0.08, pony: 0 })]
  ];
"""
aoib_v = """  /* @@AMBREDO AOIB enemy: he hears her, the hilt hits his back: chest thrown forward, head snaps back, arms fly back; he shudders and sags; the kick shoves his hips forward so his upper body whips back, then pitches him over: two stumbling steps, knees going, hands out, face-down, a bounce, still */
  var BVK = [
    [0, %(I0)s],
    [7.4, %(I0)s],
    [8.5, %(Ih)s], /* hears her */
    [9, %(Ih)s],
    [9.8, %(b1)s, 'o'], /* the hilt: chest thrown forward, head snaps back, arms fly back */
    [12, %(b2)s], /* shudders */
    [15.5, %(b3)s],
    [18.4, %(b4)s] /* sags just before the kick */
  ];
  var BVKO = BVK.concat([
    [20, %(k1)s, 'o'], /* the kick shoves his hips forward, the upper body whips back */
    [22, %(k2)s], /* pitched over, first stumbling step */
    [24.5, %(k3)s], /* second step */
    [27, %(k4)s], /* knees going, hands out */
    [29, %(k5)s],
    [30, %(k6)s, 'o'], /* face-down flat */
    [31.2, %(k7)s], /* bounce */
    [33, %(k8)s],
    [36, %(k8)s]
  ]);
  var BVFT = BVK.concat([ /* fight (fightFall: the game plays the KO fall up to the floor, then the battle) */
    [20, %(k1)s, 'o'],
    [22, %(k2)s],
    [25, %(f3)s],
    [28.5, %(f4)s],
    [32, %(I58)s]
  ]);
""" % dict(I0=I % '', Ih=I % ', tilt: 0.12', I58=I % ', rx: 58',
    b1=P("t: 0.12, k: 0.12", "t: -0.14, k: 0.14", "a: -0.55, b: 0.2, s: 0.6", "a: -0.5, b: 0.22, s: 0.55", lean=-0.4, nodN=-0.5, air=1.5, mouth='pain', rx=5),
    b2=P("t: 0.06, k: 0.25", "t: -0.12, k: 0.28", "a: -0.42, b: 0.3, s: 0.55", "a: -0.38, b: 0.32, s: 0.5", lean=-0.3, nodN=-0.28, mouth='pain', rx=6),
    b3=P("t: 0.08, k: 0.36", "t: -0.1, k: 0.4", "a: -0.3, b: 0.4, s: 0.5", "a: -0.28, b: 0.4, s: 0.5", lean=-0.22, nodN=-0.15, mouth='pain', rx=6),
    b4=P("t: 0.12, k: 0.5", "t: 0.0, k: 0.55", "a: 0.2, b: 0.5, s: 0.35", "a: 0.15, b: 0.5, s: 0.35", lean=-0.05, nodN=0.22, mouth='pain', rx=6),
    k1=P("t: -0.32, k: 0.2", "t: -0.15, k: 0.25", "a: -0.3, b: 0.3, s: 0.5", "a: -0.25, b: 0.35, s: 0.5", lean=-0.32, nodN=-0.42, air=4, mouth='pain', rx=15),
    k2=P("t: -0.1, k: 0.3", "t: 0.4, k: 0.5", "a: 1.1, b: 0.4, s: 0.4", "a: 1.0, b: 0.5, s: 0.4", lean=0.5, nodN=0.3, air=5, mouth='pain', rx=30),
    k3=P("t: 0.45, k: 0.6", "t: -0.42, k: 0.3", "a: 1.5, b: 0.45, s: 0.4", "a: 1.4, b: 0.5, s: 0.4", lean=0.92, nodN=0.2, air=4, mouth='pain', rx=46),
    k4=P("t: -0.62, k: 0.7", "t: -0.92, k: 0.3", "a: 2.0, b: 0.4, s: 0.4", "a: 1.95, b: 0.5, s: 0.4", lean=1.3, nodN=0.15, air=6, mouth='pain', rx=63),
    k5=P("t: -1.3, k: 0.3", "t: -1.2, k: 0.4", "a: 2.15, b: 0.4, s: 0.4", "a: 2.05, b: 0.5, s: 0.4", lean=1.5, nodN=0.1, air=3, mouth='pain', rx=74),
    k6=P("t: -1.45, k: 0.08", "t: -1.4, k: 0.14", "a: 2.2, b: 0.4, s: 0.4", "a: 2.1, b: 0.5, s: 0.35", lean=1.57, nodN=0.28, mouth='pain', rx=80),
    k7=P("t: -1.38, k: 0.34", "t: -1.34, k: 0.4", "a: 2.1, b: 0.5, s: 0.4", "a: 2.0, b: 0.6, s: 0.35", lean=1.5, nodN=0.02, air=2.5, mouth='pain', rx=81),
    k8=P("t: -1.5, k: 0.06", "t: -1.44, k: 0.12", "a: 2.15, b: 0.3, s: 0.45", "a: 2.15, b: 0.35, s: 0.4", lean=1.56, nodN=0.2, tilt=0.3, rx=81),
    f3=P("t: 0.5, k: 0.62", "t: -0.45, k: 0.36", "a: 0.9, b: 1.1, s: 0.3", "a: 0.8, b: 1.2, s: 0.3", lean=0.5, nodN=0.2, mouth='pain', rx=48),
    f4=P("t: 0.45, k: 0.5", "t: -0.42, k: 0.3", "a: 0.7, b: 1.25, s: 0.3", "a: 0.6, b: 1.3, s: 0.3", lean=0.3, nodN=0.1, mouth='pain', rx=55))
block("  var BK = [\n", "  var BSW = [", aoib_h, 'AOIB')
block("  /* the enemy in ONE piece: arch + lock (f9-17)", "  var BLAND = 54, BXS = null;", aoib_v, 'AOIBV')
# ---------------- AOI FRONT (spinning counter, two hilt thrusts) ----------------
rep("    [26, mk({ leg: { L: { t: 1.04, k: 0.88, s: 0.12 }, R: { t: -0.82, k: 0.03, s: 0.1 } }, lean: 0.32, nodN: -0.34, pony: 0.35 }), 'o'], /* HILT THRUST 2 (chest) */\n    [32, mk({ leg: { L: { t: 1.02, k: 0.88, s: 0.12 }, R: { t: -0.8, k: 0.05, s: 0.1 } }, lean: 0.3, nodN: -0.3, pony: 0.1 })],\n",
    "    [26, mk({ leg: { L: { t: 1.04, k: 0.88, s: 0.12 }, R: { t: -0.82, k: 0.03, s: 0.1 } }, lean: 0.32, nodN: -0.34, pony: 0.35 }), 'o'], /* HILT THRUST 2 (chest) */\n    [27.6, mk({ leg: { L: { t: 1.1, k: 0.92, s: 0.12 }, R: { t: -0.88, k: 0.02, s: 0.1 } }, lean: 0.4, nodN: -0.38, pony: 0.4 })], /* @@AMBREDO AOIF: she drives the hilt through him */\n    [32, mk({ leg: { L: { t: 1.02, k: 0.88, s: 0.12 }, R: { t: -0.8, k: 0.05, s: 0.1 } }, lean: 0.3, nodN: -0.3, pony: 0.1 })],\n    [36, mk({ leg: { L: { t: 0.7, k: 0.6, s: 0.1 }, R: { t: -0.55, k: 0.15, s: 0.1 } }, arm: { L: { a: 0.3, b: 0.9, s: 0.2 }, R: { a: 0.2, b: 0.6, s: 0.2 } }, lean: 0.22, nodN: -0.2, pony: 0.05 })], /* recoil step back out of it */\n", 'AOIFh')
aoif_v = """  var VK = [ /* @@AMBREDO AOIFV enemy: he lunges and swings through empty air, turns toward her as she comes inside; the first hilt folds him at the waist (knees sag, doubled), he starts to straighten and the second hilt snaps his head back: he reels, knees buckling, arms flung, falls on his back, head and knees bounce, still */
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -24 })],
    [3, mk({ leg: { L: { t: -0.1, k: 0.2 }, R: { t: -0.32, k: 0.3 } }, arm: { L: { a: 0.5, b: 1.2, s: 0.2 }, R: { a: -0.95, b: 1.6, s: 0.2 } }, lean: -0.24, nodN: -0.1, mouth: 'shout', rx: -28 })], /* winds up: weight back, swing arm cocked */
    [6, mk({ leg: { L: { t: 0.7, k: 0.5 }, R: { t: -0.45, k: 0.3 } }, arm: { L: { a: -0.3, b: 0.6, s: 0.25 }, R: { a: 0.8, b: 1.0, s: 0.15 } }, lean: 0.4, nodN: -0.05, mouth: 'shout', rx: -4 }), 'o'], /* lunges */
    [9, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: -0.5, b: 0.4, s: 0.3 }, R: { a: 1.5, b: 0.05, s: 0.05 } }, lean: 0.58, nodN: -0.1, mouth: 'shout', rx: 24 }), 'o'], /* foot stomps, swing fully out */
    [18, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: -0.5, b: 0.4, s: 0.3 }, R: { a: 1.5, b: 0.05, s: 0.05 } }, lean: 0.52, nodN: -0.1, mouth: 'shout', rx: 25, turn: -0.25 })], /* overextended, she is behind it */
    [20.2, mk({ leg: { L: { t: 0.85, k: 0.85 }, R: { t: -0.62, k: 0.2 } }, arm: { L: { a: 1.0, b: 0.5, s: 0.2 }, R: { a: 1.35, b: 0.3, s: 0.1 } }, lean: 0.5, nodN: -0.05, mouth: 'shout', rx: 23, turn: -0.2 })], /* turns toward her */
    [21, mk({ leg: { L: { t: 0.8, k: 0.85 }, R: { t: -0.55, k: 0.25 } }, arm: { L: { a: 1.1, b: 0.5, s: 0.2 }, R: { a: 1.2, b: 0.4, s: 0.1 } }, lean: 0.5, nodN: 0.0, mouth: 'shout', rx: 21, turn: -0.15 })], /* HIT 1 lands */
    [21.8, mk({ leg: { L: { t: 0.55, k: 0.75 }, R: { t: 0.35, k: 0.65 } }, arm: { L: { a: 0.8, b: 1.5, s: 0.1 }, R: { a: 0.75, b: 1.55, s: 0.1 } }, lean: 0.66, nodN: 0.5, mouth: 'pain', rx: 12 }), 'o'], /* folds on the hilt */
    [23.5, mk({ leg: { L: { t: 0.5, k: 0.9 }, R: { t: 0.4, k: 0.8 } }, arm: { L: { a: 0.78, b: 1.6, s: 0.1 }, R: { a: 0.72, b: 1.62, s: 0.1 } }, lean: 0.72, nodN: 0.55, mouth: 'pain', rx: 7 })], /* doubled, knees sag */
    [25.4, mk({ leg: { L: { t: 0.45, k: 0.85 }, R: { t: 0.35, k: 0.75 } }, arm: { L: { a: 0.8, b: 1.5, s: 0.1 }, R: { a: 0.74, b: 1.55, s: 0.1 } }, lean: 0.58, nodN: 0.38, mouth: 'pain', rx: 5 })], /* starts to straighten into the second one */
    [26.8, mk({ leg: { L: { t: -0.25, k: 0.3 }, R: { t: 0.15, k: 0.25 } }, arm: { L: { a: 2.4, b: 0.35, s: 0.75 }, R: { a: 2.05, b: 0.45, s: 0.65 } }, lean: -0.58, nodN: -0.62, mouth: 'pain', air: 4, rx: -16 }), 'o'], /* HIT 2: head snaps back, arms fly */
    [29, mk({ leg: { L: { t: -0.2, k: 0.55 }, R: { t: 0.25, k: 0.6 } }, arm: { L: { a: 2.5, b: 0.3, s: 0.8 }, R: { a: 2.15, b: 0.4, s: 0.7 } }, lean: -0.72, nodN: -0.45, mouth: 'pain', air: 2, rx: -24 })], /* reels, knees buckling */
    [32, mk({ leg: { L: { t: -0.05, k: 0.65 }, R: { t: 0.35, k: 0.5 } }, arm: { L: { a: 2.6, b: 0.3, s: 0.8 }, R: { a: 2.2, b: 0.4, s: 0.7 } }, lean: -0.86, nodN: -0.4, mouth: 'pain', air: 1, rx: -28 })]
  ];
  var VKO = VK.concat([
    [34.5, mk({ leg: { L: { t: 0.35, k: 0.7 }, R: { t: 0.55, k: 0.5 } }, arm: { L: { a: 2.5, b: 0.35, s: 0.7 }, R: { a: 1.9, b: 0.45, s: 0.6 } }, lean: -1.0, nodN: -0.35, mouth: 'pain', air: 4, rx: -36 })],
    [37, mk({ leg: { L: { t: 0.7, k: 0.3 }, R: { t: 0.55, k: 0.45 } }, arm: { L: { a: 2.3, b: 0.4, s: 0.6 }, R: { a: 1.6, b: 0.5, s: 0.5 } }, lean: -1.15, nodN: -0.3, mouth: 'pain', air: 8, rx: -40 })],
    [39.5, mk({ leg: { L: { t: 1.2, k: 0.22 }, R: { t: 1.05, k: 0.4 } }, arm: { L: { a: 2.0, b: 0.4, s: 0.6 }, R: { a: 1.2, b: 0.5, s: 0.5 } }, lean: -1.42, nodN: -0.2, mouth: 'pain', air: 3, rx: -48 })],
    [41, mk({ leg: { L: { t: 1.48, k: 0.12, s: 0.12 }, R: { t: 1.38, k: 0.35, s: 0.16 } }, arm: { L: { a: -1.3, b: 0.3, s: 0.5 }, R: { a: -1.0, b: 0.5, s: 0.35 } }, lean: -1.52, nodN: -0.05, tilt: -0.2, mouth: 'pain', rx: -52 }), 'o'], /* flat on his back */
    [42.5, mk({ leg: { L: { t: 1.38, k: 0.35, s: 0.12 }, R: { t: 1.28, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.15, b: 0.45, s: 0.5 }, R: { a: -0.85, b: 0.6, s: 0.35 } }, lean: -1.44, nodN: 0.18, tilt: -0.2, air: 2.5, mouth: 'pain', rx: -52 })], /* head and knees bounce */
    [44, mk({ leg: { L: { t: 1.48, k: 0.14, s: 0.12 }, R: { t: 1.34, k: 0.32, s: 0.16 } }, arm: { L: { a: -1.35, b: 0.25, s: 0.5 }, R: { a: -1.05, b: 0.35, s: 0.4 } }, lean: -1.53, nodN: -0.05, tilt: -0.35, rx: -52 })],
    [46, mk({ leg: { L: { t: 1.5, k: 0.1, s: 0.12 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.42, rx: -52 })]
  ]);
  var VFT = VK.concat([ /* fight: reels back, catches himself on a wide step, then straightens into a guard that matches his standing sprite (no pop at the handover) */
    [34.5, mk({ leg: { L: { t: 0.35, k: 0.6 }, R: { t: -0.4, k: 0.4 } }, arm: { L: { a: 1.3, b: 1.0, s: 0.3 }, R: { a: 1.1, b: 1.1, s: 0.3 } }, lean: -0.25, nodN: -0.1, mouth: 'pain', rx: -32 })],
    [37, mk({ leg: { L: { t: 0.3, k: 0.5 }, R: { t: -0.35, k: 0.3 } }, arm: { L: { a: 0.9, b: 1.5, s: 0.2 }, R: { a: 0.8, b: 1.6, s: 0.2 } }, lean: 0.12, nodN: 0.1, mouth: 'pain', rx: -30 })],
    [40, mk({ leg: { L: { t: 0.1, k: 0.2 }, R: { t: -0.1, k: 0.2 } }, arm: { L: { a: 0.3, b: 1.2, s: 0.2 }, R: { a: 0.25, b: 1.15, s: 0.2 } }, lean: 0.03, nodN: 0.02, rx: -30 })],
    [43, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -30 })]
  ]);
"""
block("  var VK = [\n    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.05, k: 0.08 } }, arm: { L: { a: 0.08, b: 0.5 }, R: { a: 0.06, b: 0.55 } }, lean: 0.02, rx: -24 })],", "  var AXS = null;", aoif_v, 'AOIFV')
# ---------------- RYO FRONT (CQC chain): extra reaction beats between the existing ones ----------------
rep("    [24.3, mk({ leg: { L: { t: 0.1, k: 0.2 }, R: { t: -0.1, k: 0.2 } }, arm: { L: { a: 0.0, b: 0.4, s: 0.4 }, R: { a: -0.05, b: 0.4, s: 0.4 } }, lean: 0.02, nodN: -0.15, mouth: 'pain' })],\n",
    "    [22.4, mk({ leg: { L: { t: -0.1, k: 0.3 }, R: { t: 0.15, k: 0.35 } }, arm: { L: { a: -0.05, b: 0.5, s: 0.45 }, R: { a: -0.12, b: 0.5, s: 0.45 } }, lean: -0.08, nodN: 0.15, mouth: 'pain' })], /* @@AMBREDO RYOF: the head rebounds forward after the jab, half a step back */\n    [24.3, mk({ leg: { L: { t: 0.1, k: 0.2 }, R: { t: -0.1, k: 0.2 } }, arm: { L: { a: 0.0, b: 0.4, s: 0.4 }, R: { a: -0.05, b: 0.4, s: 0.4 } }, lean: 0.02, nodN: -0.15, mouth: 'pain' })],\n", 'RYOF1')
rep("    [30, mk({ leg: { L: { t: 0.15, k: 0.35 }, R: { t: -0.1, k: 0.3 } }, arm: { L: { a: -0.05, b: 0.6, s: 0.3 }, R: { a: -0.15, b: 0.5, s: 0.35 } }, lean: 0.12, nodN: 0.25, mouth: 'pain' })], /* folds round the gut, chin forward */\n",
    "    [27.6, mk({ leg: { L: { t: 0.1, k: 0.5 }, R: { t: -0.05, k: 0.45 } }, arm: { L: { a: -0.05, b: 0.6, s: 0.35 }, R: { a: -0.15, b: 0.5, s: 0.35 } }, lean: 0.32, nodN: 0.45, mouth: 'pain' })], /* @@AMBREDO RYOF: the chest shot folds him over */\n    [30, mk({ leg: { L: { t: 0.15, k: 0.35 }, R: { t: -0.1, k: 0.3 } }, arm: { L: { a: -0.05, b: 0.6, s: 0.3 }, R: { a: -0.15, b: 0.5, s: 0.35 } }, lean: 0.12, nodN: 0.25, mouth: 'pain' })], /* folds round the gut, chin forward */\n", 'RYOF2')
rep("    [38, mk({ leg: { L: { t: -0.2, k: 0.25, f: 0.6 }, R: { t: 0.1, k: 0.4 } }, arm: { L: { a: 0.8, b: 0.7, s: 0.6 }, R: { a: 0.6, b: 0.8, s: 0.5 } }, lean: -0.3, nodN: -0.45, mouth: 'pain', air: 3 })],\n",
    "    [36, mk({ leg: { L: { t: -0.1, k: 0.2, f: 0.9 }, R: { t: -0.05, k: 0.35 } }, arm: { L: { a: 1.05, b: 0.75, s: 0.7 }, R: { a: 0.8, b: 0.85, s: 0.6 } }, lean: -0.45, nodN: -0.7, mouth: 'pain', air: 7 })], /* @@AMBREDO RYOF: still rising off the hook, head thrown back */\n    [38, mk({ leg: { L: { t: -0.2, k: 0.25, f: 0.6 }, R: { t: 0.1, k: 0.4 } }, arm: { L: { a: 0.8, b: 0.7, s: 0.6 }, R: { a: 0.6, b: 0.8, s: 0.5 } }, lean: -0.3, nodN: -0.45, mouth: 'pain', air: 3 })],\n", 'RYOF3')
# ---------------- the AMB2 puppet windows (his frame cut onto the skeleton + reaction faces) ----------------
pupw = """  /* @@AMBREDO PUPW (Ernest t4404u): in the four regular ambushes the enemy is no longer one stiff frame tipped about his feet: from the first contact
   * he is his own frame cut at neck / hip / knee on the move's skeleton (FFF_SPV pupPaint, flex = real bends at the waist / knees / neck), with his
   * reaction faces; once he is flat his own lie art takes over. cfg.pup(f, ko) -> [hurt frame, flex] or null. */
  function rmp(f, a, b) { return Math.max(0, Math.min(1, (f - a) / (b - a))); }
  function pupMv(M, cfg) { if (!M || M.pupOn) return; var s0 = M.state; M.pupOn = 1; M.mood = cfg.mood;
    M.state = function (f, vic, o, K, ko) { var S = s0.apply(this, arguments), v = S && S.list && S.list[1]; if (v && v.P) { var p = cfg.pup(f, ko == null ? true : !!ko); if (p) { v.P.pup = 1; v.P.pupF = p[0]; v.P.flex = p[1]; } } return S; }; }
  pupMv(F.AMB2.RYOB, { mood: function (f) { return f >= 13.2 && f < 24 ? 'pain' : null; }, pup: function (f) { return f >= 13.2 && f < 22.4 ? [f < 16.6 ? 1 : 2, rmp(f, 13.2, 14)] : null; } });
  pupMv(F.AMB2.AOIB, { mood: function (f) { return f >= 8.5 && f < 9 ? 'flinch' : f >= 9 && f < 34 ? 'pain' : null; }, pup: function (f) { return f >= 9 && f < 31.8 ? [f < 19 ? 2 : 1, rmp(f, 9, 9.8)] : null; } });
  pupMv(F.AMB2.AOIF, { mood: function (f) { return f >= 18 && f < 21 ? 'surp' : f >= 21 && f < 44 ? 'pain' : null; }, pup: function (f, ko) { return f >= 3 && f < (ko ? 41.6 : 42) ? [f < 26 ? 2 : 1, f < 21 ? 0.55 * rmp(f, 3, 6) : 0.55 + 0.45 * rmp(f, 21, 21.8)] : null; } });
  pupMv(F.AMB2.RYOF, { mood: function (f) { return f >= 10 && f < 60 ? 'pain' : null; }, pup: function (f, ko) { return f >= 16.5 && f < (ko ? 57.5 : 36) ? [f < 25.9 ? 1 : f < 33 ? 2 : 1, rmp(f, 16.5, 17.5)] : null; } });
"""
rep("  /* ---- drawing ---- */\n", pupw + "  /* ---- drawing ---- */\n", 'PUPW')
# ---------------- Alley Cats (FFF_TD3): real bends on the puppet beats ----------------
rep("var dr = 16 * K * ez((f - 12) / 12), vx = o.vx, vo = { cx: vx + dr, gy: o.gy, k: K }, z0 = { cx: 0, gy: 0, k: K }, vP = trk(VK2, f), aP, ax, C = this._c, pf = pupOf(f); if (pf != null) { vP.pup = 1; vP.pupF = pf; }",
    "var dr = 16 * K * ez((f - 12) / 12), vx = o.vx, vo = { cx: vx + dr, gy: o.gy, k: K }, z0 = { cx: 0, gy: 0, k: K }, vP = trk(VK2, f), aP, ax, C = this._c, pf = pupOf(f); if (pf != null) { vP.pup = 1; vP.pupF = pf; vP.flex = 0.4 * Math.max(0, Math.min(1, (f - 12) / 0.6)); } /* @@AMBREDO: a little more give at hip / knee / neck as he goes over the arm (his own hurt frames under the cuts) */", 'RYOflex')
rep("      var vx = o.vx, aP, ax, vP = track(AVK, f), dist = 30 * K, sw = null;",
    "      var vx = o.vx, aP, ax, vP = track(AVK, f), dist = 30 * K, sw = null; if (f >= 34.2 && f < 48.6) { vP.pup = 1; vP.pupF = f < 38.5 ? 2 : 1; vP.flex = Math.max(0, Math.min(1, (f - 34.2) / 0.8)); } /* @@AMBREDO: his own frame on the skeleton while the saya takes his legs and he is slammed down (then his lie art) */", 'AOIpup')
aoi_vk = """  var AVK = [ /* the enemy (@@AMBREDO AOIVK: the hooked knees buckle toward her, legs ripped out and up, head whipping back, he hangs a beat, braces, is slammed flat (head + knees bounce); on the hilt slam his whole body jolts off the floor) */
    [0, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.06, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.6 }, R: { a: 0.05, b: 0.55 } }, lean: 0.02, nodN: 0 })],
    [34, mk({ leg: { L: { t: 0.04, k: 0.06 }, R: { t: -0.06, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.6 }, R: { a: 0.05, b: 0.55 } }, lean: 0.02, nodN: -0.1, turn: -0.3 })],
    [36, mk({ leg: { L: { t: -0.1, k: 0.55 }, R: { t: -0.15, k: 0.65 } }, arm: { L: { a: 1.2, b: 0.4, s: 0.4 }, R: { a: 0.6, b: 0.5 } }, lean: -0.15, nodN: -0.3, mouth: 'pain' })], /* f64 knees hooked, buckling */
    [37.5, mk({ leg: { L: { t: 0.45, k: 0.4 }, R: { t: 0.3, k: 0.5 } }, arm: { L: { a: 1.8, b: 0.35, s: 0.45 }, R: { a: 1.1, b: 0.45, s: 0.4 } }, lean: -0.42, nodN: -0.45, air: 10, mouth: 'pain' })], /* legs ripped out, head whips back */
    [39, mk({ leg: { L: { t: 1.0, k: 0.2 }, R: { t: 0.85, k: 0.35 } }, arm: { L: { a: 2.4, b: 0.3, s: 0.5 }, R: { a: 1.6, b: 0.5, s: 0.4 } }, lean: -0.75, nodN: -0.4, air: 22, mouth: 'pain' })], /* f67 legs swept out, airborne */
    [41, mk({ leg: { L: { t: 1.25, k: 0.25 }, R: { t: 1.05, k: 0.45 } }, arm: { L: { a: 2.3, b: 0.35, s: 0.5 }, R: { a: 0.4, b: 0.4, s: 0.4 } }, lean: -1.0, nodN: -0.1, air: 18, mouth: 'pain' })], /* hangs, braces */
    [43, mk({ leg: { L: { t: 1.3, k: 0.15 }, R: { t: 1.15, k: 0.3 } }, arm: { L: { a: 2.0, b: 0.4, s: 0.5 }, R: { a: -0.6, b: 0.4, s: 0.4 } }, lean: -1.2, nodN: -0.2, air: 10, mouth: 'pain' })],
    [44.8, mk({ leg: { L: { t: 1.42, k: 0.2 }, R: { t: 1.3, k: 0.4 } }, arm: { L: { a: 1.0, b: 0.4, s: 0.5 }, R: { a: -0.8, b: 0.45, s: 0.4 } }, lean: -1.42, nodN: -0.3, air: 4, mouth: 'pain' })], /* the last inches, head trailing */
    [46, mk({ leg: { L: { t: 1.48, k: 0.12 }, R: { t: 1.38, k: 0.35, s: 0.16 } }, arm: { L: { a: -1.3, b: 0.3, s: 0.5 }, R: { a: -1.0, b: 0.5, s: 0.35 } }, lean: -1.52, nodN: -0.05, tilt: -0.2, mouth: 'pain' })], /* f74 slammed flat on his back */
    [47, mk({ leg: { L: { t: 1.36, k: 0.45 }, R: { t: 1.26, k: 0.6, s: 0.16 } }, arm: { L: { a: -1.2, b: 0.4, s: 0.5 }, R: { a: -0.9, b: 0.6, s: 0.35 } }, lean: -1.42, nodN: 0.25, tilt: -0.2, air: 3, mouth: 'pain' })], /* bounce: head and knees */
    [48.6, mk({ leg: { L: { t: 1.46, k: 0.2 }, R: { t: 1.32, k: 0.45, s: 0.16 } }, arm: { L: { a: -1.1, b: 0.6, s: 0.45 }, R: { a: -0.8, b: 0.75, s: 0.35 } }, lean: -1.5, nodN: 0.12, tilt: -0.15, mouth: 'pain' })],
    [52, mk({ leg: { L: { t: 1.48, k: 0.2 }, R: { t: 1.3, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.0, b: 0.8, s: 0.4 }, R: { a: -0.7, b: 0.9, s: 0.35 } }, lean: -1.52, nodN: 0.15, tilt: -0.1, mouth: 'pain' })], /* dazed */
    [71.6, mk({ leg: { L: { t: 1.48, k: 0.2 }, R: { t: 1.3, k: 0.5, s: 0.16 } }, arm: { L: { a: -1.0, b: 0.8, s: 0.4 }, R: { a: -0.7, b: 0.9, s: 0.35 } }, lean: -1.52, nodN: 0.15, tilt: -0.1, mouth: 'pain' })],
    [72.6, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.45, air: 3, eyes: 'shut', mouth: 'pain' })], /* KO: the slam jolts his whole body off the floor, head snaps to the side */
    [74, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.42, air: 0, eyes: 'shut', mouth: 'pain' })], /* limp */
    [86, mk({ leg: { L: { t: 1.5, k: 0.1 }, R: { t: 1.35, k: 0.3, s: 0.16 } }, arm: { L: { a: -1.4, b: 0.2, s: 0.5 }, R: { a: -1.1, b: 0.3, s: 0.4 } }, lean: -1.55, nodN: -0.1, tilt: -0.4, air: 0, eyes: 'shut', mouth: 'pain' })]
  ];
"""
block("  var AVK = [ /* the enemy */\n", "  F.TD2.AOI = { N: 99", aoi_vk, "AOIVK")
rep("    [72, mk({ leg: { L: { t: 1.3, k: 1.5 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: 0.75, nodN: 0.25 })],                                                  /* f102 SLAM (KO), Erik: a little faster (3 frames down, was 5) */\n",
    "    [72, mk({ leg: { L: { t: 1.3, k: 1.5 }, R: { t: -0.05, k: 1.6, f: -0.3 } }, lean: 0.75, nodN: 0.25 })],                                                  /* f102 SLAM (KO), Erik: a little faster (3 frames down, was 5) */\n    [73.5, mk({ leg: { L: { t: 1.32, k: 1.55 }, R: { t: -0.05, k: 1.62, f: -0.3 } }, lean: 0.86, nodN: 0.3 })], /* @@AMBREDO AOIh: her weight drives down through the hilt */\n    [76, mk({ leg: { L: { t: 1.28, k: 1.5 }, R: { t: -0.06, k: 1.6, f: -0.3 } }, lean: 0.56, nodN: 0.18 })], /* rebound */\n", 'AOIh')
IDX.write_text(t, encoding='utf-8'); print('done')
