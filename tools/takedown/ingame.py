#!/usr/bin/env python3
"""ingame.py tree outdir who enemy ko|fight dir [mates] [grant]: 1x in-game Alley Cat takedown clip (webm -> mp4) + event log + errors.
grant=0: the tap from behind BEFORE Alley Cat is granted (must be the regular back ambush, no td3)."""
import asyncio, sys, os, json, glob, shutil, subprocess, socket, functools, http.server, threading
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../alleycat')); from h import *
tree, out, who, eid, mode, d = sys.argv[1:7]; mates = int(sys.argv[7]) if len(sys.argv) > 7 else 0; grant = int(sys.argv[8]) if len(sys.argv) > 8 else 1
os.makedirs(out, exist_ok=True); tag = f'{who}_{eid}_{mode}_{d}' + ('' if grant else '_nogrant')
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
SPAWN = r"""(function(who,id,d,mode,mates,grant){ if(who==='aoi'&&SAVE.act!=='aoi') switchChar('aoi'); SAVE.gsk=grant?{alley:1}:{}; SAVE.intro=1; SAVE.ngp=1; W.tut=false;
 function mk(key,id,X,Y,fa){ var s=intSprite(IMG[id+'_map']?id+'_map':id, SPH, 'dgfoe'); s.el.classList.add('foe'); s.x=X; s.y=Y; place(s,0); waddle(s,0,fa);
  var q={crew:(mates?'tdc':undefined),key:key,id:id,s:s,hx:X,hy:Y,tx:null,ty:null,wait:999,st:'walk',stun:0,fa:fa,lv:(mode==='ko'?1:playerLv()+4)}; W.dgF.push(q); return q; }
 var X=420, Y=520, fa = d==='left'?0 : d==='right'?Math.PI : d==='down'?-Math.PI/2 : Math.PI/2;
 var o0={left:[-46,0],right:[46,0],up:[0,-46],down:[0,46]}[d]; var q=mk('td0',id,X,Y,fa); for(var i=0;i<mates;i++) mk('td'+(i+1),id,X-o0[0]*1.6+(o0[0]?0:60+i*40),Y-o0[1]*1.6-(o0[1]?0:10)+i*30,fa);
 var r=W.ryo, o={left:[-46,0],right:[46,0],up:[0,-46],down:[0,46]}[d]; r.x=X+o[0]; r.y=Y+o[1]+2; r.dir = d==='left'?2:d==='right'?1:d==='up'?0:3; place(r,0);
 W.aoi.x=r.x+(o[0]?o[0]*2:30); W.aoi.y=r.y+(o[1]?o[1]*2:0); place(W.aoi,0); W.cam.x=X-195/(W.S||1); W.cam.y=Y-422/(W.S||1); return JSON.stringify({ctx:ambCtxOk(),who:opnWho(),vic:root.FFF_TD3&&FFF_TD3.vicOf(id)}); })"""
async def main():
    async with async_playwright() as p:
        import time; TV = time.time(); errs = []; vd = f'/tmp/td3v_{tag}'; shutil.rmtree(vd, ignore_errors=True)
        b, ctx, pg = await newpage(p, port, tree, errs, save=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../alleycat/save_c1.json'))), video=vd)
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text)); pg.on('response', lambda r: r.status >= 400 and errs.append('http%d:%s' % (r.status, r.url)))
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3|amb2|opn|match:|battle|world:ko/.test(s))window.__all.push([Math.round(performance.now()),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        await ev(pg, "intGo('dl_hall');1"); await pg.wait_for_timeout(2500); await ev(pg, HUSH)
        print('SPAWN', await ev(pg, "(%s)('%s','%s','%s','%s',%d,%d)" % (SPAWN, who, eid, d, mode, mates, grant)))
        await pg.wait_for_timeout(400)
        for _i in range(40):  # a slow box can still have the room-entry fade/lock up after the 2.5 s settle (DIAG c:false -> regular route): wait for a free context
            if await ev(pg, "opnSnkCtx()"): break
            await pg.wait_for_timeout(250)
        errs.append('MARK:strike'); TS = time.time() - TV
        print('DIAG', await ev(pg, "(function(){var q=W.dgF.filter(function(q){return q.key==='td0'})[0]; var r=W.ryo; q.fa=Math.atan2(q.s.y-r.y,q.s.x-r.x); q.st='walk'; q.wait=999; q.sus=0; q.qm=0; W.dgF.forEach(function(m){ if(m!==q&&/^td[0-9]/.test(m.key||'')){ m.st='walk'; m.wait=999; m.sus=0; m.qm=0; } }); /* crew mates unaware at the strike too (the 400 ms settle let a mate turn and spot her under load: the known 'fight left' flake) */ var dg=JSON.stringify({g:gskLive(),h:opnHas('alley'),f:opnSnkFoe(q),tap:ambOkTap(q),ch:opnCheapFoe(q),fv:!!q.v2fix,n:opnSnkNoticed(q),c:opnSnkCtx(),side:ambSide(q)}); ambStrike(q,'tap','back'); return dg})()"))
        import time; T0 = time.time(); fr = []
        while time.time() - T0 < 5.0:
            bb = await pg.evaluate("(()=>{var c=document.querySelector('canvas.td3');if(!c)return null;var r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
            if bb: fn = f'/tmp/td3s_{tag}_{len(fr):03d}.png'; await pg.screenshot(path=fn, clip={'x': max(0, bb[0]), 'y': max(0, bb[1]), 'width': min(390, bb[2]), 'height': min(844, bb[3])}); fr.append(fn)
            await pg.wait_for_timeout(90)
        if fr:
            from PIL import Image
            ims = [Image.open(f) for f in fr][::max(1, len(fr) // 24)][:24]; w, h = ims[0].size; sh = Image.new('RGB', (w * 6, h * ((len(ims) + 5) // 6)), 'white')
            for i, im in enumerate(ims): sh.paste(im.resize((w, h)), ((i % 6) * w, (i // 6) * h))
            sh.save(f'{out}/{tag}_frames.png'); [os.remove(f) for f in fr]
        await pg.screenshot(path=f'{out}/{tag}_end.png')
        log = await ev(pg, "JSON.stringify(window.__all)"); print('LOG', log)
        await ctx.close(); await b.close()
        v = glob.glob(vd + '/*.webm')
        if v: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % max(0, TS - 1.0), '-t', '8', '-i', v[0], '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', f'{out}/{tag}.mp4']); shutil.rmtree(vd, ignore_errors=True)
        print('ERR', len([e for e in errs if not e.startswith('MARK')]), errs[:6]); print('CLIP', f'{out}/{tag}.mp4')
        lg = json.loads(log); td3 = any('td3:start' in x[1] for x in lg)
        print('ROUTE', 'alley_td3' if td3 else 'regular', 'OK' if (td3 == bool(grant)) else 'FAIL')
    srv.shutdown()
asyncio.run(main())
