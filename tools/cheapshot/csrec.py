#!/usr/bin/env python3
"""csrec.py OUTDIR WHO SIDE LOOK [CREW] : deterministic 390x844 capture of the full chain in a Ch1 room on the virtual clock (30 fps):
Alley Cat on man 1 -> the Cheap Shot slow-motion window opens -> a real touch tap on man 2 (LOOK, any Ch1 look) -> dash -> the Cheap Shot (WHO ryo|aoi, SIDE back|front).
CREW=1 adds a third crew member out of reach, so man 2 is not alone: the battle starts on the impact frame (ambFight stubbed: the frame holds). Else man 2 is alone: KO, full move.
Writes OUTDIR/f0000.png ..., OUTDIR/log.json (events, AU.play log, sound sources). Env ROOM (dl_hall), HOLD (s of slow motion shown before the tap, 1.2), TAIL (1.4), TIER."""
import asyncio, sys, os, json, functools, http.server, threading, socket, re
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
out, who, side, look = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]; crew = len(sys.argv) > 5 and sys.argv[5] == '1'
tree = os.path.abspath(os.path.join(HERE, '../..')); room = os.environ.get('ROOM', 'dl_hall')
os.makedirs(out, exist_ok=True); FPS = 30.0; HOLD = float(os.environ.get('HOLD', '1.2')); TAIL = float(os.environ.get('TAIL', '1.4'))
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
VCLK = re.search(r'VCLK = r"""(.*?)"""', open(os.path.join(HERE, 'rec.py')).read(), re.S).group(1)
SPAWN = r"""(function(who,look,side,crew){ if(SAVE.act!==who) switchChar(who); SAVE.gsk=SAVE.gsk||{}; SAVE.gsk.alley=1; SAVE.gsk.cheap=1; SAVE.intro=1; SAVE.ngp=1; W.tut=false; W.cool=99; W.busy=false; W.ambOn=null;
 (W.dgF||[]).forEach(function(q){ if(q.s&&q.s.el) q.s.el.remove(); }); W.dgF=[]; var X=+window.__XY[0], Y=+window.__XY[1], L=[];
 function mk(id,x,y,fa,key){ var s=intSprite(IMG[id+'_map']?id+'_map':id, SPH, 'dgfoe'); s.el.classList.add('foe'); s.x=x; s.y=y; place(s,0); var q={key:key,id:id,s:s,hx:x,hy:y,tx:null,ty:null,wait:999,st:'walk',stun:0,fa:fa,lv:1,crew:'cschain'}; waddle(s,0,fa); W.dgF.push(q); L.push(q); return q; }
 var q1=mk('bully1',X,Y,0,'cs_m1'), q2=side==='front'?mk(look,X+96,Y+10,Math.PI,'cs_m2'):mk(look,X+40,Y+6,0,'cs_m2'); /* front: man 2 stands clear of where man 1 drops (capture setup only; the front Cheap Shot slides him back toward man 1) */ var q3=crew?mk('bully4',X+250,Y-30,0,'cs_m3'):null; if(side==='back'){ q2.crew='csfar'; if(q3) q3.crew='csfar'; } /* back: man 2 is in another crew, so he did not see man 1 drop and still faces away (a mate who saw it turns to look) */
 (window.__EX||[]).forEach(function(e,i){ var q=mk(look,X+e[0],Y+e[1],e[2],'cs_x'+i); q.crew=e[3]||('csx'+i); }); /* EXTRA: more men of the same look in reach, each in his own crew unless named */ var r=W.ryo; r.x=X-46; r.y=Y+2; r.dir=2; place(r,0); if(W.aoi&&W.aoi.el){ W.aoi.x=-999; place(W.aoi,0); W.aoi.el.style.visibility='hidden'; }
 window.__L=L; window.__POS=L.map(function(q){return [q.s.x,q.s.y,q.fa]}); W.cam.x=X-195/(W.S||1); W.cam.y=Y-460/(W.S||1);
 return JSON.stringify({ch:chN(),looks:L.map(function(q){return q.id+':'+(FFF_SPV?FFF_SPV.base(q):'')}),body:FFF_BODY.of(q2),side:ambSide(q2),k:q2.s.k,rk:W.ryo.k}); })"""
SPAWN = SPAWN.replace("mk('bully1',X,Y,0,'cs_m1')", "mk('%s',X,Y,0,'cs_m1')" % os.environ.get('LOOK1', 'bully1'))  # LOOK1: man 1 (the Alley Cat victim) wears this look (capture setup only)
PIN = "(function(){var L=window.__L,P=window.__POS;L.forEach(function(q,i){if(q.ambd||q.downed||(window.FFF_CSC&&FFF_CSC.on&&i===0))return;q.s.x=P[i][0];q.s.y=P[i][1];q.fa=P[i][2];q.st='walk';q.wait=999;q.sus=0;q.path=[];place(q.s,0);});return 1})()"
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text[:200]))
        await pg.add_init_script(VCLK)
        if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        if os.environ.get('THROTTLE'): await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['THROTTLE'])})  # perf notes: slow-CPU emulation
        await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3|ac2|amb2:(sting|strike|ko|fight)|spv:begin|csc|body/.test(s))window.__all.push([Math.round(performance.now()),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "(function(){window.__au=[];var U=root.AUDIO,p0=U.play;U.play=function(n,o){try{window.__au.push([Math.round(performance.now()),n,(o&&o.gain)||1,(o&&o.rate)||1])}catch(e){};return p0.apply(this,arguments)};var ph=FFF_CSC.phase;FFF_CSC.phase=function(){window.__au.push([Math.round(performance.now()),'__phase',1,1]);return ph.apply(this,arguments)};return 1})()")
        await H.ev(pg, "(function(){var C=FFF_CSC,s0=C.warpStart,s1=C.warpStop;C.warpStart=function(id){try{window.__au.push([Math.round(performance.now()),'__warp_start',1,1])}catch(e){};return s0.apply(C,arguments)};C.warpStop=function(){try{if(C.warpH)window.__au.push([Math.round(performance.now()),'__warp_stop',1,1])}catch(e){};return s1.apply(C,arguments)};return 1})()")  # logs the steady phaser's start / stop (enc.py renders it offline)
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
        await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        xy = os.environ.get('XY') or ','.join(str(int(v)) for v in await H.ev(pg, "(function(){var r=W.ryo;return [r.x+70,r.y]})()"))
        await H.ev(pg, "window.__XY=%s;1" % json.dumps([int(v) for v in xy.split(',')]))
        await H.ev(pg, "window.__EX=%s;1" % json.dumps([[float(x) if k<3 else x for k,x in enumerate(p.split(','))] for p in os.environ.get('EXTRA','').split(';') if p]))  # EXTRA='dx,dy,fa[,crew];...'
        if not os.environ.get('REALFIGHT'): await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:fight:stub');W.ambOn=null;W.busy=false;}; return 1})()")
        sp = await H.ev(pg, "(%s)('%s','%s','%s',%d)" % (SPAWN, who, look, side, 1 if crew else 0)); print('SPAWN', sp)
        await pg.wait_for_timeout(1500); await H.ev(pg, PIN); await pg.wait_for_timeout(300)
        if os.environ.get('SPAWNONLY'):
            print('OKAT', await H.ev(pg, "JSON.stringify(window.__L.map(function(q){return [Math.round(q.s.x),Math.round(q.s.y),okAt(q.s.x+60,q.s.y),okAt(q.s.x-80,q.s.y)]}))"))
            await pg.screenshot(path=f'{out}/spawn.png'); await b.close(); return
        T0 = await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS; n = 0
        async def step(k=1):
            nonlocal n
            for _ in range(k):
                await pg.evaluate("window.__vadv(%f)" % dt); await pg.screenshot(path=f'{out}/f{n:04d}.png'); n += 1
        for _ in range(9): await H.ev(pg, PIN); await step()
        if os.environ.get('FATRACE'): await H.ev(pg, "(function(){var q=window.__L[1],v=q.fa;window.__fat=[];Object.defineProperty(q,'fa',{get:function(){return v},set:function(x){if(Math.abs(x-v)>0.5&&window.__fat.length<6)window.__fat.push(x.toFixed(2)+' '+String(new Error().stack).split('\\n').slice(2,6).join(' < '));v=x},configurable:true});return 1})()")
        await H.ev(pg, "(function(){var q=window.__L[0];opnTD(q);return 1})()")
        opened = None
        for i in range(int(FPS * 9)):
            await H.ev(pg, PIN)
            await step()
            if not opened and await H.ev(pg, "!!(window.FFF_CSC&&FFF_CSC.on)"): opened = n; break
        tapped = None
        print('DBG', await H.ev(pg, "(function(){var q=window.__L[1],r=W.ryo;return JSON.stringify({r:[r.x,r.y],q:[q.s.x,q.s.y],d:Math.hypot(q.s.x-r.x,q.s.y-r.y),off:q.off,dn:q.downed,ambd:q.ambd,stun:q.stun,st:q.st,con:q.s.el.isConnected,cf:opnCheapFoe(q),dg:opnDgPlain(),inside:!!W.inside,bq:typeof bossQuiet})})()"))
        if opened:
            Q2 = "(function(){var q=window.__L[1];return JSON.stringify([Math.round(q.s.x),Math.round(q.s.y),+(q.fa||0).toFixed(2),q.st,ambSide(q)])})()"
            print('LOCK0', await H.ev(pg, Q2))
            for _ in range(int(FPS * HOLD)):
                if not os.environ.get('NOPIN'): await H.ev(pg, PIN)  # NOPIN: the window's own lock holds the marked man
                await step()
            print('LOCK1', await H.ev(pg, Q2))
            if os.environ.get('PERF'): print('PERF', await H.ev(pg, "(function(){var O=FFF_CSC.on,t=Date.now(),n=300,i;for(i=0;i<n;i++){O.foc&&O.foc.tick()}var a=(Date.now()-t)/n;return 'tick ms/frame '+a.toFixed(3)})()"))
            if os.environ.get('PROBEJS'): print('PROBE', await H.ev(pg, open(os.environ['PROBEJS']).read()))
            tg = json.loads(await H.ev(pg, "JSON.stringify(FFF_CSC.targets())")); print('TARGETS', tg)
            t2 = [t for t in tg if t['id'] == look] or tg
            if os.environ.get('PICK'): t2 = [tg[int(os.environ['PICK'])]]; print('PICKED', t2[0])  # PICK=k: tap the k-th marked man (0 = nearest), to prove the choice
            if t2: await pg.touchscreen.tap(t2[0]['x'], t2[0]['y']); tapped = n
        gone = None; fat = None
        for i in range(int(FPS * 10)):
            await step(); on = await H.ev(pg, "!!document.querySelector('#world canvas.td3')")
            if os.environ.get('PROBE'): print('P', n, await H.ev(pg, "(function(){var wv=document.getElementById('wv'),cs=getComputedStyle(wv);return [cs.scale,wv.style.scale,cs.transformOrigin,document.getAnimations().filter(function(a){return a.effect&&a.effect.target===wv}).length,Math.round(W.cam.x),Math.round(W.cam.y),cs.translate].join(' ')})()"))
            if on and gone is None: gone = -1
            if gone == -1 and not on: gone = i
            if gone is not None and gone >= 0 and i - gone > FPS * TAIL: break
            if gone is None and i > FPS * 4: break
            if fat is None and await H.ev(pg, "(window.__all||[]).some(function(e){return /td3:end:fight/.test(e[1])})"): fat = i
            if fat is not None and i - fat > FPS * float(os.environ.get('FTAIL', '0.8')): break  # ambFight is stubbed in captures: the battle board would take over here
        if os.environ.get('FATRACE'): print('FAT', await H.ev(pg, "JSON.stringify(window.__fat)"))
        print('DUMP', await H.ev(pg, "(function(){var e=W.ryo.el,cs=getComputedStyle(e);var o=[e.className,cs.filter,cs.opacity,e.style.cssText.slice(0,300),e.children.length];[].forEach.call(e.children,function(c){o.push(c.tagName+'.'+c.className+' f='+getComputedStyle(c).filter+' o='+getComputedStyle(c).opacity)});var w=document.getElementById('world');[].forEach.call(w.querySelectorAll('*'),function(c){var cn=String(c.className&&c.className.baseVal!=null?c.className.baseVal:c.className);if(/csc|ghost|aft|dash|td3/i.test(cn+c.id))o.push('W:'+c.tagName+'#'+c.id+'.'+cn)});return JSON.stringify(o)})()"))
        log = json.loads(await H.ev(pg, "JSON.stringify(window.__all)")); au = json.loads(await H.ev(pg, "JSON.stringify(window.__au||[])"))
        names = sorted(set(a[1] for a in au)); srcs = json.loads(await H.ev(pg, "JSON.stringify(%s.map(function(n){var u=(root.ASSETS&&ASSETS.snd&&ASSETS.snd[n])||'';return [n,String(u)]}))" % json.dumps(names)))
        json.dump({'t0': T0 + dt, 'frames': n, 'fps': FPS, 'spawn': sp, 'opened': opened, 'tapped': tapped, 'log': log, 'au': au, 'srcs': srcs, 'errors': errs}, open(f'{out}/log.json', 'w'))
        print('frames', n, 'opened', opened, 'tapped', tapped, 'errs', errs[:5]); await b.close()
asyncio.run(main())
