# Arrival staging: open items for the other bot (ch2-arrival-582, HEAD 190b7c5)
Erik accepted the arrival scenes as they stand for tonight's release and asked to STOP fixing. Nothing below was fixed after that.
Paths are relative to /workspace/ch2-arrival-582 unless absolute. Speeds: clips marked 1x/3x/4x were recorded at that harness speed.

## Tree state
- No uncommitted game-code changes. index.html and tools/ch2stage/block.js are clean at 190b7c5.
- 190b7c5 = WIP: the bump's Tetsu look-back is now timed from the contact (STG.bumpT) instead of a flat 5600 ms after cine1 starts. Syntax OK, never recorded, so it is unverified.
  If it misbehaves, revert just that timing line in tools/ch2stage/block.js (STG.bump).

## Items
1. Genji door framing, fierce and strategic
   - Status: checked by frames only, in 3x clips. The exit plays with no dialog and the exit narration box is at the top, clear of the door. Not re-checked at 4x.
   - Clips: shots/stage/video/genji_fierce_docktop_3x.mp4 (exit ~85.6-87.2 s), shots/stage/video/genji_strategic_docktop_3x.mp4 (~83.9-84.7 s), shots/stage/video/genji_balanced_docktop_3x.mp4 (~79.3-80.8 s)
   - Stills: shots/stage/review/genji_door_fierce_docktop_3x.png, shots/stage/review/genji_door_strategic_docktop_3x.png, shots/stage/review/genji_door_balanced_docktop_3x.png
   - Code: tools/ch2stage/block.js dlgTop() and STG.genjiOut (walkDoor calls dlgTop(1)); stgClear() restores the bottom dock.

2. "x30" HUD label
   - Status: it is the money counter "¥30" (yen 30) under Ryo's portrait. Normal HUD, not a debug label. No fix needed.
   - Seen in shots/stage/review/genji_door_strategic_docktop_3x.png, top-left.

3. Bump: clench close-up and Tetsu look-back (190b7c5 unrecorded)
   - Observed in shots/stage/video/bump_1x.mp4: the dark flash shows (~40 s). No visible camera push or 2.9x clench close-up; the characters stay small, like the normal overworld scale.
     The clench pose (world/ch2s_ryo_clench.webp) is subtle at game scale. Tetsu passing Ryo and the look-back happen around 50-52 s, after the dialog, at small scale, and are easy to miss.
   - 4x clip after 190b7c5: shots/stage/video4x/bump_4x.mp4 (log shots/stage/video4x/bump.log, beat done, 0 console errors). NOT reviewed.
   - Code: tools/ch2stage/block.js STG.bump (shot([r,ch],2.1), shot([r],2.9) clench close-up, and the cine1 row that walks Tetsu and plays tetsu_look). Camera: FFF_SCAM.shot in index.html (still() disables it).

4. Bump STALL in the log
   - shots/stage/video/bump.log ~20:06:51: STALL {'cut': False, 'dlg': False, ..., 'hide': ['hidden','hidden']}.
   - Likely a harness false alarm: flow_stage.py run_beat logs STALL after 25 polls with no dialog, and the staged bump action runs with no dialog. The run finished and passed with 0 errors.
     "hide hidden" = the sprites are swapped for pose elements (hold()). Worth confirming in the 4x clip that nothing is actually stuck.

5. blk_won: run-back and help pose
   - shots/stage/video/blk_won_1x.mp4: Aoi is down/low on the left ~9-12.5 s, Ryo runs back ~13.4-14.0 s, and the pair_help pose shows ~14.2-15.6 s. All at small scale, and the foreground lanterns overlap the lower bodies.
     The three guards closing on Aoi are not clearly readable in the frames I saw.
   - 4x clip: shots/stage/video4x/blk_won_4x.mp4 (log shots/stage/video4x/blk_won.log). NOT reviewed.
   - Code: tools/ch2stage/block.js STG.blockLoss -> wonBranch (pairs A/B/C; C = Ryo runs back + poseEl('pair_help')).

6. wake3 (three-day wake)
   - Not verified. 4x clip: shots/stage/video4x/wake3_4x.mp4 (log shots/stage/video4x/wake3.log, beat done, 0 errors). NOT reviewed.
   - Risk: wake3 does not set STG.pre, so the gymWake black-screen pre-pose hook doesn't run for it. Its `set` row (wakeSet) runs as the first scene row, so a standing Ryo may show before the cot is set (same bug Erik flagged on wake_enf).
   - Code: tools/ch2stage/block.js STG.wake3; index.html gymWake (the pre hook) and threeDays().

7. Block-loss wake
   - Issue seen in shots/stage/video/blk_lost_1x.mp4 ~10.2-10.5 s: after the fade, the gym shows Ryo, Aoi and Genji STANDING with no cot. The cot, Ryo lying on it and Aoi seated only appear ~10.6-10.7 s.
     Review strip: shots/stage/review/wakes/D.png (frames 10.1-11.1).
   - 4x clip shots/stage/video4x/blk_lost_4x.mp4 is BROKEN (261 bytes), because the harness moved the wrong file. Use the 1x clip above.
   - Likely code: tools/ch2stage/block.js STG.wakeBlk sets STG.pre, but the callback of the preceding sc(R.STG.blockLoss...) calls stgClear() right before gymWake(...), which probably wipes STG.pre before the black-screen hook runs. index.html ~81104.

8. "!" markers
   - Only the enforcer and Block-guard markers were confirmed earlier. Vending, lookout and Ban markers were not checked in stills.
   - Code: tools/ch2stage/block.js mk() / stgMarks() (marker class "qmark sqw").

9. wake_enf sit-up beat re-record
   - The clearer sit-up (sitUp2 to the half-raised frame 2, Genji steps toward the cot) is committed in ca1bc4f but NOT recorded. shots/stage/video/wake_enf_1x.mp4 is the older, approved cot scene.
   - Code: tools/ch2stage/block.js STG.wakeEnf, rule /Ryo tries to sit up\. Genji presses/.

10. Suites at 4x (run on HEAD 190b7c5, logs in shots/suites/final4x/)
    - pt_fc: 62/65. FAILS: 'lesson follows' (NEW: it PASSED on the earlier base and mine runs), 'fifth (solo): scene ran (roofTold)' and 'fifth (crew): scene ran (roofTold)' (both pre-existing, also on base).
    - test_ch2ov: 24/26. The 2 fails are the known "new balanced Ryo line" checks, same as base.
    - flow2 play-through: reached the end (hbDone True, sent 1), 0 errors, no FAIL lines.
    - test_stuck: PASS (Hunting Ban ticked, Stop Punk Tetsu started), 0 errors.
    - No 1x rerun of the 'lesson follows' failure was done (stopped). Please rerun pt_fc at 1x to see if 'lesson follows' is real.
    - Suite runner: tools/ch2stage/run_suites_final.sh ; beat recorder at 4x: tools/ch2stage/run_4x_beats.sh

## Temp dirs (not deleted)
/tmp/snap_genji, /tmp/ef, /tmp/gv2 (its balanced clip is copied to shots/stage/video/genji_balanced_docktop_3x.mp4), /workspace/genji_rec, /workspace/genji_chk
