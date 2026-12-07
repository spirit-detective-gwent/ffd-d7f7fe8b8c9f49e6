#!/bin/bash
# runs the Ch2 intro suites against this tree (4x), sequentially. Logs in /workspace/ch2-arrival/shots/suites/
cd /workspace/ch2-arrival
export SITE=/workspace/ch2-arrival PT_SPEED=4
D=/workspace/ch2-arrival/shots/suites; mkdir -p $D
while [ "$(cut -d' ' -f1 /proc/loadavg | cut -d. -f1)" -ge 6 ]; do sleep 10; done
OUT=$D/kame PT_SPEED=1 /workspace/pwenv/bin/python3 tools/ch2arr/probe_kame.py > $D/kame_after.log 2>&1
OUT=$D/pt_fc /workspace/pwenv/bin/python3 tools/fourcorners/pt_fc.py > $D/pt_fc_4x.log 2>&1
PORT=8931 /workspace/pwenv/bin/python3 tools/ch2ov/test_ch2ov.py /workspace/ch2-arrival/index.html > $D/ch2ov_4x.log 2>&1
OUT=$D/loss /workspace/pwenv/bin/python3 tools/ch2arr/flow2.py > $D/playthrough_4x.log 2>&1
echo ALLDONE > $D/done
