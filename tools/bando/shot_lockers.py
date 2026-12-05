#!/workspace/pwenv/bin/python3
"""bando-run: Ch1 Storehouse Locker Corridor kit check in the real game (headless 390x844). usage: shot_lockers.py <worktree> <outdir> [port]
Writes lockers_clear.png (Ryo out of the way), lockers_zoom.png (kit area, 3x), kit_walk.png / kit_open.png (real wkitBegin reach), prints checks."""
import asyncio, sys, json, os, socket
from pathlib import Path
OUT = Path(sys.argv.pop(2)); OUT.mkdir(parents=True, exist_ok=True)
if len(sys.argv) < 3:
    s = socket.socket(); s.bind(('127.0.0.1', 0)); sys.argv.append(str(s.getsockname()[1])); s.close()
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
async def go(pg, k, at=None):
    await ev(pg, "W.fading=false; fldGo('%s'%s); 1" % (k, (', ' + json.dumps(at)) if at else ''))
    await pg.wait_for_timeout(900); await skipall(pg, 6); await ev(pg, CLR); await ev(pg, "W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; 1")
async def put(pg, x, y):
    await ev(pg, "(function(){ var p=lw(FLDG.lockers,[%s,%s]); W.path=[]; W.ryo.x=p[0]; W.ryo.y=p[1]; place(W.ryo,0); resetTrail&&resetTrail(p[0],p[1],0); if(typeof follow==='function') follow(); if(typeof camera==='function') camera(true); return 1})()" % (x, y))
    await pg.wait_for_timeout(700)
async def main():
    h = serve(root, PORT); fails = []
    def chk(n, c, extra=''):
        print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(extra)[:260]) if extra else ''), flush=True)
        if not c: fails.append(n)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        await ev(pg, "fldEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 8); await ev(pg, CLR)
        await ev(pg, "var S=fldS(); S.e.entry=1; S.f.fbay0=1; S.f.fbay1=1; S.e.surprise=1; save(); 1")
        await go(pg, 'lockers', [700, 650, 3])
        d = await ev(pg, "wkitDefNow()")
        print('def', json.dumps(d))
        geo = await ev(pg, """(function(){ var R=FLDG.lockers, D=wkitDefNow(), E=R.doors.gE.r, K=D.kit;
          var onDoor=Object.keys(R.doors).some(function(k){var r=R.doors[k].r; return K[0]>=r[0]-40&&K[0]<=r[2]+40&&K[1]>=r[1]-60&&K[1]<=r[3]+10;});
          var onBlock=(R.block||[]).some(function(r){return K[0]>=r[0]&&K[0]<=r[2]&&K[1]>=r[1]&&K[1]<=r[3];});
          var st=lw(R,D.stand), ok=okAt(st[0],st[1]); var from=lw(R,[571,828]); var path=findPath(from[0],from[1],st[0],st[1]);
          return {face:D.face, kit:K, stand:D.stand, onDoor:onDoor, onBlock:onBlock, standOk:ok, pathN:path&&path.length}; })()""")
        chk('K1 kit is a back-wall cabinet on the top wall, not near any door or locker block', geo and geo['face'] == 'back' and not geo['onDoor'] and not geo['onBlock'] and geo['kit'][1] < 150, geo)
        chk('K2 the stand spot is walkable and reachable from the south door', geo and geo['standOk'] and geo['pathN'], geo)
        await put(pg, 700, 560)
        await pg.screenshot(path=str(OUT / 'lockers_clear.png'))
        from PIL import Image
        im = Image.open(OUT / 'lockers_clear.png'); im.crop((0, 170, 390, 330)).resize((1170, 480), Image.LANCZOS).save(OUT / 'lockers_zoom.png')
        # real interaction from the south door: calm the room (roamers interrupt the walk), stock this kit so the heal plays, then wkitBegin
        await ev(pg, "(function(){ try{ raceCalmRoom('lockers') }catch(e){} (W.dgF||[]).forEach(function(f){ try{ f.s.el.remove() }catch(e){} }); W.dgF=[]; var L=supLay(); L.sf_lockers=L.sf_lockers||'gauze'; delete wkitMap()['sf_lockers']; save(); W.tagSig=''; if(typeof tagsBuild==='function') tagsBuild(); return 1 })()")
        await put(pg, 571, 700); await pg.wait_for_timeout(400)
        await ev(pg, "GL.syncT=-9999; GL.force=3; 1"); await pg.wait_for_timeout(700)
        gl = await ev(pg, "(function(){ var o=[]; for(var i=0;i<GL.n;i++) o.push([GL.key[i], Math.round(GL.x[i]), Math.round(GL.y[i]), GL.vis[i]]); return {give:wkitGive('sf_lockers'), glints:o} })()")
        print('glint', gl)
        chk('K2b the stocked kit carries the standard kit glint at the cabinet', gl and any(g[0] == 'kit:sf_lockers' for g in gl['glints']), gl)
        await pg.screenshot(path=str(OUT / 'lockers_glint.png'))
        await ev(pg, "GL.force=-1; 1")
        await ev(pg, "window.__wk=[]; (function(){ if(!window.__evw){ var e0=ev; ev=function(t){ if(/wkit|heal|kit/.test(String(t))) window.__wk.push(String(t)); return e0.apply(this, arguments) }; window.__evw=1 } })(); root.FFF_FAST_KIT=0; wkitBegin(false); 1")
        t0 = 0; shot_open = False
        for i in range(60):
            await pg.wait_for_timeout(150); t0 += 150
            ph = await ev(pg, "W.kit&&W.kit.phase")
            if ph == 'anim' and not shot_open:
                await pg.wait_for_timeout(450); await pg.screenshot(path=str(OUT / 'kit_open.png')); shot_open = True
            if shot_open and ph != 'anim':
                await pg.wait_for_timeout(250); await pg.screenshot(path=str(OUT / 'kit_heal.png')); break
        arr = await ev(pg, "[Math.round(W.ryo.x), Math.round(W.ryo.y), lw(FLDG.lockers,[780,194])]")
        print('arrive', arr, 'evs', await ev(pg, "window.__wk"))
        chk('K3a Ryo walked from the south door to the stand spot and the reach animation started', shot_open, arr)
        for i in range(10):
            await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Close|OK|Got it|Take|Next|Nice)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(b.length)b[0].click()})()"); await pg.wait_for_timeout(300)
        st = await ev(pg, "({phase:W.kit&&W.kit.phase, ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)], inside:W.inside&&W.inside.id, looted:wkitLooted('sf_lockers')})")
        chk('K3b the reach finished, the kit is looted and nothing is stuck', st and st['inside'] == 'sf_lockers' and not st['phase'] and st['looted'], st)
        # the east door still works
        r = await ev(pg, "(function(){ W.dlg=false; var R=FLDG.lockers; var t=fldTags('sf_lockers', INT.sf_lockers)||[]; return t.map(function(x){return x.key+':'+x.lab}); })()")
        print('tags', r)
        chk('K4 no page errors', not errs, errs)
        await b.close()
    h.shutdown()
    print('RESULT', 'FAIL: ' + ', '.join(fails) if fails else 'PASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
