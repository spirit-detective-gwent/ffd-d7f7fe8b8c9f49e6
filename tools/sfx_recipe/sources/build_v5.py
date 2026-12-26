import numpy as np, subprocess, wave, json, os
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve, lfilter
os.chdir('/workspace/elevenlabs_proto/layered_punch')
SR = 48000

def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1,2).astype(np.float64)

def save(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def db(v): return float(20*np.log10(float(v) + 1e-12))
def peak(x): return float(np.max(np.abs(x)))
def peak_idx(x): return int(np.argmax(np.max(np.abs(x), axis=1)))
def rms_db(x): return float(db(np.sqrt(np.mean(x**2))))
def ms(n): return int(round(n * SR / 1000.0))

def onset_idx(x, rel_db=-40):
    a = np.max(np.abs(x), axis=1)
    idx = np.where(a > np.max(a) * 10**(rel_db/20))[0]
    return int(idx[0])

def trim_lead(x, rel_db=-45, pad=0.003):
    s = max(0, onset_idx(x, rel_db) - int(pad*SR))
    return x[s:], s

def trim_tail(x, rel_db=-60, pad=0.03):
    a = np.max(np.abs(x), axis=1)
    idx = np.where(a > np.max(a) * 10**(rel_db/20))[0]
    return x[:min(len(x), idx[-1] + int(pad*SR))]

def fade_edges(x, fin=0.002, fout=0.02):
    x = x.copy()
    n1, n2 = int(fin*SR), int(fout*SR)
    if n1: x[:n1] *= np.linspace(0, 1, n1)[:, None]
    if n2 and len(x) > n2: x[-n2:] *= np.linspace(1, 0, n2)[:, None]
    return x

def prep(x):
    y, s = trim_lead(x)
    return fade_edges(trim_tail(y), fout=0.015), s

def norm_peak(x):
    return x / (peak(x) + 1e-12)

def hp(x, fc, order=4):
    return sosfiltfilt(butter(order, fc, btype='high', fs=SR, output='sos'), x, axis=0)
def lp(x, fc, order=4):
    return sosfiltfilt(butter(order, fc, btype='low', fs=SR, output='sos'), x, axis=0)

def peaking(x, f0, gain_db, Q):
    A = 10**(gain_db/40.0)
    w0 = 2*np.pi*f0/SR
    alpha = np.sin(w0)/(2*Q)
    b = np.array([1 + alpha*A, -2*np.cos(w0), 1 - alpha*A])
    a = np.array([1 + alpha/A, -2*np.cos(w0), 1 - alpha/A])
    return lfilter(b/a[0], a/a[0], x, axis=0)

def place(buf, x, start, g):
    start = int(round(start))
    if start < 0:
        x = x[-start:]
        start = 0
    end = min(len(buf), start + len(x))
    if end > start:
        buf[start:end] += x[:end-start] * g

def softclip(x, drive):
    p = peak(x)
    y = np.tanh(drive * x / p) / np.tanh(drive)
    return y * p

def limit(x, thresh, knee=0.6):
    a = np.max(np.abs(x), axis=1)
    over = a / thresh
    g = np.ones_like(a)
    m = over > 1
    comp = thresh * (1 + knee*np.tanh((over[m]-1)/knee))
    g[m] = comp / a[m]
    w = int(0.0015*SR)
    k = np.hanning(w*2+1); k /= k.sum()
    gs = np.convolve(g, k, mode='same')
    gs = np.minimum(gs, g)
    return x * gs[:, None]

def finish(x, peak_db=-1.8, target_rms=-19.8):
    x = x * 10**((peak_db - db(peak(x)))/20)
    if rms_db(x) >= target_rms - 0.05:
        return x
    lo, hi = 0.05, 1.0
    best = x
    for _ in range(24):
        mid = (lo+hi)/2
        y = limit(x, mid*peak(x))
        y = y * 10**((peak_db - db(peak(y)))/20)
        if rms_db(y) < target_rms:
            hi = mid
        else:
            lo = mid
        best = y
    return best

pre_wind = norm_peak(load('pre_wind_whoosh_v4_48k.wav'))
slap = norm_peak(prep(load('layer_face_slap_48k.wav'))[0])
jaw = norm_peak(prep(load('layer_jaw_smack_48k.wav'))[0])
sub_only = norm_peak(load('sub_only_48k.wav'))
sub_pitched = norm_peak(resample_poly(sub_only, 5, 4, axis=0))

def room_ir(decay_ms, lp_hz, hp_hz, seed, width=1.0, predelay_ms=7.0, attack_ms=3.0):
    rng = np.random.default_rng(seed)
    n = ms(decay_ms + 40)
    t = np.arange(n) / SR
    tau = (decay_ms/1000.0) / np.log(1000.0)
    env = np.exp(-t / tau)
    atk = ms(attack_ms)
    env[:atk] *= 0.5 - 0.5*np.cos(np.linspace(0, np.pi, atk))
    fo = ms(25)
    env[-fo:] *= np.linspace(1, 0, fo)
    common = rng.standard_normal(n)
    left = rng.standard_normal(n)
    right = rng.standard_normal(n)
    corr = 1.0 - width
    L = corr*common + width*left
    R = corr*common + width*right
    ir = np.stack([L, R], axis=1) * env[:, None]
    if hp_hz:
        ir = hp(ir, hp_hz, 4)
    if lp_hz:
        ir = lp(ir, lp_hz, 4)
    ir = ir / (np.sqrt(np.mean(ir**2)) * np.sqrt(n) + 1e-12)
    pre = np.zeros((ms(predelay_ms), 2))
    return np.concatenate([pre, ir], axis=0)

def convolve_stereo(x, ir):
    return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in range(2)], axis=1)

def wet_level(dry, wet, rel_db):
    d = np.sqrt(np.mean(dry**2))
    w = np.sqrt(np.mean(wet**2))
    return wet * (d / (w + 1e-12)) * 10**(rel_db/20)

def build(style):
    buf_len = ms(2800)
    buf = np.zeros((buf_len, 2))
    impact = ms(560)

    sl = norm_peak(softclip(slap, 1.6))
    sl = sl + style['slap_presence'] * norm_peak(hp(sl, 1800, 2)) * peak(sl)
    sl = norm_peak(sl)

    jw = norm_peak(softclip(jaw, style.get('jaw_drive', 1.3)))
    if style.get('jaw_warm_db'):
        jw = peaking(jw, 270, style['jaw_warm_db'], 0.95)
        jw = norm_peak(jw)

    dry = np.zeros((buf_len, 2))
    place(dry, sl, impact - peak_idx(sl), style['g_slap'])
    place(dry, jw, impact - peak_idx(jw), style['g_jaw'])

    place(buf, pre_wind, impact - ms(style['lead_ms']) - peak_idx(pre_wind), style['g_pre'])
    buf += dry
    place(buf, sub_only, impact - peak_idx(sub_only), style['g_sub'])
    if style.get('g_subpitch'):
        place(buf, sub_pitched, impact - peak_idx(sub_pitched), style['g_subpitch'])

    ir = room_ir(style['decay_ms'], style['ir_lp'], style['ir_hp'], style['seed'],
                 width=style['width'], predelay_ms=style['predelay_ms'], attack_ms=style['attack_ms'])
    wet = convolve_stereo(dry, ir)
    if len(wet) >= buf_len:
        wet = wet[:buf_len]
    else:
        wet = np.pad(wet, ((0, buf_len-len(wet)), (0, 0)))
    wet = wet_level(dry[impact-ms(5):impact+ms(60)], wet, style['wet_db'])
    gate = impact - ms(2)
    if gate > 0:
        wet[:gate] *= (np.linspace(0, 1, gate) ** 2)[:, None]
    buf += wet

    buf = softclip(buf, style.get('sat_drive', 1.35))

    a = np.max(np.abs(buf), axis=1)
    nz = np.where(a > peak(buf) * 10**(-58/20))[0]
    s = max(0, nz[0] - ms(4))
    e = min(len(buf), nz[-1] + ms(35))
    out = fade_edges(buf[s:e], fin=0.003, fout=0.030)
    return out, impact - s

styles = {
 'a': dict(lead_ms=115, g_pre=0.76, g_slap=1.55, slap_presence=0.75, g_jaw=0.58, g_sub=0.60,
           decay_ms=240, ir_lp=3200, ir_hp=160, seed=11, width=0.72, predelay_ms=8, attack_ms=4,
           wet_db=-11.5, sat_drive=1.35),
 'b': dict(lead_ms=115, g_pre=0.76, g_slap=1.50, slap_presence=0.65, g_jaw=0.92, jaw_drive=1.45, jaw_warm_db=4.0,
           g_sub=0.66, decay_ms=180, ir_lp=3000, ir_hp=140, seed=23, width=0.55, predelay_ms=6, attack_ms=3,
           wet_db=-13.0, sat_drive=1.85),
 'c': dict(lead_ms=115, g_pre=0.89, g_slap=1.70, slap_presence=1.05, g_jaw=0.55, g_sub=0.72, g_subpitch=0.38,
           decay_ms=320, ir_lp=2800, ir_hp=200, seed=37, width=1.0, predelay_ms=12, attack_ms=6,
           wet_db=-9.5, sat_drive=1.40),
}

outs = {}
for k, st in styles.items():
    y, imp = build(st)
    y = finish(y, peak_db=-1.8, target_rms=-19.8)
    outs[k] = (y, imp)
    print(k, 'dur %.3f rms %.2f peak %.2f impact %.1fms' % (len(y)/SR, rms_db(y), db(peak(y)), imp/SR*1000))

save('layered_heavy_v5a_room_bloom.wav', outs['a'][0])
save('layered_heavy_v5b_heavy_meaty.wav', outs['b'][0])
save('layered_heavy_v5c_anime_impact.wav', outs['c'][0])
json.dump({k: {'impact_s': outs[k][1]/SR} for k in outs}, open('v5_impacts.json','w'))
