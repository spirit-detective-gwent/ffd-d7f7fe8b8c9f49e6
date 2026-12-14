#!/workspace/pwenv/bin/python3
import os as _os
SIMDIR=_os.path.dirname(_os.path.abspath(__file__))
GAME_INDEX=_os.environ.get('GAME_INDEX', _os.path.join(SIMDIR,'..','..','..','index.html'))

import asyncio, sys, json, os
os.environ['FFD_INDEX']=GAME_INDEX
sys.path.insert(0,_os.path.join(SIMDIR,'..','..','..','tools','rcfix'))
import h
CAP = """(function(){ if (window.__capOn) return 1; window.__capOn=1; var U=FFF_UI, s0=U.startMatch; U.startMatch=function(me, story){ try { window.__cap={me:me, foes:story.foes.slice(), pst:JSON.parse(JSON.stringify(story.pst||null)), bench:story.bench?JSON.parse(JSON.stringify(story.bench)):null, skill:U.ST.skill}; } catch(e){ window.__cap={err:e.message} } return s0.apply(this, arguments); }; return 1})()"""
SIM = open(SIMDIR+'/sim.js').read()
async def main():
    paths = sys.argv[1].split(',')
    lvs = [int(x) for x in sys.argv[2].split(',')]
    N = int(sys.argv[3])
    variants = json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
    out = {}
    for p in paths:
        async with h.Game(out=SIMDIR+'/shots', path=p) as g:
            await g.boot(); await g.ev(CAP); await g.go('town', 1500, 2000, 3)
            for lv in lvs:
                await g.ev("(function(){SAVE.bond.px=STORY.bondTot(%d); save(); return STORY.bondLv(SAVE)})()" % lv)
                await g.ev("window.__cap=null; (function(){W.dgFight=null; fight(['c2_hustler'],false,{dg:'c2',dgk:'simcap'}); return 1})()"); await g.wait(3500)
                cap = await g.ev("window.__cap")
                await g.ev("(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(b&&ST.inGame){b.over=true;b.winner=-1;b.escaped=true;ST.story.escaped=true;U.endMatch();} return 1})()"); await g.wait(800); await g.hush()
                if not cap or 'err' in cap: print('cap fail', p, lv, cap, flush=True); continue
                vs = {'perk': None, 'none': 'strip'}; vs.update(variants.get(p, {}))
                for vn, vd in vs.items():
                    r = await g.ev(SIM % (json.dumps(cap), json.dumps(vd), N))
                    out[f'{p}|{lv}|{vn}'] = r
                    print(p, lv, vn, json.dumps(r), flush=True)
    json.dump(out, open(sys.argv[5] if len(sys.argv)>5 else SIMDIR+'/out.json','w'))
asyncio.run(main())
