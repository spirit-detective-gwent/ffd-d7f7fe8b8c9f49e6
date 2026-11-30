"""sun1-faculty: build screenshots (each room, each enemy moment, the clue, the pickup, the kit) -> /workspace/sun1/shots/faculty/build/"""
import asyncio, json, sys
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
OUT = '/workspace/sun1/shots/faculty/build/'
STUN = "(W.dgF||[]).forEach(function(f){f.stun=99});1"
async def shot(pg, n, wait=250):
    await pg.wait_for_timeout(wait); await pg.screenshot(path=OUT + n); print('shot', n, flush=True)
async def go(pg, k, at=None, freeze=True):
    await ev(pg, HUSH); await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(300)
    await J(pg, "FFF_SR.go('%s'%s);1" % (k, (',' + json.dumps(at)) if at else '')); await pg.wait_for_timeout(200)
    if freeze: await J(pg, STUN)
async def main():
    ROOT = '/workspace/fff-testenv/live'; port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await load_state(pg, ['mb_lib'])
        # rooms (two framings for the wide ones)
        for k, frames in {'staff': [(420, 640, 3), (1100, 640, 3), (773, 300, 0)], 'prin': [(560, 420, 2)], 'ent': [(330, 330, 1), (850, 330, 2)], 'print': [(330, 330, 1), (560, 330, 2)]}.items():
            await go(pg, k); await pg.wait_for_timeout(1200); await J(pg, STUN); await ev(pg, HUSH)
            for i, (x, y, d) in enumerate(frames):
                await put(pg, x, y, d); await shot(pg, 'room_%s_%d.png' % (k, i + 1))
        # moment 1: the ring, walking in from Staff Walk (west door)
        await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(500)
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0];W.ryo.y=e.out[1];place(W.ryo,0);camera(true);entUse(e);return 1})()")
        for _ in range(12):
            await pg.wait_for_timeout(300)
            if await J(pg, "(root.__ring=root.__ring||0, !!(W.inside&&W.inside.id==='sr_ent'))"): break
        await shot(pg, 'moment_ring_enter.png', 1500)
        # moment 2: the locker rummager, back turned (Staff Entrance)
        await J(pg, STUN); await put(pg, 300, 420, 0); await shot(pg, 'moment_rummager_backturned.png')
        await J(pg, "W.dgF.forEach(function(f){f.stun=0});1"); await put(pg, 420, 380, 3); await shot(pg, 'moment_rummager_notices.png', 900)
        # moment 3: the two desk patrols (Staff Room), then the box while chased
        await go(pg, 'staff', None, False); await J(pg, "W.cool=99;1"); await put(pg, 930, 320, 3)
        await shot(pg, 'moment_patrols_a.png', 600); await put(pg, 773, 700, 3); await shot(pg, 'moment_patrols_b.png', 1600)
        await put(pg, 930, 320, 3); await J(pg, "W.dgF[0].st='chase';W.dgF[0].stun=99;dgAct('sr_cbox');1"); await shot(pg, 'moment_box_blocked_chased.png', 300)
        # moment 4: the principal's-chair kid
        await go(pg, 'prin', None, False); await J(pg, "W.cool=99;1"); await shot(pg, 'moment_chair_kid_detention.png', 1250)
        await shot(pg, 'moment_chair_kid_up.png', 1500)
        # moment 5: the copier guy, back turned
        await go(pg, 'print'); await put(pg, 300, 330, 1); await shot(pg, 'moment_copier_backturned.png')
        # quest: the note in the box, the cabinet, the kit
        await go(pg, 'staff'); await J(pg, "W.dgF.forEach(function(f){f.st='walk';f.wait=1e9});W.dlg=false;1"); await put(pg, 930, 320, 3)
        await J(pg, "dgAct('sr_cbox');1"); await shot(pg, 'quest_box_note_1.png', 700)
        for i in range(2):
            await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&/Next/.test(e.textContent)})[0];if(b)b.click();else d.click();return 1})()"); await shot(pg, 'quest_box_note_%d.png' % (i + 2), 700)
        await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null})[0];if(b)b.click();return 1})()"); await shot(pg, 'quest_box_banner.png', 900)
        await go(pg, 'print'); await put(pg, 516, 432, 0); await shot(pg, 'quest_cabinet_handheld.png', 400)
        await J(pg, "dgAct('sr_pcab');1"); await shot(pg, 'quest_cabinet_pickup.png', 800)
        await go(pg, 'ent'); await put(pg, 918, 440, 3); await shot(pg, 'quest_kit_before.png')
        await J(pg, "dgAct('sr_kitS');1"); await shot(pg, 'quest_kit_taken.png', 500)
        print('errs', errs[:4]); await b.close()
asyncio.run(main())
