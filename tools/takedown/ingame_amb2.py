#!/usr/bin/env python3
"""ingame_amb2.py tree outdir who enemy ko|fight dir side [mates] [shots]: 1x in-game REGULAR ambush clip (no Alley Cat grant), side = front|back.
front: the enemy faces the striker (Aoi front = the new amb2 move). Phone-sized 390x844 webm -> mp4 + event log + errors. shots=1 adds a frame sheet (slows capture)."""
import asyncio, sys, os, json, glob, shutil, subprocess, socket, functools, http.server, threading
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../alleycat')); from h import *
tree, out, who, eid, mode, d, side = sys.argv[1:8]; mates = int(sys.argv[8]) if len(sys.argv) > 8 else 0; shots = int(sys.argv[9]) if len(sys.argv) > 9 else 0; grant = 0
os.makedirs(out, exist_ok=True); tag = f'{who}_{eid}_{mode}_{d}_{side}'
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
SPAWN = r"""(function(who,id,d,mode,mates,grant){ if(who==='aoi'&&SAVE.act!=='aoi') switchChar('aoi'); SAVE.gsk=grant?{alley:1}:{}; SAVE.intro=1; SAVE.ngp=1; W.tut=false;
 function mk(key,id,X,Y,fa){ var s=intSprite(IMG[id+'_map']?id+'_map':id, SPH, 'dgfoe'); s.el.classList.add('foe'); s.x=X; s.y=Y; place(s,0); waddle(s,0,fa);
  var q={crew:(mates?'tdc':undefined),key:key,id:id,s:s,hx:X,hy:Y,tx:null,ty:null,wait:999,st:'walk',stun:0,fa:fa,lv:(mode==='ko'?1:playerLv()+4)}; W.dgF.push(q); return q; }
 var X=window.__X||420, Y=window.__Y||520, fa = d==='left'?0 : d==='right'?Math.PI : d==='down'?-Math.PI/2 : Math.PI/2;
 var o0={left:[-46,0],right:[46,0],up:[0,-46],down:[0,46]}[d]; var q=mk('td0',id,X,Y,fa); for(var i=0;i<mates;i++) mk('td'+(i+1),id,X-o0[0]*1.6+(o0[0]?0:60+i*40),Y-o0[1]*1.6-(o0[1]?0:10)+i*30,fa);
 var r=W.ryo, o={left:[-46,0],right:[46,0],up:[0,-46],down:[0,46]}[d]; r.x=X+o[0]; r.y=Y+o[1]+2; r.dir = d==='left'?2:d==='right'?1:d==='up'?0:3; place(r,0);
 W.aoi.x=-999; place(W.aoi,0); if(W.aoi.el) W.aoi.el.style.visibility='hidden'; W.cam.x=X-195/(W.S||1); W.cam.y=Y-422/(W.S||1);
 if(window.__ZOOM){ W.Sbase=window.__ZOOM; W.S=window.__ZOOM; W.camRest=0; var cwv=W.vw/W.S, chv=W.vh/W.S, ccx=(X+r.x)/2, ccy=(Y+r.y)/2-40; W.cam.x=ccx-cwv/2; W.cam.y=ccy-chv/2; window.__CF={el:1,x:ccx,y:ccy}; W.camFocus=[window.__CF]; W.c2lesBusy=1; for(var it=0;it<4;it++){ var tl=camAt(window.__CF.x, window.__CF.y+chv*0.12); window.__CF.x-=(tl[0]+cwv/2-ccx); window.__CF.y-=(tl[1]+chv/2-ccy); } var tl2=camAt(window.__CF.x, window.__CF.y+chv*0.12); W.cam.x=tl2[0]; W.cam.y=tl2[1]; W.camRest=0; AMBS.amb2f.Z=1.0; if(window.__SNAPZ) window.FFF_AMB2_ZS=window.__SNAPZ; } return JSON.stringify({ctx:ambCtxOk(),who:opnWho(),vic:root.FFF_TD3&&FFF_TD3.vicOf(id)}); })"""
async def main():
    async with async_playwright() as p:
        import time; TV = time.time(); errs = []; vd = f'/tmp/amb2v_{tag}'; shutil.rmtree(vd, ignore_errors=True)
        b, ctx, pg = await newpage(p, port, tree, errs, save=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../alleycat/save_c1.json'))), video=vd)
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text)); pg.on('response', lambda r: r.status >= 400 and errs.append('http%d:%s' % (r.status, r.url)))
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3|amb2|opn|match:|battle|world:ko|sting/.test(s))window.__all.push([Math.round(performance.now()),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        await ev(pg, "intGo('dl_hall');1"); await pg.wait_for_timeout(2500); await ev(pg, HUSH)
        zm = float(os.environ.get('ZOOM', 0)); await ev(pg, "window.__ZOOM=%s;window.__X=%s;window.__Y=%s;window.__PAN=%s;window.__GUDBG=%s;window.__SNAPZ=%s;1" % (zm or 'null', os.environ.get('SX', 'null'), os.environ.get('SY', 'null'), os.environ.get('PANU', '0'), '1' if os.environ.get('GU') else '0', os.environ.get('SNAPZ', 'null')))
        print('SPAWN', await ev(pg, "(%s)('%s','%s','%s','%s',%d,%d)" % (SPAWN, who, eid, d, mode, mates, grant)))
        await pg.wait_for_timeout(400)
        if os.environ.get('SHOT_ONLY'): await pg.screenshot(path=os.environ['SHOT_ONLY']); await ctx.close(); await b.close(); srv.shutdown(); return
        await ev(pg, "(function(){var m=document.createElement('div');m.id='__mk';m.style.cssText='position:fixed;left:0;top:0;width:8px;height:8px;background:#f0f;z-index:99999;pointer-events:none';document.body.appendChild(m); var PU=window.__PAN||0, cf=window.__CF; if(PU&&cf){ var q=W.dgF.filter(function(q){return q.key==='td0'})[0], r=W.ryo, dx=q.s.x-r.x, dy=q.s.y-r.y, dl=Math.hypot(dx,dy)||1, x0=cf.x, y0=cf.y, t0=performance.now(); (function pan(){ var u=Math.min(1,(performance.now()-t0)/1500), e=u*u*(3-2*u); cf.x=x0+dx/dl*PU*e; cf.y=y0+dy/dl*PU*e; if(u<1) requestAnimationFrame(pan); })(); } return 1})()"); errs.append('MARK:strike'); TS = time.time() - TV
        print('DIAG', await ev(pg, "(function(){var q=W.dgF.filter(function(q){return q.key==='td0'})[0]; var r=W.ryo; q.fa=('%s'==='front'?Math.atan2(r.y-q.s.y,r.x-q.s.x):Math.atan2(q.s.y-r.y,q.s.x-r.x));" % side + " q.st='walk'; q.wait=999; q.sus=0; q.qm=0; var dg=JSON.stringify({g:gskLive(),h:opnHas('alley'),f:opnSnkFoe(q),tap:ambOkTap(q),ch:opnCheapFoe(q),fv:!!q.v2fix,n:opnSnkNoticed(q),c:opnSnkCtx(),side:ambSide(q)}); ambStrike(q,'tap','" + side + "'); return dg})()"))
        import time; T0 = time.time(); fr = []
        if os.environ.get('PROBE'):
            t1 = time.time(); last = None
            while time.time() - t1 < float(os.environ['PROBE']):
                r_ = await pg.evaluate("(()=>{var o=[];document.querySelectorAll('#world .wsp, #world .lie, #world canvas').forEach(function(e){var cs=getComputedStyle(e);o.push((e.className||'').toString().slice(0,40)+'|'+cs.visibility+'|'+(+cs.opacity).toFixed(2)+'|'+(cs.filter||'').slice(0,24))});return o.filter(function(x){return /wsp|lie|amb2f|td3/.test(x)}).join(' ## ')})()")
                if r_ != last: print('PROBE', round(time.time() - t1, 2), r_); last = r_
                await pg.wait_for_timeout(120)
        while time.time() - T0 < 5.0 and shots:
            bb = await pg.evaluate("(()=>{var c=document.querySelector('canvas.amb2f,canvas.td3');if(!c)return null;var r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
            if bb: fn = f'/tmp/td3s_{tag}_{len(fr):03d}.png'; await pg.screenshot(path=fn, clip={'x': max(0, bb[0]), 'y': max(0, bb[1]), 'width': min(390, bb[2]), 'height': min(844, bb[3])}); fr.append(fn)
            await pg.wait_for_timeout(90)
        if not shots: await pg.wait_for_timeout(5000)
        if fr:
            from PIL import Image
            ims = [Image.open(f) for f in fr][::max(1, len(fr) // 24)][:24]; w, h = ims[0].size; sh = Image.new('RGB', (w * 6, h * ((len(ims) + 5) // 6)), 'white')
            for i, im in enumerate(ims): sh.paste(im.resize((w, h)), ((i % 6) * w, (i // 6) * h))
            sh.save(f'{out}/{tag}_frames.png'); [os.remove(f) for f in fr]
        await pg.screenshot(path=f'{out}/{tag}_end.png')
        log = await ev(pg, "JSON.stringify(window.__all)"); print('LOG', log)
        if os.environ.get('GU'): print('GU', await ev(pg, "JSON.stringify(window.__gu||null)"))
        await ctx.close(); await b.close()
        v = glob.glob(vd + '/*.webm')
        if v:
            dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v[0]], capture_output=True, text=True).stdout.strip(); print('WEBM', v[0], dur, 'TS', round(TS, 2))
            t0 = None
            try:
                raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', v[0], '-vf', 'fps=30,crop=8:8:0:0,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
                for i in range(len(raw) // 3):
                    r_, g_, b_ = raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]
                    if r_ > 190 and b_ > 190 and g_ < 90: t0 = max(0, i / 30.0 - 0.2); break
            except Exception as e: print('MARKERR', e)
            print('T0', t0)
            try:
                lgx = json.loads(log); tst = [x[0] for x in lgx if 'amb2:strike' in x[1]][0]; tms = [x[0] for x in lgx if x[1].startswith('match:start')]; tgu = [x[0] for x in lgx if 'amb2f:getup' in x[1]]
                tnow = [x[0] for x in lgx if 'amb2:now' in x[1]]; tend = (tgu[0] if tgu else (tnow[0] + 900 if tnow else tst + 3000)) - tst
                print('ENDREL', round(tend / 1000.0 + 0.2 + (1.0 if tgu else 0.9), 2), 'SNAP', [round((x[0] - tst) / 1000.0, 2) for x in lgx if 'amb2f:snap' in x[1]])
            except Exception as e: print('ENDERR', e)
            for ss in ([t0] if t0 is not None else []) + [max(0, TS - 1.0), 0]:
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % ss, '-t', '8', '-i', v[0], '-vf', 'delogo=x=1:y=1:w=10:h=10', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', f'{out}/{tag}.mp4'])
                if os.path.exists(f'{out}/{tag}.mp4') and os.path.getsize(f'{out}/{tag}.mp4') > 5000: break
            shutil.copy(v[0], f'{out}/{tag}.webm'); shutil.rmtree(vd, ignore_errors=True)
        print('ERR', len([e for e in errs if not e.startswith('MARK')]), errs[:6]); print('CLIP', f'{out}/{tag}.mp4')
        lg = json.loads(log); td3 = any('td3:start' in x[1] for x in lg)
        a2 = any('amb2f:start' in x[1] for x in lg); print('ROUTE', 'alley_td3' if td3 else ('amb2f' if a2 else 'regular_cel'), 'OK' if (not td3 and a2) else 'FAIL')
    srv.shutdown()
asyncio.run(main())
