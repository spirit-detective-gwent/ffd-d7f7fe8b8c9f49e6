"""shrine payoff: survivors stand at the shrine and speak; none saved = Ryo's darker beat. usage: shrine.py ROOT OUT SAVED(csv or none)"""
import sys, os, json, asyncio
sys.path.insert(0, '/workspace/ch1build/run'); sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy'); sys.path.insert(0, '/workspace/ch1build/run/pt'); sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from kb_h import open_game
from h import ev
import lib as GK
from playwright.async_api import async_playwright
ROOT, OUT, SV = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT, exist_ok=True)
saved = [] if SV == 'none' else SV.split(',')
async def main():
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, ROOT, mobile=True, dsf=1, errs=errs)
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        await ev(pg, GK.CH1)
        r = await ev(pg, "(function(){SAVE.gkBC={p:'fierce',saved:%s,dead:['tut1','tut2','tut3'].filter(function(k){return %s.indexOf(k)<0}),ng:SAVE.ngp|0};SAVE.gkSaved=SAVE.gkBC.saved;save();sotaShrineSet();window.__L=sotaShrineLines();var T=function(l){return typeof l[1]==='string'?l[1]:''};window.__chk={once_slow:window.__L.filter(function(l){return /too slow for them/.test(T(l))}).length,once_up:window.__L.filter(function(l){return /ones up there/.test(T(l))}).length,gkbc:window.__L.filter(function(l){return /came back for us|Twice now|Once wasn|got them out once/.test(T(l))}).length,fn_look:window.__L.filter(function(l){return l[0]==='@fn'&&/gkEndLook/.test(String(l[1]))}).length};window.__done=0;scene(null,window.__L,function(){window.__done=1});return JSON.stringify({chk:window.__chk,n:window.__L.length,cast:W.sotaCast.map(function(s){return s.who}),L:window.__L.filter(function(l){return typeof l[1]==='string'}).map(function(l){return l[0]+': '+l[1]}).slice(0,12)})})()" % (json.dumps(saved), json.dumps(saved)))
        print(r)
        want = 'ryo' if not saved else saved[0]
        for i in range(30):
            await pg.wait_for_timeout(700)
            t = await pg.evaluate("(()=>{var d=document.querySelector('#wdlg.on');return d?d.innerText.slice(0,160):''})()")
            if ('Once wasn' in t) or ('Twice now' in t) or ('came back for us' in t):
                await pg.wait_for_timeout(1800); await pg.screenshot(path=OUT + '/shrine_%s.png' % (SV.replace(',', '_'))); print('SHOT', t.replace('\n', ' | ')); break
            c = await pg.evaluate(GK.TAPS)
            if c: await pg.touchscreen.tap(c[0], c[1])
        print('ERRS', errs[:4]); await b.close()
asyncio.run(main())
