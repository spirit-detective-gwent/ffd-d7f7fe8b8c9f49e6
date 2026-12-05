"""Code-painted expression kit for Arai Sota's 360x480 bust. No generated imagery: every feature is drawn here as vector
shapes (tapered strokes, gradient-filled clipped shapes) over a skin-only plate made from his own neutral portrait."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, math
SS = 8
X0, Y0, X1, Y1 = 96, 124, 276, 276
CW, CH = (X1 - X0) * SS, (Y1 - Y0) * SS
AXIS = 186.0           # face mirror axis (brows/eyes are mirror images about x=186)
INK = (24, 16, 16)     # lash / brow ink (sampled from his neutral brows)
SKIN_SH = (178, 118, 84)
LIP = (186, 112, 80)

def P(x, y): return ((x - X0) * SS, (y - Y0) * SS)
def lerp(a, b, t): return a + (b - a) * t

def bez(p0, p1, p2, n=60):
    return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/(n-1) for i in range(n)]]
def bez3(p0, p1, p2, p3, n=80):
    out = []
    for i in range(n):
        t = i/(n-1); u = 1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out
def mirror(pts): return [(2*AXIS - x, y) for x, y in pts]

class Layer:
    def __init__(self): self.im = Image.new('RGBA', (CW, CH), (0,0,0,0))
    def stroke(self, pts, w0, w1=None, col=INK, alpha=255, wmid=None, prof=None):
        """tapered round-capped stroke; widths in 1x px along the path (w0 start -> w1 end, optional wmid at the middle)"""
        w1 = w0 if w1 is None else w1
        m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m); n = len(pts)
        for i, (x, y) in enumerate(pts):
            t = i/(n-1)
            if prof: w = float(np.interp(t, [p[0] for p in prof], [p[1] for p in prof]))
            else: w = lerp(w0, w1, t) if wmid is None else (lerp(w0, wmid, t*2) if t < .5 else lerp(wmid, w1, (t-.5)*2))
            r = max(.5, w*SS/2); cx, cy = P(x, y)
            d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=255)
        self._paste(m, col, alpha)
    def poly(self, pts, col, alpha=255, mask_only=False):
        m = Image.new('L', (CW, CH), 0); ImageDraw.Draw(m).polygon([P(x, y) for x, y in pts], fill=255)
        if mask_only: return m
        self._paste(m, col, alpha); return m
    def ellipse(self, cx, cy, rx, ry, col, alpha=255, rot=0):
        m = Image.new('L', (CW, CH), 0); d = ImageDraw.Draw(m)
        if rot:
            pts = [(cx + rx*math.cos(a)*math.cos(rot) - ry*math.sin(a)*math.sin(rot), cy + rx*math.cos(a)*math.sin(rot) + ry*math.sin(a)*math.cos(rot)) for a in [i*math.pi/90 for i in range(180)]]
            d.polygon([P(*p) for p in pts], fill=255)
        else:
            x0, y0 = P(cx-rx, cy-ry); x1, y1 = P(cx+rx, cy+ry); d.ellipse([x0, y0, x1, y1], fill=255)
        self._paste(m, col, alpha); return m
    def _paste(self, m, col, alpha=255, clip=None):
        if clip is not None: m = ImageChops.multiply(m, clip)
        if alpha != 255: m = m.point(lambda v: v*alpha//255)
        c = Image.new('RGBA', (CW, CH), tuple(col)+(255,)); c.putalpha(m)
        self.im = Image.alpha_composite(self.im, c)
    def masked(self, m, col, alpha=255, clip=None): self._paste(m, col, alpha, clip)
    def soft(self, m, col, alpha, blur):
        """feathered blob (blush, shadows): mask blurred by `blur` 1x px"""
        m = m.filter(ImageFilter.GaussianBlur(blur*SS)); self._paste(m, col, alpha)
    def vgrad(self, m, y0, y1, c0, c1, a0=255, a1=255):
        """fill mask with a vertical gradient from (y0,c0,a0) to (y1,c1,a1) in 1x px"""
        H = np.linspace(0, 1, CH, dtype=np.float32)
        ys = np.arange(CH, dtype=np.float32)/SS + Y0
        t = np.clip((ys - y0)/max(1e-3, (y1-y0)), 0, 1)[:, None]
        arr = np.zeros((CH, CW, 4), np.float32)
        for k in range(3): arr[..., k] = lerp(c0[k], c1[k], t)
        arr[..., 3] = lerp(a0, a1, t)
        im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        a = ImageChops.multiply(im.getchannel('A'), m); im.putalpha(a)
        self.im = Image.alpha_composite(self.im, im)
    def radial(self, m, cx, cy, r, cin, cout):
        ys, xs = np.mgrid[0:CH, 0:CW].astype(np.float32)
        d = np.sqrt((xs/SS + X0 - cx)**2 + (ys/SS + Y0 - cy)**2)/r
        t = np.clip(d, 0, 1)[..., None]
        arr = np.zeros((CH, CW, 4), np.float32)
        for k in range(3): arr[..., k] = cin[k] + (cout[k]-cin[k])*t[..., 0]
        arr[..., 3] = 255
        im = Image.fromarray(arr.astype(np.uint8), 'RGBA'); im.putalpha(m)
        self.im = Image.alpha_composite(self.im, im)
    def down(self, blur=0.38):
        im = self.im.filter(ImageFilter.GaussianBlur(blur*SS))
        return im.resize((X1-X0, Y1-Y0), Image.LANCZOS)

def clip_and(*ms):
    out = ms[0]
    for m in ms[1:]: out = ImageChops.multiply(out, m)
    return out
