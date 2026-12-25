import numpy as np, subprocess, wave, json, os
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve, lfilter
from fractions import Fraction
os.chdir('/workspace/elevenlabs_proto/ryo_sfx_tiers')
SRC = '/workspace/elevenlabs_proto/layered_punch/'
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

def finish(x, peak_db=-1.8, target_rms=-19.65):
    x = x * 10**((peak_db - db(peak(x)))/20)
    if rms_db(x) > target_rms + 0.15:
        x = x * 10**((target_rms - rms_db(x))/20)
        return x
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

def pitch(x, rate):
    # rate < 1 plays slower and deeper
    frac = Fraction(1.0/rate).limit_denominator(80)
    return resample_poly(x, frac.numerator, frac.denominator, axis=0)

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

def impact_env(x, peak_i, hold_ms, decay_ms):
    """Keep the attack through a short hold after the crunch/burst peak, then decay.
    Turns a sustained generated texture into one impact. Not a delay."""
    x = x.copy()
    hold = int(peak_i + ms(hold_ms))
    n = ms(decay_ms)
    if hold < len(x):
        t = np.arange(len(x) - hold) / SR
        tau = (decay_ms/1000.0) / np.log(1000.0)
        env = np.exp(-t / tau)
        x[hold:] *= env[:, None]
    # final fade
    fo = ms(18)
    if len(x) > fo:
        x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return x

def fade_after(x, start_ms, fade_ms):
    x = x.copy()
    s = ms(start_ms)
    n = ms(fade_ms)
    if s < len(x):
        e = min(len(x), s+n)
        x[s:e] *= np.linspace(1, 0, e-s)[:, None]
        x[e:] = 0
    return x

# ---- sources ----
pre_wind = norm_peak(load(SRC + 'pre_wind_whoosh_v4_48k.wav'))
slap_raw, slap_trim = prep(load(SRC + 'layer_face_slap_48k.wav'))
jaw_raw, jaw_trim = prep(load(SRC + 'layer_jaw_smack_48k.wav'))
slap = norm_peak(slap_raw)
jaw = norm_peak(jaw_raw)
sub_only = norm_peak(load(SRC + 'sub_only_48k.wav'))

skull_dec = load('layer_headbutt_skull_48k.wav')
flame_dec = load('layer_flame_burst_48k.wav')
# leading silence: both start almost immediately; trim only true dead air
skull_trim_s = max(0, onset_idx(hp(skull_dec, 250), -36) - ms(3))
flame_trim_s = max(0, onset_idx(hp(flame_dec, 250), -36) - ms(3))
skull = skull_dec[skull_trim_s:]
flame = flame_dec[flame_trim_s:]
# drop the late low rumble pulses after the crunch/roar body
skull = fade_after(skull, 400, 45)
flame = fade_after(flame, 470, 55)
skull = fade_edges(skull, fin=0.002, fout=0.012)
flame = fade_edges(flame, fin=0.002, fout=0.012)
save('layer_headbutt_skull_trimmed_48k.wav', skull)
save('layer_flame_burst_trimmed_48k.wav', flame)

def band_peak(x, lo=250):
    return peak_idx(hp(x, lo))

skull_pk = band_peak(skull)
flame_pk = band_peak(flame)
print('skull trim %.1fms dur %.3f crunch peak %.1fms' % (skull_trim_s/SR*1000, len(skull)/SR, skull_pk/SR*1000))
print('flame trim %.1fms dur %.3f burst peak %.1fms' % (flame_trim_s/SR*1000, len(flame)/SR, flame_pk/SR*1000))

def slap_proc(x, presence):
    sl = norm_peak(softclip(x, 1.6))
    sl = sl + presence * norm_peak(hp(sl, 1800, 2)) * peak(sl)
    return norm_peak(sl)

def jaw_proc(x, drive=1.3, warm_db=0.0):
    jw = norm_peak(softclip(x, drive))
    if warm_db:
        jw = peaking(jw, 270, warm_db, 0.95)
        jw = norm_peak(jw)
    return jw

def apply_bloom(buf, dry, impact, style):
    ir = room_ir(style['decay_ms'], style['ir_lp'], style['ir_hp'], style['seed'],
                 width=style['width'], predelay_ms=style['predelay_ms'], attack_ms=style['attack_ms'])
    wet = convolve_stereo(dry, ir)
    buf_len = len(buf)
    if len(wet) >= buf_len:
        wet = wet[:buf_len]
    else:
        wet = np.pad(wet, ((0, buf_len-len(wet)), (0, 0)))
    wet = wet_level(dry[max(0, impact-ms(5)):impact+ms(60)], wet, style['wet_db'])
    gate = impact - ms(2)
    if gate > 0:
        wet[:gate] *= (np.linspace(0, 1, gate) ** 2)[:, None]
    buf += wet
    return buf

def crop(buf):
    a = np.max(np.abs(buf), axis=1)
    nz = np.where(a > peak(buf) * 10**(-58/20))[0]
    s = max(0, nz[0] - ms(4))
    e = min(len(buf), nz[-1] + ms(35))
    return fade_edges(buf[s:e], fin=0.003, fout=0.030), s

BLOOM = dict(ir_lp=2800, ir_hp=200, width=1.0, predelay_ms=12, attack_ms=6, wet_db=-9.5)

def build_heavy(kind):
    buf_len = ms(3200)
    buf = np.zeros((buf_len, 2))
    dry = np.zeros((buf_len, 2))
    impact = ms(620)
    if kind == 'a':
        lead = 120
        sl = slap_proc(pitch(slap, 0.88), 1.05)
        jw = jaw_proc(pitch(jaw, 0.88), 1.3)
        g_slap, g_jaw, g_pre = 1.70, 0.55, 0.89
        subs = [(sub_only, 0.72), (pitch(sub_only, 0.78), 0.42)]
        st = dict(BLOOM, decay_ms=340, seed=41, sat_drive=1.40)
    else:
        lead = 125
        sl = slap_proc(pitch(slap, 0.82), 0.85)
        sl = norm_peak(softclip(sl, 1.7))
        jw = jaw_proc(pitch(jaw, 0.82), 1.55, warm_db=3.5)
        jw = norm_peak(softclip(jw, 1.8))
        g_slap, g_jaw, g_pre = 1.62, 0.78, 0.86
        subs = [(pitch(sub_only, 0.72), 0.95), (sub_only, 0.28)]
        st = dict(BLOOM, decay_ms=360, seed=53, sat_drive=1.55, wet_db=-9.0)
    place(dry, sl, impact - peak_idx(sl), g_slap)
    place(dry, jw, impact - peak_idx(jw), g_jaw)
    place(buf, pre_wind, impact - ms(lead) - peak_idx(pre_wind), g_pre)
    buf += dry
    for sx, g in subs:
        place(buf, sx, impact - peak_idx(sx), g)
    buf = apply_bloom(buf, dry, impact, st)
    buf = softclip(buf, st['sat_drive'])
    out, s = crop(buf)
    return out, impact - s, dry

def snappy_wind():
    w = pre_wind.copy()
    # slightly brighter and shorter tail so the headbutt whoosh snaps
    w = w + 0.35 * hp(w, 1800, 2)
    w = norm_peak(w)
    # shorten tail after its peak
    pk = peak_idx(w)
    end = min(len(w), pk + ms(150))
    w = w[:end].copy()
    fo = ms(40)
    w[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return w

def build_head(kind):
    buf_len = ms(3200)
    buf = np.zeros((buf_len, 2))
    dry = np.zeros((buf_len, 2))
    impact = ms(620)
    if kind == 'a':
        lead = 105
        wind = snappy_wind()
        sk = norm_peak(impact_env(skull, skull_pk, 28, 130))
        sk_pk = band_peak(sk)
        jw = jaw_proc(jaw, 1.35)
        place(dry, sk, impact - sk_pk, 1.55)
        place(dry, jw, impact - peak_idx(jw), 0.45)
        place(buf, wind, impact - ms(lead) - peak_idx(wind), 0.82)
        place(buf, sub_only, impact - peak_idx(sub_only), 0.78)
        st = dict(BLOOM, decay_ms=300, seed=61, sat_drive=1.38, wet_db=-10.0)
    else:
        lead = 115
        wind = pre_wind
        sk0 = pitch(skull, 0.85)
        sk = norm_peak(impact_env(sk0, band_peak(sk0), 40, 180))
        sk_pk = band_peak(sk)
        sl = slap_proc(slap, 1.05)
        place(dry, sk, impact - sk_pk, 1.62)
        place(dry, sl, impact - peak_idx(sl), 0.35)
        place(buf, wind, impact - ms(lead) - peak_idx(wind), 0.88)
        place(buf, sub_only, impact - peak_idx(sub_only), 0.55)
        sb = pitch(sub_only, 0.76)
        place(buf, sb, impact - peak_idx(sb), 0.72)
        st = dict(BLOOM, decay_ms=340, seed=67, sat_drive=1.48, wet_db=-9.4)
    buf += dry
    buf = apply_bloom(buf, dry, impact, st)
    buf = softclip(buf, st['sat_drive'])
    out, s = crop(buf)
    return out, impact - s

def build_ember(kind, heavy_kind):
    # rebuild heavy dry impact, add flame, then one bloom of the requested length
    buf_len = ms(3600)
    buf = np.zeros((buf_len, 2))
    dry = np.zeros((buf_len, 2))
    impact = ms(700)
    if heavy_kind == 'a':
        lead = 120
        sl = slap_proc(pitch(slap, 0.88), 1.05)
        jw = jaw_proc(pitch(jaw, 0.88), 1.3)
        g_slap, g_jaw, g_pre = 1.55, 0.50, 0.84
        subs = [(sub_only, 0.70), (pitch(sub_only, 0.78), 0.40)]
        fl = norm_peak(impact_env(flame, flame_pk, 45, 210))
        fl_pk = band_peak(fl)
        # lead-in: flame high peak lands on impact, so its attack leads into the hit
        place(buf, fl, impact - fl_pk, 0.72)
        place(dry, fl, impact - fl_pk, 0.55)
        st = dict(BLOOM, decay_ms=360, seed=71, sat_drive=1.42, wet_db=-9.2)
    else:
        lead = 130
        sl = slap_proc(pitch(slap, 0.82), 0.85)
        sl = norm_peak(softclip(sl, 1.7))
        jw = jaw_proc(pitch(jaw, 0.82), 1.55, warm_db=3.5)
        jw = norm_peak(softclip(jw, 1.8))
        g_slap, g_jaw, g_pre = 1.48, 0.72, 0.80
        subs = [(pitch(sub_only, 0.72), 1.05), (sub_only, 0.30)]
        # slightly wider fiery lead-in: stretch flame a touch so the roar arrives earlier
        fl0 = pitch(flame, 0.92)
        fl = norm_peak(impact_env(fl0, band_peak(fl0), 70, 300))
        fl_pk = band_peak(fl)
        place(buf, fl, impact - fl_pk, 1.05)
        place(dry, fl, impact - fl_pk, 0.78)
        # extra deep shockwave just after impact
        shock = pitch(sub_only, 0.72)
        place(buf, shock, impact + ms(18) - peak_idx(shock), 0.55)
        st = dict(BLOOM, decay_ms=400, seed=79, sat_drive=1.50, wet_db=-8.6, width=1.0)
    place(dry, sl, impact - peak_idx(sl), g_slap)
    place(dry, jw, impact - peak_idx(jw), g_jaw)
    place(buf, pre_wind, impact - ms(lead) - peak_idx(pre_wind), g_pre)
    buf += dry
    for sx, g in subs:
        place(buf, sx, impact - peak_idx(sx), g)
    buf = apply_bloom(buf, dry, impact, st)
    buf = softclip(buf, st['sat_drive'])
    out, s = crop(buf)
    return out, impact - s

results = {}
ha, ia, _ = build_heavy('a')
hb, ib, _ = build_heavy('b')
hda, ida = build_head('a')
hdb, idb = build_head('b')
ea, iea = build_ember('a', 'a')
eb, ieb = build_ember('b', 'b')

items = [
    ('heavy_punch_a.wav', ha, ia),
    ('heavy_punch_b.wav', hb, ib),
    ('headbutt_a.wav', hda, ida),
    ('headbutt_b.wav', hdb, idb),
    ('ember_breaker_a.wav', ea, iea),
    ('ember_breaker_b.wav', eb, ieb),
]
meta = {}
for name, y, imp in items:
    y = finish(y, peak_db=-1.8, target_rms=-19.65)
    # hard safety
    if peak(y) > 10**(-1.8/20) + 1e-6:
        y = y * (10**(-1.8/20) / peak(y))
    save(name, y)
    clip = int(np.sum(np.abs(y) >= 0.999))
    meta[name] = dict(dur=len(y)/SR, rms=rms_db(y), peak=db(peak(y)), impact_ms=imp/SR*1000, clip=clip)
    print('%-22s dur %.3f rms %.2f peak %.2f impact %.1fms clip %d' % (name, len(y)/SR, rms_db(y), db(peak(y)), imp/SR*1000, clip))

v5 = load(SRC + 'layered_heavy_v5c_anime_impact.wav')
print('v5c ref dur %.3f rms %.2f peak %.2f' % (len(v5)/SR, rms_db(v5), db(peak(v5))))
json.dump(meta, open('mix_stats.json','w'), indent=1)
