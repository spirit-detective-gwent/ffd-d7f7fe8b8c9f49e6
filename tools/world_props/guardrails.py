#!/usr/bin/env python3
"""No floating world props. Every sprite in world/props/ sits on the ground.

  python3 tools/world_props/guardrails.py [--site DIR]

The painters blit these sheets into a floor-aligned rect. A solid body that
hovers in the canvas, or a contact shadow separated from that body by empty
rows, draws as a box floating over the floor. This check FAILs that.

  (a) Bottom anchor. The solid body (alpha >= 180) reaches down to within
      8% of the canvas height of the bottom edge.
  (b) No detached shadow. From the body's lowest row down to the lowest
      non-transparent pixel, no row is fully transparent.
  (c) Contact seam. A dark pixel (luminance <= 80, alpha >= 80) touches the
      body's bottom edge, on that row or within the next 3 rows, in a column
      the body actually occupies.

Exit 1 on any FAIL. Warnings do not fail the run.
"""
import os
import sys

try:
    from PIL import Image
except ImportError:
    Image = None

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else os.path.abspath(os.path.join(HERE, '..', '..'))
PROP_DIR = os.path.join(SITE, 'world', 'props')

SOLID = 180
CLEAR = 8
BODY_SLACK = 0.08
SEAM_ROWS = 3
DARK = 80

FAILS, WARNS, PASSES = [], [], []


def add(st, name, info=''):
    (FAILS if st == 'FAIL' else WARNS if st == 'WARN' else PASSES).append(name)
    print('%s %s%s' % (st, name, (' :: ' + info) if info else ''), flush=True)


def lum(r, g, b):
    return 0.3 * r + 0.59 * g + 0.11 * b


def check(path):
    name = os.path.splitext(os.path.basename(path))[0]
    if Image is None:
        add('FAIL', 'ground/' + name, 'Pillow is required to read the sprite')
        return
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    if h < 8 or w < 8:
        add('FAIL', 'ground/' + name, 'sprite is %dx%d' % (w, h))
        return
    px = im.load()
    solid_rows = []
    content_bottom = -1
    for y in range(h):
        solid = False
        any_px = False
        for x in range(w):
            a = px[x, y][3]
            if a >= CLEAR:
                any_px = True
            if a >= SOLID:
                solid = True
        if solid:
            solid_rows.append(y)
        if any_px:
            content_bottom = y
    if not solid_rows:
        add('FAIL', 'ground/' + name, 'no solid body (alpha >= %d)' % SOLID)
        return
    yb = solid_rows[-1]
    slack = (h - 1 - yb) / float(h)
    problems = []
    if slack > BODY_SLACK:
        problems.append('body bottoms at row %d, %.0f%% above the canvas floor (max 8%%)' % (yb, slack * 100))
    gaps = []
    for y in range(yb + 1, content_bottom + 1):
        if all(px[x, y][3] < CLEAR for x in range(w)):
            gaps.append(y)
    if gaps:
        problems.append('%d fully transparent row(s) between the base and the pixels below it (%s)' % (len(gaps), ','.join(str(g) for g in gaps[:6])))
    # columns the body stands on
    cols = [x for x in range(w) if px[x, yb][3] >= SOLID]
    seam = False
    y1 = min(h, yb + 1 + SEAM_ROWS)
    for y in range(yb, y1):
        for x in cols:
            r, g, b, a = px[x, y]
            if a >= DARK and lum(r, g, b) <= DARK:
                seam = True
                break
        if seam:
            break
    if not seam:
        problems.append('no dark contact seam touching the base')
    if problems:
        add('FAIL', 'ground/' + name, '; '.join(problems))
    else:
        add('PASS', 'ground/' + name, 'base row %d, %.1f%% off the floor, seam on the base' % (yb, slack * 100))


def main():
    if not os.path.isdir(PROP_DIR):
        add('FAIL', 'ground/props_dir', 'missing ' + PROP_DIR)
    else:
        files = sorted(f for f in os.listdir(PROP_DIR) if f.endswith('.webp'))
        if not files:
            add('FAIL', 'ground/props_dir', 'no webp sprites in ' + PROP_DIR)
        for f in files:
            check(os.path.join(PROP_DIR, f))
    print('VERDICT', 'FAIL' if FAILS else 'PASS', 'pass', len(PASSES), 'warn', len(WARNS), 'fail', len(FAILS))
    return 1 if FAILS else 0


if __name__ == '__main__':
    sys.exit(main())
