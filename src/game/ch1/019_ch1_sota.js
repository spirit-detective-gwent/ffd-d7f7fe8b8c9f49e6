/*SOTA_BEGIN*/
/* sun3-sota (Ernest t3479u): Sota connection scenes + the new Ch1 shrine ending (up to Ban walking off). Source: tools/sota/sota.js,
 * spliced by tools/ch1final/sota_edits.py. Everything is event-driven (scene rows, one-shot CSS transitions, short WebAudio cues); no standing loops.
 *  1. First match  : the first Sota match only (!h.ci) adds one beat to hhAfter (a loss line; a win keeps his banter quip), then Aoi's training.
 *                    The brother reveal lives in the Kitsune BOY turn-in (tools/kboy/kb_script.js, merged sun3-kboyscript).
 *  2. Scared       : after the Library hand-in, the first School Hallway visit: Sota at the Music Room piano tapping the Kitsune BOY start-up tune
 *                    (sotaHall, sotaTuneLoop). No handheld: it is in the confiscation box.
 *  3. Helps        : first talk after the Art & Music Wing falls: a saved Ramune, "You'll need this more than me" (+1 Soda) (sotaTalk).
 *  4. Spots        : after he teaches the game he stands in the School Hallway at a spot that moves with progress; a short chat per spot (sotaPlace / sotaTalk).
 *  Library         : after his unplug, his hand goes to an empty pocket: "They took it. And it's not even mine." (it is his brother's; the turn-in pays it off)
 *  Ending          : sunset to dusk at the broken shrine. Nurse, Sota (his brother's scuffed, taped handheld in hand), saved students. ONLY overworld sprites
 *                    (Ernest t3546u-t3553u): Ban walks up from the bottom of the screen toward Sota's back during and after his happy line (soft
 *                    footsteps, the bed fades, the camera leans in); Sota turns round still smiling; camera in close on the sprites; "Huh? Who are y-";
 *                    sotaKill: no wind-up, Ban's punch frame dashes in, silence, white/red hit flash, star impact, shake, punch-in, hit-stop, cloth out
 *                    his back; cut to his face (sprite-style shock frame, 4x), the eyes go dim; Ban lowers his arm like nothing; Sota kneels, drops;
 *                    the handheld falls and cracks (first sound since the punch); linger; pull back; Ban crouches, his two lines, walks off
 *                    and kicks the broken handheld aside; Ryo and Aoi run to him; a long quiet beat; engine; the clean chime over the Chapter 1 card.
 *                    Reaction frames come from the game's own cel rig (tools/sota/art2). Sota stays dead for this run (SAVE.sota.dead).
 *  Lost quest      : dying before the Kitsune BOY quest is finished closes it (sotaQuestLost, SAVE.hh.lost): no journal, markers or glints left. */
var SOTA_SPOTS = { /* [School Hallway x, y], the chat the first time he is there, and a one-liner after */
  a0: { at: [1650, 296], first: [['s_boy', 'Too quiet on my own. Out here I can hear people.'], ['ryo', 'Stay where the nurse can see you.'], ['s_boy', 'Deal.']], again: [] },
  a: { at: [1650, 296], first: [['s_boy', 'Out here I can hear people. It helps.'], ['ryo', 'Stay where the nurse can see you.'], ['s_boy', 'Deal.']], /* GGD-365: no repeat of the a0 chat; the Art & Music briefing follows (SOTA_BRIEF.art) */
       again: [['s_boy', 'Still practicing. Rematch whenever.']] },
  b: { at: [960, 304], first: [['s_boy', 'The drum stopped. I could hear it through the floor all night.'], ['ryo', 'Mai\u2019s down.'], ['s_boy', '{quiet}I kept tapping the four notes so I wouldn\u2019t walk. I think it worked.{/quiet}']],
       again: [['s_boy', 'It\u2019s quiet by the Music Room now. Rematch?']] },
  c: { at: [1190, 300], first: [['s_boy', 'I heard the PA. He said thirteen. Is that bad?'], ['s_boy', 'Kurata gave me extra bread once. I thought he was nice.'], ['aoi', 'He was feeding them to Gouki.'], ['s_boy', '{quiet}\u2026I ate it.{/quiet}'], ['ryo', 'You didn\u2019t know. He did.']],
       again: [['s_boy', 'Vending machine onigiri. Not the same. Rematch?']] },
  d: { at: [330, 330], first: [['s_boy', 'Everybody says the gym\u2019s next. Gouki\u2019s gym.'], ['ryo', 'It is.']],
       again: [['s_boy', 'Come back after the gym, okay? Rematch.']] } };
var SOTA_X = {
  matchW: [['@fn', function (nx) { sotaGiftTurn(nx); }], ['', '<p class="dim">Sota digs a Ramune out of his blazer and slaps it into Ryo\u2019s palm.</p>'], ['@fn', function (nx) { sotaGiftFx('hh1', nx); }],
    ['ryo', 'It\u2019s warm.'], ['s_boy', 'It\u2019s been in my pocket all day. Winners don\u2019t get to complain.'], ['ryo', 'Watch me.'], ['s_boy', '{quiet}It\u2019s brighter when you play. I knew it.{/quiet}']], /* sodagift Moment B: his quip ("Soda's on me") comes first from HH_C1L; this pays it off. Sota winning gives nothing */
  matchL: [['s_boy', 'Close one. You\u2019ve got good hands, though.'], ['s_boy', '{quiet}It\u2019s brighter when you play. I knew it.{/quiet}']],
  match: [],
  hall: [['', '<p class="dim">From the Music Room, four piano notes. A pause. The same four again.</p>'], ['aoi', 'Someone\u2019s in there.']],
  scared1: [
      ['', "<p class=\"dim\">Sota sits at the piano, back to the door. He taps four keys. Again.</p>", { keys: "once" }],
      ["s_boy", "Don’t— Oh. It’s you. From the library."],
      ["aoi", "Arai. You’re shaking."],
      ["s_boy", "Piano’s cold. That’s all."]],
  scared2: [
      ['', "<p class=\"dim\">Ryo sits down on the floor beside him.</p>"],
      ["s_boy", "Six from my class are gone. Every time, the gym gets louder."],
      ["s_boy", "These four notes are Shōnen Showdown’s start-up tune.", { keys: "loop" }],
      ["s_boy", "My brother and I played it every night. It’s the only thing that still sounds normal."],
      ["s_boy", "I saw you fight in the library. Your hands went orange. Like a pilot light."],
      ["s_boy", "It flared up, then died. Like a beginner in Shōnen Showdown."],
      ["aoi", "You saw that?"],
      ["s_boy", "Yeah. Clear as day."],
      ["aoi", "It flares. I keep telling him to keep it under control."],
      ["s_boy", "Beginners blow their whole SUPER meter in one rush. Then they’ve got nothing left."],
      ["s_boy", "My brother says the good fighters hold it. Steady. Till the hit that matters."],
      ["aoi", "…Till the hit that matters."],
      ["s_boy", "…Can you beat whatever’s doing this?"],
      ["ryo", "I will."],
      ['', "<p class=\"dim\">Sota breathes out. The four notes come again, softer. A game’s start-up tune.</p>", { keys: "soft" }]],
  scared3: [['aoi', 'Wait by the nurse, Arai-kun.'], ['s_boy', 'Okay. \u2026Thanks for sitting with me.'], ['', '<p class="dim">He walks out toward the nurse\u2019s hallway.</p>']],
  help: [['s_boy', 'Wait. Before you go back out.'], ['', '<p class="dim">Sota presses a cold Ramune into Ryo\u2019s hand.</p>'], ['@fn', function (nx) { sotaSodaShow('d'); setTimeout(nx, 500); }],
    ['s_boy', 'I was saving it for after I beat you. You\u2019ll need this more than me.'], ['ryo', 'Keep it.'],
    ['s_boy', 'No. Drink it when it gets bad in there.'], ['ryo', '\u2026Thanks, Arai.'], ['s_boy', '{quiet}Sota. Just Sota.{/quiet}'], ['ryo', 'Thanks, Sota.'], ['', '<p class="dim">He grins.</p>'], ['s_boy', 'Don\u2019t lose.']] };
/* sodagift (Ernest t4160u / t4163u): three one-shot Ramunes from Sota on SAVE.sota.gift = { a0, hh1, b } (spot d's o.s3 Ramune stays as it was).
 *  a0  : his first talk after the library rescue (spot a0 before the turn-in; if the turn-in came first, his first hallway talk after it)
 *  hh1 : Ryo wins the FIRST handheld match (SOTA_X.matchW). Rematches never give one; Sota winning gives nothing
 *  b   : his spot-b talk after Mai (mb_art); a missed one carries to his first spot-c talk, never later
 * The flag and the Ramune are saved BEFORE the scene, so a reload mid-scene never repeats it. None while Sota is dead or out of yen (a broke spot only
 * postpones it). Staging: overworld sprites only. Sota turns to Ryo, the narration line, then Ryo's pick clip, the pickup sound and the toast. */
var SOTA_GIFT = {
  a0: [['@fn', function (nx) { sotaGiftTurn(nx); }], ['s_boy', 'Here. The library machine still takes coins. Only thing in there that wasn\u2019t humming.'],
    ['', '<p class="dim">Sota rolls a cold Ramune across to Ryo.</p>'], ['@fn', function (nx) { sotaGiftFx('a0', nx); }],
    ['ryo', 'You bribing me, Arai?'], ['s_boy', 'It\u2019s a thank-you. Bribes cost extra.']],
  b: [['@fn', function (nx) { sotaGiftTurn(nx); }], ['s_boy', 'Here. Ramune. For in there.'], ['s_boy', 'Drum stopped, so the machine by the Music Room quit buzzing. Got two.'],
    ['', '<p class="dim">He holds one out.</p>'], ['@fn', function (nx) { sotaGiftFx('b', nx); }],
    ['ryo', 'Two? Big spender.'], ['s_boy', 'One\u2019s yours. Don\u2019t make it weird.'], ['ryo', 'Too late.']],
  a: [['@fn', function (nx) { sotaGiftTurn(nx); }], ['s_boy', 'Here. Ramune. For in there.'], ['', '<p class="dim">Sota rolls a cold bottle across the sill.</p>'], ['@fn', function (nx) { sotaGiftFx('a', nx); }],
    ['ryo', 'Heh. Thanks.'], ['s_boy', 'Bring the bottle back empty.']],
  c: [['@fn', function (nx) { sotaGiftTurn(nx); }], ['s_boy', 'Here. Ramune. For in there.'], ['', '<p class="dim">He holds out the last cold bottle from the machine.</p>'], ['@fn', function (nx) { sotaGiftFx('c', nx); }],
    ['ryo', 'The last one?'], ['s_boy', 'The last cold one in the building. Don\u2019t waste it.'], ['ryo', 'Tch. I don\u2019t waste things.']] }; /* GGD-365: a soda before every base (a Art, b Cafe, c Storehouse; d is SOTA_X.help) */
function sotaGiftS() { var o = sotaS(); if (!o.gift || typeof o.gift !== 'object') o.gift = {}; return o.gift; }
function sotaBroke() { try { return !!(root.FFF_HH && FFF_HH.purse && FFF_HH.purse.money('sota') < 1); } catch (e) { return false; } }
function sotaGiftOk(k) { return !sotaGone() && !sotaGiftS()[k] && !sotaBroke(); }
function sotaGiftTake(k) { var g = sotaGiftS(); g[k] = 1; SAVE.soda = SAVE.soda || {}; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; sotaSodaReserve(k); save(); ev('world:sota:gift:' + k + ':' + SAVE.soda.ramune); }
function sotaGiftSpr() { var q = (W.hhS || []).filter(function (r) { return r && r.id === 'sota' && r.s; })[0]; return q ? q.s : null; }
function sotaGiftTurn(nx) { var s = sotaGiftSpr(), r = W.ryo; /* Sota turns to Ryo, Ryo to Sota */
  try { if (s && r) { waddle(s, 0, Math.atan2(r.y - s.y, r.x - s.x)); r.dir = dirTo(r, s.x, s.y); place(r, 0); } } catch (e) {} setTimeout(nx, 180); }
function sotaGiftFx(k, nx) { var r = W.ryo, s = sotaGiftSpr(), went = false, fin = function () { if (went) return; went = true;
    try { if (s && r) { r.dir = dirTo(r, s.x, s.y); place(r, 0); } } catch (e) {} ev('world:sota:gift:fx:' + k); setTimeout(nx, 700); };
  sotaSodaShow(k); /* sodafix + sotarw: the count (no +1 pop) and the sound land the moment it is in his hand, before the pick clip */
  try { if (!actPlay('pick', r, fin)) fin(); } catch (e) { fin(); } setTimeout(fin, 2600); /* never hang the scene on the clip */ }
/* sodafix (Ernest t4228u): every Sota Ramune shows the moment it changes hands. The count was saved before the scene (no repeat on a reload) but
 *  the HUD only repainted at the end of the pick clip (spot d's never: it waited for the next room), and the toast fired mid-scene, where
 *  body.fff-dlg-on hides #wtoast, so its 3.2 s ran out unseen under the next line. Now: hud() + a scale bump and a solid "+1" on the soda badge
 *  (top right, never under the dialogue box) + the pickup sound at the handoff; the usual "Got: Soda (Ramune)" toast waits until no dialogue,
 *  scene or transition is up (Help Index rule: FFF_HELPQ), then shows. No fades or flashes: the +1 just sits for 1.6 s and is removed. */
/* sotarw (Ernest, Dec 10): no "+1" pop and no badge bump at the handoff; Sota just hands it over. Kept: the pickup sound at the handoff. */
/* Ernest, Jan 1 2027: no toast. After the dialogue closes, a small glowing soda outline pops beside the HUD soda counter and goes into its icon; only the display waits for it. */
var sotaFx = { n: 0, pre: {}, sv: null, el: null, raf: 0, tm: 0, safe: 0 };
function sotaFxClear() { var F = sotaFx; cancelAnimationFrame(F.raf); clearTimeout(F.tm); clearTimeout(F.safe);
  if (F.el && F.el.parentNode) F.el.parentNode.removeChild(F.el); F.el = null; F.raf = 0; F.tm = 0; F.safe = 0; F.n = 0; F.pre = {}; }
function sotaFxHold() { var F = sotaFx;
  if (F.sv !== SAVE) { sotaFxClear(); clearTimeout(sotaSodaToast._t); F.sv = SAVE; }
  if (F.el) sotaFxLand(); }
function sotaSodaReserve(k) { sotaFxHold(); var F = sotaFx; if (F.pre[k]) return; F.pre[k] = 1; F.n++;
  clearTimeout(F.safe); F.safe = setTimeout(function () { if (Object.keys(F.pre).length) { sotaFxClear(); clearTimeout(sotaSodaToast._t); try { hud(); } catch (e) {} } }, 300000); }
function sotaSodaShown(ns) { var F = sotaFx; return F && F.n && F.sv === SAVE ? Math.max(0, ns - F.n) : ns; }
function sotaFxPlus(d, n) { try {
  if (!d) return; var r = d.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(d).visibility === 'hidden') return;
  var old = document.getElementById('sotaSodaPlus'); if (old) old.remove();
  var e = document.createElement('div'); e.id = 'sotaSodaPlus'; e.setAttribute('aria-hidden', 'true'); e.textContent = '+' + Math.max(1, n);
  var right = innerWidth;
  if (d.parentElement) [].forEach.call(d.parentElement.children, function (n) { if (n === d) return; var q = n.getBoundingClientRect();
    if (q.width && q.height && q.bottom > r.top && q.top < r.bottom && q.left >= r.right - 1) right = Math.min(right, q.left); });
  var side = right - r.right >= 18, x = side ? (r.right + Math.min(right, r.right + 30)) / 2 : r.left + r.width / 2;
  var y = side ? r.top + r.height / 2 + 5 : r.bottom + 19;
  e.style.cssText = 'position:fixed;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;transform:translate(-50%,-50%);font:900 13px/14px system-ui,sans-serif;color:#62c8ff;text-shadow:0 0 3px #168cff,0 0 6px rgba(70,140,255,.9),0 1px 2px #071020;pointer-events:none;z-index:10000;white-space:nowrap';
  document.body.appendChild(e);
  var gone = function () { if (e.parentNode) e.parentNode.removeChild(e); };
  try { var an = e.animate([
    { transform: 'translate(-50%,-50%)', opacity: 1 },
    { transform: 'translate(-50%,calc(-50% - 5px))', opacity: 1, offset: 0.45 },
    { transform: 'translate(-50%,calc(-50% - 11px))', opacity: 0 }
  ], { duration: 320, easing: 'ease-out', fill: 'forwards' }); an.onfinish = gone; } catch (eA) {}
  setTimeout(gone, 340);
} catch (eP) {} }
function sotaFxLand() { var F = sotaFx, gained = F.n; sotaFxClear(); clearTimeout(sotaSodaToast._t);
  try { hud(); } catch (e) {}
  var d = document.getElementById('wdrink');
  try { if (d && d.animate) {
    var old = d.style.scale, base = old && old !== 'none' ? old : '1';
    d.animate([{ scale: base }, { scale: '1.10', offset: 0.35 }, { scale: '0.98', offset: 0.7 }, { scale: base }], { duration: 280, easing: 'ease-out' });
  } } catch (eA) {}
  if (F.sv === SAVE) sotaFxPlus(d, gained);
  try { window.AUDIO.play('tick', { gain: 0.10 }); } catch (eS) {}
  ev('world:sota:soda:land'); }
function sotaSodaFly() { var F = sotaFx; if (!F.n) return;
  if (F.sv !== SAVE) { sotaFxClear(); try { hud(); } catch (e) {} return; }
  var d = document.getElementById('wdrink'), to = d && d.getBoundingClientRect();
  if (!d || !to.width || !to.height || getComputedStyle(d).visibility === 'hidden') { sotaFxLand(); return; }
  var target = function () { var ic = d.querySelector('i'), r = ic && ic.getBoundingClientRect(); return r && r.width && r.height ? r : d.getBoundingClientRect(); };
  var ir = target(), ih = Math.min(22, ir.height || 22), h = Math.min(15, ih * 0.70), w = Math.min(11, h * 0.70, (ir.width || 16) * 0.70);
  var el = document.createElement('div');
  el.id = 'sotaSodaFly'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;width:' + w.toFixed(2) + 'px;height:' + h.toFixed(2) + 'px;margin:' + (-h / 2).toFixed(2) + 'px 0 0 ' + (-w / 2).toFixed(2) + 'px;background:none;pointer-events:none;z-index:10000;filter:drop-shadow(0 0 1px #58c8ff) drop-shadow(0 0 2.5px rgba(80,150,255,.9)) drop-shadow(1px 0 2px rgba(255,110,210,.55))';
  el.innerHTML = '<svg viewBox="0 0 14 20" width="100%" height="100%" style="display:block;overflow:visible" aria-hidden="true"><defs><linearGradient id="sotaSodaOutline" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b0f7ff"/><stop offset=".28" stop-color="#43b5ff"/><stop offset=".58" stop-color="#8d8cff"/><stop offset=".8" stop-color="#ff91dc"/><stop offset="1" stop-color="#64dcff"/></linearGradient></defs><g fill="none" stroke="url(#sotaSodaOutline)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><rect x="2" y="4" width="10" height="14.5" rx="1.8"/><path d="M1.5 4h11M6 4l1.5-3h3"/></g></svg>';
  document.body.appendChild(el); F.el = el;
  /* Directly beneath the soda counter's icon, still within the HUD area. */
  var start = { x: ir.left + ir.width / 2, y: to.bottom + h / 2 + 3 };
  var t0 = performance.now(), dur = 430;
  function sotaFlyDraw(now) { if (F.el !== el) return;
    if (F.sv !== SAVE) { sotaFxClear(); try { hud(); } catch (e) {} return; }
    var t = Math.max(0, now - t0), x = start.x, y = start.y, sc, op = 1;
    if (t >= dur) { sotaFxLand(); return; }
    if (t < 110) { var q = t / 110; sc = 0.25 + 0.90 * (1 - Math.pow(1 - q, 3)); op = Math.min(1, q * 3); }
    else if (t < 220) { var z = (t - 110) / 110; sc = 1.15 - 0.15 * Math.min(1, z * 1.8); }
    else { var u = (t - 220) / (dur - 220), k = u * u, r = target();
      x = start.x + (r.left + r.width / 2 - start.x) * k; y = start.y + (r.top + r.height / 2 - start.y) * k;
      sc = 1 - 0.8 * k; op = u > 0.8 ? (1 - u) / 0.2 : 1; }
    el.style.opacity = op.toFixed(3);
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
    F.raf = requestAnimationFrame(sotaFlyDraw); }
  sotaFlyDraw(t0);
  F.tm = setTimeout(function () { if (F.el === el) sotaFxLand(); }, dur + 500);
  ev('world:sota:soda:fly'); }
function sotaSodaShow(k) { sotaFxHold(); if (sotaFx.pre[k]) delete sotaFx.pre[k]; else sotaFx.n++;
  try { hud(); } catch (e) {} try { AU.play('pickup', { gain: 0.8 }); } catch (e2) {}
  var n = sodaN(); W.sotaSodaLast = { k: k, n: n, at: performance.now() }; ev('world:sota:soda:show:' + k + ':' + n); sotaSodaToast(); }
function sotaSodaToast() { var t0 = performance.now(), free = 0; clearTimeout(sotaSodaToast._t);
  (function wait() { if (!sotaFx.n) return;
    if (sotaFx.sv !== SAVE) { sotaFxClear(); try { hud(); } catch (e) {} return; }
    var busy = true; try { busy = (W.scr | 0) > 0 || (root.FFF_HELPQ ? !!root.FFF_HELPQ.busy() : !!(W.dlg || W.cut)) || !!W.dlg || !!W.fading; } /* W.scr: a scene is still running (its @fn beats close the box for a moment) */ catch (e) { busy = false; }
    if (!busy && !document.body.classList.contains('fff-dlg-on')) { if (!free) free = performance.now(); if (performance.now() - free >= 450) { try { sotaSodaFly(); } catch (eF) { sotaFxLand(); } ev('world:sota:soda:toast'); return; } } else free = 0;
    if (performance.now() - t0 < 300000) sotaSodaToast._t = setTimeout(wait, 150);
    else { sotaFxClear(); try { hud(); } catch (e) {} } })(); }
/* Moment A: returns true when it took the talk; next() runs the normal talk afterwards */
function sotaGiftPre(next) { var h = sotaHH(), o = sotaS(); if (!beaten('mb_lib') || !(o.s2 || h.tip) || !sotaGiftOk('a0')) return false;
  if (!h.taught && h.own && h.clr) return false; /* the turn-in scene owns that talk; a0 waits for his first hallway talk after it */
  sotaGiftTake('a0'); W.dlg = true; scene(null, sotaN(SOTA_GIFT.a0), function () { W.dlg = false; next(); }); return true; }
/* Genji in Ch2: the evolve lesson is his to give, no medallion (Ban took Gouki's) */
var C2_EVO_TALK = [['kurogane', 'Your basic moves. I can make them hit like they mean it.', { mood: 'neutral' }],
  ['aoi', 'What does it cost?', { mood: 'neutral' }],
  ['kurogane', 'The lesson\u2019s on me. Practice after that costs Spirit Essence.', { mood: 'neutral' }],
  ['kurogane', 'I\u2019m not the last coach. Other trainers out there can take your moves further.', { mood: 'neutral' }]];
function sotaS() { if (!SAVE.sota || typeof SAVE.sota !== 'object') SAVE.sota = {}; var o = SAVE.sota; if (!o.spot) o.spot = {}; if (!o.br || typeof o.br !== 'object') o.br = {}; if (typeof o.sn !== 'number') o.sn = 0; return o; } /* GGD-365: sn = first wins already recapped, br = scouting briefings given (1) or missed ('x') */
function sotaGone() { return !!(SAVE.sota && SAVE.sota.dead); }
function sotaHH() { try { return root.FFF_HH && root.FFF_HH.S ? root.FFF_HH.S() : (SAVE.hh || {}); } catch (e) { return SAVE.hh || {}; } }
function sotaN(L) { return L.map(function (l) { return l[0] && l[0][0] !== '@' ? [l[0], l[1], Object.assign({ mood: 'neutral' }, l[2] || {})] : l; }); }
/* GG-448 (Ernest, Dec 31 2026): SAVE.sota.s2 only marks the piano scene as started and prevents a replay.
   SAVE.sota.hallOut is set once Sota has walked out of the Music Room, under the black, before the Hallway is revealed. */
function sotaPianoPending() { var o = SAVE.sota; return !!(o && o.hallOut === 0 && W.sotaPianoScene === o); }
function sotaPianoOut() { var o = sotaS(); W.sotaPianoScene = null; if (o.hallOut !== 1) { o.hallOut = 1; save(); } }
function sotaSpotKey(h) { h = h || sotaHH(); if (sotaGone() || !h) return null; if (sotaPianoPending()) return null; if (!h.taught) return (sotaS().s2 || h.tip) ? 'a0' : null; /* ch1-script #11 */
  return beaten('mb_field') ? 'd' : beaten('mb_cafe') ? 'c' : beaten('mb_art') ? 'b' : 'a'; }
/* 4. where Sota stands (ch1-script #11): nowhere until the piano scene, then the Nurse's Hallway spots (a0 until the turn-in) */
function sotaPlace(C, h) { if (!C) return; if (!C._d) C._d = { id: C.id, room: C.room, at: C.at.slice(), where: C.where, pace: C.pace };
  var k = sotaSpotKey(h), P = k && SOTA_SPOTS[k];
  if (P) { C.id = 'hall'; C.room = 'hall'; C.at = P.at.slice(); C.where = 'Nurse\u2019s Hallway'; C.pace = 0; C.spot = k; }
  else { C.id = 'none'; C.room = 'none'; C.at = C._d.at.slice(); C.where = 'Nurse\u2019s Hallway'; C.pace = 0; C.spot = null; } } /* ch1-script #11: never in the On-Call Room */
/* 3 + 4: tapping Sota once he has taught you. next() = the normal Kitsune BOY question */
function sotaTalk(next) { var o = sotaS(), h = sotaHH(); if (sotaGone()) return false;
  if (h.taught && sotaGiftPre(function () { sotaTalk(next); })) return true; /* sodagift a0, if the turn-in came first */
  var k = sotaSpotKey(h), P = k && SOTA_SPOTS[k]; if (!P) return false;
  if (!o.bread && h.taught && ['sq_kenta', 'sq_aya', 'sq_riku', 'sq_yuto'].some(function (q) { var x = SAVE.sq && SAVE.sq[q]; return x && typeof x === 'object' && (x.st | 0) === 9; })) { o.bread = 1; save(); ev('world:sota:bread'); /* W2C Idea 4 */
    W.dlg = true; scene(null, sotaN([['', '<p class="dim">Sota nods down the hall, toward the nurse\u2019s door. The kids you brought back are in there.</p>'], ['s_boy', 'I gave her my bread. She stopped shaking.']]), function () { W.dlg = false; sotaTalk(next); }); return true; }
  var first = !o.spot[k]; o.spot[k] = 1; save(); ev('world:sota:spot:' + k + ':' + (first ? 1 : 0));
  return sotaVisit(k, P, first, next); }
/* ---------- GGD-365: Sota as Ryo's Showdown spirit guide (Ch1 only). One visit = spot chat, recap of new first wins, the scouting briefing for the next base, its Ramune, then the Rematch prompt ---------- */
var SOTA_BK = { a: 'art', b: 'cafe', c: 'field', d: 'gym' };
var SOTA_BR = { art: { prev: 'mb_lib', base: 'mb_art' }, cafe: { prev: 'mb_art', base: 'mb_cafe' }, field: { prev: 'mb_cafe', base: 'mb_field' }, gym: { prev: 'mb_field', base: null } };
var SOTA_NM = { rin: 'Rin', kaito: 'Kaito', haru: 'Haru', yuto: 'Yuto', glitch: 'K\u014dno' };
var SOTA_BRIEF = {
  art: [['s_boy', 'Art and Music\u2019s next, right? Fujii Kaito\u2019s in there. Zines, ink on his sleeve, plays Masque.'], ['s_boy', 'Save him first. Then play him. It lights up more when it\u2019s someone good.'], ['ryo', 'And if I can\u2019t save him?'],
    ['s_boy', 'Then he\u2019s not on your list. And you can\u2019t light it all the way.'], ['aoi', '{quiet}Print Studio first, then.{/quiet}']],
  cafe: [['s_boy', 'Cafeteria next. There\u2019s a first-year, Taniguchi Haru. Big hands, Ironclad. Always asks for melon pan.'], ['s_boy', 'Don\u2019t let the lunch line take him. He\u2019s one of the good ones.'], ['ryo', 'He\u2019s on the list.'], ['s_boy', 'He\u2019s on my list.'],
    ['s_boy', 'Sunday I told my brother there\u2019s a guy who makes it light up. He didn\u2019t laugh.'], ['s_boy', '{quiet}He said some handhelds wait for the right hands.{/quiet}']],
  field: [['s_boy', 'Storehouse is the last one. Sakai Yuto\u2019s in the Coach\u2019s Office. Track captain. Plays your fighter, Kaze Tenma.'], ['s_boy', 'When he\u2019s out he\u2019ll ask you for a favor. Do it. Then he\u2019ll play.'], ['s_boy', 'There\u2019s a sixth. Nobody says the name till you\u2019ve beaten the rest of us.'], ['ryo', 'Heh. Then I\u2019ll beat the rest of you.']] };
function sotaBriefDue(k) { var o = sotaS(), h = sotaHH(), D = SOTA_BR[k]; if (!D || sotaGone() || (SAVE.ch1 | 0) || !h.taught || o.br[k]) return false;
  return beaten(D.prev) && !(D.base && beaten(D.base)); }
function sotaBrief(k) { if (k !== 'gym') return SOTA_BRIEF[k]; var h = sotaHH(), b = h.beat || {}, miss = ['rin', 'kaito', 'haru', 'yuto'].filter(function (i) { return !b[i]; }).map(function (i) { return SOTA_NM[i]; }), L;
  if (miss.length) L = [['s_boy', 'Before the gym: you haven\u2019t played ' + (miss.length > 1 ? miss.slice(0, -1).join(', ') + ' or ' + miss[miss.length - 1] : miss[0]) + ' yet.'], ['s_boy', 'The sixth one won\u2019t talk till you\u2019ve played them all.']];
  else if (!b.glitch) L = [['s_boy', 'That\u2019s five. The sixth is at the back of the Storehouse, in the showers. He says he doesn\u2019t play fair.'], ['s_boy', 'Play him anyway. It\u2019ll be bright. I can feel it from here.'], ['ryo', 'Tch. I\u2019ll go now.']];
  else L = [['s_boy', 'You beat K\u014dno?! \u2026It went white for a second. Don\u2019t tell the nurse.'], ['s_boy', 'That\u2019s all six. Light it up in there.']];
  return L.concat([['s_boy', 'Then come back after. You still owe me a rematch.'], ['ryo', 'I\u2019ll come back.']]); }
function sotaPend() { var o = sotaS(), h = sotaHH(); return (h.bn || []).slice(o.sn | 0).filter(function (i) { return SOTA_NM[i]; }); }
function sotaNewsDue() { var h = sotaHH(); if (sotaGone() || (SAVE.ch1 | 0) || !h.taught) return false; return sotaPend().length > 0 || ['art', 'cafe', 'field', 'gym'].some(sotaBriefDue); }
function sotaNewsSig() { try { return (sotaNewsDue() ? 'n' : '') + (sotaS().sn | 0); } catch (e) { return ''; } }
var SOTA_RC = { rin: 'Rin? Nobody beats her quietly. It went slow. Like a candle.', kaito: 'Kaito said you wrecked him. It came in bursts. Like his ink.', haru: 'Haru\u2019s heavy. It went deep. It just sat there glowing.', yuto: 'Yuto played your fighter and you won. It was like looking in a window.', glitch: '{slow}K\u014dno.{/slow} It went white. I had to look away.' };
function sotaRecap() { var o = sotaS(), h = sotaHH(), p = sotaPend(); if (sotaGone() || !h.taught) return []; var bn = h.bn || [];
  if (!p.length) { o.sn = bn.length; return []; } o.sn = bn.length; var L = [];
  if (p.length === 1) L.push(['s_boy', 'You beat ' + SOTA_NM[p[0]] + '? It got brighter that time.'], ['ryo', 'You can really see it?'], ['s_boy', 'Only when you win.']);
  else L.push(['s_boy', 'That\u2019s ' + p.length + ' since I last saw you. It doesn\u2019t flicker now.']);
  p.slice(0, 3).forEach(function (i, n) { if (p.length > 1 || n) L.push(['s_boy', SOTA_RC[i]]); }); if (p.length > 3) L.push(['s_boy', '\u2026and the others. Same.']);
  if (o.stp) { o.stp = 0; L.push(['s_boy', 'First time it stayed lit after the match.'], ['aoi', '{quiet}It\u2019s staying lit.{/quiet}']); }
  if (!o.aoiAsk) { o.aoiAsk = 1; L.push(['aoi', 'Arai-kun. Who else have you told?'], ['s_boy', 'Nobody. Who\u2019d believe me?'], ['aoi', 'Keep it that way. Please.']); }
  ev('world:sota:recap:' + p.join(',')); return L; }
function sotaVisit(k, P, first, next) { var o = sotaS(), h = sotaHH(), bk = SOTA_BK[k], due = !!(bk && sotaBriefDue(bk)), rc = sotaRecap(), L = [];
  if (first) L = L.concat(root.CH1_VOICE && root.CH1_VOICE.ffxSilence ? root.CH1_VOICE.ffxSilence(P.first) : P.first); else if (!due && !rc.length) L = L.concat(P.again);
  L = L.concat(rc);
  if (due) { o.br[bk] = 1; L = L.concat(sotaBrief(bk)); ev('world:sota:brief:' + bk); }
  if (h.taught) { var okB = due || o.br[bk] === 1;
    if (k === 'a' && okB && sotaGiftOk('a')) { sotaGiftTake('a'); L = L.concat(SOTA_GIFT.a); }
    if (k === 'b' && beaten('mb_art') && sotaGiftOk('b')) { sotaGiftTake('b'); L = L.concat(SOTA_GIFT.b); } /* the Cafeteria soda, as before (briefed or not) */
    if (k === 'c') { if (first && beaten('mb_art') && sotaGiftOk('b')) { sotaGiftTake('b'); L = L.concat(SOTA_GIFT.b); } /* a missed one carries to his first spot-c talk, never later */
      if (okB && sotaGiftOk('c')) { sotaGiftTake('c'); L = L.concat(SOTA_GIFT.c); } }
    if (k === 'd' && !o.s3 && o.br.gym !== 'x') { o.s3 = 1; SAVE.soda = SAVE.soda || {}; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; sotaSodaReserve('d'); ev('world:sota:help'); L = L.concat(SOTA_X.help); } }
  save(); if (!L.length) return false;
  W.dlg = true; scene(null, sotaN(L), function () { W.dlg = false; try { hud(); } catch (e) {} try { W.tagSig = ''; tagsBuild(); } catch (e2) {} next(); }); return true; }
/* a base entered before Sota's briefing: the briefing is missed for good */
function sotaBaseIn(k) { if (!SOTA_BR[k] || (SAVE.ch1 | 0)) return; var o = sotaS(); if (!o.br[k]) { o.br[k] = 'x'; save(); ev('world:sota:brief:miss:' + k); } }
if (typeof dgEnter === 'function') { var dgEnter0 = dgEnter; dgEnter = function (k) { try { sotaBaseIn(k); } catch (e) {} return dgEnter0.apply(this, arguments); }; }
/* Aoi's fog line tail */
function sotaFogTail(id) { var m = { mb_art: 'art', mb_cafe: 'cafe', mb_field: 'field' }[id]; return m && sotaBriefDue(m) ? 'Sota wanted to see you first.' : ''; }
/* the instant LCD ping on a first win (Ch1 players only) */
var SOTA_PING = { rin: 'IT GLOWED', kaito: 'BRIGHTER', haru: 'I FELT THAT', yuto: 'LIKE A WINDOW', glitch: 'WHITE. WHAT?!' };
function sotaPing(id, out) { var h = sotaHH(); if (sotaGone() || !h.taught || !SOTA_PING[id]) return; out.push('LINK \u00b7 SOTA: ' + SOTA_PING[id]); if (h.starUp) sotaS().stp = 1;
  if (['art', 'cafe', 'field', 'gym'].some(sotaBriefDue)) out.push('LINK \u00b7 SOTA: STOP BY'); }
/* T5: Sota coaches after a rematch, quoting his brother, and points at someone Ryo hasn't played */
var SOTA_MW = [[['s_boy', 'You saw my combo coming that time. My brother says that\u2019s the whole game: see it, then hit it.'], ['s_boy', 'It lit up the second you did.']],
  [['s_boy', 'You guarded, then you punished. Just like he taught me. Orange again, and it stayed.']],
  [['s_boy', 'You waited for my last swing before you went in. My brother says patience is a punch you haven\u2019t thrown yet.']],
  [['s_boy', 'Steady. No flicker. My brother says that\u2019s when you stop thinking and just read.']]];
var SOTA_ML = [[['s_boy', 'You played scared. It went dim. My brother says the game knows when you\u2019re holding back.']],
  [['s_boy', 'You mashed A when I pushed. My brother says buttons don\u2019t win, reads do. It stayed low the whole round.']],
  [['s_boy', 'You were somewhere else that round. It waited. It didn\u2019t go out. Go again.']],
  [['s_boy', 'You guarded too long. My brother says guard\u2019s only half the move. Punish it.']]];
var SOTA_NUDGE = { rin: 'You haven\u2019t beaten Rin yet. She waits for you to commit. My brother says: be slower than she is.', kaito: 'You still haven\u2019t beaten Kaito. He chains fast. My brother says find the gap between hits.',
  haru: 'Haru\u2019s still standing. Heavy, but slow. My brother says every big swing leaves a gap.', yuto: 'Yuto\u2019s still waiting for you. Same fighter as yours. My brother says play your own game, not his.',
  glitch: 'K\u014dno\u2019s still in the showers. My brother says play a dirty player straight. It lights up brighter.' };
function sotaNudge() { var b = sotaHH().beat || {}, have = { rin: beaten('mb_lib'), kaito: beaten('mb_art'), haru: beaten('mb_cafe'), yuto: beaten('mb_field') };
  var L = ['rin', 'kaito', 'haru', 'yuto'].filter(function (i) { return have[i] && !b[i]; }); if (!L.length && beaten('mb_field') && !b.glitch && ['sota', 'rin', 'kaito', 'haru', 'yuto'].every(function (i) { return b[i]; })) L = ['glitch'];
  if (!L.length) return null; var o = sotaS(); o.mn = o.mn || { w: 0, l: 0, n: 0 }; return L[(o.mn.n++) % L.length]; }
function sotaMentor(won) { if (sotaGone()) return []; var o = sotaS(); o.mn = o.mn || { w: 0, l: 0, n: 0 }; var P = won ? SOTA_MW : SOTA_ML, i = (won ? o.mn.w++ : o.mn.l++) % P.length, L = P[i].slice(), nd = sotaNudge();
  if (nd) L.push(['s_boy', SOTA_NUDGE[nd]]); save(); ev('world:sota:mentor:' + (won ? 'w' : 'l') + ':' + (nd || '-')); return sotaN(L); }
/* 1: after the first match with Sota, win or lose, once */
function sotaMatchLines(won) { var o = sotaS(); if (o.s1 || sotaGone()) return []; o.s1 = won ? 'w' : 'l'; save(); ev('world:sota:match:' + o.s1);
  var gw = won && sotaGiftOk('hh1'); if (gw) sotaGiftTake('hh1'); /* sodagift hh1: saved before the scene plays */
  return sotaN((won ? (gw ? SOTA_X.matchW : []) : SOTA_X.matchL).concat(SOTA_X.match)); }
/* 2: the School Hallway after the Library hand-in. Sota hides in the Music Room (empty until the Art Wing falls) */
function sotaHallDue() { var o = sotaS(); return !o.s2 && !sotaGone() && beaten('mb_lib') && (SAVE.qs && SAVE.qs.q_mb_lib === 9) && !(SAVE.ch1 | 0); }
function sotaHall() { if (!sotaHallDue() || W.sotaHallT) return; var t0 = performance.now();
  (function wait() { W.sotaHallT = 0; if (!W.inside || W.inside.id !== 'hall' || !sotaHallDue()) return;
    if (W.dlg || W.cut || W.fading || W.busy || W.qBusy) { if (performance.now() - t0 < 8000) W.sotaHallT = setTimeout(wait, 250); return; }
    sotaScared(); })(); }
/* ch1-script W2B-PIANO: the bench sits right under the keyboard's front rail (piano block x 120-330, rail y ~270); Sota's seated box is 120 x 96 world px */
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
function sotaRyoKneelSide() { var s = actorSp('ryo'), k = s && (s.k || 1); if (!s || !s.el) return; var w = spWho(s), sh = w + '_kn'; if (!IMG[sh]) { if (typeof v640Kneel === 'function') v640Kneel(w); return; }
  if (s.act && typeof actStop === 'function') actStop(s, true); s.dir = 1; s.sheet = sh; s.el.style.backgroundImage = 'url(' + IMG[sh] + ')';
  frameBg(s.el, sh, 0, 1, SPW * k, SPH * k); s.el.dataset.kn = 'still'; place(s, 0); ev('world:sota:piano:ryo:kneel'); }
/* W2E-PNOSTAND: Ryo gets up off his knee with Sota and watches him go (dir: 0 front, 1 left, 2 right, 3 back) */
function sotaRyoFace(r, x, y) { var dx = x - r.x, dy = y - r.y; return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy > 0 ? 0 : 3); }
function sotaRyoRise(kid, I) { var r = actorSp('ryo'); if (!r || !r.el) return; var tx = kid && kid.el ? kid.x : SOTA_PNO.bx - 46, ty = kid && kid.el ? kid.y : SOTA_PNO.fy + 6;
  if (typeof v640MapStand === 'function') v640MapStand(r, sotaRyoFace(r, tx, ty)); else { delete r.el.dataset.kn; r.dir = sotaRyoFace(r, tx, ty); animWalk(r, 0); }
  place(r, 0); ev('world:sota:piano:ryo:stand');
  setTimeout(function () { var rr = actorSp('ryo'); if (!rr || !rr.el || rr.act) return; var k = document.querySelector('.sotakid'); if (!k || k.style.visibility === 'hidden' || !kid) return;
    rr.dir = sotaRyoFace(rr, (kid.x + I.in[0]) / 2, (kid.y + I.in[1]) / 2); animWalk(rr, 0); place(rr, 0); }, 900); }
function sotaScared(done) { var o = sotaS(); o.s2 = 1; o.hallOut = 0; W.sotaPianoScene = o; save(); ev('world:sota:scared'); var I = INT.cmus, kid = null;
  W.dlg = true; W.path = [];
  var L = sotaN(SOTA_X.hall).concat([['@fn', function (nx) { intFade(function () { intGo('cmus', { at: [I.in[0], I.in[1], 0] }); W.cut = true;
      kid = stuSprite0('s_boy', 1); if (kid) { kid.el.classList.add('sotakid'); kid.el.dataset.npc = 's_boy'; kid.x = 372; kid.y = 318; kid.dir = 2; place(kid, 0); if (typeof waddle === 'function') waddle(kid, 0, 0); } /* ch1-script #11: the real standing s_boy sprite */ sotaPianoOn(kid); /* W2B-PIANO: seated at the keys until he leaves */ /* back to us: he is at the piano */
        /* W2G-SOTAPNO: no keys on entry; they play only on the lines about them (sotaKeysL) */
      W.ryo.x = 480; W.ryo.y = 520; W.ryo.dir = 3; W.aoi.x = 470; W.aoi.y = 572; W.aoi.dir = 3; [W.ryo, W.aoi].forEach(function (s) { s.el.style.visibility = ''; place(s, 0); }); camera(true); ev('world:sota:scared:room'); }, nx); }]],
    sotaKeysL(sotaN(SOTA_X.scared1)), [['@fn', function (nx) { sotaVia(W.ryo, sotaLane(W.ryo, 352).concat([[SOTA_PNO.bx + 50, SOTA_PNO.fy + 4]]), 140, function () { W.ryo.dir = 1; animWalk(W.ryo, 0); sotaRyoKneelSide(); setTimeout(nx, 200); }); sotaVia(W.aoi, sotaLane(W.aoi, 374).concat([[SOTA_PNO.bx + 122, SOTA_PNO.fy + 44]]), 120, function () { W.aoi.dir = 1; animWalk(W.aoi, 0); }); }]],
    sotaKeysL(sotaN(SOTA_X.scared2)), sotaN(root.FFF_HH && root.FFF_HH.kbGive ? root.FFF_HH.kbGive() : []), [['@fn', function (nx) { try { if (root.FFF_HH && root.FFF_HH.kbPop) root.FFF_HH.kbPop(); } catch (eQ) {} ev('world:sota:scared:quest'); setTimeout(nx, 700); }]],
    sotaN(SOTA_X.scared3), [['@fn', function (nx) { var dn = 0, go = function () { if (dn++) return; nx(); }; ev('world:sota:scared:walkout'); sotaTuneLoop(0); ev('world:sota:keys:off:stand:' + (W.sotaTL ? 'timer' : '-') + ':' + (W.sotaKey ? 'osc' : '-')); sotaPianoStand(kid); sotaRyoRise(kid, I); if (kid && kid.el && typeof actTo === 'function') { kid.dir = 0; actTo(kid, I.in[0], I.in[1], 120, function () { if (kid.el) kid.el.style.visibility = 'hidden'; go(); }); setTimeout(go, 3200); } else go(); }],
      ['@fn', function (nx) { var nxd = 0, rel = function () { if (nxd++) return; nx(); }; intFade(function () { if (typeof v640MapStand === 'function') v640MapStand(W.ryo, 0); if (kid && kid.el) kid.el.remove(); sotaPianoOff(); sotaTuneLoop(0); var b = INT.cmus.back; sotaPianoOut(); intGo('hall', { at: [b[0], b[1], 0] }); ev('world:sota:scared:back'); }, rel, rel); }]]);
  L = [].concat.apply([], L.map(function (x) { return Array.isArray(x[0]) ? x : [x]; }));
  scene(null, L, function () { if (W.sotaPianoScene === o) sotaPianoOut(); sotaTuneLoop(0); sotaPianoOff(); W.cut = false; W.dlg = false; try { W.tagSig = ''; if (typeof tagsBuild === 'function') tagsBuild(); } catch (eT) {} ev('world:sota:scared:end'); if (done) done(); }); }

/* ---------- sounds: one-shot WebAudio cues on the sfx bus (no files, no loops) ---------- */
function sotaAC() { var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || !A.sfxOn) return null; return { A: A, c: A.ctx, o: A.fx || A.master, v: A.sfxVol == null ? 1 : A.sfxVol }; }
function sotaNode(X, n, t1) { X.A.live.push(n); n.onended = function () { var i = X.A.live.indexOf(n); if (i >= 0) X.A.live.splice(i, 1); }; n.stop(t1); }
function sotaSndCrack() { var X = sotaAC(); ev('world:sota:snd:crack'); if (!X) return; var c = X.c, t = c.currentTime + 0.005, v = X.v;
  var nb = c.createBuffer(1, Math.round(c.sampleRate * 0.09), c.sampleRate), d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  var ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain(); ns.buffer = nb; bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 0.9; ng.gain.value = 0.6 * v;
  ns.connect(bp); bp.connect(ng); ng.connect(X.o); ns.start(t); sotaNode(X, ns, t + 0.1); }
/* the Kitsune BOY start-up tune: four rising notes. 'clean' = quiet and whole (the Chapter 1 card), 'broken' = what the cracked one manages: it warbles flat and dies
 * partway through the third note, 'piano' = Sota tapping it out on the Music Room keys (one pass per call). Returns its length in seconds. */
var SOTA_TUNE = [659.25, 783.99, 987.77, 1318.51];
function sotaSndTune(kind) { var X = sotaAC(), broken = kind === 'broken', piano = kind === 'piano', st = broken ? 0.2 : piano ? 0.3 : kind === 'shrine' ? 0.18 : 0.14, len = broken ? 0.66 : st * 4 + 0.3; ev('world:sota:snd:tune:' + kind); if (!X) return len;
  var c = X.c, t = c.currentTime + 0.02, v = X.v, o = c.createOscillator(), g = c.createGain(), vb = c.createOscillator(), vg = c.createGain(), nn = broken ? 3 : 4;
  o.type = piano ? 'triangle' : 'square'; vb.frequency.value = broken ? 6.5 : 0; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(broken ? 46 : 0, t + len); vb.connect(vg); vg.connect(o.frequency);
  var lvl = (kind === 'clean' ? 0.05 : piano ? (W.sotaKeySoft ? 0.05 : 0.11) : 0.1) * v; /* W2G-SOTAPNO: the 'softer' pass */ g.gain.setValueAtTime(0.0001, t);
  for (var i = 0; i < nn; i++) { var f = SOTA_TUNE[i] * (broken ? 1 - 0.016 * i - 0.01 : 1), ti = t + i * st; o.frequency.setValueAtTime(f, ti); if (broken) o.frequency.linearRampToValueAtTime(f * (i === 2 ? 0.78 : 0.97), ti + st);
    g.gain.setValueAtTime(lvl, ti); if (piano) g.gain.exponentialRampToValueAtTime(lvl * 0.15, ti + st * 0.95); else if (!broken || i < 2) g.gain.setValueAtTime(lvl * 0.55, ti + st * 0.7); }
  if (broken) g.gain.setValueAtTime(0.0001, t + len); else g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(X.o); o.start(t); vb.start(t); sotaNode(X, o, t + len + 0.05); sotaNode(X, vb, t + len + 0.05); if (piano) W.sotaKey = { c: c, g: g, n: [o, vb] }; return len; }
function sotaSndBreak() { sotaSndCrack(); sotaSndTune('broken'); }
/* the Music Room: Sota taps the start-up tune on the piano keys. W2G-SOTAPNO: on = 1 loops (only while the 'loop' line is open), 'once' / 'soft' = one pass;
 * 0 clears the timer AND fades out the pass still sounding (80 ms), so nothing rings on after the line or after he stands. The loop also ends itself if the scene is gone. */
function sotaKeyCut() { var K = W.sotaKey; W.sotaKey = null; if (!K) return; try { var t = K.c.currentTime; K.g.gain.cancelScheduledValues(t); K.g.gain.setValueAtTime(Math.max(0.0001, K.g.gain.value), t); K.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); K.n.forEach(function (n) { try { n.stop(t + 0.1); } catch (e1) {} }); } catch (e) {} }
function sotaTuneLoop(on) { var was = !!(W.sotaTL || W.sotaKey); if (W.sotaTL) { clearTimeout(W.sotaTL); W.sotaTL = 0; } if (!on) { sotaKeyCut(); if (was) ev('world:sota:tune:stop'); return; } sotaKeyCut();
  if (on === 'once' || on === 'soft') { ev('world:sota:tune:' + on); W.sotaKeySoft = on === 'soft'; sotaSndTune('piano'); W.sotaKeySoft = false; return; }
  ev('world:sota:tune:loop'); (function go() { W.sotaTL = 0; if (!W.on || !W.cut || !W.inside || W.inside.id !== 'cmus') { sotaKeyCut(); ev('world:sota:tune:stop:gone'); return; } var len = sotaSndTune('piano'); W.sotaTL = setTimeout(go, Math.round((len + 0.75) * 1000)); })(); }
/* W2G-SOTAPNO: lines flagged { keys: 'once' | 'loop' | 'soft' } get the keys while that line is open, then silence */
function sotaKeysL(L) { var out = []; L.forEach(function (l) { var k = l && l[2] && l[2].keys; if (!k) { out.push(l); return; }
  out.push(['@fn', function (nx) { sotaTuneLoop(k === 'loop' ? 1 : k); nx(); }], l, ['@fn', function (nx) { sotaTuneLoop(0); nx(); }]); }); return out; }
/* W2G-SOTAPNO: walk a list of points; sotaLane = the open lane left of the chair columns (chairs x 398-822, rows y 258-368 / 422-478) */
function sotaVia(s, pts, spd, cb) { var i = 0; (function nx() { if (i >= pts.length) { if (cb) cb(); return; } var p = pts[i++]; actTo(s, p[0], p[1], spd, nx); })(); }
function sotaLane(s, lx) { if (!s || s.x < lx + 12) return []; var y = s.y > 478 ? Math.max(530, Math.min(562, s.y)) : s.y < 258 ? 236 : 395; return [[s.x, y], [lx, y]]; }
function sotaSndEngine(kind) { var X = sotaAC(); ev('world:sota:snd:engine:' + kind); if (!X) return; var c = X.c, t = c.currentTime + 0.01, v = X.v, off = kind === 'off';
  var q = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), dur = off ? 1.1 : 2.8;
  q.type = 'sawtooth'; lp.type = 'lowpass'; lfo.frequency.value = off ? 16 : 24; lg.gain.value = 0.45; am.gain.value = 0.55; lfo.connect(lg); lg.connect(am.gain);
  if (off) { q.frequency.setValueAtTime(48, t); q.frequency.linearRampToValueAtTime(26, t + dur); lp.frequency.value = 320; g.gain.setValueAtTime(0.09 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  else { q.frequency.setValueAtTime(34, t); q.frequency.linearRampToValueAtTime(72, t + 0.45); q.frequency.linearRampToValueAtTime(128, t + 1.9); lp.frequency.setValueAtTime(420, t); lp.frequency.linearRampToValueAtTime(900, t + 1.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13 * v, t + 0.3); g.gain.setValueAtTime(0.13 * v, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  q.connect(lp); lp.connect(am); am.connect(g); g.connect(X.o); q.start(t); lfo.start(t); sotaNode(X, q, t + dur + 0.05); sotaNode(X, lfo, t + dur + 0.05); }

/* ---------- the shrine ending ---------- */
function sotaShrineAt() { var sh = PLACES.filter(function (q) { return q.id === 'shrine'; })[0]; return sh ? [sh.x, sh.y] : [380, 1300]; }
function sotaLostIds() { return ['hina', 's_mio', 'yuto', 's_pony'].filter(function (id) { return typeof libLostId === 'function' && libLostId(id); }); }
function sotaFirst(id) { var n = (typeof LIB_NM !== 'undefined' && LIB_NM[id]) || NM[id] || id; return String(n).split(' ').pop(); }
function sotaSaved() { var lib = beaten('mb_lib'), art = beaten('mb_art'), out = [];
  [['hina', lib], ['mio', lib], ['kenta', lib && typeof libS === 'function' && libS().kenta], ['yuto', lib], ['s_pony', lib], ['kaedef', art], ['rikuf', art], ['ayaf', art]].forEach(function (q) {
    var id = q[0]; if (!q[1] || out.length >= 5) return; if (typeof libLostId === 'function' && libLostId(id === 'mio' ? 's_mio' : id)) return; if (!IMG[id + '_map']) return; out.push(id); });
  return out; }
var SOTA_SPOTS_SHRINE = [[478, 1268], [528, 1322], [452, 1214], [296, 1392], [548, 1236]];
function sotaSpr(id, x, y, fa, k) { var s = sprite(id + '_map', false, k || 1); s.el.classList.add('sotaact'); s.el.dataset.npc = id; s.x = x; s.y = y; s.who = id; waddle(s, 0, fa); (W.sotaCast = W.sotaCast || []).push(s); return s; }
function sotaDusk(k) { var d = document.getElementById('sotadusk'); if (!d && k) { d = document.createElement('div'); d.id = 'sotadusk'; d.innerHTML = '<i class="s"></i><i class="d"></i>'; var sky = document.getElementById('wsky') || document.getElementById('world'); sky.appendChild(d); void d.offsetWidth; }
  if (!d) return; if (!k) { d.remove(); return; } d.className = 'k' + k; ev('world:sota:dusk:' + k); }
function sotaShrineSet() { var at = sotaShrineAt(), sx = at[0], sy = at[1]; W.sotaCast = []; W.cut = true; W.cool = Math.max(W.cool || 0, 900); W.path = [];
  try { if (typeof clearRoam === 'function') clearRoam(); } catch (e) {}
  W.ryo.x = sx - 22; W.ryo.y = sy + 40; W.ryo.dir = 2; W.aoi.x = sx + 44; W.aoi.y = sy + 40; W.aoi.dir = 1; resetTrail(W.ryo.x, W.ryo.y, 2);
  [W.ryo, W.aoi].forEach(function (s) { s.el.style.visibility = ''; animWalk(s, 0); place(s, 0); }); $('#world').classList.add('sotacin'); cinBars(true);
  if (IMG.nurse_map) sotaSpr('nurse', sx - 82, sy, 0);
  sotaSaved().forEach(function (id, i) { var p = SOTA_SPOTS_SHRINE[i]; sotaSpr(id, p[0] - 380 + sx, p[1] - 1300 + sy, Math.atan2(sy + 40 - p[1], sx - p[0])); });
  W.sotaKid = sotaSpr('s_boy', sx + 14, sy + 128, -Math.PI / 2, SOTA2.kS); /* a first-year: kid-sized next to Ban */
  var cc = camAt(sx + 10, sy + 70); W.cam.x = cc[0]; W.cam.y = cc[1]; W.pan = { run: function () {}, sota: 1 }; camera(true);
  sotaDusk(1); sotaWarm(); ev('world:sota:shrine:set:' + W.sotaCast.length); }
function sotaShrineOff() { sotaRackEnd(); var oq = W.sotaOffQ; W.sotaOffQ = null; if (oq) oq.forEach(function (f) { try { f(); } catch (e) {} }); /* t3641u: hooks queued by a later stage (the scooter chase's stage) run here, under the black of the fade */ if (W.sotaBan && !W.sotaBan.gone) ev('world:sota:ban:gone:off'); (W.sotaCast || []).forEach(function (s) { s.gone = 1; if (s.el) s.el.remove(); }); W.sotaCast = []; W.sotaKid = null; W.sotaBan = null;
  [].forEach.call(document.querySelectorAll('.sotaimp, .sotaburst'), function (e) { e.remove(); }); W.sotaLie = null;
  if (W.sotaChime) { W.sotaChime = 0; setTimeout(function () { sotaSndTune('clean'); }, 450); }
  sotaCamEnd(); sotaDusk(0); $('#world').classList.remove('sotacin'); cinBars(false); if (W.pan && W.pan.sota) W.pan = null; W.cut = false; W.cool = 0; try { if (typeof v640MapStand === 'function') v640MapStand(W.ryo, 0); } catch (e) {} sotaProp(); ev('world:sota:shrine:off'); }
/* t3494u: Sota dies before the Kitsune BOY quest is finished -> that quest closes for the run. SAVE.hh.lost hides it from the journal, tracker and map and shuts the
 * Staff Room Search / pickup spots (edits in sota_edits.py); the key stays so the annex is never stranded. Finished quest (taught) = nothing lost. */
function sotaQuestLost() { var h = sotaHH(); if (!h || h.taught) return 0; h.lost = 1; h.own = 0; h.clr = 1; h.cine = 1; h.clue = 0; save(); ev('world:sota:quest:lost'); try { W.tagSig = ''; tagsRebuild(); } catch (e) {} return 1; }
/* his taped handheld at the shrine: A = he already has it (quest finished), B = it was still in Ryo's bag, C = he got it back himself */
function sotaHandheldLines() { var h = sotaHH(); if (h.taught) return [];
  if (h.own) return [['ryo', 'Yours. It\u2019s been in my bag.'], ['s_boy', 'You kept it safe. Thanks. Really.'], ['ryo', '{quiet}Your brother\u2019s. Keep it close.{/quiet}']];
  return [['s_boy', 'I got my handheld back. I went in myself, in the end.'], ['aoi', '{quiet}Alone? Arai-kun.{/quiet}']]; }
/* the Game Boy: dropped where Sota fell; it stays at the shrine for the rest of the run */
function sotaGB(x, y, drop) { var e = document.querySelector('#wsp .sotagb.map, .sotagb.map'); if (e) e.remove(); e = document.createElement('i'); e.className = 'sotagb map' + (drop ? ' drop glitch' : ' off');
  e.style.left = Math.round(x - 6) + 'px'; e.style.top = Math.round(y - 16) + 'px'; e.style.zIndex = 100 + Math.round(y); (typeof wardenHost === 'function' ? wardenHost() : layer).appendChild(e);
  if (drop) setTimeout(function () { e.classList.remove('glitch'); e.classList.add('off'); }, 900); return e; }
function sotaProp() { var o = SAVE.sota, e = document.querySelector('.sotagb.map'); if (!o || !o.dead || !o.gb || (SAVE.chapter | 0) >= 2) { if (e) e.remove(); return; }
  if (W.inside || e) return; sotaGB(o.gb[0], o.gb[1], false); }
/* ---------- the death, v2 (Ernest t3546u-t3553u): ONLY the overworld sprites. No cut-ins, no portraits, no painted overlays, no grayscale.
 * The camera (a Web Animation on the map layer) goes in close on the real map sprites; the reaction frames are new sprite-style frames from the
 * game's own cel rig (tools/v426, Sota's own s_boy model: tools/sota/art2/extra_sota.js -> world/s_boy_{hurt,smile,kn,lie}.webp, v3: render3.py -> s_boy_gf.webp + s_boy_cuhd.webp),
 * the way the battles show hurt frames, and Ban's one punch frame is his walk-sheet stride with the near arm redrawn as a jab
 * (tools/sota/art2/mk_punch3.py -> world/enforcer_punch2.webp, v3). Battle hit language: attack frame, white -> red hit flash on the struck sprite,
 * a star impact, hit-stop, shake, a hard punch-in. Total silence from the punch until the handheld cracks.
 * v4 (t3604u-t3615u): Ban back-view only (mk_punch_back.py -> enforcer_punchb.webp), ONE approved insert (world/sota_insert.webp) with one
 * heartbeat thud, Ryo's frozen shock close-up (render_ryo4.py -> ryo_cuhd.webp) before he runs. ---------- */
/* all music + ambience + running cues cut dead (the hit). The bed stays off until the Chapter 1 card; our own cues still play. */
function sotaMute() { ev('world:sota:mute'); var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } if (AU.music) AU.music(null); AU.stopAll(); } catch (e) {} }
/* W2B-MUSIC helpers. The bus level is the engine's own musLevel() rule, read from AUDIO.st. Waiting for a track to decode is a short
 * one-shot setTimeout chain (<= 6 s), never an always-running loop. */
function sotaMusLvl(A) { return A.musicOn && A.sfxOn ? (A.ducked ? 0.14 : (A.hi ? 0.58 : 0.5)) * (A.musVol == null ? 1 : A.musVol) : 0; }
function sotaMusWait(name, fn) { var A = root.AUDIO && root.AUDIO.st, t0 = Date.now(); if (!A) return; (function w() { if (A.track === name && A.src && A.ctx) { fn(A, A.ctx.currentTime); return; } if (A.want !== name || Date.now() - t0 > 6000) return; setTimeout(w, 40); })(); }
function sotaShrineMusic() { var A = root.AUDIO && root.AUDIO.st; if (!A || !AU.music) return; ev('world:sota:mus:shrine');
  try { if (A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } } catch (e) {}
  AU.music('ch1_shrine'); sotaMusWait('ch1_shrine', function (A, t) { try { A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); A.mus.gain.linearRampToValueAtTime(sotaMusLvl(A), t + 2.0); } catch (e) {} ev('world:sota:mus:shrine:in'); }); }
function sotaShrineTune(nx) { var A = root.AUDIO && root.AUDIO.st, k = cinK(), st = 0.18, t;
  try { if (A && A.ctx) { t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(A.mus.gain.value, t); A.mus.gain.linearRampToValueAtTime(sotaMusLvl(A) * 0.25, t + 0.3); } } catch (e) {} ev('world:sota:mus:duck');
  setTimeout(function () { var len = sotaSndTune('shrine'); try { if (A && A.ctx) { var c = A.ctx.currentTime + 0.02 + 3 * st; A.mus.gain.cancelScheduledValues(A.ctx.currentTime); A.mus.gain.setValueAtTime(A.mus.gain.value, A.ctx.currentTime); A.mus.gain.setValueAtTime(0, c); } } catch (e) {}
    setTimeout(function () { ev('world:sota:mus:cut'); }, Math.round((0.02 + 3 * st) * 1000));
    setTimeout(function () { try { if (AU.music) AU.music(null); if (root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('ch1_chase'); } catch (e) {} nx(); }, Math.round(len * 1000) + Math.round(450 * Math.max(0.3, k))); }, 320); }
function sotaChaseMusic() { var A = root.AUDIO && root.AUDIO.st; if (!A || !AU.music) return; W.ch1Chase = 1; ev('world:bike:mus:start'); AU.music('ch1_chase');
  sotaMusWait('ch1_chase', function (A, t) { if (!W.ch1Chase) return; try { if (A.sg) { A.sg.gain.cancelScheduledValues(t); A.sg.gain.setValueAtTime(1, t); } A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(sotaMusLvl(A), t); } catch (e) {} ev('world:bike:mus:in'); }); }
function sotaChaseCut(why) { if (W.ch2IntroArc && why !== 'aoi_silence' && why !== 'force') return; if (!W.ch1Chase) return; W.ch1Chase = 0; var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } if (AU.music) AU.music(null); } catch (e) {} ev('world:bike:mus:cut:' + (why || 'end')); }
function sotaHush() { var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } } catch (e) {} }
function sotaFade(sec) { var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(A.mus.gain.value, t); A.mus.gain.linearRampToValueAtTime(0.1, t + sec); } } catch (e) {} ev('world:sota:fade'); }
/* the story camera for the death: the map layer is moved by a Web Animation (compositor-driven: no per-frame main-thread raster, so it stays smooth under load);
 * the engine camera (W.pan, noop) stays where it was. State = zoom S and the world point at the screen's top-left. Slow, deliberate: no fast punch zoom. */
function sotaT(S, x, y) { return 'translate3d(' + (-x * S).toFixed(1) + 'px,' + (-y * S).toFixed(1) + 'px,0) scale(' + S.toFixed(4) + ')'; }
function sotaCamNow() { if (W._sotaAn) { try { var m = new DOMMatrix(getComputedStyle(map).transform), S = m.a; return { S: S, x: -m.e / S, y: -m.f / S }; } catch (e) {} } return { S: W.S, x: W.cam.x, y: W.cam.y }; }
function sotaView(S, P, fy) { return { S: S, x: P[0] - (W.vw / 2) / S, y: P[1] - W.vh * (fy == null ? 0.46 : fy) / S }; }
function sotaCamGo(frames, ms, ez, done, from) { /* frames: [{S,x,y}] after the current state (or after `from`, for a hard cut); spread evenly over ms */
  var c = from || sotaCamNow(), kf = [{ transform: sotaT(c.S, c.x, c.y) }]; frames.forEach(function (f) { kf.push({ transform: sotaT(f.S, f.x, f.y) }); });
  var an = map.animate(kf, { duration: Math.max(1, ms), easing: ez || 'linear', fill: 'forwards' }); var old = W._sotaAn; W._sotaAn = an; if (old) try { old.cancel(); } catch (e) {}
  an.onfinish = function () { if (W._sotaAn === an && done) done(); }; return an; }
function sotaCamTo(S, P, ms, done, ez, fy) { var v = sotaView(S, P, fy); sotaCamGo([v], ms, ez || 'cubic-bezier(.45,0,.25,1)', done); }
function sotaCamBase(ms, done) { sotaCamGo([{ S: W.S, x: W.cam.x, y: W.cam.y }], ms, 'cubic-bezier(.45,0,.25,1)', done); }
function sotaCamEnd() { if (W._sotaAn) { try { W._sotaAn.cancel(); } catch (e) {} W._sotaAn = null; } }
/* 'Who are y\u2014': the camera starts a slow push toward Sota and Ban while the bed fades. Non-blocking. */
function sotaPush() { var s = W.sotaKid, b = W.sotaBan; if (!s) return; var k = cinK(); ev('world:sota:push'); sotaHush(); ev('world:sota:silence'); /* W2B: true silence (bus at 0), no fade back up to 0.1 */
  sotaCamTo(W.S * 1.45, [(s.x + (b ? b.x : s.x)) / 2, s.y - 40], Math.round(3400 * k), null, 'cubic-bezier(.3,0,.3,1)'); }
var SOTA2 = { kS: 0.88, kB: 1.08, fist: [177.2, 126.0], stom: 132, eye: 58, hd: [54, 10, 142, 126], head: [98, 64], neck: [98, 90], fistB: [168.2, 104.6], ryoHd: [50, 10, 142, 110], ryoHead: [97, 56], v: 'sota5' };
['s_boy_hurt', 's_boy_smile', 's_boy_kn'].forEach(function (k) { IMG[k] = 'world/' + k + '.webp?v=' + SOTA2.v; SHC[k] = 4; });
IMG.s_boy_gf = 'world/s_boy_gf.webp?v=' + SOTA2.v; SHC.s_boy_gf = 2; SHR.s_boy_gf = 1; IMG.enforcer_punch2 = 'world/enforcer_punch2.webp?v=' + SOTA2.v; SHC.enforcer_punch2 = 2; SHR.enforcer_punch2 = 1;
IMG.enforcer_punchb = 'world/enforcer_punchb.webp?v=' + SOTA2.v; SHC.enforcer_punchb = 2; SHR.enforcer_punchb = 1; IMG.sota_insert = 'world/sota_insert.webp?v=' + SOTA2.v; IMG.ryo_cuhd = 'world/ryo_cuhd.webp?v=' + SOTA2.v; /* v4: Ban's back-view punch (mk_punch_back.py), the one approved insert (t3613u), Ryo's shock close-up (render_ryo4.py) */
IMG.s_boy_cuhd = 'world/s_boy_cuhd.webp?v=' + SOTA2.v; IMG.s_boy_lie = 'world/s_boy_lie.webp?v=' + SOTA2.v; /* gf = the impact frames (0 gasp, 1 fading), cuhd = the same two frames' head + shoulders at 12x for the face close-up */
function sotaWarm() { try { new Image().src = 'world/mb_atlas.webp?v=' + RKV; } catch (e) {} ['s_boy_hurt', 's_boy_smile', 's_boy_kn', 's_boy_gf', 's_boy_cuhd', 's_boy_lie', 'enforcer_punchb', 'sota_insert', 'ryo_cuhd', 's_boy_idle', 'enforcer_idle', 'enforcer_walk'].forEach(function (k) { var u = IMG[k]; if (!u) return; var im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {}); (W.sotaWarm = W.sotaWarm || []).push(im); }); }
/* hold a sprite on one frame of a sheet (the hurt-frame lock: waddle / celLoop leave it alone while s.hurtA is set) */
function sotaPose(s, sh, fr, row) { if (!s || !s.el || !IMG[sh]) return; if (s.loop) celLoopOff(s); s.hurtA = s.hurtA || { sota: 1 }; var k = s.k || 1, w = SPW * k, h = SPH * k, st = s.el.style;
  st.backgroundImage = 'url(' + IMG[sh] + ')'; if (SHC[sh]) frameBg(s.el, sh, fr, row, w, h); else { st.backgroundSize = w.toFixed(1) + 'px ' + h.toFixed(1) + 'px'; st.backgroundPosition = '0px 0px'; }
  s.el.dataset.sotapose = sh + ':' + row + ':' + fr; place(s, 0); }
function sotaUnpose(s, fa) { if (!s || !s.el) return; s.hurtA = null; delete s.el.dataset.sotapose; waddle(s, 0, fa); }
/* the punch geometry (world px): Ban's fist front (punch frame px SOTA2.fist) lands on Sota's stomach (his hurt frame px y SOTA2.stom), just past his middle */
function sotaGeo() { var s = W.sotaKid, kB = SOTA2.kB, kS = (s && s.k) || SOTA2.kS, svB = SPH * kB / 256, svS = SPH * kS / 256, F = SOTA2.fist;
  var fy = s.y - SPH * kS + 4 + SOTA2.stom * svS, by = fy - (- SPH * kB + 4 + F[1] * svB), fx = s.x - 2, bx = fx - (F[0] - 96) * svB;
  var FB = SOTA2.fistB, fxB = s.x - 3, bxB = fxB - (FB[0] - 96) * svB, byB = fy - (-SPH * kB + 4 + FB[1] * svB);
  return { fxB: fxB, bxB: bxB, byB: byB, bxB0: bxB - 3, byB0: byB + 5, fx: fx, fy: fy, bx: bx, by: by, bx0: bx - 15, u: svS, hy: s.y - SPH * kS + 4 + SOTA2.eye * svS, el: s.x - 11.5, er: s.x + 11.5 }; }
/* a soft footstep (Ban closing in while the bed fades) */
function sotaSndStep(g) { var X = sotaAC(); ev('world:sota:snd:step'); if (!X) return; var c = X.c, t = c.currentTime + 0.01, n = Math.floor(c.sampleRate * 0.1), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i;
  for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
  var s = c.createBufferSource(), f = c.createBiquadFilter(), gg = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 420; gg.gain.value = (g || 0.16) * X.v; s.connect(f); f.connect(gg); gg.connect(X.o); s.start(t); sotaNode(X, s, t + 0.14); }
function sotaSndScrape() { var X = sotaAC(); ev('world:sota:snd:scrape'); if (!X) return; var c = X.c, t = c.currentTime + 0.01, n = Math.floor(c.sampleRate * 0.22), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i;
  for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) * (0.6 + 0.4 * Math.sin(i / 40));
  var s = c.createBufferSource(), f = c.createBiquadFilter(), gg = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.4; gg.gain.value = 0.09 * X.v; s.connect(f); f.connect(gg); gg.connect(X.o); s.start(t); sotaNode(X, s, t + 0.25); }
/* the battle hit flash on the struck sprite: white for a beat, then a red tint that drains */
function sotaFlash(s) { if (!s || !s.el) return; var e = s.el, k = cinK(); e.style.transition = 'none'; e.style.filter = 'brightness(0) invert(1)'; ev('world:sota:flash');
  setTimeout(function () { e.style.filter = 'sepia(1) saturate(4.5) hue-rotate(-42deg) brightness(.92)'; void e.offsetWidth; e.style.transition = 'filter ' + Math.round(420 * k) + 'ms ease-out'; e.style.filter = 'sepia(0) saturate(1) hue-rotate(0deg) brightness(1)'; }, Math.round(70 * k));
  setTimeout(function () { e.style.transition = ''; e.style.filter = ''; }, Math.round(560 * k)); }
/* the star impact at the fist (the card-battle hit spark), in world px */
function sotaImpact(x, y, u) { var e = document.createElement('div'), k = cinK(), r = 21 * u / 0.3; e.className = 'sotaimp'; e.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;z-index:100002';
  e.innerHTML = '<i class="a" style="left:' + (-r).toFixed(1) + 'px;top:' + (-r).toFixed(1) + 'px;width:' + (2 * r).toFixed(1) + 'px;height:' + (2 * r).toFixed(1) + 'px"></i><i class="b" style="left:' + (-r * 0.55).toFixed(1) + 'px;top:' + (-r * 0.55).toFixed(1) + 'px;width:' + (1.1 * r).toFixed(1) + 'px;height:' + (1.1 * r).toFixed(1) + 'px"></i>';
  layer.appendChild(e); ev('world:sota:impact');
  e.firstChild.animate([{ transform: 'scale(.25) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.1) rotate(8deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.25) rotate(12deg)', opacity: 0 }], { duration: Math.round(420 * k), easing: 'ease-out', fill: 'forwards' });
  e.lastChild.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.9, offset: 0.3 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: Math.round(300 * k), easing: 'ease-out', fill: 'forwards' });
  setTimeout(function () { e.remove(); }, Math.round(480 * k)); }
/* a few scraps of his gray cardigan tear out of his back, the side away from the fist: the punch went through. No blood. World px. */
function sotaBurst(x, y, u) { var c = document.createElement('div'), k = cinK(), q, i; u = u / 0.3; c.className = 'sotaburst'; c.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;z-index:100001'; ev('world:sota:burst');
  var cols = ['#8b8d98', '#6f717c', '#b9b3a6'];
  for (i = 0; i < 7; i++) { q = document.createElement('i'); var a = ((i - 3) / 3) * 38, d = (9 + (i * 7 % 13)) * u, w = (3.4 + i % 3 * 1.6) * u, h = (1.8 + i % 2 * 1.1) * u;
    q.style.cssText = 'width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;margin:' + (-h / 2).toFixed(1) + 'px 0 0 0;background:linear-gradient(115deg,' + cols[i % 3] + ' 0 60%,#2a2b31 60%)'; c.appendChild(q);
    var ar = a * Math.PI / 180, tx = Math.cos(ar) * d, ty = Math.sin(ar) * d * 0.8;
    q.animate([{ transform: 'translate(0,0) rotate(' + a + 'deg) scale(.5)', opacity: 1 }, { transform: 'translate(' + (tx * 0.6).toFixed(1) + 'px,' + (ty * 0.6).toFixed(1) + 'px) rotate(' + (a + (i % 2 ? 70 : -70)) + 'deg) scale(1)', opacity: 1, offset: 0.35 }, { transform: 'translate(' + tx.toFixed(1) + 'px,' + (ty + 10 * u).toFixed(1) + 'px) rotate(' + (a + (i % 2 ? 180 : -180)) + 'deg) scale(1)', opacity: 0 }], { duration: Math.round((900 + (i % 4) * 120) * k), easing: 'cubic-bezier(.12,.7,.3,1)', fill: 'forwards' }); }
  layer.appendChild(c); setTimeout(function () { c.remove(); }, Math.round(1500 * k)); }
/* small tremble on a sprite (the CSS translate property composes outside place()'s transform) */
function sotaShiver(s, ms, amp) { if (!s || !s.el || !s.el.animate) return null; var a = (amp || 0.5).toFixed(2); return s.el.animate([{ translate: '0 0' }, { translate: a + 'px 0' }, { translate: '-' + a + 'px 0' }, { translate: '0 0' }], { duration: 120, iterations: Math.max(1, Math.round((ms || 600) / 120)), easing: 'steps(2)' }); }
/* Ban walks up from the bottom of the screen toward Sota's back, slow and even, while Sota talks (non-blocking) */
/* v4 (Ernest t3604u): Ban keeps his back (or, leaving, his front) to the camera: actTo with the facing held, so a sideways step never turns him side-on */
function sotaWalkF(s, x, y, spd, fa, cb) { var last = performance.now(), tok = s.actT = (s.actT | 0) + 1; s.runK = 0; (function st() { if (s.gone || s.actT !== tok) return; var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    var dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, spd * dt * (root.FFF_ACT_K || 1)); if (d < 2) { waddle(s, 0, fa); if (cb) cb(); return; }
    s.x += dx / d * mv; s.y += dy / d * mv; waddle(s, mv, fa); requestAnimationFrame(st); })(); }
function sotaBanWalk() { var g = sotaGeo(), vy = Math.max(g.byB0 + 110, W.cam.y + W.vh * 0.70 / W.S), b = sotaSpr('enforcer', g.bxB0 - 8, vy, -Math.PI / 2, SOTA2.kB); W.sotaBan = b; b.el.classList.add('sotaban'); b.arrived = 0; ev('world:sota:ban:walk');
  sotaWalkF(b, g.bxB0 - 3, g.byB0 + 54, 30, -Math.PI / 2, function () { b.held = 1; }); } /* he steps in at the bottom of the open ground (just above the dialogue box) and walks up slowly, in plain view, while Sota talks; he stops a few steps short and only closes the last steps AFTER the happy line (t3550u) */
function sotaBanStop(b) { if (b.arrived) return; var g = sotaGeo(); b.actT = (b.actT | 0) + 1; b.x = g.bxB0; b.y = g.byB0; b.arrived = 1; waddle(b, 0, -Math.PI / 2); place(b, 0); ev('world:sota:ban:arrive'); }
/* the turn: he hears someone behind him, turns all the way round, still smiling (he thinks it's a friend) */
function sotaTurn(done) { var s = W.sotaKid, k = cinK(); if (!s) { done(); return; } ev('world:sota:turn:ban');
  sotaPose(s, 's_boy_idle', 0, 1); setTimeout(function () { sotaPose(s, 's_boy_smile', 0, 0); }, Math.round(150 * k));
  setTimeout(function () { sotaPose(s, 's_boy_smile', 1, 0); }, Math.round(500 * k)); setTimeout(done, Math.round(900 * k)); }
/* v3 impact helpers. sotaScreen: a full-view white flash for ~2 frames. sotaMood: a brief dark-red MOOD tint with the colour drained out
 * (not black and white: true B/W stays only for Ryo's fight-ending blow; not blood: a flat tint over the whole view, then gone). */
function sotaScreen(ms) { var d = document.getElementById('sotadusk'), par = (d && d.parentNode) || document.getElementById('world'), e = document.createElement('div'); e.className = 'sotawf'; par.appendChild(e); ev('world:sota:wflash'); setTimeout(function () { e.remove(); }, Math.max(16, ms)); }
function sotaMood(ms) { var d = document.getElementById('sotadusk'), par = (d && d.parentNode) || document.getElementById('world'), e = document.createElement('div'), k = cinK(); e.className = 'sotamood'; par.appendChild(e); ev('world:sota:mood');
  if (e.animate) e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: Math.round(ms * k), easing: 'ease-out', fill: 'forwards' }); setTimeout(function () { e.remove(); }, Math.round(ms * k) + 30); }
/* v4 (Ernest t3604u/t3613u, the ONE approved exception to sprites-only): a hard cut to the insert, the fist through his back from behind,
 * torso only (world/sota_insert.webp; no blood, no wound: cloth tenting, torn flaps, dust). A short shake and a ~7% punch-in so it lands like a
 * hit, one deep heartbeat thud, then silence. The cinematic bars stay over it. */
function sotaInsert(ms, done) { var d = document.getElementById('sotadusk'), par = (d && d.parentNode) || document.getElementById('world'), e = document.createElement('div'), k = cinK(); e.className = 'sotains';
  e.innerHTML = '<i style="background-image:url(' + IMG.sota_insert + ')"></i>'; par.appendChild(e); ev('world:sota:insert'); sotaSndThud();
  if (e.firstChild.animate) e.firstChild.animate([{ transform: 'translate(0,0) scale(1.025)' }, { transform: 'translate(6px,-5px) scale(1.05)', offset: 0.05 }, { transform: 'translate(-6px,4px) scale(1.065)', offset: 0.11 },
    { transform: 'translate(4px,-3px) scale(1.075)', offset: 0.18 }, { transform: 'translate(-2px,1px) scale(1.08)', offset: 0.27 }, { transform: 'translate(0,0) scale(1.083)', offset: 0.38 }, { transform: 'translate(0,0) scale(1.095)' }] /* starts a hair over-scaled so the shake never shows an edge; ~7% punch-in */,
    { duration: Math.max(1, ms), easing: 'linear', fill: 'forwards' });
  setTimeout(function () { e.remove(); ev('world:sota:insert:end'); if (done) done(); }, Math.max(1, ms)); }
/* one deep heartbeat-style thud (not a crash): a falling low sine with a soft lowpassed body, then nothing */
function sotaSndThud() { var X = sotaAC(); ev('world:sota:snd:thud'); if (!X) return; var c = X.c, t = c.currentTime + 0.005, v = X.v;
  var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(64, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.32);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.95 * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.62); o.connect(g); g.connect(X.o); o.start(t); sotaNode(X, o, t + 0.66);
  var n = Math.floor(c.sampleRate * 0.12), bf = c.createBuffer(1, n, c.sampleRate), dd = bf.getChannelData(0), i; for (i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  var ns = c.createBufferSource(), lp = c.createBiquadFilter(), ng = c.createGain(); ns.buffer = bf; lp.type = 'lowpass'; lp.frequency.value = 180; ng.gain.value = 0.55 * v; ns.connect(lp); lp.connect(ng); ng.connect(X.o); ns.start(t); sotaNode(X, ns, t + 0.14); }
/* v4 (t3614u/t3615u): Ryo freezes. A hard cut to his own sprite in close-up (his walk frame facing down, with the same frame's head and
 * shoulders drawn at 18x with his eyes gone wide: world/ryo_cuhd.webp), held still and silent, then a hard cut back wide as he breaks into the run */
function sotaRyoShock(done) { var r = actorSp('ryo'), k = cinK(); /* Issue #17: Ryo's own sprite, whichever slot shows him */ if (!r || !r.el) { done(); return; } var had = !!W._sotaAn, c0 = sotaCamNow(), who = r.el.getAttribute('data-who') || 'ryo';
  r.dir = 0; r.ph = 2; r.idle = 5; animWalk(r, 0); place(r, 0); ev('world:sota:ryo:shock');
  var hd = null, H = SOTA2.ryoHd; if (who === 'ryo' && IMG.ryo_cuhd) { hd = document.createElement('i'); hd.className = 'sotahd sotaryo'; hd.style.cssText = 'left:' + (H[0] / 1.92).toFixed(3) + '%;top:' + (H[1] / 2.56).toFixed(3) + '%;width:' + ((H[2] - H[0]) / 1.92).toFixed(3) + '%;height:' + ((H[3] - H[1]) / 2.56).toFixed(3) + '%;background-image:url(' + IMG.ryo_cuhd + ')'; r.el.appendChild(hd); }
  var kk = r.k || 1, ew = SPW * kk, eh = SPH * kk, x0 = r.x - ew / 2, y0 = r.y - eh + 4; /* SEF: world-space sprite box (as place() draws it), not DOM rects vs the map layer's box, which drifts off the world origin and sent the close-up to empty ground */
  var hx = x0 + SOTA2.ryoHead[0] / 192 * ew, hy = y0 + SOTA2.ryoHead[1] / 256 * eh, SF = W.vh / (106 * eh / 256);
  sotaCamGo([sotaView(SF * 1.02, [hx, hy], 0.42)], Math.round(1150 * k), 'linear', null, sotaView(SF, [hx, hy], 0.42));
  setTimeout(function () { if (hd) hd.remove(); if (had) sotaCamGo([c0], 1, 'linear', null, c0); else sotaCamEnd(); ev('world:sota:ryo:back'); done(); }, Math.round(1150 * k)); }
/* the face close-up: his own sprite (impact frame), with the same frame's head + shoulders drawn at 12x laid exactly over it */
function sotaHd(s, fr) { if (!s || !s.el) return null; var e = s.el.querySelector('.sotahd'), k = s.k || 1, sc = SPW * k / 192, H = SOTA2.hd;
  if (!e) { e = document.createElement('i'); e.className = 'sotahd'; e.style.cssText = 'left:' + (H[0] * sc).toFixed(2) + 'px;top:' + (H[1] * sc).toFixed(2) + 'px;width:' + ((H[2] - H[0]) * sc).toFixed(2) + 'px;height:' + ((H[3] - H[1]) * sc).toFixed(2) + 'px;background-image:url(' + IMG.s_boy_cuhd + ')'; s.el.appendChild(e); }
  e.style.backgroundPosition = fr ? '100% 0' : '0 0'; return e; }
function sotaGbHide(on) { var s = W.sotaKid, h = s && s.el && s.el.querySelector('.sotagb.inhand'); if (h) { h.style.visibility = on ? 'hidden' : ''; if (on) { h.style.left = '84%'; h.style.top = '58%'; } } }
/* the kill, v4 (Ernest t3604u, t3613u, t3614u): Ban keeps his back to us. The music dies; the camera settles on his back for a second.
 * His elbow draws back, the shoulder drives through and the fist lands on the front of Sota's stomach (Ban drawn over him). A 3-frame
 * hit-stop on a white flash, then the red-orange spark on his front, shake, a punch-in, a brief dark-red mood tint (not black and white)
 * and a small cloth puff past his back. Hard cut to the ONE approved insert (the fist through his back, torso only, no blood or wound)
 * with a short shake, a ~7% punch-in and one deep heartbeat thud. Hard cut to the true close-up of his face in total silence: shock, then
 * the life goes out of it. Cut back: Ban lowers his fist (still his back to us); Sota folds, kneels, drops; the handheld falls and cracks. */
function sotaKill(done) { var k = cinK(), s = W.sotaKid, b = W.sotaBan, T = function (ms) { return Math.round(ms * k); }; if (!s || !b) { done(); return; }
  var g = sotaGeo(), S2 = W.S * 2.75, lift = null; ev('world:sota:kill'); if (s.loop) celLoopOff(s); sotaGbHide(true);
  var tq = performance.now(); sotaMute(); ev('world:sota:quiet'); /* v4 (t3614u): the music dies about a second before the punch; the camera settles on Ban's back */
  (function hush() { sotaHush(); if (performance.now() - tq < 1200) requestAnimationFrame(hush); })(); /* the closing line box un-ducks the bed a beat later: keep its gain at 0 */
  sotaCamGo([sotaView(S2 * 1.32, [b.x + 10, b.y - 48], 0.52)], T(1000), 'cubic-bezier(.3,0,.3,1)', null);
  setTimeout(function () { sotaPose(b, 'enforcer_punchb', 0, 0); ev('world:sota:wind'); /* the elbow draws back */
    setTimeout(function () { var x0 = b.x, y0 = b.y, t0 = performance.now(), D = T(70); sotaPose(b, 'enforcer_punchb', 1, 0); /* the shoulder drives through */
      (function dash() { var p = Math.min(1, (performance.now() - t0) / Math.max(1, D)); b.x = x0 + (g.bxB - x0) * p; b.y = y0 + (g.byB - y0) * p; place(b, 0); if (p < 1) requestAnimationFrame(dash); else hit(); })(); }, T(120)); }, T(1000));
  function hit() { sotaMute(); ev('world:sota:hit'); sotaPose(s, 's_boy_gf', 0, 0);
    if (s.el.animate) lift = s.el.animate([{ translate: '0 0' }, { translate: '0.4px -2.4px' }], { duration: 50, easing: 'ease-out', fill: 'forwards' });
    s.el.style.transition = 'none'; s.el.style.filter = 'brightness(0) invert(1)'; sotaScreen(T(34)); ev('world:sota:flash');
    setTimeout(function () { /* after the 3-frame hit-stop: the impact on his front */ s.el.style.filter = 'sepia(1) saturate(4) hue-rotate(-30deg) brightness(.9)'; void s.el.offsetWidth; s.el.style.transition = 'filter ' + T(520) + 'ms ease-out'; s.el.style.filter = 'sepia(0) saturate(1) hue-rotate(0deg) brightness(1)';
      setTimeout(function () { s.el.style.transition = ''; s.el.style.filter = ''; }, T(560));
      sotaImpact(g.fxB + 0.5, g.fy, g.u); wShake(); sotaMood(900); sotaBurst(g.er - 1, g.fy - 1, g.u * 0.8);
      sotaCamGo([sotaView(S2 * 1.24, [g.fxB - 2, g.fy - 8], 0.46)], T(70), 'ease-out', null); }, Math.max(50, T(50)));
    setTimeout(function () { sotaInsert(T(700), face); }, T(250)); }
  function face() { /* hard cut: a true close-up, head and shoulders filling the frame */ var kk = s.k || 1, w = SPW * kk, h = SPH * kk, sc = w / 192, hx = s.x - w / 2 + SOTA2.head[0] * sc, hy = s.y - h + 4 + SOTA2.head[1] * sc;
    if (lift) { lift.cancel(); lift = null; } sotaHd(s, 0); ev('world:sota:face:shock'); /* v4: no shiver of sound here: total silence until the handheld */ var SF = W.S * 44;
    sotaCamGo([sotaView(SF * 1.06, [hx, hy + 0.4], 0.42)], T(2900), 'linear', null, sotaView(SF, [hx, hy], 0.42)); var sh = sotaShiver(s, 1100, 0.18), tilt = null;
    setTimeout(function () { /* the life goes out of his face */ if (sh) sh.cancel(); sotaPose(s, 's_boy_gf', 1, 0); sotaHd(s, 1); ev('world:sota:eyes');
      s.el.style.transformOrigin = (SOTA2.neck[0] * sc).toFixed(1) + 'px ' + (SOTA2.neck[1] * sc).toFixed(1) + 'px'; var t2 = performance.now(), D2 = T(1300); tilt = 1;
      (function tl() { if (!tilt) return; var p = Math.min(1, (performance.now() - t2) / Math.max(1, D2)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; s.sq = 'rotate(' + (4.5 * e).toFixed(2) + 'deg)'; place(s, 0); if (p < 1) requestAnimationFrame(tl); })(); }, T(1500)); /* the head tips (rotate about his neck, inside place()'s transform) */
    setTimeout(function () { tilt = null; s.sq = ''; place(s, 0); s.el.style.transformOrigin = ''; var e = s.el.querySelector('.sotahd'); if (e) e.remove(); fall(); }, T(3000)); }
  function fall() { /* cut back to the two of them */ s.el.classList.remove('sotafront'); sotaCamGo([sotaView(S2, [(s.x + b.x) / 2 + 6, s.y - 30], 0.46)], 1, 'linear', null);
    sotaUnpose(b, -Math.PI / 2); sotaWalkF(b, b.x - 1, b.y + 7, 30, -Math.PI / 2, null); ev('world:sota:ban:lower'); /* v4: he lowers his fist and eases back a step, still with his back to us; no gloating */
    sotaPose(s, 's_boy_hurt', 2, 0); var seq = [[T(420), 0], [T(560), 1], [T(700), 2], [T(860), 3]];
    seq.forEach(function (q) { setTimeout(function () { sotaPose(s, 's_boy_kn', q[1], 0); if (q[1] === 0) ev('world:sota:knee'); }, q[0]); });
    setTimeout(function () { /* he topples back; the handheld slips out of his hand */ var le = lieEl('s_boy', s.x + 15 * g.u / 0.3, s.y + 2, s.k, false, 0);
      sotaFall(function () { setTimeout(linger, 10); });
      if (le) { layer.appendChild(le); s.el.style.visibility = 'hidden'; W.sotaLie = le; (W.sotaCast = W.sotaCast || []).push({ el: le, who: 's_boy_lie' }); setTimeout(function () { le.lieFr(1); }, T(160)); ev('world:sota:down'); } }, T(1250)); }
  function linger() { /* nothing moves; the cracked screen flickers out. Then a slow pull back: Sota on the stones, Ban standing there, Ryo and Aoi turning */
    setTimeout(function () { var sL = W.sotaKid; sotaCamTo(W.S * 1.7, [sL.x - 10, sL.y - 62], T(2600), null, 'cubic-bezier(.45,0,.25,1)', 0.42); /* pull back only half way: the body, Ban standing over it, Ryo and Aoi turning, all close */ setTimeout(function () { W.ryo.dir = 0; W.aoi.dir = 0; animWalk(W.ryo, 0); animWalk(W.aoi, 0); ev('world:sota:turn'); }, T(700));
      setTimeout(done, T(2600)); }, T(1700)); } } /* the camera HOLDS close (fill forwards) through the crouch, his lines, the walk-off and the rush; the last linger beat releases it */
/* his taped handheld slips out of his hand and falls in slow motion, then cracks on the stone */
function sotaHold(on) { var s = W.sotaKid; if (!s || !s.el) return; var h = s.el.querySelector('.sotagb.inhand'); if (on && !h) { h = document.createElement('i'); h.className = 'sotagb inhand'; s.el.appendChild(h); } else if (!on && h) h.remove(); }
function sotaFall(done) { var k = cinK(), s = W.sotaKid, o = sotaS(), h = s && s.el && s.el.querySelector('.sotagb.inhand'), gb = sotaGB(o.gb[0], o.gb[1], false); gb.className = 'sotagb map off crack'; gb.style.visibility = 'hidden';
  var c0 = sotaCamNow(), Sz = c0.S, r0 = (h || s.el).getBoundingClientRect(), mr = map.getBoundingClientRect(), x0 = (r0.left - mr.left) / Sz, y0 = (r0.top - mr.top) / Sz, x1 = parseFloat(gb.style.left), y1 = parseFloat(gb.style.top);
  if (h) h.remove(); ev('world:sota:fall'); var d = Math.round(1100 * k), N = 10, kf = [], cf = [], i, p, q;
  var f = document.createElement('i'); f.className = 'sotagb map'; f.style.cssText = 'left:' + x1.toFixed(1) + 'px;top:' + y1.toFixed(1) + 'px;z-index:' + (parseInt(gb.style.zIndex, 10) + 5); (gb.parentNode || layer).appendChild(f);
  for (i = 0; i <= N; i++) { p = i / N; q = p * p; kf.push({ transform: 'translate(' + ((x0 - x1) * (1 - p)).toFixed(1) + 'px,' + ((y0 - y1) * (1 - q)).toFixed(1) + 'px) rotate(' + (-8 + 220 * p).toFixed(0) + 'deg)' }); cf.push({ S: Sz * (1 + 0.1 * p), x: 0, y: 0, p: p, q: q }); }
  cf.forEach(function (c) { var v = sotaView(c.S, [x0 + (x1 - x0) * c.p + 5, y0 + (y1 - y0) * c.q + 8], 0.46); c.x = v.x; c.y = v.y; });
  if (f.animate) f.animate(kf, { duration: d, easing: 'linear', fill: 'forwards' }); sotaCamGo(cf.slice(1), d, 'linear', null);
  setTimeout(function () { f.remove(); gb.style.visibility = ''; gb.className = 'sotagb map off crack glitch'; sotaSndCrack(); sotaSndTune('broken'); ev('world:sota:crack'); wShake();
    setTimeout(function () { gb.classList.remove('glitch'); }, Math.round(800 * k)); setTimeout(done, Math.round(380 * k)); }, d); }
function sotaShrineLines() { var lost = sotaLostIds().map(sotaFirst).concat(SAVE.sc && SAVE.sc.rdDead === 'ota' ? ['Ota'] : []), saved = sotaSaved(), K = function () { return W.sotaKid; }, at = sotaShrineAt(), sx = at[0], sy = at[1];
  var L = [['', '<p class="dim">The broken shrine. The sun sits low over the gym roof.</p>']];
  if (lost.length) L.push(['nurse', lost.join('. ') + '. Their cots are still made up.'], ['aoi', 'We say their names. Every day, if we have to.']);
  else L.push(['nurse', 'Everyone you brought me is breathing. I keep counting anyway.']);
  L.push.apply(L, gkEndShrineRows()); /* GKEND shrine hook (Erik t1323u): rows + Aoi's look-back live in gkEndShrineRows(); the drained bleachers never wake; GKR2SHOW (Erik t1323u) */
  if (saved.length) L.push([saved[0], 'It\u2019s quiet. I keep waiting for the hum.']);
  L.push(['nurse', 'Then let it be quiet. For tonight.'],
    ['s_boy', 'Kazan. Can I see it? Gouki\u2019s medallion?']);
  L = L.concat(sotaHandheldLines());
  L.push(['', '<p class="dim">Ryo tosses it over. Sota turns it in the last of the light, the taped handheld in his other hand.</p>'],
    ['s_boy', 'Heavy. Looks like a Kitsune BOY cartridge if you squint.'], ['s_boy', 'If I plug it in, do I get Gouki\u2019s moveset?'], ['ryo', 'Don\u2019t.'], ['@fn', function (nx) { sotaHold(true); nx(); }],
    ['@fn', function (nx) { var s = K(); if (!s) { nx(); return; }
      var P = sotaStandAt(), dx = P[0] - s.x, dy = P[1] - s.y, k = cinK();
      actTo(W.ryo, W.ryo.x + dx, W.ryo.y + dy, 70); actTo(W.aoi, W.aoi.x + dx, W.aoi.y + dy, 70);
      sotaCamTo(W.S * 1.35, [P[0] - 8, P[1] - 48], Math.round(1600 * k), null, 'cubic-bezier(.3,.6,.3,1)', 0.42);
      actTo(s, P[0], P[1], 70, function () { waddle(s, 0, -Math.PI / 2); W.ryo.dir = 2; W.aoi.dir = 1; animWalk(W.ryo, 0); animWalk(W.aoi, 0); sotaDusk(2); sotaSndEngine('off'); setTimeout(nx, 250); }); }],
    ['', '<p class="dim">Far below the shrine path, an engine cuts out. Nobody looks up.</p>'],
    ['aoi', 'My family will know what it\u2019s made of.'], ['ryo', 'And the fire?'],
    ['aoi', '{quiet}Quiet, for tonight.{/quiet}'],
    ['s_boy', 'Rematch tomorrow, Ryo.', { mood: 'happy' }],
    ['ryo', '{quiet}Told you I\u2019d come back.{/quiet} Tomorrow. You\u2019re buying the soda.'], ['s_boy', 'Deal.', { mood: 'happy' }],
    ['@fn', function (nx) { sotaBanWalk(); nx(); }], /* t3550u/t3551u: Ban walks up from the bottom of the screen toward Sota's back while he says his happy line */
    ['', '<p class="dim">Sota rubs his thumb over the taped corner of the handheld, smiling.</p>'],
    ['s_boy', 'When I tell my brother about you two, he won\u2019t believe it.', { mood: 'happy' }],
    ['@fn', function (nx) { sotaShrineTune(nx); }], /* W2B: the Kitsune BOY start-up tune, four notes; the bed cuts dead on the last one */
    ['@fn', function (nx) { /* after the line he keeps coming: soft footsteps under the fading bed, the camera leans in. Then Sota turns round, still smiling */
      var b = W.sotaBan, t0 = performance.now(), st = 0, k = cinK(); sotaPush(); sotaGbHide(true); if (b && !b.arrived) { var g0 = sotaGeo(); sotaWalkF(b, g0.bxB0, g0.byB0, 40, -Math.PI / 2, function () { sotaBanStop(b); }); }
      (function w() { var el = performance.now() - t0; if (b && !b.arrived && el > 6000 * Math.max(0.1, k) && !b.hurry) { b.hurry = 1; var g = sotaGeo(); sotaWalkF(b, g.bxB0, g.byB0, 130, -Math.PI / 2, function () { sotaBanStop(b); }); }
        if (b && !b.arrived && el - st > 470) { st = el; sotaSndStep(0.07 + Math.min(0.12, el / 30000)); }
        if (!b || b.arrived || el > 9000 * Math.max(0.1, k)) { if (b && !b.arrived) sotaBanStop(b);
          setTimeout(function () { sotaTurn(function () { var s = K(), g = sotaGeo(); sotaCamTo(W.S * 2.75, [(s.x + g.bxB0) / 2 + 2, s.y - 30], Math.round(1200 * k), function () { sotaPose(s, 's_boy_idle', 0, 0); nx(); }, null, 0.4); }); }, Math.round(650 * k)); return; }
        setTimeout(w, 60); })(); }],
    ['s_boy', 'Huh? Who are y\u2014'],
    ['@fn', function (nx) { var o = sotaS(); o.dead = 1; o.med = 'ban'; sotaQuestLost(); var s = K(); if (s) { var g = sotaGeo(); o.gb = [SOTA_GAP[0], Math.round(g.byB + 10)]; } /* on Ban's south path, just ahead of his feet after he eases back, so the kick still lands */ SAVE.seal = 0; save(); ev('world:sota:dead'); ev('world:seal:taken:ban');
      sotaKill(nx); }],
    ['@fn', function (nx) { var b = W.sotaBan; if (b) { b.sq = 'translateY(' + (SPH * SOTA2.kB * 0.08).toFixed(1) + 'px) scaleY(.84)'; place(b, 0); setTimeout(function () { b.sq = ''; place(b, 0); }, Math.round(1600 * cinK())); } ev('world:sota:ban:crouch'); nx(); }],
    ['', '<p class="dim">A tall man in a long gray coat crouches, takes the medallion from Sota\u2019s fingers, and pockets it.</p>'],
    ['enforcer', 'I\u2019ll be taking that back.', { mood: 'calm', nm: '???' }],
    ['enforcer', 'The 5:00 to Ch\u016b\u014d. Catch it if you want to die too.', { mood: 'calm', nm: '???' }],
    ['@fn', function (nx) { /* v8 (Ernest): Ban is already on the gap's x when he gets up from the crouch (Sota's downed spot was staged there). He walks straight south, front-facing, kicks the handheld, and goes through the opening. No cut, no teleport, no sideways row. */
      var b = W.sotaBan, o = sotaS(), gbE = document.querySelector('.sotagb.map'), k = cinK(); if (!b) { nx(); return; }
      var G = SOTA_GAP, SOUTH = Math.PI / 2; ev('world:sota:ban:leave');
      sotaCamTo(W.S * 1.75, [G[0] - 16, G[1] - 36], Math.round(1500 * k), null, 'cubic-bezier(.3,.6,.3,1)', 0.45);
      sotaWalkF(b, G[0], b.y + 40, 62, SOUTH, function () {
        if (gbE) { var l0 = parseFloat(gbE.style.left) + 9, t0 = parseFloat(gbE.style.top) + 5; if (gbE.animate) gbE.animate([{ translate: '0px 0px', rotate: '0deg' }, { translate: '9px 5px', rotate: '38deg' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
          setTimeout(function () { gbE.style.left = l0 + 'px'; gbE.style.top = t0 + 'px'; gbE.style.transform = 'rotate(50deg)'; }, 250); if (o.gb) { o.gb = [o.gb[0] + 9, o.gb[1] + 5]; save(); } sotaSndScrape(); ev('world:sota:gb:kick'); }
        sotaWalkF(b, G[0], G[1] - 4, 62, SOUTH, function () { ev('world:sota:ban:gap'); setTimeout(function () { b.gapped = 1; }, Math.round(900 * k)); sotaWalkF(b, G[0], G[1] + 330, 62, SOUTH, function () { b.gone = 1; b.el.remove(); ev('world:sota:ban:gone'); }); }); setTimeout(nx, Math.round(400 * k)); }); }],
    ['', '<p class="dim">His shoe catches the broken handheld and sends it skidding. He doesn\u2019t look back.</p>'],
    ['@fn', function (nx) { var t0 = performance.now(), k = cinK(), go = function () { sotaRyoShock(function () { var s = K(), tx = s ? s.x + 14 : sx, ty = s ? s.y : sy + 176; pairMove([[actorSp('ryo'), tx - 34, ty - 14], [actorSp('aoi'), tx + 38, ty - 20]], 250, function () { var sR = actorSp('ryo'), sA = actorSp('aoi'); sR.dir = 2; if (sA) { sA.dir = 1; animWalk(sA, 0); } if (typeof v640Kneel === 'function') v640Kneel('ryo'); ev('world:sota:rush'); setTimeout(nx, 250); }); }); };
      (function w() { var b = W.sotaBan; if (!b || b.gapped || b.gone || performance.now() - t0 > 7000 * Math.max(0.1, k)) { go(); return; } setTimeout(w, 80); })(); /* t3641u v6: the close-up waits until Ban is through the gap, so the whole walk-out is seen */ }],
    ['aoi', 'Sota. Sota!'],
    ['@fn', function (nx) { /* t3641u v6: the camera starts drifting in on the three of them the moment Ryo's line appears (no dead hold), night comes down */ var s = K(), k = cinK(); ev('world:sota:linger'); sotaDusk(3);
      if (s) sotaCamTo(W.S * 2.3, [s.x + 8, s.y - 16], Math.round(1300 * k), null, 'cubic-bezier(.2,.65,.3,1)', 0.42); nx(); }],
    ['ryo', '\u2026He\u2019s gone.'],
    ['@fn', function (nx) { var k = cinK(); setTimeout(function () { sotaCamBase(Math.round(900 * k), function () { sotaCamEnd(); nx(); }); }, Math.round(250 * k)); }],
    ['@fn', function (nx) { sotaSndEngine('on'); setTimeout(nx, 200); }],
    ['', '<p class="dim">Below the shrine path, an engine kicks over and tears away.</p>'],
    ['aoi', 'The 5:00 to Ch\u016b\u014d. Eight minutes.'], ['ryo', 'Then we ride.'],
    ['@fn', function (nx) { sotaRackHandoff(nx); }]); /* t3641u: the run to the rack, the take-out, control at ride start */
  return sotaN(L); }
function sotaShrine(done) { ev('world:sota:shrine'); sotaShrineMusic(); W.dlg = true; W.ngsTag = 'sota_shrine'; scene(null, sotaShrineLines(), function () { ev('world:sota:shrine:end'); W.sotaChime = 1; /* the clean start-up chime plays once, quietly, as the Chapter 1 card comes up (sotaShrineOff, mid-fade) */ if (done) done(); }); }
/* t3641u v6 (Ernest: ~2 s of dead black before the card): the ending's own close (nocityrun: now the card's slide-in, no black), recognised by its arguments (mid = sotaShrineOff, done = chapterCard, i.e. the shrine's end and the end of
 * the scooter chase that wraps it): a quick ~0.3 s fade to black, the stage clears UNDER it, the card comes up over the black and the black lifts behind it. Every other fadeBlack is the engine's. */
(function () { if (typeof fadeBlack !== 'function' || fadeBlack._sq) return; var fb0 = fadeBlack;
  fadeBlack = function (mid, done) { if (mid !== sotaShrineOff || done !== chapterCard) return fb0(mid, done);
    /* GG-290: remove Chapter One Complete wall; transition seamlessly via ~3s train bridge into Central Station Plaza */
    SAVE.ch1 = 1; save(); ev('world:chapter1:complete'); ev('world:sota:endslide');
    if (root.FFF_CH2_INTRO && root.FFF_CH2_INTRO.transitionFromCh1) { root.FFF_CH2_INTRO.transitionFromCh1(mid); return; }
    done(mid); };
  fadeBlack._sq = 1; })();
(function () { if (document.getElementById('sotacss')) return; var st = document.createElement('style'); st.id = 'sotacss'; st.textContent =
  '#sotadusk{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:4}#sotadusk i{position:absolute;left:0;top:0;right:0;bottom:0;transition:opacity 5s ease}' +
  '#sotadusk .s{background:linear-gradient(180deg,rgba(255,128,52,.46),rgba(255,104,70,.34) 55%,rgba(150,58,104,.36));opacity:0}#sotadusk .d{background:linear-gradient(180deg,rgba(30,22,92,.62),rgba(58,26,82,.5));opacity:0}' +
  '#world.sotacin #whud,#world.sotacin #wrain,#world.sotacin #wquest,#world.sotacin #warrow,#world.sotacin #wcomment{visibility:hidden!important}' +
  '#sotadusk.k1 .s{opacity:1}#sotadusk.k2 .s{opacity:.85}#sotadusk.k2 .d{opacity:.4}#sotadusk.k3 .s{opacity:.55}#sotadusk.k3 .d{opacity:.8}' +
  '.sotagb{position:absolute;display:block;width:18px;height:28px;border-radius:3px 3px 7px 3px;background:#626a78;box-shadow:inset 0 0 0 2px #2b2f38,0 2px 0 rgba(0,0,0,.25);pointer-events:none;transform:rotate(12deg)}' +
  '.sotagb::before{content:"";position:absolute;left:3px;top:4px;width:12px;height:9px;border-radius:1px;background:#a4bd70}.sotagb::after{content:"";position:absolute;right:3px;bottom:6px;width:4px;height:4px;border-radius:50%;background:#b8384e;box-shadow:-6px 3px 0 #b8384e}' +
  '.sotagb.off::before{background:#1b1f17}.sotagb.drop{animation:sotaGbD .34s cubic-bezier(.5,0,.8,.4) both}.sotagb.glitch::before{animation:sotaGbG .8s steps(1) both}' +
  '@keyframes sotaGbD{0%{transform:translateY(-30px) rotate(-35deg)}70%{transform:translateY(0) rotate(16deg)}85%{transform:translateY(-4px) rotate(10deg)}100%{transform:translateY(0) rotate(12deg)}}' +
  '@keyframes sotaGbG{0%{background:#d6ecff}12%{background:#ff3d6e}24%{background:#a4bd70}36%{background:#18240f}48%{background:#e3ff72}60%{background:#2c2c2c}72%{background:#7af0ff}84%{background:#1b1f17}100%{background:#1b1f17}}' +
  '.sotagb{background-image:linear-gradient(90deg,transparent 0 30%,#d9c28a 30% 62%,transparent 62%),linear-gradient(0deg,transparent 0 14%,#d9c28a 14% 30%,transparent 30%)}.sotagb.map{width:11px;height:17px;border-radius:2px 2px 4px 2px;box-shadow:inset 0 0 0 1.5px #2b2f38,0 1px 0 rgba(0,0,0,.3)}.sotagb.map::before{left:2px;top:2px;width:7px;height:6px}.sotagb.map::after{right:2px;bottom:3px;width:2.5px;height:2.5px;box-shadow:-3.5px 2px 0 #b8384e}' +
  '.sotagb.inhand{left:38%;top:52%;width:12px;height:18px;margin-left:-6px;transform:rotate(-8deg)}.sotagb.inhand::before{left:2px;top:3px;width:8px;height:6px}.sotagb.inhand::after{right:2px;bottom:3px;width:3px;height:3px;box-shadow:-4px 2px 0 #b8384e}' +
  '.wsp.sotadead{transform-origin:50% 92%;transition:transform .26s cubic-bezier(.5,0,.9,.5)}.wsp.sotaknee{transform-origin:50% 92%;transform:translateY(5%) scaleY(.8) rotate(-4deg);transition:transform .5s cubic-bezier(.4,0,.7,1)}' +
  '.sotaburst{position:absolute;width:0;height:0;pointer-events:none}.sotaburst i{position:absolute;display:block;left:0;top:0;clip-path:polygon(0 30%,100% 0,80% 50%,100% 100%,0 70%)}' +
  '.sotaimp{position:absolute;width:0;height:0;pointer-events:none}.sotaimp i{position:absolute;display:block;clip-path:polygon(50% 0,58% 34%,85% 12%,68% 42%,100% 50%,68% 58%,85% 88%,58% 66%,50% 100%,42% 66%,15% 88%,32% 58%,0 50%,32% 42%,15% 12%,42% 34%)}' +
  '.wsp.sotafront{z-index:100000 !important}.sotahd{position:absolute;display:block;pointer-events:none;background-repeat:no-repeat;background-size:200% 100%}' +
  '.sotains{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:7;overflow:hidden;background:#000}.sotains i{position:absolute;left:0;top:0;right:0;bottom:0;background-size:100% auto;background-repeat:no-repeat;background-position:50% 50%;transform-origin:50% 48%}.sotahd.sotaryo{background-size:100% 100%}' +
  '.sotawf{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:6;background:rgba(255,255,255,.82)}.sotamood{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:5;opacity:0;background:rgba(74,6,18,.34);-webkit-backdrop-filter:saturate(.4);backdrop-filter:saturate(.4)}' +
  '.sotaimp i.a{background:radial-gradient(circle,#fff 0 18%,#ffe08a 30%,#ff9a3a 50%,#f0502a 72%,#c8241c 90%)}.sotaimp i.b{background:radial-gradient(circle,#fff 0 40%,#ffe2b0 70%);transform:rotate(22deg)}' +
  '.sotagb.fall{z-index:990}.sotagb.crack{background-image:linear-gradient(115deg,transparent 46%,#141120 47% 53%,transparent 54%)}.sotagb.crack.map::before{clip-path:polygon(0 0,100% 0,100% 55%,55% 40%,0 100%)}' +
  document.head.appendChild(st); })();
/* library: his handheld survived the Reading Room (appended here, not by an anchor, so dread_lib_edits' row keeps its exact text) */
if (typeof LIB_SC !== 'undefined' && LIB_SC.unp_s_boy && !LIB_SC.unp_s_boy.some(function (l) { return /not even mine\./.test(l[1] || ''); }))
  LIB_SC.unp_s_boy = LIB_SC.unp_s_boy.concat([['', '<p class="dim">His hand goes to his blazer pocket. It\u2019s empty.</p>'], ['s_boy', 'It\u2019s gone.', { mood: 'neutral' }], ['s_boy', '{quiet}\u2026And it\u2019s not even mine.{/quiet}', { mood: 'neutral' }], ['', '<p class="dim">Ryo watches the boy\u2019s hand stay on the empty pocket.</p>'], ['ryo', '{quiet}Whose is it?{/quiet}', { mood: 'neutral' }], ['s_boy', '\u2026Doesn\u2019t matter.', { mood: 'neutral' }]]);
/* ---------- the Gate Plaza racks + the scooter handoff (Ernest t3641u) ----------
 * West lot (bike-merge, Ernest t3884u; x 1122-1294, y 3464-3542): a motorbike pad PAINTED INTO map_r4c1 by tools/mbike/pad.py (five bays, a cream scooter in the
 * fifth); Ryo's red and Aoi's mint step-through motor scooters (1999, open-face helmets hung on the left grips) stand nose-in in bays 2 and 4 as live sprites
 * (world/mb_atlas.webp, code-painted by tools/mbike), cable-locked together through the rear wheels all chapter: no glint, no marker, never rideable. Tapping
 * the rack or walking into it plays a short banter (15 s cooldown). East rack: 5 painted mamachari (map_r4c2), scenery only. Collision: the old 6x3 cell blocks
 * (cols 38-43 / 57-61, rows 115-117) are moved to the new pads (cols 37-42 / 58-62).
 * The ending (sotaShrineLines, after "Then we ride."): run (existing run cycle) from Sota's side out through the hedge gap and down the school road, a short fade
 * (~6 s total), the run on down Gate Avenue to the lot, then the take-out: Aoi cuts the cable (katana cels), the padlock drops, Aoi takes her helmet off the grip, puts it
 * on, wheels her scooter back out of its bay, turns it east, swings on and starts it; Ryo a beat later. The bays stay empty, the padlock stays on the pad (SAVE.ch1).
 * sotaShrine's done() then runs bikeChase (the ride-out, the push-in and the chase, MB_BEGIN). Frames: tools/mbike/frames.py + atlas.py (the timelines are in RKT). */
/* candidate merge fix (Dec 3): was `var RK`, which clobbered the room-scale global RK = 0.62 (bedOn/rk() -> NaN -> nearestFree spun forever after a KO wake) */
var RKT = /*RK_TABLE*/{"atlas":[1536,437],"f":{"ryo_park":[1347,218,70,142,41.2,107.2],"ryo_hel0":[1407,0,83,194,54.8,159.0],"ryo_hel1":[0,0,89,216,60.8,181.0],"ryo_grip":[881,0,84,197,55.8,162.0],"ryo_bp1":[967,0,87,197,58.8,162.0],"ryo_bp2":[1056,0,86,197,57.5,162.0],"ryo_turn1":[476,0,99,202,54.1,174.1],"ryo_turn2":[0,218,127,187,67.0,178.2],"ryo_mount":[864,218,128,177,66.9,168.3],"ryo_sit":[994,218,128,177,66.9,168.3],"ryo_rideE1":[476,218,128,178,66.9,169.2],"ryo_rideSE":[577,0,99,200,54.1,176.8],"ryo_rideS0":[240,0,58,209,29.0,178.8],"ryo_rideS1":[180,0,58,210,29.0,179.8],"aoi_park":[1419,218,69,142,40.2,107.2],"aoi_hel0":[259,218,86,185,57.1,150.0],"aoi_hel1":[91,0,87,216,58.1,181.0],"aoi_grip":[1144,0,86,195,57.1,160.0],"aoi_bp1":[1232,0,88,195,59.5,160.0],"aoi_bp2":[1322,0,83,195,54.8,160.0],"aoi_turn1":[678,0,100,200,54.4,172.1],"aoi_turn2":[129,218,128,187,67.3,178.2],"aoi_mount":[606,218,127,178,66.4,169.2],"aoi_sit":[735,218,127,178,66.4,169.2],"aoi_rideE1":[347,218,127,179,66.4,170.2],"aoi_rideSE":[780,0,99,198,54.0,174.8],"aoi_rideS0":[360,0,58,208,29.0,177.8],"aoi_rideS1":[300,0,58,209,29.0,178.7],"lock":[268,407,10,12,5.1,11.5],"spark":[1490,218,37,37,18.2,18.2],"aoi_ready":[420,0,54,207,31.3,206.1],"aoi_strike":[1124,218,126,158,104.3,157.1],"aoi_follow":[1252,218,93,158,71.3,157.1],"cable":[0,407,132,30,8,-21.5],"cuts":[134,407,132,30,8,-21.5]},"L":[1179,1237],"AY":3502,"U":0.33594,"SX":-16.8,"RY":[1149,3522],"AO":[1244.9,3554.2],"WY0":3562,"cable":[1208.0,3516.8],"lock0":[1208.0,3519.8],"lockRest":[1209.0,3525.8],"aoi":[["aoi_hel0",0,0],["aoi_hel0",0,0],["aoi_hel0",0,0],["aoi_hel1",0,0],["aoi_hel1",0,0],["aoi_hel1",0,0],["aoi_hel1",0,0],["aoi_grip",0,0],["aoi_grip",0,0],["aoi_grip",0,0],["aoi_grip",0,3.4],["aoi_bp1",0,6.8],["aoi_grip",0,10.2],["aoi_bp2",0,13.7],["aoi_grip",0,17.1],["aoi_bp1",0,20.5],["aoi_grip",0,23.9],["aoi_bp2",0,27.3],["aoi_grip",0,30.8],["aoi_bp1",0,34.2],["aoi_grip",0,37.6],["aoi_bp2",0,41.0],["aoi_turn1",2,41],["aoi_turn1",2,41],["aoi_turn2",4,41],["aoi_turn2",4,41],["aoi_mount",5,41],["aoi_mount",5,41],["aoi_sit",5,41],["aoi_sit",5,41],["aoi_sit",5,41],["aoi_sit",5,41]],"ryo":[["ryo_hel0",0,0],["ryo_hel0",0,0],["ryo_hel0",0,0],["ryo_hel1",0,0],["ryo_hel1",0,0],["ryo_hel1",0,0],["ryo_hel1",0,0],["ryo_grip",0,0],["ryo_grip",0,0],["ryo_grip",0,0],["ryo_grip",0,3.4],["ryo_bp1",0,6.8],["ryo_grip",0,10.2],["ryo_bp2",0,13.7],["ryo_grip",0,17.1],["ryo_bp1",0,20.5],["ryo_grip",0,23.9],["ryo_bp2",0,27.3],["ryo_grip",0,30.8],["ryo_bp1",0,34.2],["ryo_grip",0,37.6],["ryo_bp2",0,41.0],["ryo_turn1",2,41],["ryo_turn1",2,41],["ryo_turn2",4,41],["ryo_turn2",4,41],["ryo_mount",5,41],["ryo_mount",5,41],["ryo_sit",5,41],["ryo_sit",5,41],["ryo_sit",5,41],["ryo_sit",5,41]]};
var RKV = 'mb1', RKS = { ok: 0, mode: -1, el: {}, cool: 0, tap: 0, busy: 0, out: 0, tapL: 0 };
var RK_BANTER = [['aoi', 'Two scooters. Keys still in them.'], ['ryo', 'Somebody\u2019s asking for it.'], ['aoi', 'Chained together, though.']];
var SOTA_GAP = [550, 1596]; /* the gap in the hedge wall south of the shrine lawn (x 500-600, y 1568-1620) */
function sotaStandAt() { /* Sota's downed / Ban's crouch: after the punch Ban eases back to (sotaGeo().bxB - 1, ...), and that x is the gap's line so the leave is a straight south walk (v8: no cut, no sideways row) */
  var at = sotaShrineAt(), svB = SPH * SOTA2.kB / 256;
  return [SOTA_GAP[0] + 4 + (SOTA2.fistB[0] - 96) * svB, at[1] + 176]; }
(function () { var set = function (rows, c, ch) { rows.forEach(function (r) { var s = WD.grid[r]; WD.grid[r] = s.substr(0, c) + ch + s.substr(c + 1); GRID[r * GW + c] = ch === '#' ? 1 : 0; }); };
  set([115, 116, 117], 37, '#'); set([115, 116, 117], 43, '.'); set([115, 116, 117], 57, '.'); set([115, 116, 117], 62, '#'); })();
function rkCss() { if (document.getElementById('rkcss')) return; var st = document.createElement('style'); st.id = 'rkcss'; st.textContent = '.rkspr{position:absolute;pointer-events:none;background:url(world/mb_atlas.webp?v=' + RKV + ') no-repeat;background-size:' + (RKT.atlas[0] / 2) + 'px ' + (RKT.atlas[1] / 2) + 'px}'; document.head.appendChild(st); }
function rkPut(n, name, x, y, zb) { var f = RKT.f[name], e = RKS.el[n]; if (!e) { e = RKS.el[n] = document.createElement('i'); e.className = 'rkspr'; layer.appendChild(e); }
  e.style.left = (x - f[4] / 2).toFixed(1) + 'px'; e.style.top = (y - f[5] / 2).toFixed(1) + 'px'; e.style.width = (f[2] / 2) + 'px'; e.style.height = (f[3] / 2) + 'px'; e.style.backgroundPosition = (-f[0] / 2) + 'px ' + (-f[1] / 2) + 'px'; e.style.zIndex = 100 + Math.round(y) + (zb || 0); e.dataset.fr = name; return e; }
function rkDrop(n) { var e = RKS.el[n]; if (e) { e.remove(); delete RKS.el[n]; } }
function rkBuild() { rkCss(); Object.keys(RKS.el).forEach(rkDrop); RKS.mode = (SAVE.ch1 || RKS.out) ? 1 : 0;
  if (!RKS.mode) { rkPut('pr', 'ryo_park', RKT.L[0], RKT.AY); rkPut('pa', 'aoi_park', RKT.L[1], RKT.AY); rkPut('cb', 'cable', RKT.L[0], RKT.AY, 2); }
  else rkPut('lk', 'lock', RKT.lockRest[0], RKT.lockRest[1]);
  RKS.ok = 1; ev('world:sota:rack:build:' + RKS.mode); }
/* per frame (hook in the main loop, outdoors only): keep the live pair on the map, and the hidden banter on a bump or a tap */
function sotaRackTick() { if (W.inside || !layer) return; if (RKS.out && SAVE.ch1) RKS.out = 0; var m = (SAVE.ch1 || RKS.out) ? 1 : 0, pe = RKS.el.pr || RKS.el.lk;
  if (!RKS.busy && (!RKS.ok || RKS.mode !== m || !pe || !pe.isConnected)) rkBuild();
  if (!RKS.tapL && typeof view !== 'undefined' && view) { RKS.tapL = 1; view.addEventListener('pointerdown', function (e) { if (W.inside || !W.on) return; var p = toWorld(e); if (p.x > 1120 && p.x < 1296 && p.y > 3420 && p.y < 3545) RKS.tap = performance.now(); }, true); }
  if (RKS.mode || RKS.busy || W.cut || W.dlg || W.busy || W.scr || W.pan || W.forced || !W.on) return; var r = W.ryo, now = performance.now(); if (now < RKS.cool) return;
  var near = r.x > 1126 && r.x < 1298 && r.y > 3536 && r.y < 3572, tapped = RKS.tap && now - RKS.tap < 14000;
  if (!near || !(tapped || r.dir === 3)) return;
  RKS.cool = now + 15000; RKS.tap = 0; W.path = []; r.dir = 3; animWalk(r, 0); W.dlg = true; ev('world:sota:rack:banter'); scene(null, sotaN(RK_BANTER), function () { W.dlg = false; RKS.cool = performance.now() + 15000; }); }
/* sounds (one-shot WebAudio cues, no files) */
function sotaSndRack(kind) { var X = sotaAC(); ev('world:sota:snd:rack:' + kind); if (!X) return; var c = X.c, t = c.currentTime + 0.005, v = X.v;
  function nz(len, sh) { var n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * sh(i / n); return b; }
  function pl(buf, type, fq, q, gain, dur) { var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = type; f.frequency.value = fq; f.Q.value = q; g.gain.value = gain * v; s.connect(f); f.connect(g); g.connect(X.o); s.start(t); sotaNode(X, s, t + dur); }
  function tn(type, f0, f1, gain, dur) { var o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(gain * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(X.o); o.start(t); sotaNode(X, o, t + dur + 0.02); }
  if (kind === 'swish') pl(nz(0.22, function (p) { return Math.sin(Math.PI * p); }), 'bandpass', 3400, 0.7, 0.2, 0.25);
  else if (kind === 'snap') { pl(nz(0.05, function (p) { return Math.pow(1 - p, 3); }), 'highpass', 2500, 0.7, 0.5, 0.07); tn('triangle', 2100, 1500, 0.1, 0.22); }
  else if (kind === 'clank') { pl(nz(0.06, function (p) { return Math.pow(1 - p, 3); }), 'bandpass', 1300, 1.2, 0.34, 0.08); tn('triangle', 640, 590, 0.11, 0.32); tn('triangle', 980, 930, 0.07, 0.24); }
  else if (kind === 'roll') pl(nz(0.55, function (p) { return Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.sin(p * 90)); }), 'lowpass', 520, 0.8, 0.2, 0.6);
  else if (kind === 'kick') { tn('sine', 130, 55, 0.2, 0.12); pl(nz(0.05, function (p) { return Math.pow(1 - p, 2); }), 'bandpass', 900, 0.8, 0.12, 0.07); } }
function rkBlack(on, ms) { var f = document.getElementById('sotablk'); if (!f && on) { f = document.createElement('div'); f.id = 'sotablk'; f.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:#000;opacity:0;pointer-events:none;transition:opacity ' + ms + 'ms ease-in-out'; document.body.appendChild(f); void f.offsetWidth; }
  if (!f) return; f.style.transitionDuration = ms + 'ms'; f.style.opacity = on ? 1 : 0; if (!on) setTimeout(function () { f.remove(); }, ms + 60); }
/* the scripted run: every sprite follows its own waypoints on the existing run cycle (animWalk, s.run), no stops between legs */
function rkRun(legs, spd, done) { var k = cinK(), wr = W.run, L = legs.map(function (q) { return { s: q[0], p: q[1].map(function (a) { return a.slice(); }), end: q[2] }; }); W.run = true; W.cut = true;
  W.cutRun = function (dt) { var st = spd / Math.max(0.05, k) * dt, left = 0;
    L.forEach(function (q) { var s = q.s; if (!q.p.length) return; left++; var t = q.p[0], dx = t[0] - s.x, dy = t[1] - s.y, d = Math.hypot(dx, dy), m = Math.min(d, st);
      if (d > 0.01) { s.dir = faceDir(s.dir, dx, dy); s.x += dx / d * m; s.y += dy / d * m; } s.run = true; s.moving = true; animWalk(s, m);
      if (d <= st) { q.p.shift(); if (!q.p.length) { s.run = false; s.moving = false; s.dir = q.end; animWalk(s, 0); place(s, 0); } } });
    if (!left) { W.cutRun = null; W.run = wr; if (done) done(); } }; }
function sotaRackEnd() { var ry = W.ryo, ao = W.aoi; rkDrop('A'); rkDrop('R'); rkDrop('sp'); rkDrop('cu');
  [ry, ao].forEach(function (s) { if (s && s.el) { s.el.style.visibility = ''; s.run = false; s.moving = false; animWalk(s, 0); place(s, 0); } }); if (RKS.out) { RKS.mode = -1; RKS.busy = 0; } }
/* t3641u v6: the zoom for the take-out: a close shot of the rack, clamped so the view never leaves the rendered map (no black void under the plaza) */
function rkCamZoom(ms) { var S = W.S * 2.6, v = sotaView(S, [1226, 3492], 0.5); v.x = Math.max(0, Math.min(MW - W.vw / S, v.x)); v.y = Math.max(0, Math.min(MH - W.vh / S, v.y)); sotaCamGo([v], ms, 'cubic-bezier(.4,0,.25,1)', null); }
/* the map tiles round the plaza are requested while the first leg runs, so the cut under the black never shows an unloaded tile */
function rkTiles() { var s0 = [W.cam.x, W.cam.y]; try { [[1440, 3190], [1330, 3592], [1226, 3492]].forEach(function (q) { var c = camAt(q[0], q[1]); W.cam.x = c[0]; W.cam.y = c[1]; tiles(W.vw / W.S, W.vh / W.S); }); } catch (e) {} W.cam.x = s0[0]; W.cam.y = s0[1]; }
/* v6.5.84 (Ernest, Dec 8): finite per-frame tween for the lot scene (rAF only while it runs, stops at the end; the 2nd arg is elapsed ms) */
function rkTween(ms, fn, done) { var t0 = performance.now(), end = 0; (function f() { if (end) return; var e = performance.now() - t0, p = Math.min(1, e / Math.max(1, ms)); try { fn(p, Math.min(e, ms)); } catch (er) {} if (p < 1) requestAnimationFrame(f); else { end = 1; if (done) done(); } })(); }
/* the lock-cut sound: Ernest's pick, 1_blade-slash-chain (CC0, Freesound 860285 by GammaGool), embedded as ASSETS.snd.lock_chainsnap and played
 * through AUDIO.play (the normal SFX volume / mute path). Its hit peak is 180 ms in, so it starts 180 ms before the contact frame. If it is not
 * decoded yet, the old synth swish + snap play instead (never late, never a stall). */
/* sfxpick (Ernest, Dec 10): the cut lock landing on the lot = A5 "steel clang + bounce" (CC0: Freesound 426848 "Wrench on concrete floor" by Bibow),
 * ASSETS.snd.lock_land via AUDIO.play; the old synth clank if it is not decoded yet. Its first hit is 12 ms in, its bounce ~0.28 s later. */
function rkLandSnd() { var AU = root.AUDIO, ok = 0; try { ok = !!(AU && AU.st && AU.st.buf && AU.st.buf.lock_land); if (ok) ok = AU.play('lock_land', { gain: 0.9 }) !== false; } catch (e) { ok = 0; }
  ev('world:sota:snd:rack:lockland:' + (ok ? 'sample' : 'synth')); if (!ok) sotaSndRack('clank'); }
function rkCutSnd() { var AU = root.AUDIO, ok = 0; try { ok = !!(AU && AU.st && AU.st.buf && AU.st.buf.lock_chainsnap); if (ok) ok = AU.play('lock_chainsnap', { gain: 0.95 }) !== false; } catch (e) { ok = 0; }
  ev('world:sota:snd:rack:chainsnap:' + (ok ? 'sample' : 'synth')); if (!ok) { sotaSndRack('swish'); setTimeout(function () { sotaSndRack('snap'); }, 170); } }
/* the downstroke + spark blast at the lock: a small canvas over the cable (world px, drawn at 4x for the 2.6x close shot). Frame 0-17 ms: the upper
 * half of the blade smear; 17 ms: the strike cel + the full smear; 50 ms: contact = a white-yellow flash and 13 sparks spraying out and down (gravity),
 * all gone by ~240 ms. Own rAF while it plays, element removed at the end. Code-painted, rated T (sparks only). */
function rkSpark(x, y, ao, onStrike, onHit) { var SZ = 128, K = 3, cv = document.createElement('canvas'), g, t0 = performance.now(), st = 0, hit = 0, sp = [], i;
  cv.id = 'rkfx'; cv.width = SZ * K; cv.height = SZ * K; cv.style.cssText = 'position:absolute;pointer-events:none;width:' + SZ + 'px;height:' + SZ + 'px;left:' + (x - SZ / 2).toFixed(1) + 'px;top:' + (y - SZ / 2).toFixed(1) + 'px;z-index:' + (100 + Math.round(y) + 30);
  layer.appendChild(cv); g = cv.getContext('2d'); g.scale(K, K); g.lineCap = 'round';
  for (i = 0; i < 16; i++) { var a = -Math.PI * 0.95 + Math.random() * Math.PI * 1.1 + (i % 3 === 0 ? Math.PI * 0.5 : 0), v = 150 + Math.random() * 170; sp.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, l: 150 + Math.random() * 90, w: 1.1 + Math.random() * 0.9, c: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fff3a0' : '#ffcf3a' }); }
  var C = SZ / 2, ax = (ao ? ao[0] - x : 30), sx0 = C + Math.max(10, Math.min(40, ax)), sy0 = C - 38;
  function smear(k, al) { g.save(); g.globalAlpha = al; g.strokeStyle = '#eaf6ff'; g.lineWidth = 2.4; g.shadowColor = 'rgba(200,230,255,0.9)'; g.shadowBlur = 0; g.beginPath(); g.moveTo(sx0, sy0); g.quadraticCurveTo(C + 12, C - 14, sx0 + (C - 2 - sx0) * k, sy0 + (C + 4 - sy0) * k); g.stroke();
    g.strokeStyle = 'rgba(160,200,255,0.55)'; g.lineWidth = 5; g.stroke(); g.restore(); }
  (function f() { var e = (performance.now() - t0) / cinK(); g.clearRect(0, 0, SZ, SZ); cv._f = (cv._f | 0) + 1;
    if (e < 17) smear(0.5, 1); else { if (!st) { st = 1; if (onStrike) onStrike(); } if (e < 50) smear(1, 1); else if (e < 110) smear(1, 1 - (e - 50) / 60); }
    if (e >= 50) { if (!hit) { hit = 1; if (onHit) onHit(); } var h = (e - 50) / 1000;
      g.globalCompositeOperation = 'lighter'; if (e < 150) { var fa = 1 - (e - 50) / 100, rg = g.createRadialGradient(C, C, 0, C, C, 22 + 12 * (1 - fa)); rg.addColorStop(0, 'rgba(255,255,255,' + fa + ')'); rg.addColorStop(0.3, 'rgba(255,244,170,' + (0.9 * fa) + ')'); rg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = rg; g.fillRect(0, 0, SZ, SZ);
        if (e < 100) { var cl = (14 + 10 * (1 - fa)) * fa; g.strokeStyle = 'rgba(255,255,255,' + fa + ')'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(C - cl, C); g.lineTo(C + cl, C); g.moveTo(C, C - cl * 0.8); g.lineTo(C, C + cl * 0.8); g.stroke(); } }
      sp.forEach(function (p) { var tl = e - 50; if (tl > p.l) return; var al = 1 - tl / p.l, px = C + p.vx * h, py = C + p.vy * h + 260 * h * h, tx = px - p.vx * 0.03, ty = py - (p.vy + 520 * h) * 0.03;
        g.globalAlpha = al; g.strokeStyle = p.c; g.lineWidth = p.w; g.beginPath(); g.moveTo(tx, ty); g.lineTo(px, py); g.stroke(); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (e < 250) requestAnimationFrame(f); else cv.remove(); })(); }
function sotaRackHandoff(nx) { var k = cinK(), T = function (ms) { return Math.round(ms * k); }, ry = W.ryo, ao = W.aoi, F = RKT.f, camOn = 1, camSnap = 0, sh = [], i;
  ev('world:sota:rack:start'); RKS.busy = 1; try { if (root.AUDIO && AUDIO.ensure) { AUDIO.ensure('lock_chainsnap'); AUDIO.ensure('lock_land'); AUDIO.ensure('scooter_pull'); AUDIO.ensure('train_depart'); AUDIO.ensure('ch2_platform_door_slide'); } } catch (eA) {} try { mbPreload(); } catch (e0) {} sotaCamEnd(); sotaDusk(2); W.cut = true; W.path = []; W.cutRun = null; if (!RKS.ok) rkBuild(); rkTiles();
  W.pan = { sota: 1, run: function (dt) { if (!camOn) return; var c = camAt((ry.x + ao.x) / 2, (ry.y + ao.y) / 2 - 8), f = camSnap ? 1 : Math.min(1, dt * 5); camSnap = 0; W.cam.x += (c[0] - W.cam.x) * f; W.cam.y += (c[1] - W.cam.y) * f; } };
  [ry, ao].forEach(function (s) { s.el.style.visibility = ''; });
  /* leg A: out through the middle of the gap in the hedge (waypoints well inside x 500-600, clear of both hedge ends and of everyone on the lawn), east along the path, onto the school road (never finishes: the fade takes over mid-stride) */
  var G = SOTA_GAP; ev('world:sota:rack:run');
  rkRun([[ry, [[528, 1536], [G[0] - 6, G[1] + 26], [850, 1702], [905, 1712]], 3], [ao, [[566, 1540], [G[0] + 26, G[1] + 16], [842, 1716], [910, 1726]], 3]], 250, null);
  setTimeout(function () { rkBlack(1, T(420)); ev('world:sota:rack:black'); }, T(1750));
  setTimeout(function () { /* under black: the same run, ~3,100 px on, at the top of Gate Avenue; the hold is short, the whole trip is about six seconds */
    ry.x = 1440; ry.y = 3190; ao.x = 1470; ao.y = 3156; camSnap = 1; ev('world:sota:rack:cut'); try { mbQuiet(); } catch (e0) {}
    rkRun([[ry, [[1440, 3592], [1212, 3592], [RKT.RY[0], RKT.RY[1]]], 3], [ao, [[1472, 3606], [1250, 3606], [RKT.AO[0], RKT.AO[1]]], 3]], 250, strikePhase);
    setTimeout(function () { rkBlack(0, T(420)); }, T(260));
    setTimeout(function () { camOn = 0; rkCamZoom(T(1500)); }, T(1450)); /* the close shot starts while they run the last stretch, so the rack is big by the time they stop */ }, T(2250));
  function seq(steps, done) { var j = 0; (function nx2() { if (j >= steps.length) { if (done) done(); return; } var q = steps[j++]; q[1](); setTimeout(nx2, T(q[0])); })(); }
  function strikePhase() { camOn = 0; ev('world:sota:rack:arrive');
    var AO = RKT.AO, RY = RKT.RY, lk = RKT.lock0, steps = [], dys = [0, 5, 12, 19, 24, 22, 24, 24];
    ry.dir = 3; animWalk(ry, 0); ao.dir = 3; animWalk(ao, 0);
    /* v6.5.84 (Ernest, Dec 8): a snappy cut. Ready (held), then the chain-snap sample starts so its hit peak (180 ms in) lands on the contact frame;
     * the downstroke is 3 frames (~50 ms: smear, strike cel, contact), a 140 ms hold on the impact with a code-painted spark blast at the lock (rkSpark,
     * ~230 ms, own rAF that stops), then the follow-through. The lock drop and Aoi's two steps to her bay move every frame (rkTween), not in 80-110 ms jumps. */
    steps.push([380, function () { ao.el.style.visibility = 'hidden'; rkPut('A', 'aoi_ready', AO[0], AO[1]); ev('world:sota:rack:draw'); }]);
    steps.push([130, function () { rkCutSnd(); }]);
    steps.push([50, function () { rkSpark(RKT.cable[0], RKT.cable[1], AO, function () { rkPut('A', 'aoi_strike', AO[0], AO[1]); }, function () { ev('world:sota:rack:strike'); }); }]);
    steps.push([140, function () { }]);
    steps.push([300, function () { rkPut('A', 'aoi_follow', AO[0], AO[1]); rkDrop('cb'); rkPut('cu', 'cuts', RKT.L[0], RKT.AY, 2); var clk = 0;
      rkTween(T(560), function (p) { var x = p * 7, n = Math.min(6, Math.floor(x)), f = x - n, dy = n >= 7 ? dys[7] : dys[n] + (dys[n + 1] - dys[n]) * f; rkPut('lk', 'lock', lk[0], lk[1] + dy * 0.3, 4); if (!clk && x >= 4) { clk = 1; rkLandSnd(); ev('world:sota:rack:lock'); } }); }]);
    steps.push([560, function () { }]);
    steps.push([300, function () { rkDrop('A'); ao.el.style.visibility = ''; ao.dir = 1; animWalk(ao, 0); }]);
    steps.push([330, function () { var x0 = AO[0], y0 = AO[1], x1 = RKT.L[1] + RKT.SX, y1 = RKT.AY + 1, lx = x0, ly = y0;
      rkTween(T(330), function (p) { ao.x = x0 + (x1 - x0) * p; ao.y = y0 + (y1 - y0) * p; ao.dir = 1; animWalk(ao, Math.hypot(ao.x - lx, ao.y - ly)); lx = ao.x; ly = ao.y; }); }]);
    steps.push([150, function () { ao.dir = 3; animWalk(ao, 0); }]);
    seq(steps, takeOut); }
  /* the take-out (RKT.aoi / RKT.ryo, 110 ms a step): Aoi, at her scooter's left side, lifts the helmet off the grip and puts it on, takes the bars, wheels it back out of the
   * bay, turns it east, swings on and starts it; Ryo steps in a beat later and does the same. One sprite per scooter + rider throughout, no swap pop. */
  function takeOut() { var TA = RKT.aoi, TR = RKT.ryo, DELAY = 6, total = TA.length + DELAY, last = { a: '', r: '' }, RY = RKT.RY, STEP = T(110), cur = -1, done0 = 0; ev('world:sota:rack:pull');
    /* v6.5.84: one rAF driver for the take-out instead of 110 ms setTimeout steps. The cel still changes every 110 ms (the drawn poses), but each
     * scooter + rider glides between its timeline spots every frame, and Ryo walks into his bay smoothly. Stops itself at the end (no loop left). */
    function pos(TL, k, f) { var a = TL[Math.max(0, Math.min(k, TL.length - 1))], b = TL[Math.max(0, Math.min(k + 1, TL.length - 1))]; return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[0]]; }
    function enter(i) { var ir = i - DELAY, a = TA[Math.min(i, TA.length - 1)], r = TR[Math.max(0, Math.min(ir, TR.length - 1))];
      if (i === 0) { ao.el.style.visibility = 'hidden'; rkDrop('pa'); rkDrop('cu'); }
      if (ir === 0) { ry.el.style.visibility = 'hidden'; rkDrop('pr'); }
      mbCue(a[0], last.a); if (ir >= 0) mbCue(r[0], last.r); last.a = a[0]; last.r = ir >= 0 ? r[0] : '';
      if (i === 28) { mbCamOut(T(1500)); } }
    var lx = ry.x, ly = ry.y;
    rkTween(STEP * (total - 1) + T(300), function (p, ms) { var x = ms / STEP, i = Math.min(total - 1, Math.floor(x)), f = i >= total - 1 ? 0 : x - i;
      while (cur < i) { cur++; enter(cur); }
      var A = pos(TA, Math.min(i, TA.length - 1), i >= TA.length - 1 ? 0 : f); rkPut('A', A[2], RKT.L[1] + A[0], RKT.AY + A[1]);
      var ir = i - DELAY;
      if (ir < 0) { var q = x - (DELAY - 3); if (q >= 0) { if (q < 2) { var g = Math.min(1, q / 2); ry.x = RY[0] + (RKT.L[0] + RKT.SX - RY[0]) * g; ry.y = RY[1] + (RKT.AY + 1 - RY[1]) * g; ry.dir = 2; animWalk(ry, Math.hypot(ry.x - lx, ry.y - ly)); lx = ry.x; ly = ry.y; }
          else if (ry.dir !== 3 || ry.moving) { ry.x = RKT.L[0] + RKT.SX; ry.y = RKT.AY + 1; ry.dir = 3; animWalk(ry, 0); } } }
      else { var R = pos(TR, Math.min(ir, TR.length - 1), ir >= TR.length - 1 ? 0 : f); rkPut('R', R[2], RKT.L[0] + R[0], RKT.AY + R[1]); }
    }, function () { if (done0) return; done0 = 1; var a = TA[TA.length - 1], r = TR[TR.length - 1]; /* control returns at ride start: the live pair stands where they pulled out, facing east, the riders stay drawn until sotaRackEnd */
      ry.x = RKT.L[0] + r[1]; ry.y = RKT.AY + r[2]; ao.x = RKT.L[1] + a[1]; ao.y = RKT.AY + a[2]; ry.dir = 2; ao.dir = 2; resetTrail(ry.x, ry.y, 2); RKS.out = 1; ev('world:sota:rack:ride'); W.rackRide = { ryo: [ry.x, ry.y], aoi: [ao.x, ao.y] };
      setTimeout(function () { camOn = 1; nx(); }, T(300)); }); } }
root.FFF_SOTA = { rack: sotaRackHandoff, rackEnd: sotaRackEnd, rackTick: sotaRackTick, RK: RKT, S: sotaS, gone: sotaGone, spot: sotaSpotKey, place: sotaPlace, talk: sotaTalk, match: sotaMatchLines, hall: sotaHall, hallDue: sotaHallDue, scared: sotaScared,
  set: sotaShrineSet, off: sotaShrineOff, shrine: sotaShrine, lines: sotaShrineLines, saved: sotaSaved, lost: sotaLostIds, kill: sotaKill, pose: sotaPose, hd: sotaHd, mood: sotaMood, geo: sotaGeo, turn: sotaTurn, banWalk: sotaBanWalk, burst: sotaBurst, impact: sotaImpact, flash: sotaFlash, fall: sotaFall, hold: sotaHold, mute: sotaMute, lostQ: sotaQuestLost, loop: sotaTuneLoop, gb: sotaGB, prop: sotaProp,
  snd: { step: sotaSndStep, scrape: sotaSndScrape, brk: sotaSndBreak, crack: sotaSndCrack, tune: sotaSndTune, eng: sotaSndEngine }, SPOTS: SOTA_SPOTS, L: SOTA_X, EVO: C2_EVO_TALK };
/*SOTA_END*/
