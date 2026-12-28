#!/usr/bin/env python3
"""Permanent control-lock & lantern-stick guardrail (GGD-529).

Prevents silent control pauses and unintended movement hijacks across Ch1 & Ch2:
  1. Static checks on index.html:
     - v630TrainGate() guards on fading/scr/paused/pan/runUp, skips NG+/post-mb_lib,
       avoids the Music Room exit spawn, and never forces a cross-hall walkTo() hijack.
     - intFade() supports an onReveal callback and sotaScared() releases at reveal.
     - FFF_TURF .fftm boss-alley lantern poles do not stopPropagation() on pointerdown
       and .fftm.taken sets pointer-events:none.
     - #wifade.on keeps pointer-events:none (GG-265 regression guard).
  2. Live Playwright checks (0 pageerrors):
     - Manual cmus -> hall exit (trainVisit=0 and trainVisit=1) returns control
       immediately with no trainGate hijack.
     - sotaScared() completion -> hall (trainVisit=0 and trainVisit=1) releases W.scr
       and W.cut at reveal with immediate control recovery.
     - New Game+ sotaScared() with FFF_NGSKIP leaves zero stuck locks.
     - Chapter 2 town analog-stick touch-drag starting directly on an active .fftm
       boss-alley lantern pole AND a .fftm.taken pole engages W.stk and moves Ryo.
"""
import argparse
import asyncio
import os
import re
import sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)


def _block(src, start, end):
    i = src.find(start)
    if i < 0:
        return ''
    j = src.find(end, i + len(start))
    return src[i:j if j > 0 else len(src)]


def check_static(site):
    passes, warns, fails = [], [], []
    idx_path = os.path.join(site, 'index.html')
    with open(idx_path, 'r', encoding='utf-8') as f:
        src = f.read()

    # 1. v630TrainGate guards & no forced walkTo hijack
    tg = _block(src, 'function v630TrainGate()', '\nvar intDoorsFrame0')
    if not tg:
        fails.append('static v630TrainGate: function not found')
    else:
        missing = [g for g in ('W.fading', 'W.scr', 'W.paused', 'W.pan', 'W.runUp') if g not in tg]
        if missing:
            fails.append('static v630TrainGate: missing input-lock guards: ' + ', '.join(missing))
        elif 'SAVE.ngp' not in tg or "beaten('mb_lib')" not in tg:
            fails.append('static v630TrainGate: must skip on SAVE.ngp and post-mb_lib')
        elif 'INT.cmus' not in tg:
            fails.append('static v630TrainGate: must guard against INT.cmus.back exit spawn')
        elif 'walkTo(' in tg:
            fails.append('static v630TrainGate: must not force a cross-hall walkTo() hijack')
        else:
            passes.append('static v630TrainGate: guarded on fading/scr/paused/pan/runUp, skips NG+/post-mb_lib & cmus exit, no walkTo hijack')

    # 2. intFade onReveal + sotaScared reveal release
    if 'function intFade(mid, done, onReveal)' not in src:
        fails.append('static intFade: missing onReveal 3rd parameter')
    else:
        sota = _block(src, 'function sotaScared(done)', '\n/* ---------- sounds:')
        if not sota or "intGo('hall'" not in sota or ', rel, rel)' not in sota:
            fails.append('static sotaScared: final intFade does not release scene lock on reveal')
        else:
            passes.append('static sotaScared: intFade supports onReveal and sotaScared releases lock at reveal')

    # 3. FFF_TURF .fftm non-blocking pointerdown + .fftm.taken pointer-events:none
    turf = _block(src, 'var TF = root.FFF_TURF', '/* TURF_END */')
    if not turf:
        fails.append('static FFF_TURF: block not found')
    else:
        if re.search(r"addEventListener\(\s*'pointerdown'\s*,\s*function\s*\([^)]*\)\s*\{[^}]*stopPropagation", turf):
            fails.append('static FFF_TURF: .fftm still calls stopPropagation() on pointerdown (blocks analog stick)')
        else:
            passes.append('static FFF_TURF: .fftm pointerdown does not stopPropagation (analog stick drags pass through)')
        if '.fftm.taken{pointer-events:none' not in turf:
            fails.append('static FFF_TURF: .fftm.taken missing pointer-events:none')
        else:
            passes.append('static FFF_TURF: .fftm.taken has pointer-events:none')

    # 4. #wifade.on pointer-events:none (GG-265)
    if not re.search(r'#wifade\.on\{opacity:1;pointer-events:none', src):
        fails.append('static wifade: #wifade.on must keep pointer-events:none')
    else:
        passes.append('static wifade: #wifade.on keeps pointer-events:none')

    return passes, warns, fails


SNAP_JS = """(function(){
  var W = window.FFF_NGS_WORLD && window.FFF_NGS_WORLD.W;
  var S = window.WORLD_API && window.WORLD_API.saveX ? window.WORLD_API.saveX() : null;
  var wdlg = document.getElementById('wdlg');
  var wifade = document.getElementById('wifade');
  return {
    inside: W && W.inside && W.inside.id,
    ryo: W && W.ryo ? [Math.round(W.ryo.x), Math.round(W.ryo.y), +(W.ryo.v||0).toFixed(1)] : null,
    dlg: !!(W && W.dlg), cut: !!(W && W.cut), busy: !!(W && W.busy), scr: (W && W.scr)|0,
    fading: !!(W && W.fading), runUp: !!(W && W.runUp), paused: !!(W && W.paused),
    pathLen: (W && W.path && W.path.length) || 0,
    stk: W && W.stk ? (W.stk.on ? 2 : 1) : 0,
    wdlgOn: !!(wdlg && wdlg.classList.contains('on')),
    wifadeOn: !!(wifade && wifade.classList.contains('on')),
    trainGate: !!(S && S.sc && S.sc.trainGate),
  };
})()"""


async def check_live(site):
    from sclib import boot_ch1, boot_ch2, J
    from playwright.async_api import async_playwright

    passes, warns, fails = [], [], []
    async with async_playwright() as p:
        # --- PART 1: Chapter 1 Music Room exits & sotaScared ---
        errs1 = []
        srv1, br1, ctx1, pg1 = await boot_ch1(p, site, errs1)
        try:
            # 1A & 1B: Manual cmus -> hall exit for trainVisit=0 and trainVisit=1
            for tv in (0, 1):
                await J(pg1, f"""(function(){{
                    var S = WORLD_API.saveX(), W = FFF_NGS_WORLD.W;
                    S.sc = S.sc || {{}}; S.sc.nurse = 1; S.sc.trainVisit = {tv}; S.sc.trainGate = 0;
                    S.mb = {{ mb_lib: 1 }}; S.qs = {{ q_mb_lib: 9 }}; S.sota = {{ s2: 1 }}; S.ngp = 0;
                    W.dlg = false; W.cut = false; W.busy = false; W.scr = 0; W.fading = false; W.path = [];
                    window.FFF_HALL_MS = 80;
                    WORLD_API.intGoX('cmus', {{ at: [480, 520, 0] }});
                }})()""")
                await pg1.wait_for_timeout(200)
                await pg1.keyboard.down('ArrowDown')
                landed = None
                for _ in range(30):
                    await pg1.wait_for_timeout(80)
                    s = await J(pg1, SNAP_JS)
                    if s['inside'] == 'hall' and not s['wifadeOn']:
                        landed = s
                        break
                await pg1.wait_for_timeout(350)
                after = await J(pg1, SNAP_JS)
                await pg1.keyboard.up('ArrowDown')
                moved = (after['ryo'][1] - 262) if after['ryo'] else 0
                if landed and not landed['dlg'] and not landed['cut'] and landed['scr'] == 0 and not after['trainGate'] and after['pathLen'] == 0 and moved >= 10:
                    passes.append(f'live cmus->hall manual exit (tv={tv}): immediate control, no trainGate hijack, moved {moved}px')
                else:
                    fails.append(f'live cmus->hall manual exit (tv={tv}): landed={landed} after={after} moved={moved}')

            # 1C & 1D: sotaScared() full completion -> hall (tv=0 and tv=1)
            for tv in (0, 1):
                await J(pg1, f"""(function(){{
                    var S = WORLD_API.saveX(), W = FFF_NGS_WORLD.W;
                    S.sc = S.sc || {{}}; S.sc.nurse = 1; S.sc.trainVisit = {tv}; S.sc.trainGate = 0;
                    S.mb = {{ mb_lib: 1 }}; S.qs = {{ q_mb_lib: 9 }}; S.sota = {{}}; S.ngp = 0;
                    W.dlg = false; W.cut = false; W.busy = false; W.scr = 0; W.fading = false; W.path = [];
                    window.FFF_HALL_MS = 80;
                    WORLD_API.intGoX('hall', {{ at: [1400, 300, 0] }});
                }})()""")
                entered = False
                reveal_snap = None
                for _ in range(130):
                    await pg1.wait_for_timeout(120)
                    s = await J(pg1, SNAP_JS)
                    if s['inside'] == 'cmus':
                        entered = True
                    if entered and s['inside'] == 'hall' and not s['wifadeOn']:
                        reveal_snap = s
                        break
                    if s['wdlgOn']:
                        await pg1.evaluate("() => { var d = document.getElementById('wdlg'); if (d) { d.click(); d.click(); } }")
                # Confirm player can move immediately
                await pg1.keyboard.down('ArrowDown')
                await pg1.wait_for_timeout(350)
                post = await J(pg1, SNAP_JS)
                await pg1.keyboard.up('ArrowDown')
                moved = (post['ryo'][1] - 262) if post['ryo'] else 0
                if reveal_snap and reveal_snap['scr'] == 0 and not reveal_snap['cut'] and not reveal_snap['dlg'] and not post['trainGate'] and moved >= 10:
                    passes.append(f'live sotaScared->hall (tv={tv}): unlocked at reveal (scr=0, cut=false, dlg=false), moved {moved}px')
                else:
                    fails.append(f'live sotaScared->hall (tv={tv}): reveal={reveal_snap} post={post} moved={moved}')

            # 1E: NG+ sotaScared() + FFF_NGSKIP skip leaves zero stuck locks
            await J(pg1, """(function(){
                var S = WORLD_API.saveX(), W = FFF_NGS_WORLD.W;
                S.sc = S.sc || {}; S.sc.nurse = 1; S.sc.trainVisit = 0; S.sc.trainGate = 0;
                S.mb = { mb_lib: 1 }; S.qs = { q_mb_lib: 9 }; S.sota = {}; S.ngp = 1;
                W.dlg = false; W.cut = false; W.busy = false; W.scr = 0; W.fading = false; W.path = [];
                window.FFF_HALL_MS = 80;
                WORLD_API.intGoX('hall', { at: [1400, 300, 0] });
            })()""")
            await pg1.wait_for_timeout(350)
            # Trigger NG+ skip if available, else advance through
            skipped = await J(pg1, """(function(){
                if (window.FFF_NGSKIP && typeof FFF_NGSKIP.tap === 'function') {
                    FFF_NGSKIP.tap('scene');
                    return true;
                }
                return false;
            })()""")
            await pg1.wait_for_timeout(200)
            # Confirm skip prompt if open, then settle
            await pg1.evaluate("""() => {
                var btn = document.querySelector('#ngskip .skip, #ngskip button.skip');
                if (btn) btn.click();
            }""")
            for _ in range(110):
                s = await J(pg1, SNAP_JS)
                if s['inside'] == 'hall' and not s['wifadeOn'] and not s['wdlgOn'] and s['scr'] == 0 and not s['cut'] and not s['dlg']:
                    break
                if s['wdlgOn']:
                    await pg1.evaluate("() => { var d = document.getElementById('wdlg'); if (d) { d.click(); d.click(); } }")
                await pg1.wait_for_timeout(120)
            await pg1.keyboard.down('ArrowDown')
            await pg1.wait_for_timeout(350)
            ng_post = await J(pg1, SNAP_JS)
            await pg1.keyboard.up('ArrowDown')
            if ng_post['scr'] == 0 and not ng_post['cut'] and not ng_post['dlg'] and not ng_post['busy'] and not ng_post['trainGate']:
                passes.append(f'live NG+ sotaScared (skip={skipped}): zero stuck locks on hall return')
            else:
                fails.append(f'live NG+ sotaScared (skip={skipped}): stuck state {ng_post}')
        finally:
            await br1.close()
            srv1.shutdown()

        # --- PART 2: Chapter 2 boss-alley .fftm lantern poles (active + taken) ---
        errs2 = []
        srv2, br2, ctx2, pg2 = await boot_ch2(p, site, errs2)
        try:
            cdp = await ctx2.new_cdp_session(pg2)
            # Activate Masa route streets so active .fftm lantern poles render on c2_town
            await J(pg2, """(function(){
                var S = WORLD_API.saveX(), W = FFF_NGS_WORLD.W;
                S.dg = S.dg || {}; S.dg.c2 = S.dg.c2 || { on: 1, e: {}, f: {} };
                var e = S.dg.c2.e;
                e.arrive = 1; e.gymIn = 1; e.genji = 1; e.roam = 1; e.run_fac = 'dep';
                if (window.FFF_TURF && FFF_TURF.sync) FFF_TURF.sync();
            })()""")
            await pg2.wait_for_timeout(300)

            for mode in ('active', 'taken'):
                if mode == 'taken':
                    await J(pg2, """(function(){
                        if (window.FFF_TURFMAP && FFF_TURFMAP.capture) FFF_TURFMAP.capture('ud', 'dep');
                        if (window.FFF_TURF && FFF_TURF.sync) FFF_TURF.sync();
                    })()""")
                    await pg2.wait_for_timeout(200)
                await J(pg2, """(function(){
                    var W = FFF_NGS_WORLD.W;
                    W.dlg = false; W.cut = false; W.busy = false; W.scr = 0; W.fading = false; W.path = [];
                    W.ryo.x = 696; W.ryo.y = 3386;
                    camera(true);
                })()""")
                await pg2.wait_for_timeout(250)
                # The lantern overlay follows the camera on rendered frames. Wait until it is
                # on screen and stable before touching it, especially when rendering is slow.
                previous = None
                stable = 0
                for _ in range(50):
                    pos = await J(pg2, """(function(){
                        var el = document.querySelector('.fftm[data-turf="st:mr_ud"]');
                        if (!el) return null;
                        var r = el.getBoundingClientRect();
                        return [r.left + r.width/2, r.top + r.height/2];
                    })()""")
                    visible = isinstance(pos, list) and 0 <= pos[0] < 300 and 0 <= pos[1] < 844
                    if visible and previous and abs(pos[0] - previous[0]) <= 1 and abs(pos[1] - previous[1]) <= 1:
                        stable += 1
                        if stable >= 2:
                            break
                    else:
                        stable = 0
                    previous = pos if isinstance(pos, list) else None
                    await pg2.wait_for_timeout(100)
                rect = await J(pg2, """(function(){
                    var el = document.querySelector('.fftm[data-turf="st:mr_ud"]');
                    if (!el) return null;
                    var r = el.getBoundingClientRect();
                    var cs = getComputedStyle(el);
                    return { x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2), pe: cs.pointerEvents, cls: el.className };
                })()""")
                if not rect:
                    fails.append(f'live ch2 .fftm ({mode}): st:mr_ud lantern pole not found')
                    continue
                x0 = (await J(pg2, SNAP_JS))['ryo'][0]
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': rect['x'], 'y': rect['y'], 'id': 1}]})
                stk_seen = 0
                for n in range(1, 10):
                    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': rect['x'] + n * 10, 'y': rect['y'], 'id': 1}]})
                    await pg2.wait_for_timeout(45)
                    s = await J(pg2, SNAP_JS)
                    stk_seen = max(stk_seen, s['stk'])
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                await pg2.wait_for_timeout(120)
                end_s = await J(pg2, SNAP_JS)
                dx = (end_s['ryo'][0] - x0) if end_s['ryo'] else 0
                pe_ok = (mode != 'taken') or (rect['pe'] == 'none')
                if stk_seen == 2 and dx >= 15 and pe_ok and end_s['inside'] == 'c2_town' and not end_s['dlg']:
                    passes.append(f'live ch2 .fftm ({mode}): touch-drag over lantern engaged stick (stk=2), moved {dx}px, pe={rect["pe"]}')
                else:
                    fails.append(f'live ch2 .fftm ({mode}): stk={stk_seen} dx={dx} pe={rect["pe"]} end={end_s}')
        finally:
            await br2.close()
            srv2.shutdown()

        if errs1 or errs2:
            fails.append(f'live pageerrors: ch1={errs1[:3]} ch2={errs2[:3]}')
        else:
            passes.append('live pageerrors: 0 across Ch1 & Ch2')

    return passes, warns, fails


def main():
    ap = argparse.ArgumentParser(description='Control-lock & lantern-stick regression guardrail')
    ap.add_argument('--site', default=DEFAULT_SITE, help='Repo root containing index.html')
    ap.add_argument('--static', action='store_true', help='Run static checks only (skip Playwright)')
    args = ap.parse_args()

    passes, warns, fails = check_static(args.site)
    if not args.static:
        lp, lw, lf = asyncio.run(check_live(args.site))
        passes.extend(lp)
        warns.extend(lw)
        fails.extend(lf)

    for m in passes:
        print('PASS:', m)
    for m in warns:
        print('WARN:', m)
    for m in fails:
        print('FAIL:', m)
    print('CONTROL_LOCK_CHECK: %d PASS / %d WARN / %d FAIL' % (len(passes), len(warns), len(fails)))
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.exit(main())
