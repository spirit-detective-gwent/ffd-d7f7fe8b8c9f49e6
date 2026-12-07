#!/workspace/pwenv/bin/python3
# bake.py outdir [keys] [SK=1.2 FK=0.96]: serves this folder on a free port, paints Ota's sheets with ota.js in headless Chromium (bake.html)
# and writes <outdir>/<name>.webp (names in OUT below: the same file names the old sheets used, so nothing old stays in world/).
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = {'walk': 'ota_walk', 'run': 'ota_run', 'idle': 'ota_idle', 'sit': 'ota_sit', 'map': 'ota_map', 'fig': 'ota_fig', 'rest': 'ota_bed_rest', 'drain': 'ota_bed_drain', 'dead': 'ota_bed_dead'}
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    only = [k for k in sys.argv[2].split(',') if k] if len(sys.argv) > 2 else None
    SK = float(os.environ.get('SK', '1.2')); FK = float(os.environ.get('FK', '0.96'))
    srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.add_init_script(f'window.SK={SK};window.FK={FK};')
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for k, name in OUT.items():
            if only and k not in only: continue
            d = await pg.evaluate('k=>bake(k)', k); open(os.path.join(out, name + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', k, '->', name)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
