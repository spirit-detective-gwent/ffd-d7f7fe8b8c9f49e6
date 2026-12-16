#!/usr/bin/env python3
"""enc_amb.py BEFORE_DIR AFTER_DIR OUTBASE [LABEL]: phone review clips for one redone takedown from two amrec.py captures.
  OUTBASE.mp4               the AFTER clip, real speed, 30 fps, sound mixed from the logged AU.play calls (trimmed env TAIL s, default 0.6, after the move canvas ends)
  OUTBASE_before_after.mp4  BEFORE | AFTER side by side, real speed (AFTER's sound)
  OUTBASE_slowmo.mp4        BEFORE | AFTER close-ups (crop.py boxes) from just before the strike until he has settled, at 0.4x speed, silent
  OUTBASE_sheet.png         keyframe contact sheet (strike to settle): BEFORE row over AFTER row, same frame numbers
H.264 yuv420p + AAC, CRF 20."""
import json, sys, os, base64, subprocess, shutil
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from crop import boxes, trim, static_box, follow_box
TREE = os.path.abspath(os.path.join(HERE, '../..'))
bd, ad, outb = sys.argv[1], sys.argv[2], sys.argv[3]; label = sys.argv[4] if len(sys.argv) > 4 else os.path.basename(outb)
V = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart']
def load(d): return json.load(open(os.path.join(d, 'log.json')))
LB, LA = load(bd), load(ad); fps = LA['fps']
TAIL = float(os.environ.get('TAIL', '0.6')); eB, eA = min(LB['frames'] - 1, trim(LB, TAIL)), min(LA['frames'] - 1, trim(LA, TAIL)); n = max(eB, eA) + 1
def mix(d, L, nfr, path):
    tmp = os.path.join(d, 'snd'); os.makedirs(tmp, exist_ok=True); src = {}
    for name, u in L.get('srcs', []):
        p = os.path.join(tmp, name.replace('/', '_'))
        if u and u.startswith('data:'): open(p, 'wb').write(base64.b64decode(u.split(',', 1)[1])); src[name] = p
        elif u:
            q = os.path.join(TREE, u.split('?')[0])
            if os.path.exists(q): src[name] = q
    t0 = L['t0']; dur = nfr / fps; ev = [(a[0] - t0, a[1], a[2], a[3]) for a in L.get('au', []) if a[0] >= t0 - 5 and a[1] in src and a[0] - t0 < dur * 1000]
    if not ev: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', str(dur), path], check=True); return
    ins, fl = [], []
    for i, (ms, nm, g, r) in enumerate(ev):
        ins += ['-i', src[nm]]; fl.append('[%d]aresample=44100,asetrate=%d,aresample=44100,volume=%.3f,adelay=%d|%d,apad[a%d]' % (i, int(44100 * (r or 1)), g if g is not None else 1, max(0, ms), max(0, ms), i))
    fl.append(''.join('[a%d]' % i for i in range(len(ev))) + 'amix=inputs=%d:normalize=0:duration=longest,atrim=0:%.3f,alimiter=limit=0.9[o]' % (len(ev), dur))
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[o]', '-ac', '2', path], check=True)
wav = os.path.join(ad, 'snd_mix.wav'); mix(ad, LA, n, wav)
fr = lambda d, i, e: os.path.join(d, 'f%04d.png' % min(i, e))
tmp = outb + '_tmp'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
# 1. AFTER, real speed
for i in range(eA + 1): os.symlink(os.path.abspath(fr(ad, i, eA)), os.path.join(tmp, 'a%04d.png' % i))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(tmp, 'a%04d.png'), '-i', wav, '-map', '0:v', '-map', '1:a', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2'] + V + ['-c:a', 'aac', '-b:a', '128k', '-shortest', outb + '.mp4'], check=True)
# 2. side by side, real speed (the shorter clip holds its last frame)
im0 = Image.open(fr(ad, 0, eA)); W0, H0 = im0.size; HB = 40
for i in range(n):
    c = Image.new('RGB', (W0 * 2 + 8, H0 + HB), (16, 16, 20)); c.paste(Image.open(fr(bd, i, eB)).convert('RGB').resize((W0, H0)), (0, HB)); c.paste(Image.open(fr(ad, i, eA)).convert('RGB'), (W0 + 8, HB))
    dr = ImageDraw.Draw(c); dr.text((10, 12), 'BEFORE  ' + label, fill=(230, 230, 230)); dr.text((W0 + 18, 12), 'AFTER  ' + label, fill=(255, 210, 120)); c.save(os.path.join(tmp, 's%04d.png' % i))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(tmp, 's%04d.png'), '-i', wav, '-map', '0:v', '-map', '1:a', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2'] + V + ['-c:a', 'aac', '-b:a', '128k', '-shortest', outb + '_before_after.mp4'], check=True)
# 3. slow-motion close-ups
SB = static_box([LA, LB], (max(0, min(LB.get('strike', 12), LA.get('strike', 12)) - 4), n)); BA = [SB] * max(LA['frames'], LB['frames']); BB = BA  # one FIXED close-up box for both clips and every frame: no zoom jumps, the attacker always in it
st = max(0, min(LB.get('strike', 12), LA.get('strike', 12)) - 4); TW, TH = 520, 400
def settle(L):  # the frame his body comes to rest: the painted move canvas holds its size (within 2 px) for 8 frames
    bb = L.get('bbs') or []; off = L['frames'] - len(bb); P = [(i + off, (b[0] if isinstance(b[0], (list, tuple)) else b)) for i, b in enumerate(bb) if b and (b[0][4] if isinstance(b[0], (list, tuple)) else b[4]) == 2]
    for k in range(len(P) - 8):
        if P[k][0] > L.get('strike', 12) + 10 and all(abs(P[k + j][1][2] - P[k][1][2]) < 2 and abs(P[k + j][1][3] - P[k][1][3]) < 2 for j in range(1, 9)): return P[k][0]
    return P[-1][0] if P else L['frames'] - 1
SE = n - 1  # v2: slow-mo and sheet run to the end of the trimmed clip, so the landing and settle are always in them
def tile(d, i, e, BX):
    b = BX[min(i, e)]; return Image.open(fr(d, i, e)).convert('RGB').crop(b).resize((TW, TH), Image.LANCZOS)
for k, i in enumerate(range(st, SE + 1)):
    c = Image.new('RGB', (TW * 2 + 8, TH + HB), (16, 16, 20)); c.paste(tile(bd, i, eB, BB), (0, HB)); c.paste(tile(ad, i, eA, BA), (TW + 8, HB))
    dr = ImageDraw.Draw(c); dr.text((10, 12), 'BEFORE  %s  0.4x  f%d' % (label, i), fill=(230, 230, 230)); dr.text((TW + 18, 12), 'AFTER  %s  0.4x' % label, fill=(255, 210, 120)); c.save(os.path.join(tmp, 'z%04d.png' % k))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps * 0.4), '-i', os.path.join(tmp, 'z%04d.png'), '-vf', 'fps=30'] + V + [outb + '_slowmo.mp4'], check=True)
# 4. contact sheet: 10 frames from the strike to the end, BEFORE over AFTER
e = SE; s0 = LA.get('strike', 12); e1 = s0 + int((e - s0) * 0.72); pick = sorted(set([s0 + int((e1 - s0) * k / 16) for k in range(17)] + [e1 + int((e - e1) * k / 3) for k in range(1, 4)])); SW, SH = 390, 300  # dense over the action (strike..settle), 3 frames for the rest
sh = Image.new('RGB', (SW * len(pick), SH * 2 + 24), (16, 16, 20)); d0 = ImageDraw.Draw(sh)
FB = follow_box([LA, LB], max(LA['frames'], LB['frames']))  # v2: sheet tiles follow the figures at one fixed scale
for j, i in enumerate(pick):
    for r, (d, ee, BX) in enumerate(((bd, eB, BB), (ad, eA, BA))):
        b = FB[min(i, len(FB) - 1)]; t = Image.open(fr(d, i, ee)).convert('RGB').crop(b).resize((SW, SH), Image.LANCZOS); ImageDraw.Draw(t).text((5, 5), ('B ' if r == 0 else 'A ') + 'f%d' % i, fill=(200, 0, 0)); sh.paste(t, (j * SW, 24 + r * SH))
d0.text((6, 6), label + ': top = BEFORE, bottom = AFTER (same frame numbers)', fill=(230, 230, 230)); sh.save(outb + '_sheet.png')
shutil.rmtree(tmp)
print('ok', outb, 'frames', n, {os.path.basename(p): round(os.path.getsize(p) / 1e6, 2) for p in (outb + '.mp4', outb + '_before_after.mp4', outb + '_slowmo.mp4')})
