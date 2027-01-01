#!/usr/bin/env python3
"""Build front/back-only win poses from the existing overworld sprite art."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSES = ['Settle', 'S', 'A', 'B', 'C']

def spec(h):
    stand = 2 if h == 'ryo' else 5
    front = ('walk', 0, stand)
    back = ('walk', 3, stand)
    ready = lambda c: ('rdy', 0, c)
    fallback = lambda desc: dict(frames=[front]*4, facing='FRONT (toward camera)',
        status='fallback', note='Temporary plain front stand. Missing: ' + desc)
    return [
        fallback('fist shake' if h == 'ryo' else 'sword flick and sheath'),
        dict(frames=[front, back, back, back], facing='FRONT -> BACK (away from camera)',
             status='adapted', note='Turns away. Missing: ' + ('hands in pockets' if h == 'ryo' else 'hair flick')),
        fallback('point down' if h == 'ryo' else 'brush off sleeve'),
        (fallback('shake out fist and roll shoulder') if h == 'ryo' else
         dict(frames=[ready(0), ready(2), front, front], facing='FRONT (toward camera)',
              status='existing', note='Lowers her guard into a standing pose')),
        fallback('wipe mouth, winded' if h == 'ryo' else 'steady herself, hand on side'),
    ]

cache = {}
def extract(h, f):
    n, row, col = f
    p = ROOT / 'world' / f'{h}_{n}.webp'
    if p not in cache:
        cache[p] = Image.open(p).convert('RGBA')
    im = cache[p]
    cols = 4 if n == 'rdy' else (8 if h == 'ryo' else 12)
    cw, ch = im.width / cols, im.height / 4
    # Match frameBg(): only the inner 192x256 of each 208x272 cell is displayed.
    box = tuple(round(v) for v in (
        (col + 8/208)*cw, (row + 8/272)*ch,
        (col + 200/208)*cw, (row + 264/272)*ch))
    return im.crop(box).resize((208, 272), Image.Resampling.LANCZOS)

def main():
    fw, fh = 156, 208
    left, top, rh, panel = 430, 95, 232, 430 + 4*165
    W = panel*2
    sheet = Image.new('RGB', (W, top + 5*rh + 45), (239, 237, 231))
    d = ImageDraw.Draw(sheet)
    reg = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    bold = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    font = lambda n, b=False: ImageFont.truetype(bold if b else reg, n)
    d.text((24, 18), 'Win poses for review - front and back only', font=font(34, True), fill=(25,28,34))
    d.text((24, 62), 'Frames run left to right; frame 4 is held. Source rows and columns are numbered from 0. Rows: 0 = down/front, 3 = up/back.',
           font=font(19), fill=(55,60,70))

    def wrap(text, fnt, width):
        lines, line = [], ''
        for word in text.split():
            t = (line + ' ' + word).strip()
            if d.textlength(t, font=fnt) <= width:
                line = t
            else:
                if line: lines.append(line)
                line = word
        if line: lines.append(line)
        return lines

    for hi, h in enumerate(['ryo','aoi']):
        out = Image.new('RGBA', (832,1360))
        for row, p in enumerate(spec(h)):
            x0, y0 = hi*panel, top + row*rh
            d.rectangle((x0+10,y0+4,x0+panel-10,y0+rh-5), fill=(250,249,245), outline=(211,208,200))
            y = y0 + 16
            d.text((x0+24,y), f'{h.capitalize()} - {POSES[row]}', font=font(27,True), fill=(25,28,34))
            y += 38
            color = {'fallback':(155,76,25),'adapted':(35,80,135),'existing':(35,105,65)}[p['status']]
            d.text((x0+24,y), p['facing'], font=font(19,True), fill=color)
            y += 30
            frames = []
            for f in p['frames']:
                label=f'{h}_{f[0]}.webp row {f[1]}, col {f[2]}'
                if label not in frames: frames.append(label)
            for label in frames:
                d.text((x0+24,y),label,font=font(17),fill=(35,38,45)); y += 23
            y += 5
            for line in wrap(p['note'],font(16),left-45):
                d.text((x0+24,y),line,font=font(16),fill=(75,75,80)); y += 21
            if y > y0+rh-4:
                raise RuntimeError('Label overflow')
            for col,f in enumerate(p['frames']):
                im=extract(h,f)
                out.paste(im,(col*208,row*272))
                x=x0+left+col*165
                d.rectangle((x,y0+10,x+160,y0+rh-11),fill=(190,192,196))
                # Show the same proportions as the game's 3:4 sprite element.
                small=im.resize((156,208),Image.Resampling.LANCZOS)
                sheet.paste(small,(x+2,y0+10),small)
                d.text((x+5,y0+12),str(col+1),font=font(14,True),fill=(30,30,30))
        out.save(ROOT/'world'/f'{h}_u1win.webp',lossless=True,method=6)
    d.text((24,sheet.height-34),'Orange = temporary fallback. Blue = adapted from existing art; specific gesture still missing.',
           font=font(18),fill=(55,60,70))
    sheet.save(ROOT/'proof'/'win'/'early'/'pose_sheet.png')

if __name__ == '__main__':
    main()
