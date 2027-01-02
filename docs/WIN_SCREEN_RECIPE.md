# Win screen recipe: moving a fight from the old victory card to the new win screen

Saved January 1, 2027. This records how the new win screen of *The Blade and the Flame: Draw Your Fate* was built, so either Bot 2 or Gwent Game can reuse it.

**Rollout (Ernest, Jan 1):** The new win screen is intended to replace the old victory card everywhere. Update 1 uses it for regular Chapter 1 fights. Keep the existing old victory card for the other fights, and convert the remaining bosses, spars and Chapter 2 fights **one base at a time**, as each base and its bosses are built out. After Update 1, Bot 2 first finishes the planned split of the game files. Do not convert all remaining fights in one change, and do not remove the legacy assets while any fight still uses them.

## Source snapshots

This recipe was written before Update 1 was merged. **Unless marked otherwise, line numbers refer to `index.html` at `gg/update1-combined` `39665cc6`.** Lines will move, and the chapter split will move functions into other files. Search by function name, and check for later wrappers of the same function before editing it.

| Source | Commit | What it contains |
|---|---|---|
| `gg/win-redesign-handoff` | `cecb5ae1` | Gwent Game's spec and reference material: `handoff/win-redesign/START_HERE.md`, the v3 prototype videos, results mock-up, fonts, approved defeat voices and picked results sounds. The prototype videos and mock-ups are reference only; don't ship them. |
| PR #121, `bot2/update1-v6756` | `48abb3b5` | Bot 2's implementation. Its last commit restored the old victory card for bosses, spars and Chapter 2. |
| `gg/mizuno-update` | `b1eec6ab` | Gwent Game's Mizuno defeat and post-fight scene, the first boss converted. |
| `gg/update1-combined` | `39665cc6` | Work-in-progress combination: PR work through `54c072ac`, Mizuno (`762eaa41`), approved grade-sound levels (`f6c9d2dc`) and bruised lying sprites (`39665cc6`). At this snapshot it **did not yet contain** PR #121's final commit `48abb3b5`. |

Where this document separates **approved design** from **current code**, follow the approved design when converting another fight. Section 8 lists the differences found in the snapshots above.

## 1. Overview and flow order

```text
Map contact (ambush, or enemy hits the heroes)
  -> continuous push-in -> impact freeze -> enter card battle
Card battle -> final blow ends the whole fight (slow motion and hit-stop)
  -> floor impact: thud starts, exit begins
  -> blur out and crossfade to the map; thud continues across the cut
Map: last enemy lying down (bruised), other enemies hidden
  -> voiced exchange: enemy speech bubble, then finishing hero's reply
  -> or silent branch: straight to results
  -> boss variant: boss kneels, approved post-fight scene, boss slumps on the last line
Results: grade slams in + hero pose(s) -> word brushes in
  -> Yen count-up -> Spirit Essence count-up
  -> camera drift and reward flight into the HUD
  -> fade out, restore heroes and camera, release input, run deferred scenes
```

The battle music rings out through the exchange and overlaps into the map music when the results begin.

Rules for every conversion:

- Only player wins (`b.winner === 0`) change. Leave the loss flow as it is.
- Award rewards once, through the existing settlement. Don't change card balance or rewards.
- No victory music after regular fights. Sub-bosses and bosses get a short victory sting only.
- Every sound goes through `window.AUDIO`.
- No plain system-text popups. Use in-world or portrait dialogue.
- Ask Ernest before changing or adding dialogue. Chapter 1 is dark PG-13 with no gore, and its story scenes are fully voiced.
- Don't add extra mechanics without Ernest's approval.

## 2. The pieces

### 2.1 Battle entry

Approved design (transition v3): contact starts a continuous push-in that never eases back first. At the peak, freeze one snapshot for about 200 ms (short white flash and slight RGB split), push further into that frozen image for 600 ms (relative zoom up to 1.42×), and switch to the card battle at peak blur. The battle settles from 1.07× to 1× over 367 ms. Keep the image clean enough that sprite pixels don't show, and cover the whole screen. The full timing is in section A and the effects timeline of `handoff/win-redesign/START_HERE.md`.

There is **no separate battle-entry whoosh or impact sound**. The existing ambush sound, or the sound of the enemy hitting the heroes, leads into battle.

Existing entry path in the code:

| Function | Lines | Role |
|---|---|---|
| `ambStrike()` | 30031 | Starts an ambush. |
| `ambStingOK()`, `ambSting()` | 30124–30125 | Existing ambush push-in on `#wv`; respects the camera setting and reduced motion. |
| `ambFight()` | 30224 | Turns the ambush into a fight, unless the ambush already knocked the enemy out. |
| `fight(grp, boss, ctx)` | 30651–30680 | Shared start for overworld fights, bosses and spars. Calls `fightVsOpen(...)`, then `swirl(...)`, then `UI.startMatch(...)` (30677). |
| `fightVsOpen()` | 33357 | Pre-fight versus intro. |
| `snapMap()`, `swirl(done)` | 30695, 30711–30739 | `swirl()` captures the map and plays a 1050 ms ripple. |
| `battleStartCue()` | 11818–11832 | Plays the `swirl` sound at gain 0.9. Called by `swirl()` and by `startMatch()` (12740). |

PR #121 did not replace this entry path. See section 8.

### 2.2 Final blow and exit to the map

| Function | Lines | Role |
|---|---|---|
| `koPhase()` | 18068 | Starts the knockout when the battle is over. For a story win it awaits `finishBlow()`, then calls `endMatch()`. |
| `impactPhase()` | 17739 | Special and combo final-hit slow motion. |
| `koPose()` | 18615 | Battle knockout pose; returns Mizuno's kneeling pose when `mizKoIs()` is true (18616). |
| original `finishSlow()`, `finishBlow()` | 18699, 18749 | Original finish path and the dispatcher that calls it. Update both paths when a pose must change. |
| `SM.downNow()` | 19128 | Creates a pre-existing down pose for a special that already knocked the enemy down. |
| FFF_SM `finIn()` | 19191–19198 | Final-hit freeze. Calls `cuMusic(true, 0.0, 400)` to dip the music. |
| FFF_SM `finishSlow()` override | 19239–19281 | The active finish sequence. |
| its `land(why)` and `showP(i)` | 19266–19267 | `showP()` displays the down pose and plays `kick` (gain 0.55, rate 0.7). `land()` runs once and, for a new-flow win, calls `FFF_U1_WIN.onFloorImpact(rr, kid)` and ends the wait immediately. |
| `FFF_U1_WIN.onFloorImpact()` | 138054 | Stores the impact rectangle and the identity of the last enemy. |
| `endMatch()` | 18281–18328 | Grades the fight, settles rewards through `ST.story.settle()`, and chooses the new scene or the old card. |

The new finish path suppresses the in-battle enemy caption and the older `AU.music(null)` call. `SM.clear()` (19161) restores the music dip with `cuMusic(false)`. Don't stop or restart the floor thud when the screen changes, and don't add a second thud.

`FFF_U1_WIN.begin(cfg)` (138361) receives `{ st, b, res, me, foe }`. It picks the finishing hero with `FFF_U1_GRADE.gradeHero()`, locks input with `W.u1WinHold`, `W.u1WinCamHold` and `W.busy`, holds the HUD values through `root.FFF_HUD362`, and calls `BB().backToMap()` while keeping the battle screen on top.

`cutFrame()` (138563–138584) is the exit animation:

1. 367 ms: the battle view zooms to 1.22× and blurs, centered on the fallen enemy.
2. 100 ms: the battle view fades into the close map shot.
3. `spawnDust()` adds a short dust puff (138172–138182); the map blur clears in steps, and 133 ms later `runExchange()` starts.

The battle and world parts of the game talk through two bridges:

- `root.FFF_U1_BBRIDGE` (18916): `backToMap`, `foeName`, `ST`. `backToMap()` is at 18915.
- `root.FFF_U1_WBRIDGE` (105860–105872): world state, lying sprites, shadows, camera, HUD and `wTrack`.

World `back(win, st)` (31136) first calls `FFF_U1_WIN.snapBeforeBack()` (138041–138052), which records enemy positions before the return removes them. `enter()` (35742) clears and restores the map; it skips its normal music changes while `W.u1WinHold` is set (35750, 35752).

### 2.3 Lying enemy

- Only the **last** enemy is shown lying on the map, in both the voiced and the silent branch. Other overworld enemies are hidden by `u1WinEnemiesHide()` and `u1WinEnemiesFade()` and restored by `u1WinEnemiesShow()` (105747–105859).
- `begin()` takes the last enemy from `S.impactKid`, then `cfg.foe` (138367). If that id isn't `bully1`–`bully4`, it **replaces it with `bully1`** (138368). Fix this for any new enemy type.
- The body is placed ahead of the heroes on free floor, at least `WIN_FOE_MIN_DIST` = 360 world units away (138359, 138384–138504).
- `lieEl(id, x, y, k, flip, fr)` (30078–30082) builds a two-frame lying sprite from `IMG[id + '_lie']`. Frame 1 is flat on the floor. It returns `null` if the image is missing.
- Approved art: the bruised beaten-face lying sprite, as requested by Ernest on Jan 1. In the combined build, `WIN_BEATEN_LIE` and `winBeatenLie()` (138356–138358) swap in `world/bully1_lie_beat.webp` through `world/bully4_lie_beat.webp`, recovered from the December 30 beaten lying art. This happens before the shadow is added (138507). PR #121 at `48abb3b5` still uses the plain `world/bully1_lie.webp`–`world/bully4_lie.webp` images here.
- `ambLieShadow()` (30085) adds contact and ambient shadows. It currently returns without a shadow in Chapter 2 and later.
- The original handoff (section C) said to use plain lying art. Ernest's later decision to use the bruised sprite replaces that instruction **for the post-battle win scene only**. The ordinary ambush and overworld lying sprites remain plain.

### 2.4 Speech bubbles and voices

- `decideVoiced()` (138310–138317): 30% chance, with a 120,000 ms cooldown. Test hooks are `window.FFF_U1_WIN_FORCE_BRANCH` (`'voiced'` or `'silent'`) and `window.FFF_U1_WIN_PAIR`.
- `pickPair()` (138300–138308) chooses from `PAIRS` (137985) by finishing hero and grade, avoiding an immediate repeat. Ryo S/A uses 1–6 and B/C 7–12; Aoi S/A uses 13–18 and B/C 19–24.
- Enemy clips: `voice_pack/defeat_vo/<bully1-4>/pair_01.mp3` … (96 clips; approved text in `handoff/win-redesign/defeat_vo/LINES.md`).
- Hero replies: `voice_pack/battle_v2/trash/<ryo|aoi>/<clip>.mp3`.
- `runExchange()` (138586–138608): enemy bubble, then 350 ms pause, then the finishing hero's reply, then 140 ms pause, then results. A silent win goes straight to results.
- `showBubble()` (138208) reuses the existing `#wcomment` portrait bubble. `FFF_BUB_TRACK` (137918–137941, shared by Chapter 1 and Chapter 2) tracks bubbles.
- Sub-bosses and bosses always get their voiced ending (100%), either their own defeat exchange or a dedicated post-fight scene. The older shared voice system, `triggerDefeatExchange()` (136867), has the 100% sub-boss and boss rule and the `SUBBOSS_DEFEAT` / `SUBBOSS_REPLY` tables (136338–136339). The new scene's `decideVoiced()` has its own copies of the 30% and cooldown constants and does not force 100% for bosses.

### 2.5 Hero poses

- Sprites: `world/ryo_u1win.webp` and `world/aoi_u1win.webp`, each a 4-column by 5-row sheet of 208×272 cells. Built by `tools/build_u1_win_poses.py`.
- `poseSheet()` and `preloadPoses()` (138057–138068); `startMatch()` preloads them when the fight is one the new scene handles (12740).
- `WIN_POSE_KEY` and `syncActors` (138610–138620) select the grade row. `setSyncPose()` (138627), `onGradeTimeline()` (138648) and `onGradeStampImpact()` (138687) sync the pose to the grade stamp, at 130 ms per frame.
- Approved pose rule: the hero poses after the win. Both heroes pose only on a double-signature finish.
- `place()` (27553) and `camera()` (27629) respect the win pose and camera hold. `restoreHeroPoses()` (138102) puts the normal sprites back.

### 2.6 Results and flight into the HUD

`startDriftAndResults()` (138826–138952) runs the results:

1. Switches to map music: `root.AUDIO.music(WB().wTrack(), { outFade: 1.2, fadeIn: 1.2 })`. `wTrack()` is at 35704; `music()` is at 9801.
2. Starts `root.FFF_U1_GRADE.start()` (module 137230–137916; `start()` at 137840). The grade slams in with a 75 ms hit-stop, and the word brushes in.
   - `GRADES` (137241–137246): S **SAVAGE**, A **ACE**, B **BRAWLER**, C **CLOSE CALL**.
   - Drawing: `makeLetter()` (137253), `makeBanner()` (137279), `makeRear()` (137299), `drawBanner()` (137412), `renderClip()` (137542).
   - Fonts are embedded in `index.html`: Metal Mania (137237) and Racing Sans One (127). Rewards use Barlow Condensed. Source fonts are in `handoff/win-redesign/fonts/`.
   - No full-screen white flash on the S grade, and **no extra sounds on S**.
3. `FFF_U1_GRADE.gradeHero(b, me)` (137726–137743) chooses the finishing hero: the starter of the double if a double move ended the fight, otherwise `b.s[0].ch`, then the battle's hero, then Ryo. Never choose the grade sound from the current overworld leader.
4. Count-ups begin after 650–1150 ms. `countUpRow()` (138319–138337) counts Yen first, then Spirit Essence, in `#u1WinRes`. Each counter lasts 420–950 ms. A zero reward shows `+0` without counting.
5. After the final pose has held for 1000 ms (`FINAL_POSE_HOLD_MS`, with a 4000 ms safety limit), `beginCameraDrift()` starts and both rewards fly to the HUD through `root.FFF_HUD362.powder()`.
6. The grade and rewards fade, and `finishAndRelease()` (138954–138970) restores poses, camera and HUD, releases input, and runs `W._u1DeferredAfter`.
7. `FFF_U1_WIN.cleanup()` (138339) clears everything on an interruption; `intClear()` (36374) calls it when leaving a room. `FFF_U1_WIN.state()` is exported for tests (138972).

## 3. Routing between the new scene and the old card

The deciding function is **`shouldHandle(st, b)`** inside the new win-sequence module, exported as **`window.FFF_U1_WIN.shouldHandle`**. It is at 138027–138038 in the combined snapshot and 137754–137766 in PR #121 `48abb3b5`; the two are identical.

```js
function shouldHandle(st, b) {
  try {
    if (!st || st.tut || st.boss || st.mini) return false;
    if (root.FFF_U1_GRADE && root.FFF_U1_GRADE.isMizuno && root.FFF_U1_GRADE.isMizuno(st)) return false;
    var c = st.ctx || {};
    if (c.c2boss || c.c2spar || c.matspar || c.gkLoop || c.gkPhase || c.gkBond || c.gkAwaitBond || c.ota) return false;
    if (WB().SAVE && ((WB().SAVE ? WB().SAVE.chapter : 1) | 0) >= 2) return false;
    if (root.FFF_WAVE && root.FFF_WAVE.hasMore && root.FFF_WAVE.hasMore()) return false;
    var foes = (b && b.grp && b.grp.length) ? b.grp.map(function (g) { return g && g.ch; }) : (st.foes || []);
    if (!foes.length || !foes.some(isBullyId)) return false;
    return true;
  } catch (e) { return false; }
}
```

`isBullyId()` (138025) matches only `bully1`, `bully2`, `bully3` and `bully4`. The group check passes if **any** foe is one of those. `FFF_U1_GRADE.isMizuno(st)` (137711–137725) recognizes Mizuno by `mb_lib`, `mb_lib_j` or a "mizuno" identifier. Note that it also returns true whenever the battle's current `ST.foe` is Mizuno, and during a fight that hasn't ended it can therefore affect this check.

Callers:

| Caller | Line | What it does |
|---|---|---|
| `startMatch()` | 12740 | Preloads pose sheets for a new-flow fight. |
| FFF_SM `finishSlow()` | 19252 | Sets `_u1w`: keep music running, hide the battle caption, and finish on floor impact. |
| `endMatch()` | 18295–18326 | Sets `_u1Win = w === 0 && !!ST.story && ... shouldHandle(ST.story, b)`. After settlement, a true value calls `FFF_U1_WIN.begin()` and returns (18320). Otherwise a story win calls `victory(b, res)` (18326). |

Early exits in `endMatch()` happen first: tutorials return straight to their scene, and Gōki's phase, endurance-loop and bond branches return to the map without a normal victory screen.

Fallback card:

- `victory(b, res)` (18782–18848) builds the `#vPose` card and reward rows. `SM.vc()` (19439) adapts it; most fights use the overlay in `SM.resB()` (19498). The full scorecard stays for a health-item swap or the first wave (`SM.whyA()`).
- `vcLeave()` (18849) and `leave()` return to the map.
- In **PR #121 `48abb3b5`**, the original card art is restored: `VPIC` (18173), `VDUOPIC` (18203), `vpSrc()` (18225), `vpChoose()` (18226), `window.POSES` (7635). Files are `pose/ryo_v01.webp`–`ryo_v10.webp`, `pose/aoi_v01.webp`–`aoi_v10.webp`, `pose/ryo_aoi_duo.jpg`, `pose/duo_v02.jpg`–`duo_v04.jpg`, and the packaged copies of the four duo images in `assets/img/` (28 files). Its `victory()` (18620) plays the old grade slam and `gong`.
- The combined snapshot `39665cc6` predates that restoration, so those 28 files are still in `assets/archive/victory_card/` there. Any integration must include `48abb3b5`.

When the very last fight has been converted, archive those files with `git mv` into `assets/archive/victory_card/`. Don't delete them.

## 4. Checklist: converting one fight type or boss

Work from the latest `main`, after Update 1 and the chapter split if those have landed. Convert one boss or one named fight type, and leave every unconverted fight on the old card.

### 4.1 Record the current fight

- [ ] Play or trace the fight from entry to regaining control. Note its ids: `st.boss`, `st.mini`, `st.ctx.*`, `st.foes`, `b.grp[].ch`, `ST.foe`.
- [ ] Note rewards, rare cards, health-item swaps, waves, rematches, losses, and the scene that runs when returning to the map.
- [ ] Get Ernest's approval for the art, dialogue and sting. Don't change existing dialogue without asking.

### 4.2 Add the defeat sprites

- [ ] Battle: decide whether the character falls or kneels. Hook both finish paths if the character has a custom battle sprite.
- [ ] Map: provide the bruised beaten-face lying sprite, or a kneeling sprite for a boss scene. For a lying enemy, register `<id>_lie` in `window.ASSETS.img` so `lieEl()` can create the element, and add the bruised variant to `WIN_BEATEN_LIE` before creating the shadow.
- [ ] Remove the `bully1` substitution in `begin()` for the converted ids, while keeping only the approved ids.
- [ ] Check bubble names and portraits (`speakerName()`, `dlgPtUrl`).
- [ ] Remove or reconcile any duplicate body the base already creates on return.
- [ ] If the base repopulates the room on entry, make that function show the same defeat pose from the first frame.

### 4.3 Add the map exchange or post-fight scene

- [ ] Regular enemy: add its enemy lines and the finishing hero's replies, voiced, with the 30% / 120 s rule.
- [ ] Sub-boss or boss: always voiced. Either add a boss-specific branch to `decideVoiced()`, `pickPair()` and `runExchange()`, or play a dedicated scene.
- [ ] Boss with a dedicated scene: suppress the in-battle defeat line and the grade comebacks so nothing duplicates the scene. Run the scene before the results.
- [ ] New game: voiced story lines can't be skipped. Tap-to-skip is only for New Game+.
- [ ] Register new voices in the voice manifests and update counts. Remove replaced voice clips only after the replacement is approved, and keep shared clips and the 24 hero quip clips.

### 4.4 Add the sting and results

- [ ] Sub-boss or boss: play one short approved victory sting through `window.AUDIO`, once. The new win module has no sting hook yet, so add one gated to the converted bosses. No specific sting asset or gain is recorded in these sources; get Ernest's pick rather than reusing the old victory music.
- [ ] Regular fights: no victory music.
- [ ] Reuse `FFF_U1_GRADE.start()`, `countUpRow()` and `FFF_HUD362.powder()` with the values in section 5.
- [ ] Preserve every reward the old card displayed: rare or signature cards, health-item swap prompts, bond rewards and other boss rewards. The new `begin()` displays only Yen (`st.drop`) and Spirit Essence (`res.ess`). Don't change the reward rules just to fit the new screen.

### 4.5 Add the routing entry

- [ ] Add a narrow predicate for the converted fight to `shouldHandle()`. Don't delete a whole exclusion such as `st.mini`, `c2boss` or `SAVE.chapter >= 2`, because that would convert every other fight in that group.
- [ ] Check all three callers: preload, final-blow finish and `endMatch()`. Don't end intermediate waves.
- [ ] Check the fight's return path in world `back()`. New `begin()` calls `backToMap()` immediately, so any boss scene or card drop that `back()` starts right away will overlap the new scene unless it is coordinated.
- [ ] `W._u1DeferredAfter` exists, but only the first-win scene uses it (31183), and `cleanup()` doesn't run it. If you use it to defer more scenes, test interruption and room changes too.
- [ ] Make sure the old card can't reappear for the converted fight, and that a neighbouring unconverted fight still shows the old card.

### 4.6 Worked example: Mizuno (Library)

Mizuno's fight is `mb_lib`. His approved kneeling and six-line scene come from `gg/mizuno-update` `b1eec6ab`. It is a useful example of defeat poses, suppressed battle lines and a voiced map scene. **It was not wired into `FFF_U1_WIN` in the snapshots above**, so copy its scene work, and complete the routing step as described at the end of this section.

Approved order: Mizuno kneels in battle, with no defeat line and no grade comebacks → cut to the map with him still kneeling → six-line scene, he slumps on line 6 → new results screen.

| Step | Mizuno implementation |
|---|---|
| Identify the fight | `mizKoIs(lose)` (13208): the defeated side is 1, `ST.foe === 'mb_lib'`, and `MZB` exists. `FFF_U1_GRADE.isMizuno()` (137711) identifies the story fight. |
| Kneel in battle | `mizKoKneel()` (13209) locks `MZB.ko` and calls `mizSetPose('kneel')` (13012), which keeps him kneeling. `mizKoPose()` (13220) replaces the battle sprite with one kneeling overlay, from `MIZ_ART.kneel` = `assets/ch1-bosses/mizuno/mizuno_kneeling_vulnerable.webp`, swapped to the bruised `world/bruise/subboss/<level>/mizuno_kneeling_vulnerable.webp` by `FFF_BRUISE`. |
| Cover every finish path | `koPhase()` (18068), `koPose()` (18616), original `finishSlow()` (18703, 18716), `SM.downNow()` (19129), and the FFF_SM `finishSlow()` (19245, 19267). `mizFinalBlowFx()` (13744) also kneels him. |
| Kneel on the map before it is visible | `mizKoKneel()` calls `root.FFF_MIZ_WORLD_KNEEL()` (38866), except for rematches and spars. `libMzKneel()` (38857) places him through `celKneel('mizuno', ...)` (35195). Map art: `world/bruise/ow_kn/mizuno_kn.webp`, substituted for `world/mizuno_kn.webp`. `libPop()` (38139–38145) uses `W.mizPreKneel` to keep him kneeling when the room is rebuilt. |
| Suppress battle defeat talk | `SM.pickReply()` and `SM.lastWords()` (19421–19437), `koLine()` (32746), `triggerDefeatExchange()` (136868), `victory()` (18796–18803) and `SM.vc()` (19449). The old lines were also removed from `LW`, `LWK`, `KOMKO`, `MKO`, `SUBBOSS_DEFEAT`, `SUBBOSS_REPLY` and `CLIPS`; `ownsKoCaption()` (136640) belongs to that older voice system. |
| Start the map scene | World `back()` (31167–31170) sees `mb_lib` in the Library and calls `libPost()` (38873). |
| Play the scene | `LIB_SC.post` (38970–38976) → `libLampLines('post')` (38812) → `scene()`. Line 4 is Ryo's or Aoi's depending on `SAVE.act`. Six spoken lines, seven recordings because of that branch: `voice_pack/ch1/narrator/mz_post_01_narrator.mp3`, `voice_pack/ch1/mizuno/mz_post_02_mizuno.mp3`, `mz_post_03_mizuno.mp3`, `mz_post_05_mizuno.mp3`, `voice_pack/ch1/ryo/mz_post_04a_ryo.mp3`, `voice_pack/ch1/aoi/mz_post_04b_aoi.mp3`, `voice_pack/ch1/narrator/mz_post_06_narrator.mp3`. |
| Slump on the last line | The `['@fn', libMzSlump]` entry (38975) sits immediately before line 6. `libMzSlump()` (38829) replaces the kneeling sprite with `libMzLie()` (38828, `world/mizuno_lie.webp`). The remaining bond, Gōki and later dialogue follows. `libPostTally()` adds the existing tally. |
| Prevent skipping | The Mizuno input guard (38830–38855) blocks taps and advance keys during `mz_post_` voice clips unless `SAVE.ngp`. |
| Return control | `libPost()` saves, restores input and calls `done`. On a revisit, Mizuno stays lying down until the Library refills. |

The Mizuno commit also added his attack sounds through `mizSfx()` (13241), registered in `root.ASSETS.snd`. Those belong to the fight itself and aren't required to convert a boss's win screen.

To finish connecting Mizuno, or to connect the next boss to the new results:

1. Add an exception for that specific boss to `shouldHandle()` and have `endMatch()` use the new flow.
2. Let `begin()` recognize the boss id and reuse the boss object already on the map, instead of creating a `bully1` body. For Mizuno, also keep `u1WinEnemiesHide()` from hiding the kneeling boss: its exclusions (105749–105753) cover lying classes but not `lkneel`.
3. Replace the regular exchange with a call to the boss scene, and call `startDriftAndResults()` only when the dedicated lines finish. For Mizuno, `LIB_SC.post` continues into bond and later dialogue (38977 onward), so the split point has to be right after line 6.
4. Make `back()` hand its existing boss callback to the new scene instead of running it independently.
5. Add the short boss sting and verify that every boss reward still appears.

The next bosses are built out one at a time after Mizuno: Mai (`artPost()`, 39601), Kurata (`cafPost()`, 39984), and Bandō (`fldPost()`, 40726). Other mini-bosses use `miniScene()` (34068).

### 4.7 Spars and Chapter 2

- **Spars:** `ctx.c2spar` and `ctx.matspar`. Friendly spars have no enemy last words (`SM.lastWords()`). The original handoff (section E) gives a friendly spar a 30% chance of a hero quip from the existing 24 clips under `voice_pack/battle_v2/trash/`; keep all 24. Ask Ernest before choosing how to show the sparring partner on the map if no suitable sprite exists.
- `back()` has early returns for both spars: `c2spar` (31138) calls `c2SparBack()` (44630, restores saved state) and `c2SparAfter()` (44631); `matspar` (31164) calls `matEnd()` (34521). Both early returns clear `W.busy`. Keep the input lock during the win scene and delay follow-up dialogue until results end. Handle spars that end without a floor landing.
- **Chapter 2:** `shouldHandle()` excludes all of `SAVE.chapter >= 2`, plus `c2boss` and `c2spar`. Match a specific base or enemy list. `back()` calls `c2Back()` (43252); `c2FoesDown()` (43615) may already create lying enemies, so avoid duplicates. `ambLieShadow()` skips Chapter 2; decide with Ernest whether to enable shadows there, because shared world changes trigger Chapter 2 checks.

### 4.8 Test the converted fight

- [ ] Win with **Ryo** landing the final blow and with **Aoi** landing it, including a tag-in, and check that the grade sound and reply follow the finishing hero.
- [ ] Grades S, A, B and C, and a double-signature finish.
- [ ] Voiced and silent regular wins; two voiced regular wins within 120 seconds (the second is silent); boss or sub-boss always voiced.
- [ ] A group fight and, if applicable, a multi-wave fight: only the last enemy appears, and only after the last wave.
- [ ] Zero rewards, both rewards, and any special card or item-swap rewards. Each reward is granted exactly once.
- [ ] Taps during the sequence don't move the hero; control returns afterwards. New game can't skip story lines; New Game+ can.
- [ ] Save and continue, and revisit the room. No duplicate bodies, leftover overlays, stuck camera or stuck input.
- [ ] Loss, and the same base's unconverted fights, behave as before.
- [ ] Listen for one floor thud carrying into the map, continuous music, the sting only where intended, and no old gong or victory music on the new path.

### 4.9 Proof clips

Record at **1× speed, portrait 390×844, with audio**, and watch them before handing over.

1. The converted fight from entry (or at least the final blow) through the cut to the map, showing the lying or kneeling sprite.
2. The full post-fight scene with Ryo leading, and the same with Aoi leading if any line differs.
3. Results with a Ryo finish and with an Aoi finish, through the reward flight into the HUD.
4. For a boss or sub-boss, a clip in which the short sting is audible.
5. For a boss, a short revisit after leaving and returning, or after continuing from a save.
6. One unconverted fight in the same base or chapter, showing that the old card still works.

Show the videos when Ernest has asked to see them before release. Never send Ernest pixel-difference images.

## 5. Volumes and mixing

| Sound | Value | Where |
|---|---|---|
| Grade slam, S/A/B/C | **0.28** | `FFF_U1_GRADE` `start()` → `root.AUDIO.play('grade_' + hero + '_' + grade, { gain: 0.28 })`. Ryo finish: set A, wind plus echoed punches, `voice_pack/sfx/grade/grade_ryo_{S,A,B,C}.mp3`. Aoi finish: set B, sword whoosh plus slash, `voice_pack/sfx/grade/grade_aoi_{S,A,B,C}.mp3`. No extra sounds for S. |
| Yen count-up | **0.104** | `voice_pack/sfx/count/count_yen_tick.mp3` and `count_yen_land.mp3` (bright coin clinks). |
| Spirit Essence count-up | **0.104** | `voice_pack/sfx/count/count_spirit_tick.mp3` and `count_spirit_land.mp3` (airy sparkle). |
| Count tick spacing | **150 ms down to 85 ms** | `interval = 150 - 65 * u`. Combined build passes `mono: tickSfx`, so each counter has one tick voice at a time. |
| Floor thud | **0.55**, rate 0.7 | `AU.play('kick', ...)` in `showP()`. `land()` plays `kick` at 0.45, rate 0.75 only when the landing reason isn't `'down'`. Keep its existing rates; don't add another thud. |
| Regular win exchange voices | **0.94** gain in `playMp3()` | `runExchange()` / `playMp3()` (138279–138298, 138590). The older exchange voice system uses `BUSES.battle_callout = 0.58`. |
| Story voices | **0.74**; BGM ducks to **0.70** | `BUSES` (136291–136296), `story_duck_sec` 0.12. Used by boss story scenes. |
| Overworld barks | **0.65** | `BUSES.overworld_bark`. |
| Battle kiai and hurt | **0.45** | `BUSES.battle_kiai`, `BUSES.battle_hurt`. |
| Battle start, special, taunt, victory callouts | **0.55–0.60**; callout bus **0.58** | `BUSES.battle_callout`. |
| Battle music while battle voices play | **No ducking** | `BUSES.battle_duck = 1`. |
| Music transition to map | **1.2 s out, 1.2 s in**, overlapping | `startDriftAndResults()`. |
| Boss/sub-boss victory sting | Short, one time; gain not yet specified | Choose with the approved sting asset. |
| Old victory card (legacy only) | `gong` 0.9; old `victory` music unless `AU.ch1HoldVictoryMusic()` | `victory()` and its `vmus()`. Don't carry these into the new scene. |

The twelve picked results sounds are registered at 136239–136251 and preloaded by `FFF_U1_GRADE.preload()` (137774). They were copied unchanged from `handoff/win-redesign/sfx/` on `gg/win-redesign-handoff`. The count-up sounds are deliberately quiet.

Mastering for new clips: peak **−1 dBFS**; no time-stretching or pitch-shifting (Mizuno's monster filter is the exception); about 210 ms decay plus a 50 ms fade. Remove replaced or unused sounds, except the 24 hero quip clips and the archived victory-card assets.

PR #121 also added `initWinStampMix()` (around 8849 in that PR) and `playNormalizedStamp()`. The combined build no longer uses that normalized playback for the grade sound; it plays the grade directly through `window.AUDIO.play` at 0.28.

## 6. Checks to run

Run one headless browser at a time on the shared box. Rerun only checks that failed or whose code changed. Bot 2 includes its related checks, room snapshots and performance results in the PR; Gwent Game runs the full release gate once per release.

```sh
python3 tools/pagesite/chapter2_policy.py --base origin/main
python3 tools/pagesite/revert_check.py --fetch

/workspace/pwenv/bin/python tools/check_u1_win_scene.py --jobs 1
/workspace/pwenv/bin/python tools/check_u1_win_scene.py --all --jobs 1
/workspace/pwenv/bin/python tools/check_u1_win_enemies.py
/workspace/pwenv/bin/python tools/check_u1_win_gap.py

/workspace/pwenv/bin/python tools/scene_check/room_snapshot_check.py --site .
/workspace/pwenv/bin/python tools/perf_check/perf_baseline_check.py --site .

/workspace/pwenv/bin/python tools/audio_check/audio_regression.py
python3 tools/audio_check/audio_hygiene.py
python3 tools/scene_check/bully_lie_split_check.py --static-only
node tools/cheapshot/check_scripts.js

python3 tools/pagesite/release_gate.py
```

- **`chapter2_policy.py`**: before the chapter split, Chapter 2 checks run and block when the change touches shared room/world code or anything Chapter 2 relies on. The shared bubble tracker is one such place. Otherwise Chapter 1 updates skip the Chapter 2 building checks, or Chapter 2 failures are report-only. After the split, `tools/pagesite/scope_guard.py` decides. `docs/CH2_FAILURES.md` is a report-only log. When converting Chapter 2 itself, run that base's Chapter 2 checks.
- **`revert_check.py --fetch`**: fails if the branch is behind main or undoes recent work. Declare an approved removal with `Revert-Check: intended <commit-sha|file-path> - <reason>` in the commit or PR description. This doesn't waive rebasing.
- **`check_u1_win_scene.py`**: real-tap checks for silent and voiced wins, both heroes, all grades, input lock and results; uses `tools/check_u1_win_scene.js`. Use `--case <name>` to rerun one case. Its default `--jobs` is 2, so pass `--jobs 1`. It is built around regular Chapter 1 fights; add cases for each converted fight.
- **`check_u1_win_enemies.py`**: checks that other enemies hide during the win and return afterwards. **`check_u1_win_gap.py`**: checks the distance between the heroes and the lying enemy.
- **`room_snapshot_check.py`**: use `--rooms <ids>` for the converted base, for example `--rooms dl_hall`, and `--skip-chapter2` when the policy allows skipping. Don't update baselines unless the visual change is approved.
- **Audio**: before merging any audio change, run `tools/audio_check/audio_regression.py`, which covers the Host-Seam checks and the iOS `visibilitychange` AudioContext recovery. `tools/audio_check/mix_spec_check.py` checks voice mixing.
- **FPS baseline v6.7.52** (`tools/perf_check/v6752_baseline.json`): outdoor **58.48**, Library **59.97**, Nurse's Office **59.80**. FPS must never drop below these. The script itself allows some headless jitter (and reports average and p95 frame times), so compare the actual FPS numbers as well; don't treat a script pass as proof that the baseline was met. The report from the earlier PR #121 description, for example, marked 59.62 FPS in the Nurse's Office as a pass even though it is below 59.80.

## 7. Who built what

- **Gwent Game:** designed the flow with Ernest and made the v3 transition and results prototypes; wrote the original handoff for Bot 2; recorded and delivered the approved enemy defeat lines; made the grade and count-up sounds Ernest picked. In the combined build, Gwent Game built Mizuno's kneeling defeat and post-fight scene, set the picked grade sounds to play directly through `window.AUDIO` at 0.28, made the count-up ticks single-voice, and switched the post-win lying enemy to the December 30 bruised sprites.
- **Bot 2 (Gwent Game Double):** implemented the new win flow in PR #121: floor-impact exit, return to the map, lying enemy placement, shadows and dust integration, hiding other enemies, voiced and silent speech bubbles, hero win-pose animations, grade and reward animations, HUD flight, input lock and cleanup. Bot 2 also registered the picked sound files, wrote the win-scene checks, and restored the old victory card as the fallback for bosses, spars and Chapter 2.

## 8. Differences found between the approved design and the code

Checked by reading the snapshots listed at the top; no browser run was made for this document. Remove each item when it is fixed.

1. **Mizuno still uses the older results path.** Both `shouldHandle()` versions exclude him. In the recorded test of `gg/mizuno-update`, the old victory sequence started with the old grade and gong, and his six-line map scene played **after** those results. The combined snapshot contains the same routing. The approved order is the map scene first, then the new results screen.
2. **Battle entry.** `fight()` still calls `swirl()`, the old ripple, and `battleStartCue()` still plays the separate `swirl` sound at gain 0.9. The v3 entry push-in and freeze were not found in PR #121 or the combined snapshot.
3. **Poses.** `syncActors` (138617) makes **both** Ryo and Aoi pose on every voiced win, and only the finishing hero on a silent win. It doesn't check for a double-signature finish.
4. **Lying enemy duration.** The lying enemy fades out as the results start (138650–138662, 138881; CSS 1696) and is removed at the end (138960). The original handoff kept the body through the results. PR #121 alone also still shows the plain lying art; the bruised win sprites are only in the combined build.
5. **Boss and sub-boss audio.** The new win module has no short victory sting and doesn't force 100% voices for bosses. The new finish path still calls `AU.play('roundwin', { gain: 1 })` (19255), the older recorded KO sound, before the floor thud.
6. **Audio path.** `playMp3()` (138279–138298) connects exchange voices directly through `root.AUDIO.st.ctx` to the master node, and when there is no audio context it falls back to `new Audio(url)`. The PR described that fallback as a pre-existing `audio_hygiene` issue. Use the public `window.AUDIO` functions for new audio.
7. **Music.** `finIn()` still dips the music to 0 on the final hit. Confirm by ear that the battle music is audible across the cut and rings out into the map music.
8. **Count-up order.** The code counts Yen and then Spirit Essence. The earlier sound decision expected both reward sounds to play together, which is why both were lowered. Each individual sound level is correct.
9. **Combined branch age.** `gg/update1-combined` `39665cc6` doesn't include PR #121's `48abb3b5`, so its fallback doesn't yet show the restored original victory-card art.
