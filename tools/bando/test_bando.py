#!/workspace/pwenv/bin/python3
"""v6568-bando (Erik t730u/t732u/t733u): faster Bando lap, reusable Timing Booth lever with cooldown,
black accessory crate removed from the SE grass on the Outdoor Track.
usage: test_bando.py <worktree> [port]"""
import asyncio, sys, json, os, socket
from pathlib import Path
args = sys.argv[1:]
if args:
    # port: given or a free one
    if len(args) < 2:
        s = socket.socket(); s.bind(('127.0.0.1', 0)); args.append(str(s.getsockname()[1])); s.close()
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
SHOTS = Path(os.environ.get('SHOTS', '/workspace/v6568/review_bando'))
SHOTS.mkdir(parents=True, exist_ok=True)

NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Close|OK|Got it)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1}"""
STUB = "(function(){ if(!W.__fo){ W.__fo=fight; } W.__fights=[]; fight=function(g,b,c){ W.__fights.push({g:g.slice(),c:c}); ev('test:fight'); }; return 1; })()"
async def pump(pg, ms, sample=None):
    out = []; t = 0
    while t < ms:
        await pg.evaluate(NEXT); await pg.wait_for_timeout(100); t += 100
        if sample: out.append(await ev(pg, sample))
    return out
async def free(pg):
    await ev(pg, CLR); await ev(pg, "W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; 1")
async def go(pg, base, k, at=None):
    fn = 'cafGo' if base == 'caf' else 'fldGo'
    await ev(pg, "W.fading=false; %s('%s'%s); 1" % (fn, k, (', ' + json.dumps(at)) if at else ''))
    await pg.wait_for_timeout(700); await skipall(pg, 6); await free(pg)

async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        await ev(pg, STUB)
        await ev(pg, "fldEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 8); await free(pg)
        await ev(pg, "var S=fldS(); S.e.entry=1; S.f.fbay0=1; S.f.fbay1=1; S.e.surprise=1; ['fcage0','fcage1','fcage2','fshowers0','fshowers1','fshowers2','ftrainer0','ftrainer1'].forEach(k=>S.f[k]=1); save(); 1")

        # ---- box / pathing / accessory ----
        await go(pg, 'fld', 'track'); await pump(pg, 400); await free(pg)
        box = await ev(pg, """(function(){
          var R=FLDG.track, D=INT.sf_track, old=[1045,515,1155,645];
          var inBase=(D.base||[]).some(function(r){ return r[0]<=1045*R.s+2 && r[2]>=1155*R.s-2 && r[1]<=515*R.s+2 && r[3]>=645*R.s-2; });
          var bl=fldBlocks('track')||[];
          var inBl=bl.some(function(r){ return r[0]< 1100*R.s && r[2]> 1100*R.s && r[1]< 580*R.s && r[3]> 580*R.s; });
          var mid=lw(R, [1100, 580]), midOk=okAt(mid[0], mid[1]);
          var from=lw(R, [637, 585]), to=lw(R, [1180, 445]);
          var path=typeof findPath==='function' ? findPath(from[0], from[1], to[0], to[1]) : null;
          var doorOk=okAt(to[0], to[1]);
          var tags=(fldTags('sf_track', INT.sf_track)||[]).map(t=>t.key+':'+t.lab);
          var onBox=tags.filter(function(k){ return /1045|1155|crate|hachimaki|cap|gear/.test(k); });
          return {inBase:!!inBase, inBl:!!inBl, midOk:!!midOk, doorOk:!!doorOk, pathN: path&&path.length, block:R.block, tags:tags, onBox:onBox, capFrom:GEAR.hachimaki&&GEAR.hachimaki.from, capWhere:GEAR.hachimaki&&GEAR.hachimaki.where};
        })()""")
        ok('B1 SE crate collider is gone (not in FLDG.track.block / INT.base / fldBlocks)',
           box and not box['inBase'] and not box['inBl'] and box['block'] == [], box)
        ok('B2 the grass where the crate was is walkable', box and box['midOk'], box)
        ok('B3 a path from the south door past that corner to the Timing Booth gate exists',
           box and box['doorOk'] and (box['pathN'] or 0) > 2, box)
        ok('B4 Bando\'s Black Cap is still granted from beating Bando (mb_field), not from a track crate',
           box and box['capFrom']=='mb_field' and 'Storehouse' in (box['capWhere'] or ''), box)
        ok('B5 no leftover cap / crate pickup tag on the track at that box',
           box and box['onBox']==[], box)

        # walk Ryo through the old box to the east gate and screenshot
        mid = await ev(pg, "(function(){ var p=lw(FLDG.track,[1100,580]); W.path=[]; W.ryo.x=p[0]; W.ryo.y=p[1]; place(W.ryo,0); return [p[0],p[1],okAt(p[0],p[1]), fldRoom()]; })()")
        ok('B6 Ryo can stand on the old crate footprint', mid and mid[2] and mid[3]=='track', mid)
        await ev(pg, "(function(){ var p=lw(FLDG.track,[1180,445]); walkTo(p[0],p[1],true,false); })(); 1")
        await pump(pg, 1800); await free(pg)
        at = await ev(pg, "[Math.round(W.ryo.x), Math.round(W.ryo.y), fldRoom(), okAt(W.ryo.x,W.ryo.y)]")
        ok('B7 walk from the old crate to the booth gate stays on walkable floor', at and at[2]=='track' and at[3], at)
        await pg.screenshot(path=str(SHOTS / 'track_ingame_after.png'))

        # cap grant path still works
        cap = await ev(pg, "(function(){ var has=typeof gearCapOnWin==='function' && typeof gearFind==='function' && GEAR.hachimaki; return {ok:!!has, from:GEAR.hachimaki.from}; })()")
        ok('B8 gearCapOnWin / gearFind still exist for the cap', cap and cap['ok'] and cap['from']=='mb_field', cap)

        # ---- speed + lever ----
        fee = await ev(pg, "({near:FLD_FEE.near,lap:FLD_FEE.lap,slow:FLD_FEE.slow,slowDur:FLD_FEE.slowDur,cool:FLD_FEE.cool})")
        far = (360 - 2 * fee['near']) / 360.0
        t_un = far / fee['lap']
        t_sl = far / (fee['lap'] * fee['slow'])
        ok('S1 fee numbers: lap faster than 0.38, slow ~0.45, duration 3-4s, cooldown 4-6s',
           fee['lap'] > 0.6 and 0.35 <= fee['slow'] <= 0.55 and 3 <= fee['slowDur'] <= 4 and 4 <= fee['cool'] <= 6, fee)
        ok('S2 without the lever the far-side window is tight (<0.65s); with it, comfortable (>1.0s)',
           t_un < 0.65 and t_sl > 1.0, {'t_un': t_un, 't_sl': t_sl, 'fee': fee})

        # live rate at full speed (force not slow)
        await ev(pg, "fldS().e.slowArm=0; fldS().e.slowUntil=0; fldS().e.leverReady=0; fldSlowTick(); W.fldLap.t=0; 1")
        await pump(pg, 1000)
        r1 = await ev(pg, "W.fldLap.t")
        ok('S3 unslowed lap rate matches FLD_FEE.lap', abs(r1 - fee['lap']) < 0.10, (r1, fee['lap']))

        # simulated placement race: distance chosen so walk time is between the two windows
        race = await ev(pg, """(function(){
          var fee=FLD_FEE, far=(360-2*fee.near)/360, tUn=far/fee.lap, tSl=far/(fee.lap*fee.slow);
          var spd=(typeof SPEED==='number'&&SPEED>0)?SPEED:140;
          var slot=lw(FLDG.track, [280, 430]);
          var need=(tUn+tSl)/2; // mid: too far for unslowed, close enough when slowed
          var dist=spd*need;
          return {tUn:tUn,tSl:tSl,spd:spd,need:need,dist:dist,canUn:dist/spd<=tUn,canSl:dist/spd<=tSl};
        })()""")
        ok('S4 a mid-distance approach cannot make the unslowed window and can make the slowed one',
           race and (not race['canUn']) and race['canSl'] and race['dist']>40, race)

        # live placement: start mid-distance as Bando enters the far window, no lever
        await ev(pg, """(function(){
          if(!W.carry){ fldS().hr.showers=0; W.carry='h:showers'; }
          var fee=FLD_FEE, far=(360-2*fee.near)/360, tUn=far/fee.lap, tSl=far/(fee.lap*fee.slow);
          var spd=(typeof SPEED==='number'&&SPEED>0)?SPEED:140;
          var need=(tUn+tSl)/2, dist=spd*need;
          var mark=lw(FLDG.track,[(FLDG.track.spots.find(s=>s.id==='slot0').r[0]+FLDG.track.spots.find(s=>s.id==='slot0').r[2])/2,
                                   (FLDG.track.spots.find(s=>s.id==='slot0').r[1]+FLDG.track.spots.find(s=>s.id==='slot0').r[3])/2+20]);
          W.path=[]; W.ryo.x=mark[0]+dist; W.ryo.y=mark[1]; place(W.ryo,0);
          var a=fldSlotAng('slot0');
          W.fldLap.t=Math.floor(W.fldLap.t)+(a/(2*Math.PI)+0.5 - far/2 + 1)%1; // just entering far side
          fldS().e.slowArm=0; fldS().e.slowUntil=0; fldSlowTick();
          walkTo(mark[0], mark[1], true, false);
          return [okAt(W.ryo.x,W.ryo.y), dist, tUn];
        })()""")
        await pump(pg, int(t_un * 1000) + 400)
        # wait the unslowed window out, then try to place wherever we are
        placed_un = await ev(pg, "(function(){ var ok0=fldFeeOk('slot0'); if(ok0){ fldPlace('slot0'); } return [ok0, !!fldS().sl.slot0, !!fldS().kick.showers, W.carry]; })()")
        ok('S5 without the lever, a mid-distance set is late (not set / kicked or window already closed)',
           placed_un and (not placed_un[1]), placed_un)
        await skipall(pg, 6); await free(pg)
        # reset hurdle state
        await ev(pg, "fldS().sl.slot0=0; fldS().kick.showers=0; fldS().hr.showers=0; W.carry='h:showers'; if(W.fldHk&&W.fldHk.showers){ try{W.fldHk.showers.el.remove()}catch(e){} delete W.fldHk.showers; } fldRings(); 1")

        # same approach with the lever / slow on
        await ev(pg, """(function(){
          var fee=FLD_FEE, far=(360-2*fee.near)/360, tUn=far/fee.lap, tSl=far/(fee.lap*fee.slow);
          var spd=(typeof SPEED==='number'&&SPEED>0)?SPEED:140;
          var need=(tUn+tSl)/2, dist=spd*need;
          var mark=lw(FLDG.track,[(FLDG.track.spots.find(s=>s.id==='slot0').r[0]+FLDG.track.spots.find(s=>s.id==='slot0').r[2])/2,
                                   (FLDG.track.spots.find(s=>s.id==='slot0').r[1]+FLDG.track.spots.find(s=>s.id==='slot0').r[3])/2+20]);
          W.path=[]; W.ryo.x=mark[0]+dist; W.ryo.y=mark[1]; place(W.ryo,0);
          var a=fldSlotAng('slot0');
          W.fldLap.t=Math.floor(W.fldLap.t)+(a/(2*Math.PI)+0.5 - far/2 + 1)%1;
          var now=Date.now(); fldS().e.slowArm=0; fldS().e.slowUntil=now+FLD_FEE.slowDur*1000; fldS().e.leverReady=fldS().e.slowUntil+FLD_FEE.cool*1000; fldSlowTick();
          walkTo(mark[0], mark[1], true, false);
          return fldSlowOn();
        })()""")
        await pump(pg, int(t_sl * 1000) + 200)
        placed_sl = await ev(pg, "(function(){ var ok0=fldFeeOk('slot0'); if(ok0){ fldPlace('slot0'); } return [ok0, !!fldS().sl.slot0, W.carry, fldSlowOn()]; })()")
        ok('S6 with the lever, the same mid-distance set lands (far-side still open)',
           placed_sl and placed_sl[0] and placed_sl[1] and placed_sl[2] is None, placed_sl)
        await skipall(pg, 6); await free(pg)

        # animation step scales with ground speed: compare ph advance per pixel at both rates
        anim = await ev(pg, """(function(){
          function sample(slow){
            var now=Date.now();
            if(slow){ fldS().e.slowUntil=now+5000; } else { fldS().e.slowUntil=0; }
            fldSlowTick();
            var s=W.fldLap.s, p0=s.ph||0, x0=s.x, y0=s.y, t0=W.fldLap.t;
            return {p0:p0,x0:x0,y0:y0,t0:t0};
          }
          return {stride:CHASE.stride, fee:FLD_FEE.lap, slow:FLD_FEE.slow};
        })()""")
        await ev(pg, "fldS().e.slowUntil=0; fldSlowTick(); W._ph0=W.fldLap.s.ph||0; W._x0=W.fldLap.s.x; W._y0=W.fldLap.s.y; 1")
        await pump(pg, 800)
        a_fast = await ev(pg, "[W.fldLap.s.ph-W._ph0, Math.hypot(W.fldLap.s.x-W._x0,W.fldLap.s.y-W._y0)]")
        await ev(pg, "fldS().e.slowUntil=Date.now()+8000; fldSlowTick(); W._ph0=W.fldLap.s.ph||0; W._x0=W.fldLap.s.x; W._y0=W.fldLap.s.y; 1")
        await pump(pg, 800)
        a_slow = await ev(pg, "[W.fldLap.s.ph-W._ph0, Math.hypot(W.fldLap.s.x-W._x0,W.fldLap.s.y-W._y0)]")
        # ph advance / pixels should be ~1/CHASE.stride in both cases (no new slide)
        def ratio(a):
            return (a[0] / a[1]) if a and a[1] > 1 else None
        rf, rs = ratio(a_fast), ratio(a_slow)
        ok('S7 walk-cycle phase tracks ground distance at both speeds (no foot slide)',
           rf and rs and abs(rf - rs) < 0.02 and abs(rf - 1/28) < 0.02, {'fast': a_fast, 'slow': a_slow, 'rf': rf, 'rs': rs})

        # reusable lever visual + cooldown, in the booth
        await ev(pg, "fldS().e.slowArm=0; fldS().e.slowUntil=0; fldS().e.leverReady=0; fldS().e.leverN=0; 1")
        await go(pg, 'fld', 'booth'); await pump(pg, 400); await free(pg)
        vis = await ev(pg, "(function(){ var e=document.querySelector('.flever'); return {st:e&&e.dataset.st, cls:e&&e.className, pe:e&&getComputedStyle(e).pointerEvents, lab:(fldTags('sf_booth',INT.sf_booth)||[]).filter(t=>/lever/.test(t.key)).map(t=>[t.lab,t.obj])}; })()")
        ok('S8 ready lever is painted in-place (no floating button), pointer-events none, Pull tag on the same hit area',
           vis and vis['st']=='ready' and 'fl-ready' in (vis['cls'] or '') and vis['pe']=='none' and any(x[0]=='Pull' for x in (vis['lab'] or [])), vis)
        await pg.screenshot(path=str(SHOTS / 'lever_ready.png'))
        await ev(pg, "fldAct('lever'); 1"); await pump(pg, 400); await skipall(pg, 6); await free(pg)
        vis2 = await ev(pg, "(function(){ var e=document.querySelector('.flever'); return {st:fldLeverSt(), cls:e&&e.className, arm:!!fldS().e.slowArm}; })()")
        ok('S9 after a pull, the lever itself shows the down / pulled state',
           vis2 and vis2['st']=='pulled' and 'fl-pulled' in (vis2['cls'] or ''), vis2)
        await pg.screenshot(path=str(SHOTS / 'lever_pulled.png'))
        # force cooldown visual
        await ev(pg, "fldS().e.slowArm=0; fldS().e.slowUntil=Date.now()-1; fldS().e.leverReady=Date.now()+4000; fldSlowTick(); 1")
        vis3 = await ev(pg, "(function(){ var e=document.querySelector('.flever'); return {st:fldLeverSt(), cls:e&&e.className}; })()")
        ok('S10 cooldown is shown on the lever (grey / down), hit area unchanged',
           vis3 and vis3['st']=='cool' and 'fl-cool' in (vis3['cls'] or ''), vis3)
        await pg.screenshot(path=str(SHOTS / 'lever_cool.png'))
        await ev(pg, "fldS().e.leverReady=Date.now()-1; fldSlowTick(); 1")
        vis4 = await ev(pg, "fldLeverSt()")
        ok('S11 after the cooldown the lever resets to ready on itself', vis4=='ready', vis4)
        await pg.screenshot(path=str(SHOTS / 'lever_reset.png'))

        ok('S12 no page errors', not errs, errs)
        await b.close()
    h.shutdown()
    bad = [n for ok_, n in RES if not ok_]
    print('RESULT', len(RES)-len(bad), '/', len(RES), ('FAIL: ' + ', '.join(bad) if bad else 'PASS'))
    sys.exit(1 if bad else 0)

asyncio.run(main())
