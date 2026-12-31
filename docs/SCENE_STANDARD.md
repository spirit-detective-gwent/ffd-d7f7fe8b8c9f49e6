# Scene Standard: The Blade and the Flame

The single reference for every cutscene and world event: scripted street takeovers, boss intros, finishers and signature moves, beatdowns, clinic and kitchen scenes, bond-moment outcomes, anything where the game takes control and plays something out. Erik asked for it on Dec 14, 2026 (t2479u): he should never have to ask for "better quality" or "animate it more" again.

**Run the checker before showing Erik any scene:** `python3 tools/scene_check/scene_check.py --scene <id>` (see `tools/scene_check/README.md`). A scene is declared in `tools/scene_check/scenes.json` first (its beat sheet), then built, then checked. Reference scenes: `--refs`. Everything declared: `--all`.

Tags: **[auto]** = scene_check verifies it (PASS / FAIL / WARN). **[manual]** = needs eyes (section 8 lists them; the checker prints "Needs eyes" with stills for the Ch2 scenes).

## 1. The bar: four reference scenes

Erik named them (t2479u). Every new scene must feel like these, not like the scenes that made him ask for more.

| Reference | Why it is the bar | What scene_check measured (Dec 15, 2026, 390x844) |
|---|---|---|
| **Double Fierce, "Burn the Line"** (Ryo + Aoi double move). The top reference. | A cut-in, a long charge with fire and sound, both fighters slash and punch through the line, the foe goes down. Every beat has motion and a sound. | 10.8 s; 28 distinct sound cues; moving share 100% in the charge, 67% in the strike (hit-stop frames), 64% in the KO; screen shake on charge and strike. |
| **The pole takeover** (a lantern pole claims a street's citizens, GGD-352 / GGD-385). | Residents stop, a sparkle stream pours from the pole into each one, they freeze, glow and turn, the boss talks, the crew walks off. A cinematic with its own camera, panning, sounds, and a skip control after the first view. | 25.8 s; sounds rumble, whoosh, gong, blip, tap; camera pan in the talk; 33% frames change in the first beat (a 0.6 s ramp), 72% in the exit. Two beats are declared holds (section 5). |
| **Gouki lifts and drains the students** (Ch1 gym finale, the `gkR2Show` drain show). | Real stakes on screen: three kids hang in the air, the drain streams, the bleachers go quiet. The animation IS the story. | 104.5 s from the round-one win to the loop fight. Drain show 12.5 to 21.4 s (8.9 s): 73% of frames move, camera pans, shake on the seal flare, sounds rumble, swirl, charge, tick, boom, shatter, gong; Tap to skip ends it in 0.14 s. Kids lifted 93% moving, bond card 83%, the outcome 89% with 17+ Gouki poses, the clash 100%. Poses: Gouki 22, Aoi 13, Ryo 5, lifted kids 5. Known weak spots (P5): the stagger is shot wide (6% motion), Aoi slides 86 px in one pose, the result-card art is upscaled (1.34). |
| **The alley beatdown** (guards punch Ryo and he falls). Reference for **hits and reactions only**: Erik said Ryo's poses there could be better. | Four guards swing, Ryo reacts and goes down, shakes and punch sounds land on each hit, the camera follows. | 70.3 s with dialogue; 33 distinct poses on each guard sprite, 9 to 12 on Ryo; brawl sounds are `fist` and footsteps only (a thin sound set); camera pan and shake; no Skip control (P2). |

What they share, and what the rules below turn into checks:
1. Something moves in every beat. 2. Poses change (real frames), they are not slid or rotated. 3. Hits connect and the other side reacts. 4. Every big hit has a sound. 5. The camera works (pan, push, shake). 6. Close-ups are sharp on a phone. 7. Nothing hides the people or the action. 8. It has a known length and ends cleanly.

## 2. Rules

### S1. A declared beat sheet  [auto]
- Before building, write the scene's beats in `scenes.json`: an id, what plays, the **start event** (a game event name, see `FFF_UI.ev`), the sound cue(s) that must play, the minimum number of poses, whether the camera moves.
- A scene with no beat sheet FAILS. A beat that never starts (its event never fires) FAILS: the declared sheet must match what plays.
- A beat is 0.6 s or longer. Fold two shorter moments into one beat rather than judging 8 frames.

### S2. Motion in every beat  [auto]
- Movement is measured from the real screen (frame differences on a 98x211 grayscale copy, dialogue frames excluded). A beat needs **60%** of its frames to show movement. A beat that asks for less than 50% must give a **reason**; it is printed in the report.

### S3. No stills over 700 ms  [auto]
- The longest stretch of frames with no meaningful change is **700 ms** (plus a documented 50 ms sampler tolerance). Frames with the dialogue box on screen are excluded (the player is reading).
- A beat may declare a hold: `still_ok_ms` with a required `reason`, capped at **3000 ms**, only on a beat that is in the beat sheet. Every used hold is printed as an EXEMPTION in the report. The global 700 ms rule is never loosened.
- A hold should be rare and meant (a held look before a hit). A hold that only exists because nothing was animated there is a polish candidate and must say so in its reason.

### S4. Real animation, not slides  [auto]
- A sprite that travels more than **24 px in 900 ms in one unchanged pose** is a slide and FAILS. Walk, hit, fall and kneel use real poses (`min_poses` per beat).
- No rotation or squash standing in for a pose (floating fists, a body tipped over like a plank).
- A limp body carried or lifted (Gouki's kids) may be declared `slide_ok` with a reason; it is printed.

### S5. Hits connect, and the other side reacts  [manual + auto cue]
- A punch, kick or cut ends on the target, on the same frame as the target's reaction pose, the sound and the shake. No fist stops in front of a body. No sword swings at air.
- The target reacts (stagger, fall, kneel) with its own poses. [manual: section 8; scene_check only proves that poses change and a sound fires.]

### S6. A sound for every big hit  [auto]
- Each beat lists the cue names that must play (`AU.play` names, regular expressions allowed, WebAudio one-shots count as `~webaudio`). The scene also lists the cues it must contain overall. A beat that declares a cue and does not play it FAILS. [Whether every hit has its own sound is manual: the checker proves the declared cues play.]
- A sound that plays just before its start event is logged still counts (150 ms lead).

### S7. Close-ups are sharp  [auto + manual]
- Any picture that fills 25% of the screen height and at least 25,000 CSS px squared on screen is a close-up. It needs **at least 1.5 source px per screen px**; **3 is phone-sharp** (an iPhone 15 draws 3 px per CSS px). Upscaled art FAILS.
- World-layer props and floor tiles (`c2prop`, `g5bag`, canvases) are judged by `building_check` (Prop readability), not here.
- Painted art only: no crude primitives (flat boxes, plain circles and arcs) standing in for a person, a weapon or a prop. [manual]

### S8. Readable at 390x844  [auto + manual]
- The recorder plays the scene in a 390x844 window. Nothing a person or the action needs may be covered by a prop, a banner, a result card or a sting. [manual: section 8; the stills in `prep/scene_std/ref/` are the evidence.]

### S9. Skippable  [auto]
- A skip control (Skip, TAP TO SKIP) must be offered and tapping it must end the scene within 2 s. A scene that is only skippable after the first view (GGD-352) declares `skip.first_view_only` with that reason; it is printed. A scene that cannot be skipped at all FAILS unless it declares `skip.exempt` with a real reason (a one-time story scene is a real reason; a scene that replays on every loss is not). The skip test plays the scene a second time; `skip.args` can mark the first view as seen.

### S10. A known length  [auto]
- Every scene declares `max_ms`. Longer FAILS. A scene with a long talk declares the length of the whole thing and the beats within.

### S11. Clean: WAAPI, finite, removed  [auto + manual]
- Effects use WAAPI (`Element.animate`) or finite CSS. **No per-frame loop that keeps running** after the scene (`requestAnimationFrame` chains must end with the scene).
- After the scene: no infinite animations left running and no scene elements left on screen. [auto: the recorder counts them.] A rAF loop inside the scene that ends with the scene is fine (the pole's sparkle canvas runs 7 s at most).

### S12. Follows the other standards  [other checks]
- Dark PG-13; Ryo talks like Yusuke; plain everyday words (`docs/STORY_BIBLE.md`, `story_check`). People, enemies and bosses follow `docs/PEOPLE_STANDARD.md` (`people_check`): no sprite smaller than Sota, three close-up faces per enemy, no grit face on enemies.
- Buildings and props in the scene follow `docs/BUILDING_STANDARD.md` (`building_check`).

### S13. Bond-moment scenes also pass scene_check  [auto]
**Every bond moment's outcome scene (Ch1 `gk_stands`, the seven Ch2 moments, and any later one) must also PASS scene_check, on top of `bond_check` and `docs/BOND_MOMENT_STANDARD.md`.** Declare each moment's outcome animation as a scene in `scenes.json` with its beat sheet. Bond_check proves the stake, the odds and the stored outcome; scene_check proves the animation plays out.

### S4 extension (GG-276). No stretched or squashed actors  [auto, DOM sprites]
- Walks, including **hurt walks**, use real walk-cycle frames. A sprite is never stretched or squashed to fake a pose or a fall.
- The recorder stores, for every tracked DOM actor sprite on every sample, the **source aspect** of the art it shows and the **aspect it is drawn at**. Source aspect: \`naturalWidth / naturalHeight\` for an \`<img>\`/\`<video>\`; for a background spritesheet, the sheet aspect corrected for non-uniform \`background-size\` (a frame keeps the sheet's proportions when the sheet is scaled evenly; \`auto\` / \`cover\` / \`contain\` scale evenly). Drawn aspect adds the element's own scale. Rotation (a lying body turned 90 degrees) and mirroring (\`scaleX(-1)\`) do not count as distortion.
- **FAIL** when the drawn aspect differs from the source aspect by **more than 10%** on 2 or more samples in a row inside a beat. A deliberate distortion may be declared \`distortion_ok\`: \`[{"who": "regex", "beat": "optional", "reason": "..."}]\`; it is printed as an EXEMPTION, and one without a reason FAILS.
- Canvas caveat: same as the slide check (section 8, item 7). Actors drawn on a canvas are not DOM sprites, so the aspect guard cannot measure them; they are judged by frame differences and by eye on the beat stills.

### S14. End-state continuity, including re-entry (GG-276)  [auto when declared]
- When a scene ends, the room keeps the scene's final beat: a **defeated boss stays down**, an **opened lift or shutter stays open**, and **no stray standing crewman snaps back in**. The same holds when the player leaves and comes back (re-entry).
- A scene that changes the room declares an optional \`end_state\` block in \`scenes.json\`:

\`\`\`json
"end_state": {
  "js": "(function(){ var e = c2S().e; return { boss_down: !!e.masa_down, lift_open: !!e.masa_lift_open, standing_crew: document.querySelectorAll('.wsp.c2npc.standing').length }; })()",
  "expect": { "boss_down": true, "lift_open": true, "standing_crew": 0 },
  "settle_ms": 1800,
  "reenter_js": "(function(){ /* leave the room and walk back in, the player's way */ })()",
  "reenter_wait_ms": 1500,
  "reenter_expect": { "boss_down": true, "lift_open": true, "standing_crew": 0 }
}
\`\`\`

- \`js\` returns an object of room-state values. scene_check reads it **right after the scene finishes** and **again after the settle** (\`settle_ms\`, default 1800). When \`reenter_js\` is declared, it runs that hook after the settle, waits \`reenter_wait_ms\` (default 1500), and reads the state again (\`reenter_state_js\` if the re-entered room needs a different reader).
- Every key in \`expect\` must match exactly at each point (\`reenter_expect\` replaces \`expect\` for the re-entry read when given). A mismatch, a missing key, a reader error, or a scene that never reached its end FAILS. Use the persisted story flags and the live DOM actors, so a snap-back of either is caught.

### S15. No phone-call banners or toast shortcuts for story beats (GG-276)  [auto when on + manual still audit]
- Story handoffs, briefings and boss-defeat transitions play out **in-world with real character poses and transitions**. A blue phone-call banner, the radio strip (\`#nsRadio\`, for example "Nails wants you at the booth"), or a toast popup never replaces a real character beat.
- The check is on when the scene declares \`"no_story_banners": true\`, and **by default for every new Chapter 2 scene** (tier \`ch2\` added after GG-276). The seven scenes declared before GG-276 keep their current verdicts unless they declare it. \`"no_story_banners": false\` turns it off.
- [auto] The recorder notes visible phone-call / radio banners and toasts (\`#nsRadio.on\`, \`#radio\`, \`.phone\`, toast elements) on every sample, and scene_check reads them again right after the scene, after the settle, and after re-entry. The game's \`radio:<who>\` events count too. Any hit during or immediately after the scene FAILS.
- [manual] **Key-beat still audit:** before PR review, compare the key beat stills (the contact strip and beat stills scene_check saves) with the dialogue script. If the text says a character is kneeling, slumped, down, or holding something, the rendered pose and the room must show it (section 8).

### S16. Scripted vehicle heading vs facing (VEH_FACE, Erik t2702u, Dec 19, 2026)  [auto]
- Any scripted vehicle ride whose travel vector is predominantly vertical (|dy| > |dx|) must use a declared rear-view (north / away, dy < 0) or front-view (south / toward, dy > 0) vehicle+rider asset, never a side-view sprite; side-view (world/props/bike_rider.webp) is strictly east/west (|dx| >= |dy|). The rear-view rider is scaled to the standing rider's real size in the scene (t2703u).
- [auto] `python3 tools/scene_check/vehicle_facing_check.py` reads the declared `VEH_VIEWS` registry, runs `vehView(dx, dy)` on probe vectors, checks every scout ride (scoutGo and scoutCinematic in all street-engine copies) picks its view from its travel vector, checks each street's scout ride vector against the required view, and checks the declared assets exist on disk. Without `--static-only` it also plays the Minato-sō alley cinematic live and reads the riding bike's `data-veh-view` and frames. `--self-test` proves it fails when a vertical ride uses the side-view sprite, when front and rear are swapped, when a rear asset is missing, and when a south ride has no front-view art.
- Applies to Chapter 2 and later scripted vehicle rides. Chapter 1 is locked and has no scripted vehicle rides.

### S17. Scene-door rule: during a scripted scene the door code never re-places actors (GG-419, Ernest, Dec 30, 2026)  [auto]
- **Normal doors keep the door-hold.** On an ordinary door or room entry, `doorHold` still runs `doorSettle()` (Aoi lands on her follow spot) and `doorPinAoi()` before the black lifts, exactly as before.
- **During a scripted scene, the scene owns placement.** When a scene carries the party through a fade (for example the Ota carry into the Hallway, `opnHall`, and into the Nurse's Office, `opnIntoNurse`), the scene sets `W.sceneDoor = 1` before its fade. While `W.sceneDoor` is set, `doorHold` skips `doorSettle()` and `doorPinAoi()` (it only refreshes the camera), so the door code never moves Ryo, Aoi or any scene actor away from the spot the scene placed them on. The scene places every character at its position and starts its walk **under the black**, before the fade lifts, so nobody lags or snaps in after the reveal. The scene clears `W.sceneDoor` when it ends, and normal doors own placement again.
- Cause: on the Ota carry, the door-hold moved Aoi to a stale trail spot under the black in the Hallway, and `doorPinAoi` held her at the door spot in the Nurse's Office while the carry walked off, so she snapped into place a moment after the fade lifted.
- [auto] `python3 tools/scene_check/scene_door_rule_check.py` checks that `doorHold` consults `sceneOwnsDoor()`, that both `doorSettle()` calls and `doorPinAoi()` are skipped while a scene owns placement, that `opnHall` and `opnIntoNurse` claim ownership before their fade, that the carry walks start under the black, and that ownership is released at the end of the office carry.


### S18. Mizuno Library Boss Fight Mechanics (`MIZ_CFG`, Dec 31, 2026)  [auto: `tools/scene_check/mizuno_phase2_rules_check.py`]
- **No Phase 1 HP floor:** Mizuno (`mb_lib`, 68 HP) triggers Phase 2 when his HP drops to `<= 34` (`MIZ_CFG.p2Threshold`), starting Phase 2 at his actual remaining HP (no clamp). If Phase 1 damage reduces him to `0`, Phase 2 is skipped and victory / post-fight flow runs normally.
- **Last-second Punish only:** Breaking the Spirit Crack on the player turn while the Silence banner shows `NEXT TURN!` (`mizSilenceBannerState().dueNext`) sets `MZB.punish = true` and shows `VULNERABLE — PUNISH! (+6 DMG)` for his 2 kneel turns. Breaking it earlier (`IN 3 TURNS` / `IN 2 TURNS`) still kneels him for 2 turns with normal damage and no Punish bonus.
- **Guard-Break on Detention Slam:** Playing a **fresh Guard** on the player turn immediately before Detention Slam (at 2 Red Marks, when Slam is due next enemy turn) triggers **GUARD BREAK!** — 0 HP damage, Red Marks clear to 0, and Mizuno skips his next enemy turn (free turn; Silence timer pauses during the skipped turn). Leftover Guard from an earlier turn does not trigger Guard-Break.
- **Recovery turn:** After Silence in the Stacks or a landed Detention Slam (not a guard-broken Slam), Mizuno spends his next enemy turn **Recovering…** (no attack, no Red Mark, Silence timer pauses during Recovery). This guarantees Silence and Slam never land back to back.
- **Truthful banners:** `#mizTell` always reflects the exact next enemy turn: `SLAM NEXT TURN!` only appears when Detention Slam will actually fire on the next enemy turn (switching to `AFTER RECOVERY` or `AFTER SILENCE` when delayed, and hiding while kneeling). `SILENCE IN THE STACKS` shifts its countdown by +1 while Recovery or Guard-Break is queued.

## 3. Declaring a scene

See `tools/scene_check/README.md` for the full schema. In short:

```json
"my_scene": {
  "tier": "ch2", "title": "Short plain title",
  "setup": "hunt", "args": {"beat": "enf"},
  "done_ev": "world:int:c2_gym", "done_pad_ms": 100, "max_ms": 40000,
  "snd": ["fist"],
  "beats": [
    {"id": "approach", "what": "the guards close in", "from": "world:chb:enf:lose", "min_moving": 0.5},
    {"id": "brawl", "what": "guards swing, Ryo is hit", "from": "world:g38t:clash:brawl", "snd": ["fist"], "min_poses": 3, "camera": "shake"}
  ],
  "skip": {"exempt": "reason", "first_view_only": "reason"}
}
```

## 4. Exemptions: the rules for breaking a rule

An exemption is allowed only when it is **declared in the scene's own entry, has a real reason, and is printed in the report** (the line starts with EXEMPTION). The ones that exist: `still_ok_ms` (cap 3000 ms), `min_moving` under 0.5, `slide_ok`, `art_ok`, `distortion_ok` (GG-276), `skip.exempt`. The checker FAILS an exemption without a reason. An exemption is a debt: the reason names what would remove it (a patch note in `prep/scene_std/patch_notes/`). Never loosen a threshold globally to make a scene pass.

## 5. Calibration (why 700 ms and 60%)

Measured on the pole scene (Dec 15, 2026): a frame pair of a static hold differs by a mean of about 0.2 grey levels (rain and glow only), dialogue frames by 1 to 1.5, motion frames by more than 2. The pixel test is "0.25% of pixels moved by 14 grey levels, or the mean moved by 0.45". Sparse effects (one small sparkle) score as still, which is the point: a viewer would not call it motion either.
The first reference run flagged real weaknesses in the reference itself: the pole's sparkle stream starts with one sparkle (a 765 ms near-still, patch note P1), and the quiet settle after the claim holds 2.8 s with only ambient light (a declared hold; a small resident reaction would be better).

## 6. Lessons from the feedback log

Erik's playtest notes (`docs/FEEDBACK_LOG.md`) that a scene must not repeat. Source entries are listed so they can be checked.

| Lesson | Source entry (FEEDBACK_LOG) | Rule |
|---|---|---|
| A pickup needs a real bend-over animation, not a pop. | 2026-12-13, Ryo's Kitsune BOY pickup (GGD-310 v3 `3de94d1c`, t2242u) | S4 |
| Painted art only, no crude Canvas primitives (the bowl was an empty bowl until it was painted with real liquid). | 2026-12-13, Kame-jii's flashback bowl (GGD-310 v4/v6 `f97ef913` `5097b1d8`, t2252u) | S7 |
| A close-up has the right proportions (a Game Boy is a portrait handheld) and no fox or "Fox Fire" branding. | 2026-12-13, Kitsune BOY close-up (GGD-310 v5 `86e194b6`, t2257u/t2259u) | S7 |
| Actors finish what they started: Aoi sheathes and stands when Genji walks up; guards leave along open pavement, never through Lucky 7. | 2026-12-13, Clear the Block (GGD-308 v3 `f49c605c`, t2236u) | S4, S5, S8 |
| Real moves for finishers (collar grab and reap, flying kick), not a generic hit. | 2026-12-13, Cheap Shot follow-ups (GGD-334 `8e4918ab`, t2168u) | S4, S5 |
| Nobody smaller than Sota on screen, no legless or half-clipped seated sprite in a scene. | 2026-12-13, Ch2 citizens (GGD-348 `ad43f6ef` `d80f2846`) | S12 |
| Feedback shown as powder (spirit dust), not orbs. | 2026-12-13, Essence feedback (GGD-362 `4441e262`) | S7 |
| Possessed people look controlled (no smiles, glowing purple eyes, faint threads): a takeover scene shows it. | 2026-12-14, Possessed portraits (GGD-320, v2 busts) | S12 |
| The food games were praised as the model: you can genuinely miss, a perfect needs skill, the pictures are painted. | 2026-12-14, Eating minigames (GGD-378 `b75d2d5e`) | S7 |
| Door and room cuts need a fade and a door sound; no hard cuts. | 2026-12-13, Masa's depot (GGD-339 `4e21848f`, GGD-356) | S6, S8 |

Lessons from chat, not yet in the log (add them as rows, with their task links): the Ban scene (Dec 14, 2026) first had a four-guard beatdown with floating fists, bad kneeling and a fake sword on Aoi; the pole scene (Dec 14) needed Erik to spell out the animation level. Both became S3, S4, S5 and S6.

## 7. How this checker was proven (reference run, Dec 15, 2026)

See `tools/scene_check/README.md` section "Calibration" and the stills in `prep/scene_std/ref/`. Results are in section 9.

## 8. Not automatable, reviewed by eye

scene_check cannot see these. Every new scene is reviewed against this list, with stills, before Erik sees it:
1. **Pose quality.** Whether a pose looks right: Ryo's alley poses (Erik: "could have been better"), a kneel that kneels, a fall that falls. The checker only proves that poses change.
2. **A hit visibly connects.** The fist lands on the body on the reaction frame, the sword touches. Only a human sees a floating fist.
3. **Hand-drawn art versus code-drawn art.** A code-drawn shape standing in for a painted prop or person (the crude primitives rule). The checker finds low resolution, not crudeness.
4. **Tone and voice.** Dark PG-13, Ryo talks like Yusuke, plain words: `story_check` catches words; a person judges tone.
5. **Sprite size against Sota.** `people_check` does this for registered people; a scene's own props and costumes need a look.
6. **60 FPS on a phone.** The recorder samples about 15 to 20 times a second on a desktop browser. Phone frame rate is judged by playing the scene on a phone.
7. **Slides inside canvas-drawn scenes.** The slide check reads DOM sprites. A scene drawn on a canvas (the card battles, particle FX) is only judged by its frame differences and by eye. The same goes for the S4 aspect / distortion guard (GG-276): it measures DOM actor sprites only, so stretched or squashed canvas-drawn actors are caught by eye on the beat stills.
8. **Covered people.** Whether a banner, prop or result card covers a person or the action. Read the stills.
10. **Key-beat stills against the script (S15, GG-276).** Compare the key beat stills with the dialogue script before PR review: if the text says a character is kneeling, slumped, down, or holding something, the rendered pose must match, and the room must match the beat (no closed shutter behind a line about the open lift). Also check that no story beat is carried by a phone-call banner or toast.
9. **Whether a hold is meant.** A declared hold with a reason is allowed; whether the reason is honest is judged by eye.

## 9. Results of the first reference run (Dec 15, 2026)

Site: frozen copy of index.html (md5 6777e456, HEAD bff0d07c); 390x844; stills in `prep/scene_std/ref/`; raw runs in `prep/scene_std/runs_final/`. `python3 tools/scene_check/scene_check.py --scene ID` reproduces it.

| Scene | Tier | Verdict | Length | Main reasons | Exemptions used (printed) |
|---|---|---|---|---|---|
| double_fierce (Burn the Line) | reference | **PASS** | 9.6 s | Aoi slashes, Ryo cut-in and Burn the Line strike all move; beats start on their sounds (`from_snd`) because the damage events fire after the cinematic; 168 cues; skip works (1.0 s). | min_moving 0.4 on resolve: the greyed-out battle board while the KO lands is 1 s of the scene, and the motion is the board, not the move (reason printed; polish item). |
| pole_takeover_nails | reference | **PASS** | 25.5 s | skip works from the second view (0.79 s). | still_ok_ms 900 + min_moving 0.2 on thread_freeze; still_ok_ms 2900 + min_moving 0.2 on turn_settle; skip first_view_only. All have reasons; patch note P1 removes the first two. |
| alley_beatdown (Clear the Block loss) | reference (hits and reactions only) | **FAIL** | 70.3 s | no Skip control on a scene that replays (P2). Motion, poses (33 on the guards), sound (`fist`), camera all pass. | none |
| gouki_students | reference | **PASS** | 104.6 s | drain show 77% moving with shake and 10 sounds, kids lifted 92%, bond card 83%, outcome 91%, clash 100%; Tap to skip ends the drain show in 0.14 s. | min_moving 0.05 on stagger (wide camera, 7% moving), slide_ok on Aoi inside the stagger beat up to 100 px (86 px opening slide), art_ok on `div#rArt` (1.34): each printed with "Ch1 reference scene, left as is (Erik's quality bar), not loosened globally". Also still_ok_ms 1000 on drain (0.97 s hold before the seal flare) and slide_ok on the limp lifted kids. P5 is parked (Ch1, needs Erik's ask). |
| enforcer_loss (Alley Enforcer loss) | ch2 | **FAIL** | 18.4 s | no Skip control (P2). | none |
| block_win (Clear the Block, cleared) | ch2 | **FAIL** | 25.2 s | no Skip control (P2). Also: a cleared block plays the same loss beatdown (P4). | none |
| clinic_handwrap (CH2B6) | ch2 | **FAIL** | 10.5 s | the hand-wrap is told in text, not shown: 15 to 25% of frames move (need 60%), two small sprites face to face (P3). | skip exempt: one-time story scene |

Patch notes for the editor (in `prep/scene_std/patch_notes/`): P1 pole stream ramp and resident reaction, P2 skip on the Ban beatdowns, P3 show the clinic hand-wrap, P4 the cleared block plays the loss, P5 Gouki drain polish (PARKED: Ch1 is off-limits and Gouki is one of Erik's reference scenes, so it is not applied without Erik's ask).

The Gouki row comes from `prep/scene_std/runs_final_gk/` (Dec 15, with the fixed skip detector); the others from `runs_final/`.

## 10. Unfinished

- Nothing open. (Gouki students was unfinished until Dec 15: the setup now reaches the drain show; see the Lessons log.)

## 11. Lessons log

Dated rules: each is a mistake that cost Erik a message. Add new entries at the **top**, with the date, the cause and the rule it became.

- **Dec 19, 2026 (GG-276), the post-Masa scene.** Ernest's screenshots showed the defeated boss and a crewman standing upright beside a closed shutter while the text said he slumped, the boss sliding across the floor in a distorted pose, the room snapping back to the closed shutter and a standing boss after the scene, and a phone-call banner carrying the next story handoff. **Rule: S4 aspect guard, S14, S15.** Scenes are gated by `docs/BOT_PLAYBOOK.md` section 10. Chapter 1 stays locked.

- **Dec 15, 2026 (GGD-390), the Gouki reference finally recorded.** Cause: the test setup called `gkFight()` directly, which left the boss-entrance card (`bossEnt`) waiting; it fired after the round-one win with the rematch lines and replaced the mid-fight scene, so `gkR2Show` never ran. Found by logging the `scene()` call stack per tap. **Rule:** a setup plays the real entrance path the player sees and never calls a fight or cutscene function by hand. Also learned: (1) a skip control can be a full-screen `position:fixed` layer, so the recorder accepts fixed elements; (2) a skip can fire a different event from the normal end (`world:gkr2:skip`), so `skip.end_ev` lists both; (3) when a move emits its damage events after its cinematic, beats start on sounds (`from_snd`); (4) stills are taken only inside the middle of their own beat window and off the dialogue box, after the "strike" still landed on the greyed board. **Follow-up (Dec 15):** the three Gouki findings (stagger motion, Aoi's slide, the `rArt` sharpness) are not fixed, because Ch1 is off-limits and the scene is Erik's own bar. They are per-beat exemptions in `scenes.json` with the printed reason "Ch1 reference scene, left as is (Erik's quality bar), not loosened globally", and P5 is parked. `slide_ok` can now be scoped to one beat (`beat`) and a maximum distance (`max_px`), so the Aoi exemption covers only that 86 px slide. **Rule:** a finding in a Ch1 reference scene becomes a scoped, printed exemption, never a game fix or a global threshold change.
- **Dec 15, 2026 (GGD-390), the first scene_check run.** Findings: (1) the pole's sparkle stream is nearly still for its first 0.6 s (patch note P1); (2) the pole's quiet settle is a 2.8 s hold with only ambient light; (3) "Clear the Block" plays the loss beatdown even when the block is cleared (`bWon` only changes a counter), so a win and a loss look the same; (4) the three Ban beatdowns have no skip control and replay on every loss (P2); (4b) the clinic hand-wrap is narrated, not shown (15 to 25% of frames move; P3); (5) the world-layer props in the street (`c2prop`, 0.7 to 0.99 source px per screen px at the camera zoom) and the gym punching bag (`g5bag`, 1.35 to 1.44) are drawn below 1.5 source px per screen px; they are judged by `building_check`, not scene_check, so they are logged here as a finding for the building standard. The checker had to learn: a sound logs just before its event (150 ms lead), a prop half off screen is not a close-up, and dialogue frames are not stills.
- **Dec 14, 2026, the pole takeover (t2479u).** Erik had to spell out the animation level. **Rule: S1 to S3.** Scenes are declared beat by beat with motion and sound before they are built, and checked by pixels.
- **Dec 14, 2026, the Ban scene (Ben/Ban; t2479u).** The first four-guard beatdown shipped with floating fists, bad kneeling and a fake sword on Aoi. **Rule: S4, S5.** Poses are real frames, hits connect on the reaction frame, and a weapon is a real prop. (The speech-to-text alias "Ben" means Ban.)
- **Dec 14, 2026, the alley beatdown (t2479u).** Reference for hits and reactions; Ryo's poses there could be better. **Rule:** the bar is the hits and reactions, not those poses; pose quality is a manual review item (section 8).

- **Dec 30, 2026 — Boss overworld VFX & portal scene-allowlist rule.** Overworld boss effects (Spirit Crack `.p1-crack`, `.p1-aura`, `.p1-sigil`, `.p1-prop`, and any portal/hole/boss prop) must declare an explicit `rooms` allowlist in `BOSS_P1_ACT` and refuse to spawn outside it. Cleanup (`bossPhase1CleanWorld()`) must sweep `#world` (covering both outdoor `#wsp` and interior `#wisp`) and cancel pending timers, and `intClear()` must call it on every interior transition so no boss prop can ever leak into another room (such as the School Hallway near the Nurse's Office). Enforced by `tools/scene_check/boss_p1_scene_leak_check.py` in `release_gate.py`.
