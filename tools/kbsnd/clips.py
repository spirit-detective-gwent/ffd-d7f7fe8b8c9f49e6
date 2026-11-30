#!/usr/bin/env python3
"""sun1-kbsnd: before/after clips from the offline renders (render.py). Usage: clips.py RENDER_DIR OUT_DIR"""
import json, sys, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
RD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); TMP = os.path.join(OUT, '_tmp'); os.makedirs(TMP, exist_ok=True)
SR = 44100; SH = '/workspace/sun1/shots/kboy/build/'
LV = json.load(open(os.path.join(RD, 'levels.json')))
PIC = {'ping': '05_boot_b_logo', 'select': '08_desktop_intro', 'win': '03_result', 'lose': '03_result', 'done': '03_result', 'again': '04_again_0.35s', 'off': '01_off_b_0.3s', 'forfeit': '01_bet_confirm'}
NOTE = {
 'ping': 'Pulse 25% notes, instant attack, held then decays',
 'select': 'Sharper click-in, 25% pulse', 'fight': 'Pulse voice, quick pitch blip, tighter tail',
 'jump': 'Snappier blip', 'swing': 'Pulse blips with an onset chirp',
 'hit': 'LFSR noise crack + pulse thud with pitch drop + sub octave', 'heavy': 'Kick with click, body and pitch drop',
 'combo': 'Each hit cracks, last one thumps', 'block': 'Crack + bright tick', 'special': '12.5% pulse buzz (Game Boy crunch)',
 'grab': 'Thin pulse grab, thump on the landing', 'counter': 'Brighter, tighter blips', 'super': 'Kick + crunchy pulse rise',
 'ko': 'Double kick with click + body', 'win': 'Pulse fanfare, bass on the wave channel, kick on the last chord',
 'lose': 'Pulse slide down, kick, low wave-channel bass', 'done': 'NEW: two-step confirm blip', 'again': 'NEW: quick rising three-note',
 'off': 'NEW: switch click + power-down sweep', 'forfeit': 'NEW: switch click + sour two-note drop (yen lost)'}
def font(n, b=True):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if b else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
def shot(iid):
    f = SH + PIC.get(iid, '06_press_a') + '.png'; im = Image.open(f).convert('RGB'); w, h = im.size
    im = im.crop((w // 2, 30, w, h - 30)) if w < 900 else im.crop((0, 30, w, h - 30))
    return im
def card(iid, tag, path, silent=False):
    W, H = 960, 540; c = Image.new('RGB', (W, H), (16, 20, 28)); im = shot(iid); im.thumbnail((300, 500)); c.paste(im, (30, (H - im.size[1]) // 2))
    d = ImageDraw.Draw(c); x = 370
    d.text((x, 60), 'Kitsune BOY sounds', font=font(22, False), fill=(150, 170, 150))
    d.text((x, 100), LV[iid]['label'], font=font(34), fill=(235, 235, 225))
    col = (232, 120, 90) if tag == 'BEFORE' else (155, 214, 80)
    d.text((x, 190), tag, font=font(72), fill=col)
    d.text((x, 285), '(live v6.5.68 / sun1-int)' if tag == 'BEFORE' else '(sun1-kbsnd)', font=font(22, False), fill=(170, 170, 170))
    if silent: d.text((x, 330), 'no sound', font=font(30), fill=(200, 200, 200))
    if tag == 'AFTER': d.text((x, 340), NOTE.get(iid, ''), font=font(20, False), fill=(210, 220, 200))
    c.save(path)
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
def trim(a, mn=1.0):
    nz = np.where(np.abs(a) > 0.001)[0]; n = (nz[-1] + int(0.3 * SR)) if len(nz) else int(mn * SR); return a[:max(n, int(mn * SR))]
def build(ids, name):
    segs, aud = [], []
    W, H = 960, 540; t0 = Image.new('RGB', (W, H), (16, 20, 28)); d = ImageDraw.Draw(t0)
    d.text((60, 180), 'Kitsune BOY: punchier sounds', font=font(48), fill=(235, 235, 225))
    d.text((60, 260), 'each sound: BEFORE, then AFTER', font=font(28, False), fill=(190, 190, 190)); p0 = f'{TMP}/{name}_00.png'; t0.save(p0)
    segs.append((p0, 2.0)); aud.append(np.zeros(int(2.0 * SR), np.float32))
    for i, iid in enumerate(ids):
        for tag in ('before', 'after'):
            a = rd(f'{RD}/{iid}_{tag}.wav'); silent = not np.any(np.abs(a) > 0.001); a = trim(a)
            a = np.concatenate([a, np.zeros(int(0.35 * SR), np.float32)]); p = f'{TMP}/{name}_{i:02d}_{tag}.png'; card(iid, tag.upper(), p, silent)
            segs.append((p, len(a) / SR)); aud.append(a)
    A = np.concatenate(aud); wp = f'{TMP}/{name}.wav'
    with wave.open(wp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A, -1, 1) * 32767).astype('<i2').tobytes())
    lst = f'{TMP}/{name}.txt'
    with open(lst, 'w') as f:
        for p, dur in segs: f.write(f"file '{p}'\nduration {dur:.4f}\n")
        f.write(f"file '{segs[-1][0]}'\n")
    out = f'{OUT}/{name}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', wp, '-vf', 'fps=12,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-tune', 'stillimage', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], check=True)
    print(out, round(len(A) / SR, 1), 's', os.path.getsize(out) // 1024, 'KB')
ALL = list(LV.keys())
build(ALL, 'before_after_all')
build(['done', 'again', 'off', 'forfeit'], 'done_leave_forfeit')
