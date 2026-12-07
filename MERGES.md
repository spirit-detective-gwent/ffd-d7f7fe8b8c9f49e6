# MERGES (ch1-redraw, unpublished)

## 2026-12-07 Alley Cat = approved v3 takedowns
- 474d1aa crouch-run sneak sheets from rotoCw (Ryo + Aoi, uniform + 13 outfits, token ra5)
- 1779c28 @@FFF_TD3 block: v3 paired takedowns painted live; old opnTDPlay poses + opnPoseV removed; all arrivals route to the pair; sting 1.42x / 1.55x
- fb4fc48 enemy -> build map, shadow-demo path, test_td3_route.sh, ingame.py
- 1315169 lone = KO / crew = battle from the freeze (Erik t1770u/t1771u); !/? bubbles hidden; ambKO no longer runs twice
- Front ambush untouched; ryo_amb/aoi_amb, opnPose, ryo_opn/aoi_opn kept (Genji's lesson); <who>_ambv kept for the regular ambush.

## 2026-12-07 run18 suites (4x, SITE = /workspace/ch1-redraw/wt, HEAD 9f167d0)
- unisets 23/24 (baseline), no_old_art pass, portrait_identity 217/217, challengers 29/30 (baseline), hhplace 158/9 (baseline), kboy 53/53
- ptfix4x play-through 25/26 at 4x: "annex room ent opens ... settles" failed (a late dialog from the opening); rerun at 1x: **26/26, 0 findings, 0 page errors** (/workspace/ch1-redraw/test/r19_pt1x.log)
- Alley Cat routing test_td3_route.sh: ROUTE_SUITE PASS
- run18.sh log names fixed to r18_<suite>.log (it had overwritten the r17 logs this run)
