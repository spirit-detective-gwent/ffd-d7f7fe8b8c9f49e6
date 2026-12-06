#!/workspace/pwenv/bin/python3
"""aoi-finisher test: plays Aoi's (and Ryo's) finishers / signatures in a real battle, samples every rAF which board copies of the hero
are visible while the cut-in layer (#cut / #cutCv) is drawing, and saves stills. usage: t_fin.py <tree> <outdir> [cases]  PT_SPEED=4."""
import sys; sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
import asyncio, functools, http.server, socketserver, threading, json, socket, os
from pathlib import Path
from playwright.async_api import async_playwright
TREE = Path(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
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
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
PROBE = """(function(){window.__evs=[];setInterval(function(){var A=FFF_UI.ST.events;if(!A||A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){window.__evs.push([performance.now(),String(s)]);if(window.__evs.length>8000)window.__evs.splice(0,3000);return p.apply(this,arguments)}},50);return 1})()"""

SAMP = """(function(){if(window.__smp)return 1;window.__smp=[];function vis(el){if(!el||!el.isConnected)return 0;var r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)return 0;var o=1;for(var e=el;e&&e.nodeType===1;e=e.parentElement){var cs=getComputedStyle(e);if(cs.display==='none')return 0;o*=parseFloat(cs.opacity);}if(getComputedStyle(el).visibility==='hidden')return 0;return Math.round(o*100)/100;}
 function tick(){try{var cut=document.getElementById('cut');var on=!!(cut&&cut.classList.contains('on'));var g=document.getElementById('game');var f=null;try{f=__bev0('figOf(0)')}catch(e){}
  var rec={t:performance.now(),cut:on?cut.className:'',game:getComputedStyle(g).visibility,sig:g.className.indexOf('sigfld')>=0?1:0,pFig:vis(document.getElementById('pFig'))};
  var L=[];document.querySelectorAll('canvas.standreg,canvas.spreadfig,canvas').forEach(function(c){if(c.id==='cutCv'||c.closest('#cut'))return;var v=vis(c);if(!v)return;var r=c.getBoundingClientRect();if(r.top+r.height/2<innerHeight*0.45)return;L.push((c.id||c.className||c.tagName)+':'+v+':'+Math.round(r.top)+'-'+Math.round(r.bottom));});rec.low=L;try{var F=__bev0('ST.figP');rec.live=document.body.className.indexOf('p2-live')>=0?1:0;rec.old=F?[F.standCv&&F.standCv.isConnected?vis(F.standCv):0,F.spread&&F.spread.isConnected?vis(F.spread):0]:null;rec.fp=F?[F.key,F.plate||'',F.standCv?(F.standCv.isConnected?(vis(F.standCv)+'/'+F.standCv.style.visibility):'detached'):'none',F.anim?F.anim.id:'',__bev0('!!lightbladeIm()')]:null}catch(e){rec.fp=String(e)}
  var last=window.__smp[window.__smp.length-1];var k=JSON.stringify([rec.cut,rec.game,rec.sig,rec.pFig,rec.low,rec.fp,rec.live,rec.old]);if(!last||last.k!==k){rec.k=k;window.__smp.push(rec);}}catch(e){window.__smp.push({err:String(e)})}requestAnimationFrame(tick);}requestAnimationFrame(tick);return 1})()"""
PLAY = """(function(o){var S=FFF_UI.ST,b=S.b,E=ENGINE;var op=b.s[1];op.max=Math.max(op.max||0,o.hp);op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.hp=Math.max(me.hp,me.max||40);me.buff=0;me.spirit=40;me.combo=true;me.cmax=3;
  var T=E.cards()[o.id];var H=me.hand;while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}
  var pick=H.slice(0,o.n);pick.forEach(function(c){var u=c.u;Object.keys(c).forEach(function(k){delete c[k]});Object.assign(c,JSON.parse(JSON.stringify(T)),{u:u});c.cost=0;delete c.enhs;delete c.parents;delete c.pierce;delete c.ctr;});
  S.sel=pick[0].u;S.combo=pick.slice(1).map(function(c){return c.u});FFF_UI.render(false);window.__evs=[];window.__smp=window.__smp||[];window.__smp.length=0;var pb=E.playBlock;E.playBlock=null;try{return FFF_UI.playCommit()?'play':'nocommit'}finally{E.playBlock=pb}})"""
async def state(pg):
    return await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null,act:SAVE.act}})()")
async def to_play(pg, ms=35000):
    s = None
    for _ in range(int(ms / 400)):
        s = await state(pg)
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    print('TO_PLAY FAIL', s, flush=True); return False
async def start_battle(pg, hero, foes, ctx=None):
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1});root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;SAVE.act=%s;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()" % json.dumps(hero))
    await ev(pg, "(function(){fight(%s,false,%s);return 1})()" % (json.dumps(foes), json.dumps(ctx or {'flv': 1}))); await pg.wait_for_timeout(1500)
    return await to_play(pg, 30000)
RES = {'cases': {}, 'errs': [], 'console': [], 'speed': speed.F}
async def run_case(pg, name, hero, foes, cid, n, hp, ctx=None):
    ok = await start_battle(pg, hero, foes, ctx)
    await ev(pg, "(function(){window.__bev0=window.__bev;return 1})()")
    if os.environ.get('P2OFF'): await ev(pg, "root.FFF_P2_OFF=1")
    r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': cid, 'n': n, 'hp': hp}))
    shots = []; i = 0
    for _ in range(int(os.environ.get('MAXI','140'))):
        E = [e[1] for e in await pg.evaluate("()=>window.__evs||[]")]
        if i % int(os.environ.get('SHOT_EVERY','2')) == 0:
            f = OUT / f'{name}_{i:03d}.png'; await pg.screenshot(path=str(f)); shots.append(f.name)
        i += 1
        if hp <= 2 and any(e.startswith('match:end') for e in E): break
        if hp > 2 and i > 8 and (await state(pg) or {}).get('turn') == 0 and not (await state(pg) or {}).get('busy'): break
        await pg.wait_for_timeout(int(os.environ.get('STEP_MS','250')))
    for k in range(4):
        await pg.wait_for_timeout(500); f = OUT / f'{name}_end{k}.png'; await pg.screenshot(path=str(f)); shots.append(f.name)
    smp = await pg.evaluate("()=>window.__smp||[]"); evs = await pg.evaluate("()=>window.__evs||[]")
    t0 = evs[0][0] if evs else 0
    hold = [False]
    def inhold(x):
        return x.get('hold')
    oldv = [x for x in smp if (x.get('live') or os.environ.get('P2OFF')) and x.get('old') and (x['old'][0] or x['old'][1])]
    dbl = [x for x in smp if x.get('low') and any(l.startswith('p2aBoard') for l in x['low']) and any(('standreg' in l or 'spreadfig' in l or l.startswith('pFig') or l.startswith('p2aStand')) for l in x['low'])]
    RES['cases'][name] = {'ok': ok, 'r': r, 'shots': shots, 'smp': [{**{k: v for k, v in x.items() if k != 'k'}, 't': round(x.get('t', 0) - t0)} for x in smp][:300],
                          'ev': [[round(t - t0), e] for t, e in evs if not e.startswith(('tick', 'raf'))][:250], 'double_frames': len(dbl), 'old_visible_while_live': len(oldv), 'old_first': [{k: v for k, v in x.items() if k != 'k'} for x in oldv[:3]]}
    print(name, 'ok', ok, r, 'samples', len(smp), 'DOUBLE samples', len(dbl), 'OLD-VISIBLE-WHILE-LIVE', len(oldv), flush=True)
    for x in oldv[:4]: print('   old', round(x['t'] - t0), x.get('game'), x.get('fp'), x.get('low')[-3:], flush=True)
    for x in dbl[:6]: print('   ', round(x['t'] - t0), x['cut'], x['game'], x['low'], flush=True)
CASES = [
    ('aoi_rising_ko', 'aoi', ['bully1'], 'a_rising', 1, 2),
    ('aoi_hpc_ko', 'aoi', ['bully1'], 'a_hpc', 1, 2),
    ('aoi_fsc_ko', 'aoi', ['bully1'], 'a_fsc', 1, 2),
    ('aoi_rfg_ko', 'aoi', ['bully1'], 'a_rfg', 1, 2),
    ('aoi_hpc_mid', 'aoi', ['bully1'], 'a_hpc', 1, 300),
    ('aoi_dbl_ko', 'aoi', ['bully1'], 'a_rising', 2, 2),
    ('aoi_lib2_rising_first', 'aoi', ['bully3', 'bully4'], 'a_rising', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('aoi_lib2_hpc_first', 'aoi', ['bully3', 'bully4'], 'a_hpc', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('aoi_lib1_rising', 'aoi', ['bully3'], 'a_rising', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_fsc_ko', 'aoi', ['bully3'], 'a_fsc', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_rfg_ko', 'aoi', ['bully3'], 'a_rfg', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_hpc_ko', 'aoi', ['bully3'], 'a_hpc', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_dbl_ko', 'aoi', ['bully3'], 'a_rising', 2, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_tri_ko', 'aoi', ['bully3'], 'a_rising', 3, 2, {'dg': 'lib', 'flv': 1}),
    ('lib_spray_ko', 'aoi', ['bully3'], 'a_spray', 1, 2, {'dg': 'lib', 'flv': 1}),
    ('ryo_fff_ko', 'ryo', ['bully1'], 'r_fff', 1, 2),
    ('ryo_hfb_ko', 'ryo', ['bully1'], 'r_hfb', 1, 2),
    ('ryo_ds_ko', 'ryo', ['bully1'], 'r_ds', 1, 2),
]
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    RES['pid'] = os.getpid(); RES['port'] = PORT
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        for c in CASES:
            if ONLY and c[0] not in ONLY: continue
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e, n=c[0]: RES['errs'].append(n + ': ' + str(e)[:600]))
            pg.on('console', lambda m, n=c[0]: RES['console'].append(n + ': ' + m.text[:300]) if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
            await ev(pg, PROBE); await ev(pg, SAMP)
            try: await run_case(pg, *c)
            except Exception as e: RES['errs'].append(c[0] + ': harness ' + str(e)[:300]); print(c[0], 'EXC', e, flush=True)
            await ctx.close()
        await b.close()
    (OUT / 'result.json').write_text(json.dumps(RES, indent=1)); print('errors', RES['errs'], 'console', RES['console'][:10])
asyncio.run(main())
