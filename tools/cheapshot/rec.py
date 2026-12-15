#!/usr/bin/env python3
"""rec.py TREE OUTDIR WHO ENEMY [ROOM] : deterministic phone-size (390x844) capture of one Alley Cat on a virtual clock.
The page's performance.now / rAF / setTimeout and every WAAPI animation (camera push, shake, flash) are stepped together at 30 fps, so the frames
show the real timing (slow motion, hit-stop) without headless frame drops. Writes OUTDIR/f0000.png ... + OUTDIR/log.json. Env: CH2=1 (Ch2 rooms),
XY=x,y (spawn), FPS (30), TAIL (s after the takedown, 1.2), CREW=1 (leave a mate nearby so it goes to a fight instead of a KO)."""
import asyncio, sys, os, json, functools, http.server, threading, socket, base64, re
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
tree, out, who, enemy = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]; room = sys.argv[5] if len(sys.argv) > 5 else 'dl_hall'
os.makedirs(out, exist_ok=True); FPS = float(os.environ.get('FPS', '30')); TAIL = float(os.environ.get('TAIL', '1.2'))
src = open(os.path.join(HERE, '../alleysoft/ac_cap.py')).read(); SPAWN = re.search(r'SPAWN = r"""(.*?)"""', src, re.S).group(1)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
VCLK = r"""(()=>{ const P0=performance.now.bind(performance), raf0=window.requestAnimationFrame.bind(window), st0=window.setTimeout.bind(window), ct0=window.clearTimeout.bind(window);
 let fz=false, VT=0, Q=[], TQ=[], tid=1e7; const AS=new Map();
 performance.now=function(){ return fz?VT:P0(); };
 window.requestAnimationFrame=function(cb){ if(!fz) return raf0(cb); Q.push(cb); return Q.length; };
 window.setTimeout=function(fn,ms){ var a=[].slice.call(arguments,2); if(!fz) return st0.apply(window,arguments); var id=++tid; TQ.push({id:id,t:VT+(+ms||0),fn:fn,a:a}); return id; };
 window.clearTimeout=function(id){ if(id>1e7){ TQ=TQ.filter(function(o){return o.id!==id}); return; } return ct0(id); };
 function anims(){ document.getAnimations().forEach(function(an){ if(!AS.has(an)){ var ct=an.currentTime||0; AS.set(an, VT-ct); try{an.pause()}catch(e){} } var t0=AS.get(an); try{ an.currentTime=Math.max(0,VT-t0); }catch(e){} }); }
 window.__vfreeze=function(){ VT=P0(); fz=true; anims(); return VT; };
 window.__vadv=function(ms){ var end=VT+ms; for(;;){ TQ.sort(function(a,b){return a.t-b.t}); if(!TQ.length||TQ[0].t>end) break; var o=TQ.shift(); VT=Math.max(VT,o.t); anims(); try{ typeof o.fn==='function'?o.fn.apply(null,o.a):eval(o.fn); }catch(e){ console.error('vto',e&&e.message); } }
   VT=end; anims(); var q=Q; Q=[]; q.forEach(function(cb){ try{cb(VT)}catch(e){ console.error('vraf',e&&e.message); } }); anims(); return VT; };
})()"""
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text))
        await pg.add_init_script(VCLK)
        if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3|ac2|amb2:sting|spv:begin/.test(s))window.__all.push([performance.now(),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "(function(){window.__au=[];var U=root.AUDIO,p0=U.play,d0=U.duckK;U.play=function(n,o){try{var A=U.st;window.__au.push([Math.round(performance.now()),'play',n,(o&&o.gain)||1,(o&&o.rate)||1,!!(A&&A.buf&&A.buf[n]),A&&A.mus&&A.ctx?+A.mus.gain.value.toFixed(3):null])}catch(e){};return p0.apply(this,arguments)};if(d0)U.duckK=function(k,s,m){try{var A=U.st;window.__au.push([Math.round(performance.now()),'duckK',k,s,m,A&&A.mus&&A.ctx?+A.mus.gain.value.toFixed(3):null])}catch(e){};return d0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        if os.environ.get('CH2'):
            await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await H.ev(pg, H.HUSH)
            await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
        if room != '-':
            await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        await H.ev(pg, "(W.dgF||[]).forEach(function(q){if(q.s&&q.s.el)q.s.el.style.display='none'});W.dgF=[];1")
        xy = os.environ.get('XY')
        if not xy: xy = ','.join(str(int(v)) for v in await H.ev(pg, "(function(){var r=W.ryo;return [r.x+60,r.y]})()"))
        await H.ev(pg, "window.__XY=%s;window.__POOL=1;1" % json.dumps([int(v) for v in xy.split(',')]))
        await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:now:stub');W.ambOn=null;W.busy=false;if(q&&q.s&&q.s.el)q.s.el.style.visibility='';}; return 1})()")
        await H.ev(pg, H.HUSH)
        sp = await H.ev(pg, "(%s)('%s','%s','alley','side')" % (SPAWN, who, enemy)); print('SPAWN', sp)
        await pg.wait_for_timeout(1200)
        await H.ev(pg, "W.cam.x=window.__Q.s.x-195/(W.S||1);W.cam.y=window.__Q.s.y-460/(W.S||1);1"); await pg.wait_for_timeout(600)
        await pg.evaluate("window.__vfreeze()")
        dt = 1000.0 / FPS; n = 0
        PL = "var q=window.__Q,P=window.__POS;W.path=[];W.arrive=null;W.cool=0;q.s.x=P[0];q.s.y=P[1];q.fa=P[4];q.st='walk';q.wait=999;place(q.s,0);W.ryo.x=P[2];W.ryo.y=P[3];place(W.ryo,0);"
        if os.environ.get('PREPLACE'): print('PRE', await H.ev(pg, "(function(){" + PL + os.environ.get('PREJS','') + "var e=W.ryo.el,r=e&&e.getBoundingClientRect();return JSON.stringify([e&&getComputedStyle(e).visibility,e&&getComputedStyle(e).display,r&&[r.x,r.y,r.width,r.height],q.s.el.getBoundingClientRect().x,q.s.el.getBoundingClientRect().y])})()"))
        for i in range(int(FPS * float(os.environ.get('PRE', '0.3')))): await pg.screenshot(path=f'{out}/f{n:04d}.png'); n += 1; await pg.evaluate("window.__vadv(%f)" % dt)
        await H.ev(pg, "(function(){" + PL + "if(%d)opnTD(q);else ambStrike(q,'tap','back');return 1})()" % (1 if os.environ.get('TD') else 0))
        gone = None; bbs = [None] * n
        for i in range(int(FPS * 8)):
            await pg.evaluate("window.__vadv(%f)" % dt); await pg.screenshot(path=f'{out}/f{n:04d}.png'); n += 1
            on = await H.ev(pg, "!!document.querySelector('#world canvas.td3')")
            bbs.append(await H.ev(pg, "(function(){var c=document.querySelector('#world canvas.td3');if(!c)return null;var r=c.getBoundingClientRect();var P=window.FFF_SPV&&FFF_SPV.cur(),m=/scaleX\\(-1\\)|matrix\\(-1/.test(getComputedStyle(c).transform+c.style.transform),fp=null;if(P&&P.fcPt){var x=P.fcPt[0]/c.width*r.width;fp=[m?r.right-x:r.x+x,r.y+P.fcPt[1]/c.height*r.height];P.fcPt=null;}return [r.x,r.y,r.width,r.height,(P&&P.mood)||'',fp,P&&P.pupDbg||null,P&&P.f];if(P)P.pupDbg=null;return R0})()"));
            if os.environ.get('PUPDBG') and bbs[-1]: print(n-1, bbs[-1][6], round(bbs[-1][7] or 0,1)); P_=0
            if os.environ.get('PROBE'): print(n-1, await H.ev(pg, "(function(){var wv=document.getElementById('wv'),m=document.getElementById('wmap');return [getComputedStyle(wv).scale, getComputedStyle(m).translate, document.querySelectorAll('#world > i').length, document.getAnimations().length]})()"))
            if not on and gone is None and i > 5: gone = i
            if gone is not None and i - gone > FPS * TAIL: break
        log = await H.ev(pg, "JSON.stringify(window.__all)"); au = await H.ev(pg, "JSON.stringify(window.__au||[])")
        json.dump({'bbs': bbs, 'frames': n, 'fps': FPS, 'spawn': sp, 'log': json.loads(log), 'au': json.loads(au), 'errors': errs}, open(f'{out}/log.json', 'w'), indent=1)
        print('frames', n, 'errs', errs[:6]); await b.close()
asyncio.run(main())
