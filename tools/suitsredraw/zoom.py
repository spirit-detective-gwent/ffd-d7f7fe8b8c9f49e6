#!/usr/bin/env python3
"""zoom.py <sheet.webp> <out.png> <cw> <ch> <cells: c,r;c,r...> [scale] : pick cells and enlarge them for review."""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); cw, ch = int(sys.argv[3]), int(sys.argv[4]); cells = [tuple(map(int, s.split(','))) for s in sys.argv[5].split(';')]
k = float(sys.argv[6]) if len(sys.argv) > 6 else 2
O = Image.new('RGBA', (cw * len(cells), ch), (120, 120, 135, 255))
for i, (c, r) in enumerate(cells): O.alpha_composite(im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)), (i * cw, 0))
O.resize((int(O.width * k), int(O.height * k)), Image.LANCZOS).convert('RGB').save(sys.argv[2])
