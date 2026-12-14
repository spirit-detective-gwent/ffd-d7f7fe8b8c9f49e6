"""Shared Playwright harness for the Ch1 suites (kboy, challengers, hhplace, pt_fc via pt/pt_lib.py).
Rebuilt Dec 14, 2026 (GGD-378 follow-up): the original /workspace/fff-testenv/ext/handheld/hhtools/h.py was lost
when the box was replaced. API kept: async_playwright, ev, body, skipall, HUSH, newpage, boot.
Harness only; game files are never modified on disk (body() injects the __ev hook into the served copy)."""
import os, sys, json
from playwright.async_api import async_playwright  # noqa: F401  (re-exported for 'from h import *')
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(_HERE), 'ch1run'))
try:
    import speed  # noqa: F401  PT_SPEED harness time scale (no-op at 1x)
except Exception:
    speed = None
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1})()"""
NEEDLE = 'var W = { guards: [], paused: false'
def body(path):
    """index.html text with a root.__ev eval hook in front of the world state (served copy only)."""
    if os.path.isdir(path): path = os.path.join(path, 'index.html')
    t = open(path, encoding='utf-8').read()
    assert NEEDLE in t, 'h.body: world-state anchor not found'
    return t.replace(NEEDLE, 'root.__ev=function(s){return eval(s)};' + NEEDLE, 1)
async def ev(pg, code):
    """strings and numbers/booleans come back as-is; objects and arrays come back as a JSON string (callers json.loads them, e.g. J())."""
    return await pg.evaluate("(c)=>{var r=window.__ev(c);if(r===undefined)return null;if(r===null||typeof r!=='object')return (typeof r==='function')?String(r):r;try{return JSON.stringify(r)}catch(e){return String(r)}}", code)
async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
async def newpage(p, port, root, errs, save=None, dsf=1):
    """Launch 390x844 phone Chromium, serve root/index.html with the __ev hook, optionally seed the fff_world save. Returns (browser, ctx, page)."""
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=dsf)
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    html = body(os.path.join(root, 'index.html'))
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(600)
    if save is not None:
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
    return b, ctx, pg
async def boot(pg, cont=False):
    """Title -> world. cont=True continues the saved game (WORLD_API.enter(true)); otherwise a fresh start."""
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(%s)" % ('true' if cont else 'false')); await pg.wait_for_timeout(1500)
    await skipall(pg); await ev(pg, HUSH); await ev(pg, "root.FFF_NO_TUT=1")
