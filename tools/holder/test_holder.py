#!/workspace/pwenv/bin/python3
"""Ch1 side-quest item holders stay put until Ryo walks up (v6568-holder, Erik t738u).

After the kill quota, a character appears holding the quest item. Live they
run toward Ryo and auto-start the encounter. This branch keeps them idle
(they may face him); the encounter starts when Ryo walks into SQ_RUSH_R
(~115 px) or uses interact() in tag range — same dialogue / fight / reward.

Covers all four Ch1 side quests: sq_kenta (Library Stacks), sq_aya (Music Hall
Stage), sq_riku (Cafeteria Dish Room), sq_yuto (Storehouse Timing Booth).

usage: test_holder.py <worktree> [port] [--shots DIR] [--live TREE] [--perf] [--label after]
"""
import asyncio, functools, http.server, json, os, socket, socketserver, sys, threading, time
from pathlib import Path
from playwright.async_api import async_playwright

args = sys.argv[1:]
def opt(name, flag=False):
    if name in args:
        i = args.index(name)
        if flag:
            del args[i]
            return True
        v = args[i + 1]
        del args[i:i + 2]
        return v
    return False if flag else None

SHOTS = opt('--shots')
LIVE = opt('--live')
PERF = opt('--perf', True)
LABEL = opt('--label') or 'after'
root = Path(args[0] if args else '/workspace/fff-testenv/out/v6568/holder').resolve()
PORT = int(args[1]) if len(args) > 1 else None
if PORT is None:
    _s = socket.socket(); _s.bind(('127.0.0.1', 0)); PORT = _s.getsockname()[1]; _s.close()

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(rt, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (rt / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(raw)
                return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(rt)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Close|OK|Got it)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}
try{if(typeof autoSet==='function')autoSet(false)}catch(eA){}
try{clearTimeout(W.autoT)}catch(eT){}
W.autoTok=(W.autoTok|0)+1;W.scGen=(W.scGen|0)+1;
try{close()}catch(e2){}
W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.qBusy=0;W.path=[];W.runUp=false;W.fading=false;
try{while((W.scr|0)>0)sLock(0)}catch(e5){}
var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';}
try{if(typeof commentHide==='function')commentHide()}catch(e3){}
var w=document.getElementById('wintro');if(w)w.remove();
var q=document.getElementById('qmap');if(q)q.remove();
var b=document.getElementById('wquest');if(b)b.remove();
try{if(typeof FFF_SCAM!=='undefined'&&FFF_SCAM.clear)FFF_SCAM.clear()}catch(e7){}
document.body.classList.remove('fff-dlg-on');
return 1})()"""
HOOK = """(function(){
  if (!W.__sqHook) {
    W.__sqHook=1; W.__sqLog=[]; W.__fights=[];
    var ev0=ev; ev=function(s){ if(s&&String(s).indexOf('world:sq:')===0) W.__sqLog.push(String(s)); return ev0.apply(this,arguments); };
    var f0=fight; fight=function(g,b,c){ W.__fights.push({g:(g||[]).slice(), item:c&&c.sqItem, dgk:c&&c.dgk}); ev('test:fight'); return; };
  }
  W.__sqLog=[]; W.__fights=[];
  return 1;
})()"""

QUESTS = [
    # id, goFn, room, tagKey, sqp, need, mb, locBit
    dict(id='sq_kenta', go='libGo', room='stacks', key='lib:bout', sqp='bout', need=4, mb='mb_lib', loc='West Stacks', label='Library (Kenta / bout notes)'),
    dict(id='sq_aya', go='artGo', room='stage', key='art:drum', sqp='drum', need=3, mb='mb_art', loc='Music Hall Stage', label='Art & Music (Aya / drum sheet)'),
    dict(id='sq_riku', go='cafGo', room='dish', key='cafe:rations', sqp='rations', need=3, mb='mb_cafe', loc='Dish Room', label='Cafeteria (Riku / rations)'),
    dict(id='sq_yuto', go='fldGo', room='booth', key='field:spikes', sqp='spikes', need=4, mb='mb_field', loc='Timing Booth', label='Storehouse (Yuto / track spikes)'),
]

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)

async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(200)
    await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Close'&&e.offsetParent);if(b)b.click()})()")

async def click_next(pg, n=10):
    for i in range(n):
        nhit = await pg.evaluate(NEXT)
        if not nhit:
            c = await pg.evaluate(SK)
            if c:
                await pg.touchscreen.tap(*c)
            else:
                break
        await pg.wait_for_timeout(180)

async def hush(pg):
    await ev(pg, HUSH)

async def pump(pg, ms):
    t = 0
    while t < ms:
        await pg.wait_for_timeout(100); t += 100

RES = []
def ok(name, cond, extra=""):
    RES.append((bool(cond), name, str(extra)[:400]))
    print(("PASS " if cond else "FAIL ") + name + (" :: " + str(extra)[:400] if extra else ""), flush=True)

async def boot(p, rt, port, init=None):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True,
      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    if init: await ctx.add_init_script(init)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12)
    await ev(pg, "root.FFF_NO_TUT=1; try{if(typeof autoSet==='function')autoSet(false)}catch(e){} 1")
    await hush(pg)
    return b, ctx, pg, errs

SETUP = """(function(){
  root.FFF_NO_TUT=1; root.FFF_TW_MS=0;
  try{if(typeof autoSet==='function')autoSet(false)}catch(eA){}
  SAVE.chapter=1; SAVE.ch1=0; SAVE.intro=1; SAVE.gouki=0;
  SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.nurseName=1;
  SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_lib=1; SAVE.mb.mb_art=1; SAVE.mb.mb_cafe=1; SAVE.mb.mb_field=1;
  SAVE.dgRf=SAVE.dgRf||{}; SAVE.dgRf.lib=1; SAVE.dgRf.art=1; SAVE.dgRf.cafe=1; SAVE.dgRf.field=1;
  try{ var L=libS(); L.kenta=1; }catch(eK){}
  try{ var S=fldS(); S.e=S.e||{}; S.e.entry=1; S.e.surprise=1; S.f=S.f||{}; S.f.fbay0=1; S.f.fbay1=1; }catch(eF){}
  if (typeof sqEnsureAll==='function') sqEnsureAll();
  return 1;
})()"""

ARM = """(function(id, need){
  var s=sqState(id); s.st=2; s.kills=need; s.item=0; s.pop=0; save();
  if (typeof sqRefresh==='function') sqRefresh();
  return {st:s.st, kills:s.kills, item:s.item};
})"""

FAR = """(function(){
  var f=(W.sqProps||[]).find(function(o){return o&&o.sqt&&o.el&&o.el.isConnected;});
  if(!f) return null;
  var hx=f.x, hy=f.y, best=null, bd=0;
  for (var x=80; x<1200; x+=36) for (var y=80; y<980; y+=36) {
    if (typeof okAt==='function' && !okAt(x,y)) continue;
    var d=Math.hypot(x-hx,y-hy);
    if (d>=220 && d>bd) { bd=d; best=[x,y,Math.round(d)]; }
  }
  return {hx:Math.round(hx), hy:Math.round(hy), far:best, hold:!!(typeof sqCh1Hold==='function' && sqCh1Hold(f.sqt))};
})()"""

PUT = """(function(x,y){ W.path=[]; W.ryo.v=0; W.run=false; W.ryo.x=x; W.ryo.y=y; place(W.ryo,0); return [Math.round(W.ryo.x),Math.round(W.ryo.y), okAt(x,y)]; })"""

SNAP = """(function(){
  var f=(W.sqProps||[]).find(function(o){return o&&o.sqt&&o.el&&o.el.isConnected;});
  var t=(W.tagL||[]).find(function(q){return q.sqp;});
  return {
    has:!!f, x:f?Math.round(f.x):null, y:f?Math.round(f.y):null,
    chase:!!(f&&f.sqChasing), hit:!!(f&&f.sqHit),
    key:t&&t.key, sqp:t&&t.sqp, px:t&&Math.round(t.px), py:t&&Math.round(t.py),
    okProp:t? !!(okAt(t.px,t.py)||okAt(t.ax,t.ay)) : false,
    okSpr:f? !!okAt(f.x,f.y) : false,
    vis:!!(f&&f.el&&f.el.isConnected&&document.querySelector('.sqfoe,.sqprop')),
    dlg:!!W.dlg, fights:(W.__fights||[]).length, log:(W.__sqLog||[]).slice(),
    d:f?Math.round(Math.hypot(f.x-W.ryo.x,f.y-W.ryo.y)):null
  };
})()"""

def at_dist(hx, hy, tx, ty, dist):
    import math
    dx, dy = tx - hx, ty - hy
    d = math.hypot(dx, dy) or 1
    return hx + dx / d * dist, hy + dy / d * dist

async def arm_quest(pg, q):
    await ev(pg, SETUP)
    r = await ev(pg, f"{ARM}('{q['id']}', {q['need']})")
    await ev(pg, HOOK)
    return r

async def go_room(pg, q):
    await ev(pg, f"W.fading=false; {q['go']}('{q['room']}'); 1")
    await pump(pg, 800)
    await skipall(pg, 6)
    await click_next(pg, 8)
    await hush(pg)
    await ev(pg, HOOK)
    await ev(pg, f"{ARM}('{q['id']}', {q['need']})")
    await ev(pg, "if (typeof tagsBuild==='function') tagsBuild(); if (typeof sqPropsSync==='function') sqPropsSync(); 1")
    await pump(pg, 200)
    await click_next(pg, 6)
    await hush(pg)
    await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; W.paused=false; 1")
    await ev(pg, "if (typeof tagsBuild==='function') tagsBuild(); if (typeof sqPropsSync==='function') sqPropsSync(); 1")
    await ev(pg, HOOK)
    await pump(pg, 200)

async def put(pg, x, y):
    return await ev(pg, f"{PUT}({x:.1f},{y:.1f})")

async def walkable_at(pg, hx, hy, tx, ty, dist, lo=8, hi=14):
    """Snap a point at about `dist` from (hx,hy) toward (tx,ty) onto okAt."""
    code = (
      "(function(hx,hy,tx,ty,dist,lo,hi){"
      "var dx=tx-hx, dy=ty-hy, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;"
      "for (var i=0;i<24;i++){"
      "  var ang=(i%%2?1:-1)*Math.floor((i+1)/2)*0.12;"
      "  var c=Math.cos(ang), s=Math.sin(ang);"
      "  var vx=ux*c-uy*s, vy=ux*s+uy*c;"
      "  for (var k=0;k<=8;k++){"
      "    var rad=dist+(k%%2?1:-1)*Math.floor((k+1)/2)*6;"
      "    var x=hx+vx*rad, y=hy+vy*rad;"
      "    if (typeof okAt==='function' && okAt(x,y)) {"
      "      var got=Math.hypot(x-hx,y-hy);"
      "      if (got>=lo && got<=hi+40) return [Math.round(x),Math.round(y),Math.round(got)];"
      "    }"
      "  }"
      "}"
      "return null;"
      "})(%s,%s,%s,%s,%s,%s,%s)"
    ) % (hx, hy, tx, ty, dist, lo, hi)
    return await ev(pg, code)

async def run_quest(pg, q, shots_dir=None, label='after'):
    prefix = q['id']
    await arm_quest(pg, q)
    await go_room(pg, q)
    st = await ev(pg, SNAP)
    ok(f"{prefix} spawns in {q['room']} with tag {q['key']}", st and st.get('has') and st.get('key')==q['key'] and st.get('vis'), st)
    ok(f"{prefix} holder is on reachable floor", st and (st.get('okSpr') or st.get('okProp')), st)

    geo = await ev(pg, FAR)
    ok(f"{prefix} has a far walkable stand point", geo and geo.get('far') and geo['far'][2] >= 200, geo)
    if not (st and st.get('has') and geo and geo.get('far')):
        return st, geo

    hx, hy = geo['hx'], geo['hy']
    fx, fy, fd = geo['far']
    await put(pg, fx, fy)
    await ev(pg, "W.__sqLog=[]; W.__fights=[]; 1")
    p0 = await ev(pg, SNAP)
    await pump(pg, 1600)
    p1 = await ev(pg, SNAP)
    moved = None
    if p0 and p1 and p0.get('x') is not None and p1.get('x') is not None:
        moved = ((p1['x']-p0['x'])**2 + (p1['y']-p0['y'])**2) ** 0.5
    ok(f"{prefix} stays put while Ryo is far (no chase, no encounter)",
       p1 and not p1.get('chase') and not p1.get('dlg') and p1.get('fights')==0
       and moved is not None and moved <= 2
       and not any('world:sq:chase' in s or 'world:sq:rush' in s for s in (p1.get('log') or [])),
       {'moved': moved, 'p0': p0, 'p1': p1})

    # Tracker points at the holder room
    tr = await ev(pg, f"""(function(){{ var t=qtSide('{q['id']}'); return t?{{rooms:t.rooms, loc:t.loc, qid:t.qid}}:null; }})()""")
    ok(f"{prefix} tracker points at {q['room']} ({q['loc']})",
       tr and tr.get('rooms')==[q['room']] and q['loc'] in (tr.get('loc') or ''), tr)

    # Just outside rush range: still no start
    outside = await walkable_at(pg, hx, hy, fx, fy, 140, lo=125, hi=200)
    if outside:
        await ev(pg, "W.__sqLog=[]; W.__fights=[]; 1")
        await put(pg, outside[0], outside[1])
        await pump(pg, 600)
        pOut = await ev(pg, SNAP)
        ok(f"{prefix} does not start while just outside range ({outside[2]} px)",
           pOut and not pOut.get('dlg') and pOut.get('fights')==0 and not pOut.get('hit')
           and not any('world:sq:rush' in s for s in (pOut.get('log') or [])),
           {'outside': outside, 'snap': pOut})
    else:
        ok(f"{prefix} does not start while just outside range", False, 'no walkable outside point')

    # Walk away and come back: still there, still idle
    other = {'stacks':'foyer','stage':'lobby','dish':'line','booth':'bay'}[q['room']]
    await ev(pg, f"W.fading=false; {q['go']}('{other}'); 1")
    await pump(pg, 600); await hush(pg)
    await go_room(pg, q)
    await put(pg, fx, fy)
    await ev(pg, "W.__sqLog=[]; W.__fights=[]; 1")
    p2 = await ev(pg, SNAP)
    await pump(pg, 800)
    p3 = await ev(pg, SNAP)
    m2 = ((p3['x']-p2['x'])**2 + (p3['y']-p2['y'])**2) ** 0.5 if p2 and p3 and p2.get('x') is not None and p3.get('x') is not None else 99
    ok(f"{prefix} still there and idle after leaving and coming back",
       p3 and p3.get('has') and p3.get('key')==q['key'] and m2 <= 2 and not p3.get('dlg'),
       {'moved': m2, 'p3': p3})

    # Approach: enter SQ_RUSH_R, encounter starts (dialogue then stubbed fight)
    await ev(pg, "W.__sqLog=[]; W.__fights=[]; W.dlg=false; W.busy=false; 1")
    inside = await walkable_at(pg, hx, hy, fx, fy, 90, lo=40, hi=110)
    if not inside:
        # fallback: step from far toward holder until in range, via a close okAt
        inside = await ev(pg, f"""(function(){{
          var f=(W.sqProps||[]).find(function(o){{return o&&o.sqt;}}); if(!f) return null;
          for (var a=0;a<16;a++){{ var ang=a*Math.PI/8, x=f.x+Math.cos(ang)*80, y=f.y+Math.sin(ang)*80;
            if (okAt(x,y) && Math.hypot(x-f.x,y-f.y)<=110) return [Math.round(x),Math.round(y),Math.round(Math.hypot(x-f.x,y-f.y))]; }}
          return null; }})()""")
    ok(f"{prefix} has a walkable approach tile inside 115 px", bool(inside), inside)
    if inside:
        await put(pg, inside[0], inside[1])
        await pump(pg, 700)
        pIn = await ev(pg, SNAP)
        started = pIn and (pIn.get('dlg') or pIn.get('fights')>0 or pIn.get('hit')
                           or any('world:sq:rush' in s for s in (pIn.get('log') or [])))
        ok(f"{prefix} encounter starts when Ryo walks up (prox ~{inside[2]} px)", started, {'inside': inside, 'snap': pIn})
        # reward path still wired: advance the pre-fight lines so fight() (stubbed) receives sqItem
        await ev(pg, HOOK)
        await click_next(pg, 12)
        await pump(pg, 400)
        fights = await ev(pg, "W.__fights")
        ok(f"{prefix} fight is the same item-holder encounter ({q['id']})",
           isinstance(fights, list) and any(f.get('item')==q['id'] or (f.get('dgk') and q['sqp'] in str(f.get('dgk'))) for f in fights),
           fights)
    else:
        ok(f"{prefix} encounter starts when Ryo walks up", False, 'no inside tile')
        fights = []

    # Re-arm after backing off (no softlock if the start is cancelled)
    await hush(pg)
    await ev(pg, "W.__fights=[]; W.__sqLog=[]; 1")
    await go_room(pg, q)
    await put(pg, fx, fy)
    await pump(pg, 400)
    # interact() from tag range, before leaving it to the tick if possible
    await hush(pg)
    await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; W.paused=false; 1")
    await ev(pg, HOOK)
    inter = await ev(pg, f"""(function(){{
      var f=(W.sqProps||[]).find(function(o){{return o&&o.sqt;}});
      var t=(W.tagL||[]).find(function(q){{return q.key==='{q['key']}';}});
      if(!f||!t) return {{err:'missing'}};
      var ax=t.ax, ay=t.ay, R=t.R||95, x=null, y=null;
      for (var rad=Math.min(70, R-8); rad>=30 && x==null; rad-=8) {{
        for (var a=0;a<16;a++){{
          var x2=ax+Math.cos(a*Math.PI/8)*rad, y2=ay+Math.sin(a*Math.PI/8)*rad;
          if (okAt(x2,y2) && Math.hypot(x2-ax,y2-ay)<R) {{ x=x2; y=y2; break; }}
        }}
      }}
      if(x==null) return {{err:'no tile', R:R, ax:ax, ay:ay}};
      W.path=[]; W.ryo.v=0; W.ryo.x=x; W.ryo.y=y; place(W.ryo,0);
      W.__fights=[]; W.__sqLog=[];
      var used=interact();
      return {{used:used, d:Math.round(Math.hypot(ax-W.ryo.x,ay-W.ryo.y)), tagIn:Math.hypot(W.ryo.x-ax,W.ryo.y-ay)<R, dlg:!!W.dlg, fights:W.__fights.length, log:W.__sqLog.slice(), live:typeof tagsLive==='function'?tagsLive():null}};
    }})()""")
    ok(f"{prefix} interact() in tag range starts the encounter",
       inter and not inter.get('err') and (inter.get('used') or inter.get('dlg') or inter.get('fights')>0
       or any('world:sq:rush' in s for s in (inter.get('log') or []))), inter)

    if shots_dir:
        await hush(pg)
        await go_room(pg, q)
        await put(pg, fx, fy)
        await pump(pg, 200)
        dest = Path(shots_dir); dest.mkdir(parents=True, exist_ok=True)
        await pg.screenshot(path=str(dest / f"{label}_{q['id']}_far0.png"))
        await pump(pg, 1400)
        await pg.screenshot(path=str(dest / f"{label}_{q['id']}_far1.png"))

    return st, geo

GIVERS = [
    # npc id in HSTU, interior id, home x/y, loc label, whether they pace around that home
    dict(npc='kenta', room='hall', x=808, y=362, loc="Nurse's Hallway", walks=False, giver='Ishida Kenta'),
    dict(npc='yuto', room='hall', x=1320, y=440, loc="Nurse's Hallway", walks=True, giver='Sakai Yuto'),
    dict(npc='rikuf', room='c1a', x=410, y=420, loc='Class 1-A', walks=False, giver='Ono Riku'),
    dict(npc='ayaf', room='cmus', x=380, y=470, loc='Music Room', walks=True, giver='Kimura Aya'),
]

async def test_givers(pg):
    """t753u: the stay-put change must not move the side-quest GIVERS from their live spots."""
    src = await ev(pg, """(function(){
      return HSTU.map(function(h){ return {mb:h[0], npc:h[1], room:h[2], x:h[3], y:h[4], walks:!!h[7]}; });
    })()""")
    # exact live table (HSTU was not edited)
    expect = {g['npc']: g for g in GIVERS}
    # include the non-giver HSTU rows we must also leave alone
    want_all = [
      {'mb':'mb_lib','npc':'hina','room':'hall','x':770,'y':318,'walks':False},
      {'mb':'mb_lib','npc':'mio','room':'hall','x':842,'y':306,'walks':False},
      {'mb':'mb_lib','npc':'kenta','room':'hall','x':808,'y':362,'walks':False},
      {'mb':'mb_lib','npc':'yuto','room':'hall','x':1320,'y':440,'walks':True},
      {'mb':'mb_art','npc':'rikuf','room':'c1a','x':410,'y':420,'walks':False},
      {'mb':'mb_art','npc':'kaedef','room':'c1b','x':690,'y':330,'walks':False},
      {'mb':'mb_art','npc':'ayaf','room':'cmus','x':380,'y':470,'walks':True},
    ]
    ok('HSTU giver table is unchanged vs live (hallway / Class 1-A / Music Room)',
       src == want_all, src)

    await ev(pg, SETUP)
    await ev(pg, "if (typeof sqEnsureAll==='function') sqEnsureAll(); 1")

    # one visit per unique room
    rooms = []
    for g in GIVERS:
        if g['room'] not in [r[0] for r in rooms]:
            rooms.append((g['room'], [x for x in GIVERS if x['room']==g['room']]))
    for room, group in rooms:
        await ev(pg, "try{ if(W.inside) intExit(true) }catch(e){} W.fading=false; 1")
        await pump(pg, 400)
        rid = await ev(pg, f"(function(){{ try{{ intGo('{room}'); }}catch(e){{ return 'err '+e.message; }} return W.inside && W.inside.id; }})()")
        await pump(pg, 900)
        await click_next(pg, 6)
        await hush(pg)
        await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; 1")
        ok(f"entered giver room {room}", rid==room, rid)
        info = await ev(pg, """(function(){
          var out={id:W.inside&&W.inside.id, stu:[], sqfoe:!!document.querySelector('.sqfoe'), props:(W.sqProps||[]).length};
          (W.intStu||[]).forEach(function(s){
            var npc=s.el&&s.el.dataset.npc;
            out.stu.push({npc:npc, x:Math.round(s.x), y:Math.round(s.y),
              home:s.hsw?{x:Math.round(s.hsw.hx), y:Math.round(s.hsw.hy)}:null,
              sqt:!!s.sqt, cls:s.el&&s.el.className});
          });
          return out;
        })()""")
        ok(f"{room}: no item-carrier (.sqfoe / sqProps) in the giver room",
           info and not info.get('sqfoe') and info.get('props')==0, info)
        for g in group:
            row = next((s for s in (info.get('stu') or []) if s['npc']==g['npc'] or s['npc']==g['npc'].replace('f','')), None)
            ok(f"{g['giver']} is in {g['loc']} ({room})", bool(row), info)
            if not row:
                continue
            # standing givers: exact home tile. Walkers: roam origin is the live home, and they stay in this room.
            if g['walks']:
                home = row.get('home') or {}
                ok(f"{g['giver']} roam origin stays at live home ({g['x']},{g['y']}) in {g['loc']}",
                   home.get('x')==g['x'] and home.get('y')==g['y'], row)
                dist = ((row['x']-g['x'])**2 + (row['y']-g['y'])**2) ** 0.5
                ok(f"{g['giver']} is pacing in {g['loc']} (not running at Ryo; within roam radius)",
                   dist <= 180 and not row.get('sqt'), {'dist': round(dist,1), 'row': row})
            else:
                d = ((row['x']-g['x'])**2 + (row['y']-g['y'])**2) ** 0.5
                ok(f"{g['giver']} stands at the live tile ({g['x']},{g['y']}) in {g['loc']}",
                   d <= 2 and not row.get('sqt'), row)

async def test_reload_and_ngp(pg, p, ctx):

    q = QUESTS[2]  # cafeteria — the one Erik named first
    await arm_quest(pg, q)
    await ev(pg, "save(); 1")
    # reload mid-state (kills done, item not taken)
    await pg.reload(); await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500)
    await skipall(pg, 10); await hush(pg)
    await ev(pg, "root.FFF_NO_TUT=1; 1")
    st = await ev(pg, f"(function(){{ var s=sqState('{q['id']}'); return {{st:s.st,kills:s.kills,item:s.item,ch:SAVE.chapter}}; }})()")
    ok("save/reload keeps mid-state (riku ready for item, not taken)",
       st and st.get('st')==2 and st.get('kills')>=q['need'] and st.get('item')==0, st)
    await ev(pg, HOOK)
    await go_room(pg, q)
    geo = await ev(pg, FAR)
    snap = await ev(pg, SNAP)
    ok("save/reload: holder still spawns in the Dish Room", snap and snap.get('has') and snap.get('key')==q['key'], snap)
    if geo and geo.get('far'):
        await put(pg, geo['far'][0], geo['far'][1])
        p0 = await ev(pg, SNAP); await pump(pg, 1200); p1 = await ev(pg, SNAP)
        moved = ((p1['x']-p0['x'])**2 + (p1['y']-p0['y'])**2) ** 0.5 if p0 and p1 and p0.get('x') is not None else 99
        ok("save/reload: holder still stays put", moved <= 2 and not (p1 and p1.get('chase')), {'moved': moved, 'p1': p1})

    # NG+: wipe + re-arm with ngp flag should still stay put
    await hush(pg)
    ng = await ev(pg, """(function(){
      SAVE.ngp=1; if (typeof sqWipe==='function') sqWipe('c1');
      try{ var L=libS(); L.kenta=1; }catch(e){}
      if (typeof sqEnsureAll==='function') sqEnsureAll();
      return {ngp:SAVE.ngp|0, st:sqState('sq_riku').st};
    })()""")
    await ev(pg, SETUP)
    await ev(pg, "SAVE.ngp=1; 1")
    await arm_quest(pg, q)
    await go_room(pg, q)
    geo = await ev(pg, FAR)
    snap = await ev(pg, SNAP)
    ok("NG+: holder still spawns after a c1 wipe + re-arm", snap and snap.get('has') and snap.get('key')==q['key'], {'ng': ng, 'snap': snap})
    if geo and geo.get('far'):
        await put(pg, geo['far'][0], geo['far'][1])
        p0 = await ev(pg, SNAP); await pump(pg, 1200); p1 = await ev(pg, SNAP)
        moved = ((p1['x']-p0['x'])**2 + (p1['y']-p0['y'])**2) ** 0.5 if p0 and p1 and p0.get('x') is not None else 99
        ok("NG+: holder stays put", moved <= 2 and not (p1 and p1.get('chase')), {'moved': moved})

    # API: Ch1 vs C2 gate
    gate = await ev(pg, """(function(){
      var fn=typeof sqCh1Hold==='function'?sqCh1Hold:(root.SIDEQ_API&&SIDEQ_API.sqCh1Hold);
      if(!fn) return {err:'no sqCh1Hold'};
      return {bout:!!fn({sqp:'bout'}), drum:!!fn({sqp:'drum'}), rations:!!fn({sqp:'rations'}), spikes:!!fn({sqp:'spikes'}),
              ledger:!fn({sqp:'ledger'}), kampo:!fn({sqp:'kampo'}), none:!fn({sqp:'x'}), empty:!fn(null)};
    })()""")
    ok("sqCh1Hold is true only for the four Ch1 holder props (C2 rush stays)",
       gate and gate.get('bout') and gate.get('drum') and gate.get('rations') and gate.get('spikes')
       and gate.get('ledger') and gate.get('kampo') and gate.get('none') and gate.get('empty'), gate)

SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""
def fps_of(ft):
    ft = ft[2:]
    return round(1000 * len(ft) / sum(ft), 1) if ft else 0

async def measure(pg, cdp, walk_js, ms=4000):
    if walk_js:
        await ev(pg, walk_js)
        await pump(pg, 200)
    m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await pg.evaluate(SAMPLER)
    await pg.wait_for_timeout(ms)
    ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
    m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return {'fps': fps_of(ft), 'heat': heat, 'heap_mb': round(m1['JSHeapUsedSize'] / 1e6, 1), 'n': len(ft or [])}

async def run_perf(p, tree, port, thr, tag):
    h = serve(tree, port)
    b, ctx, pg, errs = await boot(p, tree, port)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    if thr > 1:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    q = QUESTS[2]
    await arm_quest(pg, q)
    await go_room(pg, q)
    geo = await ev(pg, FAR)
    # stand in the room (room fps)
    if geo and geo.get('far'):
        await put(pg, geo['far'][0], geo['far'][1])
    room = await measure(pg, cdp, None, 4000)
    # walk across the room
    walk_js = None
    if geo and geo.get('far'):
        hx, hy = geo['hx'], geo['hy']
        # walk a long path that stays outside rush range
        walk_js = f"(function(){{ var f=(W.sqProps||[]).find(function(o){{return o&&o.sqt;}}); var x={geo['far'][0]}, y={geo['far'][1]}; if(f){{ var d=Math.hypot(x-f.x,y-f.y); if(d<180){{ x=f.x+((x-f.x)/d)*240; y=f.y+((y-f.y)/d)*240; }} }} W.path=[]; W.ryo.x=x; W.ryo.y=y; place(W.ryo,0); walkTo({geo['far'][0]}, {geo['far'][1]}, true, false); return 1; }})()"
    walk = await measure(pg, cdp, walk_js, 4000)
    await b.close(); h.shutdown()
    return {'tag': tag, 'thr': thr, 'room': room, 'walk': walk, 'errs': errs}

async def shoot_live(p, live_tree, shots_dir):
    port = PORT + 17
    h = serve(live_tree, port)
    b, ctx, pg, errs = await boot(p, live_tree, port)
    dest = Path(shots_dir); dest.mkdir(parents=True, exist_ok=True)
    for q in QUESTS:
        await arm_quest(pg, q)
        await go_room(pg, q)
        geo = await ev(pg, FAR)
        if not (geo and geo.get('far')):
            continue
        await put(pg, geo['far'][0], geo['far'][1])
        await pump(pg, 200)
        await pg.screenshot(path=str(dest / f"before_{q['id']}_far0.png"))
        await pump(pg, 1400)
        await pg.screenshot(path=str(dest / f"before_{q['id']}_far1.png"))
    await b.close(); h.shutdown()
    return errs

async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p, root, PORT)
        # helper exists
        has = await ev(pg, "typeof sqCh1Hold==='function' || !!(root.SIDEQ_API && SIDEQ_API.sqCh1Hold)")
        ok("sqCh1Hold is defined (shared Ch1 stay-put path)", has is True or has == 1, has)
        for q in QUESTS:
            await run_quest(pg, q, shots_dir=SHOTS, label=LABEL)
        await test_givers(pg)
        await test_reload_and_ngp(pg, p, ctx)
        ok("no page errors during holder tests", not errs, errs)
        await b.close()

        if SHOTS and LIVE:
            lerr = await shoot_live(p, Path(LIVE), SHOTS)
            ok("live before-shots captured without page errors", not lerr, lerr)

        if PERF:
            # live vs branch, 1x then 4x (one rep each if load is high, else 2 at 4x)
            live_tree = Path(LIVE) if LIVE else Path('/workspace/fff-testenv/live')
            out = []
            reps_4 = 2
            for thr in (1, 4):
                reps = reps_4 if thr == 4 else 1
                for rep in range(reps):
                    for i, (tag, tree) in enumerate((('live', live_tree), ('branch', root))):
                        while os.getloadavg()[0] > 6:
                            print(f"wait load {os.getloadavg()[0]:.2f}", flush=True)
                            time.sleep(15)
                        r = await run_perf(p, tree, PORT + 30 + i + 2 * rep + 10 * thr, thr, tag)
                        r['rep'] = rep
                        out.append(r)
                        print(json.dumps({k: r[k] for k in ('tag','thr','rep','room','walk')}), flush=True)
            # medians
            def med(vals):
                s=sorted(vals); n=len(s)
                return s[n//2] if n else None
            summary = {}
            for thr in (1, 4):
                for scene in ('room', 'walk'):
                    for tag in ('live', 'branch'):
                        rows = [r for r in out if r['thr']==thr and r['tag']==tag]
                        fps = med([r[scene]['fps'] for r in rows])
                        heat = med([r[scene]['heat'] for r in rows])
                        summary[f'{tag}_{scene}_{thr}x'] = {'fps': fps, 'heat': heat}
            if SHOTS:
                Path(SHOTS, 'perf.json').write_text(json.dumps({'runs': out, 'summary': summary}, indent=1))
            print('PERF', json.dumps(summary), flush=True)
            # gates vs live (report; fail only if branch misses absolute floors or 4x heat +5)
            br_room_1 = summary.get('branch_room_1x') or {}
            br_walk_1 = summary.get('branch_walk_1x') or {}
            br_room_4 = summary.get('branch_room_4x') or {}
            lv_room_4 = summary.get('live_room_4x') or {}
            ok("perf: rooms 55+ fps (1x)", (br_room_1.get('fps') or 0) >= 55, br_room_1)
            ok("perf: walks 50+ fps (1x)", (br_walk_1.get('fps') or 0) >= 50, br_walk_1)
            if br_room_4.get('heat') is not None and lv_room_4.get('heat') is not None:
                dh = br_room_4['heat'] - lv_room_4['heat']
                ok("perf: heat at 4x no more than +5 vs live", dh <= 5, {'dheat': dh, 'branch': br_room_4, 'live': lv_room_4})

    h.shutdown()
    fails = [r for r in RES if not r[0]]
    print(f"\n{len(RES)-len(fails)}/{len(RES)} passed", flush=True)
    if fails:
        print("FAILED:", file=sys.stderr)
        for f in fails:
            print(" -", f[1], f[2], file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
