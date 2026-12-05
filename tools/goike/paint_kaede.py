"""Hoshino Kaede (the potter Ryo freed in the Art Wing) as the raid's victim: sit / drained / dead / sheet poses built from her OWN painted
overworld sheet (kaedef_idle from cae5a5c index.html): head, bun, torso, apron, skirt, legs and shoes are her existing pixels, re-posed
(skirt+apron rotated into a lap, legs hung over the cot edge, torso folded forward, front frame laid in bed). Only the pillow, blanket
and sheet drape are painted new (polygons + outline). No generated art. Output: tools/goike/kaede_assets.json + shots/kaede_sheet_v3.png"""
import re, base64, io, json, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src = subprocess.run(['git', 'show', 'cae5a5c:index.html'], capture_output=True, text=True, cwd='/workspace/goike-nurse/wt').stdout
m = re.search(r'["\']kaedef_idle["\']\s*:\s*["\'](data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)', src)
A = Image.open(io.BytesIO(base64.b64decode(m.group(1).split(',')[1]))).convert('RGBA')
FRONT = A.crop((0, 0, 208, 272)); SIDE = A.crop((0, 272, 208, 544))
OL = (22, 15, 28, 255)
def wipe(img, x0, y0, x1, y1, test):
    px = img.load()
    for y in range(max(0, y0), min(img.height, y1)):
        for x in range(max(0, x0), min(img.width, x1)):
            r, g, b, a = px[x, y]
            if a and test(r, g, b): px[x, y] = (0, 0, 0, 0)
navy = lambda r, g, b: b > r + 18 and b > g + 6 and (r + g + b) < 330
brown = lambda r, g, b: r > 120 and g > 80 and b < 120 and r > b + 40 and r > g + 12
def desat(img, k=0.45, shade=1.0):
    img = img.copy(); px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if a:
                l = 0.3 * r + 0.59 * g + 0.11 * b
                px[x, y] = (int((r * k + l * (1 - k)) * shade), int((g * k + l * (1 - k)) * shade), min(255, int((b * k + l * (1 - k)) * shade + 12)), a)
    return img
def capsule(cv, x0, y0, x1, y1, fill, ow=2):
    m = Image.new('L', cv.size, 0); d = ImageDraw.Draw(m); d.rounded_rectangle((x0, y0, x1, y1), (y1 - y0) // 2, fill=255)
    ol = Image.new('RGBA', cv.size, OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(2 * ow + 1)))
    fl = Image.new('RGBA', cv.size, fill); fl.putalpha(m); cv.alpha_composite(ol); cv.alpha_composite(fl)
def sit(slump):
    cv = Image.new('RGBA', (230, 260), (0, 0, 0, 0))
    upper = SIDE.crop((70, 14, 140, 150)); wipe(upper, 0, 112, 70, 136, lambda r, g, b: navy(r, g, b) or brown(r, g, b))
    leg = SIDE.crop((80, 200, 132, 262)); bb = leg.crop((0, 0, 52, 14)).getbbox(); lx = (bb[0] + bb[2]) // 2
    from collections import Counter
    cc = Counter(); lp = leg.load()
    for yy in range(leg.height):
        for xx in range(leg.width):
            r, g, b, a = lp[xx, yy]
            if a > 200 and r > 200 and g > 140 and b > 100 and r > b + 30: cc[(r, g, b)] += 1
    SKINC = cc.most_common(1)[0][0] + (255,)
    cv.alpha_composite(leg, (56 - lx, 142))                                   # shin + sock + shoe hang from the knee (knee at x~56, y~148)
    capsule(cv, 50, 138, 82, 158, SKINC)                                       # bare thigh on the cot, knee bent at the left end
    sk = SIDE.crop((76, 122, 134, 176)).rotate(-90, expand=True)              # skirt + apron panel, waist to the right
    sk = sk.resize((56, 44), Image.LANCZOS)
    cv.alpha_composite(sk, (66, 118))                                          # the skirt drapes over the lap, hem about mid-thigh
    px0, py0 = 62, 14
    if slump:
        up = Image.new('RGBA', (230, 260), (0, 0, 0, 0)); up.alpha_composite(upper, (px0, py0))
        up = up.rotate(27, resample=Image.BICUBIC, center=(96, 126)); cv.alpha_composite(up)
    else:
        cv.alpha_composite(upper, (px0, py0))
    return desat(cv, 0.4, 0.96) if slump else cv
def smooth(mask, r=3):
    return mask.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 118 else 0)
def pillow(cv):
    m = Image.new('L', cv.size, 0); d = ImageDraw.Draw(m); d.rounded_rectangle((10, 2, 120, 58), 16, fill=255); m = smooth(m, 2)
    ol = Image.new('RGBA', cv.size, OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(5)))
    pl = Image.new('RGBA', cv.size, (238, 242, 248, 255)); pl.putalpha(m)
    cv.alpha_composite(ol); cv.alpha_composite(pl)
    d = ImageDraw.Draw(cv); d.arc((16, 8, 112, 54), 200, 340, fill=(200, 210, 224, 255), width=2)
def lying(mode='dead'):
    cv = Image.new('RGBA', (130, 275), (0, 0, 0, 0)); pillow(cv)
    body = FRONT.crop((60, 16, 150, 262))
    wipe(body, 0, 128, 90, 246, lambda r, g, b: True)                           # legs/skirt go under the blanket
    px = body.load()
    skin = px[45, 54]
    d = ImageDraw.Draw(body)
    for ex in (35, 53):
        if mode == 'dead':                                                      # eyes closed
            d.ellipse((ex - 6, 42, ex + 6, 50), fill=skin); d.line((ex - 5, 47, ex + 5, 47), fill=OL, width=1)
        elif mode == 'rest':                                                    # heavy lids: faint, awake, too tired to sit up
            d.rectangle((ex - 7, 39, ex + 7, 44), fill=skin); d.line((ex - 6, 44, ex + 6, 44), fill=OL, width=1)
        else:                                                                   # drained: eyes open and empty
            d.ellipse((ex - 5, 41, ex + 5, 50), fill=(214, 214, 224, 255)); d.ellipse((ex - 1, 44, ex + 1, 47), fill=(120, 120, 140, 255))
    cv.alpha_composite(body, (20, 10))
    # blanket: body-shaped, folded hem
    m = Image.new('L', cv.size, 0); d = ImageDraw.Draw(m)
    d.polygon([(26, 128), (104, 128), (110, 178), (106, 252), (92, 266), (66, 262), (64, 262), (38, 266), (24, 252), (20, 178)], fill=255)
    m = smooth(m, 3)
    ol = Image.new('RGBA', cv.size, OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(5)))
    bl = Image.new('RGBA', cv.size, (200, 220, 234, 255)); bl.putalpha(m)
    cv.alpha_composite(ol); cv.alpha_composite(bl)
    d = ImageDraw.Draw(cv)
    d.line((27, 134, 103, 134), fill=(236, 244, 252, 255), width=5)             # folded-over hem
    for pts in [[(52, 150), (48, 200), (44, 250)], [(80, 150), (84, 200), (88, 250)], [(34, 176), (64, 182), (96, 176)]]:
        d.line(pts, fill=(140, 176, 208, 255), width=1)
    return desat(cv, {'rest': 0.8, 'drain': 0.62, 'dead': 0.55}[mode], {'rest': 0.99, 'drain': 0.97, 'dead': 0.95}[mode])
def sheet():
    W, H = 130, 275; cv = Image.new('RGBA', (W, H), (0, 0, 0, 0)); pillow(cv)
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.ellipse((42, 18, 88, 68), fill=255)                                       # soft head under the cloth
    d.polygon([(46, 56), (84, 56), (100, 64), (112, 84), (114, 150), (112, 200), (110, 262), (96, 270), (70, 266), (60, 266), (34, 270), (20, 262), (18, 200), (16, 150), (18, 84), (34, 66)], fill=255)
    m = smooth(m, 5); h = m.filter(ImageFilter.GaussianBlur(7)); hp = h.load(); mp = m.load()
    base = (207, 224, 234)                                                       # the cot blanket's own colour
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = sh.load()
    # body-height field: head, shoulders, hips, knees and feet stand up from the flat; tucked sides stay low
    def lift(x, y):
        v = hp[x, y] / 255.0
        for cx, cy, rx, ry, a in [(65, 42, 17, 20, .55), (65, 84, 40, 14, .35), (65, 150, 30, 30, .22), (50, 214, 12, 26, .28), (80, 214, 12, 26, .28), (50, 262, 11, 7, .30), (80, 262, 11, 7, .30)]:
            v += a * max(0, 1 - (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
        return min(1.2, v)
    for y in range(H):
        for x in range(W):
            if mp[x, y]:
                k = 0.74 + 0.20 * lift(x, y); px[x, y] = (min(255, int(base[0] * k)), min(255, int(base[1] * k)), min(255, int(base[2] * k + 4)), 255)
    shadow = Image.new('RGBA', (W, H), (40, 62, 88, 255)); sm = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * 0.5))
    shadow.putalpha(ImageChops.offset(sm, 3, 5)); cv.alpha_composite(shadow)
    ring = Image.new('RGBA', (W, H), (74, 98, 126, 255)); ring.putalpha(m.filter(ImageFilter.MaxFilter(7))); cv.alpha_composite(ring)   # soft cloth edge, sits ON the mattress
    cv.alpha_composite(sh)
    d = ImageDraw.Draw(cv); fold = (126, 154, 182, 255)
    for pts in [[(30, 90), (46, 104), (52, 150)], [(100, 90), (84, 104), (78, 150)], [(22, 160), (50, 170), (65, 168), (82, 170), (108, 160)], [(40, 210), (62, 220), (90, 210)], [(42, 244), (65, 254), (88, 244)], [(24, 120), (26, 250)], [(106, 120), (104, 250)]]:
        d.line(pts, fill=fold, width=3)                                          # folds over the knees, tucked side seams
    d.line((24, 100, 106, 100), fill=(240, 247, 252, 255), width=5)             # turned-down edge across the chest
    return cv
def uri(img):
    b = io.BytesIO(); img.save(b, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def crop_tight(img, pad=2):
    bb = img.getbbox(); return img.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), bb[2] + pad, bb[3] + pad)), (max(0, bb[0] - pad), max(0, bb[1] - pad))
if __name__ == '__main__':
    r, dr, d, sh = lying('rest'), lying('drain'), lying('dead'), sheet()
    prev = Image.new('RGBA', (130 * 4 + 50, 280), (160, 176, 168, 255))
    for i, im in enumerate([r, dr, d, sh]): prev.alpha_composite(im, (10 + i * 140, 0))
    prev.save('/workspace/goike-nurse/shots/kaede_sheet_v3.png')
    meta = {'lie': {'w': 130, 'h': 275}}
    json.dump({'kaede_rest': uri(r), 'kaede_drain': uri(dr), 'kaede_dead': uri(d), 'kaede_sheet': uri(sh), 'meta': meta}, open('/workspace/goike-nurse/wt/tools/goike/kaede_assets.json', 'w')); print('ok')
