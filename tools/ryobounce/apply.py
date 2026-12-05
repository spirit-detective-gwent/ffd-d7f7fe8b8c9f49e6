#!/usr/bin/env python3
"""ryobounce apply: Ryo's Energy-card play = light boxer hops (2 / 3 / 4 by the merged energy total: <10 / 10-19 / 20+; tight guard, fists by the chin, small down-up hand pump per hop,
shoulder roll on the last hop, settle) + a new synthesized energy sound (ryo_egy = W2 'whooshing roar', tools/ryobounce/mk_wind.py; Erik t1374u).
Idempotent, marker-bounded (RYOBOUNCE_*), anchors found by code. usage: apply.py [index.html]   (run before the naming-cleanup pass, which goes last)"""
import sys, os, base64, re
HERE = os.path.dirname(os.path.abspath(__file__))
path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
s = open(path, encoding='utf-8').read(); o = s
def sub(old, new, tag):
    global s
    if tag in s: return
    assert s.count(old) == 1, ('anchor count', tag, s.count(old))
    s = s.replace(old, new, 1)

# 1. the sound: W2 'whooshing roar' from mk_wind.py (Erik t1374u; A-D / other W options not shipped) built into three energy tiers (Erik t1375u/t1376u,
#    mk_wind.py --tiers: egy_W2_s / _m / _l), next to knuckle_ryo; the block is rebuilt in place on every run. RYO_EGY.at(total) = the tier table shared by the stand and the game.
def b64(f): return base64.b64encode(open(os.path.join(HERE, 'sounds', 'v2', f), 'rb').read()).decode()
snd = "S.ryo_egy1 = 'data:audio/mpeg;base64,%s'; S.ryo_egy2 = 'data:audio/mpeg;base64,%s'; S.ryo_egy3 = 'data:audio/mpeg;base64,%s'; " % (b64('egy_W2_s.mp3'), b64('egy_W2_m.mp3'), b64('egy_W2_l.mp3'))
snd += ("/* energy tiers by the merged total of one play (Erik t1376u): SMALL <10 = 2 quick hops + a short W2 whoosh; MEDIUM 10-19 = 3 hops + W2 with a second swell, brighter aura; "
        "LARGE 20+ = 4 hops (< 1 s) + the long W2 roar with a fire blaze on the peak (t1381u), the aura flares on the peak. Hops land every 150 ms from 200 ms; the sound peaks and the "
        "count-up lands on the last landing (peak ms). */ "
        "root.RYO_EGY = { at: function (n) { var t = n >= 20 ? 3 : n >= 10 ? 2 : 1, h = t + 1; return { tier: t, hops: h, peak: 50 + 150 * h, dur: 270 + 150 * h, snd: 'ryo_egy' + t, gain: [0, 0.9, 0.95, 1][t] }; } }; ")
blk = ';/*RYOBOUNCE_SND_BEGIN*/ (function (root) { var A = root.ASSETS || (root.ASSETS = {}), S = A.snd || (A.snd = {}); ' + snd + '})(typeof window !== \'undefined\' ? window : this); /*RYOBOUNCE_SND_END*/'
if 'RYOBOUNCE_SND_BEGIN' in s:
    i = s.index(';/*RYOBOUNCE_SND_BEGIN*/'); j = s.index('/*RYOBOUNCE_SND_END*/') + len('/*RYOBOUNCE_SND_END*/'); s = s[:i] + blk + s[j:]
else:
    ln = [l for l in s.split('\n') if 'S.knuckle_ryo == null' in l]
    assert len(ln) == 1
    s = s.replace(ln[0], ln[0] + '\n' + blk, 1)

# 2. the hop pose + the CPA entry (p2_stand.js scope: pose / GUARD / Lb / ez / CRK / CPA live there)
HOP = r"""
  /*RYOBOUNCE_BEGIN*/ /* Ryo's ENERGY card play (Erik t1366u-t1368u): light boxer hops on his toes. Tight guard, fists by the chin; each hop: knees soften,
     the feet barely leave the floor (about 5 cm of rig), the hands pump a little down and up; a shoulder roll on the last hop, then he eases back into the field stance.
     Rides the stand's render loop (no timers, nothing runs outside the play). One play per merged Energy stack; the merged total sets the tier (RYO_EGY.at, Erik t1375u):
     small / medium / large = 2 / 3 / 4 hops, a short W2 whoosh / W2 + 2nd swell / the long W2 roar + fire blaze; medium = brighter aura, large = aura flare on the peak. Beat 0 = the first hop. */
  var HOPL = 0, HOP_T0 = 50, HOP_P = 150, HOP_N = 3, HOP_H = 0.046, HOP_D = 0.026, HOP_DUR = 720, HOPT = { tier: 2, hops: 3, peak: 500, dur: 720, snd: 'ryo_egy2', gain: 0.95 };
  var HOP_B = pose(GUARD, { cr: 0.2, rx: 0.02, yh: 0.3, yc: 0.4, ln: 0.2, hy: -0.18, hp: 0.16, fl: [-0.1, 1.4, 0.27], fr: [0.08, 1.38, 0.25], pl: [-0.7, -0.75, 0.15], pr: [0.7, -0.75, 0.15] });
  function hopPose(p, u) { var N = (CRK && CRK.hops) || HOP_N, DUR = (CRK && CRK.dur) || HOP_DUR, k = (u - HOP_T0) / HOP_P, inH = k >= 0 && k < N, kk = inH ? k - Math.floor(k) : 0, sn = inH ? Math.sin(Math.PI * kk) : 0, v = HOP_H * sn - HOP_D * (1 - sn), pump = inH ? -0.07 * Math.sin(2 * Math.PI * kk) : 0, q = pose(HOP_B, {});
    if (u < HOP_T0) { v = -HOP_D * ez(u / HOP_T0); } else if (!inH) { v = -HOP_D; }
    var w = u < 60 ? ez(u / 60) : u > DUR - 140 ? ez(Math.max(0, (DUR - u) / 140)) : 1, lift = Math.max(0, v + HOP_D);
    q.cr = HOP_B.cr - v; q.ftl = [HOP_B.ftl[0], 0.85 * lift, HOP_B.ftl[2]]; q.ftr = [HOP_B.ftr[0], 0.85 * lift, HOP_B.ftr[2]];
    q.fl = [HOP_B.fl[0], HOP_B.fl[1] + v + pump, HOP_B.fl[2]]; q.fr = [HOP_B.fr[0], HOP_B.fr[1] + v + pump * 0.9, HOP_B.fr[2]]; q.ln += 0.02 * sn;
    var r0 = HOP_T0 + (N - 1) * HOP_P - 30, r = (u - r0) / 300; if (r > 0 && r < 1) { var en = Math.sin(Math.PI * r), th = 2 * Math.PI * r; /* one full shoulder roll: chest turn + side lean 90 deg apart */
      q.yc += 0.2 * en * Math.sin(th); q.rl = (q.rl || 0) + 0.1 * en * Math.cos(th); q.ln += 0.05 * en * Math.sin(th + 1.2); q.hp += 0.04 * en * Math.sin(th); }
    HOPL = w * lift; var m = Lb.mix(p, q, w); delete m.fold; return m; }
  CPA.hop = { beat: 0, get dur() { return HOPT.dur; }, get snd() { return HOPT.snd; }, get gain() { return HOPT.gain; } };
  /* aura per tier: start (ph 0) = tier 1 the short ember pulse, tier 2-3 a taller / brighter level-3 pulse held past the peak; peak (ph 1) = tier 2 a flash, tier 3 a flare + spark burst */
  function hopAura(ph) { var C = root.P2_CHG; if (!C) return; if (ph === 0) { if (HOPT.tier > 1 && C.pulse) C.pulse(3, HOPT.peak + 380); else C.flash('charge'); } else if (HOPT.tier === 3 && C.flare) C.flare(); else if (HOPT.tier === 2) C.flash('charge'); }
  function hopPeak(now) { if (!CRK || CRK.k !== 'hop' || CRK.pk || now - CRK.t0 < HOPT.peak) return; CRK.pk = 1; hopAura(1); try { if (typeof ev === 'function') ev('p2:gplay:peak:hop:' + HOPT.tier); } catch (e) {} }
  /*RYOBOUNCE_END*/"""
sub("  var CRK = null;\n", "  var CRK = null;" + HOP + "\n", 'RYOBOUNCE_BEGIN')
sub("function crackPose(p, now) { if (!CRK) return p; var u = now - CRK.t0, A = CPA[CRK.k]; if (u >= A.dur || u < 0) return p; var w, q, j = 0, i, d;",
    "function crackPose(p, now) { HOPL = 0; /*RYOBOUNCE*/ if (!CRK) return p; var u = now - CRK.t0, A = CPA[CRK.k]; if (u >= A.dur || u < 0) return p; var w, q, j = 0, i, d; if (CRK.k === 'hop') return hopPose(p, u); /*RYOBOUNCE*/", 'function crackPose(p, now) { HOPL = 0; /*RYOBOUNCE*/')
sub("try { if (root.P2_CHG) root.P2_CHG.flash('guard'); } catch (e2) {} try { if (typeof ev === 'function') ev('p2:gplay:beat:' + k); }",
    "try { if (k === 'hop') hopAura(0); /*RYOBOUNCE*/ else if (root.P2_CHG) root.P2_CHG.flash('guard'); } catch (e2) {} try { if (typeof ev === 'function') ev('p2:gplay:beat:' + k); }", "if (k === 'hop') hopAura(0); /*RYOBOUNCE*/")
sub("function crackBeat(now) { ", "function crackBeat(now) { hopPeak(now); /*RYOBOUNCE*/ ", "hopPeak(now); /*RYOBOUNCE*/")
# shadow shrinks, charge aura follows the body's lift
if "(1 - 2.5 * HOPL)" not in s:
    a = "g.ellipse(f.x, f.y, rh * 0.2 * KS, rh * 0.045 * KS, 0, 0, 7);"; assert s.count(a) == 1
    s = s.replace(a, "g.ellipse(f.x, f.y, rh * 0.2 * KS * (1 - 2.5 * HOPL), rh * 0.045 * KS * (1 - 2.5 * HOPL), 0, 0, 7); /*RYOBOUNCE: shadow shrinks on the hop*/", 1)
if "fyA" not in s:
    a = "if (CHG) CHG.draw(g, 'ryo', f.x, f.y, chH, now, 0);"; assert s.count(a) == 1
    s = s.replace(a, "var fyA = HOPL > 0.0005 ? Lb.P(Bc, [J.pel[0], HOPL * KS, J.pel[2]]).y : f.y; /*RYOBOUNCE: the aura rides the hop*/ if (CHG) CHG.draw(g, 'ryo', f.x, fyA, chH, now, 0);", 1)
    a = "if (CHG) CHG.draw(g, 'ryo', f.x, f.y, chH, now, 1);"; assert s.count(a) == 1
    s = s.replace(a, "if (CHG) CHG.draw(g, 'ryo', f.x, fyA, chH, now, 1);", 1)
# P2_CHG: a held level pulse (tier 2-3) and a flare with a spark burst (tier 3 peak)
sub("  function clear() { S.e.lv = 0; S.s.lv = 0;",
    "  /*RYOBOUNCE*/ function pulse(lv, hold) { var o = S.e, t = now0(); if (o.lv && !o.out) { o.fx = t; return; } o.lv = Math.max(lv, o.out ? 0 : o.lv); o.t = t; o.fx = t; o.out = t + (hold || 320); o.base = (me() || {}).spirit | 0; }\n"
    "  function flare() { var o = S.e, t = now0(); if (!o.lv) { o.lv = 3; o.t = t; o.out = t + 380; } else if (o.out && o.out < t + 380) o.out = t + 380; o.fx = t; o.bt = t; } /*RYOBOUNCE*/\n  function clear() { S.e.lv = 0; S.e.bt = 0; S.s.lv = 0;", "function pulse(lv, hold)")
sub("if (t - S.e.t < 120) rate += e3b ? 120 : 60;", "if (t - S.e.t < 120 || t - (S.e.bt || -1e9) < 150) rate += e3b ? 120 : 60; /*RYOBOUNCE: flare burst*/", "RYOBOUNCE: flare burst")
sub("root.P2_CHG = { gain: gain, flash: flash,", "root.P2_CHG = { gain: gain, flash: flash, pulse: pulse, flare: flare, /*RYOBOUNCE*/", "pulse: pulse, flare: flare, /*RYOBOUNCE*/")
# the play entry
sub("  root.P2_STAND = { start: start, stop: stop, guardPlay: guardPlay,",
    "  function hopPlay(n) { /*RYOBOUNCE*/ HOPT = root.RYO_EGY ? RYO_EGY.at(n | 0) : HOPT; if (!raf || !st) { crackFx('hop'); return 0; } CRK = { t0: performance.now(), snd: 0, k: 'hop', hops: HOPT.hops, dur: HOPT.dur, pk: 0 }; try { if (typeof ev === 'function') { ev('p2:gplay:start:hop'); ev('p2:hop:tier:' + HOPT.tier + ':hops:' + HOPT.hops + ':n:' + (n | 0)); } } catch (e) {} return 1; }\n  root.P2_STAND = { start: start, stop: stop, guardPlay: guardPlay, hopPlay: hopPlay, /*RYOBOUNCE*/", 'hopPlay: hopPlay, /*RYOBOUNCE*/')
# 3. the game side: Ryo's Energy card -> the hop (once per merged stack, at the impact like Aoi's focus); old play sound off for him
sub("function p2ChargePlay(e, fx) { /* sun3-chgfx p2CardPlay: Aoi's Energy card = her focus move, once per impact */\n",
    "function p2ChargePlay(e, fx) { /* sun3-chgfx p2CardPlay: Aoi's Energy card = her focus move, once per impact */\n  if (e.side === 0 && !fx._p2c && fx.card && fx.card.t === 'charge' && chOfSide(0) === 'ryo' && !root.RYO_HOP_OFF) { fx._p2c = 1; /*RYOBOUNCE*/ var Q = root.RYO_EGY ? RYO_EGY.at(e.n | 0) : { peak: 500, snd: 'ryo_egy2', gain: 0.95 }; try { if (root.P2_CTL && P2_CTL.cur() === 'ryo' && root.P2_STAND && P2_STAND.hopPlay) P2_STAND.hopPlay(e.n | 0); else AU.play(Q.snd, { gain: Q.gain }); } catch (e9) {} ryoEgyCount(e.n | 0, Q.peak); return; }\n", '/*RYOBOUNCE*/ var Q = root.RYO_EGY')
# the count-up: the '+N SPIRIT' pop and the Spirit meter count up together and land on the sound's peak (one rAF run during the play only)
sub("function gainSum(list) {",
    "/*RYOBOUNCE*/ function ryoEgyCount(n, peak) { var f = document.querySelectorAll('.float.spr'), fl = f.length && f[f.length - 1].textContent === '+' + n + ' SPIRIT' ? f[f.length - 1] : null, sv = sideEl(0) && sideEl(0).querySelector('.spirit .spv'), v0 = ST.view && ST.view[0] ? ST.view[0].spirit | 0 : 0, t0 = performance.now();\n"
    "  function tgt() { return ST.view && ST.view[0] ? ST.view[0].spirit | 0 : v0; } if (fl) fl.style.animationDuration = ((peak + 750) / 1000) + 's';\n"
    "  function put(u) { var e2 = u >= 1 ? 1 : 1 - Math.pow(1 - u, 2), k = u >= 1 ? n : Math.max(1, Math.round(n * e2)); if (fl) fl.textContent = '+' + k + ' SPIRIT'; var T2 = tgt(); if (sv) sv.textContent = u >= 1 || T2 <= v0 ? T2 : v0 + Math.round((T2 - v0) * e2); } /* the meter always ends on the real Spirit */\n"
    "  if (ST.ff || !n) { put(1); return; } put(0); (function step() { var u = (performance.now() - t0) / peak; if (u >= 1 || ST.ff) { put(1); ev('ryo:egy:land:' + n + ':' + (fl ? fl.textContent : '') + ':spv=' + (sv ? sv.textContent : '') + ':view=' + tgt() + ':ms=' + Math.round(performance.now() - t0)); return; } put(u); requestAnimationFrame(step); })(); }\n"
    "function gainSum(list) {", 'function ryoEgyCount(n, peak)')
sub("else if (card.t === 'charge') AU.play('pl_chg_' + vk);",
    "else if (card.t === 'charge') { if (!(si === 0 && chId === 'ryo' && !root.RYO_HOP_OFF)) AU.play('pl_chg_' + vk); /*RYOBOUNCE: Ryo's new energy sound plays with his hops*/ }", 'RYOBOUNCE: Ryo\'s new energy sound')
if s != o:
    open(path, 'w', encoding='utf-8').write(s); print('applied')
else: print('no change')
