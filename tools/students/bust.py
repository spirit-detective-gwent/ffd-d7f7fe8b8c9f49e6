"""v6.5.68 students: handmade cel dialogue busts (portraits/<key>_<mood>.webp, 360x480) for the three opening students,
in the frame of the painted busts (dark ground, purple wisps), drawn with the same head painter as their sprites."""
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
import head as H
W, Hh = 360, 480
COAT = [(22, 22, 31), (36, 37, 48), (58, 60, 76)]
WHO = {'stu_tanaka': ('tanaka', 7.4, 0.92), 'stu_mori': ('mori', 7.2, 1.0), 'stu_kimura': ('kimura', 6.2, 1.22)}
def wisp(d, x0, y0, h, amp, ph, col, w):
  pts = [(x0 + amp * math.sin(ph + t * 0.011) * (0.5 + t / h), y0 - t) for t in range(0, int(h), 3)]
  d.line(pts, fill=col, width=w, joint='curve')
def bust(key, mood):
  who, s, bw = WHO[key]; SS = 2
  img = Image.new('RGBA', (W * SS, Hh * SS), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
  for y in range(Hh * SS):  # dark ground, a touch lighter at the top
    t = y / (Hh * SS); d.line([(0, y), (W * SS, y)], fill=(int(30 - 14 * t), int(24 - 12 * t), int(40 - 16 * t), 255))
  R = random.Random(hash(key) & 0xffff)
  wl = Image.new('RGBA', img.size, (0, 0, 0, 0)); wd = ImageDraw.Draw(wl)
  al = {'beaten': 70, 'angry': 200}.get(mood, 150)
  for side in (-1, 1):
    for k in range(3):
      x0 = W * SS / 2 + side * (W * SS * (0.36 + 0.07 * k)); y0 = Hh * SS * (0.98 - 0.05 * k)
      wisp(wd, x0, y0, Hh * SS * (0.55 + 0.1 * R.random()), 26 * SS, R.random() * 6, (130, 70, 200, al), 7 * SS)
      wisp(wd, x0, y0, Hh * SS * (0.5 + 0.1 * R.random()), 26 * SS, R.random() * 6, (190, 150, 255, int(al * 0.8)), 2 * SS)
  img.alpha_composite(wl.filter(ImageFilter.GaussianBlur(1.2 * SS)))
  # shoulders: a closed black gakuran with the stand collar, white collar edge, gold buttons
  cx = W * SS / 2; ny = Hh * SS * 0.72; sw = W * SS * 0.46 * bw
  body = [(cx - sw, Hh * SS), (cx - sw * 0.96, ny + 70 * SS), (cx - sw * 0.7, ny + 16 * SS), (cx - 50 * SS * bw, ny - 4 * SS), (cx + 50 * SS * bw, ny - 4 * SS), (cx + sw * 0.7, ny + 16 * SS), (cx + sw * 0.96, ny + 70 * SS), (cx + sw, Hh * SS)]
  d.polygon(body, fill=(14, 12, 20, 255)); inner = [(x + (6 * SS if x < cx else -6 * SS), y + 6 * SS) for x, y in body]; d.polygon(inner, fill=COAT[1])
  d.polygon([(cx - sw * 0.9, ny + 60 * SS), (cx - sw * 0.68, ny + 22 * SS), (cx - sw * 0.5, ny + 30 * SS), (cx - sw * 0.7, Hh * SS)], fill=COAT[2])  # light on his right shoulder
  d.polygon([(cx + sw * 0.5, ny + 40 * SS), (cx + sw * 0.9, ny + 70 * SS), (cx + sw * 0.94, Hh * SS), (cx + sw * 0.4, Hh * SS)], fill=COAT[0])
  # neck + head (drawn on a bust canvas, chin at the collar)
  nw = 26 * SS * bw  # neck, under the head
  d.rectangle([cx - nw, ny - 40 * SS, cx + nw, ny + 4 * SS], fill=(14, 12, 20, 255)); d.rectangle([cx - nw + 3 * SS, ny - 40 * SS, cx + nw - 3 * SS, ny + 4 * SS], fill=H.SKIN[1] + (255,) if len(H.SKIN[1]) == 3 else H.SKIN[1])
  hd = H.head(who, 'front', s, True, mood, canvas=(W, Hh, (W / 2, ny / SS - 24)))
  hd = hd.resize((W * SS, Hh * SS), Image.LANCZOS)
  img.alpha_composite(hd)
  # stand collar over the neck
  cw = 44 * SS * bw
  d.polygon([(cx - cw, ny - 2 * SS), (cx + cw, ny - 2 * SS), (cx + cw * 1.05, ny + 22 * SS), (cx, ny + 34 * SS), (cx - cw * 1.05, ny + 22 * SS)], fill=(14, 12, 20, 255))
  d.polygon([(cx - cw + 5 * SS, ny + 3 * SS), (cx + cw - 5 * SS, ny + 3 * SS), (cx + cw * 0.98, ny + 18 * SS), (cx, ny + 28 * SS), (cx - cw * 0.98, ny + 18 * SS)], fill=COAT[1])
  d.line([(cx - cw + 5 * SS, ny + 4 * SS), (cx + cw - 5 * SS, ny + 4 * SS)], fill=(238, 238, 242, 255), width=4 * SS)
  d.line([(cx, ny + 30 * SS), (cx, Hh * SS)], fill=(12, 12, 18, 255), width=3 * SS)
  for i in range(3):
    y = ny + (58 + 52 * i) * SS; r = 7 * SS
    d.ellipse([cx - r - 3 * SS, y - r - 3 * SS, cx + r + 3 * SS, y + r + 3 * SS], fill=(14, 12, 20, 255)); d.ellipse([cx - r, y - r, cx + r, y + r], fill=(196, 160, 72, 255)); d.ellipse([cx - r * 0.6, y - r * 0.7, cx, y - r * 0.1], fill=(240, 214, 140, 255))
  return img.resize((W, Hh), Image.LANCZOS)
if __name__ == '__main__':
  od = sys.argv[1]; os.makedirs(od, exist_ok=True)
  for k in WHO:
    for m in ('neutral', 'angry', 'beaten'):
      bust(k, m).convert('RGB').save(f'{od}/{k}_{m}.webp', quality=90); print(k, m)
