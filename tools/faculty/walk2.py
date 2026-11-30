"""sun1-faculty walk v2: clean room shots (roamers parked), every Look line, every door by a real tap, both exits, roamer chase + fight,
the confiscation box, the kit, blocked Ch1 toasts. Usage: walk2.py ROOT OUTDIR"""
import asyncio, sys, json, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fh import *
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
REP = {'rooms': {}, 'errs': [], 'doors': []}
EVH = "(function(){if(root.__evh)return 1;root.__evh=1;var e0=FFF_UI.ev;root.__evl=[];FFF_UI.ev=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};return 1})()"
PARK = "(function(){(W.dgF||[]).forEach(function(f){f.s.el.style.visibility='hidden';f.s.x=-999;f.s.y=-999;f.hx=-999;f.hy=-999;});return 1})()"
async def evl(pg): return await J(pg, "JSON.stringify(root.__evl.splice(0))")
async def shot(pg, name):
    await pg.wait_for_timeout(250); await pg.screenshot(path=str(OUT / name)); return name
async def w2s(pg, x, y):
    L = await J(pg, "JSON.stringify((function(){var L=layer.getBoundingClientRect();return [L.x,L.y,L.width]})())"); s = L[2] / 1152.0
    return L[0] + x * s, L[1] + y * s
async def settle(pg):
    for _ in range(10):
        if not await J(pg, "!!W.fading"): break
        await pg.wait_for_timeout(200)
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, REP['errs'], save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib']); await J(pg, EVH)
        G = await J(pg, "JSON.stringify(FFF_SR.G)"); REP['G'] = G
        # 1. first entry by walking into the west door: toast for the key? banner?
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0]-30;W.ryo.y=e.out[1];place(W.ryo,0);camera(true);var p=findPath(W.ryo.x,W.ryo.y,e.at[0]+10,e.at[1]);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()")
        for _ in range(20):
            await pg.wait_for_timeout(400)
            if await J(pg, "!!(W.inside&&W.inside.id==='sr_hall')"): break
        await pg.wait_for_timeout(500); await shot(pg, '01_first_entry.png')
        REP['first_entry_ev'] = [e for e in await evl(pg) if 'toast' in e or 'sr:' in e or 'ent' in e]
        await J(pg, PARK)
        # 2. rooms: entry + 3 pans, roamers parked
        for k, R in G['rooms'].items():
            rep = REP['rooms'][k] = {'n': R['n']}
            await sr_room(pg, k); await settle(pg)
            rep['foes'] = await J(pg, "JSON.stringify((W.dgF||[]).map(function(f){return {id:f.id,x:Math.round(f.s.x),y:Math.round(f.s.y)}}))")
            await J(pg, PARK)
            rep['hud'] = await J(pg, "(function(){var e=[...document.querySelectorAll('*')].find(function(e){return e.children.length===0&&/^Staff Roo/.test(e.textContent||'')&&e.offsetParent});return e?e.textContent+' | shown w '+e.clientWidth+' / needs '+e.scrollWidth:null})()")
            for i, x in enumerate((240, 576, 912)):
                await put(pg, x, 470, 0); await shot(pg, 'room_%s_%d.png' % (k, i))
            rep['open'] = await J(pg, "JSON.stringify((function(){var D=INT[W.inside.id],n=0,o=0;for(var y=160;y<785;y+=15)for(var x=105;x<1050;x+=15){n++;if(okAt(x,y))o++;}return {walk_pct:Math.round(100*o/n)}})())")
        # 3. looks (box last)
        await J(pg, "if(W.inside)intExit(true);1")
        allsp = [(k, s) for k, R in G['rooms'].items() for s in R['spots']]
        allsp.sort(key=lambda t: t[1][3] == 'box')
        REP['looks'] = []
        for k, s in allsp:
            await sr_room(pg, k); await settle(pg); await J(pg, PARK)
            await put(pg, s[2][0], s[2][1], 3); await evl(pg)
            key = 'sr_%s:sr_%s' % (k, s[0])
            tg = [t for t in await J(pg, TAGS) if t['key'] == key]
            how = 'none'
            if tg and tg[0]['r']: await pg.touchscreen.tap(tg[0]['r'][0], tg[0]['r'][1]); how = 'touch tag'
            elif tg:
                x, y = await w2s(pg, (s[1][0] + s[1][2]) / 2, (s[1][1] + s[1][3]) / 2); await pg.touchscreen.tap(x, y); how = 'touch object'
            bb = None
            for _ in range(8):
                await pg.wait_for_timeout(250); bb = await J(pg, BUB)
                if bb['on'] or bb['dlgOn']: break
            nm = 'look_%s_%s.png' % (k, s[0]); await shot(pg, nm)
            e = await evl(pg)
            REP['looks'].append({'room': k, 'spot': s[0], 'kind': s[3], 'how': how, 'tag': bool(tg), 'tagrect': tg[0]['r'] if tg else None, 'bub': bb, 'ev': [x for x in e if 'toast' in x or 'sr:' in x or 'kit' in x or 'hh' in x][:8], 'shot': nm})
            if s[3] == 'box':
                for i in range(12):
                    await pg.wait_for_timeout(500)
                    if i in (2, 6): await shot(pg, 'box_seq_%d.png' % i)
                    await J(pg, "(function(){var d=document.getElementById('wdlg');if(d&&/\\bon\\b/.test(d.className)){var b=[...d.querySelectorAll('button')].find(function(e){return e.offsetParent&&/Next|OK|Close/.test(e.textContent)});if(b)b.click();else d.click();}return 1})()")
                REP['box_after'] = await J(pg, "JSON.stringify({hh:SAVE.hh, in:W.inside&&W.inside.id, ev:root.__evl.splice(0).filter(function(e){return /toast|hh|sr:/.test(e)}).slice(0,12)})")
                await ev(pg, HUSH); await J(pg, "W.tagSig='force';tagsBuild();1"); await pg.wait_for_timeout(400)
                REP['box_after_tags'] = await J(pg, "JSON.stringify((W.tagL||[]).map(function(t){return t.key+'|'+t.lab}))")
                await put(pg, s[2][0], s[2][1], 3); await shot(pg, 'box_after_owned.png')
            await ev(pg, HUSH); await J(pg, "if(typeof commentHide==='function')commentHide();1")
        # 4. doors by a real tap on the door
        for k, R in G['rooms'].items():
            for d in R['doors']:
                await sr_room(pg, k); await settle(pg); await J(pg, PARK)
                st = {'W': [200, 450], 'E': [940, 450], 'N': [573, 280], 'S': [571, 680]}[d]
                await put(pg, st[0], st[1], 0); await pg.wait_for_timeout(300)
                cx = {'W': (60, 450), 'E': (1090, 450), 'N': (573, 90), 'S': (571, 825)}[d]
                x, y = await w2s(pg, *cx); await pg.touchscreen.tap(x, y)
                got = None
                for _ in range(14):
                    await pg.wait_for_timeout(350)
                    got = await J(pg, "(W.inside&&W.inside.id)||('outside '+Math.round(W.ryo.x)+','+Math.round(W.ryo.y))")
                    if got != 'sr_' + k: break
                await settle(pg); await pg.wait_for_timeout(500)
                REP['doors'].append({'room': k, 'door': d, 'link': R['link'][d], 'tap_screen': [round(x), round(y)], 'got': got, 'ryo': await J(pg, "[Math.round(W.ryo.x),Math.round(W.ryo.y)]")})
                if not str(got).startswith('sr_'):
                    await shot(pg, 'exit_%s_%s.png' % (k, d))
        # 5. roamer: walk into the hall with roamers live, let one see Ryo, fight
        await sr_room(pg, 'hall'); await settle(pg)
        REP['roam_start'] = await J(pg, "JSON.stringify((W.dgF||[]).map(function(f){return [f.id,f.st,Math.round(f.s.x),Math.round(f.s.y)]}))")
        await shot(pg, 'roam_hall_live.png')
        await put(pg, 480, 430, 1)
        seq = []
        for i in range(14):
            await pg.wait_for_timeout(400)
            s = await J(pg, "JSON.stringify({f:(W.dgF||[]).map(function(f){return f.st}),g:!!(document.getElementById('game')&&document.getElementById('game').classList.contains('on'))})")
            seq.append(s)
            if i == 2: await shot(pg, 'roam_alert.png')
            if s['g']: await pg.wait_for_timeout(1500); await shot(pg, 'roam_fight.png'); break
        REP['roam_seq'] = seq
        REP['fight_foe'] = await J(pg, "JSON.stringify({n:(document.querySelector('#game .foe .nm,#game .ename,#game [class*=name]')||{}).textContent||''})")
        (OUT / 'walk2.json').write_text(json.dumps(REP, indent=1, ensure_ascii=False))
        print('done errs', REP['errs'][:5]); await b.close()
asyncio.run(main())
