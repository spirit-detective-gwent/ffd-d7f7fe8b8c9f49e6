#!/usr/bin/env python3
"""Trim Freesound HQ previews into the six interact cues.
Expects decoded mono 44.1 kHz wavs in /tmp/sfx_raw/wav named as in CUES[].
Writes review mp3s to /workspace/fff-testenv/out/v6568/review_interactsfx/round3/
and 64 kbps embed mp3s to tools/interactsfx/samples/.
"""
import math, subprocess, wave
from pathlib import Path
import numpy as np

WAVDIR = Path('/tmp/sfx_raw/wav')
REVIEW = Path('/workspace/fff-testenv/out/v6568/review_interactsfx/round3')
EMBED = Path(__file__).resolve().parent / 'samples'
# id, outname, wav stem, start, end, fade_in, fade_out
CUES = [
    (1, '1_door_creak',   'door_samuel',             2.87, 4.55, 0.020, 0.090),
    (2, '2_well_pebble',  'well_dobroide_cistern',   0.64, 2.44, 0.008, 0.140),
    (3, '3_floorboard',   'floor_maaaks',            2.26, 3.38, 0.015, 0.080),
    (4, '4_cave_drip',    'drip_spookymodem',        0.48, 1.18, 0.008, 0.100),
    (5, '5_rusty_latch',  'latch_harrisonlace',     68.36, 69.96, 0.012, 0.100),
    (6, '6_wood_drawer',  'drawer_fossarts_armoire', 1.22, 2.30, 0.018, 0.070),
]
TARGET = 10 ** (-6.0 / 20)

def load(name):
    with wave.open(str(WAVDIR / f'{name}.wav'), 'rb') as w:
        rate = w.getframerate()
        xs = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768.0
    return rate, xs

def write_wav(path, rate, xs):
    xs = np.clip(xs, -0.999, 0.999)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes((xs * 32767.0).astype(np.int16).tobytes())

def encode(wav, mp3, br):
    subprocess.check_call([
        'ffmpeg', '-y', '-i', str(wav), '-codec:a', 'libmp3lame',
        '-b:a', f'{br}k', '-ac', '1', '-ar', '44100', '-write_xing', '0', str(mp3)
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def main():
    REVIEW.mkdir(parents=True, exist_ok=True)
    EMBED.mkdir(parents=True, exist_ok=True)
    tmp = Path('/tmp/sfx_proc'); tmp.mkdir(exist_ok=True)
    for cid, fname, src, t0, t1, fin, fout in CUES:
        rate, xs = load(src)
        seg = xs[int(round(t0 * rate)):int(round(t1 * rate))].copy()
        ni, no = max(1, int(round(fin * rate))), max(1, int(round(fout * rate)))
        seg[:ni] *= np.linspace(0, 1, ni)
        seg[-no:] *= np.linspace(1, 0, no)
        pk = float(np.max(np.abs(seg)))
        seg *= (TARGET / pk)
        wav = tmp / f'{fname}.wav'
        write_wav(wav, rate, seg)
        encode(wav, REVIEW / f'{fname}.mp3', 160)
        encode(wav, EMBED / f'{fname}_embed.mp3', 64)
        print(fname, 'dur', round(len(seg) / rate, 3), 'peak_out -6.0 dB')

if __name__ == '__main__':
    main()
