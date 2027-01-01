#!/usr/bin/env python3
"""Compare couch sit/stand frame head height and shoulder width to the approved v4 art.

Both seat types (Staff Lounge couch dl_safeA and Committee Room beanbags dl_safeB)
use the same SIT_ART scale, so the comparison is on the shared art at its world size.
Tolerance is 5% from the v4 sizes Erik approved. Standing-sprite ratios are still reported for information.

Head height is hair-top to chin on front/side faces, and hair-top to the neck pinch
on back views. Back frames are compared with the standing back sprite; other frames
are compared with the standing front sprite.

Shoulder width is the widest silhouette in the upper-torso band just below the neck,
before the seated legs or a planted hand widen the outline.
"""
import json, os, re, sys
from PIL import Image
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TOL = 0.05
STAND_DENS = 86 / 256
SEATS = ['dl_safeA', 'dl_safeB']

def crop_inner(im, col, row, cols, rows):
    cw, ch = im.width / cols, im.height / rows
    box = ((col + 8/208) * cw, (row + 8/272) * ch, (col + 200/208) * cw, (row + 264/272) * ch)
    return im.crop(tuple(map(round, box))).resize((192, 256), Image.Resampling.NEAREST)

def head_px(im):
    a = np.array(im.convert('RGBA'))
    r, g, b, al = a[:,:,0].astype(int), a[:,:,1].astype(int), a[:,:,2].astype(int), a[:,:,3]
    skin = (al > 20) & (r > 150) & (g > 90) & (g < 210) & (b > 70) & (b < 190) & (r > g + 12) & (r > b + 18)
    op = al > 30
    ys = np.where(op.any(1))[0]
    top = int(ys[0])
    rows = []
    for y in range(top, min(a.shape[0], top + 140)):
        xs = np.where(skin[y])[0]
        if len(xs) >= 3:
            rows.append(y)
    if rows:
        cluster = [rows[0]]
        for y in rows[1:]:
            if y <= cluster[-1] + 3:
                cluster.append(y)
            else:
                break
        if len(cluster) >= 8:
            return cluster[-1] - top + 1, 'front'
    ws = []
    for y in range(top, a.shape[0]):
        xs = np.where(op[y])[0]
        ws.append(int(xs.max() - xs.min() + 1) if len(xs) else 0)
    neck = None
    for i in range(28, min(110, len(ws) - 3)):
        if ws[i] <= ws[i-1] and ws[i] <= ws[i+1] and 0 < ws[i] <= 28:
            neck = i
    if neck is None:
        return None, 'unknown'
    return neck + 1, 'back'

def shoulder_px(im):
    a = np.array(im.convert('RGBA'))
    op = a[:,:,3] > 30
    ys = np.where(op.any(1))[0]
    top = int(ys[0])
    ws = []
    for y in range(top, a.shape[0]):
        xs = np.where(op[y])[0]
        ws.append(int(xs.max() - xs.min() + 1) if len(xs) else 0)
    neck = None
    first = None
    for i in range(24, min(110, len(ws) - 3)):
        if ws[i] <= ws[i-1] and ws[i] <= ws[i+1] and 0 < ws[i] <= 42:
            if first is None:
                first = i
            neck = i
    # Aoi S2 has a later waist pinch; the neck is the first pinch under the chin.
    if neck is not None and first is not None and neck > 90 and first < 70:
        neck = first
    if neck is None:
        neck = 50
    vals = ws[neck + 3: neck + 31]
    if not vals:
        return None
    base = max(vals[:6]) or max(vals)
    kept = []
    for v in vals:
        if base and v > base * 1.28 and v > base + 12:
            break
        kept.append(v)
    return max(kept) if kept else max(vals)

def art_world(html, key):
    if key in ('ryo_sit', 'aoi_sit'):
        m = re.search(r'"' + key + r'": \{[^}]+\}', html)
        if not m:
            raise SystemExit('missing ' + key)
        world = re.search(r'"world": \[([^\]]+)\]', m.group(0)).group(1)
    else:
        m = re.search(r"SIT_ART\['" + key + r"'\] = \{[^}]+\}", html)
        if not m:
            raise SystemExit('missing ' + key)
        world = re.search(r'world: \[([^\]]+)\]', m.group(0)).group(1)
    return [float(x) for x in world.split(',')]

def main():
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    rows = []
    approved = json.load(open(os.path.join(os.path.dirname(__file__), 'sit_scale_v4_approved.json'), encoding='utf-8'))['frames']
    fails = []
    frames = ['S1', 'S2', 'S3', 'S4', 'SEAT', 'U1', 'U2', 'U3', 'U4']
    for who, cols, col in [('ryo', 8, 2), ('aoi', 12, 5)]:
        sheet = Image.open(os.path.join(ROOT, 'world', who + '_walk.webp')).convert('RGBA')
        stand = {
            'front': crop_inner(sheet, col, 0, cols, 4),
            'back': crop_inner(sheet, col, 3, cols, 4),
        }
        ref = {}
        for face, im in stand.items():
            hp, _ = head_px(im)
            ref[face] = (hp * STAND_DENS, shoulder_px(im) * STAND_DENS)
        for fr in frames:
            if fr == 'SEAT':
                path = os.path.join(ROOT, 'world', who + '_sit.webp')
                key = who + '_sit'
            else:
                path = os.path.join(ROOT, 'world', 'sitframes', who + '_' + fr + '.webp')
                key = who + '_sit_' + fr
            im = Image.open(path).convert('RGBA')
            world = art_world(html, key)
            dens = world[1] / im.height
            hp, face = head_px(im)
            sp = shoulder_px(im)
            face_ref = 'back' if face == 'back' else 'front'
            head_w = hp * dens
            sh_w = sp * dens
            href, sref = ref[face_ref]
            hr = head_w / href
            sr = sh_w / sref
            v4 = approved[who + '_' + fr]
            head_ok = abs(round(head_w, 3) / v4['head'] - 1) <= TOL
            sh_ok = abs(round(sh_w, 3) / v4['shoulder'] - 1) <= TOL
            rec = {
                'who': who, 'frame': fr, 'face': face, 'ref': face_ref,
                'head': round(head_w, 3), 'head_ref': round(href, 3), 'head_ratio': round(hr, 3),
                'shoulder': round(sh_w, 3), 'shoulder_ref': round(sref, 3), 'shoulder_ratio': round(sr, 3),
                'head_ok': head_ok, 'shoulder_ok': sh_ok,
                'seats': SEATS, 'head_v4': v4['head'], 'shoulder_v4': v4['shoulder'],
            }
            rows.append(rec)
            if not head_ok or not sh_ok:
                fails.append(rec)
    print('seat types share one frame set and one scale:', ', '.join(SEATS))
    print(f"{'who':4} {'frame':5} {'face':5} {'head':7} {'href':7} {'h_ratio':7} {'sh':7} {'sref':7} {'s_ratio':7} result")
    for rec in rows:
        ok = rec['head_ok'] and rec['shoulder_ok']
        print(f"{rec['who']:4} {rec['frame']:5} {rec['face']:5} {rec['head']:7.3f} {rec['head_ref']:7.3f} {rec['head_ratio']:7.3f} {rec['shoulder']:7.3f} {rec['shoulder_ref']:7.3f} {rec['shoulder_ratio']:7.3f} {'PASS' if ok else 'FAIL'}")
    out = os.path.join(os.path.dirname(__file__), 'sit_scale_check.json')
    json.dump({'tolerance': TOL, 'baseline': 'sit_scale_v4_approved.json', 'rows': rows, 'fail': len(fails)}, open(out, 'w'), indent=2)
    print('fails', len(fails), 'of', len(rows))
    return 1 if fails else 0

if __name__ == '__main__':
    sys.exit(main())
