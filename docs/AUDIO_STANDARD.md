# Audio Standard (docs/AUDIO_STANDARD.md)

Ernest approved, Dec 30, 2026. Read this before adding or changing any sound: music, voices, sound effects, ambience, or minigame audio.

## 1. Every sound goes through window.AUDIO

Every sound in the game (BGM, story voice, battle voice, bark, SFX, ambience, minigame) must play through `window.AUDIO`, the game's single audio manager.

- **Effects:** `AUDIO.play(name)`, or for a file `AUDIO.playFile(url, { gain, rate })`, `AUDIO.loopFile(key, url, { gain })`, `AUDIO.stopFile(key)`. These decode on the game context and play through the effects bus, so they obey the mute switches, the pause/app-switch hold and the long-background rebuild.
- **Music:** `AUDIO.music(name)` (streamed tracks and Chapter 1 layered packs `pack:layer`).
- **Buses:** `AUDIO.getBus('fx' | 'ui' | 'vox' | 'mus' | 'master' | 'out')` returns the live bus node on the current game context. Synthesized sounds connect to a bus, never straight to `ctx.destination`, so mute and the hold apply. Call `getBus` again each time you play; the node changes after a rebuild.
- **Own synth context (minigames only):** a minigame that truly needs its own synth graph (Kitsune BOY) must register with `AUDIO.registerClient({ id, onSuspend, onResume, onRebuild })`. `onRebuild` must drop every node and buffer tied to the old context and recover its own contexts.
- **Not allowed:** new `new AudioContext()` / `new webkitAudioContext()` or `new Audio(...)` outside the allowlist. The release gate's static audio-hygiene check fails on any new one. Allowed today: `AUDIO` itself (`newCtx`, the BGM `stVoice` pool), the title unlock probe (closed right away), Kitsune BOY's two registered contexts, and the silhouette intro's own context (`silintro/intro.js`, tracked by the skip prompt).

Why: after a long time in the background (about 3-5+ minutes) iOS tears down the audio session. The game then rebuilds its AudioContext. Any sound on a private context, or a raw `<audio>` element, is not rebuilt and can stay silent, ignore mute, or keep playing through the pause hold.

## 2. Long background recovery (what the game does)

- On return (visibilitychange / pageshow / focus) the existing recovery resumes the context and the song.
- On the next tap, if the context is `closed`, was marked stuck, or is not running after 90 s or more in the background, `AUDIO.rebuildContext()` builds a fresh context and graph, primes a new `<audio>` pool inside that tap, keeps mute/volume/duck/profile/storm, restarts the wanted song (streamed or layered) and fires `fff-audio-rebuilt`.
- Otherwise it checks about 600 ms later that the context is running and its clock is moving; if not, it marks it stuck so the next tap rebuilds.
- Under the PAUSED card nothing starts until Resume; Resume then starts the wanted song.
- `AUDIO.rebuilds()` reports rebuilds for tests.

## 3. Levels and mixing

- Audio files are mastered at -1 dBFS.
- Story voices play at 0.74, with BGM ducked to about 0.70 while they speak.
- Overworld barks play at 0.65.
- Battle kiai / hurt about 0.45; battle start, special, taunt and victory about 0.55-0.60.
- No BGM ducking in battle.
- Voice clip endings: about 210 ms of decay plus a 50 ms fade, a soft tail, never a hard cutoff.
- Never time-stretch or pitch-shift voices.

## 4. Voice behavior

- One voice at a time.
- A story voice stops on a tap only when the tap lands inside the dialogue text box.
- In battle, screen taps never cut battle voices (grunts, callouts, taunts, coaching, enemy barks); only the victory-card voice may be tap-skipped.
- Ryo's and Aoi's battle-voice pools use shuffled bags: no repeat until every clip in the pool has played.

## 5. Checks before release

- `tools/audio_check/audio_regression.py` (run by `release_gate.py` in quick mode): menu/BGM continuity, short-background iOS recovery, Kitsune BOY dual-context recovery and host seam, and the long-background rebuild cases (interrupted with a hanging resume, and closed).
- `tools/audio_check/audio_hygiene.py` (quick mode): no new AudioContext / webkitAudioContext / new Audio( outside the allowlist.
