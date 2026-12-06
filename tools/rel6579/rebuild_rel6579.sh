#!/bin/bash
# rel-6579 rebuild check: f1622a3's index.html (nm-arc-int step 4; already carries rel-6578's 19 release injectors, re-run = no change)
# + the nm-arc-int apply order (idempotent) + bump.py, then cmp against the release commit's index.html.
# usage: rebuild_rel6579.sh [commit=HEAD of /workspace/nm-arc-int/wt]
set -e
C=${1:-HEAD}; G=/workspace/nm-arc-int/wt; D=/tmp/rebuild_rel6579; PY=python3
rm -rf $D; mkdir -p $D; cd $G; git archive $C | tar -x -C $D; git show f1622a3:index.html > $D/index.html; cd $D
for t in takeover nailsturned; do $PY tools/$t/apply.py >/dev/null; done
$PY tools/masadepot/apply.py index.html >/dev/null
for t in wagastealth masastreets nightshift godastreets godabath; do $PY tools/$t/apply.py >/dev/null; done
$PY tools/rel6579/bump.py index.html >/dev/null                                            # v6.5.79 / FFF_BUILD v6579
cmp index.html <(git -C $G show $C:index.html) && echo "REL6579_PIPELINE_IDENT" || echo "REL6579_DIFFERS"
md5sum index.html
