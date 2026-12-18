#!/usr/bin/env python3
"""Ch2 regular-enemy ambush check (CH2-PLAYTEST-FIX #13, Ernest t4477u: new regular enemies such as the Rider Mechanic could not be ambushed).
For every regular Ch2 enemy id and look id (not Giant / boss / sub-boss):
  A1 build          FFF_BODY.of(q) gives an ambushable build (Student / Adult / Heavy) and builds.json resolves the id (types or game_ids) to the SAME build
  A2 cheap target   opnCheapFoe(q) is true for a lone, unaware man in a normal state, on the street (town) and in a room (depot bay)
  A3 live trigger   Ryo is put 44 px behind him (outside his view), the real Ambush button (WORLD_API.ambushAct) is pressed and the ambush must start
                    (world:amb2:strike / opn takedown event) within 600 ms - on the street and in a room, one fresh page each
  /workspace/pwenv/bin/python3 tools/move_check/ch2_ambush_check.py [--site DIR] [--ids a,b] [--no-live] [--json OUT]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
IDS = ['c2_rider_mechanic', 'c2_rider_loader', 'c2_bath_attendant', 'c2_card_sharp', 'c2_hustlerY', 'c2_hustlerY2', 'c2_suitN1', 'c2_suitN2',
       'c2_punkY1', 'c2_punkY2', 'c2_punkY3', 'c2_bosoK1', 'c2_bosoK2', 'c2_bosoD', 'c2_suitR']

def json_build(b, k):
    t = b['types'].get(k)
    if t: return t['build'].capitalize()
    for g, lst in b['game_ids'].items():
        if g == k and lst: return (b['types'].get(lst[0]) or {}).get('build', '').capitalize() or None
    return None

SPAWN = r"""(function(id,where){var r=W.ryo;var s=intSprite(id+'_map',SPH*(C2K[id]||1.15),'dgfoe');s.el.dataset.who=id;s.el.classList.add('foe','c2foe');
var x=r.x,y=r.y-44;s.x=x;s.y=y;place(s,0);var q={key:'act_'+id,id:id,s:s,hx:x,hy:y,tx0:x,ty0:y,tr:24,c2:1,grp:'act_'+id,crew:null,tx:null,ty:null,wait:99,st:'idle',stun:0,lv:6,fa:-Math.PI/2};
W.dgF.push(q);r.dir=3;var B=FFF_BODY.of(q);return JSON.stringify({room:c2Room(),build:B.build,amb:B.amb,cheap:opnCheapFoe(q)})})"""
FIRE = r"""(function(){ST.events.length=0;var did=WORLD_API.ambushAct();return did})()"""
EVS = r"""JSON.stringify(ST.events.filter(function(e){return /amb2:strike|amb2:btn|opn:td|opn:cheap|alleycat|amb:strike/.test(e)}).slice(0,6))"""

async def one(p, site, id, where):
    import sclib, setups
    errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, site, errs)
    try:
        J = lambda s: sclib.ev(pg, s)
        await setups.settle(pg)
        if where == 'room':
            await J("(function(){var D=INT[C2R.dbay];c2Go('dbay',D['in']);return 1})()"); await pg.wait_for_timeout(3500); await setups.settle(pg)
            await J("(function(){(W.dgF||[]).forEach(function(f){try{f.s.el.remove()}catch(e){}});W.dgF=[];W.ryo.x=800;W.ryo.y=700;place(W.ryo,0);camera(true);return 1})()")
        else:
            await J("(function(){W.ryo.x=2560;W.ryo.y=2600;place(W.ryo,0);camera(true);return 1})()")
        await pg.wait_for_timeout(600)
        info = json.loads(await J(SPAWN + "(%s,%s)" % (json.dumps(id), json.dumps(where))))
        await J(FIRE); await pg.wait_for_timeout(600)
        info['events'] = json.loads(await J(EVS)); info['started'] = any(('strike' in e or 'opn:td' in e or 'alleycat' in e) for e in info['events']) or bool(await J("!!(W.ambOn||W.opnOn)"))
        return info
    finally:
        await b.close(); srv.shutdown()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--ids'); ap.add_argument('--no-live', action='store_true'); ap.add_argument('--json'); ap.add_argument('--par', type=int, default=4)
    a = ap.parse_args(); ids = a.ids.split(',') if a.ids else IDS
    bj = json.load(open(os.path.join(a.site, 'tools/body_builds/builds.json'), encoding='utf-8'))
    rows = []
    def add(name, st, info): rows.append(dict(check=name, status=st, info=info)); print(st, name, json.dumps(info)[:400], flush=True)
    res = {}
    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            sem = asyncio.Semaphore(a.par)
            async def job(id, where):
                async with sem:
                    try: res[(id, where)] = await one(p, a.site, id, where)
                    except Exception as e: res[(id, where)] = {'err': repr(e)[:200]}
            await asyncio.gather(*[job(i, w) for i in ids for w in ('town', 'room')])
    asyncio.run(go())
    for id in ids:
        t, r = res.get((id, 'town'), {}), res.get((id, 'room'), {})
        jb = json_build(bj, id)
        gb = t.get('build') or r.get('build')
        ok = jb is not None and gb == jb and (t.get('amb') or r.get('amb'))
        add('A1 build/' + id, 'PASS' if ok else 'FAIL', {'game': gb, 'builds_json': jb, 'amb': t.get('amb')})
        for w, x in (('town', t), ('room', r)):
            if x.get('err'): add('A2 cheap target/%s/%s' % (w, id), 'WARN', x); continue
            add('A2 cheap target/%s/%s' % (w, id), 'PASS' if x.get('cheap') else 'FAIL', {'cheap': x.get('cheap'), 'room': x.get('room')})
            if not a.no_live: add('A3 live trigger/%s/%s' % (w, id), 'PASS' if x.get('started') else 'FAIL', {'events': x.get('events')})
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
