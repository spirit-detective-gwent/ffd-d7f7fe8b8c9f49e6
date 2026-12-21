#!/usr/bin/env python3
"""GG-290 verification suite:
1. 60 Retina 720x960 Collector's Folio cards
2. Keyed transparent 864x1152 Ryo & Aoi poses wired into Equipment & Player dollArt
3. Gold-standard Ch1 -> Ch2 Ban rain-window cinematic + ~3s train bridge + Central Station Plaza
   tension arc + CHAPTER TWO / KITSUNE-CHŪŌ title slam + Direct Ch2 start
   (enforcing exact-count ===1/===0, no_sprite_sliding, no_early_despawn_before_fade, 0 console errors)
4. Crafting Ingredients SAVE.cfNewIng seen-state clearing
5. Captures 390x844 contact sheet (review/retina_and_ch2_intro_review.png)
   and 1x uninterrupted walkthrough MP4 (review/ch2_ban_intro_walkthrough.mp4).
"""
import asyncio
import http.server
import json
import os
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from io import BytesIO
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "scene_check"))
from sclib import J, skipall, HUSH

HTML_PATH = os.path.join(ROOT, "index.html")
CARDS_DIR = os.path.join(ROOT, "assets", "collector-cards")
POSES_DIR = os.path.join(ROOT, "assets", "menu-poses")
CH2_INTRO_DIR = os.path.join(ROOT, "assets", "ch2-intro")
REVIEW_DIR = os.path.join(ROOT, "review")
SHEET_PATH = os.path.join(REVIEW_DIR, "retina_and_ch2_intro_review.png")
MP4_PATH = os.path.join(REVIEW_DIR, "ch2_ban_intro_walkthrough.mp4")

results = []


def check(cond, name, detail=""):
    results.append((bool(cond), name, str(detail)))
    tag = "PASS" if cond else "FAIL"
    print(f"[{tag}] {name} -- {detail}", flush=True)


def run_static_checks():
    html = open(HTML_PATH, "r", encoding="utf-8").read()

    # 1. 60 Retina 720x960 Collector's Folio WebPs
    bad_cards = []
    for i in range(1, 61):
        p = os.path.join(CARDS_DIR, f"card_{i:02d}.webp")
        if not os.path.isfile(p):
            bad_cards.append(f"card_{i:02d}:missing")
            continue
        with Image.open(p) as im:
            if im.size != (720, 960) or im.format != "WEBP":
                bad_cards.append(f"card_{i:02d}:{im.size}/{im.format}")
    check(len(bad_cards) == 0, "static_60_retina_720x960_collector_cards",
          "60/60 720x960 WebPs" if not bad_cards else str(bad_cards[:5]))

    # 2. Keyed transparent 864x1152 Ryo & Aoi poses
    pose_info = {}
    pose_ok = True
    for who in ("ryo", "aoi"):
        p = os.path.join(POSES_DIR, f"{who}_equip_fullbody.webp")
        if not os.path.isfile(p):
            pose_ok = False
            pose_info[who] = "missing"
            continue
        with Image.open(p) as im:
            rgba = im.convert("RGBA")
            w, h = rgba.size
            alpha = list(rgba.getchannel("A").get_flattened_data())
            trans_pct = sum(1 for a in alpha if a == 0) * 100.0 / len(alpha)
            opaque_pct = sum(1 for a in alpha if a >= 250) * 100.0 / len(alpha)
            corners = [rgba.getpixel((2, 2))[3], rgba.getpixel((w - 3, 2))[3],
                       rgba.getpixel((2, h - 3))[3], rgba.getpixel((w - 3, h - 3))[3]]
            ok_one = (w, h) == (864, 1152) and trans_pct >= 65.0 and opaque_pct >= 15.0 and all(c == 0 for c in corners)
            if not ok_one:
                pose_ok = False
            pose_info[who] = f"{w}x{h} trans={trans_pct:.1f}% opaque={opaque_pct:.1f}% corners={corners}"
    check(pose_ok, "static_transparent_864x1152_menu_poses", pose_info)

    # 3. Ban rain-window 720x1280 assets
    ban_info = {}
    ban_ok = True
    for fn in ("ban_train_window_base.webp", "ban_train_window_reflections.webp", "ch2_train_tunnel_backdrop.webp"):
        p = os.path.join(CH2_INTRO_DIR, fn)
        if not os.path.isfile(p):
            ban_ok = False
            ban_info[fn] = "missing"
            continue
        with Image.open(p) as im:
            if im.size != (720, 1280):
                ban_ok = False
            ban_info[fn] = f"{im.size}/{im.format}"
    check(ban_ok, "static_ban_rain_window_720x1280_assets", ban_info)

    # 4. Wiring in index.html
    check(
        "assets/menu-poses/" in html and "ryo_equip_fullbody.webp" in html and "aoi_equip_fullbody.webp" in html,
        "static_dollart_wired_to_transparent_poses",
        "dollArt points to assets/menu-poses/{ryo,aoi}_equip_fullbody.webp"
    )
    check(
        "GG290_CH2_INTRO_BEGIN" in html and "root.FFF_CH2_INTRO" in html and "KITSUNE-CH\u016a\u014c" in html,
        "static_ch2_intro_module_and_macrons",
        "FFF_CH2_INTRO present with Kitsune-Chūō macrons"
    )
    check(
        "SAVE.cfNewIng[m[0]] = 0;" in html,
        "static_crafting_ingredients_seen_clearing",
        "SAVE.cfNewIng marks owned ingredients seen on open"
    )
    check(
        'window.FFF_BUILD="v672"' in html,
        "static_fff_build_untouched",
        'window.FFF_BUILD="v672" untouched'
    )


def start_server():
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=ROOT, **kwargs)
        def log_message(self, format, *args):
            pass
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def stitch_contact_sheet(panels, out_path):
    tw, th = 260, 563
    hdr = 34
    pad = 14
    cols, rows = 3, 3
    W = pad + cols * (tw + pad)
    H = pad + rows * (th + hdr + pad)
    sheet = Image.new("RGB", (W, H), (18, 16, 14))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, img) in enumerate(panels[:9]):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + hdr + pad)
        draw.rectangle([x - 1, y - 1, x + tw + 1, y + hdr + th + 1], outline=(140, 115, 80), width=1)
        draw.rectangle([x, y, x + tw, y + hdr], fill=(29, 26, 22))
        draw.text((x + 8, y + 10), f"{idx + 1}. {label}", fill=(230, 211, 173))
        tile = img.convert("RGB").resize((tw, th), Image.LANCZOS)
        sheet.paste(tile, (x, y + hdr))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    sheet.save(out_path)


async def run_live(port):
    os.makedirs(REVIEW_DIR, exist_ok=True)
    url = f"http://127.0.0.1:{port}/index.html"
    console_errors = []
    page_errors = []
    not_found_urls = []
    panels = []

    _raw_html = open(HTML_PATH, encoding="utf-8").read()
    _needle = "var W = { guards: [], paused: false"
    _hooked = _raw_html.replace(_needle, "root.__ev=function(s){return eval(s)};" + _needle, 1)
    async def _rt(route): await route.fulfill(body=_hooked, content_type="text/html")

    async def snap(pg, label):
        raw = await pg.screenshot(type="png")
        panels.append((label, Image.open(BytesIO(raw)).copy()))

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        # ---- PART A: Retina Binder, Transparent Poses, Crafting Ingredients New Dots, Direct Ch2 Start ----
        ctx = await browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.route("**/index.html**", _rt)
        pg.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: page_errors.append(str(e)))
        pg.on("response", lambda r: not_found_urls.append(r.url) if r.status == 404 else None)
        await pg.goto(url, wait_until="networkidle")
        await pg.wait_for_timeout(500)

        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(900)
        await skipall(pg)
        await J(pg, HUSH)
        await J(pg, "root.FFF_NO_TUT=1; W._c2SkipCine=1; root.FFF_SKIP_C2_TRANS=1; 1")
        await pg.evaluate("WORLD_API.c2Begin(true)")
        await pg.wait_for_timeout(1200)
        await skipall(pg, 10)
        await J(pg, HUSH)

        await pg.evaluate("""() => {
            if (window.FFF_SS && window.FFF_SS.giveCard) {
                for (var i = 1; i <= 60; i++) {
                    window.FFF_SS.giveCard('ss_' + (i < 10 ? '0' + i : '' + i), true);
                }
            }
        }""")
        await J(pg, """(function(){
            SAVE.chapter = 2; SAVE.ch1 = 1; SAVE.gouki = 1; SAVE.intro = 1;
            var h = (typeof herbS === 'function') ? herbS() : (SAVE.herbs = SAVE.herbs || {});
            h.leaf = 4; h.ginger = 2; h.gauze = 3; h.tape = 2;
            delete SAVE.cfNewIng;
            W.cut = false; W.dlg = false; W.busy = false; W.fading = false; W.scr = 0;
            save();
            return 1;
        })()""")
        await pg.wait_for_timeout(250)

        # 1. Retina Card Binder & Card #01 Dossier
        await pg.evaluate("() => window.FFF_SS_BINDER.open({ from: 'menu' })")
        await pg.wait_for_timeout(600)
        binder_info = await pg.evaluate("""async () => {
            var ov = document.getElementById('ssb-ov');
            var imgs = ov ? [].slice.call(ov.querySelectorAll('img.ssb-webp')) : [];
            imgs.forEach(function(im) { im.loading = 'eager'; });
            await Promise.all(imgs.map(function(im) {
                if (im.complete) return Promise.resolve();
                return new Promise(function(res) { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); setTimeout(res, 2500); });
            }));
            var loaded = imgs.filter(function (i) { return i.complete && i.naturalWidth === 720 && i.naturalHeight === 960; });
            var first = imgs[0];
            var cs = first ? getComputedStyle(first) : null;
            return { total: imgs.length, retinaLoaded: loaded.length, objPos: cs ? cs.objectPosition : '', aspect: cs ? cs.aspectRatio : '' };
        }""")
        check(binder_info["total"] == 60 and binder_info["retinaLoaded"] == 60 and binder_info["objPos"] == "50% 0%",
              "live_retina_binder_60_cards_720x960", binder_info)
        await snap(pg, "Retina Card Binder")

        await pg.click('#ssb-ov .ssb-slot[data-id="ss_01"]')
        await pg.wait_for_timeout(500)
        modal_info = await pg.evaluate("""() => {
            var mo = document.getElementById('ssb-mo');
            var im = mo && mo.querySelector('img.ssm-webp');
            return { open: !!mo, loaded: !!(im && im.complete), natW: im ? im.naturalWidth : 0, natH: im ? im.naturalHeight : 0 };
        }""")
        check(modal_info["open"] and modal_info["natW"] == 720 and modal_info["natH"] == 960,
              "live_retina_card_01_dossier_modal", modal_info)
        await snap(pg, "Card #01 Dossier (720x960)")
        await pg.evaluate("() => { window.FFF_SS_BINDER.closeCard(); window.FFF_SS_BINDER.close(); }")
        await pg.wait_for_timeout(200)

        # 2. Equipment (Ryo & Aoi) + Player (Ryo & Aoi) Transparent Full-Body Poses
        await pg.evaluate("() => window.FFF_FOLIO.open('equip')")
        await pg.wait_for_timeout(450)
        await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Ryo/.test(x.innerText); }); if (b) b.click(); }""")
        await pg.wait_for_timeout(400)
        eq_ryo = await pg.evaluate("""() => {
            var d = document.querySelector('#wpause .doll-art');
            var bg = d ? getComputedStyle(d).backgroundImage : '';
            var st = document.querySelector('#wpause .doll-stage');
            var sr = st ? st.getBoundingClientRect() : null;
            var slots = document.querySelectorAll('#wpause .dslot').length;
            return { hasRyoPose: bg.indexOf('ryo_equip_fullbody.webp') >= 0, stageH: sr ? Math.round(sr.height) : 0, slots: slots };
        }""")
        check(eq_ryo["hasRyoPose"] and eq_ryo["slots"] == 3, "live_equip_ryo_transparent_pose", eq_ryo)
        await snap(pg, "Equipment (Ryo Pose)")

        await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Aoi/.test(x.innerText); }); if (b) b.click(); }""")
        await pg.wait_for_timeout(400)
        eq_aoi = await pg.evaluate("""() => {
            var d = document.querySelector('#wpause .doll-art');
            var bg = d ? getComputedStyle(d).backgroundImage : '';
            return { hasAoiPose: bg.indexOf('aoi_equip_fullbody.webp') >= 0 };
        }""")
        check(eq_aoi["hasAoiPose"], "live_equip_aoi_transparent_pose", eq_aoi)
        await snap(pg, "Equipment (Aoi Pose)")

        # Player screen (Ryo & Aoi)
        await pg.evaluate("() => window.FFF_FOLIO.open('player')")
        await pg.wait_for_timeout(350)
        await pg.click('#wpause .ph-switch button[data-ch="ryo"]')
        await pg.wait_for_timeout(400)
        pl_ryo = await pg.evaluate("""() => {
            var im = document.querySelector('#wpause .cf-player-pose img, #wpause .mx-hero img');
            return { src: im ? im.getAttribute('src') : '', loaded: !!(im && im.complete && im.naturalWidth === 864), nat: im ? [im.naturalWidth, im.naturalHeight] : [0, 0] };
        }""")
        check(pl_ryo["loaded"] and "ryo_equip_fullbody.webp" in pl_ryo["src"], "live_player_ryo_transparent_pose", pl_ryo)
        await snap(pg, "Player (Ryo Pose)")

        await pg.click('#wpause .ph-switch button[data-ch="aoi"]')
        await pg.wait_for_timeout(350)
        pl_aoi = await pg.evaluate("""() => {
            var im = document.querySelector('#wpause .cf-player-pose img, #wpause .mx-hero img');
            return { src: im ? im.getAttribute('src') : '', loaded: !!(im && im.complete && im.naturalWidth === 864), nat: im ? [im.naturalWidth, im.naturalHeight] : [0, 0] };
        }""")
        check(pl_aoi["loaded"] and "aoi_equip_fullbody.webp" in pl_aoi["src"], "live_player_aoi_transparent_pose", pl_aoi)

        # 3. Upgrade 4: Crafting Ingredients SAVE.cfNewIng seen-state clearing
        await pg.evaluate("() => window.FFF_FOLIO.open('bag')")
        await pg.wait_for_timeout(350)
        await pg.click('#wpause .ph-tabs button[data-s="ing"]')
        await pg.wait_for_timeout(350)
        ing_first_dots = await pg.evaluate("() => document.querySelectorAll('#wpause .cf-new-dot').length")
        ing_seen_raw = await J(pg, "Object.assign({}, SAVE.cfNewIng || {})")
        ing_seen_map = ing_seen_raw if isinstance(ing_seen_raw, dict) else (json.loads(ing_seen_raw) if isinstance(ing_seen_raw, str) and ing_seen_raw.startswith("{") else {})
        await pg.click('#wpause .ph-tabs button[data-s="heal"]')
        await pg.wait_for_timeout(200)
        await pg.click('#wpause .ph-tabs button[data-s="ing"]')
        await pg.wait_for_timeout(300)
        ing_second_dots = await pg.evaluate("() => document.querySelectorAll('#wpause .cf-new-dot').length")
        check(
            ing_first_dots >= 1
            and len(ing_seen_map) >= 4
            and all(v == 0 for v in ing_seen_map.values())
            and ing_second_dots == 0,
            "live_crafting_ingredients_cfNewIng_clears_after_viewing",
            {"firstDots": ing_first_dots, "seenMap": ing_seen_map, "secondDots": ing_second_dots}
        )

        # 4. Direct Ch2 Start (opens directly at Central Station Plaza doors opening)
        await pg.evaluate("() => { var b = document.querySelector('#wpause [data-a=close], #wpause .ph-x'); if (b) b.click(); }")
        await J(pg, "root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; 1")
        await pg.wait_for_timeout(150)
        await pg.evaluate("WORLD_API.c2Begin(true)")
        await pg.wait_for_timeout(320)
        direct_during = await pg.evaluate("() => window.FFF_CH2_INTRO.state()")
        await pg.wait_for_timeout(850)
        direct_after = await pg.evaluate("() => window.FFF_CH2_INTRO.state()")
        direct_ch = int(await J(pg, "SAVE.chapter"))
        check(
            direct_during["bridgeShown"] >= 1
            and direct_during["phase"] == "direct_doors"
            and direct_after["bridgeCount"] == 0
            and direct_after["wchapCount"] == 0
            and direct_ch == 2,
            "live_direct_ch2_start_opens_at_station_doors",
            {"during": direct_during, "after": direct_after, "ch": direct_ch}
        )
        await ctx.close()

        # ---- PART B: Full Uninterrupted 1x Walkthrough MP4 ----
        vid_tmp = tempfile.mkdtemp(prefix="gg290_vid_")
        vctx = await browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=2,
            has_touch=True,
            is_mobile=True,
            record_video_dir=vid_tmp,
            record_video_size={"width": 390, "height": 844},
        )
        vpg = await vctx.new_page()
        await vpg.route("**/index.html**", _rt)
        vpg.on("console", lambda m: console_errors.append("vid:" + m.text) if m.type == "error" else None)
        vpg.on("pageerror", lambda e: page_errors.append("vid:" + str(e)))
        vpg.on("response", lambda r: not_found_urls.append("vid:" + r.url) if r.status == 404 else None)
        await vpg.goto(url, wait_until="networkidle")
        await vpg.wait_for_timeout(400)

        await vpg.evaluate("WORLD_API.enter(true)")
        await vpg.wait_for_timeout(900)
        await skipall(vpg)
        await J(vpg, """(function(){
            root.FFF_NO_TUT = 1;
            root.FFF_SKIP_C2_TRANS = 0;
            root.FFF_SKIP_C2_CINE = 0;
            W._c2SkipCine = 0;
            SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.gouki = 1; SAVE.intro = 1;
            if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive = 0;
            W.cut = false; W.dlg = false; W.busy = false;
            W.ch2IntroArc = 1;
            if (typeof sotaChaseMusic === 'function') sotaChaseMusic();
            else if (typeof AU !== 'undefined' && AU.music) AU.music('ch1_chase');
            if (root.AUDIO && root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('c2complex');
            return 1;
        })()""")
        await vpg.wait_for_timeout(350)

        # Kick off Ban rain-window shot -> ~3s Train Bridge -> Central Station Plaza -> STG.arrive -> Title Slam -> Live Control
        await J(vpg, """(function(){
            root.FFF_CH2_INTRO.playBanWindow(document.body, { kind: 'smirk' }, function () {
                root.FFF_CH2_INTRO.transitionFromCh1(typeof sotaShrineOff === 'function' ? sotaShrineOff : null);
            });
            return 1;
        })()""")

        await vpg.wait_for_timeout(1300)
        ban_st = await vpg.evaluate("""() => {
            var st = window.FFF_CH2_INTRO.state();
            var cv = document.querySelector('#ch2BanWin canvas');
            return { st: st, cvW: cv ? cv.width : 0, cvH: cv ? cv.height : 0, dprOk: cv ? cv.width <= (window.innerWidth * 2 + 4) : false };
        }""")
        check(ban_st["st"]["banWinCount"] == 1 and ban_st["dprOk"] and ban_st["st"]["wchapCount"] == 0,
              "live_ban_rain_window_shot_active_and_dpr_capped", ban_st)
        await snap(vpg, "Ban Rain-Window Shot")

        await vpg.wait_for_timeout(2450)
        bridge_st = await vpg.evaluate("() => window.FFF_CH2_INTRO.state()")
        check(bridge_st["bridgeCount"] == 1 and bridge_st["despawnAtOpaqueBlack"] == 1 and bridge_st["tunnelLoaded"] and bridge_st["wchapCount"] == 0,
              "live_train_bridge_active_and_no_early_despawn_before_fade", bridge_st)
        await snap(vpg, "Neon Tunnel Train Bridge")

        await vpg.wait_for_function("() => window.FFF_CH2_INTRO.state().phase === 'plaza_arrival'", timeout=8000)
        await vpg.wait_for_timeout(500)

        slide_violations = []
        silence_observed = False
        shove_snapped = False
        title_slam_seen = False
        title_slam_snapped = False
        prev_pos = {}

        t_start = time.time()
        while time.time() - t_start < 65.0:
            raw_info = await J(vpg, """JSON.stringify((function(){
                var st = root.FFF_CH2_INTRO.state();
                var dlg = document.getElementById('wdlg');
                var dlgOn = !!(dlg && dlg.classList.contains('on'));
                var dlgTxt = dlgOn ? (dlg.innerText || '').trim() : '';
                var ryo = W && W.ryo ? { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), moving: !!(W.ryo.v || W.ryo.loop || (W.c2a && W.c2a.some(function(a){return a.s===W.ryo;}))), bg: W.ryo.el ? W.ryo.el.style.backgroundPosition : '' } : null;
                var aoi = W && W.aoi ? { x: Math.round(W.aoi.x), y: Math.round(W.aoi.y), moving: !!(W.aoi.v || W.aoi.loop || (W.c2a && W.c2a.some(function(a){return a.s===W.aoi;}))), bg: W.aoi.el ? W.aoi.el.style.backgroundPosition : '' } : null;
                return {
                    st: st, dlgOn: dlgOn, dlgTxt: dlgTxt.slice(0, 140),
                    cut: !!(W && W.cut), wdlg: !!(W && W.dlg),
                    ch: SAVE.chapter, ryo: ryo, aoi: aoi
                };
            })())""")
            info = raw_info if isinstance(raw_info, dict) else json.loads(raw_info)
            st_cur = info["st"]

            if ("barely evening" in info["dlgTxt"] or "Ryo. Listen." in info["dlgTxt"]) and st_cur.get("curMusic") is None:
                silence_observed = True

            if not shove_snapped and ("Wrong street, schoolboy" in info["dlgTxt"] or "lazy shove" in info["dlgTxt"] or "One flat hand" in info["dlgTxt"]):
                await snap(vpg, "Central Station Plaza & Shove")
                shove_snapped = True

            if st_cur["phase"] == "title_slam" and st_cur["letterboxCount"] == 1 and st_cur["titleSlamCount"] == 1:
                title_slam_seen = True
                if not title_slam_snapped:
                    await vpg.wait_for_timeout(500)
                    await snap(vpg, "CHAPTER TWO / KITSUNE-CHŪŌ")
                    title_slam_snapped = True

            for who in ("ryo", "aoi"):
                sp = info[who]
                if sp and who in prev_pos:
                    dx = abs(sp["x"] - prev_pos[who]["x"])
                    dy = abs(sp["y"] - prev_pos[who]["y"])
                    if (dx + dy) > 16 and not sp["moving"] and sp["bg"] == prev_pos[who]["bg"]:
                        slide_violations.append(f"{who}: moved {dx+dy}px static bg={sp['bg']}")
                if sp:
                    prev_pos[who] = sp

            if st_cur["phase"] == "live_control" and not info["cut"] and not info["wdlg"]:
                break

            if info["dlgOn"]:
                await vpg.mouse.click(195, 760)
                await vpg.wait_for_timeout(420)
            else:
                await vpg.wait_for_timeout(150)

        await vpg.wait_for_timeout(600)
        final_st = await J(vpg, """({
            st: root.FFF_CH2_INTRO.state(),
            cut: !!(W && W.cut),
            dlg: !!(W && W.dlg),
            chapter: SAVE.chapter,
            ch1Done: SAVE.ch1
        })""")

        check(silence_observed, "live_sharp_silence_on_aoi_barely_evening", f"silence_observed={silence_observed}")
        check(len(slide_violations) == 0, "live_no_sprite_sliding_during_arrival",
              "0 slide violations" if not slide_violations else str(slide_violations[:5]))
        check(title_slam_seen, "live_title_slam_letterbox_and_kitsune_chuo_shown", f"title_slam_seen={title_slam_seen}")
        check(
            final_st["st"]["phase"] == "live_control"
            and not final_st["cut"] and not final_st["dlg"]
            and final_st["st"]["letterboxCount"] == 0
            and final_st["st"]["titleSlamCount"] == 0
            and final_st["st"]["banWinCount"] == 0
            and final_st["st"]["bridgeCount"] == 0
            and final_st["st"]["wchapCount"] == 0
            and final_st["chapter"] == 2
            and final_st["st"].get("curMusic") == "c2complex",
            "live_exact_counts_zero_leftovers_and_immediate_live_control",
            final_st
        )

        vid_path = await vpg.video.path()
        await vctx.close()
        await browser.close()

        subprocess.run(
            ["ffmpeg", "-y", "-i", vid_path, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-crf", "23", MP4_PATH],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        shutil.rmtree(vid_tmp, ignore_errors=True)
        mp4_sz = os.path.getsize(MP4_PATH) if os.path.isfile(MP4_PATH) else 0
        dur = ""
        try:
            dur = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", MP4_PATH], text=True).strip()
        except Exception:
            pass
        check(mp4_sz > 50000, "live_walkthrough_mp4_recorded", f"{MP4_PATH} ({mp4_sz} bytes, {dur}s)")

    check(len(console_errors) == 0 and len(page_errors) == 0, "live_zero_console_and_page_errors",
          f"console={len(console_errors)} page={len(page_errors)} 404s={not_found_urls[:5]} errs={console_errors[:3]} {page_errors[:2]}")

    if len(panels) >= 9:
        stitch_contact_sheet(panels, SHEET_PATH)
        check(os.path.isfile(SHEET_PATH), "contact_sheet_generated", f"{SHEET_PATH} ({len(panels)} panels)")
    else:
        check(False, "contact_sheet_generated", f"only {len(panels)} panels captured: {[x[0] for x in panels]}")


def main():
    run_static_checks()
    httpd, port = start_server()
    try:
        asyncio.run(run_live(port))
    finally:
        httpd.shutdown()
    pas = sum(1 for ok, _, _ in results if ok)
    fai = sum(1 for ok, _, _ in results if not ok)
    print(f"SUMMARY: {pas} PASS, {fai} FAIL", flush=True)
    sys.exit(0 if fai == 0 else 1)


if __name__ == "__main__":
    main()
