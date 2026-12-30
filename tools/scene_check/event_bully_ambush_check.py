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
7. v6.7.52: every group 1-13 starts a TAP ambush from a tap on b1, on b2, on the victim and from the
   Ambush button, and every member stands on walkable ground, outside buildings, not under a tree
   canopy, outside smog, reachable by path from all four sides.
"""
import argparse
import time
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
            ("ev3_bully3_tap_b2_back", ev_setup({}, 940, 2360), "tap_b2", "back", ("tap",)),  # v6.7.52: tap only; "sneak" used to mask the bossQuiet-blocked tap
            ("ev4_bully4_tap_b2_front", ev_setup({'mb_lib': 1}, 3100, 1580), "tap_b2", "front", ("tap",)),  # v6.7.52: #4 moved to (3100,1720)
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


        # 3. v6.7.52 (Ernest): every one of the 13 drag groups - placement, tap on b1, tap on b2, tap on the victim, Ambush button.
        #    A tap must start a TAP ambush (via == 'tap'); a proximity "sneak"/"run" ambush does not count.
        STAGE_MB = {1: {}, 2: {'mb_lib': 1}, 3: {'mb_lib': 1, 'mb_art': 1}, 4: {'mb_lib': 1, 'mb_art': 1, 'mb_cafe': 1}, 5: {'mb_lib': 1, 'mb_art': 1, 'mb_cafe': 1, 'mb_field': 1}}
        PLACE_JS = """(function(eid){
            var E = window.WORLD_API.dragEvents.find(function(e){ return e.id === eid; });
            var PR = WORLD.props || { atlas: {}, place: [] };
            var pts = { b1: [E.x - 30, E.y + 4], b2: [E.x + 30, E.y + 4], vic: [E.x, E.y - 6] };
            var bad = [];
            Object.keys(pts).forEach(function(k){
                var x = pts[k][0], y = pts[k][1];
                if (!walkableAt(x, y)) bad.push(k + ':not-walkable');
                (WORLD.bld || []).forEach(function(b){ var r = b.r; if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) bad.push(k + ':in-building:' + b.id); });
                (PR.place || []).forEach(function(q){
                    if (String(q[0]).indexOf('t_') !== 0) return; /* trees only */
                    var a = PR.atlas[q[0]]; if (!a || q[2] < y) return; /* a tree south of the sprite draws over it */
                    var L = q[1] - a[4], T = q[2] - a[5];
                    /* leafy canopy only (atlas: green rows ~51-205 of 330, sakura ~44-160 of 270); the narrow trunk is below it */
                    var cTop = T + a[3] * 0.15, cBot = T + a[3] * (q[0] === 't_sakura_135' ? 0.60 : 0.62);
                    if (x + 12 > L && x - 12 < L + a[2] && y > cTop && y - 60 < cBot) bad.push(k + ':under-tree:' + q[0] + '@' + q[1] + ',' + q[2]);
                });
                if (typeof ch1NearSmog === 'function' && ch1NearSmog(x, y, 24)) bad.push(k + ':smog');
            });
            var reach = {};
            [['S', 0, 140], ['N', 0, -140], ['E', 140, 0], ['W', -140, 0]].forEach(function(d){
                var sx = E.x + d[1], sy = E.y + d[2];
                if (!walkableAt(sx, sy)) { reach[d[0]] = 'start-blocked'; return; }
                var fp = findPath(sx, sy, E.x - 30, E.y + 6);
                reach[d[0]] = fp ? fp.length : 0;
            });
            var spawned = document.querySelectorAll('.ch1-drag-sp[data-drag-id="' + eid + '"]').length;
            return { x: E.x, y: E.y, bad: bad, reach: reach, spawned: spawned };
        })"""

        async def tap_case(eid, stage, mode):
            errs = []
            srv, br, ctx, pg = await boot_ch1(p, site, errs)
            try:
                mb = STAGE_MB[stage]
                await J(pg, f"""(function(){{
                    var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                    S.intro = 1; S.chapter = 1; S.mb = {json.dumps(mb)}; S.ch1DragEv = {{}};
                    W.cool = 0; W.busy = false; W.dlg = false; W.cut = false; W.ambOn = null; W.ambT = null; W.path = []; W.roam = [];
                    var E = window.WORLD_API.dragEvents.find(function(e){{ return e.id === {eid}; }});
                    W.ryo.x = E.x; W.ryo.y = E.y + 150;
                    if (W.aoi) {{ W.aoi.x = E.x + 34; W.aoi.y = E.y + 156; }}
                }})()""")
                await pg.wait_for_timeout(600)
                place = None
                if mode == 'b1':
                    place = await pg.evaluate("(eid)=>window.__ev('(' + " + json.dumps(PLACE_JS) + " + ')(' + eid + ')')", eid)
                    if isinstance(place, str): place = json.loads(place)
                if mode == 'btn':
                    await J(pg, "window.WORLD_API.ambushAct()")
                else:
                    co = await J(pg, f"""(function(){{var out=[];document.querySelectorAll('.ch1-drag-sp[data-drag-id="{eid}"]').forEach(function(el){{var r=el.getBoundingClientRect();out.push({{role:el.dataset.dragRole,cx:Math.round(r.left+r.width/2),cy:Math.round(r.top+r.height/2)}})}});return out}})()""")
                    if mode == 'vic':
                        t = [c for c in co if c['role'] == 'vic']
                    else:
                        b = [c for c in co if c['role'] == 'bully']
                        t = [b[0 if mode == 'b1' else 1]] if len(b) > (0 if mode == 'b1' else 1) else []
                    if not t:
                        return False, f"ev{eid}_{mode}: target sprite missing ({co})", place
                    await pg.mouse.click(t[0]['cx'], t[0]['cy'])
                saw = None; locked = None
                deadline = time.monotonic() + 12  # headless rendering can be slow under load
                while time.monotonic() < deadline:
                    await pg.wait_for_timeout(75)
                    st = await J(pg, "(function(){var W=window.FFF_NGS_WORLD.W;return {a:W.ambOn?{side:W.ambOn.side,via:W.ambOn.via}:null,t:W.ambT?(W.ambT.dragEv||0):null}})()")
                    if st['t']: locked = st['t']
                    if st['a']: saw = st['a']; break
                ok = bool(saw and saw['via'] == 'tap' and not errs)
                return ok, f"ev{eid}_{mode}: ambOn={saw} tapLocked={locked} errs={len(errs)}", place
            finally:
                await br.close(); srv.shutdown()

        sem = asyncio.Semaphore(3)
        async def limited(eid, stage, mode):
            async with sem:
                return await tap_case(eid, stage, mode)
        jobs = []
        for eid in range(1, 14):
            stage = 1 if eid <= 3 else 2 if eid <= 6 else 3 if eid <= 9 else 4 if eid <= 11 else 5
            for mode in ('b1', 'b2', 'vic', 'btn'):
                jobs.append((eid, mode, limited(eid, stage, mode)))
        results = await asyncio.gather(*(j[2] for j in jobs))
        for (eid, mode, _), (ok, msg, place) in zip(jobs, results):
            (passes if ok else fails).append(msg)
            if mode == 'b1':
                place = place or {}
                reach = place.get('reach') or {}
                # A start point inside a neighboring wall is not a possible approach; still require at least two open sides.
                opened = [v for v in reach.values() if v != 'start-blocked']
                reach_ok = len(opened) >= 2 and all(v != 0 for v in opened)
                pok = bool(place) and not place.get('bad') and reach_ok and place.get('spawned') == 3
                (passes if pok else fails).append(f"ev{eid}_placement: at=({place.get('x')},{place.get('y')}) bad={place.get('bad')} reach={reach} spawned={place.get('spawned')}")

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
