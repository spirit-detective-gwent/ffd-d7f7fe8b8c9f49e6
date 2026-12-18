# Bugs and Feedback: shared tracker for both bots

One shared list of every bug and piece of feedback Ernest gives, kept in the repo so **Gwent Game** and **Bot 2** read the same record before starting work. Chat history is not the record; this file is.

## How to use it

1. **Log every report.** When Ernest reports a bug or says he dislikes something, the bot that hears it adds a row right away with the next ID (`BF-001`, `BF-002`, ...), the date, the area, and what he saw.
2. **Give it a status.** `open` (reported, not fixed), `fixed` (fixed on a branch or PR, not yet confirmed by Ernest), `verified` (Ernest confirmed it, or it is live and checked).
3. **Write the permanent rule.** Say in one line what must always be true so the bug cannot come back.
4. **Name the enforcing check.** Write which verification script and check fails if the rule is broken. If no check exists yet, write `TODO: add check` and add it to the matching script (`building_check.py`, `env_check.py`, `sprite_check.py`, `move_check.py`, `codex_check.py`, or `world_props/guardrails.py`).
5. **Read before building.** Before starting any new area, building, sprite, or move, both bots read this table and the rules column, then run the enforcing checks to 0 FAIL before showing a preview.

Add new rows at the bottom. Never delete a row; change its status instead.

## Tracker

| ID | Date | Area | Description | Status | Permanent rule | Enforcing check |
|---|---|---|---|---|---|---|
| BF-001 | 2026-12-18 | World props (all chapters) | Props (boxes, crates, pallets, vehicles, fixtures) looked like they were floating above the ground. | verified | No floating objects anywhere. Every prop sits flush on the ground with its contact shadow hugging its base. | `tools/world_props/guardrails.py` (ground-contact check), run by `tools/building_check/building_check.py`; `env_check.py` `props.contact_shadow` |
| BF-002 | 2026-12-18 | Bridges, ramps, stairs, docks | Bridges and crossings were turned the wrong way, did not meet the road, or let Ryo walk through the sides. | verified | Bridges, ramps, stairs, and docks follow the actual direction of travel, connect flush to the ground or road with ramps or steps at both ends, and have solid side rails or parapets. | `tools/env_check/env_check.py` `props.bridge_solid`, plus strict visual review against Ch1 and Ch2 (TODO: add a check for travel-direction orientation and flush end connections) |
| BF-003 | 2026-12-17 | Building safe rooms (Ch2+) | Safe rooms did not match the building or were missing the standard safe-room kit, and some had a first-aid cabinet. | verified | Every Ch2+ safe room matches its building's theme and has the full kit: green SAFE ROOM sign, warm floor glow, `safe_room.mp3`, seating or rest spot, food and soda vending machines, and a Ryo & Aoi Bond XP spot. No first-aid cabinet. | `tools/building_check/building_check.py` `safe_room.safe_room_standard` |
| BF-004 | 2026-12-17 | Battle signature and double moves | Painted portrait images were used inside battle moves and looked cheap. | verified | Never use painted portrait images (`portraits/*.webp`) in battle signature or double moves. Build every beat from the real cel-shaded battle sprites (Hundred Fists / Ember Breaker pipeline); detailed art is only for reaction faces. | `tools/move_check/move_check.py` portrait asset ban (TODO: confirm the ban is live on `main`; `sig_move_check.py` is not on `main` yet) |
| BF-005 | 2026-12-18 | Chapter 3+ overworld maps | New chapter maps were too small, had floor and mist seams, and did not match the sharp Ch1 and Ch2 art style. | verified | Chapter 3+ zones are 4x the original area (2816x2304 per zone) with Ryo about 52-54 px and two-lane roads, and the ground and mist are seamless edge to edge across the full canvas. Maps stay sharp and crisp like Ch1 and Ch2: no cartoony thick outlines, blurry road edges, or flat geometric props. | `tools/env_check/env_check.py` (`layers.painted`, `layers.flat_fill`, `props.hand_drawn`, `props.procedural`, `render.palette`), plus strict visual review (TODO: add checks for 2816x2304 zone size and full-canvas seams) |
