"""building_check shared harness (self-contained; patterns from suites/wslib.py, suites/hh/h.py, pass1_verify/p1lib.py).
390x844, touch, 1x game clock (no PT_SPEED shim, so FPS samples are real). Own HTTP server on an OS-picked port; only its own Chromium."""
import asyncio, json, os, sys, time, http.server, socketserver, threading, functools
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import gk as GK  # TAPS / END / INB (vendored from suites/pt/lib.py)
LOG = []
def L(*a):
    s = time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a); LOG.append(s); print(s, flush=True)
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
def serve(root):
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(_Q, directory=root)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1})()"""
FREEZE = """(function(){var n=0;(W.dgF||[]).forEach(function(f){if(f){f.stun=1e9;n++}});return n})()"""  # probes only: patrols hold still (stun) so no crew fight cuts into a crop or walk probe
FREE = "!(W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn)"
async def ev(pg, code):
    return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.stringify(r===undefined?null:r)}catch(e){return String(r)}}", code)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' or r in ('true', 'false', 'null') else r
    except Exception: return r
async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
async def drain(pg, n=60, win=True):
    """tap through dialogue / auto-finish battles (harness win) until the world is free"""
    won = 0
    for i in range(n):
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(1200)
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true' if win else 'false'); won += 1; await pg.wait_for_timeout(1800); continue
        if await J(pg, "!!document.querySelector('#wlvc.on')"):
            c = await pg.evaluate("(()=>{var e=document.querySelector('#wlvc.on');var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(800); continue
        c = await pg.evaluate("()=>{var k=document.querySelector('#bmx [data-bm=skip]');if(!k)return null;var r=k.getBoundingClientRect();return r.width>0?[r.x+r.width/2,r.y+r.height/2,'bm-skip']:null}")  # GGD-391: a bond moment's press (#bmx) is left to luck ("Leave it to luck"), like any other dialogue the harness taps through
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(600); continue
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(300); continue
        if not await J(pg, "!!(W.dlg||W.cut||W.busy||W.fading||W.dgFight||W.ambOn||W.opnOn||document.getElementById('bmx')||(window.BONDM&&BONDM.live&&BONDM.live()))"): return won
        await pg.wait_for_timeout(350)
    return won
async def settle(pg, ms=8000):
    t = 0
    while t < ms:
        if await J(pg, FREE) is True: return True
        if await J(pg, GK.INB) or await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 6)
        await pg.wait_for_timeout(150); t += 150
    return False
async def newpage(p, port, site, errs):
    exe = os.environ.get('CHROME') or os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')
    kw = {'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']}
    if exe: kw['executable_path'] = exe
    b = await p.chromium.launch(**kw)
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    pg = await ctx.new_page()
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    needle = 'var W = { guards: [], paused: false'
    assert needle in html, 'world anchor not found in index.html'
    html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html**', rt)
    await pg.goto('http://127.0.0.1:%d/index.html' % port + ('?bkit=1' if os.environ.get('BC_BKIT') else ''), timeout=180000)  # ?bkit=1 wakes the debug-only FFF_BKIT (GGD-371); only set by --state
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(600)
    return b, ctx, pg
async def close_menu(pg):
    await J(pg, "try{phClose()}catch(e){};1")
async def boot_ch2(p, site, errs):
    """fresh Chapter 2 start (as suites/wslib.boot)"""
    srv, port = serve(site)
    b, ctx, pg = await newpage(p, port, site, errs)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await close_menu(pg)
    await J(pg, HUSH)
    return srv, b, ctx, pg
async def put(pg, x, y, face=3):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x, y + 26))
async def tapw(pg, x, y):
    """real touch tap on a world point (clamped to the play area); returns True if the point was on screen"""
    p = await J(pg, "(function(x,y){var w=document.getElementById('wisp');var r=w.getBoundingClientRect();var D=(W.inside&&INT[W.inside.id])||{};var ww=D.w||(window.WORLD&&WORLD.w)||5040;var k=r.width/ww;return [r.x+x*k,r.y+y*k]})(%d,%d)" % (x, y))
    cx = min(370, max(20, p[0])); cy = min(640, max(150, p[1]))
    await pg.touchscreen.tap(cx, cy)
    return abs(cx - p[0]) < 1 and abs(cy - p[1]) < 1
