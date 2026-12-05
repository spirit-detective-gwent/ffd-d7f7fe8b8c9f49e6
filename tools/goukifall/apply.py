"""goukifall (Erik t1281u): Ch1 gym E4 (Bleacher Concourse) - Gouki takes the first-year's spirit.
- camera frames Gouki + the boy only (gkCam(L, solo)); the room-entry banter plays BEFORE E4 (no longer mid walk-in)
- the drain: threads from the boy into Gouki, Gouki's aura flares, vignette; then a 4-cel collapse (world/cafe_stu_fall.webp,
  tools/goukifall/paint_fall.py) with a thud; the body stays (def.e4 = 2) and is redrawn when the room is re-entered while Gouki lives
- script: GK_E4_OPT picks the Bando lines ('A' wired; 'B' / 'C' are Erik's alternatives - change the one letter)
No per-frame loop: CSS transitions, WAAPI and a few timeouts. Idempotent-guarded. usage: python3 apply.py [index.html]"""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
if 'GOUKIFALL' in t: print('already applied'); sys.exit(0)
def rep(old, new):
    global t
    n = t.count(old); assert n == 1, (n, old[:90]); t = t.replace(old, new, 1)

CSS = (".wsp.gkfall{pointer-events:none;background-repeat:no-repeat;filter:grayscale(.92) brightness(.8) contrast(.92);transition:filter 1.2s,opacity .6s}"
       ".wsp.gkfall.dead{filter:grayscale(.97) brightness(.6)}.wsp.gkfall.out{opacity:0}"
       "#gkDrainV{position:fixed;inset:0;pointer-events:none;z-index:29;opacity:0;transition:opacity .45s;background:radial-gradient(ellipse 46% 30% at 50% 55%,rgba(0,0,0,0) 0,rgba(24,6,48,.22) 58%,rgba(12,3,28,.66) 100%)}#gkDrainV.on{opacity:1}"
       ".gkwisp{position:absolute;left:0;top:0;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;pointer-events:none;background:#e6c8ff;box-shadow:0 0 6px 3px rgba(176,96,255,.9),0 0 14px 6px rgba(120,40,220,.55);opacity:0}"
       ".gkdust{position:absolute;left:0;top:0;pointer-events:none;border-radius:50%;background:radial-gradient(ellipse at 50% 60%,rgba(190,180,205,.55),rgba(150,120,190,0) 70%)}"
       "@keyframes gkshk{0%,100%{translate:0 0}25%{translate:-1.6px 0}75%{translate:1.6px 0}}.wsp.gkshk{animation:gkshk .09s linear 12}\n")
rep(".gkdrag{position:absolute;left:0;top:0;pointer-events:none;background-size:100% 100%;background-repeat:no-repeat}",
    "/* GOUKIFALL css */" + CSS + ".gkdrag{position:absolute;left:0;top:0;pointer-events:none;background-size:100% 100%;background-repeat:no-repeat}")

# camera: solo framing option
rep("function gkCam(L) { if (L) { if (!W.gkCamOn) W.gkCf0 = W.camFocus; W.gkCamOn = 1; W.camFocus = [W.ryo].concat(L); }",
    "function gkCam(L, solo) { if (L) { if (!W.gkCamOn) W.gkCf0 = W.camFocus; W.gkCamOn = 1; W.camFocus = solo ? L.slice() : [W.ryo].concat(L); }")

# script
rep("""    ['gouki', 'Bando? I wanted more. {slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['ryo', 'And him?', { mood: 'angry' }], ['gouki', 'He wanted to be strong.', { mood: 'calm' }],
    ['', '<p class="dim">Gouki rests a hand on the boy\\u2019s shoulder. The boy\\u2019s knees give. Gouki doesn\\u2019t look down.</p>']]; },""",
    """  ].concat(GK_E4_BANDO[GK_E4_OPT] || GK_E4_BANDO.A); },
  e4t: [['', '<p class="dim">Gouki rests a hand on the boy\\u2019s shoulder.</p>']],""")
rep("""['', '<p class="dim">He walks on through the north doors. The boy stays where he stopped. He doesn\\u2019t move again.</p>']""",
    """['', '<p class="dim">He walks on through the north doors. The boy lies where he fell. Nothing in him moves.</p>']""")
rep("var GKH = {", """/* GOUKIFALL script (Erik t1281u): the Bando beat. 'A' wired; 'B' (Ryo asks) and 'C' (the toll) are the alternatives Erik saw. */
var GK_E4_OPT = 'A';
var GK_E4_BANDO = {
  A: [['gouki', 'Bando never asked for anything. I took more anyway. {slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['ryo', 'And the boy?', { mood: 'angry' }], ['gouki', 'Him? He was never anyone. {slow}A pawn.{/slow}', { mood: 'calm' }],
    ['gouki', 'His life was just fuel, {slow}and I was hungry.{/slow}', { mood: 'calm' }]],
  B: [['ryo', 'And Bando?', { mood: 'angry' }], ['gouki', 'Bando wanted to be safe. I wanted more. {slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['gouki', 'This one? He wanted to be strong.', { mood: 'calm' }]],
  C: [['gouki', 'Bando wanted it never to be him. So I raised the toll.', { mood: 'calm' }], ['gouki', '{slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['ryo', 'And the boy?', { mood: 'angry' }], ['gouki', 'He wanted to be strong.', { mood: 'calm' }]] };
var GKH = {""")

# the scene
old_a = t.index("function gkE4() {"); old_b = t.index("/* ---- E5 \"The Honors\"")
NEWE4 = r"""/* GOUKIFALL: the collapse cel (4 frames, 340x280 cells, ground y 270, drawn at the walk sheet's scale) */
IMG.cafe_stu_fall = wUrl('cafe_stu_fall');
var GKF = { cw: 340, ch: 280, gy: 270, n: 4, at: [770, 400] };
function gkFallEl(x, y, flip, fr) { var sc = SPH / 256, e = document.createElement('div'); e.className = 'wsp gkfall'; e.dataset.npc = 'gkboy_down';
  e.style.width = (GKF.cw * sc).toFixed(1) + 'px'; e.style.height = (GKF.ch * sc).toFixed(1) + 'px'; e.style.backgroundImage = 'url(' + IMG.cafe_stu_fall + ')';
  e.style.backgroundSize = (GKF.n * GKF.cw * sc).toFixed(1) + 'px ' + (GKF.ch * sc).toFixed(1) + 'px';
  e.fr = function (f) { e.style.backgroundPosition = (-f * GKF.cw * sc).toFixed(1) + 'px 0px'; e.dataset.gfr = f; }; e.fr(fr || 0);
  e.style.transform = 'translate3d(' + (x - GKF.cw * sc / 2).toFixed(1) + 'px,' + (y - GKF.gy * sc).toFixed(1) + 'px,0)' + (flip ? ' scaleX(-1)' : ''); e.style.zIndex = 100 + Math.round(y) - 30;
  layer.appendChild(e); (W.gkA = W.gkA || []).push({ el: e }); return e; }
function gkBodyRest(k) { if (k !== 'concourse' || gkH().def.e4 !== 2) return; var a = gkP(GKF.at), e = gkFallEl(a[0], a[1], 1, 3); e.classList.add('dead'); ev('world:gym:e4:body'); }
function gkDrainOff() { var v = document.getElementById('gkDrainV'); if (v) { v.classList.remove('on'); setTimeout(function () { if (v.parentNode) v.remove(); }, 500); } }
function gkWisp(a, b, delay, ms, k) { var w = document.createElement('i'); w.className = 'gkwisp'; w.style.zIndex = 900; layer.appendChild(w);
  var mx = (a[0] + b[0]) / 2 + (k % 3 - 1) * 16, my = Math.min(a[1], b[1]) - 26 - (k % 4) * 9, tr = function (x, y, s) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s + ')'; };
  if (!w.animate) { setTimeout(function () { w.remove(); }, delay + ms); return; }
  var an = w.animate([{ transform: tr(a[0], a[1], 0.5), opacity: 0 }, { transform: tr(mx, my, 1.1), opacity: 1, offset: 0.5 }, { transform: tr(b[0], b[1], 0.6), opacity: 0 }], { duration: ms, delay: delay, easing: 'ease-in', fill: 'both' });
  an.onfinish = function () { w.remove(); }; }
function gkE4Fall(g, s, done) { var fl = s.x > g.x, gc = function () { return [g.x, g.y - SPH * (g.k || 1) * 0.62]; }, bc = [s.x, s.y - SPH * 0.55], e = null, i;
  ev('world:gym:e4:drain'); waddle(g, 0, Math.atan2(s.y - g.y, s.x - g.x)); waddle(s, 0, Math.atan2(g.y - s.y, g.x - s.x));
  var v = document.getElementById('gkDrainV'); if (!v) { v = document.createElement('div'); v.id = 'gkDrainV'; document.body.appendChild(v); } requestAnimationFrame(function () { v.classList.add('on'); });
  var sm = document.querySelector('.gkseam'); if (sm) sm.classList.add('flare');
  g.el.style.transition = 'filter .35s'; g.el.style.filter = 'drop-shadow(0 0 5px rgba(220,160,255,1)) drop-shadow(0 0 18px rgba(160,70,255,1)) brightness(1.16)';
  s.el.classList.add('gkshk'); try { AU.play('swirl', { gain: 0.42 }); } catch (x) {}
  for (i = 0; i < 18; i++) gkWisp(bc, gc(), Math.floor(i / 3) * 170 + (i % 3) * 55, 640, i);
  setTimeout(function () { s.el.classList.remove('gkshk'); s.el.style.visibility = 'hidden'; e = gkFallEl(s.x, s.y, fl, 0); W.gkE4.body = e; ev('world:gym:e4:fall'); }, 1150);
  setTimeout(function () { if (e) e.fr(1); }, 1400);
  setTimeout(function () { if (e) e.fr(2); }, 1630);
  setTimeout(function () { if (!e) return; e.fr(3); ev('world:gym:e4:down'); try { AU.play('hit', { gain: 0.7, rate: 0.5 }); } catch (x) {} try { wShake(); } catch (x) {}
    var d = document.createElement('i'), dw = SPH * 1.3; d.className = 'gkdust'; d.style.width = dw + 'px'; d.style.height = (dw * 0.32) + 'px'; d.style.zIndex = 100 + Math.round(s.y);
    d.style.transform = 'translate3d(' + (s.x - dw / 2 + (fl ? 14 : -14)) + 'px,' + (s.y - dw * 0.2) + 'px,0)'; layer.appendChild(d);
    if (d.animate) d.animate([{ opacity: 0.9, transform: d.style.transform + ' scale(.6)' }, { opacity: 0, transform: d.style.transform + ' scale(1.25)' }], { duration: 700, fill: 'forwards' }).onfinish = function () { d.remove(); }; else setTimeout(function () { d.remove(); }, 700);
    gkWisp([s.x + (fl ? 22 : -22), s.y - 8], gc(), 260, 900, 7); }, 1860);
  setTimeout(function () { if (e) e.classList.add('dead'); gkDrainOff(); if (sm) sm.classList.remove('flare'); g.el.style.filter = ''; }, 2300);
  setTimeout(function () { if (s.el && s.el.parentNode) s.el.remove(); done(); }, 3000); }
function gkE4() { var h = gkH(), n3 = gymDone() >= 3; if (h.def.e4 || W.gkE4) return;
  if (W.gkInC) { var L0 = W.gkInC; W.gkInC = null; W.dlg = true; W.path = []; W.ryo.v = 0; scene(null, L0, function () { W.dlg = true; setTimeout(function () { if (gymRoom() === 'concourse') gkE4(); else W.dlg = false; }, 450); }); return; } /* the room-entry banter first */
  h.def.e4 = 1; save(); gkStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e4:start:' + gymDone()); try { new Image().src = IMG.cafe_stu_fall; } catch (x) {}
  var g = gkBig(gkP([1170, 360])[0], gkP([1170, 360])[1]), s = gkActor('cafe_stu_map', gkP([1230, 380])[0], gkP([1230, 380])[1], Math.PI); s.el.classList.add('hollow'); s.el.dataset.npc = 'gkboy'; W.gkE4 = { g: g, s: s }; gkCam([g, s], 1);
  scene(null, GKH.e4a, function () { W.dlg = true; var m = gkP([700, 380]), m2 = gkP(GKF.at); actTo(g, m[0], m[1], 110, null); actTo(s, m2[0], m2[1], 110, function () {
    waddle(g, 0, Math.atan2(W.ryo.y - g.y, W.ryo.x - g.x)); waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x));
    scene(null, GKH.e4b(n3), function () { W.dlg = true; scene(null, GKH.e4t, function () { W.dlg = true;
      gkE4Fall(g, s, function () { var h2 = gkH(); h2.def.e4 = 2; save(); waddle(g, 0, Math.atan2(W.ryo.y - g.y, W.ryo.x - g.x));
        scene(null, GKH.e4c, function () { W.dlg = true; var d = gkP([640, 180]); ev('world:gym:e4:leave'); actTo(g, d[0], d[1], 110, function () { libFade(g); });
          setTimeout(function () { libFade(g); scene(null, GKH.e4d(n3), function () { W.dlg = false; gkCam(null); W.gkE4 = null; gkUnstash(); ev('world:gym:e4:end'); }); }, 2600); }); }); }); }); }); }); }
"""
t = t[:old_a] + NEWE4 + t[old_b:]

# arrival banter waits for E4; body redrawn on re-entry; cleanup on leave
rep("function gymHushArrive(k) { if (!gkLive()) return false; var h = gkH();\n",
    "function gymHushArrive(k) { if (!gkLive()) return false; var h = gkH();\n  if (k === 'concourse' && gkE4Due() && typeof GYM_SC !== 'undefined' && GYM_SC.in_concourse) { W.gkInC = GYM_SC.in_concourse; return true; } /* GOUKIFALL: E4 plays the room line first */\n")
rep("  if (k === 'concourse' && gkE4Due()) libPend(gkE4);", "  if (k === 'concourse' && gkE4Due()) libPend(gkE4);\n  gkBodyRest(k); /* GOUKIFALL: the boy still lies where he fell */")
rep("if (W.gkE4) { W.gkE4 = null; try { raidDim(false); } catch (e) {} } }",
    "if (W.gkE4) { W.gkE4 = null; try { raidDim(false); } catch (e) {} } W.gkInC = null; gkDrainOff(); }")
open(P, 'w', encoding='utf8').write(t); print('applied')
