# Mizuno update: post-fight scene and alien attack sounds

**For Bot 2. Do not start this yet.** This is its own Mizuno update. It ships **after the chapter split (Update 2) releases**. Do not include any of it in Update 1. See section E.

Ernest approved the rewritten post-fight flow, locked all four attack sounds, and then picked line 3 take 1 from the last recording round on Jan 1, 2027. **The whole package is locked.** Use these recordings and this text as delivered; don't regenerate, rewrite, or add extras.

This branch only delivers the handoff. Don't merge it into Update 1.

All code references below were checked on `main` at `17f1a67e`, in `index.html` unless another file is named. The chapter split will move some of this code. When you start, search by the function names and exact text.

Mizuno is the Library sub-boss: enemy id `mb_lib`, scene speaker `mb_lib`.

## Files and formats

| Folder | Contents |
|---|---|
| [vo/](vo/) | Seven locked voice recordings for six spoken lines (line 4 has two versions). |
| [sfx/](sfx/) | Four locked attack sounds. |
| [reels/reel_scene_locked.mp4](reels/reel_scene_locked.mp4) | Reference only. Full scene with Ryo leading (lines 1–6), then Aoi's alternate line 4. Uses the chosen line 3. |
| [reels/reel_sfx_locked.mp4](reels/reel_sfx_locked.mp4) | Reference only. Light, heavy, then prep → big impact, at the requested relative levels. |

- **Voice format:** the seven voice files are MP3, 48 kHz, mono, 192 kbps. That matches the existing post-fight recordings Mizuno, Ryo and the narrator use now (`voice_pack/ch1/mizuno/mizuno_post_*.mp3`, `voice_pack/ch1/ryo/ryo_lib_post_twelve*.mp3`, `voice_pack/ch1/narrator/nar_post_knees.mp3`). They are copied unchanged. `voice_pack/ch1/master_manifest.json` still describes an older 48 kbps format, and some older Mizuno clips use 48 kbps; don't downsample these to match that outdated note.
- **Sound effect format:** converted directly from the approved 48 kHz WAV masters to MP3, 48 kHz, mono, 128 kbps, without changing levels. That matches Mizuno's own embedded sounds in `window.ASSETS` (L7627): `mizuno_monster_*` and `miz_crack_*`. The shared generic sounds (`whoosh`, `cutin`, `hit`, `guard`, `tap`) are also 128 kbps mono MP3, but at 44.1 kHz.
- Copy the individual `vo/` and `sfx/` files into the game's normal asset locations. Don't use the reels in the game.

## A. Post-fight flow (Ernest-approved Jan 1)

### What Ernest saw today

1. The final blow lays Mizuno flat in battle.
2. The battle always (100%) plays his defeat line and the hero's comeback for that grade.
3. `libPost` (L38497–38500), called after the win at L30843, cuts to the map: it shatters the Crack (`shatter`, sparks), breaks the lamp, and puts Mizuno on the overworld kneeling sprite `world/mizuno_kn.webp` through `celKneel` (L34860).
4. It runs `LIB_SC.post` through `libLampLines('post')` (L38480–38491, copy at L38482). Partway through, `libMzSlump` (L38496, scene entry L38599) drops him flat.

Ernest wanted Mizuno to stay on one knee from the final blow through the start of the new conversation, and to collapse only at the end of that conversation, after admitting he can't remember the students speaking. The new scene replaces both the in-battle defeat exchange and the old opening of the post-fight conversation.

Keep the existing crack shatter, broken lamp and their effects.

### A1. Final blow: kneel in battle

- **What Ernest saw:** the final blow put Mizuno lying flat on the battle floor. `DOWN_FIT` (L18122) sizes `mizuno_fig_down`. Because that painted down image exists, `finishSlow` (L18401, sequence at L18405) and the second finish path (L18940) choose `['down']`. `koPose` (L18318) and the early KO path `SM.downNow` (L18823–18824) also use the down pose. The second path adopts an early pose at L18956–18957.
- **What Ernest asked for:** in battle, the final blow makes Mizuno faint **onto one knee**. He kneels; he does not lie down.
- **Where in the code:** the final blow at L17749 sets `MZB.ko` and calls `mizFinalBlowFx()` (L13535). Change every Mizuno KO path listed above, including any other pose set later in `koPhase` (L17767) or `finishBlow` (L18451). Limit the change to the enemy losing (`lose === 1`) when `ST.foe === 'mb_lib'`. Reuse his existing one-knee battle art, `MIZ_ART.kneel` = `assets/ch1-bosses/mizuno/mizuno_kneeling_vulnerable.webp` (L12861–12868), which `mizSetPose` (L12877, L12884) and `mizSync` use with its bruised variants (L13067–13068). Check that the overlay and Mizuno's own sprite don't show two different Mizunos, and keep the final-blow flash and slow motion.
- **Done looks like:** whichever move lands the final blow, and whether or not the player taps through, Mizuno ends the battle on one knee and never shows a lying frame. Other enemies' KO animations are unchanged.

### A2. No defeat line or grade comeback in battle

- **What Ernest saw:** after every win against Mizuno, battle captions and voices played Mizuno's defeat line followed by Ryo's or Aoi's grade-based comeback.
- **What Ernest asked for:** **no in-battle defeat caption or voice, and no grade comeback, for Mizuno only.** His new post-fight scene replaces them. Exclude him from the win-exchange system. Other enemies stay unchanged.
- **Where in the code:**
  - Current win exchange: `SUBBOSS_DEFEAT` (L134788), `SUBBOSS_REPLY` (L134789), preload at L134867, `ownsKoCaption` (L135090–135097), `triggerDefeatExchange` (L135316–135327). Sub-boss exchanges always fire (comment at L135315).
  - Legacy captions and fallbacks: `cap()` for `smCapE` / `smCapP` (L18831–18837), `LW.mb_lib` and `LW.mb_lib_j` (L18980, L18996, L19000), `KOMKO.mb_lib` (L19072, L19085–19088), `SM.lastWords` (L19127), `SM.vc` (L19139), `MKO.mb_lib` (L32402, L32409–32410) and `koLine` (L32411).
  - Add an explicit Mizuno exclusion. Simply deleting him from one table can let another path fall back to a legacy line. Keep `normEnemy` (L135038) and other routing working for his retained sounds.
- **Done looks like:** winning against Mizuno with Ryo or Aoi, at grades S, A, B and C, shows and plays neither a defeat line nor a comeback in battle, and the game continues to the map without waiting for them. Another sub-boss and a regular enemy still play their existing exchanges.

### A3. Cut to the map already kneeling

- **What Ernest saw:** the map cut showed Mizuno kneeling, even though the battle had just shown him lying flat.
- **What Ernest asked for:** the cut to the map shows him **already kneeling**, matching the battle.
- **Where in the code:** `libPost` L38499 places `celKneel('mizuno', ...)` (L34860), using `mizuno_kn` → `world/mizuno_kn.webp` in `window.ASSETS` (L7627). Other kneel references: the battle chip CSS at L7310 uses the battle kneeling art; L12862 and L12884 are the battle kneel art. Don't add a new animation where he drops to his knees on the map.
- **Done looks like:** the first map frame shows Mizuno kneeling, with no standing or lying frame in between.

### A4. New post-fight scene

- **What Ernest saw:** the old conversation ended with Mizuno saying the silence was worth it. Ernest approved this quieter rewrite, in which Mizuno realizes he can't remember the students speaking.
- **What Ernest asked for:** the new scene opens the post-fight conversation and replaces the old opening lines.

**Current lines in `LIB_SC.post` to replace (L38594 is the start of `post`; `LIB_SC` starts at L38515):**

| Line | Code speaker | Current text or action |
|---|---|---|
| L38594 | `''` (Narrator) | The purple haze drains out of the crack. Mizuno drops to his knees, breathing hard—still staring at his list. |
| L38595 | `mb_lib` | Gouki said I could have all the quiet I wanted. I only had to send them to his gym. |
| L38596 | `mb_lib` | {slow}Twelve.{/slow} I kept count. Every one was quiet. {slow}It was worth it.{/slow} |
| L38597 | `ryo` | Twelve classmates. You handed them over like nothing. |
| L38598 | `mb_lib` | {quiet}…Every one.{/quiet} |
| L38599 | `@fn` | `libMzSlump` — keep the function, move or retime it to new line 6. |
| L38600 | `''` (Narrator) | Mizuno slumps flat onto the floor, out cold. |

L38594 carries the comment `v6.7.42 locked Mizuno post-fight rewrite`. This Jan 1 approval supersedes that rewrite for these opening lines; update the comment.

**Replace them with these six lines.** The player sees and hears six lines per win:

| # | Speaker | Code speaker | Exact text | File |
|---|---|---|---|---|
| 1 | Narrator | `''` | The purple haze drains out of the crack. For the first time all night, the library is truly silent. | [vo/mz_post_01_narrator.mp3](vo/mz_post_01_narrator.mp3) |
| 2 | Mizuno | `mb_lib` | …Listen. This is what he promised me. | [vo/mz_post_02_mizuno.mp3](vo/mz_post_02_mizuno.mp3) |
| 3 | Mizuno | `mb_lib` | Twelve names. Every time one left for his gym, it got a little quieter. | [vo/mz_post_03_mizuno.mp3](vo/mz_post_03_mizuno.mp3) |
| 4a | Ryo | `ryo` | Those names had voices. You traded them for this. | [vo/mz_post_04a_ryo.mp3](vo/mz_post_04a_ryo.mp3) |
| 4b | Aoi | `aoi` | Twelve students, Mizuno. You kept the count. You own it. | [vo/mz_post_04b_aoi.mp3](vo/mz_post_04b_aoi.mp3) |
| 5 | Mizuno | `mb_lib` | …I can't remember a single one of them speaking. | [vo/mz_post_05_mizuno.mp3](vo/mz_post_05_mizuno.mp3) |
| 6 | Narrator | `''` | The list slips from his fingers. Mizuno slumps to the floor, out cold. | [vo/mz_post_06_narrator.mp3](vo/mz_post_06_narrator.mp3) |

- **Line 4 rule:** use **4a (Ryo)** when Ryo leads and **4b (Aoi)** when Aoi leads. Never play both. Choose the line when the scene starts, for example in `libLampLines('post')`. The lead is `SAVE.act`; see `storyLead()` (L135044–135047), which reads `SAVE.act` and falls back to the battle hero, then Ryo. In the overworld, read `SAVE.act` directly.
- **Dynamic old variants:** `libPostTally` (L38282–38287) rewrites the old lines at L38596 and L38597 depending on how many students were lost. Remove those two dialogue rewrites (L38283–38286) so every playthrough uses the new approved lines. **Keep** the appended `THE LIST · the library` tally note (L38287).
- **Separate battle messages:** L13237 and L13242 also contain the words "Mizuno drops to his knees", but they are in-battle log messages for breaking the Crack during the fight. They are not the post-fight narration. Keep them, because they explain the in-fight Punish and vulnerable turns.
- **Done looks like:** immediately after the cut to the kneeling map, the first dialogue line is new line 1, followed by 2, 3, the correct 4, 5 and 6, with the exact text above and its matching voice. None of the old opening lines appear, including when students were lost in the fight.

### A5. Slump at line 6

- **What Ernest saw:** Mizuno slumped partway through the old conversation.
- **What Ernest asked for:** line 6 triggers the existing slump, and he ends lying down. On later visits he stays lying, as now.
- **Where in the code:** put `['@fn', libMzSlump]` immediately before new line 6, as it is today before the slump narration (L38599). `scene()` runs `@fn` entries immediately (L33291). `libMzSlump` (L38496) calls `libMzLie` (L38495). Keep the completion fallback in `libPost` (L38500) so a skipped New Game+ scene still leaves him lying. Later visits restore the lying pose at L37809.
- **Done looks like:** he remains kneeling through lines 1–5. When line 6 starts, he slumps to the floor while the narrator reads it. Leaving the Library, returning, and reloading the save all show him lying.

### A6. Keep everything after the new scene

- **What Ernest saw:** after the opening, the scene continued to the bond choice and Gōki's interruption.
- **What Ernest asked for:** everything after the new six lines is unchanged: the bond choice, Gōki over the speaker, and Aoi pointing to the Nurse's Office.
- **Where in the code:** `LIB_SC.post` from L38601 onward:
  - L38601: `@bond` `mini_mb_lib`.
  - L38602: the earring narration (still filtered by `libLampLines`, L38482–38484).
  - L38603–38609: the ceiling speaker, Gōki (code speaker `gouki`) and the heroes' responses.
  - L38610: Aoi: "Not yet. The students we freed have nowhere safe but the Nurse's Office. We make sure they get there first." Keep its alternate text (L38485–38490) and `libPostNurseStudents` (L38466).
  - L38611: the speaker clicks off.
- **Done looks like:** after line 6, these run in the same order with the same text, voices and choices.

### A7. Voice playback

- **What Ernest saw:** he auditioned the recorded lines and locked this set.
- **What Ernest asked for:** story voice volume **0.74**, BGM ducking to about **0.70**, everything through `window.AUDIO`. Use the FFX voicing standard: **not skippable on a new game; tap-to-skip only on NG+**.
- **Where in the code:**
  1. Copy each file into the speaker's existing folder: `voice_pack/ch1/narrator/`, `voice_pack/ch1/mizuno/`, `voice_pack/ch1/ryo/`, `voice_pack/ch1/aoi/`.
  2. Add an entry to that folder's `manifest.json` `lines` array, for example:
     ```json
     {"id": "mz_post_03_mizuno", "kind": "line", "source": "jan01_mizuno_post", "text": "Twelve names. Every time one left for his gym, it got a little quieter.", "mp3": "mz_post_03_mizuno.mp3"}
     ```
     Update the manifest counts if the repo's count checks require it (`tools/audio_check/ch1_voice_counts.py`).
  3. Scene rows are `[who, text, opt]`. `voice_pack/ch1/master_manifest.json` loads the character manifests in `ch1_voice.js`. `SPEAKER_MAP` maps `''` to narrator, `mb_lib` to Mizuno, and `ryo` and `aoi` to themselves (ch1_voice.js L24–L26). `indexCharacter` (ch1_voice.js L114) indexes exact and normalized text, and `resolve` (L191) finds the clip. `dialog()` is wrapped at ch1_voice.js L521, and `scene()` preloads at L33282. Make the displayed text and manifest text identical. If you wrap narration in `<p class="dim">…</p>`, confirm the wrapped line still resolves; existing narration has an alias entry for the HTML form.
  4. `ch1_voice.js` `startClip` (L325) plays story lines through `FFF_STORY_VOICE` (L135623, L135641), which ducks and restores the BGM. Levels are in `FFF_AUDIO_BUSES` (L134741–134746). Follow `docs/AUDIO_STANDARD.md`: no new `AudioContext` or `Audio` elements.
  5. All six lines are required scripted story, so none should be marked `ffxSilent`. Keep the existing scene advance behavior in `scene()` (L33273, voice-aware Auto L33311) and `FFF_NGSKIP`. Check the dialogue skip controls, including the pointer handler at L135638 and the NG+ skip code around L134625–134678. On a new game, a tap must not cut off these lines or skip past them; on NG+ (`SAVE.ngp`), tapping inside the dialogue box may skip.
- **Done looks like:** each of the seven recordings plays with its own line at 0.74, the music ducks to about 0.70 and comes back afterward, Auto waits for each line, and skipping works only on NG+.

## B. Attack sounds (Ernest-approved Jan 1)

### B1. Map Mizuno's attacks to the new sounds

- **What Ernest saw:** Mizuno's attacks used generic shared sounds: `whoosh` (the same card-battle wind Ryo and Aoi use), `cutin`, `hit`, `guard` and `tap`, plus his own yells and hurt clips.
- **What Ernest asked for:** a distinct alien sound style for Mizuno that hits harder. He chose the Metroid-style light attack (heavier version B), the Star Wars-style heavy attack (heavier version B), the glitchy prep option 2 (a heavier load with a rising low charge, then a latch), and the glitchy big impact (heavier version B, a warp streak into a burst).

| Attack | New file | Where in the code now | Change |
|---|---|---|---|
| Light: Corrupted Spirit Hand Blast | [sfx/mz_atk_light.mp3](sfx/mz_atk_light.mp3) | `mizCorruptedBlast` L13344–13395, called at L13931. Current: `cutin` L13352 (0.65), `whoosh` L13362 (0.78), monster yell L13366, `hit` L13382 (0.85), `guard` L13388 (0.85). | Play `mz_atk_light` **once** per blast, at the launch (around L13362–L13366). It starts with its attack immediately and lasts about 1.9 s. Remove the old `whoosh` and `hit` calls for this move, keeping the `hurtOf(0)` call on L13382. |
| Heavy: Mizuno's cards while kneeling, and his signature moves | [sfx/mz_atk_heavy.mp3](sfx/mz_atk_heavy.mp3) | Shared card path `doPlay` L17649: monster yell L17669, signature `cutin` L17695, combo L17733–17734. Also `figAnim` L17097 (fallback `whoosh` and hit L17104, animation cues L17106), `comboAnim` L17395 (L17402), `impactPhase` L17446. | For Mizuno's own kneeling card attacks and signature moves, replace the generic attack and impact sounds with `mz_atk_heavy`, once per attack. Don't replay it on every combo tick. |
| Big: Silence in the Stacks and Detention Slam | [sfx/mz_big_impact.mp3](sfx/mz_big_impact.mp3) | `mizSilence` L14004 (called L13914): `cutin` L14023, yell L14027, `hit` L14040 (0.95), `guard` L14046. `mizDetentionSlam` L14058 (called L13927): yell L14064, `hit` L14076 (0.95), `guard` L14082. | Play `mz_big_impact` when either big attack lands on Ryo or Aoi. The clip is one file: a warp streak, then the burst at about **1.3 s**. Start it before contact so the burst lands with the damage, without changing the fight's animation timing or damage. Remove the generic `hit`. Big attacks take priority over the heavy sound; don't play both for the same move. |

- **Other generic layers:** the light attack, Silence, and signature cards also play the generic `cutin` (L13352, L14023, L17695). Drop that generic `cutin` on these Mizuno attacks so the new sound carries the attack. Keep the signature visual itself.
- **Fully blocked hits:** currently play `guard` (L13388, L14046, L14082). Keep that existing block feedback so the player can still tell a full block.
- **Scope:** gate every change on Mizuno being the attacker in the Mizuno fight (`ST.foe === 'mb_lib'`, `si === 1` in the card path). Don't change the shared asset files or the shared sounds. Ryo, Aoi and every other enemy must sound the same.
- **Loading:** add the new files to `window.ASSETS` (L7627) like Mizuno's existing sounds and preload them in `mizInit` (L13110), or play them as separate files with `window.AUDIO.playFile`, as Aoi's callouts do. Use `window.AUDIO` either way, at normal playback rate.
- **Done looks like:** each Mizuno attack plays its one matching new sound. Another fight with Ryo and Aoi still uses the original generic sounds.

### B2. Prep before each big attack

- **What Ernest saw:** the big attacks showed countdown warnings, but had no dedicated sound warning the player.
- **What Ernest asked for:** on the **last enemy turn before each big attack**, play `mz_prep` **once** when the "NEXT TURN" warning appears, **followed by Aoi's existing voiced warning**. No charge-up sound on any other turn.
- **Where in the code:**
  - Silence in the Stacks: config comment L13482, `mizSilenceBannerState` L13514–13524 counts `IN 3 TURNS` → `IN 2 TURNS` → `NEXT TURN!`. The attack is `mizSilence` at L14004.
  - Detention Slam: `slamWarn: 'SLAM NEXT TURN!'` at L13503; warning display at L13596–13600. The attack is `mizDetentionSlam` at L14058, called at L13927.
  - Visible banner: `mizTellSync` L13574 builds `#mizTell`. `mizTellSyncSafe` (L13528) and L13051 / L13626 call `mizAoiCalloutCheck` (L13566), which reacts to the visible text `SILENCE IN THE STACKS — NEXT TURN!` and `SLAM NEXT TURN!`. Hook the prep sound there, where the warning actually becomes visible.
  - Aoi: `MIZ_AOI_CALLOUT` L13544–13548 and `mizAoiCallout` L13550. Start `mz_prep` first, then Aoi's existing callout after the prep clip ends (about 2.5 s), so the player hears the prep and then her warning clearly. Keep her caption in sync with her voice, and keep her callout unskippable. If the fight ends or the warning is interrupted before her turn, don't play a stray warning later.
  - The banner sync runs repeatedly and can briefly hide behind another banner (L13576–13577). Store a per-fight flag in `MZB` so each upcoming big attack gets one prep sound. Reset that flag after the attack fires or is cancelled. If both warnings are visible together, play prep only once.
  - **Don't tie prep to Aoi's once-per-fight flag** (`MZB.aoiCalled`). Prep plays **before every** big attack, including repeats, even though Aoi only speaks the first time each warning type appears in a fight.
  - Don't play prep on `IN 3 TURNS`, `IN 2 TURNS`, recovery banners, `FIRING!`, or Aoi's third callout (Punish). The regular light attack at L13931 remains a light attack.
- **Done looks like:** each big attack is preceded by exactly one prep sound when its "NEXT TURN" warning appears, then Aoi's warning if she is due to speak. Earlier countdown turns have no charge-up sound.

### B3. Keep these sounds

- **What Ernest saw:** Mizuno already has his own filtered monster yells, hurt voice and Crack sounds.
- **What Ernest asked for:** keep all of them.
- **Where in the code:**
  - Filtered monster yells `mizuno_monster_light` / `mizuno_monster_strong`: L13366, L14027, L14064, L17669 (0.45).
  - Hurt voice `mizuno_monster_hurt_*`: `mizMonsterHurt` L13885–13887.
  - Crack sounds `miz_crack_hit1`, `miz_crack_hit2`, `miz_crack_shatter`: `mizHitCrack` L13211 and L13221; preload list L13110.
  - The player's own attack on the Crack also uses a `whoosh` at L13204. That is the player's attack, so leave it. Leave other generic sounds that aren't Mizuno attacks: the immune `tap` in `mizHitImmune` L13165, Crack reformation L13273, phase change L13433 / L13445 / L14113, and guard break L13941.
  - `mizHeavySurge` (L13281) is unused. **Leave it as it is**; don't wire it up.
- **Done looks like:** the new sounds play alongside Mizuno's unchanged yells, and his hurt and Crack sounds are exactly as before.

### B4. Volumes

- **What Ernest saw:** Mizuno's current attacks play mostly between about 0.65 and 0.95 (light whoosh 0.78, light hit 0.85, big hits 0.95). In the earlier combined audition, light was 0.55 and heavy 0.85 of the file.
- **What Ernest asked for:** battle SFX in the same range as his current attack sounds. Heavy about **0.85**, light about **0.55**, and **prep and big at the heavy level**.
- **Where in the code:** set the `gain` at each new playback call in B1 and B2. Starting values, which this folder's sound-effect reel uses:

| File | Gain |
|---|---|
| `mz_atk_light.mp3` | 0.55 |
| `mz_atk_heavy.mp3` | 0.85 |
| `mz_prep.mp3` | 0.85 |
| `mz_big_impact.mp3` | 0.85 |

The delivered files are at full mastered level. Apply the gain once at playback; don't also lower the files. If the whole set needs a small adjustment to sit with his current attacks, scale all four together and keep these proportions. Don't duck the BGM for battle sounds (`docs/AUDIO_STANDARD.md`). Leave Aoi's callout gain at 0.58.
- **Done looks like:** the new attacks are comparable in loudness to Mizuno's previous attacks, the light attack is clearly softer than the heavy one, and prep and the big impact are as strong as the heavy attack.

## C. Aoi's warning (FYI, no change)

- **What Ernest saw:** Aoi warns him when the countdown banner reaches "NEXT TURN".
- **What Ernest asked for:** no change to this behavior unless he asks later.
- **Where in the code:** `mizInit` (L13072–13077) creates a fresh `MZB` for every fight, which clears `MZB.aoiCalled`. `mizAoiCalloutCheck` (L13566–13573) fires only when the countdown banner shows the next-turn warning. Each callout plays once per fight (L13550–13553). The separate text-only opening tip appears once per save. Also see `docs/BOSS_STANDARD.md` section 7.
- The only related timing change is in B2: on the Silence and Slam warnings, her existing callout starts after the new prep sound.
- **Done looks like:** Aoi's callouts and the once-per-save opening tip behave as before. `tools/scene_check/aoi_mizuno_callout_check.py` still passes; adjust only its timing wait if it expects her first two callouts instantly.

## D. Done means

- **What Ernest saw:** he reviews game changes through normal-speed proof clips with audio.
- **What Ernest asked for:** the following proof and checks before release.
- **Where in the code:** record the implemented flow from sections A and B, and run `tools/pagesite/release_gate.py` and the checks below.
- **Done looks like:** the PR contains all of these:

1× speed clips **with audio**:
- **(a) Ryo-lead win** and **(b) Aoi-lead win.** Each shows Mizuno kneeling in battle after the final blow, the cut to the kneeling map sprite, all six lines in order with the correct line 4 (4a for Ryo, 4b for Aoi), and the slump at line 6. No defeat line or comeback in battle. Gōki over the speaker and the Nurse's Office pointer still follow.
- **(c) Fight clip** showing the light attack, a heavy attack, and prep → Aoi's warning → big impact.
- **(d) Revisit** showing Mizuno lying on the floor.

Standard gate:
- Room snapshots: `tools/scene_check/room_snapshot_check.py`.
- Revert check: `tools/pagesite/revert_check.py`.
- Chapter scope: `tools/pagesite/chapter2_policy.py`, or the scope guard that replaces it after the chapter split.
- Performance against the **v6.7.52** baseline: `tools/perf_check/perf_baseline_check.py`, `docs/PERF_STANDARD.md`.
- iOS AudioContext recovery simulation: `tools/audio_check/audio_regression.py`, plus `tools/audio_check/audio_hygiene.py`.
- Dead-character / life-state checks: `tools/people_check/life_state_check.py` and the related people checks.
- Also run `tools/scene_check/aoi_mizuno_callout_check.py` directly, since it may not be in the release gate.

**PR workflow:**
- Map every change to one of the approved items above. Flag any unapproved extra; don't build it.
- Declare the PR's scope.
- Rebase onto the latest `main`.
- Include a list of anything left out.
- Review your own 1× clips before handing over, including the audio.
- Include your own related-check, room-snapshot and performance results. Gwent Game runs the full gate once per release.

## E. Timing and cleanup

- **What Ernest saw:** this package was finished while Update 1, the win redesign, was being prepared.
- **What Ernest asked for:** this is **its own Mizuno update, after the chapter split (Update 2) releases**. Don't start until the split is merged. Don't touch Mizuno in Update 1.
- **Where in the code:** the split game files, rebased onto the latest `main` after the split.
- **Cleanup:** remove replaced sounds and lines that become unused, after confirming nothing else uses them:
  - Old post-fight recordings:
    - `voice_pack/ch1/narrator/nar_post_knees.mp3`, `nar_post_cold.mp3`
    - `voice_pack/ch1/mizuno/mizuno_post_gouki.mp3`, `mizuno_post_twelve.mp3`, `mizuno_post_none.mp3`, `mizuno_post_one.mp3`, `mizuno_post_two.mp3`, `mizuno_post_three.mp3`, `mizuno_post_four.mp3`, `mizuno_post_every.mp3`
    - `voice_pack/ch1/ryo/ryo_lib_post_twelve.mp3` and `ryo_lib_post_twelve_one.mp3` through `ryo_lib_post_twelve_four.mp3`
  - Old battle exchange: `voice_pack/battle_v2/subboss/defeat/mb_lib_defeat_vs_{ryo,aoi}.mp3` and `voice_pack/battle_v2/subboss/hero_reply/mb_lib_reply_{ryo,aoi}_{S,A,B,C}.mp3`.
  - Remove their manifest entries, aliases, preload entries and clip-table entries too.
  - **Keep generic shared sounds**, because other characters use them. Keep the retained sounds in B3 and the unused `mizHeavySurge`, which Ernest said to leave.
  - **Keep archived items** that the repo deliberately retains, such as `assets/archive/` from the win redesign. If any of the files above is stored in an archive or marked for archiving, keep that archived copy.
  - Update tests and docs that assert the old Mizuno lines. When implementing, move the used audio into the game rather than shipping duplicate handoff copies and reference reels in the published site.
- **Done looks like:** nothing has changed for Mizuno before the chapter split is merged; the separate update starts afterward; and the finished update contains no leftover unused copies of the replaced Mizuno lines or sounds, apart from the archives.
