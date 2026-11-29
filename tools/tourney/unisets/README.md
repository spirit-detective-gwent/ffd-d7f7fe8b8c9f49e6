# tools/tourney/unisets: Ch2 gang uniform sets cover every Ryo / Aoi animation (v6568-tourney, Erik t709u / t714u)
A set is a matched Ryo + Aoi pair. 2 per gang at the prize counter: arc yankii / yankiil, neo suit / kitsune, bat hoodie / yuhappi, dep rider / nightrun
(yankiis is filled too, it just isn't stocked). Counted states: /workspace/v6568/review_tourney/ANIM_LIST.txt (Ryo 28 on 17 sheets, Aoi 27 on 16).
- `uni_specs.js`: FFF_YK specs on the Ryo / Aoi rigs. Replicas of the v426 suit / hoodie / rider (ofSuit*, ofHood*, ofRide*) for the sheets v426
  never drew, and the three new set-B looks (neoB* Syndicate Runner, batB* Yu Happi, depB* Night Run). Load after ../../yk/yk.js (see bake.html).
- `jobs_uni.py` -> jobs_uni.json: every missing sheet. Approved existing strips are kept, never rebaked.
- Bake: copy ../../yk/yk.js, uni_specs.js, bake.html, bake.py into a work dir with ext/ (ryo_/aoi_ sheets extracted from index.html: walk jog rdy kn amb
  cact pat sparkn cin gpick walk_cap jog_cap rdy_cap) and world/ (ambv gym gplant ppick), serve it on 127.0.0.1:8893, then
  `bake.py jobs_uni.json baked && python3 cinfix.py && python3 caps.py` and copy baked/*.webp to world/.
  cinfix.py puts the fox-fire flame back (the painter would recolour it); caps.py builds <sheet>_cap = the outfit sheet + the cap pixels of the
  base <who>_<sheet>_cap, clearing outfit-painted hair / hachimaki tails the cap hides.
- `sheetprev.py` -> review_tourney/uniform_sets.png (one frame of every state, every set, both characters).
- `unisets.js` + `wire.py`: the FFF_UNISETS block (after FFF_YK) and the prize counter's UNI (index.html S2P6 block and tools/s2/s2p6.js; build.py
  is NOT re-run because tools/s2/s2p6.js is behind index.html's rc fixes). Idempotent.
- `test_unisets.py`: 24 checks (files + sizes, every sheet swaps on both, every url loads, clips draw from the set, off / non-set outfit restores, 2 sets per gang).
