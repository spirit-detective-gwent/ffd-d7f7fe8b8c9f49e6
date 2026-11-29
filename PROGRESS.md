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
`g5HerbsPop` / `g5HerbTick`, which G38 replaced, so it never ran. After the
lesson, sprigs are intended to come back only when you take a territory.
At Cold Water Erik has no seals yet, so even with cycles hooked they would
wait for Gōda's Seal — and nothing told him that.

`bloomPots` also ran after `c2RefreshCycle`'s `save()`, so a rare official-path
quit-before-the-next-save could drop a bloom. The bigger herbalist pot hit
area (TAP_R2 46 / REACH2 34, Erik t608) is unrelated and stays as it is.

## Phase 2 — fix

In FFF_S2GARDEN, no new loops:

- Hook `FFF_UI.ev` (the world's `ev()` lives in the world IIFE and forwards
  here; `window.ev` is not that function) and call `c2RefreshCycle` on
  `world:(c2|13t|13u|nq|s2|s2p[2-6]):quest:done`. Official `c2QDone` keeps
  using `world:quest:done:` and does not double-cycle.
- Save after `bloomPots`.
- Hint on a planted-pot tap: "Dr. Tsukikage is tending them. They'll be ready
  after you finish a job."
- One-time toast when the last wild sprig of a cycle is picked (job vs
  territory, depending on the lesson). Update the ginger where-text.
- Point G38 pop/pick at `hsHerbMark` so the post-lesson territory gate
  actually runs. Pre-lesson sprigs still come back after a finished job.

## Tests

- tools/herbgrow/test_herbgrow.py: 19/19
- verify_wired (from /workspace/v6560-review/portraits): PASS
- ch_smoke: PASS

## Perf (4x vs live 2e63b0c, 3 interleaved reps, median)

- Clinic (room, gate 55+): fps 60.0 / 60.0 (d 0.0). Heat 19.6 vs 20.8 (d −1.2).
- Waterfront walk (gate 50+): fps 57.7 / 58.3 (d −0.6). Heat 50.6 vs 53.0 (d −2.4).
Both fps gates pass; heat is under the +5 cap (slightly cooler than live).
Raw: /workspace/v6568/review_herbgrow/perf.json

## Media

/workspace/v6568/review_herbgrow/

- before_clinic_planted.png — Erik-like Cold Water save, 9 mugwort pots still shoots
- after_clinic_bloomed.png — same pots after a Nails job-done ev, leaves out
- before_dock_picked.png — waterfront after the sprigs were picked
- after_dock_ginger.png — sprigs back after a finished job (pre-lesson)

## Merge notes

- Take this branch's S2GARDEN hook (`hookJobCycle` on FFF_UI.ev, save after
  bloom, tend/wild hints) and the two G38 `hsHerbMark` stamp/compare sites
  (plus the later g38gPick reimplementation). Do not take a version bump.
- Keep the herbalist flower-pot hit area as it is (TAP_R2 46, REACH2 34).
- Recheck at integration: planted pots bloom when West Street / Word on the
  Street / a Nails job closes; dock sprigs return on a job before the lesson
  and on a seal after it; a planted-pot tap and a last-sprig pick show the hint.
