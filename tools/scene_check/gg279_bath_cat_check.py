#!/usr/bin/env python3
"""GGD-471 / GGD-473 Kitsune-no-Yu Bath Hall ginger tabby cat (Erik t2729u / t2730u).

Static:
  * the old background cat H.cat(g, 2200, 598) is gone; the live #gg471BathCat sprite module is present
  * the module never creates a talk bubble / tag / dialogue
  * window.FFF_BUILD and #ver unchanged vs origin/main.

Live (Playwright, 390x844 phone), dungeon Bath Hall and post-clear revisit Bath Hall:
  * cat present on the hot-bath corner ledge at the old anchor (2200, 598), visibleBathCatCount === 1, zero talk bubbles
  * tap him / press interact (E) near him -> purr (in-place ~1-1.5px vibration, purr sound), no #wdlg, Ryo does not move
  * walk into him from south / west / east / north-east -> startle then run right with cycling run frames
    (no_sprite_sliding), exits off-screen (visible === false, count === 0), stays gone while Ryo stays in the hall
  * leave the Bath Hall (walk to the changing room, or leave sento) and come back -> curled on his ledge again

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg279_bath_cat_check.py [--site DIR] [--static] [--capture-sheet PATH]
"""
import argparse
import asyncio
import io
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
RES = []
SHOTS = {}



def gg291_version_rule(src, base):
    """GG-291 review 7972960729: title .vtag, #ver and window.FFF_BUILD show the same version, and it is >= origin/main (never lower)."""
    import re as _re
    def _b(s):
        m = _re.search(r'window\.FFF_BUILD\s*=\s*["\']([^"\']+)', s or ''); return m.group(1) if m else None
    def _tag(s):
        m = _re.search(r'class="vtag"[^>]*>\s*([^<\s]+)\s*<', s or ''); return m.group(1) if m else None
    def _ver(s):
        m = _re.search(r"\$\('#ver'\)\.textContent\s*=\s*'([^']+)'", s or ''); return m.group(1) if m else None
    def _digits(v):
        return ''.join(ch for ch in (v or '') if ch.isdigit())
    def _tup(v):
        d = _digits(v)
        if len(d) == 3: return tuple(int(c) for c in d)
        if len(d) == 4: return (int(d[0]), int(d[1]), int(d[2:]))
        return tuple(int(c) for c in d) if d else None
    b, t, v = _b(src), _tag(src), _ver(src)
    same = bool(b and t and v) and _digits(b) == _digits(t) == _digits(v)
    mb = _b(base) if base else None
    ge = True if not mb else (bool(_tup(b)) and _tup(b) >= _tup(mb))
    return bool(same and ge), {"FFF_BUILD": b, "title_vtag": t, "ver": v, "main_FFF_BUILD": mb, "same": same, "notLowerThanMain": ge}


def rec(ok, name, detail=""):
    RES.append((bool(ok), name, str(detail)))
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:400] if detail != "" else ""), flush=True)


def git_show(site, path):
    try:
        return subprocess.run(['git', '-C', site, 'show', 'origin/main:' + path], capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return ''


def module_src(src):
    a = src.find('/* BATH_CAT_BEGIN */')
    b = src.find('/* BATH_CAT_END */')
    return src[a:b] if a >= 0 and b > a else ''


def static_checks(site):
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    mod = module_src(src)
    rec("H.cat(g, 2200, 598);" not in src, "static_old_background_cat_removed", "no baked H.cat(g, 2200, 598)")
    rec(bool(mod) and "gg471BathCat" in mod and "var HX = 2200, HY = 598;" in mod,
        "static_live_bath_cat_module_present", "BATH_CAT module, anchor (2200, 598)")
    # module sits inside the world wrapper IIFE (where W lives), not in a trailing top-level script
    end = src.find('/* BATH_CAT_END */')
    after = src[end:end + 200] if end >= 0 else ''
    rec(bool(mod) and re.search(r'/\* BATH_CAT_END \*/\s*\}\)\(this\);', after) is not None,
        "static_module_inside_world_iife", after[:80].replace('\n', ' | '))
    bad = [t for t in ['wtag talk', 'dialog(', 'tk([[', 'TAGS_IN[', 'spots.push', "createElement('button'"] if t in mod]
    rec(bool(mod) and not bad, "static_no_bubble_or_dialogue_for_cat", "forbidden tokens: %s" % bad)
    rec(bool(mod) and 'drawRun(g, S.frame % 4)' in mod and mod.count('else if (f === ') >= 2,
        "static_multiframe_run_cycle", "run poses cycle while moving (no_sprite_sliding)")
    base = git_show(site, 'index.html')
    if base:
        b_now = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', src)
        b_old = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', base)
        v_now = re.search(r'id="ver"[^>]*>[^<]*<', src)
        v_old = re.search(r'id="ver"[^>]*>[^<]*<', base)
        rec(gg291_version_rule(src, base)[0],
            "static_build_and_ver_unchanged", str(gg291_version_rule(src, base)[1]))
    else:
        rec(True, "static_build_and_ver_unchanged", "origin/main not available; skipped")


STATE = "JSON.stringify(FFF_BATH_CAT.state())"
COUNT = "FFF_BATH_CAT.visibleCount()"
DLG_ON = "(function(){ var d = document.getElementById('wdlg'); return !!(d && /(^| )on( |$)/.test(d.className)); })()"
BUBBLES = """(function(){ return [].slice.call(document.querySelectorAll('#wtags .wtag, .wtag')).filter(function(b){
  var q = b.getBoundingClientRect(); var cs = getComputedStyle(b); return q.width > 0 && q.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; }).length; })()"""


async def setup(pg, post):
    if post:
        await J_(pg, """(() => { var e = c2S().e; e.run_fac = 'arc'; e.seal_sento = 1; e.down_bat = 1; e.gg279PostGodaDone = 1;
          e.nq = e.nq || {}; e.nq.won = e.nq.won || {}; e.nq.won.nw = 1; e.nq.won.kissa = 1; e.nq.won.yards = 1; return 1; })()""")
    else:
        await J_(pg, """(() => { var e = c2S().e; e.run_fac = 'arc'; e.seal_sento = 0; e.down_bat = 0; e.baseOpen_bat = 1; e.guardGone_sento = 1; return 1; })()""")


async def J_(pg, c):
    v = await J(pg, c)
    if isinstance(v, str) and re.fullmatch(r'-?\d+', v):
        return int(v)
    return v


async def calm(pg):
    """setup only: the Bath Hall guards can spot Ryo while he lingers; end any battle they start so the cat checks stay about the cat"""
    from sclib import drain, INB
    for _ in range(3):
        if await J_(pg, "!!(W.dgFight || document.querySelector('#game.on'))"):
            await drain(pg)
            await pg.wait_for_timeout(800)
        else:
            break
    await J_(pg, "try { var d = document.getElementById('wdlg'); if (d) { d.className = ''; } W.dlg = false; } catch (e) {} 1")


async def leave_to_town(pg):
    await J_(pg, "c2Go('town'); 1")
    await pg.wait_for_timeout(2300)


async def enter_hall(pg, x=2060, y=700):
    await J_(pg, "c2Go('sento', [%d, %d, 3]); 1" % (x, y))
    await pg.wait_for_timeout(2600)
    await calm(pg)


async def cat_point(pg):
    r = (await J_(pg, STATE))['rect']
    # anchor (2200, 598) inside the canvas: BOX l=-60 t=-52 w=114 h=70
    return r[0] + (60.0 / 114.0) * r[2], r[1] + ((598 - 12 - 546) / 70.0) * r[3]


async def shot(pg):
    """review capture: drop transient guard PA banners (e.g. 'COUNTER UEDA ...') so the sheet shows the room itself"""
    await J_(pg, "[].slice.call(document.querySelectorAll('#gbPA, #jbPA, #wcomment')).forEach(function (e) { e.classList.remove('on', 'go', 'red'); }); 1")
    return await pg.screenshot(type='png')


async def flee_with_samples(pg, key, shots=None, tag=''):
    await pg.keyboard.down(key)
    log = []
    mid_shot = False
    for i in range(70):
        await pg.wait_for_timeout(60)
        s = await J_(pg, STATE)
        log.append(s)
        if shots is not None and not mid_shot and s['mode'] == 'run' and s['x'] > 2240:
            shots['4_mid_scurry' + tag] = await shot(pg)
            mid_shot = True
        if s['mode'] == 'gone':
            break
        if s['mode'] in ('rest', 'purr') and i > 45:
            break
    await pg.keyboard.up(key)
    await pg.wait_for_timeout(200)
    return log


def run_analysis(log):
    runs = [s for s in log if s['mode'] == 'run']
    frames = sorted(set(s['frame'] for s in runs))
    xs = [s['x'] for s in runs]
    mono = all(b >= a for a, b in zip(xs, xs[1:]))
    startled = any(s['mode'] == 'startle' for s in log)
    gone = bool(log) and log[-1]['mode'] == 'gone' and not log[-1]['visible']
    return {'startled': startled, 'frames': frames, 'mono': mono, 'gone': gone, 'n': len(runs),
            'dx': (xs[-1] - xs[0]) if xs else 0}


async def live_checks(site, capture):
    global J_
    sys.path.insert(0, HERE)
    from sclib import boot_ch2, J
    from playwright.async_api import async_playwright
    J_ = J
    errs = []
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch2(p, site, errs, dpr=2)
        try:
            vp = pg.viewport_size
            rec(vp and vp['width'] == 390 and vp['height'] == 844, "live_viewport_390x844", vp)
            await setup(pg, False)
            await enter_hall(pg)
            s = await J(pg, STATE)
            cnt = int(await J(pg, COUNT))
            bub = int(await J(pg, BUBBLES))
            rec(s['visible'] and s['mode'] == 'rest' and s['x'] == 2200 and s['y'] == 598 and cnt == 1,
                "live_cat_on_ledge_same_spot_visibleBathCatCount_1", {'state': s['mode'], 'x': s['x'], 'y': s['y'], 'count': cnt})
            rec(bub == 0 and s['bubblesNear'] == 0 and not await J(pg, DLG_ON), "live_zero_talk_bubbles_at_rest", {'bubbles': bub})
            SHOTS['2_in_room'] = await shot(pg)
            if capture:
                # Panel 1: Ryo side-by-side south-west of the cat so boots/shins and the curled tabby are both unoccluded
                await J(pg, "W.ryo.x = 2145; W.ryo.y = 640; W.ryo.dir = 2; place(W.ryo, 0); 1")
                await pg.wait_for_timeout(250)
                await calm(pg)
                SHOTS['1_closeup'] = await pg.screenshot(type='png', clip=await closeup_clip(pg))
                await J(pg, "W.ryo.x = 2060; W.ryo.y = 700; place(W.ryo, 0); 1")
                await pg.wait_for_timeout(200)

            await parameter_checks(pg)

            # --- tap him -> purr ---
            ryo0 = await J(pg, "JSON.stringify([W.ryo.x, W.ryo.y])")
            cx, cy = await cat_point(pg)
            # dense per-animation-frame sampling of the cat's drawn position (deterministic peak-to-peak)
            await J(pg, """(() => { window.__catSamples = []; var n = 0; function f() { var e = document.getElementById('gg471BathCat');
              if (e) window.__catSamples.push([parseFloat(e.style.left), parseFloat(e.style.top), e.dataset.state || '']);
              if (++n < 110) requestAnimationFrame(f); } requestAnimationFrame(f); return 1; })()""")
            await pg.touchscreen.tap(cx, cy)
            lefts, modes, tops = [], [], []
            purr_shot = False
            for i in range(9):
                await pg.wait_for_timeout(110)
                st = await J(pg, STATE)
                modes.append(st['mode']); lefts.append(st['styleLeft']); tops.append(st['styleTop'])
                if capture and not purr_shot and st['mode'] == 'purr' and i >= 2:
                    SHOTS['3_purr'] = await shot(pg); purr_shot = True
            await pg.wait_for_timeout(400)
            dense = await J(pg, "JSON.stringify(window.__catSamples || [])")
            purr_dense = [d for d in dense if d[2] == 'purr']
            amp = (max(d[0] for d in purr_dense) - min(d[0] for d in purr_dense)) if purr_dense else 0
            dense_n = len(purr_dense)
            if 'purr' in [d[2] for d in dense]:
                modes.append('purr')
            ryo1 = await J(pg, "JSON.stringify([W.ryo.x, W.ryo.y])")
            st = await J(pg, STATE)
            rec('purr' in modes and st['purrs'] >= 1 and st['x'] == 2200 and dense_n >= 20 and 1.5 <= amp <= 3.0,
                "live_tap_cat_purrs_in_place_with_vibration", {'modes': sorted(set(modes)), 'vibrationPx': round(amp, 2), 'rafPurrFrames': dense_n, 'purrs': st['purrs'], 'sounds': st['sounds']})
            rec(not await J(pg, DLG_ON) and ryo0 == ryo1 and int(await J(pg, BUBBLES)) == 0,
                "live_tap_purr_no_dialogue_no_bubble_ryo_unmoved", {'ryoBefore': ryo0, 'ryoAfter': ryo1})
            await pg.wait_for_timeout(1200)
            st = await J(pg, STATE)
            rec(st['mode'] == 'rest' and st['visible'] and st['styleLeft'] == 2140, "live_purr_ends_back_to_rest_same_spot", {'mode': st['mode'], 'left': st['styleLeft']})

            # --- E interact near him -> purr ---
            await J(pg, "W.ryo.x = 2200; W.ryo.y = 672; 1")
            await pg.wait_for_timeout(150)
            await pg.keyboard.press('e')
            await pg.wait_for_timeout(250)
            st = await J(pg, STATE)
            rec(st['mode'] == 'purr' and st['purrs'] >= 2 and not await J(pg, DLG_ON), "live_interact_key_near_cat_purrs", {'mode': st['mode'], 'purrs': st['purrs']})
            await pg.wait_for_timeout(1500)

            # --- bump from each reachable angle ---
            angles = [('south', (2200, 685), 'ArrowUp'), ('west', (2125, 640), 'ArrowRight'),
                      ('east', (2290, 640), 'ArrowLeft'), ('northeast', (2275, 560), 'ArrowLeft')]
            for name, start, key in angles:
                await leave_to_town(pg)
                await enter_hall(pg, *start)
                st = await J(pg, STATE)
                if not (st['visible'] and st['mode'] == 'rest'):
                    rec(False, "live_bump_%s_cat_reset_on_reentry" % name, st['mode'])
                    continue
                log = await flee_with_samples(pg, key, SHOTS if name == 'south' else None)
                a = run_analysis(log)
                rec(a['startled'] and a['gone'], "live_bump_%s_startles_and_flees_offscreen" % name, a)
                rec(len(a['frames']) >= 3 and a['mono'] and a['dx'] > 60, "live_bump_%s_run_frames_cycle_no_sprite_sliding" % name, a)
                if name == 'south':
                    await pg.wait_for_timeout(1200)
                    await calm(pg)
                    st = await J(pg, STATE)
                    cnt = int(await J(pg, COUNT))
                    rec(st['mode'] == 'gone' and not st['visible'] and cnt == 0, "live_fled_cat_stays_gone_while_in_hall_visibleBathCatCount_0", {'mode': st['mode'], 'count': cnt})
                    SHOTS['5_fled_empty_ledge'] = await shot(pg)
                    # walk to the changing room and back
                    await J(pg, "W.ryo.x = 1300; W.ryo.y = 1100; 1")
                    await pg.wait_for_timeout(900)
                    await J(pg, "W.ryo.x = 2060; W.ryo.y = 700; 1")
                    await pg.wait_for_timeout(900)
                    st = await J(pg, STATE)
                    cnt = int(await J(pg, COUNT))
                    rec(st['visible'] and st['mode'] == 'rest' and st['x'] == 2200 and st['y'] == 598 and cnt == 1,
                        "live_leave_bath_hall_and_return_cat_back_on_ledge", {'mode': st['mode'], 'x': st['x'], 'count': cnt})

            # --- leave sento entirely and return ---
            await calm(pg)
            await J(pg, "W.ryo.x = 2200; W.ryo.y = 630; 1")
            await pg.wait_for_timeout(1600)
            fled = (await J(pg, STATE))['mode']
            await leave_to_town(pg)
            gone_el = int(await J(pg, "document.querySelectorAll('#gg471BathCat').length"))
            await enter_hall(pg)
            st = await J(pg, STATE)
            cnt = int(await J(pg, COUNT))
            rec(fled == 'gone' and gone_el == 0 and st['visible'] and st['mode'] == 'rest' and cnt == 1,
                "live_leave_sento_and_reenter_cat_back_on_ledge", {'fled': fled, 'spriteAfterLeaving': gone_el, 'mode': st['mode'], 'count': cnt})

            # --- post-clear revisit Bath Hall ---
            await leave_to_town(pg)
            await setup(pg, True)
            await enter_hall(pg, 1840, 820)
            st = await J(pg, STATE)
            cnt = int(await J(pg, COUNT))
            n = int(await J(pg, "document.querySelectorAll('#gg471BathCat').length"))
            rec(st['visible'] and st['mode'] == 'rest' and st['x'] == 2200 and cnt == 1 and n == 1,
                "live_post_clear_revisit_bath_hall_cat_present_once", {'mode': st['mode'], 'count': cnt, 'elements': n})
            await calm(pg)
            await J(pg, "W.ryo.x = 2200; W.ryo.y = 630; 1")
            await pg.wait_for_timeout(1700)
            st = await J(pg, STATE)
            rec(st['mode'] == 'gone' and int(await J(pg, COUNT)) == 0, "live_post_clear_revisit_bump_flees", {'mode': st['mode']})
        finally:
            try:
                await br.close()
            except Exception:
                pass
            try:
                srv.shutdown()
            except Exception:
                pass
    real_errs = [e for e in errs if 'favicon' not in e]
    rec(len(real_errs) == 0, "live_zero_console_page_errors", real_errs[:5])
    if capture:
        make_sheet(capture)


async def closeup_clip(pg):
    r = (await J_(pg, STATE))['rect']
    rr = await J_(pg, "JSON.stringify((function(){ var q = W.ryo.el.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; })())")
    x0 = max(0, min(r[0], rr[0]) - 30)
    x1 = min(390, max(r[0] + r[2], rr[0] + rr[2]) + 30)
    y0 = max(0, min(r[1], rr[1]) - 24)
    y1 = min(844, max(r[1] + r[3], rr[1] + rr[3]) + 24)
    return {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}


SOLID = [2184, 585, 2217, 604]

CAT_BBOX = """(function(){ var c = document.getElementById('gg471BathCat'); if (!c) return null;
  var g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) { if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 < 0) return null; var r = c.getBoundingClientRect(), k = r.width / c.width;
  return [(x1 - x0 + 1) * k, (y1 - y0 + 1) * k]; })()"""

RYO_BOX = """(function(){ var q = W.ryo.el.getBoundingClientRect(); return [q.width, q.height]; })()"""

RYO_VIS = """(function(){ var e = W.ryo.el, cs = getComputedStyle(e), q = e.getBoundingClientRect();
  return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.99 && q.width > 0 && q.height > 0 && e.parentNode && e.parentNode.id === 'wisp'; })()"""


def _inside(x, y):
    return SOLID[0] < x < SOLID[2] and SOLID[1] < y < SOLID[3]


async def _walk_until_startle(pg, key, max_ms=4000):
    pts = []
    await pg.keyboard.down(key)
    t = 0
    startled_at = None
    while t < max_ms:
        await pg.wait_for_timeout(40)
        t += 40
        q = await J_(pg, "JSON.stringify([W.ryo.x, W.ryo.y, FFF_BATH_CAT.state().mode, FFF_BATH_CAT.state().z, FFF_BATH_CAT.state().ryoZ, FFF_BATH_CAT.state().footY, (" + RYO_VIS + ")])")
        pts.append(q)
        if q[2] not in ('rest', 'purr') and startled_at is None:
            startled_at = t
        if startled_at is not None and t - startled_at > 900:
            break
    await pg.keyboard.up(key)
    await pg.wait_for_timeout(150)
    return pts


async def parameter_checks(pg):
    # Permanent QA Parameter A (real-world scale) and Parameter B (solid collision & Y-depth occlusion).
    await leave_to_town(pg)
    await enter_hall(pg, 2145, 640)
    cb = await J_(pg, "JSON.stringify(%s)" % CAT_BBOX)
    rb = await J_(pg, "JSON.stringify(%s)" % RYO_BOX)
    st = await J_(pg, STATE)
    okA = bool(cb and rb) and st['mode'] == 'rest' and cb[1] <= 0.35 * rb[1] and cb[0] <= 0.75 * rb[0]
    rec(okA, "paramA_real_world_scale_cat_vs_ryo_390x844",
        {'catPx': cb and [round(v, 1) for v in cb], 'ryoPx': [round(v, 1) for v in rb],
         'heightRatio': cb and round(cb[1] / rb[1], 3), 'widthRatio': cb and round(cb[0] / rb[0], 3), 'scale': st.get('scale')})

    rec(st.get('parent') == 'wisp' and st.get('z') == 100 + round(st.get('footY') or -999) - 1,
        "paramB_cat_on_wisp_layer_y_sorted_zindex", {'parent': st.get('parent'), 'z': st.get('z'), 'footY': st.get('footY')})

    approaches = [('south', (2200, 690), 'ArrowUp'), ('west', (2125, 640), 'ArrowRight'),
                  ('east', (2290, 640), 'ArrowLeft'), ('northeast', (2275, 560), 'ArrowLeft')]
    for name, start, key in approaches:
        await leave_to_town(pg)
        await enter_hall(pg, *start)
        await calm(pg)
        pts = await _walk_until_startle(pg, key)
        present = [q for q in pts if q[2] != 'gone']
        inside = [q for q in present if _inside(q[0], q[1])]
        startled = any(q[2] in ('startle', 'run', 'gone') for q in pts)
        end = present[-1] if present else None
        rec(bool(present) and not inside and startled, "paramB_solid_collision_%s_ryo_feet_stay_outside_cat_footprint" % name,
            {'insideFrames': len(inside), 'startled': startled, 'lastBeforeGone': end and [round(end[0], 1), round(end[1], 1), end[2]], 'solid': SOLID})
        settled = [q for q in present if q[2] in ('rest', 'purr', 'startle')]
        if settled:
            end = settled[-1]
        if name in ('south', 'northeast') and end:
            ry, cz, rz, fy = end[1], end[3], end[4], end[5]
            if name == 'south':
                order = ry > fy and rz > cz
            else:
                order = ry < fy and cz > rz
            vis = all(bool(q[6]) for q in present)
            rec(order and vis, "paramB_y_depth_%s_%s" % (name, 'ryo_in_front' if name == 'south' else 'cat_in_front'),
                {'ryoY': round(ry, 1), 'catFootY': fy, 'ryoZ': rz, 'catZ': cz, 'ryoFullyVisible': vis})

    await leave_to_town(pg)
    await enter_hall(pg, 2060, 700)
    await J_(pg, "W.cut = true; W.ryo.x = 2200; W.ryo.y = 595; 1")
    await pg.wait_for_timeout(250)
    rp = await J_(pg, "JSON.stringify([W.ryo.x, W.ryo.y])")
    await J_(pg, "W.cut = false; 1")
    rec(not _inside(rp[0], rp[1]), "paramB_feet_placed_inside_footprint_pushed_out", rp)

    await leave_to_town(pg)
    await enter_hall(pg, 2060, 700)
    st2 = await J_(pg, STATE)
    rec(st2['mode'] == 'rest' and st2.get('solid') == SOLID, "paramB_solid_footprint_active_again_after_reentry", {'mode': st2['mode'], 'solid': st2.get('solid')})



def make_sheet(path):
    from PIL import Image, ImageDraw
    panels = [('1_closeup', '1. Close-up: Ryo side-by-side with the 0.5x house-cat tabby (scale + Y-depth)'),
              ('2_in_room', '2. Bath Hall 390x844: house-cat scale, no chat bubble'),
              ('3_purr', '3. Tap / interact: purring in place'),
              ('4_mid_scurry', '4. Bumped: mid-scurry running right at house-cat scale'),
              ('5_fled_empty_ledge', '5. Fled: empty ledge (returns on re-entry)')]
    ims = []
    for k, lab in panels:
        if k in SHOTS:
            ims.append((Image.open(io.BytesIO(SHOTS[k])).convert('RGB'), lab, k))
    if not ims:
        return
    H = 844
    scaled = []
    for im, lab, k in ims:
        w = int(im.width * H / im.height)
        scaled.append((im.resize((w, H), Image.LANCZOS), lab))
    pad, top = 16, 40
    W = sum(s[0].width for s in scaled) + pad * (len(scaled) + 1)
    sheet = Image.new('RGB', (W, H + top + pad), (24, 20, 28))
    d = ImageDraw.Draw(sheet)
    x = pad
    for im, lab in scaled:
        sheet.paste(im, (x, top))
        d.text((x + 4, 14), lab, fill=(240, 230, 210))
        x += im.width + pad
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    sheet.save(path)
    print("review sheet:", path, sheet.size, flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--capture-sheet', default='')
    args = ap.parse_args()
    static_checks(args.site)
    if not args.static:
        asyncio.run(live_checks(args.site, args.capture_sheet))
    pas = sum(1 for ok, _, _ in RES if ok)
    fail = sum(1 for ok, _, _ in RES if not ok)
    print("GG-279 BATH CAT CHECK: %d PASS / 0 WARN / %d FAIL" % (pas, fail), flush=True)
    sys.exit(0 if fail == 0 else 1)


if __name__ == '__main__':
    main()
