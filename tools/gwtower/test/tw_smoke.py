"""Phase 1 smoke: boot, the tower door after the Fifth Line (Ban in the window), the Lobby and rooms 2-4, every door, every look, 0 console errors."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        ok('ready', await J(pg, "!!(window.FFF_GW&&FFF_GW.installed)&&!root.__GW_ERR"), await J(pg, "String(root.__GW_ERR||'')"))
        await J(pg, ST); d = await J(pg, "c2DoorOf('roof').at")
        await J(pg, "c2Go('town',[%d,%d,3])" % (d[0], d[1] + 60)); await pg.wait_for_timeout(1500); await drain(pg, 6)
        ok('town:door_lab', await J(pg, "(INT.c2_town.spots.filter(function(s){return s.id==='lk_tower'})[0]||{}).lab()") == 'Enter')
        ok('town:no_door_ban', not await J(pg, "!!(W.c2n&&W.c2n.ban&&W.c2n.ban.el&&W.c2n.ban.el.isConnected)"))
        await put(pg, d[0], d[1] + 20); await act(pg, 'lk_tower')
        for i in range(12):
            if await J(pg, "!!document.getElementById('gwInset')"): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(500); ok('town:window', await J(pg, "!!document.getElementById('gwInset')")); await shot(pg, 'p1_town_window')
        ok('lobby', await at_room(pg, 'lob'), await J(pg, "c2Room()"))
        ok('lobby:canvas', await J(pg, "!!document.getElementById('gwRoom')"))
        await until(pg, "!W.dlg&&!W.cut", 40); await put(pg, 640, 700); await pg.wait_for_timeout(500); await shot(pg, 'p1_lobby')
        for lk in ['board', 'crack']: await act(pg, 'gw_l_lob_' + lk); await drain(pg, 10)
        ok('lobby:looks', await J(pg, "Object.keys(FFF_GW.G().look).length") >= 2)
        await act(pg, 'gw_d_lob_lift'); await drain(pg, 10); await act(pg, 'gw_d_lob_stair'); await drain(pg, 10)
        ok('lobby:stair_locked', await J(pg, "c2Room()") == 'gwlob')
        ok('sec', await door(pg, 'lob', 'sec', 'sec')); await put(pg, 500, 640); await pg.wait_for_timeout(400); await shot(pg, 'p1_security')
        for lk in ['tapes', 'screens']: await act(pg, 'gw_l_sec_' + lk); await drain(pg, 10)
        ok('sec->lob', await door(pg, 'sec', 'lob', 'lob'))
        ok('mail', await door(pg, 'lob', 'mail', 'mail')); await put(pg, 500, 700); await pg.wait_for_timeout(400); await shot(pg, 'p1_mail')
        for lk in ['receipts', 'holes']: await act(pg, 'gw_l_mail_' + lk); await drain(pg, 10)
        ok('dock', await door(pg, 'mail', 'dock', 'dock')); await put(pg, 640, 780); await pg.wait_for_timeout(400); await shot(pg, 'p1_dock')
        for lk in ['manifest', 'blanks']: await act(pg, 'gw_l_dock_' + lk); await drain(pg, 10)
        await act(pg, 'gw_d_dock_freight'); await drain(pg, 10); ok('dock:freight_locked', await J(pg, "c2Room()") == 'gwdock')
        ok('dock->mail', await door(pg, 'dock', 'mail', 'mail')); ok('mail->lob', await door(pg, 'mail', 'lob', 'lob'))
        # walk (pathing) in the lobby: from the south to the east door
        n = await J(pg, "WORLD_API.walkToX(1150,470)"); await pg.wait_for_timeout(5000)
        ok('lobby:walk', await J(pg, "Math.hypot(W.ryo.x-1150,W.ryo.y-470)<60"), await J(pg, "[W.ryo.x|0,W.ryo.y|0]"))
        await put(pg, 640, 820); await act(pg, 'exit'); await until(pg, "c2Room()==='town'&&!W.fading", 30); await pg.wait_for_timeout(800)
        ok('out:town', await J(pg, "c2Room()") == 'town'); ok('out:canvas_freed', not await J(pg, "!!document.getElementById('gwRoom')"))
        L('EVS', await J(pg, "(window.__gwev||[]).slice(-20)"))
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
