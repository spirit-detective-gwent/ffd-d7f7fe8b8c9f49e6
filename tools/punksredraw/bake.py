#!/workspace/pwenv/bin/python3
# bake.py [outdir] [looks Y1,Y2,Y3] [only,keys] : serves this folder on a free port, paints every sheet with punks.js in headless
# Chromium (bake.html) and writes, per look Yn, <outdir>/c2_punkYn_<key>.webp, <outdir>/c2x_act_punkYn.webp and the board clips
# <outdir>/c2_punkYn_clip_<move>.webp. Default outdir: ../../world (the old sheets' own file names: replaced in place).
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'act']
CLIPS = ['clip_blade', 'clip_punch', 'clip_snap', 'clip_slouch']
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
def fname(v, k): return f'c2x_act_punk{v}.webp' if k == 'act' else f'c2_punk{v}_{k}.webp'
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    looks = sys.argv[2].split(',') if len(sys.argv) > 2 else ['Y1', 'Y2', 'Y3']
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for v in looks:
            for k in KEYS + CLIPS:
                if only and k not in only: continue
                d = await pg.evaluate('a=>a[1].startsWith("clip_")?bakeClip(a[0],a[1]):bake(a[0],a[1])', [v, k])
                open(os.path.join(out, fname(v, k)), 'wb').write(base64.b64decode(d.split(',')[1]))
            print('baked', v, flush=True)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
