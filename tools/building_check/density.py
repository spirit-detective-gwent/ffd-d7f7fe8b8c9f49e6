#!/usr/bin/env python3
"""Enemy density check (BUILDING_STANDARD section 22, Erik t2452u, Dec 14, 2026): a base's enemy count scales with its WALKABLE floor area.
Baseline = the Ch1 Library: 18 foes over about 8.5M walkable square px = about 2.1 foes per 1M walkable px. A base FAILs under 80% of that
(below about 1.69 per 1M), and the report prints the count, the walkable area, the target (area x 2.1, rounded) and the minimum.
Walkable area = the game's own walk test (okAt, the one Ryo walks on) sampled every 30 px in every room of the base, safe rooms included.
Enemies = every live crew member in the room (patrols W.dgF not down, FFF_HPC posts, FFF_MDEP fighting crew, DOM .foe sprites), counted from the
game data, not from what is on camera (rooms cull off-screen sprites).
Standalone:  python3 tools/building_check/density.py --building masa_depot | --all   [--state fresh+masa] [--json OUT]
buildings.json may set <building>.density = {"state": "fresh+masa", "exempt": "reason"} (the BKIT test save where the crew is live)."""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
LIB_FOES, LIB_WALK = 18, 8.5e6
BASE = round(LIB_FOES / (LIB_WALK / 1e6), 2)   # 2.12 -> Erik's "about 2.1"
PER_M = 2.1
MIN_FRAC = 0.8
JS = r"""(function(step){var k=c2Room(),D=INT[C2R[k]]||{},w=D.w||1600,h=D.h||1125,n=0;for(var y=step/2;y<h;y+=step)for(var x=step/2;x<w;x+=step){var ok=false;try{ok=!!okAt(x,y)}catch(e){}if(ok)n++}
var S=c2S(),L=[],seen=[];function add(s,id,key){if(!s||seen.indexOf(s)>=0)return;if(s.el&&!s.el.isConnected)return;seen.push(s);L.push(id||'?')}
(W.dgF||[]).forEach(function(q){if(q.down||q.ko||q.gone||(q.key&&S.f[q.key]))return;add(q.s,q.id,q.key)});
try{(FFF_HPC.posts||[]).forEach(function(f){if(f.key&&S.f[f.key])return;add(f.s,f.id,f.key)})}catch(e){}
try{if(window.FFF_MDEP&&FFF_MDEP.crew)FFF_MDEP.crew().forEach(function(s){if(s.mdFight&&!s.gone)add(s,'c2_boso',s.mdKey)})}catch(e){}
[].slice.call(document.querySelectorAll('#world .wsp.foe,#world .wsp.c2foe')).forEach(function(e){var s=e._s;if(!s||e.classList.contains('cut'))return;add(s,e.dataset.who||s.gv||'dom',s.key)});
return JSON.stringify({k:k,walk:n*step*step,foes:L})})"""

def judge(name, rooms):
    walk = sum(r['walk'] for r in rooms); n = sum(len(r['foes']) for r in rooms)
    per = n / (walk / 1e6) if walk else 0
    target = round(walk / 1e6 * PER_M); mn = walk / 1e6 * PER_M * MIN_FRAC
    st = 'PASS' if n >= mn else 'FAIL'
    return st, {'foes': n, 'walkable_px': walk, 'per_1M': round(per, 2), 'target': target, 'min_80pct': round(mn, 1), 'baseline_per_1M': PER_M,
                'rooms': {r['k']: [len(r['foes']), r['walk']] for r in rooms}}

async def measure(pg, J, rooms, enter):
    out = []
    for k in rooms:
        await enter(k); await pg.wait_for_timeout(1400)
        r = await J(pg, "(%s)(30)" % JS); r = json.loads(r) if isinstance(r, str) else r; out.append(r)
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--building'); ap.add_argument('--all', action='store_true'); ap.add_argument('--state', default='')
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '../..'))); ap.add_argument('--json')
    a = ap.parse_args(); os.environ['BC_BKIT'] = '1'
    import bclib as B; from bclib import J, drain, settle, HUSH
    reg = json.load(open(os.path.join(HERE, 'buildings.json')))
    ids = [k for k, v in reg.items() if not k.startswith('_') and isinstance(v, dict) and v.get('type', 'base') == 'base'] if a.all else [a.building]
    res = {}
    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
            try:
                for bid in ids:
                    cfg = reg.get(bid, {}); dcfg = cfg.get('density') or {}
                    if dcfg.get('exempt'): res[bid] = ('SKIP', {'exempt': dcfg['exempt']}); continue
                    st = a.state or dcfg.get('state') or 'fresh+masa'
                    d = await J(pg, "JSON.stringify(FFF_BKIT.describe(%s))" % json.dumps(bid)); d = json.loads(d) if isinstance(d, str) else d
                    rooms = [r['key'] for r in d['rooms'] if not r.get('missing')]
                    r0 = await J(pg, "FFF_BKIT.jump(%s,%s,%s)" % (json.dumps(bid), json.dumps(rooms[0]), json.dumps(st)))
                    await J(pg, B.FREEZE)  # rel671: patrols hold still while counted; an idle Ryo at the entry got caught and drain() auto-won the fight (yard read 0 of 2 in 1 of 3 runs)
                    await pg.wait_for_timeout(2500); await drain(pg, 8); await settle(pg, 2500); await J(pg, HUSH)
                    async def enter(k): await J(pg, "(function(){try{c2Go(%s);return 1}catch(e){return 0}})()" % json.dumps(k)); await J(pg, B.FREEZE); await pg.wait_for_timeout(300); await J(pg, HUSH)
                    m = await measure(pg, J, rooms, enter)
                    s, info = judge(bid, m); info['state'] = st; info['jump'] = r0; res[bid] = (s, info)
                    print('%-5s density %-15s foes %3d  walkable %5.2fM  %.2f/1M  target %d  min %.1f  (%s)' % (s, bid, info['foes'], info['walkable_px'] / 1e6, info['per_1M'], info['target'], info['min_80pct'], st), flush=True)
            finally: await b.close(); srv.shutdown()
    asyncio.run(go())
    if a.json: json.dump(res, open(a.json, 'w'), indent=1)
    bad = [k for k, v in res.items() if v[0] == 'FAIL']; print('VERDICT', 'FAIL' if bad else 'PASS', {k: v[0] for k, v in res.items()}); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
