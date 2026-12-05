import asyncio, json, sys, time
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); from srv import serve
sys.path.insert(0, '/workspace/ch1build/run'); import speed
from playwright.async_api import async_playwright
ROOT = sys.argv[1]; OUT = sys.argv[2]
async def main():
    port = serve(ROOT); errs = []; cons = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        if speed.F != 1: await ctx.add_init_script(speed.SHIM)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: cons.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=120000); await pg.wait_for_timeout(int(9000 / speed.F))
        info = await pg.evaluate("({build: window.FFF_BUILD || null, title: document.title, w: innerWidth, h: innerHeight})")
        await pg.screenshot(path=OUT + '/title.png')
        c = await pg.evaluate("(function(){var b=[...document.querySelectorAll('button,a,div,span')].find(function(e){return e.textContent.trim()==='Credits'&&e.offsetParent!==null}); if(!b) return null; var q=b.getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2]})()")
        if c: await pg.touchscreen.tap(*c); await pg.wait_for_timeout(int(1500 / speed.F))
        cred = await pg.evaluate("(function(){var s=document.getElementById('credits'); if(!s) return null; var li=[...s.querySelectorAll('li')].find(function(l){return /fg_ryo/.test(l.innerHTML)}); if(li) li.scrollIntoView({block:'center'}); return li?li.textContent:null})()")
        await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/credits.png')
        data = await pg.evaluate("""(function(){var r={}; try{var c=FFF_S2ARC.FIGHT_CAST.ryo; r.kaze={full:c.full, mv:c.mv};}catch(e){r.kaze='ERR '+e}
          try{r.kid=C2SQ.sq_c3_kid.offer.map(function(l){return l[1]})}catch(e){r.kid='ERR '+e}
          r.body=document.body.innerText.match(/fox ?fire|foxfire|fire fist/ig)||[]; return r})()""")
        html = await pg.content()
        import re
        hits = sorted(set(m.group(0) for m in re.finditer(r'(?i)fox ?fire fist|foxfire clash|fox spirit kaze|two foxes|nine-tail barrage|fox-fire spirit|foxes are real|children of fox', html)))
        print('BOOT', json.dumps(info)); print('CREDIT', cred); print('DATA', json.dumps(data, ensure_ascii=False)); print('DOM_HITS', hits)
        print('PAGEERRORS', errs); print('CONSOLE_ERRORS', cons)
        await b.close()
asyncio.run(main())
