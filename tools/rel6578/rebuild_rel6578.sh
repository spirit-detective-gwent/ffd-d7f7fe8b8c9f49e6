#!/bin/bash
# rel-6578 full rebuild: ch1-int pipeline (rebuild_ch1int.sh recipe at 1d68163) + every release branch's injector, in merge order,
# then cmp against rel-6578's index.html.  usage: rebuild_rel6578.sh [commit=HEAD of /workspace/rel-6578/wt]   (~5 min)
set -e
C=${1:-HEAD}; G=/workspace/rel-6578/wt; B=/tmp/rebuild_rel6578_base; D=/tmp/rebuild_rel6578; PY=python3
AS=tools/rel6578/asset_sync.py
# 1) ch1-int base, via its own recipe (private tmp dir so it can't clash with other runs)
sed -e "s#D=/tmp/rebuild_ch1int#D=$B#" -e 's#G=/workspace/ch1build/wt_int#G=/workspace/ch1build/wt_int; C=1d68163#' \
  /workspace/ch1build/wt_int/tools/ch1int/rebuild_ch1int.sh > /tmp/rebuild_rel6578_base.sh
bash /tmp/rebuild_rel6578_base.sh | tail -3
cmp $B/index.html <(git -C $G show 1d68163:index.html) && echo "BASE_IDENT_1d68163"
# 2) release steps on top
rm -rf $D; mkdir -p $D; cd $G; git archive $C | tar -x -C $D; cp $B/index.html $D/index.html; cd $D
$PY tools/bando/patch_kit.py . >/dev/null; $PY tools/bando/patch_trip.py . >/dev/null      # bando-run
$PY tools/aoisfx2/wire_v2.py . >/dev/null;  $PY $AS aoi-sfx-v2 index.html                  # aoi-sfx-v2
$PY tools/r2redraw/apply.py . >/dev/null                                                   # r2-redraw
$PY tools/goukifall/apply.py index.html >/dev/null                                         # gouki-collapse
$PY tools/strikerules/apply.py index.html >/dev/null                                       # strike-rules
$PY tools/gymsidebar/apply.py index.html >/dev/null                                        # gym-sidebar (after strike-rules)
$PY tools/goukipa/apply.py index.html >/dev/null;  $PY $AS gouki-pa index.html             # gouki-pa (+ brown-eye sprites)
$PY tools/hudswitch/apply.py index.html >/dev/null                                         # hud-switch
$PY tools/sotaeyeflash/apply.py index.html >/dev/null                                      # sota-eyeflash
$PY tools/gouki-r2show/apply.py index.html >/dev/null                                      # gouki-r2show
$PY tools/embergouki/apply.py index.html >/dev/null                                        # ember-gouki
$PY tools/goukiending/apply.py index.html >/dev/null                                       # gouki-ending
$PY tools/chasehandoff/apply.py index.html >/dev/null                                      # chase-handoff (after sota-eyeflash)
$PY tools/goukibond/apply.py index.html >/dev/null                                         # gouki-bondchoice (after chase-handoff)
$PY tools/ryobounce/apply.py index.html >/dev/null                                         # ryo-bounce
$PY tools/exitsfx/apply.py index.html >/dev/null                                           # exit-sfx
$PY tools/roombg/apply.py index.html >/dev/null                                            # roombg-fix (Ch2)
$PY tools/fourcorners/apply.py index.html >/dev/null                                       # four-corners (Ch2, separable)
$PY tools/nofoxfire/apply.py index.html >/dev/null                                         # no-foxfire LAST
$PY tools/rel6578/bump.py index.html >/dev/null                                            # v6.5.78 / FFF_BUILD v6578
cmp index.html $G/index.html && echo "REL6578_PIPELINE_IDENT" || echo "REL6578_DIFFERS"
md5sum index.html $G/index.html
