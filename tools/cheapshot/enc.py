#!/usr/bin/env python3
"""enc.py CLIPDIR OUTBASE [Y0]: encode a csrec.py capture -> OUTBASE.mp4 (real speed, 30 fps, sound mixed from the logged AU.play calls),
OUTBASE_half_closeup.mp4 (the Cheap Shot from the tap on, cropped to the action and played at half speed) and OUTBASE_sheet.png (contact sheet: tap, dash, every hit, end)."""
import json, sys, os, base64, subprocess, math, wave, struct, random
d, outb = sys.argv[1], sys.argv[2]; Y0 = int(sys.argv[3]) if len(sys.argv) > 3 else 40
HERE = os.path.dirname(os.path.abspath(__file__)); TREE = os.path.abspath(os.path.join(HERE, '../..'))
L = json.load(open(os.path.join(d, 'log.json'))); t0 = L['t0']; fps = L['fps']; dt = 1000.0 / fps; nfr = L['frames']
tmp = os.path.join(d, 'snd'); os.makedirs(tmp, exist_ok=True)
def phase_wav(p):  # the window's synthesized slow-motion sound, approximated: a soft low whoosh falling in pitch
    sr = 44100; n = int(sr * 0.6); w = wave.open(p, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); random.seed(3); ph = 0; lp = 0; fr = []
    for i in range(n):
        t = i / sr; f = 320 * (1 - t / 0.6) + 90; ph += 2 * math.pi * f / sr; lp += 0.05 * (random.uniform(-1, 1) - lp); env = min(1, t / 0.04) * (1 - t / 0.6) ** 1.5
        fr.append(struct.pack('<h', int(9000 * env * (0.6 * math.sin(ph) + 0.8 * lp))))
    w.writeframes(b''.join(fr)); w.close()
src = {}
for name, u in L['srcs']:
    p = os.path.join(tmp, name.replace('/', '_'))
    if name == '__phase': p += '.wav'; phase_wav(p); src[name] = p
    elif u.startswith('data:'): open(p, 'wb').write(base64.b64decode(u.split(',', 1)[1])); src[name] = p
    elif u:
        q = os.path.join(TREE, u.split('?')[0]);
        if os.path.exists(q): src[name] = q
ev = [(a[0] - t0, a[1], a[2], a[3]) for a in L['au'] if a[0] >= t0 - 5 and a[1] in src]
dur = nfr / fps
CX, CY, CS = int(os.environ.get('CX', '230')), int(os.environ.get('CY', '285')), int(os.environ.get('CS', '220'))  # close-up box (screen px)
def mix(path):
    if not ev:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', str(dur), path], check=True); return
    ins, fl = [], []
    for i, (ms, n, g, r) in enumerate(ev):
        ins += ['-i', src[n]]; fl.append('[%d]aresample=44100,asetrate=%d,aresample=44100,volume=%.3f,adelay=%d|%d,apad[a%d]' % (i, int(44100 * r), g, max(0, ms), max(0, ms), i))
    fl.append(''.join('[a%d]' % i for i in range(len(ev))) + 'amix=inputs=%d:normalize=0:duration=longest,atrim=0:%.3f,alimiter=limit=0.9[o]' % (len(ev), dur))
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[o]', '-ac', '2', path], check=True)
wav = os.path.join(tmp, 'mix.wav'); mix(wav)
V = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(d, 'f%04d.png'), '-i', wav, '-map', '0:v', '-map', '1:a'] + V + ['-r', str(fps), '-c:a', 'aac', '-b:a', '160k', '-shortest', outb + '.mp4'], check=True)
tap = L['tapped'] or 0; s0 = max(0, tap - 4); ss = s0 / fps
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-start_number', str(s0), '-i', os.path.join(d, 'f%04d.png'), '-ss', str(ss), '-i', wav,
  '-filter_complex', '[0:v]crop=%d:%d:%d:%d,scale=840:840:flags=lanczos,setpts=2*PTS,fps=30[v];[1:a]atempo=0.5[a]' % (CS, CS, max(0, min(390 - CS, CX - CS // 2)), max(0, CY - CS // 2)), '-map', '[v]', '-map', '[a]'] + V + ['-c:a', 'aac', '-b:a', '160k', '-shortest', outb + '_half_closeup.mp4'], check=True)
hits = sorted(set(int(round((ms) / dt)) for ms, n, g, r in ev if ms / dt > tap and (n.startswith('hit') or n.startswith('kick') or n in ('fin_impact', 'opn_blunt', 'opn_punch'))))
pick = [tap, tap + 4, tap + 9]; [pick.append(h) for h in hits if all(abs(h - p) > 3 for p in pick)]; pick.append(nfr - 1); pick = sorted(set(min(nfr - 1, p) for p in pick))[:12]
cols = 6; lay = '|'.join('%d_%d' % ((i % cols) * 390, (i // cols) * 400) for i in range(len(pick)))
ins = sum([['-i', os.path.join(d, 'f%04d.png' % p)] for p in pick], [])
fl = ';'.join('[%d]crop=390:400:0:%d,drawtext=text=f%d:x=6:y=380:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6[c%d]' % (i, max(0, Y0 - 5), p, i) for i, p in enumerate(pick))
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', fl + ';' + ''.join('[c%d]' % i for i in range(len(pick))) + 'xstack=inputs=%d:layout=%s:fill=black' % (len(pick), lay), outb + '_sheet.png'], check=True)
print('ok', outb, 'frames', nfr, 'sounds', len(ev), 'sheet', pick)
