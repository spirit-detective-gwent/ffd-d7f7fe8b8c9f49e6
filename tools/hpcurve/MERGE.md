# v6568 HP curve: merge notes (stealth GGD-138 / hotel-ambush GGD-135)

Branch `v6568-hpcurve` (from v6567-rc b7a09ec). Module: `tools/hpcurve/hpc.js`, injected by `tools/hpcurve/inject.py`
between `/* @@FFF_HPC_BEGIN */ ... /* @@FFF_HPC_END */`, just before `/* C2BG_END */`. Never hand-edit index.html: re-run inject.py.

## Injection order once all three land
1. HA (hotel ambush, GGD-135): after `FFF_HP_END`
2. HPC (this branch): before `C2BG_END`
3. SK (stealth, GGD-138, `sk.js`): after `C2BG_END`

## HA (GGD-135): who owns what
- HA keeps its **count rule** (1/2/3 men per door, `HA.n`, `HA.fit`, door spawn and count logic). Unchanged.
- HPC owns **all Ch2 HP**, HA included. The `FFF_UI.startMatch` wrapper reads and **deletes `ctx.hpFoes`**,
  clears `ctx.toughHp`, then writes the table value onto every `b.grp[i].max/hp` after the original runs (counter: `FFF_HPC.haOverride`).
- On merge: drop `HA.doorHp` and HA's own startMatch hp block. They are dead code under HPC anyway; deleting them keeps one source of truth.

## SK (stealth, GGD-138): shared names
HPC posts reuse SK's names, CSS classes and functions on purpose, so the merge is a dedupe and not a rewrite:
`poseOn / poseOff / coneDraw / glance / poseTick / smokeTick`, the `skPost / skG / skM / skSpot / skLook` fields on a `W.dgF` foe,
CSS classes `.skcone .skglance .skph .sksn .skemb .skpuff .sknote .skov`, style id `skcss` (HPC only adds it if absent).
- Keep **one** copy of those functions (SK's), export them on `FFF_SK`, and have HPC call `FFF_SK.*` when present.
- Lift SK's `town()` gate so its pose code also runs indoors (HPC posts live in Ch2 interiors).
- Sight: HPC uses `SK.V` x `VK` (1.5). Keep SK's table and drop `HPC.V` on merge.
- HPC's tick rides `c2Frame` at 10 Hz on its own clock. No new always-running loop: it idles when the room has no posts.

## NQ wings (sentoU / sentoK)
`inject.py` gates three spots in NQ's `wingPop` with `!(root.FFF_HPC && root.FFF_HPC.wingOwn(k))`: the sentoU guards, the sentoK guards,
and the sentoU ambient `nqAmb` Hustler pair. The ambient pair were the **two stuck men** Erik saw in the staff wing: posed, non-combat,
standing at [220,1112] and [2230,580]. HPC spawns posts under the keys NQ reads (`nq_u_0/1`, `nq_k_0/1`) so Tome-baa and the
kGuard gate still work, and calls `NQ.wingWon('nq_u'|'nq_k')` once both keys are down.

## Old HP sources neutralised (Ch2 only; Ch1 untouched)
`GROUP3_HP=6` for Ch2, Hustler 35 twin pairs, the C2V2 table (`c2v2Num` now returns `toughHp: undefined`, `c2v2One3Hp` reads the table),
`C2STAGE` street/door = [5,5,6,7,8], `c2v2StageLv` returns `HPC.lv()`. The engine patches (newGroup per-man HP array, dueJoin `J.hp`) are additive.

## Trial merges (git merge-tree vs this tip): all four merge with no textual conflict
- **v6568-stealth (794d501)**: no conflict. Its MERGE.md agrees on the scope split: stealth owns the Four Corners street crews
  (`n13_look`, `nq_w*`, `nq_c*`, `nq_p*`, `s2_w*`); HPC owns the bathhouse wings and the arcade / game / depot interiors. No shared crew keys.
  Both wrap `c2Frame` and call through. Dedupe the pose/cone CSS and tick as described above.
- **v6568-hotelambush (d68e67a)**: no conflict. HA already sets Kaneda's door trio via `ctx.hpFoes` from the GGD-140 table anchors
  (lt 40 / trio 12 at L5 Normal), using its old x0.8 / 1 / 1.1 / 1.2 steps. HPC deletes `ctx.hpFoes` and writes the explicit per-Difficulty
  table, so in a merged build the door reads Weaker 26/8/8, Normal 40/12/12, Stronger 48/14/14, Strongest 56/16/16 at L5. HA keeps `HA.n()` (pull size 1/2/3 by Difficulty).
  Drop `HA.doorHp` once both land.
- **v6568-kampogoons (0eb597e)**: no conflict. Station facade / Yu signage plus a town-only `W.dgF` purge (`world:qs:purge`). HPC posts live only in interiors; not touched.
- **v6568-enemyroles (f4f2bcc)**: no conflict. Ch1 only (ROLE1 shield/attacker on bully1-4). It wraps `newGroup(pch, foes, hp, pst)` and passes `hp` through
  unchanged, so HPC's per-man HP array still works. Its SB_TYPE1 change is Ch1. No Ch2 HP effect.

## t854u: Kaneda's base turns (sento / sentoU / sentoK only)
- `FFF_HPC.ROT` / `rotSet` / `rotTick`: each bathhouse post is planted and turns up, one side, down, the other side (seeded order and 2.5-3.5 s holds),
  staggered by its place in the room's post list. It replaces the random `glance` in those three rooms only; arcade / game / depot keep `glance`.
- Rides the existing 10 Hz post tick on `c2Frame` (a per-post countdown), and only counts down while the world runs (no dialog / fight / cut).
- Facing art is the guard's own 4-row idle sheet (up and down rows); the pose props follow `data-skd` (phone / snack hidden when facing up).
  Kaneda (no smoke act sheet) falls back to his idle row when facing down.
- Sight waits 0.32 s after a turn (the cone's rotate transition) before it can start to notice you; touching him inside the new cone is still a spot.
- `seed()` is now unsigned (it could return negatives); glance timings and pose phases shift slightly.
- Stealth merge: if SK's glance becomes the shared one, keep HPC's `rotTick` for the three bathhouse rooms and call SK's glance elsewhere.
