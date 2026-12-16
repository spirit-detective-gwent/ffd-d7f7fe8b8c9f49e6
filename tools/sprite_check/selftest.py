#!/usr/bin/env python3
"""Self-test: damage a clean shipped sheet on purpose, one defect per test, and prove the matching check FAILs on exactly that frame
(and that the untouched sheet is clean). C15 is WARN-only: its tests prove the WARN (style tripwire, tube limb) and that it never FAILs. Run: python3 tools/sprite_check/selftest.py   (about a minute; exit 1 if any test fails)"""
import os, sys, json, tempfile, io, contextlib, colorsys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sprite_check as sc

WORLD = os.path.join(WT, 'world'); CW, CH = 208, 272
SRC = os.path.join(WORLD, 'c2_punkY1_walk.webp'); HOLD = None
for cand in ('/workspace/ch2-combined/prep/bond_art/sprites/out/chinpira1B_hold.webp',):
    if os.path.exists(cand): HOLD = cand

def cell(im, r, c): return im.crop((c * CW, r * CH, (c + 1) * CW, (r + 1) * CH))
def put(im, r, c, fr): im.paste(Image.new('RGBA', (CW, CH), (0, 0, 0, 0)), (c * CW, r * CH)); im.alpha_composite(fr, (c * CW, r * CH))

def t_shrink(fr, r, c):
    b = fr.getbbox(); f = fr.crop(b); w, h = f.size; f = f.resize((int(w * .78), int(h * .78)), Image.LANCZOS); o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(f, ((b[0] + b[2]) // 2 - f.width // 2, b[3] - f.height)); return o
def t_hole(fr, r, c):
    a = np.asarray(fr).copy(); b = fr.getbbox(); cy, cx = (b[1] + b[3]) // 2, (b[0] + b[2]) // 2; a[cy - 7:cy + 7, cx - 7:cx + 7, 3] = 0; return Image.fromarray(a)
def t_cut(fr, r, c):
    b = fr.getbbox(); o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(fr, (0, -b[1])); return o
def t_split(fr, r, c):
    a = np.asarray(fr).copy(); b = fr.getbbox(); cy = (b[1] + b[3]) // 2; a[cy:cy + 3, :, 3] = 0; return Image.fromarray(a)
def t_colour(fr, r, c):
    a = np.asarray(fr.convert('RGBA')).copy(); hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).copy(); hsv[..., 0] = (hsv[..., 0].astype(int) + 85) % 256
    rgb = np.asarray(Image.fromarray(hsv, 'HSV').convert('RGB')); a[..., :3] = rgb; return Image.fromarray(a)
def t_fuzzy(fr, r, c):
    a = np.asarray(fr).copy(); b = fr.getbbox(); cy = int(b[1] + (b[3] - b[1]) * .5); m = a[..., 3] > 200; band = np.zeros_like(m); band[cy:cy + 22] = True; sel = m & band & (a[..., :3].max(axis=2) > 80); a[sel, 3] = 150; return Image.fromarray(a)
def t_stretch(fr, r, c):
    b = fr.getbbox(); f = fr.crop(b); w, h = f.size; f = f.resize((w, int(h * 1.3)), Image.LANCZOS); o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(f, (b[0], max(1, b[3] - f.height))); return o
def t_feet(fr, r, c):
    o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(fr, (0, 9)); return o
def t_outline(fr, r, c):
    a = np.asarray(fr).copy(); m = a[..., 3] >= 40; d = ndi.distance_transform_edt(m); dark = a[..., :3].max(axis=2) < 90; sel = m & (d <= 4) & dark; a[sel, :3] = (170, 150, 40); return Image.fromarray(a)
def t_halo(fr, r, c):
    a = np.asarray(fr).copy(); m = a[..., 3] >= 40; ring = ndi.binary_dilation(m, iterations=7) & ~ndi.binary_dilation(m, iterations=3); a[ring & (a[..., 3] < 6)] = (200, 200, 200, 30); return Image.fromarray(a)
def t_specks(fr, r, c):
    a = np.asarray(fr).copy(); a[8:11, 8:11] = (255, 255, 255, 255); a[20:23, 190:193] = (255, 255, 255, 255); return Image.fromarray(a)

def t_arm(fr, r, c):
    """pull an arm out: a 10 px outlined skin-coloured bar from the shoulder to near the cell edge (a limb far longer than any original)"""
    a = np.asarray(fr).copy(); m = a[..., 3] >= 40; ys, xs = np.nonzero(m); y0, y1 = ys.min(), ys.max(); sy = int(y0 + 0.3 * (y1 - y0))
    row = np.nonzero(m[sy])[0]; x_end = int(row.min()) + 6
    a[sy - 7:sy + 7, 4:x_end] = (30, 22, 30, 255); a[sy - 4:sy + 4, 7:x_end] = (205, 160, 125, 255); return Image.fromarray(a)

# (name, check, function, rows/cols damaged, only-frame, expect)
TESTS = [('C1 shrunk copy', 'C1', t_shrink, [(0, 1)]), ('C2 hole in the body', 'C2', t_hole, [(0, 1)]), ('C3 cut off at the top', 'C3', t_cut, [(0, 1)]),
         ('C4 split by a gap', 'C4', t_split, [(0, 1)]), ('C5 hue shift', 'C5', t_colour, [(0, 1)]), ('C6 soft waist band', 'C6', t_fuzzy, [(0, 1)]),
         ('C7 stretched body', 'C7', t_stretch, [(0, 1)]), ('C7 arm pulled out', 'C7', t_arm, [(1, 0)]), ('C9 feet jump', 'C9', t_feet, [(0, 2)]), ('C10 wrong outline colour', 'C10', t_outline, [(0, 1)]),
         ('C11 halo', 'C11', t_halo, [(0, 1)]), ('C11 stray specks', 'C11', t_specks, [(0, 1)])]

def run(path, only, refs, extra=()):
    jf = path + '.json'; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): sc.main([path] + sum([['--ref', r_] for r_ in refs], []) + ['--only', only, '--json', jf, '--contact', path + '.contact.png', '--review', path + '.review.png'] + list(extra))
    return [x for x in json.load(open(jf)) if not x['exempt']]

def main():
    ok = True; tmp = tempfile.mkdtemp(prefix='spritecheck_selftest_'); base = Image.open(SRC).convert('RGBA'); refs = [os.path.join(WORLD, 'c2_punkY1_%s.webp' % k) for k in ('idle', 'run', 'hurt', 'kn')]
    clean = os.path.join(tmp, 'clean.webp'); base.save(clean, lossless=True)
    rows = []
    r = run(clean, 'C1,C2,C3,C4,C5,C6,C7,C9,C10,C11,C12', refs); rows.append(('untouched sheet is clean', 'all', len(r) == 0, '%d FAILs' % len(r))); ok &= len(r) == 0
    for name, chk, fn, frames in TESTS:
        im = base.copy()
        for (rr, cc) in frames: put(im, rr, cc, fn(cell(im, rr, cc), rr, cc))
        p = os.path.join(tmp, chk.lower() + '_%s.webp' % ''.join(ch for ch in name if ch.isalnum())[:12]); im.save(p, lossless=True)
        r = run(p, chk, refs); hit = {(x['frame']) for x in r if x['check'] == chk}; want = {'r%dc%d' % f for f in frames}; good = want <= hit
        rows.append((name, chk, good, 'frames hit %s (wanted %s)' % (sorted(hit), sorted(want)))); ok &= good
    # C12 frozen row: copy frame 1 into 2,3,4
    im = base.copy(); f0 = cell(im, 0, 0)
    for cc in range(1, 8): put(im, 0, cc, f0)
    p = os.path.join(tmp, 'c12_frozen.webp'); im.save(p, lossless=True); r = run(p, 'C12', refs); hit = {x['frame'] for x in r if x['check'] == 'C12'}; good = {'r0c1', 'r0c2', 'r0c3', 'r0c4'} <= hit
    rows.append(('C12 frozen row', 'C12', good, 'frames hit %s' % sorted(hit))); ok &= good
    # C8 floating item: needs the Tetsu hold sheet (declared in the config)
    if HOLD:
        im = Image.open(HOLD).convert('RGBA'); fr = cell(im, 1, 0); a = np.asarray(fr).astype(float); col = np.array(sc.hexrgb('#792323'), float); m = np.linalg.norm(a[..., :3] - col, axis=2) < 10
        lab, n = ndi.label(m, np.ones((3, 3))); big = 1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))); blob = ndi.binary_dilation(lab == big, iterations=4)
        skin = np.linalg.norm(a[..., :3] - np.array(sc.hexrgb('#BA9173'), float), axis=2) < 45; sel = blob & ~skin & (a[..., 3] > 0)
        arr = np.asarray(fr).copy(); moved = np.zeros_like(arr); moved[sel] = arr[sel]; arr[sel] = 0; fr2 = Image.fromarray(arr); fr2.alpha_composite(Image.fromarray(np.roll(np.roll(moved, 45, axis=1), 25, axis=0))); put(im, 1, 0, fr2)
        p = os.path.join(tmp, 'tetsu_hold.webp'); im.save(p, lossless=True); jf = p + '.json'; buf = io.StringIO()
        shutil_cfg = os.path.join(HERE, 'sprite_check.json'); cfg = json.load(open(shutil_cfg)); cfg['items'][0]['file'] = 'tetsu_hold.webp'; cp = os.path.join(tmp, 'cfg.json'); json.dump(cfg, open(cp, 'w'))
        with contextlib.redirect_stdout(buf): sc.main([p, '--ref', os.path.join(WORLD, 'chinpira1B_idle.webp'), '--only', 'C8', '--json', jf, '--contact', p + '.contact.png', '--review', p + '.review.png', '--config', cp])
        hit = {x['frame'] for x in json.load(open(jf)) if x['check'] == 'C8' and not x['exempt']}; good = 'r1c0' in hit; rows.append(("C8 book moved off the hand", 'C8', good, 'frames hit %s' % sorted(hit))); ok &= good
    else: rows.append(('C8 floating item', 'C8', True, 'skipped: prep/bond_art/sprites/out/chinpira1B_hold.webp not present'))
    # C13 body build fit: copies of a tagged enemy's idle sheet (Punk Y1, Adult build), saved under the real file name so the build tag is found
    idle = Image.open(os.path.join(WORLD, 'c2_punkY1_idle.webp')).convert('RGBA')
    def rescale(fr, sx, sy):
        b = fr.getbbox(); f = fr.crop(b); f = f.resize((max(1, int(f.width * sx)), max(1, int(f.height * sy))), Image.LANCZOS)
        o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(f, ((b[0] + b[2]) // 2 - f.width // 2, b[3] - f.height)); return o
    def lift(fr, dy): o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(fr, (0, -dy)); return o
    C13T = [('C13 untouched tagged sheet', 'c2_punkY1_idle.webp', None, set()), ('C13 enemy with no build tag', 'c2_newthug_idle.webp', None, {'r0c0'}),
            ('C13 too tall for its build', 'c2_punkY1_idle.webp', (0, 0, lambda f: rescale(f, 1.0, 1.06)), {'r0c0'}),
            ('C13 too wide for its build', 'c2_punkY1_idle.webp', (0, 0, lambda f: rescale(f, 1.45, 1.0)), {'r0c0'}),
            ('C13 feet off the anchor', 'c2_punkY1_idle.webp', (0, 0, lambda f: lift(f, 14)), {'r0c0'}),
            ('C13 side view taller', 'c2_punkY1_idle.webp', (1, 0, lambda f: rescale(f, 1.0, 1.07)), {'r1c0'})]
    for i, (name, fname, dmg, want) in enumerate(C13T):
        im = idle.copy()
        if dmg: put(im, dmg[0], dmg[1], dmg[2](cell(im, dmg[0], dmg[1])))
        d = os.path.join(tmp, 'c13_%d' % i); os.makedirs(d, exist_ok=True); p = os.path.join(d, fname); im.save(p, lossless=True)
        hit = {x['frame'] for x in run(p, 'C13', []) if x['check'] == 'C13'}
        good = (hit == set()) if not want else want <= hit
        rows.append((name, 'C13', good, 'frames hit %s (wanted %s)' % (sorted(hit), sorted(want) or 'none'))); ok &= good
    # C14 outfit match / C15 style tripwire (Erik, Dec 16, 2026): copies of the Gray Coat walk sheet (long coat), saved under its real name so its idle/walk originals are found
    gw = Image.open(os.path.join(WORLD, 'c2_gray_walk.webp')).convert('RGBA'); GCW = gw.width // 8
    def gcell(im, r, c): return im.crop((c * GCW, r * CH, (c + 1) * GCW, (r + 1) * CH))
    def gput(im, r, c, fr): im.paste(Image.new('RGBA', (GCW, CH), (0, 0, 0, 0)), (c * GCW, r * CH)); im.alpha_composite(fr, (c * GCW, r * CH))
    def t_coat(fr):
        """the coat shrinks to a flap: the lower body (up to 30% of the figure height above the feet) is repainted inside its outline as navy trousers and shoes (colours the coat does not have)"""
        a = np.asarray(fr).copy(); m = a[..., 3] >= 40; ys = np.nonzero(m)[0]; y1 = ys.max() + 1; h = y1 - ys.min()
        band = np.zeros_like(m); band[int(y1 - 0.30 * h):y1] = True; sel = band & ndi.binary_erosion(m, iterations=2); a[sel, :3] = (52, 64, 120); return Image.fromarray(a)
    def t_tube(fr):
        """the procedural tube look: every dark line one pixel heavier and the fills posterised flat"""
        a = np.asarray(fr).copy(); m = a[..., 3] >= 40; dark = m & (a[..., :3].max(axis=2) < 56); thick = ndi.binary_dilation(dark, iterations=1) & m
        a[..., :3] = (a[..., :3] // 80) * 80 + 40; a[thick, :3] = (20, 16, 22); return Image.fromarray(a)
    G = [('C14/C15 untouched Gray Coat walk', None, 'C14,C15', set(), set()), ('C14 coat shrinks on the left row', (1, t_coat), 'C14', {'r1c%d' % c for c in range(8)}, None),
         ('C15 heavy outline + flat fill', (0, t_tube), 'C15', None, {'r0c%d' % c for c in range(8)})]
    for i, (name, dmg, only, want14, want15) in enumerate(G):
        im = gw.copy()
        if dmg:
            for cc in range(8): gput(im, dmg[0], cc, dmg[1](gcell(im, dmg[0], cc)))
        d = os.path.join(tmp, 'g_%d' % i); os.makedirs(d, exist_ok=True); p = os.path.join(d, 'c2_gray_walk.webp'); im.save(p, lossless=True)
        r = run(p, only, []); h14 = {x['frame'] for x in r if x['check'] == 'C14'}; h15 = {x['frame'] for x in r if x['check'] == 'C15' and x.get('level') == 'WARN'}
        f15 = [x for x in r if x['check'] == 'C15' and x.get('level') != 'WARN']
        good = not f15 and (want14 is None or (want14 <= h14 if want14 else not h14)) and (want15 is None or (want15 <= h15 if want15 else not h15))
        rows.append((name, only, good, 'C14 FAIL frames %d, C15 WARN frames %d (C15 is never a FAIL: %s)' % (len(h14), len(h15), 'ok' if not f15 else 'BROKEN'))); ok &= good
    # C15 tube-limb signal (Erik, Dec 16, 2026): a stiff, even-width arm with ruler-straight edges stuck on at the shoulder of every front-row frame
    # of the Punk Y1 walk sheet. It must WARN ("tube limb") on exactly those frames, never FAIL, and the untouched sheet must give no tube WARN.
    def t_tubearm(fr, hh):
        a = np.asarray(fr).copy(); m = a[..., 3] >= 40; ys, xs = np.nonzero(m); y0, y1 = ys.min(), ys.max(); sy = int(y0 + 0.30 * (y1 - y0))
        x1 = int(np.nonzero(m[sy])[0].min()) + 4; x0 = max(4, x1 - int(0.32 * hh)); hw = int(0.045 * hh)
        for k in range(x0 - 2, x1):                                   # raised diagonal bar: same width all the way, outlined, no taper, no elbow
            dy = int((x1 - k) * 0.5); a[sy - dy - hw - 2:sy - dy + hw + 3, k] = (25, 20, 25, 255)
            if k >= x0: a[sy - dy - hw:sy - dy + hw + 1, k] = (150, 150, 160, 255)
        return Image.fromarray(a)
    nc = base.width // CW; hh = max(np.ptp(np.nonzero(np.asarray(cell(base, rr, cc))[..., 3] >= 40)[0]) for rr in range(4) for cc in range(nc))
    for name, dmg in (('C15 untouched: no tube limb', False), ('C15 tube arm stuck on', True)):
        im = base.copy()
        if dmg:
            for cc in range(nc): put(im, 0, cc, t_tubearm(cell(im, 0, cc), hh))
        p = os.path.join(tmp, 'c15_tube_%d.webp' % dmg); im.save(p, lossless=True); r = run(p, 'C15', refs)
        tw = {x['frame'] for x in r if x['check'] == 'C15' and x.get('level') == 'WARN' and x['msg'].startswith('tube limb')}
        f15 = [x for x in r if x['check'] == 'C15' and x.get('level') != 'WARN']; want = {'r0c%d' % cc for cc in range(nc)} if dmg else set()
        good = not f15 and tw == want
        rows.append((name, 'C15', good, 'tube WARN frames %s (wanted %s; C15 is never a FAIL: %s)' % (sorted(tw), sorted(want) or 'none', 'ok' if not f15 else 'BROKEN'))); ok &= good
    for n, c, g, d in rows: print('%-4s %-28s %-4s %s' % ('PASS' if g else 'FAIL', n, c, d))
    print('\nselftest %s (work files in %s)' % ('OK' if ok else 'FAILED', tmp)); return 0 if ok else 1

if __name__ == '__main__': sys.exit(main())
