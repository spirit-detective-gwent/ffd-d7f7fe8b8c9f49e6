#!/workspace/pwenv/bin/python3
"""ryobounce capture: idle Ryo turn, P2_STAND.hopPlay(), burst of full-page frames timestamped from the hop start. usage: cap_hop.py <tree> <outdir> [n]"""
import sys, os, json, asyncio
sys.argv_save = list(sys.argv)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_bounce.py')).read().split('VIDEO =')[0])
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    N = int(sys.argv[3]) if len(sys.argv) > 3 else 14
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=int(os.environ.get('DSF','1')))
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: print('PAGEERR', e))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        assert await start_battle(pg, 'ryo'); await pg.wait_for_timeout(1200)
        await ev(pg, "P2_STAND.poke()")
        for k in range(N):
            if k == 0:
                t0 = await pg.evaluate("(function(){var t=performance.now();P2_STAND.hopPlay();return t})()")
            await pg.screenshot(path=str(OUT / ('f%02d.png' % k)), clip={'x': 115, 'y': 400, 'width': 160, 'height': 150})
            print(k, round(await pg.evaluate("performance.now()") - t0))
        await b.close()
asyncio.run(main())
