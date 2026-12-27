# Chapter 1 Layered Music Pack v1 — Handoff for Bot 2

Branch: `ref/ch1-layered-music-v1`
Folder: `music_pack/ch1_layered_v1/`
Locked by Ernest Hayles on Dec 26, 2026. All 7 Chapter 1 layered music packs are included.

This branch is a **reference asset branch**. It only adds `music_pack/ch1_layered_v1/`. `index.html` and every other game file are unchanged from `origin/main`. Nothing here is wired into the game yet.

Contents: web-ready audio only (`.mp3`, `.ogg`, `*_runon.mp3`, `*_runon.ogg`) plus each pack's `pack_manifest.json`. There are **no `.wav` files** in this pack.

---

## How to play these loops (applies to all 7 packs)

- Every layer comes in two forms:
  - **Plain loop** (`<name>.mp3` / `<name>.ogg`): the loop body only. Use it only if you decode to an `AudioBuffer` and loop the buffer sample-exactly (`loopStart = 0`, `loopEnd = loop_duration_s`).
  - **Run-on loop** (`<name>_runon.mp3` / `<name>_runon.ogg`): **recommended for MP3/OGG playback.** Layout is **3.000 s circular preroll** (a copy of the loop's end) + the loop + **3.000 s run-on** (a copy of the loop's start). The preroll/run-on absorbs MP3/OGG encoder padding so the wrap is seamless.
- For run-on files, on the `AudioBufferSourceNode` (or element):
  - `loop = true`
  - `loopStart = 3.0`
  - `loopEnd = 3.0 + loop_duration_s`
  - Start playback at `offset = 3.0` (the loop body start).
- **Layers inside one pack share one clock.** Decode every layer of a pack, start them all at the same `AudioContext` time with the same offset, and change **only gain** to move between layers/phases. Never restart or swap a layer when the state changes, or the layers drift out of beat.
- Crossfades between layers/phases should be beat-synced (about 2 beats, as in the previews) using equal-power or smoothstep gain ramps.
- All files are 44.1 kHz stereo. MP3 bitrates differ by pack (160k or 320k); that does not affect timing.

### Summary

| Pack | Folder | Layers | BPM | Bars | loop_duration_s | loopStart | loopEnd (run-on) |
|---|---|---|---|---|---|---|---|
| Act 1 | `act1/` | 3 | 150 | 64 | 102.4 | 3.0 | 105.4 |
| Act 2 | `act2/` | 3 | 152 | 68 | 107.368435 | 3.0 | 110.368435 |
| Mizuno Sho | `boss_mizuno/` | 2 phases | 148 | 56 | 90.810816 | 3.0 | 93.810816 |
| Kurosawa Mai | `boss_mai/` | 2 phases | 126 | 48 | 91.428571 | 3.0 | 94.428571 |
| Kurata Tetsu | `boss_kurata/` | 2 phases | 120 | 48 | 96.0 | 3.0 | 99.0 |
| Bandō Rikiya | `boss_bando/` | 2 phases | 123.96 | 48 | 92.933197 | 3.0 | 95.933197 |
| Gōki Daimon | `boss_gouki/` | 3 phases | 131 | 57 | 104.427483 | 3.0 | 107.427483 |

`preroll_s = 3.0` for every pack.

---

## 1. Act 1 — `music_pack/ch1_layered_v1/act1/`

Chapter 1 overworld music: **Safe Room / quiet → Explore Danger → Battle Heroic**.

- Covers the **Chapter 1 Overworld** and **all 4 sub-boss bases** (Library, Art & Music, Cafeteria, Field) while exploring, until the endgame shift (see Act 2).
- Source pack: `act1_eerie_v2`.

| Layer | Role | Files |
|---|---|---|
| Safe Room / quiet | Quiet safe areas (Safe Room, Nurse's Office) | `ch1_act1_safe_quiet.mp3`, `ch1_act1_safe_quiet.ogg`, `ch1_act1_safe_quiet_runon.mp3`, `ch1_act1_safe_quiet_runon.ogg` |
| Explore Danger | Overworld and base exploration | `ch1_act1_explore_danger.mp3`, `ch1_act1_explore_danger.ogg`, `ch1_act1_explore_danger_runon.mp3`, `ch1_act1_explore_danger_runon.ogg` |
| Battle Heroic | Battles, **full intensity from bar 1** | `ch1_act1_battle_hero.mp3`, `ch1_act1_battle_hero.ogg`, `ch1_act1_battle_hero_runon.mp3`, `ch1_act1_battle_hero_runon.ogg` |

- BPM **150**, **64 bars**, `loop_duration_s = 102.4`, `loop_samples = 4515840`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 105.4`
- Gameplay: crossfade by gain between the three layers on the shared clock as the player moves between safe rooms, exploration, and battles.

## 2. Act 2 — `music_pack/ch1_layered_v1/act2/`

**Endgame shift**: once **Bandō falls** and **Gōki's Gym unlocks**, switch the overworld/base music from Act 1 to Act 2. Same 3-layer structure: Safe Room / quiet → Explore Danger → Battle Heroic.

- Source pack: `act1_2m`. The filenames keep their original `ch1_act1_` prefix; in this folder they are the **Act 2** layers.

| Layer | Role | Files |
|---|---|---|
| Safe Room / quiet | Quiet safe areas | `ch1_act1_safe_quiet.mp3`, `ch1_act1_safe_quiet.ogg`, `ch1_act1_safe_quiet_runon.mp3`, `ch1_act1_safe_quiet_runon.ogg` |
| Explore Danger | Endgame exploration | `ch1_act1_explore_danger.mp3`, `ch1_act1_explore_danger.ogg`, `ch1_act1_explore_danger_runon.mp3`, `ch1_act1_explore_danger_runon.ogg` |
| Battle Heroic | Battles, full intensity from bar 1 | `ch1_act1_battle_hero.mp3`, `ch1_act1_battle_hero.ogg`, `ch1_act1_battle_hero_runon.mp3`, `ch1_act1_battle_hero_runon.ogg` |

- BPM **152**, **68 bars**, `loop_duration_s = 107.368435`, `loop_samples = 4734948`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 110.368435`

## 3. Mizuno Sho — Library Sub-Boss — `music_pack/ch1_layered_v1/boss_mizuno/`

2 phases (Take 2).

| Phase | Role | Files |
|---|---|---|
| Phase 1 | 100%–51% HP | `mizuno_phase1.mp3`, `mizuno_phase1.ogg`, `mizuno_phase1_runon.mp3`, `mizuno_phase1_runon.ogg` |
| Phase 2 | ≤50% HP (mask-off) | `mizuno_phase2.mp3`, `mizuno_phase2.ogg`, `mizuno_phase2_runon.mp3`, `mizuno_phase2_runon.ogg` |

- BPM **148**, **56 bars**, `loop_duration_s = 90.810816`, `loop_samples = 4004757`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 93.810816`
- Gameplay: Phase 1 at 100%–51% HP → beat-synced crossfade to Phase 2 at ≤50% HP.
- Note: the run-on MP3s decode 2 samples longer than the run-on OGGs (4,269,359 vs 4,269,357). This is encoder padding inside the 3 s run-on tail; the explicit `loopEnd` keeps the loop correct.

## 4. Kurosawa Mai — Art & Music Sub-Boss — `music_pack/ch1_layered_v1/boss_mai/`

2 phases (Take 2).

| Phase | Role | Files |
|---|---|---|
| Phase 1 | 100%–51% HP | `mai_phase1.mp3`, `mai_phase1.ogg`, `mai_phase1_runon.mp3`, `mai_phase1_runon.ogg` |
| Phase 2 | ≤50% HP (mask-off) | `mai_phase2.mp3`, `mai_phase2.ogg`, `mai_phase2_runon.mp3`, `mai_phase2_runon.ogg` |

- BPM **126**, **48 bars**, `loop_duration_s = 91.428571`, `loop_samples = 4032000`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 94.428571`
- Gameplay: Phase 1 at 100%–51% HP → beat-synced crossfade to Phase 2 at ≤50% HP.

## 5. Kurata Tetsu — Cafeteria Sub-Boss — `music_pack/ch1_layered_v1/boss_kurata/`

2 phases (**Take 4**, with the **fixed dip-free Phase 1**).

| Phase | Role | Files |
|---|---|---|
| Phase 1 | 100%–51% HP | `kurata_phase1.mp3`, `kurata_phase1.ogg`, `kurata_phase1_runon.mp3`, `kurata_phase1_runon.ogg` |
| Phase 2 | ≤50% HP (mask-off) | `kurata_phase2.mp3`, `kurata_phase2.ogg`, `kurata_phase2_runon.mp3`, `kurata_phase2_runon.ogg` |

- BPM **120**, **48 bars**, `loop_duration_s = 96.0`, `loop_samples = 4233600`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 99.0`
- Fixed Phase 1 = other + piano + guitar + bass stems, **only drums removed**, scaled by the same gain as Phase 2. This removes the volume dips (around 5.5 s and 21.5 s) that the earlier Phase 1 had. 0 clipped samples.
- Gameplay: Phase 1 at 100%–51% HP → beat-synced crossfade to Phase 2 at ≤50% HP.

## 6. Bandō Rikiya — Field Sub-Boss — `music_pack/ch1_layered_v1/boss_bando/`

2 phases (reassigned from **Kurata Take 5**, with Phase 1 leveled so it loops evenly).

| Phase | Role | Files |
|---|---|---|
| Phase 1 | 100%–51% HP | `bando_phase1.mp3`, `bando_phase1.ogg`, `bando_phase1_runon.mp3`, `bando_phase1_runon.ogg` |
| Phase 2 | ≤50% HP (mask-off) | `bando_phase2.mp3`, `bando_phase2.ogg`, `bando_phase2_runon.mp3`, `bando_phase2_runon.ogg` |

- BPM **123.96**, **48 bars**, `loop_duration_s = 92.933197`, `loop_samples = 4098354`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 95.933197`
- Gameplay: Phase 1 at 100%–51% HP → beat-synced crossfade to Phase 2 at ≤50% HP.

## 7. Gōki Daimon — Chapter 1 Final Boss — `music_pack/ch1_layered_v1/boss_gouki/`

3 phases (Take 1), 131 BPM A minor, "We On Go"-style (BIA) superhero-justice anthem.

| Phase | Role | Files |
|---|---|---|
| Phase 1 | 100%–67% HP | `gouki_phase1.mp3`, `gouki_phase1.ogg`, `gouki_phase1_runon.mp3`, `gouki_phase1_runon.ogg` |
| Phase 2 | 66%–34% HP | `gouki_phase2.mp3`, `gouki_phase2.ogg`, `gouki_phase2_runon.mp3`, `gouki_phase2_runon.ogg` |
| Phase 3 | ≤33% HP | `gouki_phase3.mp3`, `gouki_phase3.ogg`, `gouki_phase3_runon.mp3`, `gouki_phase3_runon.ogg` |

- BPM **131**, **57 bars**, `loop_duration_s = 104.427483`, `loop_samples = 4605252`, `preroll_s = 3.0`
- Run-on: `loopStart = 3.0`, `loopEnd = 107.427483`
- Gameplay: Phase 1 (100%–67% HP) → Phase 2 (66%–34% HP) → Phase 3 (≤33% HP), beat-synced crossfades on the shared clock.
- **Double Attack finale (<30 s):** when Gōki gets back up and knocks Ryo down, then Ryo & Aoi finish him together with the Double Attack, **do NOT switch to a separate song**. Briefly duck/cut the music to near-silence for a beat of tension when he gets back up, then **slam Phase 3 back in at full volume** the instant the Double Attack locks in.

### Known source note for Gōki (for awareness, not a wiring change)

The generated source has a short breakdown: around loop time **14.8–16.3 s** the phone-band level drops for about 1.5 s in Phases 2 and 3, and Phase 1's melodic bed is very quiet for about 7 s around loop **9.5–16.5 s**. Ernest heard the preview (which flagged a ~1.5 s pause around 1:20–1:26 of the preview) and saved this take for Gōki. Ship it as-is unless Ernest asks for a change.

---

## Audio mixing spec (reminder)

- Music files are mastered to **-1 dBFS peak** on disk; mix by bus at playback.
- **Battle voices never duck battle BGM**: kiai / hurt ≈ **0.45**, start / special / taunt / victory ≈ **0.55–0.60** (equal to or slightly under the BGM, like FFVII Remake).
- **Story / narrator voices** sit at **0.85–0.95** with gentle BGM ducking, `duckK(0.70, 0.12)`.
- Mood barks sit at 0.70–0.80 with light or no ducking.
- **iOS `visibilitychange` AudioContext recovery is required** so music and voices resume after the app is backgrounded.

— Gwent Game
