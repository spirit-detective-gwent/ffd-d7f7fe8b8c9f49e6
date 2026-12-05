# Erik t1171u/t1172u: never more than 3 enemies in one overworld group, and escort groups never stack next to another group.
# P.CREW 5 -> 3 (layout() already pops L.m down to P.CREW, and the spot groups' n follow it, so gangSplit(3) = [3], one wave).
rep(r'''var P = {"MAX_GROUPS":2,"CREW":5,''', r'''var P = {"MAX_GROUPS":2,"CREW":3,''', tag='W2')
# any old path/talk pack def (P1-P12, GB1-GB4, G1-G8 if ever re-used) spawns at most 3 bodies
rep(r'''function spawnPathPack(def) {
  if (packBodies('path').length + def.n > PACK_CAP) return;''', r'''function spawnPathPack(def) {
  if (def.n > 3) def.n = 3; /* ch1-script W2: never more than 3 enemies in a group */
  if (packBodies('path').length + def.n > PACK_CAP) return;''', tag='W2')
import re as _re
for g in ['G1','G2','G3','G4','G5','G6','G7','G8']:
    _c = s.count("{ id: '%s', n: 5," % g); rep("{ id: '%s', n: 5," % g, "{ id: '%s', n: 3," % g, n=_c, tag='W2')
# no stacking: a marching group holds (stands still) while it is within 400px of another live group that is nearer the gym;
# a new group never spawns within MIN_SEP of where a live group is now (sp.at follows the march).
rep(r'''/*OWDREAD_END*/
c1eGroupsTick = director;''', r'''/* ---- ch1-script W2: never more than 3 enemies in a scene (TEND_CONDUIT etc. add to the base layout), the lead always kept ---- */
var layoutW2 = layout;
layout = function () { var L = layoutW2.apply(this, arguments), i;
  while (L && L.m && L.m.length > 3) { for (i = L.m.length - 1; i > 0 && L.m[i].who === 'bully1'; i--); L.m.splice(i, 1); }
  return L; };
/* ---- ch1-script W2: escort groups never stack next to another group ---- */
var owWalkW2 = owWalk;
owWalk = function (scn, M, dt) { var me = scn.sp.at, gd = typeof gymEnergyDist === 'function' ? gymEnergyDist : null, k, o, d;
  for (k in SC) { o = SC[k]; if (o === scn || !o.sp || !o.mem.some(function (q) { return W.roam.indexOf(q) >= 0; })) continue;
    d = Math.hypot(o.sp.at[0] - me[0], o.sp.at[1] - me[1]); if (d > 400) continue;
    var ahead = gd ? gd(o.sp.at[0], o.sp.at[1]) < gd(me[0], me[1]) : o.born < scn.born;
    if (ahead && !(o.tk && o.tk.on) && !hitR(o.bb, camR([P.OFFCAM_MARGIN, P.OFFCAM_MARGIN]))) { despawn(o, 'w2stack'); continue; } /* a posed group off camera just goes */
    if (ahead) { if (scn.tk && scn.tk.lead && scn.tk.lead.s) waddle(scn.tk.lead.s, 0, scn.tk.lead.fa); if (!scn.w2h) { scn.w2h = 1; evx('hold:' + scn.sp.id + ':' + o.sp.id); } return; } }
  if (scn.w2h) { scn.w2h = 0; evx('go:' + scn.sp.id); } return owWalkW2.apply(this, arguments); };
/*OWDREAD_END*/
c1eGroupsTick = director;''', tag='W2')
# #9 follow-up: 'You're on the list too.' no longer overlaps the victim's bubble. A new purple bubble replaces any near it;
# the engage line has priority, so a victim line never covers it while it is up.
rep(r"""function owBub(s, t, ms) { try { var b = document.createElement('div'); b.className = 'wbub2' + (t && t.length > 2 ? ' owtalk' : ''); /* ch1-script #9: wide dull-purple bubble */ b.textContent = t; b.style.left = s.x + 'px'; b.style.top = (s.y - SPH - 4) + 'px'; layer.parentNode.appendChild(b); setTimeout(function () { b.remove(); }, ms || Math.max(1500, t.length * 75)); } catch (e) {} }""",
    r"""var OWB = []; /* live purple bubbles: [el, x, y, pri] (ch1-script W2: never two overlapping) */
function owBub(s, t, ms, pri) { try { var x = s.x, y = s.y - SPH - 4, i, o;
  for (i = OWB.length - 1; i >= 0; i--) { o = OWB[i]; if (!o[0].parentNode) { OWB.splice(i, 1); continue; } if (Math.abs(o[1] - x) < 220 && Math.abs(o[2] - y) < 60) { if (o[3] && !pri) return; o[0].remove(); OWB.splice(i, 1); } }
  var b = document.createElement('div'); b.className = 'wbub2' + (t && t.length > 2 ? ' owtalk' : ''); /* ch1-script #9: wide dull-purple bubble */ b.textContent = t; b.style.left = x + 'px'; b.style.top = y + 'px'; layer.parentNode.appendChild(b); OWB.push([b, x, y, pri ? 1 : 0]); setTimeout(function () { b.remove(); }, ms || Math.max(1500, t.length * 75)); } catch (e) {} }""", tag='W2')
rep(r"""var t = OW_T[s.type]; if (t && t.eng && q && q.s) owBub(q.s, t.eng); }""", r"""var t = OW_T[s.type]; if (t && t.eng && q && q.s) owBub(q.s, t.eng, 2200, 1); }""", tag='W2')
