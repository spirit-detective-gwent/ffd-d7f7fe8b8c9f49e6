# Chapter 1 Voice Acting Pack — Wiring Notes

Branch: `ref/ch1-voice-acting-pack`
Folder: `voice_pack/ch1/`

This is a **reference drop** of the Chapter 1 story voice lines and mood barks. It is not a game release. Wire it on a fresh branch; do not merge this branch into `main` as-is.

## Current drop: 1,175 / 1,175 clips — complete

| Folder | Character | MP3s | Status |
|---|---|---:|---|
| `ryo/` | Ryo Kazan | 393 | complete (374 lines + 19 mood barks) |
| `aoi/` | Aoi | 442 | complete (423 lines + 19 mood barks) |
| `goki/` | Gōki Daimon | 72 | complete (65 lines + 7 mood barks) |
| `narrator/` | Opening Narrator (Female B) | 59 | complete |
| `shiraishi/` | Shiraishi-sensei | 49 | complete (42 lines + 7 mood barks) |
| `mizuno/` | Mizuno Sho | 30 | complete (24 lines + 6 mood barks) |
| `bando/` | Bandō Rikiya | 30 | complete (24 lines + 6 mood barks) |
| `kurata/` | Kurata Tetsu | 27 | complete (20 lines + 7 mood barks; mouth-full delivery) |
| `mai/` | Kurosawa Mai | 25 | complete (18 lines + 7 mood barks) |
| `sota/` | Arai Sota | 15 | complete (8 lines + 7 mood barks) |
| `ota/` | Ota | 12 | complete (7 lines + 5 mood barks) |
| `saeki/` | Hall Monitor Saeki | 11 | complete (8 lines + 3 mood barks) |
| `ban/` | Ban Shigure (Round 3 Voice B) | 10 | complete (3 lines + 7 mood barks) |
| | **Total** | **1,175** | all 13 characters complete, `handoff_ready: true` |

Shrine Wardens (Sora, Kenji, Yuki) are intentionally not voiced — they are no longer in Chapter 1.

## Aoi's final 83 clips are now on this branch

Aoi's last 83 clips are included: `aoi_line_360` – `aoi_line_423` (64 lines) and `aoi_bark_01` – `aoi_bark_19` (19 mood barks). The updated `master_manifest.json` and `aoi/manifest.json` mark Aoi complete. `master_manifest.json` has `handoff_ready: true`, and neither manifest lists missing IDs anymore.

## Files and format

- `master_manifest.json` — index of all 13 characters, per-character counts, and status. All characters are complete (`handoff_ready: true`).
- `<character>/manifest.json` — one entry per clip in `lines`: `id`, `kind` (`line` or `bark`), `source` (the script location, e.g. `QTALK.q_mb_lib`, `FLD_SC.lift`), `source_kind` (`dlg`, `narration`, `battle`, `bubble`, `chase`, `mood_bark`), `text` (exact in-game wording, game tags included), `tts_text` (what was spoken), and `mp3` (file name). `by_text` maps the exact script text to its clip.
- `<character>/*.mp3` — the game-ready clips: **48 kbps, 48 kHz, mono MP3**.
- The 48 kHz WAV masters (peak-normalized to -1 dBFS) are **not** committed to git; they are archived on the box.
- Clip IDs are zero-padded to at least two digits: `aoi_line_01` … `aoi_line_99`, `aoi_line_100` … `aoi_line_359`. Use the `mp3` field from the manifest rather than building file names.

## Wiring guidance

1. **Wire the full Chapter 1 voice system** — playback plus manifest mapping for every Chapter 1 line and mood bark. Aoi's final 83 MP3s and the updated manifests are now on this branch, so the earlier mapping should pick them up with **zero code changes**.
2. **Map by manifest, not by guesswork.** Resolve each dialogue line to a clip through the character manifest (`source` + `text`, or `by_text`), keeping the script's pacing: fast-scrolling lines, quiet lines, and shouted lines play the clip exactly as recorded.
3. **No Aoi clips are missing now.** All 442 Aoi MP3s are on this branch. Keep the graceful fallback anyway: if a clip is ever absent, show its text with no voice, and do not leave a 404 / decode-error in the console or a broken or stuck dialogue.
4. **Fast-scrolling, tapped-through, or skipped dialogue must cleanly cut off the current voice clip** before the next line starts — zero overlapping lines, zero audio left playing after the dialogue closes, and nothing stuck after backing out of a menu or using Skip.
5. Battle voice barks obey cooldowns so they don't spam; voices mix cleanly under the music; the existing enemy SFX stay untouched; Mute / audio toggles silence voices too.
6. One update at a time: build the wiring on a fresh branch and hold the voice PR until `v6.7.28` (PR #97) ships.

## Pure Voice & SFX PR Validation Checklist

**Validate:**
- **Loading & wiring:** every MP3 loads with zero 404s, decode errors, or console errors, and the right voice triggers for the right character, scene, attack, or Kitsune BOY fighter.
- **Overlap, cutoff & skip:** tapping fast through dialogue, backing out of a menu, or hitting Skip cuts off the previous voice cleanly, with zero overlapping lines or stuck audio.
- **Cooldowns & mixing:** battle voice barks obey their cooldowns, voices sit cleanly against music, enemy SFX stay untouched, and Mute/Audio toggles silence voices too.
- **iOS audio recovery & performance:** simulated app backgrounding (`visibilitychange` hide → return → next tap) recovers `AudioContext` cleanly, with no memory leaks or frame drops (60 fps).

**Do not re-validate:**
- Acting, casting, tone, or pronunciation — already auditioned, approved, and transcription-checked before handoff.
- Audio mastering, EQ, clipping, or loudness — every clip was peak-normalized and checked for zero clipping before this drop.
- Unrelated visual proofs — only the audio gate, trigger checks, and a quick 1× clip showing dialogue advance/skip and battle triggers working.
