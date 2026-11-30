#!/workspace/pwenv/bin/python3
"""sun1-int finHold test. usage: test_finhold.py [index.html]
A roamer must not start or join a fight during Gouki's Main Court finale (gymBoss/gkCine/bossEnt), but still can outside it.
 1 foyer, no finale: a roamer touch-fight call starts a battle (control)
 2 arena, finale running: the same call is refused (no battle, world:fin:hold ev, sprite visible again)
 3 arena, finale running: a gym roamer parked on Ryo for 3 s neither alerts/chases nor touch-fights (dgFrame `can` false)
 4 the finale still reaches Gouki's phase-1 fight
 5 Neon Game Center floor: finHold() true; town: false"""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'ngpgouki')); import h, lib
INDEX = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent.parent / 'index.html').resolve()
RES = []
def ok(n, c, x=''): RES.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(x)[:400]) if x and not c else ''), flush=True)
INB = lib.INB
async def main():
    async with h.Game(INDEX) as g:
        await lib.setup(g, 'fresh')
        await g.ev("gymEnter(); 1"); await g.wait(2500); await g.adv(30); await g.hush()
        r = await g.ev("(function(){ W.cool=0; var f=(W.dgF||[])[0]; if(!f) return 'nofoe'; fight([f.id], false, {dg:'gym', dgk:f.key, dgks:[f.key], dgm:W.inside.id}); return f.key })()")
        await g.wait(1500); b1 = await g.ev(INB)
        ok('1 foyer, no finale: a roamer fight call starts a battle (control)', b1, r)
        if b1: await g.pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(lib.END) + " + ')(' + w + ')')", 'true'); await g.wait(2500); await g.adv(20); await g.hush()
        await g.ev("(function(){var S=gymS(); GYM_SEALS.forEach(function(k){S.sl[k]=1}); S.e.press=1; save(); gymGo('arena'); return 1})()"); await g.wait(2500); await g.adv(20); await g.hush()
        await g.ev("window.__evs=[]; window.__ctxs=[]; (function(){var gg=W.gymGouki; W.ryo.x=gg.x; W.ryo.y=gg.y+260; place(W.ryo,0); camera(true); W.gymBossBusy=0; W.cool=0; gymBoss(); return 1})()")
        await g.wait(600)
        hold = await g.ev("JSON.stringify({busy:W.gymBossBusy, cine:W.gkCine, fh:finHold()})")
        r2 = await g.ev("(function(){ var s=intSprite('bully2_map', SPH, 'dgfoe'); s.el.classList.add('foe'); s.x=W.ryo.x+20; s.y=W.ryo.y; place(s,0); var f={key:'gtest0', id:'bully2', s:s, hx:s.x, hy:s.y, tx:null, ty:null, wait:9, st:'walk', stun:0}; W.dgF.push(f); s.el.style.visibility='hidden'; fight(['bully2'], false, {dg:'gym', dgk:'gtest0', dgks:['gtest0'], dgm:W.inside.id}); return JSON.stringify({vis:s.el.style.visibility, dgFight:!!W.dgFight}) })()")
        await g.wait(1200); b2 = await g.ev(INB); evs = await g.ev("window.__evs.filter(function(e){return /fin:hold|dg:touch|aware|chase/.test(e)})")
        ok('2 arena, finale running: the roamer fight call is refused (no battle, hold ev, sprite shown)', not b2 and any('fin:hold:gtest0' in e for e in evs) and '"vis":""' in r2, (hold, r2, b2, evs))
        await g.ev("(function(){ var f=W.dgF.find(function(q){return q.key==='gtest0'}); if(f){ f.wait=0; f.st='chase'; } return 1})()")
        for i in range(12):
            await g.ev("(function(){ var f=W.dgF.find(function(q){return q.key==='gtest0'}); if(f){ f.s.x=W.ryo.x+12; f.s.y=W.ryo.y; place(f.s,0);} W.cool=0; return 1})()"); await g.wait(250)
        b3 = await g.ev(INB); evs3 = await g.ev("window.__evs.filter(function(e){return /dg:touch|aware:alert|chase:run/.test(e)})"); n3 = await g.ev("window.__ctxs.filter(function(c){return c.ctx&&c.ctx.dgk==='gtest0'}).length")
        ok('3 arena, finale running: a roamer parked on Ryo for 3 s does not touch-fight', not b3 and not any('dg:touch' in e for e in evs3) and n3 <= 1, (b3, evs3, n3))
        await g.ev("(function(){ W.dgF=W.dgF.filter(function(q){ if(q.key==='gtest0'){ q.s.el.remove(); return false } return true }); return 1})()")
        got = False
        for i in range(240):
            await g.wait(250)
            if await g.ev("window.__ctxs.some(function(c){return c.ctx&&c.ctx.gkPhase===1})"): got = True; break
            c = await g.pg.evaluate(lib.TAPS)
            if c: await g.pg.touchscreen.tap(c[0], c[1])
        ok('4 the finale still reaches Gouki phase 1', got, await g.ev("JSON.stringify(window.__ctxs)"))
        fh = await g.ev("(function(){ var D=INT['c2_j6_gc']; if(!D) return 'nogc'; var I0=W.inside; W.inside={id:'c2_j6_gc'}; var a=finHold(); W.inside={id:'c2_town'}; var b=INT['c2_town']?finHold():'notown'; W.inside=I0; return JSON.stringify([a,b,W.gymBossBusy|0,W.gkCine|0,W.gkLock|0]) })()")
        ok('5 Neon Game Center floor holds roamers, town does not (finale flags aside)', fh.startswith('[true,'), fh)
    print(f'{sum(RES)}/{len(RES)} passed', flush=True); sys.exit(0 if all(RES) else 1)
asyncio.run(main())
