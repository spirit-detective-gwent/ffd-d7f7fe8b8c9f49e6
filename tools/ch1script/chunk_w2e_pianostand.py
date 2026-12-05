# chunk W2E-PNOSTAND (Erik t1179u): when Sota gets up from the piano bench to leave, Ryo stands up too (his normal standing/idle
# sprite via v640MapStand), first facing Sota beside the bench, then turning to follow him toward the door. One bounded timeout, no loop.
T = 'W2E-PNOSTAND'
rep(r"""ev('world:sota:scared:walkout'); sotaPianoStand(kid); if (kid && kid.el && typeof actTo === 'function') {""",
    r"""ev('world:sota:scared:walkout'); sotaPianoStand(kid); sotaRyoRise(kid, I); if (kid && kid.el && typeof actTo === 'function') {""", tag=T)
rep(r"""function sotaScared(done) {""",
    r"""/* W2E-PNOSTAND: Ryo gets up off his knee with Sota and watches him go (dir: 0 front, 1 left, 2 right, 3 back) */
function sotaRyoFace(r, x, y) { var dx = x - r.x, dy = y - r.y; return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy > 0 ? 0 : 3); }
function sotaRyoRise(kid, I) { var r = W.ryo; if (!r || !r.el) return; var tx = kid && kid.el ? kid.x : SOTA_PNO.bx - 46, ty = kid && kid.el ? kid.y : SOTA_PNO.fy + 6;
  if (typeof v640MapStand === 'function') v640MapStand(r, sotaRyoFace(r, tx, ty)); else { delete r.el.dataset.kn; r.dir = sotaRyoFace(r, tx, ty); animWalk(r, 0); }
  place(r, 0); ev('world:sota:piano:ryo:stand');
  setTimeout(function () { if (!W.ryo || !W.ryo.el || W.ryo.act) return; var k = document.querySelector('.sotakid'); if (!k || k.style.visibility === 'hidden' || !kid) return;
    W.ryo.dir = sotaRyoFace(W.ryo, (kid.x + I.in[0]) / 2, (kid.y + I.in[1]) / 2); animWalk(W.ryo, 0); place(W.ryo, 0); }, 900); }
function sotaScared(done) {""", tag=T)
