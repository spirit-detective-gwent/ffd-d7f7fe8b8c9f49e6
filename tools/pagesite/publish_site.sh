#!/usr/bin/env bash
# Builds the slim `gh-pages` branch that GitHub Pages serves, from main's HEAD, without a worktree.
# Only files the game loads at runtime go on it; dev-only folders are dropped (see HANDOFF.md,
# 2026-12-11 "Pages now serves the slim gh-pages branch"). Run from /workspace/pub after pushing main:
#   bash tools/pagesite/publish_site.sh          # release gate, then build + push gh-pages
#   bash tools/pagesite/publish_site.sh --dry    # release gate, then build only, print sizes
#   bash tools/pagesite/publish_site.sh --manifest tools/pagesite/release_manifest.json
#   bash tools/pagesite/publish_site.sh --dry --people --balance --music
#   bash tools/pagesite/publish_site.sh --dry --allow-open-prs   # open PRs / unmerged branches = WARN
# The gate always audits open GitHub PRs and loose unmerged origin/* branches (open-prs).
# Any finding fails the gate, so nothing ready to merge is left behind, unless --allow-open-prs.
# The release gate (tools/pagesite/release_gate.py) runs first, against HEAD. If it exits
# non-zero, this script stops immediately and does not update or push gh-pages.
set -euo pipefail

DRY=0
MANIFEST=""
GATE_ARGS=()
abspath() {
  python3 -c 'import os, sys; print(os.path.abspath(sys.argv[1]))' "$1"
}
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry)
      DRY=1
      shift
      ;;
    --manifest)
      if [[ $# -lt 2 || -z "${2:-}" || "$2" == --* ]]; then
        echo "publish_site: --manifest needs a path" >&2
        exit 2
      fi
      MANIFEST="$2"
      shift 2
      ;;
    --manifest=*)
      MANIFEST="${1#--manifest=}"
      if [[ -z "$MANIFEST" ]]; then
        echo "publish_site: --manifest needs a path" >&2
        exit 2
      fi
      shift
      ;;
    --buildings)
      if [[ $# -lt 2 || -z "${2:-}" || "$2" == --* ]]; then
        echo "publish_site: --buildings needs a comma-separated list" >&2
        exit 2
      fi
      GATE_ARGS+=(--buildings "$2")
      shift 2
      ;;
    --buildings=*)
      GATE_ARGS+=(--buildings "${1#--buildings=}")
      shift
      ;;
    --allow-open-prs)
      GATE_ARGS+=("$1")
      shift
      ;;
    --people|--balance|--music|--full)
      GATE_ARGS+=("$1")
      shift
      ;;
    *)
      echo "publish_site: unknown argument: $1" >&2
      exit 2
      ;;
  esac
done

# Resolve the manifest before cd, so a relative path is the caller's path.
if [[ -n "$MANIFEST" ]]; then
  MANIFEST="$(abspath "$MANIFEST")"
  GATE_ARGS+=(--manifest "$MANIFEST")
fi

cd "$(git rev-parse --show-toplevel)"

PY=python3
if [[ -x /workspace/pwenv/bin/python3 ]]; then
  PY=/workspace/pwenv/bin/python3
fi
# A non-zero gate aborts here, before the temporary index, gh-pages ref, or push.
if ((${#GATE_ARGS[@]})); then
  "$PY" tools/pagesite/release_gate.py "${GATE_ARGS[@]}"
else
  "$PY" tools/pagesite/release_gate.py
fi

SRC=$(git rev-parse HEAD)
EXCL='^(\.github/|tools/|src/|preview/|review/|shots/|docs/|fire-fist/|audition[0-9]*/|[a-z_]+_preview/|v1/|v2/)|^[^/]+\.md$|^(club-kitsune-test|fire-fist-tuner|v640-review)\.html
TMPIDX=$(mktemp); trap 'rm -f "$TMPIDX"' EXIT
export GIT_INDEX_FILE="$TMPIDX"
git read-tree "$SRC"
git ls-files -z | grep -zE "$EXCL" | xargs -0 -r git rm -q --cached --
git ls-files --error-unmatch index.html >/dev/null
TREE=$(git write-tree)
unset GIT_INDEX_FILE
git ls-tree -r -l "$TREE" | awk '{s+=$4; n++} END{printf "site: %d files, %.1f MB\n", n, s/1e6}'
if [[ "$DRY" == 1 ]]; then
  exit 0
fi
PARENT=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then echo "gh-pages already matches $SRC"; exit 0; fi
MSG="site: runtime files of main $(git log -1 --format=%h "$SRC") ($(git log -1 --format=%s "$SRC" | cut -c1-60))"
NEW=$(git commit-tree "$TREE" ${PARENT:+-p "$PARENT"} -m "$MSG")
git update-ref refs/heads/gh-pages "$NEW"
git push origin gh-pages
echo "gh-pages -> $NEW"

TMPIDX=$(mktemp); trap 'rm -f "$TMPIDX"' EXIT
export GIT_INDEX_FILE="$TMPIDX"
git read-tree "$SRC"
git ls-files -z | grep -zE "$EXCL" | xargs -0 -r git rm -q --cached --
git ls-files --error-unmatch index.html >/dev/null
TREE=$(git write-tree)
unset GIT_INDEX_FILE
git ls-tree -r -l "$TREE" | awk '{s+=$4; n++} END{printf "site: %d files, %.1f MB\n", n, s/1e6}'
if [[ "$DRY" == 1 ]]; then
  exit 0
fi
PARENT=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then echo "gh-pages already matches $SRC"; exit 0; fi
MSG="site: runtime files of main $(git log -1 --format=%h "$SRC") ($(git log -1 --format=%s "$SRC" | cut -c1-60))"
NEW=$(git commit-tree "$TREE" ${PARENT:+-p "$PARENT"} -m "$MSG")
git update-ref refs/heads/gh-pages "$NEW"
git push origin gh-pages
echo "gh-pages -> $NEW"
