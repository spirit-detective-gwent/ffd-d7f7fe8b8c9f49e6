# v6568-nopinch PROGRESS

Branch v6568-nopinch off 5a2a5ab (live v6.5.67). Erik t909u: remove the player's manual pinch zoom.

- [x] index.html: removed ZM state, zoomLocked, zmIds/zmDist/zmHud/zmDown/zmMove/zmUp, and the hooks in
      stickDown/stickMove/stickUp/lostpointercapture. applyCamS now pins W.zoom=1 and W.S=W.Sbase
      (still skips while libCamHold/bossCamHold). wideRect/widePad use the default scale (no 0.85 widening).
      FFF_ZOOM kept as a fixed-1 stub (get/show=1, set no-op, locked=true) so spawn callers still work.
- [x] viewport meta (user-scalable=no) and #wv touch-action:none untouched.
- [x] tools/gangcam/test_cam.py: pinch tests -> no-pinch tests (34/34 PASS)
- [x] tools/nopinch/test_nopinch.py: real CDP touch pinch no-op, page not zoomed, stale zoom reset, 2 FFF_SCAM cutscene zooms (16/16 PASS)
- [x] regression lane (tools/nopinch/run_regress.sh, logs /workspace/v6568/logs): markers 0 fails, rooms 22/22,
      ngp 104/104, mizcam 42/42, goukicine 56/56, runup 48/48. gangcam 34/34, nopinch 16/16.
- [x] negative control: nopinch suite vs live 5a2a5ab FAILS 10/16 (pinch moved S 0.696 -> 0.801 / 0.592), so the test bites.
- Not done by design: no FFF_BUILD/version bump, no HANDOFF entry, no push.
- fps: gangcam map after fight 60.0, long walk 60.0
