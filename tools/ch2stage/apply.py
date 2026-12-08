#!/usr/bin/env python3
"""CH2STG v1 (branch ch2-arrival-582, Erik t1723u / t1724u): stages the Chapter Two arrival -> Hunting Ban beats on screen. Re-runnable.
Inserts tools/ch2stage/block.js (/* CH2STG_BEGIN */ .. /* CH2STG_END */) at the end of the CH2BAN block and hooks it into the scenes:
the Tetsu bump + arrival2 (clench, look-back, salaryman), Genji's refusal (walk to the door, push in, per-path exit), the Alley Enforcer loss,
Clear the Block (won / lost), the enforcer + Block wakes, the three-day wake (FFF_FC.wakeLines halves), prop cleanup on release, '!' markers.
Dialog rows are never changed: staged actions are '@fn' rows. Art: tools/ch2stage/rig/bake.py world  (world/ch2s_*.webp).
Run after tools/ch2arr/apply.py:  python3 tools/ch2stage/apply.py [index.html]"""
import sys, pathlib, re
H = pathlib.Path(__file__).resolve().parent
P = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else H.parents[1] / 'index.html')
t = P.read_text(encoding='utf-8'); blk = (H / 'block.js').read_text(encoding='utf-8').rstrip() + '\n'
t = re.sub(r'  /\* CH2STG_BEGIN.*?/\* CH2STG_END \*/\n', '', t, flags=re.S)
E = []
def edit(old, new, tag): E.append((old, new, tag))
edit("  evx('ready');\n})();\n/*CH2BAN_END*/", blk + "  evx('ready');\n})();\n/*CH2BAN_END*/", 'block')
edit("R.bump = function (r, ch) { evx('bump'); hitReact(r, ch); };", "R.bump = function (r, ch) { if (R.STG && R.STG.bump) return R.STG.bump(r, ch); /* CH2STG v1 */ evx('bump'); hitReact(r, ch); };", 'bump')
edit("if (on() && k === 'cine2') return arrival2();", "if (on() && k === 'cine2') return R.STG && R.STG.arrival2 ? R.STG.arrival2(arrival2()) : arrival2(); /* CH2STG v1 */", 'arrival2')
edit("W.cut = true; W.dlg = true; sfx('door', 0.7);\n        if (r && r.el) r.el.style.visibility = 'hidden';\n        scene(null, genjiOut(), function () {",
     "W.cut = true; W.dlg = true; /* CH2STG v1: Ryo walks to the door on screen; the door sound + exit are in R.STG.genjiOut */\n        scene(null, R.STG.genjiOut(genjiOut()), function () { stgClear();", 'genji')
edit("lock(1); kneel(1); sc([D('Ryo lands", "lock(1); /* CH2STG v1 */ sc(R.STG.enfLoss([D('Ryo lands", 'enf1')
edit("['hb_enf', 'Go home.']], function () {", "['hb_enf', 'Go home.']]), function () { stgClear();", 'enf2')
edit("function gymWake(lines, done) { fadeBlack(function () { stageGym(true); },", "function gymWake(lines, done) { fadeBlack(function () { stageGym(true); /* CH2STG: pose Ryo on the cot while the screen is still black, so no standing frame shows after the flash */ var pre = R.STG && R.STG.pre; if (pre) { R.STG.pre = null; try { pre(); } catch (e) {} } },", "gymWakePre")
edit("gymWake(cat([D('Canvas and liniment. Genji\\u2019s gym. You are on the mat.'), ['kurogane', 'Hold still.']", "gymWake(R.STG.wakeEnf(cat([D('Canvas and liniment. Genji\\u2019s gym. You are on the mat.'), ['kurogane', 'Hold still.']", 'wakeEnf1')
edit("['aoi', 'Don\\u2019t be sorry. Be careful.']] }))); }); return; }", "['aoi', 'Don\\u2019t be sorry. Be careful.']] })))); }); return; }", 'wakeEnf2')
edit("lock(1); if (!bWon) kneel(1); sc(aoiDown(bWon), function () {", "lock(1); /* CH2STG v1 */ sc(R.STG.blockLoss(bWon, aoiDown(bWon)), function () { stgClear();", 'blk')
edit("gymWake(cat([D('Canvas and liniment. Genji\\u2019s gym. You are on the mat.'), D('Genji is at the ropes.", "gymWake(R.STG.wakeBlk(cat([D('Canvas and liniment. Genji\\u2019s gym. You are on the mat.'), D('Genji is at the ropes.", 'wakeBlk1')
edit("D('They both look at the ring.')])); }); return; }", "D('They both look at the ring.')]))); }); return; }", 'wakeBlk2')
edit("if (root.FFF_FC && FFF_FC.wake) FFF_FC.wake(L, fin3);", "if (root.FFF_FC && FFF_FC.wake) { var wl0 = FFF_FC.wakeLines; if (R.STG && wl0) FFF_FC.wakeLines = function () { FFF_FC.wakeLines = wl0; return R.STG.wake3(wl0.apply(this, arguments)); }; /* CH2STG v1 */ FFF_FC.wake(L, fin3); }", 'wake3')
edit("var fin3 = function () { lieOff();", "var fin3 = function () { stgClear(); lieOff();", 'fin3')
edit("function release() { aoiUp(); lock(0);", "function release() { stgClear(); aoiUp(); lock(0);", 'release')
edit("function retag() { W.tagSig = ''; }", "function retag() { W.tagSig = ''; try { stgMarks(); } catch (e) {} /* CH2STG v1 */ }", 'retag')
# v2: stgMarks runs AFTER popHunt, so a quest sprite popHunt just put up (the lookout / vendor) gets its '!' on the same pass; undo the v1 placement first
t = t.replace("guSoon(); try { stgMarks(); } catch (eM) {} kgSync(); popHunt();", "guSoon(); kgSync(); popHunt();")
edit("c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { guSoon(); kgSync(); popHunt();", "c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { guSoon(); kgSync(); popHunt(); try { stgMarks(); } catch (eM) {} /* CH2STG: after popHunt, so a sprite it just put up gets its '!' */", 'c2Pop')
edit("fadeBlack(function () { stageGym(false); setTimeout(function () { lie(1); try {", "fadeBlack(function () { stageGym(false); /* CH2STG: the staged cot scene is posed here, under the black (no lying-on-the-floor / standing frame before the cot) */ var s3 = R.STG && R.STG.wake3Pre && R.STG.wake3Pre(); if (!s3) setTimeout(function () { lie(1); try {", 'wake3pre')
n = 0
for old, new, tag in E:
    if tag != 'block' and new in t: print('skip (already)', tag); continue
    c = t.count(old)
    if c != 1: print('ANCHOR COUNT', c, tag); sys.exit(1)
    t = t.replace(old, new, 1); n += 1; print('applied', tag)
P.write_text(t, encoding='utf-8'); print('done', n, 'edits')
