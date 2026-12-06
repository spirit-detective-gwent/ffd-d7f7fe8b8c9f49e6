#!/workspace/pwenv/bin/python3
"""scene_still.py <tree> <out.png> : Ch2 town, the boss (env NPC, default mb2_arcade) spawned beside Ryo and Aoi (scale check), plus a walking one. Reports console errors."""
import asyncio, sys, os, json
TREE = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
NPC = os.environ.get('NPC', 'mb2_arcade'); os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rcfix')); import h
async def main():
    async with h.Game(out=os.path.dirname(OUT)) as g:
        print('boot', await g.boot()); print('tm', await g.ev("(function(){var e=c2S().e; e.turfmap=e.turfmap||{cap:{},order:[],pend:{},shown:{}}; e.turfmap.pend={}; Object.keys((root.FFF_TURFMAP&&FFF_TURFMAP.streets)||{}).forEach(function(k){e.turfmap.shown[k]=1}); save(); return 1})()")); print('go', await g.go(os.environ.get('ROOM','arcade'), int(os.environ.get('RX','640')), int(os.environ.get('RY','720')), 0)); await g.wait(4000); await g.skipall(); await g.hush(); await g.wait(2500); await g.skipall(); await g.hush()
        r = await g.ev("""(function(){ var x=W.ryo.x, y=W.ryo.y; W.aoi.x=x-60; W.aoi.y=y; place(W.aoi,0); place(W.ryo,0);
          var f=c2Npc('%s', x+70, y, Math.PI/2); window.__fl=f; var w=c2Npc('%s', x+150, y+10, 0); window.__fw=w;
          camera(true); return JSON.stringify({sheet:f.sheet||f.bw||null, k:f.k, img:IMG.%s_walk, c2k:C2K.%s}); })()""" % (NPC, NPC, NPC, NPC))
        print('spawn', r)
        for i in range(6):
            await g.ev("(function(){ try{ waddle(window.__fw, 1, 0); }catch(e){} return 1; })()"); await g.wait(90)
        await g.hush(); await g.ev("(function(){document.querySelectorAll('.turfcard,#turfBanner,.tbanner,[class*=stamp],[class*=turf]').forEach(function(e){if(e.closest('#wimap'))return;e.remove()});camera(true);return 1})()"); await g.wait(400)
        print('ov', await g.ev("JSON.stringify([...document.body.children].filter(function(e){var s=getComputedStyle(e);return e.offsetParent!==null&&(s.position==='fixed'||s.position==='absolute')&&+s.zIndex>20}).map(function(e){return e.id+'.'+e.className}).slice(0,12))"))
        await g.pg.screenshot(path=OUT); print('shot', OUT)
        print('ERRS', json.dumps(g.errs[:10]))
asyncio.run(main())
