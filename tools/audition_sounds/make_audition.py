#!/usr/bin/env python3
"""Render the v6568 handheld + arcade sound audition.

Original WebAudio-style synthesis only. Short cues use the same oscillator
types as tools/s2/s2arc.js (square / triangle / sawtooth / sine + noise drums).
Arcade music beds are loop-minded 32-bar tracks, rendered as MP3s the same
way the rest of the game's music is packed. Nothing is wired into gameplay.
"""
from __future__ import annotations

import os
import sys

import numpy as np

# Allow running from the worktree root or this folder.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from tools.audition_sounds.engine import (
    Mix, SR, biquad_lp, coin_ping, crash, db, encode_mp3, env_exp,
    fade, handheld_color, hat, highpass_dc, kick, linspace_log, match_loudness,
    measure, midi, one_pole_hp, osc, osc_sin, slam, snare, soft_clip,
    tom, tvec, write_wav,
)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WAV = os.path.join(ROOT, "tools", "audition_sounds", "wav")
MP3_WT = os.path.join(ROOT, "tools", "audition_sounds", "mp3")
REVIEW = "/workspace/fff-testenv/out/v6568/review_sounds"
PACK_LOOP = False



def _cap_peak(x, target_db=-1.4, lift=False):
    peak = float(np.max(np.abs(x)))
    target_p = db(target_db)
    if peak <= 1e-9:
        return x
    if peak > target_p:
        return x * (target_p / peak)
    if lift:
        return x * (target_p / peak)
    return x


def _final(x, handheld=False, music=False, tail=0.0):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    if tail > 0:
        n = int(tail * SR)
        if n > 1 and len(x) > n:
            x = x.copy()
            x[-n:] *= np.linspace(1, 0, n)[:, None]
    if handheld:
        x = handheld_color(x)
        x = match_loudness(x, target_peak_db=-1.4, target_win_rms_db=-13.5, win_ms=180)
    elif music:
        x = soft_clip(x, 1.12)
        x = match_loudness(x, target_peak_db=-1.2, target_win_rms_db=-16.0, win_ms=400)
        x = x.copy()
        if PACK_LOOP:
            # loop-ready: tiny edge fades only, no chat tail
            n = int(0.008 * SR)
            if n > 1:
                x[:n] *= np.linspace(0, 1, n)[:, None]
                x[-n:] *= np.linspace(1, 0, n)[:, None]
        else:
            # tiny listen fade so the file doesn't click when it ends in chat
            fade_n = int(0.35 * SR)
            x[-fade_n:] *= np.linspace(1, 0, fade_n)[:, None]
            x[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))[:, None]
        return _cap_peak(highpass_dc(x, 28), -1.2)
    else:
        x = soft_clip(x, 1.1)
        x = match_loudness(x, target_peak_db=-1.4, target_win_rms_db=-14.0, win_ms=260)
    # stings: align peak after the highpass so files sit at -1.4 dB in chat
    return _cap_peak(highpass_dc(x, 28), -1.4, lift=True)


def _delay(x, delay_s, amt=0.18, pingpong=True):
    d = int(delay_s * SR)
    if d <= 0 or d >= len(x):
        return x
    y = x.copy()
    if pingpong:
        y[d:, 0] += amt * x[:-d, 1]
        y[d:, 1] += amt * x[:-d, 0]
        if 2 * d < len(x):
            y[2 * d:, 0] += amt * 0.4 * x[:-2 * d, 0]
            y[2 * d:, 1] += amt * 0.4 * x[:-2 * d, 1]
    else:
        y[d:] += amt * x[:-d]
    return y


# ---------------------------------------------------------------------------
# Handheld startups (KitsuneBOY / Shonen Showdown). Pulse/triangle, small.
# None of these copy a trademarked boot jingle (no repeated same-pitch Nintendo
# ding, no Sega, no famous logo intervals used as a logo).
# ---------------------------------------------------------------------------

def hh_start_1():
    """Classic fifth ding: power-on click, then E5 and a later B5."""
    m = Mix(1.05)
    m.add(0.0, one_pole_hp(np.random.default_rng(1).standard_normal(int(0.03 * SR)), 2500) * env_exp(int(0.03 * SR), 0.008) * 0.35)
    m.note("gb_pulse", 76, 0.00, 0.22, gain=0.28, a=0.003, d=0.05, s=0.4, r=0.14, width=0.5)
    m.note("gb_pulse", 83, 0.30, 0.62, gain=0.42, a=0.003, d=0.08, s=0.55, r=0.4, width=0.5)
    m.note("gb_tri", 76, 0.30, 0.55, gain=0.16, a=0.004, d=0.1, s=0.4, r=0.35)
    return _final(m.stereo(), handheld=True)


def hh_start_2():
    """Rising chime arpeggio: C5 E5 G5 C6, last note rings."""
    m = Mix(1.35)
    for i, p in enumerate((72, 76, 79, 84)):
        m.note("gb_tri", p, 0.02 + i * 0.10, 0.85 - i * 0.08, gain=0.28 if i < 3 else 0.4,
               a=0.003, d=0.08, s=0.45, r=0.55)
        m.note("gb_pulse", p, 0.02 + i * 0.10, 0.22, gain=0.12, a=0.002, d=0.04, s=0.3, r=0.12, width=0.25)
    m.note("gb_tri", 60, 0.32, 0.9, gain=0.1, a=0.01, d=0.1, s=0.4, r=0.6)
    return _final(m.stereo(), handheld=True)


def hh_start_3():
    """Logo sweep: power rustle, square rise, then a held G major triad."""
    m = Mix(1.45)
    n = int(0.09 * SR)
    m.add(0.0, one_pole_hp(np.random.default_rng(3).standard_normal(n), 1800) * env_exp(n, 0.03) * 0.3)
    m.note("gb_square", 0, 0.06, 0.38, gain=0.22, a=0.02, d=0.05, s=0.8, r=0.08,
           sweep=(55, 78), width=0.5)
    # G3 B3 D4 + G4
    for p, g in ((55, 0.16), (59, 0.18), (62, 0.2), (67, 0.26)):
        m.note("gb_pulse", p, 0.42, 0.9, gain=g, a=0.01, d=0.12, s=0.55, r=0.5, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_start_4():
    """Soft boot melody: E G A B E, gentle triangle, pocket-console logo."""
    m = Mix(1.5)
    notes = [(76, 0.00, 0.16, 0.24), (79, 0.16, 0.15, 0.24),
             (81, 0.31, 0.15, 0.26), (83, 0.46, 0.16, 0.26),
             (88, 0.66, 0.72, 0.36)]
    for p, t, d, g in notes:
        m.note("gb_tri", p, t, d, gain=g, a=0.004, d=0.05, s=0.6, r=0.2 if d < 0.4 else 0.5)
        m.note("gb_pulse", p - 12, t, d * 0.9, gain=g * 0.18, a=0.006, d=0.06, s=0.4, r=0.2, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_start_5():
    """Bright four-note fanfare, staccato pulse: C5 G5 E5 C6."""
    m = Mix(1.15)
    n = int(0.02 * SR)
    m.add(0.0, one_pole_hp(np.random.default_rng(5).standard_normal(n), 3000) * env_exp(n, 0.006) * 0.28)
    for i, p in enumerate((72, 79, 76, 84)):
        d = 0.11 if i < 3 else 0.55
        m.note("gb_pulse", p, 0.02 + i * 0.13, d, gain=0.34 if i < 3 else 0.4,
               a=0.002, d=0.03, s=0.35 if i < 3 else 0.55, r=0.06 if i < 3 else 0.4, width=0.25)
    m.note("gb_tri", 60, 0.41, 0.65, gain=0.12, a=0.008, d=0.08, s=0.4, r=0.4)
    return _final(m.stereo(), handheld=True)


def hh_start_6():
    """Crystal ping: high A6 spark, drop to D6, then F#–A confirmation."""
    m = Mix(1.25)
    m.note("gb_pulse", 93, 0.00, 0.22, gain=0.28, a=0.002, d=0.04, s=0.25, r=0.14, width=0.25)
    m.note("gb_pulse", 86, 0.16, 0.28, gain=0.26, a=0.003, d=0.05, s=0.3, r=0.16, width=0.25)
    m.note("gb_tri", 78, 0.38, 0.78, gain=0.28, a=0.006, d=0.1, s=0.5, r=0.5)
    m.note("gb_tri", 81, 0.38, 0.78, gain=0.24, a=0.006, d=0.1, s=0.5, r=0.5)
    m.note("gb_pulse", 66, 0.38, 0.7, gain=0.1, a=0.01, d=0.1, s=0.4, r=0.45, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_win_1():
    """Rising sparkle win: C–E–G–C then a tiny C–E shimmer."""
    m = Mix(1.35)
    for i, p in enumerate((72, 76, 79, 84)):
        m.note("gb_pulse", p, 0.02 + i * 0.08, 0.18 if i < 3 else 0.7, gain=0.3,
               a=0.003, d=0.04, s=0.4, r=0.1 if i < 3 else 0.45, width=0.5)
    m.note("gb_tri", 84, 0.40, 0.18, gain=0.22, a=0.003, d=0.04, s=0.3, r=0.1)
    m.note("gb_tri", 88, 0.52, 0.18, gain=0.2, a=0.003, d=0.04, s=0.3, r=0.1)
    m.note("gb_tri", 84, 0.64, 0.55, gain=0.28, a=0.003, d=0.06, s=0.45, r=0.4)
    m.note("gb_pulse", 60, 0.02, 1.1, gain=0.08, a=0.01, d=0.1, s=0.35, r=0.5, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_win_2():
    """Three staccato stabs, then a held tonic+fifth."""
    m = Mix(1.4)
    for i, p in enumerate((67, 72, 76)):
        m.note("gb_square", p, 0.02 + i * 0.16, 0.12, gain=0.32, a=0.002, d=0.03, s=0.3, r=0.06)
        m.note("gb_tri", p - 12, 0.02 + i * 0.16, 0.14, gain=0.14, a=0.003, d=0.04, s=0.3, r=0.07)
    m.note("gb_pulse", 72, 0.55, 0.75, gain=0.32, a=0.004, d=0.08, s=0.55, r=0.5, width=0.5)
    m.note("gb_pulse", 79, 0.55, 0.75, gain=0.26, a=0.004, d=0.08, s=0.55, r=0.5, width=0.5)
    m.note("gb_tri", 48, 0.55, 0.75, gain=0.14, a=0.01, d=0.1, s=0.4, r=0.5)
    return _final(m.stereo(), handheld=True)


def hh_win_3():
    """Short happy trill, then a resolving run down to a high C."""
    m = Mix(1.55)
    for i, p in enumerate((79, 81, 79, 81, 79)):
        m.note("gb_pulse", p, 0.02 + i * 0.07, 0.08, gain=0.26, a=0.002, d=0.02, s=0.3, r=0.04, width=0.25)
    seq = [(79, 0.40), (76, 0.52), (72, 0.64), (84, 0.80)]
    for p, t in seq:
        d = 0.55 if p == 84 else 0.14
        m.note("gb_tri", p, t, d, gain=0.32 if p == 84 else 0.26, a=0.003, d=0.04,
               s=0.5 if p == 84 else 0.35, r=0.4 if p == 84 else 0.07)
    m.note("gb_pulse", 60, 0.80, 0.65, gain=0.1, a=0.01, d=0.1, s=0.4, r=0.4, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_lose_1():
    """Sad descent: E5 C5 A4, then a low dull thud."""
    m = Mix(1.45)
    for i, p in enumerate((76, 72, 69)):
        m.note("gb_tri", p, 0.02 + i * 0.22, 0.28, gain=0.28, a=0.005, d=0.06, s=0.4, r=0.16)
    m.note("gb_pulse", 45, 0.72, 0.65, gain=0.22, a=0.008, d=0.12, s=0.4, r=0.4, width=0.5)
    m.note("gb_tri", 52, 0.72, 0.65, gain=0.14, a=0.01, d=0.12, s=0.35, r=0.4)
    return _final(m.stereo(), handheld=True)


def hh_lose_2():
    """Wilt: a falling pitch, then a dull E-minor dyad."""
    m = Mix(1.5)
    m.note("gb_square", 0, 0.02, 0.55, gain=0.24, a=0.01, d=0.1, s=0.5, r=0.2, sweep=(71, 52))
    m.note("gb_tri", 64, 0.62, 0.78, gain=0.22, a=0.02, d=0.15, s=0.4, r=0.5)
    m.note("gb_tri", 67, 0.62, 0.78, gain=0.16, a=0.02, d=0.15, s=0.4, r=0.5)
    m.note("gb_pulse", 40, 0.62, 0.78, gain=0.14, a=0.02, d=0.18, s=0.35, r=0.5, width=0.5)
    return _final(m.stereo(), handheld=True)


def hh_lose_3():
    """Three-note minor game-over: G, Eb, C, last one longer and quieter."""
    m = Mix(1.7)
    for i, (p, g) in enumerate(((67, 0.28), (63, 0.24), (60, 0.22))):
        d = 0.22 if i < 2 else 0.85
        m.note("gb_tri", p, 0.04 + i * 0.32, d, gain=g, a=0.006, d=0.08, s=0.4, r=0.12 if i < 2 else 0.6)
        m.note("gb_pulse", p - 12, 0.04 + i * 0.32, d, gain=g * 0.35, a=0.008, d=0.08, s=0.35, r=0.12 if i < 2 else 0.6, width=0.5)
    return _final(m.stereo(), handheld=True)


# ---------------------------------------------------------------------------
# Arcade cabinet startups / coin-in (fighting cabinet). Beefier than handheld.
# ---------------------------------------------------------------------------

def arc_start_1():
    """Coin-in: metallic clink, then a rising credit blip and a small kick."""
    m = Mix(1.35)
    m.add(0.00, coin_ping(0.24, g=0.9))
    m.add(0.05, kick(0.22, g=0.45, f0=130, f1=45))
    for i, p in enumerate((84, 88, 93)):
        m.note("square", p, 0.28 + i * 0.10, 0.12 if i < 2 else 0.32, gain=0.16,
               a=0.002, d=0.03, s=0.3, r=0.06 if i < 2 else 0.22)
    m.note("sine", 48, 0.28, 0.5, gain=0.1, a=0.01, d=0.1, s=0.4, r=0.3)
    return _final(m.stereo())


def arc_start_2():
    """Cabinet power-on: a low hum swells, then a 3-note attract jingle."""
    m = Mix(1.85)
    n = int(0.55 * SR)
    hum = osc_sin(58, n) * 0.5 + osc_sin(116, n) * 0.2
    hum *= (env_exp(n, 0.9, start=0.0, floor=1.0) if False else (np.linspace(0, 1, n) ** 1.4 * env_exp(n, 0.7)))
    # swell then fade a bit
    e = np.concatenate([np.linspace(0, 1, int(0.28 * SR)), np.linspace(1, 0.15, n - int(0.28 * SR))])
    if len(e) != n:
        e = np.linspace(0, 1, n)
        e = np.minimum(e / 0.35, 1) * env_exp(n, 0.55)
    hum = osc_sin(58, n) * e * 0.55 + osc_sin(87, n) * e * 0.18
    hum += one_pole_hp(np.random.default_rng(12).standard_normal(n), 80) * e * 0.04
    m.add(0.0, fade(hum, 0.01, 0.15), gain=0.8)
    m.add(0.42, kick(0.3, g=0.7, f0=160, f1=38))
    # A3 E4 A4
    for i, p in enumerate((57, 64, 69)):
        m.note("brass", p, 0.48 + i * 0.16, 0.28 if i < 2 else 0.7, gain=0.2 if i < 2 else 0.24,
               a=0.008, d=0.06, s=0.6, r=0.12 if i < 2 else 0.45)
        m.note("square", p + 12, 0.48 + i * 0.16, 0.16 if i < 2 else 0.4, gain=0.07, a=0.003, d=0.04, s=0.3, r=0.1)
    m.add(0.80, crash(1.0, g=0.28))
    return _final(m.stereo())


def arc_start_3():
    """Game-start fanfare: slam + stacked fifths climbing D–A, G–D, D–A."""
    m = Mix(1.7)
    m.add(0.00, slam(0.5, g=0.95, low=72))
    m.add(0.00, kick(0.28, g=0.7))
    m.add(0.02, crash(1.1, g=0.35))
    pairs = [((50, 57), 0.06), ((55, 62), 0.22), ((62, 69), 0.40)]
    for (a, b), t in pairs:
        last = t > 0.3
        m.note("brass", a, t, 0.22 if not last else 0.95, gain=0.2, a=0.006, d=0.07, s=0.55, r=0.1 if not last else 0.55)
        m.note("brass", b, t, 0.22 if not last else 0.95, gain=0.22, a=0.006, d=0.07, s=0.55, r=0.1 if not last else 0.55)
        m.note("square", b + 12, t, 0.14 if not last else 0.5, gain=0.08, a=0.003, d=0.04, s=0.3, r=0.08)
    return _final(m.stereo())


def arc_win_1():
    """Crash into a rising brass fanfare, landing on a bright C stack."""
    m = Mix(2.9)
    m.add(0.00, slam(0.55, g=1.0, low=80))
    m.add(0.00, kick(0.3, g=0.8))
    m.add(0.00, crash(1.6, g=0.55))
    for i, p in enumerate((60, 64, 67, 72)):
        m.note("brass", p, 0.16 + i * 0.14, 0.22 if i < 3 else 1.5, gain=0.2, a=0.006, d=0.06, s=0.6, r=0.1 if i < 3 else 0.8)
        m.note("square", p + 12, 0.16 + i * 0.14, 0.14 if i < 3 else 0.9, gain=0.08, a=0.003, d=0.04, s=0.35, r=0.08)
    # landing stack C3 G3 C4 E4 G4
    t = 0.16 + 3 * 0.14
    for p, g in ((48, 0.16), (55, 0.18), (60, 0.2), (64, 0.16), (67, 0.14)):
        m.note("brass", p, t, 1.55, gain=g, a=0.01, d=0.12, s=0.55, r=0.9)
    m.add(t, crash(1.4, g=0.3))
    m.add(t, kick(0.28, g=0.5))
    return _final(_delay(m.stereo(), 0.16, 0.12))


def arc_win_2():
    """Stadium stabs (C, F, G) with toms, then a final C and crash."""
    m = Mix(2.7)
    chords = [((48, 55, 60, 64), 0.00), ((53, 60, 65, 69), 0.36), ((55, 62, 67, 71), 0.72)]
    for i, (pts, t) in enumerate(chords):
        m.add(t, kick(0.24, g=0.75))
        m.add(t, snare(0.16, g=0.35))
        for j, p in enumerate(pts):
            m.note("brass", p, t, 0.26, gain=0.14 + 0.02 * j, a=0.004, d=0.05, s=0.4, r=0.1)
        if i < 2:
            m.add(t + 0.18, tom(180 - i * 30, 0.2, g=0.55))
            m.add(t + 0.28, tom(140 - i * 25, 0.22, g=0.5))
    t = 1.14
    m.add(t, slam(0.5, g=0.9, low=70))
    m.add(t, kick(0.3, g=0.7))
    m.add(t, crash(1.5, g=0.55))
    for p, g in ((48, 0.18), (55, 0.2), (60, 0.2), (64, 0.16), (72, 0.12)):
        m.note("brass", p, t, 1.4, gain=g, a=0.008, d=0.1, s=0.55, r=0.8)
    return _final(_delay(m.stereo(), 0.14, 0.1))


def arc_win_3():
    """Explosive fifths: impact, held D–A stack, sparkle run on top."""
    m = Mix(3.05)
    m.add(0.00, slam(0.65, g=1.0, low=62))
    m.add(0.00, kick(0.32, g=0.85))
    m.add(0.02, crash(1.8, g=0.6))
    for p, g in ((38, 0.16), (50, 0.2), (57, 0.22), (62, 0.18), (69, 0.14)):
        m.note("brass", p, 0.08, 2.4, gain=g, a=0.02, d=0.2, s=0.6, r=1.2)
    spark = [74, 76, 81, 86, 81, 76, 74, 81]
    for i, p in enumerate(spark):
        m.note("square", p, 0.35 + i * 0.11, 0.16, gain=0.1, a=0.003, d=0.04, s=0.3, r=0.08, pan=(i % 2) * 0.4 - 0.2)
    m.add(1.8, kick(0.28, g=0.45))
    m.add(1.8, crash(1.1, g=0.28))
    return _final(_delay(m.stereo(), 0.18, 0.14))


def arc_lose_1():
    """Heavy slam, then a descending dark brass: E C B A, with rumble."""
    m = Mix(2.9)
    m.add(0.00, slam(0.7, g=1.05, low=58))
    m.add(0.00, kick(0.35, g=0.8))
    m.add(0.02, crash(1.2, g=0.35))
    for i, p in enumerate((64, 60, 59, 57)):
        t = 0.22 + i * 0.28
        m.note("brass", p, t, 0.4 if i < 3 else 1.4, gain=0.22, a=0.01, d=0.1, s=0.5, r=0.15 if i < 3 else 0.9)
        m.note("brass", p - 12, t, 0.4 if i < 3 else 1.4, gain=0.16, a=0.012, d=0.12, s=0.5, r=0.15 if i < 3 else 0.9)
    n = int(1.8 * SR)
    rumble = osc_sin(linspace_log(55, 32, n), n) * env_exp(n, 0.7)
    m.add(0.9, rumble, gain=0.35)
    return _final(m.stereo())


def arc_lose_2():
    """Power-down: hard hit, a falling cabinet-pitch dive, dull minor at the bottom."""
    m = Mix(2.55)
    m.add(0.00, slam(0.5, g=1.0, low=75))
    m.add(0.00, snare(0.2, g=0.4))
    m.note("saw", 0, 0.12, 1.05, gain=0.18, a=0.01, d=0.15, s=0.6, r=0.2, sweep=(70, 36), lp=2200)
    m.note("square", 0, 0.18, 1.0, gain=0.08, a=0.02, d=0.2, s=0.5, r=0.2, sweep=(82, 40))
    t = 1.15
    m.add(t, kick(0.35, g=0.7, f0=110, f1=32))
    m.note("brass", 52, t, 1.2, gain=0.2, a=0.02, d=0.18, s=0.45, r=0.8)
    m.note("brass", 55, t, 1.2, gain=0.14, a=0.02, d=0.18, s=0.45, r=0.8)
    m.note("sine", 40, t, 1.2, gain=0.16, a=0.03, d=0.2, s=0.4, r=0.8)
    return _final(m.stereo())


def arc_lose_3():
    """Dissonant game-over: a tight cluster stab, then a minor descent and rumble."""
    m = Mix(3.05)
    m.add(0.00, slam(0.55, g=0.95, low=66))
    m.add(0.00, kick(0.3, g=0.7))
    # cluster: D3, Ab3, G3 (not a stock tritone-only stab; a short dark cluster)
    for p, g in ((50, 0.18), (56, 0.16), (55, 0.14), (61, 0.1)):
        m.note("brass", p, 0.04, 0.45, gain=g, a=0.004, d=0.08, s=0.35, r=0.2)
    for i, p in enumerate((62, 58, 55, 50)):
        t = 0.55 + i * 0.28
        m.note("brass", p, t, 0.35 if i < 3 else 1.4, gain=0.2, a=0.01, d=0.1, s=0.5, r=0.12 if i < 3 else 1.0)
        m.note("odd", p - 12, t, 0.35 if i < 3 else 1.4, gain=0.12, a=0.012, d=0.1, s=0.45, r=0.12 if i < 3 else 1.0)
    n = int(1.6 * SR)
    m.add(1.4, osc_sin(linspace_log(48, 28, n), n) * env_exp(n, 0.65), gain=0.32)
    m.add(1.4, crash(1.4, g=0.18))
    return _final(m.stereo())


# ---------------------------------------------------------------------------
# Arcade music beds. 32 bars, loop-minded, distinct flavors.
# ---------------------------------------------------------------------------

def _st(i, bpm):
    return i * (60.0 / bpm) / 4.0


def _put_kick_snare(m, bpm, nsteps, kick_pat, snare_pat, k_g=0.72, s_g=0.55):
    for i in range(nsteps):
        si = i % len(kick_pat)
        if kick_pat[si]:
            m.add(_st(i, bpm), kick(0.26, g=k_g * kick_pat[si], f0=148, f1=40))
        if snare_pat[si]:
            m.add(_st(i, bpm), snare(0.18, g=s_g * snare_pat[si]), pan=0.05)


def _put_hats(m, bpm, nsteps, every=2, g=0.18, open_on=None):
    open_on = open_on or set()
    for i in range(0, nsteps, every):
        is_open = (i % 16) in open_on
        m.add(_st(i, bpm), hat(0.05, g=g * (1.15 if (i % 4 == 0) else 0.8), open_=is_open),
              pan=-0.25 if (i // every) % 2 == 0 else 0.25)


def _fill(m, bpm, step, n=8):
    """Tom fill over n 16ths starting at step."""
    freqs = [220, 180, 150, 130, 110, 95, 80, 70]
    for k in range(n):
        m.add(_st(step + k, bpm), tom(freqs[k % len(freqs)], 0.14, g=0.42), pan=(k % 2) * 0.5 - 0.25)
    m.add(_st(step + n, bpm), crash(1.3, g=0.45))
    m.add(_st(step + n, bpm), kick(0.3, g=0.8))


def _bass_line(m, bpm, steps, kind="odd", g=0.22, lp=420, r=0.05):
    """steps: list of (step_index, midi, length_in_16ths)."""
    for i, p, ln in steps:
        dur = _st(ln, bpm) * 0.92
        m.note(kind, p, _st(i, bpm), dur, gain=g, a=0.004, d=0.05, s=0.7, r=r, lp=lp)


def _stab(m, bpm, step, pitches, dur_steps=2, g=0.1, kind="brass", pan=0.0):
    d = _st(dur_steps, bpm) * 0.9
    t = _st(step, bpm)
    for j, p in enumerate(pitches):
        m.note(kind, p, t + j * 0.006, d, gain=g, a=0.005, d=0.05, s=0.45, r=0.06, pan=pan)


def _lead(m, bpm, notes, kind="square", g=0.14, vib=True, pan=0.1):
    """notes: (step, midi, length_16ths, *optional gain mul)."""
    for item in notes:
        i, p, ln = item[0], item[1], item[2]
        gm = item[3] if len(item) > 3 else 1.0
        if p is None:
            continue
        m.note(kind, p, _st(i, bpm), _st(ln, bpm) * 0.9, gain=g * gm,
               a=0.004, d=0.04, s=0.55, r=0.07, vib=vib, pan=pan)


def _repeat(pattern, bars, bar_steps=16):
    out = []
    for b in range(bars):
        for (i, *rest) in pattern:
            out.append((i + b * bar_steps, *rest))
    return out


def arc_music_1():
    """Neon Turf — E minor, 140 BPM, late-80s street-brawler cabinet."""
    bpm, bars = 140, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.4)
    # drums: kick on 1 and the 'and' of 3, snare on 2 and 4. A little kick pickup.
    kpat = [1, 0, 0, 0,  0, 0, 0, 0.6,  1, 0, 0, 0,  0, 0, 1, 0]
    spat = [0, 0, 0, 0,  1, 0, 0, 0,    0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat)
    _put_hats(m, bpm, nsteps, every=2, g=0.16, open_on={14})
    for bar in (7, 15, 23, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
        # mute last snare of those bars by covering with fill; ok if it stacks
    # bass: Em | G | C | D  (root-fifth 8ths)
    roots = [40, 43, 36, 38]  # E2 G2 C2 D2
    bass = []
    for bar in range(bars):
        r = roots[bar % 4]
        # skip fill bars' last 2 beats almost — leave space
        fill = bar in (7, 15, 23, 31)
        last = 8 if fill else 16
        for s in range(0, last, 2):
            p = r if (s // 2) % 2 == 0 else r + 7
            bass.append((bar * 16 + s, p, 2))
    _bass_line(m, bpm, bass, kind="odd", g=0.24, lp=380)
    # chord stabs on beats 1 and 3 (after bar 4)
    ch = {
        0: (52, 59, 64),  # E3 B3 E4
        1: (55, 62, 67),
        2: (48, 55, 60),
        3: (50, 57, 62),
    }
    for bar in range(4, bars):
        if bar in (7, 15, 23, 31):
            continue
        for beat in (0, 8):
            _stab(m, bpm, bar * 16 + beat, ch[bar % 4], dur_steps=3, g=0.09, kind="brass")
    # lead from bar 8: original hook E-G-A-B | G-A-F#-E | E-D-E-G | A-B-G-E
    hook = [
        (0, 76, 2), (2, 79, 2), (4, 81, 2), (6, 83, 2),
        (8, 79, 2), (10, 81, 2), (12, 78, 2), (14, 76, 2),
        (16, 76, 2), (18, 74, 2), (20, 76, 2), (22, 79, 2),
        (24, 81, 2), (26, 83, 2), (28, 79, 2), (30, 76, 2),
    ]
    # play hook on bars 8-15 and 24-31 (each hook is 2 bars; repeat 4 times per 8 bars)
    for base in (8, 12, 24, 28):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in hook], kind="square", g=0.13, vib=True)
    # B section bars 16-23: higher answering phrase
    ans = [
        (0, 83, 2), (2, 81, 2), (4, 79, 2), (6, 81, 4), (10, 79, 2), (12, 76, 4),
        (16, 74, 2), (18, 76, 2), (20, 79, 2), (22, 81, 4), (26, 79, 2), (28, 83, 4),
    ]
    _lead(m, bpm, [(s + 16 * 16, p, ln) for s, p, ln in ans], kind="square", g=0.14, vib=True, pan=-0.1)
    m.add(_st(0, bpm), crash(1.4, g=0.3))
    x = _delay(m.stereo(), 60.0 / bpm * 0.75, amt=0.14)
    return _final(x, music=True)


def arc_music_2():
    """Foxfire Clash — A dorian, 160 BPM, faster shonen-fighter energy."""
    bpm, bars = 160, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.4)
    kpat = [1, 0, 0, 0.4,  0, 0, 1, 0,  1, 0, 0, 0,  0, 0, 0, 0.7]
    spat = [0, 0, 0, 0,    1, 0, 0, 0,  0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat, k_g=0.7, s_g=0.58)
    _put_hats(m, bpm, nsteps, every=1, g=0.11, open_on={12, 14})
    for bar in (7, 15, 23, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
    # bass ostinato in A dorian: A A A C D E D C  (8ths) over Am | G | F | G
    roots_bar = [45, 45, 43, 43, 41, 41, 43, 43]  # 8-bar
    ost = [0, 0, 0, 3, 5, 7, 5, 3]  # intervals from A
    bass = []
    for bar in range(bars):
        r = roots_bar[bar % 8]
        fill = bar in (7, 15, 23, 31)
        for j, iv in enumerate(ost):
            st = bar * 16 + j * 2
            if fill and j >= 4:
                break
            # keep ostinato around A but lean on the bar's root every downbeat
            p = (r if j == 0 else 45 + iv)
            bass.append((st, p, 2))
    _bass_line(m, bpm, bass, kind="saw", g=0.18, lp=480)
    # offbeat stabs
    ch = {0: (57, 60, 64), 1: (55, 59, 62), 2: (53, 57, 60), 3: (55, 59, 62)}
    for bar in range(4, bars):
        if bar in (7, 15, 23, 31):
            continue
        _stab(m, bpm, bar * 16 + 4, ch[(bar % 8) // 2], dur_steps=2, g=0.08, kind="pulse")
        _stab(m, bpm, bar * 16 + 12, ch[(bar % 8) // 2], dur_steps=2, g=0.07, kind="pulse")
    # lead hook: A5 G5 E5 D5 | E5 G5 A5 C6 | A5 G5 E5 D5 | C5 D5 E5 A5
    hook = [
        (0, 81, 2), (2, 79, 2), (4, 76, 2), (6, 74, 2),
        (8, 76, 2), (10, 79, 2), (12, 81, 2), (14, 84, 2),
        (16, 81, 2), (18, 79, 2), (20, 76, 2), (22, 74, 2),
        (24, 72, 2), (26, 74, 2), (28, 76, 2), (30, 81, 2),
    ]
    for base in (8, 12, 24, 28):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in hook], kind="saw", g=0.12, vib=True)
    # mid section long notes
    longn = [(0, 76, 8), (8, 74, 8), (16, 72, 8), (24, 74, 4), (28, 76, 4)]
    _lead(m, bpm, [(s + 16 * 16, p, ln) for s, p, ln in longn], kind="triangle", g=0.13, vib=True, pan=-0.15)
    m.add(0, crash(1.3, g=0.28))
    x = _delay(m.stereo(), 60.0 / bpm * 0.5, amt=0.15)
    return _final(x, music=True)


def arc_music_3():
    """Chuo Midnight — F# minor, 128 BPM, darker night-city cabinet groove."""
    bpm, bars = 128, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.5)
    kpat = [1, 0, 0, 0,  0, 0, 0, 0,  1, 0, 0.6, 0,  0, 0, 1, 0]
    spat = [0, 0, 0, 0,  1, 0, 0, 0.35,  0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat, k_g=0.68, s_g=0.5)
    _put_hats(m, bpm, nsteps, every=2, g=0.14, open_on={10, 14})
    # sparse crash every 8 bars
    for bar in (0, 8, 16, 24):
        m.add(_st(bar * 16, bpm), crash(1.6, g=0.28))
    for bar in (15, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
    # long bass: F# E D C#  (2 bars each in an 8-bar cycle)
    roots = [42, 42, 40, 40, 38, 38, 37, 37]
    bass = []
    for bar in range(bars):
        r = roots[bar % 8]
        for s in (0, 6, 8, 14):
            bass.append((bar * 16 + s, r if s in (0, 8) else r + 12, 4 if s in (0, 8) else 2))
    _bass_line(m, bpm, bass, kind="saw", g=0.22, lp=320, r=0.08)
    # 16th arp F#m / D / E / C#m  — F# A C#  / D F# A / E G# B / C# E G#
    arps = {
        0: (66, 69, 73),  # F#5 A5 C#6
        2: (62, 66, 69),
        4: (64, 68, 71),
        6: (61, 64, 68),
    }
    for bar in range(bars):
        triad = arps[bar % 8 if (bar % 8) in arps else (bar % 8) - 1]
        # map 1,3,5,7 to previous
        idx = (bar % 8) - ((bar % 8) % 2)
        triad = arps[idx]
        if bar in (15, 31):
            continue
        for s in range(16):
            p = triad[s % 3]
            m.note("pulse", p, _st(bar * 16 + s, bpm), _st(1, bpm) * 0.7,
                   gain=0.045, a=0.002, d=0.02, s=0.3, r=0.02, pan=(s % 2) * 0.5 - 0.25, lp=4200)
    # pads
    padch = {0: (54, 57, 61), 2: (50, 54, 57), 4: (52, 56, 59), 6: (49, 52, 56)}
    for bar in range(0, bars, 2):
        if bar in (14, 30):
            continue
        ch = padch[bar % 8]
        for p in ch:
            m.note("triangle", p, _st(bar * 16, bpm), _st(32, bpm) * 0.95,
                   gain=0.07, a=0.08, d=0.2, s=0.7, r=0.3, vib=True)
    # lead, sparse, from bar 8
    lead = [
        (0, 73, 6), (8, 71, 4), (12, 69, 4),
        (16, 68, 6), (24, 66, 4), (28, 69, 4),
        (32, 73, 4), (36, 76, 4), (40, 73, 4), (44, 71, 4),
        (48, 69, 8), (56, 68, 8),
    ]
    for base in (8, 24):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in lead if s < 64], kind="triangle", g=0.15, vib=True)
    x = _delay(m.stereo(), 60.0 / bpm * 0.75, amt=0.2)
    return _final(x, music=True)


def arc_music_4():
    """Honor Roll — C minor, 152 BPM, punk-delinquent fifth-stab energy."""
    bpm, bars = 152, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.4)
    kpat = [1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0.5, 0]
    spat = [0, 0, 0, 0,  1, 0, 0, 0,  0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat, k_g=0.78, s_g=0.62)
    _put_hats(m, bpm, nsteps, every=2, g=0.15)
    for bar in (7, 15, 23, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
    # power fifths: Cm | Ab | Bb | G
    roots = [36, 32, 34, 31]  # C2 Ab1 Bb1 G1
    bass = []
    for bar in range(bars):
        r = roots[bar % 4]
        fill = bar in (7, 15, 23, 31)
        last = 8 if fill else 16
        for s in range(0, last, 2):
            bass.append((bar * 16 + s, r if s % 4 == 0 else r + 7, 2))
    _bass_line(m, bpm, bass, kind="odd", g=0.26, lp=400)
    # aggressive stabs every bar on 1 and the 'and' of 2
    ch = {
        0: (48, 55, 60),
        1: (44, 51, 56),
        2: (46, 53, 58),
        3: (43, 50, 55),
    }
    for bar in range(bars):
        if bar in (7, 15, 23, 31):
            continue
        _stab(m, bpm, bar * 16 + 0, ch[bar % 4], dur_steps=2, g=0.12, kind="brass")
        _stab(m, bpm, bar * 16 + 6, ch[bar % 4], dur_steps=2, g=0.10, kind="brass")
    # yell hook: C5 Eb F G | F Eb D C  | G Ab G F | Eb D C G
    hook = [
        (0, 72, 2), (2, 75, 2), (4, 77, 2), (6, 79, 2),
        (8, 77, 2), (10, 75, 2), (12, 74, 2), (14, 72, 2),
        (16, 79, 2), (18, 80, 2), (20, 79, 2), (22, 77, 2),
        (24, 75, 2), (26, 74, 2), (28, 72, 2), (30, 67, 2),
    ]
    for base in (8, 12, 24, 28):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in hook], kind="square", g=0.14, vib=False)
    # gang-shout octaves on B
    for bar in range(16, 24):
        if bar == 23:
            continue
        p = 67 if bar % 2 == 0 else 72
        m.note("square", p, _st(bar * 16, bpm), _st(4, bpm), gain=0.12, a=0.003, d=0.04, s=0.4, r=0.08)
        m.note("square", p + 12, _st(bar * 16, bpm), _st(4, bpm), gain=0.08, a=0.003, d=0.04, s=0.4, r=0.08)
    m.add(0, crash(1.2, g=0.35))
    x = _delay(m.stereo(), 60.0 / bpm * 0.5, amt=0.1)
    return _final(x, music=True)


def arc_music_5():
    """Cabinet Thunder — G minor, 168 BPM, final-round / tournament rush."""
    bpm, bars = 168, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.4)
    kpat = [1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0]  # four on the floor, fast
    spat = [0, 0, 0, 0,  1, 0, 0, 0.3,  0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat, k_g=0.74, s_g=0.58)
    _put_hats(m, bpm, nsteps, every=1, g=0.10, open_on={14})
    for bar in (0, 8, 16, 24):
        m.add(_st(bar * 16, bpm), crash(1.2, g=0.32))
    for bar in (7, 15, 23, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
    # ostinato: G G Bb C | D D C Bb   (8ths) — original, not a two-note siren
    ost = [43, 43, 46, 48, 50, 50, 48, 46]
    bass = []
    for bar in range(bars):
        fill = bar in (7, 15, 23, 31)
        for j, p in enumerate(ost):
            if fill and j >= 4:
                break
            bass.append((bar * 16 + j * 2, p, 2))
    _bass_line(m, bpm, bass, kind="odd", g=0.24, lp=360)
    # brass stabs on offbeats in later sections
    stpch = (55, 58, 62)  # G3 Bb3 D4
    stpch_b = (53, 58, 62)  # F
    for bar in range(8, bars):
        if bar in (15, 23, 31):
            continue
        ch = stpch if (bar % 4) < 2 else stpch_b
        if bar >= 16:
            _stab(m, bpm, bar * 16 + 4, ch, dur_steps=2, g=0.11, kind="brass")
            _stab(m, bpm, bar * 16 + 12, ch, dur_steps=2, g=0.1, kind="brass")
        else:
            _stab(m, bpm, bar * 16 + 8, ch, dur_steps=2, g=0.09, kind="brass")
    # lead: rising menace then a landing
    hook = [
        (0, 70, 2), (2, 72, 2), (4, 74, 2), (6, 77, 4), (10, 74, 2), (12, 72, 4),
        (16, 70, 2), (18, 67, 2), (20, 70, 2), (22, 74, 4), (26, 77, 2), (28, 79, 4),
    ]
    for base in (8, 24):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in hook], kind="saw", g=0.13, vib=True)
    # B: held fifths G-D
    for bar in range(16, 24):
        if bar == 23:
            continue
        m.note("brass", 55, _st(bar * 16, bpm), _st(12, bpm), gain=0.1, a=0.02, d=0.1, s=0.7, r=0.15)
        m.note("brass", 62, _st(bar * 16, bpm), _st(12, bpm), gain=0.1, a=0.02, d=0.1, s=0.7, r=0.15)
    x = _delay(m.stereo(), 60.0 / bpm * 0.5, amt=0.13)
    return _final(x, music=True)



def arc_music_6():
    """Lotus Veil — D dorian, 136 BPM, graceful mid-tempo blade theme for Blue Lotus.

    Flowing arps and a lyrical lead, lighter drums than the brawler / thunder beds.
    Distinct from Chuo Midnight (darker, slower, denser 16ths) and Foxfire Clash (faster, more aggressive).
    """
    bpm, bars = 136, 32
    nsteps = bars * 16
    m = Mix(_st(nsteps, bpm) + 0.4)
    kpat = [1, 0, 0, 0,  0, 0, 0.45, 0,  1, 0, 0, 0,  0, 0, 0, 0]
    spat = [0, 0, 0, 0,  1, 0, 0, 0,    0, 0, 0, 0,  1, 0, 0, 0]
    _put_kick_snare(m, bpm, nsteps, kpat, spat, k_g=0.58, s_g=0.42)
    _put_hats(m, bpm, nsteps, every=2, g=0.13, open_on={10, 14})
    for bar in (0, 8, 16, 24):
        m.add(_st(bar * 16, bpm), crash(1.5, g=0.22))
    for bar in (15, 31):
        _fill(m, bpm, bar * 16 + 8, n=8)
    # D dorian roots: Dm | G | C | Am  (2 bars each in an 8-bar cycle: D D G G C C A A)
    roots = [38, 38, 43, 43, 36, 36, 33, 33]  # D2 D2 G2 G2 C2 C2 A1 A1
    bass = []
    for bar in range(bars):
        r = roots[bar % 8]
        fill = bar in (15, 31)
        for s in (0, 6, 8, 12):
            if fill and s >= 8:
                break
            bass.append((bar * 16 + s, r if s in (0, 8) else r + 7, 4 if s in (0, 8) else 3))
    _bass_line(m, bpm, bass, kind="triangle", g=0.22, lp=360, r=0.08)
    # flowing 8th arps: D F A C  /  G B D F  /  C E G B  /  A C E G
    arps = {
        0: (62, 65, 69, 72),  # D4 F4 A4 C5
        2: (67, 71, 74, 77),
        4: (60, 64, 67, 71),
        6: (69, 72, 76, 79),
    }
    for bar in range(bars):
        if bar in (15, 31):
            continue
        triad = arps[(bar % 8) - ((bar % 8) % 2)]
        for j, s in enumerate(range(0, 16, 2)):
            p = triad[j % 4]
            m.note("triangle", p, _st(bar * 16 + s, bpm), _st(2, bpm) * 0.85,
                   gain=0.07, a=0.008, d=0.04, s=0.45, r=0.06, pan=(j % 2) * 0.35 - 0.17, lp=5000)
    # soft pads
    pad = {0: (50, 53, 57), 2: (55, 59, 62), 4: (48, 52, 55), 6: (45, 48, 52)}
    for bar in range(0, bars, 2):
        if bar in (14, 30):
            continue
        for p in pad[bar % 8]:
            m.note("sine", p, _st(bar * 16, bpm), _st(32, bpm) * 0.95,
                   gain=0.07, a=0.1, d=0.2, s=0.7, r=0.35, vib=True)
    # lyrical lead: original rising-then-settle line in D dorian
    hook = [
        (0, 74, 4), (4, 72, 2), (6, 69, 2), (8, 72, 4), (12, 74, 4),
        (16, 77, 4), (20, 74, 2), (22, 72, 2), (24, 69, 6), (30, 67, 2),
        (32, 69, 4), (36, 72, 4), (40, 74, 4), (44, 72, 4),
        (48, 69, 8), (56, 67, 4), (60, 69, 4),
    ]
    for base in (8, 24):
        _lead(m, bpm, [(s + base * 16, p, ln) for s, p, ln in hook if s < 64], kind="triangle", g=0.15, vib=True, pan=0.08)
    x = _delay(m.stereo(), 60.0 / bpm * 0.75, amt=0.16)
    return _final(x, music=True)


# ---------------------------------------------------------------------------
# Catalog / render
# ---------------------------------------------------------------------------

ITEMS = [
    ("hh_start_1", hh_start_1, "Handheld startup 1 — Classic fifth ding. Power-on click, then E5 and a later B5. Short, clean, Game-Boy-ish (not the Nintendo boot)."),
    ("hh_start_2", hh_start_2, "Handheld startup 2 — Rising chime arpeggio: C–E–G–C, last note rings like a logo chime."),
    ("hh_start_3", hh_start_3, "Handheld startup 3 — Logo sweep. Soft power rustle, a rising square, then a held G-major triad."),
    ("hh_start_4", hh_start_4, "Handheld startup 4 — Soft boot melody. Gentle E–G–A–B–E triangle line, pocket-console feel."),
    ("hh_start_5", hh_start_5, "Handheld startup 5 — Bright four-note fanfare, staccato pulse: C–G–E–C."),
    ("hh_start_6", hh_start_6, "Handheld startup 6 — Crystal ping. High A spark, drop to D, then an F#–A confirmation."),
    ("hh_win_1", hh_win_1, "Handheld win 1 — Rising sparkle: a quick C-major arp and a tiny C–E shimmer."),
    ("hh_win_2", hh_win_2, "Handheld win 2 — Three staccato stabs, then a held tonic and fifth."),
    ("hh_win_3", hh_win_3, "Handheld win 3 — Short happy trill, then a run that resolves up to C."),
    ("hh_lose_1", hh_lose_1, "Handheld lose 1 — Sad descent: E–C–A, then a low dull thud."),
    ("hh_lose_2", hh_lose_2, "Handheld lose 2 — Wilt. A falling pitch, then a dull E-minor dyad."),
    ("hh_lose_3", hh_lose_3, "Handheld lose 3 — Three-note minor game-over: G, Eb, C, last note longer and quieter."),
    ("arc_start_1", arc_start_1, "Arcade startup 1 — Coin-in. Metallic clink, then a rising credit blip over a small kick."),
    ("arc_start_2", arc_start_2, "Arcade startup 2 — Cabinet power-on. A low hum swells into a 3-note attract jingle (A–E–A) with a kick and crash."),
    ("arc_start_3", arc_start_3, "Arcade startup 3 — Game-start fanfare. Slam plus climbing fifths (D–A, G–D, D–A)."),
    ("arc_win_1", arc_win_1, "Arcade win 1 — Crash into a rising brass fanfare, landing on a bright C stack. Beefy, no announcer."),
    ("arc_win_2", arc_win_2, "Arcade win 2 — Stadium stabs on C, F, and G with toms, then a final C and crash."),
    ("arc_win_3", arc_win_3, "Arcade win 3 — Explosive fifths. Impact, a held D–A stack, and a sparkle run on top."),
    ("arc_lose_1", arc_lose_1, "Arcade lose 1 — Heavy slam, then descending dark brass (E–C–B–A) with a low rumble."),
    ("arc_lose_2", arc_lose_2, "Arcade lose 2 — Power-down. Hard hit, a falling cabinet-pitch dive, dull minor at the bottom."),
    ("arc_lose_3", arc_lose_3, "Arcade lose 3 — Dissonant game-over. A tight dark cluster, a minor descent, and rumble."),
    ("arc_music_1", arc_music_1, "Arcade music 1 — Neon Turf. E minor, 140 BPM, ~55 s. Late-80s street-brawler cabinet: punchy drums, root-fifth bass, square hook."),
    ("arc_music_2", arc_music_2, "Arcade music 2 — Foxfire Clash. A dorian, 160 BPM, ~48 s. Faster shonen-fighter energy, saw lead, syncopated kick."),
    ("arc_music_3", arc_music_3, "Arcade music 3 — Chuo Midnight. F# minor, 128 BPM, ~60 s. Darker night-city groove, long bass, sparkling arps, sparse lead."),
    ("arc_music_4", arc_music_4, "Arcade music 4 — Honor Roll. C minor, 152 BPM, ~51 s. Punk-delinquent fifth stabs and a yelled hook. Instrumental, no voice."),
    ("arc_music_5", arc_music_5, "Arcade music 5 — Cabinet Thunder. G minor, 168 BPM, ~46 s. Final-round / tournament rush, four-on-the-floor, brass offbeats."),
    ("arc_music_6", arc_music_6, "Arcade music 6 — Lotus Veil. D dorian, 136 BPM, ~56 s. NEW. Graceful mid-tempo blade theme: flowing arps, a lyrical lead, lighter drums. Written for Blue Lotus."),
]




# Fighter theme map, keyed by fighter id (unchanged on v6568-hhsp; display names change).
# ryo  Kaze Tenma / Tenma      arc_music_2 Foxfire Clash
# aoi  Blue Lotus / Lotus      arc_music_6 Lotus Veil (new)
# masa The Ronin / Ronin       arc_music_4 Honor Roll
# nails Razor Rei / Masque     arc_music_3 Chuo Midnight
# goda Iron Daimyo / Ironclad  arc_music_5 Cabinet Thunder
# jin  Black Comet / Long Fang arc_music_1 Neon Turf
FG_PACK = [
    ("ryo", "arc_music_2", "fg_ryo", "Kaze Tenma / Tenma — Foxfire Clash (arc_music_2)"),
    ("aoi", "arc_music_6", "fg_aoi", "Blue Lotus / Lotus — Lotus Veil (arc_music_6, new)"),
    ("masa", "arc_music_4", "fg_masa", "The Ronin / Ronin — Honor Roll (arc_music_4)"),
    ("nails", "arc_music_3", "fg_nails", "Razor Rei / Masque — Chuo Midnight (arc_music_3)"),
    ("goda", "arc_music_5", "fg_goda", "Iron Daimyo / Ironclad — Cabinet Thunder (arc_music_5)"),
    ("jin", "arc_music_1", "fg_jin", "Black Comet / Long Fang — Neon Turf (arc_music_1)"),
]


def pack_themes():
    """Render loop-ready copies into music/fg_<id>.mp3 for AUDIO.music()."""
    global PACK_LOOP
    PACK_LOOP = True
    musdir = os.path.join(ROOT, "music")
    os.makedirs(musdir, exist_ok=True)
    by_name = {name: fn for name, fn, desc in ITEMS}
    infos = {}
    for fid, src, dest, label in FG_PACK:
        print("packing", dest, "from", src, flush=True)
        x = by_name[src]()
        wav = os.path.join(WAV, dest + "_loop.wav")
        mp3 = os.path.join(musdir, dest + ".mp3")
        write_wav(wav, x)
        encode_mp3(wav, mp3, q=2)
        infos[fid] = (dest, measure(wav), label)
        print("  %s  %.2fs  %s" % (mp3, infos[fid][1]["dur"], label), flush=True)
    PACK_LOOP = False
    return infos


def write_mapping(theme_infos=None):
    """Append the fighter-id mapping to review and tools index.txt files."""
    lines = [
        "",
        "# Shonen Showdown fighter themes (keyed by fighter id; v6568-hhsp keeps these ids",
        "# and only renames the display names: Tenma, Lotus, Ronin, Masque, Ironclad, Long Fang).",
        "# Play the player's chosen fighter theme during a match on the cabinet and the handheld.",
    ]
    for fid, src, dest, label in FG_PACK:
        extra = ""
        if theme_infos and fid in theme_infos:
            extra = "  (loop-ready %s.mp3, %.1fs)" % (dest, theme_infos[fid][1]["dur"])
        lines.append("# %s  %s.mp3  <- %s.mp3  %s%s" % (fid.ljust(5), dest, src, label, extra))
    block = "\n".join(lines) + "\n"
    for folder in (REVIEW, MP3_WT, os.path.dirname(WAV)):
        path = os.path.join(folder, "index.txt")
        prev = ""
        if os.path.exists(path):
            prev = open(path).read()
            if "Shonen Showdown fighter themes" in prev:
                prev = prev.split("# Shonen Showdown fighter themes")[0].rstrip() + "\n"
        os.makedirs(folder, exist_ok=True)
        with open(path, "w") as f:
            f.write(prev + block)
    return block


def render_one(name, fn, desc):
    print("rendering", name, flush=True)
    x = fn()
    wav = os.path.join(WAV, name + ".wav")
    mp3 = os.path.join(MP3_WT, name + ".mp3")
    rev = os.path.join(REVIEW, name + ".mp3")
    write_wav(wav, x)
    encode_mp3(wav, mp3, q=2)
    encode_mp3(wav, rev, q=2)
    info = measure(wav)
    print("  dur=%.2fs peak=%.1f dB mean=%.1f dB  %s" % (
        info["dur"], info["peak_db"], info["mean_db"], desc[:60]), flush=True)
    return info


def write_index(infos):
    lines = []
    for name, fn, desc in ITEMS:
        info = infos[name]
        lines.append("%s.mp3  (%.1fs, peak %.1f dB)  %s" % (
            name, info["dur"], info["peak_db"], desc))
    text = "\n".join(lines) + "\n"
    for folder in (REVIEW, MP3_WT, os.path.dirname(WAV)):
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, "index.txt"), "w") as f:
            f.write(text)
    return text


def main():
    global PACK_LOOP
    os.makedirs(WAV, exist_ok=True)
    os.makedirs(MP3_WT, exist_ok=True)
    os.makedirs(REVIEW, exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    do_pack = '--pack' in sys.argv[1:]
    only = set(args) if args else None
    infos = {}
    for name, fn, desc in ITEMS:
        if only and name not in only and not any(name.startswith(x) for x in only):
            continue
        infos[name] = render_one(name, fn, desc)
    if not only or (infos and (not only or all(any(n.startswith(x) or n == x for x in (only or [])) for n,_fn,_d in ITEMS if n in infos) and (not only or 'arc_music_6' in infos or len(infos) == len(ITEMS)))):
        if not only or len(infos) == len(ITEMS):
            write_index(infos)
            print("wrote index, %d files" % len(infos))
        else:
            # keep prior index lines; still refresh mapping later
            print("partial run", list(infos))
    theme_infos = pack_themes() if do_pack else None
    if do_pack or (infos and (not only or 'arc_music_6' in infos or len(infos) == len(ITEMS))):
        write_mapping(theme_infos)
        print("wrote fighter theme mapping")


if __name__ == "__main__":
    main()
