# Hanabi Shot / Senko Arc polish pass: progress (t4455u review)

Updated Dec 17 2026 03:2x ET.

Done
- Drawn crew reaction sheets hbr_<look>.webp (5x3: stagger, buckle, spin; flat and held), react.html + react_bake.py; sprite_check 0 FAIL, no exemptions.
- FIX: the puppet now finds the drawn sheet from the walk-sheet FILE name (c2_boso / c2_bosoD stand on c2_bosoK1 / c2_bosoK2 art). Before this fix every man fell back to the old tilted plank. Event world:hb2:pup:<look> confirms it (both moves now show c2_bosoK1, c2_bosoK1, c2_bosoK2).
- Ryo hbs poses redrawn (coil, scrape, follow-through, knuckles-to-mouth blow, shake-out), outfit sheets rebuilt; bigger chest burst.
- Re-recorded /tmp/recR and /tmp/recA after the fix and viewed the frames: articulated falls, all men flat and held until the cut-in.
- sprite_check on hbr + ryo/aoi move sheets: 30 files, 0 FAIL, 0 exempt.
- codex --static / --quick: 1 FAIL (K6), which is an environment problem: pwenv has no PIL, so the portraits can't be read. Rerun with PYTHONPATH=/usr/local/lib/python3.13/dist-packages.
- Hi perf: Ryo 59.4 / 60.0 fps, Aoi about 58.9 fps (2 frames at 33 ms).

Next
- Run the calibrated low-tier 6s model in the background: perf_hb S6WIN + p6s split (PYTHONPATH=/workspace/gate-v6multi/perf/tools/p6s/site FFF_PROFILE=6s FFF_TRACE TIER=lo RATE=1). The raw RATE=10 numbers are not the model (idle is 14 fps too).
- Rerun codex with PIL on the path; run the syntax gate (hanabi-review/work/chk.js).
- Final stills, frame sheets and clips go into /workspace/hanabi-review (and its aoi/ folder), overwriting the old ones; then update the docs and commit.

Update 03:5x ET
- Codex (with PIL on the path): --static 0 FAIL (2 WARN, 16 PASS); --quick 0 FAIL (2 WARN, 19 PASS). Syntax gate (chk.js): 9 blocks, 0 bad.
- Low-tier 6s model (p6s split, lo tier). Now: Ryo est6s_med 23.7 ms, fps6s 23.7, over33 19; Aoi 22.1 ms, 23.7, 21. Baseline 35f2acf3 (planks, before the drawn sheets): Ryo 23.8 ms, 24.5, 17; Aoi 23.7 ms, 24.0, 21. The drawn reactions cost about nothing; the model sits at the same level either way. Raw lo with RATE=1 (6s viewport): 30.0 fps, 0 over budget.
- rec_hb.py now logs rb (the hero's box) for crops. Re-recording recR / recA / recF (LV2) in the background (/tmp/hb_rec.sh, done marker /tmp/hb_rec.done).

Update: deliverables done
- Re-recorded recR, recA and recF (LV2 Grand Finale) and viewed every frame on follow-crop sheets plus a hero zoom. All 3 men use their drawn sheets in each recording, fall in one motion, and lie flat and held until the cut-in.
- Overwritten in /workspace/hanabi-review: ryo_hanabi_{realspeed,halfspeed,grandfinale_realspeed}.mp4, ryo_hanabi_frame_sheet.png, stills/ryo_1..8; aoi/aoi_senko_{realspeed,halfspeed}.mp4, aoi/aoi_senko_frame_sheet.png, aoi/stills/aoi_1..7. Scripts are in hanabi-review/work (follow.py, deliver.py).
- Docs: AMBUSH_SCRIPT ryo_hbs steps and the new "Gang openers: crew reactions" section; NOTES (reaction sheets, low-tier burst count, FFF_HBR_OFF, 6s model).
State: complete, nothing pushed.

Pass 2 (review of the flat-held stills; 03:3x ET)
- Buckle end frame (9) redrawn: toes pointed back, legs and chest on the ground, arms flat past the head, so no propped boots or push-up plank. All 8 sheets rebaked; sprite_check 8 hbr files 0 FAIL, 0 exempt.
- Landing scatter (hanabi2.js SCAT: stagger +18/-7, buckle -16/-15, spin -8/+13 px; the shadow and depth order follow).
- Senko Arc: Aoi lifted to z 69990 (above the puppets) and her stop moved to STOP_X 96 px past the last man (was GAP+26 = 60).
- Next: re-record recR/recA (nohup /tmp/hb_rec.sh), view, retune, then the checks, clips, stills and sheets.
- Retuned after viewing: SCAT stagger [30,-10], buckle [-16,-15], spin [-30,16]; STOP_X 150. Re-recorded recR, recA and recF and viewed every frame: three separate bodies, upper man fully prone, Aoi in front and clear from the stop through the cut-in.
- Checks: sprite_check 30 files 0 FAIL 0 exempt (and the 8 hbr sheets against their walk sheets: 0 FAIL); syntax gate 9 blocks 0 bad; hi perf Ryo 60.0/60.0, Aoi 58.9/59.5 fps.
- Deliverables re-made: all clips, both frame sheets, all stills (hanabi-review/work/deliver.py; Aoi crops now follow the crew plus her stop spot).
State: pass 2 complete, nothing pushed.
