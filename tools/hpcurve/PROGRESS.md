# v6568-hpcurve (GGD-140): progress

Branch `v6568-hpcurve` from v6567-rc (b7a09ec). Unpublished: no bump, no push.

## Chunks
- [x] 1 HP table module FFF_HPC (tools/hpcurve/hpc.js + inject.py): every Ch2 fight through one table (Ch1 untouched)
- [x] 1b t815u explicit per-Difficulty tables (FFF_HPC.TD weak/normal/strong/max; Normal = Erik t807u exactly)
- [x] 2 Bathhouse solo posts: c2_sento 7, sentoU 6, sentoK 4 (17), poses + cones, ambush from behind
- [x] 3 One-room bases: arcade / game / depot 4 posts each
- [x] 3b t814u stuck men: sentoU nqAmb ambient Hustler pair replaced by real posts; re-pop orphan sprites removed; reachability test over all 49 Ch2 interiors
- [x] 4 MERGE.md (stealth, hotelambush, kampogoons, enemyroles)
- [x] 5 test_hpcurve 100/100, verify_wired PASS, ch_smoke PASS
- [x] 5b winsim.py: bathhouse winnability (see report; Weaker zero-heal clear NOT met by HP tables alone)
- [x] 6 Perf at 4x vs live 2e63b0c (perf_hpcurve.py)
- [x] 7 Media in /workspace/v6568/review_hpcurve/
- [x] 9 t854u turning guards in the bathhouse (tests F, perf, clip)
- [ ] 8 Open: Weaker zero-heal bathhouse clear needs Erik's call (between-fight recovery or lower Weaker); upstairs heat +5.8 at 4x (noisy)
