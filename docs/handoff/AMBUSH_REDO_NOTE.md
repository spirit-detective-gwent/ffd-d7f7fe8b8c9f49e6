# Ambush + Alley Cat redo (branch ambush-redo): handoff note for BOT2

**Status:** Ernest approved these clips on Dec 16 2026 and asked for this branch to be merged.

**Approved exception:** This branch DOES edit index.html. Ernest accepted that. It is an approved exception to the CURRENT JOBS "no index.html edits" rule in docs/handoff/BOT2_HANDOFF.md, for this branch only.

## Base and merge
- Branched from **71d900885caa2f2d8c8c3d39d9397c295cfb0c48** ("BOT2 handoff: baseline FAILs for people_check and verify_4streets; body_import status").
- The branch has 15 commits on top of that base: v2 to v6b, plus this note. origin/main (d9460c55) and origin/ch2-combined (39ac4b5e) are already ancestors.
- `git merge-tree` against origin/bot2-handoff (a497066d) showed no conflicts. Its two extra commits only touch docs/handoff/BOT2_HANDOFF.md and tools/sprite_check/*.
- **Simplest way:** `git merge origin/ambush-redo` into your branch.
- **As patches instead:** `git format-patch 71d90088..origin/ambush-redo -o /tmp/ambredo`, then `git am -3 /tmp/ambredo/*.patch`. Or squash into one with `git diff 71d90088 origin/ambush-redo -- index.html > ambush_index.patch`, then `git apply -3`.
- **Resolving conflicts in index.html:** every block this branch adds or edits carries a searchable comment marker. Keep both sides around these anchors:
  - `@@HEROSIZE` (v5)
  - `@@REACT v5 / v6 / v6b`
  - `@@AMBREDO` (v2, v3, v4, PUPW, NOSTRETCH2, flex, AOIB/AOIF/AOIFV/AOIh, RYOB/RYOF)
  - `@@NOSTRETCH`
  - Existing lines this branch edited, which keep their old markers: `@@SPVIC`, `@@CSC3`, `@@CSC4`, `@@MCFOOT`, `@@FFF_BODY`, `@@NAILSDEMO`
- Other files: tools/ambredo/* and docs/AMBUSH_SCRIPT.md are new. tools/move_check/export_frames.js has a small edit (exports at the original sheet scale).

## What index.html changes (401 lines added, 144 removed)
1. **Hero size (`@@HEROSIZE`).**
   - `root.FFF_HERO_H` holds the in-game standing sprite heights at SPH 86, k 1: Ryo 83.4 px, Aoi 77.0 px.
   - `F.heroScale` / `F.hsOf` / `F.HSC[who]` scale the hero alone, both joints and figure, about his ground point. The rig unit K (enemy skeleton and spacing) is unchanged.
   - It is applied in the AMB2 ambush engine, the Alley Cat engines (TD2/TD3) and the ryo_front CQC second rig (`drawRyo`/ryo2).
   - It includes an hsprobe hook for tools/ambredo/hsprobe.js.
2. **Enemy reactions (`@@REACT`, `root.FFF_REACT`).**
   - Per-move keyframes: lean, nod, tilt, air, leg hip/knee/ankle, rx, pup/pupF/pupTurn, kneeMax/hipMax, knForce/knTip, front, ax.
   - Hit accents on every earlier hit.
   - The KO fall plays at half speed after the last hit in the four ambushes.
   - The enemy faces away from Ryo in the back ambush.
3. **Enemy puppet (FFF_SPV `pupPaint`/`pupSrc`/`paint0`, `@@AMBREDO PUPW`).**
   - A reaction may raise the knee and hip bend limits (enemy only).
   - Kneel-art mode: `P.knForce` draws the look's own `_kn`/`_down` art and tips it forward by `P.knTip`. For the enforcer it goes through the new `knSplit()`, which keeps the rear shin flat on the floor. Other looks keep the v6 whole-cell tip (see known issues).
   - The kneel art is preloaded.
4. **Reach limits (`@@AMBREDO NOSTRETCH2`, `@@NOSTRETCH`).** An out-of-reach target is aimed at, not stretched to. The hero closes in instead.
5. **Alley Cat Ryo (TD2 `F.TD2.paint`, TD2.RYO).**
   - From the slam (frame 21.5), Ryo is drawn in front of the enemy.
   - `fixHand` re-aims the pinning hand at the reacted chest.
6. **FX cleanup (`@@AMBREDO v2/v3`).**
   - No rings, starbursts, slash lines, speed lines, afterimages or fades.
   - Warm flashes are capped (amb2f 0.15, AMB2 0.13, Alley Cat capped).
   - An SPV enemy outline pass, cached on a 1/8 copy for performance.
7. Alley Cat parameters (timing, reach, HP table, slow-mo) and hit-cue timing are **unchanged**.

## Rules (docs/AMBUSH_SCRIPT.md)
- (a) Ryo and Aoi stay exactly their in-game sprite size and scale in every move frame.
- (b) The enemy reacts visibly to every hit, and his body moves from it.
- (c) Falls are continuous motion that follows the hit and ends flat on the ground.
- (d) Each of the six moves has its own distinct enemy reaction and fall.
- Standing rules still hold:
  - The hero stays visible.
  - No fades and no decorative FX.
  - Flashes are warm, capped at about 0.28 alpha, and never white.
  - Moves are non-lethal.
  - Aoi's sword stays sheathed.

## Performance (tools/ambredo/amperf.py, enforcer)
- hi = iPhone 15 class, 60 fps target.
- 6s = 375x667, DPR 2, 10x CPU throttle, tier lo, 30 fps floor.
- ryo_back and ryo_alley were measured on v6b. The other four were measured on v6; v6b did not change their code paths.

| move | hi fps | 6s fps | 6s median ms |
|---|---|---|---|
| ryo_back | 58.7 | 17.1 | 33.4 |
| ryo_front | 59.3 | 15.6 | 50.0 |
| aoi_back | 59.1 | 19.9 | 33.4 |
| aoi_front | 59.2 | 18.5 | 33.4 |
| ryo_alley | 59.1 | 10.8 | 66.6 |
| aoi_alley | 58.0 | 12.2 | 50.0 |

**6s gap:** on the 6s profile every move is about 10 to 20 fps, below the 30 fps floor. The worst frames are around 700 to 850 ms, which looks like warm-up and first draws. Low-tier simplifications are **not yet applied**: for example, skipping the outline pass, dropping the kneel split or using fewer puppet pieces on tier lo. This is open work.

## Checks at hand-off
- **scale_check:** PASS on all six moves. Ryo stands at 83.79 vs 83.38 in-game. Aoi stands at 76.62 vs 77.00.
- **sprite_check C1-C13** (this tree) and **C14/C15** (tools/sprite_check from a497066d): 0 FAIL, 0 exempt.
  - Ambush hero and enemy exports: 189 + 189 files.
  - bully1 look: 189 + 189 files.
  - Alley Cat hero and enemy (move_check exports): 123 + 123 files.

## Known small issues
- aoi_front ends with him lying on his side with the knees bent. It is not fully flat-on-back.
- ryo_back has a tiny pop at the switch from kneel art to lying art: a few px of head and leg shift at one frame.
- ryo_back with a non-enforcer look (for example bully1): `knSplit`'s shin box is measured on the enforcer kneel cell. Other looks use the v6 whole-cell tip, where the rear leg lifts as he pitches forward. It passes sprite_check, but it needs a per-look shin box, or a swap to the lie art earlier.

## How to run
```
# capture with hero-size logging, then the size check (all six moves)
HSCHK=1 TREE=$PWD python3 tools/ambredo/amrec.py /tmp/a_ryo_back ryo back enforcer
TREE=$PWD python3 tools/ambredo/scale_check.py /tmp/a            # reads /tmp/a_<move>/log.json; exit 1 on any miss
# art checks
PORT=8981 python3 tools/ambredo/export_amb.py /tmp/exp RYOB,RYOF,AOIB,AOIF 1 [bully1]
PORT=8981 python3 tools/move_check/export_frames.py enforcer /tmp/td AOI,RYO 1
python3 tools/sprite_check/sprite_check.py /tmp/exp/hero   # also /tmp/exp/enemy and the td hero/enemy files
# fps
PROFILE=hi python3 tools/ambredo/amperf.py /tmp/p.json ryo back enforcer
PROFILE=6s python3 tools/ambredo/amperf.py /tmp/p.json ryo back enforcer
```
