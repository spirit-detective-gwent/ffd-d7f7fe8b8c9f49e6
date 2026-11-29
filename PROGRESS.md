# v6568-studentpics PROGRESS
Branch v6568-studentpics off 5a2a5ab, worktree /workspace/v6568/studentpics. Never bump/push/publish.
Goal: replace flat chibi busts portraits/stu_{tanaka,mori,kimura}_{neutral,angry,beaten}.webp with painted busts in the
standard pipeline (GenerateImage 3:4, existing portraits as style refs + sprite as design ref, LANCZOS 360x480, webp q78 m6).
Wiring (PT_HAS / PT_PAINT tut1-3 -> stu_*) already exists from 7124070; no code change expected.
Scratch: /workspace/v6568/review_studentpics/work (ref/, raw/).
## Log
- 15:40 worktree created; pipeline identified.
- 15:45 9 painted busts generated (GenerateImage 3:4; refs saeki_calm, bully2_neutral/angry, saeki_beaten, masa_beaten + stu_*_fig sprites),
  baked by tools/studentpics/bake.py (raws in /workspace/v6568/review_studentpics/work/raw, kept out of repo). Mori beaten wisps faded in bake.
- 15:50 index.html: PT_FREED + ptSceneMood(): every tut1/2/3 scene line is after the spirit is knocked out ("The purple is gone from
  their eyes"), so scene() shows the _beaten (freed) bust; versus/KO/codex keep the possessed neutral/angry busts. ptPreloadScene warms it.
- 15:52 shoot.py: all 7 student lines (after x3, bond fierce/strategic/balanced) -> stu_*_beaten, names right, 0 page errors. Before = old chibi neutral.
- 15:55 tests: check_premark ok, check_v67 ok, check_turn ok, test_portrait_identity 217/217, verify_wired PASS.
- fps Front Gate (6 s windows): branch idle 59.8/60.1, dialog 60.2/60.1 (rerun 60.1/60.1, 60.1/59.9); live idle 60.1/59.9, dialog 60.1/60.1.
- Previews: /workspace/v6568/review_studentpics/sheet_studentpics.png, dialogue/*.png
- 16:00 test_enemyid (opening students' models/names/codex) 133/133 PASS. Done; not bumped, not pushed.
