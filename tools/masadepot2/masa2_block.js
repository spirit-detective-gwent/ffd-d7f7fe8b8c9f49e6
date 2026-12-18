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
  function depLv() { /* hotfix t4646u: depot patrols use HPC.lv() (5 + seals, max 9) instead of a hardcoded lv 6 */ try { var H = root.FFF_HPC; if (H && typeof H.lv === 'function') return H.lv() | 0; } catch (e) {} return 5; }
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
  function locked(k, id) { if (id === 's2_d_yside') return !fireOpen(); if (id === 's2_d_shside') return false; if (id === 's2_d_shut') return !(ST().shutOpen || (root.FFF_NS && FFF_NS.CL && FFF_NS.CL().rag));
    try { var NS = root.FFF_NS; if (NS && NS.doorShut && NS.doorShut(id, k)) return true; } catch (e) {}
    try { if (DP && DP.LOCKF) for (var i = 0; i < DP.LOCKF.length; i++) if (DP.LOCKF[i](k, id)) return true; } catch (e2) {}
    return false; }
  function lockOn(k, id) { /* the lock still hangs on the door: locked, or unlocked but never opened yet */ var L = LOCK[id]; if (!L) return null; if (id === 's2_d_shside') return fireOpen() ? null : L; if (id === 's2_d_yside') return fireOpen() ? null : L; if (locked(k, id)) return L; return (ST().dopen || {})[id] ? null : L; }
  var EL = {};
  function boxOf(k, d) { var z = P5.SZ[k], w = (P5.DW[d[5]] || 100); if (d[1] === 'N') return [d[2] - w / 2, z[2] - 150, w, 150]; if (d[1] === 'E') return [z[0] - z[3] + 1, d[2] + 10 - 150, 62, 150]; if (d[1] === 'W') return [z[3] - 63, d[2] + 10 - 150, 62, 150]; return null; }
  function build() { Object.keys(EL).forEach(function (id) { var e = EL[id]; if (e && e.parentNode) e.parentNode.removeChild(e); }); EL = {};
    var k = room(); if (!inDep(k)) return; css(); var h = host(); if (!h) return;
    try { if (BAN_RK !== k) { BAN_RK = k; var wb = document.getElementById('dpWaveBan'); if (wb) wb.remove(); } } catch (eB) {} /* t4582u: a Wave 2 banner never follows Ryo into the next room */
    (P5.DOORS[k] || []).forEach(function (d) { var b = boxOf(k, d); if (!b) return; var e = document.createElement('i'), two = d[5] === 'steel2', lk = lockOn(k, d[0]), shut = locked(k, d[0]) || !!lk;
      e.className = 'wprop bdoor k-' + d[5] + (two ? ' two' : '') + (d[1] === 'E' ? ' sE' : d[1] === 'W' ? ' sW' : '') + (shut ? '' : ' ajar'); e.dataset.door = d[0];
      e.style.left = Math.round(b[0]) + 'px'; e.style.top = Math.round(b[1]) + 'px'; e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px'; e.style.zIndex = 40;
      e.innerHTML = '<s></s><u class="a"></u>' + (two ? '<u class="b"></u>' : '') + (lk ? '<b class="' + lk + '"></b>' : '');
      h.appendChild(e); EL[d[0]] = e; });
    [].slice.call(h.querySelectorAll('.dpsafe')).forEach(function (n) { n.remove(); });
    if (!E().seal_depot && (k === 'dclock' || k === 'dyard')) {
      [].slice.call(document.querySelectorAll('#world .wsp.c2npc')).forEach(function (el) {
        if (!el.classList.contains('foe') && !/^(ryo|aoi|masa|c2_boss|mb2_depot)$/.test(el.dataset.who || '')) el.style.display = 'none';
      });
      try { var DD = INT[C2R[k]]; if (DD && DD.spots && DD.spots.some(function (q) { return /^md_c_/.test(q.id); })) { DD.spots = DD.spots.filter(function (q) { return !/^md_c_/.test(q.id); }); if (typeof tagsBuild === 'function') tagsBuild(); } } catch (eTc) {}
    }
    if (k === 'dclock') {
      var sf = document.createElement('i'); sf.className = 'wsafe dpsafe'; sf.innerHTML = '<b>SAFE ROOM</b>';
      sf.style.cssText = 'left:112px;top:310px;width:864px;height:430px;z-index:35'; h.appendChild(sf);
      var pq = document.createElement('i'); pq.className = 'lplaq dpsafe'; pq.textContent = 'SAFE ROOM';
      pq.style.cssText = 'left:544px;top:246px;z-index:45'; h.appendChild(pq);
      [['soda', 175], ['food', 255]].forEach(function (v) {
        var vm = document.createElement('i'); vm.className = 'wvend in dpsafe' + (v[0] === 'food' ? ' food' : '');
        if (typeof IMG !== 'undefined' && IMG.vend) vm.style.backgroundImage = 'url(' + IMG.vend + ')';
        vm.style.cssText += ';left:' + v[1] + 'px;top:296px;z-index:44'; h.appendChild(vm);
      });
      /* hotfix t4645u: the two safe-room vending machines are solid. .wvend.in is 52x106, anchored bottom-centre (margin -100px 0 0 -26px),
       * so soda (175,296) spans x 149..201 and food (255,296) spans x 229..281, y 196..296. Block the footprint; the stand points
       * dp_vsoda [176,404] and dp_vfood [255,368] stay on open floor in front. */
      try { var VD = INT[C2R.dclock]; if (VD && !VD._dpVend) { VD._dpVend = 1; VD.block = VD.block || [];
        [[149, 236, 201, 298], [229, 236, 281, 298]].forEach(function (q) { var b = q.slice(); b.dpv = 1; VD.block.push(b); });
        VD.G = null; if (typeof intGrid === 'function') { VD.G = intGrid(VD); if (W.inside && W.inside.id === VD.id) GRID = VD.G.g; } /* t4645u: the live grid must point at the rebuilt one */ } } catch (eV) {}
    }
    (P5.DOORS[k] || []).forEach(function (d) { if (d[3] !== 'dclock') return; var b = boxOf(k, d); if (!b) return;
      var dpq = document.createElement('i'); dpq.className = 'lplaq dpsafe'; dpq.textContent = 'SAFE ROOM';
      dpq.style.cssText = 'left:' + Math.round(b[0] + b[2] / 2) + 'px;top:' + Math.max(16, Math.round(b[1] - 10)) + 'px;z-index:46'; h.appendChild(dpq); });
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
        if (locked(k, a)) { W.doorHold = a; pop(a); if (a === 's2_d_yside') { snd('clash', 0.4); dv('fire:barred'); talk([['ryo', 'Barred from the other side.']]); return; } return act0.apply(this, arguments); }
        var lk = lockOn(k, a), args = arguments, self = this; hold = 1; W.dlg = true; W.path = []; try { if (W.ryo) W.ryo.v = 0; } catch (eV) {}
        var go = function () { hold = 0; W.dlg = false; if (a === 's2_d_shside' && !ST().fire) { ST().fire = 1; sv(); dv('fire:open'); } act0.apply(self, args); };
        if (lk) unlock(a, go); else through(a, go); return; } } catch (e) { hold = 0; dv('err:act:' + (e && e.message)); }
    return act0.apply(this, arguments); };
  /* ---- MASA-ALARM-RAID: Persona-style alarm sweep, subtle WebAudio pulse, Raid Clock, Wave 2 scaling & Depot HUD ---- */
  var RAID_CSS = '@keyframes dpSweep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
    '@keyframes dpStrobe{0%,100%{opacity:.22}50%{opacity:.46}}' +
    '#dpAlarm{position:fixed;inset:0;pointer-events:none;z-index:44;overflow:hidden;display:none}' +
    '#dpAlarm.on{display:block}' +
    '#dpAlarm .sw{position:absolute;left:50%;top:50%;width:160vmax;height:160vmax;margin:-80vmax 0 0 -80vmax;will-change:transform;animation:dpSweep 3.4s linear infinite}' +
    '#dpAlarm.h1 .sw{background:conic-gradient(from 0deg,rgba(255,175,45,0) 0 70%,rgba(255,175,45,.15) 85%,rgba(255,175,45,0) 100%)}' +
    '#dpAlarm.h2 .sw{background:conic-gradient(from 0deg,rgba(235,35,45,0) 0 60%,rgba(235,35,45,.24) 80%,rgba(235,35,45,0) 100%);animation-duration:2.2s}' +
    '#dpAlarm.h3 .sw{background:conic-gradient(from 0deg,rgba(255,25,40,0) 0 42%,rgba(255,25,40,.32) 60%,rgba(255,25,40,0) 74%,rgba(255,25,40,.28) 90%,rgba(255,25,40,0) 100%);animation-duration:1.5s}' +
    '#dpAlarm.h3 .vg{position:absolute;inset:0;background:radial-gradient(circle,transparent 48%,rgba(210,18,30,.38) 100%);animation:dpStrobe 1.1s ease-in-out infinite}' +
    '#dpWaveBan{position:fixed;left:50%;top:44%;transform:translateX(-50%);z-index:88;padding:8px 16px;border-radius:10px;background:rgba(160,18,28,.92);border:2px solid #ffd27a;color:#fff;font:900 13px/1.2 system-ui;letter-spacing:.06em;box-shadow:0 6px 20px rgba(0,0,0,.65);pointer-events:none;white-space:nowrap}';
  function raidCss() { if (document.getElementById('dpRaidCss')) return; var st = document.createElement('style'); st.id = 'dpRaidCss'; st.textContent = RAID_CSS; (document.head || document.documentElement).appendChild(st); }
  function raidHeat() { try { return (root.FFF_NS && FFF_NS.heat) ? (FFF_NS.heat() | 0) : 0; } catch (e) { return 0; } }
  function setRaidHeat(v, why) { try { if (root.FFF_NS && FFF_NS.setHeat) FFF_NS.setHeat(v, why); } catch (e) {} }
  /* subtle low WebAudio alarm pulse tucked under depot music at HEAT >= 2 */
  var aCtx = null, aOsc = null, aGain = null, aLfo = null, aOn = false;
  function alarmAudio(onFlag, h) { try {
    if (!onFlag || h < 2) { if (aGain && aCtx) { aGain.gain.setTargetAtTime(0, aCtx.currentTime, 0.08); } aOn = false; return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!aCtx) aCtx = (typeof AU !== 'undefined' && AU && AU.ctx) || new AC();
    if (aCtx.state === 'suspended') return; /* wait for user gesture */
    if (!aOsc) {
      aOsc = aCtx.createOscillator(); var flt = aCtx.createBiquadFilter(); aGain = aCtx.createGain();
      aOsc.type = 'triangle'; aOsc.frequency.value = 196;
      flt.type = 'lowpass'; flt.frequency.value = 420;
      aGain.gain.value = 0;
      aOsc.connect(flt); flt.connect(aGain); aGain.connect(aCtx.destination); aOsc.start();
      aLfo = aCtx.createOscillator(); var lg = aCtx.createGain(); aLfo.frequency.value = 0.85; lg.gain.value = 18;
      aLfo.connect(lg); lg.connect(aOsc.frequency); aLfo.start();
    }
    if (aLfo) aLfo.frequency.setTargetAtTime(h >= 3 ? 1.35 : 0.85, aCtx.currentTime, 0.1);
    aGain.gain.setTargetAtTime(h >= 3 ? 0.036 : 0.022, aCtx.currentTime, 0.12); aOn = true;
  } catch (eA) {} }
  var AL = null, AL_H = -1;
  function syncAlarm(k, active) {
    raidCss(); var h = active ? raidHeat() : 0;
    if (!AL || !AL.isConnected) { AL = document.createElement('div'); AL.id = 'dpAlarm'; AL.innerHTML = '<div class="sw"></div><div class="vg"></div>'; (document.getElementById('world') || document.body).appendChild(AL); }
    if (h !== AL_H) { AL_H = h; AL.className = h > 0 ? ('on h' + Math.min(3, h)) : ''; }
    var audOk = active && !busy() && !W.dgFight && k !== 'dclock' && h >= 2;
    alarmAudio(audOk, h);
  }
  function fmtClk(sec) { sec = Math.max(0, Math.floor(sec || 0)); var m = (sec / 60) | 0, r = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function raidGoal() {
    var h = function (id) { return !!(DP && DP.haveKey && DP.haveKey(id)); };
    var nsC = (root.FFF_NS && root.FFF_NS.CL) ? root.FFF_NS.CL() : {};
    if (nsC.rag) return 'Lift Shutter open — face Masa';
    if (h('shut') && h('lift')) return 'Pull Shutter Chain (Lift Anteroom)';
    if (h('loft') && !h('shut')) return 'Clear Dispatch Office for Shutter Override';
    if (h('cold') && !h('loft')) return 'Clear Cold Store for Loft Key';
    if (!h('cold')) return 'Clear Loading Bay for Cold Key';
    return 'Clear Bike Bay for Lift Key';
  }
  var KH = null, KH_SIG = '';
  /* ui-dmc-p2 (Ernest t4613u): P2 Persona 5 Street Tag raid HUD. Tilted comic-tag cluster under the top-left portrait
   * (timer + 3 slanted HEAT pips, then 4 colour-coded key badges, dim until found) and one slim borderless objective strip at the very bottom. */
  var P2_CSS = '#dpHud{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}' +
    '#dpHud .p2tag{position:absolute;left:6px;top:calc(env(safe-area-inset-top,0px) + 118px);transform:rotate(-3deg);transform-origin:0 0;filter:drop-shadow(3px 3px 0 rgba(0,0,0,.6))}' +
    '#dpHud .r1{display:flex;gap:5px;align-items:center}' +
    "#dpHud .tm{background:#fff;color:#0a0a0a;font:400 25px/31px 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:1.5px;padding:1px 14px 0 11px;height:31px;clip-path:polygon(0 0,100% 0,92% 100%,0 100%);box-shadow:inset 0 -4px 0 #e60012}" +
    "#dpHud .ht{background:#0a0a0a;height:31px;display:flex;align-items:center;gap:4px;padding:0 14px 0 12px;clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);font:400 15px/1 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:1px;color:#fff}" +
    '#dpHud .ht b{margin-right:2px;font-weight:400}' +
    '#dpHud .ht i{display:block;width:8px;height:18px;transform:skewX(-20deg);background:#3a3a3a}' +
    '#dpHud .ht i.on{background:#ff1a2a;box-shadow:0 0 5px #ff1a2a}' +
    '#dpHud .ht.h3 i.on{background:#ff3a1a}' +
    '#dpHud .r2{display:flex;gap:4px;margin-top:5px;margin-left:6px}' +
    '#dpHud .k{width:27px;height:25px;background:#0a0a0a;box-shadow:inset 0 0 0 2px var(--c);display:flex;align-items:center;justify-content:center;transform:skewX(-10deg)}' +
    '#dpHud .k svg{width:18px;height:18px;transform:skewX(10deg)}' +
    '#dpHud .k.dim{box-shadow:inset 0 0 0 2px #555;background:#1c1c1c}' +
    "#dpHud .p2obj{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);transform:translateX(-50%) rotate(-1.5deg);background:#0a0a0a;color:#fff;font:400 15px/25px 'Bangers','Racing Sans One',Impact,sans-serif;letter-spacing:.6px;padding:1px 12px 0 12px;height:26px;clip-path:polygon(2% 0,100% 0,98% 100%,0 100%);box-shadow:inset 6px 0 0 #e60012,3px 3px 0 rgba(230,0,18,.8);white-space:nowrap;max-width:94vw}" +
    '#dpHud .p2obj b{color:#ff2a3a;font-weight:400;margin-right:6px}';
  function p2Css() { if (document.getElementById('dpP2Css')) return; var st = document.createElement('style'); st.id = 'dpP2Css'; st.textContent = P2_CSS; (document.head || document.documentElement).appendChild(st); }
  function p2Key(c, dim) { return '<svg viewBox="0 0 24 24"><g fill="none" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="' + (dim ? '.55' : '1') + '"><circle cx="8" cy="12" r="4.2"/><path d="M12.2 12H21M18 12v3.4M15.2 12v2.4"/></g>' + (dim ? '' : '<circle cx="8" cy="12" r="1.4" fill="' + c + '"/>') + '</svg>'; }
  function depotHud() { try {
    var k = room(), show = inDep(k) && !E().seal_depot;
    syncAlarm(k, show);
    if (!show) { if (KH) KH.style.display = 'none'; KH_SIG = ''; return; }
    p2Css();
    if (!KH || !KH.isConnected) { KH = document.createElement('div'); KH.id = 'dpHud'; KH.className = 'p2';
      (document.getElementById('world') || document.body).appendChild(KH); }
    var h = function (id) { return !!(DP && DP.haveKey && DP.haveKey(id)); };
    var ks = [['cold', 'Cold Key', '#64b8ff'], ['loft', 'Loft Key', '#f0b84a'], ['lift', 'Lift Key', '#7ae28a'], ['shut', 'Shutter Override', '#ff7aa2']];
    var ht = raidHeat(), clk = fmtClk(ST().raidSec || 0), goal = raidGoal();
    var sig = clk + '|' + ht + '|' + ks.map(function (x) { return h(x[0]) ? 1 : 0; }).join(',') + '|' + goal;
    if (sig !== KH_SIG) { KH_SIG = sig;
      var pips = [0, 1, 2].map(function (i) { return '<i class="' + (i < ht ? 'on' : '') + '"></i>'; }).join('');
      var tag = '<div class="p2tag"><div class="r1"><div class="tm">' + clk + '</div><div class="ht' + (ht >= 3 ? ' h3' : '') + '"><b>HEAT</b>' + pips + '</div></div>' +
        '<div class="r2">' + ks.map(function (x) { var got = h(x[0]); return '<span class="k' + (got ? '' : ' dim') + '" style="--c:' + x[2] + '" title="' + x[1] + '" aria-label="' + x[1] + (got ? '' : ' (not found)') + '">' + p2Key(got ? x[2] : '#777', !got) + '</span>'; }).join('') + '</div></div>';
      var obj = '<div class="p2obj"><b>GOAL \u25b8</b>' + String(goal).toUpperCase() + '</div>';
      KH.innerHTML = tag + obj; }
    KH.style.display = (W.dlg || W.cut) ? 'none' : 'block';
  } catch (eK) {} }
  /* Heat-scaled Wave 2 reinforcements per combat room: HEAT 0=3 (12), HEAT 1=5 (+2, 20), HEAT 2=6 (+3, 24), HEAT 3=7 (+4, 28) */
  var W2_POS = { /* t4582u: every landing on open floor, clear of shelves, desks, bikes and walls (runtime snap below is the safety net) */
    dbay:  [[500, 460], [740, 600], [980, 560], [640, 420]],
    dcold: [[420, 480], [500, 620], [800, 450], [540, 560]],
    dbike: [[500, 540], [700, 720], [660, 470], [620, 620]],
    dloft: [[400, 620], [500, 350], [880, 720], [960, 560]]
  };
  /* t4582u runtime guard: open walkable floor with margin, and facing Ryo / the open room (never into a wall) */
  var FIX_ROOMS = ['dbay', 'dcold', 'dbike', 'dloft'];
  function gridSolid(D, x, y) { try { if (!D.G || !D.G.g) D.G = intGrid(D); var G = D.G, c = D.cell || 15, gx = Math.floor(x / c), gy = Math.floor(y / c); if (gx < 0 || gy < 0 || gx >= G.gw || gy >= G.gh) return true; return !!G.g[gy * G.gw + gx]; } catch (e) { return false; } }
  function openFloor(D, x, y, m) { m = m == null ? 22 : m; var pts = [[0, 0], [0, -m], [0, m], [-m, 0], [m, 0], [-m, -m], [m, -m], [-m, m], [m, m]];
    for (var i = 0; i < pts.length; i++) if (gridSolid(D, x + pts[i][0], y + pts[i][1])) return false; return true; }
  function nearestOpen(D, x, y) { if (openFloor(D, x, y)) return [x, y];
    for (var r = 20; r <= 420; r += 20) for (var a = 0; a < 24; a++) { var an = a * Math.PI / 12, nx = Math.round(x + Math.cos(an) * r), ny = Math.round(y + Math.sin(an) * r); if (openFloor(D, nx, ny)) return [nx, ny]; }
    return [x, y]; }
  root.FFF_M2FIX = { open: function (x, y) { var D = INT[C2R[room()]]; return D ? nearestOpen(D, x, y) : [x, y]; } };
  function faceGuard() { try {
    var k = room(); if (FIX_ROOMS.indexOf(k) < 0 || E().seal_depot || !W.ryo) return;
    var D = INT[C2R[k]]; if (!D) return;
    (W.dgF || []).forEach(function (f) {
      if (!f || f.dead || !f.s || !/^(dp356_|dpw2_)/.test(String(f.key || ''))) return;
      var s = f.s;
      if (!openFloor(D, s.x, s.y, 12)) { var o = nearestOpen(D, s.x, s.y); s.x = o[0]; s.y = o[1]; f.hx = o[0]; f.hy = o[1]; f.tx = null; try { place(s, 0); } catch (eP) {} }
      if (/^(dp356_|dpw2_)/.test(String(f.key)) && /^dpw2_/.test(String(f.key))) { /* landing spots of Wave 2 must be open too */
        if (f.hx != null && !openFloor(D, f.hx, f.hy)) { var o2 = nearestOpen(D, f.hx, f.hy); f.hx = o2[0]; f.hy = o2[1]; f.tx0 = o2[0]; f.ty0 = o2[1]; if (f.tx != null) { f.tx = o2[0]; f.ty = o2[1]; } } }
      var dx = W.ryo.x - s.x, dy = W.ryo.y - s.y;
      if (f.st === 'walk' && f.tx != null && Math.hypot(f.tx - s.x, f.ty - s.y) > 12 && /^dpw2_/.test(String(f.key)) && !f._arrived) return; /* still striding in from the door */
      if (/^dpw2_/.test(String(f.key)) && f.tx != null && Math.hypot(f.tx - s.x, f.ty - s.y) <= 12) f._arrived = 1;
      /* hotfix t4646u: walking / patrolling foes face where they walk (normal dgFrame + waddle). Only an idle foe whose drawn facing points straight into a wall is turned to face the room. */
      if (f.moving || (f.st === 'walk' && f.tx != null && Math.hypot(f.tx - s.x, f.ty - s.y) > 6)) return;
      var el = s.el, dd = el ? el.getAttribute('data-dir') : null; if (dd == null) return;
      var DV = [[0, 1], [-1, 0], [1, 0], [0, -1]][+dd]; if (!DV) return;
      if (+dd !== 3 && !gridSolid(D, s.x + DV[0] * 34, s.y + DV[1] * 34)) return; /* t4646u: an idle foe drawn with his back to the camera (dir 3) is turned too (raid/no_enemy_facing_wall) */
      var fa = Math.atan2((D.h || 800) / 2 - s.y, (D.w || 1000) / 2 - s.x);
      f.fa = fa; try { if (typeof waddle === 'function') waddle(s, 0, fa); } catch (eW) {}
    });
  } catch (eF) {} }
  setInterval(faceGuard, 120);
  if (typeof lieEl === 'function') { var lie0 = lieEl; lieEl = function (id) { /* t4582u: a downed depot man lies in Masa's orange look, never the purple K1 sheet */
      try { var k = room(); if (inDep(k) && !E().seal_depot && /^(c2_boso|c2_rider_mechanic|c2_rider_loader)$/.test(String(id)) && IMG.c2_bosoD_lie) { arguments[0] = 'c2_bosoD'; } } catch (eL) {}
      return lie0.apply(this, arguments); }; }
  function drawnDir(f) { /* t4582u: foes patrol facing where they walk; a man walking toward the north wall showed his back. Depot foes always show the side toward Ryo. */
    try { var s = f.s, e = s.el; if (!e || !W.ryo) return; var dx = W.ryo.x - s.x, dy = W.ryo.y - s.y;
      var want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
      if (want === 3) want = 0; /* Ryo north of him: still show the front, never the back into the room */
      var cur = e.getAttribute('data-dir'); if (cur == null || +cur === want) return;
      var bp = e.style.backgroundPosition || ''; var m = /^(\S+)\s+(\S+)$/.exec(bp.trim()); if (!m) return;
      var yv = parseFloat(m[2]); if (!isFinite(yv)) return; var unit = m[2].replace(/[-\d.]/g, '');
      var step = (yv + 3 * (unit === 'px' ? 1 : 1)); /* rows are evenly spaced from -3px */
      var rowH = null; var rows = { 0: -3, 1: -113, 2: -223, 3: -332 };
      var bs = e.style.backgroundSize || '';
      e.style.backgroundPosition = m[1] + ' ' + rows[want] + 'px'; e.setAttribute('data-dir', '' + want); s.bwd = want;
    } catch (eD) {} }
  var fg0 = faceGuard;
  /* hotfix t4646u: no drawnDir override; walking depot foes keep the direction dgFrame / waddle draw for their movement (no moonwalk). */
  if (typeof dgFrame === 'function') { var dgF0 = dgFrame; dgFrame = function () { var r = dgF0.apply(this, arguments); try { faceGuard(); } catch (e) {} return r; }; }
  function waveCount(h) { return h >= 3 ? 4 : h === 2 ? 3 : h === 1 ? 2 : 0; }
  var BAN_RK = null;
  function waveBanner(txt) { try { BAN_RK = room();
    var old = document.getElementById('dpWaveBan'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'dpWaveBan'; el.textContent = txt;
    (document.getElementById('world') || document.body).appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 6000);
  } catch (e) {} }
  function pickRoomDoors(k) {
    var D = INT['c2_nq_' + k], doors = (D && D.spots || []).filter(function (q) { return q.to && q.at; });
    if (!doors.length) return [[W2_POS[k][0][0], W2_POS[k][0][1]]];
    var rx = (W.ryo && W.ryo.x) || 500, ry = (W.ryo && W.ryo.y) || 500;
    doors.sort(function (a, b) {
      var da = Math.hypot(a.at[0] - rx, a.at[1] - ry), db = Math.hypot(b.at[0] - rx, b.at[1] - ry);
      return db - da; /* farthest doorway from Ryo first */
    });
    return doors.map(function (q) { return [q.at[0], q.at[1]]; });
  }
  function waveFlash() { try {
    var fl = document.createElement('div');
    fl.style.cssText = 'position:fixed;inset:0;z-index:68;pointer-events:none;background:rgba(255,36,48,.28);transition:opacity .45s ease-out';
    (document.getElementById('world') || document.body).appendChild(fl);
    requestAnimationFrame(function () { fl.style.opacity = '0'; });
    setTimeout(function () { if (fl.parentNode) fl.remove(); }, 500);
  } catch (e) {} }
  function waveCheck(k) { try {
    if (!k || E().seal_depot || !W2_POS[k]) return;
    var h = raidHeat(), n = waveCount(h); if (!n) return;
    var st = ST(); st.w2 = st.w2 || {};
    var S = c2S(); S.f = S.f || {};
    var baseN = (DP && DP.PATROL_N && DP.PATROL_N[k]) || 0;
    if (baseN > 0 && DP.downIn(k) < baseN) return; /* wait until Wave 1 cleared */
    var pts = W2_POS[k].slice(0, n), doors = pickRoomDoors(k), spawned = 0;
    W.dgF = W.dgF || [];
    pts.forEach(function (pt, i) {
      var key = 'dpw2_' + k + '_' + i;
      if (S.f[key]) return;
      if (W.dgF.some(function (f) { return f.key === key && !f.dead; })) return;
      var dr = doors[i % doors.length];
      var fid = 'c2_boso'; /* t4582u: Wave 2 is Masa's orange crew only */
      var lkW = root.FFF_LOOK; root.FFF_LOOK = { c2_boso: 'c2_bosoD' }; /* orange look B, never the purple look A */
      var sp; try { sp = intSprite(fid + '_map', SPH * (C2K[fid] || C2K.c2_boso || 1.15), 'dgfoe'); } finally { root.FFF_LOOK = lkW; }
      sp.el.dataset.who = fid; sp.el.classList.add('foe', 'c2foe', 'dp356', 'dpw2');
      sp.x = dr[0] + ((i % 2) ? 14 : -14); sp.y = dr[1];
      var DD = INT[C2R[k]], lp = DD ? nearestOpen(DD, pt[0], pt[1]) : pt; pt = lp; /* t4582u: land on open floor */
      place(sp, 0);
      var ang = Math.atan2(pt[1] - sp.y, pt[0] - sp.x);
      W.dgF.push({ key: key, id: fid, s: sp, hx: pt[0], hy: pt[1], tx0: pt[0], ty0: pt[1], tr: 140, c2: 1, grp: 'dpw2_' + k, crew: null, tx: pt[0], ty: pt[1], wait: i * 0.25, st: 'walk', stun: 0, lv: depLv(), fa: ang });
      spawned++;
    });
    if (spawned && (st.w2[k] || 0) < n) { st.w2[k] = n; sv(); snd('alert', 0.55); waveFlash(); waveBanner('ALARM REINFORCEMENTS! WAVE 2/2 (+' + n + ')'); dv('wave2:' + k + ':' + n); }
  } catch (eW) { dv('err:wave2:' + (eW && eW.message)); } }
  function yardBrief() { try {
    if (room() !== 'dyard' || E().seal_depot || ST().briefed || busy()) return;
    ST().briefed = 1; sv(); dv('yard:brief');
    talk([['aoi', 'Masa\u2019s barred behind the Lift Shutter. Clear each room to unlock the next: Loading Bay for the Cold Key, Cold Store for the Loft Key, Bike Bay for the Lift Key, and Dispatch Office for the Shutter Override.'],
      ['ryo', 'Watch the Raid Clock and alarm. Higher HEAT brings reinforcements rushing in and powers up Masa — finish fights fast or hit the Bike Bay alarm breaker.']]);
  } catch (eB) {} }
  /* Turn-based battle Heat pressure: <=3 turns FAST CLEAR, >=4 turns +1 HEAT */
  if (typeof onFightEnd === 'function') { var ofeR = onFightEnd; onFightEnd = function (win, c) {
    var r = ofeR.apply(this, arguments);
    try { if (win && c && c.dgk && /^(dp356_|dpw2_)/.test(String(c.dgk)) && !E().seal_depot) {
      var b = root.FFF_UI && FFF_UI.ST && FFF_UI.ST.b;
      var turns = (b && b.s && b.s[0] && b.s[0].turns) | 0;
      if (turns >= 4) { setRaidHeat(raidHeat() + 1, 'slow_fight'); try { toast('Crew radioed in (' + turns + ' turns)! +1 HEAT'); } catch (e) {} }
      else if (turns > 0) { try { toast('FAST CLEAR (' + turns + ' turns)! Alarm held steady.'); } catch (e) {} }
      setTimeout(function () { waveCheck(room()); depotHud(); }, 450);
    } } catch (eF) {}
    return r; }; }
  P5.depotHud = depotHud; P5.waveCheck = waveCheck;
  if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { build(); gate(); waveCheck(room()); depotHud(); if (room() === 'dyard' && !ST().briefed) setTimeout(yardBrief, 350); } catch (e) { dv('err:build:' + (e && e.message)); } return r; }; }
  var lastTick = 0;
  if (typeof c2Frame === 'function') { var fk0 = c2Frame; c2Frame = function (dt) { var r = fk0.apply(this, arguments); try {
    var k = room(), inD = inDep(k) && !E().seal_depot;
    if (inD && !busy() && !W.dgFight && k !== 'dclock' && k !== 'dshut') {
      var st = ST(), prev = st.raidSec || 0, next = prev + Math.min(dt || 0.016, 0.1);
      st.raidSec = next;
      var step0 = Math.floor(prev / 150), step1 = Math.floor(next / 150);
      if (step1 > step0 && raidHeat() < 3) { setRaidHeat(raidHeat() + 1, 'timer'); try { toast('RAID ALARM ESCALATED · +1 HEAT'); } catch (eT) {} sv(); }
    }
    var now = performance.now(); if (now - lastTick > 250) { lastTick = now; depotHud(); }
  } catch (e) {} return r; }; }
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
