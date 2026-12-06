#!/workspace/pwenv/bin/python3
"""art-door (Erik t1457u): Ceramics west fire door <-> Art & Music west entrance, by WALKING and by TAPPING, both directions. argv: tree outdir"""
import sys, asyncio, os, json
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
TREE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
ST = "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),dlg:!!W.dlg,fade:!!W.fading,west:!!artS().e.westOpen})"
res = []
def chk(name, ok, info=''):
    res.append((name, bool(ok))); print(('PASS' if ok else 'FAIL'), name, info, flush=True)
async def st(pg):
    r = await J(pg, ST); return json.loads(r) if isinstance(r, str) else r
async def clear(pg):
    await skipall(pg, 3); await J(pg, HUSH); await J(pg, 'W.scr=0;(W.dgF||[]).forEach(function(f){f.stun=1e9;f.st="scan";f.wait=1e9});1')
async def wait_state(pg, pred, ms=9000):
    for i in range(ms // 300):
        await pg.wait_for_timeout(300); s = await st(pg)
        if pred(s): return s
        await clear(pg)
    return await st(pg)
async def into_clay(pg):
    await J(pg, "(function(){W.dlg=false;artGo('clay',libLand(ARTG.clay,'gW'));return 1})()"); await pg.wait_for_timeout(2500); await clear(pg)
async def center(pg, sel):
    return await pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", sel)
async def main():
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, TREE, mobile=True, dsf=2, errs=errs)
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await J(pg, "(function(){SAVE.ch1=0;SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=1;SAVE.mb.mb_art=1;save();return 1})()")
        await J(pg, "(function(){window.__E=[];var f=FFF_UI.ev;FFF_UI.ev=function(k){window.__E.push(String(k));return f.apply(this,arguments)};return 1})()")
        # 0. sealed from outside: the first time the door has no handle
        await J(pg, "(function(){W.ryo.x=3400;W.ryo.y=570;W.dlg=false;W.entArm=true;W.cool=0;return 1})()"); await pg.wait_for_timeout(1500)
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(1800); await pg.keyboard.up('ArrowRight'); await pg.wait_for_timeout(2000); await clear(pg)
        s = await st(pg); chk('0 sealed from outside: stays out, door shut', s['in'] is None and not s['west'], s)
        # 1. inside -> out by WALKING (opens it first time)
        await into_clay(pg)
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(700); await pg.keyboard.up('ArrowRight'); await pg.wait_for_timeout(300)
        await pg.keyboard.down('ArrowLeft'); await pg.wait_for_timeout(2600); await pg.keyboard.up('ArrowLeft')
        s = await wait_state(pg, lambda s: s['in'] is None)
        chk('1 walk in Ceramics -> out the west door', s['in'] is None and s['west'] and abs(s['x'] - 3390) < 60 and abs(s['y'] - 570) < 60, s)
        await pg.wait_for_timeout(800); await clear(pg)
        await pg.screenshot(path=f'{OUT}/arts_door_exit_outside.png')
        # 2. outside -> in by WALKING
        await J(pg, "(function(){W.entArm=true;return 1})()")
        await pg.wait_for_timeout(1500)
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(2500); await pg.keyboard.up('ArrowRight')
        s = await wait_state(pg, lambda s: s['in'] == 'am_clay')
        chk('2 walk outside -> in to Ceramics', s['in'] == 'am_clay', s)
        await pg.wait_for_timeout(800); await clear(pg)
        # no stuck spot: walk away from the door and back
        await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(900); await pg.keyboard.up('ArrowRight')
        s2 = await st(pg); chk('2b not stuck after entering (moves right)', s2['x'] > s['x'] + 40, (s['x'], s2['x']))
        # 3. inside -> out by TAPPING the door
        await J(pg, "(function(){W.cool=0;W.ryo.x=200;W.ryo.y=423;place(W.ryo);W.path=[];return 1})()"); await pg.wait_for_timeout(1500); await clear(pg)
        c = await center(pg, '.awdoor'); chk('3a door element on screen', c is not None and 0 < c[0] < 390, c)
        if c:
            await pg.touchscreen.tap(*c)
        s = await wait_state(pg, lambda s: s['in'] is None, 12000)
        chk('3 tap the Ceramics door -> out', s['in'] is None and abs(s['x'] - 3390) < 60, s)
        await pg.wait_for_timeout(3500); await clear(pg)
        # 4. outside -> in by TAPPING the new fire door
        pos = await pg.evaluate("()=>{var e=document.querySelector('canvas.wexdoor');if(!e)return null;var r=e.getBoundingClientRect();return [r.x+r.width*0.5,r.y+r.height*0.5,r.width,r.height]}")
        chk('4a exterior fire door canvas on screen (we are outside)', pos is not None and pos[2] > 10, pos)
        await J(pg, "(function(){W.entArm=true;W.cool=0;return 1})()")
        if pos: await pg.touchscreen.tap(pos[0], pos[1])
        s = await wait_state(pg, lambda s: s['in'] == 'am_clay', 14000)
        chk('4 tap the outside fire door -> in to Ceramics', s['in'] == 'am_clay', s)
        if s['in'] != 'am_clay': print('   DBG', await J(pg, "JSON.stringify({goal:W.goal,arr:W.arrive&&W.arrive.id,path:W.path&&W.path.length,arm:W.entArm,cool:W.cool,E:window.__E.slice(-12),ent:entOf('artwing_w').at})"))
        await pg.wait_for_timeout(800); await clear(pg)
        await pg.screenshot(path=f'{OUT}/arts_door_roundtrip_inside.png')
        chk('5 0 page/console errors', not errs, errs[:3])
        print('RESULT %d/%d' % (sum(1 for r in res if r[1]), len(res))); await b.close()
asyncio.run(main())
