#!/workspace/pwenv/bin/python3
"""tools/ch2stage/rig/bake.py <outdir> [job,job]: headless Chromium on a free port paints stage.html's sheets -> <outdir>/ch2s_<job>.webp + meta.json (cell size, anchor, frames). Code-painted only."""
import asyncio, sys, os, base64, socket, threading, http.server, functools, json
HERE = os.path.dirname(os.path.abspath(__file__))
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []; mp = os.path.join(out, 'ch2s_meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/stage.html'); await pg.wait_for_function('window.READY')
        jobs = sys.argv[2].split(',') if len(sys.argv) > 2 else await pg.evaluate('LIST()')
        for j in jobs:
            d = await pg.evaluate('j=>bake(j)', j); open(os.path.join(out, 'ch2s_' + j + '.webp'), 'wb').write(base64.b64decode(d['url'].split(',')[1]))
            meta[j] = {k: d[k] for k in ('cw', 'ch', 'ax', 'gy', 'n', 'rows')}
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs[:5]); sys.exit(1)
    json.dump(meta, open(os.path.join(out, 'ch2s_meta.json'), 'w'), indent=1); print('baked', len(meta), json.dumps(meta))
asyncio.run(main())
