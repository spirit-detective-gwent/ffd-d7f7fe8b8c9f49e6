#!/usr/bin/env python3
"""Shared synth for the v6568 handheld/arcade sound audition.

Mirrors the Neon Game Center WebAudio helpers in tools/s2/s2arc.js
(oscillator types sine/square/sawtooth/triangle, exponential envelopes,
noise drums) plus a slightly richer band-limited path for the arcade
music beds. Original material only: no samples, no trademarked jingles.
"""
from __future__ import annotations

import math
import os
import subprocess
import wave

import numpy as np

SR = 44100
RNG = np.random.default_rng(6568)


def tvec(dur: float):
    n = max(1, int(round(dur * SR)))
    return np.arange(n, dtype=np.float64) / SR, n


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12.0)


def db(x: float) -> float:
    return 10 ** (x / 20.0)


def linspace_log(a, b, n):
    a = max(float(a), 1e-6)
    b = max(float(b), 1e-6)
    return np.exp(np.linspace(math.log(a), math.log(b), n))


def fade(x, in_s=0.004, out_s=0.06):
    n = len(x)
    y = np.array(x, dtype=np.float64, copy=True)
    ni = min(n, int(in_s * SR))
    no = min(n, int(out_s * SR))
    if ni > 1:
        y[:ni] *= np.linspace(0, 1, ni)
    if no > 1:
        y[-no:] *= np.linspace(1, 0, no)
    return y


def env_adsr(n, a=0.01, d=0.08, s=0.6, r=0.2, peak=1.0, hold=None):
    e = np.zeros(n)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    if hold is None:
        nh = max(0, n - na - nd - nr)
    else:
        nh = int(hold * SR)
    i = 0
    if na > 0:
        sl = min(na, n - i)
        e[i:i + sl] = np.linspace(0, peak, sl, endpoint=False)
        i += sl
    if nd > 0 and i < n:
        sl = min(nd, n - i)
        e[i:i + sl] = np.linspace(peak, peak * s, sl, endpoint=False)
        i += sl
    if nh > 0 and i < n:
        sl = min(nh, n - i)
        e[i:i + sl] = peak * s
        i += sl
    if i < n:
        sl = n - i
        e[i:] = np.linspace(peak * s if sl > 1 else 0, 0, sl)
    return e


def env_exp(n, tau, start=1.0, floor=0.0):
    t = np.arange(n) / SR
    return floor + (start - floor) * np.exp(-t / max(tau, 1e-4))


def env_rise(n, power=2.0):
    return np.linspace(0, 1, n) ** power


def phase_from_freq(freq, n=None):
    if np.isscalar(freq):
        n = n if n is not None else 1
        freq = np.full(n, float(freq), dtype=np.float64)
    return np.cumsum(2 * np.pi * freq / SR)


def osc_sin(freq, n=None, ph=0.0):
    if np.isscalar(freq):
        n = n if n is not None else int(SR)
        freq = np.full(n, float(freq), dtype=np.float64)
    return np.sin(phase_from_freq(freq) + ph)


def osc_partials(freq, n, kind="saw", n_harm=28, bright=0.92):
    if np.isscalar(freq):
        freq = np.full(n, float(freq), dtype=np.float64)
    y = np.zeros(n, dtype=np.float64)
    fmax = float(np.max(freq))
    harms = min(n_harm, max(2, int(18000 / max(fmax, 20))))
    for k in range(1, harms + 1):
        if kind in ("square", "odd", "tri"):
            if k % 2 == 0:
                continue
            if kind == "tri":
                amp = (1 / (k * k)) * (1 if (k % 4 == 1) else -1)
            else:
                amp = (1 / k) * (bright ** (k - 1))
        elif kind == "pulse":
            amp = (1 / k) * (bright ** (k - 1)) * (0.55 if k % 2 == 0 else 1.0)
        else:
            amp = (1 / k) * (bright ** (k - 1))
        y += amp * osc_sin(freq * k, n)
    return y * (0.85 if kind == "tri" else 0.55)


def osc_naive_square(freq, n, ph=0.0):
    if np.isscalar(freq):
        freq = np.full(n, float(freq), dtype=np.float64)
    return np.sign(np.sin(phase_from_freq(freq) + ph) + 1e-12)


def osc_naive_pulse(freq, n, width=0.25, ph=0.0):
    if np.isscalar(freq):
        freq = np.full(n, float(freq), dtype=np.float64)
    phase = np.mod(phase_from_freq(freq) + ph, 2 * np.pi)
    return np.where(phase < 2 * np.pi * width, 1.0, -1.0)


def osc_naive_tri(freq, n, ph=0.0):
    if np.isscalar(freq):
        freq = np.full(n, float(freq), dtype=np.float64)
    phase = np.mod(phase_from_freq(freq) + ph, 2 * np.pi) / (2 * np.pi)
    return 2 * np.abs(2 * phase - 1) - 1


def osc(kind, freq, n, **kw):
    kind = kind or "sine"
    if kind in ("sine", "sin"):
        return osc_sin(freq, n, kw.get("ph", 0.0))
    if kind in ("square_naive", "gb_square"):
        return osc_naive_square(freq, n, kw.get("ph", 0.0)) * 0.55
    if kind in ("pulse_naive", "gb_pulse"):
        return osc_naive_pulse(freq, n, kw.get("width", 0.25), kw.get("ph", 0.0)) * 0.55
    if kind in ("tri_naive", "gb_tri"):
        return osc_naive_tri(freq, n, kw.get("ph", 0.0)) * 0.7
    if kind in ("square", "saw", "odd", "tri", "pulse"):
        return osc_partials(
            freq, n, kind=kind if kind != "tri" else "tri",
            n_harm=kw.get("n_harm", 28), bright=kw.get("bright", 0.92),
        )
    if kind == "triangle":
        return osc_partials(freq, n, kind="tri", n_harm=kw.get("n_harm", 20))
    if kind == "sawtooth":
        return osc_partials(freq, n, kind="saw", n_harm=kw.get("n_harm", 28))
    if kind == "brass":
        a = osc_partials(freq, n, kind="saw", n_harm=20, bright=0.88)
        cents = 2 ** (7 / 1200.0)
        b = osc_partials(np.asarray(freq, dtype=np.float64) * cents if not np.isscalar(freq) else freq * cents,
                         n, kind="saw", n_harm=20, bright=0.88)
        c = osc_partials(freq, n, kind="odd", n_harm=12, bright=0.85)
        return (a + b) * 0.38 + c * 0.28
    raise ValueError("unknown osc kind: " + kind)


def white(n, rng=RNG):
    return rng.standard_normal(n)


def one_pole_lp(x, cutoff):
    x = np.asarray(x, dtype=np.float64)
    a = 1.0 - math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def one_pole_hp(x, cutoff):
    return np.asarray(x, dtype=np.float64) - one_pole_lp(x, cutoff)


def biquad_lp(x, cutoff, q=0.7):
    """RBJ lowpass, vector-friendly 1-channel loop."""
    x = np.asarray(x, dtype=np.float64)
    w0 = 2 * math.pi * cutoff / SR
    alpha = math.sin(w0) / (2 * q)
    cosw = math.cos(w0)
    b0 = (1 - cosw) / 2
    b1 = 1 - cosw
    b2 = (1 - cosw) / 2
    a0 = 1 + alpha
    a1 = -2 * cosw
    a2 = 1 - alpha
    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, xn in enumerate(x):
        yn = b0 * xn + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = yn
        x2, x1, y2, y1 = x1, xn, y1, yn
    return y


def soft_clip(x, drive=1.15):
    return np.tanh(x * drive) / math.tanh(drive)


def highpass_dc(x, cutoff=28.0):
    if x.ndim == 2:
        return np.stack([one_pole_hp(x[:, 0], cutoff), one_pole_hp(x[:, 1], cutoff)], 1)
    return one_pole_hp(x, cutoff)


# ---- drums (same idea as s2arc.js drum(): kick = sine drop, snare/hat = filtered noise) ----

def kick(dur=0.28, g=1.0, f0=150, f1=40):
    t, n = tvec(dur)
    body = osc_sin(linspace_log(f0, f1, n), n) * env_exp(n, 0.07)
    click = one_pole_hp(white(n), 1800) * env_exp(n, 0.007) * 0.45
    tick = osc_sin(2000, n) * env_exp(n, 0.004) * 0.22
    return fade((body + click + tick) * g, 0.0008, 0.04)


def snare(dur=0.2, g=1.0):
    n = int(dur * SR)
    noise = one_pole_hp(white(n), 1400)
    noise = biquad_lp(noise, 9000, 0.6) * env_exp(n, 0.055)
    body = osc_sin(200, n) * env_exp(n, 0.035) + osc_sin(320, n) * env_exp(n, 0.028) * 0.55
    return fade((body * 0.55 + noise * 0.85) * g, 0.0008, 0.03)


def hat(dur=0.055, g=1.0, open_=False):
    n = int((0.16 if open_ else dur) * SR)
    x = one_pole_hp(white(n), 7000)
    x *= env_exp(n, 0.07 if open_ else 0.016)
    return fade(x * g, 0.0004, 0.01)


def tom(freq=140, dur=0.25, g=1.0):
    n = int(dur * SR)
    body = osc_sin(linspace_log(freq, freq * 0.55, n), n) * env_exp(n, 0.09)
    click = one_pole_hp(white(n), 2000) * env_exp(n, 0.008) * 0.2
    return fade((body + click) * g, 0.001, 0.04)


def crash(dur=1.5, g=1.0):
    n = int(dur * SR)
    x = one_pole_hp(white(n), 2500) * 0.7
    for f in (520, 743, 1088, 1640, 2310, 3180, 4520):
        x += 0.07 * osc_sin(f, n, ph=f * 0.01)
    x *= env_exp(n, 0.42)
    return fade(x * g, 0.001, 0.2)


def coin_ping(dur=0.22, g=1.0):
    """Metallic coin-in, inharmonic partials (not a pitched ding)."""
    n = int(dur * SR)
    x = np.zeros(n)
    for f, a, tau in ((2650, 0.55, 0.05), (3980, 0.4, 0.04), (6120, 0.28, 0.03),
                      (1810, 0.22, 0.06), (8700, 0.12, 0.02)):
        x += a * osc_sin(f, n) * env_exp(n, tau)
    x += one_pole_hp(white(n), 4000) * env_exp(n, 0.012) * 0.22
    return fade(x * g, 0.0004, 0.04)


def slam(dur=0.55, g=1.0, low=70):
    n = int(dur * SR)
    body = osc_sin(linspace_log(low * 1.8, low * 0.45, n), n) * env_exp(n, 0.12)
    mid = osc_partials(linspace_log(180, 70, n), n, "odd", n_harm=8) * env_exp(n, 0.08) * 0.45
    noise = biquad_lp(one_pole_hp(white(n), 200), 1800) * env_exp(n, 0.07) * 0.5
    return fade((body + mid + noise) * g, 0.0006, 0.08)


# ---- mixer ----

class Mix:
    def __init__(self, dur, stereo=True):
        self.n = max(1, int(round(dur * SR)))
        self.is_stereo = stereo
        self.L = np.zeros(self.n)
        self.R = np.zeros(self.n)

    def add(self, start, sig, gain=1.0, pan=0.0):
        sig = np.asarray(sig, dtype=np.float64)
        if sig.ndim == 2:
            self.add(start, sig[:, 0], gain, -0.7 if pan == 0 else pan)
            self.add(start, sig[:, 1], gain, 0.7 if pan == 0 else pan)
            return
        i0 = int(round(start * SR))
        if i0 >= self.n or i0 + 1 < 0:
            return
        a = max(0, -i0)
        b = min(len(sig), self.n - i0)
        if b <= a:
            return
        sl = sig[a:b] * gain
        w = (pan + 1) * 0.5
        # equal-power pan
        gl = math.cos(w * math.pi / 2)
        gr = math.sin(w * math.pi / 2)
        self.L[i0 + a:i0 + b] += sl * gl
        self.R[i0 + a:i0 + b] += sl * gr

    def note(self, kind, pitch, start, dur, gain=0.2, pan=0.0,
             a=0.006, d=0.05, s=0.7, r=0.08, vib=0.0, sweep=None, lp=None, **kw):
        n = max(1, int(round(dur * SR)))
        if sweep:
            f0 = midi(sweep[0]) if sweep[0] > 20 else sweep[0]
            f1 = midi(sweep[1]) if sweep[1] > 20 else sweep[1]
            freq = linspace_log(f0, f1, n)
        else:
            f = midi(pitch) if pitch > 20 else pitch
            freq = f
            if vib:
                tt = np.arange(n) / SR
                venv = np.clip((tt - dur * 0.25) / max(dur * 0.2, 1e-3), 0, 1)
                freq = float(f) * (1 + 0.012 * venv * np.sin(2 * math.pi * 5.5 * tt))
        y = osc(kind, freq, n, **kw)
        y *= env_adsr(n, a=a, d=d, s=s, r=r)
        if lp:
            y = biquad_lp(y, lp, 0.7)
        self.add(start, y, gain, pan)
        return y

    def stereo(self):
        return np.stack([self.L, self.R], 1)

    def mono(self):
        return 0.5 * (self.L + self.R)


def peak_window_rms(x, win_ms=250):
    if x.ndim == 2:
        m = np.sqrt(np.mean(x * x, axis=1))
    else:
        m = np.abs(x)
    w = max(1, int(win_ms * 0.001 * SR))
    if len(m) < w:
        return float(np.sqrt(np.mean(m * m)))
    # moving mean of squares via cumsum
    c = np.concatenate([[0], np.cumsum(m * m)])
    ms = (c[w:] - c[:-w]) / w
    return float(math.sqrt(np.max(ms) + 1e-16))


def match_loudness(x, target_peak_db=-1.4, target_win_rms_db=-14.0, win_ms=280):
    y = np.array(x, dtype=np.float64, copy=True)
    y = highpass_dc(y, 28)
    wr = peak_window_rms(y, win_ms)
    target = db(target_win_rms_db)
    if wr > 1e-8:
        y *= target / wr
    peak = float(np.max(np.abs(y)))
    ceil = db(target_peak_db)
    if peak > ceil:
        y *= ceil / peak
    return y


def write_wav(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype(np.int16)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def encode_mp3(wav, mp3, q=2):
    os.makedirs(os.path.dirname(mp3) or ".", exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", wav,
         "-c:a", "libmp3lame", "-q:a", str(q), "-ar", str(SR), "-ac", "2",
         "-map_metadata", "-1", mp3],
        check=True,
    )


def measure(path_or_x):
    if isinstance(path_or_x, str):
        with wave.open(path_or_x, "rb") as w:
            n, ch, sr = w.getnframes(), w.getnchannels(), w.getframerate()
            raw = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768.0
            x = raw.reshape(-1, ch) if ch > 1 else raw
            dur = n / sr
    else:
        x = np.asarray(path_or_x)
        dur = (len(x) if x.ndim == 1 else len(x)) / SR
    peak = float(np.max(np.abs(x)))
    mean = float(np.sqrt(np.mean(x * x)))
    return {
        "dur": dur,
        "peak_db": 20 * math.log10(peak + 1e-12),
        "mean_db": 20 * math.log10(mean + 1e-12),
    }


def handheld_color(x):
    """Narrow, slightly dull pulse-console tone (not a real Game Boy hardware model)."""
    if x.ndim == 2:
        m = 0.5 * (x[:, 0] + x[:, 1])
        m = biquad_lp(m, 6200, 0.8)
        m = one_pole_hp(m, 120)
        # mild 8-bit rounding, very light so it stays listenable
        m = np.clip(np.round(m * 96) / 96, -1, 1)
        return np.stack([m, m], 1)
    y = biquad_lp(x, 6200, 0.8)
    y = one_pole_hp(y, 120)
    return np.clip(np.round(y * 96) / 96, -1, 1)
