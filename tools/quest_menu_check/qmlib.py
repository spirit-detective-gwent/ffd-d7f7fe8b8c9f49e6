"""quest_menu_check shared harness: serves a snapshot of index.html, boots a Chapter 2 save at 390x844 touch, and exposes the in-page probes.
Self-contained except for tools/save_check/sclib.py (server, site snapshot, eval hook, skip helper) and the save_check corpus."""
import asyncio, json, os, sys, re, time, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(WT, 'tools', 'save_check'))
import sclib
from playwright.async_api import async_playwright

def L(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)

PST = r"""(function(){ var T=document.getElementById('title'); return {on:!!W.on, ts:!!(T&&T.offsetParent!==null&&getComputedStyle(T).display!=='none'), veil:!!document.getElementById('svBoot'), ryo:!!W.ryo}})()"""
QUIET = "root.FFF_NO_TUT=1; root.FFF_SKIP_INTRO=1; root.FFF_ESC_ROLL=0; root.FSAVE=function(){ var r; try{ try{SV.force=1}catch(e){} r=save() } finally { try{SV.force=0}catch(e){} } return r }; 1"
HUSH = "(function(){try{if(typeof phClose==='function')phClose()}catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1})()"

def inject_js(storage):
    items = {k: (v if isinstance(v, str) else json.dumps(v, separators=(',', ':'))) for k, v in storage.items()}
    return "(function(){ try{ if(sessionStorage.getItem('__sc_inj')) return; sessionStorage.setItem('__sc_inj','1'); var S=%s; for(var k in S) localStorage.setItem(k,S[k]); }catch(e){} })()" % json.dumps(items)

OVERLAYS = "#nqsting"   # full-screen stings / cinematics a real player watches finish before the menu can be touched
DISMISS = "#wlvc.on .wnext"   # cards a real player taps away (the Bond level-up card): tapped with a real touch, like the player does

async def wait_clear(pg, timeout=30.0):
    """wait until no full-screen overlay covers the page (the new-quest sting plays ~5 s; a level-up card is tapped away);
    returns '' or the overlay still up after the timeout"""
    t0 = time.time(); up = ''
    while time.time() - t0 < timeout:
        nx = await pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e||e.offsetParent===null)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", DISMISS)
        if nx: await pg.touchscreen.tap(*nx); await pg.wait_for_timeout(500); continue
        up = await pg.evaluate("(s)=>{var e=document.querySelector(s);return e?(e.id||e.className||'overlay'):''}", OVERLAYS)
        if not up: return ''
        await pg.wait_for_timeout(400)
    return up

async def tap_el(pg, sel):
    """real touch tap on sel; returns True, False (not found / hidden) or 'blocked:<element>' when something else sits on top of it"""
    await wait_clear(pg)
    c = await pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e||e.offsetParent===null)return null;e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return {at:[x,y],ok:!!h&&(h===e||e.contains(h)),hit:h?(h.tagName+'#'+(h.id||'')+'.'+String(h.className||'').slice(0,40)+(h.parentNode&&h.parentNode.id?' in #'+h.parentNode.id:'')):'none'}}", sel)
    if not c: return False
    if not c['ok']: return 'blocked:' + c['hit']
    await pg.touchscreen.tap(*c['at']); return True

async def wait_playable(r, timeout=60):
    pg = r.pg; t0 = time.time(); st = None
    while time.time() - t0 < timeout:
        st = await r.ev(PST)
        if isinstance(st, dict) and st.get('on') and st.get('ryo') and not st.get('veil') and not st.get('ts'): return True
        await sclib.skipall(pg, 1); await pg.wait_for_timeout(400)
    return False

def make_site_from(out_dir, rev):
    """snapshot of index.html (rev: a git rev, or WORKTREE for the file as it is now) + symlinks to every asset folder"""
    if rev in (None, '', 'WORKTREE'): data = open(os.path.join(WT, 'index.html'), 'rb').read()
    else: data = sclib.git_show(WT, rev)
    site = sclib.make_site(os.path.join(out_dir, 'site'), WT, data)
    return site, data

async def open_save(p, port, site, storage, fixture_id='x'):
    """new browser + page with a save injected; taps Continue and waits until the player is free"""
    r = sclib.Run(p, port, site); pg = await r.open(inject_js(storage))
    await r.goto(); await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(1800)
    await tap_el(pg, '#btnStory')
    ok = await wait_playable(r)
    await r.ev("W.dlg=false;W.cut=false;W.busy=false;1")
    return r, pg, ok

async def fresh_ch2(p, port, site):
    """real new game -> Chapter 2 begin, same recipe as quest_check/qclib.boot_ch2"""
    r = sclib.Run(p, port, site); pg = await r.open()
    await r.goto(); await pg.touchscreen.tap(195, 420)
    await r.ev("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await sclib.skipall(pg); await r.ev(QUIET)
    await r.ev("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await sclib.skipall(pg, 12)
    await r.ev("try{phClose()}catch(e){};W.dlg=false;W.cut=false;W.busy=false;1")
    return r, pg

C2_FLAGS = """(function(){ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=0; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=SAVE.bond.path||'balanced'; SAVE.bond.lock=1; try{STORY.ensure(SAVE)}catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; try{c2QSync()}catch(e){} FSAVE(); return 1 })()"""

# ---------------------------------------------------------------- in-page probes
JS_GLOBALS = r"""JSON.stringify({C2LMK:C2LMK, C2S_FAC:(typeof C2S_FAC==='object'?C2S_FAC:null), ORDER:(root.FFF_TKQ&&FFF_TKQ.ORDER)||null, W:C2W&&[C2W.w,C2W.h]})"""

JS_TXT = r"""function tx(e){return e?(e.textContent||'').replace(/\s+/g,' ').trim():''}"""
# render the journal tab (progress|done) and read every card: id, title, badges, from, current objective(s), hint, pin, also-open, history, buttons
JS_CARDS = r"""(function(tab){""" + JS_TXT + r"""
 W.jtab=tab; var h=''; try{h=phJournal()}catch(e){return {err:'phJournal threw: '+e.message}}
 var d=document.createElement('div'); d.innerHTML=h; var names={}; try{Object.keys(C2Q).forEach(function(k){names[C2Q[k].n]=k})}catch(e){}
 var arts=[].slice.call(d.querySelectorAll('article'));
 return {empty:tx(d.querySelector('p.dim')), cards:arts.map(function(a){var ttl=tx(a.querySelector('h2,h3'));
  return {q:a.getAttribute('data-q')||'', idByName:names[ttl]||'', cls:a.className, h:ttl,
   badges:[].slice.call(a.querySelectorAll('.badge,.jbadge,.badges span')).map(tx),
   from:tx(a.querySelector('.from,.jfrom')), quote:tx(a.querySelector('.jquote')),
   nowN:a.querySelectorAll('.bg3now').length, obj:[].slice.call(a.querySelectorAll('.bg3now .bg3t')).map(tx), hint:[].slice.call(a.querySelectorAll('.bg3now .bg3h')).map(tx),
   pin:tx(a.querySelector('.bg3loc')), also:[].slice.call(a.querySelectorAll('.bg3also li')).map(tx), hist:[].slice.call(a.querySelectorAll('.bg3hist li')).map(tx),
   btns:[].slice.call(a.querySelectorAll('button')).map(function(b){return (b.getAttribute('data-a')||'')+'|'+(b.getAttribute('data-q')||'')}),
   text:tx(a).slice(0,1200)}})}})('%s')"""

JS_STATE = r"""(function(){var S=c2S(),E=S.e||{},o={};
 function T(t){if(!t)return null;var D=null;try{D=t.room&&t.room!=='town'?INT[C2R[t.room]]:null}catch(e){}
  return {qid:t.qid||null,kind:t.kind||null,room:t.room||t.c2||null,x:t.x==null?null:Math.round(t.x),y:t.y==null?null:Math.round(t.y),lab:t.lab||'',loc:t.loc||'',n:t.n||'',loud:t.loud,bounds:D?[D.w,D.h]:null}}
 o.qa=S.qa||''; o.q=JSON.parse(JSON.stringify(S.q||{})); o.sq=SAVE.qs?Object.keys(SAVE.qs).filter(function(k){return /^cq2_/.test(k)&&SAVE.qs[k]===9}):[];
 o.qTrack=SAVE.qTrack||''; try{o.trackId=phTrackId()}catch(e){o.trackId='?'+e.message}
 o.e={}; ['run_fac','solo','sealKnown','ckSlip','roofTold','banRe','kgRevealed','bossWon','ch2done','informant','roofMet'].forEach(function(k){if(E[k]!=null)o.e[k]=E[k]});
 Object.keys(E).forEach(function(k){if(/^seal(In)?_/.test(k)&&E[k])o.e[k]=1});
 try{o.seals=c2Seals()}catch(e){}
 try{o.sdone=c2sDone()}catch(e){}
 try{o.t=T(c2QT())}catch(e){o.tErr=e.message}
 try{o.all=questTargets(true).map(T)}catch(e){o.allErr=e.message}
 try{o.tracked=questTargets(false).map(T)}catch(e){o.trkErr=e.message}
 try{o.from={};Object.keys(C2Q).forEach(function(k){try{o.from[k]=v640From(k,'','')}catch(e){o.from[k]='ERR'}})}catch(e){}
 return o})()"""

# every cq2 id forced through every step: the marker (c2QT), the card the player would read, the Completed tab
JS_SWEEP = r"""(function(id){""" + JS_TXT + r"""
 var S=c2S(),prevQ=JSON.stringify(S.q),prevQa=S.qa,prevT=SAVE.qTrack,prevP=SAVE.qTrackPick,d=C2Q[id];if(!d)return {id:id,err:'no C2Q'};
 var out={id:id,n:d.n,steps0:(d.steps||[]).slice(),loc:(typeof C2QLOC!=='undefined'&&C2QLOC[id])?C2QLOC[id][1]:null,rows:[]};var N=(d.steps||[]).length;
 for(var i=0;i<=N;i++){var st=i===N?9:i,row={st:st};
  try{S.q[id]=st;S.qa=st===9?'':id;SAVE.qTrack=st===9?'':id;SAVE.qTrackPick=1;c2QSync();
   var t=null;try{t=c2QT()}catch(e){row.tErr=e.message}
   if(t){var D=null;try{D=t.room&&t.room!=='town'?INT[C2R[t.room]]:null}catch(e){}
    row.t={qid:t.qid||null,room:t.room||t.c2||null,x:t.x==null?null:Math.round(t.x),y:t.y==null?null:Math.round(t.y),lab:t.lab||'',loc:t.loc||''};row.bounds=D?[D.w,D.h]:null;row.roomOk=(t.room&&t.room!=='town')?!!D:null}
   row.stepsNow=(C2Q[id].steps||[]).slice();row.nameNow=C2Q[id].n;
   W.jtab='progress';var h=phJournal(),dv=document.createElement('div');dv.innerHTML=h;
   var a=[].slice.call(dv.querySelectorAll('article')).filter(function(x){return x.getAttribute('data-q')===id||tx(x.querySelector('h2,h3'))===C2Q[id].n})[0];
   row.inProg=!!a;if(a){row.obj=[].slice.call(a.querySelectorAll('.bg3now .bg3t')).map(tx);row.pin=tx(a.querySelector('.bg3loc'));row.hint=[].slice.call(a.querySelectorAll('.bg3now .bg3h')).map(tx);row.also=[].slice.call(a.querySelectorAll('.bg3also li')).map(tx);row.text=tx(a).slice(0,600)}
   W.jtab='done';h=phJournal();dv.innerHTML=h;row.inDone=[].slice.call(dv.querySelectorAll('article h3,article h2')).some(function(x){return tx(x)===C2Q[id].n});W.jtab='progress';
  }catch(e){row.err=e.message}
  out.rows.push(row)}
 try{S.q=JSON.parse(prevQ);S.qa=prevQa;SAVE.qTrack=prevT;SAVE.qTrackPick=prevP;c2QSync()}catch(e){}
 return out})('%s')"""

# real-tap helpers run in page after a tap
JS_MAP = r"""(function(){""" + JS_TXT + r"""
 var pp=document.getElementById('wpause'); if(!pp) return {open:false};
 var map=pp.querySelector('.pmap'); var pings=[].slice.call(pp.querySelectorAll('.pmap .mk.ping')).map(function(e){var st=e.getAttribute('style')||'',l=/left:([\d.]+)%/.exec(st),t=/top:([\d.]+)%/.exec(st);return {cls:e.className,q:e.getAttribute('data-q'),lab:tx(e),l:l?parseFloat(l[1]):null,t:t?parseFloat(t[1]):null}});
 var you=pp.querySelector('.pmap .mk.you'); var pins=[].slice.call(pp.querySelectorAll('.pmap .c2pin')).length;
 return {open:true,cls:pp.className,hasMap:!!map,pings:pings,pins:pins,track:SAVE.qTrack||'',qa:c2S().qa||''}})()"""
JS_EXPECT_POS = r"""(function(t){try{var tx=t.x,ty=t.y,k=t.room||t.c2||'town';if(k!=='town'){var dr=c2DoorOf(k);tx=dr.at[0];ty=dr.at[1]-80}return [tx/C2W.w*100,ty/C2W.h*100]}catch(e){return null}})(%s)"""
JS_STRIP = r"""(function(){var e=document.querySelector('#wpause .ph-slim');return e?(e.textContent||'').replace(/\s+/g,' ').trim():''})()"""

# walkability of a marker target: enter its room, test the cell and a ring around it
JS_WALK = r"""(function(room,x,y){try{c2Go(room);}catch(e){return {err:'c2Go '+e.message}}
 return {ok:!!okAt(x,y), near:(function(){for(var r=20;r<=80;r+=20){for(var a=0;a<16;a++){var xx=x+Math.cos(a*Math.PI/8)*r,yy=y+Math.sin(a*Math.PI/8)*r;if(okAt(xx,yy))return r}}return 0})(), room:(typeof c2Room==='function'?c2Room():null), mw:(typeof MW!=='undefined'?MW:null), mh:(typeof MH!=='undefined'?MH:null)}})('%s',%d,%d)"""
