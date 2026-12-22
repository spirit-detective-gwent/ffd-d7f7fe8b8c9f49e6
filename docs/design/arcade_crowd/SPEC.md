Do not resize or move any machine. The close-up picture is zoomed in; use the full phone picture for scale.

# Neon Game Center tournament crowd, FINAL: build note (approved by Ernest after v2)

Ernest on v2: "the crowd looks perfect, I love it. Put Ryo and the other person closer up against the machine, so that it looks like they're interacting with the controls. And then you'll be good. The crowd size is perfect."

## Cabinet size and position (must stay exactly as in the live game)
- Each upright cabinet is drawn by uprightCab(g, x, 42, ...): body 100 wide and 186 tall, from y 42 to y 228. A 6-unit side panel sticks out on each side (x - 6 to x + 106), and the side panels and the deck lip reach down to about y 230. The base (bottom edge of the body) is y 228.
- Shonen Showdown (fighter): body from x 280 to 380 (centred at x 330), side panels x 274 to 386, y 42 to 228. Control deck y 140 to 170.
- BLASTER (shooter): body x 120 to 220 (centred at x 170), side panels x 114 to 226, y 42 to 228.
- EMBER RUN: body x 440 to 540 (centred at x 490), side panels x 434 to 546, y 42 to 228.
- CHUO CRISIS (x 650) and MIDNIGHT (x 810) are off the right edge of the phone view.
- On the 3x phone picture (1170 x 2532), one cabinet including its side panels measures 234 px wide, from the top edge at picture y 599 to the bottom at picture y 976 (377 px tall). BLASTER outer edges x 196 to 430, Shonen Showdown x 530 to 764, EMBER RUN x 865 to 1099.
- Measurement: I compared the people-free background of the final picture (patched, two-player deck) with the people-free background of a live capture of the same room from unpatched origin/main (1b45621b). Every cabinet edge listed above is at the same pixel in both, on all three visible cabinets. So the picture draws the cabinets at the live game's size and position.
- Patch scope: cabinet_two_player.patch changes one line of index.html, the 'fighter' controls inside uprightCab (joystick and button positions on the Shonen Showdown deck). It does not touch the cabinet body, side panels, marquee, screen, deck outline, x/y placement or CABX. In the cabinet band of the picture, the only change is on the Shonen Showdown control deck (picture x 559 to 738, y 795 to 843), plus a small animated glow on its coin door (about picture x 610 to 640, y 880 to 910) that differs between captures. Other pixel differences elsewhere in the frame are floating light particles.
- The close-up picture is enlarged about 2x (Shonen Showdown measures 463 px wide there against 234 px in the full phone picture) and is labelled "ZOOMED IN (about 2x)". Use the full phone picture for scale.

## What changed from v2
- Ryo and Nene moved up 66, from y 292 to y 226, so their feet are at the cabinet base (228) and their upper bodies overlap the cabinet front. Ryo is at the left joystick, Nene at the right joystick, both drawn in front of the cabinet. Both joysticks, both button sets and the game screen stay visible above their heads.
- Pose: back idle for both. I checked Ryo's existing sheets (back rows of ryo_valve, ryo_grip, ryo_kit, ryo_craft and others): none is a back view with the arms forward or up on controls. No new art, no placeholders.
- Aoi moved up with Ryo, from (226, 300) to (244, 234). Keeping x = 226 put her in front of the BLASTER cabinet, covering its right side, so she moved 18 to the right into the gap between BLASTER and Shōnen Showdown. She is still on Ryo's left, not touching him, and not on BLASTER.
- Crowd: the same 12 people, same rows, same half circle, same tightness, shifted up 66 as one unit, nobody rearranged. Distances from each onlooker to Ryo are the same as in v2.

## Characters (room coordinates at the feet)
| # | Character | Sprite | x, y | Facing |
|---|---|---|---|---|
| R | Ryo | ryo | 300, 226 | up (back to camera, at left joystick) |
| C | Nene, opponent now playing | tn_nene | 366, 226 | up (back to camera, at right joystick) |
| A | Aoi | aoi | 244, 234 | up (back to camera) |
| 1 | Shin, challenger | tn_shin | 188, 290 | right (inner row, left end) |
| 2 | Fishmonger | npc3_fish | 216, 300 | up (inner row) |
| 3 | Kyoko, challenger | tn_kyoko | 258, 308 | up (inner row) |
| 4 | Gan, challenger | tn_gan | 302, 312 | up (inner row) |
| 5 | Net Mender | npc3_net | 346, 308 | up (inner row) |
| 6 | Ren, challenger | tn_ren | 390, 300 | up (inner row) |
| 7 | Takeru, challenger | tn_takeru | 420, 290 | left (inner row, right end) |
| 8 | Jun, challenger | tn_jun | 212, 358 | right (outer row, left end) |
| 9 | Site Worker | mb2_depot | 246, 362 | up (outer row) |
| 10 | Max, challenger | tn_max | 290, 368 | up (outer row) |
| 11 | Emi, challenger | tn_emi | 336, 368 | up (outer row) |
| 12 | Arcade regular | j6_gamer | 380, 350 (game spot 650, 300) | left (outer row, right end) |

## Paths (moved up 66 with the formation, ending at Nene's new spot)
- Next challenger steps in: (478, 454) > (472, 374) > (466, 314) > (462, 266) > (420, 246) > (376, 236)
- Loser steps out: (356, 242) > (420, 256) > (470, 280) > (486, 374) > (470, 454)
- Gap on the right, between Takeru/Ren and the regular.

## Checks
- Sprite masks from the live capture, compared pixel by pixel: no crowd member overlaps Ryo, Aoi or Nene (0 px).
- Row overlaps (2 with 8, 3 with 9, 4 with 10, 5 with 11, 6 with 12) are the outer row in front of the inner row, normal depth layering.
- Closest feet: Shin and Fishmonger 29.7, Ren and Takeru 31.6, Jun and Site Worker 34.2. No shared spots.
- Depth order by feet y: players 326, Aoi 334, inner row 390 to 412, outer row 450 to 468.
- Nobody in the crowd stands in a cabinet, the prize counter or the crane machine. All 12 crowd spots are walkable (okAt true).
- Path clearance: step-in stays at least 39.7 from Takeru and 59.3 from Ren; step-out at least 30.7 from Takeru and 49.4 from Ren. Both stay clear of the prize counter (167+) and crane (108+). The last step of each path goes up to the cabinet front, where the players stand (see collision below).
- Bot 2 must live test both paths in the running game.

## Collision
- The cabinet row collision box is [110, 40, 900, 230] (room definition of gc). Ryo (300, 226) and Nene (366, 226) are inside it; okAt at Nene's spot is false. Aoi (244, 234) is just below it (4 units).
- The build must NOT change free-roam collision. During the tournament, place Ryo, Nene and the challengers at these spots with scripted positions (cutscene-style placement that ignores walking collision), and return them to normal walking afterwards.

## Required build rules
- The three purple Sinister Suit guards at (420, 430), (880, 820) and (1100, 540) must be REMOVED from this room (Ernest's earlier decision), not just hidden. They are only hidden in this mockup picture. They use the c2_suitN1 / c2_suitN2 Sinister Suit art.
- The security-camera cones are hidden in this picture only.
- The Prize Clerk's (225, 540) faded purple look is the intended "Nails-turned" look (classes c2tw c2tb) and stays.
- Quiet Drinker (c2_gray) stays in Izakaya Tanuki and is not in the arcade.
- Two-player cabinet: apply cabinet_two_player.patch (only the Shōnen Showdown controls). See cabinet_two_player_compare.png.

## Menu impact and order
- New Game+: no. Codex: no. (For the crowd. The tournament's own saves get decided when that stage is designed.)
- This is part of Jin's stage, so it does not change the build order.

## Files
- arcade_crowd_final_concept.png: full phone picture, 1170x2532.
- arcade_crowd_final_closeup.png: zoomed-in close-up (about 2x), labelled "ZOOMED IN".
- arcade_crowd_final_placement.png: numbered spots and both paths.
