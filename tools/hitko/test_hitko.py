#!/workspace/pwenv/bin/python3
"""sun1-hitko tests (Erik t1023u/t1024u): one red per KO, time-based red fade, KO / plain hit-stop, group KO stays hidden, lessflash.
usage: test_hitko.py <worktree>. Serve-time hooks only (index.html has no test hooks)."""
import asyncio, functools, http.server, socketserver, threading, json, sys, socket
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
PORT = freeport(); RES = []
def ok(n, c, info=''):
    RES.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?', 1)[0] in ('/', '/index.html'):
            raw = (ROOT / 'index.html').read_bytes()
            for a, b in ((b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};root.WORLD_API = {'), (b'root.FFF_UI = { holdShow', b'root.__fig=figOf;root.__side=sideEl;root.FFF_UI = { holdShow')):
                assert raw.count(a) == 1; raw = raw.replace(a, b, 1)
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.end_headers(); self.wfile.write(raw); return
        return super().do_GET()
async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null&&!e.closest('#smRes'));if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
PROBE = """(function(){window.__pr=[];window.__on=0;window.__evs=[];setInterval(function(){var A=FFF_UI.ST.events;if(!A||A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){window.__evs.push([performance.now(),String(s)]);if(window.__evs.length>4000)window.__evs.splice(0,1000);return p.apply(this,arguments)}},50);
 function k(){if(window.__on){try{var f=__fig(1),b=document.querySelector('#fE .fbody');window.__pr.push([performance.now(),+(f.hit||0),+(f.pw||0),b?getComputedStyle(b).opacity:'',f.koHold?1:0])}catch(e){}}requestAnimationFrame(k)}requestAnimationFrame(k);return 1})()"""
PLAY = """(function(o){var S=FFF_UI.ST,b=S.b;var op=b.s[1];op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.buff=0;me.spirit=40;
  var c=me.hand.find(function(x){return x.t==='atk'})||me.hand[0];c.t='atk';c.v=o.v;c.hits=o.hits||1;delete c.pierce;delete c.crk;c.cost=0;
  S.sel=c.u;S.combo=[];FFF_UI.render(false);return FFF_UI.playCommit()?'play':'nocommit'})"""
async def to_play(pg, ms=35000):
    for _ in range(int(ms / 400)):
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    return False
async def run(pg, hp, v, secs, hits=1):
    assert await to_play(pg), 'not at play'
    await ev(pg, "(function(){window.__pr=[];window.__evs=[];window.__on=1;return 1})()")
    await ev(pg, PLAY + "(%s)" % json.dumps({'hp': hp, 'v': v, 'hits': hits})); await pg.wait_for_timeout(int(secs * 1000) + (6000 if await pg.evaluate('()=>!!window._P2_ENG') else 0))  # v6.5.70: painted2 Ryo/Aoi strikes + close-ups run longer than the old sprite clash; every check is relative to the impact
    await ev(pg, "(function(){window.__on=0;return 1})()")
    pr = await pg.evaluate("()=>window.__pr"); E = await pg.evaluate("()=>window.__evs")
    imp = ([t for t, s in E if s.startswith(('clash:impact', 'hit:1:'))] or [pr[0][0]])[0]
    return [(t - imp, h, w, o, kh) for t, h, w, o, kh in pr], [(t - imp, s) for t, s in E]
def rises(P):
    """red rises after the first contact peak (a second flash)"""
    pk = False; prev = 0; n = 0
    for t, h, *_ in P:
        if t < -5: prev = h; continue
        if not pk:
            if h > 0.5: pk = True
        elif h > prev + 0.05: n += 1
        prev = h
    return n
def red_end(P):
    on = [t for t, h, *_ in P if t >= 0 and h > 0.17]  # alpha < ~0.03 below this
    return round(max(on)) if on else None
def at(E, key): return ([t for t, s in E if s.startswith(key)] or [None])[0]
async def boot(p):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()")
    await ev(pg, PROBE); return b, pg, errs
async def fight(pg, code):
    await ev(pg, "(function(){" + code + ";return 1})()"); await pg.wait_for_timeout(1500); return await to_play(pg, 25000)
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b, pg, errs = await boot(p)
        ok('fight starts', await fight(pg, "fight(['bully1','bully2','bully3','bully4','bully1g'],false,{flv:1})"))
        P, E = await run(pg, 12, 3, 1.6)
        re_ = red_end(P)
        ok('normal hit: one white frame at contact', any(w > 0 for t, h, w, *_ in P if -5 <= t <= 60) and not any(w > 0 for t, h, w, *_ in P if t > 120), [(round(t), w) for t, h, w, *_ in P if w > 0][:4])
        ok('normal hit: 60 ms hit-stop', at(E, 'hitko:stop:60') is not None and at(E, 'hitko:lethal') is None, [s for t, s in E if 'hitko' in s])
        ok('normal hit: red visible 400-620 ms (time-based, fast drop + tail, incl. the 60 ms stop)', re_ is not None and 400 <= re_ <= 620, re_)
        ok('normal hit: no second red', rises(P) == 0)
        P, E = await run(pg, 2, 4, 3.4)
        tl, td, tg = at(E, 'hitko:lethal:1'), at(E, 'down'), at(E, 'hitko:gone')
        ok('group KO: lethal decided at contact + 100 ms hit-stop', tl is not None and abs(tl) < 40 and at(E, 'hitko:stop:100') is not None, [(round(t), s) for t, s in E if 'hitko' in s or s == 'down'])
        ok('group KO: one red (no rise at DOWN)', rises(P) == 0, rises(P))
        hd = [h for t, h, *_ in P if td is not None and t >= td][:1]
        ok('group KO: the red is still held when DOWN takes over (one continuous flash)', hd and hd[0] >= 0.55, hd)
        sw = await pg.evaluate("()=>window.__evs.filter(e=>e[1].startsWith('foe:swap')).length")
        gone = [o for t, h, w, o, kh in P if tg is not None and t > tg + 30]
        ok('group KO: KO\'d bully stays hidden after DOWN (no pop-back)', tg is not None and gone and all(float(o) < 0.05 for o in gone[:8]), gone[:8])
        await to_play(pg)
        op = await ev(pg, "getComputedStyle(document.querySelector('#fE .fbody')).opacity")
        ok('group KO: the next bully is visible after the swap', float(op) > 0.9, op)
        P, E = await run(pg, 1, 7, 4.6)
        td = at(E, 'down'); hd = [h for t, h, *_ in P if td is not None and t >= td][:1]
        ok('overkill huge: one red through the slow-mo', rises(P) == 0 and at(E, 'sm:ok:huge') is not None, (rises(P), at(E, 'sm:ok:huge')))
        ok('overkill huge: red held until DOWN after the slow-mo', hd and hd[0] >= 0.55, hd)
        P, E = await run(pg, 1, 4, 3.6, hits=2)
        td = at(E, 'down'); late = [(t, h) for t, h, *_ in P if td is not None and t >= td - 20]
        up = sum(1 for i in range(1, len(late)) if late[i][1] > late[i - 1][1] + 0.05)
        ok('Double-hit KO (close-up): each punch flashes, no new red at DOWN', td is not None and up == 0, (td, up, [round(h, 2) for t, h in late[:3]]))
        # lessflash: no white frame, no red tint on the canvas
        await ev(pg, "(function(){FFF_UI.ST.set.flash='low';document.documentElement.classList.add('lessflash');return 1})()")
        assert await to_play(pg)
        await ev(pg, "(function(){window.__px=[];window.__pxOn=1;function k(){if(!window.__pxOn)return;try{var c=__fig(1).c,x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data,r=0,n=0;for(var i=0;i<d.length;i+=16){if(d[i+3]>40){n++;if(d[i]>170&&d[i+1]<90&&d[i+2]<90)r++}}window.__px.push([__fig(1).hit,n?r/n:0,__fig(1).pw])}catch(e){window.__px.push(['err',String(e)])}requestAnimationFrame(k)}requestAnimationFrame(k);return 1})()")
        await ev(pg, PLAY + "(%s)" % json.dumps({'hp': 12, 'v': 3})); await pg.wait_for_timeout(1500)
        px = await ev(pg, "(function(){window.__pxOn=0;return window.__px})()")
        hot = [q for q in px if q and q[0] != 'err' and q[0] > 0.5]
        ok('lessflash: no red tint and no white frame on a hit', hot and max(q[1] for q in hot) < 0.12 and max(q[2] for q in px if q[0] != 'err') == 0, {'n': len(hot), 'maxRedFrac': max([q[1] for q in hot] or [None]), 'err': [q for q in px if q and q[0] == 'err'][:1]})
        await ev(pg, "(function(){FFF_UI.ST.set.flash='normal';document.documentElement.classList.remove('lessflash');var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s!==b.s[1])s.hp=0});return 1})()")
        P, E = await run(pg, 2, 4, 3.0)
        tk = at(E, 'ko'); hk = [h for t, h, *_ in P if tk is not None and t >= tk][:1]
        ok('last KO: one red, held through the near-freeze into the KO', tk is not None and rises(P) == 0 and hk and hk[0] >= 0.55, (tk, rises(P), hk))
        ok('last KO: down pose still arrives', at(E, 'fin:pose:down') is not None, at(E, 'fin:pose'))
        ok('no page errors', not errs, errs)
        await b.close()
    n = sum(1 for _, g in RES if g); print(f'RESULT {n}/{len(RES)} passed', flush=True); sys.exit(0 if n == len(RES) else 1)
if __name__ == "__main__": asyncio.run(main())
