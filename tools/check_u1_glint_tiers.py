#!/usr/bin/env python3
"""Chapter 1 glint tiers: cards, quest objects and pickups glint; lore and other interactions do not."""
import sys,time,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'tools'),str(ROOT/'tools'/'scene_check')]
import check_u1_win_gap as g
import sclib as S
from playwright.sync_api import sync_playwright

def boot(p,port):
 b=p.chromium.launch(headless=True,executable_path='/opt/google/chrome-159/chrome',args=['--autoplay-policy=no-user-gesture-required','--disable-gpu-sandbox','--no-sandbox'])
 ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True)
 page=ctx.new_page()
 html=open(ROOT/'index.html').read()
 html=html.replace('var W = { guards: [], paused: false','root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false',1)
 page.route('**/index.html**',lambda route:route.fulfill(body=html,content_type='text/html'))
 page.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded')
 page.wait_for_function('()=>!!(window.WORLD_API&&window.__ev&&window.FFF_KBC)',timeout=25000)
 page.wait_for_timeout(2000)
 page.touchscreen.tap(195,420)
 J=lambda c:page.evaluate('(c)=>window.__ev(c)',c)
 J("""(function(){var S=SAVE;S.intro=1;S.chapter=1;S.act='ryo';S.sc=S.sc||{};S.sc.nurse=1;S.sc.after=1;S.sc.why=1;S.sc.intro=1;WORLD_API.enter(true);if(window.FFF_SILINTRO_STOP)FFF_SILINTRO_STOP();return 1})()""")
 page.wait_for_timeout(1500)
 for i in range(6):
  c=page.evaluate(S.SKIPBTN)
  if not c:break
  page.touchscreen.tap(c[0],c[1]);page.wait_for_timeout(200)
 J(S.HUSH)
 J("""(function(){try{unstage&&unstage()}catch(e){};W.scGen=(W.scGen|0)+1;SAVE.intro=1;SAVE.chapter=1;SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;AUDIO.music(wTrack());return 1})()""")
 page.wait_for_timeout(1200)
 return b,ctx,page,J

BUTTONS="""()=>Array.from(document.querySelectorAll('button,[role=button],[role=tab]')).filter(e=>{var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'}).map(e=>{var r=e.getBoundingClientRect();return [e.id,e.className&&String(e.className),e.getAttribute('aria-label'),(e.innerText||'').trim().slice(0,60),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)].join('|')})"""



import argparse
ap=argparse.ArgumentParser()
ap.add_argument('--json',help='Write the scanned inventory to this file')
args=ap.parse_args()

PUZZLES=['dl_archive:crack','am_lobby:acrack','am_hall:acrack','gy_arena:crack','sf_booth:lever','gy_lockers:seal','gy_weight:seal','gy_side:seal','dl_av:tapes','dl_office:keybox','dl_copy:crank','sr_staff:sr_cbox','sr_print:sr_pcab']

SCAN="""(function(){
 var original=W.inside, originalTags=W.tagL, rows=[],errors=[],tags={};
 try{
 Object.keys(INT).forEach(function(id){
   var D=INT[id];if(!D||D.c2||/^c2_|^c3_/.test(id))return;
   W.inside={id:id};
   var L=[];
   try{L=tagDefs()||[];}catch(e){errors.push(id+' tags '+e.message);}
   W.tagL=L;tags[id]=L.map(function(t){return String(t.key);});
   GL.n=0;GL.qt=[];
   GL.prov.forEach(function(pr){try{pr[1]();}catch(e){errors.push(id+' '+pr[0]+' '+e.message);}});
   for(var i=0;i<GL.n;i++)rows.push({room:id,name:D.n,key:String(GL.key[i]),k:GL.k[i]});
 });
 }finally{W.inside=original;W.tagL=originalTags;GL.n=0;GL.syncT=-9999;}
 return {rows:rows,errors:errors,tags:tags,glintError:GL.err};
})()"""

def main():
 httpd,port=g.start_server()
 with sync_playwright() as p:
  b=None
  try:
   b,ctx,page,J=boot(p,port)
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   J("supLay().dl_hall='gauze';1")
   scan=J(SCAN)
   assert not scan['errors'],scan['errors']
   keys={r['room']+'|'+r['key']:r for r in scan['rows']}
   def has(room,key,kind):
    r=keys.get(room+'|'+key)
    assert r and r['k']==kind,(room,key,kind,r)
   has('mainhall','sscard:ss_11',5)
   has('dl_hall','kit:dl_hall',2)
   for spot in PUZZLES:
    room,sid=spot.split(':')
    has(room,'look:'+spot,4)
   for row in scan['rows']:
    key,k,room=row['key'],row['k'],row['room']
    assert k in (2,4,5),row
    assert not key.startswith(('mh:','bx:','sit:','gkbar:')),row
    if k==5:assert key.startswith('sscard:'),row
    if key.startswith('look:'):
     spot=key[5:]
     assert k==4 and spot in PUZZLES or k==2 and spot=='sr_ent:sr_drop',row
   lore=[('dl_hall','sign'),('dl_foyer','notice'),('dl_office','journal'),('dl_office','armbands'),('dl_ante','ledger'),('c1a','chalk'),('cmus','piano'),('cf_cooler','crate'),('am_band','m_band')]
   for room,sid in lore:
    assert room+'|look:'+room+':'+sid not in keys,(room,sid)
    assert room+':'+sid in scan['tags'].get(room,[]),('interaction missing',room,sid)
   assert not any(r['room']=='mainhall' and 'mh_door' in r['key'] for r in scan['rows'])

   result=J("""(function(){
    var old=W.inside,oldTags=W.tagL,ch=SAVE.chapter,out=[];
    function probe(room,kind,key,expected){
      W.inside={id:room};GL.n=0;
      glintAt(100,100,kind,key);
      out.push({room:room,kind:kind,key:key,expected:expected,actual:GL.n?GL.k[0]:-1});
    }
    try{
      glintMap();
      ['dl_archive','am_print','cf_dining'].forEach(function(r){probe(r,'gear','gear:'+GLINT_GEAR[r][0],2);});
      probe('room','kit','kit:cabinet',2);
      probe('dl_hall','quest','test:quest',4);
      probe('mainhall','card','sscard:ss_11',5);
      probe('mainhall','bond','bx:test',-1);
      probe('mainhall','look','look:mainhall:mh_door',-1);
      probe('mainhall','look','mh:mh_door',-1);
      var c2=Object.keys(INT).find(function(id){return INT[id]&&INT[id].c2;});
      SAVE.chapter=2;
      probe(c2,'look','test:c2look',3);
      probe(c2,'quest','test:c2quest',4);
      probe(c2,'kit','test:c2kit',2);
      probe(c2,'card','sscard:c2test',5);
    }finally{SAVE.chapter=ch;W.inside=old;W.tagL=oldTags;GL.n=0;GL.syncT=-9999;}
    var sh=glintSheet(4),g=sh.getContext('2d');
    function center(row){return Array.from(g.getImageData(3*96+48,row*96+48,1,1).data);}
    var silver=[6,7].map(function(row){
      var d=g.getImageData(3*96,row*96,96,96).data,gold=0,cool=0;
      for(var i=0;i<d.length;i+=4){if(d[i+3]>80){if(d[i]>d[i+2]+12)gold++;if(d[i+2]>d[i])cool++;}}
      return {gold:gold,cool:cool};
    });
    return {out:out,silver:silver,card:center(5),rows:sh.height/96};
   })()""")
   for r in result['out']:assert r['actual']==r['expected'],r
   for r in result['silver']:assert r['gold']==0 and r['cool']>0,r
   assert result['card'][0]>result['card'][2],result['card']

   # Read a real lore object through the game's interaction handler.
   J("intGo('dl_office');1")
   page.wait_for_timeout(1800)
   J("W.dlg=false;W.busy=false;W.cut=false;intAct('journal');1")
   page.wait_for_timeout(300)
   lore_read=J("({read:!!libS().e.journal,glints:GL.key.slice(0,GL.n)})")
   assert lore_read['read'],lore_read
   assert not errors,errors
   if args.json:Path(args.json).write_text(json.dumps(scan,indent=1,ensure_ascii=False))
   print('PASS ch1 glint tiers: %d glints; cards, quests and pickups glint; lore remains interactive without glints; Ch2 unchanged'%len(scan['rows']))
  finally:
   if b:b.close()
   httpd.shutdown()

if __name__=='__main__':
 main()
