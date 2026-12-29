#!/usr/bin/env python3
"""Chapter 1 dull-side sword scene: arming, safe-area and conversation gates,
Chapter 2 expiration, staging, voice playback and once-per-playthrough."""
import argparse, asyncio, json, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'scene_check'))
import sclib

EXPECTED = [
 ['ryo', 'Wait. You only hit them with the back of your sword.'],
 ['aoi', 'The dull side. These students get the dull side.'],
 ['ryo', 'And who gets the sharp side?'],
 ['aoi', 'Things that aren’t students. Let’s hope we never meet one.']]
IDS = ['ryo_dull_1', 'aoi_dull_2', 'ryo_dull_3', 'aoi_dull_4']
passes, fails = [], []

def check(name, ok, detail=None):
    (passes if ok else fails).append(name)
    print(('PASS: ' if ok else 'FAIL: ') + name + ('' if ok or detail is None else ' :: ' + json.dumps(detail, ensure_ascii=False)), flush=True)
    return ok

CLEAR = r"""
try { autoSet(false); } catch(e) {}
try { close(); } catch(e) {}
try { commentHide(); } catch(e) {}
try { CH1_VOICE.stop('test:reset'); } catch(e) {}
if (AD.active) aoiDullEnd(AD.active);
AD.visit=null;
W.scr=0; W.dlg=false; W.busy=false; W.cut=false; W.paused=false; W.fading=0;
W.path=[]; W.pan=null; W.forced=null; W.runUp=false; W.lying=false; W.libPend=null;
W.ambOn=null; W.ambT=null; W.dgFight=null;
var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';}
delete SAVE.sc.aoi_dull; delete SAVE.sc.aoi_dull_pending;
SAVE.chapter=1;
"""

STATE = r"""(function(){
 var d=document.querySelector('#wdlg.on');
 var q=d&&d.querySelector('.q,.tw,.tx');
 return {room:W.inside&&W.inside.id,chapter:SAVE.chapter,
 pending:!!SAVE.sc.aoi_dull_pending,done:!!SAVE.sc.aoi_dull,
 active:AD.active?AD.active.phase:null,visit:!!AD.visit,
 scr:W.scr|0,dlg:!!d,text:q?q.textContent:'',
 ryo:dirTo(W.ryo,W.aoi.x,W.aoi.y),aoi:dirTo(W.aoi,W.ryo.x,W.ryo.y),
 rd:W.ryo.dir,ad:W.aoi.dir,moving:!!(W.ryo.moving||W.aoi.moving),
 voice:CH1_VOICE.storyVoiceStatus(),
 skip:[...document.querySelectorAll('button,[role=button]')].some(function(e){
   return /^\W*skip/i.test((e.textContent||'').trim())&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';})
 };
})()"""

HOOK = r"""(function(){
 window.__ad={events:[],duck:[],plays:[]};
 var oldEv=FFF_UI.ev;
 FFF_UI.ev=function(s){if(/^world:aoi:dull/.test(String(s)))__ad.events.push(String(s));return oldEv.apply(this,arguments);};
 if(window.AUDIO&&AUDIO.duckK){var dk=AUDIO.duckK;AUDIO.duckK=function(k){__ad.duck.push(k);return dk.apply(this,arguments);};}
 var lane=FFF_STORY_VOICE,old=lane.play;
 try{lane.play=function(){__ad.plays.push({t:performance.now(),overlapping:!!lane.state().playing});return old.apply(this,arguments);};}catch(e){}
 setInterval(function(){var v=CH1_VOICE.storyVoiceStatus();if(v.playing&&v.clip&&__ad.events.indexOf('voice:'+v.clip)<0)__ad.events.push('voice:'+v.clip);},40);
})()"""

async def main(args):
    from playwright.async_api import async_playwright
    site=os.path.abspath(args.site)
    for i,id in enumerate(IDS):
        f=os.path.join(site,'voice_pack','ch1',EXPECTED[i][0],id+'.mp3')
        check(id+' audio file exists',os.path.isfile(f))
    errs=[]
    async with async_playwright() as p:
        srv,b,ctx,pg=await sclib.boot_ch1(p,site,errs)
        try:
            async def ev(code):
                return await pg.evaluate("c=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r));}catch(e){return {__err:String(e&&e.stack||e)}}}",code)
            async def run(code):
                r=await ev('(function(){'+code+';return 1;})()')
                if isinstance(r,dict) and '__err' in r: raise RuntimeError(r['__err'])
                return r
            async def state():
                return await ev(STATE)
            async def go(room):
                if room.startswith('dl_'):
                    await run("var k="+json.dumps(room[3:])+";libS().e[k]=1;libGo(k);")
                else:
                    await run("intGo("+json.dumps(room)+",{});")
            async def reset(armed=True):
                await run(CLEAR)
                await go('dl_safeB')
                await pg.wait_for_timeout(250)
                await run(CLEAR)
                if armed:
                    await run("aoiDull();")
            async def wait_for(pred, seconds=6):
                end=time.time()+seconds
                st=await state()
                while time.time()<end:
                    st=await state()
                    if pred(st): return st
                    await asyncio.sleep(.1)
                return st

            await pg.evaluate("c=>__ev(c)",HOOK)
            check('approved dialogue text',await ev("AOI_DULL.map(function(l){return [l[0],l[1]];})") == EXPECTED,await ev("AOI_DULL"))

            await reset(False)
            excluded=[
              ('no sword swing',{'aoiSword':0,'ctx':{'flv':1}}),
              ('tutorial',{'aoiSword':1,'tut':1,'ctx':{}}),
              ('mini-boss',{'aoiSword':1,'mini':'mb_lib','ctx':{}}),
              ('boss',{'aoiSword':1,'boss':1,'ctx':{}}),
              ('bond',{'aoiSword':1,'ctx':{'dgk':'bond_lib'}}),
              ('scripted',{'aoiSword':1,'ctx':{'scr':1}}),
              ('side quest',{'aoiSword':1,'ctx':{'dgk':'sq_test'}}),
            ]
            bad=[]
            for name,st0 in excluded:
                if await ev("aoiDullOk("+json.dumps(st0)+")") is not False: bad.append(name)
            check('excluded fights do not arm the scene',not bad,bad)

            await run("SAVE.hp=MAXHP; back(true,{aoiSword:1,ctx:{flv:1},foes:[],endHp:MAXHP});")
            await pg.wait_for_timeout(1800)
            st=await state()
            check('qualifying ordinary win arms the pending scene without playing it immediately',st['pending'] and not st['active'] and not st['done'],st)

            await reset()
            await go('dl_hall')
            await pg.wait_for_timeout(2800)
            st=await state()
            foes=await ev("(W.dgF||[]).length")
            check('does not fire in an area with active enemies',bool(foes) and st['pending'] and not st['active'] and not st['done'],{'state':st,'foes':foes})

            await reset()
            await run("libS().e.safeA=1;libGo('safeA');libPend(function(){window.__adQueued=1;});")
            await pg.wait_for_timeout(2800)
            st=await state()
            check('does not fire when a scene is queued on entry',st['pending'] and not st['active'] and not st['done'],st)

            await reset()
            await go('dl_safeA')
            await run("scene(null,[['ryo','Another conversation.']]);")
            await pg.wait_for_timeout(2800)
            st=await state()
            check('does not fire during another conversation',st['pending'] and not st['active'] and not st['done'],st)

            await reset()
            await go('dl_safeA')
            st=await wait_for(lambda s:s.get('active')=='stage')
            staged=st.get('active')=='stage'
            await run("libPend(function(){window.__adLate=1;});")
            await pg.wait_for_timeout(1300)
            st=await state()
            check('queued conversation during staging prevents the dialogue',staged and st['pending'] and not st['active'] and not st['done'],st)
            await run("W.libPend=null;")

            await reset()
            await run("window.__ad.events=[];window.__ad.duck=[];window.__ad.plays=[];")
            await go('dl_safeA')
            st=await wait_for(lambda s:bool(s.get('active')))
            check('scene fires on entering a safe area after a qualifying win',st.get('active') in ('stage','talk'),st)
            check('control locks and Ryo and Aoi stop and face each other',
                  st.get('scr',0)>0 and not st.get('moving') and st.get('rd')==st.get('ryo') and st.get('ad')==st.get('aoi') and st.get('rd')!=st.get('ad'),st)

            norm=lambda t:(t or '').replace('’',"'").replace('\u2060','').replace('\u200b','')
            await run("window.__ad.heard=[];window.__adH=setInterval(function(){var v=CH1_VOICE.storyVoiceStatus();if(v.playing&&v.clip&&__ad.heard.indexOf(v.clip)<0)__ad.heard.push(v.clip);},20);")
            for i,id in enumerate(IDS):
                st=await wait_for(lambda s,i=i:s.get('dlg') and norm(EXPECTED[i][1]) in norm(s.get('text')),8)
                shown=st.get('dlg') and norm(EXPECTED[i][1]) in norm(st.get('text'))
                st2=await wait_for(lambda s,id=id:s.get('voice',{}).get('playing') and s['voice'].get('clip')==id,5)
                check('line %d displays and plays %s'%(i+1,id),bool(shown) and st2.get('voice',{}).get('clip')==id and st2.get('voice',{}).get('playing'),st2)
                if i==0:
                    mix=await ev("FFF_STORY_VOICE.state()")
                    duck=await ev("window.__ad.duck")
                    check('story voice uses 0.74 volume and music ducks to 0.70',
                          abs((mix or {}).get('level',0)-.74)<.001 and .70 in (duck or []),{'mix':mix,'duck':duck})
                    await pg.touchscreen.tap(195,100)
                    await pg.wait_for_timeout(150)
                    outside=await state()
                    check('outside tap does not stop or skip the new-game scene',
                          outside.get('voice',{}).get('playing') and outside['voice'].get('clip')==id and not outside.get('skip'),outside)
                if i==1:
                    auto=pg.locator('#wdlg .wauto,#wauto').first
                    if await auto.count() and await auto.is_visible():
                        await auto.tap(timeout=2000)
                        await pg.wait_for_timeout(120)
                        a1=await state()
                        await auto.tap(timeout=2000)
                        await pg.wait_for_timeout(120)
                        a2=await state()
                        check('Auto toggle does not stop the voice',a1.get('voice',{}).get('clip')==id and a2.get('voice',{}).get('clip')==id,[a1,a2])
                await wait_for(lambda s:not s.get('voice',{}).get('playing') and not s.get('voice',{}).get('pending'),8)
                await pg.wait_for_timeout(250)
                await run("W.dlgArm=0;")
                btn=pg.locator('#wdlg.on .bt button').first
                if await btn.count() and await btn.is_visible():
                    await btn.tap(timeout=3000)
                else:
                    await pg.locator('#wdlg.on .tw').tap(timeout=3000)
                await pg.wait_for_timeout(250)

            await pg.wait_for_timeout(300)
            st=await state()
            check('control returns and the scene is saved as played',not st.get('active') and st.get('scr')==0 and not st.get('dlg') and st.get('done') and not st.get('pending'),st)
            plays=await ev("window.__ad.plays")
            check('four story voices played without overlap',isinstance(plays,list) and len(plays)==4 and not any(x['overlapping'] for x in plays),plays)

            await run("if(aoiDullOk({aoiSword:1,ctx:{flv:1}}))aoiDull();")
            await go('hall')
            await pg.wait_for_timeout(2800)
            st=await state()
            check('scene does not repeat in the same playthrough',not st.get('active') and not st.get('pending') and st.get('done'),st)

            await reset()
            await run("window.FFF_SKIP_C2_TRANS=1;W._c2SkipCine=1;c2Begin(false);")
            await pg.wait_for_timeout(1500)
            st=await state()
            check('entering Chapter 2 clears a pending scene',st.get('chapter')==2 and not st.get('pending') and st.get('done') and not st.get('active'),st)
            await run(CLEAR)
            await run("SAVE.chapter=2;SAVE.sc.aoi_dull=1;")
            ch2=await ev("(function(){for(var k in INT){if(INT[k].c2&&INT[k].c2!=='town')return k;}return null;})()")
            if ch2: await run("intGo("+json.dumps(ch2)+",{});")
            await run("if(aoiDullOk({aoiSword:1,ctx:{flv:1}}))aoiDull();")
            await pg.wait_for_timeout(2200)
            st=await state()
            check('scene never plays in Chapter 2',not st.get('active') and not st.get('pending'),st)
            await run("SAVE.chapter=1;")
            await go('dl_safeA')
            await pg.wait_for_timeout(2500)
            st=await state()
            check('discarded scene stays discarded if Chapter 1 is revisited',not st.get('active') and not st.get('pending') and st.get('done'),st)

            check('no page errors',not errs,errs)
        finally:
            await b.close()
            srv.shutdown()

def cli():
    ap=argparse.ArgumentParser()
    ap.add_argument('--site',default=ROOT)
    args=ap.parse_args()
    try:
        asyncio.run(main(args))
    except Exception as e:
        import traceback; traceback.print_exc()
        check('scene check completed',False,repr(e))
    print('aoi_dull_scene_check: %d PASS, %d FAIL'%(len(passes),len(fails)),flush=True)
    sys.exit(1 if fails else 0)

if __name__=='__main__':
    cli()
