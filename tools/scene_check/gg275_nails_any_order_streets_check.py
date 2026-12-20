#!/workspace/pwenv/bin/python3
"""GG-275 Guardrail: Nails' Stage 1 any-order Masa streets + Nails' dynamic in-street 2nd-street check-in.

Static
  * GG-275 hooks are scoped to Nails' route (run_fac === 'arc' / nailsRun() / tkOn()); the any-order branch in advance() is nailsRun()-gated.
  * No "Nails’s" typo in the GG-275 copy; index.html version tag unchanged vs origin/main.
  * Four hand-checked lanes (bridge, minato, quay, approach) exist in the GG-275 module.
Live
  * Flip's any-order send-off after Nails' first briefing lists all four Masa streets and says any order.
  * Map pins for all 4 Masa streets and the Journal "STREETS TO TAKE · X / 4 · ANY ORDER" card.
  * Each street as the 2nd cleared (qy->br, ap->mi, br->qy, mi->ap) + full run ap->qy->br->mi:
    1/4 no check-in, 2/4 Nails' check-in once (not again on reload, 3/4, 4/4), 4/4 Flip's pre-base briefing g355('masa'),
    Masa's Base unlocked, controls free in town (tap-to-move).
  * Movement ticks: no sprite sliding, lanes collision-free, staging only at 100% black, Nails removed only fully past the bottom edge,
    Punk cast hidden, no stray bubbles, 0 console/page errors.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg275_nails_any_order_streets_check.py [--site DIR] [--static-only] [--capture-sheet PATH]
"""
import argparse
import asyncio
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import boot_ch2, J, skipall, HUSH  # noqa: E402

RES = []
SHOTS = {}


def rec(ok, name, detail=""):
    RES.append((bool(ok), name, str(detail)))
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:400] if detail != "" else ""), flush=True)


BASE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_arrive','cq2_locks'].forEach(function(q){S.q[q]=9});S.qa='';e.n13='done';e.n13corner=1;e.tk=e.tk||{};e.tk.reg=1;e.tk.b0=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;delete e.turfmap;e.ws={st:'done'};S.q.cq2_s2_waga=9;
 ['br','mi','qy','ap'].forEach(function(k){delete e.tk['w_'+k]});['bridge','minato','quay','approach'].forEach(function(k){delete e['ms_'+k]});delete e.msAlert;delete e.tk.gg275ci;delete e.tk.gg275ciAt;
 S.q.cq2_tk_dep=0;e.tk.dep='br';save();try{c2QSync()}catch(x){};return 1})()"""
ROOM = {'bridge': 'msbridge', 'minato': 'msminato', 'quay': 'msquay', 'approach': 'msapproach'}
TKID = {'bridge': 'br', 'minato': 'mi', 'quay': 'qy', 'approach': 'ap'}
GG_STAND = {'bridge': 1462, 'minato': 1472, 'quay': 1752, 'approach': 1584}
HEIGHT = {'bridge': 1500, 'minato': 1800, 'quay': 1800, 'approach': 1800}
CLICK = "() => { const d = document.getElementById('wdlg'); if (d && d.classList.contains('on')) { (d.querySelector('.dbox, .dlg') || d).click(); return 1 } return 0 }"
DLG = "(function(){var d=document.querySelector('#wdlg.on'); return d ? d.innerText.replace(/\\s+/g,' ') : ''})()"

SAMPLER = r"""(function(){ if (window.__gg275) return 1; window.__gg275 = [];
 var lastRyo = null, lastAoi = null;
 function tick(){ try { var G = FFF_MS.gg275; var f = document.getElementById('gg275black'); var op = f ? +getComputedStyle(f).opacity : 0;
   var el = document.querySelector('.gg275nails'); var r = W.ryo, a = W.aoi;
   var pk = [...document.querySelectorAll('.wsp.wsnpc')].filter(function(e){return e.dataset.who==='c2_punk'}).map(function(e){return getComputedStyle(e).visibility});
   var s = {t: Math.round(performance.now()), room: c2Room(), op: +op.toFixed(3), run: G ? G.running : 0,
     ryo: r ? [r.x, r.y] : null, aoi: a ? [a.x, a.y] : null, pk: pk.join(','), bub: document.querySelectorAll('.wbub2').length};
   if (el && el._s) { var b = el.getBoundingClientRect(); s.n = {x: el._s.x, y: el._s.y, k: el._s.k, bg: el.style.backgroundPosition, bgi: el.dataset.bw || '', top: b.top, bot: b.bottom}; }
   window.__gg275.push(s);
 } catch(e) { window.__gg275err = String(e); } requestAnimationFrame(tick); } requestAnimationFrame(tick); return 1; })()"""

STATE = """JSON.stringify({room:c2Room(), cnt:FFF_MS.gg275.count(), ci:c2S().e.tk.gg275ci||0, at:c2S().e.tk.gg275ciAt||'', run:FFF_MS.gg275.running,
 dep:c2S().e.tk.dep, q:c2S().q.cq2_tk_dep, w:['br','mi','qy','ap'].map(function(k){return c2S().e.tk['w_'+k]?1:0}),
 cut:!!W.cut, busy:W.c2busy||0, g355:!!document.getElementById('g355'), g5on:FFF_G355.on||0, g5key:FFF_G355.key||'', g5ph:FFF_G355.ph||'', g5done:FFF_G355.done('masa'),
 base:[c2S().e.baseOpen_dep||0, c2S().e.guardGone_depot||0], pend:FFF_G355.pend(), stageOp:FFF_MS.gg275.stageOp, rk:W.ryo&&W.ryo.k})"""

LANECHK = r"""(function(){ var out = {}; var G = FFF_MS.gg275; MS = FFF_MS;
 FFF_MS.list.forEach(function(D){ var L = G.lane[D.id]; var pl = G.lanePlan(D.id); var st = D.street; var hw = pl ? pl.hw : 30; var bad = 0, n = 0;
  if (pl) { var P = [pl.off].concat(pl.path); for (var i=1;i<P.length;i++){ var a=P[i-1], b=P[i]; var m=Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/2)||1; for (var j=0;j<=m;j++){ var x=a[0]+(b[0]-a[0])*j/m, y=a[1]+(b[1]-a[1])*j/m; n++; if (y <= st.h - 2 && !G.free(D, x, y, hw)) bad++; } } }
  var WS = FFF_MS.streets[D.id];
  out[D.id] = {plan: !!pl, bad: bad, samples: n, ryoStand: WS.standable(L.ryo[0], L.ryo[1]), aoiStand: WS.standable(L.aoi[0], L.aoi[1]), off: pl && pl.off, h: st.h}; });
 return JSON.stringify(out); })()"""


def static_checks(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    rec("GG-275: Nails' dynamic 2nd-street check-in" in src, "static.module_present")
    rec("nailsRun() && root.FFF_MS && FFF_MS.live)) { try { flipCheckIn" in src,
        "static.flip_town_checkin_skipped_only_on_nails_route")
    m = re.search(r"if \(qOn\(QD\) && nailsRun\(\)\) \{ /\* GG-275", src)
    rec(bool(m), "static.advance_any_order_gated_by_nailsRun")
    rec("function ggArc() { try { return E().run_fac === 'arc'; } catch (e) { return false; } }" in src and "if (!ggArc()) return false;" in src,
        "static.checkin_gated_by_run_fac_arc")
    rec("if (!tkOn()) return false; var t = tkT(); if (t['w_' + id]) return false; /* GG-275" in src, "static.tkActive_any_order_gated_by_tkOn")
    rec("Nails’s" not in src and "Nails\u2019s" not in src, "static.no_nails_double_s_typo")
    for sid in ROOM:
        rec(re.search(r"\b" + sid + r": \{ ryo: \[", src) is not None, "static.lane_defined." + sid)
    rec("ggBlackOp() < 0.999" in src, "static.staging_waits_for_full_black")
    rec("if (MS.gg275 && MS.gg275.running) { later(500, wd); return; }" in src, "static.watchdog_held_while_checkin_runs")
    try:
        base = subprocess.run(["git", "-C", site, "show", "origin/main:index.html"], capture_output=True, text=True).stdout
        tv = lambda s: re.findall(r"<title>[^<]*</title>", s)[:1] + re.findall(r"\?v=[A-Za-z0-9_.]+", s)[:0]
        rec(tv(base) == tv(src), "static.title_untouched", tv(src))
        vb = re.findall('window\\.FFF_BUILD\\s*=\\s*[\'\\"]([^\'\\"]+)[\'\\"]', base)
        vs = re.findall('window\\.FFF_BUILD\\s*=\\s*[\'\\"]([^\'\\"]+)[\'\\"]', src)
        rec(bool(vb) and vb == vs and vs[0] == "v672", "static.version_tag_untouched", json.dumps({"origin_main": vb, "worktree": vs}))
    except Exception as e:
        rec(False, "static.version_tag_untouched", e)
    fo = re.search(r"var FLIPOUT = \[(.*?)\];", src, re.S)
    txt = fo.group(1) if fo else ""
    rec(all(n in txt for n in ["East Canal Bridge", "Minato-s\\u014d Street", "South Quay", "Depot Approach"]) and "any order" in txt,
        "static.flip_sendoff_lists_four_streets_any_order")


async def dlg_text(pg):
    return await J(pg, DLG)


async def click_dlg(pg):
    await pg.evaluate(CLICK)


async def shot(pg, key):
    SHOTS[key] = await pg.screenshot()


async def setup_stage1(pg):
    await J(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await J(pg, HUSH)
    await J(pg, BASE); await pg.wait_for_timeout(2500); await skipall(pg, 5); await J(pg, HUSH)


async def enter_street(pg, sid):
    await J(pg, "c2Go('%s', [300, %d, 3]);1" % (ROOM[sid], 1440 if sid == 'bridge' else 1750))
    await pg.wait_for_timeout(2500)
    for i in range(10):
        await J(pg, "(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /^(Next|OK|Continue)/.test((x.textContent||'').trim())&&x.offsetParent!==null})[0];if(b)b.click();return 1})()")
        await pg.wait_for_timeout(300)
    await J(pg, HUSH)


async def clear_street(pg, sid, tag, shots=False, observe_brief=False):
    await enter_street(pg, sid)
    room = await J(pg, "c2Room()")
    await J(pg, "window.__gg275 = []; 1")
    await J(pg, "FFF_MS.streets['%s'].finale()" % sid)
    t = 0
    seen_ci = False
    shot_ci = shot_talk = shot_out = False
    talked = False
    lines = []
    while t < 80000:
        await pg.wait_for_timeout(400); t += 400
        st = await J(pg, STATE)
        if st['run']:
            seen_ci = True
            if shots and not shot_ci and t > 0:
                n = await J(pg, "(function(){var e=document.querySelector('.gg275nails'); if(!e||!e._s) return null; var f=document.getElementById('gg275black'); var b=e.getBoundingClientRect(); return [e._s.y, f?+getComputedStyle(f).opacity:0, b.top, b.bottom, innerHeight, getComputedStyle(e).visibility]})()")
                # walk-in: Nails mostly on screen (>= 40 px of him above the bottom edge) before the talk starts
                if n and n[1] < 0.05 and not lines and n[2] > 120 and n[2] < n[4] - 40 and n[5] != 'hidden':
                    await shot(pg, "ci_walk_" + sid); shot_ci = True
        d = await dlg_text(pg)
        if st['run'] and lines and not d:
            talked = True
        if shots and talked and st['run'] and not shot_out and not d:
            n = await J(pg, "(function(){var e=document.querySelector('.gg275nails'); if(!e||!e._s) return null; var b=e.getBoundingClientRect(); return [e._s.y, b.top, innerHeight]})()")
            vis = await J(pg, "(function(){var e=document.querySelector('.gg275nails'); if(!e||!e._s) return null; var b=e.getBoundingClientRect(); return [b.top, b.bottom, innerHeight, e._s.y]})()")
            if vis and vis[1] > 150 and vis[0] < vis[2] - 60 and vis[3] > GG_STAND[sid] + 20:
                await shot(pg, "ci_walkout_" + sid); shot_out = True
        if d and st['run']:
            if d not in lines:
                lines.append(d)
            if shots and not shot_talk and 'two of Masa' in d:
                await pg.wait_for_timeout(300)
                await shot(pg, "ci_talk_" + sid); shot_talk = True
        if st['room'] == 'town' and t > 3000 and not st['run']:
            break
        if d and t % 1200 < 400:
            await click_dlg(pg)
    samples = await pg.evaluate("() => window.__gg275 || []")
    brief = {"seen": False, "shot": False, "key": ""}
    town = []
    # back in town the normal post-street sequence plays (Map paint, town reaction dialogue, Map paint) before the street
    # wins (w_*) and quest step are recorded; wait (up to ~32 s) until town is idle, clicking through the dialogue / Map paint
    idle = 0
    waited = 0
    limit = 32000
    while waited < limit:
        await pg.wait_for_timeout(500); waited += 500
        st = await J(pg, STATE)
        town.append(st)
        d = await dlg_text(pg)
        g5 = bool(st['g355'] or st['g5on'])
        if observe_brief and g5 and (st.get('g5key') in ('masa', '') or st['g355']):
            brief["seen"] = True; brief["key"] = st.get('g5key') or brief["key"]
            if shots and not brief["shot"]:
                for q in range(12):
                    await pg.wait_for_timeout(500)
                    if len(await dlg_text(pg)) > 12:
                        break
                await pg.wait_for_timeout(1800)
                await shot(pg, "g355"); brief["shot"] = True
        if d and not st['g355']:
            await click_dlg(pg)
        if observe_brief and st['g355'] and waited % 1500 < 500:
            await pg.touchscreen.tap(195, 420)
        if st['room'] == 'town' and not st['cut'] and not st['busy'] and not d and not g5 and not st['run']:
            idle += 1
        else:
            idle = 0
        if idle >= 3 and waited >= (9000 if observe_brief else 3000):
            break
    await pg.wait_for_timeout(800)
    st = await J(pg, STATE)
    st['brief_seen'] = brief["seen"]
    return {"room_in": room, "seen_ci": seen_ci, "lines": lines, "samples": samples, "end": st, "brief": brief}


def analyze(sid, samples):
    H = HEIGHT[sid]
    segs, cur = [], []
    for s in samples:
        if s.get('n'):
            cur.append(s)
        elif cur:
            segs.append(cur); cur = []
    if cur:
        segs.append(cur)
    out = {"appearances": len(segs), "slides": 0, "moving": 0, "despawn_ok": True, "stage_ops": [], "pk_visible": 0, "bub": 0, "k": None, "relocs": []}
    # relocation: Ryo position jumps while on the street
    # relocation = Ryo or Aoi jumping > 30 px while Nails' check-in runs or its black overlay is up
    # (the finale's own step-up before the check-in starts belongs to the street finale, not GG-275 staging)
    prev = None
    pa = None
    for s in samples:
        if s['room'] != ROOM[sid] or not s.get('ryo'):
            prev = None; pa = None; continue
        inwin = bool(prev) and bool(s.get('run') or prev.get('run') or s['op'] > 0 or prev['op'] > 0)
        if inwin:
            if math.hypot(s['ryo'][0] - prev['ryo'][0], s['ryo'][1] - prev['ryo'][1]) > 30:
                out["relocs"].append(round(min(s['op'], prev['op']), 3))
            if s.get('aoi') and pa and math.hypot(s['aoi'][0] - pa[0], s['aoi'][1] - pa[1]) > 30:
                out["relocs"].append(round(min(s['op'], prev['op']), 3))
        prev = s
        pa = s.get('aoi')
    for seg in segs:
        for i in range(1, len(seg)):
            a, b = seg[i-1]['n'], seg[i]['n']
            if math.hypot(b['x'] - a['x'], b['y'] - a['y']) > 0.5:
                out["moving"] += 1
        for a in range(len(seg)):
            dist, bgs = 0, {seg[a]['n']['bg']}
            for b in range(a + 1, len(seg)):
                if seg[b]['t'] - seg[a]['t'] > 400:
                    break
                dist += math.hypot(seg[b]['n']['x'] - seg[b-1]['n']['x'], seg[b]['n']['y'] - seg[b-1]['n']['y']); bgs.add(seg[b]['n']['bg'])
                if dist > 14 and len(bgs) < 2:
                    out["slides"] += 1
        last = seg[-1]['n']
        if not (last['y'] - 86 * last['k'] > H):
            out["despawn_ok"] = False
        out["k"] = seg[0]['n']['k']
        for s in seg:
            if s['run'] and s['op'] < 0.05:
                if 'visible' in s['pk']:
                    out["pk_visible"] += 1
                out["bub"] = max(out["bub"], s['bub'])
    return out


async def controls_free(pg):
    st = await J(pg, STATE)
    before = await J(pg, "[W.ryo.x, W.ryo.y]")
    moved = 0
    for dx, dy in [(70, 0), (-70, 0), (0, 70), (0, -70)]:
        await J(pg, "(function(){var r=W.ryo; W.path=[]; return 1})()")
        tgt = await J(pg, "(function(){var r=W.ryo; return [r.x + %d, r.y + %d]})()" % (dx, dy))
        # tap-to-move: tap on the world at an offset from screen centre
        box = await pg.evaluate("() => { const w = document.getElementById('world'); const b = w.getBoundingClientRect(); return [b.left + b.width/2, b.top + b.height*0.55] }")
        await pg.touchscreen.tap(box[0] + dx * 0.6, box[1] + dy * 0.6)
        await pg.wait_for_timeout(1400)
        after = await J(pg, "[W.ryo.x, W.ryo.y]")
        moved = max(moved, math.hypot(after[0] - before[0], after[1] - before[1]))
        before = after
        if moved > 12:
            break
    return st, moved


async def town_idle(pg, limit=25000):
    """wait until town is idle (no cut / c2busy / dialogue), clicking through normal town dialogue"""
    waited, idle = 0, 0
    while waited < limit:
        await pg.wait_for_timeout(500); waited += 500
        st = await J(pg, STATE)
        d = await dlg_text(pg)
        if d and not st['g355']:
            await click_dlg(pg)
        if st['room'] == 'town' and not st['cut'] and not st['busy'] and not d and not st['g355'] and not st['g5on']:
            idle += 1
        else:
            idle = 0
        if idle >= 3:
            break
    return await J(pg, STATE)


async def reload_continue(pg):
    await pg.reload(timeout=180000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(1500)
    try:
        await pg.wait_for_selector('#btnStory', state='visible', timeout=60000)
    except Exception:
        pass
    how = 'none'
    TITLE_ON = "() => { const t = document.getElementById('title'); return !!(t && t.classList.contains('on')) }"
    try:
        await pg.tap('#btnStory', timeout=10000); how = '#btnStory:tap'
    except Exception as e:
        how = 'tap-err:' + str(e)[:60]
    await pg.wait_for_timeout(1500)
    if await pg.evaluate(TITLE_ON):
        try:
            await pg.click('#btnStory', timeout=10000); how += '+click'
        except Exception as e:
            how += '+click-err'
        await pg.wait_for_timeout(1500)
    if await pg.evaluate(TITLE_ON):
        # synthetic pointer taps do not reach the title's Continue handler in this harness; fire the button's own click
        await pg.evaluate("() => document.getElementById('btnStory').click()"); how += '+domclick'
    for i in range(30):
        await pg.wait_for_timeout(500)
        try:
            if await J(pg, "(function(){try{return c2Room()}catch(e){return ''}})()") == 'town':
                break
        except Exception:
            pass
    await pg.wait_for_timeout(1500)
    return how


async def live(site, capture):
    from playwright.async_api import async_playwright
    errs = []
    async with async_playwright() as p:
        # ---------- Flip's send-off, Map pins, Journal ----------
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        await J(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await J(pg, HUSH)
        # Flip's send-off: the first briefing must still be due, so cq2_s2_waga / b0 / flipOut stay unset
        pre = BASE.replace("e.tk.b0=1;", "delete e.tk.b0; delete e.tk.flipOut;").replace("S.q.cq2_s2_waga=9;", "delete S.q.cq2_s2_waga;")
        await J(pg, pre)
        await J(pg, "c2Go('arcade');1"); await pg.wait_for_timeout(2500)
        r = await J(pg, "(function(){try{return FFF_TKQ.briefNow()}catch(e){return String(e)}})()")
        flip_lines = []
        left_arcade = False
        for i in range(120):
            await pg.wait_for_timeout(700)
            room = await J(pg, "c2Room()")
            d = await dlg_text(pg)
            if d and d not in flip_lines:
                flip_lines.append(d)
            if room != 'arcade':
                left_arcade = True
                break
            if d:
                await click_dlg(pg)
        # outside the arcade Flip's send-off (flipSend) starts ~6 s after the exit
        flip2 = ''
        for i in range(60):
            await pg.wait_for_timeout(700)
            room = await J(pg, "c2Room()")
            if room == 'town':
                left_arcade = True
            d = await dlg_text(pg)
            if d and d not in flip_lines:
                flip_lines.append(d)
            if 'any order you like' in d.lower():
                flip2 = d
                if capture:
                    await pg.wait_for_timeout(1600)
                    d2 = await dlg_text(pg)
                    if d2 and d2 not in flip_lines:
                        flip_lines.append(d2)
                    await shot(pg, 'flip_brief')
                break
            if d:
                await click_dlg(pg)
        allt = " | ".join(flip_lines)
        rec(r is True and left_arcade and bool(flip2) and all(n in allt for n in ["East Canal Bridge", "Minato-s", "South Quay", "Depot Approach"]) and "any order" in allt.lower(),
            "live.flip_any_order_briefing", "briefNow=%s left=%s flip2=%s lines=%s" % (r, left_arcade, flip2[:120], allt[:500]))
        if capture and 'flip_brief' not in SHOTS:
            await shot(pg, 'flip_brief')
        for i in range(8):
            if await dlg_text(pg):
                await click_dlg(pg)
            await pg.wait_for_timeout(500)
        await J(pg, HUSH)
        if await J(pg, "c2Room()") != 'town':
            await J(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500)
        await J(pg, BASE); await pg.wait_for_timeout(2000); await J(pg, HUSH)
        tg = await J(pg, "FFF_TKTGT.targets().map(function(t){return t.id+(t.done?':done':'')})")
        rec(sorted(tg) == ['approach', 'bridge', 'minato', 'quay'], "live.all_four_streets_targeted_at_start", tg)
        await J(pg, "W.busy=false; W.phFrom='hud'; W.phBack='home'; pause('map');1"); await pg.wait_for_timeout(1800)
        pins = await J(pg, "[...document.querySelectorAll('#wpause .tktgt')].map(function(e){return e.dataset.tk})")
        rec(sorted(pins) == ['approach', 'bridge', 'minato', 'quay'], "live.map_pins_all_four_masa_streets", pins)
        if capture:
            await shot(pg, 'map')
        await J(pg, "try{phClose()}catch(e){};1"); await pg.wait_for_timeout(800); await J(pg, HUSH)
        await J(pg, "phShell('journal');1"); await pg.wait_for_timeout(1500)
        jt = await J(pg, "(document.getElementById('wpause')||document.body).innerText.replace(/\\s+/g,' ')")
        rec(re.search(r"streets to take\s*·\s*0\s*/\s*4\s*·\s*any order", jt, re.I) is not None, "live.journal_card_any_order", jt[:300])
        if capture:
            await shot(pg, 'journal')
        await J(pg, "try{phClose()}catch(e){};1"); await pg.wait_for_timeout(600)
        lanes = await J(pg, "(function(){var MS=FFF_MS; return 1})()")
        await b.close()

        # ---------- lane geometry on each street ----------
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        await setup_stage1(pg)
        lane_res = {}
        for sid in ROOM:
            await enter_street(pg, sid)
            lane_res[sid] = await J(pg, LANECHK.replace("MS = FFF_MS;\n", ""))
            await J(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1200); await J(pg, HUSH)
        for sid in ROOM:
            L = lane_res[sid][sid] if isinstance(lane_res[sid], dict) else {}
            rec(L.get('plan') and L.get('bad') == 0 and L.get('ryoStand') and L.get('aoiStand'), "live.lane_collision_free." + sid, L)
        await b.close()

        # ---------- orders ----------
        orders = [(['quay', 'bridge'], False), (['approach', 'minato'], False), (['bridge', 'quay'], False),
                  (['minato', 'approach'], True), (['approach', 'quay', 'bridge', 'minato'], False)]
        for order, do_reload in orders:
            srv, b, ctx, pg = await boot_ch2(p, site, errs)
            e0 = len(errs)
            await setup_stage1(pg)
            await J(pg, SAMPLER)
            tag = "_".join(order)
            ci_streets = []
            for i, sid in enumerate(order):
                last = i == len(order) - 1 and len(order) == 4
                res = await clear_street(pg, sid, tag, shots=capture, observe_brief=last)
                n = i + 1
                end = res['end']
                if res['seen_ci']:
                    ci_streets.append(sid)
                if n == 1:
                    rec(not res['seen_ci'] and not end['ci'], "%s.street1_no_checkin" % tag, end)
                if n == 2:
                    rec(res['seen_ci'] and end['ci'] == 1 and end['at'] == TKID[sid], "%s.street2_checkin_on_%s" % (tag, sid), {"at": end['at'], "lines": res['lines']})
                    an = analyze(sid, res['samples'])
                    rec(an["appearances"] == 1, "%s.checkin_nails_appears_once" % tag, an["appearances"])
                    rec(an["slides"] == 0 and an["moving"] > 20, "%s.no_sprite_sliding" % tag, {"slides": an["slides"], "moving": an["moving"]})
                    rec(an["despawn_ok"], "%s.nails_removed_only_past_bottom_edge" % tag)
                    rec(an["relocs"] and all(o >= 0.999 for o in an["relocs"]), "%s.relocation_only_at_full_black" % tag, an["relocs"])
                    rec(end.get('stageOp') is not None and end['stageOp'] >= 0.999, "%s.staging_opacity_full_black" % tag, end.get('stageOp'))
                    rec(an["pk_visible"] == 0, "%s.punk_cast_hidden_during_checkin" % tag, an["pk_visible"])
                    rec(an["bub"] == 0, "%s.no_stray_bubbles" % tag, an["bub"])
                    k_expect = {'bridge': 0.819, 'minato': 0.936, 'quay': 0.819, 'approach': 0.8775}[sid]
                    rec(an["k"] is not None and abs(an["k"] - k_expect) < 0.01, "%s.nails_scale_matches_street" % tag, an["k"])
                    joined = " ".join(res['lines'])
                    rec("two of Masa" in joined or len(res['lines']) >= 1, "%s.checkin_dialogue_played" % tag, joined[:300])
                    st, moved = await controls_free(pg)
                    rec(st['room'] == 'town' and not st['cut'] and not st['busy'] and moved > 12, "%s.controls_unlock_in_town_after_checkin" % tag, {"moved": round(moved, 1), "cut": st['cut'], "busy": st['busy']})
                    if do_reload:
                        how = await reload_continue(pg)
                        rl = await J(pg, "(function(){try{return {room: c2Room(), ci: c2S().e.tk.gg275ci||0, at: c2S().e.tk.gg275ciAt||'', run: FFF_MS.gg275.running, nails: document.querySelectorAll('.gg275nails').length}}catch(e){return {err: String(e)}}})()")
                        ci = rl.get('ci')
                        rec(rl.get('room') == 'town' and ci == 1 and not rl.get('run') and rl.get('nails') == 0, "%s.reload_keeps_checkin_flag" % tag, {"how": how, "state": rl})
                        for k in range(12):
                            await pg.wait_for_timeout(500)
                            if await dlg_text(pg):
                                await click_dlg(pg)
                        rl2 = await J(pg, "(function(){try{return {ci: c2S().e.tk.gg275ci||0, run: FFF_MS.gg275.running, nails: document.querySelectorAll('.gg275nails').length}}catch(e){return {err: String(e)}}})()")
                        rec(rl2.get('ci') == 1 and not rl2.get('run') and rl2.get('nails') == 0, "%s.reload_checkin_does_not_repeat" % tag, rl2)
                        await town_idle(pg)
                        await J(pg, SAMPLER)
                if n == 3:
                    rec(not res['seen_ci'] and end['at'] == TKID[order[1]], "%s.street3_no_repeat" % tag, end['at'])
                if n == 4:
                    rec(not res['seen_ci'], "%s.street4_no_repeat" % tag)
                    seen_brief = res['brief']['seen']
                    rec(seen_brief and res['brief'].get('key', 'masa') in ('masa', '') or (end['g5on'] and end.get('g5key') == 'masa') or end['g355'],
                        "%s.street4_g355_masa_briefing" % tag, {"seen": seen_brief, "key": res['brief'].get('key'), "done": end['g5done'], "ph": end['g5ph']})
                    rec(end['dep'] == 'done' and end['q'] == 9 and end['base'] == [1, 1], "%s.street4_unlocks_masa_base" % tag, end)
                    st, moved = await controls_free(pg)
                    rec(st['room'] == 'town' and not st['cut'] and not st['busy'] and moved > 12, "%s.controls_unlock_after_4of4" % tag, {"moved": round(moved, 1), "cut": st['cut'], "busy": st['busy']})
                if len(order) < 4 and n == 2:
                    rec(end['q'] == 2, "%s.journal_progress_2" % tag, end['q'])
            rec(ci_streets == [order[1]], "%s.checkin_exactly_on_second_street" % tag, ci_streets)
            rec(len(errs) == e0, "%s.zero_console_page_errors" % tag, errs[e0:])
            await b.close()


def write_sheet(path):
    from PIL import Image, ImageDraw, ImageFont
    import io
    bridge = ['ci_walk_bridge', 'ci_talk_bridge', 'ci_walkout_bridge']
    keys = ['flip_brief', 'map', 'journal'] + bridge + sorted(k for k in SHOTS if k.startswith('ci_') and k not in bridge) + ['g355']
    ims = [(k, Image.open(io.BytesIO(SHOTS[k])).convert('RGB')) for k in keys if k in SHOTS]
    if not ims:
        return
    cols = 3
    w, h = ims[0][1].size
    lab = 40
    rows = (len(ims) + cols - 1) // cols
    out = Image.new('RGB', (cols * w, rows * (h + lab)), (20, 18, 24))
    d = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
    except Exception:
        font = ImageFont.load_default()
    for i, (k, im) in enumerate(ims):
        x, y = (i % cols) * w, (i // cols) * (h + lab)
        out.paste(im, (x, y + lab))  # full scale: panels stay at their captured phone resolution
        d.text((x + 10, y + 6), k, fill=(255, 230, 180), font=font)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    out.save(path)
    print("sheet:", path, [k for k, _ in ims])


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static-only', action='store_true')
    ap.add_argument('--capture-sheet')
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    static_checks(site)
    if not a.static_only:
        await live(site, bool(a.capture_sheet))
    if a.capture_sheet:
        write_sheet(a.capture_sheet if os.path.isabs(a.capture_sheet) else os.path.join(site, a.capture_sheet))
    fails = [r for r in RES if not r[0]]
    print("\nGG-275 check: %d PASS, %d FAIL" % (len(RES) - len(fails), len(fails)))
    sys.exit(1 if fails else 0)

if __name__ == "__main__": asyncio.run(main())
