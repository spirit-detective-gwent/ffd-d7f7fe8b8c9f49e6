# Update 2: Chapter File Split — PR & Handoff Notes

## Step 8 rewording (for PR body and HANDOFF note)

> Run `node --check` on the inline scripts, then run the related checks: `check_assembled.py`, the scope guard self-test, the room snapshot check, the walk-in check and `perf_baseline_check`. Put the results in the PR. Gwent Game runs the full release gate once per release.

## Post-Update 1 (v6.7.56) rebase & regeneration procedure

The parts currently on `bot2/update2-chapter-split` are a throwaway trial split against v6.7.55 (`17f1a67e`). Once Update 1 (v6.7.56) is live on `origin/main`:

1. `git fetch origin && git rebase origin/main`
2. Regenerate parts & manifest from the new `index.html` (never hand-carry parts):
   `python3 tools/chapter_split/split.py --source index.html --owners src/game/owners.json`
   (If any anchor changed in Update 1, `split.py` stops and names it; update that anchor in `src/game/owners.json`.)
3. Regenerate the broad rewrap list:
   `python3 tools/chapter_split/rewrap_list.py`
4. Verify:
   - `python3 tools/chapter_split/check_assembled.py`
   - `python3 tools/chapter_split/test_scope_guard.py`
   - `node tools/chapter_split/check_scripts.js`
   - `/workspace/pwenv/bin/python3 tools/scene_check/room_snapshot_check.py --walk-in --site .`
   - `/workspace/pwenv/bin/python3 tools/perf_check/perf_baseline_check.py --site .`
5. Bump version strings to v6.7.57 (in parts + re-assemble) and open PR starting with `## Ernest-approved changes`.
