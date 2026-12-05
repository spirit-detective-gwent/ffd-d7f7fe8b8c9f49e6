# aoi-sfx v2 (Erik t1277u-t1279u, Dec 5 2026)
Aoi's Double/Triple = set B "Heavy Steel" (combo2_aoi_B.mp3 / combo3_aoi_B.mp3, cut onsets 0.01/0.27/0.56 s = close-up cut frames),
Power Strike + non-light fight-ending finisher = "Shockwave" (pow_aoi_E.mp3, slash at 0.35 s), close-up cue anchor in real time (unwarpA).
Re-apply on a fresh tree: `python3 tools/aoisfx2/wire_v2.py <tree>` (asserts on every anchor; run once).
Sounds: built by build.py/build_final.py (+render.py) from the game's own slash recordings + synthesized layers; no new outside samples.
Test: `PT_SPEED=4 t_aoisfx_battle.py <tree> out.json` (1x without PT_SPEED for the sync offsets; P2OFF=1 for the fallback board path).
