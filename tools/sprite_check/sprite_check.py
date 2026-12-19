#!/usr/bin/env python3
"""sprite_check.py - frame quality check for board sprites, sit sheets, lie strips and props (docs/PEOPLE_STANDARD.md, "Sprite frame quality").
Usage: python3 tools/sprite_check/sprite_check.py <files or dirs> [--ref <original sheet>]... [--contact OUT.png] [--json OUT] [--only C1,C3] [-v]
Report only: it never edits art. Exit 1 on any FAIL (WARN lines, from C15: style tripwire and tube limbs, never fail the run). Needs Python 3, numpy, scipy, Pillow.
Every check names the file, row and frame. Thresholds live in sprite_check.json (never loosen them globally); a single frame may be exempted
with a printed reason under "exemptions"."""
import argparse, fnmatch, glob, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAMES = {'C1': 'shrunk copy', 'C2': 'not fully drawn', 'C3': 'cut off', 'C4': 'broken / split', 'C5': 'discoloured', 'C6': 'fuzzy / blurry patch',
         'C7': 'stretched limb', 'C8': 'floating held item', 'C9': 'feet jumping', 'C10': 'outline mismatch', 'C11': 'halo / stray pixels', 'C12': 'copy-paste (frozen) animation', 'C13': 'body build fit', 'C14': 'outfit match across facings', 'C15': 'shape and style match', 'C16': 'garment luminance drift'}
FACING = ['front', 'left', 'right', 'back']
STRUCT8 = np.ones((3, 3), bool)

def load_cfg(path):
    return json.load(open(path or os.path.join(HERE, 'sprite_check.json'), encoding='utf-8'))

def hexrgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)

class Frame:
    def __init__(s, file, r, c, arr, nrows, ncols, cfg):
        s.file, s.r, s.c, s.arr, s.nrows, s.ncols = file, r, c, arr, nrows, ncols
        s.a = arr[..., 3]; s.mask = s.a >= cfg['mask_alpha']; s.area = int(s.mask.sum())
        ys, xs = np.nonzero(s.mask)
        s.bbox = (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1) if s.area else None
        s._norm = None; s.cfg = cfg
    @property
    def key(s): return 'r%dc%d' % (s.r, s.c)
    @property
    def label(s):
        fac = (' (%s)' % FACING[s.r]) if s.nrows == 4 and s.ncols > 1 else ''
        if s.nrows == 1 and s.ncols == 1: return 'single frame'
        return 'row %d%s frame %d [%s]' % (s.r + 1, fac, s.c + 1, s.key)
    @property
    def h(s): return s.bbox[1] - s.bbox[0]
    @property
    def w(s): return s.bbox[3] - s.bbox[2]
    @property
    def fill(s): return s.area / float(max(1, s.h * s.w))
    def norm(s):
        if s._norm is None:
            nw, nh = s.cfg['C1']['norm']; y0, y1, x0, x1 = s.bbox
            m = Image.fromarray((s.mask[y0:y1, x0:x1] * 255).astype(np.uint8)).resize((nw, nh), Image.BILINEAR)
            s._norm = np.asarray(m) > 127
        return s._norm

def grid_for(cfg, name, size):
    for g in cfg['grids']:
        if g.get('match') and not re.search(g['match'], name): continue
        if g.get('size') and list(size) != g['size']: continue
        return g
    return {'cols': 1, 'rows': 1}

def load_frames(path, cfg):
    im = Image.open(path).convert('RGBA'); arr = np.asarray(im); H, W = arr.shape[:2]; g = grid_for(cfg, os.path.basename(path), (W, H))
    cols, rows = g.get('cols', 1), g.get('rows', 1); cw, ch = W // cols, H // rows; fr = []
    for r in range(rows):
        for c in range(cols): fr.append(Frame(path, r, c, arr[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy(), rows, cols, cfg))
    return fr

def stem_state(stem):
    return stem

# ---------------------------------------------------------------- references
def find_refs(path, cfg, world):
    stem = os.path.splitext(os.path.basename(path))[0]; p = stem; found = None
    probe = cfg['refs']['probe']
    while '_' in p or p:
        if any(os.path.exists(os.path.join(world, '%s_%s.webp' % (p, s))) for s in probe): found = p; break
        if '_' not in p: break
        p = p.rsplit('_', 1)[0]
    if not found: return None, []
    me = os.path.realpath(path); out = []
    for st in cfg['refs']['prefer']:
        f = os.path.join(world, '%s_%s.webp' % (found, st))
        if os.path.exists(f) and os.path.realpath(f) != me: out.append(f)
    return found, out[:cfg['refs']['max_files']]

# ---------------------------------------------------------------- colour helpers
def hsv_of(rgb):
    return np.asarray(Image.fromarray(rgb.reshape(-1, 1, 3).astype(np.uint8)).convert('HSV')).reshape(-1, 3).astype(float) / 255.0

def hist_of(frames, cfg):
    """normalised (24,4,4) colour histogram of body pixels (opaque, not outline-dark) + mean S/V"""
    H = np.zeros((24, 4, 4)); n = 0; sS = sV = 0.0
    for f in frames:
        sel = f.a >= 200; rgb = f.arr[..., :3][sel]
        if not len(rgb): continue
        hsv = hsv_of(rgb); keep = hsv[:, 2] > cfg['C5']['dark_v']; hsv = hsv[keep]
        if not len(hsv): continue
        hb = (hsv[:, 0] * 24).astype(int) % 24; sb = np.digitize(hsv[:, 1], [0.15, 0.4, 0.65]); vb = np.digitize(hsv[:, 2], [0.5, 0.7, 0.85]); hb = np.where(sb == 0, 0, hb)
        np.add.at(H, (hb, sb, vb), 1); n += len(hsv); sS += hsv[:, 1].sum(); sV += hsv[:, 2].sum()
    return (H / n if n else H), (sS / n if n else 0), (sV / n if n else 0), n

def dilate_hist(H):
    D = H.copy()
    for ax in range(3):
        for sh in (-1, 1):
            D = np.maximum(D, np.roll(H, sh, axis=ax) if ax == 0 else _shift(H, sh, ax))
    return D
def _shift(H, sh, ax):
    R = np.zeros_like(H); sl_a = [slice(None)] * 3; sl_b = [slice(None)] * 3
    if sh > 0: sl_a[ax] = slice(sh, None); sl_b[ax] = slice(0, -sh)
    else: sl_a[ax] = slice(0, sh); sl_b[ax] = slice(-sh, None)
    R[tuple(sl_a)] = H[tuple(sl_b)]; return R

def edt_in(mask): return ndi.distance_transform_edt(mask)

def outline_stats(f, cfg, ocol):
    """(thickness px, median boundary colour or None). Thickness = how far the dark outline runs inward from each
    boundary pixel (walked along the inward normal); the low percentile is used so dark clothes do not read as a fat outline."""
    if f.area < 50: return None, None
    c = cfg['C10']; d = edt_in(f.mask); rgb = f.arr[..., :3].astype(float); dark = np.linalg.norm(rgb - ocol, axis=2) < c['dark_tol']
    b = f.mask & (d <= 1.0) & (f.a >= 200)
    col = np.median(rgb[b], axis=0) if b.sum() >= 20 else None
    gy, gx = np.gradient(ndi.gaussian_filter(d, 0.8)); ys, xs = np.nonzero(b); n = np.hypot(gy[ys, xs], gx[ys, xs]); ok = n > 0.15
    ys, xs, n = ys[ok], xs[ok], n[ok]
    if len(ys) < 20: return None, col
    dy, dx = gy[ys, xs] / n, gx[ys, xs] / n; alive = np.ones(len(ys), bool); th = np.zeros(len(ys)); H, W = f.mask.shape
    for t in range(c['max_depth']):
        yy = np.clip(np.rint(ys + dy * t).astype(int), 0, H - 1); xx = np.clip(np.rint(xs + dx * t).astype(int), 0, W - 1)
        alive &= dark[yy, xx] & f.mask[yy, xx]; th += alive
    return float(np.percentile(th, c.get('pct', 30))), col

def feret(coords):
    if len(coords) < 3: return 0.0
    c = coords - coords.mean(axis=0); u, s, vt = np.linalg.svd(c, full_matrices=False); p = c @ vt[0]; return float(p.max() - p.min())

def appendages(f, cfg):
    """how far the longest limb (or held item) reaches out from the body core, in px. The core is the figure opened with a
    disk sized to the figure (C7.core_frac of its height), so it works for compact sprites as well as big ones."""
    c = cfg['C7']
    if f.h < 40: return 0.0
    r = int(np.clip(round(c['core_frac'] * f.h), c['core_r'][0], c['core_r'][1])); yy, xx = np.ogrid[-r:r + 1, -r:r + 1]; k = (yy * yy + xx * xx) <= r * r
    core = ndi.binary_opening(f.mask, k); lab, n = ndi.label(core)
    if n == 0: return 0.0
    core = lab == (1 + int(np.argmax(ndi.sum(core, lab, range(1, n + 1))))); d = ndi.distance_transform_edt(~core)
    limbs = f.mask & ~ndi.binary_dilation(core, k); lab, n = ndi.label(limbs, STRUCT8); best = 0.0
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() >= c['min_px']: best = max(best, float(d[m].max()))
    return best

def ref_stats(cfg, rn):
    refH = refS = refV = refD = rS_rng = rV_rng = None; ocol = np.array(cfg['C10']['default_colour'], float); refth = None; ref_max_app = ref_max_h = None
    if rn:
        refH, refS, refV, _ = hist_of(rn, cfg); refD = dilate_hist(refH)
        sv = [hist_of([f], cfg) for f in rn]; sv = [(x[1], x[2]) for x in sv if x[3] >= cfg['C5']['min_px']] or [(refS, refV)]
        rS_rng = (min(x[0] for x in sv), max(x[0] for x in sv)); rV_rng = (min(x[1] for x in sv), max(x[1] for x in sv))
        cols = []
        for f in rn[:80]:
            _, c = outline_stats(f, cfg, ocol)
            if c is not None: cols.append(c)
        if cols: ocol = np.median(np.array(cols), axis=0)
        ths = [outline_stats(f, cfg, ocol)[0] for f in rn[:80]]; ths = [t for t in ths if t]
        refth = float(np.median(ths)) if ths else None
        hs = [f.h for f in rn if f.h > 0]; ref_max_h = max(hs) if hs else None
        apps = [appendages(f, cfg) / float(ref_max_h) for f in rn[:120]] if ref_max_h else []; ref_max_app = max(apps) if apps else None  # reach / standing height
    return refH, refS, refV, refD, rS_rng, rV_rng, ocol, refth, ref_max_app, ref_max_h

# ---------------------------------------------------------------- C14 / C15 helpers (outfit and style match against the character's own original sheets)
def _disk(r):
    yy, xx = np.ogrid[-r:r + 1, -r:r + 1]; return (yy * yy + xx * xx) <= r * r
def _bins(rgb):
    hsv = hsv_of(rgb); hb = (hsv[:, 0] * 24).astype(int) % 24; sb = np.digitize(hsv[:, 1], [0.15, 0.4, 0.65]); vb = np.digitize(hsv[:, 2], [0.5, 0.7, 0.85]); return np.where(sb == 0, 0, hb), sb, vb
def _band(f, refh, lo, hi):
    yb = f.bbox[1]; return max(0, int(round(yb - hi * refh))), max(0, int(round(yb - lo * refh)))
def garment_palette(rframes, refh, c):
    """the colours of the original's garment: interior colours of the hip-to-knee band (c['garment_band'], fractions of standing height above the feet) that hold at least c['garment_share'] of it"""
    cnt = np.zeros((24, 4, 4))
    for f in rframes:
        y0, y1 = _band(f, refh, *c['garment_band']); sel = ndi.binary_erosion(f.mask, iterations=2)[y0:y1]; rgb = f.arr[y0:y1][..., :3][sel]
        if len(rgb): hb, sb, vb = _bins(rgb); np.add.at(cnt, (hb, sb, vb), 1)
    if cnt.sum() == 0: return None
    return dilate_hist((cnt / cnt.sum() >= c['garment_share']).astype(float)) > 0
def garment_cov(f, refh, pal, c):
    """share of the lower-body band (c['band']) that is in the garment colours"""
    y0, y1 = _band(f, refh, *c['band']); sel = ndi.binary_erosion(f.mask, iterations=2)[y0:y1]; rgb = f.arr[y0:y1][..., :3][sel]
    if len(rgb) < c['min_cov_px']: return None
    hb, sb, vb = _bins(rgb); return float(pal[hb, sb, vb].mean())
def garment_hem(f, refh, pal, c):
    """how far above the feet the lowest row of garment colour ends, as a fraction of the original's standing height"""
    H, W_ = f.mask.shape; hb, sb, vb = _bins(f.arr[..., :3].reshape(-1, 3)); ing = pal[hb, sb, vb].reshape(H, W_) & ndi.binary_erosion(f.mask, iterations=2)
    ys = np.nonzero(ing.sum(1) >= c['hem_minpx'])[0]
    return None if not len(ys) else (f.bbox[1] - (ys.max() + 1)) / float(refh)
def style_measure(f, c):
    """(outline weight in px, share of the 5 most common exact colours, dark share) of one frame. Outline weight = median thickness of the thin dark lines (dark pixels that are not part of a big dark area such as hair or a black coat)"""
    m = f.mask; v = f.arr[..., :3].max(axis=2) / 255.0; dark = m & (v < c['dark_v']); thick = ndi.binary_opening(dark, _disk(3)); df = float(thick.sum()) / float(max(1, m.sum()))
    ol = dark & ~ndi.binary_dilation(thick, _disk(1)); d = ndi.distance_transform_edt(ol); rid = (d >= ndi.maximum_filter(d, size=3)) & ol; t = 2 * d[rid]
    th = float(np.median(t)) if len(t) >= c['min_ridge'] else None
    rgb = f.arr[..., :3][ndi.binary_erosion(m, iterations=2)].astype(np.int64); code = rgb[:, 0] * 65536 + rgb[:, 1] * 256 + rgb[:, 2]
    _, cnt = np.unique(code, return_counts=True); top5 = float(np.sort(cnt)[::-1][:5].sum()) / float(max(1, len(code)))
    return th, top5, df
def style_rows(frames, c):
    """per facing row: (outline weight, flat-fill share, dark share, frame count), medians over the row"""
    rows = {}
    for f in frames:
        if f.area >= c['min_area']: rows.setdefault(f.r, []).append(style_measure(f, c))
    out = {}
    for r, v in rows.items():
        th = [x[0] for x in v if x[0]]; out[r] = (float(np.median(th)) if th else None, float(np.median([x[1] for x in v])), float(np.median([x[2] for x in v])), len(v))
    return out

def tube_limbs(arr, hh, t):
    """C15 tube-limb signal (Erik, Dec 16, 2026): measure each upper-body arm of one frame along its own long axis and return the ones that look like
    a stiff tube: near-constant width (cv), no taper toward the wrist, no bend at the elbow and ruler-straight edges, all four at once.
    arr = RGBA cell, hh = the standing height (tallest figure on the sheet or the character's original sheets). Returns a list of dicts (one per flagged arm), most tube-like first."""
    m = arr[..., 3] > t['alpha']
    if m.sum() < 300: return []
    fy = np.nonzero(m)[0]; ftop, fbot = int(fy.min()), int(fy.max()); fh = max(1, fbot - ftop)
    rad = int(max(t['rad_min'], min(t['rad_max'], int(t['rad_frac'] * hh))))
    core = ndi.binary_opening(m, structure=_disk(rad), iterations=t['open_iter'])
    core = ndi.binary_dilation(core, iterations=2); near = ndi.binary_dilation(core, iterations=2)
    cys, cxs = np.nonzero(core); cxc = float(cxs.mean()) if len(cxs) else arr.shape[1] / 2.0
    lab, n = ndi.label(m & ~core); out = []; nb = 10; mid = slice(2, nb - 1)          # 10 bins along the arm; bins 3-9 only (skip the fist/tip and the root)
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < t['min_px']: continue
        P = np.stack([xs, ys], 1).astype(float); mu = P.mean(0); _, _, Vt = np.linalg.svd(P - mu, full_matrices=False)
        tt = (P - mu) @ Vt[0]; ss = (P - mu) @ Vt[1]; L = float(tt.max() - tt.min())
        if L < t['min_len'] * hh: continue
        if ys.max() >= fbot - 0.08 * hh: continue                                       # reaches the feet line: a leg or coat hem (straight on purpose)
        if (ys.mean() - (fbot - hh)) / hh >= t['max_centre']: continue                    # lower body (measured on a standing figure of the sheet's height, so a kneel or sit counts as low)
        if L >= t['max_len'] * hh: continue
        if (ys.min() - ftop) <= t['head_top'] * hh and abs(xs.mean() - cxc) <= t['head_xoff'] * hh: continue   # head, hat or hair on the body's centre line
        tb = tt[near[ys, xs]]; base_hi = (tb.mean() > 0) if len(tb) else True
        e = np.linspace(tt.min(), tt.max(), nb + 1); w = np.full(nb, np.nan); c = w.copy(); lo = w.copy(); hi = w.copy()
        for k in range(nb):
            sel = (tt >= e[k]) & (tt < e[k + 1])
            if sel.sum() < 4: continue
            lo[k], hi[k] = ss[sel].min(), ss[sel].max(); w[k] = hi[k] - lo[k] + 1; c[k] = (hi[k] + lo[k]) / 2
        wm = w[mid]
        if (~np.isnan(wm)).sum() < 4: continue
        mw = float(np.nanmean(wm))
        if mw < t['min_width'] * hh or L / mw < t['min_aspect']: continue                 # thin held items (swords, batons, straps) and stubby lumps
        cv = float(np.nanstd(wm) / mw)
        wb, wt = (np.nanmean(w[nb - 4:nb - 1]), np.nanmean(w[2:5])) if base_hi else (np.nanmean(w[2:5]), np.nanmean(w[nb - 4:nb - 1]))
        taper = float((wb - wt) / mw); tc = (e[:-1] + e[1:]) / 2
        def resid(v):
            q = ~np.isnan(v[mid]); x = tc[mid][q]; y = v[mid][q]; A = np.polyfit(x, y, 1); return float(np.sqrt(np.mean((np.polyval(A, x) - y) ** 2)))
        bend = resid(c) / L; edge = (resid(lo) + resid(hi)) / 2 / mw
        if cv < t['cv'] and abs(taper) < t['taper'] and bend < t['bend'] and edge < t['edge']:
            out.append(dict(x=int(xs.mean()), y=int(ys.mean()), length=int(round(L)), width=round(mw, 1), cv=cv, taper=taper, bend=bend, edge=edge))
    return sorted(out, key=lambda d: d['cv'] + d['edge'])

# ---------------------------------------------------------------- the checker
_BBMOD = None
def _bb():
    """tools/body_builds/measure.py (the one measurement shared with the move scripts)"""
    global _BBMOD
    if _BBMOD is None:
        import importlib.util
        spec = importlib.util.spec_from_file_location('body_builds_measure', os.path.join(WT, 'tools', 'body_builds', 'measure.py'))
        _BBMOD = importlib.util.module_from_spec(spec); spec.loader.exec_module(_BBMOD)
    return _BBMOD

class Checker:
    def __init__(s, cfg, world, refpaths):
        s.cfg, s.world, s.refpaths, s.out = cfg, world, refpaths, []; s.warns = []
        s.cache = {}
    def exempt(s, path, fr, chk):
        base = os.path.basename(path)
        for e in s.cfg.get('exemptions', []):
            if e['check'] not in (chk, '*'): continue
            if not (fnmatch.fnmatch(base, e['file']) or fnmatch.fnmatch(path, e['file'])): continue
            fk = e.get('frame', '*')
            if fk == '*' or fk == fr.key or fk == 'row%d' % (fr.r + 1) or (isinstance(fk, list) and fr.key in fk): return e['reason']
        return None
    def add(s, fr, chk, msg, ref=None, ref_label=None):
        why = s.exempt(fr.file, fr, chk)
        if ref is None and getattr(s, 'cur_ref', None):
            same = [g for g in s.cur_ref if g.area > 0 and g.r == fr.r and g.nrows == fr.nrows and g.c == min(fr.c, 0 + g.ncols - 1)]
            if not same and fr.nrows == 1: same = [g for g in s.cur_ref if g.area > 0 and g.nrows == 1 and g.c == min(fr.c, g.ncols - 1)]
            if same: ref = same[0].arr; ref_label = 'original %s %s' % (os.path.basename(same[0].file), same[0].key)
        s.out.append({'file': fr.file, 'frame': fr, 'check': chk, 'msg': msg, 'exempt': why, 'ref': ref, 'ref_label': ref_label})

    def c16(s, path, frames, rpaths, info):
        """C16 garment luminance drift (Issue #20): a downed/other pose whose dark garment is clearly lighter (faded grey) than the
        same garment on the character's standing reference fails. Only runs when a standing reference is available."""
        c = s.cfg.get('C16')
        if not c: return
        if not re.search(c['files'], os.path.basename(path)): info.append('C16 skipped: only checked on %s' % c['files']); return
        refs = [p for p in rpaths if not re.search(r'_(hurt|down|lie|kn|kneel)\.webp$', os.path.basename(p))] or list(rpaths)
        rl = []
        for p in refs:
            a = np.asarray(Image.open(p).convert('RGBA'))
            # multi-frame sheets: measure the whole sheet's opaque pixels
            g = garment_luminance(a, c)
            if g: rl.append((g[0], os.path.basename(p)))
        if not rl: info.append('C16 skipped: no measurable dark garment on the reference'); return
        refL, refn = min(rl)
        for f in frames:
            if f.area <= 0: continue
            g = garment_luminance(f.arr, c)
            if not g: continue
            d = g[0] - refL
            if d > c['dL_fail']:
                s.add(f, 'C16', 'dark garment is faded/lighter than the standing reference %s: garment L* %.1f vs %.1f (+%.1f, limit +%.1f). Match the standing coat/trouser colour (e.g. jet-black gakuran, not faded charcoal)' % (refn, g[0], refL, d, c['dL_fail']))

    def warn(s, fr, chk, msg):
        """a WARN is printed (and written to --json with level WARN) but never fails the run (C15 tripwire)"""
        if s.exempt(fr.file, fr, chk): return
        s.warns.append({'file': fr.file, 'frame': fr, 'check': chk, 'msg': msg})
    def ref_frames(s, path):
        if s.refpaths: paths, found = s.refpaths, 'given --ref'
        else: found, paths = find_refs(path, s.cfg, s.world)
        key = tuple(paths)
        if key not in s.cache:
            fr = []
            for p in paths: fr += load_frames(p, s.cfg)
            s.cache[key] = fr
        return found, paths, s.cache[key]

    def run_file(s, path, only):
        if only and only <= {'C13'}:                       # C13 alone needs no reference sheet: skip the slow reference statistics
            info = []; s.cur_ref = None; s.c13(path, load_frames(path, s.cfg), info); return info
        if only and only <= {'C13', 'C14', 'C15'}:         # C14/C15 need the original sheets but not the colour/outline/stretch statistics: skip those
            info = []; frames = load_frames(path, s.cfg); found, rpaths, ref = s.ref_frames(path); s.cur_ref = ref; rn = [f for f in ref if f.area > 0]
            if 'C13' in only: s.c13(path, frames, info)
            if 'C14' in only and rn and s.cfg.get('_kind') != 'prop': s.c14(path, frames, rpaths, info)
            if 'C15' in only and s.cfg.get('_kind') != 'prop': s.c15(path, frames, rn, rpaths, info)   # the tube-limb signal needs no original sheet
            return info
        cfg = s.cfg; frames = load_frames(path, cfg); found, rpaths, ref = s.ref_frames(path)
        s.cur_ref = ref; rn = [f for f in ref if f.area > 0]; live = [f for f in frames if f.area > 0]
        grid = frames[0].nrows * frames[0].ncols > 1
        info = []; allowed_note = set()
        figure = bool(rn) or frames[0].nrows >= 4 or cfg.get('_kind') == 'figure'
        if cfg.get('_kind') == 'prop': figure = False
        if not figure: info.append('treated as a PROP (no original sheet, not a 4-row sheet): C3 only flags soft edges (smoke/glow) cut off, C4 only flags a seam, C6/C9/C10 are skipped (use --kind figure to force the full check)')
        if not rn: info.append('no reference sheet found (use --ref): colour, outline and stretch checks are skipped')
        # ref statistics
        ck = ('stats', tuple(rpaths) if rpaths else ('none',))
        if ck not in s.cache: s.cache[ck] = ref_stats(cfg, rn)
        refH, refS, refV, refD, rS_rng, rV_rng, ocol, refth, ref_max_app, ref_max_h = s.cache[ck]
        want = lambda c: (not only) or c in only
        # ---- per frame
        rows = {}
        for f in frames: rows.setdefault(f.r, []).append(f)
        med_area = {r: (float(np.median([x.area for x in v if x.area > 0])) if any(x.area > 0 for x in v) else 0) for r, v in rows.items()}
        # C1 candidate stack
        if want('C1') and live:
            cand = [(f, 'this sheet') for f in live] + [(f, os.path.basename(f.file)) for f in rn]
            cm = [c[0].norm().ravel() for c in cand]; cf = [c[0].norm()[:, ::-1].ravel() for c in cand]
            M = np.array(cm + cf, float); sums = M.sum(1)
        for f in frames:
            if f.area == 0:
                if want('C2'): s.add(f, 'C2', 'blank frame (nothing drawn in this cell)'); 
                continue
            y0, y1, x0, x1 = f.bbox; hh, ww = f.a.shape
            # C1 shrunk copy
            c1_skip = next((sr for sr in cfg['C1'].get('skip_rows', []) if fnmatch.fnmatch(os.path.basename(path), sr['file']) and (f.r + 1) in sr['rows']), None)
            if c1_skip: allowed_note.add('C1: rows %s not checked on %s (%s)' % (c1_skip['rows'], c1_skip['file'], c1_skip['reason']))
            if want('C1') and f.area >= cfg['C1']['min_area'] and not c1_skip:
                v = f.norm().ravel().astype(float); inter = M @ v; iou = inter / np.maximum(1, sums + v.sum() - inter); best = None
                for i in np.argsort(-iou)[:12]:
                    g, where = cand[i % len(cand)]
                    if g is f: continue
                    scale = (f.area / float(max(1, g.area))) ** 0.5
                    if iou[i] >= cfg['C1']['iou_min'] and scale <= cfg['C1']['scale_max'] and not (f.fill > cfg['C1']['rect_fill'] and g.fill > cfg['C1']['rect_fill']):
                        best = (g, where, iou[i], scale); break
                if best:
                    g, where, i_, sc = best
                    s.add(f, 'C1', 'shrunk copy of %s %s (silhouette IoU %.2f, scale %.2f): a scaled-down figure is not a new pose' % (where, g.label, i_, sc), ref=g.arr, ref_label='%s %s' % (where, g.key))
            # C2 holes / emptier
            if want('C2'):
                if med_area[f.r] > 0 and f.area < cfg['C2']['empty_frac'] * med_area[f.r] and len(rows[f.r]) >= 3:
                    s.add(f, 'C2', 'frame is much emptier than its row-mates (%d px vs row median %d)' % (f.area, med_area[f.r]))
                filled = ndi.binary_fill_holes(f.mask); holes = filled & ~f.mask; lab, n = ndi.label(holes); small = 0; cnt = 0
                vmax = f.arr[..., :3].max(axis=2)
                for i in range(1, n + 1):
                    hm = lab == i; a_ = int(hm.sum())
                    if a_ > cfg['C2']['hole_area_max']: continue
                    ring = ndi.binary_dilation(hm, iterations=2) & f.mask
                    ink = float((vmax[ring] < cfg['C10']['boundary_vmax']).mean()) if ring.any() else 1.0
                    if ink < cfg['C2']['ink_min']: small += a_; cnt += 1
                if figure:
                    cut = straight_cut(f, cfg)
                    if cut: s.add(f, 'C2', cut)
                if small >= cfg['C2']['hole_px']: s.add(f, 'C2', '%d transparent hole pixels inside the figure (%d holes): body parts not fully drawn' % (small, cnt))
            # C3 cut off
            if want('C3'):
                m_ = cfg['C3']['margin']; sel = f.a >= cfg['C3']['edge_alpha']; edges = {'top': sel[:m_].sum(), 'bottom': sel[-m_:].sum(), 'left': sel[:, :m_].sum(), 'right': sel[:, -m_:].sum()}
                bad = {k: int(v_) for k, v_ in edges.items() if v_ >= cfg['C3']['min_px']}
                if not figure:
                    pr = cfg['C3']['prop']; rowsel = {'top': f.a[0], 'bottom': f.a[-1], 'left': f.a[:, 0], 'right': f.a[:, -1]}; nb = {}
                    for k, v_ in bad.items():
                        e_ = rowsel[k][rowsel[k] >= cfg['C3']['edge_alpha']]
                        if v_ >= pr['min_px'] and (e_ < 235).mean() >= pr['soft_frac'] and e_.mean() >= pr['min_mean_alpha']: nb[k] = v_
                    bad = nb
                for al in cfg['C3'].get('allow', []):
                    if fnmatch.fnmatch(os.path.basename(path), al['file']):
                        for e_ in al['edges']:
                            if e_ in bad: del bad[e_]; allowed_note.add('C3: %s edge allowed on %s (%s)' % (e_, al['file'], al['reason']))
                if bad: s.add(f, 'C3', 'cut off: opaque pixels touch the %s edge (%s)' % (' and '.join(bad), ', '.join('%s %d px' % kv for kv in bad.items())))
            # C4 split
            if want('C4') and not figure:
                sm = seam(f, cfg)
                if sm: s.add(f, 'C4', sm)
            if want('C4') and figure:
                lab, n = ndi.label(f.mask, STRUCT8); areas = sorted([int((lab == i).sum()) for i in range(1, n + 1)], reverse=True)
                big = [a_ for a_ in areas if a_ >= cfg['C4']['piece_min_px'] and a_ >= cfg['C4']['piece_min_frac'] * f.area]
                if len(big) >= 2: s.add(f, 'C4', 'split into %d separate pieces (areas %s): a seam or gap runs through the figure' % (len(big), big))
            # C6 fuzzy
            if want('C6') and figure:
                er = ndi.binary_erosion(f.mask, iterations=cfg['C6']['inner']); semi = int((er & (f.a < cfg['C6']['semi_alpha']) & (f.arr[..., :3].max(axis=2) >= cfg['C6']['shadow_vmax'])).sum())
                if semi >= cfg['C6']['semi_px']: s.add(f, 'C6', '%d soft / semi-transparent pixels inside the figure (fuzzy patch; the art style is crisp)' % semi)
            # C11 halos and specks
            if want('C11'):
                vis = f.arr[..., :3].max(axis=2) >= cfg['C11']['shadow_vmax']; lab0, n0 = ndi.label(f.mask, STRUCT8)
                if n0: sizes = ndi.sum(f.mask, lab0, range(1, n0 + 1)); body = lab0 == (1 + int(np.argmax(sizes)))
                else: body = f.mask
                dist_out = ndi.distance_transform_edt(~body); low = (f.a >= cfg['C11']['lo_alpha']) & ~f.mask & vis; halo = int((low & (dist_out > cfg['C11']['halo_dist'])).sum())
                lab, n = ndi.label((f.a >= cfg['C11']['lo_alpha']) & vis, STRUCT8); specks = 0
                for i in range(1, n + 1):
                    cm_ = lab == i
                    if cm_.sum() <= cfg['C11']['speck_px'] and not (cm_ & body).any() and dist_out[cm_].min() > cfg['C11']['speck_dist']: specks += 1
                hp = cfg['C11']['halo_px'] * (1 if figure else cfg['C11']['prop_halo_mult'])
                if halo >= hp or (figure and specks >= cfg['C11']['speck_n']): s.add(f, 'C11', 'semi-transparent halo (%d px away from the figure) / %d isolated specks' % (halo, specks))
            # C5 colour
            if want('C5') and refH is not None:
                H, mS, mV, n = hist_of([f], cfg)
                if n >= cfg['C5']['min_px']:
                    foreign = float(H[refD < cfg['C5']['ref_floor']].sum())
                    if foreign > cfg['C5']['foreign_max']: s.add(f, 'C5', '%d%% of the body colour is not in the character\'s original sheet (hue shift / new colours)' % (foreign * 100))
                    elif not (rS_rng[0] - cfg['C5']['dS'] <= mS <= rS_rng[1] + cfg['C5']['dS']) or not (rV_rng[0] - cfg['C5']['dV'] <= mV <= rV_rng[1] + cfg['C5']['dV']): s.add(f, 'C5', 'saturation/brightness off the original sheet (S %.2f, original frames %.2f-%.2f; V %.2f, original %.2f-%.2f)' % (mS, rS_rng[0], rS_rng[1], mV, rV_rng[0], rV_rng[1]))
            # C10 outline
            if want('C10') and figure and f.area >= cfg['C10']['min_area']:
                th, col = outline_stats(f, cfg, ocol)
                if col is not None and np.linalg.norm(col - ocol) > cfg['C10']['dcol']: s.add(f, 'C10', 'outline colour %s differs from the source outline %s' % (tuple(int(x) for x in col), tuple(int(x) for x in ocol)))
                elif th is not None:
                    if refth: lo, hi = refth * cfg['C10']['ratio'][0], refth * cfg['C10']['ratio'][1]; lo = min(lo, refth - cfg['C10']['abs_tol']) if frames[0].nrows > 1 else min(lo, refth * cfg['C10']['strip_lo'])
                    else: lo, hi = cfg['C10']['default_thick']
                    gl, gh = cfg['C10']['game_thick']
                    if th and not (lo <= th <= hi) and not (gl <= th <= gh): s.add(f, 'C10', 'outline %.1f px thick, the source sheet is %s px' % (th, ('%.1f (allowed %.1f-%.1f)' % (refth, lo, hi)) if refth else ('%s-%s' % (lo, hi))))
            # C7 stretched limbs
            if want('C7') and ref_max_app is not None and not re.search(cfg['C7']['skip_files'], os.path.basename(path)):
                app = appendages(f, cfg); ch_ = float(ref_max_h or f.h); ratio = app / ch_
                allow = max(cfg['C7']['limb_floor'], ref_max_app * cfg['C7']['app_ratio'] + cfg['C7']['app_pad_frac'])
                if ratio > allow: s.add(f, 'C7', 'a limb reaches %d px out from the body = %.2f of the character height (%d px); allowed %.2f (originals reach %.2f): stretched arm/leg' % (app, ratio, ch_, allow, ref_max_app))
                elif ref_max_h and f.h > ref_max_h * cfg['C7']['h_ratio'] + cfg['C7']['h_pad']: s.add(f, 'C7', 'figure is %d px tall, the tallest original frame is %d px: stretched body/legs' % (f.h, ref_max_h))
        # ---- row checks
        for r, v in rows.items():
            lv = [f for f in v if f.area > 0]
            if len(lv) < 2 or not grid: continue
            if want('C9') and figure and not re.search(cfg['C9']['skip_states'], os.path.basename(path)):
                bt = [f.bbox[1] for f in lv]; med = float(np.median(bt)); tol9 = cfg['C9']['tol']
                for st in cfg['C9'].get('state_tol', []):
                    if re.search(st['match'], os.path.basename(path)): tol9 = st['tol']; allowed_note.add('C9: tolerance %d px on %s (%s)' % (tol9, st['match'], st['reason']))
                if max(bt) - min(bt) > tol9:
                    for f in lv:
                        if abs(f.bbox[1] - med) > tol9 / 2.0: s.add(f, 'C9', 'feet jump: baseline at y=%d, the rest of the row is at y=%d (tolerance %d px)' % (f.bbox[1], med, tol9))
            if want('C12') and len(lv) >= 3 and not re.search(cfg['C12']['skip_states'], os.path.basename(path)):
                same = []
                for a_, b_ in zip(v, v[1:]):
                    if a_.area == 0 or b_.area == 0: continue
                    u = a_.mask | b_.mask; d = (np.abs(a_.arr.astype(int) - b_.arr.astype(int)).max(axis=2) > cfg['C12']['px_diff']) & u
                    if d.sum() / float(max(1, u.sum())) <= cfg['C12']['ident_max']: same.append((a_, b_))
                if len(same) >= cfg['C12']['frozen_frac'] * (len(v) - 1):
                    for a_, b_ in same: s.add(b_, 'C12', 'identical to the previous frame (frame %d): the row looks frozen (%d of %d steps unchanged)' % (a_.c + 1, len(same), len(v) - 1), ref=a_.arr, ref_label='previous frame')
        # ---- C8 floating held item (declared items only)
        if want('C8'):
            base = os.path.basename(path)
            for it in cfg.get('items', []):
                if not fnmatch.fnmatch(base, it['file']): continue
                col = hexrgb(it['color']); tol = it.get('tol', 36); skin = hexrgb(it['skin']); stol = it.get('skin_tol', 34)
                for f in live:
                    rgb = f.arr[..., :3].astype(float); item = (np.linalg.norm(rgb - col, axis=2) < tol) & f.mask
                    lab_i, n_i = ndi.label(item, STRUCT8)
                    if n_i == 0: continue
                    item = lab_i == (1 + int(np.argmax(ndi.sum(item, lab_i, range(1, n_i + 1)))))  # the held item = the biggest blob of its colour
                    if item.sum() < it.get('min_px', 30): continue
                    hand = (np.linalg.norm(rgb - skin, axis=2) < stol) & f.mask
                    # skin of the head is not a hand: drop the top part of the figure
                    y0, y1 = f.bbox[0], f.bbox[1]; hand[:int(y0 + (y1 - y0) * it.get('head_frac', 0.22))] = False
                    near = ndi.binary_dilation(item, iterations=it.get('touch', 3)); touch = int((near & hand).sum())
                    if touch < it.get('touch_px', 4): s.add(f, 'C8', 'held item (%s) does not touch a hand or arm (only %d hand px within %d px of it): it floats' % (it['name'], touch, it.get('touch', 3)))
        # ---- C13 body build fit (tools/body_builds; Erik, Dec 15, 2026, t2540u-t2542u)
        if want('C13'): s.c13(path, frames, info)
        # ---- C14 outfit match across facings, C15 shape and style match (Erik, Dec 16, 2026; docs/PEOPLE_STANDARD.md items 8-9)
        if want('C14') and figure and rn: s.c14(path, frames, rpaths, info)
        if want('C15') and figure: s.c15(path, frames, rn, rpaths, info)
        if want('C16') and rn: s.c16(path, frames, rpaths, info)                      # the tube-limb signal needs no original sheet
        info += sorted(allowed_note)
        return info

    def c13(s, path, frames, info):
        """an enemy STAND sheet (idle, else walk, else run) must carry a build in tools/body_builds/builds.json and fit it"""
        c = s.cfg.get('C13', {}); bb = _bb()
        art, st = bb.art_of(path)
        if st is None or frames[0].nrows != 4 or frames[0].arr.shape[:2] != (bb.CH, bb.CW): return
        sp, sst = bb.stand_path(art, s.world, also=[os.path.dirname(os.path.abspath(path))])
        if sst and sst != st: return                      # not the stand sheet of this person (its idle sheet is measured instead)
        if 'builds' not in s.cache: s.cache['builds'] = bb.load_builds(c.get('builds') and os.path.join(WT, c['builds']))
        B = s.cache['builds']; tid, t = bb.lookup(B, art)
        if not t:
            if re.match(c.get('enemy_re', '^$'), art) and not re.match(c.get('not_enemy_re', '^$'), art):
                s.add(frames[0], 'C13', 'no build tag: enemy %s is not in tools/body_builds/builds.json; tag it Student / Adult / Heavy / Giant and fit that build (a new build needs Erik\'s OK)' % art)
            return
        if t.get('role') == 'reference': return
        m = bb.measure_sheet(path, t['draw_k'])
        if not m: s.add(frames[0], 'C13', 'stand frame could not be measured (empty front frame 0)'); return
        info.append('C13 %s = %s (%s): height %.1f, body width %.1f, feet gap %.1f game px at k %g' % (art, B['builds'][t['build']]['name'], t.get('role'), m['height_px'], m['body_width_px'], m['feet_gap_px'], t['draw_k']))
        byrc = {(f.r, f.c): f for f in frames}
        for row, msg in bb.fit(m, B['builds'][t['build']], B['check_rule']): s.add(byrc[(row, 0)], 'C13', msg)

    def c14(s, path, frames, rpaths, info):
        """OUTFIT MATCH: on an upright 4-row sheet, a facing row whose frames lose the character's own garment (long coat -> short flap over bare legs) vs the same facing of the original stand sheet"""
        c = s.cfg['C14']
        if frames[0].nrows != 4 or frames[0].ncols < 4: return
        stand = [p for p in rpaths if re.search(r'_(idle|walk|run)\.webp$', p)][:c['max_ref_sheets']] or (list(s.refpaths)[:c['max_ref_sheets']] if s.refpaths else [])
        if not stand: info.append('C14 skipped: no upright original (idle/walk/run sheet) to compare the outfit with (pass --ref <stand sheet>)'); return
        ck = ('c14', tuple(stand))
        if ck not in s.cache:
            rf = []
            for p in stand: rf += [f for f in load_frames(p, s.cfg) if f.area > 0]
            val = None
            if rf and rf[0].nrows == 4 and any(f.r == 0 for f in rf):
                refh = float(np.median([f.h for f in rf if f.r == 0])); st = {}
                for r in range(4):
                    rr = [f for f in rf if f.r == r]
                    if not rr: st = None; break
                    pal = garment_palette(rr, refh, c)
                    if pal is None: st = None; break
                    cv = [x for x in (garment_cov(f, refh, pal, c) for f in rr) if x is not None]; hm = [x for x in (garment_hem(f, refh, pal, c) for f in rr) if x is not None]
                    if not cv: st = None; break
                    st[r] = (pal, min(cv), max(hm) if hm else None, float(np.median(cv)))
                if st: val = (refh, st)
            s.cache[ck] = val
        if not s.cache[ck]: info.append('C14 skipped: no usable upright reference (idle/walk/run) with a garment'); return
        refh, st = s.cache[ck]
        for r in range(4):
            pal, rcov, rhem, rmed = st[r]; ev = []
            for f in frames:
                if f.r != r or f.area == 0 or f.h / refh < c['upright_min']: continue
                cv = garment_cov(f, refh, pal, c); hm = garment_hem(f, refh, pal, c)
                if cv is None or hm is None or rhem is None: continue
                ev.append((f, rmed - cv, hm - rhem, cv))
            if len(ev) < c['min_frames']: continue
            bad = [x for x in ev if x[1] >= c['cov_drop'] and x[2] >= c['hem_rise']]
            if len(bad) >= c['row_frac'] * len(ev):
                for f, dr, hr, cv in bad:
                    s.add(f, 'C14', 'the %s facing loses the outfit: the garment colours cover %.0f%% of the lower body (original median %.0f%%, down %.0f points) and its hem ends %.0f%% of the standing height higher than the original (limits: down %.0f points AND up %.0f%%; %d of %d upright frames of this row)' % (FACING[r], 100 * cv, 100 * rmed, 100 * dr, 100 * hr, 100 * c['cov_drop'], 100 * c['hem_rise'], len(bad), len(ev)))

    def c15_tube(s, path, frames, rn, info):
        """C15 tube-limb signal (WARN only, never a FAIL; Erik, Dec 16, 2026): 4-row sheets only (lie strips and single images are skipped).
        Sizes and the upper-body cut are measured against the standing height: the tallest figure on this sheet or on the character's
        original 4-row sheets, so a kneel or sit sheet is judged against the character standing (its arms then count as low)."""
        t = s.cfg['C15'].get('tube')
        if not t or not frames or frames[0].nrows != 4: return
        hs = [f.h for f in frames if f.area >= 300] + [g.h for g in (rn or []) if g.nrows == 4 and g.area >= 300]
        if not hs: return
        hh = max(hs)
        for f in frames:
            if f.area < 300: continue
            hit = tube_limbs(f.arr, hh, t)
            if not hit: continue
            d = hit[0]; more = (' (+%d more arm%s like it)' % (len(hit) - 1, 's' if len(hit) > 2 else '')) if len(hit) > 1 else ''
            s.warn(f, 'C15', 'tube limb: uniform thickness/no taper. Arm at x%d y%d, %d px long, %.0f px wide%s: width variation (cv) %.3f (tube below %.3f), taper %+.3f (tube within +/-%.2f), elbow bend %.4f (tube below %.4f), edge wobble %.3f (tube below %.3f). Check by eye at 3x against the same arm on the original sheet' % (d['x'], d['y'], d['length'], d['width'], more, d['cv'], t['cv'], d['taper'], t['taper'], d['bend'], t['bend'], d['edge'], t['edge']))

    def c15(s, path, frames, rn, rpaths, info):
        """STYLE MATCH (WARN only, never a FAIL): a facing row drawn with a heavier outline AND flatter fills than the character's own original sheets (the procedural tube-limb look)"""
        c = s.cfg['C15']; live = [f for f in frames if f.area >= c['min_area']]
        s.c15_tube(path, frames, rn, info)
        if not live or not rn: return
        ck = ('c15', tuple(rpaths) if rpaths else ('given',))
        if ck not in s.cache: s.cache[ck] = style_rows(rn, c)
        a = s.cache[ck]; pooled = [x[0] for x in a.values() if x[0]]
        if not pooled: info.append('C15 skipped: the original sheets have no measurable outline (all-dark outfit)'); return
        b = style_rows(frames, c)
        for r, (th, t5, df, k) in sorted(b.items()):
            if th is None or k < c['min_frames']: continue
            if r in a and a[r][0] and a[r][3] >= c['ref_row_min']: rth, rt5, rdf = a[r][0], a[r][1], a[r][2]; rl = 'the same facing of the original'
            else: rth = float(np.median(pooled)); rt5 = float(np.median([x[1] for x in a.values()])); rdf = float(np.median([x[2] for x in a.values()])); rl = 'the original sheets (all facings)'
            if max(df, rdf) >= c['dark_max']: continue          # mostly black clothes/hair: the thin outline cannot be measured, so the check does not judge it
            ro, rf_ = th / rth, t5 / max(rt5, 1e-6)
            if ro >= c['outline_ratio'] and rf_ >= c['flat_ratio']:
                for f in frames:
                    if f.r == r and f.area >= c['min_area']:
                        s.warn(f, 'C15', 'possible tube limbs/flat fill: check limb thickness, stray lumps and discs by eye against the original. The %s facing has an outline %.2fx as heavy as %s (%.1f vs %.1f px, tripwire %.2fx) AND fills %.2fx as flat (share of the 5 commonest colours, tripwire %.1fx)' % (FACING[r] if frames[0].nrows == 4 else 'strip', ro, rl, th, rth, c['outline_ratio'], rf_, c['flat_ratio']))

def straight_cut(f, cfg):
    """a long perfectly straight, un-outlined edge on the figure = a part was cut off with a hard line (e.g. a forearm sliced at the shoulder)"""
    L = cfg['C2']['cut_len']; er = ndi.binary_erosion(f.mask, iterations=1); b = f.mask & ~er
    ink = f.arr[..., :3].max(axis=2) < cfg['C10']['boundary_vmax']; bright = b & ~ink
    best = (0, None); bright = bright.copy(); bright[:2] = bright[-2:] = False; bright[:, :2] = bright[:, -2:] = False
    for ax, nm in ((0, 'vertical'), (1, 'horizontal')):
        m = bright if ax == 0 else bright.T
        for x in range(m.shape[1]):
            col = m[:, x]
            if col.sum() < L: continue
            ys = np.nonzero(col)[0]; run = 1; top = ys[0]
            for a_, b_ in zip(ys, ys[1:]):
                run = run + 1 if b_ == a_ + 1 else 1
                if run > best[0]: best = (run, (nm, x, int(b_ - run + 1) if run > 1 else int(b_)))
    if best[0] >= L:
        nm, x, y = best[1]
        return 'a %d px straight %s cut edge with no outline at %s %d (a body part or item was sliced off by a hard line)' % (best[0], nm, 'x' if nm == 'vertical' else 'y', x)
    return None

def seam(f, cfg):
    """prop seam: a thin empty line (<= gap_max px) running right across the object, with two aligned halves of real size"""
    c = cfg['C4']['prop']; y0, y1, x0, x1 = f.bbox; m = f.mask[y0:y1 + 1, x0:x1 + 1]; tot = float(m.sum())
    if tot / float(m.size) < c['min_fill']: return None
    for ax, name in ((1, 'horizontal'), (0, 'vertical')):
        occ = m.any(axis=ax)
        i = 0; n = len(occ)
        while i < n:
            if occ[i]: i += 1; continue
            j = i
            while j < n and not occ[j]: j += 1
            if i > 0 and j < n and (j - i) <= c['gap_max']:
                a, b = (m[:i], m[j:]) if ax == 1 else (m[:, :i], m[:, j:])
                if a.sum() >= c['half_frac'] * tot and b.sum() >= c['half_frac'] * tot:
                    pa = a.any(axis=0 if ax == 1 else 1); pb = b.any(axis=0 if ax == 1 else 1); ov = (pa & pb).sum() / float(max(1, min(pa.sum(), pb.sum())))
                    if ov >= c['align']: return 'seam: a %d px empty %s line splits the object into two aligned halves (%d%% / %d%% of its area)' % (j - i, name, 100 * a.sum() / tot, 100 * b.sum() / tot)
            i = j
    return None

def fuzz_patch(f, cfg):
    c = cfg['C6']; b = c['block']; rgb = f.arr[..., :3].astype(int); er = ndi.binary_erosion(f.mask, iterations=c['inner'])
    dx = np.abs(np.diff(rgb, axis=1)).max(axis=2); dy = np.abs(np.diff(rgb, axis=0)).max(axis=2)
    soft = np.zeros(f.mask.shape, bool); sx = (dx > c['soft_lo']) & (dx < c['soft_hi']); sy = (dy > c['soft_lo']) & (dy < c['soft_hi']); soft[:, :-1] |= sx; soft[:-1, :] |= sy
    soft &= er; best = None
    for y in range(0, f.mask.shape[0] - b + 1, b // 2):
        for x in range(0, f.mask.shape[1] - b + 1, b // 2):
            inn = er[y:y + b, x:x + b]
            if inn.sum() < c['min_block_px']: continue
            fr = soft[y:y + b, x:x + b].sum() / float(inn.sum())
            if fr >= c['blur_frac'] and (best is None or fr > best[2]): best = (x + b // 2, y + b // 2, fr)
    return best

# ---------------------------------------------------------------- contact sheet
def contact(fails, out, cfg):
    if not fails: return None
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
    except Exception: F = ImageFont.load_default()
    cap = cfg['contact']['panel']; items = []
    seen = {}
    for x in fails:
        seen.setdefault((x['file'], x['frame'].key), []).append(x)
    for (file, key), xs in seen.items():
        fr = xs[0]['frame']; ref = next((x['ref'] for x in xs if x['ref'] is not None), None); rl = next((x['ref_label'] for x in xs if x['ref'] is not None), None)
        items.append((file, fr, xs, ref, rl))
    def panel(arr, title, border):
        im = Image.fromarray(arr).convert('RGBA'); sc = min(1.0, cap / max(im.width, im.height)) if max(im.width, im.height) > cap else 1.0
        sc = max(sc, 1.0) if max(im.width, im.height) < 120 else sc
        if sc != 1.0: im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.NEAREST if sc > 1 else Image.LANCZOS)
        bg = Image.new('RGBA', (cap + 8, cap + 22), (70, 72, 86, 255)); d = ImageDraw.Draw(bg); d.text((4, 4), title[:34], fill=(230, 230, 240), font=F)
        bg.alpha_composite(im, (4 + (cap - im.width) // 2, 20 + (cap - im.height) // 2)); d.rectangle([2, 18, cap + 5, cap + 20], outline=border); return bg
    PW = cap + 8; cols = cfg['contact']['per_row']; W = cols * (2 * PW + 12) + 12; blockH = cap + 22 + 66
    rows = (len(items) + cols - 1) // cols; S = Image.new('RGB', (W, rows * blockH + 12), (40, 42, 52)); d = ImageDraw.Draw(S)
    for i, (file, fr, xs, ref, rl) in enumerate(items):
        x0 = 12 + (i % cols) * (2 * PW + 12); y0 = 8 + (i // cols) * blockH
        if ref is None: ref = np.zeros((fr.arr.shape[0], fr.arr.shape[1], 4), np.uint8); rl = 'no reference frame'
        S.paste(panel(ref, 'REF: ' + (rl or ''), (90, 200, 120)).convert('RGB'), (x0, y0)); S.paste(panel(fr.arr, 'FAIL: ' + fr.key, (230, 70, 70)).convert('RGB'), (x0 + PW, y0))
        d.text((x0, y0 + cap + 24), os.path.basename(file) + ' ' + fr.key, fill=(255, 220, 120), font=F)
        for j, x in enumerate(xs[:3]): d.text((x0, y0 + cap + 38 + 12 * j), (x['check'] + ' ' + x['msg'])[:int(2 * PW / 6.4)], fill=(235, 235, 235), font=F)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); S.save(out); return out

def review(fails, out, cfg):
    """compact sheet: one panel per failing file, its worst 2-4 frames each beside the nearest original"""
    if not fails: return None
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
    except Exception: F = FB = ImageFont.load_default()
    byf = {}
    for x in fails: byf.setdefault(x['file'], {}).setdefault(x['frame'].key, []).append(x)
    CW, CH, N = 96, 124, 4
    def fit(arr, other=None):
        im = Image.fromarray(arr).convert('RGBA'); bb = im.getbbox() or (0, 0, im.width, im.height); pad = 4
        if other is not None and other.shape == arr.shape:
            ob = Image.fromarray(other).convert('RGBA').getbbox()
            if ob: bb = (min(bb[0], ob[0]), min(bb[1], ob[1]), max(bb[2], ob[2]), max(bb[3], ob[3]))  # same crop for both: scale stays visible
        im = im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)))
        sc = min(CW / im.width, CH / im.height); im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
        bg = Image.new('RGBA', (CW, CH), (88, 92, 108, 255)); bg.alpha_composite(im, ((CW - im.width) // 2, (CH - im.height) // 2)); return bg.convert('RGB')
    PW = 12 + N * (2 * CW + 14); PH = 22 + 14 + CH + 34; cols = 2; files = sorted(byf)
    rows = (len(files) + cols - 1) // cols; S = Image.new('RGB', (cols * PW + 12, rows * PH + 12), (36, 38, 48)); d = ImageDraw.Draw(S)
    for i, f in enumerate(files):
        x0 = 10 + (i % cols) * PW; y0 = 8 + (i // cols) * PH; fr = byf[f]
        nfail = sum(len(v) for v in fr.values()); codes = sorted({x['check'] for v in fr.values() for x in v}, key=lambda c: int(c[1:]))
        d.rectangle([x0 - 4, y0 - 4, x0 + PW - 12, y0 + PH - 8], outline=(80, 84, 100))
        d.text((x0, y0), '%s  %d FAIL in %d frames  %s' % (os.path.basename(f), nfail, len(fr), ' '.join(codes)), fill=(255, 220, 120), font=FB)
        worst = sorted(fr.items(), key=lambda kv: (-len({x['check'] for x in kv[1]}), kv[1][0]['frame'].r, kv[1][0]['frame'].c))[:N]
        for j, (key, xs) in enumerate(worst):
            px = x0 + j * (2 * CW + 14); py = y0 + 20
            ref = next((x['ref'] for x in xs if x.get('ref') is not None), None); rl = next((x['ref_label'] for x in xs if x.get('ref') is not None), '')
            d.text((px, py), 'original', fill=(140, 220, 160), font=F); d.text((px + CW + 2, py), 'FAIL ' + key, fill=(255, 140, 140), font=F)
            if ref is not None: S.paste(fit(ref, xs[0]['frame'].arr), (px, py + 14))
            else: d.rectangle([px, py + 14, px + CW - 1, py + 14 + CH - 1], fill=(60, 60, 70)); d.text((px + 8, py + 60), 'no original', fill=(200, 200, 200), font=F)
            S.paste(fit(xs[0]['frame'].arr, ref), (px + CW + 2, py + 14))
            d.rectangle([px - 1, py + 13, px + CW, py + 14 + CH], outline=(90, 200, 120)); d.rectangle([px + CW + 1, py + 13, px + 2 * CW + 2, py + 14 + CH], outline=(230, 70, 70))
            d.text((px, py + 16 + CH), ' '.join(sorted({x['check'] for x in xs}, key=lambda c: int(c[1:]))), fill=(235, 235, 235), font=F)
            if rl: d.text((px, py + 30 + CH), rl.replace('original ', '')[:30], fill=(150, 150, 165), font=F)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); S.save(out); return out


# ---------------------------------------------------------------- C16 garment luminance / palette drift (Issue #20, Dec 19, 2026)
def _c16_lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)

def _c16_skin(c):
    r, g, b = [float(x) for x in c]
    return r > 120 and r - b > 35 and r >= g >= b - 5 and g - b > 12

def garment_luminance(arr, c):
    """median CIE L* of the dark, low-chroma garment pixels (coats, trousers, dark hair) inside the figure, outline excluded.
    Returns (L, share of interior pixels) or None when there are too few such pixels."""
    m = arr[..., 3] >= 200
    inner = ndi.binary_erosion(m, iterations=1)
    px = arr[..., :3][inner].astype(float)
    if len(px) < 50: return None
    lab = _c16_lab(px); L = lab[:, 0]; C = np.hypot(lab[:, 1], lab[:, 2])
    skin = np.array([_c16_skin(p) for p in px])
    dark = (L >= c['L_min']) & (L < c['L_max']) & (C < c['chroma_max']) & ~skin
    if dark.sum() < c['min_px']: return None
    return float(np.median(L[dark])), float(dark.mean())

# ---------------------------------------------------------------- main
def collect(paths):
    out = []
    for p in paths:
        if os.path.isdir(p): out += sorted(glob.glob(os.path.join(p, '**', '*.webp'), recursive=True) + glob.glob(os.path.join(p, '**', '*.png'), recursive=True))
        else: out += sorted(glob.glob(p)) or [p]
    return out

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0]); ap.add_argument('paths', nargs='+'); ap.add_argument('--ref', action='append', default=[], help='original sheet(s) of the same character (default: found in world/)')
    ap.add_argument('--world', default=os.path.join(WT, 'world')); ap.add_argument('--config'); ap.add_argument('--contact', default=os.path.join(HERE, 'out', 'fail_contact.png')); ap.add_argument('--json'); ap.add_argument('--review', default=os.path.join(HERE, 'out', 'fail_review.png')); ap.add_argument('--only', default=''); ap.add_argument('--kind', choices=['figure', 'prop'], help='force figure or prop treatment (default: figure if an original sheet is found or the sheet has 4 direction rows)'); ap.add_argument('-v', '--verbose', action='store_true')
    a = ap.parse_args(argv); cfg = load_cfg(a.config); cfg['_kind'] = a.kind; only = set(x for x in a.only.split(',') if x)
    files = collect(a.paths); ck = Checker(cfg, a.world, a.ref); infos = []
    for p in files:
        try: inf = ck.run_file(p, only)
        except Exception as e: print('ERROR %s: %s' % (p, e)); raise
        for i_ in inf: infos.append((p, i_))
    fails = [x for x in ck.out if not x['exempt']]; ex = [x for x in ck.out if x['exempt']]
    for p, i_ in infos: print('INFO   %s: %s' % (os.path.relpath(p), i_))
    for x in ex: print('EXEMPT %-4s %s %s: %s  [reason: %s]' % (x['check'], os.path.relpath(x['file']), x['frame'].label, x['msg'], x['exempt']))
    for x in sorted(fails, key=lambda x: (x['file'], x['frame'].r, x['frame'].c, x['check'])): print('FAIL   %-4s %-24s %s: %s' % (x['check'], NAMES[x['check']], os.path.relpath(x['file']) + ' ' + x['frame'].label, x['msg']))
    for x in sorted(ck.warns, key=lambda x: (x['file'], x['frame'].r, x['frame'].c)): print('WARN   %-4s %-24s %s: %s' % (x['check'], NAMES[x['check']], os.path.relpath(x['file']) + ' ' + x['frame'].label, x['msg']))
    bad_files = sorted(set(x['file'] for x in fails)); print('\n%d file(s) checked, %d FAIL in %d file(s), %d exempt, %d clean' % (len(files), len(fails), len(bad_files), len(ex), len(files) - len(bad_files)))
    byc = {}; [byc.__setitem__(x['check'], byc.get(x['check'], 0) + 1) for x in fails]
    if ck.warns: print('WARNs (not failures, check by eye): %d frame(s) in %d file(s): %s' % (len(ck.warns), len(set(x['file'] for x in ck.warns)), ', '.join(sorted(set(x['check'] for x in ck.warns)))))
    if byc: print('FAILs by check: ' + ', '.join('%s %s=%d' % (k, NAMES[k], v) for k, v in sorted(byc.items(), key=lambda kv: int(kv[0][1:]))))
    if a.verbose:
        for p in files:
            if p not in bad_files: print('PASS   ' + os.path.relpath(p))
    if a.json:
        json.dump([{'file': x['file'], 'frame': x['frame'].key, 'label': x['frame'].label, 'check': x['check'], 'msg': x['msg'], 'exempt': x['exempt']} for x in ck.out] +
                  [{'file': x['file'], 'frame': x['frame'].key, 'label': x['frame'].label, 'check': x['check'], 'msg': x['msg'], 'exempt': None, 'level': 'WARN'} for x in ck.warns], open(a.json, 'w'), indent=1)
    c = contact(fails, a.contact, cfg)
    if c: print('FAIL contact sheet: ' + c)
    rv = review(fails, a.review, cfg)
    if rv: print('FAIL review sheet: ' + rv)
    return 1 if fails else 0

if __name__ == '__main__': sys.exit(main())
