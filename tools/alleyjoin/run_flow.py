#!/workspace/pwenv/bin/python3
"""Drive the Ch2 alley join flow (back the Punks at X2 -> win -> cinematic 1 -> yes/no -> cinematic 2) and log/record it."""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'corners'))
import h
from playwright.async_api import async_playwright

BRANCH = os.environ.get('BRANCH_PATH')

class G(h.Game):
    def __init__(self, video=None, **kw):
        super().__init__(**kw)
        self.video = video
    async def __aenter__(self):
        import functools, threading, socket
        self.srv = h.TS(('127.0.0.1', self.port), functools.partial(h.Q, directory=str(self.root)))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.p = await async_playwright().start()
        self.b = await self.p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        if self.video: kw.update(record_video_dir=self.video, record_video_size={'width': 390, 'height': 844})
        self.ctx = await self.b.new_context(**kw)
        self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        if self.throttle:
            self.cdp = await self.ctx.new_cdp_session(self.pg)
            await self.cdp.send('Emulation.setCPUThrottlingRate', {'rate': self.throttle})
        html = self.index.read_text(encoding='utf-8')
        needle = 'var W = { guards: [], paused: false'
        html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
        async def rt(route):
            await route.fulfill(body=html, content_type='text/html')
        await self.pg.route('**/index.html', rt)
        await self.pg.goto(f'http://127.0.0.1:{self.port}/index.html', timeout=120000)
        await self.pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=90000)
        await self.wait(600)
        return self

PROBE = """(function(){
  var r=W.ryo, a=W.aoi, o={t:Math.round(performance.now()), cam:W.cam&&[Math.round(W.cam.x),Math.round(W.cam.y)], cut:!!W.cut, dlg:!!W.dlg,
    ryo:r&&[Math.round(r.x),Math.round(r.y)], cine:W.nalleyCine&&W.nalleyCine.st, cutGo:!!W.n13cutGo, n13:(c2S().e||{}).n13||null, run:(c2S().e||{}).run_fac||null};
  var m=W.nalleyMan; o.man=m&&m.el&&m.el.parentNode?[Math.round(m.x),Math.round(m.y)]:null;
  var els=[...document.querySelectorAll('.n13')]; o.flipEl=els.length;
  try{ var k=FFF_NALLEY.keep(); o.keep=k&&k.s?[Math.round(k.s.x),Math.round(k.s.y),k.s.el.style.display||'',k.id]:null; }catch(e){}
  try{ var fe=document.querySelector('[data-npc=n13flip],.n13'); }catch(e){}
  o.intro=!!document.getElementById('wintro'); o.bars=!!document.querySelector('.cinbar,#cinbars,.cbar');
  o.btns=[...document.querySelectorAll('button')].filter(function(b){return b.offsetParent!==null;}).map(function(b){return (b.textContent||'').trim();}).slice(0,6);
  return o;})()"""

async def clickbtn(g, rx):
    c = await g.ev("""(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /%s/i.test(x.textContent||'')&&x.offsetParent!==null;})[0]; if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,(b.textContent||'').trim()];})()""" % rx)
    if c: await g.pg.touchscreen.tap(c[0], c[1])
    return c

async def advance(g):
    # tap the dialog area to advance lines
    await g.pg.touchscreen.tap(195, 700)

async def main():
    path = os.environ.get('YES', 'yes')
    out = Path(os.environ.get('SHOTDIR', '/workspace/v6568/alleyjoin_run/shots')); out.mkdir(parents=True, exist_ok=True)
    vid = os.environ.get('VIDEO')
    log = []
    async with G(video=vid, out=str(out), index=os.environ.get('FFD_INDEX')) as g:
        await g.boot()
        await g.gym_exit()
        await g.go_xy(1790, 2165)
        for i in range(14):
            await g.ev("if(typeof g38tClashCheck==='function')g38tClashCheck(); if(root.FFF_NALLEY&&FFF_NALLEY.retrigger)FFF_NALLEY.retrigger();1")
            s = await g.snapshot('X2')
            if (s.get('clash') or {}).get('b') == 'X2': break
            await g.wait(350)
        import t12_handshake as t
        jp = await t.join_punks(g)
        print('JP', json.dumps(jp, default=str)[:200])
        for _ in range(20):
            if await g.ev('window.__ctxs.length'): break
            await g.wait(300)
        await g.wait(1200)
        print('WIN', await g.win_fight(True))
        t0 = time.time()
        shot_n = 0
        decided = False
        for i in range(260):
            p = await g.ev(PROBE)
            log.append(p)
            btns = p.get('btns') or []
            if any(re.search('Walk away', b) for b in btns) if False else any('Walk away' in b for b in btns):
                if not decided:
                    await g.shot('q_ask', hush=False)
                    decided = True
                    await g.wait(1200)
                await clickbtn(g, 'Join them|Shake on it' if path == 'yes' else 'Walk away')
            elif p.get('dlg') and not p.get('intro'):
                await advance(g)
            if p.get('intro') and os.environ.get('SHOTINTRO'):
                await g.shot('intro_%d' % shot_n, hush=False); shot_n += 1
            if i % 10 == 0: await g.pg.screenshot(path=str(out / ('f%03d.png' % i)))
            await g.wait(150)
            if decided and not p.get('cut') and not p.get('dlg') and not p.get('cine') and not p.get('cutGo') and p.get('n13') in ('meet', None, 'done') and i > 40 and (path=='no' or p.get('n13')=='meet'):
                break
        Path(os.environ.get('LOG', str(out / 'log.json'))).write_text(json.dumps(log))
        print('ERRS', g.errs[:5])
        print('EVS', (await g.ev("window.__evs||[]"))[-25:])
    if vid:
        pass

import re
asyncio.run(main())
