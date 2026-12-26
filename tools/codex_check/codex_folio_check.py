#!/usr/bin/env python3
"""Regression check for Collector's Folio 6-tab Codex + Paginated Tutorial Cards + Story Pop-Ups.

Runs against the real game in Playwright at 390x844 @ 2x DPR so a dead-code change cannot pass.
Also captures full-size screenshots into /workspace/codex_build_shots/ when --shots is passed.
"""
import argparse, asyncio, functools, http.server, json, os, socket, sys, threading
from pathlib import Path

WT = Path(__file__).resolve().parent.parent.parent


def free_port():
    s = socket.socket()
    s.bind(('127.0.0.1', 0))
    p = s.getsockname()[1]
    s.close()
    return p


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server(root_dir):
    port = free_port()
    handler = functools.partial(QuietHandler, directory=str(root_dir))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


async def run_check(shots_dir=None):
    from playwright.async_api import async_playwright

    srv, port = start_server(WT)
    results = []
    page_errors = []

    def check(name, ok, detail=''):
        results.append((name, bool(ok), detail))
        stat = 'PASS' if ok else 'FAIL'
        print(f'[{stat}] {name}' + (f' — {detail}' if detail else ''))

    try:
        sys.path.insert(0, str(WT / 'tools/codex_check'))
        import cxlib
        bh = cxlib._bh()
        body = bh.inject(str(WT / 'index.html'))
        async with async_playwright() as p:
            br, pg, errs = await cxlib._page(p, bh, port, body)
            # Upgrade to 2x DPR for crisp Retina screenshots
            await pg.set_viewport_size({'width': 390, 'height': 844})
            cdp = await pg.context.new_cdp_session(pg)
            await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
            pg.on('pageerror', lambda e: page_errors.append(str(e)))
            await bh.ch2(pg)
            await pg.wait_for_timeout(400)

            await bh.ev(pg, """(function(){
                SAVE.intro = 1; SAVE.ch1 = 1; SAVE.ch2 = 1; SAVE.gouki = 1;
                SAVE.bond = SAVE.bond || { path: 'fierce', px: 900, picks: {} };
                if (typeof STORY === 'object' && STORY.bondTot) { SAVE.bond.px = Math.max(SAVE.bond.px || 0, STORY.bondTot(4) + 10); }
                SAVE.c2les = { assist: 1, cover: 1, sneak: 1 };
                SAVE.gsk = { alley: 1, cheap: 1, hanabi: 1 };
                SAVE.cx2SkillOrder = ['tech_assist', 'tech_cover', 'tech_sneak', 'gsk_alley', 'gsk_cheap', 'gsk_hanabi'];
                SAVE.cx2TutOrder = ['tech_assist', 'tech_cover', 'tech_sneak', 'gsk_alley', 'gsk_cheap', 'gsk_hanabi', 'perk_combo_fuel', 'how_double_triple', 'tip_safe', 'how_switch_menu'];
                SAVE.cx = Object.assign(SAVE.cx || {}, { gouki: 2, mb_lib: 2, library: 2, c2_gym: 2, mb2_arcade: 2, c2_punk: 2, tags: 2, bond: 2, genji: 2, c2sneak: 2 });
                SAVE.tips = Object.assign(SAVE.tips || {}, { safe: 1, howto: 1, c2hide: 1, libdg: 1 });
                if (typeof cxBackfill === 'function') cxBackfill();
                if (typeof CX2 === 'object') CX2.open('skills', 'all');
                return 1;
            })()""")
            await pg.wait_for_timeout(500)

            # 1. Assert 6 visible tabs, exact labels, no red badges, Warm Parchment active tab
            tab_info = await pg.evaluate("""() => {
                const root = document.querySelector('#wpause .cx2');
                if (!root) return null;
                const tabs = [...root.querySelectorAll('.cx2-tabs button')].map(b => {
                    const cs = getComputedStyle(b);
                    return {
                        id: b.dataset.cx2Tab,
                        label: b.textContent.trim(),
                        on: b.classList.contains('on'),
                        bg: cs.backgroundColor,
                        color: cs.color,
                        hasBadge: !!b.querySelector('.n'),
                        rect: b.getBoundingClientRect().toJSON()
                    };
                });
                const back = document.querySelector('#wpause .ph .ph-back');
                const h1 = root.querySelector('.cx2-folio-hd h1');
                const backRect = back ? back.getBoundingClientRect().toJSON() : null;
                const h1Rect = h1 ? h1.getBoundingClientRect().toJSON() : null;
                return {
                    tabs,
                    hscroll: Math.max(root.scrollWidth - root.clientWidth, document.documentElement.scrollWidth - 390),
                    backRect,
                    h1Rect,
                    hasChBar: !!root.querySelector('.cx2-chs'),
                };
            }""")
            check('6 visible Codex tabs in exact order',
                  tab_info and [t['label'] for t in tab_info['tabs']] == ['People', 'Enemies', 'Places', 'Items', 'Skills', 'Tutorials'],
                  str([t['label'] for t in (tab_info or {}).get('tabs', [])]))
            check('No red badges on Codex tabs',
                  tab_info and all(not t['hasBadge'] for t in tab_info['tabs']))
            active_tab = next((t for t in (tab_info or {}).get('tabs', []) if t['on']), None)
            check('Active tab uses Warm Parchment #E6D3AD with dark ink #181512',
                  active_tab and active_tab['bg'] == 'rgb(230, 211, 173)' and active_tab['color'] == 'rgb(24, 21, 18)',
                  str(active_tab and (active_tab['bg'], active_tab['color'])))
            check('No horizontal overflow at 390x844',
                  tab_info and tab_info['hscroll'] <= 0,
                  f"hscroll={tab_info and tab_info['hscroll']}")
            no_collide = True
            if tab_info and tab_info['backRect'] and tab_info['h1Rect']:
                b, h = tab_info['backRect'], tab_info['h1Rect']
                no_collide = (b['bottom'] <= h['top'] + 2) or (b['right'] <= h['left'] - 2)
            check('No Back button / Codex header collision', no_collide)

            # 2. Assert Skills tab shows REAL game effects (no invented +5 Guard on Cover Up!) and Tutorial links
            skills_info = await pg.evaluate("""() => {
                const rows = [...document.querySelectorAll('#wpause .cx2 .cx2-srow')];
                return rows.map(r => ({
                    id: r.dataset.cx2Tut,
                    txt: r.innerText.replace(/\\s+/g, ' ').trim(),
                    hasTutBtn: !!r.querySelector('.sgo'),
                    imgOk: !!(r.querySelector('img') && r.querySelector('img').complete && r.querySelector('img').naturalWidth > 0)
                }));
            }""")
            by_id = {r['id']: r for r in skills_info}
            check('Skills tab renders learned Core Techniques & Street Skills with loaded portraits',
                  len(skills_info) >= 6 and all(r['hasTutBtn'] and r['imgOk'] for r in skills_info),
                  f"count={len(skills_info)}")
            check('Cover Up shows real effect (1 less damage, NOT invented +5 Guard)',
                  'tech_cover' in by_id and '1 less damage' in by_id['tech_cover']['txt'] and '+5 Guard' not in by_id['tech_cover']['txt'],
                  by_id.get('tech_cover', {}).get('txt', ''))
            check('Sync Break, Sneak Attack, Alley Cat, Cheap Shot, Hanabi Shot show real game data',
                  'tags in free' in by_id.get('tech_assist', {}).get('txt', '')
                  and 'Once per round' in by_id.get('tech_assist', {}).get('txt', '')
                  and '40% less far' in by_id.get('gsk_alley', {}).get('txt', '')
                  and not any(x in r['txt'] for r in skills_info for x in ['0.6×', '≤', 'min 0', '1/round', '1/boss', 'dmg/'])
                  and '+10 Spirit' in by_id.get('tech_sneak', {}).get('txt', '')
                  and '+20 Spirit' in by_id.get('tech_sneak', {}).get('txt', '')
                  and 'free first turn' in by_id.get('gsk_alley', {}).get('txt', '')
                  and '1 man short' in by_id.get('gsk_cheap', {}).get('txt', '')
                  and '80% HP' in by_id.get('gsk_hanabi', {}).get('txt', ''))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / '05_codex_skills.png'))

            # 3. Click Alley Cat Tutorial link -> verify paginated card page 1/2 -> page 2/2 -> back -> close
            await pg.click('#wpause .cx2 .cx2-srow[data-cx2-tut="gsk_alley"]')
            await pg.wait_for_timeout(300)
            p1 = await pg.evaluate("""() => {
                const m = document.getElementById('cf-tut-modal');
                if (!m) return null;
                const pri = m.querySelector('.cf-tbtn.pri');
                const cs = pri ? getComputedStyle(pri) : null;
                const imgs = [...m.querySelectorAll('img')];
                return {
                    pg: (m.querySelector('.cf-tpg') || {}).textContent,
                    title: (m.querySelector('h2') || {}).textContent,
                    priBg: cs && cs.backgroundColor,
                    priColor: cs && cs.color,
                    imgsOk: imgs.length > 0 && imgs.every(i => i.complete && i.naturalWidth > 0)
                };
            }""")
            check('Skill row opens paginated Tutorial Card (Alley Cat 1 / 2) with Warm Parchment CTA',
                  p1 and p1['pg'] == '1 / 2' and p1['title'] == 'Alley Cat'
                  and p1['priBg'] == 'rgb(230, 211, 173)' and p1['priColor'] == 'rgb(24, 21, 18)' and p1['imgsOk'],
                  str(p1))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / '07_tutorial_card_p1.png'))

            await pg.click('#cf-tut-modal .cf-tbtn[data-cftut="next"]')
            await pg.wait_for_timeout(250)
            p2 = await pg.evaluate("""() => {
                const m = document.getElementById('cf-tut-modal');
                return m ? { pg: (m.querySelector('.cf-tpg') || {}).textContent, priTxt: (m.querySelector('.cf-tbtn.pri') || {}).textContent.trim() } : null;
            }""")
            check('Tutorial Card NEXT › advances to page 2 / 2 with GOT IT button',
                  p2 and p2['pg'] == '2 / 2' and p2['priTxt'] == 'GOT IT',
                  str(p2))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / '08_tutorial_card_p2.png'))

            await pg.click('#cf-tut-modal .cf-tbtn[data-cftut="prev"]')
            await pg.wait_for_timeout(150)
            p1_back = await pg.evaluate("() => (document.querySelector('#cf-tut-modal .cf-tpg') || {}).textContent")
            check('Tutorial Card ‹ BACK returns to page 1 / 2', p1_back == '1 / 2', str(p1_back))
            await pg.click('#cf-tut-modal button[data-cftut="close"]')
            await pg.wait_for_timeout(200)
            check('Tutorial Card closes cleanly', await pg.evaluate("() => !document.getElementById('cf-tut-modal')"))

            # 4. Check chapter filter presence across all 6 tabs + capture screenshots of every tab
            ch_expect = {
                'people': False,
                'enemies': True,
                'places': True,
                'items': True,
                'skills': False,
                'tutorials': False,
            }
            shot_names = {
                'people': '01_codex_people.png',
                'enemies': '02_codex_enemies.png',
                'places': '03_codex_places.png',
                'items': '04_codex_items.png',
                'tutorials': '06_codex_tutorials.png',
            }
            ch_ok = True
            ch_details = {}
            for tab, want_ch in ch_expect.items():
                await pg.click(f'#wpause .cx2 [data-cx2-tab="{tab}"]')
                await pg.wait_for_timeout(300)
                has_ch = await pg.evaluate("() => !!document.querySelector('#wpause .cx2 .cx2-chs')")
                ch_details[tab] = has_ch
                if has_ch != want_ch:
                    ch_ok = False
                if shots_dir and tab in shot_names:
                    await pg.screenshot(path=str(Path(shots_dir) / shot_names[tab]))
            check('Chapter filter ONLY on Enemies, Places, Items (absent on People, Skills, Tutorials)',
                  ch_ok, str(ch_details))

            # 5. Tutorials tab lists unlocked tutorials & legacy Guide content (how_*, tip_*, bond)
            tut_list = await pg.evaluate("""() => {
                return [...document.querySelectorAll('#wpause .cx2 .cx2-trow')].map(r => r.dataset.cx2Tut);
            }""")
            check('Tutorials tab replays learned skills, Bond perks, and legacy Guide content (how_*, tip_*, bond)',
                  all(k in tut_list for k in ['gsk_alley', 'tech_assist', 'perk_combo_fuel', 'how_moving', 'how_double_triple', 'tip_safe', 'bond']),
                  f"total={len(tut_list)}")

            # 6. Legacy save carryover check
            legacy_missing = await bh.ev(pg, "(function(){var want=['gouki','mb_lib','library','c2_gym','mb2_arcade','c2_punk','how_moving','bond','kurogane','tech_sneak','gsk_alley'];return want.filter(function(k){return !(SAVE.cx2&&SAVE.cx2[k])})})()")
            check('Legacy save discoveries/unlocks carry over into SAVE.cx2',
                  len(legacy_missing) == 0, f"missing={legacy_missing}")

            # 7. Story pop-up handover (c2TechShow & modal helpTip) — zero double pop-ups!
            await bh.ev(pg, "(function(){var wp=document.getElementById('wpause');if(wp)wp.classList.remove('on');W.paused=false;W.dlg=false;ST.set=ST.set||{};ST.set.tips=true;window.__tutDoneFired=0;c2TechShow('assist',function(){window.__tutDoneFired++;});return 1})()")
            await pg.wait_for_timeout(350)
            pop_info = await pg.evaluate("""() => {
                const m = document.getElementById('cf-tut-modal');
                const tc = document.getElementById('techcard');
                const wh = document.getElementById('whelp');
                return {
                    hasModal: !!m,
                    title: m ? (m.querySelector('h2') || {}).textContent : '',
                    hasOldTechCard: !!tc,
                    hasOldWhelp: !!(wh && wh.className && wh.className.indexOf('on') >= 0)
                };
            }""")
            check('c2TechShow story pop-up opens paginated Folio modal with NO legacy #techcard/#whelp double pop-up',
                  pop_info['hasModal'] and pop_info['title'] == 'Sync Break' and not pop_info['hasOldTechCard'] and not pop_info['hasOldWhelp'],
                  str(pop_info))
            if shots_dir:
                await pg.screenshot(path=str(Path(shots_dir) / '09_story_popup_card.png'))

            await pg.click('#cf-tut-modal .cf-tbtn[data-cftut="next"]')
            await pg.wait_for_timeout(150)
            await pg.click('#cf-tut-modal [data-cftut="done"]')
            await pg.wait_for_timeout(200)
            done_fired = await pg.evaluate("() => window.__tutDoneFired")
            check('Story pop-up invokes done() callback on dismiss', done_fired == 1, f"done_fired={done_fired}")

            # Modal helpTip handover
            await bh.ev(pg, "(function(){if(typeof ST==='object'){ST.set=ST.set||{};ST.set.tips=true;}if(SAVE.tips)delete SAVE.tips.libdg;window.__helpDone=0;helpTip('libdg',{modal:1,done:function(){window.__helpDone++;}});return 1})()")
            await pg.wait_for_timeout(250)
            hpop = await pg.evaluate("""() => ({
                hasModal: !!document.getElementById('cf-tut-modal'),
                title: (document.querySelector('#cf-tut-modal h2') || {}).textContent || '',
                wdlgOn: !!(document.getElementById('wdlg') && document.getElementById('wdlg').classList.contains('on'))
            })""")
            check('Modal helpTip hands over to Folio modal without double #wdlg pop-up',
                  hpop['hasModal'] and 'Library' in hpop['title'] and not hpop['wdlgOn'],
                  str(hpop))
            await pg.click('#cf-tut-modal [data-cftut="done"]')
            await pg.wait_for_timeout(150)
            check('Modal helpTip invokes done() on dismiss', await pg.evaluate("() => window.__helpDone === 1"))

            # 8. QA Gate (a): Character profile portrait-only gate (every People/Enemies row must resolve via ptPaintUrl, never sprite fallback)
            port_audit = await bh.ev(pg, """(function(){
                var bad = [], total = 0;
                Object.keys(CODEX2).forEach(function(id){
                    var r = CODEX2[id];
                    if (!r || (r.tab !== 'people' && r.tab !== 'enemies')) return;
                    total++;
                    var pid = r.pt || id;
                    var u = (typeof ptPaintUrl === 'function') ? (ptPaintUrl(pid, 'neutral') || '') : '';
                    if (!u) bad.push(id + '(pid=' + pid + ')');
                });
                return { total: total, bad: bad };
            })()""")
            check('Portrait-only gate: every People/Enemies profile resolves to a real portrait (no sprite fallback)',
                  port_audit and port_audit['total'] > 0 and len(port_audit['bad']) == 0,
                  f"checked={port_audit['total']}, missing={port_audit['bad'][:10]}" if port_audit else 'no data')

            # 9. QA Gate (b): Static & live Player->Codex target-ID shortcut gate (all 9 shortcuts)
            import re as _re
            idx_src = (WT / 'index.html').read_text(encoding='utf-8')
            m_pl = _re.search(r"D\. Collector's Folio Player Screen \(02\).*?return h;\s*\};", idx_src, _re.S)
            pl_src = m_pl.group(0) if m_pl else ''
            bare_links = _re.findall(r'data-a="go"\s+data-s="codex"', pl_src)
            static_targets = _re.findall(r'data-a="cfCodex"\s+data-cx="([a-z0-9_]+)"', pl_src)
            skill_targets = _re.findall(r"\['[^']+',\s*'[^']+',\s*'[^']+',\s*'([a-z0-9_]+)'\]", pl_src)
            all_static = static_targets + skill_targets
            codex_ids = await bh.ev(pg, "Object.keys(CODEX2)")
            codex_set = set(codex_ids or [])
            missing_static = [t for t in all_static if t not in codex_set]
            check('Static Player->Codex shortcut gate: 9 target-ID links, 0 bare Codex links, all targets in CODEX2',
                  len(bare_links) == 0 and len(all_static) == 9 and len(missing_static) == 0 and 'shonen_showdown' in all_static,
                  f"bare={len(bare_links)}, targets={all_static}, missing={missing_static}")

            # Live Player->Codex shortcut gate: click every one of the 9 shortcuts from Player screen
            await bh.ev(pg, "(function(){ pause('player'); return 1; })()")
            await pg.wait_for_timeout(250)
            live_btns = await pg.evaluate("""() => {
                return [...document.querySelectorAll('#wpause [data-a="cfCodex"]')].map((b, i) => ({
                    idx: i,
                    cx: b.dataset.cx || '',
                    label: (b.closest('.cf-perk-row')?.querySelector('b')?.textContent || b.querySelector('b')?.textContent || b.textContent || '').trim()
                }));
            }""")
            live_bad = []
            for item in (live_btns or []):
                await bh.ev(pg, "(function(){ pause('player'); return 1; })()")
                await pg.wait_for_timeout(120)
                await pg.locator('#wpause [data-a="cfCodex"]').nth(item['idx']).click()
                await pg.wait_for_timeout(220)
                got = await pg.evaluate("""() => {
                    const m = document.getElementById('cf-tut-modal');
                    return m ? { id: m.getAttribute('data-tut-id') || '', title: (m.querySelector('h2') || {}).textContent || '' } : null;
                }""")
                if not got or got['id'] != item['cx'] or not got['title']:
                    live_bad.append(f"{item['label']}({item['cx']})->got:{got}")
                await pg.evaluate("""() => { const b = document.querySelector('#cf-tut-modal [data-cftut="close"], #cf-tut-modal [data-cftut="done"]'); if (b) b.click(); }""")
                await pg.wait_for_timeout(100)
            check('Live Player->Codex shortcut gate: all 9 shortcuts open exact target CODEX2 entry',
                  len(live_btns or []) == 9 and len(live_bad) == 0,
                  f"clicked={len(live_btns or [])}, bad={live_bad}")

            # 10. Immediate cxAdd -> cxSeen mirror & NG+ keep list
            mirror_ng = await bh.ev(pg, """(function(){
                if (SAVE.cx) delete SAVE.cx.bully1;
                if (SAVE.cx2) delete SAVE.cx2.bully1;
                cxAdd('bully1', 1);
                var mirrored = !!(SAVE.cx2 && SAVE.cx2.bully1);
                var kept = ['cx2', 'cx2New', 'cx2SkillOrder', 'cx2TutOrder'].filter(function(k){ return typeof NG_KEEP === 'object' && NG_KEEP[k]; });
                return { mirrored: mirrored, kept: kept };
            })()""")
            check('Immediate cxAdd->cxSeen mirror & NG+ keeps cx2/cx2New/cx2SkillOrder/cx2TutOrder',
                  mirror_ng and mirror_ng['mirrored'] and len(mirror_ng['kept']) == 4,
                  str(mirror_ng))

            # 11. HOLD fix 1: no overworld HUD control (SPECIAL #op2b) over any Codex tab or the tutorial card
            await bh.ev(pg, "(function(){ SAVE.gsk = Object.assign(SAVE.gsk || {}, { hanabi: 1 }); var wp=document.getElementById('wpause'); if(wp) wp.classList.remove('on'); pause('codex'); return 1; })()")
            await pg.wait_for_timeout(400)
            hud_bad = {}
            hud_world = None
            for tab in ['people', 'enemies', 'places', 'items', 'skills', 'tutorials']:
                await pg.click(f'#wpause .cx2 [data-cx2-tab="{tab}"]')
                await pg.wait_for_timeout(700)
                vis = await pg.evaluate("""() => {
                    const out = [];
                    const b = document.getElementById('op2b');
                    if (b) { const cs = getComputedStyle(b); const r = b.getBoundingClientRect(); if (cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0 && r.width > 0) out.push('op2b'); }
                    document.querySelectorAll('.op2ring').forEach(r => { if (getComputedStyle(r).display !== 'none') out.push('op2ring'); });
                    return out;
                }""")
                if vis:
                    hud_bad[tab] = vis
            await pg.click('#wpause .cx2 [data-cx2-tut="gsk_alley"]')
            await pg.wait_for_timeout(700)
            card_hud = await pg.evaluate("""() => { const b = document.getElementById('op2b'); return !!(b && getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().width > 0); }""")
            check('No overworld SPECIAL HUD button bleeds over any of the 6 Codex tabs or the tutorial card',
                  not hud_bad and not card_hud, f"tabs={hud_bad}, card={card_hud}")

            # 12. HOLD fix 3: keyboard ArrowRight / ArrowLeft page the Folio tutorial card, Escape closes
            pg_of = "() => (document.querySelector('#cf-tut-modal .cf-tpg') || {}).textContent || ''"
            k0 = await pg.evaluate(pg_of)
            await pg.keyboard.press('ArrowRight')
            await pg.wait_for_timeout(250)
            k1 = await pg.evaluate(pg_of)
            await pg.keyboard.press('ArrowLeft')
            await pg.wait_for_timeout(250)
            k2 = await pg.evaluate(pg_of)
            await pg.keyboard.press('Escape')
            await pg.wait_for_timeout(250)
            k3 = await pg.evaluate("() => !document.getElementById('cf-tut-modal')")
            check('Keyboard ArrowRight pages Alley Cat 1 / 2 -> 2 / 2, ArrowLeft returns to 1 / 2, Escape closes',
                  k0.strip() == '1 / 2' and k1.strip() == '2 / 2' and k2.strip() == '1 / 2' and k3,
                  f"start={k0!r} right={k1!r} left={k2!r} esc_closed={k3}")

            # 13. HOLD fix 2: Tutorial Pop-Ups OFF suppresses the Genji lesson card but still saves it
            tips_off = await bh.ev(pg, """(function(){
                var wp=document.getElementById('wpause'); if(wp) wp.classList.remove('on'); W.paused=false; W.dlg=false;
                ST.set = ST.set || {}; ST.set.tips = false;
                if (SAVE.cx2) delete SAVE.cx2.tech_cover;
                window.__coverDone = 0;
                c2TechShow('cover', function(){ window.__coverDone++; });
                return { tipsOn: tipsOn() };
            })()""")
            await pg.wait_for_timeout(400)
            off_state = await pg.evaluate("""() => ({ modal: !!document.getElementById('cf-tut-modal'), techcard: !!document.getElementById('techcard'), done: window.__coverDone })""")
            saved_off = await bh.ev(pg, "(function(){ var v = !!(SAVE.cx2 && SAVE.cx2.tech_cover); ST.set.tips = true; return v; })()")
            check('Tutorial Pop-Ups OFF: c2TechShow(cover) shows no Folio card, saves it to Tutorials, calls done()',
                  tips_off and tips_off['tipsOn'] is False and not off_state['modal'] and not off_state['techcard'] and off_state['done'] == 1 and saved_off,
                  f"{tips_off} {off_state} saved={saved_off}")
            await bh.ev(pg, "(function(){ window.__coverDone2 = 0; c2TechShow('cover', function(){ window.__coverDone2++; }); return 1; })()")
            await pg.wait_for_timeout(400)
            on_state = await pg.evaluate("""() => ({ modal: !!document.getElementById('cf-tut-modal'), title: (document.querySelector('#cf-tut-modal h2') || {}).textContent || '' })""")
            check('Tutorial Pop-Ups ON: c2TechShow(cover) still opens the Folio Cover Up card',
                  on_state['modal'] and on_state['title'] == 'Cover Up', str(on_state))
            await pg.evaluate("""() => { const b = document.querySelector('#cf-tut-modal [data-cftut="done"], #cf-tut-modal [data-cftut="close"]'); if (b) b.click(); }""")
            await pg.wait_for_timeout(200)

            check('Zero JS page errors', len(page_errors) == 0, str(page_errors[:3]))

            await br.close()
    finally:
        srv.shutdown()

    fails = [r for r in results if not r[1]]
    passes = [r for r in results if r[1]]
    print(f'\ncodex_folio_check: {len(passes)} PASS, {len(fails)} FAIL')
    return 1 if fails else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--shots', default='')
    a = ap.parse_args()
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
    sys.exit(asyncio.run(run_check(a.shots or None)))


if __name__ == '__main__':
    main()
