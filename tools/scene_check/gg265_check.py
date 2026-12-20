#!/workspace/pwenv/bin/python3
"""GG-265 guardrail (Issue #45, PR 1.5):
1) no_duplicate_town_npcs: no town NPC is shown twice, in both spawn orders (takeover spawner first / town residents first),
   covering Mr. Hon (East Canal Bridge) and Stallkeep Hana (Bath Row / South Quay); no legacy takeover '.tk' citizen sprite anywhere.
2) no_dynamic_takeover_citizen_spawns (static + runtime): every Masa-street SHOP entry reuses a permanent resident (use:),
   popStreets() never calls npc(), the dead TKV table is gone, and the 3 South Quay lines are spoken by Fuyuko verbatim.
3) post-entry virtual analog-stick responsiveness (Playwright 390x844 touch): Kissa Gekko entry, Kissa Gekko exit to
   Kitsune-Chu-o, a fade arrival on East Canal Bridge, and a Chapter 1 hallway entry. A thumb put down as the black lifts
   must engage the stick (W.stk.on) and move Ryo during the visible fade-out, never divert into tap-to-walk.
   The stick stays locked while the black covers the screen and during dialogue.
  /workspace/pwenv/bin/python3 tools/scene_check/gg265_check.py [--site DIR] [--static-only] [--self-test]"""
import argparse, asyncio, json, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
from sclib import serve, newpage, boot_ch1, boot_ch2, J, ev, drain  # noqa: E402

QY_LINES = [
    "['c2r_fuyuko', 'Garage drops go through Masa\\u2019s boys. Always have.']",
    "['c2r_fuyuko', 'He\\u2019s here! The schoolkid the scout told you about!']",
    "['c2r_fuyuko', '\\u2026So I log the garage drops with the Punks now. Masa won\\u2019t like it.']",
]

def _block(src, start, end):
    i = src.find(start)
    if i < 0: return ''
    j = src.find(end, i)
    return src[i:j if j > 0 else len(src)]

def check_static(src):
    f = []
    # --- takeover citizen spawns ---
    if re.search(r'^\s*var TKV = \{', src, re.M):
        f.append('static takeover: dead takeover citizen spawn table TKV is still declared')
    shop = _block(src, '  var SHOP = {', '\n  };')
    if not shop:
        f.append('static takeover: SHOP table not found')
    else:
        for sid in ('br', 'mi', 'qy', 'ap'):
            m = re.search(r'\b' + sid + r': \{([^}]*(?:\{[^}]*\}[^}]*)*)\}', shop)
            if not m or 'use:' not in m.group(1):
                f.append('static takeover: SHOP.%s does not reuse a permanent resident (no use:)' % sid)
        if "qy: { who: 'c2r_fuyuko'" not in shop:
            f.append('static takeover: SHOP.qy is not wired to South Quay resident Fuyuko (c2r_fuyuko)')
        if "br: { who: 'nq_books', use:" not in shop:
            f.append('static takeover: SHOP.br is not wired to the permanent bridge resident Mr. Hon (nq_books)')
    pop = _block(src, '  function popStreets() {', '\n  }')
    if not pop:
        f.append('static takeover: popStreets() not found')
    elif re.search(r'\bnpc\(', pop):
        f.append('static takeover: popStreets() still spawns a citizen sprite via npc()')
    for ln in QY_LINES:
        if ln not in src:
            f.append('static Fuyuko: South Quay line missing or not spoken by c2r_fuyuko: ' + ln)
    if re.search(r"(pre_qy|re_qy): \[\['npc_courier'", src):
        f.append('static Fuyuko: a South Quay line is still spoken by npc_courier (Stallkeep Hana)')
    # --- analog stick ---
    if not re.search(r'#wifade\.on\{opacity:1;pointer-events:none', src):
        f.append('static stick: #wifade.on still captures touches (pointer-events not none)')
    if 'function fadeCover()' not in src or not re.search(r'function stickFree\(\) \{ return stickBase\(\) && !fadeCover\(\); \}', src):
        f.append('static stick: stickFree() still blocks the stick for the whole W.fading window (fadeCover missing)')
    sd = _block(src, 'function stickDown(e) {', '\n}')
    if 'fadePendOk()' not in sd or 'pend: true' not in sd:
        f.append('static stick: stickDown() does not keep a thumb pressed during the covered door fade as a pending stick')
    if 'stickArm(W.stk)' not in src:
        f.append('static stick: held pending thumb is not armed when the black lifts (stickArm missing from moveRyo)')
    if 'function doorFadeDlg()' not in src or 'stickBasePend() &&' not in src:
        f.append('static stick: the door fade own W.dlg (raised by c2Enter / c2Out / roomEnter during the fade-in) still stops a thumb pressed under the black from being remembered (doorFadeDlg / stickBasePend missing)')
    ot = _block(src, '\nfunction onTap(e) { if (W.runUp)', '\n}')
    if not ot or 'fadeCover()' not in ot:
        f.append('static buttons: onTap() (Buttons-mode map tap, reached from stickDown) does not ignore taps while the black door fade covers the screen (fadeCover missing)')
    return f

def node_check(site):
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    blocks = re.findall(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', src, re.S)
    n = 0; bad = []
    for attrs, body in blocks:
        if re.search(r'type\s*=\s*["\'](?!text/javascript|module)', attrs): continue
        n += 1
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t:
            t.write(body); name = t.name
        r = subprocess.run(['node', '--check', name], capture_output=True, text=True)
        os.unlink(name)
        if r.returncode: bad.append(r.stderr.strip().splitlines()[-1][:200] if r.stderr.strip() else 'node --check failed')
    return n, bad

def self_test():
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    base = check_static(src)
    cases = [
        ('TKV re-added', src.replace('  var TKSP = {', '  var TKV = { tk_br: { who: \'nq_books\' } };\n  var TKSP = {', 1), 'TKV'),
        ('SHOP.br spawns', src.replace("br: { who: 'nq_books', use: function () { return tkResident('nq_books'); },", "br: { who: 'nq_books',", 1), 'SHOP.br'),
        ('SHOP.qy spawns Hana', src.replace("qy: { who: 'c2r_fuyuko', use: function () { return tkResident('c2r_fuyuko'); },", "qy: { who: 'npc_courier',", 1), 'SHOP.qy'),
        ('popStreets spawns', src.replace("SHP[id] = (show && C.use) ? C.use() : null;", "if (show) SHP[id] = npc(C.who, C.at[0], C.at[1], C.fa);", 1), 'popStreets'),
        ('Fuyuko line reverted', src.replace("re_qy: [['c2r_fuyuko', '", "re_qy: [['npc_courier', '", 1), 'Fuyuko'),
        ('fade overlay blocks', src.replace('#wifade.on{opacity:1;pointer-events:none', '#wifade.on{opacity:1;pointer-events:auto', 1), '#wifade.on'),
        ('stickFree old fading lock', src.replace('function stickFree() { return stickBase() && !fadeCover(); }', 'function stickFree() { return stickBase() && !W.fading; }', 1), 'stickFree'),
        ('door fade dlg blocks pending', src.replace('stickBasePend() &&', 'stickBase() &&', 1), 'doorFadeDlg'),
        ('pending stick removed', src.replace('pend: true };', 'pend: false };', 1), 'stickDown'),
        ('onTap fade gate removed', src.replace("  if (typeof fadeCover === 'function' && fadeCover()) { ev('world:input:ignored:tap:fade'); return; }", '', 1), 'onTap'),
        ('stickArm removed', src.replace('stickArm(W.stk)', 'void 0', 1), 'stickArm'),
    ]
    ok = 0; errs = []
    if base: errs.append('self-test: current tree is not clean: %s' % base)
    for name, mut, needle in cases:
        if mut == src: errs.append('self-test %s: mutation did not apply' % name); continue
        got = check_static(mut)
        if any(needle in g for g in got): ok += 1
        else: errs.append('self-test %s: regression NOT caught (%s)' % (name, got))
    for e in errs: print('FAIL', e)
    print('SELF-TEST %d/%d negative cases caught, baseline fails=%d' % (ok, len(cases), len(base)))
    print('VERDICT', 'FAIL' if errs else 'PASS')
    return 1 if errs else 0

# ---------------- live ----------------
NPCS = """(function(){var L=[].map.call(document.querySelectorAll('.wsp'),function(e){return e}).filter(function(e){return e.isConnected&&e.style.display!=='none'&&e.style.visibility!=='hidden'});
var cnt={},tk=[],hon=[],hana=[];L.forEach(function(e){var w=e.dataset.npc||e.dataset.who||'',c=e.className,p=(e._s?Math.round(e._s.x)+','+Math.round(e._s.y):'?');
if(w&&/c2npc/.test(c))cnt[w]=(cnt[w]||0)+1;if(/(^| )tk( |$)/.test(c)&&!/tkbike/.test(c))tk.push(w+'@'+p);if(w==='nq_books')hon.push(p+' '+(/rostnpc/.test(c)?'resident':'takeover'));if(w==='npc_courier')hana.push(p);});
return {dups:Object.keys(cnt).filter(function(k){return cnt[k]>1}),tk:tk,hon:hon,hana:hana,room:W.inside&&W.inside.id}})()"""
POS = """(function(){var f=document.getElementById('wifade');return {room:(W.inside&&W.inside.id)||'out',x:W.ryo.x,y:W.ryo.y,fading:!!W.fading,on:!!(f&&f.classList.contains('on')),op:f?+getComputedStyle(f).opacity:0,stk:W.stk?(W.stk.on?2:1):0,path:(W.path||[]).length,dlg:!!W.dlg,cut:!!W.cut,free:stickFree()}})()"""

ST = """(function(){var f=document.getElementById('wifade');return {room:(W.inside&&W.inside.id)||'out',x:W.ryo.x,y:W.ryo.y,fading:!!W.fading,on:!!(f&&f.classList.contains('on')),op:f?+getComputedStyle(f).opacity:0,stk:W.stk?(W.stk.on?2:(W.stk.pend?1:3)):0,path:(W.path||[]).length,dlg:!!W.dlg,cut:!!W.cut,scr:W.scr|0,free:stickFree(),t:performance.now()}})()"""
REC = """(function(){if(window.__g5rec)return 1;window.__g5rec=1;window.__g5=[];var last=null;function snap(){var f=document.getElementById('wifade');var s={t:Math.round(performance.now()),room:(W.inside&&W.inside.id)||'out',x:W.ryo.x,y:W.ryo.y,fading:!!W.fading,on:!!(f&&f.classList.contains('on')),stk:W.stk?(W.stk.on?2:(W.stk.pend?1:3)):0,path:(W.path||[]).length,touch:!!window.__g5touch};var k=JSON.stringify([s.room,Math.round(s.x),Math.round(s.y),s.fading,s.on,s.stk,s.path,s.touch]);if(k!==last){last=k;__g5.push(s);if(__g5.length>3000)__g5.shift()}}(function loop(){snap();requestAnimationFrame(loop)})();setInterval(snap,8);return 1})()"""

async def touch(cdp, typ, pts):
    await cdp.send('Input.dispatchTouchEvent', {'type': typ, 'touchPoints': pts})

async def rec(pg):
    await J(pg, REC)

async def mark(pg, down):
    await J(pg, 'window.__g5touch=%s;1' % ('true' if down else 'false'))

async def trace(pg, t0):
    tr = await J(pg, 'window.__g5')
    return [s for s in (tr or []) if isinstance(s, dict) and s['t'] >= t0 - 5]

async def wait_fadeout(pg, ms=6000):
    """Wait until the black of the door fade has lifted while W.fading is still true (visible fade-out)."""
    t = 0; seen_black = False
    while t < ms:
        s = await J(pg, ST)
        if s['fading'] and s['on']: seen_black = True
        if seen_black and s['fading'] and not s['on']: return s
        await pg.wait_for_timeout(8); t += 8
    return None

async def drag_on_reveal(pg, cdp, label, passes, fails, shots=None):
    """Put a thumb down as soon as the black lifts (visible fade-out) and drag up; judge from a per-frame in-page trace."""
    await rec(pg)
    s0 = await wait_fadeout(pg)
    if not s0:
        fails.append('stick %s: never saw the visible fade-out after entry' % label); return None
    t0 = s0['t']; x0, y0 = s0['x'], s0['y']
    await mark(pg, True)
    await touch(cdp, 'touchStart', [{'x': 195, 'y': 620, 'id': 1}])
    if shots is not None: shots.append(('start', await pg.screenshot()))
    for n in range(1, 13):
        await touch(cdp, 'touchMove', [{'x': 195, 'y': 620 - min(90, 15 * n), 'id': 1}])
        await pg.wait_for_timeout(30)
        if shots is not None and n == 6: shots.append(('drag', await pg.screenshot()))
    await touch(cdp, 'touchEnd', [])
    await mark(pg, False)
    await pg.wait_for_timeout(150)
    tr = await trace(pg, t0)
    held = [s for s in tr if s['touch']]
    in_fade = [s for s in held if s['fading'] and not s['on']]
    engaged_fade = any(s['stk'] == 2 for s in in_fade)
    engaged_any = any(s['stk'] == 2 for s in held)
    diverted = any(s['path'] > 0 and s['stk'] != 2 for s in held) or any(s['path'] > 0 for s in tr if not s['touch'] and s['fading'])
    moved_fade = max([((s['x'] - x0) ** 2 + (s['y'] - y0) ** 2) ** 0.5 for s in held if s['fading']] or [0])
    moved = max([((s['x'] - x0) ** 2 + (s['y'] - y0) ** 2) ** 0.5 for s in held] or [0])
    saw_fade = bool(in_fade)
    info = dict(label=label, engaged_fade=engaged_fade, engaged_any=engaged_any, diverted=diverted, moved=moved, moved_fade=moved_fade, saw_fade=saw_fade, frames=len(held))
    if diverted:
        fails.append('stick %s: drag during the visible fade-out was diverted into tap-to-walk (path set, stick not engaged)' % label)
    elif engaged_fade and moved >= 6 and not any(s['path'] > 0 for s in held):
        passes.append('stick %s: thumb put down as the black lifted engaged the analog stick during the visible fade-out (W.fading true, #wifade.on off) and moved Ryo %.0f px (%.0f px while W.fading), no tap diversion, %d traced frames' % (label, moved, moved_fade, len(held)))
    else:
        fails.append('stick %s: stick did not engage during the fade-out (%s)' % (label, info))
    return info

async def black_check(pg, cdp, js, label, passes, fails, mode):
    """mode 'hold': thumb held through the black must stay pending (not engaged) and not move Ryo while #wifade.on; once the black lifts it becomes the stick.
       mode 'release': thumb dragged and released while #wifade.on must not start tap-to-walk (path stays empty, Ryo does not move)."""
    await rec(pg)
    await wait_settled(pg); await pg.wait_for_timeout(700)
    pre = await J(pg, ST); t0 = pre['t']
    await J(pg, js + ';1')
    got = None
    for i in range(400):
        s = await J(pg, ST)
        if s['fading'] and s['on'] and s['op'] > 0.98 and (s['room'] != pre['room'] or i > 20): got = s; break
        await pg.wait_for_timeout(8)
    if not got:
        fails.append('black %s [%s]: never saw the black fade cover the screen' % (label, mode)); return
    await mark(pg, True)
    await touch(cdp, 'touchStart', [{'x': 195, 'y': 620, 'id': 1}])
    await touch(cdp, 'touchMove', [{'x': 195, 'y': 560, 'id': 1}])
    samples = []
    released_covered = None
    if mode == 'release':
        samples.append(await J(pg, ST))
        released_covered = samples[-1]['fading'] and samples[-1]['on']
        await touch(cdp, 'touchEnd', []); await mark(pg, False)
    t = 0
    while t < 3000:
        s = await J(pg, ST); samples.append(s)
        if not s['fading'] and t > 600: break
        await pg.wait_for_timeout(10); t += 10
    await pg.wait_for_timeout(700)
    samples.append(await J(pg, ST))
    if mode == 'hold':
        await touch(cdp, 'touchEnd', []); await mark(pg, False)
    await pg.wait_for_timeout(300)
    tr = await trace(pg, t0)
    black = [s for s in samples if s['fading'] and s['on']]
    if not black:
        fails.append('black-screen lock %s [%s]: the touch did not land while #wifade.on covered the screen' % (label, mode)); return
    # the room switch teleports Ryo behind the black: measure drift only after the new room is in place
    bx, by = black[-1]['x'], black[-1]['y']
    drift = 0.0
    for a_, b_ in zip(black, black[1:]):
        d = ((b_['x'] - a_['x']) ** 2 + (b_['y'] - a_['y']) ** 2) ** 0.5
        if d < 60: drift = max(drift, d)  # a jump >= 60 px is the door teleport, not walking
    drift = max(drift, 0.0)
    late = [s for s in black if ((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 < 60]
    moved_black = max(((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 for s in late)
    engaged_black = any(s['stk'] == 2 for s in black)
    pend_black = any(s['stk'] == 1 for s in black)
    path_black = any(s['path'] > 0 for s in black)
    after = [s for s in samples if not (s['fading'] and s['on']) and s['t'] > black[-1]['t']]
    path_after = any(s['path'] > 0 for s in samples if s['t'] >= black[0]['t'])
    if mode == 'release':
        moved_total = max([moved_black] + [((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 for s in after if ((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 < 60])
        if released_covered and not engaged_black and not path_after and moved_total < 3 and samples[-1]['stk'] != 2:
            passes.append('black-screen lock %s: thumb dragged and released while #wifade.on covered the screen did not engage the stick and did not trigger tap-to-walk (path 0, Ryo moved %.0f px afterwards, %d covered samples)' % (label, moved_total, len(black)))
        else:
            fails.append('black-screen lock %s [release]: released_while_covered=%s engaged_black=%s path=%s moved=%.0f end_stk=%s' % (label, released_covered, engaged_black, path_after, moved_total, samples[-1]['stk']))
    else:
        armed_after = any(s['stk'] == 2 for s in after)
        moved_after = max([((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 for s in after if ((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 < 1500] or [0])
        if not engaged_black and pend_black and moved_black < 3 and not path_after and armed_after and moved_after >= 6:
            passes.append('black-screen lock %s: while #wifade.on covered the screen the held thumb stayed pending, the stick did not engage and Ryo did not move (%.0f px, %d covered samples); once the black lifted the held thumb became the analog stick and Ryo moved %.0f px' % (label, moved_black, len(black), moved_after))
        else:
            fails.append('black-screen lock %s [hold]: engaged_black=%s pending_black=%s moved_black=%.0f path=%s armed_after=%s moved_after=%.0f' % (label, engaged_black, pend_black, moved_black, path_after, armed_after, moved_after))

async def wait_settled(pg, ms=4000):
    t = 0
    while t < ms:
        s = await J(pg, POS)
        if not s['fading']: return
        await pg.wait_for_timeout(100); t += 100

async def check_live(site, shots_dir=None):
    from sclib import serve, newpage, boot_ch1, boot_ch2, J, ev
    from setups import seed, settle
    from playwright.async_api import async_playwright
    passes, fails = [], []
    shots = {}
    async with async_playwright() as p:
        # ---- NPC checks, both spawn orders ----
        for order in ('takeover_first', 'town_first'):
            errs = []
            srv, b, ctx, pg = await boot_ch2(p, site, errs)
            try:
                start = '[2560,3300,0]' if order == 'takeover_first' else '[3611,3560,0]'
                await J(pg, seed("S.q.cq2_tk_dep=1;e.tk=Object.assign(e.tk||{},{dep:'br',w_br:1,w_mi:1});", start))
                await pg.wait_for_timeout(2500); await settle(pg)
                steps = []
                if order == 'takeover_first':
                    await J(pg, "c2Go('town',[3611,3560,0]);1"); await pg.wait_for_timeout(2500); await settle(pg)
                steps.append(('bridge', await J(pg, NPCS)))
                await J(pg, "c2Go('town',[4400,3370,0]);1"); await pg.wait_for_timeout(2000)
                await J(pg, "c2Go('town',[3611,3560,0]);1"); await pg.wait_for_timeout(2500); await settle(pg)
                steps.append(('bridge return', await J(pg, NPCS)))
                if shots_dir and order == 'town_first': await pg.screenshot(path=os.path.join(shots_dir, 'bridge.png'))
                await J(pg, "(function(){var t=c2S().e.tk;t.dep='qy';t.w_qy=1;return 1})();c2Go('town',[3950,3720,0]);1"); await pg.wait_for_timeout(2500); await settle(pg)
                steps.append(('south quay', await J(pg, NPCS)))
                await J(pg, "c2Go('town',[520,1260,0]);1"); await pg.wait_for_timeout(2500); await settle(pg)
                steps.append(('bath row', await J(pg, NPCS)))
                bad = []
                for nm, r in steps:
                    if r['dups']: bad.append('%s: duplicate town NPCs %s' % (nm, r['dups']))
                    if r['tk']: bad.append('%s: legacy takeover citizen sprite(s) %s' % (nm, r['tk']))
                    if nm.startswith('bridge') and (len(r['hon']) != 1 or 'resident' not in r['hon'][0]):
                        bad.append('%s: Mr. Hon is not exactly the one permanent bridge resident: %s' % (nm, r['hon']))
                    if nm == 'south quay' and r['hana']:
                        bad.append('south quay: Stallkeep Hana (npc_courier) stands on South Quay: %s' % r['hana'])
                    if nm == 'bath row' and len(r['hana']) != 1:
                        bad.append('bath row: expected exactly one Stallkeep Hana, got %s' % r['hana'])
                if bad: fails += ['no_duplicate_town_npcs [%s] %s' % (order, x) for x in bad]
                else: passes.append('no_duplicate_town_npcs [%s]: single permanent Mr. Hon on East Canal Bridge, no Hana on South Quay, one Hana on Bath Row, 0 duplicate ids, 0 takeover citizen sprites (%s)' % (order, ', '.join(n for n, _ in steps)))
                if errs: fails.append('page errors: %s' % '; '.join(errs[:3]))
            finally:
                await b.close(); srv.shutdown()
        # ---- stick checks: every transition on its own fresh page (no leftover state between checks) ----
        async def fresh_ch2():
            errs = []
            srv, b, ctx, pg = await boot_ch2(p, site, errs)
            cdp = await ctx.new_cdp_session(pg)
            return srv, b, pg, cdp, errs
        async def in_gekko(pg):
            await J(pg, "c2Enter('gekko');1"); await pg.wait_for_timeout(2500); await wait_settled(pg); await pg.wait_for_timeout(600)
        async def close(srv, b, errs):
            if errs: fails.append('page errors: %s' % '; '.join(errs[:3]))
            await b.close(); srv.shutdown()
        # Kissa Gekko entry
        srv, b, pg, cdp, errs = await fresh_ch2()
        sh = []; await drag_entry(pg, cdp, "c2Enter('gekko')", 'Kissa Gekko entry', passes, fails, sh); shots['gekko'] = sh
        await close(srv, b, errs)
        # dialogue lock in Kissa Gekko, then closed the normal way (tapped through) so no scene lock leaks
        srv, b, pg, cdp, errs = await fresh_ch2()
        await in_gekko(pg)
        from sclib import drain
        await J(pg, "scene(null,[['aoi','Hold on a second.']],function(){});1"); await pg.wait_for_timeout(500)
        d0 = await J(pg, ST)
        await touch(cdp, 'touchStart', [{'x': 195, 'y': 620, 'id': 1}])
        for k in range(1, 7): await touch(cdp, 'touchMove', [{'x': 195, 'y': 620 - 14 * k, 'id': 1}]); await pg.wait_for_timeout(40)
        d1 = await J(pg, ST); await touch(cdp, 'touchEnd', [])
        dlg_open = await J(pg, "!!document.querySelector('#wdlg.on')")
        if (d0['dlg'] or dlg_open) and d1['stk'] != 2 and abs(d1['x'] - d0['x']) < 2 and abs(d1['y'] - d0['y']) < 2:
            passes.append('stick lock: during dialogue the analog stick stays locked (Ryo did not move)')
        else:
            fails.append('stick lock: dialogue did not hold the stick (dlg=%s open=%s stk=%s moved=%s)' % (d0['dlg'], dlg_open, d1['stk'], (d1['x'] - d0['x'], d1['y'] - d0['y'])))
        await drain(pg, 8); await pg.wait_for_timeout(500)
        d2 = await J(pg, ST)
        if d2['scr'] == 0 and not d2['dlg'] and d2['free']:
            passes.append('stick lock: after the dialogue is tapped through, the scene lock (W.scr) is released and the stick is free again')
        else:
            fails.append('stick lock: scene lock still held after dialogue closed (%s)' % d2)
        # Kissa Gekko exit to Kitsune-Chu-o, on the same page right after the dialogue
        sh = []; await drag_entry(pg, cdp, "c2Out('gekko')", 'Kissa Gekko exit to Kitsune-Chu-o (after dialogue closed)', passes, fails, sh); shots['chuo'] = sh
        await close(srv, b, errs)
        # East Canal Bridge arrival
        srv, b, pg, cdp, errs = await fresh_ch2()
        sh = []; await drag_entry(pg, cdp, "intFade(function(){c2Go('town',[3611,3560,0])})", 'East Canal Bridge arrival', passes, fails, sh); shots['bridge'] = sh
        await close(srv, b, errs)
        if shots_dir:
            for k, v in shots.items():
                for tag, data in v: open(os.path.join(shots_dir, 'stick_%s_%s.png' % (k, tag)), 'wb').write(data)
        # black-screen lock checks
        for mode in ('hold', 'release'):
            srv, b, pg, cdp, errs = await fresh_ch2()
            await black_check(pg, cdp, "c2Enter('gekko')", 'Kissa Gekko entry', passes, fails, mode)
            await close(srv, b, errs)
            srv, b, pg, cdp, errs = await fresh_ch2()
            await black_check(pg, cdp, "intFade(function(){c2Go('town',[3611,3560,0])})", 'East Canal Bridge arrival', passes, fails, mode)
            await close(srv, b, errs)
        # Chapter 1 hallway entry
        errs = []
        srv, b, ctx, pg = await boot_ch1(p, site, errs)
        cdp = await ctx.new_cdp_session(pg)
        sh = []; await drag_entry(pg, cdp, "roomEnter()", 'Chapter 1 hallway entry', passes, fails, sh)
        if shots_dir:
            for tag, data in sh: open(os.path.join(shots_dir, 'stick_ch1_%s.png' % tag), 'wb').write(data)
        await close(srv, b, errs)
        for mode in ('hold', 'release'):
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            cdp = await ctx.new_cdp_session(pg)
            await black_check(pg, cdp, "roomEnter()", 'Chapter 1 hallway entry', passes, fails, mode)
            await close(srv, b, errs)
    return passes, fails

async def drag_entry(pg, cdp, js, label, passes, fails, shots):
    await J(pg, js + ';1')
    await drag_on_reveal(pg, cdp, label, passes, fails, shots)

async def buttons_black_tap(p, site, boot, prep, js, label, passes, fails, shots_note=None):
    """Buttons mode: taps while #wifade.on covers the screen (after the room switch, once the door fade's own W.dlg is cleared) must not start tap-to-walk:
       W.path stays empty and Ryo does not move while black or after the fade lifts. Then a tap after the fade lifted must still walk (control)."""
    errs = []
    srv, b, ctx, pg = await boot(p, site, errs)
    try:
        cdp = await ctx.new_cdp_session(pg)
        if prep: await prep(pg)
        await J(pg, "setCtl('buttons');1")
        mode = await J(pg, 'ctlMode()')
        await wait_settled(pg); await pg.wait_for_timeout(700)
        pre = await J(pg, ST)
        await J(pg, js + ';1')
        # in-page recorder: logs every pointerdown / pointerup with the fade state at that instant, so only taps that landed while #wifade.on was up are judged
        await J(pg, "(function(){window.__bt=[];if(window.__btOn)return 1;window.__btOn=1;['pointerdown','pointerup'].forEach(function(ty){document.addEventListener(ty,function(e){var f=document.getElementById('wifade');__bt.push({ty:ty,t:performance.now(),on:!!(f&&f.classList.contains('on')),fading:!!W.fading,dlg:!!W.dlg,path:W.path.length,x:W.ryo.x,y:W.ryo.y,room:(W.inside&&W.inside.id)||'out'})},true)});return 1})()")
        taps = 0
        for i in range(600):
            s = await J(pg, ST)
            if s['fading'] and s['on'] and s['op'] > 0.98 and s['room'] != pre['room'] and not s['dlg']:
                tx, ty = (300, 640) if taps % 2 == 0 else (90, 640)
                await touch(cdp, 'touchStart', [{'x': tx, 'y': ty, 'id': 1}])
                await touch(cdp, 'touchEnd', [])
                taps += 1
                await pg.wait_for_timeout(25)
                continue
            if taps and not (s['fading'] and s['on']): break
            if not s['fading'] and i > 30: break
            await pg.wait_for_timeout(8)
        evs = await J(pg, 'window.__bt')
        downs = [e for e in evs if e['ty'] == 'pointerdown' and e['on'] and e['fading']]
        trace = []
        base = None
        t = 0
        while t < 1600:
            s = await J(pg, ST); trace.append(s)
            await pg.wait_for_timeout(40); t += 40
        # judge only if at least one pointerdown landed while #wifade.on covered the screen
        path_max = 0; moved = 0.0
        if downs:
            t_first = downs[0]['t']
            room_fin = downs[-1]['room']
            bx, by = downs[-1]['x'], downs[-1]['y']
            rel = [s for s in trace if s['room'] == room_fin]
            # movement is measured from Ryo's spot at the last covered pointerdown; ignore nothing else
            moved = max([((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 for s in rel] or [0])
            path_max = max([e['path'] for e in evs if e['t'] >= t_first] + [s['path'] for s in trace])
            # a tap that landed after the black lifted is legitimate: if any pointerdown happened after the lift, judge path/movement only from covered taps
            later = [e for e in evs if e['ty'] == 'pointerdown' and not e['on'] and e['t'] > t_first]
            if later:
                tl = later[0]['t']
                path_max = max([e['path'] for e in evs if t_first <= e['t'] < tl] + [0])
                before = [s for s in trace if s['t'] < tl and s['room'] == room_fin]
                # trace samples are after the loop; if the late tap came before sampling started, fall back to event positions
                if before:
                    moved = max(((s['x'] - bx) ** 2 + (s['y'] - by) ** 2) ** 0.5 for s in before)
                else:
                    evb = [e for e in evs if t_first <= e['t'] < tl and e['room'] == room_fin]
                    moved = max([((e['x'] - bx) ** 2 + (e['y'] - by) ** 2) ** 0.5 for e in evb] or [0])
        ok_ignored = mode == 'buttons' and len(downs) >= 1 and path_max == 0 and moved < 3
        if ok_ignored:
            passes.append('buttons-mode tap under black %s: %d tap(s) that landed while #wifade.on covered the screen were ignored (ctl=%s, path 0, Ryo moved %.0f px while black and after the fade lifted)' % (label, len(downs), mode, moved))
        else:
            fails.append('buttons-mode tap under black %s: ctl=%s covered_pointerdowns=%d max_path=%s moved=%.0f px events=%s' % (label, mode, len(downs), path_max, moved, [(e['ty'], e['on'], e['path']) for e in evs]))
        # control: a Buttons-mode tap after the fade lifted still walks
        await pg.wait_for_timeout(300)
        c0 = await J(pg, ST)
        cx, cy = (300, 600) if abs(c0['x']) >= 0 else (90, 600)
        await touch(cdp, 'touchStart', [{'x': cx, 'y': cy, 'id': 1}]); await touch(cdp, 'touchEnd', [])
        cmax = 0.0
        for k in range(25):
            await pg.wait_for_timeout(40)
            c1 = await J(pg, ST); cmax = max(cmax, ((c1['x'] - c0['x']) ** 2 + (c1['y'] - c0['y']) ** 2) ** 0.5)
        if cmax >= 6:
            passes.append('buttons-mode tap after fade %s: a tap after the door fade lifted still walks (Ryo moved %.0f px)' % (label, cmax))
        else:
            fails.append('buttons-mode tap after fade %s: tap after the fade lifted did not walk (moved %.0f px)' % (label, cmax))
        if errs: fails.append('page errors: %s' % '; '.join(errs[:3]))
    finally:
        await b.close(); srv.shutdown()

async def buttons_live(site, passes, fails):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        await buttons_black_tap(p, site, boot_ch1, None, "roomEnter()", 'Chapter 1 hallway entry', passes, fails)
        await buttons_black_tap(p, site, boot_ch2, None, "c2Enter('gekko')", 'Kissa Gekko entry', passes, fails)
        async def gekko(pg):
            await J(pg, "c2Enter('gekko');1"); await pg.wait_for_timeout(2500); await wait_settled(pg); await pg.wait_for_timeout(600)
        await buttons_black_tap(p, site, boot_ch2, gekko, "c2Out('gekko')", 'Kissa Gekko exit', passes, fails)

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static-only', action='store_true')
    ap.add_argument('--self-test', action='store_true')
    ap.add_argument('--shots', default=None)
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    src = open(os.path.join(a.site, 'index.html'), encoding='utf-8').read()
    sf = check_static(src)
    for x in sf: print('FAIL', x)
    print('STATIC fails=%d' % len(sf))
    n, bad = node_check(a.site)
    for x in bad: print('FAIL node --check:', x)
    print('NODE --check inline scripts=%d fails=%d' % (n, len(bad)))
    if a.static_only:
        print('VERDICT', 'FAIL' if sf or bad else 'PASS'); sys.exit(1 if sf or bad else 0)
    if a.shots: os.makedirs(a.shots, exist_ok=True)
    passes, lf = await check_live(a.site, a.shots)
    await buttons_live(a.site, passes, lf)
    for x in passes: print('PASS', x)
    for x in lf: print('FAIL', x)
    tot = len(sf) + len(bad) + len(lf)
    print('SUMMARY PASS=%d FAIL=%d' % (len(passes) + (0 if sf else 1) + (0 if bad else 1), tot))
    print('VERDICT', 'FAIL' if tot else 'PASS')
    sys.exit(1 if tot else 0)

if __name__ == '__main__':
    asyncio.run(main())
