# HANDOFF_DONE: Cheap Shot chain + four takedowns (branch alley-cat-moves, Gwent Game, Dec 15 2026)

State: PREVIEW phase. Local commits only, NOT pushed. Full regression gate and perf NOT run (previews go to Ernest first). Pushes later only from /workspace/pub for this branch.

## Done
- Alley Cat to Cheap Shot chain (FFF_CSC), Ch1 and Ch2 once Cheap Shot is unlocked.
  - Window: 0.15x slow motion, 5 s, reach 106 units (about 6 ft), cool desaturated grade, dark vignette, radial edge blur, a ring plus a chevron on each valid man.
  - Camera: frames hero and target in 400 ms (zoom 1 to 1.45, origin kept inside the visible window, so no void).
  - Every marked man is locked (spot and facing) for the whole window.
  - Tap: about 0.3 s dash with afterimages, then the move. No tap: back to normal.
- Moves (F.TD2 via the @@CSC3 block, sources in tools/cheapshot/csc4_*.js, run patch.py):
  - CSAB: Aoi back.
  - CSAF: Aoi front.
  - CSRB: Ryo German suplex; he releases on impact.
  - CSRF: Ryo front catch, stomp and chop.
  - The side comes from facing.
  - Crew: the battle starts on the FINAL IMPACT frame (csSting: push from the current camera, small shake, warm flash 0.26 alpha, 0.12 s hit-stop).
  - Lone man: KO, the full move plays, and he stays down on his own lie art.
- Crew HP = the ambush table x CSK 0.85:
  - back 0.53 (strong 0.64)
  - front 0.68 (outlevelled 0.60, strong 0.77)
- FFF_LOFX keys: cscblur, cscgrade.
- Body types: FFF_BODY (tags plus per-build profiles slim/average/big/short/boss; an untagged key = average), bodytypes.py, coverage.py.
  - Ch1 gate passes: 0 failures, 5 card-rival hc_* keys excluded.

## For the other bot (Ch2 body types are yours, Ernest Dec 15)
1. Tag the key in FFF_BODY.T in index.html as key: [build, ff], or a bare ff for average. The generated tags are in tools/cheapshot/bodytypes_tags.js.
2. Run python3 tools/cheapshot/bodytypes.py to get the table (bodytypes.md / .json / _tags.js).
3. Run python3 tools/cheapshot/coverage.py --ch 2. It writes coverage_ch2.md and exits 1 on failure. --reuse re-tabulates.
   - Keep --ch 1 passing.
   - Put non-overworld prefixes in EXCL.
4. Lab check: LOOK=<key> tools/cheapshot/lab.sh out.png CSAB 15.2,37.2,44.2,60.4
- Ch2 today, for reference only: 110 keys, 260 failures, all "art not drawn" on 65 keys (mostly c2r_*); 45 keys clean.

## Known issues
- Looks with no lie sheet (cafe_stu, stu_tanaka/mori/kimura): in the move they lie flat on their hurt frame, but after a KO the world's own downed body (lieEl) needs <look>_lie, so they vanish. This happens for any KO of them, not just Cheap Shot.
- An Alley Cat's man 1 can vanish from the floor during a long window (the dungeon's own after-KO cleanup).
- Ch1 crew mates who saw man 1 drop turn to look (opn ambKO), so a crewmate who saw it always gets the FRONT move. A back move needs a man who did not see it.
- The purple aura and the "?" on dungeon foes are the game's own (they are there before the chain).
- In captures ambFight is stubbed: crew clips end on the held impact frame.

Clips, sheets and notes: /workspace/cheapshot-review/ (NOTES.md has everything).
