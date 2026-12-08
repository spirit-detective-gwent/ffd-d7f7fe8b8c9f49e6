# How we build the paired takedown / ambush animations (handoff guide)

Written 2026-12-07 by the executor (Grok Bot) on branch `ch1-redraw` (worktree `/workspace/ch1-redraw/wt`), for the assistant taking over the
FRONT and BACK AMBUSH paired animations. Everything below is what we actually did for the crouch-walk and the Ryo / Aoi rear takedowns.
Steps marked **[IN PROGRESS]** are not finished or not yet approved by Erik. Nothing here is wired into the game yet.

---

## 1. Erik's hard rules (read first)

1. **Animate from Erik's reference videos ONLY** (t1762u). Every pose, arc and timing comes from tracing the videos. Do NOT base anything on,
   blend with or reuse the game's existing animations, walk/run/sneak cycles, the rig's pose library (`walkPose`, `snkPose`, `raIdle`, `kneelPose`…)
   or its default motion style. The rig is just the body (proportions + painted art).
2. **Sprites are code-painted** on the shared rig (`tools/ryoaoi/ra.js`). Never generated images, never anything from `art/_unused_generated_DO_NOT_USE`.
3. **Non-lethal only**: no stabbing, no neck-snap visual, no crack sound, no blood. Blades stay sheathed.
4. **Faces**: Ryo ANGRY and aggressive in every frame; Aoi FIERCE; never neutral or pleasant. (We set `P.mouth = 'grit'` and `VARS.<who>.scowl = 1`.)
5. **Cinematic layer (spec t1739u/t1740u, GTA-style)**: camera eases in to a medium close-up (1.4–1.6x), time slows to ~0.35x into the impact,
   hit-stop freeze 250–400 ms at the knockout with the existing battle hit SFX (optional subtle flash/vignette).
   - Lone enemy: back to 1x, he lies limp, the camera eases back out to full view.
   - Group: the existing battle start fires straight from the freeze frame (don't redesign the battle UI). At most 3 enemies.
   - Overworld camera/timescale only; everything fully restored afterwards, including on interrupts (pause, menu, app hidden).
   - The interrupt handling must also obey the true-pause clock being built in save-solid.
6. **60 fps, no always-on loops** (only run while a takedown plays).
7. Never write the old medallion name (the two words starting 'f' 'f') anywhere; say "medallion". Never print the game URL.
8. Don't touch the scooter scene or the House Rules UI. No push, no publish without Erik's explicit OK. `git add` specific files only.
9. Card-battle art never changes (`*_fig`, `*_down`, `*_kneel`, `mb_*`, `bsp_*`, `c2x_act_*`, `clip_*`, `cb_*`, battle sheets).

## 2. Files

| Path (in the worktree) | What it is |
|---|---|
| `tools/ryoaoi/ra.js` (+ identical edits in `ra_v7.js`) | the shared skeleton + painter. `F.use(id)`, `F.figure(g,P,o)`, `F.joints(P)`, `F.grounded(P)` |
| `tools/takedown/enemy.js` | enemy builds `THUG_S` (slim) and `THUG_T` (thick) as `RA.VARS` entries |
| `tools/takedown/roto_cw.json` | traced crouch-run table (output of `mp/fit.py`) |
| `tools/takedown/roto_data.js` | the same table as JS (`RA.ROTO.cw = {...}`), generated, do not hand-edit |
| `tools/takedown/roto.js` | `RA.rotoCw(phase, who)`: drives the rig from the traced table, with the calibrations in §5 |
| `tools/takedown/pair2.js` | the traced paired takedowns (`RA.TD2.RYO`, `RA.TD2.AOI`): keyframe tracks + two-body grip IK |
| `tools/takedown/pair.js`, `cwk.js` | **v1, REJECTED by Erik** (built from stills + the old style; "Scooby-Doo walk"). Kept only for history. Don't copy their poses |
| `tools/takedown/td.html` | the harness page (loads ra.js, enemy.js, roto, pair2) and exposes `rotoClip`, `rotoKeys`, `td2Clip`, `strideStats` |
| `tools/takedown/render.py` | headless renderer: evaluates a harness expression, writes PNG frames (+ optional mp4) |
| `/workspace/ch1-redraw/mp/` | tracking tools: `track.py`, `curves.py`, `fit.py`, `overlay.py`, `gridsheet.py`, `sbs.py`, marks `marks_ryo.json`, `marks_aoi.json` |
| `/workspace/ch1-redraw/ref/ref_a.mp4`, `ref_b.mp4` | Erik's references (ref_a = Ghost Recon -> Aoi, ref_b = Uncharted 4 -> Ryo) |
| `/workspace/ch1-redraw/shots/takedown/` | deliverables: `sbs_*.mp4` (reference left, ours right), `*_strip*.png` |

Tools env: Playwright Python at `/workspace/pwenv/bin/python3`; MediaPipe in its own venv `/workspace/ch1-redraw/mpenv` (`mediapipe` 1.3.0 + the
`pose_landmarker_heavy.task` model in `mp/`).

## 3. Pipeline, step by step

### 3.1 Extract every native frame (30 fps)
```
ffprobe -v error -select_streams v -show_entries stream=r_frame_rate,width,height ref/ref_b.mp4     # 30 fps, 1280x720
ffmpeg -loglevel error -y -ss 0  -t 11  -i ref/ref_b.mp4 ref/rb_n/f_%04d.png     # crouch section
ffmpeg -loglevel error -y -ss 11 -t 4.5 -i ref/ref_b.mp4 ref/rb_td/f_%04d.png    # Ryo takedown section
ffmpeg -loglevel error -y            -i ref/ref_a.mp4 ref/ra_n/f_%04d.png        # Aoi (whole clip, 208 frames)
```
Native fps only. Never work from the 5–10 fps stills we used for v1. The disk is tight: delete frame ranges you don't need when you're done.

### 3.2 Automatic pose tracking (MediaPipe)
```
mpenv/bin/python mp/track.py "ref/rb_n/f_*.png" mp/rb.json        # 2 poses max, VIDEO mode; ignore the harmless shutdown traceback
python3 mp/overlay.py mp/rb.json 33 61 1 tmpv/ov.png               # draw the skeleton on each frame and LOOK at it
```
- Single body, clearly visible: works. ref_b frames 33–61 (Drake's crouch-run on open dirt, rear three-quarter view) tracked cleanly.
- **Paired bodies: it fails.** ref_b 0:11–0:15.5 found anyone in 27/135 frames and both people in only 2/135. ref_a found one person in 106/208 and
  never both. So the takedowns use hand-marked joints (3.3).
- Find usable stretches by counting consecutive detected frames, then always check the overlay. Throw out bad frames (e.g. f58 in the crouch).

### 3.3 Hand-marked joints (when tracking fails)
```
python3 mp/gridsheet.py ref/rb_td 440 140 840 540 30 48 3 4 0.75 tmpv/sheet_unique_name.png   # gridded crops, every 3 frames
```
- Mark every 2–3 frames through the contact beats (in the takedowns that was the grab, both pulls and the release; for Aoi the hook, the sweep and the strike). Ease between the marks.
- Write the marks into `mp/marks_<who>.json` (full-frame pixel coordinates + notes). Ryo's file has head/shoulder/hip/feet/hands per frame for f51–f63 and notes for f66–f78.
  Aoi's file (`marks_aoi.json`) is **beat notes only, every 4 frames**, because the camera chases the attacker and the guard leaves the frame. It is coarser than Ryo's.
- Both references are **rear camera** shots. From behind you can read heights, timing and lean (lean = acos(projected head-to-hip length / upright length), e.g. Drake f51 99/146 px -> 0.83 rad), but not side-view limb angles. Limb angles in the keyframes are therefore *inferred* from those measurements. Be honest about this in your reports.
- Tip: the Read tool can show a stale image when a file is overwritten. Give every review image a new unique name.

### 3.4 Joint curves -> table (single body)
```
python3 mp/curves.py mp/rb.json 33 61 mp/rb_cw.json                       # per-frame image-plane angles, outlier-cleaned
python3 mp/fit.py mp/rb_cw.json 14 12 wt/tools/takedown/roto_cw.json 28   # period 14 frames, phase 0 at frame 12, 28 samples per cycle
```
- `curves.py`: angles measured from straight down, + = direction of travel. thigh `t`, knee bend `k = thigh - shin`, foot, upper arm `a`,
  elbow `b`, torso `lean`, hip height. Rolling-median outlier rejection, then interpolation and a light smoothing pass.
- `fit.py`: fold by stride phase, merge L with R shifted half a cycle (doubles the samples, averages out occlusion), 3-harmonic Fourier fit, sample N per cycle.
- **Format** (`roto_cw.json`): `{period_frames_30fps: 14, N: 28, leg_t[], leg_k[], leg_foot[], arm_a[], arm_b[], lean[], hip_bob[]}` (radians, one leg; the other leg = +0.5 phase).
  `roto_data.js` = `RA.ROTO=RA.ROTO||{};RA.ROTO.cw=<that json>;` (regenerate it with the snippet in the commit e99a0c5 / just json.dumps).
- Verify the cycle by eye too. The ankle-crossing detector was noisy. We confirmed 14 frames by counting wide-stride frames on the contact sheet (every ~7 frames = one step).

### 3.5 Retarget onto the rig + calibrations (`roto.js`)
- Image angles from a ~45° rear camera are foreshortened. We de-foreshorten (`atan(tan θ / 0.72)`) and then calibrate against hand measurements of the most side-on frames:
  - Thigh swing: recentre on the traced mean and stretch it **x2.1**. This was checked with `strideStats()` against the measured foot split. Ref (MediaPipe, f33–61): peak split **1.0–1.17 leg lengths**, front foot ~0.4 leg ahead of the hip, rear ~0.7 behind. Ours now: **1.08 / +0.40 / −0.68**.
  - Lean x1.22 (frame 47 measured ~47°). Head: `nodN = −lean·0.55`, set to look forward. Not traced.
  - **Front foot must land ahead** (Erik t1764u): the knee opens through the end of the swing into contact (`ext` 0.6).
  - **Swing fold** only around mid-swing (foot passing under the hip). It is zero at toe-off and at contact, so the trailing foot stays low as it leaves.
  - **Rear leg in stance**: the knee opens as the foot trails (×(1−0.8·rb)), so the toe stays on the ground through push-off.
  - Foot roll can't be seen from a rear camera. It is derived (flat while planted, toe-down in swing).
- Aoi uses the same table with her left hand on the scabbard (`P.arm.L` override).
- Check numbers in the browser: `strideStats(ext, amp)` returns `split front back` in leg lengths.

### 3.6 Planted-foot locking (no foot slide)
- `rotoCw` returns `P.stance` ('L'/'R') from the thigh velocity (the stance leg's thigh moves backward).
- The root is advanced by exactly what the planted foot travels back: `r -= x[stance] - prev[stance]`. `x` is the ankle's screen-axis position `ankX·cosA + ankZ·sinA` at the camera angle used.
- Do NOT pick the stance foot as "the lowest ankle". That gave backward drift and jitter for us. Check the lock with `td2Dbg2(1)` in `td.html` (the root must increase every frame).

### 3.7 Two-body grips (`pair2.js`)
- Each body has its own keyframe track `[[frame, pose], ...]` (frame = reference frame − section start, 30 fps), eased with smoothstep. The poses are built from a neutral `P0()` + the traced values, not from the pose library.
- Contact points are solved every frame with an iterative screen-space IK (`reach(who, P, side, targetScreenXY, o, lateral)`, 7 iterations on `P.arm[side].ik`):
  - Ryo's right hand goes to the front of the enemy's throat (`neck + (14K, 2K)`), and his left hand locks onto his right wrist.
  - The enemy's hands go to Ryo's forearm (2/3 of the way to the wrist).
  - Aoi: left hand to the enemy's collar. Her right hand drives the saya behind his knee (`kneeL`), then to his head for the hilt slam.
  - The sheathed sword is drawn by `sayaD()` and her hip sword is hidden during the move.
- Camera angle: we use a **rear three-quarter view** (`A = π/2 + 0.38`), the same side as the references, so the nearer attacker reads over the enemy. With a front three-quarter view the enemy completely hid Ryo.
- Lessons: contact points must be re-solved after every pose change (solve Ryo's arm from the enemy's neck, then the enemy's hands from Ryo's solved arm). Grounding happens inside `figure()`, so always pass fresh clones (`air` is added once after `grounded`).

### 3.8 Harness, renders, side-by-sides
```
cd tools/takedown
/workspace/pwenv/bin/python3 render.py /workspace/ch1-redraw/td/rc_ryo "rotoClip('RYO',87,12,14,Math.PI/2,2.1,640,540)" rc 0
/workspace/pwenv/bin/python3 render.py /workspace/ch1-redraw/td/r2 "td2Clip('RYO','THUG_S',1.5)" r2 0
cd /workspace/ch1-redraw
python3 mp/sbs.py mp/rb.json 33 61 td/rc_ryo shots/takedown/sbs_crouch_ryo.mp4 "ref_b 0:01.1-0:02.0" 3                    # crop follows the tracked hips
python3 mp/sbs.py "fixed:440,130,820,560:ref/rb_td" 36 78 td/r2 shots/takedown/sbs_ryo_takedown_thug_s.mp4 "ref_b 0:12.2-0:13.6" 1
```
- `render.py OUT EXPR NAME [fps]`: fps `0` = PNGs only. It prints `ERRS []`, which must be empty (0 page errors).
- `sbs.py` pairs reference frame j with our frame j at 30 fps (reference left, ours right, frame labels at the bottom).
- Strips are built from the sbs frame folder (`<out>.mp4_f/`). Then **delete the frame folders** (`shots/takedown/*_f`, `td/*`).

### 3.9 Reviewing frame by frame
- Contact sheets of the reference crops and of ours at the same frame indices (see the strip snippets in the git log). Look for: foot split at contact, planted foot staying put, the trailing foot not floating, hands actually on the contact points, the KO frame lining up with the reference beat.
- Measure, don't eyeball, when you can. Use `strideStats`, the lock check, and pixel marks for heights and lean.

## 4. Status (2026-12-07, 3:50 PM EST)

| Item | State |
|---|---|
| Crouch-run (Ryo, Aoi) traced from ref_b f33-61 | **Approved by Erik** ("absolutely beautiful"). In game as the Alley Cat sneak sheets `*_snk(_cap)`, uniform + 13 outfits (commit 474d1aa, token ra5) |
| Ryo v3 (grab, throw-down, kneel, kneeling headlock, neck pull-up KO), ref_b f36-111 hand marks | **Approved**. In game (`@@FFF_TD3`, commits 1779c28, fb4fc48, 1315169) |
| Aoi v3 (sheathed hook behind the knees, hard drop, hilt slam KO), ref_a beats | **Approved**. In game (same commits) |
| Cinematic | In game: Alley Cat sting 1.42x approach / 1.55x hit, 0.35x ease into the KO, 330 ms hit-stop + opn_punch / opn_blunt |
| Outcome rule | **Changed (Erik t1770u/t1771u)**: lone enemy = KO (stays down, attacker stands, camera eases out); crew = battle from the hit freeze (free first turn / downed opening still apply). Replaces the level-gap rule for Alley Cat only |
| Front / back regular ambush | the other bot's job; see section 7 |

## 5. Lessons learned
- **v1 was rejected ("Scooby-Doo walk")** because it was built from a few stills plus the game's old motion style: exaggerated knee pumping, feet staying under the body, made-up timing. Trace the real clip at native fps instead.
- **Feet must step out in front**: at contact the stepping foot lands ahead of the other with a visible front/back split. Our first trace kept both feet under the body (the rear camera hid the swing). We fixed it by measuring the real split.
- **Trailing-foot lift**: don't fold the knee right after toe-off. The trailing foot should leave low.
- **Contact points between the two bodies** come from IK every frame, never from fixed arm angles. Draw order follows the camera (nearer body last).
- MediaPipe needs a single, clearly visible body. Expect to hand-mark anything with two people touching.
- A rear camera can't show side-view angles. Say so in reports, and calibrate on the most side-on frames.

## 6. Wiring into the game (DONE for Alley Cat, Dec 7)
How the approved v3 pair is wired, so you can copy the pattern:
- **Live code-painted, not baked**: `tools/takedown/wire.py` embeds the rig sources (`ryoaoi/ra.js`, `wardrobe.js`, `castredraw/{cast,girls,males}.js`, `takedown/{roto_data,roto,enemy,pair2}.js`) into `tools/takedown/td3_block.js` and inserts it between `/* @@FFF_TD3_BEGIN` and `/* @@FFF_TD3_END */` right after `@@FFF_RYOAOI_END`. Rerun `python3 tools/takedown/wire.py .` after any change to those files (idempotent).
- The old `opnTDPlay` body is replaced by a one-line route (`@@TD3 route`) to `FFF_TD3.play(r, T, who, flip, impact, done, vdir)`. `play` hides both sprites, draws the pair on a world-space canvas (`canvas.td3`, mirrored when the attacker is on the enemy's right), starts at f18 (Ryo) / f30 (Aoi) because the sneak already did the approach, and drives story time from rAF only while it plays.
- Victim build: `FFF_TD3.vicOf(id)`: the enemy's own rig if `RA.VARS[ID]` exists, else THUG_T (bouncer / doorman / c2_boso / ck_dealer), the BULLY3 female build (c3_mari, ck_hostess, hc2_mayu, tn_emi, tn_kyoko, tn_nene, nami, s_pony), else THUG_S. Table in AUDIT.md.
- The sneak sheets are baked: `tools/ryoaoi/bake.html` job `snk` = `RA.rotoCw(i/8, WHO)`; `./bake.py <out> who=ryo,aoi of=all jobs=snk,snk_cap`, copy to `world/`, bump `AC` in `tools/ryoaoi/block.js`, `apply.py .`.
- The Nails-gang shadow demo (n13, ~line 49098) also calls `opnTDPlay` with no `W.ambOn`: it plays through like a lone KO, no sting, blue glow.
- Shared-code fix: `ambStingRelease` fired `done` twice (onfinish + timeout), so `ambKO` ran twice; now guarded.
- Tests: `tools/takedown/test_td3_route.sh [tree]` (routing guard, see 7.4); `tools/takedown/ingame.py tree out who enemy ko|fight dir [mates] [grant]` records a trimmed 8 s 1x clip + frame sheet. Suites: run the 4x suites (sped up in the harness only) with `SITE`, `FFD`, `FFD_INDEX` set to the tree, rerun failures at 1x, 0 console errors, wait while load > 6, free ports, kill only your own PIDs. Runner `/workspace/ch1-redraw/test/run17.sh`. Unpublished build only; going live needs Erik's OK.

## 7. Regular ambush (front/back), keeping Alley Cat separate
Line numbers are from the ch1-redraw tree on Dec 7 and will drift; search for the names / tags.

### 7.1 What the current regular front/back ambush uses
| Thing | Where (approx line, search tag) | Safe to delete when you replace the regular ambush? |
|---|---|---|
| `ambStrike(q, via, sd)` | 18946 | **No** (rewrite the animation part only). Its first lines hold the Alley Cat route (see 7.2), the outcome (`ambFx`) and `done()` -> `ambKO` / `ambFight` |
| `ambSide(q)`, `ambFx(side,d)`, `ambTap(p)`, `ambushAct()`, `ambCtxOk`, `ambOkTap`, `ambSees` | 18915-18945 | No: targeting / rules shared with Alley Cat |
| `ambAnim(s, who, side, flip, impact, done, vdir)` + `AMBA` timing table | 19125-19127 | Yes, the body (the regular strike drawing). Keep the name and signature: the Alley Cat wrapper (`ambAnim = function ... W.opnTD ...`, ~42807) and the Genji lesson (`amb:` hook ~49981), and the scenes at ~22321 / ~26853 call it |
| `ambHold` | 18969 | Yes if you drop `AMBA` (it only reads AMBA timings) |
| `ambVdir`, `FFF_AMBV`, `ambvPre`, `<who>_ambv` sheets (`world/ryo_ambv.webp`, `aoi_ambv.webp`, v6.5.65) | 18963, 31444 | Yes, they are now only the regular above/below strike. Remove the `FFF_AMBV`/`ambvPre` lines in `opnTD` (~42804) at the same time; Alley Cat ignores `vdir` |
| `AMBS.front` / `AMBS.back`, `ambSting`, `ambStingEnd`, `ambStingHandoff` | 19011-19045 | Keep `ambSting*` (Alley Cat uses `ambSting('alley')`, `ambStingZ1`, `ambStingRelease`). You may retune `AMBS.front/back`; **don't touch `AMBS.alley`** (set by @@FFF_TD3) |
| `ryo_amb.webp` / `aoi_amb.webp` strike sheets | IMG keys | **No**: Genji's lesson (~22488) mirrors them for the student, and `opnRyoSheet` / `opnHbSheet` / `opnPose` (~42385-42411, RYOAOI override ~87186) use them |
| `ryo_opn.webp` / `aoi_opn.webp` | RYOAOI block ~87186 | **No**: feed `opnPose`, which Genji's lesson uses |

### 7.2 Where Alley Cat splits off (do not change)
- Before the grant (`SAVE.gsk.alley` unset, or no `gskLive()`), a tap from behind goes `ambTap` -> walk in -> `ambStrike(q,'tap','back')` -> regular back ambush.
- After it: `acTapUp(q)` (~42747: gskLive + opnHas('alley') + opnSnkFoe + not noticed + opnSnkCtx) is checked in `ambTap` (~18940, starts the crouch-run sneak `opnSnkStart`) and at the top of `ambStrike` (`world:amb2:alley:`), which calls `opnTD(q)` -> `ambAnim` wrapper -> `opnTDPlay` -> `FFF_TD3.play`.
- **Never touch**: `acTapUp`, `opnSnkFoe`, `opnSnkNoticed`, `opnSnkCtx`, `opnSnkStart`, `opnSnkPose`/`opnSnkSheet` and `*_snk(_cap).webp`, `opnTD`, the `ambAnim` wrapper at ~42807, the `@@TD3 route` `opnTDPlay`, the `@@FFF_TD3` block, `AMBS.alley`, `ambStingZ1`, `ambStingRelease`, `tools/takedown/{td3_block.js,wire.py,pair2.js,roto*.js,enemy.js}`.
- Guard: `tools/takedown/test_td3_route.sh` must still print `ROUTE_SUITE PASS` after your change.

### 7.3 Recipe for the new front/back ambush
1. Trace Erik's reference clips only (sections 3.1-3.6): frames at native fps, MediaPipe or hand marks, joint JSON, foot locking. Never start from `ambAnim`'s old poses.
2. Put the poses in a new file next to `pair2.js` (for example `tools/takedown/amb2.js`) using `RA.figure` / `enemy.js` builds and the same `state(f, vic, o, K)` + `paint(g, S, K)` shape, and check them in `td.html` + `render.py` side by side against the reference.
3. Add it to `SRC` in `wire.py` (or a second block) and replace the **body** of `ambAnim` for the regular case only, keeping the signature and calling `impact()` at the hit and `done()` at the end exactly once. Leave the `W.opnTD` wrapper alone so Alley Cat keeps winning.
4. Delete the regular-only items marked "Yes" in 7.1 in the same commit; keep everything marked "No".
5. Test: `test_td3_route.sh` (PASS), `ingame.py ... grant=0` clips for your new back/front strike, the 4x suites + play-through with SITE, 1x reruns, 0 console errors. Commit specific files, no push.

### 7.4 The routing test
`test_td3_route.sh` runs six in-game cases: before the grant Ryo from the left and Aoi from above must be the regular ambush (no `world:td3:start`); after the grant Ryo right/above, Aoi below, and Aoi with a crewmate must all play the v3 takedown; 0 console errors.

## 8. New regular front / back ambushes (branch `aoi-front`, Dec 7 2026, NOT merged or published)
- Files: `tools/takedown/amb2.js` (poses: `RA.AMB2.AOIF` Aoi front, `AOIB` Aoi back, `RYOF` Ryo front, `RYOB` Ryo back, `RA.AMB2.paint`),
  `amb2_block.js` (the `@@FFF_AMB2` in-game player), `wire_amb2.py` (inserts the block after `@@FFF_TD3_END` + a one-line hook at the top of
  `ambAnim`; idempotent; does NOT touch the TD3 block, `wire.py` or `td3_block.js`), `ingame_amb2.py` (1x phone clip of a regular strike:
  `tree out who enemy ko|fight dir front|back`), harness `amb2Clip(vic, K, ko, W, H, step, 'AOIF'|'AOIB'|'RYOF'|'RYOB')` in `td.html`.
- Routing: Alley Cat still wins first inside `ambStrike` (tap / Ambush key from behind, unseen, with `SAVE.gsk.alley` + `gskLive()`; one flag for
  both characters). Everything else that reaches the regular `ambAnim` with `W.ambOn` set (front, and back before the unlock / run-ins /
  noticed) plays the new move. Genji's lesson and the scripted `ambAnim(r,'ryo','front')` scenes have no `W.ambOn` and keep the old cels.
- Outcome unchanged (`ambFx`): front = fight with the usual opening; back = fight, or KO when he is far weaker (existing level-gap rule).
- Freezes under Alley Cat (330 ms hit-stop, sting 1.55x / 140 ms / 850 ms): 280 ms on the main hit, 70 ms Aoi's first thrust, 60 ms Aoi's kick,
  sting tier `AMBS.amb2f` (1.45x, 120 ms, 650 ms). No slow-mo. The 7.1 "Yes" items (AMBA, `<who>_ambv`, ...) are still in the file (the old cels
  remain the fallback if the rig fails to load); delete them only once Erik approves these moves.
- Poses are built from beat sheets of Erik's clips (limb angles inferred, not traced); Ryo's lariat is grounded standard mechanics.
