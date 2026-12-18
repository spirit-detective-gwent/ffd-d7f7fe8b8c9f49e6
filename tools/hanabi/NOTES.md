# Gang opener redraws (t4455u, Dec 17 2026)

Files: hanabi2.js (Ryo, Hanabi Shot) and senko2.js (Aoi, Senko Arc) are spliced into index.html before `/* @@FFF_RYOAOI_END */`
by `python3 tools/hanabi/apply.py` (idempotent; edit the .js, then re-apply). Rules: docs/AMBUSH_SCRIPT.md "Gang openers".

Tools (pwenv python): rec_hb.py OUT [ryo|aoi] (virtual-clock 30 fps capture on a real 3-man Ch2 crew, Chuo-dori; env LV2, TIER, HX, HY),
perf_hb.py OUT.json [ryo|aoi] (TIER=hi: 390x844 DPR3; TIER=lo: 375x667 DPR2 + CPU throttle RATE, default 10; reports fps, worst frames and
the FX draw cost per frame; OLD=1 measures the shipped opener), lib_hb.py (shared setup), probe.py (debug).
Sheets are baked with tools/ryoaoi/bake.py (jobs=hbs for Ryo, jobs=sks for Aoi).
Crew reaction sheets: python3 tools/hanabi/react_bake.py /tmp/hbr, then copy hbr_*.webp to world/ (writes tools/hanabi/hbr_meta.json and the
HBR_META block in hanabi2.js; re-apply). Same sheets on both tiers (8 webp, 1600x816 each, loaded only when an opener fires on that look).
Kill switch for the drawn reactions alone: window.FFF_HBR_OFF.
6s model: PYTHONPATH=<p6s>/site FFF_PROFILE=6s FFF_TRACE=<dir> TIER=lo RATE=1 perf_hb.py ... then tools/p6s/split.py --log <log> (perf_hb prints S6WIN).
sprite_check grid entries for the 5x2 opener sheets are in tools/sprite_check/sprite_check.json (layout only, no thresholds changed).

Kill switches: window.FFF_HB2_OFF / FFF_SK2_OFF fall back to the shipped openers.

Low-tier (FFF_TIER.lo, iPhone 6s) simplifications; newer phones untouched:
- FX canvas drawn at DPR 1.
- Hanabi: 5 crescent tongues instead of 9, 2 trail licks instead of 4, 4 forearm tongues instead of 7, 16 chest-burst sparks instead of 32,
  3 fire-column tongues instead of 5, fewer smoke wisps, no embers off the wave and no glitter.
- Senko Arc: 2 afterimage streak lines per pass instead of 4 (1 instead of 2 on the second half of a pass), 8 slash motes per man instead
  of 16. The backdrop and silhouettes are the same on both tiers (a plain div and a brightness filter on 4 sprites).
Ch3 outfits (peacoat, oilskin, mariner) use the uniform opener sheets (no Ch3 work right now).
