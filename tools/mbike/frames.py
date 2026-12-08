"""tools/mbike/frames.py - renders every motor-scooter frame (both riders) to tools/mbike/out/<name>.png + out/meta.json
(anchor = the bike's ground centre, in cell px). Run: OMP_NUM_THREADS=3 python3 frames.py [name ...]"""
import json, os, sys, math
from PIL import Image
from rider import render
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'); os.makedirs(OUT, exist_ok=True)
SPEC = [('park', 'park', 270, {}), ('hel0', 'stand0', 270, {}), ('hel1', 'lift', 270, {}), ('grip', 'stand', 270, {}),
        ('bp1', 'stand', 270, dict(col=2)), ('bp2', 'stand', 270, dict(col=6)), ('turn1', 'stand', 315, {}), ('turn2', 'stand', 0, {}),
        ('mount', 'mount', 0, {}), ('sit', 'sit', 0, {}), ('rideE1', 'sit', 0, dict(bob=1.5)), ('rideSE', 'sit', 45, {}), ('rideS0', 'sit', 90, {}), ('rideS1', 'sit', 90, dict(bob=1.5))]
if __name__ == '__main__':
    want = set(sys.argv[1:]); mp = os.path.join(OUT, 'meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    for who in ('ryo', 'aoi'):
        for name, kind, deg, kw in SPEC:
            n = who + '_' + name
            if want and n not in want and name not in want and who not in want: continue
            img, anc = render(who, kind, deg, **kw); Image.fromarray(img).save(os.path.join(OUT, n + '.png')); meta[n] = [round(anc[0], 2), round(anc[1], 2)]
            json.dump(meta, open(mp, 'w'), indent=0); print(n, img.shape, anc, flush=True)
