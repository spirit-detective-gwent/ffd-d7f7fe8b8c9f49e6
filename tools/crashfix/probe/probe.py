#!/workspace/pwenv/bin/python3
"""crash-fix memory probe: MODE=ch1 (title -> New Game -> opening -> first battle(s)) or MODE=gym (Ch2 Lucky 7 loss -> gym wake -> Genji lesson battle).
ENGINE=chromium|webkit. SITE tree. OUT dir."""
import asyncio, json, os, sys, time
sys.path.insert(0, '/workspace/ch2-arrival/tools/ch2arr'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('SITE', '/workspace/crash-fix/wt')
SITE = os.environ['SITE']; MODE = os.environ.get('MODE', 'ch1'); ENG = os.environ.get('ENGINE', 'chromium')
OUTD = os.environ.setdefault('OUT', '/workspace/crash-fix/probe/out_%s_%s' % (MODE, ENG))
import lib2 as L2
from lib2 import *
import h as HH
from mem import Sampler
DOMJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dom.js')).read()
TRACK = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'track.js')).read()
SN = {}
BCDP = [None]
MD = {}
LASTSRC = [None]
async def snap(pg, label, gc=False, cdp=None):
    if 'battle' not in label:
        try: LASTSRC[0] = await pg.evaluate("Object.keys(window.__mt.src)")
        except Exception: pass
    if os.environ.get('MDUMP') and gc and BCDP[0]:
        import mdump
        try: MD[label] = await mdump.memdump(BCDP[0], label, os.path.join(OUTD, 'md_' + label.replace(':', '_') + '.json'))
        except Exception as e: MD[label] = str(e)[:300]
    if gc and cdp:
        try: await cdp.send('HeapProfiler.collectGarbage')
        except Exception: pass
    try: s = await pg.evaluate("window.__msnap?window.__msnap(8):null")
    except Exception as e: s = {'err': str(e)[:200]}
    try: s = dict(s or {}); s['ab'] = await pg.evaluate("window.__absnap?window.__absnap():null")
    except Exception as e: pass
    if os.environ.get('LAYERS') and cdp and (gc or label in ('newgame',)):
        import layers as LY
        try: s = dict(s or {}); s['layers'] = await LY.layers(cdp, pg); L('LAYERS', label, s['layers']['n'], s['layers']['area_css_px'])
        except Exception as e: L('layers err', e)
    if gc or label in ('newgame', 'c2town'):
        try: s = dict(s or {}); s['dom'] = await pg.evaluate(DOMJS)
        except Exception as e: s['dom'] = str(e)[:200]
    if os.environ.get('LISTEN'):
        try:
            s = dict(s or {}); s['aud'] = await pg.evaluate("""(()=>{const A=window.AUDIO&&AUDIO.st;if(!A||!A.ctx)return null;const c=A.ctx;
 if(!window.__lt){const T=window.__lt={mus:0,fx:0,all:0};const mk=(src,k)=>{const sp=c.createScriptProcessor(2048,1,1),z=c.createGain();z.gain.value=0;src.connect(sp);sp.connect(z);z.connect(c.destination);sp.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);let q=0;for(let i=0;i<d.length;i++)q+=d[i]*d[i];T[k]=Math.max(T[k],Math.sqrt(q/d.length))}};mk(A.mus,'mus');mk(A.fx,'fx');mk(A.ui,'ui');}
 const T=window.__lt,r={track:A.track,strm:A.strm||0,mus:+T.mus.toFixed(4),fx:+T.fx.toFixed(4),ui:+(T.ui||0).toFixed(4),sfxN:Object.keys(A.buf).length,ctx:c.state};T.mus=0;T.fx=0;T.ui=0;return r})()""")
            L('AUD', label[:40], json.dumps(s['aud']))
        except Exception as e: L('aud err', str(e)[:200])
    SN.setdefault(label, []).append(s); return s
async def newpg(p, port):
    if ENG == 'webkit':
        b = await p.webkit.launch()
        dev = p.devices.get('iPhone 15') or p.devices['iPhone 14']
        kw = dict(dev); kw.pop('default_browser_type', None)
        if os.environ.get('DPR'): kw['device_scale_factor'] = float(os.environ['DPR'])
        ctx = await b.new_context(**kw)
    else:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: L2.errs.append('pageerror:' + str(e)[:300] + ' @@ ' + str(getattr(e,'stack','') or '')[:600]))
    pg.on('console', lambda m: (m.type == 'error') and L2.errs.append('console:' + m.text[:200]))
    pg.on('crash', lambda *a: L2.errs.append('PAGE CRASH'))
    await pg.add_init_script(TRACK)
    if os.environ.get('NOAUDIO'): await pg.add_init_script("(()=>{const B=window.BaseAudioContext||window.AudioContext;B.prototype.decodeAudioData=function(b,ok,bad){const x=this.createBuffer(1,1,this.sampleRate);if(ok)setTimeout(()=>ok(x),0);return Promise.resolve(x)}})()")
    if os.environ.get('INIT_JS'): await pg.add_init_script(os.environ['INIT_JS'])
    html = HH.body(os.path.join(SITE, 'index.html'))
    import xform; html = xform.xform(html)
    if os.environ.get('CSS_INJECT'): html = html.replace('</head>', '<style>' + os.environ['CSS_INJECT'] + '</style></head>', 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    cdp = None
    if ENG == 'chromium' and os.environ.get('MDUMP'): BCDP[0] = await b.new_browser_cdp_session()
    if ENG == 'chromium':
        cdp = await ctx.new_cdp_session(pg)
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
    return b, pg, cdp
INV = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'inv.js')).read()
INVS = {}
async def battle_hold(pg, S, cdp, label, secs=8):
    try: INVS[label + ':pre'] = await pg.evaluate(INV)
    except Exception as e: INVS[label + ':pre'] = str(e)
    S.label = label + ':enter'
    for i in range(int(secs / 0.5)):
        await pg.wait_for_timeout(500)
        if i % 3 == 0: await snap(pg, S.label)
    await snap(pg, label + ':gc', True, cdp)
    if ENG == 'webkit':
        import mem; L('SMAPS', label, mem.smaps_summary())
    try:
        src = await pg.evaluate("window.__mt.src"); inv = await pg.evaluate(INV); old = set(LASTSRC[0] or [])
        newk = [[k, inv['img'].get(k), src[k][:200]] for k in src if k not in old]
        json.dump(newk, open(os.path.join(OUTD, label.replace(':', '_') + '_newimg.json'), 'w'), indent=0)
    except Exception as e: L('newimg err', e)
    try: INVS[label + ':in'] = await pg.evaluate(INV)
    except Exception as e: INVS[label + ':in'] = str(e)
    json.dump(INVS, open(os.path.join(OUTD, 'inv.json'), 'w'), indent=0)
    try: await pg.screenshot(path=os.path.join(OUTD, label.replace(':', '_') + '.png'))
    except Exception: pass
async def play_until_battle(pg, S, cdp, prefix, nb_max=2, n=500):
    """tap through; on each battle hold for samples, then win it"""
    nb = 0; last = ''
    for i in range(n):
        if await J(pg, GK.INB):
            nb += 1; L('battle', nb); await battle_hold(pg, S, cdp, '%s_battle%d' % (prefix, nb))
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true')
            S.label = '%s_after%d' % (prefix, nb); await pg.wait_for_timeout(2000); await snap(pg, S.label)
            if nb >= nb_max: return nb
            continue
        t = await dlgtext(pg)
        if t and t != last:
            last = t; S.label = prefix + ':' + t[:40]
            if i % 4 == 0: await snap(pg, S.label)
        if await close_menu(pg): continue
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(350)
        else: await pg.wait_for_timeout(300)
    return nb
async def main():
    os.makedirs(OUTD, exist_ok=True)
    import rsrv; port = (rsrv.serve(SITE) if os.environ.get("RANGE", "1") == "1" else serve(SITE)); S = Sampler()
    async with async_playwright() as p:
        st_task = asyncio.create_task(S.run())
        b, pg, cdp = await newpg(p, port)
        S.label = 'title'; await pg.wait_for_timeout(1500); await snap(pg, 'title', True, cdp)
        if ENG == 'webkit':
            import mem; L('SMAPS title', mem.smaps_summary())
        L('blob', await pg.evaluate("window.__blob||null"))
        if MODE == 'ch1':
            await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(800)
            S.label = 'newgame'; await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(2500); await snap(pg, 'newgame', True, cdp)
            nb = await play_until_battle(pg, S, cdp, 'ch1', int(os.environ.get('NB', '2')))
            L('battles', nb)
        else:
            await pg.touchscreen.tap(195, 420)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
            S.label = 'c2begin'; await pg.evaluate("WORLD_API.c2Begin(true)")
            await play(pg, "!!(c2S().e.arrive&&!W.cut&&!W.dlg&&c2S().qa)", 400, quiet=True); await J(pg, HUSH)
            await snap(pg, 'c2town', True, cdp)
            await J(pg, "(function(){SAVE.bond=SAVE.bond||{};SAVE.bond.path='balanced';SAVE.bond.lock=1;return 1})()")
            await J(pg, "(%s)(%d)" % (SETUP_HUNT, 3))
            await J(pg, "CH2BAN.popHunt()"); await tp(pg, 3880, 2700, 3820, 2706); await pg.wait_for_timeout(800)
            S.label = 'lucky7'; await J(pg, "CH2BAN.luckyScene()")
            await play(pg, "!!(FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)", 300, quiet=True)
            await battle_hold(pg, S, cdp, 'ban_battle')
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(false)')")
            S.label = 'after_ban'; await pg.wait_for_timeout(1500)
            nb = await play_until_battle(pg, S, cdp, 'gym', 2, 700)
            S.label = 'end'; await pg.wait_for_timeout(2000); await snap(pg, 'end', True, cdp)
            L('gym battles', nb, json.dumps(await J(pg, "(function(){var S=c2S();return {qa:S.qa,hbDone:S.e.hbDone,les:SAVE.c2les}})()")))
        S.on = False; await asyncio.sleep(0.5)
        try: ls = await pg.evaluate("(()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k).length}return o})()")
        except Exception as e: ls = str(e)
        json.dump({'rows': S.rows, 'peaks': S.peaks(), 'snaps': SN, 'errs': L2.errs, 'ls': ls}, open(os.path.join(OUTD, 'mem.json'), 'w'), indent=1)
        pk = S.peaks()
        for k, v in pk.items(): L('PEAK', k[:60], v)
        for k, v in SN.items():
            v = [x for x in v if x]
            if v: m = max(v, key=lambda x: x.get('cvMB', 0)); L('SNAP', k[:60], json.dumps({a: m.get(a) for a in ('cvN', 'cvMB', 'cvDom', 'imN', 'imMB', 'bmMB', 'heap', 'nerr')}))
        L('errs', L2.errs[:10]); L('ls', ls)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
