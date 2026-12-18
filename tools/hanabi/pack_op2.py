#!/usr/bin/env python3
"""pack_op2.py OUT : clips (real speed 30 fps, half speed 15 fps), frame sheets and stills of the opener v2 review captures (rec_op2.py runs)."""
import sys, os, json, subprocess, shutil
from PIL import Image, ImageDraw
OUT = sys.argv[1]; os.makedirs(OUT + '/stills', exist_ok=True)
RUNS = [('ryo_4men', '/tmp/op2r4'), ('ryo_7men', '/tmp/op2r7'), ('aoi_4men', '/tmp/op2a4')]
def evf(d):
    L = json.load(open(d + '/log.json')); ev = L['events']; t0 = ev[0][0]; f0 = L['fired_frame']; E = {}
    for e in ev:
        k = e[1].replace('world:', ''); E.setdefault(k, f0 + round((e[0] - t0) / 1000 * 30))
    return L, E
def clip(d, name, fps, last):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', d + '/f%04d.png', '-frames:v', str(last + 1), '-vf', 'scale=390:844:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', OUT + '/' + name], check=True)
def sheet(d, name, a, b, step, title):
    fs = list(range(a, b + 1, step)); w, h, cols = 130, 281, 10; rows = (len(fs) + cols - 1) // cols
    sh = Image.new('RGB', (cols * w, rows * h + 24), (12, 12, 16)); dr = ImageDraw.Draw(sh); dr.text((6, 6), title, fill=(255, 210, 90))
    for i, n in enumerate(fs):
        im = Image.open('%s/f%04d.png' % (d, n)).convert('RGB').resize((w, h), Image.LANCZOS); x, y = (i % cols) * w, 24 + (i // cols) * h; sh.paste(im, (x, y)); dr.text((x + 3, y + 3), 'f%d  %.2fs' % (n, (n - a) / 30), fill=(255, 255, 0))
    sh.save(OUT + '/' + name)
info = {}
for name, d in RUNS:
    L, E = evf(d); end = (L['battle_frame'] or len(L['frames']) - 1) + 12; f0 = L['fired_frame']
    clip(d, name + '_realspeed.mp4', 30, end)
    if name != 'ryo_7men': clip(d, name + '_halfspeed.mp4', 15, end)
    mv_end = E.get('op2:end'); sheet(d, name + '_framesheet.png', f0, mv_end, 2, '%s: every 2nd frame from the tap (f%d) to the end of the move (f%d), %.2f s at 30 fps' % (name, f0, mv_end, (mv_end - f0) / 30))
    info[name] = dict(fired=f0, move_end=mv_end, move_s=round((mv_end - f0) / 30, 2), battle_on=L['battle_frame'], errors=L['errors'], events=E)
def still(d, n, nm): shutil.copy('%s/f%04d.png' % (d, n), OUT + '/stills/' + nm)
shutil.copy('/tmp/op2r4/still_button_dark.png', OUT + '/stills/01_button_dark_special_not_full.png'); shutil.copy('/tmp/op2r4/still_button_lit.png', OUT + '/stills/02_button_lit_both_specials_full_rings.png')
_, E = evf('/tmp/op2r4')
for nm, k, o in [('03_ryo_charge_pushin', 'op2:shout', 2), ('04_ryo_rushin_rings', 'op2:rushin', 18), ('05_ryo_void_cut', 'op2:void', 2), ('06_ryo_gut_punch_backblast', 'op2:hit:0:buckle', 3), ('07_ryo_third_hit', 'op2:hit:2:spin', 3), ('08_ryo_ember_swarm', 'op2:cocky', 10), ('09_ryo_calm_walk', 'op2:calm', 6), ('10_ryo_palm_heat', 'op2:palm', 7), ('11_ryo_detonation_shockwave', 'op2:boom', 4), ('12_ryo_back_on_street', 'op2:back', 8)]: still('/tmp/op2r4', E[k] + o, nm + '.png')
_, E = evf('/tmp/op2r7'); still('/tmp/op2r7', E['op2:boom'] + 5, '13_ryo7_detonation_catches_all.png'); still('/tmp/op2r7', E['op2:back'] + 10, '14_ryo7_all_flat.png')
_, E = evf('/tmp/op2a4')
for nm, k, o in [('15_aoi_charge_pushin', 'op2:aoi:4', 22), ('16_aoi_rushin', 'op2:rushin', 20), ('17_aoi_ink_world', 'sk2:cut:2', 1), ('18_aoi_sheathe', 'sk2:click', 1), ('19_aoi_colour_back_slash', 'sk2:hit', 3), ('20_aoi_all_flat', 'sk2:end', 2)]: still('/tmp/op2a4', E[k] + o, nm + '.png')
json.dump(info, open(OUT + '/capture_info.json', 'w'), indent=1); print(json.dumps({k: {x: v[x] for x in ('fired', 'move_end', 'move_s', 'battle_on', 'errors')} for k, v in info.items()}))
