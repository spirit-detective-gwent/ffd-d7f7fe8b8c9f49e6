from faces import *
import plate, sys
PLATE = None
def get_plate():
    global PLATE
    if PLATE is None: PLATE = plate.build()[0]
    return PLATE

def E(**k): return k
BR_N = ((172.5, 155.5), (145, 150.4), (118, 156.0))

SPECS = {}
def spec(name):
    def deco(f): SPECS[name] = f; return f
    return deco

@spec('neutral_test')
def _(L):
    for sd in (1, -1):
        socket(L, sd)
        eye(L, sd)
        brow(L, sd, *BR_N)
    closed_mouth(L, (161, 245.2), (211, 245.2), (186, 246.2))


def brows(L, left, right=None, **kw):
    brow(L, 1, *left, **kw); brow(L, -1, *(right or left), **kw)

def eyes(L, left=None, right=None, soc=70, **kw):
    for sd in (1, -1):
        socket(L, sd, soc, kw.get('hu', 8.0))
        k = dict(kw); k.update((left if sd == 1 else (right or left)) or {})
        eye(L, sd, **k)

def chin_shade(L, a=40):
    m = Image.new('L', (CW, CH), 0); x0, y0 = P(171, 258); x1, y1 = P(201, 268); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
    L.soft(m, (176, 118, 90), a, 2.2)

@spec('smile')
def _(L):
    eyes(L, hu=6.3, hl=-1.4, ir=7.8, iy=0.5, bag=0.9, lidshadow=0.6)
    brows(L, ((172.5, 154.5), (145, 149.0), (118, 155.2)))
    closed_mouth(L, (159, 242.6), (213, 242.6), (186, 248.6), lipthick=4.0)
    cheek_lines(L, 105, 0.95); blush(L, 46)

@spec('happy')
def _(L):
    for sd in (1, -1):
        socket(L, sd, 50, 6.0); happy_eye(L, sd)
    brows(L, ((172.5, 151.6), (145, 146.0), (118, 153.0)))
    open_mouth(L, (153, 240.6), (219, 240.6), (186, 240.0), (186, 280.0), teeth_h=7.0, tongue=4.2, sep=8, lip_w=1.5)
    cheek_lines(L, 150, 1.3); blush(L, 80)

@spec('sheepish')
def _(L):
    eyes(L, hu=6.7, hl=-3.4, ir=7.6, lx=-4.6, ly=1.3, bag=0.4)
    brows(L, ((172.5, 151.4), (145, 149.6), (118, 157.4)), ((172.5, 149.4), (145, 147.4), (118, 155.2)))
    open_mouth(L, (165, 244.4), (209, 241.8), (187, 244.4), (187, 256.5), teeth_h=3.4, sep=6)
    cheek_lines(L, 60, 0.6); blush(L, 118, (12, 7))
    sweat(L, 252.0, 153.0, 1.0)

@spec('fired')
def _(L):
    eyes(L, hu=7.4, hl=-3.0, ir=8.2, pup=0.5, dyi=2.6, dyo=-0.8, lash=4.0, lidshadow=0.4, shine=1.25, bag=0.0, tu=0.36)
    brows(L, ((172.5, 160.6), (145, 150.2), (118, 152.4)), thick=9.0)
    open_mouth(L, (155, 245.0), (217, 240.2), (187, 243.2), (187, 270.0), teeth_h=6.2, lower_teeth=4.0, sep=9, lip_w=1.6)
    cheek_lines(L, 130, 1.2); blush(L, 62)

@spec('sad')
def _(L):
    eyes(L, hu=5.0, hl=-4.6, ir=8.2, dyo=2.4, dyi=-1.4, ly=2.3, wet=1.6, shine=1.3, lidshadow=0.65, bag=1.0, crease=0.5)
    brows(L, ((172.5, 146.4), (146, 150.6), (118, 160.2)), thick=7.4)
    closed_mouth(L, (164, 250.6), (208, 250.6), (186, 244.6), lipthick=4.8)
    chin_shade(L, 70); blush(L, 34, (9, 5), 2)
    tear_run(L, -1, 238.0, 179.0, 202.0, 2.0)

@spec('surprised')
def _(L):
    eyes(L, hu=10.8, hl=-6.4, ir=6.9, pup=0.36, lash=2.8, crease=1.0, lidshadow=0.35, shine=1.0)
    brows(L, ((172.5, 147.2), (145, 141.2), (118, 149.8)), thick=7.0)
    round_mouth(L, 186, 249.5, 6.4, 8.0)
    for dy in (131.5, 136.0):
        L.stroke(bez((150, dy+2.2), (186, dy-1.4), (222, dy+2.2), 40), 0.5, 0.5, (176, 118, 88), 70, wmid=1.0)

@spec('scared')
def _(L):
    eyes(L, hu=11.6, hl=-6.8, ir=6.3, pup=0.30, lash=2.6, lidshadow=0.25, wet=0.6, shine=0.85, lx=-1.0, crease=1.0)
    brows(L, ((172.5, 143.2), (145, 141.0), (118, 152.4)), thick=6.4)
    open_mouth(L, (163, 248.6), (209, 248.2), (186, 246.4), (186, 258.5), teeth_h=3.4, lower_teeth=2.4, sep=7)
    sweat(L, 252.5, 150.5, 1.0); sweat(L, 121.0, 163.0, 0.62)

@spec('worried')
def _(L):
    eyes(L, hu=7.6, hl=-4.6, ir=8.0, dyo=1.2, dyi=-0.9, ly=-0.4, wet=0.9, shine=1.2)
    brows(L, ((172.5, 147.6), (145, 148.0), (118, 158.6)), thick=7.4)
    closed_mouth(L, (164.5, 249.0), (207.5, 249.0), (186, 244.8), lipthick=4.2)
    chin_shade(L, 40)

def render(name, plate_img=None):
    L = Layer(); SPECS[name](L)
    ov = L.down()
    base = (plate_img or get_plate()).convert('RGBA')
    full = Image.new('RGBA', base.size, (0,0,0,0)); full.paste(ov, (X0, Y0))
    return Image.alpha_composite(base, full).convert('RGB')

NAMES = ['smile', 'happy', 'sheepish', 'fired', 'sad', 'surprised', 'scared', 'worried']
if __name__ == '__main__':
    import sys
    names = sys.argv[1:] or NAMES
    ims = []
    for n in names:
        im = render(n); im.save(f'out_{n}.png'); ims.append(im.crop((100,130,280,290)).resize((360,320),Image.LANCZOS))
    W = 4; rows = (len(ims)+W-1)//W
    sheet = Image.new('RGB', (360*W, 320*rows), (20,20,20))
    for i, im in enumerate(ims): sheet.paste(im, ((i % W)*360, (i//W)*320))
    sheet.save('sheet_%d.png' % int(__import__('time').time()))
    print('ok')
