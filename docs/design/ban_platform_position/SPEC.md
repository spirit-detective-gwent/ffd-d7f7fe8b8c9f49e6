# Ban platform position: where Ryo and Aoi stand in front of Ban's window

Game: The Blade and the Flame, PR #74 head 6c8758234d90931c01422807d407e9012542c2cd.
Request (Ernest, t5351u): Ryo and Aoi stop too far back to cast reflections that big. They should stand closer, and "stacked a little bit together, so that it looks like their sprites are the same as in the reflection". Bot 2 should place the sprites like the picture.
Reference: Ernest's screenshots of the platform spot and the Ban close-up with the reflections, plus the reflection art assets/ch2-intro/ban_train_window_reflections.webp.

Pictures (all rendered from the live game, real scene and real sprites, with only the rider coordinates changed at serve time; no redrawn or generated art):
- ban_platform_position_3x.png: full phone frame, 390x844 CSS at 3x (1170x2532), new position, train stopped, doors closed, Ban in his window.
- ban_platform_position_closeup.png: zoom of the new position (CSS x 120-390, y 140-470, 3x).
- ban_platform_position_vs_reflection.png: the new position beside the Ban close-up reflection art.

## Coordinates (platform world px; the platform is two screens wide, world x 0..780)

Screen mapping on the 390x844 phone: screen_x = (world_x - H.cam) * u, screen_y = world_y * u, with u = vw / 390 = 1 and H.cam = 390 while the train is stopped. So screen_x = world_x - 390. (x, y) is the sprite's anchor: x = horizontal centre, y = feet line.

| | OLD world (x, y) | OLD screen (x, y) | NEW world (x, y) | NEW screen (x, y) |
|---|---|---|---|---|
| Ryo | (610, 440) target; stops at y 440.5 | (220, 440.5) | (649, 336) | (259, 336) |
| Aoi | (668, 452) | (278, 452) | (666, 343) | (276, 343) |

- Facing: both face away from us, toward the train (riderAt row 3, the default), standing frame 0 of the walk sheet. Unchanged.
- Order: Ryo on the left, Aoi on the right, same as the reflection.
- Spacing: centres 17 px apart horizontally (old: 58 px). Ryo's drawn body is about 19.5 px wide and Aoi's about 17 px, so their shoulders touch with a slight overlap, matching the reflection, where the two stand shoulder to shoulder.
- Depth / "stacked": Aoi's feet are 7 px lower (nearer the camera) than Ryo's (old: 11.5 px). Aoi's head sits a little lower, as in the reflection, and Aoi is drawn in front where they overlap.
- Ban's window when the train stops: world x 640.0 to 676.1 (tr.x = 640 - banX = -767.0, banX = 1406.95), centre world x 658.05 = screen x 268.05; window y 171.9 to 194.6. The pair's midpoint is world x 657.5, so Ban's window is centred over the pair. Their heads top out around y 266 (Ryo) and y 280 (Aoi), well below the train, so Ban's face in the window is never covered.
- Safety line: the white line is at y 314-318, the yellow tactile strip at y 278-298, the platform edge at y 270. Ryo's feet (336) and Aoi's feet (343) are 18-25 px behind the white line, on the safe side, and nowhere near the edge.
- Sprite size: unchanged. riderAt scale s2 = 0.95 * 0.916 = 0.8702, drawn 56.1 x 74.8 px.
- Clearances: the station worker (npc_attendant, 526, 408) is about 110 px to the left and lower. The door-position mark at x 599 (posts x 582-616, y 326-342) ends at screen x 226, and Ryo's body starts around screen x 249. The right pole (world x 720, screen x 330) and its green sign are about 40 px right of Aoi. The queue lines and passengers do not touch the pair.
- Draw order: unchanged code. people[] is sorted by feet y ascending (L38462), so Ryo (336) is drawn before Aoi (343), and Aoi overlaps in front. Both are drawn after the floor and the baked commuters, and before the posts, roof and signs. The posts are at world x 60, 330, 450 and 720, none near the pair.

## Run-up path
- Platform entry (L38423): Ryo starts at (610, W-30), Aoi at (668, W+4), coming up from the stairs well (world x 560-710). Today they run straight up at constant x (L38466 only changes y).
- New run-up: keep the same start points and drift x toward the new spots while running up, linearly with the distance covered: x = x_start + (x_new - x_start) * q, q = (y_start - y) / (y_start - y_new). Ryo goes from x 610 to 649, Aoi from 668 to 666.
- The path stays inside world x 610-668, between the worker (x 526) on the left and the right pole (x 720) on the right. Nothing stands in it. Checked in the render: mid-run frame shows both on a clear stretch of platform.
- The later beat, watching Ban's train pull away (after the Ban close-up), keeps them where they stopped: nothing in the 'doors' script moves the riders after they arrive. So it starts from the same new spot. The camera then pans left with the train as before; their world position does not change. Checked in the render: after the train leaves, they are still at (649, 336) and (666, 343).

## Code to change (index.html at 6c875823, station scene DZSTATION_BEGIN L38292 to DZSTATION_END L38487)
1. L38336: var rid = [{ k: 'ryo', x: 610, y: vh / u + 40, ty: 440 }, { k: 'aoi', x: 668, y: vh / u + 110, ty: 452 }];
   Change ty: 440 -> 336 (Ryo) and ty: 452 -> 343 (Aoi). Leave the hall start y values alone.
2. L38423: rid[0].x = 610; rid[0].y = W - 30; rid[1].x = 668; rid[1].y = W + 4; phase('platform');
   Keep the start x (610 / 668). Add targets, e.g. rid[0].tx = 649; rid[1].tx = 666;
3. L38466: rid.forEach(function (r) { r.run = r.y > r.ty + 1; if (r.run) r.y = Math.max(r.ty, r.y - 270 * dt); });
   While running, also move x toward tx as above; when the rider stops, set r.x = r.tx exactly.
4. No change to riderAt (L38347), the row (L38461, row 3), the sort (L38462) or sprite sizes.

## Check
- Play the Chapter 2 entrance through the station platform on all three bond paths (balanced, fierce, strategic), and from a save that starts Chapter 2.
- When they stop, read the rider anchors: Ryo (649, 336), Aoi (666, 343), both row 3, run = 0. Ban's window centre at screen x about 268 while the train is stopped.
- Look at full-size frames: feet behind the white line, pair centred under Ban's window, shoulders touching with slight overlap, no overlap with the worker, passengers, door-position mark, pole or signs.
- After the Ban close-up, they are still at the same spot as the train pulls away.

Scene: the Chapter 2 entrance station platform, FFF_DISTRICT.station.play({ kind: 'live' }), which becomes 'doors' when they catch the train (L38422).
Applies on all three bond paths (the station scene does not branch on the bond path).
Menu impact: New Game+: no. Codex: no.
