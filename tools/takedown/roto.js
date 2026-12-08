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
   * thigh ~-0.45 rad measured by hand) -> recentre on the traced mean and stretch the swing x2.1 (re-checked against the measured foot split, t1764u). */
  var TMEAN = null; function thigh(R, p) { if (TMEAN == null) { TMEAN = 0; R.leg_t.forEach(function (v) { TMEAN += v; }); TMEAN /= R.leg_t.length; } return 0.05 + (samp(R.leg_t, p) - TMEAN) * (F.ROTO.amp || 2.1); }
  /* crouch-run traced from ref_b frames 33-61 (Drake, 0:01.1-0:02.0): stride period 14 frames @30 fps (0.467 s) */
  F.rotoCw = function (ph, who) { var R = F.ROTO.cw, fem = who === 'AOI';
    function leg(p) { var t = thigh(R, p), k = df(samp(R.leg_k, p)), sh = t - k;
      /* foot: flat while planted (traced stance half), heel strike / toe-off from the traced ankle path: pitch follows the shin's swing direction */
      var vel = thigh(R, p + 0.02) - thigh(R, p - 0.02), st = vel < 0, vn = Math.max(0, Math.min(1, vel / 0.09));
      /* the rear camera can't see the swing knee fold (it bends away from the lens), so the traced knee under-reads in swing and the swinging foot
       * dragged lower than the planted one: add the fold back in swing only, proportional to the traced thigh speed (planted leg untouched). */
      /* fold only around mid-swing (foot passing under the hip), zero at toe-off and at contact: the trailing foot stays low as it leaves */
      var mid = Math.max(0, 1 - Math.pow((t - 0.05) / 0.42, 2)); k += st ? 0 : 0.55 * mid * Math.min(1, vn * 1.6);
      /* stride (Erik t1764u): the stepping foot reaches out in front and lands ahead of the other. Measured on ref_b f33-61 (MediaPipe): peak foot
       * split 1.0-1.17 leg lengths, front foot ~0.4 leg ahead of the hip, rear ~0.7 behind. The knee opens through the end of the swing into
       * contact and stays fairly open early in stance; the fold above stays in mid-swing only. */
      var fr = Math.max(0, Math.min(1, (t - 0.05) / 0.5)); k -= (F.ROTO.ext != null ? F.ROTO.ext : 0.6) * fr * (st ? 0.8 : 1) * (1 - 0.6 * vn); var rb = Math.max(0, Math.min(1, (0.05 - t) / 0.6)); k *= 1 - (st ? 0.8 : 0.55) * rb; /* rear leg: the knee opens as the foot trails so it stays on the ground (toe) through push-off */
      k = Math.max(0.12, k); sh = t - k;
      return { t: t, k: k, s: 0.09, f: (st ? -sh * 0.25 - 0.02 : -sh * 0.25 + 0.18 * vn) }; }
    function arm(p, sg) { return { a: df(samp(R.arm_a, p)), b: samp(R.arm_b, p), s: 0.16, s2: -0.1 }; }
    var vL = thigh(R, ph + 0.02) - thigh(R, ph - 0.02);
    var lean = df(samp(R.lean, ph)) * 1.22; /* shoulder-line lean, same camera calibration (frame 47: ~47 deg by hand) */
    var P = { leg: { L: leg(ph), R: leg(ph + 0.5) }, arm: { L: arm(ph + 0.5), R: arm(ph) }, lean: lean, nodN: -lean * 0.55, turn: 0, tilt: 0, breath: 0,
      coat: { dz: -4, dx: 0, fl: 2 + Math.abs(Math.sin(ph * 2 * PI)), ph: ph * 2 * PI, hy: 0 }, px: 0, mouth: 'grit', stance: vL < 0 ? 'L' : 'R' };
    if (fem) { P.arm.L = { a: 0.2, b: 0.95, s: 0.18, s2: -0.45 }; P.pony = -0.3 + 0.12 * Math.sin(ph * 4 * PI); }
    return P; };
})();
