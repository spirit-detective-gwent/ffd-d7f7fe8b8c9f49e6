#!/usr/bin/env python3
"""domprobe.py tree outdir who enemy ko|fight dir [mates]: element stacks (elementsFromPoint) + screenshots every ~50 ms after the back tap, to find covering layers."""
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

PROBE = r"""(function(){ var pts=[[195,200],[195,380],[195,560],[195,740],[40,600],[350,600]], o=[];
 pts.forEach(function(p){ var st=document.elementsFromPoint(p[0],p[1]).slice(0,6).map(function(e){ var cs=getComputedStyle(e), r=e.getBoundingClientRect();
   return (e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().replace(/\s+/g,'.'):''))+' bg='+cs.backgroundColor+' op='+cs.opacity+' z='+cs.zIndex+' r='+[r.x|0,r.y|0,r.width|0,r.height|0].join(',')+(cs.filter!=='none'?' f='+cs.filter:'')+(cs.transform!=='none'?' t='+cs.transform.slice(0,40):''); });
  o.push(p.join(',')+': '+st.join(' | ')); }); return o.join('\n'); })()"""
async def main():
    async with async_playwright() as p:
        errs = []
        vd='/tmp/dompv'; shutil.rmtree(vd, ignore_errors=True); TV=time.time()
        b, ctx, pg = await newpage(p, port, tree, errs, save=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../alleycat/save_c1.json'))), video=vd)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        await ev(pg, "intGo('dl_hall');1"); await pg.wait_for_timeout(2500); await ev(pg, HUSH)
        print('SPAWN', await ev(pg, "(%s)('%s','%s','%s','%s',%d,%d)" % (SPAWN, who, eid, d, mode, mates, grant)))
        await pg.wait_for_timeout(400)
        await ev(pg, "(function(){var q=W.dgF.filter(function(q){return q.key==='td0'})[0]; var r=W.ryo; q.fa=Math.atan2(q.s.y-r.y,q.s.x-r.x); q.st='walk'; q.wait=999; q.sus=0; q.qm=0; ambStrike(q,'tap','back'); return 1})()")
        TS = time.time() - TV; T0 = time.time(); log = []
        while time.time() - T0 < 4.5:
            t = time.time() - T0
            st = ''
            await pg.screenshot(path=f'{out}/{tag}_{int(t*1000):05d}.png', type='jpeg', quality=70)
            log.append(f'=== t={t:.3f}\n' + st)
        open(f'{out}/{tag}_dom.txt', 'w').write('\n'.join(log))
        await ctx.close(); await b.close()
        import glob, subprocess
        v = glob.glob(vd + '/*.webm')
        if v: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', v[0], '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', f'{out}/{tag}_video.mp4']); print('TS', round(TS, 2))
    srv.shutdown()
import time, glob, shutil, subprocess
asyncio.run(main())
