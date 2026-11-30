#!/workspace/pwenv/bin/python3
"""sun1-perf: CPU profile of perf_int's annex_office scene (FFF_SR.go('office') + walk to [573,560]) at 4x / DPR 3.
usage: prof_office.py ROOT [secs] -> top self-time functions, path state, DOM counts"""
import asyncio, sys, os, json, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'int6568'))
sys.argv_saved = list(sys.argv); ROOT = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 6
sys.argv = [sys.argv[0], ROOT, ROOT, '/tmp/_x.json']
import types
P = types.ModuleType('P'); _src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'int6568', 'perf_int.py')).read().replace('asyncio.run(main())', ''); exec(compile(_src, 'perf_int.py', 'exec'), P.__dict__)
from playwright.async_api import async_playwright
async def main():
    port = P.serve(ROOT)
    async with async_playwright() as p:
        errs = []; b, ctx, pg = await P.newpage3(p, port, ROOT, errs, P.SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await P.boot(pg, cont=True)
        await P.ev(pg, P.STATE % P.HH); await pg.reload(); await pg.wait_for_timeout(2500); await P.boot(pg, cont=True)
        await P.ev(pg, "clearRoam();var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await P.ev(pg, P.HUSH)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        key, js, to = [s for s in P.SCENES if s[0] == os.environ.get('SCENE', 'annex_office')][0]
        await P.ev(pg, P.HUSH); await P.ev(pg, js); await pg.wait_for_timeout(1800); await P.ev(pg, P.HUSH)
        await P.ev(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];window.__trk=[];var t0=performance.now();(function f(){if(performance.now()-t0>%d)return;window.__trk.push([Math.round(performance.now()-t0),Math.round(W.ryo.x),Math.round(W.ryo.y),W.path.length,(W.dgF||[]).map(function(q){return q.st}).join('/')]);setTimeout(f,500)})();return 1})()" % (to[0], to[1], int(SECS * 1000)))
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 500}); await cdp.send('Profiler.start')
        r = await P.sample(pg, cdp, SECS)
        prof = (await cdp.send('Profiler.stop'))['profile']
        nodes = {n['id']: n for n in prof['nodes']}; cnt = collections.Counter(prof['samples']); tot = sum(cnt.values())
        self_t = collections.Counter()
        for nid, c in cnt.items():
            cf = nodes[nid]['callFrame']; self_t['%s:%s' % (cf['functionName'] or '(anon)', cf['lineNumber'] + 1)] += c
        print('scene', key, r, 'in', await P.ev(pg, "W.inside&&W.inside.id"))
        for k, c in self_t.most_common(25): print('%5.1f%%  %s' % (100 * c / tot, k))
        print('trk', await P.ev(pg, "JSON.stringify(window.__trk)"))
        print('dom', await P.ev(pg, "JSON.stringify({all:document.querySelectorAll('*').length, layer:(typeof layer!=='undefined'&&layer)?layer.querySelectorAll('*').length:-1, anim:document.getAnimations().length, anims:document.getAnimations().slice(0,12).map(function(a){var e=a.effect&&a.effect.target;return (a.animationName||a.constructor.name)+':'+(e?(e.id||e.className||e.tagName):'')})})"))
        print("inb", await P.ev(pg, "!!(root.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)"), "evs", await P.ev(pg, "JSON.stringify((window.__evs||[]).slice(-5))")); print("errs", errs[:3]); await b.close()
asyncio.run(main())
