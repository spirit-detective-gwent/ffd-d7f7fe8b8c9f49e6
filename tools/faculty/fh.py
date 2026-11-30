"""sun1-faculty shared harness bits (Staff Room annex audit / look-line test)."""
import json, sys
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
HHKEY = "{tip:1,key:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
STATE = """(function(mb, hh){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; var wc=document.getElementById('wchap'); if(wc) wc.remove(); SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb=SAVE.mb||{};
  ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){delete SAVE.mb[k];}); mb.forEach(function(k){SAVE.mb[k]=1;});
  SAVE.hh=hh; if(SAVE.dg) delete SAVE.dg.staff; if(SAVE.qOff) delete SAVE.qOff.hh_q; save(); return 1; })(%s,%s)"""
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def load_state(pg, mb, hh=HHKEY):
    await J(pg, STATE % (json.dumps(mb), hh))
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();W.spawnT=1e12;var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await pg.wait_for_timeout(300); await ev(pg, HUSH)
FREEZE = "(function(){(W.dgF||[]).forEach(function(f){f.st='walk';f.wait=1e9;f.tx=null;f.ty=null;});return (W.dgF||[]).length})()"
async def sr_room(pg, k, at=None):
    await ev(pg, HUSH)
    await J(pg, "if(W.inside)intExit(true);FFF_SR.go('%s'%s);1" % (k, (',' + json.dumps(at)) if at else ''))
    await pg.wait_for_timeout(1300); await ev(pg, HUSH); await J(pg, FREEZE); await J(pg, "W.tagSig='force';tagsBuild();1"); await pg.wait_for_timeout(250)
async def put(pg, x, y, d=0):
    await J(pg, "(function(){W.ryo.x=%d;W.ryo.y=%d;W.ryo.dir=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0);}place(W.ryo,0);camera(true);resetTrail&&resetTrail(%d,%d,%d);W.tagSig='force';tagsBuild();return 1})()" % (x, y, d, x - 40, y + 10, x, y, d))
    await pg.wait_for_timeout(400)
TAGS = """JSON.stringify((W.tagL||[]).map(function(t){var el=t.el||document.querySelector('#wtags .wtag[data-k="'+t.key+'"]');var r=el&&el.getBoundingClientRect();return {key:t.key,lab:t.lab,ax:t.ax,ay:t.ay,x:t.x,y:t.y,act:t.act&&t.act.int,r:r&&r.width?[r.x+r.width/2,r.y+r.height/2,r.width,r.height]:null}}))"""
BUB = """JSON.stringify((function(){var b=document.getElementById('wcomment'),d=document.getElementById('wdlg'),t=document.getElementById('wtoast');var l=b&&b.querySelector('.line'),n=b&&b.querySelector('.name');
 return {on:!!(b&&/\\bon\\b/.test(b.className)),name:n?n.textContent:'',line:l?l.textContent:'',lineHtml:l?l.innerHTML:'',dlg:d?d.textContent:'',dlgOn:!!(d&&/\\bon\\b/.test(d.className)),toast:t?t.textContent:''}})())"""
