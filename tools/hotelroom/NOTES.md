# v6.5.68 hotelroom (Erik t781u + t783u)
`hr.js` is injected after FFF_HP (`python3 tools/hotelroom/inject.py index.html`). Hooks in index.html: NQ deskTalk calls FFF_HR.desk(greeting); NQ exports NQ.H (painter kit); S2P6 no longer adds the `j6_rest_kh` desk object and exports P6.restFull; the desk lamp is brass.
- Bubble: c2Tags wrap puts the `nq_hotel_desk` Talk tag on the clerk's head (c.y - SPH*k - 8), not on the desk rect.
- Desk: greeting + offer dialog (Rent a room ¥40 / Not now; disabled: poor, rested, booked). Rent starts FFF_HR.start().
- Ride: W.cut + W.cutRun (one mover for Ryo+Aoi), call plate lit, DOM elevator doors (clipped container z232 in #wisp + lit car in #wimap), 3 variants per bond path (HR.LINES), departure ding, black ~2 s, different arrival chime (WebAudio, no assets), room swap under black to `c2_nq_hup` (upper-floor hallway painted in-engine), they step out facing down, doors close, one post line, then FFF_S2P6.doRest('kh').
- Skip (44 px) is shown while walking/riding, hidden under dialogue (the dialogue has its own Skip). Hallway elevator doors (walk-in `hr_down`) fade back down to the lobby.
- Tests: `/workspace/pwenv/bin/python3 tools/hotelroom/test_hotelroom.py` (37). perf: tools/hotelroom/perf_hotelroom.py. media: tools/hotelroom/media.py.
