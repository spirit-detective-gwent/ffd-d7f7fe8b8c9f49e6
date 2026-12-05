"""Arai Sota expression painter (left-eye coordinates, right eye = mirror image about x=186)."""
from paintlib import *
from PIL import Image, ImageChops, ImageFilter
import math

IN0 = (164.5, 177.0); OUT0 = (123.5, 173.2)     # neutral eye corners (inner = nose side)
MX, MY = 186.0, 247.0                              # mouth centre

def M(pts, side): return pts if side == 1 else mirror(pts)
def Mp(p, side): return p if side == 1 else (2*AXIS - p[0], p[1])

def eye(L, side, hu=8.5, hl=-5.0, dyi=0, dyo=0, ix=0.0, iy=0.0, ir=7.4, pup=0.44, lash=3.1, crease=0.6, wet=0.0, shine=1.0, flick=2.0, lidshadow=0.7, tu=0.45, dxi=0, dxo=0, bag=0.0, sq=0.0, lx=0.0, ly=0.0):
    inn = (IN0[0] + dxi, IN0[1] + dyi); out = (OUT0[0] + dxo, OUT0[1] + dyo)
    mid = ((inn[0]+out[0])/2, (inn[1]+out[1])/2)
    cxu = lerp(inn[0], out[0], tu); cu = (cxu, mid[1] - 2*hu); cl = (lerp(inn[0], out[0], 0.5), mid[1] - 2*hl)
    up = bez(inn, cu, out, 90); lo = bez(out, cl, inn, 90)
    upM, loM = M(up, side), M(lo, side)
    open_m = L.poly(upM + loM, None, mask_only=True)
    # centre of the opening
    cx = mid[0] + ix; cy = mid[1] + (-hu - hl)/2*0.5 + iy
    cxM, cyM = Mp((cx, cy), side); cxM += lx; cyM += ly
    # sclera
    L.vgrad(open_m, mid[1]-hu, mid[1]-hl, (240,233,224), (222,208,194))
    # iris
    irm = Image.new('L', (CW, CH), 0); x0, y0 = P(cxM-ir, cyM-ir*1.02); x1, y1 = P(cxM+ir, cyM+ir*1.02); ImageDraw.Draw(irm).ellipse([x0, y0, x1, y1], fill=255)
    irc = ImageChops.multiply(irm, open_m)
    L.radial(irc, cxM, cyM+ir*0.25, ir*1.05, (126, 92, 70), (52, 34, 30))
    # limbal ring + pupil
    ring = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(ring)
    d.ellipse([x0, y0, x1, y1], outline=255, width=int(0.9*SS)); L.masked(ring, (30, 20, 20), 150, clip=open_m)
    pm = Image.new('L', (CW, CH), 0); px0, py0 = P(cxM-ir*pup, cyM-ir*pup); px1, py1 = P(cxM+ir*pup, cyM+ir*pup); ImageDraw.Draw(pm).ellipse([px0, py0, px1, py1], fill=255)
    L.masked(pm, (22, 14, 14), 255, clip=open_m)
    # upper-lid shadow across sclera + iris
    sh = open_m
    L.vgrad(sh, mid[1]-hu-1, mid[1]-hu+max(5.0, hu*0.9), (70, 44, 38), (70, 44, 38), int(255*lidshadow), 0)
    # lower-lid light bounce
    L.vgrad(open_m, mid[1]-hl-3.2, mid[1]-hl, (255,236,220), (255,236,220), 0, int(70*(1+wet)))
    # highlights
    hy = cyM - ir*0.36; hx = cxM + (-ir*0.36 if side == 1 else ir*0.36)
    hm = Image.new('L', (CW, CH), 0); a0, b0 = P(hx-ir*0.24*shine, hy-ir*0.24*shine); a1, b1 = P(hx+ir*0.24*shine, hy+ir*0.24*shine); ImageDraw.Draw(hm).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(hm, (255,255,255), 245, clip=open_m)
    h2 = Image.new('L', (CW, CH), 0); sx2 = cxM + (ir*0.38 if side == 1 else -ir*0.38); a0, b0 = P(sx2-ir*0.1, cyM+ir*0.38-ir*0.1); a1, b1 = P(sx2+ir*0.1, cyM+ir*0.38+ir*0.1); ImageDraw.Draw(h2).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(h2, (255,255,255), 160*min(1, shine), clip=open_m)
    if wet:
        # glassy tear line riding the lower lid
        L.stroke(M(bez((out[0]+4, cl[1]*0+lerp(out[1], mid[1]-hl, .35)), (cl[0], mid[1]-hl-0.2), (inn[0]-3, inn[1]-0.4), 40), side), 1.5*wet, 0.6*wet, (255, 240, 235), 150)
    # lower lid line
    L.stroke(M(lo[6:-6], side), 0.9, 0.9, (150, 98, 78), 170)
    # upper lash line (thick, tapered) + outer flick + inner corner
    ul = up
    L.stroke(M(ul, side), lash*0.55, lash*0.9, INK, 255, wmid=lash)
    fx, fy = out
    fl = bez((out[0], out[1]-0.2), (out[0]-flick*0.55, out[1]-flick*0.15), (out[0]-flick, out[1]-flick*0.55-sq), 20)
    L.stroke(M(fl, side), lash*0.62, 0.5, INK, 255)
    L.ellipse(*Mp((inn[0]+0.4, inn[1]-0.2), side), 1.2, 0.9, (206, 128, 110), 110)
    # lid crease
    if crease > 0:
        cr = [(x, y - max(2.6, hu*0.42 + 1.8)) for x, y in up[18:70]]
        L.stroke(M(cr, side), 0.7, 0.7, (150, 94, 66), int(150*crease), wmid=1.0)
    if bag:
        bg = [(x, y + 3.4 + (-hl)*0.2) for x, y in lo[14:-14]]
        L.stroke(M(bg, side), 1.3, 1.3, (176, 120, 96), int(95*bag), wmid=1.8)

def brow(L, side, inner, mid, outer, thick=7.6, tin=0.62, tout=0.07):
    """flat, heavy brow like his neutral one: full thickness through the middle, quick taper at the outer end"""
    ctrl = (2*mid[0] - 0.5*(inner[0]+outer[0]), 2*mid[1] - 0.5*(inner[1]+outer[1]))
    pts = M(bez(inner, ctrl, outer, 90), side)
    prof = [(0, thick*tin*0.55), (0.08, thick*tin*0.9), (0.26, thick), (0.68, thick), (0.86, thick*0.42), (1.0, thick*tout)]
    L.stroke([(x, y+1.8) for x, y in pts], 0, 0, (168, 108, 80), 60, prof=[(t, w*1.05) for t, w in prof])
    L.stroke(pts, 0, 0, INK, 255, prof=prof)
    L.stroke(pts[6:60], 0, 0, (56, 38, 34), 90, prof=[(0, thick*0.3), (0.5, thick*0.28), (1, thick*0.2)])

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
        L.vgrad(clip_and(tm2, m), min(y for _, y in upc), max(y for _, y in tp), (252, 248, 242), (222, 212, 202))
        n = sep
        for k in range(1, n):
            t = k/n; xx = lerp(cl[0], cr[0], t); yy = bez(cl, up_ctrl, cr, 91)[int(t*90)][1]
            L.stroke([(xx, yy+0.4), (xx+0.2*(t-.5), yy+teeth_h*(0.85))], 0.6, 0.4, (196, 184, 176), 150)
    if lower_teeth:
        lt = [(x, y - lower_teeth*math.sin(math.pi*i/(len(loc)-1))**0.7) for i, (x, y) in enumerate(loc)]
        tm3 = L.poly(loc + lt[::-1], None, mask_only=True)
        L.masked(clip_and(tm3, m), (236, 228, 218), 235)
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
    """smile creases: short arcs hugging the outside of each mouth corner"""
    for sd in (1, -1):
        pts = bez((169.5, 229.5), (161.5, 235.0), (159.0, 243.5), 30)
        pts = [(x - 0.0, y) for x, y in pts]
        L.stroke(M(pts, sd), 0.4, 0.4, (170, 108, 80), int(a*0.8), prof=[(0, 0.3), (0.5, 0.9*strength), (1, 0.4)])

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
    L.stroke(M(arc, side), 0, 0, INK, 255, prof=[(0, thick*0.45), (0.25, thick*0.95), (0.55, thick), (0.85, thick*0.8), (1, thick*0.5)])
    fl = bez((out[0], out[1]-0.2), (out[0]-flick*0.5, out[1]-0.2), (out[0]-flick, out[1]-flick*0.7), 20)
    L.stroke(M(fl, side), thick*0.6, 0.5, INK, 255)

def round_mouth(L, cx, cy, rx, ry, teeth=1.6):
    m = Image.new('L', (CW, CH), 0); x0, y0 = P(cx-rx, cy-ry); x1, y1 = P(cx+rx, cy+ry); ImageDraw.Draw(m).ellipse([x0, y0, x1, y1], fill=255)
    L.vgrad(m, cy-ry, cy+ry, (104, 36, 40), (56, 18, 24))
    tm = Image.new('L', (CW, CH), 0); a0, b0 = P(cx-rx*0.7, cy-ry-1); a1, b1 = P(cx+rx*0.7, cy-ry+teeth*2); ImageDraw.Draw(tm).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(tm, (246, 240, 232), 255, clip=m)
    tg = Image.new('L', (CW, CH), 0); a0, b0 = P(cx-rx*0.55, cy+ry*0.15); a1, b1 = P(cx+rx*0.55, cy+ry*1.2); ImageDraw.Draw(tg).ellipse([a0, b0, a1, b1], fill=255)
    L.masked(tg, (196, 92, 98), 255, clip=m)
    ring = Image.new('L', (CW, CH), 0); ImageDraw.Draw(ring).ellipse([x0, y0, x1, y1], outline=255, width=int(1.5*SS))
    L.masked(ring, (150, 84, 62), 255)
    ring2 = Image.new('L', (CW, CH), 0); ImageDraw.Draw(ring2).ellipse([x0-1.4*SS, y0-1.2*SS, x1+1.4*SS, y1+1.6*SS], outline=255, width=int(1.6*SS))
    L.masked(ring2, (206, 132, 104), 150)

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
    pts = [(x + 0.4*math.sin((y-y0)/6.0), y) for y in [y0 + (y1-y0)*i/30 for i in range(31)]]
    L.stroke(M(pts, side), w, w*0.7, (206, 232, 248), 190, wmid=w*1.1)
    L.stroke(M([(px-0.6, py) for px, py in pts[2:-4]], side), 0.6, 0.5, (255, 255, 255), 200)
