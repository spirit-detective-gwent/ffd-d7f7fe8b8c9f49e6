"""v6.5.68 GGD students: handmade cel heads for the three opening-fight students (Tanaka Kenji, Mori Kenta, Kimura Goro).
Vector shapes drawn at SS x and boxed down, flat 3-tone fills + dark ink, same palette as the cel sheets they go on.
head(who, facing, s) -> RGBA image; anchor (chin/neck-top centre) at ANC=(64,96) in 1x px."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math
SS = 6
INK = (22, 18, 28, 255)
SKIN = [(244, 196, 158), (214, 160, 122), (252, 214, 182)]  # base, shade, light
PURP = (168, 96, 220); PURPL = (225, 190, 255)
CH = {
  # u: overall scale; fw face half width; fh face height (chin..crown); jaw: chin half width; hair: colors base/shade/hi
  'tanaka': dict(u=1.0, fw=13.2, fh=31, jaw=4.6, cheek=0.55, hair=[(34, 34, 48), (18, 18, 28), (78, 86, 120)], style='swept', brow=1.1),
  'mori':   dict(u=1.0, fw=14.2, fh=30, jaw=6.2, cheek=0.62, hair=[(74, 52, 40), (46, 31, 24), (128, 94, 70)], style='bowl', glasses=1, brow=0.9),
  'kimura': dict(u=1.0, fw=16.5, fh=40, jaw=9.0, cheek=0.74, hair=[(66, 64, 78), (46, 44, 58), (104, 102, 120)], style='buzz', brow=1.7, small_eye=1),
}
W0, H0 = 128, 112; ANC = (64, 100)
def _P(x, y, s): return ((ANC[0] + x * s) * SS, (ANC[1] + y * s) * SS)
def _mask(): return Image.new('L', (W0 * SS, H0 * SS), 0)
def _poly(m, pts, s, v=255):
  ImageDraw.Draw(m).polygon([_P(x, y, s) for x, y in pts], fill=v)
def _ell(m, cx, cy, rx, ry, s, v=255):
  a = _P(cx - rx, cy - ry, s); b = _P(cx + rx, cy + ry, s); ImageDraw.Draw(m).ellipse([a, b], fill=v)
def _line(img, pts, s, w, col):
  d = ImageDraw.Draw(img); P = [_P(x, y, s) for x, y in pts]; d.line(P, fill=col, width=max(1, int(w * s * SS)), joint='curve')
  r = w * s * SS / 2
  for p in (P[0], P[-1]): d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col)
def _bez(p0, p1, p2, n=12):
  return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]
def _shift(m, dx, dy, s): return ImageChops.offset(m, int(dx * s * SS), int(dy * s * SS))
def _fill(img, m, col): img.paste(Image.new('RGBA', img.size, tuple(col[:3]) + (255,)), (0, 0), m)
def _dil(m, px, s):
  r = px * s * SS
  if r < 1: return m
  b = m.filter(ImageFilter.BoxBlur(r / 1.7)).filter(ImageFilter.BoxBlur(r / 1.7))
  return b.point(lambda v: 255 if v > 18 else 0)
def _and(a, b): return ImageChops.multiply(a, b)
def _sub(a, b): return ImageChops.subtract(a, b)
def _or(a, b): return ImageChops.lighter(a, b)

def face_pts(c, side=0):
  fw, fh, jaw = c['fw'], c['fh'], c['jaw']
  if not side:  # front: crown ellipse + jaw
    pts = []
    for i in range(0, 181, 10):  # upper half ellipse, left->right
      a = math.radians(180 + i); pts.append((fw * math.cos(a), -fh * 0.52 + fh * 0.5 * math.sin(a)))
    ch = c['cheek']
    pts += [(fw * 0.98, -fh * 0.36), (fw * 0.9, -fh * 0.22)] + _bez((fw * 0.86, -fh * 0.2), (fw * ch, -fh * 0.02), (jaw, 0)) + _bez((-jaw, 0), (-fw * ch, -fh * 0.02), (-fw * 0.86, -fh * 0.2)) + [(-fw * 0.98, -fh * 0.36)]
    return pts
  # side, facing left (nose at -x)
  pts = []
  for i in range(0, 200, 10):  # back of the skull: from forehead top over the crown down the back
    a = math.radians(200 + i); pts.append((fw * 0.18 + fw * 1.02 * math.cos(a), -fh * 0.52 + fh * 0.5 * math.sin(a)))
  pts += [(fw * 0.9, -fh * 0.25), (fw * 0.35, -fh * 0.02), (-fw * 0.28, 0.6), (-fw * 0.62, -fh * 0.06), (-fw * 0.8, -fh * 0.16),
          (-fw * 0.84, -fh * 0.22), (-fw * 0.95, -fh * 0.28), (-fw * 1.08, -fh * 0.33), (-fw * 0.92, -fh * 0.38), (-fw * 0.9, -fh * 0.5), (-fw * 0.92, -fh * 0.62)]
  return pts

def hair_mask(c, facing, s):
  fw, fh = c['fw'], c['fh']; st = c['style']; m = _mask()
  vol = {'swept': 1.06, 'bowl': 1.12, 'buzz': 1.0}[st]
  if facing == 'front':
    _ell(m, 0, -fh * 0.55, fw * vol, fh * (0.5 + (vol - 1) * 0.6), s)
    win = _mask()
    if st == 'swept': hl = [(-fw * 0.94, -fh * 0.46), (-fw * 0.78, -fh * 0.64)] + _bez((-fw * 0.6, -fh * 0.72), (0, -fh * 0.8), (fw * 0.6, -fh * 0.72)) + [(fw * 0.78, -fh * 0.64), (fw * 0.94, -fh * 0.46)]
    elif st == 'bowl': hl = [(-fw * 0.99, -fh * 0.42), (-fw * 0.9, -fh * 0.58), (fw * 0.9, -fh * 0.58), (fw * 0.99, -fh * 0.42)]
    else: hl = [(-fw * 0.92, -fh * 0.52), (-fw * 0.8, -fh * 0.68)] + _bez((-fw * 0.6, -fh * 0.78), (0, -fh * 0.84), (fw * 0.6, -fh * 0.78)) + [(fw * 0.8, -fh * 0.68), (fw * 0.92, -fh * 0.52)]
    _poly(win, hl + [(fw * 1.5, -fh * 0.3), (fw * 1.5, 5), (-fw * 1.5, 5), (-fw * 1.5, -fh * 0.3)], s)
    m = _sub(m, win)
    if st == 'swept':  # a side-swept fringe falling over his left brow
      _poly(m, [(-fw * 0.45, -fh * 0.8), (fw * 0.55, -fh * 0.76), (fw * 0.66, -fh * 0.58), (fw * 0.34, -fh * 0.62), (fw * 0.1, -fh * 0.68), (-fw * 0.15, -fh * 0.73)], s)
    if st == 'bowl':
      tips = []
      for i in range(10):
        x = -fw * 0.92 + fw * 1.84 * i / 9; tips += [(x, -fh * (0.535 if i % 2 else 0.51))]
      _poly(m, tips + [(fw * 0.92, -fh * 0.66), (-fw * 0.92, -fh * 0.66)], s)
    if st == 'buzz':
      fm = _mask(); _poly(fm, face_pts(c), s); m = _and(m, _dil(fm, 1.4, s))
  elif facing == 'back':
    _ell(m, 0, -fh * 0.55, fw * vol, fh * (0.5 + (vol - 1) * 0.6), s)
    cut = _mask(); lo = {'swept': -0.2, 'bowl': -0.26, 'buzz': -0.22}[st]
    _poly(cut, [(-fw * 2, -fh * 0.2 + fh * lo * 0), (fw * 2, -fh * 0.2), (fw * 2, 8), (-fw * 2, 8)], s)
    m = _sub(m, cut)
    if st == 'swept': _poly(m, [(-fw * 0.6, -fh * 0.3), (-fw * 0.3, -fh * 0.12), (0, -fh * 0.16), (fw * 0.3, -fh * 0.12), (fw * 0.6, -fh * 0.3)], s)
    if st == 'buzz': fm = _mask(); _ell(fm, 0, -fh * 0.5, fw * 1.0, fh * 0.5, s); m = _and(m, _dil(fm, 1.0, s))
  else:  # side, facing left: hair over the crown and the back of the skull, hairline in front of the ear
    _ell(m, fw * 0.2, -fh * 0.56, fw * (vol + 0.02), fh * (0.5 + (vol - 1) * 0.6), s)
    win = _mask()
    if st == 'swept': hl = [(-fw * 1.4, -fh * 0.72), (-fw * 0.7, -fh * 0.76), (-fw * 0.3, -fh * 0.68), (fw * 0.0, -fh * 0.58), (fw * 0.08, -fh * 0.36), (fw * 0.5, -fh * 0.26), (fw * 1.0, -fh * 0.18)]
    elif st == 'bowl': hl = [(-fw * 1.4, -fh * 0.56), (-fw * 0.3, -fh * 0.56), (fw * 0.05, -fh * 0.5), (fw * 0.12, -fh * 0.32), (fw * 0.6, -fh * 0.24), (fw * 1.2, -fh * 0.24)]
    else: hl = [(-fw * 1.4, -fh * 0.8), (-fw * 0.6, -fh * 0.82), (-fw * 0.2, -fh * 0.7), (fw * 0.08, -fh * 0.52), (fw * 0.12, -fh * 0.34), (fw * 0.6, -fh * 0.26), (fw * 1.2, -fh * 0.24)]
    _poly(win, hl + [(fw * 1.6, 5), (-fw * 1.6, 5)], s); m = _sub(m, win)
    if st == 'swept': _poly(m, [(-fw * 0.3, -fh * 0.9), (-fw * 1.08, -fh * 0.7), (-fw * 0.86, -fh * 0.62), (-fw * 0.4, -fh * 0.68)], s)
    if st == 'buzz': fm = _mask(); _poly(fm, face_pts(c, 1), s); m = _and(m, _dil(fm, 1.4, s))
  return m

def head(who, facing='front', s=1.0, possessed=True, mood='neutral', canvas=None):
  global W0, H0, ANC
  keep = (W0, H0, ANC)
  if canvas: W0, H0, ANC = canvas[0], canvas[1], canvas[2]
  try: return _head(who, facing, s, possessed, mood)
  finally: W0, H0, ANC = keep
def _head(who, facing, s, possessed, mood):
  c = CH[who]; s = s * c['u']; fw, fh = c['fw'], c['fh']
  img = Image.new('RGBA', (W0 * SS, H0 * SS), (0, 0, 0, 0))
  side = facing in ('left', 'right')
  face = _mask(); _poly(face, face_pts(c, side), s)
  ears = _mask()
  if facing == 'front':
    for sx in (-1, 1): _ell(ears, sx * fw * 1.0, -fh * 0.42, fw * 0.2, fh * 0.14, s)
  elif facing == 'back':
    for sx in (-1, 1): _ell(ears, sx * fw * 1.02, -fh * 0.4, fw * 0.18, fh * 0.14, s)
  else: _ell(ears, fw * 0.32, -fh * 0.42, fw * 0.19, fh * 0.15, s)
  neck = _mask(); nw = fw * 0.5 if who != 'kimura' else fw * 0.58
  _poly(neck, [(-nw, -fh * 0.2), (nw, -fh * 0.2), (nw * 1.05, 8), (-nw * 1.05, 8)] if not side else [(-nw * 0.55, -fh * 0.12), (nw * 1.15, -fh * 0.25), (nw * 1.2, 8), (-nw * 0.6, 8)], s)
  hair = hair_mask(c, facing, s)
  if facing == 'back': face = _or(face, _mask())
  skin = _or(_or(face, ears), neck)
  sil = _or(skin, hair)
  # ink: outer silhouette, then flat fills, then inner lines
  _fill(img, _dil(sil, 2.0, s), INK)
  _fill(img, _or(_or(face, neck), ears), SKIN[0])
  # cel shade: neck under the chin, the far cheek, ear hollow
  _fill(img, _sub(neck, _shift(face, 0, 2.2, s)), SKIN[0])
  _fill(img, _sub(_and(neck, _shift(face, 0, 2.0, s)), face), SKIN[1])
  if facing == 'front':
    sh = _sub(face, _shift(face, -2.0, 0, s)); _fill(img, sh, SKIN[1])
  elif side:
    pass
  # ink between face and neck (jaw line) and ears
  jaw = _sub(_and(_dil(face, 1.4, s), _or(neck, ears)), face); _fill(img, jaw, INK)
  _fill(img, _sub(ears, _dil(face, 0.2, s)), SKIN[0])
  if facing != 'back':
    _fill(img, _sub(_and(_dil(ears, 0.01, s), _shift(ears, 1.0 if facing == 'front' else 0, 0.4, s)), face) if False else _mask(), SKIN[1])
  # hair: ink rim against skin, 3 tones
  _fill(img, _dil(hair, 1.6, s), INK)
  _fill(img, hair, c['hair'][0])
  hsh = _sub(hair, _shift(hair, -2.6 if facing != 'back' else 0, -2.4, s)); _fill(img, hsh, c['hair'][1])
  # rim light along the crown (upper-left), cel style
  rim = _sub(hair, _shift(hair, 1.4 if facing != 'right' else 1.4, 1.8, s)); top = _mask(); _poly(top, [(-fw * 2, -fh * 2), (fw * 2, -fh * 2), (fw * 2, -fh * 0.7), (-fw * 2, -fh * 0.7)], s)
  _fill(img, _and(_sub(rim, _dil(_sub(_dil(hair, 0.01, s), hair), 0.01, s)), top), c['hair'][2])
  if c['style'] == 'buzz':  # stubble dots over the cap
    d = ImageDraw.Draw(img); import random; R = random.Random(7)
    hp = hair.load()
    for k in range(int(220 * s * s)):
      x = R.randrange(hair.width); y = R.randrange(hair.height)
      if hp[x, y] > 200: d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=c['hair'][1] + (255,))
  # strand lines
  if c['style'] == 'swept' and facing == 'front':
    _line(img, _bez((-fw * 0.1, -fh * 0.88), (fw * 0.2, -fh * 0.72), (fw * 0.36, -fh * 0.55)), s, 0.8, INK)
    _line(img, _bez((-fw * 0.55, -fh * 0.82), (-fw * 0.5, -fh * 0.66), (-fw * 0.7, -fh * 0.55)), s, 0.7, INK)
  if c['style'] == 'bowl' and facing == 'front':
    for x in (-0.45, 0.0, 0.45): _line(img, [(fw * x, -fh * 0.62), (fw * x * 1.05, -fh * 0.48)], s, 0.6, INK)
  if facing == 'back':
    if c['style'] != 'buzz': _line(img, _bez((-fw * 0.2, -fh * 0.92), (0, -fh * 0.6), (fw * 0.1, -fh * 0.28)), s, 0.7, INK)
    return _done(img)
  # ---- features ----
  ey = -fh * 0.43; ex = fw * 0.44
  eyes = [(-ex, ey), (ex, ey)] if not side else [(-fw * 0.6, ey)]
  ew = fw * (0.2 if c.get('small_eye') else 0.26); eh = fh * (0.05 if c.get('small_eye') else 0.065)
  for i, (x, y) in enumerate(eyes):
    m = _mask(); w = ew * (0.75 if side else 1)
    _poly(m, [(x - w, y), (x - w * 0.3, y - eh * 1.1), (x + w * 0.6, y - eh * 0.9), (x + w, y - eh * 0.1), (x + w * 0.4, y + eh), (x - w * 0.5, y + eh * 0.8)], s)
    _fill(img, m, (250, 245, 255))
    ir = _mask(); _ell(ir, x + (0 if not side else -w * 0.2), y + eh * 0.1, w * 0.5, eh * 1.05, s); ir = _and(ir, m)
    _fill(img, ir, PURP if possessed else (60, 44, 40))
    pu = _mask(); _ell(pu, x + (0 if not side else -w * 0.2), y + eh * 0.1, w * 0.18, eh * 0.4, s); _fill(img, _and(pu, m), PURPL if possessed else INK)
    _line(img, [(x - w * 1.05, y + 0.1), (x - w * 0.3, y - eh * 1.15), (x + w * 0.6, y - eh * 0.95), (x + w * 1.05, y - eh * 0.05)], s, 1.0, INK)
    # brow
    bt = c['brow']; by = y - fh * 0.11; sx = -1 if x < 0 else 1
    if side: _line(img, [(x - w * 1.1, by + 0.4), (x + w * 0.9, by - 0.2)], s, bt, INK)
    else:
      di, do = {'angry': (eh * 1.5, -eh * 0.6), 'beaten': (-eh * 1.3, eh * 0.4)}.get(mood, (0.3, -0.5))
      _line(img, [(x - sx * w * 0.95, by + di), (x + sx * w * 1.0, by + do)][::sx], s, bt, INK)
    if mood == 'beaten':  # heavy lids: the upper half of the eye goes under the lid
      lid = _mask(); _poly(lid, [(x - w * 1.2, y - eh * 1.6), (x + w * 1.2, y - eh * 1.6), (x + w * 1.2, y - eh * 0.05), (x - w * 1.2, y - eh * 0.05)], s); _fill(img, _and(lid, m), SKIN[1])
      _line(img, [(x - w * 1.05, y - eh * 0.05), (x + w * 1.05, y - eh * 0.05)], s, 1.0, INK)
  # nose + mouth
  if not side:
    _line(img, [(fw * 0.06, -fh * 0.31), (-fw * 0.06, -fh * 0.23)], s, 0.75, SKIN[1] + (255,))
    mw = fw * (0.26 if who != 'kimura' else 0.3)
    if mood == 'angry':  # teeth bared
      tm = _mask(); _poly(tm, [(-mw * 1.15, -fh * 0.16), (mw * 1.15, -fh * 0.16), (mw * 0.9, -fh * 0.095), (-mw * 0.9, -fh * 0.095)], s)
      _fill(img, _dil(tm, 0.7, s), INK); _fill(img, tm, (246, 244, 240))
      _line(img, [(-mw * 1.05, -fh * 0.128), (mw * 1.05, -fh * 0.128)], s, 0.35, (150, 140, 140, 255))
      for q in (-0.5, 0, 0.5): _line(img, [(mw * q, -fh * 0.158), (mw * q, -fh * 0.1)], s, 0.25, (150, 140, 140, 255))
    elif mood == 'beaten':
      _line(img, _bez((-mw * 0.8, -fh * 0.115), (0, -fh * 0.15), (mw * 0.8, -fh * 0.115)), s, 0.8, INK)
      br = _mask(); _ell(br, fw * 0.5, -fh * 0.27, fw * 0.2, fh * 0.07, s); _fill(img, _and(br, face), (214, 140, 140))  # the bruise from Ryo's jab
      _line(img, [(fw * 0.82, -fh * 0.62), (fw * 0.9, -fh * 0.52)], s, 0.6, (170, 210, 240, 255))  # a bead of sweat
    else:
      _line(img, _bez((-mw, -fh * 0.13), (0, -fh * 0.15), (mw, -fh * 0.125)), s, 0.9, INK)
  else:
    _line(img, [(-fw * 0.7, -fh * 0.13), (-fw * 0.52, -fh * 0.13)], s, 0.8, INK)
    _line(img, _bez((fw * 0.2, -fh * 0.47), (fw * 0.5, -fh * 0.44), (fw * 0.38, -fh * 0.3)), s, 0.6, INK)  # ear curl
  if c.get('glasses'):
    gl = (30, 26, 36, 255)
    for x, y in eyes:
      r = fw * 0.34
      if not side:
        for k in range(2):
          a = _P(x - r, y - r * 0.85, s); b = _P(x + r, y + r * 0.85, s); ImageDraw.Draw(img).ellipse([a, b], outline=gl, width=int(0.85 * s * SS))
      else:
        a = _P(x - r * 0.55, y - r * 0.85, s); b = _P(x + r * 0.55, y + r * 0.85, s); ImageDraw.Draw(img).ellipse([a, b], outline=gl, width=int(0.85 * s * SS))
        _line(img, [(x + r * 0.55, y - 0.3), (fw * 0.3, -fh * 0.42)], s, 0.75, gl)
    if not side:
      _line(img, [(-ex + fw * 0.34, ey - 0.4), (ex - fw * 0.34, ey - 0.4)], s, 0.75, gl)
      # lens glint
      for x, y in eyes: _line(img, [(x - fw * 0.2, y - fh * 0.05), (x - fw * 0.08, y - fh * 0.08)], s, 0.5, (235, 235, 255, 200))
  return _done(img)

def _done(img): return img.resize((W0, H0), Image.LANCZOS)

def flipped(who, s=1.0, possessed=True):
  return {'front': head(who, 'front', s, possessed), 'back': head(who, 'back', s, possessed), 'left': head(who, 'left', s, possessed), 'right': head(who, 'left', s, possessed).transpose(Image.FLIP_LEFT_RIGHT)}

if __name__ == '__main__':
  import sys
  S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
  out = Image.new('RGBA', (W0 * 4, H0 * 3), (120, 200, 120, 255))
  for j, w in enumerate(['tanaka', 'mori', 'kimura']):
    for i, f in enumerate(['front', 'left', 'right', 'back']):
      h = head(w, f, S) if f != 'right' else head(w, 'left', S).transpose(Image.FLIP_LEFT_RIGHT)
      out.alpha_composite(h, (i * W0, j * H0))
  out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/heads.png')
