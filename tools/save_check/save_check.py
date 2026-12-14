#!/workspace/pwenv/bin/python3
"""save_check: load saves made by OLDER builds into the CURRENT build and make sure none of them break.
usage: save_check.py [--site DIR] [--only substr[,substr]] [--jobs N] [--out DIR] [--no-reload] [--no-menu] [--list]
  default site = this worktree's index.html (private snapshot copy; asset folders symlinked, nothing is written into the worktree)
  --site DIR   test a different build folder (must hold index.html)
  --only       run only fixtures whose id contains one of these words (e.g. --only pub__ch2,ngp)
  --jobs       parallel browsers (default 3; each fixture gets its own fresh browser + empty localStorage)
Per fixture (390x844 touch Chromium): inject the saved localStorage BEFORE the game starts -> title screen (Continue enabled, slot line sane)
-> real tap on Continue (or Load Game > slot) -> world renders -> player sprite visible + standing on walkable ground -> game loop running ->
no console errors / page exceptions -> HUD and every pause-menu tab free of NaN/undefined/null -> key fields still equal the fixture
(chapter, yen, essence, wins, XP, level, cards owned, deck, crews down, quest + route flags, room) -> forced save round-trips and the new
save still has the same key fields -> page reload boots the NEW save again. Exit code 1 if any fixture fails.
Results: out/report.json, out/<fixture>/*.png (title, world, menu tabs). Python: /workspace/pwenv/bin/python3."""
import sys, os, asyncio, json, re, argparse, time, io, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sclib import *
from playwright.async_api import async_playwright

BAD_TEXT = re.compile(r'\bNaN\b|\bundefined\b|\[object |Infinity|\bnull\b')
BAD_BODY = re.compile(r'\bNaN\b|\bundefined\b|\[object |Infinity')
STATE = r"""(function(){ var T=document.getElementById('title'), r=W.ryo&&W.ryo.el, b=r&&r.getBoundingClientRect(), cs=r&&getComputedStyle(r);
  var ok=null; try{ ok=W.inside ? true : !!walkableAt(W.ryo.x,W.ryo.y) }catch(e){}
  return { on:!!W.on, title:!!(T&&T.classList.contains('on')), titleShown:!!(T&&T.offsetParent!==null&&getComputedStyle(T).display!=='none'&&!document.getElementById('game.on')),
    veil:!!document.getElementById('svBoot'), stale:!!document.getElementById('svStale'), ryo:!!W.ryo, x:W.ryo&&W.ryo.x, y:W.ryo&&W.ryo.y, walkable:ok, inside:W.inside?W.inside.id:'',
    rect:b?[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]:null, op:cs?cs.opacity:null, vis:cs?cs.visibility:null, disp:cs?cs.display:null,
    dlg:!!W.dlg, cut:!!W.cut, paused:!!W.paused, chapter:SAVE&&SAVE.chapter } })()"""
HUD = r"""(function(){ var o=[]; ['whud','wdrink'].forEach(function(id){ var e=document.getElementById(id); if(e&&e.offsetParent!==null) o.push(e.innerText||e.textContent||'') });
  var lv=[...document.querySelectorAll('#whud *')].filter(function(e){return e.children.length===0&&/^\s*(LV|Lv)\s*\d+/i.test((e.textContent||'').replace(/\s+/g,' '))}).map(function(e){return e.textContent.trim()});
  return { hud:o.join(' | ').replace(/\s+/g,' '), lv:lv, lvHud:W.lvHud||null, body:(document.body.innerText||'').slice(0,4000), toast:(document.getElementById('svInd')||{}).textContent||'' } })()"""
SAVEJS = """(function(){ var r; try{ try{SV.force=1}catch(e){} r=save() } finally { try{SV.force=0}catch(e){} } return r })()"""
MEM = "JSON.parse(JSON.stringify(SAVE))"
EVTS = "(function(){ try{ return (FFF_UI.ST.events||[]).map(String).filter(function(s){return /save:(fail|corrupt|stale|recover|migrate|put:fail|bakskip)|error|exception/i.test(s)}).slice(-30) }catch(e){return ['no events']} })()"
FPS = """new Promise(function(res){ var n=0, t0=performance.now(); function f(){ n++; if(performance.now()-t0<1000) requestAnimationFrame(f); else res(n) } requestAnimationFrame(f) })"""
MENU_TABS = "PTABS.map(function(t){return t[0]})"

def inject_js(storage):
    items = {k: (v if isinstance(v, str) else json.dumps(v, separators=(',', ':'))) for k, v in storage.items()}
    return "(function(){ try{ if(sessionStorage.getItem('__sc_inj')) return; sessionStorage.setItem('__sc_inj','1'); var S=%s; for(var k in S) localStorage.setItem(k,S[k]); }catch(e){} })()" % json.dumps(items)

def img_stats(png):
    from PIL import Image
    im = Image.open(io.BytesIO(png)).convert('L').resize((97, 211)); px = list(im.tobytes()); m = sum(px) / len(px)
    return {'mean': round(m, 1), 'sd': round((sum((v - m) ** 2 for v in px) / len(px)) ** 0.5, 1), 'distinct': len(set(px))}

async def tap_el(pg, sel):
    c = await pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e||e.offsetParent===null)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", sel)
    if not c: return False
    await pg.touchscreen.tap(*c); return True

async def wait_playable(r, flow, fails, timeout=60):
    pg = r.pg; t0 = time.time(); st = None
    while time.time() - t0 < timeout:
        st = await r.ev(STATE)
        if isinstance(st, dict) and st.get('on') and st.get('ryo') and not st.get('veil') and st.get('rect') and not st.get('titleShown'): return st
        await skipall(pg, 1); await pg.wait_for_timeout(400)
    return st

HOLDJS = "(function(){var n=0;(W.dgF||[]).forEach(function(f){if(f){f.stun=1e9;n++;}});return n})()"   # fixture flag hold_roamers: stun every roaming enemy in the room
FREEJS = "!(W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.paused)"
async def settle(r, ms=30000):
    """tap through any story scene/dialogue the save resumes into until the player is free to move"""
    pg = r.pg; t0 = time.time()
    while time.time() - t0 < ms / 1000:
        if await r.ev(FREEJS) is True:
            await pg.wait_for_timeout(500)
            if await r.ev(FREEJS) is True: return True
        await skipall(pg, 2); await pg.wait_for_timeout(300)
    return False
async def title_continue(r):
    pg = r.pg
    await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(1800)   # first tap passes the 'tap to begin' splash
    return await tap_el(pg, '#btnStory')

async def play_fixture(p, port, site, fx, out, opts):
    fid = fx['id']; res = {'id': fid, 'label': fx.get('label'), 'source': fx.get('source'), 'flow': fx.get('flow', 'continue'), 'fails': [], 'warns': [], 'notes': {}}
    fails, warns, notes = res['fails'], res['warns'], res['notes']
    d = os.path.join(out, fid); os.makedirs(d, exist_ok=True)
    exp = expect_of(fx['storage']['fff_world']) if isinstance(fx['storage'].get('fff_world'), dict) else None
    if fx.get('expect_from'): exp = expect_of(fx['storage'][fx['expect_from']])
    allow = tuple(fx.get('allow_change', ())); t0 = time.time()
    r = Run(p, port, site); pg = await r.open(inject_js(fx['storage']))
    try:
        await r.goto()
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(1800)   # first tap passes the 'tap to begin' splash
        # ---- title screen: the save must be offered
        tb = await pg.evaluate("[...document.querySelectorAll('#picks button')].map(b=>({id:b.id,t:b.innerText.replace(/\\s+/g,' '),d:b.disabled}))")
        notes['title_buttons'] = tb
        await pg.screenshot(path=os.path.join(d, '1_title.png'))
        cont = [b for b in tb if b['id'] == 'btnStory']
        has_auto = isinstance(fx['storage'].get('fff_world'), dict) and 'x' in fx['storage']['fff_world']
        flow = res['flow']
        if flow == 'continue':
            if not cont or cont[0]['d']: fails.append('title: Continue is disabled/missing although the autosave is valid')
            if not await tap_el(pg, '#btnStory'): fails.append('title: no Continue button to tap')
        else:   # load_slotN
            n = int(flow[-1]);
            await tap_el(pg, '#btnLoad'); await pg.wait_for_timeout(500)
            rows = await pg.evaluate("[...document.querySelectorAll('#picks .tmenu.slots button')].map(b=>({t:b.innerText.replace(/\\s+/g,' '),d:b.disabled}))")
            notes['slot_rows'] = rows
            await pg.screenshot(path=os.path.join(d, '1b_slots.png'))
            if len(rows) < n + 1 or rows[n]['d']: fails.append('title: slot %d is empty/disabled although the fixture has it' % n)
            else:
                c = await pg.evaluate("(i)=>{var b=document.querySelectorAll('#picks .tmenu.slots button')[i];var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", n)
                await pg.touchscreen.tap(*c)
        for tb_ in notes.get('title_buttons', []):
            if BAD_TEXT.search(tb_['t']): fails.append('title text has NaN/undefined/null: %r' % tb_['t'])
        # ---- world
        st = await wait_playable(r, flow, fails)
        notes['state'] = st
        if not (isinstance(st, dict) and st.get('on') and st.get('rect') and not st.get('titleShown')):
            fails.append('never reached a playable world (state after 60s: %s)' % json.dumps(st)[:300])
            await pg.screenshot(path=os.path.join(d, '2_stuck.png'))
        else:
            async def menu_check():
                try:
                    await r.ev("W.dlg=false; W.cut=false; W.busy=false; 1")
                    await tap_el(pg, '#wMenu'); await pg.wait_for_timeout(900)
                    opened = await r.ev("!!(document.getElementById('wpause')&&document.getElementById('wpause').classList.contains('on'))")
                    if not opened and free: fails.append('tapping the Menu button did not open the menu')
                    tabs = await r.ev(MENU_TABS) or []; notes['menu_tabs'] = tabs
                    for ti, t in enumerate(tabs):
                        await r.ev("pause(%s)" % json.dumps(t)); await pg.wait_for_timeout(450)
                        txt = await r.ev("(document.getElementById('wpause')||{}).innerText||''")
                        mm = BAD_TEXT.search(txt or '')
                        if mm: fails.append('Menu tab %r shows %r: ...%s...' % (t, mm.group(0), txt[max(0, mm.start() - 40):mm.end() + 40].replace('\n', ' ')))
                        if t in ('player', 'journal', 'bag', 'map', 'cards', 'bond', 'saves', 'codex'): await pg.screenshot(path=os.path.join(d, '3_menu_%s.png' % t))
                    await r.ev("try{pauseClose?pauseClose():0}catch(e){}; W.paused=false; W.dlg=false; var o=document.getElementById('wpause'); if(o){o.className='';} 1")
                except Exception as e:
                    fails.append('menu check crashed: %r' % (e,))
            if fx.get('hold_roamers'): notes['roamers_held'] = await r.ev(HOLDJS)   # this save loads inside a patrolled room: hold the patrol so it cannot start a battle mid-check (a battle rightly refuses the Menu); the game is untouched
            free = await settle(r); notes['settled_into_free_play'] = free
            if not free: warns.append('still inside a scene/dialogue 30 s after loading (W.scr/dlg/cut) - walk check skipped')
            st = await r.ev(STATE); notes['state'] = st
            await pg.screenshot(path=os.path.join(d, '2_world.png')); png = await pg.screenshot()
            s = img_stats(png); notes['render'] = s
            if s['sd'] < 6 or s['distinct'] < 25: fails.append('screen looks blank (pixel spread %s)' % s)
            rc = st['rect']; cx, cy = rc[0] + rc[2] / 2, rc[1] + rc[3] / 2
            if st['op'] in ('0', 0) or st['vis'] == 'hidden' or st['disp'] == 'none': fails.append('player sprite hidden (opacity %s, visibility %s, display %s)' % (st['op'], st['vis'], st['disp']))
            if rc[2] < 16 or rc[3] < 30: fails.append('player sprite too small / collapsed: %s' % rc)
            if not (0 <= cx <= 390 and 0 <= cy <= 844): fails.append('player sprite is off screen: centre %s,%s' % (round(cx), round(cy)))
            if not (isinstance(st['x'], (int, float)) and isinstance(st['y'], (int, float)) and abs(st['x']) < 1e6 and abs(st['y']) < 1e6): fails.append('player position not finite: %s,%s' % (st['x'], st['y']))
            elif free and st['walkable'] is False: fails.append('player stands off the walkable ground at (%s,%s) in %r' % (round(st['x']), round(st['y']), st['inside'] or 'town'))
            if st.get('stale'): fails.append('the "Newer progress found" stale-save overlay appeared')
            fps = await pg.evaluate(FPS); notes['rAF_per_s'] = fps
            if fps < 15: fails.append('game loop is not running (%s animation frames in 1 s)' % fps)
            # ---- HUD text
            h = await r.ev(HUD); notes['hud'] = h.get('hud') if isinstance(h, dict) else h
            if isinstance(h, dict):
                if BAD_TEXT.search(h['hud']): fails.append('HUD shows NaN/undefined/null: %r' % h['hud'][:160])
                mm = BAD_BODY.search(h['body'])
                if mm: fails.append('on-screen text has %r: ...%s...' % (mm.group(0), h['body'][max(0, mm.start() - 40):mm.end() + 40].replace('\n', ' ')))
                if not re.search(r'[¥\u00a5]\s*[\d,]+', h['hud']): warns.append('HUD shows no yen amount: %r' % h['hud'][:100])
                lvs = ' '.join(h['lv']); notes['hud_level'] = lvs
                if not lvs: warns.append('no LV badge found in HUD')
                if 'damaged' in h['toast'] and not fx.get('expect_recovery'): fails.append('"save was damaged" toast on a valid save')
                if fx.get('expect_recovery'):
                    evr = json.dumps(await r.ev(EVTS)); notes['recovery_events'] = evr[:300]
                    if 'save:recover' not in evr: fails.append('damaged autosave was NOT recovered from the backup (no world:save:recover event)')
            # ---- key fields in memory
            mem = await r.ev(MEM)
            if isinstance(mem, dict) and exp:
                got = expect_of(mem); notes['memory_key_fields'] = got['scalars']
                for x in diff_expect(exp, got, allow): fails.append('after load, ' + x)
            lvl = await r.ev("(function(){try{return STORY.bondLv(SAVE)}catch(e){return null}})()")
            notes['level'] = lvl
            if lvl is not None and fx.get('level_on_source_build') is not None and lvl != fx['level_on_source_build'] and 'level' not in allow:
                fails.append('level: %s on the source build -> %s now (XP curve change? list "level" in allow_change if intended)' % (fx['level_on_source_build'], lvl))
            if lvl is not None and not (isinstance(lvl, int) and 1 <= lvl <= 99): fails.append('level out of range: %r' % lvl)
            m = re.search(r'(\d+)', ' '.join(h['lv']) if isinstance(h, dict) else '')
            if m and lvl is not None and int(m.group(1)) != lvl and not fx.get('hud_lv_skip'): warns.append('HUD LV badge %s != STORY.bondLv %s' % (m.group(1), lvl))
            sv = await r.ev("(function(){return {svV:SAVE.svV, SAVE_V:(typeof SAVE_V!=='undefined'?SAVE_V:null)}})()"); notes['sv'] = sv
            if isinstance(sv, dict) and sv.get('SAVE_V') and sv['svV'] != sv['SAVE_V']: fails.append('save not stamped to the current version after load (svV %s, SAVE_V %s)' % (sv['svV'], sv['SAVE_V']))
            # ---- pause menu tabs
            if fx.get('hold_roamers'): await r.ev(HOLDJS)
            if not opts.get('no_menu'): await menu_check()
            # ---- save round trip
            await r.ev("W.paused=false; W.dlg=false; 1")
            fr = await r.ev(SAVEJS); await pg.wait_for_timeout(400)
            raw = await pg.evaluate("localStorage.getItem('fff_world')")
            try:
                o2 = json.loads(raw)
                if exp:
                    for x in diff_expect(exp, expect_of(o2), allow): fails.append('after a save, ' + x)
                if o2.get('svV') != (sv or {}).get('SAVE_V') and (sv or {}).get('SAVE_V'): fails.append('saved svV %s != SAVE_V' % o2.get('svV'))
            except Exception as e:
                fails.append('the game could not write a readable save after loading this one (%r; force-save returned %r)' % (e, fr))
                o2 = None
            ev_ = await r.ev(EVTS); notes['events'] = ev_
            bad = [e for e in (ev_ or []) if re.search(r'save:(fail|corrupt|stale|put:fail)|error|exception', e, re.I)]
            if bad and not fx.get('expect_recovery'): fails.append('save/error events fired: %s' % bad[:5])
            # ---- reboot from the new save
            if not opts.get('no_reload') and o2:
                await pg.reload(); await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000); await pg.wait_for_timeout(1500)
                if not await title_continue(r): fails.append('after reload the title offers no Continue for the newly written save')
                st2 = await wait_playable(r, 'continue', fails); notes['state_after_reload'] = st2; await settle(r, 15000)
                if not (isinstance(st2, dict) and st2.get('on') and st2.get('rect')): fails.append('could not boot from the newly written save (state %s)' % json.dumps(st2)[:200])
                else:
                    await pg.screenshot(path=os.path.join(d, '4_after_reload.png'))
                    mem2 = await r.ev(MEM)
                    if isinstance(mem2, dict) and exp:
                        for x in diff_expect(exp, expect_of(mem2), allow): fails.append('after reload, ' + x)
        if r.errs: fails += ['JS error: ' + e for e in dict.fromkeys(r.errs)][:8]
        if r.warn: notes['resource_warnings'] = list(dict.fromkeys(r.warn))[:8]; warns.append('%d resource warning(s): %s' % (len(r.warn), r.warn[0][:90]))
    except Exception as e:
        fails.append('checker crashed on this fixture: %r' % (e,))
    finally:
        await r.close()
    res['seconds'] = round(time.time() - t0, 1); res['ok'] = not fails
    return res

def load_corpus(only):
    fxs = []
    for f in sorted(os.listdir(CORPUS)):
        if not f.endswith('.json'): continue
        fx = json.load(open(os.path.join(CORPUS, f)))
        if only and not any(w in fx['id'] for w in only): continue
        fxs.append(fx)
    return fxs

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site'); ap.add_argument('--only', default=''); ap.add_argument('--jobs', type=int, default=3); ap.add_argument('--out', default=os.path.join(HERE, 'out'))
    ap.add_argument('--no-reload', action='store_true'); ap.add_argument('--no-menu', action='store_true'); ap.add_argument('--list', action='store_true')
    ap.add_argument('--scratch', default=os.path.join(WT, '..', 'prep', 'ggd375'))
    a = ap.parse_args()
    fxs = load_corpus([w for w in a.only.split(',') if w])
    if a.list:
        for fx in fxs: print('%-34s %-22s %s' % (fx['id'], (fx.get('source') or {}).get('build', ''), fx.get('label', '')))
        print(len(fxs), 'fixtures'); return
    src_dir = os.path.abspath(a.site or WT)
    html = open(os.path.join(src_dir, 'index.html'), 'rb').read()
    sha = hashlib.sha256(html).hexdigest()[:12]
    scratch = os.path.abspath(a.scratch); os.makedirs(scratch, exist_ok=True)
    site = make_site(os.path.join(scratch, 'check_site'), src_dir, html)
    out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True)
    L('build under test: %s/index.html  sha256:%s  %d lines' % (src_dir, sha, html.count(b'\n')), '| fixtures:', len(fxs))
    hook_n = html.count(b'root.__ev=function(s){return eval(s)};')   # the test-only eval hook must never ship (tests inject it at serve time)
    if hook_n: L('BUILD FAIL: index.html contains the test-only eval hook root.__ev=function(s){return eval(s)}; x%d - strip it before publishing (docs/RELEASE_CHECKLIST.md 3.7)' % hook_n)
    srv, port = serve(site); results = []; t0 = time.time()
    async def go():
        async with async_playwright() as p:
            sem = asyncio.Semaphore(max(1, a.jobs))
            async def one(fx):
                async with sem:
                    res = await play_fixture(p, port, site, fx, out, {'no_reload': a.no_reload, 'no_menu': a.no_menu})
                    L('%s %-34s %5.1fs  %s' % ('PASS' if res['ok'] else 'FAIL', fx['id'], res['seconds'], ('' if res['ok'] else ' | '.join(res['fails'])[:240]))); results.append(res)
            await asyncio.gather(*[one(fx) for fx in fxs])
    asyncio.run(go()); srv.shutdown()
    results.sort(key=lambda x: x['id']); bad = [x for x in results if not x['ok']]
    rep = {'build': {'dir': src_dir, 'sha256_12': sha, 'lines': html.count(b'\n'), 'eval_hook_count': hook_n}, 'ran_at': time.strftime('%Y-%m-%d %H:%M:%S'), 'seconds': round(time.time() - t0, 1), 'passed': len(results) - len(bad), 'failed': len(bad), 'results': results}
    json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1)
    L('=' * 60); L('%d/%d fixtures OK in %.0fs   (report: %s)' % (len(results) - len(bad), len(results), time.time() - t0, os.path.join(out, 'report.json')))
    for x in bad:
        L('FAIL %s [%s]' % (x['id'], (x.get('source') or {}).get('build', '')))
        for f in x['fails']: L('   - ' + f)
    for x in results:
        for w in x['warns']: L('warn %s: %s' % (x['id'], w))
    if hook_n: L('BUILD FAIL: test-only eval hook present x%d in index.html' % hook_n)
    sys.exit(1 if (bad or hook_n) else 0)
main()
