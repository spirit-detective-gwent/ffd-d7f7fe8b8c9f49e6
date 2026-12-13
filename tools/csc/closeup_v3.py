"""GGD-334 close-ups: the 4 Cheap Shot follow-ups on the real FFF_TD3 engine with the enemy's own sprite puppet (FFF_SPV pupPaint + acFace),
stepped on the move's own rate() curve (slow motion + 0.12 s hit-stop at real timing), rendered at 60 steps per real second and encoded at 30 fps = half speed."""
import asyncio, json, os, sys, base64, subprocess, shutil
os.environ['PT_SPEED'] = '1'
src = open('/workspace/ch2-combined/reorg_verify/verify_4streets.py').read(); src = src[:src.rindex('asyncio.run(main())')]
G = {'__name__': 'v'}; exec(compile(src, 'v', 'exec'), G)
J = G['J']; jl = G['jl']; drain = G['drain']; clear_dlg = G['clear_dlg']
OUT = '/workspace/ch2-combined/review/cheapshot_combo/'; TMP = '/workspace/ch2-combined/ggd334/cu/'
MOVES = [('CSRB', 'back', '01b_back_sweep_slam_closeup'), ('CSRF', 'front', '02b_front_flying_knee_closeup'), ('CSAB', 'back', '03b_aoi_back_hammerlock_crack_closeup'), ('CSAF', 'front', '04b_aoi_front_leg_hook_slam_closeup')]
JS = r"""(function(mv, side, step){ var F=FFF_TD3.rig(), M=F.TD2[mv]; var L=(W.dgF||[]).filter(function(q){return q&&q.s&&q.s.el&&!q.off&&!q.downed&&acAlways(q)}); var q=L[0];
 var vic=FFF_TD3.vicOf(q.id); vic=FFF_SPV.begin(F,q,vic,side,'side',false); var s=q.s, K=SPH*(s.k||1)*(235/272)/238; var LW=window.FFF_AMBLW; LW.f=SPH*(s.k||1)/256; LW.look=LW.lookOf(q);
 FFF_CSC.dx=70; FFF_CSC.dy=0; M._c=null; var RS=3, CW=320, CH=200, c=document.createElement('canvas'); c.width=CW*RS; c.height=CH*RS; var g=c.getContext('2d'); var out=[], f=0, hs=0, hit=false, t=0;
 function bg(){ g.setTransform(1,0,0,1,0,0); var gr=g.createLinearGradient(0,0,0,c.height); gr.addColorStop(0,'#1c1e2c'); gr.addColorStop(1,'#2e3040'); g.fillStyle=gr; g.fillRect(0,0,c.width,c.height); g.fillStyle='#3a3c4c'; g.fillRect(0,(CH-14)*RS,c.width,14*RS); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,(CH-14)*RS,c.width,2); }
 function frame(){ bg(); g.setTransform(RS,0,0,RS,0,0); var S=M.state(f,vic,{vx:200,gy:CH-14,ak:1},K); FFF_SPV.tick(f,S,M.mood?M.mood(f):null); F.TD2.paintCS(g,S,K);
   if(hit && hs>0){ var p=S.fxPt; var rg=g.createRadialGradient(p[0],p[1],0,p[0],p[1],34); rg.addColorStop(0,'rgba(255,234,200,.5)'); rg.addColorStop(1,'rgba(255,220,180,0)'); g.fillStyle=rg; g.fillRect(p[0]-40,p[1]-40,80,80); }
   g.setTransform(1,0,0,1,0,0); g.fillStyle='rgba(255,255,255,.7)'; g.font='22px sans-serif'; g.fillText(mv+'  f '+f.toFixed(1)+(hs>0?'  HIT-STOP':'')+(M.slo!=null&&f>=M.slo&&f<M.ko?'  SLOW-MO':''),14,30); return c.toDataURL('image/jpeg',0.92); }
 var dt=1/60; while(f<M.N-1 && out.length<1400){ out.push(frame()); if(hs>0){hs-=dt; continue;} var rem=dt; while(rem>1e-6){var sd=Math.min(rem,0.004); rem-=sd; f+=sd*30*M.rate(f); if(!hit&&f>=M.ko){f=M.ko;hit=true;hs=M.hs;break;}} }
 out.push(frame()); window.__cuF=out; return out.length; })"""
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b, pg = await G['boot'](p); await J(pg, G['HOOK']); await drain(pg, 8); await clear_dlg(pg)
        await G['apply'](pg, G['seed']("", '[3620,3300,0]'))
        await J(pg, "(function(){try{c2Go('msbridge',[300,1460,0])}catch(e){}return 1})()"); await pg.wait_for_timeout(3000); await drain(pg, 6); await clear_dlg(pg, 20)
        await pg.wait_for_timeout(2500)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        for mv, side, name in MOVES:
            n = int(await J(pg, JS + "('%s','%s')" % (mv, side))); fr = []
            for i in range(0, n, 30): fr += jl(await J(pg, "JSON.stringify(window.__cuF.slice(%d,%d))" % (i, i + 30)))
            d = TMP + mv + '/'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            for i, u in enumerate(fr): open(d + 'f_%04d.jpg' % i, 'wb').write(base64.b64decode(u.split(',')[1]))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', d + 'f_%04d.jpg', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', OUT + name + '_halfspeed.mp4'])
            print(mv, 'frames', len(fr), await J(pg, "JSON.stringify(FFF_TD3.rig().TD2['%s']._c.dbg||null)" % mv))
        print('ERRS', errs); await b.close()
asyncio.run(main())
