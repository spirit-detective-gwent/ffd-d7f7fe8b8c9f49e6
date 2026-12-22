import re
import json
#!/usr/bin/env python3
"""GG-291 Verification Suite: Aoi Edit Deck (MH-1), Genji Evolve Moves (v2_1),
and Genji 3-Tab Switch Up Your Style Hub (Edit Deck | Buy Cards | Break Down v5).
Generates review/gg291_edit_deck_review.png (3x3 contact sheet at 390x844).
"""
import argparse, asyncio, functools, http.server, io, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(root_dir):
    handler = functools.partial(QuietHandler, directory=root_dir)
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


def make_contact_sheet(panels, out_path):
    """panels: list of (label, png_bytes). Builds crisp 3x3 labeled contact sheet."""
    tw, th = 390, 844
    cols = 3
    rows = (len(panels) + cols - 1) // cols
    pad, cap_h = 16, 36
    W = cols * tw + (cols + 1) * pad
    H = rows * (th + cap_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), (18, 16, 14))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, raw) in enumerate(panels):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + cap_h + pad)
        draw.rectangle([x, y, x + tw, y + cap_h - 4], fill=(32, 28, 23), outline=(140, 115, 80))
        draw.text((x + 10, y + 10), f"{idx + 1}. {label}", fill=(230, 211, 173))
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        if im.size != (tw, th):
            im = im.resize((tw, th), Image.LANCZOS)
        sheet.paste(im, (x, y + cap_h))
        draw.rectangle([x, y + cap_h, x + tw - 1, y + cap_h + th - 1], outline=(140, 115, 80))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    sheet.save(out_path, "PNG")


async def run_checks(site_dir, out_sheet):
    srv, port = start_server(site_dir)
    url = f"http://127.0.0.1:{port}/index.html"
    results = []
    console_errors = []
    page_errors = []
    panels = []

    def rec(ok, name, detail=""):
        results.append((bool(ok), name, str(detail)))
        tag = "PASS" if ok else "FAIL"
        print(f"  [{tag}] {name}" + (f" :: {detail}" if detail else ""))

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        pg = await ctx.new_page()
        pg.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: page_errors.append(str(e)))

        await pg.goto(url, wait_until="domcontentloaded")
        await pg.wait_for_function("() => !!(window.ENH && window.STORY && window.ENGINE)", timeout=15000)
        await pg.wait_for_timeout(1200)
        await pg.evaluate("""() => {
            // Wait/clear any boot loading curtain so screenshots capture the live GG-291 UI cleanly
            document.querySelectorAll('div, section').forEach(e => {
                var cs = getComputedStyle(e);
                if (cs.position === 'fixed' && parseInt(cs.zIndex || '0', 10) > 80 && e.id !== 'wenh') {
                    e.style.display = 'none';
                }
            });
        }""")

        # Seed a realistic Chapter 2 save with Ryo & Aoi decks + spare cards (including an enhanced spare)
        seed = await pg.evaluate("""() => {
            var S = window.SAVE || { chapter: 2, act: 'ryo', ess: 140, items: 4200, evoLesson: 1, chars: {}, cards: [], deck: [] };
            S.chapter = 2; S.act = 'ryo'; S.ess = 140; S.items = 4200; S.evoLesson = 1;
            window.STORY.ensure(S);
            // Add spares: 2 Street Jab, 1 One-Two +1 (spent 18), 1 Wind-Up Hook, 1 Tape Up
            var g1 = window.STORY.grant(S, 'r_jab', 1);
            var g2 = window.STORY.grant(S, 'r_jab', 1);
            var g3 = window.STORY.grant(S, 'r_onetwo', 1);
            var r3 = window.STORY.rec(S, g3);
            if (r3) { r3.enh = ['u_dmg']; r3.spent = 18; }
            var g4 = window.STORY.grant(S, 'r_hook', 1);
            var g5 = window.STORY.grant(S, 'r_tape', 1);
            // Add 1 extra to Active Deck so deck starts at 16/20 (can test BENCH -> down to 15)
            if (S.deck.length < 16 && g5) window.STORY.addCard(S, g5);
            window.STORY.syncOwn(S);
            window.SAVE = S;
            try { if (typeof save === 'function') save(); } catch (e) {}
            return { deckLen: S.deck.length, total: S.cards.length, spares: window.STORY.breakableSpares(S).length, ess: S.ess };
        }""")
        rec(seed["deckLen"] >= 16 and seed["spares"] >= 4, "seed_ch2_save_state", seed)

        # Helper to check horizontal overflow & Warm Parchment active tab colors
        async def check_overflow(label):
            ov = await pg.evaluate("""() => {
                var w = document.getElementById('wenh');
                var sh = w && w.querySelector('.g291-shell');
                return {
                    docW: document.documentElement.scrollWidth,
                    winW: window.innerWidth,
                    shW: sh ? Math.ceil(sh.scrollWidth) : 0,
                    shC: sh ? Math.ceil(sh.clientWidth) : 0
                };
            }""")
            ok = ov["docW"] <= ov["winW"] + 1 and ov["shW"] <= ov["shC"] + 1
            rec(ok, f"no_horizontal_overflow_{label}", ov)

        # ------------------------------------------------------------------
        # 1. Aoi — Edit Deck (MH-1, NO Break Down button)
        # ------------------------------------------------------------------
        await pg.evaluate("""() => {
            window.ENH.openEditDeck(window.SAVE, {
                save: () => { try { localStorage.setItem('gg291_test_save', JSON.stringify(window.SAVE)); } catch (e) {} },
                onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE;
                    S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own };
                    S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S);
                }
            });
        }""")
        await pg.wait_for_selector("#wenh.gg291.aoi-edit")
        aoi_info = await pg.evaluate("""() => {
            var w = document.getElementById('wenh');
            var title = w.querySelector('.g291-title')?.textContent?.trim();
            var hasTabs = !!w.querySelector('.g291-tabs');
            var hasBd = /BREAK DOWN/i.test(w.textContent || '');
            var allPill = w.querySelector('.g291-fpill.all.active');
            var cs = allPill ? getComputedStyle(allPill) : null;
            var deckCnts = Array.from(w.querySelectorAll('[data-pane="deck"] .g291-cnt')).map(e => parseInt(e.textContent.replace(/[^0-9]/g,''), 10));
            var boxCnts = Array.from(w.querySelectorAll('[data-pane="box"] .g291-cnt')).map(e => parseInt(e.textContent.replace(/[^0-9]/g,''), 10));
            return {
                title, hasTabs, hasBd,
                allBg: cs ? cs.backgroundColor : '',
                allFg: cs ? cs.color : '',
                deckSum: deckCnts.reduce((a,b)=>a+b, 0),
                boxSum: boxCnts.reduce((a,b)=>a+b, 0),
                deckLen: window.SAVE.deck.length,
                totalCards: window.SAVE.cards.length
            };
        }""")
        rec(
            aoi_info["title"] == "EDIT DECK" and not aoi_info["hasTabs"] and not aoi_info["hasBd"]
            and aoi_info["allBg"] == "rgb(230, 211, 173)" and aoi_info["allFg"] == "rgb(24, 21, 18)"
            and aoi_info["deckSum"] == aoi_info["deckLen"]
            and aoi_info["deckSum"] + aoi_info["boxSum"] == aoi_info["totalCards"],
            "aoi_edit_deck_layout_palette_and_stack_math",
            aoi_info
        )
        await check_overflow("aoi_390")
        foot_ok = await pg.evaluate("""() => {
            var sv = document.getElementById("g291Save")?.getBoundingClientRect();
            var sr = document.getElementById("g291Sort")?.getBoundingClientRect();
            return { saveBottom: sv ? Math.round(sv.bottom) : 9999, sortRight: sr ? Math.round(sr.right) : 9999 };
        }""")
        rec(foot_ok["saveBottom"] <= 844 and foot_ok["sortRight"] <= 390, "aoi_footer_and_sort_unclipped_390", foot_ok)
        panels.append(("Aoi Edit Deck (MH-1)", await pg.screenshot()))

        # Test filter pill, sort cycle, card inspect, BENCH -> and <- ADD round-trip, MIN 15 guard, UNDO & SAVE
        await pg.evaluate("() => { var b = document.querySelector('#wenh .g291-fpill.atk'); if (b) b.click(); }")
        await pg.wait_for_timeout(80)
        atk_only = await pg.evaluate("""() => {
            var ids = Array.from(document.querySelectorAll('#wenh .g291-stk')).map(e => e.dataset.id);
            var types = ids.map(id => (window.ENGINE.cards()[id] || {}).t);
            var active = document.querySelector('#wenh .g291-fpill.atk')?.classList.contains('active');
            return { ok: !!active && ids.length > 0 && types.every(t => t === 'atk'), active, ids, types };
        }""")
        rec(atk_only["ok"], "edit_deck_role_filter_attack", atk_only)
        await pg.locator('#wenh .g291-fpill.all').click()
        await pg.wait_for_timeout(80)
        await pg.click('#g291Sort')
        sort_txt = await pg.text_content('#g291Sort')
        rec("Rarity" in (sort_txt or ""), "edit_deck_sort_cycles", sort_txt)

        # Card inspect
        await pg.click('[data-pane="deck"] .g291-cw')
        insp_on = await pg.locator('#wenh .g291-insp').is_visible()
        rec(insp_on, "edit_deck_card_inspect_opens")
        await pg.click('#wenh .g291-insp button')

        # BENCH -> down to 15, verify BENCH -> disabled at 15, then <- ADD back, UNDO, SAVE
        before_n = await pg.evaluate("() => parseInt(document.querySelector('.g291-mtxt strong').textContent, 10)")
        await pg.click('[data-pane="deck"] .g291-act.bench:not([disabled]):not([aria-disabled="true"])')
        after_bench = await pg.evaluate("""() => ({
            n: parseInt(document.querySelector('.g291-mtxt strong').textContent, 10),
            allBenchDisabled: Array.from(document.querySelectorAll('[data-pane="deck"] .g291-act.bench')).every(b => b.disabled || b.getAttribute('aria-disabled') === 'true'),
            undoEnabled: !document.getElementById('g291Undo').disabled
        })""")
        rec(after_bench["n"] == before_n - 1 and (after_bench["n"] > 15 or after_bench["allBenchDisabled"]) and after_bench["undoEnabled"],
            "edit_deck_bench_and_min15_guard", after_bench)
        # GG-291 B: at the 15-card minimum a greyed BENCH (disabled or aria-disabled) must move nothing and show the existing message
        min15_tap = {"skipped": after_bench["n"] != 15}
        if after_bench["n"] == 15:
            min15_tap = await pg.evaluate("""() => {
                var btns = Array.from(document.querySelectorAll('[data-pane="deck"] .g291-act.bench'));
                var greyed = btns.every(b => b.disabled || b.getAttribute('aria-disabled') === 'true');
                var n0 = parseInt(document.querySelector('.g291-mtxt strong').textContent, 10);
                var t = document.getElementById('toast'); if (t) { t.className = ''; t.textContent = ''; }
                btns.forEach(b => b.click());
                return { greyed: greyed, n0: n0 };
            }""")
            await pg.wait_for_timeout(250)
            vis = await pg.evaluate("""() => {
                var t = document.getElementById('toast');
                var n1 = parseInt(document.querySelector('.g291-mtxt strong').textContent, 10);
                if (!t) return { n1: n1, toast: null, visible: false };
                var r = t.getBoundingClientRect(), cs = getComputedStyle(t);
                var pe = cs.pointerEvents; t.style.pointerEvents = 'auto';
                var top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
                t.style.pointerEvents = pe;
                return { n1: n1, toast: t.textContent, opacity: cs.opacity, top: top ? (top.id || top.className) : null,
                         visible: t.classList.contains('go') && r.width > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0.5 && !!top && (top === t || t.contains(top)) };
            }""")
            min15_tap.update(vis)
        rec(min15_tap.get("skipped") or (min15_tap["greyed"] and min15_tap["n1"] == min15_tap["n0"]
            and min15_tap["visible"] and "at least 15" in (min15_tap["toast"] or "")),
            "edit_deck_min15_greyed_bench_tap_moves_nothing_and_shows_message", min15_tap)

        await pg.click('#g291Undo')
        after_undo = await pg.evaluate("() => parseInt(document.querySelector('.g291-mtxt strong').textContent, 10)")
        rec(after_undo == before_n, "edit_deck_undo_restores_draft", {"before": before_n, "afterUndo": after_undo})

        await pg.evaluate("""() => { var b = document.querySelector('[data-pane="box"] .g291-stk[data-id="r_hook"] .g291-act.add:not([disabled]):not([aria-disabled="true"])') || document.querySelector('[data-pane="box"] .g291-act.add:not([disabled]):not([aria-disabled="true"])'); if (b) b.click(); }""")
        after_add = await pg.evaluate("() => parseInt(document.querySelector('.g291-mtxt strong').textContent, 10)")
        rec(after_add == before_n + 1, "edit_deck_add_moves_1_copy", {"before": before_n, "afterAdd": after_add})
        await pg.click('#g291Save')
        saved_len = await pg.evaluate("() => window.SAVE.deck.length")
        rec(saved_len == before_n + 1, "edit_deck_save_commits_deck", {"savedLen": saved_len})

        # ------------------------------------------------------------------
        # 2. Genji 3-Tab Switch Up Your Style Hub
        # ------------------------------------------------------------------
        await pg.evaluate("""() => {
            window.ENH.openLearn(window.SAVE, {
                tab: 'deck',
                save: () => { try { localStorage.setItem('gg291_test_save', JSON.stringify(window.SAVE)); } catch (e) {} },
                onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE;
                    S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own };
                    S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S);
                }
            });
        }""")
        await pg.wait_for_selector("#wenh.gg291.genji-hub")

        async def check_active_tab(expected_tab):
            info = await pg.evaluate("""() => {
                var tabs = Array.from(document.querySelectorAll('#wenh .g291-tab'));
                var act = tabs.filter(t => t.classList.contains('active'));
                var cs = act[0] ? getComputedStyle(act[0]) : null;
                return {
                    count: tabs.length,
                    labels: tabs.map(t => t.textContent.trim()),
                    activeTab: act[0]?.dataset.tab || '',
                    bg: cs ? cs.backgroundColor : '',
                    fg: cs ? cs.color : ''
                };
            }""")
            ok = (info["count"] == 3 and info["activeTab"] == expected_tab
                  and info["bg"] == "rgb(230, 211, 173)" and info["fg"] == "rgb(24, 21, 18)")
            rec(ok, f"genji_tab_{expected_tab}_warm_parchment_rule", info)

        await check_active_tab("deck")
        await check_overflow("genji_deck_390")
        gfoot = await pg.evaluate("""() => {
            var sv = document.getElementById("g291Save")?.getBoundingClientRect();
            var sr = document.getElementById("g291Sort")?.getBoundingClientRect();
            return { saveBottom: sv ? Math.round(sv.bottom) : 9999, sortRight: sr ? Math.round(sr.right) : 9999 };
        }""")
        rec(gfoot["saveBottom"] <= 844 and gfoot["sortRight"] <= 390, "genji_deck_footer_and_sort_unclipped_390", gfoot)
        panels.append(("Genji Hub · Edit Deck (Ryo)", await pg.screenshot()))

        # Switch Ryo -> Aoi inside Genji Hub
        await pg.click('#wenh .g291-sw button[data-ch="aoi"]')
        aoi_sw = await pg.evaluate("() => ({ act: window.SAVE.act, activeBtn: document.querySelector('#wenh .g291-sw button.active')?.dataset.ch, deckLen: window.SAVE.deck.length })")
        rec(aoi_sw["act"] == "aoi" and aoi_sw["activeBtn"] == "aoi" and aoi_sw["deckLen"] >= 15, "genji_hub_switch_to_aoi", aoi_sw)
        panels.append(("Genji Hub · Edit Deck (Aoi)", await pg.screenshot()))

        # Switch back to Ryo
        await pg.click('#wenh .g291-sw button[data-ch="ryo"]')

        # Tab 2: BUY CARDS
        await pg.click('#wenh .g291-tab[data-tab="buy"]')
        await check_active_tab("buy")
        await check_overflow("genji_buy_390")
        buy_before = await pg.evaluate("""() => ({
            rows: document.querySelectorAll('#wenh .g291-brow').length,
            ess: window.SAVE.ess,
            totalCards: window.SAVE.cards.length,
            walletYen: document.getElementById('g291Yen')?.textContent?.trim(),
            walletEss: document.getElementById('g291Ess')?.textContent?.trim()
        })""")
        panels.append(("Genji Hub · Buy Cards", await pg.screenshot()))

        await pg.click('#wenh .g291-brow .g291-bcta:not([disabled])')
        buy_after = await pg.evaluate("""() => ({
            ess: window.SAVE.ess,
            totalCards: window.SAVE.cards.length,
            walletEss: document.getElementById('g291Ess')?.textContent?.trim()
        })""")
        rec(buy_before["rows"] == 5 and buy_after["ess"] == buy_before["ess"] - 5
            and buy_after["totalCards"] == buy_before["totalCards"] + 1
            and str(buy_after["ess"]) in (buy_after["walletEss"] or ""),
            "genji_buy_cards_trainer_purchase_updates_wallet_and_collection",
            {"before": buy_before, "after": buy_after})

        # Tab 3: BREAK DOWN (v5)
        await pg.click('#wenh .g291-tab[data-tab="break"]')
        await check_active_tab("break")
        await check_overflow("genji_break_390")
        bd_init = await pg.evaluate("""() => {
            var cards = Array.from(document.querySelectorAll('#wenh .g291-mc'));
            var deckSet = new Set(window.SAVE.deck);
            var anyDeck = cards.some(c => deckSet.has(c.dataset.k));
            var anyStackPill = !!document.querySelector('#wenh .g291-bdgrid .g291-cnt');
            return {
                count: cards.length,
                anyDeck,
                anyStackPill,
                safeTxt: document.querySelector('#wenh .g291-safe')?.textContent?.trim(),
                ctaDisabled: document.getElementById('g291BdGo')?.disabled
            };
        }""")
        rec(bd_init["count"] >= 3 and not bd_init["anyDeck"] and not bd_init["anyStackPill"] and bd_init["ctaDisabled"],
            "breakdown_v5_unstacked_spares_only_and_guards", bd_init)

        # Select 1 card (the enhanced One-Two +1 if present, else first spare) -> test Single-Card Confirmation (v5_2)
        await pg.evaluate("""() => {
            var el = document.querySelector('#wenh .g291-mc[data-id="r_onetwo"]') || document.querySelector('#wenh .g291-mc');
            if (el) el.click();
        }""")
        single_math = await pg.evaluate("""() => ({
            selCount: document.querySelectorAll('#wenh .g291-mc.sel').length,
            hasCheck: !!document.querySelector('#wenh .g291-mc.sel .g291-chk'),
            sumTxt: document.querySelector('#wenh .g291-sum')?.textContent?.replace(/\\s+/g, ' ').trim(),
            ctaDisabled: document.getElementById('g291BdGo')?.disabled
        })""")
        rec(single_math["selCount"] == 1 and single_math["hasCheck"] and not single_math["ctaDisabled"] and "+26" in (single_math["sumTxt"] or ""),
            "breakdown_v5_single_select_live_math_with_100pct_spent_refund", single_math)

        # Open Single-Card Confirm (v5_2), screenshot, click NO, CANCEL and verify selection kept
        await pg.click('#g291BdGo')
        await pg.wait_for_selector('#wenh .g291-modal[data-mode="single"]')
        panels.append(("Break Down · Single Confirm (v5_2)", await pg.screenshot()))
        await pg.click('#g291BdNo')
        kept_sel = await pg.evaluate("() => ({ modalOpen: !!document.querySelector('#wenh .g291-modal'), selCount: document.querySelectorAll('#wenh .g291-mc.sel').length })")
        rec(not kept_sel["modalOpen"] and kept_sel["selCount"] == 1, "breakdown_v5_cancel_preserves_selection", kept_sel)

        # Select 2 more spares (total 3 selected) -> screenshot Multi-Select Grid (v5_1)
        await pg.evaluate("""() => {
            var unsel = Array.from(document.querySelectorAll('#wenh .g291-mc:not(.sel)'));
            for (var i = 0; i < Math.min(2, unsel.length); i++) unsel[i].click();
        }""")
        multi_sel = await pg.evaluate("""() => ({
            selCount: document.querySelectorAll('#wenh .g291-mc.sel').length,
            sumTxt: document.querySelector('#wenh .g291-sum')?.textContent?.replace(/\\s+/g, ' ').trim()
        })""")
        rec(multi_sel["selCount"] == 3, "breakdown_v5_multi_select_3_cards", multi_sel)
        panels.append(("Genji Hub · Break Down Grid (v5_1)", await pg.screenshot()))

        # Open Multi-Card Fanned Wave Confirm (v5_3), navigate arrow ▶, screenshot, then YES, BREAK DOWN!
        await pg.click('#g291BdGo')
        await pg.wait_for_selector('#wenh .g291-modal[data-mode="multi"]')
        lbl1 = await pg.text_content('.g291-flabel')
        await pg.click('#g291FanNext')
        lbl2 = await pg.text_content('.g291-flabel')
        rec(lbl1 != lbl2 and "2 / 3" in (lbl2 or ""), "breakdown_v5_multi_wave_fan_navigation", {"lbl1": lbl1, "lbl2": lbl2})
        panels.append(("Break Down · Multi Wave Confirm (v5_3)", await pg.screenshot()))

        ess_pre = await pg.evaluate("() => window.SAVE.ess")
        cards_pre = await pg.evaluate("() => window.SAVE.cards.length")
        await pg.click('#g291BdYes')
        await pg.wait_for_timeout(150)
        post_bd = await pg.evaluate("""() => ({
            modalOpen: !!document.querySelector('#wenh .g291-modal'),
            ess: window.SAVE.ess,
            cards: window.SAVE.cards.length,
            walletEss: document.getElementById('g291Ess')?.textContent?.trim(),
            savedRaw: localStorage.getItem('gg291_test_save')
        })""")
        saved_obj = await pg.evaluate("() => JSON.parse(localStorage.getItem('gg291_test_save') || '{}')")
        rec(not post_bd["modalOpen"] and post_bd["ess"] > ess_pre and post_bd["cards"] == cards_pre - 3
            and saved_obj.get("ess") == post_bd["ess"] and len(saved_obj.get("cards", [])) == post_bd["cards"],
            "breakdown_v5_confirm_grants_essence_and_persists",
            {"essPre": ess_pre, "essPost": post_bd["ess"], "cardsPre": cards_pre, "cardsPost": post_bd["cards"]})
        panels.append(("Break Down · Post-Confirm Updated", await pg.screenshot()))

        # Verify Break Down Spirit Essence & card count persist across a full page reload
        expected_ess = post_bd["ess"]
        expected_cards = post_bd["cards"]
        await pg.reload(wait_until="domcontentloaded")
        await pg.wait_for_function("() => !!(window.ENH && window.STORY && window.ENGINE)", timeout=15000)
        reloaded = await pg.evaluate("""() => {
            document.querySelectorAll('div, section').forEach(e => {
                var cs = getComputedStyle(e);
                if (cs.position === 'fixed' && parseInt(cs.zIndex || '0', 10) > 80 && e.id !== 'wenh') e.style.display = 'none';
            });
            var S = JSON.parse(localStorage.getItem('gg291_test_save') || '{}');
            window.SAVE = S;
            window.ENH.openLearn(S, { tab: 'break', save: () => { localStorage.setItem('gg291_test_save', JSON.stringify(window.SAVE)); } });
            return {
                ess: S.ess,
                cards: (S.cards || []).length,
                walletEss: document.getElementById('g291Ess')?.textContent?.trim()
            };
        }""")
        rec(reloaded["ess"] == expected_ess and reloaded["cards"] == expected_cards and str(expected_ess) in (reloaded["walletEss"] or ""),
            "breakdown_v5_persists_across_full_page_reload", reloaded)

        # ------------------------------------------------------------------
        # 3. Genji — Evolve Moves (v2_1)
        # ------------------------------------------------------------------
        await pg.evaluate("() => { window.ENH.openEvo(window.SAVE, { save: () => {} }); }")
        await pg.wait_for_selector("#wenh.gg291.genji-evo")
        evo_info = await pg.evaluate("""() => ({
            title: document.querySelector('#wenh .g291-title')?.textContent?.trim(),
            chips: document.querySelectorAll('#wenh .g291-echip').length,
            fromCard: !!document.querySelector('#evoFrom .card'),
            toCard: !!document.querySelector('#evoTo .card'),
            tiles: document.querySelectorAll('#wenh .g291-etile').length,
            cta: document.getElementById('ehEvo')?.textContent?.trim()
        })""")
        rec(evo_info["title"] == "EVOLVE MOVES" and evo_info["chips"] >= 1 and evo_info["fromCard"]
            and evo_info["toCard"] and evo_info["tiles"] == 4,
            "genji_evolve_moves_v2_layout", evo_info)
        await check_overflow("genji_evo_390")
        panels.append(("Genji · Evolve Moves (v2_1)", await pg.screenshot()))

        # ------------------------------------------------------------------
        # 4. Break Down Empty State & 375x667 Overflow Check
        # ------------------------------------------------------------------
        await pg.set_viewport_size({"width": 375, "height": 667})
        await pg.evaluate("""() => {
            // Remove all remaining spares to test empty state cleanly
            var S = window.SAVE;
            var dSet = new Set(S.deck);
            S.cards = S.cards.filter(r => dSet.has(r.k));
            window.STORY.syncOwn(S);
            window.ENH.openLearn(S, { tab: 'break', save: () => {} });
        }""")
        await pg.wait_for_selector("#wenh.gg291.genji-hub")
        empty_ok = await pg.evaluate("""() => ({
            emptyVisible: !!document.querySelector('#wenh .g291-bdempty'),
            sumHidden: !document.querySelector('#wenh .g291-sum')
        })""")
        rec(empty_ok["emptyVisible"] and empty_ok["sumHidden"], "breakdown_v5_empty_state", empty_ok)
        await check_overflow("genji_break_375")

        await pg.click('#wenh .g291-tab[data-tab="deck"]')
        await check_overflow("genji_deck_375")
        await pg.click('#wenh .g291-tab[data-tab="buy"]')
        await check_overflow("genji_buy_375")


        # ------------------------------------------------------------------
        # 5. GG-291 QC fix pass checks (390x844 and 375x667): text inside its own box, banner name, footer clearance,
        #    one active fighter toggle, Buy micro-thumb badge vs role pill, Break Down circle vs move icon,
        #    one-line breakdown value, +1 enhancement badge on both confirmations.
        # ------------------------------------------------------------------
        QC_JS = r"""() => {
            const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
            const R = e => e.getBoundingClientRect();
            const hit = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
            const txtRect = e => { const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect(); };
            const out = {};
            // banner name
            const bn = document.querySelector('#wenh .g291-gname');
            if (bn) { const t = txtRect(bn), g = R(bn.closest('.g291-gban') || bn.parentElement);
                out.banner = { text: bn.textContent.trim(), scroll: bn.scrollWidth, client: bn.clientWidth, fits: bn.scrollWidth <= bn.clientWidth + 1 && t.right <= g.right + 0.5 && t.left >= g.left - 0.5 }; }
            // fighter toggle: exactly one visible toggle group, exactly one active button in it
            const groups = [...document.querySelectorAll('#wenh .g291-sw')].filter(vis);
            out.toggle = { groups: groups.length, active: groups.map(g => [...g.querySelectorAll('button.active')].filter(vis).length),
                buttons: groups.map(g => [...g.querySelectorAll('button')].filter(vis).length) };
            out.toggle.ok = groups.length === 1 && out.toggle.active[0] === 1 && out.toggle.buttons[0] === 2;
            // edit deck helper + last card vs footer
            const foot = document.querySelector('#wenh .g291-foot');
            if (vis(foot)) {
                const hint = document.querySelector('#wenh .g291-hint');
                const clipRect = e => { let r = R(e); let top = r.top, bottom = r.bottom; for (let a = e.parentElement; a && a.id !== 'wenh'; a = a.parentElement) {
                        const cs = getComputedStyle(a); if (cs.overflowY !== 'visible') { const ar = R(a); top = Math.max(top, ar.top); bottom = Math.min(bottom, ar.bottom); } }
                    return { top, bottom }; };
                const cards = [...document.querySelectorAll('#wenh .g291-main .card')].filter(vis).map(clipRect).filter(c => c.bottom > c.top + 0.5);
                const fb = R(foot).top;
                const lastCardBottom = cards.length ? Math.max(...cards.map(c => c.bottom)) : 0;
                out.footer = { footTop: Math.round(fb), hintBottom: hint ? Math.round(R(hint).bottom) : null, cards: cards.length,
                    hintClear: !hint || R(hint).bottom <= fb + 0.5, lastCardClear: lastCardBottom <= fb + 0.5, lastCardBottom: Math.round(lastCardBottom) };
            }
            // buy cards: fighter badge vs role pill text on micro thumbs
            const thumbs = [...document.querySelectorAll('#wenh .g291-bcard .card')];
            if (thumbs.length) {
                out.buy = thumbs.map(c => { const b = c.querySelector('.chb'), k = c.querySelector('.kw');
                    const kt = k ? txtRect(k) : null, cr = R(c);
                    const badgeVis = vis(b);
                    return { pill: k ? k.textContent.trim() : null, badgeVisible: badgeVis, badgeHitsPillText: badgeVis && kt ? hit(R(b), kt) : false,
                        pillTextInsideCard: kt ? (kt.left >= cr.left - 1 && kt.right <= cr.right + 1) : false,
                        pillClipped: k ? k.scrollWidth > k.clientWidth + 1 : true }; });
                out.buyOk = out.buy.every(x => !x.badgeHitsPillText && x.pillTextInsideCard && !x.pillClipped);
                const bf = document.querySelector('#wenh .g291-bfoot');
                out.buyQuote = document.querySelector('#wenh .g291-quote')?.textContent?.trim();
            }
            // break down grid
            const mcs = [...document.querySelectorAll('#wenh .g291-mc')];
            if (mcs.length) {
                out.bd = mcs.map(m => { const k = m.querySelector('.g291-chk,.g291-unchk'), mv = m.querySelector('.card .mvic'), v = m.querySelector('.g291-mcval');
                    const kr = k ? R(k) : null; const grid = m.closest('.g291-bdgrid'); const gr = grid ? R(grid) : null;
                    const lh = v ? parseFloat(getComputedStyle(v).lineHeight) || 12 : 12;
                    return { id: m.dataset.id, sel: m.classList.contains('sel'), circleHitsIcon: kr && mv && vis(mv) ? hit(kr, R(mv)) : false,
                        circleClippedTop: kr && gr ? kr.top < gr.top - 0.5 : false, circleClippedRight: kr && gr ? kr.right > gr.right + 0.5 : false,
                        val: v ? v.textContent.replace(/\s+/g, ' ').trim() : '', oneLine: v ? (R(v).height <= lh * 1.5 && v.scrollWidth <= v.clientWidth + 1) : false }; });
                out.bdOk = out.bd.every(x => !x.circleHitsIcon && !x.circleClippedTop && !x.circleClippedRight && x.oneLine);
            }
            // confirm modal
            const modal = document.querySelector('#wenh .g291-modal');
            if (modal) {
                const bg = getComputedStyle(modal).backgroundColor; const m = bg.match(/rgba?\(([^)]+)\)/);
                const alpha = m ? (m[1].split(',')[3] !== undefined ? parseFloat(m[1].split(',')[3]) : 1) : 0;
                const focusCard = modal.querySelector('.g291-single-card') || modal.querySelector('.g291-wcard.focus');
                const badge = focusCard ? focusCard.querySelector('.g291-enhb') : null;
                const tots = [...modal.querySelectorAll('.g291-mbox')].map(bx => { const br = R(bx);
                    const parts = [...bx.querySelectorAll('small, strong, strong span')].filter(vis).map(e => { const t = txtRect(e); return { t: e.textContent.trim(), inside: t.left >= br.left - 0.5 && t.right <= br.right + 0.5 && t.top >= br.top - 0.5 && t.bottom <= br.bottom + 0.5, clipped: e.scrollWidth > e.clientWidth + 1 }; });
                    return { box: bx.className, parts, ok: parts.every(p => p.inside && !p.clipped) }; });
                const lab = modal.querySelector('.g291-flabel');
                let carousel = null;
                if (lab) { const prev = modal.querySelector('#g291FanPrev'), next = modal.querySelector('#g291FanNext'), lt = txtRect(lab);
                    carousel = { label: lab.textContent.trim(), clearOfPrev: lt.left >= R(prev).right - 0.5, clearOfNext: lt.right <= R(next).left + 0.5, clipped: lab.scrollWidth > lab.clientWidth + 1 };
                    carousel.ok = carousel.clearOfPrev && carousel.clearOfNext && !carousel.clipped; }
                out.modal = { mode: modal.dataset.mode, alpha, badge: badge ? { text: badge.textContent.trim(), visible: vis(badge) } : null,
                    focusIsEnhanced: focusCard ? /One-Two/.test(focusCard.textContent || '') || !!focusCard.closest('.g291-single-card') : false,
                    tots, totsOk: tots.every(t => t.ok), carousel };
            }
            return out;
        }"""

        async def qc_pass(tag):
            HUBOPEN = """(tab) => { window.ENH.openLearn(window.SAVE, { tab: tab, save: () => {}, onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE; S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own }; S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S); } }); }"""
            # reseed spares (including the enhanced One-Two +1) so the grid and confirmations have cards
            await pg.evaluate("""() => {
                var S = window.SAVE; S.act = 'ryo'; window.STORY.ensure(S);
                if (window.STORY.breakableSpares(S).length < 3) {
                    window.STORY.grant(S, 'r_jab', 1); window.STORY.grant(S, 'r_jab', 1);
                    var g3 = window.STORY.grant(S, 'r_onetwo', 1); var r3 = window.STORY.rec(S, g3);
                    if (r3) { r3.enh = ['u_dmg']; r3.spent = 18; }
                    window.STORY.grant(S, 'r_hook', 1); window.STORY.syncOwn(S);
                }
            }""")
            # Title screen must be really gone before the hub opens: while #title is the screen on show, its
            # skip-tap guard (index.html, title entrance: capture-phase click swallow) can eat the next click.
            # Leave the title the way the game does (WORLD_API.enter), then wait until #title is display:none.
            title_before = await pg.evaluate("() => { const T = document.getElementById('title'); return T.className + '/' + getComputedStyle(T).display; }")
            await pg.evaluate("() => { window.WORLD_API.enter(true); }")
            await pg.wait_for_function("() => { const T = document.getElementById('title'); return !T || getComputedStyle(T).display === 'none'; }", timeout=15000)
            await pg.wait_for_timeout(500)
            title_after = await pg.evaluate("() => { const T = document.getElementById('title'); return T.className + '/' + getComputedStyle(T).display; }")
            rec(title_after.endswith("/none"), "qc_title_screen_gone_before_hub", {"before": title_before, "after": title_after})
            await pg.evaluate("""() => { document.querySelectorAll('div, section').forEach(e => {
                var cs = getComputedStyle(e);
                if (cs.position === 'fixed' && parseInt(cs.zIndex || '0', 10) > 80 && e.id !== 'wenh') e.style.display = 'none';
            }); }""")
            # capture-phase click log: a swallowed click shows defaultPrevented
            await pg.evaluate("""() => { if (window.__cp) return; window.__cp = []; document.addEventListener('click', e => { window.__cp.push(e.defaultPrevented); }, true); }""")

            async def one_tap(sel):
                """Exactly one tap/click on a visible control; returns whether that click was swallowed."""
                await pg.evaluate("() => { window.__cp = []; }")
                await pg.click(sel, timeout=5000)
                await pg.wait_for_timeout(450)
                cp = await pg.evaluate("() => window.__cp.slice()")
                return {"clicks": len(cp), "swallowed": any(cp)}

            taps = []

            for who in ("ryo", "aoi"):
                await pg.evaluate(HUBOPEN, "deck")
                await pg.wait_for_selector("#wenh.gg291.genji-hub")
                await pg.wait_for_timeout(300)
                if who == "aoi":
                    t = await one_tap('#wenh .g291-sw button[data-ch="aoi"]')
                    a1 = await pg.evaluate("() => window.SAVE.act")
                    taps.append({"control": "fighter toggle -> Aoi", "who": who, "after": a1, **t, "ok": a1 == "aoi" and not t["swallowed"]})
                act = await pg.evaluate("() => window.SAVE.act")
                q = await pg.evaluate(QC_JS)
                rec(act == who and q.get("toggle", {}).get("ok"), f"qc_one_active_fighter_toggle_hub_deck_{who}_{tag}", {"act": act, **q.get("toggle", {})})
                b = q.get("banner", {})
                rec(b.get("fits") and "GENJI KUROGANE" in b.get("text", ""), f"qc_banner_name_not_truncated_hub_{who}_{tag}", b)
                f = q.get("footer", {})
                rec(f.get("hintClear") and f.get("lastCardClear"), f"qc_helper_and_last_card_clear_footer_hub_deck_{who}_{tag}", f)
                t = await one_tap('#wenh .g291-tab[data-tab="buy"]')
                tb = await pg.evaluate("() => [document.querySelector('#wenh .g291-tab.active')?.dataset.tab, document.querySelectorAll('#wenh .g291-bcard').length]")
                taps.append({"control": "tab BUY CARDS", "who": who, "after": tb, **t, "ok": tb[0] == "buy" and tb[1] > 0 and not t["swallowed"]})
                q = await pg.evaluate(QC_JS)
                rec(q.get("buy") and q.get("buyOk"), f"qc_buy_thumb_badge_clear_of_role_pill_{who}_{tag}", q.get("buy"))
                rec(q.get("toggle", {}).get("ok"), f"qc_one_active_fighter_toggle_hub_buy_{who}_{tag}", q.get("toggle"))
                if who == "ryo":
                    rec("lean harder" not in (q.get("buyQuote") or "") and "cop" in (q.get("buyQuote") or ""), f"qc_buy_quote_about_copies_{tag}", q.get("buyQuote"))
            await pg.evaluate(HUBOPEN, "deck")
            await pg.wait_for_selector("#wenh.gg291.genji-hub")
            await pg.wait_for_timeout(300)
            if (await pg.evaluate("() => window.SAVE.act")) == "aoi":
                t = await one_tap('#wenh .g291-sw button[data-ch="ryo"]')
                a1 = await pg.evaluate("() => window.SAVE.act")
                taps.append({"control": "fighter toggle -> Ryo", "after": a1, **t, "ok": a1 == "ryo" and not t["swallowed"]})
            t = await one_tap('#wenh .g291-tab[data-tab="break"]')
            tb = await pg.evaluate("() => [document.querySelector('#wenh .g291-tab.active')?.dataset.tab, document.querySelectorAll('#wenh .g291-mc').length]")
            taps.append({"control": "tab BREAK DOWN", "after": tb, **t, "ok": tb[0] == "break" and tb[1] > 0 and not t["swallowed"]})
            # back to Edit Deck tab with one tap, to cover all three tabs
            t = await one_tap('#wenh .g291-tab[data-tab="deck"]')
            tb = await pg.evaluate("() => document.querySelector('#wenh .g291-tab.active')?.dataset.tab")
            taps.append({"control": "tab EDIT DECK", "after": tb, **t, "ok": tb == "deck" and not t["swallowed"]})
            t = await one_tap('#wenh .g291-tab[data-tab="break"]')
            tb = await pg.evaluate("() => [document.querySelector('#wenh .g291-tab.active')?.dataset.tab, document.querySelectorAll('#wenh .g291-mc').length]")
            taps.append({"control": "tab BREAK DOWN (again)", "after": tb, **t, "ok": tb[0] == "break" and tb[1] > 0 and not t["swallowed"]})
            rec(len(taps) >= 6 and all(x["ok"] and x["clicks"] == 1 for x in taps), f"qc_single_tap_response_toggle_and_all_three_tabs_{tag}", taps)
            taps = []
            await pg.evaluate("""() => { document.querySelectorAll('#wenh .g291-mc.sel').forEach(e => e.click()); }""")
            await pg.evaluate("""() => { var el = document.querySelector('#wenh .g291-mc[data-id="r_onetwo"]') || document.querySelector('#wenh .g291-mc'); if (el && !el.classList.contains('sel')) el.click(); }""")
            await pg.wait_for_timeout(300)
            q = await pg.evaluate(QC_JS)
            rec(q.get("bd") and q.get("bdOk"), f"qc_breakdown_circle_clear_of_icon_unclipped_and_value_one_line_{tag}", q.get("bd"))
            # single confirm
            await pg.click('#g291BdGo'); await pg.wait_for_selector('#wenh .g291-modal[data-mode="single"]'); await pg.wait_for_timeout(300)
            q = (await pg.evaluate(QC_JS)).get("modal", {})
            rec(q.get("alpha", 0) >= 0.98, f"qc_confirm_backdrop_opacity_098_single_{tag}", q.get("alpha"))
            bd = q.get("badge") or {}
            rec(bd.get("visible") and bd.get("text") == "+1", f"qc_plus1_badge_visible_single_confirm_{tag}", bd)
            # 3-digit TOTAL: temporarily render a 3-digit total in the TOTAL box and check it stays inside
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n) { n.dataset.orig = n.innerHTML; n.innerHTML = n.innerHTML.replace(/\\+\\d+/, '+155'); } }""")
            q3 = (await pg.evaluate(QC_JS)).get("modal", {})
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n && n.dataset.orig) n.innerHTML = n.dataset.orig; }""")
            rec(q.get("totsOk") and q3.get("totsOk") and any("+155" in p["t"] for t in q3.get("tots", []) for p in t["parts"]),
                f"qc_confirm_total_text_inside_box_incl_3_digit_single_{tag}", {"normal": q.get("tots"), "threeDigit": q3.get("tots")})
            await pg.click('#g291BdNo'); await pg.wait_for_timeout(200)
            # multi confirm
            await pg.evaluate("""() => { var u=[...document.querySelectorAll('#wenh .g291-mc:not(.sel)')]; u.slice(0,2).forEach(e=>e.click()); }""")
            await pg.click('#g291BdGo'); await pg.wait_for_selector('#wenh .g291-modal[data-mode="multi"]'); await pg.wait_for_timeout(300)
            seen = None
            for _ in range(4):
                qm = (await pg.evaluate(QC_JS)).get("modal", {})
                if "One-Two" in ((qm.get("carousel") or {}).get("label") or ""):
                    seen = qm; break
                await pg.click('#g291FanNext'); await pg.wait_for_timeout(350)
            qm = (await pg.evaluate(QC_JS)).get("modal", {})
            if seen is None: seen = qm
            rec(qm.get("alpha", 0) >= 0.98, f"qc_confirm_backdrop_opacity_098_multi_{tag}", qm.get("alpha"))
            bd = seen.get("badge") or {}
            rec(bd.get("visible") and bd.get("text") == "+1", f"qc_plus1_badge_visible_multi_confirm_focus_{tag}", {"badge": bd, "label": (seen.get("carousel") or {}).get("label")})
            car_ok = True; cars = []
            for _ in range(3):
                c = ((await pg.evaluate(QC_JS)).get("modal") or {}).get("carousel") or {}
                cars.append(c); car_ok = car_ok and c.get("ok", False)
                await pg.click('#g291FanNext'); await pg.wait_for_timeout(350)
            rec(car_ok, f"qc_carousel_label_clear_of_arrows_{tag}", cars)
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n) { n.dataset.orig = n.innerHTML; n.innerHTML = n.innerHTML.replace(/\\+\\d+/, '+155'); } }""")
            q3 = (await pg.evaluate(QC_JS)).get("modal", {})
            rec(qm.get("totsOk") and q3.get("totsOk"), f"qc_confirm_total_text_inside_box_incl_3_digit_multi_{tag}", {"normal": qm.get("tots"), "threeDigit": q3.get("tots")})
            await pg.click('#g291BdNo'); await pg.wait_for_timeout(200)
            # evolve moves
            await pg.evaluate("""(who) => { window.SAVE.act = who; }""", "ryo")
            await pg.evaluate("""() => { window.ENH.openEvo(window.SAVE, { save: () => {}, onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE; S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own }; S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S); } }); }""")
            await pg.wait_for_selector("#wenh.gg291.genji-evo"); await pg.wait_for_timeout(300)
            q = await pg.evaluate(QC_JS)
            b = q.get("banner", {})
            rec(b.get("fits") and "GENJI KUROGANE" in b.get("text", ""), f"qc_banner_name_not_truncated_evo_{tag}", b)
            rec(q.get("toggle", {}).get("ok"), f"qc_one_active_fighter_toggle_evo_{tag}", q.get("toggle"))
            # GG-291 QC fix pass 3: no visible fighter badge box may intersect the role pill on any
            # Evolve Moves "Pick a basic move" thumbnail or Buy Cards thumbnail, for Ryo and for Aoi.
            THUMB_JS = """() => { const vis = e => { if (!e) return false; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
                    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05 && r.width > 0 && r.height > 0; };
                const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
                const scan = (sel) => [...document.querySelectorAll(sel)].map(c => { const b = c.querySelector('.chb'), k = c.querySelector('.kw');
                    const bv = vis(b), br = b ? b.getBoundingClientRect() : null, kr = k ? k.getBoundingClientRect() : null;
                    return { pill: k ? k.textContent.trim() : null, badgeVisible: bv,
                        badgeHitsPill: !!(bv && br && kr && hit(br, kr)),
                        pillClipped: k ? (k.scrollWidth > k.clientWidth + 1) : true }; });
                return { act: window.SAVE.act, evo: scan('#wenh .g291-echip-c .card'), buy: scan('#wenh .g291-bcard .card') }; }"""
            for ewho in ("ryo", "aoi"):
                if (await pg.evaluate("() => window.SAVE.act")) != ewho:
                    await pg.click('#wenh .g291-sw button[data-ch="%s"]' % ewho); await pg.wait_for_timeout(500)
                await pg.wait_for_selector("#wenh.gg291.genji-evo")
                th = await pg.evaluate(THUMB_JS)
                ok_evo = th["act"] == ewho and len(th["evo"]) > 0 and all(not x["badgeHitsPill"] and not x["pillClipped"] and x["pill"] for x in th["evo"])
                rec(ok_evo, f"qc_evolve_thumb_badge_clear_of_role_pill_{ewho}_{tag}", th)
                await pg.evaluate(HUBOPEN, "buy")
                await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                th = await pg.evaluate(THUMB_JS)
                ok_buy = th["act"] == ewho and len(th["buy"]) > 0 and all(not x["badgeHitsPill"] and not x["pillClipped"] and x["pill"] for x in th["buy"])
                rec(ok_buy, f"qc_buy_thumb_no_badge_box_intersects_role_pill_{ewho}_{tag}", th)
                await pg.evaluate("""() => { window.ENH.openEvo(window.SAVE, { save: () => {}, onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE; S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own }; S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S); } }); }""")
                await pg.wait_for_selector("#wenh.gg291.genji-evo"); await pg.wait_for_timeout(300)


            # ------------------------------------------------------------------
            # GG-291 QC fix pass 4: rarity pill (.rlab) on every large card of the single confirmation, the multi-card
            # confirmation (each fanned card while it is in front) and the Evolve Moves preview must not intersect the
            # value gem (.pow), the type icon (.mvic), the RYO/AOI badge (.chb), the +N enhancement badge or the card name.
            # Checked for Ryo and Aoi with the real label, with UNCOMMON and with LEGENDARY (the longest rarity name).
            # ------------------------------------------------------------------
            RLAB_JS = r"""(lab) => {
                const vis = e => { if (!e) return false; const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
                    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05 && r.width > 0 && r.height > 0; };
                const hit = (a, b) => a.left < b.right - 0.3 && b.left < a.right - 0.3 && a.top < b.bottom - 0.3 && b.top < a.bottom - 0.3;
                const hosts = [...document.querySelectorAll('#wenh .g291-single-card, #wenh .g291-wcard.focus, #wenh .g291-ecard')];
                return hosts.map(w => { const c = w.querySelector('.card'); const rl = c && c.querySelector('.rlab');
                    if (!rl) return { host: w.className, missing: true, hits: ['no .rlab'] };
                    if (lab) rl.textContent = lab;
                    const rr = rl.getBoundingClientRect(); const hits = [];
                    for (const [nm, e] of [['gem', c.querySelector('.pow')], ['typeIcon', c.querySelector('.mvic')], ['fighterBadge', c.querySelector('.chb')],
                                           ['plusBadge', w.querySelector('.g291-enhb')], ['levelBadge', c.querySelector('.lvb')]]) {
                        if (vis(e) && hit(rr, e.getBoundingClientRect())) hits.push(nm); }
                    const nmEl = c.querySelector('.name');
                    if (vis(nmEl)) { const rg = document.createRange(); rg.selectNodeContents(nmEl); if (hit(rr, rg.getBoundingClientRect())) hits.push('name'); }
                    const cr = c.getBoundingClientRect();
                    const inside = rr.left >= cr.left - 0.5 && rr.right <= cr.right + 0.5 && rr.top >= cr.top - 0.5;
                    return { host: w.className, label: rl.textContent.trim(), visible: vis(rl), hits, inside, clipped: rl.scrollWidth > rl.clientWidth + 1,
                        plusBadge: vis(w.querySelector('.g291-enhb')) }; }); }"""
            RLAB_OK = lambda rows, n: len(rows) >= n and all(not r.get("missing") and r["visible"] and not r["hits"] and r["inside"] and not r["clipped"] for r in rows)
            LABELS = [None, "UNCOMMON", "LEGENDARY"]

            async def set_fighter(who):
                if (await pg.evaluate("() => window.SAVE.act")) != who:
                    sw = pg.locator('#wenh .g291-sw button[data-ch="%s"]' % who)
                    if await sw.count():
                        await sw.first.click(); await pg.wait_for_timeout(500)

            for rwho in ("ryo", "aoi"):
                # single confirmation
                await pg.evaluate(HUBOPEN, "break")
                await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                await set_fighter(rwho)
                await pg.evaluate(HUBOPEN, "break")
                await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                act = await pg.evaluate("() => window.SAVE.act")
                await pg.evaluate("""() => { var S = window.SAVE; var pre = S.act === 'aoi' ? 'a_' : 'r_';
                    if (window.STORY.breakableSpares(S).length < 3) {
                        window.STORY.grant(S, pre + (S.act === 'aoi' ? 'kata' : 'jab'), 1); window.STORY.grant(S, pre + (S.act === 'aoi' ? 'kata' : 'jab'), 1);
                        window.STORY.syncOwn(S); } }""")
                await pg.evaluate(HUBOPEN, "break")
                await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                await pg.evaluate("""() => { document.querySelectorAll('#wenh .g291-mc.sel').forEach(e => e.click());
                    var el = document.querySelector('#wenh .g291-mc[data-id$="onetwo"]') || document.querySelector('#wenh .g291-mc'); if (el) el.click(); }""")
                await pg.wait_for_timeout(300)
                await pg.click('#g291BdGo'); await pg.wait_for_selector('#wenh .g291-modal[data-mode="single"]'); await pg.wait_for_timeout(400)
                rows = []
                for lab in LABELS:
                    rows += [dict(x, forced=lab) for x in await pg.evaluate(RLAB_JS, lab)]
                rec(act == rwho and RLAB_OK(rows, 3), f"qc_rarity_pill_clear_single_confirm_{rwho}_{tag}", {"act": act, "cards": rows})
                await pg.click('#g291BdNo'); await pg.wait_for_timeout(300)
                # multi confirmation: every selected card brought to the front
                await pg.evaluate("""() => { document.querySelectorAll('#wenh .g291-mc').forEach(e => { if (!e.classList.contains('sel')) e.click(); }); }""")
                await pg.wait_for_timeout(300)
                await pg.click('#g291BdGo'); await pg.wait_for_selector('#wenh .g291-modal[data-mode="multi"]'); await pg.wait_for_timeout(500)
                nfan = await pg.evaluate("() => document.querySelectorAll('#wenh .g291-wcard').length")
                rows = []; plus_front = 0
                for k in range(nfan):
                    for lab in LABELS:
                        got = await pg.evaluate(RLAB_JS, lab)
                        rows += [dict(x, forced=lab, front=k) for x in got]
                        if lab is None and any(x.get("plusBadge") for x in got): plus_front += 1
                    await pg.click('#g291FanNext'); await pg.wait_for_timeout(450)
                rec(act == rwho and nfan >= 2 and RLAB_OK(rows, nfan * 3) and all(sum(1 for x in rows if x.get("front") == k) == 3 for k in range(nfan)),
                    f"qc_rarity_pill_clear_multi_confirm_each_front_card_{rwho}_{tag}", {"act": act, "fanCards": nfan, "plusBadgeInFront": plus_front, "cards": rows})
                await pg.click('#g291BdNo'); await pg.wait_for_timeout(300)
                # Evolve Moves preview, every basic move chip
                await pg.evaluate("""() => { window.ENH.openEvo(window.SAVE, { save: () => {}, onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE; S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own }; S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S); } }); }""")
                await pg.wait_for_selector("#wenh.gg291.genji-evo"); await pg.wait_for_timeout(400)
                await set_fighter(rwho)
                await pg.wait_for_selector("#wenh.gg291.genji-evo"); await pg.wait_for_timeout(300)
                act = await pg.evaluate("() => window.SAVE.act")
                nch = await pg.evaluate("() => document.querySelectorAll('#wenh .g291-echip').length")
                rows = []
                for k in range(nch):
                    await pg.locator('#wenh .g291-echip').nth(k).click(); await pg.wait_for_timeout(350)
                    for lab in LABELS:
                        rows += [dict(x, forced=lab, chip=k) for x in await pg.evaluate(RLAB_JS, lab)]
                rec(act == rwho and nch >= 1 and RLAB_OK(rows, nch * 6), f"qc_rarity_pill_clear_evolve_preview_{rwho}_{tag}", {"act": act, "chips": nch, "cards": rows})

            # ------------------------------------------------------------------
            # GG-291 QC fix pass 4: step-by-step UNDO with real taps on Genji's Edit Deck tab and the standalone Edit Deck.
            # ADD -> BENCH -> UNDO (the ADD stays, 16 cards) -> UNDO (opening layout, UNDO disabled).
            # ------------------------------------------------------------------
            EDSTATE = """() => ({ deck: document.querySelectorAll('#wenh #g291DeckGrid .g291-stk').length ? [...document.querySelectorAll('#wenh #g291DeckGrid .g291-stk')].map(s => s.dataset.stackKey + ':' + (s.querySelector('.g291-cnt')||{}).textContent).sort().join('|') : '',
                count: parseInt(((document.querySelector('#wenh .g291-mtxt strong') || {}).textContent || '0'), 10),
                undoDisabled: !!(document.querySelector('#wenh #g291Undo') || {}).disabled, act: window.SAVE.act,
                screen: document.getElementById('wenh').className })"""
            for dwho in ("ryo", "aoi"):
                for dscreen in ("genji", "standalone"):
                    if dscreen == "genji":
                        await pg.evaluate(HUBOPEN, "deck")
                        await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                        await set_fighter(dwho)
                        await pg.evaluate(HUBOPEN, "deck")
                        await pg.wait_for_selector("#wenh.gg291.genji-hub"); await pg.wait_for_timeout(400)
                    else:
                        await pg.evaluate("""(who) => { window.SAVE.act = who; window.STORY.ensure(window.SAVE);
                            window.ENH.openEditDeck(window.SAVE, { save: () => {} }); }""", dwho)
                        await pg.wait_for_selector("#wenh.gg291.aoi-edit"); await pg.wait_for_timeout(400)
                    s0 = await pg.evaluate(EDSTATE)
                    steps = {"open": s0}
                    add = pg.locator('#wenh #g291BoxGrid .g291-act.add:not([disabled]):not([aria-disabled="true"])')  # GG-291 B: greyed buttons use aria-disabled
                    if await add.count():
                        await add.first.click(); await pg.wait_for_timeout(400)
                    steps["afterAdd"] = await pg.evaluate(EDSTATE)
                    bench = pg.locator('#wenh #g291DeckGrid .g291-act.bench:not([disabled]):not([aria-disabled="true"])')
                    # bench a card from a different stack than the one just added when possible
                    nb = await bench.count()
                    if nb:
                        await bench.nth(nb - 1).click(); await pg.wait_for_timeout(400)
                    steps["afterBench"] = await pg.evaluate(EDSTATE)
                    await pg.click('#wenh #g291Undo'); await pg.wait_for_timeout(400)
                    s3 = await pg.evaluate(EDSTATE); steps["afterUndo1"] = s3
                    ok1 = (s0["act"] == dwho and s0["undoDisabled"] and steps["afterAdd"]["count"] == s0["count"] + 1
                           and steps["afterBench"]["count"] == s0["count"] and s3["count"] == s0["count"] + 1
                           and s3["deck"] == steps["afterAdd"]["deck"] and not s3["undoDisabled"])
                    rec(ok1, f"qc_undo_one_tap_reverts_only_last_move_{dscreen}_{dwho}_{tag}", steps)
                    await pg.click('#wenh #g291Undo'); await pg.wait_for_timeout(400)
                    s4 = await pg.evaluate(EDSTATE); steps["afterUndo2"] = s4
                    ok2 = s4["count"] == s0["count"] and s4["deck"] == s0["deck"] and s4["undoDisabled"]
                    rec(ok2, f"qc_undo_second_tap_restores_opening_layout_and_disables_{dscreen}_{dwho}_{tag}", steps)

        await pg.set_viewport_size({"width": 390, "height": 844})
        await qc_pass("390")
        await pg.set_viewport_size({"width": 375, "height": 667})
        await qc_pass("375")
        await pg.set_viewport_size({"width": 390, "height": 844})



        # ------------------------------------------------------------------
        # Phone menu chapter label: Chapter 2 reads exactly 'CH. 2 — KITSUNE-CHŪŌ', no "Shinjuku" in the rendered menu,
        # one line at 390 and 375; Chapter 1 keeps 'CH. 1 — KITSUNE RIDGE'.
        # ------------------------------------------------------------------
        PH_EV = "(c)=>{try{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.stringify(r===undefined?null:r)}catch(e){return String(r)}}catch(e){return '__err:'+String(e&&e.message||e)}}"
        PH_JS = r"""(function(){ var e = document.querySelector('#wpause .cf-ch'); var P = document.getElementById('wpause');
            if (!e) return { missing: true, menu: P ? P.className : null };
            var cs = getComputedStyle(e); var rg = document.createRange(); rg.selectNodeContents(e); var t = rg.getBoundingClientRect();
            var tops = {}; [].slice.call(rg.getClientRects()).forEach(function(x){ if (x.width > 0) tops[Math.round(x.top)] = 1; });
            var par = e.parentElement.getBoundingClientRect(); var pr = P.getBoundingClientRect();
            return { text: e.textContent, chapter: SAVE.chapter, menu: P.className, visible: cs.display !== 'none' && cs.visibility !== 'hidden' && t.width > 0,
                lines: Object.keys(tops).length, scrollW: e.scrollWidth, clientW: e.clientWidth, textW: Math.round(t.width * 10) / 10,
                fitsParent: t.right <= par.right + 0.5 && t.left >= par.left - 0.5, insideMenu: t.left >= pr.left - 0.5 && t.right <= pr.right + 0.5,
                shinjuku: ((P.innerText || '').match(/shinjuku/gi) || []).length }; })()"""
        pctx = await browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        ppg = await pctx.new_page()
        _raw = open(os.path.join(site_dir, "index.html"), encoding="utf-8").read()
        _needle = "var W = { guards: [], paused: false"
        _hook = _raw.replace(_needle, "root.__ev=function(s){return eval(s)};" + _needle, 1)
        rec(_hook != _raw, "phone_ch2_label_eval_hook_injected", _hook != _raw)
        async def _rt(route):
            await route.fulfill(body=_hook, content_type="text/html")
        await ppg.route("**/index.html**", _rt)
        await ppg.goto(url, wait_until="domcontentloaded")
        await ppg.wait_for_function("() => !!(window.ENH && window.STORY && window.ENGINE && window.WORLD_API)", timeout=20000)
        await ppg.wait_for_timeout(1200)
        await ppg.evaluate("() => { window.WORLD_API.enter(true); }")
        await ppg.wait_for_function("() => { const T = document.getElementById('title'); return !T || getComputedStyle(T).display === 'none'; }", timeout=15000)
        await ppg.wait_for_timeout(800)
        for (pw, ph) in ((390, 844), (375, 667)):
            await ppg.set_viewport_size({"width": pw, "height": ph})
            for pch, want in ((2, "CH. 2 \u2014 KITSUNE-CH\u016a\u014c"), (1, "CH. 1 \u2014 KITSUNE RIDGE")):
                await ppg.evaluate(PH_EV, "SAVE.chapter = %d; STORY.ensure(SAVE); try{ if (document.getElementById('ssb-ov')) FFF_SS_BINDER.close(false); }catch(e){}; pause('home'); 1" % pch)
                await ppg.wait_for_timeout(700)
                await ppg.evaluate("() => document.fonts.ready.then(() => 1)")
                pm = await ppg.evaluate(PH_EV, PH_JS)
                if isinstance(pm, str):
                    try: pm = json.loads(pm)
                    except Exception: pm = {"raw": pm}
                ok = (not pm.get("missing") and pm.get("text") == want and pm.get("chapter") == pch and pm.get("visible")
                      and pm.get("lines") == 1 and pm.get("scrollW", 1e9) <= pm.get("clientW", 0) + 1
                      and pm.get("fitsParent") and pm.get("insideMenu") and pm.get("shinjuku") == 0)
                rec(ok, f"phone_menu_chapter_label_ch{pch}_exact_one_line_no_shinjuku_{pw}", pm)
                await ppg.evaluate(PH_EV, "try { pause(null) } catch(e) {}; 1")
                await ppg.wait_for_timeout(300)
        # GG-291: New Game+ "Enhancements: Fresh" (refundChar) must clear r.spent, so Break Down can't pay it again
        # ------------------------------------------------------------------
        RF_JS = r"""(function(){
            function ngReset(S) { var o = NG_OPTS.filter(function (d) { return d.k === 'enh'; })[0]; var e0 = S.ess | 0; o.apply(S, 'fresh', { ess: 'keep' }); return (S.ess | 0) - e0; }
            function spareNotInDeck(S, id) { var k = STORY.grant(S, id, 1); return k; }
            function enhance(S, r) { var c = ENGINE.cards()[r.id]; var price = ((STORY.SD.ladder || {}).enhCost || {})[c.rarity]; if (price == null) price = 8;
                var opt = (c.enhs || [])[0]; S.ess = (S.ess | 0) - price; r.spent = (r.spent | 0) + price; r.enh = (r.enh || []).concat([opt ? opt.id : 'A']); return price; }
            var out = {};
            // A: enhance, keep collection, reset upgrades, break-down value must be base only
            var A = { chapter: 2, act: 'ryo' }; STORY.ensure(A); A.ess = 200;
            var ka = spareNotInDeck(A, 'r_hook'); var ra = STORY.rec(A, ka);
            out.A_inDeck = (A.deck || []).indexOf(ka) >= 0;
            out.A_enhPrice = enhance(A, ra);
            out.A_before = STORY.breakValue(A, ra);
            out.A_refund = ngReset(A);
            var ra2 = STORY.rec(A, ka);
            out.A_after = { spent: ra2.spent, enh: ra2.enh, v: STORY.breakValue(A, ra2) };
            var e0 = A.ess | 0; var res = STORY.breakDownKeys(A, [ka]);
            out.A_break = { ok: res.ok, total: res.total, gained: (A.ess | 0) - e0 };
            // B: enhance, evolve, New Game+ Enhancements Fresh: the card keeps its evolved id, enhancements cleared, spent 0, Break Down pays base only
            var B = { chapter: 2, act: 'ryo' }; STORY.ensure(B); B.ess = 200;
            var kb = spareNotInDeck(B, 'r_jab'); var rb = STORY.rec(B, kb);
            var eb = B.ess | 0;
            out.B_enhPrice = enhance(B, rb);
            var price2 = (((STORY.SD.ladder || {}).evoCost) || {}).uncommon; if (price2 == null) price2 = 10;
            B.ess = (B.ess | 0) - price2; rb.spent = (rb.spent | 0) + price2;
            var from = ENGINE.cards()['r_jab'];
            rb.id = 'r_onetwo'; rb.enh = (rb.enh || []).slice();
            out.B_evoPrice = price2; out.B_realSpend = eb - (B.ess | 0); out.B_spentField = rb.spent; out.B_enhAfterEvo = rb.enh;
            out.B_refund = ngReset(B);
            var rb2 = STORY.rec(B, kb); out.B_after = { id: rb2.id, enh: rb2.enh || [], spent: rb2.spent, v: STORY.breakValue(B, rb2), rarity: (ENGINE.cards()[rb2.id] || {}).rarity };
            var e1 = B.ess | 0; var resB = STORY.breakDownKeys(B, [kb]);
            out.B_break = { ok: resB.ok, total: resB.total, gained: (B.ess | 0) - e1 };
            // C: spent survives save and reload (JSON round trip of the save)
            var C = { chapter: 2, act: 'ryo' }; STORY.ensure(C); C.ess = 200;
            var kc = spareNotInDeck(C, 'r_hook'); var rc = STORY.rec(C, kc); enhance(C, rc);
            var L = JSON.parse(JSON.stringify(C)); STORY.ensure(L);
            var rc2 = STORY.rec(L, kc);
            out.C = { before: rc.spent, after: rc2 ? rc2.spent : null, v: rc2 ? STORY.breakValue(L, rc2) : null };
            return JSON.stringify(out);
        })()"""
        rf = await ppg.evaluate(PH_EV, RF_JS)
        if isinstance(rf, str):
            try: rf = json.loads(rf)
            except Exception: rf = {"raw": rf}
        A_after = rf.get("A_after") or {}
        A_v = A_after.get("v") or {}
        A_break = rf.get("A_break") or {}
        rec((not rf.get("A_inDeck")) and A_after.get("enh") == [] and A_v.get("spent") == 0 and A_v.get("total") == A_v.get("base")
            and A_break.get("ok") and A_break.get("gained") == A_v.get("base"),
            "ngplus_enh_reset_then_breakdown_pays_base_only", rf)
        B_after = rf.get("B_after") or {}
        B_v = B_after.get("v") or {}
        B_break = rf.get("B_break") or {}
        rec(B_after.get("id") == "r_onetwo" and B_after.get("enh") == [] and B_v.get("spent") == 0
            and B_v.get("total") == B_v.get("base") and B_break.get("ok") and B_break.get("gained") == B_v.get("base"),
            "ngplus_enh_reset_after_enhance_and_evolve_keeps_evolved_id_clears_enh_spent0_breakdown_base_only",
            {k: rf.get(k) for k in ("B_enhPrice", "B_evoPrice", "B_realSpend", "B_spentField", "B_enhAfterEvo", "B_refund", "B_after", "B_break")})
        C_ = rf.get("C") or {}
        rec(C_.get("before") and C_.get("after") == C_.get("before") and (C_.get("v") or {}).get("spent") == C_.get("before"),
            "card_spent_survives_save_and_reload", C_)

        await pctx.close()

        # ------------------------------------------------------------------
        # GG-291: old "Nothing is broken down" wording must be gone from index.html; guide carries the approved sentence
        _src = open(os.path.join(site_dir, "index.html"), encoding="utf-8").read()
        _old = [m.start() for m in re.finditer(r"[Nn]othing is broken down|[Cc]ards are not broken down", _src)]
        _guide = "Your cards stay in your collection unless you choose to break them down at Genji\\u2019s gym for Spirit Essence."
        rec(not _old and _src.count(_guide) == 1, "old_nothing_is_broken_down_wording_gone_and_guide_sentence_present",
            {"oldHits": len(_old), "guideCount": _src.count(_guide)})

        # ------------------------------------------------------------------
        # GG-291: approved Chapter 2 title labels (Issue #9 comment 7938087043, docs/design/ch2_title/SPEC.md "Other text")
        _src2 = open(os.path.join(site_dir, "index.html"), encoding="utf-8").read()
        _isopen = "Chapter Two: Fall Three, Burn Four is open."
        _lab = {
            "isOpenNew": _src2.count(_isopen),
            "isOpenOld": _src2.count("Chapter Two: Kitsune-Ch\\u016b\\u014d is open"),
            "recapNew": _src2.count("(mxCh() >= 2 ? 'Chapter Two: Fall Three, Burn Four' : 'Chapter 1')"),
            "bannerNew": _src2.count("qBanner('CHAPTER TWO', 'Fall Three, Burn Four', 'Complete')"),
            "bannerOld": _src2.count("The roof is quiet. Kitsune-Ch\\u016b\\u014d sleeps."),
        }
        rec(_lab["isOpenNew"] == 2 and _lab["recapNew"] == 1 and _lab["bannerNew"] == 1,
            "ch2_title_labels_new_texts_present", _lab)
        rec(_lab["isOpenOld"] == 0 and _lab["bannerOld"] == 0, "ch2_title_labels_old_kitsune_chuo_is_open_and_old_banner_gone", _lab)

        LAB_FIT = r"""(function(sel){ var e = document.querySelector(sel); if (!e) return {missing: sel}; var rg = document.createRange(); rg.selectNodeContents(e); var t = rg.getBoundingClientRect();
            var tops = {}; [].slice.call(rg.getClientRects()).forEach(function(x){ if (x.width > 0) tops[Math.round(x.top)] = 1; });
            var cs = getComputedStyle(e);
            return { text: e.textContent.trim(), vw: innerWidth, left: Math.round(t.left * 10) / 10, right: Math.round(t.right * 10) / 10, lines: Object.keys(tops).length,
                visible: cs.visibility !== 'hidden' && cs.display !== 'none' && t.width > 0 && parseFloat(cs.opacity || '1') > 0.5,
                scrollW: e.scrollWidth, clientW: e.clientWidth, inView: t.left >= -0.5 && t.right <= innerWidth + 0.5,
                docOverflow: document.documentElement.scrollWidth > innerWidth }; })"""
        LAB_SEED = r"""(function(){ var S=c2S(),e=S.e; SAVE.ch1=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='balanced'; SAVE.bond.lock=1;
            ['arrive','gymIn','genji','c2sRep','roam','called','c2lMap'].forEach(function(k){e[k]=1}); save(); try{c2QSync()}catch(x){}; c2Go('town','gym'); return 1; })()"""
        async def _tap_text(pg, needle):
            bs = await pg.evaluate("() => [...document.querySelectorAll('button')].filter(e=>{var r=e.getBoundingClientRect();return r.width>0&&r.height>0}).map(e=>{var r=e.getBoundingClientRect();return [e.textContent.trim().replace(/\\s+/g,' '), Math.round(r.x+r.width/2), Math.round(r.y+r.height/2)]})")
            for t, x, y in bs:
                if needle in t:
                    await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(1400); return True
            return False
        # fresh page per width (the same boot the standalone capture used: Chapter 2 start, gym seed, then menu > JOURNAL by taps)
        LAB_SEED = r"""(function(){ var S=c2S(),e=S.e;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;['arrive','gymIn','genji','c2sRep','roam','called','c2lMap'].forEach(function(k){e[k]=1});e.run_fac='arc';
 ['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});S.q.cq2_locks=0;SAVE.qs=SAVE.qs||{};['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){SAVE.qs[q]=9});e.n13='done';e.n13corner=1;e.tk={b0:1};SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1; SAVE.ch1=1; save();try{c2QSync()}catch(x){};c2Go('town','gym');return 1})()"""
        LAB_FREE = "!(document.querySelector('#result.on')||W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn||document.getElementById('g352')||document.getElementById('nqsting'))"
        async def _btn_list(pg):
            return await pg.evaluate("() => [...document.querySelectorAll('button')].filter(e=>{var r=e.getBoundingClientRect();return r.width>0&&r.height>0}).map(e=>{var r=e.getBoundingClientRect();return [e.textContent.trim().replace(/\\s+/g,' '), Math.round(r.x+r.width/2), Math.round(r.y+r.height/2)]})")
        async def _tap_exact(pg, names):
            for t, x, y in await _btn_list(pg):
                if t in names:
                    await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(1200); return True
            return False
        async def _settle(pg, ms=15000):
            q = 0; t = 0
            while t < ms:
                if await lpg_ev(pg, LAB_FREE) is True:
                    q += 1
                    if q >= 6: return True
                else:
                    q = 0
                    if await lpg_ev(pg, "!!W.dlg"):
                        if not await _tap_exact(pg, {"OK", "Next \u25b8"}):
                            await pg.touchscreen.tap(195, 700); await pg.wait_for_timeout(600)
                await pg.wait_for_timeout(300); t += 300
            return False
        async def lpg_ev(pg, code):
            r_ = await pg.evaluate(PH_EV, code)
            if r_ == "true": return True
            if r_ == "false": return False
            return r_
        for lw, lh in ((390, 844), (375, 667)):
            lctx = await browser.new_context(viewport={"width": lw, "height": lh}, is_mobile=True, has_touch=True, device_scale_factor=1)
            lpg = await lctx.new_page()
            await lpg.route("**/index.html**", _rt)
            await lpg.goto(url, wait_until="domcontentloaded")
            await lpg.wait_for_function("() => !!(window.WORLD_API)", timeout=30000)
            await lpg.wait_for_timeout(800)
            await lpg.touchscreen.tap(195, 420)
            await lpg.evaluate("WORLD_API.enter(true)"); await lpg.wait_for_timeout(1500)
            await lpg.evaluate(PH_EV, "W._c2SkipCine=1;1")
            for _ in range(12):
                if not await _tap_exact(lpg, {"Skip \u25b8\u25b8", "Skip \u25b8", "Skip"}): break
            await lpg.evaluate("WORLD_API.c2Begin(true)"); await lpg.wait_for_timeout(2500)
            for _ in range(12):
                if not await _tap_exact(lpg, {"Skip \u25b8\u25b8", "Skip \u25b8", "Skip"}): break
            await lpg.evaluate(PH_EV, "try{phClose()}catch(e){};1")
            await lpg.evaluate(PH_EV, LAB_SEED); await lpg.wait_for_timeout(1500)
            await _settle(pg=lpg)
            await lpg.touchscreen.tap(lw - 54, 22); await lpg.wait_for_timeout(1400)
            opened = await _tap_text(lpg, "JOURNAL")
            screen = await lpg.evaluate("() => (/journal/i.test(document.body.innerText) && document.querySelector('.mx-recap') ? 'journal' : 'other')")
            lf = await lpg.evaluate(LAB_FIT + "('.mx-recap small')")
            rec(opened and screen == "journal" and lf.get("text") == "Chapter Two: Fall Three, Burn Four" and lf.get("visible")
                and lf.get("lines") == 1 and lf.get("inView") and not lf.get("docOverflow"),
                f"ch2_story_so_far_label_new_title_one_line_fits_{lw}", {"screen": screen, **lf})
            await _tap_exact(lpg, {"Back"})
            await _tap_exact(lpg, {"Close"})
            await lpg.wait_for_timeout(800)
            await _settle(lpg)
            await lpg.evaluate(PH_EV, "qBanner('CHAPTER TWO', 'Fall Three, Burn Four', 'Complete'); 1")
            bf = {}
            for _ in range(28):
                await lpg.wait_for_timeout(250)
                bf = await lpg.evaluate(r"""(function(){ var o = document.getElementById('wquest'); if (!o || o.className.indexOf('chapter-two') < 0) return {waiting: o ? o.className : null}; var out = {};
                    ['small','b','span'].forEach(function(s){ out[s] = (""" + LAB_FIT + r""")('#wquest > ' + s); }); out.op = parseFloat(getComputedStyle(o).opacity || '1'); return out; })()""")
                if not bf.get("waiting") and bf.get("op", 0) > 0.8: break
            parts = [bf.get(k) or {} for k in ("small", "b", "span")]
            texts = [x.get("text") for x in parts]
            rec(texts == ["CHAPTER TWO", "Fall Three, Burn Four", "Complete"] and all(x.get("lines") == 1 and x.get("inView") and x.get("visible") for x in parts)
                and not parts[0].get("docOverflow"),
                f"ch2_end_banner_three_lines_fit_{lw}", {"texts": texts, "parts": parts, "opacity": bf.get("op")})
            await lctx.close()

        # Console / page errors
        rec(len(console_errors) == 0 and len(page_errors) == 0, "zero_console_and_page_errors",
            {"console": console_errors[:3], "page": page_errors[:3]})

        await browser.close()

    srv.shutdown()

    if out_sheet and panels:
        make_contact_sheet(panels, out_sheet)
        print(f"Saved contact sheet: {out_sheet} ({len(panels)} panels)")

    passed = sum(1 for ok, _, _ in results if ok)
    failed = sum(1 for ok, _, _ in results if not ok)
    print(f"\nGG-291 CHECK SUMMARY: {passed} PASS / {failed} FAIL (total {len(results)})")
    return 0 if failed == 0 else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--out", default=os.path.join(ROOT, "review", "gg291_edit_deck_review.png"))
    args = ap.parse_args()
    raise SystemExit(asyncio.run(run_checks(args.site, args.out)))


if __name__ == "__main__":
    main()
