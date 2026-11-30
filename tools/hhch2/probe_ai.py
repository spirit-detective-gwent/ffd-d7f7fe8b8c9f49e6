#!/workspace/pwenv/bin/python3
"""v6568-hhch2: each customer's AI style, measured. Opens a handheld match per style (same fighter, same CPU rating) with the player standing still
(HP refilled so the round never ends), samples the CPU for SECS seconds: mean distance, attacks started by kind, block and air time.
usage: probe_ai.py [SECS] [OUT.json]  -> JSON per style + PASS/FAIL lines for the expected tendencies (exit 1 on a fail)"""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix')); import h
SECS = int(sys.argv[1]) if len(sys.argv) > 1 else 14
OUTF = sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/work/hhch2_work/ai.json'
SAMPLE = """(function(){var G=FFF_HH.cur().G, S=window.__aip={n:0,d:0,blk:0,atk:{},last:null,air:0};
  window.__ait=setInterval(function(){var pe=G._pe(), P=pe[0], E=pe[1]; if(!P||!E) return; P.hp=P.max; E.hp=E.max; S.n++; S.d+=Math.abs(P.x-E.x); if(E.blockW) S.blk++; if(E.air) S.air++;
    var k=E.st==='atk'&&E.mv?E.mv.k:null; if(k&&k!==S.last) S.atk[k]=(S.atk[k]||0)+1; S.last=k; },50); return 1})()"""
async def main():
    out = {}
    async with h.Game(out='/workspace/fff-testenv/work/hhch2_work/ai_shots') as g:
        await g.boot(); J = g.ev
        await J("SAVE.hh={own:1,tip:1,unl:{ryo:1}}; FFF_HH.S(); save(); 1")
        for st in ['', 'zoner', 'grapple', 'turtle', 'rush', 'counter']:
            await J(f"FFF_HH.play({{foe:'ryo', foeSt:2.5, me:'ryo', ch:'', ai:'{st}', title:'probe', onResult:function(){{return []}}, onEnd:function(){{}}}}); 1")
            for _ in range(60):
                if await J("FFF_HH.cur()&&FFF_HH.cur().G.phase&&FFF_HH.cur().G.phase()==='fight'?1:0"): break
                await g.wait(250)
            await J(SAMPLE); await g.wait(SECS * 1000)
            r = json.loads(await J("(function(){clearInterval(window.__ait); var S=window.__aip; return JSON.stringify({n:S.n, dist:Math.round(S.d/Math.max(1,S.n)), block:+(S.blk/Math.max(1,S.n)).toFixed(2), air:+(S.air/Math.max(1,S.n)).toFixed(2), atk:S.atk, ph:FFF_HH.cur().G.phase(), ai:FFF_HH.cur().cfg.ai})})()"))
            out[st or 'stock'] = r; print(st or 'stock', json.dumps(r), flush=True)
            await J("FFF_HH.cur().kill(true); 1"); await g.wait(600); await g.hush()
    a = lambda s, k: sum(out[s]['atk'].values()) if k == '*' else out[s]['atk'].get(k, 0)
    checks = {'zoner keeps further away than rush': out['zoner']['dist'] > out['rush']['dist'],
              'grapple throws more than stock': a('grapple', 'thr') > a('stock', 'thr'),
              'turtle blocks more than rush': out['turtle']['block'] > out['rush']['block'],
              'rush attacks more than turtle': a('rush', '*') > a('turtle', '*'),
              'zoner fires more specials than rush': a('zoner', 'sp') > a('rush', 'sp')}
    for k, v in checks.items(): print(('PASS ' if v else 'FAIL ') + k)
    json.dump({'out': out, 'checks': checks}, open(OUTF, 'w'), indent=1); return 0 if all(checks.values()) else 1
sys.exit(asyncio.run(main()))
