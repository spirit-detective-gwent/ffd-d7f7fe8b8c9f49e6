"""P4c: the finale. Kagero falls -> the Tower roofOut (crack to a hairline, not closed; no ash; fate open), the rank slip, CHAPTER TWO Complete,
then the gym epilogue (iron strongbox, key on Genji's neck) and the placeholder wrap card (no Chapter Three link). 0 errors."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
async def lines(pg): return await J(pg, "(window.__lines||[]).join('\\n')")
async def until_line(pg, s, n=200, win=True):
    for i in range(n):
        if s in await lines(pg): return True
        await drain(pg, 1, win=win); await pg.wait_for_timeout(150)
    return False
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST)
        await J(pg, "(function(){var e=c2S().e,g=FFF_GW.G();e.banRe=1;e.kgRevealed=1;['cardA','freight','cardB','gauge','express'].forEach(function(k){g.keys[k]=1});try{CH2BAN.kgSync()}catch(x){};save();return 1})()")
        out = await J(pg, "FFF_GW.towerOut().map(function(l){return l[1]}).join('\\n')")
        ok('out_hairline', 'hairline' in out and 'doesn\u2019t close' in out)
        ok('out_table', 'Only the table can' in out and 'deeper ones' in out)
        ok('out_no_ash', 'ash' not in out.lower().replace('flash', ''), '')
        ok('out_slip', 'R 36. Table of 40: lowest seat, H (41). Tide-Gate.' in out)
        await J(pg, "FFF_GW.go('elev',[500,820,3])"); await until(pg, "c2Room()==='gwelev'&&!W.fading", 40, False); await until(pg, "!W.dlg&&!W.cut", 20)
        await put(pg, 500, 330); await act(pg, 'gw_d_elev_lift')
        for i in range(40):  # the lift ride is three lines now (the heal)
            if await J(pg, "c2Room()==='roof'"): break
            await drain(pg, 1, win=False); await pg.wait_for_timeout(200)
        ok('lift_roof', await until(pg, "c2Room()==='roof'", 40, False))
        ok('slip_line', await until_line(pg, 'Table of 40', 400))
        for i in range(80):
            if await J(pg, "/Table of 40/.test((document.getElementById('wdlg')||{}).textContent||'')"): break
            await drain(pg, 1); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(1200); await shot(pg, 'p4_final_slip')
        ok('ch2done', await until(pg, "(function(){if(!c2S().e.ch2done){return false}return true})()", 60) or (await drain(pg, 40, win=False) or True) and await J(pg, "!!c2S().e.ch2done"))
        fin = await lines(pg)
        ok('played_out', 'Only the table can' in fin and 'Just\u2026 next' in fin and 'hairline' in fin)
        ok('epi_line', await until_line(pg, 'Nobody uses these again', 200, False))
        for i in range(60):
            if await J(pg, "/Nobody uses/.test((document.getElementById('wdlg')||{}).textContent||'')"): break
            await drain(pg, 1, win=False); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(1200); ok('box_prop', await J(pg, "!!document.getElementById('gwBox')")); await shot(pg, 'p4_final_strongbox')
        ok('epi_gym', await J(pg, "c2Room()") == 'gym', await J(pg, "c2Room()"))
        for i in range(60):
            if await J(pg, "!!FFF_GW.G().epi&&!W.dlg&&!W.cut"): break
            await drain(pg, 1, win=False); await pg.wait_for_timeout(200)
        ok('wrap_banner', await until(pg, "/To be continued/.test((document.getElementById('wquest')||{}).textContent||'')", 20, False)); await pg.wait_for_timeout(400); await shot(pg, 'p4_final_wrap')
        ok('wrap_no_ch3', not await J(pg, "/Chapter Three/.test((document.getElementById('wquest')||{}).textContent||'')"))
        ok('seeds', await J(pg, "!!c2S().e.gwSlip&&!!FFF_GW.G().epi&&!!SAVE.ch2"))
        ok('free_move', await J(pg, "!W.dlg&&!W.cut"))
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
