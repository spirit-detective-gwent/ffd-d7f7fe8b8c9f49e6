#!/workspace/pwenv/bin/python3
"""v6568-nopinch: real (CDP) two-finger touch pinch on the walking map no longer
changes the camera, the page itself does not zoom, a stale W.zoom cannot stick,
and scene-camera cutscene zooms still zoom and come back.
usage: test_nopinch.py [worktree] [port]
"""
import asyncio, sys, importlib.util
from pathlib import Path
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("gc", HERE.parent / "gangcam" / "test_cam.py")
gc = importlib.util.module_from_spec(spec); spec.loader.exec_module(gc)  # uses sys.argv[1:3] for ROOT/PORT
from playwright.async_api import async_playwright
ok, ev = gc.ok, gc.ev

async def pinch(cdp, a0, b0, a1, b1, steps=8):
    def pts(a, b):
        return [{"x": a[0], "y": a[1], "id": 1}, {"x": b[0], "y": b[1], "id": 2}]
    await cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": pts(a0, b0)})
    for i in range(1, steps + 1):
        t = i / steps
        a = (a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t)
        b = (b0[0] + (b1[0] - b0[0]) * t, b0[1] + (b1[1] - b0[1]) * t)
        await cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pts(a, b)})
        await asyncio.sleep(0.02)
    await cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

ST = "(function(){var wv=document.getElementById('wv'),cs=getComputedStyle(wv);var z=(cs.scale&&cs.scale!=='none')?(parseFloat(cs.scale)||1):1;return {S:W.S,Sb:W.Sbase,z:+z.toFixed(3),vv:(window.visualViewport?visualViewport.scale:1),zoom:FFF_ZOOM.get(),scam:!!(FFF_SCAM&&FFF_SCAM.st&&FFF_SCAM.st.on)}})()"

async def main():
    src = (gc.ROOT / "index.html").read_text(encoding="utf-8", errors="ignore")
    ok("viewport meta still blocks page zoom", "user-scalable=no" in src and "maximum-scale=1" in src)
    ok("#wv keeps touch-action:none", "#wv{position:absolute;inset:0;overflow:hidden;touch-action:none" in src)
    ok("pinch handlers gone", all(k not in src for k in ("zmDown(", "zmMove(", "zmUp(", "var ZM =", "zoomLocked")))
    h = gc.serve()
    async with async_playwright() as p:
        b, ctx, pg, errs, pos = await gc.boot_page(p)
        await ev(pg, "(function(){try{FFF_SCAM.clear()}catch(e){} W.dlg=false;W.cut=false;W.busy=false;W.paused=false;camera(true);return 1})()")
        await pg.wait_for_timeout(300)
        cdp = await ctx.new_cdp_session(pg)
        s0 = await ev(pg, ST)
        ok("boot at default scale", abs(s0["S"] - s0["Sb"]) < 1e-6 and s0["zoom"] == 1, s0)
        await pinch(cdp, (180, 420), (210, 440), (60, 300), (330, 560))
        await pg.wait_for_timeout(400)
        s1 = await ev(pg, ST)
        ok("real touch spread: camera scale unchanged", abs(s1["S"] - s0["S"]) < 1e-6 and s1["z"] == 1, s1)
        ok("real touch spread: page did not zoom", abs(s1["vv"] - 1) < 1e-3, s1)
        await pinch(cdp, (60, 300), (330, 560), (180, 420), (210, 440))
        await pg.wait_for_timeout(400)
        s2 = await ev(pg, ST)
        ok("real touch pinch-in: camera scale unchanged", abs(s2["S"] - s0["S"]) < 1e-6 and s2["z"] == 1 and abs(s2["vv"] - 1) < 1e-3, s2)
        # two-finger double tap (used to reset zoom) is harmless
        for _ in range(2):
            await cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 150, "y": 400, "id": 1}, {"x": 250, "y": 400, "id": 2}]})
            await cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            await asyncio.sleep(0.1)
        s3 = await ev(pg, ST)
        ok("two-finger double tap: no change", abs(s3["S"] - s0["S"]) < 1e-6, s3)
        # one-finger stick still walks
        r0 = await ev(pg, "[W.ryo.x,W.ryo.y]")
        await cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 195, "y": 600, "id": 5}]})
        for i in range(1, 10):
            await cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 195 + i * 8, "y": 600, "id": 5}]})
            await asyncio.sleep(0.03)
        await pg.wait_for_timeout(700)
        await cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        r1 = await ev(pg, "[W.ryo.x,W.ryo.y]")
        ok("one-finger stick still moves Ryo", isinstance(r1, list) and abs(r1[0] - r0[0]) + abs(r1[1] - r0[1]) > 10, [r0, r1])
        # stale zoom on a later load can't persist
        s4 = await ev(pg, "(function(){W.zoom=0.85;W.zoomShow=0.85;try{layout()}catch(e){} camera(true); return {S:W.S,Sb:W.Sbase,z:W.zoom}})()")
        ok("stale W.zoom is reset to default by layout/camera", abs(s4["S"] - s4["Sb"]) < 1e-6 and s4["z"] == 1, s4)
        # cutscene zoom 1: scene-camera shot on Ryo
        await ev(pg, "(function(){root.FFF_SCAM_OFF=false;W.cut=true;return FFF_SCAM.shot('ryo',{z:1.4,ms:300})})()")
        await pg.wait_for_timeout(700)
        c1 = await ev(pg, ST)
        ok("cutscene shot zooms #wv in (~1.4x)", c1["z"] >= 1.3, c1)
        await ev(pg, "(function(){FFF_SCAM.clear();W.cut=false;return 1})()")
        await pg.wait_for_timeout(500)
        c2 = await ev(pg, ST)
        ok("cutscene shot clears back to 1x", c2["z"] <= 1.02 and abs(c2["S"] - c2["Sb"]) < 1e-6, c2)
        # cutscene zoom 2: two-shot on Ryo + Aoi, wider push
        await ev(pg, "(function(){W.cut=true;return FFF_SCAM.shot(['ryo','aoi'],{z:1.25,ms:300})})()")
        await pg.wait_for_timeout(700)
        c3 = await ev(pg, ST)
        ok("two-shot cutscene zooms #wv (~1.25x)", c3["z"] >= 1.15, c3)
        # pinch during the cutscene must not disturb it
        await pinch(cdp, (180, 420), (210, 440), (60, 300), (330, 560))
        await pg.wait_for_timeout(200)
        c4 = await ev(pg, ST)
        ok("pinch during cutscene leaves its zoom alone", abs(c4["z"] - c3["z"]) < 0.03 and abs(c4["S"] - c3["S"]) < 1e-6, [c3, c4])
        await ev(pg, "(function(){FFF_SCAM.clear();W.cut=false;return 1})()")
        await pg.wait_for_timeout(500)
        c5 = await ev(pg, ST)
        ok("two-shot clears back to 1x", c5["z"] <= 1.02, c5)
        ok("no page errors", not errs, errs[:3])
        await b.close()
    failed = [r for r in gc.RES if not r[0]]
    print("RESULT", "FAIL" if failed else "PASS", f"{len(gc.RES)-len(failed)}/{len(gc.RES)}")
    sys.exit(1 if failed else 0)

asyncio.run(main())
