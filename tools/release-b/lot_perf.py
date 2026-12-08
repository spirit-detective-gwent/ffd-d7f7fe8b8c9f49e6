#!/workspace/pwenv/bin/python3
"""lot_perf.py [rate]: scooter-lot close-up + take-out (lot run-in, zoom, lock cut, take-out, ride-off). Per rAF: frame gap, and whether the
picture actually changed (sprites = .rkspr + Ryo/Aoi left/top/bg-position/visibility; camera = map transform). Windows by game events."""
import asyncio, sys, os, json, time, copy
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from srv import serve
from playwright.async_api import async_playwright
TREE = os.environ.get('SITE', '/workspace/release-b/wt'); PORT = serve(TREE); RATE = float(sys.argv[1] if len(sys.argv) > 1 else 1)
MON = r"""(()=>{if(window.__pm)return 1;const P=window.__pm={g:[],lt:[],last:0,ls:'',lc:''};const mp=document.getElementById('map')||document.querySelector('#world .map')||null;
 const sig=()=>{let s='';document.querySelectorAll('.rkspr').forEach(e=>{const t=e.style;s+=t.left+t.top+t.backgroundPosition+t.visibility+'|'});[W.ryo,W.aoi].forEach(o=>{if(o&&o.el){const t=o.el.style;s+=t.left+t.top+t.transform+t.backgroundPosition+t.visibility+'|'}});
   const c=document.getElementById('rkfx');if(c&&c.style.display!=='none')s+='fx'+(c._f|0);return s};
 const f=t=>{const s=sig(),c=(typeof map!=='undefined'&&map)?getComputedStyle(map).transform:'';if(P.last)P.g.push([Math.round(t),Math.round((t-P.last)*10)/10,s!==P.ls?1:0,c!==P.lc?1:0]);P.ls=s;P.lc=c;P.last=t;requestAnimationFrame(f)};requestAnimationFrame(f);
 try{new PerformanceObserver(l=>{for(const e of l.getEntries())P.lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:false})}catch(e){};return 1})()"""
async def main():
    errs = []; save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json')))
    s = copy.deepcopy(save); s['ch1'] = 0; s['ch2'] = 0; s['chapter'] = 1; s.pop('chase', None); s.pop('bike', None); s['gouki'] = 1; s['sc'].pop('ending', None)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=s)
        cons = []; pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script("window.FFF_MB_DEMO=1;window.FFF_BIKE_BOT='pro';"); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, "window.__evs=[]; var e0=ev; ev=function(k){ window.__evs.push([Math.round(performance.now()),String(k)]); return e0.apply(this,arguments) }; 1")
        if RATE != 1:
            cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': RATE})
        await ev(pg, "W.dlg=true; mbPreload(); 1"); await pg.wait_for_timeout(9000)
        await ev(pg, MON)
        await ev(pg, "sotaShrineSet(); W.ryo.x=548; W.ryo.y=1500; W.aoi.x=584; W.aoi.y=1506; place(W.ryo,0); place(W.aoi,0); camera(true); W.dlg=true; W.cut=true; sotaRackHandoff(function(){ W.dlg=false; bikeChase(function(){ fadeBlack(sotaShrineOff, chapterCard); }, {handoff:1}); }); 'ok'")
        t0 = time.time(); tb = None
        while time.time() - t0 < 120:
            await pg.wait_for_timeout(500)
            evs = json.loads(await ev(pg, "JSON.stringify(window.__evs.map(function(e){return e[1]}))"))
            if 'world:bike:start' in evs and tb is None: tb = time.time()
            if 'world:mb:open' in evs: break
        E = json.loads(await ev(pg, "JSON.stringify(window.__evs)")); M = await pg.evaluate("window.__pm")
        T = {}
        for t, k in E:
            if k not in T: T[k] = t
        def st(a, b2):
            g = [x for x in M['g'] if a <= x[0] < b2]
            if not g: return None
            gaps = sorted(x[1] for x in g); dur = (g[-1][0] - g[0][0]) / 1000 or 1
            spr = sum(x[2] for x in g); cam = sum(x[3] for x in g); any_ = sum(1 for x in g if x[2] or x[3])
            return {'ms': round(dur * 1000), 'raf_fps': round(len(g) / dur, 1), 'gap_p50': gaps[len(gaps) // 2], 'gap_p95': gaps[int(len(gaps) * .95) - 1], 'gap_max': gaps[-1], 'over20': sum(1 for x in gaps if x > 20), 'over34': sum(1 for x in gaps if x > 34),
                    'sprite_upd_fps': round(spr / dur, 1), 'cam_upd_fps': round(cam / dur, 1), 'picture_upd_fps': round(any_ / dur, 1)}
        ks = ['world:sota:rack:cut', 'world:sota:rack:arrive', 'world:sota:rack:strike', 'world:sota:rack:pull', 'world:sota:rack:ride', 'world:bike:start', 'world:mb:open']
        W_ = [('run-in+zoom', ks[0], ks[1]), ('lock cut', ks[1], ks[3]), ('take-out', ks[3], ks[4]), ('hand-off', ks[4], ks[5]), ('ride-off + push-in', ks[5], ks[6])]
        R = {'rate': RATE, 'T': {k: T.get(k) for k in ks}, 'win': {n: st(T.get(a, 0), T.get(b2, 0)) for n, a, b2 in W_},
             'longtasks': [x for x in M['lt'] if x[0] >= T.get(ks[0], 0) - 100 and x[0] < T.get(ks[6], 1e12)][:30], 'errs': errs[:5], 'cons': [c for c in cons if '404' not in c][:5]}
        def runs(a, b2):  # motion runs inside a window: changed frames no more than 40 ms apart; a run's fps = changed frames / run time. Holds = still stretches > 100 ms (deliberate poses)
            ch = [x[0] for x in M['g'] if a <= x[0] < b2 and (x[2] or x[3])]; out = []; holds = []
            if ch:
                s0 = p0 = ch[0]; n = 1
                for t in ch[1:]:
                    if t - p0 <= 40: n += 1
                    else:
                        out.append([s0 - a, p0 - s0, n]); holds.append([p0 - a, t - p0]) if t - p0 > 100 else None; s0 = t; n = 1
                    p0 = t
                out.append([s0 - a, p0 - s0, n])
            return {'runs': [[o[0], o[1], o[2], round(1000 * (o[2] - 1) / o[1], 1) if o[1] > 0 else None] for o in out], 'holds_ms': holds,
                    'ev': [[t - a, k] for t, k in E if a <= t < b2]}
        R['cut_detail'] = runs(T.get(ks[1], 0), T.get(ks[3], 0))
        print(json.dumps(R, indent=1)); json.dump(R, open('/workspace/release-b/logs/lot_perf_%s_%s.json' % (os.environ.get('TAG', 'x'), RATE), 'w'), indent=1)
        await b.close()
asyncio.run(main())
