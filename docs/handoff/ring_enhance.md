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
