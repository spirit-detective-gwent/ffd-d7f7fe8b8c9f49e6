#!/workspace/pwenv/bin/python3
"""GG-259 permanent guardrail: 390x844 Phone Binder Viewer for the Vol. I Shonen Showdown Collector Cards.

Static (--static, wired into tools/pagesite/release_gate.py):
  * SS_BINDER_BEGIN/END module + FFF_PHONE_BRIDGE present; Menu > More gets a "Card Binder" entry.
  * 60-card Encyclopedia integrity: #01-#60 all present with id, num, name, realm, role, category, lore; battle: false.
  * Realm split: six realms x 9 + Six Realms lore x 6 = 60.
  * Non-battle boundary: the binder never writes Ryo's battle deck / hand / cards.
  * window.FFF_BUILD and #ver unchanged vs origin/main.
Live (Playwright, 390x844 phone), Chapter 1 and Chapter 2 overworld:
  * Opens in one tap from the phone Menu; 60 slots #01-#60; All = 60; 7 realm pills whose totals sum to 60.
  * Counter matches fresh (0/60), partial (incl. #02 + #55-#60) and full (60/60) saves.
  * Collected vs uncollected sleeves are visually distinct; uncollected slots never leak name / role / lore.
  * Detail modal: opaque backdrop, binder header fully hidden (no bleed-through) for collected + locked cards.
  * Detail modal: #NN, name, realm, rarity, lore, non-empty art (real sprite art for #02 Son Genzo, illustrated art
    for non-hero cards), Prev/Next within the active filter, Close returns to the same binder scroll position.
  * Zero horizontal overflow, no overlapping pills / slots, vertical scroll works, Close returns to a playable overworld.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg259_phone_binder_check.py [--site DIR] [--static] [--capture-sheet PATH]
"""
import argparse
import asyncio
import io
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
RES = []
SHOTS = {}

REALM_TOTALS = {'modern': 9, 'victorian': 9, 'steamwar': 9, 'industrial': 9, 'feudal': 9, 'year2140': 9, 'six': 6}
PARTIAL = ['ss_02', 'ss_07', 'ss_08', 'ss_10', 'ss_13', 'ss_16', 'ss_20', 'ss_21', 'ss_24', 'ss_28', 'ss_33', 'ss_37', 'ss_42', 'ss_49', 'ss_53'] + ['ss_%02d' % i for i in range(55, 61)]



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


def js_array(src, name):
    m = re.search(r'\b(?:var|root\.)\s*' + name + r'\s*=\s*(\[)', src)
    if not m:
        return None
    i = m.start(1)
    depth, j, instr, esc = 0, i, None, False
    while j < len(src):
        c = src[j]
        if instr:
            if esc:
                esc = False
            elif c == '\\':
                esc = True
            elif c == instr:
                instr = None
        elif c in '"\'':
            instr = c
        elif c in '[{':
            depth += 1
        elif c in ']}':
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(src[i:j + 1])
                except Exception:
                    return None
        j += 1
    return None


def git_show(site, path):
    try:
        return subprocess.run(['git', '-C', site, 'show', 'origin/main:' + path], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
    except Exception:
        return ''


def static_checks(site):
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    a = src.find('/* SS_BINDER_BEGIN')
    b = src.find('/* SS_BINDER_END */', a + 1) if a >= 0 else -1
    mod = src[a:b] if a >= 0 and b > a else ''
    rec(bool(mod), 'static.binder.module_present', 'begin=%d end=%d' % (a, b))
    rec('root.FFF_PHONE_BRIDGE = {' in src and 'close: function () { phClose(); }' in src, 'static.binder.phone_bridge_present')
    rec("'Card Binder'" in mod and '#wpause.ph.home .ph-mgrid' in mod and "data-s=\"codex\"" in mod, 'static.binder.menu_more_card_binder_entry')
    rec('SH\\u014cNEN SHOWDOWN' in mod and 'VOL. I COLLECTOR BINDER' in mod, 'static.binder.title_with_macron_and_subtitle')
    rec("TOTAL + ' Collected'" in mod and 'ssb-bar' in mod, 'static.binder.progress_counter_and_bar')

    cards = js_array(src, 'SS_CARDS') or []
    ids = [c.get('id') for c in cards]
    want = ['ss_%02d' % i for i in range(1, 61)]
    rec(len(cards) == 60 and sorted(ids) == want, 'static.cards.60_ids_ss01_ss60', 'n=%d' % len(cards))
    nums = sorted(c.get('num') for c in cards)
    rec(nums == sorted('#%02d' % i for i in range(1, 61)), 'static.cards.numbers_01_60')
    blanks = [c.get('id') for c in cards if not all(isinstance(c.get(k), str) and c.get(k).strip() for k in ('n', 'realm', 'role', 'cat', 'desc', 'num'))]
    rec(not blanks, 'static.cards.every_card_has_name_realm_role_category_lore', 'blank=%s' % blanks)
    rec(all(c.get('battle') is False for c in cards), 'static.cards.all_non_battle')
    realms = {}
    for c in cards:
        realms[c.get('realm')] = realms.get(c.get('realm'), 0) + 1
    six = ['Modern Realm', 'Victorian Realm', 'Steam-War Realm', 'Industrial Realm', 'Feudal Realm', 'Year 2140 Realm']
    rec(all(realms.get(r) == 9 for r in six) and realms.get('Six Realms') == 6 and sum(realms.values()) == 60 and len(realms) == 7,
        'static.cards.realm_split_6x9_plus_six_realms_6_sums_60', realms)
    heroes = {c['id']: c['n'] for c in cards if c.get('cat') == 'champion'}
    rec(sorted(heroes) == want[:6], 'static.cards.named_hero_cards_01_06', heroes)
    for hid, sheet in (('ss_01', 'shonryu'), ('ss_02', 'genzo'), ('ss_03', 'raven'), ('ss_04', 'magnus'), ('ss_05', 'lucien'), ('ss_06', 'reika')):
        p = os.path.join(site, 'assets', 'shonen_showdown', sheet + '_sheet.png')
        if not os.path.isfile(p):
            rec(False, 'static.art.hero_sheet_%s' % sheet, 'missing')
    rec(all(os.path.isfile(os.path.join(site, 'assets', 'shonen_showdown', s + '_sheet.png')) for s in ('shonryu', 'genzo', 'raven', 'magnus', 'lucien', 'reika'))
        and "ss_02: 'masa'" in mod and 'idle_0' in mod, 'static.art.hero_cards_use_real_fighter_sheets')
    rec('function portrait(g, c, r)' in mod and 'var LOOKS = {' in mod, 'static.art.non_hero_cards_have_illustrated_portraits')

    writes = re.findall(r'SAVE\.(deck|hand|cards|battleDeck)\b\s*(?:=|\.push|\.splice)', mod)
    deck_refs = re.findall(r'\b(?:STORY\.deck|SAVE\.deck|deckAdd|addCard)\b', mod)
    rec(not writes and not deck_refs and 'SAVE' not in re.sub(r'SAVE\.ssCards', '', mod).replace('ssCards', ''),
        'static.boundary.binder_never_touches_battle_deck', {'writes': writes, 'deck_refs': deck_refs})
    rec('hasCard(c.id)' in mod and 'FFF_SS' in mod, 'static.boundary.binder_reads_collector_state_via_FFF_SS')

    base = git_show(site, 'index.html')
    if base:
        b0 = re.search(r'window\.FFF_BUILD\s*=\s*"[^"]*"', base)
        b1 = re.search(r'window\.FFF_BUILD\s*=\s*"[^"]*"', src)
        _ok, _info = gg291_version_rule(src, base)
        rec(_ok, 'static.build.version_same_everywhere_and_not_below_main', json.dumps(_info) if 'json' in globals() else str(_info))
        v0 = re.search(r'<p id="ver"[^>]*>.*?</p>', base)
        v1 = re.search(r'<p id="ver"[^>]*>.*?</p>', src)
        rec(bool(v0) and bool(v1) and v0.group(0) == v1.group(0), 'static.build.ver_element_markup_unchanged_vs_main')  # #ver is filled at runtime; its version is checked by static.build.version_same_everywhere_and_not_below_main
        try:
            base_cards = js_array(base, 'SS_CARDS')
            rec(base_cards == cards, 'static.cards.encyclopedia_data_unchanged_vs_main')
        except Exception as e:
            rec(False, 'static.cards.encyclopedia_data_unchanged_vs_main', str(e))
        n0, n1 = len(re.findall(r"k:\s*'sscard'", base)), len(re.findall(r"k:\s*'sscard'", src))
        rec(n0 == n1, 'static.shop.collector_card_stock_unchanged_vs_main', 'main=%d branch=%d' % (n0, n1))
    else:
        rec(False, 'static.build.origin_main_readable', 'git show origin/main:index.html failed')

    gate = os.path.join(site, 'tools', 'pagesite', 'release_gate.py')
    g = open(gate, encoding='utf-8').read() if os.path.isfile(gate) else ''
    rec('gg259_phone_binder_check.py' in g and 'parse_gg259_binder' in g, 'static.gate.binder_check_wired_into_release_gate')


STATE = """JSON.stringify((function(){
  var ov = document.getElementById('ssb-ov'), mo = document.getElementById('ssb-mo');
  var slots = [].slice.call(document.querySelectorAll('#ssb-ov .ssb-slot'));
  var pills = [].slice.call(document.querySelectorAll('#ssb-ov .ssb-pill'));
  function R(e){ var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }
  return {
    open: !!ov, modal: !!mo,
    cnt: (document.querySelector('#ssb-ov .ssb-cnt')||{}).textContent || '',
    title: (document.querySelector('#ssb-ov .ssb-ttl b')||{}).textContent || '',
    sub: (document.querySelector('#ssb-ov .ssb-ttl small')||{}).textContent || '',
    slots: slots.map(function(s){ return {id: s.dataset.id, num: s.dataset.num, got: s.classList.contains('got'), text: s.textContent.replace(/\\s+/g,' ').trim(), r: R(s)}; }),
    pills: pills.map(function(p){ return {f: p.dataset.f, on: p.classList.contains('on'), text: p.textContent.replace(/\\s+/g,' ').trim(), r: R(p), sw: p.scrollWidth, cw: p.clientWidth}; }),
    docOver: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ovOver: ov ? (ov.scrollWidth > ov.clientWidth + 1) : null,
    scOver: (function(){ var s = document.querySelector('#ssb-ov .ssb-scroll'); return s ? {over: s.scrollWidth > s.clientWidth + 1, top: s.scrollTop, sh: s.scrollHeight, ch: s.clientHeight} : null; })(),
    moOver: mo ? (mo.scrollWidth > mo.clientWidth + 1) : null,
    bridge: window.FFF_PHONE_BRIDGE ? FFF_PHONE_BRIDGE.state() : null,
    menu: (document.getElementById('wpause')||{}).className || ''
  };
})())"""

MODAL = """JSON.stringify((function(){
  var mo = document.getElementById('ssb-mo'); if (!mo) return null;
  var card = mo.querySelector('.ssm-card'), cv = mo.querySelector('canvas');
  var art = null;
  if (cv) { try { var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, cols = {}, n = 0;
      for (var i = 0; i < d.length; i += 16) { var k = (d[i] >> 3) + ',' + (d[i+1] >> 3) + ',' + (d[i+2] >> 3); if (!cols[k]) { cols[k] = 1; n++; } }
      art = { colors: n, drawn: cv.dataset.drawn || '', w: cv.width, h: cv.height, sleeve: cv.dataset.sleeve || '' }; } catch (e) { art = { err: String(e) }; } }
  function R(e){ var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }
  var parts = [].slice.call(mo.querySelectorAll('.ssm-nav, .ssm-card, .ssm-foot')).map(R);
  return { id: card && card.dataset.id, state: card && card.dataset.state, text: mo.innerText.replace(/\\s+/g, ' ').trim(),
    no: (mo.querySelector('.ssm-no')||{}).textContent || '', name: (mo.querySelector('.ssm-name')||{}).textContent || '',
    badges: [].map.call(mo.querySelectorAll('.ssm-bd'), function(b){ return b.textContent.trim(); }),
    lore: (mo.querySelector('.ssm-lore')||{}).textContent || '', art: art, parts: parts,
    prevDis: !!(mo.querySelector('[data-m=prev]')||{}).disabled, nextDis: !!(mo.querySelector('[data-m=next]')||{}).disabled,
    over: mo.scrollWidth > mo.clientWidth + 1, cardR: card ? R(card) : null };
})())"""


OCCLUSION = """JSON.stringify((function(){
  var mo = document.getElementById('ssb-mo'), ov = document.getElementById('ssb-ov');
  if (!mo || !ov) return { modal: !!mo, binder: !!ov };
  var cs = getComputedStyle(mo), bg = cs.backgroundColor, m = bg.match(/rgba?\\(([^)]+)\\)/), alpha = 1;
  if (m) { var p = m[1].split(',').map(function(x){ return parseFloat(x); }); alpha = p.length > 3 ? p[3] : 1; }
  var hdr = ov.querySelector('.ssb-hd'), filt = ov.querySelector('.ssb-filters');
  var hv = hdr ? getComputedStyle(hdr).visibility : 'none', ovv = getComputedStyle(ov).visibility;
  var pts = [], leaks = [];
  [hdr, filt].forEach(function(el){ if (!el) return; var r = el.getBoundingClientRect();
    [0.08, 0.3, 0.5, 0.7, 0.92].forEach(function(fx){ [0.3, 0.7].forEach(function(fy){ pts.push([r.left + r.width * fx, r.top + r.height * fy]); }); }); });
  pts.forEach(function(pt){ var e = document.elementFromPoint(pt[0], pt[1]);
    var inModal = !!(e && (e === mo || mo.contains(e)));
    var hidden = false; if (e) { var q = e; while (q && q !== document.body) { if (getComputedStyle(q).visibility === 'hidden') { hidden = true; break; } q = q.parentNode; } }
    if (!inModal && !hidden) leaks.push([Math.round(pt[0]), Math.round(pt[1]), e ? (e.id || e.className || e.tagName) : null]); });
  var nav = mo.querySelector('.ssm-nav'), navTop = null;
  if (nav) { var nr = nav.getBoundingClientRect(); var e2 = document.elementFromPoint(195, Math.max(2, nr.top - 5)); navTop = e2 ? (e2.id || e2.className || e2.tagName) : null; }
  return { modal: true, binder: true, bg: bg, alpha: alpha, opacity: parseFloat(cs.opacity), binderVisibility: ovv, headerVisibility: hv,
    points: pts.length, leaks: leaks, aboveNav: navTop, card: (mo.querySelector('.ssm-card')||{}).dataset ? mo.querySelector('.ssm-card').dataset.state : null };
})())"""


def occluded(o):
    return (isinstance(o, dict) and o.get('modal') and o.get('alpha') == 1 and o.get('opacity') == 1 and not o.get('leaks')
            and o.get('points', 0) >= 10 and (o.get('binderVisibility') == 'hidden' or o.get('headerVisibility') == 'hidden'))

def overlap(rects):
    bad = []
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            a, b = rects[i], rects[j]
            if a[0] < b[2] - 0.5 and b[0] < a[2] - 0.5 and a[1] < b[3] - 0.5 and b[1] < a[3] - 0.5:
                bad.append((i, j))
    return bad


async def live(site, capture):
    sys.path.insert(0, HERE)
    from sclib import boot_ch1, boot_ch2, J
    from playwright.async_api import async_playwright
    errs = []

    async def snap(pg):
        return await J(pg, STATE)

    async def modal(pg):
        return await J(pg, MODAL)

    async def open_menu(pg):
        await J(pg, "try{ if (document.getElementById('ssb-ov')) FFF_SS_BINDER.close(false); }catch(e){}; pause('home');1")
        await pg.wait_for_timeout(700)

    async def tap_binder_button(pg):
        loc = pg.locator('#wpause button[data-s="binder"]')
        n = await loc.count()
        if n:
            await loc.first.scroll_into_view_if_needed()
            await loc.first.tap()
        await pg.wait_for_timeout(1100)
        return n

    async def set_cards(pg, ids):
        await J(pg, "SAVE.ssCards = {}; %s; 1" % '; '.join("SAVE.ssCards['%s'] = 1" % i for i in ids))

    def check_layout(tag, st):
        pills = st.get('pills') or []
        slots = st.get('slots') or []
        pov = overlap([p['r'] for p in pills])
        sov = overlap([s['r'] for s in slots])
        clip = [p['text'] for p in pills if p['sw'] > p['cw'] + 1]
        offscreen = [p['text'] for p in pills if p['r'][0] < -0.5 or p['r'][2] > 390.5] + [s['num'] for s in slots if s['r'][0] < -0.5 or s['r'][2] > 390.5]
        sc = st.get('scOver') or {}
        rec(not st.get('docOver') and st.get('ovOver') is False and sc.get('over') is False, 'live.%s.zero_horizontal_overflow' % tag, {'doc': st.get('docOver'), 'ov': st.get('ovOver'), 'scroll': sc.get('over')})
        rec(not pov and not sov and not clip and not offscreen, 'live.%s.no_overlap_no_clipped_pills' % tag, {'pill_overlaps': pov, 'slot_overlaps': sov[:5], 'clipped': clip, 'offscreen': offscreen[:5]})

    async with async_playwright() as p:
        cards_by_id = {}
        # ---------------- Chapter 1 ----------------
        srv, b, ctx, pg = await boot_ch1(p, site, errs)
        cards = await J(pg, "JSON.stringify(FFF_SS.CARDS)")
        cards_by_id = {c['id']: c for c in cards} if isinstance(cards, list) else {}
        await set_cards(pg, [])
        deck0 = await J(pg, "JSON.stringify({deck: SAVE.deck || null, cards: SAVE.cards || null, hand: SAVE.hand || null})")
        await open_menu(pg)
        btn = pg.locator('#wpause button[data-s="binder"]')
        bt = (await btn.first.inner_text()).strip() if await btn.count() else ''
        br = await btn.first.bounding_box() if await btn.count() else None
        others = await J(pg, "JSON.stringify([].map.call(document.querySelectorAll('#wpause.ph.home .ph-mgrid button'), function(b){var r=b.getBoundingClientRect(); return [b.dataset.s||b.dataset.a, r.left, r.top, r.right, r.bottom];}))")
        bov = []
        if br and isinstance(others, list):
            me = [br['x'], br['y'], br['x'] + br['width'], br['y'] + br['height']]
            bov = overlap([me] + [o[1:] for o in others if o[0] != 'binder'])
        rec(bt == 'Card Binder' and br and br['width'] > 80 and br['y'] + br['height'] <= 844 and not bov, 'live.ch1.menu_more_shows_card_binder_button', {'text': bt, 'box': br, 'overlap': bov})
        if capture:
            SHOTS['1 Phone Menu - Card Binder'] = await pg.screenshot()
        n = await tap_binder_button(pg)
        st = await snap(pg)
        rec(n == 1 and isinstance(st, dict) and st.get('open'), 'live.ch1.card_binder_opens_from_phone_menu', {'buttons': n, 'open': isinstance(st, dict) and st.get('open')})
        rec(st.get('title') == 'SH\u014cNEN SHOWDOWN' and st.get('sub') == 'VOL. I COLLECTOR BINDER', 'live.ch1.header_title_and_subtitle', [st.get('title'), st.get('sub')])
        slots = st.get('slots') or []
        rec(len(slots) == 60 and [s['num'] for s in slots] == ['#%02d' % i for i in range(1, 61)], 'live.ch1.all_60_slots_01_to_60_in_order', len(slots))
        rec(st.get('cnt') == '0 / 60 Collected', 'live.ch1.fresh_save_counter_0_of_60', st.get('cnt'))
        pills = st.get('pills') or []
        tots = {}
        for pl in pills:
            m = re.search(r'(\d+)/(\d+)$', pl['text'])
            tots[pl['f']] = int(m.group(2)) if m else None
        realm_sum = sum(v or 0 for k, v in tots.items() if k != 'all')
        rec([pl['f'] for pl in pills] == ['all', 'modern', 'victorian', 'steamwar', 'industrial', 'feudal', 'year2140', 'six'] and tots.get('all') == 60
            and all(tots.get(k) == v for k, v in REALM_TOTALS.items()) and realm_sum == 60,
            'live.ch1.eight_pills_all60_realm_totals_sum_60', tots)
        rec(all(not s['got'] for s in slots) and all('???' in s['text'] for s in slots), 'live.ch1.fresh_save_all_slots_uncollected_sleeves')
        check_layout('ch1.fresh', st)
        # vertical scroll
        await pg.evaluate("document.querySelector('#ssb-ov .ssb-scroll').scrollTop = 99999")
        await pg.wait_for_timeout(300)
        st2 = await snap(pg)
        sc2 = st2.get('scOver') or {}
        rec(sc2.get('sh', 0) > sc2.get('ch', 0) and sc2.get('top', 0) > 100, 'live.ch1.binder_scrolls_vertically', sc2)
        await pg.evaluate("document.querySelector('#ssb-ov .ssb-scroll').scrollTop = 0")

        # uncollected modal #01 on fresh save
        await pg.locator('#ssb-ov .ssb-slot[data-id="ss_01"]').tap()
        await pg.wait_for_timeout(700)
        md = await modal(pg)
        c1 = cards_by_id.get('ss_01', {})
        leak = [k for k in ('n', 'role', 'desc') if c1.get(k) and c1[k] in (md or {}).get('text', '')]
        rec(isinstance(md, dict) and md.get('state') == 'locked' and md.get('no') == '#01' and 'Not yet collected' in md.get('text', '') and not leak,
            'live.ch1.uncollected_modal_locked_no_lore_leak', {'leak': leak, 'text': (md or {}).get('text', '')[:160]})
        rec(isinstance(md, dict) and md.get('prevDis') and not md.get('nextDis'), 'live.ch1.first_slot_prev_disabled_next_enabled', md and [md.get('prevDis'), md.get('nextDis')])
        if capture:
            SHOTS['6 Detail - #01 Uncollected Sleeve'] = await pg.screenshot()
        oc = await J(pg, OCCLUSION)
        rec(occluded(oc) and isinstance(oc, dict) and oc.get('card') == 'locked', 'live.ch1.locked_modal_opaque_no_binder_header_bleed_through', oc)
        await pg.locator('#ssb-mo [data-m="next"]').tap()
        await pg.wait_for_timeout(400)
        md = await modal(pg)
        rec(isinstance(md, dict) and md.get('no') == '#02' and md.get('state') == 'locked', 'live.ch1.locked_modal_next_goes_to_02', md and md.get('no'))
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)
        rec(not await J(pg, "!!document.getElementById('ssb-mo')") and await J(pg, "!!document.getElementById('ssb-ov')"), 'live.ch1.modal_close_returns_to_binder')
        rec(await J(pg, "(function(){var o=document.getElementById('ssb-ov'); return !!o && getComputedStyle(o).visibility === 'visible' && !o.classList.contains('ssb-behind');})()") is True,
            'live.ch1.binder_visible_again_after_locked_modal_close')

        # close binder -> playable overworld
        await pg.locator('#ssb-ov .ssb-x').tap()
        await pg.wait_for_timeout(600)
        st = await snap(pg)
        rec(not st.get('open') and not st.get('menu') and st.get('bridge') and not st['bridge'].get('paused') and not st['bridge'].get('dlg'),
            'live.ch1.close_binder_returns_to_playable_overworld', {'menu': st.get('menu'), 'bridge': st.get('bridge')})

        # partial save
        await set_cards(pg, PARTIAL)
        await open_menu(pg)
        await tap_binder_button(pg)
        st = await snap(pg)
        got = sorted(s['id'] for s in st.get('slots') or [] if s['got'])
        rec(st.get('cnt') == '%d / 60 Collected' % len(PARTIAL) and got == sorted(PARTIAL), 'live.ch1.partial_save_counter_matches', {'cnt': st.get('cnt'), 'got': got})
        slots = st.get('slots') or []
        leaks = []
        for s in slots:
            c = cards_by_id.get(s['id'], {})
            if not s['got'] and (c.get('n', '#') in s['text']):
                leaks.append(s['id'])
        spoil_names = [cards_by_id.get(s['id'], {}).get('n') for s in slots if not s['got']]
        html_empty = await J(pg, "[].map.call(document.querySelectorAll('#ssb-ov .ssb-slot.empty'), function(s){return s.outerHTML}).join('')")
        html_leak = [nm for nm in spoil_names if nm and isinstance(html_empty, str) and nm in html_empty]
        rec(not leaks and not html_leak and all('???' in s['text'] and 'EMPTY SLEEVE' in s['text'].upper() for s in slots if not s['got'])
            and all(cards_by_id[s['id']]['n'] in s['text'] for s in slots if s['got']),
            'live.ch1.collected_show_names_uncollected_sleeves_no_spoiler', {'leaks': leaks, 'html_leak': html_leak})
        styles = await J(pg, """JSON.stringify((function(){ var a = document.querySelector('#ssb-ov .ssb-slot.got .ssb-card'), b = document.querySelector('#ssb-ov .ssb-slot.empty .ssb-card');
          if (!a || !b) return null; var ca = getComputedStyle(a), cb = getComputedStyle(b); return {a: [ca.borderTopStyle, ca.borderTopColor], b: [cb.borderTopStyle, cb.borderTopColor]}; })())""")
        rec(isinstance(styles, dict) and styles['a'][0] == 'solid' and styles['b'][0] == 'dashed', 'live.ch1.collected_vs_uncollected_distinct_frames', styles)
        check_layout('ch1.partial', st)
        if capture:
            SHOTS['2 Binder - All (partial %d/60)' % len(PARTIAL)] = await pg.screenshot()

        # realm filters
        filt_ok, filt_detail = True, {}
        for key, tot in REALM_TOTALS.items():
            await pg.locator('#ssb-ov .ssb-pill[data-f="%s"]' % key).tap()
            await pg.wait_for_timeout(450)
            stf = await snap(pg)
            ids = [s['id'] for s in stf.get('slots') or []]
            on = [pl['f'] for pl in stf.get('pills') or [] if pl['on']]
            want_ids = sorted(c['id'] for c in cards_by_id.values() if (c['realm'] == 'Six Realms' and key == 'six') or (key != 'six' and c['realm'].lower().replace('-', '').replace(' realm', '').replace(' ', '') == key))
            ok = len(ids) == tot and sorted(ids) == want_ids and on == [key]
            filt_detail[key] = {'n': len(ids), 'ok': ok}
            filt_ok = filt_ok and ok
            if key == 'feudal':
                check_layout('ch1.feudal_filter', stf)
                if capture:
                    SHOTS['3 Binder - Feudal Realm filter'] = await pg.screenshot()
        rec(filt_ok and sum(REALM_TOTALS.values()) == 60, 'live.ch1.each_realm_filter_exact_subset_sum_60', filt_detail)
        await pg.locator('#ssb-ov .ssb-pill[data-f="all"]').tap()
        await pg.wait_for_timeout(400)

        # collected hero modal #02, with scroll restore
        await pg.evaluate("document.querySelector('#ssb-ov .ssb-scroll').scrollTop = 0")
        await pg.locator('#ssb-ov .ssb-slot[data-id="ss_02"]').tap()
        await pg.wait_for_timeout(900)
        md = await modal(pg)
        c2 = cards_by_id.get('ss_02', {})
        txt = (md or {}).get('text', '')
        rec(isinstance(md, dict) and md.get('state') == 'collected' and md.get('no') == '#02' and md.get('name') == c2.get('n') and c2.get('realm') in ' '.join(md.get('badges') or [])
            and any('Grail' in x for x in md.get('badges') or []) and c2.get('desc') in txt and 'NON-BATTLE COLLECTOR CARD' in txt.upper(),
            'live.ch1.detail_02_son_genzo_number_name_realm_rarity_lore', {'no': (md or {}).get('no'), 'name': (md or {}).get('name'), 'badges': (md or {}).get('badges'), 'lore_ok': c2.get('desc') in txt})
        art = (md or {}).get('art') or {}
        hero_px = await J(pg, """JSON.stringify((function(){ var cv = document.querySelector('#ssb-mo canvas[data-art="ss_02"]'); if (!cv) return null; var m = FFF_SS.SPR_META.masa, fr = m.frames.idle_0;
          var im = FFF_SS.loadImg(m.sheet); if (!im || !im.complete) return {loaded:false}; var t = document.createElement('canvas'); t.width = fr.w; t.height = fr.h; var q = t.getContext('2d'); q.drawImage(im, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
          var sd = q.getImageData(0,0,fr.w,fr.h).data, cols = {}; for (var i = 0; i < sd.length; i += 4) { if (sd[i+3] > 200) cols[sd[i]+','+sd[i+1]+','+sd[i+2]] = 1; }
          var cd = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data, hit = {}, seen = {}; for (var j = 0; j < cd.length; j += 4) { var k = cd[j]+','+cd[j+1]+','+cd[j+2]; seen[k] = 1; }
          var tot = 0, got = 0; for (var c in cols) { tot++; if (seen[c]) got++; } return {loaded:true, spriteColors: tot, matched: got}; })())""")
        rec(isinstance(hero_px, dict) and hero_px.get('loaded') and hero_px.get('spriteColors', 0) >= 6 and hero_px.get('matched', 0) >= 0.8 * hero_px.get('spriteColors', 1) and art.get('drawn') == '1',
            'live.ch1.detail_02_renders_real_genzo_sprite_art', hero_px)
        parts = (md or {}).get('parts') or []
        cr = (md or {}).get('cardR')
        rec(isinstance(md, dict) and not md.get('over') and not overlap(parts) and cr and cr[0] >= 0 and cr[2] <= 390 and cr[3] <= 844,
            'live.ch1.detail_modal_fits_390x844_no_overlap', {'parts': parts, 'card': cr})
        if capture:
            SHOTS['4 Detail - #02 Son Genzo (hero)'] = await pg.screenshot()
        oc = await J(pg, OCCLUSION)
        rec(occluded(oc) and isinstance(oc, dict) and oc.get('card') == 'collected', 'live.ch1.collected_modal_02_opaque_no_binder_header_bleed_through', oc)
        await pg.locator('#ssb-mo [data-m="next"]').tap()
        await pg.wait_for_timeout(500)
        md = await modal(pg)
        rec(isinstance(md, dict) and md.get('no') == '#03', 'live.ch1.detail_next_advances_to_03', md and md.get('no'))
        await pg.locator('#ssb-mo [data-m="prev"]').tap()
        await pg.wait_for_timeout(300)
        await pg.locator('#ssb-mo [data-m="prev"]').tap()
        await pg.wait_for_timeout(400)
        md = await modal(pg)
        rec(isinstance(md, dict) and md.get('no') == '#01' and md.get('state') == 'locked', 'live.ch1.detail_prev_back_to_locked_01', md and [md.get('no'), md.get('state')])
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)

        # non-hero #20 modal + scroll restore
        await pg.evaluate("document.querySelector('#ssb-ov .ssb-scroll').scrollTop = 700")
        await pg.wait_for_timeout(200)
        top0 = await J(pg, "document.querySelector('#ssb-ov .ssb-scroll').scrollTop")
        await pg.locator('#ssb-ov .ssb-slot[data-id="ss_20"]').tap()
        await pg.wait_for_timeout(800)
        md = await modal(pg)
        c20 = cards_by_id.get('ss_20', {})
        art = (md or {}).get('art') or {}
        rec(isinstance(md, dict) and md.get('state') == 'collected' and md.get('no') == '#20' and md.get('name') == c20.get('n') and c20.get('desc') in md.get('text', '')
            and any(c20.get('realm') == x for x in md.get('badges') or []) and len(md.get('badges') or []) >= 2 and art.get('colors', 0) >= 12 and art.get('drawn') == '1',
            'live.ch1.detail_20_lady_tsukiko_lore_and_illustrated_art', {'name': (md or {}).get('name'), 'badges': (md or {}).get('badges'), 'art': art})
        if capture:
            SHOTS['5 Detail - #20 Lady Tsukiko (non-hero)'] = await pg.screenshot()
        oc = await J(pg, OCCLUSION)
        rec(occluded(oc) and isinstance(oc, dict) and oc.get('card') == 'collected', 'live.ch1.collected_modal_20_opaque_no_binder_header_bleed_through', oc)
        common_col = await J(pg, "(function(){var b=document.querySelector('#ssb-mo .ssm-bd[data-rarity=Common]'); return b ? getComputedStyle(b).color : null;})()")
        rec(common_col == 'rgb(196, 204, 224)', 'live.ch1.common_rarity_label_brightened_c4cce0', common_col)
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)
        top1 = await J(pg, "document.querySelector('#ssb-ov .ssb-scroll').scrollTop")
        top0, top1 = float(top0 or 0), float(top1 or 0)
        rec(abs(top1 - top0) <= 1 and top0 > 100, 'live.ch1.modal_close_restores_binder_scroll', {'before': top0, 'after': top1})

        # lore #55 modal
        await J(pg, "FFF_SS_BINDER.openCard('ss_55');1")
        await pg.wait_for_timeout(700)
        md = await modal(pg)
        c55 = cards_by_id.get('ss_55', {})
        rec(isinstance(md, dict) and md.get('no') == '#55' and c55.get('desc') in md.get('text', '') and 'Six Realms' in ' '.join(md.get('badges') or []), 'live.ch1.detail_55_lore_card_six_realms', (md or {}).get('badges'))
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)

        # filter-scoped Prev/Next
        await pg.locator('#ssb-ov .ssb-pill[data-f="six"]').tap()
        await pg.wait_for_timeout(400)
        await pg.locator('#ssb-ov .ssb-slot[data-id="ss_55"]').tap()
        await pg.wait_for_timeout(500)
        md = await modal(pg)
        first_ok = isinstance(md, dict) and md.get('prevDis') and '1 / 6' in md.get('text', '')
        await pg.locator('#ssb-mo [data-m="next"]').tap()
        await pg.wait_for_timeout(400)
        md2 = await modal(pg)
        rec(first_ok and isinstance(md2, dict) and md2.get('no') == '#56', 'live.ch1.prev_next_stay_within_active_realm_filter', {'first': (md or {}).get('text', '')[:40], 'next': (md2 or {}).get('no')})
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)

        # Back returns to phone menu
        await pg.locator('#ssb-ov .ssb-back').tap()
        await pg.wait_for_timeout(700)
        st = await snap(pg)
        rec(not st.get('open') and 'ph' in (st.get('menu') or '') and await pg.locator('#wpause button[data-s="binder"]').count() == 1, 'live.ch1.back_returns_to_phone_menu', st.get('menu'))

        # full save
        await set_cards(pg, ['ss_%02d' % i for i in range(1, 61)])
        await tap_binder_button(pg)
        st = await snap(pg)
        pills_full = {pl['f']: pl['text'] for pl in st.get('pills') or []}
        rec(st.get('cnt') == '60 / 60 Collected' and all(s['got'] for s in st.get('slots') or []) and len(st.get('slots') or []) == 60
            and pills_full.get('all', '').endswith('60/60') and pills_full.get('six', '').endswith('6/6'),
            'live.ch1.full_save_counter_60_of_60', {'cnt': st.get('cnt'), 'pills': pills_full})
        check_layout('ch1.full', st)
        deck1 = await J(pg, "JSON.stringify({deck: SAVE.deck || null, cards: SAVE.cards || null, hand: SAVE.hand || null})")
        rec(deck0 == deck1, 'live.ch1.battle_deck_untouched_by_binder', {'before': deck0, 'after': deck1})
        await pg.locator('#ssb-ov .ssb-x').tap()
        await pg.wait_for_timeout(500)
        await b.close(); srv.shutdown()

        # ---------------- Chapter 2 ----------------
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        await set_cards(pg, PARTIAL)
        await open_menu(pg)
        n = await pg.locator('#wpause button[data-s="binder"]').count()
        if capture:
            SHOTS['1b Phone Menu (Ch2) - Card Binder'] = await pg.screenshot()
        await tap_binder_button(pg)
        st = await snap(pg)
        rec(n == 1 and st.get('open') and len(st.get('slots') or []) == 60 and st.get('cnt') == '%d / 60 Collected' % len(PARTIAL),
            'live.ch2.card_binder_opens_from_phone_menu_partial_counter', {'buttons': n, 'open': st.get('open'), 'cnt': st.get('cnt')})
        check_layout('ch2.partial', st)
        await pg.locator('#ssb-ov .ssb-slot[data-id="ss_20"]').tap()
        await pg.wait_for_timeout(700)
        md = await modal(pg)
        rec(isinstance(md, dict) and md.get('no') == '#20' and md.get('state') == 'collected', 'live.ch2.detail_modal_opens', md and md.get('no'))
        oc = await J(pg, OCCLUSION)
        rec(occluded(oc), 'live.ch2.detail_modal_opaque_no_binder_header_bleed_through', oc)
        await pg.locator('#ssb-mo [data-m="close"]').tap()
        await pg.wait_for_timeout(300)
        await pg.locator('#ssb-ov .ssb-x').tap()
        await pg.wait_for_timeout(600)
        st = await snap(pg)
        rec(not st.get('open') and not st.get('menu') and st.get('bridge') and not st['bridge'].get('paused') and not st['bridge'].get('dlg'),
            'live.ch2.close_binder_returns_to_playable_overworld', {'menu': st.get('menu'), 'bridge': st.get('bridge')})
        ch2 = await J(pg, "(SAVE.chapter|0)")
        rec(True, 'live.ch2.chapter_state_noted', ch2)
        await b.close(); srv.shutdown()
    rec(not errs, 'live.no_console_or_page_errors', errs[:6])


def write_sheet(path):
    from PIL import Image, ImageDraw, ImageFont
    order = ['1 Phone Menu - Card Binder', '2 Binder - All', '3 Binder - Feudal', '4 Detail - #02', '5 Detail - #20', '6 Detail - #01']
    keys = []
    for o in order:
        keys += [k for k in SHOTS if k.startswith(o)]
    ims = [(k, Image.open(io.BytesIO(SHOTS[k])).convert('RGB')) for k in keys]
    if not ims:
        return
    cols = 3
    w, h = ims[0][1].size
    lab = 40
    rows = (len(ims) + cols - 1) // cols
    out = Image.new('RGB', (cols * (w + 8) + 8, rows * (h + lab + 8) + 8), (20, 18, 24))
    d = ImageDraw.Draw(out)
    for i, (k, im) in enumerate(ims):
        x, y = 8 + (i % cols) * (w + 8), 8 + (i // cols) * (h + lab + 8)
        out.paste(im, (x, y + lab))
        fk = ImageFont.load_default()
        for size in range(22, 10, -1):
            try:
                fk = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', size)
            except Exception:
                break
            if fk.getlength(k) <= w - 16:
                break
        d.text((x + 8, y + 8), k, fill=(255, 230, 180), font=fk)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    out.save(path)
    print('sheet:', path, keys)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--capture-sheet')
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    static_checks(site)
    if not a.static:
        try:
            await live(site, bool(a.capture_sheet))
        except Exception as e:
            rec(False, 'live.exception', repr(e))
        if a.capture_sheet:
            write_sheet(a.capture_sheet if os.path.isabs(a.capture_sheet) else os.path.join(site, a.capture_sheet))
    fails = [r for r in RES if not r[0]]
    print("\nGG-259 PHONE BINDER CHECK: %d PASS / 0 WARN / %d FAIL" % (len(RES) - len(fails), len(fails)))
    sys.exit(1 if fails else 0)

asyncio.run(main())
