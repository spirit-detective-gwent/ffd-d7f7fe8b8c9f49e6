#!/usr/bin/env python3
"""Release-gate regression check: Boss Phase 1 overworld effects (Spirit Crack,
aura, sigil, props) must never leak outside their allowlisted boss room.

Background:
  Commit 1fc4824f added bossPhase1Act() for the 5 Ch1 bosses (mb_lib, mb_art,
  mb_cafe, mb_field, gouki). Those effects append .p1-crack / .p1-aura /
  .p1-sigil / .p1-prop to the active sprite layer (#wisp indoors), but
  bossPhase1CleanWorld() only cleaned #wsp (outdoor layer) and intClear() did
  not clear .p1-* elements. That left Mizuno's Spirit Crack and purple aura
  permanently visible on the floor of the School Hallway (near the Nurse's
  Office) and every other interior visited after the Library fight.

Verifies:
  1. Static guards in index.html:
     - BOSS_P1_ACT entries define explicit room allowlists (rooms: [...])
     - bossPhase1CleanWorld cleans #world (covering both #wsp and #wisp)
     - intClear() invokes bossPhase1CleanWorld()
     - bossPhase1Act() refuses to spawn outside its allowlisted room(s)
  2. Live headless Playwright (390x844, 1x):
     - Library Archive (dl_archive): Mizuno's Phase 1 Spirit Crack (.p1-crack)
       and aura (.p1-aura) DO spawn during the pre-fight intro.
     - Once the Mizuno battle begins, 0 .p1-* elements remain in #world/#wisp/#wsp.
     - Walking/loading non-boss scenes after the Library fight (hall, room, c1a,
       c1b, outdoor campus) shows 0 .p1-* / crack_idle / boss portal elements.
     - Attempting bossPhase1Act('mb_lib') while in 'hall' is blocked by the
       scene-id guard and spawns 0 elements.

Usage:
  /workspace/pwenv/bin/python tools/scene_check/boss_p1_scene_leak_check.py --site . [--proof-dir DIR]
"""
import argparse
import asyncio
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

P1_LEAK_SEL = (
    "#world .p1-dim, #world .p1-flash, #world .p1-speedlines, "
    "#world .p1-sigil, #world .p1-crack, #world .p1-wave, "
    "#world .p1-aura, #world .p1-prop, #world .p1-dust, #world .p1-ghost"
)


def static_checks(site, check):
    idx_path = os.path.join(site, "index.html")
    with open(idx_path, "r", encoding="utf-8") as f:
        src = f.read()

    # 1. BOSS_P1_ACT room allowlists
    m_act = re.search(r"var BOSS_P1_ACT\s*=\s*\{([\s\S]*?)\n\};", src)
    act_body = m_act.group(1) if m_act else ""
    expected_rooms = {
        "mb_lib": "dl_archive",
        "mb_art": "am_stage",
        "mb_cafe": "cf_dining",
        "mb_field": "sf_track",
        "gouki": "gy_arena",
    }
    missing_rooms = []
    for boss_id, room_id in expected_rooms.items():
        pat = rf"{boss_id}\s*:\s*\{{[\s\S]*?rooms\s*:\s*\[[^\]]*'{room_id}'"
        if not re.search(pat, act_body):
            missing_rooms.append(f"{boss_id}->{room_id}")
    check("static_boss_p1_room_allowlist", len(missing_rooms) == 0,
          "all 5 bosses allowlisted" if not missing_rooms else f"missing: {missing_rooms}")

    # 2. bossPhase1CleanWorld cleans #wisp / #world (not #wsp only)
    m_clean = re.search(r"function bossPhase1CleanWorld\(\)\s*\{([\s\S]*?)\n\}", src)
    clean_body = m_clean.group(1) if m_clean else ""
    cleans_all = (
        "#world .p1-crack" in clean_body
        or "#wisp .p1-crack" in clean_body
        or "P1_WORLD_SEL" in clean_body
    )
    check("static_clean_covers_wisp", cleans_all,
          "bossPhase1CleanWorld cleans interior #wisp/#world" if cleans_all else "only cleans #wsp (leaks #wisp!)")

    # 3. intClear calls bossPhase1CleanWorld
    m_ic = re.search(r"function intClear\(\)\s*\{([^\n]+)\}", src)
    ic_body = m_ic.group(1) if m_ic else ""
    check("static_intClear_cleans_p1", "bossPhase1CleanWorld" in ic_body,
          "intClear calls bossPhase1CleanWorld" if "bossPhase1CleanWorld" in ic_body else "intClear missing bossPhase1CleanWorld")

    # 4. bossPhase1Act guards against wrong room
    m_fn = re.search(r"function bossPhase1Act\([^\)]*\)\s*\{([\s\S]{0,1200})", src)
    fn_head = m_fn.group(1) if m_fn else ""
    has_guard = "cfg.rooms" in fn_head and "indexOf" in fn_head
    check("static_bossPhase1Act_room_guard", has_guard,
          "bossPhase1Act enforces cfg.rooms" if has_guard else "missing cfg.rooms guard")


async def query_leaks(pg):
    return await pg.evaluate(
        r"""(sel) => {
            const nodes = [...document.querySelectorAll(sel)];
            const crackBg = [...document.querySelectorAll('#world *')].filter(el => {
                const bg = (el.style && el.style.backgroundImage) || '';
                return /crack_idle|easel_0|serving_cart|hunger_spirit|gouki_arm_shield/i.test(bg);
            });
            const all = new Set([...nodes, ...crackBg]);
            return [...all].map(el => ({
                cls: el.className || '',
                parent: el.parentElement ? el.parentElement.id : '',
                bg: (el.style && el.style.backgroundImage || '').slice(0, 80),
                left: el.style && el.style.left || '',
                top: el.style && el.style.top || '',
            }));
        }""",
        P1_LEAK_SEL,
    )


async def run(site, proof_dir=None, live_only=False):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J

    if proof_dir:
        os.makedirs(proof_dir, exist_ok=True)

    passes, fails = [], []

    def check(name, cond, detail=""):
        msg = ("PASS " if cond else "FAIL ") + name + (f": {detail}" if detail else "")
        print(msg, flush=True)
        (passes if cond else fails).append(msg)

    if not live_only:
        static_checks(site, check)

    errs = []
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            # Enter Library Archive with pre-fight Ch1 state
            await J(pg, """(function(){
                SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.gouki = 0; SAVE.intro = 1;
                SAVE.lv = 2; SAVE.mb = {}; SAVE.sc = SAVE.sc || {};
                SAVE.sc.nurse = 1; SAVE.sc.after = 1; SAVE.sc.why = 1;
                SAVE.sc.lib_enter = 1; SAVE.sc.lib_hall = 1;
                if (typeof libS === 'function') {
                    var ls = libS();
                    ls.e = ls.e || {}; ls.e.foyer = 1; ls.e.entry = 1; ls.e.ante = 1;
                    ls.unp = { s_pony: 1, s_mio: 1, s_boy: 1 };
                    ls.akey = 1; ls.okey = 1; ls.kenta = 1; ls.coll = 1;
                }
                SAVE.hp = MAXHP;
                save();
                libGo('archive');
                return 1;
            })()""")
            await pg.wait_for_timeout(700)

            # Trigger Mizuno Phase 1 intro directly inside dl_archive (same as fight(['mb_lib'], ...))
            started = await J(pg, """(function(){
                window.__p1Done = 0;
                return !!bossPhase1Act('mb_lib', function(){ window.__p1Done = 1; });
            })()""")
            await pg.wait_for_timeout(750)  # past the 520ms transform so .p1-crack + .p1-aura are visible

            lib_nodes = await query_leaks(pg)
            has_crack_in_lib = any("p1-crack" in n["cls"] for n in lib_nodes)
            has_aura_in_lib = any("p1-aura" in n["cls"] for n in lib_nodes)
            check("library_archive_crack_spawns",
                  bool(started and has_crack_in_lib and has_aura_in_lib),
                  f"started={started}, nodes={len(lib_nodes)}, crack={has_crack_in_lib}, aura={has_aura_in_lib}")

            if proof_dir:
                await pg.screenshot(path=os.path.join(proof_dir, "library_archive_crack.png"))

            # Simulate battle transition cleanup (same call fight() makes at battle handoff)
            await J(pg, "if (typeof bossPhase1CleanWorld === 'function') bossPhase1CleanWorld(); W.runUp = false; 1")
            await pg.wait_for_timeout(200)

            after_clean_nodes = await query_leaks(pg)
            check("clean_removes_wisp_p1_nodes", len(after_clean_nodes) == 0,
                  f"remaining={len(after_clean_nodes)} {after_clean_nodes[:3]}")

            # Mark Library beaten and visit School Hallway near Nurse's Office (doors 1-A / 1-B)
            await J(pg, """(function(){
                SAVE.mb = SAVE.mb || {}; SAVE.mb.mb_lib = 1;
                if (typeof libS === 'function') libS().stood = 1;
                save();
                intGo('hall', { at: [640, 520, 0] });
                return W.inside && W.inside.id;
            })()""")
            await pg.wait_for_timeout(600)

            hall_nodes = await query_leaks(pg)
            check("hallway_no_stray_hole", len(hall_nodes) == 0,
                  f"hall leaks={len(hall_nodes)} {hall_nodes[:3]}")

            if proof_dir:
                await pg.screenshot(path=os.path.join(proof_dir, "hallway_near_nurse.png"))

            # Negative guard: bossPhase1Act('mb_lib') while in 'hall' must NOT spawn anything
            blocked_res = await J(pg, """(function(){
                var r = bossPhase1Act('mb_lib', function(){});
                return !!r;
            })()""")
            await pg.wait_for_timeout(650)
            after_guard_nodes = await query_leaks(pg)
            check("hallway_blocks_boss_p1_spawn",
                  (not blocked_res) and len(after_guard_nodes) == 0,
                  f"returned={blocked_res}, nodes={len(after_guard_nodes)}")

            # Check other non-boss rooms & outdoor campus
            other_leaks = {}
            for rid in ["room", "c1a", "c1b"]:
                await J(pg, f"intGo('{rid}'); 1")
                await pg.wait_for_timeout(250)
                leaks = await query_leaks(pg)
                if leaks:
                    other_leaks[rid] = len(leaks)
            await J(pg, "intExit(true); 1")
            await pg.wait_for_timeout(250)
            out_leaks = await query_leaks(pg)
            if out_leaks:
                other_leaks["out"] = len(out_leaks)
            check("other_scenes_no_p1_leak", len(other_leaks) == 0,
                  "all clean (room, c1a, c1b, out)" if not other_leaks else f"leaks={other_leaks}")

            check("zero_page_errors", len(errs) == 0, f"errs={len(errs)}" + (f": {errs[:2]}" if errs else ""))
        finally:
            await br.close()
            srv.shutdown()

    print(f"SUMMARY: {len(passes)} PASS, {len(fails)} FAIL", flush=True)
    return 0 if not fails else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=".")
    ap.add_argument("--proof-dir", default=None)
    ap.add_argument("--live-only", action="store_true")
    args = ap.parse_args()
    sys.exit(asyncio.run(run(os.path.abspath(args.site), args.proof_dir, args.live_only)))


if __name__ == "__main__":
    main()
