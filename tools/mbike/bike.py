"""tools/mbike/bike.py - the two 1999 step-through motor scooters (Ryo's red, Aoi's mint), built from SDF parts in the bike's
local frame (F forward from the wheelbase centre, L to the rider's right, Z up; cell px). Proportions are set to the walk sheets'
figures (short legs, seat at 73), not to a real 50cc: the rider's feet reach the floor and the hands the grips."""
import numpy as np, math
from sdf import *

MATS = {
    'red': [(206, 58, 46), (150, 34, 42), (246, 118, 92), 1],
    'mint': [(128, 204, 178), (80, 148, 138), (190, 240, 220), 1],
    'seat': [(58, 46, 54), (36, 29, 38), (96, 80, 88), 1],
    'dark': [(70, 70, 82), (44, 44, 56), (104, 104, 118), 0],
    'tire': [(42, 41, 48), (27, 26, 33), (66, 65, 74), 0],
    'chrome': [(196, 202, 212), (124, 130, 146), (250, 252, 255), 1],
    'lens': [(255, 240, 196), (226, 206, 150), (255, 255, 236), 1],
    'tail': [(228, 52, 50), (168, 30, 38), (255, 128, 112), 1],
    'plate': [(236, 236, 226), (186, 186, 180), (255, 255, 250), 0],
    'glass': [(70, 84, 110), (46, 56, 80), (150, 170, 200), 1],
}
GEO = dict(rw=-62, fw=66, R=21, seatZ=73, gripF=26, gripL=34, gripZ=120, hipF=-26)


def scooter(S, fr, body, parked=False, part0=100):
    """adds the scooter's parts to Scene S in Frame fr"""
    G = GEO; W = fr.wrap; p = part0; O = lambda q: fr.w(q)
    bb = lambda pts: [O(q) for q in pts]
    # wheels: tyre + rim (axis along L)
    for i, F in enumerate([G['rw'], G['fw']]):
        S.add(W(cyl([F, 0, G['R']], [0, 1, 0], G['R'], 6.5, 3.5)), 'tire', p + i, bb([[F - 22, -7, 0], [F + 22, 7, 43]]))
        S.add(W(cyl([F, 0, G['R']], [0, 1, 0], 10.5, 7.0, 1.5)), 'chrome', p + 2 + i)
    # rear cowl (bulbous, over the rear wheel) + the under-seat body, smooth-joined
    cowl = smin([ellip([-50, 0, 47], [42, 24, 21]), rbox([-28, 0, 40], [22, 18, 14], 8), rbox([-6, 0, 22], [34, 18, 5], 3)], 6)
    cowl = inter(cowl, plane([0, 0, -1], -22))
    S.add(W(cowl), body, p + 4, bb([[-94, -26, 18], [30, 26, 70]]))
    S.add(W(rbox([-40, 0, 69], [31, 15, 5.5], 4.5)), 'seat', p + 5, bb([[-72, -16, 63], [-8, 16, 76]]))
    S.add(W(rbox([10, 0, 26.5], [24, 15, 1.8], 1.5)), 'dark', p + 6)  # rubber floor mat
    # legshield (tipped back a little) + the nose
    S.add(W(smin([rbox([40, 0, 64], [4.5, 22, 40], 4.5, roty(math.radians(-14))), rbox([46, 0, 40], [8, 14, 16], 7)], 5)), body, p + 7, bb([[28, -24, 22], [58, 24, 106]]))
    # steering column + front fender
    S.add(W(capsule([34, 0, 104], [64, 0, 24], 3.2)), 'dark', p + 8)
    S.add(W(rbox([68, 0, 45], [15, 7.5, 5], 4.5, roty(math.radians(8)))), body, p + 9, bb([[50, -8, 38], [86, 8, 52]]))
    # headset + headlamp
    S.add(W(rbox([33, 0, 112], [10, 13.5, 8], 6)), body, p + 10, bb([[22, -14, 103], [46, 14, 121]]))
    S.add(W(cyl([42.5, 0, 113], [1, 0, 0], 7.0, 2.2, 1.2)), 'lens', p + 11)
    S.add(W(cyl([41.0, 0, 113], [1, 0, 0], 8.2, 1.6, 0.8)), 'chrome', p + 12)
    # handlebar + grips
    gF, gL, gZ = G['gripF'], G['gripL'], G['gripZ']
    S.add(W(capsule([gF, -gL + 6, gZ], [gF, gL - 6, gZ], 2.2)), 'chrome', p + 13, bb([[gF, -gL - 6, gZ - 4], [gF, gL + 6, gZ + 4]]))
    for sgn in (-1, 1):
        S.add(W(capsule([gF, sgn * (gL - 7), gZ], [gF, sgn * (gL + 4), gZ], 3.4)), 'tire', p + 14 + (sgn > 0))
        # mirrors on stalks
        S.add(W(capsule([gF + 2, sgn * 22, gZ + 4], [gF - 1, sgn * 28, gZ + 17], 1.0)), 'chrome', p + 16 + (sgn > 0))
        S.add(W(ellip([gF - 1.5, sgn * 29.5, gZ + 20], [2.0, 5.4, 3.8])), 'dark', p + 18 + (sgn > 0), bb([[gF - 4, sgn * 36, gZ + 26]]))
    # tail lamp + plate + exhaust (right side)
    S.add(W(rbox([-90, 0, 54], [3, 9, 3.4], 2)), 'tail', p + 20)
    S.add(W(rbox([-91, 0, 41], [1.2, 9.5, 6], 0.8)), 'plate', p + 21)
    S.add(W(capsule([-84, 13, 25], [-48, 13, 21], 4.4, 3.4)), 'chrome', p + 22)
    if parked:  # centre stand down
        S.add(W(capsule([-14, -12, 16], [-18, -12, 1.5], 1.6)), 'dark', p + 23); S.add(W(capsule([-14, 12, 16], [-18, 12, 1.5], 1.6)), 'dark', p + 24)
    S.shadow([fr.w([x, y, 0])[:2] for x, y in [(-92, -20), (78, -14), (84, 0), (78, 14), (-92, 20), (-98, 0)]], 0.3)
    return S


if __name__ == '__main__':
    from PIL import Image
    tiles = []
    for deg in [270, 315, 0, 45, 90]:
        S = Scene(MATS); fr = Frame([0, 0, 0], math.radians(deg)); scooter(S, fr, 'red', parked=deg == 270)
        img, org = S.render(); tiles.append(Image.fromarray(img))
    W = sum(t.width for t in tiles) + 10 * len(tiles); H = max(t.height for t in tiles)
    out = Image.new('RGBA', (W, H), (150, 165, 150, 255)); x = 0
    for t in tiles: out.alpha_composite(t, (x, H - t.height)); x += t.width + 10
    out.resize((W * 2, H * 2), Image.NEAREST).save('/tmp/bike_test.png'); print(out.size)
