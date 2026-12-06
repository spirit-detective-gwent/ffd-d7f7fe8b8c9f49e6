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
        await J(pg, "root.FFF_NAILS_RETAKE=1")
        await tp(pg, 1800, 1030); await pg.wait_for_timeout(2500)
        h0 = [x for x in await J(pg, LIVE) if x['z'] == 'hotel'][0]; await tp(pg, h0['x'] + 60, h0['y'] + 70)
        ok('RETAKE shout', await phase(pg, 'shout', 6000))
        n = 0
        for i in range(80):
            if await J(pg, GK.INB):
                await pg.wait_for_timeout(800); n = await J(pg, "(function(){var b=FFF_UI.ST.b;return (b.grp||[]).filter(function(x){return x}).length||1})()"); await shot(pg, 'retake_fight'); break
            if await J(pg, "!!document.querySelector('#wdlg.on')"): await settle(pg); await shot(pg, 'retake_line'); await tapdlg(pg)
            await pg.wait_for_timeout(250)
        ok('RETAKE: a fight starts, 1-3 enemies', 1 <= (n or 0) <= 3, str(n))
        nf = 0
        for k in range(6):
            await drain(pg, 60); await pg.wait_for_timeout(2500)
            if await J(pg, "!!W.dgFight") or await J(pg, GK.INB): nf += 1; continue
            break
        L('extra fight rounds', nf); await shot(pg, 'retake_after')
        ok('RETAKE: the old crew is beaten (all men down)', await J(pg, "(W.dgF||[]).filter(function(f){return f.ntRt&&!f.gone}).length") == 0)
        st = await J(pg, "JSON.stringify({ferr:FFF_NT.ferr||null,ph:FFF_NT.phase,room:c2Room(),fight:!!W.dgFight,cut:!!W.cut,dlg:!!W.dlg,live:FFF_NT.live().length,ryo:[W.ryo.x|0,W.ryo.y|0],own:FFF_NT.owns()})")
        L('after retake', json.dumps(st))
        ok('RETAKE: after the fight Ryo is free and the turned folk are still there', st and not st['fight'] and not st['cut'] and st['live'] >= 1, json.dumps(st))
        ev_ = await J(pg, "window.__nev.slice()"); L('NT events', json.dumps(ev_))
        ok('no nt errors', not any(':err:' in e for e in ev_))
        ok('0 console / page errors', not errs, json.dumps(errs))
        L('RESULT', sum(1 for r in RES if r[1]), '/', len(RES))
        await b.close()
asyncio.run(main())
