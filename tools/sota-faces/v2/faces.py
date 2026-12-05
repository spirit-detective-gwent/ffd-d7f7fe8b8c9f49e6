"""Arai Sota expression painter (left-eye coordinates, right eye = mirror image about x=186)."""
from paintlib import *
from PIL import Image, ImageChops, ImageFilter
import math

IN0 = (164.5, 177.0); OUT0 = (123.5, 173.2)     # neutral eye corners (inner = nose side)
MX, MY = 186.0, 247.0                              # mouth centre

def M(pts, side): return pts if side == 1 else mirror(pts)
def Mp(p, side): return p if side == 1 else (2*AXIS - p[0], p[1])

def eye(L, side, hu=8.2, hl=-4.8, dyi=0, dyo=0, ix=0.0, iy=0.0, ir=8.3, pup=0.42, lash=3.9, crease=1.0, wet=0.0, shine=1.0, flick=2.3, lidshadow=1.0, tu=0.45, dxi=0, dxo=0, bag=0.0, sq=0.0, lx=0.0, ly=0.0):
    """painterly eye calibrated to his neutral portrait: warm off-white sclera shaded under the lid, grey-brown iris (dark top -> light bottom)
    with a dark limbal ring, one crisp highlight, near-black tapered upper lash line with an outer wing, tan lid crease, thin brown lower lid"""
    inn = (IN0[0] + dxi, IN0[1] + dyi); out = (OUT0[0] + dxo, OUT0[1] + dyo)
    mid = ((inn[0]+out[0])/2, (inn[1]+out[1])/2)
    cu = (lerp(inn[0], out[0], tu), mid[1] - 2*hu); cl = (lerp(inn[0], out[0], 0.5), mid[1] - 2*hl)
    up = bez(inn, cu, out, 90); lo = bez(out, cl, inn, 90)
    open_m = L.poly(M(up, side) + M(lo, side), None, mask_only=True)
    top, bot = mid[1]-hu, mid[1]-hl
    cx = lerp(inn[0], out[0], 0.5) + ix; cy = mid[1] + iy + (-hu - hl)/2*0.35
    cxM, cyM = Mp((cx, cy), side); cxM += lx; cyM += ly
    # sclera: warm off-white, grey-pink toward the corners, shadowed by the upper lid
    L.vgrad(open_m, top, bot, (236, 228, 226), (230, 216, 208))
    for ex in (inn, out):
        cm = Mp((ex[0], ex[1]), side); m = Image.new('L', (CW, CH), 0); x0, y0 = P(cm[0]-5.5, cm[1]-4.5); x1, y1 = P(cm[0]+5.5, cm[1]+4.5); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
        L.masked(m.filter(ImageFilter.GaussianBlur(SS*1.8)), (190, 150, 140), 150, clip=open_m)
    # iris
    x0, y0 = P(cxM-ir, cyM-ir); x1, y1 = P(cxM+ir, cyM+ir)
    irm = Image.new('L', (CW, CH), 0); ImageDraw.Draw(irm).ellipse([x0, y0, x1, y1], fill=255)
    irc = ImageChops.multiply(irm, open_m)
    L.vgrad(irc, cyM-ir, cyM+ir*0.95, (40, 32, 32), (150, 126, 110))
    L.vgrad(irc, cyM-ir*0.2, cyM+ir*0.95, (92, 62, 46), (92, 62, 46), 0, 120)       # brown warmth low in the iris
    pm = Image.new('L', (CW, CH), 0); r0 = ir*pup; px0, py0 = P(cxM-r0, cyM-ir*0.10-r0); px1, py1 = P(cxM+r0, cyM-ir*0.10+r0); ImageDraw.Draw(pm).ellipse([px0, py0, px1, py1], fill=255)
    L.masked(pm.filter(ImageFilter.GaussianBlur(SS*0.45)), (20, 14, 15), 255, clip=irc)
    ring = Image.new('L', (CW, CH), 0); ImageDraw.Draw(ring).ellipse([x0, y0, x1, y1], outline=255, width=int(1.35*SS))
    L.masked(ring, (36, 22, 20), 255, clip=open_m)
    # lid shadow falling over iris and sclera
    L.vgrad(open_m, top-1, top+max(5.0, hu*0.8), (30, 20, 22), (30, 20, 22), int(235*lidshadow), 0)
    # highlight (one crisp catch-light up and to the side) + a faint low one
    hx = cxM + (-ir*0.30 if side == 1 else ir*0.30); hy = cyM - ir*0.40; hr = ir*0.17*shine
    hm = Image.new('L', (CW, CH), 0); a0, b0 = P(hx-hr, hy-hr); a1, b1 = P(hx+hr, hy+hr); ImageDraw.Draw(hm).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(hm, (255, 255, 255), 255, clip=open_m)
    h2 = Image.new('L', (CW, CH), 0); sx2 = cxM + (ir*0.42 if side == 1 else -ir*0.42); a0, b0 = P(sx2-ir*0.08, cyM+ir*0.45-ir*0.08); a1, b1 = P(sx2+ir*0.08, cyM+ir*0.45+ir*0.08); ImageDraw.Draw(h2).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(h2, (235, 225, 220), 90, clip=irc)
    if wet:
        L.stroke(M(bez((out[0]+3, lerp(out[1], bot, .4)), (cl[0], bot-0.5), (inn[0]-3, inn[1]-0.4), 40), side), 1.3*wet, 0.5*wet, (255, 244, 240), 150)
        L.vgrad(open_m, bot-2.6, bot, (255, 240, 235), (255, 240, 235), 0, int(110*min(1, wet)))
    # lower lid: thin warm-brown line, soft skin step beneath
    L.stroke(M(lo[4:-4], side), 0.9, 0.9, (128, 84, 62), 215)
    L.stroke(M([(x, y+1.3) for x, y in lo[10:-10]], side), 1.6, 1.6, (250, 214, 178), 70)
    # upper lash line
    L.stroke(M(up, side), 0, 0, (18, 12, 14), 255, prof=[(0, lash*0.35), (0.12, lash*0.7), (0.5, lash), (0.8, lash*0.85), (1, lash*0.5)])
    fl = bez((out[0]+0.4, out[1]-0.3), (out[0]-flick*0.5, out[1]-0.1), (out[0]-flick, out[1]+0.5-sq), 20)
    L.stroke(M(fl, side), lash*0.5, 0.35, (18, 12, 14), 255)
    L.ellipse(*Mp((inn[0]+0.3, inn[1]-0.2), side), 1.2, 0.9, (214, 140, 124), 100)
    # lid fold: the lighter, warmer skin of the upper lid between the lash line and a soft crease (as on the neutral)
    if crease > 0:
        off = max(3.0, hu*0.38 + 2.2)
        cr = [(x, y - off) for x, y in up[12:78]]
        fold = M(up[12:78], side) + M(cr[::-1], side)
        fm = L.poly(fold, None, mask_only=True)
        L.vgrad(fm.filter(ImageFilter.GaussianBlur(SS*0.5)), top-off, top, (238, 192, 154), (226, 168, 128), int(150*crease), int(110*crease))
        def softline(pp, w, col, alpha, blur):
            m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m); n = len(pp)
            for i, (x, y) in enumerate(pp):
                ww = w*(0.35+0.65*math.sin(math.pi*i/(n-1))); r = max(.3, ww*SS/2); cx, cy = P(x, y); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
            L.soft(m, col, alpha, blur)
        softline(M(cr, side), 1.5, (176, 120, 86), int(190*crease), 0.45)
        softline(M([(x, y-1.2) for x, y in cr[6:-6]], side), 2.6, (196, 140, 104), int(70*crease), 0.9)
    if bag:
        bg = [(x, y + 3.6 + (-hl)*0.2) for x, y in lo[14:-14]]
        L.stroke(M(bg, side), 1.4, 1.4, (190, 132, 102), int(90*bag), wmid=2.0)

def brow(L, side, inner, mid, outer, thick=7.6, tin=0.62, tout=0.07):
    """heavy brow with soft, hair-like edges: a feathered under-ridge shadow, a softened body and a darker core"""
    ctrl = (2*mid[0] - 0.5*(inner[0]+outer[0]), 2*mid[1] - 0.5*(inner[1]+outer[1]))
    pts = M(bez(inner, ctrl, outer, 90), side)
    prof = [(0, thick*tin*0.5), (0.08, thick*tin*0.9), (0.26, thick), (0.68, thick), (0.86, thick*0.42), (1.0, thick*tout)]
    def soft_stroke(pp, pr, col, alpha, blur):
        m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m); n = len(pp)
        for i, (x, y) in enumerate(pp):
            w = float(np.interp(i/(n-1), [q[0] for q in pr], [q[1] for q in pr])); r = max(.4, w*SS/2); cx, cy = P(x, y); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
        L.soft(m, col, alpha, blur)
    soft_stroke([(x, y+2.0) for x, y in pts], [(t, w*1.25) for t, w in prof], (160, 100, 74), 85, 1.6)   # brow-ridge shade on the skin
    soft_stroke(pts, [(t, w*1.1) for t, w in prof], (52, 38, 36), 150, 0.8)                                # feathered body
    soft_stroke(pts, [(t, w*0.9) for t, w in prof], (30, 22, 24), 225, 0.45)                                                         # core
    soft_stroke(pts[8:66], [(0, thick*0.28), (0.5, thick*0.26), (1, thick*0.18)], (70, 52, 48), 80, 0.5)    # lighter hair sheen

def socket(L, side, a=70, hu=8.0):
    """warm shadow in the eye socket (under the brow ridge and at the inner corner), like the neutral plate had"""
    c = Mp((143.5, 168.0 - (hu-8.0)), side)
    m = Image.new('L', (CW, CH), 0); x0, y0 = P(c[0]-23, c[1]-8); x1, y1 = P(c[0]+23, c[1]+7); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
    L.soft(m, (176, 112, 82), a, 3.0)
    ci = Mp((165.5, 172.0), side)
    m2 = Image.new('L', (CW, CH), 0); x0, y0 = P(ci[0]-6, ci[1]-12); x1, y1 = P(ci[0]+6, ci[1]+10); ImageDraw.Draw(m2).ellipse([x0, y0, x1, y1], fill=255)
    L.soft(m2, (182, 120, 90), int(a*0.9), 2.4)

def closed_mouth(L, cl, cr, cm, lipthick=3.6, line=(148, 86, 62), lw=1.35):
    """closed lips: cl/cr corners, cm centre-line control (below/above the chord)"""
    ctrl = (2*cm[0] - 0.5*(cl[0]+cr[0]), 2*cm[1] - 0.5*(cl[1]+cr[1]))
    ln = bez(cl, ctrl, cr, 90)
    # lower lip body
    low = [(x, y + 0.6) for x, y in ln]
    belly = [(x, y + lipthick*math.sin(math.pi*i/(len(ln)-1))**0.8 + 0.4) for i, (x, y) in enumerate(ln)]
    m = L.poly(low + belly[::-1], None, mask_only=True)
    L.vgrad(m, cm[1], cm[1]+lipthick+1, (214, 138, 108), (232, 168, 134), 230, 150)
    # upper lip shade
    up = [(x, y - 2.0*math.sin(math.pi*i/(len(ln)-1))**0.9) for i, (x, y) in enumerate(ln)]
    m2 = L.poly(up + ln[::-1], None, mask_only=True)
    L.masked(m2, (196, 124, 94), 190)
    L.stroke(ln, 0.7, 0.7, line, 255, wmid=lw)
    L.stroke([(cl[0]-0.6, cl[1]), (cl[0]+1.6, cl[1]-0.2)], 1.0, 0.6, line, 255)
    return ln

def open_mouth(L, cl, cr, up_ctrl, lo_ctrl, teeth_h=0.0, tongue=0.0, interior=(88, 30, 34), upper_teeth=True, lower_teeth=0.0, sep=7, lip_w=1.3, lipcol=(150, 84, 62)):
    """open mouth between two quadratic curves; teeth_h = height of the upper teeth band"""
    upc = bez(cl, up_ctrl, cr, 90); loc = bez(cr, lo_ctrl, cl, 90)
    m = L.poly(upc + loc, None, mask_only=True)
    L.vgrad(m, min(y for _, y in upc), max(y for _, y in loc), (112, 40, 42), (58, 20, 26))
    xs = [p[0] for p in upc]
    if tongue:
        ty = max(y for _, y in loc)
        tm = Image.new('L', (CW, CH), 0); a0, b0 = P(MX-(cr[0]-cl[0])*0.26, ty-tongue*1.7); a1, b1 = P(MX+(cr[0]-cl[0])*0.26, ty+tongue*0.9); ImageDraw.Draw(tm).ellipse([a0, b0, a1, b1], fill=255)
        L.masked(tm, (206, 102, 106), 255, clip=m)
        L.masked(tm.filter(ImageFilter.GaussianBlur(SS*1.2)), (150, 56, 66), 90, clip=m)
    if teeth_h:
        tp = [(x, y + teeth_h*(0.55 + 0.45*math.sin(math.pi*(i/(len(upc)-1))))) for i, (x, y) in enumerate(upc)]
        tm2 = L.poly(upc + tp[::-1], None, mask_only=True)
        L.vgrad(clip_and(tm2.filter(ImageFilter.GaussianBlur(SS*0.22)), m), min(y for _, y in upc), max(y for _, y in tp), (240, 232, 220), (208, 194, 184))
        n = sep
        for k in range(1, n):
            t = k/n; xx = lerp(cl[0], cr[0], t); yy = bez(cl, up_ctrl, cr, 91)[int(t*90)][1]
            L.stroke([(xx, yy+0.4), (xx+0.2*(t-.5), yy+teeth_h*(0.85))], 0.6, 0.4, (196, 184, 176), 150)
    if lower_teeth:
        lt = [(x, y - lower_teeth*math.sin(math.pi*i/(len(loc)-1))**0.7) for i, (x, y) in enumerate(loc)]
        tm3 = L.poly(loc + lt[::-1], None, mask_only=True)
        L.masked(clip_and(tm3.filter(ImageFilter.GaussianBlur(SS*0.22)), m), (226, 216, 204), 235)
    for cc in (cl, cr):
        cm_ = Image.new('L', (CW, CH), 0); x0_, y0_ = P(cc[0]-5, cc[1]-3); x1_, y1_ = P(cc[0]+5, cc[1]+5); ImageDraw.Draw(cm_).ellipse([x0_, y0_, x1_, y1_], fill=255)
        L.masked(cm_.filter(ImageFilter.GaussianBlur(SS*1.4)), (70, 22, 26), 170, clip=m)
    # shade just under the upper lip inside the mouth
    L.vgrad(m, min(y for _, y in upc), min(y for _, y in upc)+3.5, (46, 14, 18), (46, 14, 18), 120, 0)
    # lips: dark outline on the upper edge, softer on the lower, lower-lip body underneath
    L.stroke(upc, lip_w*0.6, lip_w*0.6, lipcol, 255, wmid=lip_w*1.25)
    L.stroke(loc, 0.9, 0.9, (166, 94, 74), 200, wmid=1.1)
    belly = [(x, y + 3.6*math.sin(math.pi*i/(len(loc)-1))**0.8 + 0.5) for i, (x, y) in enumerate(loc)]
    lb = L.poly(loc + belly[::-1], None, mask_only=True)
    L.vgrad(lb, min(y for _, y in loc), max(y for _, y in belly), (214, 140, 112), (234, 172, 138), 220, 120)
    # upper lip body
    ub = [(x, y - 2.1*math.sin(math.pi*i/(len(upc)-1))**0.9) for i, (x, y) in enumerate(upc)]
    um = L.poly(ub + upc[::-1], None, mask_only=True)
    L.masked(um, (196, 122, 94), 185)
    L.stroke([(cl[0]-0.7, cl[1]+0.1), (cl[0]+1.8, cl[1]-0.3)], 1.0, 0.6, lipcol, 255)
    L.stroke([(cr[0]+0.7, cr[1]+0.1), (cr[0]-1.8, cr[1]-0.3)], 1.0, 0.6, lipcol, 255)

def blush(L, a=90, r=(11, 6.5), dy=0):
    for sd in (1, -1):
        c = Mp((135.5, 199.5 + dy), sd)
        m = Image.new('L', (CW, CH), 0); x0, y0 = P(c[0]-r[0], c[1]-r[1]); x1, y1 = P(c[0]+r[0], c[1]+r[1]); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
        L.soft(m, (232, 112, 96), a, 3.2)

def cheek_lines(L, a=120, strength=1.0):
    """smile creases: short soft arcs hugging the outside of each mouth corner"""
    for sd in (1, -1):
        pts = M(bez((169.5, 229.5), (161.5, 235.0), (159.0, 243.5), 30), sd)
        m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m); n = len(pts)
        for i, (x, y) in enumerate(pts):
            r = (0.3 + 0.7*math.sin(math.pi*i/(n-1)))*0.55*strength*SS; cx, cy = P(x, y); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
        L.soft(m, (166, 104, 76), int(a*0.9), 0.55)

def happy_eye(L, side, lift=7.4, thick=4.3, flick=2.2, dyo=0.0):
    """closed, smiling eye: a bold upward arc with a pushed-up lower lid beneath it"""
    inn = (IN0[0]-0.5, IN0[1]-0.4); out = (OUT0[0]+0.3, OUT0[1]+dyo+0.5)
    mid = ((inn[0]+out[0])/2, (inn[1]+out[1])/2)
    arc = bez(inn, (lerp(inn[0], out[0], 0.5), mid[1]-2*lift), out, 80)
    # soft cheek bump under the arc
    low = bez(inn, (lerp(inn[0], out[0], 0.5), mid[1]-2*lift+7.5), out, 60)
    m = L.poly(M(arc, side)+M(low[::-1], side), None, mask_only=True)
    L.masked(m, (214, 150, 118), 120)
    L.stroke(M(low[8:-8], side), 0.8, 0.8, (170, 108, 80), 150, wmid=1.1)
    L.stroke(M(arc, side), 0, 0, (18, 12, 14), 255, prof=[(0, thick*0.45), (0.25, thick*0.95), (0.55, thick), (0.85, thick*0.8), (1, thick*0.5)])
    L.stroke(M([(x, y-1.2) for x, y in arc[14:70]], side), 0, 0, (196, 140, 104), 120, prof=[(0, 0.3), (0.5, 1.2), (1, 0.3)])
    fl = bez((out[0], out[1]-0.2), (out[0]-flick*0.5, out[1]-0.2), (out[0]-flick, out[1]-flick*0.7), 20)
    L.stroke(M(fl, side), thick*0.6, 0.5, INK, 255)

def round_mouth(L, cx, cy, rx, ry, teeth=1.6):
    """open 'o' blended into the face: soft lip ring, shaded interior, feathered edges, chin and upper-lip shadow"""
    def ell(r0x, r0y, dy=0.0):
        m = Image.new('L', (CW, CH), 0); x0, y0 = P(cx-r0x, cy+dy-r0y); x1, y1 = P(cx+r0x, cy+dy+r0y); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255); return m
    L.soft(ell(rx+4.5, ry+3.5, 1.5), (170, 110, 84), 70, 2.2)                  # skin pulled round the mouth
    ring = ell(rx+2.4, ry+2.2, 0.4).filter(ImageFilter.GaussianBlur(SS*0.35))
    L.vgrad(ring, cy-ry-2, cy+ry+3, (196, 122, 96), (222, 150, 120), 255, 255)  # lips
    L.soft(ell(rx+1.5, ry+1.0, -1.6), (150, 86, 66), 90, 0.9)                  # upper-lip shade
    inner = ell(rx, ry).filter(ImageFilter.GaussianBlur(SS*0.3))
    L.vgrad(inner, cy-ry, cy+ry, (96, 34, 38), (52, 16, 22))
    tm = Image.new('L', (CW, CH), 0); a0, b0 = P(cx-rx*0.78, cy-ry-1.5); a1, b1 = P(cx+rx*0.78, cy-ry+teeth*2.4); ImageDraw.Draw(tm).ellipse([a0, b0, a1, b1], fill=255)
    L.vgrad(clip_and(tm.filter(ImageFilter.GaussianBlur(SS*0.25)), inner), cy-ry, cy-ry+teeth*2.4, (248, 240, 232), (210, 196, 188))
    tg = Image.new('L', (CW, CH), 0); a0, b0 = P(cx-rx*0.6, cy+ry*0.2); a1, b1 = P(cx+rx*0.6, cy+ry*1.3); ImageDraw.Draw(tg).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(tg.filter(ImageFilter.GaussianBlur(SS*0.5)), (190, 88, 94), 255, clip=inner)
    L.vgrad(inner, cy-ry, cy-ry+3.5, (36, 10, 14), (36, 10, 14), 140, 0)          # inner shadow under the upper lip
    L.stroke(bez((cx-rx*0.55, cy-ry-1.3), (cx, cy-ry-2.6), (cx+rx*0.55, cy-ry-1.3), 20), 0.6, 0.6, (150, 86, 64), 200, wmid=1.0)

def furrow(L, a=120):
    """frown creases between the brows"""
    m = Image.new('L', (CW, CH), 0); x0, y0 = P(176, 150); x1, y1 = P(196, 166); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
    L.soft(m, (160, 100, 74), int(a*0.5), 2.2)
    for x, dx in ((181.0, 0.7), (191.0, -0.7)):
        pts = [(x + dx*(i/20), 150.5 + 11*i/20) for i in range(21)]
        m2 = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m2)
        for i, (px, py) in enumerate(pts):
            r = (0.45 + 0.55*math.sin(math.pi*i/20))*SS*0.5; cx, cy = P(px, py); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
        L.soft(m2, (150, 92, 68), a, 0.5)

def sweat(L, x=250.0, y=156.0, s=1.0):
    pts = [(x, y-9*s), (x+3.3*s, y-1.2*s), (x+3.6*s, y+3.0*s), (x, y+6.2*s), (x-3.6*s, y+3.0*s), (x-3.3*s, y-1.2*s)]
    # smooth teardrop
    n = 40; tear = []
    for i in range(n):
        a = i/n*2*math.pi
        r = 1 - math.sin(a) * 0  # placeholder
    def drop(t):
        # classic teardrop curve
        return (x + s*3.6*math.sin(t)*math.sin(t/2)**1.2, y - s*(5.5*math.cos(t) + 0.0) - s*1.2)
    ptsd = [drop(i/(n-1)*2*math.pi) for i in range(n)]
    m = L.poly(ptsd, None, mask_only=True)
    L.vgrad(m, y-9*s, y+6*s, (190, 226, 244), (120, 178, 222), 235, 235)
    L.stroke(ptsd + [ptsd[0]], 0.6, 0.6, (84, 132, 178), 200)
    L.ellipse(x-1.1*s, y+0.8*s, 0.9*s, 1.6*s, (255, 255, 255), 230)

def tear_run(L, side, x, y0, y1, w=1.7):
    pts = M([(x + 0.5*math.sin((y-y0)/5.0), y) for y in [y0 + (y1-y0)*i/30 for i in range(31)]], side)
    m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m)
    for i, (px, py) in enumerate(pts):
        r = w*SS*0.5*(0.5 + 0.5*math.sin(math.pi*min(1, (i+3)/31))); cx, cy = P(px, py); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
    L.soft(m, (214, 232, 244), 150, 0.4)
    m2 = Image.new('L', (CW, CH), 0); d2 = ImageDraw.Draw(m2)
    for i, (px, py) in enumerate(pts[2:-6]):
        cx, cy = P(px - 0.5, py); d2.ellipse([cx-0.35*SS, cy-0.35*SS, cx+0.35*SS, cy+0.35*SS], fill=255)
    L.soft(m2, (255, 255, 255), 190, 0.3)
    bx, by = pts[-1]; L.ellipse(bx, by, 1.5*w*0.5, 1.9*w*0.5, (205, 226, 240), 170)
