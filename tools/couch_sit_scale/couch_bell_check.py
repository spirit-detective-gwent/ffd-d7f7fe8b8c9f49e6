#!/usr/bin/env python3
"""Check each Chapter 1 couch applies its own base's Card/Bell before the boss,
and that no bell text appears during first or repeat rests after the boss."""
import argparse, json, re, sys
from playwright.sync_api import sync_playwright
import sit_visibility_check as V

ROOMS = {
    'dl_safeA': ('lib', 'libS', 'libRestArm', 'safeA', 'mb_lib', r'bell'),
    'dl_safeB': ('lib', 'libS', 'libRestArm', 'safeB', 'mb_lib', r'bell'),
    'am_kiln': ('art', 'artS', 'artRestArm', 'kiln', 'mb_art', r'bell'),
    'cf_staff': ('cafe', 'cafS', 'cafRestArm', 'staff', 'mb_cafe', r'bell'),
    'sf_coach': ('field', 'fldS', 'raceRestArm', 'coach', 'mb_field', r'whistle'),
    'gy_annex': ('gym', 'gymS', 'gkRestArm', 'annex', None, r'buzzer'),
}
BASES = ['libS', 'artS', 'cafS', 'fldS', 'gymS']

OBSERVE = r"""() => {
  if(window.__bellObserver) window.__bellObserver.disconnect();
  window.__bellTexts = [];
  const seen = new Set();
  function visible(el) {
    for (let e=el; e && e.nodeType===1; e=e.parentElement) {
      if (e.hidden) return false;
      if (e===document.getElementById('wtoast')) {
        if(!e.classList.contains('go')) return false;
        continue;
      }
      // Entrance animations start at opacity 0; active dialogue is still part of the flow.
      if (['wcomment','wdlg','whelp','wrest','wban','wfade','hrfade'].includes(e.id)) {
        if(getComputedStyle(e).display==='none') return false;
        continue;
      }
      const c=getComputedStyle(e);
      if(c.display==='none' || c.visibility==='hidden' || c.visibility==='collapse') return false;
      if(Number(c.opacity)===0 && !(e.getAnimations && e.getAnimations().length)) return false;
    }
    return true;
  }
  function add(source, text) {
    text=String(text || '').replace(/\s+/g,' ').trim();
    if(!text)return;
    const key=source+'|'+text;
    if(!seen.has(key)){seen.add(key);window.__bellTexts.push({source,text});}
  }
  const boxes='#wcomment,#wtoast,#wdlg,#whelp,#wrest,#wban,#cf-tut-modal';
  function scanBoxes() {
    document.querySelectorAll(boxes).forEach(e=>{
      if(visible(e)) add(e.id,e.textContent);
    });
    const cs=window._commentState && window._commentState();
    if(cs && cs.showing)add('wcomment',cs.text);
  }
  window.__bellScan=function() {
    scanBoxes();
    const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let n;
    while((n=walk.nextNode())) {
      const p=n.parentElement;
      if(!p || p.closest('script,style,noscript') || !n.nodeValue.trim())continue;
      if(/bell|whistle|buzzer/i.test(n.nodeValue) && visible(p))
        add(p.closest('[id]')?p.closest('[id]').id:p.tagName,n.nodeValue);
    }
    document.querySelectorAll('[aria-label],[title]').forEach(e=>{
      const t=(e.getAttribute('aria-label')||'')+' '+(e.getAttribute('title')||'');
      if(/bell|whistle|buzzer/i.test(t) && visible(e))add((e.closest('[id]')||e).id+'@aria',t);
    });
    return window.__bellTexts;
  };
  const mo=new MutationObserver(()=>scanBoxes());
  mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']});
  window.__bellObserver=mo;
}"""

GUARDS = {
    'lib': (['hall0', 'hall1'], ['peri_ev', 'mini_mb_lib', 'mb_lib']),
    'art': (['alobby0', 'aclay0'], ['band_ev', 'ref', 'mini_mb_art', 'mb_art']),
    'cafe': (['cline0', 'ckitchen0', 'gcooler'], ['ref', 'mini_mb_cafe', 'mb_cafe']),
    'field': (['fbay0', 'flockers0'], ['ref', 'mini_mb_field', 'mb_field']),
    'gym': (['gfoyer0', 'gconcourse0'], ['ref', 'mini_gym', 'gouki']),
}

NARRATION = {
    'lib': ('One Card off. ', 'Far off, a bell rings once.', 'A bell rings ('),
    'art': ('One Mark off. ', 'Out in the hall, a bell rings once.', 'A bell rings ('),
    'cafe': ('One ticket off. ', 'Out in the kitchen, a bell rings once.', 'A bell rings ('),
    'field': ('One Foul off. ', 'Out on the track, a whistle blows once.', 'A whistle ('),
    'gym': ('One strike off. ', 'The buzzer counts it.', None),
}

def followup_cases(page,c,after,report,failures):
    room,base,getter=c['room'],c['base'],c['getter']
    problems=[]
    clear="""() => {
      const A=WORLD_API,T=A.couchTestX,W=T.W();
      A.sitClearX();
      W.dlg=false;W.scr=0;W.cut=false;W.busy=false;W.fading=false;W._couchPromptOpen=0;
      const d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';}
      if(window.commentHide)window.commentHide();
    }"""
    state="""c => {
      const T=WORLD_API.couchTestX,W=T.W(),S=T.SAVE(),o=T[c.getter](),h=o.hush;
      const d=document.getElementById('wdlg');
      return {room:W.inside&&W.inside.id,hp:S.hp,max:T.MAXHP(),cards:Number(h.noise)||0,bells:Number(h.bells)||0,
        armed:T.couchBaseInfo(c.room).armed(),f:JSON.stringify(o.f||{}),
        prompt:!!(W._couchPromptOpen || (d&&d.classList.contains('on')&&[...d.querySelectorAll('button')].some(b=>/Not now/.test(b.textContent)))),
        dialog:d&&d.classList.contains('on')?d.textContent:'',
        sit:W.sit?{phase:W.sit.phase,confirmed:!!W.sit.confirmedRest,done:!!W.sit.restDone,resting:!!W.sit.resting}:null,
        fade:!!window.__followFade};
    }"""

    page.evaluate(clear)
    page.evaluate("""c => {
      const T=WORLD_API.couchTestX,S=T.SAVE(),o=T[c.getter]();
      S.hp=20;o.f[c.guard]=1;
      window.__followFade=false;
      if(window.__followObs)window.__followObs.disconnect();
      window.__followObs=new MutationObserver(()=>{if(document.getElementById('hrfade'))window.__followFade=true;});
      window.__followObs.observe(document.documentElement,{childList:true,subtree:true});
    }""",c)
    before=page.evaluate(state,c)
    if before['armed']:problems.append('rest visit was not consumed')
    page.evaluate("() => WORLD_API.sitTapX()")
    page.clock.run_for(350)
    tapped=page.evaluate(state,c)
    if tapped['prompt']:problems.append('second tap offered Rest: '+tapped['dialog'])
    seated=False
    for _ in range(50):
        page.clock.run_for(100)
        now=page.evaluate(state,c)
        if now['prompt']:problems.append('second tap later offered Rest');break
        if now['sit'] and now['sit']['phase']=='seated':
            seated=True;break
    page.clock.run_for(1500)
    end=page.evaluate(state,c)
    if not seated:problems.append('second tap did not perform a plain sit: '+json.dumps(end))
    if end['fade'] or (end['sit'] and (end['sit']['confirmed'] or end['sit']['done'] or end['sit']['resting'])):
        problems.append('second tap started a rest: '+json.dumps(end))
    for k in ['hp','cards','bells','armed','f']:
        if end[k]!=before[k]:problems.append(f"second tap changed {k}: {before[k]} -> {end[k]}")

    # A zero-token or token rest on a new visit must offer Rest again.
    page.evaluate(clear)
    page.evaluate("room => WORLD_API.sitGoX(room)",room)
    page.clock.run_for(1000)
    page.evaluate(clear)
    page.evaluate("() => WORLD_API.sitTapX()")
    page.clock.run_for(350)
    again=page.evaluate(state,c)
    if not again['prompt'] or not again['armed']:
        problems.append('new visit did not offer Rest: '+json.dumps(again))
    if again['prompt']:
        page.locator('#wdlg button',has_text='Not now').dispatch_event('click')

    fallback=[]
    opener,rest,toast=NARRATION[base]
    for cards in ([] if base=='gym' else [0,1]):
        page.evaluate(clear)
        r=page.evaluate("""c => {
          const T=WORLD_API.couchTestX,W=T.W(),o=T[c.getter]();
          const saved=JSON.stringify(o.hush),arm=W[c.arm],pend=W.libPend;
          o.hush.noise=c.cards;o.hush.bells=0;W[c.arm]=c.armv;
          try{
            const r=T.restFallback(c.base);
            return Object.assign(r,{cards:o.hush.noise,bells:o.hush.bells});
          }finally{o.hush=JSON.parse(saved);W[c.arm]=arm;W.libPend=pend;}
        }""",dict(c,cards=cards))
        if base=='gym':
            expected='A breather. '+(opener if cards else '')+rest
        else:
            expected=(opener if cards else '')+toast+'1/3).'
        fallback.append(r)
        if base=='gym':
            # Gym uses gkSay, which may queue the line as a pending message.
            continue
        if not r['ok'] or r['out']!=[expected]:
            problems.append(f'fallback toast with {cards} cards: {r}, expected {expected!r}')
        if r['cards']!=0 or r['bells']!=1:
            problems.append(f'fallback rest counters: {r}')

    # After the boss, a previously consumed visit must still offer a free rest.
    page.evaluate(clear)
    page.evaluate("""c => {
      const T=WORLD_API.couchTestX,W=T.W(),S=T.SAVE();
      if(c.boss)S.mb[c.boss]=1;else S.gouki=1;
      W[c.arm]=null;S.hp=10;
    }""",c)
    page.evaluate("() => WORLD_API.sitTapX()")
    page.clock.run_for(350)
    post=page.evaluate(state,c)
    if not post['prompt']:
        problems.append('post-boss free rest prompt missing: '+json.dumps(post))
    else:
        before_post=page.evaluate(state,c)
        page.locator('#wdlg button',has_text='Rest').dispatch_event('click')
        done=False
        for _ in range(160):
            page.clock.run_for(100)
            z=page.evaluate(state,c)
            if z['sit'] and z['sit']['done'] and not z['sit']['resting']:
                done=True;break
        z=page.evaluate(state,c)
        if not done or z['hp']!=z['max'] or z['cards']!=before_post['cards'] or z['bells']!=before_post['bells']:
            problems.append('post-boss free rest failed: '+json.dumps(z))

    mode='same visit after '+c['mode']
    report.append(dict(room=room,mode=mode,before=before,after=end,fallback=fallback,problems=problems))
    print(('FAIL ' if problems else 'PASS ')+f'{room} {mode}: second tap plain sit, new visit and post-boss prompt',flush=True)
    for pr in problems:
        print('  '+pr,flush=True)
    failures.extend(f'{room} {mode}: {pr}' for pr in problems)

def extra_cases(browser, report, failures):
    """Active-base rests at 0 and 1 token, plus the third alarm from 0 tokens."""
    special = {
        'lib': r'Far off, a bell rings once|Third bell',
        'art': r'Out in the hall, a bell rings once|Third bell',
        'cafe': r'Out in the kitchen, a bell rings once|Third bell',
        'field': r'Out on the track, a whistle blows once|Third whistle',
        'gym': r'The buzzer counts it',
    }
    for room,(base,getter,arm,armv,boss,word) in ROOMS.items():
        ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.clock.install()
        try:
            V.setup(page,room)
            page.clock.pause_at(page.evaluate("Date.now()")/1000+1)
            page.evaluate("() => {window.FFF_NATIVE_TO=(fn,ms)=>window.setTimeout(fn,ms);window.FFF_COMMENT_MS=250;}")
            cases=[('zero cards',0,0),('one card',1,0)]
            if room!='dl_safeB':cases.append(('zero cards third alarm',0,2))
            for mode,cards,bells in cases:
                regular,keep=GUARDS[base]
                page.evaluate("""c => {
                  const A=WORLD_API,T=A.couchTestX,W=T.W(),S=T.SAVE();
                  A.sitClearX();
                  S.chapter=1;S.ch1=0;S.mb=S.mb||{};S.gouki=0;
                  delete S.mb.mb_lib;delete S.mb.mb_art;delete S.mb.mb_cafe;delete S.mb.mb_field;
                  for(const b of ['mb_lib','mb_art','mb_cafe','mb_field']) if(b!==c.boss) S.mb[b]=1;
                  if(c.base!=='gym') S.gouki=1;
                  S.mb['mini_mb_'+c.base]=1;
                  const o=T[c.getter]();
                  o.hush={on:1,seen:1,noise:c.cards,bells:c.bells,roll:{},def:{},calm:{},found:{}};
                  S.sit={};W.sitMem={};window.STORY.bond(S).path='fierce';
                  S.tips=Object.assign(S.tips||{},{howto:1,libdg:1,safe:1,safe_rest:1,librest:1,artrest:1,racerest:1});
                  A.sitGoX(c.room);
                }""",dict(room=room,base=base,boss=boss,getter=getter,cards=cards,bells=bells))
                page.clock.run_for(1200)
                before=page.evaluate("""c => {
                  const A=WORLD_API,T=A.couchTestX,W=T.W(),S=T.SAVE(),o=T[c.getter]();
                  A.sitClearX();
                  W.dlg=false;W.scr=0;W.cut=false;W.busy=false;W.fading=false;W._couchPromptOpen=0;W.libP=[];W.pend=[];
                  const d=document.getElementById('wdlg');if(d)d.className='';
                  if(window.commentHide)window.commentHide();
                  S.hp=10;W[c.arm]=c.armv;
                  o.hush.noise=c.cards;o.hush.bells=c.bells;
                  o.f={};o.rf={};
                  c.regular.concat(c.keep).forEach(k=>{o.f[k]=1;o.rf[k]=1;});
                  window.__extraAudio=[];
                  const audio=window.AUDIO;
                  if(audio && typeof audio.play==='function' && !audio.__extraWrapped){
                    const orig=audio.play;
                    audio.play=function(){window.__extraAudio.push(String(arguments[0]));return orig.apply(this,arguments);};
                    audio.__extraWrapped=true;
                  }
                  window.__extraFade=false;
                  window.__extraFadeObs && window.__extraFadeObs.disconnect();
                  window.__extraFadeObs=new MutationObserver(()=>{if(document.getElementById('hrfade'))window.__extraFade=true;});
                  window.__extraFadeObs.observe(document.documentElement,{childList:true,subtree:true});
                  return {noise:o.hush.noise,bells:o.hush.bells,can:T.couchCanRest(T.couchBaseInfo(c.room))};
                }""",dict(room=room,getter=getter,arm=arm,armv=armv,cards=cards,bells=bells,regular=regular,keep=keep))
                page.evaluate(OBSERVE)
                page.evaluate("() => WORLD_API.sitTapX()")
                page.clock.run_for(350)
                prompt=page.locator('#wdlg').inner_text()
                page.locator('#wdlg button',has_text='Rest').dispatch_event('click')
                finished=False
                for _ in range(160):
                    page.clock.run_for(100)
                    st=page.evaluate("""() => {window.__bellScan();if(document.getElementById('hrfade'))window.__extraFade=true;
                      const s=WORLD_API.couchTestX.W().sit;return s?{done:!!s.restDone,resting:!!s.resting}:null;}""")
                    if st and st['done'] and not st['resting']:
                        finished=True;break
                for _ in range(15):
                    page.clock.run_for(100)
                    page.evaluate("() => window.__bellScan()")
                after=page.evaluate("""getter => {
                  const T=WORLD_API.couchTestX,W=T.W(),S=T.SAVE(),o=T[getter](),h=o.hush;
                  return {noise:h.noise,bells:h.bells,hp:S.hp,max:T.MAXHP(),f:Object.keys(o.f||{}),rf:Object.keys(o.rf||{}),
                    mb:S.mb||{},gouki:!!S.gouki,fade:!!window.__extraFade,armed:T.couchBaseInfo(W.inside&&W.inside.id)?T.couchBaseInfo(W.inside.id).armed():null,
                    collection:!!(h.def&&h.def.coll)||!!h.bellsColl||!!W.libPend,
                    audio:window.__extraAudio,texts:window.__bellScan()};
                }""",getter)
                problems=[]
                if 'Not now' not in prompt:problems.append('unexpected prompt: '+prompt)
                if not finished or after['hp']!=after['max']:problems.append(f"rest incomplete: finished={finished}, hp={[after['hp'],after['max']]}")
                if not after['fade']:problems.append('no fade')
                expected_cards=0 if cards==0 else cards-1
                if after['noise']!=expected_cards:problems.append(f"cards {cards} -> {after['noise']}, expected {expected_cards}")
                if after['bells']!=min(3,bells+1):problems.append(f"bells {bells} -> {after['bells']}, expected {min(3,bells+1)}")
                for k in regular:
                    if k in after['f']:problems.append('regular guard not reset: '+k)
                    if base!='gym' and k in after['rf']:problems.append('regular refill guard not reset: '+k)
                for k in keep:
                    if k not in after['f']:problems.append('non-regular guard reset: '+k)
                    if k not in after['rf']:problems.append('non-regular refill guard reset: '+k)
                if not after['mb'].get('mini_mb_'+base):problems.append('sub-boss defeat flag reset')
                if (boss and after['mb'].get(boss)) or (base=='gym' and after['gouki']):problems.append('boss state changed')
                for other in ['mb_lib','mb_art','mb_cafe','mb_field']:
                    if other!=boss and not after['mb'].get(other):problems.append('other boss defeat flag reset: '+other)
                if base!='gym' and not after['gouki']:problems.append('other boss defeat flag reset: gouki')
                shown=' | '.join(t['text'] for t in after['texts'])
                opener,rest_line,_=NARRATION[base]
                if not (base=='gym' and bells==2):
                    if base=='gym':
                        expected_line='A breather. '+(opener if cards else '')+rest_line
                    else:
                        expected_line=(opener if cards else '')+rest_line
                    comments=[t['text'] for t in after['texts'] if t['source'] in ['wcomment','wtoast']]
                    if not any(expected_line in t for t in comments):
                        problems.append('narration missing: '+expected_line+' | observed: '+json.dumps(comments,ensure_ascii=False))
                no_cost=any(re.search(r'One (Card|Mark|ticket|Foul|strike) off\.',t['text']) for t in after['texts'])
                if cards==0 and no_cost:problems.append('zero-token rest claimed a token was removed')
                if not re.search(special[base],shown,re.I):
                    # Gym's third buzzer opens its own scene.
                    if not (base=='gym' and bells==2 and after['collection']):
                        problems.append('alarm text missing')
                if bells==2 and not after['collection']:problems.append('third alarm consequence missing')
                if bells<2 and after['collection']:problems.append('alarm consequence triggered early')
                if bells==0 and (cards==0 or room=='dl_safeA'):
                    followup_cases(page,dict(room=room,base=base,getter=getter,arm=arm,armv=armv,boss=boss,guard=regular[0],mode=mode),after,report,failures)
                report.append(dict(room=room,mode=mode,before=before,after=after,problems=problems))
                print(('FAIL ' if problems else 'PASS ')+f"{room} {mode}: {base} cards {cards} -> {after['noise']}, bells {bells} -> {after['bells']}, hp 10 -> {after['hp']}, audio {sorted(set(after['audio']))}",flush=True)
                for pr in problems:print('  '+pr,flush=True)
                failures.extend(f'{room} {mode}: {pr}' for pr in problems)
        except Exception as e:
            failures.append(f'{room} extra: {e}')
            print('FAIL',room,'extra',str(e)[:1200],flush=True)
        for e in errors:
            failures.append(f'{room} extra: page error: {e}')
            print('FAIL page error',room,e,flush=True)
        ctx.close()

def run():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--json',help='Write observed rest-flow text to this file')
    ap.add_argument('--extra-only',action='store_true',help='Run only the 0-token, 1-token and third-alarm cases')
    args=ap.parse_args()
    failures=[]
    report=[]
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for room,(base,getter,arm,armv,boss,word) in ([] if args.extra_only else ROOMS.items()):
            ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
            page=ctx.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.clock.install()
            try:
                V.setup(page,room)
                page.clock.pause_at(page.evaluate("Date.now()")/1000+1)
                page.evaluate("() => {window.FFF_NATIVE_TO=(fn,ms)=>window.setTimeout(fn,ms);window.FFF_COMMENT_MS=250;}")
                for post in [False,True]:
                    page.evaluate("""c => {
                      const A=WORLD_API,T=A.couchTestX,W=T.W(),S=T.SAVE();
                      A.sitClearX();
                      S.chapter=1;S.ch1=0;S.mb=S.mb||{};S.gouki=0;
                      for(const b of ['mb_lib','mb_art','mb_cafe','mb_field']) delete S.mb[b];
                      // Beat the other bases to verify that only this base controls its own rest.
                      for(const b of ['mb_lib','mb_art','mb_cafe','mb_field']) if(b!==c.boss) S.mb[b]=1;
                      if(c.base!=='gym') S.gouki=1;
                      if(c.post){if(c.boss)S.mb[c.boss]=1;else{S.gouki=1;}}
                      for(const g of c.bases){
                        const o=T[g]();
                        o.hush={on:1,seen:1,noise:2,bells:0,roll:{},def:{},calm:{},found:{}};
                      }
                      S.sit={};W.sitMem={};window.STORY.bond(S).path='fierce';
                      S.tips=Object.assign(S.tips||{},{howto:1,libdg:1,safe:1,safe_rest:1,librest:1,artrest:1,racerest:1});
                      A.sitGoX(c.room);
                    }""",dict(room=room,base=base,boss=boss,post=post,bases=BASES))
                    page.clock.run_for(1200)
                    for repeat in [False,True]:
                        mode=('post-boss' if post else 'pre-boss')+(' repeat' if repeat else '')
                        page.evaluate("""c => {
                          const A=WORLD_API,T=A.couchTestX,W=T.W(),S=T.SAVE();
                          A.sitClearX();
                          W.dlg=false;W.scr=0;W.cut=false;W.busy=false;W.fading=false;W._couchPromptOpen=0;W.libP=[];W.pend=[];
                          const d=document.getElementById('wdlg');if(d)d.className='';
                          if(window.commentHide)window.commentHide();
                          S.hp=10;
                          if(!c.repeat)W[c.arm]=c.armv;
                          else if(!c.post) {
                            // Enter the room again to rearm the normal once-per-visit rest.
                          }
                        }""",dict(arm=arm,armv=armv,repeat=repeat,post=post))
                        if repeat:
                            page.evaluate("room => WORLD_API.sitGoX(room)",room)
                            page.clock.run_for(1000)
                            page.evaluate("""() => {
                              const W=WORLD_API.couchTestX.W();
                              W.dlg=false;W.scr=0;W.cut=false;W.busy=false;W.fading=false;W._couchPromptOpen=0;W.libP=[];W.pend=[];
                              const d=document.getElementById('wdlg');if(d)d.className='';
                              if(window.commentHide)window.commentHide();
                            }""")
                        counters="""bases => Object.fromEntries(bases.map(g=>{
                          const h=WORLD_API.couchTestX[g]().hush||{};
                          return [g,[Number(h.noise)||0,Number(h.bells)||0]];
                        }))"""
                        before=page.evaluate(counters,BASES)
                        page.evaluate(OBSERVE)
                        page.evaluate("() => WORLD_API.sitTapX()")
                        page.clock.run_for(350)
                        page.evaluate("() => window.__bellScan()")
                        page.locator('#wdlg button',has_text='Rest').dispatch_event('click')
                        finished=False
                        for _ in range(160):
                            page.clock.run_for(100)
                            st=page.evaluate("""() => {window.__bellScan();const s=WORLD_API.couchTestX.W().sit;
                              return s?{phase:s.phase,done:!!s.restDone,resting:!!s.resting}:null;}""")
                            if st and st['done'] and not st['resting']:
                                finished=True;break
                        for _ in range(15):
                            page.clock.run_for(100)
                            page.evaluate("() => window.__bellScan()")
                        after=page.evaluate(counters,BASES)
                        texts=page.evaluate("() => window.__bellScan()")
                        # Stand up and collect anything shown at the end of the flow.
                        page.mouse.click(200,420)
                        for _ in range(10):
                            page.clock.run_for(100)
                            page.evaluate("() => window.__bellScan()")
                        texts=page.evaluate("() => window.__bellScan()")
                        hp=page.evaluate("() => [WORLD_API.couchTestX.SAVE().hp,WORLD_API.couchTestX.MAXHP()]")
                        problems=[]
                        inside=page.evaluate("() => WORLD_API.couchTestX.W().inside && WORLD_API.couchTestX.W().inside.id")
                        if inside!=room:problems.append('wrong room '+str(inside))
                        if not finished or hp[0]!=hp[1]:problems.append(f'rest incomplete: finished={finished}, hp={hp}')
                        for g in BASES:
                            expected=list(before[g])
                            if not post and g==getter:
                                expected=[max(0,expected[0]-1),min(3,expected[1]+1)]
                            if after[g]!=expected:
                                problems.append(f'{g}: {before[g]} -> {after[g]}, expected {expected}')
                        pat=re.compile(r'\b(bells?|whistles?|buzzers?)\b',re.I)
                        mentions=[t for t in texts if pat.search(t['text'])]
                        specific={
    'lib':r'Far off, a bell rings once|Third bell',
    'art':r'Out in the hall, a bell rings once|Third bell',
    'cafe':r'Out in the kitchen, a bell rings once|Third bell',
    'field':r'Out on the track, a whistle blows once|Third whistle',
    'gym':r'The buzzer counts it',
}
                        base_pat=re.compile(specific[base],re.I)
                        dialogue=[t for t in texts if t['source'] in ['wcomment','wtoast','wdlg','whelp','wrest','wban']]
                        if not post and not any(base_pat.search(t['text']) for t in dialogue):
                            problems.append('pre-boss rest did not show '+word+' text')
                        if post and mentions:
                            problems.append('post-boss bell text: '+json.dumps(mentions,ensure_ascii=False))
                        expected_chat=page.evaluate("""c => WORLD_API.couchTestX.SITR[c.room].chat.map(x=>x[1])
                          .filter((x,i,a)=>!(c.post && (/\\b(bells?|whistles?|buzzers?)\\b/i.test(x) || (x==='Yeah.' && i>0 && /\\b(bells?|whistles?|buzzers?)\\b/i.test(a[i-1]))))) /* Erik: Ryo's reply is cut with the whistle line */""",dict(room=room,post=post))
                        shown=' | '.join(t['text'] for t in texts if t['source']=='wcomment')
                        for line in expected_chat:
                            if line not in shown:problems.append('bond line missing: '+line)
                        if not any(t['source']=='wdlg' for t in texts):problems.append('prompt text was not captured')
                        report.append(dict(room=room,mode=mode,before=before,after=after,texts=texts,problems=problems))
                        print(('FAIL ' if problems else 'PASS ')+f'{room} {mode}: {base} noise/bells {before[getter]} -> {after[getter]}',flush=True)
                        for pr in problems:
                            print('  '+pr,flush=True)
                        failures.extend(f'{room} {mode}: {pr}' for pr in problems)
            except Exception as e:
                failures.append(f'{room}: {e}')
                print('FAIL',room,str(e)[:1200],flush=True)
            for e in errors:
                failures.append(f'{room}: page error: {e}')
                print('FAIL page error',room,e,flush=True)
            ctx.close()
        extra_cases(browser,report,failures)
        browser.close()
    if args.json:
        with open(args.json,'w') as f:json.dump(report,f,ensure_ascii=False,indent=2)
    print(f'{len(report)} rests checked; {len(failures)} failures',flush=True)
    return 1 if failures else 0

if __name__=='__main__':
    try: code=run()
    finally: V.httpd.shutdown()
    sys.exit(code)
