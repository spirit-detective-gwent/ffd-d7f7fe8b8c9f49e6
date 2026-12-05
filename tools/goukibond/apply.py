"""gouki-bondchoice (Erik t1338u / t1343u / t1344u / t1346u / t1347u): Ch1 Gouki fight, start of round two.
 After gouki-r2show's drain show (six spectators die), Gouki pulls Tanaka, Mori and Kimura down to the court; Aoi's bond card 'gk_stands'
 (graded best/mid/clash like the other decision cards, pays the removed gym-doors question's 85/43/17; B.path never changes) ; one dice roll
 per answer (GKBC_ODDS) decides who is saved, played out in the scene; stored in SAVE.gkBC / SAVE.gkSaved. Round two is unchanged (the scripted
 loss). Payoff: final-round assists (UI chips), Gouki names only the dead in the Bond moment, survivors at the shrine / darker beat at none,
 Ch2 stubs (GKBC_CH2 / gkBcCh2).
 Removed: the gym-doors bond question 'dg_gouki' trigger (its data stays for old saves; the ofuda gate no longer waits for it).
Idempotent: JS/CSS blocks are marker-bounded and re-written in place; hand edits carry a GKBOND tag and are skipped when present.
t1370u: the three hang in the air above Gouki, spread wide, drained along glowing streams (SVG + WAAPI, only during the scene).
usage: python3 apply.py [index.html]   (run after gouki-r2show's apply; order-tolerant vs gouki-collapse / gouki-pa / gouki-ending / ember-gouki / chase-handoff; no-foxfire last)"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
def rep(old, new, tag):
    global t
    if tag in t: return
    n = t.count(old); assert n == 1, (tag, n, old[:90]); t = t.replace(old, new, 1)
def block(begin, end, body):
    global t
    i = t.find(begin)
    if i >= 0:
        j = t.index(end, i) + len(end); t = t[:i] + body + t[j:]; return True
    return False

CSS = ("/*GKBOND_CSS_BEGIN*/\n"
 ".gkbcS{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.gkbcS path{fill:none;stroke-linecap:round}\n"
 ".gkbcS .o{stroke:rgba(150,60,255,.32);stroke-width:22;animation:gkbcGl 1.15s ease-in-out infinite alternate}@keyframes gkbcGl{from{stroke-width:20;opacity:.7}to{stroke-width:32;opacity:1}}\n"
 ".gkbcS .m{stroke:url(#gkbcGr);stroke-width:10;opacity:.93}.gkbcS .c{stroke:#fbf3ff;stroke-width:2.6;stroke-dasharray:10 16;animation:gkbcFlow .55s linear infinite}@keyframes gkbcFlow{to{stroke-dashoffset:-26}}\n"
 ".gkbcS .src{transform-box:fill-box;transform-origin:center;animation:gkbcSrc .6s ease-in-out infinite alternate}@keyframes gkbcSrc{from{transform:scale(.7);opacity:.7}to{transform:scale(1.3);opacity:1}}\n"
 ".gkbcSt.pull .c{stroke:#fff;stroke-dasharray:18 7;animation-duration:.2s}.gkbcSt.pull .m{stroke:#f4e6ff;stroke-width:11}.gkbcSt.pull .o{stroke:rgba(205,140,255,.6)}\n"
 ".gkbcSt.snap{animation:gkbcSnp .6s ease-out forwards}@keyframes gkbcSnp{0%{opacity:1}18%{opacity:1;filter:brightness(2.2)}100%{opacity:0}}.gkbcSt.gone{transition:opacity .45s;opacity:0}\n"
 ".gkbcFl{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(214,160,255,.72) 30%,rgba(140,60,255,0) 68%)}\n"
 ".gkbcTint{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:30;opacity:0;background:radial-gradient(ellipse at 50% 36%,rgba(150,60,255,.05) 25%,rgba(84,16,160,.38) 100%)}\n"
 ".wsp.gkaura.gkbcFeed,.wsp.gkbcFeed{filter:drop-shadow(0 0 7px rgba(186,104,255,.85)) drop-shadow(0 0 16px rgba(120,40,220,.55))}\n"
 ".wsp.gkbcLev{animation:gkbcBob 2.3s ease-in-out infinite alternate,gkbcFlk 1.9s linear infinite;transition:filter .6s}.wsp.gkr2b.gkbcLev{-webkit-mask-image:linear-gradient(#000 93.5%,transparent 96.5%);mask-image:linear-gradient(#000 93.5%,transparent 96.5%)}\n"
 "@keyframes gkbcBob{from{translate:0 0}to{translate:0 -6px}}@keyframes gkbcFlk{0%,100%{opacity:1}6%{opacity:.6}8%{opacity:1}47%{opacity:.84}50%{opacity:1}71%{opacity:.5}73%{opacity:.95}}\n"
 ".wsp.gkbcLev[data-wk='1']{filter:saturate(.85) drop-shadow(0 0 5px rgba(190,110,255,.9))}.wsp.gkbcLev[data-wk='2']{filter:saturate(.68) brightness(.92) drop-shadow(0 0 6px rgba(190,110,255,.9))}\n"
 ".wsp.gkbcLev[data-wk='3']{filter:saturate(.5) brightness(.82) drop-shadow(0 0 7px rgba(190,110,255,.9));animation-duration:2.3s,1.1s}.wsp.gkbcLev[data-wk='4']{filter:saturate(.3) brightness(.72) drop-shadow(0 0 8px rgba(190,110,255,.95));animation-duration:2.3s,.8s}\n"
 ".wsp.gkbcLev[data-wk='5']{filter:grayscale(1) brightness(.62) drop-shadow(0 0 9px rgba(255,255,255,.9))}.wsp.gkbcLev.gkbcTorn{animation:gkbcTug .09s linear infinite}@keyframes gkbcTug{0%,100%{translate:0 0}25%{translate:-2px -1px}75%{translate:2px 0}}\n"
 ".wsp.gkbcLev.gkbcRel{animation:none;filter:brightness(1.3) drop-shadow(0 0 10px rgba(255,214,110,.95))}\n"
 ".gkbcSh{position:absolute;left:0;top:0;width:18px;height:4px;margin:-2px 0 0 -9px;border-radius:2px;pointer-events:none;background:linear-gradient(90deg,rgba(255,240,190,0),#fff6d0 60%,#fff);box-shadow:0 0 6px 2px rgba(255,200,90,.85)}\n"
 ".gkbcSh.vio{background:linear-gradient(90deg,rgba(220,180,255,0),#ecd9ff 60%,#fff);box-shadow:0 0 6px 2px rgba(170,90,255,.85)}\n"
 ".gkbcSpark{position:absolute;left:0;top:0;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff,rgba(255,226,150,.85) 35%,rgba(255,170,60,0) 70%);animation:gkbcSp .6s ease-out forwards}@keyframes gkbcSp{from{opacity:1;scale:.3}to{opacity:0;scale:1.6}}.gkbcSpark.vio{background:radial-gradient(circle,#fff,rgba(214,160,255,.85) 35%,rgba(140,60,255,0) 70%)}\n"
 ".gkbcSp{position:absolute;left:0;top:0;width:40px;height:52px;margin:-26px 0 0 -20px;border-radius:50% 50% 45% 45%;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,#fff,#d8b4ff 45%,rgba(140,60,255,0) 72%)}\n"
 ".gkbcNm{position:absolute;transform:translate(-50%,-100%);pointer-events:none;white-space:nowrap;font:800 15px/1 system-ui,sans-serif;letter-spacing:.08em;text-align:center;color:#fff;text-shadow:0 2px 0 #000,0 0 8px rgba(0,0,0,.9);animation:gkbcNm 2.5s ease-out forwards}\n"
 ".gkbcNm small{display:block;margin-top:3px;font:700 10px/1 system-ui,sans-serif;letter-spacing:.2em}.gkbcNm.ok small{color:#ffd76a}.gkbcNm.gone{color:#d9d2e6}.gkbcNm.gone small{color:#b9a4d8}\n"
 "@keyframes gkbcNm{0%{opacity:0;translate:0 8px}12%{opacity:1;translate:0 0}75%{opacity:1}100%{opacity:0;translate:0 -14px}}\n"
 ".wsp.gkbcFree{filter:none}\n"
 "#gkAs{position:absolute;right:5px;top:31%;z-index:40;display:flex;flex-direction:column;gap:6px;pointer-events:none}\n"
 ".gkAsB{pointer-events:auto;display:grid;grid-template-columns:34px auto;grid-template-rows:auto auto;column-gap:5px;align-items:center;min-width:92px;padding:4px 8px 4px 4px;border-radius:22px;border:1.5px solid rgba(255,215,120,.85);background:rgba(20,12,34,.88);color:#fff;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.5);touch-action:manipulation}\n"
 ".gkAsB i{grid-row:1/3;width:34px;height:34px;border-radius:50%;background:#2a1a40 center 18%/cover no-repeat;border:1px solid rgba(255,255,255,.4)}.gkAsB.all i{background:radial-gradient(circle,#ffe39a,#ff9a3c 60%,#7a2a00)}\n"
 ".gkAsB b{font:800 11px/1.1 system-ui,sans-serif}.gkAsB small{font:700 9px/1.1 system-ui,sans-serif;letter-spacing:.08em;color:#ffd76a}\n"
 ".gkAsB:active{transform:scale(.94)}.gkAsB:disabled{opacity:.55}.gkAsB.used{opacity:.28;filter:grayscale(1)}\n"
 "/*GKBOND_CSS_END*/")
if not block("/*GKBOND_CSS_BEGIN*/", "/*GKBOND_CSS_END*/", CSS):
    rep("@keyframes gkw{", CSS + "\n@keyframes gkw{", 'GKBOND_CSS_BEGIN')

JS = open(os.path.join(HERE, 'gkbond.js'), encoding='utf8').read().rstrip('\n')
if not block("/*GKBOND_BEGIN*/", "/*GKBOND_END*/", JS):
    rep("function gymPlaques(k) {", JS + "\nfunction gymPlaques(k) {", 'GKBOND_BEGIN')
UI = open(os.path.join(HERE, 'gkassist_ui.js'), encoding='utf8').read().rstrip('\n')
if not block("/*GKASSIST_UI_BEGIN*/", "/*GKASSIST_UI_END*/", UI):
    rep("/*CRACK_UI_END*/", "/*CRACK_UI_END*/\n" + UI, 'GKASSIST_UI_BEGIN')

rep("function render(dealAll) { srvChip(); laneChip(); otaChip();",
    "function render(dealAll) { srvChip(); laneChip(); otaChip(); try { if (typeof gkAsRender === 'function') gkAsRender(); } catch (eGA) {} /* GKBOND assists */", 'GKBOND assists')
rep("else if (c.t !== 'sig' && (op.dodge > 0 || op.echoDg > 0)) {",
    "else if (si === 1 && b.gkDodge && c.t !== 'sig') { b.gkDodge = 0; dodged = true; fx.dodged = true; fx.ev.push({ t: 'dodge', side: 0, n: 100, lb: 'WARNED' }); fx.log.push(c.n + ': warned, dodged'); } /* GKBOND: Tanaka's warning */\n    else if (c.t !== 'sig' && (op.dodge > 0 || op.echoDg > 0)) {", "GKBOND: Tanaka's warning")
rep("scene(null, GK_FIN.mid, function () {", "scene(null, gkBcMidLines(), function () { /* GKBOND mid */", 'GKBOND mid')
rep("scene(null, GK_FIN.bond, function () {", "scene(null, gkBcBondLines(), function () { /* GKBOND bond */", 'GKBOND bond')
rep("pairCharge(function () { fight(['gouki'], true, { gkPhase: 2, gkFin: 1, _ru: 1 }); });",
    "pairCharge(function () { fight(['gouki'], true, { gkPhase: 2, gkFin: 1, _ru: 1, gkAssist: gkBcAssist() /* GKBOND fin */ }); });", 'GKBOND fin')
rep("fight(['gouki'], true, { gkPhase: 2, gkFin: 1 }); return;",
    "fight(['gouki'], true, { gkPhase: 2, gkFin: 1, gkAssist: gkBcAssist() /* GKBOND resume */ }); return;", 'GKBOND resume')
rep("if (STORY && STORY.bond && dg < 420 && !SAVE.gouki && nurseDone()",
    "if (false /* GKBOND (Erik t1347u): the gym-doors question dg_gouki moved to the round-two card gk_stands */ && STORY && STORY.bond && dg < 420 && !SAVE.gouki && nurseDone()", 'GKBOND (Erik t1347u)')
rep("!pk.dg_gouki || lv < 4 ? 'later'", "lv < 4 ? 'later' /* GKBOND: no gym-doors question any more */", 'GKBOND: no gym-doors')
rep("dg_gouki: { best: 85, mid: 43, clash: 17 } }", "dg_gouki: { best: 85, mid: 43, clash: 17 }, gk_stands: { best: 85, mid: 43, clash: 17 } /* GKBOND: moved from dg_gouki */ }", 'GKBOND: moved from dg_gouki')
open(P, 'w', encoding='utf8').write(t); print('applied', P)
