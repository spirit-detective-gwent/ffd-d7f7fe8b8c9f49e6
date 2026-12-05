#!/usr/bin/env python3
"""sota-eyeflash (GGD, Erik t1330u): Ryo's frozen-shock close-up in Sota's death scene cut to an empty patch of ground.
sotaRyoShock() found Ryo's head by measuring his sprite against #wmap.getBoundingClientRect(), but the map layer's box does not sit on the
world origin late in the scene, so the 18x camera landed tens of world px (hundreds of screen px) off his face. Now the head comes from the
same world-space sprite box place() draws (x - w/2, y - h + 4), the way Sota's own face close-up already does it.
Idempotent; the patched line carries /* SEF */. Independent of no-foxfire (982bce3) and every other chunk. Usage: python3 tools/sotaeyeflash/apply.py [index.html]"""
import sys, pathlib
here = pathlib.Path(__file__).resolve().parent
idx = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here.parents[1] / 'index.html'
s = idx.read_text()
OLD = "  var Sz = c0.S, rr = r.el.getBoundingClientRect(), mr = map.getBoundingClientRect(), x0 = (rr.left - mr.left) / Sz, y0 = (rr.top - mr.top) / Sz, ew = rr.width / Sz, eh = rr.height / Sz;\n"
NEW = "  var kk = r.k || 1, ew = SPW * kk, eh = SPH * kk, x0 = r.x - ew / 2, y0 = r.y - eh + 4; /* SEF: world-space sprite box (as place() draws it), not DOM rects vs the map layer's box, which drifts off the world origin and sent the close-up to empty ground */\n"
if NEW in s:
    print('sota-eyeflash: already applied')
else:
    assert s.count(OLD) == 1, ('anchor', s.count(OLD))
    s = s.replace(OLD, NEW); idx.write_text(s); print('sota-eyeflash: patched', idx)
