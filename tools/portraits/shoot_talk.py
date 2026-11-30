#!/workspace/pwenv/bin/python3
"""Shoot Ch1 handheld challenger talk boxes and room views.
Usage: shoot_talk.py <root> <outdir> [tag]
tag defaults to 'before'. Uses handheld hhtools + save_c1.
Also probes walkable floor in am_print for relocating Kaito.
"""
import asyncio, sys, json, os
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from pathlib import Path

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/portraits'
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_portraits')
TAG = sys.argv[3] if len(sys.argv) > 3 else 'before'
OUT.mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))

async def J(pg, c):
    r = await ev(pg, c)
    try:
        return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception:
        return r

OWN = """(function(){
  SAVE.hh = SAVE.hh || {};
  SAVE.hh.own = 1; SAVE.hh.tip = 1; SAVE.hh.unl = SAVE.hh.unl || {ryo:1};
  SAVE.hh.qs = SAVE.hh.qs || {}; SAVE.hh.beat = SAVE.hh.beat || {};
  SAVE.hh.sel = SAVE.hh.sel || 'ryo';
  try { save(); } catch(e){}
  return 1;
})()"""

# rooms for each challenger based on current HH_CH (queried live)
async def main():
    port = serve(ROOT)
    print('port', port, flush=True)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True)
        await J(pg, "clearRoam();W.spawnT=1e12;1")
        await pg.wait_for_timeout(400)
        await J(pg, HUSH)
        await J(pg, OWN)
        # live HH_CH locations + portrait urls
        info = await J(pg, """(function(){
          var o = {};
          FFF_HH.ORDER.forEach(function(id){
            var C = FFF_HH.CH[id];
            o[id] = {n:C.n, npc:C.npc, room:C.room, id:C.id, where:C.where, at:C.at||null, seat:!!C.seat,
                     pt: (typeof dlgPtUrl==='function'?dlgPtUrl(C.npc):'') };
          });
          return JSON.stringify(o);
        })()""")
        print('HH_CH', json.dumps(info, indent=2), flush=True)
        Path(OUT, f'{TAG}_hhch.json').write_text(json.dumps(info, indent=2))

        # probe print studio walkability regardless
        await J(pg, "artGo('print');1")
        await pg.wait_for_timeout(1800)
        await J(pg, HUSH)
        probe = await J(pg, """(function(){
          var I=W.inside, D=INT[I.id], R={id:I.id, n:W.loc, w:D.w, h:D.h, open:D.open, base:D.base};
          var pts=[], x,y;
          function ok(x,y){ try{ return !!(walkableAt(x,y) || (typeof okAt==='function' && okAt(x,y))); }catch(e){ return false; } }
          for(y=200;y<D.h-40;y+=40) for(x=120;x<D.w-40;x+=40){
            if(ok(x,y) && ok(x,y+44)) pts.push([x,y, walkableAt(x,y), walkableAt(x,y+44)]);
          }
          var people=[];
          (W.artP||W.libP||[]).forEach&&0;
          document.querySelectorAll('#world .wsp, #wimap .wsp, .actor').forEach(function(e){
            people.push({npc:e.dataset.npc||e.dataset.who||e.dataset.hh||'', cls:e.className, loop:e.dataset.loop||''});
          });
          return JSON.stringify({room:R, nWalk:pts.length, sample:pts.filter(function(p,i){return i%8===0}).slice(0,40),
            first:pts.slice(0,8), lowleft:pts.filter(function(p){return p[0]<400 && p[1]>600}).slice(0,20),
            midSouth:pts.filter(function(p){return p[0]>400&&p[0]<800&&p[1]>660}).slice(0,20),
            people:people.slice(0,30)});
        })()""")
        print('PRINT PROBE', json.dumps(probe, indent=2)[:4000], flush=True)
        Path(OUT, f'{TAG}_print_probe.json').write_text(json.dumps(probe, indent=2))
        await pg.screenshot(path=str(OUT / f'{TAG}_am_print_empty.png'))

        # also probe clay quickly
        await J(pg, "artGo('clay');1")
        await pg.wait_for_timeout(1600)
        await J(pg, HUSH)
        clay = await J(pg, """(function(){
          var D=INT[W.inside.id], pts=[], x,y;
          for(y=200;y<D.h-40;y+=40) for(x=120;x<D.w-40;x+=40){
            if(walkableAt(x,y) && walkableAt(x,y+44)) pts.push([x,y]);
          }
          return JSON.stringify({n:W.loc, w:D.w, h:D.h, nWalk:pts.length,
            low:pts.filter(function(p){return p[1]>650}).slice(0,20),
            mid:pts.filter(function(p){return p[0]>350&&p[0]<700&&p[1]>600}).slice(0,20)});
        })()""")
        print('CLAY PROBE', json.dumps(clay, indent=2)[:2000], flush=True)
        Path(OUT, f'{TAG}_clay_probe.json').write_text(json.dumps(clay, indent=2))
        await pg.screenshot(path=str(OUT / f'{TAG}_am_clay_empty.png'))

        go = {
          'sota': "libGo('ante')",
          'rin': "libGo('ante')",
          'kaito': "artGo('hall')",
          'haru': "cafGo('staff')",
          'yuto': "fldGo('coach')",
          'glitch': "fldGo('showers')",
        }
        # if kaito's room id is already print, use that
        if info and info.get('kaito', {}).get('id') == 'am_print':
            go['kaito'] = "artGo('print')"
        elif info and info.get('kaito', {}).get('id') == 'am_clay':
            go['kaito'] = "artGo('clay')"

        for cid in FFF_ORDER if False else ['sota','rin','kaito','haru','yuto','glitch']:
            await J(pg, go[cid] + ';1')
            await pg.wait_for_timeout(1900)
            await J(pg, HUSH)
            await J(pg, OWN)
            # respawn if needed
            await J(pg, "try{FFF_HH.spawn()}catch(e){}; try{W.tagSig=''; tagsBuild()}catch(e2){};1")
            await pg.wait_for_timeout(600)
            q = await J(pg, """(function(){
              var I=W.inside;
              var qs=(W.hhS||[]).map(function(q){return {id:q.id,x:q.s.x,y:q.s.y,talk:q.talk,w:walkableAt(q.s.x,q.s.y),wt:walkableAt(q.talk[0],q.talk[1])};});
              return JSON.stringify({room:I&&I.id, loc:W.loc, qs:qs});
            })()""")
            print(cid, 'SPAWN', q, flush=True)
            me = [x for x in (q.get('qs') or []) if x['id']==cid]
            if not me:
                print('NO SPAWN', cid, flush=True)
                await pg.screenshot(path=str(OUT / f'{TAG}_{cid}_nospawn.png'))
                continue
            # stand back so we see the student + room
            await J(pg, """(function(){
              var q=W.hhS.filter(function(r){return r.id==='%s'})[0];
              var x=q.s.x, y=q.s.y+90;
              if(!walkableAt(x,y)) y=q.talk[1];
              W.ryo.x=x; W.ryo.y=y; place(W.ryo,0); waddle(W.ryo,0,-Math.PI/2); camera(true); W.tagSig=''; 1
            })()""" % cid)
            await pg.wait_for_timeout(700)
            await pg.screenshot(path=str(OUT / f'{TAG}_{cid}_room.png'))
            # open talk / ask dialog (skip walk-up scene)
            await J(pg, "FFF_HH.ask('%s');1" % cid)
            await pg.wait_for_timeout(800)
            # crop-ish full screen of talk box
            await pg.screenshot(path=str(OUT / f'{TAG}_{cid}_talk.png'))
            # close
            await J(pg, HUSH)
            await pg.wait_for_timeout(200)

        print('errs', errs[:8], flush=True)
        await b.close()
    print('done', OUT, flush=True)

asyncio.run(main())
