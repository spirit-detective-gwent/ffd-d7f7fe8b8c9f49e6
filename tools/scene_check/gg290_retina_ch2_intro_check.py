#!/usr/bin/env python3
"""GG-290 verification suite:
1. 60 Retina 720x960 Collector's Folio cards
2. Keyed transparent 864x1152 Ryo & Aoi poses wired into Equipment & Player dollArt
3. Gold-standard Ch1 -> Ch2 Ban rain-window cinematic + ~3s train bridge + Central Station Plaza
   tension arc + CHAPTER TWO / FALL THREE, BURN FOUR title slam + Direct Ch2 start
   (enforcing exact-count ===1/===0, no_sprite_sliding, no_early_despawn_before_fade, 0 console errors)
4. Crafting Ingredients SAVE.cfNewIng seen-state clearing
5. Captures 390x844 contact sheet (review/retina_and_ch2_intro_review.png)
   and 1x uninterrupted walkthrough MP4 (review/ch2_ban_intro_walkthrough.mp4).
"""
import re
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
from PIL import Image, ImageDraw, ImageFont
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
BINDER_2X_PATH = os.path.join(REVIEW_DIR, "binder_retina_2x.png")
DOSSIER_2X_PATH = os.path.join(REVIEW_DIR, "dossier_card01_retina_2x.png")

results = []



def gg291_version_rule(src, base):
    """GG-291 review 7972960729: title .vtag, #ver and window.FFF_BUILD show the same version, and it is >= origin/main (never lower)."""
    import re as _re
    def _b(s):
        m = _re.search(r'window\.FFF_BUILD\s*=\s*["\']([^"\']+)', s or ''); return m.group(1) if m else None
    def _tag(s):
        m = _re.search(r'class="vtag"[^>]*>\s*([^<\s]+)\s*<', s or ''); return m.group(1) if m else None
    def _ver(s):
        m = _re.search(r"\$\('#ver'\)\.textContent\s*=\s*'([^']+)'", s or ''); return m.group(1) if m else None
    def _digits(v):
        return ''.join(ch for ch in (v or '') if ch.isdigit())
    def _tup(v):
        d = _digits(v)
        if len(d) == 3: return tuple(int(c) for c in d)
        if len(d) == 4: return (int(d[0]), int(d[1]), int(d[2:]))
        return tuple(int(c) for c in d) if d else None
    b, t, v = _b(src), _tag(src), _ver(src)
    same = bool(b and t and v) and _digits(b) == _digits(t) == _digits(v)
    mb = _b(base) if base else None
    ge = True if not mb else (bool(_tup(b)) and _tup(b) >= _tup(mb))
    return bool(same and ge), {"FFF_BUILD": b, "title_vtag": t, "ver": v, "main_FFF_BUILD": mb, "same": same, "notLowerThanMain": ge}


def info(cond, name, detail=""):
    # reported only: this walkthrough starts at Ban's window without the chase, so it cannot judge the chase music (see gg290_chase_music_check.py)
    print(f"[INFO {'OK' if cond else 'DIFF'}] {name} -- {detail}", flush=True)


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
    # GG-290 QC Fix #3: dollArt keeps outfit-aware art for non-default outfits
    m_doll = re.search(r"function dollArt\(ch\) \{(.*?)\n\}", html, re.S)
    doll_src = m_doll.group(1) if m_doll else ""
    check("if (of) {" in doll_src and "cb_' + ch + '_' + of" in doll_src and doll_src.index("if (of) {") < doll_src.index("menu-poses/"),
          "static_dollart_outfit_branch_before_default_retina_pose", "non-default outfit returns outfit art; default falls through to Retina pose")
    # GG-290 QC Fix #4: wall punch plays only sfxCrack; shove plays only sfxThud
    m_imp = re.search(r"function impact\(\) \{ if \(hit\+\+\) return;(.*?)fx\('ch2sHit'", html, re.S)
    imp = m_imp.group(1) if m_imp else "MISSING"
    m_kb = re.search(r"function shoveKnockback\(r, from, done\) \{(.*?)ev\('world:c2intro:shove:knockback'\)", html, re.S)
    kb_src = m_kb.group(1) if m_kb else "MISSING"
    m_shove = re.search(r"function shove\(go\) \{(.*?)shoveKnockback", html, re.S)
    shove_src = m_shove.group(1) if m_shove else ""
    check("sfxCrack" in imp and "sfx('fist'" not in imp and "sfx('hit'" not in imp
          and "sfx('" not in kb_src and shove_src.count("sfxThud()") == 1,
          "static_single_shove_thud_and_single_wall_punch_crack",
          {"impact": imp.strip()[:160], "knockbackLegacySfx": "sfx('" in kb_src, "shoveThuds": shove_src.count("sfxThud()")})
    # GG-290 QC: skipping the old boarding card in mbEnd still pays + saves Essence
    m_mb = re.search(r"function mbEnd\(B, grade\) \{.*?\n\}\n", html, re.S)
    mb = m_mb.group(0) if m_mb else ""
    ess_paid = "SAVE.ess = (SAVE.ess | 0) + n" in mb
    fin_saves = re.search(r"var fin = function \(\) \{ save\(\);", mb) is not None
    skip_calls_fin = "if (root.FFF_CH2_INTRO) { fin(); return; }" in mb
    check(ess_paid and fin_saves and skip_calls_fin and mb.index("SAVE.ess = (SAVE.ess | 0) + n") < mb.index("var fin = function"),
          "static_mbEnd_skip_boarding_card_still_saves_essence",
          {"essencePaid": ess_paid, "finCallsSave": fin_saves, "skipPathCallsFin": skip_calls_fin})
    check("function predecodeC2()" in html and "if (name === 'c2complex') predecodeC2();" in html and "A.c2pre && A.mbuf.c2complex" in html,
          "static_c2complex_background_predecode_wired", "predecodeC2 fetch+decodeAudioData hooked into preloadMusic and pinned in musKeep")

    try:
        import subprocess as _sp
        _base290 = _sp.run(["git", "show", "origin/main:index.html"], capture_output=True, text=True, timeout=60).stdout
    except Exception:
        _base290 = ""
    _ok290, _info290 = gg291_version_rule(html, _base290)
    check(
        _ok290,
        "static_version_same_everywhere_and_not_below_main",
        _info290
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
    cap_font_path = None
    for fp in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.isfile(fp):
            cap_font_path = fp
            break

    def fit_caption(text):
        # GGD-477: shrink each caption's font until the measured text fits the panel width (8px left inset, 6px right margin)
        size = 15
        if not cap_font_path:
            return None
        f = ImageFont.truetype(cap_font_path, size)
        while size > 8:
            bb = f.getbbox(text)
            if bb[2] - min(0, bb[0]) <= tw - 8 - 6:
                break
            size -= 1
            f = ImageFont.truetype(cap_font_path, size)
        return f
    for idx, (label, img) in enumerate(panels[:9]):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + hdr + pad)
        draw.rectangle([x - 1, y - 1, x + tw + 1, y + hdr + th + 1], outline=(140, 115, 80), width=1)
        draw.rectangle([x, y, x + tw, y + hdr], fill=(29, 26, 22))
        cap_text = f"{idx + 1}. {label}"
        draw.text((x + 8, y + 9), cap_text, fill=(230, 211, 173), font=fit_caption(cap_text))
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

        # Hotfix #1A: Binder realm banner strictly above <img> on all 60 cards + header zero overlap at 390x844
        binder_geom = await pg.evaluate("""() => {
            var ov = document.getElementById('ssb-ov');
            var cards = [].slice.call(ov.querySelectorAll('.ssb-card'));
            var badBanner = [], badRatio = [];
            cards.forEach(function (c, i) {
                var rh = c.querySelector('.ssb-rh'), im = c.querySelector('img.ssb-webp');
                if (!rh || !im) return;
                var rr = rh.getBoundingClientRect(), ir = im.getBoundingClientRect();
                if (rr.bottom > ir.top + 0.5) badBanner.push({ i: i + 1, rhB: +rr.bottom.toFixed(1), imT: +ir.top.toFixed(1) });
                var ratio = ir.width / Math.max(1, ir.height);
                if (Math.abs(ratio - 0.75) > 0.03) badRatio.push({ i: i + 1, ratio: +ratio.toFixed(3) });
            });
            var bk = ov.querySelector('.ssb-back').getBoundingClientRect();
            var ttl = ov.querySelector('.ssb-ttl b').getBoundingClientRect();
            var xb = ov.querySelector('.ssb-x').getBoundingClientRect();
            var gapL = +(ttl.left - bk.right).toFixed(1), gapR = +(xb.left - ttl.right).toFixed(1);
            var ttlClip = ov.querySelector('.ssb-ttl b').scrollWidth > ov.querySelector('.ssb-ttl b').clientWidth + 1;
            return { cards: cards.length, badBanner: badBanner.slice(0, 5), badRatio: badRatio.slice(0, 5), gapL: gapL, gapR: gapR, ttlClip: ttlClip };
        }""")
        check(binder_geom["cards"] == 60 and len(binder_geom["badBanner"]) == 0 and len(binder_geom["badRatio"]) == 0
              and binder_geom["gapL"] >= 4 and binder_geom["gapR"] >= 4 and not binder_geom["ttlClip"],
              "live_binder_banner_above_img_zero_head_crop_and_clean_header_390x844", binder_geom)

        await pg.screenshot(path=BINDER_2X_PATH, type="png")
        with Image.open(BINDER_2X_PATH) as bim:
            check(bim.size == (780, 1688), "live_binder_retina_2x_png_780x1688", f"{BINDER_2X_PATH} {bim.size}")
        await snap(pg, "Retina Card Binder")

        await pg.click('#ssb-ov .ssb-slot[data-id="ss_01"]')
        await pg.wait_for_timeout(500)
        modal_info = await pg.evaluate("""() => {
            var mo = document.getElementById('ssb-mo');
            var im = mo && mo.querySelector('img.ssm-webp');
            var art = mo && mo.querySelector('.ssm-art');
            var rh = mo && mo.querySelector('.ssm-rh');
            var lore = mo && mo.querySelector('.ssm-lore');
            var tag = mo && mo.querySelector('.ssm-tag');
            var ir = im ? im.getBoundingClientRect() : null;
            var ar = art ? art.getBoundingClientRect() : null;
            var rhr = rh ? rh.getBoundingClientRect() : null;
            var card = mo && mo.querySelector('.ssm-card');
            var cr = card ? card.getBoundingClientRect() : null;
            var lr = lore ? lore.getBoundingClientRect() : null;
            var tr = tag ? tag.getBoundingClientRect() : null;
            var ratio = ir ? +(ir.width / Math.max(1, ir.height)).toFixed(3) : 0;
            var artInnerW = ar ? +(ar.width - 4).toFixed(1) : 0;
            return {
                open: !!mo, loaded: !!(im && im.complete), natW: im ? im.naturalWidth : 0, natH: im ? im.naturalHeight : 0,
                bannerAboveImg: !!(rhr && ir && rhr.bottom <= ir.top + 0.5),
                ratio: ratio,
                noSidebars: !!(ir && ar && Math.abs(ir.width - artInnerW) <= 2.5),
                loreAboveFooter: !!(lr && tr && lr.bottom <= tr.top + 0.5),
                loreFullyVisible390: !!(lore && lore.scrollHeight <= lore.clientHeight + 2),
                footerVisibleInCard390: !!(tr && cr && tr.bottom <= cr.bottom - 2),
                loreGap: (lr && tr) ? +(tr.top - lr.bottom).toFixed(1) : -99
            };
        }""")
        check(modal_info["open"] and modal_info["natW"] == 720 and modal_info["natH"] == 960
              and modal_info["bannerAboveImg"] and abs(modal_info["ratio"] - 0.75) < 0.03
              and modal_info["noSidebars"] and modal_info["loreAboveFooter"] and modal_info["loreFullyVisible390"] and modal_info["footerVisibleInCard390"],
              "live_retina_card_01_dossier_3to4_zero_sidebars_zero_lore_clip_390x844", modal_info)
        await pg.screenshot(path=DOSSIER_2X_PATH, type="png")
        with Image.open(DOSSIER_2X_PATH) as dim:
            check(dim.size == (780, 1688), "live_dossier_card01_retina_2x_png_780x1688", f"{DOSSIER_2X_PATH} {dim.size}")
        await snap(pg, "Card #01 Dossier (720x960)")

        # Compact phone (375x667) check for both Dossier & Binder header
        await pg.set_viewport_size({"width": 375, "height": 667})
        await pg.wait_for_timeout(200)
        compact_dossier = await pg.evaluate("""() => {
            var mo = document.getElementById('ssb-mo');
            var lore = mo && mo.querySelector('.ssm-lore');
            var tag = mo && mo.querySelector('.ssm-tag');
            var lr = lore ? lore.getBoundingClientRect() : null;
            var tr = tag ? tag.getBoundingClientRect() : null;
            return { loreAboveFooter: !!(lr && tr && lr.bottom <= tr.top + 0.5), loreGap: (lr && tr) ? +(tr.top - lr.bottom).toFixed(1) : -99 };
        }""")
        await pg.evaluate("() => window.FFF_SS_BINDER.closeCard()")
        await pg.wait_for_timeout(150)
        compact_hdr = await pg.evaluate("""() => {
            var ov = document.getElementById('ssb-ov');
            var bk = ov.querySelector('.ssb-back').getBoundingClientRect();
            var ttl = ov.querySelector('.ssb-ttl b').getBoundingClientRect();
            var xb = ov.querySelector('.ssb-x').getBoundingClientRect();
            return { gapL: +(ttl.left - bk.right).toFixed(1), gapR: +(xb.left - ttl.right).toFixed(1) };
        }""")
        check(compact_dossier["loreAboveFooter"] and compact_hdr["gapL"] >= 2 and compact_hdr["gapR"] >= 2,
              "live_binder_header_and_dossier_clean_at_375x667", {"dossier": compact_dossier, "hdr": compact_hdr})
        await pg.set_viewport_size({"width": 390, "height": 844})
        await pg.evaluate("() => window.FFF_SS_BINDER.close()")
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
        # (Player Ryo Pose verified by check above; contact sheet reserves slot for Platform Hurry & Boarding)

        await pg.click('#wpause .ph-switch button[data-ch="aoi"]')
        await pg.wait_for_timeout(350)
        pl_aoi = await pg.evaluate("""() => {
            var im = document.querySelector('#wpause .cf-player-pose img, #wpause .mx-hero img');
            return { src: im ? im.getAttribute('src') : '', loaded: !!(im && im.complete && im.naturalWidth === 864), nat: im ? [im.naturalWidth, im.naturalHeight] : [0, 0] };
        }""")
        check(pl_aoi["loaded"] and "aoi_equip_fullbody.webp" in pl_aoi["src"], "live_player_aoi_transparent_pose", pl_aoi)

        # GG-290 QC Fix #3: dollArt default outfit -> Retina pose; equipped Ch2+ outfit -> outfit art
        outfit_res = await J(pg, """(function(){
            var out = { keys: OF_KEYS.slice(), owned: {} };
            OF_KEYS.forEach(function (k) { out.owned[k] = ofOwned(k); });
            out.slotOpen = ofSlotOpen();
            out.def = { ryo: dollArt('ryo'), aoi: dollArt('aoi') };
            var g = gearS(); out.savedEq = JSON.parse(JSON.stringify(g.eq || {}));
            out.alt = {};
            ['ryo', 'aoi'].forEach(function (ch) {
              out.alt[ch] = {};
              OF_KEYS.forEach(function (k) {
                g.of = g.of || {}; var had = g.of[k]; g.of[k] = 1;
                g.eq[ch] = g.eq[ch] || {}; var prev = g.eq[ch].tm; g.eq[ch].tm = k;
                out.alt[ch][k] = { eq: ofEq(ch), art: dollArt(ch), outfitArt: IMG['cb_' + ch + '_' + k + '_' + (ch === 'aoi' ? 'aoi_blade' : 'ryo_plain')] || null };
                g.eq[ch].tm = prev; if (!had) delete g.of[k];
              });
            });
            g.eq = out.savedEq; delete out.savedEq;
            return out; })()""")
        if isinstance(outfit_res, str): outfit_res = json.loads(outfit_res)
        def_ok = "ryo_equip_fullbody.webp" in outfit_res["def"]["ryo"] and "aoi_equip_fullbody.webp" in outfit_res["def"]["aoi"]
        alt_bad = []
        alt_n = 0
        for ch in ("ryo", "aoi"):
            for k, v in outfit_res["alt"][ch].items():
                if v["eq"] != k:
                    continue
                alt_n += 1
                if "equip_fullbody" in (v["art"] or "") or (v["outfitArt"] and v["art"] != v["outfitArt"]):
                    alt_bad.append(f"{ch}/{k}: {v['art']}")
        check(def_ok and alt_n >= 2 and not alt_bad, "live_dollart_default_retina_pose_and_ch2_outfit_not_overridden",
              {"default": outfit_res["def"], "outfitCases": alt_n, "bad": alt_bad, "sample": {ch: {k: v["art"][-60:] for k, v in outfit_res["alt"][ch].items()} for ch in ("ryo", "aoi")}})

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
        # ---- GGD-477 hotfix C: plaza rush lines on Balanced / Fierce / Strategic ----
        rush = {}
        for pth in ("balanced", "fierce", "strategic"):
            rush[pth] = await J(pg, "(function(){ SAVE.bond = SAVE.bond || {}; var prev = SAVE.bond.path; SAVE.bond.path = '" + pth + "'; var L = root.CH2BAN.arrival0(); SAVE.bond.path = prev;"
                " var idx = -1; for (var i = 0; i < L.length; i++) { if (L[i][0] === 'aoi' && /^Ryo\\. Listen\\./.test(L[i][1])) { idx = i; break; } }"
                " var pre = L.slice(0, idx < 0 ? 0 : idx); var ryo = pre.filter(function (l) { return l[0] === 'ryo'; });"
                " var narr = pre.filter(function (l) { return !l[0]; }).map(function (l) { return String(l[1]).slice(0, 60); });"
                " var after = idx >= 0 ? L.slice(idx) : [];"
                " return { path: '" + pth + "', listenIdx: idx, narratorBefore: narr, plazaNarratorAnywhere: L.some(function (l) { return /train doors hiss shut behind them/.test(String(l[1])); }),"
                "   ryoRush: ryo.map(function (l) { var t = String(l[1]); return { txt: t.replace(/\\{\\/?fast\\}/g, ''), fast: /^\\{fast\\}.*\\{\\/fast\\}$/.test(t), mood: (l[2] && l[2].mood) || null }; }),"
                "   afterFast: after.filter(function (l) { return /\\{fast\\}/.test(String(l[1])) && l[0] === 'ryo' && /Nothing\\. He got lucky/.test(String(l[1])); }).length }; })()")
            if isinstance(rush[pth], str):
                rush[pth] = json.loads(rush[pth])
        rush_ok = all(v.get("path") == p and v.get("listenIdx", -1) >= 0 and not v.get("plazaNarratorAnywhere") and len(v.get("ryoRush", [])) == 2
                      and all(x["fast"] and x["mood"] == "angry" for x in v["ryoRush"]) for p, v in rush.items()) and len({json.dumps(v.get("ryoRush"), ensure_ascii=False) for v in rush.values()}) == 3
        check(rush_ok, "plaza_rush_fast_intense_no_narrator_all_three_paths", rush)

        # ---- GGD-477: Aoi stationary, facing front (dir 0) on a resting frame (2 / 6) through the plaza rush lines and "Ryo. Listen." ----
        aoi_front = {}
        for pth in ("balanced", "fierce", "strategic"):
            actx = await browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            apg = await actx.new_page()
            await apg.route("**/index.html**", _rt)
            await apg.goto(url, wait_until="networkidle")
            await apg.wait_for_timeout(400)
            await apg.evaluate("WORLD_API.enter(true)")
            await apg.wait_for_timeout(900)
            await skipall(apg)
            await J(apg, """(function(){
                root.FFF_NO_TUT = 1; root.FFF_SKIP_C2_TRANS = 0; root.FFF_SKIP_C2_CINE = 0; W._c2SkipCine = 0;
                SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.gouki = 1; SAVE.intro = 1;
                if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive = 0;
                SAVE.bond = SAVE.bond || {}; SAVE.bond.path = '""" + pth + """';
                W.cut = false; W.dlg = false; W.busy = false; W.ch2IntroArc = 1;
                return 1; })()""")
            await apg.evaluate(r"""() => {
                window.__aoiFront = [];
                (function tick() {
                  try {
                    var a = window.__ev('W.aoi'), st = window.FFF_CH2_INTRO ? window.FFF_CH2_INTRO.state() : {};
                    var d = document.querySelector('#wdlg.on .tw');
                    if (a && a.el) window.__aoiFront.push({ t: Math.round(performance.now()), phase: st.phase, x: +a.x.toFixed(2), y: +a.y.toFixed(2),
                      dir: a.dir, fr: a.fr, idle: a.idle | 0, vis: a.el.style.visibility !== 'hidden' && getComputedStyle(a.el).display !== 'none',
                      dlg: d ? d.textContent.replace(/⁠/g, '').trim() : '' });
                  } catch (e) {}
                  requestAnimationFrame(tick);
                })();
            }""")
            await J(apg, """(function(){
                root.FFF_CH2_INTRO.playBanWindow(document.body, { kind: 'smirk' }, function () {
                    root.FFF_CH2_INTRO.transitionFromCh1(typeof sotaShrineOff === 'function' ? sotaShrineOff : null);
                });
                return 1; })()""")
            t_a = time.time()
            seen_listen_done = False
            while time.time() - t_a < 120:
                stq = await apg.evaluate("""() => { var d = document.querySelector('#wdlg.on .tw'); return { ph: window.FFF_CH2_INTRO.state().phase,
                    on: !!d, done: !!(d && d.classList.contains('done')), txt: d ? d.textContent.replace(/⁠/g, '') : '' }; }""")
                if seen_listen_done and "Listen." not in stq["txt"]:
                    break
                if stq["on"] and stq["done"]:
                    if "Ryo. Listen." in stq["txt"]:
                        seen_listen_done = True
                        await apg.wait_for_timeout(700)
                    await apg.touchscreen.tap(195, 760)
                    await apg.wait_for_timeout(450)
                else:
                    await apg.wait_for_timeout(120)
            smp = await apg.evaluate("() => window.__aoiFront || []")
            path_now = await J(apg, "SAVE.bond && SAVE.bond.path")
            # window: from the first plaza frame where Aoi has stopped after walkOut, through the end of "Ryo. Listen."
            pl = [i for i, q in enumerate(smp) if q["phase"] == "plaza_arrival"]
            win = []
            if pl:
                start = None
                for i in pl[1:]:
                    if smp[i]["dlg"] and start is None and i > pl[0]:
                        # first dialogue after she has stopped moving
                        moved = any(abs(smp[k]["x"] - smp[k - 1]["x"]) > 0.3 or abs(smp[k]["y"] - smp[k - 1]["y"]) > 0.3 for k in range(max(pl[0] + 1, i - 3), i + 1))
                        if not moved:
                            start = i
                            break
                listen_idx = [i for i in pl if "Ryo. Listen." in smp[i]["dlg"]]
                if start is not None and listen_idx:
                    end = listen_idx[-1]
                    win = smp[start:end + 1]
            moving = [q for i, q in enumerate(win) if i > 0 and (abs(q["x"] - win[i - 1]["x"]) > 0.3 or abs(q["y"] - win[i - 1]["y"]) > 0.3)]
            bad = [q for q in win if q["dir"] != 0 or q["fr"] not in (2, 6)]
            lines = []
            for q in win:
                if q["dlg"] and (not lines or lines[-1] != q["dlg"][:40]):
                    lines.append(q["dlg"][:40])
            aoi_front[pth] = {"path": path_now, "reachedListen": seen_listen_done, "samples": len(win), "movingSamples": len(moving),
                              "badSamples": len(bad), "dirs": sorted(set(q["dir"] for q in win)), "frames": sorted(set(q["fr"] for q in win)),
                              "badExample": bad[0] if bad else None, "lines": lines}
            await actx.close()
        aoi_front_ok = all(v["path"] == p and v["reachedListen"] and v["samples"] >= 30 and v["movingSamples"] == 0 and v["badSamples"] == 0
                           and any("Listen." in l for l in v["lines"]) for p, v in aoi_front.items())
        check(aoi_front_ok, "live_aoi_stationary_facing_front_resting_frame_through_rush_lines_all_three_paths", aoi_front)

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
            /* chase music: no forced W.ch2IntroArc and no forced music start here any more; this walkthrough starts at Ban's window,
               so it cannot show the station cut. The music is judged on the real routes by gg290_chase_music_check.py. */
            if (root.AUDIO && root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('c2complex');
            return 1;
        })()""")
        await vpg.wait_for_timeout(350)

        # GGD-477 hotfix B: per-frame audio / dialogue / slam recorder (music track, dialogue line + {fast} spans + portrait, slam scale/flash)
        await vpg.evaluate(r'''() => {
            window.__gg477 = [];
            window.__gg477shake = [];
            var wEl = document.getElementById('world');
            if (wEl) new MutationObserver(function () { if (wEl.classList.contains('wshake')) window.__gg477shake.push(Math.round(performance.now())); }).observe(wEl, { attributes: true, attributeFilter: ['class'] });
            function music() { var A = window.AUDIO && window.AUDIO.st; if (!A) return null; var t = A.track || null; if (!t) return null;
              var g = A.sg ? A.sg.gain.value : null; return t; }
            (function tick() {
              var st = window.FFF_CH2_INTRO ? window.FFF_CH2_INTRO.state() : {};
              var A = window.AUDIO && window.AUDIO.st;
              var d = document.getElementById('wdlg');
              var on = !!(d && d.classList.contains('on'));
              var tw = on ? d.querySelector('.tw') : null;
              var pt = on ? d.querySelector('.pt2') : null;
              var nm = on ? d.querySelector('.snm') : null;
              var ts = document.getElementById('c2TitleSlam');
              var rec = { t: Math.round(performance.now()), phase: st.phase, track: A ? (A.track || null) : null, want: A ? (A.want || null) : null,
                dlg: on ? (tw ? tw.textContent : d.innerText || '').replace(/\u2060/g, '').trim().slice(0, 120) : '', who: nm ? nm.textContent.trim() : '',
                fast: tw ? tw.querySelectorAll('[data-tw="fast"]').length : 0, brisk: tw ? tw.querySelectorAll('[data-tw="brisk"]').length : 0,
                nar: tw ? tw.classList.contains('nar') : false,
                pt: pt ? (pt.style.backgroundImage || getComputedStyle(pt).backgroundImage || '').replace(/^.*portraits\//, '').replace(/["')].*$/, '') : '',
                typing: !!(tw && tw.classList.contains('typing') && !tw.classList.contains('done')) };
              if (ts) { var cs = getComputedStyle(ts); var m = cs.transform; var sc = 1;
                if (m && m !== 'none') { var p = m.match(/matrix\(([^)]+)\)/); if (p) sc = parseFloat(p[1].split(',')[0]); }
                var fl = ts.querySelector('.ts-flash');
                rec.slam = { on: ts.classList.contains('on'), slam: ts.classList.contains('slam'), scale: +sc.toFixed(3), op: +(+cs.opacity).toFixed(3), flash: fl ? +(+getComputedStyle(fl).opacity).toFixed(3) : null,
                  anim: cs.animationName, dur: cs.animationDuration }; }
              rec.pb = document.querySelectorAll('#ch2PlatBoard').length; rec.ban = document.querySelectorAll('#ch2BanWin').length; rec.br = document.querySelectorAll('#ch2TrainBridge').length;
              window.__gg477.push(rec);
              requestAnimationFrame(tick);
            })();
        }''')

        # Kick off Ban rain-window shot -> ~3s Train Bridge -> Central Station Plaza -> STG.arrive -> Title Slam -> Live Control
        await J(vpg, """(function(){
            root.FFF_CH2_INTRO.playBanWindow(document.body, { kind: 'smirk' }, function () {
                root.FFF_CH2_INTRO.transitionFromCh1(typeof sotaShrineOff === 'function' ? sotaShrineOff : null);
            });
            return 1;
        })()""")

        # GG-290 QC Fix #2: per-frame recorder of the bridge's metallic doors + black overlay
        await vpg.evaluate("""() => {
            window.__gg290doors = [];
            (function tick() {
              var b = document.getElementById('ch2TrainBridge');
              if (b) {
                var l = b.querySelector('.tb-door.l'), r = b.querySelector('.tb-door.r'), bl = b.querySelector('.tb-black');
                var lr = l.getBoundingClientRect(), rr = r.getBoundingClientRect(), vw = innerWidth;
                var covL = Math.max(0, Math.min(lr.right, vw / 2) - Math.max(lr.left, 0)) / (vw / 2);
                var covR = Math.max(0, Math.min(rr.right, vw) - Math.max(rr.left, vw / 2)) / (vw / 2);
                var wins = b.querySelectorAll('.tb-door .tb-win').length;
                window.__gg290doors.push({ t: Math.round(performance.now()), phase: window.FFF_CH2_INTRO.state().phase, shut: b.classList.contains('shut'),
                  cov: +Math.min(covL, covR).toFixed(3), black: bl ? +(+getComputedStyle(bl).opacity).toFixed(2) : 0, wins: wins,
                  bgA: (function(){ var m = getComputedStyle(b).backgroundColor.match(/rgba?\\(([^)]+)\\)/); if (!m) return 1; var p = m[1].split(','); return p.length > 3 ? +p[3] : 1; })() });
              }
              requestAnimationFrame(tick);
            })();
        }""")

        await vpg.wait_for_timeout(1300)
        ban_st = await vpg.evaluate("""() => {
            var st = window.FFF_CH2_INTRO.state();
            var cv = document.querySelector('#ch2BanWin canvas');
            return { st: st, cvW: cv ? cv.width : 0, cvH: cv ? cv.height : 0, dprOk: cv ? cv.width <= (window.innerWidth * 2 + 4) : false };
        }""")
        check(ban_st["st"]["banWinCount"] == 1 and ban_st["dprOk"] and ban_st["st"]["wchapCount"] == 0,
              "live_ban_rain_window_shot_active_and_dpr_capped", ban_st)
        await snap(vpg, "Ban Rain-Window Shot")

        # Wait for Ban rain-window to finish and Platform Hurry & Boarding (~2.3s) to be live!
        await vpg.wait_for_function("() => window.FFF_CH2_INTRO.state().phase === 'platform_board'", timeout=6000)
        await vpg.wait_for_timeout(1100)
        plat_live = await vpg.evaluate("""() => {
            var st = window.FFF_CH2_INTRO.state();
            var pb = document.getElementById('ch2PlatBoard');
            var sh = pb && pb.querySelector('.pb-dlg'); /* approved second-train boarding: Ryo talk box replaces the old .pb-shout caption */
            return { phase: st.phase, platBoardCount: st.platBoardCount, shout: sh ? sh.textContent.trim() : '', oldShout: !!(pb && pb.querySelector('.pb-shout')), samples: (st.platBoardSamples || []).length };
        }""")
        check(plat_live["phase"] == "platform_board" and plat_live["platBoardCount"] == 1 and "Next train" in plat_live["shout"] and not plat_live["oldShout"] and plat_live["samples"] >= 10,
              "live_platform_hurry_boarding_beat_active", plat_live)
        await snap(vpg, "Platform Hurry & Boarding")

        # Wait for metallic doors to snap shut and Option B Neon Tunnel ride to be live
        await vpg.wait_for_function("() => window.FFF_CH2_INTRO.state().phase === 'train_bridge'", timeout=6000)
        await vpg.wait_for_timeout(1150)
        bridge_st = await vpg.evaluate("() => window.FFF_CH2_INTRO.state()")
        check(bridge_st["bridgeCount"] == 1 and bridge_st["despawnAtOpaqueBlack"] == 1 and bridge_st["tunnelLoaded"] and bridge_st["wchapCount"] == 0,
              "live_train_bridge_active_and_no_early_despawn_before_fade", bridge_st)
        await snap(vpg, "Neon Tunnel Train Bridge")

        # Verify platform hurry/boarding timing, ordering, no_sprite_sliding, and no_early_despawn_before_fade
        plat_audit = await vpg.evaluate("""() => {
            var st = window.FFF_CH2_INTRO.state();
            var sm = st.platBoardSamples || [], ord = st.platOrder || {};
            var dur = (ord.platEnd && ord.platStart) ? (ord.platEnd - ord.platStart) : 0;
            var orderOk = !!(ord.banEnd && ord.platStart && ord.platEnd && ord.bridgeDoorsShut &&
                             ord.banEnd <= ord.platStart + 80 && ord.platEnd <= ord.bridgeDoorsShut + 120);
            var ryoFrames = {}, aoiFrames = {}, ryoSlide = 0, aoiSlide = 0, earlyDespawn = 0;
            var slideSamples = [], t0s = sm.length ? sm[0].t : 0; /* GGD-477 diagnostics only: every counted slide sample, same rule */
            function slid(who, i, a, p, d, label) { slideSamples.push({ who: label || who, i: i, prev: { x: p[who].x, y: p[who].y, fr: p[who].fr }, next: { x: a[who].x, y: a[who].y, fr: a[who].fr }, dist: +d.toFixed(2), gapMs: (a.t != null && p.t != null) ? a.t - p.t : null, elapsedMs: a.t != null ? a.t - t0s : null, u: a.u }); }
            for (var i = 0; i < sm.length; i++) {
                var a = sm[i];
                if (!a.ryo.vis || !a.aoi.vis) earlyDespawn++;
                ryoFrames[a.ryo.fr] = 1; aoiFrames[a.aoi.fr] = 1;
                if (i > 0) {
                    var p = sm[i - 1];
                    var rd = Math.hypot(a.ryo.x - p.ryo.x, a.ryo.y - p.ryo.y);
                    var ad = Math.hypot(a.aoi.x - p.aoi.x, a.aoi.y - p.aoi.y);
                    /* GGD-477: the 18 px / same-frame pair rule is unchanged for sample gaps up to 40 ms. A longer gap (the first
                       boarding sample is ~66 ms after the start) is not judged by the pair alone; the frozen-frame span rule below covers every sample. */
                    var gap = (a.t != null && p.t != null) ? a.t - p.t : 0;
                    if (gap <= 40) {
                        if (rd > 18 && a.ryo.fr === p.ryo.fr) { ryoSlide++; slid('ryo', i, a, p, rd); }
                        if (ad > 18 && a.aoi.fr === p.aoi.fr) { aoiSlide++; slid('aoi', i, a, p, ad); }
                    } else if ((rd > 18 && a.ryo.fr === p.ryo.fr) || (ad > 18 && a.aoi.fr === p.aoi.fr)) {
                        if (rd > 18 && a.ryo.fr === p.ryo.fr) slid('ryo', i, a, p, rd, 'ryo (long gap, judged by frozen-frame span)');
                        if (ad > 18 && a.aoi.fr === p.aoi.fr) slid('aoi', i, a, p, ad, 'aoi (long gap, judged by frozen-frame span)');
                    }
                }
            }
            /* GGD-477: frozen-frame span over all samples: fail if a character keeps moving (> 0.5 px per step) while its run frame
               stays the same for more than 120 ms (the frame normally changes every 85 ms). Also fail on more than 2 sample gaps over 40 ms. */
            var longGaps = [], frozenSpans = [], ryoFrozen = 0, aoiFrozen = 0, maxSpan = { ryo: 0, aoi: 0 };
            for (var gi = 1; gi < sm.length; gi++) { if (sm[gi].t != null && sm[gi - 1].t != null && sm[gi].t - sm[gi - 1].t > 40) longGaps.push({ i: gi, gapMs: sm[gi].t - sm[gi - 1].t, elapsedMs: sm[gi].t - t0s }); }
            ['ryo', 'aoi'].forEach(function (who) {
                var s0 = 0;
                for (var j = 1; j <= sm.length; j++) {
                    if (j === sm.length || sm[j][who].fr !== sm[s0][who].fr) {
                        var lastMove = -1;
                        for (var k = s0 + 1; k < j; k++) { if (Math.hypot(sm[k][who].x - sm[k - 1][who].x, sm[k][who].y - sm[k - 1][who].y) > 0.5) lastMove = k; }
                        if (lastMove >= 0) {
                            var span = sm[lastMove].t - sm[s0].t;
                            if (span > maxSpan[who]) maxSpan[who] = span;
                            if (span > 120) { if (who === 'ryo') ryoFrozen++; else aoiFrozen++; frozenSpans.push({ who: who, from: s0, spanMs: span, elapsedMs: sm[s0].t - t0s, fr: sm[s0][who].fr }); }
                        }
                        s0 = j;
                    }
                }
            });
            var ryoDist = sm.length >= 2 ? +Math.hypot(sm[sm.length - 1].ryo.x - sm[0].ryo.x, sm[sm.length - 1].ryo.y - sm[0].ryo.y).toFixed(1) : 0;
            var aoiDist = sm.length >= 2 ? +Math.hypot(sm[sm.length - 1].aoi.x - sm[0].aoi.x, sm[sm.length - 1].aoi.y - sm[0].aoi.y).toFixed(1) : 0;
            return {
                samples: sm.length, durMs: dur, orderOk: orderOk, ord: ord,
                ryoDist: ryoDist, aoiDist: aoiDist,
                ryoDistinctFrames: Object.keys(ryoFrames).length, aoiDistinctFrames: Object.keys(aoiFrames).length,
                ryoSlide: ryoSlide, aoiSlide: aoiSlide, earlyDespawn: earlyDespawn, slideSamples: slideSamples,
                longGaps: longGaps, longGapCount: longGaps.length, ryoFrozenSpans: ryoFrozen, aoiFrozenSpans: aoiFrozen, frozenSpans: frozenSpans, maxFrozenSpanMs: maxSpan
            };
        }""")
        check(plat_audit["orderOk"] and 1900 <= plat_audit["durMs"] <= 2800
              and plat_audit["ryoDist"] >= 80 and plat_audit["aoiDist"] >= 80
              and plat_audit["ryoDistinctFrames"] >= 6 and plat_audit["aoiDistinctFrames"] >= 6
              and plat_audit["ryoSlide"] == 0 and plat_audit["aoiSlide"] == 0 and plat_audit["earlyDespawn"] == 0
              and plat_audit["ryoFrozenSpans"] == 0 and plat_audit["aoiFrozenSpans"] == 0 and plat_audit["longGapCount"] <= 2,
              "live_platform_boarding_timing_no_slide_no_early_despawn", plat_audit)

        await vpg.wait_for_function("() => window.FFF_CH2_INTRO.state().phase === 'plaza_arrival'", timeout=8000)
        await vpg.wait_for_timeout(500)

        slide_violations = []
        dlg_waits = []
        truncated_clicks = []
        dlg_lines_advanced = 0
        silence_observed = False
        shove_snapped = False
        title_slam_seen = False
        title_pre = {}
        title_slam_snapped = False
        prev_pos = {}

        # GG-290 QC recorders: per-frame Ryo sprite state (shove knockback) + HUD visibility during the title slam
        await J(vpg, r"""(function(){
            root.__gg290kb = []; root.__gg290hudSlam = []; root.__gg290npcOverlaps = []; root.__gg290wallFrames = 0;
            var HUD = ['#whud', '#uiBadge', '#uiRow', '#witems', '#wloc', '#whud #wSwap', '#whud #wMenu', '#whud #wMap', '#whud #wbag', '#whud #wdrink'];
            function vis(el) { if (!el) return false; var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false; var q = el.parentElement; while (q && q !== document.body) { var c2 = getComputedStyle(q); if (c2.display === 'none' || c2.visibility === 'hidden' || parseFloat(c2.opacity) < 0.05) return false; q = q.parentElement; } var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }
            function hudVisible() { var out = []; HUD.forEach(function (sel) { document.querySelectorAll(sel).forEach(function (el) { if (vis(el)) out.push(sel); }); }); return out; }
            function tick() {
              var r = W && W.ryo;
              if (r && r.el) root.__gg290kb.push({ t: Math.round(performance.now()), x: +r.x.toFixed(2), y: +r.y.toFixed(2), bg: r.el.style.backgroundPosition, sh: (r.el.style.backgroundImage || '').slice(-40), fr: r.fr });
              /* Hotfix #2: check NPC bounding-box overlap with Ryo & Aoi on every frame of shove & wall-punch beats */
              if (W && W.arv && r && r.el) {
                var rEl = r._stg || r.el;
                var aEl = (W.aoi && (W.aoi._stg || W.aoi.el)) || null;
                var rr = rEl.getBoundingClientRect();
                var ar = aEl ? aEl.getBoundingClientRect() : null;
                if (W.arvWall || (r._stg && r._stg.dataset && r._stg.dataset.sh === 'ryo_wallpunch')) root.__gg290wallFrames++;
                var npcs = document.querySelectorAll('#world .wsp.c2npc, #world .wsp.rostnpc');
                for (var ni = 0; ni < npcs.length; ni++) {
                  var ne = npcs[ni];
                  if (ne === r.el || ne === r._stg || (W.aoi && (ne === W.aoi.el || ne === W.aoi._stg))) continue;
                  var who = ne.dataset.npc || ne.dataset.who || '';
                  if (who === 'bouncer' || who === 'arv_cit') continue; /* cutscene actors intentionally interact */
                  var cs = getComputedStyle(ne);
                  if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
                  var nr = ne.getBoundingClientRect();
                  if (nr.width < 4 || nr.height < 4) continue;
                  function ovArea(a, b) {
                    if (!a || !b) return 0;
                    var ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
                    var oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
                    return ox * oy;
                  }
                  var ovR = ovArea(rr, nr), ovA = ovArea(ar, nr);
                  if (ovR > 120 || ovA > 120) {
                    root.__gg290npcOverlaps.push({ who: who, ovR: Math.round(ovR), ovA: Math.round(ovA), rx: Math.round(r.x), ry: Math.round(r.y) });
                  }
                }
              }
              var lb = document.getElementById('c2Letterbox');
              if (lb && lb.classList.contains('on') && root.FFF_CH2_INTRO.state().phase === 'title_slam') {
                var top = lb.querySelector('.lb-bar.top'), bot = lb.querySelector('.lb-bar.bot');
                var tr = top.getBoundingClientRect(), br = bot.getBoundingClientRect();
                root.__gg290hudSlam.push({ t: Math.round(performance.now()), hud: hudVisible(), hideCls: document.body.classList.contains('c2-lb-hidehud'),
                  topFlush: Math.abs(tr.top) < 0.5 && tr.height > 0, botFlush: Math.abs(br.bottom - innerHeight) < 1.5,
                  lbZ: parseInt(getComputedStyle(lb).zIndex, 10) || 0 });
              }
              requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            root.__gg290hudVisible = hudVisible;
            return 1;
        })()""")

        t_start = time.time()
        while time.time() - t_start < 330.0:
            raw_info = await J(vpg, """JSON.stringify((function(){
                var st = root.FFF_CH2_INTRO.state();
                var dlg = document.getElementById('wdlg');
                var dlgOn = !!(dlg && dlg.classList.contains('on'));
                var dlgTxt = dlgOn ? (dlg.innerText || '').trim() : '';
                var ryo = W && W.ryo ? { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), moving: !!(W.ryo.v || W.ryo.loop || (W.c2a && W.c2a.some(function(a){return a.s===W.ryo;}))), bg: W.ryo.el ? W.ryo.el.style.backgroundPosition : '' } : null;
                var aoi = W && W.aoi ? { x: Math.round(W.aoi.x), y: Math.round(W.aoi.y), moving: !!(W.aoi.v || W.aoi.loop || (W.c2a && W.c2a.some(function(a){return a.s===W.aoi;}))), bg: W.aoi.el ? W.aoi.el.style.backgroundPosition : '' } : null;
                var tw = dlgOn ? dlg.querySelector('.tw') : null;
                var typing = !!(tw && tw.classList.contains('typing') && !tw.classList.contains('done'));
                return {
                    st: st, dlgOn: dlgOn, dlgTxt: dlgTxt.slice(0, 140), typing: typing,
                    cut: !!(W && W.cut), wdlg: !!(W && W.dlg),
                    ch: SAVE.chapter, ryo: ryo, aoi: aoi
                };
            })())""")
            info = raw_info if isinstance(raw_info, dict) else json.loads(raw_info)
            st_cur = info["st"]
            if info["dlgOn"] and info.get("typing"):
                # GG-290 QC Fix #5: let the line finish typing before reading it / snapping it
                for _ in range(120):
                    await vpg.wait_for_timeout(100)
                    if not await vpg.evaluate("() => { var t = document.querySelector('#wdlg.on .tw'); return !!(t && t.classList.contains('typing') && !t.classList.contains('done')); }"):
                        break
                raw_info = await J(vpg, """JSON.stringify((function(){
                var st = root.FFF_CH2_INTRO.state();
                var dlg = document.getElementById('wdlg');
                var dlgOn = !!(dlg && dlg.classList.contains('on'));
                var dlgTxt = dlgOn ? (dlg.innerText || '').trim() : '';
                return { st: st, dlgOn: dlgOn, dlgTxt: dlgTxt.slice(0, 140), typing: false, cut: !!(W && W.cut), wdlg: !!(W && W.dlg), ch: SAVE.chapter,
                  ryo: W && W.ryo ? { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), moving: !!(W.ryo.v || W.ryo.loop), bg: W.ryo.el ? W.ryo.el.style.backgroundPosition : '' } : null,
                  aoi: W && W.aoi ? { x: Math.round(W.aoi.x), y: Math.round(W.aoi.y), moving: !!(W.aoi.v || W.aoi.loop), bg: W.aoi.el ? W.aoi.el.style.backgroundPosition : '' } : null };
            })())""")
                info = raw_info if isinstance(raw_info, dict) else json.loads(raw_info)
                st_cur = info["st"]

            if ("barely evening" in info["dlgTxt"] or "Ryo. Listen." in info["dlgTxt"]) and st_cur.get("curMusic") is None:
                silence_observed = True

            if not shove_snapped and ("drives his fist into it" in info["dlgTxt"] or "shopfront wall" in info["dlgTxt"]):
                await vpg.wait_for_timeout(1450)
                await snap(vpg, "Unobstructed Wall-Punch")
                shove_snapped = True

            if st_cur["phase"] == "title_slam" and st_cur["letterboxCount"] == 1 and st_cur["titleSlamCount"] == 1:
                title_slam_seen = True
                if not title_pre:
                    title_pre = {"c2Predecoded": st_cur.get("c2Predecoded")}
                if not title_slam_snapped:
                    await vpg.wait_for_timeout(500)
                    await snap(vpg, "CHAPTER TWO / FALL THREE, BURN FOUR")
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
                # GG-290 QC Fix #5: never advance while the line is still typing (no mid-word truncation)
                tw_wait = 0
                while info.get("typing") and tw_wait < 12000:
                    await vpg.wait_for_timeout(100)
                    tw_wait += 100
                    t_now = await vpg.evaluate("() => { var t = document.querySelector('#wdlg.on .tw'); return !!(t && t.classList.contains('typing') && !t.classList.contains('done')); }")
                    info["typing"] = bool(t_now)
                if tw_wait:
                    dlg_waits.append(tw_wait)
                await vpg.wait_for_timeout(850)  # natural beat to read the finished line
                still_typing = await vpg.evaluate("() => { var t = document.querySelector('#wdlg.on .tw'); return !!(t && t.classList.contains('typing') && !t.classList.contains('done')); }")
                if still_typing:
                    truncated_clicks.append(info["dlgTxt"][:40])
                dlg_lines_advanced += 1
                await vpg.mouse.click(195, 760)
                await vpg.wait_for_timeout(420)
            else:
                await vpg.wait_for_timeout(150)

        await vpg.wait_for_timeout(600)
        hud_after = await J(vpg, "(function(){ return { hud: root.__gg290hudVisible ? root.__gg290hudVisible() : [], hideCls: document.body.classList.contains('c2-lb-hidehud'), letterbox: document.querySelectorAll('#c2Letterbox').length }; })()")
        npc_ov_info = await J(vpg, "(function(){ var chie = root.FFF_ROSTER && root.FFF_ROSTER.sp && root.FFF_ROSTER.sp.c2r_chie; return { overlaps: (root.__gg290npcOverlaps || []).slice(0, 8), totalOverlaps: (root.__gg290npcOverlaps || []).length, wallFrames: root.__gg290wallFrames || 0, chieAt: chie ? [Math.round(chie.x), Math.round(chie.y)] : null, chieWalkable: chie && typeof walkableAt === 'function' ? !!walkableAt(chie.x, chie.y) : null }; })()")
        if isinstance(npc_ov_info, str): npc_ov_info = json.loads(npc_ov_info)
        check(npc_ov_info["totalOverlaps"] == 0 and npc_ov_info["wallFrames"] > 0 and npc_ov_info["chieWalkable"] is True,
              "live_wall_punch_zero_npc_overlap_and_chie_walkable", npc_ov_info)
        if isinstance(hud_after, str): hud_after = json.loads(hud_after)
        kb = await J(vpg, "root.__gg290kb || []")
        if isinstance(kb, str): kb = json.loads(kb)
        slam = await J(vpg, "root.__gg290hudSlam || []")
        if isinstance(slam, str): slam = json.loads(slam)

        kb_segments = []
        cur = []
        for i in range(1, len(kb)):
            a0, b0 = kb[i - 1], kb[i]
            if b0["x"] < a0["x"] - 0.05 and abs(b0["y"] - a0["y"]) < 0.5:
                if not cur: cur = [a0]
                cur.append(b0)
            else:
                if len(cur) >= 3: kb_segments.append(cur)
                cur = []
        if len(cur) >= 3: kb_segments.append(cur)
        kb_report = []
        kb_ok = False
        for seg in kb_segments:
            dist = seg[0]["x"] - seg[-1]["x"]
            frames = len({q["bg"] + "|" + q["sh"] for q in seg})
            # longest distance Ryo travels while showing ONE unchanged sprite frame (a static slide would cover the whole knockback)
            static_steps = 0
            run_d = 0.0
            for j in range(1, len(seg)):
                if seg[j]["bg"] == seg[j - 1]["bg"] and seg[j]["sh"] == seg[j - 1]["sh"]:
                    run_d += seg[j - 1]["x"] - seg[j]["x"]
                else:
                    run_d = 0.0
                static_steps = max(static_steps, run_d)
            static_steps = round(static_steps, 1)
            kb_report.append({"dist": round(dist, 1), "samples": len(seg), "distinctFrames": frames, "maxPxOnOneFrame": static_steps, "ms": seg[-1]["t"] - seg[0]["t"]})
            if dist >= 12 and frames >= 3 and static_steps <= 8:
                kb_ok = True
        check(kb_ok, "live_shove_knockback_ryo_cycles_walk_frames_no_static_slide", kb_report or f"no backward segments found in {len(kb)} samples")

        settled = [q for q in slam if q["topFlush"] and q["botFlush"]]  # bars fully slid in (flush top:0 / bottom:0)
        peek = [q for q in slam if q["hud"]]  # any slam frame, including the slide-in, with a visible HUD element
        flush_ok = bool(settled) and all(q["lbZ"] >= 9900 and q["hideCls"] for q in slam) and slam[-1]["topFlush"] and slam[-1]["botFlush"]
        check(len(settled) >= 10 and not peek and flush_ok,
              "live_title_slam_zero_hud_peeking_over_letterbox",
              {"slamFrames": len(slam), "settledFrames": len(settled), "framesWithHudPeek": len(peek), "example": peek[:2], "flushAndZ": flush_ok})
        check(not hud_after["hideCls"] and hud_after["letterbox"] == 0 and len(hud_after["hud"]) >= 2,
              "live_hud_restored_after_letterbox_retraction", hud_after)

        final_st = await J(vpg, """({
            st: root.FFF_CH2_INTRO.state(),
            cut: !!(W && W.cut),
            dlg: !!(W && W.dlg),
            chapter: SAVE.chapter,
            ch1Done: SAVE.ch1
        })""")

        check(silence_observed, "live_sharp_silence_on_aoi_barely_evening", f"silence_observed={silence_observed}")

        # ---- GGD-477 hotfix B: audio cues + slam keyframes ----
        rec = await vpg.evaluate("() => window.__gg477 || []")
        shakes = await vpg.evaluate("() => window.__gg477shake || []")
        def first(pred):
            for q in rec:
                if pred(q):
                    return q
            return None
        ban_f = [q for q in rec if q["ban"]]
        pb_f = [q for q in rec if q["pb"]]
        br_f = [q for q in rec if q["br"] and q["phase"] in ("train_bridge",)]
        # The line is typewritten, so the full text "Ryo. Listen." only appears ~850ms after the line starts. The line itself
        # starts when Aoi's box opens in the plaza (first plaza_arrival frame with speaker Aoi); require that her typed text
        # in that box is "Ryo. Listen." so the start frame is identified by the exact line, not by the speaker alone.
        def _bare(s):
            return s.strip().strip('\u201c\u201d"').strip()
        listen = first(lambda q: q["phase"] == "plaza_arrival" and q["who"] == "Aoi")
        listen_text_ok = False
        if listen is not None:
            li = rec.index(listen)
            typed = [_bare(q["dlg"]) for q in rec[li:] if q["who"] == "Aoi" and (q["t"] - listen["t"]) < 4000]
            nz = [x for x in typed if x]
            listen_text_ok = "Ryo. Listen." in typed and bool(nz) and "Ryo. Listen.".startswith(nz[0])
        slam_f = [q for q in rec if q["phase"] == "title_slam" and q.get("slam")]
        plaza_scan = [q for q in rec if q["phase"] == "plaza_arrival" and (listen is None or q["t"] < listen["t"]) and q["ban"] == 0]
        live_rush = [q for q in plaza_scan if q["who"] == "Ryo" and len(q["dlg"]) > 6]
        live_rush_bad = [q for q in live_rush if not q["fast"] or "ryo_angry" not in q["pt"]]
        live_after = [q for q in rec if listen and q["t"] >= listen["t"] and q["who"] == "Ryo" and q["fast"]]
        live_narr = [q for q in plaza_scan if q["nar"] and "hiss shut" in q["dlg"]]
        check(bool(live_rush) and not live_rush_bad and not live_narr,
              "live_plaza_rush_lines_fast_and_intense_portrait_walkthrough_path",
              {"rushFrames": len(live_rush), "badFrames": len(live_rush_bad), "example": live_rush[-1] if live_rush else None, "narratorPlazaBoxFrames": len(live_narr),
               "fastRyoFramesAfterListen(existing later lines allowed)": len(live_after)})
        def tracks(fr):
            return sorted(set(str(q["track"]) for q in fr))
        chase_ok = all(fr and all(q["track"] == "ch1_chase" for q in fr) for fr in (ban_f, pb_f, br_f, plaza_scan))
        info(chase_ok, "audio_ch1_chase_continuous_ban_window_platform_tunnel_plaza_scan",
              {"ban": [len(ban_f), tracks(ban_f)], "platform": [len(pb_f), tracks(pb_f)], "tunnel": [len(br_f), tracks(br_f)], "plazaScan": [len(plaza_scan), tracks(plaza_scan)]})
        after_listen = [q for q in rec if listen and q["t"] >= listen["t"] and (not slam_f or q["t"] < slam_f[0]["t"])]
        non_silent = [q for q in after_listen if q["track"] is not None]
        pre_listen = [q for q in rec if listen and q["t"] < listen["t"]]
        prev_track = pre_listen[-1]["track"] if pre_listen else None
        beats = {}
        for key, needle in (("shove", "One flat hand"), ("wall", "drives his fist into it"), ("hand", "looks down at his own hand"), ("genji", "Genji Kurogane")):
            hit = [q for q in after_listen if needle in q["dlg"]]
            beats[key] = {"frames": len(hit), "tracks": tracks(hit)}
        info(listen is not None and listen_text_ok and prev_track == "ch1_chase" and not non_silent and all(b["frames"] > 0 and b["tracks"] == ["None"] for b in beats.values()),
              "audio_silent_exactly_from_aoi_ryo_listen_through_shove_wall_hand_genji",
              {"listenFound": listen is not None, "listenLineTextConfirmed": listen_text_ok, "listenStartT": listen["t"] if listen else None, "trackBeforeListen": prev_track, "framesAfterListenBeforeSlam": len(after_listen), "nonSilentFrames": len(non_silent), "beats": beats})
        slam_tracks = tracks(slam_f)
        before_slam = [q for q in rec if slam_f and q["t"] < slam_f[0]["t"]]
        c2_before = [q for q in before_slam if q["track"] == "c2complex"]
        slam_state = await vpg.evaluate("() => window.FFF_CH2_INTRO.state()")
        info(bool(slam_f) and slam_f[0]["track"] in (None, "c2complex") and all(q["track"] == "c2complex" for q in slam_f[3:]) and not c2_before
              and title_pre.get("c2Predecoded") is True,
              "audio_c2complex_starts_exactly_on_playTitleSlam_predecoded",
              {"slamFrames": len(slam_f), "slamTracks": slam_tracks, "firstSlamTrack": slam_f[0]["track"] if slam_f else None, "c2complexFramesBeforeSlam": len(c2_before), "c2Predecoded": title_pre.get("c2Predecoded")})

        # slam scale keyframes + duration (measured from computed transform per animation frame)
        scales = [(q["t"], q["slam"]["scale"], q["slam"]["flash"] or 0) for q in slam_f if q["slam"].get("slam") or q["slam"]["scale"] > 1.02]
        anim_names = sorted(set(q["slam"]["anim"] for q in slam_f))
        anim_durs = sorted(set(q["slam"]["dur"] for q in slam_f))
        kf = await vpg.evaluate(r'''() => {
            var out = {};
            for (var i = 0; i < document.styleSheets.length; i++) { var rs; try { rs = document.styleSheets[i].cssRules; } catch (e) { continue; }
              for (var j = 0; j < rs.length; j++) { var r = rs[j]; if (r.type === CSSRule.KEYFRAMES_RULE && (r.name === 'c2TitleImpact' || r.name === 'c2TitleFlash')) {
                out[r.name] = [].map.call(r.cssRules, function (k) { return k.keyText + ':' + (k.style.transform || '') + ':' + k.style.opacity; }); } } }
            return out; }''')
        max_sc = max([s[1] for s in scales], default=0)
        min_after_peak = 1
        if scales:
            pk = max(range(len(scales)), key=lambda i: scales[i][1])
            min_after_peak = min(s[1] for s in scales[pk:])
        moving = [s for s in scales if abs(s[1] - 1) > 0.01]
        motion_ms = (moving[-1][0] - scales[0][0]) if moving and scales else 0
        flash_peak = max([s[2] for s in scales], default=0)
        flash_frames = [s for s in scales if s[2] > 0.05]
        flash_ms = (flash_frames[-1][0] - flash_frames[0][0]) if flash_frames else 0
        slam_start_t = slam_f[0]["t"] if slam_f else None
        shake_near = [s for s in shakes if slam_start_t and -50 <= s - slam_start_t <= 400]
        kf_imp = kf.get("c2TitleImpact", [])
        kf_ok = any("scale(1.9)" in k for k in kf_imp) and any("scale(.95)" in k or "scale(0.95)" in k for k in kf_imp) and any(k.startswith("100%") and "scale(1)" in k for k in kf_imp)
        boom = slam_state.get("slamBoom")
        check(kf_ok and "c2TitleImpact" in anim_names and "0.17s" in anim_durs and max_sc >= 1.6 and min_after_peak <= 0.975 and 90 <= motion_ms <= 260
              and flash_peak >= 0.5 and bool(shake_near),
              "live_title_slam_impact_keyframes_flash_shake",
              {"keyframes": kf_imp, "animNames": anim_names, "animDurations": anim_durs, "maxScale": max_sc, "minScaleAfterPeak": min_after_peak,
               "motionMs": motion_ms, "flashPeak": flash_peak, "flashMs": flash_ms, "shakeNearSlam": shake_near, "boom": boom, "samples": scales[:14]})

        # GGD-477: slam duration from getAnimations()/computed animation-duration and animation start/finish; boom vs visual impact; exactly one boom
        anim = slam_state.get("slamAnim") or {}
        anim_dur = anim.get("duration")
        st0 = anim.get("startTime") if anim.get("startTime") is not None else anim.get("addedPerf")
        wall = (anim["endTime"] - st0) if anim.get("endTime") is not None and st0 is not None else None
        check(anim_dur is not None and 150 <= anim_dur <= 180 and anim.get("computedDuration") == "0.17s"
              and anim.get("currentTimeAtFinish") == anim_dur and wall is not None and 140 <= wall <= 220,
              "live_title_slam_impact_duration_150_180ms_from_getAnimations",
              {"getAnimationsDurationMs": anim_dur, "computedAnimationDuration": anim.get("computedDuration"), "startTime": anim.get("startTime"), "classAddedPerf": anim.get("addedPerf"),
               "finishTime": anim.get("endTime"), "wallMs": round(wall, 1) if wall is not None else None, "currentTimeAtFinish": anim.get("currentTimeAtFinish")})
        # visual impact = first sampled frame where the title has come down to scale <= 0.955 (the 0.95 overshoot)
        impact_t = None
        if scales:
            pk2 = max(range(len(scales)), key=lambda i: scales[i][1])
            for s_ in scales[pk2:]:
                if s_[1] <= 0.955:
                    impact_t = s_[0]
                    break
        boom_perf = (boom or {}).get("boomPerf")
        boom_count = slam_state.get("slamBoomCount")
        delta = (boom_perf - impact_t) if (boom_perf is not None and impact_t is not None) else None
        check(delta is not None and abs(delta) <= 50 and boom_count == 1 and (boom or {}).get("scheduled") is True,
              "live_title_slam_boom_lands_with_visual_impact_within_50ms_exactly_once",
              {"boomPerf": boom_perf, "visualImpactPerf": impact_t, "deltaMs": delta, "boomCount": boom_count, "boom": boom})
        check(len(slide_violations) == 0, "live_no_sprite_sliding_during_arrival",
              "0 slide violations" if not slide_violations else str(slide_violations[:5]))
        check(title_slam_seen, "live_title_slam_letterbox_and_fall_three_burn_four_shown", f"title_slam_seen={title_slam_seen}")
        pre_st = await vpg.evaluate("() => { var A = window.AUDIO && window.AUDIO.st; var b = A && A.mbuf && A.mbuf.c2complex; return { c2Predecoded: !!(b && b.duration > 150), dur: b ? +b.duration.toFixed(1) : 0, pinned: !!(A && A.c2pre), strm: !!(A && A.strm) }; }")
        check(pre_st["c2Predecoded"] and title_pre.get("c2Predecoded") is True, "live_c2complex_predecoded_before_title_slam", {"atTitleSlam": title_pre, "after": pre_st})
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

        check(dlg_lines_advanced > 0 and not truncated_clicks,
              "live_walkthrough_dialogue_fully_typed_before_advance",
              {"linesAdvanced": dlg_lines_advanced, "waitsForTyping": len(dlg_waits), "truncatedClicks": truncated_clicks})

        # GG-290 QC Fix #2: metallic doors slide shut at bridge start, stay shut through the ride, slide open over the live plaza (no black cut)
        doors = await vpg.evaluate("() => window.__gg290doors || []")
        br = [d for d in doors if d["phase"] in ("train_bridge",)]
        start_open = [d for d in br[:40] if d["cov"] < 0.15]
        mid = br[len(br) // 3: (2 * len(br)) // 3] if br else []
        mid_shut = bool(mid) and all(d["cov"] > 0.95 for d in mid)
        closing_motion = any(0.15 <= d["cov"] <= 0.9 for d in br[:60])
        # end: after the bridge element turns transparent, doors move from shut to open while the plaza shows
        tail = [d for d in doors if d["bgA"] < 0.5 or d["phase"] == "plaza_arrival"]
        opening_motion = any(0.1 <= d["cov"] <= 0.9 for d in tail)
        end_open = bool(tail) and tail[-1]["cov"] < 0.15
        black_at_end = [d for d in br if d["black"] > 0.05 and d["t"] > (br[0]["t"] + 1500)] if br else []
        wins_ok = bool(br) and all(d["wins"] == 2 for d in br)
        check(bool(start_open) and closing_motion and mid_shut and wins_ok,
              "live_bridge_metallic_doors_slide_shut_at_start",
              {"bridgeFrames": len(br), "startOpenFrames": len(start_open), "closingMotionSeen": closing_motion, "midRideShut": mid_shut, "glassPanes": wins_ok})
        check(opening_motion and end_open and not black_at_end,
              "live_bridge_doors_slide_open_over_live_plaza_no_black_cut",
              {"tailFrames": len(tail), "openingMotionSeen": opening_motion, "endOpen": end_open, "blackFramesLateInBridge": len(black_at_end), "tailCov": [d["cov"] for d in tail[::max(1, len(tail)//8)]]})

        # GG-290 QC Fix #5: ~10-15s showcase of the Retina binder, poses and Crafting New dots, recorded in the same 1x video
        show = {}
        await J(vpg, """(function(){
            if (window.FFF_SS && window.FFF_SS.giveCard) { for (var i = 1; i <= 60; i++) window.FFF_SS.giveCard('ss_' + (i < 10 ? '0' + i : '' + i), true); }
            var h = (typeof herbS === 'function') ? herbS() : (SAVE.herbs = SAVE.herbs || {});
            h.leaf = 4; h.ginger = 2; h.gauze = 3; h.tape = 2; delete SAVE.cfNewIng; save();
            return 1; })()""")
        await vpg.evaluate("() => window.FFF_SS_BINDER.open({ from: 'menu' })")
        await vpg.wait_for_timeout(1800)
        show["binder"] = await vpg.evaluate("() => { var ov = document.getElementById('ssb-ov'); return ov ? ov.querySelectorAll('img.ssb-webp').length : 0; }")
        await vpg.click('#ssb-ov .ssb-slot[data-id="ss_01"]')
        await vpg.wait_for_timeout(1800)
        show["dossier"] = await vpg.evaluate("() => !!document.getElementById('ssb-mo')")
        await vpg.evaluate("() => { window.FFF_SS_BINDER.closeCard(); window.FFF_SS_BINDER.close(); }")
        await vpg.wait_for_timeout(400)
        await vpg.evaluate("() => window.FFF_FOLIO.open('equip')")
        await vpg.wait_for_timeout(500)
        await vpg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Ryo/.test(x.innerText); }); if (b) b.click(); }""")
        await vpg.wait_for_timeout(1400)
        show["eqRyo"] = await vpg.evaluate("() => { var d = document.querySelector('#wpause .doll-art'); return d ? getComputedStyle(d).backgroundImage.indexOf('ryo_equip_fullbody.webp') >= 0 : false; }")
        await vpg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Aoi/.test(x.innerText); }); if (b) b.click(); }""")
        await vpg.wait_for_timeout(1400)
        show["eqAoi"] = await vpg.evaluate("() => { var d = document.querySelector('#wpause .doll-art'); return d ? getComputedStyle(d).backgroundImage.indexOf('aoi_equip_fullbody.webp') >= 0 : false; }")
        await vpg.evaluate("() => window.FFF_FOLIO.open('player')")
        await vpg.wait_for_timeout(400)
        await vpg.click('#wpause .ph-switch button[data-ch="ryo"]')
        await vpg.wait_for_timeout(1300)
        show["plRyo"] = await vpg.evaluate("() => { var im = document.querySelector('#wpause .cf-player-pose img, #wpause .mx-hero img'); return !!(im && /ryo_equip_fullbody/.test(im.getAttribute('src') || '')); }")
        await vpg.click('#wpause .ph-switch button[data-ch="aoi"]')
        await vpg.wait_for_timeout(1300)
        show["plAoi"] = await vpg.evaluate("() => { var im = document.querySelector('#wpause .cf-player-pose img, #wpause .mx-hero img'); return !!(im && /aoi_equip_fullbody/.test(im.getAttribute('src') || '')); }")
        await vpg.evaluate("() => window.FFF_FOLIO.open('bag')")
        await vpg.wait_for_timeout(400)
        await vpg.click('#wpause .ph-tabs button[data-s="ing"]')
        await vpg.wait_for_timeout(1600)
        show["dotsFirst"] = await vpg.evaluate("() => document.querySelectorAll('#wpause .cf-new-dot').length")
        await vpg.click('#wpause .ph-tabs button[data-s="heal"]')
        await vpg.wait_for_timeout(700)
        await vpg.click('#wpause .ph-tabs button[data-s="ing"]')
        await vpg.wait_for_timeout(1600)
        show["dotsSecond"] = await vpg.evaluate("() => document.querySelectorAll('#wpause .cf-new-dot').length")
        await vpg.evaluate("() => { var b = document.querySelector('#wpause [data-a=close], #wpause .ph-x'); if (b) b.click(); }")
        await vpg.wait_for_timeout(900)
        check(show.get("binder") == 60 and show.get("dossier") and show.get("eqRyo") and show.get("eqAoi") and show.get("plRyo") and show.get("plAoi")
              and show.get("dotsFirst", 0) >= 1 and show.get("dotsSecond") == 0,
              "live_walkthrough_showcase_binder_dossier_poses_newdots", show)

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
    # GGD-477: Ban platform position check (beside this file), wired in the same way
    bp = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "gg290_ban_platform_position_check.py")],
                        capture_output=True, text=True)
    bp_line = next((ln for ln in bp.stdout.splitlines() if ln.startswith("SUMMARY:")), "no summary")
    for ln in bp.stdout.splitlines():
        if ln.startswith("[FAIL]"):
            print(ln[:600], flush=True)
    check(bp.returncode == 0, "ban_platform_position_ryo_aoi_stop_at_ban_window_doors_miss_all_paths_both_sizes", bp_line)
    # GGD-477: focused checks (beside this file), wired in the same way as the Ban platform position check
    for fn, nm in (("gg290_door_sound_check.py", "door_sound"),
                   ("gg290_facing_check.py", "facing_first_visible_town_frame"),
                   ("gg290_title_card_check.py", "title_card_chapter_two"),
                   ("gg290_train_once_check.py", "train_once_ban_train_real_route"),
                   ("gg290_city_order_check.py", "city_order_after_black"),
                   ("gg290_tb_shout_check.py", "tb_shout_caption_removed"),
                   ("gg290_boarding_check.py", "boarding_second_train_approved_design"),
                   ("gg290_no_school_flash_check.py", "no_school_flash_journal_continue_my_save")):
        sub = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), fn)],
                             capture_output=True, text=True)
        sub_line = next((ln for ln in sub.stdout.splitlines() if ln.startswith("SUMMARY:")), "no summary")
        for ln in sub.stdout.splitlines():
            if ln.startswith("[FAIL]"):
                print(f"{nm}: " + ln[:600], flush=True)
        if sub.returncode != 0 and sub_line == "no summary":
            print(f"{nm}: " + (sub.stderr or "")[-600:], flush=True)
        check(sub.returncode == 0, nm, sub_line)
    pas = sum(1 for ok, _, _ in results if ok)
    fai = sum(1 for ok, _, _ in results if not ok)
    print(f"SUMMARY: {pas} PASS, {fai} FAIL", flush=True)
    sys.exit(0 if fai == 0 else 1)


if __name__ == "__main__":
    main()
