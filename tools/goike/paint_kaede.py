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
def sit(slump):
    cv = Image.new('RGBA', (230, 260), (0, 0, 0, 0))
    upper = SIDE.crop((70, 14, 140, 150)); wipe(upper, 0, 112, 70, 136, lambda r, g, b: navy(r, g, b) or brown(r, g, b))
    skirt = SIDE.crop((76, 122, 134, 198)).rotate(-90, expand=True)           # waist on the right, hem to the knee
    skirt = skirt.resize((70, 50), Image.LANCZOS)
    leg = SIDE.crop((80, 196, 132, 262))
    cv.alpha_composite(leg, (34, 158))                                         # lower leg hangs over the cot edge (behind the thigh)
    cv.alpha_composite(skirt, (40, 120))
    px0, py0 = 60, 16
    if slump:
        up = Image.new('RGBA', (230, 260), (0, 0, 0, 0)); up.alpha_composite(upper, (px0, py0))
        up = up.rotate(27, resample=Image.BICUBIC, center=(94, 128)); cv.alpha_composite(up)
    else:
        cv.alpha_composite(upper, (px0, py0))
    cv.alpha_composite(skirt.crop((50, 0, 88, 42)), (84, 124)) if False else None
    return desat(cv, 0.4, 0.96) if slump else cv
def smooth(mask, r=3):
    return mask.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 118 else 0)
def pillow(cv):
    m = Image.new('L', cv.size, 0); d = ImageDraw.Draw(m); d.rounded_rectangle((10, 2, 120, 58), 16, fill=255); m = smooth(m, 2)
    ol = Image.new('RGBA', cv.size, OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(5)))
    pl = Image.new('RGBA', cv.size, (238, 242, 248, 255)); pl.putalpha(m)
    cv.alpha_composite(ol); cv.alpha_composite(pl)
    d = ImageDraw.Draw(cv); d.arc((16, 8, 112, 54), 200, 340, fill=(200, 210, 224, 255), width=2)
def lying(dead_only=True):
    cv = Image.new('RGBA', (130, 275), (0, 0, 0, 0)); pillow(cv)
    body = FRONT.crop((60, 16, 150, 262))
    wipe(body, 0, 128, 90, 246, lambda r, g, b: True)                           # legs/skirt go under the blanket
    px = body.load()
    skin = px[45, 54]
    d = ImageDraw.Draw(body)
    for ex in (35, 53):                                                         # eyes closed
        d.ellipse((ex - 6, 42, ex + 6, 50), fill=skin); d.line((ex - 5, 47, ex + 5, 47), fill=OL, width=1)
    cv.alpha_composite(body, (20, 10))
    # blanket: body-shaped, folded hem
    m = Image.new('L', cv.size, 0); d = ImageDraw.Draw(m)
    d.polygon([(26, 128), (104, 128), (110, 178), (106, 252), (92, 266), (66, 262), (64, 262), (38, 266), (24, 252), (20, 178)], fill=255)
    m = smooth(m, 3)
    ol = Image.new('RGBA', cv.size, OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(5)))
    bl = Image.new('RGBA', cv.size, (172, 204, 230, 255)); bl.putalpha(m)
    cv.alpha_composite(ol); cv.alpha_composite(bl)
    d = ImageDraw.Draw(cv)
    d.line((27, 134, 103, 134), fill=(236, 244, 252, 255), width=5)             # folded-over hem
    for pts in [[(52, 150), (48, 200), (44, 250)], [(80, 150), (84, 200), (88, 250)], [(34, 176), (64, 182), (96, 176)]]:
        d.line(pts, fill=(140, 176, 208, 255), width=1)
    return desat(cv, 0.55, 0.97)
def sheet():
    W, H = 130, 275; m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.ellipse((46, 24, 84, 70), fill=255)                                       # head under the cloth
    d.polygon([(52, 64), (78, 64), (96, 74), (112, 90), (112, 140), (106, 178), (98, 200), (92, 230), (90, 262), (74, 270), (65, 262), (56, 270), (40, 262), (38, 230), (32, 200), (24, 178), (18, 140), (18, 90), (34, 74)], fill=255)
    m = smooth(m, 4)
    h = m.filter(ImageFilter.GaussianBlur(9))
    cv = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = cv.load(); hp = h.load(); mp = m.load()
    for y in range(H):
        for x in range(W):
            if mp[x, y]:
                t = hp[x, y] / 255.0; k = 0.74 + 0.26 * t
                px[x, y] = (int(238 * k), int(243 * k), int(250 * k), 255)
    ol = Image.new('RGBA', (W, H), OL); ol.putalpha(m.filter(ImageFilter.MaxFilter(5)))
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(ol); out.alpha_composite(cv)
    d = ImageDraw.Draw(out); fold = (176, 192, 214, 255)
    d.arc((46, 32, 84, 74), 20, 160, fill=fold, width=1); d.line((62, 54, 66, 58), fill=fold)     # the face under the cloth
    for pts in [[(30, 96), (46, 110), (52, 150)], [(100, 96), (84, 110), (78, 150)], [(24, 150), (50, 160), (65, 158), (82, 160), (106, 150)],
                [(44, 196), (64, 206), (86, 196)], [(46, 236), (65, 246), (84, 236)], [(65, 160), (65, 262)], [(36, 120), (30, 160)], [(94, 120), (100, 160)]]:
        d.line(pts, fill=fold, width=1)
    return out
def uri(img):
    b = io.BytesIO(); img.save(b, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def crop_tight(img, pad=2):
    bb = img.getbbox(); return img.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), bb[2] + pad, bb[3] + pad)), (max(0, bb[0] - pad), max(0, bb[1] - pad))
if __name__ == '__main__':
    s1, s2, d, sh = sit(False), sit(True), lying(), sheet()
    prev = Image.new('RGBA', (230 * 2 + 130 * 2 + 40, 280), (160, 176, 168, 255))
    for im, x in [(s1, 0), (s2, 230), (d, 470), (sh, 610)]: prev.alpha_composite(im, (x, 0))
    prev.save('/workspace/goike-nurse/shots/kaede_sheet_v3.png')
    meta = {'sit': {'w': 230, 'h': 260, 'ax': 96, 'ay': 166}, 'lie': {'w': 130, 'h': 275}}
    json.dump({'kaede_sit': uri(s1), 'kaede_drain': uri(s2), 'kaede_dead': uri(d), 'kaede_sheet': uri(sh), 'meta': meta}, open('/workspace/goike-nurse/wt/tools/goike/kaede_assets.json', 'w')); print('ok')
