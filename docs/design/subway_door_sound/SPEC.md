# Subway door sound: Chapter 1 station platform, doors sliding shut

Status: Ernest approved the slide-only sound (Dec 22 2026). This folder holds the design and assets only. Nothing in the game code is changed on this branch.

## The sound
- Only the doors sliding closed: a pneumatic air hiss plus the sliding/rolling door rumble. No thunk, bump, latch click, air-release puff, beep or chime at the end (Ernest: subway doors don't bump each other).
- `door_slide_only.wav`: 48 kHz, 16-bit PCM, mono, 0.80 s, peak -1.0 dBFS. This is the approved master. Don't change it.
- `ch2_platform_door_slide.mp3`: the same sound in the format the game packs its sounds in (MP3, mono, 44.1 kHz, 96 kbps, same as `exit` and `blip`). Decoding it lines up with the WAV at 0 samples of offset, so the timing below holds for both.
- Made from scratch by synthesis. No third-party recording, so no credit is needed.

## Where it plays
Only in the Chapter 1 station platform scene, when the train doors slide shut in front of Ryo and Aoi (the "doors" ending of the scooter chase). This is the door close at about 3 s in `train_scene_now.mp4`. It is the same scene on all three bond paths.

The old "blip" is the station scene's own synth `thunk()`, not the shared door sound:
- Defined at index.html L38329: `var thunk = function () { ... tone(110, t, 0.18, 0.08, 'square'); tone(70, t + 0.02, 0.25, 0.07, 'sine'); };`
- Called at index.html L38468, at the moment the doors START closing: `if (H.a && !H.cl && t - H.a > 1.1) { H.cl = t; thunk(); } if (H.cl) tr.door = Math.max(0, 1 - (t - H.cl) / 0.5);`

## Code change (for Bot 2)

1. Add the sound under its own new name, so nothing else picks it up. Put it next to the existing packed `train_depart` entry in `window.ASSETS.snd` (same base64 `data:audio/mpeg` style):
   ```js
   root.ASSETS.snd.ch2_platform_door_slide = 'data:audio/mpeg;base64,<contents of ch2_platform_door_slide.mp3, base64-encoded>';
   ```
   Do not add it to `VAR`, and do not point `door` or `exit` at it.

2. Preload it where the station sounds are already warmed (index.html L37807 and L38961):
   ```js
   AUDIO.ensure('train_depart'); AUDIO.ensure('ch2_platform_door_slide');
   ```

3. In the station scene, next to `depart` (after L38329), add a player that goes through `AUDIO.play`, so it follows the game's sound on/off switch and SFX volume:
   ```js
   var doorSlide = function () { try { var AU = root.AUDIO; if (AU && AU.ensure) AU.ensure('ch2_platform_door_slide'); if (AU && AU.play) AU.play('ch2_platform_door_slide', { gain: 0.562 }); } catch (e) {} };
   ```
   `gain: 0.562` is -5 dB, the level used in the approved preview mix (`final3.py`: file peak -1 dBFS, mixed at -5 dB).

4. index.html L38468, the `kind === 'doors'` branch only: replace the old blip with the new sound.
   Before:
   ```js
   if (H.a && !H.cl && t - H.a > 1.1) { H.cl = t; thunk(); }
   ```
   After:
   ```js
   if (H.a && !H.cl && t - H.a > 1.1) { H.cl = t; doorSlide(); }
   ```
   This removes the old blip in this scene only.

## Timing
- The doors start closing when `H.cl` is set (L38468) and finish closing 0.5 s later (`tr.door` goes from 1 to 0 over 0.5 s). In the clip, the doors meet on the frame that starts at 3.166 s.
- The doors meet 0.55 s into the file. Starting the file when the doors start closing puts its "doors meet" point 0.05 s (about 1.5 frames) after the visual close finishes. If QC sees that, start it 0.05 s earlier instead: schedule `doorSlide` from the arrival `chime()` on the same line with `setTimeout(doorSlide, 1050)`, and leave `H.cl` as it is.
- The file runs 0.25 s past the doors meeting, fading out. It ends well before the music comes up.
- No music change: `ch1_chase` keeps its current start and level, and the scene length stays the same.

## Do not change
- The shared `'door'` / `'exit'` sound (`VAR.door = ['exit']`, L7080) and every other door in the game.
- `thunk()` itself (L38329). The station "board" path still calls it at L38473 (`depart(...); thunk();`), so leave the function in place.
- The later Chapter 2 train-bridge doors, `AU.play('door', { gain: 0.7 })` at L93345 (from the platform) and L93371.

## Note only: second train
The Chapter 2 train bridge closes its doors later (about 18.8-19.3 s in the full walkthrough) and plays the shared `'door'` sound. If Ernest ever wants this slide there too, it would be a separate change that calls `ch2_platform_door_slide` only at L93345/L93371. It is not part of this task.

## Menu impact
- New Game+: no.
- Codex: no.

## Files
- `door_slide_only.wav`: approved master
- `ch2_platform_door_slide.mp3`: game-format version to pack
- `preview/door_slide_only.mp4`: the approved preview clip, same picture and range as `train_scene_now.mp4`, with the blip removed and the slide mixed in
