#!/workspace/pwenv/bin/python3
# bake.py [outdir] [only,keys] [looks] : serves this folder on a free port, paints every sheet with suits.js in headless Chromium
# (bake.html) and writes <outdir>/c2_suitN1_<key>.webp (look A, the Suit) and c2_suitN2_<key>.webp (look B, the Runner);
# the act sheet goes to c2x_act_suitN1 / c2x_act_suitN2. Default outdir: ../../world
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'act', 'clip_hook', 'clip_shell']
LOOKS = {'suit': 'N1', 'runner': 'N2', 'bouncer': 'bouncerN', 'dealer': 'ck_dealerN'}
SUITS = ('suit', 'runner')   # only the Suit looks have an act sheet and battle clips
def name(look, k):
    if look not in SUITS: return f'{LOOKS[look]}_{k}'
    return f'c2x_act_suit{LOOKS[look]}' if k == 'act' else f'c2_suit{LOOKS[look]}_{k}'
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
    looks = sys.argv[3].split(',') if len(sys.argv) > 3 else list(LOOKS)
    srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for lk in looks:
            for k in KEYS:
                if only and k not in only: continue
                if lk not in SUITS and (k == 'act' or k.startswith('clip_')): continue
                d = await pg.evaluate('a=>bake(a[0],a[1])', [lk, k]); open(os.path.join(out, name(lk, k) + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', name(lk, k))
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
