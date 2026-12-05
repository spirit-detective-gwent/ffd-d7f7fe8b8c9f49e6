/*GKASSIST_UI_BEGIN*/
/* gouki-bondchoice: the survivors' one-time assists in the final round (story ctx.gkAssist from the world: [{ k, nm, fx, t, h, url }]).
 * A column of chips at the right edge; a tap is a free action (it does not use your turn). chair = Gouki loses his next turn (stun);
 * shout = his next non-special hit misses (b.gkDodge, engine); chain = his next hit -4 (his buff); three = Guard 0 + Mark +3. No loop. */
function gkAsRender() { var b = ST.b, c = ST.story && ST.story.ctx, A = c && c.gkAssist, p = document.getElementById('gkAs');
  if (!b || !A || !A.length || !ST.inGame) { if (p) p.remove(); return; }
  if (!p) { var host = document.getElementById('game'); if (!host) return; p = document.createElement('div'); p.id = 'gkAs'; host.appendChild(p); b.gkAsUsed = b.gkAsUsed || {};
    A.forEach(function (a) { var e = document.createElement('button'); e.type = 'button'; e.className = 'gkAsB' + (a.k === 'all' ? ' all' : ''); e.dataset.k = a.k;
      e.innerHTML = '<i' + (a.url ? ' style="background-image:url(' + a.url + ')"' : '') + '></i><b>' + (a.k === 'all' ? 'ALL 3' : a.nm) + '</b><small>' + a.t + '</small>';
      e.setAttribute('aria-label', a.h); e.onclick = function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); gkAsTap(a, e); }; p.appendChild(e); });
    addLog('<b>They stayed.</b> ' + A.map(function (a) { return a.k === 'all' ? '' : a.nm; }).filter(Boolean).join(', ') + ' can each help once. Tap a face (it doesn\u2019t use your turn).'); ev('match:gkas:on:' + A.map(function (a) { return a.k; }).join(',')); }
  var used = b.gkAsUsed || {}, off = b.over || b.turn !== 0 || ST.busy || ST.phase === 'mull';
  [].forEach.call(p.querySelectorAll('.gkAsB'), function (e) { var u = !!used[e.dataset.k]; e.classList.toggle('used', u); e.disabled = u || off; }); }
function gkAsTap(a, el) { var b = ST.b; if (!b || b.over || b.turn !== 0 || ST.busy || ST.phase !== 'play') return; b.gkAsUsed = b.gkAsUsed || {}; if (b.gkAsUsed[a.k]) return;
  var g = (b.grp && b.grp[0]) || b.s[1], f = sideEl(1), fe = f && (f.querySelector('.fbody') || f), me = sideEl(0), mb = me && (me.querySelector('.fbody') || me); if (!g) return;
  b.gkAsUsed[a.k] = 1;
  if (a.fx === 'chair') { g.stun = 1; floatAt(fe, 'STAGGERED', 'brk', -50); AU.play('clash', { gain: 0.8 }); shakeEl(f, 'hit'); }
  else if (a.fx === 'shout') { b.gkDodge = 1; floatAt(mb, 'WARNED', 'dge', -40); AU.play('whoosh', { gain: 0.6 }); }
  else if (a.fx === 'chain') { g.buff = (g.buff | 0) - 4; floatAt(fe, 'NEXT HIT \u22124', 'buf', -50); AU.play('tick', { gain: 0.7 }); }
  else if (a.fx === 'three') { g.guard = 0; g.ctr = 0; g.mark = (g.mark | 0) + 3; floatAt(fe, 'GUARD BROKEN \u00b7 MARK +3', 'brk', -50); AU.play('shatter', { gain: 0.7 }); }
  addLog('<b>' + a.h + '</b>'); ev('match:gkas:' + a.k + ':' + a.fx); render(false); }
/*GKASSIST_UI_END*/
