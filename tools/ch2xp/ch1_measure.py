"""Ch1 XP measurement on the live build. python3 ch1_measure.py <index.html> [out.json]"""
import asyncio, sys, json, statistics as stt
sys.path.insert(0, '.')
from h import Game
PROF = {
 'completionist': dict(sq=1, scenes=1, linger=4),
 'main_path':     dict(),
 'halfway':       dict(half=1),
 'grinder_first': dict(grinder=1),
 'grinder_full':  dict(grinder=1, sq=1, scenes=1, linger=4),
}
async def main():
    js = open('ch1_sim.js').read()
    res = {}
    async with Game(sys.argv[1], out='/tmp/ch2xp/m') as g:
        await g.boot()
        for out in (0, 3, 6, 10):
            for grd in ('S', 'A', 'B'):
                for name, o in PROF.items():
                    runs = []
                    for seed in range(1, 13):
                        oo = dict(o, out=out, grade=grd, seed=seed)
                        runs.append(json.loads(await g.ev('(' + js + ')(' + json.dumps(oo) + ')')))
                    lv = lambda tag: round(stt.mean(next(x['lv'] for x in r['log'] if x['at'] == tag) for r in runs), 2)
                    px = lambda tag: round(stt.mean(next(x['px'] for x in r['log'] if x['at'] == tag) for r in runs))
                    src = {k: round(stt.mean(r['src'][k] for r in runs)) for k in runs[0]['src']}
                    res[f'{name}|out{out}|{grd}'] = dict(arrive=lv('gouki_arrival'), arrive_px=px('gouki_arrival'), end=lv('ch1_end'), end_px=px('ch1_end'),
                        steps={t: lv(t) for t in ('courtyard','after_lib','after_art','after_cafe','after_field')}, src=src, men=runs[0]['men'])
        res['_errors'] = g.errs
    s = json.dumps(res, indent=1); print(s)
    if len(sys.argv) > 2: open(sys.argv[2], 'w').write(s)
asyncio.run(main())
