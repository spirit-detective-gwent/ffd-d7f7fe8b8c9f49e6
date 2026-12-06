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
        await J(pg, "(function(){var S=c2S(),e=S.e;S.e.c2lMap=1;S.e.roam=1;S.e.called=1;e.run_fac='arc';e.seal_sento=e.sealIn_sento=e.seal_depot=e.sealIn_depot=1;e.tk={reg:0,w_br:1,w_mi:1,w_qy:1,w_ap:1,w_ch:1,w_es:1,w_ne:1,hSt:1,ySt:1,dep:'ap',syn:'ne',r_br:1,r_mi:1,r_qy:1,r_ap:1};['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_nq_west','cq2_nq_cold','cq2_nq_paint','cq2_nq_door','cq2_s2_waga','cq2_tk_dep','cq2_tk_syn'].forEach(function(q){S.q[q]=9});save();return 1})()")
        ok('tk module present', await J(pg, "!!window.FFF_TKQ"))
        for zid, xy in [('tk_br', (3640, 3540)), ('tk_mi', (4480, 3380)), ('tk_qy', (3960, 3740)), ('tk_ap', (4540, 3740)), ('tk_ch', (1900, 1760)), ('tk_es', (3610, 2300)), ('tk_ne', (4400, 1780))]:
            await tp(pg, xy[0], xy[1]); await pg.wait_for_timeout(2600)
            lz = [x for x in await J(pg, LIVE) if x['z'] == zid]
            ok('%s turned townsfolk' % zid, len(lz) >= 1, json.dumps(lz))
            if zid in ('tk_br', 'tk_mi', 'tk_qy', 'tk_ap'):
                ok('%s the existing vendor found + turned' % zid, any(x['vend'] for x in lz))
                dup = await J(pg, "(W.ints||[]).filter(function(s){return s.el&&s.el.parentNode&&s.el.classList.contains('tk')&&s.el.classList.contains('c2npc')&&!s.el.classList.contains('ntw')&&!s.el.classList.contains('tkbike')&&Math.hypot(s.x-%d,s.y-%d)<400}).length" % xy)
                ok('%s no unturned tk vendor left' % zid, dup == 0, str(dup))
            pz = await J(pg, "(W.ints||[]).filter(function(s){return s.el&&s.el.parentNode&&s.el.dataset.who==='c2_punk'&&!s.el.classList.contains('ntpunk')&&Math.hypot(s.x-%d,s.y-%d)<300}).length" % xy)
            pd = await J(pg, "JSON.stringify((W.ints||[]).filter(function(s){return s.el&&s.el.parentNode&&s.el.dataset.who==='c2_punk'&&!s.el.classList.contains('ntpunk')&&Math.hypot(s.x-%d,s.y-%d)<300}).map(function(s){return [s.x|0,s.y|0,s.el.className,s.el.dataset.npc||'']}))" % xy)
            ok('%s no idle Punk crew' % zid, pz == 0, str(pz) + ' ' + json.dumps(pd))
            if zid in ('tk_mi', 'tk_br'):
                for i in range(20):
                    if not await J(pg, "!!document.querySelector('#wcomment.on')"): break
                    await pg.wait_for_timeout(250)
                await J(pg, "FFF_NT.hush()"); await shot(pg, 'tk_turned_' + zid)
            if lz:
                await J(pg, "FFF_NT.cool=0")
                await tp(pg, lz[0]['x'] + (60 if lz[0]['wall'] != 'E' else -60), lz[0]['y'] + 60)
                ok('%s walk-up -> beat' % zid, await phase(pg, 'shout', 6000))
                await drain(pg, 80)
                ok('%s done' % zid, not await J(pg, "!!(W.cut||W.dlg||FFF_NT.phase)"))
        ev_ = await J(pg, "window.__nev.slice()"); L('NT events', json.dumps(ev_))
        ok('no nt errors', not any(':err:' in e for e in ev_))
        ok('0 console / page errors', not errs, json.dumps(errs))
        L('RESULT', sum(1 for r in RES if r[1]), '/', len(RES))
        await b.close()
asyncio.run(main())
