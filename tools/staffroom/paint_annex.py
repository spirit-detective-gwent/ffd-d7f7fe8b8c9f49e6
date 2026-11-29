#!/usr/bin/env python3
"""v6568-staffroom (GGD-107): handmade, code-drawn art for the Staff Room annex on Staff Walk and the On-Call Room re-letter.
Same flat cel style as the cafeteria / storehouse rooms (tools/baseexp/paint_rooms.py: template walls, floors, doors, Ov overlay).
  world/sr_hall.webp   Entry Hall (genkan + corridor): shoe lockers, notice board, umbrella stand      1152x864
  world/sr_office.webp Faculty Office: desk islands, pigeonholes, timetable, tea corner, confiscation box
  world/sr_vp.webp     Vice Principal's Office      world/sr_copy.webp  Copy Room
  world/sr_meet.webp   Meeting Room                 world/sr_lock.webp  Staff Locker Room (first-aid box)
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

def kitbox(o, r):
    o.rr(r, (240, 240, 236, 255), 3, 2.2); cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
    o.rr([cx - 12, cy - 12, cx + 12, cy + 12], (214, 40, 46, 255), 1, 1.6); o.rr([cx - 3, cy - 9, cx + 3, cy + 9], PAPER, 0, 0); o.rr([cx - 9, cy - 3, cx + 9, cy + 3], PAPER, 0, 0)

def plaque_n(o, label, x0=499, x1=646):
    door_north(o, label, x0, x1)

def exit_sign(o, x, y):
    o.rr([x - 34, y - 11, x + 34, y + 11], (40, 150, 90, 255), 3, 2); o.text((x, y + 1), 'EXIT', 12, (240, 250, 240, 255))

def base(spec):
    out = template({'tpl': 'cf_staff', 'wall_h': 152})
    fb = [96, 158, 1152 - 96, 786]; f = spec['floor']
    if f == 'tile': floor_tile(out, fb, (204, 210, 206), (188, 196, 192), 48, 5)
    elif f == 'tile2': floor_tile(out, fb, (214, 206, 190), (196, 188, 172), 40, 9)
    elif f == 'wood': floor_wood(out, fb, [(196, 156, 110), (186, 146, 100), (204, 166, 120)], (150, 112, 76), 4)
    elif f == 'carpet':
        d = ImageDraw.Draw(out); d.rectangle(fb, fill=(150, 70, 76))
        for y in range(fb[1], fb[3], 6):
            d.line([(fb[0], y), (fb[2], y)], fill=(144, 66, 72))
    d = ImageDraw.Draw(out); d.rectangle([fb[0], fb[1], fb[2], fb[1] + 3], fill=tuple(max(0, c - 18) for c in out.getpixel((300, fb[1] + 30))))
    if 'S' in spec['doors']: gap_south(out)
    return out

def room_hall(o, rnd):
    P_board(o, [170, 34, 410, 122], col=(176, 132, 88, 255))
    for i, (x, y, c) in enumerate(((186, 44, (255, 240, 170, 255)), (236, 52, (246, 246, 240, 255)), (300, 46, (200, 226, 250, 255)), (352, 58, (250, 200, 206, 255)), (210, 82, (246, 246, 240, 255)), (290, 86, (255, 240, 170, 255)))):
        o.rr([x, y, x + 40, y + 28], c, 1, 1.6); o.circ((x + 20, y + 3), 3, (200, 60, 60, 255), 1)
    o.text((290, 20), 'NOTICES', 11)
    P_window(o, [760, 40, 960, 120])
    # the genkan step: slate-grey entry floor by the west door, a raised edge
    o.rr([100, 300, 236, 600], (150, 156, 160, 255), 2, 2.2); o.line([(236, 304), (236, 596)], (90, 94, 100, 255), 4)
    shoes(o, [120, 186, 360, 252]); shoes(o, [120, 640, 360, 706])
    umbrella(o, 176, 616)
    P_plant(o, 1010, 720)
    exit_sign(o, 60, 290)

def room_office(o, rnd):
    timetable(o, [150, 30, 400, 136]); P_window(o, [700, 40, 860, 120])
    pigeon(o, [120, 168, 360, 252])
    tea(o, [880, 186, 1030, 262])
    island(o, 230, 330, rnd); island(o, 640, 330, rnd)
    cbox(o, 920, 640)
    P_plant(o, 130, 740)

def room_vp(o, rnd):
    bookcase(o, [120, 164, 330, 252]); bookcase(o, [820, 164, 1030, 252])
    P_board(o, [470, 30, 690, 110], col=(120, 98, 74, 255))
    o.rr([486, 44, 674, 96], (246, 240, 228, 255), 1, 1.4)
    jtext(o, (580, 70), '\u8aa0\u5b9f\u3000\u52aa\u529b', 18, (40, 34, 44, 255))
    o.box([420, 320, 760, 420], (120, 72, 60, 255), (92, 52, 46, 255), fh=30)
    o.rr([450, 330, 500, 344], PAPER, 1, 1.4); o.rr([680, 326, 720, 352], (60, 66, 80, 255), 2, 1.6)
    chair(o, 575, 292, col=(60, 40, 40, 255))
    sofa(o, [220, 560, 420, 640], col=(96, 62, 58, 255)); sofa(o, [720, 560, 920, 640], col=(96, 62, 58, 255))
    P_table(o, [460, 580, 680, 640], top=(150, 112, 76, 255), front=(120, 86, 56, 255))
    flag(o, 980, 420); P_plant(o, 130, 740)

def room_copy(o, rnd):
    P_board(o, [170, 40, 420, 110], col=(46, 70, 60, 255), txt='PLEASE RETURN ORIGINALS', size=10)
    copier(o, [660, 170, 840, 270]); copier(o, [860, 170, 1030, 270])
    shelf_paper(o, [120, 170, 380, 240])
    o.box([380, 460, 760, 530], (205, 210, 216, 255), (150, 158, 168, 255), fh=18)
    for i in range(6): o.rr([400 + i * 58, 468 + (i % 2) * 4, 440 + i * 58, 494], PAPER, 1, 1.4)
    o.box([920, 600, 1000, 700], (120, 126, 136, 255), (90, 96, 106, 255), fh=20); o.rr([932, 606, 988, 618], (40, 40, 48, 255), 1, 0)
    for x, y in ((300, 620), (560, 700), (820, 420)): o.rr([x, y, x + 24, y + 16], PAPER, 1, 1.2)

def room_meet(o, rnd):
    whiteboard(o, [400, 26, 760, 136]); P_window(o, [150, 40, 330, 120]); P_window(o, [830, 40, 1010, 120])
    for i in range(5):
        chair(o, 360 + i * 96, 334)
    o.box([330, 360, 830, 480], (226, 228, 230, 255), (176, 180, 186, 255), fh=22)
    for i in range(5):
        o.rr([368 + i * 96, 380, 392 + i * 96, 398], PAPER, 1, 1.2)
        chair(o, 360 + i * 96, 488)
    o.rr([840, 600, 1010, 700], (110, 116, 126, 255), 3, 2.2); o.rr([852, 612, 998, 672], (60, 70, 90, 255), 2, 1.6)
    P_plant(o, 130, 740)

def room_lock(o, rnd):
    P_locker(o, [120, 172, 480, 262], n=7); P_locker(o, [672, 172, 1030, 262], n=7)
    P_locker(o, [120, 540, 300, 640], n=3)
    P_bench(o, [380, 430, 780, 470], col=(150, 112, 76, 255))
    kitbox(o, [880, 560, 960, 640])
    o.rr([980, 600, 1030, 700], (90, 110, 150, 255), 3, 2)  # a mop bucket corner
    P_plant(o, 1010, 760)

ROOMS = {'hall': room_hall, 'office': room_office, 'vp': room_vp, 'copy': room_copy, 'meet': room_meet, 'lock': room_lock}

def paint(k):
    spec = GEO['rooms'][k]; out = base(spec); o = Ov(out.size); rnd = random.Random(len(k) * 31)
    ROOMS[k](o, rnd)
    for d in spec['doors']:
        if d == 'W': door_west(o)
        elif d == 'E': door_west(o, flip=True, W=1152)
        elif d == 'N': door_north(o, spec.get('n_label'))
    out = o.put(out)
    if OVL:
        ov = out.copy().convert('RGBA'); dd = ImageDraw.Draw(ov, 'RGBA')
        for b in spec['block']: dd.rectangle(b, outline=(255, 0, 0, 255), width=2, fill=(255, 0, 0, 40))
        for f in spec.get('foes', []): dd.ellipse([f[0] - 10, f[1] - 10, f[0] + 10, f[1] + 10], fill=(255, 0, 255, 200))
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
    for k in (only or ROOMS):
        paint(k).save(WORLD / ('sr_' + k + '.webp'), 'WEBP', quality=88, method=6); print('painted sr_' + k)
    if '--oncall' in ARGS or not only:
        import subprocess
        # repaint from the committed originals so re-runs never stack
        for f in ('world/int_staff.webp', 'world/int_hall_sdoor.webp'):
            subprocess.run(['git', '-C', str(WT), 'show', '5a2a5ab:' + f], stdout=open(WT / f, 'wb'), check=True)
        oncall(); print('re-lettered the On-Call Room')
