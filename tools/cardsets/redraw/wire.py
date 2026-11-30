#!/usr/bin/env python3
"""Wire the full current-clothes redraw into v6568-cardsets as the DEFAULT card-battle art.
Route: base keys (not the cbsets hook). Inline IMG data URLs and CLIPS DATA sheets are replaced in
place at identical pixel sizes; board/ roster/ pcfig/ webp files are overwritten at identical sizes
and their ?v= cache token is changed (rd6568) so browsers refetch. FFF_BUILD untouched."""
import re, io, base64, os, sys
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
from PIL import Image
R = Path('/workspace/fff-testenv/work/redraw'); O = R/'out'; CS = Path(sys.argv[1] if len(sys.argv) > 1 else _FFD)
FO = Path('/workspace/fff-testenv/work/fffvid/off')
TOK_OLD, TOK_NEW = 'mwhbhzu0', 'rd6568'

def enc_like(im, ref_len_b64, lossless_ok=False):
    """webp at the highest quality that stays within +10% of the original's bytes (q floor 70)."""
    best = None
    for q in (95, 92, 90, 88, 85, 82, 80, 76, 72, 70):
        b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=4); d = b.getvalue()
        best = d
        if len(base64.b64encode(d)) <= ref_len_b64 * 1.10: break
    return base64.b64encode(best).decode()

s = open(CS/'index.html').read(); n0 = len(s); log = []
IMGK = ['ryo_plain_fig', 'ryo_concept_fig', 'ryo_concept', 'fff_charge', 'fff_wind', 'fff_swing1', 'fff_hay',
        'aoi_blade_fig', 'aoi_blade', 'ryo_stand', 'ryo_plain', 'ryo_ds', 'ryo_act', 'aoi_wind']
for k in IMGK:
    pat = re.compile(r'("%s":"data:image/)(\w+)(;base64,)([A-Za-z0-9+/=]+)(")' % k)
    ms = list(pat.finditer(s)); assert len(ms) == 1, (k, len(ms))
    m = ms[0]; im = Image.open(O/f'{k}.png').convert('RGBA')
    old = Image.open(io.BytesIO(base64.b64decode(m.group(4)))); assert old.size == im.size, (k, old.size, im.size)
    new = enc_like(im, len(m.group(4)))
    s = s[:m.start()] + m.group(1) + 'webp' + m.group(3) + new + m.group(5) + s[m.end():]
    log.append((k, len(m.group(4)), len(new)))
# CLIPS DATA sheets (first "<clip>":{ ... "sheet":"data:...")
CL = ['ryo_jab', 'ryo_haymaker', 'ryo_flamekick', 'ryo_headbutt', 'ryo_heal', 'ryo_barrage', 'ryo_summon', 'ryo_taunt', 'ryo_back', 'aoi_aura', 'aoi_read']
for c in CL:
    i = s.find('"%s":{' % c); assert i >= 0, c
    j = s.find('"sheet":"data:image/', i); assert 0 < j - i < 1500, (c, j - i)
    m = re.compile(r'"sheet":"data:image/(\w+);base64,([A-Za-z0-9+/=]+)"').match(s, j)
    src = O/'clips'/f'{c}.png' if c != 'ryo_back' else None
    if c == 'ryo_back':  # clip frames from fitsheets (frame 4 = approved preview finish)
        src = O/'clips'/'ryo_back.png'
    im = Image.open(src).convert('RGBA'); old = Image.open(io.BytesIO(base64.b64decode(m.group(2)))); assert old.size == im.size, (c, old.size, im.size)
    new = enc_like(im, len(m.group(2)))
    s = s[:m.start()] + '"sheet":"data:image/webp;base64,' + new + '"' + s[m.end():]
    log.append((c, len(m.group(2)), len(new)))
# files on disk
FILES = {'board/aoi_slash.webp': O/'aoi_slash.png', 'board/aoi_lightblade.webp': O/'aoi_lightblade.png',
         'board/aoi_wind.webp': O/'aoi_wind_combat.png',
         **{f'board/{c}.webp': O/'clips'/f'{c}.png' for c in ['aoi_rising', 'aoi_kata', 'aoi_counter', 'aoi_flurry', 'aoi_heal', 'aoi_back']},
         **{f'roster/{k}.webp': O/f'{k}.png' for k in ['aoi_blade_fig_hurt', 'aoi_blade_fig_down', 'aoi_blade_fig_kneel', 'ryo_concept_fig_hurt', 'ryo_concept_fig_down', 'ryo_concept_fig_kneel']},
         'pcfig/aoi_aura.webp': O/'clips_hi'/'aoi_aura.png', 'pcfig/aoi_read.webp': O/'clips_hi'/'aoi_read.png'}
for rel, src in FILES.items():
    p = CS/rel; old = Image.open(p); im = Image.open(src).convert('RGBA'); assert old.size == im.size, (rel, old.size, im.size)
    ob = p.stat().st_size; d = None
    for q in (92, 90, 88, 85, 82, 80, 76, 72):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); d = b.getvalue()
        if len(d) <= ob * 1.10: break
    p.write_bytes(d); log.append((rel, ob, len(d)))
    cnt = s.count(f'{rel}?v={TOK_OLD}'); s = s.replace(f'{rel}?v={TOK_OLD}', f'{rel}?v={TOK_NEW}'); log.append((rel + ' ?v refs', cnt, cnt))
    # pcfig/ files are referenced with their token too (CLIP_HI src)
open(CS/'index.html', 'w').write(s)
tot_o = tot_n = 0
for k, a, b in log:
    print(f'{k:40s} {a:>10} -> {b:>10}')
    if '?v' not in k: tot_o += a; tot_n += b
print('index.html bytes', n0, '->', len(s), 'delta', len(s) - n0)
print('payload total (b64 for inline, bytes for files)', tot_o, '->', tot_n, 'delta', tot_n - tot_o)
