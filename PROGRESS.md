# wt_elev — Kitsune Hotel elevator: walk in, doors close on them, rest meter in the dark, walk out (Erik t877u)
Branch v6567-elev from v6567-rc 0bbca87. Port: free (h.py picks one). Never push. No bump.

## 2026-11-29 11:52 EST — start
- Old flow (review mp4): they walk into the car but stay drawn OVER the closed doors (sprite z = 100+y = 326 > door z 232); rest meter runs after the ride over the visible hallway.
- Plan (tools/hotelroom/hr.js only): door overlay z 350 (above feet y<250 inside the car, below anyone outside); upper floor starts with doors closed and them inside; FFF_S2P6.doRest('kh') runs under the black with #wrest lifted above #hrfade; then arrival chime, fade in, doors open, step out, doors close, post line. Skip = go dark, rest, then outside.
