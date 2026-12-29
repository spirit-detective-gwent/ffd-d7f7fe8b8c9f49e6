#!/usr/bin/env python3
"""Permanent regression check (RL-22): Ch1 bully v2 kneel & walk sheets,
no stale old-sheet fallbacks, front-ambush last frame uses new art,
Ryo never overlaps the kneeling bully at ambush end, and bullies stand taller than Ryo & Aoi.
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
            heights = await pg.evaluate("""() => {
                var W = window.FFF_NGS_WORLD.W;
                var rH = W.ryo && W.ryo.el ? W.ryo.el.getBoundingClientRect().height : 0;
                var aH = W.aoi && W.aoi.el ? W.aoi.el.getBoundingClientRect().height : 0;
                var foes = (W.dgF || []).map(q => ({
                    id: q.id,
                    k: q.s ? (q.s.k || 1) : 0,
                    h: q.s && q.s.el ? q.s.el.getBoundingClientRect().height : 0,
                    bg: q.s && q.s.el ? q.s.el.style.backgroundImage : ""
                }));
                return { rH: +rH.toFixed(1), aH: +aH.toFixed(1), foes: foes };
            }""")
            check(len(heights["foes"]) > 0, f"Found {len(heights['foes'])} bullies in Librarian Office")
            for f in heights["foes"]:
                check(f["h"] > heights["rH"] and f["h"] > heights["aH"],
                      f"Bully {f['id']} height {f['h']} > Ryo {heights['rH']} and Aoi {heights['aH']} (k={f['k']})")
                if "bully" in f["id"]:
                    check("v=bk2" in f["bg"], f"Bully {f['id']} active bg uses ?v=bk2: {f['bg'][-40:]}")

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
                sep = ((end_state["rx"] - end_state["qx"])**2 + (end_state["ry"] - end_state["qy"])**2) ** 0.5
                check(sep >= 44.0, f"Post-ambush Ryo-bully separation {sep:.1f} px >= 44 px (no overlap on kneeler)")
                check("v=bk2" in end_state["qBg"], f"Front ambush end bully sprite uses new v2 art: {end_state['qBg'][-45:]}")
        finally:
            await ctx.close()
            await br.close()
            srv.shutdown()

async def main():
    check_sheets_on_disk()
    check_no_old_fallbacks()
    await check_live()
    print(f"SUMMARY: {PASS} PASS, {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())
