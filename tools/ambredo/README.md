# tools/ambredo: ambush / Alley Cat redo tools

**Hero size rule (docs/AMBUSH_SCRIPT.md rule a):** Ryo and Aoi are drawn at exactly their in-game sprite size and draw scale in every ambush and
Alley Cat frame (standing height within 1 px of the in-game standing sprite: Ryo 83.4 px, Aoi 77.0 px at sprite scale 1; head height within 2 px).
Any tool that renders hero frames (prev.js, limbs.js, export_amb.js, export_frames.js) must apply the hero scale (F.heroScale / F.HSC), never a
bare K. Exporters write hero frames at the original sheet scale (sheet px per game px = 1664 / the walk sheet's in-game
background-size, 2.977), so an exported standing hero matches the original sheet height (sprite_check C7). Check with:

    HSCHK=1 TREE=<tree> python3 amrec.py <prefix>_<move> <who> <back|front|alley> enforcer   # per move, logs every hero draw
    TREE=<tree> python3 scale_check.py <prefix>                                              # all six moves, exit 1 on any miss

Other tools: amrec.py (deterministic capture), enc_amb.py (mp4 / before_after / slowmo / sheet), sprite_check.py (C1-C13 art checks), limbs.py
(limb audit), prev.py (quick preview strips), amperf.py (fps), peval.py (evaluate a JS file in the game page). Enemy reaction references: REFS.md.
