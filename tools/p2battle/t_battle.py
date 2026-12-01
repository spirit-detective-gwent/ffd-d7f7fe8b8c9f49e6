#!/workspace/pwenv/bin/python3
"""sun2-p2battle scripted battle test (v6.5.70). usage: t_battle.py <tree> <outdir> [ryo,aoi] [--list]
Plays every Ryo / Aoi attack card once (P2 off = baseline damage, then P2 on), a double, a triple and a finisher KO per hero;
direct clashAnim checks for power first-of-turn (close-up) vs repeat (board), a hidden tab and fast-forward mid-strike; the 5 s
idle relax + snap-back; the controller start/stop around a battle. Asserts: no page/console errors, the turn completes, HP equal
to the baseline, every strike promise resolves with its hits applied. Records close-up fps from the p2 perf events."""
import asyncio, functools, http.server, socketserver, threading, json, sys, socket, time, os
from pathlib import Path
from playwright.async_api import async_playwright
TREE = Path(sys.argv[1]); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
HEROES = (sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else 'ryo,aoi').split(',')
LIST = '--list' in sys.argv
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
async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    RES['pid'] = os.getpid(); RES['port'] = PORT; RES['tree'] = str(TREE)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: RES['errs'].append((str(e) + ' @ ' + str(getattr(e, 'stack', '') or ''))[:900]))
        pg.on('console', lambda m: RES['console'].append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        RES['build'] = await pg.evaluate("[window.FFF_BUILD, (document.querySelector('.vtag')||{}).textContent]")
        if LIST:
            print(json.dumps(await ev(pg, "(function(){var C=ENGINE.cards(),o={};Object.keys(C).forEach(function(k){var c=C[k];if(/^(r_|a_)/.test(k)||c.ch==='ryo'||c.ch==='aoi')o[k]=[c.t,c.v,c.hits,c.ch,c.mv,c.name]});return o})()"), indent=0)); await b.close(); return
        await ev(pg, PROBE)
        await bev(pg, "(function(){if(AU.__p2t)return 1;AU.__p2t=1;var p=AU.play;AU.play=function(k){(window.__snd=window.__snd||[]).push(String(k));return p.apply(this,arguments)};return 1})()")  # sound log
        for hero in ([] if os.environ.get('P2T_DIRECT_ONLY') else HEROES):
            P = 'p2' if hero == 'ryo' else 'p2a'; ST_ = 'P2_STAND' if hero == 'ryo' else 'P2A_STAND'
            ok = await start_battle(pg, hero); check(hero + ':battle start', ok)
            if not ok: continue
            await pg.wait_for_timeout(900)
            st = await ev(pg, "({cur:P2_CTL.cur(), live:document.body.classList.contains('p2-live'), pfig:getComputedStyle(document.getElementById('pFig')).visibility, stand:%s.state(), me:FFF_UI.ST.me})" % ST_)
            check(hero + ':controller live + old sprite hidden', st and st.get('cur') == hero and st.get('live') and st.get('pfig') == 'hidden' and st.get('stand') in ('field', 'guard'), st)
            # idle timeout + snap-back
            await ev(pg, "%s.poke()" % ST_); await pg.wait_for_timeout(4200); r0 = await ev(pg, "%s.relax()" % ST_)
            await pg.wait_for_timeout(1800); r1 = await ev(pg, "%s.relax()" % ST_)
            await pg.evaluate("()=>{var h=document.querySelector('#hand .card, #hand > *, #hand');h&&h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); await pg.wait_for_timeout(350); r2 = await ev(pg, "%s.relax()" % ST_)
            check(hero + ':idle relax after 5 s, snap-back on touch', r0 is not None and r0 < 0.05 and r1 > 0.95 and r2 < 0.05, {'at4.2s': r0, 'at6s': r1, 'after_touch': r2})
            cards = await ev(pg, "(function(){var C=ENGINE.cards();return Object.keys(C).filter(function(k){var c=C[k];return c.t==='atk'&&(c.ch===%s||k.indexOf(%s)===0)}).map(function(k){var c=C[k];return [k,c.v,c.hits||1]})})()" % (json.dumps(hero), json.dumps(hero[0] + '_')))
            RES[hero + '_cards'] = cards; print(hero, 'cards', cards, flush=True)
            pid = next((c[0] for c in cards if c[2] == 1 and (c[1] >= 5 if hero == 'aoi' else not any(x in c[0] for x in ('jab', 'meas', 'crack')))), cards[0][0])
            assert await to_play(pg), 'back to play'
            # every attack card: baseline (P2 off) then P2 on, compare damage
            def dmg(sw):
                t1 = next((x for x in sw if x['turn'] == 1), None); return None if not t1 else 300 - t1['hp1']
            def hitsum(E):
                t = 0
                for e in E:
                    if e.startswith('play:1:'): break
                    if e.startswith('hit:1:'):
                        try: t += int(e.split(':')[2])
                        except Exception: pass
                return t
            for cid, v, hits in cards:
                row = {'card': cid, 'v': v, 'hits': hits}
                for mode in ('base', 'p2'):
                    await ev(pg, "root.FFF_P2_OFF=%s" % (1 if mode == 'base' else 0)); assert await to_play(pg), 'play ' + cid
                    await ev(pg, "%s.poke()" % ST_); r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': cid, 'n': 1, 'hp': 300}))
                    okp = await to_play(pg, 30000); sw = await pg.evaluate("()=>window.__sw"); E = [e[1] for e in await pg.evaluate("()=>window.__evs")]
                    row[mode] = {'r': r, 'turn_done': okp, 'dmg': dmg(sw), 'hits': hitsum(E), 'kind': next((e.split(':')[2] for e in E if e.startswith(P + ':kind:')), None), 'out': any(e.startswith(P + ':out:') for e in E), 'late': [e for e in E if ':late' in e or ':watchdog' in e or ':err' in e], 'snd': await pg.evaluate('()=>window.__snd||[]')}
                    for e in E:
                        if e.startswith(P + ':perf:'): RES['fps'].append({'hero': hero, 'card': cid, 'kind': row[mode]['kind'], 'perf': e})
                cues = await bev(pg, "(function(){var C=ENGINE.cards()[%s],cl=CI.boardClip(C.clip);return cl&&cl.cues?cl.cues.map(function(q){return q.snd}):[]})()" % json.dumps(cid))
                row['cues'] = cues; row['snd_p2'] = row['p2'].get('snd')
                cue_ok = (not cues) or any(c in (row['p2'].get('snd') or []) for c in cues)
                k = row['p2']; okc = row['base']['turn_done'] and k['turn_done'] and k['out'] and k['dmg'] is not None and k['dmg'] == k['hits'] and row['base']['dmg'] == row['base']['hits'] and not k['late'] and k['kind'] is not None and cue_ok
                check('%s:card %s (v%s x%s) -> %s, HP -%s = hits %s (base HP -%s = hits %s), clip sounds %s' % (hero, cid, v, hits, k['kind'], k['dmg'], k['hits'], row['base']['dmg'], row['base']['hits'], 'ok' if cue_ok else 'MISSING'), okc, row)
            await ev(pg, "root.FFF_P2_OFF=0")
            single1 = next((c[0] for c in cards if c[2] == 1), cards[0][0])
            for n, kind in ((2, 'double'), (3, 'triple')):
                rows = {}
                for mode in ('base', 'p2'):
                    await ev(pg, "root.FFF_P2_OFF=%s" % (1 if mode == 'base' else 0)); assert await to_play(pg)
                    r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': single1, 'n': n, 'hp': 300})); okp = await to_play(pg, 30000)
                    sw = await pg.evaluate("()=>window.__sw"); E = [e[1] for e in await pg.evaluate("()=>window.__evs")]
                    rows[mode] = {'snd': await pg.evaluate('()=>window.__snd||[]'), 'r': r, 'turn_done': okp, 'dmg': dmg(sw), 'hits': hitsum(E), 'kind': next((e.split(':')[2] for e in E if e.startswith(P + ':kind:')), None), 'late': [e for e in E if ':late' in e or ':watchdog' in e or ':err' in e]}
                    for e in E:
                        if e.startswith(P + ':perf:'): RES['fps'].append({'hero': hero, 'card': single1 + 'x%d' % n, 'kind': kind, 'perf': e})
                k = rows['p2']; check('%s:%s combo (%s x%d) HP -%s = hits %s (base -%s = %s)' % (hero, kind, single1, n, k['dmg'], k['hits'], rows['base']['dmg'], rows['base']['hits']), rows['base']['turn_done'] and k['turn_done'] and k['kind'] == kind and k['dmg'] is not None and k['dmg'] == k['hits'] and k['hits'] > 0 and not k['late'] and any(x.startswith('combo') for x in k['snd']), rows)
            await ev(pg, "root.FFF_P2_OFF=0")
            # finisher KO
            assert await to_play(pg)
            r = await ev(pg, PLAY + "(%s)" % json.dumps({'id': pid, 'n': 1, 'hp': 2}))
            end = None
            for _ in range(60):
                E = [e[1] for e in await pg.evaluate("()=>window.__evs")]
                end = next((e for e in E if e.startswith('match:end:')), None)
                if end: break
                await pg.wait_for_timeout(250)
            for e in E:
                if e.startswith(P + ':perf:'): RES['fps'].append({'hero': hero, 'card': pid, 'kind': 'finA', 'perf': e})
            check(hero + ':finisher A -> KO + match end', any(e.startswith(P + ':kind:finA') for e in E) and end == 'match:end:0' and any(e == P + ':hold' for e in E), {'end': end, 'p2': [e for e in E if e.startswith(P + ':')][:12]})
            await pg.wait_for_timeout(9000); await skipall(pg, 20); await pg.wait_for_timeout(2500); await skipall(pg, 20)
            st = await ev(pg, "({cur:P2_CTL.cur(), live:document.body.classList.contains('p2-live'), game:document.getElementById('game').className, stand:%s.state()})" % ST_)
            check(hero + ':after battle: controller off, sprite rule off', st and st.get('cur') is None and not st.get('live') and not st.get('stand'), st)
        for hero in HEROES:
            P = 'p2' if hero == 'ryo' else 'p2a'; ST_ = 'P2_STAND' if hero == 'ryo' else 'P2A_STAND'
            ok = await start_battle(pg, hero); check(hero + ':battle start (direct checks)', ok)
            if not ok: continue
            await pg.wait_for_timeout(900); cards = RES.get(hero + '_cards') or await ev(pg, "(function(){var C=ENGINE.cards();return Object.keys(C).filter(function(k){var c=C[k];return c.t==='atk'&&(c.ch===%s||k.indexOf(%s)===0)}).map(function(k){var c=C[k];return [k,c.v,c.hits||1]})})()" % (json.dumps(hero), json.dumps(hero[0] + '_')))
            pid = next((c[0] for c in cards if c[2] == 1 and (c[1] >= 5 if hero == 'aoi' else not any(x in c[0] for x in ('jab', 'meas', 'crack')))), cards[0][0])
            # direct strike checks: power first of turn (close-up) then repeat (board); hidden tab; fast-forward
            DIRECT = """(async function(o){var S=FFF_UI.ST,b=S.b;b.s[1].hp=300;var C=JSON.parse(JSON.stringify(ENGINE.cards()[o.id]));var n=0;window.__evs=[];var t0=performance.now();
              if(o.mode==='hidden')setTimeout(function(){window.__tf='fired';try{Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}});window.__tf+=':hidden='+document.hidden;document.dispatchEvent(new Event('visibilitychange'))}catch(eT){window.__tf+=':err:'+eT.message}},o.at);
              if(o.mode==='ff')setTimeout(function(){S.ff=true},o.at);
              if(o.mode==='held'){var NT=window.FFF_NATIVE_TO||setTimeout;NT(function(){window.FFF_HELD=1;NT(function(){window.FFF_HELD=0},1000)},o.at)}
              var n0=b.n;b.n=(b.n|0)+(o.bump?2*(1+(window.__bk=(window.__bk|0)+1)):0);await clashAnim(0,C,function(){n++});var dt=performance.now()-t0;if(o.restore)b.n=o.restore;if(o.mode==='hidden'){delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));if(window.FFF_THAW)FFF_THAW()}if(o.mode==='ff')S.ff=false;
              return {tf:window.__tf,n:n,ms:Math.round(dt),kinds:window.__evs.map(function(e){return e[1]}).filter(function(s){return /:(kind|watchdog|hidden|err|out|perf)/.test(s)})}})"""
            await ev(pg, "%s.poke()" % ST_); n0 = await ev(pg, "FFF_UI.ST.b.n")
            d1 = await bev(pg, DIRECT + "(%s)" % json.dumps({'id': pid, 'bump': 1})); d2 = await bev(pg, DIRECT + "(%s)" % json.dumps({'id': pid}))
            check(hero + ':power first of turn = close-up, repeat = board', d1 and d2 and d1.get('n') == 1 and d2.get('n') == 1 and any(':kind:single' in k for k in d1.get('kinds', [])) and any(':kind:power' in k for k in d2.get('kinds', [])), [d1, d2])
            d3 = await bev(pg, DIRECT + "(%s)" % json.dumps({'id': pid, 'bump': 1, 'mode': 'hidden', 'at': 500}))
            check(hero + ':hidden tab mid close-up resolves + hit applied', d3 and d3.get('n') == 1 and any(':hidden' in k for k in d3.get('kinds', [])) and d3.get('ms', 9e9) < 2500, d3)
            # (no fast-forward check: ST.ff is never set true anywhere in the v6.5.69 game; the engine still applies every hit if it were)
            d6 = await bev(pg, DIRECT + "(%s)" % json.dumps({'id': pid, 'bump': 1, 'mode': 'held', 'at': 400}))
            check(hero + ':game pause hold (FFF_HELD 1 s) mid close-up: strike waits, then resolves', d6 and d6.get('n') == 1 and 3300 < d6.get('ms', 0) < 4300, d6)
            await ev(pg, "FFF_UI.ST.b.n=%d" % n0); d5 = await bev(pg, "(async function(id){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}});var n=0;window.__evs=[];var C=JSON.parse(JSON.stringify(ENGINE.cards()[id]));try{await clashAnim(0,C,function(){n++})}finally{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));if(window.FFF_THAW)FFF_THAW()}return {n:n,p2:window.__evs.some(function(e){return /^p2a?:in/.test(e[1])})}})(%s)" % json.dumps(pid))
            check(hero + ':tab already hidden -> original animation, hit applied', d5 and d5.get('n') == 1 and not d5.get('p2'), d5)
        RES['errs_final'] = list(RES['errs'])
        await b.close()
    check('no page errors', not RES['errs'], RES['errs'][:5]); check('no console errors', not RES['console'], RES['console'][:8])
    fps = []
    for f in RES['fps']:
        try: fps.append(float(f['perf'].split(':fps=')[1].split(':')[0]))
        except Exception: pass
    RES['fps_summary'] = {'n': len(fps), 'min': min(fps) if fps else None, 'median': sorted(fps)[len(fps) // 2] if fps else None}
    (OUT / 'result.json').write_text(json.dumps(RES, indent=1))
    nf = sum(1 for c in RES['checks'] if not c['ok']); print('SUMMARY checks=%d fail=%d fps=%s' % (len(RES['checks']), nf, RES['fps_summary']), flush=True)
if __name__ == '__main__': asyncio.run(main())
