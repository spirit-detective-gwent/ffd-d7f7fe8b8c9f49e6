#!/bin/bash
# Rebuild ch1-int's index.html from tools + branch diffs and compare. usage: rebuild_ch1int.sh [commit=HEAD of wt_int]  (needs ~3 min)
# Order = merge order. Hand-edit branches (no tool) are re-applied as `git diff cae5a5c <branch> -- index.html` patches.
set -e
C=${1:-HEAD}; G=/workspace/ch1build/wt_int; D=/tmp/rebuild_ch1int; PY=/workspace/pwenv/bin/python3
rm -rf $D; mkdir -p $D; cd $G; git archive $C | tar -x -C $D
git show 406af7a:index.html > $D/base406.html
for b in aoi-sfx kb-facing ch1-fps journal-map; do git diff cae5a5c $b -- index.html > $D/$b.patch; done
git diff cae5a5c 5fd764e -- index.html > $D/journal-map.patch
git show cae5a5c:index.html > $D/cae.html
cd $D
python3 tools/ch1script/apply.py base406.html            # wave 1: ch1-script + sota-piano + artboss-gone (chunks)
python3 tools/ch1script/chunk_w2h_sotafaces.py           # sota-faces (standalone)
python3 tools/nursedesk/apply.py                         # nurse-desk
python3 tools/faculty/stage/inject_stage.py              # faculty-stage
for b in aoi-sfx kb-facing ch1-fps; do git apply $b.patch; done   # hand-edit branches (D is a git-less dir: use apply --unsafe-paths-free below)
# wave 2
git apply journal-map.patch                              # journal-map e5088df+5fd764e (menu-restore contains them)
python3 tools/menurestore/apply.py index.html            # menu-restore c10c679
python3 tools/menurestore/apt_labels.py index.html       # menu-restore b0bf7df
python3 tools/goike/apply.py                             # goike-nurse (uses kaede_assets.json)
python3 tools/floorcracks/apply.py index.html            # floor-cracks
cp index.html index.pre_ch2ban
python3 tools/ch2ban/apply.py cae.html >/dev/null         # writes index.html from cae5a5c (ch2-ban 5458e6d); capture as patch
cp index.html ch2ban_full.html
diff -u cae.html ch2ban_full.html > ch2ban.patch || true
cp index.pre_ch2ban index.html
patch -s --no-backup-if-mismatch index.html < ch2ban.patch   # ch2-ban (incl. chunk_95_drained.py, chunk_01_version = v6.5.77)
python3 tools/depotfix/apply.py index.html               # depot-seal-fix eb10764 (needs ch2-ban)
python3 tools/musiccred/apply.py index.html              # music-cred
python3 tools/ch1int/nursehome_patch.py index.html       # wave-2 nurseGoHome at the raid end
EXTRA=${EXTRA_STEPS:-}
[ -n "$EXTRA" ] && eval "$EXTRA"
cmp index.html $G/index.html && echo "FULL_PIPELINE_IDENT" || echo "DIFFERS"
md5sum index.html $G/index.html
