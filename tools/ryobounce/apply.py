#!/usr/bin/env python3
"""ryobounce apply: Ryo's Energy-card play = three light boxer hops (tight guard, fists by the chin, small down-up hand pump per hop,
shoulder roll on the last hop, settle) + a new synthesized energy sound (14 options; root.RYO_EGY_SND = 'A'..'D' | 'W1'..'W10', default 'A').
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

# 1. the sounds (mp3 from mk_energy.py A-D and mk_wind.py W1-W10, Erik t1372u), next to knuckle_ryo; the block is rebuilt in place on every run
snd = ''
for k, f in [(k, os.path.join(HERE, 'sounds', 'egy_%s.mp3' % k)) for k in 'ABCD'] + [('W%d' % i, os.path.join(HERE, 'sounds', 'v2', 'egy_W%d.mp3' % i)) for i in range(1, 11)]:
    snd += "S.ryo_egy_%s = 'data:audio/mpeg;base64,%s'; " % (k, base64.b64encode(open(f, 'rb').read()).decode())
blk = ';/*RYOBOUNCE_SND_BEGIN*/ (function (root) { var A = root.ASSETS || (root.ASSETS = {}), S = A.snd || (A.snd = {}); ' + snd + '})(typeof window !== \'undefined\' ? window : this); /*RYOBOUNCE_SND_END*/'
if 'RYOBOUNCE_SND_BEGIN' in s:
    i = s.index(';/*RYOBOUNCE_SND_BEGIN*/'); j = s.index('/*RYOBOUNCE_SND_END*/') + len('/*RYOBOUNCE_SND_END*/'); s = s[:i] + blk + s[j:]
else:
    ln = [l for l in s.split('\n') if 'S.knuckle_ryo == null' in l]
    assert len(ln) == 1
    s = s.replace(ln[0], ln[0] + '\n' + blk, 1)

# 2. the hop pose + the CPA entry (p2_stand.js scope: pose / GUARD / Lb / ez / CRK / CPA live there)
HOP = r"""
  /*RYOBOUNCE_BEGIN*/ /* Ryo's ENERGY card play (Erik t1366u-t1368u): three light boxer hops on his toes. Tight guard, fists by the chin; each hop: knees soften,
     the feet barely leave the floor (about 5 cm of rig), the hands pump a little down and up; a shoulder roll on the last hop, then he eases back into the field stance.
     Rides the stand's render loop (no timers, nothing runs outside the play). One play per merged Energy stack. Sound: root.RYO_EGY_SND 'A'..'D' or 'W1'..'W10' (default 'A'), beat 0 = the first hop. */
  var HOPL = 0, HOP_T0 = 50, HOP_P = 150, HOP_N = 3, HOP_H = 0.046, HOP_D = 0.026, HOP_DUR = 720;
  var HOP_B = pose(GUARD, { cr: 0.2, rx: 0.02, yh: 0.3, yc: 0.4, ln: 0.2, hy: -0.18, hp: 0.16, fl: [-0.1, 1.4, 0.27], fr: [0.08, 1.38, 0.25], pl: [-0.7, -0.75, 0.15], pr: [0.7, -0.75, 0.15] });
  function hopPose(p, u) { var k = (u - HOP_T0) / HOP_P, inH = k >= 0 && k < HOP_N, kk = inH ? k - Math.floor(k) : 0, sn = inH ? Math.sin(Math.PI * kk) : 0, v = HOP_H * sn - HOP_D * (1 - sn), pump = inH ? -0.07 * Math.sin(2 * Math.PI * kk) : 0, q = pose(HOP_B, {});
    if (u < HOP_T0) { v = -HOP_D * ez(u / HOP_T0); } else if (!inH) { v = -HOP_D; }
    var w = u < 60 ? ez(u / 60) : u > HOP_DUR - 140 ? ez(Math.max(0, (HOP_DUR - u) / 140)) : 1, lift = Math.max(0, v + HOP_D);
    q.cr = HOP_B.cr - v; q.ftl = [HOP_B.ftl[0], 0.85 * lift, HOP_B.ftl[2]]; q.ftr = [HOP_B.ftr[0], 0.85 * lift, HOP_B.ftr[2]];
    q.fl = [HOP_B.fl[0], HOP_B.fl[1] + v + pump, HOP_B.fl[2]]; q.fr = [HOP_B.fr[0], HOP_B.fr[1] + v + pump * 0.9, HOP_B.fr[2]]; q.ln += 0.02 * sn;
    var r0 = HOP_T0 + (HOP_N - 1) * HOP_P - 30, r = (u - r0) / 300; if (r > 0 && r < 1) { var en = Math.sin(Math.PI * r), th = 2 * Math.PI * r; /* one full shoulder roll: chest turn + side lean 90 deg apart */
      q.yc += 0.2 * en * Math.sin(th); q.rl = (q.rl || 0) + 0.1 * en * Math.cos(th); q.ln += 0.05 * en * Math.sin(th + 1.2); q.hp += 0.04 * en * Math.sin(th); }
    HOPL = w * lift; var m = Lb.mix(p, q, w); delete m.fold; return m; }
  CPA.hop = { dur: HOP_DUR, beat: 0, gain: 0.9, get snd() { return 'ryo_egy_' + (root.RYO_EGY_SND || 'A'); } };
  /*RYOBOUNCE_END*/"""
sub("  var CRK = null;\n", "  var CRK = null;" + HOP + "\n", 'RYOBOUNCE_BEGIN')
sub("function crackPose(p, now) { if (!CRK) return p; var u = now - CRK.t0, A = CPA[CRK.k]; if (u >= A.dur || u < 0) return p; var w, q, j = 0, i, d;",
    "function crackPose(p, now) { HOPL = 0; /*RYOBOUNCE*/ if (!CRK) return p; var u = now - CRK.t0, A = CPA[CRK.k]; if (u >= A.dur || u < 0) return p; var w, q, j = 0, i, d; if (CRK.k === 'hop') return hopPose(p, u); /*RYOBOUNCE*/", 'function crackPose(p, now) { HOPL = 0; /*RYOBOUNCE*/')
sub("try { if (root.P2_CHG) root.P2_CHG.flash('guard'); } catch (e2) {} try { if (typeof ev === 'function') ev('p2:gplay:beat:' + k); }",
    "try { if (root.P2_CHG) root.P2_CHG.flash(k === 'hop' ? 'charge' : 'guard'); /*RYOBOUNCE*/ } catch (e2) {} try { if (typeof ev === 'function') ev('p2:gplay:beat:' + k); }", "flash(k === 'hop' ? 'charge' : 'guard'); /*RYOBOUNCE*/")
# shadow shrinks, charge aura follows the body's lift
if "(1 - 2.5 * HOPL)" not in s:
    a = "g.ellipse(f.x, f.y, rh * 0.2 * KS, rh * 0.045 * KS, 0, 0, 7);"; assert s.count(a) == 1
    s = s.replace(a, "g.ellipse(f.x, f.y, rh * 0.2 * KS * (1 - 2.5 * HOPL), rh * 0.045 * KS * (1 - 2.5 * HOPL), 0, 0, 7); /*RYOBOUNCE: shadow shrinks on the hop*/", 1)
if "fyA" not in s:
    a = "if (CHG) CHG.draw(g, 'ryo', f.x, f.y, chH, now, 0);"; assert s.count(a) == 1
    s = s.replace(a, "var fyA = HOPL > 0.0005 ? Lb.P(Bc, [J.pel[0], HOPL * KS, J.pel[2]]).y : f.y; /*RYOBOUNCE: the aura rides the hop*/ if (CHG) CHG.draw(g, 'ryo', f.x, fyA, chH, now, 0);", 1)
    a = "if (CHG) CHG.draw(g, 'ryo', f.x, f.y, chH, now, 1);"; assert s.count(a) == 1
    s = s.replace(a, "if (CHG) CHG.draw(g, 'ryo', f.x, fyA, chH, now, 1);", 1)
# the play entry
sub("  root.P2_STAND = { start: start, stop: stop, guardPlay: guardPlay,",
    "  function hopPlay() { /*RYOBOUNCE*/ if (!raf || !st) { crackFx('hop'); return 0; } CRK = { t0: performance.now(), snd: 0, k: 'hop' }; try { if (typeof ev === 'function') ev('p2:gplay:start:hop'); } catch (e) {} return 1; }\n  root.P2_STAND = { start: start, stop: stop, guardPlay: guardPlay, hopPlay: hopPlay, /*RYOBOUNCE*/", 'hopPlay: hopPlay, /*RYOBOUNCE*/')
# 3. the game side: Ryo's Energy card -> the hop (once per merged stack, at the impact like Aoi's focus); old play sound off for him
sub("function p2ChargePlay(e, fx) { /* sun3-chgfx p2CardPlay: Aoi's Energy card = her focus move, once per impact */\n",
    "function p2ChargePlay(e, fx) { /* sun3-chgfx p2CardPlay: Aoi's Energy card = her focus move, once per impact */\n  if (e.side === 0 && !fx._p2c && fx.card && fx.card.t === 'charge' && chOfSide(0) === 'ryo' && !root.RYO_HOP_OFF) { fx._p2c = 1; /*RYOBOUNCE*/ try { if (root.P2_CTL && P2_CTL.cur() === 'ryo' && root.P2_STAND && P2_STAND.hopPlay) P2_STAND.hopPlay(); else AU.play('ryo_egy_' + (root.RYO_EGY_SND || 'A'), { gain: 0.9 }); } catch (e9) {} return; }\n", '/*RYOBOUNCE*/ try { if (root.P2_CTL && P2_CTL.cur()')
sub("else if (card.t === 'charge') AU.play('pl_chg_' + vk);",
    "else if (card.t === 'charge') { if (!(si === 0 && chId === 'ryo' && !root.RYO_HOP_OFF)) AU.play('pl_chg_' + vk); /*RYOBOUNCE: Ryo's new energy sound plays with his hops*/ }", 'RYOBOUNCE: Ryo\'s new energy sound')
if s != o:
    open(path, 'w', encoding='utf-8').write(s); print('applied')
else: print('no change')
