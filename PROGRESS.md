# wt_elev — Kitsune Hotel elevator: walk in, doors close on them, rest meter in the dark, walk out (Erik t877u)
Branch v6567-elev from v6567-rc 0bbca87. Port: free (h.py picks one). Never push. No bump.

## 2026-11-29 11:52 EST — start
- Old flow (review mp4): they walk into the car but stay drawn OVER the closed doors (sprite z = 100+y = 326 > door z 232); rest meter runs after the ride over the visible hallway.
- Plan (tools/hotelroom/hr.js only): door overlay z 350 (above feet y<250 inside the car, below anyone outside); upper floor starts with doors closed and them inside; FFF_S2P6.doRest('kh') runs under the black with #wrest lifted above #hrfade; then arrival chime, fade in, doors open, step out, doors close, post line. Skip = go dark, rest, then outside.

## 2026-11-29 12:10 EST — steering: NEXT build only (no merge into wt / v6567-rc, no queue touch). Load gate 4.
- 93a6ed8 + WIP: door layer z = 100+LIFT_Y+LIFT_H+20 (350) so the shut doors hide them in the car; upper floor fades up with doors shut, doors open, they step out, doors close, post line; FFF_S2P6.doRest('kh') runs under the black (#hrfade now lives in #world — #app is position:fixed, its own stacking context — and #wrest is lifted to z91 for the rest). Skip = black, rest, outside the doors.
- Found a real game bug also present in v6567-rc: liftDesk re-anchored the desk Talk tag to the clerk sprite behind the counter (ax/ay 640,268, R 84, obj null), so a trusted tap on her bubble from the Talk spot (640,400) said "Move closer" and never opened the offer. That is why hotelroom "offer" failed on rc. Fix here: use point stays at the spot's 'at' (640,400) + walkUp. Only A/E worked before.
- Test updated for the new flow (doors hide them, meter while black, rest before arrival chime, upper doors open with them inside, cut never drops, floor taps start no walk, skip rests in dark, far bubble tap walks up). Rerun in flight.

## 2026-11-29 12:29 EST — test 44/45 (rested case was a test setup hole, fixed); perf done
- hotelroom test on wt_elev: all ride / dark-rest / skip / release / lines checks PASS; only "Rent disabled when rested" failed because the test never created SAVE.chars[partner] (fixed, rerun in flight). Also: dialog taps retry through the arm window; tap_desk waits 500 ms.
- perf (4x CPU, dpr 3, 3 interleaved runs vs live v6566 /workspace/v6567/live, load ~3-4 from the v6567 queue): lobby 58.5 fps (live 57.5), heat -4.7; ride 56.8 fps (live 58.8), heat +4.8; upper hall 60.0 fps. Results: /workspace/v6567/wt_elev_shots/perf.json.
- Then media.py -> /workspace/v6567/review_elev (mp4 + stills).

## 2026-11-29 12:52 EST — DONE on wt_elev (next build; not merged, per steering)
- 2 more real bugs found (both also in v6567-rc): desk bubble tap said "Move closer" (fixed: use point at counter + walkUp); S2P6 no longer exported restFull so "you're rested" never greyed Rent (fixed in tools/s2/s2p6.js + index).
- hotelroom test 45/45 PASS. Perf (4x, dpr3, 3 runs, load 3-4): lobby 58.5 fps heat -4.7 vs live; ride 56.8 fps heat +4.8 vs live; upper hall 60.0.
- Media: /workspace/v6567/review_elev/hotelroom_elevator_v2.mp4 + elev_1_doors_closed_lobby.png, elev_2_rest_in_dark.png, elev_3_stepping_out.png (+ elev_0_lobby/offer). No bump, never pushed.
