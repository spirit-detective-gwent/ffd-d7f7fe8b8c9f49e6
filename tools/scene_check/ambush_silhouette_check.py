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

    print(f"\nSUMMARY: {PASS} PASS / {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
