#!/workspace/pwenv/bin/python3
"""true pause (Erik t1750u): the app going to the background (hide / pagehide) holds EVERYTHING and resume continues exactly where it left off.
Covers: one game clock (setTimeout / setInterval / FFF_NOW), the silhouette intro (clock + audio), the word crawl, the gym drag scene,
CSS animations, an iOS page drop (reload) mid-intro and mid-scene landing on the Title Screen (v6.7.45), strike modules no longer skip on hide, and a guard that fails when new
raw (native) timers bypass the scheduler.
usage: test_pause.py <worktree> [port]"""
import asyncio, sys, json, os, re
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
HOOK = """(function(){ var v; Object.defineProperty(window,'FFFSilIntro',{configurable:true,get:function(){return v},set:function(x){ v=x; try{ var p0=x.Player.prototype.play; x.Player.prototype.play=function(a){ window.__sp={player:this}; return p0.call(this,a) } }catch(e){} }}) })()"""
async def hide(pg, on):
    await pg.evaluate("(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'}); if(h){window.dispatchEvent(new Event('pagehide'));} document.dispatchEvent(new Event('visibilitychange')); if(!h) window.dispatchEvent(new Event('pageshow'));}", on)
async def resume(pg):
    await hide(pg, False); await pg.wait_for_timeout(150)
    await pg.evaluate("document.getElementById('holdResume')&&document.getElementById('holdResume').click()"); await pg.wait_for_timeout(100)
SIL = "(function(){var s=window.__sp&&window.__sp.player; return s?{t:+s.t.toFixed(3),run:!!s.running,ctx:s.audio&&s.audio.ctx?s.audio.ctx.state:null}:null})()"
STATE = "(function(){var ev=(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.events)||[]; var d=document.getElementById('wdlg'); return {held:!!root.FFF_HELD, dlg:d&&d.classList.contains('on')?d.innerText.slice(0,40):'', cb:(W.cutB||[]).map(function(s){return [Math.round(s.x),Math.round(s.y)]}), r:W.ryo?[Math.round(W.ryo.x),Math.round(W.ryo.y)]:[0,0], crawl:ev.filter(function(e){return /^world:crawl:beat/.test(e)}).length, gen:W.scGen|0, ev:ev}})()"
TITLE = "(function(){var t=document.getElementById('title');return !!t&&t.classList.contains('on')&&!document.documentElement.classList.contains('svboot')&&!!document.getElementById('btnNew')&&!window.FFF_SV_BOOTED&&localStorage.getItem('fff_bootload')===null})()"
async def newpage(p, query='', hook=True):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    if hook: await ctx.add_init_script(HOOK)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html{query}'); await pg.wait_for_timeout(2800)
    return b, ctx, pg, errs
def numstrip(path):
    s = open(path).read(); return s
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ---- A: one clock (timers, intervals, FFF_NOW) ----
        b, ctx, pg, errs = await newpage(p, hook=False)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg, 8)
        await pg.evaluate("""(function(){ window.__T={fired:0, iv:0, at:null}; setTimeout(function(){ __T.fired=Date.now(); }, 2500); setInterval(function(){ __T.iv++; }, 200); window.__t0=Date.now(); })()""")
        await pg.wait_for_timeout(1000)
        n0 = await ev(pg, "FFF_NOW()"); iv0 = await pg.evaluate("__T.iv")
        await hide(pg, True); await pg.wait_for_timeout(100)
        iv1 = await pg.evaluate("__T.iv"); n1 = await ev(pg, "FFF_NOW()")
        await pg.wait_for_timeout(5000)
        n2 = await ev(pg, "FFF_NOW()"); iv2 = await pg.evaluate("__T.iv"); fired = await pg.evaluate("__T.fired")
        ok('A1 hold: FFF_NOW does not advance in 5 s of hide', abs(n2 - n1) < 5, (n1, n2))
        ok('A2 hold: setInterval does not tick while hidden', iv2 == iv1, (iv1, iv2))
        ok('A3 hold: a 2.5 s timer armed 1 s earlier has not fired during the 5 s hide', fired == 0, fired)
        await resume(pg); await pg.wait_for_timeout(300)
        ok('A4 resume: the timer has not fired yet (1.5 s left, not 0)', await pg.evaluate("__T.fired") == 0)
        await pg.wait_for_timeout(1700)
        f = await pg.evaluate("__T.fired"); t0 = await pg.evaluate("window.__t0")
        ok('A5 resume: it fires after the remaining ~1.5 s (total real time >= 2.5 s + the 5 s hold)', f > 0 and (f - t0) > 6900 and (f - t0) < 9500, (f - t0) if f else f)
        ok('A6 resume: intervals tick again', await pg.evaluate("__T.iv") > iv2)
        # CSS animation + transition hold
        await pg.evaluate("""(function(){ var s=document.createElement('style'); s.textContent='@keyframes pz{from{transform:translateX(0)}to{transform:translateX(100px)}}#pzt{position:fixed;left:0;top:0;width:10px;height:10px;background:red;animation:pz 3s linear infinite}'; document.head.appendChild(s); var d=document.createElement('div'); d.id='pzt'; document.body.appendChild(d); })()""")
        await pg.wait_for_timeout(400)
        await hide(pg, True); await pg.wait_for_timeout(100)
        x1 = await pg.evaluate("document.getElementById('pzt').getBoundingClientRect().left"); st = await pg.evaluate("document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.id==='pzt')[0].playState")
        await pg.wait_for_timeout(1500)
        x2 = await pg.evaluate("document.getElementById('pzt').getBoundingClientRect().left")
        ok('A7 hold: a CSS animation stands still (paused)', st == 'paused' and abs(x2 - x1) < 0.5, (st, x1, x2))
        await resume(pg); await pg.wait_for_timeout(600)
        x3 = await pg.evaluate("document.getElementById('pzt').getBoundingClientRect().left")
        ok('A8 resume: the CSS animation continues from where it stopped', x3 > x2 and x3 - x2 < 60, (x2, x3))
        await b.close()
        # ---- B: the silhouette intro ----
        b, ctx, pg, errs = await newpage(p)
        await pg.evaluate("WORLD_API.freshEnter()"); await pg.wait_for_function("window.__sp&&window.__sp.player.t>2.0", timeout=20000)
        s0 = await ev(pg, SIL); await hide(pg, True); await pg.wait_for_timeout(100)
        s1 = await pg.evaluate(SIL); await pg.wait_for_timeout(7000); s2 = await pg.evaluate(SIL)
        ok('B1 intro hold: the intro clock does not move in 7 s of hide', abs(s2['t'] - s1['t']) < 0.05, (s1, s2))
        ok('B2 intro hold: its own audio context is suspended', s2['ctx'] == 'suspended', s2)
        await resume(pg); await pg.wait_for_timeout(100); s3 = await pg.evaluate(SIL)
        ok('B3 intro resume: no jump on the first frames (< 0.3 s)', 0 <= s3['t'] - s2['t'] < 0.3, (s2, s3))
        await pg.wait_for_timeout(1200); s4 = await pg.evaluate(SIL)
        ok('B4 intro resume: plays on at normal speed, audio running', 0.8 < s4['t'] - s3['t'] < 1.6 and s4['ctx'] == 'running', (s3, s4))
        # reload (iOS drops the page) mid intro
        await hide(pg, True); await pg.wait_for_timeout(150)
        mk = await pg.evaluate("localStorage.getItem('fff_bootload')")
        ok('B5 no auto-resume mark written while the intro runs', mk is None, mk or '')
        await pg.evaluate("delete document.hidden; delete document.visibilityState")
        await pg.reload(); await pg.wait_for_timeout(4500)
        evs = (await ev(pg, STATE))['ev']
        ok('B6 after the drop: the Title Screen, no auto-resume into the opening', (await pg.evaluate(TITLE)) and not any(e.startswith('world:silintro:resume:') or e.startswith('world:bootload:ok') for e in evs), [e for e in evs if 'resume' in e or 'bootload' in e])
        ok('B7 after the drop: the intro does not start by itself', (await pg.evaluate(SIL)) is None and not await pg.evaluate("!!document.querySelector('.fff-silintro')"))
        # visible again without a reload removes the mark
        await pg.evaluate("localStorage.setItem('fff_bootload', JSON.stringify({s:'open',t:Date.now(),k:'sil',sil:3}))")
        await pg.evaluate("window.dispatchEvent(new Event('pageshow'))")
        ok('B8 page came back (no drop): a stale mark is cleared', await pg.evaluate("localStorage.getItem('fff_bootload')") is None)
        await pg.evaluate("localStorage.setItem('fff_bootload', JSON.stringify({s:'open',t:Date.now(),k:'sil',sil:3}))")
        await pg.reload(); await pg.wait_for_timeout(4500)
        evs = (await ev(pg, STATE))['ev']
        ok('B9 a stale auto-resume mark from an older build is discarded on boot (Title Screen)', (await pg.evaluate(TITLE)) and 'world:bootload:open:discarded' in evs, [e for e in evs if 'bootload' in e])
        await b.close()
        # ---- C: the gym drag scene (hold mid-drag, then completes) ----
        b, ctx, pg, errs = await newpage(p)
        await pg.evaluate("WORLD_API.freshEnter()"); await pg.wait_for_selector('.fff-silintro button', timeout=10000); await pg.wait_for_timeout(1200)
        await pg.click('.fff-silintro button')
        async def nextclick():
            await pg.evaluate("(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(x){return /Next|OK/.test(x.textContent)&&x.offsetParent}); if(b) b.click()})()")
        # advance the narration, then wait for the drag (cutB moves)
        import time; t0 = time.time(); y0 = None
        while time.time() - t0 < 25:
            await pg.wait_for_timeout(250); await nextclick()
            st = await ev(pg, STATE)
            if st['cb'] and st['cb'][0][1] < 1300 and st['cb'][0][1] > 1245: break
        s_a = await ev(pg, STATE)
        ok('C0 reached the drag (minions mid-walk)', 1245 < s_a['cb'][0][1] < 1300, s_a['cb'])
        await hide(pg, True); await pg.wait_for_timeout(100); s_h = await ev(pg, STATE)
        await pg.wait_for_timeout(8000); s_h2 = await ev(pg, STATE)
        ok('C1 hold: minions and Ryo do not move in 8 s', s_h['cb'] == s_h2['cb'] and s_h['r'] == s_h2['r'], (s_h['cb'], s_h2['cb']))
        ok('C2 hold: the scene step does not advance (same dialog, same generation)', s_h['dlg'] == s_h2['dlg'] and s_h['gen'] == s_h2['gen'] and len(s_h['ev']) == len(s_h2['ev']), (len(s_h['ev']), len(s_h2['ev'])))
        await resume(pg); await pg.wait_for_timeout(200); s_r = await ev(pg, STATE)
        ok('C3 resume: continues from the same spot (no skipped steps)', abs(s_r['cb'][0][1] - s_h['cb'][0][1]) < 30 and s_r['cb'][0][1] <= s_h['cb'][0][1], (s_h['cb'][0], s_r['cb'][0]))
        got = False
        for i in range(60):
            await pg.wait_for_timeout(300); await nextclick(); st = await ev(pg, STATE)
            if 'Ota' in st['dlg'] or 'PUT HIM DOWN' in st['dlg'] or 'Tanaka' in st['dlg']: got = True; break
        ok('C4 the scene plays on to its next lines after the hold', got, st['dlg'])
        # drop (reload) mid scene -> the Title Screen (v6.7.45)
        await hide(pg, True); await pg.wait_for_timeout(150)
        mk = await pg.evaluate("localStorage.getItem('fff_bootload')")
        ok('C5 no auto-resume mark written mid scene', mk is None, mk or '')
        await pg.evaluate("delete document.hidden; delete document.visibilityState"); await pg.reload(); await pg.wait_for_timeout(5000)
        st = await ev(pg, STATE); evs = st['ev']
        ok('C6 after the drop: the Title Screen, no auto-resume into the scene', (await pg.evaluate(TITLE)) and not any(e.startswith('world:silintro:resume:') or e.startswith('world:bootload:ok') for e in evs) and (await pg.evaluate("!document.querySelector('.fff-silintro')")), [e for e in evs if 'resume' in e or 'bootload' in e])
        await b.close()
        # ---- D: the word crawl ----
        b, ctx, pg, errs = await newpage(p, '?silintro=0', hook=False)
        await pg.evaluate("WORLD_API.freshEnter()"); await pg.wait_for_function("document.getElementById('wcrawl')&&document.getElementById('wcrawl').className.indexOf('on')>=0", timeout=15000)
        await pg.wait_for_timeout(3600); s0 = await ev(pg, STATE)
        await hide(pg, True); await pg.wait_for_timeout(100); s1 = await ev(pg, STATE); await pg.wait_for_timeout(9000); s2 = await ev(pg, STATE)
        ok('D1 crawl hold: no beat advances in 9 s', s1['crawl'] == s2['crawl'] and len(s1['ev']) == len(s2['ev']), (s1['crawl'], s2['crawl']))
        await resume(pg); await pg.wait_for_timeout(5500); s3 = await ev(pg, STATE)
        ok('D2 crawl resume: continues with the next beat(s), not past the end', s2['crawl'] < s3['crawl'] <= s2['crawl'] + 3 and 'world:crawl:end' not in s3['ev'][-8:], (s2['crawl'], s3['crawl']))
        await b.close()
    # ---- E: static guards ----
    src = open(str(root / 'index.html')).read()
    ok('E1 strike modules never skip to the end on hide', not re.search(r"if \(document\.hidden\) \{ ev\([^;]*?\); finish\(true\); \}", src))
    n = len(re.findall(r"FFF_NATIVE_(?:TO|CI|SI|CII)", src))
    base = int(open(str(root / 'tools/savesolid/pause_guard.txt')).read().split()[0])
    ok('E2 guard: no new raw timers bypass the scheduler (FFF_NATIVE_* uses = %d, allowed %d)' % (n, base), n <= base, 'new raw timer use: route it through setTimeout/setInterval, or raise pause_guard.txt on purpose after review')
    raw = re.findall(r"\b_(?:to|si)\(", src)
    ok('E3 guard: the scheduler internals (_to/_si) stay inside the hold block', len(raw) <= 8, len(raw))
    print('RESULT %d/%d' % (sum(1 for r in RES if r[0]), len(RES)))
    sys.exit(0 if all(r[0] for r in RES) else 1)
asyncio.run(main())
