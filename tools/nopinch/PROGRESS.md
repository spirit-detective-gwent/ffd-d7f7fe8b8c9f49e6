# v6568-nopinch PROGRESS

Branch v6568-nopinch off 5a2a5ab (live v6.5.67). Erik t909u: remove the player's manual pinch zoom.

- [x] index.html: removed ZM state, zoomLocked, zmIds/zmDist/zmHud/zmDown/zmMove/zmUp, and the hooks in
      stickDown/stickMove/stickUp/lostpointercapture. applyCamS now pins W.zoom=1 and W.S=W.Sbase
      (still skips while libCamHold/bossCamHold). wideRect/widePad use the default scale (no 0.85 widening).
      FFF_ZOOM kept as a fixed-1 stub (get/show=1, set no-op, locked=true) so spawn callers still work.
- [x] viewport meta (user-scalable=no) and #wv touch-action:none untouched.
- [ ] tools/gangcam/test_cam.py: pinch tests -> no-pinch tests
- [ ] tools/nopinch/test_nopinch.py: pinch no-op, ease-back, cutscene zooms
- [ ] regression: markers, rooms, ngp, gangcam; fps
