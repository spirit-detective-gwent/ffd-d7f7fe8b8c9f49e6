"""uniform_sets.png: every uniform set on Ryo and Aoi, one frame from every animation state"""
import sys
from PIL import Image, ImageDraw, ImageFont
from jobs_uni import SETS, grid
W = '/workspace/fff-testenv/out/v6568/tourney/world/'
NAMES = {'yankii': 'Sh\u014dwa Yankii', 'yankiil': 'Yankii Leopard', 'suit': 'Pinstripe Suit', 'kitsune': 'Syndicate Runner', 'hoodie': 'Street Hoodie', 'yuhappi': 'Yu Happi', 'rider': 'Rider Jacket', 'nightrun': 'Night Run'}
GN = {'arc': 'Punks', 'neo': 'Syndicate', 'bat': 'Hustlers', 'dep': 'Riders'}
COLS = [('walk', 0, 0, 'idle'), ('walk', 2, 1, 'walk'), ('jog', 3, 2, 'run'), ('rdy', 1, 0, 'stance'), ('kn', 0, 0, 'kneel'), ('amb', 3, 0, 'strike F'), ('amb', 3, 1, 'strike B'),
        ('ambv', 3, 0, 'strike dn'), ('ambv', 3, 2, 'strike up'), ('gym', 3, 0, 'spar'), ('gym', 3, 1, 'bag'), ('cact', 2, 0, 'eat'), ('cact', 2, 1, 'drink'), ('cact', 3, 2, 'bandage'),
        ('cact', 2, 3, 'vend'), ('cact', 4, 4, 'pick-up'), ('pat', 6, 0, 'patient'), ('sparkn', 0, 1, 'spar kneel'), ('gpick', 3, 0, 'ginger'), ('gplant', 2, 0, 'plant'),
        ('ppick', 3, 0, 'pick'), ('cin', 5, 0, 'fox-fire'), ('walk_cap', 0, 0, 'cap idle'), ('jog_cap', 3, 2, 'cap run'), ('rdy_cap', 0, 0, 'cap stance')]
def path(w, k, s, old):
    import os
    p = f'baked/of_{w}_{k}_{s}.webp'
    return p if os.path.exists(p) else W + f'of_{w}_{k}_{s}.webp'
def frame(w, k, s, c, r, old):
    base = s.replace('_cap', '')
    g = grid(w, base)
    im = Image.open(path(w, k, s, old)).convert('RGBA')
    cw, ch = g['cw'], g['ch']
    cell = im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch))
    if cw != 208:  # wide strike cells: trim to the drawn pixels
        bb = cell.getbbox()
        if bb: cell = cell.crop((max(0, bb[0] - 4), max(0, bb[1] - 4), min(cw, bb[2] + 4), ch))
    return cell
def font(sz, b=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), sz)
    except Exception: return ImageFont.load_default()
CW, CH, LW = 96, 128, 170
rows = [(g, k, w, old) for g, L in SETS.items() for (k, sr, sa, old) in L for w in ('ryo', 'aoi')]
im = Image.new('RGB', (LW + CW * len(COLS), 70 + CH * len(rows)), (26, 24, 34)); d = ImageDraw.Draw(im)
d.text((10, 8), 'Ch2 gang uniform sets \u00b7 Ryo + Aoi \u00b7 one frame of every animation state (25 shown of 28 / 27; Aoi has no fox-fire)', font=font(20, True), fill=(255, 216, 96))
for i, (s, c, r, lab) in enumerate(COLS): d.text((LW + i * CW + 4, 44), lab, font=font(12), fill=(200, 200, 220))
for j, (g, k, w, old) in enumerate(rows):
    y = 70 + j * CH
    if j % 2 == 0: d.rectangle([0, y, im.width, y + 2 * CH - 2], fill=(34, 32, 46) if (j // 2) % 2 else (40, 38, 54))
    d.text((8, y + 10), f'{GN[g]} \u00b7 set {"A" if (j // 2) % 2 == 0 else "B"}' if w == 'ryo' else '', font=font(13, True), fill=(255, 190, 120))
    d.text((8, y + 30), NAMES[k] if w == 'ryo' else '', font=font(13), fill=(230, 230, 230))
    d.text((8, y + 100), w.capitalize() + ('' if old else '  (new)') * (w == 'ryo'), font=font(12), fill=(160, 210, 255))
    for i, (s, c, r, lab) in enumerate(COLS):
        if s == 'cin' and w == 'aoi': continue
        f = frame(w, k, s, c, r, old)
        sc = min((CW - 4) / f.width, (CH - 4) / f.height)
        f = f.resize((int(f.width * sc), int(f.height * sc)), Image.LANCZOS)
        im.paste(f, (LW + i * CW + (CW - f.width) // 2, y + CH - f.height - 2), f)
out = sys.argv[1] if len(sys.argv) > 1 else 'uniform_sets.png'
im.save(out); print(out, im.size)
