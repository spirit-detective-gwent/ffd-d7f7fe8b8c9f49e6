#!/usr/bin/env python3
"""codex_check: the update-proof Codex gate (GGD-414). Report-only: never edits the game.

  /workspace/pwenv/bin/python3 tools/codex_check/codex_check.py            # all three tiers
  ... --static            Tier 1 only: source parse + one headless registry read (no screenshots)
  ... --quick             Tier 2 on one save (full Ch2) and the current-chapter filter only
  ... --jobs N            Tier 2 save states in N parallel browser contexts
  ... --out DIR           evidence folder (default tools/codex_check/out, never commit it)
  ... --accept            write the Tier 3 golden snapshot (golden.json) from this run
  ... --codex2 FILE       inject a CODEX2 data file (e.g. prep/codex_design/CODEX2_DATA.js) before checking
  ... --ui FILE           inject a Codex UI module (e.g. prep/codex_design/CODEX2_UI.js) before Tier 2
  ... --source-only       Tier 0 text checks only, no browser
Exit 1 on any FAIL. See README.md and docs/CODEX_STANDARD.md.
"""
import argparse, asyncio, json, os, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
WT = HERE.parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
import cxlib as L  # noqa: E402

def main():
    ap = argparse.ArgumentParser(description='Codex gate (report-only).')
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--quick', action='store_true')
    ap.add_argument('--jobs', type=int, default=1)
    ap.add_argument('--out', default=str(HERE / 'out'))
    ap.add_argument('--accept', action='store_true')
    ap.add_argument('--codex2', default='')
    ap.add_argument('--ui', default='')
    ap.add_argument('--source-only', action='store_true')
    ap.add_argument('--index', default=str(WT / 'index.html'))
    ap.add_argument('--meta', default=str(WT.parent / 'prep' / 'codex_design' / 'CODEX2_DATA.js'),
                    help='alias/skip/legacy metadata used for the baseline when the game has no CODEX2 yet')
    a = ap.parse_args()
    t0 = time.time()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    rules = json.loads((HERE / 'rules.json').read_text(encoding='utf-8'))
    src = Path(a.index).read_text(encoding='utf-8')
    R = L.Report()

    # ---------------- Tier 0: source text (no browser) ----------------
    L.tier0(R, src, rules)
    reg = None
    if not a.source_only:
        reg = asyncio.run(L.boot_registry(a.index, a.codex2, a.ui))
        (out / 'registry.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding='utf-8')
        meta = L.load_meta(reg, a.meta)
        # ---------------- Tier 1: registry vs Codex ----------------
        L.tier1(R, reg, meta, rules, src, WT)
        # ---------------- Tier 2: live 390x844 ----------------
        t2 = None
        if not a.static:
            t2 = asyncio.run(L.tier2(R, a.index, a.codex2, a.ui, out, a.quick, max(1, a.jobs), reg))
        # ---------------- Tier 3: golden snapshot ----------------
        L.tier3(R, reg, meta, t2, HERE / 'golden.json', a.accept)
    R.write(out, time.time() - t0)
    R.print_table()
    sys.exit(1 if R.fails() else 0)

if __name__ == '__main__':
    main()
