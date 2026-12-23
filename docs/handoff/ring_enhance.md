# Ring (Ryo/Aoi spar) Enhance cards: slate-and-bronze restyle

Branch: `bot1/ring-enhance-restyle`, based on `615ff834` (PR #73 head). This is its own update, separate from PR #73. Please plug it in as its own change.

Approved design: Ernest approved the Dec 22 pictures ("They look perfect... let's plug those in"): 01 Ryo list, 02 Aoi list, 03a copies, 03b preview, 03c result, and the 375 small-phone set.

Menu impact: **New Game+: no. Codex: no.** No saved data, rules, prices or text meaning changes.

## What changed (only `index.html`)

- New CSS block `#wenh.renh { ... }` (slate-and-bronze: dark slate panels, bronze borders, cream selected tabs and switch, Cinzel/Archivo type). Every selector is scoped to `#wenh.renh`.
- `#wenh` gets the `renh` class only while the spar ring's Enhance cards flow is open. `openEnhance` (spar ring) sets `V.ring = true`; the other Enhance entry point and the Common copies shop set `V.ring = false`; `shell()` sets `className = V.ring ? 'on renh' : 'on'`.
- Spar Enhance screens only: header is Back, title, Spirit Essence balance top right, close X. The Ryo/Aoi character switch stays. Five rarity tabs sit on one row, and "Uncommon" / "Legendary" have room (smallest side padding 7.4 px at 390, 6.4 px at 375).
- New card drawing `rxCard()` (with helpers `rxNewArt`, `rxProbe`, `rxOldArt`, `rxAoiFit`, role/label helpers) draws the approved card frame for list rows, the copies hero card, preview and result. It uses the new battle-card art when those files exist (`assets/battle-cards/...`), and otherwise falls back to the art the game draws today. Aoi's current art is framed from the top so her head is never cut.
- Enhancing itself (costs, slots, choices, Train, result, Back/X, save) is unchanged; only the drawing differs when `V.ring` is true.

Not changed: Genji's menus (Evolve, Edit Deck, Buy Cards, Break Down, talk menu) and the Chapter 1 training mat (Train with Aoi hub and its Enhance cards). Genji's menus still have no character switch.

## Pictures

All in `docs/handoff/ring_enhance/`:
- `before/` old spar Enhance screens from 615ff834, `after/` the restyled build (Ryo and Aoi, list / copies / preview / result, 390x844 and 375x667), plus long-name edge shots.
- `before_after_<who>_<size>_<step>.png`: before (left) and after (right).
- `approved_vs_built/`: approved picture (left) next to the built screen (right), plus full-size crops of cards, headers and tabs.
- `other_menus/`: Genji Evolve and Chapter 1 training Enhance before/after (identical), and the Genji talk menu before/after with a difference image.

## Checks (headless Chromium, 2x DPR)

| Check | 390x844 | 375x667 |
|---|---|---|
| Main QC (`qc.py`): real play to the spar, restyle on, Back/X, Essence, switch both ways, five tabs for Ryo and Aoi, Aoi and Ryo enhance flows, essence 140->132->124, +1 badge, X closes, reload keeps essence and trained copy, Back paths, option select, no page errors | 30 PASS / 0 FAIL | 30 PASS / 0 FAIL |
| Unusual cases (`edge.py`): every rarity tab for Ryo and Aoi with all cards granted, long list scroll, long card name in list and header, no essence (Train disabled, nothing spent), full slots message, pressed row, no page errors | 18 PASS / 0 FAIL | 18 PASS / 0 FAIL |

Street Jab / Thousand timeout in the earlier `edge.py` run: a test-script problem, not a game bug. The script renamed Street Jab in memory and then called `ENH.openStep1()` to redraw, but `openStep1` is not exposed on `ENH`, so the list never redrew and no row contained "Thousand"; Playwright waited 8 s for it. The script now redraws by tapping the Common tab, and a broken assertion on the long-name row was fixed. No game code changed for this.

Other menus, before (615ff834) vs after, 26 screenshots at both sizes: Genji Evolve, Edit Deck, Buy Cards and Break Down for Ryo and for Aoi, Chapter 1 Train with Aoi hub, and Chapter 1 training Enhance are pixel-identical (0 differing pixels). The Genji talk menu and the Chapter 1 gym start differ only in the animated background (dust/embers) and idle motion; the menu panels, buttons and text are the same in full-size side-by-side views.

## Differences from the approved pictures

- Card art: the pictures use the new battle-card art, which is not in the repo yet, so the build shows today's art (Ryo's current art is a close crop of the fist/torso). The frame, badges and layout match; the new art will show automatically once the files are added.
- The approved 375 picture has "UNCOMMON" touching the tab borders; the build gives the labels room, as asked.
- The pictures include a phone status bar (9:41); the game does not draw one.
- Essence numbers differ in some shots because the QC flow had already trained a card (132 or 124 instead of 140).
- A very long card name is shortened with "..." in the header, staying clear of the Essence box and X.

Not checked: real iPhone hardware (headless Chromium only), landscape.

## Full-size comparison fixes (Dec 22, second pass)

All changes are still scoped to `#wenh.renh` (plus one `@font-face` that declares a new family name, `Cinzel Rx Black`, used only by `#wenh.renh .ego`). No behaviour changed.

| # | Item | Before | After | Approved picture |
|---|---|---|---|---|
| 1 | List rows, space around the dot in "Common · ATTACK" | 0 px on both sides (Common·ATTACK), Ryo and Aoi, both sizes | 7 px on both sides | 7 px |
| 2 | Essence number in the header | Cinzel (serif) 700 17 px | Archivo 700 14 px | Archivo 700 14 px |
| 3 | TRAIN / ENHANCE ANOTHER width | 342 px vs 366 px panels (390); 327 px vs 351 px (375) | 366 px / 351 px, same as the panels | 366 / 351 px |
| 3 | TRAIN / ENHANCE ANOTHER lettering | set to 900, but the game's embedded Cinzel is Bold (700) only, so it drew as Bold | Cinzel Black (900), embedded; lettering ink matches the picture | Cinzel 900 |
| 4 | Result, Aoi's line | parchment padding 5 px 3 px, no quote marks, one line at 390 | padding 5 px 9 px, quote marks added for display only (stored line unchanged) | 5 px 9 px, quote marks |
| 5 | Preview choice small lines | system-ui (fallback), 144.5 x 15.6 px | Archivo, 135 x 14 px | Archivo, 14 px tall |
| 6 | Copies "6 of 6" | weight 600 | weight 900 | weight 900 |
| 6 | Copy row height | 80.1 px (390), 74.1 px (375) | 71 px (390), 65 px (375); six rows fit at both sizes, rows stay above 44 px | 71 / 65 px |

Also found and fixed in the element-by-element pass:
- At 375 the card-name title (STREET JAB) on copies, preview and result was 17 px / 0.6 px; now 20 px / 1.2 px as in the picture.
- Preview card at 390 was 200 x 280 px; now 196 x 274 px as in the picture.
- "Tap a move. Pages are by rarity." line and the first result line ("Trained. ...") used a taller line height; now normal, so the result lines box is 105 px like the picture (was 116.6 px).
- Rarity tabs: setting them to the picture's 11 px / 0.6 px with equal columns cut off UNCOMMON and LEGENDARY. Fixed by keeping the picture's 11 px / 0.6 px lettering and letting each tab be at least as wide as its label plus 6 px padding, so UNCOMMON and LEGENDARY get more room. Measured clear space from label to tab edge, Ryo and Aoi the same:
  - 390: Common 6 / 7, Uncommon 6 / 7, Rare 8.6 / 9.6, Epic 10.6 / 11.6, Legendary 6 / 6 px.
  - 375: Common 6 / 7, Uncommon 6 / 7, Rare 6 / 7, Epic 6 / 7, Legendary 6 / 6 px.
  - Tab widths at 390: 75.6, 95.8, 51.6, 51.6, 89.4 px; at 375: 75.6, 95.8, 46.4, 42.4, 89.4 px (the picture's tabs are also unequal: 68.6, 82, 68.6, 68.6, 76.2 at 390).

Safe areas: `#wenh` is `position:fixed; inset:0` with `padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px)`, and the viewport meta has `viewport-fit=cover`. `.renh` does not change that padding, so the header starts below the notch and the bottom button ends above the home indicator. (In landscape phones, max-height 500 px, the shared `#wenh` rule sets padding-top to 6 px.)

Checks after these fixes: `qc.py` 30 PASS / 0 FAIL at 390x844 and 30 PASS / 0 FAIL at 375x667; `edge.py` 18 PASS / 0 FAIL at both sizes. Genji Evolve, Edit Deck, Buy Cards and Break Down (Ryo and Aoi), and the Chapter 1 Train with Aoi hub and training Enhance screen, are pixel-identical to the base build at both sizes (0 differing pixels). The Genji talk menu behind those screens and the Chapter 1 start screen differ only in the animated gym background, HUD and selection highlight timing, not in any menu element.

Still different from the pictures: today's card art instead of the new art, no drawn phone status bar, and different Essence totals in the QC shots (expected). Rarity tab widths differ from the picture because the labels were given more room, as agreed. The result quote box is 78.5 px tall vs 77.5 px in the picture (1 px). Other remaining differences are line-height or computed font-family values that do not show.
