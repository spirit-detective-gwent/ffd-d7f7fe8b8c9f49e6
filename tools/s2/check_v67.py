#!/usr/bin/env python3
"""Fail if the v6.5.67 street / door / pin / queue fixes drop out of index.html.

These six landed in index after 5:31 AM and were wiped when f1b9eae
re-injected tools sources that never had them. After every s2 inject:

  python3 tools/s2/check_v67.py [index.html]
  python3 tools/s2/check_v67.py --src tools/s2   # the files build.py reads

or, from tools/s2/build.py:

  import check_v67
  check_v67.check(INDEX)
"""
import argparse
import sys
from pathlib import Path

# Same needles as tests/check_markers.py for the fixes that f1b9eae dropped.
NEED = [
    # GGD-99 leftovers (udon shopfront / freeze already survived one inject; keep them too)
    'the unstick watchdog (v6.5.66, t612u)',
    'v6.5.66 (t612u): Minato-s',
    'v6.5.66 (t612u): the SOUTH side of Wagashi row',
    'v6.5.66 (t612u): udon + Machi are tapped on the shopfront itself',
    'v6.5.66 (t612u): the lane tree stood dead centre in front of Chiyo Wagashi',
    'NQ.unstick = unstick',
    # V67-2
    'S2.SOUTH_DOOR',
    # V67-4
    'HASE REPAIR',
    # V67-7
    'r: [3920, 3760, 4160, 3960]',
    # V67-10
    "lab: 'Masa', loc: 'Masa\\u2019s Seal \\u00b7 the yard', room: 'dyard'",
    # V67-11
    'P6.b4Queue = function',
    'function b4Fire',
]

FORBID = [
    ("id: 's2_e_waga_s', r:", 'V67-2 south Wagashi door spot is back'),
    ('r: [3990, 3722, 4090, 3960]', 'V67-7 stale walk-in garage rect is back'),
]


def _scan(s, label):
    missing = [n for n in NEED if n not in s]
    bad = [why for pat, why in FORBID if pat in s]
    if missing or bad:
        msg = []
        if missing:
            msg.append('missing in %s: %s' % (label, missing))
        if bad:
            msg.append('unexpected in %s: %s' % (label, bad))
        raise SystemExit('; '.join(msg))
    return 0


def check(index='index.html'):
    p = Path(index)
    return _scan(p.read_text(encoding='utf-8'), str(p))


def check_src(src='.'):
    d = Path(src)
    blob = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(d.glob('*.js')))
    # Source tree is only the s2 modules: unstick / udon shopfront live in NQ, not here.
    src_need = [n for n in NEED if n not in (
        'the unstick watchdog (v6.5.66, t612u)',
        'v6.5.66 (t612u): udon + Machi are tapped on the shopfront itself',
        'NQ.unstick = unstick',
    )]
    missing = [n for n in src_need if n not in blob]
    bad = [why for pat, why in FORBID if pat in blob]
    if missing or bad:
        msg = []
        if missing:
            msg.append('missing in %s: %s' % (d, missing))
        if bad:
            msg.append('unexpected in %s: %s' % (d, bad))
        raise SystemExit('; '.join(msg))
    return 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', metavar='DIR', help='scan tools/s2 JS sources instead of index.html')
    ap.add_argument('path', nargs='?', default='index.html')
    args = ap.parse_args()
    if args.src:
        check_src(args.src)
        print('ok: v6.5.67 street/door/pin/queue fixes are in the s2 sources')
    else:
        check(args.path)
        print('ok: v6.5.67 street/door/pin/queue fixes are in', args.path)
