"""sun1-faculty: small hand-drawn annex props -> world/sr_flyer.webp (the copier's tournament page), world/sr_coin.webp (the rummager's yen). 2x pixels."""
from pathlib import Path
from PIL import Image, ImageDraw
W = Path(__file__).resolve().parents[2] / 'world'; INK = (42, 36, 48, 255)
def flyer():
    im = Image.new('RGBA', (120, 92), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pg = Image.new('RGBA', (108, 78), (0, 0, 0, 0)); g = ImageDraw.Draw(pg)
    g.rounded_rectangle([2, 2, 105, 75], 5, fill=(248, 246, 238, 255), outline=INK, width=3)
    g.rectangle([16, 12, 92, 22], fill=INK); g.rectangle([26, 28, 82, 33], fill=(200, 50, 60, 255))
    for i, w in enumerate((76, 64, 70)): g.rectangle([16, 42 + i * 9, 16 + w, 45 + i * 9], fill=(140, 136, 150, 255))
    g.polygon([(84, 60), (100, 60), (92, 70)], fill=(200, 50, 60, 255))
    pg = pg.rotate(7, expand=True, resample=Image.BICUBIC); im.alpha_composite(pg, (2, 0)); return im
def coin():
    im = Image.new('RGBA', (64, 36), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x, y in ((22, 10), (4, 6)):
        d.ellipse([x, y + 4, x + 34, y + 22], fill=(150, 108, 24, 255), outline=(74, 52, 16, 255), width=3)
        d.ellipse([x, y, x + 34, y + 18], fill=(242, 201, 76, 255), outline=(74, 52, 16, 255), width=3)
        d.ellipse([x + 8, y + 4, x + 18, y + 9], fill=(255, 246, 176, 255))
    return im
flyer().save(W / 'sr_flyer.webp', lossless=True); coin().save(W / 'sr_coin.webp', lossless=True); print('props painted')
