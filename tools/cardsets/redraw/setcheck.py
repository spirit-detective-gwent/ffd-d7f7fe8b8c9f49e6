#!/workspace/pwenv/bin/python3
"""In-browser check of one uniform set (phone 390x844, so phone/mob sheets): equip it for Ryo + Aoi, then for
every clip resolve through root.CUTIN (what battle uses), decode the sheet and draw 3 frames of each with
CUTIN.drawBoard next to the default clip; every cb_ still decodes. Writes a contact sheet + JSON report.
usage: setcheck.py <set> <out.png> [desk]"""
import asyncio, sys, json, base64, io
sys.path.insert(0, '/workspace/pwenv/lib/python3.13/site-packages')
from playwright.async_api import async_playwright
PORT = open('/workspace/fff-testenv/work/redraw/port').read().strip(); S = sys.argv[1]; OUTP = sys.argv[2]; DESK = 'desk' in sys.argv[3:]
JS = r"""async (S)=>{
  var G=WORLD_API.SAVE();G.gear=G.gear||{};var g=G.gear;g.of=g.of||{};g.of[S]=1;g.eq=g.eq||{};
  ['ryo','aoi'].forEach(function(w){g.eq[w]=g.eq[w]||{};g.eq[w].tm=S;});
  var CB=FFF_CBSETS,CU=CUTIN,rep={set:[CB.setOf('ryo'),CB.setOf('aoi')],clips:{},stills:{},bad:[]};
  var CL=['ryo_jab','ryo_haymaker','ryo_flamekick','ryo_headbutt','ryo_heal','ryo_barrage','ryo_summon','ryo_taunt','ryo_back','aoi_slash','aoi_rising','aoi_kata','aoi_counter','aoi_flurry','aoi_aura','aoi_read','aoi_heal','aoi_back'];
  var cv=document.createElement('canvas'),FW=120,FH=150;cv.width=FW*6;cv.height=FH*CL.length;var x=cv.getContext('2d');x.fillStyle='#3c3c46';x.fillRect(0,0,cv.width,cv.height);
  function dec(im){return new Promise(function(r){if(im.complete&&im.naturalWidth)return r(true);im.onload=function(){r(true)};im.onerror=function(){r(false)};setTimeout(function(){r(im.naturalWidth>0)},15000)})}
  for (var ci=0;ci<CL.length;ci++){var id=CL[ci],w=id.slice(0,3),cid=CB.clipId(w,id);
    var c=CU.boardClip(id),im=CU.sheet(id),ok=await dec(im);
    rep.clips[id]={cid:cid,src:String(im.src).slice(-60),ok:ok,w:c&&c.w,h:c&&c.h};
    if(cid===id||!ok||String(im.src).indexOf('cbsets/'+S+'/')<0) rep.bad.push(id);
    var T=[0.15,0.45,0.75];
    // default for comparison: base clip, base sheet (bypass mapping with the original object)
    var base=CLIPS[id],bv=(base.mob&&!document.documentElement.classList.contains('pc-desk'))?base.mob:base;
    var bim=new Image();bim.src=bv.sheet;await dec(bim);
    if(!bv._t){var t0=0;bv._t=[];bv.frames.forEach(function(f){bv._t.push(t0);t0+=f.ms/1000});bv.dur=t0;}
    for(var k=0;k<3;k++){CU.drawBoard(x,bv,bim,bv.dur*T[k],FW*k+FW/2,FH*ci+FH-12,105,1);}
    for(var k=0;k<3;k++){CU.drawBoard(x,c,im,c.dur*T[k],FW*(3+k)+FW/2,FH*ci+FH-12,105,1);}
  }
  var I=ASSETS.img;for(var kk in I){if(kk.indexOf('cb_')!==0||kk.indexOf('_'+S+'_')<0)continue;var m=new Image();m.src=I[kk];var o=await dec(m);rep.stills[kk]=o?[m.naturalWidth,m.naturalHeight]:'FAIL';if(!o)rep.bad.push(kk);}
  rep.png=cv.toDataURL('image/png');return rep;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 900} if DESK else {'width': 390, 'height': 844}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/cardsets/index.html'); await pg.wait_for_timeout(4000)
        if DESK: await pg.evaluate("document.documentElement.classList.add('pc-desk')")
        rep = await pg.evaluate(JS, S)
        open(OUTP, 'wb').write(base64.b64decode(rep.pop('png').split(',')[1]))
        rep['errs'] = errs; json.dump(rep, open(OUTP[:-4] + '.json', 'w'), indent=1)
        print(S, 'set', rep['set'], 'clips', len(rep['clips']), 'stills', len(rep['stills']), 'bad', rep['bad'], 'errs', errs[:3])
        await b.close()
asyncio.run(main())
