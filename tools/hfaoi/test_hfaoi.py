#!/workspace/pwenv/bin/python3
"""hf-aoi regression (v6.5.66 -> hotfix): a New Game opening must keep its own locks.
 T1 fresh profile, New Game, 11 s into the crawl: cut/dlg still held, Aoi still parked + hidden at CUT.aoi[0] (was released by the
    FFF_HP 8 s lock guard, so Aoi followed Ryo and then 'ran in' from under him).
 T2 skip the crawl late (after the guard window): Aoi runs in to her mark (CUT.aoi end), not beside Ryo; locks held through the run-in.
 T3 Ch2 world in memory, menu open, back to the title, New Game: no stale paused/cut/dlg; the opening starts clean.
 T4 the guard still frees a stuck Ch2 lock (SAVE.intro=1).
usage: test_hfaoi.py <worktree> [port]"""
import asyncio, sys, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright
A = [a for a in sys.argv[1:] if not a.startswith('--')]
root = Path(A[0]); PORT = int(A[1]) if len(A) > 1 else 52941
class TS(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes(); n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(root))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
ST = """(function(){var a=W.aoi,r=W.ryo;return {aoi:[Math.round(a.x),Math.round(a.y)],vis:a.el.style.visibility,ryo:[Math.round(r.x),Math.round(r.y)],cut:!!W.cut,dlg:!!W.dlg,paused:!!W.paused,intro:SAVE.intro|0,ch:SAVE.chapter,start:CUT.aoi[0],end:CUT.aoi[CUT.aoi.length-1]}})()"""
RES = []
def ok(n, c, x=''):
    RES.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(x)[:300]) if not c or x else ''), flush=True)
async def st(pg): return await pg.evaluate("(c)=>__ev(c)", ST)
async def ev(pg, c): return await pg.evaluate("(c)=>{try{var r=__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e)}}}", c)
async def newpage(p):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500); return b, pg, errs
async def tapskip(pg):
    c = await pg.evaluate(SK)
    if c: await pg.touchscreen.tap(*c)
    return bool(c)
async def skipall(pg, n=12):
    for i in range(n):
        if not await tapskip(pg):
            await pg.wait_for_timeout(300)
            if not await tapskip(pg): break
        await pg.wait_for_timeout(280)
async def main():
    h = serve()
    async with async_playwright() as p:
        # T1 + T2
        b, pg, errs = await newpage(p)
        await pg.evaluate("document.getElementById('btnNew').click()"); await pg.wait_for_timeout(11000)
        s = await st(pg)
        ok('T1 11 s into the crawl: locks held', s['cut'] and s['dlg'] and s['intro'] == 0, s)
        ok('T1 Aoi still parked and hidden', s['aoi'] == s['start'] and s['vis'] == 'hidden', s)
        await tapskip(pg)  # skip the crawl (late)
        got = None
        for i in range(30):
            await pg.wait_for_timeout(400)
            s = await st(pg)
            if s['vis'] != 'hidden' and abs(s['aoi'][0] - s['end'][0]) < 4 and abs(s['aoi'][1] - s['end'][1]) < 4: got = s; break
            await tapskip(pg)  # charIntro cards
        ok('T2 Aoi runs in to her mark (not beside Ryo)', got and (abs(got['aoi'][1] - got['ryo'][1]) < 200), got or s)
        ok('T2 locks held through the run-in', got and got['cut'] and got['dlg'], got)
        ok('T2 no page errors', not errs, errs[:2]); await b.close()
        # T3
        b, pg, errs = await newpage(p)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg)
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await skipall(pg); await pg.wait_for_timeout(1200)
        await ev(pg, "(function(){var S=c2S();S.e.genji=1;S.e.roam=1;S.e.arrive=1;S.e.gymIn=1;save()})()")
        await ev(pg, "pause()"); await pg.wait_for_timeout(500)
        pre = await st(pg); ok('T3 setup: Ch2 world, menu open', pre['ch'] == 2 and pre['paused'], pre)
        await ev(pg, "leave()"); await pg.wait_for_timeout(800)
        await pg.evaluate("document.getElementById('btnNew').click()"); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(1500)
        s = await st(pg)
        ok('T3 New Game after Ch2: chapter 1, opening locks, not paused', s['ch'] == 1 and not s['paused'] and s['cut'] and s['dlg'] and s['intro'] == 0, s)
        await pg.wait_for_timeout(10000); s = await st(pg)
        ok('T3 still locked and Aoi parked 11 s in', s['cut'] and s['dlg'] and s['aoi'] == s['start'], s)
        ok('T3 no page errors', not errs, errs[:2]); await b.close()
        # T4
        b, pg, errs = await newpage(p)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg)
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await skipall(pg); await pg.wait_for_timeout(1200)
        r = await ev(pg, "(function(){FFF_HP.GUARD_S=1;W.dlg=true;W.cut=true;return FFF_HP.unlocks})()"); await pg.wait_for_timeout(3500)
        s = await st(pg); u = await ev(pg, "FFF_HP.unlocks")
        ok('T4 guard still frees a stuck Ch2 lock', not s['cut'] and not s['dlg'] and u > r, (r, u, s)); await b.close()
    print('%d/%d' % (sum(RES), len(RES))); sys.exit(0 if all(RES) else 1)
asyncio.run(main())
