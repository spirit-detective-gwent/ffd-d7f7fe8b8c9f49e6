#!/workspace/pwenv/bin/python3
"""Boot the Ch2 arrival bump (cine1) and shoot Tetsu + bouncer lines.
usage: shot_cine1.py <root> <outdir> [port] [tag]
Writes <tag>_tetsu.png, <tag>_bouncer.png, <tag>_info.json
"""
import asyncio, json, os, sys, functools, http.server, socketserver, threading, time
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(sys.argv[1])
OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
PORT = int(sys.argv[3]) if len(sys.argv) > 3 else 41497
TAG = sys.argv[4] if len(sys.argv) > 4 else 'shot'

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

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}",
        code)

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
DLG = """(function(){var d=document.getElementById('wdlg');if(!d||!d.classList.contains('on'))return {on:0};var pt=d.querySelector('.pt2'),nm=d.querySelector('.snm'),q=d.querySelector('.q,.tw');var bg=pt?(pt.style.backgroundImage||getComputedStyle(pt).backgroundImage):'';return {on:1,name:nm?nm.textContent:'',text:q?(q.textContent||'').slice(0,240):'',bg:bg,line:d.dataset.ln||'',moodSlam:d.className};})()"""
SPR = """(function(){function info(s){if(!s||!s.el)return null;var el=s.el,bi=el.style.backgroundImage||'';return {who:el.dataset.who||s.src||'',x:Math.round(s.x),y:Math.round(s.y),dir:s.dir,bg:bi.slice(0,160),src:s.src||'',loop:el.dataset.loop||''};}return {ch:info(W.c2n&&W.c2n.cinCh),bo:info(W.c2n&&W.c2n.cinBo),ryo:W.ryo&&{x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),dir:W.ryo.dir},aoi:W.aoi&&{x:Math.round(W.aoi.x),y:Math.round(W.aoi.y)},room:typeof c2Room==='function'?c2Room():null,arrive:c2S()&&c2S().e&&c2S().e.arrive|0,cut:!!W.cut,dlg:!!W.dlg};})()"""
MOOD = """(function(){function one(who,opt,txt){var m=ptMoodOf(who,opt,txt);return {mood:m,url:ptPaintUrl(who,m)};}return {bouncer_cine:one('bouncer',{mood:'neutral'},'Leave him. Boss is waiting.'),tetsu_cine:one('chinpira1',{mood:'angry'},'Outta the way, schoolboy. Grown-ups walking.'),bouncer_members:one('bouncer',{},'Members only tonight. Walk'),bouncer_office:one('bouncer',{},'Office is past me.'),bouncer_club:one('bouncer',{},'Club\\u2019s closed to schoolkids.')};})()"""
NEXT = """(function(){var d=document.getElementById('wdlg');if(!d||!d.classList.contains('on'))return 0;var b=[...d.querySelectorAll('button')].find(e=>/Next|OK/.test(e.textContent||'')&&e.offsetParent);if(b){b.click();return 1}return 0})()"""

async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250)
            c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(260)
    await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Close'&&e.offsetParent);if(b)b.click()})()")

async def wait_dlg(pg, pred, timeout=20000, step=150):
    t0 = time.time()
    last = None
    while (time.time() - t0) * 1000 < timeout:
        last = await ev(pg, DLG)
        if isinstance(last, dict) and pred(last):
            return last
        await pg.wait_for_timeout(step)
    return last

async def click_next(pg):
    r = await ev(pg, NEXT)
    if not r:
        # fallback tap the next button via bounding box
        c = await pg.evaluate("""()=>{var d=document.getElementById('wdlg');if(!d)return null;var b=[...d.querySelectorAll('button')].find(e=>/Next|OK/.test(e.textContent||'')&&e.offsetParent);if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}""")
        if c:
            await pg.touchscreen.tap(*c)
            return 1
    return r

async def main():
    h = serve()
    info = {'tag': TAG, 'root': str(ROOT)}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
        ctx = await b.new_context(
            viewport={'width': 390, 'height': 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True,
            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded', timeout=120000)
        await pg.wait_for_timeout(3500)
        await ev(pg, "(function(){try{root.FFF_SKIP_C2_TRANS=1;root.FFF_CIN_K=0.3;ST.set.cam='on';ST.set.tips=false;ST.set.txt='fast';ST.set.rm=false;ST.set.fx=false;}catch(e){}root.__E=[];var o=UI.ev;UI.ev=function(s){root.__E.push(s);return o.apply(this,arguments)};return 1})()")
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(2500)
        await skipall(pg, 14)
        await ev(pg, "WORLD_API.c2Begin(true)")
        # cine0 narration should appear after fade
        cine0 = await wait_dlg(pg, lambda d: d.get('on') and ('Kitsune' in (d.get('text') or '') or 'Central Station' in (d.get('text') or '') or not d.get('name')), timeout=20000)
        info['cine0'] = cine0
        info['spr_cine0'] = await ev(pg, SPR)
        # click through narration
        await click_next(pg)
        await pg.wait_for_timeout(200)
        await click_next(pg)
        # wait for bump + first cine1 line (Tetsu)
        tetsu = await wait_dlg(pg, lambda d: d.get('on') and ('Outta the way' in (d.get('text') or '') or 'schoolboy' in (d.get('text') or '') or 'Stranger' in (d.get('name') or '') or 'Tetsu' in (d.get('name') or '')), timeout=15000)
        info['tetsu'] = tetsu
        info['spr_tetsu'] = await ev(pg, SPR)
        await pg.wait_for_timeout(350)  # let portrait decode
        tetsu2 = await ev(pg, DLG)
        if isinstance(tetsu2, dict) and tetsu2.get('bg'):
            info['tetsu'] = tetsu2
        await pg.screenshot(path=str(OUT / f'{TAG}_tetsu.png'), type='png')
        # next line: bouncer
        await click_next(pg)
        await pg.wait_for_timeout(200)
        await click_next(pg)
        bnc = await wait_dlg(pg, lambda d: d.get('on') and ('Leave him' in (d.get('text') or '') or 'Boss is waiting' in (d.get('text') or '') or 'Bouncer' in (d.get('name') or '') or 'Black-Suit' in (d.get('name') or '')), timeout=8000)
        info['bouncer'] = bnc
        info['spr_bouncer'] = await ev(pg, SPR)
        await pg.wait_for_timeout(400)
        bnc2 = await ev(pg, DLG)
        if isinstance(bnc2, dict) and bnc2.get('bg'):
            info['bouncer'] = bnc2
        await pg.screenshot(path=str(OUT / f'{TAG}_bouncer.png'), type='png')
        info['mood'] = await ev(pg, MOOD)
        info['evs'] = await ev(pg, "(root.__E||[]).filter(function(s){return /c2:cine/.test(s)})")
        info['errs'] = errs
        await b.close()
    h.shutdown()
    (OUT / f'{TAG}_info.json').write_text(json.dumps(info, indent=2))
    print(json.dumps(info, indent=2))
    # basic presence checks
    bad = []
    if not (info.get('tetsu') or {}).get('on'):
        bad.append('missing tetsu line')
    if not (info.get('bouncer') or {}).get('on'):
        bad.append('missing bouncer line')
    if bad:
        print('SHOT FAIL', bad); sys.exit(1)
    print('SHOT OK', TAG)

if __name__ == '__main__':
    asyncio.run(main())
