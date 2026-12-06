"""waterfix watchdog for the shared street engine (ws.js) on Wagashi Row and Goda's streets.
ENGINE=gs STREET=ud|wc|hr|ww|bt  -> runs gs_suite's clean case (posting, real fights, takeover finale)
ENGINE=ws                         -> runs the waga suite's clean case
While the case runs, every 250 ms: no visible cone without a live visible guard; every posted man, Ryo (when free) and the takeover cast stand on walkable ground.
PT_SPEED=4 harness only. Exec-imports the suite (like gb_suite does)."""
import asyncio, json, os, sys
ENG = os.environ.get('ENGINE', 'gs')
if ENG == 'gs':
    SRC = '/workspace/goda-arc/test/gs_suite.py'; sys.path.insert(0, '/workspace/goda-arc/test')
else:
    SRC = '/workspace/waga-stealth/test/suite.py'; sys.path.insert(0, '/workspace/waga-stealth/test')
src = open(SRC).read()
for tail in ('asyncio.run(main())', 'if __name__ == "__main__": asyncio.run(main())'):
    src = src.replace('\n' + tail, '\n')
g = {'__name__': 'suite_x', '__file__': SRC}; exec(compile(src, SRC, 'exec'), g)
X = ("FFF_GS.streets['%s']" % os.environ.get('STREET', 'ud')) if ENG == 'gs' else 'FFF_WST'
CHK = """(function(){var X=%s;if(!X||!X.walkable||!X.STREET||c2Room()!==X.STREET.key)return null;var bad=[];
 var live=X.MEN.filter(function(f){return f.s&&f.s.el&&f.s.el.isConnected&&f.s.el.style.visibility!=='hidden'}).map(function(f){return f.key});
 X.conesLive().forEach(function(k){if(live.indexOf(k)<0)bad.push('cone:'+k)});
 function chk(n,x,y,m){if(!X.walkable(x,y,m))bad.push(n+'@'+Math.round(x)+','+Math.round(y))}
 var OP=X.STREET.open||(INT[X.STREET.rid]||{}).open||[];X.MEN.forEach(function(f){if(f.s&&f.s.el&&f.s.el.isConnected&&OP.length&&!OP.some(function(r){return f.s.x>=r[0]&&f.s.x<=r[2]&&f.s.y>=r[1]&&f.s.y<=r[3]}))bad.push(f.key+'@'+Math.round(f.s.x)+','+Math.round(f.s.y))});
 /* Ryo is checked at the finale (standable); in free play the suite's own put() teleports him (harness drops, not the game) */
 var WK=(W.c2a||[]).map(function(a){return a.s});(X.lastCast||[]).forEach(function(q,i){if(q&&q.el&&q.el.isConnected&&WK.indexOf(q)<0){chk('cast'+i,q.x,q.y,10);if(!X.standable(q.x,q.y))bad.push('caststand'+i+'@'+Math.round(q.x)+','+Math.round(q.y))}});
 if((X.lastCast||[]).some(function(q){return q&&q.el&&q.el.isConnected})&&W.ryo&&!X.standable(W.ryo.x,W.ryo.y))bad.push('ryostand@'+Math.round(W.ryo.x)+','+Math.round(W.ryo.y));return bad})()""" % X
async def main():
    from playwright.async_api import async_playwright
    J, ok, L, RES, errs = g['J'], g['ok'], g['L'], g['RES'], g['errs']
    async with async_playwright() as p:
        if ENG == 'gs': g['wslib'].OUTD = g['OUTD']
        b, pg = await g['boot'](p)
        if ENG == 'ws': await J(pg, g['STATE_W1']); await J(pg, 'SAVE.sc.why=1'); await g['put'](pg, 2560, 3300); await pg.wait_for_timeout(1000); await g['drain'](pg, 20)
        seen = {'bad': set(), 'n': 0}; stop = {'v': False}
        SHD = os.environ.get('SHOTS_LAND'); shot = {'t': None, 'done': False}
        async def watch():
            import time as _t
            while not stop['v']:
                try:
                    cs = await J(pg, "(function(){var c=(%s.lastCast||[]).filter(function(q){return q&&q.el&&q.el.isConnected});var wk=(W.c2a||[]).length;return [c.length,wk]})()" % X)
                    if cs[0]: seen['cast'] = max(seen.get('cast', 0), cs[0])
                    if cs[0] and not cs[1] and 'onscr' not in seen:
                        seen['onscr'] = await J(pg, "(function(){var H=innerHeight,Wd=innerWidth,c=(%s.lastCast||[]).filter(function(q){return q&&q.el&&q.el.isConnected}).concat([W.ryo]);return c.map(function(q){var b=q.el.getBoundingClientRect();return b.top>=40&&b.bottom<=H-40&&b.left>=0&&b.right<=Wd;})})()" % X)
                    if SHD and not shot['done'] and cs[0] and not cs[1]:
                        os.makedirs(SHD, exist_ok=True); await pg.wait_for_timeout(150); await pg.screenshot(path=os.path.join(SHD, 'finale.png')); shot['done'] = True; L('STILL', os.path.join(SHD, 'finale.png'))
                    r = await J(pg, CHK)
                    if r is not None:
                        seen['n'] += 1
                        if r and not seen.get('ctx'): seen['ctx'] = [r, (await J(pg, 'window.__evs||[]'))[-6:]]; L('INFO first bad', seen['ctx'])
                        for x in r: seen['bad'].add(x.split('@')[0] + ('' if '@' not in x else '@' + x.split('@')[1]))
                except Exception: pass
                await asyncio.sleep(0.25)
        t = asyncio.ensure_future(watch())
        try: await g['c_clean'](pg) if ENG == 'ws' else await g['c_clean'](pg, False)
        except Exception as e: ok('exc:clean', False, repr(e)[:300])
        stop['v'] = True; await t
        cast = seen.get('cast', 0)
        ok('land:samples_in_street', seen['n'] >= 10, seen['n'])
        ok('land:cast_walked_in', cast >= 1, cast)
        ok('land:finale_cast_on_screen', bool(seen.get('onscr')) and all(seen['onscr']), seen.get('onscr'))
        ok('land:no_orphan_cones', not [x for x in seen['bad'] if x.startswith('cone:')], sorted(seen['bad'])[:10])
        ok('land:nobody_off_land', not [x for x in seen['bad'] if not x.startswith('cone:')], sorted(seen['bad'])[:10])
        ok('console_errors_0', not errs, errs[:5])
        await b.close()
    bad = [r[0] for r in RES if not r[1]]; L('RESULT', '%d/%d' % (len(RES) - len(bad), len(RES)), 'FAILS:', bad)
asyncio.run(main())
