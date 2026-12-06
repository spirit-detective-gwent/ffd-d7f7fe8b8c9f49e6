  /* UDON CORNER: Fryer Roar. The shop's vent fan roars T.roar s (steam puff = the tell, 0.8 s before), then is quiet T.quiet s.
     While it roars, every hearing radius (run, walk, close) drops to T.k (40%), so Ryo can walk past; quiet = full range. One analytic clock,
     paused while something owns the screen; restarts at "quiet" after a fight. */
  TW.fryer = function (D, ns) {
    var T = D.twist, tc = 0, ph0 = '', wb = false, PF = null, base = null;
    function A() { return ns.api; }
    function setK(k) { var a = A(); if (!a) return; var C = a.CFG; if (!base) base = { h: C.hearR, w: C.walkR, c: C.closeR }; C.hearR = base.h * k; C.walkR = base.w * k; C.closeR = base.c * k;
      a.MEN.forEach(function (f) { try { f.ring.style.width = f.ring.style.height = (2 * C.hearR) + 'px'; f.ring._tf = ''; a.coneDraw(f); } catch (e) {} }); }
    function chipF(st) { chip('<b>FRYER</b><i class="' + (st === 'roar' ? 'hot' : '') + '">' + (st === 'roar' ? 'ROAR \u00b7 walk' : st === 'tell' ? 'spinning up' : 'quiet') + '</i>'); }
    function phase(st) { ph0 = st; evg('fryer:' + st); chipF(st); var a = A();
      if (st === 'tell') { if (PF) { PF.classList.remove('on'); void PF.offsetWidth; PF.classList.add('on'); } }
      if (st === 'roar') { setK(T.k); try { a.snd('rumble', 0.25); } catch (e) {} }
      if (st === 'quiet') { setK(1); if (PF) PF.classList.remove('on'); } }
    ns.phase = function () { return ph0; };
    ns.clock = function (t) { if (t != null) { tc = t; ph0 = ''; } return tc; };
    return {
      pop: function () { tc = 0; ph0 = ''; wb = false; PF = el('gspuff', '<i></i><i></i><i></i>'); PF.style.left = T.vent[0] + 'px'; PF.style.top = T.vent[1] + 'px'; },
      leave: function () { setK(1); PF = null; ph0 = ''; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { setK(1); chip(''); ph0 = 'end'; if (PF) PF.classList.remove('on'); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { if (!wb) { wb = true; } return; }
        if (wb) { wb = false; tc = 0; ph0 = ''; }
        tc += dt; var P = T.roar + T.quiet, u = tc % P, st = u < T.quiet - T.tell ? 'quiet' : u < T.quiet ? 'tell' : 'roar';
        if (st !== ph0) phase(st); }
    };
  };
