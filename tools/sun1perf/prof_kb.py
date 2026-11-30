#!/workspace/pwenv/bin/python3
"""sun1-perf: CPU profile of the Kitsune BOY 'Again' window (perf_kb_arc kb_again: 2.5 s after the Again click) at 4x / DPR 3.
usage: prof_kb.py ROOT [WIN] -> fps/heat + top self-time functions (with total-time callers)"""
import asyncio, sys, os, json, collections, types
ROOT = sys.argv[1]; WIN = sys.argv[2] if len(sys.argv) > 2 else 'again'
HERE = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], ROOT, '/workspace/fff-testenv/live', '/tmp/_kb.json']
K = types.ModuleType('K'); src = open(os.path.join(HERE, '..', 'sun1int', 'perf_kb_arc.py')).read().replace('asyncio.run(main())', '')
exec(compile(src, 'perf_kb_arc.py', 'exec'), K.__dict__)
from playwright.async_api import async_playwright
def top(prof, n=30):
    nodes = {x['id']: x for x in prof['nodes']}; par = {}
    for x in prof['nodes']:
        for c in x.get('children', []): par[c] = x['id']
    cnt = collections.Counter(prof['samples']); tot = sum(cnt.values()); st = collections.Counter(); tt = collections.Counter()
    nm = lambda i: '%s:%s' % (nodes[i]['callFrame']['functionName'] or '(anon)', nodes[i]['callFrame']['lineNumber'] + 1)
    for i, c in cnt.items():
        st[nm(i)] += c; seen = set(); j = i
        while j in nodes:
            k = nm(j)
            if k not in seen: tt[k] += c; seen.add(k)
            j = par.get(j)
            if j is None: break
    print('-- self'); [print('%5.1f%%  %s' % (100 * c / tot, k)) for k, c in st.most_common(n)]
    print('-- total'); [print('%5.1f%%  %s' % (100 * c / tot, k)) for k, c in tt.most_common(n)]
async def main():
    async with async_playwright() as p:
        b, ctx, pg = await K.open_game(p, ROOT, mobile=True, dsf=3)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await pg.wait_for_timeout(1500)
        await K.J(pg, "FFF_HH.practice();1")
        if WIN == 'intro':  # first open: the 1.5 s right after the boot hands over to the VS intro
            for _ in range(200):
                if await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'intro': break
                await pg.wait_for_timeout(20)
            print('intro', await K.meas(pg, cdp, 1500)); await b.close(); return
        for _ in range(80):
            if await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'play': break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(1200); await K.J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(1500)
        if WIN in ('trace', 'traceplay'):
            import collections as C
            evs = []
            cdp.on('Tracing.dataCollected', lambda e: evs.extend(e['value']))
            done = asyncio.get_event_loop().create_future(); cdp.on('Tracing.tracingComplete', lambda e: done.set_result(1))
            if WIN == 'traceplay':
                await K.J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1")
                for _ in range(80):
                    if await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'play': break
                    await pg.wait_for_timeout(100)
                await pg.wait_for_timeout(800)
            await cdp.send('Tracing.start', {'categories': 'devtools.timeline,disabled-by-default-devtools.timeline,toplevel,v8,blink,cc,gpu', 'transferMode': 'ReportEvents'})
            if WIN == 'trace': await K.J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1")
            await pg.wait_for_timeout(2500); await cdp.send('Tracing.end'); await done
            thr = {}
            for e in evs:
                if e.get('ph') == 'M' and e.get('name') == 'thread_name': thr[(e['pid'], e['tid'])] = e['args']['name']
            agg = C.Counter()
            for e in evs:
                if e.get('ph') == 'X' and 'dur' in e: agg[(thr.get((e['pid'], e['tid']), '?'), e['name'])] += e['dur']
            for (t, n), d in agg.most_common(40): print('%8.1f ms  %-28s %s' % (d / 1000, t[:28], n))
            await b.close(); return
        if WIN == 'probe':
            PR = "JSON.stringify({t:Math.round(performance.now()), hh:document.querySelectorAll('#j6hh').length, cv:[...document.querySelectorAll('canvas')].filter(function(c){return c.isConnected}).map(function(c){return c.width+'x'+c.height+(c.style.filter?'f':'')+(getComputedStyle(c).display==='none'?'h':'')}).join(','), an:document.getAnimations().map(function(a){var e=a.effect&&a.effect.target;return (a.animationName||a.transitionProperty||'?')+'@'+(e?(e.id||String(e.className).slice(0,20)||e.tagName):'')}).slice(0,15), st:FFF_HH.cur()&&FFF_HH.cur().st(), wfz:document.body.className.slice(0,80)})"
            print('pre', await K.J(pg, PR))
            await K.J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1")
            for i in range(10): await pg.wait_for_timeout(250); print(i, await K.J(pg, PR))
            await b.close(); return
        if os.environ.get('NOCACHE'): await K.J(pg, "root.FFF_INTRO_NOCACHE=1;1")
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 250}); await cdp.send('Profiler.start')
        task = asyncio.ensure_future(K.meas(pg, cdp, 2500)); await pg.wait_for_timeout(30)
        await K.J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1"); r = await task
        prof = (await cdp.send('Profiler.stop'))['profile']
        print('again', r, 'st', await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()")); top(prof)
        await b.close()
asyncio.run(main())
