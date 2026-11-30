#!/usr/bin/env python3
"""v6568-staffroom (GGD-107): handmade, code-drawn art for the Staff Room annex on Staff Walk and the On-Call Room re-letter.
Same flat cel style as the cafeteria / storehouse rooms (tools/baseexp/paint_rooms.py: template walls, floors, doors, Ov overlay).
  sun1-faculty (Erik approved 4 rooms, each its own size; template stretched by base()):
  world/sr_staff.webp  Staff Room 1536x864: 3 desk islands, VP head desk, confiscation box (the clue), tea, back door
  world/sr_prin.webp   Principal's Office 864x640: motto, desk (sticky note), trophy case, the pulled-out chair
  world/sr_ent.webp    Staff Entrance 1152x576: genkan, shoe lockers, staff lockers, the kit shelf
  world/sr_print.webp  Print Room 768x576: risographs, handouts, the paper cabinet (the handheld)
  world/int_staff.webp / world/int_hall_sdoor.webp: the nurse-side room is now the ON-CALL ROOM (plate re-lettered)
usage: python3 tools/staffroom/paint_annex.py [--overlay DIR]"""
import sys, json, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
WT = Path(__file__).resolve().parents[2]
ARGS = sys.argv[1:]
OVL = ARGS[ARGS.index('--overlay') + 1] if '--overlay' in ARGS else None
sys.argv = [sys.argv[0], str(WT)]
sys.path.insert(0, str(WT / 'tools/baseexp'))
import paint_rooms as PR
from paint_rooms import FRAME, BROWN, BROWN_HI, WIN, KNOB
from paint_rooms import Ov, OUT, template, floor_tile, floor_wood, door_west, door_north, gap_south, P_board, P_window, P_plant, P_locker, P_bench, P_table, P_rack
WORLD = WT / 'world'
JP = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
GEO = json.loads((WT / 'tools/staffroom/rooms.json').read_text())

def jtext(o, xy, s, size, col=OUT):
    f = ImageFont.truetype(JP, int(size * PR.K)); o.d.text((xy[0] * PR.K, xy[1] * PR.K), s, font=f, fill=col, anchor='mm')

WOOD = (176, 132, 92, 255); WOODF = (130, 96, 64, 255); PAPER = (248, 246, 238, 255)
def tdesk(o, r, rnd, mon=False):
    o.box(r, WOOD, WOODF, fh=22)
    x0, y0, x1, y1 = r
    o.rr([x1 - 34, y1 - 19, x1 - 8, y1 - 4], (150, 112, 76, 255), 1, 1.6); o.line([(x1 - 26, y1 - 11), (x1 - 16, y1 - 11)], OUT, 1.6)
    for i in range(rnd.randint(1, 3)):
        px = x0 + 8 + rnd.randint(0, int((x1 - x0) * 0.4)); py = y0 + 5 + rnd.randint(0, 6)
        o.rr([px, py, px + 22, py + 15], PAPER, 1, 1.4); o.line([(px + 4, py + 6), (px + 17, py + 6)], (150, 150, 160, 255), 1.2)
    if mon:
        mx = x0 + (x1 - x0) * 0.62
        o.rr([mx - 16, y0 - 14, mx + 16, y0 + 10], (60, 66, 80, 255), 2, 2); o.rr([mx - 12, y0 - 10, mx + 12, y0 + 5], (140, 190, 210, 255), 1, 0)

def chair(o, x, y, col=(70, 84, 104, 255)):
    o.rr([x, y, x + 30, y + 11], col, 4, 2); o.rr([x + 4, y + 11, x + 26, y + 22], (56, 66, 82, 255), 3, 2)

def island(o, x, y, rnd, cols=3, w=96, h=58):
    for r in range(2):
        for c in range(cols):
            x0 = x + c * (w + 2); y0 = y + r * (h + 2)
            if r == 0: chair(o, x0 + w / 2 - 15, y0 - 20)
    for r in range(2):
        for c in range(cols):
            x0 = x + c * (w + 2); y0 = y + r * (h + 2)
            tdesk(o, [x0, y0, x0 + w, y0 + h], rnd, mon=(r == 0 and c % 2 == 0))
    for c in range(cols): chair(o, x + c * (w + 2) + w / 2 - 15, y + 2 * (h + 2) + 2)

def pigeon(o, r):
    o.box(r, (196, 158, 116, 255), (150, 112, 76, 255), fh=10)
    x0, y0, x1, y1 = r; cw = (x1 - x0 - 8) / 8; ch = (y1 - y0 - 18) / 3
    rnd = random.Random(7)
    for j in range(3):
        for i in range(8):
            a = [x0 + 4 + i * cw + 1, y0 + 4 + j * ch + 1, x0 + 4 + (i + 1) * cw - 1, y0 + 4 + (j + 1) * ch - 1]
            o.rr(a, (120, 86, 56, 255), 1, 1.2)
            if rnd.random() < 0.5: o.rr([a[0] + 2, a[1] + 3, a[2] - 2, a[3] - 1], PAPER, 0, 0)

def timetable(o, r):
    o.rr(r, (246, 248, 244, 255), 2, 2.4); x0, y0, x1, y1 = r
    o.rr([x0, y0, x1, y0 + 18], (70, 110, 170, 255), 2, 2); o.text(((x0 + x1) / 2, y0 + 10), 'TIMETABLE', 10, (240, 244, 250, 255))
    cw = (x1 - x0) / 6; rh = (y1 - y0 - 18) / 5
    rnd = random.Random(3)
    for i in range(1, 6): o.line([(x0 + i * cw, y0 + 18), (x0 + i * cw, y1)], (190, 194, 204, 255), 1.2)
    for j in range(1, 5): o.line([(x0, y0 + 18 + j * rh), (x1, y0 + 18 + j * rh)], (190, 194, 204, 255), 1.2)
    for i in range(6):
        for j in range(5):
            if rnd.random() < 0.55:
                c = rnd.choice([(255, 220, 120, 255), (190, 220, 250, 255), (250, 190, 200, 255), (200, 236, 190, 255)])
                o.rr([x0 + i * cw + 3, y0 + 21 + j * rh, x0 + (i + 1) * cw - 3, y0 + 15 + (j + 1) * rh], c, 1, 0)

def tea(o, r):
    o.box(r, (196, 158, 116, 255), (150, 112, 76, 255), fh=34)
    x0, y0, x1, y1 = r
    o.rr([x0 + 10, y1 - 30, (x0 + x1) / 2 - 4, y1 - 6], (130, 96, 64, 255), 1, 1.6); o.rr([(x0 + x1) / 2 + 4, y1 - 30, x1 - 10, y1 - 6], (130, 96, 64, 255), 1, 1.6)
    o.ell([x0 + 14, y0 - 22, x0 + 50, y0 + 10], (226, 228, 232, 255), 2); o.rr([x0 + 24, y0 - 28, x0 + 40, y0 - 18], (60, 60, 70, 255), 1, 2)
    o.line([(x0 + 48, y0 - 10), (x0 + 60, y0 - 16)], OUT, 2.4)
    for i, c in enumerate(((230, 90, 80, 255), (90, 140, 210, 255), (240, 220, 120, 255), (120, 190, 120, 255), (236, 236, 228, 255))):
        cx = x0 + 70 + i * 15; o.rr([cx, y0 - 12, cx + 11, y0 + 4], c, 1, 1.8)

def cbox(o, x, y):
    """the confiscation box (没収) on a low cabinet; the handheld prop (world/hh_boy.webp) lies on its lid in game"""
    o.box([x - 70, y - 40, x + 70, y + 30], (150, 112, 76, 255), (120, 86, 56, 255), fh=26)
    bx, by = x - 34, y - 58
    o.rr([bx, by, bx + 68, by + 30], (206, 170, 118, 255), 1, 2.2)
    o.poly([(bx, by), (bx + 12, by - 10), (bx + 80, by - 10), (bx + 68, by)], (226, 194, 140, 255), 2.2)
    o.poly([(bx + 68, by), (bx + 80, by - 10), (bx + 80, by + 20), (bx + 68, by + 30)], (186, 150, 100, 255), 2.2)
    o.rr([bx + 8, by + 8, bx + 60, by + 22], PAPER, 1, 1.2); jtext(o, (bx + 34, by + 15), '\u6ca1\u53ce', 10, (180, 40, 40, 255))

def shoes(o, r):
    """getabako: a bank of small shoe cubbies with slippers"""
    o.box(r, (186, 192, 198, 255), (150, 156, 166, 255), fh=10)
    x0, y0, x1, y1 = r; n = int((x1 - x0) / 30); cw = (x1 - x0 - 8) / n
    rnd = random.Random(int(x0 + y0))
    for j in range(2):
        for i in range(n):
            a = [x0 + 4 + i * cw + 1, y0 + 4 + j * 20, x0 + 4 + (i + 1) * cw - 1, y0 + 22 + j * 20]
            o.rr(a, (120, 126, 136, 255), 1, 1.2)
            if rnd.random() < 0.6: o.ell([a[0] + 3, a[1] + 6, a[2] - 3, a[3] - 2], rnd.choice([(80, 110, 170, 255), (220, 220, 214, 255), (190, 80, 80, 255)]), 1)

def umbrella(o, x, y):
    o.rr([x - 16, y - 34, x + 16, y + 4], (110, 120, 132, 255), 4, 2)
    for i, c in enumerate(((60, 90, 160, 255), (200, 70, 70, 255), (60, 140, 90, 255))):
        o.line([(x - 8 + i * 8, y - 30), (x - 12 + i * 10, y - 64)], c, 4)

def sofa(o, r, col=(88, 112, 150, 255)):
    x0, y0, x1, y1 = r; dark = tuple(max(0, c - 18) for c in col[:3]) + (255,)
    o.shadow(r); o.rr([x0 + 8, y0, x1 - 8, y0 + 28], dark, 8, 2.4); o.rr([x0, y0 + 22, x1, y1], col, 8, 2.4)
    o.rr([x0 - 2, y0 + 12, x0 + 20, y1 + 2], dark, 6, 2.4); o.rr([x1 - 20, y0 + 12, x1 + 2, y1 + 2], dark, 6, 2.4)

def copier(o, r):
    o.box(r, (222, 222, 226, 255), (196, 198, 204, 255), fh=40)
    x0, y0, x1, y1 = r
    o.rr([x0 + 10, y0 + 8, x1 - 40, y0 + 30], (180, 184, 190, 255), 2, 1.8); o.rr([x1 - 34, y0 + 10, x1 - 10, y0 + 22], (90, 150, 110, 255), 1, 1.4)
    o.rr([x0 + 14, y1 - 34, x1 - 14, y1 - 10], (206, 208, 212, 255), 1, 1.6); o.rr([x0 + 20, y0 - 6, x0 + 60, y0 + 6], PAPER, 1, 1.4)

def shelf_paper(o, r):
    o.box(r, (170, 176, 186, 255), (130, 136, 146, 255), fh=12)
    x = r[0] + 8
    while x < r[2] - 30:
        o.rr([x, r[1] + 6, x + 28, r[3] - 20], (240, 238, 228, 255), 1, 1.4); o.line([(x + 2, r[1] + 16), (x + 26, r[1] + 16)], (200, 80, 80, 255), 1.2); x += 34

def whiteboard(o, r):
    o.rr(r, (122, 98, 74, 255), 2, 2.4); o.rr([r[0] + 8, r[1] + 8, r[2] - 8, r[3] - 10], (246, 248, 244, 255), 1, 2)
    for i, w in enumerate((0.5, 0.35, 0.6)): o.line([(r[0] + 22, r[1] + 26 + i * 18), (r[0] + 22 + (r[2] - r[0]) * w, r[1] + 26 + i * 18)], (70, 110, 170, 255), 2.2)
    o.rr([r[2] - 70, r[1] + 20, r[2] - 26, r[1] + 46], (255, 230, 120, 255), 1, 1.6)

def bookcase(o, r):
    o.box(r, (150, 112, 76, 255), (120, 86, 56, 255), fh=10)
    rnd = random.Random(int(r[0])); x = r[0] + 6
    while x < r[2] - 10:
        w = rnd.randint(8, 16); o.rr([x, r[1] + 6, x + w, r[3] - 16], rnd.choice([(180, 60, 60, 255), (60, 90, 150, 255), (70, 130, 90, 255), (220, 200, 140, 255)]), 1, 1.2); x += w + 2

def flag(o, x, y):
    o.line([(x, y), (x, y - 120)], (110, 100, 90, 255), 4); o.rr([x + 2, y - 118, x + 56, y - 82], PAPER, 1, 1.8); o.circ((x + 29, y - 100), 9, (200, 40, 40, 255), 0)

def kitshelf(o, r):
    """sun1-faculty: an open wall shelf for the first-aid kit. The kit itself is the in-game prop (sr.js), so once it is taken the shelf is just empty."""
    x0, y0, x1, y1 = r
    o.box([x0, y0 + 26, x1, y1], (196, 200, 206, 255), (156, 162, 170, 255), fh=14)
    o.rr([x0 + 6, y0 + 4, x1 - 6, y0 + 30], (226, 228, 232, 255), 2, 1.8)       # the back board
    o.rr([x0 + 10, y0 + 8, x0 + 34, y0 + 16], (250, 250, 246, 255), 1, 1.2)      # a label strip, blank

def exit_sign(o, x, y):
    o.rr([x - 34, y - 11, x + 34, y + 11], (40, 150, 90, 255), 3, 2); o.text((x, y + 1), 'EXIT', 12, (240, 250, 240, 255))

def plate(o, x, y, label, size=10, green=False):
    """a door sign: cream plate (or the green EXIT plate), centred on x,y"""
    f = ImageFont.truetype(PR.FONT, int(size * PR.K)); w = f.getlength(label) / PR.K
    if green: o.rr([x - w / 2 - 8, y - 10, x + w / 2 + 8, y + 10], (40, 150, 90, 255), 3, 2); o.text((x, y + 1), label, size, (240, 250, 240, 255))
    else: o.rr([x - w / 2 - 8, y - 10, x + w / 2 + 8, y + 10], (246, 244, 236, 255), 2, 2); o.text((x, y + 1), label, size)

# ---------------- variable-size rooms ----------------
def yc_of(h): return int(round(158 + (h - 78 - 158) * 0.465))
def base(spec):
    """sun1-faculty: the cf_staff template stretched to the room's own size (corner frames + side walls + top band + bottom band kept)."""
    w, h = spec['w'], spec['h']
    src = template({'tpl': 'cf_staff', 'wall_h': 152}); W0, H0 = src.size; sp = src.load()
    out = Image.new('RGB', (w, h)); op = out.load()
    xs = [x if x < 96 else (W0 - (w - x) if x >= w - 96 else 576) for x in range(w)]
    ys = [y if y < 158 else (H0 - (h - y) if y >= h - 78 else 500) for y in range(h)]
    for y in range(h):
        yy = ys[y]
        for x in range(w): op[x, y] = sp[xs[x], yy]
    fb = [96, 158, w - 96, h - 78]; f = spec['floor']
    if f == 'tile': floor_tile(out, fb, (204, 210, 206), (188, 196, 192), 48, 5)
    elif f == 'tile2': floor_tile(out, fb, (214, 206, 190), (196, 188, 172), 40, 9)
    elif f == 'wood': floor_wood(out, fb, [(196, 156, 110), (186, 146, 100), (204, 166, 120)], (150, 112, 76), 4)
    elif f == 'carpet':
        d = ImageDraw.Draw(out); d.rectangle(fb, fill=(150, 70, 76))
        for y in range(fb[1], fb[3], 6): d.line([(fb[0], y), (fb[2], y)], fill=(144, 66, 72))
        d.rectangle([fb[0] + 40, fb[1] + 40, fb[2] - 40, fb[3] - 30], outline=(184, 140, 80), width=3)
    d = ImageDraw.Draw(out); d.rectangle([fb[0], fb[1], fb[2], fb[1] + 3], fill=tuple(max(0, c - 18) for c in out.getpixel((300, fb[1] + 30))))
    return out

def door_side(o, w, h, side, lab, exitdoor=False):
    """the wooden side door (same art both sides of a doorway), moved to this room's door height, with its sign above"""
    dy = yc_of(h) - 450; flip = side == 'E'
    def X(x): return (w - x) if flip else x
    def P(pts): return [(X(x), y + dy) for x, y in pts]
    fr = [81, 323 + dy, 90, 560 + dy]
    o.rr([min(X(fr[0]), X(fr[2])), fr[1], max(X(fr[0]), X(fr[2])), fr[3]], FRAME, 1, 2)
    o.poly(P([(88, 330), (116, 338), (116, 555), (88, 558)]), BROWN, 2.2)
    xs = sorted([X(96), X(111)]); o.rr([xs[0], 352 + dy, xs[1], 420 + dy], WIN, 1, 2)
    o.circ((X(108), 451 + dy), 3.4, KNOB, 1.6)
    plate(o, X(56), 302 + dy, lab, 9, green=exitdoor)

def door_open_n(o, x0, x1, lab, floor_col):
    """a north doorway with the door standing open: frame, the next room's floor through it, the door leaf folded back, sign above"""
    o.rr([x0, 25, x1, 152], FRAME, 1, 2.2)
    o.rr([x0 + 7, 36, x1 - 7, 152], floor_col, 0, 0)
    for i in range(3): o.line([(x0 + 7, 60 + i * 34), (x1 - 7, 60 + i * 34)], tuple(max(0, c - 16) for c in floor_col[:3]) + (255,), 1.4)
    o.poly([(x0 + 7, 36), (x0 + 28, 44), (x0 + 28, 146), (x0 + 7, 152)], BROWN, 2)
    plate(o, (x0 + x1) / 2, 14, lab, 12)

def gap_s(out, o, w, h, cx, lab, floor_col):
    """the south doorway: the floor runs through the near wall between two posts; the sign hangs on the wall band beside it"""
    d = ImageDraw.Draw(out); d.rectangle([cx - 110, h - 80, cx + 110, h], fill=floor_col[:3])
    for x in range(cx - 110, cx + 111, 48): d.line([(x, h - 80), (x, h)], fill=tuple(max(0, c - 14) for c in floor_col[:3]))
    d.rectangle([cx - 110, h - 82, cx + 110, h - 78], fill=tuple(max(0, c - 30) for c in floor_col[:3]))
    for px in (cx - 128, cx + 110):
        o.rr([px, h - 92, px + 18, h - 2], (157, 148, 131, 255), 2, 2.2)
    plate(o, cx + 200, h - 40, lab, 11)

def corner_boxes(o, r):
    """a stack of copy-paper cartons"""
    x0, y0, x1, y1 = r
    o.box([x0, y0 + 30, x1, y1], (214, 184, 140, 255), (186, 152, 108, 255), fh=22)
    o.box([x0 + 10, y0, x1 - 16, y0 + 40], (226, 196, 150, 255), (194, 160, 116, 255), fh=18)
    o.text(((x0 + x1) / 2 - 3, y0 + 10), 'A4', 10, (120, 86, 56, 255))

def water(o, r):
    x0, y0, x1, y1 = r
    o.box([x0, y0 + 40, x1, y1], (226, 230, 236, 255), (190, 196, 206, 255), fh=30)
    o.rr([x0 + 12, y0, x1 - 12, y0 + 46], (150, 200, 236, 255), 8, 2.2); o.rr([x0 + 22, y0 + 8, x0 + 30, y0 + 34], (200, 230, 250, 255), 2, 0)
    o.circ((x0 + 18, y1 - 50), 3, (200, 60, 60, 255), 1); o.circ((x1 - 18, y1 - 50), 3, (60, 110, 200, 255), 1)

def bonsai(o, x, y):
    o.box([x - 30, y - 30, x + 30, y + 26], (110, 72, 52, 255), (86, 54, 40, 255), fh=18)
    o.rr([x - 22, y - 46, x + 22, y - 30], (70, 90, 110, 255), 3, 2)
    o.line([(x, y - 46), (x - 4, y - 66), (x + 8, y - 80)], (96, 70, 50, 255), 4)
    for cx, cy, rr in ((x - 16, y - 70, 13), (x + 14, y - 84, 14), (x + 2, y - 96, 10)): o.circ((cx, cy), rr, (78, 130, 76, 255), 2)

def globe(o, x, y):
    o.line([(x, y + 20), (x, y - 10)], (110, 90, 70, 255), 4); o.ell([x - 22, y + 16, x + 22, y + 28], (110, 90, 70, 255), 2)
    o.circ((x, y - 34), 24, (110, 170, 210, 255), 2.2)
    o.poly([(x - 14, y - 46), (x - 2, y - 52), (x + 4, y - 40), (x - 8, y - 30)], (120, 176, 100, 255), 1.4)
    o.poly([(x + 6, y - 26), (x + 16, y - 30), (x + 14, y - 18)], (120, 176, 100, 255), 1.4)

def trophy_case(o, r):
    x0, y0, x1, y1 = r
    o.box(r, (150, 112, 76, 255), (120, 86, 56, 255), fh=12)
    o.rr([x0 + 6, y0 + 4, x1 - 6, y1 - 16], (196, 214, 222, 255), 2, 1.6)
    for i, (dx, c) in enumerate(((16, (230, 190, 70, 255)), (52, (200, 200, 210, 255)), (88, (196, 140, 80, 255)), (150, (230, 190, 70, 255)))):
        cx = x0 + dx + 4
        o.rr([cx - 7, y0 + 46, cx + 7, y0 + 58], (90, 70, 50, 255), 1, 1.2); o.rr([cx - 9, y0 + 18, cx + 9, y0 + 44], c, 3, 1.6)
    o.rr([x0 + 112, y0 + 50, x0 + 136, y0 + 58], (226, 224, 214, 255), 1, 1.2)  # the empty spot, label scratched off
    o.line([(x0 + 114, y0 + 54), (x0 + 134, y0 + 52)], (120, 110, 100, 255), 1.2)

def portraits(o, r):
    x0, y0, x1, y1 = r; n = 3; w = (x1 - x0 - 16) / n
    for i in range(n):
        a = [x0 + i * (w + 8), y0, x0 + i * (w + 8) + w, y1]
        o.rr(a, (120, 98, 74, 255), 2, 2); o.rr([a[0] + 6, a[1] + 6, a[2] - 6, a[3] - 6], (214, 206, 190, 255), 1, 1.2)
        cx = (a[0] + a[2]) / 2; o.circ((cx, a[1] + 26), 9, (90, 80, 76, 255), 0); o.rr([cx - 14, a[1] + 36, cx + 14, a[3] - 8], (60, 56, 64, 255), 4, 0)

def swivel(o, x, y):
    """the principal's big leather chair, pulled out from behind the desk and turned to the room"""
    o.shadow([x - 30, y - 10, x + 30, y + 30], a=50)
    o.rr([x - 30, y - 34, x + 30, y + 4], (70, 40, 36, 255), 10, 2.4)
    o.rr([x - 34, y - 6, x + 34, y + 22], (92, 54, 48, 255), 8, 2.4)
    o.rr([x - 40, y - 12, x - 28, y + 20], (70, 40, 36, 255), 4, 2); o.rr([x + 28, y - 12, x + 40, y + 20], (70, 40, 36, 255), 4, 2)
    o.line([(x, y + 22), (x, y + 34)], (60, 60, 66, 255), 4); o.line([(x - 20, y + 38), (x + 20, y + 38)], (60, 60, 66, 255), 4)

def bins(o, r):
    x0, y0, x1, y1 = r; m = (x0 + x1) / 2
    o.box([x0, y0, m - 3, y1], (80, 140, 200, 255), (60, 110, 170, 255), fh=24); o.box([m + 3, y0, x1, y1], (90, 170, 110, 255), (70, 140, 90, 255), fh=24)
    o.rr([x0 + 8, y0 + 6, m - 11, y0 + 14], (30, 40, 60, 255), 1, 0); o.rr([m + 11, y0 + 6, x1 - 8, y0 + 14], (30, 50, 40, 255), 1, 0)

def cabinet(o, r):
    """the steel paper cabinet (the stash): two doors, a label, a taped shoebox showing at the top"""
    x0, y0, x1, y1 = r
    o.box(r, (176, 184, 192, 255), (140, 148, 158, 255), fh=34)
    m = (x0 + x1) / 2
    o.line([(m, y1 - 32), (m, y1 - 4)], OUT, 1.6); o.rr([m - 10, y1 - 22, m - 4, y1 - 14], (220, 220, 210, 255), 1, 1); o.rr([m + 4, y1 - 22, m + 10, y1 - 14], (220, 220, 210, 255), 1, 1)
    o.rr([x0 + 10, y0 + 6, x1 - 10, y0 + 40], (232, 234, 228, 255), 1, 1.4)
    for i in range(4): o.line([(x0 + 16, y0 + 12 + i * 7), (x1 - 16, y0 + 12 + i * 7)], (200, 200, 190, 255), 1.4)
    o.rr([x0 + 14, y0 - 22, x0 + 66, y0 + 2], (206, 170, 118, 255), 1, 2)
    o.line([(x0 + 14, y0 - 12), (x0 + 66, y0 - 12)], (230, 220, 170, 255), 3)
    jtext(o, (x0 + 40, y0 - 8), '\u6ca1\u53ce', 8, (180, 40, 40, 255))

def riso(o, r, jam=False):
    copier(o, r)
    if jam:
        x0, y0, x1, y1 = r
        for i, (dx, dy, a) in enumerate(((10, 40, 0), (40, 60, 6), (-6, 74, -4))):
            o.rr([x0 + 30 + dx, y1 + dy - 30, x0 + 54 + dx, y1 + dy - 14], PAPER, 1, 1.2)

def room_staff(o, rnd, out):
    timetable(o, [150, 30, 400, 136]); whiteboard(o, [520, 26, 900, 136]); P_window(o, [1250, 40, 1410, 120])
    pigeon(o, [120, 168, 360, 252])                       # TL corner
    tea(o, [1250, 186, 1420, 262])                         # TR corner
    # the vice principal's head desk, facing the islands; his plate 教頭
    chair(o, 675, 176, col=(60, 50, 60, 255))
    o.box([552, 196, 828, 268], (150, 104, 70, 255), (118, 80, 54, 255), fh=24)
    o.rr([590, 204, 640, 218], PAPER, 1, 1.4); o.rr([760, 186, 800, 214], (60, 66, 80, 255), 2, 1.6); o.rr([764, 190, 796, 206], (140, 190, 210, 255), 1, 0)
    o.rr([660, 226, 720, 242], (246, 240, 228, 255), 1, 1.2); jtext(o, (690, 234), '\u6559\u982d', 9, (40, 34, 44, 255))
    o.rr([700, 204, 724, 216], (200, 50, 60, 255), 1, 1.2)  # the stamp pad
    # the desk phone (added): base, receiver in the cradle, curly cord, the yellow DON'T ANSWER note across the receiver
    o.rr([566, 220, 600, 240], (54, 56, 66, 255), 3, 1.6); o.rr([562, 212, 604, 222], (40, 42, 50, 255), 4, 1.6)
    o.rr([576, 211, 592, 223], (255, 236, 120, 255), 1, 1.0)
    o.line([(604, 230), (610, 236), (606, 240), (612, 244), (608, 248)], (40, 42, 50, 255), 2)
    cbox(o, 930, 250)
    island(o, 200, 410, rnd); island(o, 620, 410, rnd); island(o, 1040, 410, rnd)
    corner_boxes(o, [120, 688, 232, 772])                 # BL corner
    water(o, [1354, 668, 1424, 772])                       # BR corner

def room_prin(o, rnd, out):
    portraits(o, [130, 40, 300, 118])
    P_board(o, [330, 30, 534, 110], col=(120, 98, 74, 255)); o.rr([344, 42, 520, 98], (246, 240, 228, 255), 1, 1.4)
    jtext(o, (432, 70), '\u8aa0\u5b9f\u3000\u52aa\u529b', 16, (40, 34, 44, 255))
    P_window(o, [600, 40, 740, 118])
    bookcase(o, [120, 164, 300, 252])                      # TL corner
    trophy_case(o, [560, 164, 744, 252])                   # TR corner
    swivel(o, 445, 290)                                    # the principal's chair, behind the desk (the chair kid stands in it)
    o.box([330, 310, 560, 386], (120, 72, 60, 255), (92, 52, 46, 255), fh=28)
    o.rr([350, 320, 400, 334], PAPER, 1, 1.4); o.rr([500, 316, 536, 340], (60, 66, 80, 255), 2, 1.6)
    o.rr([410, 318, 436, 334], (255, 236, 120, 255), 1, 1.2)  # the sticky note
    sofa(o, [200, 470, 340, 542], col=(96, 62, 58, 255)); sofa(o, [530, 470, 670, 542], col=(96, 62, 58, 255))
    P_table(o, [370, 480, 500, 532], top=(150, 112, 76, 255), front=(120, 86, 56, 255))
    bonsai(o, 140, 530)                                    # BL corner
    globe(o, 720, 530)                                     # BR corner

def room_ent(o, rnd, out):
    P_board(o, [170, 34, 410, 122], col=(176, 132, 88, 255))
    for i, (x, y, c) in enumerate(((186, 44, (255, 240, 170, 255)), (236, 52, (246, 246, 240, 255)), (300, 46, (200, 226, 250, 255)), (352, 58, (250, 200, 206, 255)), (210, 82, (246, 246, 240, 255)), (290, 86, (255, 240, 170, 255)))):
        o.rr([x, y, x + 40, y + 28], c, 1, 1.6); o.circ((x + 20, y + 3), 3, (200, 60, 60, 255), 1)
    o.text((290, 20), 'NOTICES', 11)
    P_window(o, [900, 40, 1040, 120])
    o.circ((560, 76), 22, (246, 246, 240, 255), 2.4); o.line([(560, 76), (560, 62)], OUT, 2); o.line([(560, 76), (570, 80)], OUT, 2)  # wall clock
    o.rr([100, 200, 236, 440], (150, 156, 160, 255), 2, 2.2); o.line([(236, 204), (236, 436)], (90, 94, 100, 255), 4)   # the genkan step
    shoes(o, [250, 168, 560, 236])                         # TL corner
    P_locker(o, [880, 168, 1040, 254], n=4)                # TR corner
    P_bench(o, [480, 360, 700, 392], col=(150, 112, 76, 255))
    for x in (520, 610): o.ell([x, 396, x + 22, 406], (80, 110, 170, 255), 1)    # a pair of slippers by the bench
    umbrella(o, 150, 474)                                  # BL corner
    kitshelf(o, [960, 404, 1042, 474])                     # BR corner (the kit prop sits on it in game)

def room_print(o, rnd, out):
    P_board(o, [140, 40, 360, 110], col=(46, 70, 60, 255), txt='PLEASE RETURN ORIGINALS', size=10)
    o.circ((560, 76), 20, (246, 246, 240, 255), 2.4); o.line([(560, 76), (560, 63)], OUT, 2); o.line([(560, 76), (548, 82)], OUT, 2)
    shelf_paper(o, [120, 170, 330, 240])                   # TL corner
    riso(o, [400, 170, 530, 262], jam=True); riso(o, [540, 170, 668, 262])   # TR corner
    o.box([230, 340, 470, 398], (205, 210, 216, 255), (150, 158, 168, 255), fh=18)
    for i in range(4): o.rr([248 + i * 56, 348 + (i % 2) * 4, 288 + i * 56, 372], PAPER, 1, 1.4)
    bins(o, [110, 430, 200, 490])                          # BL corner
    cabinet(o, [560, 380, 668, 490])                       # BR corner (the stash)
    for x, y in ((250, 460), (430, 300), (380, 470)): o.rr([x, y, x + 24, y + 16], PAPER, 1, 1.2)
    # a trail of loose A4 from the door to the paper cabinet (added): small, tilted, fading out as it nears the cabinet
    import math
    for i, (x, y, ang) in enumerate(((176, 352, -0.25), (232, 410, 0.35), (300, 424, -0.1), (372, 414, 0.5), (446, 430, -0.4), (506, 452, 0.2), (542, 470, -0.3))):
        w2, h2 = 13, 9; c, sn = math.cos(ang), math.sin(ang)
        pts = [(x + dx * c - dy * sn, y + dx * sn + dy * c) for dx, dy in ((-w2, -h2), (w2, -h2), (w2, h2), (-w2, h2))]
        o.poly(pts, (248, 247, 240, 255), 1.2, (120, 120, 130, 255))
        o.line([(x - 6 * c, y - 6 * sn - 2), (x + 6 * c, y + 6 * sn - 2)], (170, 170, 178, 255), 1)

ROOMS = {'staff': room_staff, 'prin': room_prin, 'ent': room_ent, 'print': room_print}
FLOORC = {'tile': (204, 210, 206, 255), 'tile2': (214, 206, 190, 255), 'carpet': (150, 70, 76, 255), 'wood': (196, 156, 110, 255)}

def paint(k):
    spec = GEO['rooms'][k]; w, h = spec['w'], spec['h']; out = base(spec); o = Ov(out.size); rnd = random.Random(len(k) * 31)
    for d, D in spec['doors'].items():
        if d == 'S':
            to = D['to'].split(':')[0]; gap_s(out, o, w, h, spec['sx'], D['lab'], FLOORC[GEO['rooms'][to]['floor']] if to in GEO['rooms'] else FLOORC['tile'])
    ROOMS[k](o, rnd, out)
    for d, D in spec['doors'].items():
        to = D['to'].split(':')[0]
        if d in ('W', 'E'): door_side(o, w, h, d, D['lab'], exitdoor=D['to'] in ('exit', 'exit2'))
        elif d == 'N':
            x0, x1 = spec['nx']
            if D['to'] in ('exit', 'exit2'): door_north(o, D['lab'], x0, x1); exit_sign(o, x1 + 44, 40)
            else: door_open_n(o, x0, x1, D['lab'], FLOORC[GEO['rooms'][to]['floor']])
    out = o.put(out)
    if OVL:
        ov = out.copy().convert('RGBA'); dd = ImageDraw.Draw(ov, 'RGBA')
        for b in spec['block']: dd.rectangle(b, outline=(255, 0, 0, 255), width=2, fill=(255, 0, 0, 40))
        for f in spec.get('foes', []):
            p = f['p']; dd.ellipse([p[0] - 10, p[1] - 10, p[0] + 10, p[1] + 10], fill=(255, 0, 255, 200))
            for q in f.get('pts', []): dd.ellipse([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5], fill=(255, 120, 255, 200))
        for sp in spec['spots']: dd.rectangle(sp[1], outline=(0, 120, 255, 255), width=2); dd.ellipse([sp[2][0] - 6, sp[2][1] - 6, sp[2][0] + 6, sp[2][1] + 6], fill=(0, 200, 255, 230))
        Path(OVL).mkdir(parents=True, exist_ok=True); ov.convert('RGB').save(Path(OVL) / ('sr_' + k + '_ovl.png'))
    return out

def oncall():
    """the nurse-side room keeps its art; only the wall plate (and the hall door plate) now read ON-CALL ROOM"""
    im = Image.open(WORLD / 'int_staff.webp').convert('RGB'); d = ImageDraw.Draw(im)
    wall = im.getpixel((380, 12)); d.rectangle([396, 18, 570, 42], fill=wall)
    f1 = ImageFont.truetype(JP, 15); f2 = ImageFont.truetype(PR.FONT, 13)
    d.text((438, 30), '\u5f53\u76f4\u5ba4', font=f1, fill=(84, 78, 90), anchor='mm'); d.text((520, 30), 'ON-CALL ROOM', font=f2, fill=(84, 78, 90), anchor='mm')
    im.save(WORLD / 'int_staff.webp', quality=90, method=6)
    p = Image.open(WORLD / 'int_hall_sdoor.webp').convert('RGBA'); d = ImageDraw.Draw(p)
    d.rectangle([14, 13, 220, 44], fill=(243, 241, 237, 255))
    d.text((117, 29), 'On-Call Room', font=ImageFont.truetype(PR.FONT, 25), fill=(28, 26, 34), anchor='mm')
    p.save(WORLD / 'int_hall_sdoor.webp', quality=92, method=6)

if __name__ == '__main__':
    only = [a for a in ARGS if a in ROOMS]
    for k in (only or ROOMS):  # sun1-faculty: staff / prin / ent / print
        paint(k).save(WORLD / ('sr_' + k + '.webp'), 'WEBP', quality=88, method=6); print('painted sr_' + k)
    if '--oncall' in ARGS or not only:
        import subprocess
        # repaint from the committed originals so re-runs never stack
        for f in ('world/int_staff.webp', 'world/int_hall_sdoor.webp'):
            subprocess.run(['git', '-C', str(WT), 'show', '5a2a5ab:' + f], stdout=open(WT / f, 'wb'), check=True)
        oncall(); print('re-lettered the On-Call Room')
