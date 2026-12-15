#!/usr/bin/env python3
"""mem_amb.py (copy of tools/alleysoft/amb_perf.py + heap after GC, DOM nodes, #world canvases and FFF_SPV image cache after every run; REPS=15 for a long session)
amb_perf.py TREE OUT (1x rAF frame times through each ambush; from amb_check.py) [HTML] : trigger the regular rig ambush (Aoi back / Aoi front / Ryo back / Ryo front) on every Ch1 + Ch2 overworld enemy look,
in the Library foyer (dl_hall), one page, KO mode (no battle between runs). Per run: a still of the standing overworld enemy, then 3 stills of the
ambush canvas (anim time ~150 / 450 / 1000 ms after it starts; the game clock is frozen through __setSlow while each still is taken).
PT_SPEED=4 (harness clock x4). Writes OUT/<who>_<side>_<look>_{ow,t0,t1,t2}.png + OUT/runs.json + console errors."""
import asyncio, sys, os, json, functools, http.server, threading, socket, time
sys.path.insert(0, '/workspace/alleycat2/wt/tools/ch2stage/harness'); import h as H
from playwright.async_api import async_playwright
tree, out = sys.argv[1], sys.argv[2]; html_src = sys.argv[3] if len(sys.argv) > 3 else os.path.join(tree, 'index.html'); os.makedirs(out, exist_ok=True)
SPEED = float(os.environ.get('PT_SPEED', '4') or 4); os.environ['PT_SPEED'] = str(SPEED)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
ROSTER = os.environ.get('ROSTER', 'bully1,bully2,bully3,bully4,drum,paint,c2_punkY1,c2_punkY2,c2_punkY3,c2_suit,c2_suitR,c2_hustler,c2_boso,c2_bosoD,c2_doorman,bouncer,ck_dealer').split(',')
MOVES = [m.split(':') for m in os.environ.get('MOVES', 'aoi:back:side,aoi:front:side,ryo:back:side,ryo:front:side').split(',')]
TS = [float(x) for x in os.environ.get('TS', '150,450,1000').split(',')]
SPAWN = r"""(function(who,id,side,vd){ if(SAVE.act!==who) switchChar(who); SAVE.gsk=side==='alley'?{alley:1}:{}; if(side==='alley') side='back'; SAVE.intro=1; SAVE.ngp=1; W.tut=false; W.cool=99; W.busy=false; W.ambOn=null;
 (W.dgF||[]).forEach(function(q){ if(q.s&&q.s.el) q.s.el.remove(); }); W.dgF=[]; document.querySelectorAll('#world .wlie,#world .wdown,#world canvas.amb2f,#world canvas.td3').forEach(function(e){e.remove()});
 var X=+(window.__XY||[420,520])[0], Y=+(window.__XY||[420,520])[1], k=(id.indexOf('c2_')===0||/^(bouncer|ck_)/.test(id))?(C2K[id]||1.15):1;
 var want=null; if(/^c2_punkY\d$/.test(id)) { want=id; id='c2_punk'; }
 if(id==='c2_suitR') { root.FFF_LOOK={c2_suit:'c2_suitR'}; id='c2_suit'; } else if(id==='c2_bosoD') { root.FFF_LOOK={c2_boso:'c2_bosoD'}; id='c2_boso'; } else if(id==='c2_suit'||id==='c2_boso') { root.FFF_LOOK={}; root.FFF_LOOK[id]=id; } else root.FFF_LOOK=null;
 if(window.__PQ){ try{ dropPack(window.__PQ); }catch(eP){} window.__PQ=null; }
 var pool = window.__POOL && !(id.indexOf('c2_')===0||/^(bouncer|ck_)/.test(id)), pq=null, s;
 if(pool){ if(FOE_POOL.length){ FOE_POOL.forEach(function(ps){ ps.hurtA=null; if(ps.el){ ps.el.removeAttribute('data-bw'); delete ps.el.dataset.hurt; ps.el.classList.remove('ambhit','ambko'); } }); } pq=packMember(id,X,Y,{st:'walk',fa:0,lv:1}); pq.wait=999; pq.path=[]; s=pq.s; window.__PQ=pq; } else { for(var tr=0;tr<12;tr++){ s=intSprite(IMG[id+'_map']?id+'_map':id, SPH*k, 'dgfoe'); if(!want||s.ykv===want) break; s.el.remove(); } s.el.classList.add('foe'); }
 root.FFF_LOOK=null; s.x=X; s.y=Y; place(s,0);
 var d=vd==='up'?'down':vd==='down'?'up':'left', fa;
 var o={left:[-46,0],up:[0,-46],down:[0,46]}[d]; var r=W.ryo; r.x=X+o[0]; r.y=Y+o[1]+2; place(r,0);
 /* back: he faces away from the striker; front: toward */
 var ang=Math.atan2(r.y-Y, r.x-X); fa = side==='front'? ang : ang+Math.PI; waddle(s,0,fa);
 var q=pq||{key:'td0',id:id,s:s,hx:X,hy:Y,tx:null,ty:null,wait:999,st:'walk',stun:0,fa:fa,lv:1}; q.fa=fa; q.lv=1; if(!pq) W.dgF.push(q); window.__Q=q; window.__POS=[X,Y,X+o[0],Y+o[1]+2,fa];
 r.dir = side==='front' ? (d==='left'?2:d==='up'?0:3) : (d==='left'?2:d==='up'?0:3); place(r,0);
 if(W.aoi&&W.aoi.el){ W.aoi.x=-999; place(W.aoi,0); W.aoi.el.style.visibility='hidden'; }
 if(W.ryo2&&W.ryo2.el){ W.ryo2.el.style.visibility='hidden'; }
 W.cam.x=X-195/(W.S||1); W.cam.y=Y-422/(W.S||1);
 return JSON.stringify({pool:!!pq, src:s.src, bw:s.bw, look:(pq?id:(s.ykv||s.gv||s.src)), k:s.k, side:ambSide(q), base: root.FFF_SPV?FFF_SPV.base(q):null}); })"""
STRIKE = r"""(function(side){ var q=window.__Q, P=window.__POS; W.path=[]; W.arrive=null; W.cool=0; q.s.x=P[0]; q.s.y=P[1]; q.fa=P[4]; q.st='walk'; q.wait=999; place(q.s,0); W.ryo.x=P[2]; W.ryo.y=P[3]; W.ryo.v=0; place(W.ryo,0); window.__T0=null; window.__shot=-1; window.__TS=%s; window.__frz=0;
 (function w(){ var c=document.querySelector('#world canvas.amb2f, #world canvas.td3'); var now=performance.now();
   if(c&&window.__T0==null) window.__T0=now;
   if(window.__T0!=null && !window.__frz){ var dt=now-window.__T0, i=window.__shot+1; if(i<window.__TS.length && dt>=window.__TS[i]){ window.__shot=i; window.__frz=1; window.__setSlow(1e7); } }
   if(window.__shot < window.__TS.length-1) requestAnimationFrame(w); })();
 if(window.__AL&&typeof opnTD==='function') opnTD(q); else ambStrike(q,'tap',side); return 1; })"""
HOOKF = r'''(function(){ var F=root.FFF_AMB2&&FFF_AMB2.rig&&FFF_AMB2.rig(); if(!F||!F.AMB2) return 'norig'; ['AOIB','AOIF','RYOB','RYOF'].forEach(function(k){ var M=F.AMB2[k]; if(!M||M.__w) return; M.__w=1; var s0=M.state;
  M.state=function(f){ var a=[].slice.call(arguments); var T=window.__FT; if(T&&T.length&&!window.__frz){ var i=window.__shot+1; if(i<T.length&&f>=T[i]){ a[0]=f=T[i]; window.__shot=i; window.__frz=1; window.__setSlow(1e7); } } if(T&&T.length&&window.__frz&&window.__shot>=0){ a[0]=f=T[window.__shot]; } window.__F=f; return s0.apply(this,a); }; }); return 'ok'; })()'''
async def main():
    async with async_playwright() as p:
        errs = []
        orig_body = H.body; H.body = lambda path: orig_body(html_src)
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open('/workspace/alleycat2/wt/tools/alleycat/save_c1.json')))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text))
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); mem = []
        await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/spv|amb2f:start|amb2f:end|amb2:strike|td3:start/.test(s))window.__all.push(s)}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        if os.environ.get('CH2'):
            await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await H.ev(pg, H.HUSH)
            await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
        await H.ev(pg, "intGo('%s');1" % os.environ.get('ROOM', 'dl_hall')); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        await H.ev(pg, "(W.dgF||[]).forEach(function(q){if(q.s&&q.s.el)q.s.el.style.display='none'});W.dgF=[];1")
        await H.ev(pg, "window.__XY=%s;1" % json.dumps([int(v) for v in os.environ.get('XY','420,520').split(',')]))
        await H.ev(pg, "window.__POOL=%d;1" % int(os.environ.get('POOL', '1')))
        print('AF', await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:now:stub');W.ambOn=null;W.busy=false;if(q&&q.s&&q.s.el)q.s.el.style.visibility='';}; return typeof ambFight})()"))
        runs = []; seen = {}; perf = []; REPS = int(os.environ.get('REPS', '3'))
        for mv in MOVES:
            who, side, vd = mv[:3]
            for id in ROSTER:
                await H.ev(pg, H.HUSH)
                sp = json.loads(await H.ev(pg, "(%s)('%s','%s','%s','%s')" % (SPAWN, who, id, side, vd)))
                look = str(sp['look']).replace('_map', ''); tag = f'{who}_{side}_{vd}_{look}'
                if tag in seen and not os.environ.get('RESPAWN'): continue
                seen[tag] = 1
                await pg.wait_for_timeout(500)
                bb = await H.ev(pg, "(function(){var r=window.__Q.s.el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
                cx, cy = bb[0] + bb[2] / 2, bb[1] + bb[3]
                ww, hh = bb[2] * 3.4, bb[3] * 2.0; clip = {'x': max(0, cx - ww / 2), 'y': max(0, cy - hh * 0.8), 'width': ww, 'height': hh}
                await pg.screenshot(path=f'{out}/{tag}_ow.png', clip=clip)
                if os.environ.get('FULL'): await pg.screenshot(path=f'{out}/{tag}_owfull.png'); print('BB', bb)
                await H.ev(pg, "window.__all=[];1")
                for rep in range(REPS):
                    await H.ev(pg, "(function(){window.__ft=[];var l=performance.now();window.__run=1;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);return 1})()")
                    await H.ev(pg, "window.__AL=%d;1" % (1 if side == 'alley' and os.environ.get('TDDIRECT') else 0))
                    await H.ev(pg, "(%s)('%s')" % (STRIKE % json.dumps([]), 'back' if side == 'alley' else side))
                    await pg.wait_for_timeout(int(os.environ.get('WIN', '3200')))
                    ft = await H.ev(pg, "(function(){window.__run=0;return window.__ft.slice(2)})()")
                    ft = sorted(ft); n = len(ft)
                    res = {'tag': tag, 'rep': rep, 'n': n, 'fps': round(1000 * n / sum(ft), 1), 'worst': round(ft[-1], 1), 'p99': round(ft[int(n * 0.99)], 1), 'over20': sum(1 for x in ft if x > 20), 'over34': sum(1 for x in ft if x > 34)}
                    res['td3'] = await H.ev(pg, "JSON.stringify((window.__all||[]).filter(function(x){return /td3:start|amb2f:start/.test(x)}).slice(-1))"); print('PERF', json.dumps(res), flush=True); perf.append(res)
                    await H.ev(pg, "W.ambOn=null;W.busy=false;W.cool=99;1"); await pg.wait_for_timeout(1500)
                    await cdp.send('HeapProfiler.collectGarbage'); await pg.wait_for_timeout(200); mt = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
                    mm = {'tag': tag, 'rep': rep, 'heapMB': round(mt['JSHeapUsedSize'] / 1e6, 2), 'nodes': int(mt['Nodes']), 'cv': await H.ev(pg, "document.querySelectorAll('#world canvas').length"), 'wi': await H.ev(pg, "document.querySelectorAll('#world > i').length"), 'anims': await H.ev(pg, "document.getAnimations().length")}; mem.append(mm); print('MEM', json.dumps(mm), flush=True)
                    await H.ev(pg, "(function(){ document.querySelectorAll('#world canvas.amb2f,#world canvas.td3').forEach(function(e){e.remove()}); var q=window.__Q; if(q&&q.s&&q.s.el){q.s.el.style.visibility='';q.s.el.style.display='';} W.ryo.el.style.visibility=''; return 1})()")
                log = await H.ev(pg, "JSON.stringify(window.__all)")
                await H.ev(pg, "W.ambOn=null;W.busy=false;W.cool=99;1")
                runs.append({'tag': tag, 'who': who, 'side': side, 'view': vd, 'id': id, 'look': look, 'spawn': sp, 'log': json.loads(log)})
                print(tag, sp, [x for x in json.loads(log) if 'spv' in x or 'amb2f:start' in x or 'td3:start' in x][:3], flush=True)
        json.dump({'runs': runs, 'perf': perf, 'mem': mem, 'errors': errs}, open(f'{out}/runs.json', 'w'), indent=1)
        print('ERR', len(errs), errs[:8]); await b.close()
asyncio.run(main())
