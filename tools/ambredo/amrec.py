#!/usr/bin/env python3
"""amrec.py OUTDIR WHO MODE LOOK : deterministic 390x844 capture (virtual clock, 30 fps) of ONE ambush on a lone enemy in a Ch1 room (KO, full move).
MODE: back | front (the regular FFF_AMB2 ambushes) | alley (the Alley Cat, FFF_TD3). Writes OUTDIR/f0000.png ..., OUTDIR/log.json (t0, au, srcs, events).
Env: STATIC (1 = strip the #wv camera zoom, flash measurement only), NOFLASH (1 = hide #ambFx overlays, measurement only), NOESS (1 = hide the Spirit Essence powder canvas), ROOM (dl_hall), TREE (repo root, default ../..), TIER, PRE (s before the strike, 0.4), TAIL (s after, 1.0), CREW=1 (a mate stands out of reach: fight instead of KO)."""
import asyncio, sys, os, json, functools, http.server, threading, socket, re
HERE = os.path.dirname(os.path.abspath(__file__))
CS = os.path.join(HERE, '../cheapshot'); sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
out, who, mode, look = sys.argv[1:5]
tree = os.path.abspath(os.environ.get('TREE') or os.path.join(HERE, '../..')); room = os.environ.get('ROOM', 'dl_hall')
os.makedirs(out, exist_ok=True); FPS = 30.0; PRE = float(os.environ.get('PRE', '0.4')); TAIL = float(os.environ.get('TAIL', '1.0'))
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
VCLK = re.search(r'VCLK = r"""(.*?)"""', open(os.path.join(CS, 'rec.py')).read(), re.S).group(1)
SPAWN = r"""(function(who,look,mode,crew){ if(SAVE.act!==who) switchChar(who); SAVE.gsk=SAVE.gsk||{}; SAVE.gsk.alley=mode==='alley'?1:0; SAVE.gsk.cheap=0; SAVE.intro=1; SAVE.ngp=1; W.tut=false; W.cool=99; W.busy=false; W.ambOn=null;
 if(mode!=='alley'){ try{ acTapUp=function(){return false}; acAlways=function(){return false}; }catch(e){} }
 (W.dgF||[]).forEach(function(q){ if(q.s&&q.s.el) q.s.el.remove(); }); W.dgF=[]; var X=+window.__XY[0], Y=+window.__XY[1], L=[];
 function mk(id,x,y,fa,key){ var s=intSprite(IMG[id+'_map']?id+'_map':id, SPH, 'dgfoe'); s.el.classList.add('foe'); s.x=x; s.y=y; place(s,0); var q={key:key,id:id,s:s,hx:x,hy:y,tx:null,ty:null,wait:999,st:'walk',stun:0,fa:fa,lv:1,crew:'amrec'}; waddle(s,0,fa); W.dgF.push(q); L.push(q); return q; }
 var q=mk(look,X,Y,mode==='front'?Math.PI:0,'am_m1'); var q3=crew?mk('bully4',X+260,Y-30,0,'am_m3'):null;
 var r=W.ryo; r.x=X-(mode==='front'?40:46); r.y=Y+2; r.dir=2; place(r,0); if(W.aoi&&W.aoi.el){ W.aoi.x=-999; place(W.aoi,0); W.aoi.el.style.visibility='hidden'; }
 window.__L=L; window.__POS=L.map(function(q){return [q.s.x,q.s.y,q.fa]}); W.cam.x=X-195/(W.S||1); W.cam.y=Y-460/(W.S||1);
 return JSON.stringify({ch:chN(),look:q.id,body:(window.FFF_BODY&&FFF_BODY.of)?FFF_BODY.of(q):null,side:ambSide(q),k:q.s.k,rk:W.ryo.k}); })"""
PIN = "(function(){var L=window.__L,P=window.__POS;L.forEach(function(q,i){if(q.ambd||q.downed||W.ambOn)return;q.s.x=P[i][0];q.s.y=P[i][1];q.fa=P[i][2];q.st='walk';q.wait=999;q.sus=0;q.path=[];place(q.s,0);});return 1})()"
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text[:200]))
        await pg.add_init_script(VCLK)
        if os.environ.get('STATIC') == '1': await pg.add_init_script("(function(){var a0=Element.prototype.animate;Element.prototype.animate=function(k,o){try{if(this.id==='wv'&&Array.isArray(k))k=k.map(function(q){var r={};for(var n in q)if(n!=='scale'&&n!=='translate'&&n!=='transform')r[n]=q[n];return r})}catch(e){}return a0.call(this,k,o)}})()")  # FLASH MEASUREMENT ONLY: the camera zoom / shake on #wv is stripped (static camera)
        if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/%s/.test(s))window.__all.push([Math.round(performance.now()),s])}catch(e){};return e0.apply(this,arguments)};return 1})()" % os.environ.get('EVRE', 'td3|ac2|amb2|spv:begin|body'))
        await H.ev(pg, "(function(){window.__au=[];var U=root.AUDIO,p0=U.play;U.play=function(n,o){try{window.__au.push([Math.round(performance.now()),n,(o&&o.gain)||1,(o&&o.rate)||1])}catch(e){};return p0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
        await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        if os.environ.get('NOESS', '1') == '1': await H.ev(pg, "(function(){var s=document.createElement('style');s.textContent='canvas.pw362{display:none!important}';document.head.appendChild(s);return 1})()")  # review captures: hide the GGD-362 Spirit Essence powder (purple motes from the lead to the HUD after a KO); the game is untouched
        if os.environ.get('HSCHK') == '1': print('HSPROBE', await H.ev(pg, open(os.path.join(HERE, 'hsprobe.js')).read()))  # @@HEROSIZE: log every hero rig draw (scale_check.py)
        if os.environ.get('NOFLASH') == '1': await H.ev(pg, "(function(){var s=document.createElement('style');s.textContent='#ambFx,.ac2fl{display:none!important}';document.head.appendChild(s);return 1})()")  # FLASH MEASUREMENT ONLY: hide every DOM flash overlay
        xo = [float(v) for v in os.environ.get('XYOFF', '-20,190').split(',')]
        xy = os.environ.get('XY') or ','.join(str(int(v)) for v in await H.ev(pg, "(function(){var r=W.ryo,S=W.S||1;return [r.x+%f/S,r.y+%f/S]})()" % (xo[0], xo[1])))
        await H.ev(pg, "window.__XY=%s;1" % json.dumps([int(v) for v in xy.split(',')]))
        await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:fight:stub');W.ambOn=null;W.busy=false;if(q&&q.s&&q.s.el)q.s.el.style.visibility='';}; return 1})()")
        if os.environ.get('KO', '1') == '1': await H.ev(pg, "(function(){var f0=ambFx;ambFx=function(){var o=f0.apply(this,arguments);return {ko:1}};return 1})()")
        sp = await H.ev(pg, "(%s)('%s','%s','%s',%d)" % (SPAWN, who, look, mode, 1 if os.environ.get('CREW') else 0)); print('SPAWN', sp)
        await pg.wait_for_timeout(1500); await H.ev(pg, PIN); await H.ev(pg, H.HUSH); await pg.wait_for_timeout(300)
        T0 = await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS; n = 0
        bbs = []; probe = []
        BB = "(function(){var c=document.querySelector('#world canvas.td3');if(c){var r=c.getBoundingClientRect(),g=c.getContext('2d'),W0=c.width,H0=c.height,st=4,d=g.getImageData(0,0,W0,H0).data,x0=1e9,y0=1e9,x1=-1,y1=-1;for(var y=0;y<H0;y+=st)for(var x=0;x<W0;x+=st)if(d[(y*W0+x)*4+3]>80){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}var m=/scaleX\\(-1\\)/.test(c.style.transform);var HR=null;try{var he=W.ryo&&W.ryo.el;if(he){var hr=he.getBoundingClientRect();if(hr.width>4)HR=[hr.x,hr.y,hr.width,hr.height,0]}}catch(e){} if(x1<0)return [r.x,r.y,r.width,r.height,1];var sx=r.width/W0,sy=r.height/H0,a=m?r.right-x1*sx:r.x+x0*sx;var CB=[a,r.y+y0*sy,(x1-x0)*sx,(y1-y0)*sy,2];return HR?[CB,HR]:CB}var q=window.__L[0],e=q&&q.s&&q.s.el,R=W.ryo.el;if(!e||!R)return null;var a=e.getBoundingClientRect(),b=R.getBoundingClientRect();if(!a.width)a=b;var x0=Math.min(a.x,b.x),y0=Math.min(a.y,b.y),x1=Math.max(a.right,b.right),y1=Math.max(a.bottom,b.bottom);return [x0,y0,x1-x0,y1-y0,0]})()"
        async def step():
            nonlocal n
            await pg.evaluate("window.__vadv(%f)" % dt); await pg.screenshot(path=f'{out}/f{n:04d}.png'); n += 1
            bbs.append(await H.ev(pg, BB))
            if os.environ.get('PROBE2') and n > 110 and n < 140: probe.append([n, await H.ev(pg, "(function(){var o=[];document.querySelectorAll('canvas').forEach(function(c){try{var g=c.getContext('2d');if(!g||!c.width)return;var d=g.getImageData(0,0,c.width,c.height).data,k=0;for(var i=0;i<d.length;i+=16){if(d[i+3]>40&&d[i+2]>180&&d[i]>120&&d[i+1]<175&&d[i+2]-d[i+1]>50)k++;}if(k)o.push([c.id,String(c.className),c.width,c.height,k,c.parentNode&&c.parentNode.id]);}catch(e){o.push(['err',String(c.className)])}});return o})()")])
            if os.environ.get('PROBE'): probe.append([n, await H.ev(pg, "(function(){var S=window.__seen||(window.__seen=new Set()),o=[];document.querySelectorAll('body *').forEach(function(e){if(!S.has(e)){S.add(e);var c=(e.className&&e.className.baseVal!=null)?e.className.baseVal:e.className;o.push(e.tagName+'.'+String(c||'').slice(0,40)+'#'+(e.id||''));}});return o.slice(0,300)})()")])
        for _ in range(int(FPS * PRE)): await H.ev(pg, PIN); await step()
        side = 'front' if mode == 'front' else 'back'
        strike = "(function(){var q=window.__L[0];" + ("opnTD(q);" if mode == 'alley' else "ambStrike(q,'tap','%s');" % side) + "return 1})()"
        tS = n; await H.ev(pg, strike)
        gone = None
        for i in range(int(FPS * 10)):
            await step(); on = await H.ev(pg, "!!document.querySelector('#world canvas.td3')")
            if on and gone is None: gone = -1
            if gone == -1 and not on: gone = i
            if gone is not None and gone >= 0 and i - gone > FPS * TAIL: break
            if gone is None and i > FPS * 4: break
        log = json.loads(await H.ev(pg, "JSON.stringify(window.__all)")); au = json.loads(await H.ev(pg, "JSON.stringify(window.__au||[])"))
        names = sorted(set(a[1] for a in au)); srcs = json.loads(await H.ev(pg, "JSON.stringify(%s.map(function(n){var u=(root.ASSETS&&ASSETS.snd&&ASSETS.snd[n])||'';return [n,String(u)]}))" % json.dumps(names)))
        hs = await H.ev(pg, "JSON.stringify(window.__HSL||[])") if os.environ.get('HSCHK') == '1' else '[]'
        json.dump({'t0': T0 + dt, 'frames': n, 'fps': FPS, 'strike': tS, 'bbs': bbs, 'spawn': sp, 'log': log, 'au': au, 'srcs': srcs, 'errors': errs, 'probe': probe, 'hs': json.loads(hs)}, open(f'{out}/log.json', 'w'))
        print('frames', n, 'strike', tS, 'errs', errs[:5]); await b.close()
asyncio.run(main())
