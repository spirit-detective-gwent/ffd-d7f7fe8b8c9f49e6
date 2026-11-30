#!/usr/bin/env python3
"""sun1-hitko (then run tools/slowmo/inject.py: sm.js finishSlow calls koRelease): one red per KO, time-based hit tint, KO hit-stop (Erik t1023u/t1024u). Run once on a sun1-int index.html."""
import sys, re
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
h = open(P, encoding='utf-8').read()
def rep(old, new, n=1):
    global h
    c = h.count(old); assert c == n, (old[:80], c); h = h.replace(old, new)
assert 'sun1-hitko' not in h, 'already applied'
# 1. helpers next to figOf
rep("function figOf(si) { return si === 0 ? ST.figP : ST.figE; }",
"""function figOf(si) { return si === 0 ? ST.figP : ST.figE; }
/* sun1-hitko (Erik t1023u): the red hit tint fades on game time scaled by the slow-mo rate (~0.5 s at 1x, fast drop then a soft tail;
 * a near-freeze holds it). A killing blow is decided at contact: one white frame, the red, a 100 ms hit-stop and the heavy shake, and the
 * red then holds low (koHold) with the hurt pose locked until the KO handler releases it, so the hit flows into the KO with no second red.
 * Plain hits get the white frame and a 60 ms hit-stop. Reduced flash: no white frame and no red tint. */
var RED_S = 0.5, RED_HOLD = 0.6, KO_HOLD_MAX = 4500;
function hitRate() { try { var S = root.FFF_SM; return S && S.rate && !root.FFF_SM_OFF ? Math.max(0, S.rate()) : 1; } catch (e) { return 1; } }
function hitDecay(f, dt) { var h = f.hit || 0; if (h <= 0) return 0; if (f.koHold && performance.now() - (f.koT || 0) > KO_HOLD_MAX) f.koHold = 0;
  var n = h - dt * hitRate() / RED_S; if (f.koHold) n = h > RED_HOLD ? Math.max(RED_HOLD, n) : h; return Math.max(0, n); }
function redA(h) { return 0.6 * Math.pow(Math.min(1, h), 1.7); }
function hitStopMs(ms) { if (!ms || ST.frz || ST.ff || (ST.set && ST.set.fast)) return; var g = $('#game'); if (!g) return;
  /* three frames first: the white frame, then the red one, which the freeze holds */
  requestAnimationFrame(function () { requestAnimationFrame(function () { requestAnimationFrame(function () { if (ST.frz || ST.ff || !g) return;
    ST.frz = true; ST._hko = 1; g.classList.add('hitstop'); ev('hitko:stop:' + ms);
    setTimeout(function () { if (!ST._hko) return; ST._hko = 0; ST.frz = false; g.classList.remove('hitstop'); }, ms); }); }); }); }
function bigShake() { if (ST.set.shake === 'off') return; var st = $('#stage'); if (!st) return; ST._shk2 = performance.now(); st.classList.remove('shake', 'shake2'); void st.offsetWidth; st.classList.add('shake2'); setTimeout(function () { st.classList.remove('shake2'); }, 560); }
function hitPop(si, ko) { var f = figOf(si); if (!f) return;
  if (ko) { f.koHold = 1; f.koT = performance.now(); f.hurtLock = 1; f.poseT = Math.max(f.poseT || 0, 0.85); ev('hitko:lethal:' + si); }
  if (ST.ff) return;
  if (ST.set.flash !== 'low') { f.pw = 1; f.pw1 = 1; }
  if (ko) bigShake(); if (!CU.on) hitStopMs(ko ? 100 : 60); } /* a close-up runs its own white flash and freeze */
function koRelease(si) { var f = figOf(si); if (f) { f.koHold = 0; ev('hitko:release:' + si); } } /* the KO takes over from the held red: it drains on game time, no second flash */
root.FFF_HITKO = { hitStopMs: hitStopMs, rate: hitRate };""")
# 2. draw loop: decay + tint + one-frame white
rep("f.hit = Math.max(0, f.hit - 0.03);", "f.hit = hitDecay(f, dtF);")
rep("if (f.hit > 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,40,40,' + f.hit * 0.6 + ')';",
    "if (f.hit > 0 && ST.set.flash !== 'low') { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,40,40,' + redA(f.hit) + ')';")
rep("f.pw = Math.max(0, f.pw - 0.2); }", "f.pw = f.pw1 ? 0 : Math.max(0, f.pw - 0.2); f.pw1 = 0; }")
# 3. impactPhase: lethal at contact
rep("var V = ST.view, ps = [], dy = 0, hurt = 0, from = V.map(function (v) { return v.hp; });",
    "var V = ST.view, ps = [], dy = 0, hurt = 0, from = V.map(function (v) { return v.hp; }), hpRun = from.slice(); /* sun1-hitko */")
rep("if (!fx.noHurt || fx.sigEnd) figOf(e.side).hurtLock = 0; figOf(e.side).hit = 1; shakeEl(f, 'hit');",
    "if (!fx.noHurt || fx.sigEnd) figOf(e.side).hurtLock = 0; figOf(e.side).hit = 1; hpRun[e.side] -= e.n; hitPop(e.side, hpRun[e.side] <= 0 && from[e.side] > 0 && !!(after && after[e.side] && after[e.side].hp <= 0)); shakeEl(f, 'hit');")
rep("floatAt(fe, 'COUNTER \\u2212' + e.n, 'neg', -10); figOf(e.side).hit = 1; shakeEl(f, 'hit');",
    "floatAt(fe, 'COUNTER \\u2212' + e.n, 'neg', -10); figOf(e.side).hit = 1; hpRun[e.side] -= e.n; hitPop(e.side, hpRun[e.side] <= 0 && from[e.side] > 0 && !!(after && after[e.side] && after[e.side].hp <= 0)); shakeEl(f, 'hit');")
# 4. cuHurtHold keeps the lock on a lethal final
rep("(function k() { if (performance.now() >= end || ST.ff) { f.hurtLock = 0;", "(function k() { if (performance.now() >= end || ST.ff) { f.hurtLock = f.koHold ? 1 : 0;")
rep("if (fg) { fg.pw = 1; if (dmg) { fg.hit = 1; fg.hurtLock = 0; fg.poseT = Math.max(fg.poseT || 0, 0.85); if (!last) setTimeout(function () { fg.poseT = 0; fg.hit = 0; }, 140); } }",
    "if (fg) { fg.pw = 1; if (dmg) { fg.hit = 1; fg.hurtLock = fg.koHold ? 1 : 0; fg.poseT = Math.max(fg.poseT || 0, 0.85); if (!last) setTimeout(function () { if (fg.koHold) return; fg.poseT = 0; fg.hit = 0; }, 140); } } /* sun1-hitko: a lethal chain keeps the hurt lock */")
# 5. KO handlers: release, never re-raise
rep("figOf(lose).hit = 1.5; sideEl(lose).classList.add('ko');", "koRelease(lose); sideEl(lose).classList.add('ko');")  # koPhase
rep("figOf(lose).hit = 1.5; ST.frz = true; g.classList.add('hitstop'); ev('fin:stop');", "koRelease(lose); ST.frz = true; g.classList.add('hitstop'); ev('fin:stop');", 2)  # finishSlow, finishBlow
rep("var b = ST.b, f = sideEl(1); ev('down'); figOf(1).hit = 1.5; f.classList.add('ko');", "var b = ST.b, f = sideEl(1); ev('down'); koRelease(1); f.classList.add('ko');")
# 6. group KO: fade out and stay hidden until the next bully swaps in
rep("floatAt(f.querySelector('.fbody'), 'DOWN!', 'brk', -30); await wait(1000); f.classList.remove('ko'); renderFoeRow();",
    "floatAt(f.querySelector('.fbody'), 'DOWN!', 'brk', -30); await wait(1000); var fbG = f.querySelector('.fbody'); if (fbG && fbG.animate) { try { fbG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out' }); } catch (eG) {} await wait(160); } if (fbG) { fbG.style.opacity = '0'; fbG.dataset.koGone = '1'; ev('hitko:gone'); } f.classList.remove('ko'); renderFoeRow(); /* sun1-hitko: no pop-back before the swap */")
rep("if (f) { f.im = CI.img(IMG[key] || ''); f.key = key; f.ch = id; f.hurtLock = 0; f.poseT = 0; f.hit = 0; f._ph = 0; f.anim = null; f._lbk = 0;",
    "if (f) { f.im = CI.img(IMG[key] || ''); f.key = key; f.ch = id; f.hurtLock = 0; f.koHold = 0; f.poseT = 0; f.hit = 0; f._ph = 0; f.anim = null; f._lbk = 0; var fbS = $('#fE .fbody'); if (fbS && fbS.dataset.koGone) { fbS.style.opacity = ''; delete fbS.dataset.koGone; }")
rep("if (ST.figE) { ST.figE.poseT = 0; ST.figE.hit = 0; } if (ST.figP) { ST.figP.poseT = 0; ST.figP.hit = 0; } }",
    "if (ST.figE) { ST.figE.poseT = 0; ST.figE.hit = 0; ST.figE.koHold = 0; ST.figE.hurtLock = 0; } if (ST.figP) { ST.figP.poseT = 0; ST.figP.hit = 0; ST.figP.koHold = 0; ST.figP.hurtLock = 0; } document.querySelectorAll('#game .fbody').forEach(function (b) { delete b.dataset.koGone; }); }")
# 7. no second flash in the KO keyframe; stageShake yields to a running heavy shake
rep("@keyframes ko{20%{transform:translateX(-6px);filter:brightness(3)}", "@keyframes ko{20%{transform:translateX(-6px)}")
rep("function stageShake() { if (ST.set.shake === 'off') return;", "function stageShake() { if (ST.set.shake === 'off' || (ST._shk2 && performance.now() - ST._shk2 < 520)) return;")
open(P, 'w', encoding='utf-8').write(h); print('ok')
