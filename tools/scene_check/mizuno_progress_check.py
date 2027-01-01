#!/usr/bin/env python3
"""Real-tap Mizuno progress check: enter the archive fight through libBoss(), play cards
through Silence in the Stacks and Detention Slam, break the shield, punish the two-turn kneel, and verify immunity returns.
Does not set boss HP or shield."""
import argparse, asyncio, io, json, os, re, sys, time
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))

HP = "(function(){var b=FFF_UI.ST.b;if(!b)return null;return {over:b.over,busy:FFF_UI.ST.busy,phase:FFF_UI.ST.phase,grp:(b.grp||[]).map(f=>[f.ch,f.hp])}})()"
CARDS = """()=>[...document.querySelectorAll('#hand .card, .card.hand')].filter(e=>{var r=e.getBoundingClientRect();return r.width>2}).map(e=>{var r=e.getBoundingClientRect();var t=(e.innerText||'').replace(/\\s+/g,' ');var m=t.match(/(\\d+) DMG/);return {t:t.slice(0,40),dmg:m?+m[1]:0,x:r.x+r.width/2,y:r.y+r.height/2}})"""
RESET = """(function(){SAVE.dgRf={lib:1,art:1,cafe:1,field:1,gym:1,staff:1};var d=SAVE.dg||{};['lib','art','cafe','field','gym','staff'].forEach(function(k){if(d[k]){d[k].f={};d[k].rf={};}});return 1})()"""
VP = json.loads(os.environ.get('VP', '{"width": 390, "height": 844}'))


async def run(site, make_ref, do_ch2):
    sys.path.insert(0, os.path.join(site, 'tools/testenv/hhtools'))
    import h, srv
    from playwright.async_api import async_playwright
    port = srv.serve(site)
    results = []

    async def boot(p, save):
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport=VP, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page()
        boot_errors=[]
        pg.on('pageerror',lambda e:boot_errors.append(str(e)))
        pg._check_errors=boot_errors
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

    async def cards(pg):
        return await pg.evaluate(CARDS)

    async def evj(pg, code):
        r = await h.ev(pg, code)
        try:
            return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
        except Exception:
            return r

    async def hp(pg):
        return await evj(pg, HP)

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
        save.update(ch1=0,gouki=0,ngp=0,ch2=0)
        save['mb']={}
        save['hp']=46
        outdir = os.environ.get('SWEEP_OUT','/tmp'); os.makedirs(outdir, exist_ok=True)
        for stage in 'lib_archive'.split(','):
            b, pg = await boot(p, save)
            res = {'stage': stage, 'turns': []}
            def log(*a):
                print(stage, *a, flush=True)
            async def shot(name):
                await pg.screenshot(path=os.path.join(outdir, stage + '_' + name + '.png'))
            try:
                minion = stage == 'art_minion'
                SAVESETUP = "SAVE.ngp=0;SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=0;SAVE.mb.mb_art=0;1"
                await evj(pg, "SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=0;SAVE.mb.mb_art=0;root.FFF_SKIP_INTRO=1;1")
                lib = stage == 'lib_archive'
                await leave(pg); await h.ev(pg, h.HUSH); await evj(pg, RESET)
                await evj(pg, "SAVE.intro=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
                await evj(pg, "libGo('archive');1" if lib else "artGo('stage');1")
                await pg.wait_for_timeout(1200)
                info = await evj(pg, """(function(){var r=W.dgRelay;return {inside:W.inside&&W.inside.id,relay:r?{mb:r.el.dataset.mb,x:r.x,y:r.y}:null,foes:(W.dgF||[]).map(function(f){return {key:f.key,id:f.id}}),ryo:[W.ryo.x,W.ryo.y],tags:[...document.querySelectorAll('#wtags .wtag')].map(function(e){return [e.className,e.dataset.k,e.innerText]})}})()""")
                log('room', info); res['info'] = info
                if not info.get('relay'):
                    await shot('noboss'); raise Exception('no boss')
                f = info['relay']
                opts=[]
                for dx,dy in [(0,75),(0,100),(0,55),(-75,0),(75,0),(0,-75),(-55,40),(55,40),(0,130)]:
                    x,y=f['x']+dx,f['y']+dy
                    ok=await evj(pg,"okAt(%f,%f)"%(x,y))
                    if ok: opts.append((x,y))
                x,y=opts[0] if opts else (f['x'],f['y']+75)
                await evj(pg,"(function(){W.cool=0;W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);if(W.aoi){W.aoi.x=%f;W.aoi.y=%f;place(W.aoi,0);}W.path=[];camera(true);SAVE.hp=MAXHP;return 1})()"%(x,y,x,y))
                await pg.wait_for_timeout(900)
                await shot('world')
                pre=await evj(pg,"({dlg:!!W.dlg,pend:!!W.libPend,cut:!!W.cut,busy:!!W.busy,lib:!!W._libBossPend,art:!!W._artBossPend})")
                log('before trigger',pre)
                if minion:
                    trig=await evj(pg,"(function(){var a=lw(ARTG.stage,SQ_SPOT.drum);W.ryo.x=a[0];W.ryo.y=a[1]+30;place(W.ryo,0);camera(true);var q=sqState('sq_aya');q.st=2;q.item=0;delete q.fl.fought;W.busy=false;sqArtDrumFight();return {inside:W.inside.id,dlg:!!W.dlg,at:a}})()")
                elif lib:
                    trig=await evj(pg,"(function(){if(W.dlg||W.libPend||W._libBossPend)return 'already started on arrival';W.cool=0;libBoss();return 'libBoss'})()")
                else:
                    trig=await evj(pg,"(function(){if(W.dlg||W.libPend||W._artBossPend)return 'already started on arrival';W.cool=0;artBoss();return 'artBoss'})()")
                log('trigger',trig);res['trigger']=trig
                t0=time.time(); i=0; started=False
                while time.time()-t0<100:
                    st=await evj(pg,"""(function(){
                      function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;}
                      function pos(e){var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}
                      var bs=[...document.querySelectorAll('button,[role=button],#wdlg.on .hot')].filter(vis).filter(function(e){var c=pos(e),t=document.elementFromPoint(c[0],c[1]);return !t||t===e||e.contains(t)||t.contains(e);}).map(function(e){return {t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,60),p:pos(e),c:String(e.className),id:e.id}});
                      var d=document.getElementById('wdlg');
                      return {ingame:!!FFF_UI.ST.inGame,bs:bs,dlg:vis(d)?(d.innerText||'').replace(/\\s+/g,' ').slice(0,180):null,tags:[...document.querySelectorAll('#wtags .wtag')].filter(vis).map(function(e){return {t:e.innerText.trim(),p:pos(e),c:e.className}})}
                    })()""")
                    s=await hp(pg)
                    if st.get('ingame') and s and await cards(pg) and not s['busy']:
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
                    await shot('nostart');raise Exception('battle did not start')
                battle=await evj(pg,"""(function(){var S=FFF_UI.ST,b=S.b;return {room:document.getElementById('game').getAttribute('data-bfx'),foe:S.foe,foes:S.story&&S.story.foes,mini:S.story&&S.story.mini,ctx:S.story&&S.story.ctx,hp:b.s.map(function(q){return [q.hp,q.max]}),miz:typeof MZB}})()""")
                log('battle',battle);res['battle']=battle

                errors=pg._check_errors
                STATE="""(function(){var S=FFF_UI.ST,b=S.b;if(!b)return null;
                  function vis(e){if(!e)return false;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;
                    for(var q=e;q&&q.nodeType===1;q=q.parentElement){var c=getComputedStyle(q);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return false;}return true;}
                  var m=document.getElementById('mizSprite'),ib=document.getElementById('mizImmBadge'),cr=document.querySelector('#foeRow [data-miz="crack"]'),rc=document.getElementById('roundLab'),tl=document.getElementById('turnLab');
                  var info=window.FFF_MIZUNO&&FFF_MIZUNO()||{};
                  var h=FFF_UI.ST.b.s[0].hand||[],cs=[];
                  document.querySelectorAll('#hand .card').forEach(function(e){var c=h.find(function(c){return String(c.u)===String(e.dataset.u)});var r=e.getBoundingClientRect();if(!c||r.width<=2)return;
                    var found=false;for(var fy of [.5,.7,.3])for(var fx of [.5,.3,.7,.15,.85]){if(found)continue;
                      var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                      if(t&&(t===e||e.contains(t))){cs.push({n:c.n,t:c.t,v:c.v|0,g:c.g|0,dmg:(c.t==='atk')?Math.max(1,(c.v|0)*Math.max(1,c.hits|0)):0,x:x,y:y});found=true;}}});
                  return {n:b.n,turn:b.turn,phase:S.phase,busy:!!S.busy,anim:!!S.anim,over:!!b.over,
                    hp:b.s.map(function(q){return q.hp}),guard:b.s[0].guard|0,buff:b.s[0].buff|0,
                    shield:info.crackHp,shieldText:cr?(((cr.querySelector('.mch-hp b')||{}).textContent||cr.dataset.hp||'').trim()):null,mizTurns:info.turns,
                    p2:info.p2,vuln:info.vuln,target:info.target,immune:info.immune,
                    immuneShown:vis(ib)&&(ib.innerText||'').trim()==='IMMUNE',
                    events:(S.events||[]).slice(),log:(S.log||[]).map(function(x){return String(x).replace(/<[^>]*>/g,'')}),
                    round:rc?rc.textContent.trim():null,label:tl?tl.textContent.trim():null,
                    pose:m?m.className:null,src:m?(m.getAttribute('src')||''):null,
                    visible:vis(m)&&!!(m&&m.complete&&m.naturalWidth>0),cards:cs,speed:S.speed};})()"""
                def check(cond,msg):
                    if not cond: raise Exception(msg+'; page errors: '+json.dumps(errors))
                plate=await evj(pg,"""(function(){
                  function vis(e){if(!e)return false;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;
                    for(var q=e;q&&q.nodeType===1;q=q.parentElement){var c=getComputedStyle(q);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return false;}return true;}
                  var hud=document.querySelector('#fE > .fhud');
                  var b=document.querySelector('#foeRow [data-miz="boss"]');
                  var num=b&&b.querySelector('.mch-hp b');
                  var v=FFF_UI.ST.view&&FFF_UI.ST.view[1]?FFF_UI.ST.view[1]:FFF_UI.ST.b.s[1];
                  var cr=document.querySelector('#foeRow [data-miz="crack"] .mch-hp b');
                  var plate=b&&b.querySelector('.bch-plate');
                  return {leftHidden:!!hud&&getComputedStyle(hud).visibility==='hidden',
                    hpText:num?(num.textContent||'').trim():'', hp:v.hp, max:v.max,
                    crackText:cr?(cr.textContent||'').trim():'',
                    clip:plate?getComputedStyle(plate).clipPath:'',
                    hand:b&&b.querySelector('.mch-hand')?(b.querySelector('.mch-hand').textContent||'').trim():''};
                })()""")
                check(plate['leftHidden'],'left enemy HP panel is still visible in Mizuno fight: '+json.dumps(plate))
                check(plate['hpText'].replace(' ','')=='%d/%d'%(plate['hp'],plate['max']),'Mizuno plate HP numbers do not track HP: '+json.dumps(plate))
                check(plate['crackText'].replace(' ','')=='12/12','Spirit Crack plate numbers missing at start: '+json.dumps(plate))
                check('polygon(' in plate['clip'],'Mizuno plate is not the slanted nameplate: '+json.dumps(plate))
                check(plate['hand'].startswith('Hand'),'Hand count missing from Mizuno plate: '+json.dumps(plate))
                async def state():
                    s=await evj(pg,STATE)
                    check(bool(s),'battle state missing')
                    return s
                def ready(s):
                    return s['turn']==0 and not s['busy'] and not s['anim'] and s['phase']=='play'
                async def settle(prev=None):
                    t=time.time();s=None
                    while time.time()-t<15:
                        s=await state()
                        check(not s['over'],'battle ended unexpectedly')
                        if ready(s) and (prev is None or s['n']!=prev['n']):
                            await pg.wait_for_timeout(250)
                            s2=await state()
                            if ready(s2):return s2
                        await pg.wait_for_timeout(150)
                    brief={k:v for k,v in (s or {}).items() if k not in ('events','log','cards')}
                    if s:
                        brief['events']=s['events'][-8:];brief['log']=s['log'][-5:]
                    raise Exception('Mizuno fight did not return control to Ryo: '+json.dumps(brief)+'; page errors: '+json.dumps(errors))
                def art(s,pose):
                    files={'corrupt':'mizuno_corrupted_sprite.webp','kneel':'mizuno_kneeling_vulnerable.webp','blast':'mizuno_corrupted_blast_pose.webp'}
                    check(s['visible'] and s['pose']=='pose-'+pose and (s['src'].endswith(files[pose]) or (pose=='kneel' and s['src'].split('?')[0] in ['world/bruise/subboss/%d/mizuno_kneeling_vulnerable.webp'%lvl for lvl in (1,2,3)])),
                          'expected visible %s sprite, got %s %s'%(pose,s['pose'],s['src']))
                def immune(s):
                    art(s,'corrupt')
                    check(s['immune'] and s['immuneShown'] and s['shield']>0 and s['vuln']==0,
                          'Mizuno should be immune with Spirit Crack: '+json.dumps({k:s[k] for k in ('shield','immune','immuneShown','vuln')}))
                async def target(want):
                    s=await state()
                    if s['target']==want:return
                    sel='#mizBossHit' if want=='boss' else '#mizCrack'
                    p=await pg.evaluate("""(sel)=>{var e=document.querySelector(sel);if(!e)return null;var r=e.getBoundingClientRect();
                      for(var fy of [.5,.3,.7,.15,.85])for(var fx of [.5,.3,.7,.15,.85]){var x=r.x+r.width*fx,y=r.y+r.height*fy,t=document.elementFromPoint(x,y);
                      if(t&&(t===e||e.contains(t)))return [x,y]}return null}""",sel)
                    check(p is not None,'cannot tap target '+want)
                    await tap(pg,*p);await pg.wait_for_timeout(180)
                    check((await state())['target']==want,'tapping target '+want+' did not select it')
                async def play(c,want):
                    if c['t']=='atk':
                        await target(want)
                    s=await state()
                    # Keep only Ryo alive between turns; never change Mizuno HP or shield.
                    if s['hp'][0]<30:
                        await evj(pg,"FFF_UI.ST.b.s[0].hp=FFF_UI.ST.b.s[0].max;1")
                        s=await state()
                    recording=getattr(pg,'_rec_hook',None)
                    if recording:await recording('before',s)
                    await tap(pg,c['x'],c['y']);await pg.wait_for_timeout(450)
                    pv=await pg.evaluate("""()=>{var best=null;document.querySelectorAll('.card').forEach(e=>{var r=e.getBoundingClientRect();if(r.width>120&&r.height>150&&r.top>60&&r.bottom<700)best=[r.x+r.width/2,r.y+r.height/2]});return best}""")
                    await tap(pg,*(pv or [195,300]))
                    a=await settle(s)
                    if recording:await recording('after',a)
                    evs=a['events'][len(s['events']):] if len(a['events'])>=len(s['events']) else a['events']
                    # Event buffers are bounded; match by the recent combat log below as well.
                    old=s['log'];new=a['log']
                    added=new[len(old):]
                    if len(new)<=len(old) or new[:len(old)]!=old:
                        added=new[-6:]
                    check(a['n']>s['n'],'turn did not advance')
                    check(a['round']=='Turn '+str(a['n']//2+1),'displayed turn counter is wrong: '+str(a['round']))
                    check('Mizuno' not in (a['label'] or ''),'displayed turn still belongs to Mizuno')
                    check(len(a['cards'])>0,'Ryo has no tappable cards')
                    check(not a['p2'],'unexpected phase 2')
                    print('play',json.dumps({'card':c['n'],'type':c['t'],'target':want if c['t']=='atk' else None,
                          'n':[s['n'],a['n']],'turn':a['round'],'ryo':[s['hp'][0],a['hp'][0]],
                          'mizuno':[s['hp'][1],a['hp'][1]],'shield':a['shieldText'],'pose':a['pose'],
                          'immune':a['immuneShown'],'vuln':a['vuln'],'log':added}),flush=True)
                    return s,a,evs,added
                attacks=lambda s:sorted([c for c in s['cards'] if c['t']=='atk'],key=lambda c:-c['dmg'])
                guards=lambda s:[c for c in s['cards'] if c['t']=='guard']
                neutrals=lambda s:[c for c in s['cards'] if c['t'] not in ('atk','guard','sig')]
                await pg.evaluate("""()=>{window.__mizSeen=[];var last='';function f(){var m=document.getElementById('mizSprite');
                  if(m){var k=(m.className||'').replace(/ hit/g,'')+'|'+(m.getAttribute('src')||'');if(k!==last){window.__mizSeen.push(k);last=k;}}
                  requestAnimationFrame(f);}f();}""")
                s=await settle()
                immune(s)
                check(s['hp'][1]==68 and s['shield']==12,'unexpected starting Mizuno HP or shield')
                surge_results=[];guard_checked=False;ung_checked=False;immune_checked=False
                seen_sil=seen_slam=seen_rec=False; enemy_turns=0; active_turns=0
                for step in range(24):
                    if seen_sil and seen_slam and immune_checked:
                        break
                    s=await settle()
                    immune(s)
                    at,gu,ne=attacks(s),guards(s),neutrals(s)
                    want='boss';c=None
                    if not immune_checked and at:
                        c=at[0]
                    else:
                        c=(ne or gu or at)[0]
                    check(c is not None,'no card to play')
                    before,a,evs,logs=await play(c,want)
                    immune(a)
                    check(a['hp'][1]==68 and a['shield']==12,'immune Mizuno or Spirit Crack changed unexpectedly')
                    if 'mizuno:immune:block' in evs:
                        immune_checked=True
                    check('mizuno:heavy:fire' not in evs and not any('Spirit Surge' in x for x in logs),'removed Spirit Surge still happens')
                    enemy_turns+=1
                    is_rec=any(e.endswith(':recover') or e.endswith(':guardbroken_skip') for e in evs)
                    if is_rec: seen_rec=True
                    else: active_turns+=1
                    if any(e.startswith('mizuno:turn:p1:silence') for e in evs):
                        if not seen_sil:
                            check(active_turns==4,'Silence in the Stacks must fire on the 4th active enemy turn with the Crack up, got %d (total %d)'%(active_turns,enemy_turns))
                        seen_sil=True
                        check(any('Silence in the Stacks hits Ryo' in x for x in logs),'missing Silence combat log: '+json.dumps(logs))
                        surge_results.append({'silence':a['round']})
                    if any(e.startswith('mizuno:turn:p1:slam') for e in evs):
                        seen_slam=True
                        surge_results.append({'slam':a['round']})
                    if any(e.startswith('mizuno:turn:p1:chip') for e in evs):
                        if c['t']=='guard': guard_checked=True
                        else: ung_checked=True
                check(seen_sil,'Silence in the Stacks never fired')
                check(seen_slam,'Detention Slam never fired')
                check(immune_checked,'did not test a direct attack on immune Mizuno')

                broken=False
                for step in range(24):
                    s=await settle();immune(s)
                    at=attacks(s)
                    if at:c=at[0];want='crack'
                    else:c=s['cards'][0];want='crack'
                    before,a,evs,logs=await play(c,want)
                    check(a['hp'][1]==before['hp'][1],'shielded Mizuno lost HP')
                    if c['t']=='atk':
                        expected=max(0,before['shield']-max(1,c['dmg']+before['buff']))
                        check(a['shield']==expected,'Spirit Crack damage differs: expected %s got %s'%(expected,a['shield']))
                    if a['shield']==0:
                        check('mizuno:crack:shatter' in evs,'missing Spirit Crack break event')
                        broken=True;break
                    immune(a)
                check(broken,'did not break Spirit Crack')

                punished=False
                for k,remaining in enumerate((2,1)):
                    s=await settle()
                    art(s,'kneel')
                    check(s['vuln']==remaining and not s['immuneShown'] and s['shield']==0,
                          'expected kneeling vulnerability %s, got %s'%(remaining,s['vuln']))
                    at=attacks(s)
                    c=at[0] if at else s['cards'][0]
                    before,a,evs,logs=await play(c,'boss')
                    if c['t']=='atk':
                        check(a['hp'][1]<before['hp'][1],'attack during kneeling did not damage Mizuno')
                        punished=True
                    if k==0:
                        art(a,'kneel')
                        check(a['vuln']==1,'first kneeling turn did not leave one vulnerable turn')
                    else:
                        check(a['shield']==12 and a['shieldText']=='12/12','Spirit Crack did not reform to 12/12')
                        immune(a)
                check(punished,'no attack was available during the kneeling window')
                s=await settle()
                # After snapping back, make one more real move; a direct attack must still be blocked.
                at=attacks(s)
                if at:
                    before,a,evs,logs=await play(at[0],'boss')
                    check('mizuno:immune:block' in evs and a['hp'][1]==before['hp'][1],'Mizuno was not immune after snapping back')
                    immune(a)
                seen=await pg.evaluate("()=>window.__mizSeen")
                allowed={'pose-corrupt|assets/ch1-bosses/mizuno/mizuno_corrupted_sprite.webp',
                         'pose-blast|assets/ch1-bosses/mizuno/mizuno_corrupted_blast_pose.webp',
                         'pose-kneel|assets/ch1-bosses/mizuno/mizuno_kneeling_vulnerable.webp'}
                # Approved HP-dependent bruising on Mizuno's kneeling pose.
                bruised={'world/bruise/subboss/%d/mizuno_kneeling_vulnerable.webp'%lvl for lvl in (1,2,3)}
                for x in seen or []:
                    pose,_,src=x.partition('|')
                    if pose=='pose-kneel' and src.split('?')[0] in bruised:
                        check(os.path.isfile(os.path.join(site,src.split('?')[0])),'missing bruised Mizuno sprite: '+src)
                        allowed.add(x)
                check(seen and all(x in allowed for x in seen),'unexpected Mizuno sprite frames: '+json.dumps(seen))
                check(not errors,'browser errors during Mizuno fight')
                res['summary']={'surges':surge_results,'sprites':seen}
                print('summary',json.dumps(res['summary']),flush=True)
                res['passed']=True
            except Exception as e:
                import traceback;traceback.print_exc();res['err']=repr(e)
                if 'errors' in locals():print('page errors',errors,flush=True)
            finally:
                await b.close()
            results.append(res)
    return results

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--site',default=os.path.abspath(os.path.join(HERE,'..','..')))
    a=ap.parse_args()
    import tempfile
    with tempfile.TemporaryDirectory(prefix='mizuno_progress_') as td:
        os.environ['SWEEP_OUT']=td
        res=asyncio.run(run(os.path.abspath(a.site),False,False))
    ok=bool(res) and all(r.get('passed') and not r.get('err') for r in res)
    print(('PASS ' if ok else 'FAIL ')+'mizuno_progress_check: '+json.dumps([{'passed':r.get('passed',False),'err':r.get('err')} for r in res]))
    sys.exit(0 if ok else 1)

if __name__=='__main__':
    main()
