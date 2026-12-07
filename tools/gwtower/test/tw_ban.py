"""P4a: Ban at the lift gate. Auto-talk on arrival, CH2BAN fight with the plan HP (Normal 60), win -> reveal + gate open, lift -> roof. 0 errors."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
CLEAR = "(function(){var g=FFF_GW.G();g.down=g.down||{};Object.keys(FFF_GW.MEN).forEach(function(k){FFF_GW.MEN[k].forEach(function(gp,gi){gp.ids.forEach(function(id,i){g.down['gw_'+k+'_'+gi+'_'+i]=1})})});['cardA','freight','cardB','gauge','express'].forEach(function(k){g.keys[k]=1});save();return 1})()"
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST); await J(pg, CLEAR)
        hp = await J(pg, "FFF_GW.BAN_HP"); ok("hp_table", hp == {"weak":40,"normal":60,"strong":72,"max":84}, str(hp))
        await J(pg, "FFF_GW.go('elev',[500,820,3])"); await until(pg, "c2Room()==='gwelev'&&!W.fading", 40, False)
        ok('ban_up', await until(pg, "!!(W.c2n&&W.c2n.gwBan)", 20, False))
        await pg.wait_for_timeout(1500); await shot(pg, 'p4_ban_gate')
        # play the scene lines (no battle autowin yet)
        for i in range(60):
            if await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.s&&FFF_UI.ST.b.s[1])"): break
            await drain(pg, 2, win=False); await pg.wait_for_timeout(250)
        hp = await J(pg, "FFF_UI.ST.b&&FFF_UI.ST.b.s[1]&&FFF_UI.ST.b.s[1].max"); ok('ban_hp_60', hp == 60, hp)
        await pg.wait_for_timeout(1500); await shot(pg, 'p4_ban_battle')
        await drain(pg, 80); await until(pg, "!!c2S().e.banRe&&!W.dlg&&!W.cut", 60)
        await drain(pg, 30)
        ok('ban_won', await J(pg, "!!c2S().e.banRe&&!!c2S().e.kgRevealed"))
        lines = await J(pg, "(window.__lines||[]).join('\\n')")
        ok('ending_lines', "I\u2019m doing it right now" in lines and 'Would you do it again?' in lines)
        ok('reveal_name', await J(pg, "NM.c2_boss") == 'Kager\u014d')
        await put(pg, 500, 330); await act(pg, 'gw_d_elev_lift'); await drain(pg, 6, win=False)
        ok('lift_roof', await until(pg, "c2Room()==='roof'", 40, False), await J(pg, "c2Room()"))
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
