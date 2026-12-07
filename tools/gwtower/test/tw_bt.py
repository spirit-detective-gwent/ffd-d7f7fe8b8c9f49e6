"""P4b: the Tower's painted battle stages (office floor / lift gate / roof), the lobby solos in view, Kagero's added roof lines, live fights on each stage. 0 errors."""
import asyncio, os, sys, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
STILL = "(function(k){var c=FFF_C2BT.still(k);return c?c.toDataURL('image/jpeg',0.8):null})"
async def save_still(pg, k, name):
    d = await J(pg, STILL + "('%s')" % k)
    if d: (OUTD / name).write_bytes(base64.b64decode(d.split(',', 1)[1]))
    return bool(d)
async def battle_up(pg, n=80):
    for i in range(n):
        if await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.s&&FFF_UI.ST.b.s[1])"): return True
        await drain(pg, 2, win=False); await pg.wait_for_timeout(250)
    return False
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        await J(pg, ST)
        ok('keys', await J(pg, "['c2_gw_tower','c2_gw_gate','c2_gw_roof'].every(function(k){return FFF_C2BT.has(k)})"))
        for k in ('tower', 'gate', 'roof'): ok('still:' + k, await save_still(pg, 'c2_gw_' + k, 'p4_stage_%s.jpg' % k))
        ok('route:floor', await J(pg, "FFF_C2BT.room({ctx:{dgm:'c2_gw_teth',dg:'c2'}})") == 'c2_gw_tower')
        ok('route:ban', await J(pg, "FFF_C2BT.room({ctx:{c2ban:1,gwBan:1,dgm:'c2_gw_elev'}})") == 'c2_gw_gate')
        ok('route:roof', await J(pg, "FFF_C2BT.room({ctx:{c2boss:1,c2lm:'roof'}})") == 'c2_gw_roof')
        ok('route:town_untouched', await J(pg, "FFF_C2BT.room({ctx:{c2fac:1}})") == 'c2_street')
        rl = await J(pg, "c2RoofLines().map(function(l){return l[1]}).join('\\n')")
        ok('roof_lines', 'Thirty-six' in rl and 'shovel' in rl and 'Think what a wide one passes' in rl and 'Did you think I worked alone' in rl, '')
        # the lobby solos are in the entry camera's view
        await J(pg, "FFF_GW.go('lob',[640,820,3])"); await at_room(pg, 'lob'); await until(pg, "!W.dlg&&!W.cut", 30); await pg.wait_for_timeout(1200)
        vis = await J(pg, "Array.prototype.slice.call(document.querySelectorAll('.gwfoe')).filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight}).length")
        ok('lobby_men_visible', vis == 2, vis); await shot(pg, 'p4_lobby_men')
        # a live floor fight on the office stage
        await J(pg, "(function(){var f=W.dgF.filter(function(o){return o.team==='gw_lob_0'})[0];W.ryo.x=f.s.x;W.ryo.y=f.s.y+20;place(W.ryo,0);return 1})()")
        ok('floor_fight', await battle_up(pg, 40))
        ok('floor_stage', await J(pg, "FFF_C2BT.room(FFF_UI.ST.b)") == 'c2_gw_tower', await J(pg, "FFF_C2BT.room(FFF_UI.ST.b)"))
        await pg.wait_for_timeout(1500); await shot(pg, 'p4_battle_floor'); await drain(pg, 80); await until(pg, "!W.dlg&&!W.cut", 30)
        # Ban on the gate stage
        await J(pg, "(function(){var g=FFF_GW.G();['cardA','freight','cardB','gauge','express'].forEach(function(k){g.keys[k]=1});save();return 1})()")
        await J(pg, "FFF_GW.go('elev',[500,820,3])"); await until(pg, "c2Room()==='gwelev'&&!W.fading", 40, False)
        ok('ban_fight', await battle_up(pg))
        ok('ban_stage', await J(pg, "FFF_C2BT.room(FFF_UI.ST.b)") == 'c2_gw_gate')
        await pg.wait_for_timeout(1500); await shot(pg, 'p4_battle_ban')
        for i in range(40):
            if await J(pg, "!!c2S().e.banRe&&!!c2S().e.kgRevealed&&!W.dlg&&!W.cut&&!(FFF_UI.ST&&FFF_UI.ST.b)"): break
            await drain(pg, 10); await pg.wait_for_timeout(300)
        ok('ban_won', await J(pg, "!!c2S().e.banRe&&!!c2S().e.kgRevealed"), await J(pg, "JSON.stringify({re:!!c2S().e.banRe,dlg:!!W.dlg,cut:!!W.cut,b:!!(FFF_UI.ST&&FFF_UI.ST.b),rm:c2Room()})"))
        # Kagero on the roof stage
        await lift(pg)
        for i in range(40):  # the lift ride is three lines now (the heal)
            if await J(pg, "c2Room()==='roof'"): break
            await drain(pg, 1, win=False); await pg.wait_for_timeout(200)
        ok('lift_roof', await until(pg, "c2Room()==='roof'", 80, True), await J(pg, "JSON.stringify({rm:c2Room(),dlg:!!W.dlg,cut:!!W.cut,fade:!!W.fading,ev:(FFF_UI.ST.events||[]).filter(function(x){return /gw:/.test(x)}).slice(-8)})"))
        ok('kg_fight', await battle_up(pg, 120))
        ok('kg_stage', await J(pg, "FFF_C2BT.room(FFF_UI.ST.b)") == 'c2_gw_roof', await J(pg, "FFF_C2BT.room(FFF_UI.ST.b)"))
        hp = await J(pg, "FFF_UI.ST.b.s[1].max"); ok('kg_hp_74', hp == 74, hp)
        lines = await J(pg, "(window.__lines||[]).join('\\n')"); ok('kg_lines_played', 'shovel' in lines and 'Thirty-six' in lines)
        await pg.wait_for_timeout(1500); await shot(pg, 'p4_battle_roof')
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
