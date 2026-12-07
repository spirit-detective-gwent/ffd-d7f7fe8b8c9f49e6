"""P3 patrols: 24 men / 14 groups (max 3), every room spawns its table on walkable floor, a touch fight takes exactly its team at level 9,
beaten men stay beaten, Tsuge's group gives the express key. 0 console errors."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
WANT = {'lob': 2, 'sec': 2, 'mail': 3, 'dock': 3, 'ledg': 3, 'assay': 2, 'brk': 0, 'teth': 3, 'gal': 2, 'trade': 1, 'chamb': 3, 'meet': 0}
async def touch(pg, team):
    await J(pg, "window.__ctxs=[]")
    for i in range(80):
        p = await J(pg, "(function(){var f=W.dgF.filter(function(q){return q.team==='%s'})[0];return f?[f.s.x,f.s.y]:null})()" % team)
        if not p: break
        await put(pg, p[0] + 10, p[1] + 6); await pg.wait_for_timeout(200)
        if await J(pg, "!!W.dgFight||!!(window.__ctxs&&window.__ctxs.length)"): break
    c = await J(pg, "window.__ctxs&&window.__ctxs[0]")
    await drain(pg, 40); await pg.wait_for_timeout(600); await drain(pg, 20)
    return c
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST)
        t = await J(pg, "FFF_GW.menTotal()"); ok('total_24_14', t == {'men': 24, 'groups': 14}, t)
        ok('max3', await J(pg, "Object.keys(FFF_GW.MEN).every(function(k){return FFF_GW.MEN[k].every(function(g){return g.ids.length<=3})})"))
        mix = await J(pg, "(function(){var n={};Object.keys(FFF_GW.MEN).forEach(function(k){FFF_GW.MEN[k].forEach(function(g){g.ids.forEach(function(i){n[i]=(n[i]||0)+1})})});return n})()")
        ok('mix_9_8_6_1', mix == {'gw_hand': 9, 'gw_chan': 8, 'gw_port': 6, 'gw_tsuge': 1}, mix)
        shots = {'lob': (640, 700), 'teth': (640, 760), 'chamb': (640, 760)}
        for k, n in WANT.items():
            await J(pg, "FFF_GW.go('%s',[%d,%d,3])" % (k, 500 if k not in ('teth', 'chamb', 'lob', 'ledg', 'dock') else 640, 820)); await at_room(pg, k); await until(pg, "!W.dlg&&!W.cut", 30)
            got = await J(pg, "W.dgF.filter(function(f){return /^gw_/.test(f.key)}).length"); ok('spawn:' + k, got == n, got)
            if n: ok('walkable:' + k, await J(pg, "W.dgF.every(function(f){return okAt(f.s.x,f.s.y)})"))
            if n: ok('lv9:' + k, await J(pg, "W.dgF.every(function(f){return f.lv===9})"))
            if k in shots:
                await put(pg, *shots[k]); await pg.wait_for_timeout(900); await shot(pg, 'p3_patrol_' + k)
        # touch fights: the lobby solo (alone), the Tether trio (exactly 3), then Tsuge's trio -> express key
        await J(pg, "FFF_GW.go('lob',[640,820,3])"); await at_room(pg, 'lob'); await until(pg, "!W.dlg&&!W.cut", 30)
        c = await touch(pg, 'gw_lob_0'); ok('fight:lob_solo', c and c['grp'] == ['gw_hand'], c and c['grp'])
        ok('down:lob_0', await J(pg, "!!FFF_GW.G().down['gw_lob_0_0']"))
        await J(pg, "FFF_GW.go('sec',[860,470,1])"); await at_room(pg, 'sec'); await J(pg, "FFF_GW.go('lob',[140,470,2])"); await at_room(pg, 'lob')
        ok('stays_down', await J(pg, "W.dgF.filter(function(f){return /^gw_/.test(f.key)}).length") == 1)
        await J(pg, "FFF_GW.go('teth',[640,820,3])"); await at_room(pg, 'teth'); await until(pg, "!W.dlg&&!W.cut", 30)
        c = await touch(pg, 'gw_teth_0'); ok('fight:teth_trio', c and len(c['grp']) == 3 and sorted(c['grp']) == sorted(['gw_chan', 'gw_chan', 'gw_hand']), c and c['grp'])
        ok('clear:teth', await J(pg, "FFF_GW.menLeft('teth')") == 0)
        await J(pg, "FFF_GW.go('chamb',[640,820,3])"); await at_room(pg, 'chamb'); await drain(pg, 20); await until(pg, "!W.dlg&&!W.cut", 30)
        ok('keeper_lines', await J(pg, "(window.__lines||[]).some(function(l){return /gw_tsuge: Tsuge\\. I keep this room/.test(l)})"))
        c = await touch(pg, 'gw_chamb_0'); ok('fight:keeper_trio', c and c['grp'] == ['gw_tsuge', 'gw_port', 'gw_chan'], c and c['grp'])
        await until(pg, "!!FFF_GW.G().keys.express", 60); ok('key:express', await J(pg, "!!FFF_GW.G().keys.express"))
        ok('elev_opens', await door(pg, 'chamb', 'elev', 'elev'))
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
