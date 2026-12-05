#!/bin/bash
# usage: mt.sh NAME [order: A = mine after everything, B = mine before gouki-ending/r2show]  -> merge tree /workspace/gouki-bondchoice/mt_NAME
NAME=$1; ORD=${2:-A}; MT=/workspace/gouki-bondchoice/mt_$NAME
cd /workspace/gouki-bondchoice/wt && git worktree prune
[ -d $MT ] && git worktree remove --force $MT
git worktree add --detach $MT 1d68163 -f >/dev/null 2>&1; cd $MT
G="git -c user.email=x@x -c user.name=x"
for c in 21b3271 d3ba592 29049fa; do $G merge --no-edit $c >/dev/null 2>&1 || { echo "MERGE-CONFLICT $c"; git status --short | head -3; exit 1; }; done
echo "tree: $(git log --oneline -1 | cut -c1-60)"
for d in gouki-ending; do mkdir -p tools/goukiending; cp /workspace/gouki-ending/wt/tools/goukiending/*.py tools/goukiending/; done
cp /workspace/gouki-ending/wt/world/gouki_medal.webp /workspace/gouki-ending/wt/world/gouki_kn_palm.webp world/ 2>/dev/null
cp -r /workspace/gouki-bondchoice/wt/tools/goukibond tools/; cp /workspace/gouki-bondchoice/wt/portraits/stu_*_clean.webp portraits/
cp /workspace/gouki-r2show/wt/world/cafe_stu_fall.webp /workspace/gouki-r2show/wt/world/stu_*_drop.webp world/
r2() { python3 /workspace/gouki-r2show/wt/tools/gouki-r2show/apply.py index.html | tail -1; }
end() { python3 tools/goukiending/apply.py index.html | tail -1; }
ch() { python3 /workspace/chase-handoff/wt/tools/chasehandoff/apply.py index.html | tail -1; }
mine() { python3 tools/goukibond/apply.py index.html | tail -1; }
if [ $ORD = A ]; then r2; end; ch; mine; else mine; ch; end; r2; mine; fi
M1=$(md5sum index.html | cut -c1-12); mine >/dev/null; M2=$(md5sum index.html | cut -c1-12); echo "idempotent: $M1 $M2"
python3 /workspace/no-foxfire/wt/tools/nofoxfire/apply.py index.html | tail -1
python3 /workspace/ch1build/jscheck.py index.html | tail -1
echo "shrine rows (gkbc marker): $(rg -c 'gkBcShrineSplice' index.html)  GKBOND_BEGIN: $(rg -c 'GKBOND_BEGIN' index.html)  fox fire: $(rg -ci 'fox fire|foxfire' index.html)"
md5sum index.html
