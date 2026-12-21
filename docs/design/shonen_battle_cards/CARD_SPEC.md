# Shōnen Manga Impact — Ryo Battle Card Spec & Asset Plan

**Status:** Ernest approved **Variation 2 · Shōnen Manga Impact** (layout, borders, and the Street Jab evolution-art escalation) on Dec 21, 2026. This is the reference spec for building it.
**Source of truth for card data:** `index.html` → `window.CARD_DATA` (cards `ch: "ryo"`) and `CARD_DATA.story.evo` (evolution edges), read at `origin/main` = `b5972adb`.
**Reference files in this folder:**

| File | What it shows |
|---|---|
| `card_var2_manga_action.png` | Approved Variation 2 sheet: Basic / Rare / Epic +3 Enhanced / Legendary Signature |
| `card_compare_all3_in_hand.png` | The three variations side by side in a phone-size battle hand |
| `street_jab_evolution_tree.png` | Approved evolution tree: Street Jab → One-Two → Chain Jabs / Rib-Rattle Combo |
| `street_jab_evo_art_closeup.png` | 2×2 close-up of the four evolution cards |
| `reference/cards.css`, `reference/cards.js`, `reference/var2.html` | Exact CSS/HTML/JS that rendered the Variation 2 sheet |
| `reference/evo.css`, `reference/evo.js`, `reference/street_jab_tree.html`, `reference/street_jab_evo_art_closeup.html` | Exact CSS/HTML/JS that rendered the evolution tree and close-up |
| `reference/src/*.jpg` | Source art the reference HTML loads (so the pages re-render as-is) |
| `art_samples/*_master.png`, `*_thumb.webp`, `*_hires.webp` | The 6 generated sample artworks (864×1152 masters) plus two-tier WebP exports |

To re-render a reference page: open `reference/var2.html` or `reference/street_jab_tree.html` in headless Chromium at 900 px wide, DPR 2.

---

## 1. Design rules (locked)

1. **Art-first, full-bleed.** The move art fills the whole card. No inner picture window.
2. **Action-first art.** Punch moves show the fist(s), headbutt moves show the headbutt, kicks show the kick, Signature shows the flame finisher. Never a standing portrait crop.
3. **Ink frame.** Thick black manga ink outline with a light outer keyline; the rarity colour is the outer trim.
4. **Angled red damage badge** top-left, breaking out past the left edge.
5. **Bold italic manga typography** for the name (Archivo 900 italic, uppercase, black ink outline).
6. **Rarity escalation.** Higher tiers get stronger trim colour, glow, speedline bursts, sparks and border-break shards.
7. **Enhancement (+1/+2/+3)** adds a tilted `+N` tag top-right, forged gold diamond pips, and ember particles over the art.
8. **Evolution escalates the art itself**, not only the frame (see §4).
9. The **Evolve Your Move** flow/menus stay as they are. Only the card visuals change.

Card aspect ratio is **5 : 7** (design canvas 300 × 420).

---

## 2. Frame, border, badge, typography — exact spec

All values are on the **300 × 420 design canvas**. Scale the whole card with `transform: scale(w/300)` inside a wrapper of `w × w·1.4`, exactly as `reference/cards.js` does, **or** convert to container units. Either way the frame/text stay DOM/CSS/SVG (never rasterised).

### 2.1 Structure (DOM)

```html
<div class="cw" style="width:{w}px;height:{w*1.4}px">
  <div class="bc bc-{rarity} {enh? enh}">          <!-- 300x420, transform:scale(w/300) -->
    <div class="aura"></div>                       <!-- Rare+ outer glow (optional per tier) -->
    <div class="art"></div>                       <!-- Tier-1 or Tier-2 WebP, background-size:cover -->
    <div class="tone"></div>                      <!-- Common halftone dots, top 40% -->
    <div class="trail"></div>                     <!-- Rare diagonal light trail -->
    <div class="burst"></div>                     <!-- Epic/Legendary/Rare speedline burst -->
    <div class="embers"></div>                    <!-- enhanced only -->
    <div class="sparks"></div>                    <!-- Rare+ -->
    <i class="brk b1"></i><i class="brk b2"></i><i class="brk b3"></i>  <!-- border-break shards -->
    <div class="cresttop">{crest SVG}</div>       <!-- Legendary only -->
    <div class="badge"><b>{v}<em>{×hits}</em></b><small>DMG</small></div>
    <div class="enhb">+{n}</div>                   <!-- enhanced only -->
    <div class="pips"><i></i>…<b>+{n}</b></div>    <!-- enhanced only -->
    <div class="plate">
      <div class="nm">{NAME}</div>
      <div class="fx">{printed text}</div>
      <div class="rar"><i></i>{RARITY}<i></i></div>
    </div>
  </div>
</div>
```

The wrapper must allow overflow (`overflow: visible`) because the badge, `+N` tag, shards and crest stick out past the card edge. The current `.card` rule has `overflow:hidden`, which would clip them.

### 2.2 Borders by rarity (box-shadow rings, outside the card)

| Rarity | Rings (outer edge) | Glow | Source |
|---|---|---|---|
| **Common** | `0 0 0 4px #0a0a0a, 0 0 0 6px #f1efe9, 0 0 0 7.5px #0a0a0a` | none | `evo.css .v2.evo.common` (thin white ink keyline) |
| **Uncommon** | `0 0 0 5px #0a0a0a, 0 0 0 8px #2fd35a, 0 0 0 10px #0a0a0a` | `0 0 18px rgba(47,211,90,.45)` | `evo.css .v2.evo.uncommon` |
| **Rare** | `0 0 0 5px #0a0a0a, 0 0 0 8px #3f8cff, 0 0 0 10px #0a0a0a` | `0 0 28px rgba(60,140,255,.7)` | `evo.css .v2.evo.rareA` |
| **Rare, heavy / guard-break branch** (optional accent) | Rare rings + `0 0 0 10.5px #e08a2a, 0 0 0 12px #0a0a0a` | `0 0 30px rgba(255,140,40,.75)` | `evo.css .v2.evo.rareB` |
| **Epic** | `0 0 0 5px #0a0a0a, 0 0 0 8px #e2b654, 0 0 0 10px #0a0a0a` | `0 0 26px rgba(255,150,40,.55)` | `cards.css .v2.epic` |
| **Legendary / Signature** | `0 0 0 5px #0a0a0a, 0 0 0 8px #f0c25a, 0 0 0 11px #0a0a0a` | `0 0 34px rgba(255,130,30,.8)` + `.aura` | `cards.css .v2.legend` |

Every tier also ends with the drop shadow `0 10px 22px rgba(0,0,0,.65)`. Card base: `border-radius:10px; background:#111`. Art corners: `border-radius:8px`.

> Note: on the first Variation 2 sheet, Common/Basic used `0 0 0 5px #0a0a0a, 0 0 0 7px #e9e6df` and Rare used a silver `#c9d3de` double ring, and the label read "BASIC". The later evolution tree (also approved) uses the white-ink Common, green Uncommon and blue Rare trims above, with the label "COMMON". **Use the evolution-tree rarity trims**; they carry the rarity colour coding the game already uses (gray / green / blue / purple / orange).

### 2.3 Art treatment per tier

| Tier | Art filter / overlays |
|---|---|
| Common | `filter: saturate(.78) contrast(1.1)`; `.tone` halftone `radial-gradient(rgba(0,0,0,.55) 1px, transparent 1.4px)` size `6px 6px`, opacity `.22`, masked `linear-gradient(180deg,#000,transparent 40%)` |
| Uncommon | `.tintU`: `box-shadow: inset 0 0 30px rgba(40,220,140,.28)` |
| Rare | `.trail` `linear-gradient(120deg, transparent 30%, rgba(190,215,255,.22) 46%, transparent 58%)`, `mix-blend-mode:screen`; `.burst2` speedline burst; `.sparks`; 3 border-break shards |
| Epic | `filter: contrast(1.14) saturate(1.08)` on art is Rare-only; Epic adds `.burst` `repeating-conic-gradient(from 0deg at 30% 50%, transparent 0 7deg, rgba(255,210,120,.16) 7deg 9deg)` masked radially |
| Legendary | `.burst` at `34% 46%` with `rgba(255,190,90,.22)`; `.aura` `inset:-30px`, `radial-gradient(ellipse at 50% 40%, rgba(255,130,30,.5), transparent 70%)`, `blur(8px)`; gold crest SVG centred at `top:-24px`, 70×44 |
| Enhanced (+N) | `.embers`: five ember dots (`#ffc46a`, `#ffb04a`, `#ffd890`, `#ff9a30`) + `radial-gradient(ellipse at 30% 50%, rgba(255,120,30,.3), transparent 55%)` |

Rare branch overlays (evolution tree):
- **Branch A (speed / multi-hit):** burst centred `62% 48%`, `rgba(140,190,255,.20)`; sparks `#cfe6ff` / `#9cc6ff`; shards `#bcdcff` with `0 0 8px #4a9aff`; aura `rgba(60,140,255,.45)`; name + rarity label `#b9d8ff`.
- **Branch B (heavy / guard-break / fox-fire):** burst centred `34% 52%`, `rgba(255,180,80,.22)`; sparks `#ffd08a` / `#ffb04a`; shards `#ffc46a` with `0 0 9px #ff8a2a`; aura `rgba(255,140,40,.5)`; name + rarity label `#ffd08a`.
- Shards (both): `b1 right:-16px top:118px 30×9 rotate(-28deg)`, `b2 right:-10px top:150px 18×7 rotate(18deg)`, `b3 left:-14px bottom:128px 26×9 rotate(24deg)`, each with a jagged `clip-path` polygon and `2px 2px 0 #0a0a0a` ink shadow.

### 2.4 Angled damage badge

- Position `left:-14px; top:14px`, size `92 × 64`, `z-index:7`.
- Shape `clip-path: polygon(0 0, 100% 8%, 92% 100%, 6% 90%)`, `transform: rotate(-6deg)`.
- Fill `#d8231a`; Legendary `linear-gradient(#ff9a1e, #d8430a)`.
- Ink shadow `filter: drop-shadow(3px 4px 0 #0a0a0a)`.
- Number: `font: 900 40px/1 'Archivo'`, `#fff`, `text-shadow: 2px 2px 0 #0a0a0a`. Multi-hit shows `2×2` / `2×3`: number `34px`, `letter-spacing:-1px`, `em` `×N` at `22px`.
- Label `DMG` (Signature: `SIG`): `900 11px 'Archivo'`, `letter-spacing:2px`, `#ffe3a8`.
- Guard / heal / charge cards: show their main value (Guard, Heal, +Spirit) with the matching small label instead of DMG (builder decision; keep the same badge shape).

### 2.5 Enhancement markers

- `+N` tag: `right:-12px; top:12px`, padding `3px 12px`, background `#111`, text `#ffd46a` `900 24px 'Archivo'`, `border:3px solid #ffd46a`, `rotate(7deg)`, `box-shadow:4px 4px 0 #0a0a0a`.
- Forged diamond pips: `right:12px; top:70px`, padding `5px 7px`, background `rgba(10,10,10,.8)`, `border:2px solid #0a0a0a`; each pip `13×13`, `rotate(45deg)`, `border-radius:2px`, `linear-gradient(135deg,#fff4cf,#d9a441 45%,#7a5316)`, `box-shadow: 0 0 0 1.5px #2a1c08, 0 0 7px rgba(255,190,80,.9)`; `+N` text `800 15px Archivo #ffe7a6`.
- Enhancement level = number of enhancement slots used on that copy (`rec.enh.length`). Slots per rarity: Common 1, Uncommon 2, Rare 3, Epic 3, Legendary 4.

### 2.6 Name plate & typography

- Plate: `left/right/bottom:0`, padding `34px 12px 10px`, `border-radius:0 0 8px 8px`, `background: linear-gradient(180deg, transparent, rgba(8,8,10,.86) 34%, rgba(8,8,10,.97))`, centred.
- Name: `font: 900 27px/1.05 'Archivo'`, italic, uppercase, `letter-spacing:.3px`, `#fff`, ink outline `text-shadow: 2px 2px 0 #0a0a0a, -1.5px -1.5px 0 #0a0a0a, 1.5px -1.5px 0 #0a0a0a, -1.5px 1.5px 0 #0a0a0a`. Epic/Legendary names `#ffe39a`; Rare branch A `#b9d8ff`; branch B `#ffd08a`. Long names wrap to two lines (e.g. RIB-RATTLE / COMBO).
- Effect text: `700 15px/1.2 'Archivo'`, `#f1f1f1`, `text-shadow:0 1px 2px #000`, `margin-top:6px`. Use the live printed text from `E.cardText(c)`.
- Rarity line: `800 11.5px 'Archivo'`, `letter-spacing:2.4px`, uppercase, flanked by two `24×2` rules in `currentColor`. Colours: Common `#e4e2dc`, Uncommon `#7cf0a0`, Rare `#cfe0f5`, Epic `#f0c25a`, Legendary `#ffd978`.
- Fonts: **Archivo** for all card text (Cinzel only for sheet titles). Bundle/self-host Archivo (incl. italic 900) so phones don't fall back.

### 2.7 Small-size (hand) legibility

At hand size (~68 CSS px wide today, up to ~110–128 px in grids) the effect text and rarity line become unreadable if the 300 px design is simply scaled. Proposal: at widths under ~120 CSS px hide `.fx` and `.rar`, keep art, badge, name (allow 2 lines) and pips; show full text in the blow-up/inspect views. Confirm with Ernest before shipping.

---

## 3. Why cards look lower quality in Genji's training and Menu inspect (root cause)

All card views share one renderer, `cardEl(c, size)` in `index.html`. The art is **not a card image**: it is a CSS `background-image` of one of Ryo's shared portrait/figure images, cropped with the card's `art: [key, x%, y%, zoom]`.

| Source image | Native size | Used by (Ryo cards) |
|---|---|---|
| `ryo_concept` (`assets/img/f7e78bcb435ea9e8.webp`) | **365 × 520** | 29 cards |
| `ryo_stand` (`assets/img/9058be27df992a70.webp`) | **200 × 520** | 7 cards |
| `ryo_plain_fig` / `ryo_act` (`roster/vs/ryo_fig.webp`) | **208 × 264** | 8 cards |
| `ryo_ds` | 360 × 640 | Detention Slip |

`artStyle()` sets `background-size: zoom*100% auto`, so the part of the source actually shown across the card is only `nativeWidth / zoom` pixels wide. Examples:

| Card | Source | Zoom | Source px across card |
|---|---|---|---|
| Street Jab / One-Two | 365 | 3.0 | **~122 px** |
| Kazan Headbutt / Iron Skull | 365 | 3.2 | **~114 px** |
| Tape Up | 200 | 2.2 | **~91 px** |
| Stand Firm / Delinquent Bluff | 200 | 3.0 | **~67 px** |
| Hold the Line / Rooftop Bento | 200 | 2.6 | **~77 px** |

How far that gets stretched (iPhone 15, DPR 3):

| View | Card element | CSS width | Device px needed @3× | Upscale for Street Jab (~122 px) |
|---|---|---|---|---|
| (a) Live battle hand | `.card.hand` | `min(68px, (100vw-36px)/5)` ≈ 68 | ~204 | ~1.7× (acceptable) |
| Battle tap preview | `.card.big` | 168 | ~504 | ~4.1× |
| (b) Genji Evolve preview | `#wenh.evo .evo-to .eslot .card.big` | `min(176px, 50vw)` = 176 | ~528 | **~4.3×** (from-card 148 px → ~3.6×) |
| (b) Genji "New move learned" | `#wenh.evo.learn .lhero .card.big` | `min(232px, 62vw)` = 232 | ~696 | **~5.7×** |
| Aoi Enhance preview | `#wenh .ehero .card.big` | `min(240px, 78vw)` = 240 | ~720 | **~5.9×** |
| Aoi/Genji training list rows | `.card.hand` (some use `'hand'` size even as hero) | 72 | ~216 | ~1.8× |
| (c) Menu → Player → Deck grid | `#wpause .pdg .card.hand` | ~62–80 | ~190–240 | ~1.6–2× |
| (c) Deck / Owned detail ("Tap a card for the full view") | `#wcards .bigslot .card.big` | 190 (160 on short screens) | ~570 | **~4.7×** |

**Root cause:** the blow-up views draw the *same* small, heavily zoomed portrait crop as the hand, just in a larger box. A ~70–120 px slice of a 200–365 px portrait is upscaled 4–6× on a 3× phone screen, so it turns soft and blurry. It is **not** CSS `transform` scaling of the card (the Genji from-card only rotates −1.5°) and not a canvas resolution limit; cards are DOM elements. On top of that, the art is a portrait crop, not action art.

**Fix:** dedicated action-art assets per card at two resolutions (§5), with the bigger one loaded for every blow-up, and frame/text drawn as DOM/CSS/SVG.

---

## 4. Evolution art escalation (approved on the Street Jab tree)

| Stage | Card | Concept art direction | Frame |
|---|---|---|---|
| Common | Street Jab — Deal 3. | Clean single taped-fist jab, crisp white manga speedlines, cool neutral gray-slate background | Thin white ink keyline |
| Uncommon | One-Two — Deal 2, 2 times. | New 2-hit image: left jab + right cross, dual impact trails / double fist motion blur, midnight-steel background with emerald/teal speedlines | Green Uncommon trim + glow |
| Rare · Branch A | Chain Jabs — Deal 2, three times. | Faster 3-hit jab flurry, cobalt/steel kinetic streaks, dynamic tilt | Blue Rare trim + blue glow, shards breaking the frame |
| Rare · Branch B | Rib-Rattle Combo — Deal 2, 2 times. Ignores Guard; +1 if it breaks one. | Guard-shattering cross, amber fox-fire sparks, low-angle impact | Blue Rare trim + forged-flame accent ring + orange glow, flame shards |

Rule for the other families: each evolution step gets **its own new action image** that shows the move's extra hits/power, and the two Rare branches must read differently at a glance (speed/precision vs heavy/guard-break/spirit-fire).

---

## 5. Two-tier WebP asset pipeline

| Tier | Size | Use | Budget |
|---|---|---|---|
| **Tier 1 — `artThumb`** | **256 × 360 WebP** | Live battle hand, deck grids, training list rows, any card ≤ ~128 CSS px | ~12–20 KB each |
| **Tier 2 — `artHiRes`** | **600 × 840 WebP** | Every blow-up: battle tap preview, Genji Evolve preview & "New move learned", Aoi Enhance preview, Menu → Deck/Owned detail ("full view"), card reward spotlights | ~45–75 KB each, **lazy-loaded on demand** |
| Master | 864 × 1152 PNG (generated) | Source for both exports; keep out of the shipped build | — |

Measured on the 6 samples (quality tuned per image to fit budget):

| Sample | Thumb 256×360 | Hi-res 600×840 |
|---|---|---|
| street_jab | 19.5 KB | 67.9 KB |
| one_two | 18.6 KB | 72.2 KB |
| chain_jabs | 19.6 KB | 74.8 KB |
| rib_rattle | 19.9 KB | 73.6 KB |
| kazan_headbutt | 19.0 KB | 71.0 KB |
| ember_breaker | 19.3 KB | 74.4 KB |

Dense speedline art (Chain Jabs, Rib-Rattle Combo) needs lower WebP quality (~60) to stay in budget; check those two at 100% for banding.

Sharpness check: 600 × 840 covers a 200 CSS px card at DPR 3 exactly. The largest blow-up today is Aoi's Enhance hero at 240 CSS px (720 device px), so 600 px wide is ~2.5× there instead of 3×. Still far sharper than today's 4–6× upscale; if Ernest wants true 3× on that screen, export Tier 2 at 720 × 1008 (~+40% bytes, only loaded on blow-up).

**Naming / location (proposal):** `assets/battle-cards/ryo/<id>_thumb.webp` and `assets/battle-cards/ryo/<id>_hires.webp` (Aoi later: `assets/battle-cards/aoi/`). Add `artThumb` / `artHiRes` per card (data or a lookup table keyed by card id). Keep the old `art` crop as fallback when an asset is missing.

**Loader rules:**
1. Hand/grid cards use `artThumb`.
2. When a blow-up opens, show `artThumb` immediately, then swap to `artHiRes` on load (`decoding="async"`). Preload the hi-res of the card being trained when Genji/Aoi opens that move.
3. Frame, badge, pips, glow and text are always DOM/CSS/SVG over the art, so they never blur.
4. Use `<img>` or `background-size: cover` with no extra zoom crop; art is composed for 5:7.

---

## 6. Ryo card inventory & art checklist

**45 unique Ryo cards** in `CARD_DATA`:
- **Evolution ladder: 24** (5 Common → 5 Uncommon → 8 Rare → 4 Epic → 2 Legendary)
- **Signature (Legendary, not deck cards): 3** — Ember Breaker, Detention Slip, Hundred Fist Barrage
- **Legacy / special cards kept in the collection: 18** (`legacy: 1`; the training screen says "Kept older cards … They stay in the collection. This tree has no enhancement for them.")

Art status: ✅ sample generated · ⬜ needs art. "Batch" = generate together so Ryo stays consistent within a family.

### 6.1 Pressure family (Batch P)

| Tier | id | Card | Printed text | Evolves from → to | Art |
|---|---|---|---|---|---|
| Common | r_jab | Street Jab | Deal 3. | → One-Two | ✅ |
| Uncommon | r_onetwo | One-Two | Deal 2, 2 times. | Street Jab → Chain Jabs / Rib-Rattle Combo | ✅ |
| Rare A | r_chain | Chain Jabs | Deal 2, three times. | One-Two → Kazan Rush | ✅ |
| Rare B | r_rib | Rib-Rattle Combo | Deal 2, 2 times. Ignores Guard; +1 if it breaks one. | One-Two → Wall Cracker | ✅ |
| Epic | r_krush | Kazan Rush | Deal 2, 4 times. You lose all your Guard. Limit 1 per turn. | Chain Jabs + Delinquent Roll Call → (r_hbar, not in card data) | ⬜ |

### 6.2 Precision Break family (Batch G)

| Tier | id | Card | Printed text | Evolves from → to | Art |
|---|---|---|---|---|---|
| Common | r_crack | Knuckle Crack | Deal 2. Ignores Guard; +1 if it breaks one. | → Guard Crack | ⬜ |
| Uncommon | r_gcrack | Guard Crack | Deal 3. Ignores Guard; +2 if it breaks one. | Knuckle Crack → Guard Breaker / Measured Crack | ⬜ |
| Rare A | r_guard | Guard Breaker | Deal 3. Ignores Guard; +4 if it breaks one. | Guard Crack → Wall Cracker | ⬜ (Variation 2 sheet used a zoomed portrait crop as placeholder) |
| Rare B | r_meas | Measured Crack | Deal 3. Ignores Guard; +2 if it breaks one. +5 spirit if it breaks Guard. | Guard Crack → Gang Leader's Call | ⬜ |
| Epic | r_wall | Wall Cracker | Deal 3. Ignores Guard; +5 if it breaks one. Limit 1 per turn. | Rib-Rattle Combo + Guard Breaker → Fault Line | ⬜ |

### 6.3 Committed Power family (Batch H)

| Tier | id | Card | Printed text | Evolves from → to | Art |
|---|---|---|---|---|---|
| Common | r_hook | Wind-Up Hook | Deal 5. You take 1. | → Kazan Headbutt | ⬜ |
| Uncommon | r_head | Kazan Headbutt | Deal 7. You take 1. | Wind-Up Hook → Bridge Smash / Iron Skull | ✅ (sheet labels it "Rare"; live rarity is **Uncommon**) |
| Rare A | r_bridge | Bridge Smash | Deal 9. You take 2. | Kazan Headbutt → Point-Blank Haymaker | ⬜ |
| Rare B | r_skull | Iron Skull | Deal 6. You take 1. Guard 2. | Kazan Headbutt → Point-Blank Haymaker | ⬜ |
| Epic | r_pbh | Point-Blank Haymaker | Deal 11. You take 3. Limit 1 per turn. | Bridge Smash + Iron Skull → Burning Resolve | ⬜ |
| Legendary | r_burn | Burning Resolve | Deal 13. You take 4. Once per fight. | Point-Blank Haymaker | ⬜ |

### 6.4 Team family — charge / guard (Batch T)

| Tier | id | Card | Printed text | Evolves from → to | Art |
|---|---|---|---|---|---|
| Common | r_ouen | Kazan Ouendan | +5 spirit. Next attack +1. | → Back-Alley Shout | ⬜ |
| Common | r_tape | Tape Up | Guard 3. | → Hold the Line | ⬜ |
| Uncommon | r_shout | Back-Alley Shout | +10 spirit. Next attack +1. | Kazan Ouendan → Delinquent Roll Call | ⬜ |
| Uncommon | r_hold | Hold the Line | Guard 4. That Guard applies to each of the first 3 hits of one attack, then wears by the biggest of those hits. Heal 1. | Tape Up → Stand Firm | ⬜ |
| Rare | r_roll | Delinquent Roll Call | +10 spirit. Guard 2. Next attack +1. | Back-Alley Shout → Kazan Rush | ⬜ |
| Rare | r_firm | Stand Firm | Guard 5. Next attack +1. | Hold the Line → Gang Leader's Call | ⬜ |
| Epic | r_call | Gang Leader's Call | +15 spirit. Break the foe's Guard. Next attack +2. Limit 1 per turn. | Measured Crack + Stand Firm → Fault Line | ⬜ |
| Legendary | r_fault | Fault Line | Deal 4. Ignores Guard; +6 if it breaks one. Foe can't gain Guard until the end of your next turn. Once per fight. | Wall Cracker + Gang Leader's Call | ⬜ |

### 6.5 Signature cards (Batch S)

| id | Card | Printed text | Art |
|---|---|---|---|
| r_fff | Ember Breaker | Signature: deal 15. Ignores and breaks Guard. Needs a full spirit meter. | ✅ |
| r_ds | Detention Slip | COUNTER. Arm the slip: the foe's next attack is cancelled and the slip lands for 15, ignoring and breaking Guard. … Needs a full spirit meter. | ⬜ |
| r_hfb | Hundred Fist Barrage | Signature: deal 15. Ignores and breaks Guard. Needs a full spirit meter. | ⬜ |

### 6.6 Legacy / special cards kept in the collection (Batch L)

| Group | id | Card | Rarity | Printed text | Art |
|---|---|---|---|---|---|
| Older Ch1 cards | s_check | Shoulder Check | Common | Deal 4. Ignores Guard; +2 if it breaks one. | ⬜ |
| | s_tape | First-Aid Tape | Common | Heal 3. | ⬜ |
| | r_slip | Side Slip | Common | Guard 1. 30% chance to dodge the next attack. Stacks with your other Dodge cards (up to 100%). | ⬜ |
| | r_crew | Back-Alley Crew | Uncommon | Deal 5. | ⬜ |
| | r_slam | Locker Slam | Uncommon | Deal 2. Ignores Guard; +1 if it breaks one. | ⬜ |
| | r_bluff | Delinquent Bluff | Uncommon | Guard 2. Next attack +2. | ⬜ |
| | r_bento | Rooftop Bento | Uncommon | Heal 5. | ⬜ |
| | r_weave | Bob and Weave | Uncommon | Guard 1. 40% chance to dodge the next attack. Stacks with your other Dodge cards (up to 100%). Next attack +1. | ⬜ |
| | r_kick | Flame Dash Kick | Rare | Deal 6. | ⬜ |
| | s_gate | Gym-Door Breaker | Rare | Deal 6. Ignores Guard; +2 if it breaks one. | ⬜ |
| | r_rush | School-Gate Rush | Epic | Deal 2, three times. Story combo: doubles/triples with Street Jab or Knuckle Crack. | ⬜ |
| | r_glare | Banchō Glare | Epic | +15 spirit. Break the foe's Guard. Next attack +2. Story combo: doubles/triples with Kazan Headbutt or Back-Alley Crew. | ⬜ |
| Ch2 gym cards | r_liver | Liver Hook | Common | Deal 3. Ignores Guard and breaks it. | ⬜ |
| | r_clinch | Canvas Clinch | Common | Deal 2. Ignores Guard and breaks it. Guard 2. | ⬜ |
| | r_corner | Corner-Post Smash | Uncommon | Deal 5. Ignores Guard; +2 if it breaks one. | ⬜ |
| Ch3 harbour cards | r_tide | Riptide Uppercut | Common | Deal 4. Ignores Guard and breaks it. | ⬜ |
| | r_rope | Mooring-Rope Clinch | Common | Deal 2. Ignores Guard and breaks it. Guard 3. | ⬜ |
| | r_bell | Ship's-Bell Hook | Uncommon | Deal 3, 2 times. | ⬜ |

### 6.7 Counts

| Group | Common | Uncommon | Rare | Epic | Legendary | Total |
|---|---|---|---|---|---|---|
| Evolution ladder | 5 | 5 | 8 | 4 | 2 | 24 |
| Signature | – | – | – | – | 3 | 3 |
| Legacy / special | 6 | 7 | 2 | 2 | – | 18 |
| **All Ryo** | **11** | **12** | **10** | **6** | **5** | **45** |

Art done: 6 of 45 (Street Jab, One-Two, Chain Jabs, Rib-Rattle Combo, Kazan Headbutt, Ember Breaker). **39 to generate**, in batches P (1 left), G (5), H (4 + Burning Resolve), T (8), S (2), L (18).

Notes:
- `story.evo` has `r_krush → r_hbar` (ch 9), but no `r_hbar` card exists in `CARD_DATA`. Not counted.
- Aoi has 37 cards (8 Common, 9 Uncommon, 10 Rare, 4 Epic, 6 Legendary incl. signatures; 9 legacy). Same component and pipeline can be reused later; out of scope for this pass unless Ernest asks.
- Mockup text mismatches to fix when building: the Variation 2 sheet shows Guard Breaker as "Deal 6 · Ignores Guard · +2 on break"; live text is **"Deal 3. Ignores Guard; +4 if it breaks one."** Always render `E.cardText(c)`.

---

## 7. Recommended build order

**Phase 1 — Card component + dual-resolution loader (no new art needed to start):**
1. Build one `BattleCard` DOM component in the Shōnen Manga Impact style (§2), taking card data, size, enhancement level and a `detail` flag. Wrapper `overflow: visible`.
2. Add the `artThumb` / `artHiRes` loader (§5) with fallback to the current `art` crop.
3. Wire it into: (a) live battle hand + battle tap preview; (b) Genji Evolve preview, branch choice and "New move learned"; (c) Aoi Enhance list + preview; (d) Menu → Player → Deck grid and Deck/Owned detail ("full view").
4. Verify at 390 × 844, DPR 3: blow-ups use Tier 2 and look as sharp as the approved screenshots; hand stays light. Record the usual 1× walkthrough.

**Phase 2 — Art drop-in:**
5. Generate the remaining 39 action-art masters in family batches (P → G → H → T → S → L), export Tier 1 + Tier 2 WebPs, and push them to the asset folder.
6. Point each card id at its assets; re-check every view at 1×.

**Open questions for Bot 2 / Ernest:**
- Badge content for Guard / Heal / Charge cards (§2.4).
- Hiding effect text at hand size (§2.7).
- Tier 2 at 600 × 840 vs 720 × 1008 for the 240 px Enhance hero (§5).
- Rare Branch B accent ring: only for heavy/guard-break branches, or all Rares use the plain blue Rare trim?
