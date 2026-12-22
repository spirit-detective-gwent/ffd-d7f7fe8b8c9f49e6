# Ban ending poses: seven new overworld sprite sheets (Bot 1, Dec 22 2026)

Art only. No game code is changed on this branch. These are the seven poses Bot 2 listed as missing for the Ban ending at the Central Tower (`gwBanWin`), drawn for the staging Bot 2 described: the gate at the top, Ban in front of it facing down, and Ryo stepping in below him facing up, so Ban is in front view and Ryo in back view.

The story beat is in the approved spec (Ban's ending at the Central Tower, Dec 22 2026). New Game+: no menu change. Codex: no.

## Files

All sheets are horizontal strips of 208x272 frames, RGBA PNG with a transparent background, the same frame size as the current map sheets in `world/`.

| # | Pose | Sheet | Frames | Sheet size | Matches |
|---|---|---|---|---|---|
| 1 | Ban on one knee, front, breathing loop | `docs/handoff/ban_ending_poses/sheets/ban_kneel.png` | 4 | 832x272 | side kneel in `world/enforcer_down.webp`, front `world/enforcer_idle.webp` row 0 |
| 2 | Ban forcing himself up, front | `docs/handoff/ban_ending_poses/sheets/ban_rise.png` | 4 | 832x272 | frame 0 = kneel frame 0; frame 3 = `world/enforcer_idle.webp` row 0 frame 0 |
| 3 | Ban's last swing, front | `docs/handoff/ban_ending_poses/sheets/ban_swing.png` | 3 | 624x272 | `world/enforcer_rdy.webp` row 0 |
| 4 | Ryo slipping the swing, back | `docs/handoff/ban_ending_poses/sheets/ryo_slip.png` | 3 | 624x272 | `world/ryo_walk.webp` row 3 |
| 5 | Ryo's burning punch, back (no fire drawn) | `docs/handoff/ban_ending_poses/sheets/ryo_punch.png` | 3 | 624x272 | `world/ryo_walk.webp` row 3, side punches in `world/ryo_opn.webp` |
| 6 | Ban hit, thrown into the gate, sliding down, front | `docs/handoff/ban_ending_poses/sheets/ban_slam.png` | 4 | 832x272 | `world/enforcer_hurt.webp` row 0 |
| 7 | Ban on the floor, awake and talking, front, talk loop | `docs/handoff/ban_ending_poses/sheets/ban_floor_talk.png` | 2 | 416x272 | frame 0 = last frame of pose 6 |

Also in `docs/handoff/ban_ending_poses/`:
- `frames/`: the same 23 frames as separate 208x272 PNGs, named `<sheet>_<n>.png`.
- `sources/`: the generated pose drawings the new frames were built from (kneel, rise, swing, slam, Ryo punch, and the redraw frames for the slam, half-rise, Ryo punch and Ryo slip).
- `redrawn_frames_3x.png`: the eight redrawn frames at 3x on light and dark backgrounds.
- `overview_ban_ending_poses.png`: every new frame at 2x beside the existing in-game sprite it should match.
- `preview_ban_ending_1x.mp4`: 1x animated preview at 390x844, staged as Bot 2 described (lift gate background, Aoi off to the side). Staging only.

## Placement

- Ban frames: feet / lowest pixel on row 264, the same baseline as `enforcer_idle`, `enforcer_hurt` and `enforcer_down`. Seated and kneeling frames sit on the same row.
- Ryo frames: feet on row 260, the same baseline as `ryo_walk` row 3.
- Each frame is anchored the same way as the existing sheets (208x272 cell, character centred).

## Redraw pass (Dec 22 2026, after Ernest's review)

Poses 1, 3 and 7 are unchanged, byte for byte. Pose 6 frame 3 is still the same drawing as pose 7 frame 0. Eight frames were redrawn:

| Pose | Frame | What changed |
|---|---|---|
| 6 ban_slam | 0 | Redrawn from the whole figure in sources/ban_slam_gen2.jpg: Ban thrown back off balance, head tipped back, mouth open in pain, arms flung out unevenly, coat flaring. Eyes repainted dark, hands repainted as plain mittens. |
| 6 ban_slam | 1 | Redrawn from the whole figure in sources/ban_slam_gen2.jpg: back against the gate, knees buckling, arms dropping, mouth open. No horizontal cut at the coat hem and no extra hands at the hips. Eyes repainted dark, hands mittens. |
| 6 ban_slam | 2 | New drawing (sources/ban_slam_f2_gen_c.jpg): sitting on the floor, hips down, legs bent and spread halfway toward the wide V of pose 7, shoe soles turned toward the viewer, hands resting beside the knees, dazed open mouth. Chosen so the step into pose 7 frame 0 does not jump; pose 7 was not changed. |
| 5 ryo_punch | 0 | Redrawn from behind: low crouched wind-up, knees bent, shoulders twisted, both fists low and back. |
| 5 ryo_punch | 1 | Redrawn from behind: driving forward in a lunge, front knee bent and planted, back leg stretched, coat tail swinging, punching fist coming forward at shoulder height. |
| 5 ryo_punch | 2 | Redrawn from behind: full extension, arm straight up-screen past his head, shoulder and torso behind it, wide planted stance. The fist stands clear of the head and body so the fire can be placed on it. No fire drawn. |
| 4 ryo_slip | 2 | Redrawn: real dodge from behind, knees bent, wide planted feet, hips dropped and shifted, upper body and head dipping to one side. Frames 0 and 1 unchanged. |
| 2 ban_rise | 2 | Redrawn (sources/ban_halfrise_gen_i.jpg): half-rise, both feet down, knees bent, hips halfway up, his left hand (viewer's right) pushing on his knee, the other arm hanging. Coat hangs straight with no square flap. Sits between frames 1 and 3. |

### Ryo's punching fist, pixel position in the 208x272 frame (x, y), centre of the fist

| Frame | Fist | x | y |
|---|---|---|---|
| ryo_punch_0 wind-up | punching fist, pulled back low (viewer's right) | 168 | 142 |
| ryo_punch_1 driving | punching fist, forward at shoulder height | 187 | 94 |
| ryo_punch_2 full extension | punching fist, top right, clear of the silhouette | 181 | 13 |

Place the fire on these points.

redrawn_frames_3x.png shows only these eight frames at 3x, on a light and a dark background.

## Notes for Bot 2

- No dark is drawn on Ban and no fire is drawn on Ryo's fist, as requested. Add both with the effects already in the game.
- Pose 6: frame 0 is the impact (thrown back, head tipped back, mouth open, arms flung unevenly), frame 1 is his back against the gate with knees buckling and arms dropping, frame 2 is him sitting down on the floor with legs starting to spread, frame 3 is him settled and is the same drawing as pose 7 frame 0.
- Pose 5: frame 0 wind-up, frame 1 driving forward, frame 2 full extension up-screen. Fist positions are listed above.
- Suggested timing is in the preview: kneel loop about 8 fps, rise about 3 frames each, swing wind-up / strike / follow-through, slip follows the swing, punch builds to the extended fist.
