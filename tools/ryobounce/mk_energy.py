#!/usr/bin/env python3
"""ryobounce: Ryo's Energy-card play sounds, all synthesized from scratch (numpy; no stock / generated / ripped audio).
Four short (~0.6 s) power-up options, 44.1 kHz mono -> mp3. Hop landings (the 3 boxer hops) are at 0.21 / 0.36 / 0.51 s.
  A  rising whine + electric crackle burst      B  deep rumble swell + airy whoosh release
  C  shimmering ki hum + sharp pop              D  A + soft shoe taps on the hops
usage: mk_energy.py OUTDIR   (writes egy_A..D.wav + .mp3)"""
import sys, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
LAND = [0.21, 0.36, 0.51]
def T(d): return np.arange(int(SR * d)) / SR
def rng(seed): return np.random.default_rng(seed)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def env(t, a, d, curve=1.0):  # attack a, then exp decay over d
    e = np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) / d * 4 * curve)); return e
def sweep(t, f0, f1, ex=1.0):  # phase of an exponential-ish rising sweep
    u = np.clip(t / t[-1], 0, 1) ** ex; f = f0 * (f1 / f0) ** u; return 2 * np.pi * np.cumsum(f) / SR
def place(buf, snd, at):
    i = int(at * SR); n = min(len(snd), len(buf) - i)
    if n > 0: buf[i:i + n] += snd[:n]
def norm(x, peak=0.7):
    x = x - np.mean(x); m = np.max(np.abs(x)) or 1; x = x / m * peak
    n = int(0.004 * SR); x[:n] *= np.linspace(0, 1, n); n = int(0.03 * SR); x[-n:] *= np.linspace(1, 0, n); return x
def crackle(dur, dens0, dens1, seed, f=(1800, 9000)):
    r = rng(seed); n = int(SR * dur); out = np.zeros(n); t = np.arange(n) / SR
    p = (dens0 + (dens1 - dens0) * (t / dur)) / SR; hit = r.random(n) < p
    idx = np.nonzero(hit)[0]
    for i in idx:
        L = int(SR * r.uniform(0.0006, 0.002)); k = r.uniform(0.4, 1.0) * (1 if r.random() < 0.5 else -1)
        seg = r.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)); out[i:i + L] += k * seg[:max(0, min(L, n - i))]
    return bp(out, f[0], f[1]) * (0.3 + 0.7 * (t / dur) ** 1.5)
def shoe_tap(g=1.0, seed=1):
    t = T(0.07); r = rng(seed); n = r.standard_normal(len(t))
    thud = np.sin(2 * np.pi * np.cumsum(160 * np.exp(-t * 40) + 70) / SR) * np.exp(-t * 55)
    tick = lp(hp(n, 900), 4500) * np.exp(-t * 160) * 0.5
    return g * (thud * 0.8 + tick)
def whine(d, f0, f1, ex, g=1.0):
    t = T(d); ph = sweep(t, f0, f1, ex); sig = np.sin(ph) + 0.35 * np.sin(2 * ph + 0.4) + 0.12 * np.sin(3.01 * ph)
    sig *= 1 + 0.18 * np.sin(2 * np.pi * 38 * t)  # fast energy flutter
    return g * sig * np.minimum(1, t / 0.05) * (0.25 + 0.75 * (t / d) ** 1.4)
def burst(d=0.22, seed=5):
    t = T(d); r = rng(seed); n = r.standard_normal(len(t))
    sw = np.exp(-t * 14); noise = bp(n, 300, 7000) * np.exp(-t * 16)
    thump = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 11)
    ring = np.sin(sweep(t, 2600, 900)) * np.exp(-t * 20) * 0.25
    return noise * 0.9 + thump * 1.0 + ring + hp(r.standard_normal(len(t)), 5000) * np.exp(-t * 28) * 0.35
def A(taps=False):
    buf = np.zeros(int(SR * 0.7)); t = T(0.7)
    place(buf, whine(0.50, 320, 2700, 1.5, 0.85), 0.0)                      # rising whine
    hum = np.sin(2 * np.pi * 95 * t) * 0.35 + np.sin(2 * np.pi * 190 * t + 0.5) * 0.15
    buf += hum * np.minimum(1, t / 0.06) * np.where(t < 0.52, (t / 0.52) ** 1.2, np.exp(-(t - 0.52) * 14))  # low hum build
    place(buf, crackle(0.34, 40, 900, 11), 0.20)                           # electric crackle thickening
    place(buf, burst(0.22), 0.49)                                           # burst
    place(buf, crackle(0.12, 400, 50, 12, (2500, 11000)) * 0.6, 0.52)       # crackle tail on the burst
    if taps:
        for i, l in enumerate(LAND): place(buf, shoe_tap(0.55 + 0.1 * i, 30 + i), l)
    return norm(lp(buf, 15000))
def B():
    buf = np.zeros(int(SR * 0.75)); t = T(0.75); r = rng(21)
    br = np.cumsum(r.standard_normal(len(t))); br -= np.convolve(br, np.ones(2000) / 2000, 'same'); br /= np.max(np.abs(br))
    sw = np.sin(2 * np.pi * np.cumsum(48 + 90 * (t / 0.5).clip(0, 1) ** 2) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(96 + 180 * (t / 0.5).clip(0, 1) ** 2) / SR)
    swell = (np.minimum(t / 0.5, 1) ** 1.8) * np.where(t < 0.5, 1, np.exp(-(t - 0.5) * 9))
    rum = lp(br, 260) * 1.6 + sw * 0.5; buf += rum * swell * 0.9
    # airy whoosh release: band noise, centre sweeps up then falls
    w = r.standard_normal(int(SR * 0.3)); tw = T(0.3); out = np.zeros_like(w)
    for k in range(6):
        a, b = k * 6, (k + 1) * 6; seg = slice(int(len(w) * k / 6), int(len(w) * (k + 1) / 6))
        c = 900 * (1 + 2.5 * np.sin(np.pi * (k + 0.5) / 6)); out[seg] = bp(w, c * 0.6, c * 1.5)[seg]
    wh = out * np.minimum(tw / 0.05, 1) * np.exp(-tw * 7) * 1.1
    place(buf, wh, 0.46); place(buf, hp(rng(22).standard_normal(int(SR * 0.12)), 4000) * np.exp(-T(0.12) * 30) * 0.4, 0.5)
    return norm(lp(buf, 14000))
def C():
    buf = np.zeros(int(SR * 0.65)); t = T(0.65); d = 0.5; tm = T(d)
    hum = np.zeros(len(tm))
    for k, (f, dt) in enumerate([(392, 0), (394.5, 1), (587, 2), (590.5, 3), (784, 4), (1176, 5)]):  # detuned ki hum + fifth/octave shimmer
        f1 = f * 1.5 * (1 + 0.01 * k); hum += np.sin(sweep(tm, f, f1, 1.3) + dt) * (0.5 if k < 2 else 0.28 / (1 + k * 0.25))
    hum *= (1 + 0.45 * np.sin(2 * np.pi * 26 * tm)) * np.minimum(1, tm / 0.06) * (0.2 + 0.8 * (tm / d) ** 1.3)
    sh = hp(rng(31).standard_normal(len(tm)), 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 19 * tm)) * (tm / d) ** 2 * 0.12
    place(buf, hum + sh, 0.0)
    tp = T(0.14); pop = np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-tp * 55) + 180) / SR) * np.exp(-tp * 30) + hp(rng(32).standard_normal(len(tp)), 2500) * np.exp(-tp * 70) * 0.7
    place(buf, pop * 1.4, 0.50)
    return norm(lp(buf, 14000))
def main(out):
    os.makedirs(out, exist_ok=True)
    V = {'A': A(), 'B': B(), 'C': C(), 'D': A(True)}
    for k, x in V.items():
        w = os.path.join(out, 'egy_%s.wav' % k); import wave
        with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(out, 'egy_%s.mp3' % k)], check=True)
        print(k, round(len(x) / SR, 2), 's peak', round(float(np.max(np.abs(x))), 2))
if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '.')
