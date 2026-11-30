#!/workspace/pwenv/bin/python3
"""HP curve review stills -> /workspace/fff-testenv/out/v6568/review_hpcurve/ (rooms with posts, each pose up close, HP bars in fights)."""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix')); sys.path.insert(0, str(Path(__file__).resolve().parent))
import h
from test_hpcurve import START, READ, SEALS, in_match, leave
OUT = '/workspace/fff-testenv/out/v6568/review_hpcurve'
FREE = "(function(){ W.dgFight=null; W.dlg=false; W.busy=false; W.cool=60; W.safe=60; W.cut=false; W.on=true; try{FFF_SCAM.clear()}catch(e){} return 1 })()"
async def main():
    async with h.Game(out=OUT) as g:
        await g.boot(); await g.ev(SEALS % 0)
        # rooms: stand where several posts are on screen
        for room, x, y in [('sento', 1000, 1150), ('sento', 1200, 640), ('sentoU', 1500, 1050), ('sentoU', 400, 1100), ('sentoK', 1500, 1000), ('arcade', 640, 520), ('game', 640, 520), ('depot', 640, 520)]:
            await g.go(room, x, y, 3); await g.adv(6); await g.hush(); await g.ev(FREE); await g.wait(1200)
            await g.shot(f'room_{room}_{x}_{y}')
        # each pose up close (Ryo just outside the cone, behind the man)
        poses = await g.ev("(function(){ var o={}; Object.keys(FFF_HPC.P).forEach(function(k){ FFF_HPC.P[k].forEach(function(p,i){ if(p && !o[p.pose]) o[p.pose]=[k, p.x, p.y]; }); }); return o })()")
        for pose, (room, x, y) in poses.items():
            await g.go(room, x, y + 90, 3); await g.adv(6); await g.hush(); await g.ev(FREE); await g.wait(1600)
            await g.shot(f'pose_{pose}_{room}')
        # HP bars: L5 street pair, a base solo post, Kaneda door trio, Goda on Normal, then Weaker / Strongest Goda for comparison
        fights = [('fight_L5_street_pair_normal', 'normal', ['c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'media_pair'}),
                  ('fight_L5_base_post_solo_normal', 'normal', ['c2_boso'], {'dg': 'c2', 'dgk': 'media_post', 'hpcPost': 1}),
                  ('fight_L5_kaneda_trio_normal', 'normal', ['c2_doorman', 'c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'media_d0'}),
                  ('fight_L5_goda_boss_normal', 'normal', ['mb2_sento'], {'dg': 'c2', 'dgk': 'media_lmb', 'mini': 'mb2_sento', 'c2lm': 'sento'}),
                  ('fight_L5_goda_boss_weaker', 'weak', ['mb2_sento'], {'dg': 'c2', 'dgk': 'media_lmb2', 'mini': 'mb2_sento', 'c2lm': 'sento'}),
                  ('fight_L5_goda_boss_strongest', 'max', ['mb2_sento'], {'dg': 'c2', 'dgk': 'media_lmb3', 'mini': 'mb2_sento', 'c2lm': 'sento'})]
        await g.go('depot', 640, 520, 3); await g.hush()
        for name, fs, ids, ctx in fights:
            await g.ev(START % (json.dumps(fs), json.dumps(ids), json.dumps(ctx), 'null')); r = await in_match(g); await g.skipall(4); await g.wait(1800)
            await g.shot(name, hush=False); print(name, r and r['grp'], flush=True); await leave(g)
        print('errs', g.errs[:5])
asyncio.run(main())
