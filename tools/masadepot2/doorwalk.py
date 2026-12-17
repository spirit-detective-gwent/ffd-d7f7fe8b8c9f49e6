import os
"""MASA-REBUILD door walk (test): in every depot room, Ryo walks into every door's threshold (the real walk-in path, no tap) and must come out in the
partner room beside the partner door; locked doors must hold him and say their line. Needs a test site with FFF_BKIT (make_site.py).
usage: PYTHONPATH=... python3 tools/masadepot2/doorwalk.py SITE [state]"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'building_check'))
os.environ['BC_BKIT'] = '1'
import bclib as B
from playwright.async_api import async_playwright
def JL(x): return json.loads(x) if isinstance(x, str) else x
SITE = sys.argv[1]; STATE = sys.argv[2] if len(sys.argv) > 2 else 'before_boss+nails'
UNLOCK = "(function(){var e=c2S().e;try{delete e.run_fac;c2sLock('arc')}catch(x){} var q=c2S().q;q.cq2_n_look=9;q.cq2_s2_gar=9;root.FFF_TK_PRE=function(){return true};save();return 1})()"
async def main():
    errs = []; fails = []; n = 0
    async with async_playwright() as p:
        srv, b, ctx, pg = await B.boot_ch2(p, SITE, errs)
        await B.J(pg, UNLOCK)
        doors = JL(await B.J(pg, "JSON.stringify(FFF_S2P5.DOORS)"))
        for k, ds in doors.items():
            for d in ds:
                if d[3] == 'town': continue
                await B.J(pg, "FFF_BKIT.jump('masa_depot','%s','%s')" % (k, STATE)); await pg.wait_for_timeout(2200); await B.drain(pg, 20); await B.J(pg, B.HUSH)
                await pg.wait_for_timeout(900); await B.drain(pg, 20); await B.J(pg, B.HUSH)
                await B.J(pg, "(function(){(W.dgF||[]).forEach(function(f){try{c2S().f[f.key]=1;f.s.el.remove()}catch(e){}});W.dgF=[];W.dlg=false;W.cut=false;var e=c2S().e;e.dp=e.dp||{};e.dp.safeTip=1;return 1})()")
                if os.environ.get('CLEARKEYS'):
                    await B.J(pg, "(function(){var n=0;function walk(o,d){if(!o||typeof o!=='object'||d>3)return;Object.keys(o).forEach(function(b){if(/^key_(cold|loft)$/.test(b)){delete o[b];n++}else if(b==='dopen')o[b]={};else walk(o[b],d+1);});}walk(c2S().e,0);return n})()")
                pos = JL(await B.J(pg, "JSON.stringify((function(k,id){var D=INT[C2R[k]],s=D.spots.filter(function(q){return q.id===id})[0];return {at:s.at,r:s.r}})('%s','%s'))" % (k, d[0])))
                at, r = pos['at'], pos['r']
                await B.J(pg, "(function(x,y){W.path=[];W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);resetTrail(x,y,3);camera(true);return 1})(%d,%d)" % (at[0], at[1]))
                await pg.wait_for_timeout(500)
                ix = (r[0] + r[2]) / 2 if d[1] in 'NS' else (r[2] - 8 if d[1] == 'W' else r[0] + 8)
                iy = (r[3] - 8 if d[1] == 'N' else r[1] + 14) if d[1] in 'NS' else at[1]
                ok_walk = await B.J(pg, "(function(x,y){return okAt(x,y)?1:0})(%d,%d)" % (ix, iy))
                await B.J(pg, "(function(x,y){W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);return 1})(%d,%d)" % (ix, iy))
                await pg.wait_for_timeout(2600)
                res = JL(await B.J(pg, "JSON.stringify({room:c2Room(),dlg:!!W.dlg,land:FFF_S2P5.lastLand,txt:(document.getElementById('wdlg')||{}).textContent||''})"))
                n += 1
                good = res['room'] == d[3] and res['land'] and res['land'].get('door') == d[4]
                print('%-7s %-12s -> %-6s %s %s walk=%s %s' % (k, d[0], d[3], 'OK ' if good else 'XX ', res['room'], ok_walk, (res['txt'] or '')[:70].replace('\n', ' ')), flush=True)
                if not good: fails.append((k, d[0], res['room'], res['txt'][:80]))
                await B.drain(pg, 20)
        print('doors tried', n, 'not through', len(fails), 'errors', errs[:5])
asyncio.run(main())
