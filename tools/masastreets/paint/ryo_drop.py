# Ryo drop poses (Erik t1456u / t1460u): three code-painted 208x272 map-scale frames (same cell as his walk/kn sheets) in his DEFAULT-outfit palette:
# (A) crouch on the rail, one hand gripping it   (B) leap, stretched and angled down, jacket flaring, arms forward   (C) three-point landing, fist planted
# Bodies are drawn here (supersampled capsules/polygons, ink outline + cel shade); the head is his own painted head crop (assets/ryo_head_r.png). No generated art.
# Output: ../gen/ryo_drop_default.webp (624x272: A | B | C, facing right; the game mirrors for left drops). Run: python3 ryo_drop.py [preview.png]
import math, sys, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); SS = 4; CW, CH = 208, 272
INK = (19, 17, 27); BODY = (38, 38, 50); SHADE = (29, 30, 40); HI = (52, 53, 68); SKIN = (246, 203, 158); SKIN_S = (222, 164, 124); GOLD = (170, 150, 98); RED = (150, 40, 56)
SHOE = (232, 228, 240); SHOE_S = (150, 150, 168); STEEL = (96, 108, 126); STEEL_H = (150, 164, 182)
HEAD = Image.open(os.path.join(HERE, 'assets', 'ryo_head_r.png')).convert('RGBA'); HEAD_ORIGIN = (100, 88); NECK = (125, 142)
class Cv:
    def __init__(s): s.im = Image.new('RGBA', (CW * SS, CH * SS), (0, 0, 0, 0))
    def layer(s): return Image.new('RGBA', s.im.size, (0, 0, 0, 0))
    def put(s, l): s.im = Image.alpha_composite(s.im, l)
def P(p): return (p[0] * SS, p[1] * SS)
def capsule(d, pts, w, fill):
    pp = [P(p) for p in pts]; r = w * SS / 2
    d.line(pp, fill=fill, width=int(w * SS), joint='curve')
    for q in pp: d.ellipse((q[0] - r, q[1] - r, q[0] + r, q[1] + r), fill=fill)
def shape(cv, pts, w, fill=BODY, shade=SHADE, hi=None, o=2.4):
    """a limb: ink outline, base fill, a cel-shade band on the lower/back side, optional highlight"""
    L = cv.layer(); d = ImageDraw.Draw(L); capsule(d, pts, w + 2 * o, INK); cv.put(L)
    F = cv.layer(); d = ImageDraw.Draw(F); capsule(d, pts, w, fill)
    S = cv.layer(); ds = ImageDraw.Draw(S); capsule(ds, [(p[0] + w * .16, p[1] + w * .2) for p in pts], w * .8, shade)
    m = F.getchannel('A'); S2 = Image.new('RGBA', F.size, (0, 0, 0, 0)); S2.paste(S, (0, 0), m)
    F = Image.alpha_composite(F, S2)
    if hi:
        H = cv.layer(); dh = ImageDraw.Draw(H); capsule(dh, [(p[0] - w * .18, p[1] - w * .2) for p in pts], w * .22, hi); H2 = Image.new('RGBA', F.size, (0, 0, 0, 0)); H2.paste(H, (0, 0), m); F = Image.alpha_composite(F, H2)
    cv.put(F)
def poly(cv, pts, fill=BODY, o=2.4, shade=None):
    L = cv.layer(); d = ImageDraw.Draw(L); pp = [P(p) for p in pts]; d.polygon(pp, fill=INK); d.line(pp + [pp[0]], fill=INK, width=int(o * 2 * SS), joint='curve'); cv.put(L)
    F = cv.layer(); d = ImageDraw.Draw(F); d.polygon(pp, fill=fill); cv.put(F)
    if shade:
        S = cv.layer(); ds = ImageDraw.Draw(S); ds.polygon([P(p) for p in shade], fill=SHADE); m = F.getchannel('A'); S2 = Image.new('RGBA', F.size, (0, 0, 0, 0)); S2.paste(S, (0, 0), m); cv.put(S2)
def circle(cv, c, r, fill, o=2.2):
    L = cv.layer(); d = ImageDraw.Draw(L); p = P(c); R = (r + o) * SS; d.ellipse((p[0] - R, p[1] - R, p[0] + R, p[1] + R), fill=INK); R = r * SS; d.ellipse((p[0] - R, p[1] - R, p[0] + R, p[1] + R), fill=fill); cv.put(L)
def line(cv, pts, col, w):
    L = cv.layer(); d = ImageDraw.Draw(L); d.line([P(p) for p in pts], fill=col, width=int(w * SS), joint='curve'); cv.put(L)
def shoe(cv, heel, toe, up=0):
    # a sneaker: white upper, grey sole shade, red stripe, ink outline
    ang = math.atan2(toe[1] - heel[1], toe[0] - heel[0]); n = (-math.sin(ang), math.cos(ang)); ln = math.hypot(toe[0] - heel[0], toe[1] - heel[1])
    def at(t, k): return (heel[0] + (toe[0] - heel[0]) * t + n[0] * k, heel[1] + (toe[1] - heel[1]) * t + n[1] * k)
    pts = [at(0, -5), at(.5, -7), at(1, -3), at(1.02, 1), at(1, 4), at(.2, 5), at(0, 4)]
    poly(cv, pts, fill=SHOE, o=2.0, shade=[at(0, 1), at(1, 1), at(1, 5), at(0, 5)])
    line(cv, [at(.18, 2), at(.85, 2)], RED, 1.6)
def fist(cv, c, r=8.5, ang=0):
    circle(cv, c, r, SKIN, 2.2)
    for k in (-.5, 0, .5):  # knuckle ticks
        a = ang + k * 1.0; line(cv, [(c[0] + math.cos(a) * r * .15, c[1] + math.sin(a) * r * .15), (c[0] + math.cos(a) * r * .75, c[1] + math.sin(a) * r * .75)], SKIN_S, 1.4)
def cuff(cv, wrist, elbow, w=15):
    a = math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]); n = (-math.sin(a), math.cos(a)); c = (wrist[0] - math.cos(a) * 3, wrist[1] - math.sin(a) * 3)
    line(cv, [(c[0] + n[0] * w * .5, c[1] + n[1] * w * .5), (c[0] - n[0] * w * .5, c[1] - n[1] * w * .5)], GOLD, 2.2)
def torso(cv, sh, hip, hw_t=17, hw_b=19, hem=8, red=True):
    a = math.atan2(hip[1] - sh[1], hip[0] - sh[0]); dx, dy = math.cos(a), math.sin(a); n = (-dy, dx)
    top1 = (sh[0] + n[0] * hw_t, sh[1] + n[1] * hw_t); top2 = (sh[0] - n[0] * hw_t, sh[1] - n[1] * hw_t)
    hb = (hip[0] + dx * hem, hip[1] + dy * hem)
    b1 = (hb[0] + n[0] * hw_b, hb[1] + n[1] * hw_b); b2 = (hb[0] - n[0] * hw_b, hb[1] - n[1] * hw_b)
    poly(cv, [top1, top2, b2, b1], fill=BODY, o=2.6, shade=[sh, top2, b2, hb])
    circle(cv, sh, hw_t - .5, BODY, 2.4)
    if red: line(cv, [(sh[0] + dx * 12 + n[0] * 2, sh[1] + dy * 12 + n[1] * 2), (hb[0] + n[0] * 3, hb[1] + n[1] * 3)], RED, 1.8)
    line(cv, [(hb[0] + n[0] * hw_b * .9, hb[1] + n[1] * hw_b * .9), (hb[0] - n[0] * hw_b * .9, hb[1] - n[1] * hw_b * .9)], GOLD, 1.6)
    return hb
def head(cv, neck_to, rot_deg):
    """paste his own painted head, rotated about its neck, so the neck lands on neck_to"""
    pad = 40; W = HEAD.width + 2 * pad; H = HEAD.height + 2 * pad; t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); t.paste(HEAD, (pad, pad))
    cx, cy = NECK[0] - HEAD_ORIGIN[0] + pad, NECK[1] - HEAD_ORIGIN[1] + pad
    t = t.resize((W * SS, H * SS), Image.BICUBIC).rotate(rot_deg, resample=Image.BICUBIC, center=(cx * SS, cy * SS))
    L = cv.layer(); L.paste(t, (int((neck_to[0] - cx) * SS), int((neck_to[1] - cy) * SS)), t); cv.put(L)
def finish(cv): return cv.im.resize((CW, CH), Image.LANCZOS)
# ---------------------------------------------------------------- A: crouched on the rail, one hand gripping it, eyes on the guard
def pose_a():
    cv = Cv()
    # the rail he crouches behind (a short steel bar + post): his near hand is gripping it
    poly(cv, [(132, 181), (206, 181), (206, 189), (132, 189)], fill=STEEL, o=2.0, shade=[(132, 186), (206, 186), (206, 189), (132, 189)])
    line(cv, [(134, 183), (204, 183)], STEEL_H, 1.4); poly(cv, [(196, 189), (202, 189), (202, 214), (196, 214)], fill=STEEL, o=2.0)
    shape(cv, [(98, 206), (120, 216), (100, 246)], 21); shoe(cv, (92, 252), (122, 252))            # far leg folded
    shape(cv, [(122, 156), (110, 186), (122, 202)], 14, hi=HI); fist(cv, (123, 203), 7.2)           # far arm: hand resting on the knee
    shape(cv, [(92, 206), (140, 198), (130, 244)], 22, hi=HI); shoe(cv, (124, 252), (156, 252))   # near leg: knee forward
    torso(cv, (122, 154), (92, 206))
    head(cv, (128, 142), -16)
    shape(cv, [(124, 160), (146, 170), (154, 181)], 15, hi=HI); cuff(cv, (154, 181), (146, 170))     # near arm reaching to the rail
    circle(cv, (156, 182), 7, SKIN, 2.2); line(cv, [(151, 177), (162, 177)], SKIN_S, 1.4); line(cv, [(150, 184), (163, 184)], INK, 1.4)  # hand wrapped round the bar
    return finish(cv)
# ---------------------------------------------------------------- B: the leap, stretched out and angled down, jacket flaring, arms forward
def pose_b():
    cv = Cv(); Y = 40
    def q(p): return (p[0], p[1] + Y)
    # jacket tails flaring behind (behind the body)
    poly(cv, [q((74, 116)), q((26, 92)), q((16, 112)), q((30, 128)), q((72, 140))], fill=BODY, o=2.6, shade=[q((60, 128)), q((18, 114)), q((30, 128)), q((72, 140))])
    poly(cv, [q((72, 112)), q((44, 80)), q((30, 88)), q((50, 114))], fill=BODY, o=2.4)
    shape(cv, [q((72, 134)), q((100, 130)), q((82, 108))], 19); shoe(cv, q((76, 102)), q((90, 112)))      # far leg tucked
    shape(cv, [q((66, 124)), q((44, 114)), q((22, 124))], 20, hi=HI); shoe(cv, q((14, 124)), q((28, 134)))  # near leg trailing, knee bent
    shape(cv, [q((106, 152)), q((142, 160)), q((178, 168))], 14); fist(cv, q((182, 169)), 7.5)           # far arm, reaching forward
    shape(cv, [q((112, 154)), q((142, 172)), q((172, 192))], 15, hi=HI); cuff(cv, q((172, 192)), q((142, 172))); fist(cv, q((177, 195)), 8)  # near arm, forward and down
    torso(cv, q((112, 150)), q((70, 124)), hw_t=17, hw_b=18, hem=6)
    head(cv, q((116, 141)), -40)
    return finish(cv)
# ---------------------------------------------------------------- C: three-point landing: one knee down, fist planted (attached to the arm), the other arm swept back
def pose_c():
    cv = Cv()
    shape(cv, [(100, 210), (90, 240), (44, 247)], 21); shoe(cv, (22, 248), (50, 250))               # back leg: knee down, shin on the ground
    shape(cv, [(128, 160), (96, 148), (62, 134)], 14); fist(cv, (58, 133), 7.2)                      # far arm swept back
    shape(cv, [(100, 206), (146, 196), (146, 244)], 22, hi=HI); shoe(cv, (134, 252), (168, 252))     # front leg: planted foot, knee up
    torso(cv, (136, 160), (100, 204))
    head(cv, (144, 150), -9)
    shape(cv, [(136, 166), (158, 198), (170, 236)], 15, hi=HI); cuff(cv, (170, 236), (158, 198)); fist(cv, (172, 244), 9.5, ang=-0.8)  # near arm: shoulder -> elbow -> fist planted on the floor
    line(cv, [(158, 253), (190, 253)], (0, 0, 0, 90), 3)  # contact shadow
    return finish(cv)
if __name__ == '__main__':
    sheet = Image.new('RGBA', (CW * 3, CH), (0, 0, 0, 0)); [sheet.paste(f(), (i * CW, 0)) for i, f in enumerate((pose_a, pose_b, pose_c))]
    out = os.path.join(HERE, '..', 'gen', 'ryo_drop_default.webp'); sheet.save(out, lossless=True, quality=100); print('wrote', out, os.path.getsize(out))
    if len(sys.argv) > 1:
        bg = Image.new('RGBA', sheet.size, (70, 76, 92, 255)); bg.alpha_composite(sheet); bg.resize((sheet.width * 2 // 1, sheet.height * 2 // 1), Image.LANCZOS).convert('RGB').save(sys.argv[1])
