#!/usr/bin/env python3
"""Guard: when FFF_HP turns a stealth post, ambSide / the cone / data-dir follow the new facing.
Used after sk.js or hp.js injects so a later inject cannot silently drop the turn-to-face fix.

  python3 tools/stealth/check_turn.py index.html        # both modules
  python3 tools/stealth/check_turn.py index.html sk     # stealth inject only
  python3 tools/stealth/check_turn.py index.html hp     # hotelpull inject only
"""
import sys
from pathlib import Path

SK_NEED = [
    "while FFF_HP has turned him, ambush / the cone follow the new facing",
    "if (f.hpTurn) { var fa = (f.s && f.s.hpFa != null) ? f.s.hpFa : f.fa; if (fa != null) return fa; }",
]
HP_NEED = [
    "data-dir still follows hpFa when a pose / idle loop is running",
]
POSEOFF_DIR = "s.el.setAttribute('data-dir', dir)"
CONE_LOOK = "look(f) * 180 / PI"


def check(index='index.html', parts=None):
    if parts is None:
        parts = ('sk', 'hp')
    s = Path(index).read_text(encoding='utf-8')
    missing = []
    if 'sk' in parts:
        missing += [n for n in SK_NEED if n not in s]
        if POSEOFF_DIR not in s:
            missing.append("poseOff sets data-dir")
        if CONE_LOOK not in s:
            missing.append("coneDraw rotates with look()")
    if 'hp' in parts:
        missing += [n for n in HP_NEED if n not in s]
    if missing:
        raise SystemExit('turn-to-face markers missing in %s: %s' % (index, missing))
    print('ok: turn-to-face (look/cone/data-dir) is present')
    return 0


if __name__ == '__main__':
    idx = 'index.html'
    parts = None
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    if args and args[0].endswith(('.html', '.js')) or (args and '/' in args[0]):
        idx = args[0]
        parts = tuple(args[1:]) or None
    elif args:
        parts = tuple(args)
    sys.exit(check(idx, parts))
