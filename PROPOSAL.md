# Chapter 2 arrival to the Hunting Ban fight: redesign proposal

Erik, you like the story and the writing. The trouble is staging: who stands where, what pose they are in, and what the camera shows. This is a plan to fix that. **Nothing here is built yet beyond the bug fixes** (see the end). All dialog stays word for word.

## The arc today, and what feels weak

1. **Station plaza, Tetsu's shoulder bump.** Tetsu bumps Ryo and a "dark flash" is narrated, but you see no flash, no aura, and Ryo just steps back. Later Aoi tells Genji that Ryo "felt" it, and nothing on screen backs that up.
2. **Genji's gym and the refusal.** The talk is good, but nobody moves. It is two people standing and talking.
3. **Hunting Ban: vendor, lookout, Alley Enforcer, the Block, Ban.**
   - The vendor and lookout are fine and short.
   - **The enforcer and the Block narrate a loss even if you win.** The code forces the result ("Ryo goes down") whatever the fight does. A player who wins and is then told they lost feels cheated.
   - Ban's loss ends with Ryo on the ground and Aoi frozen mid-run. Ban walked up through a building and popped back into frame.
4. **Kame-jii, the old noodle man.** The "I see you" beat is good. His back-to-the-wall pose looked like he faced you.
5. **Waking in the gym.** Ryo lies flat on the floor by the gear table and Aoi stands stiffly over him. It does not read as three days of grief.
6. **Genji's lesson, then nothing.** After the send-off the quest log had no next step on some saves.

## Beat-by-beat staging

Where Aoi is is listed for every beat. Existing poses are used wherever they exist. "NEW" marks a code-painted pose we would still need to draw.

| Beat | What the player sees | Aoi | Poses |
|---|---|---|---|
| **Tetsu bump** | Tetsu shoulders Ryo and a dark flare bursts at the contact point. Ryo staggers back, his hand clenches, and for one beat the two of them make eye contact. Tetsu glances back over his shoulder and walks on. | A step behind Ryo, hand on her sleeve | Ryo hit-stagger (exists), hand-clench idle (NEW), Tetsu look-back (NEW) |
| **Genji and the refusal** | Genji works the tape and never turns. When Ryo refuses, Ryo walks to the door and stops, and the camera pushes in. | Beside Ryo, then turns to watch him leave | Idle, turn (exist) |
| **Vendor and lookout** | Unchanged. | Behind Ryo | Exist |
| **Enforcer and the Block** | A real fight where winning is allowed (see the forced-loss fix). | Fights beside Ryo | Exist |
| **Kame-jii** | The "I see you" turn and point, then he turns back to the wall. The new back sheet reads clearly as a back view. | Notices him | Done in this branch |
| **Ban's loss** | Ryo falls on his back in the rain. **Aoi runs in, stops** when Ban lifts his hand, then **runs to Ryo and kneels** as Ban walks off down the street. The camera holds on them. | Run, stand, kneel | Run, idle, kneel (all exist) |
| **Ban leaves** | Ban walks along the street, away from the camera, out of frame, and stays gone. | Kneeling by Ryo | Walk (exists) |
| **Gym wake** | Ryo is on a bench or mat, then **sits up into the scene**. Genji stands in the doorway, back-lit. | Seated nearby, sword across her knees | Ryo sit-up (NEW), Aoi sit/lean (NEW), Genji doorway idle (exists) |
| **Lesson and send-off** | Unchanged. After it, "Get up" ticks and **Stop Punk Tetsu** starts with a map ping. | Beside Ryo | Exist |

**Map pings.** Every step now has a gold "Next" ping on the map. The Hunting Ban and clinic steps had none before. In the redesign each beat also gets an in-world "!" over the person to talk to.

## The forced-loss problem and my recommendation

The enforcer and Block fights always play the loss scene, even after you win. I recommend a **two-outcome version, with the same lines**:
- **Lose:** the current "goes down, wakes in the gym" scene.
- **Win:** a short "you beat them, but the corner is quiet and the lane stays closed" scene that still moves the quest forward. Ban stays unbeatable, so the *Ban* loss stays forced, and the story is protected.

This needs one new short win scene for each of the two fights, using existing poses.

## Ranked recommendations

1. **Fix the forced loss in the enforcer and Block fights.** Biggest feel win, no new art.
2. **Tetsu bump aura and reactions.** The first beat of the chapter currently does nothing visible.
3. **Gym wake: bench, sit-up, Genji in the doorway.** This is the emotional landing after the loss.
4. **Keep the new Aoi staging in the Ban loss.** It is already in this branch.
5. **Genji refusal: add the walk-to-door beat.** Cheap and uses existing poses.
6. **In-world "!" markers** to match the map pings.
7. **Save-repair safety net** (already built, see below).

New code-painted poses needed overall: Ryo hand-clench, Tetsu look-back, Ryo sit-up, Aoi seated or leaning. Everything else exists.

## What is already built on this branch (bug fixes only)

- Map pings for every Hunting Ban step and the clinic step.
- Aoi runs in, stands, then kneels by Ryo in the Ban loss, and kneels beside Ryo at the gym wake.
- Ban walks off along the street, not through the building, and no longer reappears.
- The noodle man's back view is repainted so it reads as a back.
- **Stuck-save repair.** If a save has learned Sync Break but Hunting Ban is still open on "Get up", it is ticked on load and **Stop Punk Tetsu** is started. Your crash in the gym right before the ring probably interrupted the send-off scene; this makes that harmless.
