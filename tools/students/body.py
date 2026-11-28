"""v6.5.68 students: wardrobe painter for the opening-fight students. Turns the borrowed delinquent cel sheets into plain
Kitsune Ridge gakuran (closed black jacket, gold buttons, stand collar), takes off the old head and puts on the new one
(head.py). Runs offline once; the game only loads the baked webp files."""
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
import head as H
COAT = [np.array(c) for c in [(22, 22, 31), (34, 35, 45), (50, 52, 65)]]
GOLD = [(196, 160, 72), (140, 106, 40), (240, 214, 140)]
INK = (22, 18, 28)
SKIN = H.SKIN

def lum(a): return 0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]
def purple(a): r, g, b = a[..., 0], a[..., 1], a[..., 2]; return (b > g + 25) & (r > g + 10) & (a[..., 3] > 0)

def to_coat(a, m, lo, hi):
  """recolor pixels in m to coat tones, keeping their own light: lo..hi luminance spans shade..light"""
  L = lum(a); t = np.clip((L - lo) / max(1, hi - lo), 0, 1)
  out = np.where((t < 0.5)[..., None], COAT[0] + (COAT[1] - COAT[0]) * (t * 2)[..., None], COAT[1] + (COAT[2] - COAT[1]) * ((t - 0.5) * 2)[..., None])
  a[..., :3] = np.where(m[..., None], out, a[..., :3])

def components(m):
  H_, W_ = m.shape; lab = np.zeros(m.shape, int); n = 0; sizes = {}
  ys, xs = np.nonzero(m)
  for y0, x0 in zip(ys, xs):
    if lab[y0, x0]: continue
    n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; k = 0
    while q:
      y, x = q.popleft(); k += 1
      for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        yy, xx = y + dy, x + dx
        if 0 <= yy < H_ and 0 <= xx < W_ and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; q.append((yy, xx))
    sizes[n] = k
  return lab, sizes

FISTS = []
def clothes(a, rig, facing, chin, cx, scale=1.0):
  """a: HxWx4 int cell. rig 'A' (bully4 hoodie under an open gakuran) or 'B' (bully2 tee under an open gakuran)."""
  Hh, Ww = a.shape[:2]; yy = np.arange(Hh)[:, None] + np.zeros((1, Ww), int)
  r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = lum(a); sat = a[..., :3].max(-1) - a[..., :3].min(-1)
  op = a[..., 3] > 0
  torso = (yy > chin + 2 * scale) & (yy < chin + 95 * scale)
  if rig == 'A':
    grey = op & (sat < 24) & (L > 70) & (L < 215) & torso
    to_coat(a, grey, 100, 160)
  else:
    white = op & (sat < 45) & (L > 85) & torso
    fists = []
    if facing == 'front':
      xx = np.arange(Ww)[None, :] + np.zeros((Hh, 1), int)
      for side in (-1, 1):
        win = white & (yy > chin + 24 * scale) & (yy < chin + 56 * scale) & ((xx - cx) * side > 20 * scale) & ((xx - cx) * side < 42 * scale)
        ys, xs = np.nonzero(win & (L > 180))
        if len(xs) > 12:
          fx, fy = xs.mean() + side * 1.5, ys.mean(); fists.append((fx, fy, 6.6 * scale))
    else:
      lab, sz = components(white & (L > 150))
      for k, v in sz.items():
        if 12 <= v <= 170:
          ys, xs = np.nonzero(lab == k)
          if xs.max() - xs.min() <= 18 and ys.max() - ys.min() <= 18: fists.append((xs.mean(), ys.mean(), 0.5 * max(xs.max() - xs.min(), ys.max() - ys.min()) + 1.5))
    # the tee's belly lines go: inside each row's white span the old ink becomes jacket cloth
    for y in np.nonzero(white.any(1))[0]:
      xs = np.nonzero(white[y])[0]
      if len(xs) < 6: continue
      x0, x1 = xs.min() + 2, xs.max() - 2
      if x1 - x0 < 6: continue
      seg = slice(x0, x1); dk = (L[y, seg] < 90) & op[y, seg]
      if facing == 'front': a[y, seg][dk, :3] = COAT[1]
    to_coat(a, white, 190, 250)
    FISTS.clear(); FISTS.extend(fists)
  return a

def buttons(img, cx, y0, y1, n=5, s=1.0, collar_y=None):
  d = ImageDraw.Draw(img)
  if collar_y is not None:  # the white celluloid collar edge of the stand collar
    w = 6.5 * s; d.line([(cx - w, collar_y), (cx - 2 * s, collar_y + 2.2 * s)], fill=(236, 236, 240, 255), width=max(1, round(1.3 * s)))
    d.line([(cx + 2 * s, collar_y + 2.2 * s), (cx + w, collar_y)], fill=(236, 236, 240, 255), width=max(1, round(1.3 * s)))
  d.line([(cx, y0 - 3 * s), (cx, y1 + 2 * s)], fill=(14, 14, 22, 255), width=max(1, round(1.1 * s)))
  for i in range(n):
    y = y0 + (y1 - y0) * i / max(1, n - 1); rr = 1.55 * s
    d.ellipse([cx - rr - 0.6, y - rr - 0.6, cx + rr + 0.6, y + rr + 0.6], fill=INK + (255,))
    d.ellipse([cx - rr, y - rr, cx + rr, y + rr], fill=GOLD[0] + (255,))
    d.ellipse([cx - rr * 0.35 - rr * 0.3, y - rr * 0.35 - rr * 0.3, cx + rr * 0.35 - rr * 0.3, y + rr * 0.35 - rr * 0.3], fill=GOLD[2] + (255,))

def erase_head(a, chin, cx, half, top=0, keep_purple=True):
  reg = np.zeros(a.shape[:2], bool); reg[top:max(0, int(chin)), max(0, int(cx - half)):int(cx + half)] = True
  if keep_purple:  # the wisps beside the head stay; old glowing eyes inside the face go
    xx = np.arange(a.shape[1])[None, :] + np.zeros((a.shape[0], 1), int)
    reg &= ~(purple(a) & (np.abs(xx - cx) > half * 0.62))
  a[reg] = 0
  return a

def put_head(img, hd, cx, chin):
  img.alpha_composite(hd, (int(round(cx - H.ANC[0])), int(round(chin - H.ANC[1]))))

def draw_fists(img, fists):
  d = ImageDraw.Draw(img)
  for fx, fy, r in fists:
    d.ellipse([fx - r - 1.1, fy - r * 0.92 - 1.1, fx + r + 1.1, fy + r * 0.92 + 1.1], fill=INK + (255,))
    d.ellipse([fx - r, fy - r * 0.92, fx + r, fy + r * 0.92], fill=SKIN[0] + (255,))
    d.chord([fx - r, fy - r * 0.92, fx + r, fy + r * 0.92], 20, 160, fill=SKIN[1] + (255,))
    for k in (-0.4, 0.15): d.line([(fx + k * r, fy - r * 0.75), (fx + k * r, fy - r * 0.2)], fill=(150, 100, 80, 255), width=1)
