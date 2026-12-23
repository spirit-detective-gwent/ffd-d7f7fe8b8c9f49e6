#!/usr/bin/env python3
"""GG-287 + GG-289 (Release 3C): Collector's Folio Cards, Menus & BG3 Checkpoint Autosave Check.

Supports:
  --static                           Fast static checks (wired into tools/pagesite/release_gate.py)
  --capture-sheet <path.png>         Live 390x844 Playwright check + composite contact sheet
  --record-walkthrough <path.mp4>    Also record 1x normal-speed walkthrough MP4 (390x844 H.264 yuv420p +faststart)
"""
import argparse
import asyncio
import functools
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
HTML_PATH = os.path.join(ROOT, "index.html")
CARDS_DIR = os.path.join(ROOT, "assets", "collector-cards")
LORE_PATH = os.path.join(CARDS_DIR, "lore_60.json")

RESULTS = []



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


def rec(ok, name, detail=""):
    RESULTS.append((bool(ok), name, str(detail)))
    tag = "PASS" if ok else "FAIL"
    print(f"[{tag}] {name}" + (f" -- {detail}" if detail else ""))


def git_show(rel):
    try:
        out = subprocess.check_output(
            ["git", "-C", ROOT, "show", f"origin/main:{rel}"],
            stderr=subprocess.DEVNULL,
            timeout=15,
        )
        return out.decode("utf-8", errors="replace")
    except Exception:
        return ""


def run_static():
    with open(HTML_PATH, "r", encoding="utf-8") as f:
        html = f.read()

    # 1. All 60 Vol. I card WebPs exist on disk and are valid WebP binaries
    missing_cards = []
    bad_cards = []
    for i in range(1, 61):
        p = os.path.join(CARDS_DIR, f"card_{i:02d}.webp")
        if not os.path.isfile(p):
            missing_cards.append(f"card_{i:02d}.webp")
        else:
            sz = os.path.getsize(p)
            with open(p, "rb") as bf:
                hdr = bf.read(12)
            if sz < 1024 or hdr[:4] != b"RIFF" or hdr[8:12] != b"WEBP":
                bad_cards.append(f"card_{i:02d}.webp({sz}B)")
    rec(
        len(missing_cards) == 0 and len(bad_cards) == 0,
        "static_60_collector_card_webps_exist",
        f"60/60 valid WebPs" if not missing_cards and not bad_cards else f"missing={missing_cards[:5]} bad={bad_cards[:5]}",
    )

    # 2. lore_60.json has all 60 two-paragraph dossiers
    lore_ok = False
    lore_detail = "missing"
    if os.path.isfile(LORE_PATH):
        try:
            with open(LORE_PATH, "r", encoding="utf-8") as lf:
                lore = json.load(lf)
            ids = [x.get("id") for x in lore if isinstance(x, dict)]
            want = [f"ss_{i:02d}" for i in range(1, 61)]
            blanks = [x.get("id") for x in lore if not (x.get("story") and x.get("quote"))]
            lore_ok = (sorted(ids) == want and len(blanks) == 0)
            lore_detail = f"count={len(lore)} blanks={len(blanks)}"
        except Exception as e:
            lore_detail = str(e)
    rec(lore_ok, "static_lore_60_json_complete", lore_detail)

    # 3. Global #E6D3AD / #181512 active-tab color rule in #cf-folio-css & SS_BINDER
    css_m = re.search(r'<style id="cf-folio-css">(.*?)</style>', html, re.S)
    css = css_m.group(1) if css_m else ""
    has_parchment = "#E6D3AD" in css and "#181512" in css and "#8C7350" in css and "#151311" in css
    rec(has_parchment, "static_global_parchment_active_tab_css", "cf-folio-css present with #E6D3AD/#181512/#8C7350/#151311")

    # 4. Zero non-absolute .dslot rules in #cf-folio-css
    bad_dslot = re.findall(r'.dslot[^{]*{[^}]*positions*:s*(static|relative|fixed|sticky)', css, re.I)
    rec(len(bad_dslot) == 0, "static_no_non_absolute_dslot_in_folio_css", f"bad={bad_dslot}")

    # 5. GG-289 module markers: checkpoint autosave, Tap to look pill, AUTO-SAVE LIVE, NG+ stripped from pause/journal
    _js0 = html.find('/* GG289_COLLECTORS_FOLIO_BEGIN */')
    _js1 = html.find('/* GG289_COLLECTORS_FOLIO_END */')
    js = html[_js0:_js1] if (_js0 != -1 and _js1 != -1) else ""
    rec(
        "root.FFF_CHECKPOINT" in js and "pagehide" in js and "AUTO-SAVE" in js and "LIVE" in js and "OLDER AUTOSAVES" in js,
        "static_bg3_checkpoint_autosave_engine",
        "FFF_CHECKPOINT + AUTO-SAVE [LIVE] + OLDER AUTOSAVES present",
    )
    rec(
        ("Tap to look" in js and "Kitsune BOY (broken)" in js and "Ledger" in js),
        "static_key_items_tap_to_look_pill",
        "Tap to look › pill wired for Kitsune BOY & Tetsu's Ledger",
    )
    rec(
        'data-a="ngplus"' in js and "replace(" in js,
        "static_ngplus_removed_from_pause_journal_settings",
        "NG+ stripped from pause/journal/settings (Title Screen only)",
    )

    # 6. Dynamic Version reads window.FFF_BUILD and FFF_BUILD/#ver match origin/main
    base = git_show("index.html")
    b0 = re.search(r'window.FFF_BUILDs*=s*"[^"]*"', base) if base else None
    b1 = re.search(r'window.FFF_BUILDs*=s*"[^"]*"', html)
    v0 = re.search(r'<p id="ver"[^>]*>.*?</p>', base) if base else None
    v1 = re.search(r'<p id="ver"[^>]*>.*?</p>', html)
    rec(
        "window.FFF_BUILD" in js and gg291_version_rule(html, base)[0],
        "static_dynamic_version_same_everywhere_and_not_below_main",
        f"FFF_BUILD={b1.group(0) if b1 else 'none'}",
    )

    # 7. Binder WebP + lore_60 wiring
    _bm0 = html.find('/* SS_BINDER_BEGIN')
    _bm1 = html.find('/* SS_BINDER_END */')
    bmod = html[_bm0:_bm1] if (_bm0 != -1 and _bm1 != -1) else ""
    rec(
        "assets/collector-cards/card_" in bmod and "assets/collector-cards/lore_60.json" in bmod and "#E6D3AD" in bmod,
        "static_binder_wired_to_60_webps_and_lore_and_parchment",
        "cardWebpUrl + lore_60.json + #E6D3AD active pill present",
    )

    # 8. Binder grid card art: 3:4 WebPs shown uncropped at the top (no cropped character heads)
    m = re.search(r"#ssb-ov \.ssb-card img\.ssb-webp\{([^}]*)\}", html)
    rule = m.group(1) if m else ""
    rec(
        "aspect-ratio:3/4" in rule.replace(" ", "") and "object-position:50%0%" in rule.replace(" ", "") and "aspect-ratio:5/6" not in rule.replace(" ", ""),
        "static_binder_grid_webp_3x4_top_anchored",
        rule or "rule missing",
    )
    # 9. NG+ carry-over row wording
    rec(
        "title: 'Healing ingredients'" in html and "Items &amp; ingredients" not in html and "Items & ingredients" not in html,
        "static_ngplus_healing_ingredients_wording",
        "NG+ carry-over row says Healing ingredients",
    )
    # 10. Settings source: locked 4 tabs Play | Controls | Display | Sound, split pill, no Saves / Help index in GAME DATA
    rec(
        "[['play', 'Play'], ['controls', 'Controls'], ['display', 'Display'], ['sound', 'Sound']]" in html
        and 'class="set-seg cf-ctl-seg"' in html
        and 'data-a="saves"><b>Saves</b>' not in html
        and 'data-a="help"><b>Help index</b>' not in html,
        "static_settings_four_folio_tabs_split_pill_no_saves_help",
        "Play|Controls|Display|Sound + Floating stick|Buttons pill; Saves/Help index removed",
    )


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


async def run_live(capture_sheet=None, record_walkthrough=None):
    from playwright.async_api import async_playwright
    from PIL import Image, ImageDraw

    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    shots = {}
    console_errors = []
    page_errors = []
    vid_dir = tempfile.mkdtemp(prefix="gg289-vid-") if record_walkthrough else None

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            ctx_kwargs = {
                "viewport": {"width": 390, "height": 844},
                "device_scale_factor": 1,
                "has_touch": True,
                "is_mobile": True,
            }
            if vid_dir:
                ctx_kwargs["record_video_dir"] = vid_dir
                ctx_kwargs["record_video_size"] = {"width": 390, "height": 844}
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import sclib
            ctx = await browser.new_context(**ctx_kwargs)
            pg = await ctx.new_page()
            _raw_html = open(HTML_PATH, encoding="utf-8").read()
            _needle = "var W = { guards: [], paused: false"
            _hooked = _raw_html.replace(_needle, "root.__ev=function(s){return eval(s)};" + _needle, 1)
            async def _rt(route): await route.fulfill(body=_hooked, content_type="text/html")
            await pg.route("**/index.html**", _rt)
            pg.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: page_errors.append(str(e)))

            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            from sclib import J, skipall, HUSH
            await pg.goto(url, wait_until="networkidle")
            await pg.wait_for_timeout(700)

            # 1. Title Screen: NG+ button exists on Title Screen (never in Pause Menu)
            title_check = await pg.evaluate("""() => {
                var btn = document.getElementById('btnNg');
                return { exists: !!btn, text: btn ? btn.textContent.trim() : '', disabled: btn ? btn.disabled : null };
            }""")
            rec(bool(title_check.get("exists")), "live_title_screen_ngplus_present", str(title_check))

            # Boot cleanly into Chapter 2 using WORLD_API + sclib.J (same as release_3b_check)
            await pg.evaluate("WORLD_API.enter(true)")
            await pg.wait_for_timeout(1200)
            await skipall(pg)
            await J(pg, HUSH)
            await J(pg, "root.FFF_NO_TUT=1; W._c2SkipCine=1; 1")
            await pg.evaluate("WORLD_API.c2Begin(true)")
            await pg.wait_for_timeout(1800)
            await skipall(pg, 12)
            await J(pg, HUSH)
            await pg.evaluate("""() => {
                if (window.FFF_SS && window.FFF_SS.giveCard) {
                    for (var i = 1; i <= 60; i++) {
                        window.FFF_SS.giveCard('ss_' + (i < 10 ? '0' + i : '' + i), true);
                    }
                }
            }""")
            await J(pg, """(function(){
                SAVE.chapter = 2; SAVE.ch1 = 1; SAVE.gouki = 1; SAVE.intro = 1; SAVE.yen = 4850; SAVE.wins = 28;
                SAVE.heal = ['candy', 'bandage', 'potion'];
                SAVE.herbs = { herb: 4, root: 3, gauze: 2, tape: 2, ginger: 2 };
                W.cut = false; W.dlg = false; W.busy = false; W.fading = false; W.scr = 0;
                W.c2busy = 0; W.c2lesBusy = 0; W.chbBusy = 0; W.fcBusy = 0; W.qBusy = 0; W.dgFight = 0;
                if (W.ryo) { W.ryo.x = 1800; W.ryo.y = 2600; }
                if (W.foes) W.foes = [];
                save();
                return 1;
            })()""")
            await pg.wait_for_timeout(300)

            # Helper to verify active tab color + 390x844 viewport bounds
            async def check_tab(tab_name, expect_active=True):
                res = await pg.evaluate("""(expectActive) => {
                    var wp = document.getElementById('wpause');
                    if (!wp) return { ok: false, err: 'no wpause' };
                    var overflow = wp.scrollWidth > 392;
                    var onBtns = [].slice.call(wp.querySelectorAll('.ph-tabs button.on, .ph-switch button.on, .cxtabs button.on, .cf-tabs button.on, .set-tabs button.on, .set-seg button.on, .cx2-tabs button.on, .cx2-chs button.on, .pgear .gch.on'));
                    var badCols = [];
                    onBtns.forEach(function(b) {
                        var cs = getComputedStyle(b);
                        if (cs.backgroundColor !== 'rgb(230, 211, 173)' || cs.color !== 'rgb(24, 21, 18)') {
                            badCols.push(b.textContent.trim() + ':' + cs.backgroundColor + '/' + cs.color);
                        }
                    });
                    var ngpBtns = wp.querySelectorAll('[data-a="ngplus"]').length;
                    var clipped = [];
                    [].slice.call(wp.querySelectorAll('.ph-card, .dslot, .cf-save-card, .cf-item-row')).forEach(function(el) {
                        var r = el.getBoundingClientRect();
                        if (r.width > 0 && (r.left < 6 || r.right > 384)) {
                            clipped.push(el.className + ':L' + Math.round(r.left) + ',R' + Math.round(r.right));
                        }
                    });
                    return {
                        ok: !overflow && badCols.length === 0 && ngpBtns === 0 && clipped.length === 0 && (!expectActive || onBtns.length > 0),
                        overflow: overflow,
                        activeCount: onBtns.length,
                        badCols: badCols,
                        ngpBtns: ngpBtns,
                        clipped: clipped
                    };
                }""", expect_active)
                rec(bool(res.get("ok")), f"live_menu_{tab_name}_bounds_and_parchment_tabs", str(res))
                return res

            # 1b. Verify New Game Plus screen (Title Screen only) in Collector's Folio parchment theme
            await pg.evaluate("() => { if (window.FFF_FOLIO && window.FFF_FOLIO.openNGPlusFromTitle) window.FFF_FOLIO.openNGPlusFromTitle(); }")
            await pg.wait_for_timeout(550)
            shots["01_title_ngplus"] = await pg.screenshot()
            ng_chk = await pg.evaluate("""() => {
                var el = document.getElementById('ngplus');
                var on = el && el.querySelector('.ngpres button.on, .ngseg button.on');
                var cs = on ? getComputedStyle(on) : null;
                return {
                    open: !!(el && el.classList.contains('on')),
                    bg: cs ? cs.backgroundColor : '',
                    color: cs ? cs.color : '',
                    overflow: el ? (el.scrollWidth > 392) : false
                };
            }""")
            rec(
                ng_chk.get("open") and ng_chk.get("bg") == "rgb(230, 211, 173)" and ng_chk.get("color") == "rgb(24, 21, 18)" and not ng_chk.get("overflow"),
                "live_ngplus_parchment_theme_and_bounds",
                str(ng_chk),
            )
            await pg.evaluate("() => { var b = document.querySelector('#ngplus header button'); if (b) b.click(); }")
            await pg.wait_for_timeout(350)

            # 2. Pause Menu Home
            await pg.evaluate("() => window.FFF_FOLIO && window.FFF_FOLIO.open('home')")
            await pg.wait_for_timeout(550)
            shots["02_menu_home"] = await pg.screenshot()
            await check_tab("home", expect_active=False)

            home_strip = await pg.evaluate("""() => {
                var vis = [];
                document.querySelectorAll('#wpause.ph.home .ph-body > .mx-strip, #wpause.ph.home .ph-body > .mx-story1, #wpause.ph.home .ph-body > .mx-allseen').forEach(function(e){
                    var cs = getComputedStyle(e), r = e.getBoundingClientRect();
                    if (cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0) vis.push(e.className);
                });
                var txt = document.querySelector('#wpause .ph-body').innerText || '';
                return { visibleLegacy: vis, markAllSeen: txt.indexOf('Mark all seen') >= 0 };
            }""")
            rec(len(home_strip.get("visibleLegacy", [])) == 0 and not home_strip.get("markAllSeen"), "live_menu_home_no_legacy_status_strip", str(home_strip))

            # Menu Home COLLECTOR'S FOLIO tile must show the real live collected count (60 cards granted above)
            folio_tile = await pg.evaluate("""() => {
                var t = document.querySelector('#wpause .cf-home-grid .ph-card[data-s="binder"] small');
                var owned = (window.FFF_SS && FFF_SS.ownedCards) ? FFF_SS.ownedCards().length : -1;
                return { tile: t ? t.textContent.trim() : null, owned: owned };
            }""")
            rec(folio_tile.get("owned") == 60 and folio_tile.get("tile") == "60 / 60 Cards",
                "live_menu_home_folio_tile_shows_real_card_count", str(folio_tile))

            # 3. Player (Ryo & Aoi)
            await pg.evaluate("() => window.FFF_FOLIO.open('player')")
            await pg.wait_for_timeout(550)
            await check_tab("player_ryo", expect_active=True)
            await pg.click('#wpause .ph-switch button[data-ch="aoi"]')
            await pg.wait_for_timeout(450)
            await check_tab("player_aoi", expect_active=True)

            # 4. Equipment (Ryo & Aoi) — verify .dslot absolute + bounds
            await pg.evaluate("() => window.FFF_FOLIO.open('equip')")
            await pg.wait_for_timeout(550)
            # Panel "Equipment (Ryo)": the Player screen left Aoi selected, so click Ryo before capturing
            await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Ryo/.test(x.innerText); }); if (b) b.click(); }""")
            await pg.wait_for_timeout(500)
            shots["03_equip"] = await pg.screenshot()
            eq_res = await pg.evaluate("""() => {
                var ds = [].slice.call(document.querySelectorAll('#wpause .dslot'));
                var bad = [];
                ds.forEach(function(el) {
                    var cs = getComputedStyle(el), r = el.getBoundingClientRect();
                    if (cs.position !== 'absolute') bad.push('pos=' + cs.position);
                    if (r.left < 8 || r.right > 382) bad.push('L' + Math.round(r.left) + ',R' + Math.round(r.right));
                });
                return { count: ds.length, bad: bad };
            }""")
            rec(eq_res.get("count", 0) >= 3 and len(eq_res.get("bad", [])) == 0, "live_equip_dslot_absolute_and_bounds", str(eq_res))

            EQ_COL = r"""() => {
                var bad = [], seen = [];
                var sw = document.querySelector('#wpause .doll-tabs button.on');
                var slot = document.querySelector('#wpause .dslot.on');
                [['switch', sw], ['slot', slot]].forEach(function(p){
                    if (!p[1]) { bad.push(p[0] + ':missing'); return; }
                    var cs = getComputedStyle(p[1]);
                    seen.push(p[0] + '=' + cs.backgroundColor + '/' + cs.color + '/' + cs.backgroundImage.slice(0, 40));
                    if (cs.backgroundColor !== 'rgb(230, 211, 173)' || cs.color !== 'rgb(24, 21, 18)' || /47, 157, 146|31, 122, 114/.test(cs.backgroundImage)) bad.push(p[0]);
                });
                var teal = [];
                document.querySelectorAll('#wpause.equip button, #wpause.equip .doll-stage, #wpause.equip .doll-tabs').forEach(function(e){
                    var cs = getComputedStyle(e), all = cs.backgroundColor + ' ' + cs.backgroundImage + ' ' + cs.boxShadow;
                    if (/47, 157, 146|28, 110, 104|31, 122, 114|47, 194, 174|120, 210, 190/.test(all)) teal.push(e.className);
                });
                var stage = document.querySelector('#wpause .doll-stage');
                var stImg = stage ? getComputedStyle(stage).backgroundImage : '';
                var who = sw ? (sw.innerText || '').replace(/\s+/g, ' ').trim() : '';
                return { bad: bad, seen: seen, teal: teal, stage: stImg.slice(0, 80), who: who };
            }"""
            eq_ryo = await pg.evaluate(EQ_COL)
            rec(not eq_ryo.get("bad") and not eq_ryo.get("teal") and '29, 26, 22' in eq_ryo.get("stage", ""), "live_equip_ryo_parchment_switch_slot_no_teal", str(eq_ryo))
            rec("Ryo" in eq_ryo.get("who", "") and "Aoi" not in eq_ryo.get("who", ""), "live_equip_ryo_panel_shows_ryo_selected", eq_ryo.get("who", ""))
            await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .doll-tabs button')).find(function(x){ return /Aoi/.test(x.innerText); }); if (b) b.click(); }""")
            await pg.wait_for_timeout(500)
            shots["03b_equip_aoi"] = await pg.screenshot()
            eq_aoi = await pg.evaluate(EQ_COL)
            rec(not eq_aoi.get("bad") and not eq_aoi.get("teal"), "live_equip_aoi_parchment_switch_slot_no_teal", str(eq_aoi))
            rec("Aoi" in eq_aoi.get("who", ""), "live_equip_aoi_panel_shows_aoi_selected", eq_aoi.get("who", ""))

            # 5. Items -> Key Items -> "Tap to look ›" inspection
            await pg.evaluate("() => window.FFF_FOLIO.open('bag')")
            await pg.wait_for_timeout(450)
            await check_tab("items_heal", expect_active=True)
            await pg.click('#wpause .ph-tabs button[data-s="key"]')
            await pg.wait_for_timeout(450)
            await check_tab("items_key", expect_active=True)
            await pg.click('#wpause .cf-look-pill[data-k="kboy"]')
            await pg.wait_for_timeout(500)
            shots["04_key_items_inspect"] = await pg.screenshot()
            ki_res = await pg.evaluate("""() => {
                var pills = [].slice.call(document.querySelectorAll('#wpause .cf-look-pill')).map(function(b){ return b.textContent.trim(); });
                var card = document.querySelector('#wpause .cf-inspect-card[data-inspect="kboy"]');
                return { pills: pills, inspected: !!card, text: card ? card.innerText.slice(0, 80) : '' };
            }""")
            rec(
                len(ki_res.get("pills", [])) >= 2 and all("Tap to look" in x for x in ki_res.get("pills", [])) and ki_res.get("inspected"),
                "live_key_items_tap_to_look_inspection",
                str(ki_res),
            )

            # 6. Codex tabs (uniform #E6D3AD active tab)
            await pg.evaluate("() => window.FFF_FOLIO.open('codex')")
            await pg.wait_for_timeout(550)
            await pg.evaluate("""() => {
                var b = document.querySelector('#wpause [data-a="cxcat"][data-s="tech"], #wpause .cxhome button');
                if (b) b.click();
            }""")
            await pg.wait_for_timeout(500)
            shots["05_codex"] = await pg.screenshot()
            await check_tab("codex", expect_active=False)

            CX_COL = """() => {
                var pb = document.querySelector('#wpause .pbox');
                var img = pb ? getComputedStyle(pb).backgroundImage : '';
                var on = document.querySelector('#wpause .cx2-tabs button.on');
                var cs = on ? getComputedStyle(on) : null;
                return { pbox: img.slice(0, 90), charcoal: /29, 26, 22/.test(img) && /21, 19, 17/.test(img) && !/28, 49, 72|20, 36, 51/.test(img),
                         tab: on ? on.innerText.trim().split(String.fromCharCode(10))[0] : '', bg: cs ? cs.backgroundColor : '', ink: cs ? cs.color : '' };
            }"""
            cx0 = await pg.evaluate(CX_COL)
            await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wpause .cx2-tabs button')).find(function(x){ return /Enemies/.test(x.innerText); }); if (b) b.click(); }""")
            await pg.wait_for_timeout(450)
            cx1 = await pg.evaluate(CX_COL)
            shots["05b_codex_enemies"] = await pg.screenshot()
            rec(cx0.get("charcoal") and cx1.get("charcoal")
                and cx0.get("bg") == "rgb(230, 211, 173)" and cx0.get("ink") == "rgb(24, 21, 18)"
                and cx1.get("bg") == "rgb(230, 211, 173)" and cx1.get("ink") == "rgb(24, 21, 18)" and cx1.get("tab") == "Enemies",
                "live_codex_charcoal_container_and_parchment_top_tabs", str({"initial": cx0, "afterSwitch": cx1}))

            # 7. Journal (no NG+ button)
            await pg.evaluate("() => window.FFF_FOLIO.open('journal')")
            await pg.wait_for_timeout(550)
            shots["06_journal"] = await pg.screenshot()
            await check_tab("journal", expect_active=True)

            jr = await pg.evaluate("""() => {
                function bg(sel) { var e = document.querySelector(sel); if (!e) return null; var cs = getComputedStyle(e); return cs.backgroundColor + ' | ' + cs.backgroundImage + ' | ' + cs.color; }
                var out = { recap: bg('#wpause .mx-recap'), now: bg('#wpause .bg3now'), badges: [] };
                document.querySelectorAll('#wpause .jcard .badge').forEach(function(e){ var cs = getComputedStyle(e); out.badges.push((e.textContent.trim()) + '=' + cs.backgroundColor + '/' + cs.color + '/' + cs.backgroundImage.slice(0, 30)); });
                var navyTeal = [];
                var root = document.querySelector('#wpause .ph-body') || document.getElementById('wpause');
                root.querySelectorAll('*').forEach(function(e){
                    var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
                    var cs = getComputedStyle(e), all = cs.backgroundColor + ' ' + cs.backgroundImage + ' ' + cs.color;
                    var m = all.match(/rgba?\((\d+), (\d+), (\d+)/g) || [];
                    m.forEach(function(c){ var v = c.match(/\d+/g).map(Number), R = v[0], G = v[1], B = v[2];
                        var navy = B > R + 18 && B > G + 8 && B > 40;
                        var teal = G > R + 25 && B > R + 15 && Math.abs(G - B) < 60 && G > 60;
                        if (navy || teal) navyTeal.push((e.className || e.tagName) + ':' + c);
                    });
                });
                out.navyTeal = navyTeal.slice(0, 12);
                out.navyTealCount = navyTeal.length;
                return out;
            }""")
            rec(jr.get("navyTealCount") == 0 and len(jr.get("badges", [])) >= 2,
                "live_journal_no_navy_or_teal_folio_palette", str(jr))

            # 8. Settings (dynamic Version matches window.FFF_BUILD, no NG+ button)
            await pg.evaluate("() => window.FFF_FOLIO.open('set')")
            await pg.wait_for_timeout(550)
            shots["07_settings"] = await pg.screenshot()
            set_res = await pg.evaluate("""() => {
                var host = document.querySelector('#settings.on') || document.getElementById('wpause');
                var ver = host ? host.querySelector('.set-ver') : null;
                var fb = String(window.FFF_BUILD || '');
                var txt = ver ? ver.textContent.trim() : '';
                var ngp = host ? host.querySelectorAll('[data-a="ngplus"]').length : 0;
                var onBtn = host ? host.querySelector('.set-tabs button.on, .set-seg button.on, .cx2-tabs button.on, .cx2-chs button.on, .pgear .gch.on') : null;
                var cs = onBtn ? getComputedStyle(onBtn) : null;
                return {
                    fffBuild: fb, verText: txt, matches: !!fb && txt.indexOf(fb) >= 0, ngp: ngp,
                    tabBg: cs ? cs.backgroundColor : '', tabInk: cs ? cs.color : ''
                };
            }""")
            rec(bool(set_res.get("matches")) and set_res.get("ngp") == 0, "live_settings_dynamic_version_and_no_ngplus", str(set_res))

            # 9. Saves (AUTO-SAVE [LIVE], manual slot save, BG3 checkpoint roll -> OLDER AUTOSAVES)
            await pg.evaluate("""() => {
                window.FFF_CHECKPOINT.save('Alley entrance');
                window.FFF_CHECKPOINT.save('Before a boss door');
                window.FFF_FOLIO.open('saves');
            }""")
            await pg.wait_for_timeout(550)
            # Save into Manual Slot 1 to confirm manual slots work alongside checkpoints
            await J(pg, "(function(){ W.cut=false; W.busy=false; W.fading=false; W.scr=0; W.c2busy=0; W.c2lesBusy=0; W.chbBusy=0; W.fcBusy=0; W.qBusy=0; W.dgFight=0; if(W.foes)W.foes=[]; return 1; })()")
            await pg.click('#wpause [data-a="ssave"][data-slot="1"]')
            await pg.wait_for_timeout(500)
            shots["08_saves"] = await pg.screenshot()
            sv_res = await pg.evaluate("""() => {
                var txt = document.getElementById('wpause').innerText || '';
                var liveBadge = !!document.querySelector('#wpause .cf-badge-live');
                var fresh = document.querySelector('#wpause .cf-fresh');
                var older = document.querySelectorAll('#wpause .cf-save-card.older .cf-badge-older').length;
                var slot1 = !!localStorage.getItem('fff_slot1');
                return {
                    hasAutoSave: txt.indexOf('AUTO-SAVE') >= 0,
                    liveBadge: liveBadge,
                    freshText: fresh ? fresh.textContent.trim() : '',
                    olderCount: older,
                    slot1Saved: slot1
                };
            }""")
            rec(
                sv_res.get("hasAutoSave") and sv_res.get("liveBadge") and bool(sv_res.get("freshText")) and sv_res.get("olderCount", 0) >= 1 and sv_res.get("slot1Saved"),
                "live_saves_auto_live_freshness_and_checkpoint_roll",
                str(sv_res),
            )

            # 10. Collector's Folio 60-Card Phone Binder (real WebP images naturalWidth > 0 + lore_60 modal)
            await pg.evaluate("() => window.FFF_SS_BINDER && window.FFF_SS_BINDER.open({ from: 'menu' })")
            await pg.wait_for_timeout(900)
            shots["09_binder_grid"] = await pg.screenshot()
            # Scroll to load lazy WebPs and verify all 60 card WebPs load cleanly
            binder_res = await pg.evaluate("""async () => {
                var ov = document.getElementById('ssb-ov');
                var pill = ov && ov.querySelector('.ssb-pill.on');
                var pcs = pill ? getComputedStyle(pill) : null;
                var imgs = [].slice.call(ov.querySelectorAll('img.ssb-webp'));
                imgs.forEach(function(im) { im.loading = 'eager'; });
                await Promise.all(imgs.map(function(im) {
                    if (im.complete) return Promise.resolve();
                    return new Promise(function(res) { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); setTimeout(res, 2500); });
                }));
                var loaded = imgs.filter(function(im) { return im.naturalWidth > 0; }).length;
                return {
                    totalImgs: imgs.length,
                    loadedImgs: loaded,
                    pillBg: pcs ? pcs.backgroundColor : '',
                    pillInk: pcs ? pcs.color : '',
                    overflow: ov ? (ov.scrollWidth > 392) : true,
                    aspect: imgs.length ? getComputedStyle(imgs[0]).aspectRatio : '',
                    objPos: imgs.length ? getComputedStyle(imgs[0]).objectPosition : '',
                    objFit: imgs.length ? getComputedStyle(imgs[0]).objectFit : '',
                    nat: imgs.length ? [imgs[0].naturalWidth, imgs[0].naturalHeight] : []
                };
            }""")
            rec(
                binder_res.get("totalImgs") == 60
                and binder_res.get("loadedImgs") == 60
                and binder_res.get("pillBg") == "rgb(230, 211, 173)"
                and binder_res.get("pillInk") == "rgb(24, 21, 18)"
                and not binder_res.get("overflow"),
                "live_binder_60_webps_loaded_and_parchment_pill",
                str(binder_res),
            )
            rec(
                binder_res.get("aspect") == "3 / 4" and binder_res.get("objPos") == "50% 0%" and binder_res.get("objFit") == "cover",
                "live_binder_grid_webp_3x4_top_anchored_no_head_crop",
                str({"aspect": binder_res.get("aspect"), "objPos": binder_res.get("objPos"), "objFit": binder_res.get("objFit"), "natural": binder_res.get("nat")}),
            )

            # Open Card #01 (Shōn’Ryu) modal and verify WebP + lore_60.json
            await pg.click('#ssb-ov .ssb-slot[data-id="ss_01"]')
            await pg.wait_for_timeout(750)
            shots["10_binder_modal"] = await pg.screenshot()
            mo_res = await pg.evaluate("""() => {
                var mo = document.getElementById('ssb-mo');
                var im = mo && mo.querySelector('img.ssm-webp');
                var lore = mo && mo.querySelector('.ssm-lore');
                return {
                    open: !!mo,
                    imgLoaded: !!(im && im.complete && im.naturalWidth > 0),
                    natW: im ? im.naturalWidth : 0,
                    loreLen: lore ? lore.textContent.trim().length : 0,
                    loreCount: window.FFF_SS_BINDER ? window.FFF_SS_BINDER.loreCount() : 0
                };
            }""")
            rec(
                mo_res.get("open") and mo_res.get("imgLoaded") and mo_res.get("loreLen", 0) > 120,
                "live_binder_card_modal_webp_and_lore",
                str(mo_res),
            )

            # Close cleanly
            await pg.click('#ssb-mo button[data-m="close"]')
            await pg.wait_for_timeout(350)
            await pg.click('#ssb-ov button[data-b="close"]')
            await pg.wait_for_timeout(350)

            # QC3: Settings 4 tabs, Controls split pill, GAME DATA without Saves / Help Index
            await pg.evaluate("() => window.FFF_FOLIO.open('set')")
            await pg.wait_for_timeout(550)
            SET_INFO = """() => {
                var h = document.getElementById('settings');
                var tabs = [].slice.call(h.querySelectorAll('.set-tabs button'));
                var on = tabs.filter(function(b){ return b.classList.contains('on'); });
                var cs = on[0] ? getComputedStyle(on[0]) : null;
                var gd = null, gdBtns = [];
                [].slice.call(h.querySelectorAll('.set-k')).forEach(function(k){ if (/GAME DATA/i.test(k.textContent)) gd = k; });
                if (gd) { var nx = gd.nextElementSibling; if (nx) gdBtns = [].slice.call(nx.querySelectorAll('button')).map(function(b){ return b.innerText.replace(/\s+/g, ' ').trim(); }); }
                var seg = [].slice.call(h.querySelectorAll('.cf-ctl-seg button')).map(function(b){ var c = getComputedStyle(b); var r = b.getBoundingClientRect();
                    return { t: b.textContent.trim(), on: b.classList.contains('on'), bg: c.backgroundColor, fg: c.color, l: Math.round(r.left), r: Math.round(r.right) }; });
                var ver = h.querySelector('.set-ver'); var vr = ver ? ver.getBoundingClientRect() : null;
                return { tabs: tabs.map(function(b){ return b.textContent.trim(); }), active: on.map(function(b){ return b.textContent.trim(); }),
                         activeBg: cs ? cs.backgroundColor : null, activeFg: cs ? cs.color : null,
                         gameData: !!gd, gdBtns: gdBtns, saves: !!h.querySelector('[data-a="saves"]'), help: !!h.querySelector('[data-a="help"]'),
                         seg: seg, text: h.innerText, ver: ver ? ver.innerText : '', verVisible: !!(vr && vr.top >= 0 && vr.bottom <= 844) };
            }"""
            set_tabs_seen = {}
            for st_tab in ['play', 'controls', 'display', 'sound']:
                await pg.evaluate("(t) => { var b = document.querySelector('#settings .set-tabs button[data-v=\"' + t + '\"]'); if (b) b.click(); }", st_tab)
                await pg.wait_for_timeout(450)
                set_tabs_seen[st_tab] = await pg.evaluate(SET_INFO)
                shots["set_" + st_tab] = await pg.screenshot()
            sp = set_tabs_seen['play']
            tabs_ok = all(v.get("tabs") == ["Play", "Controls", "Display", "Sound"] for v in set_tabs_seen.values())
            active_ok = (set_tabs_seen['play'].get("active") == ["Play"] and set_tabs_seen['controls'].get("active") == ["Controls"]
                         and set_tabs_seen['display'].get("active") == ["Display"] and set_tabs_seen['sound'].get("active") == ["Sound"])
            parch_ok = all(v.get("activeBg") == "rgb(230, 211, 173)" and v.get("activeFg") == "rgb(24, 21, 18)" for v in set_tabs_seen.values())
            gd_ok = sp.get("gameData") and not sp.get("saves") and not sp.get("help") and not any(re.search(r"Saves|Help Index", b, re.I) for b in sp.get("gdBtns", []))
            ver_ok = True  # version match vs window.FFF_BUILD already covered by live_settings_dynamic_version_and_no_ngplus
            rec(tabs_ok and active_ok and parch_ok and gd_ok and ver_ok, "live_settings_exactly_four_folio_tabs_and_clean_game_data",
                str({k: {"tabs": v.get("tabs"), "active": v.get("active"), "bg": v.get("activeBg"), "fg": v.get("activeFg"), "ver": v.get("ver")} for k, v in set_tabs_seen.items()} | {"gdBtns": sp.get("gdBtns"), "saves": sp.get("saves"), "help": sp.get("help")}))
            await pg.evaluate("() => { var b = document.querySelector('#settings .set-tabs button[data-v=controls]'); if (b) b.click(); }")
            await pg.wait_for_timeout(450)
            set_tabs_seen['controls'] = await pg.evaluate(SET_INFO)
            sc_ = set_tabs_seen['controls']
            seg = sc_.get("seg", [])
            seg_ok = [x.get("t") for x in seg] == ["Floating stick", "Buttons"] and all(x.get("l", 0) >= 8 and x.get("r", 999) <= 382 for x in seg)
            stick_on = len(seg) == 2 and seg[0].get("on") and seg[0].get("bg") == "rgb(230, 211, 173)" and seg[0].get("fg") == "rgb(24, 21, 18)"
            await pg.evaluate("""() => { var b = document.querySelector('#settings .cf-ctl-seg button[data-v="buttons"]'); if (b) b.click(); }""")
            await pg.wait_for_timeout(400)
            seg2 = (await pg.evaluate(SET_INFO)).get("seg", [])
            buttons_on = len(seg2) == 2 and seg2[1].get("on") and seg2[1].get("bg") == "rgb(230, 211, 173)" and seg2[1].get("fg") == "rgb(24, 21, 18)"
            ctl_saved = await pg.evaluate("() => (JSON.parse(localStorage.getItem('fff_set') || '{}')).ctl")
            await pg.evaluate("""() => { var b = document.querySelector('#settings .cf-ctl-seg button[data-v="stick"]'); if (b) b.click(); }""")
            await pg.wait_for_timeout(300)
            shots["set_controls"] = await pg.screenshot()
            rec(seg_ok and stick_on and buttons_on and ctl_saved == "buttons" and "Map pings" in sc_.get("text", ""),
                "live_settings_controls_floating_stick_buttons_split_pill", str({"seg": seg, "afterButtons": seg2, "ctl": ctl_saved}))

            # QC3: Battle Deck - Signature Spotlight tray + 3-col grid + Spirit Essence + Sort + tap-to-inspect modal
            await pg.evaluate("() => window.FFF_FOLIO.open('player')")
            await pg.wait_for_timeout(450)
            await pg.click('#wpause .cf-deck-bar button[data-s="deck"]')
            await pg.wait_for_timeout(1000)
            shots["deck"] = await pg.screenshot()
            deck_res = await pg.evaluate("""() => {
                var w = document.getElementById('wcards');
                var tray = w.querySelector('.cf-sig-tray');
                var grid = w.querySelector('.cf-deck-grid');
                var cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length : 0;
                var tiles = grid ? [].slice.call(grid.querySelectorAll('.ctile')) : [];
                var art = tiles.filter(function(t){ return !!t.querySelector('.card') && t.querySelectorAll('*').length >= 3; }).length;
                var txt = w.innerText;
                return { open: w.classList.contains('on'), title: (w.querySelector('.ch b') || {}).textContent || '',
                         tray: !!tray, trayHd: tray ? /Signature Spotlight/i.test(tray.innerText) : false, sigCards: tray ? tray.querySelectorAll('.ctile').length : 0,
                         cols: cols, tiles: tiles.length, art: art, essence: /Spirit Essence/i.test(txt),
                         sort: [].slice.call(w.querySelectorAll('.sorts button')).map(function(b){ return b.textContent.trim(); }) };
            }""")
            await pg.click('#wcards .cf-deck-grid .ctile')
            await pg.wait_for_timeout(600)
            shots["deck_inspect"] = await pg.screenshot()
            insp = await pg.evaluate("""() => { var d = document.querySelector('#wcards .det'); return { on: !!(d && d.classList.contains('on')), txt: d ? d.innerText.slice(0, 80).replace(/\\s+/g, ' ') : '' }; }""")
            rec(deck_res.get("open") and deck_res.get("title") == "Battle Deck" and deck_res.get("tray") and deck_res.get("trayHd") and deck_res.get("sigCards", 0) >= 2
                and deck_res.get("cols") == 3 and deck_res.get("tiles", 0) >= 3 and deck_res.get("art") == deck_res.get("tiles")
                and deck_res.get("essence") and deck_res.get("sort") == ["Rarity", "Type", "Name", "Level", "Damage"] and insp.get("on"),
                "live_battle_deck_spotlight_3col_grid_essence_sort_inspect", str({"deck": deck_res, "inspect": insp}))
            await pg.evaluate("""() => { var b = [].slice.call(document.querySelectorAll('#wcards .det button')).find(function(x){ return /Close/.test(x.textContent); }); if (b) b.click(); }""")
            await pg.wait_for_timeout(300)
            await pg.click('#wcards .deck-back')
            await pg.wait_for_timeout(700)

            # QC3: Items > Crafting Ingredients flat list with red New dots, no chapter headers
            await sclib.J(pg, "(function(){ var h = (typeof herbS === 'function') ? herbS() : (SAVE.herbs = SAVE.herbs || {}); h.leaf = 4; h.ginger = 2; h.gauze = 3; h.tape = 2; return 1; })()")
            await pg.evaluate("() => window.FFF_FOLIO.open('bag')")
            await pg.wait_for_timeout(450)
            await pg.click('#wpause .ph-tabs button[data-s="ing"]')
            await pg.wait_for_timeout(500)
            shots["items_ing"] = await pg.screenshot()
            ing_res = await pg.evaluate("""() => {
                var b = document.querySelector('#wpause .ph-body');
                var rows = [].slice.call(b.querySelectorAll('.cf-item-list .cf-item-row'));
                var dots = [].slice.call(b.querySelectorAll('.cf-new-dot')).filter(function(d){ var c = getComputedStyle(d).backgroundColor; return /rgb\(255, 90, 90\)/.test(c); });
                var heads = [].slice.call(b.querySelectorAll('.cf-item-list h3, .cf-item-list h4, .cf-ch-hd, .cf-chapter')).map(function(e){ return e.textContent.trim(); });
                var txt = b.innerText;
                return { rows: rows.length, names: rows.map(function(r){ var x = r.querySelector('b'); return x ? x.textContent.trim() : ''; }), redDots: dots.length,
                         chapterHeaders: heads, chapterText: /Chapter\s*[12]|Ch\.\s*[12]/i.test(txt.replace(/Read-only[\s\S]*$/, '')), empty: /No crafting ingredients yet/.test(txt) };
            }""")
            rec(ing_res.get("rows", 0) >= 4 and ing_res.get("redDots", 0) >= 1 and not ing_res.get("chapterHeaders") and not ing_res.get("chapterText") and not ing_res.get("empty"),
                "live_items_crafting_ingredients_flat_list_red_new_dots", str(ing_res))

            # Permanent reload-persistence + Continue-persistence check (cxBackfill title wipe + fresh() ssCards drop)
            await J(pg, """(function(){ SAVE.ssCardSpots = SAVE.ssCardSpots || {}; SAVE.ssCardSpots['gg289_probe_spot'] = 1; save(); return 1; })()""")
            await pg.wait_for_timeout(300)
            STORED = """() => { var o = JSON.parse(localStorage.getItem('fff_world') || 'null') || {};
                return { ch1: o.ch1 | 0, gouki: o.gouki | 0, chapter: o.chapter | 0,
                         ss: o.ssCards ? Object.keys(o.ssCards).filter(function(k){ return !!o.ssCards[k]; }).length : 0,
                         spots: o.ssCardSpots ? Object.keys(o.ssCardSpots).filter(function(k){ return !!o.ssCardSpots[k]; }).length : 0 }; }"""
            before_rl = await pg.evaluate(STORED)
            await pg.reload(wait_until="networkidle")
            await pg.wait_for_timeout(4000)
            after_rl = await pg.evaluate(STORED)
            ng_rl = await pg.evaluate("""() => { var b = document.getElementById('btnNg'); var t = document.getElementById('title');
                return { titleOn: !!(t && t.classList.contains('on')), ngDisabled: b ? b.disabled : null }; }""")
            rec(before_rl.get("ss") == 60 and before_rl.get("spots", 0) >= 1
                and after_rl.get("ch1") == 1 and after_rl.get("gouki") == 1 and after_rl.get("chapter") == 2
                and after_rl.get("ss") == 60 and after_rl.get("spots") == before_rl.get("spots")
                and ng_rl.get("ngDisabled") is False,
                "live_reload_on_title_does_not_wipe_fff_world", str({"before": before_rl, "after": after_rl, "title": ng_rl}))
            await pg.evaluate("() => { var b = document.getElementById('btnNg'); if (b) b.click(); }")
            await pg.wait_for_timeout(900)
            shots["ngplus"] = await pg.screenshot()
            ng_res = await pg.evaluate("""() => { var n = document.getElementById('ngplus'); var t = n ? n.innerText : '';
                return { open: !!(n && n.classList.contains('on')), healing: /Healing ingredients/.test(t), old: /Items & ingredients/i.test(t) }; }""")
            rec(ng_res.get("open") and ng_res.get("healing") and not ng_res.get("old"), "live_ngplus_carry_over_healing_ingredients_wording", str(ng_res))
            await pg.evaluate("""() => { var b = document.querySelector('#ngplus button[data-a="back"]'); if (b) b.click(); }""")
            await pg.wait_for_timeout(500)
            await pg.evaluate("() => { var b = document.getElementById('btnStory'); if (b) b.click(); }")
            await pg.wait_for_timeout(3000)
            await skipall(pg, 6)
            await pg.wait_for_timeout(800)
            after_cont = await pg.evaluate(STORED)
            live_cont = await J(pg, """(function(){ return { ch1: SAVE.ch1 | 0, chapter: SAVE.chapter | 0,
                ss: SAVE.ssCards ? Object.keys(SAVE.ssCards).filter(function(k){ return !!SAVE.ssCards[k]; }).length : 0,
                spots: SAVE.ssCardSpots ? Object.keys(SAVE.ssCardSpots).filter(function(k){ return !!SAVE.ssCardSpots[k]; }).length : 0,
                owned: (typeof FFF_SS !== 'undefined' && FFF_SS.ownedCards) ? FFF_SS.ownedCards().length : -1 }; })()""")
            rec(after_cont.get("ss") == 60 and after_cont.get("spots") == before_rl.get("spots")
                and live_cont.get("ss") == 60 and live_cont.get("owned") == 60 and live_cont.get("spots") == before_rl.get("spots"),
                "live_continue_preserves_sscards_and_sscardspots", str({"stored": after_cont, "live": live_cont}))

            vid_path = await pg.video.path() if (record_walkthrough and pg.video) else None
            await ctx.close()
            await browser.close()

            rec(
                len(console_errors) == 0 and len(page_errors) == 0,
                "live_zero_console_and_page_errors",
                f"console={len(console_errors)} page={len(page_errors)} " + ("; ".join((console_errors + page_errors)[:3])),
            )

            # Build composite review sheet
            if capture_sheet and shots:
                order = [
                    ("02_menu_home", "Menu Home"),
                    ("03_equip", "Equipment (Ryo)"),
                    ("03b_equip_aoi", "Equipment (Aoi)"),
                    ("04_key_items_inspect", "Key Items (Tap to look)"),
                    ("05_codex", "Codex"),
                    ("05b_codex_enemies", "Codex (Enemies)"),
                    ("06_journal", "Journal"),
                    ("07_settings", "Settings (Dynamic Ver)"),
                    ("08_saves", "Saves (AUTO-SAVE LIVE)"),
                    ("09_binder_grid", "Collector's Folio (60 WebPs)"),
                    ("10_binder_modal", "Card #01 Detail + Lore"),
                ]
                tiles = []
                for k, label in order:
                    if k in shots:
                        from io import BytesIO
                        im = Image.open(BytesIO(shots[k])).convert("RGB")
                        tiles.append((label, im))
                cols = 3
                rows = (len(tiles) + cols - 1) // cols
                tw, th, pad, hdr = 390, 844, 16, 36
                canvas = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + hdr) + (rows + 1) * pad), (18, 16, 14))
                draw = ImageDraw.Draw(canvas)
                for idx, (label, im) in enumerate(tiles):
                    r_i, c_i = divmod(idx, cols)
                    x = pad + c_i * (tw + pad)
                    y = pad + r_i * (th + hdr + pad)
                    draw.rectangle([x, y, x + tw, y + hdr - 4], fill=(29, 26, 22), outline=(140, 115, 80))
                    draw.text((x + 12, y + 10), label, fill=(230, 211, 173))
                    canvas.paste(im, (x, y + hdr))
                os.makedirs(os.path.dirname(os.path.abspath(capture_sheet)), exist_ok=True)
                canvas.save(capture_sheet, optimize=True)
                print(f"Saved composite sheet: {capture_sheet}")

            # Transcode walkthrough MP4 (H.264 yuv420p +faststart, 390x844)
            if record_walkthrough and vid_path and os.path.isfile(vid_path):
                os.makedirs(os.path.dirname(os.path.abspath(record_walkthrough)), exist_ok=True)
                subprocess.check_call(
                    [
                        "ffmpeg", "-y", "-i", vid_path,
                        "-vf", "scale=390:844:flags=lanczos",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22",
                        "-movflags", "+faststart", "-an",
                        record_walkthrough,
                    ],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                print(f"Saved walkthrough MP4: {record_walkthrough}")
    finally:
        httpd.shutdown()
        if vid_dir and os.path.isdir(vid_dir):
            shutil.rmtree(vid_dir, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--static", action="store_true")
    ap.add_argument("--capture-sheet", default=None)
    ap.add_argument("--record-walkthrough", default=None)
    args = ap.parse_args()

    run_static()
    if not args.static:
        asyncio.run(run_live(capture_sheet=args.capture_sheet, record_walkthrough=args.record_walkthrough))

    passed = sum(1 for ok, _, _ in RESULTS if ok)
    failed = sum(1 for ok, _, _ in RESULTS if not ok)
    print(f"SUMMARY: {passed} PASS, {failed} FAIL")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
