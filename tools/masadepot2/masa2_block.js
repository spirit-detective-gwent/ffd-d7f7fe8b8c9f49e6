/* @@MASA2_BEGIN */
/* MASA-REBUILD (Erik t4445u-t4448u): the rebuilt depot's doors, the yard gate on the street, and ambush in every crew room.
 * FFF_BDOOR is a reusable door kit generalised from Gouki's side door (.wprop.gkside, gkBarSlide): a DOM leaf over the door painted in the room art,
 * and the lock on it. A locked door shows its lock; a try makes the lock jump and clank, then the door's own line plays. The first time an unlocked lock
 * door is used, the lock comes off (the bar slides out and falls, the padlock drops, the chain slides off, the key box clicks green: the gkBarSlide
 * timing), then the leaf swings and the room fades. An open door stands ajar (it reads as open) and swings wide as Ryo goes through.
 * No sparkle, no label and no marker on any door (GGD-385). Proximity is the Library's: the walk-in fires only inside the threshold rect. */
(function (root) { 'use strict';
  var P5 = root.FFF_S2P5, DP = root.FFF_DEP356; if (!P5 || !P5.DOORS || typeof c2Act !== 'function') { try { ev('world:masa2:skip'); } catch (e) {} return; }
  function dv(k) { try { ev('world:masa2:' + k); } catch (e) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inDep(k) { return P5.KEYS.indexOf(k == null ? room() : k) >= 0; }
  function E() { var S = c2S(); S.e = S.e || {}; return S.e; }
  function ST() { var e = E(); if (!e.dp || typeof e.dp !== 'object') e.dp = {}; return e.dp; }
  function sv() { try { save(); } catch (e) {} }
  function snd(n, g, rate) { try { AU.play(n, { gain: g == null ? 0.5 : g, rate: rate || 1 }); } catch (e) {} }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy); }
  function talk(lines, done) { W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (e) {} scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  var CSS = '.wprop.bdoor{position:absolute;pointer-events:none;overflow:visible;border-radius:4px 4px 0 0;background:linear-gradient(90deg,#1d2228,#3d4650 30%,#2a3038 70%,#15191e);box-shadow:inset 0 0 0 2px #121018,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor s{position:absolute;left:5px;right:5px;top:5px;bottom:0;background:linear-gradient(180deg,#05070c,#151d2a 60%,#2a2218);box-shadow:inset 0 0 10px rgba(0,0,0,.9)}' +
    '.wprop.bdoor s::after{content:"";position:absolute;left:0;right:0;bottom:0;height:60%;background:linear-gradient(0deg,rgba(255,206,140,.42),rgba(255,206,140,0));opacity:.55;transition:opacity .4s}' +
    '.wprop.bdoor u{position:absolute;top:5px;bottom:0;border-radius:2px 2px 0 0;transition:transform .5s cubic-bezier(.3,.7,.3,1);box-shadow:inset 0 0 0 2px #1c1622;background:linear-gradient(180deg,rgba(255,255,255,0) 0 25%,rgba(0,0,0,.18) 25% 26%,rgba(255,255,255,0) 26% 100%),linear-gradient(90deg,#3c4148,#7d858e 16%,#8f98a1 48%,#78808a 84%,#3c4148)}' +
    '.wprop.bdoor u.a{left:5px;right:5px;transform-origin:0 50%}.wprop.bdoor.two u.a{right:50%}.wprop.bdoor.two u.b{left:50%;right:5px;transform-origin:100% 50%}' +
    '.wprop.bdoor u::before{content:"";position:absolute;left:22%;right:22%;top:9%;height:16%;border:2px solid #1c1622;border-radius:2px;background:linear-gradient(160deg,#c8d9e6,#6f8798 60%,#4c6274)}' +
    '.wprop.bdoor u::after{content:"";position:absolute;right:12%;top:55%;width:9px;height:9px;border-radius:50%;background:#c9b06a;box-shadow:0 0 0 2px #1c1622}' +
    '.wprop.bdoor.two u.b::after{right:auto;left:12%}.wprop.bdoor.k-door u,.wprop.bdoor.k-fire u{background:linear-gradient(180deg,rgba(255,255,255,0) 0 25%,rgba(0,0,0,.18) 25% 26%,rgba(255,255,255,0) 26% 100%),linear-gradient(90deg,#4a3222,#8f5d37 16%,#a26d43 48%,#8a5734 84%,#4a3222)}' +
    '.wprop.bdoor.k-fire u{background:linear-gradient(90deg,#5a1a1c,#a8282c 16%,#b83a32 48%,#9a2626 84%,#5a1a1c)}.wprop.bdoor.k-fire u::before{display:none}' +
    /* POLISH: side-wall doors stand in the side wall at an angle (skewed into the wall plane) inside a steel frame; fire and steel doors carry a push bar */
    '.wprop.bdoor.sE{transform:skewY(-9deg);transform-origin:0 100%}.wprop.bdoor.sW{transform:skewY(9deg);transform-origin:100% 100%}.wprop.bdoor.sE b.key{right:auto;left:-28px}.wprop.bdoor.sE b.bar{left:-24px;right:-6px}.wprop.bdoor.sW b.bar{left:-6px;right:-24px}.wprop.bdoor.sE,.wprop.bdoor.sW{box-shadow:inset 0 0 0 2px #121018,0 0 0 6px #5d636c,0 0 0 8px #121018,0 3px 6px rgba(0,0,0,.4)}' +
    '.wprop.bdoor.k-fire u::before,.wprop.bdoor.k-steel2 u::before{display:block;left:10%;right:10%;top:47%;height:6px;border:2px solid #1c1622;border-radius:3px;background:linear-gradient(180deg,#f1f4f7,#9aa3ad)}' +
    '.wprop.bdoor.k-cold u{background:linear-gradient(90deg,#9fb2bf,#e2ecf2 20%,#f1f6f9 50%,#d7e3ea 80%,#9fb2bf)}.wprop.bdoor.k-cold u::before{top:40%;height:4px;border:0;background:#7a8a96}' +
    '.wprop.bdoor.k-wicket u{background:repeating-linear-gradient(180deg,#7b8088 0 8px,#6a6f77 8px 9px)}.wprop.bdoor.k-wicket u::before{display:none}' +
    '.wprop.bdoor.ajar u.a{transform:perspective(300px) rotateY(-46deg)}.wprop.bdoor.ajar u.b{transform:perspective(300px) rotateY(46deg)}' +
    '.wprop.bdoor.swing u.a{transform:perspective(300px) rotateY(-80deg)}.wprop.bdoor.swing u.b{transform:perspective(300px) rotateY(80deg)}.wprop.bdoor.swing s::after,.wprop.bdoor.ajar s::after{opacity:1}' +
    /* locks */
    '.wprop.bdoor b{position:absolute;z-index:3;will-change:transform}' +
    '.wprop.bdoor b.bar{left:-15px;right:-15px;top:46%;height:16px;border-radius:4px;background:repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) left/11px 100% no-repeat,repeating-linear-gradient(135deg,#f2c230 0 4px,#1c1622 4px 8px) right/11px 100% no-repeat,linear-gradient(180deg,#f4f7fa 0,#c3cad2 22%,#8a939d 62%,#4d545d 100%);box-shadow:inset 0 0 0 2px #15131b,0 4px 5px rgba(0,0,0,.5)}' +
    '.wprop.bdoor b.pad{left:calc(50% - 12px);top:52%;width:24px;height:22px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdoor b.pad::before{content:"";position:absolute;left:4px;top:-12px;width:10px;height:12px;border:3px solid #9aa0a8;border-bottom:0;border-radius:8px 8px 0 0}' +
    '.wprop.bdoor b.chain{left:-6px;right:-6px;top:50%;height:12px;background:repeating-linear-gradient(90deg,#b8bcc4 0 8px,transparent 8px 10px,#7d828a 10px 18px,transparent 18px 20px);transform:rotate(-14deg);filter:drop-shadow(0 2px 1px rgba(0,0,0,.6))}.wprop.bdoor b.chain::after{content:"";position:absolute;left:calc(50% - 11px);top:4px;width:22px;height:20px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}' +
    '.wprop.bdoor b.key{right:-26px;top:38%;width:20px;height:34px;border-radius:3px;background:#2b2c30;box-shadow:inset 0 0 0 2px #15131b}.wprop.bdoor b.key::after{content:"";position:absolute;left:5px;top:6px;width:10px;height:10px;border-radius:50%;background:#e0402e;box-shadow:0 0 8px #e0402e}.wprop.bdoor b.key.ok::after{background:#3ecf6a;box-shadow:0 0 8px #3ecf6a}' +
    '@keyframes bdPop{0%{transform:translate(0,0) rotate(0)}18%{transform:translate(3px,-7px) rotate(-7deg) scale(1.12)}36%{transform:translate(-3px,-2px) rotate(6deg) scale(1.08)}54%{transform:translate(2px,-4px) rotate(-4deg)}72%{transform:translate(-1px,0) rotate(2deg)}100%{transform:translate(0,0) rotate(0)}}' +
    '.wprop.bdoor b.pop{animation:bdPop .45s ease-out}' +
    '@keyframes bdBarOut{0%{transform:translate(0,0) rotate(0)}14%{transform:translate(2px,-4px) rotate(-1deg)}58%{transform:translate(-78px,-4px) rotate(-2deg)}74%{transform:translate(-92px,46px) rotate(-38deg)}86%{transform:translate(-96px,92px) rotate(-14deg)}93%{transform:translate(-96px,86px) rotate(-10deg)}100%{transform:translate(-96px,90px) rotate(-11deg);opacity:0}}' +
    '@keyframes bdDrop{0%{transform:translate(0,0)}20%{transform:translate(0,-6px) rotate(-10deg)}70%{transform:translate(4px,60px) rotate(30deg)}85%{transform:translate(4px,54px) rotate(24deg)}100%{transform:translate(4px,60px) rotate(28deg);opacity:0}}' +
    '.wprop.bdoor b.bar.slide{animation:bdBarOut .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdoor b.pad.slide,.wprop.bdoor b.chain.slide{animation:bdDrop .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdoor b.gone{display:none}' +
    /* the yard gate on the street */
    '.wprop.bdgate{position:absolute;pointer-events:none;overflow:visible}.wprop.bdgate .post{position:absolute;top:0;bottom:0;width:22px;background:linear-gradient(90deg,#2a2e34,#5d646d 50%,#2a2e34);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdgate .post.l{left:0}.wprop.bdgate .post.r{right:0}' +
    '.wprop.bdgate .beam{position:absolute;left:-8px;right:-8px;top:0;height:30px;border-radius:3px;background:linear-gradient(180deg,#e8e2d0,#c9c2ae);box-shadow:inset 0 0 0 2px #15131b,0 3px 6px rgba(0,0,0,.4);font:900 17px/30px sans-serif;color:#2a2a30;text-align:center;letter-spacing:2px}' +
    '.wprop.bdgate u{position:absolute;top:34px;bottom:0;width:calc(50% - 22px);transition:transform .55s cubic-bezier(.3,.7,.3,1);background:repeating-linear-gradient(90deg,rgba(170,176,186,.85) 0 3px,transparent 3px 11px),repeating-linear-gradient(0deg,rgba(170,176,186,.55) 0 3px,transparent 3px 22px);box-shadow:inset 0 0 0 3px #4d545d}' +
    '.wprop.bdgate u.a{left:22px;transform-origin:0 50%}.wprop.bdgate u.b{right:22px;transform-origin:100% 50%}.wprop.bdgate.open u.a{transform:perspective(320px) rotateY(-68deg)}.wprop.bdgate.open u.b{transform:perspective(320px) rotateY(68deg)}' +
    '.wprop.bdgate b{position:absolute;left:calc(50% - 30px);width:60px;top:52%;z-index:2}.wprop.bdgate b.chain{height:12px;background:repeating-linear-gradient(90deg,#b8bcc4 0 8px,transparent 8px 10px,#7d828a 10px 18px,transparent 18px 20px);filter:drop-shadow(0 2px 1px rgba(0,0,0,.6))}' +
    '.wprop.bdgate b.chain::after{content:"";position:absolute;left:19px;top:6px;width:22px;height:20px;border-radius:4px;background:linear-gradient(180deg,#e8c25a,#b8902a);box-shadow:inset 0 0 0 2px #15131b}.wprop.bdgate b.pop{animation:bdPop .45s ease-out}.wprop.bdgate b.slide{animation:bdDrop .9s cubic-bezier(.4,0,.6,1) forwards}.wprop.bdgate.open b{display:none}';
  function css() { if (document.getElementById('bdoorcss')) return; var s = document.createElement('style'); s.id = 'bdoorcss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function host() { return (typeof layer !== 'undefined' && layer) || document.getElementById('wimap') || document.getElementById('world'); }
  var LOCK = { s2_d_cold: 'pad', s2_d_loft: 'chain', s2_d_ant: 'key', s2_d_shut: 'bar', s2_d_yside: 'bar', s2_d_shside: 'bar' };
  function fireOpen() { return !!ST().fire; }
  function locked(k, id) { if (id === 's2_d_yside') return !fireOpen(); if (id === 's2_d_shside') return false;
    try { var NS = root.FFF_NS; if (NS && NS.doorShut && NS.doorShut(id, k)) return true; } catch (e) {}
    try { if (DP && DP.LOCKF) for (var i = 0; i < DP.LOCKF.length; i++) if (DP.LOCKF[i](k, id)) return true; } catch (e2) {}
    return false; }
  function lockOn(k, id) { /* the lock still hangs on the door: locked, or unlocked but never opened yet */ var L = LOCK[id]; if (!L) return null; if (id === 's2_d_shside') return fireOpen() ? null : L; if (id === 's2_d_yside') return fireOpen() ? null : L; if (locked(k, id)) return L; return (ST().dopen || {})[id] ? null : L; }
  var EL = {};
  function boxOf(k, d) { var z = P5.SZ[k], w = (P5.DW[d[5]] || 100); if (d[1] === 'N') return [d[2] - w / 2, z[2] - 150, w, 150]; if (d[1] === 'E') return [z[0] - z[3] + 1, d[2] + 10 - 150, 62, 150]; if (d[1] === 'W') return [z[3] - 63, d[2] + 10 - 150, 62, 150]; return null; }
  function build() { Object.keys(EL).forEach(function (id) { var e = EL[id]; if (e && e.parentNode) e.parentNode.removeChild(e); }); EL = {};
    var k = room(); if (!inDep(k)) return; css(); var h = host(); if (!h) return;
    (P5.DOORS[k] || []).forEach(function (d) { var b = boxOf(k, d); if (!b) return; var e = document.createElement('i'), two = d[5] === 'steel2', lk = lockOn(k, d[0]), shut = locked(k, d[0]) || !!lk;
      e.className = 'wprop bdoor k-' + d[5] + (two ? ' two' : '') + (d[1] === 'E' ? ' sE' : d[1] === 'W' ? ' sW' : '') + (shut ? '' : ' ajar'); e.dataset.door = d[0];
      e.style.left = Math.round(b[0]) + 'px'; e.style.top = Math.round(b[1]) + 'px'; e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px'; e.style.zIndex = 40;
      e.innerHTML = '<s></s><u class="a"></u>' + (two ? '<u class="b"></u>' : '') + (lk ? '<b class="' + lk + '"></b>' : '');
      h.appendChild(e); EL[d[0]] = e; });
    dv('build:' + k + ':' + Object.keys(EL).length); }
  function lockEl(id) { var e = EL[id]; return e && e.querySelector('b'); }
  function pop(id) { var b = lockEl(id); if (!b) return; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function unlock(id, done) { var e = EL[id], b = lockEl(id); var r = W.ryo; ST().dopen = ST().dopen || {}; ST().dopen[id] = 1; sv(); dv('unlock:' + id);
    if (r && e) { try { var bx = parseFloat(e.style.left) + parseFloat(e.style.width) / 2, by = parseFloat(e.style.top) + 100; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); } catch (eF) {} }
    if (!b) { if (e) e.classList.add('swing'); snd('door', 0.7); setTimeout(done, 380); return; }
    if (b.classList.contains('key')) { b.classList.add('ok'); snd('tick', 0.6); setTimeout(function () { if (e) e.classList.add('swing'); snd('door', 0.7); }, 420); setTimeout(done, 900); return; }
    b.classList.add('slide'); snd('gear_off', 0.7, 0.8);
    setTimeout(function () { snd('clash', 0.55, 1.25); dv('clank:' + id); }, 780);
    setTimeout(function () { if (e) e.classList.add('swing'); snd('door', 0.8); }, 1050);
    setTimeout(done, 1650); }
  function through(id, done) { var e = EL[id]; if (e) e.classList.add('swing'); setTimeout(done, 200); }
  P5.bdoor = { build: build, locked: locked, lockOn: lockOn, EL: function () { return EL; } };
  root.FFF_BDOOR = { v: 1, build: build, locked: locked, lockOn: lockOn, pop: pop, CSS: CSS };
  var act0 = c2Act, hold = 0;
  c2Act = function (a) { try { var k = room();
      if (inDep(k) && P5.doorOf(k, a) && a !== 'exit') { var d = P5.doorOf(k, a);
        if (hold || busy()) return; 
        if (locked(k, a)) { pop(a); if (a === 's2_d_yside') { snd('clash', 0.4); dv('fire:barred'); talk([['ryo', 'Barred from the other side.']]); return; } return act0.apply(this, arguments); }
        var lk = lockOn(k, a), args = arguments, self = this; hold = 1; W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (eV) {}
        var go = function () { hold = 0; W.dlg = false; if (a === 's2_d_shside' && !ST().fire) { ST().fire = 1; sv(); dv('fire:open'); } act0.apply(self, args); };
        if (lk) unlock(a, go); else through(a, go); return; } } catch (e) { hold = 0; dv('err:act:' + (e && e.message)); }
    return act0.apply(this, arguments); };
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { build(); gate(); } catch (e) { dv('err:build:' + (e && e.message)); } return r; }; }
  /* the yard gate on the street: a real gate in the depot fence. Locked (chain + padlock across the leaves) until the depot opens for this run
   * (Nails' run: p5Enter, the step where "Masa's Medallion" opens; other runs: the landmark rule), open once it does. A locked try makes the padlock jump and clank, then the old line plays. */
  var GEL = null;
  function gateOpen() { try { var nr = (E().run_fac === 'arc'); if (nr) return !!(root.FFF_S2P5 && FFF_S2P5.p5Enter ? FFF_S2P5.p5Enter() : false); return typeof c2LmOpen === 'function' ? !!c2LmOpen('depot') : false; } catch (e) { return false; } }
  function gate() { var k = room(); if (k !== 'town') { if (GEL && GEL.parentNode) GEL.parentNode.removeChild(GEL); GEL = null; return; } css(); var h = host(); if (!h) return; var op = gateOpen();
    if (!GEL || !GEL.isConnected) { GEL = document.createElement('i'); GEL.className = 'wprop bdgate'; var A = P5.DEPOT_DOOR.r; GEL.style.left = (A[0] - 6) + 'px'; GEL.style.width = (A[2] - A[0] + 12) + 'px'; GEL.style.top = (A[1] - 150) + 'px'; GEL.style.height = '186px'; GEL.style.zIndex = Math.round(A[3]) + 400;
      GEL.innerHTML = '<i class="post l"></i><i class="post r"></i><i class="beam">\u8ca8\u7269\u30c7\u30dd</i><u class="a"></u><u class="b"></u><b class="chain"></b>'; h.appendChild(GEL); }
    GEL.classList.toggle('open', op); GEL.dataset.open = op ? 1 : 0; }
  P5.gate = gate; P5.gateOpen = gateOpen;
  if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try { if (a === 'lk_depot' && k === 'town' && !gateOpen() && GEL) { var b = GEL.querySelector('b'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } snd('clash', 0.35); dv('gate:locked'); } } catch (e) {} return ac0.apply(this, arguments); }; }
  /* ambush and Alley Cat in every crew room: the depot rooms are crew rooms, not hubs (inSafe false), except the Time clock safe room.
   * Before, inSafe() was true in every Chapter 2 room that is not the town or a landmark, so ambCtxOk() refused the ambush button, tap ambush and Alley Cat
   * (they call it with no foe, between frames, so the GGD-356 landmark flag never covered them). Same rule as the Warehouse / Motors / Gym bases. */
  if (typeof inSafe === 'function') { var sf0 = inSafe; inSafe = function () { try { var k = room(); if (inDep(k) && !(DP && DP.SAFE && DP.SAFE[k])) return false; } catch (e) {} return sf0.apply(this, arguments); }; }
  dv('ready');
})(window);
/* @@MASA2_END */
