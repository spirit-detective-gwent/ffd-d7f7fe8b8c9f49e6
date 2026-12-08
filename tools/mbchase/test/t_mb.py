#!/workspace/pwenv/bin/python3
"""bike-merge play-through: t_mb.py live|resume|c2|lose|reload [outdir]. PT_SPEED=4 for the harness-only 4x clock. FFF_MB_DEMO/FFF_BIKE_BOT drive the chase + station."""
import asyncio, sys, os, json, time, copy
sys.path.insert(0, '/workspace/bike-merge/harness')
import h
from h import ev, skipall, newpage, boot, HUSH
from playwright.async_api import async_playwright
TREE = os.environ.get('SITE', '/workspace/bike-merge/wt'); MODE = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/bike-merge/shots/' + MODE
os.makedirs(OUT, exist_ok=True); RES = {'mode': MODE, 'speed': os.environ.get('PT_SPEED', '1'), 'checks': []}
def chk(n, ok, info=''):
    RES['checks'].append([n, bool(ok), info]); print(('PASS ' if ok else 'FAIL ') + n + ('' if ok else '  ' + json.dumps(info, default=str)[:700]), flush=True)
HOOK = """(function(){ if (window.__evs) return 1; window.__evs = []; var e0 = ev; ev = function (k) { try { window.__evs.push([Math.round(performance.now()), String(k)]); } catch (x) {} return e0.apply(this, arguments); }; return 1 })()"""
PROBE = """JSON.stringify({bike:!!W.bike, dlg:!!W.dlg, cut:!!W.cut, chap:!!document.getElementById('wchap'), bkui:!!document.getElementById('bkui'), fr:!!document.getElementById('mbfr'),
 frv:(function(){var f=document.getElementById('mbfr');return f?f.style.visibility+'/'+f.style.opacity:null})(), ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)], aoi:[Math.round(W.aoi.x),Math.round(W.aoi.y)],
 ch1:SAVE.ch1|0, chase:SAVE.chase|0, chk:SAVE.chk||null, c2:typeof c2On==='function'&&!!c2On(), stn:!!(W.bike&&W.bike.stn), ln:(document.querySelector('#wdlg')||{dataset:{}}).dataset.ln, wvis:(document.getElementById('world')||{style:{}}).style.visibility})"""
ADV = """(()=>{const vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden';
 const d=document.querySelector('#wdlg.on'); if(d){const bs=[...d.querySelectorAll('button')].filter(e=>vis(e)&&!e.classList.contains('wauto')); const e=bs.length?bs[bs.length-1]:d; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,'dlg:'+(e.textContent||'').trim().slice(0,30)];}
 const c=document.querySelector('#wchap button[data-c="c2"]')||[...document.querySelectorAll('#wchap button')].filter(vis).pop(); if(c&&vis(c)){const r=c.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,'chap:'+(c.textContent||'').trim().slice(0,30)];}
 const b=[...document.querySelectorAll('button')].filter(e=>vis(e)&&/^(Skip|Ride|Continue|OK|Nice)/.test((e.textContent||'').trim())&&!e.closest('#wlvc')); if(b.length){const r=b[0].getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,'btn:'+b[0].textContent.trim().slice(0,30)];}
 return null})()"""
async def J(pg, c):
    r = await ev(pg, c); return json.loads(r) if isinstance(r, str) else r
async def main():
    errs, cons = [], []
    save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json')))
    async with async_playwright() as p:
        VID = os.environ.get('VIDEO'); RES['tcreate'] = time.time()
        if MODE in ('live', 'lose'):
            s = copy.deepcopy(save); s['ch1'] = 0; s['ch2'] = 0; s['chapter'] = 1; s.pop('chase', None); s.pop('bike', None); s['gouki'] = 1; s['sc'].pop('ending', None)
            b, ctx, pg = await newpage(p, PORT, TREE, errs, save=s, video=VID)
        elif MODE in ('resume', 'c2', 'reload'):
            s = copy.deepcopy(save); s['ch1'] = 0; s['chapter'] = 1; s['ch2'] = 0; s.pop('chase', None); s.pop('bike', None); s['gouki'] = 1; s.setdefault('sc', {})['ending'] = 1; s['ch2'] = 0
            if MODE == 'c2': s['ch1'] = 1
            b, ctx, pg = await newpage(p, 0 or PORT, TREE, errs, save=s)
        else:
            b, ctx, pg = await newpage(p, PORT, TREE, errs)
        pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script("window.FFF_MB_DEMO=1;window.FFF_BIKE_BOT='pro';window.FFF_MB_TEST=1;" )
        await pg.reload(); await pg.wait_for_timeout(2500)
        if MODE in ('resume', 'reload'):
            await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await ev(pg, "root.FFF_NO_TUT=1")
        else:
            await boot(pg, cont=True)
        await ev(pg, HOOK)
        if MODE in ('live', 'lose'):
            await pg.wait_for_timeout(1500); await ev(pg, HUSH)
            await ev(pg, "sotaShrineSet(); W.ryo.x=548; W.ryo.y=1500; W.aoi.x=584; W.aoi.y=1506; place(W.ryo,0); place(W.aoi,0); camera(true); W.dlg=true; sotaSndEngine('on'); sotaRackHandoff(function(){ W.dlg=false; bikeChase(function(){ sotaKbKeyItem(); fadeBlack(sotaShrineOff, chapterCard); }, {handoff:1}); }); 1")
        if MODE == 'c2':
            await ev(pg, "c2Begin(false); 1")
        t0 = time.time(); seen = {}; last = None; shots = set(); reloaded = False; lim = 600
        while time.time() - t0 < lim:
            await pg.wait_for_timeout(250)
            try: pr = await J(pg, PROBE)
            except Exception as e: print('probe err', e); continue
            evs = await J(pg, "JSON.stringify((window.__evs||[]).map(function(e){return e[1]}))")
            for k in ('world:sota:rack:start', 'world:mb:preload', 'world:mb:warm', 'world:mb:seat', 'world:mb:snd:start', 'world:bike:start', 'world:mb:zoom:1', 'world:mb:zoom:2', 'world:mb:open', 'world:mb:go', 'world:mb:station', 'world:bike:board', 'world:bike:close', 'world:mb:drop', 'world:mb:off', 'world:chase:checkpoint', 'world:chase:resume', 'world:mb:reset', 'world:mb:ride', 'world:mb:end', 'world:mb:frame:timeout'):
                if k not in seen and any(e.startswith(k) for e in evs): seen[k] = round(time.time() - t0, 1); RES.setdefault('abs', {})[k] = round(time.time() - RES['tcreate'], 2); print('ev', k, seen[k], flush=True)
            for k, cond in (('rack', 'world:sota:rack:arrive' in evs), ('takeout', 'world:mb:snd:start' in evs), ('ride', 'world:mb:ride' in evs), ('zoom1', 'world:mb:zoom:1' in evs), ('zoom2', 'world:mb:zoom:2' in evs), ('chase', pr['frv'] and pr['frv'].startswith('visible')), ('station', pr['stn'])):
                if cond and k not in shots: shots.add(k); await pg.wait_for_timeout(600 if k != 'chase' else 4000); await pg.screenshot(path=os.path.join(OUT, k + '.png'))
            if MODE == 'reload' and not reloaded and pr['frv'] and pr['frv'].startswith('visible'):
                await pg.wait_for_timeout(3000); reloaded = True; print('RELOAD mid-chase', flush=True)
                st = json.loads(await pg.evaluate("localStorage.getItem('fff_world')") or '{}'); chk('checkpoint saved at the ride-out', (st.get('chk') or {}).get('at') == 'pickup', st.get('chk'))
                await pg.reload(); await pg.wait_for_timeout(2600); await pg.touchscreen.tap(195, 420); await pg.evaluate('WORLD_API.enter(true)'); await pg.wait_for_timeout(1500); await ev(pg, HOOK); seen.clear(); continue
            if MODE == 'lose' and pr['frv'] and pr['frv'].startswith('visible') and 'lost_done' not in shots:
                fr = [f for f in pg.frames if 'chase/index.html' in f.url][0]
                if 'lost_forced' not in shots:
                    ph = await fr.evaluate("window.__P7?__P7.S.phase:''")
                    if ph == 'ride' and await fr.evaluate("__P7.S.t") > 12:
                        await fr.evaluate("(()=>{const S=__P7.S;S.bLock=true; S.bd=S.d+120*__P7.PXM; S.sprint=0; S.xhold=0; S.brk=0; S.shv=0; S.xgrace=0; return 1})()"); shots.add('lost_forced'); print('forced gap', flush=True)
                else:
                    ph = await fr.evaluate("window.__P7?__P7.S.phase:''")
                    if ph == 'lost':
                        await pg.wait_for_timeout(1500); await pg.screenshot(path=os.path.join(OUT, 'lost.png'))
                        await pg.touchscreen.tap(195, 141); await pg.wait_for_timeout(800)
                        ph2 = await fr.evaluate("(()=>{const S=__P7.S;return S.phase+' d='+Math.round(S.d)+' t='+S.t.toFixed(1)})()"); print('after retry', ph2, flush=True); RES['retry'] = ph2
                        shots.add('lost_done'); await pg.screenshot(path=os.path.join(OUT, 'retry.png'))
            if pr['c2'] or (MODE in ('live', 'lose', 'resume', 'reload') and pr['chap'] and 'world:bike:close' in evs):
                await pg.screenshot(path=os.path.join(OUT, 'end.png')); break
            a = await pg.evaluate(ADV)
            if a and time.time() - getattr(main, 'lt', 0) > 0.7:
                await pg.touchscreen.tap(a[0], a[1]); main.lt = time.time()
            if int(time.time() - t0) % 10 == 0 and int(time.time() - t0) != getattr(main, 'pl', -1): main.pl = int(time.time() - t0); print('t', main.pl, json.dumps(pr), evs[-4:], flush=True)
        pr = await J(pg, PROBE); RES['seen'] = seen; RES['end'] = pr
        evs = await J(pg, "JSON.stringify(window.__evs||[])")
        json.dump(evs, open(os.path.join(OUT, 'evs.json'), 'w'))
        need = ['world:mb:preload', 'world:mb:seat', 'world:bike:start', 'world:mb:zoom:1', 'world:mb:zoom:2', 'world:mb:open', 'world:mb:station', 'world:bike:close', 'world:mb:drop']
        if MODE in ('live', 'lose'): need = ['world:sota:rack:start', 'world:mb:warm', 'world:mb:snd:start'] + need
        chk('sequence events', all(k in seen for k in need), {k: seen.get(k) for k in need})
        if MODE == 'lose': chk('LOST + retry restarted the chase', any(k == 'world:mb:reset:lost' for t, k in json.loads(json.dumps(evs))) and str(RES.get('retry', '')).split(' ')[0] in ('intro', 'ride', 'park'), RES.get('retry'))
        for i in range(40):
            st = json.loads(await pg.evaluate("localStorage.getItem('fff_world')") or '{}')
            if st.get('chase') == 1 and not st.get('chk'): break
            await pg.wait_for_timeout(500)
        RES['save_wait'] = i
        chk('SAVE.chase stored, no checkpoint left', st.get('chase') == 1 and not st.get('chk'), {k: st.get(k) for k in ('chase', 'chk', 'ch1', 'bike')})
        chk('ended at the Ch1 card / Ch2', pr['chap'] or pr['c2'], pr)
        chk('no chase frame / bkui left', not pr['fr'] or not pr['bkui'], pr)
        E = [e for e in errs if '404' not in e]; C = [c for c in cons if '404' not in c and 'Failed to load resource' not in c]
        chk('0 page errors', not E, E[:5]); chk('0 console errors', not C, C[:5])
        vp = None
        try: vp = await pg.video.path() if VID else None
        except Exception: pass
        await ctx.close(); await b.close(); RES['video'] = vp
    json.dump(RES, open(os.path.join(OUT, 'res.json'), 'w'), indent=1, default=str)
    print('RESULT %s %d/%d' % (MODE, sum(1 for c in RES['checks'] if c[1]), len(RES['checks'])), flush=True)
from srv import serve
PORT = serve(TREE)
asyncio.run(main())
