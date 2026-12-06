#!/workspace/pwenv/bin/python3
"""aoi-finisher test: plays Aoi's (and Ryo's) finishers / signatures in a real battle, samples every rAF which board copies of the hero
are visible while the cut-in layer (#cut / #cutCv) is drawing, and saves stills. usage: t_fin.py <tree> <outdir> [cases]  PT_SPEED=4."""
import sys; sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
import asyncio, functools, http.server, socketserver, threading, json, socket, os
from pathlib import Path
from playwright.async_api import async_playwright
TREE = Path(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True); TAG = sys.argv[3] if len(sys.argv) > 3 else 'x'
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
async def bev(pg, code): return await ev(pg, code, '__bev')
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
OLDV = """(function(){function vis(el){if(!el||!el.isConnected)return 0;var r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)return 0;var o=1;for(var e=el;e&&e.nodeType===1;e=e.parentElement){var cs=getComputedStyle(e);if(cs.display==='none')return 0;o*=parseFloat(cs.opacity);}if(getComputedStyle(el).visibility==='hidden')return 0;return Math.round(o*100)/100;}
 var P=__bev('ST.figP'),E=__bev('ST.figE'),b=document.getElementById('p2aBoard');return {live:document.body.className, pKey:P&&P.key, pStand:P&&P.standCv?vis(P.standCv):'none', pSide:P&&P.standCv?P.standCv.dataset.side:null, pSpread:P&&P.spread?vis(P.spread):'none', eKey:E&&E.key, eStand:E&&E.standCv?vis(E.standCv):'none', eSide:E&&E.standCv?E.standCv.dataset.side:null, board:b?vis(b):0, vfinal:document.getElementById('game').classList.contains('vfinal')}})()"""
async def evs(pg): return [e[1] for e in await pg.evaluate("()=>window.__evs||[]")]
async def wait_ev(pg, pat, ms=20000):
    for _ in range(int(ms / 50)):
        if any(e.startswith(pat) for e in await evs(pg)): return True
        await pg.wait_for_timeout(50)
    return False
async def force_case(pg, name, mode):
    ok = await start_battle(pg, 'aoi', ['bully3'], {'dg': 'lib', 'flv': 1})
    await pg.wait_for_timeout(600)
    pre = await ev(pg, OLDV)
    r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': 'a_rising', 'n': 1, 'hp': 2}))
    trig = 'fin:slow' if mode == 'vfinal' else 'p2a:hold'
    got = await wait_ev(pg, trig)
    if mode in ('hold_rebuild', 'vfinal'):
        await bev(pg, "(function(){hideLightblade(ST.figP);if(ST.figP.spread){ST.figP.spread.remove();ST.figP.spread=null};return 1})()")
    elif mode == 'hold_cine':
        await pg.evaluate("()=>{var c=document.getElementById('cut');c.classList.add('on');c.style.opacity='0';setTimeout(function(){c.classList.remove('on');c.style.opacity=''},150)}")
    await pg.wait_for_timeout(450)
    st = await ev(pg, OLDV)
    f = OUT / f'{TAG}_{name}.png'; await pg.screenshot(path=str(f))
    RES['cases'][name] = {'ok': ok, 'r': r, 'trigger': trig, 'got': got, 'pre': pre, 'after_force': st, 'shot': str(f)}
    print(name, 'trigger', trig, got, 'OLD SPRITE VISIBLE' if st.get('pStand') not in (0, 'none') or st.get('pSpread') not in (0, 'none') else 'old hidden', st, flush=True)
async def off_case(pg, name):
    await ev(pg, "root.FFF_P2_OFF=1")
    ok = await start_battle(pg, 'aoi', ['bully3'], {'dg': 'lib', 'flv': 1}); await pg.wait_for_timeout(1200)
    st = await ev(pg, OLDV); f = OUT / f'{TAG}_{name}.png'; await pg.screenshot(path=str(f))
    RES['cases'][name] = {'ok': ok, 'state': st, 'shot': str(f)}; print(name, 'board sprite visible' if st.get('pStand') not in (0, 'none') else 'BOARD SPRITE MISSING', st, flush=True)
async def foe_case(pg, name):
    ok = await start_battle(pg, 'ryo', ['bully3'], {'flv': 1})  # warm
    await ev(pg, "(function(){try{FFF_UI.ST.b.over=true}catch(e){};return 1})()")
    sid = await ev(pg, "(function(){SAVE.act='ryo';var id=c2SparFoe('aoi');return id})()")
    await ev(pg, "(function(){fight([%s],false,{flv:1});return 1})()" % json.dumps(sid)); await pg.wait_for_timeout(1500); await to_play(pg, 30000); await pg.wait_for_timeout(1200)
    st = await ev(pg, OLDV); f = OUT / f'{TAG}_{name}.png'; await pg.screenshot(path=str(f))
    RES['cases'][name] = {'ok': ok, 'sid': sid, 'state': st, 'shot': str(f)}; print(name, sid, 'foe Aoi visible' if st.get('eStand') not in (0, 'none') else 'FOE AOI STAND MISSING', st, flush=True)
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        for name, fn in (('hold_rebuild', 'force'), ('hold_cine', 'force'), ('vfinal', 'force'), ('p2off_board', 'off'), ('foe_aoi', 'foe')):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e, n=name: RES['errs'].append(n + ': ' + str(e)[:600]))
            pg.on('console', lambda m, n=name: RES['console'].append(n + ': ' + m.text[:300]) if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg); await ev(pg, PROBE)
            try:
                if fn == 'force': await force_case(pg, name, name)
                elif fn == 'off': await off_case(pg, name)
                else: await foe_case(pg, name)
            except Exception as e: RES['errs'].append(name + ': harness ' + str(e)[:300]); print(name, 'EXC', e, flush=True)
            await ctx.close()
        await b.close()
    (OUT / f'force_{TAG}.json').write_text(json.dumps(RES, indent=1)); print('errors', RES['errs'], 'console', RES['console'][:10])
asyncio.run(main())
