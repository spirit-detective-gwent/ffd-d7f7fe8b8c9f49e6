## PENDING (not shipped), handed to the other Gwent bot: Nails teaches Alley Cat scene plus new Alley Cat rules (Dec 11 2026)
Ernest put this on hold for this bot. The other Gwent bot takes the lead on it with Ernest. Nothing here is in the live game.

**New Alley Cat rules (Ernest approved, Dec 11):**
- Once Alley Cat is learned and gang skills are on (`gskLive` = !W.tut && (SAVE.ngp || c2On())), EVERY back ambush is Alley Cat, with no fallback rules. The normal back ambush stays only before learning, in tutorials and in first-run Ch1.
- Bosses (gouki), sub-bosses (mb_field, mb_cafe, mb_art, mb_lib, hall_mon) and stunned, downed, joining or emerging enemies already can't be ambushed (opnCheapFoe returns false). Keep that.
- Facing at arrival decides front vs back. No "?" or "!" state blocks it. Commit point about 0.25 s before contact.
- The paw-icon cue is DROPPED. The `pawcue` branch (/workspace/pawcue/wt) is preview-only and must NOT ship.

**Nails scene (sabuScene(), ~line 50855, Ch2 arcade):** Instead of a paw cue, Nails demonstrates a grounded rear choke-out on Sabu (c2_punk). Ryo then does the new Alley Cat (the AC2 takedown) on the lookout. It's a knockout, not a kill.
- Latest preview: v3, branch `nailsdemo` commit 651e015b, worktree /workspace/nailsdemo/wt. Review files are in /workspace/nailsdemo/review/: nails_demo_v3.mp4, nails_demo_v3_contact.png, v3_handoff_closeup.png. Patch: tools/nailsdemo/patch.py plus nails_td.js and scene.js. v1 is 4afc21bb and v2 is 97defb26 (REJECTED as too complicated).
- v3 beats (Ernest's t4343u direction):
  1. Aoi and Ryo hide by the cart.
  2. Sabu and Nails talk.
  3. The lights drop.
  4. The lookout (already standing by the cart) calls "Hey, Sabu!"
  5. Sabu turns toward him, and Nails sneaks behind and chokes him out (slowdown, hit-stop, push-in, bent-knee lay-down, slam).
  6. Nails: "Good job distracting him." Lookout: "Told you he would. He trusts me." (Possible alternative: "Told you he'd turn around.")
  7. Nails walks back to his same spot, facing forward.
  8. Aoi: "Did you see that?" Ryo: "A silent attack from behind… that's a good idea. I think I can pull that off too."
  9. Ryo comes from behind the cart (never walking past the lookout) and does the Alley Cat on the lookout, with Aoi watching and coaching ("Low and slow…", "…Okay. That was clean.").
  10. The seal lines, "I learned it, Aoi", then the Alley Cat card.
- Nails NEVER addresses or looks at Ryo and Aoi; he does it in secret. Keep it simple. Ernest disliked v2's extra staging.
- Known nits in v3: camera weighted slightly left, a visible look change at Nails's sprite handoff (the takedown art vs his chunkier mb2_arcadeB body), Sabu's pelvis slightly high before the slam. Not yet gated or perf-checked.
- Ernest has NOT approved v3 yet. Show him the clip and get approval before building it in, then run the full gate, perf and memory checks before asking to publish.
