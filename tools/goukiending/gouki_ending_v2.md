# Gouki post-defeat ending: v2 (APPROVED by Erik t1321u / t1323u / t1327u + steering)

Replaces `SCENES.gouki.{fierce,balanced,strategic}` (index.html 21490-21527), the after-punch Aoi line (`gkFinPunch`), and the shrine line (33486).
Aoi is NOT a student at the school: no line has her at the gym or the school. Markup = existing script markup.
Built by `tools/goukiending/apply.py` on branch `gouki-ending`.

## SHARED CORE (all three paths)
| # | Speaker | Line | Notes |
|---|---|---|---|
| 1 | [narration] | Gouki stays on his knees. Clear eyes. Breathing. Unrepentant. | kept |
| 2 | [narration] | By the court wall, two of his enforcers blink and stare at their own hands. Up in the bleachers, nobody moves. | the hooked ones stir; the drained stay dead |
| 3 | Ryo | You said get through you.{p} We did.{p} How'd you break the stone? | pays off the pre-fight question |
| 4 | Gouki | {slow}With this.{/slow} | |
| – | [art] | Gouki's palm opens (new kneel pose); the medallion close-up card fades in, centred | |
| 5 | [narration] | He opens his fist. A black medallion, warm as a coal. A ring of marks around the edge, and one of them cut the wrong way. | |
| 6 | Aoi | {slow}That mark…{/slow}{p} That's a Warden ward.{p} {slow}Cut backwards.{/slow} | |
| 7 | Aoi | Where did you get that? | |
| 8 | Gouki | A man in a gray coat. | |
| 9 | Gouki | He put it in my hand and told me where your stone was. **Where it would crack.** | Erik t1327u |
| 10 | Aoi | {quiet}He knew our stone.{/quiet} | |
| – | [art] | card fades, palm closes | |
| 11 | Gouki | He said I'd never run dry. Never go down again.{p} It just had to come from somewhere. | |
| 12 | Gouki | All I had to do was take their lives.{p=600} The bleachers. Tanaka. Mori. Kimura. | |
| 13 | Gouki | He asked if I could live with that.{p=600} {slow}I said yes before he finished asking.{/slow} | |
| 14 | Gouki | I'd say it again. | |

## PER PATH (after line 14; flag = `bondPathKey()`, fierce | balanced | strategic, default fierce)
| | FIERCE | BALANCED | STRATEGIC |
|---|---|---|---|
| Ryo | {slow}You'd say it again.{/slow}{p} {shout}They had names!{/shout} | You sat in class with them. Ate lunch next to them. | {brisk}Tanaka, Mori, Kimura. You picked the ones nobody would come looking for.{/brisk} |
| Gouki | I said them. {slow}That's all they were for.{/slow} | That's what made it easy. | Nobody did. |
| Aoi | {quiet}Under my family's stone. On my watch.{/quiet} | **The Wardens should have felt the crack from the shrine. This is on us.** | Someone handed a student the key to a Warden seal. This isn't a school fight anymore. We find the man in the gray coat. |
| Aoi (resolve) | He stays breathing. He answers to the Wardens. Fight me on that and we have another problem. | Wardens take him. {slow}You don't have to carry this with your own hands.{/slow} | {brisk}The Wardens will hold him.{/brisk} *(added so Gouki's "Do it" has a referent)* |
| Gouki | Do it. I'm not running. | Do it. I'm not running. | Do it. I'm not running. |
| Ryo (closes) | Don't mistake me walking away for forgiving him. | I'm still watching what he does before we go. | {quiet}Tanaka. Mori. Kimura.{/quiet} You say their names every day you're in there. |

Then the flame punch, then **Aoi, quietly: "That one was for them."** (replaces "Clean hit. He'll feel that in the morning.")

## Shrine scene (index.html ~33486, `sotaShrineLines()`)
[narration] Aoi looks back toward the gym, toward the bleachers. → Aoi: "The ones up there… we couldn't save them." → Ryo: "We were too slow for them." (kept)
Replaces "The bleachers, too. Some of them still haven't opened their eyes." (apply.py accepts the original, the gouki-r2show state, or its own.)

## Not-a-student check (every Aoi line in the ending)
Fierce "Under my family's stone. On my watch." / "He stays breathing…" · Balanced "The Wardens should have felt the crack from the shrine. This is on us." / "Wardens take him…" · Strategic "Someone handed a student the key…" / "The Wardens will hold him." · Core "That mark… Warden ward" / "Where did you get that?" / "He knew our stone." · After-punch "That one was for them." · Shrine "The ones up there… we couldn't save them."
None implies Aoi attends, walks past, or sits in the school. The old Balanced draft line ("I walked past that gym every day") is gone. In the surrounding existing ending (`sotaShrineLines`, `endingLines`) the other Aoi lines are about Wardens, her family and the shrine, not the school.

## Art (code-painted, no GenerateImage)
- `world/gouki_medal.webp`: close-up of the black medallion, bevelled rim, ring of 12 Warden marks with ONE mark cut backwards (ember crack beside it), split-stone sigil (Blade steel / Flame ember). Shown as a centred card during lines 5-10.
- `world/gouki_kn_palm.webp`: Gouki's kneel sheet with the right arm raised and the hand OPEN, palm toward the camera, the medallion resting in it. Full body, brown eyes (untouched, never purple).
