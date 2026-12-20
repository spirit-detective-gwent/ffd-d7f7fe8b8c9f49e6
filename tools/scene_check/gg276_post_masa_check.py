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



_SITE = [ROOT]
OLD_SHEET = "mdc_" + "R"
SKIP_DIRS = {".git", "__pycache__", "node_modules"}
BIN_EXT = {".png", ".webp", ".jpg", ".jpeg", ".gif", ".mp3", ".ogg", ".wav", ".pyc", ".zip", ".mp4", ".woff", ".woff2", ".ttf"}


def repo_old_refs(site):
    """Issue #54: every file named after, or containing a reference to, the deleted old purple bowler-hat sheet."""
    hits = []
    for dp, dns, fns in os.walk(site):
        dns[:] = [d for d in dns if d not in SKIP_DIRS]
        for fn in fns:
            fp = os.path.join(dp, fn)
            rel = os.path.relpath(fp, site)
            if OLD_SHEET in fn:
                hits.append(rel)
                continue
            if os.path.splitext(fn)[1].lower() in BIN_EXT:
                continue
            try:
                if os.path.getsize(fp) > 40_000_000:
                    continue
                with open(fp, "rb") as fh:
                    if OLD_SHEET.encode() in fh.read():
                        hits.append(rel)
            except OSError:
                pass
    return sorted(hits)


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

    # 7. Issue #54 (Ernest t4997u + Erik t2708u): old purple bowler-hat sheet deleted, post-clear revisit cleanup
    if OLD_SHEET in src:
        f.append("static (issue54 old bowler-hat sheet): forbidden old purple bowler-hat sheet reference still present in index.html")
    left = repo_old_refs(_SITE[0])
    if left:
        f.append(f"static (issue54 old bowler-hat sheet): old sheet files/references remain: {left[:6]}")
    if not os.path.isfile(os.path.join(_SITE[0], "world", "mdc_D.webp")):
        f.append("static (issue54): world/mdc_D.webp (Masa's orange Dock Hand pose sheet) must stay")
    need("(raidOff || held ? [] : (OFF[k] || [])).forEach(", "issue54 held OFF bowler-hat men removed in Nails' hold")
    need("BP.p2 = mkNpc('c2_punk', 1060, 745, L_, 'nsbase');", "issue54 dyard Punk guard moved off the grey guard desk")
    forbid("mkNpc('c2_punk', 960, 700, L_, 'nsbase')", "issue54 old dyard guard spot on the desk")
    need("BP.board = prop('nsBoard', 900, 206, 240, 120, pBoard);", "issue54 dclock DISPATCH board mounted on the north wall")
    forbid("prop('nsBoard', 900, 330", "issue54 old floor-level DISPATCH board")
    forbid("BP.kettle = prop('nsKettle'", "issue54 rough dclock kettle/cooler prop deleted")

    # 8. Post-Masa & Nails Arcade 12-item polish + permanent rules (no_sprite_sliding, no_early_despawn_before_fade)
    need("var MASA_ART = { kneel: { nw: 144, nh: 160, bb: [10, 8, 131, 159] }", "Item #1: new Masa defeated kneeling hurt sprite bounds")
    need("function masaPainFlash(s)", "Item #2: Masa red pain flash helper")
    need("poseM(X.masa, 'kneel'); masaPainFlash(X.masa); evm('kneel:painflash');", "Item #2: kneel + red pain flash right at lever")
    forbid("walk(X, X.masa, A_DOWN, 60, land)", "Item #2 / no_sprite_sliding: no laying-down slide to A_DOWN")
    need("var masaEnded = !!(E().seal_depot || E().down_dep || E().shutterOpen || window.__bmMasaMid", "Item #3: suppress #dpHud once Masa boss fight ends")
    need(r"If we don\u2019t, we blow our cover before we understand why he wants all of these.", "Item #4: updated medallion pickup line")
    forbid("before we find out what he", "Item #4: old pickup line removed")
    need("NQ.sting('dp', afterSting);", "Item #5: full-screen cinematic territory-burn takeover after pickup line")
    need("ev2('cap_silent:' + id);", "Item #5: small Map-menu takeover popups removed")
    need("evn('gg276:beat5:flip_handoff');", "Item #7: Flip walks up and hands medallion to Nails")
    forbid("try { if (flipA) killN(flipA); } catch (eK) {}\n          beat5BackRoom();", "Item #8 / no_early_despawn_before_fade: Flip not killed before fade")
    need("beat5BackRoom(flipA);", "Item #8: Flip passed into beat5BackRoom for black-screen despawn")
    forbid("Masa\\u2019s crew never chose any of this.", "Item #9: Masa's crew line cut")
    need("evn('gg276:beat5:nails_face_duo');", "Item #9: Nails faces Ryo & Aoi for Next up is Goda")
    need("evn('gg276:beat5:nails_face_flip');", "Item #9: Nails turns to face Flip")
    need("function c2ArcadeUnlocked()", "Item #10: Ginkgo Arcade permanently open once unlocked")
    need("evn('gg276:beat5:flip_walk_in');", "Item #11: Flip stands outside and walks back inside Ginkgo Arcade")
    forbid("The purple, in his hands again. Same as Masa", "Item #12: purple-hands line cut")
    need(r"He doesn\u2019t want the streets \u2014 he wants people he can watch.", "Item #12: Ryo closing aside kept")

    # 9. Ernest 7889075563 walkthrough patches #1-#6
    need("eTk.tk.ySt = 1;", "Patch #1: dp takeover marks the Freight Yards stamp as shown (no duplicate yards sting)")
    need("if (k === 'arcade' && bdhNailsArcadeQuiet()) return;", "Patch #1: Arcade boss-door card suppressed on Nails' route")
    need("if (!GG276) BM.fx.tint('#ff2a1a', 500);", "Patch #2: no full-screen red tint at Lift Shutter start on Nails' route")
    need("poseM(X.masa, GG276 ? 'kneel' : 'hurt');", "Patch #2: Masa posed kneeling synchronously at scene start")
    need("sending that lift up. We need to stop it!', { mood: 'rage' }", "Patch #3: Aoi urgent line + rage portrait")
    forbid("sending that lift up. Stop it.", "Patch #3: old calm 'Stop it.' line removed")
    need("s._wkTok = (s._wkTok | 0) + 1;", "Patch #4: newer c2Walk cancels an older walk on the same sprite")
    need("if (s._wkTok !== wkT) return;", "Patch #4: stale walk steps stop")
    need("evn('gg276:beat4:aoi_beside_ryo');", "Patch #4: Aoi finishes beside Ryo facing north")
    need("One slot for every one of these crooks.", "Patch #5: Nails lacquer-box line in-world voice")
    forbid("one slot for every boss", "Patch #5: meta 'one slot for every boss' removed")
    need("evn('gg276:beat5:ryo_face_aoi');", "Patch #6: Ryo turns to face Aoi on the closing aside")

    return f


def check_slide_samples(samples):
    """Reusable no_sprite_sliding evaluator: fails if any sprite translates > 12px while posed (static/kneel/down)
    or without cycling an active walk/run backgroundPosition frame."""
    violations = []
    by_who = {}
    for s in samples:
        by_who.setdefault(s["who"], []).append(s)
    for who, seq in by_who.items():
        if len(seq) < 2:
            continue
        # Check contiguous posed segments for translation > 8px
        seg_start = None
        for pt in seq:
            if pt.get("posed"):
                if seg_start is None:
                    seg_start = pt
                else:
                    dist = ((pt["x"] - seg_start["x"]) ** 2 + (pt["y"] - seg_start["y"]) ** 2) ** 0.5
                    if dist > 8.0:
                        violations.append(f"{who}: moved {dist:.1f}px while posed ({pt.get('bmpose')})")
                        break
            else:
                seg_start = None
        # Check contiguous moving segments (> 28px total) for backgroundPosition frame cycling
        seg = []
        for pt in seq:
            if not seg:
                seg = [pt]
                continue
            step = ((pt["x"] - seg[-1]["x"]) ** 2 + (pt["y"] - seg[-1]["y"]) ** 2) ** 0.5
            if step > 1.5 and not pt.get("posed"):
                seg.append(pt)
            else:
                if len(seg) >= 4:
                    total = ((seg[-1]["x"] - seg[0]["x"]) ** 2 + (seg[-1]["y"] - seg[0]["y"]) ** 2) ** 0.5
                    bgs = {p.get("bgPos", "") for p in seg if p.get("bgPos")}
                    if total > 28.0 and len(bgs) <= 1:
                        violations.append(f"{who}: translated {total:.1f}px with static bgPos ({list(bgs)})")
                seg = [pt]
        if len(seg) >= 4:
            total = ((seg[-1]["x"] - seg[0]["x"]) ** 2 + (seg[-1]["y"] - seg[0]["y"]) ** 2) ** 0.5
            bgs = {p.get("bgPos", "") for p in seg if p.get("bgPos")}
            if total > 28.0 and len(bgs) <= 1:
                violations.append(f"{who}: translated {total:.1f}px with static bgPos ({list(bgs)})")
    return violations


def check_fade_despawn_samples(samples):
    """Reusable no_early_despawn_before_fade evaluator: fails if any visible sprite vanishes while fade-to-black
    is ramping up (fadeOn && fadeOpacity < 0.99)."""
    violations = []
    prev_vis = {}
    for s in samples:
        op = float(s.get("fadeOpacity", 0.0))
        fading = bool(s.get("fadeOn"))
        vis_map = s.get("visible", {})
        if fading and op < 0.99:
            for who, was_vis in prev_vis.items():
                if was_vis and not vis_map.get(who, False):
                    violations.append(f"{who}: despawned early at fadeOpacity={op:.2f} (< 0.99)")
        if not fading or op < 0.99:
            prev_vis = dict(vis_map)
        else:
            prev_vis = {}
    return violations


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
        ("reintroduce_old_bowler_sheet_ref", lambda s: s + "\nIMG['" + OLD_SHEET + "'] = 1;\n"),
        ("put_dyard_guard_back_on_desk", lambda s: s.replace("BP.p2 = mkNpc('c2_punk', 1060, 745, L_, 'nsbase');", "BP.p2 = mkNpc('c2_punk', 960, 700, L_, 'nsbase');")),
        ("drop_dispatch_board_to_floor", lambda s: s.replace("BP.board = prop('nsBoard', 900, 206, 240, 120, pBoard);", "BP.board = prop('nsBoard', 900, 330, 240, 120, pBoard);")),
        ("restore_dclock_kettle_prop", lambda s: s.replace("if (k === 'dclock') { /* Issue #54", "if (k === 'dclock') { BP.kettle = prop('nsKettle', 960, 700, 120, 120, pKettle); /* Issue #54")),
        ("respawn_held_off_men", lambda s: s.replace("(raidOff || held ? [] : (OFF[k] || [])).forEach(", "(raidOff ? [] : (OFF[k] || [])).forEach(")),
        ("reintroduce_masa_slide", lambda s: s.replace("dropPocketMedallion(X.masa);", "walk(X, X.masa, A_DOWN, 60, land); dropPocketMedallion(X.masa);")),
        ("reintroduce_early_despawn_flip", lambda s: s.replace("beat5BackRoom(flipA);", "try { if (flipA) killN(flipA); } catch (eK) {}\n          beat5BackRoom();")),
        ("reintroduce_old_pickup_line", lambda s: s.replace("before we understand why he wants all of these.", "before we find out what he\u2019s building.")),
        ("reintroduce_purple_hands", lambda s: s + "\n// The purple, in his hands again. Same as Masa\u2019s men.\n"),
        ("reintroduce_small_map_popup", lambda s: s.replace("ev2('cap_silent:' + id);", "play(id, o);")),
        ("drop_yards_stamp_guard", lambda s: s.replace("eTk.tk.ySt = 1;", "")),
        ("drop_arcade_card_suppression", lambda s: s.replace("if (k === 'arcade' && bdhNailsArcadeQuiet()) return;", "")),
        ("reintroduce_lift_red_tint", lambda s: s.replace("if (!GG276) BM.fx.tint('#ff2a1a', 500);", "BM.fx.tint('#ff2a1a', 500);")),
        ("revert_aoi_urgent_line", lambda s: s.replace("sending that lift up. We need to stop it!', { mood: 'rage' }", "sending that lift up. Stop it.'")),
        ("drop_walk_token_cancel", lambda s: s.replace("if (s._wkTok !== wkT) return;", "")),
        ("reintroduce_meta_boss_slot", lambda s: s.replace("One slot for every one of these crooks.", "One slot for every boss.")),
        ("drop_ryo_face_aoi", lambda s: s.replace("evn('gg276:beat5:ryo_face_aoi');", "")),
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
    # Deliberate-slide runtime detector self-test (no_sprite_sliding)
    bad_slide = [
        {"who": "mb2_depot", "x": 200, "y": 400, "posed": True, "bmpose": "down", "bgPos": "0px 0px"},
        {"who": "mb2_depot", "x": 240, "y": 400, "posed": True, "bmpose": "down", "bgPos": "0px 0px"},
    ]
    v_slide = check_slide_samples(bad_slide)
    if v_slide:
        print(f"  PASS self_test.runtime_no_sprite_sliding (caught: {v_slide[0]})")
    else:
        print("  FAIL self_test.runtime_no_sprite_sliding (deliberate slide not caught!)")
        fails += 1
    # Deliberate early-despawn runtime detector self-test (no_early_despawn_before_fade)
    bad_fade = [
        {"fadeOn": True, "fadeOpacity": 0.20, "visible": {"n13flip": True}},
        {"fadeOn": True, "fadeOpacity": 0.45, "visible": {"n13flip": False}},
    ]
    v_fade = check_fade_despawn_samples(bad_fade)
    if v_fade:
        print(f"  PASS self_test.runtime_no_early_despawn_before_fade (caught: {v_fade[0]})")
    else:
        print("  FAIL self_test.runtime_no_early_despawn_before_fade (deliberate early despawn not caught!)")
        fails += 1
    total_tests = len(mutations) + 2
    print(f"SELF-TEST SUMMARY: {total_tests - fails} PASS / {fails} FAIL")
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


def build_issue54_sheet(panels, out_path):
    """Issue #54: side-by-side full-resolution panels of post-clear dyard and dclock."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    ims = []
    for title, raw in panels:
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
            tf.write(raw); tmp = tf.name
        try:
            ims.append((title, Image.open(tmp).convert("RGB")))
        finally:
            os.unlink(tmp)
    pad, hdr = 16, 34
    W = sum(i.width for _, i in ims) + pad * (len(ims) + 1)
    H = max(i.height for _, i in ims) + hdr + pad * 2 + 36
    sheet = Image.new("RGB", (W, H), (16, 14, 22))
    dr = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
    except Exception:
        font = None
    dr.text((pad, 10), "Issue #54 - Post-clear Masa's Base cleanup: old bowler-hat men gone, guard off the desk, DISPATCH on the wall, rough dclock props deleted", fill=(245, 222, 156), font=font)
    x = pad
    for title, im in ims:
        y = 36 + pad
        dr.rectangle([x, y, x + im.width, y + hdr], fill=(34, 28, 44))
        dr.text((x + 8, y + 8), title, fill=(240, 236, 245), font=font)
        sheet.paste(im, (x, y + hdr))
        dr.rectangle([x, y, x + im.width, y + hdr + im.height], outline=(95, 84, 118), width=2)
        x += im.width + pad
    sheet.save(out_path)
    print(f"  ISSUE54 SHEET written: {out_path}")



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

            # Install live rAF watchers for no_sprite_sliding, no_early_despawn_before_fade, HUD suppression & small Map-menu popups
            await J(page, r"""(function() {
                window.__gg276SawHurtWalk = false;
                window.__gg276SawHurtWalkNoHurtA = false;
                window.__gg276SawPainFlash = false;
                window.__gg276SlideSamples = [];
                window.__gg276FadeSamples = [];
                window.__gg276HudFlashes = [];
                window.__gg276MapPopups = 0;
                window.__gg276EvOrder = [];
                var origEv2 = FFF_UI && FFF_UI.ev;
                if (FFF_UI && origEv2) {
                    FFF_UI.ev = function(k) {
                        var ks = String(k || '');
                        if (ks.indexOf('gg276:') >= 0 || ks.indexOf('nq:sting') >= 0 || ks.indexOf('kneel:painflash') >= 0 || ks.indexOf('tm:mapopen') >= 0) {
                            window.__gg276EvOrder.push(ks);
                        }
                        if (ks.indexOf('tm:mapopen') >= 0) window.__gg276MapPopups++;
                        return origEv2.apply(this, arguments);
                    };
                }
                function parseXY(el) {
                    var tf = el.style.transform || '';
                    var m = /translate3d\(([-0-9.]+)px,\s*([-0-9.]+)px/.exec(tf);
                    if (m) return [parseFloat(m[1]), parseFloat(m[2])];
                    var r = el.getBoundingClientRect();
                    return [r.left, r.top];
                }
                window.__gg276WatchOn = true;
                (function watchTick() {
                    if (!window.__gg276WatchOn) return;
                    try {
                        // Ernest 7889075563 patches #1-#6 watchers
                        var E6 = window.__p6 || (window.__p6 = { red: [], masa: [], stingStarts: [], cards: [], cardsAfter: 0, aoiArc: [], aoiLines: [], nbackTxt: [], ryoFace: [], done: false, t0: performance.now() });
                        var tt = Math.round(performance.now() - E6.t0);
                        // #2 full-screen red tint
                        var allEls = document.body.querySelectorAll('div');
                        for (var ri = 0; ri < allEls.length; ri++) {
                            var re_ = allEls[ri], rr_ = re_.getBoundingClientRect();
                            if (rr_.width < innerWidth * 0.8 || rr_.height < innerHeight * 0.8) continue;
                            var rcs = getComputedStyle(re_), bm = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(rcs.backgroundColor || '');
                            if (!bm || rcs.visibility === 'hidden' || rcs.display === 'none') continue;
                            var ra = (bm[4] == null ? 1 : +bm[4]) * parseFloat(rcs.opacity || '1');
                            if (ra >= 0.08 && +bm[1] > 150 && +bm[2] < 110 && +bm[3] < 110 && E6.red.length < 50) E6.red.push([tt, rcs.backgroundColor, ra.toFixed(2)]);
                        }
                        // #2 Masa pose from the very first frames of the Lift Shutter scene
                        if (E6.masa.length < 30) {
                            var mEl = document.querySelector('.wsp[data-who="mb2_depot"][data-bmpose]');
                            if (mEl) { var mp = mEl.querySelector(':scope > b.wpose.bmMasaPose'); E6.masa.push({ t: tt, pose: mEl.dataset.bmpose || '', art: mp ? (mp.dataset.bmposeart || '') : '', bg: mp ? (mp.style.backgroundImage || '') : (mEl.style.backgroundImage || '') }); }
                        }
                        // #1 territory takeover starts + boss/post level cards
                        var stingsNow = document.querySelectorAll('#nqsting').length;
                        if (stingsNow && !E6.stingOn) E6.stingStarts.push([tt, c2Room()]);
                        E6.stingOn = !!stingsNow;
                        var nsNow = c2S().e && c2S().e.ns;
                        if (nsNow && nsNow.postMasaDone) E6.done = true;
                        var cardEls = document.querySelectorAll('.bdh362');
                        for (var ci = 0; ci < cardEls.length; ci++) {
                            var ce = cardEls[ci], ccs = getComputedStyle(ce);
                            if (ccs.display !== 'none' && ccs.visibility !== 'hidden' && parseFloat(ccs.opacity || '1') > 0.1) {
                                var ctxt = (ce.textContent || '').trim().slice(0, 80);
                                if (E6.cards.length < 40 && (!E6.cards.length || E6.cards[E6.cards.length - 1][2] !== ctxt)) E6.cards.push([tt, c2Room(), ctxt, E6.done]);
                                if (E6.done) E6.cardsAfter++;
                            }
                        }
                        // #1 any visible element whose text starts with POST/BOSS + middot (level cards) after the ending
                        if (E6.done) {
                            var cand = document.querySelectorAll('div, span, b');
                            for (var pi = 0; pi < cand.length; pi++) {
                                var pe = cand[pi]; if (pe.children.length > 4 || pe.closest('#wdlg')) continue;
                                var ptx = (pe.textContent || '').trim();
                                if (/^(POST|BOSS)\s*\u00b7/i.test(ptx) && ptx.length < 120) { var pcs = getComputedStyle(pe); if (pcs.display !== 'none' && pcs.visibility !== 'hidden' && parseFloat(pcs.opacity || '1') > 0.1 && pe.getBoundingClientRect().width > 0) { E6.cardsAfter++; if (E6.cards.length < 40) E6.cards.push([tt, c2Room(), ptx.slice(0, 80), true]); } }
                            }
                        }
                        // #4 Aoi arcade walk-in samples
                        if (c2Room() === 'arcade' && W.aoi && W.ryo) E6.aoiArc.push([tt, Math.round(W.aoi.x), Math.round(W.aoi.y), W.aoi.dir, Math.round(W.ryo.x), Math.round(W.ryo.y), W.ryo.dir]);
                        // #3 Aoi line + portrait, #5 Nails line, #6 Ryo facing
                        var dl6 = document.getElementById('wdlg');
                        if (dl6 && dl6.classList.contains('on')) {
                            var dtxt = (dl6.textContent || '').replace(/\u2060/g, '');
                            if (c2Room() === 'dshut' && dtxt.indexOf('stop it') >= 0) {
                                var pim = dl6.querySelector('.sh .pt2, .pt2');
                                var pbg = pim ? (pim.style.backgroundImage || getComputedStyle(pim).backgroundImage || '') : '';
                                if (!E6.aoiLines.length || E6.aoiLines[E6.aoiLines.length - 1].bg !== pbg || E6.aoiLines[E6.aoiLines.length - 1].txt !== dtxt.slice(0, 160)) E6.aoiLines.push({ txt: dtxt.slice(0, 160), bg: pbg });
                            }
                            if (c2Room() === 'nback' && dtxt.indexOf('slot') >= 0) E6.nbackTxt.push(dtxt.slice(0, 200));
                            if (c2Room() === 'town' && dtxt.indexOf('people he can watch') >= 0 && W.ryo && W.aoi) E6.ryoFace.push([W.ryo.dir, Math.round(W.aoi.x - W.ryo.x), Math.round(W.aoi.y - W.ryo.y), Math.round(W.ryo.x), Math.round(W.ryo.y)]);
                        }
                        // 1. HUD flash check (Item #3)
                        var dph = document.getElementById('dpHud');
                        if (dph && getComputedStyle(dph).display !== 'none') {
                            window.__gg276HudFlashes.push(c2Room());
                        }
                        // 2. Small Map-menu popup check (Item #5)
                        if (document.querySelector('#wpause.on .c2map')) {
                            window.__gg276MapPopups++;
                        }
                        // 3. Sprite sliding check (Item #13: no_sprite_sliding)
                        var ms = document.querySelectorAll('#world .wsp[data-who]');
                        for (var i = 0; i < ms.length; i++) {
                            var el = ms[i];
                            var who = el.dataset.who || '';
                            if (['mb2_depot', 'ryo', 'aoi', 'n13flip', 'mb2_arcade'].indexOf(who) < 0) continue;
                            if (el.dataset.bmhurtwalk === '1') {
                                window.__gg276SawHurtWalk = true;
                                window.__gg276SawHurtWalkNoHurtA = !el.classList.contains('posed');
                            }
                            if (el.dataset.bmpainflash === '1') {
                                window.__gg276SawPainFlash = true;
                            }
                            var xy = parseXY(el);
                            window.__gg276SlideSamples.push({
                                who: who + '@' + (c2Room() || ''),
                                x: xy[0], y: xy[1],
                                posed: el.classList.contains('posed'),
                                bmpose: el.dataset.bmpose || '',
                                bgPos: el.style.backgroundPosition || ''
                            });
                        }
                        // 4. Fade early-despawn check (Item #14: no_early_despawn_before_fade)
                        var f = document.getElementById('wifade');
                        var fOn = !!(f && f.classList.contains('on'));
                        var fOp = f ? parseFloat(getComputedStyle(f).opacity || '0') : 0;
                        if (fOn || W.fading) {
                            var vis = {};
                            var fl = document.querySelector('.wsp[data-who="n13flip"]');
                            var nb = document.querySelector('.wsp[data-who="mb2_arcade"].gg276');
                            if (fl) vis.n13flip = !!(fl.isConnected && getComputedStyle(fl).visibility !== 'hidden' && parseFloat(getComputedStyle(fl).opacity || '1') > 0.1);
                            if (nb) vis.mb2_arcade = !!(nb.isConnected && getComputedStyle(nb).visibility !== 'hidden' && parseFloat(getComputedStyle(nb).opacity || '1') > 0.1);
                            window.__gg276FadeSamples.push({ room: c2Room(), fadeOn: fOn, fadeOpacity: fOp, visible: vis });
                        }
                    } catch (eW) {}
                    requestAnimationFrame(watchTick);
                })();
                FFF_S2P5.liftThenBond();
                return 1;
            })()""")
            await page.wait_for_timeout(450)

            # Panel 1: Masa in his new defeated kneeling hurt pose right after the fight (Item #1)
            await wait_text(page, "me?", ms=4000)
            b1_kneel = await J(page, """(function() {
                var m = document.querySelector('.wsp[data-bmpose="kneel"] > b.bmMasaPose');
                var r = m ? m.getBoundingClientRect() : null;
                return { kneelRendered: !!m, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0 };
            })()""")
            ok("live.item1_masa_kneeling_hurt_pose", isinstance(b1_kneel, dict) and b1_kneel.get("kneelRendered") and b1_kneel.get("w", 0) > 15 and b1_kneel.get("h", 0) > 15, str(b1_kneel))
            panels.append(("1. Masa Defeated Kneeling Hurt Pose", await page.screenshot()))

            # Advance Beat 1 opening lines -> wait for hurt walk, lever slam, kneel+red flash, collapse in place & pocket medallion drop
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
                    sawPainFlash: !!window.__gg276SawPainFlash,
                    hudFlashes: (window.__gg276HudFlashes || []).length,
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
            ok("live.item2_masa_pain_flash_at_lever", isinstance(b1, dict) and b1.get("sawPainFlash") and b1.get("masaDown"), str(b1))
            ok("live.item3_no_heist_hud_flash_beat1", isinstance(b1, dict) and b1.get("hudFlashes") == 0, str(b1))
            ok("live.beat1_pocket_medallion_drop", isinstance(b1, dict) and b1.get("medExists") and 8 <= b1.get("medW", 0) <= 36 and 8 <= b1.get("medH", 0) <= 36, str(b1))
            ok("live.beat1_masa_down_shutter_open", isinstance(b1, dict) and b1.get("masaDown") and b1.get("shutterOpen"), str(b1))
            ok("live.beat1_medallion_beside_masa", isinstance(b1, dict) and b1.get("beside"), str(b1))
            await wait_text(page, "out.")
            panels.append(("2. Lever Collapse + Pocket Medallion (No HUD)", await page.screenshot()))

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

            # Wait for Beat 2 kneel / pickup and verify Masa placement + shutter open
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
                if isinstance(st2, dict) and st2.get("kn") and not b2_place:
                    b2_place = await J(page, r"""(function() {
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
                            sameSpot: !!(b1m && px != null && Math.abs(px - b1m[0]) <= 3 && Math.abs(py - b1m[1]) <= 3),
                            shutter: !!sh && !!sr && sr.width > 40 && sr.height > 40 && openArt
                        };
                    })()""")
                if isinstance(st2, dict) and st2.get("seal") and st2.get("medGone"):
                    break
                await page.wait_for_timeout(140)

            ok("live.beat2_medallion_beside_masa", isinstance(b2_place, dict) and b2_place.get("med") and b2_place.get("beside"), str(b2_place))
            ok("live.beat2_masa_same_spot_as_beat1", isinstance(b2_place, dict) and b2_place.get("sameSpot"), str(b2_place))
            ok("live.beat2_shutter_open", isinstance(b2_place, dict) and b2_place.get("shutter"), str(b2_place))

            # Advance Beat 2 dialogue to Ryo's updated Item #4 pickup line -> then full-screen territory-burn takeover (Item #5)
            await advance_dialogues(
                page, max_clicks=12,
                stop_js="function(){ var d = document.getElementById('wdlg'); return !!(d && d.classList.contains('on') && (d.textContent || '').indexOf('understand why he wants all of these') >= 0); }"
            )
            item4_txt = await J(page, "(function(){ var d = document.getElementById('wdlg'); return d ? (d.textContent || '') : ''; })()")
            ok("live.item4_pickup_line_exact", isinstance(item4_txt, str) and "understand why he wants all of these." in item4_txt.replace("\u2060", ""), str(item4_txt)[:120])

            # Click past Ryo's pickup line -> full-screen #nqsting.v2 territory-burn takeover MUST fire BEFORE Aoi's "That's one." and BEFORE Flip enters
            await advance_dialogues(
                page, max_clicks=6,
                stop_js="function(){ return !!document.getElementById('nqsting'); }"
            )
            await page.wait_for_timeout(1600)
            sting_chk = await J(page, """(function() {
                var st = document.getElementById('nqsting');
                var flip = document.querySelector('.wsp[data-who=n13flip]');
                var mapPop = !!document.querySelector('#wpause.on .c2map');
                return { stingOn: !!(st && st.classList.contains('v2')), flipNotYet: !flip, noMapPop: !mapPop };
            })()""")
            ok("live.item5_fullscreen_territory_burn_after_pickup", isinstance(sting_chk, dict) and sting_chk.get("stingOn") and sting_chk.get("flipNotYet") and sting_chk.get("noMapPop"), str(sting_chk))
            panels.append(("3. Full-Screen Territory-Burn Takeover", await page.screenshot()))

            # Wait for #nqsting to finish (tap to skip after 1.9s) -> Aoi says "That's one." BEFORE Flip walks in
            await page.wait_for_timeout(650)
            for _ in range(55):
                await page.evaluate("""() => { const st = document.getElementById('nqsting'); if (st) st.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }""")
                done_st = await J(page, "(function(){ var d = document.getElementById('wdlg'); return !document.getElementById('nqsting') && !!(d && d.classList.contains('on') && (d.textContent || '').replace(/\u2060/g, '').indexOf('one.') >= 0); })()")
                if done_st:
                    break
                await page.wait_for_timeout(150)
            aoi_one = await J(page, "(function(){ var d = document.getElementById('wdlg'); return { txt: d ? (d.textContent || '') : '', flipNotYet: !document.querySelector('.wsp[data-who=n13flip]') }; })()")
            ok("live.item5_aoi_thats_one_before_flip", isinstance(aoi_one, dict) and "one." in aoi_one.get("txt", "").replace("\u2060", "") and aoi_one.get("flipNotYet"), str(aoi_one))

            # Advance to Beat 3 Flip arrival
            await advance_dialogues(
                page, max_clicks=25,
                stop_js="function(){ var fl = document.querySelector('.wsp[data-who=n13flip]'); var d = document.getElementById('wdlg'); return !!fl && !!(d && d.classList.contains('on') && (d.innerText || '').indexOf('Well, well') >= 0); }"
            )
            b3_flip = await J(page, "(function(){ return { room: c2Room(), flipVisible: !!document.querySelector('.wsp[data-who=n13flip]'), masaStillDown: !!document.getElementById('gg276MasaDown') }; })()")
            ok("live.beat3_flip_arrival", isinstance(b3_flip, dict) and b3_flip.get("room") == "dshut" and b3_flip.get("flipVisible") and b3_flip.get("masaStillDown"), str(b3_flip))

            # Advance Beat 3 + Beat 4 fade -> Beat 5 Ginkgo Arcade walk-in (Item #6) + Flip medallion handoff (Item #7)
            await advance_dialogues(
                page, max_clicks=95,
                stop_js="function(){ var d = document.getElementById('wdlg'); return c2Room() === 'arcade' && !!(d && d.classList.contains('on') && (d.textContent || '').replace(/\\u2060/g, '').indexOf('hands Masa') >= 0); }"
            )
            b5_arc = await J(page, """(function() {
                var b = (W.c2n && W.c2n.boss) || null;
                var bx = b ? b.x : 3300, by = b ? b.y : 520;
                var rDist = W.ryo ? Math.hypot(W.ryo.x - bx, W.ryo.y - by) : 999;
                var aDist = W.aoi ? Math.hypot(W.aoi.x - bx, W.aoi.y - by) : 999;
                return {
                    room: c2Room(),
                    radioCalls: (window.__gg276RadioCalls || []).length,
                    revisitArmed: !!(c2S().e && c2S().e.ns && c2S().e.ns.revisit2Room),
                    ryoNearNails: rDist < 180,
                    aoiNearNails: aDist < 180,
                    aoiDir: W.aoi ? W.aoi.dir : -1,
                    handoffEv: (window.__gg276EvOrder || []).indexOf('world:ns:gg276:beat5:flip_handoff') >= 0
                };
            })()""")
            ok("live.beat4_no_radio_banner", isinstance(b5_arc, dict) and b5_arc.get("radioCalls") == 0, str(b5_arc))
            ok("live.item6_arcade_aoi_walks_with_ryo", isinstance(b5_arc, dict) and b5_arc.get("ryoNearNails") and b5_arc.get("aoiNearNails"), str(b5_arc))
            ok("live.item7_flip_medallion_handoff_to_nails", isinstance(b5_arc, dict) and b5_arc.get("handoffEv"), str(b5_arc))
            await wait_text(page, "Nails.", ms=3000)
            panels.append(("4. Arcade: Ryo+Aoi & Flip Handoff to Nails", await page.screenshot()))

            # Advance Arcade dialogue to the last line before Arcade -> nback fade, then capture mid-fade screenshot (Item #8)
            await advance_dialogues(
                page, max_clicks=25,
                stop_js="function(){ var d = document.getElementById('wdlg'); return c2Room() === 'arcade' && !!(d && d.classList.contains('on') && (d.textContent || '').replace(/\\u2060/g, '').indexOf('My clock.') >= 0); }"
            )
            await wait_text(page, "My clock.", ms=3000)
            # Slow the #wifade transition (test-only) BEFORE the click so the fade-to-black is long enough to sample mid-fade in the arcade.
            await page.evaluate("() => { var f = document.getElementById('wifade'); if (f) f.style.transitionDuration = '2400ms'; }")
            # Click to trigger Arcade -> nback fade, and poll fast to snap mid-fade while still in arcade with Flip visible!
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (!d) return;
                const b = Array.from(d.querySelectorAll('button')).find(x => x.offsetParent !== null && !x.classList.contains('bondopt'));
                if (b) b.click(); else (d.querySelector('.dbox, .dlg') || d).click();
            }""")
            mid_fade_chk = None
            for _ in range(20):
                mid_fade_chk = await J(page, """(function() {
                    var f = document.getElementById('wifade');
                    var fl = document.querySelector('.wsp[data-who="n13flip"]');
                    return {
                        room: c2Room(),
                        fadeOn: !!(f && f.classList.contains('on')),
                        fadeOp: f ? parseFloat(getComputedStyle(f).opacity || '0') : 0,
                        flipStillVisible: !!(fl && fl.isConnected && getComputedStyle(fl).visibility !== 'hidden')
                    };
                })()""")
                if isinstance(mid_fade_chk, dict) and mid_fade_chk.get("fadeOn") and mid_fade_chk.get("room") == "arcade":
                    break
                await page.wait_for_timeout(20)
            # Contact-sheet panel 5: hold the Arcade -> nback fade-in transition still at ~55% black (test-only pause of the
            # #wifade CSS transition) so the captured frame is a true mid-fade with Flip still visible in the arcade.
            mid_shot = None
            for _ in range(150):
                st = await J(page, "(function(){ var f = document.getElementById('wifade'); return { room: c2Room(), op: f ? parseFloat(getComputedStyle(f).opacity || '0') : 0 }; })()")
                if isinstance(st, dict) and st.get("room") == "arcade" and 0.35 <= (st.get("op") or 0) <= 0.8:
                    await page.evaluate("() => { document.getAnimations().forEach(function(a){ try { a.pause(); } catch (e) {} }); }")
                    await page.wait_for_timeout(60)
                    mid_shot = await page.screenshot()
                    mid_fade_chk = await J(page, "(function(){ var f = document.getElementById('wifade'); var fl = document.querySelector('.wsp[data-who=\"n13flip\"]'); var r = fl ? fl.getBoundingClientRect() : null; return { room: c2Room(), fadeOn: !!(f && f.classList.contains('on')), fadeOp: f ? Math.round(parseFloat(getComputedStyle(f).opacity || '0') * 100) / 100 : 0, flipStillVisible: !!(fl && fl.isConnected && r && r.width > 4 && getComputedStyle(fl).visibility !== 'hidden' && parseFloat(getComputedStyle(fl).opacity || '1') > 0.05) }; })()")
                    await page.evaluate("() => { document.getAnimations().forEach(function(a){ try { a.play(); } catch (e) {} }); }")
                    break
                if isinstance(st, dict) and st.get("room") != "arcade":
                    break
                await page.wait_for_timeout(25)
            await page.evaluate("() => { var f = document.getElementById('wifade'); if (f) f.style.transitionDuration = ''; }")
            ok("live.item8_mid_fade_flip_still_visible", isinstance(mid_fade_chk, dict) and mid_fade_chk.get("flipStillVisible") and 0 < (mid_fade_chk.get("fadeOp") or 0) < 1 and mid_fade_chk.get("room") == "arcade", str(mid_fade_chk))
            panels.append(("5. Arcade->nback Mid-Fade (Flip Visible)", mid_shot or await page.screenshot()))

            # Advance through nback lacquer box -> Nails faces Ryo & Aoi delivering "Next up is Goda..." (Item #9)
            nback_seen_crew = False
            for _ in range(35):
                txt_nb = await J(page, "(function(){ var d = document.getElementById('wdlg'); return d && d.classList.contains('on') ? (d.textContent || '') : ''; })()")
                if isinstance(txt_nb, str) and "crew never chose" in txt_nb:
                    nback_seen_crew = True
                if isinstance(txt_nb, str) and "Next up is G" in txt_nb:
                    break
                await page.evaluate("""() => { const d = document.getElementById('wdlg'); if (d && d.classList.contains('on')) (d.querySelector('.dbox, .dlg') || d).click(); }""")
                await page.wait_for_timeout(180)
            await wait_text(page, "next slot.", ms=3000)
            b5_nb = await J(page, """(function() {
                var evs = window.__gg276EvOrder || [];
                return {
                    room: c2Room(),
                    masaSlot: !!(c2S().e && c2S().e.nsShrine && c2S().e.nsShrine.depot),
                    facedDuo: evs.indexOf('world:ns:gg276:beat5:nails_face_duo') >= 0,
                    nailsFa: (function(){ var n = document.querySelector('.wsp[data-who="mb2_arcade"]'); var sp = n && (W.npcs || []).concat(Object.values(W.c2n || {})).find(function(x){ return x && x.el === n; }); return sp && typeof sp.fa === 'number' ? Math.round(sp.fa * 100) / 100 : (n ? n.getAttribute('data-dir') : null); })(),
                    nailsDir: (function(){ var n = document.querySelector('.wsp[data-who="mb2_arcade"]'); return n ? n.getAttribute('data-dir') : null; })(),
                    nailsXY: (function(){ var n = (W.npcs || []).find(function(x){ return x && x.el && x.el.dataset && x.el.dataset.who === 'mb2_arcade'; }); return n ? [Math.round(n.x), Math.round(n.y), n.walker ? 1 : 0, typeof n.fa === 'number' ? Math.round(n.fa*100)/100 : null] : null; })(),
                    duoXY: [W.ryo ? [Math.round(W.ryo.x), Math.round(W.ryo.y)] : null, W.aoi ? [Math.round(W.aoi.x), Math.round(W.aoi.y)] : null]
                };
            })()""")
            ok("live.item9_nback_no_masa_crew_line_and_nails_faces_duo", not nback_seen_crew and isinstance(b5_nb, dict) and b5_nb.get("room") == "nback" and b5_nb.get("masaSlot") and b5_nb.get("facedDuo"), str(b5_nb))
            panels.append(("6. nback: Nails Faces Duo ('Next up is Goda')", await page.screenshot()))

            # Advance to Nails facing Flip -> fade to town outside Ginkgo Arcade (Items #10 & #11)
            await advance_dialogues(
                page, max_clicks=25,
                stop_js="function(){ var d = document.getElementById('wdlg'); return c2Room() === 'town' && !!(d && d.classList.contains('on') && (d.textContent || '').indexOf('heard Nails') >= 0); }"
            )
            await wait_text(page, "meet you there.", ms=3000)
            b5_out = await J(page, """(function() {
                var fl = document.querySelector('.wsp[data-who="n13flip"]');
                var flR = fl ? fl.getBoundingClientRect() : null;
                var guard = window.c2DoorGuard ? window.c2DoorGuard('arcade') : null;
                var guardOn = !!(guard && guard.el && guard.el.isConnected && !guard.gone);
                var pad = document.querySelector('.wprop.bdoor[data-door="lm_arcade"] b.lock, .wprop.bdoor[data-door="lm_arcade"].locked');
                var evs = window.__gg276EvOrder || [];
                return {
                    room: c2Room(),
                    facedFlip: evs.indexOf('world:ns:gg276:beat5:nails_face_flip') >= 0,
                    flipOutsideVisible: !!(fl && flR && flR.width > 10 && flR.height > 10),
                    noPunkDoorman: !guardOn,
                    noPadlock: !pad && (typeof c2LmOpen === 'function' && c2LmOpen('arcade'))
                };
            })()""")
            ok("live.item9_nails_faces_flip", isinstance(b5_out, dict) and b5_out.get("facedFlip"), str(b5_out))
            ok("live.item10_arcade_no_doorman_no_padlock", isinstance(b5_out, dict) and b5_out.get("noPunkDoorman") and b5_out.get("noPadlock"), str(b5_out))
            ok("live.item11_flip_visible_outside_arcade", isinstance(b5_out, dict) and b5_out.get("flipOutsideVisible"), str(b5_out))
            panels.append(("7. Outside Arcade: Flip Send-Off (Open Door)", await page.screenshot()))

            # Advance past Flip send-off -> wait for Flip to walk inside -> Ryo's closing aside (Item #12)
            await page.evaluate("""() => {
                const d = document.getElementById('wdlg');
                if (!d) return;
                const b = Array.from(d.querySelectorAll('button')).find(x => x.offsetParent !== null && !x.classList.contains('bondopt'));
                if (b) b.click(); else (d.querySelector('.dbox, .dlg') || d).click();
            }""")
            saw_purple = False
            for _ in range(45):
                txt_as = await J(page, "(function(){ var d = document.getElementById('wdlg'); return d && d.classList.contains('on') ? (d.textContent || '') : ''; })()")
                clean_as = txt_as.replace("\u2060", "") if isinstance(txt_as, str) else ""
                if "purple" in clean_as.lower():
                    saw_purple = True
                if "people he can watch." in clean_as:
                    break
                if "already his." in clean_as:
                    await page.evaluate("""() => {
                        const d = document.getElementById('wdlg');
                        if (!d) return;
                        const b = Array.from(d.querySelectorAll('button')).find(x => x.offsetParent !== null && !x.classList.contains('bondopt'));
                        if (b) b.click(); else (d.querySelector('.dbox, .dlg') || d).click();
                    }""")
                await page.wait_for_timeout(160)
            await wait_text(page, "people he can watch.", ms=3000)
            aside_chk = await J(page, "(function(){ return { flipWalkedIn: (window.__gg276EvOrder || []).indexOf('world:ns:gg276:beat5:flip_walk_in') >= 0, flipGone: !document.querySelector('.wsp[data-who=n13flip]') }; })()")
            ok("live.item11_flip_walked_back_inside", isinstance(aside_chk, dict) and aside_chk.get("flipWalkedIn") and aside_chk.get("flipGone"), str(aside_chk))
            ok("live.item12_outside_aside_no_purple_line", not saw_purple, f"saw_purple={saw_purple}")
            panels.append(("8. Outside Closing Aside (No Purple Line)", await page.screenshot()))

            # Finish closing aside -> Stage 2 active & controls unlocked
            await advance_dialogues(
                page, max_clicks=30,
                stop_js="function(){ return c2Room() === 'town' && !!(c2S().e && c2S().e.ns && c2S().e.ns.postMasaDone) && !W.cut && !W.dlg && !W.c2busy && !W.fading; }"
            )
            await page.wait_for_timeout(1100)
            # The closing smile / walk-off beat can briefly re-raise W.cut after postMasaDone; wait (bounded) for controls to settle.
            for _ in range(40):
                if await J(page, "!W.cut && !W.dlg && !W.c2busy && !W.fading"):
                    break
                await page.wait_for_timeout(150)
            await page.wait_for_timeout(6000)  # Ernest 7889075563 #1: watch past the ending for a delayed duplicate takeover / boss card
            p6 = await J(page, "window.__p6 || null")
            p6_ev = await J(page, "(window.__gg276EvOrder || []).filter(function (k) { return /nq:sting:/.test(k) && !/:done$/.test(k); })")
            b5_done = await J(page, """(function() {
                window.__gg276WatchOn = false;
                var e = c2S().e;
                return {
                    room: c2Room(),
                    tk_d1: !!(e.tk && e.tk.d1),
                    debrief: e.ns && e.ns.debrief,
                    postMasaDone: !!(e.ns && e.ns.postMasaDone),
                    revisit2Room: !!(e.ns && e.ns.revisit2Room),
                    controlsUnlocked: !W.cut && !W.dlg && !W.c2busy && !W.fading,
                    lockState: { cut: !!W.cut, dlg: !!W.dlg, c2busy: !!W.c2busy, fading: !!W.fading, pausedAnims: document.getAnimations().filter(function(a){ return a.playState === 'paused'; }).length },
                    hudFlashes: (window.__gg276HudFlashes || []).length,
                    mapPopups: window.__gg276MapPopups || 0,
                    slideSamples: window.__gg276SlideSamples || [],
                    fadeSamples: window.__gg276FadeSamples || []
                };
            })()""")
            ok("live.beat5_stage2_active_controls_unlocked",
               isinstance(b5_done, dict) and b5_done.get("room") == "town" and b5_done.get("tk_d1") and b5_done.get("debrief") == "done" and b5_done.get("postMasaDone") and b5_done.get("controlsUnlocked"),
               str({k: v for k, v in (b5_done or {}).items() if k not in ("slideSamples", "fadeSamples")}))
            ok("live.item3_zero_hud_flashes_full_run", isinstance(b5_done, dict) and b5_done.get("hudFlashes") == 0, f"hudFlashes={b5_done.get('hudFlashes')}")
            ok("live.item5_zero_small_map_popups_full_run", isinstance(b5_done, dict) and b5_done.get("mapPopups") == 0, f"mapPopups={b5_done.get('mapPopups')}")

            # --- Ernest 7889075563 walkthrough patches #1-#6 ---
            p6 = p6 if isinstance(p6, dict) else {}
            sting_starts = p6.get("stingStarts") or []
            ev_stings = p6_ev if isinstance(p6_ev, list) else []
            ok("live.patch1_territory_takeover_fires_once", len(sting_starts) == 1 and len(ev_stings) == 1,
               f"dom_starts={sting_starts}, events={ev_stings}")
            ok("live.patch1_zero_boss_post_cards_after_ending", p6.get("cardsAfter", -1) == 0 and bool(p6.get("done")),
               f"cardsAfter={p6.get('cardsAfter')}, cards={p6.get('cards')}, done={p6.get('done')}")
            red = p6.get("red") or []
            ok("live.patch2_no_fullscreen_red_tint_lift_start", len(red) == 0, f"red={red[:4]}")
            masa = p6.get("masa") or []
            m0 = masa[0] if masa else {}
            ok("live.patch2_masa_kneel_at_frame0", bool(masa) and m0.get("pose") == "kneel" and "mb2_depot_fig_kneel" in (m0.get("bg") or "")
               and all(m.get("pose") in ("kneel", "hurtwalk", "down") for m in masa),
               f"first={m0}, poses={[m.get('pose') for m in masa[:8]]}")
            aoi_lines = p6.get("aoiLines") or []
            aoi_full = [a for a in aoi_lines if "We need to stop it!" in a.get("txt", "")]
            ok("live.patch3_aoi_we_need_to_stop_it_line", bool(aoi_full) and not any("Stop it." in a.get("txt", "") for a in aoi_lines),
               f"lines={[a.get('txt')[-70:] for a in aoi_lines][:4]}")
            ok("live.patch3_aoi_rage_portrait_rendered", bool(aoi_full) and all("aoi_rage" in (a.get("bg") or "") for a in aoi_full),
               f"portraits={[a.get('bg') for a in aoi_lines][:4]}")
            arc = p6.get("aoiArc") or []
            xs = [a[1] for a in arc]
            max_west = (max(arc[0][1] - x for x in xs) if xs else 999)
            drift_back = 0
            if arc:
                min_i = min(range(len(arc)), key=lambda i: arc[i][2])
                drift_back = max(a[1] for a in arc[min_i:]) - arc[min_i][1]
            settled = arc[-1] if arc else None
            beside = bool(settled) and abs(settled[1] - settled[4]) <= 70 and abs(settled[2] - settled[5]) <= 30
            ok("live.patch4_aoi_arcade_walkin_clean_beside_ryo_facing_north",
               len(arc) > 5 and max_west <= 6 and drift_back <= 6 and bool(settled) and settled[3] == 3 and beside,
               f"samples={len(arc)}, max_west_dev={max_west}, east_drift_after={drift_back}, end={settled}")
            nb = " ".join(p6.get("nbackTxt") or [])
            ok("live.patch5_nails_crooks_line", "One slot for every one of these crooks." in nb and "one slot for every boss" not in nb.lower(),
               f"nback_samples={len(p6.get('nbackTxt') or [])}, seen_crooks={'crooks' in nb}")
            rf = p6.get("ryoFace") or []
            face_ok = bool(rf) and all(f[0] == 1 and f[1] < -8 for f in rf)
            ok("live.patch6_ryo_faces_left_toward_aoi_closing_line", face_ok, f"samples={rf[:4]}")

            # Permanent Rule #13 (no_sprite_sliding) live movement-tick check
            slide_viols = check_slide_samples((b5_done or {}).get("slideSamples", []))
            ok("live.rule13_no_sprite_sliding", len(slide_viols) == 0, f"samples={len((b5_done or {}).get('slideSamples', []))}, violations={slide_viols[:4]}")

            # Permanent Rule #14 (no_early_despawn_before_fade) live fade-despawn check
            fade_viols = check_fade_despawn_samples((b5_done or {}).get("fadeSamples", []))
            ok("live.rule14_no_early_despawn_before_fade", len(fade_viols) == 0, f"samples={len((b5_done or {}).get('fadeSamples', []))}, violations={fade_viols[:4]}")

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

            # --- Issue #54: old purple bowler-hat sheet gone, guard off the desk, DISPATCH on the wall, rough dclock props gone ---
            i54_panels = []
            NPCS_JS = """(function(){ var D = W.inside && INT[W.inside.id]; var m = document.getElementById('wimap') || document.getElementById('world');
                var bgOf = function(e){ var b = ''; try { b = getComputedStyle(e).backgroundImage || ''; [].forEach.call(e.querySelectorAll('*'), function(x){ b += ' ' + (getComputedStyle(x).backgroundImage || ''); }); var im = e.querySelector('img'); if (im) b += ' ' + (im.getAttribute('src') || ''); } catch(_){} return b; };
                var npcs = []; [].forEach.call(m.querySelectorAll('.wsp'), function(e){ if (!e.isConnected) return; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
                  npcs.push({ npc: e.dataset.npc || e.dataset.who || '', cls: String(e.className), bg: bgOf(e) }); });
                var crew = (root.FFF_MDEP && FFF_MDEP.crew) ? FFF_MDEP.crew().filter(function(q){ return q && !q.gone; }).map(function(q){ return { k: q.mdK, i: String(q.mdI), x: q.x, y: q.y, look: q.mdLook, off: !!q.mdOff, bg: q.el ? bgOf(q.el) : '' }; }) : [];
                var base = []; [].forEach.call(m.querySelectorAll('.wsp.nsbase'), function(e){ base.push({ npc: e.dataset.npc || '', bg: bgOf(e) }); });
                var pos = []; (W.ints || []).forEach(function(s){ try { if (!s || !s.el || !s.el.isConnected || s === W.ryo || s === W.aoi) return; if (getComputedStyle(s.el).display === 'none') return; var seated = !!(s.sitSheet || s.sit || s.seated || s.n13seat); pos.push({ id: (s.el.dataset && (s.el.dataset.npc || s.el.dataset.who)) || '?', x: Math.round(s.x), y: Math.round(s.y), seated: seated, base: !!(s.el.classList && s.el.classList.contains('nsbase')) }); } catch(_){} });
                var ids = {}; [].forEach.call(m.querySelectorAll('[id]'), function(e){ ids[e.id] = 1; });
                var bd = document.getElementById('nsBoard'); var bdr = null; if (bd) { var r = bd.getBoundingClientRect(), mr = m.getBoundingClientRect(), sc = mr.width / m.offsetWidth; bdr = [Math.round((r.left-mr.left)/sc), Math.round((r.top-mr.top)/sc), Math.round((r.right-mr.left)/sc), Math.round((r.bottom-mr.top)/sc)]; }
                var pq = document.querySelector('.lplaq.dclockwall'); var pqb = null; if (pq) { var r2 = pq.getBoundingClientRect(), mr2 = m.getBoundingClientRect(), sc2 = mr2.width / m.offsetWidth; pqb = Math.round((r2.bottom-mr2.top)/sc2); }
                return { room: c2Room(), npcs: npcs, crew: crew, base: base, pos: pos, ids: Object.keys(ids), board: bdr, plaqueBottom: pqb };
            })()"""
            FURN = {"dyard": [[770, 672, 990, 780], [900, 840, 1080, 890], [110, 490, 410, 770]],
                    "dclock": [[380, 409, 580, 484], [140, 590, 320, 670], [700, 572, 910, 686]]}
            for rm, at in (("dyard", "[900, 860, 3]"), ("dclock", "[760, 560, 3]")):
                await J(page, f"(function(){{ c2Go('{rm}', {at}); W.cut = false; W.dlg = false; return 1; }})()")
                await page.wait_for_timeout(900)
                await J(page, "(function(){ var d = document.getElementById('wdlg'); if (d) d.classList.remove('on'); W.dlg = false; return 1; })()")
                await page.wait_for_timeout(300)
                d = await J(page, NPCS_JS)
                if not isinstance(d, dict) or d.get("room") != rm:
                    ok(f"live.issue54_{rm}_probe", False, str(d)[:300]); continue
                old = [n for n in d["npcs"] if OLD_SHEET in n["bg"]] + [c for c in d["crew"] if OLD_SHEET in c["bg"] or c.get("look") == "R"]
                offs = [c for c in d["crew"] if c.get("off")]
                ok(f"live.issue54_{rm}_zero_old_bowler_hat_sprites", not old and not offs, f"old={old[:3]} offDuty={offs[:3]} crew={d['crew']}")
                broken = [n for n in d["npcs"] if ("c2npc" in n["cls"]) and "url(" not in n["bg"]]
                ok(f"live.issue54_{rm}_no_broken_npc_images", not broken, f"broken={broken[:4]}")
                if rm == "dyard":
                    punks = [b for b in d["base"] if b["npc"] == "c2_punk" and "c2_punk" in b["bg"]]
                    ok("live.issue54_dyard_nails_punk_guards_current_art", len(d["base"]) >= 2 and len(punks) == len(d["base"]), f"base={d['base']}")
                onf = []
                for n in d["pos"]:
                    if n["seated"] or n.get("x") is None or n.get("y") is None:
                        continue
                    for fb in FURN[rm]:
                        if fb[0] - 2 <= n["x"] <= fb[2] + 2 and fb[1] - 2 <= n["y"] <= fb[3] + 2:
                            onf.append({"npc": n["id"], "feet": [n["x"], n["y"]], "furniture": fb})
                base_seen = [n for n in d["pos"] if n["base"]]
                ok(f"live.issue54_{rm}_no_npc_on_furniture", not onf and (rm != "dyard" or len(base_seen) >= 2), f"on_furniture={onf} npcs={[(n['id'], n['x'], n['y']) for n in d['pos']]}")
                if rm == "dclock":
                    b = d.get("board")
                    ok("live.issue54_dclock_dispatch_board_on_north_wall", bool(b) and b[3] <= 230 and b[1] >= 0, f"board={b} seam_y=230 plaque_bottom={d.get('plaqueBottom')}")
                    ok("live.issue54_dclock_rough_extra_props_deleted", "nsKettle" not in d["ids"], f"nsprops={[i for i in d['ids'] if i.startswith('ns')]}")
                    ok("live.issue54_dclock_floor_cards_kept", "dhCards" in d["ids"] and "dhCards2" in d["ids"], f"cards={[i for i in d['ids'] if i.startswith('dh')]}")
                i54_panels.append((f"{'1' if rm == 'dyard' else '2'}. Post-clear {rm} (Issue #54 cleanup)", await page.screenshot()))
            if len(i54_panels) == 2:
                build_issue54_sheet(i54_panels, os.path.join(ROOT, "review", "issue54_post_masa_cleanup.png"))

            await J(page, "(function(){ if (window.__gg276Poll) clearInterval(window.__gg276Poll); return 1; })()")
            ok("live.zero_page_errors", len(errs) == 0, f"errors={errs[:3]}")

            if capture_sheet:
                build_contact_sheet(panels[:8], capture_sheet)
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

    _SITE[0] = args.site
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
