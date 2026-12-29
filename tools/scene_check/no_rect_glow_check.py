#!/usr/bin/env python3
"""Rendered check: world sprite wrappers must not draw rectangular glows."""
import argparse, asyncio, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sclib
from playwright.async_api import async_playwright

STAGE = r"""(function(){
  SAVE.intro=1; SAVE.nurseDone=1;
  var p=C1E.GROUPS[0].at.slice();
  if(!okAt(p[0],p[1])){var f=freePt(p[0],p[1]);if(f)p=f;}
  W.cool=5;
  W.ryo.x=p[0]-5; W.ryo.y=p[1]+120;
  resetTrail(W.ryo.x,W.ryo.y,0); W.path=[];
  W.aoi.x=p[0]+90; W.aoi.y=p[1]+120;
  place(W.ryo,0); place(W.aoi,0); camera(true);
  syncPacks=function(){}; syncPathPacks=function(){};
  W.roam.slice().forEach(function(q){dropPack(q);});
  // Test-only staging: keep the two spawned packs present for the whole measurement.
  var originalDrop=dropPack, staged=[];
  dropPack=function(q){if(staged.indexOf(q)<0)return originalDrop(q);};
  inEnergyBan=function(){return false;};
  c1eSpawnGroup({id:'G1',n:3,at:[p[0],p[1]-180],zone:null,nm:'Library south mouth'});
  c1eSpawnGroup({id:'G2',n:3,at:[p[0],p[1]-60],zone:null,nm:'Gate Plaza bikes'});
  var L=W.roam.slice();
  staged.push.apply(staged,L);
  var spots=[[-50,-330],[40,-330],[130,-330],[-50,-150],[40,-150],[130,-150]];
  function hold(){
    W.cool=5;
    L.forEach(function(q,i){
      var x=p[0]+spots[i][0], y=p[1]+spots[i][1];
      q.s.x=x; q.s.y=y; q.hx=x; q.hy=y;
      q.st='talk'; q.path=[];
      q.s.el.style.display=''; q.s.el.style.visibility=''; q.s._off=false;
      if(q.s.el.parentNode!==layer)layer.appendChild(q.s.el);
      if(W.roam.indexOf(q)<0)W.roam.push(q);
      place(q.s,0);
      // Keep the upper pack in the normal purple and the lower pack in the deeper purple.
      q.s.el.classList.add('pkfoe');
      q.s.el.classList.toggle('deep',i>=3);
    });
  }
  var oldGlow=packGlow;
  packGlow=function(q){
    oldGlow(q);
    var i=L.indexOf(q);
    if(i>=0)q.s.el.classList.toggle('deep',i>=3);
  };
  window.__glowHold=setInterval(hold,30);
  hold();
  root.__glowList=L;
  return L.length;
})()"""

VISIBLE_WORLD = r"""(function(){
 return (root.__glowList||[]).map(function(q){
   var e=q.s.el,r=e.getBoundingClientRect(),c=getComputedStyle(e);
   var on=e.isConnected&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05&&
     r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.classList.contains('pkfoe');
   return {id:q.id,pack:q.pack,cls:e.className,on:!!on,r:[r.x,r.y,r.width,r.height],filter:c.filter};
 });
})()"""

INSPECT = r"""() => {
 const out=[], extra=[];
 const transparent=v=>!v||v==='transparent'||/^rgba\(.*,\s*0\)$/.test(v);
 const sprites=[...document.querySelectorAll('.wsp')];
 for(const e of sprites){
   for(const ps of [null,'::before','::after']){
     const c=getComputedStyle(e,ps);
     if(ps&&(c.content==='none'||c.content==='normal'||c.display==='none'))continue;
     const where='.'+[...e.classList].join('.')+' ['+(e.dataset.who||'?')+'] '+(ps||'wrapper');
     if(c.boxShadow&&c.boxShadow!=='none')out.push(where+' box-shadow: '+c.boxShadow);
     if(c.outlineStyle&&c.outlineStyle!=='none'&&c.outlineStyle!=='hidden'&&parseFloat(c.outlineWidth)>0&&!transparent(c.outlineColor))
       out.push(where+' outline: '+c.outlineWidth+' '+c.outlineStyle+' '+c.outlineColor);
   }
   if(e.classList.contains('pkfoe')){
     const c=getComputedStyle(e),a=getComputedStyle(e,'::before');
     extra.push({deep:e.classList.contains('deep'),filter:c.filter,content:a.content,bg:a.backgroundImage,
       width:parseFloat(a.width),height:parseFloat(a.height),top:parseFloat(a.top),bottom:parseFloat(a.bottom),
       h:e.offsetHeight,z:a.zIndex});
   }
 }
 return {count:sprites.length,bad:out,auras:extra};
}"""

async def stage(pg):
    n = await sclib.J(pg, STAGE)
    if isinstance(n, str) and n.isdigit():
        n = int(n)
    if not isinstance(n, int):
        raise RuntimeError('Could not stage roaming packs: %s' % (n,))
    await pg.wait_for_timeout(1200)
    return await sclib.J(pg, VISIBLE_WORLD)

async def main(site):
    results = []
    def check(name, ok, detail=''):
        results.append(bool(ok))
        print(('PASS: ' if ok else 'FAIL: ') + name + ((' -- ' + str(detail)) if detail else ''), flush=True)
    async with async_playwright() as p:
        errs = []
        srv, br, ctx, pg = await sclib.boot_ch1(p, site, errs, dpr=1)
        try:
            sprites = await stage(pg)
            for frame in range(2):
                if frame:
                    await pg.wait_for_timeout(300)
                    sprites = await sclib.J(pg, VISIBLE_WORLD)
                data = await pg.evaluate(INSPECT)
                shown = sum(1 for s in sprites if s.get('on')) if isinstance(sprites, list) else 0
                check('frame %d: rendered roaming pack' % (frame + 1), shown >= 6, '%d pkfoe bullies on screen, %d sprites' % (shown, data['count']))
                bad = data['bad']
                check('frame %d: no box-shadow or outline on sprite wrappers' % (frame + 1), not bad,
                      ('%d findings; ' % len(bad) + '; '.join(sorted(set(bad))[:6])) if bad else '')
                auras = data['auras']
                good = bool(auras) and all(
                    a['filter'] == 'none' and a['content'] not in ('none', 'normal') and
                    a['bg'].startswith('radial-gradient(') and not a['bg'].startswith('radial-gradient(circle') and
                    ('rgba(0, 0, 0, 0)' in a['bg'] or 'transparent' in a['bg'] or ', 0) 100%' in a['bg']) and
                    a['width'] > a['height'] > 0 and a['top'] > a['h'] * 0.7
                    for a in auras)
                check('frame %d: soft elliptical ground aura and no filter' % (frame + 1), good,
                      '' if good else (auras[:1] or 'no pkfoe auras'))
            grave = [e for e in errs if e.startswith('pageerror:')]
            check('no page errors', not grave, grave[:3] if grave else '')
        finally:
            await br.close()
            srv.shutdown()
    ok = sum(results)
    print('SUMMARY: %d PASS / %d FAIL' % (ok, len(results) - ok))
    return 0 if results and ok == len(results) else 1

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    args = ap.parse_args()
    try:
        sys.exit(asyncio.run(main(os.path.abspath(args.site))))
    except Exception as e:
        print('FAIL:', e)
        sys.exit(1)
