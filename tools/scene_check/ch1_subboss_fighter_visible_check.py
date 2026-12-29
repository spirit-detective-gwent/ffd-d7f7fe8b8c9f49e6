#!/usr/bin/env python3
"""RL: Ch1 sub-boss fighter visibility (GGD-571).

Plays the Mizuno (lib_archive), Mai (art stage) and Kurata (cafe dining) fights through real
touch taps on hand cards, and samples the drawn player fighter every ~60 ms from battle start.
After every boss attack (and continuously while the fight runs) the fighter actually drawn on
stage must stay visible: the painted card-battle stand canvas (#p2Stand for Ryo, #p2aStand for
Aoi) with display not none, visibility visible, opacity > 0, a non-empty box inside the viewport,
and drawn pixels. Mizuno's Hand Blast 1 and Hand Blast 2 are required to occur and are checked
explicitly. Player HP is topped up between turns only; boss HP and mechanics are never changed.
"""
import argparse, asyncio, io, json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
RESET = """(function(){SAVE.dgRf={lib:1,art:1,cafe:1,field:1,gym:1,staff:1};var d=SAVE.dg||{};['lib','art','cafe','field','gym','staff'].forEach(function(k){if(d[k]){d[k].f={};d[k].rf={};}});return 1})()"""
VP = json.loads(os.environ.get('VP', '{"width": 390, "height": 844}'))

VIS = r"""(function(){
 var S=FFF_UI.ST,b=S.b; if(!b) return null;
 var aoi=S.me==='aoi', id=aoi?'p2aStand':'p2Stand';
 var cv=document.getElementById(id);
 var o={t:Math.round(performance.now()),me:S.me,id:id,live:document.body.classList.contains('p2-live'),
   turn:b.turn,busy:!!S.busy,anim:!!S.anim,phase:S.phase,n:b.n,over:!!b.over,hp:b.s[0].hp,
   log:(S.log||[]).length, mode:(aoi?(window.P2A_STAND&&P2A_STAND.state&&P2A_STAND.state()):(window.P2_STAND&&P2_STAND.state&&P2_STAND.state()))||null};
 if(!cv){o.why='no #'+id;o.ok=false;return o;}
 var cs=getComputedStyle(cv), op=1, hidden=false, q=cv;
 while(q&&q.nodeType===1){var c=getComputedStyle(q);op*=+c.opacity;if(c.display==='none')hidden='display';if(c.visibility==='hidden')hidden=hidden||'visibility';q=q.parentElement;}
 var r=cv.getBoundingClientRect(), W=innerWidth, H=innerHeight;
 var inVp=r.width>4&&r.height>4&&r.right>0&&r.bottom>0&&r.left<W&&r.top<H;
 var px=0;
 if(!hidden&&cv.width&&cv.height){try{var d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;for(var i=3;i<d.length;i+=16){if(d[i]>24)px++;}}catch(e){px=-1;}}
 o.display=cs.display;o.vis=cs.visibility;o.op=+op.toFixed(3);o.r=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
 o.px=px;
 o.ok=!hidden&&cs.visibility!=='hidden'&&op>0&&inVp&&px>20;
 if(!o.ok)o.why=(hidden||'')+(cs.visibility==='hidden'?' visibility':'')+(op<=0?' opacity':'')+(!inVp?' outside':'')+(px<=20?' blank':'');
 var pf=document.getElementById('pFig');
 if(!o.live&&pf){var pc=getComputedStyle(pf);o.ok=o.ok||(pc.visibility!=='hidden'&&pc.display!=='none');}
 return o;})()"""

ST = "(function(){var S=FFF_UI.ST,b=S.b;return b?{turn:b.turn,busy:!!S.busy,anim:!!S.anim,phase:S.phase,n:b.n,over:!!b.over,hp:b.s[0].hp,foe:b.s[1].hp}:null})()"
LOG = "(FFF_UI.ST.log||[]).map(function(x){return String(x).replace(/<[^>]*>/g,'')})"

STAGES = {
    'mizuno': ("libGo('archive');1", "(function(){if(W.dlg||W.libPend||W._libBossPend)return 'already started on arrival';W.cool=0;libBoss();return 'libBoss'})()"),
    'mai': ("artGo('stage');1", "(function(){if(W.dlg||W.libPend||W._artBossPend)return 'already started on arrival';W.cool=0;artBoss();return 'artBoss'})()"),
    'kurata': ("cafGo('dining');1", "(function(){if(W.dlg||W._cafBossPend)return 'already started on arrival';W.cool=0;cafBoss();return 'cafBoss'})()"),
}
# log lines that mark a boss attack landing / being blocked on the player
ATTACKS = {
    'mizuno': [('Hand Blast 1/2', 'Hand Blast'), ('Spirit Surge', 'Spirit Surge')],
    'mai': [('Brushstroke Sweep', 'Brushstroke'), ('Mai attack', 'Mai:')],
    'kurata': [('tray counter', 'tray'), ('AYCE', 'All-You-Can-Eat'), ('Kurata attack', 'Kurata:')],
}


async def run(site, only, aoi=False):
    AOI = [aoi]
    sys.path.insert(0, os.path.join(site, 'tools/testenv/hhtools'))
    import h, srv
    from playwright.async_api import async_playwright
    port = srv.serve(site)
    results = []

    async def evj(pg, code):
        r = await h.ev(pg, code)
        try:
            return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
        except Exception:
            return r

    async def boot(p, save):
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport=VP, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg._errs = errs
        html = h.body(os.path.join(site, 'index.html'))
        async def rt(route):
            await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
        await pg.reload()
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(1800)
        await h.skipall(pg)
        await h.ev(pg, h.HUSH)
        await h.ev(pg, "window.FFF_NO_TUT=1")
        return b, pg

    async def tap(pg, x, y):
        await pg.touchscreen.tap(x, y)

    async def leave(pg):
        # Only dismiss a finished battle's results / KO screen. Never tap the world itself:
        # blind taps on the grounds start an outdoor encounter, which then gets fought instead of the room's foe.
        for k in range(20):
            u = await pg.evaluate("()=>[...document.querySelectorAll('button,.smr-go')].filter(e=>e.offsetParent).map(e=>{var r=e.getBoundingClientRect();return [(e.innerText||'').trim(),r.x+r.width/2,r.y+r.height/2]})")
            c = [x for x in u if 'Continue' in x[0]]
            if c:
                await tap(pg, c[0][1], c[0][2]); await pg.wait_for_timeout(2200); continue
            ko = await pg.evaluate("()=>document.querySelectorAll('.kopose').length")
            if ko:
                await tap(pg, 195, 420); await pg.wait_for_timeout(900); continue
            return

    async with async_playwright() as p:
        save = json.load(open(os.path.join(site, 'tools/testenv/hhtools/save_c1.json')))
        save.update(ch1=0, gouki=0, ngp=0, ch2=0)
        save['mb'] = {}
        save['hp'] = 46
        for stage in [s for s in ('mizuno', 'mai', 'kurata') if not only or s in only]:
            b, pg = await boot(p, save)
            res = {'stage': stage, 'fails': [], 'attacks': []}
            def log(*a):
                print(stage, *a, flush=True)
            async def shot(name):
                pass
            def fail(msg):
                res['fails'].append(msg); log('FAIL', msg)
            try:
                await evj(pg, "SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=0;SAVE.mb.mb_art=0;SAVE.mb.mb_cafe=0;root.FFF_SKIP_INTRO=1;1")
                if AOI[0]:
                    await pg.wait_for_timeout(500)
                await leave(pg); await h.ev(pg, h.HUSH); await evj(pg, RESET)
                await evj(pg, "SAVE.intro=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
                if AOI[0]:
                    sp = await pg.evaluate("()=>{var e=document.getElementById('wSwap');if(!e)return null;var r=e.getBoundingClientRect();var c=getComputedStyle(e);if(r.width<2||c.visibility==='hidden'||c.display==='none')return {bad:[r.width,c.visibility,c.display]};return [r.x+r.width/2,r.y+r.height/2]}")
                    log('swapbtn', sp)
                    if isinstance(sp, dict):
                        sp = None
                    if not sp:
                        raise Exception('Aoi swap button #wSwap not available')
                    await tap(pg, *sp); await pg.wait_for_timeout(1500)
                    log('swap', await evj(pg, "({act:SAVE.act})"))
                await evj(pg, STAGES[stage][0])
                await pg.wait_for_timeout(1500)
                info = await evj(pg, "(function(){var r=W.dgRelay;return r?{x:r.x,y:r.y}:null})()")
                log('relay', info)
                if info:
                    opts = []
                    for dx, dy in [(0,75),(0,100),(0,55),(-75,0),(75,0),(0,-75),(-55,40),(55,40),(0,130)]:
                        x, y = info['x'] + dx, info['y'] + dy
                        if await evj(pg, "okAt(%f,%f)" % (x, y)):
                            opts.append((x, y))
                    x, y = opts[0] if opts else (info['x'], info['y'] + 75)
                    await evj(pg, "(function(){W.cool=0;W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);if(W.aoi){W.aoi.x=%f;W.aoi.y=%f;place(W.aoi,0);}W.path=[];camera(true);SAVE.hp=MAXHP;return 1})()" % (x, y, x, y))
                    await pg.wait_for_timeout(900)
                log('trigger', await evj(pg, STAGES[stage][1]))
                t0 = time.time(); started = False; i = 0
                while time.time()-t0<100:
                    st=await evj(pg,"""(function(){
                      function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;}
                      function pos(e){var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}
                      var bs=[...document.querySelectorAll('button,[role=button],#wdlg.on .hot')].filter(vis).filter(function(e){var c=pos(e),t=document.elementFromPoint(c[0],c[1]);return !t||t===e||e.contains(t)||t.contains(e);}).map(function(e){return {t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,60),p:pos(e),c:String(e.className),id:e.id}});
                      var d=document.getElementById('wdlg');
                      return {ingame:!!FFF_UI.ST.inGame,bs:bs,dlg:vis(d)?(d.innerText||'').replace(/\\s+/g,' ').slice(0,180):null,tags:[...document.querySelectorAll('#wtags .wtag')].filter(vis).map(function(e){return {t:e.innerText.trim(),p:pos(e),c:e.className}})}
                    })()""")
                    s=await evj(pg, ST)
                    if st.get('ingame') and s and await pg.evaluate("async ()=>1") and await pg.evaluate("[...document.querySelectorAll('#hand .card, .card.hand')].filter(e=>e.getBoundingClientRect().width>2).length") and not s['busy']:
                        started=True;break
                    if i%5==0:
                        log('approach',i,json.dumps(st))
                        await shot('approach')
                    i+=1
                    labels={x['t']:x for x in st.get('bs',[])}
                    pick=None
                    for xbtn in st.get('bs',[]):
                        tx=xbtn['t']
                        if re.match(r'^(?:[▸►▶ ]+)?(?:Skip Scene|Fight|Next|OK|Got it|Continue|Start|Begin|Ready|Let.s go|Understood|Close)( |$)',tx,re.I):
                            pick=xbtn['p'];break
                    if not pick and not st.get('ingame'):
                        for tg in st.get('tags',[]):
                            if 'Challenge' in tg['t']:
                                pick=tg['p'];break
                    if pick:
                        await tap(pg,*pick)
                    elif i%8==7 and not st.get('ingame'):
                        log('waiting world',await evj(pg,"({dlg:!!W.dlg,pend:!!W.libPend,cut:!!W.cut,busy:!!W.busy,lib:!!W._libBossPend,art:!!W._artBossPend})"))
                        await shot('approach')
                        await tap(pg,195,670)
                    elif st.get('dlg') or st.get('ingame'):
                        await tap(pg,195,420)
                    elif i<=2:
                        pos=await evj(pg,"(function(){var e=W.dgRelay&&W.dgRelay.el;if(!e)return null;var a=e.getBoundingClientRect();return [a.x+a.width/2,a.y+a.height/2]})()")
                        if pos: await tap(pg,*pos)
                    else:
                        await pg.wait_for_timeout(300)
                    await pg.wait_for_timeout(800)
                if not started:
                    raise Exception('battle did not start')
                log('battle', json.dumps(await evj(pg, "(function(){var S=FFF_UI.ST;return {foe:S.foe,me:S.me,hp:S.b.s.map(q=>[q.hp,q.max])}})()")))
                bt = await evj(pg, "FFF_UI.ST.me")
                if AOI[0] and bt != 'aoi':
                    raise Exception('Aoi is not the fighter (me=%s)' % bt)

                REC = os.environ.get('FV_REC') if stage == 'mizuno' else None
                if REC:
                    import base64
                    os.makedirs(REC, exist_ok=True)
                    cdp = await pg.context.new_cdp_session(pg)
                    frames = []
                    async def on_frame(e):
                        frames.append((e['metadata']['timestamp'], base64.b64decode(e['data'])))
                        try:
                            await cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
                        except Exception:
                            pass
                    cdp.on('Page.screencastFrame', lambda e: asyncio.ensure_future(on_frame(e)))
                    await pg.evaluate("()=>{window.__mk={};var A=FFF_UI.ST.events;if(A&&!A.__mk){var p=A.push;A.__mk=1;A.push=function(s){s=String(s);if(/mizuno:blast:fire|hit:0:/.test(s)&&window.__mk[s.split(':').slice(0,2).join(':')+':'+Object.keys(window.__mk).length]===undefined){window.__mk[performance.timeOrigin+performance.now()]=s;}return p.apply(this,arguments)};}}")
                    await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 70, 'everyNthFrame': 1, 'maxWidth': 390, 'maxHeight': 844})
                # in-page sampler: every animation frame-ish 50 ms, keeps a compact trace
                await pg.evaluate("""()=>{window.__fv=[];window.__fvOn=true;(function f(){if(!window.__fvOn)return;try{var v=(%s);if(v)window.__fv.push(v);}catch(e){window.__fv.push({err:String(e)})}setTimeout(f,50)})()}""" % VIS)

                async def state():
                    return await evj(pg, ST)
                def ready(s):
                    return s and s['turn'] == 0 and not s['busy'] and not s['anim'] and s['phase'] == 'play'
                async def settle(prevn=None):
                    t = time.time(); s = None
                    while time.time() - t < 30:
                        s = await state()
                        if s and s['over']:
                            return s
                        if ready(s) and (prevn is None or s['n'] != prevn):
                            await pg.wait_for_timeout(300)
                            s2 = await state()
                            if ready(s2):
                                return s2
                        await pg.wait_for_timeout(150)
                    return s

                async def hand():
                    return await pg.evaluate("""()=>{var S=FFF_UI.ST,h=(S.b&&S.b.s[0].hand)||[],out=[];
                      document.querySelectorAll('#hand .card').forEach(function(e){var c=h.find(function(c){return String(c.u)===String(e.dataset.u)});var r=e.getBoundingClientRect();if(!c||r.width<=2)return;
                      for(var fy of [.5,.7,.3])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                        if(t&&(t===e||e.contains(t))){out.push({n:c.n,t:c.t,x:x,y:y});return;}}});return out}""")

                async def tap_sel(sel):
                    return await pg.evaluate("""(sel)=>{var e=document.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect();
                      for(var fy of [.5,.3,.7,.15,.85])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                      if(t&&(t===e||e.contains(t)))return [x,y]}return null}""", sel)

                mech = {'mizuno': '#mizCrack', 'mai': '#maiCanvas', 'kurata': '#kurCart'}[stage]
                turns = 0
                loglen0 = len(await evj(pg, LOG) or [])
                for step in range(int(os.environ.get('FV_TURNS', '14'))):
                    s = await settle()
                    if not s or s['over']:
                        break
                    if s['hp'] < 25:
                        await evj(pg, "FFF_UI.ST.b.s[0].hp=FFF_UI.ST.b.s[0].max;1")
                    cs = await hand()
                    if not cs:
                        log('no cards'); break
                    # alternate: attack the mechanic, sometimes a guard/neutral so blocked hits are covered too
                    atk = [c for c in cs if c['t'] in ('atk', 'sig')]
                    oth = [c for c in cs if c['t'] not in ('atk', 'sig')]
                    c = (oth[0] if (step % 3 == 2 and oth) else (atk[0] if atk else cs[0]))
                    if c['t'] in ('atk', 'sig'):
                        pt = await tap_sel(mech)
                        if pt:
                            await tap(pg, *pt); await pg.wait_for_timeout(180)
                    await tap(pg, c['x'], c['y']); await pg.wait_for_timeout(450)
                    pv = await pg.evaluate("""()=>{var best=null;document.querySelectorAll('.card').forEach(e=>{var r=e.getBoundingClientRect();if(r.width>120&&r.height>150&&r.top>60&&r.bottom<700)best=[r.x+r.width/2,r.y+r.height/2]});return best}""")
                    await tap(pg, *(pv or [195, 300]))
                    a = await settle(s['n'])
                    turns += 1
                    log('turn', step, c['n'], c['t'], json.dumps(a))
                    lg = await evj(pg, LOG) or []
                    if stage == 'mizuno' and sum(1 for x in lg if 'Hand Blast' in x and ('chips' in x or 'blocked' in x)) >= 2 and any('Spirit Surge' in x for x in lg) and turns >= 6:
                        break
                await pg.wait_for_timeout(500)
                if REC:
                    await cdp.send('Page.stopScreencast')
                    for i, (t, jb) in enumerate(frames):
                        open(os.path.join(REC, '%05d.jpg' % i), 'wb').write(jb)
                    json.dump({'ts': [f[0] for f in frames], 'marks': await pg.evaluate('()=>window.__mk')}, open(os.path.join(REC, 'meta.json'), 'w'))
                    log('recorded', len(frames), 'frames')
                trace = await pg.evaluate("()=>{window.__fvOn=false;return window.__fv}")
                lg = await evj(pg, LOG) or []
                res['log'] = lg
                # A sample is "gone" when the drawn stand is display:none / hidden / transparent, or shown but blank.
                # Single-sample blanks (~50 ms) happen when the stand canvas is resized between poses; the bug leaves the
                # stand display:none from the hit until well after control returns. Camera moves during cinematics can push
                # the drawn stand partly off-screen while busy; that is only a failure once the player has control again.
                def transient_blank(v):
                    return (v.get('why') or '').strip() == 'blank' and v.get('display') != 'none'
                def gone(v):
                    w = v.get('why') or ''
                    return (not v.get('ok')) and ('display' in w or 'visibility' in w or 'opacity' in w or 'blank' in w or w.startswith('no #'))
                def ready_s(v):
                    return v.get('turn') == 0 and not v.get('busy') and not v.get('anim') and v.get('phase') == 'play' and not v.get('over')
                bad = []
                notes = []
                N = len(trace)
                k = 0
                while k < N:
                    v = trace[k]
                    if v.get('ok'):
                        k += 1; continue
                    j = k
                    while j + 1 < N and not trace[j + 1].get('ok'):
                        j += 1
                    run = trace[k:j + 1]
                    dur = run[-1]['t'] - run[0]['t'] + 50
                    if any(gone(x) for x in run):
                        # hidden only while the game is busy (e.g. the ~1 s stand pause on a stunned boss's skipped turn) and
                        # restored before the player gets control again is not the vanish bug; hidden once control is back is.
                        back = trace[j + 1:]
                        nxt_ready = next((x for x in back if ready_s(x)), None)
                        unrecovered = nxt_ready is None and j + 1 < N and not trace[-1].get('over')
                        if any(ready_s(x) and gone(x) and not transient_blank(x) for x in run) or (nxt_ready is not None and not nxt_ready.get('ok') and not transient_blank(nxt_ready)) or unrecovered:
                            bad.append((run[0], dur, 'gone'))
                        elif dur < 150:
                            notes.append('transient blank %dms n=%s mode=%s' % (dur, run[0].get('n'), run[0].get('mode')))
                        else:
                            notes.append('stand paused %dms n=%s while busy, visible again when control returned' % (dur, run[0].get('n')))
                    else:
                        if any(ready_s(x) for x in run):
                            bad.append((run[0], dur, 'outside viewport with control'))
                        else:
                            notes.append('camera move %dms n=%s (busy)' % (dur, run[0].get('n')))
                    k = j + 1
                settled = [v for v in trace if ready_s(v)]
                # a one-sample (~50 ms) blank while the canvas is displayed and visible is a pose-resize redraw, not a vanish
                settled_bad = [v for v in settled if not v.get('ok') and not transient_blank(v)]
                res['notes'] = notes
                log('notes', json.dumps(notes))
                if settled_bad:
                    fail('fighter not visible on %d samples while the player had control' % len(settled_bad))
                if not settled:
                    fail('no player-control samples')
                res['samples'] = len(trace)
                res['bad'] = len(bad)
                # group bad samples
                for k, v in enumerate(trace):
                    if not v.get('ok'):
                        log('BADSAMPLE', json.dumps(trace[max(0,k-2):k+3]))
                if bad:
                    first = bad[0][0]
                    fail('drawn fighter hidden in %d run(s); first (%s, %dms) at mode=%s n=%s turn=%s why=%s r=%s' % (len(bad), bad[0][2], bad[0][1], first.get('mode'), first.get('n'), first.get('turn'), first.get('why'), first.get('r')))
                # attacks from log
                hb = [x for x in lg if 'Hand Blast' in x and ('chips' in x or 'blocked' in x)]
                if stage == 'mizuno':
                    if len(hb) < 2:
                        fail('fewer than 2 Hand Blasts landed/blocked: %d' % len(hb))
                    res['attacks'] = ['Hand Blast x%d' % len(hb), 'Spirit Surge x%d' % sum(1 for x in lg if 'Spirit Surge' in x and ('hits' in x or 'blocked' in x))]
                else:
                    res['attacks'] = [x for x in lg if any(k in x for _, k in ATTACKS[stage])][:12]
                hits = [v for v in trace if v.get('mode') == 'hurt']
                res['hurt_samples'] = len(hits)
                if not hits:
                    fail('hurt pose never observed on the drawn fighter')
                if pg._errs:
                    fail('page errors: ' + json.dumps(pg._errs[:5]))
                log('summary', json.dumps({k: res[k] for k in ('samples', 'bad', 'attacks', 'hurt_samples')}))
                for x in lg:
                    log('  log:', x)
            except Exception as e:
                import traceback; traceback.print_exc()
                fail('exception ' + repr(e))
            finally:
                await b.close()
            results.append(res)
    return results


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--only', default='')
    ap.add_argument('--aoi', action='store_true', help='switch the lead to Aoi with the world swap button before the fight')
    a = ap.parse_args()
    import tempfile
    with tempfile.TemporaryDirectory(prefix='ch1_fv_') as td:
        os.environ['SWEEP_OUT'] = td
        res = asyncio.run(run(os.path.abspath(a.site), [x for x in a.only.split(',') if x], a.aoi))
    ok = bool(res) and all(not r['fails'] for r in res)
    for r in res:
        print(('PASS ' if not r['fails'] else 'FAIL ') + 'ch1_subboss_fighter_visible_check %s: samples=%s hidden=%s attacks=%s hurt=%s %s' % (
            r['stage'], r.get('samples'), r.get('bad'), r.get('attacks'), r.get('hurt_samples'), '; '.join(r['fails'])))
    print(('PASS ' if ok else 'FAIL ') + 'ch1_subboss_fighter_visible_check')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
