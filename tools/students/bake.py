#!/usr/bin/env python3
"""bake.py <ext_dir> <out_dir> [keys]: builds the students' sheets from the extracted bully sheets.
stu_tanaka (bully4 body slimmed 0.93, swept black hair), stu_mori (bully4 body, bowl cut + round glasses), stu_kimura (bully2 heavy body, buzz cut)."""
import sys, os, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import head as H, body as B
F4 = ['front', 'left', 'right', 'back']
# per rig + facing: (chin x, chin y, erase half-width, head scale) in a 208x272 cell, frame 0
ANCH = {
  'A': {'front': (102, 66, 32, 1.22), 'left': (100, 65, 34, 1.22), 'right': (108, 65, 34, 1.22), 'back': (102, 70, 32, 1.22)},
  'Afig': {'front': (46, 37, 22, 0.95)}, 'Bfig': {'front': (49, 37, 24, 0.92)}, 'Amap': {'front': (30.5, 25, 15, 0.62)}, 'Bmap': {'front': (32.5, 25, 16, 0.66)},
  'B': {'front': (105, 63, 34, 1.3), 'left': (101, 62, 36, 1.3), 'right': (109, 62, 36, 1.3), 'back': (105, 68, 34, 1.3)},
}
WHO = {'stu_tanaka': ('tanaka', 'A', 'bully4', 0.93), 'stu_mori': ('mori', 'A', 'bully4', 1.0), 'stu_kimura': ('kimura', 'B', 'bully2', 1.0)}
def offs(cell, ref, band):
  y0, y1 = band; best = (1e18, 0, 0)
  R = ref[y0:y1].astype(int)
  for dy in range(-5, 6):
    for dx in range(-4, 5):
      C = np.roll(np.roll(cell, -dy, 0), -dx, 1)[y0:y1].astype(int)
      e = np.abs(C[..., 3] - R[..., 3]).sum()
      if e < best[0]: best = (e, dx, dy)
  return best[1], best[2]
def slim(cell, k, cx):
  if k == 1.0: return cell
  im = Image.fromarray(cell.astype(np.uint8), 'RGBA'); w, h = im.size; nw = int(round(w * k))
  s = im.resize((nw, h), Image.LANCZOS); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); out.alpha_composite(s, (int(round(cx - cx * k)), 0))
  return np.array(out).astype(int)
def bake_sheet(key, src, cols, rows, cw=208, ch=272, faces=F4, buttons=True, var='', sc=1.0):
  who, rig0, _, k = WHO[key]; rig = rig0 + var; im = np.array(Image.open(src).convert('RGBA')).astype(int)
  if cols == 1 and rows == 1: ch, cw = im.shape[:2]
  out = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0))
  heads = {}
  for r in range(rows):
    f = faces[r] if r < len(faces) else 'front'; ax, ay, hw, hs = ANCH[rig][f]
    if hs not in heads: heads[hs] = H.flipped(who, hs)
    ref = im[r * ch:(r + 1) * ch, 0:cw]
    for c in range(cols):
      cell = im[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy()
      dx, dy = offs(cell, ref, (int(ay) + 10, int(ay) + 80)) if c else (0, 0)
      cx, cy = ax + dx, ay + dy
      cell = B.clothes(cell, rig0, f, cy, cx, sc)
      cell = B.erase_head(cell, cy - 1, cx, hw)
      cell = slim(cell, k, cx)
      body = Image.fromarray(np.clip(cell, 0, 255).astype(np.uint8), 'RGBA')
      lay = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); B.put_head(lay, heads[hs][f], cx, cy); lay.alpha_composite(body)
      if buttons and f == 'front':
        hem = cy + (70 if rig0 == 'A' else 78) * sc
        B.buttons(lay, cx, cy + 16 * sc, hem, 5, (1.0 if rig0 == 'A' else 1.15) * max(0.62, sc), collar_y=cy + 7 * sc)
      if rig0 == 'B' and B.FISTS:
        fl = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); B.draw_fists(fl, B.FISTS); lay.alpha_composite(fl)
      out.alpha_composite(lay, (c * cw, r * ch))
  return out
if __name__ == '__main__':
  ext, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True)
  only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
  for key, (who, rig, src, k) in WHO.items():
    for sfx, cols, rows in [('walk', 8, 4)]:
      n = f'{key}_{sfx}'
      if only and n not in only and key not in only: continue
      o = bake_sheet(key, f'{ext}/{src}_{sfx}.webp', cols, rows); o.save(f'{od}/{n}.webp', quality=90); print(n)
    for sfx, var, sc in [('fig', 'fig', 0.78), ('map', 'map', 0.5)]:
      n = f'{key}_{sfx}'
      if only and n not in only and key not in only: continue
      o = bake_sheet(key, f'{ext}/{src}_{sfx}.webp', 1, 1, faces=['front'], var=var, sc=sc); o.save(f'{od}/{n}.webp', quality=92); print(n)
