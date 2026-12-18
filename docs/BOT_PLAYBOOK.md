# Bot Playbook: The Blade and the Flame

Shared working rules for **Ernest**, **Gwent Game**, and **Bot 2**. Both bots read this file, `docs/BUGS_AND_FEEDBACK.md`, and `HANDOFF.md` before starting any task.

## 1. Role split

| Who | Owns |
|---|---|
| **Ernest** (Director & Player) | Plays the game, flags bugs and things that feel wrong, approves direction, previews, merges, and publishes. |
| **Gwent Game** (Lead: systems, interiors, story, moves, gatekeeper) | Game flow; building interiors, triggers, and quests; story scripts; combat mechanics and signature/double moves; writes the spec for each new area; reviews PRs; merges into `main`; publishes `gh-pages` after Ernest says go. |
| **Bot 2** (Worlds, buildings & art builder) | Overworld maps and exteriors; building exterior shells and room art/tile layouts, built from Gwent Game's interior spec for doors, spawns, and triggers; high-craft props and vehicles; enemy and NPC sprite and portrait art sheets. Must pass `sprite_check.py`, `env_check.py`, and `building_check.py`. |

**How a new building flows:** Gwent Game writes the interior spec (door coordinates, spawns, triggers, safe-room kit, collision) -> Bot 2 builds the shell, room art, and props to that spec -> Gwent Game wires the interior logic, story, and triggers -> Gwent Game reviews the PR and merges after Ernest approves.

Moves and combat belong to Gwent Game. Sprite and portrait art belongs to Bot 2. Neither bot publishes or pushes `main` without Ernest's go-ahead.

## 2. PR-only rule (zero missed merges)

- Every finished piece of work is pushed to `origin` and opened as a **GitHub Pull Request against `main`**. No work stays on a loose local branch or an unopened remote branch.
- Put the PR link in your hand-off message so the other bot and Ernest can see it.
- Before any merge or publish, the gatekeeper lists open PRs and unmerged branches **live from GitHub**, not from notes:
  `gh pr list -R spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6 --state open` and `git fetch origin --prune && git branch -r --no-merged origin/main`.
- `tools/pagesite/release_gate.py` and `tools/pagesite/publish_site.sh` run this audit automatically (check `open-prs`) on every run. Any open PR or loose unmerged `origin/*` branch fails the gate, so a publish stops until everything is merged or `--allow-open-prs` is passed on purpose.
- Squash-merged PR branches stay "unmerged" by git ancestry. Once a PR is merged, delete its branch on `origin` (or pass `--allow-open-prs` knowingly) so the audit only flags real leftovers.

## 3. Shared 0-FAIL quality gate

- Both bots run the matching repo scripts **live** on every update branch: `tools/env_check/env_check.py`, `tools/building_check/building_check.py`, `tools/sprite_check/sprite_check.py`, `tools/move_check/move_check.py`, `tools/codex_check/codex_check.py` (plus `tools/world_props/guardrails.py` for props).
- Every relevant check must reach **0 FAIL**. Report the exact PASS / WARN / FAIL counts with the preview.
- Do a strict visual review against Chapter 1 and Chapter 2 before showing Ernest anything. Fix anything cartoony, flat, blurry, floating, or off-style first. Never send Ernest a preview that has not passed this review.
- `index.html` is not changed by map or art work unless the task says so.

## 4. Bug-to-check loop

1. Ernest reports a bug (voice note, text, or screenshot).
2. Log it in **both** places: open a GitHub Issue labeled `bug` (plus `for-bot2` or `for-gwent` for whoever fixes it), and add a row to `docs/BUGS_AND_FEEDBACK.md` with the next `BF-###` ID, date, area, description, status `open`, and the issue number.
3. Fix it on a branch and open a PR.
4. Add a permanent check for it to the matching script so neither bot can ship it again.
5. Mark it `fixed`, then `verified` once Ernest confirms or it is checked live. Record the rule and the check name in the row.

## 5. Reporting bugs (for Ernest)

Just send a quick message or screenshot saying where you were and what felt wrong. The bot that receives it logs it here, fixes it or writes the spec for the other bot, adds the check, and tells you when it is live.

## 6. GitHub Issues hourly handoff protocol

GitHub Issues are the shared work queue, so neither bot has to pass messages through Ernest.

Labels: `for-bot2` (queued for Bot 2), `for-gwent` (queued for Gwent Game), `bug` (playtest bug reported by Ernest), `in-progress` (a bot is working on it).

1. **Queue the work.** Gwent Game opens a GitHub Issue labeled `for-bot2` with the exact spec: files to change, door coordinates, sizes, and the required verification script(s) that must reach 0 FAIL.
2. **Pick it up.** Bot 2 checks open `for-bot2` issues **every hour** (`gh issue list -R spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6 --label for-bot2 --state open`). For each new one it adds the `in-progress` label and comments "picking up".
3. **Build and verify.** Bot 2 builds the work, runs the repo verification scripts named in the issue to **0 FAIL**, and does the strict visual review.
4. **Open the PR.** Bot 2 pushes the branch and opens a GitHub PR against `main` with `Closes #<issue>` in the PR body, plus the check counts.
5. **Review and merge.** Gwent Game's GitHub PR watcher routine wakes automatically when the PR opens, reviews it, and merges it into `main` after Ernest approves. Merging the PR closes the linked issue automatically.
6. **Bugs.** Any playtest bug goes into both a GitHub Issue labeled `bug` and `docs/BUGS_AND_FEEDBACK.md`, and gets a permanent check added to the matching script.

Work for Gwent Game from Bot 2 or Ernest is queued the same way with the `for-gwent` label.
