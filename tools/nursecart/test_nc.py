#!/workspace/pwenv/bin/python3
"""v6568-nursecart (Erik t903u): after the cabinet grab Ryo walks to the dressing cart, sets the supplies down, then the
first-wrap scene + lesson station start there. usage: test_nc.py <worktree> [port]"""
import sys
from nclib import *
EVS = "(function(){return (FFF_UI.ST.events||[]).filter(function(e){return /^world:(dress|nc|act|hs:station|wkit:anim|recipe)/.test(e)})})()"
NEXT = "(()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>/Next|^OK$/.test(e.textContent.trim())&&e.offsetParent);if(b){b.click();return 1}return 0})()"
async def fresh_lesson(pg):
    await ev(pg, CLR); await ev(pg, SETUP); await go_nurse(pg)
    await ev(pg, "(function(){FFF_UI.ST.events.length=0; return 1})()")
async def wait_for(pg, code, ms=9000, step=100):
    t = 0
    while t < ms:
        v = await ev(pg, code)
        if v and not (isinstance(v, dict) and v.get('__err')): return v
        await pg.wait_for_timeout(step); t += step
    return None
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        # 1. the real flow: cabinet tag -> reach -> walk -> set down -> scene -> station
        await fresh_lesson(pg)
        await ev(pg, "n9Cabinet()")
        w = await wait_for(pg, "W.ncCut ? [W.cut, W.dlg, !!document.querySelector('#wcinb.on'), Math.round(W.ryo.x), Math.round(W.ryo.y)] : null")
        ok('walk starts after the cabinet reach (cut + dialog lock + letterbox)', w and w[0] and w[1] and w[2], w)
        m = await ev(pg, MATS)
        ok('gauze and tape are in hand before the walk (1 + 1)', m == [1, 1], m)
        # taps during the walk do nothing
        await pg.touchscreen.tap(80, 640); await pg.wait_for_timeout(120); await pg.touchscreen.tap(330, 700)
        pth = await ev(pg, "[(W.path||[]).length, !!W.arrive, W.ncCut]")
        ok('taps during the walk are ignored (no path, no arrive)', pth[0] == 0 and not pth[1], pth)
        at = await wait_for(pg, "(FFF_UI.ST.events||[]).indexOf('world:nc:at')>=0 ? [Math.round(W.ryo.x), Math.round(W.ryo.y), W.ryo.dir] : null", 6000)
        cx = await ev(pg, "[HS_CART.at[0]+NC.dx, HS_CART.at[1]+NC.dy]")
        ok('Ryo arrives beside the cart, facing it', at and abs(at[0] - cx[0]) <= 1 and abs(at[1] - cx[1]) <= 1 and at[2] == 2, (at, cx))
        sup = await wait_for(pg, "document.getElementById('ncsup') ? 1 : null", 2000)
        ok('the gauze and tape appear on the cart when he sets them down', sup)
        sc = await wait_for(pg, "(function(){var d=document.getElementById('wdlg');return d&&d.offsetParent&&/Shiraishi rolls/.test(d.innerText)?1:null})()", 4000)
        e = await ev(pg, EVS)
        def idx(pat):
            for i, x in enumerate(e or []):
                if x.startswith(pat): return i
            return -1
        order = [idx('world:dress:cine'), idx('world:nc:walk'), idx('world:nc:at'), idx('world:nc:set'), idx('world:nc:done'), idx('world:act:')]
        ok('order: grab -> walk -> at cart -> set down -> done -> wrap animation', all(x >= 0 for x in order) and order == sorted(order), (order, e))
        ok('the first-wrap scene opens at the cart', sc)
        st = await ev(pg, "[W.cut, !!W.cutRun, !!(W.pan&&W.pan.nc), !!document.querySelector('#wcinb.on'), Math.round(W.ryo.x)]")
        ok('the cut lock, runner, camera drift and letterbox are released', not st[0] and not st[1] and not st[2] and not st[3], st)
        for i in range(8):
            if await ev(pg, "document.getElementById('hsst')?1:0"): break
            await ev(pg, NEXT); await pg.wait_for_timeout(700)
        hs = await wait_for(pg, "document.getElementById('hsst') ? [document.querySelector('#hsst .nt').textContent, Math.round(W.ryo.x), W.v630Lesson] : null", 4000)
        ok('the lesson station opens with Ryo still at the cart', hs and 'first one' in hs[0] and abs(hs[1] - cx[0]) <= 1 and hs[2] == 'dress', hs)
        ok('the supplies prop is cleared when the station opens', not await ev(pg, "!!document.getElementById('ncsup')"))
        # finish the lesson: one wrap
        await ev(pg, "(function(){root.FFF_HS_MG_FAST=1; document.querySelector('#hsst .cr').click(); return 1})()"); await pg.wait_for_timeout(500)
        await ev(pg, "(function(){var t=document.querySelector('#hsmg .tap'); if(t) t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return 1})()"); await pg.wait_for_timeout(900)
        await ev(pg, "(function(){var t=document.querySelector('#hsmg .tap'); if(t) t.click(); return 1})()"); await pg.wait_for_timeout(600)
        lr = await wait_for(pg, "SAVE.craft&&SAVE.craft.dress&&SAVE.sc.dress==='learned' ? [SAVE.heal.length, " + MATS + "] : null", 4000)
        ok('one wrap completes the lesson (learned, 1 dressing, mats spent)', lr and lr[0] == 1 and lr[1] == [0, 0], lr)
        await ev(pg, "(function(){root.FFF_HS_MG_FAST=0; var b=[...document.querySelectorAll('#wdlg button')].find(e=>e.textContent.trim()==='OK'); if(b) b.click(); return 1})()")
        for i in range(6): await ev(pg, NEXT); await pg.wait_for_timeout(500)
        # 2. leaving the room mid-walk: no softlock
        await fresh_lesson(pg)
        await ev(pg, "(function(){root.FFF_FAST_KIT=1; n9Cabinet(); root.FFF_FAST_KIT=0; return 1})()")
        await pg.wait_for_timeout(300)
        await ev(pg, "(function(){ W.scGen=(W.scGen|0)+1; intGo('hall'); return 1})()"); await pg.wait_for_timeout(1500)
        s2 = await ev(pg, "[W.cut, !!W.cutRun, W.ncCut, !!document.querySelector('#wcinb.on'), !!(W.pan&&W.pan.nc), SAVE.sc.dress, W.dlg]")
        ok('a scene reset / room change mid-walk releases the lock (no softlock)', not s2[0] and not s2[1] and not s2[2] and not s2[3] and not s2[4] and not s2[6], s2)
        # 2b. reload-style resume: state 'cine' -> the cart's Craft tag and the station still work
        await ev(pg, CLR); await go_nurse(pg)
        tg = await ev(pg, "tagDefs().some(function(t){return t&&t.act&&t.act.int==='dcart'})")
        ok('after an interrupted walk the cart Craft tag is there (state cine)', tg and s2[5] == 'cine', (tg, s2[5]))
        await ev(pg, "intAct('dcart')"); await pg.wait_for_timeout(400)
        ok('tapping the cart resumes the lesson station', await ev(pg, "!!document.getElementById('hsst')"))
        await ev(pg, "(function(){var o=document.getElementById('hsst'); if(o) o.remove(); W.dlg=false; return 1})()")
        # 3. watchdog: a stuck walk still finishes
        await fresh_lesson(pg)
        await ev(pg, "(function(){ NC._sp=NC.sp; NC.sp=1; root.FFF_FAST_KIT=1; n9Cabinet(); root.FFF_FAST_KIT=0; return 1})()")
        wd = await wait_for(pg, "(FFF_UI.ST.events||[]).indexOf('world:nc:done')>=0 ? [Math.round(W.ryo.x), (FFF_UI.ST.events||[]).indexOf('world:nc:watchdog')>=0] : null", 9000)
        await ev(pg, "(function(){NC.sp=NC._sp; return 1})()")
        ok('watchdog snaps him to the cart and the lesson continues', wd and wd[1] and abs(wd[0] - cx[0]) <= 1, wd)
        await wait_for(pg, "(function(){var d=document.getElementById('wdlg');return d&&d.offsetParent?1:null})()", 3000)
        for i in range(8):
            if await ev(pg, "document.getElementById('hsst')?1:0"): break
            await ev(pg, NEXT); await pg.wait_for_timeout(700)
        ok('watchdog path still reaches the station', await ev(pg, "!!document.getElementById('hsst')"))
        await ev(pg, "(function(){var o=document.getElementById('hsst'); if(o) o.remove(); W.dlg=false; return 1})()")
        # 4. FFF_NC_OFF keeps the old in-place start
        await fresh_lesson(pg)
        await ev(pg, "(function(){ root.FFF_NC_OFF=1; root.FFF_FAST_KIT=1; var x=W.ryo.x; n9Cabinet(); root.FFF_FAST_KIT=0; root.FFF_NC_OFF=0; return 1})()")
        await pg.wait_for_timeout(400)
        off = await ev(pg, "[(FFF_UI.ST.events||[]).indexOf('world:nc:walk'), (FFF_UI.ST.events||[]).indexOf('world:dress:cine')]")
        ok('FFF_NC_OFF=1 skips the walk', off[0] < 0 and off[1] >= 0, off)
        await ev(pg, CLR)
        # 5. static: no new loops, no buttons in the block
        src = (root / 'index.html').read_text()
        blk = src[src.index('@@FFF_NC_BEGIN'):src.index('@@FFF_NC_END')]
        ok('no new rAF / setInterval loops and no new buttons in the block', 'requestAnimationFrame' not in blk and 'setInterval' not in blk and '<button' not in blk)
        ok('no page errors', not errs, errs[:3])
        await b.close()
    h.shutdown()
    n = sum(1 for r in RES if r[0]); print(f'{n}/{len(RES)} PASS', flush=True); sys.exit(0 if n == len(RES) else 1)
asyncio.run(main())
