# CODEX_STANDARD

The Codex (Menu → Codex) is the player's record of everyone and everything they have met. This standard is enforced by `tools/codex_check` (README there). Design: `prep/codex_design/PROPOSAL.md`; install: `prep/codex_design/CODEX2_SPEC.md`.

## 1. Layout (390×844, phone first)
- Header: centered Collector's Folio title "CODEX" over "THE BLADE AND THE FLAME" (approved mockups 09–12, `bot1/gg289-collectors-folio-mockups`). No header completion pill.
- **6 tabs, always present**, in a 3×2 grid: **People, Enemies, Places, Items, Skills, Tutorials**. Skills and Tutorials replace the old **Guide** tab (Skills = Core Techniques + Street Skills; Tutorials = every tutorial card seen, including the old How to Play / tip / Bond Guide pages). Label only, ≥44 px tall. Active tab = Warm Parchment `#E6D3AD` with dark ink `#181512`, antique bronze `#8C7350` borders.
- **No red tab badges** (no NEW count badges on tabs).
- **Chapter switcher** under the tabs **only on Enemies, Places, Items**: **Ch 2 · Ch 1 · All**. Never on People, Skills or Tutorials. Defaults to the current chapter. A chapter's rows stay hidden until that chapter starts (no Ch3 rows until Ch3).
- **Sub-filter pills** per tab (All + a few buckets, e.g. Enemies: Bosses / Crews / Tower). Pills wrap; nothing scrolls sideways.
- **Rows**: ≥56 px, faction stripe, face thumbnail (people/enemies) or SVG icon, name, one-line role, NEW badge. Group headers carry their own `n / m`.
- **Locked rows**: lock icon, the name **???**, and a gold "Unlock: <hint>". Never the real name or art.
- **Detail view** replaces the list; Back returns to the same scroll position. Hero portrait (people/enemies) or icon, name, role, group and chapter tags, live stats (enemy HP, cards), blurb, the live article (How to Play / tip / Bond), a **Where** card with **Show on map** (always for places), "People here" chips for places.
- One scroll per view; taps ≥44 px; text ≥11 px; no horizontal overflow.

## 2. Live-derived registry (the contract)
Everything except four hand-written fields comes from the game's own tables, so a rename or a balance change can never leave the Codex wrong:
- Names: `NM` / `CD.chars` / `INT` / `FFF_ROSTER.NAME` / item and guide tables. Portraits: `ptPaintUrl(id, 'neutral')`, then `PT` / `IMG`. Stats: `CD.chars[id].hp`, `cxCards(id)`.
- **CODEX2** is the only hand-written table: one line per id with `tab, ch, group, role, blurb, hint` and, only where needed, `name, pt, rooms, people, unlock, flag, icon`.
- `CODEX2_ALIAS` (duplicate / variant ids → their row), `CODEX2_SKIP` (ids that deliberately get no row, each with a reason), `CODEX2_LEGACY` (old SAVE.cx keys → new ids).
- **No numbers in blurbs** (HP, %, yen are rendered live).

## 3. New entities auto-surface
`codex_check` rebuilds the full entity list from the live game every run. A new fighter, NPC, room, street, item, tip or technique with no CODEX2 row (and no alias/skip) **FAILS** K1/K3/K5/K9/K15 until a row is written. The golden snapshot (G2) lists everything new this release. Rows are never removed silently (G1).

## 4. Portraits and icons
- People and Enemies use the neutral painted portrait (never a possessed one); it must be a real, non-blank file (K6).
- Every other icon is **clean inline SVG** from `CODEX2_ICONS` (48×48 viewBox, stroke = currentColor). **No emoji** anywhere in the Codex.

## 5. Unlock hooks and auto-backfill
- One entry point: `cxSeen(id)`. It resolves aliases, legacy keys, g twins / _j joins and room ids to a row, marks `SAVE.cx2[id]` and `SAVE.cx2New[id]`, and is idempotent.
- Three generic hooks, nothing per row: **fight** (start and end), **talk** (scene speaker lines, dialog portraits; a street resident also unlocks their street), **room / street** (`intGo`, `c2Go`). Old `cxAdd` calls feed `cxSeen` too.
- `unlock: 'chapter'` rows unlock with the chapter; `unlock: 'flag'` rows evaluate their `flag` expression.
- `cxBackfill()` derives unlocks from existing saves (old `SAVE.cx`, `SAVE.mb`, tips, lessons, crafts, food, gear, won streets). It runs on install, after load, on chapter change and whenever the Codex opens, so old saves open a full Codex. `cx2` and `cx2New` are kept across NG+.

## 6. Naming rules
- Never "emblem"; boss tokens are **medallions** (not seals). Minato is a place name only. **Arai Sota** (family name first). Title: **The Blade and the Flame**; no fox branding. Macrons everywhere (Chūō, Gōda, Kagerō, Shōtengai). Plain language (no unexplained Japanese terms). Hints never name who or what they unlock.
- Menu paths in any game text must match the real menu: e.g. **Menu → Player → Bond**, **Menu → Player → Items**, **Menu → Player → Equipment → Outfit**, **Codex → Tutorials**, **Codex → Items → Gear** (K8).

## 7. How to run the check
```
python3 tools/codex_check/codex_check.py --static     # data and rules
python3 tools/codex_check/codex_check.py --jobs 4     # + live UI at 390×844 on 4 saves
```
Run it on every update that adds a person, enemy, room, street, item, tip or menu text. Exit 1 = FAIL; fix the data (write the row), never the check.

## 8. Collector's Folio Codex: Skills and Tutorials (GG-295)
- **Skills tab**: only learned skills, in the order learned (`SAVE.cx2SkillOrder`), grouped **Core Techniques** (Genji) and **Street Skills** (Nails, Gōda, Masa, Taka, Jin). Each row shows the real effect in plain words (2–3 lines), taken from `C2TECH` / `OPN_CX`, plus a **Tutorial ›** pill that opens its tutorial card. No chapter filter, no hard X / Y cap.
- **Tutorials tab**: every tutorial card the player has seen, in unlock order (`SAVE.cx2TutOrder`): learned skills, the Combo Fuel Bond perk, and the old Guide pages (`how_*`, `tip_*`, `bond`, `guide_relays`, `lore_*`). Category legend (Combat, Stealth, Street, Bond, Explore) and a page count per row. Tapping a row reopens the paginated card.
- **Tutorial cards / story pop-ups**: Genji lesson cards (`c2TechShow`) and modal tips (`helpTip(..., {modal: 1})`) open the paginated Folio card, which saves itself to Codex → Tutorials. No double pop-ups.
- **Counts**: the only counts shown are the section counts on group headers (`n / m` = unlocked / listed) on People, Enemies, Places and Items. `codex_check` K12 checks that each section count matches the rows listed under it and that no tab shows a red badge.

### How a new skill or tutorial gets its Codex entry
1. Add the skill to its game table (`C2TECH` for a Genji technique, `OPN.KEYS` + `OPN_CX` for a street skill) or the tutorial to `HOWTO` / `HELP`. `codex_check` rebuilds the registry from those tables, so a new one with no row FAILS K9.
2. Add one `CODEX2` line: `tech_<key>` or `gsk_<key>` with `tab: 'skills'`; a How to Play page `how_<slug>` or tip `tip_<key>` with `tab: 'tutorials'`. Give `ch`, `group`, `role`, `blurb`, `hint`.
3. For a skill, add its Skills-row text to `skillMeta()` (plain words, real numbers from `C2TECH` / `OPN_CX`) and its tutorial card pages to `buildTutorialCard()`. Without `skillMeta()` the skill has no Skills row; without card pages it falls back to the generic text card.
4. Pick the Tutorials category in `tutCategoryOf()` if the default (Combat) is wrong.
5. It appears automatically once learned/seen (`cxSeen`, `cxBackfill`); nothing per-row is needed for unlocking beyond the usual `unlock` field.
6. Run the up-front menu check: say whether the change also needs a New Game+ or Codex update, and run `codex_check.py --static`, `--quick` and `codex_folio_check.py`.
