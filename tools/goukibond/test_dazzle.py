"""gouki-bondchoice route test: arena -> round 1 (forced win) -> drain show -> pull -> gk_stands -> roll -> round two (forced loss) -> Bond
moment -> final round (assist chips; tap each) -> win. usage: bc.py ROOT OUT PATH N [speed=4] [card=0|1 (tap the card instead of FFF_BOND)]"""
import sys, os, json, asyncio, time
sys.path.insert(0, '/workspace/ch1build/run'); sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy'); sys.path.insert(0, '/workspace/ch1build/run/pt'); sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from kb_h import open_game
from h import ev, SLOW
import lib as GK
from playwright.async_api import async_playwright
ROOT, OUT, PATH, N = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]; VID = {}; SPD = float(sys.argv[5]) if len(sys.argv) > 5 else 4; CARD = len(sys.argv) > 6 and sys.argv[6] == '1'
os.makedirs(OUT, exist_ok=True)
async def J(pg, s):
    r = await ev(pg, s)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def main():
    errs = []; res = {}
    async with async_playwright() as p:
        _l = p.chromium.launch
        async def launch(**kw):
            br = await _l(**kw); _nc = br.new_context
            async def nc2(**k):
                k.update(record_video_dir=OUT + '/vid', record_video_size={'width': 390, 'height': 844}); VID['t0'] = time.time(); return await _nc(**k)
            br.new_context = nc2; return br
        p.chromium.launch = launch
        b, ctx, pg = await open_game(p, ROOT, mobile=True, dsf=1, errs=errs)
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        await pg.evaluate(SLOW); await pg.evaluate("window.__setSlow(%s)" % (1 / SPD))
        await ev(pg, GK.CH1)
        await J(pg, "(function(){var B=STORY.bond(SAVE);B.path='%s';B.lock=1;delete B.picks.dg_gouki;delete B.picks.gk_stands;B.px=520;SAVE.gkBC=null;SAVE.gkSaved=null;return 1})()" % ('fierce' if PATH != 'strategic' else 'strategic'))
        await J(pg, "window.__E=[];window.__ctxs=[];(function(){var f0=fight;fight=function(g,bo,c){window.__ctxs.push({grp:g,ctx:c?JSON.parse(JSON.stringify(c)):null});return f0.apply(this,arguments)};window.__T=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{window.__E.push(String(k));if(/gkbc|bond:ask/.test(String(k)))window.__T.push([String(k),Date.now()/1000])}catch(e){}return e0.apply(this,arguments)};return 1})()")
        await J(pg, "window.__SR=[];(function(){var s0=scene;scene=function(id,pre,done,i){try{var L=pathLines(pre);var ln=L[i||0];window.__SR.push((i||0)+'/'+L.length+':'+(ln?String(ln[0])+':'+String(typeof ln[1]==='string'?ln[1]:'fn').slice(0,40):'-'))}catch(e){}return s0.apply(this,arguments)};return 1})()")
        if not CARD: await J(pg, "root.FFF_BOND='%s';1" % PATH)
        await J(pg, "root.FFF_GKBC={saved:%s};1" % json.dumps(N.split(',') if N else []))
        await J(pg, "(function(){SAVE.gouki=0;SAVE.ch1=0;SAVE.gkR2=0;SAVE.gkPh=0;SAVE.gkRevives=0;var S=gymS();GYM_SEALS.forEach(function(k){S.sl[k]=1});S.e.press=1;save();gymGo('arena');return 1})()")
        await pg.wait_for_timeout(2500)
        for i in range(20):
            c = await pg.evaluate(GK.TAPS)
            if not c: break
            await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(800)
        await J(pg, "root.FFF_BOND=null;1") if CARD else None
        pos = await J(pg, "JSON.stringify((function(){var g=W.gymGouki,S=W.S;return {sx:(g.x-W.cam.x)*S,sy:(g.y+60-W.cam.y)*S}})())")
        await pg.touchscreen.tap(pos['sx'], pos['sy'])
        nb = 0; t0 = time.time(); shot = {}; stage = 'r1'; await pg.screenshot(path=OUT + '/00_walk.png'); lastp = 0
        while time.time() - t0 < 300:
            await pg.wait_for_timeout(120)
            if time.time() - lastp > 15:
                lastp = time.time(); print('t', int(time.time()-t0), await J(pg, "JSON.stringify({ev:window.__E.slice(-4),inb:!!(FFF_UI.ST&&FFF_UI.ST.inGame),ins:W.inside&&W.inside.id,dlg:W.dlg,cut:W.cut})"), flush=True); await pg.screenshot(path=OUT + '/zz_%03d.png' % int(time.time()-t0))
            E = await J(pg, "JSON.stringify(window.__E.filter(function(e){return /gkbc|gkr2:(start|end|skip)|bond:(ask|gk_stands)|gkas|gouki:bond:start|dbl:unlock/.test(e)}))")
            def has(k): return any(k in e for e in E)
            if has('world:gkbc:pull') and 'rise' not in shot:
                await pg.wait_for_timeout(1100); await pg.screenshot(path=OUT + '/a0_rise.png'); shot['rise'] = 1
                await J(pg, "window.__FR=[];(function(){var l=performance.now();(function f(t){window.__FR.push(t-l);l=t;if(window.__FR.length<1500&&!window.__FRstop)requestAnimationFrame(f)})(l)})();1")
            if has('world:gkbc:streams') and 'pull' not in shot:
                await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + '/a_pull.png'); shot['pull'] = 1
                await pg.wait_for_timeout(1400); await pg.screenshot(path=OUT + '/a2_drain.png')
            if has('world:bond:ask:gk_stands') and 'card' not in shot:
                await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/b_card.png'); shot['card'] = 1
                if CARD:
                    bt = await pg.evaluate("(p)=>{var b=[...document.querySelectorAll('#wdlg button.bondopt')].filter(e=>e.classList.contains('bond-'+p))[0];if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", PATH)
                    if bt: await pg.touchscreen.tap(*bt); await pg.wait_for_timeout(400); await pg.touchscreen.tap(*bt)
                    continue
            for k in ('tut1', 'tut2', 'tut3'):
                for kind in ('snap', 'tear', 'die'):
                    key = kind + k
                    if has('world:gkbc:%s:%s' % (kind, k)) and key not in shot:
                        await pg.wait_for_timeout(int((160 if kind == 'snap' else 750 if kind == 'tear' else 300) / SPD) + 100); await pg.screenshot(path=OUT + '/c_%s_%s.png' % (kind, k)); shot[key] = 1
            n = await J(pg, "window.__ctxs.length")
            if n > nb and await J(pg, GK.INB):
                c = await J(pg, "JSON.stringify(window.__ctxs[window.__ctxs.length-1])"); nb = n; cx = (c.get('ctx') or {})
                print('battle', n, json.dumps(cx)[:200], flush=True); await pg.wait_for_timeout(1800)
                if cx.get('gkFin'):
                    await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT + '/d_final.png')
                    chips = await J(pg, "JSON.stringify([...document.querySelectorAll('#gkAs .gkAsB')].map(function(e){var r=e.getBoundingClientRect();return {k:e.dataset.k,x:r.x+r.width/2,y:r.y+r.height/2,d:e.disabled}}))")
                    res['chips'] = [c['k'] for c in chips]
                    for ch in chips:
                        for w in range(30):
                            ok = await J(pg, "(function(){var b=FFF_UI.ST.b;return !!(b&&b.turn===0&&!FFF_UI.ST.busy&&FFF_UI.ST.phase==='play')})()")
                            if ok: break
                            await pg.wait_for_timeout(200)
                        before = await J(pg, "JSON.stringify((function(){var b=FFF_UI.ST.b,g=(b.grp&&b.grp[0])||b.s[1];return {stun:g.stun|0,buff:g.buff|0,guard:g.guard|0,mark:g.mark|0,dodge:b.gkDodge|0,turn:b.turn}})())")
                        await pg.touchscreen.tap(ch['x'], ch['y']); await pg.wait_for_timeout(500)
                        after = await J(pg, "JSON.stringify((function(){var b=FFF_UI.ST.b,g=(b.grp&&b.grp[0])||b.s[1];return {stun:g.stun|0,buff:g.buff|0,guard:g.guard|0,mark:g.mark|0,dodge:b.gkDodge|0,turn:b.turn,used:Object.keys(b.gkAsUsed||{})}})())")
                        print('assist', ch['k'], before, '->', after, flush=True); res.setdefault('assist', []).append([ch['k'], before, after])
                        if ch is chips[0]: await pg.screenshot(path=OUT + '/e_assist.png')
                    r = await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'); print('final end', r, flush=True); stage = 'done'; await pg.wait_for_timeout(3000); break
                r = await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'false' if cx.get('gkLoop') else 'true'); print('end', r, flush=True)
                continue
            if 'gouki:bond:start' in ' '.join(E) and 'bond' not in shot:
                await pg.wait_for_timeout(int(2500 / SPD) + 400); await pg.screenshot(path=OUT + '/d_bond.png'); shot['bond'] = 1
            c = await pg.evaluate(GK.TAPS)
            if c and not (c[2] or '').startswith('dbtn:\u201c'): await pg.touchscreen.tap(c[0], c[1])
        res['T'] = await J(pg, 'JSON.stringify(window.__T)'); res['vt0'] = VID.get('t0'); window_fr = await J(pg, 'JSON.stringify(window.__FR||[])'); res['fr'] = window_fr
        st = await J(pg, "JSON.stringify({gkBC:SAVE.gkBC,gkSaved:SAVE.gkSaved,path:STORY.bond(SAVE).path,pick:STORY.bond(SAVE).picks.gk_stands,px:STORY.bond(SAVE).px,gouki:SAVE.gouki,bodies:document.querySelectorAll('.gkr2b.dead').length})")
        res['state'] = st; res['E'] = await J(pg, "JSON.stringify(window.__E.filter(function(e){return /gkbc|bond:gk_stands|bond:gain|bond:pick|gkas|gkr2:(start|end)|fn:err/.test(e)}))")
        print('STATE', json.dumps(st)); print('SR', await J(pg, "JSON.stringify(window.__SR.slice(0,80))")); print('EVS', res['E']); print('RESULT', stage, 'ERRS', len(errs), errs[:5]); await b.close()
        json.dump(res, open(OUT + '/res.json', 'w'), indent=1)
asyncio.run(main())
