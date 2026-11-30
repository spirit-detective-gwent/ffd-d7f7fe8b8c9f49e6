#!/usr/bin/env python3
"""Repoint harness paths away from retired /workspace version/job folders (sun2-cleanup, post v6.5.69).
Usage: repoint.py <dir> [--dry]   (rewrites .py/.sh/.js/.mjs in place; prints file: count)
Targets:
  /workspace/fff-testenv/live   detached worktree of the current live build (live reference + default tree)
  /workspace/fff-testenv/ext/*  copies of out-of-repo harness code (hhtools, corners h, jin t_*, portraits verify, sh.py ...)
  /workspace/fff-testenv/work/* scratch inputs/work dirs for art pipelines (empty until regenerated)
  /workspace/fff-testenv/out/*  default shot/log output dirs (pass your own out dir; safe to wipe)
  cardsets/*: game tree = $FFD or the repo that holds the script.
"""
import re, sys
from pathlib import Path
T = '/workspace/fff-testenv'
RET = ('alleycat|ambsafe|baseexp|c2intro|corners|dbltap|escint|gangcam|goukicine|handheld|healcircle|herbcine|'
       'hotelpull|kboyrev|mizuno-cam|nailsalley|ngpgouki|ngptracker|nurse-name|ofuda|perf-check|rc6565|release|'
       'runup|shonen|v6560-review|v6564-jin|v6567|v6568|ffd-bond|ffd-comp|ffd-gangs|ffd-idle-notes|ffd-ports|'
       'ffd-qsnd|ffd-seal2-p5|minigame-mock-x')
SUN1WT = 'bugfix|chal_lines|f1b9|faculty|herbgrow|hitko|kanata|kboy|kbsnd/wt|kbsnd|laundry|lotus|overkill|perf|base|live'
RULES = [
  # out-of-repo harness code -> ext copies
  (r'/workspace/(handheld/hhtools|handheld/BANTER\.md|handheld/perf|alleycat/tools|ngptracker/tools|rc6565/h|'
   r'v6560-review/portraits|c2intro/e2e\.py|ambsafe/p2|v6564-jin|ffd-idle-notes)(?=[/\'"\s)]|$)', T + r'/ext/\1'),
  (r'/workspace/v6568/slowmo/tools/slowmo/sh\.py', T + '/ext/slowmo/sh.py'),
  (r'/workspace/sun1/okrun/sh\.py', T + '/ext/slowmo/sh.py'),
  (r'/workspace/v6567/audit', '/workspace/live-audit'),
  (r'/workspace/v6567/tests/check_markers\.py', T + '/ext/markers/check_markers.py'),
  (r'/workspace/v6568/int_logs/full/shots_check_markers\.py', T + '/ext/markers/check_markers.py'),
  # in-repo tools taken from old worktrees -> live tree tools
  (r'/workspace/(?:shonen|escint|healcircle|ffd-bond|ffd-seal2-p5|sun1/faculty|sun1/int)/(?:wt/)?tools', T + '/live/tools'),
  (r'/workspace/(?:ffd-ports|ffd-gangs)/(portraits|world)', T + r'/live/\1'),
  # live references / default trees -> live worktree
  (r'/workspace/(?:v6568/(?:alleyjoin_live|hotelroom_live|hhsp_live|staffroom_tests/live_[0-9a-f]+)|v6567/live|'
   r'(?:' + RET + r')/(?:live|wt|livewt|main_wt))(?=/index\.html)', T + '/live'),
  (r'/workspace/(?:ngptracker/live_index\.html|v6568/live_2e63b0c\.html|v6564-jin/live_index\.html|mizuno-cam/index_before\.html)', T + '/live/index.html'),
  (r'/workspace/(?:' + RET + r')/(?:live|wt|livewt|main_wt)(?=[\'"\s)/;:]|$)', T + '/live'),
  (r'/workspace/(?:ffd-bond|ffd-comp|ffd-qsnd|ffd-seal2-p5|ffd-ports|ffd-gangs|alleycat/wt\.)(?=[\'"\s)])', T + '/live'),
  (r'/workspace/sun1/(?:' + SUN1WT + r')(?=[\'"\s)/;:]|$)', T + '/live'),
  # art pipeline work dirs
  (r'/workspace/v6568/(redraw|fffvid|challengers_work|tourney_work|hhch2_work|cardsets)(?=[/\'"\s)]|$)', T + r'/work/\1'),
  # anything else under a retired folder is an output/scratch default
  (r'/workspace/(' + RET + r')(?=[/\'"\s).;:]|$)', T + r'/out/\1'),
]
RULES = [(re.compile(a), b) for a, b in RULES]

def fix(s):
    n = 0
    for rx, rep in RULES:
        s, k = rx.subn(rep, s); n += k
    return s, n

if __name__ == '__main__':
    root = Path(sys.argv[1]); dry = '--dry' in sys.argv
    tot = 0
    for p in sorted(root.rglob('*')):
        if p.suffix not in ('.py', '.sh', '.js', '.mjs') or not p.is_file() or '__pycache__' in p.parts or p.name == 'repoint.py':
            continue
        s = p.read_text(encoding='utf8', errors='surrogateescape'); s2, n = fix(s)
        if n:
            tot += n; print(f'{p}: {n}')
            if not dry: p.write_text(s2, encoding='utf8', errors='surrogateescape')
    print('total', tot)
