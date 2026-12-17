"""Plan image for the Masa depot rebuild: new rooms (labelled, doors, locks, enemies, interactables) next to the current
13-room depot and the Ch1 Library at the same scale. python3 layout.py OUT.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import ROOMS, walkable
from PIL import Image, ImageDraw, ImageFont
S = 0.3
def F(n):
    for p in ['/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()
f10s, f15b = F(11), F(15)
f10, f12, f14, f18, f24 = F(13), F(15), F(17), F(20), F(28)
# arrangement of the new rooms on the sheet (room px offsets, before scaling); boss room top right, yard bottom
POS = {'dshut': (3150, 0), 'dcold': (1220, 1400), 'dloft': (2700, 1400), 'dant': (4040, 1400), 'dclock': (0, 2450), 'dbay': (1220, 2450), 'dbike': (2700, 2450), 'dyard': (1220, 3600)}
LIB = [('foyer', 1036, 777), ('hall', 1267, 950), ('peri', 1024, 1024), ('av', 777, 1036), ('stacks', 864, 1152), ('carrels', 1344, 756), ('office', 921, 921), ('copy', 921, 921), ('gallery', 1536, 864), ('ante', 1152, 864), ('archive', 1324, 993), ('safeA', 870, 870), ('safeB', 870, 870)]
OLD = ['dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant', 'dshut']
LOCKC = {'padlock': (230, 170, 60), 'chain': (230, 170, 60), 'liftkey': (230, 120, 60), 'clockout': (220, 80, 80), 'bar_in': (200, 90, 220), 'bar_here': (200, 90, 220)}
def main(out):
    W, H = 2700, 1560
    im = Image.new('RGB', (W, H), (18, 20, 26)); g = ImageDraw.Draw(im)
    g.text((24, 14), 'Subway Freight Depot rebuild: room plan (same scale for all three, 1 px = %.1f room px)' % (1 / S), font=f24, fill=(240, 236, 226))
    ox, oy = 24, 70
    def r2(k, x, y): return (ox + (POS[k][0] + x) * S, oy + (POS[k][1] + y) * S)
    tot = 0; totw = 0
    for k, R in ROOMS.items():
        w, h = R['size']; wall = R['wall']; x0, y0 = r2(k, 0, 0); x1, y1 = r2(k, w, h)
        g.rectangle([x0, y0, x1, y1], fill=(44, 46, 54), outline=(120, 124, 136), width=2)
        g.rectangle([x0, y0, x1, r2(k, 0, wall)[1]], fill=(70, 74, 84))
        fl = walkable(k); a = r2(k, fl[0], fl[1]); b = r2(k, fl[2], fl[3])
        g.rectangle([a[0], a[1], b[0], b[1]], fill=(92, 90, 96) if not R.get('safe') else (70, 100, 84))
        area = (fl[2] - fl[0]) * (fl[3] - fl[1])
        for p in R['props']:
            if p.get('wallprop'):
                pa = r2(k, p['x'], p['y']); pb = r2(k, p['x'] + p['w'], p['y'] + p['h']); g.rectangle([pa[0], pa[1], pb[0], pb[1]], outline=(255, 214, 120) if p.get('ins') else (150, 150, 150), width=2); continue
            pw, pd = p.get('w', 60), p.get('d', 40)
            if p['t'] == 'bike': pw, pd = 80, 120
            if p['t'] == 'forklift': pw, pd = 160, 110
            if p['t'] == 'tires': pw, pd = 90, 60
            if p['t'] == 'cone': pw, pd = 20, 20
            if p['t'] == 'jack': pw, pd = 60, 40
            if p['t'] == 'drums': pw = 70 * p.get('n', 2) + 10
            pa = r2(k, p['x'], p['y']); pb = r2(k, p['x'] + pw, p['y'] + pd)
            if p.get('solid', 1): area -= pw * pd
            g.rectangle([pa[0], pa[1], pb[0], pb[1]], fill=(140, 112, 82) if p.get('solid', 1) else (90, 90, 90), outline=(255, 214, 120) if p.get('ins') or p.get('rest') else (30, 26, 24), width=2)
            if p.get('ins') or p.get('rest'): g.text((pa[0] + 2, pa[1] - 12), ('\u2726 ' + (p['ins']['id'] if p.get('ins') else 'REST')), font=f10, fill=(255, 220, 140))
        tot += w * h; totw += area
        for d in R['doors']:
            side, at = d['side'], d['at']
            if side == 'N': c = r2(k, at, wall); box = [c[0] - 52 * S, c[1] - 120 * S, c[0] + 52 * S, c[1]]
            elif side == 'S': c = r2(k, at, h); box = [c[0] - 52 * S, c[1] - 56 * S, c[0] + 52 * S, c[1]]
            elif side == 'W': c = r2(k, 0, at); box = [c[0], c[1] - 70 * S, c[0] + 64 * S, c[1] + 70 * S]
            else: xx = d.get('x', w); c = r2(k, xx, at); box = [c[0] - 64 * S, c[1] - 70 * S, c[0], c[1] + 70 * S]
            col = LOCKC.get(d.get('lock'), (90, 200, 120))
            g.rectangle(box, fill=col, outline=(250, 250, 250), width=1)
            lab = ('\u2192' + d['to']) + ((' [' + d['lock'] + ']') if d.get('lock') else '')
            tx = box[0] if side != 'E' else box[0] - 70; ty = box[1] - 13 if side in 'N' else box[3] + 1 if side == 'S' else box[3] + 1
            g.text((tx, ty), lab, font=f10, fill=col)
        if R.get('lift'):
            L = R['lift']; c = r2(k, L['at'], wall); g.rectangle([c[0] - 70 * S, c[1] - 120 * S, c[0] + 70 * S, c[1]], fill=(80, 140, 200), outline=(250, 250, 250)); g.text((c[0] - 70 * S, c[1] - 132 * S), 'freight lift', font=f10, fill=(140, 190, 240))
        for s in R.get('spawns', []):
            c = r2(k, s[1], s[2]); g.ellipse([c[0] - 7, c[1] - 7, c[0] + 7, c[1] + 7], fill=(230, 90, 60), outline=(255, 255, 255)); g.text((c[0] + 8, c[1] - 7), s[0], font=f12, fill=(255, 150, 120))
        for n in R.get('npcs', []):
            c = r2(k, *n['at']); g.ellipse([c[0] - 7, c[1] - 7, c[0] + 7, c[1] + 7], fill=(190, 120, 240) if n['id'] == 'mb2_depot' else (120, 200, 240), outline=(255, 255, 255))
        g.text((x0 + 4, y0 + 2), R['name'], font=f14, fill=(250, 250, 250))
        g.text((x0 + 4, y1 + 2), '%s  %dx%d  floor %.2fM' % (k, w, h, area / 1e6), font=f12, fill=(190, 196, 210))
        R['_walk'] = area
    # legend
    lx, ly = 1640, 1250
    items = [((90, 200, 120), 'open door (walk in)'), ((230, 170, 60), 'key door (padlock / chain)'), ((230, 120, 60), 'lift-key door'), ((220, 80, 80), 'shutter door: Clock Out 4/4'), ((200, 90, 220), 'barred fire door (Gouki kit): shortcut'), ((80, 140, 200), 'freight lift (breaker)'), ((230, 90, 60), 'patrol (R Rider/Dock Hand, L Loader, M Mechanic)'), ((255, 214, 120), '\u2726 interactable (sparkle)'), ((70, 100, 84), 'safe room floor')]
    for i, (c, t) in enumerate(items):
        yy = ly + 0 + (i % 5) * 22; xx = lx + (i // 5) * 520
        g.rectangle([xx, yy, xx + 16, yy + 14], fill=c); g.text((xx + 22, yy - 2), t, font=f12, fill=(220, 220, 220))
    S2 = 0.06; cx0 = 1640; cy0 = 90
    g.text((cx0, cy0 - 30), 'Same scale (1 px = %d room px)' % round(1 / S2), font=f18, fill=(240, 220, 200))
    def tile(lst, x0, y0, cols, col, title):
        g.text((x0, y0), title, font=f15b, fill=col); y0 += 26; x = x0; y = y0; rowh = 0; n = 0
        for (nm, w, h) in lst:
            if n and n % cols == 0: x = x0; y += rowh + 6; rowh = 0
            g.rectangle([x, y, x + w * S2, y + h * S2], outline=col, width=2); g.text((x + 2, y + 1), nm, font=f10s, fill=col)
            x += w * S2 + 6; rowh = max(rowh, h * S2); n += 1
        return y + rowh + 20
    y = tile([(k, 1600, 1125) for k in OLD], cx0, cy0, 5, (220, 120, 120), 'CURRENT depot: 13 rooms, all 1600x1125 (23.4M px)')
    y = tile([(n, w, h) for n, w, h in LIB], cx0, y, 5, (120, 180, 230), 'Ch1 LIBRARY: 13 rooms (12.7M px)')
    y = tile([(k, R['size'][0], R['size'][1]) for k, R in ROOMS.items()], cx0, y, 5, (120, 210, 140), 'NEW depot: 8 rooms (%.1fM px)' % (tot / 1e6))
    libT = sum(w * h for _, w, h in LIB); oldT = 13 * 1600 * 1125
    g.text((cx0, y), 'Room canvas: %.1fM now -> %.1fM (%.0f%%); Library %.1fM.' % (oldT / 1e6, tot / 1e6, 100 * tot / oldT, libT / 1e6), font=f14, fill=(230, 230, 230))
    g.text((cx0, y + 24), 'Walkable floor: ~10.75M now -> ~%.1fM (about %.0f%%).' % (totw / 1e6, 100 * totw / 10.75e6), font=f14, fill=(230, 230, 230))
    g.text((cx0, y + 48), 'Regular enemies: 23 now -> 8 (4 pairs), all ambushable.', font=f14, fill=(230, 230, 230))
    im.save(out); print('saved', out, 'canvas', tot, 'walk', totw, 'lib', libT)
if __name__ == '__main__': main(sys.argv[1])
