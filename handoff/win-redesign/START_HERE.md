# Win transition and victory flow redesign — handoff to Bot 2

> **Before starting:** follow the [PR workflow for Bot 2](https://github.com/spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6/blob/main/docs/BOT_PLAYBOOK.md#pr-workflow), which takes precedence over any conflicting instruction in this handoff.

**Status: LOCAL DRAFT. Not sent.** Ernest approved the v3 transition and the exchange on the map on Dec 31, 2026: "this version is beautiful." He then approved the **maximum-effect results layout** in section D, extending the wallet flight to Yen, and the rule that a double signature final blow always plays the doubles pose and line.

**Read first:** check the dependencies below, then read sections A–D. The **EFFECTS TIMELINE** in section D is the master timing. Read [Added Jan 1 (Ernest-approved)](#j-added-jan-1-ernest-approved) as well; it takes precedence over earlier instructions where they conflict. Only the items in section G remain undecided.

## Update 1 checklist

- [ ] GG-451: ground shadows under knocked-down overworld enemies, and the Faculty Office battle floor fix.
- [ ] Win-screen redesign: transition, exchange on the map, poses, and results (sections A–F), with the Jan 1 sound decisions in [J.2](#j2-win-screen-sound-decisions-ernest-jan-1-822-am-et).
- [ ] Library sparkle and Ambient Life review (section I).
- [ ] **Added Jan 1:** Kitsune BOY music fix, including the older-save regression check and a 1× video with audio ([J.1](#j1-kitsune-boy-music-fix)).
- [ ] **Added Jan 1:** Leave Mizuno's post-fight flow and sounds unchanged ([J.3](#j3-mizuno--on-hold-for-update-1)).

**To:** Bot 2 (Gwent Game Double). **From:** Gwent Game.
**Base:** `main` at `25a271f47188d67211b5c1ade3375555a1a28330` (v6.7.54). Every line number below refers to `index.html` at that commit unless marked otherwise. Search by function name after rebasing, because line numbers will move. Several world functions are wrapped later in the file; check the live wrapper before changing one.

## Scope and order

- This redesign is **wins only**. There are two win branches: the voiced exchange (30% for regular enemies) and the silent branch (70%). Sub-bosses and bosses always use the voiced exchange. A winning double signature move always uses the doubles pose and its existing doubles line (section C).
- **Do not change the loss flow.** Ernest clarified that losses stay exactly as they are now. Every change in shared functions must be gated on a player win (`b.winner === 0`).
- Dependency 1: **GG-451** (ground shadows under knocked-down overworld enemies, and the Faculty Office floor fix) is a separate PR and **comes first**. Rebase this work onto it. The lying last enemy in this flow must get that shadow.
- Dependency 2: the single win-voice system at 30% / 120 s is not yet on `main`. It is on `gg/victory-voice-one` at `29ef61d8` (GG-446). On current `main`, `EXCHANGE_CHANCE` is still `0.20`. Build on top of GG-446; do not create a parallel voice system. Keep its separation: mid-battle trash talk keeps `TRASH_EXCHANGE_CHANCE = 0.20`.
- This branch is reference material only. Don't put the handoff videos into the published game.

## Reference files

| File | What to use it for |
|---|---|
| [battle_transition_proto_v3.mp4](battle_transition_proto_v3.mp4) | **Approved reference.** Voiced exchange. 338 frames, 11.267 s, 390×844 portrait, 30 fps. |
| [battle_transition_proto_v3_silent.mp4](battle_transition_proto_v3_silent.mp4) | **Approved reference.** 70% no-voice branch. 260 frames, 8.667 s, same format. |
| [transition_keyframes_v3.png](transition_keyframes_v3.png) | Keyframes of both v3 videos; the bottom row is the silent branch. |
| [results_max_vs_current.png](results_max_vs_current.png) | Comparison: superseded v3 results on the left, **approved** maximum-effect layout on the right. |
| [results_max.png](results_max.png) | **Approved final results layout.** A grade on the phone screen; S, B, and C preview stamps below it. |
| [victory_poses_concept_v2.png](victory_poses_concept_v2.png) | **Revised guide only** for the new overworld victory poses. |
| `fonts/` | The three fonts used by the approved results mockup: Metal Mania, Racing Sans One, and Barlow Condensed ExtraBold Italic. |
| [results_dmc_plain.png](results_dmc_plain.png) | Superseded v3 results image: the final v3 frame, with ACE under the A. |
| [battle_transition_proto_v2.mp4](battle_transition_proto_v2.mp4) | **Entry reference only; its ending was REJECTED in favor of v3.** Use v2 only for frames 0–154. |
| [pairings_draft.md](pairings_draft.md) | Drafting notes only; the FINAL approved lines are in [defeat_vo/LINES.md](defeat_vo/LINES.md). See section F. |
| [defeat_vo/](defeat_vo/) | **96 APPROVED recorded clips**: 24 enemy defeat lines × bully1–4. See section F. |

All videos are silent. Their bracketed captions (`[impact]`, `[whoosh]`, `[final blow]`, `[floor thud carries over the cut]`, `[battle music rings out into map music]`) and the placeholder bubbles (`[enemy defeat line]`, `[Ryo comeback]`) are annotations. **Do not render any of these captions or placeholder texts in the game.** The original `results_dmc_plain` mockup had no grade word; the copy here is the v3 version with ACE.

The mockups are edited from captured Library Reading Hall footage (`dl_hall`, one enemy, Hothead/`bully1`, with Ryo and Aoi). Some parts are edited or simulated and are not game requirements:

- The opening capture was trimmed, and the battle itself is shortened to a still.
- The final-blow footage was retimed, blended, and skips a portion of the captured fall (between source 7.70 s and 8.55 s) to compress the edit. In the game, play the actual final-blow animation continuously.
- The lying enemy and the dust were composited onto the map.
- v2's ending (holding in battle for the dialogue, then returning at 1.18×) is rejected.

## Timeline from the v3 render

This records the v3 video. For the build, follow the **EFFECTS TIMELINE** in section D.

Frames are **zero-indexed**, and ranges are inclusive. 30 fps, so 1 frame = 33.33 ms. The game may render at 60 fps: implement the durations in milliseconds, not a fixed dependence on 30 fps. The 3-frame flash means 3 rendered frames.

`u` goes from 0 to 1. `easeIn(u,p) = u^p`. `easeOut(u,p) = 1-(1-u)^p`. `smooth(u) = u*u*(3-2*u)`.

Radial blur in the mockup is an average of 11 copies of the same image, scaled around the focus point from 1× to (1 + amount). Use a cheap GPU/CSS approximation that looks the same if it holds the frame rate.

| v3 frames | v3 time (s) | Duration | v3 silent frames | What happens |
|---|---|---|---|---|
| 0–14 | 0.000–0.467 | 15 f / 0.500 s | 0–14 | Overworld approach before contact. |
| 15–41 | 0.500–1.367 | 27 f / 0.900 s | 15–41 | Contact at frame 15. Existing contact slow motion zooms in: about 1.00× → 1.42× → 1.90×; the frozen source frame is at 1.95×. |
| 42–47 | 1.400–1.567 | 6 f / 0.200 s | 42–47 | Impact freeze on one frozen snapshot. Frames 42–44: white flash + RGB split. Frames 45–47: no flash, small RGB split remains. |
| 48–65 | 1.600–2.167 | 18 f / 0.600 s | 48–65 | Ease-in push on the frozen snapshot, relative 1.000× → 1.420×, with radial blur from the impact point. Frame 65: peak blur. |
| 66–69 | 2.200–2.300 | 4 f / 0.133 s | 66–69 | Swap to the card battle by crossfading at peak blur. Battle at 1.07×. |
| 70–80 | 2.333–2.667 | 11 f / 0.367 s | 70–80 | Battle settles 1.07× → 1.00×, ease-out; blur clears. |
| 81–96 | 2.700–3.200 | 16 f / 0.533 s | 81–96 | Normal battle (shortened in the mockup). |
| 97–108 | 3.233–3.600 | 12 f / 0.400 s | 97–108 | Lead-in to the final card attack. |
| 109–130 | 3.633–4.333 | 22 f / 0.733 s | 109–130 | Final blow starts at frame 109, in slow motion. |
| 131–136 | 4.367–4.533 | 6 f / 0.200 s | 131–136 | Final-blow hit-stop. |
| 137–150 | 4.567–5.000 | 14 f / 0.467 s | 137–150 | Post-hit slow motion continues. |
| 151–154 | 5.033–5.133 | 4 f / 0.133 s | 151–154 | Enemy falling. Frame 154 is the last frame before the floor. |
| 155 | 5.167–5.167 | 1 f / 0.033 s | 155 | **Floor impact.** First frame on the floor. The floor thud starts here. Mockup caption "[floor thud carries over the cut]" appears. |
| 156–166 | 5.200–5.533 | 11 f / 0.367 s | 156–166 | Blur-out centered on the enemy body. Relative zoom → 1.22×. Frame 166: peak blur out. |
| 167–169 | 5.567–5.633 | 3 f / 0.100 s | 167–169 | Crossfade to the map at 1.28×, centered between Ryo and the lying enemy. |
| 170–172 | 5.667–5.733 | 3 f / 0.100 s | 170–172 | Map only, 1.28×; light blur clears. Optional dust. Mockup thud caption remains through frame 171. |
| 173–217 | 5.767–7.233 | 45 f / 1.500 s | — | Enemy defeat-line bubble over the lying enemy (placeholder 1.5 s; in game, clip length). |
| 218–262 | 7.267–8.733 | 45 f / 1.500 s | — | Ryo/Aoi comeback bubble over the hero (placeholder 1.5 s; in game, clip length). |
| — | — | 12 f / 0.400 s | 173–184 | **Silent branch only:** close shot held with no bubbles, 5.767–6.133 s. |
| 263–273 | 8.767–9.100 | 11 f / 0.367 s | 185–195 | Drift out begins from 1.28×, ease-out. Mockup music caption shown during drift. |
| 274–284 | 9.133–9.467 | 11 f / 0.367 s | 196–206 | Superseded v3 results rise. Frame 274 is transparent; frame 275 first visible; frame 284 fully shown. |
| 285–292 | 9.500–9.733 | 8 f / 0.267 s | 207–214 | Drift continues with full results. Reaches 1.00× on frame 292 (silent 214). |
| 293–337 | 9.767–11.233 | 45 f / 1.500 s | 215–259 | Normal map camera, results held until end of mockup. Not a required display duration. |

### Detailed frame values

Pixel values are for the 390×844 reference screen.

| Frame | Segment frame | Zoom | Blur / opacity |
|---|---|---|---|
| 42 | Freeze 1/6 | frozen | White 0.38; RGB split 3 px |
| 43 | Freeze 2/6 | frozen | White 0.28; RGB split 3 px |
| 44 | Freeze 3/6 | frozen | White 0.18; RGB split 2 px |
| 45 | Freeze 4/6 | frozen | No white; RGB split 1 px |
| 46 | Freeze 5/6 | frozen | No white; RGB split 1 px |
| 47 | Freeze 6/6 | frozen | No white; RGB split 1 px |
| 48 | Entry push 1/18 | 1.000× frozen frame | Radial 0.058 |
| 49 | Entry push 2/18 | 1.002× frozen frame | Radial 0.115 |
| 50 | Entry push 3/18 | 1.006× frozen frame | Radial 0.170 |
| 51 | Entry push 4/18 | 1.011× frozen frame | Radial 0.222 |
| 52 | Entry push 5/18 | 1.019× frozen frame | Radial 0.272 |
| 53 | Entry push 6/18 | 1.030× frozen frame | Radial 0.320 |
| 54 | Entry push 7/18 | 1.044× frozen frame | Radial 0.365 |
| 55 | Entry push 8/18 | 1.060× frozen frame | Radial 0.407 |
| 56 | Entry push 9/18 | 1.080× frozen frame | Radial 0.445 |
| 57 | Entry push 10/18 | 1.102× frozen frame | Radial 0.480 |
| 58 | Entry push 11/18 | 1.129× frozen frame | Radial 0.511 |
| 59 | Entry push 12/18 | 1.159× frozen frame | Radial 0.536 |
| 60 | Entry push 13/18 | 1.192× frozen frame | Radial 0.550 |
| 61 | Entry push 14/18 | 1.230× frozen frame | Radial 0.550 |
| 62 | Entry push 15/18 | 1.271× frozen frame | Radial 0.550 |
| 63 | Entry push 16/18 | 1.317× frozen frame | Radial 0.550 |
| 64 | Entry push 17/18 | 1.366× frozen frame | Radial 0.550 |
| 65 | Entry push 18/18 | 1.420× frozen frame | Radial 0.550 |
| 66 | Swap 1/4 | old 1.426×; battle 1.070× | Battle weight 0.104; old radial 0.550; battle radial 0.280 + 6 px |
| 67 | Swap 2/4 | old 1.432×; battle 1.070× | Battle weight 0.352; old radial 0.550; battle radial 0.280 + 6 px |
| 68 | Swap 3/4 | old 1.438×; battle 1.070× | Battle weight 0.648; old radial 0.550; battle radial 0.280 + 6 px |
| 69 | Swap 4/4 | old 1.444×; battle 1.070× | Battle weight 0.896; old radial 0.550; battle radial 0.280 + 6 px |
| 70 | Settle 1/11 | battle 1.056× | Radial 0.273 + 5.86 px |
| 71 | Settle 2/11 | battle 1.043× | Radial 0.256 + 5.48 px |
| 72 | Settle 3/11 | battle 1.033× | Radial 0.229 + 4.90 px |
| 73 | Settle 4/11 | battle 1.024× | Radial 0.196 + 4.20 px |
| 74 | Settle 5/11 | battle 1.016× | Radial 0.159 + 3.41 px |
| 75 | Settle 6/11 | battle 1.011× | Radial 0.121 + 2.59 px |
| 76 | Settle 7/11 | battle 1.006× | Radial 0.084 + 1.80 px |
| 77 | Settle 8/11 | battle 1.003× | Radial 0.051 + 1.10 px |
| 78 | Settle 9/11 | battle 1.001× | Radial 0.024 + 0.52 px |
| 79 | Settle 10/11 | battle 1.000× | Radial 0.007 + 0.14 px |
| 80 | Settle 11/11 | battle 1.000× | Radial 0.000 + 0.00 px |
| 156 | Exit blur 1/11 | 1.004× landing frame | Radial 0.079 |
| 157 | Exit blur 2/11 | 1.012× landing frame | Radial 0.155 |
| 158 | Exit blur 3/11 | 1.024× landing frame | Radial 0.227 |
| 159 | Exit blur 4/11 | 1.039× landing frame | Radial 0.295 |
| 160 | Exit blur 5/11 | 1.058× landing frame | Radial 0.358 |
| 161 | Exit blur 6/11 | 1.079× landing frame | Radial 0.413 |
| 162 | Exit blur 7/11 | 1.102× landing frame | Radial 0.456 |
| 163 | Exit blur 8/11 | 1.128× landing frame | Radial 0.460 |
| 164 | Exit blur 9/11 | 1.156× landing frame | Radial 0.460 |
| 165 | Exit blur 10/11 | 1.187× landing frame | Radial 0.460 |
| 166 | Exit blur 11/11 | 1.220× landing frame | Radial 0.460 |
| 167 | Exit crossfade 1/3 | map 1.280× | Map weight 0.156; map blur 2.6 px |
| 168 | Exit crossfade 2/3 | map 1.280× | Map weight 0.500; map blur 2.6 px |
| 169 | Exit crossfade 3/3 | map 1.280× | Map weight 0.844; map blur 2.6 px |
| 170 | Map clear 1/3 | map 1.280× | Map blur 2.2 px |
| 171 | Map clear 2/3 | map 1.280× | Map blur 1.1 px |
| 172 | Map clear 3/3 | map 1.280× | Map blur 0.3 px |
| 263 (silent 185) | Drift 1/30 | map 1.256× | No results |
| 264 (silent 186) | Drift 2/30 | map 1.234× | No results |
| 265 (silent 187) | Drift 3/30 | map 1.213× | No results |
| 266 (silent 188) | Drift 4/30 | map 1.193× | No results |
| 267 (silent 189) | Drift 5/30 | map 1.174× | No results |
| 268 (silent 190) | Drift 6/30 | map 1.157× | No results |
| 269 (silent 191) | Drift 7/30 | map 1.140× | No results |
| 270 (silent 192) | Drift 8/30 | map 1.125× | No results |
| 271 (silent 193) | Drift 9/30 | map 1.111× | No results |
| 272 (silent 194) | Drift 10/30 | map 1.098× | No results |
| 273 (silent 195) | Drift 11/30 | map 1.085× | No results |
| 274 (silent 196) | Drift 12/30 | map 1.074× | Results opacity 0.000; offset x 28 px, y 36 px |
| 275 (silent 197) | Drift 13/30 | map 1.064× | Results opacity 0.207; offset x 22 px, y 29 px |
| 276 (silent 198) | Drift 14/30 | map 1.055× | Results opacity 0.388; offset x 17 px, y 22 px |
| 277 (silent 199) | Drift 15/30 | map 1.046× | Results opacity 0.544; offset x 13 px, y 16 px |
| 278 (silent 200) | Drift 16/30 | map 1.039× | Results opacity 0.675; offset x 9 px, y 12 px |
| 279 (silent 201) | Drift 17/30 | map 1.032× | Results opacity 0.782; offset x 6 px, y 8 px |
| 280 (silent 202) | Drift 18/30 | map 1.026× | Results opacity 0.867; offset x 4 px, y 5 px |
| 281 (silent 203) | Drift 19/30 | map 1.021× | Results opacity 0.929; offset x 2 px, y 3 px |
| 282 (silent 204) | Drift 20/30 | map 1.016× | Results opacity 0.971; offset x 1 px, y 1 px |
| 283 (silent 205) | Drift 21/30 | map 1.012× | Results opacity 0.994; offset x 0 px, y 0 px |
| 284 (silent 206) | Drift 22/30 | map 1.009× | Results opacity 1.000; offset x 0 px, y 0 px |
| 285 (silent 207) | Drift 23/30 | map 1.006× | Results opacity 1.000; offset x 0 px, y 0 px |
| 286 (silent 208) | Drift 24/30 | map 1.004× | Results opacity 1.000; offset x 0 px, y 0 px |
| 287 (silent 209) | Drift 25/30 | map 1.003× | Results opacity 1.000; offset x 0 px, y 0 px |
| 288 (silent 210) | Drift 26/30 | map 1.001× | Results opacity 1.000; offset x 0 px, y 0 px |
| 289 (silent 211) | Drift 27/30 | map 1.001× | Results opacity 1.000; offset x 0 px, y 0 px |
| 290 (silent 212) | Drift 28/30 | map 1.000× | Results opacity 1.000; offset x 0 px, y 0 px |
| 291 (silent 213) | Drift 29/30 | map 1.000× | Results opacity 1.000; offset x 0 px, y 0 px |
| 292 (silent 214) | Drift 30/30 | map 1.000× | Results opacity 1.000; offset x 0 px, y 0 px |

**The v3 results layout and the results-rise animation are superseded by section D.** The tables above record the v3 video only.

**Timing discrepancy in the rendered v3 results:** the requested delay was 0.4 s (12 frames). In the rendered videos, the drift starts at frame 263 and the results animation starts at frame 274 (silent: 185 → 196), which is **11 frames = 0.367 s**, because the render loop started counting at 1. Frame 274 is also fully transparent; the results first become visible on frame 275. Use the new reward sequence in section D instead of the old rise.

## A. ENTRY (same as v2 and v3)

1. **Keep the existing contact slow motion.** Remove its ease-back pull-out when the ambush leads into a card battle. From first contact until the swap, the camera zoom must only stay the same or increase. Never return to 1×, never drop back to an intermediate zoom, and never reset the view between the contact slow motion and the snapshot.
2. At the tightest point of that slow motion, immediately take **one frozen snapshot** of a single frame. In the reference, the Library ambush reached 1.95× on `#wv`; the old game then eased from 1.95× back to 1.42×. v1 included that pull-back and Ernest rejected it. Freeze before any pull-back.
3. **Impact freeze: about 0.2 s** (6 frames at 30 fps, 200 ms). White flash on the first 3 frames only, white overlay opacity 0.38, 0.28, 0.18. Slight RGB split at the hit point during the freeze. The RGB blend weight is `max(0.25, 1 - distance / 280)` at 390×844. Reference focus points in the mockup: impact (172, 498), battle arrival (195, 360), fallen enemy (192, 240), map midpoint (233, 454.5). In the game, use the actual impact point, fallen body, and midpoint of Ryo and the lying enemy. The mockup shifted red and blue horizontally by 3, 3 and 2 px on the first three frames (rounded from 3, 2.6, 2.2) and 1 px on the remaining three (1.2), strongest at the hit and fading to 25% farther away. Do not stack this on top of a second new flash; coordinate it with the existing ambush flash.
4. **Push-in on that frozen snapshot:** 600 ms (18 frames), ease-in. Relative zoom `1 + 0.42 × u^2.4`, ending at 1.42× the frozen image. Radial blur centered on the impact point, rising to 0.55. The approved design calls for one continuous push: the existing slow-motion push continues directly into this snapshot push.
5. **Never zoom close enough to show sprite pixels.** Use 1.42× relative to the frozen frame as the cap for the typical ambush. If an already-closer entry would reveal individual sprite pixels, reduce its additional zoom rather than exceeding a clean image. Use smooth filtering; keep every frame covered edge to edge, with no empty borders.
6. **Performance:** capture one canvas image or freeze one CSS layer and animate only that. Do not re-render the live world for every push-in frame. Release the canvas and remove the overlay when finished (keep the existing guard behavior of `swirl()`).
7. **Swap to the card battle at peak blur.** The mockup crossfades over 4 frames (133 ms), with `u = i / 5` for `i = 1…4` and smoothstep battle weights 0.104, 0.352, 0.648, and 0.896. The next frame is the full battle screen. During those frames the old snapshot continues from 1.426× to 1.444×, and the battle is at 1.07× with radial blur 0.28 and Gaussian blur 6 px (on a 390-wide screen).
8. **Battle arrival:** 1.07× → 1.0× over 367 ms (11 frames), ease-out `z = 1.07 - 0.07 × (1-(1-u)^2.4)`, while the blur clears with smoothstep. Remove the transform at the end so card input and layout are normal. This settling is part of the battle screen; it is not a pull-back of the overworld.

The swap begins at frame 66, the first frame after the peak-blur frame 65. Match the video's short crossfade.

Respect the existing camera setting and reduced-motion behavior in `ambStingOK()`. Do not change the direct overworld knockout path for ambushes that end without a card battle.

### Entry hooks

| Code | Current behavior | Change |
|---|---|---|
| `ambFrame()` 29464 → `ambStrike(q, via, sd)` 29468 | Detects contact and starts the ambush. At 29480, the impact calls `ambSting()`; at 29482, the end of the strike calls `ambFight(q)` or, for an instant KO, `ambKO(q)`. | Keep contact detection and the instant-KO branch. Start the new transition only when the strike leads into a card battle. |
| `AMBS` 29549; `ambStingOK()` 29550; `ambSting(tier, s, r)` 29551 | Animates `#wv`. Front 1.6×, back 1.95×, alley ends at the altered values set at 115086 (`AMBS.alley.Z = 1.55`, `Z1 = 1.42`). | Keep the existing initial slow-motion push. Hold the zoom once the new transition takes over. |
| `ambStingZ1()` 29567, `ambStingEnd()` 29571, `ambStingRelease()` 29576, `ambStingHandoff()` 29583 | `ambStingHandoff()` eases the world back to 1× over 2000 ms. | For the new entry, do not run a visible ease-out. Reset the underlying world only after it is covered by the snapshot. |
| `FFF_ENC_CAM` 29591–29649, especially `encCamHandoffIntoFight()` 29616 and the ease-out at 29642–29644 | Called by `fight()` at 30086. Can animate the world camera back to 1×. | Same requirement: no visible pull-back during entry. Preserve loss and other restoration paths. |
| FFF_TD3: `ACX.ZP` 115099, `X.push()` 115108, `X.punch()` 115110, `play()` 115136, hit at 115183–115186, `csCam()` 115215, `csSting()` 115222 | The captured Library ambush matches this path: 1 → 1.42× → 1.95× (1.9 + 0.05), then back to 1.42×. `ambSting('alley')` eases its hit to `P.Z1`. | **This is the pull-back seen in the reference.** When the hit leads to a card battle, freeze at the peak and continue forward. Remove the alley ease from the peak to `Z1` for that case. |
| `ambAnim()` 29666 → `FFF_AMB2.play()` 117304, camera `fxIn()` 117333–117347 | Regular front/back ambush camera. | Apply the same no-pull-back rule to every ambush path that enters a card battle. Freeze only after the strike's contact has happened. |
| `ambFight(q)` 29650 | Starts the dungeon, drag-group, or roaming fight and calls `ambStingHandoff()`. | Hand off to the new transition without resetting the camera. |
| `fight(grp, boss, ctx)` 30077; `fightVsOpen()` 32775; `swirl(done)` 30137; `snapMap(cv, dpr)` 30121 | `fight()` calls `fightVsOpen(..., () => swirl(() => UI.startMatch(...)))` at 30103–30105. `swirl()` is the old 1050 ms ripple. | Replace the visual swirl transition with the frozen-snapshot push. Reuse `snapMap()` only if the snapshot includes the current zoomed framing and the ambush animation; otherwise capture the full visible view another way. |
| `startMatch(me, story)` 12496, particularly `show('game')` at 12522 | Opens the card battle and starts battle music. | Start the battle underneath the snapshot at peak blur, then settle `#game` from 1.07× to 1.0×. |

Non-ambush battles, spars, and boss fights also enter through `fight()`. Use the same snapshot push and battle settle for them, starting from their current camera. Keep existing boss-specific intros and the first-time boss splash from `fightVsOpen()`; if one exists, play it in its current order without exposing a camera pull-back. Don't change boss mechanics.

## B. EXIT

1. Play the **last enemy's final blow in slow motion with the hit-stop**, as in v2/v3. Trigger the exit only when that blow ends the whole fight. Do not exit on a non-final enemy, and do not exit between waves (`waveLeft()`).
2. **Start the cut ON the first frame where the enemy's body hits the floor.** In v3, frame 154 still shows the enemy upright and motion-blurred, before landing, and frame 155 is the first frame with the body on the floor. Do not hold a KO beat, and do not wait for the thud to finish.
3. Blur out over 367 ms (11 frames), centered on **the fallen enemy's body**. Relative zoom `1 + 0.22 × u^1.7`; radial blur `0.46 × (1-(1-min(1,u/0.65))^1.25)`. Use a frozen snapshot of the landing frame here too.
4. Crossfade to the map over 3 frames (100 ms), `u = i / 4` for `i = 1…3`, smoothstep map weights 0.156, 0.500, 0.844; the next frame is the full map. The map starts at **1.28×** with a light blur of 2.6 px.
5. The map is centered on the **midpoint between Ryo and the lying last enemy**. Clamp near room edges so no empty border appears. Then clear the blur quickly: 2.2 px, 1.1 px, 0.3 px over 3 frames, fully clear on the next frame.
6. Optional small dust puff on the floor under the lying enemy as the map appears, lasting only a fraction of a second. The v3 dust is very simple and sits slightly below the body; place the game version directly beneath the body or behind it. Don't copy an oversized effect.
7. Remove all transition overlays after use.

**Sound — approved by Ernest:**

- The floor thud **starts on the floor-impact frame** and continues across the cut into the map. Do not delay the cut until the sound ends. Do not stop or restart the thud when the battle screen closes.
- The battle music rings out and **crossfades into the map music instead of stopping**. Keep the battle track audible from the final blow through the exchange, and bring in the map music with an overlap. In v3 the music caption is shown during the drift, but the battle music must not stop before then. No exact crossfade duration was specified; use a smooth overlap and show it to Ernest in the proof video.
- These existing calls currently stop or replace the battle music: `finishSlow()` calls `AU.music(null)` at 18700 and schedules `cuMusic(false)` 500 ms later on the same line; it ducks music to 0 in `finIn()` at 18644; `endMatch()` 17749 and `vmus()` 18275 start victory music. Change these only for wins. Also cancel or gate the delayed `cuMusic(false)` call for the new win path, so it cannot replace the crossfade afterwards.
- Victory music: settled Jan 1. No victory music after regular fights; sub-bosses and bosses get a short victory sting only (section J.2). Mizuno is excluded for Update 1 (section J.3).

### Exit hooks

| Code | Current behavior | Change |
|---|---|---|
| `koPhase()` 17521 → `finishBlow()` 18205 → `finishSlow()` 18155, overridden by FFF_SM at 18688 | Runs the final KO. `impactPhase()` 18670 and `finIn()` 18639 start the final slow motion. | Keep slow motion and hit-stop. End the sequence at floor impact for wins. |
| `land(why)` and `showP()` inside FFF_SM `finishSlow()`, 18709–18727 | `showP(0)` displays the down pose and plays `AU.play('kick', {gain:0.55, rate:0.7})`; `land('down')` emits `sm:land:down`. A pre-existing down pose calls `land('pre')`. Landing currently plays no second thud for `why === 'down'`. | Hook the exit to the **first visible floor impact**, once. For a normal down pose that is `showP()` with `seq[i] === 'down'`. Keep one thud only; don't add a duplicate. For `PRE`, treat the actual floor contact of that special as the impact, and don't wait through the old delay. For a boss sequence that kneels first and then goes down, cut on the actual floor impact. |
| 18718–18724 | `SM.lastWords()` selects the enemy line; at `LAND_MS + 320` the battle caption `smCapE` appears and emits `sm:cap:enemy:<id>`. Then it waits about 1.9 s or longer. | Still select the lines and the voice decision at landing, but **do not show the defeat line in battle** and do not wait. Suppress this battle caption for the new win flow. |
| `koPose()` 18072, `paintedKo()` 17930, `FFF_SM.downNow()` 18576 | Battle KO poses. Painted hurt faces are allowed here in the card battle only. | Use the resulting `.kopose` element to find the center of the fallen body. |
| `endMatch()` 17734 → `victory(b, res)` 18238 | Settles rewards and starts the victory cinematic. | On landing, run the existing win settlement exactly once, then return to the map under the blur. Do not show the old victory screens in between. Preserve existing early branches for tutorials, Gōki phase changes, and waves unless they are part of a normal win; see notes below. |
| `backToMap()` 18364 → world `back(win, st)` 30562 → `enter(true)` 35160 | Restores the map. `enter()` clears `#wv` zoom, resets the camera, and starts map music (35168–35170). `back()` clears bubbles and, in its win path, calls `encCamRestore()`. | Apply the 1.28× close camera **after** these resets and before the map becomes visible. Replace the music call with the crossfade for this win path. Keep the world input blocked (`W.busy`) until the results fade finishes, then restore normal input. |
| `window.AUDIO.play` / `window.AUDIO.music`; `music()` 9583, `startTrack()` 9147; `cuMusic()` 17064; `wMus()` 35127; `wTrack()` | Current music switching can stop the old track. `opt.slow` is a fade-out followed by a fade-in. | Use a real overlap. Preload the map track (`window.AUDIO.preloadMusic(wTrack())`) so the crossfade doesn't leave silence. Note that 9591 stops the old track if the new one isn't decoded. Restore the ducked music level without stopping the track. |

Existing special branches in `endMatch()` (tutorial at 17739; Gōki phase/loop branches at 17764–17768) currently bypass the normal victory screen. Leave those special branches unchanged unless Ernest asks to include them, and list any branch you left unchanged in the PR. Do not let an old victory card reappear through a fallback.

## C. EXCHANGE ON THE MAP

### Lying enemy

- **Only the LAST enemy stays on the map lying down.** All other enemies disappear as they do today. Record the identity of the enemy felled by the fight-ending blow; don't just pick the first member of the group.
- Show this lying enemy in **both** the voiced and the silent branch.
- Use the **plain overworld lying art**, `world/<id>_lie.webp` (for example `world/bully1_lie.webp`). The painted extremely hurt face is for **card-battle knockdowns only**. Enforced by `tools/scene_check/bully_lie_split_check.py`.
- Create it with `lieEl(id, x, y, k, flip, fr)` 29515, frame 1 for flat on the floor, and append it to the world `layer`. Match the enemy's visible look where the existing code maps a look through `s.gv` (for example 91985). Do **not** use `ambDown()`'s fallback at 29522, which falls back to `_down` art. If a character has no plain lying art, ask Ernest; don't substitute the battle hurt face.
- Save the overworld enemies' positions and ids before `dgAfter(win, st)` 36842, `libBack()` 38105, or `clearFoes()` 29715 removes them. `back()` calls these before restoring the map. Place the lying enemy at that last enemy's overworld position, safely on the floor, without moving Ryo or Aoi for a scripted scene.
- Avoid duplicate bodies: `c2FoesDown()` 42969 and some other return paths already create lying enemies. On the new win path, reconcile those with the single last enemy.
- Add the **GG-451 ground shadow** under this lying enemy.
- The lying body must remain through the exchange, the drift, and the results. No removal time after results was specified. Clean it up when the player leaves the room or starts another fight at the latest, and show Ernest the behavior in the proof video rather than adding a new persistent-corpse system.
- Respect the dead-character rule in `docs/PEOPLE_STANDARD.md`: a character who has died must not reappear alive.

### Speech bubbles and voices

1. Hold the close shot at 1.28× for the whole exchange.
2. **First:** speech bubble over the lying enemy, showing and voicing the enemy defeat line.
3. **Then:** when that clip ends, remove the enemy bubble. `triggerDefeatExchange()` currently passes a 180 ms gap between the two clips to `playSequence()`; keep that existing timing unless Ernest asks otherwise. Then show the bubble over **the hero who landed the winning blow** (Ryo or Aoi), showing and voicing the matching comeback. For a double finish, play the existing doubles line instead (see below).
4. Use the game's existing overworld bubble style. Reuse `.wsay.n13say` as created by `say()` at 62354: a point anchor div containing a `<span>`. CSS is at 1048–1053, 2001, and 2976–2978; the outlined bubble with a tail is `#wtags .wtag.talk span.tb` at 1937–1940. Keep bubbles white with dark text, inside the 390 px screen, with the tail pointing at the speaker.
5. **Hold each bubble for the length of its own voice clip.** Drive changes from the audio start and `onended`, not from a fixed timer. The 1.5 s per bubble in v3 is only a placeholder. Some existing clips are much longer (for example `bully1_defeat_01` is 6.343 s). Change only the timing of these new bubbles: base `.wsay` fades out after 2.2 s. Don't use the overworld-bark volume for these lines.
6. Bubble text must be the **exact text of the clip being played**. Clip transcripts are in `voice_pack/battle_v2/manifest.json` (`clips[].id`, `text`, `source`). Regular sources are `SM.LW` (18733) and `KOQ` via `SM.reply()` 18867 / `SM.pickReply()` 18875. Don't change any wording.
7. **70% silent branch:** no enemy bubble, no hero bubble, no win voice. Hold the close shot for about **0.4 s** (12 frames), then start the drift.

### Use the existing single win-voice system

- Module `BATTLE-VOICE`, 134457–135403, exported as `window.FFF_BATTLE_VOICE` at 135374.
- Regular enemies: **30%**, with a **120 s cross-battle cooldown** (`EXCHANGE_CHANCE`, `EXCHANGE_CD = 120000`, `V.exLastAt`). During cooldown, use the silent branch.
- Sub-bosses and bosses: **100%**.
- Pairing: choose the enemy line, take its **kind**, and choose the hero reply by **kind + grade**: `HERO_REPLY[hero][kind][grade]`, falling back to B as today. Sub-bosses use `SUBBOSS_DEFEAT` / `SUBBOSS_REPLY`; Gōki uses `BOSS_DEFEAT`. Keep the existing Gōki finale duo-line exception unless Ernest says otherwise, and show it in testing.
- Functions: `planRegularKo()` 134804, `ownsKoCaption()` 134817, `triggerDefeatExchange()` 135042, `playSequence()` 134860, `playRaw()` 134830, `onEvent()` 135170.
- `SM.lastWords()` 18880 selects the enemy's text and kind into `SM.lastKo`; `SM.pickReply(grade, me)` 18875 returns the matching text reply.
- Today `onEvent()` handles `sm:cap:enemy:<id>` at 135206 and calls `triggerDefeatExchange()`. Move that trigger: decide once at floor impact, preload both clips during the blur-out, and play them when the map close shot is clear.
- Roll **once per win**. Reuse the planned decision; don't reroll on the map.
- Keep the existing rule that a paired exchange never plays only one half. If clips fail to load or audio is muted, finish into the drift rather than leaving the player stuck. Use the silent 0.4 s hold for that fallback.
- **Voice stopping:** `onEvent()` stops voices on `match:end`, `story:back`, and `vc:leave` (135272–135273). `back()` removes existing `.wsay` bubbles at 30562. Schedule the new sequence after those steps, or exempt this specific deferred exchange from those stops. Still stop it if the player actually quits or leaves.
- **Double-finish override:** a winning double signature move always plays the existing doubles line; see "Doubles voice" below.
- No second voice system. Do not restore the removed 40% random victory-line system. Do not also play a victory-pose line for the same exchange.
- Volume: keep the existing battle voice level. `playRaw()` uses `BUSES.battle_callout = 0.58` × `sfxVol()` × `V.vol`, through the battle bus to `window.AUDIO.st.vox`. Don't switch these lines to `overworld_bark` (0.65).
- **All sound goes through `window.AUDIO`**: voices, floor thud, music. No separate `new Audio()` or independent AudioContext.

### Overworld victory poses

This resolves the earlier pose conflict. The cut still happens on the floor-impact frame; the hero poses now happen on the **overworld sprites**.

- After **every win**, **both Ryo and Aoi** play their own pose for that grade, **wherever they stand on the map**. Each is a **3–4 frame animation into a held pose**. Do not move either character to a new spot for a scripted scene.
- Voiced branch: start the pose animation when the map close shot is clear, and hold the pose while the hero speaks.
- Silent 70% branch: they snap into the pose during the short 0.4 s beat.
- **Whoever landed the winning blow speaks the comeback.** Record that hero at the actual fight-ending action: for a normal move, `b.s[0].ch` / `chId` around 17406 and 17429; for a double, the first entry in `fx.blows` that brings the final enemy to 0 HP. Pass that recorded hero to `triggerDefeatExchange(enemyId, heroId, rank, opt)` and `SM.pickReply(grade, me)`. Do not choose the speaker from the current overworld leader (`storyLead()` 134771). If the fight ends through another path (for example a delayed effect), use the hero who caused that final damage.
- Locate the actual characters among `W.ryo` and `W.aoi` using `spWho()` 26932 / `actorSp()` 26937, which account for switching fighters.
- Restore normal overworld sprites when the win sequence ends and the player regains control, at the latest on leaving the room.

| Grade | Ryo | Aoi |
|---|---|---|
| S | Half-turn, hands in pockets | Turns away and flicks her hair |
| A | Small, controlled point down, head level | Brushes off her sleeve, glancing down |
| B | Shakes out his fist, rolls his shoulder | Exhales and lowers her guard |
| C | Wipes his mouth, then his hand drops, winded | Steadies herself, hand on her side |

**Doubles pose** — replaces both solo poses **only** when the winning blow was a **double signature move**:

| Grade | Doubles pose |
|---|---|
| S | Ryo and Aoi close together, back to back with shoulders touching, looking away |
| A | Ryo and Aoi side by side, shoulder to shoulder: Ryo has his hands in his pockets, Aoi has her arms crossed, both glancing down at the enemy. NO pointing. |
| B and C | Ryo and Aoi give a side glance at each other |

Both heroes stay cool and restrained in every pose; never make them cheerful. Ryo's A head stays level, without an exaggerated tilt. Aoi's B frames must clearly show her exhaling and lowering her guard, rather than looking like a regular sprite.

The revised doubles sheet shows the two heroes close together for S and A. Include a 390×844 preview showing how that temporary pairing looks, and restore their previous positions afterwards. Do not move characters in scripted scenes. Show any proposed temporary movement to Ernest together with the frames before wiring it in.

The concept sheet [victory_poses_concept_v2.png](victory_poses_concept_v2.png) is **a guide only**. Bot 2 draws the real frames in the **existing overworld sprite style and size**, matching the current character model. **Ernest must approve those frames before they are wired into the game.** Do not use the archived old victory card pictures.

#### Double signature moves: existing code

- `dblMove(b)` 7874, called by the UI through `doDouble()` 17334. `dblReady(b)` 7873: partner on the bench and both fighters at full Spirit.
- Three double moves (`DBL_NAME` 7871), locked to the Bond path:
  - Fierce → **Burn the Line** (`bl`): Aoi, then Ryo.
  - Strategic → **Final Bell** (`fb`): Aoi, then Ryo.
  - Balanced → **Spring Tide** (`st`): Ryo, then Aoi.
- Each move applies both fighters' signatures (`fx.blows`, one entry per blow) and sets **`b.usedDbl = 1`** at 7881. That flag stays set for the rest of the match. The old victory card used `duoWin = !gkFin && vpPlayCh() >= 2 && b.usedDbl` (18248), so an earlier double followed by a later solo finishing blow, from Chapter 2 onward, also showed the duo picture.
- **Ernest approved this stricter new rule, which applies in every chapter:** record the double finish at the moment the fight ends, only if **that final action** was `dblMove()` (`fx.dbl`, `fx.card.t === 'dbl'`) and ended the whole fight. If a double was used earlier and a later move ended the fight, use the solo poses and the normal voice rules. Do not use `b.usedDbl` alone. Sync Break and solo signature moves are not double signature moves.

#### Doubles voice: always, using the existing logic

- If the winning blow is a double signature move, the doubles pose **and** its signature line **always play**, including against regular enemies. This overrides the 30% roll and the 120 s cooldown.
- Otherwise, regular enemies use the normal **30%** exchange (70% silent), with solo poses. Sub-bosses and bosses remain 100%.
- Reuse the existing duo voice logic; **do not create a second system**. In `gg/victory-voice-one`, `onEvent()` handles:
  - `vc:pose:*` 135228–135247: if the old pose text contains one of the three `VDUO` pairs, it calls `playDuo(di)`.
  - `vc:pose:duo:(fierce|strategic|balanced)` 135223–135227: Gōki finale, calls `playDuo(path)`.
  - `playDuo()` 135103 is exported as `window.FFF_BATTLE_VOICE.playDuo` 135374. It reads `DUO` 134508 and uses `playSequence()`, with Ryo first, then Aoi, 140 ms apart.
- The old victory card will no longer exist, so move this same selection and `playDuo()` call into the map sequence without reading `#vPose`. Choose the line as before (`vpDuoLines()` 17830 / `fff_duo_line` memory in `vpChoose()`), and show each hero's bubble over that hero while their clip plays.
- Make the decision once per win, before `planRegularKo()` / `triggerDefeatExchange()` roll. Do not also play a solo comeback on top of the doubles line. Keep any enemy defeat line from overlapping the doubles line.
- This doubles-line override does not add another random system; it remains part of the single win-voice system.

| Index passed to `playDuo()` | Ryo | Aoi | Clips under `voice_pack/battle_v2/duo/` |
|---|---|---|---|
| 0 | Two of us? Yeah, that wasn’t fair. | It never is. | `ryo/duo_trash_01_ryo.mp3`, `aoi/duo_trash_01_aoi.mp3` |
| 1 | Same time next week? | Only if they get better. | `ryo/duo_trash_02_ryo.mp3`, `aoi/duo_trash_02_aoi.mp3` |
| 2 | You’re next. | He means it. | `ryo/duo_trash_03_ryo.mp3`, `aoi/duo_trash_03_aoi.mp3` |
| `fierce` | We finally clicked. Something had to break. | — | `ryo/duo_gouki_fierce_ryo.mp3` |
| `strategic` | No signal needed. We already knew. | — | `ryo/duo_gouki_strategic_ryo.mp3` |
| `balanced` | We gave him a chance. He should’ve taken it. | — | `ryo/duo_gouki_balanced_ryo.mp3` |

Current behavior differs slightly from the new rule: duo lines today are selected when the old victory card opens, based on any double used during the fight (Chapter 2+), and the KO exchange can also fire independently. Gate the migrated duo line on the final blow and play only one win exchange.

#### Scripted fights with a double finish

- **Chapter 1 Gōki finale — the scripted double finish.** `gkFight()` 32085: phase 1 → item-revival loop (`gkLoop`) → Bond awakening `gkFinaleBond()` 33276 → final fight with `ctx = { gkPhase: 2, gkFin: 1, ... }` (33285; resume at 32090). `startMatch()` lowers his HP and says "Finish him together: Shared Double is ready." (12536). Doubles are locked during Gōki's phase 1 and loop until this Bond moment (`benchOf()` 30112). NG+ repeats the same finale (32087). When this final fight ends with the double, play the doubles pose and the existing Gōki line from `GK_CAP` 44549 (`duo_gouki_*`), as the current code does for `gkFinNow()` 134798. Currently that Gōki line replaces the hero reply; preserve it without adding a second line.
- Gōki phase 1 and the revival loop are **not** final wins. Do not play victory poses there.
- **Other fights where a double can finish, but is not scripted as the required ending:** once doubles unlock (`dblUnlocked()` 30109), regular and story fights with a partner on the bench, boss rematches, Chapter 2 fights, and NG+ can end with a double if the player uses one. Genji's Chapter 2 lessons (`ctx.c2lesson`) also allow doubles through `benchOf()` 30111. Most spars have no bench (`matspar`, and `c2spar` except `c2lesson === 'assist'`).
- I found no other scripted fight that requires or forces a double as its final blow. The Bond minigame `DUO_SYNC` (90380) shows a Burn the Line cut-in but is not a card-battle double finish.
- Apply the same final-blow test to every scripted fight, including scripted paths that currently bypass the normal victory screen. Keep the existing scripted scene and its character positions; play the doubles pose before handing over to the following story scene.

## D. DRIFT AND RESULTS — maximum-effect layout, APPROVED

**Ernest approved the maximum-effect layout in `results_max.png` on Dec 31, 2026.** It replaces the v3 results. Build this layout and the effects timeline below.

### Camera drift

- After the last line ends, drift from 1.28× out to the normal overworld camera (1×) over **1000 ms**, with ease-out: `z = 1.28 - 0.28 × (1-(1-u)^2.6)`.
- No sudden snap. Clear the temporary camera transform at the end and return to the normal camera through `camera()` 27074 / `#wv`.

### Approved layout: exact measurements

All values are **CSS pixels at 390 px width** (reference screen 390×844). The mockup PNG is rendered at 2×, so divide its pixel coordinates by 2. On other portrait widths, scale the whole results group by `viewport width / 390`.

**No box, panel, card, or backing rectangle.** No trash-talk text. **Do not show the "BATTLE RESULTS" label.** Display only the grade stamp, Yen, and Spirit Essence.

#### Position relative to Ryo

In the reference frame at the normal 1× camera, Ryo stands at **x = 197**: the top of his head is **y ≈ 431**, and his feet are **y ≈ 489**.

| Element | Reference position | Relative to Ryo |
|---|---|---|
| Whole stamp group | x ≈ 70–335, y ≈ 91–338 (about 265 × 247 px, including slashes) | Rotation pivot (197, 226): directly above Ryo, **205 px above the top of his head** |
| Grade letter A | x ≈ 140–240, y ≈ 113–271 including outline; its lower part sits behind the brush banner | Centered on x = 197 |
| Brush banner | Center (206, 280); after tilt, x ≈ 74–335, y ≈ 239–337 | Center is **9 px right** of Ryo and **151 px above his head** |
| Rewards | Left edge x ≈ 107; text starts x = 151; baselines y = 352 and y = 396 | Second line ends at y ≈ 404, about **27 px** above Ryo's head |

- Center the stamp horizontally on **Ryo**, using his screen x at the end of the drift. Clamp the group to stay at least **8 px** inside the screen edges.
- Put the stamp pivot **205 scaled px above the top of Ryo's head** at the end of the drift, and keep the group below the top HUD. On the reference 390×844 screen this gives the coordinates above. Never put the stamp in the upper-right corner as in v3.
- Determine the group's screen position when the results begin. Keep it fixed on the screen while the map drifts behind it.

#### Grade letter, word, and tilt

- **Tilt: 9° counterclockwise**, rising from left to right: CSS `transform: rotate(-9deg)`. Put the rear slash, letter, brush banner, and word in one container and rotate that container around the pivot, so they read and move as one stamp.
- **Letter:** **Metal Mania**, weight 400, **158 px**. The A glyph is about **94 × 140 px** before rotation. The letter also slants so its top leans right: inner transform `skewX(-10.2deg)`.
- **Word:** **Racing Sans One**, weight 400, **44 px**, twice the old 22 px. ACE is about **81 × 29 px**. Center the word on the brush banner. Word fill, top to bottom: `linear-gradient(180deg, #FFFFFA 0%, #FFF9E7 55%, #FFEBCC 100%)`.
- Existing grade words, read from `GRADE.ranks` 8373 via `ST.story.grade.k` and `.w`. Do not use the proposed alternative words (INFERNO, RUTHLESS, ROWDY, SCRAPPY).
- **Fonts in the game:** Racing Sans One is already embedded in `index.html`, and Barlow Condensed ExtraBold Italic exists at `chase/ui/barlow-cond-ExtraBoldItalic.woff2`. Metal Mania is not currently embedded. Copies of all three mockup fonts are in `fonts/` in this handoff folder. Preload the three fonts before the results begin so the stamp never flashes in a fallback font.

| Grade | Word | Word width at 44 px | Brush banner main size |
|---|---|---|---|
| S | SAVAGE | 154 × 29 px | 218 × 52 px |
| A | ACE | 81 × 29 px | 218 × 52 px |
| B | BRAWLER | 193 × 28 px | 255 × 52 px |
| C | CLOSE CALL | 231 × 29 px | 293 × 52 px |

#### Brush banner and rear slash

- The brush banner sits **in front of the bottom of the letter** and **behind the word**. Its center is 55 px below the stamp pivot and, before rotation, directly under the letter.
- Banner width = `max(218 px, word width + 62 px)`; height **52 px**. Draw it as an SVG or a prerendered transparent canvas: ragged dry-brush edges, tapered ends, and 9 thin bristle strokes extending up to about 29 px past the ends. It is a brush stroke, **not** a rectangular box.
- Banner outline: **2 px #140B0C** at 96% opacity. Shadow: offset **(2, 4) px**, black at 85%, Gaussian radius 3 px.
- Rear slash behind the letter: a jagged diagonal stroke in the grade's brush color, with a 2 px #110A0C outline. Before rotation, it runs from about (133 px left, 29 px below) to (139 px right, 120 px above) relative to the pivot. Draw it with roughly 10–20 px thickness, tapering at both ends.
- Six short impact dashes around the letter, three on each side: about 18–25 px long, grade highlight color, 2.2 px, with a 5 px dark under-stroke.

#### Grade colors

| Grade | Letter fill, top to bottom | Brush main | Brush dark (edges) | Brush light / dashes | Letter glow |
|---|---|---|---|---|---|
| S | #FFFACD 0%, #FFDE69 22%, #FFAA24 45%, #FF5530 50%, #EB231E 75%, #AA0A19 100% | #B1181C 18%; #C61A1F 50% | #730F12 0% and 100% | #FFB131 | #FF4119 |
| A | #FFF6CF 0%, #FFD87F 20%, #FF8F18 46%, #FFBE53 51%, #FF790C 72%, #E64B05 100% | #BE4C08 18%; #D45508 50% | #7B3105 0% and 100% | #FFA32D | #FF700A |
| B | #F0FCFF 0%, #A0DCFF 23%, #419DFF 48%, #7EC7FF 52%, #2875F2 75%, #1641C2 100% | #1853B8 18%; #1A5CCE 50% | #0F3577 0% and 100% | #5BB5FF | #2382FF |
| C | #FFFFFF 0%, #DEDEE0 25%, #A6A8AD 49%, #D3D3D6 53%, #97999F 76%, #707279 100% | #5B5E66 18%; #656972 50% | #3B3D42 0% and 100% | #BEC0C6 | #A0A2AA |

#### Outlines and shadows on text

All outlines are **#110A0C**. Widths below are the visible outline **outside** the glyph. In CSS, `-webkit-text-stroke` is centered on the glyph edge, so use twice the width with `paint-order: stroke fill`, or render the text as SVG with the fill above a doubled stroke.

| Text | Outer outline | Drop shadow | Extra |
|---|---|---|---|
| Grade letter | 3.6 px (use 4 px if rounding) | offset (3, 5) px, black 90%, Gaussian radius 3 px | Solid dark extrusion to about (3, 4) px; grade-colored glow, Gaussian radius 7 px, 72% opacity |
| Grade word | 2.7 px | offset (3, 5) px, black 90%, Gaussian radius 3 px | — |
| Reward lines | 2.6 px | offset (2, 3) px, black 95%, Gaussian radius 2.5 px | — |

#### Dim and vignette

One full-screen transparent layer behind the results text, color **#0C080F**, maximum opacity **25%**. It has two soft parts; at each pixel use the **larger** of the two, not their sum.

1. **Edge vignette:** `nx = abs(x − W/2) / (W/2)`, `ny = abs(y − H/2) / (H/2)`. `edge = max(nx^2.2, ny^3)`. Opacity = `0.25 × clamp((edge − 0.15) / 0.65, 0, 1)`. The center is clear and the edges and corners reach 25%.
2. **Soft ellipse behind the results text:** centered at (195, 270) in the reference, following the results group. Opacity = `0.25 × clamp(1.65 × exp(−0.5 × (((x−cx)/155)^2 + ((y−cy)/135)^2)), 0, 1)`.
3. **Ryo stays fully lit:** mask the dim to 0% over Ryo, centered on his body (reference (197, 460)), with horizontal radius scale 27 px and vertical radius scale 52 px: `mask = clamp(1.8 × exp(−0.5 × ((dx/27)^2 + (dy/52)^2)), 0, 1)`, then multiply the dim by `(1 − mask)`. Follow Ryo's actual position.
4. The top HUD is not dimmed: opacity is 0 above y = 100 and returns to normal by y = 112.

A CSS approximation is acceptable if it looks the same: one static radial/edge gradient layer with a soft mask around Ryo. Animate only its opacity.

#### Reward lines

- **Yen first, Spirit Essence second.** Both lines are horizontal (not tilted), **left-aligned**, under the left half of the word banner.
- Left edge of the icon column: **x ≈ 107** (89 px left of the stamp's center). Both icons are centered on **x = 124**.
- Both text lines start at **x = 151**, about 10 px after the icons. Use one flex row per line with vertically centered icon and text.
- Text: **Barlow Condensed ExtraBold Italic, weight 800, 29 px**, white-space nowrap. Yen baseline y = 352; Spirit Essence baseline y = 396 (**44 px** between rows). Icon centers y = 343 and y = 387.
- Colors: Yen amount **#FFDA77**, label "Yen" **#FFF8E6**; Essence amount **#E4CCFF**, label "Spirit Essence" **#FFF8F2**. Format: `+120 Yen`, `+3 Spirit Essence`. Use actual reward values.
- **Yen icon:** 34 × 34 px gold circle, fill **#FFB12A**, outer **3 px #110A0C** outline; inner circle 27 px, fill **#FFDE70**, 1.3 px border **#914B0C**; **¥** in DejaVu Sans Bold 21 px, **#4A230A**.
- **Spirit Essence icon:** four-point star, outer dark shape about **36 × 40 px**, inner star **29 × 33 px**, fill **#DEC2FF** with a white upper-left facet and **#AD77F5** lower-right facet. Purple glow **#AE6FFF**, 55%, Gaussian radius 5 px. The existing Essence SVG at 18946 can be reused in this size.
- Both icons have a drop shadow offset (2, 3) px, black 95%, Gaussian radius 2.5 px.

The faint dotted trails in the mockup only indicate the later flight; **do not draw static trails**. The **S, B, and C row** below the mockup phone screen is a preview legend and is not part of the game UI.

**Level-ups are not part of this layout.** They keep their own separate card (`#wlvc`, 45575–45665). Do not add level-up text, XP, or a level-up panel to these results.

- **Icons:** Yen is a **34 px** diameter gold coin centered at (124, 343): outer fill #FFB12A, 3 px #110A0C border, inner ring radius 13.5 px in #FFDE70 with a 1.3 px #914B0C border, and a dark brown #4A230A **¥**. Spirit Essence is a **36 × 40 px** four-point star centered at (124, 387): dark outer shape #110A0C, inner fill #DEC2FF, upper-left facets #FFFFFF, lower-right facets #AD77F3, and a purple glow #AE6FFF at 55% opacity (Gaussian radius 5 px). Both icons have a drop shadow offset (2, 3) px, black at 95%, Gaussian radius 2.5 px.
- The faint trails in the mockup only indicate where the rewards will fly. The **S, B, and C row** below the mockup phone screen is a preview legend. Do not render the static trails or the preview row in the game.
- **Level-ups are not part of this layout.** They keep their own separate card (`#wlvc`, 45575–45665). Do not add level-up text, XP, or a level-up panel to these results.
- Grade, rewards, and their flight are part of the scene-leak rule: clear them on room change.

**Reward flight targets — confirmed by Ernest on Dec 31, 2026:**
- **Yen flies into the Yen counter** (`#witems .h3yw`) in the HUD **under Ryo's portrait, top left**.
- **Spirit Essence flies into the Spirit Essence counter** (`#witems .h3e .es`) in the same HUD **under Ryo's portrait, top left**.

### EFFECTS TIMELINE

This is the master timing for the build. If an older description in the v3 reference table differs, follow this section.

**Values marked † are implementation defaults** for durations and intensities Ernest did not specify numerically. Use them, and show them in the proof videos. The other timings come from v3 or the existing code.

- Use elapsed milliseconds (`performance.now()`), never frame counts. The only frame-based effect is the entry flash: first 3 rendered frames.
- `u` = elapsed / duration, clamped to 0–1. `easeIn(u,p) = u^p`. `easeOut(u,p) = 1 − (1−u)^p`. `smooth(u) = u²(3−2u)`.
- Pixel amounts are for 390 px width. All sound goes through `window.AUDIO`.

#### Entry — time 0 = first frame of the impact freeze

| Time (ms) | Effect |
|---|---|
| Before 0 | Existing ambush contact slow motion. Keep the camera pushing in; remove any ease-back. Capture one frozen snapshot at the tightest point. |
| 0–200 | **Impact freeze**, 200 ms, on the frozen snapshot. |
| First 3 rendered frames of the freeze | **White flash:** full overlay white at 38%, 28%, 18%. No flash on the remaining freeze frames. |
| 0–200 | **RGB split** at the impact point: at 30 fps, red and blue shift in opposite horizontal directions by 3, 3, 2 px during the first three frames, then 1 px. Full strength at the impact, fading to 25% at 280 px away. |
| 200–800 | **Push-in + radial blur**, 600 ms. Zoom `1 + 0.42 × u^2.4`, ending at 1.42× the frozen frame. Radial blur `0.55 × easeOut(min(1, u/0.72), 1.4)`. Both centered on the impact point. |
| 800–933 | **Swap to card battle**, 133 ms crossfade at peak blur. Old snapshot continues 1.42× → 1.444×. Battle appears at 1.07× with radial blur 0.28 and 6 px blur. Battle opacity uses smoothstep weights 0.104, 0.352, 0.648, 0.896 at 30 fps. |
| 933–1300 | **Battle settle**, 367 ms. Battle `1.07 − 0.07 × easeOut(u, 2.4)` → 1.0×. Radial blur `0.28 × (1−smooth(u))`; Gaussian blur `6 × (1−smooth(u))` px. |
| 1300 | Remove entry overlay and transforms. Normal card input. |

#### Exit and exchange — time 0 = floor impact

Before time 0, the existing final-blow slow motion and hit-stop play normally. Do not cut before the floor impact.

| Time from floor impact (ms) | Effect |
|---|---|
| 0 | **Floor impact.** First frame of the enemy on the floor. Play the existing floor thud once: `AU.play('kick', {gain:0.55, rate:0.7})` from `showP()`, or the existing alternate thud in `land()` for the other landing cases. Capture the frozen landing frame. Settle the win once. Decide the voice branch once. |
| 0 onward | **Thud bridge:** the same thud continues playing across the cut into the map until it ends naturally. Do not stop, restart, or wait for it. Battle music does not stop. |
| 0–367 | **Blur-out**, 367 ms, centered on the fallen enemy's body. Zoom `1 + 0.22 × u^1.7` → 1.22×. Radial blur `0.46 × easeOut(min(1, u/0.65), 1.25)`. Under the overlay, restore the map at 1.28× and preload voices. |
| 367–467 | **Crossfade to map**, 100 ms. Map at **1.28×**, centered between Ryo and the lying last enemy, with 2.6 px blur. Map opacity uses smoothstep 0.156, 0.500, 0.844 at 30 fps. |
| 467–600 | Map stays at 1.28×. Blur clears through 2.2, 1.1, and 0.3 px (33 ms each), fully clear by 600 ms. Optional small dust puff under the lying enemy for these 133 ms. |
| 600 | Map close shot fully clear. **Both Ryo and Aoi start their poses**, where they stand. |

| Branch | Time from floor impact (ms) | Effect |
|---|---|---|
| **Voiced 30%** (also sub-bosses/bosses, 100%) | 600–900 † | Ryo and Aoi play their own 3–4 frame solo pose animations at the same time: 75 ms per frame for 4 frames, or 100 ms per frame for 3 frames. Both then hold. |
| Voiced | 600 → 600 + E | Enemy defeat bubble over the lying enemy, with its voice. **E** = actual duration of that enemy clip. |
| Voiced | 600 + E → 780 + E | Remove enemy bubble. Existing 180 ms gap. |
| Voiced | 780 + E → 780 + E + H | Comeback bubble over the hero who landed the winning blow, with that hero's voice. **H** = actual duration of that clip. Both heroes keep holding their poses. |
| Voiced | **D = 780 + E + H** | Last bubble closes. Drift begins. Example from v3 with placeholder 1500 ms clips: enemy 600–2100, Ryo 2100–3600, drift at 3600; the game adds the existing 180 ms gap and uses real clip lengths. |
| **Silent 70%** (also during the 120 s cooldown) | 600–600 + pose time | Both Ryo and Aoi quickly snap into their solo poses during the short beat: use 50 ms per frame † (150–200 ms total), then hold. |
| Silent 70% | 600–1000 | Hold the 1.28× close shot for **400 ms**. No bubbles and no win voice. |
| Silent 70% | **D = 1000** | Drift begins. |
| **Double finish**, every chapter, every enemy grade | 600–900 † | Ryo and Aoi play the **doubles pose** for the grade (3–4 frames into a hold), overriding solo poses. |
| Double finish | 600 → 600 + R | Ryo's existing doubles line and bubble, through `playDuo()`. **R** = duration. Always plays; ignore the 30% roll and cooldown. |
| Double finish | 600 + R → 740 + R | Existing 140 ms gap between the two duo clips. |
| Double finish | 740 + R → 740 + R + A | Aoi's existing doubles reply and bubble. **A** = duration. |
| Double finish | **D = 740 + R + A** | Drift begins. |
| Double finish, **Gōki finale** | 600 → 600 + R; **D = 600 + R** | Same doubles pose. Play the existing single Gōki line `duo_gouki_*`, then drift when it ends. |
| Friendly spar, voiced 30% | 600 → 600 + H; **D = 600 + H** | Both heroes pose. Only the hero quip plays, over that hero. |
| Friendly spar, silent | 600–1000; **D = 1000** | Same as silent 70%. |

Drive every bubble from the actual audio start and end callbacks; the expressions above assume audio starts immediately. If a clip starts a few milliseconds late, keep its bubble synchronized with it. Preload clips during 0–600 ms.

#### Results — time relative to drift start D

| Time | Effect |
|---|---|
| D + 0–1000 | **Camera drift** from 1.28× to 1.0×, ease-out power 2.6. Both heroes remain in their poses. |
| D + 0–1000 † | **Music crossfade:** begin overlapping the battle music with the map music as the drift starts, and finish on map music only. Battle music must remain audible from the final blow until this overlap begins. Victory music: see section J.2 (short sting only for sub-bosses and bosses, except Mizuno in Update 1). |
| D + 0–200 † | Soft **25% dim/vignette fades in**, linear. Ryo remains fully lit. |
| D + 0–130 † | **Grade letter slams in:** starts at the oversized scale for its grade and snaps to 1.0× with `scale = start + (1 − start) × u^3` (ease-in, accelerating). The rear slash and impact dashes appear at D + 130 ms. |
| D + 130 | **Slam impact:** flash and shake begin, per the grade table below. |
| D + 130–230 † | Letter rebounds: 1.0 → 0.94 → 1.0, smooth, keeping the −9° tilt. |
| D + 230–530 † | **Word brushes in**, 300 ms. The brush banner wipes from left to right along its tilted axis over D + 230–430 ms, with `easeOut(u, 2)`. The word follows over D + 280–530 ms with the same directional wipe, `easeOut(u, 2)`. Use `clip-path: inset(0 X% 0 0)` on inner elements before rotation, including enough padding for outlines and brush ends. Hide both until D + 230 ms. |
| D + 530–1230 † | **Yen and Spirit Essence count up together from 0**, 700 ms, both visible throughout. `value = round(final × (1 − (1−u)^2))`. At the end, set the exact final values. If a reward is 0, show 0. |
| D + 1230–1410 † | **Reward pop**, 180 ms, both reward lines: scale 1.0 → 1.18 at 70 ms → 1.0 at 180 ms, `easeOut(u, 2)`. Transform origin at the left center of each line. |
| **F = D + 1410** | **Both counts finished.** Start the existing `FFF_HUD362.powder()` flight **once**, for both currencies at the same moment. |
| F onward | **Yen:** gold particles (#FFB12A, #FFDE70) fly from the Yen results icon to the **Yen counter (#witems .h3yw)** in the HUD directly under Ryo's portrait, top left. **Spirit Essence:** purple/white particles fly from the Spirit Essence results icon to the **Spirit Essence counter (#witems .h3e .es)** in the same HUD capsule under Ryo's portrait. |
| F + 0 | Each particle bursts and rises for 280–480 ms, then curves to its counter over 420–620 ms, using `ease = k^2.1` for the flight. Particle start delays are spread over 0–300 ms (amount 1–3), 0–420 ms (4–9), or 0–550 ms (10+). |
| F + first arrivals | **HUD counter bump:** for each currency separately, when 62% of its particles have arrived, update that currency's displayed HUD counter. Yen uses the existing `yenTick()` (360–1100 ms); Spirit Essence uses `setN()` and `light()`, whose `hxLit` glow lasts **1420 ms**. Also play the existing wallet bump `wbump` (548): **600 ms**, peak scale **1.35 at 40%**. Bump once for each currency when it arrives, never once per particle. |
| F + up to 1500 / 1620 / 1750 | Last particles arrive by 1450, 1570, or 1700 ms (amounts 1–3, 4–9, 10+). HUD362 removes each flight canvas 50 ms later, so removal is at most **1500 / 1620 / 1750 ms**. **End of flight = P**, the time both enabled currency flights have removed their canvases. |
| P → P + 300 † | Hold the completed results for 300 ms. |
| P + 300 → P + 600 † | **Results fade**, 300 ms, ease-out: letter, word, brush, rewards, and dim all fade from opacity 1 to 0 together. |
| P + 600 | Remove all results and dim elements. Restore both heroes to their normal overworld sprites. Restore player input. Continue deferred story scenes and the separate level-up card, if any. |

For a friendly spar with no reward, skip the empty flight and its HUD bump, set **P = D + 1410**, and continue to the hold and fade. If only one currency is nonzero, fly only that currency.

#### Grade intensity for the slam †

| Grade | Starting scale | Snap | Flash at impact | Shake |
|---|---|---|---|---|
| S | 2.6× | 130 ms | 40% white, fading over 180 ms | 6 px, 220 ms |
| A | 2.2× | 130 ms | 30% white, fading over 150 ms | 4 px, 180 ms |
| B | 1.8× | 130 ms | 20% white, fading over 120 ms | 3 px, 140 ms |
| C | 1.5× | 130 ms | 10% white, fading over 100 ms | 1.5 px, 100 ms |

- Flash: a separate white overlay at the listed opacity, falling linearly to 0. Keep the top HUD above the flash.
- Shake the map layer and the stamp together; keep the HUD still. Use alternating offsets +A, −A, +0.6A, −0.6A, +0.3A, 0, evenly spaced across the shake duration, with a separate `translate` property or wrapper so the camera zoom is preserved.
- The oversized letter may extend past the screen edges during the 130 ms snap; clip it to the game viewport. Scale around the letter's center.
- Respect the existing reduced-motion setting. When the game disables camera motion, keep the same phase order and durations, omit the shake, and apply the existing reduced-motion behavior to the flash.

#### Example totals

| Branch | Drift starts | Flight starts | End (approximately, using longest flight) |
|---|---|---|---|
| Silent 70% | 1000 ms | 2410 ms | 2410 + 1750 + 600 = **4760 ms** after floor impact |
| Voiced, example E = 1500, H = 1500 | 3780 ms | 5190 ms | **7540 ms** after floor impact |
| Double finish | 740 + R + A ms | D + 1410 ms | D + 1410 ms + flight + 600 ms |

**Slam and count sounds:** approved light sounds; build the `window.AUDIO` hooks now and use silent placeholders until Ernest picks the files (section J.2). Do not reuse the old grade `gong` (18272). If the shared wallet light plays its existing arrival `tick`, leave that existing behavior unchanged unless Ernest says otherwise.

### Implementation notes for the results effects

- **One controller.** Create one win-only controller per fight. Keep the last enemy, the hero who landed the final blow, the grade, whether that final blow was a double signature move, the voice decision, and both reward amounts in it. Phases: floor impact → return to map → exchange or silent hold → drift and results → currency flight → fade → cleanup. Give each run an id. Ignore callbacks from an old run after cleanup or a new fight.
- **One clock.** Use elapsed time from `performance.now()`, independent of battle slow motion. Restore the normal time scale before the map sequence. Drive visuals from `requestAnimationFrame`. Keep phase lengths in one constants object. Audio callbacks start and end the bubbles; the other phases use fixed durations.

- **Layers, bottom to top:** world map and sprites → dim/vignette → results stamp and rewards → short slam flash → particle flight. Keep the top HUD above the dim and the slam flash so it remains readable and fully lit. The existing flight canvas uses z-index 61. Check the live stacking order.
- **Nested wrappers.** Use separate wrappers for position, the whole stamp's −9° tilt, slam scale, and shake. Do not overwrite one transform with another. Compute the final stamp position from Ryo's position at the normal 1× camera (the end of the drift), so the stamp is already in the correct place while the camera drifts.
- **Letter and word rendering.** Preload fonts with `document.fonts.load()`. Prerender the static brush, letter, and word once per grade into transparent canvases or build inline SVGs, matching `results_max.png`. Reuse those images for the rest of that win. If adding Metal Mania to the game, ship it locally with its license; do not load fonts from the network.
- **Count-up display.** Hide both reward lines until D + 530 ms. Show both at 0 when counting starts. Update text only when the displayed integer changes. Use tabular/fixed alignment so the left edges do not move. Keep only the current number visible; do not draw overlapping ghost numbers.
- **Dim.** Create the dim from soft CSS gradients or prerendered canvas layers and animate its opacity. Keep Ryo fully lit throughout the drift with a separate mask that moves with him. Do not run per-pixel JavaScript over the full screen every frame.
- **Camera.** Keep one source of truth for the map zoom. Apply the close camera after `enter(true)` resets it. When the drift ends, remove the temporary transform and leave the normal camera in place. Apply the slam shake through a separate wrapper and remove that offset completely afterwards.
- **Wallet integration.** Extend `powder(n, done)` with an optional third argument, for example `{ from, currency, onRemoved }`. Capture `from` from the center of the corresponding reward icon using `getBoundingClientRect()`. Read the destination from the live HUD elements. Without the optional argument, keep all existing powder behavior.
- **Both currencies start together.** The existing `flush()` has one `busy` flag and would queue the second flight. Let the win controller start two instances of the same extended `powder()`, each with its own tracked canvas, and hold `busy` until both end so unrelated pickups cannot overlap incorrectly. Remove every canvas through the controller.
- **Hold displayed values early.** Set the hold before saving the win rewards, so no `hud()`, `yenSync()`, or `back()` call can update or animate the displayed wallet early. Update `YEN.n` and HUD362's `lastE`/`pend` consistently when releasing the held display, so the next `hud()` does not replay the reward. Preserve any unrelated currency change that happens during the hold.
- **Arrival versus completion.** `done()` fires when 62% of particles arrive. Use it only to update and light the counter. Use a separate removal callback for the end of the flight. If `tgt()` is missing, the existing function calls `done()` immediately; the removal callback must also run in that case.
- **Performance.** All transition and results effects exist only during their own phase. Use `transform`, `opacity`, and `clip-path` where possible. Cap particle canvas DPR at 2 as HUD362 already does. Do not add permanent animation loops. Prebuild or preload pose sprites, fonts, and voice clips before they are needed.
- **Input and NG+ skip.** Keep `W.busy` through the end of the fade. Results layers use `pointer-events: none`. On a new game, taps do not skip. On NG+, a tap through the existing skip handler finishes the whole remaining win sequence once: stop its remaining voices, clean up visuals, show the true saved wallet values, restore normal sprites, ensure map music is playing, and run deferred follow-ups once.
- **Cleanup.** Run the same cleanup on normal completion, NG+ skip, quitting, loading a save, and every room change. Cancel animation frames and timers, remove snapshots, flashes, dim, stamp, rewards, bubbles, dust, and flight canvases, and reset camera offsets and both heroes' sprites. On room change, also remove the temporary lying enemy. Cleanup must never grant rewards again. On a save load, display the loaded save's values.
- **Losses.** Do not create this win controller when the player loses.

### Reward sequence (phasing system)

One controller runs these phases in order, for both the voiced and the silent win branches:

1. **Drift begins.** Start the 1.0 s camera drift.
2. **Grade letter slams in.** The letter appears oversized and snaps down to its final size, with a flash and a small shake. Scale the intensity by grade: **S strongest, then A, then B, then C weakest.** Use the values and timing in the EFFECTS TIMELINE above; show the four grades in testing.
3. **Word brushes in.** The brush slash draws across in the grade color and reveals the grade word, completing the stamp.
4. **Yen and Spirit Essence count up from 0**, then **pop** when they reach their final values. The existing counter `tick()` at 18217 counts from one value to another; pass `snd = false`, because it otherwise plays `tick` sounds. Counting is display only: the actual rewards are settled exactly once as before.
5. **When both counts finish, run the existing fly-to-wallet system** documented below.
6. **Results fade**, including the soft dim, after the flight finishes. Then restore normal input and continue any deferred post-fight scene or separate level-up card.

The old v3 results-rise timing (starting 0.4 s into the drift) is superseded by this sequence. Use the EFFECTS TIMELINE above for every phase.

**Sound:** slam and count sounds are approved; build the hooks with silent placeholders as described in section J.2. Do not carry over the old grade `gong` (18272) as the new slam sound without asking.

If a friendly spar gives no Yen or Spirit Essence, do not launch empty flights or transfer anything; continue through the sequence and keep the spar's reward behavior unchanged.

### Existing fly-to-wallet system

**Confirmed destinations (Ernest, Dec 31, 2026):**
- **Yen flies into the Yen counter in the HUD under Ryo's portrait (top left):** `#witems.hx362 .h3yw`, which contains the `.h3y` ¥ symbol.
- **Spirit Essence flies into the Spirit Essence counter in the HUD under Ryo's portrait (top left):** `#witems.hx362 .h3e`, targeting its star `.es`.
- Never cross the two currencies.

The existing system is the **HUD362** module, 111163–111269, exported as **`window.FFF_HUD362`** at 111267.

- Wallet: `#witems.hx362`, the top-left split capsule. Yen is `.h3yw`; Spirit Essence is `.h3e`, with the star `.es` and number `.hxn`. `cap()` 111222 creates it.
- **`powder(n, done)`** 111233 draws purple spirit powder (`canvas.pw362`) from `src()` 111230 to `tgt()` 111229. `src()` uses Ryo's screen position from `window.FFF_RYOSCR()` 27204, or the screen center as fallback. `tgt()` is the Essence star. Particle counts depend on the amount: 1–3 → 64, 4–9 → 130, 10+ → 96.
- `powder()` calls `done()` when 62% of particles have arrived; the canvas is removed when all particles finish. Wait for the canvas to be removed before fading the results.
- **Current trigger:** the HUD362 wrapper around `hud()` (111265) calls `sync()` 111259. When `SAVE.ess` increases, `sync()` adds the difference to `pend` and calls `flush()` 111252. `flush()` starts `powder()`; its completion updates the counter with `setN()` and `light()` 111227, which plays `tick` at gain 0.35.
- If `blocked()` 111228 is true (battle, `#result.on`, `#smRes`, pause, cards, or world hidden) or another flight is busy, `flush()` retries every **400 ms**. So today the Essence flight starts automatically once the map is visible and the old results are gone. World return also calls `bumpItems()` on a win at 30587.
- **Yen today does not fly.** It has separate feedback: `yenSync()` 110935, also wrapped around `hud()`, detects a change in `SAVE.items`, shows a floating `+¥N` beside the counter with `yenFloat()` 110922, and ticks the counter with `yenTick()` 110930. Exported as `window.FFF_HH.yen` at 111512.

**Required change for the redesigned wins:**

- Capture the wallet's displayed Yen and Essence before the win settles. Settle the actual save data once, as today, but hold the **displayed** counters at their previous values until the reward sequence reaches phase 5.
- Suppress the automatic HUD and `back()` triggers for that win's reward amounts only. When the Yen/Essence count finishes, release the held amounts once through the existing HUD362 flight.
- **Approved extension:** extend the same `powder()` flight to accept an optional starting point (each reward line in the results) and the Yen target `.h3yw` (REQUIRED, not optional) with a gold color. Yen flies into the Yen counter and Spirit Essence into the Spirit Essence counter, both in the HUD under Ryo's portrait. Do not write a second flight system. Only Essence flies today; Ernest accepted sending Yen through the same HUD362 animation.
- Update the displayed wallet when the particles arrive, using the existing counter updates. Fade the results only after the flight is completely finished.
- Use the same single sequence for every amount, including zero for one currency. On cleanup (room change or quitting), remove the flight canvas and make the wallet display the true saved values.
- Leave all non-win uses (pickups, quests) and losses on their current triggers.

### Results hooks

- `endMatch()` 17734: computes the grade and calls `ST.story.settle()`.
- `victory(b, res)` 18238: builds the old `#vPose`; its fallback in `endMatch()` 17777 shows `#result`. The rare-card spotlight `#vSpot` is built at 18284.
- `FFF_SM.vc()` 18892: old pose and grade animation.
- `FFF_SM.whyA()` 18918: keeps the old scorecard for the health-item swap prompt (`#rSub .hswap`) and wave 1.
- `FFF_SM.rowsOf()` 18926 and `FFF_SM.resB()` 18951: build the `#smRes` result overlay. Yen and essence rows are extracted here; world reward totals are settled in `settle()` 30369.
- `#result` is also used for **losses**. Any removal must preserve the loss screen.
- Removing the old results display must not remove the rewards themselves. Health-item swaps, won cards, and wave continuation must keep working without showing the old victory card; ask Ernest before changing how those are presented.

### Archive the old victory card — do not delete its assets

**Ernest's decision:** the old victory card assets must **not** be deleted. This overrides the usual "remove unused files" rule. Move each file **as-is** with `git mv`, byte-for-byte unchanged, into `assets/archive/victory_card/`.

There are **24 images** in `pose/` and **4 identical packaged copies** under `assets/img/`: **28 files** in total.

| Current path | Archive path |
|---|---|
| `pose/aoi_v01.webp` | `assets/archive/victory_card/pose/aoi_v01.webp` |
| `pose/aoi_v02.webp` | `assets/archive/victory_card/pose/aoi_v02.webp` |
| `pose/aoi_v03.webp` | `assets/archive/victory_card/pose/aoi_v03.webp` |
| `pose/aoi_v04.webp` | `assets/archive/victory_card/pose/aoi_v04.webp` |
| `pose/aoi_v05.webp` | `assets/archive/victory_card/pose/aoi_v05.webp` |
| `pose/aoi_v06.webp` | `assets/archive/victory_card/pose/aoi_v06.webp` |
| `pose/aoi_v07.webp` | `assets/archive/victory_card/pose/aoi_v07.webp` |
| `pose/aoi_v08.webp` | `assets/archive/victory_card/pose/aoi_v08.webp` |
| `pose/aoi_v09.webp` | `assets/archive/victory_card/pose/aoi_v09.webp` |
| `pose/aoi_v10.webp` | `assets/archive/victory_card/pose/aoi_v10.webp` |
| `pose/duo_v02.jpg` | `assets/archive/victory_card/pose/duo_v02.jpg` |
| `pose/duo_v03.jpg` | `assets/archive/victory_card/pose/duo_v03.jpg` |
| `pose/duo_v04.jpg` | `assets/archive/victory_card/pose/duo_v04.jpg` |
| `pose/ryo_aoi_duo.jpg` | `assets/archive/victory_card/pose/ryo_aoi_duo.jpg` |
| `pose/ryo_v01.webp` | `assets/archive/victory_card/pose/ryo_v01.webp` |
| `pose/ryo_v02.webp` | `assets/archive/victory_card/pose/ryo_v02.webp` |
| `pose/ryo_v03.webp` | `assets/archive/victory_card/pose/ryo_v03.webp` |
| `pose/ryo_v04.webp` | `assets/archive/victory_card/pose/ryo_v04.webp` |
| `pose/ryo_v05.webp` | `assets/archive/victory_card/pose/ryo_v05.webp` |
| `pose/ryo_v06.webp` | `assets/archive/victory_card/pose/ryo_v06.webp` |
| `pose/ryo_v07.webp` | `assets/archive/victory_card/pose/ryo_v07.webp` |
| `pose/ryo_v08.webp` | `assets/archive/victory_card/pose/ryo_v08.webp` |
| `pose/ryo_v09.webp` | `assets/archive/victory_card/pose/ryo_v09.webp` |
| `pose/ryo_v10.webp` | `assets/archive/victory_card/pose/ryo_v10.webp` |
| `assets/img/7ceaf13eff8e25bb.jpg` | `assets/archive/victory_card/assets/img/7ceaf13eff8e25bb.jpg` |
| `assets/img/437738e6be106ef9.jpg` | `assets/archive/victory_card/assets/img/437738e6be106ef9.jpg` |
| `assets/img/c620d071249f7185.jpg` | `assets/archive/victory_card/assets/img/c620d071249f7185.jpg` |
| `assets/img/2eedc623c3700740.jpg` | `assets/archive/victory_card/assets/img/2eedc623c3700740.jpg` |

Remove every code reference to these files so neither a win nor a loss can trigger or load them. Remove the references themselves; **do not repoint the game at the archive folder**, and never use archived art as a fallback.

- `VPIC` 17791, `VDUOPIC` 17821, `vpSrc()` 17843, the picture selection in `vpChoose()` 17844, and the picture exports in `window.FFF_VP` 17860. Keep the dialogue data and spar clips, especially **`VLINE` 17795–17804 and all 24 spar clips**, and `VDUO` / `vpDuoLines()` for the doubles lines.
- `window.POSES` 7548.
- The four duo entries in `window.ASSETS.img` 7543: `duo_v02`, `duo_v03`, `duo_v04`, `ryo_aoi_duo`. Also remove their four hashed filenames from the prefetch list `window.FFF_AX` 5020.
- `victory()` 18238, especially the image and `onerror` fallback at 18257–18262; `FFF_SM.vc()` 18892 and `FFF_SM.resB()` 18951; `FFF_WAVE.pose()` 105703.
- The demo/debug entry point `n9Grade()` 48337 and its `n9=grade` callers at 48368 and 48393.
- Voice triggers that read the old `#vPose` DOM or listen for `vc:pose:` events (135224–135261). Move the doubles voice trigger first, as described in section C, so doubles lines still play.
- Build, cache, service-worker, and preload lists generated from these entries. The older standalone copies `preview/doubles.html` and `v640-review.html` also contain these references; remove the references there too, or otherwise make sure those pages cannot load the old files.
- Search the repo again after rebasing for `pose/`, `vpSrc`, `VPIC`, `VDUOPIC`, individual pose ids, and the four hashed filenames.

**Keep where they are:** the shared `#result` container and its loss artwork (`#rArt` uses `IMG[artOf(...)]` for defeats); general character art; level-up card assets; the 24 spar voice clips; the doubles voice clips. `music/victory.mp3` is a separate open question (section G); do not delete it either. The old results overlay is otherwise drawn with HTML, CSS, and inline SVG (for example the currency SVG at 18946); the Essence icon used by the new layout can be drawn independently.

Exclude `assets/archive/victory_card/` from the published runtime build and its caches, while keeping it in the repository.

## E. SPARS

- Friendly spar wins: `ctx.c2spar` and `ctx.matspar`. They have **no enemy last words**; `SM.lastWords()` 18882 returns `''`.
- On a friendly spar win, there is a **30% chance** to voice the hero quip. Use `VLINE` 17795–17804 and the existing **24 clips**: `ryo_trash_hi_01`–`06`, `ryo_trash_lo_01`–`06`, `aoi_trash_hi_01`–`06`, `aoi_trash_lo_01`–`06`. **KEEP all 24 clips** (`TRASH` 134509, files under `voice_pack/battle_v2/trash/`).
- Use `vpBand(grade)` 17824: S/A = `hi`, B/C = `lo`. Map `VLINE[hero][band][i]` to clip index `i+1`, and play it through the existing `playTrashTalk()` 135095 with the matching bubble over the hero on the map.
- If the 30% roll misses: no bubble, 0.4 s close hold, then drift.
- If a spar with a partner available ends with a double signature move, use the doubles pose and doubles line from section C.
- Spars that end without a normal floor landing must still follow the same return sequence; don't wait forever for a landing event.
- Return hooks: `back()` 30564 returns early for `c2spar` (`c2SparBack()` 43984, `c2SparAfter()` 43985), and 30590 handles `matspar` (`matEnd()` 33939). Delay the follow-up spar dialogue or lesson until the results fade finishes, then run it as before. Don't change spar rewards or the restoring of save state.
- The `onEvent()` handler in `gg/victory-voice-one` currently returns early for story wins at the `vc:pose` step. Add the spar quip path explicitly without restoring random victory lines for normal fights.
- Keep the existing Gōki finale and duo lines.

## F. 24 NEW ENEMY DEFEAT LINES — APPROVED AND RECORDED (Ernest, Dec 31 10:34 PM and 11:02 PM)

Ernest approved all 24 lines and listened to all 96 recordings ("everything is great"). **Ship them exactly as recorded. Don't re-record, re-master, time-stretch or pitch-shift them, and don't change any wording.**

- Files: `defeat_vo/bully{1-4}/pair_{01-24}.mp3` (48 kHz mono MP3 at 192 kbps, peaks at -1 dBFS, about 210 ms decay plus a 50 ms fade). The text and mood of each pair is in [defeat_vo/LINES.md](defeat_vo/LINES.md).
- Voices: bully1 `SOYHLrjzK2X1ezoPC6cr`, bully2 `PRG5DlU2tqgu0bv6BuuL`, bully3 `FGY2WhTYpPnrIDTdsKH5`, bully4 `IKne3meq5aSn9XLyUdCD`. Each clip must only ever play from an enemy who uses THAT voice. Find the enemy-type-to-voice mapping the game already uses for ENEMY_DEFEAT and route by it. Enemies whose voice isn't bully1–4 don't get these 24 pairs; they keep their existing lines.
- Move them into the voice pack (e.g. `voice_pack/battle_v2/defeat_pair/bully{1-4}/pair_NN.mp3`), add them to `voice_pack/battle_v2/manifest.json` with text, voice and source, and play them through `window.AUDIO` at the existing battle defeat-line volume.
- **Pairing is fixed:** pair N's enemy line is always answered by the matching existing hero quip. Pairs 1–6 = `VLINE.ryo.hi[0–5]` (`ryo_trash_hi_01–06`), 7–12 = `VLINE.ryo.lo[0–5]` (`ryo_trash_lo_01–06`), 13–18 = `VLINE.aoi.hi[0–5]`, 19–24 = `VLINE.aoi.lo[0–5]`. So hi pairs are only eligible on S/A grades, lo pairs on B/C, and Ryo pairs only when Ryo is the finisher, Aoi pairs only when Aoi is.
- These pairs join the existing 30% exchange pool (they don't add a second roll): when the 30% exchange fires, pick from the existing ENEMY_DEFEAT→HERO_REPLY pairs plus these pairs that are eligible for the speaker, finisher and grade. The 120 s cooldown applies. Sub-bosses and bosses keep their own 100% sets and don't use these.
- About 0.35 s gap between the enemy line and the hero answer (as in the listening reels).
- The hero quip files stay where they are and are still also used for spar wins (section E).

## G. OPEN — needs Ernest's decision

The previous open sound items were resolved on Jan 1 and are replaced by [Added Jan 1 (Ernest-approved)](#j-added-jan-1-ernest-approved):

1. ~~Victory music~~ — RESOLVED (section J.2).
2. ~~Entry whoosh/impact sounds~~ — RESOLVED (section J.2).
3. ~~Slam and count sounds~~ — RESOLVED: approved, build hooks with silent placeholders (section J.2). Only the choice of audio files is pending.
4. ~~24 new enemy defeat lines~~ — RESOLVED: approved and recorded (section F).

Separately, the real victory pose frames that Bot 2 draws must still be shown to Ernest and approved before they are wired into the game (section C).

## H. RULES FOR BOT 2

- Any extra system, mechanic, or behavior beyond this spec needs Ernest's approval first.
- Don't change existing dialogue or script lines without checking with Ernest. Lines get voiced.
- **Do not change the loss flow.** Test a loss to confirm it is identical.
- **Archive, don't delete, the old victory card assets.** Move them as-is to `assets/archive/victory_card/` (section D). Ernest's decision overrides the usual rule to remove unused files.
- **Level-ups** keep their own separate card; do not add them to the results.
- FPS must not drop below the **v6.7.52** baseline: **outdoor 58.48, Library 59.97, Nurse's Office 59.80**. Use frozen snapshots and remove temporary layers afterwards.
- Only **one `index.html` PR open at a time**.
- Skipping: **NG+ tap-to-skip only**. Nothing is skippable on a new game. No on-screen Skip button. Check the existing tap handlers in the KO sequence (`onTap` at 18724) and the voice skip listener at 135306 so they respect this rule on the new win flow.
- **Scene-leak rule** (`docs/SCENE_STANDARD.md`): every transition snapshot, flash, blur, bubble, dust puff, and lying sprite created by this flow is limited to the room where the fight happened and is cleared on every room change (`intClear()` 35792, `intGo()` 35892, `intExit()` 35906). Boss overworld effects stay in their `BOSS_P1_ACT` allowlisted rooms. Run `tools/scene_check/boss_p1_scene_leak_check.py`.
- **Scripted scenes** (`docs/SCENE_STANDARD.md`): don't move characters away from scripted positions. Delay existing post-fight story scenes until the new win sequence finishes, then run them normally.
- **Mizuno and other boss fights keep their own mechanics.** For Mizuno, section J.3 overrides this: don't change his post-fight flow or sounds in Update 1. For other bosses, apply the transition, and the doubles victory pose and line when the final blow is a double signature move. Don't change boss attacks, phases, AI, or boss sounds. If a boss has a special ending that already continues the fight, preserve it.
- Update the Codex (`CODEX2`, `tools/codex_check`) if the game behavior it describes changes.

## Test plan

Add a scene check under `tools/scene_check/`, using `sclib.py` and `tools/testenv/hhtools`, and include it in the normal release gate. Start from a real ambush in the Library Reading Hall (`dl_hall`) and play through to a win.

1. **Voiced branch:** force the existing exchange once for testing (`FFF_BATTLE_VOICE.force(true)`, or `resetExchangeCooldown()` with a stubbed random value). End with a group fight variant as an additional case.
2. **Silent branch:** force the roll to miss. Also run one case during the 120 s cooldown and confirm it is silent.
3. **Spar:** win a friendly spar (`c2spar`, and `matspar` if practical), with both the voiced and silent outcomes.
4. **Doubles:** finish a regular enemy with a double signature move while forcing conditions that would otherwise be silent (a missed 30% roll and an active cooldown); confirm the doubles pose and doubles line always play, once. Finish another fight with a solo move after using a double earlier; confirm solo poses and normal 30% rules. Test the Gōki finale double finish. Check that doubles work in Chapter 1 and later chapters.
5. Assert:
   - The zoom never decreases from ambush contact to the battle swap; the battle starts at 1.07× and ends at 1.0×.
   - The exit starts on the floor-impact frame, the blur is centered on the last enemy, and the thud starts on that same frame and continues across the cut.
   - The map returns at 1.28× between Ryo and the last enemy.
   - The **lying last enemy shows**, using plain `_lie` art and the GG-451 shadow; other enemies from a group are gone.
   - In the voiced branch, the enemy bubble appears first over the enemy and the hero bubble second over the correct hero, each for its clip length. In the silent branch, no bubbles appear and no win voice plays.
   - In the spar, the only possible new line is the hero quip from the 24 retained clips.
   - **Approved results:** results show grade, grade word, Yen and Spirit Essence only, in the correct grade color, without "BATTLE RESULTS" or any box. The phase order is drift → letter slam → word brush → count-up and pop → one flight to the wallet → fade. No wallet flight or displayed wallet update happens earlier, and only one flight per currency occurs.
   - **Wallet targets:** Yen flies into the **Yen counter** (`#witems .h3yw`), and Spirit Essence flies into the **Spirit Essence counter** (`#witems .h3e .es`). Both counters are in the HUD **under Ryo's portrait, top left**. Test with Yen only, Spirit Essence only, and both.
   - **Effect timing:** all four grades S, A, B, and C match the EFFECTS TIMELINE within one rendered frame, with S the strongest slam and C the weakest. Take a 390×844 screenshot of each grade when the rewards finish counting and compare it with `results_max.png`. Ryo is fully lit and the dim never exceeds 25%.
   - The **old victory card never appears** (`#vPose.on`, `#smRes`, `#result.on.win`, `#vSpot.on`), checked across every frame so even a one-frame flash fails. The 28 archived files are byte-identical to the originals, and neither a win nor a loss requests them.
   - After every win, both Ryo and Aoi play their 3–4 frame pose where they stand and hold it. The hero who landed the winning blow speaks the comeback.
   - Level-ups still use their separate `#wlvc` card.
   - Rewards are granted exactly once, input returns to normal, and changing rooms leaves no transition elements.
6. Regression: one loss, confirming the loss flow is unchanged; one sub-boss or boss win for the 100% branch and unchanged boss mechanics; one new-game and one NG+ skip check; `tools/scene_check/bully_lie_split_check.py`; FPS in the outdoor area, Library, and Nurse's Office against the baseline.
7. Record **1× speed proof videos for Ernest** (normal game speed, portrait 390×844, with sound), from entry through the results fade, for: a voiced win with Ryo finishing; a voiced win with Aoi finishing; a silent win; a double finish; the Gōki finale; and a spar. Include all four grades S, A, B, and C across these videos (add short extra clips if needed), so he can compare them directly with `battle_transition_proto_v3.mp4` and `battle_transition_proto_v3_silent.mp4`.

If a release check needs a recheck, rerun only the items that failed or whose code changed since they passed.

## Appendix: existing spar quips

Exact existing `VLINE` text. These 24 clips must be kept.

| Clip | Existing text |
|---|---|
| `ryo_trash_hi_01` | Was that it? I was just warming up. |
| `ryo_trash_hi_02` | Next. |
| `ryo_trash_hi_03` | Finally, someone to hit. Who’s next? |
| `ryo_trash_hi_04` | Worst student at Kitsune Ridge. Best fighter, too. |
| `ryo_trash_hi_05` | The fire liked that one. So did I. |
| `ryo_trash_hi_06` | You. Tell the next one I’m just getting started. |
| `ryo_trash_lo_01` | Don’t get used to it. I still won. |
| `ryo_trash_lo_02` | …Okay. That one hurt. |
| `ryo_trash_lo_03` | Ow. Okay, you got one in. Just one. |
| `ryo_trash_lo_04` | Almost had me. Almost. |
| `ryo_trash_lo_05` | Tch. I’ll feel that tomorrow. |
| `ryo_trash_lo_06` | I said I wasn’t done. |
| `aoi_trash_hi_01` | It’s over. Breathe, and stay down. |
| `aoi_trash_hi_02` | You telegraphed every move. |
| `aoi_trash_hi_03` | Ryo makes this look harder than it is. |
| `aoi_trash_hi_04` | Stay down. I won’t ask twice. |
| `aoi_trash_hi_05` | Again? Fine. I wasn’t tired. |
| `aoi_trash_hi_06` | One charm would have done it. I was being polite. |
| `aoi_trash_lo_01` | Fine. You made me try. |
| `aoi_trash_lo_02` | I had to work for that. |
| `aoi_trash_lo_03` | That was sloppy. I still finished it. |
| `aoi_trash_lo_04` | You lasted longer than you should have. |
| `aoi_trash_lo_05` | I’m still standing. That’s enough. |
| `aoi_trash_lo_06` | Don’t mistake a close fight for a good one. |

— Gwent Game


---

## I. ALSO IN THIS PR: Library sparkle + Ambient Life review (Ernest, Dec 31 10:42 PM)

Review the Library building (all Library rooms, Chapter 1) and fix anything that breaks these existing rules. **Don't invent new sparkle behavior.** Follow the rules already written:

**Sparkle tiers** (docs/BUILDING_STANDARD.md, the Dec 14 2026 "Doors and sparkles" rule and `visible_interactable_stars`; docs/BOT_PLAYBOOK.md GG-271):
- Ordinary interactables and optional lore props use the **light** sparkle (the `look` kind): subtle, but clearly visible on a phone, never an invisible speck, and never permanently hidden by `glintSeen()` before its objective is done.
- Only an **active quest objective's target** (quest-critical item/spot) gets the stronger medium-heavy **`quest`** sparkle (`FFF_GLINT.quest(key, true)`, a quest-marked tag, or the tracked objective's own spot). When the objective is done it drops back to light or none.
- Every sparkle sits on its own hotspot.
- **Doors never get a sparkle, marker, chip or talk bubble** (street entrances, inner doors, stairwells).
- Chapter 1 first-aid kits stay (and keep their sparkle).

**DO NOT TOUCH the Collector Card sparkle.** The Shōnen Showdown Collector Card pickups (`SS_CARD_SPOTS`) use the dedicated **`'card'`** glint (radius 8.6 px, 0.95 alpha, about a 58% duty cycle; see docs/REGRESSION_LEDGER.md RL-02). Ernest loves it as it is. Don't change its kind, size, alpha, timing or placement, and don't fold it into the light/quest tiers. `tools/scene_check/pickup_prop_check.py` must still pass.

**Ambient Life** (docs/REGRESSION_LEDGER.md RL-19): the Library card-battle backdrop (`lib_hall`) keeps its `window.BFX.AMBIENT` layers on `#bfxA` (window leaves, desk papers, sunbeam motes, floor glint, desk-lamp glow) and its softened floor glare. Check that every Library battle stage that should be in `window.BFX.AMBIENT` is, and that nothing in this PR (the new transition/blur or the results overlay) hides, freezes or covers those layers. `tools/scene_check/battle_ambient_check.py` and `tools/smog_check/indoor_smog_check.py` must pass.

**Deliverables for this section:** a short table of every Library interactable showing its sparkle kind before and after (and why), a screenshot sheet of the Library rooms at 390×844, and passing `building_check` (Library rooms), `doors/no_marker_on_doors`, `pickup_prop_check.py` and `battle_ambient_check.py`. Show Ernest the before/after table before merging if any sparkle changes.

## J. Added Jan 1 (Ernest-approved)

**All items below are part of Update 1.** They supersede any conflicting earlier instructions in this handoff.

### J.1 Kitsune BOY music fix

- While any Kitsune BOY game or screen with its own music is open (for example, Shōnen Showdown battles), **pause the overworld/map BGM**. When the player exits back to the map, **resume it cleanly**.
- Do this through `window.AUDIO`. Reuse the existing BGM pause/duck API the way other minigames and battles do. **Do not create a second system.**
- It must work when **continuing from an older save**: Ernest reproduced the bug on live v6.7.55 by continuing a save. It must also work from **every Kitsune BOY entry point**.
- The change must pass the **Host-Seam checks** and the **iOS `visibilitychange` AudioContext recovery sim**.
- Add a small regression check: continue a save, open Kitsune BOY and go into Shōnen Showdown, assert that the overworld BGM is paused while the Kitsune BOY music plays, exit, and assert that the overworld BGM resumes.
- **Proof:** a 1× speed video with audio.
- There is no earlier partial implementation of this fix. Build it from the latest main.

### J.2 Win-screen sound decisions (Ernest, Jan 1, 8:22 AM ET)

These replace the previously open sound items in section G.

- **No victory music after regular fights.** Sub-bosses and bosses get a **short victory sting only** (except Mizuno in Update 1; see J.3).
- **No separate battle-entry whoosh or impact.** The existing ambush sound (or the existing sound of the enemy hitting us) leads into battle. The [impact] and [whoosh] captions in the reference videos remain annotations only.
- The **victory sound on exit** is the final blow's floor-impact thud, carried over the cut back to the map (already in the approved v3 transition, section B), **followed by the enemy's defeat voice**. Keep the existing rules for when that voice plays.
- **Results sounds:** a unique, light, short sound for each grade (S, A, B, C), and separate light count-up sounds for Yen and Spirit Essence. Gwent Game is making auditions for Ernest now. **Build hooks for all of these through `window.AUDIO`** and use **silent placeholders** until Gwent Game sends the files Ernest picked. Do not reuse the old grade `gong` or the old counter ticks for these.

### J.3 Mizuno — on hold for Update 1

**Don't change anything about Mizuno's post-fight flow or sounds in Update 1** until Ernest approves a separate plan (in progress with Gwent Game). Keep his existing post-fight flow and sounds, including his current victory audio. The generic win flow applies to **regular enemies**; Mizuno gets his own merged flow later. Gate shared win-flow changes so they don't change Mizuno's post-fight flow or sounds.
