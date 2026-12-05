#!/workspace/pwenv/bin/python3
"""aoi-sfx battle test (Erik t1277u-t1279u). usage: t_aoisfx_battle.py <tree> <outjson>   PT_SPEED=4 -> 4x clock (harness only).
Aoi: single (close-up), power (board), light slash (board), double, triple, finisher KO. Logs every AU.play call and every battle
event with performance.now(); reports the cut sounds per strike and the offset of each cut sound's audible onset from its cut frame
(close-up p2a:hitN / board p2a:contact)."""
import sys; sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa: E402 (4x shim when PT_SPEED=4)
import asyncio, functools, http.server, socketserver, threading, json, socket, os
from pathlib import Path
from playwright.async_api import async_playwright
TREE = Path(sys.argv[1]); OUTF = Path(sys.argv[2])
def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
PORT = freeport()
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?', 1)[0] in ('/', '/index.html'):
            raw = (TREE / 'index.html').read_bytes()
            for a, b in ((b'root.WORLD_API = {', b'root.__ev=function(s){return eval(s)};root.WORLD_API = {'), (b'root.FFF_UI = { holdShow', b'root.__bev=function(s){return eval(s)};root.FFF_UI = { holdShow')):
                assert raw.count(a) == 1; raw = raw.replace(a, b, 1)
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw))); self.end_headers(); self.wfile.write(raw); return
        return super().do_GET()
async def ev(pg, code, fn='__ev'):
    return await pg.evaluate("async ([c,f])=>{try{var r=await window[f](c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", [code, fn])
async def bev(pg, code): return await ev(pg, code, '__bev')
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
PROBE = """(function(){window.__evs=[];setInterval(function(){var A=FFF_UI.ST.events;if(!A||A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){window.__evs.push([performance.now(),String(s)]);if(window.__evs.length>8000)window.__evs.splice(0,3000);return p.apply(this,arguments)}},50);return 1})()"""
SNDHOOK = """(function(){if(AU.__st)return 1;AU.__st=1;var p=AU.play;AU.play=function(k,o){o=o||{};(window.__snd=window.__snd||[]).push([performance.now(),String(k),o.rate||1,o.gain==null?1:o.gain,o.off||0,!!o._id]);return p.apply(this,arguments)};return 1})()"""
PLAY = """(function(o){var S=FFF_UI.ST,b=S.b,E=ENGINE;var op=b.s[1];op.max=Math.max(op.max||0,o.hp);op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.hp=Math.max(me.hp,me.max||40);me.buff=0;me.spirit=40;me.combo=true;me.cmax=3;
  var T=E.cards()[o.id];var H=me.hand;while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}
  var pick=H.slice(0,o.n);pick.forEach(function(c){var u=c.u;Object.keys(c).forEach(function(k){delete c[k]});Object.assign(c,JSON.parse(JSON.stringify(T)),{u:u});c.cost=0;delete c.enhs;delete c.parents;delete c.pierce;delete c.ctr;});
  S.sel=pick[0].u;S.combo=pick.slice(1).map(function(c){return c.u});FFF_UI.render(false);window.__evs=[];window.__snd=[];var pb=E.playBlock;E.playBlock=null;try{return FFF_UI.playCommit()?'play':'nocommit'}finally{E.playBlock=pb}})"""
async def to_play(pg, ms=35000):
    s = None
    for _ in range(int(ms / 400)):
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    print('TO_PLAY FAIL', s, flush=True); return False
async def start_battle(pg):
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1});root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;SAVE.act='aoi';W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()")
    await ev(pg, "(function(){fight(['bully1'],false,{flv:1});return 1})()"); await pg.wait_for_timeout(1500)
    return await to_play(pg, 30000)
RES = {'cases': {}, 'errs': [], 'console': [], 'speed': speed.F}
CUTKEYS = ('slash', 'slash_b', 'slash_c', 'combo2_aoi', 'combo3_aoi', 'pow_aoi', 'katana_ring_aoi')
ONS = {'combo2_aoi': [10, 210], 'combo3_aoi': [10, 210, 410]}   # cut onsets inside the files (ms), same in the old and the new files
def analyse(name, snd, evs, kind_ev):
    t0 = next((t for t, e in evs if e.startswith('p2a:in:')), evs[0][0] if evs else 0)
    frames = [(t, e) for t, e in evs if (e.startswith('p2a:hit') and e != 'p2a:hit:last') or e == 'p2a:contact']
    cuts = []
    for t, k, r, g, off, _ in snd:
        if k not in CUTKEYS: continue
        if k in ONS: cuts += [(t + (o - off * 1000) / r, k + '#%d' % (i + 1)) for i, o in enumerate(ONS[k])]
        elif k == 'pow_aoi': cuts.append((t + 350 / r, k))
        elif k == 'katana_ring_aoi': continue
        else: cuts.append((t, k))
    pairs = []
    for i, (tf, e) in enumerate(frames):
        if i < len(cuts): pairs.append({'frame': e, 'frame_ms': round(tf - t0), 'cut': cuts[i][1], 'cut_ms': round(cuts[i][0] - t0), 'offset_ms': round(cuts[i][0] - tf)})
    return {'kind': kind_ev, 'frames': len(frames), 'cut_sounds': len(cuts), 'pairs': pairs,
            'snd': [[round(t - t0), k, r, g] for t, k, r, g, off, _ in snd], 'ev': [[round(t - t0), e] for t, e in evs if e.startswith(('p2a:', 'sm:fin', 'fin:', 'combo:', 'clash:', 'match:end'))][:80]}
async def run_case(pg, name, cid, n, hp, wait_end=False):
    assert await to_play(pg), 'to_play ' + name
    r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': cid, 'n': n, 'hp': hp}))
    if wait_end:
        for _ in range(80):
            E = [e[1] for e in await pg.evaluate("()=>window.__evs")]
            if any(e.startswith('match:end:') for e in E) and any(e == 'fin:ko' for e in E): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
    else:
        await to_play(pg, 30000)
    snd = await pg.evaluate('()=>window.__snd||[]'); evs = await pg.evaluate('()=>window.__evs||[]')
    kind = next((e.split(':')[2] for t, e in evs if e.startswith('p2a:kind:')), None)
    RES['cases'][name] = a = analyse(name, snd, evs, kind); a['r'] = r
    print(name, 'kind', kind, 'frames', a['frames'], 'cuts', a['cut_sounds'], [(p['cut'], p['offset_ms']) for p in a['pairs']], flush=True)
    print('   snd', [x for x in a['snd'] if x[0] > -2000][:30], flush=True)
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    RES['pid'] = os.getpid(); RES['port'] = PORT
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: RES['errs'].append(str(e)[:600]))
        pg.on('console', lambda m: RES['console'].append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        await ev(pg, PROBE); await bev(pg, SNDHOOK)
        RES['assets'] = await bev(pg, "({pow:ASSETS.snd.pow_aoi!=null, c2:ASSETS.snd.combo2_aoi!=null, gain:COMBO_GAIN_AOI, ctx:!!(AU.st&&AU.st.ctx)})")
        if (RES['assets'].get('gain') or {}).get('combo2_aoi') == 1: ONS['combo2_aoi'] = [10, 270]; ONS['combo3_aoi'] = [10, 270, 560]  # aoi-sfx v2 files
        ok = await start_battle(pg); print('battle', ok, RES['assets'], flush=True)
        await ev(pg, "root.FFF_P2_OFF=%d" % (1 if os.environ.get("P2OFF") else 0))
        await run_case(pg, 'single', 'a_rising', 1, 300)
        await run_case(pg, 'power', 'a_rising', 1, 300)
        await run_case(pg, 'slash', 'a_spray', 1, 300)
        await run_case(pg, 'double', 'a_rising', 2, 300)
        await run_case(pg, 'triple', 'a_rising', 3, 300)
        await run_case(pg, 'finisher', 'a_rising', 1, 2, wait_end=True)
        await b.close()
    OUTF.write_text(json.dumps(RES, indent=1)); print('errors', RES['errs'], 'console', RES['console'][:10])
asyncio.run(main())
