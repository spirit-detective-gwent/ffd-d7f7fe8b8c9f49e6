# Staff Room annex: post-build walkthrough + liveliness ideas (sun1-faculty)
Walk: walk3.py, a fresh Ch1 save just after Sota's key. Real paths and tag taps, enemies live. Shots 01-22 + fix_*.png in this folder; log in walk_log.txt.

## Found in the walk, fixed (implemented, re-tested, shot)
1. Aoi's "A phone. Nobody's picking up." never showed. It fired under the key toast and the quest banner. The first ring now comes at +5.6s and the line at +1.5s after it. Later visits ring at +1.1s with no line. Probe: line visible at 7.2s. Shot: fix_ring_line.png, 04_entrance_phone_rings.png
2. The chair kid's "Detention. For you." fizzled. The desk blocked his line of sight, so he never came for you. After the bark he now walks round the east end of the desk and along its front, then keeps that beat. Probe: alert -> chase -> fight. Shots: fix_chair_kid_comes_round.png, 15_principal_kid.png, 16_principal_sticky_note.png
3. Every enemy says one line the first time he notices you per visit. This is hooked on alertOn, with no per-frame code.
   - Patrols: "Hall pass. Now." / "No students in here!"
   - Rummager: "Finders keepers."
   - Copier guy: "You need a form for that."
   Shot: fix_say_patrol.png. The patrols' cone sweeps the aisles, so they say their line reliably. The two back-turned enemies mostly start the fight by touch before they "notice", so their lines rarely show. That's honest stealth: you snuck up on them. See idea 9.

## Noted, by design (no change)
- Staff Room box: "Not with them on you." while a patrol has even just noticed you (walk shot 10). This is the approved "box blocked while chased"; stepping away and waiting clears it (11).
- The copier guy noticed Ryo cutting past him to the cabinet, and that started a fight (19). This is the stealth beat: he's sneakable along the bottom.
- The first-aid kit has no toast. That's on purpose: v6.5.36 kits float their materials, like every other kit.
- Doors show no Look/Search tag. They're tapped on the painted door with its plate, the same as in the other dungeon rooms.

## More liveliness ideas (listed only, not built)
1. The phone: a handset on the VP head desk, and the ring line answered by Ryo on the second visit ("Still ringing.")?
2. Kettle steam in the tea corner (needs an animated sprite; skipped to keep 60fps with no new loops).
3. Journal pin: after the note, point it at the Print Room door instead of the building (needs a sub-room pin in questTargets).
4. The Print Room cabinet sits at the right edge of the view on arrival (18). A paper trail of loose A4 on the floor leading to it would make it easier to find without a marker.
5. A one-time Aoi line on first entering the Principal's office before the kid speaks ("...Is he sitting in the principal's chair?").
6. After the handheld: the copier jams and spits one page ("SHOWDOWN TONIGHT"), a hook to the arcade tournament lead.
7. A possessed teacher only with fully hand-drawn poses and a portrait (still out of scope; we kept the existing roamers).
8. The rummager drops something when beaten (a locker key or ¥).
9. Give the back-turned enemies their line at fight start, as the battle's opening line, so "Finders keepers." / "You need a form for that." always land.
