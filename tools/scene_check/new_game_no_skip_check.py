#!/usr/bin/env python3
"""No on-screen Skip button on #smogCombo and #takenCut (Erik / Ernest, Dec 29 2026).

Also covers the defeat screen (#dft), mat training (matRun) and Genji training (matGenjiDrill).

Rule: no on-screen Skip button anywhere on these two scenes, on a fresh save or in NG+.
Tap-to-skip is allowed only in NG+, and only through the "Skip this scene?" confirmation.

Asserts, with real touch taps:
1. Static: index.html no longer creates .sc-skip or .tc-skip, and both scenes arm
   FFF_NGSKIP with chapter 'any' and swallow 1, disarming in finish().
2. Fresh save (SAVE.ngp = 0): rendered DOM scan finds no visible Skip control inside
   #smogCombo or #takenCut, and a real touch tap does not end the scene.
3. NG+ (SAVE.ngp = 1): the same scan finds no visible Skip control, and a real touch
   tap opens #ngskip ("Skip this scene?"). Choosing Skip Scene then ends the scene.
"""
import argparse
import asyncio
import os
import sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

SCAN = r"""(sel) => {
  const host = document.querySelector(sel);
  if (!host) return {missing: true, hits: []};
  const nodes = [host, ...host.querySelectorAll('*'), ...document.querySelectorAll('button, [role=button], a, .skip, .iskip')];
  const seen = new Set();
  const hits = [];
  for (const e of nodes) {
    if (seen.has(e)) continue;
    seen.add(e);
    const text = ((e.innerText || e.textContent || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || '')).replace(/\s+/g, ' ').trim();
    const cls = String(e.className || '') + ' ' + (e.id || '');
    const looks = /\bskip\b/i.test(text) || /skip/i.test(cls);
    if (!looks) continue;
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05 && r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    if (!visible) continue;
    // Only count controls that belong to this scene, or sit on top of it.
    const inHost = host === e || host.contains(e);
    const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2));
    const cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(cx, cy);
    const over = !!(top && (host === top || host.contains(top) || top === e || e.contains(top)));
    if (!inHost && !over) continue;
    hits.push({tag: e.tagName, id: e.id, cls: String(e.className || '').slice(0, 80), text: text.slice(0, 60), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]});
  }
  return {missing: false, on: host.classList.contains('on'), hits};
}"""


def check_static(site):
    passes, fails = [], []
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    for needle, label in (
        ('sc-skip', 'smogCombo skip button class'),
        ('tc-skip', 'takenCut skip button class'),
    ):
        if needle in src:
            fails.append(f'static:{label}: {needle} still present')
        else:
            passes.append(f'static:{label}: absent')
    for owner in ('ch1:smogCombo', 'ch1:takenCut'):
        arm = "FFF_NGSKIP.arm('%s'" % owner
        if arm not in src:
            fails.append(f'static:arm {owner}: missing')
            continue
        i = src.find(arm)
        chunk = src[i:i + 420]
        if "chapter: 'any'" in chunk and 'swallow: 1' in chunk:
            passes.append(f'static:arm {owner}: chapter any, swallow 1')
        else:
            fails.append(f'static:arm {owner}: missing chapter any or swallow 1: {chunk[:180]!r}')
        if ("FFF_NGSKIP.disarm('%s')" % owner) in src:
            passes.append(f'static:disarm {owner}')
        else:
            fails.append(f'static:disarm {owner}: missing')
    return passes, fails


async def scene_state(pg, host_sel):
    return await pg.evaluate(r"""(sel) => {
      const h = document.querySelector(sel);
      const p = document.getElementById('ngskip');
      return {
        on: !!(h && h.classList.contains('on')),
        prompt: !!p,
        promptText: p ? (p.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) : ''
      };
    }""", host_sel)


async def start_scene(pg, kind, ngp):
    await pg.evaluate("""([kind, ngp]) => {
      const S = window.WORLD_API.saveX();
      S.ngp = ngp ? 1 : 0;
      document.documentElement.classList.toggle('ngs-ngp', !!ngp);
      if (window.__diagH && window.__diagH.finish) { try { window.__diagH.finish(); } catch (e) {} }
      window.__diagH = kind === 'smog'
        ? window.WORLD_API.playGymSmogCombo({speed: 1})
        : window.WORLD_API.playHinaTaken({speed: 1});
    }""", [kind, ngp])
    await pg.wait_for_timeout(700)


async def finish_scene(pg):
    await pg.evaluate("""() => {
      try { if (window.FFF_NGSKIP && FFF_NGSKIP.isOpen && FFF_NGSKIP.isOpen()) FFF_NGSKIP.keep(); } catch (e) {}
      try { if (window.__diagH && window.__diagH.finish) window.__diagH.finish(); } catch (e2) {}
    }""")
    await pg.wait_for_timeout(250)


async def check_live(site):
    from sclib import boot_ch1, J
    from playwright.async_api import async_playwright

    passes, fails = [], []
    errs = []
    scenes = [('smog', '#smogCombo'), ('taken', '#takenCut')]
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            for ngp in (0, 1):
                label = 'ngp' if ngp else 'fresh'
                for kind, sel in scenes:
                    await start_scene(pg, kind, ngp)
                    scan = await pg.evaluate(SCAN, sel)
                    st = await scene_state(pg, sel)
                    if scan.get('missing') or not st['on']:
                        fails.append(f'live_{label}_{kind}: scene did not start {st} {scan}')
                        await finish_scene(pg)
                        continue
                    if scan['hits']:
                        fails.append(f'live_{label}_{kind}: visible Skip control {scan["hits"]}')
                    else:
                        passes.append(f'live_{label}_{kind}: no visible Skip control')

                    await pg.touchscreen.tap(195, 420)
                    await pg.wait_for_timeout(450)
                    after = await scene_state(pg, sel)
                    if not ngp:
                        if after['on'] and not after['prompt']:
                            passes.append(f'live_fresh_{kind}: tap did not skip {after}')
                        else:
                            fails.append(f'live_fresh_{kind}: tap changed the scene {after}')
                    else:
                        if after['on'] and after['prompt'] and 'skip this scene' in after['promptText'].lower():
                            passes.append(f'live_ngp_{kind}: tap opened confirmation {after["promptText"]!r}')
                            # Confirm Skip Scene with a real tap on that choice.
                            box = await pg.evaluate("""() => {
                              const b = document.querySelector('#ngskip .skip');
                              if (!b) return null;
                              const r = b.getBoundingClientRect();
                              return [r.x + r.width / 2, r.y + r.height / 2];
                            }""")
                            if not box:
                                fails.append(f'live_ngp_{kind}: confirmation has no Skip Scene choice')
                            else:
                                await pg.touchscreen.tap(box[0], box[1])
                                await pg.wait_for_timeout(700)
                                done = await scene_state(pg, sel)
                                if not done['on'] and not done['prompt']:
                                    passes.append(f'live_ngp_{kind}: Skip Scene ended the scene')
                                else:
                                    fails.append(f'live_ngp_{kind}: Skip Scene did not end the scene {done}')
                        else:
                            fails.append(f'live_ngp_{kind}: tap did not open Skip this scene? {after}')
                    await finish_scene(pg)
            if errs:
                fails.append(f'live_pageerrors: {errs[:6]}')
        finally:
            await br.close()
            srv.shutdown()
    return passes, fails



EXTRA_SCAN = r"""(sel) => {
 const host=document.querySelector(sel), p=document.getElementById('ngskip');
 const hits=[];
 const nodes=[...(host?[host,...host.querySelectorAll('*')]:[]),...document.querySelectorAll('button,[role=button],a,.skip,.iskip')];
 for(const e of new Set(nodes)){
   if(p&&p.contains(e))continue;
   const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ');
   const text=(own+' '+(e.getAttribute('aria-label')||'')+' '+(e.getAttribute('title')||'')).replace(/\s+/g,' ').trim();
   if(!/\bskip\b/i.test(text))continue;
   let visible=true;
   for(let a=e;a;a=a.parentElement){const c=getComputedStyle(a);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05){visible=false;break;}}
   const r=e.getBoundingClientRect();
   if(visible&&r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight)hits.push(text);
 }
 return hits;
}"""


async def check_defeat_and_training(site, selected=None):
    import json
    import time
    from sclib import boot_ch1, boot_ch2, J, HUSH
    from playwright.async_api import async_playwright
    from ko_grounded_check import CARDS, RESET

    passes, fails = [], []

    def record(ok, msg, detail=None):
        line = msg if detail is None else f'{msg}: {detail}'
        (passes if ok else fails).append(line)
        print(('  ok   ' if ok else '  fail ') + line, file=sys.stderr, flush=True)

    async def state(pg, kind):
        return await J(pg, """(function(){
          var kind=%s, d=document.getElementById(kind==='defeat'?'dft':'matskip'), p=document.getElementById('ngskip');
          var active=!!d && !(kind==='defeat' && d.classList.contains('out'));
          return {active:active, ph:kind==='defeat'?DFT.ph:null,
            jumping:!!(kind==='defeat'&&d&&d.classList.contains('skipping')),
            prompt:!!p, promptText:p?(p.innerText||'').replace(/\\s+/g,' ').trim():'',
            events:(window.__skipEvents||[]).slice(-12)};
        })()""" % json.dumps(kind))

    async def prepare(pg, ngp):
        return await J(pg, """(function(){
          SAVE.ngp=%d;
          document.documentElement.classList.toggle('ngs-ngp',!!SAVE.ngp);
          window.__skipEvents=[];
          if(!window.__skipHook){window.__skipHook=1;var old=ev;ev=function(s){try{
            if(/world:(mat|dft)/.test(String(s)))window.__skipEvents.push(String(s));}catch(e){} return old.apply(this,arguments);};}
          return 1;})()""" % ngp)

    async def tap_center(pg, selector):
        loc = pg.locator(selector).first
        if not await loc.count():
            return False
        box = await loc.bounding_box()
        if not box:
            return False
        await pg.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        return True

    async def verify(pg, kind, ngp):
        label = 'live_%s_%s' % ('ngp' if ngp else 'fresh', kind)
        sel = '#dft' if kind == 'defeat' else '#matskip'
        await pg.wait_for_timeout(1500 if kind == 'defeat' else 250)
        before = await state(pg, kind)
        if not before or before.get('active') is not True:
            record(False, label + ': scene did not start', before)
            return
        scan = await pg.evaluate(EXTRA_SCAN, sel)
        record(not scan, label + ': no visible Skip text or control', scan or None)
        await pg.touchscreen.tap(195, 420)
        await pg.wait_for_timeout(250)
        after = await state(pg, kind)
        skipped = [e for e in after['events'] if ':skip' in e or e.startswith('world:mat:end:skip')]
        if not ngp:
            ok = after['active'] and not after['prompt'] and not after['jumping'] and not skipped
            record(ok, label + ': tap did not skip', after)
            t0 = time.time()
            natural = after
            while time.time() - t0 < 20:
                natural = await state(pg, kind)
                if not natural['active']:
                    break
                await pg.wait_for_timeout(300)
            bad = [e for e in natural['events'] if ':skip' in e or e.startswith('world:mat:end:skip')]
            record(not natural['active'] and not bad, label + ': scene finished naturally', natural)
        else:
            opened = after['active'] and after['prompt'] and 'skip this scene' in after['promptText'].lower()
            record(opened, label + ': tap opened confirmation', after)
            if not opened:
                return
            await tap_center(pg, '#ngskip .keep')
            kept = await state(pg, kind)
            record(kept['active'] and not kept['prompt'], label + ': Keep Watching continued the scene', kept)
            await pg.wait_for_timeout(150)
            await pg.touchscreen.tap(195, 420)
            await pg.wait_for_timeout(200)
            again = await state(pg, kind)
            if not again['prompt']:
                record(False, label + ': second tap did not reopen confirmation', again)
                return
            await tap_center(pg, '#ngskip .skip')
            await pg.wait_for_timeout(850)
            done = await state(pg, kind)
            record(not done['active'] and not done['prompt'], label + ': Skip Scene ended the scene', done)
            armed = await J(pg, "(FFF_NGSKIP.stack||[]).filter(function(o){return /^ch1:(defeat|matRun|matGenjiDrill)$/.test(String(o.owner));}).map(function(o){return o.owner})")
            record(not armed, label + ': skip handler disarmed', armed or None)

    async def start_mat(pg):
        await J(pg, HUSH)
        await J(pg, """(function(){SAVE.intro=1;SAVE.enhIntro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;
          SAVE.bond=SAVE.bond||{};SAVE.bond.path='strategic';
          W.tut=false;W.matSeen=0;clearRoam();intGo('train');return 1;})()""")
        await pg.wait_for_timeout(2200)
        await J(pg, HUSH)
        pos = await J(pg, "(function(){var s=INT.train.spots.find(function(q){return q.id==='mat';}),r=s.r;return [((r[0]+r[2])/2-W.cam.x)*W.S,((r[1]+r[3])/2-W.cam.y)*W.S]})()")
        await pg.touchscreen.tap(pos[0], pos[1])
        for _ in range(40):
            if await pg.evaluate("!!document.getElementById('matskip')"):
                return True
            await pg.wait_for_timeout(100)
        return False

    async def start_defeat(pg):
        await J(pg, HUSH)
        await J(pg, "SAVE.chapter=1;SAVE.gouki=0;SAVE.ch1=0;SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;W.tut=false;clearRoam();" + RESET + ";intGo('dl_hall');1")
        await pg.wait_for_timeout(2200)
        await J(pg, HUSH)
        await J(pg, RESET)
        await J(pg, """(function(){W.dgF=[];dgPop();var f=W.dgF[0];if(!f)return 0;
          for(var v of [[0,80],[80,0],[-80,0],[0,-80]]){var x=f.s.x+v[0],y=f.s.y+v[1];if(okAt(x,y)){W.ryo.x=x;W.ryo.y=y;break;}}
          place(W.ryo,0);W.path=[];W.cool=0;camera(true);return 1;})()""")
        await pg.wait_for_timeout(300)
        for _ in range(20):
            if await J(pg, "!!FFF_UI.ST.inGame"):
                break
            pos = await J(pg, "(function(){var f=W.dgF[0];if(!f)return null;var r=f.s.el.getBoundingClientRect();return [r.x+r.width/2,r.bottom-3]})()")
            if pos:
                await pg.touchscreen.tap(min(380, max(10, pos[0])), min(830, max(10, pos[1])))
            await pg.wait_for_timeout(500)
        t0 = time.time()
        while time.time() - t0 < 45:
            if await pg.evaluate("!!document.getElementById('dft')"):
                return True
            if await pg.locator('#ngskip .keep').count():
                await tap_center(pg, '#ngskip .keep')
                await pg.wait_for_timeout(300)
                continue
            s = await J(pg, "({ingame:!!FFF_UI.ST.inGame,phase:FFF_UI.ST.phase,busy:!!FFF_UI.ST.busy,over:!!(FFF_UI.ST.b&&FFF_UI.ST.b.over)})")
            if s['ingame'] and s['phase'] == 'play' and not s['busy'] and not s['over']:
                # Set up a near loss; the turn itself is still taken with real card taps.
                await J(pg, "(function(){var b=FFF_UI.ST.b;b.s[0].hp=1;(b.grp||[]).forEach(function(f){f.hp=99;});return 1})()")
                cs = await pg.evaluate(CARDS)
                if cs:
                    await pg.touchscreen.tap(cs[0]['x'], cs[0]['y'])
                    await pg.wait_for_timeout(350)
                    if not await pg.evaluate("!!(FFF_UI.ST.b&&FFF_UI.ST.b.over)"):
                        pv = await pg.evaluate("()=>{var a=document.querySelector('#preview.live');if(!a)return null;var r=a.getBoundingClientRect();return r.width>2?[r.x+r.width/2,r.y+r.height/2]:null}")
                        if pv:
                            await pg.touchscreen.tap(*pv)
                    await pg.wait_for_timeout(700)
            await pg.wait_for_timeout(250)
        return await pg.evaluate("!!document.getElementById('dft')")

    async def start_genji(pg):
        # Genji's lessons are reached in Chapter 2.
        await J(pg, HUSH)
        await J(pg, """(function(){var e=document.getElementById('wenh');if(e)e.className='';
          SAVE.act='ryo';SAVE.evoLesson=1;SAVE.ess=99;SAVE.genjiTeach=0;W.c2n=W.c2n||{};
          if(!W.c2n.genji||!W.c2n.genji.el)W.c2n.genji=c2Npc('kurogane',W.ryo.x+65,W.ryo.y);
          ENH.openEvo(SAVE,trainOpt());return 1;})()""")
        await pg.wait_for_timeout(400)
        if not await tap_center(pg, '#ehEvo'):
            return False
        for _ in range(30):
            if await pg.evaluate("!!document.getElementById('matskip') && !!document.getElementById('tcstage')"):
                return True
            await pg.wait_for_timeout(100)
        return False

    kinds = selected or ['mat', 'defeat', 'genji']
    errs = []
    async with async_playwright() as p:
        for ngp in (0, 1):
            for kind in kinds:
                if kind == 'genji':
                    server, br, ctx, pg = await boot_ch2(p, site, errs)
                else:
                    server, br, ctx, pg = await boot_ch1(p, site, errs)
                label = 'live_%s_%s' % ('ngp' if ngp else 'fresh', kind)
                try:
                    await prepare(pg, ngp)
                    start = {'mat': start_mat, 'defeat': start_defeat, 'genji': start_genji}[kind]
                    if not await start(pg):
                        record(False, label + ': scene did not start through player input')
                    else:
                        await verify(pg, kind, ngp)
                except Exception as exc:
                    record(False, label + ': error', repr(exc))
                finally:
                    await br.close()
                    server.shutdown()
        page_errors = [e for e in errs if e.startswith('pageerror:')]
        if page_errors:
            record(False, 'defeat/training page errors', page_errors[:6])
    return passes, fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_SITE)
    ap.add_argument('--only', default='', help='run only selected scenes: original, mat, defeat, genji (comma-separated)')
    args = ap.parse_args()
    only = [x.strip() for x in args.only.split(',') if x.strip()]
    sp, sf = check_static(args.site) if not only or 'original' in only else ([], [])
    lp, lf = asyncio.run(check_live(args.site)) if not only or 'original' in only else ([], [])
    extra = [x for x in (only or ['mat', 'defeat', 'genji']) if x in ('mat', 'defeat', 'genji')]
    if extra:
        ep, ef = asyncio.run(check_defeat_and_training(args.site, extra))
        lp += ep
        lf += ef
    passes = sp + lp
    fails = sf + lf
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print(f'SUMMARY: {len(passes)} PASS / {len(fails)} FAIL')
    sys.exit(0 if not fails else 1)


if __name__ == '__main__':
    main()
