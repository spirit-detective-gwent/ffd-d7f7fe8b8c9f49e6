# Lane A (4x, SITE=/workspace/crash-fix/wt @ a1e07d2 tree; baseline = rel-6580/6581 runs)
no_old_art EXIT 0 08:14:45 
no_old_art_gangs EXIT 1 08:19:49 
flip_battle EXIT 0 08:20:58 RESULT PASS 10 / 10
suit_battle EXIT 0 08:21:42 RESULT PASS 17 / 17
punk_battle EXIT 0 08:25:13 RESULT PASS 16 / 16
ch2xp_4x EXIT 0 08:25:41 
ca_all EXIT 0 08:41:11 08:41:10 RESULT 263/263 FAILS: []
jb_all EXIT 0 08:51:17 08:51:17 RESULT 153/153 FAILS: []
js_ch EXIT 0 08:55:10 08:55:10 RESULT 37/37 FAILS: []
js_es EXIT 0 08:57:27 08:57:27 RESULT 36/36 FAILS: []
js_ne EXIT 0 09:00:00 09:00:00 RESULT 38/38 FAILS: []
js_st EXIT 0 09:03:24 09:03:24 RESULT 37/37 FAILS: []
depot EXIT 0 09:04:34 
pt4x_tk EXIT 1 09:10:14 RESULT 25/26 steps, 2 findings
door_1x EXIT 0 09:11:29 RESULT 9/9
rounds EXIT 0 09:13:41 RESULT {"lib": {"r1": [0, 1], "r2": [1, 2], "r3": [1, 6]}, "art": {"r1": [0, 1], "r2": [1, 2], "r3": [1, 3]}, "cafe": {"r1": [0, 1], "r2": [1, 2], "r3": [1, 3]}, "field": {"
force EXIT 0 09:14:05 
fin EXIT 0 09:16:28 
bag3 EXIT 0 09:17:17 
tk_staged EXIT 1 09:19:13 
tk_masa EXIT 0 09:20:00 
nt EXIT 0 09:21:32 09:21:32 RESULT 37 / 47
ni_indoor EXIT 0 09:22:53 09:22:53 RESULT 47 / 47
ni_tk EXIT 0 09:23:33 09:23:33 RESULT 34 / 34
ni_place EXIT 0 09:24:07 09:24:06 RESULT 58 / 58
doors_B EXIT 0 09:26:18 
doors_H EXIT 0 09:27:38 

Same as baseline: no_old_art_gangs exit 1 (mb2_depotM_* x6, known), pt4x_tk 25/26 with 2 'late dialog' findings (d7ca008 merged run: same 2), tk_staged exit 1 (KeyError 'seal', baseline same), nt 37/47 (baseline 37/47). Console-error checks in all lanes: PASS (0).
