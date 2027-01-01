"""Chapter 2 building traversal, run in the room snapshot check's browser."""
import json
import re

RETIRED = {
    's2_e_waga': 'retired entrance: Wagashi Row front was removed',
    's2_e_boat': 'retired entrance: Funayado was removed',
    's2_e_gar': 'retired entrance: South Quay garage was removed',
    'j6_e_ckoff': 'outside staff door is intentionally bolted; Club Kitsune is entered through ckdoor',
}

DOORS = [
    # town door id, allowed destination interiors; tower first
    # Test the tower first: the arcade-run fixture used by other doors persists in some game systems.
    ('lk_tower', ['c2_gw_lob', 'c2_roof']),
    ('c2gym', ['c2_gym']),
    ('c2cli', ['c2_clinic']),
    ('lk_depot', ['c2_nq_dyard']),
    ('lm_arcade', ['c2_arcade']),
    ('lm_game', ['c2_j6_gc', 'c2_game']),
    ('lm_sento', ['c2_sento']),
    ('n13gekko', ['c2_gekko']),
    ('nq_e_udon', ['c2_nq_udon']),
    ('nq_e_motors', ['c2_nq_motors']),
    ('nq_e_hotel', ['c2_nq_hotel']),
    ('s2_e_mshop', ['c2_nq_mshop']),
    ('s2_e_mina', ['c2_nq_mina']),
    ('j6_e_ramen', ['c2_j6_ramen']),
    ('j6_e_kara', ['c2_j6_kara']),
    ('j6_e_izak', ['c2_j6_izak']),
    ('j6_e_hchuo', ['c2_j6_hchuo']),
    ('ln_e_door', ['c2_nq_laundry']),
    ('ckdoor', ['c2_club']),
]

UNLOCK = r"""(function(C){
 var R=window.__roomCheck;
 R.clear();
 if(W.inside)intExit(true);
 R.restore(C.save);
 __roomClock.reseed(12345);
 layout();
 SAVE.chapter=2;
 var s=c2S();s.e=s.e||{};s.f=s.f||{};s.q=s.q||{};
 "arrive gymIn cliIn genji sumire reveal punkGone talis turf_neon turf_bridge turf_alley seal_arcade seal_game seal_sento seal_depot roofMet".split(' ').forEach(function(k){s.e[k]=1;});
 s.e.eveBmFin=1;
 if(C.door==='lk_tower'){
   "c2sRep roam called c2lMap hbDone huntOn banL2 banL3 solo ckSlip roofTold".split(' ').forEach(function(k){s.e[k]=1;});
   ['arcade','game','sento','depot'].forEach(function(k){s.e['seal_'+k]=1;s.e['sealIn_'+k]=1;});
   s.e.gw={seen:{},keys:{},look:{},'in':1};
  }
 s.e.bossWon=C.door==='lk_tower'?0:1;
 s.e.ch2done=C.door==='lk_tower'?0:1;
 s.f.punk1=1;s.f.bouncer1=1;
 s.e.ns=Object.assign({},s.e.ns||{},{cl:{key_cold:1,key_loft:1,key_lift:1,endo:1,kenta:'out',six:1,rag:1}});
 s.e.run_fac='arc';
 s.e.nq=Object.assign({},s.e.nq||{},{udon:1,won:{x3:1}});
 s.e.n13corner=1;
 s.e.ln=Object.assign({},s.e.ln||{},{open:1});
 (C.door==='lk_tower'?['cq2_arrive','cq2_hunt','cq2_scout','cq2_word','cq2_locks']:C.quests).forEach(function(q){s.q[q]=9;});
 if(C.door==='lk_tower'){delete s.e.run_fac;s.q.cq2_fifth=0;s.qa='cq2_fifth';try{c2QSync();}catch(e){}}
 W.ckDoorCool=0;W.ckHoldDoor=0;W.ckEntering=0;
 var spots=(INT.c2_town&&INT.c2_town.spots)||[];
 var sp=spots.filter(function(q){return q.id===C.door;})[0];
 if(C.door==='lk_tower')c2Go('town');
 var at=sp&&sp.at?sp.at:(C.door==='ckdoor'?[C2BOUNCER[0],C2BOUNCER[1]+180]:[1080,900]);
 c2Go('town',[at[0],at[1],0]);
 return !!sp||C.door==='ckdoor';
})"""

DISCOVER = r"""(function(){
 var out=[];
 (INT.c2_town.spots||[]).forEach(function(s){
   if(!s||!s.id)return;
   var lab='';try{lab=typeof s.lab==='function'?String(s.lab()||''):String(s.lab||'');}catch(e){}
   if(/gate/.test(s.id)||/hide/.test(s.id))return;
   var transfer=typeof TRANS!=='undefined'&&TRANS[s.id];
   if(transfer||s._bdoorVis||/^(Enter|Staff door|Elevator)$/i.test(lab))out.push(s.id);
 });
 try{tagsBuild();}catch(e){}
 (W.tagL||[]).forEach(function(t){
   var id=String(t.key||'').split(':').pop();
   if(/\bdoor\b/.test(String(t.cls||''))&&out.indexOf(id)<0)out.push(id);
 });
 return out;
})()"""

ACT = r"""(function(id){
 var k=c2Room(),D=INT[W.inside&&W.inside.id]||{};
 var s=(D.spots||[]).filter(function(q){return q.id===id;})[0];
 try{tagsBuild();}catch(e){}
 var t=(W.tagL||[]).filter(function(q){return q.key===id||String(q.key).split(':').pop()===id;})[0];
 if(id==='lk_tower'&&s&&typeof c2DoorOf==='function'){
   var td=c2DoorOf('roof');
   if(td&&td.at){s=Object.assign({},s,{at:[td.at[0],td.at[1]+20]});}
 }
 if(!s&&!t)return 'none';
 var at=s&&s.at?s.at:(t&&t.ax!=null?[t.ax,t.ay]:null);
 if(at){
   W.path=[];W.arrive=null;W.ryo.x=at[0];W.ryo.y=at[1];place(W.ryo,0);
   if(W.aoi){W.aoi.x=at[0];W.aoi.y=at[1]+26;place(W.aoi,0);}
   try{camera(true);}catch(e){}
 }
 window.__tapOK=1;
 try{tagsBuild();}catch(e){}
 t=(W.tagL||[]).filter(function(q){return q.key===id||String(q.key).split(':').pop()===id;})[0];
 if(t&&t.key==='club:exit'&&typeof tagUse==='function'){
   W.ryo.x=300;W.ryo.y=2100;place(W.ryo,0);
   tagUse(t);return 'tagUse';
 }
 if(t&&typeof tagTap==='function'){tagTap(t);return 'tagTap';}
 if(s&&typeof c2Act==='function'){c2Act(id);return 'c2Act';}
 return 'none';
})"""

STATE = r"""(function(){
 var im=document.getElementById('wimap'),om=document.getElementById('wmap');
 function shown(e){
   if(!e||!e.isConnected)return false;
   for(var x=e;x&&x.nodeType===1;x=x.parentElement){
     var c=getComputedStyle(x);
     if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;
   }
   return true;
 }
 var id=W.inside?W.inside.id:null;
 var d=document.getElementById('wdlg');
 return {room:id,map:map&&map.id,rendered:im&&im.dataset.int,
   interiorVisible:!!im&&getComputedStyle(im).display!=='none'&&getComputedStyle(im).visibility!=='hidden',
   outdoorVisible:!!om&&getComputedStyle(om).display!=='none'&&getComputedStyle(om).visibility!=='hidden',
   ryoMap:W.ryo.el&&W.ryo.el.closest('#wimap,#wmap')?W.ryo.el.closest('#wimap,#wmap').id:null,
   pos:[W.ryo.x,W.ryo.y],walkable:!!okAt(W.ryo.x,W.ryo.y),fading:!!W.fading,
   line:W.dlg&&d?(d.innerText||'').replace(/\s+/g,' ').slice(0,120):''};
})()"""

PROPS = r"""(function(mode){
 var R=window.__roomCheck;
 var party=new Set([W.ryo&&W.ryo.el,W.aoi&&W.aoi.el,W.ryo&&W.ryo.ovEl,W.aoi&&W.aoi.ovEl].filter(Boolean));
 function partyNode(e){for(var x=e;x;x=x.parentElement)if(party.has(x))return true;return false;}
 function visible(e){
   if(!e||!e.isConnected)return false;
   for(var x=e;x&&x.nodeType===1;x=x.parentElement){
     var c=getComputedStyle(x);
     if(c.display==='none')return false;
   }
   var cs=getComputedStyle(e);
   return cs.visibility!=='hidden'&&+cs.opacity!==0;
 }
 function sig(e){
   var cls=e.getAttribute('class')||'';
   var bg=(e.style&&e.style.backgroundImage)||'';
   var src=e.tagName==='IMG'?(e.getAttribute('src')||''):'';
   if(src.indexOf('data:')===0)src=src.slice(0,80)+src.length;
   if(bg.indexOf('data:')>=0)bg=bg.slice(0,80)+bg.length;
   bg=bg.replace(/[?&]v=[^"')&]*/g,'');
   return e.tagName+'#'+(e.id||'')+'.'+cls+'|'+bg+'|'+src;
 }
 function name(e){
   var cls=e.getAttribute('class')||'';
   return e.id?('#'+e.id):(e.tagName.toLowerCase()+(cls?'.'+cls.trim().split(/\s+/).join('.'):''));
 }
 var wv=document.getElementById('wv');
 var all=Array.from(wv.querySelectorAll('*'));
 if(mode==='before'){
   R.doorBefore=new Set(all.concat(Array.from(document.querySelectorAll('#wimap *,#wmap *'))));
   R.doorBeforeClasses=new Set();
   R.doorBefore.forEach(function(e){Array.from(e.classList||[]).forEach(function(c){R.doorBeforeClasses.add(c);});});
   return 1;
 }
 if(mode==='inside'){
   var im=document.getElementById('wimap'),set=new Set();
   im.querySelectorAll('*').forEach(function(e){if(!partyNode(e)&&!R.doorBefore.has(e))set.add(e);});
   (W.ints||[]).forEach(function(s){var e=s&&(s.nodeType?s:s.el);if(e&&!partyNode(e)&&!R.doorBefore.has(e))set.add(e);});
   all.forEach(function(e){if(!R.doorBefore.has(e)&&!partyNode(e))set.add(e);});
   R.doorInside=Array.from(set);
   R.doorInsideClasses=new Set();
   R.doorInside.forEach(function(e){
     Array.from(e.classList||[]).forEach(function(c){
       // Distinct prop classes, for example g50pot (herbalist plants) and g5bag.
       if(/^g[0-9]+[A-Za-z]/.test(c)&&!R.doorBeforeClasses.has(c))R.doorInsideClasses.add(c);
     });
   });
   return R.doorInside.length;
 }
 var errors=[],leaks=[];
 for(var i=0;i<(R.doorInside||[]).length;i++){
   var e=R.doorInside[i];
   if(e.isConnected&&visible(e)&&!partyNode(e)){
     // Shared overlays and transient street takeover effects are not interior props.
     if(e.closest('#wglint,#wtags,#wmark,#wbub')||e.classList.contains('g368thr'))continue;
     // id-based persistent containers can be reused by the overworld.
     if(['wmark','wbub','wisp','wglint'].indexOf(e.id)>=0)continue;
     leaks.push(name(e));
   }
 }
 Array.from(document.querySelectorAll('#wimap *,#wmap *')).forEach(function(e){
   if(R.doorInside.indexOf(e)>=0||partyNode(e)||!visible(e))return;
   for(var c of R.doorInsideClasses){
     if(e.classList.contains(c)){leaks.push(name(e));break;}
   }
 });
 if(leaks.length)errors.push('interior props leaked onto the overworld: '+leaks.length+' ('+Array.from(new Set(leaks)).slice(0,6).join(', ')+')');
 return errors;
})
"""

START_WALK = r"""(function(){
 var x=W.ryo.x,y=W.ryo.y;
 if(!okAt(x,y))return {error:'entry position is blocked at '+[Math.round(x),Math.round(y)].join(',')};
 var ds=[[0,-60],[60,0],[-60,0],[0,60],[0,-40],[40,0],[-40,0],[0,40],[30,-30],[-30,-30],[30,30],[-30,30]];
 var spots=(INT[W.inside.id]||{}).spots||[];
 for(var i=0;i<ds.length;i++){
   var a=x+ds[i][0],b=y+ds[i][1],ok=true;
   for(var j=1;j<=6;j++)if(!okAt(x+ds[i][0]*j/6,y+ds[i][1]*j/6)){ok=false;break;}
   if(!ok)continue;
   W.path=[[a,b]];W.arrive=null;W.run=false;
   return {from:[x,y],to:[a,b]};
 }
 return {error:'no walkable step from entry position '+[Math.round(x),Math.round(y)].join(',')};
})()"""

EXITS = r"""(function(){
 var id=W.inside&&W.inside.id,D=INT[id]||{};
 try{tagsBuild();}catch(e){}
 var out=[];
 (D.spots||[]).forEach(function(s){
   if(s&&/^(exit|out|leave)$|_(exit|out)$/.test(String(s.id)))out.push(s.id);
 });
 (W.tagL||[]).forEach(function(t){
   var k=String(t.key||'').split(':').pop();
   if((/^(exit|out|leave)$/.test(k)||t.key==='club:exit')&&out.indexOf(k)<0)out.push(k);
 });
 return out;
})()"""

def call(code, arg):
    return '(' + code + ')(' + json.dumps(arg, ensure_ascii=False) + ')'


async def settle(g, frames=30):
    await g.advance(12)
    s = await g.call(STATE)
    used = 12
    while used < frames:
        await g.advance(6)
        used += 6
        s = await g.call(STATE)
        if not s['fading'] and used >= 24:
            break
    return s


async def run_doors(g, save, manifest, args, report):
    """Use approved door list; discover additional town doors automatically."""
    selected = [x.strip() for x in (args.rooms or '').split(',') if x.strip()]
    doors = [[k, list(v)] for k, v in DOORS]
    for k, v in sorted(manifest.get('chapter2_doors', {}).items()):
        if k not in dict(doors) and k not in RETIRED:
            doors.append([k, list(v)])

    quests = manifest.get('chapter2_door_quests')
    if quests is None or args.update_baselines:
        from pathlib import Path
        html = (Path(args.site) / 'index.html').read_text(encoding='utf-8')
        quests = sorted(set(re.findall(r'cq2_[A-Za-z0-9_]+', html)))

    await g.call(call(UNLOCK, {'save': save, 'door': doors[0][0], 'quests': quests}))
    await g.advance(4)
    discovered = await g.call(DISCOVER)
    known = {d[0] for d in doors}
    for door in discovered:
        if door not in known and door not in RETIRED:
            doors.append([door, []])

    approved = {}
    for door, expected in doors:
        if selected and door not in selected and not any(r in selected for r in expected):
            continue
        label = 'chapter2 door %s' % door
        errors = []
        try:
            exists = await g.call(call(UNLOCK, {'save': save, 'door': door, 'quests': quests}))
            await g.advance(4)
            if not exists:
                raise RuntimeError('entrance door is missing from the Chapter 2 overworld')
            # The isolated fixture starts with a completed-story save, which can
            # queue a story cutscene. End that cutscene before using the door.
            await g.call("__roomCheck.clear();W.c2busy=0;W.scr=0;1")
            await g.call(call(PROPS, 'before'))
            if door == 'ckdoor':
                # Club Kitsune opens when the player walks through its street threshold.
                entered = await g.call("""(function(){
                  if(!document.getElementById('ckdoor'))return false;
                  var x=C2BOUNCER[0],y=1728;
                  W.path=[];W.arrive=null;W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);
                  W.aoi.x=x;W.aoi.y=y+40;place(W.aoi,0);
                  camera(true);W.path=[[x,1660]];return true;
                })()""")
                if not entered:
                    raise RuntimeError('Club Kitsune street door is missing')
            else:
                await g.call(call(ACT, door))
            inside = await settle(g, 60 if door in ('lk_tower', 'ckdoor') else 30)
            actual = inside['room']
            if not actual or actual in ('c2_town', 'c3_town'):
                raise RuntimeError('door did not load an interior (got %s%s)' %
                                   (actual or 'overworld', (': ' + inside['line']) if inside['line'] else ''))
            if expected and actual not in expected:
                raise RuntimeError('door loaded %s; expected %s' % (actual, ' or '.join(expected)))
            if not expected and re.match(r'c2_(waga_st|ms_|gs_|js_|jr_)', actual):
                continue
            if inside['map'] != 'wimap' or not inside['interiorVisible'] or inside['rendered'] != actual or inside['ryoMap'] != 'wimap':
                errors.append('interior %s is not visibly rendered (map %s, rendered %s)' %
                              (actual, inside['map'], inside['rendered']))
            await g.call(call(PROPS, 'inside'))

            # Dismiss only the entry conversation; preserve collision and control locks.
            await g.call("""(function(){
              if(W.dlg){W.dlg=false;var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';}}
              return 1;})()""")
            walk = await g.call(START_WALK)
            if walk.get('error'):
                errors.append('%s: %s' % (actual, walk['error']))
            else:
                await g.advance(12)
                walked = await g.call(STATE)
                x, y = walked['pos']
                a, b = walk['from']
                if walked['room'] != actual:
                    errors.append('%s: walking unexpectedly changed room to %s' % (actual, walked['room']))
                elif ((x-a)**2 + (y-b)**2) ** .5 < 15:
                    errors.append('%s: player could not walk a few steps (collision or control lock)' % actual)
                elif not walked['walkable']:
                    errors.append('%s: player walked into a blocked position' % actual)

            await g.call('__roomCheck.clear();1')
            exits = await g.call(EXITS)
            outside = await g.call(STATE)
            if not exits:
                errors.append('%s: no exit door found' % actual)
            for ex in exits:
                await g.call(call(ACT, ex))
                outside = await settle(g)
                if outside['room'] == 'c2_town' or not outside['room']:
                    break
                await g.call('__roomCheck.clear();1')
            if exits and outside['room'] != 'c2_town':
                errors.append('%s: exit did not return to the Chapter 2 overworld (got %s)' %
                              (actual, outside['room'] or 'Chapter 1 overworld'))
            elif exits:
                if outside.get('rendered') != 'c2_town' or outside.get('map') != 'wimap':
                    errors.append('overworld is not rendered after exit (map %s, rendered %s)' %
                                  (outside.get('map'), outside.get('rendered')))
                errors.extend(await g.call(call(PROPS, 'after')))
            approved[door] = expected or [actual]
        except Exception as exc:
            errors.append(str(exc).splitlines()[0][:400])
        report(label, errors)
    if not selected and args.verbose:
        for door, reason in RETIRED.items():
            print('SKIP chapter2 door %s: %s' % (door, reason), flush=True)
    return approved, quests
