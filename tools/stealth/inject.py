#!/usr/bin/env python3
"""inject tools/stealth/sk.js into index.html inside the world closure after the C2AMB module (/* C2BG_END */) (re-runnable).
Also applies the two small source edits: Flip's tip after Nails' lead (NAILS_NEXT) and the crewpose lean-smoke hook."""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
src = open('tools/stealth/sk.js', encoding='utf-8').read().rstrip('\n')
h = open(p, encoding='utf-8').read()
# inside the world closure (the engine's functions are not window globals), right after the C2AMB module, so it wraps FFF_QS / FFF_HP (and FFF_HA)
OA, OB = '<script id="sk-src">/* @@FFF_SK_BEGIN */\n', '\n/* @@FFF_SK_END */</script>\n'
if OA in h:
    i = h.index(OA); j = h.index(OB, i) + len(OB); h = h[:i] + h[j:]
A, B = '/* @@FFF_SK_BEGIN */\n', '\n/* @@FFF_SK_END */\n'
if A in h:
    i = h.index(A); j = h.index(B, i) + len(B); h = h[:i] + A + src + B + h[j:]
else:
    anchor = "/* C2BG_END */\n"
    assert h.count(anchor) == 1
    k = h.index(anchor) + len(anchor); h = h[:k] + A + src + B + h[k:]
# Flip's tip (Erik t797u): as Ryo and Aoi leave Nails with the lookout lead
TIP = ", ['n13flip', 'Rookies. Before you go.'], ['n13flip', 'Nails doesn\\u2019t do loud. That\\u2019s how we work.'], ['n13flip', 'Catch them from behind. Drop them one at a time. Be gone before the next one turns around.'], ['aoi', 'Like he did with Sabu.']"
OLD_B = "bat: [['mb2_arcade', 'G\\u014dda wants our streets. Start at the udon corner. His lookouts. Go.']],"
NEW_B = "bat: [['mb2_arcade', 'G\\u014dda wants our streets. Start at the udon corner. His lookouts. Go.']" + TIP + "] /* v6.5.68 stealth: Flip's tip (Erik t797u) */,"
OLD_D = "dep: [['mb2_arcade', 'G\\u014dda can wait. Masa\\u2019s lookouts took the udon corner. Go.'], ['aoi', 'And the Hustlers?'], ['mb2_arcade', 'Next. The bikers first. They\\u2019re closer.']]"
NEW_D = OLD_D[:-1] + TIP + "]"
if NEW_B not in h:
    assert h.count(OLD_B) == 1, 'NAILS_NEXT bat'; h = h.replace(OLD_B, NEW_B)
if NEW_D not in h:
    assert h.count(OLD_D) == 1, 'NAILS_NEXT dep'; h = h.replace(OLD_D, NEW_D)
# crewpose: lean smoke + a 4-man door group may play dominoes (FFF_SK)
OLD_C = "    var sh = null;\n    if (pose === 'squat' || pose === 'sit' || pose === 'kn' || pose === 'domino') sh = 'c2_punk_kn';"
NEW_C = (
    "    if (pose === 'domino' && root.FFF_SK && root.FFF_SK.crewDomino && root.FFF_SK.crewDomino(s, z, i, p)) return; /* v6.5.68 stealth: two of a 3-4 man crew play dominoes */\n"
    "    if (pose === 'lean' && root.FFF_SK && root.FFF_SK.crewSmoke && root.FFF_SK.crewSmoke(s, z, i)) return; /* v6.5.68 stealth: at most one lean on a street smokes */\n"
    + OLD_C
)
if NEW_C not in h:
    # accept either the pre-domino kn line or the already-extended one without hooks
    if h.count(OLD_C) != 1:
        OLD_C0 = "    var sh = null;\n    if (pose === 'squat' || pose === 'sit' || pose === 'kn') sh = 'c2_punk_kn';"
        assert h.count(OLD_C0) == 1, 'crewpose dressPost'
        h = h.replace(OLD_C0, OLD_C)
    assert h.count(OLD_C) == 1, 'crewpose dressPost kn'
    h = h.replace(OLD_C, NEW_C)
# v6.5.67 (Erik t878u): drop the two kneeling domino sitters at the Kitsune-no-Yu door (kneel art is wrong; redrawn next release). Guards stay.
OLD_DOM = "{ x: 468, y: 886, fa: Math.PI / 2, pose: 'lean', wall: 'N' }, { x: 274, y: 968, fa: 0, pose: 'domino' }, { x: 326, y: 968, fa: Math.PI, pose: 'domino' }] }"
NEW_DOM = "{ x: 468, y: 886, fa: Math.PI / 2, pose: 'lean', wall: 'N' }] } /* v6.5.67 (Erik t878u): the two domino sitters are out until their kneel is redrawn (next release); the guards stay */"
if NEW_DOM not in h:
    assert h.count(OLD_DOM) == 1, 'door domino posts'
    h = h.replace(OLD_DOM, NEW_DOM)
assert "pose: 'domino' }" not in h, 'a domino post is still in ZONES'
open(p, 'w', encoding='utf-8').write(h); print('ok', len(src))

from pathlib import Path as _NqP
import sys as _NqSys
_NqSys.path.insert(0, str(_NqP(__file__).resolve().parents[1] / 'nq'))
import check_premark as _nqpm
_nqpm.check(p)
print('ok: NQ second-guard pre-mark is absent')
import sys as _NdpSys, os as _NdpOs
_NdpSys.path.insert(0, _NdpOs.path.join(_NdpOs.path.dirname(_NdpOs.path.dirname(_NdpOs.path.abspath(__file__))), 'nodroppop'))
import check_nodroppop as _ndp
_ndp.check(p)
print('ok: enemy drops show no centre +1 pill (v6568-nodroppop)')

from pathlib import Path as _SkP
import sys as _SkSys
_SkSys.path.insert(0, str(_SkP(__file__).resolve().parents[1] / 'stealth'))
import check_turn as _sktn
_sktn.check(p, parts=('sk',))
print('ok: turn-to-face (look/cone/data-dir) is present')
