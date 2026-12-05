#!/usr/bin/env python3
"""ember-gouki (Erik t1321u / t1333u). Idempotent, marker-bounded. usage: python3 tools/embergouki/apply.py [index.html]

1) DOUBLES ON THE NEW ENGINE (root cause of the 'old Ember Breaker' in the Gouki fight):
   after the scripted loss in Gouki's item-revival loop, the Bond unlocks the shared Double and the finale round (ctx.gkFin)
   is won with it. Fierce = BURN THE LINE (Aoi's Wildfire Rush -> Ryo's Ember Breaker). doDouble only ever asked root.P2DBL
   (Final Bell) and also forced the old field scene in Gouki's finale (keepLand), so Burn the Line / Spring Tide always played
   the OLD board double (old Ember Breaker blow), and Gouki's finale double always did. The painted2 versions (p2_dbl2.js)
   were registered in root.P2DBLS but never picked. Now doDouble picks root.P2DBLS[kind] when its use() passes (any fight,
   Gouki's finale included: the painted doubles end through land -> fin:ko -> FFF_SM.downNow like the singles; the finale's
   DBL.release() is a no-op with nothing kept). Old path stays the fallback (and FFF_P2DBL_OFF still forces it).
2) GOUKI REMATCH INTRO: coming back to the Main Court after a failed attempt, Gouki gets a short rematch exchange
   (3 variants, rotating per attempt) instead of the first-attempt entry (halls / motive / seal question).
   Counted per run in SAVE.gkTry {ng, n = Gouki finale fights started, r = rematch intros shown} (keyed on SAVE.ngp so NG+ starts fresh). GK_RM_OFF = true restores the old entry.
"""
import sys, os, re
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')
s = open(P, encoding='utf-8').read(); s0 = s

# ---- 1) doDouble picks the painted2 double by kind ----
OLD1 = "var P2D = !keepLand && root.P2DBL && root.P2DBL.use(fx.dbl) ? root.P2DBL : null, camT = null, run;"
NEW1 = ("var P2D = /* EMBERGOUKI_DBL */ (function (k) { var R = root.P2DBLS && root.P2DBLS[k]; try { if (R && R.use && R.use(k)) { ev('dbl:pick:p2:' + k + (keepLand ? ':gkfin' : '')); return R; } } catch (eP) {} "
        "ev('dbl:pick:old:' + k); return !keepLand && root.P2DBL && root.P2DBL.use(k) ? root.P2DBL : null; })(fx.dbl) /* /EMBERGOUKI_DBL */, camT = null, run;")
if 'EMBERGOUKI_DBL' not in s:
    assert s.count(OLD1) == 1, 'doDouble P2D anchor'
    s = s.replace(OLD1, NEW1)

# ---- 2) Gouki rematch intro ----
OLD2 = "function gkMotive(L) { var F = hushBossFeed(),"
NEW2 = "function gkMotive(L) { /* EMBERGOUKI_RM */ var RM = typeof gkRematch === 'function' ? gkRematch() : null; if (RM) return RM; /* /EMBERGOUKI_RM */ var F = hushBossFeed(),"
if 'EMBERGOUKI_RM */' not in s:
    assert s.count(OLD2) == 1, 'gkMotive anchor'
    s = s.replace(OLD2, NEW2)
BLOCK = r"""/* EMBERGOUKI_RM_BEGIN (Erik t1333u): back on the Main Court after a failed attempt, Gouki knows they came back.
 * One short exchange instead of the first-attempt entry (the halls line, the motive lines, Ryo's seal question); a different variant each attempt. */
var GK_RM = [
  [['', '<p class="dim">Gouki hasn\u2019t moved from center court. He watches them walk back in.</p>'],
    ['gouki', 'Back already?{p} {slow}The bleachers have room for one more.{/slow}', { mood: 'calm' }],
    ['ryo', 'Save the seat. You\u2019ll need it.', { mood: 'neutral' }]],
  [['', '<p class="dim">The crack under center court pulses as they step back onto the floor.</p>'],
    ['gouki', 'You crawled back. Good.{p} {slow}I hate leaving a meal half-finished.{/slow}', { mood: 'calm' }],
    ['ryo', 'Then finish it. If you can.', { mood: 'neutral' }]],
  [['', '<p class="dim">Gouki is waiting exactly where they left him.</p>'],
    ['gouki', 'Again?{p} {slow}Every time you fall, my court gets a little hungrier.{/slow}', { mood: 'calm' }],
    ['ryo', 'Then it can watch you go down.', { mood: 'neutral' }]]];
function gkTryS() { var ng = SAVE.ngp | 0, t = SAVE.gkTry; if (!t || t.ng !== ng) t = SAVE.gkTry = { ng: ng, n: 0, r: 0 }; return t; }
function gkRematch() { try { if (SAVE.gouki || SAVE.ch1 || root.GK_RM_OFF) return null; var t = gkTryS(); if (!(t.n | 0)) return null; /* no Gouki fight yet this run: the first-attempt entry */
    var i = (t.r | 0) % GK_RM.length; t.r = (t.r | 0) + 1; save(); ev('world:gouki:rematch:' + t.n + ':' + i);
    return GK_RM[i].map(function (l) { return l.slice(); }); } catch (e) { return null; } }
/* an attempt = a Gouki finale fight that starts (phase 1, the loop, or the Bond round); counted per run (NG+ keyed) */
if (typeof fight === 'function' && !fight._gkRm) { (function (f0) { fight = function (a, b, c) { try { if (a && a[0] === 'gouki' && c && c.gkPhase && !SAVE.gouki && !SAVE.ch1) { var t = gkTryS(); t.n = (t.n | 0) + 1; } } catch (eT) {} return f0.apply(this, arguments); }; fight._gkRm = 1; })(fight); }
/* EMBERGOUKI_RM_END */
"""
ANCH = "out.push(['gouki', 'Get through me and find out.', { mood: 'calm' }]); /* sun3-kimura: burning questions before the fight (t3751u) */\n  return out; }\n"
if 'EMBERGOUKI_RM_BEGIN' not in s:
    assert s.count(ANCH) == 1, 'gkMotive end anchor'
    s = s.replace(ANCH, ANCH + BLOCK)
else:
    s = re.sub(r'/\* EMBERGOUKI_RM_BEGIN.*?/\* EMBERGOUKI_RM_END \*/\n', lambda m: BLOCK, s, flags=re.S)
if s != s0: open(P, 'w', encoding='utf-8').write(s); print('applied', P)
else: print('already applied', P)
