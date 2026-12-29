#!/usr/bin/env python3
"""Permanent Pickup-Prop Integrity Check (v6.7.42+).

Asserts for every Collector Card / pickup prop in SS_CARD_SPOTS:
1. Tap hitbox (r: [x1, y1, x2, y2]) is >= 80x80 px.
2. Walk-up reach radius (R) in sscTag() is >= 96 px.
3. FFF_GLINT is active (no FFF_GLINT.quiet suppression and no silent: true on sscTag).
4. Visual pickup reveal animation (#sscReveal) with SFX and non-blocking tap handling exists.
5. ss_11 (Main Hall) is aligned to the shoe-locker alcove (clear of the [280, 1392] door spawn).
"""
import argparse, os, re, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default='.')
    args = ap.parse_args()
    idx = os.path.join(args.site, 'index.html')
    with open(idx, 'r', encoding='utf-8') as f:
        html = f.read()

    fails = []
    passes = 0

    m = re.search(r'var SS_CARD_SPOTS = \[(.*?)\];', html, re.S)
    if not m:
        print('FAIL: SS_CARD_SPOTS table not found')
        sys.exit(1)

    spots = re.findall(
        r"\{\s*card:\s*'([^']+)',\s*room:\s*'([^']+)',\s*r:\s*\[([^\]]+)\],\s*at:\s*\[([^\]]+)\]",
        m.group(1),
    )
    if len(spots) < 16:
        fails.append(f'expected >= 16 SS_CARD_SPOTS, found {len(spots)}')
    else:
        passes += 1

    for card, room, r_str, at_str in spots:
        x1, y1, x2, y2 = [float(v.strip()) for v in r_str.split(',')]
        w, h = x2 - x1, y2 - y1
        if w < 80 or h < 80:
            fails.append(f'{card} ({room}): hitbox {w:.0f}x{h:.0f} < 80x80')
        else:
            passes += 1
        if card == 'ss_11':
            ax, ay = [float(v.strip()) for v in at_str.split(',')]
            if ax > 200:
                fails.append(f'ss_11 (mainhall) not aligned to shoe-locker alcove: at=({ax},{ay})')
            else:
                passes += 1

    mt = re.search(r'function sscTag\([^\)]*\)\s*\{(.*?)\}', html, re.S)
    if not mt:
        fails.append('sscTag() not found')
    else:
        body = mt.group(1)
        mr = re.search(r'\bR:\s*(\d+)', body)
        if not mr or int(mr.group(1)) < 96:
            fails.append(f'sscTag reach R < 96: {mr.group(0) if mr else "missing"}')
        else:
            passes += 1
        if 'silent: true' in body:
            fails.append('sscTag has silent: true (suppresses FFF_GLINT)')
        else:
            passes += 1

    if "FFF_GLINT.quiet(s.room, [s.id])" in html:
        fails.append('FFF_GLINT.quiet still suppresses Collector Card glints')
    else:
        passes += 1

    if "glintReg('ss_card_spots'" not in html:
        fails.append("glintReg('ss_card_spots') missing")
    elif "'card', 'sscard:' + s.card" not in html:
        fails.append("ss_card_spots must register bright 'card' glint kind (not dim 'look' speck)")
    elif "card: 5" not in html or "GLINT_KSC = [0.34, 0.34, 0.34, 0.32, 0.78, 0.78]" not in html:
        fails.append("FFF_GLINT missing phone-readable 'card' kind (ksc >= 0.78)")
    else:
        passes += 1

    if "id = 'sscReveal'" not in html or "world:sscard:reveal:" not in html:
        fails.append('Collector Card visual pickup reveal animation (#sscReveal) missing')
    else:
        passes += 1

    if fails:
        for fl in fails:
            print('FAIL:', fl)
        print(f'SUMMARY: {passes} PASS, {len(fails)} FAIL')
        sys.exit(1)
    print(f'PASS: pickup_prop_check ({passes} checks passed, 0 FAIL)')
    sys.exit(0)


if __name__ == '__main__':
    main()
