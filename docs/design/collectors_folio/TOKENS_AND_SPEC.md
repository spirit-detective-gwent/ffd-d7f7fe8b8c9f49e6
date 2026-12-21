# Collector's Folio — Menu Overhaul Design Reference (GG-289)

Design reference branch for Bot 2: `bot1/gg289-collectors-folio-mockups` (not for merging; reference only).
All mockups were approved by Ernest on Dec 21, 2026. Every screen is laid out for **390×844** (some PNGs are exported at 2× = 780×1688).

- `mockups/` — the approved final PNGs, renamed by screen.
- `sources/` — the HTML/CSS generators each mockup was rendered from (kept under their original names). Image paths inside them point at the local box (`/workspace/pub/...`), so they are for reading the exact CSS, not for re-rendering as-is.
- This file — the design tokens pulled from those generators, plus the full locked-in spec.

## 1. Mockup index

| # | File in `mockups/` | Screen | Source generator |
|---|---|---|---|
| 01 | `01_menu_home_folio.png` | Menu Home | `v4_1_menu_home_folio` |
| 02 | `02_player_view_deck_shonen_bonus_folio.png` | Player with View Deck + Shōnen Showdown Bonus | `v4_2_player_with_deck_folio` |
| 03 | `03_equipment_folio.png` | Equipment (3 slots, centered) | `v2_2_equipment_folio` |
| 04 | `04_items_healing_folio.png` | Items → Healing (read-only) | `v5_2_items_inventory_folio` |
| 05 | `05_items_crafting_ingredients_folio.png` | Items → Crafting Ingredients (flat list, red New dots) | `v8_1_items_ingredients_clean` |
| 06 | `06_items_key_items_folio.png` | Items → Key Items (Sota's Kitsune BOY tap-to-look, Tetsu's Ledger) | `v7_2_items_key_items_folio` |
| 07 | `07_battle_deck_signature_spotlight_folio.png` | Battle Deck — Obsidian Arsenal + Signature Spotlight | `v6_8_folio_signature_spotlight` |
| 08 | `08_battle_deck_card_inspect_folio.png` | Battle Deck — full-screen tap-to-inspect | `v6_5_card_fullscreen_inspect` |
| 09 | `09_codex_skills_folio.png` | Codex → Skills | `v3_2_codex_skills_folio` |
| 10 | `10_codex_tutorials_list_folio.png` | Codex → Tutorials list | `v3_3a_tutorials_list_ffr` |
| 11 | `11_tutorial_card_page1_folio.png` | Tutorial card, page 1/2 | `v3_3b_tutorial_card_ffr` |
| 12 | `12_tutorial_card_page2_folio.png` | Tutorial card, page 2/2 | `v3_3c_tutorial_card_p2_ffr` |
| 13 | `13_settings_play_folio.png` | Settings → Play | `v8_2_settings_play_tab` |
| 14 | `14_settings_controls_folio.png` | Settings → Controls | `v8_3_settings_controls_tab` |
| 15 | `15_settings_display_folio.png` | Settings → Display | `v8_5_settings_display_tab` |
| 16 | `16_settings_sound_folio.png` | Settings → Sound | `v8_6_settings_sound_tab` |
| 17 | `17_saves_folio.png` | Saves (Auto-save, 3 slots, Backup, Older autosaves) | `v8_4_save_load_folio` |
| 18 | `18_journal_in_progress_folio.png` | Story Journal → In progress | `v9_1_journal_active_folio` |
| 19 | `19_journal_completed_folio.png` | Story Journal → Completed | `v9_2_journal_secondary_folio` |
| 20 | `20_new_game_plus_folio.png` | New Game Plus (Title Screen only once unlocked) | `v3_4_ngplus_folio` |

Superseded drafts that are **not** included: `v4_3_view_deck_folio` (text-row deck), `v4_4_items_folio` (had USE buttons), `v5_1_view_deck_cards_folio` (no Signature Spotlight / Essence / Sort), `v6_1`–`v6_4`, `v6_6`, `v6_7` (angled/skewed styles rejected: "clean and un-skewed, no angled ribbons"), `v7_1_items_ingredients_folio` (had chapter headers), `v7_3_settings_folio` (3-tab, old Game Data footer), `v3_1_player_folio` (replaced by 02).

## 2. Design tokens (from the mockup CSS)

### 2.1 Palette

| Token | Hex | Use |
|---|---|---|
| `--cf-bg-top` | `#141216` | Page background, top |
| `--cf-bg-bottom` | `#09080a` | Page background, bottom |
| `--cf-panel-top` | `#1d1c1f` | Panel / card surface, top |
| `--cf-panel-bottom` | `#141316` | Panel / card surface, bottom |
| `--cf-tile-top` | `#1e1d20` | Menu Home tiles, top |
| `--cf-tile-bottom` | `#131215` | Menu Home tiles, bottom |
| `--cf-inset-ring` | `#0a0a0b` | Inner dark ring of the double-frame |
| `--cf-inset-band` | `#17161a` | Inner band of the double-frame |
| `--cf-well` | `#0f0e10` | Recessed wells: tab strips, chips, count badges |
| `--cf-well-2` | `#100f12` | Collapsible History row |
| `--cf-btn-top` | `#232226` | Dark button / back button, top |
| `--cf-btn-bottom` | `#151417` | Dark button / back button, bottom |
| `--cf-btn2-top` | `#2c2b30` | Secondary action button (Track), top |
| `--cf-btn2-bottom` | `#17161a` | Secondary action button, bottom |
| `--cf-border` | `#555358` | Main panel / tile border |
| `--cf-border-soft` | `#4f4d51` / `#4a484c` | List rows, utility buttons |
| `--cf-border-btn` | `#5a585c` | Back / close buttons, chips |
| `--cf-border-tab` | `#3d3b3f` | Tab strip border |
| `--cf-border-btn2` | `#6a686e` | Secondary button border |
| `--cf-text` | `#dcd9d3` | Body text |
| `--cf-text-strong` | `#f1efe9` / `#eceae4` | Tile labels, emphasis |
| `--cf-text-btn` | `#e6e3dc` | Button labels |
| `--cf-text-muted` | `#a6a39e` | Subtitles, helpers |
| `--cf-text-faint` | `#9a9792` | Section ornaments, captions |
| `--cf-silver-line` | `#8f8c88` | Divider rules, avatar ring |
| `--cf-silver-hi` | `#f4f2ee` | Title gradient top |
| `--cf-silver-mid` | `#b9b6b0` | Title gradient middle |

**Silver (selected / primary) surfaces**
- Selected tab, primary button, `OPEN ›` / `JOURNAL ›` pill: `linear-gradient(#f1efea, #b3b0aa 60%, #d9d6d0)`, border `#d6d3cd`, text `#0f0e10` / `#141316`, `box-shadow: inset 0 1px 0 #fff`.
- Alt primary: `linear-gradient(#f3f1ec, #b6b3ad 60%, #dcd9d3)`, border `#e2dfd9`.
- Title text (brushed silver): `linear-gradient(#f4f2ee, #b9b6b0 55%, #e9e6e0)` with `-webkit-background-clip: text; color: transparent`.

### 2.2 Crimson and gold accents (used sparingly)

| Token | Value | Use |
|---|---|---|
| `--cf-crimson` | `#8e1f2b` | ON toggles, accent rules, diamond ornaments, Journal recap left bar |
| `--cf-crimson-deep` | `#5a1018` | ON toggle gradient end |
| `--cf-crimson-edge` | `#a8404a` | ON toggle border |
| `--cf-danger-top` | `#3a171b` | Reset game / Delete / legacy NG+ button, top |
| `--cf-danger-bottom` | `#240d10` | same, bottom |
| `--cf-danger-border` | `#7a2a32` | same, border |
| `--cf-danger-inner` | `#1a080a` | same, inner ring |
| `--cf-new-dot` | `#ff5a5a` | Red **New** dot (8×8 px circle, `box-shadow: 0 0 0 2px rgba(10,9,11,.6)`) |
| `--cf-gold` | `#c9a24a` | Journal "TRACKING" label, Tracked badge text/border |
| `--cf-gold-badge` | `linear-gradient(#ecd49a, #c29d4f)`, text `#1a1408` | Journal **TRACKED** badge |
| `--cf-gold-tray` | `rgba(201,168,96,…)` / `rgba(214,178,104,.55)` | Signature Spotlight tray trim and card frames |
| `--cf-done` | `#6f8f86` border, `#b9d6cc` text | Journal Completed seal / status |

ON switch: `background: linear-gradient(#8e1f2b, #5a1018); border-color: #a8404a`.

### 2.3 Backgrounds and brushed texture

Page background (`body`):
```css
background:
  radial-gradient(ellipse at 50% 0%, rgba(130,130,140,.16), transparent 55%),
  repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 5px),
  repeating-linear-gradient(-45deg, rgba(0,0,0,.18) 0 2px, transparent 2px 6px),
  linear-gradient(#141216, #09080a);
```

Panel / tile (brushed gunmetal with metallic double frame):
```css
background: linear-gradient(180deg, #1d1c1f, #141316);
border: 1px solid #555358;
box-shadow:
  inset 0 0 0 1px #0a0a0b,
  inset 0 0 0 4px #17161a,
  inset 0 0 0 5px rgba(200,198,192,.14),   /* thin silver hairline */
  0 4px 12px rgba(0,0,0,.5);
```
Quieter rows use the same structure with a 3px band and `rgba(200,198,192,.10)` hairline.
Dark buttons: `linear-gradient(#232226, #151417)`, border `#5a585c`, `box-shadow: inset 0 1px 0 rgba(255,255,255,.07), 0 2px 5px rgba(0,0,0,.5)`.
Story strip: `linear-gradient(90deg, #232226, #16151a)`.
Tab strip (segmented): `background:#0f0e10; border:1px solid #3d3b3f; box-shadow: inset 0 2px 6px rgba(0,0,0,.6); padding:4px; gap:4px`; tabs 48px tall.
Section divider: 1px `linear-gradient(90deg, transparent, #8f8c88, transparent)` with a 6×6 px rotated-square diamond `#9a9792`. Crimson variant: `linear-gradient(90deg, #8e1f2b, transparent)`.
Battle Deck brushed gunmetal plate: `linear-gradient(180deg, #3a3a40 0%, #26262b 18%, #1b1b1f 52%, #232328 80%, #141417 100%)`.

**Signature Spotlight tray:**
```css
background: radial-gradient(ellipse at 50% 0%, rgba(201,168,96,.10), transparent 60%),
            linear-gradient(180deg, #0e0d10, #161519 55%, #121115);
border: 1px solid #5b564c;
box-shadow: inset 0 0 0 1px #070608, inset 0 0 0 3px #1a181b,
            inset 0 0 0 4px rgba(201,168,96,.28), inset 0 3px 10px rgba(0,0,0,.7),
            0 4px 12px rgba(0,0,0,.5);
/* signature card frame */
.sigw .fr { inset:-6px; border:1px solid rgba(214,178,104,.55); border-radius:11px;
  box-shadow: 0 0 0 1px rgba(90,16,24,.6), 0 0 16px rgba(214,160,70,.18), 0 10px 18px rgba(0,0,0,.7); }
```
Signature cards are scaled 1.125×, grid cards 0.9583×. Stack edges: `linear-gradient(160deg, #34333a, #1a191d)`, `1.5px solid #6a686e`, radius 9px, offset +5px each. `×N` count pill: `linear-gradient(#f6f4ef, #b8b5af 60%, #dedbd5)`, radius 12px.

### 2.4 Typography

- **Headers:** `Cinzel` (fallback `'Trajan Pro', serif`), weight 700, uppercase, letter-spacing 1.2–4px.
- **UI / body:** `Archivo` (fallback `'Noto Sans CJK JP', sans-serif`), weights 500/600/700.

| Role | Style |
|---|---|
| Screen title | `700 30px/1 Cinzel`, letter-spacing 3px, silver gradient text |
| Menu Home character name | `700 22px/1 Cinzel`, letter-spacing 3px |
| Tile label | `700 16px Cinzel`, letter-spacing 1.6px |
| Quest / completed title | `700 16px/1.15 Cinzel` |
| Panel heading | `700 12px Cinzel`, letter-spacing 2.2px, `#d8d5cf` |
| Small section label | `700 9.5–10.5px Cinzel`, letter-spacing 1.4–2px |
| Pill label | `700 11px Cinzel`, letter-spacing 1.4px |
| Back button | `600 15px Archivo` |
| Tab label | `600 15px Archivo` |
| Row title / item name | `700 14–15.5px Archivo` |
| Body / description | `500 11.5–12.5px/1.3 Archivo` |
| Caption / helper | `500 11px Archivo` |
| Italic note / footer | `italic 500 11–12px Archivo` |

### 2.5 Radii, padding, spacing

- Folio panels, tiles, buttons and tabs are **square-cornered** (radius 0). This is deliberate.
- Circles (`border-radius: 50%`): portraits, tile icons, toggles, New dots, Completed seal.
- Pills: `border-radius: 12–14px` (count pills, status bar island in the mockup chrome).
- Card frames: 9px (stack edges), 11px (signature frame).
- Outer horizontal margin: **16px** for headers, tab strips, panels; 12px on Battle Deck / Journal cards. Keep every element inside `left >= 8`, `right <= 382` at 390×844.
- Panel header: `padding: 9px 16px 5px`. Rows: `padding: 6–9px 11–13px`. Back button: `height: 42px; padding: 0 16px`.
- Menu Home: 2-column tile grid, `gap: 10px`, tile height 146px, icon circle 50px; bottom utility row height 62px.
- Journal action buttons: height 34–38px; quest cards `padding: 8px 13px 9px`.

## 3. Locked-in spec summary

### 3.1 Standing rules
- **Collector's Folio** (dark stone-and-silver folio, metallic trim, Cinzel headers, quiet accents) is the official menu system for every menu, Codex, Settings, Saves and Journal screen. When new items, mechanics or fields are added later, evolve the relevant Collector's Folio screen so everything stays cohesive.
- **Generated portrait / painted art only** in menus and Codex. Never pixel/walking sprites or `_fig` cut-outs.
- **390×844 bounds:** no horizontal clipping or overflow on any tab, for both Ryo and Aoi (`rect.left >= 8`, `rect.right <= 382`, unoccluded tap centers).
- No hard `X / Y` caps on learned Skills.

### 3.2 Menu Home (01)
- Header: generated Ryo portrait, `Bond Level`, `Yen`, chapter line.
- Universal **`Current Story → Journal`** strip (replaces the Ch2-only Medallions button).
- 2×3 grid: `Player`, `Equipment`, `Items`, `Codex`, `Collector's Folio`, `Save / Load`. No separate Bond tile, no Edit Deck tile (Edit Deck lives at Aoi's training in Ch1 / Genji's in Ch2).
- Bottom row: `Settings` + `Title Screen`.

### 3.3 Player (02)
- Ryo / Aoi switch, Current Story strip with `Journal ›`.
- **Bond Level** naming, XP bar, 2-column `HP | Spirit`.
- **View Deck** bar under HP | Spirit and above Active Bond Level Perks (`20 Cards · 3 Upgraded · 2 Signatures · OPEN ›`).
- **Active Bond Level Perks** (Combo Fuel, Sneak Attack) show exact live numbers inline with a `› CODEX` tap-through.
- **Shōnen Showdown Bonus** row styled and wired like the perks above: live bonus inline + `› CODEX` tap-through.
- **Skills**: vertically scrollable single-column list, source tags (Genji, Nails, Gōda, Masa, Jin), tap opens the skill's Tutorial card.

### 3.4 Equipment (03)
- Exactly 3 slots: `HEAD`, `ACC`, `OUTFIT` (no Weapon slot), centered and unclipped at 390×844. Painted full-body art.

### 3.5 Items (04, 05, 06)
- Read-only bag: **no USE buttons**, no HP/Spirit strip.
- Tabs: **Healing** (Food & Drink such as Candy Bar / Hot Ramen / Soda fold in here) · **Crafting Ingredients** · **Key Items**.
- Crafting Ingredients: **flat list, no chapter headers**; red New dots kept; new pickups sort to the top. When a newer chapter's ingredients replace older ones, this is **display-filtering only** (non-destructive) so old saves and NG+ stay safe.
- Key Items: keep Sota's Kitsune BOY (broken) **Tap to look** cracked-screen view and Tetsu's Ledger. **Approved UX touch:** add a **`Tap to look ›`** pill on inspectable Key Items.

### 3.6 Battle Deck (07, 08)
- Collector's Folio / Obsidian Arsenal style, Cinzel + Archivo, clean and un-skewed.
- Header `‹ Player`, `BATTLE DECK`, `20 / 20 DECK`; **Spirit Essence** counter always shown; `Tap a card to inspect` hint.
- **Sort** bar: Rarity · Type · Name · Level · Damage.
- **Signature Spotlight** tray on top with larger Signature cards.
- Below: full-sized scrollable **3-column** visual card grid (real card art, `×N` stacks, `+1` badges), never a text list.
- Tap a card → full-screen inspect (08) with large art, full effect text, stack/upgrade details, `‹ ›` prev/next clear of the card edges.
- Read-only footer: *"Edit & enhance cards with Aoi (Ch. 1) or Genji (Ch. 2) during training."*

### 3.7 Codex (09, 10, 11, 12)
- Tabs: `People`, `Enemies`, `Places`, `Items`, `Skills`, `Tutorials`. Drop "Tips" and "Gang Skills". No noisy red badges.
- Chapter sorting only on Enemies, Places, Items/Recipes; never on Skills, People, Tutorials.
- Skills: Core Techniques (Genji) and Street Skills (Nails, Gōda, Masa, Jin); exact live effects inline; `Tutorial ›` pill.
- Unlocks auto-derived from live `SAVE` state (Ch2, Ch3+).
- Tutorials: Final Fantasy Resonance-style list with a small category icon per entry (Combat, Stealth, Street, Bond, Explore) and page count; paginated 1–2 page cards with diagram on top, bold sub-heading, short text, `‹ ›` arrows, page dots. Viewing a pop-up card auto-saves it to Codex → Tutorials. Settings toggle is named **Tutorial Pop-Ups**.

### 3.8 Settings (13–16)
- 4 tabs: **Play · Controls · Display · Sound**.
- Play: Text speed (Slow | Medium | Fast | Instant), Auto-advance, Tutorial Pop-Ups (helper copy: *"Show tutorial cards as you learn new mechanics"*), Enemy strength (Story | Normal | Hard | Hardest). Game Data: only **Reset game** (+ Quit match in battle) and a Version line read from `window.FFF_BUILD` / `#ver`, with a `release_gate.py` check that they match. Remove `Saves` and `Help index`.
- Controls: Touch controls as a **`Floating stick | Buttons`** segmented pill; **Auto-run hidden on phone**; Map pings; controller section (No controller connected → Rumble, Dead zone, Button mapping; live `gamepadconnected` detection). Gate phone-only hiding on `(pointer: coarse)`.
- Display: Text size, Fast animations, Screen shake, Combo close-up camera, Bright flashes (PC scale desktop-only).
- Sound: All sound, Music volume, Effects volume, Audio profile (Auto | Studio | Phone).

### 3.9 Saves (17)
- Header `‹ Back`, `SAVES`, `BACKUP` (FFF1-… save-code panel).
- `AUTO-SAVE [LIVE]` card with Reload. **Approved UX touch:** live freshness label, e.g. **`2m ago · Kitsune-Chūō`**.
- 3 manual slots (`SLOT 1–3 [FILE]`) with Load / Save / Delete (or New save when empty).
- Up to 2 rolling `OLDER AUTOSAVES` (Load only) with trigger reason (*Before a boss door*, *Alley entrance*).
- Generated portraits; existing confirmations and footer disclaimer.
- **Approved:** fold the checkpoint autosave engine into this build (3 rotating checkpoint slots, no `pagehide`/`visibilitychange` overwrites, never touching Manual Slots 1–3) so the Older autosaves labels are live.

### 3.10 Story Journal (18, 19)
- Same Collector's Folio look; keep every live feature: `In progress` / `Completed` tabs, `TRACKING` chip, *Accepted quests only*, **Story so far** recap, gold-trimmed **Tracked** quest card, **Current objective** box, collapsible **History**, **Track** / **Show on map** buttons, Completed list with seals.
- **Approved:** New Game Plus lives on the **Title Screen only** once unlocked → **remove the `NEW GAME PLUS` button at the bottom of the Journal** (visible in 18) and from pause Settings. Keep only *Continue to Chapter Two / Three* when unlocked.

### 3.11 New Game Plus (20) — Title Screen only, once unlocked
8 rows: 1 Difficulty (Story / Normal / Hard / Hardest) · 2 Bond Level (Keep current Bond Level / Reset Bond Level) · 3 Cards (Keep collection / Starter deck) · 4 Card upgrades (Keep / Reset) · 5 Skills & Techniques (Keep / Learn again) · 6 **Healing ingredients** (Keep / Reset) · 7 Collector's Folio (Keep / Reset, its own toggle) · 8 Equipment & Yen (Keep / Reset).
Footer: *"Codex entries & Story Journal always stay with you."*

## 4. Known mockup caveats (the spec wins over the picture)
- 13 Settings → Play still shows helper text *"Show narrator tips while you play"* → use *"Show tutorial cards as you learn new mechanics"*.
- 14 Settings → Controls shows Auto-run → hide it on phone.
- 17 Saves does not yet show the `2m ago · scene` freshness label → add it.
- 06 Key Items shows "Tap to look." as inline text → add the `Tap to look ›` pill.
- 18 Journal shows the `NEW GAME PLUS` button → remove it.
- Version lines in the mockups (`v6.7.5` etc.) are placeholders → sync from `window.FFF_BUILD`.
