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
import anchor as AN
_CAL = {}
def cal(src, rig):
  k = (src, rig)
  if k not in _CAL:
    if rig.endswith('fig'):
      f = np.array(Image.open(f'{EXT}/{src}_fig.webp').convert('RGBA')).astype(int); t, x = AN.top_of_head(f); ax, ay = ANCH[rig]['front'][:2]
      _CAL[k] = {fa: (ax - x, ay - t) for fa in F4}
    else:
      w = np.array(Image.open(f'{EXT}/{src}_walk.webp').convert('RGBA')).astype(int); _CAL[k] = AN.calib(w, ANCH, rig)
  return _CAL[k]
EXT = '/workspace/fff-testenv/out/v6568/ext'
LAST = {}
def bake_sheet(key, src, cols, rows, cw=208, ch=272, faces=F4, buttons=True, var='', sc=1.0, top=True):
  who, rig0, srcid, k = WHO[key]; rig = rig0 + var; im = np.array(Image.open(src).convert('RGBA')).astype(int)
  if cols == 1 and rows == 1: ch, cw = im.shape[:2]
  out = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0))
  heads = {}; C = cal(srcid, rig) if (top and rig in ANCH and rig != rig0 + 'map') else None
  LAST.clear()
  for r in range(rows):
    f = faces[r] if r < len(faces) else 'front'; ax, ay, hw, hs = ANCH[rig][f] if f in ANCH[rig] else ANCH[rig]['front']
    if hs not in heads: heads[hs] = H.flipped(who, hs)
    ref = im[r * ch:(r + 1) * ch, 0:cw]
    for c in range(cols):
      cell = im[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy()
      if not cell[..., 3].any(): continue
      if C:
        t, x = AN.top_of_head(cell); cx, cy = x + C[f][0], t + C[f][1]
      else:
        dx, dy = offs(cell, ref, (int(ay) + 10, int(ay) + 80)) if c else (0, 0); cx, cy = ax + dx, ay + dy
      L0 = B.lum(cell); sat0 = cell[..., :3].max(-1) - cell[..., :3].min(-1)
      panel = (cell[..., 3] > 0) & (sat0 < (24 if rig0 == 'A' else 45)) & (L0 > (70 if rig0 == 'A' else 150)) & (L0 < (215 if rig0 == 'A' else 256))
      yy = np.arange(ch)[:, None]; panel &= (yy > cy + 2 * sc) & (yy < cy + 95 * sc)
      cell = B.clothes(cell, rig0, f, cy, cx, sc)
      cell = B.erase_head(cell, cy - 1, cx, hw * (sc if sc < 1 else 1) if var else hw)
      cell = slim(cell, k, cx)
      body = Image.fromarray(np.clip(cell, 0, 255).astype(np.uint8), 'RGBA')
      lay = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); B.put_head(lay, heads[hs][f], cx, cy); lay.alpha_composite(body)
      if buttons and f == 'front':
        # buttons follow the closed front (the old hoodie / tee panel), so a bent or kneeling torso keeps them on the jacket
        ys = np.nonzero(panel.sum(1) >= 2)[0]
        if len(ys) > 10 * sc:
          xs = [np.nonzero(panel[y])[0].mean() for y in ys]
          xm = (np.array(xs) - cx) * k + cx
          y0 = max(ys[0], cy + 14 * sc); y1 = min(ys[-1] - 3 * sc, cy + (70 if rig0 == 'A' else 78) * sc)
          if y1 - y0 > 12 * sc:
            n = 5 if y1 - y0 > 40 * sc else (4 if y1 - y0 > 28 * sc else 3)
            bx = float(np.interp((y0 + y1) / 2, ys, xm))
            B.buttons(lay, bx, y0, y1, n, (1.0 if rig0 == 'A' else 1.15) * max(0.62, sc), collar_y=cy + 7 * sc)
      if rig0 == 'B' and B.FISTS:
        fl = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); B.draw_fists(fl, B.FISTS); lay.alpha_composite(fl)
      LAST[(r, c)] = (cx, cy, hw, hs)
      out.alpha_composite(lay, (c * cw, r * ch))
  return out
SHEETS = [  # (sfx, cols, rows, var, sc, faces)
  ('kn', 4, 4, '', 1.0, F4), ('rise', 8, 4, '', 1.0, F4), ('hurt', 4, 4, '', 1.0, F4),
  ('cfig', 1, 1, 'fig', 0.78, ['front']), ('ckfig', 1, 1, 'fig', 0.78, ['front']), ('fig_hurt', 1, 1, 'fig', 0.78, ['front'])]
if __name__ == '__main__':
  ext, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True); EXT = ext
  only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
  import polish
  for key, (who, rig, src, k) in WHO.items():
    for sfx, cols, rows, var, sc, faces in SHEETS:
      n = f'{key}_{sfx}'
      if only and n not in only and key not in only and sfx not in only: continue
      o = bake_sheet(key, f'{ext}/{src}_{sfx}.webp', cols, rows, faces=faces, var=var, sc=sc)
      if sfx == 'rise':
        hw0 = {f: ANCH[rig][f][2] for f in F4}; ax = {f: (ANCH[rig][f][0], ANCH[rig][f][1], hw0[f]) for f in F4}
        o = polish.rise(o, dict(LAST), key, ax)
      o.save(f'{od}/{n}.webp', quality=90, method=6); print(n, o.size, flush=True)
