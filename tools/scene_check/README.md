# tools/scene_check

The automated half of `docs/SCENE_STANDARD.md`. Run it on every new or changed cutscene, world event, finisher or beatdown before showing Erik, and on every bond-moment outcome scene.

It plays a declared scene in a real headless Chromium at **390x844**, records the screen (a frame about every 50 to 60 ms), the sound cues (`AU.play`, WebAudio, media), the game events (`FFF_UI.ev`), the camera and every sprite's pose, then judges it. Report-only: it never edits the game.

## Usage

```bash
cd /workspace/ch2-combined/wt          # or any folder holding index.html + its asset folders
/workspace/pwenv/bin/python3 tools/scene_check/scene_check.py --list
/workspace/pwenv/bin/python3 tools/scene_check/scene_check.py --scene pole_takeover_nails
/workspace/pwenv/bin/python3 tools/scene_check/scene_check.py --refs              # the reference scenes (tier "reference")
/workspace/pwenv/bin/python3 tools/scene_check/scene_check.py --all               # every declared scene
# options
#   --site DIR   folder that holds index.html and its asset folders (default: the worktree root)
#   --out DIR    output folder (default tools/scene_check/out; rebuildable, not committed)
#   --no-skip    skip the second run that tests the Skip control
#   --self-test  GG-276: prove the S4 aspect guard, S14 end_state and S15 banner checks on synthetic data,
#                plus a live recorder probe on a synthetic page (no game needed)
```

Output goes to `<out>/<scene>/`: `frames/` (every recorded frame, JPEG), `result.json` (verdict, metrics, beats, exemptions, events), `strip.jpg` (a contact strip), and `<out>/report.md`. A scene takes 1 to 6 minutes with the skip run. It starts its own HTTP server and its own Chromium and closes both; it never touches other browsers.

**To check a copy while someone else edits index.html**, make a folder with a copy of index.html (for example `git show HEAD:index.html`) plus symlinks to the asset folders and pass it as `--site`. The reference run used `prep/scene_std/site/` (HEAD bff0d07c).

A first run needs the game's test hooks. The tool injects `window.__ev = eval` before the game boots and uses only game functions that are already there (`WORLD_API`, `c2Go`, `FFF_TURFMAP.paint`, `CH2BAN`, `gymGo`, `FFF_UI`). It never edits `index.html`.

## Declaring a scene (`scenes.json`)

```json
"scene_id": {
  "tier": "reference | ch2 | bond",       // reference = Erik's bar; --refs runs only these
  "title": "plain title",
  "setup": "takeover | hunt | double_move | clinic | gouki_students",   // a function in setups.py that boots the game and returns start()
  "args": {},                               // passed to the setup
  "done_ev": "regex on a game event",       // or "done_js": a JS expression that becomes true, or "done_inb": true
  "done_pad_ms": 300, "max_ms": 60000,      // record this long after the end event; the scene may not run longer than max_ms
  "read_ms": 1400,                          // the driver reads each dialogue line this long, then taps Next
  "snd": ["fist", "whoosh.*"],              // cue names (regex, full match) that must play somewhere in the scene
  "beats": [ { "id": "...", "what": "...", "from": "event regex", "from_snd": "or a sound-cue regex", "snd": ["..."], "min_poses": 3, "camera": "pan | zoom | shake | pan+shake | hold",
               "min_moving": 0.6, "moving": true, "ms": [lo, hi], "still_ok_ms": 0, "reason": "required with still_ok_ms or min_moving < 0.5" } ],
  "skip": { "exempt": "why the scene has no skip", "first_view_only": "why", "args": {"seen": 1},
            "wait_ev": "tap through dialogue until this event", "after_ms": 1500, "end_ev": "the event(s) that mean the skippable part ended", "max_end_ms": 2000 },
  "slide_ok": [ { "who": "regex", "beat": "optional beat id", "max_px": 100, "reason": "..." } ],   // beat / max_px scope the exemption to one beat and a distance
  "art_ok": [ { "match": "regex of a picture name", "reason": "..." } ],
  "distortion_ok": [ { "who": "regex of an actor name", "beat": "optional beat id", "reason": "..." } ],   // GG-276 S4: allow a deliberate stretch / squash
  "end_state": { "js": "JS returning an object of room-state values", "expect": { "boss_down": true, "lift_open": true, "standing_crew": 0 },
                 "settle_ms": 1800, "reenter_js": "optional: leave and re-enter the room", "reenter_wait_ms": 1500,
                 "reenter_state_js": "optional reader after re-entry (default js)", "reenter_expect": { "optional, default expect": true } },
  "no_story_banners": true,                  // GG-276 S15: fail on phone-call / radio banners or toasts during or right after the scene (default true for new ch2 scenes)
  "tune": { "still_ms": 700 }               // per-scene copy of the thresholds (never loosen without a reason)
}
```

A beat runs from its `from` event to the next beat's start (the last beat runs to the end). `from` is searched in order, so list beats in the order they play. Use `from_snd` (a beat starts on the first matching sound cue) when the game logs its events after the animation, as Burn the Line does. For a skippable part inside a longer scene (the Gouki drain show), `skip.wait_ev` reads through until it starts and `skip.end_ev` names its end; list the skip event too if the game logs one (`world:gkr2:(end|skip)`). The recorder finds skip controls that are buttons, `.sk`/`.skip`, or full-screen `position:fixed` tap layers such as `#gkr2T`.

## What it checks

| # | Check | How | Failing means |
|---|---|---|---|
| a | **Still stretches** | A frame "changes" when 0.25% of its pixels move by more than 14 grey levels (98x211 copy), or its mean difference is at least 0.45. Dialogue-box frames are excluded. | A stretch over 700 ms (+50 ms tolerance) with no change. A declared `still_ok_ms` (max 3000, with a reason) allows it inside its beat. |
| b | **Slides** | A DOM sprite moves 24 px or more (world px) in 900 ms with an identical pose signature. | The sprite is translated, not animated. `slide_ok` with a reason allows a limp body that is carried. |
| c | **Sound** | The scene's `snd` and each beat's `snd` must have played (a beat gets 150 ms lead). | A hit with no sound. |
| d | **Close-up art** | A picture at least 211 CSS px tall and 25,000 px squared on screen: source px per screen px must be at least 1.5. World props, canvases and the sting card are not close-ups. | Upscaled art. `art_ok` with a reason allows one. |
| e | **Length and skip** | The scene ends by `max_ms`; a second run offers a Skip control and tapping it ends the scene within 2 s. | Too long, or no way out. |
| f | **Beats** | Motion share (≥60% of non-dialogue frames), distinct poses (`min_poses`), camera move, declared length (WARN only). A beat that never starts FAILS. | The declared sheet does not match what plays. |
| g | **Clean** | After the scene: no infinite animations left running, no scene element left on screen (`#g352`, `#gkr2V`, ...). | A loop that keeps running. |
| h | **Sampler** | Median and worst gap between samples (WARN when over 450 ms). | The still check is not trustworthy. |

No beat sheet = FAIL (except a scene marked `unfinished`).

### GG-276 checks (Ernest, Dec 19, 2026)

| # | Check | How | Failing means |
|---|---|---|---|
| S4+ | **Aspect / distortion guard** | For each tracked DOM actor sprite, every sample inside a beat: source aspect (image `naturalWidth / naturalHeight`; a background spritesheet's aspect corrected for non-uniform `background-size`) vs the drawn aspect (plus the element's own scale; rotation and mirroring ignored). | Drawn more than **10%** off the source on 2+ samples in a row. `distortion_ok` with a reason allows one (printed). Canvas-drawn actors are not measured (SCENE_STANDARD section 8 item 7). |
| S14 | **End-state continuity** | Only when the scene declares `end_state`. `js` is read right after the scene ends and again after `settle_ms` (default 1800). With `reenter_js`, the hook runs after the settle, and the state is read again after `reenter_wait_ms`. | Any `expect` key differs (defeated boss standing again, lift / shutter closed again, stray standing crewman back), is missing, the reader errors, or the scene never ended. `reenter_expect` overrides `expect` for re-entry. |
| S15 | **No story phone-call banners / toasts** | On when `no_story_banners` is true, and by default for new `ch2` scenes (the seven scenes declared before GG-276 are judged only if they declare it). Visible `#nsRadio.on`, `#radio`, `.phone`, toast elements during the scene, right after it, after the settle and after re-entry, plus `radio:<who>` events. | A phone-call / radio banner or toast during or immediately after the scene. The key-beat still vs script review is manual (SCENE_STANDARD section 8 item 10). |

`--self-test` runs synthetic cases (clean data passes; an end_state snap-back after the settle, right after the scene, and on re-entry fail; a 25% stretched and a 15% squashed sprite fail; an 8% deviation and a one-sample glitch pass; a banner during the scene, after it, and a `radio:` event fail) and a live recorder probe on a synthetic page.


## Exemptions

Printed in the report as `EXEMPTION: {...}` lines. Each needs a reason or the check FAILS: `still_ok_ms` (cap 3000 ms, only on a declared beat), `min_moving` under 0.5, `slide_ok`, `art_ok`, `distortion_ok`, `skip.exempt`, `skip.first_view_only`. The global thresholds are never loosened.

## Calibration

- A static hold (rain, glow only) differs from the frame before by a mean of about **0.2** grey levels; dialogue frames by 1 to 1.5; motion by over 2. Hence the 0.45 mean rule and the 0.25% / level 14 pixel rule.
- The 50 ms tolerance on the 700 ms limit and the 150 ms sound lead cover the sampler's jitter (a screenshot takes 40 to 60 ms) and the order the game does things in (play the sound, then log the event). Both are tunables at the top of `analysis.py` (`tol_ms`, `snd_lead_ms`).
- Pictures with an unloaded (0) size are ignored.
- Short beats are noisy: a 0.6 s beat has about 10 frames, so one frame is 10%. Fold short moments into one beat.

## Setups (`setups.py`)

| setup | What it does |
|---|---|
| `takeover` | Boots Chapter 2 on a resident street and calls `FFF_TURFMAP.paint(street)` (the lantern-pole takeover; boss nails / masa / goda / jin). `seen: 1` marks the boss as seen so the skip control shows. |
| `hunt` | The Ban hunt: `beat` = `enf` (Alley Enforcer loss), `blk_lost` / `blk_won` (Clear the Block). |
| `double_move` | A Fierce-path battle with the partner on the bench: taps the Double Move button ("Burn the Line"). |
| `clinic` | Enters the clinic, reads the talk until the hand-wrap starts, then records the hand-wrap. |
| `gouki_students` | Ch1 gym: plays the real Main Court entrance (never calls `gkFight()` by hand, which left the entrance card pending and replaced the mid-fight scene), then ends round one as a win so the mid scene, the drain show, the bond card and the clash play. About 4 minutes per run. |

A setup returns `(server, browser, ctx, page, start)`; `start()` makes the scene begin, and recording starts there. The driver taps Next after `read_ms`, taps away quest stings after 2.5 s, and never taps Skip in the main run.

## Limitations

- **Pose counts need DOM sprites.** The double move and the card battles are drawn in a canvas / battle layer, so `min_poses` cannot count them (the report shows 1). They are judged by frame differences and sound only.
- **Dialogue frames are skipped** in the still check, so a scene that is all text is not caught here (it has none of the S2 to S4 problems, but also no animation).
- **A hit that visibly connects, pose quality, painted versus code-drawn art, tone, 60 FPS on a phone** are manual (`docs/SCENE_STANDARD.md` section 8).
- The sampler runs at 15 to 20 samples a second on a desktop browser; it cannot see a one-frame glitch.
- The recorder takes a screenshot per sample, so it slows the page slightly; timings are within about 50 ms of real play.
