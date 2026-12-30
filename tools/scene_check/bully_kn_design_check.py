#!/usr/bin/env python3
"""Permanent regression check (RL-22): Ch1 bully v2 kneel & walk sheets,
no stale old-sheet fallbacks, front-ambush last frame uses new art,
Ryo never overlaps the kneeling bully at ambush end, and event and Library bullies keep the live 59.9 px height.
"""
import asyncio, os, re, sys
from PIL import Image

sys.dont_write_bytecode = True
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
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

def check_sheets_on_disk():
    for i in (1, 2, 3, 4):
        for kind, exp_size, cols in [("kn", (832, 1088), 4), ("walk", (1664, 1088), 8)]:
            p = os.path.join(ROOT, "world", f"bully{i}_{kind}.webp")
            exists = os.path.exists(p)
            check(exists, f"world/bully{i}_{kind}.webp exists")
            if not exists:
                continue
            im = Image.open(p).convert("RGBA")
            check(im.size == exp_size, f"bully{i}_{kind}.webp size {im.size} == {exp_size}")
            cw, ch = im.size[0] // cols, im.size[1] // 4
            bad = []
            for r in range(4):
                for c in range(cols):
                    bb = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)).getbbox()
                    if not bb or not (258 <= bb[3] <= 266):
                        bad.append((r, c, bb[3] if bb else None))
            check(len(bad) == 0, f"bully{i}_{kind}.webp all {cols*4} frames grounded (yb in 258..266), bad={bad[:3]}")

def check_no_old_fallbacks():
    with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    m = re.search(r"^window\.ASSETS=.*$", html, re.M)
    check(bool(m), "window.ASSETS line found")
    if m:
        l7503 = m.group(0)
        for i in (1, 2, 3, 4):
            for s in ("kn", "walk", "run", "hurt", "lie", "map"):
                key = f"bully{i}_{s}"
                km = re.search(rf'"{key}":"([^"]*)"', l7503)
                val = km.group(1) if km else ""
                check(val.startswith(f"world/{key}.webp?v=bk2"), f"ASSETS[{key}]={val} uses world/ with ?v=bk2")

async def check_live():
    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            loaded = await pg.evaluate("""async () => {
                var out = {};
                for (var i = 1; i <= 4; i++) {
                    for (var s of ["kn", "walk"]) {
                        var k = "bully" + i + "_" + s;
                        var u = window.ASSETS && window.ASSETS.img && window.ASSETS.img[k];
                        var im = new Image();
                        im.src = u;
                        try { await im.decode(); out[k] = { url: u, w: im.naturalWidth, h: im.naturalHeight }; }
                        catch (e) { out[k] = { url: u, w: 0, h: 0 }; }
                    }
                }
                return out;
            }""")
            for k, v in loaded.items():
                check(v["w"] > 0 and "v=bk2" in (v["url"] or ""), f"Runtime sheet {k} loaded {v['w']}x{v['h']} ({v['url']})")

            await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.lv = 1; S.act = "ryo";
                S.mb = {}; S.lib = { v: { foyer: 1, hall: 1, stacks: 1, office: 1 }, f: {} };
                S.qs = { q_mb_lib: 1 }; S.libHush = 1;
                window.WORLD_API.libGoX("office");
                var d = document.getElementById("wdlg"); if (d) d.classList.remove("on");
                W.dlg = false; W.cut = false; W.busy = false; W.cool = 0;
            }""")
            await pg.wait_for_timeout(200)
            await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W;
                var q = (W.dgF || [])[0];
                q.id = "bully2"; q.s.src = "bully2_map"; q.s.bw = undefined;
                q.s.x = 240; q.s.y = 650; q.hx = 240; q.hy = 650; q.tx = 240; q.ty = 650;
                q.face = 0; q.ang = 0; q.fa = 0; q.a = 0; q.dir = 2; q.s.dir = 2; q.st = "idle"; q.wait = 99;
                W.ryo.x = q.s.x + 70; W.ryo.y = q.s.y;
                if (W.aoi) { W.aoi.x = W.ryo.x + 60; W.aoi.y = W.ryo.y; }
            }""")
            await pg.wait_for_timeout(150)
            tap = await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W, q = W.dgF[0];
                q.face = 0; q.ang = 0; q.fa = 0; q.a = 0; q.dir = 2; q.s.dir = 2; q.st = "idle"; q.wait = 99;
                var r = q.s.el.getBoundingClientRect();
                return { x: r.left + r.width/2, y: r.top + r.height/2 };
            }""")
            ev_start = await pg.evaluate("() => window.FFF_UI.ST.events.length")
            await pg.mouse.click(tap["x"], tap["y"])
            end_state = None
            for _ in range(90):
                await pg.wait_for_timeout(45)
                st = await pg.evaluate("""() => {
                    var W = window.FFF_NGS_WORLD.W, q = W.dgF && W.dgF[0], r = W.ryo;
                    var sp = window.FFF_SPV && window.FFF_SPV.cur && window.FFF_SPV.cur();
                    var bat = !!(document.getElementById("game") && document.getElementById("game").classList.contains("on"));
                    var sw = !!document.getElementById("wswirl");
                    return {
                        f: sp ? +sp.f.toFixed(1) : 0,
                        rx: r ? +r.x.toFixed(1) : 0, ry: r ? +r.y.toFixed(1) : 0,
                        qx: q && q.s ? +q.s.x.toFixed(1) : 0, qy: q && q.s ? +q.s.y.toFixed(1) : 0,
                        qBg: q && q.s && q.s.el ? q.s.el.style.backgroundImage : "",
                        bat: bat, sw: sw
                    };
                }""")
                if st["sw"] or st["bat"]:
                    end_state = st
                    break
            check(end_state is not None, "Front ambush completed into battle transition")
            if end_state:
                ended = await pg.evaluate("""(n) => window.FFF_UI.ST.events.slice(n).filter(e => e.startsWith("world:amb2f:end:"))""", ev_start)
                check(bool(ended), f"Front tap ran FFF_AMB2 through finish() ({ended})")
                sep = ((end_state["rx"] - end_state["qx"])**2 + (end_state["ry"] - end_state["qy"])**2) ** 0.5
                check(sep >= 48.0, f"Post-ambush Ryo-bully separation {sep:.1f} px >= 48 px (no overlap on kneeler)")
                check("v=bk2" in end_state["qBg"], f"Front ambush end bully sprite uses new v2 art: {end_state['qBg'][-45:]}")
        finally:
            await ctx.close()
            await br.close()
            srv.shutdown()

async def check_heights():
    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            # Measure the actual spawned event bullies before entering the Library.
            event_h = {}
            event_ks = {}
            for stage_mb, rx, ry in [(False, 2140, 2660), (False, 910, 2420), (True, 3240, 1940)]:
                await pg.evaluate("""([late, rx, ry]) => {
                    var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                    S.intro = 1; S.chapter = 1; S.mb = late ? {mb_lib: 1} : {}; S.ch1DragEv = {};
                    W.ryo.x = rx; W.ryo.y = ry;
                    if (W.aoi) { W.aoi.x = rx - 40; W.aoi.y = ry; }
                }""", [stage_mb, rx, ry])
                await pg.wait_for_timeout(400)
                snap = await pg.evaluate("""() => {
                    var out = [];
                    Object.values(window.__ev("_ch1DragLive")).forEach(function(st) {
                        [st.b1, st.b2].forEach(function(s) {
                            if (!s || !s.el || !s.el.isConnected) return;
                            var r = s.el.getBoundingClientRect();
                            if (r.height > 0) out.push({id: s.id, h: r.height, k: s.k || 1});
                        });
                    });
                    return out;
                }""")
                for b in snap:
                    event_h.setdefault(b["id"], []).append(b["h"])
                    event_ks.setdefault(b["id"], []).append(b["k"])

            await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W, S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.lv = 1; S.act = "ryo";
                S.mb = {}; S.lib = { v: { foyer: 1, hall: 1, stacks: 1, office: 1 }, f: {} };
                S.qs = { q_mb_lib: 1 }; S.libHush = 1;
                window.WORLD_API.libGoX("office");
                var d = document.getElementById("wdlg"); if (d) d.classList.remove("on");
                W.dlg = false; W.cut = false; W.busy = false; W.cool = 0;
            }""")
            await pg.wait_for_timeout(200)
            lib_h = {}
            for room in (None, "hall", "stacks"):
                if room:
                    await pg.evaluate("""(room) => {
                        var S = window.WORLD_API.saveX();
                        S.mb = {}; S.lib = {v: {}, f: {}}; S.qs = {q_mb_lib: 1};
                        if (S.libHush) delete S.libHush;
                        window.WORLD_API.libGoX(room);
                    }""", room)
                    await pg.wait_for_timeout(300)
                snap = await pg.evaluate("""() => {
                    var W = window.FFF_NGS_WORLD.W;
                    var rH = W.ryo && W.ryo.el ? W.ryo.el.getBoundingClientRect().height : 0;
                    var aH = W.aoi && W.aoi.el ? W.aoi.el.getBoundingClientRect().height : 0;
                    var foes = (W.dgF || []).map(q => ({
                        id: q.id,
                        k: q.s ? (q.s.k || 1) : 0,
                        h: q.s && q.s.el ? q.s.el.getBoundingClientRect().height : 0,
                        bg: q.s && q.s.el ? q.s.el.style.backgroundImage : ""
                    }));
                    return {rH: rH, aH: aH, foes: foes};
                }""")
                if room is None:
                    check(len(snap["foes"]) > 0, f"Found {len(snap['foes'])} bullies in Librarian Office")
                for f in snap["foes"]:
                    if re.fullmatch(r"bully[1-4]", f["id"] or ""):
                        lib_h.setdefault(f["id"], []).append(f["h"])
                        live = (abs(f["h"] - 59.9) <= 0.5 and f["k"] == 1
                                and f["h"] <= snap["rH"] + 0.5
                                and (snap["aH"] <= 0 or f["h"] <= snap["aH"] + 0.5))
                        check(live, f"Library {f['id']} height {f['h']:.2f} px == live 59.9 px box; "
                              f"Ryo {snap['rH']:.2f}, Aoi {snap['aH']:.2f} (k={f['k']})")
                        check("v=bk2" in f["bg"], f"Bully {f['id']} active bg uses ?v=bk2: {f['bg'][-40:]}")
            for i in range(1, 5):
                bid = f"bully{i}"
                evs, libs = event_h.get(bid, []), lib_h.get(bid, [])
                ok = bool(evs and libs) and all(abs(e - l) <= 1.0 for e in evs for l in libs)
                ok = ok and all(abs(e - 59.9) <= 0.5 for e in evs) and all(k == 1 for k in event_ks.get(bid, []))
                check(ok, f"{bid} event heights {[round(x, 2) for x in evs]} == Library {[round(x, 2) for x in libs]} "
                          f"within 1 px, both live 59.9 px (event k={event_ks.get(bid, [])})")

        finally:
            await ctx.close()
            await br.close()
            srv.shutdown()

async def main():
    check_sheets_on_disk()
    check_no_old_fallbacks()
    await check_heights()
    await check_live()
    print(f"SUMMARY: {PASS} PASS, {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())
