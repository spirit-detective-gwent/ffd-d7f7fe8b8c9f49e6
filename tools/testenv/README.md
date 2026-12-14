# tools/testenv (shared Ch1 test harness)

Rebuilt Dec 14, 2026 (GGD-378 follow-up). The suites used to import helpers from /workspace/fff-testenv/ext/handheld/hhtools and
/workspace/ch1build/run, which were lost when the box was replaced. They now import from here (repo-relative):

- hhtools/h.py: async_playwright, ev, body, skipall, HUSH, newpage, boot (rebuilt; the original was not archived)
- hhtools/srv.py: serve(root). hhtools/adv.py: adv(pg) dialog advancer (archived copy).
- hhtools/save_c1.json: Chapter 1 fixture save (copied from tools/alleycat/save_c1.json; the original hhtools copy was not archived)
- ch1run/speed.py: PT_SPEED harness time scale (archived copy). ch1run/pt/pt_lib.py + lib.py: play-through helpers (from /workspace/ch2-combined/suites/pt, paths made repo-relative)

Harness only: nothing here touches game logic.
