"""post-fight polish, baked into the sheets (nothing extra runs in the game):
rise: frames 3-5 (up on his feet) wobble a few degrees about the feet; the wisps fade as he sinks (f5..f9); two new frames
after the drop back to his knees: f8 the slump (upper body sags, a dust puff at the knees), f9 settled (puff thinning).
kn2: the same breathing kneel with the wisps almost gone, used once he has dropped back down."""
import numpy as np
from PIL import Image, ImageDraw
import body as B
CW, CH = 208, 272
def cells(img, cols, rows): return [[img.crop((c * CW, r * CH, c * CW + CW, r * CH + CH)) for c in range(cols)] for r in range(rows)]
def wisp_mask(a, cx, cy, hw):
  m = B.purple(a); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
  head = (yy < cy) & (np.abs(xx - cx) < hw * 0.62)
  return m & ~head
def fade(cell, k, meta):
  a = np.array(cell).astype(float); cx, cy, hw, hs = meta; m = wisp_mask(a, cx, cy, hw)
  a[..., 3] = np.where(m, a[..., 3] * k, a[..., 3]); return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
def feet(cell):
  a = np.array(cell)[..., 3]; ys, xs = np.nonzero(a > 60); yb = ys.max(); return float(xs[ys > yb - 12].mean()), float(yb)
def wobble(cell, deg):
  fx, fy = feet(cell); return cell.rotate(deg, resample=Image.BICUBIC, center=(fx, fy))
def sag(cell, meta, px):
  """upper body drops px (rows above the hips slide down, the hips/knees stay)"""
  cx, cy, hw, hs = meta; a = np.array(cell); hip = int(cy + 62); out = a.copy()
  out[px:hip] = a[0:hip - px]; out[0:px] = 0
  # blend the seam: keep whatever was opaque below the hip line
  return Image.fromarray(out, 'RGBA')
def dust(cell, k, seed=3):
  fx, fy = feet(cell); im = cell.copy(); lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
  import random; R = random.Random(seed)
  for i in range(7):
    side = -1 if i % 2 else 1; ox = side * (18 + 9 * (i // 2)) * (0.7 + 0.5 * k); oy = -3 - 4 * (i % 3) * k; r = (4.5 + R.random() * 3) * (0.8 + 0.6 * k)
    al = int(200 * (1.1 - k)) if k > 0.5 else 200
    x, y = fx + ox, fy + oy
    d.ellipse([x - r - 1, y - r * 0.7 - 1, x + r + 1, y + r * 0.7 + 1], fill=(120, 108, 96, int(al * 0.55)))
    d.ellipse([x - r, y - r * 0.7, x + r, y + r * 0.7], fill=(214, 204, 188, al))
    d.ellipse([x - r * 0.5, y - r * 0.6, x + r * 0.2, y - r * 0.1], fill=(240, 234, 222, al))
  out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(lay); out.alpha_composite(im)
  # the front puffs sit over the shoes
  fr = lay.copy(); fa = np.array(fr); fa[..., 3] = (fa[..., 3] * 0.55).astype(np.uint8); out.alpha_composite(Image.fromarray(fa, 'RGBA'))
  return out
WALK_DIR = '/workspace/fff-testenv/out/v6568/art'
def wisp_layer(key, r, anc):
  """the wisps off the approved walk sheet (row r, frame 0), as a layer keyed to that frame's chin"""
  w = Image.open(f'{WALK_DIR}/{key}_walk.webp').crop((0, r * CH, CW, r * CH + CH)); a = np.array(w).astype(float)
  cx, cy, hw = anc; m = wisp_mask(a, cx, cy, hw)
  a[..., 3] = np.where(m, a[..., 3], 0); return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), cx, cy
def add_wisps(cell, lay, k, meta):
  if k <= 0: return cell
  L, lx, ly = lay; cx, cy = meta[0], meta[1]; a = np.array(L).astype(float); a[..., 3] *= k
  t = Image.new('RGBA', cell.size, (0, 0, 0, 0)); t.alpha_composite(Image.fromarray(a.astype(np.uint8), 'RGBA'), (int(round(cx - lx)), int(round(cy - ly))))
  out = t.copy(); out.alpha_composite(cell)
  fr = np.array(t).astype(float); fr[..., 3] *= 0.6; out.alpha_composite(Image.fromarray(fr.astype(np.uint8), 'RGBA'))  # the strands in front of the arms too
  return out
def rise(img, meta, key, anch=None):
  cols, rows = img.width // CW, img.height // CH; C = cells(img, cols, rows)
  out = Image.new('RGBA', (CW * 10, CH * rows), (0, 0, 0, 0))
  W = {3: -2.5, 4: 3.0, 5: -2.0}; FADE = {}
  WISP = [0, 0.35, 0.7, 1, 1, 0.9, 0.6, 0.35, 0.15, 0]  # the spirit flares as he forces himself up, and dies out as he drops
  F4 = ['front', 'left', 'right', 'back']
  for r in range(rows):
    lay = wisp_layer(key, r, anch[F4[r]]) if anch else None
    for c in range(10):
      src = C[r][min(c, 7)]; m = meta.get((r, min(c, 7)))
      if m is None: continue
      f = src
      if c in W: f = wobble(f, W[c] * (1 if r != 2 else -1))
      if c == 8: f = sag(f, m, 4)
      if c == 9: f = sag(f, m, 2)
      if lay: f = add_wisps(f, lay, WISP[c], m)
      if c == 8: f = dust(f, 0.4)
      if c == 9: f = dust(f, 1.0)
      out.alpha_composite(f, (c * CW, r * CH))
  return out
def kn2(img, meta, key):
  cols, rows = img.width // CW, img.height // CH; C = cells(img, cols, rows); out = Image.new('RGBA', img.size, (0, 0, 0, 0))
  for r in range(rows):
    for c in range(cols):
      m = meta.get((r, c))
      if m is None: continue
      out.alpha_composite(fade(C[r][c], 0.2, m), (c * CW, r * CH))
  return out
