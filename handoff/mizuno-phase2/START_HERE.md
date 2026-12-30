# Mizuno: install Phase 2 and telegraphed big attacks

**Job for Gwent Game. Ernest asked for this on Dec 30, 2026.** Mizuno's Library fight only (`mb_lib`). Do not change Mai, Kurata, Bandō, Gōki, or the separate joined-fight Mizuno `mb_lib_j`.

This branch is reference material only. Bot 2 changed nothing in the game. Implement on your own branch starting from the latest `main`, so this doesn't collide with your current work. Merge only the game changes; this handoff folder doesn't need to ship.

**Priority of rules:** Ernest's later decisions override the Dec 26 draft. Anything marked **Recommendation** or **Open choice** was not approved as such; confirm those points with Ernest.

## 1. Reference files

| File | What it shows |
|---|---|
| `preview/mizuno_specials_reel.mp4` | 1× reel, 11.4 s: Silence in the Stacks → Red Mark → Detention Slam. Ernest liked these animations on Dec 26. |
| `proofs/proof_01_silence_orbit_and_slam.png`, `proofs/proof_02_red_mark_slash.png`, `proofs/proof_03_detention_slam.png` | Proof stills for the three attacks. |
| `preview/mizuno_phase2_transition.mp4`, `proofs/proof_phase2_end.png` | 5.0 s Phase 2 transition. Ernest praised Mizuno's Phase 1 and Phase 2 look. The backup copy of this video is identical. |
| `later/mizuno_spirit_transform_5ft11.mp4`, `later/keys_strip.png` | Later kneel / wrap-back preview at the locked 5'11" scale, with back-facing Ryo. Ernest locked this scale in on Dec 26. The crack-break and kneel already exist in game; this is only a scale and continuity reference. |

**The impact close-ups are not in any preview.** Ernest asked after seeing the specials reel for the camera to push into a close-up of Ryo and for more screen shake when Silence in the Stacks and Detention Slam land. Bot 2 proposed a 2-frame hit-stop as well, and Ernest then approved adding a 1-frame white/violet impact flash with faint radial speed lines, plus Ryo's hurt recoil, a brief knockback and a wood-dust burst (a deep bass thud was also suggested). An updated reel was promised, but I found no delivered or saved version of it. Treat these impact effects as requirements to build and show Ernest in the new 1× clips.

There is **no preview art for Expulsion Order**.

### Rerendering the previews
Requires Python 3, Pillow, NumPy and SciPy. Paths are relative, and small subsets of the preview fonts are included.

```sh
cd handoff/mizuno-phase2/preview
python3 work/specials/render_specials.py   # specials keyframes and contact sheet
python3 work/specials/render_all.py        # all specials frames
python3 work/transform/render_phase2.py keys 1.0 4.5   # Phase 2 keyframes at the given times
python3 work/transform/render_phase2.py all             # all Phase 2 frames
python3 work/later_scale/render_transform.py
```

The effects are drawn in `preview/work/specials/common.py`, `preview/work/specials/render_specials.py`, `preview/work/transform/common_t.py` and `preview/work/transform/render_phase2.py`. Source art sits directly in `preview/`. These are offline mockups: port the effects into the live battle, anchored to the live sprites. Don't replace the live stage with the preview images. The original specials and Phase 2 mockups use an earlier Ryo sprite and Mizuno scale; use the **current live** sprite sizes and positions. Don't copy the mockups' title labels onto the game stage.

## 2. Why this is missing, and what is live now

**Root cause:** Bot 2's Dec 27 brief for wiring the live fight left out the telegraphed specials and reduced Phase 2 to a short surge/banner. Bot 2 didn't tell Ernest. v6.7.42 (Dec 28) then promised a telegraphed big move but shipped `mizHeavySurge`.

Checked against `main` at `8de7e7242dad2da0651f4eaf6a4f709f83413eed` (v6.7.52). Line numbers below are in `index.html` at that commit; recheck them on your branch.

- `MZB`, line 12731; state initialized in `mizInit()`, 12778–12783. `mizIsOn()`, 12740, limits this fight to `mb_lib`. The whole Mizuno block is 12730–13132, with styles at 2447–2533.
- Enemy turn dispatch, **16959**: each turn with the Crack up increments `MZB.turns`; every third turn calls `mizHeavySurge()`, otherwise `mizCorruptedBlast()`. Stunned turns are skipped at 16958.
- `mizHeavySurge()`, **12958–13020**: 5 damage (7 in Phase 2), using the same `miz-beam` / `miz-orb` visuals as the chip attack (12981–12984). Replace this with the designed cycle.
- `mizCorruptedBlast()`, **13021–13088**: chip is already **2 in Phase 1 / 3 in Phase 2** (13051), reduced by Guard. Keep it and keep Guard fully blocking it.
- `mizReformCrack()`, **12939–12957**, resets `MZB.turns = 0` (12946). Since the Crack usually breaks in 2–3 turns, any cycle reset on reform would make later skills rare or impossible.
- `mizPhase2()`, **13089–13122**: shows the `CORRUPTED SPIRIT` banner for 620 + 820 ms (about 1.4 s), reforms the Crack and resets the turn counter. It has none of the approved blackout effects.
- Phase trigger, **16756**: Phase 2 starts when HP is **≤ 34 and > 0**. There is **no HP floor**: line **16755** ends the match first if the battle is over, so a killing blow from above 34 HP skips Phase 2.
- Player cards enter through `doPlay()`, **16657**; the immune branch is **16661**. It sends attacks to `mizHitCrack()` (**12885**) or `mizHitImmune()` (**12863**).
- **Combo check needed:** a Double or Triple played from the hand calls `doPlay(0, { u, combo: [...] })` (16013). The two Mizuno handlers above call `mizSpendPlayerCard()` (**12841–12862**), which spends only `mv.u`, and neither handler reads `mv.combo`. Verify with real taps, and make the counter path consume every combo card and pay the normal combo cost, while Mizuno still takes 0 damage.

### HP
**Actual base max HP is 68.** `CARD_DATA` at 7501 sets `mb_lib.hp` to 68; the init event at 12818 logs 68 HP and a 12 HP Crack; `tools/scene_check/mizuno_progress_check.py` also expects 68. Another Dec 27 note mentioned Mizuno as 56; that doesn't match the current code.

Preserve the existing modifiers too:
- Enemy strength setting (`foeMul()` / `foeStrength()`, 12437–12438): ×0.8 gives 54 HP, ×1.2 gives 82 HP.
- Lost students add 5 HP each through `hushBossFeed()` / `libMzHp()` (37046, 37115, 37121–37122). At 2 or more lost students, Mizuno also gets an existing opening free move.
- The separate `mb_lib_j` has 34 HP and is out of scope.

Keep live HP, the 12 HP Crack, the +6 punish bonus while kneeling (16663), and the current pacing. Ernest accepted about **2–3 minutes** on Dec 27. The Dec 26 draft's flat damage mitigation, 45 + 55 HP, lower chip damage and 20–24 rounds are obsolete. The new attacks are stronger than the current 5/7-damage Surge, so measure a full fight and report fight time and difficulty; don't silently change HP or damage.

## 3. Fight rules to keep

- Mizuno is **fully immune** while the Spirit Crack is up. This replaced the original flat mitigation.
- Breaking the Crack drops him to his knees for **2 vulnerable turns**. He skips his attacks, then snaps back to Corrupted Spirit and reforms the Crack.
- He always uses the **Corrupted Spirit** sprite (including its existing blast pose), except when kneeling. Keep the current sprite scale.
- **No regular deck attacks.** Every active turn uses the Corrupted Spirit moveset. Keep the minimal deck stub if the engine or Codex needs it.
- Normal chip: **2 damage in Phase 1, 3 in Phase 2**. Guard blocks it completely.

## 4. Approved skills (Dec 26)

Mizuno deals light chip on most turns. The real danger is three telegraphed skills in a **fixed, learnable order**. Show each one ahead of time as **IN 2 TURNS**, then **NEXT TURN!**, and name the counter. Give the player those two turns to respond, including the turn immediately before the attack.

Using a Double or a special on the Crack must consume it **without** cancelling Silence in the Stacks. The player pays for wasting it early. Timing the Crack break to cancel **Expulsion Order** is the intended exception.

| Skill | Phase | Damage | Counter | Visual |
|---|---|---|---|---|
| **Silence in the Stacks** | 1 and 2 | 8 | Hit **Mizuno** with a Double or Triple | Torn book pages orbit his aura, then slam into a dark-violet gravity ring around Ryo. |
| **Red Marks** | 1 and 2 | No separate damage | Reach 3/3 → Detention Slam next turn | Diagonal purple-crimson check-mark slash across Ryo. |
| **Detention Slam** | 1 and 2 | 8 | **Guard** on that turn blocks it to **0** and resets marks to 0/3 | Overhead spectral **留置 DETENTION** stamp, then shockwave rings. |
| **Expulsion Order** | 2 only | 10 | **Shatter the Crack** or land a **Triple on Mizuno** before the countdown ends | Drawn from the Crack. **No preview art exists.** |

A Double or Triple aimed at Mizuno **must still register as a counter while he is immune**. He takes no damage, and the attack is cancelled. Use a visible cancel cue in the existing battle log / floating text. Only counters played after a skill has been telegraphed should cancel it (**Recommendation** for the exact window).

Red Marks add +1 on each marked turn: 1/3, 2/3, 3/3.

### Impact close-ups
When **Silence in the Stacks** or **Detention Slam** lands and damages Ryo:
1. Punch the camera into a close-up on Ryo at the moment of impact.
2. Hold a 2-frame hit-stop with the 1-frame white/violet flash and faint radial speed lines.
3. Show Ryo's hurt recoil and short knockback with a wood-dust burst, and shake harder than a normal hit.
4. Return the camera to the normal board.

This zoom is temporary. Don't enlarge sprites or permanently zoom the stage. Respect the existing reduced-flash and screen-shake settings. Cancelled or fully blocked attacks shouldn't play the damaging close-up (**Recommendation**).

**Expulsion Order visual (suggestion only):** the Crack and its crimson-violet veins brighten and pull floating books and torn pages down into it; Mizuno draws a crimson-violet column up from the Crack; the veins then erupt toward Ryo and a larger crimson-violet shockwave breaks beneath him. If cancelled by shattering the Crack, the energy collapses back into the broken Crack. Show Ernest a 1× preview before treating this look as final. **Recommendation:** give this 10-damage move the same temporary impact close-up.

**Name collision:** **Expulsion Order** is also Gōki's existing move (`bs_gouki`, 23656, 23658, 24034). **Open choice:** keep Mizuno's approved name or ask Ernest for a distinct one. Don't rename or change Gōki's move.

## 5. Turn cycle

### Phase 1 — 4-turn repeating cycle

| Turn | Mizuno acts | Warning shown to the player afterward |
|---|---|---|
| T1 | Chip + Red Mark **1/3** | SILENCE IN THE STACKS — IN 2 TURNS (Break: Double/Triple) |
| T2 | Mark **2/3**. The old draft said "refresh mitigation"; **Recommendation:** use normal chip here + the mark. | SILENCE IN THE STACKS — NEXT TURN! (Break: Double/Triple) |
| T3 | **Silence in the Stacks**, unless cancelled, + Red Mark **3/3** | DETENTION SLAM — NEXT TURN! (Block: Guard) |
| T4 | **Detention Slam**; Guard reduces it to 0; clear marks | Start the next cycle, then repeat from T1 |

Detention Slam's third-mark warning on its own is only one turn. Show an early warning at 2/3 on T2, for example "Detention Slam in 2 turns (Block: Guard)", alongside or after the Silence warning, using native UI. **Recommendation.**

### Phase 2 — original wording was inconsistent
The Dec 26 draft called Phase 2 a **6-turn cycle**: T1–T4 as above, T5 shows Expulsion Order **IN 2 TURNS**, and T6 shows **NEXT TURN!** and also fires Expulsion Order on that same turn. That gives the player no chance to act on NEXT TURN!.

**Recommended fix: 7-turn Phase 2 cycle.**

| Turn | Mizuno acts | Warning |
|---|---|---|
| T1–T4 | Same as Phase 1, with Phase 2 chip damage | Same as Phase 1 |
| T5 | Mizuno channels the Crack (**Recommendation:** + normal chip, no Red Mark) | EXPULSION ORDER — IN 2 TURNS (Break: Shatter Crack or Triple) |
| T6 | Channel continues (**Recommendation:** + normal chip, no Red Mark) | EXPULSION ORDER — NEXT TURN! (Break: Shatter Crack or Triple) |
| T7 | **Expulsion Order**, 10 damage, unless cancelled | Repeat from T1 |

**Alternative** if Ernest wants to keep exactly 6 turns: on T4, Detention Slam resolves and Mizuno also announces **Expulsion Order — IN 2 TURNS**; T5 shows **NEXT TURN!**; T6 fires Expulsion Order. This is the same two-turn warning, just starting one turn earlier.

### Carrying the cycle across Crack breaks — recommended
The Crack has 12 HP and usually breaks within **2–3 turns**, so every skill must survive across Crack reforms.

- **Pause** the skill cycle, countdown and Red Marks while Mizuno kneels. When the Crack reforms, **resume from the same point**. Don't reset the cycle to zero as the current code does.
- Shattering the Crack **cancels a pending Expulsion Order**. After the kneel, continue with the next step after Expulsion Order, without firing it late.
- For a pending Silence or Detention Slam, preserve the warning. If the Crack breaks on the turn that would have been the attack, the attack waits until the Crack reforms. Keep the warning visible so the player still gets a fair turn to respond; don't let a crack break silently skip or surprise-fire an attack.
- **On entering Phase 2:** clear Red Marks and any pending Phase 1 attack, and start the Phase 2 cycle at T1.
- If a Silence or Expulsion counter cancels the attack, Mizuno deals no other damage on that turn. Keep the scheduled T3 Red Mark so the ledger stays in order.
- If Detention Slam lands unguarded, also reset marks to 0 after it resolves, so the next cycle starts clean.
- Add Red Marks even when Guard blocks the accompanying chip.
- Silence in the Stacks and Expulsion Order keep their written counters. For an ordinary Guard against those two, keep the game's existing Guard damage absorption unless Ernest says otherwise; Guard alone doesn't cancel them.
- Reset all Mizuno cycle state on a new battle or retry.

Confirm these edge cases with Ernest, mainly the Phase 2 length and what breaking the Crack does to a pending Silence or Slam.

## 6. Phase 2 transition (approved Dec 26)

Play once, when Mizuno reaches 34 HP or less:
1. Reading lamps flicker and the Library falls into a **deep purple blackout**.
2. **Books and torn pages lift off the shelves.**
3. **Crimson-violet veins branch from the Crack across the floor toward Ryo.**
4. **Crimson-violet arcs crackle inside Mizuno's aura.**

As now, Mizuno returns to Corrupted Spirit and the Crack reforms. Keep the existing Phase 2 music (`syncBossPhaseMusic()`, 15559).

**Recommendations:**
- Add an **HP floor at 34**, like Gōki's floors at **16753–16754** (160 HP and 85 HP). Apply it **before** the KO check at 16755, and clear `b.over` / `b.winner`. Check combo, signature/cinematic and any other damage paths so none can kill Mizuno in Phase 1. Once Phase 2 has started, he can be defeated normally. With modified max HP, keep the existing fixed threshold of 34 unless a boss could start below it; confirm that this still behaves sensibly on the weaker setting.
- Keep the dark lighting, floating pages, veins and arcs as quieter ambient effects for the rest of Phase 2, so the phase remains readable. If the Crack shatters during Phase 2, fade or pause the veins and restore them when it reforms.
- Remove every Phase 2 layer on victory, defeat, retreat and retry (`mizCleanup()`, 12741). The layers must not block taps on Mizuno, the Crack or cards.
- Keep the full approved transition, since it plays once per fight. If it makes the fight too long, show Ernest the shorter version rather than cutting effects silently.

## 7. Integration requirements

- **Hero hurt:** follow `docs/PEOPLE_STANDARD.md` → "Role: sub-bosses and lieutenants" (around line 90) and `docs/BOT_PLAYBOOK.md` (line 93). Every hit on Ryo, including new attacks, goes through **`bossHeroHurt()`** (index.html 12721; Mizuno currently uses the wrapper `ch1SubbossHeroHurt()`, 12729). Never call `P2_STAND.start('hurt', ...)` directly. Register every new attack in **`tools/scene_check/ch1_subboss_fighter_visible_check.py`** (`STAGES`, `FIGHT_IDS`, `ATTACKS`, `MECHANICS`), which fails if Ryo disappears (RL-23). Keep Ryo visible throughout the close-ups too. In the Detention Slam proof still, the stamp covers Ryo at impact; let the stamp clear promptly so he is seen recoiling.
- **UI:** use the **native battle UI** for countdowns and Red Marks, for example the existing boss telegraph `tellShow()` / `#bsTell` (23827–23833), existing status indicators, `addLog()` and `floatAt()`. Countdowns must remain readable during the player's whole turn; `tellHide()` is called when a card is played (23872), so refresh the display afterward. No custom HUD boxes, highlight boxes or tinted interaction squares.
- **Turn flow:** every attack, cancellation, block, KO and transition must return control to the player or end the match. Mizuno previously froze after Surge (RL-18).
- **Audio:** peaks no higher than **−1 dBFS**. Keep Mizuno's existing monster-filtered voice sounds.
- **Teaching the fight:** review the Turn-0 mechanic exchange in `BOSS_P1_INTRO.mb_lib` (12525–12537) and the Codex entry `mb_lib` (123245). Add or update the existing-style Codex / how-to card as needed to explain the four moves and their counters. Show Ernest old and new wording side by side, and don't rewrite locked story dialogue unnecessarily.
- **Not approved:** an optional **1-card swap/redraw** was floated on Dec 26 and never confirmed. **Do not add it.** Leave any swap mechanics already in the game as they are.

## 8. Verification and delivery

Ernest's standing rule (Dec 30): if anything from the approved design is left out or simplified, tell him.

1. Add an enforcing check, for example `tools/scene_check/mizuno_telegraph_check.py`, and wire it into **`tools/pagesite/release_gate.py`**. Use **real player taps** from entering the Library fight, as `tools/scene_check/mizuno_progress_check.py` does. Inspect the **rendered result** (screenshots, canvas pixels, actual sprite and camera state), not only internal variables. Test:
   - Phase 1 and Phase 2 order, both countdown steps and named counters;
   - each skill landing for 8 / 8 / 10, and each counter working, including Double and Triple against immune Mizuno;
   - a Double used on the Crack not cancelling Silence;
   - Guard blocking Detention Slam to 0 and clearing marks;
   - the cycle continuing across multiple Crack breaks, with every skill actually occurring;
   - Phase 2 rendering its blackout, lifted books and pages, veins and aura arcs;
   - an overkill hit during Phase 1 still triggering Phase 2, and a later Phase 2 hit winning the fight;
   - impact close-ups returning to normal scale;
   - Ryo remaining visible and control returning after every turn;
   - cleanup after the fight.
2. Update `mizuno_progress_check.py` and `ch1_subboss_fighter_visible_check.py`, which currently exercise the old Surge. Keep their immunity, kneel and visibility coverage.
3. Add a new entry to **`docs/REGRESSION_LEDGER.md`** with the symptom, the root cause above, fix commits and the enforcing check, and run `tools/regression_check/ledger_check.py`. Keep RL-18 and RL-23.
4. Run targeted checks first, then one full release gate on the combined change.
5. Send Ernest **reviewed 1× proof clips**: Phase 1 skills landing and being countered; the Phase 2 transition; Expulsion Order landing and being cancelled; and the impact close-ups. Check the clips frame by frame for anything unnatural: jitter, overlap, boxes, floating objects, cut-off bodies or a missing Ryo.
6. Put the Ernest-approved changes and their proof at the top of the PR. Get Ernest's sign-off before publishing.

## 9. Open choices to confirm with Ernest

- Phase 2 cycle: 7 turns (recommended) or 6 turns with Expulsion Order announced on T4.
- HP floor at 34 so Phase 2 can't be skipped (recommended).
- Pausing and carrying the skill cycle, marks and countdowns across Crack breaks (recommended), and the other recommended edge cases in section 5.
- Whether to keep the name **Expulsion Order** even though Gōki has a move with that name.
- Expulsion Order's new visual, and the impact close-ups, which have never been shown as a rendered preview.
