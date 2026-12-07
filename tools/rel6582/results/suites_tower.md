# Tower tw_* (4x, SITE=/workspace/rel6582/wt @ 788a200)
tw_smoke EXIT 0 11:05:35 11:05:35 RESULT 19/19 FAILS: []
tw_rooms EXIT 0 11:06:58 11:06:57 RESULT 29/29 FAILS: []
tw_men EXIT 0 11:08:46 11:08:46 RESULT 45/45 FAILS: []
tw_cast EXIT 0 11:09:16 11:09:16 RESULT 8/8 FAILS: []
tw_bt EXIT 1 11:16:32 
tw_ban EXIT 0 11:18:55 11:18:55 RESULT 8/8 FAILS: []
tw_p4d EXIT 0 11:20:50 11:20:50 RESULT 22/22 FAILS: []
tw_final EXIT 0 11:21:42 11:21:41 RESULT 16/16 FAILS: []
tw_route EXIT 1 11:26:38 

## reruns
tw_bt_rel_4x: 11:28:48 RESULT 21/21 FAILS: [] 
tw_bt_rel_1x: 11:30:44 CHECK FAIL lift_roof  11:31:18 CHECK FAIL kg_fight  11:31:18 CHECK FAIL kg_stage c2_gw_gate 
tw_bt_gw_4x: 11:27:41 CHECK FAIL lift_roof  11:27:51 CHECK FAIL kg_fight  11:27:51 CHECK FAIL kg_stage c2_gw_gate 
tw_bt_gw_1x: 11:42:52 CHECK FAIL lift_roof  11:43:27 CHECK FAIL kg_fight  11:43:27 CHECK FAIL kg_stage c2_gw_gate 
tw_route_4x: 11:33:37 RESULT 48/48 FAILS: [] 
tw_route_1x: 11:39:37 CHECK FAIL lift_roof  11:40:50 RESULT 47/48 FAILS: ['lift_roof'] 

tw_bt/tw_route: 4x reruns pass (21/21, 48/48). lift_roof (then kg_fight/kg_stage) fails the same way on the gw-tower tree without the crash fix (snap_gw f50a3e2, 4x and 1x): the test waits only 10 s for the lift; at 1x and under load that is too short. First tw_route/tw_bt-1x failures were Page.goto 30 s harness timeouts.
