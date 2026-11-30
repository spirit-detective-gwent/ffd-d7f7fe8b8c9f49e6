#!/usr/bin/env python3
"""Bake first-set yankii card-battle previews and compose first_set_preview.png."""
import base64, sys
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
TOOLS = Path(__file__).resolve().parent
REF = Path('/workspace/fff-testenv/out/v6568/review_cardsets/ref')
OUT = Path('/workspace/fff-testenv/out/v6568/review_cardsets')
HTML = TOOLS / 'bake_first.html'

def font(sz, bold=False):
    cands = []
    if bold:
        cands += ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
    cands += ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
              '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf']
    for p in cands:
        if Path(p).exists():
            try: return ImageFont.truetype(p, sz)
            except Exception: pass
    return ImageFont.load_default()

def load_default(name):
    p = REF / name
    im = Image.open(p).convert('RGBA')
    return im

def fit_fig(im, h, pad=8):
    """Scale figure to height h, keep aspect, trimmed to opaque bbox, on transparent."""
    a = im.split()[-1]
    bb = a.getbbox()
    if not bb:
        return Image.new('RGBA', (int(h*0.7), h), (0,0,0,0))
    # a little padding around bbox
    x0,y0,x1,y1 = bb
    x0=max(0,x0-2); y0=max(0,y0-2); x1=min(im.width,x1+2); y1=min(im.height,y1+2)
    crop = im.crop((x0,y0,x1,y1))
    sc = (h - pad*2) / crop.height
    nw, nh = max(1, int(crop.width*sc)), max(1, int(crop.height*sc))
    return crop.resize((nw, nh), Image.LANCZOS)

def bake_canvases():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 400, 'height': 400})
        page.goto(HTML.as_uri())
        page.wait_for_function('typeof FFF_PAINT_FIRST !== "undefined"')
        data = page.evaluate('bake()')
        browser.close()
    out = {}
    dest = OUT / 'first_frames'
    dest.mkdir(parents=True, exist_ok=True)
    for k, uri in data.items():
        raw = base64.b64decode(uri.split(',', 1)[1])
        im = Image.open(BytesIO(raw)).convert('RGBA')
        im.save(dest / f'{k}.png')
        out[k] = im
        print('baked', k, im.size)
    return out

# default frames
DEFAULTS = {
    'ryo_idle': 'ryo_plain_fig.webp',
    'ryo_jab': 'ryo_jab_f4.png',
    'ryo_haymaker': 'ryo_haymaker_f4.png',
    'ryo_fff': 'fff_charge.webp',
    'aoi_idle': 'aoi_blade_fig.webp',
    'aoi_slash': 'aoi_slash_f4.png',
    'aoi_rising': 'aoi_rising_f5.png',
    'aoi_hpc': 'aoi_flurry_f5_sm.png',  # fallback if no official HPC still; we'll try flurry mid
}

def compose(baked):
    # layout
    bg = (22, 20, 30)
    panel = (32, 30, 44)
    gold = (255, 216, 96)
    dim = (160, 154, 170)
    white = (240, 236, 230)
    FH = 300  # figure height
    COLW = 360
    ROWH = 340
    header = 96
    label_h = 36
    cols = [('Idle', 'idle'), ('Street Jab / Slash', 'atk1'), ('Haymaker / Rising', 'atk2'), ('Fox Fire Fist / Hundred Petal Cut', 'sp')]
    # map
    ryo_map = {'idle':'idle','atk1':'jab','atk2':'haymaker','sp':'fff'}
    aoi_map = {'idle':'idle','atk1':'slash','atk2':'rising','sp':'hpc'}
    # try better aoi default special
    aoi_hpc_def = REF / 'aoi_flurry_f5_sm.png'
    if (REF / 'aoi_flurry_f5_sm.png').exists():
        DEFAULTS['aoi_hpc'] = 'aoi_flurry_f5_sm.png'

    W = 48 + COLW * 4
    H = header + 28 + (label_h + ROWH * 2) * 2 + 40
    im = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(im)
    F1, F2, F3 = font(26, True), font(16, True), font(14)

    d.text((24, 18), 'Card-battle yankii set  ·  first preview', font=F1, fill=gold)
    d.text((24, 54), 'Fresh bodies — the uniform is the clothing (long tokkōfuku / sukeban). Not an overlay on the school uniform. Same poses as the default card art.', font=F3, fill=dim)

    def cell_bg(x, y, w, h):
        d.rounded_rectangle([x, y, x+w, y+h], 12, fill=panel)

    def paste_center(dst, fig, box):
        x,y,w,h = box
        fx = x + (w - fig.width)//2
        fy = y + h - fig.height - 12
        dst.paste(fig, (fx, fy), fig)

    y0 = header
    bands = [
        ('Ryo Kazan', 'Default school gakuran', 'Yankii tokkōfuku  ·  black coat, sarashi, white hachimaki, fire-orange 天上天下', 'ryo', ryo_map),
        ('Aoi Hayase', 'Default Seiran sailor', 'Yankii sukeban  ·  white long coat, cyan 天上天下, ankle-length navy skirt', 'aoi', aoi_map),
    ]
    for bi, (who, deflab, yanlab, key, mp) in enumerate(bands):
        yb = y0 + bi * (label_h + ROWH * 2 + 28)
        d.text((24, yb), who, font=F2, fill=white)
        for ci, (title, mk) in enumerate(cols):
            x = 24 + ci * COLW
            # column title once per band top
            d.text((x + 8, yb), title.split(' / ')[0] if key=='ryo' else title.split(' / ')[-1] if ' / ' in title else title, font=F3, fill=gold if ci==0 else dim)
            # default row
            ydef = yb + 22
            cell_bg(x, ydef, COLW-12, ROWH-8)
            d.text((x+12, ydef+8), 'Default', font=F3, fill=dim)
            defn = DEFAULTS[f'{key}_{mp[mk]}'] if f'{key}_{mp[mk]}' in DEFAULTS else None
            # defaults keys: ryo_idle etc
            def_file = {
                ('ryo','idle'): 'ryo_plain_fig.webp',
                ('ryo','jab'): 'ryo_jab_f4.png',
                ('ryo','haymaker'): 'ryo_haymaker_f4.png',
                ('ryo','fff'): 'fff_charge.webp',
                ('aoi','idle'): 'aoi_blade_fig.webp',
                ('aoi','slash'): 'aoi_slash_f4.png',
                ('aoi','rising'): 'aoi_rising_f5.png',
                ('aoi','hpc'): 'aoi_flurry_f5_sm.png',
            }[(key, mp[mk])]
            dimg = fit_fig(load_default(def_file), FH)
            paste_center(im, dimg, (x, ydef+24, COLW-12, ROWH-32))
            # yankii row
            yyan = ydef + ROWH
            cell_bg(x, yyan, COLW-12, ROWH-8)
            d.text((x+12, yyan+8), 'Yankii (new body)', font=F3, fill=gold)
            yimg = fit_fig(baked[f'{key}_{mp[mk]}'], FH)
            paste_center(im, yimg, (x, yyan+24, COLW-12, ROWH-32))
        # caption
        d.text((24, yb + 22 + ROWH*2 - 2), yanlab if False else '', font=F3, fill=dim)

    # footer captions
    d.text((24, H-32), 'tools/cardsets  ·  v6568-cardsets  ·  first set only, waiting on Erik before the rest', font=F3, fill=dim)
    dest = OUT / 'first_set_preview.png'
    im.save(dest, 'PNG')
    print('wrote', dest, im.size)
    return dest

def load_baked():
    dest = OUT / 'first_frames'
    keys = ['ryo_idle','ryo_jab','ryo_haymaker','ryo_fff','aoi_idle','aoi_slash','aoi_rising','aoi_hpc']
    return {k: Image.open(dest / f'{k}.png').convert('RGBA') for k in keys}

def main():
    import sys
    if '--compose-only' in sys.argv:
        compose(load_baked())
        return
    baked = bake_canvases()
    compose(baked)

if __name__ == '__main__':
    main()
