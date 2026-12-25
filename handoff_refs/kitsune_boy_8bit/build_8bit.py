
import numpy as np, soundfile as sf, json, os
from scipy.signal import butter, sosfiltfilt, resample_poly
os.chdir('/workspace/elevenlabs_proto/kitsune_boy_8bit')
SR = 48000
GBC = 11025
LEVELS = 160  # within 128-180

def load(p):
    x, sr = sf.read(p, always_2d=True)
    x = x.mean(1)
    assert sr == SR, (p, sr)
    return x

def trim(x, thr_db=-42, pre=0.012, post=0.06):
    a = np.abs(x); thr = a.max() * 10**(thr_db/20)
    nz = np.where(a > thr)[0]
    s = max(0, nz[0] - int(pre*SR)); e = min(len(x), nz[-1] + int(post*SR))
    y = x[s:e].copy()
    fi = int(0.004*SR); fo = int(0.03*SR)
    y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo)
    return y

def seg(x, a, b):
    return trim(x[int(a*SR):int(b*SR)])

def fade_tail(x, keep, fade=0.08):
    n = int(keep*SR)
    if len(x) <= n: return x
    y = x[:n].copy(); f = int(fade*SR)
    y[-f:] *= np.linspace(1, 0, f)
    return y

def varispeed_pitch(x, p0, p1, curve=1.0):
    # tape-style read: rate glides from pitch ratio p0 to p1
    n = len(x)
    out = []; pos = 0.0
    while pos < n - 1:
        frac = (pos / n) ** curve
        p = p0 + (p1 - p0) * frac
        i = int(pos); f = pos - i
        out.append(x[i]*(1-f) + x[i+1]*f)
        pos += p
    return np.array(out)

def pitch(x, p):
    return varispeed_pitch(x, p, p)

def gbc(x, levels=LEVELS):
    # 3) handheld tiny-speaker EQ applied BEFORE the crusher so the zero-order-hold staircase survives
    y = sosfiltfilt(butter(4, 260, 'highpass', fs=SR, output='sos'), x)
    bp = sosfiltfilt(butter(2, [1400, 2800], 'bandpass', fs=SR, output='sos'), y)
    y = y + (10**(4/20) - 1) * bp
    y = sosfiltfilt(butter(6, 4800, 'lowpass', fs=SR, output='sos'), y)
    # 1) downsample to 11025 Hz
    d = resample_poly(y, GBC, SR)
    # 2) uniform quantization
    peak = np.max(np.abs(d)) + 1e-12
    q = np.round(d / peak * (levels/2 - 1)) / (levels/2 - 1) * peak
    # sample-and-hold zero-order upsample back to 48 kHz (crunchy aliasing intact)
    idx = np.floor(np.arange(int(round(len(q) * SR / GBC))) * GBC / SR).astype(int)
    idx = np.clip(idx, 0, len(q)-1)
    return q[idx]

def norm(x, pk_db=-2.0):
    return x * (10**(pk_db/20) / (np.max(np.abs(x)) + 1e-12))

def save(name, x):
    x = norm(x)
    sf.write(name, x.astype(np.float32), SR, subtype='PCM_16')
    return dict(file=name, dur_s=round(len(x)/SR, 3), peak_dbfs=round(20*np.log10(np.max(np.abs(x))), 2),
                rms_dbfs=round(20*np.log10(np.sqrt(np.mean(x**2))), 2))

stats = {}
B = '../battle_pack/'; A = '../aoi_voice/battle_pack/'

m1, m2, m3 = load(B+'ryo_kiai_1.wav'), load(B+'ryo_kiai_2.wav'), load(B+'ryo_kiai_3.wav')
mh = load(B+'ryo_hurt_cheap_shot.wav')
stats['kb_f1_light_attack_8bit.wav'] = save('kb_f1_light_attack_8bit.wav', gbc(trim(m1)))
stats['kb_f1_heavy_attack_8bit.wav'] = save('kb_f1_heavy_attack_8bit.wav', gbc(pitch(trim(m2), 0.94)))
stats['kb_f1_hurt_8bit.wav'] = save('kb_f1_hurt_8bit.wav', gbc(seg(mh, 0.0, 0.73)))
ko1 = varispeed_pitch(trim(m3), 0.86, 0.66, curve=1.4)
stats['kb_f1_ko_8bit.wav'] = save('kb_f1_ko_8bit.wav', gbc(ko1, levels=140))

f1, f2, f3 = load(A+'aoi_kiai_1.wav'), load(A+'aoi_kiai_2.wav'), load(A+'aoi_kiai_3.wav')
fh = load(A+'aoi_hurt.wav')
stats['kb_f2_light_attack_8bit.wav'] = save('kb_f2_light_attack_8bit.wav', gbc(trim(f1)))
stats['kb_f2_heavy_attack_8bit.wav'] = save('kb_f2_heavy_attack_8bit.wav', gbc(trim(f2)))
stats['kb_f2_hurt_8bit.wav'] = save('kb_f2_hurt_8bit.wav', gbc(trim(f3)))
ko2 = varispeed_pitch(seg(fh, 0.27, 0.86), 0.95, 0.72, curve=1.3)
stats['kb_f2_ko_8bit.wav'] = save('kb_f2_ko_8bit.wav', gbc(ko2, levels=140))

an = load('announcer_raw_48k.wav')
fight = pitch(seg(an, 1.36, 2.10), 0.90)
ko = pitch(seg(an, 2.33, 3.62), 0.90)
stats['kb_fight.wav'] = save('kb_fight.wav', gbc(fight, levels=150))
stats['kb_ko.wav'] = save('kb_ko.wav', gbc(ko, levels=150))
stats['kb_round_one.wav'] = save('kb_round_one.wav', gbc(pitch(seg(an, 0.0, 1.30), 0.90), levels=150))

v5c = load('../layered_punch/layered_heavy_v5c_anime_impact.wav')
punch = fade_tail(trim(v5c), 0.50, 0.10)
stats['kb_punch_8bit.wav'] = save('kb_punch_8bit.wav', gbc(punch))
kick = trim(load('layer_kb_kick_48k.wav'))
stats['kb_kick_8bit.wav'] = save('kb_kick_8bit.wav', gbc(pitch(kick, 1.06)))
block = trim(load('layer_kb_block_48k.wav'))
stats['kb_block_8bit.wav'] = save('kb_block_8bit.wav', gbc(block))
hb = trim(load('../ryo_sfx_tiers/heavy_punch_b.wav'))
kohit = varispeed_pitch(hb, 1.0, 0.55, curve=1.6)
stats['kb_ko_hit_8bit.wav'] = save('kb_ko_hit_8bit.wav', gbc(kohit, levels=128))

json.dump(stats, open('clip_stats.json', 'w'), indent=1)
for k, v in stats.items(): print(v)
