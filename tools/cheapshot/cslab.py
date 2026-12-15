#!/workspace/pwenv/bin/python3
"""cslab.py OUT.png MOVE FRAMES [MANKEY] : pose lab for the Cheap Shot moves with a REAL enemy (his own sprite puppet, FFF_SPV) in a Ch2 room.
Paints MOVE (CSAB/CSAF/CSRB/CSRF) through F.TD2.paintCS at 2x on a floor strip; red dot = fxPt, blue = floorX. Env LEAD=ryo|aoi (outfit), ROOM, XY."""
import asyncio, os, sys, json, base64, subprocess
from pathlib import Path
ARGV = list(sys.argv)
HERE = Path(__file__).resolve().parent; os.environ["TREE"] = os.environ.get('TREE', str(HERE.parent.parent))
sys.path.insert(0, str(HERE / 'alleyfix'))
import lib_ch2 as m
m.PORT = int(os.environ.get('PORT', '8974'))
src = open(HERE / 'alleyfix' / 't_streets.py').read().split('async def until')[0]
G = {'__name__': 'x', '__file__': str(HERE / 'alleyfix' / 't_streets.py')}; exec(compile(src, 't', 'exec'), G)
OUT, MV, FR = ARGV[1], ARGV[2], ([float(x) for x in ARGV[3].split(",")] if ARGV[2] not in ('SHEET', 'EVAL') else []); KEY = ARGV[4] if len(ARGV) > 4 else 'msb_r1'
ROOM = os.environ.get('ROOM', 'msbridge'); XY = os.environ.get('XY', '300,1460')
JS = r"""(function(mv,key,fr){ var F=FFF_TD3.rig(), P=F.TD2[mv], q=(W.dgF||[]).filter(function(o){return o.key===key})[0]||W.dgF[0], s=q.s, out=[]; if(window.__LOOK){q=Object.assign({},q,{id:window.__LOOK});} var rk=(W.ryo&&W.ryo.k)||s.k||1;
 var who=/^CSA/.test(mv)?'AOI':'RYO', K=SPH*rk*(235/272)/FFF_TD3.hOf(who), Z=+(window.__Z||4), OX=+(window.__OX||80), OY=+(window.__OY||86), WW=+(window.__WW||230), HH=+(window.__HH||112); if(root.FFF_AMBLW){FFF_AMBLW.f=SPH*(s.k||1)/256;FFF_AMBLW.look=FFF_AMBLW.lookOf(q);}
 var vic=FFF_TD3.csVic(q,mv), B=FFF_BODY.of(q), sk=window.__LOOKK?rk*window.__LOOKK:(s.k||1), SO={vx:210,gy:186,ak:1,vk:SPH*sk*B.ff/FFF_TD3.hOf(vic)/K,lift:B.lift,girth:B.girth}; if(root.FFF_AMBLW){FFF_AMBLW.f=SPH*sk/256;} var qq=Object.assign({},q,{s:Object.assign({},s,{k:sk})}); if(root.FFF_SPV) vic=FFF_SPV.begin(F,qq,vic,P.side||'back','side',false); P._c=null;
 fr.forEach(function(f){ var c=document.createElement('canvas'); c.width=WW*Z; c.height=HH*Z; var g=c.getContext('2d'); g.fillStyle='#5d6270'; g.fillRect(0,0,c.width,c.height); g.fillStyle='#4a4e5a'; g.fillRect(0,(186-OY)*Z,c.width,14*Z);
  g.setTransform(Z,0,0,Z,-OX*Z,-OY*Z); var S=P.state(f,vic,SO,K); if(root.FFF_SPV) FFF_SPV.tick(f,S,P.mood?P.mood(f):null); F.TD2.paintCS(g,S,K);
  g.setTransform(Z,0,0,Z,-OX*Z,-OY*Z); if(S.fxPt){g.fillStyle='red';g.beginPath();g.arc(S.fxPt[0],S.fxPt[1],1.5,0,7);g.fill();} if(S.floorX!=null){g.fillStyle='#29f';g.fillRect(S.floorX-1,184,2,4);}
  g.setTransform(1,0,0,1,0,0); g.fillStyle='#fff'; g.font='bold 18px sans-serif'; g.fillText((window.__LOOK?window.__LOOK+' ['+B.build+']  ':'')+'f'+f+'  '+(P.mood?P.mood(f)||'':''),8,22); out.push(c.toDataURL()); });
 if(root.FFF_SPV&&FFF_SPV.end) try{FFF_SPV.end()}catch(e){} return out; })"""
async def main():
    async with m.async_playwright() as p:
        srv = m.serve(m.PORT, os.environ['TREE']); errs = []
        b, pg = await m.boot_ch2(p, errs, 'balanced')
        await m.ev(pg, G['area']('ms', 'bridge')['st']); await pg.wait_for_timeout(1200)
        await m.ev(pg, "(function(){try{c2Go('%s',[%s,0])}catch(e){return String(e)}return 1})()" % (ROOM, XY)); await pg.wait_for_timeout(2500); await m.skipall(pg, 6); await m.ev(pg, m.HUSH)
        if os.environ.get('LEAD') == 'aoi' or MV.startswith('CSA'): await m.ev(pg, "(function(){W.busy=false;switchChar('aoi');return 1})()"); await pg.wait_for_timeout(500)
        if MV == 'EVAL':
            await m.ev(pg, "(function(){var q=(W.dgF||[]).filter(function(o){return o.key==='%s'})[0];window.__q=q;var F=FFF_TD3.rig();window.__F=F;window.__vic=FFF_SPV.begin(F,q,FFF_TD3.vicOf(q.id),'back','side',false);return 1})()" % KEY)
            res = await m.ev(pg, open(ARGV[3]).read())
            for _ in range(600):
                if res != 'WAIT': break
                await asyncio.sleep(0.25); res = await pg.evaluate("window.__res||'WAIT'")
            print('EVAL', res); await b.close(); return
        if MV == 'SHEET':
            u = await m.ev(pg, "(function(){var q=(W.dgF||[]).filter(function(o){return o.key==='%s'})[0];var b=FFF_SPV.base(q);return JSON.stringify([b,IMG[b+'_hurt'],IMG[b+'_walk'],IMG[b+'_lie'],shCols(b+'_hurt')])})()" % KEY)
            print('sheet', u); await b.close(); return
        if os.environ.get('LOOK'):
            await m.ev(pg, "window.__LOOK='%s';window.__LOOKK=%s;1" % (os.environ['LOOK'], os.environ.get('LOOKK', '0')))
            await m.ev(pg, "(function(){var F=FFF_TD3.rig(),q=Object.assign({},W.dgF[0],{id:window.__LOOK});FFF_SPV.begin(F,q,'THUG_S','back','side',false);return 1})()"); await pg.wait_for_timeout(2500)
        for kk in ('Z', 'OX', 'OY', 'WW', 'HH'):
            if os.environ.get(kk): await m.ev(pg, "window.__%s=%s;1" % (kk, os.environ[kk]))
        urls = await m.ev(pg, "(%s)('%s','%s',%s)" % (JS, MV, KEY, json.dumps(FR)))
        if isinstance(urls, str): print('ERR', urls[:500]); await b.close(); return
        fs = []
        for i, u in enumerate(urls):
            fn = '/tmp/cslab_%02d.png' % i; open(fn, 'wb').write(base64.b64decode(u.split(',')[1])); fs.append(fn)
        cols = int(os.environ.get('COLS', '4'))
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + sum([['-i', f] for f in fs], []) + ['-filter_complex', ''.join('[%d]' % i for i in range(len(fs))) + 'xstack=inputs=%d:layout=%s:fill=black' % (len(fs), '|'.join('%d_%d' % ((i % cols) * int(os.environ.get('CW','920')), (i // cols) * int(os.environ.get('CH','448'))) for i in range(len(fs)))) if len(fs) > 1 else 'null', OUT])
        print('saved', OUT, 'errs', errs[:5]); await b.close()
asyncio.run(main())
