#!/workspace/pwenv/bin/python3
"""bake.py <outdir> [who=ryo,aoi] [of=all|uniform|key,key] [jobs=walk,jog,...] : headless Chromium on a free port, writes <who>_<job>.webp
(school uniform) and of_<who>_<key>_<job>.webp (outfits) in the game's file names. Code-painted only."""
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
def arg(n, d): return next((a.split('=', 1)[1] for a in sys.argv[2:] if a.startswith(n + '=')), d)
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(HERE)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []; n = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/ryoaoi/bake.html'); await pg.wait_for_function('window.READY')
        if arg('sway', '') == '0': await pg.evaluate('window.SWAY_OFF=1')
        if arg('sidewalk', '') == '0': await pg.evaluate('window.SIDE_OFF=1')
        if arg('serious', '') == '0': await pg.evaluate('window.SERIOUS_OFF=1')
        if arg('foottrim', ''): await pg.evaluate('t=>{window.FOOT_TRIM=t}', float(arg('foottrim', '')))
        if arg('mark', ''): await pg.evaluate('window.MARK=1')
        L = await pg.evaluate('LIST()'); ofs = arg('of', 'all'); ofs = [''] + L['wardrobe'] if ofs == 'all' else [('' if o == 'uniform' else o) for o in ofs.split(',')]
        jobs = arg('jobs', ','.join(L['jobs'])).split(',')
        for who in arg('who', 'ryo,aoi').split(','):
            for of in ofs:
                for j in jobs:
                    if who == 'aoi' and j in ('cin', 'sitwrap'): continue
                    d = await pg.evaluate('a=>bake(a[0],a[1],a[2])', [who.upper(), of, j])
                    nm = (f'of_{who}_{of}_{j}' if of else f'{who}_{j}') + '.webp'; open(os.path.join(out, nm), 'wb').write(base64.b64decode(d.split(',')[1])); n += 1
        if arg('anchors', ''): import json; open(arg('anchors', ''), 'w').write(json.dumps(await pg.evaluate('window.SOLOJ||{}')))
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs[:5]); sys.exit(1)
    print('baked', n, '->', out)
asyncio.run(main())
