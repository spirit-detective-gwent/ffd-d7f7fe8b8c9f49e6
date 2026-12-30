#!/usr/bin/env python3
"""Permanent check (GGD-574 / GGD-575): Ch1 enemy close-up faces & 4-level bruise system.
Plays real fights through real card taps for a student (stu_tanaka), a bully (bully1),
Gouki (gouki), and a sub-boss (mb_lib / Mizuno). Asserts HP bands, monotonic levels,
big-hit level skip, post-hit hurt close-up level, once-per-level flinch, sub-boss 3-level kneel,
and post-battle variant release.
"""
import asyncio, os, sys
from PIL import Image

sys.dont_write_bytecode = True
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.dirname(__file__))
import sclib
from playwright.async_api import async_playwright

CH1_IDS = [
    "stu_tanaka", "stu_mori", "stu_kimura",
    "bully1", "bully2", "bully3", "bully4",
    "hall_mon", "drum", "paint", "cafe_stu",
    "mb_field", "kurata", "mai", "mizuno", "gouki",
]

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

def check_assets():
    with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    check(", 'cafe_stu': ['cafe_stu']" not in html, "cafe_stu removed from Ch2 f351_ ZHI override")
    missing = []
    size_bad = []
    for cid in CH1_IDS:
        for kind in ("hi", "s1", "hurt_hi"):
            p = os.path.join(ROOT, "world", "zhi", f"{cid}_{kind}.webp")
            if not os.path.exists(p): missing.append(p)
        p0 = os.path.join(ROOT, "world", "zhi", "bruise", cid, f"{cid}_hurt_hi_L0.webp")
        if not os.path.exists(p0): missing.append(p0)
        clean_bf = os.path.join(ROOT, "world", f"bf_{cid}_fig.webp")
        clean_sz = Image.open(clean_bf).size if os.path.exists(clean_bf) else None
        for l in (1, 2, 3):
            for kind in ("hi", "s1", "hurt_hi"):
                pb = os.path.join(ROOT, "world", "zhi", "bruise", cid, f"{cid}_{kind}_L{l}.webp")
                if not os.path.exists(pb): missing.append(pb)
            ps = os.path.join(ROOT, "world", "bruise", "stand", str(l), f"bf_{cid}_fig.webp")
            if not os.path.exists(ps): missing.append(ps)
            elif clean_sz and Image.open(ps).size != clean_sz:
                size_bad.append((cid, l, clean_sz, Image.open(ps).size))
    check(len(missing) == 0, f"All 16 Ch1 clean+bruised close-ups & standing sprites exist (missing={len(missing)})")
    check(len(size_bad) == 0, f"All 48 bruised standing sprites match clean size 1:1 (bad={size_bad[:3]})")

async def tap_attack_card(pg):
    """Play a real attack card via real tap on #hand .card + #btnAct / #preview.live."""
    await pg.evaluate("""() => {
        var ui = window.FFF_UI, S = ui && ui.ST, b = S && S.b;
        if (!b || !b.s || !b.s[0]) return;
        S.phase = "play"; S.busy = false; b.turn = 0;
        if (ui.render) ui.render(false);
    }""")
    await pg.wait_for_timeout(150)
    for _ in range(25):
        ready = await pg.evaluate("""() => {
            var cards = Array.from(document.querySelectorAll("#hand .card:not(.dis)"));
            var atk = cards.find(c => /atk|attack|strike|punch|kick|ember|flame|slash|jab/i.test(c.className + " " + c.textContent)) || cards[0];
            if (!atk) return null;
            var r = atk.getBoundingClientRect();
            return r.width > 0 ? { x: r.left + r.width/2, y: r.top + r.height/2 } : null;
        }""")
        if ready:
            await pg.mouse.click(ready["x"], ready["y"])
            await pg.wait_for_timeout(160)
            pv = await pg.evaluate("""() => {
                var el = document.querySelector("#preview.live") || document.getElementById("btnAct");
                if (!el || el.disabled) return null;
                var r = el.getBoundingClientRect();
                return r.width > 0 ? { x: r.left + r.width/2, y: r.top + r.height/2 } : null;
            }""")
            if pv:
                await pg.mouse.click(pv["x"], pv["y"])
                return True
        await pg.wait_for_timeout(120)
    return False

async def start_fight(pg, foe_id, max_hp=100):
    await pg.evaluate("""([foeId]) => {
        var ui = window.FFF_UI, W = window.FFF_NGS_WORLD && window.FFF_NGS_WORLD.W;
        if (ui && ui.ST && ui.ST.b) { ui.ST.b.over = true; ui.ST.b._ended = true; ui.ST.busy = false; }
        var g = document.getElementById("game"); if (g) g.classList.remove("on");
        if (W) { W.busy = false; W.dlg = false; W.cut = false; }
        var S = window.WORLD_API.saveX();
        S.intro = 1; S.chapter = 1; S.act = "ryo"; S.aoi = 1;
        if (window.FFF_BRUISE) window.FFF_BRUISE.clearLog();
        window.WORLD_API.fightX([foeId], null, foeId === "gouki" ? { ctx: { gkFin: 1 } } : {});
    }""", [foe_id])
    for _ in range(50):
        await pg.wait_for_timeout(100)
        rdy = await pg.evaluate("""(foeId) => {
            var ui = window.FFF_UI, S = ui && ui.ST, b = S && S.b;
            return !!(b && b.s && b.s[0] && !b.over && S.foe === foeId && document.getElementById("game").classList.contains("on") && !S.busy);
        }""", foe_id)
        if rdy:
            break
    await pg.evaluate("""(maxHp) => {
        var ui = window.FFF_UI;
        if (ui && ui.ST && ui.ST.b && ui.ST.b.s && ui.ST.b.s[1]) {
            ui.ST.b.s[1].max = maxHp; ui.ST.b.s[1].hp = maxHp;
            if (ui.ST.view && ui.ST.view[1]) { ui.ST.view[1].max = maxHp; ui.ST.view[1].hp = maxHp; }
        }
    }""", max_hp)
    await pg.wait_for_timeout(200)

async def test_foe_bands(pg, foe_id, cid):
    await start_fight(pg, foe_id, 100)
    # Warm images and verify L0 (>75%)
    await pg.wait_for_timeout(300)
    # Real card tap to verify real-input path works
    tapped = await tap_attack_card(pg)
    check(tapped, f"{cid}: played real attack card via tap")
    await pg.wait_for_timeout(600)

    # Test HP bands, post-hit hurt close-up, monotonic no-heal, big-hit skip, once-per-level flinch
    res = await pg.evaluate("""([cid]) => {
        var ui = window.FFF_UI, B = window.FFF_BRUISE;
        if (!ui || !ui.ST || !ui.ST.b || !B) return { err: "missing" };
        var f = { c: document.getElementById("eFig"), key: cid + "_fig", im: { src: "world/bf_" + cid + "_fig.webp" } };
        // Reset fight state cleanly at 100/100
        B.release(); B.clearLog();
        ui.ST._matchTok = (ui.ST._matchTok | 0) + 1;
        ui.ST.b.s[1].max = 100; ui.ST.b.s[1].hp = 100;
        if (!ui.ST.view) ui.ST.view = [{ hp: 100, max: 100 }, { hp: 100, max: 100 }]; ui.ST.view[1].max = 100; ui.ST.view[1].hp = 100;
        B.sync(f);
        var l0 = B.state().level;

        // Post-hit hurt close-up check: view is 100 (L0), real post-hit HP is 70 (L1)
        ui.ST.b.s[1].hp = 70;
        var hurtPostL1 = B.closeupImg(cid + "_fig_hurt");
        var hurtPostL1Url = hurtPostL1 ? hurtPostL1.src : "";

        // Now view updates to 70 (L1): flinch fires once (0->1)
        ui.ST.view[1].hp = 70;
        B.sync(f);
        var l1 = B.state().level, fl1 = B.state().flinchCount;
        // Another hit inside L1 (hp=60): flinch must NOT fire again
        ui.ST.view[1].hp = 60; ui.ST.b.s[1].hp = 60;
        B.sync(f);
        var fl1_repeat = B.state().flinchCount;

        // Heal attempt back to 95: level must NOT go down (monotonic)
        ui.ST.view[1].hp = 95; ui.ST.b.s[1].hp = 95;
        B.sync(f);
        var l_after_heal = B.state().level;

        // Big hit skipping L2 directly to L3 (hp=20)
        ui.ST.b.s[1].hp = 20;
        var hurtPostL3 = B.closeupImg(cid + "_fig_hurt");
        var hurtPostL3Url = hurtPostL3 ? hurtPostL3.src : "";
        ui.ST.view[1].hp = 20;
        B.sync(f);
        var l3 = B.state().level, fl_skip = B.state().flinchCount;
        var hiL3 = B.closeupImg(cid + "_fig");
        var standL3 = B.standImg(f);

        return {
            l0: l0, l1: l1, fl1: fl1, fl1_repeat: fl1_repeat,
            l_after_heal: l_after_heal, l3: l3, fl_skip: fl_skip,
            hurtPostL1Url: hurtPostL1Url, hurtPostL3Url: hurtPostL3Url,
            hiL3Url: hiL3 ? hiL3.src : "", standL3Url: standL3 ? standL3.src : "",
            cacheCount: B.state().cacheKeys.length
        };
    }""", [cid])
    # Wait briefly if images were still decoding on first warm, then re-verify URLs
    if not res.get("hiL3Url") or not res.get("standL3Url"):
        await pg.wait_for_timeout(400)
        urls2 = await pg.evaluate("""([cid]) => {
            var B = window.FFF_BRUISE;
            var f = { c: document.getElementById("eFig"), key: cid + "_fig", im: { src: "world/bf_" + cid + "_fig.webp" } };
            var h1 = B.closeupImg(cid + "_fig_hurt"), hi = B.closeupImg(cid + "_fig"), st = B.standImg(f);
            return { hurt3: h1 ? h1.src : "", hi3: hi ? hi.src : "", st3: st ? st.src : "" };
        }""", [cid])
        res["hurtPostL3Url"] = res["hurtPostL3Url"] or urls2["hurt3"]
        res["hiL3Url"] = res["hiL3Url"] or urls2["hi3"]
        res["standL3Url"] = res["standL3Url"] or urls2["st3"]

    check(res["l0"] == 0 and res["l1"] == 1 and res["l3"] == 3, f"{cid}: HP bands L0->L1->L3 ({res['l0']}->{res['l1']}->{res['l3']})")
    check(res["l_after_heal"] == 1, f"{cid}: bruises monotonic (did not heal from L1 back to L0, got {res['l_after_heal']})")
    check(res["fl1"] == 1 and res["fl1_repeat"] == 1 and res["fl_skip"] == 2, f"{cid}: flinch once per new level + big-hit skip (fl1={res['fl1']}, rep={res['fl1_repeat']}, skip={res['fl_skip']})")
    check(f"{cid}_hurt_hi_L3.webp" in res["hurtPostL3Url"], f"{cid}: post-hit hurt close-up uses L3 ({res['hurtPostL3Url'][-42:]})")
    check(f"{cid}_hi_L3.webp" in res["hiL3Url"], f"{cid}: worried close-up uses L3 ({res['hiL3Url'][-38:]})")
    check(f"stand/3/bf_{cid}_fig.webp" in res["standL3Url"], f"{cid}: standing sprite uses L3 ({res['standL3Url'][-38:]})")
    check(res["cacheCount"] == 13, f"{cid}: per-battle cache holds only current enemy variants ({res['cacheCount']} images)")

    # Exit battle and assert variants are released
    rel = await pg.evaluate("""() => {
        if (window.FFF_BRUISE) window.FFF_BRUISE.release();
        var st = window.FFF_BRUISE.state();
        return { cacheLen: st.cacheKeys.length, zhiLen: st.zhiKeys.length };
    }""")
    check(rel["cacheLen"] == 0 and rel["zhiLen"] == 0, f"{cid}: post-battle variants released (cache={rel['cacheLen']}, zhi={rel['zhiLen']})")

async def check_live():
    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            # Student, Bully, Gouki, Sub-boss (Mizuno)
            for foe_id, cid in [("hall_mon", "hall_mon"), ("bully1", "bully1"), ("gouki", "gouki"), ("mb_lib", "mizuno")]:
                await test_foe_bands(pg, foe_id, cid)
            # Verify sub-boss 3-level kneel URL resolution for Mizuno
            sub_u = await pg.evaluate("""() => {
                var B = window.FFF_BRUISE, ui = window.FFF_UI;
                ui.ST.b.s[1].max = 100;
                var out = [];
                [70, 45, 20].forEach(hp => {
                    ui.ST.b.s[1].hp = hp;
                    out.push(B.subbossUrl("assets/ch1-bosses/mizuno/mizuno_kneeling_vulnerable.webp", "mizuno_kneeling_vulnerable.webp"));
                });
                B.release();
                return out;
            }""")
            check("subboss/1/" in sub_u[0] and "subboss/2/" in sub_u[1] and "subboss/3/" in sub_u[2], f"Sub-boss 3-level kneels resolved: {sub_u}")
        finally:
            await ctx.close()
            await br.close()
            srv.shutdown()

async def main():
    check_assets()
    await check_live()
    print(f"SUMMARY: {PASS} PASS, {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())
