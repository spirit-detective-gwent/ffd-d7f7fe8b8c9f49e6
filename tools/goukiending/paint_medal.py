#!/usr/bin/env python3
"""gouki-ending: code-paints world/gouki_medal.webp, the close-up of Gouki's Medallion: a black disc with a bevelled rim, a ring of twelve
Warden ward marks (each a stroke with two barbs on the right), ONE mark cut the wrong way (barbs on the left, with an ember crack through
it), the split-stone sigil in the middle, and a faint ember glow in the cracks. All PIL vector shapes; no generated art. usage: paint_medal.py OUT.webp"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]
N = 420; SS = 4; C = N * SS / 2
def P(x, y): return (x * SS, y * SS)
img = Image.new('RGBA', (N * SS, N * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
def disc(r, fill, cx=N / 2, cy=N / 2): d.ellipse([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS], fill=fill)
# soft shadow under the disc
sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh); sd.ellipse([(N / 2 - 196) * SS, (N / 2 - 186) * SS, (N / 2 + 196) * SS, (N / 2 + 206) * SS], fill=(0, 0, 0, 150))
img = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14 * SS)), img); d = ImageDraw.Draw(img)
# body: rim, bevel, face
disc(192, (8, 7, 12, 255)); disc(188, (58, 56, 70, 255)); disc(183, (22, 20, 29, 255)); disc(172, (31, 29, 40, 255))
for i, r in enumerate(range(172, 120, -4)):  # faint turned-metal rings
    d.ellipse([(N / 2 - r) * SS, (N / 2 - r) * SS, (N / 2 + r) * SS, (N / 2 + r) * SS], outline=(36 + (i % 2) * 5, 34 + (i % 2) * 5, 46 + (i % 2) * 6, 255), width=SS)
disc(124, (14, 12, 20, 255)); disc(118, (24, 22, 33, 255))
# glyph ring
def glyph(a_deg, rev, r0=128, r1=165):
    a = math.radians(a_deg); ux, uy = math.sin(a), -math.cos(a); tx, ty = math.cos(a), math.sin(a)   # radial out, tangent
    def pt(rr, off): return P(N / 2 + ux * rr + tx * off, N / 2 + uy * rr + ty * off)
    s = -1 if rev else 1
    col = (236, 176, 150, 255) if rev else (178, 160, 205, 255); w = 6 * SS // 2
    d.line([pt(r0, 0), pt(r1, 0)], fill=col, width=w)
    d.line([pt(r0 + 8, 0), pt(r0 + 24, s * 17)], fill=col, width=w)
    d.line([pt(r0 + 22, 0), pt(r0 + 38, s * 17)], fill=col, width=w)
    for rr in (r0, r1): d.ellipse([pt(rr, 0)[0] - 3 * SS, pt(rr, 0)[1] - 3 * SS, pt(rr, 0)[0] + 3 * SS, pt(rr, 0)[1] + 3 * SS], fill=col)
BAD = 4
for k in range(12): glyph(k * 30, k == BAD)
# the cut: an ember crack through the reversed mark and across the ring
random.seed(7)
a = math.radians(BAD * 30 + 15); ux, uy = math.sin(a), -math.cos(a); tx, ty = math.cos(a), math.sin(a)
pts = []; 
for rr in range(176, 106, -7): pts.append((N / 2 + ux * rr + tx * random.uniform(-4, 4), N / 2 + uy * rr + ty * random.uniform(-4, 4)))
glow = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
gd.line([P(*p) for p in pts], fill=(255, 120, 40, 255), width=6 * SS)
img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(7 * SS))); d = ImageDraw.Draw(img)
d.line([P(*p) for p in pts], fill=(255, 170, 70, 255), width=2 * SS); d.line([P(*p) for p in pts], fill=(255, 236, 190, 255), width=SS)
# centre sigil: the stone split in two halves (Blade and Flame): two crescent halves with a gap and a drifting ember
cx = cy = N / 2
disc(70, (10, 9, 15, 255)); disc(66, (30, 27, 40, 255))
d.pieslice([(cx - 52) * SS, (cy - 52) * SS, (cx + 52) * SS, (cy + 52) * SS], 100, 280, fill=(150, 168, 190, 255))      # left half, cold steel (the Blade)
d.pieslice([(cx - 52) * SS, (cy - 52) * SS, (cx + 52) * SS, (cy + 52) * SS], 280, 460, fill=(214, 112, 52, 255))      # right half, ember (the Flame)
d.polygon([P(cx - 5, cy - 56), P(cx + 7, cy - 20), P(cx - 3, cy + 4), P(cx + 8, cy + 30), P(cx - 2, cy + 56), P(cx - 12, cy + 56), P(cx - 3, cy + 28), P(cx - 14, cy + 2), P(cx - 4, cy - 22), P(cx - 15, cy - 56)], fill=(8, 7, 12, 255))
disc(52, None) if False else None
d.ellipse([(cx - 52) * SS, (cy - 52) * SS, (cx + 52) * SS, (cy + 52) * SS], outline=(8, 7, 12, 255), width=3 * SS)
# a warm bevel highlight top-left
hl = Image.new('RGBA', img.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
hd.arc([(N / 2 - 186) * SS, (N / 2 - 186) * SS, (N / 2 + 186) * SS, (N / 2 + 186) * SS], 195, 285, fill=(255, 255, 255, 120), width=4 * SS)
img = Image.alpha_composite(img, hl.filter(ImageFilter.GaussianBlur(2 * SS)))
img = img.resize((N, N), Image.LANCZOS); img.save(OUT, 'WEBP', quality=94, method=6); print('medal ->', OUT)
