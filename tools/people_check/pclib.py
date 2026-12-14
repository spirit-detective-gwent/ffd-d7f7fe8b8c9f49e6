"""people_check shared harness (self-contained; patterns from tools/building_check/bclib.py, suites/wslib.py and
reorg_verify/verify_4streets.py checks #16/#17/#19 -- read, never run). 390x844 touch, 1x clock.
Own HTTP server on an OS-picked port (never a shared port); launches and closes only its own Chromium."""
import asyncio, json, os, sys, time, http.server, socketserver, threading, functools
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
LOG = []
def L(*a):
    s = time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a); LOG.append(s); print(s, flush=True)
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.ThreadingTCPServer.allow_reuse_address = True
def serve(root):
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(_Q, directory=root)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
INB = '!!(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.inGame&&root.FFF_UI.ST.b)'
END = "(function(win){ var U=root.FFF_UI, ST=U&&U.ST; var b=ST&&ST.b; if(!b) return 'nob'; if(win){ (b.grp||[]).forEach(function(s){ if(s) s.hp=0 }); if(b.s[1]) b.s[1].hp=0; b.winner=0; } else { if(b.s[0]) b.s[0].hp=0; b.winner=1; } b.over=true; try{ U.endMatch() }catch(e){ return 'err '+e.message } return 'ended' })"
TAPS = r"""()=>{ var vis=e=>{var r=e.getBoundingClientRect(); var cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.pointerEvents!=='none'};
  var vp=document.querySelector('#vPose.on'); if(vp){ var r=vp.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height*0.8] }
  var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Continue|OK|Nice|Tap|Back to map|Collect|Take|Wake|Got it|Keep|Let)/i.test((e.textContent||'').trim())&&vis(e)&&!e.closest('#wchap'));
  if(b.length){ var q=b[0].getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2] }
  var rs=document.querySelector('#result.on'); if(rs){ var r2=rs.getBoundingClientRect(); return [r2.x+r2.width/2, r2.y+r2.height*0.85] }
  var db=[...document.querySelectorAll('#wdlg.on button')].filter(e=>vis(e)&&!/^(Walk away|Leave|Back out|Auto)/.test((e.textContent||'').trim())); if(db.length){ var q5=db[0].getBoundingClientRect(); return [q5.x+q5.width/2,q5.y+q5.height/2] }
  var d=document.querySelector('#wdlg.on'); if(d){ var r4=d.getBoundingClientRect(); return [r4.x+r4.width/2, r4.y+r4.height*0.5] }
  return null }"""
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1})()"""
async def ev(pg, code):
    return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.stringify(r===undefined?null:r)}catch(e){return String(r)}}", code)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and (r[:1] in '[{' or r in ('true', 'false', 'null')) else r
    except Exception: return r
async def JA(pg, c, timeout=20000):
    """evaluate an async snippet (a Promise-returning expression) in the world scope; returns parsed JSON"""
    await J(pg, "window.__pa=null;Promise.resolve(" + c + ").then(function(r){window.__pa=(typeof r==='string')?r:JSON.stringify(r)},function(e){window.__pa=JSON.stringify({err:String(e)})});1")
    t = 0
    while t < timeout:
        await pg.wait_for_timeout(200); t += 200
        v = await pg.evaluate("()=>window.__pa")
        if v is not None:
            try: return json.loads(v)
            except Exception: return v
    return {'err': 'timeout'}
async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
async def drain(pg, n=60, win=True):
    for i in range(n):
        if await J(pg, INB):
            await pg.wait_for_timeout(1000)
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(END) + " + ')(' + w + ')')", 'true' if win else 'false'); await pg.wait_for_timeout(1600); continue
        c = await pg.evaluate(TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(300); continue
        if not await J(pg, "!!(W.dlg||W.cut||W.busy||W.fading||W.dgFight)"): return True
        await pg.wait_for_timeout(300)
    return False
async def newpage(p, port, html_path, errs):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    pg = await ctx.new_page()
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    html = open(html_path, encoding='utf-8').read()
    needle = 'var W = { guards: [], paused: false'
    assert needle in html, 'world anchor not found in index.html'
    html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(600)
    return b, ctx, pg
async def boot_ch2(p, site, html_path, errs):
    """fresh Chapter 2 start (as suites/wslib.boot / building_check.boot_ch2)"""
    srv, port = serve(site)
    b, ctx, pg = await newpage(p, port, html_path, errs)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12)
    await J(pg, "try{phClose()}catch(e){};1"); await J(pg, HUSH)
    return srv, b, ctx, pg
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x, y + 26))
async def go(pg, room, at=None):
    """teleport into a Chapter 2 room (c2Go) and settle; returns the room actually entered"""
    if at: await J(pg, "c2Go('%s',[%d,%d,%d]);1" % (room, at[0], at[1], at[2] if len(at) > 2 else 0))
    else: await J(pg, "c2Go('%s');1" % room)
    await pg.wait_for_timeout(1500); await drain(pg, 8); await J(pg, HUSH)
    return await J(pg, "c2Room()")
