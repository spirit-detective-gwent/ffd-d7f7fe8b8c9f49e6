# Missed-train Ban cinematic: design spec (APPROVED by Ernest, Dec 22, 2026, 8:15 AM ET)

Base: PR #74 head 6c8758234d90931c01422807d407e9012542c2cd (still the PR head on GitHub). Worktree: /workspace/mockups_dec22/missed_train_ban/wt (new, nothing else touched).
Proposed change as a runtime patch: proposed_miss_patch.json (4 search/replace pairs, applied only in the test renders; the worktree files are unchanged).

## 1. Facts

How a late player gets here (read in code):
- After the bike chase, mbStation (index.html ~L39063) sets B.dep = 3.5 + bonus, bonus = clamp((60 - gap) / 20, 0, 1.5). gap is the final gap to Ban in metres.
- The station plays as kind 'live'. When Ryo reaches the platform (~L38422): H.caught = (dep >= RT_NOM), RT_NOM = 3.9. So the train is missed when dep < 3.9, i.e. when the final gap is more than 52 m. Then kind becomes 'miss', the train is already rolling away (tr.v = -60), and Ban shows his wave frame.
- The missed route ends with the "BAN GOT AWAY / The train is already pulling out." card (Retry chase / Continue to Chapter 2). After "Continue to Chapter 2", mbEnd(gate) finishes through the same path as the caught route (fadeBlack hook ~L37689 -> transitionFromCh1 -> playPlatformBoard), so they board the second train on BOTH routes (read in code, not played after the card).

Seen running (played through the whole bike chase, 390x844 @2x):
- Reachable: yes. With the chase's test hook P7_LOSE turned on after 60 s (the bot picks the wrong rider at each command), the final gap was 57.6 m, dep 3.6, caught = false, and the events ran hall -> stairs -> platform -> ban:window -> ban_window:start/end -> world:bike:miss, ending on the "BAN GOT AWAY" card.
  Caveat: this was the game's auto-play bot with its built-in loss hook, not finger input from a person. The hook only changes which rider is picked, so a real player who plays badly can lose the same way. Plain no-input and no-boost runs did not get there in my runs.
- The good-play runs (demo bot, gap about 48-50 m, dep 4.0-4.1) caught the train (world:bike:board).
- Ban's close-up does play on the missed route today (ban_window with kind 'wave'), and it shows Ryo and Aoi reflected in the glass over Ban's coat.
- On the platform today (old stops, Ryo 610,440 / Aoi 668,452), as the camera follows the train left: at 390x844 Ryo ends near the right edge and Aoi is cut off by it; at 375x667 both are near the right edge, Aoi right at it. After the train has gone, Ryo and Aoi are off screen entirely (played route, 390x844).

Beat order and timing, missed route (direct scene render; seconds from the station scene start):
- 390x844: platform reached ~4.8 s; Ryo arrives ~5.8 s; Ban close-up starts ~6.6 s (~0.8 s after arrival; code: 0.4 s after arrival once Ban's window is within cam+250, plus ~0.38 s); close-up lasts 2.8 s (DUR = 2800); then the train keeps leaving, the camera pans to the left edge, and 1.4 s after the train is gone the scene ends on the "BAN GOT AWAY" card.
- 375x667: same order; platform ~3.8 s, arrival ~4.2 s, close-up ~4.9 s.
- Camera today keeps following Ban's window to cam 0.

## 2. Design (missed route only)

Positions (platform world px, feet point; same coordinate system as today's 610,440 / 668,452):
- Ryo (left): x 520, y 500. Aoi (right, slightly lower = slightly in front): x 570, y 512.
- They start from the stairs at today's spots (Ryo 610, W-30; Aoi 668, W+4) and drift left as they run up, so x moves in step with y: x = x0 + (tx - x0) * progress.
- Both face away (toward the tracks), real game jog/stand sprites, same scale 0.95. They stand well back from the yellow line / glass, on the open platform.

Camera (smallest change): on the missed route only, the camera stops following the train once it reaches 215: want = max(215, max(0, min(390, tr.x + banX - 195))). The pan still starts the same way and moves left with the train; it just holds at 215 instead of going on to 0. At cam 215: Ryo is at screen x 305, Aoi at 355 (about 20 px of margin on the right at 375 wide). Without this stop they would leave the screen as the camera goes to 0.

Ban close-up: reuse the existing close-up and skip the reflection layer when opt.kind === 'wave'. Important: setting the reflection canvas to null is not enough, because the code falls back to drawing ban_train_window_reflections.webp directly (~L93050 else-if). The whole reflection block (both branches) must be skipped for 'wave'. The parked-train close-up uses kind 'smirk', so it keeps its reflections.
- Art files: assets/ch2-intro/ban_train_window_base.webp (kept), assets/ch2-intro/ban_train_window_reflections.webp (not drawn on 'wave'). No new art needed.
- Checked full size and at 2x zoom on the lower half at both sizes: no Ryo/Aoi ghosts or smears. The faint warm spot on Ban's coat is in the base art itself.
- Note: #ch2BanWin CSS has the reflections image as its background; the canvas covers it, and no reflection showed in any frame.

Unchanged: Ban's look and wave, music/melody, whistle, departure sounds, timing, dialogue, the "BAN GOT AWAY" card, the second train (both routes) and the parked-train route.

Conditions so the parked-train version is untouched:
- New stops and drift: only when kind === 'miss' (flag H.missNew set there).
- Camera stop: only when kind === 'miss' && H.missNew.
- Reflection skip: only when opt.kind === 'wave' (the missed close-up).
- Checked: parked route ('doors') rendered with the patch. The platform at 6.5 s is the same as today (mean pixel diff 1.0, from animation phase); its close-up still shows the reflections. Rider logs for 'doors' are identical with and without the patch (Ryo 610, Aoi 668).
- If Bot 2's unpushed version applies the approved parked spot (Ryo 649,336; Aoi 666,343) to every route, the miss condition above must override it for kind 'miss'.

## 3. Pictures (final/)
- 01_platform_today_vs_proposed_390x844_2x.png
- 02_ban_closeup_today_vs_proposed_390x844_2x.png
- 03_platform_today_vs_proposed_375x667_2x.png
- 04_ban_closeup_today_vs_proposed_375x667_2x.png
- singles and zooms: final/single_*.png, final/zoom_*.png

## 4. Menu impact
- New Game+: No. It changes only where two sprites stand, a camera stop and a reflection layer in one cinematic; nothing new is saved or unlocked.
- Codex: No. No new move, skill, item or entry.

Review note: with this change the camera holds at 215, so Ryo and Aoi must still be on screen behind the card. Check live after the build.
