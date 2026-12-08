# START HERE (handoff entry point, Dec 7 2026, 4:50 PM EST; release update Dec 8 2026, ~1 AM EST)

**RELEASE CANDIDATE release-b (Dec 8 2026, ~7:45 AM EST; tentative v6.5.84, NOT pushed, NOT published):** worktree **`/workspace/release-b/wt`**, branch **`release-b`** off origin/main 98031ec1 (v6.5.83). It merges arrival-fix, bike-merge (motor-scooter chase), ryo-walk (Ernest approved), nurse-fix, mat-spar and aoi-front (the four new v4 regular front/back ambushes with echoing CC0 grunts, Ernest approved), plus a full Ryo rebake (cache key rb1), the outfit-change decode gate, and the snappier scooter-lot lock cut with its spark blast and chain-snap sound (CC0, Freesound 860285 by GammaGool). Ambush edits: change tools/takedown/amb2.js / amb2_block.js, then run tools/takedown/wire_amb2.py (the only way they reach index.html). Merge manifest: `/workspace/release-b/MERGE_MANIFEST.md` (copy at `tools/release-b/MERGE_MANIFEST.md`). Details: the HANDOFF.md log entry "release-b". **Still to come before publishing:** a decision on cast-rest (it is not on main and merges cleanly), then the version bump (FFF_BUILD / .vtag / #ver) once Ernest approves.

**RELEASE v6.5.83 (Dec 8 2026, ~1 AM EST):** `ch1-redraw` (23de133), `save-solid` (f4d6f8c) and `ch2-arrival-582` (7fe342a) are merged onto main 15bc4e1 and published as **v6.5.83** (FFF_BUILD v6583; version-bump commit a219de8 on branch `rel-6583`; the published main commit is the one that adds this line, see `git log -1 origin/main`). Release worktree: `/workspace/rel-6583/wt`. **Branch new work off `origin/main`**, not off the three old worktrees. Erik is doing tonight's play-through himself, and the slow-phone check was skipped for this release, so if he reports anything from either, it's yours to fix.

## Arrival scenes: open fix list (Erik accepted them as-is for this release; fixing was stopped)
Full list: **`/workspace/ch2-arrival-582/ARRIVAL_FIXES_FOR_OTHER_BOT.md`** (copy in the repo root: `ARRIVAL_FIXES_FOR_OTHER_BOT.md`; its relative paths are relative to `/workspace/ch2-arrival-582`). Summary:
- Genji's door exit on the fierce and strategic paths was checked only by frames in 3x clips (balanced is confirmed).
- Bump: no visible camera push or clench close-up at game scale; Tetsu's look-back (timing changed in 190b7c5) was never reviewed; a STALL log line is probably a harness false alarm.
- Block won: the run-back and help pose read small and the lanterns cover them; the three guards closing on Aoi aren't clear.
- Three-day wake (wake3) and the Block-loss wake: Ryo/Aoi/Genji can show STANDING for a moment before the cot is set (likely STG.pre is missing or wiped by stgClear()).
- Vending, lookout and Ban "!" markers were never checked; the clearer wake_enf sit-up is committed but never recorded.
- pt_fc 'lesson follows' failed once at 4x on the arrival branch and was never rerun at 1x (see the release suite results below).
- "x30" in the HUD is just the ¥30 money counter. No fix needed.

**What's done:** On branch `ch1-redraw` the approved Alley Cat v3 is in the game: the rotoscoped crouch-walk sneak (Ryo + Aoi, uniform + 13 outfits) and the v3 paired takedowns (Ryo kneeling-headlock pull-up KO, Aoi sheathed-sword hook + hilt slam KO), with the cinematic sting (1.42x approach / 1.55x hit, 0.35x slow-mo, 330 ms hit-stop + hit sound). A lone enemy stays down (KO); a crew goes to battle from the hit freeze. The cast redraw is done for the Ch1 leads' cast on the shared bases (Bando, Mizuno, Gouki thick, the girls Mai/Paint/Hina/Mio/Kaede/Aya, bullies 1-4, Kenta, Yuto, art/cafe students, hall monitor, Kurata) and the cast tail of 18 background walkers + stu_mori/tanaka/kimura (commit 81f00f0). Nothing is pushed or published.

**Where to pick up (before the release; the code is now on main):** worktree **`/workspace/ch1-redraw/wt`**, branch **`ch1-redraw`** (latest code; commit 9f167d0 + the handoff commit that adds this file). Next job for the other bot: **the remaining cast redraw** (guide: CAST_REDRAW_HOWTO.md). Second job for the ambush bot: new regular front/back ambush (guide: TAKEDOWN_ANIMATION_HOWTO.md section 7).

**Remaining cast redraw list (not started):**
- drum (marching band uniform). Overworld sheets are embedded in index.html (`drum_map`, `drum_walk`, `drum_hurt`, `drum_kn`, `drum_lie`, `drum_run`); the cel-foe files are `/workspace/ch1-redraw/wt/world/celfoe_drum.webp`, `celfoe_drum_face.webp`, `celfoe_drum_pain.webp`.
- art_gen: `/workspace/ch1-redraw/wt/world/art_gen_{walk,idle,map,cower}.webp`
- s_pony: `/workspace/ch1-redraw/wt/world/s_pony_{walk,idle,map}.webp`
- nurse (Nurse Shiraishi: NOT on the female-student base, own adult body): `/workspace/ch1-redraw/wt/world/nurse_{walk,idle,kn,map}.webp` (+ embedded nurse_tend)
- Genji / Tatsumi: Tatsumi overworld `/workspace/ch1-redraw/wt/world/tatsumi_{walk,idle,map}.webp` (tatsumi_fig = card battle art, do not touch); Genji appears in his lesson scene through the `opnPose` / `ryo_amb` / `ryo_opn` sheets, which are shared with Alley Cat, so leave those sheets alone unless Erik says otherwise.

**Stale note:** `AUDIT.md` line 7 ("Not yet done: drum ..., stu_tanaka/mori/kimura, daichi, iori, owv_boy, rc_/rs_ background boys") is out of date. Commit **81f00f0** already redrew daichi, iori, owv_boy, owv_girl, hc_haru, hc_kaito, hc_rin, the rc_* and rs_* background boys, and stu_mori/tanaka/kimura. Only **drum** on that line is still open (plus art_gen, s_pony, nurse, Genji/Tatsumi).

## Release suites (v6.5.83, see the release report) and the kboy menu-hold fix
- **Kboy regression from save-solid, fixed in this release.** Opening the Kitsune Boy handheld from the Menu (mini screen / VS CPU practice) left it stuck on a blank boot screen: save-solid's Menu hold (`menuHold` -> `FFF_FREEZE(true)`) froze the game clock while the Menu stayed open under the console. Fix in `index.html`: `hhPlay` calls `FFF_THAW(true)` when it opens while `FFF_MENU_OPEN` is set, and `kill` / `hhWarmDrop` call `FFF_FREEZE(true)` again if the Menu is still open when the console closes. Everywhere else the pause/Menu freeze is unchanged.
- **Kboy (menu-hold fix, summary):** `FFF_THAW(true)` when the handheld opens from the pause Menu; `FFF_FREEZE(true)` again on close (kill / warm drop) if the Menu is still open. kboy 53/53 after the fix (49/53 before).
- **td3route flake:** one release run had `aoi bully1 fight left 1 1` route as the regular ambush (the crew mate showed as "noticed" at the strike, `n:true` in the DIAG line). A single 1x rerun of that case and three full suite reruns all PASS, so it's treated as a timing flake under load. If it shows up again, look at `opnSnkNoticed` for crew mates. `tools/takedown/test_td3_route.sh` also had a bug: fails in its backgrounded `run` calls never reached the final verdict (now written to a temp flag file).
- **Release suites (4x, SITE = release tree):** kboy 53/53, savesolid 60/60, pause 28/28, menu 15/15, gameover 36/36, td3route PASS, flow2 reached the end with 0 errors, stuck PASS, no_old_art pass, portrait_identity 217/217; baselines same as main: unisets 23/24, challengers 29/30, hhplace 158 pass / 9 fail, ch2ov 24/26, pt_fc 63/65 (roofTold x2), baseexp 75/80 (main 75 pass / 7 fail, same known fails). Not run (Erik's call for this release): the full play-through and the slow-phone check.
- pt_fc 'lesson follows': not a game bug. The restaged three-day wake is longer than the test's 260-poll loop; the loop is now 700 polls (`tools/fourcorners/pt_fc.py` ~line 117).

## Open item: gray block in group Alley Cat clips (Erik: skip for now)
In the 1x clips of the GROUP takedown (e.g. `/workspace/ch1-redraw/wt/shots/td3c/aoi_bully1_fight_left.mp4`) a few frames show a flat gray (126,127,130) block over the lower ~60% of the screen (with a zoomed strip on top), and a few dark slate (49,54,64) frames before the battle appears. Findings so far: page screenshots of the same run (4 runs, 150+ shots) never show it, the DOM stack is the normal one (the dark slate frames are the standard `canvas#wswirl` battle swirl), so it is **probably a recording artifact of the Playwright video capture, but unproven**. No game code was changed for it. **Only look into it if Erik reports a gray/flat flash in the real game.** Notes: `/workspace/ch1-redraw/test/grayflash_notes.md` (copy in the repo: `tools/takedown/grayflash_notes.md`); probe tool: `/workspace/ch1-redraw/wt/tools/takedown/domprobe.py` (screenshots + element stacks after the back tap).

## NEW job from Erik (Dec 7, t1808u): motor scooters into your motorbike chase
Erik saw the bike route you built from his pictures. He wants the Chapter 1 hand-off changed so it leads into it:
1. **Swap the push scooters for motor scooters.** Right now Ryo and Aoi take two folding kick scooters out of the Gate Plaza rack. Change the machines parked there in Chapter 1 into **motor scooters** (code-painted sprites on the overworld pixel scale, never generated). They are the bikes parked for the whole chapter.
2. **Ryo and Aoi wheel the motor scooters out** of the parking spot (instead of pulling kick scooters from the rack), then **ride them down the map**.
3. **Transition into your motorbike chase** the same way the alley transitions work: the camera zooms in and pushes forward (see the Alley Cat zoom in `/workspace/ch1-redraw/wt/tools/takedown/td3_block.js`, 1.42x approach then 1.55x at the hit, plus the brief freeze), then a quick fade to black into the chase. Section 4 of `/workspace/handoff/TAKEDOWN_ANIMATION_HOWTO.md` explains the zoom.
4. **After the chase**, go to the subway the way you already planned.
Erik assigns this to you, so the old "don't touch the scooter scene" rule is lifted for this job only.
Where the current scene lives in `index.html` (line numbers are approximate, so search for the names):
- The Gate Plaza racks and scooter hand-off: comment `the Gate Plaza racks + the scooter handoff` (~line 34441), `RK_BANTER`, the rack sprites `world/rk_atlas.webp`, and `sotaRackTick`.
- The current kick-scooter chase: `function bikeChase(` (~35310), the atlas `BKS` = `world/bike_scooters.webp` (tools: `/workspace/ch1-redraw/wt/tools/bike/scooter_gen.py`, `scooter_atlas.py`), the district `sun3-district` (~34550), and the station ditch-the-scooters beat (~35019, `scooter_f` props).
- The fade under black that later stages hook into: around ~34150/34411 (`hooks queued by a later stage ... run here, under the black of the fade`).
- The banter mentions folding scooters ("Folding scooters? Those are imported."), the station curb dumps `scooter_f`, and the arcade passers-by say "No scooters in the arcade!". Update any line or prop that no longer fits motor scooters.
Keep 60fps, use no always-on loops, run 4x play-throughs (1x reruns for failures) with 0 console errors, and never push without Erik's OK.

## bike-merge (Dec 7-8, branch `bike-merge`, worktree /workspace/bike-merge/wt; NOT pushed)
The job above is built. The two scooters in the Gate Plaza lot are code-painted step-through motor scooters (red Ryo, mint Aoi, open-face helmets hung on the grips), cable-locked in a painted pad for all of Ch1 (`world/mb_atlas.webp`, `world/map_r4c1.webp`). The take-out wheels them out. Then `bikeChase` (MB_BEGIN..MB_END in index.html) runs the ride-out, the Alley Cat push-in (1.42x then 1.55x, a 330 ms freeze, a fade to black) and the standalone proto7 chase in an iframe (`chase/`, packed by `tools/mbchase/pack.py`: art and sounds are files, nothing is base64). The chase's lot dissolve and station card come next, then the existing station scene from the ticket machines (no scooter_f curb dump).
- Rebuild: `tools/mbike/frames.py` -> `atlas.py` (sprites + RKT timelines), `pad.py` (map tile), `tools/mbchase/pack.py` (chase/), `tools/mbchase/apply.py` (patches a clean origin/main index.html; verified byte-identical).
- Tests: `tools/mbchase/test/t_mb.py live|resume|reload|c2|lose` (PT_SPEED=4; needs h.py/srv.py beside it). Test switches: FFF_MB_DEMO (bot chase), FFF_BIKE_BOT (station bot), FFF_MB_TEST (exposes __P7 in the frame to force a LOST).
- Saves: the pickup checkpoint (SAVE.chk) is force-written under the black before the chase. SAVE.chase / SAVE.bike are force-written at the result. A reload mid-chase resumes at the pickup (Ride prompt). LOST -> RETRY restarts the chase inside the frame.
- The old kick-scooter district chase is kept as `bikeChaseOld` (unused).

## Every notes file and tool (absolute paths)
| What | Path |
|---|---|
| This entry point | `/workspace/handoff/START_HERE.md` and `START_HERE.md` at the repo root (`/workspace/rel-6583/wt/START_HERE.md`) (identical; the copy in `/workspace/ch1-redraw/wt` is the older pre-release one) |
| Arrival scenes fix list | `/workspace/ch2-arrival-582/ARRIVAL_FIXES_FOR_OTHER_BOT.md` (repo copy: `/workspace/rel-6583/wt/ARRIVAL_FIXES_FOR_OTHER_BOT.md`) |
| Arrival suite runner (4x) | `/workspace/ch2-arrival-582/tools/ch2stage/run_suites_final.sh` |
| Save-solid suite runner | `/workspace/save-solid/tests/run4.sh` |
| v6.5.83 release suite runner + logs | `/workspace/rel-6583/run.sh`, `/workspace/rel-6583/test/` |
| Cast redraw how-to (remaining cast) | `/workspace/handoff/CAST_REDRAW_HOWTO.md` |
| Takedown / ambush animation how-to (front/back regular ambush: section 7) | `/workspace/handoff/TAKEDOWN_ANIMATION_HOWTO.md` (copy of `/workspace/ch1-redraw/wt/tools/takedown/ANIMATION_HOWTO.md`) |
| Cast audit / base mapping | `/workspace/ch1-redraw/wt/AUDIT.md` |
| Shared handoff log | `/workspace/ch1-redraw/wt/HANDOFF.md` |
| Merge notes (commits per milestone) | `/workspace/ch1-redraw/wt/MERGES.md` |
| 4x suite runner (logs `r18_<suite>.log`, summary `summary18.txt`) | `/workspace/ch1-redraw/test/run18.sh` |
| Alley Cat routing guard test (must stay PASS) | `/workspace/ch1-redraw/wt/tools/takedown/test_td3_route.sh` |
| 1x in-game Alley Cat clip harness | `/workspace/ch1-redraw/wt/tools/takedown/ingame.py` |
| In-game cast lineup | `/workspace/ch1-redraw/cast/lineup_game.py`. **It puts Ryo at the left of the row; hide him** (`W.ryo.el.style.display='none'`) so only the cast shows |
| Cast bake / wire | `/workspace/ch1-redraw/wt/tools/castredraw/{bake.html,bake.py,block.js,apply.py,cast.js,girls.js,males.js,keepold.py,sheets.py}` |
| Shared rig | `/workspace/ch1-redraw/wt/tools/ryoaoi/ra.js` (+ wardrobe.js) |
| Alley Cat v3 wiring | `/workspace/ch1-redraw/wt/tools/takedown/{td3_block.js,wire.py,pair2.js,roto.js,roto_data.js,enemy.js}` |

## Rules (Erik)
- Sprites are **code-painted** on the shared rig, full body, real poses. **Never generated.** Never use `/workspace/cardanim/art/_unused_generated_DO_NOT_USE`.
- Generated images are allowed only as **painterly dialog portraits** for new named characters (matched to Endo / Masa style), one per new character.
- Card battle art (`*_fig`, `*_down`, `*_kneel`, `mb_*`) must NOT change.
- Only redraw cells the game actually uses; unused cells keep the old art (keepold.py).
- Sota keeps his own smaller build. Nurse is not on the female-student base.
- 60fps, no always-on loops. Max 3 enemies in a group.
- Tests: 4x play-throughs (sped up in the harness only), rerun any failure at 1x, 0 console errors, `SITE`/`FFD`/`FFD_INDEX` on the tree under test, free ports, wait while load > 6, kill only your own PIDs.
- Commit as you go (`git add` specific files). **Never push and never publish without Erik's explicit OK.**
- The old two-word game title is retired; say "medallion", not "seal".
- Don't touch `index_fffonly.html`, `page.canvas.tsx.txt`, the scooter scene, House Rules UI, `gw-towermem`.
