"""Contact sheet for a building_check report: every room (screenshot + full-room schematic with doors, sparkles, spawns,
collision problems), the Map, and each battle stage next to the enemy's in-building sprite."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

def font(n):
    for p in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc', '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()

F12, F14, F18 = font(12), font(14), font(20)
TW, TH = 700, 470  # tile

def schematic(rec, w, h, doors):
    im = Image.new('RGB', (w, h), (24, 22, 28)); d = ImageDraw.Draw(im)
    RW, RH = rec.get('w') or 1600, rec.get('h') or 1125; k = min(w / RW, h / RH); ox, oy = (w - RW * k) / 2, (h - RH * k) / 2
    P = lambda x, y: (ox + x * k, oy + y * k)
    d.rectangle([P(0, 0), P(RW, RH)], outline=(90, 90, 100))
    c = rec.get('coll') or {}
    st = c.get('step', 30)
    for j, row in enumerate(c.get('grid', [])):
        for i, v in enumerate(row):
            if v == '1':
                x, y = i * st, j * st; d.rectangle([P(x, y), P(x + st, y + st)], fill=(52, 64, 56))
    for b in rec.get('block') or []: d.rectangle([P(b[0], b[1]), P(b[2], b[3])], outline=(150, 150, 160), fill=(70, 70, 78))
    for x, y in c.get('inv', []): d.ellipse([P(x - 6, y - 6), P(x + 6, y + 6)], fill=(230, 60, 220))
    for x, y in c.get('thru', []): d.ellipse([P(x - 6, y - 6), P(x + 6, y + 6)], fill=(255, 140, 0))
    for x, y in c.get('off', []): d.ellipse([P(x - 6, y - 6), P(x + 6, y + 6)], fill=(255, 200, 0))
    un = set(rec.get('unreach') or [])
    for s in rec.get('spots') or []:
        if not s.get('at'): continue
        x, y = s['at']; isd = s['id'] in doors
        col = (80, 160, 255) if isd else (200, 200, 200)
        if s.get('r'): d.rectangle([P(*s['r'][:2]), P(*s['r'][2:])], outline=col)
        d.rectangle([P(x - 14, y - 14), P(x + 14, y + 14)], outline=col, width=2)
        if isd: d.text(P(x + 16, y - 10), s['id'][-12:], fill=col, font=F12)
        if s['id'] in un: d.line([P(x - 20, y - 20), P(x + 20, y + 20)], fill=(255, 40, 40), width=3); d.line([P(x - 20, y + 20), P(x + 20, y - 20)], fill=(255, 40, 40), width=3)
    sp = rec.get('spark') or {}
    for g in sp.get('gl', []):
        x, y = g['x'], g['y']; cx, cy = P(x, y); r = 7
        d.polygon([(cx, cy - r * 1.6), (cx + r * .4, cy - r * .4), (cx + r * 1.6, cy), (cx + r * .4, cy + r * .4), (cx, cy + r * 1.6), (cx - r * .4, cy + r * .4), (cx - r * 1.6, cy), (cx - r * .4, cy - r * .4)], fill=(255, 230, 90))
    for it in sp.get('items', []):
        cx, cy = P(it['x'], it['y'])
        if not it['glint']: d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], outline=(255, 60, 60), width=3)
        else: d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], outline=(255, 230, 90), width=1)
    for f in rec.get('foes') or []:
        if f.get('x') is None: continue
        cx, cy = P(f['x'], f['y']); d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=(230, 50, 50))
    for n in rec.get('npcs') or []:
        if n.get('x') is None: continue
        cx, cy = P(n['x'], n['y']); d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(170, 90, 230) if n.get('turned') else (80, 210, 120))
    if rec.get('in'):
        cx, cy = P(rec['in'][0], rec['in'][1]); d.polygon([(cx, cy - 9), (cx + 8, cy + 6), (cx - 8, cy + 6)], fill=(255, 255, 255))
    return im

def build(rjson, outp):
    R = json.load(open(rjson)); rooms = R.get('room_data') or {}
    doors = set()
    for e in R.get('edges', []):
        if e.get('to'): doors.add(e['door'].split(':')[-1])
    tiles = []
    fails = {}
    for it in R['items']:
        if it['status'] == 'FAIL' and it['room']: fails.setdefault(it['room'], []).append(it['check'])
    for k in R['rooms']:
        rec = rooms.get(k) or {}
        t = Image.new('RGB', (TW, TH), (14, 13, 18)); d = ImageDraw.Draw(t)
        try:
            s = Image.open(rec['shot']).convert('RGB').resize((195, 422)); t.paste(s, (8, 40))
        except Exception: pass
        t.paste(schematic(rec, TW - 220, 330, doors), (212, 40))
        fps = (rec.get('fps') or {}).get('fps')
        sp = rec.get('spark') or {}
        d.text((8, 8), '%s  %s' % (k, rec.get('n', '')), fill=(255, 255, 255), font=F18)
        d.text((212, 378), 'interactables %d (sparkle %d) | foes %d | npcs %d | fps %s | track %s' % (len(sp.get('items', [])), sum(1 for i in sp.get('items', []) if i['glint']), len(rec.get('foes') or []), len(rec.get('npcs') or []), fps, rec.get('track')), fill=(200, 200, 210), font=F12)
        fl = sorted(set(fails.get(k, [])))
        y = 396
        for line in [', '.join(fl[i:i + 3]) for i in range(0, len(fl), 3)][:4]:
            d.text((212, y), 'FAIL: ' + line, fill=(255, 110, 110), font=F12); y += 16
        tiles.append(t)
    # map
    if R.get('map') and R['map'].get('shot') and os.path.exists(R['map']['shot']):
        t = Image.new('RGB', (TW, TH), (14, 13, 18)); d = ImageDraw.Draw(t)
        m = Image.open(R['map']['shot']).convert('RGB').resize((195, 422)); t.paste(m, (8, 40))
        d.text((8, 8), 'Map (opened in %s)' % R['map']['room'], fill=(255, 255, 255), font=F18)
        y = 50
        for kk, vv in (R['map'].get('data') or {}).items():
            d.text((215, y), '%s: %s' % (kk, str(vv)[:60]), fill=(210, 210, 220), font=F12); y += 18
        tiles.append(t)
    for stg in R.get('stages', []):
        t = Image.new('RGB', (TW, TH), (14, 13, 18)); d = ImageDraw.Draw(t)
        try:
            b = Image.open(stg['shot']).convert('RGB'); t.paste(b.resize((195, 422)), (8, 40))
            ft = stg.get('feet') or {}
            for key, col in (('enemy_rows', (255, 80, 80)), ('player_rows', (80, 200, 255))):
                if ft.get(key): yy = 40 + int(ft[key][1] * 422 / 844); d.line([(8, yy), (203, yy)], fill=col, width=2)
        except Exception: pass
        try:
            pre = Image.open(stg['pre']).convert('RGB'); bx = stg.get('sprite_box')
            if bx:
                pad = 20; c = pre.crop((max(0, bx[0] - pad), max(0, bx[1] - pad), min(390, bx[2] + pad), min(844, bx[3] + pad)))
                sc = 300 / max(1, c.height); c = c.resize((max(1, int(c.width * sc)), 300)); t.paste(c, (230, 60))
        except Exception: pass
        bt = stg.get('battle') or {}
        d.text((8, 8), 'Stage: %s in %s' % (stg['type'], stg['room']), fill=(255, 255, 255), font=F18)
        d.text((230, 380), 'battle foe %s "%s"' % (bt.get('foe'), bt.get('name')), fill=(210, 210, 220), font=F12)
        d.text((230, 398), 'feet rows (red enemy, blue player): %s' % json.dumps(stg.get('feet') or {})[:70], fill=(210, 210, 220), font=F12)
        d.text((230, 416), 'left: battle stage   right: in-building sprite', fill=(160, 160, 170), font=F12)
        tiles.append(t)
    cols = 2; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * TW + 30, rows * TH + 90), (8, 8, 10)); d = ImageDraw.Draw(sheet)
    cnt = {}
    for it in R['items']: cnt[it['status']] = cnt.get(it['status'], 0) + 1
    d.text((16, 14), 'building_check  %s (%s)  %s' % (R.get('name'), R['type'], ', '.join('%s %d' % kv for kv in sorted(cnt.items()))), fill=(255, 255, 255), font=F18)
    d.text((16, 46), 'schematic: green = walkable grid, grey = prop blocks, blue = doors, yellow star = sparkle, red ring = interactable WITHOUT sparkle, red dot = enemy, green/purple dot = NPC (purple = corrupted), magenta = invisible-wall candidate, orange = walk-through prop, white triangle = landing, red X = unreachable', fill=(170, 170, 180), font=F12)
    for i, t in enumerate(tiles): sheet.paste(t, (10 + (i % cols) * (TW + 10), 80 + (i // cols) * TH))
    sheet.save(outp); return outp

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(sys.argv[1]), 'contact_sheet.png'))
