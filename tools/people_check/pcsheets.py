"""Review sheets for people_check: portrait | possessed | live sprite | battle close-up rows, and boss eyes + hi portrait at phone size."""
import os, re
from PIL import Image, ImageDraw, ImageFont
def _font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.isfile(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F14, F12 = _font(15), _font(12)
def _load(site, rel):
    if not rel or rel.startswith('data:'): return None
    p = rel if os.path.isabs(rel) else os.path.join(site, rel.split('?')[0])
    if not os.path.isfile(p): return None
    try: return Image.open(p).convert('RGBA')
    except Exception: return None
def _fit(im, w, h):
    k = min(float(w) / im.width, float(h) / im.height)
    if k > 1: k = min(k, 4.0)  # small live sprite crops are enlarged (nearest) so the match can be judged
    return im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.NEAREST if k > 1 else Image.LANCZOS)
def _cell(canvas, im, x, y, w, h, note):
    d = ImageDraw.Draw(canvas)
    d.rectangle([x, y, x + w - 1, y + h - 1], outline=(70, 70, 80), fill=(34, 34, 40))
    if im is None:
        d.text((x + 8, y + h // 2 - 8), note, fill=(230, 90, 90) if note.startswith('MISSING') else (120, 120, 130), font=F12); return
    t = _fit(im, w - 6, h - 6); canvas.alpha_composite(t, (x + (w - t.width) // 2, y + h - 3 - t.height))
ORDER = ['boss', 'sub-boss/lieutenant', 'enemy', 'showdown player', 'citizen/staff', 'story/companion']
def build(out, site, roles, art, chars, bosses, bent, M, spr):
    sd = os.path.join(out, 'sheets'); os.makedirs(sd, exist_ok=True)
    for f in os.listdir(sd):
        if f.endswith('.png'): os.remove(os.path.join(sd, f))
    try:
        import json as _j; reg = set(_j.load(open(os.path.join(out, 'roles_art.json'))).get('registered', {}).keys())
    except Exception: reg = set()
    rows = sorted(roles, key=lambda w: (ORDER.index(roles[w]) if roles[w] in ORDER else 9, w))
    CW, CH_, LW, PER = 190, 250, 250, 7
    cols = ['neutral portrait', 'possessed portrait', 'live sprite (390x844)', 'battle close-up (ZHI/cel) / fig']
    paths = []
    for pi in range(0, len(rows), PER):
        chunk = rows[pi:pi + PER]
        W_ = LW + CW * 4; H_ = 34 + CH_ * len(chunk)
        cv = Image.new('RGBA', (W_, H_), (20, 20, 24, 255)); d = ImageDraw.Draw(cv)
        for i, c in enumerate(cols): d.text((LW + i * CW + 6, 8), c, fill=(220, 220, 230), font=F14)
        for ri, w in enumerate(chunk):
            y = 34 + ri * CH_; a = art.get(w) or {}; role = roles[w]
            nm = a.get('nm') or (chars.get(w) or {}).get('name') or ''
            d.text((8, y + 10), w, fill=(255, 255, 255), font=F14); d.text((8, y + 32), nm[:30], fill=(200, 200, 210), font=F12); d.text((8, y + 50), role, fill=(150, 190, 255), font=F12)
            if a.get('exempt'): d.text((8, y + 68), 'exempt', fill=(255, 210, 120), font=F12)
            people = role in ('citizen/staff', 'showdown player', 'boss', 'sub-boss/lieutenant', 'story/companion')
            _cell(cv, _load(site, a.get('neutral')), LW, y, CW, CH_, ('MISSING' if people else 'n/a'))
            _cell(cv, _load(site, a.get('poss')), LW + CW, y, CW, CH_, ('MISSING' if w in reg else 'none (not in a roster)') if (role == 'citizen/staff' and not a.get('exempt')) else 'n/a')
            sp = os.path.join(spr, re.sub(r'[^A-Za-z0-9_]', '_', w) + '.png')
            _cell(cv, Image.open(sp).convert('RGBA') if os.path.isfile(sp) else None, LW + 2 * CW, y, CW, CH_, 'not seen on screen')
            bc = None
            if a.get('zhi'): bc = _load(site, a['zhi']['hi'])
            if bc is None and a.get('cel'): bc = _load(site, a['cel']['src'])
            if bc is None and a.get('vsfig'): bc = _load(site, a['vsfig'])
            _cell(cv, bc, LW + 3 * CW, y, CW, CH_, 'MISSING' if role == 'enemy' else 'n/a')
        p = os.path.join(sd, 'people_%02d.png' % (pi // PER + 1)); cv.convert('RGB').save(p); paths.append(p)
    # bosses: eyes strip at phone width + hi portrait at phone size
    hi = M.get('ptHi') or {}
    for bi in range(0, len(bosses), 2):
        chunk = bosses[bi:bi + 2]; W_ = 2 * (390 + 20) + 20; H_ = 40 + 170 + 540
        cv = Image.new('RGBA', (W_, H_), (20, 20, 24, 255)); d = ImageDraw.Draw(cv)
        for i, k in enumerate(chunk):
            x = 20 + i * 410; eye = bent.get(k); nm = (chars.get(k) or {}).get('name', k)
            d.text((x, 10), '%s  (%s)  %s' % (k, nm, roles.get(k, '')), fill=(255, 255, 255), font=F14)
            e = _load(site, (art.get(k) or {}).get('eye') or '')
            if e is not None:
                t = e.copy(); t = t.resize((390, max(1, int(t.height * 390 / t.width))), Image.LANCZOS)
                if t.height > 160: t = t.crop((0, (t.height - 160) // 2, 390, (t.height - 160) // 2 + 160))
                cv.alpha_composite(t, (x, 40))
            else: d.text((x + 8, 100), 'MISSING eyes close-up', fill=(230, 90, 90), font=F14)
            pid = (eye or '').replace('_eyes', '') or k
            hk = [h for h in hi if h.split('_')[0] in (pid, 'jr' + pid)]
            pim = _load(site, 'portraits/%s_hi.webp' % hk[0]) if hk else None
            if pim is not None:
                t = _fit(pim, 390, 520); cv.alpha_composite(t, (x + (390 - t.width) // 2, 220))
            else: d.text((x + 8, 300), 'MISSING hi portrait', fill=(230, 90, 90), font=F14)
        p = os.path.join(sd, 'bosses_%02d.png' % (bi // 2 + 1)); cv.convert('RGB').save(p); paths.append(p)
    return paths
