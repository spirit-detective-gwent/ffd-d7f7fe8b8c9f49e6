# v6568-nopinch PROGRESS

Branch v6568-nopinch off 5a2a5ab (live v6.5.67). Erik t909u: remove the player's manual pinch zoom.

- [x] index.html: removed ZM state, zoomLocked, zmIds/zmDist/zmHud/zmDown/zmMove/zmUp, and the hooks in
      stickDown/stickMove/stickUp/lostpointercapture. applyCamS now pins W.zoom=1 and W.S=W.Sbase
      (still skips while libCamHold/bossCamHold). wideRect/widePad use the default scale (no 0.85 widening).
      FFF_ZOOM kept as a fixed-1 stub (get/show=1, set no-op, locked=true) so spawn callers still work.
- [x] viewport meta (user-scalable=no) and #wv touch-action:none untouched.
- [x] tools/gangcam/test_cam.py: pinch tests -> no-pinch tests (34/34 PASS)
- [x] tools/nopinch/test_nopinch.py: real CDP touch pinch no-op, page not zoomed, stale zoom reset, 2 FFF_SCAM cutscene zooms (16/16 PASS)
- [ ] regression lane running detached: tools/nopinch/run_regress.sh -> /workspace/v6568/logs/summary.log
- fps: gangcam map after fight 60.0, long walk 60.0
