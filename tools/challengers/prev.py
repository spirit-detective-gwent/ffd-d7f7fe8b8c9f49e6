import sys, os
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; R = HERE.parents[1]; W = R / 'world'
def sheet(ids, out):
    S = Image.new('RGBA', (208 * 4 + 90 + 130, 272 * len(ids)), (70, 80, 90, 255))
    for j, i in enumerate(ids):
        w = Image.open(W / f'hc_{i}_walk.webp').convert('RGBA')
        for r in range(4): S.alpha_composite(w.crop((0, r * 272, 208, (r + 1) * 272)), (r * 208, j * 272))
        S.alpha_composite(Image.open(W / f'hc_{i}_map.webp').convert('RGBA'), (832, j * 272))
        f = Image.open(W / f'hc_{i}_fig.webp').convert('RGBA'); S.alpha_composite(f, (922, j * 272))
    S.save(out)
if __name__ == '__main__': sheet(sys.argv[2:], sys.argv[1])
