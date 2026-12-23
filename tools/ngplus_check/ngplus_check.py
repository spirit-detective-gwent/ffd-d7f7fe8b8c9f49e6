#!/usr/bin/env python3
"""Regression check for the Collector's Folio 9-row New Game+ menu (Title Screen only).

Opens the real game at 390x844 (2x DPR), verifies:
  1. Legacy save compatibility (old saves missing ssCards/ssCardSpots/ssMods/hh/arcTok load cleanly).
  2. Title Screen entry (#btnNg) opens the 9-row Collector's Folio New Game+ menu.
  3. All 9 rows, 3 presets (Classic NG+, Fresh Start, Custom), Warm Parchment #E6D3AD highlights,
     no horizontal overflow, no header/back collision, and Classic subtitle != "Keep everything".
  4. Real end-to-end NG+ start in all 3 modes (Classic NG+, Fresh Start, Custom) with a richly
     populated save, asserting exact before/after carry-over and reset of every field including
     Collector's Folio (ssCards/ssCardSpots), Shōnen Showdown (hh/arcTok/ssMods), Codex, and Journal.
  5. Optional --shots DIR saves full-size 390x844 2x DPR PNGs for Classic, Fresh Start, Custom, Review.
"""
from __future__ import print_function

import argparse
import functools
import http.server
import json
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

EXPECTED_ROWS = [
    ("diff", "Difficulty"),
    ("bond", "Bond Level"),
    ("cards", "Cards"),
    ("upgrades", "Card upgrades"),
    ("skills", "Skills & Techniques"),
    ("items", "Healing ingredients"),
    ("folio", "Collector’s Folio"),
    ("equip", "Equipment & Yen"),
    ("shogun", "Shōnen Showdown"),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def start_server(root_dir):
    handler = functools.partial(QuietHandler, directory=root_dir)
    class ThreadingServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
        allow_reuse_address = True
        daemon_threads = True
    httpd = ThreadingServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def make_populated_save():
    return {
        "x": 920,
        "y": 540,
        "ch1": 1,
        "gouki": 1,
        "intro": 1,
        "ngp": 0,
        "wins": 31,
        "losses": 4,
        "bagUp": 2,
        "phBag": 1,
        "hhCon": "dark",
        "chapter": 2,
        "foeStr": "normal",
        "bond": {"path": "fierce", "px": 420, "picks": {"q1": "a"}, "lock": 1},
        "c2hp": 35,
        "ess": 120,
        "seal": 3,
        "books": {"common": 2, "uncommon": 1},
        "lv": {"jab": 2},
        "lp": {"jab": 1},
        "sigLv": 2,
        "ds": 1,
        "c2les": {"assist": 1, "cover": 1},
        "c2lesReady": "sneak",
        "c2kos": 12,
        "evoLesson": 1,
        "genjiTeach": 1,
        "gsk": {"alley": 1, "hanabi": 1},
        "dg": {"c2": {"stand": {"arc": 3, "neo": 2, "bat": 1, "dep": 4}}},
        "crewRep": {"arc": 3, "neo": 2, "bat": 1, "dep": 4},
        "heal": [{"id": "pot", "n": 2}],
        "soda": {"cola": 2},
        "sodaOn": 1,
        "sodaK": "cola",
        "herbs": {"leaf": 5, "ginger": 3, "gauze": 2, "tape": 1, "kelp": 1, "bonito": 1, "pearl": 1},
        "ssCards": {"ss_c1_01": 1, "ss_c1_02": 2},
        "ssCardSpots": {"spot_campus_1": 1, "spot_gym_1": 1},
        "gear": {
            "own": {"band": 1, "charm": 1},
            "of": {"team_uni_1": 1},
            "ofNew": {"team_uni_1": 1},
            "ofudaHold": 1,
            "eq": {"ryo": {"head": "band", "acc": "charm", "tm": None}, "aoi": {"head": None, "acc": None, "tm": None}},
        },
        "items": 2500,
        "hh": {
            "own": 1,
            "qs": {"ryo": 8, "aoi": 4},
            "beat": {"sota": 1, "mayu": 1},
            "cheats": {"dbg": 1},
            "cOn": "dbg",
            "sel": "aoi",
            "taught": 1,
            "tip": 1,
            "key": 1,
            "ann": 1,
            "kbm": 1,
            "clr": 1,
        },
        "arcTok": {
            "tok": 12,
            "spent": 4,
            "paidCab": {"c1": 1},
            "tn": {"step": 3, "beaten": {"r1": 1}, "flawlessGot": 1, "started": 1, "done": 1, "crowd": 1},
            "mig": 1,
        },
        "ssMods": {
            "owned": {"mod_kaze_h1": 1},
            "eq": {"kaze": {"head": "mod_kaze_h1"}},
        },
        "cx": {"ryo": 1, "gouki": 1},
        "cx2": {"p_ryo": 1},
        "cxNew": {"gsk_alley": 1, "ryo": 1},
        "journalLog": ["Beat Gouki"],
    }


def make_legacy_save():
    return {
        "x": 920,
        "y": 540,
        "ch1": 1,
        "gouki": 1,
        "intro": 1,
        "items": 500,
        "ess": 25,
        "cx": {"ryo": 1},
    }


def run_checks(root_dir, shots_dir=None):
    httpd, port = start_server(root_dir)
    url = f"http://127.0.0.1:{port}/index.html"
    results = []

    def check(name, cond, detail=""):
        status = "PASS" if cond else "FAIL"
        results.append((status, name, detail))
        print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))

    if shots_dir:
        os.makedirs(shots_dir, exist_ok=True)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                device_scale_factor=2,
                has_touch=True,
                is_mobile=True,
            )
            page = context.new_page()
            page_errors = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            # 1. Legacy save compatibility
            page.goto(url, wait_until="domcontentloaded")
            page.evaluate(
                "(sv) => { localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv)); }",
                make_legacy_save(),
            )
            page.reload(wait_until="load")
            page.wait_for_selector("#btnNg", timeout=15000)
            legacy_enabled = not page.is_disabled("#btnNg")
            check("legacy_save_loads_and_unlocks_ngplus", legacy_enabled and len(page_errors) == 0, f"enabled={legacy_enabled}, errors={len(page_errors)}")

            # 2. Seed populated save & open NG+ from Title Screen
            def seed_and_open():
                page.evaluate(
                    "(sv) => { localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv)); localStorage.setItem('fff_set', JSON.stringify({ foeStr: 'normal' })); }",
                    make_populated_save(),
                )
                page.reload(wait_until="load")
                page.wait_for_selector("#btnNg:not([disabled])", timeout=15000)
                # First tap on title screen may finish the logo reveal animation; click #btnNg once menu is interactive
                page.locator("#btnNg").click()
                try:
                    page.wait_for_selector("#ngplus.on", timeout=1500)
                except Exception:
                    page.locator("#btnNg").click()
                    page.wait_for_selector("#ngplus.on", timeout=5000)

            seed_and_open()

            # 3. Verify 9 rows, presets, layout, no overflow, no header collision, Warm Parchment #E6D3AD
            ui = page.evaluate("""() => {
                const box = document.getElementById('ngplus');
                const rows = Array.from(box.querySelectorAll('.ngf-rw')).map(el => ({
                    k: el.dataset.row,
                    num: (el.querySelector('.ngf-n') || {}).textContent,
                    title: (el.querySelector('.ngf-t b') || {}).textContent,
                    sub: (el.querySelector('.ngf-t small') || {}).textContent || '',
                    on: (el.querySelector('.ngf-opt button.on') || {}).dataset ? el.querySelector('.ngf-opt button.on').dataset.v : null,
                }));
                const presets = Array.from(box.querySelectorAll('.ngf-pre button')).map(el => ({
                    pre: el.dataset.pre,
                    on: el.classList.contains('on'),
                    title: (el.querySelector('b') || {}).textContent,
                    sub: (el.querySelector('small') || {}).textContent,
                    bg: getComputedStyle(el).backgroundImage,
                    color: getComputedStyle(el).color,
                }));
                const backR = box.querySelector('.ngf-back').getBoundingClientRect();
                const titleR = box.querySelector('.ngf-title').getBoundingClientRect();
                const cta = box.querySelector('.ngf-cta');
                const ctaR = cta.getBoundingClientRect();
                const foot = (box.querySelector('.ngf-foot') || {}).textContent || '';
                return {
                    rows,
                    presets,
                    foot,
                    overflowX: box.scrollWidth > box.clientWidth + 1,
                    scrollW: box.scrollWidth,
                    clientW: box.clientWidth,
                    scrollH: box.scrollHeight,
                    clientH: box.clientHeight,
                    headerCollision: backR.right > titleR.left - 2,
                    ctaColor: getComputedStyle(cta).color,
                    ctaBg: getComputedStyle(cta).backgroundImage,
                    ctaVisibleInViewport: ctaR.bottom <= window.innerHeight + 1,
                };
            }""")

            got_rows = [(r["k"], r["title"]) for r in ui["rows"]]
            check("nine_rows_exact_order", got_rows == EXPECTED_ROWS, f"got {len(got_rows)} rows: {got_rows}")

            pre_map = {pr["pre"]: pr for pr in ui["presets"]}
            classic_sub = pre_map.get("classic", {}).get("sub", "")
            check(
                "presets_and_classic_subtitle",
                set(pre_map.keys()) == {"classic", "fresh", "custom"}
                and pre_map["classic"]["on"]
                and "keep everything" not in classic_sub.lower(),
                f"classic_sub={classic_sub!r}",
            )
            check("footer_codex_journal_always_stay", "Codex" in ui["foot"] and "Story Journal" in ui["foot"], ui["foot"])
            check("no_horizontal_overflow", not ui["overflowX"], f"scrollW={ui['scrollW']} clientW={ui['clientW']}")
            check("no_header_back_collision", not ui["headerCollision"], f"collision={ui['headerCollision']}")
            check("fits_390x844_viewport", ui["ctaVisibleInViewport"], f"scrollH={ui['scrollH']} clientH={ui['clientH']}")
            check(
                "warm_parchment_highlight_and_dark_ink",
                "230, 211, 173" in pre_map["classic"]["bg"]
                and pre_map["classic"]["color"] == "rgb(24, 21, 18)"
                and "230, 211, 173" in ui["ctaBg"]
                and ui["ctaColor"] == "rgb(24, 21, 18)",
                f"pre_color={pre_map['classic']['color']} cta_color={ui['ctaColor']}",
            )

            classic_vals = {r["k"]: r["on"] for r in ui["rows"]}
            check(
                "classic_defaults_correct",
                classic_vals.get("folio") == "reset"
                and classic_vals.get("shogun") == "keep"
                and classic_vals.get("bond") == "keep"
                and classic_vals.get("cards") == "keep"
                and classic_vals.get("upgrades") == "keep"
                and classic_vals.get("skills") == "keep"
                and classic_vals.get("items") == "keep"
                and classic_vals.get("equip") == "keep",
                f"classic={classic_vals}",
            )

            if shots_dir:
                page.screenshot(path=os.path.join(shots_dir, "01_classic_ngplus.png"), full_page=False)

            # Switch to Fresh Start and screenshot
            page.click('#ngplus button[data-pre="fresh"]')
            fresh_vals = page.evaluate("""() => {
                const out = {};
                document.querySelectorAll('#ngplus .ngf-rw').forEach(el => {
                    const b = el.querySelector('.ngf-opt button.on');
                    out[el.dataset.row] = b ? b.dataset.v : null;
                });
                return out;
            }""")
            check(
                "fresh_start_defaults_correct",
                fresh_vals.get("diff") == "normal"
                and fresh_vals.get("bond") == "reset"
                and fresh_vals.get("cards") == "fresh"
                and fresh_vals.get("upgrades") == "reset"
                and fresh_vals.get("skills") == "reset"
                and fresh_vals.get("items") == "reset"
                and fresh_vals.get("folio") == "reset"
                and fresh_vals.get("equip") == "reset"
                and fresh_vals.get("shogun") == "reset",
                f"fresh={fresh_vals}",
            )
            if shots_dir:
                page.screenshot(path=os.path.join(shots_dir, "02_fresh_start.png"), full_page=False)

            # Switch to Custom (from Classic, flip Collector's Folio -> Keep, Shōnen Showdown -> Reset, Difficulty -> Hard)
            page.click('#ngplus button[data-pre="classic"]')
            page.click('#ngplus button[data-k="diff"][data-v="strong"]')
            page.click('#ngplus button[data-k="folio"][data-v="keep"]')
            page.click('#ngplus button[data-k="shogun"][data-v="reset"]')
            custom_on = page.evaluate("""() => document.querySelector('#ngplus button[data-pre="custom"]').classList.contains('on')""")
            check("custom_mode_activates_on_row_change", bool(custom_on), f"custom_on={custom_on}")
            if shots_dir:
                page.screenshot(path=os.path.join(shots_dir, "03_custom_mode.png"), full_page=False)

            # Open Review screen and screenshot
            page.click('#ngplus button[data-a="review"]')
            rev_rows = page.evaluate("""() => Array.from(document.querySelectorAll('#ngplus .ngf-rev-row')).map(el => ({
                k: el.dataset.row,
                val: (el.querySelector('em') || {}).textContent
            }))""")
            check(
                "review_screen_matches_9_rows",
                len(rev_rows) == 9
                and any(r["k"] == "folio" and r["val"] == "Kept" for r in rev_rows)
                and any(r["k"] == "shogun" and r["val"] == "Reset" for r in rev_rows)
                and any(r["k"] == "diff" and r["val"] == "Hard" for r in rev_rows),
                f"rev_rows={rev_rows}",
            )
            if shots_dir:
                page.screenshot(path=os.path.join(shots_dir, "04_review_screen.png"), full_page=False)

            # 4. Real end-to-end NG+ start & save verification for all 3 modes (fresh page per mode)
            def start_and_read_save(mode_fn):
                ectx = browser.new_context(
                    viewport={"width": 390, "height": 844},
                    device_scale_factor=2,
                    has_touch=True,
                    is_mobile=True,
                )
                ep = ectx.new_page()
                ep.on("pageerror", lambda err: page_errors.append(str(err)))
                ep.goto(url, wait_until="domcontentloaded")
                ep.evaluate(
                    "(sv) => { localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv)); localStorage.setItem('fff_set', JSON.stringify({ foeStr: 'normal' })); }",
                    make_populated_save(),
                )
                ep.reload(wait_until="load")
                ep.wait_for_selector("#btnNg:not([disabled])", timeout=15000)
                ep.locator("#btnNg").click()
                try:
                    ep.wait_for_selector("#ngplus.on", timeout=1500)
                except Exception:
                    ep.locator("#btnNg").click()
                    ep.wait_for_selector("#ngplus.on", timeout=5000)
                mode_fn(ep)
                ep.click('#ngplus button[data-a="review"]')
                ep.wait_for_selector('#ngplus button[data-a="start"]', timeout=5000)
                ep.click('#ngplus button[data-a="start"]')
                ep.wait_for_timeout(450)
                sv = ep.evaluate("() => JSON.parse(localStorage.getItem('fff_world') || 'null')")
                ectx.close()
                return sv

            # Mode A: Classic NG+
            sv_classic = start_and_read_save(lambda ep: ep.click('#ngplus button[data-pre="classic"]'))
            check(
                "e2e_classic_save_carry_and_reset",
                sv_classic is not None
                and sv_classic.get("ngp") == 1
                and (sv_classic.get("bond") or {}).get("px") == 420
                and (sv_classic.get("c2hp") or 0) > 0
                and (sv_classic.get("ess") or 0) >= 120
                and sv_classic.get("sigLv") == 2
                and (sv_classic.get("c2les") or {}).get("assist") == 1
                and (sv_classic.get("gsk") or {}).get("alley") == 1
                and (sv_classic.get("crewRep") or {}).get("arc") == 3
                and ((sv_classic.get("herbs") or {}).get("leaf") or 0) >= 5
                and (sv_classic.get("items") or 0) >= 2500
                and ((sv_classic.get("gear") or {}).get("of") or {}).get("team_uni_1") == 1
                # Collector's Folio MUST reset in Classic
                and len(sv_classic.get("ssCards") or {}) == 0
                and len(sv_classic.get("ssCardSpots") or {}) == 0
                # Shōnen Showdown MUST keep in Classic
                and (sv_classic.get("hh") or {}).get("own") == 1
                and ((sv_classic.get("hh") or {}).get("qs") or {}).get("ryo") == 8
                and ((sv_classic.get("hh") or {}).get("cheats") or {}).get("dbg") == 1
                and (sv_classic.get("arcTok") or {}).get("tok") == 12
                and ((sv_classic.get("ssMods") or {}).get("owned") or {}).get("mod_kaze_h1") == 1
                # Codex & Journal ALWAYS stay
                and (sv_classic.get("cx") or {}).get("gouki") == 1
                and (sv_classic.get("cx2") or {}).get("p_ryo") == 1
                and len(sv_classic.get("journalLog") or []) > 0,
                f"ngp={sv_classic and sv_classic.get('ngp')} folio={sv_classic and sv_classic.get('ssCards')} hh_own={sv_classic and (sv_classic.get('hh') or {}).get('own')} arcTok={sv_classic and (sv_classic.get('arcTok') or {}).get('tok')} ssMods={sv_classic and (sv_classic.get('ssMods') or {}).get('owned')}",
            )

            # Mode B: Fresh Start
            sv_fresh = start_and_read_save(lambda ep: ep.click('#ngplus button[data-pre="fresh"]'))
            check(
                "e2e_fresh_start_save_resets_all_but_codex_journal",
                sv_fresh is not None
                and sv_fresh.get("ngp") == 1
                and sv_fresh.get("foeStr") == "normal"
                and (sv_fresh.get("bond") or {}).get("px") == 0
                and (sv_fresh.get("bond") or {}).get("path") is None
                and (sv_fresh.get("c2hp") or 0) == 0
                and (sv_fresh.get("ess") or 0) == 0
                and (sv_fresh.get("seal") or 0) == 0
                and (sv_fresh.get("sigLv") or 0) == 0
                and sv_fresh.get("c2les") is None
                and sv_fresh.get("gsk") is None
                and (sv_fresh.get("crewRep") or {}).get("arc") == 0
                and len(sv_fresh.get("heal") or []) == 0
                and ((sv_fresh.get("herbs") or {}).get("kelp") or 0) == 0
                and (sv_fresh.get("items") or 0) <= 10
                and len(((sv_fresh.get("gear") or {}).get("of") or {})) == 0
                # Collector's Folio MUST reset
                and len(sv_fresh.get("ssCards") or {}) == 0
                and len(sv_fresh.get("ssCardSpots") or {}) == 0
                # Shōnen Showdown MUST reset
                and sv_fresh.get("hh") is None
                and sv_fresh.get("arcTok") is None
                and len(((sv_fresh.get("ssMods") or {}).get("owned") or {})) == 0
                # Codex & Journal ALWAYS stay
                and (sv_fresh.get("cx") or {}).get("gouki") == 1
                and (sv_fresh.get("cx2") or {}).get("p_ryo") == 1
                and len(sv_fresh.get("journalLog") or []) > 0,
                f"ngp={sv_fresh and sv_fresh.get('ngp')} ess={sv_fresh and sv_fresh.get('ess')} folio={sv_fresh and sv_fresh.get('ssCards')} hh={sv_fresh and sv_fresh.get('hh')} arcTok={sv_fresh and sv_fresh.get('arcTok')}",
            )

            # Mode C: Custom (Collector's Folio = Keep, Shōnen Showdown = Reset, Difficulty = Hard)
            def pick_custom(ep):
                ep.click('#ngplus button[data-pre="classic"]')
                ep.click('#ngplus button[data-k="diff"][data-v="strong"]')
                ep.click('#ngplus button[data-k="folio"][data-v="keep"]')
                ep.click('#ngplus button[data-k="shogun"][data-v="reset"]')

            sv_custom = start_and_read_save(pick_custom)
            check(
                "e2e_custom_save_folio_keep_shogun_reset_hard",
                sv_custom is not None
                and sv_custom.get("ngp") == 1
                and sv_custom.get("foeStr") == "strong"
                # Collector's Folio KEPT
                and (sv_custom.get("ssCards") or {}).get("ss_c1_01") == 1
                and (sv_custom.get("ssCardSpots") or {}).get("spot_campus_1") == 1
                # Shōnen Showdown RESET
                and sv_custom.get("hh") is None
                and sv_custom.get("arcTok") is None
                and len(((sv_custom.get("ssMods") or {}).get("owned") or {})) == 0
                # Codex & Journal ALWAYS stay
                and (sv_custom.get("cx") or {}).get("gouki") == 1
                and (sv_custom.get("cx2") or {}).get("p_ryo") == 1
                and len(sv_custom.get("journalLog") or []) > 0,
                f"foeStr={sv_custom and sv_custom.get('foeStr')} folio={sv_custom and sv_custom.get('ssCards')} hh={sv_custom and sv_custom.get('hh')} arcTok={sv_custom and sv_custom.get('arcTok')}",
            )

            # 5. Ernest (Dec 21, 2026): lifetime wins / losses kept in Classic NG+, reset to 0 in Fresh Start, and in Custom reset to 0
            #    when Bond Level is reset (or Custom uses the Fresh Start choices) and kept otherwise; bag upgrades (bagUp) always kept;
            #    Kitsune BOY screen contrast (hhCon) is a setting and is always kept, and survives a reload.
            def wl(sv):
                return None if sv is None else (sv.get("wins"), sv.get("losses"), sv.get("hhCon"))

            check("wins_losses_kept_classic", wl(sv_classic) is not None and wl(sv_classic)[:2] == (31, 4), f"wins,losses,hhCon={wl(sv_classic)}")
            check("wins_losses_reset_fresh_start", wl(sv_fresh) is not None and wl(sv_fresh)[:2] == (0, 0), f"wins,losses,hhCon={wl(sv_fresh)}")
            check("wins_losses_kept_custom", wl(sv_custom) is not None and wl(sv_custom)[:2] == (31, 4), f"wins,losses,hhCon={wl(sv_custom)}")
            check(
                "bagup_kept_all_modes",
                all(sv is not None and sv.get("bagUp") == 2 for sv in (sv_classic, sv_fresh, sv_custom)),
                f"classic={sv_classic and sv_classic.get('bagUp')} fresh={sv_fresh and sv_fresh.get('bagUp')} custom={sv_custom and sv_custom.get('bagUp')}",
            )
            check(
                "hhcon_kept_all_modes",
                all(sv is not None and sv.get("hhCon") == "dark" for sv in (sv_classic, sv_fresh, sv_custom)),
                f"classic={wl(sv_classic)} fresh={wl(sv_fresh)} custom={wl(sv_custom)}",
            )

            # Custom pinned to the Fresh Start choices resets Bond Level, so wins / losses reset to 0.
            def pick_custom_fresh(ep):
                ep.click('#ngplus button[data-pre="custom"]')
                for k, v in (("bond", "reset"), ("cards", "fresh"), ("upgrades", "reset"), ("skills", "reset"),
                             ("items", "reset"), ("folio", "reset"), ("equip", "reset"), ("shogun", "reset")):
                    ep.click(f'#ngplus button[data-k="{k}"][data-v="{v}"]')
                ep.click('#ngplus button[data-pre="custom"]')

            sv_cf = start_and_read_save(pick_custom_fresh)
            check("wins_losses_reset_custom_pinned_fresh_choices", wl(sv_cf) is not None and wl(sv_cf)[:2] == (0, 0), f"wins,losses,hhCon={wl(sv_cf)}")

            # Custom with only Bond Level reset: wins / losses reset to 0; bag upgrades still kept.
            def pick_custom_bond_reset(ep):
                ep.click('#ngplus button[data-pre="classic"]')
                ep.click('#ngplus button[data-k="bond"][data-v="reset"]')

            sv_cb = start_and_read_save(pick_custom_bond_reset)
            check(
                "wins_losses_reset_custom_bond_reset",
                sv_cb is not None and wl(sv_cb)[:2] == (0, 0) and (sv_cb.get("bond") or {}).get("px") == 0 and sv_cb.get("bagUp") == 2,
                f"wins,losses,hhCon={wl(sv_cb)} bond={sv_cb and sv_cb.get('bond')} bagUp={sv_cb and sv_cb.get('bagUp')}",
            )

            # Reload: hhCon saved in the save survives Continue / reload (it used to be dropped because fresh() did not list it).
            rctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            rp = rctx.new_page()
            rp.on("pageerror", lambda err: page_errors.append(str(err)))
            rp.goto(url, wait_until="domcontentloaded")
            reload_res = {}
            for mode, sv in (("classic", sv_classic), ("fresh", sv_fresh)):
                seed = dict(sv or {})
                seed["hhCon"] = "dark"
                rp.evaluate("(sv) => { localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv)); localStorage.setItem('fff_set', JSON.stringify({ foeStr: 'normal' })); }", seed)
                rp.reload(wait_until="load")
                rp.wait_for_selector("#btnStory", state="attached", timeout=15000)
                rp.wait_for_function("() => { const b = document.getElementById('btnStory'); return b && !b.disabled; }", timeout=15000)
                rp.wait_for_timeout(300)
                # the title screen does not load the save; Continue does
                rp.evaluate("() => document.getElementById('btnStory').click()")
                rp.wait_for_timeout(1500)
                reload_res[mode] = rp.evaluate("() => { try { return window.FFF_SAVE ? window.FFF_SAVE().hhCon : SAVE.hhCon; } catch (e) { return 'ERR ' + e; } }")
            rctx.close()
            check("hhcon_survives_reload", reload_res.get("classic") == "dark" and reload_res.get("fresh") == "dark", f"after reload: {reload_res}")

            check("zero_page_errors", len(page_errors) == 0, f"errors={page_errors}")
            browser.close()
    finally:
        httpd.shutdown()

    passed = sum(1 for s, _, _ in results if s == "PASS")
    failed = sum(1 for s, _, _ in results if s == "FAIL")
    print(f"\nNGPLUS_CHECK SUMMARY: {passed} PASS, {failed} FAIL ({len(results)} total)")
    return 0 if failed == 0 else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
    ap.add_argument("--shots", default=None, help="Directory to save 390x844 2x DPR screenshots")
    args = ap.parse_args()
    sys.exit(run_checks(args.root, args.shots))


if __name__ == "__main__":
    main()
