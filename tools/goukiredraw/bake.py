#!/workspace/pwenv/bin/python3
# bake.py outdir [keys]: serves tools/ on a free port, paints Gouki's sheets with ../ryoaoi/ra.js + gouki.js in headless Chromium (bake.html)
# and writes <outdir>/<name>.webp (names in OUT below: the same file names the old sheets used, so nothing old stays in world/).
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = {'walk': 'gouki_walk', 'cw': 'gouki_cw', 'run': 'gouki_run', 'hurt': 'gouki_hurt', 'kn': 'gouki_kn', 'map': 'gouki_map', 'lie': 'gouki_lie'}
OUT_OLD = {'walk': 's_boy_walk', 'idle': 's_boy_idle', 'map': 's_boy_map', 'hc_walk': 'hc_sota_walk', 'hc_idle': 'hc_sota_idle', 'hc_map': 'hc_sota_map', 'fig': 'hc_sota_fig',
       'smile': 's_boy_smile', 'hurt': 's_boy_hurt', 'kn': 's_boy_kn', 'lie': 's_boy_lie', 'gf': 's_boy_gf', 'cuhd_raw': 'raw_s_boy_cuhd', 'piano_raw': 'raw_sota_piano', 'boysit': 'boy_sit', 'lshpsit': 'lshp_boy_sit', 'dlsit_raw': 'raw_dl_boy_sit', 'dlsitf_raw': 'raw_dl_boy_sitf'}
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(HERE)); h.log_message = lambda *a: None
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
        await pg.goto(f'http://127.0.0.1:{port}/goukiredraw/bake.html'); await pg.wait_for_function('window.READY')
        for k, name in OUT.items():
            if only and k not in only: continue
            d = await pg.evaluate('k=>bake(k)', k); open(os.path.join(out, name + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', k, '->', name)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
