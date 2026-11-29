#!/workspace/pwenv/bin/python3
"""FFF_SM mockup harness: start a Ch1 story fight straight from the title, force a KO hit (foe HP + card value), record.
usage: sh.py <scenario> [outdir]   scenarios: small huge endA endB perf   (env VID=dir to record, FFD_INDEX=index)"""
import asyncio, functools, http.server, socketserver, threading, os, sys, json, time, socket, subprocess, glob
from pathlib import Path
from playwright.async_api import async_playwright
INDEX = Path(os.environ.get('FFD_INDEX', '/workspace/v6568/slowmo/index.html'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
def freeport():
    k = socket.socket(); k.bind(('127.0.0.1', 0)); p = k.getsockname()[1]; k.close(); return p
START = """(o)=>{ window.FFF_SM_RES=o.res; if(o.nocam) window.FFF_SM_NOCAM=1; window.FFF_NO_TUT=1; if(o.off) window.FFF_SM_OFF=1;
 FFF_UI.startMatch('ryo',{foes:o.foes,hp:0,boss:false,mini:o.mini||null,drop:o.drop||3,partner:'Aoi',esc:null,ctx:{},
   settle:function(w,st){ return w ? {lines:(o.cards&&o.cards.length?['BOND +14 XP','NEW CARD! Bridge Smash']:[]),cards:o.cards||[],bond:{path:'balanced',up:false,before:{frac:.3,at:30,need:100,lv:2},after:{frac:.44,at:44,need:100,lv:2}}} : {lines:[]}; },
   pst:{combo:true,hp:46,spirit:10,sig2:null,disc:0,cmax:3}}); return 1 }"""
FORCE = """(o)=>{ var S=FFF_UI.ST,b=S.b; if(!b||b.turn!==0||S.busy||S.phase!=='play') return 'wait:'+(b&&b.turn)+':'+S.busy+':'+S.phase;
 var op=b.s[1]; op.hp=o.hp; op.guard=0; op.dodge=0; var me=b.s[0]; me.buff=0;
 var c=me.hand.find(function(x){return x.t==='atk'&&(x.hits||1)===1})||me.hand[0]; c.t='atk'; c.v=o.v; c.hits=1; delete c.pierce; delete c.crk; if(o.free){c.cost=0;c.c=0;}
 S.sel=c.u; S.combo=[]; FFF_UI.render(false); return FFF_UI.playCommit() ? 'played:'+c.id+':v'+o.v+':hp'+o.hp : 'nocommit' }"""
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);(window.__fa=window.__fa||[]).push(t);l=t;requestAnimationFrame(f)})(l);}"
def stats(ft):
    ft = ft[2:]
    if not ft: return {}
    tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft) // 100)
    return dict(fps=round(1000 * len(ft) / tot, 1), low1=round(1000 / (sum(s[:n]) / n), 1), frames=len(ft), worst_ms=round(s[0], 1))
async def main(sc, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); port = freeport(); errs = []; evs = []
    srv = TS(('127.0.0.1', port), functools.partial(Q, directory=str(INDEX.parent))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    vid = os.environ.get('VID'); thr = float(os.environ.get('THR', '0') or 0)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
        kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=float(os.environ.get('DSF', '1')))
        if vid: kw.update(record_video_dir=vid, record_video_size={'width': 390, 'height': 844})
        ctx = await b.new_context(**kw); pg = await ctx.new_page(); t_open = time.time()
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text[:200]))
        await pg.goto(f'http://127.0.0.1:{port}/index.html', timeout=120000); await pg.wait_for_timeout(3000)
        if thr:
            cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(800)
        if os.environ.get('WORLD', '1') == '1':
            await pg.evaluate("()=>{window.FFF_NO_TUT=1; WORLD_API.enter(true)}"); await pg.wait_for_timeout(2500)
            for i in range(8):
                c = await pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
                if not c: break
                await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{window.__evs=[];window.__hk=function(){var A=FFF_UI.ST.events;if(A.__hk)return;A.__hk=1;var p=A.push;A.push=function(s){if(/^(sm:|fin:|vc:|ko$|down$|match:end|hit:)/.test(s))window.__evs.push([Math.round(performance.now()),s]);return p.apply(this,arguments)}};window.__hk();setInterval(window.__hk,50)}")
        o = {'off': bool(os.environ.get('SMOFF')), 'nocam': bool(os.environ.get('NOCAM')), 'res': 'B' if sc == 'endB' else 'A', 'foes': ['bully1', 'bully2'] if sc in ('small', 'huge', 'perf') else ['bully1'], 'cards': ['r_bridge'] if sc in ('endA', 'endB') else [], 'drop': 3}
        await pg.evaluate(START, o); await pg.wait_for_timeout(2500)
        for i in range(10):   # past the opening swap
            ph = await pg.evaluate("()=>FFF_UI.ST.phase")
            if ph == 'play': break
            await pg.evaluate("()=>{var a=document.getElementById('btnAct'); if(a) a.click()}"); await pg.wait_for_timeout(700)
        if os.environ.get('PROBE_FIG'):
            print('FIGS', await pg.evaluate("()=>[...document.querySelectorAll('.standreg,.spreadfig,canvas')].filter(e=>e.offsetParent).map(e=>{var q=e.id+'.'+e.className;var r=e&&e.getBoundingClientRect();return q+' '+(r?[r.left|0,r.top|0,r.width|0,r.height|0].join(','):'none')+' '+(e?getComputedStyle(e).display+'/'+getComputedStyle(e).visibility:'')})")); return
        plan = {'small': (2, 5), 'huge': (1, 7), 'endA': (2, 8), 'endB': (2, 8), 'perf': (2, 5)}[sc]
        await pg.wait_for_timeout(600)
        if sc == 'perf':
            pcdp = await ctx.new_cdp_session(pg); await pcdp.send('Performance.enable')
            if thr > 1: await pcdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
            M0 = {x['name']: x['value'] for x in (await pcdp.send('Performance.getMetrics'))['metrics']}
            await pg.evaluate(SAMP)
        t_play = time.time()
        for i in range(40):
            r = await pg.evaluate(FORCE, {'hp': plan[0], 'v': plan[1]})
            if r.startswith('played'): break
            await pg.wait_for_timeout(300)
        print('force', r, flush=True)
        shots = {}
        async def still(name): await pg.screenshot(path=str(out / (name + '.png'))); shots[name] = 1; print('still', name, flush=True)
        if sc in ('small', 'huge', 'perf'):
            for i in range(30):
                e = [x[1] for x in await pg.evaluate("()=>window.__evs")]
                if any(s.startswith('sm:ok:' + ('small' if sc != 'huge' else 'huge')) and s.count(':') == 3 for s in e) and sc + '_mid' not in shots and sc != 'perf': await pg.wait_for_timeout(120); await still(sc + '_mid')
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(2500)
            if sc == 'perf':
                # second overkill (huge) after the cooldown, then finish the match on a final KO
                for j in range(60):
                    r2 = await pg.evaluate(FORCE, {'hp': 1, 'v': 7})
                    if r2.startswith('played'): break
                    await pg.wait_for_timeout(300)
                print('force2', r2, flush=True); await pg.wait_for_timeout(5000)
                for j in range(60):
                    r3 = await pg.evaluate(FORCE, {'hp': 2, 'v': 8, 'free': 1})
                    if r3.startswith('played'): break
                    await pg.wait_for_timeout(300)
                print('force3', r3, flush=True); await pg.wait_for_timeout(9000)
                await pg.evaluate("window.__run=false")
                M1 = {x['name']: x['value'] for x in (await pcdp.send('Performance.getMetrics'))['metrics']}
                print('HEAT', round(100 * (M1['TaskDuration'] - M0['TaskDuration']) / (M1['Timestamp'] - M0['Timestamp']), 1), flush=True)
                if os.environ.get('PROF'):
                    fa = await pg.evaluate("window.__fa"); ev = await pg.evaluate("window.__evs"); marks = [(t, n) for t, n in ev if n in ('sm:ok:go:small', 'sm:ok:end:small', 'hit:0:4', 'sm:fin:in:huge:6', 'hit:1:7', 'ko', 'sm:fin:hit', 'match:end:0', 'vc:step:pose', 'sm:pose:in', 'vc:step:grade', 'vc:step:out', 'vc:step:spot')]
                    edges = [fa[0]] + [t for t, n in marks] + [fa[-1]]; names = ['start'] + [n for t, n in marks]
                    for k in range(len(edges) - 1):
                        seg = [b - a for a, b in zip(fa, fa[1:]) if edges[k] <= b < edges[k + 1]]
                        if seg: print('SEG %-18s %6.0fms fps %5.1f max %5.0f n>34 %d' % (names[k], edges[k + 1] - edges[k], 1000 * len(seg) / max(1, sum(seg)), max(seg), sum(1 for x in seg if x > 34)), flush=True)
                print('PERF', json.dumps(stats(await pg.evaluate("window.__ft"))), flush=True)
        else:
            t0 = time.time(); seen = set()
            while time.time() - t0 < 26:
                e = [x[1] for x in await pg.evaluate("()=>window.__evs")]
                for key, nm, dl in (('sm:fin:in', 'freeze', 250), ('sm:fin:hit', 'music_hit', 400), ('sm:cap:enemy', 'enemy_line', 1300), ('vc:step:pose', 'pose', 2000), ('vc:step:grade', 'grade', 700), ('sm:resA', 'resultA', 1800), ('sm:resB', 'resultB', 2600)):
                    if any(x.startswith(key) for x in e) and key not in seen:
                        seen.add(key); await pg.wait_for_timeout(dl); await still(sc + '_' + nm)
                if os.environ.get('PROBE_KO') and any(x.startswith('fin:down') for x in e) and 'pk' not in seen:
                    seen.add('pk'); print('PROBEKO', await pg.evaluate("()=>{var k=document.querySelector('.kopose,.kodown,[class*=kopose]');var g=document.getElementById('game');var all=[...document.querySelectorAll('#game > *')].filter(x=>/ko/.test(x.className)).map(x=>x.className+' '+x.style.cssText.slice(0,160)+' R'+JSON.stringify(x.getBoundingClientRect()));return {gt:getComputedStyle(g).transform,gr:g.getBoundingClientRect(),all:all,fb:document.querySelector('#fE .fbody').getBoundingClientRect()}}"))
                if os.environ.get('PROBE_END') and 'match:end:throw' in e:
                    print('PROBE', await pg.evaluate("()=>{var b=FFF_UI.ST.b; b._ended=0; try{FFF_UI.endMatch(); return 'ok'}catch(x){return String(x.stack).slice(0,600)}}")); break
                if sc == 'endB' and 'sm:resB' in seen and time.time() - t0 > 20: break
                if sc == 'endA' and 'vc:end' in e and time.time() - t0 > 18: break
                await pg.wait_for_timeout(100)
            if sc == 'endB':
                c = await pg.evaluate("()=>{var b=document.querySelector('.smr-go');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}")
                print('continue btn', c, flush=True)
                if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(1800)
        evs = await pg.evaluate("()=>window.__evs"); t_end = time.time()
        await ctx.close(); await b.close()
    srv.shutdown(); srv.server_close()
    print('EVS', json.dumps(evs)); print('ERRS', errs[:8])
    if vid:
        import glob, subprocess
        v = sorted(glob.glob(vid + '/*.webm'), key=os.path.getmtime)[-1]
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout.strip() or 0)
        ss = max(0, dur - (t_end - t_play) - 0.1)  # align on the end (frames drop under load, so the start drifts)
        name = {'small': 'overkill_small', 'huge': 'overkill_huge', 'endA': 'ending_A', 'endB': 'ending_B'}.get(sc, sc)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % ss, '-i', v, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-an', str(out / (name + '.mp4'))], check=True); print('video', out / (name + '.mp4'))
asyncio.run(main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '/workspace/v6568/slowmo_shots'))
