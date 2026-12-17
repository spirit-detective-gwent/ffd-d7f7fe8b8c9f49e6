# Quest menu standard (Chapter 2 Journal)

GGD-413 / GGD-415. Checked on every update by `tools/quest_menu_check/quest_menu_check.py` against the rendered Menu > Journal at 390x844 (touch).
A FAIL blocks the update. WARNs are reviewed, never ignored silently.

## Single source of truth

- **One resolver.** `c2QuestView(id)` (BG3 journal block, `@@FFF_BG3J_BEGIN`) answers "where does quest *id* point right now" for ANY open quest.
  It runs the same `c2QT` chain the tracker and the map use (the active quest is swapped in for the call and restored), so the card's
  pin (`.bg3loc`), the tracker marker and Show on map cannot disagree. New code reads targets through it; it never builds a second pin table.
- **One step -> pin mapping** for the story mains: every step object in `c2lWordSteps` / `c2lCornersSteps` carries `pin`
  (`gym` = Genji, `tetsu` = Club Kitsune back office, a landmark key = that landmark's door). `c2lStepPin` picks the pin of the step the
  card shows (first current step, else first open one) - the same rule the BG3 card uses for its objective.
- **One fallback.** A quest with no marker of its own gets `c2PlacePin`: the place its current step (after the BG3 rewrite) or its Map line
  names (`C2PLACE` table, door coordinates via `c2DoorOf`). The Clinic door is never a default.
- **One giver table.** `C2Q_GIVER` (next to `v640From`) names the true giver of every cq2 quest. No `/^cq2_/` catch-all, no per-module
  `v640From` wrappers.
- **One possessive helper.** Runtime-built possessives go through `c2Poss(name)` (`Nails’`, `Gōda’s`). Never `who + '’s'`.
- Player-facing wording is rewritten only at render time in the BG3 `G` / `PER` / `RX` tables; quest ids, step indexes and label compares
  stay untouched.

## Static invariants (S)

| id | rule |
|----|------|
| S1 | every `cq2_*` id in the code is in `registry.json` and every registry id exists in code; `tools/quest_check/quests.json` agrees |
| S2 | the BG3 rewrite table has no orphan keys (key text exists elsewhere), no duplicates, no identity entries; every rewrite really applies |
| S3 | override ratchet: the count of `name = function` redefinitions of every tracked Journal/marker function may only go DOWN (see below) |
| S4 | no `Nails’s`; no runtime possessive without `c2Poss`; no "emblem" (they are medallions); Tetsu's item is the **ledger** (never handbook / book / slip) |
| S5 | no silent Genji catch-all giver |
| S6 | retired (legacy) quests are listed as WARN with their migration note; every active quest has a definition and a user |
| S7 | every registry entry is complete (status, giver_ok) |
| S8 | no vague phrase in a Map line (`C2QLOC`): it names a person or place, never "four landmarks", "a border street", "a lookout corner" ... |

## Rendered invariants (B), per route state, save fixture and forced step

| id | rule |
|----|------|
| B0 | the state loads and the Journal renders |
| B1 | exactly one current objective per card (no stacked objectives) |
| B2 | "Pick any one" only with two or more choices left |
| B3 | the next step names a concrete person or place; no vague wording in objective, hint or pin; every pick-one choice names a place |
| B4 | the card pin names a place in the objective; the tracked card's pin equals the marker text; the marker names the objective's place |
| B5 | exactly one tracked card; the tracked quest has a card and a marker; the marker belongs to it; the marker is never the Clinic-door fallback; the tracking strip names it |
| B6 | the card objective is the quest step (or its BG3 rewrite); the medallion counter, the Four Corners step and the card quote match the story flags (the ledger line needs `ckSlip`) |
| B7 | a finished quest leaves In progress, appears in Completed and keeps no marker; retired quests never show |
| B8 | every card carries `data-q`, a kind badge (Main/Side) and a status badge (In progress / Ready) |
| B9 | the From line is the quest's real giver (registry `giver_ok`) |
| B10 | real taps: Show on map opens the map, tracks that quest and draws exactly one ping for it at the target spot, matching the card objective; Track moves the Tracked badge; the tap reaches the button (nothing covers it) and no overlay stays stuck |
| B11 | no undefined/NaN/null text, no `Nails’s`, ledger never handbook, no emblem in rendered text |
| B12 | no two pings on one spot; every marker has coordinates inside its room |
| B13 | marker targets stand on walkable ground (WARN) |

Show on map from the Journal for a quest whose target is outside the current room opens the town map with that ping (`c2PlanOk`),
not the room's floor plan.

## Golden snapshot policy

`tools/quest_menu_check/golden.json` is the reviewed rendered menu (cards, objectives, pins, badges, givers, tracked id, marker, Completed tab)
for every state. A diff is a WARN listing what changed. Accept a new golden (`--accept`) only after a 0-FAIL run AND after looking at the
390x844 stills of the changed cards. Never accept to silence a FAIL.

## Override ratchet

`tools/quest_menu_check/wrappers.json` records how many times each tracked function (`c2QT`, `c2QDetail`, `phJournal`, `v640From`,
`c2Map`, `c2LocksT`, `v640Rows` ...) is redefined. A new wrapper FAILs S3. Fold the behaviour into the source of truth instead
(`c2QuestView`, the step `pin` field, `C2PLACE`, `C2Q_GIVER`, the shared `c2S2Hook` for S2 phase targets). When a change removes
wrappers, run `--accept-wrappers` so the lower count is locked in and cannot grow back.

## Adding a new Chapter 2 quest cleanly

1. Define it in `C2Q` (`n`, `steps`) and give it a concrete Map line in `C2QLOC` (a named place, never a vague phrase).
2. Add its giver to `C2Q_GIVER` and its entry to `tools/quest_menu_check/registry.json` (status `active`, `giver_ok`,
   `flag_driven` if its step comes from story flags, `no_marker_ok` only for a pick-one quest whose choices are the markers).
3. Marker: if the quest has its own target function, register it on an existing hook (`c2S2Hook(fn)` for S2 phase quests) rather than
   wrapping `c2QT` again; otherwise make sure every step text names a place covered by `C2PLACE` (add a row if not).
4. Steps that read awkwardly get a BG3 `G` rewrite that names place + action. Build possessives with `c2Poss`.
5. If the quest has a new place, add its aliases to `registry.json` `places`.
6. Run `quest_menu_check.py` to 0 FAIL, review the stills, then `--accept` (and `--accept-wrappers` if counts dropped).
