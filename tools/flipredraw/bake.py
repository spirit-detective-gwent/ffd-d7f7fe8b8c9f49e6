#!/workspace/pwenv/bin/python3
# bake.py [outdir] [only,keys] : serves this folder on a free port, paints every sheet with flip.js in headless
# Chromium (bake.html) and writes <outdir>/n13flipR_<key>.webp. Default outdir: ../../world
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down']
CLIPS = ['clip_punch', 'clip_flare', 'clip_rag']
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for k in KEYS:
            if only and k not in only: continue
            d = await pg.evaluate('k=>bake(k)', k); open(os.path.join(out, f'n13flipR_{k}.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', k)
        for k in CLIPS:
            if only and k not in only: continue
            d = await pg.evaluate('k=>bakeClip(k)', k); open(os.path.join(out, f'n13flipR_{k}.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', k)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
