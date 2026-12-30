#!/usr/bin/env python3
"""Static release check: every Chapter 1 wkitbg_* background still shows its first-aid box.

Ernest, Dec 30 2026: Chapter 1 first-aid boxes are an exception to the no-interactable-boxes
rule and must stay in the game. No browser needed.
"""
import argparse
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def manifest():
    with open(os.path.join(HERE, 'boxes.json'), encoding='utf-8') as f:
        return json.load(f)


def synced_except_box(root, room, wp, ap):
    """True when the two room backgrounds differ only where the first-aid box is painted."""
    spec = manifest().get(room)
    if not spec or not spec.get('separate'):
        return False
    try:
        a = np.asarray(Image.open(wp).convert('RGB'))
        b = np.asarray(Image.open(ap).convert('RGB'))
    except Exception:
        return False
    if a.shape != b.shape or list(b.shape[1::-1]) != spec['size']:
        return False
    diff = np.any(a != b, axis=2)
    x0, y0, x1, y1 = spec['box']
    mask = np.asarray(Image.open(os.path.join(HERE, 'refs', room + '_mask.png')).convert('L')) > 0
    diff[y0:y1, x0:x1] &= ~mask
    return not bool(diff.any())


def load_image(root, src):
    import base64, io
    if src.startswith('data:'):
        return Image.open(io.BytesIO(base64.b64decode(src.split(',', 1)[1])))
    return Image.open(os.path.join(root, src.split('?', 1)[0]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_ROOT)
    args = ap.parse_args()
    root = os.path.abspath(args.site)
    with open(os.path.join(root, 'index.html'), encoding='utf-8') as f:
        html = f.read()
    maps = {}
    for m in re.finditer(r"IMG\['wkitbg_([A-Za-z0-9_]+)'\]\s*=\s*'([^']+)'", html):
        maps[m.group(1)] = m.group(2)
    specs = manifest()
    passed = failed = 0
    for room in sorted(set(specs) | set(maps)):
        error = None
        try:
            if room not in maps:
                raise ValueError('wkitbg mapping missing from index.html')
            if room not in specs:
                raise ValueError('no reference for this wkitbg image')
            spec = specs[room]
            im = load_image(root, maps[room])
            if im.format != 'WEBP':
                raise ValueError(f'expected WebP, got {im.format}')
            if list(im.size) != spec['size']:
                raise ValueError(f'size {list(im.size)} != {spec["size"]}')
            x0, y0, x1, y1 = spec['box']
            actual = np.asarray(im.convert('RGB')).astype(int)[y0:y1, x0:x1]
            ref = np.asarray(Image.open(os.path.join(HERE, 'refs', room + '.png')).convert('RGB')).astype(int)
            mask = np.asarray(Image.open(os.path.join(HERE, 'refs', room + '_mask.png')).convert('L')) > 0
            delta = np.abs(actual - ref).sum(axis=2)
            match = float((delta[mask] <= 90).mean())
            red_ref = mask & (ref[:, :, 0] > 130) & (ref[:, :, 0] - ref[:, :, 1] > 70) & (ref[:, :, 0] - ref[:, :, 2] > 60)
            red_now = (actual[:, :, 0] > 110) & (actual[:, :, 0] - actual[:, :, 1] > 50) & (actual[:, :, 0] - actual[:, :, 2] > 40)
            red = float(red_now[red_ref].mean()) if red_ref.any() else 1.0
            if match < 0.85 or red < 0.65:
                raise ValueError(f'first-aid box missing or damaged (box match {match:.0%}, red cross {red:.0%})')
        except Exception as e:
            error = str(e)
        if error:
            failed += 1
            print(f'FAIL firstaid_boxes {room}: {error}')
        else:
            passed += 1
            print(f'PASS firstaid_boxes {room}')
    print(f'FIRSTAID_BOXES_CHECK: {passed} PASS / 0 WARN / {failed} FAIL')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
