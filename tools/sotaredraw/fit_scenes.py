#!/usr/bin/env python3
"""fit_scenes.py <bakedir> <olddir> <outdir>: fits the raw Sota scene bakes into the old canvases (same px size): sota_piano / dl_boy_sit / dl_boy_sitf by the
old figure's bbox (same height, same bottom-centre); s_boy_cuhd = the two gut-punch frames cropped as the old head-and-chest close-up (hair top at the
old top, chest width at the bottom row matched to the old one). Other bakes (s_boy_gf, boy_sit, lshp_boy_sit) are already in the old layout and are copied."""
import sys, os, shutil
import numpy as np
from PIL import Image
B, O, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
def bbfit(raw, old, out):
    r = Image.open(raw).convert('RGBA'); o = Image.open(old).convert('RGBA'); rb, ob = r.getbbox(), o.getbbox(); c = r.crop(rb)
    s = (ob[3] - ob[1]) / c.height; c = c.resize((max(1, round(c.width * s)), round(c.height * s)), Image.LANCZOS)
    if c.width > o.width: s2 = o.width / c.width; c = c.resize((o.width, round(c.height * s2)), Image.LANCZOS)
    n = Image.new('RGBA', o.size, (0, 0, 0, 0)); x = round((ob[0] + ob[2]) / 2 - c.width / 2); x = max(0, min(o.width - c.width, x)); n.paste(c, (x, ob[3] - c.height), c); n.save(out, quality=94)
def cuhd(raw, old, out):
    r = Image.open(raw).convert('RGBA'); o = Image.open(old).convert('RGBA'); FW, FH = o.width // 2, o.height; n = Image.new('RGBA', o.size, (0, 0, 0, 0))
    for f in range(2):
        of = np.asarray(o.crop((f * FW, 0, (f + 1) * FW, FH)))[:, :, 3] > 100; rf_im = r.crop((f * (r.width // 2), 0, (f + 1) * (r.width // 2), r.height)); rf = np.asarray(rf_im)[:, :, 3] > 100
        ot = np.where(of.any(1))[0][0]; ow = np.where(of[-1])[0]; owid = ow.max() - ow.min(); ocx = (ow.max() + ow.min()) / 2
        rt = np.where(rf.any(1))[0][0]; best = None
        for s in np.linspace(0.6, 3.0, 241):
            row = int(rt + (FH - ot) / s)
            if row >= rf.shape[0]: continue
            xs = np.where(rf[row])[0]
            if not len(xs): continue
            d = abs((xs.max() - xs.min()) * s - owid)
            if best is None or d < best[0]: best = (d, s, (xs.max() + xs.min()) / 2)
        _, s, rcx = best; big = rf_im.resize((round(rf_im.width * s), round(rf_im.height * s)), Image.LANCZOS)
        x0 = round(rcx * s - ocx); y0 = round(rt * s - ot); fr = big.crop((x0, y0, x0 + FW, y0 + FH)); n.paste(fr, (f * FW, 0), fr)
    n.save(out, quality=92)
bbfit(f'{B}/raw_sota_piano.webp', f'{O}/sota_piano.png', f'{OUT}/sota_piano.webp')
# from behind the bench sits between us and his seat: the (unchanged) piano_bench prop goes over him, the way the old frame had it
_f = Image.open(f'{OUT}/sota_piano.webp').convert('RGBA'); _b = Image.open(f'{O}/piano_bench.png').convert('RGBA'); Image.alpha_composite(_f, _b).save(f'{OUT}/sota_piano.webp', quality=94)
bbfit(f'{B}/raw_dl_boy_sit.webp', f'{O}/dl_boy_sit.png', f'{OUT}/dl_boy_sit.webp')
bbfit(f'{B}/raw_dl_boy_sitf.webp', f'{O}/dl_boy_sitf.png', f'{OUT}/dl_boy_sitf.webp')
cuhd(f'{B}/raw_s_boy_cuhd.webp', f'{O}/s_boy_cuhd.png', f'{OUT}/s_boy_cuhd.webp')
for k in ('s_boy_gf', 'boy_sit', 'lshp_boy_sit'): shutil.copyfile(f'{B}/{k}.webp', f'{OUT}/{k}.webp')
print('fit ok')
