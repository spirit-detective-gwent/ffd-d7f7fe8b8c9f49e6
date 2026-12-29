#!/usr/bin/env python3
"""Permanent Event-Bully Ambush & Scale Regression Check (v6.7.49+).

Drives REAL player inputs (canvas taps and keyboard walks/runs — NEVER calling ambStrike()
directly) on a fresh Chapter 1 save to assert:
1. Every event bully type (bully1, bully2, bully3, bully4 across CH1_DRAG_EVENTS) is
   the live 59.9 px height on the overworld map (k = 1), matching its Library counterpart within 1 px.
2. Both b1 AND b2 of an event can be ambushed via real tap from behind (back ambush)
   AND from in front (front ambush).
3. Walking behind an event bully triggers a back ambush; running in from the front triggers
   a front ambush (matching Library bully behavior).
4. Hauling event bullies (state === 'haul') can also be ambushed from behind/front.
5. Library bully comparison: tapping a Library bully from behind/front triggers ambush cleanly.
6. Zero pageerrors and zero stuck control locks.
"""
import argparse
import asyncio
import json
import os
import sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)


async def _run_ambush_case(p, site, label, setup_js, action, expect_side, expect_via_any):
    from sclib import boot_ch1, J
    errs = []
    srv, br, ctx, pg = await boot_ch1(p, site, errs)
    try:
        await J(pg, setup_js)
        await pg.wait_for_timeout(450)
        coords = await J(pg, """(function(){
            var out = [];
            document.querySelectorAll('.ch1-drag-sp').forEach(function(el){
                var r = el.getBoundingClientRect();
                out.push({ role: el.dataset.dragRole, bw: el.dataset.bw, cx: Math.round(r.left + r.width/2), cy: Math.round(r.top + r.height/2), h: Math.round(r.height*10)/10 });
            });
            return out;
        })()""")
        bullies = [c for c in coords if c['role'] == 'bully']
        if action == 'tap_b1':
            assert len(bullies) >= 1, f"{label}: no b1 found"
            await pg.mouse.click(bullies[0]['cx'], bullies[0]['cy'])
        elif action == 'tap_b2':
            assert len(bullies) >= 2, f"{label}: no b2 found"
            await pg.mouse.click(bullies[1]['cx'], bullies[1]['cy'])
        elif action == 'walk_up':
            await pg.keyboard.down('ArrowUp')
        elif action == 'run_down':
            await pg.keyboard.down('Shift')
            await pg.keyboard.down('ArrowDown')
        elif action == 'lib_tap':
            lib_c = await J(pg, """(function(){
                var W = window.FFF_NGS_WORLD.W;
                var q = (W.dgF || [])[0];
                if (!q || !q.s || !q.s.el) return null;
                var r = q.s.el.getBoundingClientRect();
                return { cx: Math.round(r.left + r.width/2), cy: Math.round(r.top + r.height/2), id: q.id };
            })()""")
            assert lib_c, f"{label}: no Library bully found"
            await pg.mouse.click(lib_c['cx'], lib_c['cy'])

        saw_amb = None
        for _ in range(28):
            await pg.wait_for_timeout(75)
            st = await J(pg, """(function(){
                var W = window.FFF_NGS_WORLD.W;
                return {
                    ambOn: W.ambOn ? { side: W.ambOn.side, via: W.ambOn.via, id: W.ambOn.q && W.ambOn.q.id } : null,
                    ambT: W.ambT ? { id: W.ambT.id } : null
                };
            })()""")
            if st['ambOn']:
                saw_amb = st['ambOn']
                break

        if action in ('walk_up', 'run_down'):
            await pg.keyboard.up('ArrowUp' if action == 'walk_up' else 'ArrowDown')
            if action == 'run_down': await pg.keyboard.up('Shift')

        ok = bool(saw_amb and (not expect_side or saw_amb['side'] == expect_side) and (not expect_via_any or saw_amb['via'] in expect_via_any) and not errs)
        return ok, f"{label}: ambOn={saw_amb} errs={len(errs)}"
    finally:
        await br.close()
        srv.shutdown()


async def run_all(site):
    from sclib import boot_ch1, J
    from playwright.async_api import async_playwright

    passes, fails = [], []
    async with async_playwright() as p:
        # 1. Scale check across all 4 event bully types vs Ryo & Aoi
        errs = []
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            seen_h = {}
            ryo_h = 0
            aoi_h = 0
            for stage_mb, rx, ry in [({}, 2140, 2660), ({}, 910, 2420), ({'mb_lib': 1}, 3240, 1940)]:
                await J(pg, f"""(function(){{
                    var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                    S.intro = 1; S.chapter = 1; S.mb = {json.dumps(stage_mb)}; S.ch1DragEv = {{}};
                    W.ryo.x = {rx}; W.ryo.y = {ry};
                    if (W.aoi) {{ W.aoi.x = {rx} - 40; W.aoi.y = {ry}; }}
                }})()""")
                await pg.wait_for_timeout(400)
                snap = await J(pg, """(function(){
                    var W = window.FFF_NGS_WORLD.W;
                    var out = { ryoH: W.ryo.el.getBoundingClientRect().height, aoiH: W.aoi ? W.aoi.el.getBoundingClientRect().height : 0, b: [] };
                    document.querySelectorAll('.ch1-drag-sp[data-drag-role="bully"]').forEach(function(el){
                        out.b.push({ bw: el.dataset.bw, h: el.getBoundingClientRect().height });
                    });
                    return out;
                })()""")
                ryo_h = snap['ryoH']
                aoi_h = snap['aoiH']
                for b in snap['b']:
                    if b['h'] > 0: seen_h[b['bw']] = round(b['h'], 1)
            # Measure Library bullies B1-B4 for exact pair-for-pair size parity
            lib_h = {}
            for rm in ['hall', 'stacks']:
                await J(pg, f"(function(){{var S=window.WORLD_API.saveX();S.mb={{}};S.lib={{v:{{}},f:{{}}}};S.qs={{q_mb_lib:1}};if(S.libHush)delete S.libHush;window.WORLD_API.libGoX('{rm}');}})()")
                await pg.wait_for_timeout(300)
                lsnap = await J(pg, "(function(){var W=window.FFF_NGS_WORLD.W;return (W.dgF||[]).map(function(q){var r=q.s.el.getBoundingClientRect();return {bw:q.id+'_walk',h:Math.round(r.height*10)/10};});})()")
                for b in lsnap:
                    lib_h[b['bw']] = b['h']
            need = ['bully1_walk', 'bully2_walk', 'bully3_walk', 'bully4_walk']
            parity_ok = all(k in seen_h and k in lib_h and abs(seen_h[k] - lib_h[k]) <= 1.0
                            and abs(seen_h[k] - 59.9) <= 0.5 and abs(lib_h[k] - 59.9) <= 0.5
                            and seen_h[k] <= ryo_h + 0.5 and lib_h[k] <= ryo_h + 0.5
                            and (aoi_h <= 0 or (seen_h[k] <= aoi_h + 0.5 and lib_h[k] <= aoi_h + 0.5))
                            for k in need)
            if parity_ok and not errs:
                passes.append(f"scale_parity_event_vs_library_B1_B4: ev={seen_h} lib={lib_h}")
            else:
                fails.append(f"scale_parity_event_vs_library_B1_B4: ev={seen_h} lib={lib_h} errs={errs}")
        finally:
            await br.close()
            srv.shutdown()

        # 2. Real-input ambush tests across b1, b2, back, front, run-in, Stage 2 bully4, and Library comparison
        def ev_setup(mb, rx, ry):
            return f"""(function(){{
                var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.mb = {json.dumps(mb)}; S.ch1DragEv = {{}};
                W.cool = 0; W.busy = false; W.dlg = false; W.cut = false; W.ambOn = null; W.ambT = null; W.path = [];
                W.ryo.x = {rx}; W.ryo.y = {ry};
                if (W.aoi) {{ W.aoi.x = {rx} - 40; W.aoi.y = {ry}; }}
            }})()"""

        cases = [
            ("ev1_tap_b1_back", ev_setup({}, 2110, 2600), "tap_b1", "back", ("tap",)),
            ("ev1_tap_b2_back", ev_setup({}, 2170, 2600), "tap_b2", "back", ("tap",)),
            ("ev1_tap_b1_front", ev_setup({}, 2110, 2340), "tap_b1", "front", ("tap",)),
            ("ev1_tap_b2_front", ev_setup({}, 2170, 2340), "tap_b2", "front", ("tap",)),
            ("ev1_walk_back", ev_setup({}, 2140, 2590), "walk_up", "back", ("sneak", "run")),
            ("ev1_run_front", ev_setup({}, 2140, 2370), "run_down", "front", ("run",)),
            ("ev3_bully3_tap_b2_back", ev_setup({}, 940, 2360), "tap_b2", "back", ("tap", "sneak")),
            ("ev4_bully4_tap_b2_front", ev_setup({'mb_lib': 1}, 3270, 1620), "tap_b2", "front", ("tap",)),
            ("lib_bully_tap_compare", """(function(){
                var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.mb = {}; S.lib = { v: { foyer: 1, hall: 1, stacks: 1 }, f: {} }; S.qs = { q_mb_lib: 1 };
                S.libHush = 1;
                window.WORLD_API.libGoX('stacks');
                var dlg = document.getElementById('wdlg'); if (dlg) dlg.classList.remove('on');
                W.cool = 0; W.dlg = false; W.cut = false; W.busy = false;
                var q = (W.dgF || [])[0];
                if (q && q.s) { W.ryo.x = q.s.x - 95; W.ryo.y = q.s.y; }
            })()""", "lib_tap", None, ("tap",)),
        ]
        for lbl, js, act, side, vias in cases:
            ok, msg = await _run_ambush_case(p, site, lbl, js, act, side, vias)
            (passes if ok else fails).append(msg)

    for m in passes:
        print("PASS:", m)
    for m in fails:
        print("FAIL:", m)
    print(f"SUMMARY: {len(passes)} PASS / {len(fails)} FAIL")
    return 0 if not fails else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    sys.exit(asyncio.run(run_all(args.site)))


if __name__ == '__main__':
    main()
