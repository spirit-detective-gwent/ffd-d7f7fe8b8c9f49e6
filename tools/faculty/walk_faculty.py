"""sun1-faculty: walk the whole Staff Room annex like a player. Usage: walk_faculty.py ROOT OUTDIR
Writes OUTDIR/walk.json + screenshots (entry, pans, every Look line, doors, exits, a roamer fight)."""
import asyncio, sys, json, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fh import *
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
REP = {'rooms': {}, 'errs': []}
async def shot(pg, name):
    await pg.wait_for_timeout(200); await pg.screenshot(path=str(OUT / name)); return name
async def tap_tag(pg, key):
    tags = await J(pg, TAGS); t = [x for x in tags if x['key'] == key]
    if t and t[0]['r'] and 0 < t[0]['r'][0] < 390 and 0 < t[0]['r'][1] < 844:
        await pg.touchscreen.tap(t[0]['r'][0], t[0]['r'][1]); return 'touch'
    r = await J(pg, "(function(){var t=(W.tagL||[]).find(function(t){return t.key==='%s'});return t?String(tagTap(t)):'none'})()" % key); return 'tagTap:' + str(r)
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, REP['errs'], save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib'])
        G = await J(pg, "JSON.stringify(FFF_SR.G)")
        REP['G'] = G
        # outside: both doors on Staff Walk
        for eid in ('staff_w', 'staff_n'):
            await J(pg, "(function(){if(W.inside)intExit(true);var e=entOf('%s');W.ryo.x=e.out[0];W.ryo.y=e.out[1]+(%d);place(W.ryo,0);camera(true);W.tagSig='force';tagsBuild();return 1})()" % (eid, 40 if eid == 'staff_n' else 0))
            await pg.wait_for_timeout(900); await shot(pg, 'out_%s.png' % eid)
        # real walk-in from the west door
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0]-30;W.ryo.y=e.out[1];place(W.ryo,0);camera(true);var p=findPath(W.ryo.x,W.ryo.y,e.at[0]+10,e.at[1]);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()")
        for _ in range(20):
            await pg.wait_for_timeout(400)
            if await J(pg, "!!(W.inside&&W.inside.id==='sr_hall')"): break
        await pg.wait_for_timeout(700); await shot(pg, 'enter_hall_banner.png')
        REP['enter'] = await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,q:(document.getElementById('wquest')||{}).textContent,loc:(document.querySelector('#wloc,.wloc,#wtitle')||{}).textContent})")
        for k, R in G['rooms'].items():
            rep = REP['rooms'][k] = {'n': R['n'], 'looks': [], 'reach': {}, 'foes': []}
            await sr_room(pg, k)
            rep['hud'] = await J(pg, "(function(){var e=[...document.querySelectorAll('*')].find(function(e){return e.children.length===0&&/^Staff Roo/.test(e.textContent||'')&&e.offsetParent});return e?{t:e.textContent,w:e.scrollWidth,cw:e.clientWidth}:null})()")
            rep['foes'] = await J(pg, "JSON.stringify((W.dgF||[]).map(function(f){return {id:f.id,x:f.x||f.s.x,y:f.s.y,ok:okAt(f.s.x,f.s.y),img:f.s.el&&getComputedStyle(f.s.el).backgroundImage.slice(-40),nm:(typeof FOES==='object'&&FOES[f.id]&&FOES[f.id].n)||(typeof EN==='object'&&EN[f.id]&&EN[f.id].n)||''}}))")
            rep['reach'] = await J(pg, """JSON.stringify((function(){var D=INT[W.inside.id],L=D['in'],o={};D.spots.forEach(function(s){var p=findPath(L[0],L[1],s.at[0],s.at[1]);o[s.id]={at:s.at,ok:okAt(s.at[0],s.at[1]),path:!!(p&&p.length)||(Math.abs(L[0]-s.at[0])<8&&Math.abs(L[1]-s.at[1])<8)};});return o})())""")
            await shot(pg, 'room_%s_entry.png' % k)
            for i, x in enumerate((240, 576, 912)):
                await put(pg, x, 470, 0); await shot(pg, 'room_%s_pan%d.png' % (k, i))
            for s in R['spots']:
                sid = 'sr_' + s[0]; key = 'sr_%s:%s' % (k, sid)
                await J(pg, "if(typeof commentHide==='function')commentHide();1"); await ev(pg, HUSH)
                await put(pg, s[2][0], s[2][1], 3); await J(pg, FREEZE)
                how = await tap_tag(pg, key)
                await pg.wait_for_timeout(900)
                bub = await J(pg, BUB); nm = 'look_%s_%s.png' % (k, s[0]); await shot(pg, nm)
                bub.update({'spot': s[0], 'kind': s[3], 'how': how, 'shot': nm, 'tags_in_text': bool(re.search(r'</?[a-z][^>]*>', (bub.get('line') or '') + (bub.get('dlg') or '')))})
                rep['looks'].append(bub)
                await ev(pg, HUSH); await J(pg, "if(typeof commentHide==='function')commentHide();1")
        # doors: walk into each door from inside, record where it goes
        REP['doors'] = []
        for k, R in G['rooms'].items():
            for d in R['doors']:
                await sr_room(pg, k)
                D = {'W': [170, 450], 'E': [972, 450], 'N': [573, 240], 'S': [571, 700]}[d]
                tgt = {'W': [110, 450], 'E': [1032, 450], 'N': [573, 178], 'S': [571, 828]}[d]
                await put(pg, D[0], D[1], 0)
                await J(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return p?p.length:-1})()" % tuple(tgt))
                got = None
                for _ in range(12):
                    await pg.wait_for_timeout(400)
                    got = await J(pg, "(W.inside&&W.inside.id)||'outside:'+Math.round(W.ryo.x)+','+Math.round(W.ryo.y)")
                    if got != 'sr_' + k: break
                if got == 'sr_' + k:
                    # try the door spot directly (how the test does it)
                    sp = await J(pg, "(function(){var D=INT[W.inside.id];var s=D.spots.find(function(s){return s.dr==='%s'});return s?s.id:null})()" % d)
                    await J(pg, "dgAct('%s');1" % sp); await pg.wait_for_timeout(1400)
                    got2 = await J(pg, "(W.inside&&W.inside.id)||'outside:'+Math.round(W.ryo.x)+','+Math.round(W.ryo.y)")
                    REP['doors'].append({'room': k, 'door': d, 'walk': 'no', 'dgAct': got2, 'link': R['link'][d]})
                else:
                    REP['doors'].append({'room': k, 'door': d, 'walk': got, 'link': R['link'][d]})
                await pg.wait_for_timeout(300)
                if d in ('W', 'N') and R['link'][d].startswith('exit'): await shot(pg, 'door_%s_%s_exit.png' % (k, d))
        # a roamer fight: let the hall roamer see Ryo
        await sr_room(pg, 'hall'); await put(pg, 560, 420, 2)
        await J(pg, "(W.dgF||[]).forEach(function(f){f.wait=0;});1")
        for i in range(10):
            await pg.wait_for_timeout(500)
            if i == 2: await shot(pg, 'roamer_alert.png')
            st = await J(pg, "JSON.stringify({b:!!(document.querySelector('#battle.on,.battle.on,#bt.on')),scr:document.body.className,fight:!!W.fight,inb:typeof W.inBattle!=='undefined'?W.inBattle:null})")
        await shot(pg, 'roamer_fight.png'); REP['fight'] = st
        (OUT / 'walk.json').write_text(json.dumps(REP, indent=1))
        print('errs', REP['errs'][:5]); await b.close()
asyncio.run(main())
