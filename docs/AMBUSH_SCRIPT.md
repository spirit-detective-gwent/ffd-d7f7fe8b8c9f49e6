# Ambush and Alley Cat move script (v5)

Source of truth for the six redone moves: ryo_back, ryo_front, aoi_back, aoi_front (ambush engine FFF_AMB2) and ryo_alley, aoi_alley
(Alley Cat engine FFF_TD3 / TD2). Frame numbers are rig story frames (30 fps before slow-mo). Enemy reaction keys live in the @@REACT v5
block of index.html (root.FFF_REACT); references per move are in tools/ambredo/REFS.md. In the four ambushes the KO fall (from the
later of the reaction start and the KO hit to the last reaction key) plays at half speed (cfg.slo 0.5) so it reads; hit frames and hit cues
are unchanged, the ambush ends about 0.2 to 0.4 s later.

## Rules

a. **Hero size.** Ryo and Aoi stay exactly their current in-game sprite size and draw scale in every move frame. Standing frames match the
   in-game standing sprite height within 1 px (Ryo 83.4 px, Aoi 77.0 px at sprite scale 1); crouch, lunge and kneel poses use the same scale, so
   head size, limb length and body width match the normal sprite. Enforced in code by @@HEROSIZE (FFF_HERO_H, F.HSC) and checked by
   tools/ambredo/scale_check.py (fails above 1 px standing height / 2 px head height).
b. **Every hit lands on the body.** The enemy reacts clearly to every hit and his body moves from it: head snaps, torso folds or twists, arms
   fly, knees buckle, he staggers, is lifted or spun. No hit leaves him standing still.
c. **Falls are continuous and end flat.** A fall is one continuous, physically believable motion that follows the direction and force of the hit
   (no swap to a laid-flat walk frame, no teleport), and ends with him lying clearly flat on the floor: on the floor plane, contact shadow
   touching, body length in proportion to his standing height.
d. **Each move has its own reaction.** No two moves share the same reaction or fall; each is drawn from its own reference (REFS.md).

Standing rules still apply: hero visible the whole move; enemy participates, never a stiff plank; no fades; flashes warm and capped at about
0.28 alpha, never white; no decorative FX (rings, starbursts, slash lines, flame FX, name cards); non-lethal; Aoi's sword stays sheathed and her
face visible; outfits only; shading and outline like the normal character art; hit-stop, push-in and shake are fine. Alley Cat timing, reach,
HP table, slow-mo and hit-cue timing are fixed. No Chapter 3 enemies. sprite_check C1 to C13 0 FAIL, no exemptions.

## ryo_back: Ryo BACK lariat, stealth knockout from behind (ref: Days Gone stealth takedown)

| beat | frames | Ryo | enemy body |
|---|---|---|---|
| 1 approach | 0-9 | creeps in low behind him, arm cocked | standing, unaware, idle sway |
| 2 HIT lariat | 9-12.6 | forearm swings into the back of his neck | head snaps down onto his chest, shoulders hunch, knees start to go |
| 3 drop | 12.6-17.0 | follow-through, stays balanced behind him | legs go first: drops straight down, knees fold and hit the floor |
| 4 jolt | 17.7 | steadies | the knee impact jolts up through him, head bobs |
| 5 topple | 19.4-22.6 | steps back, watches | slumps forward off his knees, pitches face-first, legs slide back |
| 6 settle | 23.4-26 | stands cocky | small rebound of the body, settles face-down flat, head turned to the side |

## ryo_front: Ryo FRONT CQC gut-punch combo and slam (ref: MGS V CQC throw, judo o-soto-gari)

| beat | frames | Ryo | enemy body |
|---|---|---|---|
| 1 close | 0-12 | closes the gap in a guard | squares up, hands rising |
| 2 HIT jab | ~14 | jab to the face | head rebounds back then forward, half step back |
| 3 HIT chest shot | ~22 | rear straight to the chest | folds over the fist, arms come forward |
| 4 HIT hook | ~30-33 | rising hook | lifted onto his toes, head thrown back (survivable ambush cuts to battle here) |
| 5 HIT hammer (lethal) | 48-49 | hammer down / drive through | |
| 6 blow-back | 50.2-53.4 | holds the follow-through | blown back off his feet, head whipped back, flat in the air |
| 7 slam | 55.0 | stands | lands back-first, slammed onto his back |
| 8 rock | 56.2-57.6 | | momentum curls his hips, legs rock up over him and slap back down |
| 9 settle | 58.4-79 | stands cocky | small bounce, head rolls to the side, lies flat on his back |

## aoi_back: Aoi BACK hilt + push-kick (ref: Muay Thai teep / push-kick to the back)

| beat | frames | Aoi | enemy body |
|---|---|---|---|
| 1 approach | 0-8 | slips in behind, sword sheathed | standing, unaware |
| 2 HIT hilt | 9 | hilt into the middle of his back | arches and locks up, head thrown back, arms spread |
| 3 beat | 10-18 | chambers the kick | frozen arch, shoulders shaking |
| 4 HIT push-kick | 19-21 | straight push-kick to the lower back | hips driven forward ahead of his shoulders |
| 5 launched | 22.2-24.6 | lands the kick, recovers | torso whips forward, two failing steps, the feet cannot catch up |
| 6 dive | 25.8-27.0 | watches | dives and belly-flops face-down |
| 7 slide | 28.6-37 | stands, face visible | slides on the floor, one knee drawn up, then lies flat face-down |

## aoi_front: Aoi FRONT spinning counter, hilt to gut and chin (ref: uppercut knockout)

| beat | frames | Aoi | enemy body |
|---|---|---|---|
| 1 his attack | 0-14 | low ready | winds up and lunges with a big committed swing |
| 2 dodge | 14-20 | steps off-line and spins around the swing | over-extends past her, off balance |
| 3 HIT hilt to gut | 21 | hilt into his gut | doubles over, arms fold in |
| 4 HIT hilt to chin | 26-27.2 | drives the hilt up through his chest/chin | head snaps back, arms fly out |
| 5 reel | 28.3-29.6 | holds the finish | reels back two steps, head still back |
| 6 knees go | 31.0-32.3 | | knees buckle, he twists toward the camera |
| 7 crumple | 33.6-36.6 | stands | topples sideways and crumples onto his side, knees bent, small bounce |
| 8 settle | 36.6-47 | | lies flat on his side |

## ryo_alley: Alley Cat Ryo hook, drape and slam (ref: judo ura-nage, slam and go limp)

| beat | frames | Ryo | enemy body |
|---|---|---|---|
| 1 dash | 0-8 | runs in | turns toward him |
| 2 HIT hook | ~10-14 | hook to the body | folds over the arm, head drops |
| 3 drape | 14-22 | carries him over the forearm | drapes limp over the arm, knees dangle, head hangs |
| 4 HIT slam | 23.2-24 | slams him down off the drape (slow-mo) | driven down back-first |
| 5 bounce | 24.9-26.0 | follows him down | bounce: legs jolt up, falls back with one knee up |
| 6 limp | 28.5-32 | rises | head lolls toward the camera, the knee slides out flat |
| 7 settle | 32-55 | stands over him | lies flat on his back |

## aoi_alley: Alley Cat Aoi strikes and leg sweep (ref: judo de-ashi-barai foot sweep)

| beat | frames | Aoi | enemy body |
|---|---|---|---|
| 1 dash | 0-20 | runs in | squares up |
| 2 HIT hilt strikes | 20-34 | sheathed-hilt strikes | head snaps and torso jolts on each strike, stagger back |
| 3 HIT sweep | 36-40 | low sweep through his ankles (hand cue 38.5) | feet swept out forward, he tips back |
| 4 airborne | 40-50.5 | follows through | feet fly up past his hips and over his head, body flat in the air |
| 5 land | 53.0 | stands | drops flat on his back from hip height |
| 6 bounce | 55.0-57.5 | | bounces, head rolls to the side |
| 7 settle | 57.5-99 | stands over him, face visible | lies flat on his back |

## v6 changes (Dec 16 2026)

- **ryo_back**: the enemy keeps facing away from Ryo (as in the live back ambush's approach) through the reaction and the fall. His knee-bend limit is raised for this reaction only (kneeMax / hipMax), so he drops straight onto his knees (his own kneel art, enforcer_down), rocks, sags forward and pitches face-first over about 12 frames (0.4 s), then lies face-down on his own lie art.
- **aoi_front**: the sideways topple bends at the hips and knees the whole way down. The straight diagonal frame is gone.
- **ryo_alley**: after the slam the enemy skids out from under Ryo, and Ryo eases about 16 rig units back off him from f24 to f27 and returns from f40 to f46. The bounce and the limp now read clear of his crouch, and both figures stay in view. Hit cues and Alley Cat parameters are unchanged.
- **Earlier hits** (acc accents): the jab, chest, hook and last straight in ryo_front, the gut hilt in aoi_front and both hilts in aoi_back each snap his head, fold his torso or buckle his knees for 3 to 8 frames.

## v6b changes (ryo_alley, ryo_back only)
- ryo_alley f38-44: from the slam (game frame 21.5) Ryo is drawn IN FRONT of the enemy (TD2.paint draws the enemy first); his pinning right hand is re-aimed at the enemy's reacted chest every frame (fixHand) so it stays on him through the skid; the skid is shortened to keep it in reach. Alley Cat parameters and hit cues unchanged.
- ryo_back f41-47: the kneel art is drawn in two parts (knSplit): the rear shin and shoe stay on the floor (counter-rotated flat, floor-clipped) while the body pitches forward about the rear knee; peak tip capped, so no leg lifts off the floor.

## Gang openers (Dec 17 2026, t4455u)

The gang opener moves (OPN table, FFF_OPN) play before the crew fight starts. Their gameplay is fixed and must not change with a redraw:
range 240 px (Grand Finale 300), 10 carried Spirit, 8 s rest, wave 1 starts at 80 % HP and can't Guard that round, Grand Finale adds burn
2 a turn x 3 on every man and stuns the lead man 1 turn. Targets: Ch2 crew men only, never giants, bosses, sub-bosses, lieutenants or
Ch3 enemies (c3_*, mb3_* stay untargetable and out of the checks until Ch3 is back on).

Rules a to d above apply to every opener frame, plus:
- No finger-pointing, no beam, no buckshot / shotgun spray (the old Hanabi read as a Spirit Shotgun).
- Whole move under 2 s from the tap to the battle cut-in; one brief slow-motion beat at most; hit-stop on contact.
- Every man reacts at the same moment but differently (stagger back, knees buckle forward, spun round), then falls in one continuous
  motion that ends flat, in his own outfit (hurt and turn frames come from the sheet he is wearing, e.g. c2_bosoD for the orange riders).
- Flashes and pools warm, at most about 0.28 alpha, never white; no fades, no name cards, no fox-themed anything; non-lethal.
- Hi tier holds 60 fps, the iPhone 6s low tier 30 fps; list every low-tier-only simplification (tools/hanabi/NOTES.md).
- Show the preview (frame sheet with references beside it, key stills, real-speed and 0.5x clips) before the full test suite.

### ryo_hbs: Hanabi Shot, Ryo (ref: Kyo Kusanagi's 108 Shiki Yami Barai, KOF '97/'98/XI; drawn from scratch)
Sheet world/ryo_hbs.webp (+ of_ryo_<outfit>_hbs.webp), 5x2 cells of 384x320 at the in-game scale; block @@HANABI2 (tools/hanabi/hanabi2.js).
1. 0-350 ms: a deep, low coil (weight on the back leg, fist drawn back); flame crawls from the fist up the forearm; a slight dim (0.2)
   and slow-motion (0.35x) beat.
2. 350-480 ms: the scrape: he lunges flat out, body low and twisted, and drags his fist and forearm along the street at full arm's length
   (scrape sparks), then rises into a big follow-through, arm high overhead and torso opened up and back.
3. 405-655 ms: a low fire crescent skims the street with a burning trail and scorch marks, then forks into one tongue per man.
4. Contact (all men at once, 0.7 s): 90 ms hit-stop, push-in toward the fight (clamped so the map edge never shows), shake (setting-aware),
   a bigger warm spark burst on each chest (32 sparks, 16 on the low tier; flash alpha 0.26, warm, never white), a fire column at the feet.
   The men react with DRAWN reaction frames (see "Gang openers: crew reactions" below) and are all flat by about 1.33 s.
5. Ryo settles into a clear knuckles-to-mouth pose and blows the smoke off them (mouth 'o', a small puff), then a relaxed shake-out
   with the hand hanging loose; the battle starts at about 1.73 s. The men hold flat until the battle cut-in.

### aoi_sks: Senko Arc, Aoi (ref: anime iai slash-through cuts, e.g. Bleach "Senka" and Demon Slayer "Thunderclap and Flash, Sixfold", and her own opening; drawn from scratch)
Sheet world/aoi_sks.webp (+ of_aoi_<outfit>_sks.webp), 5x2 cells of 384x320 at the in-game scale; block @@SENKO2 (tools/hanabi/senko2.js).
1. 0-200 ms: the street eases into a warm off-white backdrop (frame-driven tint to 0.95, never a flash); Aoi and the men ease to black
   silhouettes with it. The backdrop sits in the sprite layer, so only she and the men stay above it. The view eases over to frame the crew.
2. 160-530 ms: iai set, dash, then one pass per man (draw-cut, rising cut, falling cut) with ink afterimage streaks; she stops past the
   last man with her back to them. She travels on her pose layer only, so her real spot and the camera follow never jump.
3. Chiburi, sheathe, click (still a silhouette). The sword is out only inside this move and is sheathed at its end; face visible.
4. ~830 ms: colour eases back; a purple slash of light opens across every man's chest at once (light purple core, never white),
   90 ms hit-stop, push-in, shake, purple motes.
5. They react at the same moment, each his own way (stagger, buckle, spin), fall in one motion and land flat; the battle starts at 1.85 s.
   She stays where she stopped until the battle screen is up, then is put back on her own spot behind it. Non-lethal, no blood.

### Gang openers: crew reactions (both moves; Ernest t4455u review: "no stiff planks")
Every man is drawn into the reaction; no tilted or rotated standing sprite. Sheets world/hbr_<look>.webp, 5x3 cells of 320x272
(row 0 stagger, row 1 buckle, row 2 spin; all facing left, mirrored by the game), baked from the crew rigs by tools/hanabi/react_bake.py
(react.html poses; also writes the HBR_META fit block in hanabi2.js). Looks: c2_bosoK1, c2_bosoK2, c2_hustlerY, c2_punkY1-3, c2_suitN1/N2.
The man is matched to his sheet by the FILE name of his walk sheet (c2_boso / c2_bosoD stand on the c2_bosoK1 / c2_bosoK2 art);
event world:hb2:pup:<look> logs the match, and a man with no sheet logs nosheet:<id> and falls back to the old puppet.
- Stagger: knees give, arms fly, torso whips back; the hips drop, he sits back and rolls flat onto his back.
- Buckle: doubles over, knees hit the ground, folds forward from the knees, chest down, legs slide out flat; he ends fully prone
  (chest and legs on the ground, toes pointed back so no boot props him up, arms flung flat past the head).
- Spin: twists through his facings with the arms flung out, the knees buckle mid-turn, and he drops onto his side, hips first.
Each fall is one continuous motion that follows the hit, with small in-between rotation and travel. He lands flat and proportional with
no lifted legs, the contact shadow stretched to the body, and he holds that until the battle cut-in.
Landing scatter (hanabi2.js SCAT, shared by both moves): each reaction carries its man to his own spot (stagger further back and up,
buckle short and up, spin short and toward the camera), so the three bodies never stack; shadow and depth order follow.
Senko Arc: Aoi is drawn above the crew for the whole move and stops STOP_X (150 px) past the last man, clear of the fallen bodies.

## Opener v2: overworld Special ambush (Dec 17 2026, Ernest t4461u-t4476u; branch opener-v2, preview only)
Code: tools/hanabi/opener2.js (inserted into index.html by tools/hanabi/apply.py), Ryo poses tools/ryoaoi/poses_op2.js -> world/ryo_op2.webp
(+ outfits, 5x3 cells of 384x320), Aoi reuses senko2.js in ink mode. Review: tools/hanabi/rec_op2.py (MODE=rec|perf, TIER=hi|lo), pack_op2.py.
- Trigger: button idea B (Double Move frame, RYO / AOI lit separately, warm gold, 44 px), faint hero-coloured ring under each pullable man.
  Lit only with that hero's Special full AND an unaware man on screen; hidden in dialogue, scenes, chases, menus and the move. No tap skip.
- Cost: spends the Special; the fight starts at normal SP (START_SP 10); no Spirit cost. Pulls every man on screen who has not spotted the
  hero (never bosses, sub-bosses, lieutenants or Ch3). The Special's damage lands on every pulled man, both waves.
- Tap (1.1 s): music low-passed and ducked, camera push 1.0 -> 1.6 over 0.95 s with a tremble ramping 1.5 -> 6 px, flame crawls up Ryo's arms.
- Rush-in (1.2 s): the men run in; slow-motion rings (close 0.15, mid 0.7, back 0.9 speed), camera eases back out to 1.0.
- Ryo: hard cut to the crimson void (zoom 1.4, men snapped to a fan); slow-mo dash, then up to 4 chained punches, each with fire out of the
  man's back, magma fists, ember bugs, ground jets, hit-stop and shake; each man reacts differently (buckle, stagger, spin, stagger 2).
  Cocky beat, then calm walk (camera glides onto the hand, no reframe pop), palm on the lead man's chest, point-blank detonation,
  shockwave throws the group; hard cut back to the street, everyone flat, smoke off Ryo's hand. 6.27 s.
- Aoi: hard cut (no fade) into the off-white ink world, framed at 1.35 -> 1.5 -> 1.25; she stays greyscale-shaded (face visible),
  the men are black silhouettes; passes, stop, sheathe click, hard cut back to colour with the purple slash on every chest. 4.2 s.
- Size rule: ryo_op2 is baked at k = K*1.0703 so his standing frames measure 57.3-58.0 px against 57.4 px for his overworld sprite
  (same zoom, engine screenshot diff). The 0.923 ambush scale drew him 14% short (49.5 px).
- Flashes warm only, at most 0.28 alpha, never white; no fades; no names or name cards; nothing fox-themed.
- Low tier only (FFF_TIER.lo): FX canvas at DPR 1; flame tongues 6->3 per arm segment; arm sparks 0.7->0.3 chance per frame; back-blast
  tongues 10->5 and their sparks 5->2; ground jets 4->2 tongues; bursts 30->14 sparks and 6->3 embers; ember-bug swarm 22->10 per man;
  smoke puffs 9->4 and street embers 28->12 at the cut back; no extra small burst at each man's fall and no landing dust; void ember
  canvas at half resolution with 40 embers instead of 90; charge motes 3->1 per tick. Aoi (senko2.js): FX canvas DPR 1, ink canvas at
  half resolution, ink strokes 22->9 lines and 7->3 blots, 2 afterimage streak lines per pass instead of 4 (1 on the last pass instead of 2),
  8 slash motes per man instead of 16. Sprites, faces and animation are the same on both tiers.

## Opener v3 (Dec 17 2026, Ernest t4482u-t4486u; branch opener-v2, preview only; replaces the v2 notes above where they differ)
Rules every move script here follows (standing, from Ernest): Ryo and Aoi at EXACTLY their in-game sprite size (measure with the engine screenshot
diff, never eyeball); men at their in-game 1.2x; shaded and outlined like the normal art; flashes warm, at most 0.28 alpha, never white; no fades on
the move itself; no name cards, move names, "Hanabi" text or fox content; non-lethal; Aoi's face visible; no tap skip; under 7 s (Ryo about 6 s);
sprite_check C1-C15 0 FAIL with no exemptions. ENEMY REACTIONS: the enemy reacts clearly to every hit with his body visibly moved by it, each man
his own way (buckle / stagger / spin / stagger-back), and every fall is one continuous motion that follows the hit and lands flat (no lifted legs).
- Ryo charge (Chained Echoes battle charge as the model, refs tools/ryoaoi/refs_op3): upright, never crouched. f0 the call-out (wordless shout,
  chin up) -> 0.38 s f1 stands easy, near fist chambered at the chest, head turned 3/4 to the fist -> 0.76 s f8 head half way -> 0.9 s f2 head on
  the men (also his void stance). ONLY the fist burns (t4486u): a glow plus curling flame licks round the knuckles and rising sparks, all growing
  from 0.38 s to the void cut; no body aura, no arm flames, no ground flames. Push 1.0 -> 1.6; tremble ramps 1.2 -> 7.5 px up to the cut.
- Ryo hits (still teleporting, 4 chained): organic FX per hit: a curved crescent impact smear at the fist, 5 flame licks that curl and flow off the
  man's back with momentum, two shock rings that wobble and deform (one round the fist, one flat on the ground), 24 embers thrown along the hit
  with drag and gravity, a warm pool <= 0.22. No straight back-blast cones, no ember-bug swarm, no ground jets.
  Reactions: knockback 14 / 34 / 22 / 42 px (buckle / stagger / spin / stagger-back), each with its own body kick (turn -9 / 13 / 18 / 16 deg,
  hop 0 / 5 / 3 / 9 px) and a 0.16 s shudder.
- Ryo finisher: no cocky step and no run; 0.2 s after the last hit he walks (casual, 215 ms steps, 0.76 s) to the man nearest the middle of the
  bunch, the same calm palm (camera glides in to 1.18x, every man kept in frame), then a radial blast from round him: two deforming ground rings
  out to 330 px, 12 outward flame licks + 6 rolling up off him, 40 embers, pool 0.28. Each man is shoved AWAY FROM RYO (whichever side he is on)
  when the ring reaches him (<= 0.3 s), falls continuously and lands flat. Smoke curls off the hand at the cut back. 6.27 s tap to end.
- Aoi (ink world, senko2.js SK.INK with SK.BEAT 400 ms; the regular Senko Arc is unchanged): per man, the camera pushes onto HIM (1.85x, 110 ms
  glide), she lands the cut 130 ms in with a 0.1 s hit-stop and a black ink brush stroke across him, he reels his own way and hangs there; past
  the last man the camera pulls back (1.3x), chiburi, she slides the blade home (frame 7, 260 ms), and on the click colour snaps back (no tween),
  the purple slash opens on every chest and every man drops at once, continuing his own reel to flat. Then ink smoke blooms out from the bodies,
  covers the view while the battle comes up, and breaks up and drifts off (each puff its own way and pace) to reveal it. 5.10 s tap to end.
  v3.1 (t4492u): Ernest liked v2's very fast slashes, so the beat is 150 ms a man (SK.BEAT; v2 was 100): camera cut + dash at 0, the cut with its hit-stop
  and ink stroke at +60 ms, follow-through at +110 ms; the reel starts 40 ms after the cut. The sheathe (200 ms stop + 260 ms slide), click, drop and
  ink smoke are unchanged. Tap to end 4.10 s.
- Aoi size: aoi_sks (+ outfits) rebaked at k = K*0.9695: standing 50.6 px vs 50.7 px overworld (was 47.7). Rising cut redrawn with the blade
  forward-up and the hands closer in on the draw / rising / falling cuts (and shallower lunges) so C7 passes on every outfit.
- Low tier only (FFF_TIER.lo), new in v3: fist licks 6 -> 3 and fist sparks 0.75 -> 0.3 per frame; hit licks 5 -> 3 and hit embers 24 -> 10;
  lick ribbons 10 -> 6 segments; deforming rings 32 -> 18 segments; blast licks 12 -> 7 outward and 6 -> 3 rising; blast embers 40 -> 16;
  Aoi ink-smoke puffs 70 + 12 -> 34 + 6 (the smoke canvas is half resolution on both tiers). The v2 low-tier list above still applies to what is
  left (FX canvas DPR 1, bursts, smoke, void embers, Aoi's ink canvas and streaks). Sprites, faces and animation are the same on both tiers.
