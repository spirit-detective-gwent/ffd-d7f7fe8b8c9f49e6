#!/workspace/pwenv/bin/python3
"""Assert cine1 bouncer is neutral while Tetsu and other bouncer openers stay angry.
usage: test_mood.py <root> [port]
"""
import asyncio, functools, http.server, socketserver, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(sys.argv[1])
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 41503

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve():
    raw = (ROOT / 'index.html').read_bytes()
    n = b'root.WORLD_API = {'
    raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(ROOT)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

MOOD = """(function(){function one(who,opt,txt){var m=ptMoodOf(who,opt,txt);return {mood:m,url:ptPaintUrl(who,m)};}return {bouncer_cine:one('bouncer',{mood:'neutral'},'Leave him. Boss is waiting.'),tetsu_cine:one('chinpira1',{mood:'angry'},'Outta the way, schoolboy. Grown-ups walking.'),bouncer_members:one('bouncer',{},'Members only tonight. Walk'),bouncer_office:one('bouncer',{},'Office is past me.'),bouncer_club:one('bouncer',{},'Club\\u2019s closed to schoolkids.')};})()"""

async def main():
    h = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        pg = await ctx.new_page()
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded', timeout=120000)
        await pg.wait_for_timeout(2500)
        r = await pg.evaluate("(c)=>{try{return __ev(c)}catch(e){return {__err:String(e&&e.message||e)}}}", MOOD)
        await b.close()
    h.shutdown()
    print(r)
    bad = []
    if not isinstance(r, dict) or r.get('__err'):
        bad.append(r)
    else:
        if r['bouncer_cine']['mood'] != 'neutral' or 'bouncer_neutral' not in r['bouncer_cine']['url']:
            bad.append(('bouncer_cine', r['bouncer_cine']))
        if r['tetsu_cine']['mood'] != 'angry' or 'chinpira_angry' not in r['tetsu_cine']['url']:
            bad.append(('tetsu_cine', r['tetsu_cine']))
        for k in ('bouncer_members', 'bouncer_office', 'bouncer_club'):
            if r[k]['mood'] != 'angry' or 'bouncer_angry' not in r[k]['url']:
                bad.append((k, r[k]))
    if bad:
        print('FAIL', bad); sys.exit(1)
    print('PASS: cine1 bouncer is neutral; Tetsu and other bouncer openers stay angry')

asyncio.run(main())
