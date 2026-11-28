# tools/students (v6.5.68 GGD, phase 1: previews only, NOT wired)
New handmade cel art for the three opening-fight foes (tut1/2/3), ordinary possessed Kitsune Ridge students in plain gakuran:
- stu_tanaka = Tanaka Kenji: bully4 skeleton slimmed to 0.93, swept black hair.
- stu_mori = Mori Kenta: bully4 skeleton, brown bowl cut, round glasses.
- stu_kimura = Kimura Goro: bully2 heavy skeleton, buzz cut, bare fists (no wraps).
head.py draws the heads (4 facings, vector shapes at 6x, boxed down); body.py repaints the hoodie/tee to a closed gakuran
with gold buttons + white collar edge and swaps the head; bake.py builds _walk, _fig, _map from the extracted bully sheets
(python3 /workspace/v6568/extract.py '^bully[124]' to re-extract into /workspace/v6568/ext). Output in baked/.
shoot.py renders the opening with --swap (preview only: overrides IMG bully1/4/2 at run time, nothing changes in index.html).
Phase 2 (after Erik OKs the art): the other sheets (_run, _hurt, _kn, _rise, _lie, _down, _cfig, _ckfig, _kneel_fig,
_kneel_map, roster _fig_hurt/_fig_down, codex/card art), new keys + KN_ART/KN_NM/CARD_DATA names, update tools/enemyid/test_enemyid.py.
