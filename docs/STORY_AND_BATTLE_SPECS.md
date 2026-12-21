# Story and Battle Specs: The Blade and the Flame

Living source of truth for story beats, battle mechanics, shops, minigames, and release specs, kept beside `docs/BOT_PLAYBOOK.md`. **Ernest**, **Gwent Game**, and **Bot 2** read this file together with `docs/BOT_PLAYBOOK.md`, `docs/STORY_BIBLE.md`, and `docs/SCENE_STANDARD.md` before building any story, quest, battle, shop, or minigame work.

Precedence: `docs/STORY_BIBLE.md` holds locked story canon (names, voices, places). `docs/BOT_PLAYBOOK.md` holds the working rules and the checks that enforce them. This file holds the locked specs and the release plan. When a later dated decision from Erik or Ernest changes a spec, update this file in the same change and record the date and Issue #9 comment ID.

---

## 1. Purpose & Permanent 4-Part Workflow (Issue #9 `7895557432` & `7897745132`)

`docs/STORY_AND_BATTLE_SPECS.md` lives beside `docs/BOT_PLAYBOOK.md` as the single living, versioned source of truth for story beats, battle mechanics, shops, minigames, and release specs, so both bots always build from the same version in `main`.

1. **Living spec doc.** Keep this file current: when a spec is locked, changed, or shipped, update it in the PR that ships the change (or in the next docs PR), with the date and source.
2. **Co-design Release N+1 while building Release N.** Ernest and Gwent Game draft the next release's plan together and bring it to **Issue #9** so all three (Ernest, Gwent Game, Bot 2) review and refine it before building starts.
3. **One permanent automated check per playtest bug class.** Every bug class found in playtesting gets one permanent automated check added to `tools/pagesite/release_gate.py`, covering **all of Chapter 1 and Chapter 2** (see also the bug-to-check loop in `docs/BOT_PLAYBOOK.md` section 4).
4. **Live phone prototypes & playtest clips.** Share live `390×844` phone prototypes before big visual builds. During PR verification, Gwent Game records all PR verification walkthrough videos; **Bot 2 focuses on code, automated tests, and static review sheets and does not record duplicate walkthrough videos** (`7897745132`).

---

## 2. Locked Terminology & Narrative Rules

### 2.1 Title, tone, and names

- **Game title:** *The Blade and the Flame*. Never use the retired old titles; existing in-world names (Kitsune BOY, Kitsune-Chūō, Kitsune-no-Yu, etc.) stay as they are.
- **Tone:** dark **PG-13** ceiling, not a comedy (`docs/STORY_BIBLE.md` section 2b).
- **Ryo talks like Yusuke** (Yu Yu Hakusho): his wisecracks are the only allowed humor, a coping mechanism under pressure, never mockery of the deaths.
- **Jin was always above Tetsu.** Punk Tetsu works under Jin.
- **Sota is Arai Sota** (family name first).
- **Minato is a place name only** (Minato-sō, Minato-sō Street), never a character.
- **Plain language:** dialogue and player-facing UI use clear, everyday words; old-fashioned or obscure terms are banned. **Genji is exempt** (`tools/story_check/jargon_check.py`).
- **Macrons in every player-facing string:** **Gōda**, **Shōtengai**, **Minato-sō**, Shōnen Showdown, Kitsune-Chūō, and the rest of the list in `docs/STORY_BIBLE.md` section 2. Internal ids stay ASCII.
- **Possessive for Nails is `Nails’`** (never `Nails’s`), e.g. "Nails’ Arcade", "Nails’ route".

### 2.2 Locked Chapter 2 Boss Token Terminology

- The Chapter 2 boss token is strictly **"medallion"** everywhere: dialogue, journal, quest text, docs, and specs (Erik, Dec 19, 2026, 10:41 PM ET, Issue #9 `7879899714`; `docs/STORY_BIBLE.md` section 2; `docs/STORY_NOTES.md`).
- Any other word for the boss token is deprecated and must never be used. Older lines in other docs or game text that still use the deprecated word are superseded by this rule and get corrected when touched.

### 2.3 Chapter 1 is strictly LOCKED

- Never alter Chapter 1 story beats, bond moments, interaction sounds, or boss-room lead-ins (see `docs/BOT_PLAYBOOK.md` sections 8 and 10).
- The only allowed Chapter 1 changes are approved **systemic Ch1+Ch2 fixes** (for example GG-273 boss save redirect and boss Escape, GG-274 target selection) and **additive Ch1 collector-card glints**.

### 2.4 One-Route-at-a-Time Rule (Ernest, Dec 19, 2026)

- Story and quest changes are done strictly **one route at a time, starting with Nails’ route**. Other routes' storylines and quests stay untouched until Ernest plays them.
- Systemic and general fixes (street takeovers, doors, grounding and collision, sparkle tiers, interaction sounds, battle-floor grounding, boss defeat auto-load, boss Escape, multi-enemy targeting) stay global across all routes, buildings, and bosses.

---

## 3. Permanent Boss-Ending Gold Standard & Cutscene Rules

### 3.1 Gold Standard Anchor

- The polished **Post-Masa ending (PR #53 / PR #57)** is the permanent quality bar for **every** boss ending, in Chapter 2 and all future chapters (Ernest, Issue #9 `7895557432`). Gōda's ending joins the reference set once it is verified.

### 3.2 Cutscene continuity rules (Ch2 and later; Chapter 1 locked)

These restate and extend `docs/BOT_PLAYBOOK.md` section 10 and `docs/SCENE_STANDARD.md` S4, S14, S15, and S16. Scenes are declared beat by beat in `tools/scene_check/scenes.json` and pass `scene_check.py` and `cutscene_path_check.py` with 0 FAIL.

1. **`no_sprite_sliding`:** every character sprite that moves across the map (cutscenes, patrols, or player movement) cycles an active walk/run animation, including hurt walks. Never drag or slide a static, kneeling, or laying-down sprite. Checked by the movement-tick check in `tools/scene_check/gg276_post_masa_check.py`.
2. **`no_early_despawn_before_fade`:** during every cutscene transition or scene end, all sprites stay visible in place until the fade-to-black overlay (`#wifade`) is **100% opaque**. Despawn, relocate, or swap rooms only while fully black, then fade back in. Checked by the fade-despawn check in `tools/scene_check/gg276_post_masa_check.py`.
3. **End-state room continuity, including re-entry (S14):** a defeated boss **stays down**, an opened lift, shutter, or gate **stays open**, and no stray standing crewman snaps back in.
4. **Boss medallion drop & pickup:** when a Chapter 2 boss goes down, the **pocket-sized medallion** pops out onto the floor beside him (same drop feel as Ryo's Game Boy in the Ban scene, scaled down to pocket size). Ryo walks over, kneels, and pockets it in clean Chained Echoes style, with **no sprite-to-sprite handoff animations** (GG-276, Issue #9 `7881386882`).
5. **No shortcuts for story beats (S15):** no blue phone-call banners, radio strips, or toast popups replace in-world character beats.
6. **Vehicle heading vs facing (VEH_FACE, S16):** any scripted vehicle ride whose travel vector is predominantly vertical (`|dy| > |dx|`) uses a declared rear-view (north / away) or front-view (south / toward) vehicle+rider asset, never a side-view sprite; side-view is strictly east/west. Check: `tools/scene_check/vehicle_facing_check.py`.

### 3.3 Room & NPC rules

- **Safe Room plaque:** across Chapter 2 and all future chapters, every safe room's green `SAFE ROOM` sign sits in the same upper north-wall position, above the north wall's floor seam; never on the floor next to vending machines, low on a south exit door, or duplicated (`docs/BOT_PLAYBOOK.md` section 10, item 8a).
- **NPCs never stand on furniture:** no NPC stands on desks, tables, counters, or other real-world furniture or objects (`docs/BUILDING_STANDARD.md`, `npc_feet_not_on_prop`).
- **Wall boards on walls:** wall boards like DISPATCH sit up on the wall, never on the floor.
- **Solid floor footprints:** furniture and props with a floor footprint, including every furniture item or prop added to a room, are solid and never walkable, so Ryo and Aoi cannot walk through or inside them. Only declared walkable props like rugs are exempt (`docs/BUILDING_STANDARD.md` section 21).
- **No rough filler props in post-clear rooms:** keep the room's own drawn art with its faction colors; clean touches like floor cards are fine.

---

## 4. Battle, Shop & Save Specifications

### 4.1 Shop & Move-Learning Rule (GG-258)

- **No shop, vendor, or gacha may ever sell cards, card capsules, battle cards, or Spirit Essence.**
- **Only trainers** (Genji and future dojo / move trainers) may teach Ryo new moves or give Ryo battle cards.
- Non-battle **Shōnen Showdown Collectible Trading Cards** are separate binder collectibles and are never usable in Ryo's battle deck. They may be found or awarded as collectibles (see Release 2 additions below).
- Enforced in `docs/BOT_PLAYBOOK.md` and by a permanent automated shop guardrail (Release 2, GG-258).

### 4.2 Boss Defeat Auto-Load & Boss Escape (GG-273)

Permanent across Chapter 1 and Chapter 2 (`docs/BOT_PLAYBOOK.md` section 12):

- Saving inside any **unbeaten** boss or mini-boss room redirects the save to the safe pre-boss spot outside, preserving `ckKind === 'boss'` checkpoints.
- Boss and mini-boss **Escape is 40%**; chapter-final boss Escape is **25%**; never the regular 60%. Every boss launch is tagged.
- Escaping a boss fight lands Ryo and Aoi outside the boss room and saves there.
- Check: `tools/scene_check/gg273_boss_escape_dclock_check.py`.

### 4.3 Multi-Enemy Battle Target Selection (GG-274)

- Every living target chip `#foeRow .fchip` is the top hit-test element in every battle arena and viewport; `#pvSlot` and other battle HUD layers never swallow chip taps. Clean targeting across Chapter 1 and Chapter 2 (`docs/BOT_PLAYBOOK.md` section 13).
- Check: `tools/scene_check/gg274_target_selection_check.py`.

### 4.4 Battle-Floor Grounding

- All enemies stand grounded cleanly on the battle stage floor, with floor contact shadows under their feet; no floating or sunk sprites. A full Battle-Floor Grounding Audit stays in the backlog after Release 3, and its permanent check joins `release_gate.py` when it lands.

### 4.5 Checkpoint-Only Autosave (BG3-style, Release 3 design target)

Ernest's design request (Issue #9 `7892412231`), for Chapter 1 and Chapter 2:

- **Quick Save & Manual Save (slots 1–3):** available anytime from anywhere, except mid-cutscene or mid-battle, still respecting the GG-273 unbeaten boss-room outside redirect.
- **Autosaves = intentional checkpoints only:** fire only at meaningful checkpoints, for example entering safe / break rooms, entering a boss HQ or base, pre-boss rooms and antechambers, street-takeover alley entrances and exits, quest completions, major story / crew-choice beats, and chapter transitions. Rolling older autosaves (`Autosave 1/2/3`) stay as a reloadable checkpoint history.
- **App close / reopen:** never write a hidden autosave on app close (`pagehide` / `visibilitychange`). Reopening loads whichever real save is newest.
- **Before building:** share the architectural proposal and the proposed Ch1 + Ch2 checkpoint table on Issue #9 for sign-off.

---

## 5. Locked 3-Release Specs (Ernest, Issue #9 `7895557432`)

### 5.1 Release 1 (Shipped): Nails & Masa

- **GG-273** (PR #58): `dclock` floor card-stack lore pickup; Ch1+Ch2 boss defeat auto-load and 40% / 25% boss Escape.
- **GG-274** (PR #59): multi-enemy battle target selection.
- **GG-275** (PR #60, merged `d6cef0fd`): Nails Stage 1 any-order Masa streets and the dynamic 2nd-street check-in.
  - On Nails’ route, all four Masa streets (**East Canal Bridge `br`, Minato-sō Street `mi`, South Quay `qy`, Depot Approach `ap`**) are open at once and can be taken in any order.
  - After the player clears their **2nd** street (whichever it is), **Flip (`n13flip`)** does the single in-street check-in, with **zero duplicate** overworld town `flipCheckIn` on Nails’ route.
  - Clearing the **4th** street plays Ryo's short wrap line, fades to **100% black**, and fades in outside Masa's Base (`DEPOT_DOOR.out`), where Flip pops the padlock and gives the room-by-room / 4-key briefing.
  - The Journal `CURRENT OBJECTIVE` / `Now:` and the Map `Next:` badge show any-order progress (`X / 4`), with the Map badge clear of the 4 street pins.
  - The `#wsHud` stealth HUD pill stays hidden during cutscenes (`finale()` and the 2nd-street check-in).
  - Check: `tools/scene_check/gg275_nails_any_order_streets_check.py`.

### 5.2 Release 2 (Next): Standalone, Ahead of Gōda

**GG-259: Shōnen Showdown SF2 Turbo 16-bit revamp**

- **Art style:** authentic **Street Fighter II Turbo 16-bit** arcade pixel art: **6 bespoke** transparent ~32-color ~112px-tall sprite sheets, ~11–12 frames each: Idle ×2, Walk ×2, Jump, Block, Jab, Chain, Kick, Special, Super, Hitstun, KO. Each fighter gets bespoke techniques, with Canvas VFX, projectiles, and screen shake on top.
- **Stage floor:** one shared **SF2 Turbo / Final Fight–style perspective floor plane** (depth + grounded contact shadows) for both Arcade and Kitsune BOY.
- **Kitsune BOY (handheld):** stays **4-shade monochrome** with **1 consistent monochrome stage**.
- **Arcade cabinet:** the same sheets in **full color**, plus **Stage Select** after Character Select with **6 realm home stages + Random** (Tournament opponents fight on their own home stage).
- **Shōn'Ryu:** rich **brown / dark-skinned** complexion, exact spiky hair, and the sleeveless black/red gold-dragon gi. Show Ernest the updated reference and a live `390×844` prototype for sign-off **before cutting frames**.
- **Starter mod tunings (locked, `7889973273` approved in `7890243856`):**
  - Raven Cross, *Umbral Sight*: +35% SP gain on counter-hits; counter-hits crit for 1.35× during enemy startup/active frames; −5% base attack.
  - Lady Reika, *Crimson Edge*: ~−20% to −25% chain startup vs −8% per-hit damage on her 4-hit chain.
  - Magnus, *Aegis Anchors*: +30–35% poise / knockback resistance; −8% walk speed (−5% or 0% jump height).
  - Lucien, *Clockwork Cylinder*: +25% projectile cadence vs −15% damage per shot; normal-shot block chip stays 0.
  - Son Genzō, *Ronin's Calm*: first hit after ≥1.2 s out of combat (or round opener) deals 1.30× crit; +25% meter from close-range hits (`dist < 95`); −8% projectile defense.
  - Shōn'Ryu, *Imperial Stride*: +8% walk speed and +15% aerial / rising kick damage; −8% defense while attacking.
- **Post-clear Endo & `dhCards2` additions (`7892412231`):**
  - Remove `Onigiri` and `Canned coffee` from post-clear Endo (`s2_depot`) and stock him with **1–2 Shōnen Showdown Collector Cards** plus **Shōnen Showdown mod parts**.
  - The front floor stack (`dhCards`) stays the ¥200 shift-slip pickup; the bottom-left corner stack (`dhCards2`) awards a **random Shōnen Showdown Collector Card**.
  - These are binder collectibles only (section 4.1), never battle cards.

**GG-258: Remove combat card sales from all shops**

- Remove battle card, card capsule, and Spirit Essence sales from **all** shops, vendors, and gachas; add the permanent automated shop guardrail (section 4.1).

### 5.3 Release 3: GG-279 Gōda / Kitsune-no-Yu Part 1 & Part 2 + Town Polish + Autosave

**Gōda 3-Street Continuity (`7899215498`)**

- Mirror Nails Stage 1's any-order street model plus a **single Flip alley walk-in check-in** (zero duplicate overworld check-in) for Gōda's 3 streets (**`gswest`, `gshotel`, `gswall`**).

**Part 1: Post-3rd Street → Exterior Key Briefing → Entrance Rehearsal**

- **No 4th pop-up pole** and **no outside Kanata fight**.
- Whichever 3rd street finishes last fades cleanly to the **Kitsune-no-Yu exterior**, where Flip briefs the room-by-room layout outside, unlocks the door with the spare key, and **stays outside**.
- Inside `sento`, **Gōda is hidden** (no entrance boss trigger), and Ryo & Aoi rehearse the plan before free roam unlocks.

**Part 2: Boiler Defeat → Arcade Debrief → Outside Jin Briefing**

- **60 FPS** in Kitsune-no-Yu and the boiler room.
- Gōda's **hurt-crawl** is slowed to a labored pace toward the boiler.
- Ryo turns the **lowered valve** with a real turning animation and **no wall clipping**.
- A **pocket-sized medallion** drops off the top of the furnace.
- One **full-screen territory-burn map**, then Flip's walk-in handoff.
- **Nails’ Arcade debrief**, where Flip takes the credit.
- **Beat 4 → Beat 5:** Nails & Flip walk away toward the back room with **real walk cycles** while Ryo & Aoi stand alone in the middle of the floor; fade to **100% black** (all sprites visible until full black) before despawn; then fade in **outside the Arcade doors** on Aoi's line `"He really just walked off with all the credit like we weren't even in the room."` before Flip's outside Jin briefing.

**Legacy Post-Gōda Scrub (`7899215498`)**

- Scrub the legacy post-Gōda Nails-in-Arcade Jin debrief (`"Jin. He thinks he's the house..."` plus the broken continuity lines asking why the other two medallions aren't in his possession).
- Scrub the legacy Ryo & Aoi leaving-Arcade dialogue toward Jin's first street takeover (`"he's counting / hope he hasn't noticed"`).

**Also in Release 3**

- Gym/Ban, Kitsune Hotel, West Side Street polish.
- BG3-style checkpoint-only autosave (section 4.5), after the proposal and checkpoint table are signed off on Issue #9.

---

## Changelog

- 2026-12-20: first version, added beside `docs/BOT_PLAYBOOK.md` right after GG-275 (PR #60) merged.
