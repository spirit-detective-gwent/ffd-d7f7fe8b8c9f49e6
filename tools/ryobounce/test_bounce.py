#!/workspace/pwenv/bin/python3
"""ryobounce test: Ryo plays single / double / triple Energy cards in a real battle. usage: test_bounce.py <tree> <outdir> [--video]  (env EGY=A..D, STILLS=single,triple)"""
import asyncio, functools, http.server, socketserver, threading, json, sys, socket, time, os
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # PT_SPEED=4 -> harness-only clock x4 (performance.now / rAF / timers), game files untouched
TREE = Path(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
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
                assert raw.count(a) == 1; raw = raw.replace(a, b, 1)  # harness-only eval hooks (battle + world scope), not in the build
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
PROBE = """(function(){window.__evs=[];window.__sw=[];var lastT=null;setInterval(function(){var A=FFF_UI.ST.events;if(!A||A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){var S=FFF_UI.ST,b=S.b;window.__evs.push([performance.now(),String(s)]);if(window.__evs.length>6000)window.__evs.splice(0,2000);
  try{if(b&&b.turn!==lastT){window.__sw.push({turn:b.turn,hp1:b.s[1]?b.s[1].hp:null,hp0:b.s[0].hp,s:String(s)});lastT=b.turn}}catch(e){}return p.apply(this,arguments)}},50);return 1})()"""
PLAY = """(function(o){var S=FFF_UI.ST,b=S.b,E=ENGINE;var op=b.s[1];op.max=Math.max(op.max||0,o.hp);op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.hp=Math.max(me.hp,me.max||40);me.buff=0;me.spirit=40;me.combo=true;me.cmax=3;
  var T=E.cards()[o.id];var H=me.hand;while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}
  var pick=H.slice(0,o.n);pick.forEach(function(c){var u=c.u;Object.keys(c).forEach(function(k){delete c[k]});Object.assign(c,JSON.parse(JSON.stringify(T)),{u:u});c.cost=0;delete c.enhs;delete c.parents;delete c.pierce;delete c.ctr;});
  S.sel=pick[0].u;S.combo=pick.slice(1).map(function(c){return c.u});FFF_UI.render(false);window.__sw=[];window.__evs=[];window.__snd=[];var pb=E.playBlock;E.playBlock=null;try{return FFF_UI.playCommit()?'play':'nocommit'}finally{E.playBlock=pb}})"""
async def to_play(pg, ms=35000):
    for _ in range(int(ms / 400)):
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(250)
    print('TO_PLAY FAIL', s, await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {anim:S.anim,ff:S.ff,inGame:S.inGame,game:document.getElementById('game').className,hp:b&&[b.s[0].hp,b.s[1].hp],n:b&&b.n,ev:S.events.slice(-12)}})()"), flush=True)
    return False
RES = {'checks': [], 'fps': [], 'errs': [], 'console': []}
def check(name, ok, info=None):
    RES['checks'].append({'name': name, 'ok': bool(ok), 'info': info}); print(('PASS ' if ok else 'FAIL ') + name, '' if info is None else json.dumps(info)[:300], flush=True)
async def start_battle(pg, hero):
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1});root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;SAVE.act=%s;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()" % json.dumps(hero))
    await ev(pg, "(function(){fight(['bully1'],false,{flv:1});return 1})()"); await pg.wait_for_timeout(1500)
    return await to_play(pg, 30000)

VIDEO = '--video' in sys.argv
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
        kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        if VIDEO: kw['record_video_dir'] = str(OUT / 'vid'); kw['record_video_size'] = {'width': 390, 'height': 844}
        ctx = await b.new_context(**kw)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: RES['errs'].append((str(e) + ' @ ' + str(getattr(e, 'stack', '') or ''))[:900]))
        pg.on('console', lambda m: RES['console'].append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        await ev(pg, PROBE)
        await bev(pg, "(function(){if(window.__spHk)return 1;window.__spHk=1;var A=setInterval(function(){var E=FFF_UI.ST.events;if(!E||E.__sp)return;E.__sp=1;var p=E.push;E.push=function(s){if(String(s).indexOf('play:0:')===0){var me=FFF_UI.ST.b.s[0];window.__spPre=me.spirit;}if(String(s).indexOf('ryo:egy:land:')===0){try{window.__spEnd=FFF_UI.ST.view[0].spirit}catch(e){}}return p.apply(this,arguments)}},50);return 1})()")
        await bev(pg, "(function(){if(AU.__p2t)return 1;AU.__p2t=1;var p=AU.play;AU.play=function(k){(window.__snd=window.__snd||[]).push([performance.now(),String(k)]);return p.apply(this,arguments)};return 1})()")
        ok = await start_battle(pg, 'ryo'); check('ryo:battle start', ok)
        if not ok: await b.close(); return
        await pg.wait_for_timeout(900)
        cid = await ev(pg, "(function(){var C=ENGINE.cards();return Object.keys(C).filter(function(k){var c=C[k];return c.t==='charge'&&(c.ch==='ryo'||k.indexOf('r_')===0)})})()")
        print('ryo charge cards', cid, flush=True); cid = cid[0]
        RES['t_video0'] = await pg.evaluate("performance.now()")
        shots = []
        PLAYS = PLAY.replace("var pick=H.slice(0,o.n);", "o.n=o.sps.length;while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}var pick=H.slice(0,o.n);").replace("c.cost=0;", "c.cost=0;c.sp=o.sps[pick.indexOf(c)];").replace("me.spirit=40;", "me.spirit=o.sp0;")
        CASES = ((('+5', [5]), 1, 2), (('+5+5', [5, 5]), 2, 3), (('+10+5', [10, 5]), 2, 3), (('+10+10', [10, 10]), 3, 4), (('triple +10+5+5', [10, 5, 5]), 3, 4))
        SNDK = {1: 'ryo_egy1', 2: 'ryo_egy2', 3: 'ryo_egy3'}
        for (tag, sps), tier, hops in CASES:
            n = sum(sps); sp0 = 3
            assert await to_play(pg, 30000)
            await ev(pg, "P2_STAND.poke()"); await pg.wait_for_timeout(300)
            r = await ev(pg, PLAYS + "(%s)" % json.dumps({'id': cid, 'n': len(sps), 'sps': sps, 'sp0': sp0, 'hp': 300}))
            t0 = None
            for _ in range(80):
                t0 = await pg.evaluate("()=>{var e=(window.__evs||[]).filter(function(x){return x[1]==='p2:gplay:start:hop'});return e.length?e[0][0]:null}")
                if t0 is not None: break
                await pg.wait_for_timeout(25)
            okp = await to_play(pg, 30000)
            E = [e for e in await pg.evaluate("()=>window.__evs")]; Es = [e[1] for e in E]
            snd = [x[1] for x in await pg.evaluate("()=>window.__snd||[]")]
            starts = sum(1 for e in Es if e == 'p2:gplay:start:hop'); beats = sum(1 for e in Es if e == 'p2:gplay:beat:hop')
            tierev = [e for e in Es if e.startswith('p2:hop:tier:')]; land = [e for e in E if e[1].startswith('ryo:egy:land:')]; peak = [e for e in E if e[1].startswith('p2:gplay:peak:hop:')]
            ne = [x for x in snd if x.startswith('ryo_egy')]; old = sum(1 for x in snd if x == 'pl_chg_ryo')
            import re as _re; mm = _re.match(r'ryo:egy:land:(\d+):\+(\d+) SPIRIT:spv=(\d+):view=(\d+):', land[0][1]) if land else None
            exp_spv = mm.group(4) if mm else None; want_land = 'ryo:egy:land:%d:+%d SPIRIT:spv=%s:view=%s' % (n, n, exp_spv, exp_spv)
            dt = (land[0][0] - peak[0][0]) if land and peak else None
            ok = (okp and starts == 1 and beats == 1 and tierev == ['p2:hop:tier:%d:hops:%d:n:%d' % (tier, hops, n)] and ne == [SNDK[tier]] and old == 0
                  and len(land) == 1 and land[0][1].startswith(want_land + ':') and len(peak) == 1 and peak[0][1] == 'p2:gplay:peak:hop:%d' % tier and dt is not None and abs(dt) <= 60)
            check('ryo energy %s = %d -> tier %d: ONE play, %d hops, ONE sound %s, count lands "+%d SPIRIT" / meter lands on the shown Spirit (%s) on the peak' % (tag, n, tier, hops, SNDK[tier], n, exp_spv), ok,
                  {'starts': starts, 'beats': beats, 'tier': tierev, 'snd': ne, 'old': old, 'land': [x[1] for x in land], 'peak': [x[1] for x in peak], 'land_minus_peak_ms': dt and round(dt), 'chg': await ev(pg, "P2_CHG.state()"), 'r': r})
            await ev(pg, "window.__snd=[]")
        # uniform / gang outfit sets: painted2 draws none of them yet (P2_OUTFITS empty), the old sprite stays -> the new SOUND only, no hop, no errors
        assert await to_play(pg, 30000); await ev(pg, "root.FFF_P2_OFF=1"); await pg.wait_for_timeout(500)
        st = await ev(pg, "({cur:P2_CTL.cur(), outfits:Object.keys(P2_OUTFITS)})")
        await ev(pg, "window.__snd=[]"); await ev(pg, "window.__evs=[]")
        await ev(pg, PLAYS + "(%s)" % json.dumps({'id': cid, 'n': 2, 'sps': [10, 5], 'sp0': 3, 'hp': 300})); okp = await to_play(pg, 30000)
        Es = [e[1] for e in await pg.evaluate("()=>window.__evs")]; snd = [x[1] for x in await pg.evaluate("()=>window.__snd||[]")]
        check('ryo energy +10+5 with the old sprite (uniform/gang fallback): medium sound once, count lands +15, no hop, turn completes', okp and [x for x in snd if x.startswith('ryo_egy')] == ['ryo_egy2'] and 'pl_chg_ryo' not in snd and not any(e == 'p2:gplay:start:hop' for e in Es) and any(e.startswith('ryo:egy:land:15:+15 SPIRIT:') for e in Es), {'st': st, 'snd': [x for x in snd if 'chg' in x or 'egy' in x], 'land': [e for e in Es if e.startswith('ryo:egy:land')]})
        await ev(pg, "root.FFF_P2_OFF=0")
        await pg.wait_for_timeout(800)
        await b.close()
    check('no page errors', not RES['errs'], RES['errs'][:5]); check('no console errors', not RES['console'], RES['console'][:8])
    (OUT / 'result.json').write_text(json.dumps(RES, indent=1))
    nf = sum(1 for c in RES['checks'] if not c['ok']); print('SUMMARY checks=%d fail=%d' % (len(RES['checks']), nf), flush=True)
if __name__ == '__main__': asyncio.run(main())
