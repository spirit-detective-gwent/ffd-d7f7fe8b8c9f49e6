# Boss recommended-level notice + map tag (APPROVED by Ernest, Dec 22 2026)

Ernest picked the ORANGE notice only. There is no teal version: use orange at every level.
Style: the approved Chapter 2 crew-choice card ("DMC style"), docs/design/crew_choice_card/crew_choice.html.
This replaces BOTH the current floating boss card above the door (.bdh362, "BOSS · <name> / Recommended Lv · You're Lv / Grind a little…")
AND the earlier "Enter anyway? / Not yet / Enter" question pop-up. There is no question and no button anywhere.
New Game+: no. Codex: no menu change, but any Codex/Help text that describes the old card gets updated to describe this notice.

All measurements are CSS px on a 390 x 844 phone screen; pictures are 3x (1170 x 2532).

## 1. Door notice (shown when Ryo gets close)
Files: boss_notice.png, boss_notice_strip.png, boss_notice_source.html.

Behaviour
- It is a notification, not a prompt. It never pauses the game, never blocks movement, never blocks entry, and takes no taps
  (pointer-events:none). Ryo walks straight in through the door as usual.
- Placement: fixed on the screen layer, anchored to the LEFT screen edge: left 0, top 664, width 316, height 94
  (bottom edge at 758). It does not follow the door.
- Why here: clear of the HUD (ends ~y 105), the building sign and door (y ~300-410), Ryo and Aoi (y ~460-525 in the bathhouse
  shot), the food stall (bottom ~y 640) and its glowing figure (x > 325). Below y 758 only street and foreground trees.
  Controls: the default floating stick appears only under the thumb and is 96 px; the notice lets touches through, so movement
  still works even if the thumb lands on it. Buttons mode uses tap-to-walk.
- Text (4 lines):
  1. tag "BOSS"
  2. building name, e.g. "Kitsune-no-Yu Bathhouse" (Neon Game Center, Ginko Shōtengai Arcade, Subway Freight Depot,
     Central Tower · Rooftop Shrine)
  3. "Recommended Lv 5"  (recommended = boss level - 1, same rule as today)
  4. "You're Lv 4"

Shape and paint (same language as the crew-choice band)
- Plate: linear-gradient(90deg, rgba(28,22,58,.97) 0%, rgba(12,10,28,.95) 68%, rgba(12,10,28,.80) 100%).
- Angled cut on the right end: clip-path polygon(0 0, 100% 10px, 100% calc(100% - 12px), 0 100%) (top edge rises to the right,
  right edge slants in toward the bottom).
- Accent bars: inset left bar 5 px and inset top line 3 px in the accent.
- Faint diagonal texture: repeating-linear-gradient(115deg, rgba(255,255,255,.025) 0 2px, transparent 2px 7px).
- Shadow: drop-shadow(0 6px 14px rgba(0,0,0,.65)).
- Tag: left 18, top 12, padding 3px 9px 3px 7px, 47 x 16, flat rectangle, font 900 10px system-ui, letter-spacing .12em,
  uppercase, text #140c04, background = accent.
- Name: left 18, top 31, 900 italic 16px/1.05 "Arial Black", #fff, text-shadow 0 2px 0 rgba(0,0,0,.7). Longest name
  "Central Tower · Rooftop Shrine" ends at x 262, 54 px before the right edge.
- Lines: left 18, top 55 and 73, italic 600 13.5px system-ui, #eeefff, text-shadow 0 1px 2px rgba(0,0,0,.75);
  the level numbers are 900 italic.

Colour (one state)
- Accent #ff8a3d on the bars and BOSS tag at every level; the player's level number in #ffb070.
- Level is read when the notice starts sliding in and stays fixed for that showing.

Motion
- Slide in from the left: transform translateX(-112%) -> 0 over 0.26 s, ease-out (cubic-bezier(.2,.8,.2,1)).
- Hold: 3.0 s fully shown.
- Slide out to the left: 0 -> translateX(-112%) over 0.30 s, ease-in.
- Total on screen about 3.6 s. The strip shows: before, mid slide-in, hold, mid slide-out, gone.

Trigger and re-arm (per boss door)
- Same doors and conditions as today's card: Chapter 2 town only, an open boss landmark door whose boss is still unbeaten,
  not Nails' own arcade base on Nails' route. Chapter 1 is untouched.
- Fire once when Ryo's distance to the door centre first drops below 240 world units (today's "near" distance).
- After it has shown, it will not show again for that door until Ryo has gone farther than 320 world units from the door
  (re-arm distance), or left the town / entered the building and come back out. Then the next approach shows it once more.
  The 80-unit gap stops it flickering if Ryo walks along the edge.
- If Ryo walks into the building while it is showing, it slides out early (0.30 s).
- If a dialogue, cutscene, menu or the map is open when the trigger happens, it waits and shows when play resumes, provided
  Ryo is still within 240.
- If Ryo's level changes while near (e.g. levels up), it does not re-show; the next approach shows the new level.

Reduced motion (prefers-reduced-motion: reduce)
- No sliding. Fade in over 0.20 s in place, hold 3.0 s, fade out over 0.20 s. Same trigger and re-arm rules.

## 2. Map tag
Files: boss_map_tag.png, boss_map_tag_zoom.png (2x crop + real phone size), boss_map_tag_source.html.
The backdrop map_base_clean_3x.png has the old rounded "Next: Neon" pill painted out.

- One skewed tag replaces the old rounded pill: "Next: Neon" + "Rec. Lv 5".
- Box: left 200, top 128, height 25; drawn bounds x 197.8 - 352.2 (skew overhang), y 128 - 153.
- Shape: transform skewX(-10deg), like the crew-choice buttons; text un-skewed with skewX(10deg).
- Left part: linear-gradient(90deg, rgba(28,22,58,.98), rgba(12,10,28,.96)); inset left bar 4 px #5fd0c2 (the quest teal);
  thin gold outline inset 0 0 0 1px rgba(232,168,40,.55); shadow 0 2px 6px rgba(0,0,0,.7).
  "Next: Neon": 900 italic 12px "Arial Black", #fff, padding 0 7px 0 11px.
- Right part: gold chip, margin 2px, linear-gradient(180deg, #f2b53c, #e8a828 60%, #d6971d), text #1a1206,
  900 italic 11px "Arial Black", padding 0 9px 0 7px. "Rec. Lv 5".
- Clearances: right edge 352.2, about 20 px inside the map panel's right edge (~372); below it the Game Center pin/label
  starts at y 166 (13 px gap); to the left, Locker 47 ends near x 129.
- Legible at real phone size: see the lower half of boss_map_tag_zoom.png.

## Must be checked in the running game
- The mockup only shows the bathhouse. Check the notice at every Chapter 2 boss door: Neon Game Center, arcade, depot and Central Tower.
- Check it in the Buttons control mode as well as the floating stick.
- 2x phone screenshots of the notice and the map tag next to these pictures.
