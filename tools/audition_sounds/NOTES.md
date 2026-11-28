# Handheld + arcade sound audition (v6568-sounds)

Date: 2026-11-28 (America/New_York). Audition only. Nothing is wired into
gameplay, FFF_BUILD was not bumped, and this branch must not be pushed to main
without Erik's OK.

Erik (t717u) asked for sounds to pick from: Game Boy-style handheld startups
plus small win/lose stings for the KitsuneBOY / Shōnen Showdown handheld, and
for the fighting cabinet a startup, looping arcade music during play, and
beefier win/lose stings. He also asked whether the other arcade games already
have music built in.

## How these were made

Same approach as the earlier intro-slam and music auditions
(`/workspace/slam-audition`): original NumPy synthesis, no third-party
samples, no trademarked jingles (the Nintendo boot ding, Sega, and well-known
fighting-game themes were not used), then loudness-matched WAV masters and
ffmpeg/libmp3lame MP3s.

The short cues follow the Neon Game Center's own WebAudio style in
`tools/s2/s2arc.js`: `sine` / `square` / `triangle` / `sawtooth` oscillators
and noise drums (`drum('k'|'s'|'h')`). Handheld cues use naive pulse/triangle
waves plus a light low-pass so they sound like a small console, not a cabinet.
Arcade music beds are 32-bar loop-minded tracks rendered as MP3s, which is how
the rest of the game already stores music (`music/*.mp3` via `AUDIO.music`).

Synth lives in this folder:

- `engine.py` — shared oscillators, drums, mixer, loudness, encode
- `make_audition.py` — every option, with pitch material documented in the
  function docstrings and the catalog at the bottom
- `wire.js` — WebAudio ports of the short cues (start / win / lose), ready to
  drop in later. Not referenced from `index.html` or `hh.js`.
- `mp3/` — the same files as `/workspace/v6568/review_sounds/`
- `wav/` — masters, not committed

Re-render: from the worktree root,
`python3 tools/audition_sounds/make_audition.py`

## Files for Erik

Delivered in `/workspace/v6568/review_sounds/` (also `mp3/` here). See
`index.txt` for one line per file.

### Handheld (Shōnen Showdown on KitsuneBOY)

- `hh_start_1` … `hh_start_6` — six distinct console startups, ~1.0–1.5 s
- `hh_win_1` … `hh_win_3` — small chiptune win stings, ~1.4–1.6 s
- `hh_lose_1` … `hh_lose_3` — small chiptune lose stings, ~1.4–1.7 s

### Arcade fighting cabinet (Shōnen Showdown cabinet)

- `arc_start_1` … `arc_start_3` — coin-in / cabinet power / game-start, ~1.4–1.9 s
- `arc_music_1` … `arc_music_5` — looping play music, 46–60 s, each a different flavor
- `arc_win_1` … `arc_win_3` and `arc_lose_1` … `arc_lose_3` — beefier, announcer-free, ~2.5–3.1 s

Stings sit at −1.4 dBFS peak. Music has a little more headroom (about −2 to −3 dBFS)
and a short listen fade at the end so the file does not click in chat; wiring
should use the loop-minded body (drop the last ~0.35 s fade, or re-render
without it).

## Wiring later (do not do it until Erik picks)

Handheld, `tools/hh/hh.js` `hhPlay()`:

- Today it calls `AUDIO.music(null)` and has no startup or result sting.
  After that mute, play the chosen `hh_start_*` once (WebAudio from `wire.js`,
  or a packed `ASSETS.snd` MP3).
- On win / lose (`end(true/false)` / the YOU WIN / YOU LOSE result), play the
  chosen `hh_win_*` / `hh_lose_*`. Do not replace the existing hit / KO
  `tone`/`drum` SFX.

Arcade cabinet shell, `tools/s2/s2arc_cab.js`:

- Coin-in already plays a short kick + two square blips (around the
  `st === 'coin'` transition). Start-game plays two square tones. ALL CLEAR
  plays the arpeggio `[523, 659, 784, 1046, 1318]`. Death / continue have
  their own saw/square beeps. Replace or sit the chosen `arc_start_*` /
  `arc_win_*` / `arc_lose_*` on those moments. Do not overwrite packed
  `victory` / `hit` keys used by the main card battle.

Arcade music during the fighting cabinet (and only there, unless Erik also
wants it on the other cabinets):

- `cabPlay` already mutes world music with `AUDIO.music(null)`. After Erik
  picks a track, add `music/arc_showdown.mp3` (or similar), register it in
  `TRACKS` / `LOOP` like the other looped beds, and call `AUDIO.music(...)`
  while `st === 'play'` (or from intro through play). Restore `ck_surf` on
  close, which `s2p6.js` already does.

## Existing music (question C)

Short version: the Neon Game Center **room** already has music, and Karaoke
Kitsune already has a synth backing during a song. **None of the five playable
cabinets, and not the handheld, have music during play.** They mute the room
track and only play short WebAudio SFX. Details are in `EXISTING_MUSIC.md`.
