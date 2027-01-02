#!/workspace/pwenv/bin/python3
"""GG-279 permanent guardrail (Release 3B): Ban #2/#3 fixes, Kurogane Boxing Gym & Kitsune Hotel polish,
Equipment .dslot left-edge clip fix + permanent 390x844 menu viewport-bounds check, and Codex unlock fixes.

Static (--static, wired into tools/pagesite/release_gate.py):
  * Ban lesson swap: Sync Break (1) -> Sneak Attack (2) -> Cover Up (3), ordinals in HELP/CXD/CH2BAN.
  * Boss #1 Ban sighting (seedScene wi === 0) cut.
  * Ban #3 doorway/side-alley entrance (banDoorways/pickBanDoorway, no farDoors/4-12s timer, no [p[0],p[1]-34] wall spawn).
  * Ban ambush polish (banHideStreet, banStageAoi) & post-battle stance rule (both kneel on loss, both stand on win).
  * Gym exit soft-lock fix + permanent spawn_always_walkable (c2EnsureWalkable) + ring enhance centering & auto-exit.
  * Hotel 7F elevator overlay removal + game-wide portal exemption (isExemptPortal), collision-free lobby mover (hrRoute),
    and no_orphan_talk_bubbles (npcAliveVisible in FFF_BUB.bub).
  * Permanent CSS rule banning any non-absolute .dslot declaration.
  * Codex unlocks: SAVE.gsk backfill + opnGrant->cxSeen + Ch 2 Tips/Tutorials backfills.
  * window.FFF_BUILD and #ver unchanged vs origin/main.

Live (Playwright, 390x844 phone):
  * Verifies all 4 Release 3B blocks + exact-count assertions (=== 1 / === 0) + all-tab 390x844 viewport bounds
    for both Ryo & Aoi, and optionally saves a 6-panel contact sheet (--capture-sheet PATH).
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
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:360] if detail != "" else ""), flush=True)


def git_show(site, path):
    try:
        return subprocess.run(
            ['git', '-C', site, 'show', 'origin/main:' + path],
            capture_output=True, timeout=60
        ).stdout.decode('utf-8', 'replace')
    except Exception:
        return ''


def static_checks(site):
    idx = os.path.join(site, 'index.html')
    src = open(idx, encoding='utf-8').read()

    # 1. Ban lesson swap: Sync Break (1) -> Sneak Attack (2) -> Cover Up (3)
    rec(
        "Sneak Attack. Second lesson." in src
        and "Cover Up. Last lesson." in src
        and "HELP.c2assist = ['Sync Break', '<p>Genji\\u2019s first lesson." in src
        and "HELP.c2sneak = ['Sneak Attack', '<p>Genji\\u2019s second lesson" in src
        and "var nextLes = n === 2 ? (!L2.sneak ? 'sneak' : 'cover') : (!L2.cover ? 'cover' : 'sneak');" in src,
        "static_ban_lesson_order_swap",
        "Sync Break (1) -> Sneak Attack (2) -> Cover Up (3)"
    )

    # 2. Cut Boss #1 Ban sighting (wi === 0)
    rec(
        "function seedScene(wb, wi) { if (wi === 0 && wb !== 'sento') return;" in src
        and "(wi === 2 || wb === 'sento')" in src
        and "(wi === 0 || wi === 2 || wb === 'sento')" not in src,
        "static_ban_cut_boss1_sighting",
        "seedScene wi===0 removed from exitWatch and guarded in seedScene"
    )

    # 3. Ban #3 doorway entrance (no wall spawn [p[0], p[1] - 34], no 4-12s random timer)
    rec(
        "function banDoorways()" in src
        and "function pickBanDoorway(r, maxDist)" in src
        and "function banHideStreet(hide)" in src
        and "function banStageAoi(r, p)" in src
        and "put('chbBan', 'enforcer', [p[0], p[1] - 34]" not in src
        and "W.chbTW = 4 + Math.random() * 8" not in src,
        "static_ban3_doorway_entrance_no_wall_spawn",
        "banDoorways/pickBanDoorway/banHideStreet/banStageAoi wired; wall spawn & 4-12s random timer removed"
    )

    # 4. Ban #2/#3 post-battle stance rule: both kneel on loss, both stand on Easter-egg win
    rec(
        "if (eg) { kneel(0, 'ryo'); kneel(0, 'aoi'); aoiUp(); } else { kneel(1, 'ryo'); kneel(1, 'aoi'); }" in src
        and "banWalkOff(b, function () { kneel(0, 'ryo'); kneel(0, 'aoi');" in src,
        "static_ban_post_battle_stance_rule",
        "Ryo & Aoi both kneel facing Ban on loss; both stay standing on Easter-egg win"
    )

    # 5. Gym exit soft-lock fix + spawn_always_walkable + ring centering & auto-exit
    rec(
        "function c2EnsureWalkable(x, y, preferDy)" in src
        and "root.c2EnsureWalkable = c2EnsureWalkable;" in src
        and "k === 'gym' && typeof C2W !== 'undefined' && C2W && C2W.doors && C2W.doors.gym" in src
        and "opt.spar = function () { c2RingFight(); };" in src
        and "g38RingBack()" in src,
        "static_gym_spawn_always_walkable_and_ring_polish",
        "c2EnsureWalkable in c2Out/c2StepOut; ring Enhance cards uses c2RingFight + g38RingBack auto-exit"
    )

    # 6. Hotel 7F elevator exemption, collision-free lobby mover, no_orphan_talk_bubbles
    rec(
        "var EXEMPT_PORTAL_RE =" in src
        and "function isExemptPortal(D, sp)" in src
        and "function hrRoute(s, t)" in src
        and "function npcAliveVisible(s)" in src
        and "t.el.dataset.orphanHidden = '1'" in src,
        "static_hotel_portal_exemption_lobby_mover_no_orphan_bubbles",
        "isExemptPortal + hrRoute + npcAliveVisible wired"
    )

    # 7. Permanent static rule banning any non-absolute .dslot CSS declaration
    bad_dslot = []
    css_src = '\n'.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>', src))
    css_src = re.sub(r'/\*[\s\S]*?\*/', '', css_src)
    for chunk in css_src.split('}'):
        if '{' not in chunk:
            continue
        sel_raw, body = chunk.rsplit('{', 1)
        if '.dslot' not in sel_raw:
            continue
        sel = sel_raw.strip()
        pm = re.search(r'position\s*:\s*([a-zA-Z-]+)', body)
        if pm and pm.group(1).lower() != 'absolute':
            # Allow child selectors like '.dslot .plus' where .dslot is an ancestor, not the subject
            parts = [s.strip() for s in sel.split(',')]
            for pt in parts:
                if re.search(r'\.dslot(?:\.[a-zA-Z0-9_-]+)*(?::[a-zA-Z0-9_-]+)?\s*$', pt):
                    bad_dslot.append(f"{pt} {{ position:{pm.group(1)} }}")
    rec(
        len(bad_dslot) == 0,
        "static_ban_non_absolute_dslot",
        "0 non-absolute .dslot rules" if not bad_dslot else "BAD: " + "; ".join(bad_dslot)
    )

    # 8. Codex unlocks: SAVE.gsk backfill + opnGrant->cxSeen + Ch 2 Tips/Tutorials
    rec(
        "Object.keys(SAVE.gsk || {}).forEach(function (k) { if (SAVE.gsk[k]) mark('gsk_' + k); });" in src
        and "if (typeof cxSeen === 'function') cxSeen('gsk_' + k, true);" in src
        and "if (c2e.hideTip) mark('tip_c2hide');" in src
        and "if (c2e.called) mark('tip_c2call');" in src
        and "mark('tip_dpsafe');" in src
        and "mark('tip_c2counter');" in src
        and ("if (typeof cxSeen === 'function') cxSeen('tip_' + k, true);" in src
             or ("var ck = k === 'safe_rest' ? 'safe' : k;" in src
                 and "if (typeof cxSeen === 'function') cxSeen('tip_' + ck, true);" in src)),
        "static_codex_gsk_and_ch2_tips_unlocks",
        "SAVE.gsk backfill, opnGrant cxSeen, and all Ch 2 Tips/Tutorials backfills wired"
    )

    # 9. Version / build constants untouched vs origin/main
    base = git_show(site, 'index.html')
    if base:
        b_now = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', src)
        b_old = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', base)
        v_now = re.search(r'id=["\']ver["\'][^>]*>[^<]*', src)
        v_old = re.search(r'id=["\']ver["\'][^>]*>[^<]*', base)
        rec(
            gg291_version_rule(src, base)[0],
            "static_build_version_untouched",
            "title .vtag, #ver and window.FFF_BUILD show the same version, not lower than origin/main"
        )
    else:
        rec(True, "static_build_version_untouched", "origin/main unavailable; skipped diff")

    # 10. Companion Aoi pathing, Ban redirect trail/hold, and doorPinAoi room-change safety nets
    rec(
        "function followLineOk(" in src
        and "function followSnapBeside(" in src
        and "if (bossHoldStill() || W.chbTrack || W.chbKeepBan || W.g38Ring)" in src
        and "var curRid = W.inside ? W.inside.id : ''; if (!W.aoi || W.aoi !== a || curRid !== rid" in src
        and "W.chbTrack = 0; W.chbKeepEnf = 0; W.chbKeepBlk = 0; W.chbKeepBan = 0;" in src
        and "function aoiOkAt(" in src
        and "function aoiBoxOverlap(" in src
        and "OUT: { r: [955, 505, 1], a: [1015, 508, 1] }" in src
        and "[1680, 348, 2252, 646], [1680, 864, 1976, 1102]," in src,
        "static_aoi_companion_pathing_and_doorpin_safety",
        "followLineOk + followSnapBeside + Ban hold + doorPinAoi room-change cancel + release() chbTrack reset wired"
    )


POSE_JS = """
              function poseOf(sp, b) { if (!sp || !sp.el) return null; var e = sp.el, bg = e.style.backgroundImage || '';
                var sheet = (bg.split('/').pop() || '').split('.')[0];
                var bs = (e.style.backgroundSize || '').split(' ').map(parseFloat), bp = (e.style.backgroundPosition || '').split(' ').map(parseFloat);
                var rows = 4, rowH = bs[1] ? bs[1] / rows : 0;
                var row = rowH ? Math.round((Math.abs(bp[1]) - 2.5 * (rowH / 91.375)) / rowH) : -1;
                var want = b ? (b.x < sp.x ? 1 : 2) : -1;
                return { sheet: sheet, row: row, dir: sp.dir, wantDir: want, kneelSheet: /_sparkn$/.test(sheet), kn: e.dataset.kn || '',
                  sideKneel: /_sparkn$/.test(sheet) && (row === 1 || row === 2) && row === want,
                  facesBan: sp.dir === want,
                  banToSide: b ? (Math.abs(b.x - sp.x) >= 60 && Math.abs(b.x - sp.x) > Math.abs(b.y - sp.y)) : false,
                  standing: !e.dataset.kn && !/_sparkn$/.test(sheet) }; }
"""

async def live_checks(site, capture):
    sys.path.insert(0, HERE)
    from sclib import boot_ch2, J
    from playwright.async_api import async_playwright

    errs = []
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch2(p, site, errs, dpr=2)
        try:
            # --- 1. Ban #3 Doorway Entrance, Ambush Polish, Lesson Swap & Boss #1 Sighting Cut ---
            ban_door = await J(pg, """(() => {
              var e = c2S().e;
              e.huntOn = 1; e.hbDone = 1; e.banL1 = 1; e.banL2 = 1; e.banL3 = 0; e.banDue = 3;
              e.banSpot = [400, 3300];
              SAVE.c2les = { assist: 1, sneak: 1 };
              c2Go('town', [2180, 2690, 1]);
              W.cut = false; W.dlg = false; W.busy = false; W.fading = false; W.c2busy = 0; W.c2lesBusy = 0; W.chbBusy = 0; W.chbTrack = 0; W.cool = 0;
              var rows = typeof c2LessonRows === 'function' ? c2LessonRows().map(function(x){ return x.id; }) : [];
              var beforeSeed = !!e.seed_depot;
              CH2BAN.seedScene('depot', 0);
              var afterSeed = !!e.seed_depot;
              var door = CH2BAN.pickBanDoorway(W.ryo, 260);
              CH2BAN.trackScene(3, door);
              var ban = W.c2n && W.c2n.chbBan;
              var visBans = [].slice.call(document.querySelectorAll('#world .wsp')).filter(function(el){
                return (el.dataset && el.dataset.who === 'enforcer') && el.style.visibility !== 'hidden' && el.style.display !== 'none';
              }).length;
              var visOtherNpcs = [].slice.call(document.querySelectorAll('#world .wsp.c2npc, #world .wsp.c2cit')).filter(function(el){
                if (el.dataset && (el.dataset.who === 'enforcer' || el.dataset.banKeep === '1')) return false;
                return el.style.visibility !== 'hidden' && el.style.display !== 'none';
              }).length;
              var aoiVis = !!(W.aoi && W.aoi.el && W.aoi.el.style.visibility !== 'hidden' && W.aoi.el.style.display !== 'none');
              var sp = CH2BAN._lastSpawn || (ban ? [ban.x, ban.y] : null);
              return {
                lessonOrder: rows,
                boss1SeedCut: (!beforeSeed && !afterSeed),
                doorId: CH2BAN._lastDoor,
                doorKind: door ? door.kind : null,
                spawnOkAt: sp ? okAt(sp[0], sp[1]) : false,
                visibleBanCount: visBans,
                visibleOtherNpcCount: visOtherNpcs,
                aoiVisible: aoiVis,
                aoiOkAt: W.aoi ? okAt(W.aoi.x, W.aoi.y) : false
              };
            })()""")
            await pg.wait_for_timeout(2600)
            rec(
                ban_door.get('lessonOrder') == ['assist', 'sneak', 'cover'],
                "live_ban_lesson_order_assist_sneak_cover",
                str(ban_door.get('lessonOrder'))
            )
            rec(
                ban_door.get('boss1SeedCut') is True,
                "live_ban_boss1_sighting_cut",
                "seedScene('depot', 0) ignored"
            )
            rec(
                bool(ban_door.get('doorId'))
                and ban_door.get('doorId') != 'n13gekko'
                and ban_door.get('spawnOkAt') is True
                and ban_door.get('visibleBanCount') == 1
                and ban_door.get('visibleOtherNpcCount') == 0
                and ban_door.get('aoiVisible') is True
                and ban_door.get('aoiOkAt') is True,
                "live_ban3_doorway_emergence_and_ambush_exact_counts",
                str(ban_door)
            )
            if capture:
                SHOTS['01_ban3_doorway'] = await pg.screenshot()

            # --- 2. Ban #2 & #3 Post-Battle Stance Rule (kneel on loss, stand on win) ---
            stance_loss = await J(pg, """(() => {
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              CH2BAN.track(2, false);
              var r = W.ryo, a = W.aoi, b = W.c2n && W.c2n.chbBan;
""" + POSE_JS + """
              var visBans = [].slice.call(document.querySelectorAll('#world .wsp')).filter(function(el){
                return (el.dataset && el.dataset.who === 'enforcer') && el.style.visibility !== 'hidden' && el.style.display !== 'none';
              }).length;
              var banOk = b ? okAt(b.x, b.y) : false;
              var aoiVis = !!(a && a.el && a.el.style.visibility !== 'hidden' && a.el.style.display !== 'none');
              return { ryo: poseOf(r, b), aoi: poseOf(a, b), visibleBanCount: visBans, banWalkable: banOk, aoiVisible: aoiVis,
                ban: b ? [Math.round(b.x), Math.round(b.y)] : null, ryoAt: [Math.round(r.x), Math.round(r.y)] };
            })()""")
            await pg.wait_for_timeout(600)
            if capture:
                SHOTS['02_ban_kneel_loss'] = await pg.screenshot()

            stance_win = await J(pg, """(() => {
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              var r = W.ryo, a = W.aoi, b = W.c2n && W.c2n.chbBan;
""" + POSE_JS + """
              var res = {};
              CH2BAN.track(3, false);
              b = W.c2n && W.c2n.chbBan;
              res.loss3Ryo = poseOf(r, b); res.loss3Aoi = poseOf(a, b);
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              /* Easter-egg win staging: Ban to the side, Ryo & Aoi stay standing and face him */
              CH2BAN.banStagePost(true);
              b = W.c2n && W.c2n.chbBan;
              res.winRyo = poseOf(r, b); res.winAoi = poseOf(a, b);
              CH2BAN.release();
              return res;
            })()""")

            def kneel_ok(pz):
                return bool(pz) and pz.get('sideKneel') is True and pz.get('facesBan') is True and pz.get('banToSide') is True

            def stand_ok(pz):
                return bool(pz) and pz.get('standing') is True and pz.get('facesBan') is True and pz.get('banToSide') is True

            rec(
                kneel_ok(stance_loss.get('ryo'))
                and kneel_ok(stance_loss.get('aoi'))
                and stance_loss.get('visibleBanCount') == 1
                and stance_loss.get('banWalkable') is True
                and stance_loss.get('aoiVisible') is True
                and kneel_ok(stance_win.get('loss3Ryo'))
                and kneel_ok(stance_win.get('loss3Aoi'))
                and stand_ok(stance_win.get('winRyo'))
                and stand_ok(stance_win.get('winAoi')),
                "live_ban2_ban3_post_battle_stance_rule",
                str({'loss2': stance_loss, 'loss3_win': stance_win})
            )

            # --- 3. Kurogane Boxing Gym Exit (spawn_always_walkable) + Ring Centering & Auto Exit ---
            gym_res = await J(pg, """(() => {
              var out = { doors: {}, badDoors: [] };
              c2Go('town', [910, 2680, 0]);
              Object.keys(C2W.doors || {}).forEach(function(k){
                var d = (k === 'gym') ? C2W.doors.gym : c2DoorOf(k);
                var o = (d && d.out) || [d.at[0], d.at[1] + 30];
                c2StepOut(d, o);
                var rok = okAt(W.ryo.x, W.ryo.y), aok = okAt(W.aoi.x, W.aoi.y);
                out.doors[k] = { rok: rok, aok: aok, rx: Math.round(W.ryo.x), ry: Math.round(W.ryo.y) };
                if (!rok || !aok) out.badDoors.push(k);
              });
              var fixed = c2EnsureWalkable(910, 2500, 1);
              out.fallbackOk = okAt(fixed[0], fixed[1]);
              out.fallbackPt = fixed.map(Math.round);

              c2Go('gym', [740, 700, 3]);
              g38Put(W.ryo, G38.RING.r[0], G38.RING.r[1], 2);
              g38Put(W.aoi, G38.RING.a[0], G38.RING.a[1], 1);
              W.g38Ring = 1;
              camera(true);
              out.inRingRyo = g38InRing(W.ryo);
              out.inRingAoi = g38InRing(W.aoi);
              out.visibleGenjiCount = [].slice.call(document.querySelectorAll('#world .wsp.c2npc')).filter(function(el){
                return el.dataset && el.dataset.who === 'kurogane' && el.style.visibility !== 'hidden';
              }).length;
              return out;
            })()""")
            await pg.wait_for_timeout(300)
            if capture:
                SHOTS['03_gym_ring'] = await pg.screenshot()

            await J(pg, "g38RingBack()")
            await pg.wait_for_timeout(1200)
            gym_after = await J(pg, """(() => ({
              inRingRyo: g38InRing(W.ryo),
              inRingAoi: g38InRing(W.aoi),
              rx: Math.round(W.ryo.x), ry: Math.round(W.ryo.y)
            }))()""")
            rec(
                len(gym_res.get('badDoors') or []) == 0
                and gym_res.get('fallbackOk') is True
                and gym_res.get('inRingRyo') is True
                and gym_res.get('inRingAoi') is True
                and gym_res.get('visibleGenjiCount') == 1
                and gym_after.get('inRingRyo') is False
                and gym_after.get('inRingAoi') is False,
                "live_gym_spawn_always_walkable_and_ring_auto_exit",
                str({'badDoors': gym_res.get('badDoors'), 'fallback': gym_res.get('fallbackPt'), 'genji': gym_res.get('visibleGenjiCount'), 'afterExit': gym_after})
            )

            # --- 4. Kitsune Hotel 7F Elevator (0 swinging doors) + Lobby Walk + No Orphan Talk Bubbles ---
            hup_res = await J(pg, """(() => {
              c2Go('hup');
              var bdoors = [].slice.call(document.querySelectorAll('.wprop.bdoor'));
              var ex = window.FFF_BDOOR_ALL && FFF_BDOOR_ALL.isExemptPortal;
              return {
                hupBdoorCount: bdoors.length,
                exemptHrDown: !!(ex && ex(null, 'hr_down')),
                exemptElev: !!(ex && ex(null, 'gw_d_chamb_elev')),
                exemptStair: !!(ex && ex(null, 'gw_d_lob_stair')),
                exemptShut: !!(ex && ex(null, 's2_d_shut')),
                exemptArch: !!(ex && ex(null, 'hall_arch'))
              };
            })()""")
            await pg.wait_for_timeout(300)
            if capture:
                SHOTS['04_hotel_7f_elev'] = await pg.screenshot()

            hotel_res = await J(pg, """(() => {
              c2Go('hotel');
              W.ryo.x = 640; W.ryo.y = 400; place(W.ryo, 0);
              var pts = window.FFF_HR && FFF_HR.routeOf ? FFF_HR.routeOf(W.ryo, [1110, 310]) : [];
              var blocks = (INT.c2_nq_hotel && INT.c2_nq_hotel.block) || [];
              var hitSolid = false;
              var prev = [W.ryo.x, W.ryo.y];
              for (var i = 0; i < pts.length; i++) {
                var cur = pts[i];
                for (var s = 0; s <= 10; s++) {
                  var sx = prev[0] + (cur[0] - prev[0]) * s / 10;
                  var sy = prev[1] + (cur[1] - prev[1]) * s / 10;
                  for (var b = 0; b < blocks.length; b++) {
                    var r = blocks[b];
                    if (sx > r[0] + 4 && sx < r[2] - 4 && sy > r[1] + 4 && sy < r[3] - 4) hitSolid = true;
                  }
                }
                prev = cur;
              }
              if (window.FFF_BUB && FFF_BUB.bub) FFF_BUB.bub();
              var liveTalk = [].slice.call(document.querySelectorAll('#wtags .wtag.talk')).filter(function(el){ return getComputedStyle(el).display !== 'none'; }).length;
              var clerk = W.c2n && W.c2n.nq;
              if (clerk && clerk.el) clerk.el.style.visibility = 'hidden';
              if (window.FFF_BUB && FFF_BUB.bub) FFF_BUB.bub();
              var hiddenTalk = [].slice.call(document.querySelectorAll('#wtags .wtag.talk')).filter(function(el){ return getComputedStyle(el).display !== 'none'; }).length;
              if (clerk && clerk.el) clerk.el.style.visibility = '';
              if (window.FFF_BUB && FFF_BUB.bub) FFF_BUB.bub();
              return {
                routeLen: pts.length,
                routeHitSolid: hitSolid,
                liveTalkCount: liveTalk,
                orphanTalkWhenNpcHidden: hiddenTalk
              };
            })()""")
            rec(
                hup_res.get('hupBdoorCount') == 0
                and hup_res.get('exemptHrDown') is True
                and hup_res.get('exemptElev') is True
                and hup_res.get('exemptStair') is True
                and hup_res.get('exemptShut') is True
                and hup_res.get('exemptArch') is True,
                "live_hotel_7f_no_swinging_door_and_portal_exemptions",
                str(hup_res)
            )
            rec(
                hotel_res.get('routeLen', 0) >= 1
                and hotel_res.get('routeHitSolid') is False
                and hotel_res.get('liveTalkCount') == 1
                and hotel_res.get('orphanTalkWhenNpcHidden') == 0,
                "live_hotel_lobby_collision_free_walk_and_no_orphan_bubbles",
                str(hotel_res)
            )

            # --- 5. Equipment .dslot Fix + Permanent 390x844 Menu Viewport-Bounds Check (All Tabs, Ryo & Aoi) ---
            menu_res = await J(pg, """(() => {
              c2Go('town', [910, 2680, 0]);
              var tabs = ['home', 'player', 'deck', 'equip', 'bag', 'journal', 'map', 'codex', 'set', 'saves'];
              var violations = [];
              var dslotSnap = {};
              ['ryo', 'aoi'].forEach(function(who){
                if (typeof switchChar === 'function' && SAVE.act !== who) switchChar(who);
                tabs.forEach(function(tab){
                  pause(tab);
                  if (tab === 'deck') { var wcD = document.getElementById('wcards'); if (wcD) wcD.className = ''; }
                  if (tab !== 'set') { var stEl = document.getElementById('settings'); if (stEl && stEl.classList.contains('on')) { stEl.classList.remove('on'); try { UI.show('world'); } catch (eU) {} W.on = true; } }
                  var sw = document.documentElement.scrollWidth;
                  if (sw > 390) violations.push(who + ':' + tab + ':overflow=' + sw);
                  if (tab === 'equip') {
                    var ds = [].slice.call(document.querySelectorAll('#wpause .dslot'));
                    dslotSnap[who] = ds.map(function(el){
                      var r = el.getBoundingClientRect();
                      var pos = getComputedStyle(el).position;
                      if (pos !== 'absolute') violations.push(who + ':dslot:pos=' + pos);
                      if (r.left < 8 || r.right > 382) violations.push(who + ':dslot:' + el.className + ':L' + Math.round(r.left) + ',R' + Math.round(r.right));
                      return { cls: el.className, pos: pos, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) };
                    });
                  }
                  var items = [].slice.call(document.querySelectorAll('#wpause .ph-card, #wpause .dslot'));
                  items.forEach(function(el){
                    var r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) return;
                    if (r.left < 8 || r.right > 382) violations.push(who + ':' + tab + ':' + el.className + ':L' + Math.round(r.left) + ',R' + Math.round(r.right));
                  });
                });
              });
              if (typeof switchChar === 'function' && SAVE.act !== 'ryo') switchChar('ryo');
              pause('equip');
              
              var wcEnd = document.getElementById('wcards'); if (wcEnd) wcEnd.className = '';
              var stEnd = document.getElementById('settings'); if (stEnd && stEnd.classList.contains('on')) { stEnd.classList.remove('on'); try { UI.show('world'); } catch (eU) {} W.on = true; }
              var topEq = document.elementFromPoint(195, 420), topId = '';
              while (topEq) { if (topEq.id) { topId = topEq.id; break; } topEq = topEq.parentElement; }
              var wcOn = !!(document.getElementById('wcards') && document.getElementById('wcards').classList.contains('on'));
              return { violations: violations, dslots: dslotSnap, topAtCenter: topId, wcardsOpen: wcOn, equipText: (document.getElementById('wpause').innerText || '').slice(0, 30) };
            })()""")
            await pg.wait_for_timeout(250)
            if capture:
                SHOTS['05_equip_390x844'] = await pg.screenshot()

            rec(
                len(menu_res.get('violations') or []) == 0
                and len((menu_res.get('dslots') or {}).get('ryo') or []) >= 3
                and len((menu_res.get('dslots') or {}).get('aoi') or []) >= 3
                and menu_res.get('wcardsOpen') is False
                and menu_res.get('topAtCenter') == 'wpause'
                and 'Equipment' in str(menu_res.get('equipText')),
                "live_menu_390x844_viewport_bounds_all_tabs_ryo_and_aoi",
                "viol=" + str(menu_res.get('violations')) + " top=" + str(menu_res.get('topAtCenter')) + " wcards=" + str(menu_res.get('wcardsOpen')) + " title=" + str(menu_res.get('equipText')).replace(chr(10), ' ')
            )

            # --- 6. Codex Unlock Fixes: Gang Moves (SAVE.gsk) + Ch 2 Tips / Tutorials ---
            codex_res = await J(pg, """(() => {
              var e = c2S().e;
              e.gymIn = 1; e.genji = 1; e.hideTip = 1; e.called = 1; e.dclockSeen = 1;
              SAVE.c2les = { assist: 1, sneak: 1, cover: 1 };
              SAVE.gsk = { alley: 1, cheap: 1, hanabi: 1 };
              cxBackfill();
              var rows = CX2.rows('guide', '2');
              var byId = {};
              rows.forEach(function(r){ byId[r.id] = r.ok; });
              var want = ['gsk_alley', 'gsk_cheap', 'gsk_hanabi', 'tip_c2map', 'tip_c2hq', 'tip_c2hide', 'tip_c2counter', 'tip_dpsafe', 'tip_c2call', 'tech_assist', 'tech_sneak', 'tech_cover', 'tech_evolve'];
              var missing = want.filter(function(k){ return !byId[k]; });
              
              var wcC = document.getElementById('wcards'); if (wcC) wcC.className = '';
              CX2.open('guide', '2');
              var topC = document.elementFromPoint(195, 420), topCId = '';
              while (topC) { if (topC.id) { topCId = topC.id; break; } topC = topC.parentElement; }
              return { topAtCenter: topCId, wcardsOpen: !!(wcC && wcC.classList.contains('on')), missing: missing, unlockedCount: rows.filter(function(r){ return r.ok; }).length, totalCount: rows.length };
            })()""")
            await pg.wait_for_timeout(300)
            if capture:
                SHOTS['06_codex_guide_ch2'] = await pg.screenshot()

            rec(
                len(codex_res.get('missing') or []) == 0,
                "live_codex_gsk_and_ch2_tips_unlocked",
                str(codex_res)
            )

            # --- 6b. Frame-by-frame Ryo & Aoi Coordinate Checks (Real Walking & Transitions, No Fake Teleports) ---
            await J(pg, '''(() => {
              if (typeof close === 'function') close();
              var wp = document.getElementById('wpause'); if (wp) wp.className = '';
              var wc = document.getElementById('wcards'); if (wc) wc.className = '';
              var st = document.getElementById('settings'); if (st) st.classList.remove('on');
              try { UI.show('world'); } catch (eU) {}
              W.on = true; W.paused = false; W.dlg = false; W.cut = false; W.busy = false;
              window.__AOI_REC = { on: true, tag: 'init', samples: [], raf: 0 };
              function tickRec() {
                var R = window.__AOI_REC;
                if (!R || !R.on) return;
                try {
                  var r = W.ryo, a = W.aoi;
                  if (r && a && !W.fading) {
                    var room = W.inside ? W.inside.id : 'overworld';
                    var dist = Math.hypot(r.x - a.x, r.y - a.y);
                    var rok = typeof okAt === 'function' ? !!okAt(r.x, r.y) : true;
                    var aok = typeof okAt === 'function' ? !!okAt(a.x, a.y) : true;
                    R.samples.push({
                      tag: R.tag, room: room,
                      rx: Math.round(r.x), ry: Math.round(r.y),
                      ax: Math.round(a.x), ay: Math.round(a.y),
                      rok: rok, aok: aok, dist: Math.round(dist),
                      rMoving: !!r.moving, aMoving: !!a.moving,
                      scripted: !!(W.cut || W.chbTrack || W.chbKeepBan || W.g38Ring), inRing: !!(W.g38Ring && typeof g38InRing === 'function' && g38InRing(a))
                    });
                  }
                } catch (eR) {}
                R.raf = requestAnimationFrame(tickRec);
              }
              window.__AOI_REC.raf = requestAnimationFrame(tickRec);
              window.__walkReal = function(tx, ty) {
                if (!W.ryo) return false;
                var pts = null;
                try { if (typeof c2Route === 'function' && W.inside && typeof c2On === 'function' && c2On()) pts = c2Route(W.ryo.x, W.ryo.y, tx, ty, 1); } catch (e1) {}
                if (!pts || !pts.length) { try { if (typeof findPath === 'function') pts = findPath(W.ryo.x, W.ryo.y, tx, ty); } catch (e2) {} }
                if (!pts || !pts.length) pts = [[tx, ty]];
                W.path = pts; W.goal = pts[pts.length - 1];
                return true;
              };
            })()''')

            # (a) Ban #3 doorway redirect & ambush + post-battle via real walk toward n13gekko
            await J(pg, '''(() => {
              var e = c2S().e;
              e.huntOn = 1; e.hbDone = 1; e.banL1 = 1; e.banL2 = 1; e.banL3 = 0; e.banDue = 3;
              e.banSpot = [400, 3300];
              SAVE.c2les = { assist: 1, sneak: 1 };
              W.chbTrack = 0; W.chbKeepBan = 0; W.cut = false; W.dlg = false; W.busy = false; W.c2busy = 0; W.chbBusy = 0; W.cool = 0;
              /* Start just outside Ban doorway trigger radius near n13gekko, then walk naturally into range */
              var sp = (INT.c2_town && INT.c2_town.spots || []).filter(function(s){ return s.id === 'n13gekko'; })[0];
              var gx = sp ? sp.at[0] : 2180, gy = sp ? sp.at[1] : 2650;
              var startX = gx - 290, startY = gy + 40;
              if (typeof c2EnsureWalkable === 'function') { var p0 = c2EnsureWalkable(startX, startY, 1); startX = p0[0]; startY = p0[1]; }
              c2Go('town', [startX, startY, 2]);
              window.__AOI_REC.tag = 'ban3_walk_and_ambush';
              window.__walkReal(gx - 120, gy + 40);
            })()''')
            await pg.wait_for_timeout(2400)
            # Trigger Ban #2 post-battle kneel & Ban #3 post-battle beat while recording frames
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'ban2_post_battle';
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              CH2BAN.track(2, false);
            })()''')
            await pg.wait_for_timeout(700)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'ban3_post_battle';
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              CH2BAN.track(3, false);
            })()''')
            await pg.wait_for_timeout(700)
            await J(pg, '''(() => {
              if (typeof close === 'function') close();
              W.dlg = false; W.cut = false;
              CH2BAN.release();
            })()''')

            # (b) Kurogane Boxing Gym: real g38IntoRing() -> real g38RingBack() -> walk to exit door & exit to street
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'gym_enter_and_ring';
              c2Go('gym', [640, 820, 3]);
            })()''')
            await pg.wait_for_timeout(800)
            await J(pg, '''(() => { g38IntoRing(); })()''')
            await pg.wait_for_timeout(3600)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'gym_ring_exit';
              g38RingBack();
            })()''')
            await pg.wait_for_timeout(1200)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'gym_walk_to_door';
              window.__walkReal(640, 875);
            })()''')
            await pg.wait_for_timeout(1600)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'gym_exit_to_town';
              c2Out('gym');
            })()''')
            await pg.wait_for_timeout(1000)

            # (c) Kitsune Hotel lobby walk -> 7F walk -> real elevator hr_down back to lobby -> lobby walk
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'hotel_lobby_walk';
              c2Go('hotel', [640, 820, 3]);
              window.__walkReal(640, 440);
            })()''')
            await pg.wait_for_timeout(1600)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'hotel_7f_walk';
              c2Go('hup');
              window.__walkReal(900, 340);
            })()''')
            await pg.wait_for_timeout(1200)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'hotel_7f_elev_down';
              var sp = (INT.c2_nq_hup && INT.c2_nq_hup.spots || []).filter(function(s){ return s.id === 'hr_down'; })[0];
              if (sp) intAct(sp);
            })()''')
            await pg.wait_for_timeout(1200)
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'hotel_lobby_after_elev';
              window.__walkReal(640, 460);
            })()''')
            await pg.wait_for_timeout(1800)

            # (d) Kitsune-no-Yu Bath Hall tubs: real walking around both big tub [1700,360,2240,600] and small tub [1700,880,1960,1060]
            await J(pg, '''(() => {
              window.__AOI_REC.tag = 'bath_hall_tubs_walk';
              var e = c2S().e;
              e.run_fac = 'arc'; e.seal_sento = 1; e.down_bat = 1; e.gg279PostGodaDone = 1;
              e.nq = e.nq || {}; e.nq.won = { nw: 1, kissa: 1, yards: 1 };
              c2Go('sento', [1650, 720, 2]);
              window.__walkReal(2060, 660);
            })()''')
            await pg.wait_for_timeout(1800)
            await J(pg, '''(() => {
              window.__walkReal(2060, 1080);
            })()''')
            await pg.wait_for_timeout(1800)
            await J(pg, '''(() => {
              window.__walkReal(1660, 1100);
            })()''')
            await pg.wait_for_timeout(1800)

            aoi_audit = await J(pg, '''(() => {
              var R = window.__AOI_REC;
              R.on = false;
              try { cancelAnimationFrame(R.raf); } catch (eC) {}
              var blocked = [], overlaps = [], drifted = [], maxDist = 0, minWalkDist = 9999;
              R.samples.forEach(function(s) {
                if (s.dist > maxDist) maxDist = s.dist;
                if (!s.aok && !s.inRing) blocked.push(s);
                if (!s.scripted) {
                  if (s.dist < minWalkDist) minWalkDist = s.dist;
                  if (Math.abs(s.ax - s.rx) < 34 && Math.abs(s.ay - s.ry) < 88) overlaps.push(s);  /* true 2D sprite-box overlap */
                }
                if (!s.scripted && s.dist > 120) drifted.push(s);
              });
              var byTag = {};
              R.samples.forEach(function(s) { byTag[s.tag] = (byTag[s.tag] || 0) + 1; });
              return {
                totalFrames: R.samples.length,
                byTag: byTag,
                maxDist: maxDist,
                minWalkDist: minWalkDist === 9999 ? null : minWalkDist,
                blockedCount: blocked.length,
                blockedSample: blocked.slice(0, 3),
                overlapCount: overlaps.length,
                overlapSample: overlaps.slice(0, 3),
                driftedCount: drifted.length,
                driftedSample: drifted.slice(0, 3)
              };
            })()''')
            rec(
                aoi_audit.get('totalFrames', 0) >= 60
                and aoi_audit.get('blockedCount') == 0
                and aoi_audit.get('overlapCount') == 0
                and aoi_audit.get('driftedCount') == 0,
                "live_frame_by_frame_aoi_coords_ban_gym_hotel",
                str({k: aoi_audit[k] for k in ('totalFrames','maxDist','minWalkDist','blockedCount','overlapCount','driftedCount','blockedSample','overlapSample','driftedSample')})
            )

            # --- 7. Zero console / page errors ---
            rec(len(errs) == 0, "live_zero_console_errors", "0 errors" if not errs else "; ".join(errs[:5]))

            if capture and SHOTS:
                from PIL import Image, ImageDraw
                keys = list(SHOTS.keys())
                imgs = [Image.open(io.BytesIO(SHOTS[k])) for k in keys]
                w, h = imgs[0].size
                cols = 3
                rows_n = (len(imgs) + cols - 1) // cols
                pad = 16
                sheet = Image.new('RGB', (cols * w + (cols + 1) * pad, rows_n * h + (rows_n + 1) * pad + 40), (14, 18, 28))
                dr = ImageDraw.Draw(sheet)
                dr.text((pad, 10), "GG-279 Release 3B - 390x844 Live Visual QA Sheet", fill=(245, 224, 150))
                for idx_i, (k, im) in enumerate(zip(keys, imgs)):
                    cx = pad + (idx_i % cols) * (w + pad)
                    cy = 40 + pad + (idx_i // cols) * (h + pad)
                    sheet.paste(im, (cx, cy))
                    dr.rectangle([cx, cy, cx + 320, cy + 28], fill=(10, 14, 24))
                    dr.text((cx + 8, cy + 6), k, fill=(255, 232, 160))
                os.makedirs(os.path.dirname(os.path.abspath(capture)), exist_ok=True)
                sheet.save(capture)
                print("SAVED_SHEET " + capture, flush=True)
        finally:
            await br.close()
            srv.shutdown()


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
    print(f"SUMMARY pass={pas} warn=0 fail={fail}", flush=True)
    print("GG-279 RELEASE 3B CHECK: %d PASS / 0 WARN / %d FAIL" % (pas, fail), flush=True)
    sys.exit(0 if fail == 0 else 1)


if __name__ == '__main__':
    main()
