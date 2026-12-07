# Lane S (4x, SITE=/workspace/rel6582/wt @ 788a200)
jr_route EXIT 0 11:32:07 11:32:07 RESULT 59/59 FAILS: []
ca_all EXIT 0 11:56:15 11:56:15 RESULT 262/263 FAILS: ['g6:decode_lines']
jb_all EXIT 0 12:04:35 12:04:35 RESULT 153/153 FAILS: []
gb_all EXIT 0 12:17:30 12:17:30 RESULT 118/118 FAILS: []
gs_ud EXIT 0 12:19:09 12:19:09 RESULT 31/31 FAILS: []
gs_wc EXIT 0 12:20:44 12:20:44 RESULT 32/32 FAILS: []
gs_hr EXIT 0 12:22:18 12:22:18 RESULT 32/32 FAILS: []
gs_ww EXIT 0 12:29:14 12:29:14 RESULT 31/31 FAILS: []
gs_bt EXIT 0 12:31:45 12:31:45 RESULT 50/50 FAILS: []

ca_all g6:decode_lines: fails at 1x and 4x on rel-6582 AND on gw-tower f50a3e2 alone (snap_gw); passes on crash-fix aa7b9c7. gw-tower P4d rewrote Genji's decode (serial-number beats); the line the test expects ('Somebody else handed those medallions out') is no longer spoken. Test expectation vs gw-tower story change, not the crash fix; left for the gw-tower owner / Erik.

## tw_bt / tw_route lift_roof (more reruns)
4x: gw-tower wt itself 1/2 pass, rel-6582 2/7 pass. Debug capture at the failure: Ban's post-fight Sota talk (enforcer/ryo/aoi lines) is still running when the test taps the lift (the test's wait sees W.dlg false between lines), so liftUp() is ignored as busy. Test timing, same on gw-tower without the crash fix; not a merge interaction. No code change.
