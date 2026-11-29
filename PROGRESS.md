# v6568-herbgrow (GGD) — Ch2 pot + wild ginger growth

Branch: v6568-herbgrow  Worktree: /workspace/v6568/herbgrow  Base: v6567-rc b7a09ec
Do not push. Do not bump the version. Do not commit in /workspace/v6567/wt.

## Phase 1 — diagnosis (live v6.5.66 2e63b0c and the rc are the same)

It is a bug, plus one intended gate that never tells the player.

Pots are not on a real-time timer. They are designed to bloom when a Chapter 2
job finishes: `bloomPots()` runs from a wrap on `c2RefreshCycle`, which is
supposed to fire on a finished main quest (`c2QDone`) or a side-quest turn-in.
Sumire's intro even says "Finish whatever job you're on, then come back."
Mugwort shop restocks and (before the Kampo lesson) the nine waterfront ginger
sprigs use that same cycle (`S.cyc`). After the lesson, wild ginger is meant to
come back only when you take a territory (`hsHerbMark` → `'s' + c2Seals()`).

Erik planted at chapter start, after talking to Sumire, then played through
Word on the Street, the Nails jobs, and into Cold Water (2/3, no seals yet).
Those jobs never call `c2RefreshCycle`:

- Reporting to Genji after the informant uses `c2lReport` → `c2lOpenSplit` →
  `c2lDone(CQ.scout)`, not `c2QDone`. `c2lDone` only fires
  `world:c2:quest:done:` and never cycles.
- Meet Nails, Behind on the Tin, Lookout Corner (`world:13u:quest:done:`),
  Hold the West Street / later Nails jobs (`world:nq:quest:done:`), and the
  post-seal S2/P2–P6 jobs all use their own `qClose` with the same gap.

So planted pots stay `planted` forever on this path, and picked dock ginger
never respawns. The official `c2QDone` path still works, which is why the
garden unit test (which calls `c2RefreshCycle` directly) stayed green.

Wild ginger after the Kampo lesson is an intended seal gate (Erik t418).
At Cold Water he has not taken a territory yet, so even with the cycle hook
fixed those sprigs would wait for Gōda's Seal. Nothing currently tells him
that. Pre-lesson they should have come back after each finished job, same bug.

The nine sprigs are along the south canal / pier / flower boat (C2HERBS
hb_p1..p9 around y 3360–3740), not a sandy beach. The bigger herbalist pot
hit area (TAP_R2 46 / REACH2 34, Erik t608) is unrelated and stays as it is.

bloomPots also ran after `c2RefreshCycle`'s `save()`, so a rare official-path
quit-before-the-next-save could drop a bloom. The fix saves after blooming.

## Phase 2 — fix (planned)

In FFF_S2GARDEN (no new loops): wrap `root.ev` and call `c2RefreshCycle` on
`world:(c2|13t|13u|nq|s2|s2p[2-6]):quest:done`. Official `c2QDone` keeps
using `world:quest:done:` and will not double-cycle. Save after bloomPots.
Hint on a planted-pot tap, and a one-time toast when the last wild sprig of
a cycle is picked (job vs territory, depending on the lesson). Update the
ginger where-text. Keep pot hit areas.
