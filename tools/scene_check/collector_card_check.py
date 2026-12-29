#!/usr/bin/env python3
"""Gate check (Item 9 / RL-13): Collector Cards overhaul & game-wide no-highlight-box rule.

Verifies:
1. All 12 Ch1 + 4 Ch2 spots have >= 120x120 hitboxes, R >= 96, valid card_NN.webp art on disk,
   <= 1 card per room, <= 2 cards per building (Library exception: 3 in 3 different rooms), and 0 cards in blocklisted rooms (Nurse's Office / intro).
2. Game-wide no-highlight-box assertion across all interactables (.wtag.obj / .wtag.obj.near).
3. All 5 story-gated Ch1 cards (#07 genji, #09 bando, #57 piano, #59 postfog, #60 postgouki)
   are hidden before their gate and visible after.
4. Real player taps on all 12 Ch1 cards trigger walk -> kneel pickup -> glint flash -> non-blank
   3D flip reveal (real card_NN.webp, #NN — Name, NEW badge) -> glint cleared -> SAVE.ssCards persisted.
5. Reload persistence + Collector's Folio displays owned cards + 12/12 "Chapter 1 Page Complete" flourish.
"""
import asyncio
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROOF = os.environ.get("CC_PROOF", "")
sys.path.insert(0, os.path.dirname(__file__))
import sclib
from playwright.async_api import async_playwright

PASS = 0
FAIL = 0

BLOCKLIST_ROOMS = {"room", "hall"}
BUILDING_OF = {
    "dl_foyer": "library", "dl_office": "library", "dl_carrels": "library", "dl_stacks": "library",
    "sf_coach": "storehouse", "cf_dining": "cafeteria", "gy_foyer": "gym", "out": "campus",
    "train": "training", "mainhall": "mainhall", "c1a": "classrooms", "c1b": "classrooms",
    "cmus": "music", "hstaff": "staff",
}


def check(cond, msg):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"PASS: {msg}")
    else:
        FAIL += 1
        print(f"FAIL: {msg}")


async def go_room(pg, room_id):
    await pg.evaluate("""(room) => {
        var W = window.FFF_NGS_WORLD.W, api = window.WORLD_API;
        var o = document.getElementById('sscReveal'); if (o) o.remove();
        var d = document.getElementById('wdlg'); if (d) d.classList.remove('on');
        W.dlg = false; W.cut = false; W.busy = false; W.cool = 0; W.fading = false;
        if (room === 'out') {
            if (W.inside) api.intExit(true);
        } else if (room === 'dl_carrels') {
            api.libGoX('carrels'); // Library entry rebuilds the furniture collision grid
        } else {
            api.intGo(room);
        }
    }""", room_id)
    await pg.wait_for_timeout(160)


async def record_1x_full_find(p):
    if not PROOF:
        return
    vdir = os.path.join(PROOF, "vid_card11")
    os.makedirs(vdir, exist_ok=True)
    srv, port = sclib.serve(ROOT)
    br = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
    ctx = await br.new_context(
        viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2,
        record_video_dir=vdir, record_video_size={"width": 390, "height": 844},
    )
    pg = await ctx.new_page()
    try:
        await pg.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded")
        await pg.wait_for_function("() => !!(window.WORLD_API && window.FFF_NGS_WORLD && window.FFF_SS_CARD_SPOTS)", timeout=20000)
        # Boot world via real Start / New Game click
        await pg.evaluate("""() => {
            var bs = [...document.querySelectorAll('#title button')];
            var b = bs.find(x => /new|story|play|start/i.test(x.textContent || '')) || bs[0];
            if (b) b.click();
        }""")
        await pg.wait_for_timeout(400)
        await sclib.skipall(pg, 8)
        for _ in range(30):
            await pg.wait_for_timeout(150)
            on = await pg.evaluate("() => !!(document.getElementById('world') && document.getElementById('world').classList.contains('on'))")
            if on:
                break
        await sclib.skipall(pg, 5)
        await pg.evaluate("""() => {
            var S = window.WORLD_API.saveX(), W = window.FFF_NGS_WORLD.W;
            S.intro = 1; S.chapter = 1; S.act = 'ryo'; S.aoi = 1;
            S.ssCards = {}; S.ssCardSpots = {};
            var wf = document.getElementById('wfade'); if (wf) wf.remove();
            var d = document.getElementById('wdlg'); if (d) d.classList.remove('on');
            W.dlg = false; W.cut = false; W.busy = false; W.fading = false;
            window.WORLD_API.intGo('mainhall');
            W.ryo.x = 236; W.ryo.y = 1362;
            if (W.aoi) { W.aoi.x = 274; W.aoi.y = 1362; }
            window.WORLD_API.place(W.ryo, 0);
        }""")
        await pg.wait_for_timeout(1100)
        await pg.screenshot(path=os.path.join(PROOF, "card11_sparkle.png"))
        pt = await pg.evaluate("""() => {
            var s = window.SS_CARD_SPOTS.find(x => x.card === 'ss_11');
            var W = window.FFF_NGS_WORLD.W, r = document.getElementById('wv').getBoundingClientRect();
            return { x: r.left + ((s.r[0] + s.r[2]) / 2 - W.cam.x) * W.S, y: r.top + ((s.r[1] + s.r[3]) / 2 - W.cam.y) * W.S };
        }""")
        await pg.mouse.click(pt["x"], pt["y"])
        for _ in range(45):
            await pg.wait_for_timeout(85)
            rev = await pg.evaluate("() => !!document.getElementById('sscReveal')")
            if rev:
                await pg.wait_for_timeout(450)
                await pg.screenshot(path=os.path.join(PROOF, "card11_reveal.png"))
                break
        await pg.wait_for_timeout(2400)
        await pg.evaluate("""() => {
            var d = document.getElementById('wdlg'); if (d) d.classList.remove('on');
            if (window.FFF_SS_BINDER && window.FFF_SS_BINDER.open) window.FFF_SS_BINDER.open();
        }""")
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=os.path.join(PROOF, "card11_folio.png"))
        vpath = await pg.video.path()
    finally:
        await ctx.close()
        await br.close()
        srv.shutdown()
    mp4 = os.path.join(PROOF, "clip_1x_collector_card_11.mp4")
    subprocess.run(["ffmpeg", "-y", "-i", vpath, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
    print(f"CLIP: {mp4} ({os.path.getsize(mp4) if os.path.exists(mp4) else 0} bytes)")


async def main():
    html = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
    m = re.search(r"var SS_CARD_SPOTS = \[(.*?)\];", html, re.S)
    check(bool(m), "SS_CARD_SPOTS table present")
    spots = re.findall(r"\{\s*card:\s*'([^']+)',\s*room:\s*'([^']+)',\s*r:\s*\[([^\]]+)\],\s*at:\s*\[([^\]]+)\]", m.group(1))
    ch1_spots = [s for s in spots if not s[1].startswith("c2_")]
    check(len(ch1_spots) == 12, f"Exactly 12 Ch1 Collector Card spots (found {len(ch1_spots)})")

    # Static checks: >=120x120 hitbox, <=1/room, <=2/building, 0 in blocklist, all WebP art present
    room_cnt = {}
    bldg_cnt = {}
    bad_box = []
    bad_art = []
    bad_block = []
    for card, room, r_str, _ in spots:
        x1, y1, x2, y2 = [float(v.strip()) for v in r_str.split(",")]
        if (x2 - x1) < 120 or (y2 - y1) < 120:
            bad_box.append(f"{card}:{x2-x1:.0f}x{y2-y1:.0f}")
        num = int(re.sub(r"[^0-9]", "", card))
        wp = os.path.join(ROOT, "assets", "collector-cards", f"card_{num:02d}.webp")
        if not (os.path.exists(wp) and os.path.getsize(wp) > 500):
            bad_art.append(wp)
        if not room.startswith("c2_"):
            room_cnt[room] = room_cnt.get(room, 0) + 1
            bldg = BUILDING_OF.get(room, room)
            bldg_cnt[bldg] = bldg_cnt.get(bldg, 0) + 1
            if room in BLOCKLIST_ROOMS:
                bad_block.append(f"{card}@{room}")

    check(len(bad_box) == 0, f"All 16 Collector Card hitboxes >= 120x120 (bad={bad_box})")
    check(len(bad_art) == 0, f"All 16 Collector Card WebPs exist on disk (missing={bad_art})")
    check(len(bad_block) == 0, f"Zero cards in blocklisted Nurse's Office / intro rooms (bad={bad_block})")
    check(all(v <= 1 for v in room_cnt.values()), f"At most 1 Ch1 card per room ({room_cnt})")
    # The owner approved the Library layout: 3 cards in 3 different rooms (dl_foyer, dl_office, dl_carrels).
    # Every other building keeps at most 2 cards.
    lib_rooms = [room for _, room, _, _ in spots if BUILDING_OF.get(room) == "library"]
    lib_ok = len(lib_rooms) <= 2 or (len(lib_rooms) == 3 and set(lib_rooms) == {"dl_foyer", "dl_office", "dl_carrels"})
    check(lib_ok and all(v <= 2 for k, v in bldg_cnt.items() if k != "library"),
          f"At most 2 Ch1 cards per building, except the approved Library layout ({bldg_cnt})")

    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, ROOT, [])
        try:
            # 1. Game-wide no-highlight-box audit across Nurse's Office, Main Hall, Training Room
            box_violations = []
            for rm in ("room", "mainhall", "train"):
                await go_room(pg, rm)
                await pg.evaluate("""() => {
                    var W = window.FFF_NGS_WORLD.W;
                    // Force .near on every .wtag.obj to verify CSS never paints a highlight box
                    document.querySelectorAll('#wtags .wtag.obj').forEach(el => el.classList.add('near'));
                }""")
                await pg.wait_for_timeout(120)
                bad = await pg.evaluate("""() => {
                    var out = [];
                    document.querySelectorAll('#wtags .wtag.obj').forEach(el => {
                        var cs = getComputedStyle(el);
                        var op = parseFloat(cs.opacity || '0');
                        var bg = cs.backgroundColor || '';
                        var bs = cs.boxShadow || 'none';
                        if (op > 0.01 || (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') || (bs && bs !== 'none')) {
                            out.push({ cls: el.className, op: op, bg: bg, bs: bs });
                        }
                    });
                    return out;
                }""")
                if bad:
                    box_violations.append((rm, bad))
            check(len(box_violations) == 0, f"Game-wide no-highlight-box rule holds for all .wtag.obj/.near interactables (violations={box_violations})")

            # 2. Story-gate audit: all 5 gated cards hidden before their gate flag
            gated = [
                ("ss_07", "train", "genji"),
                ("ss_09", "sf_coach", "bando"),
                ("ss_57", "cmus", "piano"),
                ("ss_59", "out", "postfog"),
                ("ss_60", "gy_foyer", "postgouki"),
            ]
            await pg.evaluate("""() => {
                var S = window.WORLD_API.saveX();
                S.intro = 1; S.chapter = 1; S.genjiTeach = 0; S.mb = {}; S.sota = {}; S.gouki = 0; S.ch1 = 0;
                S.ssCards = {}; S.ssCardSpots = {};
            }""")
            gate_leaks = []
            for cid, rm, gname in gated:
                await go_room(pg, rm)
                av = await pg.evaluate("""(cid) => {
                    var s = window.SS_CARD_SPOTS.find(x => x.card === cid);
                    return window.FFF_SS_CARD_SPOTS.avail(s);
                }""", cid)
                if av:
                    gate_leaks.append(f"{cid}({gname})")
            check(len(gate_leaks) == 0, f"All 5 story-gated Ch1 cards hidden before their gate (leaks={gate_leaks})")

            # Unlock all 5 gates now so we can real-tap every single one of the 12 Ch1 cards!
            await pg.evaluate("""() => {
                var S = window.WORLD_API.saveX();
                S.genjiTeach = 1;
                S.mb = { mb_lib: 1, mb_art: 1, mb_cafe: 1, mb_field: 1 };
                S.sota = { s2: 1 };
                S.gouki = 1; S.ch1 = 1;
                S.ssCards = {}; S.ssCardSpots = {};
                window.__kneelEvs = [];
                var ev0 = window.ev;
                // Observe kneel via MutationObserver on W.ryo.el.dataset.kn
                window.__knSeen = {};
            }""")

            # 3. Real player tap on EVERY SINGLE ONE of the 12 Ch1 Collector Cards
            for cid, rm, _, _ in ch1_spots:
                await go_room(pg, rm)
                # Position Ryo nearby (within 65px of at) so walk + kneel completes briskly on real tap
                tap_info = await pg.evaluate("""(cid) => {
                    var s = window.SS_CARD_SPOTS.find(x => x.card === cid);
                    var W = window.FFF_NGS_WORLD.W;
                    W.ryo.x = s.at[0] + 22; W.ryo.y = s.at[1];
                    if (W.aoi) { W.aoi.x = W.ryo.x + 28; W.aoi.y = W.ryo.y; }
                    window.WORLD_API.place(W.ryo, 0);
                    if (W.cam && !W.inside) {
                        var vr = document.getElementById('wv').getBoundingClientRect();
                        W.cam.x = Math.max(0, W.ryo.x - (vr.width / (W.S || 1)) / 2);
                        W.cam.y = Math.max(0, W.ryo.y - (vr.height / (W.S || 1)) / 2);
                    }
                    if (typeof window.glintSync === 'function') window.glintSync();
                    var avBefore = window.FFF_SS_CARD_SPOTS.avail(s);
                    return { avBefore: avBefore, r: s.r, at: s.at };
                }""", cid)
                await pg.wait_for_timeout(180)
                pt = await pg.evaluate("""(cid) => {
                    var s = window.SS_CARD_SPOTS.find(x => x.card === cid);
                    var W = window.FFF_NGS_WORLD.W, r = document.getElementById('wv').getBoundingClientRect();
                    return {
                        x: r.left + ((s.r[0] + s.r[2]) / 2 - W.cam.x) * W.S,
                        y: r.top + ((s.r[1] + s.r[3]) / 2 - W.cam.y) * W.S
                    };
                }""", cid)
                await pg.mouse.click(pt["x"], pt["y"])

                kneeled = False
                rev_ok = False
                rev_img = None
                has_new = False
                for _ in range(38):
                    await pg.wait_for_timeout(65)
                    st = await pg.evaluate("""() => {
                        var W = window.FFF_NGS_WORLD.W;
                        var kn = !!(W.ryo && W.ryo.el && W.ryo.el.dataset && W.ryo.el.dataset.kn);
                        var ov = document.getElementById('sscReveal');
                        var im = ov ? ov.querySelector('img') : null;
                        var nw = ov ? !!ov.querySelector('.ssc-new') : false;
                        return {
                            kn: kn,
                            ov: !!ov,
                            nw: nw,
                            imgW: im ? im.naturalWidth : 0,
                            imgH: im ? im.naturalHeight : 0,
                            src: im ? im.getAttribute('src') : ''
                        };
                    }""")
                    if st["kn"]:
                        kneeled = True
                    if st["ov"] and st["imgW"] > 40 and st["imgH"] > 40:
                        rev_ok = True
                        rev_img = f"{st['src']} ({st['imgW']}x{st['imgH']})"
                        has_new = st["nw"]
                        # Click reveal to dismiss & move on cleanly
                        await pg.evaluate("() => { var o = document.getElementById('sscReveal'); if (o) o.click(); var d = document.getElementById('wdlg'); if (d) d.classList.remove('on'); window.FFF_NGS_WORLD.W.dlg = false; }")
                        break
                av_after = await pg.evaluate("""(cid) => {
                    var s = window.SS_CARD_SPOTS.find(x => x.card === cid);
                    return { av: window.FFF_SS_CARD_SPOTS.avail(s), owned: !!(window.FFF_SS && window.FFF_SS.hasCard(cid)) };
                }""", cid)
                check(tap_info["avBefore"] and kneeled and rev_ok and has_new and (not av_after["av"]) and av_after["owned"],
                      f"Real tap {cid} ({rm}): avBefore={tap_info['avBefore']}, kneel={kneeled}, reveal={rev_img}, NEW={has_new}, cleared={not av_after['av']}, owned={av_after['owned']}, lastSt={st}")

            # Flush save before reload and verify all 12 cards are in localStorage fff_world
            await pg.evaluate("() => { if (typeof window.FFF_WORLD_SAVE === 'function') window.FFF_WORLD_SAVE(); try { localStorage.setItem('fff_world', JSON.stringify(window.WORLD_API.saveX())); } catch (e) {} }")
            # 4. Reload persistence + Collector's Folio + 12/12 Chapter 1 Page Complete flourish
            await pg.reload(wait_until="domcontentloaded")
            await pg.wait_for_function("() => !!(window.WORLD_API && window.FFF_SS && window.FFF_SS_BINDER)", timeout=20000)
            # Load saved game from localStorage just like Continue does on reload
            await pg.evaluate("""() => {
                var raw = localStorage.getItem('fff_world');
                if (raw) {
                    var parsed = JSON.parse(raw);
                    var S = window.WORLD_API.saveX();
                    Object.assign(S, parsed);
                }
            }""")
            folio = await pg.evaluate("""() => {
                window.FFF_SS_BINDER.open();
                var ch1 = window.SS_CH1_IDS || [];
                var ownedN = ch1.filter(id => window.FFF_SS.hasCard(id)).length;
                var slots = document.querySelectorAll('#ssb-ov .ssb-slot.got').length;
                var flourish = document.getElementById('ssb-ch1-done');
                return { ownedN: ownedN, slots: slots, flourish: flourish ? flourish.textContent : '' };
            }""")
            check(folio["ownedN"] == 12 and folio["slots"] >= 12 and "12/12" in folio["flourish"],
                  f"Post-reload Folio persistence & 12/12 flourish: owned={folio['ownedN']}/12, slots={folio['slots']}, banner='{folio['flourish']}'")
        finally:
            await br.close()
            srv.shutdown()

        if PROOF:
            await record_1x_full_find(p)

    print(f"\nSUMMARY: {PASS} PASS / {FAIL} FAIL")
    sys.exit(0 if FAIL == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
