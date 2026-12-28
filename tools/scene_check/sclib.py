"""scene_check shared harness (self-contained; patterns from tools/building_check/bclib.py).
390x844, touch, DPR 1, 1x game clock (no speed shim), own HTTP server on an OS-picked port, own headless Chromium only.
It never edits the game and never kills other processes."""
import asyncio, json, os, sys, time, http.server, socketserver, threading, functools
HERE = os.path.dirname(os.path.abspath(__file__))
LOG = []
def L(*a):
    s = time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a); LOG.append(s); print(s, flush=True)
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True
def serve(root):
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(_Q, directory=root)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port

# ---- in-page snippets --------------------------------------------------------------------------------------------
INB = '!!(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.inGame&&root.FFF_UI.ST.b)'
END = "(function(win){ var U=root.FFF_UI, ST=U&&U.ST; var b=ST&&ST.b; if(!b) return 'nob'; if(win){ (b.grp||[]).forEach(function(s){ if(s) s.hp=0 }); if(b.s[1]) b.s[1].hp=0; b.winner=0; } else { if(b.s[0]) b.s[0].hp=0; b.winner=1; } b.over=true; try{ U.endMatch() }catch(e){ return 'err '+e.message } return 'ended' })"
# tap targets for story dialogue (the Next / Continue button of #wdlg). Never taps Skip: scenes are watched, not skipped.
NEXT = """()=>{var vis=e=>{var r=e.getBoundingClientRect();var cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.pointerEvents!=='none'};
 var d=document.querySelector('#wdlg.on'); if(!d) return null;
 var bo=[...d.querySelectorAll('button.bondopt')].filter(vis); if(bo.length) return null;
 var b=[...d.querySelectorAll('button')].filter(e=>/^(Next|Continue|OK|Nice|Got it|Let|▸)/i.test((e.textContent||'').trim())&&vis(e));
 if(b.length){var q=b[0].getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2,'btn']}
 var r4=d.getBoundingClientRect(); return [r4.x+r4.width/2, r4.y+r4.height*0.5,'dlg'] }"""
SKIPBTN = r"""()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^\W*Skip/i.test((e.textContent||'').trim())&&(e.offsetParent!==null||getComputedStyle(e).position==='fixed')&&getComputedStyle(e).visibility!=='hidden'&&parseFloat(getComputedStyle(e).opacity)>=0.25);  /* a position:fixed button has no offsetParent but is on screen and tappable (same rule as recorder.js) */if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1})()"""

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.stringify(r===undefined?null:r)}catch(e){return String(r)}}catch(e){return '__err:'+String(e&&e.message||e)}}", code)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and (r[:1] in '[{' or r in ('true', 'false', 'null')) else r
    except Exception: return r
async def skipall(pg, n=10):
    await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")
    for i in range(n):
        c = await pg.evaluate(SKIPBTN)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SKIPBTN)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
SETUP_TAPS = r"""()=>{ var vis=e=>{var r=e.getBoundingClientRect();var cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.pointerEvents!=='none'};
  var rs=document.querySelector('#result.on'); var b=[...document.querySelectorAll('button')].filter(e=>/^\W*(Next|Continue|OK|Nice|Tap|Back to map|Map|Collect|Take|Got it|Keep|Let)/i.test((e.textContent||'').trim())&&vis(e)&&!e.closest('#wchap'));
  if(b.length){var q=b[0].getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2,'btn']}
  var el=[...document.querySelectorAll('div,a,span')].filter(e=>/^\W*Continue\W*$/i.test((e.textContent||'').trim())&&vis(e)&&e.children.length===0); if(el.length){var q2=el[el.length-1].getBoundingClientRect();return [q2.x+q2.width/2,q2.y+q2.height/2,'cont']}
  if(rs){var r2=rs.getBoundingClientRect();return [r2.x+r2.width/2,r2.y+r2.height*0.85,'result']}
  var d=document.querySelector('#wdlg.on'); if(d){var r4=d.getBoundingClientRect();return [r4.x+r4.width/2,r4.y+r4.height*0.5,'dlg']}
  return null }"""
async def drain(pg, n=60, win=True):
    """tap through dialogue and auto-finish battles (harness win) until the world is free (setup only, never during a recorded scene)"""
    for i in range(n):
        if await J(pg, INB):
            await pg.wait_for_timeout(1200)
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(END) + " + ')(' + w + ')')", 'true' if win else 'false'); await pg.wait_for_timeout(1800); continue
        c = await pg.evaluate(SETUP_TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(300); continue
        c = await pg.evaluate(SKIPBTN)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(300); continue
        if not await J(pg, "!!(W.dlg||W.cut||W.busy||W.fading||W.dgFight||document.querySelector('#result.on'))"): return
        await pg.wait_for_timeout(350)

async def newpage(p, port, site, errs, dpr=1):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=dpr)
    pg = await ctx.new_page()
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    needle = 'var W = { guards: [], paused: false'
    assert needle in html, 'world anchor not found in index.html'
    html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html**', rt)
    await pg.goto('http://127.0.0.1:%d/index.html' % port + ('?bkit=1' if os.environ.get('SC_BKIT') else ''), timeout=180000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(600)
    return b, ctx, pg

async def boot_ch1(p, site, errs, dpr=1):
    """fresh Chapter 1 world, free to walk (for the Gouki gym scenes)"""
    srv, port = serve(site); b, ctx, pg = await newpage(p, port, site, errs, dpr)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    await J(pg, "(function(){try{unstage&&unstage()}catch(e){};W.scGen=(W.scGen|0)+1;SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};W.ryo.x=1440;W.ryo.y=3300;W.aoi.x=1440;W.aoi.y=3360;resetTrail(1440,3300,3);camera(true);return 1})()")
    await pg.wait_for_timeout(600)
    return srv, b, ctx, pg

async def boot_ch2(p, site, errs, dpr=1):
    """fresh Chapter 2 start, free to walk"""
    srv, port = serve(site); b, ctx, pg = await newpage(p, port, site, errs, dpr)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    await J(pg, "W._c2SkipCine=1;1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12)
    await J(pg, "try{phClose()}catch(e){};1"); await J(pg, HUSH)
    return srv, b, ctx, pg
