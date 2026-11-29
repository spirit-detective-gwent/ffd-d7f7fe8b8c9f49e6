"""t777u: gap from the lookout-corner banner (the quest's completion banner) to the udon shop being usable. usage: timing_gap.py INDEX [label]"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
SETUP2 = SETUP.replace("st.e.n13='done'", "st.e.n13='look'").replace("st.e.nq={udon:1,udonFin:1,won:{udon:1}}", "st.e.nq={}")
SAMPLER = """(function(){var t0=performance.now();window.__T={};window.__t0=t0;var FREE=function(){return !W.cut&&!W.dlg&&!(W.scr|0)&&!document.getElementById('nqsting')&&!(document.getElementById('wdlg')||{className:''}).className.match(/(^| )on( |$)/)};
 var e0=ev;ev=function(k){try{if(/^world:nq:(udon|sting)/.test(k)&&window.__T[k]==null)window.__T[k]=Math.round(performance.now()-t0)}catch(e){}return e0.apply(this,arguments)};
 window.__FREE=FREE;return 1})()"""
async def main():
    index, label = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else '')
    index, port = serve(index); mode = os.environ.get('TAPS', '1')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        for run in range(int(os.environ.get('RUNS', '1'))):
            g = G(index, port); await g.start(b)
            await g.ev("(function(){var st=c2S();st.e=st.e||{};st.e.run_fac='arc';st.e.n13='look';st.e.nq={};st.e.n13corner='bat';try{c2QSync();save()}catch(e){}})()")
            await g.ev("(function(){c2Go('town',[950,3300,0]);try{c2Pop()}catch(e){}W.ryo.x=1000;W.ryo.y=3250;place(W.ryo,0);W.aoi.x=960;W.aoi.y=3280;place(W.aoi,0);camera(true)})()"); await g.wait(1500); await g.ev(HUSH)
            await g.ev(SAMPLER); await g.ev("window.__T.lookfin=Math.round(performance.now()-window.__t0);(W.dgF||[]).forEach(function(f){if(f.s&&f.s.el)f.s.el.remove()});W.dgF=[];W.dgFight=null;FFF_13U.lookFin();W.dgFight=null")
            t = 0
            while t < 60000:
                await g.ev('W.dgFight=null'); T = await g.ev("window.__T")
                if T.get('world:nq:udon:fin'): break
                if mode == '1':
                    c = await g.pg.evaluate(NX)
                    if c: await g.pg.touchscreen.tap(*c)
                await g.wait(100 if mode == '1' else 300); t += 300 if mode != '1' else 100
            T = await g.ev("window.__T"); print(label, 'RUN', run, 'taps' if mode == '1' else 'no-taps', json.dumps(T, sort_keys=True)); await g.ctx.close()
        await b.close()
asyncio.run(main())
