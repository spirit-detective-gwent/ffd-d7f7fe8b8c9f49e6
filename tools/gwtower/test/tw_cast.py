"""P3 cast: the four staff are registered (cards, records, sheets, portrait) and a staff fight opens and draws with 0 console errors."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST)
        ok('cast', await J(pg, "!!FFF_GW.castOk"))
        ok('chars', await J(pg, "['gw_hand','gw_chan','gw_port','gw_tsuge'].every(function(i){return !!ENGINE.chars()[i]&&!!IMG[i+'_map']&&!!IMG[i+'_walk']&&!!IMG[i+'_fig']})"))
        ok('cards', await J(pg, "['gw_cuff','gw_thread','gw_crate','gw_door','gw_chant','gw_mend'].every(function(i){return !!ENGINE.cards()[i]})"))
        ok('tsuge_lt', await J(pg, "FFF_HPC.role('gw_tsuge',3,{})==='lt'"))
        ok('tsuge_pt', await J(pg, "ptPaintUrl('gw_tsuge','neutral')"), await J(pg, "ptPaintUrl('gw_tsuge','neutral')"))
        await J(pg, "FFF_GW.go('chamb',[640,760,3])"); await at_room(pg, 'chamb'); await drain(pg, 10)
        await J(pg, "fight(['gw_tsuge','gw_port','gw_chan'],false,{dg:'c2',dgk:'gwtest',dgks:['gwtest'],dgm:W.inside.id})")
        okb = await until(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.grp&&FFF_UI.ST.b.grp.length===3)", 60, False)
        ok('fight_open', okb); await pg.wait_for_timeout(2500)
        ok('hp_trio_lt', await J(pg, "FFF_UI.ST.b.grp.map(function(s){return s.max}).join(',')"), await J(pg, "FFF_UI.ST.b.grp.map(function(s){return s.max}).join(',')"))
        await shot(pg, 'p3_battle_tsuge_trio')
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
