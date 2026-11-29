# v6568-interactsfx (GGD / Erik t805u)

Unpublished, no bump, no push. Branch from v6567-rc. Concurrent with v6568-hotelambush: changes kept to lore SFX + Sato menu gate, not the Kaneda door flow.

## Audit
Kitsune-no-Yu (c2_sento + staff wings sentoU / sentoK) is the base Erik is in: lore objects ("Look") and Old Sato's bathhouse counter. Lights he liked are the room's atmosphere; interactables are `nq_lore_*` via `loreLook()`.

Object inspect played the **cutin** sting (`sfx('cutin', { gain: 0.5 })` in `loreLook`). That is the same sound as encounter / ambush / battle banners (`AU.play('cutin')` in `encounter`, `ambFight`, `c1eStart`, `c2v2Step`, `c2v2Ambush`, plus card cut-ins). The map battle-start whoosh is a different sample, **swirl**, used only by `battleStartCue` / `swirl()` and a few unrelated cinematics (smoke/pull, vs sting, soak/udon fades). Other Ch2 bases (arcade, game, depot, roof) have no `nq_lore_*` objects and do not use cutin for inspect.

## Changes
- Six synthesized "noticed something" cues behind `FFF_INTERACT_SFX = 1..6` (default 1). WebAudio oscillators, no new assets, no new loops. `AUDIO.interactSfx`.
- `loreLook` plays `interactSfx` instead of `cutin`. Battle start / encounter cutin and swirl are unchanged.
- Old Sato's menu (`sentoMenu` / `nq_bandai`) is locked until `E().seal_sento` (the Kitsune-no-Yu seal after taking the base from Gōda). Until then he says he can't heat the tubs while the Hustlers still hold the house. Beating Kaneda (`qDone('door')` / `cq2_nq_door`) only opens the building, which is already how entry works.

## Review audio
Rendered with the same synth via OfflineAudioContext to `/workspace/v6568/review_interactsfx/`.

## Tests (tip 5fd60f4 + test timing fixes)
- `tools/interactsfx/test_interactsfx_audit.py` PASS (source audit).
- `tools/interactsfx/test_interactsfx.py` PASS (menu gate, lore uses interactSfx not cutin, switch id 3).
- `verify_wired` PASS (from /workspace/v6560-review/portraits).
- `tools/yk/ch_smoke.py` PASS.
- Review cues rendered to `/workspace/v6568/review_interactsfx/` (wav + mp3, same OfflineAudioContext synth).
- Perf vs live in c2_sento (2 reps, reported as fps/heat only):
  - 1x: branch 59.8 fps, heat 20.6 (live 59.9 / 21.0; dF -0.1, dH -0.4)
  - 4x: branch 57.5 fps, heat 65.0 (live 55.7 / 71.3; dF +1.8, dH -6.3)
  - 4x fps 55+ and heat vs live <= +5: pass.

## Round 2 (Erik t808u)
He rejected the six chime/bell cues as not mysterious enough. Replaced `FFF_INTERACT_SFX` 1–6 with eerie physical room sounds (same switch, default 1). Wiring unchanged (`loreLook` → `AUDIO.interactSfx`).

1. Door Creak — a slow wooden door easing open on a dry hinge
2. Well Pebble — a pebble falls, then a plop echoes down the well
3. Pipe Groan — a distant metal pipe stresses and rings in the walls
4. Cave Drip — a single drip, then the cave answers it back
5. Floorboard — an old board gives, with a faint breath of wind
6. Rusty Latch — a chain shifts and a rusty latch settles, with echo

Rendered to `/workspace/v6568/review_interactsfx/round2/` (wav + mp3). Spectrogram/RMS check: none silent, none clipped, peaks −4.6 to −12.3 dB, effective durations 1.05–1.43 s (inside 0.6–1.8).

Tests re-run: audit PASS, chrome PASS, verify_wired PASS, ch_smoke PASS.
Perf vs live in c2_sento (2 reps):
- 1x: 60.0 fps, heat 19.6 (live 60.0 / 19.8; dF 0.0, dH −0.2)
- 4x: 55.6 fps, heat 71.7 (live 58.0 / 69.7; dF −2.4, dH +2.0)

## Round 3 (Erik t813u)

He rejected the synthesized environmental cues as sounding made / electronic. Replaced `FFF_INTERACT_SFX` 1–6 with real Freesound field recordings (no synth, no AI). Same switch, default 1. Wiring unchanged (`loreLook` → `AUDIO.interactSfx`). Embedded as mono 64 kbps mp3 (65,881 bytes raw, ~88 KB base64). Review files at `/workspace/v6568/review_interactsfx/round3/` (160 kbps mp3 + SOURCES.md).

1. Door Creak — recorded wooden door hinge (SamuelGremaud, CC0)
2. Well Pebble — pebble dropped in a cistern, long echo (dobroide, CC BY 4.0; attribution in SOURCES.md)
3. Floorboard — squeaky hardwood board, then it settles (maaaks, CC0)
4. Cave Drip — a single water drip with room reverb (spookymodem, CC0)
5. Rusty Latch — rusty iron incinerator-door latch (harrisonlace, CC0)
6. Wood Drawer — solid-wood armoire drawer sliding open (FOSSarts, CC0)

Each trim is 0.70–1.80 s, short fade, peak about −6 dB, mono.

Tests (tip 87ac649, then this PROGRESS note):
- `tools/interactsfx/test_interactsfx_audit.py` PASS
- `tools/interactsfx/test_interactsfx.py` PASS
- `verify_wired` PASS (from /workspace/v6560-review/portraits)
- `tools/yk/ch_smoke.py` PASS
- Perf vs live (`/workspace/v6567/live`) in c2_sento (2 reps):
  - 1x: 59.5 fps, heat 21.4 (live 59.9 / 21.9; dF −0.4, dH −0.5)
  - 4x: 57.8 fps, heat 69.2 (live 57.5 / 68.1; dF +0.3, dH +1.1)
  - 4x fps 55+ and heat vs live ≤ +5: pass.

No bump, no push.

## Round 4 pick (Erik t828u)

Erik chose the echo footstep (round 4 #10, DeqstersLab gymnasium slipper step with room reverb, CC0) as the inspect / uncover sound in Gōda's building. Wired as the only `FFF_INTERACT_SFX` sample (default 1). `loreLook` → `AUDIO.interactSfx`. CC0, no in-game credit line.

The interact hook is one global sample. Every `nq_lore_*` Look spot in the game is in Kitsune-no-Yu (`c2_sento` / `sento`, staff side `sentoU`, and upstairs `sentoK`), so those all use this cue. No other rooms had a separate inspect sound to keep.

Unused round-3 candidate embeds were removed from the build (`index.html` −76 KB). Embed is 64 kbps mono MP3, 8,821 bytes.

Tests (tip 3e6d712):
- `tools/interactsfx/test_interactsfx_audit.py` PASS
- `tools/interactsfx/test_interactsfx.py` PASS
- `verify_wired` PASS (from /workspace/v6560-review/portraits)
- `tools/yk/ch_smoke.py` PASS
- Perf vs live (`/workspace/v6567/live`), 2 reps:
  - c2_sento 1x: 59.5 fps, heat 21.6 (live 60.0 / 19.0; dF −0.5, dH +2.6)
  - c2_sento 4x: 57.5 fps, heat 72.6 (live 57.5 / 75.9; dF 0.0, dH −3.3)
  - sentoU 1x: 59.9 fps, heat 18.8 (live 59.9 / 17.9; dF 0.0, dH +0.9)
  - sentoU 4x: 59.0 fps, heat 59.8 (live 58.8 / 58.1; dF +0.2, dH +1.7)
  - key spots 58+, rooms 55+, heat vs live ≤ +5: pass.

No bump, no push.
