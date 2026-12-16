# HANDOFF_DONE: Cheap Shot chain + four takedowns (branch alley-cat-moves, Gwent Game, Dec 15 2026)

State: v6_multi APPROVED by Ernest (Dec 15). Branch alley-cat-moves pushed from /workspace/pub (never main / gh-pages). Ready to merge into ch2-combined; run the full regression gate after merging. Release checks: section "v6_multi release checks" at the end. Last code commit 61572c6e.

## Done
- Alley Cat to Cheap Shot chain (FFF_CSC), Ch1 and Ch2 once Cheap Shot is unlocked.
  - Window: 0.15x slow motion, 5 s, reach 106 units (about 6 ft), cool desaturated grade, dark vignette, radial edge blur, a ring plus a chevron on each valid man.
  - Camera: frames hero and target in 400 ms (zoom 1 to 1.45, origin kept inside the visible window, so no void).
  - Every marked man is locked (spot and facing) for the whole window.
  - Tap: about 0.3 s dash with afterimages, then the move. No tap: back to normal.
- Moves (F.TD2 via the @@CSC3 block, sources in tools/cheapshot/csc4_*.js, run patch.py):
  - CSAB: Aoi back.
  - CSAF: Aoi front.
  - CSRB: Ryo German suplex; he releases on impact.
  - CSRF: Ryo front catch, stomp and chop.
  - The side comes from facing.
  - Crew: the battle starts on the FINAL IMPACT frame (csSting: push from the current camera, small shake, warm flash 0.26 alpha, 0.12 s hit-stop).
  - Lone man: KO, the full move plays, and he stays down on his own lie art.
- Crew HP = the ambush table x CSK 0.85:
  - back 0.53 (strong 0.64)
  - front 0.68 (outlevelled 0.60, strong 0.77)
- FFF_LOFX keys: cscblur, cscgrade.
- Body types: FFF_BODY (tags plus per-build profiles slim/average/big/short/boss; an untagged key = average), bodytypes.py, coverage.py.
  - Ch1 gate passes: 0 failures, 5 card-rival hc_* keys excluded.

## For the other bot (Ch2 body types are yours, Ernest Dec 15)
1. Tag the key in FFF_BODY.T in index.html as key: [build, ff], or a bare ff for average. The generated tags are in tools/cheapshot/bodytypes_tags.js.
2. Run python3 tools/cheapshot/bodytypes.py to get the table (bodytypes.md / .json / _tags.js).
3. Run python3 tools/cheapshot/coverage.py --ch 2. It writes coverage_ch2.md and exits 1 on failure. --reuse re-tabulates.
   - Keep --ch 1 passing.
   - Put non-overworld prefixes in EXCL.
4. Lab check: LOOK=<key> tools/cheapshot/lab.sh out.png CSAB 15.2,37.2,44.2,60.4
- Ch2 today, for reference only: 110 keys, 260 failures, all "art not drawn" on 65 keys (mostly c2r_*); 45 keys clean.

## Known issues
- Looks with no lie sheet (cafe_stu, stu_tanaka/mori/kimura): in the move they lie flat on their hurt frame, but after a KO the world's own downed body (lieEl) needs <look>_lie, so they vanish. This happens for any KO of them, not just Cheap Shot.
- An Alley Cat's man 1 can vanish from the floor during a long window (the dungeon's own after-KO cleanup).
- Ch1 crew mates who saw man 1 drop turn to look (opn ambKO), so a crewmate who saw it always gets the FRONT move. A back move needs a man who did not see it.
- The purple aura and the "?" on dungeon foes are the game's own (they are there before the chain).
- In captures ambFight is stubbed: crew clips end on the held impact frame.

Clips, sheets and notes: /workspace/cheapshot-review/ (NOTES.md has everything).

## v2 rework (Dec 15, 12:00-12:50 PM ET), after Ernest's review of the v1 previews
Previews: /workspace/cheapshot-review/v2/ (one enemy: bully1, the Ch1 average bully with full art and a lie sheet; open floor in dl_hall at XY 450,500).

- Pacing (@@CSC5):
  - The Alley Cat's OWN slow moment before its KO is now the target-selection window (grade, ring markers, TAP prompt; the Alley Cat creeps at 0.15x).
  - A tap finishes the Alley Cat fast (1.8x, 0.08 s freeze), then a dash, then the Cheap Shot at 1.35x. Each move's last slo is a brief slowdown; the FINAL impact is the slow frame (hit-stop 0.28-0.3 s); then it snaps back.
  - No tap: the normal Alley Cat ease-out.
- Aoi (CSAB, CSAF):
  - Attacker base angle is front 3/4 (AFACE), and CSAF turns through her front, so her face shows throughout.
  - The sheathed sword comes down fast at the end; the impact is the slow frame.
- No flip after a move (C3): the downed body keeps the move's last facing (csLieFl -> lieEl and ambDown), and the "?" bubbles stay hidden over him.
- Ryo FRONT (C5): after the knee drop, Ryo comes around to the enemy's front, turned to face him, for the collarbone chop. The enemy falls backward flat on his back.
- German suplex (Ryo BACK): motion and enemy orientation unchanged (Ernest: it is good). Only Ryo's head: fix() keeps the HERO's head and neck at least 11 units above the floor, so it can no longer be drawn under the floor, cut off from his body. sprite_check C4 (broken / split) = 0 on every Ryo suplex frame.
- Enemy art fixes found by the new checks:
  - Each frame's own lowest pixel now stands 3 sheet px above the floor (it was the cell bottom 4 units below it, so he sank about 16 px under the hero's floor).
  - Tipping frames lift by however far the turned sole would dip.
  - The band puppet's soles never go under the floor.
  - A deeper knee overlap, so a bent knee no longer splits the leg (sprite_check C4 on CSAF / CSRF frames: 5 -> 0).
- Ryo's takedown rig hair shadow (hairD) is darker, closer to his sheet.
- Body builds: FFF_BODY now uses the four-build scheme (Student / Adult / Heavy / Giant).
  - slim and short -> Student, big -> Heavy, boss -> Giant.
  - Giant has amb:false; Cheap Shot targeting skips any amb:false enemy, and the Gray Coats are listed as non-targets.
  - BODY.of() reads tools/body_builds/builds.json rows (build, ambush, head / shoulder / feet, body_w) once tools/move_check/body_import.py copies them in.
  - **builds.json was NOT on origin/ch2-combined** at 12:05 PM ET Dec 15. After his push: git fetch, merge, python3 tools/move_check/body_import.py, then re-run move_check.
- Tools:
  - tools/sprite_check came in with the origin/ch2-combined merge; it runs unchanged.
  - tools/move_check is new (README.md there): export_frames.py feeds sprite_check, move_check.py does the per-enemy geometry check (Ch1 scope), body_import.py loads builds.json.
  - coverage.py --ch 1 still passes: 22 enemies, 5 excluded, 0 move failures.

### Check results (v2)
- sprite_check on 362 exported frames (bully1, every 2nd frame of AOI, RYO, CSAB, CSAF, CSRB, CSRF), thresholds untouched, nothing exempted: 251 FAIL in 216 files. **C4 broken / split = 0** (no detached head or split body).
  - Aoi rig frames, C10 x104: the takedown rig's outlines are 7-8 px thick at sheet scale; her sheet's are 2 px. This holds for the whole rig (the shipped Alley Cat too); there is no single line-width setting. Needs Ernest's call: thin the rig's lines, or accept.
  - Ryo rig frames, C5 x76: brightness of his lit colours is 0.52-0.56 against his sheet's 0.62-0.69 (back and 3/4 views hide the red shirt and face that his front-facing sheet frames average in). It was 0.46 before the hairD change.
  - bully1 stand frames, C2 + C11 x35: the purple Warden aura lines in his own walk-sheet cell (drawn unchanged).
- move_check, Ch1 (15 enemies x 6 moves): 74 of 90 move rows flag something; AOI passes on 12 enemies.
  - plant: during tipping frames, some reaction poses still dip 7-28 px under the floor or float about 13 px (paint).
  - miss: the RYO Alley Cat's first jab (f9.5) is 17 px off the body on most enemies; CSAB's final saya tip lands 9-15 px short of the chest; s_boy (Student) misses on most contacts.
  - downed: kurata and mai lie up to 58 px low.
  - The impact sheets are in v2/checks/sheet_<MOVE>.png.

### v2 known issues
- The move_check findings above are real and not fixed yet. Next: per-build tuning of contacts (Student) and the tipping-frame plant.
- Man 1 (the Alley Cat victim) fades out during the Cheap Shot: the dungeon's own after-KO cleanup.
- The rig-vs-sheet outline and brightness gap (C10/C5) needs Ernest's decision.
- The other bot's new sprite_check body-build check is not on origin yet, so it did not run.

## v3 (Dec 15, 12:40-2:15 PM ET): check fixes + Ryo FRONT clothesline (Ernest)
Previews: /workspace/cheapshot-review/v3/ (same set and setup as v2: bully1, dl_hall Library hall, XY 450,500). render.sh there re-renders it.
- New CSRF finish (Ernest, 1:04 / 1:05 PM): The Rock's clothesline replaces the chop. The opening is kept: the punch catch, the shove past, the stomp to the back of the knee, and Ryo coming round to his front.
  - He looks up and staggers up off the knee (f29.5-33.6).
  - Ryo sets a step off and charges two quick steps (run legs). His right arm is cocked back, then whips through STRAIGHT (targets past arm's reach, no elbow) across the neck and upper chest.
  - Impact f33.8 (ko): slow frame, the engine's hit-stop, push-in and shake. His legs sweep up and he flips back, then lands flat on his back (slam f38.6) with the bounce kept.
  - Ryo follows through a step past the spot, then settles. Survive: the battle starts at f33.8. KO: the full move, and Ryo recovers snappily (STAND by f46).
  - The activate sound and the TAP prompt are untouched.
- Contact assist (@@MCHIT, SPV): on each scripted hit his drawn art slides (eased over about 4 frames) until the striking hand / foot / saya / forearm touches his ART. Horizontal first; a few px vertical jolt; never into the floor.
  - The saya is aimed up to 0.25 rad on 'tip' / 'mid' hits.
  - Timing and choreography are unchanged.
- Placement (@@MCFOOT): each frame stands on its own measured lowest art row. Tipping frames lift by the exact turned-art dip; band-puppet pieces are measured; the lie sheet uses its own bottom row.
- Outlines (@@OLK = 0.3): the shared takedown rig strokes INK lines at 0.3 width, so Aoi / Ryo move frames (and the shipped Alley Cat) match the sheet line weight. The ponytail sheen is clipped, and its outline is re-stroked.
- Ryo's lit colours are left as they are: no front-facing frame fails C5. The one C5 left is RYO f22 (back 3/4).
- csrec.py: in front captures, man 2 now spawns at X+96, Y+10, clear of man 1 (capture setup only).
- enc.py: contact-sheet tiles follow the action (each crop is centred on what moved in that frame).
- move_check: CSAF f12 / CSRF f11 = the catch of his punching FIST (band .45-.80). CSRB f19.6 = 'slam' (his art lands -3..9 px from the floor). CSRF f33.8 = 'foreR' (forearm), lariat band .62-.92.
  - Not targets (skipped, with reasons): sub-bosses kurata, mai, bando, mizuno; NPCs s_boy (library Sota) and cafe_stu; hc_ rivals; Gray Coats; Giants / bosses.
- tools/move_check/strip.py KEY MOVE WHO OUT.png f1,f2,... [zoom] [cols]: a pose strip with the game's own Cheap Shot painter. c2where.py locates a sprite_check C2 run.
- coverage.py: CSRF contact is now 'armR' (forearm segment) to the collarbone at f33.8. --ch 1 passes: 22 enemies, 5 excluded, 0 move failures.

### Check results (v3)
- move_check (Ch1, 10 target enemies x 6 moves): 7 of 60 rows flag (v2: 74 of 90 over 15 keys). All 7 are the same item: the RYO Alley Cat sweep at f12, where the ankle is 6-12 px under his heel. His swept heel is already rising on the cue frame, so closing it needs a sweep-timing or choreography change. Not done (off limits).
- sprite_check, same set as v2 (bully1, every 2nd frame, 362 frames): 251 FAIL in 216 files -> 74 FAIL in 39 files (1 exempt).
  - C10: 105 -> 0. C5: 76 -> 1.
  - C2: 36 and C11: 36. Except one Ryo C2 (CSRF stomp), these are bully1's own baked purple aura wisps in his walk-sheet cell (they fail on f0, before any move).
  - C7: bully1 CSAF f24 (band-puppet arm 0.42 > 0.40).
  - Exempt: Ryo CSRF f33-36 C7 (the straight-arm lariat), with its reason in sprite_check.json.
- New CSRF frames (bully1, every frame, 100 files): the lariat section f28-46 is clean, except one bully1 C10 at f41 (lie sheet, 5 px outline). Its opening frames fail only bully1's aura C2/C11 and the stomp C2 (unchanged).
- Wider set (10 enemies, every 4th frame, 1023 files, before the last lariat tweak): 0 hero failures. The enemy failures are their own baked aura wisps (C2/C11), plus the enemy sheets' line weight at puppet scale (C10 on hall_mon / stu_*).


## v4 (Dec 15, 1:53-3:15 PM ET): no stretched limbs, no exemptions, RUNNING clothesline (Ernest)
Previews: /workspace/cheapshot-review/v4/ (same set and setup as v3). render.sh re-renders all four; render_ryo_front.sh re-renders only Ryo FRONT.
- C7 exemption for CSRF f33-36 removed from sprite_check.json. No C7 exemptions are left. No thresholds changed.
- Enemy arms (@@NOSTRETCH, SPV band puppet): each band piece may turn only a little away from how it sits in his own drawn frame (hip 0.2, knee 0.25, neck 0.18 rad), and one leg pair is drawn. Cut hands and forearms no longer slide off his arms, and he never shows four legs (CSRF catch / stagger / impact / fall, CSAF f24).
- Most enemy C7 hits in the first v4 run (153 frames) were his floor shadow. pupPaint and the lie sheet draw a 0.22-alpha ellipse, which counted as a far "limb". Sprite exports now set FFF_SPV_NOSH, so the shadow is left out of the exported figure only. The game still draws it.
- CSRF is now a RUNNING clothesline modeled on The Rock's. The opening is kept (catch, shove, knee stomp, round to his front, well back for the run-up). Then:
  - Ryo pushes off at f31.4 and runs at full speed (run legs), right arm held out wide and straight.
  - The arm is 59 of the rig's 60.5 arm length, aimed at his neck / upper chest from his drawn standing height, and angled about 37 deg across his body (foreshortened, never longer).
  - He runs THROUGH at f33.8, then on past (to xf+300K), brakes, turns back and settles (STAND f46).
  - The enemy, hunched from the stagger, takes it across the chest, his legs fly up, and he flips back and lands flat on his back behind Ryo's path (bounce kept).
  - ko / slo / hit-stop / push-in / shake are at f33.8 as before. Battle timing rules are unchanged.

### Check results (v4)
- sprite_check, every frame (step 1) of all 6 moves x 10 Ch1 targets, hero + enemy: 7220 frames. 1796 FAIL in 1210 files, 0 exempt.
  - C7: 153 -> 20 (first v4 run -> final). Enemy C7: 0.
  - Hero: 60 FAIL on 7 frame numbers.
    - CSRB f17/18/21 C7 (20): Ryo's German suplex bridge. His legs are bent at natural length; the foreshortened torso makes the leg chain read as a limb. (Superseded by v4b below: the suplex was redone and C7 is now 0.)
    - CSRF f25-27 C2 (30): the straight hem of Ryo's coat during the knee stomp (shared rig coat).
    - RYO f22 C5 (10): back-3/4 crouch colour stats (shared rig).
  - Enemy: 1736 FAIL (C2 838, C11 485, C10 163, C4 180, C6 70).
    - These come from his own art: the purple aura wisps on the standing walk-sheet blit before each move, his hurt/lie art (bully2/drum/paint C2, the drum lie sheet split C4, paint hurt C6) and the sheets' own line weight (hall_mon, stu_* C10). The source webp sheets fail the same checks.
    - Two in-move frames are not traced to a source sheet: bully4 CSRF f41 C10 (lie sheet blit) and stu_kimura CSAF one C10.
- move_check (10 targets x 6 moves): 2 FAIL, the RYO Alley Cat sweep f12 (ankle 6 px off his body) on bully1 and bully4. That is down from 7 in v3; there is no contact assist there (upright blit). CSRF lariat: forearm at 0.64-0.76 of his height on all 10.
- coverage.py --ch 1: 22 enemies, 5 excluded, 0 move failures.

## v4b (Dec 15, 3:17-4:00 PM ET): zero hero failures; German suplex redone (Ernest, 3:39 PM)
Previews: /workspace/cheapshot-review/v4/ (render.sh = the four standard clips; render_enemies.sh = per-enemy clips in v4/per_enemy/).
- CSRB is now a real German suplex. Ryo stays behind the enemy, arms locked round the waist, FEET PLANTED with knees bent. His back arches (lean to -2.45) until head and shoulders reach the floor behind him and the enemy goes over onto his upper back. Then he lowers flat, sits up into a crouch and stands. No folded legs in the air, no upside-down Ryo, no revolution (the PI2 turn is gone; ayaw is 0). Timing and pacing are kept (impact still f19.6-21).
  - hands() clamps the enemy in before the lock (f12.5-20.6): the locked waist is never farther than a bent arm (36K) from Ryo's shoulder, so the arms stay bent (C7 0, no exemptions).
  - Ryo ends clear of the enemy's head (C.xr -58K).
- CSRF f25-27 C2 (coat hem): fixed in takedown code with a slight yaw into the stomp (0.15*sin over f24.2-27.8). No shared rig change.
- RYO f22 C5: extra Alley Cat Ryo key at f22 (lean -0.05). V is .59.
- RYO sweep f12 ankle: x12 = hx + 5K. move_check 0 fails.
- bully4 CSRF f41 C10: bounce settle key 41.2 -> 40.9 (sub-pixel phase noise). stu_kimura CSAF f17 C10: lean -0.30 -> -0.32 at f16 (same cause).
- csrec.py: env LOOK1 makes man 1 (the Alley Cat victim) wear a chosen look (capture setup only); used for the per-enemy clips.

### Check results (v4b)
- sprite_check, every frame of 6 moves x 10 Ch1 targets: 7220 frames, 1737 FAIL in 1148 files, 0 exempt. No thresholds changed, no C7 exemptions.
  - HERO failures: 0.
  - Enemy failures: 1737 (C2 834, C11 485, C4 180, C10 165, C6 73), all from the enemies' own source sheets.
- move_check 10 x 6: 0 fails. coverage.py --ch 1: 22 enemies, 5 excluded, 0 move failures.

### HANDOFF to the other bot: enemy source-sheet art (NOT touched, per Ernest)
- C2/C11: purple aura wisps on the standing walk-sheet blit before each move (pre-move frames); bully2/drum/paint hurt/lie art C2.
- hall_mon C10 and stu_* C10: the sheets' own outline weight (stu_kimura pre-move C10/C11 and hall_mon CSAF f12 C11 are the standing blit's aura).
- drum lie sheet C4 (split); paint hurt C6.
The source webp sheets fail the same checks (/tmp/srcart.json on the box was the comparison).

## v5_wired (Dec 15, 3:59-4:35 PM ET): steady05 phaser + White Focus marker wired into the Cheap Shot window (Ernest's two picks)
Previews: /workspace/cheapshot-review/v5_wired/ (bully1_alleycat_to_cheapshot_{aoi,ryo}_{back,front}.mp4 with game audio muxed in; _half_closeup versions; sheets). Re-render: render_v5.sh. Checks: checks_all.sh.
- Source files (index.html's @@CSCW block is generated, never edit it by hand): tools/cheapshot/csc_warp.js (from gen_warp.py; /workspace/cheapshot-cue/warp_steady/dropin_steady.js with only steady05), csc_focus.js, patch_csc5.py (inserts the block between @@CSCW_BEGIN / @@CSCW_END and applies the hooks).
- Sound: CSC.warpStart('steady05') in CSC.slo (the Alley Cat's slow moment = Cheap Shot becomes available), CSC.warpStop() at the top of close() (the tap/pick, expire, away, Esc, gone all go through it; 0.3 s roll-off + tap tail). CSC.WIN stays 5000 ms; the phaser is built for that length (no pitch rise: one fixed pitch, steady level). The slow-moment music duck is held for WIN + 700 ms (was 2600 ms). CSC.open (the non-Alley-Cat window) is untouched.
- Marker (CSC.FOCUS, default on; CSC.GRADE true brings back the old blue vignette / muted colour):
  - Static, nothing animates or flashes. Thin warm-white halo (rgba 246,242,232) hugging each marked man's outline, built once per man per animation frame he shows (a cached canvas; canvas shadowBlur, no ctx.filter, no CSS filter), drawn over his sprite with his body cut out so it shows above the game's purple drop-shadow aura.
  - The world blur: the room picture is drawn once when the window opens into small canvases in the room's own space (1/4 res, plus a 1/12 res copy drawn back up for the far field), between the room picture and the sprites, so the camera push carries them. Sharp within 22 px of the marked man, near blur to 52 px, far blur from 40 px to full at 200 px (the mockup's numbers in room px). A feathered ellipse round the lead + the man she is hitting stays sharp, and their figures are on the td3 canvas above the blur, so Aoi, her sword and her victim are sharp. The marked man's own sprite and the HUD are above/outside the blur. Other sprites on the floor are drawn blurred into the same canvases and hidden (.cscbg) while the window is open.
  - The world dims away from him (0 at 26 px, 0.26 from 96 px, as in the mockup) so the white halo reads on the light floor. It snaps on at open and off at the tap (no fades).
  - The old foot ring and chevron are hidden under the focus marker;. Nothing is flashed.
  - Fallback: if the room picture cannot be read (Ch2's baked town, an unloaded image) the old marker + CSS edge blur are used unchanged. Ch1 interiors (dl_hall) tested; Ch1 outdoors and Ch2 not.
  - Low tier (FFF_LOFX 'cscblur'): ONE 1/6 res layer (blur ramp 22 to 130 px) instead of the near + far pair. Hi tier: full quality.
  - The room's first halving is taken when the Alley Cat is armed (CSC.armed -> fwarm), about a second before the window opens.
- Perf (headless Chromium, CPU throttling 6x as a stand-in for an iPhone 6s, not a device measurement): window open work 17 ms unthrottled / 46 ms at 6x hi, 40 ms at 6x lo (one-time, once per window); per-frame JS 0.02 ms (0.12 ms at 6x); the layers are static GPU canvases, so there is no per-frame drawing. The compositing cost on a real 6s is not measured.
- Clip audio: enc.py renders the phaser offline (render_warp.py) at the logged start / stop and mixes it with the logged AU.play sounds. csrec.py logs the start / stop and has PROBEJS, THROTTLE, PERF env for the probes.

### Check results (v5_wired, current index.html, every frame re-exported)
- sprite_check 7220 frames (6 moves x 10 Ch1 targets): 1737 FAIL in 1148 files, 0 exempt. HERO / new-move failures: 0 (CSRB, CSRF, RYO, CSAF, CSAB, AOI all clean). Enemy source-sheet art: 1737 (C2 834, C11 485, C4 180, C10 165, C6 73), identical to v4b; still not touched (HANDOFF note above).
- move_check 10 x 6: 0 fails. coverage.py --ch 1: 22 enemies, 5 excluded, 0 move failures.
- Full regression gate and perf tests NOT run (previews first).

## v6_multi (Dec 15, 4:50-5:50 PM ET): multi-target Cheap Shot, no TAP prompt, impact-frame cuts, battle opens with him DOWN
Previews: /workspace/cheapshot-review/v6_multi/ (bully1_MULTITARGET_{ryo,aoi}_*.mp4; bully1_<MOVE>_<hero>_<..>_KO_full_animation.mp4 and ..._SURVIVE_battle_at_impact.mp4 for CSRB/CSRF/CSAB/CSAF; bully1_IMPACT_FRAME_SHEET_survive_cut_and_down_pose_battle_start.png). Re-render: render_v6.sh; checks: checks_all.sh, sc_final.py; sheet: sheet_v6.py.
**alley-cat-moves is ready to merge into ch2-combined.** (Local commit only, never pushed. Edits stay inside the Cheap Shot / Alley Cat / takedown code.)
- Source files (@@CSCW is generated, never hand-edit): tools/cheapshot/csc_focus.js, patch_csc5.py (new v6 hooks, all idempotent, tagged @@CSC6 in index.html).
- No TAP prompt: the element, its CSS rule and the comment are gone. The steady05 cue + the white highlight are the signal; tapping a marked man still plays the move. On the tap the phaser just stops (warpStop with its roll-off) and the move plays. No tap-confirm sound is wired (Ernest, 5:01 PM; tapCue / cheapshot-cue/tap_confirm untouched).
- Multi-target: every eligible man within CSC.R*1.3 (138 px from man 1, the existing ~6 ft reach) is marked (the cap of 3 is gone). Each gets the white halo and a sharp hole; the dim is now a union of all their holes. The camera frames the hero + every marked man. Per-enemy hit areas (hitQ) were already per man; tapping any marked man dashes the hero to THAT man, front/back from that man's facing. Giants / bosses / sub-bosses / minis / Gray Coat are still never targets (opnCheapFoe / csFoe tests). Selection window = the Alley Cat's own slow moment (WIN 5000 ms).
- Impact frames (verified against Ernest's definitions; no timing change needed): CSRB 19.6 (enemy body touches the floor, hit-stop .28 s), CSRF 33.8 (clothesline connects, .3 s), CSAB 60.4 (sheathed sword comes down, .3 s), CSAF 29 (sword down on his head, .3 s). KO = the whole animation plays (finish() then the snappy hero recovery); survive (the enemy has crew mates, fx.cs) = the battle starts at that frame after the hit-stop.
- Battle opens with him DOWN: ambFight records amb.cs; the fight wrapper sets ctx.acDown for a Cheap Shot fight (his own _down painting through the Alley Cat's acDownOpen: same lying body, flat, shadow, never flipped, proportional); he gets up about 150 ms after the swirl. Before this the battle opened with him standing (a pop-up).
- Note: a LONE enemy is always KO'd by a Cheap Shot (no battle in the game for him), so the KO clips end with him lying where he fell. The down-pose battle start applies to the survive path (enemy with crew mates).
- csrec.py env additions: REALFIGHT (leave the real ambFight running), EXTRA ('dx,dy,fa[,crew];...' more men in reach), PICK (tap the k-th marked man, 0 = nearest).

### What Ernest must verify in-game (v6_multi)
1. Down-pose battle start: after a Cheap Shot on a man with mates, the battle opens with him lying flat in the same pose and facing, no standing sprite, no flip, then he rises.
2. Multi-target tap: with 2-3 men in reach all glow and stay sharp, no TAP text; tapping each one (not only the nearest) sends the hero to that man and the move reads his facing.
3. Impact cuts: the battle starts on the impact frame for CSRB / CSRF / CSAB / CSAF (a KO plays the full move).
4. The steady05 cue plays in the slow moment and stops (roll-off) on the tap.
5. The A2 focus marker (white halo, dim, blur) on every marked man, snapping off on the tap.

### Check results (v6_multi, current index.html, every frame re-exported)
- sprite_check 7220 frames (6 moves x 10 Ch1 targets): 1737 FAIL in 1148 files, 0 exempt. HERO / new-move failures: 0. Enemy source-sheet art 1737 (C2 834, C11 485, C4 180, C10 165, C6 73), identical to v4b/v5.
- move_check 10 x 6: 0 fails. coverage.py --ch 1: 22 enemies, 5 excluded, 0 move failures.
- Full regression gate and perf NOT run. Preview captures have 0 console errors.

### v6_multi release checks (Dec 15, 6:02-8:40 PM ET) - Ernest approved the v6_multi previews; branch PUSHED (alley-cat-moves only)
**Last code commit: 61572c6e** (index.html unchanged after it). The release commit on top adds only tools/cheapshot/perf_cs.py, tools/cheapshot/mem_cs.py and this note. The pushed branch head is the commit that contains this note.
**For the other bot: alley-cat-moves is ready to merge into ch2-combined. Run the FULL regression gate after merging** (Ernest, 8:23 PM: no more full-game checks on this branch; the full gate + full-game perf are for the merged ch2-combined build).
- What changed (v6_multi): no TAP prompt; every eligible man in reach marked + tappable (no cap of 3); the camera frames the group; the battle a Cheap Shot starts (at the impact frame) opens with the enemy DOWN in his own pose; no tap-confirm sound (the steady05 phaser just stops with its roll-off on the tap). Details in the v6_multi section above.
- **Who survives a Cheap Shot:** the target survives (battle starts at the impact frame, enemy starts down) ONLY when a mate from HIS OWN crew is still standing. If he is the last of his crew he is KO'd (full animation, no battle). Men in other crews keep wandering. The multi-target previews used one-man crews (so each pick was a KO).

**Gate (partial run, tools/regate from rel89 against the frozen ch1_v6.5.89 baseline; output /workspace/gate-v6multi/out/v6multi/):**
- State pass, candidate + live: finished. vs baseline and vs live: **1 unexpected (blocking) diff, inherited from ch2-combined, NOT from the Cheap Shot work:** Old Ch1 save (legacy_c1), Menu > Player: new line "Start Spirit +10". It comes from the GGD-362 rebalance (Bond perk "Start Spirit", 4441e262, merged in from origin/ch2-combined, PERK table ~17077 there); absent from live fa67f2db; our diff vs origin/ch2-combined does not touch it. **The other bot must get Ernest's okay (intended rule) or fix it before publishing.**
- 156 non-blocking notes vs live, all kit glints (random kit glint spots moved per room/checkpoint), no other behaviour differences.
- Room music: 1773 checks, 0 wrong (state pass + the 1x real-audio walk through every building's doors, fights and reloads). Events: 24/24 PASS on the candidate; vs live the only difference is art_hallb (live FAIL -> candidate ok).
- **Page errors seen in the 1x room walk (notes, not blockers). None involve Cheap Shot / Alley Cat / takedown code; same functions are byte-identical on live main and origin/ch2-combined; inherited, for the other bot:**
  - c01_lib, c02_art: TypeError "Cannot read properties of undefined (reading 'foes')" at dgFoeSpots (index.html ~31720) <- fldPop (~29474) <- fldSurprise (~29686). fldSurprise is queued with libPend() when the Outdoor Track is entered; it seems to run after the walk has already left the field room, so FLDG[INT[W.inside.id].field] is undefined.
  - c03_cafe: TypeError "Cannot read properties of undefined (reading 's')" at lw (~27139) <- gkEnf (~30654) <- gkE2 (~30677). gkE2 is queued with libPend() on entering the gym lockers; it runs when GYMG[gymRoom()] is undefined (Ryo already in another room).
  - Not reproduced on other builds (Ernest: no more full-game checks); a guard on W.inside / the room id in those two libPend callbacks would stop them.
- Not run (stopped at 8:23 PM by Ernest's change of plan): the live-build events pass (cached), full-game perf, WebKit memory.

**Cheap Shot / Alley Cat perf (tools/cheapshot/perf_cs.py, real time, bully1 in dl_hall, rAF frame times; output /workspace/gate-v6multi/perfout/):**
- Hi tier (390x844 DPR3, unthrottled, 60 fps target), 2 runs per move: window 57.6-60 fps (worst 16.8-33.4 ms; the 3-man multi-target window 57.6 fps, worst 33.3 ms); moves CSRB 60.0 (worst 16.8), CSRF 59.4 (worst 33.3), CSAB 60.0 (worst 16.8), CSAF 59.4-60.0 (worst 33.2); recovery 60.0 (worst 16.8); the Alley Cat 58.3-59.4 (worst 50-83 ms: one first-frame spike as it starts, as before).
- iPhone 6s low tier, calibrated model (tools/p6s method: trace at 375x667 DPR2 with tier lo, est6s = max(10 x cpu, raster), split.py; 1 cold run each), **below the 30 fps floor**:
  - Moves: CSRB 22.0 fps6s (worst 138 ms), CSRF 21.5 (144 ms), CSAB 21.7 (132 ms), CSAF 21.3 (166 ms). Median frames 17-21 ms; the misses are p95 spikes of 92-107 ms (main-thread CPU work in the takedown canvas, mostly in the first frames of each move).
  - Window: 22.1-28.6 fps6s (worst 45-64 ms). Alley Cat: 21.1-25.5 fps6s (worst 208-308 ms, cold first frames).
  - The raw CDP throttle x10 numbers are far harsher (10-16 fps on everything incl. the Alley Cat) because this box has no GPU; the model above is the calibrated method used for earlier releases (the shipped Alley Cat measured 27.4 cold / 29-30 warm then).
  - **Not tuned in this round; nothing new simplified on low tier.** The low-tier simplifications already in this branch: FFF_LOFX 'cscblur' (the Cheap Shot window blur uses ONE 1/6-res layer instead of the near + far pair) and the Alley Cat's 'acdust' (dust 55%) / 'acmask' (same look). Open for the next round: cache the takedown's first-frame body cuts to bring the move spikes under 33 ms on the 6s model.
- Long-session memory (tools/cheapshot/mem_cs.py, 48 chains in one page, 4 moves rotating, multi-target every 4th, PT_SPEED 4): canvases 67 / 8.9 MB and decoded Image objects 71 / 119.3 MB, flat from chain 6 to 49; Cheap Shot leftovers in the DOM (.cscgl / .cscbg / csc elements) 0 after every chain; JS heap 19.0 -> 20.1 MB after GC (chain 6 -> 49, ~25 KB per chain); event listeners flat (148-149). The CDP Nodes count grows ~8 per chain in BOTH the chain run and a control run that only spawns + removes the test men (2341 vs 2333 at chain 48), so that growth is the harness's spawned sprites, not the chain. No leak found.

**Sprite / move checks (current index.html = 61572c6e; every frame re-exported):** sprite_check 7220 frames (6 moves x 10 Ch1 targets), 0 exempt: HERO / new-move failures 0; enemy source-sheet art 1737 (C2 834, C11 485, C4 180, C10 165, C6 73). move_check 10 x 6: 0 fails. coverage.py --ch 1: 22 enemies, 5 excluded, 0 move failures.

**Enemy-art failures for the other bot to diagnose (enemy source sheets, NOT touched, per Ernest; no thresholds changed, no exemptions):**
- C2 / C11 (834 + 485): purple aura wisps on the standing walk-sheet blit before each move (the enemies' own aura art), plus bully2/drum/paint hurt/lie art C2.
- C10 (165): Hall Monitor (hall_mon) and stu_* sheets' own outline weight.
- C4 (180): the Drum lie sheet (split body).
- C6 (73): the Paint hurt face.
