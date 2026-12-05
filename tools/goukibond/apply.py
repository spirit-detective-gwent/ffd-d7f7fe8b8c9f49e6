"""gouki-bondchoice (Erik t1338u / t1343u / t1344u / t1346u / t1347u): Ch1 Gouki fight, start of round two.
 After gouki-r2show's drain show (six spectators die), Gouki pulls Tanaka, Mori and Kimura down to the court; Aoi's bond card 'gk_stands'
 (graded best/mid/clash like the other decision cards, pays the removed gym-doors question's 85/43/17; B.path never changes) ; one dice roll
 per answer (GKBC_ODDS) decides who is saved, played out in the scene; stored in SAVE.gkBC / SAVE.gkSaved. Round two is unchanged (the scripted
 loss). Payoff: final-round assists (UI chips), Gouki names only the dead in the Bond moment, survivors at the shrine / darker beat at none,
 Ch2 stubs (GKBC_CH2 / gkBcCh2).
 Removed: the gym-doors bond question 'dg_gouki' trigger (its data stays for old saves; the ofuda gate no longer waits for it).
Idempotent: JS/CSS blocks are marker-bounded and re-written in place; hand edits carry a GKBOND tag and are skipped when present.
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
 ".gkbcT{position:absolute;left:0;top:0;width:7px;margin-left:-3.5px;transform-origin:50% 0;pointer-events:none;border-radius:4px;background:linear-gradient(to bottom,rgba(214,160,255,.95),rgba(150,70,255,.85) 60%,rgba(255,255,255,.9));box-shadow:0 0 8px 2px rgba(160,80,255,.75);opacity:.9;animation:gkbcT .9s ease-in-out infinite alternate}\n"
 "@keyframes gkbcT{from{opacity:.65}to{opacity:1}}.gkbcT.pull{animation:gkbcTp .18s linear 6;background:linear-gradient(to bottom,#fff,rgba(200,140,255,.95))}@keyframes gkbcTp{0%,100%{opacity:1}50%{opacity:.55}}\n"
 ".gkbcT.snap{animation:gkbcTs .6s ease-out forwards}@keyframes gkbcTs{0%{opacity:1;background:#fff;box-shadow:0 0 18px 6px #fff}100%{opacity:0;scale:1.8 .15}}\n"
 ".gkbcSpark{position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff,rgba(255,226,150,.85) 35%,rgba(255,170,60,0) 70%);animation:gkbcSp .6s ease-out forwards}@keyframes gkbcSp{from{opacity:1;scale:.3}to{opacity:0;scale:1.6}}\n"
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
