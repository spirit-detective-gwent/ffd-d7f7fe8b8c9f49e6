#!/usr/bin/env python3
"""Gate check (Item 14): Verify every Ch1 foe in root.ZHI has valid _hi/_hurt_hi/_s1 bakes
on disk and that Ryo & Aoi special-move cinematics triggered through REAL CARD PLAY
(#btnAct -> #preview.live) draw the worried/scared (_hi) face BEFORE contact and the
hurt (_hurt_hi) face AFTER contact on the visible battle canvas.
"""
import asyncio
import os
import subprocess
import sys

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROOF = os.environ.get("ZHI_PROOF", "")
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


CH1_ZHI_FOES = [
    "stu_tanaka", "stu_mori", "stu_kimura",
    "bully1", "bully2", "bully3", "bully4",
    "hall_mon", "drum", "paint", "cafe_stu",
    "mb_field", "kurata", "mai", "mizuno", "gouki",
]


async def run_one_special(pg, label, hero, foe_id, stem, save_proof=False):
    # Wait for any previous special cinematic to fully finish before starting the next fight
    for _ in range(60):
        idle = await pg.evaluate("() => { var ui = window.FFF_UI; return !ui || !ui.ST || !ui.ST.busy; }")
        if idle:
            break
        await pg.wait_for_timeout(120)
    await pg.evaluate("""([hero, foeId]) => {
        var ui = window.FFF_UI, W = window.FFF_NGS_WORLD && window.FFF_NGS_WORLD.W;
        if (ui && ui.ST && ui.ST.b) { ui.ST.b.over = true; ui.ST.b._ended = true; ui.ST.busy = false; }
        var g = document.getElementById('game'); if (g) g.classList.remove('on');
        if (W) { W.busy = false; W.dlg = false; W.cut = false; }
        var S = window.WORLD_API.saveX();
        S.intro = 1; S.chapter = 1; S.act = hero;
        if (hero === 'aoi') S.aoi = 1;
        window.WORLD_API.fightX([foeId], null, foeId === 'gouki' ? { ctx: { gkFin: 1 } } : {});
    }""", [hero, foe_id])

    for _ in range(45):
        await pg.wait_for_timeout(100)
        rdy = await pg.evaluate("""(foeId) => {
            var ui = window.FFF_UI, S = ui && ui.ST, b = S && S.b;
            return !!(b && b.s && b.s[0] && !b.over && S.foe === foeId && document.getElementById('game').classList.contains('on') && !S.busy);
        }""", foe_id)
        if rdy:
            break

    await pg.evaluate("""() => {
        var ui = window.FFF_UI, S = ui && ui.ST, b = S && S.b;
        if (!b || !b.s || !b.s[0]) return;
        b.s[0].spirit = 40;
        if (b.s[1]) { b.s[1].hp = Math.max(b.s[1].hp, 200); b.s[1].max = Math.max(b.s[1].max, 200); b.s[1].guard = 0; b.s[1].dodge = 0; if (b.s[1].shell) b.s[1].shell = 0; }
        S.phase = 'play'; S.busy = false; b.turn = 0;
        if (ui.render) ui.render(false);
        var btn = document.getElementById('btnAct');
        if (btn) btn.disabled = false;
    }""")
    if foe_id == "gouki":
        await sclib.ev(pg, "if (typeof GKB !== 'undefined' && GKB) { if (GKB.arms) GKB.arms.forEach(function(a){ a.hp = 0; }); GKB.vuln = 2; GKB.target = 'boss'; }")
    await pg.wait_for_timeout(150)
    await pg.evaluate("() => { window.__spDrawn = []; }")

    # Real player card-play flow: #btnAct -> #preview.live
    await pg.evaluate("() => { var b = document.getElementById('btnAct'); if (b) b.click(); }")
    await pg.wait_for_timeout(180)
    pv_ok = await pg.evaluate("""() => {
        var pv = document.querySelector('#preview.live');
        if (pv) { pv.click(); return true; }
        return false;
    }""")
    check(pv_ok, f"{label} ({hero} vs {foe_id}): real card-play #btnAct -> #preview.live triggered special")

    hi_shot = False
    hurt_shot = False
    for _ in range(95):
        await pg.wait_for_timeout(55)
        st = await pg.evaluate("""(stem) => {
            var isScared = (src, stem) => { var b = src.split('/').pop(); return b === stem + '_hi.webp' || b === stem + '_s1.webp' || new RegExp('^' + stem + '_(hi|s1)_L[0-3][.]webp$').test(b); };
        var isHurt = (src, stem) => { var b = src.split('/').pop(); return b === stem + '_hurt_hi.webp' || new RegExp('^' + stem + '_hurt_hi_L[0-3][.]webp$').test(b); };
        var a = window.__spDrawn || [];
            var hi = a.filter(e => isScared(e.src, stem)).length;
            var hurt = a.filter(e => isHurt(e.src, stem)).length;
            return { hi: hi, hurt: hurt };
        }""", stem)
        if save_proof and PROOF and st["hi"] >= 35 and not hi_shot:
            os.makedirs(PROOF, exist_ok=True)
            await pg.screenshot(path=os.path.join(PROOF, f"special_{label}_before_hit.png"))
            hi_shot = True
        if save_proof and PROOF and st["hurt"] >= 6 and not hurt_shot:
            os.makedirs(PROOF, exist_ok=True)
            await pg.screenshot(path=os.path.join(PROOF, f"special_{label}_after_hit.png"))
            hurt_shot = True
        # Wait until BOTH _hi and _hurt_hi have drawn AND the special cinematic finishes
        done = await pg.evaluate("() => !!(window.FFF_UI && window.FFF_UI.ST && !window.FFF_UI.ST.busy)")
        if done and st["hi"] > 0 and st["hurt"] > 0:
            break

    counts = await pg.evaluate("""(stem) => {
        var isScared = (src, stem) => { var b = src.split('/').pop(); return b === stem + '_hi.webp' || b === stem + '_s1.webp' || new RegExp('^' + stem + '_(hi|s1)_L[0-3][.]webp$').test(b); };
        var isHurt = (src, stem) => { var b = src.split('/').pop(); return b === stem + '_hurt_hi.webp' || new RegExp('^' + stem + '_hurt_hi_L[0-3][.]webp$').test(b); };
        var a = window.__spDrawn || [];
        var hi = a.filter(e => isScared(e.src, stem));
        var hurt = a.filter(e => isHurt(e.src, stem));
        return {
            hiN: hi.length, hurtN: hurt.length,
            hiFirst: hi.length ? hi[0].t : 0,
            hurtFirst: hurt.length ? hurt[0].t : 0
        };
    }""", stem)
    check(counts["hiN"] > 0 and counts["hurtN"] > 0 and counts["hiFirst"] < counts["hurtFirst"],
          f"{label} ({hero} vs {foe_id}): on-screen {stem}_hi ({counts['hiN']}x @t={counts['hiFirst']}) BEFORE {stem}_hurt_hi ({counts['hurtN']}x @t={counts['hurtFirst']})")


async def record_1x_clip(p, label, hero, foe_id, stem):
    """Capture true 1x in-game speed MP4 proof clip via Playwright record_video_dir."""
    if not PROOF:
        return
    vdir = os.path.join(PROOF, f"vid_{label}")
    os.makedirs(vdir, exist_ok=True)
    srv, port = sclib.serve(ROOT)
    br = await p.chromium.launch(headless=True)
    ctx = await br.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=2,
        record_video_dir=vdir,
        record_video_size={"width": 390, "height": 844},
    )
    pg = await ctx.new_page()
    try:
        await pg.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
        await pg.wait_for_function("() => !!(window.WORLD_API && window.FFF_UI)", timeout=20000)
        await pg.evaluate("""([hero, foeId]) => {
            var S = window.WORLD_API.saveX();
            S.intro = 1; S.chapter = 1; S.act = hero;
            if (hero === 'aoi') S.aoi = 1;
            window.WORLD_API.fightX([foeId], null, {});
        }""", [hero, foe_id])
        for _ in range(45):
            await pg.wait_for_timeout(100)
            rdy = await pg.evaluate("() => !!(window.FFF_UI && window.FFF_UI.ST && window.FFF_UI.ST.b && document.getElementById('game').classList.contains('on') && !window.FFF_UI.ST.busy)")
            if rdy:
                break
        await pg.evaluate("""() => {
            var ui = window.FFF_UI, S = ui.ST, b = S.b;
            b.s[0].spirit = 40;
            if (b.s[1]) { b.s[1].hp = Math.max(b.s[1].hp, 200); b.s[1].max = Math.max(b.s[1].max, 200); b.s[1].guard = 0; b.s[1].dodge = 0; }
            S.phase = 'play'; S.busy = false; b.turn = 0;
            if (ui.render) ui.render(false);
            var btn = document.getElementById('btnAct'); if (btn) btn.disabled = false;
        }""")
        await pg.wait_for_timeout(300)
        await pg.evaluate("() => { var b = document.getElementById('btnAct'); if (b) b.click(); }")
        await pg.wait_for_timeout(250)
        await pg.evaluate("() => { var pv = document.querySelector('#preview.live'); if (pv) pv.click(); }")
        # Let the full 1x special cinematic play out naturally
        await pg.wait_for_timeout(5200)
        vpath = await pg.video.path()
    finally:
        await ctx.close()
        await br.close()
        srv.shutdown()
    mp4 = os.path.join(PROOF, f"clip_1x_{label}.mp4")
    subprocess.run(["ffmpeg", "-y", "-i", vpath, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
    print(f"CLIP: {mp4} ({os.path.getsize(mp4) if os.path.exists(mp4) else 0} bytes)")



async def check_prehit_bruise_and_swap(pg):
    """Verify pre-hit worried bruise level and exact contact-frame swap (never hurt before contact/flash)."""
    for _ in range(60):
        idle = await pg.evaluate("() => { var ui = window.FFF_UI; return !ui || !ui.ST || !ui.ST.busy; }")
        if idle:
            break
        await pg.wait_for_timeout(120)
    await pg.evaluate("""() => {
        var ui = window.FFF_UI, W = window.FFF_NGS_WORLD && window.FFF_NGS_WORLD.W;
        if (ui && ui.ST && ui.ST.b) { ui.ST.b.over = true; ui.ST.b._ended = true; ui.ST.busy = false; }
        var g = document.getElementById('game'); if (g) g.classList.remove('on');
        if (W) { W.busy = false; W.dlg = false; W.cut = false; }
        var S = window.WORLD_API.saveX();
        S.intro = 1; S.chapter = 1; S.act = 'ryo';
        window.WORLD_API.fightX(['bully3'], null, {});
    }""")
    for _ in range(50):
        await pg.wait_for_timeout(100)
        rdy = await pg.evaluate("() => !!(window.FFF_UI && window.FFF_UI.ST && window.FFF_UI.ST.b && !window.FFF_UI.ST.b.over && window.FFF_UI.ST.foe === 'bully3' && document.getElementById('game').classList.contains('on') && !window.FFF_UI.ST.busy)")
        if rdy:
            break
    await pg.evaluate("""() => {
        var ui = window.FFF_UI, S = ui.ST, b = S.b;
        b.s[1].hp = 15; b.s[1].max = 15; S.view = null;
        ui.render(false);
    }""")
    await pg.wait_for_timeout(250)
    res = await pg.evaluate("""() => {
        var ui = window.FFF_UI, S = ui.ST, b = S.b, cv = document.getElementById('cutCv');
        var log = [];
        var de0 = window.OTS_CH.drawEnemy;
        window.OTS_CH.drawEnemy = function(g, B, E, imgs) {
            var im = (E.hurt > 0.5 && imgs.hurt) ? imgs.hurt : imgs.fig;
            if (im && im.src && im.src.indexOf('world/zhi/') >= 0) {
                log.push(im.src.split('/').pop().split('?')[0]);
            }
            return de0.apply(this, arguments);
        };
        try {
            // 1. Full-HP Ember Breaker (15/15 -> 3/15, L0 -> L3), even with ST.view = null
            window.FFF_BRUISE.beginStrike();
            b.s[1].hp = 3; S.view = null;
            var ebPre = [], ebPost = [];
            for (var r = 4420; r <= 4450; r += 10) { log = []; window.P2FFF.still(cv, r); ebPre.push(log[log.length - 1] || ''); }
            for (var r2 = 4460; r2 <= 4490; r2 += 10) { log = []; window.P2FFF.still(cv, r2); ebPost.push(log[log.length - 1] || ''); }
            window.FFF_BRUISE.endStrike();

            // 2. Threshold normal strike (80/100 -> 45/100, L0 -> L2): SH.single (tc=640) & SH.hb1 (tc=420)
            b.s[1].hp = 80; b.s[1].max = 100; S.view = null;
            window.FFF_BRUISE.beginStrike();
            b.s[1].hp = 45;
            var sPre = [], sPost = [], hPre = [], hPost = [];
            for (var t = 610; t <= 630; t += 10) { log = []; window.P2FFF.ref(cv, 'single', t); sPre.push(log[log.length - 1] || ''); }
            for (var t2 = 640; t2 <= 660; t2 += 10) { log = []; window.P2FFF.ref(cv, 'single', t2); sPost.push(log[log.length - 1] || ''); }
            for (var t3 = 360; t3 <= 405; t3 += 15) { log = []; window.P2FFF.ref(cv, 'hb1', t3); hPre.push(log[log.length - 1] || ''); }
            for (var t4 = 420; t4 <= 450; t4 += 15) { log = []; window.P2FFF.ref(cv, 'hb1', t4); hPost.push(log[log.length - 1] || ''); }
            window.FFF_BRUISE.endStrike();
            return { ebPre: ebPre, ebPost: ebPost, sPre: sPre, sPost: sPost, hPre: hPre, hPost: hPost };
        } finally {
            window.OTS_CH.drawEnemy = de0;
        }
    }""")
    check(all(x == "bully3_hi.webp" for x in res["ebPre"]) and all(x == "bully3_hurt_hi_L3.webp" for x in res["ebPost"]),
          f"pre-hit bruise & T.HIT swap (Ember Breaker 15/15->3/15): pre={res['ebPre']} post={res['ebPost']}")
    check(all(x == "bully3_hi.webp" for x in res["sPre"]) and all(x == "bully3_hurt_hi_L2.webp" for x in res["sPost"]),
          f"pre-hit bruise & contact swap (SH.single 80/100->45/100): pre={res['sPre']} post={res['sPost']}")
    check(all(x == "bully3_hi.webp" for x in res["hPre"]) and all(x == "bully3_hurt_hi_L2.webp" for x in res["hPost"]),
          f"pre-hit bruise & contact swap (SH.hb1 80/100->45/100): pre={res['hPre']} post={res['hPost']}")


async def main():
    html = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
    missing = []
    for f in CH1_ZHI_FOES:
        for suf in ("hi", "hurt_hi", "s1"):
            p = os.path.join(ROOT, "world", "zhi", f"{f}_{suf}.webp")
            if not (os.path.exists(p) and os.path.getsize(p) > 500):
                missing.append(f"{f}_{suf}.webp")
    check(len(missing) == 0, f"All 16 Ch1 ZHI foes (incl. gouki) have _hi/_hurt_hi/_s1 bakes on disk (missing={missing})")
    check("E.wince === true) && imgs.hurt" in html, "CH.drawEnemy honors E.wince === true for ZHI hurt swap (Hellfire)")
    check("else if (imgs.zhi) imgs = (imgs.hurt && r >= T.HIT)" in html, "Ember Breaker swaps ZHI _hi -> _hurt_hi at r >= T.HIT")
    check("else if (imgs.zhi) imgs = (imgs.hurt && r >= T.REL)" in html, "Detention Slip / Final Bell swaps ZHI _hi -> _hurt_hi at r >= T.REL")
    check("(imgs.zhi && imgs.hurt && hitP) ? { fig: imgs.hurt" in html, "Aoi Specials drawFace swaps ZHI _hi -> _hurt_hi on hitP")

    # Real card-play tests covering Ch1 regulars + Ch1 sub-bosses + Goki across Ryo & Aoi specials
    cases = [
        ("ryo_sukeban",  "ryo", "bully3",     "bully3",   True),
        ("aoi_sukeban",  "aoi", "bully3",     "bully3",   True),
        ("ryo_mizuno",   "ryo", "mb_lib_j",   "mizuno",   True),
        ("aoi_mai",      "aoi", "mb_art_j",   "mai",      False),
        ("ryo_kurata",   "ryo", "mb_cafe_j",  "kurata",   False),
        ("aoi_bando",    "aoi", "mb_field_j", "mb_field", False),
        ("ryo_bully4",   "ryo", "bully4",     "bully4",   False),
        ("aoi_hall_mon", "aoi", "hall_mon",   "hall_mon", False),
    ]

    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            # Hook drawImage ONLY for visible on-screen canvases (ignores 1x1 FFF_WARM scratch canvas)
            await pg.evaluate("""() => {
                window.__spDrawn = [];
                var d0 = CanvasRenderingContext2D.prototype.drawImage;
                CanvasRenderingContext2D.prototype.drawImage = function (im) {
                    if (im && im.src && im.src.indexOf('world/zhi/') >= 0 && this.canvas && this.canvas.width > 16) {
                        var s = im.src.split('?')[0];
                        window.__spDrawn.push({ t: Math.round(performance.now()), src: s });
                    }
                    return d0.apply(this, arguments);
                };
            }""")
            for label, hero, foe_id, stem, save_proof in cases:
                await run_one_special(pg, label, hero, foe_id, stem, save_proof=save_proof)
            await check_prehit_bruise_and_swap(pg)
        finally:
            await br.close()
            srv.shutdown()

        if PROOF:
            await record_1x_clip(p, "ryo_sukeban", "ryo", "bully3", "bully3")
            await record_1x_clip(p, "ryo_mizuno", "ryo", "mb_lib_j", "mizuno")

    print(f"\nSUMMARY: {PASS} PASS / {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
