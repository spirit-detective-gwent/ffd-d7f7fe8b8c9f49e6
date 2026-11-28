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

## Wiring (t720u handheld picks + t721u arcade picks)

Erik's handheld picks: `hh_start_3` (logo sweep) when the Kitsune BOY boots,
`hh_win_2` (three stabs then a held chord) on a win, `hh_lose_2` (wilt) on a
loss. Arcade cabinet picks: `arc_start_1` (coin-in) when a Shōnen Showdown
fight starts after character select, `arc_win_2` (stadium stabs) on a match /
all-clear win, `arc_lose_2` (power-down) on a loss. Other cabinets keep their
existing shell tones.

One looping theme per fighter, keyed by **fighter id** (unchanged on
`v6568-hhsp`, which only renames the display names):

| id | live display / hhsp name | track | theme file |
|----|--------------------------|-------|------------|
| ryo | Kaze Tenma / Tenma | arc_music_2 Foxfire Clash | music/fg_ryo.mp3 |
| aoi | Blue Lotus / Lotus | arc_music_6 Lotus Veil (new) | music/fg_aoi.mp3 |
| masa | The Ronin / Ronin | arc_music_4 Honor Roll | music/fg_masa.mp3 |
| nails | Razor Rei / Masque | arc_music_3 Chuo Midnight | music/fg_nails.mp3 |
| goda | Iron Daimyo / Ironclad | arc_music_5 Cabinet Thunder | music/fg_goda.mp3 |
| jin | Black Comet / Long Fang | arc_music_1 Neon Turf | music/fg_jin.mp3 |

Lotus Veil (arc_music_6) is a new original mid-tempo blade theme in D dorian
at 136 BPM, ~57 s: flowing eighth-note arps, a lyrical triangle lead, and
lighter drums, written to sit apart from the five more aggressive cabinet
beds. Chat-faded audition: `/workspace/v6568/review_sounds/arc_music_6.mp3`.
In-game copies are loop-ready (tiny edge fades only) in `music/fg_*.mp3`,
registered in `TRACKS` and `LOOP`. Card-battle tracks (`battle_ryo`,
`battle_aoi`, `victory`, `defeat`) are not overwritten.

The player's chosen fighter theme plays during a match on both the cabinet
and the handheld. `AUDIO.music` already respects `musicOn` / `sfxOn` /
`musVol`. Cabinet open mutes the room (`ck_surf`); close (and handheld
`wMus()`) restores it. Stings go through `FFF_S2ARC.cue`, which honors
`sfxOn` and `sfxVol` and uses one-shot oscillators — no new always-running
loops beyond the theme itself.

Hook points: `tools/s2/s2arc.js` (`FG_THEME`, `cue`, `fgMus` / `fgMusOff`),
`tools/hh/hh.js` (boot start, intro theme, end stings, close restore),
`tools/s2/s2arc_fight.js` (cabinet confirm / next / continue),
`tools/s2/s2arc_cab.js` (fighter-only win / lose stings and theme off on
close). Re-inject with `python3 tools/s2/build.py` then
`python3 tools/hh/inject.py`. Tests: `tools/audition_sounds/test_fg_audio.py`
and added checks in `tools/hh/hh_test.py`. Pack loop-ready themes with
`python3 tools/audition_sounds/make_audition.py --pack`.

