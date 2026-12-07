#!/usr/bin/env python3
"""fit.py <bakedir> <olddir> <anchors.json> <outjson>: fits the code-painted one-off stills (sit / midsit / caps / annex, sitwrap, lie)
into the old sprite canvases (same px size, same bbox bottom-centre, same seated height / lying length), so the game's SIT_ART world sizes
and LIEC frame box stay valid; writes the new ear / ofuda / spork points (percent of the sprite) for SIT_ART."""
import sys, json, os
from PIL import Image
D, OLD, AJ, OUT = sys.argv[1:5]; A = json.load(open(AJ)); meta = {}
def bb(im): return im.getbbox()
def place(new, old_im, s=None, ref=None):
    nb, ob = bb(new), bb(ref or old_im); c = new.crop(nb)
    if s is None: s = min((ob[3] - ob[1]) / c.height, (old_im.width - 2) / c.width)
    c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
    o = Image.new('RGBA', old_im.size, (0, 0, 0, 0)); cx = (ob[0] + ob[2]) / 2; x0 = round(cx - c.width / 2); y0 = ob[3] - c.height
    x0 = max(0, min(old_im.width - c.width, x0)); o.paste(c, (x0, y0), c)
    T = lambda p: [x0 + (p[0] - nb[0]) * s, y0 + (p[1] - nb[1]) * s]
    return o, s, T
for who in ('ryo', 'aoi'):
    for kind in ('sit', 'midsit'):
        old = Image.open(f'{OLD}/{who}_{kind}.png').convert('RGBA'); new = Image.open(f'{D}/{who}_{kind}.webp').convert('RGBA')
        o, s, T = place(new, old); o.save(f'{D}/fit_{who}_{kind}.webp', quality=95)
        j = A[who.upper() + ':' + kind]; K = s * 1.0
        def pts(T, W, H):
            hd, pl = T(j['head']), T(j['pel']); f = lambda p: [round(p[0] / W * 100, 2), round(p[1] / H * 100, 2)]
            return {'ear': f([hd[0] + 7 * K, hd[1] + 2 * K]), 'ofuda': f([pl[0] - 15 * K, pl[1] - 4 * K]), 'spork': f([pl[0] + 15 * K, pl[1] - 4 * K])}
        meta[f'{who}_{kind}'] = pts(T, *old.size)
        cp = f'{OLD}/{who}_{kind}_cap.png'
        if os.path.exists(cp):
            oc = Image.open(cp).convert('RGBA'); nc = Image.open(f'{D}/{who}_{kind}_cap.webp').convert('RGBA')
            o2, _, T2 = place(nc, oc, s=s, ref=oc); o2.save(f'{D}/fit_{who}_{kind}_cap.webp', quality=95); meta[f'{who}_{kind}']['cap'] = pts(T2, *oc.size)
    # lie: two identical frames (336x128 cells, window 8..328 x 8..120, ground 117)
    ol = Image.open(f'{OLD}/{who}_lie.png').convert('RGBA'); nl = Image.open(f'{D}/{who}_lie.webp').convert('RGBA')
    f0 = ol.crop((0, 0, 336, 128)); ob = bb(f0); c = nl.crop(bb(nl)); s = (ob[2] - ob[0]) / c.width; c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    o = Image.new('RGBA', ol.size, (0, 0, 0, 0))
    for fr in (0, 1): o.paste(c, (fr * 336 + ob[0], min(117, ob[3]) - c.height), c)
    o.save(f'{D}/fit_{who}_lie.webp', quality=95)
# ryo_sitwrap: already a 208x272 cell at walk scale, feet on 259
sw = Image.open(f'{D}/ryo_sitwrap.webp').convert('RGBA'); c = sw.crop(bb(sw)); o = Image.new('RGBA', (208, 272), (0, 0, 0, 0)); o.paste(c, (104 - c.width // 2, 259 - c.height), c); o.save(f'{D}/fit_ryo_sitwrap.webp', quality=95)
meta['aoi_sit_annex'] = meta['aoi_sit']
json.dump(meta, open(OUT, 'w'), indent=1); print('fit ok', OUT)
