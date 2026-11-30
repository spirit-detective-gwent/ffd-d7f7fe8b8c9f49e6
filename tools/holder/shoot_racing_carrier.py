#!/workspace/pwenv/bin/python3
"""t753u: clear before/after GIF of the Ch1 racing side-quest item CARRIER
(Tanaka Kenji / bully1, holding Yuto's track spikes in the Timing Booth).

Frames Ryo and the carrier together. Live: he runs at Ryo. Branch: he stays put.
usage: shoot_racing_carrier.py BRANCH [port] [--live TREE] [--out GIF]
"""
import asyncio, functools, http.server, socket, socketserver, sys, threading, time
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont

args = sys.argv[1:]
def opt(name, flag=False):
    if name in args:
        i = args.index(name)
        if flag:
            del args[i]; return True
        v = args[i+1]; del args[i:i+2]; return v
    return False if flag else None

OUT = Path(opt('--out') or '/workspace/fff-testenv/out/v6568/review_holder/racing_carrier_before_after.gif')
LIVE = Path(opt('--live') or '/workspace/fff-testenv/live')
FRAMEDIR = Path(opt('--frames') or '/workspace/fff-testenv/out/v6568/review_holder/racing_frames')
root = Path(args[0] if args else '/workspace/fff-testenv/out/v6568/holder').resolve()
PORT = int(args[1]) if len(args) > 1 else None
if PORT is None:
    _s = socket.socket(); _s.bind(('127.0.0.1', 0)); PORT = _s.getsockname()[1]; _s.close()

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(rt, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (rt / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(rt)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Close|OK|Got it)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}
try{if(typeof autoSet==='function')autoSet(false)}catch(eA){}
try{if(typeof commentHide==='function')commentHide()}catch(e3){}
W.autoTok=(W.autoTok|0)+1;W.scGen=(W.scGen|0)+1;
try{close()}catch(e2){}
W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.qBusy=0;W.path=[];W.runUp=false;W.fading=false;
try{while((W.scr|0)>0)sLock(0)}catch(e5){}
var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';}
var w=document.getElementById('wintro');if(w)w.remove();
var q=document.getElementById('qmap');if(q)q.remove();
var b=document.getElementById('wquest');if(b)b.remove();
try{if(typeof FFF_SCAM!=='undefined'&&FFF_SCAM.clear)FFF_SCAM.clear()}catch(e7){}
document.body.classList.remove('fff-dlg-on');
return 1})()"""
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
  var s=sqState('sq_yuto'); s.st=2; s.kills=4; s.item=0; save();
  return 1;
})()"""

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)

async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(180); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(180)
    await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Close'&&e.offsetParent);if(b)b.click()})()")

async def click_next(pg, n=8):
    for i in range(n):
        nhit = await pg.evaluate(NEXT)
        if not nhit:
            c = await pg.evaluate(SK)
            if c: await pg.touchscreen.tap(*c)
            else: break
        await pg.wait_for_timeout(160)

async def boot(p, rt, port):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True,
      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg = await ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500)
    await skipall(pg, 12); await ev(pg, HUSH)
    return b, ctx, pg, errs

FRAME_MS = [0, 250, 500, 750, 1000, 1250, 1500]

PLACE = """(function(){
  try{if(typeof commentHide==='function')commentHide()}catch(e){}
  var f=(W.sqProps||[]).find(function(o){return o&&o.sqt&&o.el&&o.el.isConnected;});
  if(!f) return {err:'no carrier'};
  var hx=f.x, hy=f.y, pick=null;
  // prefer a walkable tile ~220 px south of the carrier (same aisle, both stay in a tall phone frame)
  var tries=[];
  for (var dy=260; dy>=170; dy-=10) tries.push([hx, hy+dy]);
  for (var dx=-80; dx<=80; dx+=20) for (var dy=260; dy>=170; dy-=16) tries.push([hx+dx, hy+dy]);
  for (var i=0;i<tries.length;i++){
    var x=tries[i][0], y=tries[i][1], d=Math.hypot(x-hx,y-hy);
    if (typeof okAt==='function' && okAt(x,y) && d>160 && d<300) { pick=[x,y,d]; break; }
  }
  if(!pick) return {err:'no tile', hx:hx, hy:hy};
  W.path=[]; W.ryo.v=0; W.run=false; W.ryo.x=pick[0]; W.ryo.y=pick[1]; place(W.ryo,0);
  if (W.aoi){ W.aoi.x=pick[0]-28; W.aoi.y=pick[1]+8; place(W.aoi,0); }
  // lock the camera on the midpoint so both Ryo and the carrier stay in frame
  var mx=(f.x+W.ryo.x)/2, my=(f.y+W.ryo.y)/2;
  W.pan = { run: function(){} };
  W.cam.x = mx - W.vw / (2 * W.S);
  W.cam.y = my - W.vh / (2 * W.S) + 20;
  if (typeof camera==='function') camera(true);
  return {hx:Math.round(hx), hy:Math.round(hy), rx:Math.round(W.ryo.x), ry:Math.round(W.ryo.y), d:Math.round(pick[2]), sqp:f.sqt&&f.sqt.sqp, spr:f.sqt&&f.sqt.sqf};
})()"""

SNAP = """(function(){
  var f=(W.sqProps||[]).find(function(o){return o&&o.sqt&&o.el&&o.el.isConnected;});
  return f?{x:Math.round(f.x),y:Math.round(f.y),d:Math.round(Math.hypot(f.x-W.ryo.x,f.y-W.ryo.y)),chase:!!f.sqChasing,hit:!!f.sqHit}:null;
})()"""

async def setup_booth(pg):
    await ev(pg, SETUP)
    await ev(pg, "W.fading=false; fldGo('booth'); 1")
    await pg.wait_for_timeout(800)
    await skipall(pg, 6); await click_next(pg, 8); await ev(pg, HUSH)
    await ev(pg, "W.dlg=false; W.busy=false; W.cut=false; W.paused=false; 1")
    await ev(pg, SETUP)
    await ev(pg, "if (typeof tagsBuild==='function') tagsBuild(); if (typeof sqPropsSync==='function') sqPropsSync(); 1")
    await pg.wait_for_timeout(250)
    await ev(pg, HUSH)
    await ev(pg, "W.dlg=false; W.busy=false; 1")
    geo = await ev(pg, PLACE)
    await ev(pg, "if (typeof camera==='function') camera(true); 1")
    await pg.wait_for_timeout(80)
    return geo

async def capture(p, tree, port, tag, framedir):
    h = serve(tree, port)
    b, ctx, pg, errs = await boot(p, tree, port)
    geo = await setup_booth(pg)
    print(tag, 'geo', geo, 'errs', errs[:2], flush=True)
    paths = []
    t0 = time.time()
    # t=0 immediately
    dest = framedir / f'{tag}_000.png'
    await pg.screenshot(path=str(dest)); paths.append(dest)
    snaps = [await ev(pg, SNAP)]
    elapsed = 0
    for ms in FRAME_MS[1:]:
        wait = ms - elapsed
        if wait > 0:
            await pg.wait_for_timeout(wait)
        elapsed = ms
        # re-assert cam lock (follow may have moved it before W.pan settled)
        await ev(pg, "if(W.pan && typeof camera==='function') camera(true); 1")
        dest = framedir / f'{tag}_{ms:03d}.png'
        await pg.screenshot(path=str(dest)); paths.append(dest)
        snaps.append(await ev(pg, SNAP))
    await b.close(); h.shutdown()
    return {'geo': geo, 'snaps': snaps, 'paths': paths, 'errs': errs}

def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if Path(p).exists():
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def banner(im, lines, color=(255,230,180)):
    im = im.convert('RGB')
    d = ImageDraw.Draw(im)
    bar_h = 58
    d.rectangle([0, 0, im.width, bar_h], fill=(8, 6, 8))
    f1, f2 = font(16), font(13)
    d.text((10, 6), lines[0], fill=color, font=f1)
    if len(lines) > 1:
        d.text((10, 30), lines[1], fill=(210, 210, 210), font=f2)
    return im

def compose(live_paths, br_paths, out):
    frames = []
    times = FRAME_MS
    for i, (lp, bp) in enumerate(zip(live_paths, br_paths)):
        L = banner(Image.open(lp), [f'LIVE  t={times[i]/1000:.2f}s', 'Tanaka Kenji runs at Ryo with the spikes'])
        B = banner(Image.open(bp), [f'BRANCH  t={times[i]/1000:.2f}s', 'Same carrier stays put until you walk up'], color=(180, 255, 200))
        gap = 8
        canvas = Image.new('RGB', (L.width + B.width + gap, L.height + 36), (16, 14, 14))
        canvas.paste(L, (0, 36)); canvas.paste(B, (L.width + gap, 36))
        d = ImageDraw.Draw(canvas)
        d.rectangle([0, 0, canvas.width, 36], fill=(0, 0, 0))
        d.text((10, 8), 'Ch1 racing side quest — Timing Booth item carrier (not Yuto the giver)', fill=(255, 230, 180), font=font(15))
        frames.append(canvas)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    # hold the last frame a bit longer
    dur = [220] * (len(frames) - 1) + [900]
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=dur, loop=0, optimize=True)
    print('wrote', out, frames[0].size, 'frames', len(frames))

async def main():
    FRAMEDIR.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        live = await capture(p, LIVE, PORT, 'live', FRAMEDIR)
        br = await capture(p, root, PORT + 1, 'branch', FRAMEDIR)
    compose(live['paths'], br['paths'], OUT)
    # movement summary
    def run(snaps):
        if not snaps or not snaps[0]: return None
        a, b = snaps[0], snaps[-1]
        return {'start': (a['x'], a['y']), 'end': (b['x'], b['y']),
                'moved': round(((b['x']-a['x'])**2+(b['y']-a['y'])**2)**0.5, 1),
                'chase': any(s and s.get('chase') for s in snaps)}
    print('LIVE  ', run(live['snaps']))
    print('BRANCH', run(br['snaps']))
    if live['errs'] or br['errs']:
        print('page errors live', live['errs'][:3], 'branch', br['errs'][:3])

if __name__ == '__main__':
    asyncio.run(main())
