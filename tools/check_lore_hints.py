#!/usr/bin/env python3
"""Check only lore hints present in LORE_HINTS. Unlisted bases are never required to have hints.

  python3 tools/check_lore_hints.py
  python3 tools/check_lore_hints.py --self-test
"""
import argparse, json, sys, tempfile
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import lore_hints as L

TEST = r"""(function(room,id,entry,leader){
 var checks=[];
 function ok(c,msg){if(!c)throw new Error(room+':'+id+' ('+leader+' leading): '+msg);checks.push(msg);}
 var D=INT[room],key=room+':'+id;
 ok(!!D,'room exists');
 var sp=(D.spots||[]).find(function(q){return q.id===id;});
 ok(!!sp,'object exists');
 ok(entry&&typeof entry.ryo==='string'&&entry.ryo.trim()&&typeof entry.aoi==='string'&&entry.aoi.trim(),'both partner lines exist');
 var full={};
 Object.keys(LORE_HINTS).forEach(function(k){full[k]=LORE_HINTS[k];});
 var enemyKeys=['dgF','roam','foes','intBul','dgRelay'];
 var game=document.getElementById('game'),hadGame=game&&game.classList.contains('on');
 function calm(){
   W.dlg=false;W.busy=false;W.cut=false;W.cutRun=null;W.scr=0;W.pan=null;W.paused=false;W.fading=0;W.forced=null;W.runUp=false;W.lying=false;W.sit=false;W.u1WinHold=false;W.dgFight=false;W.ambOn=false;
   W.libPend=null;
   if(game)game.classList.remove('on');
   var cs=root._commentState&&root._commentState();
   if(cs&&(cs.showing||cs.queue)&&typeof root.commentHide==='function')root.commentHide();
   ['#wdlg.on','#wcomment.on','#dlg.on','#wcrawl.on'].forEach(function(q){document.querySelectorAll(q).forEach(function(e){e.classList.remove('on');});});
   document.querySelectorAll('.wsay').forEach(function(e){if(!e.dataset.loreHint)e.remove();});
   W.dgF=[];W.roam=[];W.foes=[];W.intBul=null;W.dgRelay=null;
   W.path=[];W.arrive=null;
 }
 function at(){return sp.at||[(sp.r[0]+sp.r[2])/2,(sp.r[1]+sp.r[3])/2];}
 function placeNear(){
   var a=at();W.ryo.x=a[0];W.ryo.y=a[1];
   W.aoi.x=a[0]+20;W.aoi.y=a[1];
   place(W.ryo);place(W.aoi);
 }
 function visit(){
   loreHintClear();
   if(!W.inside||W.inside.id!==room)throw new Error('left room '+room);
   W.inside={id:room,mode:W.inside.mode||{}};
   calm();placeNear();loreHintTick(0);
 }
 function reset(){
   visit();
   SAVE.loreHints=null;
   SAVE.glint=SAVE.glint||{};
   delete SAVE.glint['look:'+key];
   if(room==='mainhall')delete SAVE.glint['mh:'+id];
   if(D.dg&&SAVE.dg&&SAVE.dg[D.dg]&&SAVE.dg[D.dg].e)delete SAVE.dg[D.dg].e[id];
 }
 function bubble(){return document.querySelector('#wcomment[data-lore-hint]');}
 function none(msg){var fired=loreHintTick(1);ok(!fired&&!bubble()&&!loreHintState(false).shown[key],msg);}
 try{
   Object.keys(LORE_HINTS).forEach(function(k){delete LORE_HINTS[k];});
   LORE_HINTS[room]={};LORE_HINTS[room][id]=entry;
   calm();
   if(SAVE.act!==leader){var switched=switchChar(leader);ok(switched,'switch controlled character');}
   reset();
   var partner=leader==='ryo'?'aoi':'ryo';
   ok(spWho(W.aoi)===partner,'partner is '+partner);

   // Outside the item's range.
   var r=sp.r||[at()[0],at()[1],at()[0],at()[1]];
   W.ryo.x=Math.max(r[2],at()[0])+200;
   W.ryo.y=Math.max(r[3],at()[1])+200;
   none('no hint outside range');
   placeNear();
   ok(!loreHintTick(0)&&!bubble(),'no hint while standing still');

   W.dgF=[{s:{x:W.ryo.x+40,y:W.ryo.y},st:'walk'}];
   none('no hint near an enemy');
   W.dgF=[];
   [['dlg','dialogue'],['cut','cutscene'],['u1WinHold','win scene']].forEach(function(f){
     W[f[0]]=true;none('no hint during '+f[1]);W[f[0]]=false;
   });
   if(game){game.classList.add('on');none('no hint during battle');game.classList.remove('on');}

   var fired=loreHintTick(1),b=bubble();
   ok(fired&&!!b,'hint fires when walking near item');
   var lineEl=b.querySelector('.line'),face=b.querySelector('.face');
   ok(b.dataset.loreHint===key&&b.dataset.speaker===partner&&lineEl&&lineEl.textContent===entry[partner]&&face&&face.dataset.who===partner,'partner speaks the correct line');
   function aligned(){
     var br=b.getBoundingClientRect(),pr=W.aoi.el.getBoundingClientRect(),tail=b.querySelector('.u1tail');
     if(!tail)return false;
     var tr=tail.getBoundingClientRect();
     var x=pr.left+pr.width/2;
     return Math.abs((tr.left+tr.width/2)-Math.max(br.left+22,Math.min(br.right-22,x)))<2&&(b.classList.contains('below')?br.top>=pr.bottom:br.bottom<=pr.top+pr.height*.04+1);
   }
   ok(aligned(),'bubble is over the partner');
   function brInside(){var q=b.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight&&lineEl.scrollWidth<=lineEl.clientWidth+1;}
   ok(brInside(),'bubble stays within the screen');
   loreHintClear();
   ok(!loreHintTick(1)&&!bubble(),'no second hint in the same visit');

   // Add a second in-memory entry to verify the one-per-visit limit.
   var second='__lore_hint_check__';
   D.spots.push({id:second,r:sp.r,at:sp.at});
   try{
     LORE_HINTS[room][second]={ryo:'Second test line.',aoi:'Second test line.'};
     ok(!loreHintTick(1)&&!bubble(),'one hint per room visit');
   }finally{delete LORE_HINTS[room][second];D.spots.pop();}

   visit();
   ok(!loreHintTick(1)&&!bubble(),'item does not repeat on another visit');
   save();
   ok(!!(JSON.parse(localStorage.getItem('fff_world')).loreHints||{}).shown[key],'shown hint is saved');
   SAVE.loreHints=null;load();
   ok(!!loreHintState(false).shown[key],'shown hint survives loading');

   reset();calm();placeNear();
   intAct(id);
   ok(!!loreHintState(false).seen[key],'examining records the item');
   if(!W.inside||W.inside.id!==room)throw new Error('examining left room '+room);
   visit();
   none('no hint after examining');
   save();SAVE.loreHints=null;load();
   visit();
   none('examined state survives loading');

   // A legacy save without the new field must load safely.
   save();
   var legacy=JSON.parse(localStorage.getItem('fff_world'));
   delete legacy.loreHints;localStorage.setItem('fff_world',JSON.stringify(legacy));
   load();
   ok(!SAVE.loreHints||(!Object.keys(loreHintState(false).shown).length&&!Object.keys(loreHintState(false).seen).length),'old save without hint data loads');
   return {ok:true,count:checks.length};
 }catch(e){return {ok:false,error:String(e&&e.stack||e)};}
 finally{
   loreHintClear();
   Object.keys(LORE_HINTS).forEach(function(k){delete LORE_HINTS[k];});
   Object.keys(full).forEach(function(k){LORE_HINTS[k]=full[k];});
   if(game&&hadGame)game.classList.add('on');
 }
})"""

def entries(table):
    return [(room,ident,entry) for room,items in table.items() for ident,entry in items.items()]

def test_apply():
    """Exercise draft application against a temporary copy, never the game file."""
    with tempfile.TemporaryDirectory() as td:
        root=Path(td)
        initial={'other_room':{'other':{'ryo':'Other Ryo.','aoi':'Other Aoi.'}}}
        (root/'index.html').write_text(L.BEGIN+'\nvar LORE_HINTS = '+json.dumps(initial)+';\n'+L.END)
        draft=root/'draft.json'
        draft.write_text(json.dumps({'base':'test','rooms':['test_room'],'items':[
            {'room':'test_room','id':'one','ryo':'Ryo one.','aoi':'Aoi one.'},
            {'room':'test_room','id':'two','ryo':'Ryo two.','aoi':'Aoi two.'}]}))
        old_read,old_write=L.read_table,L.write_table
        try:
            L.read_table=lambda:old_read(root)
            L.write_table=lambda t:old_write(t,root)
            L.apply('test',argparse.Namespace(out=str(draft),only=['test_room:one']))
        finally:
            L.read_table,L.write_table=old_read,old_write
        got=old_read(root)
        assert got==dict(initial,test_room={'one':{'ryo':'Ryo one.','aoi':'Aoi one.'}}),got
    print('PASS draft application on a temporary copy')

def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--self-test',action='store_true',help='Use temporary in-browser entries; do not change the game table')
    args=ap.parse_args()
    table=L.read_table()
    items=entries(table)
    if not args.self_test and not items:
        print('PASS lore hints: table is empty; no bases checked')
        return
    if args.self_test:
        test_apply()
    with L.browser_game() as (page,J):
        import sclib as S
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        if args.self_test:
            # A browser-only fixture, independent of any approved or drafted lines.
            items=J("""(function(){
              var room='dl_office',sp=INT[room].spots.filter(function(s){
                return s.id!=='search'&&!s.dr&&!s.v630&&!s.vm&&!/^(g[NSEW]|exit|door|kit|v_|ssc_)/.test(s.id);
              })[0];
              return [[room,sp.id,{ryo:'Let’s check that out.',aoi:'Look there.'}]];
            })()""")
        for room,ident,entry in items:
            J(S.HUSH)
            J("LORE_HINTS && loreHintClear();1")
            # Keep live frames from consuming the fixture before the controlled checks.
            J("(function(){window.__loreSaved=Object.assign({},LORE_HINTS);Object.keys(LORE_HINTS).forEach(function(k){delete LORE_HINTS[k]});return 1})()")
            J(f"intGo({json.dumps(room)},{{}});1")
            page.wait_for_timeout(1200)
            J(S.HUSH)
            J("Object.assign(LORE_HINTS,window.__loreSaved);delete window.__loreSaved;1")
            for leader in ('ryo','aoi'):
                result=J('('+TEST+')('+','.join(json.dumps(x) for x in (room,ident,entry,leader))+')')
                if not result['ok']:
                    raise SystemExit('FAIL '+result['error'])
                print(f"PASS {room}:{ident} — {leader} leading ({result['count']} checks)")
        if args.self_test:
            room,ident,entry=items[0]
            J(S.HUSH)
            # Drive the actual world loop with keyboard movement.
            J("""(function(){var room=%s,id=%s,entry=%s;
              Object.keys(LORE_HINTS).forEach(function(k){delete LORE_HINTS[k]});
              LORE_HINTS[room]={};LORE_HINTS[room][id]=entry;
              intGo(room,{});W.dlg=false;W.busy=false;W.cut=false;
              return 1;})()""" % (json.dumps(room),json.dumps(ident),json.dumps(entry)))
            page.wait_for_timeout(1000)
            J(S.HUSH)
            direction=J("""(function(room,id){
              var sp=INT[room].spots.find(function(s){return s.id===id;});
              SAVE.loreHints=null;SAVE.glint={};
              if(SAVE.dg&&SAVE.dg.lib)SAVE.dg.lib.e={};
              W.dgF=[];W.roam=[];W.foes=[];W.intBul=null;W.dgRelay=null;
              var a=sp.at;
              var dirs=[['ArrowDown',0,1],['ArrowUp',0,-1],['ArrowRight',1,0],['ArrowLeft',-1,0]];
              var chosen=dirs.find(function(d){return okAt(a[0]+d[1]*15,a[1]+d[2]*15)&&okAt(a[0]+d[1]*35,a[1]+d[2]*35);})||dirs[0];
              W.ryo.x=a[0];W.ryo.y=a[1];W.aoi.x=a[0];W.aoi.y=a[1];
              place(W.ryo);place(W.aoi);loreHintClear();LH.inside=null;
              return chosen[0];
            })(%s,%s)""" % (json.dumps(room),json.dumps(ident)))
            page.keyboard.down(direction)
            try:
                page.wait_for_function("()=>!!document.querySelector('#wcomment[data-lore-hint]')",timeout=5000)
            finally:
                page.keyboard.up(direction)
            assert J("!!document.querySelector('#wcomment[data-lore-hint]')")
            page.wait_for_timeout(1800)
            assert J("!!document.querySelector('#wcomment[data-lore-hint]')"),'bubble disappeared too early'
            page.wait_for_timeout(1200)
            assert not J("!!document.querySelector('#wcomment[data-lore-hint]')"),'bubble did not disappear after about 2.5 seconds'
            print('PASS world-loop walking trigger and bubble duration')
            # An unlisted room must remain silent.
            assert J("""(function(){SAVE.loreHints=null;intGo('dl_foyer');W.dlg=false;W.busy=false;W.cut=false;W.dgF=[];return !loreHintTick(1);})()""")
            print('PASS unlisted room triggers no hint')
        assert not errors,errors
    print(f"PASS lore hints: {len(items)} {'temporary test' if args.self_test else 'table'} entries")

if __name__=='__main__':
    main()
