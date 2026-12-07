/* tools/takedown/cwk.js: the fast crouch-walk (Erik t1738u, built from ref_b 0:00-0:11): low and quick, torso leaned well forward, deep knee bend,
 * short fast steps, hands loose and ready in front (no swinging), a real contact / passing / up cycle. Feet never slide: the harness locks the
 * stance foot to the ground (root advanced by exactly what the planted foot travels back). Aoi carries her sheathed sword at her left hip, left
 * hand on the scabbard by the hilt. Code-painted on the shared rig (ra.js). */
(function () {
  var F = RA, PI = Math.PI;
  F.cwkPose = function (i, n, who) { var p = i / n * PI * 2, P = F.base(), fem = who === 'AOI';
    /* stance: t sweeps front -> back while sin falls; swing (cos > 0) lifts the knee and brings the foot through high and fast */
    function lg(ph) { var sn = Math.sin(ph), cs = Math.cos(ph), sw = Math.max(0, cs);
      return { t: 0.95 + 0.42 * sn + 0.2 * sw, k: 1.6 + 0.5 * Math.pow(sw, 1.3) - 0.12 * Math.max(0, -cs), s: fem ? 0.07 : 0.12,
               f: 0.18 * Math.max(0, sn) * (1 - sw) - 0.25 * Math.max(0, -sn) * Math.max(0, -cs) }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    var s = Math.sin(p), s2 = Math.sin(2 * p);
    if (fem) { P.arm.L = { a: 0.18, b: 0.95, s: 0.18, s2: -0.45 };                       /* on the scabbard by the hilt */
               P.arm.R = { a: 0.34 - 0.04 * s, b: 1.15, s: 0.16, s2: -0.25 }; P.pony = 0.3 * s2 - 0.2; }
    else { P.arm.L = { a: 0.02 - 0.05 * s, b: 0.95, s: 0.2, s2: -0.3 }; P.arm.R = { a: -0.04 + 0.05 * s, b: 1.0, s: 0.22, s2: -0.32 }; }
    P.lean = (fem ? 0.8 : 0.86) + 0.025 * s2; P.nodN = fem ? -0.72 : -0.78; P.turn = 0; P.breath = 0;
    P.coat = { dz: -5, dx: 1.5 * s, fl: 3 + 1.5 * Math.abs(Math.cos(p)), ph: p, hy: 0 }; P.px = 0.5 * s; return P; };
})();
