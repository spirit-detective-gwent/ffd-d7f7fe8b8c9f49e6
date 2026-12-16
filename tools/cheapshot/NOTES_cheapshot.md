# Cheap Shot build notes (Gwent Game, Dec 15 2026)
- Worktree: /workspace/alleycat-moves-wt, branch alley-cat-moves from origin/ch2-combined 883c24f5
- Handoff extracted: /workspace/cheapshot-handoff
- Do not push. Do not touch main/gh-pages.
## Log
- 9:15 ET: worktree created.
- Handoff read. FFF_CSC block ~L97160 (R:92, WIN:2000, TS:0.12). CSC3 moves ~L94692, playCS L95025.
## RYO FRONT breakdown (from parent)
punch (enemy R straight, lunge) -> Ryo L hand catches R wrist (half arm) -> Ryo steps L, yanks arm down/across, enemy stumbles forward bent, knees buckling (SHOVE) -> Ryo runs in, grabs him -> quick low kick side/front of knee -> enemy on ONE knee -> L hand grabs back of head/neck pulls forward -> short R wind-up -> open-hand chop across collarbone, hit-pause (FINAL IMPACT) -> chest caves, falls straight back like a board, flat, shake on ground; end ~body length apart, Ryo neutral.
Suplex recovery ref: release waist on impact, roll back over R shoulder, spin, snap up to crouch facing downed enemy, shake on impact.
- RYO FRONT update: kick is to BACK of enemy's leg (drops to one knee). Corrected sequence pending; hold off finalizing Ryo front.
## RYO FRONT FINAL (supersedes earlier)
1) enemy R straight; Ryo L hand catches R wrist, yank/shove -> enemy stumbles forward PAST him, bent, knees buckling
2) Ryo runs in to enemy's R side just behind R shoulder, L hand re-grabs wrist/arm
3) weight on Ryo L leg; sharp R-foot stomp kick into BACK of enemy R knee, brief hit-pause
4) R knee slams floor, L foot planted forward; torso pitches forward head at Ryo waist/chest; L hand keeps control
5) release wrist; L hand grips back of head; rigid R open-hand chop down/across collarbone, BIG hit-pause = FINAL IMPACT
6) breaks off knee, torso snaps back, planted foot lifts, falls flat on back ~0.4s later, slight shake; Ryo neutral ~body length apart


---
# STATUS for review (Dec 15 2026, ~11:20 AM ET)
Branch alley-cat-moves (worktree /workspace/alleycat-moves-wt), local commits only, never pushed. Full regression gate and perf NOT run yet (previews go to Ernest first).

## What was built (files / functions, all in index.html unless noted)
- FFF_TD3 (@@FFF_TD3): play() Cheap Shot path (T.mv), csCam (push-in from the window's framed camera), csSting (fight-start impact: short push from the current camera, 3 px shake, warm flash 0.26 alpha, 0.12 s hit-stop), csHp (crew HP), FFF_BODY (T tags, P profiles, of()), csVic, CSK. Exported on root.FFF_TD3.
- @@CSC3 block (replaced from tools/cheapshot/csc4_a/b/c.js via patch.py): the four moves CSAB / CSAF / CSRB / CSRF built on mkMove; rch (numeric arm IK), legTo (leg IK), meetAll (D.meet contact meets), torsoPt, victim scale o.vk, M.lift/M.gw. The victim leaves the puppet for his own lie art once he is down.
- FFF_CSC: the chain window. live() = Ch1 or Ch2 with Cheap Shot unlocked; csFoe (Ch1 targets); a ring at his feet plus a small chevron; the edge blur (#cscBl), grade (#wv.cscslo) and vignette/tint (#cscFx); camFrame/camBack (zoom 1 to 1.45, origin kept in the visible window); the target lock (every marked man holds his spot and facing for the whole window, so the side read at open is the side that plays).
- ambStrike: a 'csc' strike uses FFF_TD3.csSting instead of ambSting (that one restarted at 1x and put the origin in zoomed px: a one-frame pop plus the green void).
- SPV puppet (@@SPVIC): walk fallback stands on hurt frame 3; a downed enemy with no lie sheet lies fully flat on his upright hurt frame.

## Numbers
- Slow motion: TS 0.15x, window WIN 5000 ms, reach R 106 world units (about 6 ft), camera framing CAM 400 ms (zoom 1 to 1.45, slight pull-out from the Alley Cat's 1.8 to 1.9), dash about 0.3 s (DASH) with neutral dark afterimages; speed snaps back on contact. No tap: the window closes and the speed is normal again.
- Crew HP (the battle starts on the FINAL IMPACT frame): the Alley Cat ambush table ambFx(side, foeLv - playerLv) times CSK 0.85.
  - Back: 0.62 x 0.85 = **0.53** (even or weaker; a back hit that would KO uses weak 0.62 too); stronger foe 0.75 x 0.85 = **0.64**.
  - Front: even 0.8 x 0.85 = **0.68**; outlevelled (ko row 0.7) x 0.85 = **0.60** (what the Ch1 lv1 men in the clips get); stronger 0.9 x 0.85 = **0.77**.
  - A lone man: KO, the full move plays, he stays down.
- FFF_LOFX low-tier keys added: **cscblur** (skip the edge blur) and **cscgrade** (skip the #wv filter grade; overlay tint only).

## Coverage (tools/cheapshot/coverage.py, gate = Ch1)
python3 tools/cheapshot/coverage.py --ch 1 : 22 Ch1 keys, 5 excluded, **0 move failures** (exit 0). Results: tools/cheapshot/coverage_ch1.md
- Checks per move x enemy: sheets present, NaN, contacts meet, lie flat / on floor / length, plus the paint check (his real art at f0, at the KO frame and at the end: standing 0.8 to 1.2 x height, lying length 0.7 to 1.3, lying height at most 0.45).
- Per build (Ch1): average 12/12 on every move, big 1/1 (bully2), slim 2/2 (cafe_stu, s_boy), boss 2/2 (gouki, kuroda; bosses are not chain targets anyway).
- Excluded: hc_glitch, hc_haru, hc_kaito, hc_rin, hc_sota. These are card-battle rivals (Silent Study regulars). Their map sprite is an NPC look, and their "hurt" sheet is a fight figure, so they are not overworld enemies.
- Warnings: cafe_stu and stu_kimura/mori/tanaka have no lie sheet (they lie flat on their upright hurt frame); kurata and mai have no walk sheet.

## HANDOFF for the other bot: Ch2 body types (Ernest, Dec 15: Ch2 tuning is yours)
1. Tag a body: add or edit its key in FFF_BODY.T (index.html, @@FFF_TD3, search "FFF_BODY"; the generated list is also in tools/cheapshot/bodytypes_tags.js).
   - Format: key: ['slim'|'average'|'big'|'short'|'boss', ff], where ff = art fill (his art height / sheet cell height, from the table). A bare number means 'average' with that ff.
   - An untagged key defaults to 'average', so a new enemy only needs a tag.
   - The profiles live in FFF_BODY.P: rig override, ff, suplex lift, girth/waist-lock. Only change P if you retune a whole build, and re-run Ch1 coverage afterwards (Ch1 must keep passing).
2. Run python3 tools/cheapshot/bodytypes.py. It scans every Ch1/Ch2 enemy sheet (art bounds, scale) and writes bodytypes.json, bodytypes.md (the table) and bodytypes_tags.js (paste-ready tags). It needs /workspace/pwenv (playwright).
3. Run python3 tools/cheapshot/coverage.py --ch 2 (or --ch 1 / --ch 1,2). It writes coverage_ch2.{json,md} and exits 1 on any failure. --reuse re-tabulates the last JSON without re-running the page. Add any non-overworld key prefix to EXCL in coverage.py with a reason.
4. The visual check is a lab sheet per look: LOOK=<key> COLS=4 tools/cheapshot/lab.sh /tmp/x.png CSAB 15.2,37.2,44.2,60.4. The key contacts are CSAB 15.2/37.2/44.2/60.4, CSAF 12/23/29, CSRB 9/19.6, CSRF 11/26/33.2.
- **Current Ch2 results, for reference only (not tuned, not a gate):** 110 keys, 260 move failures. All failures are "art not drawn" on 65 keys, mostly c2r_* looks (likely rivals or fig-sheet looks like hc_*; to be checked). 45 keys are clean. Per build: average 22 pass / 24 fail per move, big 11/5, boss 6/0, short 5/24, slim 1/12. (Before the paint check existed, all 132 Ch1+Ch2 keys passed the geometry checks.)

## Preview deliverables (/workspace/cheapshot-review/)
See the clip list in the final report. Each clip = Alley Cat on man 1 (bully1), then the slow-motion window, a real touch tap on man 2, the dash, then the Cheap Shot. Captured 390x844 on the virtual clock at 30 fps; sound mixed from the game's own AU.play calls (the window's synthesized phase sound is approximated). In captures ambFight is stubbed, so crew clips end on the held impact frame where the battle board would take over.
