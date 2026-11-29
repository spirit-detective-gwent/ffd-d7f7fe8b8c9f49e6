# v6568-stealth merge notes (GGD-138)

Branch `v6568-stealth` from `v6567-rc` (`b7a09ec`). Fast-forward merged `v6568-crewpose` (`d03b4da`) first; the lean-crew smoke hook is a one-line `dressPost` addition on top of that ancestor. Unpublished: no bump, no push.

Module `FFF_SK` is injected **after** `/* C2BG_END */` (markers `@@FFF_SK_BEGIN` / `@@FFF_SK_END`). Laundry sits near 56308, still before C2BG_END; nothing else in this tree occupies 56300–56500 after that marker. Re-run `tools/stealth/inject.py` after any `sk.js` edit.

## crewpose (already an ancestor)

Merge crewpose before stealth, or let stealth subsume it. The only extra edit is in `dressPost`, just before `var sh = null;`:

```js
if (pose === 'lean' && root.FFF_SK && root.FFF_SK.crewSmoke && root.FFF_SK.crewSmoke(s, z, i)) return;
```

`CREW_SMOKE = { west: 1, door: 1 }` (the index-0 lean post on those two taken streets — 2 of 5 leans, about 1 in 3). If a later QS rewrite drops that hook, the purple crew loses the smoke loop.

## kampogoons (`playerHolds` + crewpose port)

`v6568-kampogoons` is based on **live 2e63b0c**, not v6567-rc. It ports crewpose poses and gates `C2EV` with `FFF_C2TURF.playerHolds` (a won Four Corners street, or a stood-down rival letter). It also wraps `gangPeace`.

- Prefer kampogoons' QS / turf / exclusion patch over a second crewpose merge, but **keep** stealth's `dressPost` smoke hook.
- `playerHolds` does not fight the takeover posts: during the Nails run the streets are not yet won, so C2EV is already suppressed by `FFF_QS` `act()` / `EX_RECT`. After a street is won, kampogoons drops rival scenes in that rect and leaves the friendly crew posts; stealth only dresses some of those leans.
- Both wrap `gangPeace`. Keep both wrappers (each must call through). Stealth's wrap only forces peace on `skPost` men until `skGo`.
- Kampogoons' `FFF_QS.sweep` still posts when `!act()`; do not let a sweep reset stealth post coordinates on a live takeover street (`hold()` already ignores re-apply during `c2v2Street`).

## turfevents

Turfevents refuses a random `C2EV` spawn if a protected Four Corners post / clash / quest crew is in the shot, and excludes events in a won street rect (`turfev_*` on `EX_RECT`). Leave that gate; stealth's posts are still `QCREW` / `qsHold` men, so they stay protected. Turfevents does not rewrite post coordinates or `NAILS_NEXT`. Hint line is still the stock "holding the corner" — stealth's outer `comment` wrapper replaces it (see hotelambush).

## hotelambush (FFF_HA, GGD-135)

Real overlaps:

- **Count / padding.** Stealth keeps the live headcount (one solo post per man) and forces 1-man fights (`c2v2Men` / `noticedPack`). HA's `HA.n()` is Normal 1 / Stronger 2 / Strongest 3, and `crewSync` pre-marks hotel/wall `_1` down on Normal (3 posts on each of those streets instead of 6). HA pads only groups of ≥2, so a stealth post fight stays 1 man on every difficulty. Decide at merge whether takeover *posts* should follow `HA.n()` (fewer men on Normal) or keep the live count and only let HA size the scripted finales (Flip clash, Wagashi clash, Kaneda).
- **Hotel stations.** HA moves HOTEL to 1690 / 1890 / 2090. Stealth's `nq_c*` coordinates are absolute and ignore that shift. Guests still stand at `(HOTEL x, 978)`. Re-fit the hotel posts if HA's stations land first.
- **Hint.** Both replace the "holding the corner" Aoi line. Stealth's `comment` wrapper is outermost in this tree (Aoi: "They're not watching their backs…"). Pick one line at merge; do not stack two wrappers.
- **Back opener.** HA's `ambFx` / `ambStrike` back path (`ctx.freeOpen`) and stealth's `ambStrike` front-guard (a front run-in on a post becomes `spot()`, not an opener) must both call through. Stealth's wrap uses the unique name `ask0` — do not reintroduce a `st0` clash with `c2v2Street`.

## hpcurve (FFF_HPC) — finished at `03a9dd8` (GGD-140)

HPC sits **before** `C2BG_END`. It owns the bathhouse (`c2_sento` / sentoU / sentoK) and the three one-room bases (arcade, game, depot) only. This branch stays on the Four Corners street crews (`n13_look`, `nq_w*`, `nq_c*`, `nq_p*`, `s2_w*`). No shared crew keys.

HPC's pose, cone, and glance code copies this branch's names and CSS (`.skcone .skglance .skph .sksn .skemb .skpuff .sknote .skov`, style id `skcss`; HPC only adds the stylesheet if it is absent). **`FFF_SK` / `sk.js` is the canonical copy.** On merge: keep one set of those functions, export them on `FFF_SK`, and have HPC call `FFF_SK.*` when present. Do not let HPC's duplicate become the source of truth, and do not extend stealth posts into the bathhouse or the bases.

- Both wrap `c2Frame` at 10 Hz. Call through; do not add a second rAF.
- HPC's HP table wraps `UI.startMatch` and consumes `ctx.hpFoes`. Stealth does not touch HP. No direct conflict. (HPC's own note vs HA: drop `HA.doorHp`, keep `HA.n`.)
- Their MERGE.md (as of 03a9dd8) already agrees on this split.

## Laundry / Genji (GGD-133)

Flip's tip is appended to `NAILS_NEXT` (bat and dep) and plays in `nailsClose` on the arcade apron as Ryo and Aoi leave Nails' lead. That is a different scene from the laundry-branch Genji Four Corners parting line, so the two coexist; no text was dropped. Every live Nails lead line is kept.

## Finales (no new leaders)

Same counts as live. The existing scripted beats stay last: Flip's south-end clash (west, after `nq_w1` then `nq_w2`), the Wagashi middle clash (after `s2_w1` then `s2_w2`), Kaneda's door after the wall. Lookout Corner and Hotel Row have no extra leader.
