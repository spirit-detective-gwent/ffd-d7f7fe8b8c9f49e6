#!/usr/bin/env python3
"""Guard: when FFF_HP turns a stealth post, ambSide / the cone / data-dir follow the new facing.
Used after sk.js or hp.js injects so a later inject cannot silently drop the turn-to-face fix."""
import sys
from pathlib import Path

NEED = [
    "while FFF_HP has turned him, ambush / the cone follow the new facing",
    "if (f.hpTurn) { var fa = (f.s && f.s.hpFa != null) ? f.s.hpFa : f.fa; if (fa != null) return fa; }",
    "data-dir still follows hpFa when a pose / idle loop is running",
]

# poseOff must write the data-dir attribute, not only dataset.skd
POSEOFF_DIR = "s.el.setAttribute('data-dir', dir)"
# cone on the ground follows look() (which includes the turned facing)
CONE_LOOK = "look(f) * 180 / PI"


def check(index='index.html'):
    s = Path(index).read_text(encoding='utf-8')
    missing = [n for n in NEED if n not in s]
    if POSEOFF_DIR not in s:
        missing.append("poseOff sets data-dir")
    if CONE_LOOK not in s:
        missing.append("coneDraw rotates with look()")
    if missing:
        raise SystemExit('turn-to-face markers missing in %s: %s' % (index, missing))
    print('ok: turn-to-face (look/cone/data-dir) is present')
    return 0


if __name__ == '__main__':
    sys.exit(check(sys.argv[1] if len(sys.argv) > 1 else 'index.html'))
