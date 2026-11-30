"""sun1-faculty: before/after map of the Staff Room annex from the real room art (old 6 rooms from git 0ef6c10, new 4 rooms in world/)."""
import io, subprocess, json
from PIL import Image, ImageDraw, ImageFont
R = '/workspace/fff-testenv/live'; OUT = '/workspace/sun1/shots/faculty/build/map_before_after.png'
S = 0.2; G = 14
def old(k):
    b = subprocess.run(['git', '-C', R, 'show', '0ef6c10:world/sr_%s.webp' % k], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGB')
def new(k): return Image.open('%s/world/sr_%s.webp' % (R, k)).convert('RGB')
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def sc(im): return im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
cw, ch = round(1152 * S), round(864 * S)
OLD = {'vp': (0, 0, "VP's Office"), 'office': (1, 0, 'Faculty Office'), 'meet': (2, 0, 'Meeting Room'), 'hall': (1, 1, 'Entry Hall'), 'copy': (2, 1, 'Copy Room'), 'lock': (1, 2, 'Locker Room')}
sx = round(864 * S) + G
NEW = {'prin': (0, round((864 - 640) / 2 * S), 'Principal'), 'staff': (sx, 0, 'Staff Room'), 'ent': (sx, round(864 * S) + G, 'Entrance'), 'print': (sx + round(1152 * S) + G, round(864 * S) + G, 'Print Room')}
W1 = 3 * cw + 2 * G; H1 = 3 * ch + 2 * G
W2 = sx + round(1152 * S) + G + round(768 * S); H2 = round(864 * S) + G + round(576 * S)
pad = 40; top = 70
img = Image.new('RGB', (pad * 3 + W1 + W2, top + max(H1, H2) + 150), (250, 248, 242)); d = ImageDraw.Draw(img)
d.text((pad, 18), 'BEFORE: 6 rooms, all 1152x864, 8 roamers', font=F(22), fill=(40, 30, 30))
d.text((pad * 2 + W1, 18), 'AFTER (built): 4 rooms, own sizes, 5 enemies', font=F(22), fill=(40, 30, 30))
for k, (cx, cy, n) in OLD.items():
    x, y = pad + cx * (cw + G), top + cy * (ch + G); img.paste(sc(old(k)), (x, y)); d.rectangle([x, y, x + cw, y + ch], outline=(30, 30, 30), width=2)
    d.rectangle([x + 4, y + 4, x + 12 + len(n) * 9, y + 24], fill=(255, 255, 255)); d.text((x + 8, y + 6), n, font=F(14), fill=(20, 20, 20))
ox = pad * 2 + W1
G4 = json.load(open(R + '/tools/staffroom/rooms.json'))['rooms']
for k, (x0, y0, n) in NEW.items():
    im = sc(new(k)); x, y = ox + x0, top + y0; img.paste(im, (x, y)); d.rectangle([x, y, x + im.width, y + im.height], outline=(30, 30, 30), width=2)
    d.rectangle([x + 4, y + 4, x + 12 + len(n) * 9, y + 24], fill=(255, 236, 160)); d.text((x + 8, y + 6), n, font=F(14), fill=(20, 20, 20))
    for f in G4[k]['foes']:
        px, py = x + f['p'][0] * S, y + f['p'][1] * S; d.ellipse([px - 6, py - 6, px + 6, py + 6], fill=(150, 70, 200), outline=(30, 0, 50))
        if 'pts' in f: d.line([(x + f['pts'][0][0] * S, y + f['pts'][0][1] * S), (x + f['pts'][1][0] * S, y + f['pts'][1][1] * S)], fill=(150, 70, 200), width=2)
notes = ['Staff Room: the confiscation box holds the note -> Print Room.  Principal: the story crumb + the chair kid ("Detention. For you.").',
         'Entrance: the first-aid kit, the locker rummager, one phone ring.  Print Room: the Kitsune BOY in the paper cabinet, the copier guy.',
         'Purple dots = enemies (lines = patrol routes). Outside doors: Entrance W door (Staff Walk W), Staff Room back door N (Staff Walk N).']
for i, t in enumerate(notes): d.text((pad, top + max(H1, H2) + 30 + i * 26), t, font=F(15), fill=(50, 40, 40))
img.save(OUT); print(OUT, img.size)
