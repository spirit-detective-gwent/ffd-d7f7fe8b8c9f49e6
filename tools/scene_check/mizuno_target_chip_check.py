#!/usr/bin/env python3
"""GG-444: Mizuno / Spirit Crack boss-tier target chips, form-dependent portraits, brackets, HP bar, glow and layout (real taps)."""
import argparse, asyncio, json, os, re, sys, traceback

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
var others=['#mizTell','#mizMarks','#banner','#roundLab','#turnLab','#mizAoiCap','#clogTab','#mizSprite','#mizCrack','#hand','#btnSw','#btnRun','#stage .topbar'];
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
  hpBar:!!hpBar,bars:[...c.querySelectorAll('.mch-hp,.mch-hp u,u,[role=progressbar],.hp')].filter(vis).length,
  opacity:+getComputedStyle(c).opacity,filter:getComputedStyle(c).filter,disabled:c.disabled,pointer:getComputedStyle(c).pointerEvents,
  hpRendered:hpBar&&hpFill&&vis(c)&&hpBar.getBoundingClientRect().width>0?hpFill.getBoundingClientRect().width/Math.max(1,hpBar.getBoundingClientRect().width-2*parseFloat(getComputedStyle(hpBar).borderLeftWidth||0))*100:null,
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
var leftHud=document.querySelector('#fE > .fhud');
out.leftHud={exists:!!leftHud,vis:vis(leftHud),visibility:leftHud?getComputedStyle(leftHud).visibility:''};
out.sceneCrackHp=vis(document.getElementById('mizCrackHp'));
var boss=document.querySelector('#foeRow .mch-boss');
var bar=boss&&boss.querySelector('.mch-hp');
var ticks=boss?[...boss.querySelectorAll('.miz-tick')]:[];
out.notch={vis:ticks.length>0&&ticks.every(vis),count:ticks.length};
if(bar&&ticks.length){var mb=bar.getBoundingClientRect();
 var pcts=ticks.map(function(t){var nb=t.getBoundingClientRect();return (nb.left+nb.width/2-mb.left)/mb.width*100;});
 out.notch.pct=pcts.reduce(function(a,b){return a+b;},0)/pcts.length;
 var t0=ticks[0].getBoundingClientRect(); out.notch.w=t0.width; out.notch.h=t0.height;
 var num=bar.querySelector('b'), nr=num?num.getBoundingClientRect():null;
 out.notch.cutsText=false;
 ticks.forEach(function(t){var nb=t.getBoundingClientRect(); if(nr&&nb.bottom>nr.top+1&&nb.top<nr.bottom-1&&nb.right>nr.left&&nb.left<nr.right) out.notch.cutsText=true;});
 out.notch.onBar=ticks.every(function(t){return bar.contains(t);});
}
out.hand=(boss&&boss.querySelector('.mch-hand')||{}).textContent||'';
out.handSrc=(document.getElementById('eInfo')||{}).textContent||'';
var bm=boss&&boss.querySelector('.mch-bsm > i'), sm=document.querySelector('#fE .fhud .bsm > i');
out.bsm={copy:bm?bm.style.width:null,src:sm?sm.style.width:null,vis:vis(boss&&boss.querySelector('.mch-bsm'))};
out.crackStage=boss?+(boss.dataset.crackStage||0):null;
out.burst=!!(boss&&boss.classList.contains('mch-burst'));
out.shards=boss?[...boss.querySelectorAll('.mch-shards s')].filter(function(e){return getComputedStyle(e.parentElement).display!=='none';}).length:0;
var plate=boss&&boss.querySelector('.bch-plate');
out.plateBg=plate?getComputedStyle(plate).backgroundColor+' '+getComputedStyle(plate).backgroundImage:'';
out.p2cls=!!(boss&&boss.classList.contains('mch-p2'));
out.bossHpText=bar&&bar.querySelector('b')?bar.querySelector('b').textContent.trim():'';
var cb=document.querySelector('#foeRow .mch-crack .mch-hp b');
out.crackHpText=cb?cb.textContent.trim():'';
out.bossFont=boss?parseFloat(getComputedStyle(boss.querySelector('.mch-hp b')).fontSize):0;
out.nameFont=boss?parseFloat(getComputedStyle(boss.querySelector('.mch-name')).fontSize):0;
out.immFont=boss?parseFloat(getComputedStyle(boss.querySelector('.mch-imm-badge')).fontSize):0;
out.bossFilter=getComputedStyle(document.getElementById('mizSprite')||document.body).filter;
out.crackFilter=getComputedStyle(document.getElementById('mizCrackImg')||document.body).filter;
return out;}"""

async def ui(F):
    d = await F.pg.evaluate(UI)
    if getattr(F, '_p2_threshold', None) is None:
        with open(os.path.join(SITE, 'index.html'), encoding='utf-8') as f:
            html = f.read()
        cfg = html[html.index('var MIZ_CFG = {'):]
        F._p2_threshold = float(re.search(r'p2Threshold:\s*([0-9.]+)', cfg).group(1))
    d['threshold'] = F._p2_threshold
    return d

async def tap_chip(F, kind):
    d = await ui(F)
    c = d['chips'].get(kind)
    if not c or not c['vis']: raise Exception('chip not visible: ' + kind)
    r = c['rect']
    await start_sound(F)
    await F.tap((r['l'] + r['r']) / 2, (r['t'] + r['b']) / 2)
    await F.pg.wait_for_timeout(350)
    await end_sound(F, 'plate ' + kind)

async def start_sound(F):
    await F.evj("""(function(){var a=window.AUDIO;if(!a.__v2orig){a.__v2orig=a.play;a.play=function(n){window.__v2snd.push(n);return a.__v2orig.apply(this,arguments);};}window.__v2snd=[];return 1})()""")

async def end_sound(F, label):
    sounds = await F.evj("window.__v2snd")
    check(isinstance(sounds, list) and sounds.count('ui_sel') == 1, label + f': tap plays ui_sel once ({sounds})')

async def field_tap(F, kind):
    await start_sound(F)
    await F.target(kind)
    await end_sound(F, 'field ' + kind)

def gold(f): return '255, 207, 64' in (f or '') or '255, 229, 138' in (f or '')

def hp_bar_matches(chip, hp, mx):
    want = max(0.0, min(100.0, hp / (mx or 1) * 100.0))
    got = float((chip['hpStyleW'] or '0').rstrip('%') or 0)
    rendered = chip.get('hpRendered')
    if chip['vis'] and (rendered is None or abs(rendered - want) > 2): return False
    shown = (chip.get('hpText') or '').replace(' ', '')
    return abs(got - want) <= 0.6 and str(chip['hpNow']) == str(int(hp)) and str(chip['hpMax']) == str(int(mx)) and chip['hpData'] == f'{int(hp)}/{int(mx)}' and f'{int(hp)}/{int(mx)}' in chip['hpTitle'] and f'{int(hp)}/{int(mx)}' in chip['hpAria'] and shown == f'{int(hp)}/{int(mx)}'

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
    check(b['hpBar'] and hp_bar_matches(b, info['hp'], info['max']), label + f": Mizuno plate HP bar and numbers track {int(info['hp'])}/{int(info['max'])} (text={b['hpText']!r}, w={b['hpStyleW']})")
    check(d['leftHud']['exists'] and not d['leftHud']['vis'] and d['leftHud']['visibility'] == 'hidden', label + f": left enemy HP panel hidden in Mizuno fight ({d['leftHud']})")
    check(d['hand'].replace(' ', '') == d['handSrc'].replace(' ', '') and d['hand'].startswith('Hand'), label + f": Hand count moved onto Mizuno plate ({d['hand']!r} vs {d['handSrc']!r})")
    check(d['bsm']['vis'] and d['bsm']['copy'] == d['bsm']['src'], label + f": blue special meter copied onto Mizuno plate ({d['bsm']})")
    check(d['bossFont'] >= 11 and d['nameFont'] >= 11 and d['immFont'] >= 10, label + f": plate text readable (hp {d['bossFont']}px, name {d['nameFont']}px, immune {d['immFont']}px)")
    st = d['crackStage']
    if info['p2']:
        check(d['p2cls'], label + ': Mizuno plate is in the phase-2 red state')
        bg = d['plateBg']
        check(('255, 59, 59' in bg) or ('255, 207, 64' in bg and '255, 59, 59' in bg), label + f': phase-2 plate frame is red ({bg[:160]})')
    else:
        mx = info['max'] or 1
        span = max(1, mx - d['threshold'])
        frac = (mx - info['hp']) / span
        if info['hp'] >= mx: want_st = 0
        elif info['hp'] <= d['threshold'] + max(2, span * 0.1) or frac >= 0.9: want_st = 3
        elif frac >= 2/3: want_st = 2
        elif frac >= 1/3: want_st = 1
        else: want_st = 0
        check(st == want_st, label + f': crack stage {st} matches HP {info["hp"]}/{mx} (want {want_st})')
        check(not d['p2cls'], label + ': phase-1 plate is not red')
    check(not d['sceneCrackHp'], label + ': in-scene Crack HP bar is gone or hidden')
    n = d['notch']; nwant = max(0, min(100, d['threshold'] / (info['max'] or 1) * 100))
    if info['p2']:
        check(not n['vis'], label + ': Phase 2 notch hidden in Phase 2')
    else:
        check(n['vis'] and n.get('onBar') and n.get('count') == 2 and not n.get('cutsText') and abs(n['pct'] - nwant) <= 1.5,
              label + f": Phase 2 edge ticks at {d['threshold']}/{info['max']} ({n})")
    faded_ok = True
    for k, v in ch.items():
        if not v['vis']: continue
        if k == want:
            faded_ok = faded_ok and abs(v['opacity'] - 1) < .01 and v['filter'] == 'none'
        else:
            faded_ok = faded_ok and .70 <= v['opacity'] <= .75 and v['tappable'] and not v['disabled'] and v['pointer'] != 'none'
    check(faded_ok, label + f": {want} plate full brightness; other plate faded but clickable " +
          str({k: (v['opacity'], v['filter'], v['tappable'], round(v['rect']['w']), round(v['rect']['h'])) for k, v in ch.items()}))
    check('polygon(' in b['plateClip'] and 'polygon(' in c['plateClip'], label + f": slanted parallelogram plates ({b['plateClip']})")
    if alive:
        check(c['vis'] and c['name'] == 'Spirit Crack', label + ': Spirit Crack chip visible')
        check(hp_bar_matches(c, info['crackHp'], info['crackMax']) and d['crackHpText'].replace(' ','') == f"{int(info['crackHp'])}/{int(info['crackMax'])}", label + f": Crack HP bar and numbers track {info['crackHp']}/{info['crackMax']} (w={c['hpStyleW']}, text={c['hpText']!r})")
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

            await field_tap(F, 'boss')
            await verify(F, 'portrait tap Mizuno sprite', 'boss')
            await field_tap(F, 'crack')
            await verify(F, 'portrait tap Crack', 'crack')
            await overlays(F, 'portrait')

            bonus = await F.evj("""(function(){var had=Object.prototype.hasOwnProperty.call(SAVE,'libTally'),old=SAVE.libTally,e=FFF_UI.ST.b.s[1];
              window.__v2hp={max:e.max,threshold:__bev('MIZ_CFG.p2Threshold')};
              try{SAVE.libTally={lost:['v2a','v2b'],pages:0};var f=hushBossFeed('lib');
                FFF_UI.pv.hp(window.__v2hp.max+f.hp);return {bonus:f.hp,max:e.max};}
              finally{if(had)SAVE.libTally=old;else delete SAVE.libTally;}
              })()""")
            check(isinstance(bonus, dict) and bonus.get('bonus', 0) > 0, f'lost-student bonus available ({bonus})')
            await verify(F, 'portrait lost-student bonus', 'crack')
            await F.evj("(function(){var e=FFF_UI.ST.b.s[1];FFF_UI.pv.hp(e.max);return 1})()")
            d0 = await verify(F, 'portrait full HP crack stage', 'crack')
            check(d0['crackStage'] == 0, 'full HP: no crack stage on Mizuno plate')
            await F.evj("(function(){var e=FFF_UI.ST.b.s[1],thr=__bev('MIZ_CFG.p2Threshold');e.hp=Math.round(e.max-(e.max-thr)/3);if(FFF_UI.ST.view&&FFF_UI.ST.view[1])FFF_UI.ST.view[1].hp=FFF_UI.ST.b.s[1].hp;__bev('mizSync()');return 1})()")
            d1 = await verify(F, 'portrait crack stage 1', 'crack')
            check(d1['crackStage'] == 1, 'about 1/3 toward threshold: crack stage 1 (got %s)' % d1['crackStage'])
            await F.evj("(function(){var e=FFF_UI.ST.b.s[1],thr=__bev('MIZ_CFG.p2Threshold');e.hp=Math.floor(e.max-2*(e.max-thr)/3);if(FFF_UI.ST.view&&FFF_UI.ST.view[1])FFF_UI.ST.view[1].hp=FFF_UI.ST.b.s[1].hp;__bev('mizSync()');return 1})()")
            d2 = await verify(F, 'portrait crack stage 2', 'crack')
            check(d2['crackStage'] == 2, 'about 2/3 toward threshold: crack stage 2 (got %s)' % d2['crackStage'])
            await F.evj("(function(){var thr=__bev('MIZ_CFG.p2Threshold');FFF_UI.ST.b.s[1].hp=thr+2;if(FFF_UI.ST.view&&FFF_UI.ST.view[1])FFF_UI.ST.view[1].hp=FFF_UI.ST.b.s[1].hp;__bev('mizSync()');return 1})()")
            d3 = await verify(F, 'portrait crack stage 3', 'crack')
            check(d3['crackStage'] == 3, 'just above threshold: crack stage 3 (got %s)' % d3['crackStage'])
            await shot(F, 'portrait_crackstage3')
            await F.evj("(function(){FFF_UI.pv.hp(window.__v2hp.max);return 1})()")
            original_threshold = F._p2_threshold
            await F.evj("__bev('MIZ_CFG.p2Threshold=30;mizSync();1')")
            F._p2_threshold = 30
            await verify(F, 'portrait changed threshold config', 'crack')
            await layout(F, 'landscape', 844, 390)
            await verify(F, 'landscape changed max and threshold', 'crack')
            await F.evj("(function(){__bev('MIZ_CFG.p2Threshold='+window.__v2hp.threshold);FFF_UI.pv.hp(window.__v2hp.max);return 1})()")
            F._p2_threshold = original_threshold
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
            await F.pg.evaluate("""()=>{window.__shardSeen=false;var row=document.getElementById('foeRow');
              if(!row)return 0;var mo=new MutationObserver(function(){var b=row.querySelector('.mch-boss');
                if(b&&b.classList.contains('mch-burst'))window.__shardSeen=true;});
              mo.observe(row,{attributes:true,subtree:true,attributeFilter:['class']});return 1;}""")
            await M.single(F, 'boss', 'r_hook')
            s = await M.wait_p2(F)
            check(s['miz']['p2'] and s['shield'] > 0, 'Phase 2 reformed the Crack')
            shards = await F.pg.evaluate("()=>!!window.__shardSeen")
            check(shards, 'phase-2 trigger plays the shard-burst on Mizuno plate')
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
        b = None
        try:
            sys.path.insert(0, os.path.join(SITE, 'tools/testenv/hhtools'))
            import h, srv
            save = json.load(open(os.path.join(SITE, 'tools/testenv/hhtools/save_c1.json')))
            save.update(ch1=0, gouki=0, ngp=0, ch2=0); save['mb'] = {}; save['hp'] = 46
            port = srv.serve(SITE)
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
            pg = await ctx.new_page()
            html = h.body(os.path.join(SITE, 'index.html'))
            async def rt(route):
                await route.fulfill(body=html, content_type='text/html')
            await pg.route('**/index.html', rt)
            await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
            await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
            await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
            await pg.reload()
            await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
            await pg.wait_for_timeout(1500)
            await pg.evaluate("WORLD_API.enter(true)")
            await pg.wait_for_timeout(1800)
            await h.skipall(pg)
            await h.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof libS==='function'){var S=libS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('lib');if(SAVE.beaten)delete SAVE.beaten.mb_lib;1")
            await h.ev(pg, "libGo('carrels');1")
            await pg.wait_for_timeout(1800)
            await h.skipall(pg)
            await h.ev(pg, h.HUSH)
            await h.ev(pg, "if(!W.dgF||!W.dgF.length){dgPop();}1")
            await pg.wait_for_timeout(400)
            for _ in range(16):
                st = json.loads(await h.ev(pg, """(function(){
                  var g=document.getElementById('game');
                  var f=(W.dgF||[])[0];
                  var r=f && f.s && f.s.el ? f.s.el.getBoundingClientRect() : null;
                  return JSON.stringify({on:!!(g&&g.classList.contains('on')), sx:r?r.x+r.width/2:0, sy:r?r.bottom-4:0});
                })()"""))
                if st['on']:
                    break
                if st['sx'] > 10 and st['sy'] > 10:
                    await pg.touchscreen.tap(max(20, min(370, st['sx'])), max(60, min(780, st['sy'])))
                await pg.wait_for_timeout(500)
                await h.skipall(pg)
            await pg.wait_for_timeout(1200)
            info = await pg.evaluate("""()=>{var hud=document.querySelector('#fE > .fhud');var g=document.getElementById('game');
              var r=hud?hud.getBoundingClientRect():null;var cs=hud?getComputedStyle(hud):null;
              return {foe:FFF_UI.ST.foe, miz:!!(g&&g.classList.contains('miz-on')), vis:!!(hud&&cs.visibility!=='hidden'&&cs.display!=='none'&&r.width>2&&r.height>2),
                name:(document.getElementById('eName')||{}).textContent||'', info:(document.getElementById('eInfo')||{}).textContent||''};}""")
            check(info['foe'] != 'mb_lib' and not info['miz'] and info['vis'] and info['name'],
                  'normal fight still shows the left enemy HP panel ' + json.dumps(info))
        except Exception as e:
            traceback.print_exc(); FAILS.append('normal fight exception ' + repr(e))
        if b: await b.close()
    print(('PASS ' if not FAILS else 'FAIL ') + f'mizuno_target_chip_check: {len(FAILS)} failures', flush=True)
    sys.exit(0 if not FAILS else 1)

if __name__ == '__main__':
    asyncio.run(main())
