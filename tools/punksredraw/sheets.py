#!/usr/bin/env python3
"""sheets.py <newdir> <out_prefix> : review stills from baked sheets (no game needed).
 <out>_old_vs_new.png  old (git e4b0582 world/) vs new: battle fig, hurt, KO, front walk frame, side walk frame, back, per look
 <out>_walk.png        walk contact sheet (all 4 rows) per look, cells cropped
 <out>_act.png         the street-act sheets
 <out>_clips.png       board clips per look"""
import sys, os, subprocess, io
from PIL import Image, ImageDraw
NEW, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def old(f):
    b = subprocess.run(['git', '-C', ROOT, 'show', 'e4b0582:world/' + f], capture_output=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGBA')
def new(f): return Image.open(os.path.join(NEW, f)).convert('RGBA')
def cell(im, c, r, w=208, h=272): return im.crop((c * w, r * h, c * w + w, r * h + h))
BG = (86, 86, 104, 255)
def row(get, v):
    p = f'c2_punk{v}_'; ims = [get(p + 'fig.webp'), get(p + 'fig_hurt.webp'), get(p + 'fig_down.webp').crop((0, 30, 248, 224))]
    wk = get(p + 'walk.webp'); ims += [cell(wk, 1, 0), cell(wk, 2, 1), cell(wk, 1, 2), cell(wk, 3, 3)]
    W = sum(i.width for i in ims) + 8 * len(ims); H = 272; o = Image.new('RGBA', (W, H), BG); x = 4
    for i in ims: o.alpha_composite(i, (x, H - i.height)); x += i.width + 8
    return o
def oldnew():
    rows = []
    for v in ['Y1', 'Y2', 'Y3']:
        a, b = row(old, v), row(new, v); r = Image.new('RGBA', (a.width + b.width + 30, 272), BG); r.alpha_composite(a, (0, 0)); r.alpha_composite(b, (a.width + 30, 0))
        ImageDraw.Draw(r).line([(a.width + 14, 0), (a.width + 14, 272)], fill=(255, 220, 80, 255), width=3); rows.append(r)
    o = Image.new('RGBA', (rows[0].width, 272 * 3 + 30), BG); d = ImageDraw.Draw(o); d.text((10, 6), 'OLD (live sheets)', fill='white'); d.text((rows[0].width // 2 + 20, 6), 'NEW (punks.js)', fill='white')
    for i, r in enumerate(rows): o.alpha_composite(r, (0, 30 + i * 272))
    o.save(OUT + '_old_vs_new.png')
def walk():
    ims = []
    for v in ['Y1', 'Y2', 'Y3']:
        wk = new(f'c2_punk{v}_walk.webp'); ims.append(wk.resize((wk.width // 2, wk.height // 2)))
    o = Image.new('RGBA', (ims[0].width * 3 + 20, ims[0].height), BG)
    for i, im in enumerate(ims): o.alpha_composite(im, (i * (im.width + 10), 0))
    o.save(OUT + '_walk.png')
def act():
    ims = [new(f'c2x_act_punk{v}.webp') for v in ['Y1', 'Y2', 'Y3']]; ims = [i.resize((i.width // 2, i.height // 2)) for i in ims]
    o = Image.new('RGBA', (ims[0].width * 3 + 20, ims[0].height), BG)
    for i, im in enumerate(ims): o.alpha_composite(im, (i * (im.width + 10), 0))
    o.save(OUT + '_act.png')
def clips():
    rows = []
    for v in ['Y1', 'Y2', 'Y3']:
        for c in ['blade', 'snap', 'slouch', 'punch']: rows.append(new(f'c2_punk{v}_clip_{c}.webp'))
    W = max(r.width for r in rows); o = Image.new('RGBA', (W, sum(r.height for r in rows)), BG); y = 0
    for r in rows: o.alpha_composite(r, (0, y)); y += r.height
    o = o.resize((o.width * 2 // 3, o.height * 2 // 3)); o.save(OUT + '_clips.png')
oldnew(); walk(); act(); clips(); print('ok')
