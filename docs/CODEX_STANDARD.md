# CODEX_STANDARD

The Codex (Menu → Codex) is the player's record of everyone and everything they have met. This standard is enforced by `tools/codex_check` (README there). Design: `prep/codex_design/PROPOSAL.md`; install: `prep/codex_design/CODEX2_SPEC.md`.

## 1. Layout (390×844, phone first)
- Header: "Codex" and a completion pill `n / m` for the current tab and chapter filter.
- **5 tabs, always present** (show 0 / n rather than hiding): **People, Enemies, Places, Items, Guide**. Icon over label, ≥48 px tall, red NEW count badge.
- **Chapter switcher** under the tabs: **Ch 2 · Ch 1 · All**. Defaults to the current chapter. A chapter's rows stay hidden until that chapter starts (no Ch3 rows until Ch3).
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
- Menu paths in any game text must match the real menu: e.g. **Menu → Player → Bond**, **Menu → Player → Items**, **Menu → Player → Equipment → Outfit**, **Codex → Guide**, **Codex → Items → Gear** (K8).

## 7. How to run the check
```
python3 tools/codex_check/codex_check.py --static     # data and rules
python3 tools/codex_check/codex_check.py --jobs 4     # + live UI at 390×844 on 4 saves
```
Run it on every update that adds a person, enemy, room, street, item, tip or menu text. Exit 1 = FAIL; fix the data (write the row), never the check.
