# chunk W2H-BEATGONE (Erik t1219u): a beaten staged enforcer leaves the room.
# The Ch1 "stakes" events (Art & Music, Cafeteria, Field House race, Gym) stage an enforcer as a loose actor sprite, not a patrol in W.dgF.
# The fled / obey branches fade or walk those actors out, but the WIN branches only dropped the reference (delete N.x / W.xE1 = null), so the
# beaten drumline boy / Print overseer / server / pacer / gym enforcers stood in the room until you left it (Erik's Art & Music shots).
# Now the win beat fades them out (libFade, the same 0.5-0.6 s .out fade the library pair and the Band Room pair use) as its first line plays.
# Room re-entry and reloads were already right (h.def.eN is saved, so the event never restages); rewards are untouched (the battle result pays).
T = 'W2H-BEATGONE'
# --- Art & Music: E1 Entrance Gallery walk-out (drumline boy), E2 Print Studio overseer, E3 Ceramics purple X (drumline boy)
rep(r"""  if (c.artev === 'e1') { delete h.pend.e1; W.artE1 = null; var E1d = W.artStash; if (ok) { h.def.e1 = 'fight'; save(); artSave('iori', 'fight'); libPend(function () { artUnstash(); W.dlg = true; scene(null, ART_HS.e1_win,""",
    r"""  if (c.artev === 'e1') { delete h.pend.e1; var E1a = W.artE1; W.artE1 = null; var E1d = W.artStash; if (ok) { h.def.e1 = 'fight'; save(); artSave('iori', 'fight'); libPend(function () { artUnstash(); W.dlg = true; if (E1a && E1a.d) { libFade(E1a.d, 600); ev('world:beaten:gone:art:e1'); } /* W2H-BEATGONE */ scene(null, ART_HS.e1_win,""", tag=T)
rep(r"""libPend(function () { artUnstash(); W.dlg = true; delete N.ovs; scene(null, ART_HS.e2_win,""",
    r"""libPend(function () { artUnstash(); W.dlg = true; if (N.ovs) { libFade(N.ovs, 600); ev('world:beaten:gone:art:e2'); } /* W2H-BEATGONE */ delete N.ovs; scene(null, ART_HS.e2_win,""", tag=T)
rep(r"""libPend(function () { artUnstash(); W.dlg = true; delete N.e3d; scene(null, ART_HS.e3_win,""",
    r"""libPend(function () { artUnstash(); W.dlg = true; if (N.e3d) { libFade(N.e3d, 600); ev('world:beaten:gone:art:e3'); } /* W2H-BEATGONE */ delete N.e3d; scene(null, ART_HS.e3_win,""", tag=T)
# --- Cafeteria: E1 (the server), E2 (the dock clipboard man)
rep(r"""libPend(function () { cafUnstash(); W.dlg = true; scene(null, CAF_HS.e1_win,""",
    r"""libPend(function () { cafUnstash(); W.dlg = true; if (E1 && E1.d) { libFade(E1.d, 600); ev('world:beaten:gone:cafe:e1'); } /* W2H-BEATGONE */ scene(null, CAF_HS.e1_win,""", tag=T)
rep(r"""libPend(function () { cafUnstash(); W.dlg = true; scene(null, E2 && E2.boarded.length ? CAF_HS.e2_win_late : CAF_HS.e2_win,""",
    r"""libPend(function () { cafUnstash(); W.dlg = true; if (E2 && E2.d) { libFade(E2.d, 600); ev('world:beaten:gone:cafe:e2'); } /* W2H-BEATGONE */ scene(null, E2 && E2.boarded.length ? CAF_HS.e2_win_late : CAF_HS.e2_win,""", tag=T)
# --- Field House race: E2 Locker Corridor pacer
rep(r"""libPend(function () { raceUnstash(); W.dlg = true; delete N.e2p; scene(null, RACE_HS.e2_win,""",
    r"""libPend(function () { raceUnstash(); W.dlg = true; if (N.e2p) { libFade(N.e2p, 600); ev('world:beaten:gone:race:e2'); } /* W2H-BEATGONE */ delete N.e2p; scene(null, RACE_HS.e2_win,""", tag=T)
# --- Gym: E1 foyer intake (the two enforcers)
rep(r"""libPend(function () { gkUnstash(); W.dlg = true; scene(null, GKH.e1_win,""",
    r"""libPend(function () { gkUnstash(); W.dlg = true; if (E1 && E1.E) { E1.E.forEach(function (q) { libFade(q, 600); }); ev('world:beaten:gone:gym:e1'); } /* W2H-BEATGONE */ scene(null, GKH.e1_win,""", tag=T)
