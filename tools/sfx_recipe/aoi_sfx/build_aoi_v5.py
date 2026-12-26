import numpy as np, subprocess, wave, json, os
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve, lfilter
os.chdir('/workspace/elevenlabs_proto/aoi_sfx')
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

def fade_edges(x, fin=0.002, fout=0.02):
    x = x.copy()
    n1, n2 = int(fin*SR), int(fout*SR)
    if n1: x[:n1] *= np.linspace(0, 1, n1)[:, None]
    if n2 and len(x) > n2: x[-n2:] *= np.linspace(1, 0, n2)[:, None]
    return x

def norm_peak(x): return x / (peak(x) + 1e-12)
def hp(x, fc, order=4): return sosfiltfilt(butter(order, fc, btype='high', fs=SR, output='sos'), x, axis=0)
def lp(x, fc, order=4): return sosfiltfilt(butter(order, fc, btype='low', fs=SR, output='sos'), x, axis=0)
def bp(x, lo, hi, order=4): return sosfiltfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x, axis=0)

def highshelf(x, f0, gain_db, S=0.8):
    A = 10**(gain_db/40.0)
    w0 = 2*np.pi*f0/SR
    alpha = np.sin(w0)/2*np.sqrt((A+1/A)*(1/S-1)+2)
    cw = np.cos(w0)
    b = np.array([A*((A+1)+(A-1)*cw+2*np.sqrt(A)*alpha), -2*A*((A-1)+(A+1)*cw), A*((A+1)+(A-1)*cw-2*np.sqrt(A)*alpha)])
    a = np.array([(A+1)-(A-1)*cw+2*np.sqrt(A)*alpha, 2*((A-1)-(A+1)*cw), (A+1)-(A-1)*cw-2*np.sqrt(A)*alpha])
    return lfilter(b/a[0], a/a[0], x, axis=0)

def pitch(x, ratio):
    return resample_poly(x, 1000, int(round(1000*ratio)), axis=0)

def place(buf, x, start, g):
    start = int(round(start))
    if start < 0:
        x = x[-start:]; start = 0
    end = min(len(buf), start + len(x))
    if end > start:
        buf[start:end] += x[:end-start] * g

def env_decay(x, start, hold_ms, decay_ms, floor=0.0):
    x = x.copy()
    s = int(start + ms(hold_ms))
    if s < len(x):
        t = np.arange(len(x) - s) / SR
        tau = (decay_ms/1000.0) / np.log(1000.0)
        g = np.exp(-t / tau)
        x[s:] *= (floor + (1-floor)*g)[:, None]
    return x

def room_ir(decay_ms, lp_hz, hp_hz, seed, width=1.0, predelay_ms=7.0, attack_ms=3.0):
    rng = np.random.default_rng(seed)
    n = ms(decay_ms + 40)
    t = np.arange(n) / SR
    env = np.exp(-t / ((decay_ms/1000.0) / np.log(1000.0)))
    atk = ms(attack_ms)
    env[:atk] *= 0.5 - 0.5*np.cos(np.linspace(0, np.pi, atk))
    fo = ms(25); env[-fo:] *= np.linspace(1, 0, fo)
    common = rng.standard_normal(n); left = rng.standard_normal(n); right = rng.standard_normal(n)
    corr = 1.0 - width
    ir = np.stack([corr*common + width*left, corr*common + width*right], axis=1) * env[:, None]
    if hp_hz: ir = hp(ir, hp_hz, 4)
    if lp_hz: ir = lp(ir, lp_hz, 4)
    ir = ir / (np.sqrt(np.mean(ir**2)) * np.sqrt(n) + 1e-12)
    return np.concatenate([np.zeros((ms(predelay_ms), 2)), ir], axis=0)

def convolve_stereo(x, ir):
    return np.stack([fftconvolve(x[:, c], ir[:, c]) for c in range(2)], axis=1)

def wet_level(dry, wet, rel_db):
    return wet * (np.sqrt(np.mean(dry**2)) / (np.sqrt(np.mean(wet**2)) + 1e-12)) * 10**(rel_db/20)

def narrow(x, side_gain):
    m = x.mean(1); side = (x[:, 0] - x[:, 1]) / 2
    return np.stack([m + side*side_gain, m - side*side_gain], axis=1)

def transient_lift(x, amount_db, fast_ms=1.5, slow_ms=28.0):
    a = np.max(np.abs(x), axis=1)
    def smooth(sig, t_ms):
        al = np.exp(-1.0/(t_ms/1000*SR)); return lfilter([1-al], [1, -al], sig)
    ratio = smooth(a, fast_ms) / (smooth(a, slow_ms) + 1e-9)
    g = np.clip(ratio, 1.0, None) ** (amount_db/6.0)
    return x * np.minimum(g, 10**(amount_db/20))[:, None]

def smooth_env(x, win_ms):
    a = np.max(np.abs(x), axis=1)
    w = ms(win_ms); k = np.hanning(w); k /= k.sum()
    return np.sqrt(np.convolve(a**2, k, mode='same') + 1e-18)

# ---------------- wind whoosh (approved pre_wind_whoosh_v4_48k, >380 Hz) ----------------
wind0 = hp(load('../layered_punch/pre_wind_whoosh_v4_48k.wav'), 380, 6)
a0 = np.max(np.abs(wind0), axis=1)
nz = np.where(a0 > np.max(a0) * 10**(-70/20))[0]
wind0 = wind0[max(0, nz[0]-ms(2)): min(len(wind0), nz[-1]+ms(10))]

def rising_wind(dur_ms, rise_db=15.0, curve=1.35):
    """Cut the approved wind whoosh at its natural body peak and re-envelope it into a
    rising crescendo: level swells UP over the whole whoosh and crests at its very end,
    so there is no decay/dip before the impact. Same airy >380 Hz wind timbre."""
    pk = peak_idx(wind0)
    end = pk + ms(4)
    start = max(0, end - ms(dur_ms))
    w = wind0[start:end].copy()
    e = smooth_env(w, 6.0)
    n = len(w)
    u = np.linspace(0, 1, n)
    target = 10**((-rise_db * (1 - u)**curve) / 20)       # -rise_db at start -> 0 dB at crest
    g = target / (e / e.max() + 1e-9)
    # keep the gain smooth (no pumping): smooth gain over 8 ms
    k = np.hanning(ms(8)); k /= k.sum()
    g = np.convolve(g, k, mode='same')
    g = np.clip(g, 0, 10**(24/20))
    w = w * g[:, None]
    # gentle 12 ms fade-in from silence; NO fade-out: ends at full crest, 1.5 ms declick only
    fi = ms(12); w[:fi] *= (0.5 - 0.5*np.cos(np.linspace(0, np.pi, fi)))[:, None]
    fo = ms(1.5); w[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return norm_peak(w)

# ---------------- impact layers (same as v4A) ----------------
balloon = load('layer_giant_balloon_pop_trimmed_48k.wav')
balloon = norm_peak(balloon)
steel = norm_peak(load('layer_aoi_steel_thwack_trimmed_48k.wav'))
jaw = load('../layered_punch/layer_jaw_smack_48k.wav')
sub_only = norm_peak(load('../layered_punch/sub_only_48k.wav'))

ja = jaw[ms(70):].copy()[:ms(160)]
lowmid = norm_peak(fade_edges(bp(ja, 70, 900), fin=0.001, fout=0.02))

def short_sub(decay_ms=22, hold_ms=10):
    s = sub_only.copy(); pk = peak_idx(s)
    s = s[max(0, pk - ms(6)):]
    s = env_decay(s, ms(6), hold_ms, decay_ms)
    return norm_peak(fade_edges(lp(s, 110, 4), fin=0.001, fout=0.01))

def balloon_src(st):
    src = narrow(balloon.copy(), 0.08)
    src = env_decay(src, 0, 70, 260, floor=0.35)
    src = highshelf(src, 1500, 4.0)
    src = transient_lift(src, 5.0)
    if st.get('balloon_pitch'):
        src = pitch(src, st['balloon_pitch'])
    return norm_peak(src)

def build(st):
    buf_len = ms(2600)
    thud_on = ms(700)
    buf = np.zeros((buf_len, 2)); thud_bus = np.zeros((buf_len, 2)); pop_bus = np.zeros((buf_len, 2))

    wind = rising_wind(st['wind_ms'], st.get('rise_db', 15.0))
    crest = thud_on - ms(st['crest_before_thud_ms'])      # whoosh crest time
    place(buf, wind, crest - len(wind), st['g_wind'])
    # carry the whoosh PAST its crest at full crest level (natural wind body right after the
    # source peak, gain-matched) straight into the pop onset, then a short 7 ms fade under the pop.
    src_pk = peak_idx(wind0)
    pop_peak_t = crest + ms(st['crest_to_pop_peak_ms'])
    bpk_guess = ms(2.5)
    pop_on_guess = pop_peak_t - bpk_guess
    tail_len = int(pop_on_guess - crest) + ms(7)
    tail_src = wind0[src_pk + ms(3): src_pk + ms(3) + tail_len].copy()
    if len(tail_src) < tail_len:
        tail_src = np.pad(tail_src, ((0, tail_len-len(tail_src)), (0, 0)))
    # flatten the carried body so it holds the crest loudness the whole way (no decay)
    tgt = smooth_env(wind[-ms(10):], 4.0).mean()
    te = smooth_env(tail_src, 5.0)
    tg0 = np.clip(tgt / (te + 1e-9), 0.25, 10**(14/20))
    kk = np.hanning(ms(6)); kk /= kk.sum()
    tg0 = np.convolve(tg0, kk, mode='same')
    tail_src *= tg0[:, None]
    # hold at crest level until the pop onset, then fade 7 ms
    hold = max(1, int(pop_on_guess - crest) + ms(1))
    tg = np.ones(len(tail_src))
    if hold < len(tg):
        tg[hold:] = np.linspace(1, 0, len(tg)-hold)**1.2
    tail_src *= tg[:, None]
    place(buf, tail_src, crest, st['g_wind'] * st.get('tail_gain', 1.0))

    if st['thud'] == 'lowmid':
        th = env_decay(lowmid.copy(), peak_idx(lowmid), st['thud_hold'], st['thud_decay'])
        thud_on = crest + ms(st['thud_peak_after_crest_ms']) - peak_idx(th)
        place(thud_bus, th, thud_on, st['g_thud'])
    else:
        stl = norm_peak(lp(pitch(steel, st['steel_pitch']), st.get('steel_lp', 4200)))
        stl = env_decay(stl, peak_idx(stl), st['thud_hold'], st['thud_decay'])
        thud_on = crest + ms(st['thud_peak_after_crest_ms']) - peak_idx(stl)
        place(thud_bus, stl, thud_on, st['g_thud'])
    sbm = short_sub(st['sub_decay'], st['sub_hold'])
    sub_at = crest + ms(st['thud_peak_after_crest_ms']) - peak_idx(sbm)
    place(thud_bus, sbm, sub_at, st['g_sub'])
    if st.get('g_sub2'):
        sb2 = norm_peak(pitch(short_sub(st['sub_decay'] + 8, st['sub_hold'] + 4), st['sub2_pitch']))
        place(thud_bus, sb2, crest + ms(st['thud_peak_after_crest_ms']) - peak_idx(sb2), st['g_sub2'])

    bsrc = balloon_src(st)
    bpk = peak_idx(bsrc)
    pop_peak_t = crest + ms(st['crest_to_pop_peak_ms'])
    pop_on = pop_peak_t - bpk
    place(pop_bus, bsrc, pop_on, st['g_balloon'])

    buf += thud_bus + pop_bus
    dry = pop_bus + thud_bus * 0.5
    ir = room_ir(st['decay_ms'], 6500, 250, st['seed'], width=0.6, predelay_ms=9, attack_ms=4)
    wet = convolve_stereo(dry, ir)
    wet = wet[:buf_len] if len(wet) >= buf_len else np.pad(wet, ((0, buf_len-len(wet)), (0, 0)))
    wet = wet_level(pop_bus[pop_on:pop_on+ms(80)], wet, st['wet_db'])
    gate = pop_on - ms(2)
    wet[:gate] *= (np.linspace(0, 1, gate) ** 2)[:, None]
    buf += wet

    a = np.max(np.abs(buf), axis=1)
    nz = np.where(a > peak(buf) * 10**(-60/20))[0]
    s = max(0, nz[0] - ms(4)); e = min(len(buf), nz[-1] + ms(35))
    out = fade_edges(buf[s:e], fin=0.003, fout=0.030)
    whoosh_only = buf[s:e] * 0  # placeholder
    return out, dict(thud=thud_on - s, pop_on=pop_on - s, pop_peak=pop_peak_t - s, crest=crest - s, wind_len=len(wind))

def sat(x, drive):
    p = peak(x); return np.tanh(drive * x / p) / np.tanh(drive) * p

def finalize(x, peak_db=-1.5, target_rms=-19.4):
    def at(d):
        y = sat(x, d) if d > 0.01 else x
        return y * 10**((peak_db - db(peak(y)))/20)
    if rms_db(at(0)) >= target_rms: return at(0), 0.0
    lo, hi = 0.0, 6.0
    for _ in range(30):
        mid = (lo+hi)/2
        if rms_db(at(mid)) < target_rms: lo = mid
        else: hi = mid
    return at(hi), hi

styles = {
 'v5a': dict(wind_ms=125, rise_db=15, g_wind=0.62, crest_before_thud_ms=8, crest_to_pop_peak_ms=45, thud_peak_after_crest_ms=14,
             thud='lowmid', g_thud=0.40, thud_hold=22, thud_decay=30, g_sub=0.42, sub_hold=8, sub_decay=24,
             g_balloon=1.0, decay_ms=320, seed=91, wet_db=-12.0),
 'v5b': dict(wind_ms=120, rise_db=16, g_wind=0.64, crest_before_thud_ms=4, crest_to_pop_peak_ms=20, thud_peak_after_crest_ms=7,
             thud='lowmid', g_thud=0.31, thud_hold=12, thud_decay=22, g_sub=0.40, sub_hold=6, sub_decay=20,
             g_balloon=1.0, decay_ms=320, seed=93, wet_db=-12.0, tail_ms=18, tail_hold_ms=4),
 'v5c': dict(wind_ms=130, rise_db=15, g_wind=0.62, crest_before_thud_ms=8, crest_to_pop_peak_ms=40, thud_peak_after_crest_ms=14,
             thud='lowmid', g_thud=0.36, thud_hold=24, thud_decay=36, g_sub=0.50, sub_hold=10, sub_decay=30,
             g_sub2=0.30, sub2_pitch=0.78, balloon_pitch=0.90,
             g_balloon=1.0, decay_ms=350, seed=95, wet_db=-11.0),
 'v5d': dict(wind_ms=130, rise_db=15, g_wind=0.62, crest_before_thud_ms=8, crest_to_pop_peak_ms=40, thud_peak_after_crest_ms=14,
             thud='steel', steel_pitch=0.55, steel_lp=3000, g_thud=0.28, thud_hold=24, thud_decay=36,
             g_sub=0.46, sub_hold=12, sub_decay=34, g_sub2=0.34, sub2_pitch=0.72, balloon_pitch=0.85,
             g_balloon=1.0, decay_ms=370, seed=101, wet_db=-10.5),
}
files = {'v5a': 'aoi_v5a_light_tight.wav', 'v5b': 'aoi_v5b_light_instant.wav',
         'v5c': 'aoi_v5c_heavy_deep_pop.wav', 'v5d': 'aoi_v5d_heavy_boss_pop.wav'}

def env_1ms(y):
    a = np.max(np.abs(y), axis=1); w = ms(1); n = len(a)//w
    return np.array([a[i*w:(i+1)*w].max() for i in range(n)])

def analyze(y, info):
    env = env_1ms(y); P = peak(y)
    crest = int(round(info['crest']/SR*1000)); ppk = int(round(info['pop_peak']/SR*1000))
    gp = int(np.argmax(np.max(np.abs(y), axis=1))/SR*1000)
    # dip check: minimum envelope between whoosh crest-2 and pop peak, relative to crest level
    seg = env[max(0, crest-2): ppk+1]
    crest_lvl = env[max(0, crest-3):crest+2].max()
    dip = seg.min()
    imin = int(np.argmin(seg)) + max(0, crest-2)
    # monotonic rise over the whoosh: 10 ms RMS windows from whoosh start to crest
    wstart = max(0, crest - int(info['wind_len']/SR*1000))
    wins = []
    for t0 in range(wstart, crest-4, 10):
        s = y[ms(t0):ms(t0+10)]
        wins.append(round(db(np.sqrt(np.mean(s**2)) / P), 1))
    rises = all(wins[i+1] >= wins[i] - 1.0 for i in range(len(wins)-1))
    # low band share
    mono = y.mean(1)
    X = np.abs(np.fft.rfft(mono))**2; f = np.fft.rfftfreq(len(mono), 1/SR)
    low = float(X[(f >= 20) & (f < 110)].sum() / X.sum())
    pop_seg = env[ppk-2:]
    return dict(dur_s=round(len(y)/SR, 3), rms_db=round(rms_db(y), 2), peak_dbfs=round(db(P), 2),
                clipped=int(np.sum(np.abs(y) >= 0.999)),
                whoosh_start_ms=wstart, whoosh_crest_ms=crest, thud_onset_ms=round(info['thud']/SR*1000, 1),
                pop_onset_ms=round(info['pop_on']/SR*1000, 1), pop_peak_target_ms=ppk, global_peak_ms=gp,
                crest_to_pop_peak_ms=ppk - crest, global_peak_is_pop=bool(abs(gp - ppk) <= 30),
                crest_level_db=round(db(crest_lvl/P), 2), min_between_crest_and_pop_db=round(db(dip/P), 2),
                min_at_ms=imin, dip_below_crest_db=round(db(dip) - db(crest_lvl), 2),
                whoosh_rise_10ms_db=wins, whoosh_monotonic_rise=bool(rises),
                low_20_110_share=round(low, 3),
                env2ms=' '.join('%d' % round(20*np.log10(env[i]/P + 1e-9)) for i in range(max(0, wstart-4), min(len(env), ppk+120), 2)))

if __name__ == '__main__':
    stats = {}
    for k, st in styles.items():
        y, info = build(st)
        y, drive = finalize(y)
        save(files[k], y)
        s = analyze(y, info); s['file'] = files[k]; s['sat_drive'] = round(drive, 2)
        stats[k] = s
        print(k, json.dumps({kk: v for kk, v in s.items() if kk != 'env2ms'}))
        print('   env2ms:', s['env2ms'])
    json.dump(stats, open('mix_stats_v5.json', 'w'), indent=1)
