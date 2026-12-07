#!/workspace/pwenv/bin/python3
# gwtower bake: serves this folder on a free port, paints the Tower staff sheets with gw_rig.js in headless Chromium (bake.html),
# writes tools/gwtower/art/gw_<who>_<key>.webp. Usage: bake.py [outdir|-] [HAND,CHAN,PORT,TSUGE] [only,keys]
import asyncio, sys, os, base64, socket, threading, http.server, functools, json
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'run', 'idle', 'hurt', 'kn', 'map', 'fig', 'fig_hurt', 'lie']
PRE = {'HAND': 'gw_hand_', 'CHAN': 'gw_chan_', 'PORT': 'gw_port_', 'TSUGE': 'gw_tsuge_'}
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != '-' else os.path.join(HERE, '..', 'art')
    who = sys.argv[2].split(',') if len(sys.argv) > 2 else list(PRE)
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for v in who:
            print(v, 'calib', json.dumps(await pg.evaluate('v=>calib(v)', v)), flush=True)
            for k in KEYS:
                if only and k not in only: continue
                d = await pg.evaluate('a=>bake(a[0],a[1])', [v, k])
                open(os.path.join(out, PRE[v] + k + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1]))
            print('baked', v, flush=True)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
