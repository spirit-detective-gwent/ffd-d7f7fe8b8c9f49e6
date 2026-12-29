#!/usr/bin/env python3
"""Gate check (Items 1-2): Verify Shonen Showdown A->B 140ms Super chord (via REAL on-screen
A/B touch input) and Raven Cross's clean Special (0 orbiting Spirit Ring blades) in BOTH
Kitsune BOY handheld mode AND Neon Game Center arcade cabinet mode (FFF_KBC.open({mode:'arcade'})).
"""
import asyncio
import os
import subprocess
import sys

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROOF = os.environ.get("KBC_PROOF", "")
sys.path.insert(0, os.path.join(ROOT, "tools", "scene_check"))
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


async def test_mode(p, mode_name, open_js, record_clip=False):
    vdir = os.path.join(PROOF, f"vid_{mode_name}") if (record_clip and PROOF) else None
    if vdir:
        os.makedirs(vdir, exist_ok=True)
    srv, port = sclib.serve(ROOT)
    br = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
    ctx_kw = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    if vdir:
        ctx_kw["record_video_dir"] = vdir
        ctx_kw["record_video_size"] = {"width": 390, "height": 844}
    ctx = await br.new_context(**ctx_kw)
    pg = await ctx.new_page()
    try:
        await pg.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
        await pg.wait_for_function("() => !!(window.FFF_KBC && window.FFF_KBC.open && window.FFF_KBC.state)", timeout=20000)

        # Open KBC in handheld or arcade mode (me:'ryo' = Raven Cross slot!) and start the fight
        await pg.evaluate(open_js)
        await pg.wait_for_timeout(350)
        started = await pg.evaluate("""() => {
            window.FFF_KBC.go('fight');
            var st = window.FFF_KBC.state();
            return { ok: st.STATE.screen === 'fight', view: st.V8.view, mode: st.V8.mode, p1: st.STATE.fighters[0] ? st.STATE.fighters[0].id : '' };
        }""")
        check(bool(started.get("ok")), f"[{mode_name}] Opened KBC and started Raven Cross match ({started})")
        await pg.wait_for_timeout(750)

        # Compute real on-screen CSS pixel centers for A [334, 696] and B [258, 740] on #kb canvas
        btns = await pg.evaluate("""() => {
            var cv = document.getElementById('kb');
            if (!cv) return null;
            var r = cv.getBoundingClientRect();
            var sx = r.width / 390, sy = r.height / 844;
            return {
                ax: r.left + 334 * sx, ay: r.top + 696 * sy,
                bx: r.left + 258 * sx, by: r.top + 740 * sy
            };
        }""")
        check(bool(btns), f"[{mode_name}] Located on-screen A/B touch buttons on #kb ({btns})")

        # 1. Test Raven Cross Special via REAL touch tap on B (meter < 100) -> 0 orbiting Spirit Ring blades!
        await pg.evaluate("""() => {
            var S = window.FFF_KBC.state().STATE;
            var f0 = S.fighters[0];
            f0.specialMeter = 40; f0.state = 'idle'; f0.stateT = 0; f0.hitstun = 0;
            S.roundBannerT = 0; S.hitstop = 0; S.introT = 0;
        }""")
        await pg.wait_for_timeout(120)
        await pg.touchscreen.tap(btns["bx"], btns["by"])
        await pg.wait_for_timeout(240)
        sp_res = await pg.evaluate("""() => {
            var S = window.FFF_KBC.state().STATE;
            var f0 = S.fighters[0];
            var blades = (S.projs || []).filter(p => p.kind === 'raven_ring' || p.orbit || p.isRing);
            return { id: f0.id, state: f0.state, move: f0.move, orbitBlades: blades.length };
        }""")
        check(sp_res["orbitBlades"] == 0, f"[{mode_name}] Raven Cross Special via real touch B has 0 orbiting Spirit Ring blades ({sp_res})")
        if record_clip and PROOF:
            os.makedirs(PROOF, exist_ok=True)
            await pg.screenshot(path=os.path.join(PROOF, f"{mode_name}_raven_special.png"))

        await pg.wait_for_timeout(650)

        # 2. Test REAL staggered touch taps A -> (70ms) -> B on-screen chord at specialMeter = 100 -> fires SUPER!
        await pg.evaluate("""() => {
            var S = window.FFF_KBC.state().STATE;
            var f0 = S.fighters[0], f1 = S.fighters[1];
            f0.specialMeter = 100; f0.state = 'idle'; f0.stateT = 0; f0.hitstun = 0; f0.x = 70;
            if (f1) { f1.x = 240; f1.state = 'idle'; f1.stateT = 0; f1.hitstun = 0; f1.vx = 0; f1.aiCd = 999; f1.atkCd = 999; }
            S.gbaV14ChordTriggers = 0; S.roundBannerT = 0; S.hitstop = 0; S.introT = 0;
        }""")
        await pg.wait_for_timeout(120)
        await pg.touchscreen.tap(btns["ax"], btns["ay"])
        await pg.wait_for_timeout(70)
        await pg.touchscreen.tap(btns["bx"], btns["by"])
        await pg.wait_for_timeout(280)
        sup_res = await pg.evaluate("""() => {
            var S = window.FFF_KBC.state().STATE;
            var f0 = S.fighters[0];
            return {
                chordTriggers: S.gbaV14ChordTriggers | 0,
                state: f0.state,
                move: f0.move,
                meterAfter: f0.specialMeter
            };
        }""")
        fired_super = sup_res["chordTriggers"] >= 1 and (sup_res["meterAfter"] < 100 or sup_res["state"] == "super" or "super" in str(sup_res["move"]).lower())
        check(fired_super, f"[{mode_name}] Real touch A->(70ms)->B on-screen chord fired Super ({sup_res})")
        if record_clip and PROOF:
            await pg.screenshot(path=os.path.join(PROOF, f"{mode_name}_super_chord.png"))
            await pg.wait_for_timeout(1200)
        vpath = await pg.video.path() if vdir else None
    finally:
        await ctx.close()
        await br.close()
        srv.shutdown()

    if vpath and PROOF:
        mp4 = os.path.join(PROOF, f"clip_1x_{mode_name}_chord_raven.mp4")
        subprocess.run(["ffmpeg", "-y", "-i", vpath, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
        print(f"CLIP: {mp4} ({os.path.getsize(mp4) if os.path.exists(mp4) else 0} bytes)")


async def main():
    async with async_playwright() as p:
        await test_mode(p, "handheld", "() => window.FFF_KBC.open({ mode: 'handheld', me: 'ryo', foe: 'aoi' })", record_clip=False)
        await test_mode(p, "arcade", "() => window.FFF_KBC.open({ mode: 'arcade', me: 'ryo', foe: 'aoi', startScreen: 'stagesel' })", record_clip=True)

    print(f"\nSUMMARY: {PASS} PASS / {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
