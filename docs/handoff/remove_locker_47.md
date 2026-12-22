# Remove Locker 47 (Ernest, Dec 22, 2026: "Just delete the locker 47")

New Game+: yes, already handled here, no menu change. Codex: no.

Branch `bot1/remove-locker-47`, built on `bot1/ngplus-missed-gear` (`d8e2019a`). Ship both together as update 6. This replaces the Locker 47 item in `ngplus_missed_gear.md`. No replacement and no new dialogue.

## Removed from `index.html`
- the locker tag beside the station and its CSS
- the Locker 47 map pin
- `c2Locker()`: locked line, armband scene, empty line and the +5 Spirit Essence
- the key given for beating the arcade boss (Nails)
- the `locker` demo shortcut and the locker letter in the tag signature

## Kept
- beating Nails, his after-fight scene and the arcade seal
- the station, its door, prompt and map pin
- Essence already earned from the locker in old saves
- `delete N.gear.keys` in New Game+, so an old key never carries into a new run
- the keycard locker and school lockers, which are unrelated

Old saves that hold the key or the opened flag still load; the leftovers do nothing.

## Checks
- new Chapter 2 save: 16 PASS / 0 FAIL
- old save holding the key: 17 PASS / 0 FAIL
- old save with the locker already opened: 18 PASS / 0 FAIL
- old save with the key into Classic New Game+: 19 PASS / 0 FAIL
- `ngplus_coverage`: 347 PASS / 0 WARN / 0 FAIL; `ngplus_check`: 22 PASS / 0 FAIL

Run at 390x844. The arcade win was run through its win code, not a played fight. The release gate was not run on this branch.
