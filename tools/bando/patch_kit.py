#!/workspace/pwenv/bin/python3
"""bando-run (Erik t1248u): the Locker Corridor first-aid kit sat on the east wall, on top of the brown door to the Trainer's Room (gE).
Move it to the top wall as a big, readable back-wall cabinet (white, bold red cross, ~2.2x the old 28x38 kit, about locker-door scale):
 - closed cabinet code-painted (PIL, 4x supersampled) and baked into IMG['wkitbg_sf_lockers'] (built from the cabinet-free world/sf_lockers.webp)
 - door-swing sprites = the standard wkitcab_back_* frames scaled by F into new IMG['wkitcab_sflk_*'] keys (pixelated render, same beats)
 - WKIT_TABLE sf_lockers entry switched to the back-wall template (dir 3) at KX; the standard kit glint keys off states.open_items.world.
No generated art. usage: patch_kit.py <worktree> [kit_x]   (idempotent)"""
import sys, re, json, base64, io
from pathlib import Path
from PIL import Image, ImageDraw
WT = Path(sys.argv[1]); KX = float(sys.argv[2]) if len(sys.argv) > 2 else 780.0
F = 2.2; BOT = 140.0                                   # scale vs the 50x46 back sprites; cabinet bottom (just above the baseboard)
SX, SY = round(KX - 30 * F), round(BOT - 44 * F)       # sprite top-left in picture px (body sits at sprite x13..47, y0..44)
SW, SH = round(50 * F), round(46 * F)
src = (WT / 'index.html').read_text(encoding='utf-8')

def b64img(key):
    m = re.search(r"IMG\['%s'\] = 'data:image/(\w+);base64,([^']+)'" % key, src); assert m, key
    return Image.open(io.BytesIO(base64.b64decode(m.group(2))))

# ---- closed cabinet, code-painted ----
bx0, by0, bx1, by1 = SX + 13 * F, SY, SX + 47 * F, SY + 44 * F
out = Image.open(WT / 'world' / 'sf_lockers.webp').convert('RGBA')
K = 4; pad = 14; w, h = int((bx1 - bx0) + 2 * pad), int((by1 - by0) + 2 * pad)
L = Image.new('RGBA', (w * K, h * K), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
def R(x0, y0, x1, y1): return [(pad + x0) * K, (pad + y0) * K, (pad + x1) * K, (pad + y1) * K]
cw, ch = bx1 - bx0, by1 - by0
INK = (36, 30, 36, 255)
d.rounded_rectangle(R(4, 5, cw + 5, ch + 6), radius=4 * K, fill=(40, 44, 56, 70))            # soft wall shadow
d.rounded_rectangle(R(0, 0, cw, ch), radius=4 * K, fill=(250, 249, 244, 255), outline=INK, width=int(3.2 * K))
d.rounded_rectangle(R(6, 6, cw - 6, ch - 9), radius=2 * K, fill=(244, 242, 234, 255), outline=(196, 192, 182, 255), width=int(1.6 * K))
d.rectangle(R(3, ch - 6, cw - 3, ch - 3), fill=(214, 210, 200, 255))                         # bottom lip
cx, cy, arm, th = cw / 2, (ch - 8) / 2 + 2, 19, 6.5                                          # bold red cross
RED, RED_D = (214, 44, 52, 255), (150, 24, 32, 255)
d.rectangle(R(cx - th, cy - arm, cx + th, cy + arm), fill=RED, outline=RED_D, width=int(1.4 * K))
d.rectangle(R(cx - arm, cy - th, cx + arm, cy + th), fill=RED, outline=RED_D, width=int(1.4 * K))
d.rectangle(R(cx - th + 1.4, cy - th + 1.4, cx + th - 1.4, cy + th - 1.4), fill=RED)
d.rounded_rectangle(R(cw - 8, cy - 5, cw - 4, cy + 5), radius=1 * K, fill=(120, 116, 110, 255), outline=INK, width=int(1 * K))  # latch
L = L.resize((w, h), Image.LANCZOS)
out.alpha_composite(L, (int(round(bx0)) - pad, int(round(by0)) - pad))
out = out.convert('RGB')
out.save(WT / 'tools' / 'bando' / 'wkitbg_sf_lockers_new.png')
buf = io.BytesIO(); out.save(buf, 'WEBP', quality=90, method=6)
a = "IMG['wkitbg_sf_lockers'] = 'data:image/webp;base64,"
i = src.index(a) + len(a); j = src.index("'", i)
src = src[:i] + base64.b64encode(buf.getvalue()).decode() + src[j:]

# ---- scaled door-swing frames ----
STATES = ['crack', 'swing1', 'swing2', 'swing3', 'open_items', 'open_empty', 'close1', 'close2']
for st in STATES:
    im = b64img('wkitcab_back_' + st).convert('RGBA').resize((SW, SH), Image.LANCZOS)
    bb = io.BytesIO(); im.save(bb, 'PNG', optimize=True); data = base64.b64encode(bb.getvalue()).decode()
    k = 'wkitcab_sflk_' + st; head = "IMG['%s'] = 'data:image/png;base64," % k
    if head in src:
        i = src.index(head) + len(head); j = src.index("'", i); src = src[:i] + data + src[j:]
    else:
        anchor = "if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_sf_lockers'] = IMG['wkitbg_sf_lockers'];"
        assert anchor in src, 'anchor'
        add = "\n" + head + data + "';\nif (root.IMG) root.IMG['%s'] = IMG['%s'];\nif (root.ASSETS && root.ASSETS.img) root.ASSETS.img['%s'] = IMG['%s'];" % (k, k, k, k)
        src = src.replace(anchor, anchor + add, 1)

# ---- WKIT_TABLE ----
i = src.index('var WKIT_TABLE = '); j = src.index('\n', i); line = src[i:j]
T = json.loads(line[len('var WKIT_TABLE = '):].rstrip(';'))
base = [x for x in T['wall'] if x['id'] == 'sf_bay'][0]; old = [x for x in T['wall'] if x['id'] == 'sf_lockers'][0]
w = json.loads(json.dumps(base)); w['id'], w['key'], w['go'], w['n'] = old['id'], old['key'], old['go'], old['n']
w['kit'] = [KX, BOT]; w['stand'] = [KX, 194.0]; w['attach_pic'] = [KX, BOT]
for stn, st in w['states'].items():
    st['img'] = 'wkitcab_sflk_' + stn; st['pic'] = [float(SX), float(SY)]; st['world'] = [float(SX), float(SY)]
    st['size'] = [SW, SH]; st['world_size'] = [SW, SH]; st['attach_pic'] = [KX, BOT]; st['attach_sprite'] = [30.0 * F, 43.0 * F]
T['wall'] = [w if x['id'] == 'sf_lockers' else x for x in T['wall']]
src = src[:i] + 'var WKIT_TABLE = ' + json.dumps(T, separators=(',', ':')) + (';' if line.endswith(';') else '') + src[j:]
(WT / 'index.html').write_text(src, encoding='utf-8')
print('patched: sf_lockers kit', w['kit'], 'stand', w['stand'], 'sprite', [SX, SY, SW, SH], 'body', [round(bx0), round(by0), round(bx1), round(by1)])
