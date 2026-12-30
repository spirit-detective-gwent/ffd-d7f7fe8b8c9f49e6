#!/usr/bin/env python3
"""Gate check (Item 11 / RL-12): Verify ambush takedown enemy silhouettes are complete,
connected full bodies with zero cropped heads or detached fragments across all 4 bullies
(bully1 Hothead, bully2 Bruiser, bully3 Sukeban, bully4 Masked Shun) and 2x SHC sheets
(mizuno_kn, gouki_kn) for Ryo/Aoi FRONT and BACK ambushes (KO and go-to-battle).
"""
import asyncio
import os
import re
import sys

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROOF = os.environ.get("AMBUSH_SIL_PROOF", "")
sys.path.insert(0, os.path.dirname(__file__))
import sclib
from playwright.async_api import async_playwright

PASS = 0
FAIL = 0


def check(cond, msg):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"PASS: {msg}")
    else:
        FAIL += 1
        print(f"FAIL: {msg}")


async def bend_head_audit():
    import no_rect_glow_check as ng
    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            await sclib.J(pg, ng.STAGE); await pg.wait_for_timeout(1000)
            L = await sclib.J(pg, ng.VISIBLE_WORLD)
            cand = sorted([(i, q) for i, q in enumerate(L) if q['on'] and q['id'] == 'bully2'], key=lambda t: abs(t[1]['r'][0] + t[1]['r'][2] / 2 - 195))[:1]
            if not cand:
                return {"err": "bully2 not visible for the real-tap ambush"}
            i, q = cand[0]
            await sclib.J(pg, f"(function(){{var q=__glowList[{i}];q.st='alert';q.fa=Math.atan2(W.ryo.y-q.s.y,W.ryo.x-q.s.x);return 1}})()")
            await pg.wait_for_timeout(150)
            L = await sclib.J(pg, ng.VISIBLE_WORLD); x, y, w, h = L[i]['r']
            await sclib.J(pg, "clearInterval(window.__glowHold);W.cool=0;1")
            await pg.touchscreen.tap(x + w / 2, y + h / 2)
            ready = False
            for _ in range(40):
                await pg.wait_for_timeout(250)
                ready = await sclib.J(pg, "(function(){var F=window.FFF_TD3&&FFF_TD3.rig&&FFF_TD3.rig();return !!(F&&F.AMB2&&F.AMB2.RYOF)})()")
                if ready:
                    break
            if not ready:
                return {"err": "real front ambush did not load AMB2"}
            await pg.wait_for_timeout(5000)
            return await pg.evaluate(AUDIT_JS)
        finally:
            await br.close()
            srv.shutdown()


AUDIT_JS = r"""() => {
  var F = window.FFF_TD3.rig();
  function topOf(cv) { var w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 60) return y; return -1; }
  var cv = document.createElement('canvas'); cv.width = 680; cv.height = 600; var g = cv.getContext('2d', { willReadFrequently: true });
  var f0 = F.figure, R2 = F.AMB2.ryo2 && F.AMB2.ryo2(), r0 = R2 && R2.figure, nosh0 = window.FFF_SPV_NOSH, out = [];
  window.FFF_SPV_NOSH = 1;
  try {
    ['bully1', 'bully2', 'bully3', 'bully4'].forEach(function (b) {
      var vic0 = window.FFF_TD3.vicOf(b), fq = { id: b, s: { k: 1, el: { dataset: { bw: b + '_walk' } } } }, M = F.AMB2.RYOF;
      var bad = [], worst = 0, checked = 0;
      for (var f = 16; f <= 36; f += 1) {
        var vic = window.FFF_SPV.begin(F, fq, vic0, 'front', 'side', false);
        var SO = { vx: 190, gy: 286, view: 'side', gap: 70, fly: 1 };
        var S = M.state(f, vic, SO, 0.35, false);
        window.FFF_SPV.tick(f, S, M.mood ? M.mood(f) : null);
        var v = S.list[1];
        g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 340, 300);
        F.use(v.who); F.figure(g, v.P, v.o);
        var tRef = topOf(cv);
        g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 340, 300);
        F.figure = function (gg, P, o) { if (F.spvCur === 'SPV_VIC') return f0.apply(this, arguments); };
        if (R2) R2.figure = function () {};
        try { F.AMB2.paint(g, S, 0.35); } finally { F.figure = f0; if (R2) R2.figure = r0; }
        var tP = topOf(cv);
        checked++;
        var drop = (tRef < 0 || tP < 0) ? 999 : tP - tRef;
        if (drop > worst) worst = drop;
        if (drop > 2) bad.push({ f: f, unclippedTop: tRef, paintedTop: tP });
      }
      out.push({ foe: b, checked: checked, worst: worst, bad: bad });
    });
  } catch (e) { out = { err: String(e && e.message || e) }; }
  finally { F.figure = f0; if (R2) R2.figure = r0; window.FFF_SPV_NOSH = nosh0; }
  return out;
}"""

async def main():
    # 1. Static source check: FFF_SPV cell() must scale SHC source rects by naturalWidth / (c * 208)
    html = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
    m = re.search(r"function cell\(sh, fr, row, dc\)[^\n]*\n[^\n]*naturalWidth / \(c \* 208\)", html)
    check(bool(m), "FFF_SPV cell() scales SHC source rect by e.naturalWidth / (c * 208) (1x and 2x safe)")

    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            # 2. Real player tap test: FRONT ambush on Sukeban (bully3) in Librarian's Office
            await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.lv = 1; S.act = 'ryo';
                S.mb = {}; S.lib = { v: { foyer: 1, hall: 1, stacks: 1, office: 1 }, f: {} };
                S.qs = { q_mb_lib: 1 }; S.libHush = 1;
                window.WORLD_API.libGoX('office');
                var d = document.getElementById('wdlg'); if (d) d.classList.remove('on');
                W.dlg = false; W.cut = false; W.busy = false; W.cool = 0;
                var q = (W.dgF || []).find(f => f.id === 'bully3') || W.dgF[0];
                q.s.x = 240; q.s.y = 650; q.hx = 240; q.hy = 650; q.tx = 240; q.ty = 650;
                q.face = 0; q.ang = 0; q.fa = 0; q.a = 0; q.dir = 2; q.s.dir = 2; q.st = 'idle'; q.wait = 99;
                W.ryo.x = q.s.x + 70; W.ryo.y = q.s.y;
                if (W.aoi) { W.aoi.x = W.ryo.x + 60; W.aoi.y = W.ryo.y; }
            }""")
            await pg.wait_for_timeout(150)
            tap = await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W;
                var q = (W.dgF || []).find(f => f.id === 'bully3') || W.dgF[0];
                q.face = 0; q.ang = 0; q.fa = 0; q.a = 0; q.dir = 2; q.s.dir = 2; q.st = 'idle'; q.wait = 99;
                var r = q.s.el.getBoundingClientRect();
                return { x: r.left + r.width/2, y: r.top + r.height/2 };
            }""")
            await pg.mouse.click(tap["x"], tap["y"])
            reached_hold = False
            for _ in range(45):
                await pg.wait_for_timeout(45)
                st = await pg.evaluate("""() => {
                    var sp = window.FFF_SPV && window.FFF_SPV.cur && window.FFF_SPV.cur();
                    return { f: sp ? sp.f : 0, b: sp ? sp.b : null, bat: !!(document.getElementById('game') && document.getElementById('game').classList.contains('on')) };
                }""")
                if st["f"] and st["f"] >= 35:
                    reached_hold = True
                    if PROOF:
                        os.makedirs(PROOF, exist_ok=True)
                        await pg.screenshot(path=os.path.join(PROOF, "after_bully3_office_front.png"))
                    break
                if st["bat"]:
                    break
            check(reached_hold, "Real tap FRONT ambush on Sukeban (bully3) in Librarian's Office reached RYOF kneel hold (f>=35)")

            # Wait for battle or abort cleanly, then warm FFF_SPV internal cache for all 4 bullies + mizuno/gouki
            await pg.evaluate("""() => {
                var F = window.FFF_TD3 && window.FFF_TD3.rig && window.FFF_TD3.rig();
                if (!F) return;
                ['bully1', 'bully2', 'bully3', 'bully4', 'mizuno', 'gouki'].forEach(b => {
                    var v0 = window.FFF_TD3.vicOf(b);
                    var fq = { id: b, s: { k: 1, el: { dataset: { bw: b + '_walk' } } } };
                    window.FFF_SPV.begin(F, fq, v0, 'front', 'side', true);
                });
            }""")
            await pg.wait_for_timeout(600)

            # 3. Exhaustive connected-component full-body silhouette audit on ALL 4 bullies x 4 moves x KO/fight + 2x mizuno/gouki
            audit = await pg.evaluate("""() => {
                var F = window.FFF_TD3 && window.FFF_TD3.rig && window.FFF_TD3.rig();
                if (!F || !F.AMB2) return { err: 'F.AMB2 not initialized' };

                function analyzeCanvas(cv) {
                    var w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
                    var mask = new Uint8Array(w * h);
                    var x0 = w, y0 = h, x1 = -1, y1 = -1, total = 0;
                    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
                        if (d[(y * w + x) * 4 + 3] >= 140) {
                            mask[y * w + x] = 1; total++;
                            if (x < x0) x0 = x; if (x > x1) x1 = x;
                            if (y < y0) y0 = y; if (y > y1) y1 = y;
                        }
                    }
                    if (!total) return { total: 0, bigComps: 0, mainFrac: 0, w: 0, h: 0 };
                    var seen = new Uint8Array(w * h), largest = 0, bigComps = 0, st = [];
                    for (var i = 0; i < w * h; i++) {
                        if (!mask[i] || seen[i]) continue;
                        seen[i] = 1; st.length = 0; st.push(i); var cnt = 0;
                        while (st.length) {
                            var q = st.pop(), qx = q % w, qy = (q - qx) / w; cnt++;
                            for (var dy = -2; dy <= 2; dy++) {
                                var ny = qy + dy; if (ny < 0 || ny >= h) continue;
                                for (var dx = -2; dx <= 2; dx++) {
                                    var nx = qx + dx; if (nx < 0 || nx >= w) continue;
                                    var ni = ny * w + nx;
                                    if (mask[ni] && !seen[ni]) { seen[ni] = 1; st.push(ni); }
                                }
                            }
                        }
                        if (cnt > largest) largest = cnt;
                        if (cnt >= 35) bigComps++;
                    }
                    return { total: total, bigComps: bigComps, mainFrac: largest / total, w: x1 - x0 + 1, h: y1 - y0 + 1 };
                }

                var cv = document.createElement('canvas'); cv.width = 440; cv.height = 360;
                var g = cv.getContext('2d', { willReadFrequently: true });
                var foes = ['bully1', 'bully2', 'bully3', 'bully4'];
                var moves = [
                    ['RYOF', 'front', false], ['RYOF', 'front', true],
                    ['AOIF', 'front', false], ['AOIF', 'front', true],
                    ['RYOB', 'back', false],  ['RYOB', 'back', true],
                    ['AOIB', 'back', false],  ['AOIB', 'back', true],
                ];
                var results = [];
                window.FFF_SPV_NOSH = 1;
                try {
                    for (var fi = 0; fi < foes.length; fi++) {
                        var b = foes[fi];
                        var vic0 = window.FFF_TD3.vicOf(b);
                        var fakeQ = { id: b, s: { k: 1, el: { dataset: { bw: b + '_walk' } } } };
                        for (var mi = 0; mi < moves.length; mi++) {
                            var mName = moves[mi][0], side = moves[mi][1], ko = moves[mi][2];
                            var M = F.AMB2[mName];
                            if (!M) continue;
                            var vic = window.FFF_SPV.begin(F, fakeQ, vic0, side, 'side', true);
                            var endF = ko ? (M.N - 1) : (M.fEnd || M.nFight || (M.N - 1));
                            var badFrames = [];
                            var minPx = 1e9, minFrac = 1.0, maxComps = 0, checked = 0;
                            for (var f = 0; f <= endF; f += 2) {
                                var SO = { vx: 220, gy: 300, view: 'side', gap: 70, fly: 1 };
                                var S = M.state(f, vic, SO, 0.35, ko);
                                window.FFF_SPV.tick(f, S, M.mood ? M.mood(f) : null);
                                if (!S || !S.list || !S.list[1]) continue;
                                var v = S.list[1];
                                g.setTransform(1, 0, 0, 1, 0, 0);
                                g.clearRect(0, 0, 440, 360);
                                F.use(v.who);
                                F.figure(g, v.P, v.o);
                                var st = analyzeCanvas(cv);
                                checked++;
                                if (st.total < minPx) minPx = st.total;
                                if (st.mainFrac < minFrac) minFrac = st.mainFrac;
                                if (st.bigComps > maxComps) maxComps = st.bigComps;
                                if (st.total < 220 || st.mainFrac < 0.85 || Math.max(st.w, st.h) < 34) {
                                    badFrames.push({ f: f, total: st.total, mainFrac: Math.round(st.mainFrac*100)/100, bigComps: st.bigComps, w: st.w, h: st.h });
                                }
                            }
                            results.push({ foe: b, move: mName, ko: ko, checked: checked, minPx: minPx, minFrac: Math.round(minFrac*100)/100, maxComps: maxComps, bad: badFrames });
                        }
                    }
                    // Also check 2x SHC kneel sheets (mizuno_kn, gouki_kn) on RYOF f=36 kneel pose!
                    for (var bi = 0; bi < 2; bi++) {
                        var boss = ['mizuno', 'gouki'][bi];
                        var v0 = window.FFF_TD3.vicOf(boss);
                        var fq = { id: boss, s: { k: 1, el: { dataset: { bw: boss + '_walk' } } } };
                        var vc = window.FFF_SPV.begin(F, fq, v0, 'front', 'side', true);
                        var M = F.AMB2.RYOF;
                        var S = M.state(36, vc, { vx: 220, gy: 300, view: 'side', gap: 70, fly: 1 }, 0.35, false);
                        window.FFF_SPV.tick(36, S, null);
                        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 440, 360);
                        F.use(S.list[1].who); F.figure(g, S.list[1].P, S.list[1].o);
                        var st = analyzeCanvas(cv);
                        results.push({ foe: boss + '_2x_kn', move: 'RYOF@36', ko: false, checked: 1, minPx: st.total, minFrac: Math.round(st.mainFrac*100)/100, maxComps: st.bigComps, bad: (st.total < 220 || st.mainFrac < 0.85 || Math.max(st.w, st.h) < 34) ? [st] : [] });
                    }
                } finally {
                    window.FFF_SPV_NOSH = 0;
                }
                return { results: results };
            }""")
            if "err" in audit:
                check(False, f"AMB2 silhouette audit error: {audit['err']}")
            else:
                for r in audit["results"]:
                    ok = len(r["bad"]) == 0
                    tag = f"{r['foe']} {r['move']} ({'KO' if r['ko'] else 'fight'})"
                    check(ok, f"{tag}: {r['checked']} frames connected full body (minPx={r['minPx']}, minMainFrac={r['minFrac']}, bad={r['bad'][:2]})")
        finally:
            await br.close()
            srv.shutdown()

    # 4. RL-12 repeat (GGD-572): RYOF front ambush bend frames. The victim is painted through rimFig, which
    #    clips him to figBox (measured on the skeleton joints + 40 K). Before the fix the drawn hair / cap top stood
    #    above that box and was sliced flat. Start a REAL front ambush (rec_hi tap setup) so AMB2 is loaded, then for
    #    bully1-4 render the victim alone through F.AMB2.paint (Ryo hidden) and compare his top opaque row with a
    #    direct F.figure draw of the same pose (the unclipped art). Painted top must not be > 2 px lower.
    head = await bend_head_audit()
    if isinstance(head, dict):
        check(False, f"RYOF bend head audit error: {head}")
    else:
        for r in head:
            check(not r["bad"], f"{r['foe']} RYOF bend: painted top row vs unclipped art top on {r['checked']} frames f=16..36 (worst drop {r['worst']} px, bad={r['bad'][:3]})")
    #    Static guard (covers looks the replay does not reproduce, e.g. bully4 in the Library stacks): the victim
    #    figBox must reach a full drawn sprite height (SPH 86 x his sprite scale) past the joints.
    html2 = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
    mf = re.search(r"function figBox\(who, P, o, K\) \{.*?\n(?=\s*var DARK)", html2, re.S)
    check(bool(mf) and "who !== 'RYO' && who !== 'AOI'" in mf.group(0) and "SPH * spk" in mf.group(0),
          "RYOF victim figBox pads by a full sprite height (SPH x sprite scale) so rimFig never clips the drawn head")

    print(f"\nSUMMARY: {PASS} PASS / {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
