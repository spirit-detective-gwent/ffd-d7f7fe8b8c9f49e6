import sys; sys.path.insert(0, '/workspace/aoi-sfx/tools')
from render import *
ONS = [0.01, 0.21, 0.41]           # slice onsets in the current combo2_aoi / combo3_aoi (kept, so COMBO_LEAD_AOI and the hit timing stay valid)
IMP = 0.35                         # power files: the impact lands IMP s into the file
REFL = hitloud(S['slash'])         # the first strike's slash, gain 1
info = {}

# ---------- references (in-game gains, unchanged) ----------
first = mix(1.4, [(0, S['whoosh'], .7), (.58, S['slash'], 1)])
save('00_current_first', first)
save('01_current_double', S['combo2_aoi'] * .97)
save('02_current_triple', S['combo3_aoi'] * 1.13)
cur_pow = mix(1.8, [(0, S['whoosh'], .7), (.58, rate(S['slash'], .95), 1), (.60, S['katana_ring_aoi'], .7)])
save('03_current_power', cur_pow)
info['ref'] = {'first_hit_LUFS100': round(REFL, 1), 'cur_double': round(hitloud(S['combo2_aoi'] * .97), 1),
               'cur_triple': round(hitloud(S['combo3_aoi'] * 1.13), 1), 'cur_power': round(hitloud(cur_pow[int(.5 * SR):]), 1)}
VAR3 = ['slash', 'slash_b', 'slash_c']

def combo(n, hitfn, tail=1.0, duck=0.3):
    # each cut is rendered on its own, and its tail ducks to `duck` over 20 ms when the next cut lands, so every onset reads clearly
    dur = ONS[n - 1] + tail; y = np.zeros(int(dur * SR))
    for i in range(n):
        h = mix(dur, [(ONS[i] + a, x, g) for a, x, g in hitfn(i, i == n - 1)])
        if i < n - 1:
            j = int(ONS[i + 1] * SR) - int(.012 * SR); r = int(.02 * SR); env = np.ones_like(h)
            env[j:j + r] = np.linspace(1, duck, r); env[j + r:] = duck; h *= env
        y += h
    return y

# ---------- double / triple options ----------
def hA(i, last):   # Full Blade
    r = [.93, .9, .87][i]
    return [(0, rate(S[VAR3[i]], r), 1), (0, thump(95, 45, .2, .05), .35 + .15 * last), (0, body(), .3)]
def hB(i, last):   # Heavy Steel
    L = [(0, rate(S[VAR3[i]], .82), 1), (.004, rate(S['slash_c'], .9), .45), (0, thump(130, 55, .3, .09), .6), (0, body(.15, 150, 700, .045), .5)]
    if last: L.append((0, sub_boom(.6, 80, 45, .18), .45))
    return L
def hC(i, last):   # Ringing Edge
    return [(0, rate(S[VAR3[i]], .95), 1), (.003, ring([2100, 2350, 2650][i], 1.1 if last else .45, .45 if last else .16), .35), (0, thump(100, 45, .2, .06), .4)]
def hD(i, last):   # Cut & Impact
    L = [(0, rate(S[VAR3[i]], .9), 1), (.006, S['hit_b'], .45), (0, body(.12, 250, 1200, .03), .4), (0, thump(110, 50, .2, .06), .4)]
    if i > 0: L.append((-.11, swish(.11, 600, 4000), .35))
    if last: L.append((0, thump(95, 50, .35, .12), .4))
    return L
DT = {'A': (hA, 'Full Blade: the first strike\'s own slash recordings, a touch lower, full tails left ringing (no chopping) + soft thump'),
      'B': (hB, 'Heavy Steel: slash pitched way down with a second blade layer, deep thump and low body; last hit adds a sub drop'),
      'C': (hC, 'Ringing Edge: first-strike slash + a metal ring on every cut that climbs in pitch, last cut rings out'),
      'D': (hD, 'Cut & Impact: blade + a meaty body-hit under each cut, air swish between cuts, extra thump on the last')}
for k, (fn, desc) in DT.items():
    for n, tag in [(2, 'dbl'), (3, 'tri')]:
        x = level(combo(n, fn), REFL); save(f'{tag}_{k}', x)
        save(f'preview_{tag}_{k}', mix(1.4 + len(x) / SR, [(0, first, 1), (1.4, x, 1)]))
    info[f'set_{k}'] = desc

# ---------- power options (impact at IMP; the card's whoosh at -0.58 stays) ----------
def pA():
    return mix(IMP + 1.3, [(IMP - .30, swish(.30, 300, 5000), .5), (IMP, rate(S['slash'], .82), 1), (IMP + .005, rate(S['slash_b'], .9), .7),
                           (IMP, thump(140, 55, .4, .1), .8), (IMP, body(.18, 150, 800, .05), .6), (IMP, sub_boom(1.0, 85, 45, .3), .5)])
def pB():
    return mix(IMP + 1.6, [(IMP - .2, swish(.2, 800, 6000), .3), (IMP, rate(S['slash'], .9), 1), (IMP, thump(110, 42, .3, .08), .6),
                           (IMP + .003, ring(2200, 1.5, .6), .5), (IMP + .003, ring(3310, 1.2, .4, beat=5), .22)])
def pC():
    boom = lp(S['boom'], 900)
    crack = hp(noise(.08), 3000) * np.exp(-np.linspace(0, 8, int(.08 * SR)))
    return mix(IMP + 1.6, [(IMP - .30, swish(.30, 250, 4500), .55), (IMP, rate(S['slash'], .85), 1), (IMP, crack, .5),
                           (IMP + .01, boom, .75), (IMP, thump(150, 55, .4, .1), .6)])
def pD():
    un = rate(S['katana_unsheathe'], 1.1)[:int(.32 * SR)]; un = un * np.minimum(1, np.linspace(6, 0, len(un)))
    return mix(IMP + 1.3, [(0, un, .55), (IMP, rate(S['slash'], .88), 1), (IMP + .004, S['slash_c'], .5), (IMP, thump(120, 45, .3, .08), .6),
                           (IMP + .003, ring(2500, .7, .22), .3)])
def pE():
    return mix(IMP + 1.8, [(IMP - .45, reverse_swell(.45), .6), (IMP, rate(S['slash'], .85), 1), (IMP, thump(135, 55, .35, .09), .7),
                           (IMP, sub_boom(1.2, 80, 45, .4), .55), (IMP + .05, swish(.6, 2500, 300, 'fall'), .25)])
PW = {'A': (pA, 'Heavy Cleave: rising wind-up whoosh into a low double-layer slash, big thump and a sub drop'),
      'B': (pB, 'Ringing Blade+: clean slash + thump, then a long shimmering steel ring (upgrade of the current ring idea)'),
      'C': (pC, 'Thunder Cut: wind-up, slash with a crack, and a low rolling boom under it (most cinematic)'),
      'D': (pD, 'Iaido Draw: quick blade-draw shing on the wind-up, a beat of silence, then a sharp cut + thump + short ring'),
      'E': (pE, 'Shockwave: reversed ring swells into the hit, low slash + sub boom, airy whoosh tail')}
for k, (fn, desc) in PW.items():
    x = level(fn(), REFL + 1.5)    # power sits 1.5 dB over a normal hit
    save(f'pow_{k}', x)
    ctx = mix(len(x) / SR + .3, [(IMP - .58 + .3, S['whoosh'], .7), (.3, x, 1)])  # with the card's own whoosh cue
    save(f'preview_pow_{k}', mix(1.4 + len(ctx) / SR, [(0, first, 1), (1.4, ctx, 1)]))
    info[f'pow_{k}'] = desc
for k in ['01_current_double', '02_current_triple', '03_current_power']:
    pass
for tag, ref in [('dbl', '01_current_double'), ('tri', '02_current_triple'), ('pow', '03_current_power')]:
    r = rd(ref) if False else None
save('preview_current_double', mix(1.4 + .55, [(0, first, 1), (1.4, S['combo2_aoi'] * .97, 1)]))
save('preview_current_triple', mix(1.4 + .75, [(0, first, 1), (1.4, S['combo3_aoi'] * 1.13, 1)]))
save('preview_current_power', mix(1.4 + 1.8, [(0, first, 1), (1.4, cur_pow, 1)]))
json.dump(info, open(f'{OUT}/work/info.json', 'w'), indent=1); print(json.dumps(info, indent=1))
