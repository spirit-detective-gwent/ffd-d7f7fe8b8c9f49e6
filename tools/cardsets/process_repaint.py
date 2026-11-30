#!/usr/bin/env python3
"""Cut out full-figure yankii repaints and compose a draft preview.

Does not overwrite first_set_preview.png unless --publish-preview is passed
(only after the frames pass the 2x reject tests).
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

RAW = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/raw')
CUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/cut')
CMP = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/cmp')
OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint')
REF = Path('/workspace/fff-testenv/out/v6568/review_cardsets/ref')

# Chosen takes for a draft compose
TAKES = {
    'ryo_idle': 'ryo_idle_v7.jpg',
    'ryo_jab': 'ryo_jab_v4.jpg',
    'ryo_haymaker': 'ryo_haymaker_v5.jpg',
    'ryo_fff': 'ryo_fff_v3_cel.jpg',
    'aoi_idle': 'aoi_idle_v7.jpg',
    'aoi_slash': 'aoi_slash_v2.jpg',
    'aoi_rising': 'aoi_rising_v1.jpg',
    'aoi_hpc': 'aoi_hpc_v1.jpg',
}

# Official pose files for overlay compare
OFFICIAL = {
    'ryo_idle': 'ryo_plain_fig.webp',
    'ryo_jab': 'ryo_jab_f4.png',
    'ryo_haymaker': 'ryo_haymaker_f4_x4.png',
    'ryo_fff': 'fff_charge.webp',
    'aoi_idle': 'aoi_blade_fig.webp',
    'aoi_slash': 'aoi_slash_f4_sm.png',
    'aoi_rising': 'aoi_rising_f5_sm.png',
    'aoi_hpc': 'aoi_flurry_f5_sm.png',
}


def cutout(im: Image.Image, tol: int = 28) -> Image.Image:
    """Flood from the corners to drop a flat light-gray background."""
    rgb = im.convert('RGB')
    a = np.array(rgb)
    H, W = a.shape[:2]
    # sample corner colors
    corners = [tuple(a[2, 2]), tuple(a[2, W-3]), tuple(a[H-3, 2]), tuple(a[H-3, W-3])]
    bg = np.median(np.array(corners, np.float32), axis=0)
    dist = np.linalg.norm(a.astype(np.float32) - bg, axis=2)
    near = dist <= tol
    # also catch slightly darker edge of the gray paper
    near |= (dist <= tol + 12) & (a[:, :, 0] > 160) & (a[:, :, 1] > 160) & (a[:, :, 2] > 160)
    # flood from corners through `near`
    from collections import deque
    walk = near.copy()
    seen = np.zeros((H, W), dtype=bool)
    q = deque()
    for y, x in ((0, 0), (0, W-1), (H-1, 0), (H-1, W-1), (0, W//2), (H-1, W//2)):
        if walk[y, x] and not seen[y, x]:
            seen[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and walk[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    # alpha
    out = np.zeros((H, W, 4), np.uint8)
    out[:, :, :3] = a
    out[:, :, 3] = np.where(seen, 0, 255)
    # fringe AA: pixels next to bg get partial alpha
    dil = seen.copy()
    p = np.pad(dil, 1, constant_values=False)
    border = (
        p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    )
    fringe = border & (~seen)
    if fringe.any():
        # fade by distance to bg color
        fade = np.clip((dist - (tol - 8)) / 20.0, 0, 1)
        out[fringe, 3] = (fade[fringe] * 255).astype(np.uint8)
        out[seen, 3] = 0
    return Image.fromarray(out)


def overlay(off_path: Path, cut: Image.Image, dest: Path, h: int = 800):
    off = Image.open(off_path).convert('RGBA')
    bb = off.getbbox() or (0, 0, off.width, off.height)
    off = off.crop(bb)
    sc = h / off.height
    off = off.resize((max(1, int(off.width * sc)), h), Image.Resampling.LANCZOS)
    cbb = cut.getbbox() or (0, 0, cut.width, cut.height)
    c = cut.crop(cbb)
    sc = h / c.height
    c = c.resize((max(1, int(c.width * sc)), h), Image.Resampling.LANCZOS)
    W = off.width + c.width + 24
    canvas = Image.new('RGB', (W, h + 8), (24, 22, 30))
    # official on gray
    g = Image.new('RGBA', off.size, (200, 202, 208, 255))
    g = Image.alpha_composite(g, off)
    canvas.paste(g.convert('RGB'), (0, 4))
    g2 = Image.new('RGBA', c.size, (200, 202, 208, 255))
    g2 = Image.alpha_composite(g2, c)
    canvas.paste(g2.convert('RGB'), (off.width + 24, 4))
    canvas.save(dest)


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('--publish-preview', action='store_true')
    args = ap.parse_args()
    CUT.mkdir(parents=True, exist_ok=True)
    CMP.mkdir(parents=True, exist_ok=True)
    baked = {}
    for key, fn in TAKES.items():
        src = RAW / fn
        if not src.exists():
            # fall back to v1 slash if v2 missing
            alt = RAW / fn.replace('_v2', '_v1')
            if alt.exists():
                src = alt
                print('fallback', key, alt.name)
            else:
                print('MISSING', key, fn)
                continue
        im = Image.open(src)
        cut = cutout(im)
        dest = CUT / f'{key}.png'
        cut.save(dest)
        baked[key] = cut
        print('cut', key, dest, cut.size, 'opaque', int((np.array(cut)[:, :, 3] > 20).sum()))
        overlay(REF / OFFICIAL[key], cut, CMP / f'{key}_pair.png')
    if len(baked) < 8:
        print('not composing, only', list(baked))
        return
    from bake_first import compose
    import bake_first
    # compose() always writes first_set_preview.png; stash and restore unless publishing
    gate = Path('/workspace/fff-testenv/out/v6568/review_cardsets/first_set_preview.png')
    backup = None
    if gate.exists() and not args.publish_preview:
        backup = gate.read_bytes()
    dest = compose(baked)  # returns the path
    draft = OUT / 'draft_preview.png'
    data = Path(dest).read_bytes()
    draft.write_bytes(data)
    print('wrote draft', draft, Path(dest).stat().st_size)
    if args.publish_preview:
        print('published', gate)
    elif backup is not None:
        gate.write_bytes(backup)
        print('restored quality-gate preview (draft only)')


if __name__ == '__main__':
    main()
