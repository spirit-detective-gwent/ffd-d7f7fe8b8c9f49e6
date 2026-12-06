#!/workspace/pwenv/bin/python3
"""scene_still.py <tree> <out.png> [flip]: Ch2 Ginko arcade (Nails' base room), Ryo + Aoi with the three Punk looks (and, when the tree has flip-redraw
merged, the new Flip) standing in a row for the scale check, plus one walking Punk per look. ROOM / RX / RY pick the room.  Reports console errors."""
import asyncio, sys, os, json
TREE = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rcfix')); import h
async def main():
    async with h.Game(out=os.path.dirname(OUT)) as g:
        print('boot', await g.boot()); await g.ev("(function(){var e=c2S().e; e.turfmap=e.turfmap||{cap:{},order:[],pend:{},shown:{}}; e.turfmap.pend={}; Object.keys((root.FFF_TURFMAP&&FFF_TURFMAP.streets)||{}).forEach(function(k){e.turfmap.shown[k]=1}); save(); return 1})()")
        print('go', await g.go(os.environ.get('ROOM', 'arcade'), int(os.environ.get('RX', '640')), int(os.environ.get('RY', '720')), 0)); await g.wait(4000); await g.skipall(); await g.hush(); await g.wait(2500); await g.skipall(); await g.hush()
        r = await g.ev("""(function(){ var x=W.ryo.x, y=W.ryo.y; W.aoi.x=x-125; W.aoi.y=y; place(W.aoi,0); place(W.ryo,0); var o=[];
          var ids=['c2_punkY1','c2_punkY2','c2_punkY3']; ids.forEach(function(id,i){ var f=c2Npc(id, x+55+i*52, y, Math.PI/2); o.push(f&&f.sheet||f&&f.src||'?') });
          if (/n13flipR/.test(IMG.n13flip_walk||'')) c2Npc('n13flip', x-62, y, Math.PI/2);
          ids.forEach(function(id,i){ window['__w'+i]=c2Npc(id, x+40+i*70, y+95, 0) });
          camera(true); return JSON.stringify({o:o, flipR:/n13flipR/.test(IMG.n13flip_walk||'')}); })()""")
        print('spawn', r)
        for i in range(8):
            await g.ev("(function(){ try{ for (var k=0;k<3;k++) waddle(window['__w'+k], 1, 0); }catch(e){} return 1; })()"); await g.wait(90)
        await g.hush(); await g.ev("(function(){document.querySelectorAll('.turfcard,#turfBanner,.tbanner,[class*=stamp],[class*=turf]').forEach(function(e){if(e.closest('#wimap'))return;e.remove()});camera(true);return 1})()"); await g.wait(400)
        await g.pg.screenshot(path=OUT); print('shot', OUT)
        print('ERRS', json.dumps(g.errs[:10]))
asyncio.run(main())
