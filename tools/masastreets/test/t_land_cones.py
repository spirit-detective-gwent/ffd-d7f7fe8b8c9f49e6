"""waterfix (Erik t1528u): nobody stands in the water, and no vision cone is drawn without its guard.
STREET=bridge|minato|quay|approach (also runs on the Goda/Wagashi copies via the shared engine; see notes). PT_SPEED=4 harness only.
Checks per street:
 land:posted      every posted man, Ryo and Aoi stand on walkable ground (inside open, clear of every block incl. the water strips)
 cone:after_ac    after a real Alley Cat fight, every visible cone belongs to a live man whose sprite is on the page and visible
 cone:after_clear guards removed by a scene/harness (sprite gone) lose their cones within a frame
 land:finale      Ryo parked at the waterline edge; the takeover cast (Flip + crew) walk in and stop on STANDABLE ground (>=56 px in from railings/kerbs/quay edges,
                  >=22 px from vehicles/furniture, clear of hide props and lamp posts, >=34 px apart), Ryo too
 cone:finale      no cone is visible once every man is down
"""
import asyncio, json, os, sys
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
CONES_OK = "(function(){var X=" + M + ";var live=X.MEN.filter(function(f){return f.s&&f.s.el&&f.s.el.isConnected&&f.s.el.style.visibility!=='hidden'}).map(function(f){return f.key});var c=X.conesLive();var dom=[].slice.call(document.querySelectorAll('.wscone')).filter(function(e){return e.isConnected&&getComputedStyle(e).display!=='none'}).length;return {cones:c,live:live,orphan:c.filter(function(k){return live.indexOf(k)<0}),dom:dom}})()"
WALK = "(function(){var X=" + M + ",bad=[];function chk(n,x,y,m){if(!X.walkable(x,y,m==null?2:m))bad.push([n,Math.round(x),Math.round(y)])}X.MEN.forEach(function(f){if(f.s&&f.s.el&&f.s.el.isConnected)chk(f.key,f.s.x,f.s.y)});if(W.ryo)chk('ryo',W.ryo.x,W.ryo.y);if(W.aoi&&W.aoi.el&&W.aoi.el.isConnected&&W.aoi.el.style.display!=='none'&&W.aoi.el.style.visibility!=='hidden')chk('aoi',W.aoi.x,W.aoi.y);(X.lastCast||[]).forEach(function(q,i){if(q&&q.el&&q.el.isConnected){chk('cast'+i,q.x,q.y,14);if(!X.standable(q.x,q.y))bad.push(['cast_not_standable'+i,Math.round(q.x),Math.round(q.y)])}});if((X.lastCast||[]).length&&!X.standable(W.ryo.x,W.ryo.y))bad.push(['ryo_finale_not_standable',Math.round(W.ryo.x),Math.round(W.ryo.y)]);return bad})()"
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20)
        await J(pg, "(function(){window.__stk=[];var E=FFF_UI.ev;FFF_UI.ev=function(k){if(/:err:/.test(String(k))){try{throw new Error('x')}catch(e){window.__stk.push(String(k)+' @ '+String(e.stack).split('\\n').slice(2,5).join(' | '))}}return E.apply(this,arguments)};return 1})()")
        await reset(pg)
        ok('land:posted', await J(pg, WALK) == [], await J(pg, WALK))
        c0 = await J(pg, CONES_OK); ok('cone:posted', c0['orphan'] == [] and len(c0['cones']) == len(c0['live']), c0)
        men = await J(pg, M + ".men().map(function(m){return m.k})"); done = False
        for k in men:
            p0 = await J(pg, BEHIND + "('%s',70)" % k)
            if not p0: continue
            await put(pg, p0[0], p0[1]); await pg.wait_for_timeout(250)
            if (await J(pg, M + ".acNow()")).split(':')[0] != k: continue
            await ac(pg, k); await inb(pg, 6000); await win(pg); await pg.wait_for_timeout(600); await settle(pg); done = True; break
        ok('cone:ac_fight_ran', done)
        c1 = await J(pg, CONES_OK); ok('cone:after_ac', c1['orphan'] == [] and c1['dom'] == len(c1['cones']), c1)
        ok('land:after_ac', await J(pg, WALK) == [], await J(pg, WALK))
        left = await J(pg, M + ".men().map(function(m){return m.k})")
        if len(left) > 1:  # a scene clears one guard's sprite only: its cone must go with it
            await J(pg, "(function(k){var m=" + M + ".MEN.filter(function(f){return f.key===k})[0];m.s.el.remove();return 1})('%s')" % left[0]); await pg.wait_for_timeout(300)
            c2 = await J(pg, CONES_OK); ok('cone:after_clear', c2['orphan'] == [] and left[0] not in c2['cones'] and c2['dom'] == len(c2['cones']), c2)
        # park Ryo at the waterline / left wall (the worst case for the walk-in), then clear the rest the way the harness does
        edge = await J(pg, "(function(){var X=" + M + ",o=X.D.street.open[0],y=Math.round(W.ryo.y);return X.landPt(o[0]+12,y,8)})()")
        await put(pg, edge[0], edge[1]); await pg.wait_for_timeout(300)
        left = await J(pg, M + ".men().map(function(m){return m.k})")
        await J(pg, "(function(l){l.forEach(function(k){c2S().f[k]=1;var i=" + M + ".MEN.findIndex(function(m){return m.key===k});if(i>=0){try{" + M + ".MEN[i].s.el.remove()}catch(e){}" + M + ".MEN.splice(i,1)}});" + M + ".finaleWhenFree();return 1})(%s)" % json.dumps(left))
        ok('finale:start', await wait_ev(pg, r'ws:finale:', 8000), (await evs(pg))[-5:])
        ok('finale:banner', await wait_ev(pg, r'ws:banner', 12000)); await pg.wait_for_timeout(700)
        for _ in range(40):
            if not await J(pg, '(W.c2a||[]).length'): break
            await pg.wait_for_timeout(150)
        w = await J(pg, WALK); ok('land:finale', w == [] and await J(pg, "(" + M + ".lastCast||[]).length") >= 1, [w, await J(pg, "(" + M + ".lastCast||[]).map(function(q){return [Math.round(q.x),Math.round(q.y)]})")])
        c3 = await J(pg, CONES_OK); ok('cone:finale', c3['cones'] == [] and c3['dom'] == 0, c3)
        L('INFO finale_pos', await J(pg, "JSON.stringify({ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y),W.ryo.el.style.visibility],aoi:W.aoi?[Math.round(W.aoi.x),Math.round(W.aoi.y),W.aoi.el.style.visibility]:null,cast:(" + M + ".lastCast||[]).map(function(q){return [q.id||q.nsid||(q.el&&q.el.dataset.who),Math.round(q.x),Math.round(q.y)]}),walking:(W.c2a||[]).length})"))
        osc = await J(pg, "(function(){var H=innerHeight,Wd=innerWidth;return ((" + M + ".lastCast||[]).filter(function(q){return q&&q.el&&q.el.isConnected}).concat([W.ryo])).map(function(q){var b=q.el.getBoundingClientRect();return b.top>=40&&b.bottom<=H-40&&b.left>=0&&b.right<=Wd;})})()")
        ok('finale:cast_on_screen', bool(osc) and all(osc), osc)
        await still(pg, 'waterfix_finale')
        await pg.wait_for_timeout(500)
        stk = await J(pg, "window.__stk"); ok('engine_errors_0', not stk, stk[:3])
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]
    L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
