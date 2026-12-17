#!/usr/bin/env python3
"""Aoi sword SFX audition renderer (The Blade and the Flame). Erik t1275u.
Layers: the game's own sword recordings (slash/slash_b/slash_c/whoosh*/katana_unsheathe/boom, already in the build
and credited) re-pitched, plus original numpy-synthesized layers (thump, body, metal ring, swells). No new outside samples.
Output: /workspace/aoi-sfx/*.mp3 (44.1 kHz mono, 128 kbps) levelled to the first strike."""
import numpy as np, wave, subprocess, os, json
from scipy.signal import butter, sosfilt, lfilter
SR = 44100
W = '/workspace/aoi-sfx/work'; OUT = '/workspace/aoi-sfx'
rng = np.random.default_rng(7)

def rd(k):
    w = wave.open(f'{W}/{k}.wav'); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
S = {k: rd(k) for k in ['slash','slash_b','slash_c','whoosh','whoosh_b','whoosh_c','combo2_aoi','combo3_aoi','katana_ring_aoi','katana_unsheathe','boom','hit_b','grunt_f_a','clash']}

def rate(x, r):  # WebAudio playbackRate: r<1 = lower + longer
    n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))

# ---- synth layers (all original) ----
def thump(f0=110, f1=42, d=0.22, dec=0.07, click=0.25):
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / dec)
    y = np.tanh(2.2 * y) / np.tanh(2.2)   # harmonics so the weight still reads on a phone speaker (fundamental alone is below what it plays)
    c = hp(noise(0.006), 1500) * np.linspace(1, 0, int(0.006 * SR)) * click
    y[:len(c)] += c; return y
def body(d=0.12, lo=180, hi=900, dec=0.035):
    t = t_(d); return bp(noise(d), lo, hi) * np.exp(-t / dec) * 3
def ring(f0=2300, d=0.9, dec=0.35, parts=(1, 1.53, 2.31, 3.47), amps=(1, .6, .45, .25), beat=3.0):
    t = t_(d); y = np.zeros_like(t)
    for p, a in zip(parts, amps):
        f = f0 * p
        y += a * (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * (f + beat * p) * t + 1.3)) * np.exp(-t / (dec / p ** 0.5))
    att = np.minimum(1, t / 0.002); return y * att / 2.5
def swish(d=0.25, f_lo=400, f_hi=3000, shape='rise'):
    """band-swept noise whoosh; 'rise' builds into the impact at the end"""
    n = int(d * SR); x = noise(d); y = np.zeros(n); blk = 256
    for i in range(0, n, blk):
        u = i / n; fc = f_lo * (f_hi / f_lo) ** (u if shape == 'rise' else 1 - u)
        seg = x[max(0, i - 2048):i + blk]
        yy = bp(seg, fc * 0.6, min(fc * 1.6, 18000)); y[i:i + blk] = yy[-len(y[i:i + blk]):]
    env = (np.linspace(0, 1, n) ** 2.2) if shape == 'rise' else np.exp(-np.linspace(0, 5, n))
    return y * env * 2
def sub_boom(d=0.9, f0=70, f1=32, dec=0.35):
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t / 0.12); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
    return np.tanh(2.5 * y) / np.tanh(2.5)
def reverse_swell(d=0.45):
    r = ring(1800, d, 0.25)[::-1] * 0.5 + lp(noise(d), 4000) * np.exp(-np.linspace(0, 6, int(d * SR)))[::-1] * 0.35
    return r * np.linspace(0, 1, len(r)) ** 1.5

def mix(dur, layers):
    y = np.zeros(int(dur * SR))
    for at, x, g in layers:
        i = int(round(at * SR)); 
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * g
    return y

# ---- loudness (BS.1770 K-weighting, 100 ms window max = per-hit loudness) ----
def kw(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x))
def hitloud(x, win=0.1):
    k = kw(x) ** 2; n = int(win * SR); c = np.convolve(k, np.ones(n) / n, 'valid'); return 10 * np.log10(c.max() + 1e-12) - 0.691
def limit(x, ceil=0.89):
    pk = np.abs(x).max()
    if pk > ceil:
        th = ceil * 0.7; a = np.abs(x); o = np.where(a > th, th + (ceil - th) * np.tanh((a - th) / (ceil - th)), a); x = np.sign(x) * o
    return x
def fade_tail(x, d=0.03):
    n = int(d * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x

REF = None
def level(x, ref):  # match the first strike's per-hit loudness, then soft-limit the peak at -1 dBFS
    return limit(x * 10 ** ((ref - hitloud(x)) / 20))

def save(name, x, sr=SR):
    x = fade_tail(x); p = f'{W}/{name}.wav'
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', '44100', '-b:a', '128k', f'{OUT}/{name}.mp3'], check=True)
    return x
