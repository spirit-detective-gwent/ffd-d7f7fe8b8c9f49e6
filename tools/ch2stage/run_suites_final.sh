#!/bin/bash
# four suites at 4x against this tree
T=/workspace/ch2-arrival-582; D=$T/shots/suites/final4x; cd $T
export SITE=$T PT_SPEED=4
OUT=$D/pt_fc /workspace/pwenv/bin/python3 tools/fourcorners/pt_fc.py > $D/pt_fc_4x.log 2>&1
PORT=8941 /workspace/pwenv/bin/python3 tools/ch2ov/test_ch2ov.py $T/index.html > $D/ch2ov_4x.log 2>&1
OUT=$D/play /workspace/pwenv/bin/python3 tools/ch2arr/flow2.py > $D/flow2_4x.log 2>&1
OUT=$D/stuck /workspace/pwenv/bin/python3 tools/ch2arr/test_stuck.py > $D/stuck_4x.log 2>&1
echo DONE > $D/done
