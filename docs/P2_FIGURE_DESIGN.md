# painted2 Ryo & Aoi: figure and move design guide

For whoever designs Ryo's and Aoi's signature moves and specials with Erik (t1077u). It covers how the figures are built and posed, how the cameras and FX work, how a card becomes a shot, how to add a new signature shot, the review loop Erik liked, and every art rule and correction he has given.

Code in the game: `tools/p2battle/src/` (bundled by `tools/p2battle/inject.py` into the `@@FFF_P2` block). Prototypes, dev harness and clips: `/workspace/cardanim/ots/` (rig, close-ups) and `/workspace/cardanim/ots/painted2/` (painted figures, engines, tools). Do new work in the prototype first, then copy into `tools/p2battle/src` (see section 6).

---

## 1. How the figures are built

### 1.1 The 3D pose rig (`ots_core.js`, `OTS_LIB`)
- A tiny skeleton solved from a **pose object** plus a **BUILD**: `Lb.solve(pose, BUILD)` returns world-space joints `J`: pel (pelvis), che (chest), neck, head, shL/shR, elL/elR, fiL/fiR (fists), hips, knees, feet, plus frame vectors (`up`, `fh` head-forward, `hf`, `S` scale).
- Arms and legs are 2-bone IK: the pose gives the **target** (fist / foot) and a **pole** (which way the elbow / knee points). The rig finds the elbow / knee.
- The camera projects with `Lb.P(B, v)` → `{x, y, k}` (screen point + depth scale). `B` is a camera from `Lb.cam({p, t, fov, roll, cx, cy})`.
- Units: metres-ish, y up, the figure's feet at y=0. Before BUILD scaling, the hips are at about 0.95.

### 1.2 BUILD proportions (one model everywhere)
| | yaw | tor (torso) | sw (shoulder half-width) | ua (upper arm) | fa (forearm) | s (scale) |
|---|---|---|---|---|---|---|
| Ryo board + stand | 0.24 | 0.42 | 0.155 | 0.27 | 0.27 | **0.81** (`P2_RYO_SCALE`) |
| Aoi board + stand | 0.27 | 0.42 | 0.14 | 0.26 | 0.27 | **0.77** (`P2_AOI_SCALE`) |
| Aoi close-ups | 0.27 | 0.42 | 0.14 | 0.26 | 0.27 | 0.94 (`BUILD_CU`; `p2_aoi.js` swaps the prototype build for this so it is the same body) |

- The slim build (narrow shoulders, long arms) came from Erik's "slim, not bulky" correction. Never widen sw or tor per shot. Change BUILD in one place only (p2_engine / p2_stand / p2_aoi_poses).
- Heights: on the board Ryo is about 63 px and Aoi about 62 px against a 69–73 px bully. Both are always shorter than the enemies (Erik). Close-ups keep the hero rig and draw the **foe taller** instead: Ryo `P2.FOE_K ≈ 1.12`, Aoi `0.92` on her own shot scale. Shrinking the hero in a close-up moves the fists to the foe's belly, which is wrong.

### 1.3 Layered code painting (no bitmaps for the heroes)
Each figure is painted per frame with Canvas2D paths in back-to-front order. The layer order is the design:
- **Ryo board painter** (`p2_boardfig.js`): far leg → far arm → near leg → `volume()` → coat body (gakuran back, centre seam, folds, red tee band at the hem) → collar + neck/ears → head/hair → near arm (in front when raised). Folded-arm idle uses its own order (both arms in front of the body).
- **Ryo close-up painter** (`p2_ryo.js`): 26 separately animated hair clumps, head / neck / ear, stand collar, coat back, sleeves, hands. Drawn bigger, with more value steps.
- **Aoi** (`p2_aoifig.js`): blouse / sleeves / skirt (green school uniform, white sailor stripe, tie), socks + boots, belt, saya (scabbard) underlay cap before the skirt, the katana (tsuba, wrapped hilt, blade), jaw / cheek hull under the side locks, ponytail ribbon, and a raised upper arm redrawn after the head when it should be in front.
- Helpers: `cap()` = capsule (tube) between two projected joints, `smooth()` = quadratic closed outline, `lg()` = linear gradient, `poly()`, `stroke()`. Tubes are lit on screen-left with a fox-fire / cool rim on screen-right.

### 1.4 Head and hair painters
- Ryo: `headRear()` (back of the skull, ears, nape) + `hair()`: spiky blue-black clumps fanning up, back and sideways (seeded so they never jitter), highlight strokes `hairHi`.
- Aoi: `headGeo()` gives her head frame. Side locks frame the jaw, the ponytail is a 9-knot tapered ribbon down the back, the bangs show only as a rim in the back view.
- Faces are **never** shown in battle: back-turned / over-the-shoulder only. The face lives in the portrait (Erik).

### 1.5 Spring-damped hair and the impact whip
- The hair's drive is the head's velocity, exponentially weighted over about 200–220 ms (10 samples 20 ms apart, weight `exp(-k/4)`, outliers dropped, clamped). The hair is offset against it (`off = -0.028 · v`), which gives a damped-spring lag with no raw acceleration noise. Same feel on the stand (`p2_stand.js`), the board (`p2_engine.js`) and the close-ups (`p2_ryo.js`, `p2_aoi.js hairOff`).
- **Impact whip** on each hit: `(1 - e^(-d/25)) · e^(-d/170) · cos(d/52)` for 700 ms after `h.t`, ×1.2 on big hits, pushed along head-forward and up. It reads as a snap and settle. The ponytail offset grows toward the tip, plus a slow idle sway.

### 1.6 Palette, outlines, rims
- Every material is a ramp of 3–4 tones (base / light / shade / deep), the FFF_YK cel rule. Ink line `#100c18` (Ryo) / `#0e0b15` (Aoi), width scaled to the figure.
- Ryo: coat greys `#6c6c7c → #1a1a21`, red tee `#e04848`, dark trousers, white shoes, skin `#ffdcc0…`, hair `#5c6c9e → #0a0b14`. **No gold** (gold keys exist only for legacy code; never use them on the uniform).
- Aoi: uniform greens `#5d8a72 → #142b21`, white stripe `#f1f5f2`, brown belt, dark saya, blade `#f4fdff`.
- Rims: a cool light rim on the screen-left edge (`rgba(170,186,230)` Ryo / `rgba(185,205,240)` Aoi). Ryo also gets a fox-fire rim `rgba(255,140,52)` on the screen-right edge scaled by `glow` (his power charge). Aoi's energy colour is cyan `98,230,255`, **never orange**. Ryo's FX are orange / fox-fire.

### 1.7 `volume()` torso fill and the shoulder gusset (the hole fix)
- The gakuran back panel is flat, so when the torso twists side-on (power wind-up, drive, run) it shrank to a sliver and background showed between the arm and the legs (Erik t1066u "holes").
- `volume()` first fills a **convex hull** of a 3D chest-to-waist block (shoulders, neck, chest corners and pelvis at two depths) with the coat gradient and an outline, then paints the panel on top. Aoi has her own `volume()`.
- **Shoulder gusset**: when an elbow rises above its shoulder, the triangle between the upper arm, the shoulder and the neck/head is filled with coat shade, so no gap opens under a raised arm.
- Aoi extras (same purpose): the jaw/cheek hull under the side locks, the saya underlay cap, the upper-arm redraw, a solid-silhouette pass in her close-ups (feet widened, a raised arm's fist kept out from the body).

### 1.8 The hole scan
- `dev/holes.py` (Ryo) / `aoi_dev/holes.py` (Aoi) + `holes.html`: renders every frame of every clip at **2x** on a **magenta** background, flood-fills the background from the border, then reports enclosed magenta regions (holes) with area and position. `dev/holeviz.py` / `mkholefix.py` make the before/after sheet.
- Pass standard (accepted by Erik for Ryo, same for Aoi): no holes in the body, arms or head. Allowed: the natural gap between the legs, where the scabbard crosses a leg below the skirt (≤50 px² at 2x), and 1–2 px antialiasing pinches.

---

## 2. How poses are authored

### 2.1 The pose object (joint angles + IK targets)
`pose(base, overrides)` deep-copies a base and overrides keys:
| key | meaning |
|---|---|
| `rx`, `rz` | pelvis offset sideways / forward (stepping, lunging) |
| `cr` | crouch (pelvis drops by cr) |
| `yh`, `yc` | hip yaw / chest yaw (twist: wind-up = large yc) |
| `ln`, `rl` | lean forward / roll sideways of the torso |
| `hy`, `hp` | head yaw / pitch |
| `fl`, `fr` | left / right fist target [x, y, z] |
| `pl`, `pr` | left / right elbow pole |
| `ftl`, `ftr` | left / right foot [x, y, z] |
| `kl`, `kr` | knee poles |
| `fold` | Ryo idle: arms folded (switches the paint order) |

Ryo bases: `G0` (board guard), `WIND` / `WINDS` (big / small wind-up), `DRIVE` (punch extended), `FOLLOW`, `RUNA` / `RUNB` (run cycle); stand `BASE`, `GUARD`/`GUARD2` (field bounce), `IDLE`/`IDLE2` (arms folded, breathing), hurt and victory sets. Aoi (`p2_aoi_poses.js`): `GUARD`, `IDLE`, `HURT`, `VFLIP`, `CROUCH`, `BASE` (wide stances), `onKatana` (hands snapped to the hilt; saya hand `pl=[-0.35,-0.55,-0.75]`), `hiltLocal` (katana tilt `sk`).

Example (Ryo power wind-up):
```js
var WIND = pose(G0, { rz: -0.05, cr: 0.13, yh: 0.7, yc: 1.1, ln: 0.03, rl: -0.05, hy: -0.55,
                      fr: [0.8, 1.16, -0.22], pr: [0.5, -0.6, -0.6], fl: [-0.04, 1.47, 0.44], pl: [-0.6, -0.7, 0.1] });
```

### 2.2 Keyframe tracks
- A track is `[[t_ms, value, ease], …]`, sampled by `Lb.sample(track, t)`. Values can be numbers, arrays or whole poses / cameras (mixed key by key).
- Eases: `'o'` out, `'i'` in, `'io'` in-out, `'x'` the snap into a contact, `'l'` linear hold / creep, `'cut'` a hard jump (a camera cut).
- A shot (`ots_shots.js` `SH.*`, Aoi `P2A.shot`) has `dur`, `pose` (hero track), `cam` (camera track), `en` (foe reaction track: back, hurt, snap, rot, red, white), `hits` (`hit(t, arm, big, {stop})`), `glow` (charge), `lines` (speed-line strength), and optionally `whip`, `grade`, `bglow`.

### 2.3 Worked examples
- **Board jab** (`boardPlan('jab')`): run-up 0–300 ms toward the contact point (with a 2.5 px bob), small wind-up `WINDS`, drive at `tc = 425` (`'x'`), 75 ms hit-stop, `FOLLOW`, back home at `tc + 240`, run back. Zoom 1.18, tilt 1.5°.
- **Board power**: `tc = 760`, two-stage wind-up (`WIND` cr 0.2 → 0.22, fist pulled to x 0.84), glow ramps to 1 while loading, 120 ms hit-stop, zoom 1.28, tilt 2.6°, heavier knock-back (`foeR(..., big)`), fire at the fist.
- **Single** (`SH.single`): `R_GUARD → R_WIND (190, 'o') → creep (420, 'l') → R_DRIVE (500, 'x') → hold 110 → FOLLOW → RECOVER`; camera CR0 → CRW (wind) → CRH (hit, `'x'`) → CRF; hit stop 110; glow to 0.55.
- **Double** (`SH.double`): left jab at 200 (camera CLH over the left shoulder), then a **cut** at 340 to the right shoulder (CRW), a short wind, right drive at 500, stops 50 / 100.
- **Triple** (`SH.triple`): jab → hop → cross → low angle → rising body shot (Aoi: draw cut → back-cut → low-angle rising cut that lifts him), one camera beat per hit.
- **Finisher A** (`SH.finHold` Ryo / `SH.aFin` Aoi): the single with `tc = 640` and a longer charge (glow 1, held crouch), a slow-mo pass for Aoi (`PASS` pose, rz 2.45), sheath click, then the board keeps a frozen frame while the game plays the KO flash and the last-kill freeze.
- In the game every close-up is **entered mid-stride**: `otsShot()` replaces the first key with the run pose (`RUNA` / `RUNB`), so the run-up from the board flows into the shot.

---

## 3. Cameras, transitions, FX

### 3.1 Board camera
- `BCAM = { p: [1.25, 2.35, -5.3], t: [0, 1.0, 0.4] }`, fov 0.45, centred on the hero's slot. `calib()` scales the fov so the solved figure matches the sprite's height on screen (`P2_STAND_SCALE` 1.18), and solves `DRIVE` to find where the fist lands. The contact point is then aimed at the foe's face (`fx - 0.02 fh`, `fy - 0.84 fh`). Changing BUILD automatically re-aims the fist.
- Board camera moves are stage transforms (zoom, tilt, shake) around the contact point. The hero and FX go on their own layer `lay`, composited **after** the foe, so the foe's purple aura never covers the hero (Erik t1066u).

### 3.2 OTS close-up cameras
- `C(p, t, fov, roll, cx, cy)` keys: CR* over the right shoulder (CR0 start, CRW wind, CRH hit, CRF follow), CL* over the left shoulder (double), plus low and high angles for the triple. Aoi has her own `CPB1`/`CPB2` and keys.
- The backdrop is the board snapshot (`snapBG`). The foe is the game's own hi-res art (`ASSETS.img[foe]`), drawn by `FX.drawFoe` / `CH.drawEnemy` with white (her hits) or red (his) and snap / rot / back reactions.

### 3.3 Transition (board → close-up → board)
- 0–190 ms: run-up on the board (`A0 = 190`).
- 190–360 ms: push-in (scale up to 2.6×, −3° roll, speed lines, colour smear). This is the ~250 ms transition window from the start of the push-in to the end of the smear.
- `CUT = 375 ms`: the shot starts. Its last 40 ms fade to **white**, the "white-flash cut".
- `T1 = CUT + shot + 40`: back on the board with a follow-through at the contact point, a knock-back, then home (~680–720 ms).
- Kill (`finA`): the board layer is kept (`clean(true)`) and polls until the battle leaves `play` (≤9 s) so the KO flash / last-kill freeze play over it.

### 3.4 FX layers, hit-stop, bursts, flash
- `p2_fx.js` (`P_DRAW`): `burst()` impact bursts (spokes + ring), `fireAt()` fox-fire (the game's `fire/phase0-3.webp`, drawn additive; skipped until loaded), `speedLines()`, `smear()`, `drawFoe()`. Aoi adds `smearA`, a cyan line of light, and the tsuba glint.
- Colours: Ryo `#ffb040` / fox-fire orange. Aoi cyan `98,230,255` for bursts, trails, aura, grade tint and white hit flashes on the foe.
- Hit-stop: board 75 ms (jab / slash) or 120 ms (power); close-up `stop` per hit (50–110 ms). The clock is held with `tb(t)`, so pose, camera and foe freeze together while the shake keeps going.
- A white board flash in the first 45 ms after contact (0.3 jab, 0.6 power). The close-ups end on the white-flash cut, and the return to the board starts with a 0.9 flash that decays in 80 ms.
- Sound: the card's own board-clip cues (aligned so the clip's impact lands on first contact), the recorded combo flurry for combos, plus a whoosh on the transition.

---

## 4. How strikes map to cards (as built, player side)
- lethal → **finA**.
- 3+ hits or a 3+-card combo → **triple**. 2 hits or a 2-card combo → **double**.
- Light → board strike: Ryo `r_jab` / `r_crack` / `r_gcrack` / `r_meas` or v≤2 → **jab**. Aoi v≤4 → **slash**.
- Other power cards: the first each turn (`b.n`) → **single** close-up. Repeats that turn → board **power**.
- Non-attack cards: the game's own logic; the standing hero shows guard.
- Signature cards play the closest shared shot until their own exists. The mapping lives in `kindOf()` in `p2_engine.js` / `p2_aoi_engine.js`. The planned targets are in `/workspace/cardanim/ots/painted2/ryo_card_shot_map.md` and `aoi_card_shot_map.md`.

---

## 5. Adding a NEW signature shot, step by step
1. **Pick the card and write the beat sheet** with Erik: wind-up, contact(s), camera angle(s), foe reaction, FX colour, total length (the base shots run 680–1600 ms).
2. **Poses**: add new bases with `pose(existing, {…})` in the prototype (`ots_shots.js` for Ryo shot poses, `p2_aoi_poses.js` for Aoi). Reuse G0 / GUARD / WIND / DRIVE and change only what the move needs. Keep BUILD untouched.
3. **Shot**: add `SH.<name> = function () { return { who, dur, pose, cam, en, hits, glow, lines }; }`. Use `'x'` into each contact and `'cut'` for camera cuts, and give each hit a `stop`.
4. **Board version**, if the card should also play on the board: extend `boardPlan()` with a kind (timings `tRun` / `tLoad` / `tc` / `stop`, zoom / tilt, foe reaction).
5. **FX**: card accents in `p2_fx.js` (shards for guard-break cards, ground crack, flame ring), in the hero's colour.
6. **Map it**: in `kindOf()` return the new kind for the card id (before the generic rules). In `perform()`, add the kind to the board / close-up switch.
7. **Prototype clip**: record with `cap_p2.py` (Ryo) / `cap_aoi.py` (Aoi) and cut with `mkvid2.py` / `mkvid_aoi.py`.
8. **Checks**: hole scan (2x magenta, section 1.8), consistency sheet (`mkconsist*.py`), height sheet if the stance changes (`mkheight*.py`), fps ≥ 59 in the perf event.
9. **Review with Erik** (section 6), then integrate: copy the changed files into `tools/p2battle/src`, run `tools/p2battle/inject.py`, then run `tools/p2battle/t_battle.py <tree> <out>` (add the card to its expected kind).

### Worked targets: Ryo's 7 planned signatures (`ryo_card_shot_map.md`)
| card | move | what to build |
|---|---|---|
| r_head Kazan Headbutt | lunge + head drive | headbutt pose set: grab-less lunge, chin tucked, head drives into the foe's face. Single close-up variant from the CR side, hair whip big. |
| r_skull Iron Skull | same headbutt | reuse the r_head set + guard glow after contact. |
| r_krush Kazan Rush | 4-hit rush | triple + a 4th fox-fire straight. Extend SH.triple with a fourth hit beat (hit-stop 60), drop-guard flash. |
| r_pbh Point-Blank Haymaker | charged point-blank | finHold-style charge at a non-lethal hit: held crouch, glow 1, bigger fire, short distance (no run-up on the board). |
| r_hbar Harbor-Line Barrage | 6-hit barrage | a new close-up: rapid alternating fists while the camera orbits, 6 hits about 70 ms apart, small stops. |
| r_fault Fault Line | ground pound | downward smash: crouch, fist overhead, drive into the ground in front of the foe, ground-crack FX, the foe bounces. |
| r_burn Burning Resolve | flame kick | kick pose set (needs leg IK targets as the "fist"): spinning flame kick, fire ring at the foot. |
(Legendary signature cards r_fff / r_ds / r_hfb would each get a bespoke close-up.)

### Worked targets: Aoi (`aoi_card_shot_map.md`)
| card | move | what to build |
|---|---|---|
| a_kote Kote Return | parry first | guard flash on her blade, then a slash to his wrist (lower contact point). |
| a_counter Parry Counter | same parry | reuse the a_kote set with a bigger guard flash (ctr 4). |
| a_iai Moonwake Iai | charged iai | the finisher's held crouch + slow-mo pass at a non-lethal hit. |
| a_still Still-Water Kamae | jodan kamae | upper-guard stance set: still hold, aura ring, then one downward cut. |
| a_punish / a_moon | re-sequence | the single, ending with the triple's low-angle rising cut (moon-arc trail for a_moon). |

---

## 6. The review workflow Erik liked
1. **Prototype the clip** in /workspace/cardanim (serve-time injection into a read-only worktree, game assets only), at real speed. Show each move on its own and as an ALL reel.
2. **2x magenta hole check** over every frame (section 1.8), with a before/after sheet if anything was fixed.
3. **Consistency sheet**: the same model in the stand, board and close-up side by side (`mkconsist.py`), plus the height sheet against the foes (`mkheight.py`) and a stand sheet (`mksheet_stand.py`).
4. **Send to Erik** (via the main bot) with fps numbers. Wait for his notes and apply every correction literally.
5. **Integrate** only after his OK: production copies in `tools/p2battle/src`, injector, t_battle, suites, HANDOFF.

---

## 7. Erik's art rules and every correction (keep all of them)
- **Back-turned** in battle: back / over-the-shoulder views only. The face appears **only in the portrait**.
- **Slim build**, not bulky (narrow shoulders, long limbs).
- **Plain uniform**: no gold buttons or trim, no cape, no coat tails, no split / vent. Ryo wears a regular hip-length gakuran with a straight hem, centre back seam and stand collar, and the red tee showing at the hem and collar.
- **Idle = arms folded in front** of the body (Ryo). Aoi relaxes into a lowered kamae. Both are in **guard by default** and relax only after **5 s** idle on the player's turn, snapping back in 150 ms.
- **Hurt = holding the stomach**.
- **Victory = cool**, with the **head visible** (not hidden by the arms).
- **One model everywhere**: the same build, proportions and outfit on the stand, the board and in close-ups.
- **Shorter than the enemies** (Ryo 0.81, Aoi 0.77). Close-ups draw the foe taller rather than shrinking the hero.
- **No holes** (the volume fill, gusset and silhouette passes; hole scan on every frame).
- **No generated art**: no GenerateImage, nothing from `art/_unused_generated_DO_NOT_USE`. Everything is code-drawn; the only bitmaps are the game's own foe art and fire frames.
- **Yusuke (Yu Yu Hakusho) feel** for Ryo: street-fighter energy, fox-fire fists, but **no Spirit Gun** (no finger beam / gun pose).
- **Aoi benchmark = the first cel prototype's choreography** (run-up, iai crouch, step-through draw cut, sheath). Her painted2 version keeps those beats in the back view, with cyan FX only.
- The enemy's aura stays **behind** the heroes.
- The old after-fight illustration (#vPose, the old look) is not part of the clips; clips end before it.
- Ryo's look is **approved: do not change it** without Erik.
- 60 fps, no new always-running loops, never block input.

---

## 8. Tools and where things live
| tool | what it does |
|---|---|
| `painted2/cap_p2.py` (Ryo), `cap_aoi.py` (Aoi) | Playwright capture: serves a read-only game worktree with the prototype JS injected, starts a fight, plays a card sequence (forced kinds), records video + event log |
| `painted2/mkvid2.py`, `mkvid_aoi.py` | cut the recordings into per-move mp4s + the ALL reel (cut at match:end+200 / before #vPose) |
| `painted2/mksheet_stand.py`, `mksheet_aoi.py` | stand-pose sheets (guard, idle, hurt, victory, board frames) |
| `painted2/mkconsist.py`, `mkconsist_aoi.py` | model consistency sheet (stand / board / close-up) |
| `painted2/dev/holes.py` (+ holes.html, holeviz.py), `aoi_dev/holes.py` | 2x magenta hole scan of every frame |
| `painted2/dev/idle_cap.py`, `aoi_dev/idle_cap.py` | idle-timeout capture: 5 s relax and snap-back on a card tap |
| `painted2/mkheight.py`, `mkheight_aoi.py` | height comparison against the foes |
| `painted2/cap_stand.py`, `aoi_dev/cushots.py`, `dev/modelshot.py`, `dev/standshot.py` | single-pose / close-up stills for iteration |
| `painted2/mkprotovs_aoi.py` | first prototype vs painted2 comparison (Aoi) |
| `tools/p2battle/t_battle.py` | in-game regression: every card, combos, finisher, idle, safety, fps |

Prototype sources: `/workspace/cardanim/ots/{ots_core,ots_chars,ots_shots}.js` (rig, first cel prototype shots), `/workspace/cardanim/ots/painted2/p2_*.js` (painted figures, engines, stands, lives). Clips and sheets sit beside them; history is in `/workspace/cardanim/PROGRESS.md`. Production: `tools/p2battle/src` (later edits go directly there; keep the prototype in step when a change should flow back).

---

## 9. Giving the Chapter 2 uniforms the painted2 battle animations

Erik's rule (t715u / t716u, HANDOFF "Card-battle transmog"): the equipped gang uniform must show in the **card battle** too. Ryo and Aoi are drawn fresh **in** the uniform (real clothing, never painted over the school clothes), at the quality of the default card art, and it is **one model everywhere** (stand, board strikes, close-ups).

### 9.1 What exists today (found in the code, v6.5.70)
- **Wardrobe and equip.** `ofEq(ch)` (index.html ~24128) returns the equipped transmog key from `gearS().eq[ch].tm` if it is owned. `ofWear(ch, k)` equips and `ofApply(ch)` swaps the art. Names and descriptions are in `OF_N` / `OF_D` (~24072), extended by `OFY` (FFF_YK block, ~40756) and `FFF_UNISETS.NEW` (~40791).
- **The sets.** `FFF_UNISETS.SETS` (~40790) has 2 per gang, and each set is a matched Ryo + Aoi pair. The prize counter `UNI` (~56695) sells them at `UNI_COST = 14` tokens.
- **Overworld.** Every walker sheet is baked per set to `world/of_<who>_<set>_<sheet>.webp` (481 files). The code-painter specs are in `tools/tourney/unisets/uni_specs.js` (on top of `tools/yk/yk.js` `SPEC`).
- **Card battle (old sprite path).** `FFF_CBSETS` (index.html ~24133–24326, source `tools/cardsets/cbsets.js`, plus the `FFF_CBSETS_BATTLE` ~7074 and `FFF_CBSETS_CEL` ~6134 blocks) resolves `cb_<who>_<set>_<base>` art when `ofEq(ch)` is one of the 8 sets. The art is in `cbsets/<set>/`. Each set has 9 board clips per hero (`CBCLIPS`, 144 in total), plus stand figures, hurt / down / kneel, card-face stills, Fox Fire Fist cels (Ryo) and the lightblade (Aoi).
  - Ryo clips: back, barrage, flamekick, haymaker, headbutt, heal, jab, summon, taunt.
  - Aoi clips: aura, back, counter, flurry, heal, kata, read, rising, slash.
  - `FFF_CBSETS.ready(set)` checks a set is complete.
- **What painted2 does with a uniform equipped: it ignores it.** I could not find any outfit or transmog reference anywhere in `tools/p2battle/src`.
  - `p2_ctl.js` `want()` starts the painted hero whenever `P2_ON` / `P2A_ON` is on, and `body.p2-live` hides `#pFig`, which is where the `cb_*` uniform stand figure would show.
  - `p2_engine.js` / `p2_aoi_engine.js` `use()` take over `clashAnim` / `comboAnim` for every attack card. The `FFF_CBSETS` clip swap still runs, but painted2 never plays the clip.
  - **Result: a player wearing a gang uniform sees Ryo / Aoi in the default school gear in battle since v6.5.70.** Under v6.5.69 they saw the `cb_*` uniform sprites. This is from reading the code; I have not run it in a browser. Non-attack cards and the enemy side still use the old path.
- **Legacy outfits.** `sukajan`, `yankiis`, `peacoat`, `oilskin` and `mariner` have overworld sheets but are not in `FFF_CBSETS.SETS`, so they never had battle art. Ask Erik whether they need painted2 outfits too.

**Recommended first step (small, ask Erik):** until a set has its painted2 outfit, make `want()` and both `use()` return false when `FFF_CBSETS.setOf(ch)` is a set without a painted2 outfit. The uniform sprites then come back (the v6.5.69 look), and school-uniform fights keep painted2. This is a one-line condition in 3 functions, plus a t_battle check.

### 9.2 The uniform sets (ids, looks, references)
| gang (fac) | set id | name | look (from OF_D / NEW / OFY) | painter spec (Ryo / Aoi) |
|---|---|---|---|---|
| Punks (`arc`, Nails) | `yankii` | Shōwa Yankii Tokkōfuku | Long tokkōfuku with 天上天下 down the back. Ryo: black over a sarashi, white hachimaki. Aoi: sukeban white, ankle-length skirt | `tools/yk/yk.js` `SPEC.ryo` / `SPEC.aoi` |
| Punks (`arc`) | `yankiil` | Yankii + Leopard Hachimaki | The yankii look plus a leopard hachimaki and leopard coat lining (`#d6a046`) | `SPEC.ryoL` / `SPEC.aoiL` |
| Syndicate (`neo`, Jin) | `suit` | Dark Syndicate Suit | Charcoal double-breasted suit over a dark shirt (Ryo `#4b4b53`, Aoi `#45454d`) | `uni_specs.js` `ofSuitR` / `ofSuitA` |
| Syndicate (`neo`) | `kitsune` | Syndicate Runner | Crimson satin bomber `#9e1b2f`, black collar band and ribbed hem, gold fox mask `#e2b33a` on the back, black tee. Aoi: black pleated skirt | `neoBR` / `neoBA` |
| Hustlers (`bat`, Gōda) | `hoodie` | Downtown Hoodie | Pullover hoodie with drawstrings and a kangaroo pocket. Ryo heather-gray `#9b9da5`, Aoi pink `#e58aa8` | `ofHoodR` / `ofHoodA` |
| Hustlers (`bat`) | `yuhappi` | Yu Happi | Indigo happi `#2a3f7a`, white collar band and banded hem, white 湯 crest on the back. Ryo: haramaki and dark momohiki. Aoi: indigo skirt | `batBR` / `batBA` |
| Riders (`dep`, Masa) | `rider` | Bōsōzoku Rider Jacket | Black `#1f1e24` tokkōfuku-cut rider jacket, red piping, fox crest on the sleeve, zip `#c9ccd2` | `ofRideR` / `ofRideA` |
| Riders (`dep`) | `nightrun` | Night Run Tokkōfuku | Long charcoal `#2c2e33` tokkōfuku, orange 夜走 embroidery `#ff7a1e` and lining `#e8661c`, sarashi, orange hachimaki. Aoi: charcoal coat, long black skirt | `depBR` / `depBA` |

**Look references in the repo:**
- Battle sprites: `cbsets/<set>/cb_<who>_<set>_{ryo_plain_fig,ryo_back,…}.webp`. These are the approved card-battle look, so match them.
- Overworld sheets: `world/of_<who>_<set>_*.webp`.
- `tools/cardsets/first_set_preview.png` (the yankii quality gate).
- `tools/tourney/unisets/sheetprev.py` regenerates `uniform_sets.png`, one frame of every set.
- **Gap:** the original review folders `/workspace/v6568/review_tourney` and `review_cardsets` are gone from the box. Regenerate them, or use the repo art.
- **Gold:** gold appears only where the design has it (the kitsune fox mask, the leopard lining). Never add gold trim, buttons or piping otherwise.

### 9.3 Adding an outfit to the painters, step by step
Do the work in the prototype first (`/workspace/cardanim/ots/painted2`), then copy it to `tools/p2battle/src`. Do one set at a time, starting with the set Erik picks.
1. **An outfit table, not new painters.** Add `root.P2_OUTFITS = { ryo: { <set>: {...} }, aoi: { <set>: {...} } }` in a new small file, e.g. `p2_outfits.js`. Each entry holds:
   - palette ramps (3–4 tones, the FFF_YK cel rule) for the garment keys the painters already use: Ryo board `C.coat`, `C.sleeve`, `C.tee`, `C.pants`, `C.shoe`; Ryo close-up `PAL.coat`, `PAL.tee`, `PAL.pants`, `PAL.shoe`; Aoi `C.top`, `C.sleeve`, `C.skirt`, plus her stripe, belt and boot keys;
   - flags for the garment shape (`hood`, `happi`, `long` coat, `collarBand`, `ribHem`, `kanji`, `crest`, `hachimaki`, `skirtLen`).
   Skin, hair, head, ink line and FX colours never change.
2. **Pass it in.** All the draw calls already take an options object `o`:
   - Ryo board and stand: `P2_BOARDFIG.draw(g, B, J, o)` (from `p2_engine.js` ~83 and `p2_stand.js` ~73).
   - Ryo close-up: `drawRyoP` in `p2_ryo.js`.
   - Aoi everywhere: `P2_AOIFIG.draw(g, B, J, o)` (from `p2_aoi_engine.js` ~89, `p2_aoi_stand.js` ~56 and `p2_aoi.js` ~22).
   Add `o.of = P2_OUTFITS[who][set]`. Inside the painters, swap the palette for that call (`var K = o.of && o.of.pal || C`) instead of mutating `C` / `PAL`, so the default figure stays pixel-identical.
3. **Garment layers to swap (keep the layer order of section 1.3).**
   - **Ryo board (`p2_boardfig.js`):**
     - `body()` is the coat back panel, seam, folds and tee band. Draw the outfit's back here: bomber with a ribbed hem and the fox mask, happi with the 湯 crest and banded hem, tokkōfuku with the kanji, suit back seam, or hoodie with the hood lump.
     - `collar()` becomes a stand collar, collar band, hood rim or lapel tips.
     - `arm()` sleeve tubes take the sleeve ramp. Add cuffs or ribbing for the bomber and the hoodie.
     - `leg()` uses the trouser ramp (momohiki for yuhappi).
     - `tail()` (exists, currently unused for the plain gakuran) is the starting point for long coats (yankii, nightrun).
   - **Ryo close-up (`p2_ryo.js` `drawRyoP`):** the same garments at close-up detail. These are the coat back, sleeves and stand collar, plus the cuff-edge tee band, which has to go for outfits without the red tee.
   - **Aoi (`p2_aoifig.js`):**
     - `blouse()` is the sailor top. Replace it with the bomber, happi, coat, suit jacket or hoodie.
     - `skirt()` / `skirtRings()` set the length and colour (ankle-length for yankii and nightrun).
     - `arm()` has the white cuff stripes, which go for non-sailor outfits.
     - `belt()`, the saya and the katana stay.
   - **Headwear:** the hachimaki (yankii, yankiil, nightrun) is a new layer drawn after `drawHead` / `hair()`. Its tails should use the spring hair offset (`o.hairV`) so they whip on impact (section 1.5).
4. **Keep the body.** BUILD proportions and scales never change per outfit (Ryo 0.81, Aoi 0.77, `BUILD_CU` 0.94), and neither do the poses. Clothing is drawn **around** the same rig. Bulky garments (hoodie, bomber) can add a few px of silhouette, but never widen `sw` / `tor`.
5. **Solid torso.** `volume()` (board) and the close-up hull must use the outfit's coat ramp. Long coats and skirts need their own hull or underlay so no background shows between the hem and the legs during the lunge and run. Keep the shoulder gusset.
6. **Hole scan every frame of every clip, per outfit** (section 1.8, `dev/holes.py` / `aoi_dev/holes.py`, 2x magenta). Long hems and hoods are the new risk.
7. **Long-coat rule:** Erik's "no coat tails / no split" correction was for Ryo's default gakuran. A tokkōfuku is long by design (and the old cbsets coat-tail flaps were called rough). Confirm the coat length and motion with Erik on the first long-coat set before building the others.
8. **Controller:** add `root.P2_OF = function (ch) { var c = root.FFF_CBSETS, k = c && c.setOf(ch); return k && root.P2_OUTFITS && root.P2_OUTFITS[ch] && root.P2_OUTFITS[ch][k] || null; }`.
   - Read it once per `L.start()` in `p2_live` / `p2_aoi_live` and once per `perform()`, never per frame.
   - `p2_ctl.js` `sync()` should also restart the hero when the outfit changes mid-battle (unlikely, but `ofSync` exists).
   - Any set without an outfit falls back as in 9.1 (old uniform sprites), not to the school figure.
9. **Perf:** the outfit is a palette swap plus a few paths, so there are no new loops or bitmaps. Kanji, crests and the fox mask can be pre-rendered once per outfit to a small offscreen canvas at `start()` and drawn with a transform.

### 9.4 Per-uniform review workflow (section 6, per set)
For each set, send Erik through the main bot:
1. a **stand sheet** (guard, idle, hurt, victory) next to the `cbsets/<set>` sprite and the default painted2 figure (`mksheet_stand.py` / `mksheet_aoi.py` with the outfit forced);
2. a **model consistency sheet** (`mkconsist*.py`) of the same outfit on the stand, the board and in the close-up;
3. **clips**: jab or slash, power, single, double, triple, finisher A and the ALL reel (`cap_p2.py` / `cap_aoi.py` with `ofWear` forced, then `mkvid2.py` / `mkvid_aoi.py`);
4. the hole-scan result and fps.

Wait for his notes and apply them literally. Do the first set fully (both heroes) and get Erik's OK before batching the rest.

### 9.5 Tests to extend
- `tools/p2battle/t_battle.py`: run the 73 checks once per outfit (equip with `C2TEST.wear(set)` or `ofWear`). Add checks for:
  - the painted hero starting with `P2_OF(ch)` equal to the set;
  - `#pFig` hidden only while the painted outfit is live;
  - the fallback for sets with no outfit (old `cb_*` sprite visible, painted2 off);
  - unequipping back to the default figure;
  - `FFF_P2_OFF` still restoring the uniform sprites.
- `tools/cardsets/test_cardsets.py` and `tools/tourney/unisets/test_unisets.py` must still pass. School-uniform fights must stay pixel-identical.
- Heat and perf: `tools/sun2int/run_heat.sh` (4x CPU, DPR 3, `slowmo/sh.py perf`, interleaved against live) with the heaviest outfit equipped (long coat + hachimaki). Targets: no segment below live, no hang.
- Smoke: `tools/cleanup/smoke.sh`, plus the markers check `tools/markers/check_markers.py`.

### 9.6 Pipeline
1. Edit `tools/p2battle/src`, adding any new file to `ORDER` in `inject.py` (before `p2_ctl.js`).
2. Run `prodpatch.py` and `sfxpatch.py` (both idempotent).
3. Run `inject.py` to rewrite the block between the `@@FFF_P2` markers in `index.html`.
4. Run t_battle, smoke and heat.
5. Bump the version **once**, at integration (`FFF_BUILD`, `.vtag`, `#ver`), add a HANDOFF entry, and publish only with Erik's explicit OK.

Rules for every step: one worktree per job, the load gate 6, never touch `index_fffonly.html` / `page.canvas.tsx.txt`, and `git add` only specific files.

---

## 10. Tips for specials and signature moves

Build on section 5 (the step by step) and the planned shot maps (Ryo's 7, Aoi's 5).
- **Escalate. The last hit is the hardest.** Each beat should get bigger than the one before: longer hit-stop (50 → 80 → 110 ms), bigger burst, more shake, a wider camera on the final beat or a cut to a low angle. Barrages (`r_hbar`, `r_krush`) keep small stops (≈40–60 ms) on the early hits, then hold on the last one. Never end on a weak beat.
- **Character grammar.**
  - Ryo = **weight**: planted feet, hips first, a visible wind-up, the body following through past the contact, big hair whip, fox-fire orange. He is a street fighter (Yusuke feel), with no Spirit Gun or finger-beam poses.
  - Aoi = **stillness, then speed**: a held kamae or iai crouch with almost no motion, then the cut in very few frames, a line of light, and a calm re-sheath. Cyan only, never orange. Keep her first cel prototype's beats (run-up, iai crouch, step-through draw cut, sheath).
- **Camera grammar.**
  - Over the shoulder, back-turned. The face is never shown (it is portrait only).
  - Push in on the wind-up, cut on contact (`'cut'` keys), and give the final hit a different angle (low for an uppercut or rising cut, high for the ground pound `r_fault`).
  - Use the white-flash cut to return to the board. Keep the 190 ms run-up / ~250 ms push-in / `CUT = 375` rhythm so every shot feels like one family.
  - Draw the foe taller in close-ups rather than shrinking the hero.
- **Hit-stop and FX scale with the hit.**
  - Board: 75 ms for jabs, 120 ms for power. Close-ups: 50–110 ms per hit.
  - Burst size, flash strength (0.3 jab / 0.6 power) and shake should follow the card's damage tier.
  - Signature accents (ground crack, flame ring, shard guard-break, moon-arc trail) go in `p2_fx.js` in the hero's colour. The enemy aura stays behind the hero.
- **Keep the figures solid.** Every new pose (headbutt, kick with leg IK as the "fist", overhead smash, jodan kamae) gets the 2x magenta hole scan on every frame. Extreme twists are where `volume()` and the gusset get tested. Kicks need a hip and crotch fill. Keep BUILD untouched, and never widen it to hide a hole.
- **Perf budget (learned from the v6.5.70 fix).**
  - Run at 60 fps with **no new always-running loops**. A strike's rAF lives only for the strike, and the stand is the only persistent loop.
  - Size canvases to the figure box, not the stage, and keep `shadowBlur` / glow on that box only.
  - Do no board work while the opaque close-up covers the board.
  - Freeze the stand (draw once, stop rAF) when a full-screen filtered layer is up (victory `vfinal`). Repainting under CSS filters was the 3 fps victory bug.
  - Keep the adaptive resolution (`P2_OTSRES` 2 → 1 → 0.75 → 0.5, board 1x on slow devices).
  - Preload art at idle time (`P2_PREP`, snapshot backdrop), never on the first strike frame.
  - Long specials stretch the slow segments: the 2.2 s finisher made the battle-start segment look slower than live. Keep specials ≤ ~1.6–2.2 s and measure them.
  - **Test under 4x CPU throttle** (`run_heat.sh`) against live before integrating.
- **Sound.**
  - Align the card's board-clip cues so the clip's impact cue lands on first contact (`sfxPlan`, `sfxpatch.py`).
  - Multi-hit specials need one cue per contact, or the recorded combo flurry, plus the transition whoosh.
  - Hit-stop must not desync the cue, so fire cues from the strike clock `tb(t)`, not wall time.
- **Safety.**
  - The kill switch `window.FFF_P2_OFF = 1` must fall back to the old clip for every new special.
  - Every strike promise resolves through the watchdog (`setTimeout(dur + 2000)`). Hidden tabs and draw exceptions finish at once, each hit is applied exactly once, and the clock waits on `FFF_HELD`.
  - A new kind must be added to `perform()`'s switch and to t_battle's expected kinds.
- **Review with Erik before integration.** Write a beat sheet with him, then send prototype clips at real speed (each move on its own plus the ALL reel), the hole-scan result and fps. Apply every correction literally. Integrate only after his OK.
- **Erik's art rules (section 7, non-negotiable).**
  - Code-painted only: no GenerateImage, nothing from `art/_unused_generated_DO_NOT_USE`.
  - Heroes back-turned, with the face only in the portrait.
  - Slim build, shorter than the foes, one model everywhere.
  - Hurt = holding the stomach, victory cool with the head visible.
  - No gold unless the outfit's design has it.
  - Uniforms (section 9) use the same rules and must look the same in specials as in the basic strikes.
