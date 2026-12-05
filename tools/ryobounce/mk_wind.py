#!/usr/bin/env python3
"""ryobounce v2 (Erik t1372u): ten wind-based Energy sounds W1..W10 for Ryo's three hops, synthesized from noise (numpy; nothing recorded / ripped).
Hop landings at 0.21 / 0.36 / 0.51 s from the play beat; each sound puts a small accent on the first two landings and its climax on the third.
  W1 sharp rising gust        W2 whooshing roar            W3 gust with swirl / flutter
  W4 tornado: swirling rumble + howl    W5 cyclone roar, heavy low end    W6 tornado vortex spin-up + whistle
  W7 gust + electric crackle tail       W8 tornado + thunder clap         W9 gust building into an explosion boom
  W10 crackling wind storm
Peak -1 dBFS, soft-saturated for phone speakers. usage: mk_wind.py OUTDIR  (writes egy_W1..W10 .wav + .mp3);  mk_wind.py OUTDIR --tiers  (egy_W2_s / _m / _l, the energy tiers)"""
import sys, os, wave, subprocess, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; LAND = [0.21, 0.36, 0.51]
def T(d): return np.arange(int(SR * d)) / SR
def R(s): return np.random.default_rng(s)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def pink(n, s):
    w = R(s).standard_normal(n); f = np.fft.rfft(w); k = np.arange(len(f)); k[0] = 1; return np.fft.irfft(f / np.sqrt(k), n) * 30
def brown(n, s):
    b = np.cumsum(R(s).standard_normal(n)); b = hp(b, 20); return b / (np.max(np.abs(b)) + 1e-9)
def svf(x, fc, q, mode='bp'):
    """TPT state-variable filter, per-sample cutoff (resonant sweeps)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape); qq = np.broadcast_to(np.asarray(q, float), x.shape)
    g = np.tan(np.pi * np.clip(fc, 20, SR * 0.45) / SR); k = 1 / qq; a1 = 1 / (1 + g * (g + k)); out = np.empty_like(x); s1 = s2 = 0.0
    for i in range(len(x)):
        v3 = x[i] - s2; v1 = a1[i] * s1 + g[i] * a1[i] * v3; v2 = s2 + g[i] * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2
        out[i] = v1 if mode == 'bp' else v2 if mode == 'lp' else x[i] - k[i] * v1 - v2
    return out
def place(buf, s, at):
    i = int(at * SR); n = min(len(s), len(buf) - i)
    if n > 0: buf[i:i + n] += s[:n]
def ramp(t, a, b, ex=1.0): return np.clip((t - a) / (b - a), 0, 1) ** ex
def env_build(t, peak, tail, ex=1.6): return np.where(t < peak, (t / peak) ** ex, np.exp(-(t - peak) / tail))
def jitter(n, s, rate=8, depth=0.3):
    r = R(s); k = max(2, int(n / SR * rate) + 2); pts = r.uniform(-1, 1, k); return 1 + depth * np.interp(np.linspace(0, k - 1, n), np.arange(k), pts)
def puff(s, f=900, d=0.09, g=0.5):
    t = T(d); n = R(s).standard_normal(len(t)); fc = f * (1 + 1.2 * t / d)
    return g * svf(n, fc, 1.2) * (1 - np.exp(-t * 300)) * np.exp(-t * 32)
def accents(buf, s, f=900, g=0.45):
    for i, l in enumerate(LAND[:2]): place(buf, puff(s + i, f * (1 + 0.2 * i), 0.1, g * (0.8 + 0.25 * i)), l - 0.03)
def gust(d, f0, f1, q, s, ex=1.5, peak=None, tail=0.12, src='white'):
    t = T(d); n = (pink(len(t), s) if src == 'pink' else R(s).standard_normal(len(t)))
    fc = f0 * (f1 / f0) ** (np.clip(t / (peak or d), 0, 1) ** ex) * jitter(len(t), s + 7, 9, 0.12)
    return svf(n, fc, q) * env_build(t, peak or d * 0.8, tail) * jitter(len(t), s + 9, 14, 0.25)
def crackle(d, d0, d1, s, f=(1500, 9000)):
    r = R(s); n = int(SR * d); out = np.zeros(n); t = np.arange(n) / SR
    for i in np.nonzero(r.random(n) < (d0 + (d1 - d0) * t / d) / SR)[0]:
        L = int(SR * r.uniform(0.0005, 0.0025)); seg = r.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * r.uniform(0.3, 1) * r.choice([-1, 1]); m = min(L, n - i); out[i:i + m] += seg[:m]
    return bp(out, *f)
def thunder(d, s):
    t = T(d); r = R(s); clap = hp(r.standard_normal(len(t)), 300) * np.exp(-t * 40)
    rum = lp(brown(len(t), s + 1), 220) * 2.5 * (1 - np.exp(-t * 60)) * np.exp(-t * 4.5) * jitter(len(t), s + 2, 18, 0.5)
    return clap * 0.9 + rum + crackle(d, 900, 40, s + 3, (800, 6000)) * 0.8
def boom(d, s):
    t = T(d); r = R(s)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 5)
    body = lp(r.standard_normal(len(t)), 900) * np.exp(-t * 9) * 1.4
    air = hp(r.standard_normal(len(t)), 2500) * np.exp(-t * 30) * 0.6
    return np.tanh((sub * 1.3 + body + air) * 1.6)
def master(x, drive=1.8):
    x = hp(x, 45); x = x / (np.max(np.abs(x)) + 1e-9); x = np.tanh(x * drive) / np.tanh(drive)
    n = int(0.003 * SR); x[:n] *= np.linspace(0, 1, n); n = int(0.04 * SR); x[-n:] *= np.linspace(1, 0, n)
    return x / np.max(np.abs(x)) * 10 ** (-1 / 20)
def W1():  # sharp rising gust: fast bright sweep that peaks on the 3rd landing, quick blow-off
    b = np.zeros(int(SR * 0.72)); b += np.pad(gust(0.72, 350, 3800, 2.2, 101, 1.8, 0.5, 0.07), (0, 0))
    place(b, gust(0.5, 600, 2400, 4, 102, 1.4, 0.48, 0.05) * 0.6, 0.02); accents(b, 103, 1200, 0.5)
    place(b, hp(R(104).standard_normal(int(SR * 0.12)), 3000) * np.exp(-T(0.12) * 30) * 0.5, 0.5); return master(b, 2.0)
def W2():  # whooshing roar: wide pink-noise roar, body swells, big whoosh pass on the last hop
    b = np.zeros(int(SR * 0.8)); t = T(0.8)
    roar = svf(pink(len(t), 201), 260 + 900 * ramp(t, 0, 0.5, 1.3), 0.9, 'lp') * env_build(t, 0.52, 0.14) * jitter(len(t), 202, 7, 0.3)
    b += roar * 1.2; place(b, gust(0.36, 500, 2600, 1.3, 203, 1.2, 0.18, 0.08), 0.36); accents(b, 204, 700, 0.6); return master(b, 2.2)
def W3():  # gust with swirl / flutter: centre frequency circles (doppler swirl), flutter AM speeds up
    b = np.zeros(int(SR * 0.8)); t = T(0.8); n = R(301).standard_normal(len(t))
    fc = (700 + 1400 * ramp(t, 0, 0.5, 1.2)) * (1 + 0.35 * np.sin(2 * np.pi * np.cumsum(4 + 10 * ramp(t, 0, 0.5)) / SR))
    fl = 1 + 0.55 * np.sin(2 * np.pi * np.cumsum(9 + 22 * ramp(t, 0, 0.55)) / SR)
    b += svf(n, fc, 2.5) * fl * env_build(t, 0.53, 0.12) * 1.1; accents(b, 302, 1000, 0.45); return master(b, 2.0)
def W4():  # tornado: swirling low rumble + rising noise howl
    b = np.zeros(int(SR * 0.85)); t = T(0.85)
    rum = svf(brown(len(t), 401), 120 + 160 * ramp(t, 0, 0.55), 2.0, 'lp') * 2.2 * (1 + 0.4 * np.sin(2 * np.pi * np.cumsum(3 + 6 * ramp(t, 0, 0.6)) / SR))
    howl = svf(R(402).standard_normal(len(t)), (420 + 520 * ramp(t, 0, 0.52, 1.3)) * (1 + 0.04 * np.sin(2 * np.pi * 5.5 * t)), 14) * 2.2
    b += (rum + howl) * env_build(t, 0.55, 0.16); accents(b, 403, 500, 0.5); return master(b, 2.4)
def W5():  # cyclone roar: heavy low-end churn, mid roar so it reads on a phone, heavy hit on landing 3
    b = np.zeros(int(SR * 0.9)); t = T(0.9)
    low = lp(brown(len(t), 501), 160) * 3 * jitter(len(t), 502, 11, 0.45)
    mid = svf(pink(len(t), 503), 300 + 500 * ramp(t, 0, 0.5), 1.4) * jitter(len(t), 504, 16, 0.4)
    b += (low + mid * 1.3) * env_build(t, 0.52, 0.2)
    place(b, lp(R(505).standard_normal(int(SR * 0.3)), 400) * np.exp(-T(0.3) * 10) * 1.2, 0.5); accents(b, 506, 450, 0.55); return master(b, 2.6)
def W6():  # tornado vortex spin-up: tightening spin (AM rate rises 4 -> 28 Hz) + whistling top
    b = np.zeros(int(SR * 0.85)); t = T(0.85); sp = np.sin(2 * np.pi * np.cumsum(4 + 24 * ramp(t, 0, 0.52, 1.4)) / SR)
    core = svf(brown(len(t), 601), 180 + 140 * sp + 200 * ramp(t, 0, 0.5), 3, 'lp') * 2.2
    body = svf(pink(len(t), 602), (600 + 900 * ramp(t, 0, 0.5)) * (1 + 0.25 * sp), 2.2)
    whis = svf(R(603).standard_normal(len(t)), 1500 + 2200 * ramp(t, 0.1, 0.52, 1.5), 22) * 1.6 * ramp(t, 0.08, 0.5)
    b += (core + body + whis) * env_build(t, 0.53, 0.13); accents(b, 604, 800, 0.4); return master(b, 2.3)
def W7():  # gust + electric crackle tail
    b = np.zeros(int(SR * 0.8)); b += gust(0.8, 400, 3000, 1.8, 701, 1.6, 0.5, 0.09) * 1.0
    place(b, crackle(0.5, 30, 1400, 702) * ramp(T(0.5), 0, 0.3) * 1.6, 0.12); place(b, crackle(0.25, 1600, 80, 703, (2500, 11000)) * 1.4, 0.5)
    accents(b, 704, 1100, 0.4); return master(b, 2.0)
def W8():  # tornado roar + thunder clap on the 3rd landing
    b = np.zeros(int(SR * 0.9)); t = T(0.9)
    tor = (lp(brown(len(t), 801), 200) * 2 + svf(pink(len(t), 802), 350 + 500 * ramp(t, 0, 0.5), 1.6)) * env_build(t, 0.5, 0.15) * jitter(len(t), 803, 12, 0.4)
    b += tor; place(b, thunder(0.4, 804) * 1.5, 0.505); accents(b, 805, 600, 0.45); return master(b, 2.4)
def W9():  # gust building into an explosion boom
    b = np.zeros(int(SR * 0.9)); place(b, gust(0.52, 300, 4200, 2.4, 901, 2.0, 0.51, 0.02) * 1.1, 0.0)
    place(b, boom(0.38, 902) * 1.6, 0.505); place(b, crackle(0.2, 900, 50, 903) * 0.7, 0.52); accents(b, 904, 1000, 0.45); return master(b, 2.2)
def W10():  # crackling wind storm: gusty storm bed full of static crackle, flash crack + rumble at the end
    b = np.zeros(int(SR * 0.88)); t = T(0.88)
    bed = svf(pink(len(t), 1001), (500 + 1500 * ramp(t, 0, 0.5)) * jitter(len(t), 1002, 6, 0.3), 1.5) * env_build(t, 0.52, 0.14) * jitter(len(t), 1003, 13, 0.4)
    b += bed + crackle(0.88, 200, 1800, 1004) * env_build(t, 0.53, 0.1) * 1.4
    place(b, thunder(0.34, 1005) * 0.9, 0.51); accents(b, 1006, 900, 0.4); return master(b, 2.2)

# --- energy tiers (Erik t1375u / t1376u): builds of the chosen W2 'whooshing roar' (same pink-noise roar, whoosh pass and gust puffs), sized to the hops.
#     Hops land every 0.15 s from 0.20 s; each sound peaks on the last landing. SMALL (<10) = 2 hops, peak 0.35 s; MEDIUM (10-19) = 3 hops, peak 0.50 s,
#     a first swell then a second louder one; LARGE (20+) = 4 hops, peak 0.65 s, a long roar with low-end weight and a fire blaze on the peak (t1381u; was a thunder-crackle tail).
def W2_S():
    d = 0.62; b = np.zeros(int(SR * d)); t = T(d)
    env = np.where(t < 0.36, (np.clip(t, 0, 0.36) / 0.36) ** 1.5, np.exp(-(t - 0.36) / 0.1))
    b += svf(pink(len(t), 201), 260 + 1000 * ramp(t, 0, 0.36, 1.3), 0.9, 'lp') * env * jitter(len(t), 202, 7, 0.3) * 1.2
    place(b, gust(0.3, 500, 2600, 1.3, 203, 1.2, 0.15, 0.07), 0.21); place(b, puff(204, 700, 0.1, 0.55), 0.17)
    return master(b, 2.2)
def W2_M():
    d = 0.85; b = np.zeros(int(SR * d)); t = T(d)
    env = np.where(t < 0.22, 0.6 * (np.clip(t, 0, 0.22) / 0.22) ** 1.4, np.where(t < 0.29, 0.6 - 0.1 * (t - 0.22) / 0.07, np.where(t < 0.51, 0.5 + 0.5 * (np.clip(t - 0.29, 0, None) / 0.22) ** 1.3, np.exp(-(t - 0.51) / 0.14))))
    fc = np.where(t < 0.29, 260 + 800 * ramp(t, 0, 0.22, 1.3), 650 + 1050 * ramp(t, 0.29, 0.51, 1.2))
    b += svf(pink(len(t), 201), fc, 0.9, 'lp') * env * jitter(len(t), 202, 7, 0.3) * 1.25
    place(b, gust(0.36, 500, 2800, 1.3, 203, 1.2, 0.17, 0.08) * 1.1, 0.35)
    for i, l in enumerate([0.2, 0.35]): place(b, puff(204 + i, 700 * (1 + 0.2 * i), 0.1, 0.6 * (0.8 + 0.25 * i)), l - 0.03)
    return master(b, 2.3)
def blaze(d, s):
    """fire blaze (Erik t1381u): a whoomph (low noise burst, cutoff opening, slight drop), a roaring flame rush (band noise with random licking flutter),
    a soft crackle of burning (sparse low-amplitude pops, band-limited to 4 kHz); no harsh highs, smooth exponential fade."""
    t = T(d); r = R(s)
    wh = svf(brown(len(t), s + 1) + 0.3 * r.standard_normal(len(t)), 120 + 900 * np.exp(-t * 9) * (1 - np.exp(-t * 80)), 1.1, 'lp') * (1 - np.exp(-t * 90)) * np.exp(-t * 7) * 1.6
    lick = jitter(len(t), s + 2, 14, 0.45) * jitter(len(t), s + 3, 5, 0.25)
    rush = svf(pink(len(t), s + 4), 380 + 520 * np.exp(-t * 2.5) * lick, 0.8, 'bp') * (1 - np.exp(-t * 25)) * np.exp(-t * 2.6) * lick * 1.5
    body = lp(pink(len(t), s + 5), 1400) * (1 - np.exp(-t * 20)) * np.exp(-t * 3.2) * lick * 0.6
    cr = lp(crackle(d, 60, 25, s + 6, (900, 4000)), 4500) * np.exp(-t * 2.2) * 0.35
    return wh + rush + body + cr
def W2_L():  # LARGE: the long W2 roar with low-end weight through 4 hops, a FIRE BLAZE bursting on the 4th landing (peak 0.65 s), smooth fade (Erik t1381u)
    d = 1.4; b = np.zeros(int(SR * d)); t = T(d)
    env = np.where(t < 0.66, (np.clip(t, 0, 0.66) / 0.66) ** 1.4, np.exp(-(t - 0.66) / 0.18))
    roar = svf(pink(len(t), 201), 260 + 1500 * ramp(t, 0, 0.66, 1.3), 0.9, 'lp') * env * jitter(len(t), 202, 7, 0.3)
    low = lp(brown(len(t), 206), 170) * 2.2 * env * jitter(len(t), 207, 9, 0.35)
    b += roar * 1.25 + low * 0.7; place(b, gust(0.3, 500, 2200, 1.3, 205, 1.2, 0.14, 0.07) * 0.55, 0.2); place(b, gust(0.4, 500, 3200, 1.3, 203, 1.2, 0.18, 0.1) * 1.2, 0.49)
    for i, l in enumerate([0.2, 0.35, 0.5]): place(b, puff(204 + i, 700 * (1 + 0.15 * i), 0.1, 0.6 * (0.8 + 0.15 * i)), l - 0.03)
    place(b, blaze(0.75, 210) * 1.15, 0.635)
    b = lp(b, 9000, 4); x = hp(b, 45); x = x / (np.max(np.abs(x)) + 1e-9); x = np.tanh(x * 1.6) / np.tanh(1.6)  # gentle saturation, no hard clip
    n = int(0.004 * SR); x[:n] *= np.linspace(0, 1, n); n = int(0.25 * SR); x[-n:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, n)))  # 250 ms cosine fade tail
    return x / np.max(np.abs(x)) * 10 ** (-1.6 / 20)  # -1.6 dBFS before mp3 (decoded peak stays under -1 dBFS)
def tiers(out):
    os.makedirs(out, exist_ok=True)
    for name, fn in (('egy_W2_s', W2_S), ('egy_W2_m', W2_M), ('egy_W2_l', W2_L)):
        x = fn(); w = os.path.join(out, name + '.wav')
        with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.round(x * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '80k', os.path.join(out, name + '.mp3')], check=True)
        rms = [round(float(np.sqrt(np.mean(x[j:j + 2205] ** 2))), 2) for j in range(0, len(x) - 2205, 2205)]
        print(name, round(len(x) / SR, 2), 's peak', round(float(np.max(np.abs(x))), 3), 'rms/50ms', rms, flush=True)
ALL = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10]
def main(out):
    os.makedirs(out, exist_ok=True)
    for i, fn in enumerate(ALL, 1):
        x = fn(); w = os.path.join(out, 'egy_W%d.wav' % i)
        with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.round(x * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(out, 'egy_W%d.mp3' % i)], check=True)
        rms = [round(float(np.sqrt(np.mean(x[j:j + 4410] ** 2))), 2) for j in range(0, len(x) - 4410, 4410)]
        print('W%d' % i, round(len(x) / SR, 2), 's peak', round(float(np.max(np.abs(x))), 3), 'rms/100ms', rms, flush=True)
if __name__ == '__main__':
    if '--tiers' in sys.argv: tiers(sys.argv[1])
    else: main(sys.argv[1] if len(sys.argv) > 1 else '.')
