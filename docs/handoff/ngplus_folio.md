# Handoff: Collector's Folio New Game+ Menu (Apply As Is — Don't Redesign)

> **INSTRUCTION FOR BOT 2: Apply this code AS IS. Do NOT redesign, re-layout, rename rows, or recolor.**
> Ernest approved this exact layout, 9-row order, preset behavior, and Warm Parchment `#E6D3AD` highlight after inspecting real-game 390×844 2× DPR screenshots beside the approved mockup (`20_new_game_plus_folio.png`).

## 1. Branch & Base
- **Branch:** `bot1/ngplus-folio-build`
- **Base:** `origin/bot2/hotfix-binder-ch2-intro` (`6c875823`, PR #74)
- **Scope:** Strictly New Game+ CSS, JS, `fresh()` (`ssMods: null`), and regression test `tools/ngplus_check/ngplus_check.py`. Codex and tutorial cards are untouched (built separately on their own branch).

## 2. Files & Delimited Blocks Touched
1. **`index.html`**
   - **`fresh()` (~line 19530):** Added `ssMods: null` alongside `ssCards: null, ssCardSpots: null` so Shōnen Showdown fighter mods survive `load()` and participate cleanly in NG+ carry-over/reset. Old saves without `ssMods` continue to load without errors.
   - **CSS (`/* === NGPLUS_FOLIO_CSS_BEGIN === */` … `/* === NGPLUS_FOLIO_CSS_END === */`, ~line 5312):** Replaces the legacy `#ngplus` recolor block with the full Collector's Folio layout (dark charcoal-slate surfaces, antique bronze `#8C7350` double-frame borders, Warm Parchment `#E6D3AD` active highlights & CTA buttons with dark ink `#181512`, `Cinzel` + `Archivo` typography, fits 390×844 with zero overflow and zero header/back collision).
   - **JS (`/* === NGPLUS_FOLIO_JS_BEGIN === */` … `/* === NGPLUS_FOLIO_JS_END === */`, ~line 41325):** Replaces the old 12-row `NG_OPTS` + `v640NgOpen` with the data-driven 9-row `NG_OPTS`, updated `ngBuild`, `v640NgMode`, and Collector's Folio `v640NgOpen` (setup + Review screen). Preserves every public hook (`NG_OPTS`, `NG_KEEP`, `NG_SETTINGS`, `NG_SKILLS`, `ngKeep`, `ngSkill`, `ngSkillReset`, `ngOpt`, `ngBuild`, `v640NgBase`, `v640NgFresh`, `v640NgSame`, `v640NgMode`, `v640NgOpen`, `v640NgStart`, `FFF_NG_OPEN`, `FFF_NG`, `V640.openNg`, `openNGPlusFromTitle`).
   - **Title Screen only:** Entry stays on Title Screen `#btnNg` only once Gouki is beaten; Pause Menu / Journal / Settings strip `data-a="ngplus"` as before.
2. **`tools/ngplus_check/ngplus_check.py`**
   - Full Playwright regression check at 390×844 (2× DPR): legacy save load, Title Screen entry, 9-row order/labels, 3 presets, Warm Parchment `#E6D3AD` highlight, overflow/collision checks, Review screen, and real end-to-end NG+ start verifying before/after `localStorage['fff_world']` for Classic NG+, Fresh Start, and Custom.

## 3. Complete 12-to-9 Option Mapping (Zero Lost Carry-Over Behavior)

| # | Approved Row | Subtitle | Choices | Classic NG+ | Fresh Start | Legacy Options Mapped | Save Keys Controlled |
|---|---|---|---|---|---|---|---|
| 1 | **Difficulty** | *(compact 4-pill)* | Story (`weak`) · Normal (`normal`) · Hard (`strong`) · Hardest (`max`) | Current `foeStr` | `normal` | `diff` | `foeStr` (+ syncs `FFF_UI.ST.set.foeStr` & `fff_set`) |
| 2 | **Bond Level** | Ryo & Aoi's shared Bond Level & XP | Keep current Bond Level (`keep`) · Reset Bond Level (`reset`) | `keep` | `reset` | `bond` + `level` | `bond` (`path`, `px`, clears `picks`/`ask`), `c2hp` |
| 3 | **Cards** | Collection & decks | Keep collection (`keep`) · Starter deck (`fresh`) | `keep` | `fresh` | `cards` | `deck`, `own`, `cards`, `nk`, `chars` |
| 4 | **Card upgrades** | Enhancements & Spirit essences | Keep (`keep`) · Reset (`reset`) | `keep` | `reset` | `enh` + `ess` | `lv`, `lp`, `sigLv`, `ds`, `ess`, `seal`, `books` |
| 5 | **Skills & Techniques** | Genji's techniques & street skills | Keep (`keep`) · Learn again (`reset`) | `keep` | `reset` | `tech` + `gang` + `rep` | `NG_SKILLS.tech` (`c2les`, `c2lesReady`, `c2kos`, `evoLesson`, `genjiTeach`), `NG_SKILLS.gang` (`gsk`, `cxNew:gsk_*`), `crewRep` |
| 6 | **Healing ingredients** | Healing items & recipe ingredients | Keep (`keep`) · Reset (`reset`) | `keep` | `reset` | `items` | `heal`, `soda`, `sodaOn`, `sodaK`, `herbs` |
| 7 | **Collector's Folio** | Your Shōnen Showdown collector cards | Keep (`keep`) · Reset (`reset`) | **`reset`** | **`reset`** | *(New)* | `ssCards`, `ssCardSpots` |
| 8 | **Equipment & Yen** | Accessories & money | Keep (`keep`) · Reset (`reset`) | `keep` | `reset` | `acc` + `yen` | `gear` (`own`, `of`, `ofNew`, `ofudaHold`, `ofudaWait`, `eq`), `items` (Yen) |
| 9 | **Shōnen Showdown** | Kitsune BOY, tokens & fighter gear | Keep (`keep`) · Reset (`reset`) | **`keep`** | **`reset`** | *(New; replaces unconditional `arcTok` keep + adds `hh` & `ssMods`)* | `hh`, `arcTok`, `ssMods` |

- **Always kept in all 3 modes:** Codex (`cx`, `cxNew`, `cxItem`, `cxFood`, `cxSeen`, `cx2`, `cx2New`), Story Journal (`journalLog`), tutorial tips, taught recipes, bag upgrades, and settings (`NG_SETTINGS`).
- **Classic NG+ subtitle:** `Keep power · new Folio` (does **not** say "Keep everything").
- **Adding future NG+ rows:** Call `ngOpt({ k, title, sub, base, fresh, keepV, ch, rv, keys, apply, layout })` — the UI, presets, Review screen, and `ngBuild` are 100% data-driven.
- **Legacy caller compatibility:** `ngBuild` still honors legacy direct keys (`enh`, `ess`, `acc`, `yen`, `level`, `tech`, `gang`, `rep`) if passed programmatically.

## 4. Merge / Plug-In Steps for Bot 2
1. After PR #74 (`bot2/hotfix-binder-ch2-intro`) merges, cherry-pick or merge `bot1/ngplus-folio-build` onto the target branch cleanly (only the 3 delimited spots in `index.html` + `tools/ngplus_check/ngplus_check.py` + this handoff doc).
2. Do **not** alter the CSS tokens, row order, row titles, preset defaults, or Warm Parchment `#E6D3AD` highlight.
3. Run the verification commands below after plugging in.

## 5. Verification Results (Run Locally)
- `timeout 180 /workspace/pwenv/bin/python tools/ngplus_check/ngplus_check.py --shots /workspace/ngplus_build_shots`: **16 PASS, 0 FAIL** (legacy save load, 9-row layout, Warm Parchment `#E6D3AD`, 0 overflow/collision, Review screen, and real end-to-end save carry-over/reset for Classic NG+, Fresh Start, and Custom).
- `node tools/cheapshot/check_scripts.js index.html`: **11 blocks checked, 0 bad, 5 skipped**.
- `timeout 180 /workspace/pwenv/bin/python tools/codex_check/codex_check.py --static`: **17 PASS, 1 WARN, 0 FAIL**.
- `timeout 180 /workspace/pwenv/bin/python tools/building_check/building_check.py --stakes-only`: **13 PASS, 0 WARN, 0 FAIL** (ground check) + all Ch1/Ch2 stakes PASS.
- `timeout 180 /workspace/pwenv/bin/python tools/sprite_check/down_fit_check.py`: **53 PASS, 31 WARN, 0 FAIL**.
- `timeout 180 /workspace/pwenv/bin/python tools/pagesite/release_gate.py --allow-open-prs`: **GATE PASS**.
