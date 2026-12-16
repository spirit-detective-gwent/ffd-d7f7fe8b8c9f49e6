#!/bin/bash
# lab.sh OUT MOVE FRAMES : zoomed pose sheet (5x around the pair); env OX WW OY HH COLS
cd "$(dirname "$0")"; WW=${WW:-150}; HH=${HH:-100}; Z=5 OX=${OX:-95} OY=${OY:-92} WW=$WW HH=$HH CW=$((WW*5)) CH=$((HH*5)) COLS=${COLS:-3} timeout 300 /workspace/pwenv/bin/python3 cslab.py "$@" 2>&1 | tail -1
