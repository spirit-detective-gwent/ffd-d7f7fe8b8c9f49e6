# chunk W2B-PIANO (Erik t1173u/t1174u/t1175u): in the Music Room piano scene Sota sits AT the piano on a painted bench pushed up to the keyboard,
# back to us, hands on the keys (world/sota_piano.webp, code-painted by tools/ch1script/art/mk_sota_piano.py); Ryo kneels on one knee right
# beside the bench (his real ryo_kn one-knee cel, side row, held still). When Sota leaves he stands up beside the bench and walks out.
T = 'W2B-PIANO'
rep(r"""function sotaScared(done) { var o = sotaS(); o.s2 = 1; save(); ev('world:sota:scared'); var I = INT.cmus, kid = null;""",
    r"""/* ch1-script W2B-PIANO: the bench sits right under the keyboard's front rail (piano block x 120-330, rail y ~270); Sota's seated box is 120 x 96 world px */
var SOTA_PNO = { bx: 225, fy: 296, v: 'p1' };
IMG.sota_piano = 'world/sota_piano.webp?v=' + SOTA_PNO.v; IMG.piano_bench = 'world/piano_bench.webp?v=' + SOTA_PNO.v;
function sotaPnoEl(cls, img) { var P = SOTA_PNO, e = document.createElement('div'); e.className = 'wsp sotapno ' + cls; var st = e.style;
  st.position = 'absolute'; st.left = '0px'; st.top = '0px'; st.width = '120px'; st.height = '96px'; st.pointerEvents = 'none';
  st.backgroundImage = 'url(' + IMG[img] + ')'; st.backgroundSize = '120px 96px'; st.backgroundRepeat = 'no-repeat';
  st.transform = 'translate3d(' + (P.bx - 60) + 'px,' + (P.fy - 94) + 'px,0)'; st.zIndex = 100 + P.fy; return e; }
function sotaPianoOn(kid) { var P = SOTA_PNO, host = (kid && kid.el && kid.el.parentNode) || (typeof layer !== 'undefined' ? layer : null); if (!host) return;
  sotaPianoOff(); var b = sotaPnoEl('bench', 'piano_bench'), s = sotaPnoEl('seat', 'sota_piano'); b.style.visibility = 'hidden'; host.appendChild(b); host.appendChild(s); W.sotaPno = { b: b, s: s };
  if (kid && kid.el) { kid.x = P.bx; kid.y = P.fy - 2; kid.dir = 0; place(kid, 0); kid.el.style.visibility = 'hidden'; } ev('world:sota:piano:seated'); }
function sotaPianoStand(kid) { var P = SOTA_PNO, o = W.sotaPno; if (o) { o.b.style.visibility = ''; o.s.style.visibility = 'hidden'; }
  if (kid && kid.el) { kid.x = P.bx - 46; kid.y = P.fy + 6; kid.dir = 1; place(kid, 0); if (typeof waddle === 'function') waddle(kid, 0, Math.PI); kid.el.style.visibility = ''; } ev('world:sota:piano:stand'); }
function sotaPianoOff() { var o = W.sotaPno; W.sotaPno = null; if (o) { try { o.b.remove(); o.s.remove(); } catch (e) {} } }
/* Ryo on one knee beside the bench, facing Sota: his ryo_kn cel (side row 1, frame 0), held still like v640Kneel (place() leaves data-kn=still alone) */
function sotaRyoKneelSide() { var s = W.ryo, k = s && (s.k || 1); if (!s || !s.el) return; if (!IMG.ryo_kn) { if (typeof v640Kneel === 'function') v640Kneel('ryo'); return; }
  if (s.act && typeof actStop === 'function') actStop(s, true); s.dir = 1; s.sheet = 'ryo_kn'; s.el.style.backgroundImage = 'url(' + IMG.ryo_kn + ')';
  frameBg(s.el, 'ryo_kn', 0, 1, SPW * k, SPH * k); s.el.dataset.kn = 'still'; place(s, 0); ev('world:sota:piano:ryo:kneel'); }
function sotaScared(done) { var o = sotaS(); o.s2 = 1; save(); ev('world:sota:scared'); var I = INT.cmus, kid = null;""", tag=T)
rep(r"""kid.x = 372; kid.y = 318; kid.dir = 2; place(kid, 0); if (typeof waddle === 'function') waddle(kid, 0, 0); } /* ch1-script #11: the real standing s_boy sprite */""",
    r"""kid.x = 372; kid.y = 318; kid.dir = 2; place(kid, 0); if (typeof waddle === 'function') waddle(kid, 0, 0); } /* ch1-script #11: the real standing s_boy sprite */ sotaPianoOn(kid); /* W2B-PIANO: seated at the keys until he leaves */""", tag=T)
rep(r"""actTo(W.ryo, 330, 376, 140, function () { W.ryo.dir = 2; animWalk(W.ryo, 0); if (typeof v640Kneel === 'function') v640Kneel('ryo'); setTimeout(nx, 200); }); actTo(W.aoi, 470, 420, 120, function () { W.aoi.dir = 3; animWalk(W.aoi, 0); }); }]],""",
    r"""actTo(W.ryo, SOTA_PNO.bx + 50, SOTA_PNO.fy + 4, 140, function () { W.ryo.dir = 1; animWalk(W.ryo, 0); sotaRyoKneelSide(); setTimeout(nx, 200); }); actTo(W.aoi, SOTA_PNO.bx + 122, SOTA_PNO.fy + 44, 120, function () { W.aoi.dir = 1; animWalk(W.aoi, 0); }); }]],""", tag=T)
rep(r"""ev('world:sota:scared:walkout'); if (kid && kid.el && typeof actTo === 'function') { kid.dir = 0; actTo(kid, I.in[0], I.in[1], 120,""",
    r"""ev('world:sota:scared:walkout'); sotaPianoStand(kid); if (kid && kid.el && typeof actTo === 'function') { kid.dir = 0; actTo(kid, I.in[0], I.in[1], 120,""", tag=T)
rep(r"""if (kid && kid.el) kid.el.remove(); sotaTuneLoop(0); var b = INT.cmus.back;""",
    r"""if (kid && kid.el) kid.el.remove(); sotaPianoOff(); sotaTuneLoop(0); var b = INT.cmus.back;""", tag=T)
rep(r"""  scene(null, L, function () { sotaTuneLoop(0); W.cut = false; W.dlg = false; tagsRebuild(); ev('world:sota:scared:end'); if (done) done(); }); }""",
    r"""  scene(null, L, function () { sotaTuneLoop(0); sotaPianoOff(); W.cut = false; W.dlg = false; tagsRebuild(); ev('world:sota:scared:end'); if (done) done(); }); }""", tag=T)
