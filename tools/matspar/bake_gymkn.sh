#!/bin/bash
# mat-spar (Dec 7 2026): rebake Ryo's gym strip + kneel sheets (uniform + 13 outfits) with the ryo-walk longer legs (thigh +6, shin +4) and plain
# jacket, so the mat spar (gym + kn + walk idle) keeps one leg length. Needs the ryo-walk bake.html (LEGX) with gym:1,kn:1 in LONGJOBS.
# usage: tools/matspar/bake_gymkn.sh [tree]   (one headless Chromium via /workspace/pwenv)
set -e
T=$(cd "${1:-$(dirname "$0")/../..}" && pwd); TMP=$(mktemp -d)
(cd "$T/tools" && /workspace/pwenv/bin/python3 ryoaoi/bake.py "$TMP" who=ryo of=all jobs=gym,kn | tail -1)
cp "$TMP"/*.webp "$T/world/"; rm -rf "$TMP"; echo "ryo gym/kn rebaked in $T"
