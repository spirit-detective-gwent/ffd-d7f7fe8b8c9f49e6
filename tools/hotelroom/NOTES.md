# v6.5.68 hotelroom (Erik t781u + t783u)
`hr.js` is injected after FFF_HP (`python3 tools/hotelroom/inject.py index.html`). Hooks in index.html: NQ deskTalk calls FFF_HR.desk(greeting); NQ exports NQ.H (painter kit); S2P6 no longer adds the `j6_rest_kh` desk object and exports P6.restFull; the desk lamp is brass.
- Bubble: c2Tags wrap puts the `nq_hotel_desk` Talk tag on the clerk's head (c.y - SPH*k - 8), not on the desk rect.
- Desk: greeting + offer dialog (Rent a room ¥40 / Not now; disabled: poor, rested, booked). Rent starts FFF_HR.start().
- Ride: W.cut + W.cutRun (one mover for Ryo+Aoi), call plate lit, DOM elevator doors (clipped container z232 in #wisp + lit car in #wimap), 3 variants per bond path (HR.LINES), departure ding, black ~2 s, different arrival chime (WebAudio, no assets), room swap under black to `c2_nq_hup` (upper-floor hallway painted in-engine), they step out facing down, doors close, one post line, then FFF_S2P6.doRest('kh').
- Skip (44 px) is shown while walking/riding, hidden under dialogue (the dialogue has its own Skip). Hallway elevator doors (walk-in `hr_down`) fade back down to the lobby.
- Tests: `/workspace/pwenv/bin/python3 tools/hotelroom/test_hotelroom.py` (37). perf: tools/hotelroom/perf_hotelroom.py. media: tools/hotelroom/media.py.

## next build (Erik t877u, branch v6567-elev, not in v6.5.67)
- Ride: they walk into the car and the doors (z 100+LIFT_Y+LIFT_H+20 = 350, above sprite z 100+feet y inside the car) close in front of them; black; FFF_S2P6.doRest('kh') runs under the black (#hrfade lives in #world because #app is position:fixed; #wrest lifted to z91); arrival chime + fade up with the doors shut; doors open, they step out, doors close, post line. Skip = black, rest, outside the doors.
- Desk Talk tag: bubble on her head but the use point stays at the spot's 'at' (640,400) + walkUp (a bubble tap used to say "Move closer").
- S2P6 exports restFull again (Rent greys out when both are full).
- Test 45/45. Media: tools/hotelroom/media.py -> /workspace/v6567/review_elev.
