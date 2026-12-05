# Code-painted victim variants for #9 (derived from the hand-drawn s_pony / art_gen sheets).
from PIL import Image, ImageDraw
import os, sys
W = sys.argv[1] if len(sys.argv) > 1 else 'world'
CW, CH = 208, 272
INK = (26, 20, 34, 255)

def cells(im):
    cols = im.size[0] // CW
    for r in range(4):
        for c in range(cols):
            yield r, c, (c * CW, r * CH, c * CW + CW, r * CH + CH)

def bag(d, x0, y0, w, h, col=(110, 74, 46, 255), flap=(86, 56, 34, 255)):
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=3, fill=col, outline=INK, width=2)
    d.rectangle([x0 + 2, y0 + 2, x0 + w - 2, y0 + h * 0.42], fill=flap)
    d.line([x0 + 1, y0 + h * 0.42, x0 + w - 1, y0 + h * 0.42], fill=INK, width=2)
    d.rectangle([x0 + w / 2 - 2, y0 + h * 0.36, x0 + w / 2 + 2, y0 + h * 0.52], fill=(200, 170, 90, 255))

def girl_walk(cell, r):
    bb = cell.getbbox()
    if not bb: return cell
    x0, y0, x1, y1 = bb; w, h = x1 - x0, y1 - y0
    d = ImageDraw.Draw(cell)
    S = (60, 40, 28, 255)
    if r == 0:   # front: strap over left shoulder to right hip, bag at right hip
        d.line([x0 + w * .30, y0 + h * .19, x0 + w * .80, y0 + h * .44], fill=INK, width=5); d.line([x0 + w * .30, y0 + h * .19, x0 + w * .80, y0 + h * .44], fill=S, width=3)
        bag(d, x0 + w * .66, y0 + h * .40, w * .34, h * .12)
    elif r == 3: # back: strap visible, bag at left hip (behind)
        d.line([x0 + w * .70, y0 + h * .19, x0 + w * .22, y0 + h * .44], fill=INK, width=5); d.line([x0 + w * .70, y0 + h * .19, x0 + w * .22, y0 + h * .44], fill=S, width=3)
        bag(d, x0 + w * .02, y0 + h * .40, w * .32, h * .12)
    else:        # side: bag on the hip facing the viewer
        cx = x0 + w * (.50 if r == 1 else .50)
        d.line([cx, y0 + h * .19, cx, y0 + h * .41], fill=INK, width=4); d.line([cx, y0 + h * .19, cx, y0 + h * .41], fill=S, width=2)
        bag(d, cx - w * .20, y0 + h * .40, w * .40, h * .12)
    return cell

def girl_cower(cell, r):
    # hunch: squash a little, lean in, full body kept (bottom anchored, never cropped)
    bb = cell.getbbox()
    if not bb: return cell
    src = cell.crop(bb); w, h = src.size
    nw, nh = int(w * 1.04), int(h * 0.90)
    src = src.resize((nw, nh), Image.LANCZOS)
    out = Image.new('RGBA', cell.size, (0, 0, 0, 0))
    ox = bb[0] + (w - nw) // 2 + (-4 if r == 1 else 4 if r == 2 else 0)
    out.alpha_composite(src, (max(0, ox), bb[3] - nh))
    x0, y0, x1, y1 = out.getbbox(); w, h = x1 - x0, y1 - y0
    d = ImageDraw.Draw(out)
    if r == 0:   bag(d, x0 + w * .18, y0 + h * .26, w * .64, h * .15)       # clutched at the chest
    elif r == 1: bag(d, x0 - 2, y0 + h * .27, w * .42, h * .15)
    elif r == 2: bag(d, x1 - w * .42 + 2, y0 + h * .27, w * .42, h * .15)
    else:        bag(d, x0 + w * .02, y0 + h * .40, w * .30, h * .12)
    return out

def boy(cell, r):
    bb = cell.getbbox()
    if not bb: return cell
    src = cell.crop(bb); w, h = src.size
    k = 0.86; nw, nh = int(w * k), int(h * k)
    src = src.resize((nw, nh), Image.LANCZOS)
    out = Image.new('RGBA', cell.size, (0, 0, 0, 0))
    ox = bb[0] + (w - nw) // 2
    pack = Image.new('RGBA', cell.size, (0, 0, 0, 0)); d = ImageDraw.Draw(pack)
    x0, y0 = ox, bb[3] - nh; P = (43, 58, 107, 255); P2 = (60, 80, 140, 255)
    if r == 1:   d.rounded_rectangle([x0 + nw * .55, y0 + nh * .20, x0 + nw * .90, y0 + nh * .46], radius=4, fill=P, outline=INK, width=2)
    elif r == 2: d.rounded_rectangle([x0 + nw * .10, y0 + nh * .20, x0 + nw * .45, y0 + nh * .46], radius=4, fill=P, outline=INK, width=2)
    out.alpha_composite(pack); out.alpha_composite(src, (ox, bb[3] - nh))
    d = ImageDraw.Draw(out)
    if r == 0:
        for fx in (.32, .68):
            d.line([x0 + nw * fx, y0 + nh * .20, x0 + nw * fx, y0 + nh * .42], fill=INK, width=5); d.line([x0 + nw * fx, y0 + nh * .20, x0 + nw * fx, y0 + nh * .42], fill=P2, width=3)
    elif r == 3:
        d.rounded_rectangle([x0 + nw * .20, y0 + nh * .20, x0 + nw * .80, y0 + nh * .47], radius=5, fill=P, outline=INK, width=2)
        d.rounded_rectangle([x0 + nw * .26, y0 + nh * .21, x0 + nw * .74, y0 + nh * .30], radius=4, fill=P2, outline=INK, width=2)
    else:
        sx = x0 + nw * (.62 if r == 1 else .38)
        d.line([sx, y0 + nh * .20, sx, y0 + nh * .42], fill=INK, width=4); d.line([sx, y0 + nh * .20, sx, y0 + nh * .42], fill=P2, width=2)
    return out

def build(src, dst, fn):
    im = Image.open(os.path.join(W, src + '.webp')).convert('RGBA'); out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for r, c, box in cells(im):
        out.alpha_composite(fn(im.crop(box), r), (box[0], box[1]))
    out.save(os.path.join(W, dst + '.webp'), 'WEBP', quality=90, method=6)

build('s_pony_walk', 'owv_girl_walk', girl_walk)
build('s_pony_idle', 'owv_girl_idle', girl_walk)
build('s_pony_idle', 'owv_girl_cower', girl_cower)
build('art_gen_walk', 'owv_boy_walk', boy)
build('art_gen_idle', 'owv_boy_idle', boy)
build('art_gen_cower', 'owv_boy_cower', boy)
for a, b in (('s_pony_map', 'owv_girl_map'), ('art_gen_map', 'owv_boy_map')):
    Image.open(os.path.join(W, a + '.webp')).save(os.path.join(W, b + '.webp'), 'WEBP', quality=90)
print('ok')
