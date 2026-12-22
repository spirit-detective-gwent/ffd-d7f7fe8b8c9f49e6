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
