import json, sys, bisect, subprocess, shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
RUN = Path(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
L = json.load(open(RUN / 'log.json')); F = L['frames']; E = L['ev']; D = 2; CY = L.get('clipy', 0); SLOW = float(sys.argv[3]) if len(sys.argv) > 3 else 1
FT = [f[0] for f in F]
NAMES = ['tanaka', 'mori', 'kimura']; FULL = ['Tanaka Kenji', 'Mori Kenta', 'Kimura Goro']
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: FONT = ImageFont.load_default()
def frame_at(t):
  i = bisect.bisect_right(FT, t) - 1; return RUN / 'frames' / F[max(0, i)][1]
def ev(name): return [e for e in E if e[1] == name]
def rect_at(t, i):
  R = sorted([e for e in E if e[2]], key=lambda e: e[0]); j = bisect.bisect_right([e[0] for e in R], t)
  if j <= 0: return R[0][2][i]
  if j >= len(R): return R[-1][2][i]
  a, b = R[j - 1], R[j]; u = (t - a[0]) / max(1, b[0] - a[0]); u = u if b[0] - a[0] < 4000 else (0 if u < 0.5 else 1)
  return [a[2][i][q] + (b[2][i][q] - a[2][i][q]) * u for q in range(4)]
def crop(t, i, size=124, out=540, cap=''):
  x, y, w, h = rect_at(t, i); cx, cy = x + w / 2, y + h * 0.55
  im = Image.open(frame_at(t)).convert('RGB')
  cy -= CY; box = [int((cx - size / 2) * D), int((cy - size / 2) * D), int((cx + size / 2) * D), int((cy + size / 2) * D)]
  c = im.crop(box).resize((out, out), Image.LANCZOS)
  if cap:
    d = ImageDraw.Draw(c); d.rectangle([0, out - 34, out, out], fill=(0, 0, 0)); d.text((10, out - 29), cap, fill=(255, 255, 255), font=FONT)
  return c
for i, nm in enumerate(NAMES):
  kn = ev('world:open:kneel1:%d' % (i + 1))[0][0]; r0 = ev('world:cin:rise:fr:%d:0' % i)[0][0]; r9 = ev('world:cin:rise:fr:%d:9' % i)[0][0]
  segs = [(max(FT[0], kn - 1.0e3), kn + 2.2e3, FULL[i] + ' - kneels after the fight', 1), (r0 - 1.0e3, r0, FULL[i] + ' - tries to get up, falls back', 1), (r0, r9 + 650 * SLOW, FULL[i] + ' - tries to get up, falls back', SLOW), (r9 + 650 * SLOW, r9 + 650 * SLOW + 1.0e3, FULL[i] + ' - tries to get up, falls back', 1)]
  tmp = OUT / ('_tmp_' + nm); shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir()
  n = 0
  for a, b, cap, sp in segs:
    t = a
    while t < b: crop(t, i, cap=cap).save(tmp / f'{n:05d}.png'); n += 1; t += sp * 1000 / 30
  mp4 = OUT / f'{i + 1:02d}_{nm}_kneel_rise_fall.mp4'
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', str(tmp / '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', str(mp4)], check=True)
  shutil.rmtree(tmp)
  fr = lambda f: ev('world:cin:rise:fr:%d:%d' % (i, f))[0][0] + 40
  keys = [(kn + 900, 'a_kneel', 'kneeling after the fight'), (fr(4), 'b_rise', 'rise attempt (wobble, wisps flare)'), (fr(7), 'c_fail', 'legs give out'), (fr(9), 'd_slump', 'back down (dust, wisps fade)')]
  for t, k, cap in keys: crop(t, i, out=600, cap=FULL[i] + ' - ' + cap).save(OUT / f'{i + 1:02d}_{nm}_{k}.png')
  print(nm, mp4, n, 'frames')
# one wide still of all three mid-rise, uncropped
Image.open(frame_at(ev('world:cin:rise:fr:2:4')[0][0] + 40)).save(OUT / '00_all_three_rise_full.png')
