"""scene_check analysis: turns a recording (frames + samples + sound/event logs) into metrics and a PASS / FAIL verdict against docs/SCENE_STANDARD.md."""
import io, json, os, re, math
import numpy as np
from PIL import Image

# ---- tunables (the same values the reference scenes were calibrated against; see README "Calibration") --------------------------------
DEF = {
  'still_ms': 700,        # (a) longest allowed stretch with no meaningful pixel change (dialogue-box frames excluded)
  'chg_frac': 0.0025,     # a frame "changed" when this share of its pixels moved by more than chg_lvl grey levels ...
  'chg_lvl': 14,
  'chg_mean': 0.45,       # ... or when the mean absolute grey difference is at least this
  'slide_px': 24,         # (b) a sprite that travels this far (world px) inside slide_win_ms ...
  'slide_win_ms': 900,    #     ... with the same pose the whole time is a slide
  'min_res': 1.5,         # (d) source pixels per CSS pixel in a close-up (3 = perfect on an iPhone 15; below 1.5 is more than 2x upscaled)
  'closeup_px': 211,      # a picture this tall (CSS px, 25% of the screen) counts as a close-up
  'closeup_area': 25000,  # ... and its visible (on-screen) area is at least this many CSS px squared (about 8% of a 390x844 screen); a thin prop or one half off screen is not a close-up
  'closeup_frames': 2,    # ... for at least this many consecutive frames before it is judged
  'tol_ms': 50,           # tolerance on the still limit (sampler jitter); capped at 50 ms
  'snd_lead_ms': 150,     # a beat's sound may be played this long before its start event is logged (the game calls AU.play, then logs the event)
  'hold_cap_ms': 3000,    # hard cap of a declared per-beat hold (still_ok_ms)
  'distort_tol': 0.10,    # GG-276 S4: a DOM actor drawn more than 10% off its source aspect ratio is distorted
  'distort_frames': 2,    # ... for at least this many consecutive samples (one-sample glitches are ignored)
  'max_gap_ms': 450,      # the sampler must see the scene at least this often, or the still check is not trustworthy (WARN)
}
BIG_IGNORE = r'^canvas|wimap|wbg|wfloor|^img\.smstill|c2prop|g5bag'   # world backdrop canvases, particle / FX canvases and the street-cleared sting card are not close-ups (a scene lists its painted canvases in big_keep)

def gray(buf, size=(98, 211)):
    return np.asarray(Image.open(io.BytesIO(buf)).convert('L').resize(size, Image.BILINEAR), dtype=np.float32)

def analyze(sid, cfg, frames, run, outdir):
    P = dict(DEF); P.update(cfg.get('tune', {}))
    fail, warn, M = [], [], {}
    T = [f['t'] for f in frames]; S = [f['s'] for f in frames]; n = len(frames)
    fdir = os.path.join(outdir, 'frames'); G = [gray(open(os.path.join(fdir, f['f']), 'rb').read()) for f in frames]
    chg = [True]; dmean = [0.0]
    for i in range(1, n):
        d = np.abs(G[i] - G[i - 1]); dmean.append(float(d.mean())); chg.append(bool((d > P['chg_lvl']).mean() >= P['chg_frac'] or d.mean() >= P['chg_mean']))
    gaps = [T[i] - T[i - 1] for i in range(1, n)] or [0]
    M.update({'frames': n, 'gap_median_ms': int(np.median(gaps)), 'gap_max_ms': int(max(gaps)), 'duration_ms': T[-1] if T else 0})
    if M['gap_median_ms'] > P['max_gap_ms']: warn.append('sampler too slow (median gap %d ms): the still check is weak' % M['gap_median_ms'])
    evs = run['ev']; snd = run['snd']

    # ---- beats: windows from the declared start events
    beats = []; cur = 0; exempt_pre = []
    for b in cfg.get('beats', []):
        rx = re.compile(b['from']) if b.get('from') else None; t0 = None
        if b.get('from_snd'):   # a beat that starts on a sound cue (the double move's damage events fire after its cinematic, its sounds fire on the frames)
            rs_ = re.compile(b['from_snd'])
            for t, k in snd:
                if t >= cur and rs_.fullmatch(k): t0 = t; break
            beats.append({'id': b['id'], 'what': b.get('what', ''), 'decl': b, 't0': t0})
            if t0 is not None: cur = t0
            continue
        if rx is None: t0 = 0 if not beats else (beats[-1]['t1_hint'] if beats[-1].get('t1_hint') is not None else 0)
        else:
            for t, k in evs:
                if t >= cur and rx.search(k): t0 = t; break
        beats.append({'id': b['id'], 'what': b.get('what', ''), 'decl': b, 't0': t0})
        if t0 is not None: cur = t0
    for i, b in enumerate(beats):
        nxt = [x['t0'] for x in beats[i + 1:] if x['t0'] is not None]
        b['t1'] = nxt[0] if nxt else (T[-1] if T else 0)
        if b['t0'] is None: fail.append('beat "%s" never started (no event matching /%s/): the declared beat sheet does not match what plays' % (b['id'], b['decl'].get('from'))); b['t1'] = None
    for b in beats:
        if b['t0'] is None: continue
        d = b['decl']; w0, w1 = b['t0'], b['t1']; idx = [i for i in range(n) if w0 <= T[i] <= w1]; nodlg = [i for i in idx if not S[i]['dlg']]
        out = {'id': b['id'], 't0': w0, 't1': w1, 'ms': w1 - w0}
        # motion: share of non-dialogue frames that changed
        out['moving'] = round(sum(1 for i in nodlg if chg[i]) / max(1, len(nodlg)), 2) if nodlg else None
        # poses: the most distinct poses any one sprite shows inside the beat, and how many times it changes
        per = {}
        for i in idx:
            for sp in S[i]['sp']: per.setdefault(sp[0], []).append(sp[3])
        out['poses_max'] = max([len(set(v)) for v in per.values()] or [0]); out['pose_changes_max'] = max([sum(1 for k in range(1, len(v)) if v[k] != v[k - 1]) for v in per.values()] or [0])
        # sound
        names = [k for t, k in snd if w0 - P['snd_lead_ms'] <= t <= w1]; out['snd'] = sorted(set(names))
        # camera
        cams = [S[i]['cam'] for i in idx if S[i]['cam']]; ck = []
        if len(cams) > 1:
            dx = max(c[0] for c in cams) - min(c[0] for c in cams); dy = max(c[1] for c in cams) - min(c[1] for c in cams); zs = [c[2] for c in cams]
            if max(dx, dy) >= 30: ck.append('pan')
            if (max(zs) - min(zs)) / max(0.01, min(zs)) >= 0.08: ck.append('zoom')
        if any(w0 <= t <= w1 and ('shake' in k or 'Shake' in k or k.startswith('rumble:hit') or k.startswith('rumble:dbl')) for t, k in evs) or any(w0 <= t <= w1 for t, k in snd if k in ('~shake',)): ck.append('shake')
        out['camera'] = ck; b['out'] = out
        # ---- checks
        if d.get('min_moving', 0.6) < 0.5 and d.get('moving', True):   # a beat that asks for less than half its frames moving must say why; it is printed in the report
            if not d.get('reason'): fail.append('beat "%s" asks for min_moving %.2f (< 0.5) without a reason' % (b['id'], d['min_moving']))
            else: exempt_pre.append({'kind': 'min_moving', 'beat': b['id'], 'ms': d['min_moving'], 'reason': d['reason']})
        if d.get('moving', True) and out['moving'] is not None and out['moving'] < d.get('min_moving', 0.6): fail.append('beat "%s": only %d%% of its frames show movement (need %d%%)' % (b['id'], round(out['moving'] * 100), round(d.get('min_moving', 0.6) * 100)))
        if d.get('min_poses') and out['poses_max'] < d['min_poses']: fail.append('beat "%s": best sprite shows %d distinct poses (declared minimum %d)' % (b['id'], out['poses_max'], d['min_poses']))
        if d.get('snd'):
            need = d['snd']; have = [x for x in out['snd']]
            if not any(any(re.fullmatch(pat, h) for h in have) for pat in need): fail.append('beat "%s": no declared sound cue played (%s); heard %s' % (b['id'], '|'.join(need), have or 'nothing'))
        if d.get('camera') and d['camera'] not in ('hold', 'any'):
            wantc = d['camera'].split('+')
            miss = [c for c in wantc if c not in ck]
            if miss: fail.append('beat "%s": declared camera %s not seen (saw %s)' % (b['id'], '+'.join(miss), ck or 'none'))
        if d.get('ms'):
            lo, hi = d['ms']
            if not (lo <= out['ms'] <= hi): warn.append('beat "%s": lasts %d ms, declared %d-%d' % (b['id'], out['ms'], lo, hi))
    M['beats'] = len(beats)
    if not beats and not cfg.get('unfinished'): fail.append('no beat sheet declared (list the beats in scenes.json: what plays, from which event, with its sound and motion)')

    # ---- (a) still stretches
    ok_still = []
    for b in cfg.get('still_ok', []):  # [[from-regex, ms-allowed]] : a declared hold (title card, final pose)
        pass
    holds = []; exempt = list(exempt_pre)
    for b in beats:
        d_ = b['decl']
        if d_.get('still_ok_ms'):
            if not d_.get('reason'): fail.append('beat "%s" declares still_ok_ms without a reason (a hold must say why it is still)' % b['id'])
            elif d_['still_ok_ms'] > P['hold_cap_ms']: fail.append('beat "%s" asks for a %d ms hold; the hard cap is %d ms' % (b['id'], d_['still_ok_ms'], P['hold_cap_ms']))
            elif b['t0'] is not None:
                holds.append((b['t0'], b['t1'], d_['still_ok_ms'])); exempt.append({'kind': 'still_ok_ms', 'beat': b['id'], 'ms': d_['still_ok_ms'], 'reason': d_['reason']})
    stretches = []; i = 1
    while i < n:
        if chg[i] or S[i]['dlg'] or (cfg.get('skip_inb_frames') and S[i]['inb'] and False):
            i += 1; continue
        j = i
        while j + 1 < n and not chg[j + 1] and not S[j + 1]['dlg']: j += 1
        dur = T[j] - T[i - 1]; lim = P['still_ms']; tol = min(50, P['tol_ms'])
        for (a0, a1, ms) in holds:
            if a0 <= T[i - 1] and T[j] <= a1 + 200: lim = max(lim, min(ms, P['hold_cap_ms']))
        if dur > lim + tol: stretches.append({'from': T[i - 1], 'to': T[j], 'ms': dur, 'limit': lim})
        i = j + 1
    M['still_stretches'] = len(stretches); M['longest_still_ms'] = max([s['ms'] for s in stretches] or [0])
    for s in stretches: fail.append('still stretch %d-%d ms (%d ms with no meaningful change; limit %d)' % (s['from'], s['to'], s['ms'], s['limit']))

    # ---- (b) sprite slides
    ser = {}
    for i in range(n):
        for sp in S[i]['sp']: ser.setdefault(sp[0], []).append((T[i], sp[1], sp[2], sp[3], sp[8], S[i]['dlg']))
    slides = []; slide_ok = []
    for x in cfg.get('slide_ok', []):
        if not x.get('reason'): fail.append('slide_ok for /%s/ has no reason' % x.get('who'))
        else:   # optional per-beat scope: "beat" (only inside that beat's window) and "max_px" (only slides up to that distance)
            win = None
            if x.get('beat'):
                bb = [b for b in beats if b['id'] == x['beat']]
                if not bb: fail.append('slide_ok names beat "%s", which is not declared' % x['beat']); continue
                win = ((bb[0].get('t0') or 0) - P['slide_win_ms'], bb[0].get('t1') if bb[0].get('t1') is not None else 1e12)
            slide_ok.append((re.compile(x['who']), win, x.get('max_px'))); exempt.append({'kind': 'slide_ok', 'who': x['who'], 'beat': x.get('beat'), 'max_px': x.get('max_px'), 'reason': x['reason']})
    for sidn, L in ser.items():
        k = 0
        while k < len(L):
            e = k
            while e + 1 < len(L) and L[e + 1][0] - L[k][0] <= P['slide_win_ms']: e += 1
            if e > k:
                sigs = set(x[3] for x in L[k:e + 1]); disp = math.hypot(L[e][1] - L[k][1], L[e][2] - L[k][2])
                if len(sigs) == 1 and disp >= P['slide_px'] and (L[e][0] - L[k][0]) >= 250:
                    who = L[k][4] or ('sprite' + str(sidn))
                    if not any(r.search(who) and (w is None or w[0] <= L[k][0] <= w[1]) and (mp is None or disp <= mp) for r, w, mp in slide_ok): slides.append({'who': who, 'from': L[k][0], 'to': L[e][0], 'px': int(disp)})
                    k = e; continue
            k += 1
    # merge overlapping reports per sprite
    merged = []
    for s in slides:
        if merged and merged[-1]['who'] == s['who'] and s['from'] <= merged[-1]['to'] + 100: merged[-1]['to'] = s['to']; merged[-1]['px'] = max(merged[-1]['px'], s['px'])
        else: merged.append(dict(s))
    M['slides'] = len(merged)
    for s in merged: fail.append('sprite slide: "%s" travels %d px between %d-%d ms in one unchanged pose (needs real multi-pose animation)' % (s['who'], s['px'], s['from'], s['to']))
    allp = {}
    for sidn, L in ser.items():
        nm = L[0][4] or ('sprite' + str(sidn))
        allp[nm] = max(allp.get(nm, 0), len(set(x[3] for x in L)))
    M['poses_by_sprite'] = dict(sorted(allp.items(), key=lambda kv: -kv[1])[:10])

    # ---- (c) declared sound cues anywhere in the scene (beats check their own window)
    heard = sorted(set(k for t, k in snd)); M['sounds'] = heard; M['sound_events'] = len(snd)
    for need in cfg.get('snd', []):
        if not any(re.fullmatch(need, h) for h in heard): fail.append('declared sound cue "%s" never played (heard %s)' % (need, heard or 'nothing'))

    # ---- (d) close-up resolution
    ign0 = re.compile(cfg.get('big_ignore', BIG_IGNORE)); keep = re.compile(cfg['big_keep']) if cfg.get('big_keep') else None
    class _Ign:
        def search(self, s): return bool(ign0.search(s)) and not (keep and keep.search(s))
    ign = _Ign(); worst = None; run_ok = {}; cu = {}; art_ok = [(re.compile(a['match']), a.get('reason', '')) for a in cfg.get('art_ok', [])]; ao = {}
    for i in range(n):
        seen = set()
        for bg in S[i]['big']:
            nm, x, y, w, h, rs = bg
            vw_, vh_ = max(0, min(x + w, 390) - max(x, 0)), max(0, min(y + h, 844) - max(y, 0)); h = vh_
            if vw_ * vh_ < P['closeup_area']: continue
            if ign.search(nm) or h < P['closeup_px'] or rs <= 0: continue
            hit = [a for a in art_ok if a[0].search(nm)]
            if hit:
                if not hit[0][1]: fail.append('art_ok for "%s" has no reason' % nm)
                e = ao.setdefault(nm, {'frames': 0, 'min_res': 99, 'reason': hit[0][1]}); e['frames'] += 1; e['min_res'] = min(e['min_res'], rs); continue
            seen.add(nm); run_ok[nm] = run_ok.get(nm, 0) + 1
            c = cu.setdefault(nm, {'frames': 0, 'min_res': 99, 'max_h': 0}); c['frames'] += 1; c['max_h'] = max(c['max_h'], h)
            if rs < c['min_res']: c['min_res'] = rs; c['at_ms'] = T[i]; c['rect'] = [x, y, w, h]
            c.setdefault('first_ms', T[i])
        for nm in list(run_ok):
            if nm not in seen: run_ok[nm] = 0
    M['closeups'] = {k: v for k, v in cu.items()}
    for nm, e in ao.items():
        if e['frames'] >= P['closeup_frames'] and e['min_res'] < P['min_res']: exempt.append({'kind': 'art_ok', 'beat': nm, 'ms': 0, 'reason': '%s (art is only %.2f source px per screen px)' % (e['reason'], e['min_res'])})
    for nm, c in cu.items():
        if c['frames'] >= P['closeup_frames'] and c['min_res'] < P['min_res']: fail.append('close-up art "%s" is upscaled: only %.2f source px per screen px at its worst (needs %.1f+; 3 = phone-sharp)' % (nm, c['min_res'], P['min_res']))
    for b in beats:
        if b['t0'] is not None and b['decl'].get('closeup') and not any(b['t0'] <= T[i] <= b['t1'] and any((not ign.search(g[0])) and g[4] >= P['closeup_px'] for g in S[i]['big']) for i in range(n)):
            fail.append('beat "%s" is declared a close-up but no picture bigger than %d px tall is on screen during it' % (b['id'], P['closeup_px']))

    # ---- (e) length
    mx = cfg.get('max_ms'); M['total_ms'] = T[-1] if T else 0; M['stop'] = run['stop']
    if run['stop'] != 'done': fail.append('scene never reached its declared end (' + str(cfg.get('done_ev') or cfg.get('done_js') or 'done_inb') + ') within %d ms' % (cfg.get('max_ms', 60000) * 1.8))
    elif mx and M['total_ms'] > mx: fail.append('scene runs %.1f s, over its declared maximum %.1f s' % (M['total_ms'] / 1000, mx / 1000))
    if cfg.get('min_ms') and M['total_ms'] < cfg['min_ms']: warn.append('scene is only %.1f s (declared at least %.1f s)' % (M['total_ms'] / 1000, cfg['min_ms'] / 1000))

    # ---- loops left running / elements left behind (WAAPI only, no per-frame loop that keeps running)
    if run['anims1'] > run['anims0']: fail.append('%d infinite animation(s) still running after the scene ended (it must stop everything it started)' % (run['anims1'] - run['anims0']))
    if run['leftover']: fail.append('scene elements left on screen after it ended: %s' % run['leftover'])
    M['skip_visible_frames'] = sum(1 for s in S if s['skip'])

    # ---- GG-276: S4 aspect guard, S14 end-state continuity, S15 no story phone-call banners
    judge_distortion(sid, cfg, frames, beats, fail, warn, exempt, M, P)
    judge_end_state(sid, cfg, run, fail, warn, M)
    judge_banners(sid, cfg, frames, run, fail, warn, M)

    # keyframes for review (a contact strip)
    try:
        pick = np.linspace(0, n - 1, min(10, n)).astype(int); ims = [Image.open(os.path.join(fdir, frames[i]['f'])).resize((130, 281)) for i in pick]
        sheet = Image.new('RGB', (130 * len(ims), 281)); [sheet.paste(im, (130 * k, 0)) for k, im in enumerate(ims)]; sheet.save(os.path.join(outdir, 'strip.jpg'), quality=80)
    except Exception: pass
    res = {'id': sid, 'tier': cfg['tier'], 'title': cfg.get('title', ''), 'verdict': 'PASS' if not fail else 'FAIL', 'fail': fail, 'warn': warn, 'dur_ms': M['total_ms'], 'metrics': M,
           'beats': [b['out'] for b in beats if b.get('out')], 'exemptions': exempt, 'stretches': stretches, 'slides': merged, 'events_n': len(evs), 'events_sample': evs[:60], 'snd_all': [[t, k] for t, k in snd][:400], 'events_all': [e for e in evs if not re.search(r'^world:(c2:walk|step|tw:done|rost|terr|cel)|^music|step', e[1])][:400]}
    return res

def judge_skip(cfg, res):
    sk = cfg.get('skip') or {}; r = res.get('skip_run') or {}
    if sk.get('first_view_only'): res.setdefault('exemptions', []).append({'kind': 'skip_first_view_only', 'reason': sk['first_view_only'] + ' (the skip test plays the scene a second time, with skip.args)'})
    if r.get('error'): res['warn'].append('skip test could not run: ' + r['error']); return
    if not r.get('offered'):
        if sk.get('exempt'): res['warn'].append('no skip control offered (declared exemption: %s)' % sk['exempt']); res.setdefault('exemptions', []).append({'kind': 'skip', 'reason': sk['exempt']})
        else: res['fail'].append('no way to skip: no Skip button / tap-to-skip shown %d ms into the scene' % sk.get('after_ms', 2500))
    elif r.get('ended_ms') is None: res['fail'].append('skip was offered but the scene did not end after tapping it')
    elif r['ended_ms'] > sk.get('max_end_ms', 2000): res['fail'].append('skipping took %d ms to end the scene (limit %d)' % (r['ended_ms'], sk.get('max_end_ms', 2000)))
    res['verdict'] = 'PASS' if not res['fail'] else 'FAIL'


# ---- GG-276 additions (Ernest, Dec 19, 2026): S4 aspect guard, S14 end-state continuity, S15 no story phone-call banners -------------
LEGACY_SCENES = {   # scenes declared before GG-276: S15 only runs on them when they declare "no_story_banners" themselves
  'pole_takeover_nails', 'gouki_students', 'double_fierce', 'alley_beatdown', 'clinic_handwrap', 'enforcer_loss', 'block_win',
}
BANNER_EV = r'^radio:'          # the game logs evn('radio:' + who) every time the radio / phone-call strip (#nsRadio) shows
AFTER_MS = 2500                 # "immediately after the scene": banners seen up to this long after the scene ended

def banners_required(sid, cfg):
    """S15 runs when the scene declares "no_story_banners": true, and by default for every new Chapter 2 scene (tier ch2, added after GG-276)."""
    v = cfg.get('no_story_banners')
    if isinstance(v, dict): return bool(v.get('on', True))
    if v is not None: return bool(v)
    return cfg.get('tier') == 'ch2' and sid not in LEGACY_SCENES

def judge_distortion(sid, cfg, frames, beats, fail, warn, exempt, M, P):
    """S4 extension: a tracked DOM actor whose drawn aspect ratio differs from its source art by more than distort_tol (10%) FAILS."""
    tol = P.get('distort_tol', 0.10); need = P.get('distort_frames', 2)
    wins = [(b['t0'], b['t1']) for b in beats if b.get('t0') is not None]
    ok = []
    for x in cfg.get('distortion_ok', []) or []:
        if not x.get('reason'): fail.append('distortion_ok for /%s/ has no reason' % x.get('who'))
        else: ok.append((re.compile(x['who']), x.get('beat'), x['reason']))
    bad = {}; ex = {}; seen = 0; runlen = {}
    for f in frames:
        s = f['s']; t = f['t']
        if wins and not any(a <= t <= b for a, b in wins): continue
        beat_ids = [b['id'] for b in beats if b.get('t0') is not None and b['t0'] <= t <= b['t1']]
        cur = set()
        for a in s.get('asp') or []:
            eid, who, src, rnd, how = a[0], a[1], a[2], a[3], a[4]
            if not src or not rnd: continue
            seen += 1
            dev = rnd / src - 1.0
            if abs(dev) <= tol: continue
            nm = who or ('sprite%d' % eid)
            hit = [o for o in ok if o[0].search(nm) and (o[1] is None or o[1] in beat_ids)]
            key = (eid, nm)
            cur.add(key)
            runlen[key] = runlen.get(key, 0) + 1
            tgt = ex if hit else bad
            e = tgt.setdefault(key, {'who': nm, 'frames': 0, 'max_run': 0, 'worst': 0.0, 'src': src, 'drawn': rnd, 'how': how, 'at_ms': t, 'reason': hit[0][2] if hit else None})
            e['frames'] += 1; e['max_run'] = max(e['max_run'], runlen[key]); e['drawn'] = rnd
            if abs(dev) > abs(e['worst']): e['worst'] = dev; e['at_ms'] = t; e['drawn'] = rnd
        for key in list(runlen):
            if key not in cur: runlen[key] = 0
    M['aspect_samples'] = seen
    M['distorted'] = [{'who': e['who'], 'worst_pct': round(e['worst'] * 100, 1), 'frames': e['frames']} for e in bad.values() if e['max_run'] >= need]
    for e in bad.values():
        if e['max_run'] >= need:
            fail.append('S4 distorted sprite: "%s" is drawn %+.0f%% off its source aspect (source %.3f, drawn %.3f, %s) at %d ms for %d frames in a row (limit %d%%; needs real frames, not a stretched / squashed sprite)' % (e['who'], e['worst'] * 100, e['src'], e['drawn'], e['how'], e['at_ms'], e['max_run'], round(tol * 100)))
    for e in ex.values():
        if e['max_run'] >= need:
            exempt.append({'kind': 'distortion_ok', 'who': e['who'], 'worst_pct': round(e['worst'] * 100, 1), 'reason': e['reason']})

def _expect_mismatch(expect, got, label):
    out = []
    if not isinstance(expect, dict) or not expect:
        return ['S14 end_state %s: no "expect" object declared' % label]
    if not isinstance(got, dict):
        return ['S14 end_state %s: the state reader did not return an object (got %s)' % (label, json.dumps(got)[:120])]
    if '__error' in got:
        return ['S14 end_state %s: state reader failed: %s' % (label, str(got['__error'])[:160])]
    for k, want in expect.items():
        if k not in got: out.append('S14 end_state %s: "%s" was not reported by the state reader (expected %s)' % (label, k, json.dumps(want)))
        elif got[k] != want: out.append('S14 end_state %s: "%s" is %s, expected %s (snap-back: the room must keep the scene\'s final beat)' % (label, k, json.dumps(got[k]), json.dumps(want)))
    return out

def judge_end_state(sid, cfg, run, fail, warn, M):
    """S14: when a scene declares end_state, the room right after the scene, after the 1.8 s settle, and (optional) after re-entry must match expect."""
    es = cfg.get('end_state')
    if not es: return
    snap = run.get('end_state')
    if not snap:
        fail.append('S14 end_state declared but no end-state snapshots were recorded'); return
    if run.get('stop') != 'done':
        fail.append('S14 end_state: the scene never reached its declared end, so its end state cannot be trusted')
    exp = es.get('expect')
    for label in ('end', 'settle'):
        fail.extend(_expect_mismatch(exp, snap.get(label), {'end': 'right after the scene', 'settle': 'after the %d ms settle' % snap.get('settle_ms', 1800)}[label]))
    if es.get('reenter_js'):
        rexp = es.get('reenter_expect', exp)
        if snap.get('reenter') is None: fail.append('S14 end_state re-entry: reenter_js was declared but the re-entry state was not recorded')
        else: fail.extend(_expect_mismatch(rexp, snap.get('reenter'), 'after re-entry'))
    M['end_state'] = {k: snap.get(k) for k in ('end', 'settle', 'reenter') if k in snap}

def judge_banners(sid, cfg, frames, run, fail, warn, M):
    """S15: no phone-call / radio banner or toast popup standing in for a story beat, during or immediately after the scene."""
    if not banners_required(sid, cfg): return
    v = cfg.get('no_story_banners')
    if isinstance(v, dict) and not v.get('on', True) and not v.get('reason'):
        fail.append('no_story_banners turned off without a reason')
    hits = []
    for f in frames:
        for b in f['s'].get('ban') or []:
            hits.append(('during the scene', f['t'], b[0], b[1]))
    for pb in run.get('post_banners') or []:
        for b in pb.get('ban') or []:
            hits.append(('after the scene (%s)' % pb.get('label', ''), pb.get('t'), b[0], b[1]))
    t_end = frames[-1]['t'] if frames else 0
    for t, k in run.get('ev') or []:
        if re.fullmatch(BANNER_EV + '.*', k) or re.match(BANNER_EV, k):
            hits.append(('during the scene' if t <= t_end else 'after the scene', t, 'event', k))
    M['story_banners'] = len(hits)
    seen = set()
    for when, t, el, txt in hits:
        key = (el, txt)
        if key in seen: continue
        seen.add(key)
        fail.append('S15 story banner: %s %s showed "%s" at %s ms (story handoffs, briefings and boss-defeat transitions play out in-world with real characters, never a phone-call banner or toast)' % (el, when, txt, t))
