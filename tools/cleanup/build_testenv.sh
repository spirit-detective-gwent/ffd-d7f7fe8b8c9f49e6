#!/bin/bash
# (Re)build /workspace/fff-testenv, the one stable place the harness scripts point at (sun2-cleanup).
#   live/  detached git worktree of the build that is live on main (live reference + default tree)
#   ext/   out-of-repo harness code (hhtools, corners h.py, jin t_*.py, verify_wired, sh.py ...); backup in
#          /workspace/cleanup-notes/fff-testenv-ext.tgz
#   out/   default output dirs for shots/logs (safe to wipe); work/ art-pipeline scratch inputs
# usage: build_testenv.sh [commit]   (default origin/main). After each release: build_testenv.sh <new live commit>
set -e
R=/workspace/ffd; T=/workspace/fff-testenv; C=${1:-origin/main}
mkdir -p $T/out $T/work
if [ -e $T/live/.git ]; then git -C $T/live checkout -q --detach $C; else git -C $R worktree add --detach $T/live $C; fi
[ -d $T/ext ] || tar xzf /workspace/cleanup-notes/fff-testenv-ext.tgz -C $T
for l in rc6565/h/alleycat/wt rc6565/h/corners/live rc6565/h/corners/wt rc6565/h/evolvemusic/wt rc6565/h/herbalist/live rc6565/h/herbalist/wt rc6565/h/ngptracker/wt; do
  mkdir -p $(dirname $T/ext/$l); ln -sfn $T/live $T/ext/$l; done
echo "fff-testenv live at $(git -C $T/live rev-parse --short HEAD)"
