# Collector's Folio — Codex & Paginated Tutorial Cards Handoff

> **IMPORTANT FOR BOT 2: Apply this branch / diff AS IS. Do NOT redesign, recolor, or rebuild from pictures.**
> This code was built directly in `index.html` against the approved Collector's Folio design (`bot1/gg289-collectors-folio-mockups`, mockups 09–12 + `TOKENS_AND_SPEC.md`) and visually verified at 390×844 @ 2× DPR in the real running game.

## Branch & Base
- **Branch:** `bot1/codex-folio-build`
- **Base:** `origin/bot2/hotfix-binder-ch2-intro` (`6c875823`, PR #74)
- **Commit:** See `git log -1` on `bot1/codex-folio-build` (this commit)

## Files & Functions Touched
1. **`index.html`**
   - **`CODEX2_DATA`**: Re-tabbed `tech_*` and `gsk_*` rows from `guide` → `skills` (`Core Techniques` / `Street Skills`), and remaining `guide` rows (`how_*`, `tip_*`, `bond`, `guide_relays`, `lore_quietlamp`) → `tutorials`, preserving every row ID so legacy saves (`SAVE.cx`, `SAVE.cx2`, `SAVE.tips`, `SAVE.c2les`, `SAVE.gsk`) carry over cleanly.
   - **Stale menu-path strings**: Updated `Codex → Guide` references in `HELP.howto`, opening intro text, `tip_howto`, and `Codex › Guide › Enhancement` to `Codex → Tutorials`.
   - **`/* ===== CODEX_FOLIO_BEGIN ===== */` … `/* ===== CODEX_FOLIO_END ===== */`** (replaces `CODEX2_UI` block, self-contained & clearly delimited):
     - **6-tab 3×2 Collector's Folio Codex**: `People`, `Enemies`, `Places`, `Items`, `Skills`, `Tutorials`. Active tab, active chapter pill, active filter pill, and tutorial card primary CTAs all use **Warm Parchment `#E6D3AD`** with **dark ink `#181512`** on dark charcoal-slate with **antique bronze `#8C7350`** borders (zero blue/teal/silver highlights, zero red tab badges).
     - **Chapter filters**: Rendered **only** on `Enemies`, `Places`, `Items`; hidden on `People`, `Skills`, `Tutorials`.
     - **Skills tab** (`skillsHtml`, `skillMeta`): Grouped into **Core Techniques** (Genji) and **Street Skills** (Nails, Gōda, Masa, Taka, Jin), ordered by unlock (`SAVE.cx2SkillOrder`), using **real game data** from `C2TECH` / `OPN_CX` (never invented), circular generated portraits, no hard `X / Y` cap, and working `TUTORIAL ›` links.
     - **Tutorials tab** (`tutorialsHtml`, `unlockedTutorialIds`): Category legend (`COMBAT`, `STEALTH`, `STREET`, `BOND`, `EXPLORE`) on one line, double-framed Folio list with category icons and page counts, replaying all learned skill cards, `Combo Fuel` Bond perk (Bond Lv ≥ 4), and all legacy Guide content (`how_*`, `tip_*`, `bond`, `guide_relays`, `lore_quietlamp`).
     - **Paginated Tutorial Card Modal & Story Pop-Ups** (`window.FFF_TUT`, `buildTutorialCard`, `openTutCard`, `renderTutModal`, `closeTutModal`): Full-screen `#cf-tut-modal` with bespoke real-data SVG + portrait diagrams, `‹` / `›` arrows, touch swipe, keyboard navigation, page dots, `✓ Saved to Codex → Tutorials` pill, and Warm Parchment `NEXT ›` / `GOT IT` CTAs.
     - **Story Pop-Up Handover (zero double pop-ups)**:
       - Hooks `c2TechShow(which, done)` → opens `#cf-tut-modal` (no legacy `#techcard`), auto-saves to `Codex → Tutorials`, calls `done()` on dismiss.
       - Hooks modal `helpTip(id, o)` → opens `#cf-tut-modal` (no legacy `#whelp` / `#wdlg.help`), respects `tipsOn()` (`Tutorial Pop-Ups` setting), auto-saves to `Codex → Tutorials`, calls `o.done()` on dismiss.
       - Hooks `opnGrant(k, force)` → records learned order in `SAVE.cx2SkillOrder` and `SAVE.cx2TutOrder`.
       - Reskins non-modal `#whelp` banner in Collector's Folio charcoal-slate + `#8C7350` bronze + `#E6D3AD` Warm Parchment.
     - **Untouched outside Codex/tutorials**: `cfChapterSub()`, New Game+, and all other menu screens were left completely untouched.
2. **`tools/codex_check/codex_folio_check.py`** (new regression check)
   - Boots the real game in Playwright at 390×844 @ 2× DPR and asserts all 6 visible tabs, Warm Parchment active highlight, zero red badges, chapter-filter visibility per tab, real skill effects (including verifying `Cover Up` shows `−1 damage` and not invented `+5 Guard`), skill-to-tutorial card links, pagination (`1/2 → 2/2 → 1/2 → close`), Tutorials tab replay & legacy Guide reachability, legacy save carryover, and story pop-up handover with zero double pop-ups.
3. **`tools/codex_check/rules.json`**, **`tools/codex_check/cxlib.py`**, **`tools/codex_check/golden.json`**
   - Updated `codex_tabs` / `TABS` / `CH_TABS` and moved the 51 existing `guide` golden keys to `skills` (12) and `tutorials` (39) with zero rows removed.

## Merge Steps for Bot 2
1. Ensure PR #74 (`bot2/hotfix-binder-ch2-intro`) is merged first (this branch is based directly on it).
2. Merge or cherry-pick `bot1/codex-folio-build` **as is** onto the target release branch (do not re-theme or rewrite the `CODEX_FOLIO_BEGIN`…`CODEX_FOLIO_END` block).
3. Run verification under `timeout 180`:
   - `timeout 180 /workspace/pwenv/bin/python tools/codex_check/codex_folio_check.py`
   - `timeout 180 /workspace/pwenv/bin/python tools/codex_check/codex_check.py --static`
   - `timeout 180 /workspace/pwenv/bin/python tools/pagesite/release_gate.py --allow-open-prs`

## Verification Summary
- `tools/codex_check/codex_folio_check.py`: **20 PASS, 0 FAIL** (390×844 @ 2× DPR)
- `tools/codex_check/codex_check.py --static`: **17 PASS, 1 WARN (pre-existing G2 new Shōnen Showdown items), 0 FAIL**
- `tools/codex_check/codex_check.py --quick`: **20 PASS, 1 WARN, 1 FAIL** (pre-existing Ch1 `infirmary` `Show on map` while in Ch2)
- `tools/building_check/building_check.py`: **36 PASS, 0 WARN, 0 FAIL** (guardrails) + **13 PASS, 0 WARN, 0 FAIL** (props ground)
- `tools/sprite_check/down_fit_check.py`: **53 PASS, 31 WARN (pre-existing legacy costume keys), 0 FAIL**
- `tools/move_check/ch2_ambush_check.py`: exited **0**
- `tools/pagesite/release_gate.py --allow-open-prs`: verified clean after commit (see handoff report).

## Review fixes (finish pass)

**Dependency:** this Codex ships **after PR #73** (`bot2/gg291-edit-deck-genji-ui`, Genji's Break Down). Merge #73 first; the Break Down wording below describes #73's behaviour (spare Card Box copies become Spirit Essence; cards in the active deck and locked Story/Signature cards can never be broken down).

1. **codex_check K12 bug fixed** (`tools/codex_check/cxlib.py` tier2): a red tab badge is reported as a FAIL without crashing (the stale `n` reference is gone). The dropped count check is replaced by an equivalent one for the counts the Folio UI still shows: every section count on People / Enemies / Places / Items (`n / m` on the group header) must match the rows listed under it (total and unlocked), and those tabs must show section counts when they list rows. Fault tests (temporary, reverted): red badge, wrong section count, new skill / street skill / tip / fighter with no Codex entry all FAIL cleanly.
2. **Alley Cat card page 1:** the RYO label now sits right beside Ryo's portrait, as in mockup 11. It was the only absolutely placed name label; the other diagrams lay their labels out in rows next to the portrait.
3. **Focus ring:** taps/clicks no longer draw the yellow `.kfocus` outline on Codex buttons or tutorial-card buttons. Keyboard/pad focus shows a subtle parchment ring (`:focus-visible` / `.kfocus` in keyboard or pad mode).
4. **Back button:** the outer Back button and the detail `‹ Back` use an antique bronze `#8C7350` border; the old blue-grey inset ring (`box-shadow`) is removed.
5. **Plain wording:** Skills rows and tutorial cards no longer use shorthand such as `0.6×`, `crews ≤3`, `(min 0)`, `1/round, 1/boss`, `dmg/turn`. Effects were checked against `C2TECH` / `OPN_CX` (Alley Cat: enemies see you 40% less far, notice at half speed, free first turn on crews of 3 or fewer, back strike leaves 62% HP).
6. **Break Down wording (approved):** the Codex Enhancement entry and the money tip now say exactly *"Your cards stay in your collection unless you choose to break them down at Genji's gym for Spirit Essence."* The shorter texts (the yen toast, the Training Room place text, the nurse's chalkboard tip) just drop the old "Nothing is broken down" / "Cards are not broken down" sentence. No old line remains in this branch.
7. **K17 (`infirmary` Show on map):** not pre-existing. On unmodified base `6c875823`, `codex_check.py --quick` gives K17 PASS (0 FAIL). The Folio build had dropped the old row order (current chapter first on All), so the first Places row became the Chapter 1 Nurse's Office, whose Show on map correctly does nothing on the Chapter 2 map. The old order is restored (chapter-first only on the chapter-filter tabs), and K17 passes again. The restored order also fixed a section count: on People, Allies was split by chapter while its count added both chapters (10 shown, 9 listed).
   **Show on map across chapters:** the old messages were world toasts, which the Ch1/Ch2 toast backstop blocks and which sit under the pause menu, so nothing appeared. Both cases now show an inline note under the Where card: in Chapter 2, a Chapter 1 place says "That is back on the school campus (Chapter 1), not on this map."; in Chapter 1, a Chapter 2 place says "That is in Kitsune-Chūō (Chapter 2), not on this map."
8. **docs/CODEX_STANDARD.md** updated: six tabs (Skills and Tutorials instead of Guide), no red tab badges, chapter filters only on Enemies/Places/Items, and how a new skill/tutorial gets its entry.
9. **Mockup 10 vs build:** mockup 10 lists sample entries "Doubles & Combos" (1/2), "Doors & Safe Rooms" (1/1) and "Checkpoints & Saving" (1/2). The game's real How to Play page is titled "Double + Triple" and has one short paragraph, so its card is 1/1. The safe-room tip is titled "Safe rooms". There is no checkpoints/saving tutorial in HOWTO or HELP, so none is listed. Mockup 09's skill text is also illustrative (Cover Up "+5 Guard", Alley Cat "65% HP"); the build shows the real effects. No content was invented.

Chapter 2 title: the Codex never uses "Kitsune-Chūō" as a chapter title; it is only the place/district name (Places group label, place name, map messages).

### Follow-up found by the release gate

`release_gate.py --allow-open-prs` on 68498dc5 failed `gg279_release_3b --static` (`static_codex_gsk_and_ch2_tips_unlocks`); the same check passes on base 6c875823. Cause: the Folio rewrite of `cxBackfill()` dropped old-save sources that the pre-Folio Codex read: `SAVE.mb`, `SAVE.craft`, `SAVE.heal` (array), `SAVE.cxFood`, `SAVE.cxItem`, `gearS().own`, the gym row, the Chapter 2 tips (`tip_c2map`, `tip_c2hq`, `tip_c2hide`, `tip_c2call`, `tip_dpsafe`, `tip_c2counter`), `tech_evolve`, Chapter 2 gang street wins, and the current Chapter 2 room. It also read `SAVE.soda` as a number, but it is `{ flavour: count }`, so soda never backfilled. All of those sources are restored. Live probe on an old-style save with `SAVE.cx2` cleared: base backfills 22 ids; the fixed Folio backfills all 22 plus `ryo`, `aoi`, `bond` and `key_gouki_medallion`.

### Merging with PR #73

A trial merge of this branch with `origin/bot2/gg291-edit-deck-genji-ui` (not committed anywhere) has one conflict, in `breakDown()`. Keep #73's `breakDown(S, k)` and its helpers, and change only #73's guard line `if (!S || !k) return 'Cards stay in your collection. Nothing is broken down.';` to return the approved sentence. All other Break Down texts merge cleanly with the approved wording.
