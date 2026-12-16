import json, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; fr = [int(v) for v in sys.argv[3:]]
L = json.load(open(d + '/log.json')); bb = L['bbs']; last = next(b for b in bb if b)
tw, th = 360, 240; cols = 4; W = Image.new('RGB', (tw * cols, th * ((len(fr) + cols - 1) // cols)))
for k, i in enumerate(fr):
    b = bb[i] if bb[i] else last; last = b; x, y, w, h = b[:4]; im = Image.open('%s/f%04d.png' % (d, i)); Q = im.width / 390
    im = im.crop((int((x + w * 0.3) * Q), int((y + h * 0.4) * Q), int((x + w * 0.9) * Q), int((y + h) * Q))).resize((tw, th))
    dr = ImageDraw.Draw(im); dr.text((4, 2), '%d %s' % (i, b[4] if len(b) > 4 else ''), fill=(200, 0, 0)); W.paste(im, ((k % cols) * tw, (k // cols) * th))
W.save(out)
