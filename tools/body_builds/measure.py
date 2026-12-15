#!/usr/bin/env python3
"""tools/body_builds/measure.py - measure an enemy's body from its stand frame, at the scale the game draws it, and test it against its build.

Library (used by sprite_check C13) and CLI. Report only: it never edits art.
  python3 tools/body_builds/measure.py                 # every type in builds.json: numbers + fit (exit 1 on any misfit)
  python3 tools/body_builds/measure.py c2_punkY1 ...   # some types
  python3 tools/body_builds/measure.py --write         # also refresh the measured numbers and points in builds.json (tags and bands are never touched)
All lengths are GAME px: sheet px x 86*k/272 (86 = SPH, k = the type's draw scale, builds.json types.<id>.draw_k).
Stand frame = row 0 (front), frame 0 of <id>_idle.webp, else <id>_walk.webp, else <id>_run.webp. Silhouette = alpha >= sprite_check mask_alpha (40).
Points are relative to the sprite ANCHOR (the bottom-centre of the cell, where the game puts x, y): x to the right, y UP."""
import argparse, fnmatch, json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..'))
BUILDS = os.path.join(HERE, 'builds.json'); WORLD = os.path.join(WT, 'world')
SPH = 86.0; CW, CH = 208, 272; MASK_ALPHA = 40
STAND_STATES = ('idle', 'walk', 'run')
try: SC_EX = json.load(open(os.path.join(WT, 'tools', 'sprite_check', 'sprite_check.json')))['exemptions']
except Exception: SC_EX = []
FACING = ('front', 'left', 'right', 'back')

def load_builds(path=None): return json.load(open(path or BUILDS, encoding='utf-8'))
def art_of(path):
    """art id and state of a sheet file: c2_punkY1_idle.webp -> ('c2_punkY1', 'idle')"""
    stem = os.path.splitext(os.path.basename(path))[0]
    m = re.match(r'^(.*)_(idle|walk|run)$', stem)
    return (m.group(1), m.group(2)) if m else (stem, None)
def stand_path(art, world=WORLD, also=()):
    """the sheet the stand frame comes from: idle, else walk, else run (searched in the given dirs, then world/)"""
    for st in STAND_STATES:
        for d in list(also) + [world]:
            p = os.path.join(d, '%s_%s.webp' % (art, st))
            if os.path.exists(p): return p, st
    return None, None
def lookup(B, art):
    """(type id, type entry) for an art id or a game id (game_ids maps e.g. c2_punk -> [c2_punkY1, ...])"""
    if art in B['types']: return art, B['types'][art]
    g = B.get('game_ids', {}).get(art)
    if g: return g[0], B['types'].get(g[0])
    return None, None

def _cells(path):
    im = Image.open(path).convert('RGBA'); a = np.asarray(im); H, W = a.shape[:2]
    if H != 4 * CH or W % CW: return None
    cols = W // CW
    return [[a[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] for c in range(cols)] for r in range(4)]

def _landmarks(mask):
    ys, xs = np.nonzero(mask); y0, y1 = ys.min(), ys.max() + 1
    mm = mask[y0:y1]; H = y1 - y0
    ws = np.array([(np.nonzero(r)[0][-1] - np.nonzero(r)[0][0] + 1) if r.any() else 0 for r in mm], float)
    sm = np.convolve(ws, np.ones(3) / 3, mode='same')
    a, b = int(H * 0.10), int(H * 0.34); n = a + int(np.argmin(sm[a:b])); head_peak = sm[:n].max() if n > 2 else sm[:3].max()
    below = sm[n:min(H, n + int(H * 0.16))].max()
    conf = 'measured' if (sm[n] <= 0.88 * head_peak and below >= 1.12 * sm[n]) else 'estimated'
    if conf == 'estimated': n = int(H * 0.20)
    top = sm[n:int(H * 0.5)].max(); sh = n
    for y in range(n, int(H * 0.5)):
        if sm[y] >= 0.9 * top: sh = y; break
    lo, hi = int(H * 0.42), int(H * 0.62); wa = lo + int(np.argmin(sm[lo:hi]))
    ref = float(np.median(sm[sh:lo])) if lo > sh else float(sm[sh])
    wconf = 'measured' if sm[wa] <= 0.9 * ref else 'estimated'
    if wconf == 'estimated': wa = int(H * 0.52)
    torso = sm[sh:int(H * 0.62)]; tw = float(np.percentile(torso, 75)) if len(torso) else float(sm.max())
    def xc(r0, r1):
        sub = mm[max(0, r0):max(r0 + 1, r1)]; xx = np.nonzero(sub)[1]; return float(xx.mean()) if len(xx) else float(xs.mean())
    return dict(y0=int(y0), y1=int(y1), H=int(H), neck=int(n), shoulder=int(sh), waist=int(wa), torso_w=tw, head_w=float(head_peak), conf=conf, wconf=wconf,
                head_x=xc(0, n), shoulder_x=xc(sh - 1, sh + 2), feet_x=xc(int(H * 0.96), H), x0=int(xs.min()), x1=int(xs.max() + 1))

def measure_sheet(path, k):
    """numbers of the stand frame (row 0 frame 0) of a 4-row board sheet, in game px; None if not a 4-row 208x272 sheet"""
    cells = _cells(path)
    if not cells: return None
    s = SPH * k / CH; f = cells[0][0]; m = f[..., 3] >= MASK_ALPHA
    if not m.any(): return None
    L = _landmarks(m); H = L['H']; feet_gap = (CH - L['y1']) * s; cx = CW / 2.0
    out = dict(sheet=os.path.basename(path), draw_k=k, draw_px_per_sheet_px=round(s, 4), figure_h_sheet_px=H,
               height_px=round(H * s, 1), bbox_width_px=round((L['x1'] - L['x0']) * s, 1), body_width_px=round(L['torso_w'] * s, 1),
               head_height_px=round(L['neck'] * s, 1), shoulder_above_feet_px=round((H - L['shoulder']) * s, 1), waist_above_feet_px=round((H - L['waist']) * s, 1),
               feet_gap_px=round(feet_gap, 1), landmark_confidence=L['conf'] + '/' + L['wconf'])
    out['points'] = dict(
        _doc='game px from the sprite anchor (cell bottom-centre); x right, y up; flip x for a mirrored sprite',
        head_top=[round((L['head_x'] - cx) * s, 1), round(H * s + feet_gap, 1)],
        head_centre=[round((L['head_x'] - cx) * s, 1), round((H - L['neck'] / 2.0) * s + feet_gap, 1)],
        shoulder=[round((L['shoulder_x'] - cx) * s, 1), round((H - L['shoulder']) * s + feet_gap, 1)],
        shoulder_half_width=round(L['torso_w'] * s / 2.0, 1),
        waist=[round((L['shoulder_x'] - cx) * s, 1), round((H - L['waist']) * s + feet_gap, 1)],
        feet=[round((L['feet_x'] - cx) * s, 1), round(feet_gap, 1)])
    hs = {}
    for r, nm in enumerate(FACING):
        mr = cells[r][0][..., 3] >= MASK_ALPHA
        if mr.any(): ys = np.nonzero(mr.any(1))[0]; hs[nm] = round((ys.max() - ys.min() + 1) * s, 1)
    out['height_by_facing_px'] = hs
    return out

def fit(meas, build, rules):
    """list of (row, problem) - row 0 front, 1 left, 2 right, 3 back; empty = fits. rules = builds.json check_rule"""
    p = []; lo, hi = build['height_px']['band']; wlo, whi = build['torso_width_px']['band']; flo, fhi = rules['feet_gap_band_px']; side = rules.get('side_height_tol', 0.04)
    if not lo <= meas['height_px'] <= hi: p.append((0, 'standing height %.1f px outside the %s band %.1f to %.1f' % (meas['height_px'], build['name'], lo, hi)))
    if not wlo <= meas['body_width_px'] <= whi: p.append((0, 'body width %.1f px outside the %s band %.1f to %.1f' % (meas['body_width_px'], build['name'], wlo, whi)))
    if not flo <= meas['feet_gap_px'] <= fhi: p.append((0, 'feet gap %.1f px (feet above the sprite anchor) outside %.1f to %.1f' % (meas['feet_gap_px'], flo, fhi)))
    fr = meas['height_by_facing_px'].get('front') or meas['height_px']
    for r, nm in ((1, 'left'), (2, 'right'), (3, 'back')):
        h = meas['height_by_facing_px'].get(nm)
        if h and abs(h / fr - 1) > side: p.append((r, '%s-facing height %.1f px differs %.1f%% from the front (%.1f px), max %d%%' % (nm, h, 100 * abs(h / fr - 1), fr, round(side * 100))))
    return p

def legacy_rows(sheet):
    """rows of a sheet's frame 0 that a sprite_check LEGACY exemption covers for C13"""
    rows = set()
    for e in SC_EX:
        if e.get('check') not in ('C13', '*') or not fnmatch.fnmatch(sheet, e['file']): continue
        fr = e.get('frame', '*'); fr = fr if isinstance(fr, list) else [fr]
        for x in fr:
            if x == '*': rows |= {0, 1, 2, 3}
            m = re.match(r'^r(\d)c0$', str(x))
            if m: rows.add(int(m.group(1)))
    return rows

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0]); ap.add_argument('ids', nargs='*'); ap.add_argument('--write', action='store_true'); ap.add_argument('--world', default=WORLD)
    a = ap.parse_args(argv); B = load_builds(); bad = 0
    ids = a.ids or list(B['types'])
    for i in ids:
        tid, t = lookup(B, i)
        if not t: print('NO TAG  %s: not in builds.json' % i); bad += 1; continue
        p, st = stand_path(tid, a.world)
        if not p: print('NO SHEET %s' % tid); bad += 1; continue
        m = measure_sheet(p, t['draw_k'])
        probs = fit(m, B['builds'][t['build']], B['check_rule']) if t['role'] != 'reference' else []
        lr = legacy_rows(os.path.basename(p)); ex = [q for q in probs if q[0] in lr]; probs = [q for q in probs if q[0] not in lr]
        if a.write:
            for kk in ('height_px', 'body_width_px', 'bbox_width_px', 'head_height_px', 'shoulder_above_feet_px', 'waist_above_feet_px', 'feet_gap_px', 'height_by_facing_px', 'points', 'landmark_confidence'): t[kk] = m[kk]
            t['stand_sheet'] = os.path.basename(p)
        print('%-4s %-20s %-8s %-9s H %5.1f  body %5.1f  feet %4.1f  %s' % ('OK' if not probs else 'MISS', tid, t['build'], t['role'], m['height_px'], m['body_width_px'], m['feet_gap_px'], '; '.join(q[1] for q in probs)))
        if ex: print('     LEGACY (sprite_check exemption): ' + '; '.join(q[1] for q in ex))
        bad += bool(probs)
    if a.write: json.dump(B, open(BUILDS, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print('wrote', BUILDS)
    print('%d type(s), %d not fitting' % (len(ids), bad)); return 1 if bad else 0

if __name__ == '__main__': sys.exit(main())
