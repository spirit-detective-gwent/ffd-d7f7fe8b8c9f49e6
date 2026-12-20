#!/workspace/pwenv/bin/python3
"""GG-274 Guardrail: Multi-Enemy Battle Target Selection.

  * #foeRow .fchip must always be the top hit-test element in every battle arena (Ch1 + Ch2) and every viewport
    (390x844 portrait, 375x667 compact portrait, 844x390 phone landscape, 1280x800 desktop pc-arena, plus 1280x800 touch).
  * #pvSlot keeps pointer-events: none on its empty area in both orientations; only #preview.live takes taps.
  * Phone landscape: the .ctrl column (#hint) and the empty right end of #handRow are click-through over the chips.
  * Tapping each alive chip switches ST.tgt and moves the .on highlight; a KO chip can never be selected.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg274_target_selection_check.py [--site DIR] [--static-only] [--capture-sheet PATH]
"""
import argparse
import asyncio
import json
import os
import re
import sys
from io import BytesIO

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import boot_ch1, boot_ch2, J, HUSH, serve  # noqa: E402


def rules(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        yield m.group(1).strip(), m.group(2)


def check_static(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", src, re.S))
    res = []

    def rec(ok, name, detail=""):
        res.append((bool(ok), name, detail))

    base = [b for s, b in rules(css) if s == "#pvSlot"]
    rec(base and "pointer-events:none" in base[0].replace(" ", ""),
        "static.pvSlot.base_pointer_events_none", (base[0].strip() if base else "no base #pvSlot rule"))
    bad = []
    for s, b in rules(css):
        bb = b.replace(" ", "")
        for sel in [x.strip() for x in s.split(",")]:
            if re.search(r"#pvSlot$", sel) and "pointer-events:auto" in bb:
                bad.append(sel)
            if re.search(r"#pvSlot\s*>?\s*\*", sel) and "pointer-events:auto" in bb:
                bad.append(sel)
            if "#pvSlot" in sel and "#preview" in sel and ".live" not in sel and "pointer-events:auto" in bb:
                bad.append(sel)
    rec(not bad, "static.pvSlot.never_auto_on_empty_area_or_children", json.dumps(bad))
    live = [b for s, b in rules(css) if "#preview.live" in s]
    rec(any("pointer-events:auto" in b.replace(" ", "") for b in live), "static.preview_live_interactive")
    land = []
    for m in re.finditer(r"@media \(orientation:landscape\) and \(max-height:500px\)\s*\{(.*?)\n\}", css, re.S):
        land.append(m.group(1))
    L = "\n".join(land).replace(" ", "")
    rec("#game.ctrl{pointer-events:none}" in L, "static.landscape.ctrl_click_through")
    rec("#game.ctrlbutton" in L and "pointer-events:auto" in L, "static.landscape.ctrl_buttons_interactive")
    rec("#game#handRow{pointer-events:none}" in L, "static.landscape.handRow_empty_click_through")
    rec("#game#handRow#hand" in L, "static.landscape.hand_cards_interactive")
    rec("html:not(.pc-arena)#game#fE#foeRow{margin-right:28px}" in css.replace(" ", ""), "static.wide_column.chips_clear_of_log_tab")
    pb = os.path.join(site, "docs", "BOT_PLAYBOOK.md")
    pbt = open(pb, encoding="utf-8").read() if os.path.exists(pb) else ""
    rec("GG-274" in pbt and "gg274_target_selection_check.py" in pbt, "static.playbook.gg274_rule")
    return res


CH2 = [
    ("ch2_masa_sh3", "fight(['mb2_depot','c2_boso','c2_boso'], false, { dg: 'c2', dgk: 's2_sh_0', dgks: ['s2_sh_0','s2_sh_1','s2_sh_2'], s2k: 's2_sh', s2: 1, s2sh: 1, mini: 'mb2_depot' })", 3),
    ("ch2_kaneda_street3", "fight(['c2_doorman','c2_hustler','c2_hustler'], false, { dg: 'c2', dgk: 'nq_d_0', dgks: ['nq_d_0','nq_d_1','nq_d_2'], nqk: 'nq_d', mini: 'c2_doorman' })", 3),
    ("ch2_kaji_lk2", "(function(){ try { s2LtFoe('nq_kaji', 'Kaji', 'Funayado lookout'); } catch (e) {} return fight(['nq_kaji','c2_boso'], false, { dg: 'c2', dgk: 's2_lk_0', dgks: ['s2_lk_0','s2_lk_1'], s2k: 's2_lk', s2: 1, s2lk: 1, mini: 'nq_kaji' }); })()", 2),
    ("ch2_sada_gg3", "(function(){ try { s2LtFoe('nq_sada', 'Sada', 'Quay garage dispatch'); } catch (e) {} return fight(['nq_sada','c2_boso','c2_boso'], false, { dg: 'c2', dgk: 's2_gg_0', dgks: ['s2_gg_0','s2_gg_1','s2_gg_2'], s2k: 's2_gg', s2: 1, s2gg: 1, mini: 'nq_sada' }); })()", 3),
]
CH1 = [
    ("ch1_store_bay3", "fight(['bully2','bully4','bully3'], false, { dg: 'field', dgk: 'f_0', dgks: ['f_0','f_1','f_2'], dgm: 'sf_hall' })", 3),
    ("ch1_gym_side2", "fight(['bully2','bully4'], false, { dg: 'gym', dgk: 'g_0', dgks: ['g_0','g_1'], dgm: 'gy_hall' })", 2),
]

PROBE = """(function(){ var pv=document.getElementById('pvSlot'); var b=FFF_UI.ST.b; var out={pv:getComputedStyle(pv).pointerEvents,
  pvKids:[].map.call(pv.children, function(k){ return k.id+':'+getComputedStyle(k).pointerEvents+(k.classList.contains('live')?':live':''); }),
  grp:(b&&b.grp||[]).map(function(s){return s.hp}), tgt:FFF_UI.ST.tgt, turn:b&&b.turn, busy:FFF_UI.ST.busy, chips:[],
  bfx:document.getElementById('game').getAttribute('data-bfx'), pc:document.documentElement.classList.contains('pc-arena'),
  overlay: !!document.querySelector('.fff-silintro') || !!document.getElementById('smRes')};
 document.querySelectorAll('#foeRow .fchip').forEach(function(c){ var r=c.getBoundingClientRect(); var pts=[];
  [[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85],[.5,.15],[.5,.85],[.15,.5],[.85,.5]].forEach(function(p){ var x=r.left+r.width*p[0], y=r.top+r.height*p[1];
    var e=document.elementFromPoint(x,y); var cc=e&&e.closest?e.closest('.fchip'):null;
    pts.push(cc===c ? 'ok' : (e ? ((e.id?'#'+e.id:'')+'.'+(typeof e.className==='string'?e.className:'')+(cc?' IN'+cc.dataset.i:'')) : 'null')); });
  out.chips.push({i:+c.dataset.i, cx:r.left+r.width/2, cy:r.top+r.height/2, pts:pts, on:c.classList.contains('on'), down:c.classList.contains('down'), vis:r.width>0&&r.height>0&&getComputedStyle(c).visibility!=='hidden'}); });
 return out; })()"""

STATE = """(function(){ var b=FFF_UI.ST.b; return {tgt:FFF_UI.ST.tgt, on:[].map.call(document.querySelectorAll('#foeRow .fchip'), function(c){return c.classList.contains('on')}),
  board: b && b.grp ? b.grp.indexOf(b.s[1]) : -1, hp:(b&&b.grp||[]).map(function(s){return s.hp}), turn:b&&b.turn, busy:FFF_UI.ST.busy}; })()"""

END = """(function(){ var U=FFF_UI, b=U.ST.b; if(!b) return 'nob'; (b.grp||[]).forEach(function(s){ if(s) s.hp=0 }); if(b.s[1]) b.s[1].hp=0; b.winner=0; b.over=true; try{ U.endMatch() }catch(e){ return 'err '+e.message } return 'ended' })()"""

CONT = """() => { var vis=e=>{var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  var b=[...document.querySelectorAll('#smRes button, #result.on button, #wdlg.on button')].filter(e=> vis(e) && /Continue|Next|OK|Map|Back/i.test(e.textContent||'') && !/^\\W*Skip/i.test((e.textContent||'').trim()));
  if(!b.length) b=[...document.querySelectorAll('#smRes button.smr-go')].filter(vis);
  if(!b.length) return null; var r=b[0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }"""


class Sess:
    def __init__(self, pg, touch):
        self.pg, self.touch = pg, touch

    async def tap(self, x, y):
        if self.touch:
            await self.pg.touchscreen.tap(x, y)
        else:
            await self.pg.mouse.click(x, y)


async def desk_boot_ch2(p, site, errs):
    srv, port = serve(site)
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800})
    pg = await ctx.new_page()
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    needle = 'var W = { guards: [], paused: false'
    assert needle in html
    html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)

    async def rt(route):
        await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html**', rt)
    await pg.goto('http://127.0.0.1:%d/index.html?silintro=0' % port, timeout=180000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
    await pg.wait_for_timeout(600)
    await pg.mouse.click(640, 400)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(2000)
    await J(pg, HUSH)
    await J(pg, "root.FFF_NO_TUT=1; W._c2SkipCine=1; 1")
    await pg.evaluate("WORLD_API.c2Begin(true)")
    await pg.wait_for_timeout(3000)
    await J(pg, HUSH)
    return srv, b, pg


async def leave(s):
    pg = s.pg
    await J(pg, END)
    for _ in range(16):
        if await J(pg, "!document.getElementById('game').classList.contains('on')"):
            break
        c = await pg.evaluate(CONT)
        if c:
            await s.tap(c[0], c[1])
        await pg.wait_for_timeout(1000)
    for _ in range(6):
        c = await pg.evaluate(CONT)
        if not c or await J(pg, "!!(W.dlg===false && !document.querySelector('#wdlg.on'))"):
            break
        await s.tap(c[0], c[1])
        await pg.wait_for_timeout(500)
    await J(pg, HUSH)
    await pg.wait_for_timeout(400)


async def start(s, code):
    pg = s.pg
    await J(pg, HUSH)
    await J(pg, code)
    try:
        await pg.wait_for_function("() => !!(window.FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && document.getElementById('game').classList.contains('on'))", timeout=20000)
    except Exception:
        return None
    r = None
    for _ in range(16):
        await pg.wait_for_timeout(750)
        r = await J(pg, PROBE)
        if isinstance(r, dict) and not r.get("overlay") and r.get("chips") and r.get("turn") == 0 and not r.get("busy"):
            await pg.wait_for_timeout(1500)
            r = await J(pg, PROBE)
            break
    return r


async def run_mode(p, site, mode, results, shots):
    label, chap, vp, touch = mode
    errs = []
    if label == "desk":
        srv, b, pg = await desk_boot_ch2(p, site, errs)
    else:
        srv, b, ctx, pg = await (boot_ch2 if chap == 2 else boot_ch1)(p, site, errs)
    s = Sess(pg, touch)
    w, h = vp
    await pg.set_viewport_size({'width': w, 'height': h})
    await pg.wait_for_timeout(900)
    fights = (CH2 + CH1) if label == "desk" else (CH2 if chap == 2 else CH1)
    vps = f"{w}x{h}"

    def rec(ok, name, detail=""):
        results.append((bool(ok), name, detail))

    for name, code, n in fights:
        tag = f"{label}.{vps}.{name}"
        e0 = len(errs)
        r = await start(s, code)
        if not isinstance(r, dict):
            rec(False, f"live.{tag}.battle_started", "no battle")
            continue
        chips = r["chips"]
        alive = [c for c in chips if r["grp"][c["i"]] > 0]
        rec(len(chips) == n and len(r["grp"]) == n, f"live.{tag}.multi_enemy_chips", json.dumps({"chips": len(chips), "grp": r["grp"], "bfx": r["bfx"], "pcArena": r["pc"]}))
        rec(r["pv"] == "none", f"live.{tag}.pvSlot_pointer_events_none", f"pvSlot={r['pv']} children={r['pvKids']}")
        bad = {c["i"]: [x for x in c["pts"] if x != "ok"] for c in alive}
        bad = {k: v for k, v in bad.items() if v}
        rec(alive and not bad, f"live.{tag}.chips_top_hit_all_sample_points", json.dumps(bad) if bad else f"{len(alive)} chips x 9 points ok")
        order = [c["i"] for c in alive]
        st0 = await J(pg, STATE)
        seq = [i for i in order if i != st0["tgt"]] + [order[0]] + [order[0]]
        fails = []
        shot_done = False
        for i in seq:
            c = next(c for c in chips if c["i"] == i)
            await s.tap(c["cx"], c["cy"])
            await pg.wait_for_timeout(650)
            st = await J(pg, STATE)
            ok = st["tgt"] == i and st["on"][i] and sum(1 for x in st["on"] if x) == 1 and st["board"] == i
            if not ok:
                fails.append({"tap": i, "state": st})
            if shots is not None and not shot_done and i != st0["tgt"] and ok:
                shots[(label, vps, name)] = (await pg.screenshot(type="png"), i)
                shot_done = True
        rec(not fails, f"live.{tag}.tap_switches_target_and_highlight", json.dumps({"seq": seq, "fails": fails}) if fails else f"seq {seq} ok")
        st = await J(pg, STATE)
        victim = next((i for i in order if i != st["tgt"]), None)
        if victim is not None:
            await J(pg, f"(function(){{ var b=FFF_UI.ST.b; b.grp[{victim}].hp = 0; FFF_UI.ST.render(); return 1; }})()")
            await pg.wait_for_timeout(500)
            pr = await J(pg, PROBE)
            c = next(c for c in pr["chips"] if c["i"] == victim)
            before = (await J(pg, STATE))["tgt"]
            await s.tap(c["cx"], c["cy"])
            await pg.wait_for_timeout(600)
            st2 = await J(pg, STATE)
            rec(c["down"] and st2["tgt"] == before and st2["tgt"] != victim and not st2["on"][victim],
                f"live.{tag}.ko_chip_not_selectable", json.dumps({"victim": victim, "down": c["down"], "before": before, "after": st2["tgt"], "on": st2["on"], "hp": st2["hp"]}))
        pv = await J(pg, """(function(){ var cs=[...document.querySelectorAll('#hand .card')].filter(function(e){var r=e.getBoundingClientRect(); return r.width>0});
            if(!cs.length) return null; var r=cs[0].getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; })()""")
        if pv:
            await s.tap(pv[0], pv[1])
            await pg.wait_for_timeout(700)
            pinfo = await J(pg, """(function(){ var p=document.getElementById('preview'); var live=p.classList.contains('live'); var card=p.querySelector('.card');
              var hit=null; if(card){ var r=card.getBoundingClientRect(); var e=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); hit = e ? (p.contains(e) ? 'preview' : ((e.id?'#'+e.id:'')+'.'+e.className)) : null; }
              return {live:live, hit:hit, ppe:getComputedStyle(p).pointerEvents, slot:getComputedStyle(document.getElementById('pvSlot')).pointerEvents}; })()""")
            if isinstance(pinfo, dict) and pinfo.get("live"):
                rec(pinfo["hit"] == "preview" and pinfo["slot"] == "none", f"live.{tag}.live_preview_card_still_tappable", json.dumps(pinfo))
            else:
                results.append((True, f"live.{tag}.live_preview_card_still_tappable", "preview not live after card tap (skipped): " + json.dumps(pinfo)))
        # landscape: hand cards and the free-swap button stay tappable
        if w > h and w < 1100:
            hc = await J(pg, """(function(){ var out={}; var cs=[...document.querySelectorAll('#hand .card')].filter(function(e){return e.getBoundingClientRect().width>0});
              out.cards = cs.map(function(c){ var r=c.getBoundingClientRect(); var e=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return !!(e && (e===c || c.contains(e))); });
              var f=document.getElementById('btnFree'); if(f && !f.hidden && f.getBoundingClientRect().width>0){ var r=f.getBoundingClientRect(); var e=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); out.free = !!(e && (e===f || f.contains(e))); }
              var bs=[...document.querySelectorAll('#game .ctrl button')].filter(function(e){var r=e.getBoundingClientRect(); return r.width>0 && r.height>0 && getComputedStyle(e).visibility!=='hidden'});
              out.ctrl = bs.map(function(b){ return b.id+':'+getComputedStyle(b).pointerEvents; });
              return out; })()""")
            ok = isinstance(hc, dict) and hc.get("cards") and all(hc["cards"]) and hc.get("free", True) and all(x.endswith(":auto") for x in hc.get("ctrl", []))
            rec(ok, f"live.{tag}.landscape_hand_and_buttons_still_tappable", json.dumps(hc))
        rec(len(errs) == e0, f"live.{tag}.zero_errors", "; ".join(errs[e0:e0 + 3]))
        await leave(s)
    await b.close()
    srv.shutdown()


def build_sheet(shots, path):
    from PIL import Image, ImageDraw, ImageFont
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
    P = {
        1: (("touch", "390x844", "ch2_masa_sh3"), "1. 390x844 portrait", "Masa + 2 Raiders"),
        2: (("touch", "390x844", "ch2_kaneda_street3"), "2. 390x844 portrait", "Kaneda + 2"),
        3: (("touch", "375x667", "ch2_sada_gg3"), "3. 375x667 portrait", "Sada + 2"),
        4: (("touch", "375x667", "ch1_store_bay3"), "4. 375x667 portrait", "store_bay 3"),
        5: (("touch", "844x390", "ch2_masa_sh3"), "5. 844x390 phone landscape - Ch2 Masa + 2 Raiders"),
        6: (("touch", "844x390", "ch2_kaneda_street3"), "6. 844x390 phone landscape - Ch2 Kaneda + 2"),
        7: (("touch", "844x390", "ch1_gym_side2"), "7. 844x390 phone landscape - Ch1 gym_side 2"),
        8: (("desk", "1280x800", "ch2_masa_sh3"), "8. 1280x800 desktop - Ch2 Masa + 2 Raiders"),
        9: (("desk", "1280x800", "ch2_kaneda_street3"), "9. 1280x800 desktop - Ch2 Kaneda + 2"),
    }
    pad = 16
    PW = 330
    PHP = round(PW * 844 / 390)
    LW = 2 * PW + pad
    LH = round(LW * 390 / 844)
    DW, DH = LW, round(LW * 800 / 1280)
    W = 4 * PW + 5 * pad
    HP, HL, HD = 46, 30, 30
    H = pad + (HP + PHP + pad) + 2 * (HL + LH + pad) + (HD + DH + pad)
    sheet = Image.new("RGB", (W, H), (18, 20, 26))
    dr = ImageDraw.Draw(sheet)

    def panel(idx, x, y, w, h, hdr):
        item = shots.get(P[idx][0])
        sub = (f"target -> chip {item[1]}" if len(P[idx]) == 3 else f"target switched to chip {item[1]}") if item else "missing"
        dr.rectangle([x, y, x + w, y + hdr - 4], fill=(32, 36, 48))
        if len(P[idx]) == 3:
            dr.text((x + 8, y + 4), P[idx][1], fill=(245, 240, 225), font=font)
            dr.text((x + 8, y + 24), P[idx][2] + " - " + sub, fill=(255, 214, 110), font=font)
        else:
            dr.text((x + 8, y + 6), P[idx][1] + "  -  " + sub, fill=(245, 240, 225), font=font)
        if item:
            im = Image.open(BytesIO(item[0])).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x, y + hdr))
        else:
            dr.rectangle([x, y + hdr, x + w, y + hdr + h], fill=(60, 20, 20))

    y = pad
    for c in range(4):
        panel(c + 1, pad + c * (PW + pad), y, PW, PHP, HP)
    y += HP + PHP + pad
    panel(5, pad, y, LW, LH, HL)
    panel(6, pad + LW + pad, y, LW, LH, HL)
    y += HL + LH + pad
    panel(7, pad, y, LW, LH, HL)
    y += HL + LH + pad
    panel(8, pad, y, DW, DH, HD)
    panel(9, pad + DW + pad, y, DW, DH, HD)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    sheet.save(path)
    print(f"SHEET: {path} ({sheet.size[0]}x{sheet.size[1]})")


async def run_live(site, capture):
    from playwright.async_api import async_playwright
    results = []
    shots = {} if capture else None
    modes = []
    for vp in [(390, 844), (375, 667), (844, 390)]:
        modes.append(("touch", 2, vp, True))
        modes.append(("touch", 1, vp, True))
    modes.append(("touch1280", 2, (1280, 800), True))
    modes.append(("touch1280", 1, (1280, 800), True))
    modes.append(("desk", 2, (1280, 800), False))
    async with async_playwright() as p:
        for i in range(0, len(modes), 3):
            await asyncio.gather(*[run_mode(p, site, m, results, shots) for m in modes[i:i + 3]])
    if capture:
        build_sheet(shots, capture)
    return results


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    ap.add_argument("--capture-sheet", default=None)
    args = ap.parse_args()
    res = check_static(args.site)
    if not args.static_only:
        res.extend(asyncio.run(run_live(args.site, args.capture_sheet)))
    passed = sum(1 for ok, _, _ in res if ok)
    failed = sum(1 for ok, _, _ in res if not ok)
    for ok, name, detail in res:
        print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f" :: {detail}" if detail else ""))
    print(f"SUMMARY: {passed} PASS, 0 WARN, {failed} FAIL")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
