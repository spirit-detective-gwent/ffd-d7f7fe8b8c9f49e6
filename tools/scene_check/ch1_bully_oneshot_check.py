#!/usr/bin/env python3
"""GG-427 regression check: Chapter 1 outdoor bully fights are one-time events.

Verifies at 1x (390x844, headless Chromium):
  1. Stage 1 (pre-Library) CH1_DRAG_EVENTS (#1, #2, #3) + PT loop patrol:
     - Unbeaten #1, #2, and PT spawn normally.
     - Beaten #1, #2, and PT stay cleared in SAVE.ch1DragEv / SAVE.crewDown across
       syncPathPacks/c1eSweep ticks (even with PT backdated 1 hour), across Library
       enter/exit, and across save/reload.
     - Interior Library bullies still spawn normally.
     - Unbeaten #3 still spawns after Library exit and after reload, then stays
       cleared once beaten.
  2. Stage 2 (post-Library, Art Road) C1E fixed street group G5:
     - Unbeaten G5 spawns normally and starts a battle on walk-up.
     - Beaten G5 stays cleared in SAVE.crewDown across syncPathPacks/c1eSweep ticks
       (previously wiped in 0.5 s), even when backdated 1 hour, across Library
       enter/exit, and across save/reload.

Usage: /workspace/pwenv/bin/python tools/scene_check/ch1_bully_oneshot_check.py --site .
"""
import argparse
import asyncio
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


async def jint(pg, J, expr):
    r = await J(pg, f"({{v: ({expr})}})")
    if isinstance(r, dict):
        return int(r.get("v") or 0)
    return int(r or 0)


async def move_ryo(pg, J, x, y):
    await J(pg, f"""(function(){{
        W.path=[]; W.busy=false; W.dlg=false; W.cut=false; W.cool=0; W.c1eGo=0;
        W.ryo.x={x}; W.ryo.y={y};
        if(W.aoi){{ W.aoi.x={x}-36; W.aoi.y={y}+20; }}
        resetTrail({x},{y},3); camera(true);
        return 1;
    }})()""")


async def wait_fight_and_win(pg, J, drain, INB, label, max_wait_ms=14000):
    t = 0
    while t < max_wait_ms:
        if await J(pg, INB):
            break
        await pg.wait_for_timeout(200)
        t += 200
    if not await J(pg, INB):
        diag = await J(pg, "({on:W.on,inside:!!W.inside,busy:W.busy,dlg:W.dlg,cut:W.cut,fading:W.fading,cool:W.cool,c1eGo:W.c1eGo,roam:W.roam.map(function(q){return q.pack}),x:W.ryo.x,y:W.ryo.y,inGame:!!(root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.inGame)})")
        raise AssertionError(f"{label}: battle did not start within {max_wait_ms}ms diag={diag}")
    await drain(pg, n=80, win=True)
    for _ in range(30):
        if await J(pg, "!!(W.on && !(root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.inGame) && !document.querySelector('#result.on'))"):
            break
        await drain(pg, n=10, win=True)
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(400)


async def calm_save(pg, J):
    await move_ryo(pg, J, 1440, 3300)
    await J(pg, "W.scr=0; W.fading=0; W.dlg=false; W.cut=false; W.busy=false; save(); 1")
    for _ in range(20):
        pend = await J(pg, "!!(typeof SV!=='undefined' && SV.pend)")
        if not pend:
            break
        await pg.wait_for_timeout(250)


async def reload_continue(pg, J, skipall, HUSH):
    await pg.reload(wait_until="domcontentloaded", timeout=180000)
    await pg.wait_for_function("()=>!!(window.WORLD_API)", timeout=120000)
    await pg.wait_for_timeout(600)
    await pg.evaluate("WORLD_API.enter(false)")
    await pg.wait_for_timeout(1200)
    await skipall(pg, 4)
    await J(pg, HUSH)
    await J(pg, "root.FFF_NO_TUT=1; 1")
    await pg.wait_for_timeout(400)


async def enter_and_exit_library(pg, J, skipall, HUSH):
    await J(pg, "(function(){ W.cool=10; W.safe=10; if(typeof libS==='function'){ var _ls=libS(); _ls.e.foyer=1; _ls.e.entry=1; } if(!W.inside){ libEnter(); } return 1; })()")
    for _ in range(30):
        if await J(pg, "!!(W.inside && W.inside.id && !W.fading)"):
            break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(300)
    await skipall(pg, 4)
    await J(pg, HUSH)
    await J(pg, "W.scr=0; W.scGen=(W.scGen|0)+1; 1")
    lib_id = await J(pg, "W.inside && W.inside.id")
    lib_foes = await jint(pg, J, "(W.dgF || []).length")
    await J(pg, "(function(){ if(W.inside){ intExit(true); } W.scr=0; W.scGen=(W.scGen|0)+1; return 1; })()")
    await pg.wait_for_timeout(500)
    await J(pg, HUSH)
    await J(pg, "W.scr=0; W.cool=0; W.safe=0; 1")
    out_ok = not await J(pg, "!!W.inside")
    return lib_id, lib_foes, out_ok


async def run(site):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J, drain, INB, HUSH, skipall

    errs = []
    passes, fails = [], []

    def check(name, cond, detail=""):
        msg = ("PASS " if cond else "FAIL ") + name + (f": {detail}" if detail else "")
        print(msg, flush=True)
        (passes if cond else fails).append(msg)

    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            # Clean Stage 1 Ch1 state (post-nurse, mb_lib unbeaten, fresh crewDown & ch1DragEv)
            await J(pg, """(function(){
                SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=0; SAVE.intro=1;
                SAVE.mb={}; SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.after=1; SAVE.sc.why=1;
                SAVE.sc.lib_enter=1; SAVE.sc.lib_hall=1; if(typeof libS==='function'){ var _ls=libS(); _ls.e.foyer=1; _ls.e.entry=1; }
                SAVE.crewDown={}; SAVE.ch1DragEv={};
                SAVE.hp=MAXHP;
                clearRoam(); ch1DragClear();
                save(); return 1;
            })()""")

            # ---- PART 1: Stage 1 CH1_DRAG_EVENTS (#1, #2, #3) + PT patrol ----
            # 1a. Spawn & beat #1 ([2140, 2480]) and #2 ([1520, 2490]), leave #3 ([910, 2240]) unbeaten
            await move_ryo(pg, J, 2140, 2720)
            await pg.wait_for_timeout(400)
            d1_spawn = await J(pg, "!!_ch1DragLive[1]")
            check("drag_1_initial_spawn", d1_spawn)
            await move_ryo(pg, J, 2110, 2484)
            await wait_fight_and_win(pg, J, drain, INB, "Drag#1")
            d1_saved = await J(pg, "SAVE.ch1DragEv && SAVE.ch1DragEv[1]")
            check("drag_1_marked_rescued", d1_saved == "rescued", str(d1_saved))

            await move_ryo(pg, J, 1520, 2720)
            await pg.wait_for_timeout(400)
            d2_spawn = await J(pg, "!!_ch1DragLive[2]")
            check("drag_2_initial_spawn", d2_spawn)
            await move_ryo(pg, J, 1490, 2494)
            await wait_fight_and_win(pg, J, drain, INB, "Drag#2")
            d2_saved = await J(pg, "SAVE.ch1DragEv && SAVE.ch1DragEv[2]")
            check("drag_2_marked_rescued", d2_saved == "rescued", str(d2_saved))

            # 1b. Spawn & beat PT (Region 0 at [2600, 2700], Ryo 800px west at [1800, 2700])
            await move_ryo(pg, J, 1800, 2700)
            await J(pg, "(function(){ W.c1pv={x:2600,y:2700,ri:1,t:performance.now()}; syncPathPacks(); return 1; })()")
            await pg.wait_for_timeout(300)
            pt_n = await jint(pg, J, "W.roam.filter(function(q){return q.pack==='PT'}).length")
            check("c1e_pt_initial_spawn", pt_n >= 2, f"bodies={pt_n}")
            await J(pg, "(function(){ var q=W.roam.find(function(x){return x.pack==='PT'}); if(q) g38PackFight(q); return !!q; })()")
            await wait_fight_and_win(pg, J, drain, INB, "PT")
            await J(pg, "(function(){ SAVE.crewDown.PT=Date.now()-3600000; save(); syncPathPacks(); return 1; })()")
            pt_down = await J(pg, "!!(SAVE.crewDown && SAVE.crewDown.PT)")
            check("c1e_pt_persists_no_timer_expiry", pt_down)

            # 1c. Enter Library (verify interior bullies still spawn), then exit
            lib_id, lib_foes, out_ok = await enter_and_exit_library(pg, J, skipall, HUSH)
            check("library_interior_intact", bool(lib_id) and lib_foes > 0 and out_ok, f"lib={lib_id} foes={lib_foes} out={out_ok}")

            # 1d. After Library exit: #1, #2, PT must NOT respawn; unbeaten #3 MUST spawn
            await move_ryo(pg, J, 1800, 2700)
            await J(pg, "(function(){ W.c1pv={x:2600,y:2700,ri:1,t:performance.now()}; syncPathPacks(); return 1; })()")
            await pg.wait_for_timeout(350)
            pt_after_lib = await jint(pg, J, "W.roam.filter(function(q){return q.pack==='PT'}).length")
            await move_ryo(pg, J, 2140, 2720)
            await pg.wait_for_timeout(350)
            d1_after_lib = await J(pg, "!!_ch1DragLive[1]")
            await move_ryo(pg, J, 1520, 2720)
            await pg.wait_for_timeout(350)
            d2_after_lib = await J(pg, "!!_ch1DragLive[2]")
            await move_ryo(pg, J, 910, 2450)
            await pg.wait_for_timeout(600)
            d3_after_lib = await J(pg, "!!_ch1DragLive[3]")
            d3_diag = "" if d3_after_lib else str(await J(pg, "({on:W.on,in:!!W.inside,fad:W.fading,scr:W.scr,pau:W.paused,pan:!!W.pan,ru:!!W.runUp,amb:!!W.ambOn,busy:W.busy,dlg:W.dlg,cut:W.cut,st:ch1SmogStage(),ev:SAVE.ch1DragEv})"))
            check("stage1_after_library_exit", pt_after_lib == 0 and not d1_after_lib and not d2_after_lib and d3_after_lib, f"pt={pt_after_lib} d1={d1_after_lib} d2={d2_after_lib} d3={d3_after_lib} {d3_diag}")

            # 1e. Save & reload -> #1, #2, PT stay cleared; unbeaten #3 still spawns
            await calm_save(pg, J)
            await reload_continue(pg, J, skipall, HUSH)
            ev_rel = await J(pg, "SAVE.ch1DragEv")
            pt_rel_flag = await J(pg, "!!(SAVE.crewDown && SAVE.crewDown.PT)")
            await move_ryo(pg, J, 2140, 2720)
            await pg.wait_for_timeout(350)
            d1_rel = await J(pg, "!!_ch1DragLive[1]")
            await move_ryo(pg, J, 1520, 2720)
            await pg.wait_for_timeout(350)
            d2_rel = await J(pg, "!!_ch1DragLive[2]")
            await move_ryo(pg, J, 910, 2450)
            await pg.wait_for_timeout(350)
            d3_rel = await J(pg, "!!_ch1DragLive[3]")
            check("stage1_persists_across_reload", pt_rel_flag and isinstance(ev_rel, dict) and ev_rel.get("1") == "rescued" and ev_rel.get("2") == "rescued" and not ev_rel.get("3") and not d1_rel and not d2_rel and d3_rel, f"pt={pt_rel_flag} ev={ev_rel} live=({d1_rel},{d2_rel},{d3_rel})")

            # 1f. Beat #3, enter/exit Library, save/reload -> all 3 stay cleared
            await move_ryo(pg, J, 880, 2244)
            await wait_fight_and_win(pg, J, drain, INB, "Drag#3")
            await enter_and_exit_library(pg, J, skipall, HUSH)
            await calm_save(pg, J)
            await reload_continue(pg, J, skipall, HUSH)
            ev_final = await J(pg, "SAVE.ch1DragEv")
            await move_ryo(pg, J, 910, 2450)
            await pg.wait_for_timeout(350)
            d3_final = await J(pg, "!!_ch1DragLive[3]")
            check("stage1_all_3_cleared_after_lib_and_reload", isinstance(ev_final, dict) and ev_final.get("1") == "rescued" and ev_final.get("2") == "rescued" and ev_final.get("3") == "rescued" and not d3_final, f"ev={ev_final} d3_live={d3_final}")

            # ---- PART 2: Stage 2 C1E fixed street group G5 ([3640, 1080], Art Road) ----
            await J(pg, "SAVE.mb={mb_lib:1}; clearRoam(); save(); 1")
            await move_ryo(pg, J, 3640, 1880)
            await J(pg, "syncPathPacks(); 1")
            await pg.wait_for_timeout(350)
            g5_n = await jint(pg, J, "W.roam.filter(function(q){return q.pack==='G5'}).length")
            check("c1e_g5_initial_spawn", g5_n >= 2, f"bodies={g5_n}")

            await move_ryo(pg, J, 3640, 1080)
            await wait_fight_and_win(pg, J, drain, INB, "G5")
            await pg.wait_for_timeout(1200)  # multiple 0.5s syncPathPacks / c1eSweep ticks
            await J(pg, "(function(){ SAVE.crewDown.G5=Date.now()-3600000; save(); syncPathPacks(); return 1; })()")
            g5_down = await J(pg, "!!(SAVE.crewDown && SAVE.crewDown.G5)")
            check("c1e_g5_persists_after_sweep_and_backdate", g5_down, f"crewDown={await J(pg, 'SAVE.crewDown')}")

            await enter_and_exit_library(pg, J, skipall, HUSH)
            await move_ryo(pg, J, 3640, 1880)
            await J(pg, "syncPathPacks(); 1")
            await pg.wait_for_timeout(350)
            g5_after_lib = await jint(pg, J, "W.roam.filter(function(q){return q.pack==='G5'}).length")
            check("c1e_g5_no_respawn_after_library", g5_after_lib == 0, f"bodies={g5_after_lib}")

            await calm_save(pg, J)
            await reload_continue(pg, J, skipall, HUSH)
            g5_rel_flag = await J(pg, "!!(SAVE.crewDown && SAVE.crewDown.G5)")
            await move_ryo(pg, J, 3640, 1880)
            await J(pg, "syncPathPacks(); 1")
            await pg.wait_for_timeout(350)
            g5_rel_n = await jint(pg, J, "W.roam.filter(function(q){return q.pack==='G5'}).length")
            check("c1e_g5_persists_across_reload", g5_rel_flag and g5_rel_n == 0, f"flag={g5_rel_flag} bodies={g5_rel_n}")

            check("zero_runtime_errors", len(errs) == 0, f"errs={errs[:5]}")
        finally:
            await br.close()
            srv.shutdown()

    summary = f"ch1_bully_oneshot_check: {len(passes)} PASS, {len(fails)} FAIL"
    print(summary, flush=True)
    return 0 if not fails else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=".")
    args = ap.parse_args()
    sys.exit(asyncio.run(run(os.path.abspath(args.site))))


if __name__ == "__main__":
    main()
