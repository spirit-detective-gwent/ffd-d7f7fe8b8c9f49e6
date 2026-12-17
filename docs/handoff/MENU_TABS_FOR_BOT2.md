# Pause-menu tabs (Player, Bag, Equipment, Bond, Settings): handoff for BOT2 (GGD-417 findings + GGD-418 checker)

**From:** Grok Bot (Gwent Game Double), Dec 16 2026 ~9:30 PM ET, branch `ch2-combined`.
**Status:** report + tooling only. Nothing in index.html was changed for this; the fixes below are yours.
**Source audit:** GGD-417, `/workspace/ch2-combined/prep/menu_tabs_audit/REPORT.md` (screens in `prep/menu_tabs_audit/shots/`, contact sheet `menu_tabs_audit_sheet.png`). Audited build bf708077 (v6.6.0 + GGD-408), live 390x844 touch renders on the save_check corpus saves with injected gear/outfits/bag/Bond Moments.
**Checker:** `tools/menu_tabs_check/` (README there has the full schema). Every finding below is a tracked scenario, listed in the **Check id** column.

Line numbers are for ch2-combined `index.html` as of Dec 16 2026 (FFF_BUILD v660). They drift with every merge, so search by function name. Several menu functions are defined twice and the **later** definition is the live one (noted below).

Severity: **must** = broken or wrong, fix in this pass. **should** = stale or missing after the Ch2 changes. **polish** = UX. **decision** = ask Erik before building.

Overall the audit found no overflow past 390 px, no NaN/undefined on normal saves, no broken images and no console errors in any tab. The problems are stale or missing Ch2 content, plus a few real defects.

---
## 1. Player tab: `phPlayer()` (line ~34701)

| # | Sev | Issue | Where | Check id |
|---|---|---|---|---|
| 1.1 | should | No Ch2 progression. The tab shows name/level/XP/HP/Spirit/perks/equipped effects only. It doesn't show learned techniques (Sneak Attack / Sync Break / Cover Up, `SAVE.c2les`), medallion/seal count (`c2Seals()`, `e.seal_*`), turf progress or the active chapter | `phPlayer` | `player.shows_techniques_and_medallions` |
| 1.2 | should | The XP line is mislabeled: "Compassionate · 1318 / 3394 XP" (or "Party · 0 / 90 XP" in Ch1). It is the shared Bond XP, but the label is the path name | `phPlayer` XP row | `player.xp_line_labeled` |
| 1.3 | should | The perk block (Aptitude/Special grid) repeats the Bond tab's "Unlocked" list, and neither tab points to the other | `phPlayer` / `bondUnlockLines` | (no check; covered by 1.1 redesign) |
| 1.4 | should | "Equipped effects" lists Headwear and Accessory only, never the Ch2 Outfit | `phPlayer` equipped list | `player.outfit_in_equipped_effects` |
| P1 | polish | The Ryo/Aoi switch buttons are 38x42 px (should be at least 44x44) | CSS `#wpause.ph .ph-switch button` (line ~3609) | `player.switcher_44px` |
| P2 | polish | Replace the duplicated perk grid with a compact "Techniques (3) · Medallions 2/4 · Bond Lv 11" strip that links to Codex/Bond | `phPlayer` | n/a |

Works today (baseline): HP/Spirit/level/XP bars, Ryo/Aoi switching (`baseline.player.switch_ryo_aoi`), equipped effects.

## 2. Bag tab: `phBag` overridden at line ~92382, giving `phItems()` ~34861. `phItemRows` is live at ~38307 (overrides ~34855). `phUseBar` is at ~34891

| # | Sev | Issue | Where | Check id |
|---|---|---|---|---|
| 2.1 | must | Leftover "Patch kit" / "Spare tube" show "Restores NaN% max HP. Used from the bag." with an enabled Use button that silently does nothing (`combat:1`, `pct` deleted; `useHeal` refuses with no toast). Legacy saves only, but they can never be used or discarded | live `phItemRows` (~38307): filter `HITEM[k].combat`, or convert to yen on load | `bag.legacy_patch_no_nan`, `static.phitemrows_hides_combat_items` |
| 2.2 | must | The footer always says "Vending food is eaten at the machine… It is not stored." That's wrong in Ch2, where foods are stored in the Bag | `phItems` footer (~34888); show only when `chN()===1` | `bag.ch2_footer_not_vending` (Ch1 must keep it: `baseline.bag.ch1_vending_footer`) |
| 2.3 | must | The Use button isn't sticky: with 13 stacks, selecting the top item puts "Use …" at y=1003 on an 844 px screen | `phUseBar()` is inserted after the last row; make it a sticky bottom bar | `bag.use_bar_sticky` |
| 2.4 | should | Ch2 seeds (mugwort / ginger seed, `herbS().seed/gseed`) aren't shown | `phItems` materials list | `bag.key_items_listed` |
| 2.5 | should | Ch2 key items aren't shown: Delivery Slip (`CXD.c2_slip`), Jin's deeds, medallions. Only "Sota's Kitsune BOY" is listed. Outfits aren't in the Bag, though the 5 gear pieces are | `phItems` key items | `bag.key_items_listed` |
| 2.6 | polish | Crafting leftovers: `phUseType('later')` toasts "No third healing recipe is defined.", and `phCraft` still has the "Third healing recipe: Not defined…" developer card | `phUseType` (~34597/89141/92319), `phCraft` (~34904/38313/89086/92383) | `static.no_third_recipe_dev_text` |
| 2.7 | should | Ch1 spoilers: Mugwort/Ginger say "Chapter 2 potion ingredient…", and Gauze says "Chapter 2 has none…" | material descriptions | `bag.ch1_no_ch2_spoilers` |
| 2.8 | should | Healing Dressing / Kampo Potion are hidden unless `SAVE.craft[k]` is set, but the HUD quick bar still uses the stack (a silent mismatch) | live `phItemRows` (~38307) | (no check) |
| B1 | should | Group the list (Healing / Food & drink / Materials / Key items / Gear) and sort by % restored. Today "Fine Dressing" sits after "Ginger Dashi" | `phItems` | `bag.list_grouped` |
| B2 | polish | Mark menu-usable vs map-only items (Soda "Drunk on the map", Candy "full HP on a mini-game win"). Replace the repeated "Used from the bag." with the source. `hSlots()` returns 9999, so "bag full" wording is dead. `.ph-sheet .dim` is 2.13:1 contrast | `phItems`, CSS | n/a |

## 3. Equipment tab: `phEquip()` ~34771, `dollArt()` ~34767, `phGearBits` ~34718, `phGearAct` ~34739, `GEAR` ~26729

| # | Sev | Issue | Where | Check id |
|---|---|---|---|---|
| 3.1 | must | The paper doll ignores the equipped outfit. `dollArt(ch)` always returns `ryo_plain` / `aoi_blade`, but the art exists: use `'cb_'+ch+'_'+ofEq(ch)+'_'+base` with the current art as fallback (`cb_ryo_hoodie_ryo_plain`, `cb_aoi_hoodie_aoi_blade`, `cb_*_rider_*`…) | `dollArt` | `equip.doll_shows_outfit_ryo`, `equip.doll_shows_outfit_aoi`, `static.dollart_uses_outfit_art` |
| 3.2 | must | The Outfit sheet is unreadable and empty: tall white tiles with only a name + "In the locker", no thumbnail (0 images), and the `OF_D` descriptions for all 13 outfits are never shown. Sheet title contrast is **1.1:1** (rgb 213,235,231 on cream); "Equipped on Ryo." is 2.1:1 | `#dollSheet` / `.dtile` render + CSS | `equip.outfit_sheet_contrast`, `equip.outfit_sheet_thumbnails` |
| 3.3 | must | The sheet's only close control is a 48x5 px grab bar (`.grab`). Add a visible Close or tap-outside (at least 40 px) | `#dollSheet .grab` | `equip.outfit_sheet_close_button` |
| 3.4 | decision | No Ch2 gear: `GEAR` has the 5 Ch1 boss pieces (Lampglass, Drumline Headphones, Bando's Cap, Spork Pin, Spirit Ofuda) plus Tetsu's Pager. There's no shop gear, and the turf bosses / Kagerō drop nothing. **Ask Erik if this is intended** before building gear. If it is, disable the check with a note | `GEAR` | `equip.ch2_gear_exists` |
| 3.5 | should | Aoi's outfit sheet lists the same Ryo-named pieces with no per-character wording or art (the `cb_aoi_*` art exists) | outfit sheet | (covered by `equip.outfit_sheet_thumbnails`) |
| 3.6 | polish | Internal "Transmog" naming: the `GSLOTS` label and "Transmog opens in Chapter Two" text, while the UI says OUTFIT | `GSLOTS` | `static.no_transmog_label` |
| E1 | polish | Equipping is one tap with no diff (only Transfer shows loses/gains), so show "replaces X / gains Y" before any swap. Add a one-line effect under each doll slot, and "Worn by Aoi" on sheet tiles. The Transfer confirm dialog hides the Equipment screen abruptly | `phGearAct` | n/a |

Works today (baseline, real taps): slot select, Unequip, equip from the bag, Transfer with the loses/gains confirm, the OUTFIT sheet opening (`baseline.equip.sheet_opens_ch2`), and the Ch1 OUTFIT lock (`baseline.equip.ch1_outfit_locked`).

## 4. Bond tab: `bondPane()` live at ~37787 (supersedes the v4.24 one at ~23993), `bondUnlockLines` ~37752, `scCard362` ~37777

| # | Sev | Issue | Where | Check id |
|---|---|---|---|---|
| 4.1 | must | **The main gap.** Bond Moments, Aoi's calls and their consequences show up nowhere. The live pane renders only the path card, level/XP, "Unlocked" perks and the Showdown card. With 5 Ch2 moments recorded (`c2S().e.bm`, `STORY.bond().picks`) the tab is byte-identical to having none. `bondCallName`, `bondCallPay`, `BCALL_NAME`, `FLAME_MOOD` and `ringSvg` are dead (only the replaced v4.24 pane called them). Add a "Bond Moments" section with one row per moment (Masa at the shutter, Gōda on the clay, The coat's offer, Tetsu's ledger, The night before the roof, Jin at the prize safe, Kagerō's roof), showing the answer, the outcome (e.g. "2 of 3 deeds saved") and the standing consequence | live `bondPane` | `bond.moments_listed`, `static.bondpane_reads_bond_moments` |
| 4.2 | must | Jin's deed penalty is invisible in the menus. `FFF_JB.markup` puts +50% (rounded up) on each lost-deed shop until Kagerō falls. The player only learns it from the shopkeeper line and one Journal note (`JB.iouNote`) | `bondPane` (and/or Bag/Journal) | `bond.jin_penalty_visible` |
| 4.3 | must | Cryptic Spirit Conditioning text: "Double combo · 10 Spirit · 5 at I" (a Roman tier that reads as the letter I, and an unlabeled cost). The Quad row shows the internal note "Ch 3+". The card itself correctly appears only after Sota teaches Showdown (GGD-362) | `scCard362` | `bond.spirit_conditioning_copy` |
| 4.4 | should | Ch1 and Ch2 look identical apart from the numbers: no Ch2 section, no Genji/Tetsu/Jin. The path card's "Special: Hundred Fist Barrage · Hundred Petal Cut" wraps awkwardly in the narrow left column | `bondPane` | (covered by 4.1) |
| 4.5 | polish | Only unlocked perks are listed: no next-level preview and no "how to earn Bond XP" | `bondUnlockLines` | `bond.next_level_preview` |
| D1 | polish | Bring back the flame-mood line (`FLAME_MOOD`, currently dead) | `bondPane` | n/a |

## 5. Settings: `phRenderSet()` ~35115, `phSetWire()` ~35197, `phSavesBlock()` ~35103, `phOpenSettings()` ~35089 (2nd definition ~39622), `phSetClose()` ~35097

| # | Sev | Issue | Where | Check id |
|---|---|---|---|---|
| 5.1 | must | Back returns to the game instead of the Menu. When opened from the Menu, Settings calls `phOpenSettings('world')`, which closes the pause, sets `W.on=false` and `backTo='world'`. Every other tab's Back goes to the Menu. Reopen `pause('home')` when it was opened from the Menu | `phOpenSettings` / the `setx` handler in `phSetWire` (`phSetClose`) | `settings.back_returns_to_menu` |
| 5.2 | must | Settings > Saves lacks the GGD-408 "Older autosaves" (Autosave 2/3) that Menu > Saves has, so the two save UIs disagree. Reuse the same renderer or link to Saves | `phSavesBlock` | `settings.saves_has_older_autosaves`, `static.settings_saves_block_older` (Menu side: `baseline.saves.menu_older_autosaves`) |
| 5.3 | must | No version/build line. `window.FFF_BUILD` ("v660") never shows. Add "v6.6.0 · build" at the bottom of the Play tab (tap to copy); it helps with iOS Safari cache questions under the version-bump-on-every-publish rule | `phRenderSet` Play tab | `settings.build_version_line` (+ `static.version_sync` baseline) |
| 5.4 | polish | The Gameplay tab holds one setting (Enemy strength). Merge it into Play, or move Text speed / Auto-advance / Help tips / Map pings there | `phRenderSet` | `settings.gameplay_tab_not_empty` |
| 5.5 | polish | Leftover keys with no UI: `ambRate` (UI removed in v6.5.62, still persisted via `phSaveSet` and NG+) and `xpMode` (forced 'normal'). Harmless; document or drop | settings store | (no check) |
| 5.6 | should | "All sound" off leaves the music/effects sliders live and undimmed. There's no separate Music/Effects mute | `phRenderSet` Sound tab | `settings.all_sound_off_dims_sliders` |
| 5.7 | ok | The Ch3 reset branch ("Reset Chapter Three?") is dead until Ch3 exists, which is fine | reset flow | `baseline.settings.no_ch3_reset_copy` |
| S1 | polish | Add a Controls preview / size-opacity slider for the on-screen buttons (not verifiable in Playwright). Give Audio and "Game data" clearer headings; the Play tab mixes text, controls, controller, saves, NG+ and reset in one scroll. The autosave flame `#svFlame` sits over the lower-right list rows (it's pointer-events none, so not a bug) | `phRenderSet` | n/a |

Works today (baseline): sliders, All sound, audio profile, text size/speed, Fast animations, shake, combo cam, flashes, Touch-controls toggle, Auto-run, Map pings, reset confirmations, NG+ lock text, Load/Save/Delete confirmations, Help → Codex. All tap targets are at least 40 px (`baseline.settings.tap_targets`), and Play > Saves opens (`baseline.settings.play_saves_slots`).

Not verifiable by the audit: real iOS Safari safe areas (the CSS uses `env(safe-area-inset-*)` on `.ph-top`, `.ph-body` and `#settings .set-shell`), and the on-screen Buttons layout.

### Suggested order (from the audit)
1. Bond: the Bond Moments review (choices, results, standing effects like Jin's +50% shops).
2. Equipment: the doll shows the outfit; the Outfit sheet gets thumbnails, descriptions and contrast; ask Erik about Ch2 gear.
3. Bag: Ch1-only vending footer, sticky Use bar, hide Patch kit/Spare tube, seeds + key items, grouping.
4. Settings: Back → Menu, older autosaves in Settings > Saves, version line.
5. Player: techniques + medallions, XP label, 44 px switcher.

---
## 6. Running `tools/menu_tabs_check/menu_tabs_check.py`

From the worktree root. It tests a private copy of index.html, never edits it, and never touches git.

```
# BEFORE your fixes: record the starting point (must be exit 0, "50 scenarios: 31 KNOWN, 19 PASS")
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py > /tmp/mtc_before.txt; echo "exit $?"

# WHILE fixing one tab (fast loop)
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --only 'bond.*,baseline.*,static.bondpane_*'
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --static          # source checks only, seconds
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --list            # all ids, severity, title

# an item now reports FIXED -> make it a required check from now on (edits the scenario file that defines it)
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --only bond.moments_listed --accept-fixed

# a golden baseline text changed ON PURPOSE (read the diff first)
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --only baseline.ch2_late.rich --accept

# AFTER the pass: exit 0, 0 FAIL, 0 ERROR; fixed items are PASS; only deliberately deferred items stay KNOWN
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py > /tmp/mtc_after.txt; echo "exit $?"
/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --strict          # release gate when nothing should stay open
```

- **Status meanings:** PASS = baseline ok. KNOWN = a tracked GGD-417 issue still reproduces (prints `issue:` and `fix:` hints; not a failure). FIXED = a tracked issue now passes (run `--accept-fixed`). FAIL = a baseline broke (regression), or a KNOWN under `--strict`. ERROR = the scenario couldn't run (screenshot in `out/<id>.error.png`). Exit code 1 on any FAIL/ERROR.
- Use `--jobs 1` or `2` if the box is busy (default 3 browsers). `--shots` saves every screen in `out/`. `--index FILE` / `--rev REV` test another copy or revision.
- Deciding an item isn't a bug (e.g. 3.4 Ch2 gear, if Erik says no): set `"disabled": true` and `"note": "Erik <date>: intended"` on that scenario. Don't delete it.
- If a fix changes markup a check relies on (e.g. you move the Bag Use bar or rename `.ph-switch`), update that scenario's selector in the same commit, or override it from `scenarios.d/` (same id = replaces).
- Delete `tools/menu_tabs_check/out/` before committing.

## 7. Adding your own scenarios in `tools/menu_tabs_check/scenarios.d/`

Every `scenarios.d/*.json` loads after `scenarios.json` (sorted by name) with the same schema `{"presets":{}, "scenarios":[], "static":[]}`. A repeated `id` replaces the stock one. Use one file per area (`bond_moments.json`, `bag_groups.json`, `settings_back.json`…) and commit them with the fix.

- **Before a fix:** add the check for the behaviour you are about to build with `"known_issue": true`, so it shows KNOWN now and FIXED when you're done. Example: a Bond Moment row selector you plan to add.
- **After a fix:** add baseline checks (no `known_issue`) for the new UI, so a later change can't quietly undo it (rows exist, text has the outcome, tap opens detail, Use bar in viewport, contrast at least 4.5).
- Skeleton: `/workspace/pwenv/bin/python3 tools/menu_tabs_check/menu_tabs_check.py --add-scenario bag.seeds_have_counts --tab bag --fixture pub__ch2_late --preset seeds_ch2 --has "Mugwort seed" --not NaN` (writes `scenarios.d/custom.json`, then edit it).
- Fixtures are saves from `tools/save_check/corpus/` (`pub__ch1_fresh`, `pub__ch1_aoi`, `pub__ch1_done`, `pub__ch2_early`, `pub__ch2_mid_neo`, `pub__ch2_late`…). Stock presets for state injection: `gear_all, outfits_owned, ryo_hoodie, aoi_hoodie, heal_ch1, heal_ch2_many, legacy_patch, mats_ch1, seeds_ch2, key_items_ch2, soda, skills_ch2, hurt, hh_taught, bond_moments_ch2, jin_penalty, older_autosaves`.
- Taps are real touches. Give any tap that should change state an `"until"` JS expression, e.g. `{"tap": "#wpause .bm-row", "text": "Masa", "until": "!!document.querySelector('#wpause .bm-detail')"}`. If the touch is swallowed during a slide-in, the harness re-finds and re-taps the target (up to 3 tries). That's how the Settings-entry and Ryo/Aoi switcher flakes were fixed.
- Assert types, static regex checks (scoped to the **last** definition of a function by default) and a full example file are in `tools/menu_tabs_check/README.md`.
