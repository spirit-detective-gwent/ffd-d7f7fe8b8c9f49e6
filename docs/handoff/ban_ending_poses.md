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
- `sources/`: the generated pose drawings the new frames were built from (kneel, rise, swing, slam, Ryo punch).
- `overview_ban_ending_poses.png`: every new frame at 2x beside the existing in-game sprite it should match.
- `preview_ban_ending_1x.mp4`: 1x animated preview at 390x844, staged as Bot 2 described (lift gate background, Aoi off to the side). Staging only.

## Placement

- Ban frames: feet / lowest pixel on row 264, the same baseline as `enforcer_idle`, `enforcer_hurt` and `enforcer_down`. Seated and kneeling frames sit on the same row.
- Ryo frames: feet on row 260, the same baseline as `ryo_walk` row 3.
- Each frame is anchored the same way as the existing sheets (208x272 cell, character centred).

## Notes for Bot 2

- No dark is drawn on Ban and no fire is drawn on Ryo's fist, as requested. Add both with the effects already in the game.
- Pose 6: frame 0 is the hit (arms flung out, still standing), frames 1 and 2 are Ban sitting with his back to the gate sliding down (arms still out, getting lower), frame 3 is him settled on the floor. Frame 3 is the same drawing as pose 7 frame 0.
- Pose 6 reads more as "knocked back and dropping to the floor" than as being thrown into the gate. A generated thrown-back version was tested and rejected because its face (blue eyes, different shading) did not match Ban's existing face.
- Pose 2 frame 2 had a stray grey sliver beside Ban's left shoulder (viewer's right); it was removed.
- Suggested timing is in the preview: kneel loop about 8 fps, rise about 3 frames each, swing wind-up / strike / follow-through, slip follows the swing, punch builds to the extended fist.
