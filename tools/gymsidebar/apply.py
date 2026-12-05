#!/usr/bin/env python3
"""gym-sidebar (Erik t1284u): the Gym Side Court's barred side door reads as an interactable.
A code-painted steel drop-bar in two bolted brackets across a framed, panelled door; two look glints on the bar
(the existing FFF_GLINT pool: no new loop); Ryo stops and looks at it once with a line; Slide the bar plays a
one-shot slide-out + clank-to-floor, then the door swings open. The bar stays on the floor (SAVE via gymS().e.sidebolt).
usage: apply.py <index.html>   (idempotent: refuses to run twice)"""
import sys
P = sys.argv[1]; s = open(P, encoding='utf8').read()
assert 'gym-sidebar' not in s, 'already applied'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)

# ---- CSS: replace the three old .gkside rules ----
OLD_CSS = [
 ".wprop.gkside{border-radius:3px 3px 0 0;background:linear-gradient(90deg,#3c2a1e,#8a5a36 18%,#9a673f 50%,#8a5a36 82%,#3c2a1e);box-shadow:inset 0 0 0 2px #1c1622,0 3px 6px rgba(0,0,0,.35);pointer-events:none}\n",
 ".wprop.gkside b{position:absolute;left:10%;right:10%;top:46%;height:9px;border-radius:3px;background:linear-gradient(180deg,#d9dde2,#8c939b);box-shadow:inset 0 0 0 1.5px #1c1622;transition:transform .4s}\n",
 ".wprop.gkside.open b{transform:translateY(-34px) rotate(-8deg)}\n"]
for o in OLD_CSS: assert s.count(o) == 1, o[:60]
NEW_CSS = (
 "/* gym-sidebar (Erik t1284u): the side door is a real barred door. Frame + panelled leaf + a heavy steel drop-bar in two bolted brackets.\n"
 "   Room px (the prop is 62x230). Static paint; the only motion is the one-shot slide/fall (.slide) and the leaf swing (.open). Sparkle = FFF_GLINT. */\n"
 ".wprop.gkside{border-radius:4px 4px 0 0;background:linear-gradient(90deg,#1d2228,#3d4650 30%,#2a3038 70%,#15191e);box-shadow:inset 0 0 0 2px #121018,0 3px 6px rgba(0,0,0,.4);pointer-events:none;overflow:visible}\n"
 ".wprop.gkside s{position:absolute;left:5px;right:5px;top:5px;bottom:0;background:linear-gradient(90deg,#05070c,#101a2a 60%,#1d3450);box-shadow:inset 0 0 10px rgba(0,0,0,.9)}\n"
 ".wprop.gkside s::after{content:'';position:absolute;right:0;top:12%;bottom:0;width:70%;background:linear-gradient(270deg,rgba(170,205,240,.38),rgba(170,205,240,0));opacity:0;transition:opacity .5s .25s}\n"
 ".wprop.gkside u{position:absolute;left:5px;right:5px;top:5px;bottom:0;border-radius:2px 2px 0 0;transform-origin:100% 50%;transition:transform .55s cubic-bezier(.3,.7,.3,1);"
 "background:linear-gradient(180deg,rgba(255,255,255,0) 0 25%,rgba(0,0,0,.18) 25% 26%,rgba(255,255,255,0) 26% 100%),linear-gradient(90deg,#4a3222,#8f5d37 16%,#a26d43 48%,#8a5734 84%,#4a3222);box-shadow:inset 0 0 0 2px #1c1622}\n"
 ".wprop.gkside u::before{content:'';position:absolute;left:22%;right:22%;top:7%;height:13%;border:2px solid #1c1622;border-radius:2px;background:repeating-linear-gradient(45deg,rgba(40,50,60,.5) 0 2px,transparent 2px 6px),linear-gradient(160deg,#c8d9e6,#6f8798 60%,#4c6274)}\n"
 ".wprop.gkside u::after{content:'';position:absolute;left:14%;right:14%;top:56%;height:34%;border:2px solid rgba(28,22,34,.55);border-radius:2px;box-shadow:inset 0 2px 0 rgba(255,220,180,.18),inset 0 -2px 0 rgba(0,0,0,.25)}\n"
 ".wprop.gkside em{position:absolute;top:93px;width:15px;height:30px;border-radius:3px;z-index:2;background:radial-gradient(circle at 50% 18%,#d8dde3 0 1.6px,#30363e 2.2px,transparent 2.6px),radial-gradient(circle at 50% 82%,#d8dde3 0 1.6px,#30363e 2.2px,transparent 2.6px),linear-gradient(90deg,#3a414a,#8e979f 45%,#5b636c);box-shadow:inset 0 0 0 2px #15131b,0 2px 3px rgba(0,0,0,.5)}\n"
 ".wprop.gkside em.l{left:-9px}.wprop.gkside em.r{right:-9px}\n"
 ".wprop.gkside b{position:absolute;left:-15px;width:92px;top:99px;height:18px;border-radius:4px;z-index:1;will-change:transform;"
 "background:repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) left/11px 100% no-repeat,repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) right/11px 100% no-repeat,linear-gradient(180deg,#f4f7fa 0,#c3cad2 22%,#8a939d 62%,#4d545d 100%);"
 "box-shadow:inset 0 0 0 2px #15131b,0 4px 5px rgba(0,0,0,.5)}\n"
 ".wprop.gkside b i{position:absolute;left:37px;width:18px;top:-9px;height:11px;border:3px solid #15131b;border-bottom:0;border-radius:8px 8px 0 0;background:transparent;box-shadow:inset 0 2px 0 #c9302a,0 -1px 0 #e0544a}\n"
 "@keyframes gkbarOut{0%{transform:translate(0,0) rotate(0)}14%{transform:translate(2px,-4px) rotate(-1deg)}58%{transform:translate(-78px,-4px) rotate(-2deg)}74%{transform:translate(-92px,46px) rotate(-38deg)}86%{transform:translate(-96px,112px) rotate(-14deg)}93%{transform:translate(-96px,104px) rotate(-10deg)}100%{transform:translate(-96px,110px) rotate(-11deg)}}\n"
 ".wprop.gkside.slide b{animation:gkbarOut .9s cubic-bezier(.4,0,.6,1) forwards}\n"
 ".wprop.gkside.open b{transform:translate(-96px,110px) rotate(-11deg)}\n"
 ".wprop.gkside.open u{transform:perspective(260px) rotateY(62deg)}.wprop.gkside.open s::after{opacity:1}\n")
s = s.replace(OLD_CSS[0] + OLD_CSS[1], NEW_CSS, 1); assert OLD_CSS[0] not in s
rep(OLD_CSS[2], '')

# ---- the prop markup ----
rep("e.style.zIndex = 41; e.innerHTML = '<b></b>'; layer.appendChild(e); W.ints.push({ el: e }); W.gkSideEl = e; }",
    "e.style.zIndex = 41; e.innerHTML = '<s></s><u></u><em class=\"l\"></em><em class=\"r\"></em><b><i></i></b>'; /* gym-sidebar */ layer.appendChild(e); W.ints.push({ el: e }); W.gkSideEl = e; }")

# ---- Slide the bar: one-shot slide + clank, then the door swings open, then the line ----
rep("""function gkBolt() { var S = gymS(); if (S.e.sidebolt) return; S.e.sidebolt = 1; save(); AU.play('door', { gain: 0.8 }); ev('world:gym:side:unbolt'); if (W.gkSideEl) W.gkSideEl.classList.add('open'); if (typeof tagsBuild === 'function') try { tagsBuild(); } catch (e) {}
  W.dlg = true; scene(null, GKH.bolt, function () { W.dlg = false; }); }""",
"""function gkBolt() { var S = gymS(); if (S.e.sidebolt) return; S.e.sidebolt = 1; save(); ev('world:gym:side:unbolt'); if (typeof tagsBuild === 'function') try { tagsBuild(); } catch (e) {}
  W.dlg = true; gkBarSlide(function () { scene(null, GKH.bolt, function () { W.dlg = false; }); }); }
/* gym-sidebar (Erik t1284u): the bar slides out of its brackets, clanks onto the floor, then the leaf swings open (one-shot CSS; three timers) */
function gkBarSlide(done) { var e = W.gkSideEl, r = W.ryo; ev('world:gym:side:bar:slide');
  if (r && e) { try { var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 108; r.flip = bx < r.x; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); } catch (eF) {} }
  if (!e || e.classList.contains('open')) { if (e) e.classList.add('open'); AU.play('door', { gain: 0.8 }); done(); return; }
  e.classList.add('slide'); AU.play('gear_off', { gain: 0.7, rate: 0.8 });
  setTimeout(function () { AU.play('clash', { gain: 0.55, rate: 1.25 }); ev('world:gym:side:bar:clank'); }, 780);
  setTimeout(function () { e.classList.add('open'); AU.play('door', { gain: 0.8 }); ev('world:gym:side:bar:open'); }, 1050);
  setTimeout(done, 1650); }
/* gym-sidebar: Ryo sees the bar once (first time he is near it): he stops, looks at it, one line */
function gkBarSaw() { var S = gymS(), r = W.ryo, e = W.gkSideEl; S.e.sidesaw = 1; save(); ev('world:gym:side:bar:saw');
  if (r && e) { var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 108; W.path = []; W.arrive = null; r.v = 0; r.flip = bx < r.x; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); }
  gkSay('ryo', 'A steel bar across the side door. That slides off from in here.'); }
function gkBarNear() { var e = W.gkSideEl, r = W.ryo; if (!e || !r || !e.parentNode) return false; var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 120; return Math.hypot(r.x - bx, r.y - by) < 250; }""")

# the inside door (walk into it before using the tag): same slide, then out
rep("""function gkSideUse() { /* the door from inside: always opens (Ryo slides the bar), out to the yard */ var S = gymS(); if (!S.e.sidebolt) { S.e.sidebolt = 1; save(); ev('world:gym:side:unbolt:out'); }
  W.dlg = true; ev('world:gym:side:out'); W.inRet = gkSideOut(); intFade(function () { W.dlg = false; intExit(); }); }""",
"""function gkSideUse() { /* the door from inside: always opens (Ryo slides the bar), out to the yard */ var S = gymS(), slid = !S.e.sidebolt; if (slid) { S.e.sidebolt = 1; save(); ev('world:gym:side:unbolt:out'); }
  W.dlg = true; var go = function () { ev('world:gym:side:out'); W.inRet = gkSideOut(); intFade(function () { W.dlg = false; intExit(); }); }; if (slid && W.gkSideEl && gymRoom() === 'side') gkBarSlide(go); else go(); }""")

# Ryo notices (rides gymHushFrame, which already runs per frame in the gym rooms)
rep("""  if (k === 'foyer' && gkE1Due() && !W.libPend && W.cool <= 0.6 && !document.querySelector('.helpov.on,#help.on')) { gkE1(); return true; }
  return false; }""",
"""  if (k === 'foyer' && gkE1Due() && !W.libPend && W.cool <= 0.6 && !document.querySelector('.helpov.on,#help.on')) { gkE1(); return true; }
  if (k === 'side' && gkLive() && !W.libPend && !W.gkE3 && !W.gkHaul && W.cool <= 0.6) { var Sb = gymS(); if (!Sb.e.sidebolt && !Sb.e.sidesaw && gkBarNear()) { gkBarSaw(); return true; } } /* gym-sidebar */
  return false; }""")

# the narration line
rep("""  bolt: [['', '<p class="dim">Ryo slides the bar back. Cold air from the yard. The side door is open now, from both sides.</p>'],""",
    """  bolt: [['', '<p class="dim">Ryo works the steel bar out of its brackets. It hits the floor with a clang. Cold air from the yard. The side door is open now, from both sides.</p>'],""")

# the sparkle: two look glints on the bar while it is still across the door (FFF_GLINT pool, no new loop)
rep("/* GLINT_END */", """try { glintReg('gkbar', function () { if (typeof gymRoom !== 'function' || gymRoom() !== 'side' || !gkLive() || gymS().e.sidebolt) return; var e = W.gkSideEl; if (!e || !e.parentNode) return;
  var x = parseFloat(e.style.left), y = parseFloat(e.style.top); glintAt(x + 31, y + 92, 'look', 'gkbar:grip'); glintAt(x - 6, y + 104, 'look', 'gkbar:end'); }); } catch (eGB) {} /* gym-sidebar (Erik t1284u) */
/* GLINT_END */""")
# t1286u: drop the 'Slide the bar' label pill (chip-less tag, like the other glint tags; same fn / near-interact)
rep("out.push({ key: id + ':gkbolt', lab: 'Slide the bar', x: a[0] + 20, y: a[1] - 120, below: false, ax: a[0], ay: a[1], R: 120, cls: '', fn: gkBolt }); }",
    "out.push({ key: id + ':gkbolt', lab: 'Slide the bar', x: a[0] + 20, y: a[1] - 120, below: false, ax: a[0], ay: a[1], R: 120, cls: '', fn: gkBolt, _glint: 'hide', obj: lw(GYMG.side, [1022, 318]).concat(lw(GYMG.side, [1144, 574])) }); } /* gym-sidebar (Erik t1286u): no label pill; the sparkle is the cue. The whole door + bar (plus a margin) is the tap target */")
rep("if (D.yard && typeof gkSideUse === 'function') { gkSideUse(); return; } /* sun3-dread-gouki: the side door */",
    "if (D.yard && typeof gkSideUse === 'function') { if (k === 'side' && gkLive() && !gymS().e.sidebolt && typeof gkBolt === 'function') { ev('world:gym:side:bar:tap'); gkBolt(); return; } gkSideUse(); return; } /* sun3-dread-gouki: the side door. gym-sidebar t1286u: no label pill, so a tap on the barred door / bar (or walking into it) slides the bar off in place first, like the old pill */")
open(P, 'w', encoding='utf8').write(s); print('ok')
