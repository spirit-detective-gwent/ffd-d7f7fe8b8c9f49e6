#!/workspace/pwenv/bin/python3
"""faculty-stage: every fight in the Staff Room annex (4 rooms) uses the 'fac_staff' painted stage, fighters stand on the floor band and never overlap floor furniture,
0 console errors. Run (repo root): /workspace/pwenv/bin/python3 tools/faculty/stage/test_stage.py [SPEED]   (SPEED 4 = harness at 4x, the default; failures rerun at 1x)
Shots -> /workspace/faculty-stage/shots/T_<room>.png"""
import asyncio, json, sys
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright
ROOT = str(Path(__file__).resolve().parents[3]); SP = float(sys.argv[1]) if len(sys.argv) > 1 else 4
SHOTS = Path('/workspace/faculty-stage/shots'); SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
R = []
def ok(name, cond, info=''):
    R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:260] if not cond and info != '' else ''), flush=True)
GEO = """JSON.stringify((function(){var g=document.getElementById('game').getBoundingClientRect(),b=document.getElementById('bfxB'),
 f=[...document.querySelectorAll('#fE .fbody,#fP .fbody')].map(function(e){var r=e.getBoundingClientRect();return [r.left-g.left,r.top-g.top,r.right-g.left,r.bottom-g.top]}),
 S=Math.max(g.width/720,g.height/1280),OX=(g.width-720*S)/2,OY=(g.height-1280*S)/2,
 bx=(FFF_C2BT.ROOMS.faculty.boxes||[]).map(function(q){return [q[0]*S+OX,q[1]*S+OY,q[2]*S+OX,q[3]*S+OY]});
 return {bfx:g&&document.getElementById('game').getAttribute('data-bfx'),f:f,bx:bx,S:S,feet:FFF_C2BT.feetPx('fac_staff'),vis:b&&getComputedStyle(b).display}})())"""
async def go(sp, tag):
    errs = []; port = serve(ROOT); fails = 0
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0, clock=True)
        await pg.reload(); await pg.wait_for_timeout(2500); await pg.evaluate("window.__setSlow&&window.__setSlow(%f)" % (1.0 / sp))
        await boot(pg, cont=True); await ev(pg, "clearRoam();W.spawnT=1e12;1")
        for rm in ('staff', 'prin', 'ent', 'print'):
            await ev(pg, HUSH); await ev(pg, "if(W.inside)intExit(true);FFF_SR.go('%s');1" % rm); await pg.wait_for_timeout(1400); await ev(pg, HUSH)
            for foes in (['bully4'], ['bully3', 'bully1', 'bully2']):
                await ev(pg, "fight(%s,false,{dg:'staff',dgk:'sr_t1',dgks:['sr_t1'],dgm:W.inside.id});1" % json.dumps(foes)); await pg.wait_for_timeout(2600)
                g = json.loads(await ev(pg, GEO)); nm = f'{tag} {rm} foes={"+".join(foes)}'
                ok(nm + ' stage = fac_staff', g['bfx'] == 'fac_staff', g['bfx'])
                ok(nm + ' feet drop = 60', g['feet'] == 60, g['feet'])
                foe, ply = g['f'][0], g['f'][1]; floor_top = 330 * g['S'] + (844 - 1280 * g['S']) / 2
                ok(nm + f' foe foot {foe[3]:.0f} on the floor band (>= {floor_top:.0f}-3)', foe[3] >= floor_top - 3 and foe[3] <= floor_top + 60, foe)
                ok(nm + f' player foot {ply[3]:.0f} on the floor', ply[3] > floor_top + 100, ply)
                hit = [q for q in g['bx'] for f in (foe, ply) if not (q[2] < f[0] or q[0] > f[2] or q[3] < f[1] or q[1] > f[3])]
                ok(nm + ' no fighter box overlaps floor furniture', not hit, hit[:2])
                if foes == ['bully4']: await pg.screenshot(path=str(SHOTS / f'T_{tag}_{rm}.png'))
                await ev(pg, "try{FFF_UI.quit&&FFF_UI.quit()}catch(e){}1"); await pg.wait_for_timeout(700)
        ok(f'{tag} 0 console errors', not errs, errs[:3]); await b.close()
async def main():
    await go(SP, f'x{SP:g}')
    if not all(R) and SP != 1:
        print('failures at', SP, 'x: rerunning everything at 1x to confirm'); R.clear(); await go(1, 'x1')
    print('RESULT', 'PASS' if all(R) else 'FAIL', f'{sum(R)}/{len(R)}'); sys.exit(0 if all(R) else 1)
asyncio.run(main())
