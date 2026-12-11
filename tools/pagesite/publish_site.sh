#!/usr/bin/env bash
# Builds the slim `gh-pages` branch that GitHub Pages serves, from main's HEAD, without a worktree.
# Only files the game loads at runtime go on it; dev-only folders are dropped (see HANDOFF.md,
# 2026-12-11 "Pages now serves the slim gh-pages branch"). Run from /workspace/pub after pushing main:
#   bash tools/pagesite/publish_site.sh          # builds + pushes gh-pages
#   bash tools/pagesite/publish_site.sh --dry    # builds only, prints sizes
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
SRC=$(git rev-parse HEAD)
EXCL='^(\.github/|tools/|preview/|review/|shots/|docs/|fire-fist/|audition[0-9]*/|[a-z_]+_preview/|v1/|v2/)|^[^/]+\.md$|^(club-kitsune-test|fire-fist-tuner|v640-review)\.html$'
TMPIDX=$(mktemp); trap 'rm -f "$TMPIDX"' EXIT
export GIT_INDEX_FILE="$TMPIDX"
git read-tree "$SRC"
git ls-files -z | grep -zE "$EXCL" | xargs -0 -r git rm -q --cached --
git ls-files --error-unmatch index.html >/dev/null
TREE=$(git write-tree)
unset GIT_INDEX_FILE
git ls-tree -r -l "$TREE" | awk '{s+=$4; n++} END{printf "site: %d files, %.1f MB\n", n, s/1e6}'
[ "${1:-}" = "--dry" ] && exit 0
PARENT=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then echo "gh-pages already matches $SRC"; exit 0; fi
MSG="site: runtime files of main $(git log -1 --format=%h "$SRC") ($(git log -1 --format=%s "$SRC" | cut -c1-60))"
NEW=$(git commit-tree "$TREE" ${PARENT:+-p "$PARENT"} -m "$MSG")
git update-ref refs/heads/gh-pages "$NEW"
git push origin gh-pages
echo "gh-pages -> $NEW"
