# Handoff: New Game+ lets missed gear be found again (leftover saved details)

- **Branch:** `bot1/ngplus-missed-gear`, from `origin/bot1/ngplus-coverage-check` at `ba9388fe`
- **New Game+:** yes. The rules change in every mode (Classic NG+, Fresh Start, Custom). **No menu change:** no row is added, removed or renamed.
- **Codex:** no.

## Rule (Ernest, Dec 22, 2026)
Anything missed in the last run can be found again in New Game+ if it was never picked up, but its normal requirements still apply. Some Chapter 1 accessories are tied to a bond path; for example, Bando's cap is only available on the Compassionate path.

## Changes
1. `index.html`, `ngBuild()` (after the parked-fighter `gouki`/`sp` reset), in every NG+ mode:
   - `delete N.gear.miss`: missed-unlock marks from the last run
   - `delete N.gear.lampOk`: library lamp flag (Lampglass Earring vs Drumline Headphones)
   - `delete N.gear.capWait`: Bando's cap "Later" wait
   - `delete N.gear.keys`: clears the old Locker 47 key from saves made before Locker 47 was removed (Locker 47 was removed on Dec 22, 2026; see `remove_locker_47.md`)
   - `delete N.chars[k].hp` for each parked fighter: an old low value made the paid hotel rest look needed at full health (`restFull()` reads it)
   - `gear.eq`, `gear.hide` and `gear.later` are unchanged. Owned gear (`gear.own`) still follows the Equipment & Yen row.
2. `tools/ngplus_check/ngplus_decisions.json`, `nested_fields`:
   - `gear.miss`, `gear.lampOk`, `gear.capWait`, `gear.keys`, `char.hp` (the `gear.keys.locker` entry was dropped when Locker 47 was removed): now `always_reset`
   - `gear.eq`: now `row equip` (Classic keeps, Fresh Start resets)
   - `gear.hide`, `gear.later`: stay `always_kept`, now marked recorded
   - the `gear.keys` note is corrected: the key comes from the arcade boss, not a shop
3. `tools/ngplus_check/nested_probe.py`: `gear.eq` is now judged by the worn pieces (head / acc / tm) instead of by whether the object itself survives. The object stays in every mode, so before this change the new `row equip` entry would have failed as `always_kept`. Game behavior is not affected.

## Accessory conditions (read from the code, `gearGate()` and the pickup code)
| Item | Chapter | Where | Conditions |
|---|---|---|---|
| Lampglass Earring | 1 | Library Archive search | Mizuno beaten, and the lamp earned this run (`lampOk`: Mizuno beaten before the Silence Rule). Not if the Drumline Headphones are owned. |
| Drumline Headphones | 1 | Art & Music Print Studio drawer | Mai beaten, all tempo murals finished in tune, lamp **not** earned this run, earring not owned. No bond path. |
| Spork Pin | 1 | Cafeteria dining hall | Strategic path, the Strategic answer to Aoi's cafeteria question, Bond Level 3+, Kurata beaten. |
| Bando's Black Cap | 1 | After beating Bando (Sports Storehouse) | Compassionate path (`balanced`) and Bond Level 3+. Below Level 3 it waits (`capWait`) and is handed over at the next bond gain once Level 3 is reached. Other paths: never. |
| Spirit Ofuda | 1 -> 2 | Earned when Gouki is beaten, handed over on the first Chapter 2 free walk | Fierce path, the Fierce answer at Gouki if one was picked, Bond Level 4+. |
| Tetsu's Pager | 2 | Club Kitsune, after dealing with Tetsu | Story reward: given if not already owned. No bond path condition. |

Locker 47 was removed from the game on Dec 22, 2026 (Ernest: "Just delete the locker 47"). Its reward was +5 Spirit Essence once per run.

Chapter 2 has no other accessories (Ernest, Dec 16: Chapter 2 has outfits, no new accessories). Clearing the fields above cannot grant an item without its conditions: every pickup still goes through `gearGate()`, and the miss mark only decides whether the spot can still be searched.

## Checks
See the report for exact counts. Summary:
- `ngplus_coverage`: 348 PASS / 0 WARN / 0 FAIL (the base branch was 340 PASS / 8 WARN / 0 FAIL; the 8 undecided fields are now decided).
- `ngplus_check`: 22 PASS, 0 FAIL.
- Played in the running game (headless Chromium, 390x844), with test saves set up in localStorage, in Classic, Fresh Start and Custom (Equipment & Yen = Reset):
  - a missed Lampglass Earring is found again; before this change it stayed hidden
  - the earring vs headphones case follows this run's lamp result
  - the cap "Later" case on Compassionate gets the cap after Bando; before this change, the old wait handed it over at a bond gain before Bando
  - the cap is not offered on Fierce or Strategic
  - at full health the hotel rest says "you're rested"; before this change it offered the paid rest
  - the Locker 47 key was earned again from the arcade boss win, and its reward was +5 Spirit Essence once per run (Locker 47 has since been removed)
- Note: a missed Spork Pin already came back before this change through the cafeteria's shiny pickup, which skips the miss check. The Search tag was hidden; now it shows again.
