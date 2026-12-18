#!/workspace/pwenv/bin/python3
"""rec_op2.py OUTDIR [ryo|aoi] : the overworld Special opener (opener v2) on N unaware Ch2 men spread over the screen in the town.
MODE=rec (default): deterministic 390x844 capture (virtual clock, 30 fps) from PRE s before the tap until TAIL s after the battle screen; also stills of the
button dark (Special not full) and lit (both Specials full) with the pull rings. MODE=perf: real time, hi tier (390x844 DPR3, no throttle), rAF frame times
from the op2 fire event to its end event. Env N (4), ENEMY (c2_boso), TIER (hi)."""
import asyncio, os, sys, json, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib_hb import *
ARGS = [a for a in sys.argv[1:] if not a.endswith('index.html')]
OUT = ARGS[0]; WHO = ARGS[1] if len(ARGS) > 1 else 'ryo'; N = int(os.environ.get('N', '4')); MODE = os.environ.get('MODE', 'rec')
os.makedirs(OUT, exist_ok=True); FPS = 30.0; PRE = float(os.environ.get('PRE', '0.4')); TAIL = float(os.environ.get('TAIL', '0.6')); MAXS = float(os.environ.get('MAXS', '9'))
CREW2 = r"""(function(id, n, hx, hy){ var c={k:'op2_rev', ids:[], at:[hx+190,hy], tr:0, z:'Chuo-dori (west)', n:'the review crew'}; for(var i=0;i<n;i++) c.ids.push(id);
  if(!C2CREW.some(function(o){return o.k===c.k})) C2CREW.push(c); C2V2.KIND[c.k]='street';
  var r=W.ryo; W.path=[]; W.arrive=null; r.x=hx; r.y=hy; r.dir=2; place(r,0); if(W.aoi&&W.aoi!==r){W.aoi.x=hx-40; W.aoi.y=hy+26; place(W.aoi,0);} try{camera(true)}catch(e){}
  var S=W.S||1, x0=W.cam.x+20/S, x1=W.cam.x+(W.vw-20)/S, y0=W.cam.y+120/S, y1=W.cam.y+(W.vh-120)/S, C=[];
  for(var y=y0;y<=y1;y+=10) for(var x=x0;x<=x1;x+=10){ var d=Math.hypot(x-hx,(y-hy)*1.0); if(d<95||d>330||x<hx+30) continue; if(!okAt(x,y)||!okAt(x-8,y)||!okAt(x+8,y)||!losClear(hx,hy,x,y,okAt)||(typeof g38tNoGo==='function'&&g38tNoGo(x,y))) continue; C.push([x,y]); }
  var P=[]; if(C.length){ C.sort(function(a,b){return Math.hypot(a[0]-hx,a[1]-hy)-Math.hypot(b[0]-hx,b[1]-hy)}); P.push(C[0]);
    while(P.length<n){ var best=null,bd=-1; C.forEach(function(p){ var m=1e9; P.forEach(function(q){ m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1])); }); if(m>bd){bd=m;best=p;} }); if(!best) break; P.push(best); } }
  var men=[]; for(var j=0;j<P.length;j++){ var f=g38tSpawn(c,id,j,c.k+'_'+j,P[j]); f.c2v2=1; var fa=Math.atan2(P[j][1]-hy,P[j][0]-hx); f.fa=fa; f.face=fa; f.wait=999; f.s.flip=false; waddle(f.s,0,fa); men.push(f); }
  window.__men=men; return JSON.stringify({S:S,cam:[W.cam.x,W.cam.y],men:men.map(function(f){return [f.id,Math.round(f.s.x),Math.round(f.s.y)]})}); })"""
HOLD2 = r"""(function(){ W.scr=0; (window.__men||[]).forEach(function(f){ f.st='g38'; var fa=Math.atan2(f.hy-W.ryo.y,f.hx-W.ryo.x); f.fa=fa; f.sus=0; f.qm=0; f.wait=999; f.tx=null; f.ty=null; if(f.s){f.s.x=f.hx;f.s.y=f.hy;} }); return 1; })()"""
LOG2 = r"""(function(){ window.__hb=[]; var e0=ev; ev=function(s){ try{ if(/op2|opn:|sk2|c2v2:go|match:/.test(String(s))) window.__hb.push([Math.round(performance.now()), String(s)]); }catch(e){} return e0.apply(this,arguments); }; return 1; })()"""
SP = r"""(function(v){ SAVE.sp=v; SAVE.chars=SAVE.chars||{}; var o=SAVE.act==='aoi'?'ryo':'aoi'; SAVE.chars[o]=SAVE.chars[o]||{}; SAVE.chars[o].sp=v; try{hud()}catch(e){} return JSON.stringify({act:SAVE.act,sp:SAVE.sp,o:phSp(o)}); })"""
ST = "JSON.stringify({b:(function(){var e=document.getElementById('op2b');return e?[e.style.display,e.children[0].className,e.children[1].className]:null})(),st:(window.FFF_OP2||{}).state,list:(window.FFF_OP2&&FFF_OP2.list().length),ctx:opnCtxOk()})"
async def setup2(pg, who, hx=640, hy=1700):
    st = await ev(pg, STATE + "(0,'%s')" % who)
    await ev(pg, "c2Go('town',[%d,%d,0]);1" % (hx, hy)); await pg.wait_for_timeout(2600); await ev(pg, HUSH); await skipall(pg, 3); await ev(pg, HUSH)
    ln = json.loads(await ev(pg, LANE + "(%d,%d,%d,%d)" % (hx - 20, hx + 260, hy - 16, hy + 40)))
    if ln: hx, hy = ln
    crew = await ev(pg, CREW2 + "('%s',%d,%d,%d)" % (os.environ.get('ENEMY', 'c2_boso'), N, hx, hy)); await ev(pg, LOG2)
    await pg.wait_for_timeout(900); await ev(pg, HOLD2); await ev(pg, HUSH); return st, crew
async def main():
    async with async_playwright() as p:
        srv = serve(m.PORT, os.environ['TREE']); errs = []
        tier = os.environ.get('TIER', 'hi')
        inits = (["window.FFF_TIER_FORCE='%s'" % tier] if MODE == 'perf' else [VCLK, "window.FFF_TIER_FORCE='%s'" % tier])
        lo = MODE == 'perf' and tier == 'lo'; RATE = float(os.environ.get('RATE', '10' if lo else '1'))  # lo: iPhone 6s floor profile as tools/hanabi/perf_hb.py (375x667 DPR2, CPU x10)
        b, ctx, pg = await boot(p, errs, inits, vp=(375, 667) if lo else (390, 844), dpr=(2 if lo else 3) if MODE == 'perf' else None)
        st, crew = await setup2(pg, WHO); print('state', st, 'crew', crew, flush=True)
        if MODE == 'rec':
            print('dark', await ev(pg, SP + "(5)"), flush=True); await pg.wait_for_timeout(500); print('st', await ev(pg, ST)); await pg.screenshot(path=OUT + '/still_button_dark.png')
        print('lit', await ev(pg, SP + "(40)"), flush=True); await ev(pg, HOLD2); await pg.wait_for_timeout(600); s0 = await ev(pg, ST); print('st', s0, flush=True)
        if MODE == 'rec': await pg.screenshot(path=OUT + '/still_button_lit.png')
        if os.environ.get('FV'): await ev(pg, 'FFF_OP2.FV=%d' % int(os.environ['FV']))  # finisher variant (t4498u): 1 shoulder touch, 2 one-inch back punch, 3 ground slam, 4 collar yank
        if os.environ.get('FXS'): print('fxs', await ev(pg, open(os.path.dirname(os.path.abspath(__file__)) + '/fxsampler.js').read()), await ev(pg, 'FFFX.style=%d' % int(os.environ['FXS'])), flush=True)  # fire sampler (t4492u): FXS=1..6 swaps ONLY the hit fire fx
        FIRE2 = "(function(){ W.busy=false; W.cool=0; return String(FFF_OP2.fire('%s','rec')); })()" % WHO
        if MODE == 'perf':
            if RATE != 1: await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': RATE})
            await ev(pg, "(function(){window.__ft=[];var l=performance.now();(function f(t){window.__ft.push([t,t-l]);l=t;requestAnimationFrame(f)})(l);return 1})()"); await pg.wait_for_timeout(1200)
            print('fire', await ev(pg, FIRE2), flush=True)
            for i in range(150):
                await pg.wait_for_timeout(100)
                if await ev(pg, "document.getElementById('game').classList.contains('on')"): break
            await pg.wait_for_timeout(400)
            lg = json.loads(await ev(pg, "JSON.stringify(window.__hb||[])")); ft = json.loads(await ev(pg, "JSON.stringify(window.__ft)"))
            t = lambda s: next((e[0] for e in lg if s in e[1]), None); t0 = t('opn:fire:sp2'); t1 = t('op2:end')
            if t0 and t1: print('S6WIN move %.1f %.1f' % (t0, t1), flush=True)  # tools/p6s/split.py --log (calibrated iPhone 6s model; run unthrottled, RATE=1, under the p6s site shim with FFF_TRACE)
            d = [x[1] for x in ft if t0 and t1 and t0 < x[0] <= t1]; d2 = sorted(d, reverse=True)
            res = dict(who=WHO, n=N, rate=RATE, vp=list(pg.viewport_size.values()), tier=await ev(pg, "String(window.FFF_TIER&&FFF_TIER.lo?'lo':'hi')"), ms=(t1 - t0) if t0 and t1 else None, frames=len(d), fps=round(1000 * len(d) / sum(d), 1) if d else None,
                       median_ms=round(statistics.median(d), 1) if d else None, p99_ms=round(d2[max(0, len(d) // 100)], 1) if d else None, worst_ms=[round(x, 1) for x in d2[:5]], over_25ms=sum(1 for x in d if x > 25), errors=errs[:4], events=[e[1] for e in lg][:60])
            json.dump(dict(ft=ft, lg=lg), open(OUT + '/frames_%s_%d%s.json' % (WHO, N, '_lo' if lo else ''), 'w'))  # per-frame times + event log, to find where the slow frames are
            json.dump(res, open(OUT + '/perf_%s_%d%s.json' % (WHO, N, '_lo' if lo else ''), 'w'), indent=1); print(json.dumps(res)[:1500]); await b.close(); return
        await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS; n = 0; fired = None; on_at = None; frames = []
        while True:
            t = n / FPS
            if fired is None and t >= PRE: print('fire', await ev(pg, FIRE2), flush=True); fired = n
            await pg.screenshot(path='%s/f%04d.png' % (OUT, n), timeout=60000)
            s = json.loads(await ev(pg, "JSON.stringify({on:document.getElementById('game').classList.contains('on'),f:(window.FFF_OP2||{}).f,v:!!(window.FFF_OP2||{}).void,pups:document.querySelectorAll('.hbpup').length,cam:(function(w){return w?[w.style.scale,w.style.translate]:null})(document.getElementById('wv'))})"))
            frames.append([n, round(t, 3), s])
            if on_at is None and s['on']: on_at = n
            if (on_at is not None and n - on_at >= TAIL * FPS) or t > MAXS + PRE: break
            try: await asyncio.wait_for(pg.evaluate("window.__vadv(%f)" % dt), 60)
            except asyncio.TimeoutError: print('HANG at frame', n, flush=True); break
            n += 1
        lg = json.loads(await ev(pg, "JSON.stringify(window.__hb||[])"))
        json.dump({'fps': FPS, 'fired_frame': fired, 'battle_frame': on_at, 'frames': frames, 'events': lg, 'errors': errs}, open(OUT + '/log.json', 'w'), indent=1)
        print('frames', n + 1, 'fired', fired, 'battle_on', on_at, 'errors', errs[:6]); print('events', [e[1] for e in lg][:70])
        await b.close()
asyncio.run(main())
