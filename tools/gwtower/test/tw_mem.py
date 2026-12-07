"""tw_mem (rel-6582 memory probe, WebKit iPhone 15, PSS sampler from /workspace/crash-fix/probe/mem.py): tw_route with labels fight_<team> / ban / kagero / end. Derived from P5: the Tower play-through, start to finish. Town door -> every room by its doors, every patrol group fought by touch (24 men, 14 groups),
the keys in order, the shaft, Tsuge for the express key, Ban at the gate, the lift (heal), Kagero, the ending, the gym epilogue, the wrap card. 0 errors."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
import wslib
sys.path.insert(0, '/workspace/crash-fix/probe')
from mem import Sampler
async def wk_newpage(p, port, site, errs):
    b = await p.webkit.launch(); dev = p.devices.get('iPhone 15') or p.devices['iPhone 14']; kw = dict(dev); kw.pop('default_browser_type', None)
    ctx = await b.new_context(**kw); pg = await ctx.new_page()
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read().replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200])); pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
    return b, ctx, pg
wslib.newpage = wk_newpage
SM = Sampler()
def lab(x): SM.label = x; L('LABEL', x)
async def look(pg, k, lid):
    sp = await J(pg, "(function(){var s=INT['c2_gw_%s'].spots.filter(function(q){return q.id==='gw_l_%s_%s'})[0];return s?s.at:null})()" % (k, k, lid))
    if sp: await put(pg, sp[0], sp[1])
    await act(pg, 'gw_l_%s_%s' % (k, lid)); await drain(pg, 14); await pg.wait_for_timeout(300)
async def snap(pg, name, x, y):
    await put(pg, x, y); await pg.wait_for_timeout(500); await shot(pg, name)
async def touch(pg, team):
    lab('fight_' + team); await J(pg, "window.__ctxs=[]")
    for i in range(80):
        p = await J(pg, "(function(){var f=W.dgF.filter(function(q){return q.team==='%s'})[0];return f?[f.s.x,f.s.y]:null})()" % team)
        if not p: break
        await put(pg, p[0] + 10, p[1] + 6); await pg.wait_for_timeout(200)
        if await J(pg, "!!W.dgFight||!!(window.__ctxs&&window.__ctxs.length)"): break
    c = await J(pg, "window.__ctxs&&window.__ctxs[0]")
    for i in range(60):
        if not await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b)||!!W.dgFight"): break
        await drain(pg, 10); await pg.wait_for_timeout(200)
    await drain(pg, 20); await until(pg, "!W.dlg&&!W.cut&&!W.fading", 30); lab('walk')
    return c
FOUGHT = []
async def clear_room(pg, k):
    n = await J(pg, "FFF_GW.MEN['%s'].length" % k)
    for gi in range(n):
        t = 'gw_%s_%d' % (k, gi)
        if not await J(pg, "W.dgF.some(function(q){return q.team==='%s'})" % t): continue
        c = await touch(pg, t); FOUGHT.append((t, c and c.get('grp')))
    ok('clear:' + k, await J(pg, "FFF_GW.menLeft('%s')" % k) == 0, await J(pg, "FFF_GW.menLeft('%s')" % k))
async def main():
    async with async_playwright() as p:
        st_task = asyncio.create_task(SM.run()); lab('boot')
        b, pg = await boot(p); lab('walk')
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST)
        await J(pg, "(function(){var e0=FFF_UI.ev;window.__gev=[];FFF_UI.ev=function(k){try{if(/gw:|ban|tower|match:end|fight/i.test(String(k)))window.__gev.push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()")
        d = await J(pg, "c2DoorOf('roof').at")
        await J(pg, "c2Go('town',[%d,%d,3])" % (d[0], d[1] + 60)); await pg.wait_for_timeout(1500); await drain(pg, 6)
        await put(pg, d[0], d[1] + 20); await act(pg, 'lk_tower'); ok('lob', await at_room(pg, 'lob')); await until(pg, "!W.dlg&&!W.cut", 40); await clear_room(pg, 'lob')
        ok('stair:locked', not await door(pg, 'lob', 'stair', 'ledg') and await J(pg, "c2Room()") == 'gwlob'); await drain(pg, 8)
        await door(pg, 'lob', 'sec', 'sec'); await clear_room(pg, 'sec'); await look(pg, 'sec', 'locker'); ok('key:cardA', await J(pg, "!!FFF_GW.G().keys.cardA"))
        await door(pg, 'sec', 'lob', 'lob'); ok('stair->ledg', await door(pg, 'lob', 'stair', 'ledg')); await clear_room(pg, 'ledg'); await snap(pg, 'p2_ledger', 640, 760)
        ok('ledg->lob', await door(pg, 'ledg', 'stdn', 'lob')); await door(pg, 'lob', 'mail', 'mail'); await clear_room(pg, 'mail'); await door(pg, 'mail', 'dock', 'dock')
        await clear_room(pg, 'dock')
        ok('freight:locked', not await door(pg, 'dock', 'freight', 'ledg')); await drain(pg, 8)
        await look(pg, 'dock', 'manifest'); ok('key:freight', await J(pg, "!!FFF_GW.G().keys.freight"))
        ok('freight->ledg', await door(pg, 'dock', 'freight', 'ledg')); ok('ledg->dock', await door(pg, 'ledg', 'frdn', 'dock')); await door(pg, 'dock', 'freight', 'ledg')
        for lk in ['book', 'deals']: await look(pg, 'ledg', lk)
        ok('stup:locked', not await door(pg, 'ledg', 'stup', 'teth')); await drain(pg, 8)
        ok('assay', await door(pg, 'ledg', 'assay', 'assay')); await clear_room(pg, 'assay'); await snap(pg, 'p2_assay', 500, 780)
        for lk in ['chart', 'cases', 'drawer']: await look(pg, 'assay', lk)
        ok('key:cardB', await J(pg, "!!FFF_GW.G().keys.cardB")); await door(pg, 'assay', 'ledg', 'ledg')
        ok('brk', await door(pg, 'ledg', 'brk', 'brk')); await snap(pg, 'p2_break_safe', 500, 760)
        ok('brk:safe', await J(pg, "inSafe()")); ok('brk:vend_tags', await J(pg, "c2Tags(W.inside.id,INT[W.inside.id]).filter(function(t){return t.vm}).length") == 2)
        await J(pg, "SAVE.hp=10;save()"); await put(pg, 860, 400); await act(pg, 'gw_k_brk'); ok('brk:kit', await J(pg, "SAVE.hp>=MAXHP"))
        for lk in ['rota', 'coats']: await look(pg, 'brk', lk)
        await door(pg, 'brk', 'ledg', 'ledg'); ok('ledg->teth', await door(pg, 'ledg', 'stup', 'teth')); await clear_room(pg, 'teth'); await snap(pg, 'p2_tether', 640, 780)
        for lk in ['stands', 'log']: await look(pg, 'teth', lk)
        ok('chamb:locked', not await door(pg, 'teth', 'stup', 'chamb')); await drain(pg, 8)
        ok('gal', await door(pg, 'teth', 'gal', 'gal')); await clear_room(pg, 'gal'); await snap(pg, 'p2_gallery', 700, 760)
        for lk in ['marks', 'gauges']: await look(pg, 'gal', lk)
        ok('key:gauge', await J(pg, "!!FFF_GW.G().keys.gauge"))
        ok('trade', await door(pg, 'gal', 'trade', 'trade')); await clear_room(pg, 'trade'); await snap(pg, 'p2_trade', 500, 760)
        for lk in ['card', 'trays']: await look(pg, 'trade', lk)
        await door(pg, 'trade', 'gal', 'gal')
        await put(pg, 1190, 760); await act(pg, 'gw_l_gal_shaft'); await drain(pg, 4)
        for i in range(30):
            c = await J(pg, "(function(){var b=[].slice.call(document.querySelectorAll('button')).filter(function(x){return /Climb down/.test(x.textContent)&&x.offsetParent})[0];if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if c: await pg.touchscreen.tap(c[0], c[1]); break
            await drain(pg, 1); await pg.wait_for_timeout(250)
        ok('shaft->dock', await at_room(pg, 'dock'))
        await door(pg, 'dock', 'freight', 'ledg'); await door(pg, 'ledg', 'stup', 'teth')
        ok('teth->chamb', await door(pg, 'teth', 'stup', 'chamb')); await until(pg, "!W.dlg&&!W.cut", 40); await clear_room(pg, 'chamb'); ok('key:express', await until(pg, "!!FFF_GW.G().keys.express&&!W.dlg&&!W.cut", 60)); await snap(pg, 'p2_chamber', 640, 760)
        for lk in ['board', 'crack', 'hook']: await look(pg, 'chamb', lk)
        pass  # the express key is Tsuge's now, so the gate is open here
        ok('meet', await door(pg, 'chamb', 'meet', 'meet')); await snap(pg, 'p2_meeting_safe', 500, 760)
        for lk in ['sched', 'letter', 'clock']: await look(pg, 'meet', lk)
        ok('meet:safe', await J(pg, "inSafe()"))
        await door(pg, 'meet', 'chamb', 'chamb'); ok('chamb->elev', await door(pg, 'chamb', 'elev', 'elev')); await snap(pg, 'p2_elevator', 500, 760)
        await look(pg, 'elev', 'chalk')
        ok('men:all_down', await J(pg, "Object.keys(FFF_GW.MEN).every(function(k){return FFF_GW.menLeft(k)===0})"))
        ok('men:groups14', len(FOUGHT) == 14, FOUGHT)
        ok('men:max3', all(c is None or len(c) <= 3 for t, c in FOUGHT))
        lab('ban')  # Ban at the gate (auto-talk on arrival above), the fight, the win
        for i in range(120):
            if await J(pg, "!!c2S().e.banRe&&!!c2S().e.kgRevealed&&!W.dlg&&!W.cut&&!(FFF_UI.ST&&FFF_UI.ST.b)"): break
            await drain(pg, 8); await pg.wait_for_timeout(250)
        ok('ban_won', await J(pg, "!!c2S().e.banRe&&!!c2S().e.kgRevealed"), await J(pg, "JSON.stringify({e:(function(e){return {banRe:e.banRe,kg:e.kgRevealed,loss:e.c2loss,banF:e.banF}})(c2S().e),hp:SAVE.hp,rm:c2Room(),ban:!!(W.c2n&&W.c2n.gwBan),seen:FFF_GW.G().seen.elev,tail:(window.__lines||[]).slice(-3),gev:(window.__gev||[]).slice(-40)})"))
        lab('kagero'); await put(pg, 500, 330); await act(pg, 'gw_d_elev_lift'); await drain(pg, 6, win=False)
        ok('lift_roof', await until(pg, "c2Room()==='roof'", 40, False)); ok('lift_heal', await J(pg, "SAVE.hp===MAXHP"))
        for i in range(200):
            if await J(pg, "!!c2S().e.ch2done&&!!FFF_GW.G().epi&&!W.dlg&&!W.cut"): break
            await drain(pg, 4); await pg.wait_for_timeout(200)
        lab('end'); ok('ch2done', await J(pg, "!!c2S().e.ch2done&&!!SAVE.ch2"))
        ok('epilogue', await J(pg, "!!FFF_GW.G().epi&&c2Room()==='gym'"))
        lines = await J(pg, "(window.__lines||[]).join('\\n')")
        WANT = ['was never going to stop you', 'Would you do it again?', 'Thirty-six', 'Only the table can', 'Table of 40', 'Nobody uses these again']
        ok('story_lines', all(x in lines for x in WANT), [x for x in WANT if x not in lines])
        await pg.wait_for_timeout(500); await shot(pg, 'p5_route_end')
        ok('rooms:seen13', await J(pg, "Object.keys(FFF_GW.G().seen).length") >= 13, await J(pg, "Object.keys(FFF_GW.G().seen)"))
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        SM.on = False; await asyncio.sleep(0.5)
        json.dump({'rows': SM.rows, 'peaks': SM.peaks(), 'errs': errs, 'fought': FOUGHT}, open(str(OUTD / 'mem.json'), 'w'), indent=1)
        for k, v in SM.peaks().items(): L('PEAK', k, v)
        await b.close()
asyncio.run(main())
