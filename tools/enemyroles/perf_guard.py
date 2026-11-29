#!/workspace/pwenv/bin/python3
"""perf A/B inside one battle: foe Guard 0 vs Guard 2 (same page). usage: perf_guard.py INDEX LABEL FOE"""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'syncbreak'))
INDEX = Path(sys.argv[1]).resolve(); LABEL = sys.argv[2]; FOE = sys.argv[3] if len(sys.argv) > 3 else 'bully2'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(INDEX.parent))); s.daemon_threads = True
threading.Thread(target=s.serve_forever, daemon=True).start(); PORT = s.server_address[1]
html = INDEX.read_text(encoding='utf-8').replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"""
async def ev(pg, c): return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", c)
async def met(cdp): m = await cdp.send('Performance.getMetrics'); return {x['name']: x['value'] for x in m['metrics']}
async def win(pg, cdp, secs):
    await pg.evaluate(SAMP); m0 = await met(cdp); await pg.wait_for_timeout(int(secs * 1000)); m1 = await met(cdp)
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]; wall = m1['Timestamp'] - m0['Timestamp']
    return dict(fps=round(1000 * len(ft) / sum(ft), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await br.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(1500)
        for i in range(6):
            c = await pg.evaluate(SK)
            if not c: break
            await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
        await ev(pg, HUSH); await ev(pg, "root.FFF_NO_TUT=1")
        await ev(pg, "(function(){var S=SAVE;S.intro=1;S.chapter=1;W.tut=0;S.bond=S.bond||{};S.bond.path='fierce';S.bond.px=600;S.bond.lock=1;S.bond.ask=1;S.ngp=1;S.c2les={assist:1,sneak:1,cover:1};save();return 1})()")
        await ev(pg, "(function(){W.fightT=0;fight(['%s'],false,{_ru:1});return 1})()" % FOE)
        for i in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("()=>{var S=FFF_UI.ST;return !!(S.b&&S.phase==='mull')}"): break
        await pg.wait_for_timeout(500); await pg.evaluate("()=>document.getElementById('btnAct').click()"); await pg.wait_for_timeout(3000)
        res = {'label': LABEL}
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        for k in ['asis', 'g0', 'g2', 'g0b', 'g2b']:
            if k.startswith('g'): await pg.evaluate("()=>{var b=FFF_UI.ST.b;b.s[1].guard=%d;FFF_UI.render(false);}" % (2 if k.startswith('g2') else 0)); await pg.wait_for_timeout(800)
            res[k] = await win(pg, cdp, 6); res[k]['guard'] = await pg.evaluate("()=>FFF_UI.ST.b.s[1].guard"); print(k, res[k], flush=True)
        await br.close()
    print('RES', json.dumps(res))
asyncio.run(main())
