#!/workspace/pwenv/bin/python3
import asyncio, json, os, sys
sys.path.insert(0, '/workspace/ch2-arrival/tools/ch2arr'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SITE = os.environ['SITE']
import lib2 as L2
from lib2 import *
import h as HH, xform
async def main():
    import rsrv; port = rsrv.serve(SITE)
    async with async_playwright() as p:
        if os.environ.get('ENGINE') == 'webkit':
            b = await p.webkit.launch(); dev = dict(p.devices['iPhone 15']); dev.pop('default_browser_type', None); dev['device_scale_factor'] = 1; ctx = await b.new_context(**dev)
        else:
            b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); pg.on('console', lambda m: print('C', m.text[:200]))
        html = xform.xform(HH.body(os.path.join(SITE, 'index.html')))
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(2500)
        await pg.evaluate(os.environ.get('JS1', '0'))
        for i in range(int(os.environ.get('N', '10'))):
            await pg.wait_for_timeout(int(os.environ.get('DT', '700')))
            print(await pg.evaluate(os.environ['JS2']))
        await b.close()
asyncio.run(main())
