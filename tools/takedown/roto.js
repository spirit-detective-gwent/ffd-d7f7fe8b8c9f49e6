/* tools/takedown/roto.js (Erik t1761u/t1762u): motion traced ONLY from Erik's reference videos. Nothing here comes from the game's existing
 * walk/run/sneak cycles or the rig's pose library: the rig is just the body. Tables are produced by ch1-redraw/mp (MediaPipe pose tracking
 * of every native 30 fps frame -> image-plane joint angles -> outlier clean -> L/R half-cycle merge -> 3-harmonic fit), then de-foreshortened
 * for the ~44 deg rear three-quarter camera (theta' = atan(tan theta / 0.72)). */
(function () {
  var F = RA, PI = Math.PI;
  F.ROTO = F.ROTO || {};
  function samp(arr, ph) { var n = arr.length, x = ((ph % 1) + 1) % 1 * n, i = Math.floor(x), u = x - i; return arr[i % n] * (1 - u) + arr[(i + 1) % n] * u; }
  function df(th) { return Math.atan(Math.tan(th) / 0.72); }
  /* camera-yaw calibration of the thigh: the rear three-quarter camera pushes the backward swing toward the lens (it reads as 'down'), which
   * biases the traced thigh forward and squashes its range. Calibrated on the two most side-on frames (47 and 54: front thigh ~+0.5 rad, rear
   * thigh ~-0.45 rad measured by hand) -> recentre on the traced mean and stretch the swing x1.75. */
  var TMEAN = null; function thigh(R, p) { if (TMEAN == null) { TMEAN = 0; R.leg_t.forEach(function (v) { TMEAN += v; }); TMEAN /= R.leg_t.length; } return 0.05 + (samp(R.leg_t, p) - TMEAN) * 1.75; }
  /* crouch-run traced from ref_b frames 33-61 (Drake, 0:01.1-0:02.0): stride period 14 frames @30 fps (0.467 s) */
  F.rotoCw = function (ph, who) { var R = F.ROTO.cw, fem = who === 'AOI';
    function leg(p) { var t = thigh(R, p), k = df(samp(R.leg_k, p)), sh = t - k;
      /* foot: flat while planted (traced stance half), heel strike / toe-off from the traced ankle path: pitch follows the shin's swing direction */
      var vel = thigh(R, p + 0.02) - thigh(R, p - 0.02), st = vel < 0;
      return { t: t, k: k, s: 0.09, f: (st ? -sh * 0.25 - 0.02 : -sh * 0.25 + 0.35 * Math.min(1, Math.abs(vel) * 8)) }; }
    function arm(p, sg) { return { a: df(samp(R.arm_a, p)), b: samp(R.arm_b, p), s: 0.16, s2: -0.1 }; }
    var lean = df(samp(R.lean, ph)) * 1.22; /* shoulder-line lean, same camera calibration (frame 47: ~47 deg by hand) */
    var P = { leg: { L: leg(ph), R: leg(ph + 0.5) }, arm: { L: arm(ph + 0.5), R: arm(ph) }, lean: lean, nodN: -lean * 0.55, turn: 0, tilt: 0, breath: 0,
      coat: { dz: -4, dx: 0, fl: 2 + Math.abs(Math.sin(ph * 2 * PI)), ph: ph * 2 * PI, hy: 0 }, px: 0, mouth: 'grit' };
    if (fem) { P.arm.L = { a: 0.2, b: 0.95, s: 0.18, s2: -0.45 }; P.pony = -0.3 + 0.12 * Math.sin(ph * 4 * PI); }
    return P; };
})();
