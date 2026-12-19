#!/usr/bin/env python3
"""down_fit_check.py: DOWN_FIT bottom-row guardrail (Ernest, Dec 18 2026, PR #15 follow-up).

DOWN_FIT[file stem] = [K, x0, x1, yb] in index.html. paintedKo draws the 248x224 battle-down art and puts art row yb
ON the row's floor line (top = floor - yb * k). When a downed sprite is redrawn and DOWN_FIT is not re-measured,
the pose sinks under (or hovers above) the battle floor: PR #15 moved the five Batch 1 downs to art row 223 while
their yb stayed 181-197, sinking them 23-40 art px.

For every DOWN_FIT entry whose key is a real file stem on disk (downFit() looks the table up by the FILE stem of the
src, so keys that are only IMG keys, e.g. cb_*_fig_down, are never read and are listed as INFO):
  FAIL  the file is not 248x224 (paintedKo always draws a 248x224 box)
  FAIL  |floor_row - yb| > 4, where floor_row is the repo rule from tools/ch2redraw/fits.py:
        alpha > 40 mask, last row whose opaque count > 20% of the fullest row
  WARN  |floor_row - yb| > 4 for a listed LEGACY entry (shipped before this guardrail; printed every run with its reason)
  FAIL  a *_fig_down registered in IMG points at a missing file
  FAIL  a registered 248x224 *_fig_down has no DOWN_FIT entry for its file stem (falls back to yb 186), unless that
        stem is listed in NO_FIT_OK (known shipped cases, reported as WARN with the reason)
Exit 1 on any FAIL.

usage: python3 tools/sprite_check/down_fit_check.py [--root DIR] [--html FILE] [-v]
"""
from __future__ import print_function
import argparse, glob, os, re, sys
from PIL import Image

TOL = 4
BOX = (248, 224)
DIRS = ('world', 'roster/vs', 'roster')

# Shipped DOWN_FIT rows that already drift > 4 px from the art (measured Dec 18 2026 on main f313cd19). Not loosened globally.
LEGACY = {
    'bf_bully1_fig_down': 'LEGACY yb 174 vs floor row 164 (rig down, lowest hand px at 186)',
    'bf_bully4_fig_down': 'LEGACY yb 175 vs floor row 163 (rig down, lowest hand px at 186)',
    'bf_cafe_stu_fig_down': 'LEGACY yb 174 vs floor row 162 (rig down, lowest hand px at 186)',
    'bf_hall_mon_fig_down': 'LEGACY yb 174 vs floor row 162 (rig down, lowest hand px at 186)',
    'bf_mb_field_fig_down': 'LEGACY yb 174 vs floor row 162 (rig down, lowest hand px at 186)',
    'bf_mizuno_fig_down': 'LEGACY yb 174 vs floor row 163 (rig down, lowest hand px at 186)',
    'bf_stu_mori_fig_down': 'LEGACY yb 175 vs floor row 163 (rig down, lowest hand px at 186)',
    'bf_stu_tanaka_fig_down': 'LEGACY yb 175 vs floor row 163 (rig down, lowest hand px at 186)',
}
# Registered *_fig_down files whose FILE stem has no DOWN_FIT entry (downFit falls back to yb 186). Shipped before this guardrail.
NO_FIT_OK = {'c3_mari_fig_down': 'LEGACY roster/c3_mari_fig_down.webp has no DOWN_FIT entry'}
for _c in ('hoodie', 'kitsune', 'nightrun', 'rider', 'suit', 'yankii', 'yankiil', 'yuhappi'):
    NO_FIT_OK['aoi_%s_down' % _c] = 'LEGACY costume down: DOWN_FIT lists the IMG key cb_aoi_%s_..._fig_down, but downFit looks up the file stem aoi_%s_down' % (_c, _c)
    NO_FIT_OK['ryo_%s_down' % _c] = 'LEGACY costume down: DOWN_FIT lists the IMG key cb_ryo_%s_..._fig_down, but downFit looks up the file stem ryo_%s_down' % (_c, _c)


def floor_row(path):
    im = Image.open(path).convert('RGBA')
    a = im.getchannel('A')
    w, h = im.size
    px = a.load()
    rows = [sum(1 for x in range(w) if px[x, y] > 40) for y in range(h)]
    mx = max(rows) if rows else 0
    if not mx:
        return im.size, None, None, None
    yb = max(y for y in range(h) if rows[y] > mx * 0.2)
    cols = [x for x in range(w) if any(px[x, y] > 40 for y in range(h))]
    return im.size, yb, cols[0], cols[-1] + 1


def find_stem(root, stem):
    for d in DIRS:
        p = os.path.join(root, d, stem + '.webp')
        if os.path.exists(p):
            return p
    hits = [p for p in glob.glob(os.path.join(root, '**', stem + '.webp'), recursive=True) if '/node_modules/' not in p]
    return hits[0] if hits else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.getcwd())
    ap.add_argument('--html', default=None)
    ap.add_argument('-v', action='store_true')
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    html = args.html or os.path.join(root, 'index.html')
    s = open(html, encoding='utf-8').read()
    i = s.find('var DOWN_FIT = {')
    if i < 0:
        print('FAIL DOWN_FIT table not found in', html); print('DOWN_FIT CHECK: 0 PASS / 0 WARN / 1 FAIL'); return 1
    j = s.index('};', i)
    entries = [(m.group(1), [float(x) for x in m.group(2).split(',')]) for m in re.finditer(r"'([^']+)'\s*:\s*\[([^\]]+)\]", s[i:j])]
    npass = nwarn = nfail = 0
    checked_stems = set()
    for key, v in entries:
        p = find_stem(root, key)
        if not p:
            print('INFO DOWN_FIT key %s is not a file stem (downFit looks up by file stem, so this entry is never read)' % key)
            continue
        checked_stems.add(key)
        size, yb, x0, x1 = floor_row(p)
        rel = os.path.relpath(p, root)
        if len(v) != 4:
            nfail += 1; print('FAIL %s %s: DOWN_FIT entry has %d values, expected [K, x0, x1, yb]' % (key, rel, len(v))); continue
        bad = []
        if size != BOX:
            bad.append('size %dx%d, expected %dx%d' % (size[0], size[1], BOX[0], BOX[1]))
        if yb is None:
            bad.append('sprite is empty')
        dy = None if yb is None else yb - v[3]
        warn = None
        if dy is not None and abs(dy) > TOL:
            msg = 'DOWN_FIT yb %g but the art rests on floor row %d (off by %+d px, limit %d): the pose %s the floor line' % (
                v[3], yb, dy, TOL, 'sinks under' if dy > 0 else 'hovers above')
            if key in LEGACY and size == BOX:
                warn = msg + ' [' + LEGACY[key] + ']'
            else:
                bad.append(msg)
        if bad:
            nfail += 1; print('FAIL %s %s: %s' % (key, rel, '; '.join(bad)))
        elif warn:
            nwarn += 1; print('WARN %s %s: %s' % (key, rel, warn))
        else:
            npass += 1
            if args.v:
                print('PASS %s %s: yb %g, floor row %s, cols %s..%s (table x0..x1 %g..%g)' % (key, rel, v[3], yb, x0, x1, v[1], v[2]))
    # every registered painted battle down must have a DOWN_FIT entry for its file stem
    reg = {}
    for m in re.finditer(r'"([A-Za-z0-9_]+_fig_down)"\s*:\s*"([^"]+)"', s):
        reg.setdefault(m.group(1), m.group(2))
    for m in re.finditer(r"IMG\.([A-Za-z0-9_]+_fig_down)\s*=\s*wUrl\('([^']+)'\)", s):
        reg.setdefault(m.group(1), 'world/' + m.group(2) + '.webp')
    fitkeys = set(k for k, _ in entries)
    for key in sorted(reg):
        url = reg[key].split('?')[0]
        if url.startswith('data:'):
            continue
        stem = os.path.basename(url).rsplit('.', 1)[0]
        p = os.path.join(root, url)
        if not os.path.exists(p):
            nfail += 1; print('FAIL %s -> %s: registered battle-down file is missing' % (key, url)); continue
        size = Image.open(p).size
        if stem in fitkeys:
            npass += 1
            if args.v: print('PASS %s -> %s: DOWN_FIT entry present' % (key, url))
            continue
        if size != BOX:
            print('INFO %s -> %s: %dx%d, not a 248x224 painted battle down' % (key, url, size[0], size[1])); continue
        if key in NO_FIT_OK or stem in NO_FIT_OK:
            nwarn += 1; print('WARN %s -> %s: no DOWN_FIT entry [%s]' % (key, url, NO_FIT_OK.get(key) or NO_FIT_OK.get(stem))); continue
        nfail += 1
        print('FAIL %s -> %s: 248x224 battle down with no DOWN_FIT entry for stem %s (falls back to yb 186)' % (key, url, stem))
    # painted down files on disk that nothing lists in DOWN_FIT (INFO only: may be world lie art or unwired batches)
    for p in sorted(glob.glob(os.path.join(root, 'world', '*_fig_down.webp'))):
        stem = os.path.basename(p)[:-5]
        if stem not in fitkeys:
            print('INFO %s on disk has no DOWN_FIT entry' % os.path.relpath(p, root))
    print('DOWN_FIT CHECK: %d PASS / %d WARN / %d FAIL (%d DOWN_FIT entries, %d matched to files)' % (npass, nwarn, nfail, len(entries), len(checked_stems)))
    return 1 if nfail else 0


if __name__ == '__main__':
    sys.exit(main())
