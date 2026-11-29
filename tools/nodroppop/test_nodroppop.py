#!/workspace/pwenv/bin/python3
"""v6568-nodroppop (Erik t905u): enemy drops (Ch1 + Ch2 street foes and minis) no longer show the centre '+1 Gauze/Tape/herb' pill
(#wmatpop); the top-right material chips (#wmats, matFlo) still fill up and tick. The nurse-cabinet restock pill is not an enemy drop and stays.
usage: test_nodroppop.py <worktree> [port] [--shot PATH]"""
import asyncio, sys, functools, http.server, socketserver, threading, socket
from pathlib import Path
from playwright.async_api import async_playwright
args = sys.argv[1:]
def opt(n):
    if n in args:
        i = args.index(n); v = args[i + 1]; del args[i:i + 2]; return v
shot = opt('--shot'); root = Path(args[0])
def freeport():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
PORT = int(args[1]) if len(args) > 1 else freeport()
class TS(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
def serve(rt, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (rt / 'index.html').read_bytes(); n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(rt))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(280)
RES = []
def ok(name, cond, extra=''):
    RES.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(extra)[:300]) if extra != '' else ''), flush=True)
async def free_world(pg):
    await ev(pg, "(function(){ W.scGen=(W.scGen|0)+1; try{sLock(0,'x')}catch(e){} try{close()}catch(e){} W.cut=false; W.dlg=false; W.scr=false; W.busy=false; document.body.classList.remove('fff-dlg-on'); })()")
    for _ in range(40):
        d = await ev(pg, "({dlg:W.dlg,cut:!!W.cut,cls:document.body.className})")
        if not d['dlg'] and not d['cut'] and 'fff-dlg-on' not in d['cls']: break
        await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>/^(OK|Next|Skip|Close)/.test(e.textContent.trim())&&e.offsetParent);if(b)b.click()})()"); await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(800)
CLR = "(function(){ var f=document.getElementById('wmatpop'); if(f) f.remove(); W.matPopQ=[]; W.on=true; })()"
DROP = "(function(){ SAVE.chapter=%d; root.FFF_MAT_ROLL=0; root.FFF_MAT_KIND='%s'; var b={g:phMatN('gauze'),t:phMatN('tape')}; healDrops(%s,%s); root.FFF_MAT_ROLL=null; root.FFF_MAT_KIND=null; return {b:b, a:{g:phMatN('gauze'),t:phMatN('tape')}, q:(W.matPopQ||[]).length}; })()"
STATE = """(function(){ var c=[].slice.call(document.querySelectorAll('#wmats .mchip')).map(function(e){return {k:e.dataset.k, n:+(e.querySelector('b')||{}).textContent, tick:e.classList.contains('tick'), flo:!!e.querySelector('.mflo')}}), bx=document.getElementById('wmats'), r=bx&&bx.getBoundingClientRect();
  return {pills:[].slice.call(document.querySelectorAll('#wmatpop .mp')).map(function(e){return e.textContent}), chips:c, on:!!(bx&&bx.classList.contains('on')), box:r?[Math.round(r.x),Math.round(r.y),Math.round(r.width)]:null}; })()"""
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await free_world(pg)
        await ev(pg, "(function(){ SAVE.herbs={gauze:1,tape:2,leaf:0,ginger:0}; SAVE.craft=SAVE.craft||{}; save(); hud(); })()")
        # 1) Ch1 street foe drops tape, world showing
        await ev(pg, CLR); d = await ev(pg, DROP % (1, 'tape', '{foes:[1]}', '{}'))
        await pg.wait_for_timeout(450); s = await ev(pg, STATE)
        if shot: await pg.screenshot(path=shot); print('screenshot', shot)
        await pg.wait_for_timeout(900); s2 = await ev(pg, STATE)
        print('ch1 foe:', d, s, s2)
        ok('Ch1 foe tape drop: tape count +1 in the save', d['a']['t'] == d['b']['t'] + 1, d)
        ok('Ch1 foe drop: no centre pill', not s['pills'] and not s2['pills'], (s['pills'], s2['pills']))
        ok('Ch1 foe drop: top-right chip shows tape 3 with tick and +1 float', any(c['k'] == 'tape' and c['n'] == 3 and c['flo'] for c in s['chips']) and s['on'], s)
        ok('HUD chips sit top-right', s['box'] and s['box'][0] > 195 and s['box'][1] < 200, s['box'])
        # 2) counts keep going up across drops
        ns = []
        for i in range(3):
            await ev(pg, DROP % (1, 'tape', '{foes:[1]}', '{}')); await pg.wait_for_timeout(250); st = await ev(pg, STATE)
            ns.append([c['n'] for c in st['chips'] if c['k'] == 'tape'])
        ok('three more tape drops count 4,5,6 in the chip', ns == [[4], [5], [6]], ns)
        await pg.wait_for_timeout(1300); ok('still no pill after repeat drops', not (await ev(pg, STATE))['pills'])
        # 3) drop while the result screen covers the world, then world returns
        await ev(pg, CLR); await ev(pg, "W.on=false"); d = await ev(pg, DROP % (1, 'gauze', '{foes:[1]}', '{}'))
        ok('drop under the result screen queues no pill', d['q'] == 0, d); await ev(pg, "W.on=true"); await pg.wait_for_timeout(1400)
        ok('no pill once the world is back', not (await ev(pg, STATE))['pills'])
        # 4) Ch1 mini first win, Ch2 foe, Ch2 mini, Ch2 with herb drops learned
        for lab, ch, st, res in [('Ch1 mini', 1, "{mini:'mb_lib',foes:[1]}", '{firstMini:true}'), ('Ch2 foe', 2, '{foes:[1]}', '{}'), ('Ch2 mini', 2, "{mini:'mb2_x',foes:[1]}", '{firstMini:true}')]:
            await ev(pg, CLR); d = await ev(pg, DROP % (ch, 'gauze', st, res)); await pg.wait_for_timeout(1300); s = await ev(pg, STATE)
            ok(lab + ': mats added, no centre pill, chip shown', (d['a']['g'] + d['a']['t']) > (d['b']['g'] + d['b']['t']) and not s['pills'] and s['chips'], (d, s))
        hl = await ev(pg, "typeof hsLearned==='function'")
        if hl:
            await ev(pg, CLR); r = await ev(pg, "(function(){ var h0=hsLearned; hsLearned=function(){return true}; SAVE.chapter=2; root.FFF_MAT_ROLL=0; var b=herbN('ginger')+herbN('leaf'); healDrops({foes:[1]},{}); root.FFF_MAT_ROLL=null; hsLearned=h0; return {b:b,a:herbN('ginger')+herbN('leaf')}; })()")
            await pg.wait_for_timeout(1300); s = await ev(pg, STATE)
            ok('Ch2 herb drop (herbs learned): herb added, no pill, herb chip shown', r['a'] == r['b'] + 1 and not s['pills'] and any(c['k'] in ('ginger', 'leaf') for c in s['chips']), (r, s))
        # 5) nurse cabinet restock (not an enemy drop) keeps its pill
        await ev(pg, CLR); await ev(pg, "(function(){ SAVE.chapter=1; SAVE.cabR=1; cabTake(); })()"); await pg.wait_for_timeout(1000); s = await ev(pg, STATE)
        ok('nurse cabinet restock still shows its +1 pills (not an enemy drop)', len(s['pills']) > 0, s['pills'])
        ok('no page errors', not errs, errs[:3])
        await b.close()
    h.shutdown()
    print('RESULT %d/%d' % (sum(RES), len(RES)))
    sys.exit(0 if all(RES) else 1)
asyncio.run(main())
