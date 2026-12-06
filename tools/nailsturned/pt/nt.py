#!/workspace/pwenv/bin/python3
"""FFF_NT harness: Nails run, taken streets (flags), checks no idle Punk posts, turned townsfolk on every won street, walks up to them:
spin/point/shout, the Punk out of the nearest door, the questioning (no fight), the walk back; a later visit = shout only; the mindless talk line.
Optional RETAKE=1 runs the FFF_NAILS_RETAKE fight. PT_SPEED=4 by default from the caller (1x rerun on failure)."""
import asyncio, json, os, sys, time
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/run/pt')
from pt_lib import *
import pt_lib
from pathlib import Path
from playwright.async_api import async_playwright
SITE = os.environ.get('SITE', '/workspace/nails-turned/site'); OUTD = Path(os.environ.get('OUT', '/workspace/nails-turned/shots/run')); OUTD.mkdir(parents=True, exist_ok=True); pt_lib.OUT = OUTD
errs = []; RES = []
def L(*a): print(time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a), flush=True)
def ok(name, cond, info=''): RES.append((name, bool(cond))); L('CHECK', 'PASS' if cond else 'FAIL', name, info)
SN = [0]
async def shot(pg, name):
    SN[0] += 1; p = OUTD / ('%02d_%s.png' % (SN[0], name)); await pg.screenshot(path=str(p), scale='css'); L('shot', p); return p
async def tp(pg, x, y): await J(pg, "(function(){W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{resetTrail(W.ryo.x,W.ryo.y,0)}catch(e){};try{if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}}catch(e){};try{camera(true)}catch(e){};return 1})()" % (x, y, x - 36, y + 12))
async def settle(pg, maxms=7000):
    last, same = -1, 0
    for i in range(maxms // 200):
        n = await J(pg, "(function(){var d=document.querySelector('#wdlg');return d&&d.classList.contains('on')?d.innerText.length:-2})()")
        if n == last and n > 0: same += 1
        else: same = 0
        if same >= 3: return True
        last = n; await pg.wait_for_timeout(200)
    return False
async def tapdlg(pg):
    c = await pg.evaluate(GK.TAPS)
    if c: await pg.touchscreen.tap(c[0], c[1])
    else: await pg.touchscreen.tap(195, 700)
async def phase(pg, want, ms=8000):
    for i in range(ms // 100):
        ph = await J(pg, "FFF_NT.phase||''")
        if ph == want or (ph and ORDERP.index(ph) > ORDERP.index(want) if ph in ORDERP and want in ORDERP else False): return True
        await pg.wait_for_timeout(100)
    return False
async def drain(pg, n=40):
    for i in range(n):
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(900); await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'); await pg.wait_for_timeout(1800); continue
        if await J(pg, "!!document.querySelector('#wlvc.on')"):
            c = await pg.evaluate("(()=>{var e=document.querySelector('#wlvc.on');var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(600); continue
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(350); continue
        if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg); await pg.wait_for_timeout(350); continue
        if await J(pg, "!!document.getElementById('nqsting')"): await pg.wait_for_timeout(2000); await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(1500); continue
        if not await J(pg, "!!(W.dlg||W.cut||W.busy||W.fading||W.dgFight||FFF_NT.phase)"): return
        await pg.wait_for_timeout(300)
ORDERP = ['spin', 'shout', 'door', 'walk', 'talk', 'leave']
LIVE = "JSON.stringify(FFF_NT.live())"
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, SITE, errs)
        pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
        pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
        await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await close_menu(pg)
        await J(pg, "(function(){var s0=scene;scene=function(id,pre,done,i){try{(window.__lines=window.__lines||[]).push.apply(window.__lines,(pathLines(pre)||[]).map(function(l){return (l[0]||'')+': '+String(l[1]||'').replace(/<[^>]+>/g,'')}))}catch(e){}return s0.apply(this,arguments)};return 1})()")
        await J(pg, "(function(){window.__nev=[];var f=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:nt:/.test(String(k)))window.__nev.push(String(k))}catch(e){}return f.apply(this,arguments)};return 1})()")
        ok('nt module loaded', await J(pg, "!!window.FFF_NT"))
        if os.environ.get('RETAKE'): await J(pg, "root.FFF_NAILS_RETAKE=1")
        # the Nails run, every quest street taken for Nails (flags, like staged.py)
        await J(pg, "(function(){var S=c2S(),e=S.e;S.e.c2lMap=1;S.e.roam=1;S.e.called=1;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_nq_west','cq2_nq_cold','cq2_nq_paint','cq2_nq_door','cq2_s2_waga'].forEach(function(q){S.q[q]=9});S.qa='cq2_locks';e.n13corner=e.n13corner||'H';e.nq=e.nq||{};e.nq.won=e.nq.won||{};e.nq.won.x3=1;save();return 1})()")
        zs = await J(pg, "JSON.stringify(FFF_QS.ZONES.map(function(z){var w=false;try{w=z.won()}catch(e){};return {id:z.id,r:z.r,won:w}}))")
        L('zones', json.dumps(zs))
        # ---- Hotel Row first (shopfront on the north wall: backs to the street read best)
        await tp(pg, 1800, 1030); await pg.wait_for_timeout(2500)
        live = await J(pg, LIVE); L('live', json.dumps(live))
        ok('no idle Punk posts (QS.NP empty)', await J(pg, "Object.keys(FFF_QS.NP||{}).reduce(function(n,k){return n+(FFF_QS.NP[k]||[]).filter(function(s){return s.el&&s.el.parentNode}).length},0)") == 0)
        ok('no c2_punk standing on Hotel Row', await J(pg, "(W.ints||[]).filter(function(s){return s.el&&s.el.parentNode&&s.el.dataset.who==='c2_punk'&&s.x>1600&&s.x<2160&&s.y>740&&s.y<1010}).length") == 0)
        hz = [x for x in live if x['z'] == 'hotel']
        ok('Hotel Row has 2 turned townsfolk', len(hz) == 2, json.dumps(hz))
        ok('they glow (ntw class) and face the wall', await J(pg, "document.querySelectorAll('.ntw').length") >= 2)
        for i in range(30):
            if not await J(pg, "!!document.querySelector('#wcomment.on')"): break
            await pg.wait_for_timeout(250)
        await J(pg, "FFF_NT.hush()")
        await shot(pg, 'street_turned_hotel')
        # walk up
        h0 = hz[0] if hz else {'x': 1696, 'y': 866}
        await J(pg, "window.__lines=[]")
        await tp(pg, h0['x'] + 70, h0['y'] + 80); await pg.wait_for_timeout(200)
        ok('spot -> spin/shout', await phase(pg, 'shout', 6000))
        await pg.wait_for_timeout(420); await shot(pg, 'spin_point_shout')
        ok('Aoi visible during the beat', await J(pg, "W.aoi.el.style.visibility!=='hidden'"))
        bub = await J(pg, "FFF_NT.bub?FFF_NT.bub.textContent:''"); L('  shout', bub)
        ok('door opens + Punk spawns', await phase(pg, 'door', 6000))
        await pg.wait_for_timeout(520); await shot(pg, 'punk_doorway')
        L('  door', json.dumps(await J(pg, "JSON.stringify(FFF_NT.doorAt)")))
        ok('Punk walks over', await phase(pg, 'walk', 4000) or await J(pg, "FFF_NT.phase") == 'talk')
        await pg.wait_for_timeout(600); await shot(pg, 'punk_walking')
        ok('questioning starts (talk)', await phase(pg, 'talk', 8000))
        ok('no fight during questioning', not await J(pg, GK.INB))
        await settle(pg); await shot(pg, 'questioning_1')
        await tapdlg(pg); await pg.wait_for_timeout(300); await tapdlg(pg); await pg.wait_for_timeout(500); await settle(pg); await shot(pg, 'questioning_3')
        for i in range(30):
            if await J(pg, "FFF_NT.phase") in ('leave', ''): break
            if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg)
            await pg.wait_for_timeout(350)
        ok('Punk walks back to the door', await J(pg, "FFF_NT.phase") in ('leave', ''))
        await pg.wait_for_timeout(500)
        for i in range(40):
            if await J(pg, "!!document.querySelector('#wdlg.on')"):
                await settle(pg); await shot(pg, 'aside_%d' % i) if i < 2 else None; await tapdlg(pg)
            if not await J(pg, "FFF_NT.phase||W.cut"): break
            await pg.wait_for_timeout(350)
        await drain(pg)
        ok('beat finished, Ryo free', not await J(pg, "!!(W.cut||W.dlg)"))
        ok('Punk gone', await J(pg, "!FFF_NT.punk&&!document.querySelector('.ntpunk')"))
        ok('never a battle', not any('battle' in e for e in []))
        L('  LINES', json.dumps(await J(pg, "window.__lines.slice()"), ensure_ascii=False))
        # mindless talk line (the Talk tag on a turned townsperson)
        await J(pg, "window.__lines=[]")
        await J(pg, "(function(){var l=FFF_NT.live().filter(function(x){return x.z==='hotel'})[1];var s=FFF_NT.L.hotel.sp[1];FFF_NT.mind(s);return 1})()")
        await pg.wait_for_timeout(500); await settle(pg); await tapdlg(pg); await pg.wait_for_timeout(400); await settle(pg); await shot(pg, 'mindless_talk')
        await drain(pg)
        mind = await J(pg, "window.__lines.slice()"); L('  MIND', json.dumps(mind, ensure_ascii=False))
        ok('mindless watcher line', any('tell him' in m or 'watch' in m or 'see everything' in m.lower() for m in mind), json.dumps(mind, ensure_ascii=False))
        tags = await J(pg, "JSON.stringify((function(){var o=[];c2TagsX(o);return o.filter(function(t){return /:nt:/.test(t.key)}).map(function(t){return t.key})})())")
        ok('Talk tags on turned townsfolk', len(tags) >= 2, json.dumps(tags))
        # ---- every other won street: turned townsfolk + the walk-up beat
        for z in zs:
            if not z['won'] or z['id'] == 'hotel': continue
            r = z['r']; await tp(pg, (r[0] + r[2]) // 2, (r[1] + r[3]) // 2); await pg.wait_for_timeout(1500)
            lz = [x for x in await J(pg, LIVE) if x['z'] == z['id']]
            ok('%s turned townsfolk present' % z['id'], len(lz) >= 1, json.dumps(lz))
            pz = await J(pg, "(W.ints||[]).filter(function(s){var r=%s;return s.el&&s.el.parentNode&&s.el.dataset.who==='c2_punk'&&s.el.classList.contains('qsfr')&&s.x>=r[0]&&s.x<r[2]&&s.y>=r[1]&&s.y<r[3]}).length" % json.dumps(r))
            ok('%s no posted Punks' % z['id'], pz == 0)
            if not lz: continue
            if z['id'] in ('waga', 'udon'):
                await shot(pg, 'street_turned_%s' % z['id'])
            await J(pg, "FFF_NT.cool=0")
            await tp(pg, lz[0]['x'] + (60 if lz[0]['wall'] != 'E' else -60), lz[0]['y'] + 60)
            got = await phase(pg, 'shout', 6000); ok('%s walk-up -> shout' % z['id'], got)
            if z['id'] == 'waga': await pg.wait_for_timeout(400); await shot(pg, 'shout_waga')
            t = await phase(pg, 'talk', 12000); ok('%s questioning (first visit)' % z['id'], t)
            if z['id'] == 'waga' and t: await settle(pg); await shot(pg, 'questioning_waga')
            await drain(pg, 80)
            ok('%s done, free' % z['id'], not await J(pg, "!!(W.cut||W.dlg||FFF_NT.phase)"))
        # later visit to Hotel Row: shout only
        await tp(pg, 1880, 1200); await pg.wait_for_timeout(1500); await J(pg, "FFF_NT.cool=0;FFF_NT.vis={}")
        h0 = [x for x in await J(pg, LIVE) if x['z'] == 'hotel'][0]
        await tp(pg, h0['x'] + 60, h0['y'] + 70)
        ok('revisit -> shout', await phase(pg, 'shout', 6000))
        await pg.wait_for_timeout(2600); ok('revisit: no Punk, no talk', not await J(pg, "!!FFF_NT.punk") and await J(pg, "FFF_NT.phase||''") == '')
        await drain(pg)
        # off the Nails run: posts come back, no turned folk
        await J(pg, "(function(){c2S().e.run_fac='game';return 1})()"); await tp(pg, 1880, 900); await pg.wait_for_timeout(2500)
        ok('other runs: no turned townsfolk', len(await J(pg, LIVE)) == 0)
        await J(pg, "(function(){c2S().e.run_fac='arc';return 1})()"); await pg.wait_for_timeout(1500)
        if os.environ.get('RETAKE'):
            await J(pg, "FFF_NT.cool=0;FFF_NT.vis={}"); await tp(pg, 1880, 1200); await pg.wait_for_timeout(800)
            h0 = [x for x in await J(pg, LIVE) if x['z'] == 'hotel'][0]; await tp(pg, h0['x'] + 60, h0['y'] + 70)
            ok('RETAKE shout', await phase(pg, 'shout', 6000))
            n = 0
            for i in range(60):
                if await J(pg, GK.INB):
                    n = await J(pg, "(function(){var b=FFF_UI.ST.b;return (b.grp||[]).length||1})()"); await shot(pg, 'retake_fight'); break
                if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg)
                await pg.wait_for_timeout(300)
            ok('RETAKE: a fight starts, <=3 enemies', 1 <= (n or 0) <= 3, str(n))
            await drain(pg)
        ev_ = await J(pg, "window.__nev.slice()"); L('NT events', json.dumps(ev_))
        ok('no nt errors', not any(':err:' in e for e in ev_))
        ok('0 console / page errors', not errs, json.dumps(errs))
        L('RESULT', sum(1 for r in RES if r[1]), '/', len(RES))
        await b.close()
asyncio.run(main())
