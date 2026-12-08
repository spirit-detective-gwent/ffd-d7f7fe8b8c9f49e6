# Gray block / dark slate in Alley Cat group clips: investigation notes (Dec 7 2026)

## Step 0: state
- HEAD 12acd08 (ch1-redraw). Untracked probe: tools/takedown/domprobe.py (screenshots + video + elementsFromPoint stacks after the back tap).

## Earlier findings (before this session)
- Old clips in shots/td3c/*.mp4 have frames whose lower ~68% is flat gray (126,127,130): e.g. aoi_bully1_fight_left.mp4 at 0.97, 1.6, 1.63, 2.13 ... 4.7 s (11 frames). The top ~32% shows a zoomed crop with no HUD.
- Later probe recordings (/tmp/domp2 video + screenshots, /tmp/domp3 x3 with screenshots every ~70 ms) showed NO gray-bottom frames (one at 0.0 s = start of recording).
- DOM stacks during the hand-off: canvas#wswirl (z 9999, full screen) = the standard battle swirl (ripple) transition; it is the same one the regular ambush uses.

## This session (Dec 7, ~7 PM EST) - investigation STOPPED by Erik; no game code changed
- Re-recorded /tmp/td3new/aoi_bully1_fight_left.mp4 with tools/takedown/ingame.py: gray-bottom frames appear again (e.g. 0.97 s, 3.0 s, 3.47-3.7 s, 4.53-4.7 s; split line at y~270 of 844), plus dark-slate (49,54,64) frames at ~3.6-3.83 s (the swirl's own #0c0e14/snapshot backdrop with the two fighters).
- The same game run, captured by Playwright PAGE SCREENSHOTS (domprobe.py, 4 runs, 150+ shots every ~70 ms) shows NO gray block, and no dark-slate frame; the DOM stack at those moments is the normal one (#wimap/#wv/#world, then canvas#wswirl z 9999 for the battle swirl, then #game). No element covers the lower screen.
- Gray frames are exactly (126-128,127-128,128-130) flat, with a hard horizontal split, and the top strip is a different crop/zoom of the scene: typical of headless video-recorder (screencast) frames that are only partly updated during heavy repaints/zoom, not of a DOM layer.
- Conclusion: probably a recording artifact of the Playwright video capture, UNPROVEN. The dark slate frames are the battle swirl (wswirl) transition, the same one the regular ambush uses; the regular-ambush comparison clip had none, but its recording was different.
- Not done: reproducing it in a real browser, or capturing frames via CDP screencast/rAF canvas capture.
- Action: look into it only if Erik reports a gray/flat flash in game.
