#!/workspace/pwenv/bin/python3
"""nailsdemo/cap.py OUTDIR [MODE] : capture the Ch2 Nails turn-in scene (Sabu + the Alley Cat lesson) in the Ginko arcade, 390x844, hi tier,
on a virtual clock (30 fps; rec.py's VCLK) so timing (slow motion, hit-stop) is real. MODE probe = a few stills; clip = every frame f%04d.png + log.json.
Dialogue lines are held on screen ~1.4 s + 45 ms/char, then Next is tapped. TREE env = the tree to serve (default: this worktree). PATH env = balanced|fierce|strategic."""
import asyncio, os, sys, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent; os.environ.setdefault('TREE', str(HERE.parent.parent))
sys.path.insert(0, str(HERE)); import lib_ch2 as m
from playwright.async_api import async_playwright
OUT = sys.argv[1]; MODE = sys.argv[2] if len(sys.argv) > 2 else 'probe'; os.makedirs(OUT, exist_ok=True)
m.PORT = int(os.environ.get('PORT', '8987')); FPS = 30.0; PATHK = os.environ.get('PATHK', 'balanced'); MAXS = float(os.environ.get('MAXS', '150'))
VCLK = re.search(r'VCLK = r"""(.*?)"""', open(HERE / 'vclk.js.txt').read(), re.S).group(1)
ev, skipall, HUSH = m.ev, m.skipall, m.HUSH
NEXT = "(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /^(Next|OK|Continue|Take|Got|Nice)/.test((x.textContent||'').trim())&&x.offsetParent!==null})[0];if(b){b.click();return (b.textContent||'').trim()}var d=document.getElementById('wdlg');if(d&&d.classList.contains('on')){d.click();return 'dlg'}return null})()"
DLG = "(function(){var d=document.getElementById('wdlg');if(d&&d.classList.contains('on'))return (d.innerText||'').replace(/\\s+/g,' ').trim().slice(0,200);var c=document.getElementById('wnmove');if(c&&c.classList.contains('on'))return 'CARD:'+(c.innerText||'').replace(/\\s+/g,' ').trim().slice(0,80);return ''})()"
async def boot(p, errs):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    await ctx.add_init_script(VCLK); await ctx.add_init_script("window.FFF_TIER_FORCE='hi'")
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    pg.on('console', lambda mm: mm.type == 'error' and errs.append('console:' + mm.text[:200]))
    html = m.body()
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{m.PORT}/index.html', timeout=120000); await pg.wait_for_timeout(2800)
    await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1600); await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await ev(pg, HUSH)
    await ev(pg, """(function(){ var path='%s'; SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=path; SAVE.bond.lock=1; try{STORY.ensure(SAVE)}catch(e){}
      var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; st.e.run_fac='arc'; st.e.n13='paid'; st.e.n13r='bat';
      st.q=st.q||{}; ['cq2_locks','cq2_arrive'].forEach(function(q){st.q[q]=9}); SAVE.gsk=SAVE.gsk||{}; delete SAVE.gsk.alley; if(SAVE.act!=='ryo')try{switchChar('ryo')}catch(e){}
      try{c2QSync();save()}catch(e){} return 1; })()""" % PATHK)
    return b, pg
async def main():
    async with async_playwright() as p:
        srv = m.serve(m.PORT, os.environ['TREE']); errs = []
        b, pg = await boot(p, errs)
        await ev(pg, "(function(){var _e=ev;window.__all=[];ev=function(s){try{if(/13u|td3|ac2|amb2|spv:begin/.test(s))window.__all.push([Math.round(performance.now()),String(s)])}catch(e){};return _e.apply(this,arguments)};return 1})()")
        await ev(pg, "(function(){window.__au=[];var U=root.AUDIO,p0=U.play,d0=U.duckK;U.play=function(n,o){try{window.__au.push([Math.round(performance.now()),'play',n,(o&&o.gain)||1])}catch(e){};return p0.apply(this,arguments)};if(d0)U.duckK=function(k,s,mm){try{window.__au.push([Math.round(performance.now()),'duckK',k])}catch(e){};return d0.apply(this,arguments)};return 1})()")
        await ev(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        r = await ev(pg, "(function(){try{W.n13arc='paid';c2Enter('arcade');return 'ok'}catch(e){return 'err '+e.message}})()"); print('enter', r, flush=True)
        await pg.wait_for_timeout(200)
        await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS
        n = 0; seq = []; prev = ''; stable = 0; hold = None; SKIP = int(os.environ.get('SKIPF', '0'))
        def core(t): return re.split(r' (Next|OK|Nice)', t)[0]
        while n < FPS * MAXS:
            await pg.evaluate("window.__vadv(%f)" % dt)
            d = await ev(pg, DLG); c = core(d) if d else ''
            if (MODE == 'clip' and n >= SKIP) or n % 15 == 0: await pg.screenshot(path=f'{OUT}/f{n:04d}.png')
            seq.append({'f': n, 'dlg': d, 'vt': await pg.evaluate('performance.now()')})
            if c:
                if c != prev: stable = 0; prev = c
                else: stable += 1
                if stable == 3 and hold is None: hold = int(FPS * (3.2 if c.startswith('CARD') else (0.9 + 0.032 * len(c))))
                if hold is not None:
                    hold -= 1
                    if hold <= 0: seq[-1]['next'] = await ev(pg, NEXT); hold = None; stable = -99
            else: prev = ''; stable = 0; hold = None
            if n == int(os.environ.get('PROBEF', '-1')): print('PROBE', await ev(pg, os.environ['PROBEJS']), flush=True)
            n += 1
            stt = await ev(pg, "(function(){try{return c2S().e.n13}catch(e){return null}})()")
            if stt == 'turn' and not d:
                for i in range(int(FPS * 1.5)):
                    await pg.evaluate("window.__vadv(%f)" % dt)
                    if MODE == 'clip': await pg.screenshot(path=f'{OUT}/f{n:04d}.png')
                    n += 1
                break
        log = await ev(pg, "JSON.stringify(window.__all)"); au = await ev(pg, "JSON.stringify(window.__au||[])")
        json.dump({'frames': n, 'seq': seq, 'log': json.loads(log), 'au': json.loads(au), 'errors': errs}, open(f'{OUT}/log.json', 'w'), indent=1)
        print('frames', n, 'errs', errs[:6]); await b.close()
asyncio.run(main())
