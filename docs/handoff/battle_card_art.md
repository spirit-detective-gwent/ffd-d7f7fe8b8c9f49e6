# Ryo battle card art: handoff for Bot 2

Branch `bot1/battle-card-art` (based on `origin/main` 1b45621b). Art only: nothing in `index.html` changes on this branch.

## What's here

All **45 Ryo battle cards** in the Shōnen Manga Impact style Ernest approved (spec: `docs/design/shonen_battle_cards/CARD_SPEC.md` on `bot1/gg292-shonen-battle-cards`).

- `assets/battle-cards/ryo/masters/` : 45 masters, 864×1152 PNG (source, not loaded by the game)
- `assets/battle-cards/ryo/large/` : 45 large art, **720×1008 WebP**, Tier 2 for every blow-up. **This replaces the 600×840 Tier 2** in CARD_SPEC §5.
- `assets/battle-cards/ryo/thumbs/` : 45 thumbnails, **256×360 WebP**, Tier 1 for hand, deck grids and list rows.
- `assets/battle-cards/ryo/manifest.json` : per card: id, name, rarity, type, badge colour, and for each file its path, width, height, bytes and SHA-256.

Counts by rarity (from `window.CARD_DATA`, `ch: "ryo"`): 12 Common, 12 Uncommon, 10 Rare, 6 Epic, 5 Legendary = 45.

39 cards were drawn in this batch and reviewed at full size; 2 of them (Bob and Weave, Shoulder Check) were redrawn and passed on re-review. The other 6 are the approved samples done earlier (Street Jab, One-Two, Chain Jabs, Rib-Rattle Combo, Kazan Headbutt, Ember Breaker); their 720×1008 large files were exported from their 864×1152 masters the same way.

**Cards not passed: none.**

## How to plug in

1. Copy the folders as they are. Keep the file names; the manifest maps card id to files.
2. Add a lookup keyed by card id (or `artThumb` / `artHiRes` per card) pointing at `thumbs/<stem>_256x360.webp` and `large/<stem>_720x1008.webp`. Keep the old `art: [key, x%, y%, zoom]` portrait crop as the fallback when a file is missing.
3. Hand, deck grids, training list rows and any card ≤ ~128 CSS px use the **thumbnail**.
4. Every blow-up (battle tap preview, Genji Evolve preview and "New move learned", Aoi Enhance preview, Menu → Deck/Owned detail, card reward spotlights) shows the thumbnail first, then swaps to the **720×1008 large** on load (`decoding="async"`), per CARD_SPEC §5.
5. Art is full-bleed behind the frame (`background-size: cover`). Frames, badge, name plate, rarity trims and enhancement markers stay DOM/CSS/SVG as in the spec; do not bake them into the art.
6. Verify SHA-256 against the manifest after copying, and check at 390×844, DPR 3 that blow-ups are crisp.

## Badge colours

| Role | Badge |
|---|---|
| Damage (attack and signature) | crimson |
| Guard | cobalt |
| Heal | emerald |
| Charge / Buff | amber |

The manifest's `badge` field gives the colour per card.

## Menu impact

- **New Game+: no.** Art only; nothing new is saved or carried over.
- **Codex: no.** The Codex shows a character's cards only as a text list of names (`cxCards`), never card art, so there is nothing to update there.
