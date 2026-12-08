# release-b merge manifest (combined release, tentative v6.5.84; NOT pushed, NOT published)
Base: origin/main 98031ec1 (v6.5.83). Worktree /workspace/release-b/wt, branch release-b.
Merge order: arrival-fix, bike-merge, ryo-walk, nurse-fix, mat-spar, then aoi-front (fixes, features, then the Ryo-art branches with ryo-walk first so its later walk sheets win).
Legend: M = merged into release-b, V = verified present in the final build (marker/file check).

| # | Branch (worktree) | Head | What | M | V |
|---|---|---|---|---|---|
| 1 | arrival-fix (/workspace/arrival-fix/wt) | 892f1aa9 | Ch2 arrival fixes (wake3 cot, Block-won restage, bump, enf sit-up, '!' markers) | [x] | [x] |
| 2 | bike-merge (/workspace/bike-merge/wt) | b3bfb8f9 | Ch1 motor-scooter chase (lot, take-out, ride, chase/, station hand-off; kick-scooter wording/art purged) | [x] | [x] |
| 3 | ryo-walk (/workspace/ryo-walk/wt) | a7e661d1 | Ryo's longer legs, new front/back walk + sway, side walk/run from old model, serious face (Ernest APPROVED t3937u/t3938u) | [x] | [x] |
| 4 | nurse-fix (/workspace/nurse-fix/wt) | 4ed70a4c | Nurse bugs (Ota cot scale), old-art cleanup (kit/craft/csit), sparkn/carry fixes, standing poses ns2 rebake, img.decode gate | [x] | [x] |
| 5 | mat-spar (/workspace/mat-spar/wt) | ac75c666 | Mat spar animations (gym-strip stance/jab/cross/hook/kick, kneel, bow) + gym/kn longer-leg rebake | [x] | [x] |
| 6 | aoi-front (/workspace/aoi-front/wt) | dcbfddce | New regular front/back ambushes v4 (Ryo + Aoi; snap/echo fight start, ambGrunt with 3 embedded CC0 grunts, Ryo front curl). Ernest approved all four (Dec 8 ~7:30 AM EST); merged 345f83ab | [x] | [x] |
| 7 | post-merge: LONGJOBS union + full Ryo rebake with final bake.html; outfit-change walk-sheet decode gate; HANDOFF/START_HERE | release-b | | [x] | [x] |
| 8 | post-merge (Ernest, Dec 8): TEST-ONLY "Bike chase (test)" Menu button (BKTEST_BEGIN..BKTEST_END; remove before the real launch with `tools/release-b/bktest_apply.py <tree> --remove`) | release-b d3fded1b | plays the chase frame over the paused map; SAVE + fff* storage snapshotted and put back; Exit test at the top | [x] | [x] (t_bktest.py 19/19, SAVE/localStorage byte-identical, 0 console errors) |
| 9 | post-merge: test-harness fixes only (no game code): pt_fc arrival-cine tap-through + roofTold wait, close_menu shim, ch2ov stale line, td3 crew-mate/context settle, 120 s page loads, summ.sh blanks, lot_perf cut_detail | release-b 3f800f64..63bb46d4 | | [x] | [x] |

## Every commit per branch (oldest first)

### arrival-fix
- [x] M [x] V f30c03f1 arrival-fix WIP: wake3 cot under black, Block-won restaged on the crossing, bump push/clench/look-back reframed, enf sit-up under text; harness shim (tools/ch2st
- [x] M [x] V 2673ee49 arrival-fix WIP: wake_enf half-raised sit-up frame drops 24 sheet px so his seat stays on the cot
- [x] M [x] V 6ec9e6dd arrival-fix WIP: '!' markers set after popHunt in the c2Pop hook (the lookout came up without its '!'), and re-checked once a cutscene that cleared them ends
- [x] M [x] V 892f1aa9 arrival-fix WIP: vendor/lookout '!' sits above their Talk bubble instead of under it

### bike-merge
- [x] M [x] V f6a21436 WIP bike-merge: motor-scooter chase in Ch1 (art, chase/ package, MB block, station hand-off)
- [x] M [x] V 4889cfb1 WIP bike-merge: camera hand-off from the take-out close shot, push-in keeps the pair on screen, forced checkpoint/result saves, LOST test hook
- [x] M [x] V d53ce440 WIP bike-merge: take-out pull-back lands on the ride camera (no swing back)
- [x] M [x] V ff5dce1c WIP bike-merge: chase frame preloads + warms during the shrine scene / at the pickup (no stall on a transition)
- [x] M [x] V 67642838 WIP bike-merge: START_HERE notes
- [x] M [x] V 88d0ada6 WIP bike-merge: shrine only preloads; warm-up waits for the rack black; test preload check
- [x] M [x] V d00e8876 bike-merge: final notes + progress
- [x] M [x] V 9b3aba4b WIP round3: no kick-scooter art/wording in Ch1: 'No scooters in the arcade!', sotaWarm warms mb_atlas, dead bikeChaseOld text/help -> motor scooters, drop unused
- [x] M [x] V b3bfb8f9 WIP round3: PROGRESS (4x suite green)

### ryo-walk
- [x] M [x] V 34641a45 ryo-walk: Ryo's longer legs (thigh +6, shin +4 rig units, same scale) on walk/jog/carry/hcarry/rdy (+_cap), uniform + 13 outfits; new keyframed 8-frame front/bac
- [x] M [x] V 3a333fc5 ryo-walk: notes + review recorder (rec_walk2.py, zoom2.py)
- [x] M [x] V b4d10f97 ryo-walk v3 WIP: ryoWalkFront3 (old model's front/back walk cycle on the longer legs), tables fitted vs old sheet
- [x] M [x] V 7693c93b ryo-walk v3 WIP: front/back hair like old model (ryoHair), RA_RYOHAIR flag
- [x] M [x] V 208f00bd ryo-walk v3 WIP: side-view feet trim (FOOT_TRIM, default 0.2)
- [x] M [x] V dd37b07a ryo-walk v3: rebake 112 sheets with old-model front/back walk, old-model front/back hair, feet trim 0.2; gov overlays re-anchored
- [x] M [x] V 3fa4093d ryo-walk v3: review recorder rec_walk3.py (no hard cuts)
- [x] M [x] V 55d01cba ryo-walk v3: notes
- [x] M [x] V 7bfd1ec7 ryo-walk v3b WIP: front/back stance narrowed to the previous model's foot spacing (STANCE hipK 0.85, splay 0.02; P.hipK in joints)
- [x] M [x] V c660a27b ryo-walk v3b: rebake 112 sheets with the narrower front/back stance (gov overlays re-anchored)
- [x] M [x] V afd8a023 ryo-walk v3b: rec_walk3 BRIGHT review option (hides rain/sky overlays in the harness only)
- [x] M [x] V fca73f19 ryo-walk v3b: notes
- [x] M [x] V 1eb735cd ryo-walk v3c WIP: front/back walk sways the upper body over planted feet like 8a761a3a (P.ux/P.hux, leg sw), gradual bob; SWAY_DEFAULT in bake.html, SWAY=0 to tu
- [x] M [x] V 464dfc8d ryo-walk v3c: rebake 112 sheets with the side sway (walk front/back rows only change; gov overlays re-anchored)
- [x] M [x] V 48e01f36 ryo-walk v3c: notes
- [x] M [x] V d9de2f0e v3d WIP: side walk copied from old model (IK from measured ankle swing/lift/bob) and side run refit (RFIT2, shoe landmarks); RA_SIDE setting, off: sidewalk=0
- [x] M [x] V 5507b917 v3d WIP: serious face (brows over fringe, slanted lids, flat mouth, profile frown), SERIOUS setting
- [x] M [x] V c4e3576f v3d: rebaked 112 Ryo sheets (side walk from old, side run refit, serious face), gov overlays re-anchored
- [x] M [x] V a26914d0 v3d: side run refit with level head (head-level term), side walk bob tuned; rebaked
- [x] M [x] V a7e661d1 v3d: notes, fit tooling (tools/ryowalk/fit), rec_walk4/zoom3

### nurse-fix
- [x] M [x] V a436697f nurse-fix 1: Ota in the nurse's-office cot is drawn at his walking-sprite scale (bed overlays repainted: head/torso/arms on the rig scale, blanket pulled to his 
- [x] M [x] V 492ec19e nurse-fix: Ryo's cabinet/box search, bandage+potion craft and Club Kitsune chair sit rebuilt on the new rig (ryo_kit / ryo_craft / ryo_csit per outfit, plain jac
- [x] M [x] V 36c5e716 ryo-walk: Ryo's longer legs (thigh +6, shin +4 rig units, same scale) on walk/jog/carry/hcarry/rdy (+_cap), uniform + 13 outfits; new keyframed 8-frame front/bac
- [x] M [x] V 3c123e25 nurse-fix: kit/craft/csit rebaked on Ryo's new proportions (thigh 53 / shin 48 / hip 100 from ryo-walk 34641a45) + plain jacket, grounds matched to the walk shee
- [x] M [x] V 3bfeb4ba nurse-fix: craft sheet 8x2 (was 16x1, a 3328 px strip flickered in the compositor) ?v=nk4
- [x] M [x] V 507a889d nurse-fix WIP: kit/craft poses drawn with the walker's own px scale (frameBg style); walker box restored after a pose; data-act reset; test checks kit scale
- [x] M [x] V fe27d401 nurse-fix: ryo_sparkn (ring-fight knockdown) rebaked on the longer legs + plain jacket, uniform + 13 outfits, ?v=ns1
- [x] M [x] V 05375e57 nurse-fix: carried box no longer shows through Ryo's back (box + hands drawn under the body when seen from behind), ryo carry/hcarry rebaked, ?v=ns1
- [x] M [x] V 3e5cbda2 nurse-fix WIP: Ryo's standing action clips (cact, pat, gpick, gplant, ppick, cin) rebaked on the longer legs + plain jacket, uniform + 13 outfits; ground / vendi
- [x] M [x] V f02babc1 nurse-fix WIP: garden plant / pot-pick clip waits for its sheet (max 800 ms) instead of blinking out on first use; the patient clip is fetched with the nurse; FF
- [x] M [x] V ac1dc3c8 nurse-fix WIP: test checks Ryo's standing clips resolve to the ns2 longer-leg rebakes (base + worn outfit)
- [x] M [x] V 4ed70a4c nurse-fix WIP: a clip sheet (cact, pat, gpick, gplant, ppick, cin, mat poses) goes on the walker only once decoded; he keeps his current frame meanwhile, so the 

### mat-spar
- [x] M [x] V cce7c5bb mat-spar: Ryo and Aoi use real spar poses on the training mat (gym-strip stance/jab/cross/hook/kick, kneel, hinge bow), per bond path intro / drill / spar-in / e
- [x] M [x] V dfd4c30e mat-spar: HANDOFF entry
- [x] M [x] V 9e06fd39 ryo-walk: Ryo's longer legs (thigh +6, shin +4 rig units, same scale) on walk/jog/carry/hcarry/rdy (+_cap), uniform + 13 outfits; new keyframed 8-frame front/bac
- [x] M [x] V 3c03c677 mat-spar: Ryo's gym strip + kneel sheets rebaked with the ryo-walk longer legs and plain jacket (uniform + 13 outfits), ryo_kn ?v=ms1; tools/matspar/bake_gymkn.s
- [x] M [x] V ecf9e84c mat-spar: Ryo's bow hinge at the raised waist (pivot 0.49, ryo-walk legs)
- [x] M [x] V d8e397bd mat-spar: hook uses the cross cel (the strip's hook cel shows the back of the head)
- [x] M [x] V ac75c666 mat-spar: HANDOFF follow-up (ryo-walk legs on gym/kn, hook cel, bow pivot)

### aoi-front (merged 345f83ab)
- [x] M [x] V eba548bf aoi-front: new regular front/back ambushes for Ryo and Aoi (amb2.js, @@FFF_AMB2 block, ambAnim hook); Aoi front stance+spin+double hilt thrust, Aoi back hilt+push-kick, Ry
- [x] M [x] V f0bf8392 aoi-front: ANIMATION_HOWTO section 8 (new regular ambushes)
- [x] M [x] V 71c2bab1 aoi-front: fight ending keeps both sprites visible into the battle swirl (no vanishing enemy)
- [x] M [x] V 9c0968d5 aoi-front WIP: v2 ambushes (Sekiro counter, push-kick back, deep-lunge Ryo front, up/down views, lariat stand-in held)
- [x] M [x] V c0656762 aoi-front: Ryo back = double axe handle (side/up/down), IK iterations, notes
- [x] M [x] V 3cce539f aoi-front v3 WIP: Ryo front hairpin + big airborne arc, Ryo shading lift, axe handle clasp hold (yaw, FK arms), bolder Aoi smear, zoomed fixed review camera
- [x] M [x] V fc14753f aoi-front v3: axe chop upright, bolder two-tone spin smear, review recorder (marker sync, pan, fixed camera)
- [x] M [x] V c6d30683 aoi-front v3 WIP: RYOB wider lateral offset in vertical views
- [x] M [x] V dae208f3 aoi-front v3 WIP: back-KO falls drift off the striker's line in up/down views
- [x] M [x] V 1fb1f850 aoi-front v3 WIP: axe handle hold - arms straight up, fists joined above the head
- [x] M [x] V 747516dd aoi-front v3: PROGRESS notes
- [x] M [x] V 0b68cef4 aoi-front v3 WIP: axe-handle hold locked overhead with shrug (fists clear the hair), KO end fades the last pose over ~6 frames
- [x] M [x] V 3dd84a0a aoi-front v3 WIP: axe-handle hold arms forward of the head, joined fists painted bright on top
- [x] M [x] V 663afa7f aoi-front v3 WIP: axe-handle hold - more profile, higher shrug, bigger bright fists for small scale
- [x] M [x] V a5781ab3 aoi-front v3: PROGRESS note for Ryo back hold/end-fade
- [x] M [x] V 7a7cee39 aoi-front v4 WIP: fight starts at impact (snap: hit-stop, burst, slow-mo ramp), floor-start + getting-up for back moves, Ryo front curl under the fist, no KO ghost
- [x] M [x] V e67eccd8 WIP: ambush fight-start snap/echo, grunt slots by build (normal/heavy/female) with Web Audio echo
- [x] M [x] V e958be78 WIP: grunt slots (female), Ryo back feet up/down, Aoi back lateral, body-mid snap anchor
- [x] M [x] V 864e6338 WIP: re-wire amb2 block (grunts, vicMid, Aoi back lateral) + shoe front/back in embedded ra
- [x] M [x] V ba198e81 WIP: Ryo front fight snap later (11.5) so the battle starts with him airborne in the curl; higher air keys
- [x] M [x] V be1e4ea9 WIP: export gruntKind/gruntBufs for checks
- [x] M [x] V 7ad75508 WIP: v4 progress notes
- [x] M [x] V 689e1394 WIP: Ryo front: higher air, floor shadow, up/down curl angles off to the side
- [x] M [x] V ce24156d WIP: Ryo front up/down: enemy drifts well clear of Ryo and draws on top while airborne
- [x] M [x] V f4301979 WIP: v4b notes
- [x] M [x] V 170910dd WIP: Ryo front: enemy knocked clear of Ryo, pale rim, thinner afterimages, tumble in up/down
- [x] M [x] V dcbfddce WIP: v4c notes

## Verification method
- M: `git merge-base --is-ancestor <commit> release-b` passes for all 52 listed commits (5 --no-ff merges: 763372b0 arrival-fix, 78d7f151 bike-merge, 6ec0f80c ryo-walk, 218c90ea nurse-fix, 32417164 mat-spar).
- V: every line each branch added to index.html (diff vs 98031ec1) is present in the final file (linecheck.py), except the intentional replacements below;
  the window.ASSETS JSON was merged by key (assets_merge.py): no key a branch changed is missing, no key a branch removed (nurse-fix: 55 old keys) came back;
  non-index files match their branch except the conflict resolutions below. Tests: see HANDOFF v6.5.84 entry / final report.
- Intentional replacements (lines not as the branch had them):
  - bike-merge: sotaRackHandoff strikePhase/takeOut lines (lock drop, Aoi's steps, Ryo's walk-in, mbCue/mbCamOut timing) rewritten for the faster cut + per-frame tween (Ernest steering); mbPreload gains the chainsnap preload line.
  - nurse-fix: u() ns1 / u2() ns2 / kit TOK nk4 cache keys -> rb1 (all Ryo sheets rebaked again); matPose comment line rewritten with mat-spar's version (decode gate kept).
  - ryo-walk / mat-spar: ASSETS ?v=rw1 / ?v=ms1 -> ?v=rb1 (19 entries).

## Conflicts and how they were resolved
- index.html window.ASSETS (one JSON line): three-way key merge, no real key clashes.
- 124 webp + tools/ryoaoi/ra.js + tools/ryowalk/apply.sh: nurse-fix and mat-spar each carried a cherry-pick of ryo-walk 34641a45 (36c5e716, 9e06fd39) -> took ryo-walk's side, then rebaked everything with the final bake.html.
- tools/ryoaoi/bake.html: LONGJOBS = union (walk jog carry hcarry rdy kit craft csit sparkn cact pat gpick gplant ppick cin gym kn); ryo-walk's STANCE/SWAY/SIDE limited to WALKJOBS (walk jog carry hcarry rdy) so kneel/sit rows keep their poses; mat-spar's LONGJOBS line kept as the base; RA_GDY from nurse-fix kept.
- matPose (mat block): mat-spar's block, nurse-fix's actSheetOn decode gate kept.
- Cache keys: the RYOAOI block's TOK 'ra3' overrode ryo-walk's rw1 and mat-spar's ms1 at runtime (their rebakes never busted caches); now u()/u2()/kit TOK use RB='rb1' for every Ryo sheet.

## Not merged / open
- aoi-front: merged after Ernest's approval (345f83ab). Only PROGRESS.md conflicted (kept both sides). V: all 483 added index.html lines present; the merged index.html is byte-identical to a fresh `tools/takedown/wire_amb2.py` run (amb2.js / amb2_block.js fully wired); markers snapStart, ambGrunt, gruntKind/gruntBufs, 3 embedded grunt clips, RVK curl keys, airShadow, vicTop present. ra.js change (RA.FBSHOE) is off unless the ambush sets it, so baked sheets are unaffected.
- cast-rest (46f9cca8, f6fb8d96: drummer, art_gen, s_pony, nurse, Tatsumi; touches ra.js + index.html) is NOT on main and NOT in the brief -> not merged; needs a decision.
