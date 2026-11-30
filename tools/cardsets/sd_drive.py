#!/usr/bin/env python3
"""Drive sd_inpaint over inpaint_yankii plates. Run in /workspace/sd/venv."""
import argparse, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from sd_inpaint import run

V2 = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/inpaint_v2')
OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets/repaint/inpaint_v3')

def dil(m, n):
    from PIL import ImageFilter
    return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * n + 1))) > 0

NEG = ('photo, 3d render, realistic, blurry, text, watermark, extra limbs, extra arms, '
       'red shirt, school uniform, gakuran buttons, apron, tail, skirt, frame, border')
PROMPTS = {
    'ryo': ('2d fighting game character art, painted cel shading, soft dark outlines, '
            'long open black delinquent coat tokkofuku hanging in two front panels beside the legs, '
            'thin orange inner lining, white sarashi cloth chest wrap, dark charcoal baggy trousers'),
    'aoi': ('2d fighting game character art, painted cel shading, soft dark outlines, '
            'long open white sukeban coat with thin cyan inner lining hanging beside the legs, '
            'long navy pleated skirt to the boots, white top'),
}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('key')
    ap.add_argument('--strength', type=float, default=0.45)
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--tag', default='')
    a = ap.parse_args()
    who = a.key.split('_')[0]
    M = np.load(V2 / 'masks' / f'{a.key}.npz')
    final = np.array(Image.open(V2 / f'{a.key}.png').convert('RGBA'))
    plate = np.array(Image.open(V2 / 'masks' / f'{a.key}_plate.png').convert('RGBA'))
    flaps = M['flap_l'] | M['flap_r']
    hard = M['face'] | M['hair'] | M['hands'] | M['shoes'] | M['fire'] | M['blade']
    keep = M['keep'] | hard
    # glyph pixels = changed inside flaps between plate and final
    diff = np.abs(final[:, :, :3].astype(int) - plate[:, :, :3].astype(int)).sum(2) > 30
    glyph = dil(diff & flaps, 2)
    hach = diff & ~flaps  # hachimaki etc.
    edit = flaps | dil(flaps, 8) & (final[:, :, 3] > 20)
    edit |= M['shirt'] | (dil(M['shirt'], 6) & M['jacket'])
    if who == 'aoi':
        edit |= M['skirt'] | M['legs'] | (M['jacket'] & ~hard)
    edit &= ~keep & ~glyph & ~hach
    regions = [flaps & ~glyph, M['shirt']] + ([M['skirt'] | M['legs'], M['jacket']] if who == 'aoi' else [])
    out = run(final, edit, keep | glyph | hach, PROMPTS[who], NEG, strength=a.strength,
              seed=a.seed, rekey_regions=regions)
    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f'{a.key}{a.tag}.png'
    Image.fromarray(out).save(dest)
    print('wrote', dest)

if __name__ == '__main__':
    main()
