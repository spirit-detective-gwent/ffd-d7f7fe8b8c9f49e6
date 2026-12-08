import asyncio, functools, http.server, socketserver, threading, json, sys, socket, os, base64, subprocess
from pathlib import Path
from playwright.async_api import async_playwright
def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
def handler(TREE):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (TREE / 'index.html').read_bytes(); a = b'root.WORLD_API = {'
                assert raw.count(a) == 1; raw = raw.replace(a, b'root.__ev=function(s){return eval(s)};' + a, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    return functools.partial(Q, directory=str(TREE))
async def ev(pg, code):
    return await pg.evaluate("async (c)=>{try{var r=await window.__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
async def boot(p, TREE, errs):
    port = freeport(); h = TS(('127.0.0.1', port), handler(TREE)); threading.Thread(target=h.serve_forever, daemon=True).start()
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
    return b, ctx, pg, h
