#!/workspace/pwenv/bin/python3
"""GGD-164 regression + walk-it-like-Erik: the Coin Laundry door (Ch2 town) is part of the building.
Ryo walks up to it and along the façade with the stick (shut and open), from both sides and head-on.
He must never stand inside the door/wall (feet stay on the sidewalk, y >= 2610) and must always draw
IN FRONT of the door (same sprite layer #wisp, z above the door's). Then he enters and leaves by the door.
usage: test_ln_door.py <tree> [shots_dir]   (exit 1 on any FAIL)"""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright
root = Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof c2AbortTalk==='function')c2AbortTalk()}catch(e){}try{if(typeof scKill==='function')scKill()}catch(e2){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};var t=document.getElementById('c2trans');if(t)t.remove();return 1})()"""
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes().replace(b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};root.WORLD_API = {', 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    s = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
async def ev(pg, c):
    return await pg.evaluate("(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", c)
async def skipall(pg, n=10):
    for _ in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(280); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(280)
R = []
def ok(name, cond, detail=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + json.dumps(detail, default=str)[:500]), flush=True)
SAMPLE = """(function(){var d=document.getElementById('lnDoor'), r=W.ryo; if(!d) return null;
  var dz=+d.style.zIndex, rz=+r.el.style.zIndex, same=d.parentNode===r.el.parentNode;
  return {x:Math.round(r.x), y:Math.round(r.y), rz:rz, dz:dz, same:same, host:d.parentNode&&d.parentNode.id, under:r.x>1380&&r.x<1480,
          front: same ? rz>dz : false}})()"""
async def drive(pg, start, vec, ms=2400, shot=None, shot_at=None):
    await ev(pg, f"W.ryo.x={start[0]}; W.ryo.y={start[1]}; W.path=[]; place(W.ryo,0); window.FFF_STICK_V=[{vec[0]},{vec[1]}]; 1")
    out = []
    for k in range(ms // 150):
        await pg.wait_for_timeout(150)
        s = await ev(pg, SAMPLE); out.append(s)
        if shot and shot_at and s and shot_at(s) and not (OUT / shot).exists(): await pg.screenshot(path=str(OUT / shot))
    await ev(pg, "window.FFF_STICK_V=null; 1"); await pg.wait_for_timeout(250)
    if shot and OUT and not (OUT / shot).exists(): await pg.screenshot(path=str(OUT / shot))
    return [s for s in out if s]
async def main():
    s = serve(); port = s.server_address[1]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3500)
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg)
        await ev(pg, "root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await ev(pg, HUSH)
        await ev(pg, "(function(){SAVE.chapter=2;SAVE.ch1=1;var S=c2S();S.e=S.e||{};S.e.genji=1;S.e.roam=1;S.e.c2lMap=1;if(S.e.ln)S.e.ln.open=0;return 1})()")
        await ev(pg, "c2Enter('town'); 1"); await pg.wait_for_timeout(1300); await ev(pg, HUSH)
        for state in ('shut', 'open'):
            await ev(pg, f"(function(){{var e=c2S().e; e.ln=e.ln||{{}}; e.ln.open={1 if state=='open' else 0}; FFF_LN.placeDoor(); return 1}})()")
            await pg.wait_for_timeout(300)
            d = await ev(pg, "(function(){var d=document.getElementById('lnDoor');return d?{k:d.dataset.k,host:d.parentNode.id,z:d.style.zIndex}:null})()")
            ok(f'[{state}] door is drawn in the sprite layer (#wisp) like the other façade props', d and d.get('host') == 'wisp' and d.get('k') == state, d)
            pre = 'a' if state == 'shut' else 'b'
            runs = {
                'head-on (up into the door)': await drive(pg, (1430, 2680), (0, -1), shot=f'{pre}1_{state}_headon.png'),
                'from the left, sliding along the façade': await drive(pg, (1300, 2625), (1, -0.35), shot=f'{pre}2_{state}_from_left.png', shot_at=lambda s: 1405 <= s['x'] <= 1440),
                'from the right side (diagonal up-left)': await drive(pg, (1480, 2700), (-0.5, -1), shot=f'{pre}3_{state}_from_right.png'),
            }
            for nm, ss in runs.items():
                under = [x for x in ss if x['under']]
                ok(f'[{state}] {nm}: reached the door', len(under) > 0, ss[-3:])
                ok(f'[{state}] {nm}: feet never go inside the door / wall (y >= 2610)', all(x['y'] >= 2610 for x in ss), [x for x in ss if x['y'] < 2610][:3])
                ok(f'[{state}] {nm}: Ryo always draws in front of the door', under and all(x['front'] for x in under), [x for x in under if not x['front']][:3])
        # open door still works: tap Enter, then leave by the door
        await ev(pg, "W.ryo.x=1430; W.ryo.y=2660; W.path=[]; place(W.ryo,0); 1"); await pg.wait_for_timeout(300)
        r = await ev(pg, "(function(){ try{ c2Enter('laundry'); }catch(e){ return {err:String(e)} } return {room:c2Room()} })()")
        await pg.wait_for_timeout(1500); await skipall(pg, 4); await ev(pg, HUSH)
        rin = await ev(pg, "c2Room()")
        await ev(pg, "c2Enter('town'); 1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        back = await ev(pg, "(function(){var d=document.getElementById('lnDoor');return {room:c2Room(), door:!!d, host:d&&d.parentNode.id, n:document.querySelectorAll('#lnDoor').length}})()")
        ok('enter the laundry and come back out: door is back once, in #wisp', rin == 'laundry' and back and back.get('room') == 'town' and back.get('n') == 1 and back.get('host') == 'wisp', {'in': rin, 'back': back})
        ok('no page errors', not errs, errs[:4])
        await b.close()
    s.shutdown()
    f = [x for x in R if not x[1]]; print('---'); print('%d/%d passed' % (len(R) - len(f), len(R)))
    sys.exit(1 if f else 0)
asyncio.run(main())
