# Boss Standard: The Blade and the Flame

The reference for building and revising boss fights, alongside [PEOPLE_STANDARD.md](PEOPLE_STANDARD.md) and [SCENE_STANDARD.md](SCENE_STANDARD.md). Ernest asked for it on Dec 31, 2026. Every boss is different. **Mizuno Sho**, the Library boss (`mb_lib`, fought in the Library Archive, `dl_archive`), is the reference for the **minimum level of strategy** a boss fight must have.

Values below are from live **v6.7.54** (`25a271f4`). If the code and this document disagree, the current code wins; update this document when an approved change ships. **Pending** marks anything not yet approved or not yet live.

## 1. Purpose and how to use it

**Each boss gets its own unique mechanics, designed with Ernest.** Mizuno is not a template to copy. His breakdown in section 3 is there for review and sets the **minimum strategic-depth bar**: every new boss must meet or beat that bar in its own way.

1. **Build one boss at a time.** Order: Mizuno (done), **Mai** (Art & Music Wing, `mb_art`), **Kurata** (Cafeteria, `mb_cafe`), **Bandō** (Sports Storehouse, `mb_field`). Use the same document later for Chapter 2 bosses.
2. Design the boss's own unique mechanics with Ernest. Copy the blank sheet in section 11 and fill it in together, writing down how this boss meets or beats each item of the minimum strategy bar in section 4.
3. **Ernest approves each boss's design before it is built.** Build only the approved design.
4. **No extra systems, mechanics or behaviors without his approval.** Propose ideas; don't add them.
5. Record proof clips and show them to Ernest (section 10). Fix what he or the review finds before moving to the next boss.
6. Carry a change to later bosses only after Ernest has seen and approved it on the current boss, and only when he reaches those bosses.
7. Keep the approved numbers in one config object, like `MIZ_CFG`, and update this document and the boss's sheet when the values change.

The minimum strategy bar in section 4 describes how much strategy a fight needs, not which mechanics to use. Every mechanic still needs Ernest's approval for each boss. Any tuning suggestion in section 5 is a starting point for the design conversation. It still needs Ernest's approval for each boss.

## 2. Difficulty philosophy

- Bosses teach strategy and are not easy. Each boss should make the player read a warning, choose between offense and defense, and learn the pattern.
- An underleveled (level 1) Ryo going in at partial HP should not win. The player is expected to grind the area's enemies, upgrade cards and heal to full first, like a JRPG first boss whose recommended level is never printed on screen.
- The player should always be able to see why a big hit is coming and how to answer it. A loss should point back to preparation or to a missed counter.
- **Ernest's Mizuno playtest (Dec 31, 2026):** he lost at level 1, found bond experience and reached level 2, then had enough skill to win. He said the fight is balanced really well.
- Mizuno's intended player level is therefore **party level 2**, full HP, with upgraded cards. Keep this distinct from the boss's own level.

Some older Chapter 2 bosses already show recommended-level notices. Don't add or remove a level notice for a new boss without asking Ernest.

Rejected: the "students as the clock" idea for Mizuno. Don't reuse it.

## 3. Mizuno reference breakdown

This section records Mizuno's own fight, for review and to judge the minimum strategic depth of later bosses. Don't reuse these mechanics for other bosses.

Code: `index.html`. Main pieces are `MIZ_CFG`, `mizInit`, `mizSync`, `mizHitCrack`, `mizTellSync`, `mizEnemyTurn`, `mizSilence`, `mizDetentionSlam`, `mizGuardBreak`, `mizReformCrack` and `mizPhase2`. Some older comments above `MIZ_CFG` describe an earlier cycle; the code and the table below are current.

### 3.1 Stats and phases

| Item | Value |
|---|---|
| HP | 68 base (`CARD_DATA.chars.mb_lib.hp`) |
| Boss level | **Pending check.** Values from the current v6.7.54 code: the Library is level 1 in `LV.zone.mb_lib` and `LV.dg.lib`, and his Codex entry (`cxLvInfo`) shows `LV.zone.mb_lib`. Neither `MIZ_CFG` nor his character data defines a separate boss level. |
| Story effects on entry | +5 HP per lost student and Yuto's pages, no cap (`HUSH_BOSS`, `hushBossFeed`). At 2 or more lost, Mizuno takes one free opening move. Each saved student gives Ryo +2 starting Spirit, up to +10; 3 or more saved gives a free redraw (`LIB_HUSH`, `libMzPst`). |
| Forms | **Corrupted Spirit** while the Spirit Crack is up. **Human, kneeling** after the Crack breaks. He does not attack in human form. |
| Phase 1 | Starts the fight. |
| Phase 2 | Triggers when his HP is **34 or lower** (`p2Threshold: 34`) and above 0. Banner: **CORRUPTED SPIRIT**. |
| Phase 2 HP | Starts at his actual remaining HP. **No HP floor.** Example: 36 HP, hit for 11, Phase 2 starts at 25. |
| Phase 1 kill | **Allowed.** Reaching 0 HP in Phase 1 skips Phase 2 and runs the normal victory and post-fight flow. |

Entering Phase 2 ends any remaining kneel, clears Punish, Recovery, Guard Break and fresh Guard, reforms the Spirit Crack at full 12 HP, switches the target to the Crack and restarts the Silence timer. Red Marks carry over. Phase 2 uses the same moves with higher damage, a red warning banner and darker atmosphere.

Phase-shift banners show only the dramatic stance or move name, never "PHASE 2" or "PHASE 3".

### 3.2 Damage numbers

| Move | Phase 1 | Phase 2 | Notes |
|---|---|---|---|
| Hand Blast (chip) | 2 | 3 | Adds 1 Red Mark unless the player just played a fresh Guard. |
| Silence in the Stacks | 8 | 10 | Fires on the 4th counted enemy turn while the Crack is up. |
| Detention Slam | 8 | 10 | Happens instead of adding the 3rd Red Mark. |
| Guard Break | 0 | 0 | Fresh Guard right before a Detention Slam. |
| Direct hit on Mizuno while the Crack is up | 0 | 0 | Shows **IMMUNE!** |
| Hit on kneeling Mizuno after an early break | normal | normal | Card damage with no Punish bonus. |
| Hit on kneeling Mizuno after a last-second break | normal + **6** | normal + **6** | `punishBonus: 6`, added to each attack or signature card played during that kneel. |

The player's normal Guard pool absorbs boss damage point for point, up to the Guard remaining. Silence and a landed Slam use the same Guard mitigation.

### 3.3 Spirit Crack (separate entity)

- The Spirit Crack starts the fight up, with **12 HP**, and is the default target (`mizInit`). It has the same 12 HP in both phases.
- While it is up, Mizuno shows the **IMMUNE** badge and takes no HP damage. He remains targetable.
- Crack damage from a single card: card value × hits (minimum 1), plus the player's buff, which is then used up. A combo adds each attack card's damage plus the combo bonus for that card (+1 for a Double, +2 for a Triple). Signature cards use the same formula.
- At **6 HP or less**, the Crack switches to its damaged art.
- Hitting the Crack plays the Crack's own sounds. Hitting Mizuno's body plays Mizuno's hurt voice, even while he is immune.
- A direct hit on immune Mizuno spends the turn and moves the target to the Crack.

### 3.4 Tells

The tell box is `#mizTell` (`mizTellSync`). Every tell names the move, the timing and the counter. Tells must say exactly what will happen next.

| Tell | When it shows | Hint |
|---|---|---|
| **SILENCE IN THE STACKS — IN 3 TURNS** | After the 1st counted enemy turn with the Crack up | Counter: break the Spirit Crack |
| **SILENCE IN THE STACKS — IN 2 TURNS** | After the 2nd | same |
| **SILENCE IN THE STACKS — NEXT TURN!** | Silence fires on the next enemy turn. This is also the last-second Punish window. | same |
| **DETENTION SLAM — SLAM NEXT TURN!** | At **2** Red Marks (`slamWarnAt: 2`), when the Slam will actually fire next | Counter: fresh Guard to Guard Break |
| **DETENTION SLAM — AFTER RECOVERY** / **AFTER SILENCE** | At 2 marks, when Recovery or Silence delays the Slam | same |
| **… — FIRING!** | While Silence or Detention Slam is actually firing | same counter hint |
| **RECOVERING… — NEXT ENEMY TURN** | After Silence or a landed Slam. Appears only once the damage number has cleared. | No attack, no mark |
| **GUARD BREAK! — FREE TURN** | After a Guard Break | Mizuno skips his next turn |
| **VULNERABLE — PUNISH! — +6 DMG (2 TURNS LEFT / 1 TURN LEFT)** | Kneeling after a last-second break | Last-second Crack break bonus |
| **MIZUNO KNEELING — 2 TURNS LEFT / 1 TURN LEFT** | Kneeling after an earlier break | Normal damage; break on NEXT TURN! for Punish |

- Silence counts down over 4 enemy turns (`silence.firesOnEnemyTurn: 4`). No Silence tell shows before the first counted enemy turn after the fight starts or the Crack reforms.
- While Recovery or a Guard Break skip is queued, the displayed Silence countdown is shifted one turn later.
- The **DETENTION LEDGER** on the player shows the Red Marks as 1/3, 2/3 or 3/3 whenever there is at least one mark.
- Kneeling shows only the kneel tell. The tell box hides while a center banner is up, so the two never overlap, and hides when the fight ends.

### 3.5 Detention Slam marks

- The ledger holds **3** Red Marks (`ledger.marksToSlam`). Each Hand Blast adds **1** (`markPerChip`) in both phases.
- A **fresh Guard** is a Guard card played on the player turn just before the enemy turn, alone or as part of a combo. Against a Hand Blast it prevents the mark.
- Leftover Guard from an earlier turn still absorbs damage but does **not** prevent a mark and does **not** trigger Guard Break.
- At 2 marks, the next Slam turn is a Detention Slam instead of a third mark. A landed Slam clears all marks.
- Marks persist through breaking and reforming the Crack and into Phase 2.
- A **Double or Triple aimed at Mizuno** clears all marks: no damage while he is immune, full damage while he kneels. Doubles and Triples do not cancel or reduce Silence. Only breaking the Crack stops Silence.

### 3.6 Kneel, Punish and reform cycle

1. The player reduces the Spirit Crack to 0 (`mizHitCrack`). Mizuno is stunned and drops to his knees for **2 player turns** (`vuln = 2`). The target switches to Mizuno.
2. The break cancels Silence and resets its timer. It also clears any queued Recovery or Guard Break skip. Red Marks stay.
3. **Last-second break:** if the Spirit Crack breaks while the Silence tell reads **NEXT TURN!**, Punish is active: **+6 damage** on attack and signature cards during both kneel turns.
4. **Earlier break:** during the opening turn (before any Silence tell), or while the tell reads **IN 3 TURNS** or **IN 2 TURNS**, Mizuno still kneels for 2 turns and takes **normal damage**, with no bonus.
5. Mizuno loses his enemy turns while kneeling.
6. Every player turn during the kneel uses up one of the 2 turns, whatever card is played.
7. If a kneel turn brings him to 34 HP or lower for the first time and he survives, Phase 2 starts immediately, ending the remaining kneel.
8. After the second kneel turn, if he survives, he returns to Corrupted Spirit and the Crack **reforms at 12/12** (`mizReformCrack`). The target switches back to the Crack, and the Silence timer starts again. Reforming also ends any Punish bonus.

### 3.7 Guard Break

- When Detention Slam is due on the next enemy turn (2 Red Marks, and Silence is not taking priority), play a **fresh Guard** on the player turn right before it.
- Result: **GUARD BREAK!** The Slam deals **0 damage**, the player's Guard is used up, and all Red Marks clear.
- Mizuno then loses his following enemy turn: a **free turn** for the player. During that skipped turn he does not attack, adds no mark, and the Silence timer pauses.
- The Guard Break turn itself still advances the Silence counter by 1. It does not use a separate Recovery turn.
- Guard Break does not break the Crack or make Mizuno kneel.

### 3.8 Recovery and turn order

While the Crack is up, `mizEnemyTurn` takes the first matching action, one per enemy turn:

1. **Guard Break skip**, if queued.
2. **Recovery**, if queued.
3. **Silence in the Stacks**, if the next count reaches 4. Silence takes priority over a Slam.
4. **Detention Slam**, at 2 or more marks: Guard Break if the player used a fresh Guard, otherwise the Slam lands.
5. **Hand Blast**, adding a mark unless the player used a fresh Guard.

Steps 4 and 5 advance the Silence counter. The Recovery and Guard Break skipped turns pause it.

After Silence or a landed Slam, Mizuno spends his next enemy turn **Recovering**: no attack, no Red Mark, Silence timer paused. Therefore **Silence and Detention Slam never land back to back**, including the same move twice. If both are due together, Silence fires first, Mizuno recovers, and the Slam waits while its marks remain.

After Silence fires, its counter restarts at 0.

Example with no Guard and no Crack break, starting from the beginning (the sequence in `mizuno_phase2_rules_check.py`):

| Enemy turn | Action | Marks after |
|---|---|---|
| 1 | Hand Blast | 1 |
| 2 | Hand Blast | 2 |
| 3 | Detention Slam | 0 |
| 4 | Recovery | 0 |
| 5 | Silence in the Stacks | 0 |
| 6 | Recovery | 0 |

The intended strategy: chip the Crack down, wait for **SILENCE IN THE STACKS — NEXT TURN!**, break it, and use both kneel turns to Punish. Use a fresh Guard when **SLAM NEXT TURN!** appears, or clear marks with a Double or Triple on Mizuno. Breaking the Crack early is the safe option if the player can't risk waiting, at the cost of the +6 bonus.

## 4. Minimum strategy bar

**Each boss gets its own unique mechanics, designed with Ernest.** The checklist below draws on Mizuno to describe the minimum strategic depth. It does not give a set of mechanics to reuse. **Each new boss must meet or beat every item, in its own way**, with mechanics that belong to that boss.

- [ ] **A core mechanic to learn.** The fight turns on an idea tied to this boss that the player can understand and get better at using.
- [ ] **A readable tell before big hits.** Every big hit is warned at least one full player turn ahead, clearly enough to read on a phone, with an accurate sign of when it will land.
- [ ] **A reason to pick targets.** Where the player aims matters, and the player can always tell who or what is currently targeted.
- [ ] **A meaningful choice between offense and defense.** The player has to decide how to spend turns, and neither choice is always right.
- [ ] **A punish window the player earns.** Good play opens a limited chance to deal extra damage or gain an advantage.
- [ ] **A defensive answer.** The player can deliberately respond to danger, and timing that response correctly pays off.
- [ ] **Fair pacing.** The player gets chances to recover or regroup, and big threats don't pile up unfairly.
- [ ] **A phase change that changes the fight.** The fight shifts in a clear way and asks the player to adapt, raising the pressure without making the fight unreadable.
- [ ] **Counterplay the partner points out.** The partner draws attention to what the player can do, at the moment it matters.
- [ ] **Story choices that change the fight.** What the player did before the fight, or chooses in the story, has a noticeable effect on it.
- [ ] **Strategy decides the outcome.** A prepared player who uses the strategy can win; an underprepared player, or one who ignores the strategy, should lose or struggle (section 2).

Ernest and the builder go through this checklist on each boss's sheet before the boss is built, and again during playtesting.

Put the approved numbers in a single config object. Write down what persists across phases and retries, and test what happens when two threats overlap.

## 5. Balance procedure

1. **Set the target level.** Choose the party level the player should reach by fighting the area's enemies and doing its available quests before this boss. Check that enough XP and Essence are actually available in that area (see [GAME_BALANCE.md](GAME_BALANCE.md)). Mizuno: party level 2 (90 cumulative XP), and Ernest reached it through bond experience. Record the boss's own level separately.
2. **Size HP.** Measure the damage of the expected deck at the target level, including upgraded cards. Count how many turns it takes to open the boss and how much damage fits in each open window. Set boss HP from the number of cycles the fight should last. Set any separate entity's HP so the intended deck can destroy it before the big move fires. Account for existing story modifiers, such as lost students adding HP.
3. **Size damage.** Compare each move with the player's HP at level 1 and at the target level. Basic attacks create steady pressure. Big attacks should be dangerous enough that taking several of them loses the fight, while a prepared player who counters them survives. Raise damage in Phase 2 without changing the rules.
4. **Playtest at level 1, partial HP.** Play live with real, repeated card inputs. **The player should lose.** Also try a level 1 run using the strategy, and note the result.
5. **Playtest at the intended level, full HP, upgraded cards.** Play live with real inputs and use the intended strategy. **The player should win**, but should not win effortlessly.
6. **Check an unprepared or careless run.** At the intended level, also play once ignoring the tells. Ignoring strategy should be clearly worse.
7. **Run the checks:** the boss's rules check and progress check (section 10), plus performance. Rules checks cover exact damage, thresholds, counters, early and last-second breaks, Guard behavior, recovery, turn collisions, Phase 2 and a Phase 1 kill.
8. **Adjust and report.** Change one or two numbers at a time, record why, and get Ernest's approval for the final numbers. Then let Ernest play it.

## 6. Presentation

### 6.1 Approved polish (Mizuno, v6.7.54)

| Effect | Mizuno implementation |
|---|---|
| Punish impact | 100 ms hit-stop and screen shake |
| Guard Break impact | 110 ms hit-stop and screen shake |
| Breaking the Crack | Big shake and 90 ms hit-stop |
| Final blow | Slow motion at 0.35× speed for 700 ms, plus a white flash that peaks at 0.62 opacity and lasts about 0.7 s (`mizFinalBlowFx`) |
| Punish number | **36 px**, gold-orange **`#ffb02e`** (normal damage numbers are 24 px). Show one total number, with no extra "PUNISH +6" float. |
| Phase 2 atmosphere | Lamps flicker into a deep purple blackout, books and pages lift, crimson-violet veins and arcs appear. The room stays darker, and the reformed Crack is larger (1.32×). |
| Hit tint | Capped at about **25%**, so the character never turns into a blank white silhouette. `#mizSprite.hit` uses brightness 1.45 for 180 ms. |

- **No grayscale** during the fight, except the existing KO cinematic.
- Respect the player's low-flash and screen-shake settings.
- Keep banners, tells, turn labels and chips from overlapping or truncating at 390×844. Hide the target indicator on KO.
- Close-ups follow the face rule in [PEOPLE_STANDARD.md](PEOPLE_STANDARD.md): before the hit, the worried face at the bruise level before damage; on the contact flash, the hurt face at the bruise level after damage. A full-health enemy shows the clean worried face.
- Every attack that hits the player's fighter uses `bossHeroHurt()`, and the player's fighter must stay visible (`ch1_subboss_fighter_visible_check.py`).
- Keep effects finite and remove them when the battle ends. Check performance after adding visual layers.

### 6.2 Target indicator: boss profile / nameplate chips

In live v6.7.54, Mizuno only has a faint ring at his feet and targeting on the sprites.

**Pending release (prepared for v6.7.55, branch `gg/release-v6.7.55`):** Mizuno gets the standard foe profile chips, like other multi-enemy fights. They sit at the top right. The current target has a gold highlight and a **TAP** tag on its chip, and a gold glow on the targeted sprite or Crack in the scene. Tapping a chip switches the target.

**Pending Ernest's approval:** a boss-tier look for Mizuno only, which he will see as a still and a clip before deciding whether it goes into the next update:

- A dark, angled plate with a thin edge in the boss's color (purple for Mizuno).
- A slim HP bar in place of the plain HP text.
- Gold corner brackets with a soft pulse around the current target, replacing the **TAP** tag.
- A small flicker in the boss's color when the chips swap between forms.
- **The same footprint** as the standard chips. They must not be bigger or take up more space. The prepared Mizuno chips are 124×54 px, or 104×48 px on small or landscape screens.

Only if Ernest approves it, and only when he reaches each later boss, may later bosses use this look.

Chips follow the boss's forms:

| Boss state | Chips |
|---|---|
| Monster form with the separate entity up | One chip for the monster boss and one for the separate entity |
| Kneeling after the entity breaks | One human chip for the boss |
| Entity reforms or Phase 2 starts | Back to the monster boss and entity chips |
| KO | Target indicator cleared |

## 7. Partner callouts

Aoi's callouts teach the player when to act. They are **voiced and unskippable**; nothing stops them, and taps don't cut them. Each plays **the first time per fight only**, and can play again in a new fight. Volume is battle volume, **about 0.55–0.60**, with **no BGM ducking**. **Ernest approves the wording** before recording.

Mizuno's callouts use gain **0.58**. Ernest picked take 2 for all three.

| # | File | Line | Trigger |
|---|---|---|---|
| 1 | `voice_pack/ch1/aoi/aoi_miz_callout_1.mp3` | Kazan, it's about to go off. Break it, now! | First **SILENCE IN THE STACKS — NEXT TURN!** |
| 2 | `voice_pack/ch1/aoi/aoi_miz_callout_2.mp3` | He's winding up. Guard, Kazan! | First **SLAM NEXT TURN!** |
| 3 | `voice_pack/ch1/aoi/aoi_miz_callout_3.mp3` | He's open. Hit him! | First last-second Crack break (Punish) |

Aoi is loud and authoritative when calling urgently. Don't change existing dialogue or script lines without checking with Ernest, because those lines get voiced.

## 8. Audio and voice rules

Read with [AUDIO_STANDARD.md](AUDIO_STANDARD.md) and `voice_pack/battle_v2/WIRING_NOTES.md`. Where those older wiring notes conflict with the rules here, use these rules.

- A boss's **hurt voice** plays only when the boss's own body is hit. The boss's **attack grunt** plays only on the boss's own moves. A form that doesn't attack gets no attack grunt (Mizuno doesn't attack in human form).
- **Separate entities** never trigger boss voices. They get their own monster sounds, **a different one for each beast**. Mizuno's Spirit Crack uses `miz_crack_hit1`, `miz_crack_hit2` and `miz_crack_shatter`.
- **Change a boss's sounds only when Ernest reaches that boss.** Mai, Kurata, Bandō and Gōki sound work waits until then.
- **Hurt sounds** are medium length, about **0.5–1 s**, and acute. Never breathy or moaning. Defeat lines sound hurt, beaten and winded.
- **Remove replaced stock sounds** from the game files, not just from playback. Delete unused voices too, after confirming nothing else uses them. Keep old sounds that other characters or later bosses still use until those are replaced.
- **Everything goes through `window.AUDIO`.**
- Files are mastered at **−1 dBFS**. Set playback level with the bus or gain. Voice endings get about 210 ms of decay plus a 50 ms fade.
- **Never time-stretch or pitch-shift**, except **Mizuno's monster filter**. Mizuno's monster-form attack grunts use that filter, deeper on the stronger Phase 2 attacks (`mizuno_monster_light`, `mizuno_monster_strong`).
- Battle volumes: kiai and hurt about **0.45**; battle start, special, taunt, callout and victory about **0.55–0.60**. **No BGM ducking in battle.** Story voices are 0.74, with BGM ducked to about 0.70.
- Battle taps never cut battle voices, except the victory voice.
- Prefer directed text-to-speech. For a new character, ask Ernest who they should sound like, make one audition, and wait for his pick.

### Saved boss voices

Use the boss's **real saved ElevenLabs voice for every line**: story, intro, taunts, grunts and defeat lines for both Ryo and Aoi. **No stand-in voices.**

| Boss | ElevenLabs voice ID |
|---|---|
| Mizuno | `PSormmknL8D1u39uN8sl` |
| Mai | `VI8pbWreP8kE5YJz7UVt` |
| Kurata (v2) | `Pf7Xfh20K16H2RkHogpk` |
| Bandō | `CLJdBQwsorznamligcSR` |
| Gōki | `q2T0duo05T7XAEcp1rZ4` |

**Pending (v6.7.55):** in live v6.7.54, some of Mizuno's battle lines still use the stand-in voice from the Dec 26 battle voice pack: his defeat lines, the taunts "Quiet." and "Overdue.", and old grunts. Ernest asked for those lines in Mizuno's real voice and for unused voices to be deleted. Check each later boss for stand-in lines when Ernest reaches that boss.

### KO defeat line and hero comeback

- **Sub-bosses and bosses: always 100%.** The boss's defeat line plays first, then the matching hero comeback. No chance roll and no cooldown.
- **Regular enemies: 30%.** When it triggers, both the enemy defeat line and the matching hero comeback play.
- This is the **only** win-voice system. **Pending (v6.7.55):** live v6.7.54 still has the old separate 40% random victory-line system, and its wiring notes still list 20% for regular enemies. Ernest ordered the old 40% system deleted and set regular enemies to 30%. Don't bring back a second win-voice system.

## 9. Scene rules

- **Effects and portals stay in their room.** Every boss overworld effect, portal, aura, sigil or prop must declare an explicit `rooms` allowlist in `BOSS_P1_ACT` and must not spawn anywhere else. Clear them on **every room change**: `intClear()` calls `bossPhase1CleanWorld()`, which sweeps `#world` (outdoor and indoor) and cancels pending timers. Also clear them when the battle starts.
  - Current allowlists: Mizuno `dl_archive`, Mai `am_stage`, Kurata `cf_dining`, Bandō `sf_track`, Gōki `gy_arena`.
- **Doors.** Normal doorway entries hold the black screen until the room is drawn and the party is at its normal spots, then fade in. **During a scripted scene, the scene decides where everyone stands.** Set `W.sceneDoor = 1` before the fade; the door code must not move Ryo, Aoi or anyone else back to normal entry spots. Place everyone and start scripted movement **under the black**, so they are already in place and walking when it fades in. Clear `W.sceneDoor` when the scene ends (SCENE_STANDARD S17).
- **Presence follows the story.** A character must not appear in a room before the story brings them there.
- **Knocked-out faces (Ernest, Dec 31, 2026).** The painted extremely hurt face, with separate bruise marks, a bloody nose and closed purple-tinted eyelids, is for **card-battle knockdowns only**. Overworld lying sprites use the plain original lying art. `tools/scene_check/bully_lie_split_check.py` enforces this. PEOPLE_STANDARD.md notes that Mizuno's already approved post-fight story art is kept as approved.
- **Dead characters never appear alive afterward.** No sprite, line or talk prompt. Record each death or abduction and its story flag in `docs/STORY_BIBLE.md` ("Death / taken list"); `tools/people_check/life_state_check.py` checks it.
- The post-fight scene must tell the player where to go next and match the quest tracker. Hide a boss's name in UI text until the player meets him, where that is the existing rule; Mizuno's earlier dialogue that names him stays.
- Nothing is skippable on a new game. Tap-to-skip works only in New Game+.

## 10. Release checklist for a boss

- [ ] Ernest approved the design, numbers, dialogue and callout wording before the build. Nothing extra was added.
- [ ] **Rules check:** write or extend a check like `tools/scene_check/mizuno_phase2_rules_check.py`. Cover damage per phase, tells, counters, Punish timing, Guard Break, Recovery, turn order, phase threshold, no HP floor and a Phase 1 kill.
- [ ] **Progress check:** write or extend a check like `tools/scene_check/mizuno_progress_check.py`, which enters the fight and plays through a full cycle with real taps without setting boss or shield HP. Include the post-fight scene and quest progress (Mizuno also has `tools/scene_check/mizuno_gouki_pa_check.py`).
- [ ] **Callouts check:** write or extend a check like `tools/scene_check/aoi_mizuno_callout_check.py`: correct trigger, once per fight, gain 0.55–0.60, not cut by taps, no ducking.
- [ ] **Scene leak:** extend `tools/scene_check/boss_p1_scene_leak_check.py` to the boss's room, and confirm effects are gone after leaving it.
- [ ] **KO grounded:** extend `tools/scene_check/ko_grounded_check.py` so the boss's knockdown lies flat on the floor.
- [ ] Other relevant checks: target chips (for Mizuno, pending `tools/scene_check/mizuno_target_chip_check.py` on `gg/release-v6.7.55`), `tools/scene_check/scene_door_rule_check.py`, `tools/scene_check/bully_lie_split_check.py`, `tools/people_check/life_state_check.py`, `tools/zhi_check/zhi_closeup_check.py`, `tools/scene_check/ch1_subboss_fighter_visible_check.py`, and audio checks (`audio_hygiene.py`, `audio_regression.py`, `mix_spec_check.py`).
- [ ] Register new checks in `tools/pagesite/release_gate.py`. Note: on v6.7.54, `aoi_mizuno_callout_check.py` is not listed by name in the release gate, so run it directly for Mizuno or register it.
- [ ] **Performance:** run `tools/perf_check/perf_baseline_check.py`. FPS must stay **at or above the v6.7.52 baseline**: outdoor 58.48, Library 59.97, Nurse's Office 59.80. If the box is under load, compare back-to-back against the live build under the same load and report both. Don't lower the baseline.
- [ ] Balance playtests from section 5 are done with real inputs.
- [ ] Voices: every boss line uses the saved voice ID; replaced and unused sounds are deleted; all audio goes through `window.AUDIO`.
- [ ] **Proof clips at 1× with audio**, at phone size (390×844). Cover the intro, both big moves and their tells, an early break, a last-second Punish, Guard Break, Recovery, Phase 2, target switching, the final blow and the post-fight handoff.
- [ ] **Watch every clip at 1× with sound before sending it** to Ernest. Inspect stills as well.
- [ ] **Never show Ernest pixel-diff images.** Use normal screenshots or side-by-side shots of the actual game.
- [ ] Run audio Host-Seam checks and the iOS `visibilitychange` AudioContext recovery simulation when the change affects audio.
- [ ] Normal release: full release gate, including the 14 town building checks. On a recheck, **rerun only failed checks or checks whose code changed** since they passed. Don't repeat passing checks at publish time.
- [ ] Put finished work on the release branch and hold it until Ernest says to publish. Bump the title-screen version on release, and call it live only after `release.sh` or `verify_live.sh` ends with `LIVE:`. Record the result in `HANDOFF.md` and update this document.

## 11. Per-boss sheet template

Copy this sheet for each boss. Leave unknown fields blank or mark them pending.

```markdown
### <Boss name> — <area>

- Fight ID:
- Chapter / order:
- Room allowlist (BOSS_P1_ACT):
- Design approval (Ernest, date): pending
- Boss HP / boss level:
- Intended player level / expected card upgrades:
- Entry modifiers (story, rescues, lost students):
- Saved voice ID:
- Boss color / forms:

#### This boss's unique mechanics
- What makes this fight different from every other boss:
- What the fight teaches:
- Main moves and their damage in each phase:

#### Minimum strategy bar (section 4)
For each item, describe this boss's own mechanic and how it meets or beats the bar.

| Minimum strategy bar | How this boss meets or beats it, with its own mechanic | Approved |
|---|---|---|
| A core mechanic to learn | | pending |
| A readable tell before big hits | | pending |
| A reason to pick targets | | pending |
| A meaningful choice between offense and defense | | pending |
| A punish window the player earns | | pending |
| A defensive answer | | pending |
| Fair pacing | | pending |
| A phase change that changes the fight | | pending |
| Counterplay the partner points out | | pending |
| Story choices that change the fight | | pending |
| Strategy decides the outcome | | pending |

#### Moves
| Move | Trigger / timing | Tell and counter | Damage per phase | Counter |
|---|---|---|---|---|
| | | | | |

#### Rules to record
- Exact values for this boss's unique mechanics:
- What triggers each phase change, and its banner:
- What happens if the boss is defeated before a phase change:
- Turn priority; what persists across phases and retries:

#### Presentation
- Chips in each form / default target:
- Phase 2 atmosphere:
- Music:

#### Voices and audio
| Line or sound | Exact wording / description | Trigger | Voice ID or file | Approved |
|---|---|---|---|---|
| Partner callout | | | | pending |
| Boss hurt / attack | | | | |
| Defeat line vs Ryo + comeback | | | | |
| Defeat line vs Aoi + comeback | | | | |

#### Scenes
- Pre-fight scene:
- Post-fight scene and next destination:
- Life state after the fight:

#### Balance and release
- Level 1, partial HP playtest (should lose):
- Intended level playtest (should win with strategy):
- Checks written or extended:
- Performance results:
- Proof clips watched and sent:
- Released in:
```

### Mai: to be designed with Ernest

- **Boss:** Kurosawa Mai (`mb_art`)
- **Area:** Art & Music Wing (current overworld effect room: `am_stage`)
- **Order:** next boss after Mizuno
- **Saved voice ID:** `VI8pbWreP8kE5YJz7UVt`

Status: **pending**. Fill in a new sheet from the template with Ernest when he starts on Mai. No new mechanics, numbers, dialogue or audio have been proposed here. Her existing fight stays as it is until then.
