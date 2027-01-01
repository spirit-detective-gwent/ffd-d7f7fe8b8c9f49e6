#!/usr/bin/env python3
"""GG-444: Mizuno / Spirit Crack boss-tier target chips, form-dependent portraits, brackets, HP bar, glow and layout (real taps)."""
import argparse, asyncio, json, os, sys, traceback

_ap = argparse.ArgumentParser()
_ap.add_argument('--site', default=os.environ.get('SITE', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))))
_ap.add_argument('--shots', default=os.environ.get('SHOTS', ''))
if __name__ == '__main__':
    _args = _ap.parse_args()
else:
    _args = _ap.parse_args([])
SITE = os.path.abspath(_args.site)
os.environ['SITE'] = SITE
sys.path.insert(0, os.path.join(SITE, 'tools/scene_check'))
import mizuno_phase2_rules_check as M
from playwright.async_api import async_playwright

FAILS = []
def check(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAILS.append(msg)

UI = r"""()=>{
function vis(e){if(!e)return false;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;
 for(var q=e;q&&q.nodeType===1;q=q.parentElement){var c=getComputedStyle(q);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return false;}return true;}
function rc(e){var r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};}
function hit(a,b){return Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1;}
var info=window.FFF_MIZUNO&&FFF_MIZUNO(), out={info:info,chips:{},overlaps:[],gold:[]};
var row=document.getElementById('foeRow');
out.bossClass=!!(row&&row.classList.contains('boss-chips'));
out.bossCol=row?getComputedStyle(row).getPropertyValue('--boss-col').trim():'';
var others=['#mizTell','#mizMarks','#banner','#roundLab','#turnLab','#mizAoiCap','#clogTab','#fE .fhud'];
document.querySelectorAll('#foeRow .miz-chip').forEach(function(c){
 var k=c.dataset.miz,r=c.getBoundingClientRect(),tap=getComputedStyle(c,'::before');
 var top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
 var v=vis(c);
 var plate=c.querySelector('.bch-plate');
 var brk=c.querySelector('.bch-brk');
 var brkVis=vis(brk);
 var brkCorners=brk?[...brk.querySelectorAll('s')].map(function(s){var cs=getComputedStyle(s);return cs.borderTopColor||cs.borderBottomColor||cs.borderLeftColor||cs.borderRightColor;}):[];
 var brkAnim=brk?getComputedStyle(brk).animationName:'';
 var hpBar=c.querySelector('.mch-hp'), hpFill=c.querySelector('.mch-hp u');
 var hpStyleW=hpFill?hpFill.style.width:'';
 var hpText=hpBar?(hpBar.textContent||'').trim():'';
 out.chips[k]={vis:v,name:(c.querySelector('.mch-name')||{}).textContent,
  hpData:c.dataset.hp||'',hpTitle:c.title||'',hpAria:c.getAttribute('aria-label')||'',
  hpNow:hpBar?hpBar.getAttribute('aria-valuenow'):'',hpMax:hpBar?hpBar.getAttribute('aria-valuemax'):'',
  hpText:hpText,hpStyleW:hpStyleW,hpH:hpBar?hpBar.getBoundingClientRect().height:0,
  on:c.classList.contains('on'),form:c.dataset.form,img:getComputedStyle(c.querySelector('i')).backgroundImage,
  plateClip:plate?getComputedStyle(plate).clipPath:'',
  tap:tap.content,brkVis:brkVis,brkAnim:brkAnim,brkCorners:brkCorners,
  imm:vis(c.querySelector('.mch-imm-badge')),rect:rc(c),
  tappable:!!(top&&(top===c||c.contains(top))),top:top?(top.id||top.className):null};
 if(v){
  if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)out.overlaps.push(k+' offscreen');
  others.forEach(function(q){var e=document.querySelector(q);if(vis(e)&&hit(rc(c),rc(e)))out.overlaps.push(k+'/'+q);});
 }
});
out.bossFilter=getComputedStyle(document.getElementById('mizSprite')||document.body).filter;
out.crackFilter=getComputedStyle(document.getElementById('mizCrackImg')||document.body).filter;
return out;}"""

async def ui(F): return await F.pg.evaluate(UI)

async def tap_chip(F, kind):
    d = await ui(F)
    c = d['chips'].get(kind)
    if not c or not c['vis']: raise Exception('chip not visible: ' + kind)
    r = c['rect']
    await F.tap((r['l'] + r['r']) / 2, (r['t'] + r['b']) / 2)
    await F.pg.wait_for_timeout(350)

def gold(f): return '255, 207, 64' in (f or '') or '255, 229, 138' in (f or '')

def hp_bar_matches(chip, hp, mx):
    want = max(0.0, min(100.0, hp / (mx or 1) * 100.0))
    got = float((chip['hpStyleW'] or '0').rstrip('%') or 0)
    return abs(got - want) <= 0.6 and chip['hpData'] == f'{int(hp)}/{int(mx)}' and f'{int(hp)}/{int(mx)}' in chip['hpTitle'] and f'{int(hp)}/{int(mx)}' in chip['hpAria'] and chip['hpText'] == ''

async def verify(F, label, target=None, layouts=True):
    await F.pg.wait_for_timeout(250)
    d = await ui(F); s = await F.state()
    info = d['info']; ch = d['chips']
    if not info or len(ch) != 2:
        check(False, label + ': both chip elements exist ' + json.dumps(d)[:500]); return d
    check(d['bossClass'] and bool(d['bossCol']), label + f": boss-chips theme active (--boss-col={d['bossCol']})")
    b, c = ch['boss'], ch['crack']
    alive = info['crackHp'] > 0
    want = target or ('crack' if alive and info['target'] == 'crack' else 'boss')
    check(b['vis'] and b['name'] == 'Mizuno', label + ': Mizuno chip visible and named Mizuno')
    check(hp_bar_matches(b, info['hp'], info['max']), label + f": Mizuno slim HP bar tracks {info['hp']}/{info['max']} (w={b['hpStyleW']}, text={b['hpText']!r})")
    check('polygon(' in b['plateClip'] and b['rect']['w'] <= 125 and b['rect']['h'] <= 55, label + f": angled plate same footprint ({b['rect']['w']:.0f}x{b['rect']['h']:.0f})")
    if alive:
        check(c['vis'] and c['name'] == 'Spirit Crack', label + ': Spirit Crack chip visible')
        check(hp_bar_matches(c, info['crackHp'], info['crackMax']), label + f": Crack slim HP bar tracks {info['crackHp']}/{info['crackMax']} (w={c['hpStyleW']}, text={c['hpText']!r})")
        check(b['form'] == 'monster' and 'mizuno_corrupted_sprite.webp' in b['img'] and 'crack_idle.webp' in c['img'],
              label + ': monster and Spirit Crack portraits')
    else:
        check(not c['vis'] and b['form'] == 'human' and 'mizuno_kneeling_vulnerable.webp' in b['img'],
              label + ': shattered Crack chip hidden; human Mizuno portrait shown')
    check(b['imm'] == alive, label + f': immune badge = {b["imm"]}')
    ok = info['target'] == want or (not alive and want == 'boss')
    for k, v in ch.items():
        selected = k == want
        ok = ok and v['on'] == selected and v['tap'] != '"TAP"'
        if selected:
            ok = ok and v['brkVis'] and v['brkAnim'] == 'bossBrkPulse' and len(v['brkCorners']) == 4 and all('255, 207, 64' in col for col in v['brkCorners'])
        elif v['vis']:
            ok = ok and not v['brkVis']
        if v['vis']: ok = ok and v['tappable']
    check(ok, label + f': gold pulsing corner brackets (no TAP) on {want}; chips tappable ' +
          ('' if ok else json.dumps({k: {x: v[x] for x in ('vis','on','tap','brkVis','brkAnim','tappable','top','rect')} for k, v in ch.items()})))
    if want == 'boss':
        glow = gold(d['bossFilter']) and not gold(d['crackFilter'])
    else:
        glow = gold(d['crackFilter']) and not gold(d['bossFilter'])
    check(glow, label + f': in-scene gold glow only on {want}' + ('' if glow else f" ({d['bossFilter']} | {d['crackFilter']})"))
    if layouts:
        check(not d['overlaps'], label + f": no overlap with tells, banners, turn labels, caption or HUD {d['overlaps']}")
    return d

async def shot(F, name):
    if _args.shots:
        os.makedirs(_args.shots, exist_ok=True)
        await F.pg.screenshot(path=os.path.join(_args.shots, name + '.png'))

async def overlays(F, label):
    await F.pg.evaluate(r"""()=>{
      var saved=[];window.__chipSaved=saved;
      var defs=[['mizTell','SILENCE IN THE STACKS — NEXT TURN!'],['mizAoiCap','<b>Aoi</b>Kazan, it’s about to go off. Break it, now!'],['banner','<em>CORRUPTED SPIRIT</em>']];
      defs.forEach(function(d){var e=document.getElementById(d[0]);if(!e){e=document.createElement('div');e.id=d[0];document.body.appendChild(e);saved.push([e,null]);}
        else saved.push([e,e.className,e.innerHTML,e.getAttribute('style')]);
        if(d[0]!=='mizTell'||!e.classList.contains('on'))e.innerHTML=d[1];
      });
      var t=document.getElementById('turnLab');saved.push([t,t.className,t.innerHTML,t.getAttribute('style')]);
    }""")
    for which in ['mizTell', 'mizAoiCap', 'banner', 'turnLab']:
        await F.pg.evaluate("""(which)=>{
          ['mizTell','mizAoiCap','banner'].forEach(function(id){var e=document.getElementById(id);e.classList.toggle('on',id===which);});
          var t=document.getElementById('turnLab');if(which==='turnLab')t.textContent='Mizuno’s turn';
          for(var a of document.getAnimations()){try{if(a.effect&&a.effect.target&&['mizTell','mizAoiCap','banner'].includes(a.effect.target.id))a.finish();}catch(e){}}
          return 1;}""", which)
        await F.pg.wait_for_timeout(300)
        d = await ui(F)
        check(not d['overlaps'], label + f': no overlap while {which} is shown {d["overlaps"]}')
    await F.pg.evaluate("""()=>{(window.__chipSaved||[]).forEach(function(a){var e=a[0];if(a[1]===null){e.remove();return;}
      e.className=a[1];e.innerHTML=a[2];if(a[3]===null)e.removeAttribute('style');else e.setAttribute('style',a[3]);});}""")

async def layout(F, name, w, h):
    await F.pg.set_viewport_size({'width': w, 'height': h})
    await F.pg.wait_for_timeout(900)

async def shatter(F, want_chip=False):
    for _ in range(5):
        s = await F.settle()
        if not s['shield']: return s
        await tap_chip(F, 'crack')
        await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
        if s['shield'] > 5:
            await M.combo(F, 2, 'crack')
        else:
            await M.single(F, 'crack', 'r_hook')
    return await F.settle()

async def main():
    async with async_playwright() as p:
        b = None; F = None
        try:
            b, ctx, pg, F = await M.boot(p)
            await M.charge(F); await F.settle()
            await verify(F, 'portrait start', 'crack')
            await shot(F, 'portrait_crack')

            await tap_chip(F, 'boss')
            await verify(F, 'portrait Mizuno chip', 'boss')
            await shot(F, 'portrait_boss')
            await tap_chip(F, 'crack')
            await verify(F, 'portrait Crack chip', 'crack')

            await F.target('boss')
            await verify(F, 'portrait tap Mizuno sprite', 'boss')
            await F.target('crack')
            await verify(F, 'portrait tap Crack', 'crack')
            await overlays(F, 'portrait')

            await layout(F, 'landscape', 844, 390)
            await verify(F, 'landscape Crack', 'crack')
            await shot(F, 'landscape_crack')
            await tap_chip(F, 'boss')
            await verify(F, 'landscape Mizuno chip', 'boss')
            await shot(F, 'landscape_boss')
            await tap_chip(F, 'crack')
            await verify(F, 'landscape Crack chip', 'crack')
            await overlays(F, 'landscape')

            await layout(F, 'wide landscape', 1024, 700)
            await verify(F, 'wide landscape', 'crack')
            await shot(F, 'wide_landscape')
            await layout(F, 'portrait', 390, 844)

            await F.evj("FFF_UI.ST.b.s[0].buff=0;1")
            await M.single(F, 'crack', 'r_hook')
            await F.settle()
            s = await F.state()
            check(0 < s['shield'] < 12, f"Crack damaged but still up ({s['shield']})")
            await verify(F, 'portrait damaged Crack', 'crack')

            await shatter(F)
            s = await F.settle()
            check(s['shield'] == 0 and s['miz']['pose'] == 'kneel', 'Crack shattered and Mizuno kneels')
            await verify(F, 'portrait kneeling', 'boss')
            await shot(F, 'portrait_kneel')
            await layout(F, 'landscape', 844, 390)
            await verify(F, 'landscape kneeling', 'boss')
            await shot(F, 'landscape_kneel')
            await layout(F, 'portrait', 390, 844)

            await M.single(F, 'boss', 'r_jab'); await F.settle()
            await verify(F, 'after hitting kneeling Mizuno')
            for _ in range(4):
                s = await F.settle()
                if s['shield'] > 0: break
                await M.charge(F)
            s = await F.settle()
            check(s['shield'] == 12 and not s['miz']['p2'], 'Phase 1 Crack reformed')
            await verify(F, 'Phase 1 reform', 'crack')

            await shatter(F); await F.settle()
            await verify(F, 'second kneel', 'boss')
            await F.evj("FFF_UI.ST.b.s[1].hp=36;FFF_UI.ST.b.s[0].buff=0;1")
            await M.single(F, 'boss', 'r_hook')
            s = await M.wait_p2(F)
            check(s['miz']['p2'] and s['shield'] > 0, 'Phase 2 reformed the Crack')
            await verify(F, 'Phase 2 portrait', 'crack')
            await shot(F, 'portrait_phase2')
            await tap_chip(F, 'boss')
            await verify(F, 'Phase 2 Mizuno chip', 'boss')
            await tap_chip(F, 'crack')
            await layout(F, 'landscape', 844, 390)
            await verify(F, 'Phase 2 landscape', 'crack')
            await shot(F, 'landscape_phase2')
        except Exception as e:
            traceback.print_exc(); FAILS.append('exception ' + repr(e))
        if F and F.errors: check(False, 'page errors: ' + json.dumps(F.errors)[:500])
        if b: await b.close()
    print(('PASS ' if not FAILS else 'FAIL ') + f'mizuno_target_chip_check: {len(FAILS)} failures', flush=True)
    sys.exit(0 if not FAILS else 1)

if __name__ == '__main__':
    asyncio.run(main())
