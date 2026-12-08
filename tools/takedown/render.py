#!/workspace/pwenv/bin/python3
# render.py OUTDIR JSEXPR NAME [fps]: serves tools/, opens takedown/td.html, evaluates JSEXPR (returns a list of PNG data URLs), writes NAME_%04d.png
# and NAME.mp4 (1x, libx264 yuv420p). Errors on the page are printed as ERRS.
import asyncio, sys, os, base64, socket, threading, http.server, functools, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(HERE)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out, expr, name = sys.argv[1], sys.argv[2], sys.argv[3]; fps = sys.argv[4] if len(sys.argv) > 4 else '30'
    os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/takedown/td.html'); await pg.wait_for_function('window.READY')
        urls = await pg.evaluate(expr); await b.close()
    for i, u in enumerate(urls): open(os.path.join(out, f'{name}_{i:04d}.png'), 'wb').write(base64.b64decode(u.split(',', 1)[1]))
    if fps != '0': subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', fps, '-i', os.path.join(out, f'{name}_%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', os.path.join(out, name + '.mp4')], check=True)
    print('frames', len(urls), 'ERRS', errs); srv.shutdown()
asyncio.run(main())
