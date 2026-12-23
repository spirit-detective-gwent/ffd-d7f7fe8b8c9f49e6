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

        # Menu-only check page: this page's window.SAVE is its own seeded object, so the leader change moves that
        # object's cards/deck/own between leaders the same way the old in-hub switch handler did.
        LEADER_JS = """(to) => { var S = window.SAVE; if ((S.act || 'ryo') === to) return S.act;
            S.chars = S.chars || {};
            S.chars[S.act || 'ryo'] = { cards: S.cards, deck: S.deck, own: S.own };
            S.act = to;
            if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
            else { S.cards = []; S.deck = []; S.own = {}; }
            window.STORY.ensure(S); return S.act; }"""
        await pg.evaluate("() => { window.__ggLeader = " + LEADER_JS + "; }")
        async def set_leader(who):
            return await pg.evaluate(LEADER_JS, who)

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

        # Genji hub has no switch now: change the leader on this menu-only page's save before reopening the hub
        ryo_ids = await pg.evaluate("() => [...document.querySelectorAll('#wenh [data-id]')].map(e => e.dataset.id)")
        await pg.evaluate("""() => { window.__ggLeader('aoi');
            window.ENH.openLearn(window.SAVE, { tab: 'deck', save: () => { try { localStorage.setItem('gg291_test_save', JSON.stringify(window.SAVE)); } catch (e) {} }, onSwitch: (to) => { window.__ggLeader(to); } }); }""")
        await pg.wait_for_selector("#wenh.gg291.genji-hub")
        await pg.wait_for_timeout(400)
        aoi_sw = await pg.evaluate("() => ({ act: window.SAVE.act, deckLen: window.SAVE.deck.length })")
        aoi_ns = await pg.evaluate("""() => { const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
                return { sw: [...document.querySelectorAll('#wenh .g291-sw, #wenh .g291-fswrow')].filter(vis).length, fighter: [...document.querySelectorAll('#wenh .g291-sublab')].filter(vis).map(e => e.textContent.trim()),
                    ids: [...document.querySelectorAll('#wenh [data-id]')].map(e => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i) }; }""")
        aoi_ids = aoi_ns.get("ids") or []
        rec(aoi_sw["act"] == "aoi" and aoi_sw["deckLen"] >= 15 and aoi_ns["sw"] == 0 and not aoi_ns["fighter"]
            and len(aoi_ids) > 0 and all(i.startswith("a_") for i in aoi_ids) and any(i.startswith("r_") for i in ryo_ids),
            "genji_hub_aoi_leader_shows_aoi_deck_no_switch", {**aoi_sw, **aoi_ns, "ryoIdsBefore": sorted(set(ryo_ids))})
        panels.append(("Genji Hub · Edit Deck (Aoi)", await pg.screenshot()))

        # Back to Ryo on this menu-only page's save, reopen
        await pg.evaluate("""() => { window.__ggLeader('ryo');
            window.ENH.openLearn(window.SAVE, { tab: 'deck', save: () => { try { localStorage.setItem('gg291_test_save', JSON.stringify(window.SAVE)); } catch (e) {} }, onSwitch: (to) => { window.__ggLeader(to); } }); }""")
        await pg.wait_for_selector("#wenh.gg291.genji-hub")
        await pg.wait_for_timeout(300)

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
                    const parts = [...bx.querySelectorAll('small, strong, strong span')].filter(vis).map(e => { const t = txtRect(e); const pad = { top: +(t.top-br.top).toFixed(1), bottom: +(br.bottom-t.bottom).toFixed(1), left: +(t.left-br.left).toFixed(1), right: +(br.right-t.right).toFixed(1) }; return { t: e.textContent.trim(), pad, inside: Math.min(pad.top, pad.bottom, pad.left, pad.right) >= 4, clipped: e.scrollWidth > e.clientWidth + 1 }; });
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

        # GG-291 review 7975060377: Break Down confirmation, with a 3-digit TOTAL: math boxes keep >= 8px above NO / YES, box labels >= 9px
        BD_GAP_JS = """() => { const m = document.querySelector('#wenh .g291-modal'); if (!m) return { ok: false, why: 'no modal' };
            const bx = [...m.querySelectorAll('.g291-mbox')].map(e => e.getBoundingClientRect());
            const bt = [...m.querySelectorAll('.g291-mbtns .g291-btn')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0);
            if (!bx.length || !bt.length) return { ok: false, why: 'missing boxes or buttons' };
            const bb = Math.max(...bx.map(r => r.bottom)), top = Math.min(...bt.map(r => r.top));
            const labs = [...m.querySelectorAll('.g291-mbox small')].map(e => ({ t: e.textContent.trim(), fs: parseFloat(getComputedStyle(e).fontSize), ls: getComputedStyle(e).letterSpacing }));
            const gap = +(top - bb).toFixed(1);
            return { mode: m.dataset.mode, gap, labels: labs, tot: (m.querySelector('.g291-totn') || {}).textContent,
                     ok: gap >= 8 && labs.length >= 3 && labs.every(l => l.fs >= 9) }; }"""

        async def qc_pass(tag):
            HUBOPEN = """(tab) => { window.ENH.openLearn(window.SAVE, { tab: tab, save: () => {}, onSwitch: (to) => {
                    if (typeof switchChar === 'function') { switchChar(to); return; }
                    var S = window.SAVE; S.chars = S.chars || {};
                    S.chars[S.act] = { cards: S.cards, deck: S.deck, own: S.own }; S.act = to;
                    if (S.chars[to]) { S.cards = S.chars[to].cards; S.deck = S.chars[to].deck; S.own = S.chars[to].own; }
                    else { S.cards = []; S.deck = []; S.own = {}; }
                    window.STORY.ensure(S); } }); }"""
            await pg.evaluate("() => { window.__ggLeader = " + LEADER_JS + "; }")
            # reseed spares (including the enhanced One-Two +1) so the grid and confirmations have cards
            await pg.evaluate("""() => {
                window.__ggLeader('ryo'); var S = window.SAVE; window.STORY.ensure(S);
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
                if (await pg.evaluate("() => window.SAVE.act")) != who:
                    # leader change on this menu-only page's save (same swap as the old in-hub switch) before the hub opens (Genji hub has no switch)
                    await set_leader(who)
                    await pg.evaluate(HUBOPEN, "deck")
                    await pg.wait_for_selector("#wenh.gg291.genji-hub")
                    await pg.wait_for_timeout(300)
                act = await pg.evaluate("() => window.SAVE.act")
                q = await pg.evaluate(QC_JS)
                ns = await pg.evaluate("""() => { const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
                return { sw: [...document.querySelectorAll('#wenh .g291-sw, #wenh .g291-fswrow')].filter(vis).length, fighter: [...document.querySelectorAll('#wenh .g291-sublab')].filter(vis).map(e => e.textContent.trim()),
                    ids: [...document.querySelectorAll('#wenh [data-id]')].map(e => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i) }; }""")
                rec(act == who and ns["sw"] == 0 and not ns["fighter"] and len(ns["ids"]) > 0 and all(i.startswith("r_" if who == "ryo" else "a_") for i in ns["ids"]), f"qc_genji_hub_deck_no_switch_no_fighter_row_{who}_{tag}", {"act": act, **ns})
                b = q.get("banner", {})
                rec(b.get("fits") and "GENJI KUROGANE" in b.get("text", ""), f"qc_banner_name_not_truncated_hub_{who}_{tag}", b)
                f = q.get("footer", {})
                rec(f.get("hintClear") and f.get("lastCardClear"), f"qc_helper_and_last_card_clear_footer_hub_deck_{who}_{tag}", f)
                t = await one_tap('#wenh .g291-tab[data-tab="buy"]')
                tb = await pg.evaluate("() => [document.querySelector('#wenh .g291-tab.active')?.dataset.tab, document.querySelectorAll('#wenh .g291-bcard').length]")
                taps.append({"control": "tab BUY CARDS", "who": who, "after": tb, **t, "ok": tb[0] == "buy" and tb[1] > 0 and not t["swallowed"]})
                q = await pg.evaluate(QC_JS)
                rec(q.get("buy") and q.get("buyOk"), f"qc_buy_thumb_badge_clear_of_role_pill_{who}_{tag}", q.get("buy"))
                ns = await pg.evaluate("""() => { const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
                return { sw: [...document.querySelectorAll('#wenh .g291-sw, #wenh .g291-fswrow')].filter(vis).length, fighter: [...document.querySelectorAll('#wenh .g291-sublab')].filter(vis).map(e => e.textContent.trim()),
                    ids: [...document.querySelectorAll('#wenh [data-id]')].map(e => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i) }; }""")
                rec(ns["sw"] == 0 and not ns["fighter"] and len(ns["ids"]) > 0 and all(i.startswith("r_" if who == "ryo" else "a_") for i in ns["ids"]), f"qc_genji_hub_buy_no_switch_no_fighter_row_{who}_{tag}", ns)
                if who == "ryo":
                    rec("lean harder" not in (q.get("buyQuote") or "") and "cop" in (q.get("buyQuote") or ""), f"qc_buy_quote_about_copies_{tag}", q.get("buyQuote"))
            await pg.evaluate(HUBOPEN, "deck")
            await pg.wait_for_selector("#wenh.gg291.genji-hub")
            await pg.wait_for_timeout(300)
            if (await pg.evaluate("() => window.SAVE.act")) == "aoi":
                await pg.evaluate("() => { window.__ggLeader('ryo'); }")
                await pg.evaluate(HUBOPEN, "deck")
                await pg.wait_for_selector("#wenh.gg291.genji-hub")
                await pg.wait_for_timeout(300)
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
            rec(len(taps) >= 5 and all(x["ok"] and x["clicks"] == 1 for x in taps), f"qc_single_tap_response_all_three_tabs_both_leaders_{tag}", taps)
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
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n) { n.dataset.orig = n.innerHTML; n.innerHTML = n.innerHTML.replace(/\\+\\d+/, '+155'); } }""")
            g1 = await pg.evaluate(BD_GAP_JS)
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n && n.dataset.orig) n.innerHTML = n.dataset.orig; }""")
            rec(g1.get("ok") and g1.get("mode") == "single" and "+155" in (g1.get("tot") or ""), f"qc_confirm_boxes_gap8_above_buttons_and_labels_9px_3_digit_single_{tag}", g1)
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
            g2 = await pg.evaluate(BD_GAP_JS)
            rec(g2.get("ok") and g2.get("mode") == "multi" and "+155" in (g2.get("tot") or ""), f"qc_confirm_boxes_gap8_above_buttons_and_labels_9px_3_digit_multi_{tag}", g2)
            await pg.evaluate("""() => { var n = document.querySelector('#wenh .g291-modal .g291-totn'); if (n && n.dataset.orig) n.innerHTML = n.dataset.orig; }""")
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
            ns = await pg.evaluate("""() => { const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
                return { sw: [...document.querySelectorAll('#wenh .g291-sw, #wenh .g291-fswrow')].filter(vis).length, fighter: [...document.querySelectorAll('#wenh .g291-sublab')].filter(vis).map(e => e.textContent.trim()),
                    ids: [...document.querySelectorAll('#wenh [data-id]')].map(e => e.dataset.id).filter((v, i, a) => a.indexOf(v) === i) }; }""")
            evo_act = await pg.evaluate("() => window.SAVE.act || 'ryo'")
            ns["act"] = evo_act
            rec(ns["sw"] == 0 and not ns["fighter"] and len(ns["ids"]) > 0 and all(i.startswith("r_" if evo_act == "ryo" else "a_") for i in ns["ids"]), f"qc_genji_evolve_no_switch_no_fighter_row_{tag}", ns)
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
                    await set_leader(ewho)
                    await pg.evaluate("""() => { window.ENH.openEvo(window.SAVE, { save: () => {}, onSwitch: (to) => { window.__ggLeader(to); } }); }""")
                    await pg.wait_for_timeout(400)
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
                # Genji screens have no switch: change leader on this menu-only page's save, same swap as the old in-hub switch (callers reopen the screen after)
                if (await pg.evaluate("() => window.SAVE.act")) != who:
                    await set_leader(who); await pg.wait_for_timeout(300)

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
            # GG-291 review 7972708338: Aoi's Mirage Step (a_mirage) art framing shows her whole face on the large Evolve Moves card
            m_data = await pg.evaluate("""() => { const D = window.CARD_DATA || {}; const all = []; (function walk(o){ if (!o || typeof o !== 'object') return; if (o.id && o.art) all.push(o); Object.values(o).forEach(walk); })(D);
                const f = id => { const c = all.find(x => x.id === id); return c ? c.art : null; }; return { mirage: f('a_mirage'), wind: f('a_wind') }; }""")
            await pg.evaluate(HUBOPEN, "deck")
            await pg.wait_for_timeout(200)
            await set_fighter("aoi")
            await pg.evaluate("""() => { window.ENH.openEvo(window.SAVE, { save: () => {}, onSwitch: (to) => {} }); }""")
            await pg.wait_for_selector("#wenh.gg291.genji-evo"); await pg.wait_for_timeout(400)
            mir_live = []
            nch_m = await pg.evaluate("() => document.querySelectorAll('#wenh .g291-echip').length")
            for k in range(nch_m):
                await pg.locator('#wenh .g291-echip').nth(k).click(); await pg.wait_for_timeout(350)
                mir_live += await pg.evaluate("""() => [...document.querySelectorAll('#wenh .card[data-id="a_mirage"], #wenh .card[data-id="a_wind"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width >= 100 && r.height > 0; }).map(e => { const r = e.getBoundingClientRect(); const art = e.querySelector('.art'); const cs = art ? getComputedStyle(art) : null;
                    return { id: e.dataset.id, ak: e.dataset.ak, ax: e.dataset.ax, ay: e.dataset.ay, az: e.dataset.az, w: Math.round(r.width), h: Math.round(r.height), bgSize: cs && cs.backgroundSize, bgPos: cs && cs.backgroundPosition }; })""")
            m_act = await pg.evaluate("() => window.SAVE.act")
            mir_cards = [c for c in mir_live if c["id"] == "a_mirage"]
            wind_cards = [c for c in mir_live if c["id"] == "a_wind"]
            md = m_data.get("mirage") or []
            data_ok = len(md) == 4 and md[0] == "aoi_wind" and float(md[2]) <= 10 and float(md[3]) <= 1.5 and md != m_data.get("wind")
            live_ok = len(mir_cards) >= 1 and all(c["ak"] == "aoi_wind" and float(c["ay"]) <= 10 and float(c["az"]) <= 1.5 and [c["ak"], str(c["ax"]), str(c["ay"]), str(c["az"])] == [str(x) for x in md] for c in mir_cards)
            distinct = bool(mir_cards) and len(wind_cards) >= 1 and all((c["ax"], c["ay"], c["az"]) != (mir_cards[0]["ax"], mir_cards[0]["ay"], mir_cards[0]["az"]) for c in wind_cards)
            rec(m_act == "aoi" and data_ok and live_ok and distinct, f"qc_aoi_mirage_step_art_reframed_whole_face_distinct_from_wind_step_{tag}",
                {"act": m_act, "data": m_data, "largeMirage": mir_cards[:3], "largeWind": wind_cards[:3], "rule": "a_mirage art aoi_wind, ay<=10 (top of head/hair in frame), zoom<=1.5, framing differs from Wind Step"})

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

        # ------------------------------------------------------------------
        # GG-291: character switch removed from Genji's talk-menu screens (Evolve, Edit Deck, Buy Cards, Break Down);
        # kept, working both ways, on ring-menu Edit Deck and ring-menu Enhance. Starts from the title's Continue.
        # ------------------------------------------------------------------
        SW_INFO = r"""(function(){ var w = document.getElementById('wenh'); if (!w) return {noWenh: true};
            var vis = function(e){ var r = e.getBoundingClientRect(); var cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
            var ids = []; w.querySelectorAll('[data-id]').forEach(function(e){ if (vis(e) && ids.indexOf(e.dataset.id) < 0) ids.push(e.dataset.id); });
            w.querySelectorAll('.esw ~ * [class], .mrow, .erow').forEach(function(e){});
            var ban = w.querySelector('.g291-gban'); var next = null;
            if (ban) { var n = ban.nextElementSibling; while (n && (!vis(n) || n.classList.contains('g291-fswrow'))) n = n.nextElementSibling; next = n; }
            var gap = (ban && next) ? Math.round((next.getBoundingClientRect().top - ban.getBoundingClientRect().bottom) * 10) / 10 : null;
            var tab = w.querySelector('.g291-tab.active');
            return { act: (typeof SAVE !== 'undefined') ? SAVE.act : null, cls: w.className, on: w.classList.contains('on'),
                title: ((w.querySelector('.g291-title') || w.querySelector('h1, h2, .eh-title, .etitle') || {}).textContent || '').replace(/\s+/g, ' ').trim(),
                tab: tab ? tab.dataset.tab : null,
                swVisible: [].slice.call(w.querySelectorAll('.g291-sw, .g291-fswrow')).filter(vis).length,
                eswVisible: [].slice.call(w.querySelectorAll('.esw')).filter(vis).length,
                fighterLabels: [].slice.call(w.querySelectorAll('.g291-sublab')).filter(vis).map(function(e){ return e.textContent.trim(); }),
                ids: ids, ryo: ids.filter(function(i){ return /^r_/.test(i); }).length, aoi: ids.filter(function(i){ return /^a_/.test(i); }).length,
                gapBelowBanner: gap, nextEl: next ? next.className : null,
                docW: document.documentElement.scrollWidth, winW: innerWidth, shellSW: (w.querySelector('.g291-shell') || w).scrollWidth, shellCW: (w.querySelector('.g291-shell') || w).clientWidth }; })()"""
        SW_SEED = r"""(function(){ var S=c2S(),e=S.e;SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;['arrive','gymIn','genji','c2sRep','roam','called','c2lMap'].forEach(function(k){e[k]=1});e.run_fac='arc';
            ['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});S.q.cq2_locks=0;SAVE.qs=SAVE.qs||{};['cq2_arrive','cq2_hq','cq2_scout','cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){SAVE.qs[q]=9});e.n13='done';e.n13corner=1;e.tk={b0:1};SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;
            e.sealTalk=1; SAVE.evoLesson=1; SAVE.ess=140; SAVE.items=4200; e.ln = e.ln || {}; e.ln.open = 1; save(); try{c2QSync()}catch(x){}; c2Go('town','gym'); return 1; })()"""
        SW_CARDS = r"""(function(){ var S=SAVE; STORY.grant(S,'r_jab',1); STORY.grant(S,'r_jab',1); STORY.grant(S,'r_hook',1);
            var T=(SAVE.chars&&SAVE.chars.aoi)||null; if(T){STORY.ensure(T); STORY.grant(T,'a_kata',1); STORY.grant(T,'a_kote',1); STORY.grant(T,'a_kata',1); STORY.grant(T,'a_kote',1); STORY.syncOwn(T);} STORY.syncOwn(S); save(); return 1; })()"""
        SW_FREE = "!(document.querySelector('#result.on')||W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn||document.getElementById('g352')||document.getElementById('nqsting'))"
        async def sw_ev(pg, code):
            r_ = await pg.evaluate(PH_EV, code)
            return {"true": True, "false": False}.get(r_, r_)
        async def sw_btns(pg):
            return await pg.evaluate("() => [...document.querySelectorAll('button, [role=button]')].filter(e=>{var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}).map(e=>{var r=e.getBoundingClientRect();return [e.textContent.trim().replace(/\\s+/g,' '), Math.round(r.x+r.width/2), Math.round(r.y+r.height/2)]})")
        async def sw_tap(pg, names, wait=1500, tries=10):
            for _ in range(tries):
                for t, x, y in await sw_btns(pg):
                    if t in names:
                        await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(wait); return True
                await pg.wait_for_timeout(300)
            return False
        async def sw_keys(pg, k, ms):
            await pg.keyboard.down(k); await pg.wait_for_timeout(ms); await pg.keyboard.up(k); await pg.wait_for_timeout(400)
        async def sw_settle(pg, ms=15000):
            q = 0; t = 0
            while t < ms:
                if await sw_ev(pg, SW_FREE) is True:
                    q += 1
                    if q >= 6: return True
                else:
                    q = 0
                    if await sw_ev(pg, "!!W.dlg"):
                        if not await sw_tap(pg, {"OK", "Next \u25b8"}, 900, 1):
                            await pg.touchscreen.tap(pg.viewport_size["width"] // 2, int(pg.viewport_size["height"] * 0.83)); await pg.wait_for_timeout(600)
                await pg.wait_for_timeout(300); t += 300
            return False
        async def sw_info(pg):
            r_ = await pg.evaluate(SW_INFO)
            if not isinstance(r_, dict): r_ = {"raw": r_}
            r_["act"] = await sw_ev(pg, "SAVE.act")
            return r_
        async def sw_walk_to_genji(pg):
            # closed-loop walk back to the spot in front of Genji saved after the first approach (movement keys only)
            for _ in range(40):
                pos = json.loads(await sw_ev(pg, "JSON.stringify([W.ryo.x, W.ryo.y])"))
                dx, dy = SW_GENJI[0] - pos[0], SW_GENJI[1] - pos[1]
                if abs(dx) <= 12 and abs(dy) <= 12: return True
                if abs(dx) > 12: await sw_keys(pg, "ArrowRight" if dx > 0 else "ArrowLeft", min(900, int(abs(dx) * 3)))
                if abs(dy) > 12: await sw_keys(pg, "ArrowDown" if dy > 0 else "ArrowUp", min(900, int(abs(dy) * 3)))
            return False
        async def sw_genji_menu(pg):
            await pg.keyboard.press("e"); await pg.wait_for_timeout(1500)
            for _ in range(6):
                if any(t == "Switch up your style" for t, _, _ in await sw_btns(pg)): return True
                if not await sw_tap(pg, {"OK", "Next \u25b8"}, 1400, 1):
                    await pg.touchscreen.tap(pg.viewport_size["width"] // 2, int(pg.viewport_size["height"] * 0.83)); await pg.wait_for_timeout(1400)
            return False
        async def sw_back_to_genji(pg):
            try: await pg.locator("#ehBack").tap(timeout=4000); await pg.wait_for_timeout(1800)
            except Exception: pass
            for _ in range(5):
                if any(t == "Switch up your style" for t, _, _ in await sw_btns(pg)): return True
                if not await sw_tap(pg, {"OK", "Next \u25b8"}, 1400, 1): await pg.wait_for_timeout(800)
            return False
        async def sw_leave_genji(pg):
            for _ in range(5):
                if any(t == "Later" for t, _, _ in await sw_btns(pg)): break
                if not await sw_tap(pg, {"OK", "Next \u25b8"}, 1400, 1): await pg.wait_for_timeout(800)
            await sw_tap(pg, {"Later"}, 1800); await sw_settle(pg)

        # prepare a Chapter 2 gym save once (setup only), then every pass starts from the title's Continue
        sctx = await browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        spg = await sctx.new_page()
        await spg.route("**/index.html**", _rt)
        await spg.goto(url, wait_until="domcontentloaded")
        await spg.wait_for_function("() => !!(window.WORLD_API)", timeout=30000)
        await spg.wait_for_timeout(800)
        await spg.touchscreen.tap(195, 420)
        await spg.evaluate("WORLD_API.enter(true)"); await spg.wait_for_timeout(1500)
        await sw_ev(spg, "W._c2SkipCine=1;1")
        await spg.evaluate("WORLD_API.c2Begin(true)"); await spg.wait_for_timeout(2500)
        await sw_ev(spg, "try{phClose()}catch(e){};1")
        await sw_ev(spg, SW_SEED); await spg.wait_for_timeout(2000); await sw_settle(spg)
        await sw_ev(spg, "(function(){c2Enter('gym');return 1})()"); await spg.wait_for_timeout(3000); await sw_settle(spg)
        await sw_ev(spg, SW_CARDS)
        await sw_keys(spg, "ArrowUp", 300); await sw_keys(spg, "ArrowRight", 700); await sw_keys(spg, "ArrowUp", 200)
        global SW_GENJI
        SW_GENJI = json.loads(await sw_ev(spg, "JSON.stringify([W.ryo.x, W.ryo.y])"))
        await sw_ev(spg, "save();1")
        sw_state = await spg.evaluate("() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))")
        await sctx.close()

        for sw_w, sw_h in ((390, 844), (375, 667)):
            tag2 = f"{sw_w}x{sw_h}"
            wctx = await browser.new_context(viewport={"width": sw_w, "height": sw_h}, is_mobile=True, has_touch=True, device_scale_factor=1)
            wpg = await wctx.new_page()
            await wpg.route("**/index.html**", _rt)
            await wpg.goto(url, wait_until="domcontentloaded")
            await wpg.evaluate("(st) => { localStorage.clear(); Object.entries(st).forEach(([k, v]) => localStorage.setItem(k, v)); }", json.loads(sw_state))
            await wpg.reload(wait_until="domcontentloaded")
            await wpg.wait_for_function("() => !!(window.WORLD_API)", timeout=30000)
            await wpg.wait_for_timeout(2500)
            await wpg.touchscreen.tap(sw_w // 2, 420); await wpg.wait_for_timeout(800)
            cont = wpg.locator("#btnStory")
            cbb = await cont.bounding_box()
            await wpg.touchscreen.tap(cbb["x"] + cbb["width"] / 2, cbb["y"] + cbb["height"] / 2); await wpg.wait_for_timeout(5000); await sw_settle(wpg)
            cst = await sw_ev(wpg, "JSON.stringify({c2: c2On(), inside: W.inside && W.inside.id, act: SAVE.act})")
            cst = json.loads(cst) if isinstance(cst, str) and cst.startswith("{") else {"raw": cst}
            rec(cst.get("c2") is True and cst.get("inside") == "c2_gym", f"switch_continue_loads_chapter2_gym_save_{tag2}", cst)

            for who in ("ryo", "aoi"):
                if who == "aoi":
                    # leader change before talking to Genji: the HUD switch button, as a player
                    sb = wpg.locator("#wSwap"); sbb = await sb.bounding_box()
                    await wpg.touchscreen.tap(sbb["x"] + sbb["width"] / 2, sbb["y"] + sbb["height"] / 2); await wpg.wait_for_timeout(1500)
                    await sw_settle(wpg)
                    # setup only: Aoi's parked card list exists after the first switch; give her spare copies for Break Down
                    await sw_ev(wpg, "(function(){ if (SAVE.act !== 'aoi') return 0; STORY.ensure(SAVE); STORY.grant(SAVE,'a_kata',1); STORY.grant(SAVE,'a_kote',1); STORY.syncOwn(SAVE); save(); return STORY.breakableSpares(SAVE).length; })()")
                lead = await sw_ev(wpg, "SAVE.act")
                rec(lead == who, f"switch_leader_is_{who}_before_genji_{tag2}", {"act": lead})
                gm = await sw_genji_menu(wpg)
                await sw_tap(wpg, {"Evolve moves"}, 2200)
                inf = await sw_info(wpg)
                mine = inf.get(who, 0); other = inf.get("aoi" if who == "ryo" else "ryo", 0)
                rec(gm and inf.get("on") and "genji-evo" in (inf.get("cls") or "") and inf.get("title") == "EVOLVE MOVES"
                    and inf.get("swVisible") == 0 and not inf.get("fighterLabels") and inf.get("act") == who and mine > 0 and other == 0
                    and inf.get("gapBelowBanner") is not None and inf.get("gapBelowBanner") <= 16
                    and inf.get("docW", 9999) <= sw_w + 1 and inf.get("shellSW", 9999) <= inf.get("shellCW", 0) + 1,
                    f"genji_evolve_no_switch_no_fighter_row_only_{who}_moves_no_gap_{tag2}", inf)
                await sw_back_to_genji(wpg)
                await sw_tap(wpg, {"Switch up your style"}, 2200)
                for tab, label in (("deck", "EDIT DECK"), ("buy", "BUY CARDS"), ("break", "BREAK DOWN")):
                    await sw_tap(wpg, {label}, 1500)
                    inf = await sw_info(wpg)
                    mine = inf.get(who, 0); other = inf.get("aoi" if who == "ryo" else "ryo", 0)
                    rec(inf.get("on") and "genji-hub" in (inf.get("cls") or "") and inf.get("tab") == tab
                        and inf.get("swVisible") == 0 and not inf.get("fighterLabels") and inf.get("act") == who and mine > 0 and other == 0
                        and inf.get("gapBelowBanner") is not None and inf.get("gapBelowBanner") <= 16
                        and inf.get("docW", 9999) <= sw_w + 1 and inf.get("shellSW", 9999) <= inf.get("shellCW", 0) + 1,
                        f"genji_hub_{tab}_no_switch_no_fighter_row_only_{who}_cards_no_gap_{tag2}", inf)
                try: await wpg.locator("#ehBack").tap(timeout=4000); await wpg.wait_for_timeout(1800)
                except Exception: pass
                await sw_leave_genji(wpg)

                # ring menu: Edit Deck and Enhance keep the switch, both ways
                await sw_keys(wpg, "ArrowLeft", 900); await sw_keys(wpg, "ArrowUp", 450)
                await wpg.keyboard.press("e"); await wpg.wait_for_timeout(2000)
                ys = [t for t, _, _ in await sw_btns(wpg) if "Yes" in t]
                if ys: await sw_tap(wpg, {ys[0]}, 2400)
                for _ in range(10):
                    if any(t == "Change deck" for t, _, _ in await sw_btns(wpg)): break
                    await wpg.touchscreen.tap(sw_w // 2, int(sw_h * 0.62)); await wpg.wait_for_timeout(1500)
                ring_ok = await sw_tap(wpg, {"Change deck"}, 2400)
                seq = [await sw_info(wpg)]
                for to in (("aoi", "ryo") if who == "ryo" else ("ryo", "aoi")):
                    loc = wpg.locator('#wenh .g291-sw button[data-ch="%s"]' % to)
                    if await loc.count():
                        bb2 = await loc.first.bounding_box()
                        if bb2: await wpg.touchscreen.tap(bb2["x"] + bb2["width"] / 2, bb2["y"] + bb2["height"] / 2); await wpg.wait_for_timeout(1800)
                    seq.append(await sw_info(wpg))
                order = [who] + (["aoi", "ryo"] if who == "ryo" else ["ryo", "aoi"])
                ok_seq = all(("aoi-edit" in (x.get("cls") or "")) and x.get("swVisible") >= 1 and x.get("act") == o
                             and x.get(o, 0) > 0 and x.get("aoi" if o == "ryo" else "ryo", 0) == 0 for x, o in zip(seq, order))
                rec(ring_ok and ok_seq, f"ring_edit_deck_switch_present_and_works_both_ways_from_{who}_{tag2}",
                    {"order": order, "seq": [{k: x.get(k) for k in ("cls", "act", "swVisible", "ryo", "aoi", "ids")} for x in seq]})
                try: await wpg.locator("#ehBack").tap(timeout=4000); await wpg.wait_for_timeout(2000)
                except Exception: pass
                for _ in range(10):
                    if any(t == "Enhance cards" for t, _, _ in await sw_btns(wpg)): break
                    await wpg.touchscreen.tap(sw_w // 2, int(sw_h * 0.62)); await wpg.wait_for_timeout(1500)
                enh_ok = await sw_tap(wpg, {"Enhance cards"}, 2400)
                ENH_IDS = r"""(function(){ var w = document.getElementById('wenh'); var t = (w ? w.innerText : ''); return JSON.stringify({act: SAVE.act, esw: [].slice.call(w.querySelectorAll('.esw button')).map(function(b){ return b.dataset.ch + (b.classList.contains('on') || b.classList.contains('active') ? '*' : ''); }),
                    names: t.replace(/\s+/g, ' ').slice(0, 400)}); })()"""
                eseq = []
                e0 = await sw_info(wpg); e0["enh"] = await wpg.evaluate(ENH_IDS); eseq.append(e0)
                for to in (("aoi", "ryo") if who == "ryo" else ("ryo", "aoi")):
                    loc = wpg.locator('.esw button[data-ch="%s"]' % to)
                    if not await loc.count(): loc = wpg.locator('#wenh .esw button', has_text=("Aoi" if to == "aoi" else "Ryo"))
                    if await loc.count():
                        bb2 = await loc.first.bounding_box()
                        if bb2: await wpg.touchscreen.tap(bb2["x"] + bb2["width"] / 2, bb2["y"] + bb2["height"] / 2); await wpg.wait_for_timeout(1800)
                    ex = await sw_info(wpg); ex["enh"] = await wpg.evaluate(ENH_IDS); eseq.append(ex)
                ok_e = all(x.get("eswVisible") >= 1 and x.get("act") == o for x, o in zip(eseq, order)) and \
                    eseq[0].get("enh") != eseq[1].get("enh") and eseq[1].get("enh") != eseq[2].get("enh") and eseq[0].get("enh") == eseq[2].get("enh")
                rec(enh_ok and ok_e, f"ring_enhance_switch_present_and_works_both_ways_from_{who}_{tag2}",
                    {"order": order, "seq": [{"act": x.get("act"), "esw": x.get("eswVisible"), "enh": x.get("enh")} for x in eseq]})
                # leave the ring back to the gym floor for the next leader
                try: await wpg.locator("#ehBack").first.tap(); await wpg.wait_for_timeout(1500)
                except Exception: pass
                for _ in range(6):
                    if any(t == "Back" for t, _, _ in await sw_btns(wpg)): break
                    await wpg.touchscreen.tap(sw_w // 2, int(sw_h * 0.62)); await wpg.wait_for_timeout(1200)
                await sw_tap(wpg, {"Back"}, 1800); await sw_settle(wpg)
                # walk back to Genji's spot
                await sw_walk_to_genji(wpg)
            await wctx.close()


        # ------------------------------------------------------------------
        # Layout checks for earlier GG-291 fixes (approved pictures), from Continue as Ryo, 390x844 and 375x667
        # ------------------------------------------------------------------
        LINES_JS = r"""(e) => { if (!e) return null; const out = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
            while ((n = w.nextNode())) { for (let i = 0; i < n.length; i++) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const r = rg.getBoundingClientRect(); if (!r.width) continue;
                const t = Math.round(r.top); let L = out.find(o => Math.abs(o.t - t) < 4); if (!L) { L = {t: t, s: ''}; out.push(L); } L.s += n.data[i]; } }
            return out.sort((a, b) => a.t - b.t).map(o => o.s.trim()); }"""
        LAY_JS = r"""() => { const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return {l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height)}; };
            const lines = LINESFN;
            const modal = document.querySelector('#wenh .g291-modal');
            const sub = document.querySelector('#wenh .g291-buysub');
            const arr = document.querySelector('#wenh .g291-earr');
            return {
              modal: modal ? {mode: modal.dataset.mode, card: R(modal.querySelector('.g291-single-card')), head: R(modal.querySelector('.g291-mhead')), headLines: lines(modal.querySelector('.g291-mhead')),
                               pill: R(modal.querySelector('.g291-mpill')), math: R(modal.querySelector('.g291-mmath')), btns: R(modal.querySelector('.g291-mbtns'))} : null,
              sub: sub ? {lines: lines(sub)} : null,
              descs: [...document.querySelectorAll('#wenh .g291-bdesc')].map(e => ({t: e.textContent.trim(), lines: lines(e)})),
              arr: arr ? {r: R(arr), fs: parseFloat(getComputedStyle(arr).fontSize)} : null,
              chips: [...document.querySelectorAll('#wenh .g291-echip-c')].map(c => ({card: R(c.querySelector('.card')), kw: R(c.querySelector('.kw')), name: R(c.querySelector('.name'))})),
              cta: R(document.querySelector('#wenh #ehEvo')), tiles: [...document.querySelectorAll('#wenh .g291-etile')].map(R),
              evoBoxes: [...document.querySelectorAll('#wenh .g291-eprev .card, #wenh .g291-earr, #wenh .g291-etile, #wenh #ehEvo, #wenh .g291-echip-c')].map(e => { const r = R(e); let clipped = false; for (let a = e.parentElement; a && a.id !== 'wenh'; a = a.parentElement) { const cs = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(cs.overflowX) && a.scrollWidth > a.clientWidth + 1) clipped = true; }
                  return {cls: (e.className || e.id).toString().slice(0, 30), r: r, cutX: !r || r.l < -1 || r.r > innerWidth + 1 || e.scrollWidth > e.clientWidth + 1 || clipped}; }),
              grids: [...document.querySelectorAll('#wenh .g291-pgrid')].map(g => ({r: R(g), stacks: [...g.querySelectorAll('.g291-stk')].map(s => R(s)), gap: parseFloat(getComputedStyle(g).rowGap) || 0})),
              adds: [...document.querySelectorAll('#wenh #g291BoxGrid .g291-stk')].map(s => { const b = s.querySelector('.g291-act.add'); return {id: s.dataset.id, greyed: b ? (b.disabled || b.getAttribute('aria-disabled') === 'true') : null}; }),
              deckStacks: [...document.querySelectorAll('#wenh #g291DeckGrid .g291-stk')].map(s => ({id: s.dataset.id, n: parseInt(((s.querySelector('.g291-cnt') || {}).textContent || '').replace(/\D/g, ''), 10) || 1})),
              vh: innerHeight, vw: innerWidth, docW: document.documentElement.scrollWidth }; }""".replace("LINESFN", LINES_JS)
        async def lay(pg):
            return await pg.evaluate(LAY_JS)
        def near(a, b, tol):
            return a is not None and abs(a - b) <= tol
        def orphan(lines):
            return bool(lines) and len(lines) > 1 and len(lines[-1].split()) < 2

        async def lay_tap(pg, sel):
            loc = pg.locator(sel).first
            if await loc.count():
                bb = await loc.bounding_box()
                if bb:
                    await pg.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); await pg.wait_for_timeout(800); return True
            return False

        for lay_w, lay_h in ((390, 844), (375, 667)):
            lt = f"{lay_w}x{lay_h}"
            lctx = await browser.new_context(viewport={"width": lay_w, "height": lay_h}, is_mobile=True, has_touch=True, device_scale_factor=1)
            lpg = await lctx.new_page()
            await lpg.route("**/index.html**", _rt)
            await lpg.goto(url, wait_until="domcontentloaded")
            await lpg.evaluate("(st) => { localStorage.clear(); Object.entries(st).forEach(([k, v]) => localStorage.setItem(k, v)); }", json.loads(sw_state))
            await lpg.reload(wait_until="domcontentloaded")
            await lpg.wait_for_function("() => !!(window.WORLD_API)", timeout=30000)
            await lpg.wait_for_timeout(2500)
            await lpg.touchscreen.tap(lay_w // 2, 420); await lpg.wait_for_timeout(800)
            cbb = await lpg.locator("#btnStory").bounding_box()
            await lpg.touchscreen.tap(cbb["x"] + cbb["width"] / 2, cbb["y"] + cbb["height"] / 2); await lpg.wait_for_timeout(5000); await sw_settle(lpg)
            await sw_genji_menu(lpg)

            # Evolve Moves (approved v2_1): arrow size, chip role pill low on the art just above the name, CTA at the bottom
            await sw_tap(lpg, {"Evolve moves"}, 2200)
            m = await lay(lpg)
            chips_ok = len(m["chips"]) > 0 and all(c["card"] and c["kw"] and c["name"] and c["kw"]["b"] <= c["name"]["t"] + 2
                                                   and (c["name"]["t"] - c["kw"]["b"]) <= 6 and (c["kw"]["t"] - c["card"]["t"]) >= 0.4 * c["card"]["h"] for c in m["chips"])
            gap_bottom = (lay_h - m["cta"]["b"]) if m["cta"] else None
            tiles_bottom = max((t["b"] for t in m["tiles"]), default=None)
            gap_tiles = (m["cta"]["t"] - tiles_bottom) if (m["cta"] and tiles_bottom is not None) else None
            if lay_w == 390:
                bottom_ok = gap_bottom is not None and 6 <= gap_bottom <= 20 and gap_tiles is not None and gap_tiles >= 40
            else:
                # The approved v2_1 picture is 390x844 only, so at 375x667 the bottom-gap values are not compared.
                # Still require no overlap between the Evolve button and the stat tiles, and nothing cut off sideways.
                eb = m.get("evoBoxes") or []
                overlap = bool(m["cta"]) and tiles_bottom is not None and m["cta"]["t"] < tiles_bottom
                cut = [b for b in eb if b["cutX"]]
                bottom_ok = len(eb) > 0 and not overlap and not cut and m["docW"] <= lay_w + 1
                m["evo375"] = {"overlapCtaTiles": overlap, "cutOff": cut, "docW": m["docW"], "boxes": len(eb)}
            rec(m["arr"] is not None and m["arr"]["fs"] >= 32 and chips_ok and bottom_ok,
                f"layout_evolve_arrow_chip_pill_bottom_gap_as_v2_1_{lt}",
                {"arrowPx": m["arr"] and m["arr"]["fs"], "chips": [{"pillAboveName": c["name"]["t"] - c["kw"]["b"], "pillFromCardTop": c["kw"]["t"] - c["card"]["t"], "cardH": c["card"]["h"]} for c in m["chips"]],
                 "ctaBottomGap": gap_bottom, "tilesToCta": gap_tiles, "at375": m.get("evo375"),
                 "source": "approved v2_1_genji_evolve_moves.png (390x844 only; at 375x667 bottom gap not compared, only no overlap and nothing cut off)"})
            await sw_back_to_genji(lpg)
            await sw_tap(lpg, {"Switch up your style"}, 2200)

            # Edit Deck (approved v4_2 at 390x844: 4 card rows visible in each pane)
            await sw_tap(lpg, {"EDIT DECK"}, 1500)
            m = await lay(lpg)
            rows_fit = []
            for g in m["grids"]:
                if g["stacks"]:
                    sh = max(s["h"] for s in g["stacks"])
                    rows_fit.append(int((g["r"]["h"] + g["gap"]) // (sh + g["gap"])))
            deck_counts = {d["id"]: d["n"] for d in m["deckStacks"]}
            add_rule = []
            for a in m["adds"]:
                lim = 4
                expect_grey = deck_counts.get(a["id"], 0) >= lim
                add_rule.append({**a, "inDeck": deck_counts.get(a["id"], 0), "limit": lim, "expectGrey": expect_grey, "ok": a["greyed"] == expect_grey})
            if lay_w == 390:
                rec(len(rows_fit) == 2 and all(r >= 4 for r in rows_fit), "layout_edit_deck_4_card_rows_fit_390x844",
                    {"rowsFit": rows_fit, "grids": [g["r"] for g in m["grids"]], "stackH": [max((s["h"] for s in g["stacks"]), default=None) for g in m["grids"]], "source": "approved v4_2_genji_switch_style_edit_deck.png (4 rows of stacks)"})
            rec(len(add_rule) > 0 and all(a["ok"] for a in add_rule) and any(a["expectGrey"] for a in add_rule),
                f"layout_edit_deck_disabled_add_follows_copy_limit_{lt}", {"adds": add_rule, "deckStacks": m["deckStacks"], "source": "deck copy limit COP (4 for common/uncommon/rare)"})

            # Buy Cards (approved v2_2): subtitle balanced, no description ends with an orphaned last word
            await sw_tap(lpg, {"BUY CARDS"}, 1500)
            m = await lay(lpg)
            sub_ok = m["sub"] is not None and m["sub"]["lines"] == ["Add an extra copy of any basic move to your collection", "(max 6 per move)."]
            orph = [d for d in m["descs"] if orphan(d["lines"])]
            rec(sub_ok and len(m["descs"]) > 0 and not orph, f"layout_buy_cards_no_orphaned_last_word_{lt}",
                {"subtitle": m["sub"], "orphans": orph, "descs": m["descs"], "source": "approved v2_2_genji_switch_style.png"})

            # Break Down confirmations (approved v5_2 / v5_3 at 390x844): vertical placement and heading break
            await sw_tap(lpg, {"BREAK DOWN"}, 1500)
            await lay_tap(lpg, "#wenh .g291-mc")
            await lay_tap(lpg, "#g291BdGo")
            try: await lpg.wait_for_selector('#wenh .g291-modal[data-mode="single"]', timeout=5000)
            except Exception: pass
            await lpg.wait_for_timeout(500)
            m = await lay(lpg); md = m["modal"] or {}
            if lay_w == 390:
                ok = md.get("mode") == "single" and md.get("card") and near(md["card"]["t"], 90, 8) and md.get("head") and near(md["head"]["t"], 434, 12) \
                    and md.get("btns") and near(md["btns"]["t"], 760, 8) and near(lay_h - md["btns"]["b"], 26, 6)
            else:
                ok = md.get("mode") == "single" and md.get("btns") and md["btns"]["b"] <= lay_h and md.get("card") and md["card"]["t"] >= 0
            ok = ok and md.get("headLines") == ["Break down this card", "for Spirit Essence?"]
            rec(bool(ok), f"layout_breakdown_single_confirm_placed_and_heading_break_as_v5_2_{lt}",
                {"modal": md, "source": "approved v5_2_breakdown_confirm_single.png: card top 90, heading top ~434, buttons 760-819, heading 'Break down this card' / 'for Spirit Essence?'"})
            await lay_tap(lpg, "#g291BdNo")
            for _ in range(2):
                await lay_tap(lpg, "#wenh .g291-mc:not(.sel)")
            await lay_tap(lpg, "#g291BdGo")
            try: await lpg.wait_for_selector('#wenh .g291-modal[data-mode="multi"]', timeout=5000)
            except Exception: pass
            await lpg.wait_for_timeout(500)
            m = await lay(lpg); md = m["modal"] or {}
            hl = md.get("headLines") or []
            if lay_w == 390:
                ok = md.get("mode") == "multi" and md.get("pill") and near(md["pill"]["t"], 64, 8) and md.get("head") and near(md["head"]["t"], 469, 12) \
                    and md.get("btns") and near(md["btns"]["t"], 760, 8) and near(lay_h - md["btns"]["b"], 26, 6)
            else:
                ok = md.get("mode") == "multi" and md.get("btns") and md["btns"]["b"] <= lay_h
            ok = ok and len(hl) == 2 and hl[0].startswith("Break down these") and hl[1] == "for Spirit Essence?"
            rec(bool(ok), f"layout_breakdown_multi_confirm_placed_and_heading_break_as_v5_3_{lt}",
                {"modal": md, "source": "approved v5_3_breakdown_confirm_multi_wave.png: title pill top 64, buttons 760-817, heading breaks before 'for Spirit Essence?'"})
            # Multi-card Break Down that leaves 0 spares: the "+N Spirit Essence" toast must not overlap the empty-state text
            await lay_tap(lpg, "#g291BdYes")
            await lpg.wait_for_timeout(700)
            eo = await lpg.evaluate("""() => { const t = document.getElementById('toast'), emp = document.querySelector('#wenh .g291-bdempty');
                const R = e => { const r = e.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom}; };
                const vis = t && t.classList.contains('go') && parseFloat(getComputedStyle(t).opacity) > 0.05;
                const a = t ? R(t) : null, b = emp ? R(emp) : null;
                const overlap = !!(a && b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b);
                return { spares: document.querySelectorAll('#wenh .g291-mc').length, emptyVisible: !!emp, toastVisible: !!vis, toastText: t ? t.textContent.trim() : null,
                         toast: a && {t: Math.round(a.t), b: Math.round(a.b)}, empty: b && {t: Math.round(b.t), b: Math.round(b.b)}, overlap: overlap }; }""")
            rec(eo["spares"] == 0 and eo["emptyVisible"] and eo["toastVisible"] and "Spirit Essence" in (eo["toastText"] or "") and not eo["overlap"],
                f"breakdown_empty_state_toast_no_overlap_{lt}", eo)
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
