#!/usr/bin/env python3
"""pack_op3.py OUT : opener v3 review pack (Ernest t4482u-t4486u): Ryo and Aoi, 4 men, real speed (30 fps) and half speed (15 fps) clips,
frame sheets and stills from the rec_op2.py captures in /tmp/op3r4 (Ryo) and /tmp/op3a4 (Aoi, TAIL=1.6 so the ink-smoke reveal is in)."""
import sys, os, json, subprocess, shutil
from PIL import Image, ImageDraw
OUT = sys.argv[1]; os.makedirs(OUT + '/stills', exist_ok=True)
RUNS = [('ryo_4men', '/tmp/op3r4', 'op2:end'), ('aoi_4men', '/tmp/op3a4', 'op2:end')]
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
for name, d, endk in RUNS:
    L, E = evf(d); nf = len(L['frames']); bf = L['battle_frame']; end = min(nf - 1, (bf or nf - 1) + 30); f0 = L['fired_frame']
    clip(d, name + '_realspeed.mp4', 30, end); clip(d, name + '_halfspeed.mp4', 15, end)
    mv_end = E.get(endk); sh_end = min(nf - 1, (bf or mv_end) + 20) if name.startswith('aoi') else mv_end
    sheet(d, name + '_framesheet.png', f0, sh_end, 2, '%s: every 2nd frame from the tap (f%d) to f%d; the move ends at f%d (%.2f s at 30 fps)%s' % (name, f0, sh_end, mv_end, (mv_end - f0) / 30, '; then the ink-smoke battle start' if name.startswith('aoi') else ''))
    info[name] = dict(fired=f0, move_end=mv_end, move_s=round((mv_end - f0) / 30, 2), battle_on=bf, clip_frames=end + 1, errors=L['errors'], events=E)
def still(d, n, nm): shutil.copy('%s/f%04d.png' % (d, n), OUT + '/stills/' + nm)
_, E = evf('/tmp/op3r4')
for nm, k, o in [('01_ryo_callout_shout', 'op2:shout', 4), ('02_ryo_charge_fist_head_to_fist', 'op2:shout', 20), ('03_ryo_charge_head_turned_to_men', 'op2:look', 8), ('04_ryo_fist_full_rushin', 'op2:rushin', 26),
                 ('05_ryo_void_cut', 'op2:void', 2), ('06_ryo_hit1_buckle_smear_licks', 'op2:hit:0:buckle', 9), ('07_ryo_hit2_stagger', 'op2:hit:1:stagger', 5), ('08_ryo_hit3_spin', 'op2:hit:2:spin', 5), ('09_ryo_hit4_stag2', 'op2:hit:3:stag2', 5),
                 ('10_ryo_casual_walk_to_centre_man', 'op2:calm', 12), ('11_ryo_palm_heat', 'op2:palm', 7), ('12_ryo_radial_blast', 'op2:boom', 6), ('13_ryo_blast_men_falling', 'op2:boom', 14), ('14_ryo_back_on_street_all_flat', 'op2:back', 8)]: still('/tmp/op3r4', E[k] + o, nm + '.png')
_, E = evf('/tmp/op3a4')
for nm, k, o in [('15_aoi_charge_pushin', 'op2:aoi:4', 22), ('16_aoi_beat1_push_on_man1_hitstop', 'sk2:cut:0', 2), ('17_aoi_beat2_man2', 'sk2:cut:1', 4), ('18_aoi_beat3_man3', 'sk2:cut:2', 4), ('19_aoi_beat4_man4', 'sk2:cut:3', 4),
                 ('20_aoi_sheathe_slide', 'sk2:sheathe', 3), ('21_aoi_click_colour_snaps_all_drop', 'sk2:click', 2), ('22_aoi_all_flat', 'sk2:smoke', 0), ('23_aoi_ink_smoke_covers', 'sk2:smoke', 12), ('24_aoi_smoke_drifts_off_battle', 'sk2:smoke:reveal', 8)]: still('/tmp/op3a4', min(E[k] + o, len(json.load(open('/tmp/op3a4/log.json'))['frames']) - 1), nm + '.png')
json.dump(info, open(OUT + '/capture_info.json', 'w'), indent=1); print(json.dumps({k: {x: v[x] for x in ('fired', 'move_end', 'move_s', 'battle_on', 'clip_frames', 'errors')} for k, v in info.items()}))
