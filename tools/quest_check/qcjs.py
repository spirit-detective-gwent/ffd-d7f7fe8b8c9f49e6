"""quest_check: in-page JS snippets (evaluated through window.__ev in the game's world scope)."""

# every Chapter 2 quest id the Journal / Map knows, with the data a player would see
QUEST_INV = """JSON.stringify((function(){var S=c2S(),out=[];
Object.keys(C2Q).forEach(function(id){var d=C2Q[id]||{},L=(typeof C2QLOC!=='undefined'&&C2QLOC[id])||null;
 out.push({id:id,n:d.n||'',steps:(d.steps||[]).length,stepsOk:!!(d.steps&&d.steps.length&&d.steps.every(function(s){return typeof s==='string'&&s.length>3})),locKey:L?L[0]:null,loc:L?L[1]:null})});
return {qs:out,zones:(root.FFF_QS&&root.FFF_QS.ZONES||[]).length}})())"""

# drive one quest through start / each step / done and read what the player-facing systems say. Restores c2 quest state afterwards.
QUEST_PROBE = """(function(id){var S=c2S(),prevQa=S.qa,prevQ=JSON.stringify(S.q),r={id:id,tgt:[],err:[]},d=C2Q[id],n=(d&&d.steps||[]).length;
 function tgt(st){try{S.qa=id;S.q[id]=st;var t=c2QT();return t?{room:t.room||null,x:t.x==null?null:Math.round(t.x),y:t.y==null?null:Math.round(t.y),lab:t.lab||'',loc:t.loc||''}:null}catch(e){r.err.push('c2QT@'+st+': '+e.message);return 'err'}}
 for(var st=0;st<Math.max(1,n);st++){r.tgt.push(tgt(st))}
 try{S.qa=id;S.q[id]=1;c2QSync();r.qsSaved=SAVE.qs&&SAVE.qs[id];r.qaSaved=SAVE.qa;var cl=JSON.parse(JSON.stringify(SAVE));r.roundtrip=cl.qs&&cl.qs[id];r.roundtripQa=cl.qa;r.dgq=cl.dg&&cl.dg.c2&&cl.dg.c2.q&&cl.dg.c2.q[id]}catch(e){r.err.push('sync: '+e.message)}
 try{S.qa=id;S.q[id]=9;S.qa='';c2QSync();r.doneT=(function(){try{var t=c2QT();if(!t)return null;var last=r.tgt[r.tgt.length-1];return JSON.stringify({room:t.room||null,x:t.x==null?null:Math.round(t.x),y:t.y==null?null:Math.round(t.y),lab:t.lab||'',loc:t.loc||''})===JSON.stringify(last)?'same-as-last-step':'moved-on'}catch(e){return 'err'}})()}catch(e){r.err.push('done: '+e.message)}
 try{delete S.q[id];S.qa=id;var t0=c2QT();r.oldSave=t0===undefined?'undef':'ok'}catch(e){r.err.push('old-save (no q key): '+e.message);r.oldSave='throws'}
 try{S.q=JSON.parse(prevQ);S.qa=prevQa;c2QSync()}catch(e){}
 return JSON.stringify(r)})('%s')"""

LN_STATE = "JSON.stringify({open:FFF_LN.isOpen(),b:FFF_LN.baskets(),zones:(FFF_QS.ZONES||[]).length,cap:FFF_LN.CAP,payCap:FFF_LN.PAY_CAP})"

# quiet the world after an overlay closes
CALM = "(function(){try{if(root.EATG&&EATG.busy())EATG.close()}catch(e){}try{var g=document.getElementById('lnShift');if(g&&FFF_LN.run)FFF_LN.run.close()}catch(e){}return 1})()"

# real pointer events on the EATG overlay (what a thumb does); mode: mash:<hz> | hold | idle
EATG_DRIVE = """(function(mode){var ov=document.getElementById('eatg');if(!ov)return 'no-overlay';var cv=ov.querySelector('canvas'),r=cv.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*0.72;
 function ev(t){try{ov.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true}))}catch(e){}}
 window.__qcT&&clearInterval(window.__qcT);
 if(mode==='hold'){ev('pointerdown')}
 else if(mode.indexOf('mash:')===0){var hz=parseFloat(mode.slice(5))||12;window.__qcT=setInterval(function(){ev('pointerdown');setTimeout(function(){ev('pointerup')},25)},1000/hz)}
 return 'ok'})('%s')"""
EATG_STOP = "(function(){window.__qcT&&clearInterval(window.__qcT);window.__qcT=0;return 1})()"
