#!/workspace/pwenv/bin/python3
"""Shared headless harness for v6568-oldwoman."""
import asyncio, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright

INDEX = Path(os.environ.get('FFD_INDEX', '/workspace/fff-testenv/out/v6568/oldwoman/index.html'))

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}
try{if(typeof c2AbortTalk==='function')c2AbortTalk()}catch(e){}
W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];
var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};
var q=document.getElementById('wquest');if(q){q.className='';q.style.display='none'};
return 1})()"""

SETUP = r"""(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='balanced'; SAVE.bond.lock=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.f=st.f||{}; st.q=st.q||{};
  st.e.run_fac='arc'; st.e.genji=1; st.e.arrive=1; st.e.gymIn=1;
  st.e.c2sRep=1; st.e.c2lMap=1; st.e.sealKnown=1; st.e.roam=1;
  st.q.cq2_arrive=9; st.q.cq2_hq=9; st.q.cq2_scout=9;
  st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
  st.f.nq_u_0=1; st.f.nq_u_1=1;
  try { c2QSync(); save(); } catch(e){}
  return { room: (typeof c2Room==='function'&&c2Room()), f: !!(st.f.nq_u_0 && st.f.nq_u_1) };
})()"""

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""

INSPECT = r"""(function(){
  var tome=null, i, s, who;
  (W.ints||[]).forEach(function(s){
    who=(s&&s.el&&s.el.dataset&&(s.el.dataset.npc||s.el.dataset.who))||(s&&s.nqid)||'';
    if(who==='nq_tome' && s.el && s.el.parentNode && !s.gone) tome=s;
  });
  var tags=(W.tagL||[]).filter(function(t){ return t && t.lab==='Talk'; }).map(function(t){
    return { key:t.key, lab:t.lab, x:t.x, y:t.y, ax:t.ax, ay:t.ay, fol:t.fol||'',
      obj:!!t.obj, r1: (t.act&&t.act.int) || '' };
  });
  var tomeTag=(W.tagL||[]).find(function(t){ return t && (t.key||'').indexOf('nq_tome')>=0; });
  var ph=(typeof SPH==='number')?SPH:86;
  var k=tome && (tome.k!=null?tome.k:((typeof C2K!=='undefined'&&C2K.nq_tome)||1));
  var sit=!!(tome && tome.nqSit);
  var head=tome ? (tome.y - ph*k*(sit?0.70:1) - 8) : null;
  var feetY=tome ? tome.y : null;
  var el=tome && tome.el;
  var box=el && el.getBoundingClientRect();
  var bub=null;
  if(tomeTag && tomeTag.el){
    var tb=tomeTag.el.querySelector('span.tb') || tomeTag.el;
    var br=tb.getBoundingClientRect();
    var sr=el && el.getBoundingClientRect();
    bub={ tagY:tomeTag.y, tagX:tomeTag.x, bubTop:br.top, bubBot:br.bottom,
          sprTop: sr?sr.top:null, sprBot: sr?sr.bottom:null,
          above: sr ? (br.bottom <= sr.top + 8) : null,
          atFeet: feetY!=null ? (Math.abs(tomeTag.y - feetY) < 20) : null };
  }
  var spot=null;
  try {
    var D=W.inside && INT[W.inside.id];
    (D&&D.spots||[]).forEach(function(sp){ if(sp.id==='nq_tome') spot={r:sp.r, at:sp.at, lab:sp.lab}; });
  } catch(e){}
  return {
    room: (typeof c2Room==='function'&&c2Room()) || (W.inside&&W.inside.c2) || null,
    inside: W.inside && W.inside.id,
    tome: tome ? { x:tome.x, y:tome.y, k:k, head:head, ph:ph, h: Math.round(ph*k), sit:sit,
      sheet:(tome.loop&&tome.loop.sh)||(tome.el&&tome.el.dataset&&tome.el.dataset.bw)||'' } : null,
    tomeTag: tomeTag ? { key:tomeTag.key, x:tomeTag.x, y:tomeTag.y, ax:tomeTag.ax, ay:tomeTag.ay, fol:tomeTag.fol||'', lab:tomeTag.lab } : null,
    bub: bub,
    spot: spot,
    talkN: tags.length,
    talks: tags,
    guards: (W.ints||[]).filter(function(s){ return s && s.nqGd && !s.gone; }).map(function(s){ return { id:s.nqGd, x:s.x, y:s.y }; }),
    noren: !!(document.getElementById('nq_tome_noren')),
    atWalkable: (function(){
      if(!spot || !spot.at) return null;
      var x=spot.at[0], y=spot.at[1], D=W.inside && INT[W.inside.id], ok=false, i, b;
      (D&&D.open||[]).forEach(function(r){ if(x>=r[0]&&y>=r[1]&&x<r[2]&&y<r[3]) ok=true; });
      (D&&D.block||[]).forEach(function(r){ if(x>=r[0]&&y>=r[1]&&x<r[2]&&y<r[3]) ok=false; });
      return ok;
    })()
  };
})()"""

class Game:
    def __init__(self, port=None, out='/workspace/fff-testenv/out/v6568/review_oldwoman', index=None, throttle=None):
        self.throttle = throttle
        import socket as _s
        _k = _s.socket(); _k.bind(('127.0.0.1', 0)); fp = _k.getsockname()[1]; _k.close()
        self.port = port or int(os.environ.get('PORT', fp))
        self.out = Path(out); self.out.mkdir(parents=True, exist_ok=True)
        self.index = Path(index or os.environ.get('FFD_INDEX', str(INDEX)))
        self.errs = []

    async def __aenter__(self):
        class Handler(Q):
            index_path = self.index
            def do_GET(self):
                if self.path.split('?', 1)[0] in ('/', '/index.html'):
                    raw = self.index_path.read_bytes()
                    raw = raw.replace(b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};' + b'root.WORLD_API = {', 1)
                    if b'root.__ev=' not in raw:
                        raw = raw.replace(b'root.FFF_13U = { CONTEST', b'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
                    self.send_response(200)
                    self.send_header('Content-Type', 'text/html; charset=utf-8')
                    self.send_header('Content-Length', str(len(raw)))
                    self.send_header('Cache-Control', 'no-store')
                    self.end_headers(); self.wfile.write(raw); return
                return super().do_GET()
        self.srv = TS(('127.0.0.1', self.port), functools.partial(Handler, directory=str(self.index.parent)))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.p = await async_playwright().start()
        self.b = await self.p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        kw = {}
        if os.environ.get('VID'):
            kw['record_video_dir'] = os.environ['VID']
            kw['record_video_size'] = {'width': 390, 'height': 844}
        self.ctx = await self.b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                                            device_scale_factor=float(os.environ.get('DSF', '1')), **kw)
        self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        if self.throttle:
            self.cdp = await self.ctx.new_cdp_session(self.pg)
            await self.cdp.send('Emulation.setCPUThrottlingRate', {'rate': self.throttle})
        self.pg.on('console', lambda m: (m.type == 'error') and self.errs.append('console:' + m.text[:300]))
        await self.pg.goto(f'http://127.0.0.1:{self.port}/index.html', timeout=120000)
        await self.pg.wait_for_timeout(2800)
        return self

    async def __aexit__(self, *a):
        try:
            await self.b.close(); await self.p.stop()
        finally:
            self.srv.shutdown(); self.srv.server_close()

    async def ev(self, code):
        return await self.pg.evaluate(
            "(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}",
            code)

    async def wait(self, ms):
        await self.pg.wait_for_timeout(ms)

    async def skipall(self, n=10):
        for i in range(n):
            c = await self.pg.evaluate(SK)
            if not c:
                await self.wait(200)
                c = await self.pg.evaluate(SK)
                if not c:
                    break
            await self.pg.touchscreen.tap(*c)
            await self.wait(250)

    async def boot_ch2(self):
        await self.pg.evaluate("WORLD_API.enter(true)")
        await self.wait(1200)
        await self.skipall()
        await self.ev("root.FFF_NO_TUT=1")
        await self.pg.evaluate("WORLD_API.c2Begin(true)")
        await self.wait(2000)
        await self.skipall()
        await self.ev(HUSH)
        return await self.ev(SETUP)

    async def go_sentoU(self, at=None):
        at = at or [2020, 1120, 0]
        await self.ev(HUSH)
        r = await self.ev(
            "(function(){ try{ c2Go('sentoU', [%d,%d,%d]); }catch(e){ return {err:String(e&&e.message||e)}; } return { room:c2Room(), id:W.inside&&W.inside.id }; })()"
            % (at[0], at[1], at[2] if len(at) > 2 else 0))
        await self.wait(1400)
        await self.ev(HUSH)
        # stand near Tome, camera on her
        await self.ev("""(function(){
          if(W.ryo){ W.ryo.x=2020; W.ryo.y=1120; W.ryo.v=0; W.path=[]; try{place(W.ryo,0);}catch(e){} }
          if(W.aoi){ W.aoi.x=1960; W.aoi.y=1120; try{place(W.aoi,0);}catch(e){} }
          try{ if(typeof tagsBuild==='function'){ W.tagSig=''; tagsBuild(); } }catch(e){}
          try{ if(typeof tagsFrame==='function') tagsFrame(); }catch(e){}
          try{
            if(typeof g38CamAt==='function') g38CamAt(2020, 960);
            else if(W.cam){ W.cam.x=2020-195; W.cam.y=960-422; }
          }catch(e){}
          return 1;
        })()""")
        await self.wait(400)
        try:
            await self.ev("if(typeof tagsFrame==='function') tagsFrame(); 1")
        except Exception:
            pass
        return r

    async def inspect(self):
        return await self.ev(INSPECT)

    async def shot(self, name):
        p = self.out / (name + '.png')
        await self.pg.screenshot(path=str(p), type='png')
        return str(p)
