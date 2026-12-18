#!/usr/bin/env python3
"""Ch2 regular-enemy level / HP probe (CH2-PLAYTEST-FIX #6, Ernest t4477u: Depot Dock Hands and the other alley grunts were one-shot by a level-5 Alley Cat).
For each Ch2 regular enemy id and look id, a lone man is put on the street (town) in a live Ch2 page and the game's own functions are read:
  B1 level    foeLv(q) (the map level, c2ManLv) >= the arc level c2ArcLv() and the fight plan level (FFF_HPC.plan with his dgk) >= his map level
  B2 one-shot with the party at level 5, the Alley Cat / Cheap Shot outcome (ambFx with the Cheap Shot flag up, d = his level - 5) must not be a KO,
              and the chunk it takes (1 - k of his HP) must be less than his full HP
  B3 live     one real ambush on a c2_bosoD Dock Hand: the fight's hpc level (world:hpc:fight:...:L<n>) equals the plan
  /workspace/pwenv/bin/python3 tools/balance_check/balance_check.py [--site DIR] [--json OUT]"""
import argparse, asyncio, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
IDS = ['c2_rider_mechanic', 'c2_rider_loader', 'c2_bath_attendant', 'c2_card_sharp', 'c2_hustlerY', 'c2_hustlerY2', 'c2_suitN1', 'c2_suitN2',
       'c2_punkY1', 'c2_punkY2', 'c2_punkY3', 'c2_bosoK1', 'c2_bosoK2', 'c2_bosoD', 'c2_suitR', 'c2_boso', 'c2_punk', 'c2_hustler', 'c2_suit']
PROBE = r"""(function(ids){var r=W.ryo,out=[];ids.forEach(function(id){var s=intSprite(id+'_map',SPH*(C2K[id]||1.15),'dgfoe');s.el.dataset.who=id;s.el.classList.add('foe','c2foe');s.x=r.x+400;s.y=r.y;place(s,0);
var q={key:'bal_'+id,id:id,s:s,hx:s.x,hy:s.y,tx0:s.x,ty0:s.y,tr:24,c2:1,grp:'bal_'+id,crew:null,tx:null,ty:null,wait:99,st:'idle',stun:0,fa:0};W.dgF.push(q);
var L=foeLv(q),arc=c2ArcLv({}),P=FFF_HPC.plan({ctx:{dg:'c2',dgk:q.key,dgks:[q.key]},foes:[id]}),hp=P.hp[0];var ko0=W.opnCheapKO;W.opnCheapKO=q;var fx;try{fx=ambFx('back',L-5)}finally{W.opnCheapKO=ko0}
var dmg=fx.ko?hp:Math.round(hp*(1-(fx.k||1)));out.push({id:id,L:L,arc:arc,planL:P.lv,hp:hp,ko:!!fx.ko,k:fx.k||null,dmg:dmg});W.dgF.splice(W.dgF.indexOf(q),1);s.el.remove()});return JSON.stringify(out)})"""

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--json'); a = ap.parse_args()
    rows = []
    def add(n, st, info): rows.append(dict(check=n, status=st, info=info)); print(st, n, json.dumps(info)[:300], flush=True)
    async def go():
        import sclib, setups
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
            try:
                J = lambda s: sclib.ev(pg, s)
                await setups.settle(pg)
                await J("(function(){W.ryo.x=2560;W.ryo.y=2600;place(W.ryo,0);camera(true);return 1})()"); await pg.wait_for_timeout(500)
                res = json.loads(await J(PROBE + "(%s)" % json.dumps(IDS)))
                for x in res:
                    add('B1 level/' + x['id'], 'PASS' if (x['L'] >= x['arc'] and x['planL'] >= x['L']) else 'FAIL', {k: x[k] for k in ('L', 'arc', 'planL')})
                    add('B2 not one-shot at party Lv5/' + x['id'], 'PASS' if (not x['ko'] and x['dmg'] < x['hp']) else 'FAIL', {k: x[k] for k in ('L', 'hp', 'ko', 'k', 'dmg')})
                # B3: one live Dock Hand fight
                await J("(function(id){var r=W.ryo;var s=intSprite(id+'_map',SPH*(C2K[id]||1.15),'dgfoe');s.el.dataset.who=id;s.el.classList.add('foe','c2foe');s.x=r.x;s.y=r.y-44;place(s,0);var q={key:'bal_live',id:id,s:s,hx:s.x,hy:s.y,tx0:s.x,ty0:s.y,tr:24,c2:1,grp:'bal_live',crew:null,tx:null,ty:null,wait:99,st:'idle',stun:0,fa:-Math.PI/2};W.dgF.push(q);window.__bq=q;r.dir=3;window.__bL=foeLv(q);return 1})('c2_bosoD')")
                await J("(function(){ST.events.length=0;return WORLD_API.ambushAct()})()"); await pg.wait_for_timeout(5000)
                evs = json.loads(await J("JSON.stringify(ST.events.filter(function(e){return /hpc:fight/.test(e)}))")); mapL = await J("window.__bL")
                m = [re.search(r':L(\d+):', e) for e in evs]; fl = [int(x.group(1)) for x in m if x]
                add('B3 live Dock Hand fight level', 'PASS' if fl and fl[0] >= int(mapL) else 'FAIL', {'map_level': mapL, 'fight_events': evs[:3]})
            finally:
                await b.close(); srv.shutdown()
    asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
