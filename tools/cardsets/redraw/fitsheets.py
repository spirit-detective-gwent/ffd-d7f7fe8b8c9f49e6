#!/usr/bin/env python3
"""Full redraw: split each generated sprite sheet (gens/<clip>_g<k>.jpg) into its N figures,
cut out (post_yankii.cutout, corner flood tol 28), cel tone pass at native res (same colour/blur as
cel_soften, without its per-figure resize so relative sizes survive), then fit every figure to the
official frame: per-clip MEDIAN scale (figure box height, FX excluded), figure bottom + centre anchored.
Rebuilds each clip sheet in its original layout -> out/clips/<clip>.png"""
import sys, json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
sys.path.insert(0, (_FFD + '/tools/cardsets'))
from post_yankii import cutout
R = Path('/workspace/fff-testenv/work/redraw'); OUT = R/'out'
meta = json.load(open(R/'frames/meta.json')); plan = json.load(open(R/'strips/plan.json'))

def holes(cut, src, tol=16, min_area=120, ring=None):
    """Clear enclosed background pockets (gray seen through FX loops / between limbs) that the
    corner flood can't reach: near-bg, low-saturation components of decent size."""
    from scipy import ndimage
    a = np.array(src.convert('RGB')).astype(np.float32); o = np.array(cut)
    H, W = a.shape[:2]
    bg = np.median(np.array([a[2, 2], a[2, W-3], a[H-3, 2], a[H-3, W-3]]), axis=0)
    near = (np.linalg.norm(a - bg, axis=2) <= tol) & (o[:, :, 3] > 0)
    lab, n = ndimage.label(near)
    if n:
        sizes = ndimage.sum(near, lab, range(1, n + 1))
        ids = np.where(sizes >= min_area)[0] + 1
        if ring is not None:  # uniform sets: white/light clothes make near-bg pockets inside the figure; a real
            # background pocket is ringed by outline/FX (far from bg), a clothing pocket by more light cloth
            d = np.linalg.norm(a - bg, axis=2); fg = o[:, :, 3] > 0; ok = []
            for k in ids:
                m = lab == k; r_ = ndimage.binary_dilation(m, iterations=4) & ~ndimage.binary_dilation(m, iterations=1) & fg
                if r_.any() and np.median(d[r_]) >= ring: ok.append(k)
            ids = np.array(ok, dtype=int)
        keep = np.isin(lab, ids)
        keep = ndimage.binary_dilation(keep, iterations=1) & (np.linalg.norm(a - bg, axis=2) <= tol + 14)
        o[keep, 3] = 0
    return Image.fromarray(o)

def tone(cut):
    rgb = ImageEnhance.Color(cut.convert('RGB')).enhance(0.92)
    rgb = Image.blend(rgb, rgb.filter(ImageFilter.GaussianBlur(0.35)), 0.35)
    o = rgb.convert('RGBA'); o.putalpha(cut.split()[-1]); return o

def fxmask(a):
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    cyan = (b > r + 50) & (g > r + 30)
    fire = (r > 190) & (g > 90) & (b < 110) & (r - b > 110)
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)
    yel = (mx > 160) & (sat > 0.5) & (r >= g) & (g > b + 20) & (r - b > 90)
    return cyan | fire | yel

def fig_box(im):
    a = np.array(im.convert('RGBA')).astype(int)
    m = (a[:, :, 3] > 40) & ~fxmask(a)
    ys, xs = np.where(m)
    if len(xs) < 20: return im.getbbox()
    return (int(np.percentile(xs, 0.5)), int(np.percentile(ys, 0.2)), int(np.percentile(xs, 99.5)) + 1, int(np.percentile(ys, 99.9)) + 1)

def edge_clean(f):
    """Drop neighbour fragments: connected parts touching the left/right split edge that are
    small next to the main figure."""
    from scipy import ndimage
    o = np.array(f); m = o[:, :, 3] > 20
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if n < 2: return f
    sizes = ndimage.sum(m, lab, range(1, n + 1)); big = sizes.max()
    for k in range(1, n + 1):
        cols = np.where((lab == k).any(0))[0]
        if (cols[0] == 0 or cols[-1] == f.width - 1) and sizes[k - 1] < 0.15 * big:
            o[lab == k, 3] = 0
    return Image.fromarray(o)

def split(cut, n):
    a = np.array(cut)[:, :, 3] > 0
    col = a.sum(0).astype(float); W = cut.width
    # ignore tiny specks
    cuts = [0]
    for i in range(1, n):
        c = i * W / n; lo, hi = int(c - W / n * 0.3), int(c + W / n * 0.3)
        seg = col[lo:hi]; k = lo + int(np.argmin(seg + np.abs(np.arange(lo, hi) - c) * 0.02))
        cuts.append(k)
    cuts.append(W)
    figs = []
    for i in range(n):
        f = cut.crop((cuts[i], 0, cuts[i + 1], cut.height))
        figs.append(edge_clean(f))
    return figs

def place(fig, fb, off_box, S, size, top=False):
    w, h = size
    c = fig.resize((max(1, round(fig.width * S)), max(1, round(fig.height * S))), Image.LANCZOS)
    cx = (fb[0] + fb[2]) / 2 * S; by = fb[3] * S
    ox = round((off_box[0] + off_box[2]) / 2 - cx); oy = round(off_box[1] - fb[1] * S) if top else round(off_box[3] - by)
    tmp = Image.new('RGBA', (w + 2 * c.width, h + 2 * c.height), (0, 0, 0, 0))
    tmp.alpha_composite(c, (ox + c.width, oy + c.height))
    return tmp.crop((c.width, c.height, c.width + w, c.height + h))

HI = {'aoi_aura': (460, 590), 'aoi_read': (855, 1120)}  # window.CLIP_HI (PC arena only)
def run(clips=None, hi=False):
    byclip = {}
    for name, p in plan.items():
        if not (R/'gens'/f'{name}.jpg').exists(): continue
        byclip.setdefault(p['clip'], []).append((name, p))
    report = {}
    for clip, groups in byclip.items():
        if clips and clip not in clips: continue
        m = dict(meta[clip]); w, h = m['w'], m['h']
        if hi:
            if clip not in HI: continue
            w, h = HI[clip]; m.update(w=w, h=h, cols=m['n'], size=[w * m['n'], h])
            hs = Image.open(f'{_FFD}/pcfig/{clip}.webp').convert('RGBA')
            hfr = {i: hs.crop((i * w, 0, (i + 1) * w, h)) for i in range(m['n'])}
        figs = {}
        for name, p in groups:
            src = Image.open(R/'gens'/f'{name}.jpg'); cut = tone(holes(cutout(src), src))
            for i, f in zip(p['frames'], split(cut, len(p['frames']))): figs[i] = f
        offs = {i: (hfr[i] if hi else Image.open(R/'frames'/f'{clip}_{i}.png').convert('RGBA')) for i in figs}
        fbs = {i: fig_box(figs[i]) for i in figs}; obs = {i: fig_box(offs[i]) for i in figs}
        sc = {i: (obs[i][3] - obs[i][1]) / max(1, fbs[i][3] - fbs[i][1]) for i in figs}
        grp_of = {i: name for name, p in groups for i in p['frames']}
        Sg = {name: float(np.median([sc[i] for i in p['frames']])) for name, p in groups}
        S = float(np.median(list(Sg.values())))
        sheet = Image.open(R/'frames'/f'{clip}_0.png')  # size probe
        full = Image.new('RGBA', tuple(m['size']), (0, 0, 0, 0))
        for i in range(m['n']):
            if i in figs:
                r_ = sc[i] / Sg[grp_of[i]]
                if clip == 'ryo_haymaker' and i >= 5:  # camera-zoom fist frames: match full (fist+fire) width
                    ob_, nb_ = offs[i].getbbox(), figs[i].getbbox()
                    Z = min((ob_[2] - ob_[0]) / (nb_[2] - nb_[0]), (ob_[3] - ob_[1]) / (nb_[3] - nb_[1]) * 1.15)
                    c = figs[i].resize((max(1, round(figs[i].width * Z)), max(1, round(figs[i].height * Z))), Image.LANCZOS)
                    ox = round((ob_[0] + ob_[2]) / 2 - (nb_[0] + nb_[2]) / 2 * Z); oy = round(ob_[3] - nb_[3] * Z)
                    tmp = Image.new('RGBA', (w + 2 * c.width, h + 2 * c.height), (0, 0, 0, 0)); tmp.alpha_composite(c, (ox + c.width, oy + c.height))
                    t = tmp.crop((c.width, c.height, c.width + w, c.height + h)); t.save(OUT/'cframes'/f'{clip}_{i}.png')
                    full.alpha_composite(t, ((i % m['cols']) * w, (i // m['cols']) * h)); continue
                t = place(figs[i], fbs[i], obs[i], Sg[grp_of[i]], (w, h), top=not (0.9 <= r_ <= 1.12))
            elif clip == 'ryo_back' and i == 4:
                t = Image.open(OUT/'back_finish.png').convert('RGBA')
            else:
                t = Image.open(R/'frames'/f'{clip}_{i}.png').convert('RGBA'); print('KEEP OFFICIAL', clip, i)
            (None if hi else t.save(OUT/'cframes'/f'{clip}_{i}.png'))
            full.alpha_composite(t, ((i % m['cols']) * w, (i // m['cols']) * h))
        full.save(OUT/('clips_hi' if hi else 'clips')/f'{clip}.png')
        report[clip] = {'S': round(S, 4), 'Sg': {k: round(v, 4) for k, v in Sg.items()}, 'spread': [round(v / Sg[grp_of[k]], 2) for k, v in sorted(sc.items())]}
        print(clip, report[clip])
    return report

if __name__ == '__main__':
    a = sys.argv[1:]; hi = '--hi' in a; a = [x for x in a if x != '--hi']
    run(a or None, hi)
