#!/workspace/pwenv/bin/python3
"""Issue #52 / GG-276 guardrail: Post-Masa & Nails' Office 5-beat cinematic,
pocket-sized medallion drop, and 2-room Masa's Base revisit (Update 1, Nails' route only).

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg276_post_masa_check.py [--site DIR] [--static-only] [--self-test] [--capture-sheet PATH]
"""
import argparse, asyncio, json, os, re, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import serve, newpage, boot_ch2, J  # noqa: E402


def check_static(src):
    f = []

    def need(sub, label, regex=False):
        ok = bool(re.search(sub, src, re.S)) if regex else (sub in src)
        if not ok:
            f.append(f"static ({label}): missing expected pattern")

    def forbid(sub, label, regex=False):
        bad = bool(re.search(sub, src, re.S)) if regex else (sub in src)
        if bad:
            f.append(f"static ({label}): forbidden pattern still present")

    # 1. Both "Masa woke up and walked." lines deleted
    forbid("Masa woke up and walked.", "Masa woke up and walked removed")

    # 2. Old blue radio handoff cut
    forbid("Nails wants you at the booth. Bring the medallion.", "old blue Flip radio handoff cut")

    # 3. Beat 1: Masa real hurt walk + pocket-sized medallion drop
    need("function hurtWalkOn(s)", "BM_MASA real hurt walk helper")
    need("s.hurtA = null;", "BM_MASA clears hurtA so waddle animates real walk frames")
    need("function dropPocketMedallion(m)", "BM_MASA pocket-sized medallion drop helper")
    need("gg276FloorMedallion", "floor medallion element ID")
    need(r"Too late\u2026 last load\u2019s going up.", "Beat 1 Masa opening line")
    need(r"He\u2019s out.", "Beat 1 Ryo reaction line")

    # 4. Beats 2-5 orchestrator (Nails' route only)
    need("function runPostMasa()", "GG-276 Beat 2-5 orchestrator")
    need("NS.runPostMasa = runPostMasa;", "NS.runPostMasa exported")
    need("function gg276RyoKneel(", "Beat 2 Ryo kneeling helper")
    need("function gg276GlintAt(", "Chained Echoes pickup glint helper")
    need("Ryo kneels and pockets the gray medallion off the floor.", "Beat 2 medallion pickup narration")
    need(r"This is the same kind of medallion G\u014dki had.", "Beat 2 Ryo Goki medallion line")
    need("Handed the Masa Medallion to Flip.", "Beat 3 clean handover line")
    need("All wrapped up, boss. Just like I drew it up.", "Beat 5 Flip credit-steal line")
    need("Drop it, Ryo.", "Beat 5 Aoi holds Ryo back")
    need("Nails sets the medallion into the MASA slot of the black lacquer box", "Beat 5 lacquer box MASA slot line")
    need(r"Next up is G\u014dda.", "Beat 5 Nails assigns Goda next")
    need(r"Alright, you heard Nails \u2014 G\u014dda\u2019s next.", "Beat 5 Flip nonchalant send-off")

    # 5. Terminology: no 'emblem' in GG-276 block and no Nails's possessive
    m = re.search(r"/\* ================= GG-276:.*?NS\.runPostMasa = runPostMasa;", src, re.S)
    if not m:
        f.append("static (gg276 block): could not locate GG-276 orchestrator block")
    else:
        blk = m.group(0)
        if re.search(r"\bemblem\b", blk, re.I):
            f.append("static (terminology): forbidden 'emblem' found inside GG-276 block")
        if re.search(r"Nails[\u2019']s", blk):
            f.append("static (possessive): forbidden Nails's possessive found inside GG-276 block")

    # 6. Post-clear 2-room Masa's Base revisit layout + CREW ONLY doors/hatch
    need("var REVISIT_CLOSED_ROOMS = { dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1 };", "6 closed revisit rooms")
    need("var REVISIT_CREW_DOORS = { s2_d_bay: 1, s2_d_yside: 1, s2_d_cbay: 1 };", "3 depot CREW ONLY doors")
    need("A chain and a Punk-red CREW ONLY sign bar the door.", "CREW ONLY narration line")
    need("Their rooms now. The yard and the time clock are still open.", "CREW ONLY Aoi line")
    need(".wprop.bdoor b.crewonly", "BDOOR crewonly CSS")
    need("CREW ONLY", "CREW ONLY sign text")
    need("syncRevisitBlocks", "revisit solid collision blocks")

    return f


def run_self_test(src):
    base = check_static(src)
    if base:
        print(f"  FAIL self_test.baseline ({base[0]})")
        return 1
    mutations = [
        ("reintroduce_masa_woke", lambda s: s + "\n// Masa woke up and walked.\n"),
        ("reintroduce_radio", lambda s: s + "\n// Nails wants you at the booth. Bring the medallion.\n"),
        ("remove_hurtwalk", lambda s: s.replace("function hurtWalkOn(s)", "function _removed(s)")),
        ("remove_meddrop", lambda s: s.replace("function dropPocketMedallion(m)", "function _removed(m)")),
        ("remove_crewonly_rooms", lambda s: s.replace("var REVISIT_CLOSED_ROOMS = { dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1 };", "")),
        ("introduce_emblem", lambda s: s.replace("Handed the Masa Medallion to Flip.", "Handed the Masa Emblem to Flip.")),
        ("introduce_nails_s", lambda s: s.replace(r"Nails\u2019 eyes flick", "Nails's eyes flick")),
    ]
    fails = 0
    for name, fn in mutations:
        mut = fn(src)
        res = check_static(mut)
        if res:
            print(f"  PASS self_test.{name} (caught: {res[0]})")
        else:
            print(f"  FAIL self_test.{name} (mutation not caught!)")
            fails += 1
    print(f"SELF-TEST SUMMARY: {len(mutations) - fails} PASS / {fails} FAIL")
    return fails


async def advance_dialogues(page, max_clicks=40, stop_js=None):
    """Advance #wdlg dialogues cleanly until stop_js returns True or dialogue settles."""
    for _ in range(max_clicks):
        if stop_js:
            done = await J(page, f"({stop_js})()")
            if done:
                return True
        dlg = await page.evaluate("""() => {
            const d = document.getElementById('wdlg');
            const on = !!(d && d.classList.contains('on'));
            return { on };
        }""")
        if dlg["on"]:
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (!d) return;
                const b = Array.from(d.querySelectorAll('button')).find(x => x.offsetParent !== null && !x.classList.contains('bondopt'));
                if (b) { b.click(); return; }
                const box = d.querySelector('.dbox, .dlg, #wdlgBox') || d;
                box.click();
            }""")
            await page.wait_for_timeout(160)
        else:
            await page.wait_for_timeout(200)
    return False


async def wait_text(page, needle, ms=6000):
    """Wait until the dialogue box has typed out the given text (so review panels never catch a blank/half-typed box)."""
    t0 = 0
    while t0 < ms:
        txt = await J(page, "(function(){ var d = document.getElementById('wdlg'); return d && d.classList.contains('on') ? (d.textContent || '') : ''; })()")
        if isinstance(txt, str) and needle in txt.replace("\u2060", ""):
            await page.wait_for_timeout(150)
            return True
        await page.wait_for_timeout(120)
        t0 += 120
    return False


def build_contact_sheet(panels, out_path):
    """Assemble labeled PNG panels (list of (title, png_bytes)) into a 2-column contact sheet."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    imgs = []
    for title, raw in panels:
        if not raw:
            continue
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
            tf.write(raw)
            tmp = tf.name
        try:
            im = Image.open(tmp).convert("RGB")
        finally:
            os.unlink(tmp)
        tw = 390
        th = int(im.height * tw / im.width)
        im = im.resize((tw, th), Image.LANCZOS)
        imgs.append((title, im))
    if not imgs:
        return
    cols = 4
    rows = (len(imgs) + cols - 1) // cols
    pad = 14
    hdr = 30
    cw = imgs[0][1].width
    ch = imgs[0][1].height
    W = cols * cw + (cols + 1) * pad
    H = rows * (ch + hdr) + (rows + 1) * pad + 38
    sheet = Image.new("RGB", (W, H), (16, 14, 22))
    dr = ImageDraw.Draw(sheet)
    dr.text((pad, 10), "GG-276 Post-Masa & Nails' Office (Update 1, Nails' Route) — Visual Verification Sheet", fill=(245, 222, 156))
    for idx, (title, im) in enumerate(imgs):
        r, c = divmod(idx, cols)
        x = pad + c * (cw + pad)
        y = 38 + pad + r * (ch + hdr + pad)
        dr.rectangle([x, y, x + cw, y + hdr], fill=(34, 28, 44))
        dr.text((x + 8, y + 8), title, fill=(240, 236, 245))
        sheet.paste(im, (x, y + hdr))
        dr.rectangle([x, y, x + cw, y + hdr + ch], outline=(95, 84, 118), width=2)
    sheet.save(out_path)


async def run_live(site, capture_sheet):
    fails = []
    passes = []
    panels = []
    errs = []

    def ok(name, cond, detail=""):
        if cond:
            passes.append(name)
            print(f"  PASS {name}" + (f" ({detail})" if detail else ""))
        else:
            fails.append(f"{name}: {detail}")
            print(f"  FAIL {name} ({detail})")

    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        srv, br, ctx, page = await boot_ch2(p, site, errs)
        try:
            # Setup Nails' route ('arc') inside Masa's Lift Shutter (dshut) right after Masa's boss battle
            setup_ok = await J(page, """(function() {
                try {
                    var e = c2S().e;
                    e.run_fac = 'arc';
                    e.solo = 0;
                    e.seal_depot = 0;
                    e.down_dep = 0;
                    e.masaFate = '';
                    e.tk = e.tk || {};
                    e.tk.d0 = 1; e.tk.d1 = 0;
                    e.ns = e.ns || {};
                    e.ns.debrief = '';
                    e.ns.takeover = 0;
                    e.ns.takeoverDone = 0;
                    e.ns.postMasaDone = 0;
                    e.ns.postMasaFlow = 0;
                    e.ns.revisit2Room = 0;
                    e.s2p5 = e.s2p5 || {};
                    e.s2p5.stg = 'won';
                    save();
                    if (window.FFF_NS && FFF_NS.debriefLines) FFF_NS.debriefLines();
                    c2Go('dshut', [800, 760, 3]);
                    W.cut = false; W.dlg = false; W.c2busy = 0; W.fading = false;
                    window.__gg276RadioCalls = [];
                    var origEv = FFF_UI && FFF_UI.ev;
                    if (FFF_UI && origEv) {
                        FFF_UI.ev = function(k) {
                            if (String(k || '').indexOf('radio:') >= 0 || String(k || '').indexOf('mbCall') >= 0) {
                                window.__gg276RadioCalls.push(String(k));
                            }
                            return origEv.apply(this, arguments);
                        };
                    }
                    return { ok: true, room: c2Room(), run_fac: e.run_fac };
                } catch (err) {
                    return { ok: false, err: String(err) };
                }
            })()""")
            ok("live.setup_dshut", isinstance(setup_ok, dict) and setup_ok.get("ok") and setup_ok.get("room") == "dshut", str(setup_ok))

            # Trigger Beat 1 (BONDM c2_masa_after via P5.liftThenBond)
            await J(page, """(function() {
                window.__gg276SawHurtWalk = false;
                window.__gg276SawHurtWalkNoHurtA = false;
                window.__gg276Poll = setInterval(function() {
                    var m = document.querySelector('#world .wsp[data-who=mb2_depot], .wsp[data-bmhurtwalk="1"]');
                    if (m && m.dataset.bmhurtwalk === '1') {
                        window.__gg276SawHurtWalk = true;
                        window.__gg276SawHurtWalkNoHurtA = !m.classList.contains('posed');
                    }
                }, 60);
                FFF_S2P5.liftThenBond();
                return 1;
            })()""")
            await page.wait_for_timeout(500)

            # Advance Beat 1 opening lines -> wait for hurt walk, lever slam, collapse & pocket medallion drop
            await advance_dialogues(page, max_clicks=45, stop_js="function(){ return !!document.getElementById('gg276FloorMedallion'); }")
            await page.wait_for_timeout(1400)

            b1 = await J(page, """(function() {
                var med = document.getElementById('gg276FloorMedallion');
                var mr = med ? med.getBoundingClientRect() : null;
                var masa = document.querySelector('.wsp[data-bmpose="down"], #gg276MasaDown');
                var live = (W.ints || []).filter(function (q) { return q && q.el && q.el.dataset && q.el.dataset.bmpose === 'down'; })[0];
                var mx = med ? parseFloat(med.style.left) : NaN, my = med ? parseFloat(med.style.top) : NaN;
                window.__gg276Beat1Masa = live ? [live.x, live.y] : null;
                var dx = live ? mx - live.x : NaN, dy = live ? my - live.y : NaN;
                return {
                    sawHurtWalk: !!window.__gg276SawHurtWalk,
                    noPosedDuringWalk: !!window.__gg276SawHurtWalkNoHurtA,
                    medExists: !!med,
                    medW: mr ? Math.round(mr.width) : 0,
                    medH: mr ? Math.round(mr.height) : 0,
                    masaDown: !!masa,
                    shutterOpen: !!(c2S().e && c2S().e.shutterOpen),
                    medDX: isFinite(dx) ? Math.round(dx) : null,
                    medDY: isFinite(dy) ? Math.round(dy) : null,
                    beside: isFinite(dx) && isFinite(dy) && dx >= 28 && dx <= 90 && dy >= -8 && dy <= 40,
                    masaXY: live ? [Math.round(live.x), Math.round(live.y)] : null
                };
            })()""")
            ok("live.beat1_hurtwalk_no_slide", isinstance(b1, dict) and b1.get("sawHurtWalk") and b1.get("noPosedDuringWalk"), str(b1))
            ok("live.beat1_pocket_medallion_drop", isinstance(b1, dict) and b1.get("medExists") and 8 <= b1.get("medW", 0) <= 36 and 8 <= b1.get("medH", 0) <= 36, str(b1))
            ok("live.beat1_masa_down_shutter_open", isinstance(b1, dict) and b1.get("masaDown") and b1.get("shutterOpen"), str(b1))
            ok("live.beat1_medallion_beside_masa", isinstance(b1, dict) and b1.get("beside"), str(b1))
            await wait_text(page, "out.")
            panels.append(("1. Beat 1: Masa Down + Pocket Medallion", await page.screenshot()))

            # Advance Beat 1 reaction lines -> crate choice (button.bondopt) -> timed press (#bmx) -> Beat 2 starts
            await advance_dialogues(page, max_clicks=25, stop_js="function(){ return !!document.querySelector('button.bondopt'); }")
            await page.evaluate("""() => {
                const b = document.querySelector('button.bondopt');
                if (b) b.click();
            }""")
            await page.wait_for_timeout(300)
            for _ in range(95):
                in_b2 = await J(page, "!!(c2S().e && c2S().e.ns && c2S().e.ns.postMasaFlow)")
                if in_b2:
                    break
                await page.evaluate("""() => {
                    const bo = document.querySelector('button.bondopt');
                    if (bo && bo.offsetParent !== null) { bo.click(); return; }
                    const bmx = document.getElementById('bmx');
                    if (bmx) {
                        const btn = bmx.querySelector('button') || bmx;
                        btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                        btn.click();
                        return;
                    }
                    const d = document.getElementById('wdlg');
                    if (d && d.classList.contains('on')) {
                        const b = Array.from(d.querySelectorAll('button')).find(x => x.offsetParent !== null && !x.classList.contains('bondopt'));
                        if (b) b.click(); else (d.querySelector('.dbox, .dlg') || d).click();
                    }
                }""")
                await page.wait_for_timeout(220)

            # Capture Beat 2 kneel / pickup
            b2_kneel_shot = None
            b2_place = None
            for _ in range(30):
                st2 = await J(page, """(function() {
                    return {
                        kn: !!(W.ryo && W.ryo.el && W.ryo.el.dataset.kn === 'still'),
                        medGone: !document.getElementById('gg276FloorMedallion'),
                        seal: !!(c2S().e && c2S().e.seal_depot),
                        masaDown: !!document.getElementById('gg276MasaDown')
                    };
                })()""")
                if isinstance(st2, dict) and st2.get("kn") and not b2_kneel_shot:
                    b2_kneel_shot = await page.screenshot()
                    b2_place = await J(page, """(function() {
                        var med = document.getElementById('gg276FloorMedallion');
                        var md = document.getElementById('gg276MasaDown');
                        var mx = med ? parseFloat(med.style.left) : NaN, my = med ? parseFloat(med.style.top) : NaN;
                        var b1m = window.__gg276Beat1Masa;
                        var px = null, py = null;
                        if (md) {
                            var tf = md.style.transform || '';
                            var mm = /translate3d\(([-0-9.]+)px,\s*([-0-9.]+)px/.exec(tf);
                            var w = md.offsetWidth, h = md.offsetHeight;
                            if (mm) { px = parseFloat(mm[1]) + w / 2; py = parseFloat(mm[2]) + h - 4; }
                        }
                        var dx = (b1m && isFinite(mx)) ? mx - b1m[0] : NaN, dy = (b1m && isFinite(my)) ? my - b1m[1] : NaN;
                        var sh = document.getElementById('gg276ShutterOpen');
                        var sr = null;
                        if (sh) {
                            var kids = sh.querySelectorAll('*');
                            var L = 1e9, T = 1e9, R = -1e9, B = -1e9;
                            for (var i = 0; i < kids.length; i++) { var q = kids[i].getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue; L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
                            if (R > L) sr = { width: R - L, height: B - T };
                            else sr = sh.getBoundingClientRect();
                        }
                        var openArt = !!(sh && (sh.querySelector('.cage') || sh.querySelector('.sh') || sh.dataset.open === '1'));
                        return {
                            med: !!med,
                            beside: isFinite(dx) && isFinite(dy) && dx >= 28 && dx <= 90 && dy >= -8 && dy <= 40,
                            medDX: isFinite(dx) ? Math.round(dx) : null,
                            medDY: isFinite(dy) ? Math.round(dy) : null,
                            sameSpot: !!(b1m && px != null && Math.abs(px - b1m[0]) <= 3 && Math.abs(py - b1m[1]) <= 3),
                            persistXY: px == null ? null : [Math.round(px), Math.round(py)],
                            beat1XY: b1m ? [Math.round(b1m[0]), Math.round(b1m[1])] : null,
                            shutter: !!sh && !!sr && sr.width > 40 && sr.height > 40 && openArt,
                            shutterBox: sr ? [Math.round(sr.width), Math.round(sr.height)] : null
                        };
                    })()""")
                if isinstance(st2, dict) and st2.get("seal") and st2.get("medGone"):
                    break
                await page.wait_for_timeout(140)

            if not b2_kneel_shot:
                b2_kneel_shot = await page.screenshot()
            panels.append(("2. Beat 2: Ryo Kneels & Pockets Medallion", b2_kneel_shot))
            ok("live.beat2_medallion_beside_masa", isinstance(b2_place, dict) and b2_place.get("med") and b2_place.get("beside"), str(b2_place))
            ok("live.beat2_masa_same_spot_as_beat1", isinstance(b2_place, dict) and b2_place.get("sameSpot"), str(b2_place))
            ok("live.beat2_shutter_open", isinstance(b2_place, dict) and b2_place.get("shutter"), str(b2_place))

            b2_state = await J(page, """(function() {
                return {
                    medGone: !document.getElementById('gg276FloorMedallion'),
                    seal: !!(c2S().e && c2S().e.seal_depot),
                    masaDown: !!document.getElementById('gg276MasaDown')
                };
            })()""")
            ok("live.beat2_pickup_and_seal", isinstance(b2_state, dict) and b2_state.get("medGone") and b2_state.get("seal") and b2_state.get("masaDown"), str(b2_state))

            # Advance Beat 2 dialogue -> Beat 3 Flip enters dshut
            await advance_dialogues(
                page, max_clicks=30,
                stop_js="function(){ var fl = document.querySelector('.wsp[data-who=n13flip]'); var d = document.getElementById('wdlg'); return !!fl && !!(d && d.classList.contains('on') && (d.innerText || '').indexOf('Well, well') >= 0); }"
            )
            b3_flip = await J(page, """(function() {
                var fl = document.querySelector('.wsp[data-who=n13flip]');
                var md = document.getElementById('gg276MasaDown');
                return { room: c2Room(), flipVisible: !!fl, masaStillDown: !!md };
            })()""")
            ok("live.beat3_flip_arrival", isinstance(b3_flip, dict) and b3_flip.get("room") == "dshut" and b3_flip.get("flipVisible") and b3_flip.get("masaStillDown"), str(b3_flip))
            b3_sh = await J(page, """(function() {
                var sh = document.getElementById('gg276ShutterOpen');
                var sr = null;
                if (sh) {
                    var kids = sh.querySelectorAll('*');
                    var L = 1e9, T = 1e9, R = -1e9, B = -1e9;
                    for (var i = 0; i < kids.length; i++) { var q = kids[i].getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue; L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
                    if (R > L) sr = { left: L, top: T, width: R - L, height: B - T };
                    else sr = sh.getBoundingClientRect();
                }
                var closedOverlay = !!document.querySelector('.bmL:not(#gg276ShutterOpen)');
                var cage = sh && sh.querySelector('.cage');
                return { shutter: !!sh && !!sr && sr.width > 40 && sr.height > 40 && !!(cage || (sh && sh.dataset.open === '1')), box: sr ? [Math.round(sr.left || 0), Math.round(sr.top || 0), Math.round(sr.width), Math.round(sr.height)] : null, overlayGone: !closedOverlay, open: !!(c2S().e && c2S().e.shutterOpen) };
            })()""")
            ok("live.beat3_shutter_open", isinstance(b3_sh, dict) and b3_sh.get("shutter") and b3_sh.get("open"), str(b3_sh))
            await wait_text(page, "Flip?")
            panels.append(("3. Beat 3: Flip Arrives in Lift Shutter", await page.screenshot()))

            # Advance Beat 3 + Beat 4 fade -> Beat 5 Nails' Booth in arcade
            await advance_dialogues(
                page, max_clicks=55,
                stop_js="function(){ var d = document.getElementById('wdlg'); return c2Room() === 'arcade' && !!(d && d.classList.contains('on') && (d.innerText || '').indexOf('All wrapped up') >= 0); }"
            )
            b5_booth = await J(page, """(function() {
                return {
                    room: c2Room(),
                    radioCalls: window.__gg276RadioCalls || [],
                    mbCallOn: !!document.querySelector('#mbCall.on'),
                    revisitArmed: !!(c2S().e && c2S().e.ns && c2S().e.ns.revisit2Room)
                };
            })()""")
            ok("live.beat4_no_radio_banner", isinstance(b5_booth, dict) and len(b5_booth.get("radioCalls", [])) == 0 and not b5_booth.get("mbCallOn"), str(b5_booth))
            ok("live.beat5_nails_booth", isinstance(b5_booth, dict) and b5_booth.get("room") == "arcade" and b5_booth.get("revisitArmed"), str(b5_booth))
            await wait_text(page, "myself.")
            panels.append(("4. Beat 5a: Nails' Booth Credit-Steal", await page.screenshot()))

            # Advance Beat 5 booth -> Direct Cut to Back Room Lacquer Box MASA slot
            await advance_dialogues(
                page, max_clicks=35,
                stop_js="function(){ return c2Room() === 'nback' && !!document.getElementById('gg276BoxInsert'); }"
            )
            b5_box = await J(page, """(function() {
                return {
                    room: c2Room(),
                    boxShown: !!document.getElementById('gg276BoxInsert'),
                    masaSlot: !!(c2S().e && c2S().e.nsShrine && c2S().e.nsShrine.depot)
                };
            })()""")
            ok("live.beat5_nback_lacquer_box", isinstance(b5_box, dict) and b5_box.get("room") == "nback" and b5_box.get("boxShown") and b5_box.get("masaSlot"), str(b5_box))
            await wait_text(page, "another.")
            txt5 = await J(page, "(function(){ var d = document.getElementById('wdlg'); return d ? (d.textContent || '') : ''; })()")
            if not (isinstance(txt5, str) and "another." in txt5.replace("⁠", "")):
                await page.evaluate("""() => { const d = document.getElementById('wdlg'); if (d) (d.querySelector('.dbox, .dlg') || d).click(); }""")
                await wait_text(page, "another.", ms=4000)
            panels.append(("5. Beat 5b: Back Room Lacquer Box MASA", await page.screenshot()))

            # Advance Back Room -> Outside Nails' Base -> Flip Send-Off -> Ryo/Aoi Aside -> Stage 2 Active
            await advance_dialogues(
                page, max_clicks=85,
                stop_js="function(){ return c2Room() === 'town' && !!(c2S().e && c2S().e.ns && c2S().e.ns.postMasaDone) && !W.cut && !W.dlg; }"
            )
            await page.wait_for_timeout(300)
            b5_done = await J(page, """(function() {
                var e = c2S().e;
                return {
                    room: c2Room(),
                    tk_d1: !!(e.tk && e.tk.d1),
                    debrief: e.ns && e.ns.debrief,
                    postMasaDone: !!(e.ns && e.ns.postMasaDone),
                    revisit2Room: !!(e.ns && e.ns.revisit2Room),
                    controlsUnlocked: !W.cut && !W.dlg && !W.c2busy && !W.fading
                };
            })()""")
            ok("live.beat5_stage2_active_controls_unlocked",
               isinstance(b5_done, dict) and b5_done.get("room") == "town" and b5_done.get("tk_d1") and b5_done.get("debrief") == "done" and b5_done.get("postMasaDone") and b5_done.get("controlsUnlocked"),
               str(b5_done))

            # --- Post-Clear 2-Room Masa's Base Revisit Checks ---
            # 1. dyard: open, s2_d_bay & s2_d_yside show CREW ONLY + block entry + show Aoi line
            await J(page, "(function(){ c2Go('dyard', [880, 320, 3]); W.cut = false; W.dlg = false; return 1; })()")
            await page.wait_for_timeout(350)
            rev_yard = await J(page, """(function() {
                var bay = document.querySelector('.wprop.bdoor.crewonly[data-door="s2_d_bay"]');
                var side = document.querySelector('.wprop.bdoor.crewonly[data-door="s2_d_yside"]');
                var clk = document.querySelector('.wprop.bdoor[data-door="s2_d_clock"]');
                return {
                    room: c2Room(),
                    bayCrewOnly: !!bay && (bay.innerText || '').indexOf('CREW ONLY') >= 0,
                    sideCrewOnly: !!side && (side.innerText || '').indexOf('CREW ONLY') >= 0,
                    clockOpen: !!clk && !clk.classList.contains('crewonly')
                };
            })()""")
            ok("live.revisit_dyard_crewonly_doors", isinstance(rev_yard, dict) and rev_yard.get("bayCrewOnly") and rev_yard.get("sideCrewOnly") and rev_yard.get("clockOpen"), str(rev_yard))
            await J(page, "c2Act('s2_d_bay'); 1")
            await page.wait_for_timeout(900)
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (d && d.classList.contains('on')) (d.querySelector('.dbox, .dlg, #wdlgBox') || d).click();
            }""")
            await page.wait_for_timeout(250)
            bay_res = await J(page, "(function(){ var d = document.getElementById('wdlg'); return { room: c2Room(), dlg: d ? (d.innerText || '').trim() : '' }; })()")
            ok("live.revisit_dyard_bay_blocked", isinstance(bay_res, dict) and bay_res.get("room") == "dyard" and "CREW ONLY" in bay_res.get("dlg", ""), str(bay_res))
            panels.append(("6. Revisit: Yard Gate CREW ONLY Door", await page.screenshot()))
            await advance_dialogues(page, max_clicks=6, stop_js="function(){ var d = document.getElementById('wdlg'); return !(d && d.classList.contains('on')); }")

            # 2. dclock: open, s2_d_cbay shows CREW ONLY + blocks entry
            await J(page, "(function(){ c2Go('dclock', [940, 520, 1]); W.cut = false; W.dlg = false; return 1; })()")
            await page.wait_for_timeout(350)
            await J(page, "c2Act('s2_d_cbay'); 1")
            await page.wait_for_timeout(900)
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (d && d.classList.contains('on')) (d.querySelector('.dbox, .dlg, #wdlgBox') || d).click();
            }""")
            await page.wait_for_timeout(250)
            clk_res = await J(page, "(function(){ var d = document.getElementById('wdlg'); return { room: c2Room(), cbayCrewOnly: !!document.querySelector('.wprop.bdoor.crewonly[data-door=s2_d_cbay]'), dlg: d ? (d.innerText || '').trim() : '' }; })()")
            ok("live.revisit_dclock_cbay_blocked", isinstance(clk_res, dict) and clk_res.get("room") == "dclock" and clk_res.get("cbayCrewOnly") and "CREW ONLY" in clk_res.get("dlg", ""), str(clk_res))
            panels.append(("7. Revisit: Time Clock CREW ONLY Door", await page.screenshot()))
            await advance_dialogues(page, max_clicks=6, stop_js="function(){ var d = document.getElementById('wdlg'); return !(d && d.classList.contains('on')); }")

            # 3. nback: ns_hatch shows CREW ONLY + blocks entry into dloft
            await J(page, "(function(){ c2Go('nback', [300, 950, 3]); W.cut = false; W.dlg = false; return 1; })()")
            await page.wait_for_timeout(350)
            await J(page, "c2ActC('nback', 'ns_hatch'); 1")
            await page.wait_for_timeout(900)
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (d && d.classList.contains('on')) (d.querySelector('.dbox, .dlg, #wdlgBox') || d).click();
            }""")
            await page.wait_for_timeout(250)
            hatch_res = await J(page, "(function(){ var d = document.getElementById('wdlg'); var h = document.getElementById('nsHatch2'); return { room: c2Room(), hatchCrewOnly: !!(h && h.dataset && h.dataset.crewonly === '1'), dlg: d ? (d.innerText || '').trim() : '' }; })()")
            ok("live.revisit_nback_hatch_blocked", isinstance(hatch_res, dict) and hatch_res.get("room") == "nback" and hatch_res.get("hatchCrewOnly") and "CREW ONLY" in hatch_res.get("dlg", ""), str(hatch_res))
            panels.append(("8. Revisit: Back Room Sealed Hatch", await page.screenshot()))

            await J(page, "(function(){ if (window.__gg276Poll) clearInterval(window.__gg276Poll); return 1; })()")
            ok("live.zero_page_errors", len(errs) == 0, f"errors={errs[:3]}")

            if capture_sheet:
                build_contact_sheet(panels, capture_sheet)
                print(f"  SHEET written: {capture_sheet} ({len(panels)} panels)")
        finally:
            await br.close()
            srv.shutdown()

    print(f"LIVE SUMMARY: {len(passes)} PASS / {len(fails)} FAIL")
    return len(fails)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--capture-sheet", default=os.path.join(ROOT, "review", "gg276_post_masa_nails_office.png"))
    args = ap.parse_args()

    src = open(os.path.join(args.site, "index.html"), encoding="utf-8").read()

    if args.self_test:
        sys.exit(1 if run_self_test(src) else 0)

    sf = check_static(src)
    if sf:
        for e in sf:
            print(f"  FAIL {e}")
        print(f"STATIC SUMMARY: 0 PASS / {len(sf)} FAIL")
        sys.exit(1)
    print("  PASS static.gg276_all_checks (OK)")
    if args.static_only:
        print("STATIC SUMMARY: 1 PASS / 0 FAIL")
        sys.exit(0)

    lf = asyncio.run(run_live(args.site, args.capture_sheet))
    sys.exit(1 if lf else 0)


if __name__ == "__main__":
    main()
