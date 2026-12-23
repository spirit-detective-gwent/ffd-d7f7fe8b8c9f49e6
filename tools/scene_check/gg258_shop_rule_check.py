#!/workspace/pwenv/bin/python3
"""GG-258 Guardrail: permanent Shop & Move-Learning Rule (Ernest / Erik, Dec 19 2026).

No shop, vendor or gacha in Chapter 1 or Chapter 2 may ever sell battle cards, card capsules or Spirit Essence.
Only trainers (Genji and future dojo / move trainers) teach moves or give cards. Non-battle Shonen Shogun /
Shonen Showdown binder collectibles are separate and never usable in Ryo's battle deck.

Static (fast, wired into tools/pagesite/release_gate.py as "gg258_shop_rule --static"):
  * Every shop / vendor / menu stock table in index.html (SHOPS.*, SHOPS[..] =, S2 menu shops, UDON_MENU,
    GK_MENU, CHIYO / DEPOT / RAMEN / IZAK item lists, HASE fallback, P2.MENU) is scanned: FAIL on any item
    with k 'card' / 'book' / 'ess' / 'capsule', or whose text sells a battle card, card capsule, fight
    manual or Spirit Essence.
  * Gacha Corner (nq_gk4) and Hon's Used Books (nq_gk3) stock only non-battle Shonen Showdown Collector Cards
    (k 'sscard': #13-#15 and #16-#17, GG-259 commit 3), with drawn icons and no "Restocking soon" note.
Live (390x844 Playwright, Chapter 2 Ginko Shotengai arcade):
  * Runtime scan of every live shop table (SHOPS, S2 menu shops, udon / Gekko menus, vending foods).
  * Open Gacha Corner and Hon's Used Books: only the non-battle Collector Cards listed, no "Restocking soon" note, no banned words.
  * Control: Dagashi Fumi still lists its snacks. 0 console / page errors.
  * --capture-sheet PATH writes the review sheet.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg258_shop_rule_check.py [--site DIR] [--static] [--capture-sheet PATH]
"""
import argparse
import asyncio
import io
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

RES = []
SHOTS = {}
BT = chr(96)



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
    RES.append((bool(ok), name, str(detail)))
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:400] if detail != "" else ""), flush=True)


BANNED_KINDS = {"card", "book", "ess", "essence", "capsule", "manual"}
BANNED_TEXT = re.compile(r"spirit essence|\bessence\b|battle card|card capsule|\bcapsule\b|fight manual|\bmanual\b|\bbooster\b", re.I)

TABLES = [
    ("SHOPS", re.compile(r"\bSHOPS(?:\.[A-Za-z0-9_]+|\[[^\]]*\])\s*=\s*\{")),
    ("MENU_SHOPS", re.compile(r"\b(?:SHOPS_M|M\.SHOPS)\s*=\s*\{")),
    ("MENU_SHOP_ASSIGN", re.compile(r"\bM\.SHOPS\.[A-Za-z0-9_]+\s*=\s*\{")),
    ("UDON_MENU", re.compile(r"\bUDON_MENU\s*=\s*\[")),
    ("GK_MENU", re.compile(r"\bGK_MENU\s*=\s*(?:root\.GK_MENU\s*=\s*)?\[")),
    ("CHIYO_ITEMS", re.compile(r"\bCHIYO_ITEMS\s*=\s*\[")),
    ("DEPOT_ITEMS", re.compile(r"\bDEPOT_ITEMS\s*=\s*\[")),
    ("RAMEN_ITEMS", re.compile(r"\bRAMEN_ITEMS\s*=\s*\[")),
    ("IZAK_ITEMS", re.compile(r"\bIZAK_ITEMS\s*=\s*\[")),
    ("HASE_FALLBACK", re.compile(r"\bHASE_FALLBACK\s*=\s*\[")),
    ("P2_MENU", re.compile(r"\bP2\.MENU\s*=\s*\[")),
]


def line_of(src, pos):
    return src.count("\n", 0, pos) + 1


def balanced(src, start):
    depth, i, n = 0, start, len(src)
    quotes = "'\"" + BT
    while i < n:
        c = src[i]
        if c in quotes:
            q = c
            i += 1
            while i < n and src[i] != q:
                i += 2 if src[i] == "\\" else 1
        elif src.startswith("//", i):
            i = src.find("\n", i)
            if i < 0:
                return src[start:]
        elif src.startswith("/*", i):
            j = src.find("*/", i + 2)
            i = n if j < 0 else j + 1
        elif c in "{[":
            depth += 1
        elif c in "}]":
            depth -= 1
            if depth == 0:
                return src[start:i + 1]
        i += 1
    return src[start:]


OBJ_RE = re.compile(r"\{[^{}]*\}")
ITEMISH = re.compile(r"\b(?:cost|base|base0|stock)\s*:")


def items_in(block):
    out = []
    for m in OBJ_RE.finditer(block):
        o = m.group(0)
        if ITEMISH.search(o) and re.search(r"\bid\s*:", o):
            out.append((m.start(), o))
    return out


def field(o, key):
    m = re.search(r"\b" + key + r"\s*:\s*'([^']*)'|\b" + key + r'\s*:\s*"([^"]*)"', o)
    if not m:
        return None
    return m.group(1) if m.group(1) is not None else m.group(2)


def banned_reason(o):
    k = (field(o, "k") or "").lower()
    if k in BANNED_KINDS:
        return "k: '%s'" % k
    txt = " ".join(filter(None, [field(o, f) for f in ("n", "d", "eff", "flavor")]))
    m = BANNED_TEXT.search(txt)
    if m:
        return 'text "%s"' % m.group(0)
    if re.search(r"\bbk\s*:\s*'", o):
        return "book payload field bk"
    return None


def shop_def(src, sid):
    m = re.search(r"SHOPS\." + sid + r"\s*=\s*\{", src)
    return balanced(src, m.end() - 1) if m else ""


def static_checks(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    seen, total, bad = set(), 0, []
    tables_found = {}
    for label, rx in TABLES:
        cnt = 0
        for m in rx.finditer(src):
            start = m.end() - 1
            block = balanced(src, start)
            cnt += 1
            for off, o in items_in(block):
                key = start + off
                if key in seen:
                    continue
                seen.add(key)
                total += 1
                why = banned_reason(o)
                if why:
                    bad.append("L%d %s: %s (%s)" % (line_of(src, key), label, why, o[:110].replace("\n", " ")))
        tables_found[label] = cnt
    rec(tables_found.get("SHOPS", 0) >= 8, "static.shop_tables_found", json.dumps(tables_found))
    rec(total >= 25, "static.shop_items_scanned", total)
    stray = []
    for m in re.finditer(r"\{[^{}]*\bk\s*:\s*'(card|book|ess|capsule)'[^{}]*\}", src):
        o = m.group(0)
        if not ITEMISH.search(o):
            continue
        ln_start = src.rfind("\n", 0, m.start()) + 1
        line = src[ln_start:src.find("\n", m.start())]
        if "NQ.gg258Retired" in line:
            continue  # Codex registry placeholder for the retired goods: never stocked, never for sale
        stray.append("L%d %s" % (line_of(src, m.start()), o[:110]))
    rec(not bad, "static.no_shop_sells_battle_cards_capsules_or_spirit_essence", bad or "0 banned items in %d shop items" % total)
    rec(not stray, "static.no_priced_card_book_or_essence_item_anywhere", stray or "only the Codex registry placeholder")

    # GG-259 commit 3: both stalls are restocked with strictly non-battle Shonen Showdown Collector Cards (k 'sscard').
    WANT_STOCK = {"nq_gk4": {"ss_gk4_card13": "ss_13", "ss_gk4_card14": "ss_14", "ss_gk4_card15": "ss_15"},
                  "nq_gk3": {"ss_gk3_card16": "ss_16", "ss_gk3_card17": "ss_17", "ss_gk3_card02": "ss_02"}}
    for sid, want in (("nq_gk4", "Collector Card"), ("nq_gk3", "Collector Cards")):
        d = shop_def(src, sid)
        its = [o for _, o in items_in(d)]
        got = {field(o, "id"): field(o, "cardId") for o in its}
        kinds = {field(o, "k") for o in its}
        icons = [field(o, "icon") for o in its]
        stocks = [re.search(r"\bstock\s*:\s*(\d+)", o) for o in its]
        rec(bool(d) and got == WANT_STOCK[sid] and kinds == {"sscard"} and all(m and m.group(1) == "1" for m in stocks),
            "static.%s_restocked_nonbattle_collector_cards" % sid, {"items": got, "kinds": sorted(k for k in kinds if k)})
        rec(bool(icons) and all(i in ("sscard", "sslore") for i in icons) and "Restocking soon" not in d,
            "static.%s_drawn_card_icons_no_restocking_note" % sid, icons)
        greeting = " ".join(filter(None, [field(d, "hi"), field(d, "restock")]))
        rec(bool(greeting) and not BANNED_TEXT.search(greeting) and not re.search(r"\bcards?\b", greeting.replace("collectible trading cards", "").replace("Collector Cards", "").replace("Collector Card", ""), re.I),
            "static.%s_copy_never_offers_banned_goods" % sid, greeting)
    rec("k: 'card'" not in shop_def(src, "nq_gk4") and "k: 'book'" not in shop_def(src, "nq_gk3"), "static.banned_kinds_removed_from_both_stalls")
    rec('if (!P.items.length && P.restock) h += \'<p class="shrestock">\'' in src, "static.empty_stall_shows_restock_note")
    try:
        base = subprocess.run(["git", "-C", site, "show", "origin/main:index.html"], capture_output=True, text=True).stdout
    except Exception:
        base = ""
    if base:
        changed = []
        for sid in ("nq_motors", "nq_gk1", "nq_gk2", "yk_west"):
            if shop_def(base, sid) != shop_def(src, sid):
                changed.append(sid)
        for name in ("UDON_MENU", "GK_MENU", "CHIYO_ITEMS", "RAMEN_ITEMS", "IZAK_ITEMS", "HASE_FALLBACK"):
            # DEPOT_ITEMS is checked separately below (GG-259 intentionally restocked Endo's counter)
            def arr(s):
                m = re.search(r"\b" + name + r"\s*=\s*(?:root\." + name + r"\s*=\s*)?\[", s)
                return balanced(s, m.end() - 1) if m else None
            if arr(base) != arr(src):
                changed.append(name)
        def arr_d(s):
            m = re.search(r"\bDEPOT_ITEMS\s*=\s*\[", s)
            return balanced(s, m.end() - 1) if m else None
        dd = arr_d(src) or ''
        ditems = [o for _, o in items_in(dd)]
        dbad = [field(o, 'id') for o in ditems if (field(o, 'k') or '') not in ('sscard', 'ssmod') or banned_reason(o)]
        dcards = sorted(field(o, 'cardId') or '' for o in ditems if field(o, 'k') == 'sscard')
        rec(bool(ditems) and not dbad and dcards == ['ss_18', 'ss_19'], 'static.depot_restock_only_nonbattle_collector_cards_and_mods', {'bad': dbad, 'cards': dcards})
        fb = re.search(r"Object\.keys\(FAC_SHOP\)\.forEach[^\n]*", base)
        fs = re.search(r"Object\.keys\(FAC_SHOP\)\.forEach[^\n]*", src)
        if (fb.group(0) if fb else None) != (fs.group(0) if fs else None):
            changed.append("FAC_SHOP fences")
        rec(not changed, "static.other_ch1_ch2_shops_untouched", changed or "Machi Motors, Dagashi Fumi, Ono Drugstore, West Street Stall, udon, Gekko, Chiyo, Depot, Ramen, Izakaya, Hase, 4 fences")
        vb = re.findall(r"window\.FFF_BUILD\s*=\s*['\"]([^'\"]+)['\"]", base)
        vs = re.findall(r"window\.FFF_BUILD\s*=\s*['\"]([^'\"]+)['\"]", src)
        _ok, _info = gg291_version_rule(src, base)
        rec(_ok, "static.version_same_everywhere_and_not_below_main", json.dumps(_info))


RUNTIME_SCAN = r"""(function(){ var out = [], errs = [];
 function add(src, it){ if (!it || typeof it !== 'object') return; out.push({src: src, id: it.id || '', k: it.k || '', n: String(it.n || ''), d: String(it.d || it.eff || it.flavor || '')}); }
 function items(v){ return typeof v === 'function' ? v() : v; }
 try { Object.keys(SHOPS).forEach(function(s){ var P = SHOPS[s]; var L = []; try { L = items(P.items) || []; } catch(e) { errs.push(s + ':' + e.message); } L.forEach(function(it){ add('SHOPS.' + s, it); }); }); } catch(e) { errs.push('SHOPS ' + e.message); }
 try { var M = root.FFF_S2MENUS; if (M && M.SHOPS) Object.keys(M.SHOPS).forEach(function(s){ var L = []; try { L = items(M.SHOPS[s].items) || []; } catch(e) { errs.push(s + ':' + e.message); } L.forEach(function(it){ add('S2MENUS.' + s, it); }); }); } catch(e) { errs.push('S2 ' + e.message); }
 try { (root.FFF_NQ && FFF_NQ.UDON_MENU || []).forEach(function(it){ add('UDON_MENU', it); }); } catch(e) { errs.push('udon ' + e.message); }
 try { (root.GK_MENU || []).forEach(function(it){ add('GK_MENU', it); }); } catch(e) { errs.push('gk ' + e.message); }
 try { if (typeof FOODS === 'object') Object.keys(FOODS).forEach(function(f){ add('FOODS(vending)', { id: f, n: FOODS[f].n }); }); } catch(e) {}
 var shops = {}; try { Object.keys(SHOPS).forEach(function(s){ var P = SHOPS[s]; shops[s] = { n: P.n, hi: P.hi, restock: P.restock || '', items: (items(P.items) || []).map(function(it){ return it.id + ':' + (it.k || ''); }) }; }); } catch(e) {}
 return JSON.stringify({ items: out, errs: errs, shops: shops }); })()"""

SHOP_DOM = r"""(function(){ var m = document.getElementById('wshop'); if (!m) return JSON.stringify({open: 0});
 var on = m.classList.contains('on'); var rows = Array.prototype.map.call(m.querySelectorAll('.shit'), function(r){ return r.dataset.i + '|' + r.innerText.replace(/\s+/g, ' '); });
 var rs = m.querySelector('.shrestock'); var box = m.querySelector('.shbox'); var b = box ? box.getBoundingClientRect() : null;
 var rv = false; if (rs) { var q = rs.getBoundingClientRect(); rv = q.width > 0 && q.height > 0 && q.top >= 0 && q.bottom <= innerHeight; }
 return JSON.stringify({ open: on ? 1 : 0, shop: m.dataset.shop, title: (m.querySelector('.shhd b') || {}).textContent || '', hi: (m.querySelector('.shhd p') || {}).textContent || '',
   rows: rows, buys: m.querySelectorAll('.shit button').length, restock: rs ? rs.textContent : '', restockVisible: rv,
   box: b ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null, text: m.innerText.replace(/\s+/g, ' ') }); })()"""


async def live(site):
    sys.path.insert(0, HERE)
    from sclib import boot_ch2, J, skipall, HUSH
    from playwright.async_api import async_playwright
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        try:
            await J(pg, "c2Enter('arcade');1"); await pg.wait_for_timeout(2500); await skipall(pg, 6); await J(pg, HUSH)
            room = await J(pg, "(function(){ try { return c2Room(); } catch(e) { return ''; } })()")
            if room != "c2_arcade":
                await J(pg, "intGo('c2_arcade');1"); await pg.wait_for_timeout(2000); await skipall(pg, 4); await J(pg, HUSH)
                room = await J(pg, "(function(){ try { return c2Room(); } catch(e) { return ''; } })()")
            rec(room in ("c2_arcade", "arcade"), "live.in_ginko_shotengai_arcade", room)
            await J(pg, "['n1','n2','n3','n4'].forEach(function(q){ try { FFF_GINKO.setOpen(q, 1); } catch(e) {} });1")
            await pg.wait_for_timeout(600)
            SHOTS["arcade_ginko_shotengai"] = await pg.screenshot()

            scan = await J(pg, RUNTIME_SCAN)
            bad = []
            for it in scan["items"]:
                k = (it["k"] or "").lower()
                txt = it["n"] + " " + it["d"]
                if k in BANNED_KINDS or BANNED_TEXT.search(txt):
                    bad.append("%s %s k=%s %s" % (it["src"], it["id"], k, txt[:60]))
            srcs = sorted(set(it["src"] for it in scan["items"]))
            rec(len(scan["items"]) >= 15, "live.runtime_shop_items_scanned", "%d items across %s" % (len(scan["items"]), srcs))
            rec(not bad, "live.runtime_no_shop_sells_banned_goods", bad or "0 banned")
            rec(not scan["errs"], "live.runtime_scan_no_errors", scan["errs"])
            for sid in ("nq_gk4", "nq_gk3"):
                s = scan["shops"].get(sid) or {}
                want = {"nq_gk4": ["ss_gk4_card13:sscard", "ss_gk4_card14:sscard", "ss_gk4_card15:sscard"], "nq_gk3": ["ss_gk3_card16:sscard", "ss_gk3_card17:sscard", "ss_gk3_card02:sscard"]}[sid]
                rec(s.get("items") == want and "Restocking soon" not in (s.get("hi") or ""), "live.%s_runtime_stock_nonbattle_collector_cards" % sid, s)

            async def open_shop(sid, key):
                await J(pg, "c2Shop('%s');1" % sid)
                await pg.wait_for_timeout(900)
                d = await J(pg, SHOP_DOM)
                SHOTS[key] = await pg.screenshot()
                await J(pg, "shopClose();1")
                await pg.wait_for_timeout(500)
                return d

            for sid, key, word in (("nq_gk4", "gacha_corner_nq_gk4", "collectible trading cards"), ("nq_gk3", "hons_used_books_nq_gk3", "Shonen Shogun gear")):
                d = await open_shop(sid, key)
                rec(d.get("open") == 1 and d.get("shop") == sid, "live.%s_shop_opens" % sid, {k: d.get(k) for k in ("open", "shop", "title")})
                want_ids = {"nq_gk4": ["ss_gk4_card13", "ss_gk4_card14", "ss_gk4_card15"], "nq_gk3": ["ss_gk3_card16", "ss_gk3_card17", "ss_gk3_card02"]}[sid]
                rows = d.get("rows") or []
                rec([r.split("|")[0] for r in rows] == want_ids and all("Collector Card" in r for r in rows), "live.%s_lists_collector_cards" % sid, rows)
                rec(not d.get("restock") and not d.get("restockVisible"), "live.%s_no_restocking_soon_note" % sid, d.get("restock"))
                rec("Restocking soon" not in (d.get("hi") or "") and "Collector Card" in (d.get("hi") or ""), "live.%s_greeting_offers_collector_cards" % sid, d.get("hi"))
                t = d.get("text") or ""
                rec(not re.search(r"spirit essence|fight manual|capsule|\bmanual|NEW CARD|battle card", t, re.I), "live.%s_no_banned_words_on_screen" % sid, t[:200])
                bx = d.get("box")
                rec(bool(bx) and bx[0] >= 0 and bx[2] <= 390 and bx[1] >= 0 and bx[3] <= 844, "live.%s_panel_fits_390x844" % sid, bx)

            d = await open_shop("nq_gk1", "control_dagashi_fumi_nq_gk1")
            rec(len(d.get("rows") or []) >= 1 and not d.get("restock"), "live.control_dagashi_fumi_still_sells", d.get("rows"))
        finally:
            rec(not errs, "live.zero_console_or_page_errors", errs[:5])
            await b.close()
            srv.shutdown()


def write_sheet(path):
    from PIL import Image, ImageDraw, ImageFont
    keys = ["arcade_ginko_shotengai", "gacha_corner_nq_gk4", "hons_used_books_nq_gk3", "control_dagashi_fumi_nq_gk1"]
    ims = [(k, Image.open(io.BytesIO(SHOTS[k])).convert("RGB")) for k in keys if k in SHOTS]
    if not ims:
        print("sheet: no shots")
        return
    cols = 2
    w, h = ims[0][1].size
    lab = 40
    rows = (len(ims) + cols - 1) // cols
    out = Image.new("RGB", (cols * w, rows * (h + lab)), (20, 18, 24))
    d = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
    except Exception:
        font = ImageFont.load_default()
    for i, (k, im) in enumerate(ims):
        x, y = (i % cols) * w, (i // cols) * (h + lab)
        out.paste(im, (x, y + lab))
        d.text((x + 10, y + 8), "GG-258  " + k, fill=(255, 230, 180), font=font)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    out.save(path)
    print("sheet:", path, [k for k, _ in ims])


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static", "--static-only", dest="static", action="store_true")
    ap.add_argument("--capture-sheet")
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    static_checks(site)
    if not a.static:
        await live(site)
    if a.capture_sheet:
        write_sheet(a.capture_sheet if os.path.isabs(a.capture_sheet) else os.path.join(site, a.capture_sheet))
    fails = [r for r in RES if not r[0]]
    print("\nGG-258 SHOP RULE CHECK: %d PASS / 0 WARN / %d FAIL" % (len(RES) - len(fails), len(fails)))
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
