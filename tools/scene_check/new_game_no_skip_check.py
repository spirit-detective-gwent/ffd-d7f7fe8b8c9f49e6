#!/usr/bin/env python3
"""No on-screen Skip button on #smogCombo and #takenCut (Erik / Ernest, Dec 29 2026).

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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    sp, sf = check_static(args.site)
    lp, lf = asyncio.run(check_live(args.site))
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
