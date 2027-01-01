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

def run():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--json',help='Write observed rest-flow text to this file')
    args=ap.parse_args()
    failures=[]
    report=[]
    with sync_playwright() as p:
        browser=p.chromium.launch()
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
        browser.close()
    if args.json:
        with open(args.json,'w') as f:json.dump(report,f,ensure_ascii=False,indent=2)
    print(f'{len(report)} rests checked; {len(failures)} failures',flush=True)
    return 1 if failures else 0

if __name__=='__main__':
    try: code=run()
    finally: V.httpd.shutdown()
    sys.exit(code)
