#!/usr/bin/env python3
"""compare_sheet.py - whole-character contact sheet across world/, roster/, roster/vs/ and portraits/ (Issue #20).

Usage:
  python3 tools/sprite_check/compare_sheet.py gouki kurata mizuno --out /workspace/review.png
  python3 tools/sprite_check/compare_sheet.py bando --alias shigure --alias ban --out ban.png
  python3 tools/sprite_check/compare_sheet.py kurata --extra old_down=/path/old_kurata_down.webp --out k.png

For each character it finds EVERY existing asset whose file name carries the character name (or an --alias):
standing (fig / idle), hurt, down, kneel, walk / run sheets, lie strips, map sprites, battle cels and calm / angry /
beaten portraits (the _hi duplicates are skipped unless --hi). Sheets are shown as their first frame. Every tile is
labelled with its path and pixel size, scaled to a readable height, with a red ground line under single figures.
Use it before drawing (do all existing refs show the same model?) and after (does the new sprite match all of them?).
Read-only: it never edits art."""
import argparse, glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..'))
DIRS = ['portraits', 'world', 'roster', 'roster/vs']
BG = (120, 160, 120, 255); PANEL = (34, 34, 40); TILE_BG = (120, 160, 120)

def font(sz, bold=False):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/truetype/liberation/LiberationSans%s.ttf' % ('-Bold' if bold else '')]:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def category(path):
    b = os.path.basename(path).lower(); d = os.path.dirname(path)
    if d.startswith('portraits'):
        for k in ['calm', 'angry', 'beaten', 'glare', 'smirk']:
            if k in b: return (0, ['calm', 'angry', 'beaten', 'glare', 'smirk'].index(k))
        return (0, 9)
    order = [('_fig.webp', 10), ('_idle', 11), ('_fig_hurt', 12), ('_hurt', 13), ('_fig_down', 14), ('_down', 15), ('_fig_kneel', 16), ('_kneel', 16), ('_kn', 17),
             ('_walk', 20), ('_run', 21), ('_lie', 22), ('_map', 23), ('_cw', 24)]
    for suf, o in order:
        if suf.endswith('.webp'):
            if b.endswith(suf): return (1, o)
        elif suf in b: return (1, o)
    return (2, 50)

def find_assets(names, hi=False):
    pats = [re.compile(r'(^|_)%s(_|\.|\d)' % re.escape(n.lower())) for n in names]
    out = []
    for d in DIRS:
        for p in sorted(glob.glob(os.path.join(WT, d, '*.webp')) + glob.glob(os.path.join(WT, d, '*.png'))):
            b = os.path.basename(p).lower()
            if not any(pt.search(b) for pt in pats): continue
            if not hi and b.endswith('_hi.webp'): continue
            out.append(os.path.relpath(p, WT))
    return sorted(set(out), key=lambda p: (category(p), p))

def first_frame(path):
    im = Image.open(os.path.join(WT, path)).convert('RGBA')
    w, h = im.size; b = os.path.basename(path).lower()
    if w >= 800 and h >= 1000:
        cols = 8 if w >= 1600 else 4
        im = im.crop((0, 0, w // cols, h // 4))
    elif '_lie' in b and w > 2 * h:
        im = im.crop((0, 0, w // 2, h))                      # lie strips hold 2 frames side by side (672x128)
    elif w > 2.2 * h:
        n = max(2, round(w / h)); im = im.crop((0, 0, w // n, h))
    elif w > 1.6 * h and d_portraits(path) is False:
        im = im.crop((0, 0, w // 2, h))
    if im.getbbox() is None: im = Image.open(os.path.join(WT, path)).convert('RGBA')
    bb = im.getbbox()
    return (im.crop(bb) if bb else im), im.size

def d_portraits(path): return path.startswith('portraits')

KIND_OF = {0: 'portraits', 10: 'standing', 11: 'standing', 12: 'hurt', 13: 'hurt', 14: 'down', 15: 'down', 16: 'kneel', 17: 'kneel', 20: 'walk', 21: 'walk', 22: 'lie', 23: 'map', 24: 'other', 50: 'other'}

def keep(path, kinds, moods):
    grp, o = category(path)
    k = 'portraits' if grp == 0 else KIND_OF.get(o, 'other')
    if kinds and k not in kinds: return False
    if grp == 0 and 'all' not in moods:
        b = os.path.basename(path).lower()
        if not any(m in b for m in moods): return False
    return True

def main():
    ap = argparse.ArgumentParser(description='whole-character contact sheet')
    ap.add_argument('characters', nargs='+'); ap.add_argument('--out', required=True)
    ap.add_argument('--alias', action='append', default=[], help='extra name to match (e.g. --alias shigure for bando); applies to every character')
    ap.add_argument('--extra', action='append', default=[], help='extra image label=path (e.g. an old version) added to every row')
    ap.add_argument('--height', type=int, default=300, help='tile figure height in px (default 300)')
    ap.add_argument('--hi', action='store_true', help='also include portraits/*_hi.webp duplicates')
    ap.add_argument('--kinds', default='', help='comma list limiting the tiles: portraits,standing,hurt,down,kneel,walk,lie,map,other (default: all)')
    ap.add_argument('--portraits', default='calm,angry', help='which portrait moods to show (default calm,angry; use all for every mood)')
    ap.add_argument('--max-width', type=int, default=420, help='max tile width in px')
    a = ap.parse_args()
    H = a.height; PAD = 14; LBL = 64; ROWH = H + LBL + PAD * 2; NAMEW = 170
    F = font(26, True); Fs = font(20); Fn = font(30, True)
    rows = []
    kinds = set(k.strip() for k in a.kinds.split(',') if k.strip())
    moods = set(k.strip() for k in a.portraits.split(',') if k.strip())
    for ch in a.characters:
        names = [ch] + a.alias
        files = find_assets(names, a.hi)
        files = [f for f in files if keep(f, kinds, moods)]
        tiles = []
        for f in files:
            try: fr, cell = first_frame(f)
            except Exception as e: print('skip', f, e); continue
            tiles.append((f, fr, Image.open(os.path.join(WT, f)).size))
        for ex in a.extra:
            lab, p = ex.split('=', 1) if '=' in ex else (os.path.basename(ex), ex)
            im = Image.open(p).convert('RGBA'); bb = im.getbbox()
            tiles.append((lab + ' (' + p + ')', im.crop(bb) if bb else im, im.size))
        rows.append((ch, tiles))
        print('%s: %d asset(s): %s' % (ch, len(tiles), ', '.join(t[0] for t in tiles)))
    scaled = []
    for ch, tiles in rows:
        st = []
        for lab, fr, size in tiles:
            s = H / fr.height
            if fr.width * s > a.max_width: s = a.max_width / fr.width
            st.append((lab, fr.resize((max(1, round(fr.width * s)), max(1, round(fr.height * s))), Image.NEAREST if s >= 1 else Image.LANCZOS), size, s))
        scaled.append((ch, st))
    _md = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    def tile_w(t):
        lab = t[0]; short = lab if len(lab) <= 30 else '...' + lab[-27:]
        return max(t[1].width + PAD * 2, int(_md.textlength(short, font=Fs)) + 16)
    W = NAMEW + max([sum(tile_w(t) for t in st) for _, st in scaled] + [int(_md.textlength('Character compare sheet: ' + ', '.join(a.characters) + '   (portraits | standing | hurt | down | kneel | walk/run | lie | map | other)', font=Fn) + 2 * PAD)]) + PAD
    S = Image.new('RGB', (W, 70 + ROWH * len(scaled) + PAD), PANEL); D = ImageDraw.Draw(S)
    D.text((PAD, 18), 'Character compare sheet: ' + ', '.join(a.characters) + '   (portraits | standing | hurt | down | kneel | walk/run | lie | map | other)', fill=(255, 255, 255), font=Fn)
    y = 70
    for ch, st in scaled:
        D.text((PAD, y + ROWH // 2 - 16), ch, fill=(255, 255, 255), font=Fn)
        x = NAMEW
        for lab, im, size, s in st:
            tw = max(im.width + PAD * 2, int(D.textlength(lab if len(lab) <= 30 else '...' + lab[-27:], font=Fs)) + 16)
            D.rectangle([x, y + PAD, x + tw - 6, y + PAD + H + 8], fill=TILE_BG)
            by = y + PAD + 4 + H - im.height
            bg = Image.new('RGBA', im.size, TILE_BG + (255,)); bg.alpha_composite(im)
            S.paste(bg.convert('RGB'), (x + (tw - 6 - im.width) // 2, by))
            if im.height > im.width * 0.9 or '_down' in lab or '_lie' in lab:
                D.line([(x + 2, by + im.height), (x + tw - 8, by + im.height)], fill=(225, 30, 30), width=2)
            short = lab if len(lab) <= 30 else '...' + lab[-27:]
            D.text((x + 4, y + PAD + H + 12), short, fill=(235, 235, 150), font=Fs)
            D.text((x + 4, y + PAD + H + 36), '%dx%d  x%.1f' % (size[0], size[1], s), fill=(190, 190, 200), font=Fs)
            x += tw
        y += ROWH
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    S.save(a.out); print('wrote', a.out, S.size)

if __name__ == '__main__': main()
