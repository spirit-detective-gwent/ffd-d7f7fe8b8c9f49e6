#!/usr/bin/env python3
"""Contact sheet for tools/ground/test_ground.py (needs Pillow; the Playwright venv may not have it): out/sheet.json -> out/ground_contact.png.
Each render: floor line (green), floor + depth (yellow), rail bands (red), measured feet (cyan); FAIL tiles get a red frame."""
import json, os, sys
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
S = json.load(open(os.path.join(OUT, 'sheet.json')))
cols, cw, chh = 6, 195, 150; rows = (len(S) + cols - 1) // cols
sh = Image.new('RGB', (cols * cw, max(1, rows) * (chh + 14)), (20, 20, 24)); d = ImageDraw.Draw(sh)
for i, e in enumerate(S):
    im = Image.open(e['shot']).convert('RGB'); dr = ImageDraw.Draw(im); top, foot, dep = e['top'], e['foot'], e['depth']
    for r0, r1 in e['rails']: dr.rectangle([0, r0 - 60, 389, r1 - 60], outline=(255, 60, 60), width=2)
    if top is not None:
        dr.line([(0, top - 60), (389, top - 60)], fill=(60, 255, 60), width=2); dr.line([(0, top + dep - 60), (389, top + dep - 60)], fill=(255, 230, 60))
    dr.line([(110, foot - 60), (280, foot - 60)], fill=(60, 230, 255), width=3)
    if not e['ok']: dr.rectangle([0, 0, 389, 299], outline=(255, 0, 0), width=6)
    im = im.resize((cw, chh)); x, y = (i % cols) * cw, (i // cols) * (chh + 14); sh.paste(im, (x, y + 14)); d.text((x + 2, y + 1), ('%s %s' % (e['k'], e['g']))[:34], fill=(230, 230, 230))
p = os.path.join(OUT, 'ground_contact.png'); sh.save(p); print(p)
