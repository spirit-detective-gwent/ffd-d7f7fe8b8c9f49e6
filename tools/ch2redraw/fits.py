#!/workspace/pwenv/bin/python3
# fits.py stem...: DOWN_FIT [K, x0, x1, yb] and LIE_FIT values measured from the baked sheets (same rule as the downsz notes in index.html:
# x0..x1 = body columns of the 248x224 down art, yb = the row the body rests on, lie scale = standing walk height / lying head-to-feet length)
import sys, numpy as np
from PIL import Image
def a(f): return np.array(Image.open(f).convert('RGBA'))[:, :, 3] > 40
def down(f):
    m = a(f); cols = np.where(m.any(0))[0]; rows = m.sum(1); mx = rows.max(); yb = int(np.where(rows > mx * 0.2)[0].max())
    return [0.94, int(cols.min()), int(cols.max()), yb]
def lie(stem):
    w = a(f'world/{stem}_walk.webp')[0:272, 0:208]; rs = np.where(w.any(1))[0]; hs = rs.max() - rs.min()
    l = a(f'world/{stem}_lie.webp')[0:128, 0:336]; cs = np.where(l.any(0))[0]; return round(float(hs / (cs.max() - cs.min())) * 1.0175, 4)  # 1.0175: calibrated on the Punks' listed values
for s in sys.argv[1:]:
    out = {}
    try: out['down'] = down(f'world/{s}_fig_down.webp')
    except Exception: pass
    try: out['lie'] = lie(s)
    except Exception: pass
    print(s, out)
