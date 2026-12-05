#!/workspace/pwenv/bin/python3
"""chase-handoff harness (Erik t1331u). usage: test_ch.py <tree> repro|lvl|chase|resume|prompt [outdir]   (PT_SPEED=4 for 4x; the chase itself always runs 1x)
lvl    : Gouki fight with a forced Bond Lv 5 mid-fight -> the card must not show during the shrine / pickup / chase, shows after, 'Nice!' dismisses by a real tap
chase  : the chase starts at the scooter pickup (no jump back to the shrine), camera on the pair, finishes at the station (bot)
resume : a save with Gouki down + chase not done -> loads at the pickup spot, ready to ride; ride -> station -> Ch2
prompt : same save -> the Journal 'Continue to Chapter Two' -> the chase -> Ch2"""
import asyncio, sys, os, json, time
sys.path.insert(0, '/workspace/ch1build/run'); import speed; speed.install()
TREE = os.path.abspath(sys.argv[1]); MODE = sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else '/workspace/chase-handoff/shots'
os.makedirs(OUT, exist_ok=True)
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(TREE, 'tools/rcfix')); import h
sys.path.insert(0, '/workspace/ch1build/run/pt'); import lib as GK
SAVEF = os.environ.get('CH_SAVE', '/workspace/chase-handoff/run/midchase_save.json')
RES = {'mode': MODE, 'speed': speed.F, 'checks': [], 'log': []}
def chk(name, ok, info=''):
    RES['checks'].append([name, bool(ok), info]); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + json.dumps(info, default=str)[:600]), flush=True)
def log(*a): s = ' '.join(str(x) for x in a); RES['log'].append(s); print(s, flush=True)
EVHOOK = """(function(){ if (FFF_UI.__ch) return 1; FFF_UI.__ch = 1; var f = FFF_UI.ev; window.__evs = [];
  FFF_UI.ev = function (k) { try { window.__evs.push(String(k)); } catch (e) {} return f.apply(this, arguments); }; return 1 })()"""
PROBE = """JSON.stringify({bike:!!W.bike, ph:W.bike&&W.bike.ph, s:W.bike?Math.round(W.bike.s):null, lvc:!!document.querySelector('#wlvc.on'), q:(root.FFF_LVC?FFF_LVC.queue():[]),
  dlg:!!W.dlg, cut:!!W.cut, busy:!!W.busy, chap:!!document.getElementById('wchap'), bkui:!!document.getElementById('bkui'), ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)], aoi:[Math.round(W.aoi.x),Math.round(W.aoi.y)],
  cam:[Math.round(W.cam.x),Math.round(W.cam.y)], rs:[Math.round((W.ryo.x-W.cam.x)*W.S),Math.round((W.ryo.y-W.cam.y)*W.S)], ch1:SAVE.ch1|0, gouki:SAVE.gouki|0, chase:SAVE.chase|0, c2:typeof c2On==='function'&&!!c2On(), inside:W.inside&&W.inside.id})"""
async def P(g): return json.loads(await g.ev(PROBE))
async def shot(g, name): p = os.path.join(OUT, name + '.png'); await g.pg.screenshot(path=p); log('shot', p)
async def ch1_boot(g):
    pg = g.pg; await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(false)"); await g.wait(2500); await g.skipall(); await g.ev("root.FFF_NO_TUT=1")
    await g.ev(GK.KILLOPEN); await g.wait(800); await g.skipall(); await g.ev(GK.KILLOPEN); await g.ev(GK.CH1); await g.hush(); await g.wait(800)
TAPS_NOLV = GK.TAPS.replace("var b=[...document.querySelectorAll('button')]", "var b=[...document.querySelectorAll('button')].filter(e=>!e.closest('#wlvc'))")
async def finale(g, lv_at=None, stop_on_bike=False, max_steps=2400):
    """Gouki finale like lib.finale, but: optional forced level-up in the first battle; never taps the level card; records the card vs the chase."""
    await g.ev("window.__ctxs=[]; (function(){var f0=fight; if(fight.__c)return 1; fight=function(a,b2,c){try{window.__ctxs.push({grp:a,boss:b2,ctx:c})}catch(e){}return f0.apply(this,arguments)}; fight.__c=1; return 1})()")
    await g.ev("(function(){var gg=W.gymGouki; if(gg){W.ryo.x=gg.x; W.ryo.y=gg.y+260; place(W.ryo,0); camera(true);} W.gymBossBusy=0; W.cool=0; gymBoss(); return 1})()")
    nb = 0; rec = {'lvc_in_bike': 0, 'lvc_before_bike': 0, 'bike_seen': 0, 'first_bike': None, 'card': False, 'lv_forced': False, 'lvc_shots': 0}
    for i in range(max_steps):
        await g.wait(250)
        p = await P(g)
        if p['bike'] or p['bkui']:
            rec['bike_seen'] += 1
            if rec['first_bike'] is None: rec['first_bike'] = p; await g.wait(60); await shot(g, 'chase_start_' + MODE); rec['first_bike_shot'] = await P(g)
            if stop_on_bike: return rec
        if p['lvc']:
            if p['bike'] or p['bkui']: rec['lvc_in_bike'] += 1
            elif rec['bike_seen'] == 0: rec['lvc_before_bike'] += 1
            if rec['lvc_shots'] == 0: rec['lvc_shots'] = 1; await shot(g, 'lvcard_' + MODE); rec['lvc_state'] = p
        if p['chap']: rec['card'] = True; break
        n = await g.ev("window.__ctxs.length")
        if n > nb and await g.ev(GK.INB):
            await g.wait(1200); ctx = json.loads(await g.ev("JSON.stringify(window.__ctxs[window.__ctxs.length-1])"))
            c = ctx.get('ctx') or {}; win = not c.get('gkLoop')
            if lv_at and not rec['lv_forced']:
                rec['lv_forced'] = await g.ev("(function(){root.partyCheer(%d,%d); return JSON.stringify(FFF_LVC.queue())})()" % (lv_at, lv_at - 1)); log(' forced level-up in battle', rec['lv_forced'])
                await g.wait(1500); rec['lvc_during_fight'] = await g.ev("!!document.querySelector('#wlvc.on')")
            r = await g.pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true' if win else 'false')
            log(' battle', nb + 1, json.dumps(c)[:80], 'win' if win else 'lose', r); nb = n; continue
        if await g.ev("!!(document.getElementById('wpause')&&document.getElementById('wpause').className)"): await g.ev("try{phClose()}catch(e){};1"); continue
        t = await g.pg.evaluate(TAPS_NOLV)
        if t: await g.pg.touchscreen.tap(t[0], t[1])
    rec['end'] = await P(g); return rec
async def lvc_tap(g, tag):
    """the level card: wait for it, shoot it, real touch tap on its button, check it is gone"""
    t0 = time.time(); seen = None
    while time.time() - t0 < 40 / max(1, speed.WF[0]) + 20:
        p = await P(g)
        if p['lvc']: seen = p; break
        if p['chap']: await g.pg.evaluate(TAPS_NOLV) and None
        await g.wait(250)
    if not seen: return None, None
    await g.wait(1200); await shot(g, 'lvcard_after_chase_' + tag)
    b = await g.ev("JSON.stringify((function(){var b=document.querySelector('#wlvc .wnext'); if(!b) return null; var r=b.getBoundingClientRect(); var x=r.x+r.width/2, y=r.y+r.height/2, top=document.elementFromPoint(x,y); return {x:x,y:y,txt:b.textContent,dis:b.disabled,top:top&&(top.id||top.className||top.tagName),hit:top===b||b.contains(top)}})())")
    b = json.loads(b); log(' card button', b)
    await g.pg.touchscreen.tap(b['x'], b['y']); await g.wait(120); await shot(g, 'lvcard_dismiss_' + tag)
    await g.wait(900); gone = not (await P(g))['lvc']
    return b, gone
CHASE_NOT_DONE = """(function(){ var S=SAVE; S.intro=1; S.sc=S.sc||{}; S.sc.nurse=1; S.sc.after=1; S.mb=S.mb||{}; ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){S.mb[k]=1});
  S.bond=S.bond||{}; if(!S.bond.path){S.bond.path='fierce';S.bond.lock=1;} S.gouki=1; S.dbl=1; S.seal=Math.max(S.seal|0,1); delete S.ch1; delete S.chase; delete S.bike; S.chapter=1; save(); return JSON.stringify({gouki:S.gouki,ch1:S.ch1||0})})()"""
async def main():
    async with h.Game(out=OUT) as g:
        errs = g.errs if hasattr(g, 'errs') else []
        cons = []; g.pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await ch1_boot(g); await g.ev(EVHOOK); log('bike_1x', await speed.bike_1x(g.pg))
        if MODE in ('repro', 'lvl', 'chase'):
            fo, ar = await GK.to_arena(g); log('arena', ar.get('in') if isinstance(ar, dict) else ar)
            await g.ev("root.FFF_BIKE_BOT='pro';1")
            rec = await finale(g, lv_at=5 if MODE != 'chase' else None)
            log('rec', json.dumps(rec, default=str)[:1500])
            fb = rec.get('first_bike') or {}
            if MODE in ('repro', 'lvl'):
                chk('level card never shows during the fight', not rec.get('lvc_during_fight'), rec.get('lvc_during_fight'))
                chk('level card never shows over the chase', rec['lvc_in_bike'] == 0, rec['lvc_in_bike'])
                chk('level card never shows before the chase (shrine / pickup)', rec['lvc_before_bike'] == 0, [rec['lvc_before_bike'], rec.get('lvc_state')])
                chk('the chase ran and the Chapter One card came up', rec['bike_seen'] > 0 and rec['card'], [rec['bike_seen'], rec['card']])
                chk('level 5 still queued after the chase', 5 in (await P(g))['q'] or rec['lvc_in_bike'] > 0, (await P(g))['q'])
                # free roam after the chapter card (tap elsewhere), then the card shows and a real tap dismisses it
                await g.wait(1200); await g.pg.touchscreen.tap(195, 120); await g.wait(2500)
                b, gone = await lvc_tap(g, MODE)
                chk('level card shows once free after the chase', b is not None, b)
                chk("level card button is on top and dismisses by a real tap", b and b['hit'] and gone, [b, gone])
            if MODE in ('repro', 'chase'):
                chk('chase starts at the scooter pickup, not the shrine', fb and fb['ryo'][1] > 3300, fb)
                s1 = rec.get('first_bike_shot') or {}
                chk('camera on the riders at the chase start', s1 and 0 < s1['rs'][0] < 390 and 0 < s1['rs'][1] < 844, s1.get('rs'))
                chk('chase reached the station + Chapter One card', rec['card'], rec.get('end'))
        elif MODE == 'mksave':  # a real save from the live flow, cut off at the chase start (the app closed mid-chase, like Erik's)
            fo, ar = await GK.to_arena(g); await g.ev("root.FFF_BIKE_BOT='pro';1")
            rec = await finale(g, lv_at=5, stop_on_bike=True); await g.wait(1500)
            ls = await g.pg.evaluate("JSON.stringify(Object.assign({}, localStorage))"); open(SAVEF, 'w').write(ls)
            sv = json.loads(json.loads(ls)['fff_world']) if 'fff_world' in json.loads(ls) else {}
            log('saved', SAVEF, {k: sv.get(k) for k in ('gouki', 'ch1', 'chase', 'chk', 'chapter', 'x', 'y')}, (sv.get('sc') or {}).get('ending'))
            chk('mid-chase save: Gouki down, Ch1 open, chase not done', sv.get('gouki') and not sv.get('ch1') and not sv.get('chase'), {k: sv.get(k) for k in ('gouki', 'ch1', 'chase')})
        elif MODE in ('resume', 'prompt'):
            if os.environ.get('CH_SYNTH') == '1': log('save', await g.ev(CHASE_NOT_DONE))
            else:
                ls = json.loads(open(SAVEF).read()); sv = json.loads(ls['fff_world']); sv.pop('chk', None) if os.environ.get('CH_NOCHK') == '1' else None; (sv.__setitem__('ch1', 1), sv.pop('bike', None), sv.pop('chase', None)) if os.environ.get('CH_CH1') == '1' else None; ls['fff_world'] = json.dumps(sv)
                await g.pg.add_init_script("(()=>{ if (sessionStorage.getItem('__chls')) return; sessionStorage.setItem('__chls','1'); var o=%s; localStorage.clear(); Object.keys(o).forEach(function(k){localStorage.setItem(k,o[k])}); })()" % json.dumps(ls)); log('save from', SAVEF, 'chk' in sv)
            await g.pg.reload(); await g.wait(2600)
            cb0 = json.loads(await g.pg.evaluate("JSON.stringify((function(){var b=[...document.querySelectorAll('button')].find(function(e){return e.offsetParent&&e.textContent.trim()==='Continue'}); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})())"))
            log('title Continue', cb0); chk('title screen offers Continue (the real reload path)', cb0, cb0)
            if cb0: await g.pg.touchscreen.tap(cb0[0], cb0[1])
            else: await g.pg.evaluate("WORLD_API.enter(true)")
            await g.wait(3500); await g.ev(EVHOOK); log('bike_1x', await speed.bike_1x(g.pg)); await g.ev("root.FFF_BIKE_BOT='pro';1")
            p = await P(g); log('after load', p)
            if MODE == 'resume':
                for _ in range(120):
                    if await g.ev("!![...document.querySelectorAll('#wdlg.on button')].find(function(e){return /Ride/.test(e.textContent)})"): break
                    await g.wait(250)
                await g.wait(600); p = await P(g); log('at prompt', p); log('chk', await g.ev("JSON.stringify(SAVE.chk||null)"))
                await shot(g, 'resume_pickup')
                chk('loaded at the scooter pickup (Gate Plaza rack)', 1100 < p['ryo'][0] < 1500 and 3400 < p['ryo'][1] < 3700 and not p['inside'], p)
                rb = await g.ev("JSON.stringify((function(){var b=[...document.querySelectorAll('#wdlg.on button')].find(function(e){return /Ride/.test(e.textContent)}); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,b.textContent]})())")
                rb = json.loads(rb); chk('ready to ride: a Ride prompt is up', rb, rb)
                if rb: await g.pg.touchscreen.tap(rb[0], rb[1])
            else:
                await g.ev("(function(){var d=document.getElementById('wdlg'); var b=d&&[...d.querySelectorAll('button')].find(function(e){return /Not yet|Later/.test(e.textContent)}); if(b) b.click(); return 1})()"); await g.wait(800); await g.hush(); await g.wait(400)
                await g.ev("(function(){ if(W.inside) intExit(true); W.ryo.x=1700; W.ryo.y=2900; place(W.ryo,0); camera(true); return 1})()"); await g.wait(800)
                await g.ev("c2Ask(); 1"); await g.wait(900); await shot(g, 'school_prompt')
                txt = await g.ev("(document.querySelector('#wdlg.on')||{}).textContent||''"); log('prompt', txt[:200])
                cb = await g.ev("JSON.stringify((function(){var b=[...document.querySelectorAll('#wdlg.on button')].find(function(e){return /Continue my save/.test(e.textContent)}); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]})())")
                cb = json.loads(cb); chk('Chapter Two prompt offers Continue my save', cb, txt[:200])
                if cb: await g.pg.touchscreen.tap(cb[0], cb[1])
            t0 = time.time(); fb = None; card = False
            while time.time() - t0 < 420:
                await g.wait(250); p = await P(g)
                if (p['bike'] or p['bkui']) and fb is None: fb = p; await g.wait(300); await shot(g, MODE + '_chase_start'); log('chase start', p)
                if p['c2']: break
                if p['chap']:
                    card = True; await g.ev("(function(){var b=document.querySelector('#wchap button[data-c=\"c2\"]'); if(b) b.click(); return 1})()")
                t = await g.pg.evaluate(TAPS_NOLV)
                if t: await g.pg.touchscreen.tap(t[0], t[1])
            chk('the chase starts from the pickup', fb and fb['ryo'][1] > 3300, fb)
            await g.wait(4000); await g.skipall(10); p = await P(g); await shot(g, MODE + '_ch2')
            chk('flows into Chapter Two, chase marked done', p['c2'] and p['chase'] and p['ch1'], p)
            await g.wait(1500); await g.pg.reload(); await g.wait(2600)
            st2 = json.loads(await g.pg.evaluate("localStorage.getItem('fff_world')") or '{}')
            chk('SAVE.chase survives a reload (stored)', st2.get('chase') == 1 and not st2.get('chk'), {k: st2.get(k) for k in ('chase', 'chk', 'ch1', 'chapter')})
        E = [e for e in (errs or []) if '404' not in e]; C = [c for c in cons if '404' not in c and 'Failed to load resource' not in c]
        chk('0 page errors', not E, E[:5]); chk('0 console errors', not C, C[:5])
    json.dump(RES, open(os.path.join(OUT, 'res_%s.json' % MODE), 'w'), indent=1, default=str)
    print('RESULT %d/%d' % (sum(1 for c in RES['checks'] if c[1]), len(RES['checks'])))
asyncio.run(main())
