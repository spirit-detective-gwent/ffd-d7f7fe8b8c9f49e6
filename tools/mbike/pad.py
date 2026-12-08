"""tools/mbike/pad.py - repaints the Gate Plaza's west rack in world/map_r4c1.webp (1 px = 1 world px; tile origin x 720, y 2880)
as a motorbike pad: a concrete slab with five painted bays (centres x 1150 + 29 i), a wheel-stop rail at the north end, a small
blue 'P' sign, and one painted scenery scooter (cream, bay 5). Ryo's and Aoi's scooters (bays 2 and 4) are live sprites.
Reads the tile from git (the v6.5.83 tile with the kick-scooter rack) so it can be re-run: python3 pad.py"""
import numpy as np, math, os, subprocess, io
from PIL import Image, ImageDraw, ImageFilter
from sdf import Scene, Frame
from bike import MATS, scooter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TX, TY = 720, 2880
PAD = (1122, 3464, 1294, 3542)
BAYS = [1150 + 29 * i for i in range(5)]
U = 86 / 256


def main():
    raw = subprocess.run(['git', 'show', '98031ec1:world/map_r4c1.webp'], cwd=ROOT, capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGBA'); a = np.asarray(im).astype(float)
    x0, y0, x1, y1 = [v - o for v, o in zip(PAD, (TX, TY, TX, TY))]
    # lawn patch behind the old rack's overhang (the T-bars stuck out above the rack): resample lawn from just west of the pad
    lawn = a[y0 - 26:y0, x0 - 40:x0 - 10].copy()
    for yy in range(y0 - 26, y0):
        for xx in range(x0 - 4, x1 + 4):
            a[yy, xx] = lawn[(yy - (y0 - 26)) % lawn.shape[0], (xx - x0) % lawn.shape[1]]
    # the slab
    rng = np.random.default_rng(7)
    slab = np.array([170, 172, 176.0]); a[y0:y1, x0:x1, :3] = slab + rng.normal(0, 2.2, (y1 - y0, x1 - x0, 1)); a[y0:y1, x0:x1, 3] = 255
    for (u0, v0, u1, v1, c) in [(x0, y0, x1, y0 + 2, (196, 198, 202)), (x0, y1 - 3, x1, y1, (128, 130, 138)), (x0, y0, x0 + 2, y1, (150, 152, 158)), (x1 - 2, y0, x1, y1, (138, 140, 148))]:
        a[v0:v1, u0:u1, :3] = c
    OLC = (29, 27, 36)
    a[y0 - 1, x0 - 1:x1 + 1, :3] = OLC; a[y1, x0 - 1:x1 + 1, :3] = OLC; a[y0 - 1:y1 + 1, x0 - 1, :3] = OLC; a[y0 - 1:y1 + 1, x1, :3] = OLC
    # stains + a few cracks
    for (cx, cy, r) in [(1150, 3508, 6), (1208, 3512, 5), (1268, 3516, 4)]:
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; m = ((xx - (cx - TX)) / r) ** 2 + ((yy - (cy - TY)) / (r * 0.6)) ** 2 < 1
        a[m, :3] *= 0.9
    # bay lines (white), the wheel-stop rail at the north end
    for i in range(6):
        bx = int(round(BAYS[0] - 14.5 + 29 * i)) - TX
        a[y0 + 6:y1 - 6, bx:bx + 1, :3] = (236, 236, 228)
    a[y0 + 7:y0 + 10, x0 + 8:x1 - 8, :3] = (92, 94, 104); a[y0 + 7, x0 + 8:x1 - 8, :3] = (128, 130, 140); a[y0 + 10, x0 + 8:x1 - 8, :3] = OLC
    # a tiny blue P sign on a post at the west end
    sx, sy = x0 - 8, y0 + 2
    a[sy + 8:sy + 30, sx + 4:sx + 6, :3] = (70, 72, 80); a[sy:sy + 10, sx:sx + 10, :3] = OLC; a[sy + 1:sy + 9, sx + 1:sx + 9, :3] = (44, 92, 176)
    for (px, py) in [(3, 2), (3, 3), (3, 4), (3, 5), (3, 6), (3, 7), (4, 2), (5, 2), (6, 2), (6, 3), (6, 4), (5, 4), (4, 4)]: a[sy + py, sx + px, :3] = (240, 240, 236)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    # the scenery scooter (bay 5, nose in), rendered at cell scale and shrunk to world scale
    M = dict(MATS); M['cream'] = [(230, 218, 186), (178, 164, 136), (252, 244, 220), 1]
    S = Scene(M); scooter(S, Frame([0, 0, 0], math.radians(270)), 'cream', parked=True); S.ro = 2.6
    img, org = S.render(); sp = Image.fromarray(img); w, h = sp.size
    sp = sp.resize((max(1, round(w * U)), max(1, round(h * U))), Image.LANCZOS)
    gx, gy = BAYS[4] - TX, 3500 - TY
    out.alpha_composite(sp, (int(round(gx + org[0] * U)), int(round(gy + org[1] * U))))
    out.save(os.path.join(ROOT, 'world', 'map_r4c1.webp'), 'WEBP', quality=92, method=6)
    out.crop((x0 - 30, y0 - 40, x1 + 30, y1 + 30)).resize(((x1 - x0 + 60) * 4, (y1 - y0 + 70) * 4), Image.NEAREST).save('/tmp/pad_new.png')
    print('pad painted', out.size)


if __name__ == '__main__': main()
