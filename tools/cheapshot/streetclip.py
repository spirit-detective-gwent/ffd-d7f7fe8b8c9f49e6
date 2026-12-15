#!/workspace/pwenv/bin/python3
"""streetclip.py OUTDIR WHO TAG : review clip capture of the Alley Cat on a real man in a real Ch2 stealth street, on the virtual clock (rec.py's VCLK),
high tier forced, 390x844. Enters the street the real way (as streets.py), puts the hero behind the first unaware man, records PRE s of the street
(env PRE, 2), runs opnTD, records until TAIL s after the move ends (env TAIL, 2). Writes OUTDIR/f%04d.png + log.json (bbs like rec.py)."""
import asyncio, os, sys, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent; TREE = str(HERE.parent.parent); os.environ['TREE'] = TREE
OUT, WHO, TAG = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT, exist_ok=True)
FPS = 30.0; PRE = float(os.environ.get('PRE', '2')); TAIL = float(os.environ.get('TAIL', '2'))
VCLK = re.search(r'VCLK = r"""(.*?)"""', open(HERE / 'rec.py').read(), re.S).group(1)
sys.argv = [sys.argv[0], OUT]; sys.path.insert(0, str(HERE / 'alleyfix'))
st = open(HERE / 'streets.py').read(); G2 = {'__file__': str(HERE / 'streets.py'), '__name__': 'sc'}
exec(compile(st.split('async def one(')[0], 'streets.py', 'exec'), G2)
m, ev, skipall, HUSH, area, until, PUT, NEXT, PICK = (G2[k] for k in ('m', 'ev', 'skipall', 'HUSH', 'area', 'until', 'PUT', 'NEXT', 'PICK'))
_launch_ctx = None
async def boot(p, errs):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    await ctx.add_init_script(VCLK); await ctx.add_init_script("window.FFF_TIER_FORCE='hi'")
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    html = m.body()
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{m.PORT}/index.html', timeout=120000); await pg.wait_for_timeout(2800)
    await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1600); await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await ev(pg, HUSH)
    await ev(pg, """(function(){ var path='balanced'; SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=path; SAVE.bond.lock=1; try{STORY.ensure(SAVE)}catch(e){}
      var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; st.q=st.q||{}; st.q.cq2_locks=0; st.qa='cq2_locks'; try{c2QSync();save()}catch(e){} return 1; })()""")
    return b, pg
BB = "(function(){var c=document.querySelector('#world canvas.td3');if(!c)return null;var r=c.getBoundingClientRect();var P=window.FFF_SPV&&FFF_SPV.cur(),m=/scaleX\\(-1\\)|matrix\\(-1/.test(getComputedStyle(c).transform+c.style.transform),fp=null;if(P&&P.fcPt){var x=P.fcPt[0]/c.width*r.width;fp=[m?r.right-x:r.x+x,r.y+P.fcPt[1]/c.height*r.height];P.fcPt=null;}return [r.x,r.y,r.width,r.height,(P&&P.mood)||'',fp]})()"
async def main():
    async with G2['G']['async_playwright']() as p:
        srv = m.serve(m.PORT, TREE); errs = []
        b, pg = await boot(p, errs)
        kind, sid = TAG.split(':'); A = area(kind, sid); ns = 'FFF_WST' if kind == 'waga' else A['NS']
        await ev(pg, "(function(){var _e=ev;window.__all=[];ev=function(s){try{if(/td3|ac2|spv:begin|amb2/.test(s))window.__all.push([performance.now(),String(s)])}catch(e){};return _e.apply(this,arguments)};return 1})()")
        await ev(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, A['st']); await pg.wait_for_timeout(2500); await skipall(pg, 5); await ev(pg, HUSH)
        gate = await ev(pg, "(function(){var N=%s;var g=N.STREET?N.STREET.gate:(window.FFF_WST&&FFF_WST.STREET.gate);return g?g.at:null})()" % ns)
        spot = await ev(pg, "(function(){var N=%s;var g=(N.STREET||{}).gate;var s=(INT.c2_town.spots||[]).filter(function(s){return /gate/.test(s.id)&&g&&s.at&&s.at[0]===g.at[0]&&s.at[1]===g.at[1]})[0];return s?s.id:null})()" % ns)
        await ev(pg, PUT + "(%d,%d)" % (gate[0], gate[1] + 30)); await pg.wait_for_timeout(600); await ev(pg, HUSH)
        await ev(pg, "String(c2ActC('town','%s'))" % spot)
        rd = await until(pg, "(%s).ready()" % ns, 45000)
        for i in range(8): await ev(pg, NEXT); await skipall(pg, 1); await pg.wait_for_timeout(250)
        await ev(pg, HUSH); await pg.wait_for_timeout(600)
        BACK = float(os.environ.get('BACK', '120'))
        pk = await ev(pg, PICK.replace("window.__all=[];", "").replace("34*Math.cos(fa)", "%g*Math.cos(fa)" % BACK).replace("34*Math.sin(fa)", "%g*Math.sin(fa)" % BACK) % (ns, WHO)); print(TAG, WHO, 'ready', rd, pk, flush=True)
        await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS; n = 0; bbs = []
        WALK = "(function(){var q=window.__Q,s=q.s,fa=q.fa||0;W.busy=false;W.cool=0;walkTo(s.x-30*Math.cos(fa),s.y-30*Math.sin(fa)+1,true,false);return 1})()"
        auto = False
        for i in range(int(FPS * PRE)):
            await pg.screenshot(path=f'{OUT}/f{n:04d}.png'); bbs.append(await ev(pg, BB)); n += 1
            if i == int(FPS * float(os.environ.get('WALKAT', '1.2'))): await ev(pg, WALK)
            if os.environ.get('PROBE') and i % 15 == 0: print('PROBE', i, await ev(pg, "(function(){var e=W.ryo.el,cs=getComputedStyle(e),r=e.getBoundingClientRect(),o=[];for(var p=e;p&&p!==document.body;p=p.parentElement){var c=getComputedStyle(p);if(c.opacity!=='1'||c.visibility!=='visible'||c.display==='none'||c.filter!=='none')o.push((p.id||p.className)+':'+c.opacity+'/'+c.visibility+'/'+c.display+'/'+c.filter)}return JSON.stringify({r:[r.x|0,r.y|0,r.width|0,r.height|0],o:o,cls:e.className,html:e.outerHTML.slice(0,300)})})()"))
            await pg.evaluate("window.__vadv(%f)" % dt)
            if await ev(pg, "!!document.querySelector('#world canvas.td3')"): auto = True; break
        if not auto: await ev(pg, "W.busy=false;W.cool=0;opnTD(window.__Q);1")
        print('auto strike', auto, 'at frame', n); gone = None
        for i in range(int(FPS * 10)):
            await pg.evaluate("window.__vadv(%f)" % dt); await pg.screenshot(path=f'{OUT}/f{n:04d}.png'); n += 1
            bb = await ev(pg, BB); bbs.append(bb)
            if bb is None and gone is None and i > 5: gone = i
            if gone is not None and i - gone > FPS * TAIL: break
        lg = await ev(pg, "JSON.stringify(window.__all)")
        json.dump({'bbs': bbs, 'frames': n, 'fps': FPS, 'pre': int(FPS * PRE), 'pick': pk, 'log': json.loads(lg), 'errors': errs}, open(f'{OUT}/log.json', 'w'), indent=1)
        print('frames', n, 'errs', errs[:6]); await b.close()
asyncio.run(main())
