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
