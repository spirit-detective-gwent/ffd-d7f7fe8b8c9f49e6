# v6568-herbgrow (GGD) — Ch2 pot + wild ginger growth

Branch: v6568-herbgrow  Worktree: /workspace/v6568/herbgrow  Base: v6567-rc b7a09ec
Do not push. Do not bump the version. Do not commit in /workspace/v6567/wt.

## Phase 1 — diagnosis (live v6.5.66 2e63b0c and the rc are the same)

It is a bug, plus one intended gate that never actually ran (and never told the player).

Pots are not on a real-time timer. They are designed to bloom when a Chapter 2
job finishes: `bloomPots()` runs from a wrap on `c2RefreshCycle`, which is
supposed to fire on a finished main quest (`c2QDone`) or a side-quest turn-in.
Sumire's intro even says "Finish whatever job you're on, then come back."
Mugwort shop restocks use that same cycle (`S.cyc`).

Erik planted at chapter start, after talking to Sumire, then played through
Word on the Street, the Nails jobs, and into Cold Water (2/3, no seals yet).
Those jobs never call `c2RefreshCycle`:

- Reporting to Genji after the informant uses `c2lReport` → `c2lOpenSplit` →
  `c2lDone(CQ.scout)`, not `c2QDone`. `c2lDone` only fires
  `world:c2:quest:done:` and never cycles.
- Meet Nails, Behind on the Tin, Lookout Corner (`world:13u:quest:done:`),
  Hold the West Street / later Nails jobs (`world:nq:quest:done:`), and the
  post-seal S2/P2–P6 jobs all use their own `qClose` with the same gap.

So planted pots stay `planted` forever on this path. The official `c2QDone`
path still works, which is why the garden unit test (which calls
`c2RefreshCycle` directly) stayed green.

Wild ginger: the nine waterfront sprigs (C2HERBS hb_p1..p9) are the tiny
painted sprigs in the south canal beds, flower boat, and pier (around y
3340–3690), not a sandy beach. The G38 wrap that actually draws them in Ch2
stamped and compared `S.hb[id] === S.cyc`, so they also waited on a cycle
that never came. The healstyle seal gate (`hsHerbMark` → `'s' + c2Seals()`
after the Kampo lesson, Erik t418) was only in the original walk-over
`g5HerbsPop` / `g5HerbTick`, which G38 replaced, so it never ran.

`bloomPots` also ran after `c2RefreshCycle`'s `save()`, so a rare official-path
quit-before-the-next-save could drop a bloom. The bigger herbalist pot hit
area (TAP_R2 46 / REACH2 34, Erik t608) is unrelated and stays as it is.

## Phase 2 — pot bloom (still current)

In FFF_S2GARDEN, no new loops:

- Hook `FFF_UI.ev` (the world's `ev()` lives in the world IIFE and forwards
  here; `window.ev` is not that function) and call `c2RefreshCycle` on
  `world:(c2|13t|13u|nq|s2|s2p[2-6]):quest:done`. Official `c2QDone` keeps
  using `world:quest:done:` and does not double-cycle.
- Save after `bloomPots`.
- Hint on a planted-pot tap: "Dr. Tsukikage is tending them. They'll be ready
  after you finish a job."

Pots stay on the quest cycle. Wake/knockout (`why` starting with `wake`)
must not bloom.

## Phase 3 — wild ginger half-refill every two streets (t788 / t789)

Instead of restocking all nine sprigs on a job cycle (pre-lesson) or on every
seal (the unused t418 gate), sprigs now come back in alternating halves after
every two streets / territories taken:

- Count unique territory-won events. Nails blocks use `world:nq:sting:KEY`
  (one increment even if two keys, e.g. `sting(['nw','kissa'])`). Official
  seals use `world:c2:seal:KEY` (sento/Gōda, arcade, game/Jin, depot/Masa).
  Gōda's seal fires `world:c2:seal:sento` first, then later
  `sting(['nw','kissa'])` — both map to one credit (`seal_sento`). Ignore
  `world:nq:sting:done`.
- Persist in the Ch2 save (`c2Cyc()` / `c2S()`): `S.hbTake` (count),
  `S.hbHalf` (0 or 1, which half is next), `S.hbTook` (credited event ids).
  No retroactive backfill of streets already won; a mid-chapter save starts
  the counter at 0 and waits for two new streets.
- Half 0 is `hb_p1`..`hb_p5` (five); half 1 is `hb_p6`..`hb_p9` (four).
  `noteStreet` credits a unique id, increments `hbTake`, and when the count
  is even, `refillHalf` deletes picked keys in the current half then flips
  `hbHalf`. Only picked sprigs in that half come back; unpicked ones stay.
  Pop shows a sprig unless `S.hb[id]` is truthy.
- Chapter start has all 9 up (`hb[id]` unset). Completing the Kampo lesson
  does not grant a new batch — the initial 9 is enough, and pre-lesson ginger
  cannot be spent except at the lesson. Pre-lesson quest-cycle respawn was
  removed for wild ginger; pots still bloom on the quest cycle.
- Hint / ginger where-text: "Some ginger comes back every two streets you take."
  One-time toast when the last visible sprig is picked. Endō's Yard map still
  marks the live spots.
- `hsHerbMark` is left in place (healstyle tests still check it) but pop no
  longer uses mark equality.

## Tests

- tools/herbgrow/test_herbgrow.py: 22/22
- verify_wired (from /workspace/v6560-review/portraits): PASS
- ch_smoke: PASS

The test covers hook/hint, TAP_R2, where-text, streetId mapping (including
Gōda seal + nw+kissa as one credit), pot bloom still on cycle not wake, job
evs bloom without double-count, planted-pot hint, Erik-like Cold Water pots,
9 sprigs at chapter start, picked stay down through a job and the first
street, the second street refills 5 and flips hbHalf, the next milestone
refills 4, and the Kampo lesson does not grant a batch.

## Perf (4x vs live 2e63b0c, 3 interleaved reps, median)

Rechecked after the half-refill change:

- Clinic (room, gate 55+): fps 60.0 / 60.0 (d 0.0). Heat 21.5 vs 20.1 (d +1.4).
- Waterfront walk (gate 50+): fps 59.5 / 59.9 (d −0.4). Heat 53.5 vs 49.4 (d +4.1).

Both fps gates pass; heat is under the +5 cap. Raw:
/workspace/v6568/review_herbgrow/perf.json

## Media

/workspace/v6568/review_herbgrow/  (outside the worktree; do not commit)

- before_clinic_planted.png — Erik-like Cold Water save, 9 mugwort pots still shoots
- after_clinic_bloomed.png — same pots after a Nails job-done ev, leaves out
- before_dock_picked.png — waterfront after the sprigs were picked
- after_dock_ginger.png — first half (5 sprigs) back after two streets
  (hb_p1 at 420, 3398; take 2, next half 1)

Dock sprigs are 15×9 and hard to see in a full-screen 390×844 shot; that is
art size, not a logic bug. Clinic pots are the clear before/after.

## Merge notes

- Take this branch's S2GARDEN hook (`hookJobCycle` on FFF_UI.ev, save after
  bloom, tend hint, `noteStreet` / half-refill, wild hint) and the G38 plus
  original pop sites that hide a sprig while `S.hb[id]` is truthy. Do not
  take a version bump.
- Keep the herbalist flower-pot hit area as it is (TAP_R2 46, REACH2 34).
- Recheck at integration: planted pots bloom when West Street / Word on the
  Street / a Nails job closes; a planted-pot tap shows the tend hint; dock
  sprigs start at 9, stay down after a pick through the first street, refill
  five after the second and four after the fourth; Gōda's seal and the
  nw+kissa sting share one credit; the last-sprig pick shows "Some ginger
  comes back every two streets you take."
