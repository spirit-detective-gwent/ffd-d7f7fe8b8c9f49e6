/* v6.5.60 FFF_NQ (Nails questline, phase 2): the Punks route from Lookout Corner to Gōda's first seal.
 * Six quests (Lookout Corner rework, Hold the West Street, Cold Water, Wet Paint, The Door Man, Gōda's Seal), the street
 * layout moves (bathhouse to the Fox Mart slot by the station, the herbalist into the old Kitsune-no-Yu building, Fox Mart
 * east to the old Kampo slot), the Lantern Alley informant, Ban's lantern post past Lucky 7,
 * four new cel interiors drawn in-engine once per entry (Kitsune Udon, Machi Motors, the Kitsune Hotel lobby, the
 * bathhouse walk-through), Nails' price (20% off) on won blocks, the Ginko stall openings, and the turf-gain map sting.
 * Wraps only; every hook falls through outside Chapter 2. No always-running loops: frame work rides c2Frame. */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof C2W === 'undefined' || !C2W || typeof INT === 'undefined' || !INT.c2_town) { try { ev('world:nq:skip'); } catch (e0) {} return; }
  var NQ = root.FFF_NQ = { v: 1 };
  /* ---------------- helpers ---------------- */
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function inTown() { return room() === 'town'; }
  function st13() { return on() ? (E().n13 || '') : ''; }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused); }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:nq:err:later:' + (e && e.message)); } }, ms); }
  function talk(lines, done) { W.dlg = true; scene(null, lines, function () { W.dlg = false; if (done) done(); }); }
  function lockIn(on1) { if (on1) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} save(); }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function npc(id, x, y, fa) { var s = c2Npc(id, x, y, fa == null ? Math.PI / 2 : fa); s.el.classList.add('nq'); s.nqid = id; s.el.dataset.npc = id; return s; }
  function face(s, x, y) { if (!s) return; if (s.walker) c2Face(s, x, y); else waddle(s, 0, Math.atan2(y - s.y, x - s.x)); }
  function kill(s) { if (s && s.el && s.el.parentNode) s.el.remove(); if (s) s.gone = 1; }
  function inR(r, x, y) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
  function cam(L, done, sec) { if (typeof root.c2CamPan === 'function') root.c2CamPan(L, done, sec); else { try { camera(true); } catch (e) {} if (done) later(60, done); } }
  function say(lines) { var tries = 0; (function go() { try { comment(lines); } catch (e) {} var b = document.getElementById('wcomment'); if ((!b || !b.innerText) && ++tries < 10) setTimeout(go, 400); })(); }
  function move(s, pts, sp, done) {
    if (!s || !s.el) { if (done) done(); return; }
    var i = 0, last = performance.now(), tok = s.nqtok = (s.nqtok | 0) + 1; s.runK = 0;
    (function step() { if (s.nqtok !== tok || !s.el || !s.el.parentNode) return; var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      var p = pts[i]; if (!p) { waddle(s, 0, s.fa); place(s, 0); if (done) done(); return; }
      var dx = p[0] - s.x, dy = p[1] - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt);
      if (d < 1.5) { i++; requestAnimationFrame(step); return; }
      s.x += dx / d * mv; s.y += dy / d * mv; s.fa = Math.atan2(dy, dx); place(s, 0); waddle(s, mv, s.fa); requestAnimationFrame(step); })();
  }
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function yen() { return SAVE.items | 0; }
  function payYen(n) { SAVE.items = Math.max(0, (SAVE.items | 0) - n); try { bumpItems(); } catch (e) {} save(); try { hud(); } catch (e2) {} }
  function spM() { return (typeof SPMAX === 'number' && SPMAX > 0) ? SPMAX : 40; }
  NQ.h = { on: on, E: E, room: room, nailsRun: nailsRun, later: later, talk: talk, npc: npc, move: move, cam: cam };
  /* the art */
  var WD = 'world/';
  function reg(id, k, nm, sheets) { sheets.forEach(function (sh) { IMG[id + '_' + sh] = WD + id + '_' + sh + '.webp'; }); BW_IDS[id] = 1; SHC[id + '_walk'] = 8; C2K[id] = k; NM[id] = nm; if (!PT[id]) PT[id] = 'c2_hustler_fig'; }
  reg('c2_gray', 1.1, 'Gray Coat', ['walk', 'idle', 'map', 'fig']); SHC.c2_gray_idle = 4; SHR.c2_gray_idle = 4; PT.c2_gray = 'c2_gray_fig'; /* his own portrait, not a Hustler's */
  /* ================= v6.5.61 path voice: the Nails chain in Fierce / Strategic / Compassionate (balanced), Ch1 style =================
   * Every scene table is either a plain array or { fierce, strategic, balanced }; scene() resolves it with pathLines().
   * V3(pre, { fierce, strategic, balanced }, post) shares the NPC lines and swaps Ryo/Aoi's. pv(x) resolves a table to an array
   * where a caller concatenates. Pacing marks: {slow} {fast} {brisk} {quiet} {shout} {p} {p=ms}. */
  var PP = ['fierce', 'strategic', 'balanced'];
  function V3(pre, mid, post) { var o = {}; PP.forEach(function (p) { o[p] = (pre || []).concat(mid[p] || [], post || []); }); return o; }
  function pv(x) { try { return typeof pathLines === 'function' ? pathLines(x) : (x.balanced || x); } catch (e) { return x.balanced || []; } }
  var VO = NQ.VO = {};
  /* Kitsune Udon: the shutter goes up */
  VO.udon = V3([['nq_udon', 'They’re gone? Three nights those boys stood on my flower bed.']], {
    fierce: [['ryo', 'They won’t stand anywhere for a while.', { hype: 1 }], ['aoi', 'Kazan. He means they won’t be back on this corner.']],
    strategic: [['aoi', 'They won’t be back. Their crew just lost the corner, and they know it.'], ['ryo', 'Next time they’ll pick a softer flower bed.']],
    balanced: [['ryo', 'Sorry about the flowers.'], ['aoi', 'They won’t be back on this corner. We made sure.']]
  }, [['nq_udon', 'Then the shutter stays up. Kitsune Udon is open.'], ['nq_udon', 'Nails’ kids eat at Nails’ price. Twenty off.']].concat([]));
  VO.udon.fierce = VO.udon.fierce.concat([['ryo', 'Twenty off? Then I’m eating twice.', { hype: 1 }], ['nq_udon', 'You’ll pay twice, then. Machi next door has the bay open again too.']]);
  VO.udon.strategic = VO.udon.strategic.concat([['ryo', 'Twenty off, every night. That’s rent money.'], ['nq_udon', 'It’s noodles, boy. Machi next door has the bay open again too.']]);
  VO.udon.balanced = VO.udon.balanced.concat([['ryo', 'Twenty off… is that a lot?', { hype: 1 }], ['nq_udon', 'It’s noodles. Don’t push it. Machi next door has the bay open again too.']]);
  /* Flip on the phone: Hold the West Street */
  VO.flip = V3([['n13flip', '{quiet}(on the phone){/quiet} Corner’s red. Nails saw.'], ['n13flip', 'Gōda keeps pushing up the west side street. Two waves, then his heavies. Push back.'], ['n13flip', 'I’ll be at the south end when it counts.']], {
    fierce: [['ryo', 'Two waves. Fine. I’ll take the heavies.'], ['aoi', 'We take the north end first. Together.']],
    strategic: [['aoi', 'North end first. Thin them before the heavies come down.'], ['ryo', 'And Flip shows up right when it’s easy. Convenient.']],
    balanced: [['aoi', 'The west side street. North end first.'], ['ryo', 'People live on that street. Let’s keep it standing.']]
  });
  /* the clash at the south end */
  VO.clash = V3([['n13flip', 'Told you. South end, when it counts.'], ['c2_hustler', 'Nails sends schoolkids now?']], {
    fierce: [['ryo', '{shout}Nails sent us.{/shout} We brought friends.', { hype: 1 }], ['aoi', 'Three on three. Nobody runs.']],
    strategic: [['ryo', 'Nails sent us. Count again.'], ['aoi', 'Three on three. Their left man’s already backing up.']],
    balanced: [['ryo', 'Nails sent us. Walk away and nobody gets hurt.'], ['c2_hustler', 'Cute.'], ['aoi', 'Then three on three. Nobody runs.']]
  });
  VO.clashWon = V3([['n13flip', 'West street’s ours. Nails hears it from me tonight.']], {
    fierce: [['ryo', 'That’s it? We just… stand here?']],
    strategic: [['ryo', 'That’s it? No handshake, no list of the next street?']],
    balanced: [['ryo', 'That’s it? We just… stand here?'], ['aoi', 'Look at the windows. Lights are coming back on.']]
  });
  VO.clashDown = V3([['n13flip', 'My two Punks took the other pair. Told you I’d bring two.']], {
    fierce: [['ryo', 'They didn’t even need us.', { hype: 1 }]],
    strategic: [['aoi', 'Two clean takedowns. Not a swing wasted.']],
    balanced: [['aoi', 'Two clean takedowns. Your Punks know their work.']]
  });
  VO.cold = V3([['n13flip', 'Next. Kitsune Hotel, by the station. Gōda’s boys lean on the front door and the guests walk.'], ['n13flip', 'Make the water cold.']], {
    fierce: [['ryo', 'Cold. Got it.', { hype: 1 }]],
    strategic: [['aoi', 'Cold water. Clear the door, and the guests do the rest.']],
    balanced: [['aoi', 'Cold water. Got it.'], ['ryo', 'Guests first. Then the door.']]
  });
  /* the tagger at the west wall gives up the door man */
  VO.paintFin = V3([['c2_hustler', 'Hah… you think the wall matters?'], ['c2_hustler', 'Gōda’s man at the door decides who gets in. Not me. Not you.']], {
    fierce: [['ryo', '{shout}Which door.{/shout}', { hype: 1 }]],
    strategic: [['ryo', 'Which door? You’ve got paint on your sleeve and nowhere to run.']],
    balanced: [['ryo', 'Which door? Easy. Nobody’s hitting you again.']]
  }, [['c2_hustler', 'The bathhouse. By the station. Ask for Kaneda. He’ll ask for your teeth.']]);
  /* Ms. Kanda at the hotel desk */
  VO.clerk = V3([['nq_clerk', 'You’re the two who cleared the door. The guests told me.'], ['nq_clerk', 'Kanda. Front desk, nine years. Gōda’s boys were here every night this month.'], ['aoi', 'Where do they go when they’re not here?'], ['nq_clerk', 'They tag the west wall every night. Right across the plaza. Like they own it.']], {
    fierce: [['ryo', 'Then we take the wall back.', { hype: 1 }]],
    strategic: [['ryo', 'Every night, same wall. Then we know where to wait.']],
    balanced: [['ryo', 'Then we take the wall back. For the guests, too.']]
  }, [['nq_clerk', 'The couch is yours whenever you need it. Lobby’s open to you two.']]);
  /* Kaneda at the door, then Aoi's call (BOND_Q.c2nq_door) */
  VO.door = V3([['c2_doorman', 'Members, family, and people Gōda owes money.{p} You’re none of those.']], {
    fierce: [['ryo', 'We’re the ones scrubbing his tags off the wall.', { hype: 1 }], ['c2_doorman', 'Then you’re the reason I’m working tonight.']],
    strategic: [['ryo', 'Two guards, one door, and you’re the only one who’s been hit before.'], ['c2_doorman', '{slow}Observant.{/slow} Doesn’t open the door.']],
    balanced: [['ryo', 'There are old people sitting on buckets out here. In the cold.'], ['c2_doorman', 'I know. I walk past them every night.']]
  }, [['aoi', 'Kaneda. The door man.'], ['@bond', 'c2nq_door']]);
  VO.doorWon = V3([['c2_doorman', '…Fine. You knocked.'], ['c2_doorman', 'Gōda’ll see you. Bathhouse. All the way to the back.']], {
    /* v6.5.67 (Erik t804u): Aoi no longer says where the seal sits; she has never been inside, Kaneda only said "all the way to the back". */
    fierce: [['ryo', 'He’d better.']],
    strategic: [['aoi', 'Then we go in with our eyes open.'], ['ryo', 'And nobody uses the front of a bathhouse to hide anything.']],
    balanced: [['ryo', 'Get some sleep, Kaneda.'], ['c2_doorman', '…'], ['aoi', 'He asked us in. Let’s go.']]
  });
  /* the wing guards, and Kaneda again upstairs */
  VO.guardU = V3([['c2_hustler', 'Staff only, kids. The old lady stays in the kitchen.']], {
    fierce: [['ryo', '{shout}You locked an old woman in a kitchen?{/shout}', { hype: 1 }]],
    strategic: [['aoi', 'Two of you to guard one grandmother. Who’s she scaring?']],
    balanced: [['aoi', 'You’re keeping an old woman locked in a kitchen?']]
  }, [['c2_hustler', 'Boss says she stays out of the cold. We say she stays out of the way.']]);
  VO.guardK = V3([['c2_doorman', 'You again. Upstairs is the boss’s house.']], {
    fierce: [['ryo', 'We’ve seen the banzuke. Move.', { hype: 1 }]],
    strategic: [['ryo', 'We’ve seen the banzuke. We know whose house it is.']],
    balanced: [['ryo', 'We’ve seen the banzuke. We’re not here to wreck his house.']]
  }, [['c2_doorman', '…Then you know he’s not going to let you through. Neither am I.']]);
  VO.guardKWon = V3([['c2_doorman', '…Boss carried this whole alley on his back once. On TV. You were babies.'], ['c2_doorman', 'He’s not a bad man. He’s a tired one.']], {
    fierce: [['ryo', 'Tired doesn’t get you a pass.'], ['aoi', 'It gets him a conversation. Come on.']],
    strategic: [['aoi', 'Then let’s see him rest.']],
    balanced: [['aoi', 'Then let’s see him rest.'], ['ryo', 'Yeah.']]
  });
  /* Tome-baa in the staff kitchen */
  VO.tome = V3([['nq_tome', 'Oh… you beat them? Good. Sit, sit. I sat that counter for fifty years.'], ['nq_tome', 'You want Dai-chan. Gōda.{p} I wiped his nose when he was this high.'],
    ['nq_tome', 'He went off to Tokyo, to the stable. Came back an ōzeki.{p} On television. {slow}The whole alley cried.{/slow}'], ['nq_tome', 'Then his knee went,{p=500} and his father went,{p=500} {slow}the same winter.{/slow} He came home and picked up the shovel.']], {
    fierce: [['ryo', 'So why lock everyone out? {fast}Why the gangs?{/fast}']],
    strategic: [['ryo', 'A man like that doesn’t lock his own door for nothing. What changed?']],
    balanced: [['ryo', '{slow}Why did he lock everyone out?{/slow}']]
  }, [['nq_tome', 'Ask him. He won’t tell me. He only says, “{quiet}not this winter, Tome.{/quiet}” Every night.'], ['nq_tome', 'He took a paper from a gray guest. He says it keeps the fire. I just see him shovel all night.'], ['nq_tome', 'Here. The stair key. His room is upstairs. Be gentle with his things.']]);
  VO.tome.fierce = VO.tome.fierce.concat([['ryo', 'Gentle. Right.'], ['aoi', 'We will. {p}Both of us.']]);
  VO.tome.strategic = VO.tome.strategic.concat([['aoi', 'We will. And we’ll read everything we touch.']]);
  VO.tome.balanced = VO.tome.balanced.concat([['aoi', 'We will.'], ['ryo', 'Thank you, Tome-baa.']]);
  /* the lore beats (Ryo / Aoi's reactions by path; the narration stays shared) */
  VO.lore = {
    towels: { fierce: [['ryo', 'He locked them out… and he still washes their towels?'], ['aoi', 'Every week. For people he won’t let in.']],
      strategic: [['aoi', 'Dated this week. All of them.'], ['ryo', 'So the lockout isn’t about them. Something else.']],
      balanced: [['ryo', 'He still washes their towels.'], ['aoi', 'Every week. For people he won’t let in.']] },
    loan: { fierce: [['aoi', 'Collection. That’s the Hustlers’ street money.'], ['ryo', '{shout}He sold his basement{/shout} to the gray coats for a boiler.', { hype: 1 }]],
      strategic: [['aoi', 'Repayment by storage and by collection. The crates, and the Hustlers.'], ['ryo', 'A boiler on paper. The gray coats got the better deal.']],
      balanced: [['aoi', 'Collection. That’s the Hustlers’ street money.'], ['ryo', 'He sold the gray coats his basement for a boiler. For the bath.']] },
    banzuke: { fierce: [['ryo', 'Ōzeki. That’s one step under yokozuna.'], ['aoi', 'The bath man was the second-best wrestler in Japan.']],
      strategic: [['ryo', 'Ōzeki. One step under yokozuna.'], ['aoi', 'So he won’t go down easy. Heavy guard, heavy hands.']],
      balanced: [['ryo', 'Ōzeki. That’s one step under yokozuna.'], ['aoi', 'Somebody touches this glass every day.']] },
    mirror: { fierce: [['aoi', 'He still ties his own top-knot. Thirty years after he retired.'], ['ryo', 'He lives up here. Alone.']],
      strategic: [['aoi', 'One cup. One bowl.'], ['ryo', 'Nobody comes up here. So nobody’s seen the city’s letter.']],
      balanced: [['aoi', 'He still ties his own top-knot. Thirty years after he retired.'], ['ryo', 'He lives up here. Alone.']] },
    kesho: { fierce: [['ryo', 'One bad knee and it’s over.'], ['aoi', 'Then he came home to shovel coal.']],
      strategic: [['ryo', 'Brace on the left knee.'], ['aoi', 'Then he plants on the right. Remember that downstairs.']],
      balanced: [['ryo', 'One bad knee and it’s over.'], ['aoi', 'Then he came home to shovel coal.']] },
    altar: { fierce: [['aoi', '{slow}…He didn’t lock the old folks out to hurt them.{/slow}'], ['aoi', 'The boiler could go any night. And the crates came with the money for a new one.'], ['ryo', 'So he shut the door on everybody he was trying to keep warm.'], ['ryo', '{fast}And let the gray coats walk right in.{/fast}'], ['ryo', 'Take the key. We’re going down there.', { hype: 1 }]],
      strategic: [['aoi', 'Condemned by March. The loan was for a new boiler.'], ['ryo', 'And the parts never came. The gray coats want the boiler dead and the basement full.'], ['aoi', '{brisk}Then the seal isn’t what keeps the fire lit.{/brisk}{p} He just thinks it is.'], ['ryo', 'Take the key. We go down and tell him.']],
      balanced: [['aoi', '{slow}…He didn’t lock the old folks out to hurt them.{/slow}'], ['aoi', 'The boiler could go any night. And the crates came with the money for a new one.'], ['ryo', 'So he shut the door on everybody he was trying to keep warm.'], ['aoi', '{quiet}And bathes alone. Keeping the fire.{/quiet}{p} Waiting for parts the gray coats never send.'], ['ryo', 'Take the key. {slow}We’re going down to talk to him.{/slow}', { hype: 1 }]] },
    deck: { fierce: [['ryo', 'They’re still waiting at the door.'], ['aoi', 'Then we open it for them.']],
      strategic: [['ryo', 'They’re still waiting at the door.'], ['aoi', 'And the chute goes straight to the boiler. He won’t expect us from above.']],
      balanced: [['ryo', 'They’re still waiting at the door.'], ['aoi', 'Then we open it for them.']] }
  };
  /* Gōda in the boiler room: before the fight */
  VO.goda = V3([['mb2_sento', '{slow}Coal chute.{/slow}{p} Nobody’s come down that since my father.']], {
    fierce: [['ryo', 'We saw the banzuke. The apron. The letters on the altar.'], ['mb2_sento', 'Then you read my mail. Kids today.'], ['ryo', '{fast}You took gray-coat money and locked the whole alley out.{/fast}'], ['mb2_sento', 'Parts never come. The crates do. The Hustlers collect.{p} Every winter, “next winter.”'], ['ryo', 'Tome-baa says the miso’s gone cold too.']],
    strategic: [['aoi', 'Condemned by March. The loan was for a new boiler. The parts never came.'], ['mb2_sento', 'Then you read my mail. Kids today.'], ['ryo', 'The gray coats don’t want your fire lit. They want your basement.'], ['mb2_sento', 'Parts never come. The crates do. The Hustlers collect.{p} Every winter, “next winter.”']],
    balanced: [['ryo', 'We saw the banzuke. The apron. The letters on the altar.'], ['mb2_sento', 'Then you read my mail. Kids today.'], ['aoi', 'You locked them out because the boiler could blow. And you took the gray coats’ money for a new one.'], ['mb2_sento', 'Parts never come. The crates do. The Hustlers collect.{p} Every winter, “next winter.”'], ['ryo', '{slow}Tome-baa says the miso’s gone cold too.{/slow}']]
  }, [['mb2_sento', '…{p=500}{slow}The seal keeps the fire lit, boy.{/slow}{p=600} Break it and this alley has no bath at all.', { cam: 'bars+push', z: 1.6, ms: 2400 }], ['mb2_sento', 'An ōzeki doesn’t step out of the ring.{p} {slow}Come.{/slow}', { cam: 'hold' }]]);
  /* Gōda on the clay: after the fight (concatenated with the Tetsu reveal) */
  VO.godaOut = V3([['mb2_sento', '…{p=600}{slow}Thirty years since anyone put me on the clay.{/slow}', { cam: 'bars+pull', z: 1.35, ms: 3600 }], ['mb2_sento', 'Go on. Open it. Let the old folks in.{p} I’ll keep the fire the honest way.']], {
    fierce: [['ryo', 'Hot bath’s on the alley tonight. {shout}Not on the gray coats.{/shout}', { hype: 1 }]],
    strategic: [['aoi', 'Then the gray coats lose their basement.'], ['ryo', 'And a city inspector gets a call about a boiler with no parts.']],
    balanced: [['ryo', '{slow}You kept it lit for thirty years.{/slow} Let them help keep it lit now.'], ['mb2_sento', '…{p}Hnh.']]
  });
  VO.tetsu = V3([['mb2_sento', 'Hnh… kids.{p} Nails is hiding behind kids.'], ['mb2_sento', 'You want the man who moves my goods?'], ['mb2_sento', '{slow}Tetsu.{/slow}{p} Back room of Club Kitsune.']], {
    fierce: [['aoi', 'Club Kitsune. The door that wouldn’t let us in.'], ['ryo', '{shout}It will now.{/shout}', { hype: 1 }]],
    strategic: [['aoi', 'Club Kitsune. The door that wouldn’t let us in.'], ['ryo', 'It will. Tetsu just lost his warehouse.']],
    balanced: [['aoi', 'Club Kitsune. The door that wouldn’t let us in.'], ['ryo', 'It will now.', { hype: 1 }]]
  });
  /* the big sting: the station quarter and Kissa Gekko turn red */
  VO.bigSting = V3([['aoi', 'The whole station quarter. And Gekko’s block.']], {
    fierce: [['ryo', 'Nails’ red, all the way to the Kissa.', { hype: 1 }], ['aoi', 'Don’t let it go to your head. Gekko will want to talk.']],
    strategic: [['ryo', 'Nails’ red, all the way to the Kissa.'], ['aoi', 'Which makes us the next target. Gekko will want to talk. And the bathhouse counter’s open.']],
    balanced: [['ryo', 'Nails’ red, all the way to the Kissa.'], ['aoi', 'Gekko will want to talk. And the bath’s open. Tonight the old folks get in.']]
  });
  /* Kaneda's door: a real call (force / angle / talk). Every answer still ends in the fight; the grade and the banter follow the
   * locked path (matrix: locked path -> answer). */
  try { if (typeof BOND_Q === 'object' && typeof BOND_TXT === 'object') {
    BOND_Q.c2nq_door = { q: '<b>Aoi asks</b><p>Kaneda and two Hustlers on the bathhouse door. How do we get past?</p>', o: { fierce: ['Straight through him', 'Fierce'], strategic: ['Hit the guards first, leave him alone', 'Strategic'], balanced: ['Ask him to stand aside', 'Compassionate'] } };
    if (typeof BOND_MID === 'object') BOND_MID.c2nq_door = 'strategic';
    BOND_TXT.c2nq_door = { _mx: 1,
      fierce: {
        fierce: [['{LEAD}', '{shout}Move.{/shout}', { hype: 1 }], ['c2_doorman', 'Make me.'], ['{PARTNER}', 'He asked for it.']],
        strategic: [['{LEAD}', 'Your two first. Then you.'], ['c2_doorman', '{slow}You counted.{/slow} Good. Count your teeth after.'], ['{PARTNER}', 'Huh. You thought about it.']],
        balanced: [['{LEAD}', 'Stand aside, Kaneda. {p}Please.'], ['c2_doorman', '…{p}Can’t. Not tonight.'], ['{PARTNER}', '{quiet}You did ask.{/quiet}']] },
      strategic: {
        fierce: [['{LEAD}', 'Forget the angles. {fast}Through him.{/fast}', { hype: 1 }], ['c2_doorman', 'Plenty of kids tried that.'], ['{PARTNER}', 'Fine. I’ll cover the left.']],
        strategic: [['{LEAD}', 'Left Hustler drops his guard when he talks. Him first.'], ['c2_doorman', 'Observant. Doesn’t open the door.'], ['{PARTNER}', '{brisk}Left one. On three.{/brisk}']],
        balanced: [['{LEAD}', 'We don’t want you, Kaneda. Just the door.'], ['c2_doorman', 'The door is me.'], ['{PARTNER}', 'Then he chose. Watch his right hand.']] },
      balanced: {
        fierce: [['{LEAD}', '{shout}Out of the way!{/shout}', { hype: 1 }], ['c2_doorman', 'There it is.'], ['{PARTNER}', 'Easy. {p}They’re only doing a job.']],
        strategic: [['{LEAD}', 'The guards first. Nobody needs to hurt you.'], ['c2_doorman', 'Kind. Doesn’t open the door.'], ['{PARTNER}', 'Then we keep it quick.']],
        balanced: [['{LEAD}', '{slow}Let the old folks in, Kaneda.{/slow}{p} That’s all.'], ['c2_doorman', '{quiet}…I want to.{/quiet}{p=500} Gōda pays me not to.'], ['{PARTNER}', 'Then we’ll talk to Gōda. After this.']] } };
  } } catch (eB) {}
  /* ================= the street layout (planned four-corner layout, user-approved) =================
   * bathhouse door: Fox Mart slot by the station (330,880). Herbalist: the old Kitsune-no-Yu building (380,2640).
   * Fox Mart: the old Kampo building (4470), no interior. Facades are painted in-engine once into small canvases. */
  var DOOR_SENTO = { r: [282, 776, 378, 852], at: [330, 884], to: 'sento' }, DOOR_CLI = { r: [330, 2520, 430, 2600], at: [380, 2640], to: 'clinic' };
  function layoutMove() {
    C2W.doors.sento = DOOR_SENTO; C2W.doors.clinic = DOOR_CLI;
    (INT.c2_town.spots || []).forEach(function (s) { if (s.id === 'lm_sento') { s.r = DOOR_SENTO.r; s.at = DOOR_SENTO.at; } if (s.id === 'c2cli') { s.r = DOOR_CLI.r; s.at = DOOR_CLI.at; } });
    (C2W.bld || []).forEach(function (b) { if (b.id === 'nw') { b.n = 'KITSUNE-NO-YU'; b.door = [330, 92]; } if (b.id === 'yakitori') b.n = 'TSUKIKAGE KAMPO'; if (b.id === 'clinic') { b.n = 'FOX MART'; b.door = null; } });
    try { if (C2LM.sento) C2LM.sento.note = 'The station\u2019s old sent\u014d, Kitsune-no-Yu. G\u014dda\u2019s house. The boiler-room door wears the seal.'; } catch (e) {}
    try { if (typeof C2LMZ !== 'undefined') C2LMZ.sento = 'Station plaza (west)'; } catch (e) {}
    /* the plaza tree in front of the bathhouse door steps aside (art + its trunk block) */
    try { (C2W.props.place || []).forEach(function (q) { if (q[0] === 'tree' && q[1] === 300 && q[2] === 1000) q[0] = 'nq_gone'; });
      (C2W.pblocks || []).forEach(function (b) { if (b[0] === 286 && b[1] === 984) { b[0] = b[2] = -10; b[1] = b[3] = -10; } }); } catch (e) {}
    delete INT.c2_town.G;
  }
  layoutMove();
  /* the in-engine facades */
  var INK = '#2a211c', JPF = "'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans CJK JP','Noto Serif CJK JP','Yu Gothic',sans-serif";
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function box(g, x, y, w, h, f, r, lw, s) { rr(g, x, y, w, h, r || 3); g.fillStyle = f; g.fill(); g.lineWidth = lw || 3; g.strokeStyle = s || INK; g.stroke(); }
  function tx(g, t, x, y, px, c, wt, al, font) { g.font = (wt || 800) + ' ' + px + 'px ' + (font || "system-ui,-apple-system,'Segoe UI',sans-serif"); g.fillStyle = c; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  function jp(g, t, x, y, px, c) { g.font = '900 ' + px + 'px ' + JPF; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  NQ.paint = { cv: cv, rr: rr, box: box, tx: tx, jp: jp, INK: INK, JPF: JPF };
  var FAC = {};
  function facSento() {
    var W0 = 368, H0 = 156, c = cv(W0, H0), g = c.getContext('2d');
    /* dark timber frame over the old shop band, white plaster, a tiled eave */
    g.fillStyle = '#3b2a22'; g.fillRect(0, 0, W0, H0);
    g.fillStyle = '#2b3240'; g.fillRect(0, 0, W0, 16); for (var i = 0; i < W0; i += 16) { g.fillStyle = i % 32 ? '#39445a' : '#323b4f'; g.beginPath(); g.arc(i + 8, 16, 8, Math.PI, 0); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 17); g.lineTo(W0, 17); g.stroke();
    box(g, 44, 22, 280, 34, '#e9dfc8', 3); jp(g, '\u72d0\u306e\u6e6f', 100, 39, 20, '#7b2a22'); tx(g, 'KITSUNE-NO-YU', 222, 40, 15, '#2a211c', 900);
    /* side walls: plaster panels with lattice */
    [[8, 62, 120], [240, 62, 120]].forEach(function (p) { box(g, p[0], p[1], p[2], 86, '#efe6d2', 2); g.strokeStyle = 'rgba(60,40,30,.55)'; g.lineWidth = 2; for (var x = p[0] + 10; x < p[0] + p[2] - 4; x += 12) { g.beginPath(); g.moveTo(x, p[1] + 6); g.lineTo(x, p[1] + 80); g.stroke(); } g.beginPath(); g.moveTo(p[0] + 4, p[1] + 43); g.lineTo(p[0] + p[2] - 4, p[1] + 43); g.stroke(); });
    /* the door + the noren (indigo, white yu, split in three) */
    g.fillStyle = '#1a1512'; g.fillRect(134, 62, 100, 94); g.fillStyle = 'rgba(255,214,150,.22)'; g.fillRect(140, 100, 88, 56);
    for (var k = 0; k < 3; k++) { var nx = 136 + k * 32.5; g.fillStyle = '#25407a'; g.beginPath(); g.moveTo(nx, 60); g.lineTo(nx + 30, 60); g.lineTo(nx + 30, 112); g.quadraticCurveTo(nx + 15, 117, nx, 112); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#1d2f5c'; g.fillRect(134, 58, 100, 6); jp(g, '\u3086', 184, 88, 34, '#f4efe2');
    /* a little steam over the eave */
    g.strokeStyle = 'rgba(235,235,240,.35)'; g.lineWidth = 4; g.lineCap = 'round'; [[330, 12], [350, 6]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1] + 10); g.bezierCurveTo(p[0] - 8, p[1], p[0] + 8, p[1] - 6, p[0], p[1] - 14); g.stroke(); });
    return c;
  }
  function facKampo() {
    var c = cv(152, 66), g = c.getContext('2d');
    /* opaque board over the baked YU plaque (world ~320-439, 2469-2527) */
    box(g, 2, 2, 148, 62, '#2a211c', 4);
    box(g, 8, 8, 136, 50, '#2f5a3a', 3, 2, '#1a3022');
    jp(g, '\u6f22\u65b9', 48, 33, 22, '#f2ead6');
    tx(g, 'KAMPO', 112, 34, 16, '#f2ead6', 900);
    return c;
  }
  function facKampoNoren() {
    var c = cv(108, 96), g = c.getContext('2d');
    /* Shōwa noren: forest-green panels, 薬 in the middle, wooden rod */
    g.fillStyle = '#3b2a22'; g.fillRect(2, 2, 104, 8);
    g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(2, 2, 104, 8);
    for (var k = 0; k < 3; k++) {
      var nx = 4 + k * 34;
      g.fillStyle = '#254637';
      g.beginPath();
      g.moveTo(nx, 10); g.lineTo(nx + 32, 10); g.lineTo(nx + 32, 84);
      g.quadraticCurveTo(nx + 16, 90, nx, 84); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    }
    jp(g, '\u85ac', 54, 48, 28, '#f4efe2');
    return c;
  }
  function facKampoV() {
    var c = cv(50, 220), g = c.getContext('2d');
    /* hanging 薬 kanban, same green/cream as the 漢方 KAMPO board */
    box(g, 3, 3, 44, 214, '#2a211c', 4);
    box(g, 9, 12, 32, 196, '#2f5a3a', 3, 2, '#1a3022');
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(12, 16, 5, 188);
    jp(g, '\u85ac', 25, 110, 30, '#f2ead6');
    return c;
  }
  function facMart() { var c = cv(128, 32), g = c.getContext('2d'); box(g, 2, 2, 124, 28, '#1f7a3a', 3); tx(g, 'FOX MART', 64, 17, 15, '#eaf6e4', 900); return c; }
  function propEl(c, x, y, z, id) { c.className = 'nqprop'; if (id) c.id = id; c.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + c.width + 'px;height:' + c.height + 'px;z-index:' + (100 + z) + ';pointer-events:none'; layer.appendChild(c); W.ints.push({ el: c }); return c; }
  function facades() {
    if (!on() || !inTown()) return;
    if (!FAC.sento) { FAC.sento = facSento(); FAC.kampo = facKampo(); FAC.kampoNoren = facKampoNoren(); FAC.kampoV = facKampoV(); FAC.mart = facMart(); }
    /* canvases are reused (moved back into the layer on each town pop): no repaint */
    propEl(FAC.sento, 146, 696, 700, 'fac_sento'); propEl(FAC.kampo, 308, 2466, 2530, 'fac_kampo'); propEl(FAC.kampoNoren, 326, 2524, 2534, 'fac_kampo_noren'); propEl(FAC.kampoV, 544, 2248, 2480, 'fac_kampo_v'); propEl(FAC.mart, 4406, 2492, 2530);
  }
  /* v6568-kampogoons: Yu leftovers leave the herbalist (YU neon goes to the station bathhouse); Kampo hangs its own 薬 noren + kanban. Fox Mart keeps its painted sign + awning */
  function facMartV() { var c = cv(56, 236), g = c.getContext('2d');
    box(g, 6, 4, 44, 228, '#16231c', 4); box(g, 11, 10, 34, 216, '#1f7a3a', 3);
    g.fillStyle = 'rgba(234,246,228,.18)'; g.fillRect(14, 13, 6, 210);
    'FOXMART'.split('').forEach(function (ch, i) { tx(g, ch, 28, 30 + i * 29 + (i > 2 ? 6 : 0), 22, '#eaf6e4', 900); });
    return c; }
  function facAwn() { var c = cv(136, 40), g = c.getContext('2d');
    for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#eef2ea' : '#1f7a3a'; g.beginPath(); g.moveTo(4 + i * 16, 4); g.lineTo(20 + i * 16, 4); g.lineTo(20 + i * 16, 30); g.quadraticCurveTo(12 + i * 16, 38, 4 + i * 16, 30); g.closePath(); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(4, 3, 128, 3); g.lineWidth = 2; for (var j = 0; j <= 8; j++) { g.beginPath(); g.moveTo(4 + j * 16, 4); g.lineTo(4 + j * 16, 30); g.stroke(); }
    return c; }
  function propAt(key) { return layer.querySelector('i.c2prop[data-p="' + key + '"]'); }
  function propMove(key, x, y) { var e = propAt(key), A = C2W.props && C2W.props.atlas[key]; if (!e || !A) return; e.style.left = (x - A[4]) + 'px'; e.style.top = (y - A[5]) + 'px'; e.style.zIndex = 100 + Math.round(y);
    (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = x - A[4]; p.y = y - A[5]; p.off = undefined; } }); }
  function propHideNear(key, x, y, r) {
    var A = C2W.props && C2W.props.atlas[key], list = layer.querySelectorAll('i.c2prop[data-p="' + key + '"]');
    if (!A) return;
    for (var i = 0; i < list.length; i++) {
      var e = list[i], ex = parseFloat(e.style.left) + A[4], ey = parseFloat(e.style.top) + A[5];
      if (Math.abs(ex - x) < r && Math.abs(ey - y) < r) {
        e.style.left = (-4000 - A[4]) + 'px'; e.style.top = (-4000 - A[5]) + 'px';
        (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = -4000 - A[4]; p.y = -4000 - A[5]; p.off = undefined; } });
      }
    }
  }
  function propSwap() {
    /* every copy at the old herbalist Yu slots (c2Pop can leave two DOM nodes); leave the station YU neon at 524,700 alone. Same idea as v6567-rc 047717c FFF_V67.propHide. */
    propHideNear('noren_4', 380, 2526, 80);
    propHideNear('noren_5', 380, 2526, 80); propHideNear('vsign_8', 564, 2468, 80); propHideNear('vsign_7', 564, 2468, 80);
    propHideNear('steam', 210, 2374, 80);
    if (!FAC.martV) { FAC.martV = facMartV(); FAC.awn = facAwn(); }
    propEl(FAC.martV, 4628, 2232, 2468); propEl(FAC.awn, 4402, 2448, 2526);
  }
  function facades2() { facades(); if (on() && inTown()) propSwap(); }
  NQ.facades = facades2;
  /* ================= Lantern Alley (Ban's lantern post, the one way east). Gray-coat men stand beside Kagerō in the rooftop shrine. ================= */
  var INF = [4850, 2690], POLE = (typeof V640_POLE !== 'undefined' && V640_POLE) || [3300, 2668];
  /* placeholder: the two gray coats flank Kagerō in the Central Tower rooftop shrine. The informant stays in Lantern Alley. Interior path + Ban comes later. */
  var KR = (C2LM.roof && C2LM.roof.bat) || [640, 380];
  var GRAYS = [[KR[0] - 90, KR[1] + 40, Math.PI / 2], [KR[0] + 90, KR[1] + 40, Math.PI / 2]];
  var LN = { grays: [] };
  function infHere() { var e = E(); return !e.ch2done; }
  function lanternPost() { /* a wooden post with a red paper lantern, Ban leans on it */
    var c = cv(46, 150), g = c.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(23, 144, 16, 5, 0, 0, 7); g.fill();
    box(g, 19, 30, 8, 116, '#5a3a26', 2, 2.5); g.fillStyle = '#7a5236'; g.fillRect(21, 32, 2, 110);
    box(g, 9, 24, 28, 8, '#3b2a22', 2, 2.5);
    var gr = g.createRadialGradient(23, 56, 2, 23, 56, 22); gr.addColorStop(0, '#ffd69a'); gr.addColorStop(1, '#d2382c'); g.fillStyle = gr;
    g.beginPath(); g.ellipse(23, 56, 15, 20, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = 'rgba(80,20,15,.55)'; g.lineWidth = 1.5; for (var y = 42; y <= 70; y += 7) { g.beginPath(); g.ellipse(23, y, 14 - Math.abs(y - 56) * 0.35, 2, 0, 0, Math.PI); g.stroke(); }
    box(g, 15, 34, 16, 5, '#2a211c', 1, 1); box(g, 15, 74, 16, 5, '#2a211c', 1, 1);
    jp(g, '\u706b', 23, 57, 13, '#5a1410');
    return c;
  }
  var POST = null;
  function laneProps() {
    if (!on() || !inTown()) return;
    if (!POST) POST = lanternPost();
    propEl(POST, POLE[0] + 14, POLE[1] - 108, POLE[1] + 18);
    /* the glow pool under it (static) */
  }
  function grayProps() {
    LN.grays = [];
    if (!on() || room() !== 'roof' || !infHere() || !IMG.c2_gray_map) return;
    GRAYS.forEach(function (p, i) { var s = npc('c2_gray', p[0], p[1], p[2]); s.el.dataset.npc = 'c2_gray'; s.nqGray = i; LN.grays.push(s); });
  }
  var GRAY_SAY = [
    [['c2_gray', '{quiet}Keep walking.{/quiet}']],
    [['c2_gray', '\u2026'], ['aoi', '{quiet}Same coat as the man Genji talked about.{/quiet}'], ['ryo', '{quiet}Then why\u2019s he standing right next to him?{/quiet}']]
  ];
  /* the one way east: before Ban's third knockout, the lane past the Lucky 7 crossing turns you back */
  var CROSS = [3470, 2610, 3730, 2780];
  function laneGate() {
    var r = W.ryo; if (!r || !inTown() || busy()) return;
    var sL = (typeof v640ScoutLive === 'function') && v640ScoutLive(); if (!sL) { LN.last = null; return; }
    if (!inR(CROSS, r.x, r.y)) { if (r.x < CROSS[0] || r.y < CROSS[1] || r.y >= CROSS[3]) LN.last = [r.x, r.y]; return; }
    var now = performance.now(), b = LN.last || [CROSS[0] - 8, 2700]; r.x = b[0]; r.y = b[1]; W.path = []; r.v = 0; try { place(r, 0); camera(true); } catch (e) {}
    if (!LN.t || now - LN.t > 6000) { LN.t = now; say([['aoi', 'Ban\u2019s watching this lane. We go through him, not around.']]); }
  }
  NQ.laneProps = laneProps;
  /* ================= quests: the journal, the pins, the stages ================= */
  var H = 'c2_hustler', P = 'c2_punk';
  var Q = {
    west: { id: 'cq2_nq_west', n: 'Hold the West Street', giver: 'Flip, for Nails', quote: 'G\u014dda keeps pushing up the west side street. Push back.', loc: 'Kitsune-Ch\u016b\u014d \u00b7 the west side street' },
    cold: { id: 'cq2_nq_cold', n: 'Cold Water', giver: 'Flip, for Nails', quote: 'G\u014dda\u2019s boys are leaning on the Kitsune Hotel door. Guests are walking.', loc: 'Kitsune Hotel \u00b7 the front door' },
    paint: { id: 'cq2_nq_paint', n: 'Wet Paint', giver: 'Ms. Kanda, Kitsune Hotel', quote: 'They tag the west wall every night.', loc: 'Station plaza \u00b7 the west wall' },
    door: { id: 'cq2_nq_door', n: 'The Door Man', giver: 'a Hustler with a spray can', quote: 'G\u014dda\u2019s man at the door decides who gets in.', loc: 'Kitsune-no-Yu \u00b7 the door' },
    seal: { id: 'cq2_nq_seal', n: 'G\u014dda\u2019s Seal', giver: 'Kaneda, G\u014dda\u2019s door man', quote: 'G\u014dda\u2019ll see you. Bathhouse.', loc: 'Kitsune-no-Yu \u00b7 the boiler room' }
  };
  var QORD = ['west', 'cold', 'paint', 'door', 'seal'], QID = {}, MINE = [];
  QORD.forEach(function (k) { QID[Q[k].id] = k; MINE.push(Q[k].id); if (typeof C2Q !== 'undefined') C2Q[Q[k].id] = { n: Q[k].n, steps: [Q[k].quote] }; if (typeof C2QLOC !== 'undefined') C2QLOC[Q[k].id] = ['town', Q[k].loc]; });
  var QLOCK = (typeof CQ !== 'undefined' && CQ.locks) || 'cq2_locks';
  function NS() { var e = E(); if (!e.nq || typeof e.nq !== 'object') e.nq = {}; return e.nq; }
  function stg(k) { return NS()[k] || ''; }
  function setStg(k, v) { NS()[k] = v; sv(); ev('world:nq:st:' + k + ':' + v); }
  function qOpen(k) { var id = Q[k].id, s = S(); if (s.q[id] == null) s.q[id] = 0; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id] | 0; s.qa = id; SAVE.qa = id; SAVE.qTrack = ''; SAVE.qTrackPick = 0; sv(); ev('world:nq:quest:open:' + id); }
  function qStep(k, n) { var id = Q[k].id, s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = Math.max(s.q[id] | 0, n); SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = s.q[id]; sv(); }
  function qClose(k, next) { var id = Q[k].id, s = S(); if (s.q[id] == null || s.q[id] === 9) return; s.q[id] = 9; SAVE.qs = SAVE.qs || {}; SAVE.qs[id] = 9;
    SAVE.journalLog = SAVE.journalLog || []; if (SAVE.journalLog.indexOf(Q[k].n) < 0) SAVE.journalLog.push(Q[k].n);
    if (s.qa === id) { s.qa = next ? Q[next].id : (s.q[QLOCK] != null && s.q[QLOCK] !== 9 ? QLOCK : ''); SAVE.qa = s.qa; } sv(); ev('world:nq:quest:done:' + id); if (typeof window.c2QuestYen === 'function') window.c2QuestYen(id, Q[k].n); }
  function qOn(k) { var q = S().q[Q[k].id]; return q != null && q !== 9; }
  function qDone(k) { return S().q[Q[k].id] === 9; }
  NQ.Q = Q; NQ.stg = stg; NQ.setStg = setStg; NQ.qOpen = qOpen; NQ.qClose = qClose;
  /* places (game coords) */
  var X2C = [1790, 2165], HOTEL = [[1690, 930], [1890, 930], [2090, 930]] /* v6.5.67 (Erik t781u): 200 px apart (was 140) so one fight does not put the next guard in earshot */, WALL = [[205, 1040], [205, 1200], [205, 1360]], UDON = [950, 3340], MOTORS = [420, 3340];
  var HOTEL_DOOR = { r: [1840, 776, 1940, 852], at: [1890, 884] }, UDON_DOOR = { r: [900, 3226, 1000, 3300], at: [950, 3330] } /* v6.5.66 (t612u): under the blue UDON noren; the bench that sat on the door step moved east */, MOTORS_DOOR = { r: [370, 3226, 470, 3300], at: [420, 3336] };
  NQ.P = { X2C: X2C, HOTEL: HOTEL, WALL: WALL, UDON: UDON, MOTORS: MOTORS };
  /* v6.5.66 (t612u): the street bench sat right on Kitsune Udon's door step (art + its block), so the door could only be reached from its
   * right edge. It moves east, between the door and the right lantern; the door front is clear sidewalk. */
  try { (C2W.props.place || []).forEach(function (q) { if (q[0] === 'bench' && q[1] === 900 && q[2] === 3330) q[1] = 1090; });
    (C2W.pblocks || []).forEach(function (b) { if (b[0] === 844 && b[1] === 3302 && b[2] === 956) { b[0] = 1034; b[2] = 1146; } }); delete INT.c2_town.G; } catch (eB) {}
  function rich(k) {
    var s = stg(k), done = qDone(k), out = [];
    if (k === 'west') { var w = { w1: 0, w2: 1, clash: 2, done: 3 }[s] | 0; if (done) w = 3;
      out.push({ lab: 'Break the first Hustler push', state: w > 0 ? 'ok' : 'cur', sec: 'The west side street', hint: 'Walk up behind them. The first turn is yours.' });
      out.push({ lab: 'Break the second push', state: w > 1 ? 'ok' : w === 1 ? 'cur' : 'pend' });
      out.push({ lab: 'Clash with Flip\u2019s crew at your back', state: w > 2 ? 'ok' : w === 2 ? 'cur' : 'pend', hint: w === 2 ? 'South end of the street. Flip brings two.' : '' }); }
    if (k === 'cold') { var n = done ? 3 : (s | 0);
      out.push({ lab: 'Break the shakedowns at the hotel door (' + Math.min(3, n) + '/3)', state: n >= 3 ? 'ok' : 'cur', sec: 'Kitsune Hotel', hint: 'Three pairs, three guests.' });
      out.push({ lab: 'Hear out the front desk', state: done ? 'ok' : n >= 3 ? 'cur' : 'pend' }); }
    if (k === 'paint') { var m = done ? 3 : (s | 0);
      out.push({ lab: 'Catch the tag crews at the west wall (' + Math.min(3, m) + '/3)', state: m >= 3 ? 'ok' : 'cur', sec: 'Station plaza', hint: 'They face the wall while they spray.' }); }
    if (k === 'door') out.push({ lab: 'Get past G\u014dda\u2019s door man', state: done ? 'ok' : 'cur', sec: 'Kitsune-no-Yu', hint: 'The bathhouse by the station. Two guards with him.' });
    if (k === 'seal') { var t = s;
      out.push({ lab: 'Walk the bathhouse', state: t === 'boss' || t === 'done' || done ? 'ok' : 'cur', sec: 'Kitsune-no-Yu', hint: 'G\u014dda waits at the back. Look around on the way.' });
      out.push({ lab: 'Beat G\u014dda', state: done || t === 'done' ? 'ok' : t === 'boss' ? 'cur' : 'pend' });
      out.push({ lab: 'Pry the seal off the boiler-room door', state: done ? 'ok' : 'pend' }); }
    return out;
  }
  function detail(id, o) { var k = QID[id], q = S().q[id]; o = o || {}; o.id = id; o.kind = 'main'; o.n = Q[k].n; o.giver = Q[k].giver; o.quote = Q[k].quote;
    o.rich = rich(k); o.steps = o.rich.map(function (x) { return [x.lab, x.state === 'ok']; }); o.status = q === 9 ? 'done' : q != null ? 'on' : 'lock'; o.prog = o.quote; o.canTrack = q != null && q !== 9; o.loc = Q[k].loc; return o; }
  function stepsHtml(steps) { var h = '<ul class="chk">', last = ''; steps.forEach(function (x) { if (x.sec && x.sec !== last) { h += '</ul><p class="jsec">' + esc(x.sec) + '</p><ul class="chk">'; last = x.sec; }
      var cls = x.state === 'ok' ? 'ok' : x.state === 'cur' ? 'cur now' : 'now'; h += '<li class="' + cls + '">' + esc(x.lab) + '</li>'; if (x.hint && x.state !== 'ok') h += '</ul><p class="jhint">' + esc(x.hint) + '</p><ul class="chk">'; });
    return (h + '</ul>').replace(/<ul class="chk"><\/ul>/g, ''); }
  function cardHtml(id, cls) { var o = detail(id), s = S(), q = s.q[id], done = q === 9, mine = s.qa === id;
    var h = '<div class="badges"><span class="badge">Main</span>' + (done ? '<span class="badge turn">Completed</span>' : '<span class="badge turn">In progress</span>') + (mine ? '<span class="badge track">Tracked</span>' : '') + '</div><h2>' + esc(o.n) + '</h2><p class="jquote">\u201c' + esc(o.quote) + '\u201d</p>' + stepsHtml(o.rich);
    if (!done) { if (!mine) h += '<button type="button" class="ph-cta" data-a="track" data-q="' + id + '">Track</button>'; h += '<button type="button" class="ph-cta" data-a="showmap" data-q="' + id + '">Show on map</button>'; }
    return '<article class="jcard' + (cls || '') + '" data-q="' + id + '">' + h + '</article>'; }
  if (typeof c2QDetail === 'function') { var qd0 = c2QDetail; c2QDetail = function (id, o) { if (MINE.indexOf(id) >= 0) return detail(id, o); return qd0.apply(this, arguments); }; }
  if (typeof v640Rows === 'function') { var rows0 = v640Rows; v640Rows = function (done) { var rows = rows0.apply(this, arguments) || [], s = S(); try { if (on()) MINE.forEach(function (id) { var q = s.q[id]; if (q == null || rows.some(function (r) { return r.id === id; })) return; if (done ? q === 9 : q !== 9) rows.unshift({ id: id, kind: 'main', n: Q[QID[id]].n }); }); } catch (e) {} return rows; }; }
  if (typeof mainQuestRows === 'function') { var mq0 = mainQuestRows; mainQuestRows = function (mode) { var rows = mq0.apply(this, arguments) || [], s = S(); try { if (on() && mode !== 'done') MINE.forEach(function (id) { var q = s.q[id]; if (q != null && q !== 9 && !rows.some(function (r) { return r.id === id; })) rows.unshift({ id: id, kind: 'main', n: Q[QID[id]].n, st: 'on' }); }); } catch (e) {} return rows; }; }
  if (typeof v640From === 'function') { var from0 = v640From; v640From = function (id) { if (MINE.indexOf(id) >= 0) return Q[QID[id]].giver; return from0.apply(this, arguments); }; }
  if (typeof phJournal === 'function') { var ph0 = phJournal; phJournal = function () { var h = ph0.apply(this, arguments); try { if (!on()) return h;
      h = h.replace(/<article class="jcard([^"]*)"[^>]*>[\s\S]*?<\/article>/g, function (m, cls) { var idm = /data-q="([^"]+)"/.exec(m), id = idm ? idm[1] : ''; if (!id) MINE.forEach(function (q) { if (m.indexOf('<h2>' + Q[QID[q]].n + '</h2>') >= 0) id = q; }); if (MINE.indexOf(id) < 0) return m; return cardHtml(id, cls); });
    } catch (e) { ev('world:nq:err:ph:' + (e && e.message)); } return h; }; }
  if (typeof questDetailHtml === 'function') { var qdh0 = questDetailHtml; questDetailHtml = function (id) { if (!on() || MINE.indexOf(id) < 0) return qdh0.apply(this, arguments); var o = detail(id), Sst = (typeof JST !== 'undefined' && JST[o.status]) || ['', ''];
      return '<div class="jdet main" data-q="' + id + '"><div class="jdh"><button class="jback" data-a="jqback" aria-label="Back to quests">\u2039 Back</button><span class="jbadge story">Main Quest</span><i class="jst ' + Sst[1] + '">' + Sst[0] + '</i></div><h3>' + esc(o.n) + '</h3><p class="jquote">\u201c' + esc(o.quote) + '\u201d</p><dl class="jdl"><dt>Quest giver</dt><dd class="jd-giver">' + esc(o.giver) + '</dd><dt>Progress</dt><dd class="jd-prog">' + esc(o.prog) + '</dd></dl>' + stepsHtml(o.rich) + '</div>'; }; }
  function tgt() {
    var s = S(), id = s.qa, k = QID[id]; if (on() && !k && st13() === 'done' && !NS().udon && nailsRun()) return { qid: id || 'nq_udon', kind: 'main', lab: 'Kitsune Udon', x: 950, y: 3290, dg: 'c2', c2: 'town', rooms: [], loc: 'Kitsune Udon corner', n: 'Lookout Corner' }; if (!k || !on()) return null; var t = stg(k), p = null, lab = '';
    if (k === 'west') { p = t === 'clash' ? [1790, 2550] : t === 'w2' ? [1790, 2300] : [1790, 2060]; lab = 'West side street'; }
    if (k === 'cold') { var n = t | 0; p = n >= 3 ? HOTEL_DOOR.at : HOTEL[Math.min(2, n)]; lab = n >= 3 ? 'Kitsune Hotel' : 'Hotel door'; }
    if (k === 'paint') { p = WALL[Math.min(2, t | 0)]; lab = 'West wall'; }
    if (k === 'door') { p = DOOR_SENTO.at; lab = 'Kitsune-no-Yu'; }
    if (k === 'seal') { if (room() === 'sento') return { qid: id, kind: 'main', lab: 'G\u014dda', x: C2LM.sento.bat[0], y: C2LM.sento.bat[1] - 70, dg: 'c2', c2: 'sento', rooms: ['sento'], loc: Q[k].loc, n: Q[k].n }; p = DOOR_SENTO.at; lab = 'Kitsune-no-Yu'; }
    return p ? { qid: id, kind: 'main', lab: lab, x: p[0], y: p[1] - 70, dg: 'c2', c2: 'town', rooms: [], loc: Q[k].loc, n: Q[k].n } : null;
  }
  if (typeof c2QT === 'function') { var qt0 = c2QT; c2QT = function () { try { var t = tgt(); if (t) return t; } catch (e) {} return qt0.apply(this, arguments); }; }
  NQ.tgt = tgt;
  /* ================= Genji's map: the red flood fanfare on each block win (temporary rAF, only while it plays) ================= */
  var BLK = {
    udon: { n: 'KITSUNE UDON CORNER', r: [700, 3250, 1220, 3420] },
    west: { n: 'WEST SIDE STREET', r: [1640, 1980, 1940, 2600] },
    hotel: { n: 'HOTEL ROW', r: [1600, 740, 2160, 1010] },
    wall: { n: 'THE WEST WALL', r: [140, 850, 700, 1500] },
    nw: { n: 'THE STATION QUARTER', r: [140, 700, 1640, 1980], big: 1 },
    kissa: { n: 'KISSA GEKKO', r: [1940, 1980, 2420, 2760] }
  };
  NQ.BLK = BLK;
  function sfx(n, o) { try { AU.play(n, o); } catch (e) {} }
  function won() { return NS().won || (NS().won = {}); }
  var MAPI = null;
  function mapImg(cb) { if (MAPI && MAPI.complete && MAPI.naturalWidth) return cb(MAPI); MAPI = new Image(); MAPI.onload = function () { cb(MAPI); }; MAPI.onerror = function () { cb(null); }; MAPI.src = IMG.c2_map; }
  function spike(g, x, y, s) { /* the Nails spike piece: a red studded diamond with a white glint, ink outline */
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 26, 16, 5, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(0, -26); g.lineTo(15, 0); g.lineTo(0, 22); g.lineTo(-15, 0); g.closePath(); g.fillStyle = '#d6243a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#2a211c'; g.stroke();
    g.beginPath(); g.moveTo(0, -26); g.lineTo(5, -2); g.lineTo(0, 22); g.closePath(); g.fillStyle = '#8f1426'; g.fill();
    g.beginPath(); g.moveTo(-4, -14); g.lineTo(-9, -1); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke();
    g.restore();
  }
  /* the block-win sting, v2: dim + zoom onto the block, a red ink flood with a hot edge, the hanko slams down (shake, sparks), the spike crest flares,
   * the block name brushed in, the turf tally ticks up, a held beat, fade. One canvas, one rAF, only while it plays; tap skips after the stamp. */
  function sting(keys, done) {
    keys = [].concat(keys); var w = won(), before = Object.keys(w).filter(function (k) { return BLK[k]; }).length; keys.forEach(function (k) { w[k] = 1; }); sv();
    if (document.getElementById('nqsting')) { if (done) done(); return; }
    lockIn(true); ev('world:nq:sting:' + keys.join('+'));
    mapImg(function (img) {
      var ov = document.createElement('div'); ov.id = 'nqsting'; ov.className = 'v2';
      var dpr = Math.min(1.5, root.devicePixelRatio || 1), VW = root.innerWidth, VH = root.innerHeight, cw = Math.round(VW * dpr), ch = Math.round(VH * dpr), c = document.createElement('canvas'); c.width = cw; c.height = ch; ov.appendChild(c); document.body.appendChild(ov);
      var g = c.getContext('2d'), sc = img ? img.naturalWidth / C2W.w : 0.2, U = Math.min(cw, ch * 0.75) / 400; /* one design unit */
      var total = Object.keys(BLK).length, after = Object.keys(w).filter(function (k) { return BLK[k]; }).length;
      var u = keys.reduce(function (a, k) { var r = BLK[k].r; return [Math.min(a[0], r[0]), Math.min(a[1], r[1]), Math.max(a[2], r[2]), Math.max(a[3], r[3])]; }, [1e9, 1e9, -1e9, -1e9]);
      var bcx = (u[0] + u[2]) / 2, bcy = (u[1] + u[3]) / 2;
      function frameFor(pad) { var fw = Math.max(u[2] - u[0], (u[3] - u[1]) * cw / ch) * pad; fw = Math.min(fw, C2W.w); var fh = Math.min(fw * ch / cw, C2W.h); fw = fh * cw / ch; return [Math.max(0, Math.min(C2W.w - fw, bcx - fw / 2)), Math.max(0, Math.min(C2W.h - fh, bcy - fh / 2)), fw, fh]; }
      var FA = frameFor(4.2), FB = frameFor(1.55), F = FA.slice();
      function P(x, y) { return [(x - F[0]) * cw / F[2], (y - F[1]) * ch / F[3]]; }
      var t0 = performance.now(), T = 4300, shake = 0, sp = [], emb = [], fired = {}, nm = keys.map(function (k) { return BLK[k].n; }).join(' + ');
      function once(k, fn) { if (!fired[k]) { fired[k] = 1; fn(); } }
      function ease(x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
      function out(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
      var skip = 0; ov.addEventListener('pointerdown', function () { if (performance.now() - t0 > 1900) skip = 1; });
      sfx('whoosh', { gain: 0.6 });
      (function fr() {
        var now = performance.now(), t = skip ? Math.max(T, now - t0) : now - t0;
        /* camera: wide, then in on the block */
        var z = ease((t - 250) / 900); for (var q = 0; q < 4; q++) F[q] = FA[q] + (FB[q] - FA[q]) * z;
        var sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - 0.5) * shake * U * 14; sy = (Math.random() - 0.5) * shake * U * 14; shake = Math.max(0, shake - 0.06); }
        g.setTransform(1, 0, 0, 1, sx, sy); g.fillStyle = '#0c0a0e'; g.fillRect(-40, -40, cw + 80, ch + 80);
        if (img) { g.globalAlpha = Math.min(1, t / 300); g.drawImage(img, F[0] * sc, F[1] * sc, F[2] * sc, F[3] * sc, 0, 0, cw, ch); g.globalAlpha = 1; }
        /* the dim, everything but the block */
        var a0 = P(u[0], u[1]), b0 = P(u[2], u[3]), m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], bw = b0[0] - a0[0], bh = b0[1] - a0[1];
        g.fillStyle = 'rgba(8,6,12,' + (0.62 * Math.min(1, t / 450)) + ')'; g.beginPath(); g.rect(-40, -40, cw + 80, ch + 80); g.rect(a0[0], a0[1], bw, bh); g.fill('evenodd');
        /* old turf stays red */
        Object.keys(w).forEach(function (kk) { if (keys.indexOf(kk) >= 0 || !BLK[kk]) return; var r = BLK[kk].r, a = P(r[0], r[1]), b = P(r[2], r[3]); g.fillStyle = 'rgba(214,36,58,.42)'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.lineWidth = 2 * U; g.strokeStyle = 'rgba(255,200,200,.5)'; g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); });
        /* the red ink flood, a hot glowing edge, clipped to each block */
        keys.forEach(function (kk, j) { var r = BLK[kk].r, a = P(r[0], r[1]), b = P(r[2], r[3]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          var qf = out((t - 900 - j * 200) / 950), rad = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.62 * qf; if (qf <= 0) return;
          g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip();
          var path = function (k2) { g.beginPath(); for (var i = 0; i <= 48; i++) { var an = i / 48 * Math.PI * 2, wob = 1 + 0.08 * Math.sin(an * 6 + j) + 0.05 * Math.sin(an * 11 + t / 120); g.lineTo(m[0] + Math.cos(an) * rad * wob * k2, m[1] + Math.sin(an) * rad * wob * k2); } g.closePath(); };
          path(1); var gr = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], Math.max(1, rad)); gr.addColorStop(0, 'rgba(160,14,34,.86)'); gr.addColorStop(0.8, 'rgba(214,36,58,.8)'); gr.addColorStop(1, 'rgba(255,90,60,.9)'); g.fillStyle = gr; g.fill();
          if (qf < 1) { g.lineJoin = 'round'; [[14, 'rgba(255,140,60,.18)'], [7, 'rgba(255,170,80,.45)'], [2.5, 'rgba(255,240,200,.95)']].forEach(function (L) { g.lineWidth = L[0] * U; g.strokeStyle = L[1]; g.stroke(); }); }
          g.restore();
          /* the crisp border goes white-hot as the ink lands */
          g.lineWidth = 3 * U; g.strokeStyle = qf >= 1 ? 'rgba(255,244,236,.95)' : 'rgba(255,255,255,.4)'; g.setLineDash(qf >= 1 ? [] : [8 * U, 6 * U]); g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.setLineDash([]);
          if (qf > 0.2 && Math.random() < 0.5) emb.push({ x: a[0] + Math.random() * (b[0] - a[0]), y: a[1] + Math.random() * (b[1] - a[1]), vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.9, l: 1, s: 1 + Math.random() * 2 }); });
        if (t > 900) once('ink', function () { sfx('cutin', { gain: 0.5 }); });
        /* the hanko: a big red seal slams down on the block */
        var st = (t - 1750) / 260, hs = Math.min(bw, bh) * 0.42 + 40 * U, hx2 = m0[0], hy2 = m0[1];
        if (st > 0) { var k = st < 1 ? 3.2 - 2.2 * out(st) : 1 + 0.12 * Math.max(0, 1 - (t - 2010) / 200), al = st < 1 ? 0.35 + 0.65 * st : 1;
          if (st >= 1) once('stamp', function () { shake = 1; sfx('taiko'); later(90, function () { sfx('hit'); }); later(160, function () { sfx('gong', { gain: 0.8 }); });
            for (var n = 0; n < 70; n++) { var an = Math.random() * Math.PI * 2, v = (2 + Math.random() * 7) * U; sp.push({ x: hx2, y: hy2, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 2 * U, l: 1, s: (1 + Math.random() * 2.2) * U, gold: Math.random() < 0.75 }); } });
          if (st >= 1 && t < 2400) { var rq = (t - 2010) / 390; g.lineWidth = (10 - 8 * rq) * U; g.strokeStyle = 'rgba(255,230,170,' + (0.8 * (1 - rq)) + ')'; g.beginPath(); g.arc(hx2, hy2, hs * (0.8 + rq * 1.6), 0, 7); g.stroke(); }
          /* the crest flare behind the seal */
          if (st >= 1) { var fl = Math.max(0, 1 - Math.abs(t - 2300) / 700); if (fl > 0) { g.save(); g.translate(hx2, hy2); g.rotate(t / 1400); for (var ry = 0; ry < 12; ry++) { g.rotate(Math.PI / 6); g.fillStyle = 'rgba(255,210,120,' + (0.22 * fl) + ')'; g.beginPath(); g.moveTo(0, 0); g.lineTo(hs * 2.6, -hs * 0.18); g.lineTo(hs * 2.6, hs * 0.18); g.closePath(); g.fill(); } g.restore(); } }
          g.save(); g.translate(hx2, hy2); g.rotate(-0.08); g.scale(k, k); g.globalAlpha = al;
          if (st < 1) { g.fillStyle = 'rgba(0,0,0,' + (0.3 * st) + ')'; g.fillRect(-hs / 2 + 10 * U, -hs / 2 + 12 * U, hs, hs); }
          rr(g, -hs / 2, -hs / 2, hs, hs, 10 * U); g.fillStyle = 'rgba(196,22,40,.94)'; g.fill(); g.lineWidth = 5 * U; g.strokeStyle = '#7d0c1c'; g.stroke();
          rr(g, -hs / 2 + 7 * U, -hs / 2 + 7 * U, hs - 14 * U, hs - 14 * U, 6 * U); g.lineWidth = 3 * U; g.strokeStyle = '#fff1e6'; g.stroke();
          g.fillStyle = '#fff1e6'; g.font = '900 ' + Math.round(hs * 0.46) + 'px ' + JPF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u91d8', -hs * 0.17, -hs * 0.05); spike(g, hs * 0.22, -hs * 0.02, hs / 120);
          g.font = '900 ' + Math.round(hs * 0.13) + 'px ' + JPF; g.fillText('\u7e04\u5f35\u308a', 0, hs * 0.32);
          for (var sp2 = 0; sp2 < 9; sp2++) { g.fillStyle = 'rgba(255,240,230,' + (0.25 + 0.2 * (sp2 % 2)) + ')'; g.fillRect(-hs / 2 + (sp2 * 37 % 100) / 100 * hs, -hs / 2 + (sp2 * 61 % 100) / 100 * hs, 3 * U, 2 * U); } /* ink speckle */
          g.restore(); }
        /* sparks + embers */
        for (var e = sp.length - 1; e >= 0; e--) { var o = sp[e]; o.x += o.vx; o.y += o.vy; o.vy += 0.12 * U; o.vx *= 0.97; o.l -= 0.018; if (o.l <= 0) { sp.splice(e, 1); continue; } g.fillStyle = o.gold ? 'rgba(255,' + (190 + (o.l * 60 | 0)) + ',90,' + o.l + ')' : 'rgba(255,90,60,' + o.l + ')'; g.fillRect(o.x, o.y, o.s * 2, o.s * 2); }
        if (emb.length > 90) emb.splice(0, emb.length - 90);
        for (var e2 = emb.length - 1; e2 >= 0; e2--) { var o2 = emb[e2]; o2.x += o2.vx * U + Math.sin((t + e2 * 40) / 300) * 0.3; o2.y += o2.vy * U; o2.l -= 0.012; if (o2.l <= 0) { emb.splice(e2, 1); continue; } g.fillStyle = 'rgba(255,' + (150 + (o2.l * 90 | 0)) + ',70,' + (o2.l * 0.9) + ')'; g.fillRect(o2.x, o2.y, o2.s * U, o2.s * U); }
        /* the block name, brushed in left to right, under it the turf tally */
        var nq2 = (t - 2150) / 650; if (nq2 > 0) { var ny = ch * 0.17, fs = Math.round(Math.min(cw / Math.max(8, nm.length) * 1.35, 34 * U));
          g.save(); g.fillStyle = 'rgba(12,8,12,.72)'; g.beginPath(); g.moveTo(0, ny - fs * 1.1); g.lineTo(cw, ny - fs * 1.3); g.lineTo(cw, ny + fs * 1.05); g.lineTo(0, ny + fs * 1.25); g.closePath(); g.fill();
          g.beginPath(); g.rect(0, 0, cw * Math.min(1, nq2), ch); g.clip();
          g.font = 'italic 900 ' + fs + 'px "Hiragino Mincho ProN","Yu Mincho",serif,' + JPF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6 * U; g.strokeStyle = '#120a0c'; g.strokeText(nm, cw / 2, ny); g.fillStyle = '#fff4ea'; g.fillText(nm, cw / 2, ny);
          g.lineCap = 'round'; g.strokeStyle = '#d6243a'; g.lineWidth = 5 * U; g.beginPath(); g.moveTo(cw * 0.16, ny + fs * 0.72); g.quadraticCurveTo(cw * 0.5, ny + fs * 0.92, cw * 0.84, ny + fs * 0.66); g.stroke(); g.restore();
          if (nq2 < 1 && Math.random() < 0.7) emb.push({ x: cw * nq2, y: ny + (Math.random() - 0.5) * fs, vx: 0.4, vy: -0.5, l: 0.8, s: 2 }); }
        var tq = (t - 2700) / 300; if (tq > 0) { once('tally', function () { sfx('roundwin'); });
          var ty = ch * 0.84, n2 = total, gap = Math.min(54 * U, cw * 0.8 / n2), x0 = cw / 2 - gap * (n2 - 1) / 2;
          g.save(); g.globalAlpha = Math.min(1, tq * 2); g.fillStyle = 'rgba(12,8,12,.72)'; rr(g, cw * 0.08, ty - 46 * U, cw * 0.84, 92 * U, 14 * U); g.fill();
          g.font = '900 ' + Math.round(15 * U) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#f2b630'; g.fillText('TERRITORY +' + keys.length + '   \u00b7   NAILS ' + after + ' / ' + total, cw / 2, ty - 26 * U);
          for (var bi = 0; bi < n2; bi++) { var on2 = bi < after, isNew = bi >= before && bi < after, pk = isNew ? Math.max(0, Math.min(1, (t - 2800 - (bi - before) * 160) / 260)) : 1;
            g.save(); g.translate(x0 + bi * gap, ty + 10 * U); if (isNew) { var bs = pk < 1 ? 0.2 + 1.3 * out(pk) : 1 + 0.25 * Math.max(0, 1 - (t - 3060 - (bi - before) * 160) / 240); g.scale(bs, bs); if (pk >= 1) once('tk' + bi, function () { sfx('hit', { gain: 0.5 }); }); }
            if (on2 && (!isNew || pk > 0)) spike(g, 0, 0, 0.62 * U); else { g.globalAlpha *= 0.35; g.beginPath(); g.moveTo(0, -16 * U); g.lineTo(10 * U, 0); g.lineTo(0, 14 * U); g.lineTo(-10 * U, 0); g.closePath(); g.lineWidth = 2 * U; g.strokeStyle = '#fff4ea'; g.stroke(); }
            g.restore(); }
          g.restore(); }
        /* the fade out */
        if (t > T) { var fo = Math.min(1, (t - T) / 420); ov.style.opacity = String(1 - fo); if (fo >= 1) { ov.remove(); lockIn(false); ev('world:nq:sting:done'); if (done) done(); return; } }
        requestAnimationFrame(fr);
      })();
    });
  }
  NQ.sting = sting;
  /* the phone map: won blocks wear Nails red */
  if (typeof c2Map === 'function') { var mapN0 = c2Map; c2Map = function () { var h = mapN0.apply(this, arguments); try { if (on() && /class="pmap c2map"/.test(h)) { var w = won(), add = '';
      Object.keys(w).forEach(function (kk) { var b = BLK[kk]; if (!b) return; var r = b.r; add += '<i class="nqwon" style="left:' + (r[0] / C2W.w * 100).toFixed(2) + '%;top:' + (r[1] / C2W.h * 100).toFixed(2) + '%;width:' + ((r[2] - r[0]) / C2W.w * 100).toFixed(2) + '%;height:' + ((r[3] - r[1]) / C2W.h * 100).toFixed(2) + '%">' + (b.big ? '<b>' + esc(b.n.replace(/^THE /, '')) + '</b>' : '') + '</i>'; });
      if (add) h = h.replace(/(<div class="pmap c2map"><img[^>]*>)/, '$1' + add); } } catch (e) {} return h; }; }
  /* ================= the flow: crews, beats, fights ================= */
  function whenFree(fn, tries) { tries = tries || 0; if (!busy() && !document.getElementById('nqsting') && !(typeof W.c2busy !== 'undefined' && W.c2busy)) { try { fn(); } catch (e) { ev('world:nq:err:free:' + (e && e.message)); } return; } later(tries < 120 ? 250 : 1000, function () { whenFree(fn, tries + 1); }); } /* never drops a beat: a long-open dialog only delays it */
  function dist(a, x, y) { return a ? Math.hypot(a.x - x, a.y - y) : 1e9; }
  function ginko(q, nm) { try { var G = root.FFF_GINKO, s = G && G.slot(q); if (s && !G.isOpen(s.id)) { G.setOpen(s.id, 1); later(600, function () { toast('Ginko Sh\u014dtengai: the ' + nm + ' stall is open.'); }); } } catch (e) {} }
  NQ.ginko = ginko;
  /* the lookouts move to the Kitsune Udon corner (13u reads LOOK live); three of them (source patch: lookDef / lookBack) */
  try { var LQ = root.FFF_13U; if (LQ && LQ.LOOK && LQ.LOOK.bat) { var Lb = LQ.LOOK.bat; Lb.at = [920, 3360]; Lb.route = [[880, 3350], [960, 3350], [960, 3392], [880, 3392]]; Lb.z = 'the Kitsune Udon corner'; Lb.lab = 'Kitsune Udon corner'; } } catch (eL) {}
  /* the quest zones gangs may stand in while the quest is live (the plaza and the boardwalk are no-go for gangs otherwise) */
  var ZONES = [
    { r: [840, 3300, 1100, 3410], on: function () { return st13() === 'look'; } },
    { r: [1660, 880, 2120, 1000], on: function () { return qOn('cold'); } },
    { r: [150, 980, 330, 1420], on: function () { return qOn('paint'); } },
    { r: [230, 880, 440, 1000], on: function () { return !E().seal_sento; } }
  ];
  function zoneOk(x, y) { for (var i = 0; i < ZONES.length; i++) if (inR(ZONES[i].r, x, y) && ZONES[i].on()) return true; return false; }
  if (typeof g38tNoGo === 'function') { var nogo0 = g38tNoGo; g38tNoGo = function (x, y) { try { if (on() && zoneOk(x, y)) return false; } catch (e) {} return nogo0.apply(this, arguments); }; }
  /* the crews */
  function CRW() { var L = [];
    if (qOn('west') && stg('west') === 'w1') L.push({ k: 'nq_w1', ids: [H, H], at: [1760, 2060], route: [[1720, 2050], [1820, 2050], [1820, 2110], [1720, 2110]], tr: 30, z: 'West side street (north)', n: 'the Hustler push' });
    if (qOn('west') && stg('west') === 'w2') L.push({ k: 'nq_w2', ids: [H, H, H], at: [1740, 2320], route: [[1700, 2300], [1800, 2300], [1800, 2360], [1700, 2360]], tr: 30, z: 'West side street', n: 'the second push' });
    if (qOn('cold')) HOTEL.forEach(function (p, i) { L.push({ k: 'nq_c' + i, ids: [H, H], at: [p[0], 930], pts: [[p[0] - 26, 928], [p[0] + 26, 928]], face: 'S', sh: 1, tr: 0, z: 'Kitsune Hotel door', n: 'the shakedown' }); });
    if (qOn('paint')) WALL.forEach(function (p, i) { L.push({ k: 'nq_p' + i, ids: [H, H], at: [p[0], p[1]], pts: [[p[0] - 4, p[1] - 26], [p[0] + 4, p[1] + 26]], face: 'W', sh: 1, tr: 0, z: 'The west wall', n: 'the tag crew' }); });
    return L; }
  var NPC = { guests: [], clash: [], tags: [] };
  function crewSync() {
    if (!on() || !inTown()) return; var s = S(), want = CRW(), keys = want.map(function (c) { return c.k; });
    /* v6.5.67: post counts stay the same; HA.n() is pull size only. Do not pre-mark the second hotel / wall guard down. */
    for (var j = C2CREW.length - 1; j >= 0; j--) if (/^nq_/.test(C2CREW[j].k) && keys.indexOf(C2CREW[j].k) < 0) C2CREW.splice(j, 1);
    want.forEach(function (c) { if (!C2CREW.some(function (x) { return x.k === c.k; })) C2CREW.push(c);
      c.ids.forEach(function (id, i) { var key = c.k + '_' + i; if (s.f[key] || (W.dgF || []).some(function (o) { return o.key === key; })) return; var f = g38tSpawn(c, id, i, key); f.c2v2 = 1; f.nq = 1; try { c2v2Street(c, f, i, 0); } catch (eS) {} if (c.face) try { f.s.flip = Math.cos(f.fa) < -0.1; waddle(f.s, 0, f.fa); } catch (eW) {} }); });
    /* the X2 border pair steps aside for the quest (Hustler for good once the street is won) */
    if (qOn('west') || qDone('west')) for (var b = C2CREW.length - 1; b >= 0; b--) { var ck = C2CREW[b].k; if (ck === 'p_x2_hus' || (ck === 'p_x2_pnk' && qOn('west'))) { C2CREW.splice(b, 1); (W.dgF || []).forEach(function (o) { if (o.crew === ck && o.s && o.s.el) { o.s.el.remove(); o.gone = 1; } }); W.dgF = (W.dgF || []).filter(function (o) { return o.crew !== ck; }); } }
    if (nailsRun()) for (var p = C2CREW.length - 1; p >= 0; p--) if (C2CREW[p].k === 'p_hus_post') C2CREW.splice(p, 1);
    /* guests at the hotel door */
    NPC.guests = NPC.guests.filter(function (q) { if (q.nqKeep && qOn('cold') && q.el && q.el.parentNode) return true; kill(q); return false; }); /* a woman whose crew just went down stays until she has said her thanks (the re-sync after the fight used to remove her first) */
    if (qOn('cold')) HOTEL.forEach(function (p, i) { if (NPC.guests.some(function (q) { return q.nqGuest === i; })) return; if (s.f['nq_c' + i + '_0'] && s.f['nq_c' + i + '_1']) return; var g = npc(['npc_courier', 'npc_attendant', 'npc_clerk'][i], p[0], 978, -Math.PI / 2); g.nqGuest = i; NPC.guests.push(g); });
    /* the clash: three Hustlers waiting at the south end */
    NPC.clash.forEach(kill); NPC.clash = [];
    if (qOn('west') && stg('west') === 'clash') { if (xDown()) { if (!XC.won) whenFree(clashWon); } else for (var c = 0; c < 3; c++) NPC.clash.push(npc(H, 1740 + c * 46, 2550 + (c % 2) * 12, -Math.PI / 2)); }
    wallPaint();
  }
  NQ.crewSync = crewSync;
  /* the west wall: Hustler tags while the crews spray, the Punk mural once it is ours (painted once, reused) */
  var WALLC = {};
  function wallCanvas(kind, i) {
    var c = cv(60, 140), g = c.getContext('2d');
    if (kind === 'tag') { /* orange Hustler throw-up with drips */
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2a211c'; g.lineWidth = 9; var pth = [[14, 20], [40, 34], [16, 58], [44, 74], [18, 100], [40, 118]];
      g.beginPath(); pth.forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); g.strokeStyle = ['#ff9a28', '#ffb347', '#f07a1a'][i % 3]; g.lineWidth = 6; g.stroke();
      g.fillStyle = 'rgba(240,122,26,.8)'; [[22, 104, 18], [38, 78, 14], [16, 62, 22]].forEach(function (d) { g.fillRect(d[0], d[1], 2.5, d[2]); });
      g.font = '900 13px ' + JPF; g.fillStyle = '#fff3d6'; g.textAlign = 'center'; g.fillText('\u5f37', 30, 130);
    }
    return c;
  }
  function muralCanvas() { /* the Punk mural: a long strip down the wall, NAILS in stacked block letters, the spike, a fox ear */
    var c = cv(64, 440), g = c.getContext('2d');
    g.fillStyle = '#26202a'; rr(g, 4, 4, 56, 432, 6); g.fill();
    var gr = g.createLinearGradient(0, 0, 0, 440); gr.addColorStop(0, '#ff4fa0'); gr.addColorStop(0.5, '#d6243a'); gr.addColorStop(1, '#ff4fa0'); g.fillStyle = gr; rr(g, 8, 8, 48, 424, 5); g.fill();
    g.lineWidth = 3; g.strokeStyle = INK; rr(g, 8, 8, 48, 424, 5); g.stroke();
    'NAILS'.split('').forEach(function (ch, j) { var y = 70 + j * 62; g.font = '900 40px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = INK; g.strokeText(ch, 32, y); g.fillStyle = '#fff6ec'; g.fillText(ch, 32, y); });
    spike(g, 32, 392, 0.9);
    g.fillStyle = 'rgba(255,255,255,.75)'; [[14, 30], [48, 360], [18, 250]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 2.5, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(214,36,58,.85)'; [[20, 432, 10], [42, 432, 16]].forEach(function (d) { g.fillRect(d[0], d[1] - 4, 3, d[2]); });
    return c;
  }
  function wallTagClear(k) {
    var c = WALLC[k];
    if (!c) return;
    if (c.parentNode) c.parentNode.removeChild(c);
    try { W.ints = (W.ints || []).filter(function (it) { return it.el !== c; }); } catch (e) {}
  }
  function wallPaint() {
    if (!inTown()) return; var s = S();
    /* v6.5.67: Hustler throw-ups only while the paint beat is live; leftover tags used to stay in the
     * layer after cq2_nq_paint=9 and sit on the pavement beside the sento front guards. */
    if (qOn('paint')) {
      WALL.forEach(function (p, i) {
        var k = 'tag' + i;
        if (s.f['nq_p' + i + '_0'] && s.f['nq_p' + i + '_1']) { wallTagClear(k); return; }
        WALLC[k] = WALLC[k] || wallCanvas('tag', i); propEl(WALLC[k], 142, p[1] - 70, p[1] - 80);
      });
    } else {
      WALL.forEach(function (p, i) { wallTagClear('tag' + i); });
    }
    if (won().wall) { WALLC.mural = WALLC.mural || muralCanvas(); propEl(WALLC.mural, 140, 975, 990); }
  }
  /* the shutter on Kitsune Udon until the corner is won */
  var SHUT = null;
  function shutterCanvas() { var c = cv(220, 104), g = c.getContext('2d'); g.fillStyle = '#8e939c'; g.fillRect(0, 0, 220, 104);
    for (var y = 4; y < 104; y += 7) { g.fillStyle = y % 14 ? '#a2a7b0' : '#7f848d'; g.fillRect(0, y, 220, 3); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 217, 101);
    g.lineCap = 'round'; g.strokeStyle = '#2a211c'; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 70); g.lineTo(70, 40); g.lineTo(96, 66); g.lineTo(130, 34); g.lineTo(160, 62); g.stroke(); g.strokeStyle = '#ff9a28'; g.lineWidth = 5; g.stroke();
    tx(g, '\u4f11\u696d\u4e2d', 186, 88, 13, '#2a211c', 900, 'center', JPF); return c; }
  /* v6.5.66 (t612u): the open shopfront behind the shutter, painted once: the warm lit counter, Oda-san's pots, the menu tags.
   * It sits exactly where the shutter was (the UDON facade under the blue noren), so the roll-up reveals a real shop, and stays there once open. */
  var OPENF = null;
  function openFrontCanvas() { var c = cv(220, 104), g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 104); bg.addColorStop(0, '#f6c98a'); bg.addColorStop(0.55, '#e9a964'); bg.addColorStop(1, '#b8743e'); g.fillStyle = bg; g.fillRect(0, 0, 220, 104);
    /* back wall: wood slats + the menu tags (o-shinagaki) on a rail */
    g.fillStyle = 'rgba(120,70,36,.22)'; for (var x = 6; x < 220; x += 14) g.fillRect(x, 0, 2, 58);
    g.fillStyle = '#5a3a24'; g.fillRect(0, 8, 220, 3);
    var tags = ['\u304d\u3064\u306d', '\u304b\u3051', '\u6708\u898b', '\u30ab\u30ec\u30fc', '\u934b\u713c'];
    tags.forEach(function (t, i) { var tx0 = 112 + i * 21; box(g, tx0, 11, 17, 38, '#fbf3e0', 2, 2); g.save(); g.translate(tx0 + 8.5, 14); g.font = '900 9px ' + JPF; g.fillStyle = i === 0 ? '#b8332a' : '#2a211c'; g.textAlign = 'center'; g.textBaseline = 'top';
      t.split('').forEach(function (ch, j) { g.fillText(ch, 0, j * 9 + (t.length > 2 ? 0 : 4)); }); g.restore(); });
    /* the stock pot, steam, the noodle baskets on the left */
    box(g, 20, 26, 46, 30, '#8c9096', 4); g.fillStyle = '#6f7378'; g.fillRect(22, 28, 42, 5); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(16, 34); g.lineTo(20, 34); g.moveTo(66, 34); g.lineTo(70, 34); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.lineCap = 'round'; [[32, 22], [46, 18], [58, 22]].forEach(function (q, i) { g.beginPath(); g.moveTo(q[0], q[1]); g.bezierCurveTo(q[0] - 6, q[1] - 6, q[0] + 6, q[1] - 10, q[0] - 1, q[1] - 17 - i); g.stroke(); });
    [[76, 40], [92, 40]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 7, 0, Math.PI); g.fillStyle = '#c9a56a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#7b5a32'; g.beginPath(); g.moveTo(q[0], q[1] + 7); g.lineTo(q[0], q[1] - 12); g.stroke(); });
    /* a warm hanging lamp */
    var lg = g.createRadialGradient(100, 8, 0, 100, 8, 70); lg.addColorStop(0, 'rgba(255,240,200,.55)'); lg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = lg; g.fillRect(0, 0, 220, 90);
    /* the counter: dark top, wood front, two bowls steaming on it */
    g.fillStyle = '#3b2a22'; g.fillRect(0, 56, 220, 7); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(0, 56, 220, 7);
    g.fillStyle = '#8a5a34'; g.fillRect(0, 63, 220, 41); g.fillStyle = 'rgba(0,0,0,.14)'; for (var k = 0; k < 220; k += 22) g.fillRect(k, 63, 2, 41);
    bowl(g, 96, 54, 0.62, '#b8332a'); bowl(g, 150, 54, 0.62, '#25407a');
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; [[96, 48], [150, 48]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] - 3, q[1]); g.bezierCurveTo(q[0] - 7, q[1] - 5, q[0] + 4, q[1] - 8, q[0] - 1, q[1] - 13); g.stroke(); });
    /* stools in front of the counter */
    [40, 92, 144, 196].forEach(function (x2) { g.fillStyle = '#2a211c'; g.fillRect(x2 - 2, 84, 4, 20); g.beginPath(); g.ellipse(x2, 84, 13, 5, 0, 0, 7); g.fillStyle = '#c0392b'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); });
    /* the open plate on the post, and the frame */
    box(g, 4, 66, 30, 16, '#f4ead2', 2, 2); jp(g, '\u55b6\u696d\u4e2d', 19, 74, 8, '#b8332a');
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 217, 101); return c; }
  function openFront() { if (!inTown() || !NS().udon) return; OPENF = OPENF || openFrontCanvas(); propEl(OPENF, 852, 3180, 3199); }
  function shutterOn() { if (!inTown()) return; if (NS().udon && !UDB) { openFront(); return; } if (NS().udon) return; OPENF = OPENF || openFrontCanvas(); propEl(OPENF, 852, 3180, 3199); SHUT = SHUT || shutterCanvas(); propEl(SHUT, 852, 3180, 3200); SHUT.style.transformOrigin = '50% 0'; SHUT.style.transition = ''; SHUT.style.transform = 'scaleY(1)'; }
  function shutterUp() { if (!SHUT || !SHUT.parentNode) { openFront(); return; } if (!OPENF || !OPENF.parentNode) openFront(); SHUT.style.transition = 'transform 1.1s cubic-bezier(.5,.0,.3,1)'; SHUT.style.transform = 'scaleY(0.06)'; sfx('rumble'); later(1200, function () { if (SHUT && SHUT.parentNode) SHUT.remove(); }); }
  /* Q1 → the udon owner rolls the shutter up; Machi Motors opens; Flip sends the next job.
   * v6.5.66 (t612u): every step is guarded so the beat can never strand the player: a failed spawn / walk still goes on, the
   * walk has its own timeout, NQ.UDB tracks the step for the unstick watchdog (frame, below), and a reload mid-beat replays the
   * rest from Oda-san's lines (udonFin marks the end). Same flow on Fierce / Strategic / Balanced (VO tables resolve per path). */
  var UDB = null;
  function udonBeat() {
    var e = NS(); if (e.udon) return; e.udon = 1; e.udonTry = 1; sv(); lockIn(true); ev('world:nq:udon:open');
    UDB = { t0: performance.now(), step: 'walk', own: null }; NQ.UDB = UDB;
    var own = null, r = W.ryo, a = W.aoi, went = false;
    try { own = UDB.own = npc('nq_udon', 960, 3306, Math.PI / 2); } catch (eN) { ev('world:nq:err:udon:npc:' + (eN && eN.message)); }
    function go() { if (went || !UDB) return; went = true;
      try { if (own) { c2Face(r, own.x, own.y); if (a && a.el) c2Face(a, own.x, own.y); } } catch (eF) {}
      try { shutterUp(); } catch (eS) { ev('world:nq:err:udon:shut:' + (eS && eS.message)); }
      later(450, udonFree); }
    try { c2WalkAll([[r, 930, 3372, 230], [a, 990, 3378, 230]].filter(function (q) { return q[0] && q[0].el; }), go); } catch (e1) { go(); }
    later(2500, go); /* the walk never holds the beat */
  }
  /* v6.5.68 (Erik t777u): after the corner banner the beat held the player for about 12 s (walk, shutter, Oda-san's talk, the 4.3 s block sting, Flip's text) before the
   * shop could be entered (roomOpen is true from the start of the beat). Now only the walk and the shutter hold him (about 1.5 s); then the door is his. Oda-san stays on
   * the step and the hand-off (talk, sting, Flip) starts after a 6 s grace while he is free in town; if he walks into the shop first it waits until he is back out. */
  function udonFree() { if (!UDB || UDB.step !== 'walk') return; UDB.step = 'stand'; UDB.tf = performance.now(); lockIn(false); ev('world:nq:udon:free'); }
  /* the grace check rides flowTick (no timer of its own) */
  function udonStandTick() { if (!UDB || UDB.step !== 'stand' || performance.now() - UDB.tf < 6000) return false;
    if (!UDB.own || !UDB.own.el || !UDB.own.el.parentNode) { try { UDB.own = npc('nq_udon', 960, 3306, Math.PI / 2); } catch (eN2) {} }
    udonTalk(UDB.own); return true; }
  function udonTalk(own) { if (UDB) UDB.step = 'talk'; lockIn(false);
    talk(VO.udon, function () { if (UDB) UDB.step = 'sting'; sting('udon', function () { kill(own); flipText(); }); }); }
  function flipText() { if (UDB) UDB.step = 'flip';
    talk(VO.flip, function () { setStg('west', 'w1'); qOpen('west'); crewSync(); udonFin(); try { qBanner('NEW JOB', Q.west.n, Q.west.giver); } catch (e) {} }); }
  function udonFin() { var n = NS(); n.udonFin = 1; sv(); if (UDB && UDB.own) kill(UDB.own); UDB = NQ.UDB = null; ev('world:nq:udon:fin'); openFront(); }
  /* a reload (or an app close) mid-beat: the shop is already open (e.udon); Oda-san steps out again and the beat finishes from his lines */
  function udonResume() { var n = NS(); if (!nailsRun() || !n.udon || n.udonFin || UDB) return;
    if (qOn('west') || qDone('west') || won().udon || (n.udonTry | 0) >= 3) { n.udonFin = 1; sv(); return; } /* already handed off (older saves; v6566-rc: won.udon is only ever set by that hand-off, so a save carrying it never replays the beat) */
    n.udonTry = (n.udonTry | 0) + 1; sv();
    whenFree(function () { if (UDB || NS().udonFin || !inTown()) return; UDB = NQ.UDB = { t0: performance.now(), step: 'talk', own: null, resumed: 1 }; ev('world:nq:udon:resume');
      var own = null; try { own = UDB.own = npc('nq_udon', 960, 3306, Math.PI / 2); face(own, W.ryo.x, W.ryo.y); c2Face(W.ryo, own.x, own.y); } catch (eN) {}
      udonTalk(own); }); }
  NQ.udonResume = udonResume; NQ.udonFin = udonFin; NQ.openFront = openFront;
  /* the unstick watchdog (v6.5.66, t612u): rides the existing c2Frame, checks twice a second. If input is held (cut / dlg / scene lock)
   * while nothing that holds it is on screen (no dialogue, sting, fight, fade, pause, scripted walk, and the map is what is under the
   * centre and the dialogue band), for 3.5 s during an NQ beat or 12 s at any other time, it hands control back. */
  var UST = { at: 0, since: 0 };
  function heldUp() {
    if (W.dgFight || W.fading || W.paused || document.getElementById('nqsting')) return true;
    var d = document.getElementById('wdlg'); if (d && /(^|\s)on(\s|$)/.test(d.className)) return true;
    if ((W.ryo && W.ryo.actMove) || (W.aoi && W.aoi.actMove)) return true;
    var wv = document.getElementById('wv'), vw = root.innerWidth || 390, vh = root.innerHeight || 844, pts = [[vw / 2, vh * 0.45], [vw / 2, vh - 140]];
    for (var i = 0; i < pts.length; i++) { var el = document.elementFromPoint(pts[i][0], pts[i][1]); if (el && wv && !wv.contains(el)) return true; }
    return false; }
  function unstick() { var t = performance.now(); if (t - UST.at < 500) return; UST.at = t;
    var held = !!(W.cut || W.dlg || (W.scr | 0) > 0); if (!held || heldUp()) { UST.since = 0; return; }
    if (!UST.since) { UST.since = t; return; }
    if (t - UST.since < (UDB ? 3500 : 12000)) return;
    UST.since = 0; ev('world:nq:unstick:' + (UDB ? UDB.step : 'idle') + ':' + (W.cut ? 'c' : '') + (W.dlg ? 'd' : '') + ((W.scr | 0) ? 's' : ''));
    W.cut = false; W.dlg = false; W.scr = 0; W.path = [];
    if (UDB) { var st = UDB.step; if (st === 'walk' || st === 'stand') udonTalk(UDB.own); else if (st === 'talk' || st === 'sting') { kill(UDB.own); flipText(); } else { if (!qOn('west') && !qDone('west')) { setStg('west', 'w1'); qOpen('west'); crewSync(); } udonFin(); } } }
  NQ.unstick = unstick;
  NQ.udonBeat = udonBeat;
  /* the fight hooks */
  if (typeof fight === 'function') { var fightN = fight; fight = function (grp, boss, ctx) { try { if (ctx && on()) { var ks = ctx.dgks || [ctx.dgk]; ks.forEach(function (k) { var m = /^(nq_[a-z]\d?)_\d+$/.exec(String(k || '')); if (m) ctx.nqk = ctx.nqk || m[1]; }); if (ctx.nqk) ev('world:nq:fight:' + ctx.nqk); } } catch (e) {} return fightN.apply(this, arguments); }; }
  var back0 = c2Back;
  c2Back = function (win, st0) { var r = back0.apply(this, arguments); try { var c = st0 && st0.ctx; if (on() && c && c.nqk) nqBack(win && !st0.escaped, c); } catch (e) { ev('world:nq:err:back:' + (e && e.message)); } return r; };
  function crewsDown(p) { return [0, 1, 2].filter(function (i) { return crewDown(p + i); }).length; }
  function crewDown(k) { var s = S(), c = C2CREW.find(function (x) { return x.k === k; }), n = c ? c.ids.length : (k === 'nq_w2' ? 3 : 2); for (var i = 0; i < n; i++) if (!s.f[k + '_' + i]) return false; return true; }
  function paintFin() { if (NS().paintFin) return; NS().paintFin = 1; sv();
      talk(VO.paintFin, function () {
        qClose('paint'); won().wall = 1; sv(); wallPaint(); sting('wall', function () { ginko('Q4', 'used-book'); qOpen('door'); try { qBanner('NEW JOB', Q.door.n, Q.door.giver); } catch (e) {} }); }); }
  function nqBack(win, c) {
    var s = S(); if (!win) { if (c.nqk === 'nq_d' || c.nqk === 'nq_x') whenFree(function () { beatReset(true); }); return; } (c.dgks || []).forEach(function (k) { if (/^nq_/.test(k)) s.f[k] = 1; }); sv();
    var k = c.nqk; if (/^nq_c\d$/.test(k)) NPC.guests.forEach(function (q) { if (q.nqGuest === +k.slice(4)) q.nqKeep = 1; }); ev('world:nq:won:' + k);
    if (k === 'nq_w1' && crewDown(k)) whenFree(function () { setStg('west', 'w2'); crewSync(); say([['aoi', 'Second push coming up the street. Three this time.']]); });
    if (k === 'nq_w2' && crewDown(k)) whenFree(function () { setStg('west', 'clash'); crewSync(); say([['aoi', 'His heavies are at the south end. Flip said he\u2019d bring two.']]); });
    if (/^nq_c\d$/.test(k) && crewDown(k)) whenFree(function () { var n = crewsDown('nq_c'), i = +k.slice(4), g = NPC.guests.filter(function (q) { return q.nqGuest === i; })[0]; var TX = NS().thx || (NS().thx = {}); if (TX[i]) return; TX[i] = 1; if (n > (stg('cold') | 0)) setStg('cold', n); else sv(); /* once per woman: the repair pass can step the stage first, which used to swallow her thanks (and the last one's send-off) */
      if (g) { talk([[g.nqid, ['Th-thank you. I just wanted my key.', 'They wanted a \u201cdoor fee.\u201d For a hotel door!', 'I\u2019ll tell the desk who helped.'][i]]].concat(n >= 3 ? [[g.nqid, 'They came out of that hotel. The clerk is still in there, alone at the front desk.'], [g.nqid, 'Please, go in and check on her. I\u2019ll run ahead and say you\u2019re coming.']] : n === 2 ? [[g.nqid, 'One more crew left, at the far end. They\u2019re all watching the street.']] : [[g.nqid, 'There are more of them down the row. They\u2019re watching the street, not their backs.']]), function () { move(g, [[HOTEL_DOOR.at[0], 900], [HOTEL_DOOR.at[0], 850]], 120, function () { kill(g); }); }); }
      if (n >= 3) later(400, function () { whenFree(function () { qStep('cold', 1); say([['aoi', 'Door\u2019s clear, but the clerk is still inside. Let\u2019s go check on her.']]); }); }); });
    if (/^nq_p\d$/.test(k) && crewDown(k)) whenFree(function () { var n = crewsDown('nq_p'); if (n <= (stg('paint') | 0)) return; setStg('paint', n); var tg = WALLC['tag' + k.slice(4)]; if (tg && tg.parentNode) tg.remove();
      if (n < 3) { say([['aoi', n === 1 ? 'Paint\u2019s still wet. Two more crews.' : 'One more crew. South end of the wall.']]); return; }
      paintFin(); });
    if (k === 'nq_u' || k === 'nq_k') whenFree(function () { wingWon(k); });
    if (k === 'nq_x') { xcWin(); whenFree(clashWon); }
    if (k === 'nq_d') whenFree(doorWon);
  }
  /* v6.5.66 t626u/t627u: Flip's south-end clash as world cinematics (no battle-screen overlay).
   * Pre-fight: after the walk-in (unchanged) and Flip's line, each helper Punk runs at a different Hustler while Ryo (and Aoi)
   * step up to the middle one, so three pairs square off on the street (run lean, guard stance), then Ryo fights one Hustler.
   * Post-win: the camera pulls back over the street, the two helpers finish their Hustlers (exchange, KO, down), everyone
   * regroups, then Flip's line. Skippable, tap-safe, every exit releases input. Only one-shot timers and the existing move() /
   * c2Walk() steps run, and only while a cine plays: no new always-on loop. */
  var XC = { tok: 0, st: '', to: [], won: 0 };
  var HX = [[1740, 2550], [1786, 2562], [1832, 2550]];
  (function () { if (document.getElementById('nqxcss')) return; var st = document.createElement('style'); st.id = 'nqxcss';
    st.textContent = '#nqxskip{position:fixed;right:10px;top:44px;z-index:90;padding:6px 12px;border:2px solid #f6f1e4;background:#1a2740;color:#f6f1e4;font:700 13px/1 system-ui,sans-serif;border-radius:10px}';
    (document.head || document.documentElement).appendChild(st); })();
  function xcLater(ms, fn) { var tk = XC.tok, id = setTimeout(function () { if (tk !== XC.tok) return; try { fn(); } catch (e) { ev('world:nq:err:xc:' + (e && e.message)); } }, ms); XC.to.push(id); }
  function live(s) { return !!(s && s.el && s.el.isConnected); }
  function lean(s, d) { if (!live(s)) return; s.lean = d; try { place(s, 0); } catch (e) {} }
  function dirX(a, b) { return Math.abs(b - a) < 18 ? 0 : (b > a ? 1 : -1); }
  function pose(s, k) { if (!live(s)) return; s.el.classList.toggle('nqguard', k === 'guard'); s.sq = k === 'guard' ? 'translateY(2px) scale(1.04,.95)' : ''; try { place(s, 0); } catch (e) {} }
  function calm(s) { if (!s) return; s.lean = 0; s.sq = ''; if (s.el) { s.el.style.filter = ''; s.el.classList.remove('nqguard'); } if (live(s)) try { place(s, 0); } catch (e) {} }
  function down(h) { if (!h) return; try { var le = lieEl(H, h.x, h.y, C2K[H]); if (le) { layer.appendChild(le); W.ints.push({ el: le }); setTimeout(function () { le.classList.add('fade'); }, 24000); setTimeout(function () { le.remove(); }, 25000); } } catch (e) {} kill(h); }
  function skipBtn(on1) { var el = document.getElementById('nqxskip'); if (!on1) { if (el) el.remove(); return; } if (el) return;
    el = document.createElement('button'); el.id = 'nqxskip'; el.type = 'button'; el.textContent = 'Skip';
    var used = 0, go = function (e) { e.preventDefault(); e.stopPropagation(); if (used) return; used = 1; xcSkip(); };
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); el.addEventListener('click', go);
    (document.body || document.documentElement).appendChild(el); }
  /* stop whatever cine is playing and put every actor back to plain standing; input released */
  function xcAbort(why) { XC.tok++; XC.to.forEach(clearTimeout); XC.to = []; var was = XC.st; XC.st = ''; XC.won = 0; skipBtn(0);
    (NPC.clash || []).forEach(calm); if (CL) { calm(CL.flip); (CL.pk || []).forEach(calm); }
    try { rdyOff(W.ryo); rdyOff(W.aoi); } catch (e) {}
    if (was) { lockIn(false); ev('world:nq:xc:abort:' + was + ':' + (why || '')); } }
  function xcSkip() { if (XC.st === 'pre') { ev('world:nq:xc:skip:pre'); preDone(true); } }
  /* (1) pre-fight square-off */
  function preCine() {
    var r = W.ryo, a = W.aoi, hs = NPC.clash; XC.tok++; XC.to = []; XC.st = 'pre'; lockIn(true); skipBtn(1); ev('world:nq:xc:pre');
    CL.r0 = r ? [r.x, r.y] : null;
    var h0 = hs[0], h1 = hs[1] || hs[0], h2 = hs[2];
    CL.pairs = [[CL.pk[0], h0], [CL.pk[1], h2]];
    var n = 0, need = 0, arrive = function () { if (++n >= need) xcLater(650, function () { preDone(false); }); };
    CL.pairs.forEach(function (q, i) { var p = q[0], h = q[1]; if (!live(p) || !live(h)) return; need++;
      var tx = h.x + (i ? 6 : -6), ty = h.y - 42, d = dirX(p.x, tx); lean(p, -d * 13);
      face(h, p.x, p.y);
      xcLater(i * 140, function () { move(p, [[tx, ty]], 290, function () { lean(p, 0); face(p, h.x, h.y); pose(p, 'guard'); face(h, p.x, p.y); pose(h, 'guard'); arrive(); }); p.runK = 1; }); });
    if (r && live(h1)) { need++; var rx = h1.x, ry = h1.y - 44;
      c2Walk(r, rx, ry, 175, function () { try { rdyOn(r, 0); } catch (e) {} face(h1, r.x, r.y); pose(h1, 'guard'); arrive(); });
      if (a && a.el) c2Walk(a, rx + 30, ry - 20, 175, function () { try { rdyOn(a, 0); } catch (e) {} }); }
    if (!need) { preDone(false); return; }
    xcLater(6500, function () { preDone(true); }); /* watchdog */
  }
  function preDone(snap) {
    if (XC.st !== 'pre') return; var r = W.ryo, hs = NPC.clash, h1 = hs[1] || hs[0];
    if (snap) { XC.tok++; XC.to.forEach(clearTimeout); XC.to = [];
      (CL.pairs || []).forEach(function (q, i) { var p = q[0], h = q[1]; if (!live(p) || !live(h)) return; p.nqtok = (p.nqtok | 0) + 1; p.x = h.x + (i ? 6 : -6); p.y = h.y - 42; lean(p, 0); face(p, h.x, h.y); pose(p, 'guard'); face(h, p.x, p.y); pose(h, 'guard'); });
      if (r && live(h1)) { r.x = h1.x; r.y = h1.y - 44; r.v = 0; place(r, 0); try { camera(true); } catch (e) {} } }
    XC.st = ''; skipBtn(0); try { rdyOff(W.ryo); rdyOff(W.aoi); } catch (e1) {} lockIn(false); ev('world:nq:xc:pre:end:' + (snap ? 'skip' : 'done'));
    CL.f = 1; fight([H], false, { dg: 'c2', dgk: 'nq_x_0', dgks: ['nq_x_0', 'nq_x_1', 'nq_x_2'], nqk: 'nq_x', nqx: 1, c2pos: live(h1) ? [[H, h1.x, h1.y]] : undefined });
  }
  /* (2) post-win: the battle hands back to the street with a short white flash; the two Hustlers the Punks fought, and Ryo's, are
   * already down in front of their Punks. Then a line about it, then Flip's. A one-shot overlay, no loop, never catches a tap. */
  function winFlash() { try { var el = document.createElement('div'); el.id = 'nqxflash';
    el.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:95;background:#fff;opacity:1;pointer-events:none;transition:opacity 220ms ease-out';
    (document.body || document.documentElement).appendChild(el); void el.offsetWidth; el.style.opacity = '0'; setTimeout(function () { if (el.parentNode) el.remove(); }, 500); } catch (e) {} }
  function xcWin() { if (!CL || !live(CL.flip)) return; ev('world:nq:xc:won:down');
    (CL.pk || []).forEach(calm); NPC.clash.slice().forEach(function (h) { calm(h); down(h); }); NPC.clash = []; winFlash(); }
  function xDown() { var f = S().f; return !!(f.nq_x_0 && f.nq_x_1 && f.nq_x_2); }

  /* the clash at the south end of the west side street: Flip brings two */
  var CL = null;
  function clashBeat() {
    if (CL) return; var r = W.ryo, a = W.aoi; CL = { pk: [] }; lockIn(true); ev('world:nq:clash');
    var fx = r.x, fy = r.y - 240; CL.flip = npc('n13flip', fx, fy, Math.PI / 2); CL.pk = [npc(P, fx - 50, fy - 20, Math.PI / 2), npc(P, fx + 50, fy - 26, Math.PI / 2)];
    NPC.clash.forEach(function (h) { face(h, r.x, r.y); });
    var n = 0, fin = function () { if (++n < 3) return; [CL.flip].concat(CL.pk).forEach(function (q) { face(q, 1790, 2550); }); lockIn(false);
      talk(VO.clash, function () { if (CL) preCine(); }); };
    move(CL.flip, [[r.x - 70, r.y + 10]], 210, fin); move(CL.pk[0], [[r.x - 120, r.y - 4]], 210, fin); move(CL.pk[1], [[r.x + 100, r.y + 4]], 210, fin);
  }
  function clashWon() {
    if (XC.won || stg('west') !== 'clash') return; XC.won = 1; ev('world:nq:xc:won:' + (CL ? 'live' : 'resume'));
    var r = W.ryo;
    if (!CL || !live(CL.flip)) { /* a reload after the win: no fight left to show, the crew is back with Ryo */
      if (CL) { kill(CL.flip); (CL.pk || []).forEach(kill); }
      NPC.clash.forEach(kill); NPC.clash = [];
      CL = { f: 1, flip: npc('n13flip', r.x - 20, r.y - 52, Math.PI / 2), pk: [npc(P, r.x - 64, r.y + 6, Math.PI / 2), npc(P, r.x + 64, r.y + 6, Math.PI / 2)] };
      [CL.flip].concat(CL.pk).forEach(function (q) { face(q, r.x, r.y); }); wonTalk(); return; }
    /* the stock post-fight quip (Aoi) opens a beat after the board closes: let it play, then the Punks' line, then Flip's */
    later(350, function () { whenFree(function () {
      if (!XC.won) return; if (!CL || !live(CL.flip)) { XC.won = 0; clashWon(); return; }
      talk(VO.clashDown, function () { wonTalk(); }); }); });
  }
  function wonTalk() {
    talk(VO.clashWon, function () {
      setStg('west', 'done'); E().vend_x2st = 1; qClose('west'); sting('west', function () { ginko('Q2', 'dagashi'); later(1400, function () { toast('West Street is quiet again.'); });
        talk(VO.cold, function () {
          setStg('cold', 0); qOpen('cold'); crewSync(); try { qBanner('NEW JOB', Q.cold.n, Q.cold.giver); } catch (e) {}
          if (CL) [CL.flip].concat(CL.pk).forEach(function (q, i) { move(q, [[1790 + i * 30, 2700]], 120, function () { kill(q); }); }); CL = null; XC.won = 0; }); }); });
  }
  /* the door man: Kaneda and two guards in front of Kitsune-no-Yu */
  var DM = null;
  function doorBeat() {
    if (DM) return; var r = W.ryo, a = W.aoi; DM = {}; lockIn(true); ev('world:nq:door');
    var bg = window.c2DoorGuard && window.c2DoorGuard('sento'); if (bg && bg.el) bg.el.style.visibility = 'hidden';
    /* v6.5.67 (Erik t803u): Kaneda and both guards were inside; all three come out of the doorway together (the lone door guard stays hidden outside until now, FFF_HA) */
    DM.k = npc('c2_doorman', 330, 848, Math.PI / 2); DM.g = [npc(H, 300, 846, Math.PI / 2), npc(H, 360, 846, Math.PI / 2)];
    move(DM.g[0], [[284, 906]], 96, function () { face(DM.g[0], r.x, r.y); }); move(DM.g[1], [[376, 906]], 96, function () { face(DM.g[1], r.x, r.y); });
    move(DM.k, [[330, 918]], 90, function () { face(DM.k, r.x, r.y); lockIn(false);
      W.dlg = true; W.bentS = DM.k ? { id: 'c2_doorman', s: DM.k } : null;
      bossEnt('c2_doorman', typeof pv === 'function' ? pv(VO.door) : VO.door, function () { W.dlg = false; /* v6.5.63: first meeting = MGS arrival */
        DM.f = 1; fight(['c2_doorman', H, H], false, { dg: 'c2', dgk: 'nq_d_0', dgks: ['nq_d_0', 'nq_d_1', 'nq_d_2'], nqk: 'nq_d', c2pos: [['c2_doorman', DM.k.x, DM.k.y], [H, DM.g[0].x, DM.g[0].y], [H, DM.g[1].x, DM.g[1].y]] }); }); });
  }
  function doorWon() {
    if (!DM || !DM.k || !DM.k.el || !DM.k.el.isConnected) { if (DM) { kill(DM.k); (DM.g || []).forEach(kill); } DM = { k: npc('c2_doorman', 330, 930, Math.PI / 2), g: [] }; }
    var e = E(); e.baseOpen_bat = 1; e.guardGone_sento = 1; sv();
    DM.g.forEach(function (g) { kill(g); }); try { var bg = window.c2DoorGuard && window.c2DoorGuard('sento'); if (bg && bg.el) bg.el.remove(); if (window.c2GuardLeave) window.c2GuardLeave('sento', 'nq'); } catch (e1) {}
    talk(VO.doorWon, function () {
      move(DM.k, [[150, 930]], 100, function () { kill(DM.k); DM = null; }); qClose('door'); setStg('seal', 'open'); qOpen('seal'); try { qBanner('KITSUNE-NO-YU', 'The door is open.', Q.seal.n); } catch (e2) {} });
  }
  NQ.clashBeat = clashBeat; NQ.doorBeat = doorBeat; NQ.xc = { st: function () { return XC.st; }, skip: xcSkip, abort: xcAbort };
  /* a beat cut short (a lost fight, a wake-up at the clinic, a reload mid-scene) never leaves the street stuck: the scene NPCs go and the beat can fire again */
  function beatReset(force) {
    if (DM && (force || !DM.f)) { kill(DM.k); (DM.g || []).forEach(kill); DM = null; try { var bg = window.c2DoorGuard && window.c2DoorGuard('sento'); if (bg && bg.el) bg.el.style.visibility = ''; } catch (e) {} }
    if (XC.st) xcAbort(force ? 'reset' : 'pop');
    if (CL && (force || !CL.f)) { var r0 = CL.r0; kill(CL.flip); (CL.pk || []).forEach(kill); CL = null;
      if (force && r0 && W.ryo && inTown()) { W.ryo.x = r0[0]; W.ryo.y = Math.min(r0[1], 2550 - 215); /* just outside the 190px trigger, so a retreat does not loop straight back into the walk-in */ W.ryo.v = 0; W.path = []; try { place(W.ryo, 0); camera(true); } catch (eR) {} } /* retreat: back up the street, off the trigger */
      (NPC.clash || []).forEach(calm); }
    try { lockIn(false); } catch (e2) {} }
  /* and the chain itself is re-derived on each town visit, so an interrupted hand-off (quest closed, next one not yet opened) heals */
  function chainRepair() { var n = NS(), w = won(), ch = 0;
    if (n.udon && (n.udonFin || (n.udonTry | 0) >= 3) && !qOn('west') && !qDone('west')) { w.udon = 1; /* v6.5.66: a beat cut short replays (udonResume) before this fallback */ setStg('west', stg('west') || 'w1'); qOpen('west'); ch = 1; }
    if (qDone('west')) { w.west = 1; if (!E().vend_x2st) { E().vend_x2st = 1; ch = 1; } ginko('Q2', 'dagashi'); if (!qOn('cold') && !qDone('cold')) { setStg('cold', 0); qOpen('cold'); ch = 1; } }
    if (qOn('cold') && (stg('cold') | 0) < 3 && crewsDown('nq_c') === 3) { setStg('cold', 3); qStep('cold', 1); ch = 1; }
    if (qOn('paint') && crewsDown('nq_p') === 3 && !NS().paintFin) { setStg('paint', 3); whenFree(paintFin); ch = 1; }
    if (qDone('cold')) { w.hotel = 1; ginko('Q3', 'drugstore'); if (!qOn('paint') && !qDone('paint')) { setStg('paint', 0); qOpen('paint'); ch = 1; } }
    if (qDone('paint')) { w.wall = 1; ginko('Q4', 'used-book'); if (!qOn('door') && !qDone('door')) { qOpen('door'); ch = 1; } }
    if (qDone('door')) { var e = E(); e.baseOpen_bat = 1; e.guardGone_sento = 1; if (!qOn('seal') && !qDone('seal') && !e.seal_sento) { setStg('seal', 'open'); qOpen('seal'); ch = 1; } }
    if (n.sealDone && !n.bigSting) { w.nw = 1; w.kissa = 1; ginko('Q6', 'gacha'); }
    if (ch) { sv(); ev('world:nq:repair'); } }
  NQ.beatReset = beatReset; NQ.chainRepair = chainRepair;
  /* the sento: closed to the Nails run until the door is won; Goda names Tetsu after the seal */
  if (typeof c2LmOpen === 'function') { var lmo0 = c2LmOpen; c2LmOpen = function (k) { if (nailsRun() && k === 'sento') return qDone('door') || !!E().seal_sento; return lmo0.apply(this, arguments); }; }
  if (typeof c2BossOut === 'function') { var bo0 = c2BossOut; c2BossOut = function (k) { if (nailsRun() && k === 'sento') { E().ckNamed = 1; NS().named = 1; sv();
      return pv(VO.godaOut).concat(pv(VO.tetsu)); } return bo0.apply(this, arguments); }; }
  function sealTick() { var e = E(), n = NS();
    if (e.seal_sento && !n.sealDone && qOn('seal') && !busy()) { n.sealDone = 1; setStg('seal', 'done'); qClose('seal'); n.bigSting = 1; sv(); }
    if (n.bigSting && inTown() && !busy() && !document.getElementById('nqsting')) { n.bigSting = 0; sv();
      sting(['nw', 'kissa'], function () { ginko('Q6', 'gacha'); try { var C = root.FFF_13U; if (C && C.contestSync) C.contestSync(); } catch (eC) {}
        talk(VO.bigSting); }); } }
  /* the frame: proximity beats (cheap distance checks) */
  function flowTick() {
    if (!inTown() || busy() || document.getElementById('nqsting')) return; var r = W.ryo; if (!r) return;
    if (UDB && udonStandTick()) return;
    if (st13() === 'done' && !NS().udon && nailsRun() && dist(r, 950, 3360) < 520) { udonBeat(); return; }
    if (qOn('west') && stg('west') === 'clash' && NPC.clash.length && dist(r, 1790, 2550) < 190) { clashBeat(); return; }
    if (qOn('door') && dist(r, 330, 905) < 190) { doorBeat(); return; }
  }
  /* ================= the cast (aliases of existing cel sheets, own names) ================= */
  /* Kaneda, Gōda's door man: his own cel look (tools/yk SPEC.kaneda, baked to world/c2_doormanY_*.webp), map + fight, and his own card-battle entry */
  function kaneda() { var id = 'c2_doorman';
    ['walk', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG[id + '_' + sh] = wUrl('c2_doormanY_' + sh); if (SHC['c2_punk_' + sh] != null) SHC[id + '_' + sh] = SHC['c2_punk_' + sh]; if (typeof SHR !== 'undefined' && SHR['c2_punk_' + sh] != null) SHR[id + '_' + sh] = SHR['c2_punk_' + sh]; });
    IMG[id + '_idle'] = wUrl('c2_doormanY_idle'); SHC[id + '_idle'] = 4; if (typeof SHR !== 'undefined') SHR[id + '_idle'] = 4;
    SHC[id + '_walk'] = SHC[id + '_run'] = 8; BW_IDS[id] = 1; C2K[id] = 1.24; NM[id] = 'Kaneda'; PT[id] = id + '_fig';
    try { var CH = root.CARD_DATA && root.CARD_DATA.chars; if (CH && !CH[id]) CH[id] = { story: 1, voice: 'm', school: 'Kitsune-Ch\u016b\u014d Streets', name: 'Kaneda', title: 'Door Man \u00b7 Kitsune-no-Yu', color: '#2b4a8a', color2: '#0c1222',
      tag: 'Heavy-Guard Bruiser: shells up behind Guard 5\u20136, then body hooks; a low-kick chain when you leave an opening. Pierce the shell.', quote: 'Members, family, and people G\u014dda owes money.', hp: 44, gcap: 6,
      deck: { c_shell: 1, c_bguard: 1, c_bhook: 2, c_lowk: 1, c_flurry: 1, b_punch: 1 }, fig: id + '_fig', art: id + '_fig', alt: id + '_fig' }; if (CH && CH[id] && !CH[id + 'g']) CH[id + 'g'] = Object.assign({}, CH[id], { hp: 48 }); /* group fights ask for the 'g' twin */ } catch (eC) {} }
  /* Gōda's crew get their own bath-house cel looks (tools/yk SPEC.yuH / SPEC.goda, baked to world/c2_hustlerY_*, world/mb2_sentoY_*): map, walk, run, hurt, kneel, down, fight figures */
  function reskin(id, pre, k) { ['walk', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down'].forEach(function (sh) { IMG[id + '_' + sh] = wUrl(pre + '_' + sh); if (SHC['c2_punk_' + sh] != null) SHC[id + '_' + sh] = SHC['c2_punk_' + sh]; if (typeof SHR !== 'undefined' && SHR['c2_punk_' + sh] != null) SHR[id + '_' + sh] = SHR['c2_punk_' + sh]; });
    IMG[id + '_idle'] = wUrl(pre + '_idle'); SHC[id + '_idle'] = 4; if (typeof SHR !== 'undefined') SHR[id + '_idle'] = 4; /* a breathing stand, four frames per facing */
    SHC[id + '_walk'] = SHC[id + '_run'] = 8; BW_IDS[id] = 1; if (k) C2K[id] = k; PT[id] = id + '_fig'; }
  try { reskin('c2_hustler', 'c2_hustlerY', C2K.c2_punk || null); reskin('mb2_sento', 'mb2_sentoY', 1.42); reskin('n13hus', 'c2_hustlerY', C2K.c2_punk || null); } catch (eR) {}
  function alias(id, src, k, nm) { ['map', 'walk', 'idle', 'fig', 'run', 'hurt', 'kn', 'lie', 'fig_hurt', 'fig_down'].forEach(function (sh) { if (IMG[src + '_' + sh]) IMG[id + '_' + sh] = IMG[src + '_' + sh]; });
    if (SHC[src + '_walk']) SHC[id + '_walk'] = SHC[src + '_walk']; if (IMG[src + '_idle']) { SHC[id + '_idle'] = SHC[src + '_idle'] || 4; if (typeof SHR !== 'undefined' && SHR[src + '_idle'] != null) SHR[id + '_idle'] = SHR[src + '_idle']; } if (BW_IDS[src]) BW_IDS[id] = 1; C2K[id] = k; NM[id] = nm; PT[id] = PT[src] || (src + '_fig'); }
  alias('nq_udon', 'npc_ramen', 1.12, 'Oda-san'); alias('nq_mech', 'npc3_ferry', 1.08, 'Machi'); alias('nq_clerk', 'npc3_stall', 1.02, 'Ms. Kanda');
  alias('nq_bandai', 'npc3_net', 1.06, 'Old Sato'); kaneda();
  alias('nq_guest0', 'npc_courier', 1.02, 'Hotel Guest'); alias('nq_guest1', 'npc_attendant', 1.1, 'Hotel Guest'); alias('nq_guest2', 'npc_clerk', 1.04, 'Hotel Guest');
  alias('nq_dagashi', 'npc_clerk', 1.04, 'Grandma Fumi'); alias('nq_drug', 'npc_attendant', 1.1, 'Pharmacist Ono'); alias('nq_books', 'npc3_net', 1.06, 'Mr. Hon'); alias('nq_gacha', 'npc3_kid', 1.0, 'Gacha Kid');
  /* v6.5.64: their own looks, matching their painted portraits */
  try { [['nq_udon', 'nq_udonY', 'npc_ramen'], ['nq_clerk', 'nq_clerkY', 'nq_haru'], ['nq_bandai', 'nq_bandaiY', 'npc_ramen'], ['nq_dagashi', 'nq_dagashiY', 'nami'], ['nq_drug', 'nq_drugY', 'kenta'], ['nq_books', 'nq_booksY', 'kenta'], ['nq_gacha', 'nq_gachaY', 'npc3_kid']].forEach(function (L) { nqOwnLook(L[0], L[1], L[2]); }); } catch (eOwn) {}
  /* ================= the new rooms, drawn in-engine once per entry ================= */
  var RW = 1280, RH = 900;
  function roomDef(k, n, mus, extra) { var id = 'c2_nq_' + k; C2R[k] = id;
    INT[id] = Object.assign({ id: id, n: n, w: RW, h: RH, src: 'world/nq_' + k + '.paint', tiles: 1, cell: 15, dg: 'c2', c2: k, deep: 1, safe: 1, mus: mus || 'c2night', nq: 1,
      open: [[90, 250, 1190, 850], [580, 850, 700, 900]], 'in': [640, 820, 3], back: [640, 820, 3], spots: [{ id: 'exit', r: [575, 850, 705, 900], at: [640, 870], face: 0 }] }, extra || {});
    INT[id].base = INT[id].block; TAGS_IN[id] = {}; return INT[id]; }
  var DOORS = { udon: UDON_DOOR, motors: MOTORS_DOOR, hotel: HOTEL_DOOR };
  Object.keys(DOORS).forEach(function (k) { DOORS[k].to = k; DOORS[k].out = [DOORS[k].at[0], DOORS[k].at[1] + 10]; C2W.doors['nq_' + k] = DOORS[k]; });
  roomDef('udon', 'Kitsune Udon', 'c2night', { block: [[190, 230, 1090, 415], [100, 250, 200, 420], [1100, 250, 1190, 330], [930, 560, 1110, 650], [930, 720, 1110, 810], [110, 560, 210, 640]],
    spots: [{ id: 'exit', r: [575, 850, 705, 900], at: [640, 870], face: 0 }, { id: 'nq_udon_order', r: [560, 300, 720, 415], at: [640, 455], face: 0, lab: 'Order' }] });
  roomDef('motors', 'Machi Motors', 'c2night', { block: [[120, 300, 440, 540], [480, 380, 600, 470], [110, 660, 280, 780], [820, 250, 1160, 395], [1110, 430, 1190, 560], [300, 250, 760, 300]],
    spots: [{ id: 'exit', r: [575, 850, 705, 900], at: [640, 870], face: 0 }, { id: 'nq_motors_shop', r: [900, 290, 1060, 395], at: [980, 430], face: 0, lab: 'Shop' }] });
  roomDef('hotel', 'Kitsune Hotel \u00b7 Lobby', 'c2night', { block: [[440, 250, 840, 362], [960, 250, 1190, 300], [130, 600, 330, 680], [350, 610, 450, 668], [880, 580, 1010, 690], [95, 250, 170, 340], [1120, 760, 1190, 850]],
    spots: [{ id: 'exit', r: [575, 850, 705, 900], at: [640, 870], face: 0 }, { id: 'nq_hotel_desk', r: [560, 260, 720, 362], at: [640, 400], face: 0, lab: 'Talk' }] });
  if (typeof c2DoorOf === 'function') { var door0 = c2DoorOf; c2DoorOf = function (k) { if (DOORS[k]) return DOORS[k]; return door0.apply(this, arguments); }; }
  if (typeof c2Surf === 'function') { var surf0 = c2Surf; c2Surf = function (x, y) { var k = c2Room(); if (k === 'udon' || k === 'hotel') return k === 'udon' ? 'wood' : 'stone'; if (k === 'motors') return 'concrete'; return surf0.apply(this, arguments); }; }
  /* town Enter spots (shown once the room is open) */
  [['nq_e_udon', UDON_DOOR, [840, 3140, 1090, 3322]], ['nq_e_motors', MOTORS_DOOR, [310, 3140, 530, 3322]], ['nq_e_hotel', HOTEL_DOOR, null]].forEach(function (a) { INT.c2_town.spots.push({ id: a[0], r: a[2] || a[1].r, at: a[1].at, face: 3, lab: 'Enter' }); if (!a[2]) TRANS[a[0]] = 1; else delete TRANS[a[0]]; }); delete INT.c2_town.G; /* v6.5.66 (t612u): udon + Machi are tapped on the shopfront itself (a generous rect around the door and the open window, no floating tag): tap, Ryo walks to the step and goes in. The door rect (UDON_DOOR.r) stays the wall slot. */
  function roomOpen(k) { if (!on()) return false; if (k === 'udon' || k === 'motors') return !!NS().udon; if (k === 'hotel') return (stg('cold') | 0) >= 3 || qDone('cold'); return false; }
  NQ.roomOpen = roomOpen;
  /* --- the painter --- */
  function plankWall(g, x, y, w, h, c1, c2, step) { g.fillStyle = c1; g.fillRect(x, y, w, h); for (var i = x; i < x + w; i += step) { g.fillStyle = ((i / step) | 0) % 2 ? c2 : c1; g.fillRect(i, y, step - 2, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i + step - 2, y, 2, h); } }
  function boards(g, x, y, w, h, c1, c2, bh) { for (var j = y, n = 0; j < y + h; j += bh, n++) { g.fillStyle = n % 2 ? c1 : c2; g.fillRect(x, j, w, bh); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, j + bh - 2, w, 2); for (var i = x + ((n * 97) % 220); i < x + w; i += 220) g.fillRect(i, j, 2, bh); } }
  function tiles(g, x, y, w, h, c1, c2, s) { for (var j = y, b = 0; j < y + h; j += s, b++) for (var i = x, a = 0; i < x + w; i += s, a++) { g.fillStyle = (a + b) % 2 ? c1 : c2; g.fillRect(i, j, s, s); } g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 1.5; for (var yy = y; yy <= y + h; yy += s) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } for (var xx = x; xx <= x + w; xx += s) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); } }
  function shellWalls(g, wallTop) { /* side walls, the front wall band with the doorway, the skirting */
    g.fillStyle = '#1b1820'; g.fillRect(0, 0, 90, RH); g.fillRect(RW - 90, 0, 90, RH); g.fillRect(0, 850, 580, 50); g.fillRect(700, 850, 580, 50);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(90, wallTop, RW - 180, 14);
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, RW - 180, 848); g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(580, 850, 120, 50);
    var vg = g.createRadialGradient(640, 520, 260, 640, 520, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,14,.38)'); g.fillStyle = vg; g.fillRect(0, 0, RW, RH); }
  function glowAt(g, x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function stool(g, x, y, c) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 18, 20, 6, 0, 0, 7); g.fill(); box(g, x - 3, y, 6, 18, '#3b2a22', 1, 2); g.beginPath(); g.ellipse(x, y, 19, 9, 0, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x - 5, y - 3, 7, 3, 0, 0, 7); g.fill(); }
  function bowl(g, x, y, s, c) { g.beginPath(); g.ellipse(x, y, 16 * s, 6 * s, 0, 0, 7); g.fillStyle = '#f2e8d6'; g.fill(); g.beginPath(); g.moveTo(x - 16 * s, y); g.quadraticCurveTo(x, y + 20 * s, x + 16 * s, y); g.fillStyle = c || '#b8332a'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(x, y, 16 * s, 6 * s, 0, 0, 7); g.stroke(); }
  function plant(g, x, y, s) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 4, 26 * s, 8 * s, 0, 0, 7); g.fill(); box(g, x - 18 * s, y - 30 * s, 36 * s, 34 * s, '#a0582e', 4);
    ['#2f6b3a', '#3f8a4a', '#2a5a33'].forEach(function (c, i) { for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + (k - 2) * 0.45 + i * 0.12; g.beginPath(); g.ellipse(x + Math.cos(a) * 26 * s, y - 40 * s + Math.sin(a) * 30 * s, 9 * s, 22 * s, a + Math.PI / 2, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } }); }
  function chair(g, x, y, c) { box(g, x - 22, y - 30, 44, 18, c, 4); box(g, x - 22, y - 14, 44, 28, shadeHex(c, -0.2), 4); }
  function shadeHex(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, f = function (c) { return Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); }; return 'rgb(' + f(r) + ',' + f(gg) + ',' + f(b) + ')'; }
  var PAINT = {};
  PAINT.udon = function (g) {
    boards(g, 90, 230, RW - 180, 620, '#6b4a33', '#74513a', 46);
    plankWall(g, 90, 0, RW - 180, 230, '#8a5a36', '#93623d', 34); g.fillStyle = '#3b2a22'; g.fillRect(90, 0, RW - 180, 18); g.fillRect(90, 212, RW - 180, 18);
    /* the menu plaques */
    var M = [['\u304b\u3051', 'KAKE'], ['\u304d\u3064\u306d', 'KITSUNE'], ['\u6708\u898b', 'TSUKIMI'], ['\u30ab\u30ec\u30fc', 'CURRY'], ['\u934b\u713c', 'NABEYAKI'], ['\u9ea6\u8336', 'BARLEY TEA']];
    M.forEach(function (m, i) { var x = 130 + i * 62 + (i > 2 ? 560 : 0); box(g, x, 34, 50, 120, '#efe2c4', 3); g.save(); g.translate(x + 25, 60); m[0].split('').forEach(function (ch, j) { jp(g, ch, 0, j * 22, 18, '#2a211c'); }); g.restore(); tx(g, m[1], x + 25, 146, 8, '#7b2a22', 900); });
    /* the kitchen doorway with the noren */
    g.fillStyle = '#20160f'; g.fillRect(560, 26, 160, 186); glowAt(g, 640, 150, 120, 'rgba(255,200,130,.28)');
    for (var k = 0; k < 4; k++) { var nx = 562 + k * 39.5; g.fillStyle = '#25407a'; g.beginPath(); g.moveTo(nx, 26); g.lineTo(nx + 37, 26); g.lineTo(nx + 37, 120); g.quadraticCurveTo(nx + 18, 126, nx, 120); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    jp(g, '\u3046', 601, 78, 30, '#f4efe2'); jp(g, '\u3069\u3093', 680, 78, 26, '#f4efe2');
    /* the kamidana + a paper lantern + the fox charm */
    box(g, 1110, 40, 70, 22, '#c9a06a', 3); box(g, 1128, 18, 34, 24, '#e9dfc8', 2); g.fillStyle = '#d6243a'; g.beginPath(); g.ellipse(1145, 120, 22, 30, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); jp(g, '\u72d0', 1145, 121, 18, '#2a0e0a');
    glowAt(g, 1145, 120, 90, 'rgba(255,150,90,.22)');
    /* behind the counter: the pot + the bowl shelf */
    box(g, 110, 250, 86, 160, '#5a3a26', 4); for (var s = 0; s < 3; s++) { g.fillStyle = '#3b2a22'; g.fillRect(114, 290 + s * 40, 78, 5); for (var b = 0; b < 3; b++) bowl(g, 128 + b * 24, 282 + s * 40, 0.6, ['#b8332a', '#2b3f73', '#3e6b4f'][b]); }
    box(g, 240, 236, 90, 60, '#6c6f76', 6); g.fillStyle = '#2a2b31'; g.fillRect(246, 236, 78, 10); g.strokeStyle = 'rgba(240,240,245,.45)'; g.lineWidth = 5; g.lineCap = 'round'; [[262, 228], [285, 222], [308, 230]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] - 8, p[1] - 16, p[0] + 8, p[1] - 26, p[0], p[1] - 42); g.stroke(); });
    /* the counter */
    box(g, 190, 298, 900, 44, '#c9a06a', 4); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(196, 302, 888, 6); box(g, 196, 338, 888, 76, '#6e4428', 3); for (var v = 214; v < 1080; v += 36) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(v, 342, 3, 70); }
    [330, 470, 820, 960].forEach(function (x, i) { bowl(g, x, 318, 0.9, ['#b8332a', '#2b3f73'][i % 2]); }); box(g, 610, 304, 22, 26, '#d6243a', 3); box(g, 640, 304, 22, 26, '#e0b23a', 3); box(g, 680, 306, 30, 24, '#7a5236', 3);
    for (var c = 0; c < 6; c++) { g.strokeStyle = '#d8c39a'; g.lineWidth = 2; g.beginPath(); g.moveTo(686 + c * 4, 300); g.lineTo(688 + c * 4, 312); g.stroke(); }
    for (var t = 260; t <= 1020; t += 110) stool(g, t, 452, '#c0392b');
    /* tables on the right, the water urn on the left */
    [[1020, 590], [1020, 750]].forEach(function (p) { chair(g, p[0] - 70, p[1] + 10, '#8a5a36'); chair(g, p[0] + 70, p[1] + 10, '#8a5a36'); box(g, p[0] - 52, p[1] - 30, 104, 62, '#c9a06a', 6); bowl(g, p[0] - 14, p[1] - 6, 0.7); });
    box(g, 120, 560, 80, 74, '#8e939c', 6); box(g, 138, 540, 44, 24, '#c9ccd2', 4); jp(g, '\u304a\u8336', 160, 600, 16, '#2a211c');
    glowAt(g, 640, 330, 380, 'rgba(255,190,120,.16)');
    shellWalls(g, 230);
  };
  PAINT.motors = function (g) {
    g.fillStyle = '#4c4f57'; g.fillRect(90, 230, RW - 180, 620); for (var i = 0; i < 40; i++) { var x = 120 + (i * 263) % 1040, y = 260 + (i * 151) % 560; g.fillStyle = 'rgba(20,20,26,' + (0.08 + (i % 4) * 0.03) + ')'; g.beginPath(); g.ellipse(x, y, 30 + (i % 5) * 12, 10 + (i % 3) * 5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#e0b23a'; g.fillRect(100, 560, 360, 8); g.fillRect(100, 300, 8, 268); g.fillRect(452, 300, 8, 268);
    /* the corrugated back wall + the sign + the pegboard */
    g.fillStyle = '#5d6b78'; g.fillRect(90, 0, RW - 180, 230); for (var x2 = 90; x2 < RW - 90; x2 += 14) { g.fillStyle = (x2 / 14) % 2 ? '#667585' : '#536170'; g.fillRect(x2, 0, 8, 230); }
    box(g, 130, 22, 300, 48, '#2a2b31', 4); tx(g, 'MACHI MOTORS', 280, 47, 26, '#f2ead6', 900); jp(g, '\u753a\u30e2\u30fc\u30bf\u30fc\u30b9', 280, 88, 14, '#f2ead6');
    box(g, 470, 30, 300, 170, '#b08a5a', 4); g.fillStyle = 'rgba(40,30,20,.5)'; for (var py = 44; py < 196; py += 14) for (var px = 484; px < 764; px += 14) g.fillRect(px, py, 2.5, 2.5);
    [[500, 60, 'w'], [560, 56, 'h'], [620, 64, 's'], [680, 58, 'w'], [730, 70, 'h'], [520, 130, 's'], [600, 128, 'w'], [690, 130, 's']].forEach(function (t) { g.strokeStyle = '#2a2b31'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] + (t[2] === 'h' ? 0 : 6), t[1] + 52); g.stroke(); g.strokeStyle = '#9aa1a8'; g.lineWidth = 4; g.stroke(); if (t[2] === 'h') box(g, t[0] - 12, t[1] - 6, 24, 14, '#c0392b', 3); if (t[2] === 'w') { g.beginPath(); g.arc(t[0], t[1], 8, 0, 7); g.lineWidth = 4; g.strokeStyle = '#9aa1a8'; g.stroke(); } });
    box(g, 800, 40, 120, 160, '#efe6d2', 3); tx(g, 'NOV', 860, 60, 14, '#c0392b', 900); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (var cy = 80; cy < 190; cy += 22) { g.beginPath(); g.moveTo(808, cy); g.lineTo(912, cy); g.stroke(); }
    box(g, 960, 40, 190, 26, '#3b3c43', 3); [990, 1030, 1070, 1110].forEach(function (cx2, j) { box(g, cx2 - 12, 66 - 34, 24, 34, ['#c0392b', '#2b7a82', '#e0b23a', '#3e6b4f'][j], 3); });
    /* the lift + the scooter */
    box(g, 130, 470, 300, 30, '#6c6f76', 4); box(g, 180, 500, 20, 50, '#3b3c43', 2); box(g, 360, 500, 20, 50, '#3b3c43', 2);
    function wheel(x, y) { g.beginPath(); g.arc(x, y, 34, 0, 7); g.fillStyle = '#1e1e22'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.fillStyle = '#9aa1a8'; g.fill(); g.stroke(); }
    wheel(190, 436); wheel(370, 436);
    g.beginPath(); g.moveTo(170, 430); g.quadraticCurveTo(180, 350, 250, 360); g.lineTo(330, 360); g.quadraticCurveTo(400, 360, 400, 430); g.closePath(); g.fillStyle = '#d6243a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke();
    box(g, 236, 340, 110, 22, '#2a211c', 8); g.beginPath(); g.moveTo(178, 400); g.lineTo(160, 320); g.lineTo(140, 316); g.lineWidth = 6; g.strokeStyle = '#9aa1a8'; g.stroke(); box(g, 128, 306, 28, 16, '#f2ead6', 5);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(260, 372, 70, 6);
    /* tyres + drums */
    for (var ty = 0; ty < 3; ty++) { g.beginPath(); g.ellipse(540, 450 - ty * 22, 52, 20, 0, 0, 7); g.fillStyle = '#26262b'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(540, 450 - ty * 22, 22, 8, 0, 0, 7); g.fillStyle = '#4c4f57'; g.fill(); }
    [[150, 690, '#2b7a82'], [235, 715, '#c0392b']].forEach(function (d) { box(g, d[0] - 34, d[1] - 60, 68, 76, d[2], 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(d[0] - 34, d[1] - 34, 68, 5); g.fillRect(d[0] - 34, d[1] - 10, 68, 5); g.beginPath(); g.ellipse(d[0], d[1] - 60, 34, 10, 0, 0, 7); g.fillStyle = shadeHex(d[2], 0.2); g.fill(); g.stroke(); });
    /* the counter, the register, the radio, the soda fridge */
    box(g, 820, 250, 340, 50, '#7a6a58', 4); box(g, 826, 296, 328, 96, '#4a4f57', 3); box(g, 880, 222, 62, 36, '#2a2b31', 4); box(g, 888, 228, 46, 14, '#7fc3c8', 2); box(g, 1020, 232, 74, 28, '#8a5a36', 4); g.beginPath(); g.arc(1040, 246, 8, 0, 7); g.fillStyle = '#2a211c'; g.fill(); g.fillStyle = '#e0b23a'; g.fillRect(1058, 240, 28, 4); g.fillRect(1058, 248, 20, 3);
    box(g, 1110, 410, 80, 150, '#e9eef2', 6); box(g, 1118, 420, 64, 120, '#9fd3e0', 3); for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 3; c2++) box(g, 1124 + c2 * 20, 428 + r2 * 28, 14, 22, ['#c0392b', '#2b7a82', '#e0b23a'][(r2 + c2) % 3], 2); glowAt(g, 1150, 480, 70, 'rgba(180,240,255,.20)');
    glowAt(g, 640, 120, 420, 'rgba(255,240,200,.10)');
    shellWalls(g, 230);
  };
  PAINT.hotel = function (g) {
    tiles(g, 90, 230, RW - 180, 620, '#e9e1d0', '#c9c2b4', 62);
    g.fillStyle = '#8f1f2a'; g.fillRect(586, 362, 108, 488); g.fillStyle = '#e0b23a'; g.fillRect(586, 362, 6, 488); g.fillRect(688, 362, 6, 488);
    plankWall(g, 90, 0, RW - 180, 230, '#5a3a26', '#61402b', 40); g.fillStyle = '#efe6d2'; g.fillRect(90, 0, RW - 180, 26); g.fillStyle = '#3b2a22'; g.fillRect(90, 212, RW - 180, 18);
    /* the key cubbies + the brass sign + two clocks */
    box(g, 480, 40, 320, 150, '#3b2a22', 4); for (var r = 0; r < 4; r++) for (var c = 0; c < 8; c++) { var x = 490 + c * 38.5, y = 48 + r * 34; box(g, x, y, 34, 30, '#2a1d15', 2, 2); if ((r * 8 + c) % 3) { g.strokeStyle = '#e0b23a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 17, y + 6); g.lineTo(x + 17, y + 18); g.stroke(); box(g, x + 12, y + 18, 10, 8, '#c9a06a', 2, 1.5); } }
    tx(g, 'KITSUNE HOTEL', 640, 212 - 6, 15, '#e0b23a', 900); [[380, 90, 'TOKYO'], [900, 90, 'NEW YORK']].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], 34, 0, 7); g.fillStyle = '#f4efe2'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#e0b23a'; g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(k[0], k[1]); g.lineTo(k[0], k[1] - 22); g.moveTo(k[0], k[1]); g.lineTo(k[0] + 14, k[1] + 6); g.stroke(); tx(g, k[2], k[0], k[1] + 50, 10, '#efe6d2', 900); });
    /* the elevators */
    [975, 1080].forEach(function (x) { box(g, x, 60, 96, 170, '#9aa1a8', 4); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 8, 66, 34, 160); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 48, 64); g.lineTo(x + 48, 228); g.stroke(); box(g, x + 30, 30, 36, 20, '#2a2b31', 3); tx(g, '\u25b2', x + 48, 41, 11, '#ffb347', 900); });
    box(g, 990, 238, 170, 22, '#2a2b31', 3); tx(g, 'GUESTS ONLY \u00b7 \u5bbf\u6cca\u8005\u5c02\u7528', 1075, 249, 10, '#f2ead6', 900);
    /* the front desk */
    box(g, 440, 286, 400, 30, '#e8e2d6', 4); g.fillStyle = 'rgba(160,150,140,.35)'; for (var m = 0; m < 6; m++) { g.beginPath(); g.moveTo(460 + m * 66, 290); g.quadraticCurveTo(490 + m * 66, 305, 470 + m * 66, 314); g.lineWidth = 1.5; g.strokeStyle = 'rgba(120,110,100,.45)'; g.stroke(); }
    box(g, 446, 312, 388, 52, '#5a3a26', 3); g.fillStyle = '#e0b23a'; g.fillRect(446, 330, 388, 4);
    g.beginPath(); g.arc(560, 286, 12, Math.PI, 0); g.fillStyle = '#e0b23a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.fillRect(558, 270, 4, 5);
    box(g, 600, 274, 70, 16, '#efe6d2', 2); box(g, 740, 252, 30, 34, '#a8782c', 3); g.beginPath(); g.moveTo(735, 252); g.lineTo(775, 252); g.lineTo(765, 232); g.lineTo(745, 232); g.closePath(); g.fillStyle = '#f2dfa6'; g.fill(); g.stroke(); glowAt(g, 755, 250, 60, 'rgba(255,220,150,.3)');
    /* the lounge: a green two-seater, the coffee table, plants */
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(230, 684, 110, 14, 0, 0, 7); g.fill();
    box(g, 130, 590, 200, 50, '#2f6b4f', 10); box(g, 122, 620, 26, 60, '#2a5f46', 8); box(g, 312, 620, 26, 60, '#2a5f46', 8); box(g, 146, 630, 84, 42, '#3a7d5d', 6); box(g, 230, 630, 84, 42, '#3a7d5d', 6);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(150, 598, 170, 6);
    box(g, 350, 612, 100, 54, '#5a3a26', 6); box(g, 370, 620, 30, 20, '#efe6d2', 2); box(g, 410, 622, 22, 22, '#f4efe2', 8);
    plant(g, 132, 330, 1.1); plant(g, 1155, 840, 1.1);
    /* the bellhop cart */
    g.strokeStyle = '#e0b23a'; g.lineWidth = 6; g.beginPath(); g.moveTo(890, 690); g.lineTo(890, 560); g.quadraticCurveTo(945, 520, 1000, 560); g.lineTo(1000, 690); g.stroke(); box(g, 880, 670, 130, 18, '#c9a06a', 4);
    box(g, 900, 610, 90, 60, '#8a3b2a', 6); box(g, 912, 570, 66, 42, '#2b3f73', 6); g.fillStyle = '#e0b23a'; g.fillRect(940, 600, 12, 6);
    glowAt(g, 640, 300, 420, 'rgba(255,230,180,.12)');
    shellWalls(g, 230);
  };
  var RCV = null, RKEY = '';
  function roomShow() { var I = W.inside, D = I && INT[I.id]; if (!D || !D.nq) return; var k = D.c2, m = document.getElementById('wimap'); if (!m) return;
    if (!RCV || RKEY !== k) { RCV = RCV || document.createElement('canvas'); var rw = D.w || RW, rh = D.h || RH; RCV.width = rw; RCV.height = rh; var g = RCV.getContext('2d'); g.clearRect(0, 0, rw, rh); try { if (typeof PAINT[k] === 'function') PAINT[k](g); /* v6566-rc: phase rooms (boat, gar) paint themselves */ } catch (e) { ev('world:nq:err:paint:' + k + ':' + (e && e.message)); } RKEY = k; RCV.complete = true; RCV.naturalWidth = D.w || RW; RCV.naturalHeight = D.h || RH; }
    RCV.id = 'nqRoom'; RCV.style.cssText = 'position:absolute;left:0;top:0;width:' + (D.w || RW) + 'px;height:' + (D.h || RH) + 'px;pointer-events:none;z-index:0'; if (RCV.parentNode !== m) m.insertBefore(RCV, m.firstChild); m.style.backgroundImage = 'none';
    try { SWC[D.src + '?v=' + BUILD] = RCV; } catch (eS) {} }
  function roomDrop() { var c = document.getElementById('nqRoom'); if (c) c.remove(); if (RCV) { RCV.width = 0; RCV.height = 0; RCV = null; RKEY = ''; } }
  var intGoN = intGo; intGo = function (id) { var r = intGoN.apply(this, arguments); try { if (INT[id] && INT[id].nq) roomShow(); else roomDrop(); } catch (e) { ev('world:nq:err:room:' + (e && e.message)); } return r; };
  var intExitN = intExit; intExit = function () { try { roomDrop(); } catch (e) {} return intExitN.apply(this, arguments); };
  NQ.PAINT = PAINT; NQ.roomShow = roomShow; NQ.H = { roomDef: roomDef, box: box, tx: tx, tiles: tiles, plankWall: plankWall, boards: boards, glowAt: glowAt, plant: plant, INK: INK, RW: RW, RH: RH, TRANS: TRANS, sitAdd: sitAdd }; /* v6.5.68 hotelroom: the Kitsune Hotel upper floor is built from the same painter kit */
  /* the people in the rooms */
  function roomPop(k) {
    if (k === 'udon') { var o = npc('nq_udon', 640, 272, Math.PI / 2); W.c2n.nq = o; }
    if (k === 'motors') { W.c2n.nq = npc('nq_mech', 980, 278, Math.PI / 2); }
    if (k === 'hotel') { W.c2n.nq = npc('nq_clerk', 640, 268, Math.PI / 2); sitAdd(); }
  }
  function sitAdd() { if (typeof SITR !== 'object' || SITR.c2_nq_hotel) return;
    SITR.c2_nq_hotel = { go: function (at) { c2Go('hotel', at); }, sofa: [130, 600, 330, 680], seat: { ryo: [149, 597], aoi: [192, 600] }, approach: { ryo: [149, 732], aoi: [192, 735] }, annex: 0,
      chat: [['aoi', 'A real hotel lobby. Marble and everything.'], ['ryo', 'We can\u2019t afford a single night here.'], ['aoi', 'We don\u2019t need one. Genji\u2019s floor is fine.'], ['ryo', '\u2026You ever think we should\u2019ve stayed home?'],
        ['aoi', 'Every night. Then I remember who sent the gray coats after the school.'], ['ryo', 'Yeah.'], ['aoi', 'Nails trusts us now. That\u2019s new.'], ['ryo', 'Don\u2019t get used to it. We\u2019re not Punks.'], ['aoi', 'No. We\u2019re the ones who finish it.'], ['ryo', 'Five more minutes on the nice couch, though.']] }; }
  /* ================= Nails' price, the counters, the shops ================= */
  function disc(c) { return Math.max(1, Math.round(c * 0.8)); }
  var NP = '<i class="nqnp">Nails\u2019 price</i>';
  /* the udon counter */
  var UDON_MENU = [
    { id: 'kake', n: 'Kake udon', jp: '\u304b\u3051', hp: 20, base: 12, cost: 10, st: 'kake' },
    { id: 'kitsune', n: 'Kitsune udon', jp: '\u304d\u3064\u306d', hp: 40, base: 22, cost: 18, st: 'kitsune' },
    { id: 'tsukimi', n: 'Tsukimi udon', jp: '\u6708\u898b', hp: 30, base: 16, cost: 13, st: 'tsukimi' },
    { id: 'curry', n: 'Curry udon', jp: '\u30ab\u30ec\u30fc', hp: 35, sp: 5, base: 19, cost: 15, st: 'curry' },
    { id: 'nabe', n: 'Nabeyaki udon', jp: '\u934b\u713c', full: 1, base: 24, cost: 19, st: 'nabe' },
    { id: 'mugi', n: 'Barley tea', jp: '\u9ea6\u8336', tea: 8, base: 6, cost: 5 }
  ];
  NQ.UDON_MENU = UDON_MENU;
  function priceHtml(it, nails) { return nails && it.base > it.cost ? '<s>\u00a5' + it.base + '</s> <b class="nqp">\u00a5' + it.cost + '</b>' : '\u00a5' + (nails ? it.cost : it.base); }
  function counterMenu(o) { /* o: { who, name, line, items, nails, buy } */
    var spMx = spM(), y = yen(), hpFull = SAVE.hp >= MAXHP, spFull = (SAVE.sp | 0) >= spMx;
    var rows = o.items.map(function (it) { var c = o.nails ? it.cost : it.base, poor = y < c, bagFull = it.bag && SAVE.heal.length >= hSlots(), full = it.bag ? bagFull : it.tea || it.spOnly ? spFull : it.both ? (hpFull && spFull) : it.sp ? (hpFull && spFull) : hpFull;
      var eff = it.bag ? HITEM[it.bag].ic + ' into your bag (+' + Math.round(HITEM[it.bag].pct * 100) + '% HP)' : it.tea || it.spOnly ? '+' + (it.tea || it.spOnly) + ' SP' : it.both ? '+' + it.hp + ' HP, +' + it.both + ' SP' : it.full ? 'full HP' : '+' + it.hp + ' HP' + (it.sp ? ', +' + it.sp + ' SP' : '');
      var why = full ? (it.bag ? ' (bag full)' : ' (full)') : poor ? ' (need \u00a5' + c + ')' : '';
      return [(it.jp ? '<span class="nqjp">' + it.jp + '</span> ' : '') + esc(it.n) + ' \u00b7 ' + eff + ' \u00b7 ' + priceHtml(it, o.nails) + why, function () { o.buy(it, c); }, it.hot ? 'hot' : '', poor || full]; });
    rows.push(['Later', null]);
    var head = ptFace(o.who, esc(o.name), IMG[PT[o.who]]) + '<div class="tw"><p class="q">\u201c' + esc(o.line) + '\u201d</p>' + (o.nails ? '<p class="nqnpl">' + NP + ' \u00b7 20% off on Nails\u2019 turf</p>' : '') +
      '<p class="vst"><span>HP <b>' + (SAVE.hp | 0) + '/' + MAXHP + '</b></span><span>SP <b>' + (SAVE.sp | 0) + '/' + spMx + '</b></span><span>\u00a5' + y + '</span></p></div>';
    dialog(head, rows); var d = document.getElementById('wdlg'); if (d) { d.classList.add('scene', 'nqmenu'); ptLift(d); d.querySelectorAll('button').forEach(function (b) { if (/<(s|b|span)[ >]/.test(b.textContent)) b.innerHTML = b.textContent; }); }
  }
  function applyVit(it) { var h0 = SAVE.hp | 0, s0 = SAVE.sp | 0, mx = spM();
    if (it.full) SAVE.hp = MAXHP; else if (it.hp) SAVE.hp = Math.min(MAXHP, h0 + it.hp);
    if (it.sp) SAVE.sp = Math.min(mx, s0 + it.sp); if (it.tea || it.spOnly) SAVE.sp = Math.min(mx, s0 + (it.tea || it.spOnly)); if (it.both) SAVE.sp = Math.min(mx, s0 + it.both);
    sv(); try { hud(); } catch (e) {} try { if (SAVE.hp > h0) vitFlo('hp', SAVE.hp - h0); if (SAVE.sp > s0) setTimeout(function () { vitFlo('sp', SAVE.sp - s0); }, 260); } catch (e2) {} }
  function udonBuy(it, c) {
    payYen(c); ev('world:nq:udon:buy:' + it.id + ':' + c);
    if (it.bag) { SAVE.heal.push(it.bag); sv(); sfx('place'); toast(HITEM[it.bag].ic + ' ' + HITEM[it.bag].n + ' in your bag.'); later(200, udonMenu); return; }
    if (it.tea) { applyVit(it); try { actPlay('drink', W.ryo); } catch (e) {} sfx('pl_heal', { gain: 0.45 }); later(700, udonMenu); return; }
    if (udonGame(it)) return;
    udonFx(it, function () { applyVit(it); later(300, udonMenu); });
  }
  /* v6.5.68-udon (Erik t774u): every bowl opens the BOIL / POUR / TOP prep and then the slurp game (EATG, the overlay at the end of the file), like the other shops' food.
   * The counter has already charged; the normal heal is applied and saved first (a reload mid-game keeps it) and the game settles it:
   * WIN = the bonus (nabeyaki is already full HP, so its win adds SP; the rest are 1.5x the heal), CLOSE MISS = the normal heal, BAD RUN = half the heal.
   * The old 2.6 s cut-in (udonFx) stays as the fallback if the overlay will not open. */
  function udonGame(it) {
    try {
      var id = it.id; if (!(typeof eatgOn === 'function' && typeof eatgHold === 'function' && typeof eatgCloseBag === 'function' && eatgOn(id))) return false;
      var h0 = SAVE.hp | 0, s0 = SAVE.sp | 0, mx = spM(), hp1 = it.full ? MAXHP : Math.min(MAXHP, h0 + (it.hp | 0)), sp1 = it.sp ? Math.min(mx, s0 + it.sp) : s0, add = Math.max(0, hp1 - h0), half = Math.ceil(add / 2);
      var winHp = it.full ? MAXHP : Math.min(MAXHP, h0 + Math.round(add * 1.5)), winSp = it.sp ? sp1 : (id === 'nabe' ? Math.min(mx, s0 + 6) : s0);
      var tg = { win: [winHp, winSp], close: [hp1, sp1], bad: [Math.min(MAXHP, h0 + half), s0] };
      function fmt(t) { var o = []; if (t[0] - h0 > 0) o.push(t[0] >= MAXHP ? 'FULL HP' : '+' + (t[0] - h0) + ' HP'); if (t[1] - s0 > 0) o.push('+' + (t[1] - s0) + ' SP'); return o.join('  ') || '+0 HP'; }
      var rows = { win: ['WIN', fmt(tg.win), it.full ? 'a full bowl' : '1.5x the normal heal'], close: ['CLOSE MISS', fmt(tg.close), 'the normal heal'], bad: ['BAD RUN', fmt(tg.bad), 'half of normal'] };
      SAVE.hp = hp1; SAVE.sp = sp1; sv(); try { hud(); } catch (eH) {}
      var b0 = W.busy; eatgCloseBag(); W.busy = true; W.path = []; eatgHold(true); ev('world:eatg:open:' + id);
      var ok = root.EATG.open({ item: id, who: typeof eatgWho === 'function' ? eatgWho() : 'ryo', hp0: h0, sp0: s0, maxhp: MAXHP, spmax: mx, rows: rows, bot: root.FFF_EATG_BOT, prep: root.FFF_UDON_PREP !== false,
        target: function (r) { var T = tg[r] || tg.close; return { hp: T[0], sp: T[1] }; },
        onEnd: function (res) { var T = tg[res] || tg.close; eatgHold(false); SAVE.hp = Math.min(MAXHP, T[0]); SAVE.sp = Math.min(mx, T[1]); sv(); try { hud(); } catch (eH2) {}
          try { if (SAVE.hp > h0) vitFlo('hp', SAVE.hp - h0); if (SAVE.sp > s0) setTimeout(function () { try { vitFlo('sp', SAVE.sp - s0); } catch (eF) {} }, 260); } catch (eV) {}
          W.busy = b0; W.path = []; W.cool = Math.max(W.cool || 0, 0.5); sfx('pl_heal', { gain: 0.6 }); ev('world:nq:eat:' + id); ev('world:eatg:' + id + ':' + res); later(300, udonMenu); } });
      if (!ok) { eatgHold(false); W.busy = b0; udonFx(it, function () { later(300, udonMenu); }); }
      return true;
    } catch (eG) { ev('world:nq:err:udongame:' + (eG && eG.message)); return false; }
  }
  function udonMenu() { counterMenu({ who: 'nq_udon', name: 'Oda-san', line: ['Sit. It\u2019s hot.', 'Kitsune\u2019s the house bowl.', 'Nabeyaki takes a minute. Worth it.'][(Math.random() * 3) | 0], items: UDON_MENU, nails: true, buy: udonBuy }); }
  NQ.udonMenu = udonMenu;
  /* ---- the slurp cut-in: a big hand-drawn bowl, chopsticks, noodles lifted to Ryo, ZURU ZURU (temporary rAF, ~2.4 s) ---- */
  function bowlArt(g, cx, cy, R, st, eaten) {
    g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, cy + R * 0.86, R * 1.05, R * 0.2, 0, 0, 7); g.fill();
    /* the bowl body (black lacquer, red inside) */
    g.beginPath(); g.moveTo(cx - R, cy); g.bezierCurveTo(cx - R, cy + R * 0.9, cx + R, cy + R * 0.9, cx + R, cy); g.closePath(); g.fillStyle = st === 'nabe' ? '#6b5a4a' : '#1d1a1e'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = st === 'nabe' ? '#8a7560' : '#b8332a'; g.fillRect(cx - R * 0.95, cy + 2, R * 1.9, 8);
    g.beginPath(); g.ellipse(cx, cy, R, R * 0.34, 0, 0, 7); g.fillStyle = st === 'curry' ? '#b8741a' : '#d9b77a'; g.fill(); g.lineWidth = 6; g.stroke();
    if (!eaten) {
      g.save(); g.beginPath(); g.ellipse(cx, cy, R * 0.92, R * 0.29, 0, 0, 7); g.clip();
      g.strokeStyle = '#f6efd8'; g.lineWidth = 9; g.lineCap = 'round'; for (var i = 0; i < 9; i++) { g.beginPath(); g.moveTo(cx - R + i * 22, cy - R * 0.2); g.bezierCurveTo(cx - R * 0.4 + i * 14, cy + R * 0.1, cx + i * 8, cy - R * 0.25, cx + R - i * 12, cy + R * 0.12); g.stroke(); }
      g.strokeStyle = 'rgba(42,33,28,.35)'; g.lineWidth = 1.5; for (var j = 0; j < 9; j++) { g.beginPath(); g.moveTo(cx - R + j * 22, cy - R * 0.2 + 4); g.bezierCurveTo(cx - R * 0.4 + j * 14, cy + R * 0.1 + 4, cx + j * 8, cy - R * 0.25 + 4, cx + R - j * 12, cy + R * 0.12 + 4); g.stroke(); }
      g.restore();
      /* toppings */
      if (st === 'kitsune' || st === 'nabe') { g.save(); g.translate(cx - R * 0.35, cy - R * 0.08); g.rotate(-0.25); box(g, -R * 0.32, -R * 0.13, R * 0.64, R * 0.26, '#c9842e', 8, 4); g.fillStyle = 'rgba(255,230,160,.5)'; g.fillRect(-R * 0.25, -R * 0.08, R * 0.4, 5); g.restore(); }
      if (st === 'tsukimi' || st === 'nabe') { g.beginPath(); g.ellipse(cx + R * 0.25, cy - R * 0.02, R * 0.24, R * 0.13, 0, 0, 7); g.fillStyle = '#fbf6ea'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(cx + R * 0.25, cy - R * 0.03, R * 0.09, 0, 7); g.fillStyle = '#f2a51a'; g.fill(); g.stroke(); }
      if (st === 'curry') { g.fillStyle = 'rgba(150,80,10,.55)'; g.beginPath(); g.ellipse(cx, cy, R * 0.7, R * 0.2, 0, 0, 7); g.fill(); [[-0.3, 0], [0.2, -0.05], [0.4, 0.06]].forEach(function (p) { box(g, cx + R * p[0] - 9, cy + R * p[1] - 7, 18, 14, '#e0892a', 3, 2.5); }); }
      /* naruto fishcake + scallions on every bowl */
      g.save(); g.translate(cx + R * 0.48, cy - R * 0.12); g.beginPath(); g.ellipse(0, 0, R * 0.15, R * 0.09, 0, 0, 7); g.fillStyle = '#fbf3f0'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.strokeStyle = '#e8508a'; g.lineWidth = 3.5; g.beginPath(); for (var a = 0; a < 12; a += 0.25) { var rr2 = a * R * 0.012; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.6); } g.stroke(); g.restore();
      g.fillStyle = '#5ea83a'; for (var k = 0; k < 8; k++) { g.beginPath(); g.ellipse(cx - R * 0.1 + (k % 4) * 16, cy + R * 0.08 + ((k / 4) | 0) * 9, 6, 4, 0, 0, 7); g.fill(); }
    } else { g.fillStyle = 'rgba(160,120,70,.45)'; g.beginPath(); g.ellipse(cx, cy + 4, R * 0.6, R * 0.14, 0, 0, 7); g.fill(); }
    g.restore();
  }
  function udonFx(it, done) {
    var ov = document.createElement('div'); ov.id = 'nqeat'; var cw = 640, ch = 480, c = document.createElement('canvas'); c.width = cw; c.height = ch; ov.appendChild(c); document.body.appendChild(ov); lockIn(true);
    var g = c.getContext('2d'), pt = new Image(), lead = (SAVE.act || 'ryo'), t0 = performance.now(), T = 2600, sl = 0;
    pt.src = IMG[lead + '_fig'] || IMG[PT[lead]] || ''; sfx('swirl');
    (function fr() {
      var t = performance.now() - t0, p = Math.min(1, t / T);
      g.clearRect(0, 0, cw, ch);
      /* speed-line burst, Naruto-style */
      var cx = cw / 2, cy = ch * 0.48; g.fillStyle = '#ffe9b8'; g.fillRect(0, 0, cw, ch);
      for (var i = 0; i < 48; i++) { var a = i / 48 * Math.PI * 2 + (t / 900), r0 = 120 + (i % 3) * 30; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a + 0.03) * 520, cy + Math.sin(a + 0.03) * 520); g.lineTo(cx + Math.cos(a - 0.03) * 520, cy + Math.sin(a - 0.03) * 520); g.closePath(); g.fillStyle = i % 2 ? 'rgba(255,170,80,.45)' : 'rgba(255,120,60,.25)'; g.fill(); }
      /* the eater, bobbing as he slurps */
      var bob = t > 500 && t < 2000 ? Math.sin(t / 70) * 4 : 0, sc = 1 + Math.min(1, t / 300) * 0.05;
      if (pt.complete && pt.naturalWidth) { var ph = 330 * sc, pw = ph * pt.naturalWidth / pt.naturalHeight; g.drawImage(pt, cx - pw / 2, 30 + bob, pw, ph); }
      /* the bowl, lifted chopsticks, the noodle strands going up */
      var eaten = t > 2050; bowlArt(g, cx, ch * 0.78, 150, it.st, eaten);
      if (t > 350 && t < 2050) { var lift = Math.min(1, (t - 350) / 300), top = ch * 0.78 - 30 - 170 * lift;
        g.strokeStyle = '#f6efd8'; g.lineWidth = 8; g.lineCap = 'round'; for (var n = 0; n < 5; n++) { g.beginPath(); g.moveTo(cx - 24 + n * 12, ch * 0.78 - 20); g.bezierCurveTo(cx - 40 + n * 18 + Math.sin(t / 60 + n) * 8, ch * 0.66, cx - 10 + n * 6, top + 60, cx - 6 + n * 4, top); g.stroke(); }
        g.strokeStyle = '#7a4a26'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + 120, top + 120); g.lineTo(cx - 20, top - 6); g.moveTo(cx + 132, top + 104); g.lineTo(cx - 8, top - 18); g.stroke(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
      /* steam */
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 6; for (var s = 0; s < 3; s++) { var sx = cx - 90 + s * 90, ph2 = (t / 600 + s * 0.3) % 1; g.globalAlpha = 1 - ph2; g.beginPath(); g.moveTo(sx, ch * 0.7 - ph2 * 60); g.bezierCurveTo(sx - 14, ch * 0.64 - ph2 * 80, sx + 14, ch * 0.6 - ph2 * 90, sx, ch * 0.54 - ph2 * 110); g.stroke(); } g.globalAlpha = 1;
      /* the SFX lettering */
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (t < 450) { var k1 = Math.min(1, t / 160); g.font = '900 ' + (44 * k1) + 'px ' + JPF; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('\u3044\u305f\u3060\u304d\u307e\u3059\uff01', cx, 60); g.fillStyle = '#fff'; g.fillText('\u3044\u305f\u3060\u304d\u307e\u3059\uff01', cx, 60); }
      if (t > 450 && t < 2050) { if (((t / 380) | 0) !== sl) { sl = (t / 380) | 0; sfx('whoosh_b', { gain: 0.3, rate: 1.6 }); }
        ['\u30ba\u30eb', '\u30ba\u30eb\u30c3'].forEach(function (w, j) { var jx = j ? cx + 190 : cx - 200, jy = 140 + j * 70 + Math.sin(t / 90 + j) * 6; g.save(); g.translate(jx, jy); g.rotate(j ? 0.18 : -0.18); g.font = '900 54px ' + JPF; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(w, 0, 0); g.fillStyle = j ? '#ff6a3a' : '#ffd23a'; g.fillText(w, 0, 0); g.restore(); }); }
      if (t > 2050) { var k2 = Math.min(1, (t - 2050) / 160); g.font = '900 ' + (40 * k2) + 'px ' + JPF; g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('\u3054\u3061\u305d\u3046\u3055\u307e\uff01', cx, 60); g.fillStyle = '#fff'; g.fillText('\u3054\u3061\u305d\u3046\u3055\u307e\uff01', cx, 60); }
      if (t < T) requestAnimationFrame(fr); else { ov.classList.add('out'); sfx('pl_heal', { gain: 0.6 }); later(260, function () { ov.remove(); lockIn(false); ev('world:nq:eat:' + it.id); done(); }); }
    })();
  }
  NQ.udonFx = udonFx;
  /* Machi Motors: medical tape, gauze, canned sodas. Tape/gauze at food-equivalent ¥3 base (GGD-49). */
  SHOPS.nq_motors = { n: 'Machi Motors', who: 'nq_mech', hi: 'Tape, gauze, cold cans. The bike stuff\u2019s not for kids.', nq: 1,
    items: [{ id: 'tape', k: 'herb', hb: 'tape', n: 'Medical Tape', base: 3, cost: 2, stock: 3, d: 'For a 20% dressing, with clean gauze.' }, { id: 'gauze', k: 'herb', hb: 'gauze', n: 'Gauze', base: 3, cost: 2, stock: 3, d: 'For a dressing. Craft with tape.' }, { id: 'can', k: 'soda', n: 'Canned soda', base: 3, cost: 2, stock: 3, d: 'Cold from the fridge. One soda in your bag.' }] };
  /* the Ginko stalls Nails' wins open */
  SHOPS.nq_gk1 = { n: 'Dagashi Fumi', who: 'nq_dagashi', hi: 'Ten yen candy. Well. One yen, for you.', items: [{ id: 'ram', k: 'soda', n: 'Ramune', cost: 3, stock: 3, d: 'Marble soda. One soda in your bag.' }, { id: 'candy', k: 'heal', h: 'candy', cost: 1, stock: 3 }] };
  SHOPS.nq_gk2 = { n: 'Ono Drugstore', who: 'nq_drug', hi: 'Tape and gauze. Don\u2019t tell me how.', items: [{ id: 'tape', k: 'herb', hb: 'tape', n: 'Medical Tape', base: 3, cost: 2, stock: 3, d: 'For a 20% dressing, with clean gauze.' }, { id: 'gauze', k: 'herb', hb: 'gauze', n: 'Gauze', base: 3, cost: 2, stock: 3, d: 'For a dressing. Craft with tape.' }] };
  SHOPS.nq_gk3 = { n: 'Hon\u2019s Used Books', who: 'nq_books', hi: 'Old fight manuals. Some of them even work.', nqBook: 1, items: [{ id: 'bkc', k: 'book', bk: 'common', n: 'Dog-eared manual', cost: 10, stock: 2, d: 'Open it: +1 ' + (typeof essName === 'function' ? essName() : 'essence') + '.' }, { id: 'bku', k: 'book', bk: 'uncommon', n: 'Rare fight manual', cost: 24, stock: 1, d: 'Open it: +3 ' + (typeof essName === 'function' ? essName() : 'essence') + '.' }] };
  SHOPS.nq_gk4 = { n: 'Gacha Corner', who: 'nq_gacha', hi: 'Turn the crank! Every capsule\u2019s a card!', items: [{ id: 'gc', k: 'card', rar: 'common', n: 'Capsule (common)', cost: 8, stock: 3 }, { id: 'gu', k: 'card', rar: 'uncommon', n: 'Gold capsule (uncommon)', cost: 20, stock: 1 }] };
  var GKS = { n1: 'nq_gk1', n2: 'nq_gk2', n3: 'nq_gk3', n4: 'nq_gk4' };
  (function ginkoSpots() { var D = INT.c2_arcade; if (!D || !root.FFF_GINKO) return; root.FFF_GINKO.stalls.forEach(function (s) { if (!GKS[s.id]) return; D.spots.push({ id: 'nq_gs_' + s.id, r: [s.x + 10, 200, s.x + s.w - 10, 300], at: [s.x + s.w / 2, 330], face: 0, lab: 'Shop' }); }); delete D.G; })();
  /* Nails' price in the shop list (struck base price, the red tag) */
  if (typeof c2Shop === 'function') { var shop0 = c2Shop; c2Shop = function (id) { var r = shop0.apply(this, arguments); try { var P = SHOPS[id], m = document.getElementById('wshop'); if (P && P.nq && m) { m.classList.add('nqshop');
      P.items.forEach(function (it) { if (!(it.base > it.cost)) return; var row = m.querySelector('.shit[data-i="' + it.id + '"]'); if (!row) return; var b = row.querySelector('button'); if (b && !b.disabled) b.innerHTML = '<s>\u00a5' + it.base + '</s> \u00a5' + it.cost; var t = row.querySelector('.shtx'); if (t && !t.querySelector('.nqnp')) t.insertAdjacentHTML('beforeend', NP); }); } } catch (e) {} return r; }; }
  /* used books: the book-opening animation on every buy */
  if (typeof shopBuy === 'function') { var buy0 = shopBuy; shopBuy = function (id, iid) { var P = SHOPS[id], it = P && P.items.find(function (q) { return q.id === iid; }); var ok = buy0.apply(this, arguments); try { if (ok && P && P.nqBook && it && it.k === 'book') bookFx(it); } catch (e) {} return ok; }; }
  function bookFx(it) {
    var ov = document.createElement('div'); ov.id = 'nqbook'; var cw = 560, ch = 420, c = document.createElement('canvas'); c.width = cw; c.height = ch; ov.appendChild(c); document.body.appendChild(ov);
    var g = c.getContext('2d'), t0 = performance.now(), T = 2300, rare = it.bk === 'uncommon', cov = rare ? '#7b2a22' : '#2b3f73', flips = 0, buffed = 0;
    sfx('deal');
    (function fr() {
      var t = performance.now() - t0, cx = cw / 2, cy = ch / 2 + 20, bw = 150, bh = 200; g.clearRect(0, 0, cw, ch);
      if (t > 900) { var gl = Math.min(1, (t - 900) / 400); var gr = g.createRadialGradient(cx, cy - 20, 0, cx, cy - 20, 240); gr.addColorStop(0, 'rgba(255,230,150,' + (0.75 * gl) + ')'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
        for (var r = 0; r < 14; r++) { var a = r / 14 * Math.PI * 2 + t / 1400; g.strokeStyle = 'rgba(255,240,190,' + (0.5 * gl) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * 120, cy - 20 + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a) * 220, cy - 20 + Math.sin(a) * 170); g.stroke(); } }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, cy + bh / 2 + 16, bw * 1.1, 16, 0, 0, 7); g.fill();
      /* the open pages (right + left), the cover swinging open, pages fluttering */
      var open = Math.min(1, Math.max(0, (t - 250) / 450));
      box(g, cx, cy - bh / 2, bw, bh, '#f4ecd8', 4, 4); g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2; for (var l = 0; l < 9; l++) { g.beginPath(); g.moveTo(cx + 16, cy - bh / 2 + 26 + l * 18); g.lineTo(cx + bw - 16, cy - bh / 2 + 26 + l * 18); g.stroke(); }
      if (open > 0.5) { box(g, cx - bw, cy - bh / 2, bw, bh, '#f4ecd8', 4, 4); g.save(); g.translate(cx - bw / 2, cy - 8); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(0, -30, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 40); g.moveTo(0, 6); g.lineTo(-30, -10); g.moveTo(0, 6); g.lineTo(34, 18); g.moveTo(0, 40); g.lineTo(-22, 74); g.moveTo(0, 40); g.lineTo(26, 70); g.stroke(); g.restore(); }
      var ang = open * Math.PI, sx = Math.cos(ang); g.save(); g.translate(cx, cy); g.scale(sx, 1); box(g, 0, -bh / 2, bw, bh, sx > 0 ? cov : '#e6dcc4', 4, 4); if (sx > 0.2) { g.strokeStyle = '#e0b23a'; g.lineWidth = 3; g.strokeRect(14, -bh / 2 + 14, bw - 28, bh - 28); g.scale(1 / Math.max(0.2, sx), 1); } g.restore();
      if (sx > 0.3) jp(g, rare ? '\u5965\u7fa9' : '\u62f3\u6cd5', cx + bw / 2 * sx, cy - 20, 30 * sx + 1, '#e0b23a');
      if (t > 700 && t < 1500) { var fl = ((t - 700) / 160) | 0; if (fl !== flips) { flips = fl; sfx('tick', { gain: 0.25 }); } var q = ((t - 700) % 160) / 160, pa = q * Math.PI; g.save(); g.translate(cx, cy); g.scale(Math.cos(pa), 1); box(g, 0, -bh / 2 + 4, bw - 6, bh - 8, '#fbf6ea', 3, 2); g.restore(); }
      if (t > 1100) { var k = Math.min(1, (t - 1100) / 220); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 ' + (30 * k) + 'px system-ui,sans-serif'; g.lineWidth = 8; g.strokeStyle = INK; var msg = '+' + (rare ? 3 : 1) + ' ' + (typeof essName === 'function' ? essName() : 'Essence'); g.strokeText(msg, cx, 46); g.fillStyle = rare ? '#ffd23a' : '#fff6ec'; g.fillText(msg, cx, 46); if (!buffed) { buffed = 1; sfx('buff'); } }
      if (t < T) requestAnimationFrame(fr); else { ov.classList.add('out'); later(260, function () { ov.remove(); }); }
    })();
  }
  NQ.bookFx = bookFx;
  /* the gacha corner: a capsule-opening beat (crank, drop, wobble, pop) before the card reveal; one short rAF, gone after */
  if (typeof dropSpot === 'function') { var drop0 = dropSpot; dropSpot = function (ids, from, done) { var it = NQ.capIt; NQ.capIt = null; if (it) { var a = arguments, self = this; try { return capFx(it, function () { drop0.apply(self, a); }); } catch (e) {} } return drop0.apply(this, arguments); }; }
  if (typeof shopBuy === 'function') { var buy1 = shopBuy; shopBuy = function (id, iid) { var P = SHOPS[id], it = P && P.items.find(function (q) { return q.id === iid; }); NQ.capIt = (id === 'nq_gk4' && it && it.k === 'card') ? it : null; try { return buy1.apply(this, arguments); } finally { NQ.capIt = null; } }; }
  function capFx(it, done) {
    var ov = document.createElement('div'); ov.id = 'nqcap'; var cw = 520, ch = 460, c = document.createElement('canvas'); c.width = cw; c.height = ch; ov.appendChild(c); document.body.appendChild(ov);
    var g = c.getContext('2d'), t0 = performance.now(), T = 2000, gold = it.rar === 'uncommon', fin = 0, ticks = -1, popped = 0, bounced = 0;
    var top = gold ? '#f2b630' : ['#e8413a', '#3a7bd8', '#3fb36a'][(Math.random() * 3) | 0], bot = '#f6efe2';
    var mx = 150, my = 70, GL = [[-34, 60, '#e8413a'], [8, 46, '#3a7bd8'], [40, 70, '#f2b630'], [-12, 86, '#3fb36a'], [24, 96, '#e8413a'], [-40, 100, '#f2b630'], [50, 104, '#3a7bd8']];
    function end() { if (fin) return; fin = 1; ov.classList.add('out'); later(220, function () { ov.remove(); }); done && done(); }
    ov.addEventListener('pointerdown', function () { if (performance.now() - t0 > 400) end(); });
    function capsule(x, y, r, open, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, r + 8, r * 0.9, 7, 0, 0, 7); g.fill();
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.closePath(); g.fillStyle = bot; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
      g.save(); g.translate(-open * r * 1.9, -open * r * 1.5); g.rotate(-open * 2.1); g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.closePath(); g.fillStyle = top; g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * 0.38, -r * 0.5, r * 0.22, r * 0.12, -0.6, 0, 7); g.fill(); g.restore();
      g.restore(); }
    sfx('deal');
    (function fr() { if (fin) return;
      var t = performance.now() - t0, cx = cw / 2; g.clearRect(0, 0, cw, ch);
      /* the machine: red body, glass dome of capsules, the crank, the chute */
      var fade = t > 900 ? Math.max(0, 1 - (t - 900) / 300) : 1;
      if (fade > 0) { g.save(); g.globalAlpha = fade;
        box(g, cx - 90, my + 140, 180, 170, '#d6302a', 10, 5); box(g, cx - 100, my + 300, 200, 24, '#8a1c18', 6, 4);
        g.beginPath(); g.arc(cx, my + 80, 92, 0, 7); g.fillStyle = 'rgba(200,230,255,.35)'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
        GL.forEach(function (q, i) { var jig = t < 600 ? Math.sin(t / 50 + i) * 3 : 0; g.beginPath(); g.arc(cx + q[0] + jig, my + q[1] + 10, 17, 0, 7); g.fillStyle = q[2]; g.fill(); g.lineWidth = 3; g.stroke(); });
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(cx - 46, my + 36, 18, 10, -0.7, 0, 7); g.fill();
        box(g, cx - 40, my + 180, 80, 28, '#fff3d6', 5, 3); jp(g, '\u30ac\u30c1\u30e3', cx, my + 195, 18, '#d6302a');
        g.beginPath(); g.arc(cx, my + 245, 26, 0, 7); g.fillStyle = '#f2b630'; g.fill(); g.lineWidth = 4; g.stroke();
        var ca = Math.min(1, t / 600) * Math.PI * 2; g.save(); g.translate(cx, my + 245); g.rotate(ca); g.fillStyle = '#fff6ec'; g.fillRect(-24, -6, 48, 12); g.strokeRect(-24, -6, 48, 12); g.restore();
        box(g, cx + 50, my + 276, 36, 30, '#2a211c', 6, 3);
        g.restore(); }
      var tk = Math.min(4, (t / 150) | 0); if (tk !== ticks && t < 620) { ticks = tk; sfx('tick', { gain: 0.3 }); }
      /* the capsule: out of the chute, a bounce to centre, a wobble, then it pops */
      if (t > 560) { var u = Math.min(1, (t - 560) / 420), x = cx + 68 + (0 - 68) * u, base = 300, y = my + 300 + (base - my - 300) * u - Math.abs(Math.sin(u * Math.PI * 2)) * 70 * (1 - u);
        if (u >= 1 && !bounced) { bounced = 1; sfx('place'); }
        var sc = t > 980 ? Math.min(1.5, 1 + (t - 980) / 500) : 0.6 + 0.4 * u, wob = t > 1000 && t < 1360 ? Math.sin((t - 1000) / 28) * 0.28 * (1 - (t - 1000) / 360) : 0, op = t > 1360 ? Math.min(1, (t - 1360) / 200) : 0;
        if (op > 0) { if (!popped) { popped = 1; sfx('buff'); }
          var gr = g.createRadialGradient(x, y - 30, 0, x, y - 30, 230); gr.addColorStop(0, gold ? 'rgba(255,215,90,' + 0.85 * op + ')' : 'rgba(255,245,215,' + 0.7 * op + ')'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
          for (var r2 = 0; r2 < 12; r2++) { var a2 = r2 / 12 * Math.PI * 2 + t / 900; g.strokeStyle = gold ? 'rgba(255,220,90,' + 0.7 * op + ')' : 'rgba(255,248,225,' + 0.6 * op + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + Math.cos(a2) * 70, y - 30 + Math.sin(a2) * 60); g.lineTo(x + Math.cos(a2) * (140 + 40 * op), y - 30 + Math.sin(a2) * (120 + 30 * op)); g.stroke(); }
          /* the folded card rising out of the shell */
          g.save(); g.translate(x + 6 * op, y - 30 - 96 * op); g.rotate(0.1 - 0.16 * op); g.scale(0.7 + 0.5 * op, 0.7 + 0.5 * op); box(g, -30, -42, 60, 84, gold ? '#2a1a08' : '#1d2540', 6, 4, INK); g.strokeStyle = gold ? '#f2b630' : '#e8e0c8'; g.lineWidth = 3; g.strokeRect(-22, -34, 44, 68); jp(g, '\u72d0', 0, 0, 26, gold ? '#f2b630' : '#fff6ec'); g.restore(); }
        capsule(x, y, 34 * sc, op, wob + (1 - u) * 3); }
      if (t < T) requestAnimationFrame(fr); else end();
    })();
  }
  NQ.capFx = capFx;
  /* the bathhouse counter (after the seal) */
  var SENTO_MENU = [{ id: 'soak', n: 'Hot soak', jp: '\u6e6f', hp: 40, both: 15, base: 12, cost: 9 }, { id: 'cmilk', n: 'Coffee milk', jp: '\u73c8\u7432\u725b\u4e73', spOnly: 25, base: 6, cost: 5 }, { id: 'fmilk', n: 'Fruit milk', jp: '\u30d5\u30eb\u30fc\u30c4\u725b\u4e73', hp: 15, base: 5, cost: 4 }];
  function sentoClosedTalk() { ev('world:nq:sento:closed'); talk([['nq_bandai', 'Can\u2019t heat the tubs while the Hustlers still hold this house. Come back when the block\u2019s quiet.']]); }
  NQ.sentoClosedTalk = sentoClosedTalk;
  function sentoMenu() { if (!E().seal_sento) { sentoClosedTalk(); return; } var gFree = !!(E().godaFate === 'help' && !W.godaSoak); /* v6.5.63 ch2-bond: G\u014dda's thanks, the first Hot soak of each visit is free */
    var sItems = gFree ? SENTO_MENU.map(function (m) { return m.id === 'soak' ? Object.assign({}, m, { cost: 0, base: 9 }) : m; }) : SENTO_MENU;
    counterMenu({ who: 'nq_bandai', name: 'Old Sato', line: gFree ? 'G\u014dda says the first soak is on the house.' : 'Water\u2019s hot again. First time in a year.', items: sItems, nails: true, buy: function (it, c) { if (gFree && it.id === 'soak') { W.godaSoak = 1; ev('world:nq:sento:godafree'); } payYen(c); ev('world:nq:sento:buy:' + it.id); if (it.id === 'soak') { soakFx(function () { applyVit(it); later(200, sentoMenu); }); return; } if (root.FFF_EATG_MILK && root.FFF_EATG_MILK(it, applyVit, function () { later(300, sentoMenu); })) return; /* v6.5.63-eat */ applyVit(it); try { actPlay('drink', W.ryo); } catch (e) {} sfx('pl_heal', { gain: 0.45 }); later(700, sentoMenu); } }); }
  function soakFx(done) { var ov = document.createElement('div'); ov.id = 'nqsoak'; ov.innerHTML = '<b>\u2668</b><i>Hot soak\u2026</i>'; document.body.appendChild(ov); lockIn(true); sfx('swirl'); later(1500, function () { ov.classList.add('out'); later(300, function () { ov.remove(); lockIn(false); done(); }); }); }
  NQ.sentoMenu = sentoMenu;
  /* Kissa Gekko: Nails' price after the seal */
  if (typeof root.c2GekkoShop === 'function' && root.GK_MENU) { var gk0 = root.c2GekkoShop; root.GK_MENU.forEach(function (it) { it.base0 = it.cost; });
    root.c2GekkoShop = function () { var nails = on() && !!E().seal_sento && nailsRun(); root.GK_MENU.forEach(function (it) { it.cost = nails ? disc(it.base0) : it.base0; }); var r = gk0.apply(this, arguments);
      try { if (nails) { var d = document.getElementById('wdlg'); if (d) { var tw = d.querySelector('.tw'); if (tw && !tw.querySelector('.nqnpl')) tw.insertAdjacentHTML('beforeend', '<p class="nqnpl">' + NP + ' \u00b7 20% off on Nails\u2019 turf</p>'); d.querySelectorAll('button').forEach(function (b) { root.GK_MENU.forEach(function (it) { var s0 = '\u00b7 \u00a5' + it.cost; if (b.textContent.indexOf(it.n) >= 0 && b.textContent.indexOf(s0) >= 0 && b.innerHTML.indexOf('<s>') < 0) b.innerHTML = b.innerHTML.replace(s0, '\u00b7 <s>\u00a5' + it.base0 + '</s> \u00a5' + it.cost); }); }); } } } catch (e) {} return r; }; }
  /* the hotel desk */
  function deskTalk() { var n = NS();
    if (qOn('cold') && (stg('cold') | 0) >= 3) { talk(VO.clerk,
      function () { qClose('cold'); sting('hotel', function () { ginko('Q3', 'drugstore'); setStg('paint', 0); qOpen('paint'); crewSync(); try { qBanner('NEW JOB', Q.paint.n, Q.paint.giver); } catch (e) {} }); }); return; }
    var gr = ['Lobby\u2019s yours. Sit a while.', 'Quiet night. Thanks to you.', 'The west wall looks better pink, I\u2019ll say that.'][((n.desk = (n.desk | 0) + 1)) % 3];
    if (root.FFF_HR && root.FFF_HR.desk) { try { if (root.FFF_HR.desk(gr)) return; } catch (eHR) { ev('world:hr:err:desk:' + (eHR && eHR.message)); } } /* v6.5.68 hotelroom: the greeting, then the room offer */
    talk([['nq_clerk', gr]]); }
  /* actions + tags + sig */
  if (typeof c2ActC === 'function') { var act0 = c2ActC; c2ActC = function (k, a) { try { if (on()) {
      if (a === 'nq_e_udon') { if (roomOpen('udon')) c2Enter('udon'); return true; } if (a === 'nq_e_motors') { if (roomOpen('motors')) c2Enter('motors'); return true; } if (a === 'nq_e_hotel') { if (roomOpen('hotel')) c2Enter('hotel'); return true; }
      if (a === 'nq_udon_order') { udonMenu(); return true; } if (a === 'nq_motors_shop') { c2Shop('nq_motors'); return true; } if (a === 'nq_hotel_desk') { deskTalk(); return true; }
      if (a === 'nq_bandai') { if (!E().seal_sento) { sentoClosedTalk(); return true; } sentoMenu(); return true; }
      var gm = /^nq_gs_(n\d)$/.exec(a); if (gm) { c2Shop(GKS[gm[1]]); return true; }
      if (/^nq_lore_/.test(a)) { loreLook(a.slice(8)); return true; }
    } } catch (e) { ev('world:nq:err:act:' + (e && e.message)); } return act0.apply(this, arguments); }; }
  function tagOk(id, key) { var a = key.split(':')[1] || '';
    if (a === 'nq_e_udon' || a === 'nq_e_motors') return false; /* v6.5.66: tapped on the shopfront, no floating tag */ if (a === 'nq_e_hotel') return roomOpen('hotel');
    var gm = /^nq_gs_(n\d)$/.exec(a); if (gm) { try { return root.FFF_GINKO.isOpen(gm[1]); } catch (e) { return false; } }
    if (a === 'nq_bandai') return !!E().seal_sento; if (/^nq_lore_/.test(a)) return nailsRun() || true; return true; }
  if (typeof c2Tags === 'function') { var tags0N = c2Tags; c2Tags = function (id, D) { var out = tags0N.apply(this, arguments); try { if (out && on()) out = out.filter(function (t) { return !t || !t.key || t.key.indexOf(':nq_') < 0 || tagOk(id, t.key); }); } catch (e) {} return out; }; }
  if (typeof c2Sig === 'function') { var sig0 = c2Sig; c2Sig = function () { var s = sig0.apply(this, arguments); try { if (on()) { var n = NS(); s += ':nq' + (n.udon ? 1 : 0) + (stg('cold') | 0) + (qDone('cold') ? 1 : 0) + (E().seal_sento ? 1 : 0) + (root.FFF_GINKO ? ['n1', 'n2', 'n3', 'n4'].map(function (q) { return root.FFF_GINKO.isOpen(q) ? 1 : 0; }).join('') : ''); } } catch (e) {} return s; }; }
  /* no ambush openers on contested ground before Four Corners (nobody's crew yet) */
  function noAmb(q) { try { if (!on() || E().run_fac || !inTown()) return false; var T = root.FFF_C2TURF, s = q && (q.s || q); if (!T || !s) return false; return !!((T.borderAt && T.borderAt(s.x, s.y)) || (T.contestAt && T.contestAt(s.x, s.y))); } catch (e) { return false; } }
  var ambN0 = ambStrike; ambStrike = function (q) { if (noAmb(q)) { var n0 = Date.now(); if (!NQ.ambT || n0 - NQ.ambT > 4000) { NQ.ambT = n0; say([['aoi', 'Contested street. Jump someone here and both gangs come for us.']]); } ev('world:nq:amb:refuse'); return; } return ambN0.apply(this, arguments); };
  /* ================= Kitsune-no-Yu: the walk-through (cel repaint, library-sized, Goda at the very back) =================
   * A U-shaped loop: genkan + bandai (bottom left) -> changing room -> the big bath hall (right) -> the steam corridor
   * -> the boiler room (top left), where Goda waits by the boiler and the seal sits on the boiler door.
   * Seven Look spots tell his story on the way (P5-style caption cards). Painted once on entry like the other rooms. */
  var SW_ = 2400, SH_ = 1400;
  var SD = INT.c2_sento, SL = C2LM.sento;
  var S_OPEN = [[90, 900, 780, 1340], [820, 900, 1580, 1340], [1620, 300, 2310, 1340], [820, 300, 1580, 820], [90, 300, 780, 820],
    [780, 1100, 820, 1220], [1580, 1100, 1620, 1220], [1580, 420, 1620, 540], [780, 420, 820, 540], [380, 1340, 500, 1400]];
  var S_BLOCK = [
    /* A: lockers, bandai */ [96, 930, 180, 1230], [600, 940, 780, 1040],
    /* B: basket shelves, bench, scale, milk fridge, massage chair */ [880, 900, 1300, 950], [1000, 1150, 1260, 1190], [1420, 930, 1500, 1010], [1500, 1180, 1576, 1330], [840, 1240, 930, 1330],
    /* C: the big tub, the small tub, the washing row, the crate */ [1700, 360, 2240, 600], [1700, 880, 1960, 1060], [2236, 700, 2310, 1320], [1640, 1180, 1740, 1260],
    /* D: pipes along the wall, laundry carts, coal sacks */ [820, 300, 1580, 340], [960, 560, 1080, 640], [1300, 600, 1420, 680], [1480, 720, 1576, 816],
    /* E: the boiler, the coal pile, his chair, the shrine */ [180, 300, 560, 400], [600, 640, 760, 790], [110, 690, 200, 780], [640, 320, 760, 380]];
  var S_HIDE = [[96, 1232, 190, 1290], [600, 1042, 780, 1090], [1000, 1192, 1260, 1240], [1640, 1262, 1740, 1310], [960, 642, 1080, 690], [1300, 682, 1420, 730], [600, 792, 760, 820]];
  function sentoSetup() {
    SD.w = SW_; SD.h = SH_; SD.tiles = 1; SD.open = S_OPEN; SD.block = S_BLOCK; SD.base = S_BLOCK; SD['in'] = [440, 1300, 3]; SD.back = [440, 1300, 3]; SD.nqSento = 1;
    SD.spots = [{ id: 'exit', r: [380, 1340, 500, 1400], at: [440, 1370], face: 0 },
      { id: 'nq_bandai', r: [600, 940, 780, 1040], at: [690, 1080], face: 0, lab: 'Counter' },
      { id: 'nq_lore_price', r: [300, 830, 440, 900], at: [370, 940], face: 0, lab: 'Look' },
      { id: 'nq_lore_photo', r: [1340, 830, 1460, 900], at: [1400, 940], face: 0, lab: 'Look' },
      { id: 'nq_lore_ledger', r: [1000, 1110, 1120, 1150], at: [1060, 1210], face: 0, lab: 'Look' },
      { id: 'nq_lore_fuji', r: [1900, 200, 2040, 300], at: [1970, 640], face: 0, lab: 'Look' },
      { id: 'nq_lore_crate', r: [1640, 1140, 1740, 1180], at: [1690, 1290], face: 0, lab: 'Look' },
      { id: 'nq_lore_valve', r: [1140, 230, 1260, 300], at: [1200, 380], face: 0, lab: 'Look' },
      { id: 'nq_lore_coat', r: [620, 260, 700, 300], at: [660, 420], face: 0, lab: 'Look' }];
    SL.block = S_BLOCK; SL.hide = S_HIDE; SL.bat = [400, 560]; SL.T = [400, 690]; SL.S = [600, 720]; SL.seal = [370, 250]; SL.sealAt = [370, 440];
    SL.guards = [['c2_hustler', 1200, 1080, 150], ['c2_hustler', 1960, 760, 170], ['c2_suit', 1200, 520, 150]];
    delete SD.G; TAGS_IN.c2_sento = {};
  }
  sentoSetup();
  var LORE = {
    price: { cap: 'KITSUNE-NO-YU \u00b7 SINCE 1958', sub: 'A notice over the prices', lines: [['', '<p class="dim">Adults \u00a54. Children \u00a52. Pasted across it, fresh brush ink: \u201cCLOSED TO REGULARS UNTIL FURTHER NOTICE. \u2014 G.\u201d</p>'], ['aoi', 'He locked out the old folks. The ones who\u2019ve come here forty years.'], ['ryo', 'And kept the Hustlers.']] },
    photo: { cap: 'WELCOME HOME \u00b7 1996', sub: 'A banner over the bath', lines: [['', '<p class="dim">A faded photo by the scale: a huge young man with a top-knot, a coal shovel on his shoulder, under a banner, \u201cWELCOME HOME, \u014cZEKI!\u201d The whole alley crowds round him, grinning.</p>'], ['ryo', 'Wait. Is that a sumo wrestler?'], ['aoi', 'In this bathhouse. Everybody in that picture is smiling.']] },
    ledger: { cap: 'THE LEDGER', sub: 'Names that owe', lines: [['', '<p class="dim">A ledger left open on the bench. Shop names down the alley, sums beside them. The last column says \u201cto G.\u201d</p>'], ['aoi', 'It started as bath fees. Now it\u2019s protection.'], ['ryo', 'Same handwriting the whole way down.']] },
    fuji: { cap: 'THE MOUNTAIN MURAL', sub: 'Repainted every spring', lines: [['', '<p class="dim">Mt. Fuji over blue water, the classic sent\u014d wall. A note taped at the edge: \u201cRepainted by G.D., spring.\u201d The paint is flaking.</p>'], ['aoi', 'He painted it himself. Every year.'], ['ryo', 'Not this year.']] },
    crate: { cap: 'THE GRAY CRATE', sub: 'Not bath supplies', lines: [['', '<p class="dim">A crate under a tarp by the tub. The same gray mark as the freight on the canal. Too heavy for towels.</p>'], ['aoi', 'The gray coat\u2019s goods. Stored where nobody looks.'], ['ryo', 'In a bathhouse full of old people.', { hype: 1 }]] },
    valve: { cap: 'THE PRESSURE LOG', sub: 'Red-lined every night', lines: [['', '<p class="dim">A clipboard on the pipe: pressure by date, every night past the red line. A city tag is wired to the gauge: \u201cCONDEMNED.\u201d Somebody keeps writing \u201cstill holding\u201d underneath.</p>'], ['aoi', 'This boiler should be cold. He\u2019s still running it.'], ['ryo', 'For who? The bath\u2019s empty.']] },
    coat: { cap: 'TWO COATS', sub: 'One hook', lines: [['', '<p class="dim">A Hustler jacket hangs over an old boiler-keeper\u2019s coat, patched at the elbows. Both are his size.</p>'], ['aoi', 'He was the bath man before he was a gang boss.'], ['ryo', 'Then he gets to pick which one he wears tonight.']] }
  };
  function loreLook(k) { var L = LORE[k]; if (!L) return; var n = NS(); n.lore = n.lore || {}; var first = !n.lore[k]; n.lore[k] = 1; sv(); ev('world:nq:lore:' + k);
    var ov = document.createElement('div'); ov.id = 'nqlore'; ov.innerHTML = '<div class="nql1"><b>' + esc(L.cap) + '</b></div><div class="nql2"><i>' + esc(L.sub) + '</i></div><em>' + Object.keys(n.lore).length + ' / ' + Object.keys(LORE).length + '</em>'; document.body.appendChild(ov); try { if (root.AUDIO && root.AUDIO.interactSfx) root.AUDIO.interactSfx({ gain: 0.8 }); } catch (eSfx) {}
    later(1100, function () { talk(L.lines, function () { ov.classList.add('out'); later(260, function () { ov.remove(); }); if (first && Object.keys(n.lore).length === Object.keys(LORE).length) say([['aoi', 'That\u2019s all of him. Now the boiler room.']]); }); }); }
  /* the painter */
  function sentoPaint(g) {
    g.fillStyle = '#17141b'; g.fillRect(0, 0, SW_, SH_);
    /* floors: A wood + stone genkan, B wood, C tiles, D concrete, E brick */
    boards(g, 90, 900, 690, 340, '#8a6440', '#936c47', 40); g.fillStyle = '#7d7f86'; g.fillRect(90, 1240, 690, 100); for (var gx = 90; gx < 780; gx += 60) { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(gx, 1240, 2, 100); } g.fillStyle = '#5a3a26'; g.fillRect(90, 1232, 690, 10);
    boards(g, 820, 900, 760, 440, '#9a7550', '#a27c56', 40);
    tiles(g, 1620, 300, 690, 1040, '#cfe3ea', '#b9d4de', 40);
    g.fillStyle = '#5b5e66'; g.fillRect(820, 300, 760, 520); for (var i = 0; i < 26; i++) { g.fillStyle = 'rgba(20,20,26,.12)'; g.beginPath(); g.ellipse(860 + (i * 211) % 700, 360 + (i * 97) % 440, 26 + (i % 4) * 9, 9, 0, 0, 7); g.fill(); }
    for (var by = 300, bn = 0; by < 820; by += 26, bn++) for (var bx = 90 - (bn % 2) * 30; bx < 780; bx += 60) { g.fillStyle = (bx + by) % 3 ? '#6b3d2e' : '#74443a'; g.fillRect(Math.max(90, bx), by, 58, 24); }
    /* the back wall: E boiler-room brick, D pipes, C the Fuji mural */
    for (var wy = 0, wn = 0; wy < 300; wy += 22, wn++) for (var wx = 90 - (wn % 2) * 26; wx < 780; wx += 52) { g.fillStyle = wn % 3 ? '#5a2f26' : '#64352b'; g.fillRect(Math.max(90, wx), wy, 50, 20); }
    plankWall(g, 820, 0, 760, 300, '#4a4f57', '#535861', 38);
    g.fillStyle = '#3a6fa0'; g.fillRect(1620, 0, 690, 300); var sky = g.createLinearGradient(0, 20, 0, 230); sky.addColorStop(0, '#7fb8e0'); sky.addColorStop(1, '#d8ecf5'); g.fillStyle = sky; g.fillRect(1640, 18, 650, 230);
    g.beginPath(); g.moveTo(1700, 230); g.lineTo(1965, 50); g.lineTo(2230, 230); g.closePath(); g.fillStyle = '#3c5f8f'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(1905, 92); g.lineTo(1965, 50); g.lineTo(2025, 92); g.lineTo(2000, 100); g.lineTo(1985, 88); g.lineTo(1965, 104); g.lineTo(1945, 88); g.lineTo(1930, 100); g.closePath(); g.fillStyle = '#f6f8fb'; g.fill(); g.lineWidth = 3; g.stroke();
    g.fillStyle = '#2f6b9a'; g.fillRect(1640, 200, 650, 48); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (var wv = 1650; wv < 2290; wv += 40) { g.beginPath(); g.arc(wv + 20, 214, 14, Math.PI, 0); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.35)'; [[1700, 40, 70], [2140, 60, 90]].forEach(function (c) { g.beginPath(); g.ellipse(c[0], c[1], c[2], 16, 0, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(200,190,170,.5)'; [[1760, 120], [2180, 160], [2060, 70], [1880, 190]].forEach(function (f) { g.beginPath(); g.arc(f[0], f[1], 9, 0, 7); g.fill(); });
    g.fillStyle = '#efe6d2'; g.fillRect(1620, 248, 690, 52); for (var tl = 1620; tl < 2310; tl += 30) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(tl, 248, 2, 52); }
    /* interior walls (south faces) */
    function wallH(x0, x1, y) { g.fillStyle = '#e9dfc8'; g.fillRect(x0, y, x1 - x0, 70); g.fillStyle = '#3b2a22'; g.fillRect(x0, y, x1 - x0, 12); g.fillRect(x0, y + 62, x1 - x0, 8); for (var p = x0; p < x1; p += 60) { g.fillStyle = 'rgba(60,40,30,.25)'; g.fillRect(p, y + 12, 3, 50); } }
    function wallV(x, y0, y1) { g.fillStyle = '#3b2a22'; g.fillRect(x, y0, 40, y1 - y0); g.fillStyle = '#4a352a'; g.fillRect(x + 6, y0, 28, y1 - y0); }
    wallH(90, 1580, 830);
    [[780, 300, 420], [780, 540, 830], [780, 900, 1100], [780, 1220, 1340], [1580, 300, 420], [1580, 540, 830], [1580, 900, 1100], [1580, 1220, 1340]].forEach(function (w) { wallV(w[0], w[1], w[2]); });
    wallV(780, 830, 900); wallV(1580, 830, 900);
    /* noren on the doorways */
    function noren(x, y, c, t) { for (var k = 0; k < 2; k++) { g.fillStyle = c; g.fillRect(x + 2 + k * 19, y, 17, 64); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + 2 + k * 19, y, 17, 64); } jp(g, t, x + 20, y + 30, 16, '#f4efe2'); }
    noren(780, 1100, '#25407a', '\u7537'); noren(1580, 1100, '#25407a', '\u6e6f'); noren(1580, 420, '#5a5e66', '\u84b8'); noren(780, 420, '#7b2a22', '\u706b');
    /* A: shoe lockers, the bandai, the price board */
    box(g, 96, 930, 84, 300, '#7a5236', 3); for (var lr = 0; lr < 10; lr++) for (var lc = 0; lc < 2; lc++) { box(g, 102 + lc * 38, 938 + lr * 29, 34, 25, '#a27a52', 2, 2); box(g, 112 + lc * 38, 946 + lr * 29, 14, 8, '#e9dfc8', 1, 1); tx(g, String(lr * 2 + lc + 1), 119 + lc * 38, 950 + lr * 29, 7, '#2a211c', 900); }
    box(g, 600, 940, 180, 100, '#6e4428', 4); box(g, 594, 932, 192, 22, '#c9a06a', 4); box(g, 650, 950, 80, 20, '#efe6d2', 2); jp(g, '\u756a\u53f0', 690, 960, 13, '#2a211c'); g.fillStyle = '#e0b23a'; g.beginPath(); g.arc(760, 944, 7, 0, 7); g.fill();
    box(g, 300, 838, 140, 54, '#efe2c4', 3); jp(g, '\u5165\u6d74\u6599', 370, 852, 14, '#7b2a22'); tx(g, 'ADULT \u00a54  CHILD \u00a52', 370, 876, 10, '#2a211c', 900);
    plant(g, 740, 1300, 0.9);
    /* B: basket shelves, the bench with the ledger, the old scale, milk fridge, massage chair */
    box(g, 880, 896, 420, 54, '#7a5236', 3); for (var bk = 0; bk < 7; bk++) for (var br = 0; br < 2; br++) { box(g, 888 + bk * 59, 900 + br * 24, 54, 21, '#5a3a26', 2, 2); g.fillStyle = '#c9a06a'; g.beginPath(); g.ellipse(915 + bk * 59, 914 + br * 24, 22, 6, 0, 0, 7); g.fill(); }
    box(g, 1340, 838, 120, 54, '#e9e1d0', 3); box(g, 1350, 846, 100, 38, '#8a7a62', 2); g.fillStyle = '#2a211c'; g.beginPath(); g.arc(1384, 860, 6, 0, 7); g.fill(); g.fillRect(1378, 866, 12, 14);
    box(g, 1000, 1150, 260, 40, '#b08a5a', 4); box(g, 1030, 1136, 70, 22, '#efe6d2', 2); g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = 1.5; for (var ll = 0; ll < 4; ll++) { g.beginPath(); g.moveTo(1036, 1141 + ll * 4); g.lineTo(1094, 1141 + ll * 4); g.stroke(); }
    box(g, 1420, 930, 80, 80, '#d8dde2', 6); g.beginPath(); g.arc(1460, 950, 22, 0, 7); g.fillStyle = '#f4efe2'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(1460, 950); g.lineTo(1474, 940); g.stroke();
    box(g, 1500, 1180, 76, 150, '#e9eef2', 6); box(g, 1508, 1190, 60, 120, '#cfe8ef', 3); for (var mb = 0; mb < 4; mb++) for (var mc = 0; mc < 3; mc++) { box(g, 1514 + mc * 18, 1196 + mb * 28, 12, 22, ['#8a5a36', '#f2c4cf', '#f4efe2'][mc], 2, 1.5); }
    box(g, 840, 1240, 90, 90, '#7b2a22', 14); box(g, 850, 1228, 70, 30, '#8f3a2e', 10);
    /* C: the big tub with steam, the small tub, the washing row, the crate */
    function tub(x, y, w, h) { box(g, x, y, w, h, '#efe6d2', 10, 4); var wt = g.createLinearGradient(0, y, 0, y + h); wt.addColorStop(0, '#6fb6d8'); wt.addColorStop(1, '#3d86b3'); rr(g, x + 14, y + 14, w - 28, h - 28, 8); g.fillStyle = wt; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (var r = 0; r < 4; r++) { g.beginPath(); g.ellipse(x + w * (0.25 + r * 0.17), y + h * (0.4 + (r % 2) * 0.2), 30, 7, 0, 0, Math.PI); g.stroke(); } }
    tub(1700, 360, 540, 240); tub(1700, 880, 260, 180);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 8; g.lineCap = 'round'; [[1800, 380], [1960, 370], [2120, 384], [1780, 900], [1890, 896]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[0] - 16, p[1] - 30, p[0] + 16, p[1] - 50, p[0], p[1] - 80); g.stroke(); });
    for (var ws = 0; ws < 6; ws++) { var wyy = 720 + ws * 100; box(g, 2244, wyy, 60, 60, '#c9ccd2', 4); box(g, 2252, wyy + 6, 44, 30, '#e6f2f6', 2); box(g, 2214, wyy + 40, 26, 18, '#e0b23a', 4); tx(g, '\u30b1\u30ed\u30ea\u30f3', 2227, wyy + 49, 6, '#c0392b', 900); box(g, 2190, wyy + 50, 22, 12, '#f4efe2', 4); }
    box(g, 1640, 1180, 100, 80, '#8e939c', 4); g.fillStyle = '#5a5e66'; g.beginPath(); g.moveTo(1636, 1190); g.lineTo(1744, 1176); g.lineTo(1748, 1230); g.lineTo(1640, 1246); g.closePath(); g.fill(); g.stroke(); box(g, 1670, 1206, 40, 20, '#c9ccd2', 2, 2); tx(g, '\u25a0', 1690, 1216, 12, '#5a5e66', 900);
    /* D: pipes + gauges + the valve log, laundry carts, coal sacks */
    for (var pp = 0; pp < 3; pp++) { g.fillStyle = ['#8a5a36', '#9aa1a8', '#7a5236'][pp]; g.fillRect(820, 240 + pp * 30, 760, 16); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(820, 240 + pp * 30, 760, 16); for (var jn = 860; jn < 1580; jn += 120) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(jn, 236 + pp * 30, 8, 24); } }
    [960, 1200, 1440].forEach(function (x) { g.beginPath(); g.arc(x, 200, 22, 0, 7); g.fillStyle = '#f4efe2'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3b3c43'; g.stroke(); g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 14, 188); g.stroke(); });
    box(g, 1160, 236, 80, 60, '#efe6d2', 3); g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = 1.5; for (var vl = 0; vl < 5; vl++) { g.beginPath(); g.moveTo(1168, 250 + vl * 9); g.lineTo(1232, 250 + vl * 9); g.stroke(); } g.fillStyle = '#c0392b'; g.fillText && tx(g, 'HOT', 1200, 244, 9, '#c0392b', 900);
    [[960, 560], [1300, 600]].forEach(function (c) { box(g, c[0], c[1], 120, 80, '#9aa1a8', 6); g.fillStyle = '#f4efe2'; for (var tw = 0; tw < 4; tw++) { rr(g, c[0] + 10 + tw * 26, c[1] - 14, 24, 22, 6); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } });
    for (var cs = 0; cs < 3; cs++) box(g, 1484 + (cs % 2) * 40, 730 + cs * 26, 56, 40, '#5a4a3a', 10);
    [[1000, 420, 120], [1350, 470, 140], [1150, 700, 110]].forEach(function (s) { var sg = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], s[2]); sg.addColorStop(0, 'rgba(245,247,250,.30)'); sg.addColorStop(1, 'rgba(245,247,250,0)'); g.fillStyle = sg; g.fillRect(s[0] - s[2], s[1] - s[2], s[2] * 2, s[2] * 2); });
    /* E: the boiler (with the seal door), the furnace glow, coal, his chair, two coats on a hook, the little shrine */
    box(g, 180, 120, 380, 280, '#3b3c43', 16, 5); box(g, 196, 140, 348, 70, '#4a4f57', 10); for (var rv = 210; rv < 540; rv += 30) { g.fillStyle = '#9aa1a8'; g.beginPath(); g.arc(rv, 216, 4, 0, 7); g.fill(); }
    box(g, 320, 210, 100, 120, '#2a2b31', 6, 4); g.fillStyle = '#e0b23a'; g.fillRect(410, 262, 8, 16);
    var fg = g.createRadialGradient(370, 360, 10, 370, 360, 220); fg.addColorStop(0, 'rgba(255,140,40,.55)'); fg.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = fg; g.fillRect(150, 140, 440, 440);
    box(g, 220, 330, 80, 50, '#1a1512', 6); g.fillStyle = '#ff8a2a'; g.fillRect(230, 342, 60, 26); g.fillStyle = '#ffd23a'; g.fillRect(244, 350, 32, 12);
    g.fillStyle = '#26262b'; g.beginPath(); g.moveTo(110, 780); g.quadraticCurveTo(150, 670, 200, 780); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#7a5236'; g.lineWidth = 6; g.beginPath(); g.moveTo(190, 700); g.lineTo(230, 640); g.stroke();
    box(g, 600, 640, 160, 150, '#5a3a26', 10); box(g, 612, 652, 136, 60, '#7b2a22', 8); box(g, 612, 716, 136, 60, '#8f3a2e', 8);
    box(g, 640, 236, 40, 10, '#7a5236', 2); box(g, 618, 246, 44, 70, '#e0892a', 6); box(g, 650, 248, 44, 66, '#6b6255', 6);
    box(g, 640, 320, 120, 30, '#c9a06a', 3); box(g, 680, 296, 40, 26, '#efe6d2', 2); jp(g, '\u795e', 700, 309, 12, '#7b2a22');
    shellWallsS(g);
  }
  function shellWallsS(g) { g.fillStyle = '#1b1820'; g.fillRect(0, 0, 90, SH_); g.fillRect(SW_ - 90, 0, 90, SH_); g.fillRect(0, 1340, 380, 60); g.fillRect(500, 1340, SW_ - 500, 60); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, SW_ - 180, 1338); }
  /* hook the shared room painter */
  PAINT.sento = sentoPaint;
  var SCV = null;
  function sentoShow() { var m = document.getElementById('wimap'); if (!m || m.dataset.int !== 'c2_sento') return;
    if (!SCV) { SCV = document.createElement('canvas'); SCV.width = SW_; SCV.height = SH_; try { (PAINT.sento || sentoPaint)(SCV.getContext('2d')); } catch (e) { ev('world:nq:err:sento:' + (e && e.message)); } SCV.complete = true; SCV.naturalWidth = SW_; SCV.naturalHeight = SH_; }
    SCV.id = 'nqSento'; SCV.style.cssText = 'position:absolute;left:0;top:0;width:' + SW_ + 'px;height:' + SH_ + 'px;pointer-events:none;z-index:0'; if (SCV.parentNode !== m) m.insertBefore(SCV, m.firstChild); m.style.backgroundImage = 'none';
    try { SWC[SD.src + '?v=' + BUILD] = SCV; } catch (eS) {} try { veilShow(); } catch (eV) {} }
  /* Persona-style fog: the far rooms stay dark until you walk round to them (static divs, one cheap check per frame while inside) */
  var VEIL = [{ r: [1610, 290, 2320, 1345], open: function (x, y) { return x > 1480; } },
    { r: [800, 290, 1600, 830], open: function (x, y) { return y < 830 && x < 1660 && x > 790; } }, { r: [80, 290, 800, 830], open: function (x, y) { return y < 830 && x < 790; } }];
  function veilShow() { var m = document.getElementById('wimap'); if (!m) return; var done = E().nqVeil || {};
    VEIL.forEach(function (v, i) { var d = document.getElementById('nqveil' + i); if (done[i]) { if (d) d.remove(); return; }
      if (!d) { d = document.createElement('div'); d.id = 'nqveil' + i; d.className = 'nqveil'; }
      d.style.cssText = 'position:absolute;left:' + v.r[0] + 'px;top:' + v.r[1] + 'px;width:' + (v.r[2] - v.r[0]) + 'px;height:' + (v.r[3] - v.r[1]) + 'px;z-index:8800;pointer-events:none;background:#0b0910;box-shadow:0 0 60px 40px #0b0910;transition:opacity .9s ease';
      if (d.parentNode !== m) m.appendChild(d); }); }
  function veilTick() { if (room() !== 'sento' || !W.ryo) return; var e = E(), x = W.ryo.x, y = W.ryo.y; e.nqVeil = e.nqVeil || {};
    for (var i = 0; i < VEIL.length; i++) { if (e.nqVeil[i] || !VEIL[i].open(x, y)) continue; e.nqVeil[i] = 1; sv(); var d = document.getElementById('nqveil' + i);
      if (d) { d.style.opacity = '0'; setTimeout(function (dd) { return function () { dd.remove(); }; }(d), 950); } try { sfx('whoosh'); } catch (eS) {} } }
  NQ.veilTick = veilTick;
  function sentoDrop() { ['nqveil0', 'nqveil1', 'nqveil2'].forEach(function (k) { var d = document.getElementById(k); if (d) d.remove(); }); var c = document.getElementById('nqSento'); if (c) c.remove(); if (SCV) { SCV.width = 0; SCV.height = 0; SCV = null; } }
  var intGoS = intGo; intGo = function (id) { var r = intGoS.apply(this, arguments); try { if (id === 'c2_sento') sentoShow(); else sentoDrop(); } catch (e) {} return r; };
  var intExitS = intExit; intExit = function () { try { sentoDrop(); } catch (e) {} return intExitS.apply(this, arguments); };
  function sentoPop() { if (E().seal_sento) { W.c2n.nqb = npc('nq_bandai', 690, 925, Math.PI / 2); } }
  NQ.loreLook = loreLook; NQ.sentoShow = sentoShow;
  /* the boiler-room meeting knows what you found on the way */
  (function () { if (typeof C2SC !== 'object') return; var A0 = C2SC.lm_sento, B0 = C2SC.lm_sento_out;
    var A1 = VO.goda, B1 = VO.godaOut;
    try { Object.defineProperty(C2SC, 'lm_sento', { configurable: true, get: function () { return nailsRun() ? pv(A1) : A0; }, set: function (v) { A0 = v; } });
      Object.defineProperty(C2SC, 'lm_sento_out', { configurable: true, get: function () { return nailsRun() ? pv(B1) : B0; }, set: function (v) { B0 = v; } }); } catch (e) {} })();
  /* ================= Kitsune-no-Yu, the back of the house: two more wings so the walk to Gōda is a real dungeon =================
   * Bath side (c2_sento): genkan -> changing room -> bath hall -> steam corridor. The boiler-room door is chained from inside.
   * Staff side (sentoU): laundry -> staff kitchen (Tome-baa, the key) -> storeroom -> stairwell (locked) -> upstairs.
   * Upstairs (sentoK): his tatami room -> the trophy corridor (guarded) -> the family altar (the hatch key) -> the drying deck -> the coal chute
   * down into the boiler room, where he waits. Each room gives one piece of who Gōda Daizō is. Painted once per entry, like the other rooms. */
  var WW = 2400, WH = 1400;
  var W_OPEN = [[90, 300, 1180, 820], [1220, 300, 2310, 820], [90, 900, 1180, 1340], [1220, 900, 2310, 1340], [1180, 1100, 1220, 1220], [1180, 420, 1220, 540], [1700, 820, 1820, 900], [380, 1340, 500, 1400]];
  /* the locked gaps (a cheap per-frame check pushes Ryo back while they are shut) */
  var GATES = {
    sentoU: [{ r: [1170, 410, 1230, 550], k: 'uKey', say: [['aoi', 'Stair door. Locked from this side.'], ['ryo', 'Somebody in this place has a key.']] }],
    sentoK: [{ r: [1690, 810, 1830, 910], k: 'kGuard', say: [['aoi', 'His boys are standing in the way.']], soft: 1 }, { r: [1170, 410, 1230, 550], k: 'kAltar', say: [['aoi', 'The deck door\u2019s padlocked. Brass. Old.'], ['ryo', 'Family stuff. Try the altar.']] }]
  };
  function wingDef(k, n, extra) { var D = roomDef(k, n, 'c2night', Object.assign({ open: W_OPEN, 'in': [440, 1290, 3], back: [440, 1290, 3] }, extra)); D.w = WW; D.h = WH; D.nqWing = 1; D.spots = D.spots.filter(function (s) { return s.id !== 'exit'; }); D.spots.unshift({ id: 'nq_w_back_' + k, r: [380, 1340, 500, 1400], at: [440, 1370], face: 0, lab: 'Back' }); return D; }
  var UB = [[100, 330, 520, 420], [620, 620, 860, 720], [100, 960, 330, 1060], [560, 1180, 900, 1260], [1240, 930, 1600, 1010], [1900, 1150, 2140, 1240], [1280, 330, 1720, 420], [1900, 560, 2100, 700], [1240, 600, 1380, 760], [900, 330, 1160, 400]];
  var KB = [[100, 330, 360, 420], [860, 940, 1160, 1080], [1240, 930, 1420, 1010], [1500, 930, 1680, 1010], [1760, 930, 1940, 1010], [2020, 930, 2200, 1010], [1600, 330, 1960, 420], [2120, 600, 2300, 760], [100, 960, 420, 1100], [700, 1100, 1000, 1220]];
  wingDef('sentoU', 'Kitsune-no-Yu \u00b7 Staff Side', { block: UB, spots: [
    { id: 'nq_lore_towels', r: [560, 1140, 900, 1180], at: [730, 1290], face: 0, lab: 'Look' },
    { id: 'nq_tome', r: [1880, 930, 2160, 1108], at: [2020, 1120], face: 0, lab: 'Talk' }, /* v6568-oldwoman: behind the 厨 noren; walk-up is in front of the curtain, north of the table */
    { id: 'nq_lore_loan', r: [1880, 520, 2120, 560], at: [2000, 760], face: 0, lab: 'Look' },
    { id: 'nq_lore_banzuke', r: [300, 230, 520, 300], at: [420, 470], face: 0, lab: 'Look' },
    { id: 'nq_w_up', r: [100, 300, 260, 330], at: [180, 460], face: 0, lab: 'Upstairs' }] });
  wingDef('sentoK', 'Kitsune-no-Yu \u00b7 Upstairs', { block: KB, spots: [
    { id: 'nq_lore_mirror', r: [860, 900, 1160, 940], at: [1010, 1160], face: 0, lab: 'Look' },
    { id: 'nq_lore_kesho', r: [1600, 230, 1960, 300], at: [1780, 480], face: 0, lab: 'Look' },
    { id: 'nq_lore_altar', r: [2120, 560, 2300, 600], at: [2060, 680], face: 1, lab: 'Look' },
    { id: 'nq_lore_deck', r: [500, 230, 800, 300], at: [650, 470], face: 0, lab: 'Look' },
    { id: 'nq_w_chute', r: [100, 300, 300, 420], at: [330, 480], face: 2, lab: 'Coal chute' }] });
  /* the bath side: a staff door in the steam corridor, the boiler-room doorway chained until you come down the chute */
  SD.spots.push({ id: 'nq_w_staff', r: [1440, 290, 1560, 340], at: [1500, 420], face: 0, lab: 'Staff only' });
  SD.spots.push({ id: 'nq_lore_chain', r: [800, 420, 830, 540], at: [880, 480], face: 2, lab: 'Look' });
  GATES.sento = [{ r: [770, 410, 830, 550], k: 'chute', say: [['', '<p class="dim">The boiler-room door is chained shut from the other side. Through the crack: coal dust and an orange glow.</p>'], ['aoi', 'There\u2019s a staff door back in the steam corridor.']] }];
  function gOpen(k) { var e = E(), w = e.nqW || {}; if (k === 'uKey') return !!w.uKey; if (k === 'kGuard') return !!(S().f.nq_k_0 && S().f.nq_k_1); if (k === 'kAltar') return !!w.kKey; if (k === 'chute') return !!w.chute || !!e.seal_sento; return true; }
  var GSAY = 0;
  function gateTick() { var k = room(), G = GATES[k]; if (!G || !W.ryo || busy()) return; var r = W.ryo;
    for (var i = 0; i < G.length; i++) { var g = G[i], q = g.r; if (r.x < q[0] || r.x > q[2] || r.y < q[1] || r.y > q[3] || gOpen(g.k)) continue;
      var cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, wide = q[2] - q[0] > q[3] - q[1]; if (wide) r.y = r.y < cy ? q[1] - 4 : q[3] + 4; else r.x = r.x < cx ? q[0] - 4 : q[2] + 4; W.path = []; try { place(r, 0); } catch (eP) {}
      var now = Date.now(); if (now - GSAY > 3500) { GSAY = now; if (g.say[0][0] === '') talk(g.say); else say(g.say); } return; } }
  NQ.gateTick = gateTick;
  /* the lore of the back of the house (adds to the bath side's seven) */
  Object.assign(LORE, {
    towels: { cap: 'THE REGULARS\u2019 TOWELS', sub: 'Washed this week', lines: [['', '<p class="dim">Shelves of white towels, each with a name stitched in blue thread. Mrs. Ueda. Old Hirata. The Saito twins. All washed, folded, dated this week. He still folds them every week, as if the door will open.</p>'], ['ryo', 'He locked them out\u2026 and he still washes their towels?'], ['aoi', 'Every week. For people he won\u2019t let in.']] },
    loan: { cap: 'THE LOAN', sub: 'A new boiler, on paper', lines: [['', '<p class="dim">A contract in a gray folder. \u201cBoiler parts, installation, and storage.\u201d Repayment: \u201cby storage of goods, and by collection.\u201d Signed: G\u014dda Daiz\u014d. The other signature is just a gray stamp. Storage means the crates in the basement. Collection means the Hustlers take the alley’s money.</p>'], ['aoi', 'Collection. That\u2019s the Hustlers\u2019 street money.'], ['ryo', 'He sold the gray coats his basement for a boiler.']] },
    banzuke: { cap: 'BANZUKE \u00b7 1993', sub: 'East \u00b7 \u014czeki', lines: [['', '<p class="dim">A framed ranking sheet in dense brush script. Near the top, East side, second rank: \u201c\u014czeki KITSUNEYAMA Daiz\u014d.\u201d Someone has touched the glass over the name so often it\u2019s clean.</p>'], ['ryo', '\u014czeki. That\u2019s one step under yokozuna.'], ['aoi', 'The bath man was the second-best wrestler in Japan.']] },
    mirror: { cap: 'THE COMB AND THE OIL', sub: 'Tied every morning', lines: [['', '<p class="dim">A low mirror, a wooden comb, a tin of binzuke oil, white paper cord. A thin futon rolled in the corner. One cup. One bowl.</p>'], ['aoi', 'He still ties his own top-knot. Thirty years after he retired.'], ['ryo', 'He lives up here. Alone.']] },
    kesho: { cap: 'THE APRON', sub: 'White fox on gold', lines: [['', '<p class="dim">A kesh\u014d-mawashi behind glass: gold silk, a white fox in the steam. Beside it, the last bout photo. He\u2019s on one knee, the knee in a brace. \u201cRetired, 1996.\u201d</p>'], ['ryo', 'One bad knee and it\u2019s over.'], ['aoi', 'Then he came home to shovel coal.']] },
    altar: { cap: 'KEEP THE WATER HOT', sub: 'Two letters on the altar', lines: [['', '<p class="dim">His father\u2019s photo, a cup of sake, a brass key. Under the incense, two letters. One in an old man\u2019s hand: \u201cDaiz\u014d. Keep the water hot for the street.\u201d One from the city: \u201cBOILER CONDEMNED. Close to the public by March.\u201d</p>'],
      ['aoi', '\u2026He didn\u2019t lock the old folks out to hurt them.'], ['aoi', 'The boiler could go any night. And the crates came with the money for a new one.'], ['ryo', 'So he shut the door on everybody he was trying to keep warm.'], ['aoi', 'And bathes alone. Keeping the fire. Waiting for parts the gray coats never send.'], ['ryo', 'Take the key. We\u2019re going down to talk to him.', { hype: 1 }]] },
    deck: { cap: 'THE DRYING DECK', sub: 'Lantern Alley, from above', lines: [['', '<p class="dim">Towels on the lines snap in the wind. Below, at the bathhouse door, a handful of old people sit on upturned buckets in the cold. Waiting. Like every night.</p>'], ['ryo', 'They\u2019re still waiting at the door.'], ['aoi', 'Then we open it for them.']] },
    chain: { cap: 'THE BOILER-ROOM DOOR', sub: 'Chained from inside', lines: [['', '<p class="dim">Heavy chain through the handles, padlocked on the far side. Through the crack: coal dust and an orange glow.</p>'], ['aoi', 'He\u2019s in there. The long way round, then.']] }
  });
  NQ.LORE_N = function () { return Object.keys(LORE).length; };
  /* the people: Tome-baa in the staff kitchen, bath boys guarding the kitchen and the trophy corridor */
  var WN = { npc: [] };
  function wingPop(k) { WN.npc.forEach(kill); WN.npc = []; var s = S(), w = E().nqW = E().nqW || {};
    if (k === 'sentoU') { var tg = !(s.f.nq_u_0 && s.f.nq_u_1); if (tg && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoU'))) { /* v6568-hpcurve: solo posts */ WN.npc.push(gd(H, 1380, 1140, 'nq_u_0')); WN.npc.push(gd(H, 1540, 1180, 'nq_u_1')); }
      var t = npc('nq_tome', 2020, 1016, Math.PI / 2); t.nqTome = 1; t.nqSit = 1; try { if (typeof celLoopOff === 'function') celLoopOff(t); waddle(t, 0, Math.PI / 2); } catch (eS) {} WN.npc.push(t);
      try { if (typeof NQ.facTomeNoren === 'function') { if (!NQ._tomeNoren) NQ._tomeNoren = NQ.facTomeNoren(); propEl(NQ._tomeNoren, 1925, 988, 1092, 'nq_tome_noren'); } } catch (eN) { ev('world:oldwoman:err:noren:' + (eN && eN.message)); } }
    if (k === 'sentoK' && !(s.f.nq_k_0 && s.f.nq_k_1) && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoK'))) { /* v6568-hpcurve: solo posts */ WN.npc.push(gd(H, 1720, 860, 'nq_k_0')); WN.npc.push(gd('c2_doorman', 1800, 870, 'nq_k_1')); } }
  function gd(id, x, y, key) { var g = npc(id, x, y, Math.PI / 2); g.nqGd = key; g.nqId = id; return g; }
  var WF = 0;
  /* v6.5.61: the lore reactions speak in the locked path (narration line stays shared) */
  Object.keys(VO.lore).forEach(function (k) { var L = LORE[k]; if (!L) return; var n0 = L.lines[0];
    try { Object.defineProperty(L, 'lines', { configurable: true, get: function () { return [n0].concat(pv(VO.lore[k])); } }); } catch (e) {} });
  function wingFightTick() { var k = room(); if ((k !== 'sentoU' && k !== 'sentoK') || busy() || WF || !W.ryo) return; var r = W.ryo, s = S();
    var gs = WN.npc.filter(function (g) { return g.nqGd && !g.gone && !s.f[g.nqGd]; }); if (!gs.length) return;
    var near = gs.some(function (g) { return Math.hypot(g.x - r.x, g.y - r.y) < 230; }); if (!near) return; WF = 1; lockIn(true); gs.forEach(function (g) { face(g, r.x, r.y); });
    var L = k === 'sentoU' ? pv(VO.guardU)
      : pv(VO.guardK);
    talk(L, function () { lockIn(false); var ids = gs.map(function (g) { return g.nqId; }), keys = gs.map(function (g) { return g.nqGd; }), nk = k === 'sentoU' ? 'nq_u' : 'nq_k';
      fight(ids, false, { dg: 'c2', dgk: keys[0], dgks: keys, nqk: nk, c2pos: gs.map(function (g) { return [g.nqId, g.x, g.y]; }) }); setTimeout(function () { WF = 0; }, 1500); }); }
  NQ.wingFightTick = wingFightTick;
  /* after a won wing fight (nqBack calls wingWon) */
  function wingWon(k) { WN.npc.forEach(function (g) { if (g.nqGd && S().f[g.nqGd]) kill(g); });
    if (k === 'nq_u') say([['aoi', 'Kitchen\u2019s clear. Somebody\u2019s behind the noren.']]);
    /* sun1 GGD-155: guardKWon is Kaneda's own defeat line. It plays once, and only once Kaneda (nq_k_1) is down;
     * a won fight against his Hustler alone (FFF_HPC solo posts, or the nqBack path) no longer replays it. */
    if (k === 'nq_k') { var s = S(), w = E().nqW = E().nqW || {}; if (!s.f.nq_k_1 || w.kWon) { ev('world:nq:kwon:skip:' + (s.f.nq_k_1 ? 'said' : 'up')); return; } w.kWon = 1; sv(); ev('world:nq:kwon'); whenFree(function () { ev('world:nq:kwon:talk'); talk(VO.guardKWon); }); /* after any post-fight banter already on screen */ } }
  NQ.wingWon = wingWon;
  function tomeTalk() { var w = E().nqW = E().nqW || {}, s = S();
    if (!(s.f.nq_u_0 && s.f.nq_u_1)) { talk([['nq_tome', 'Not now, dears. Not with those two at the door.']]); return; }
    if (w.uKey) { talk([['nq_tome', ['Go on up. Mind the third stair.', 'Tell him Tome says the miso\u2019s gone cold too.', 'He was such a big baby. Cried at every bout he won.'][((w.tome = (w.tome | 0) + 1)) % 3]]]); return; }
    talk(VO.tome,
      function () { w.uKey = 1; sv(); try { sfx('pickup'); } catch (e) {} toast('Stair key: the staff stairwell is open.'); }); }
  /* moving between the wings */
  function goWing(k, at) { if (typeof intFade === 'function') intFade(function () { c2Go(k, at); }); else c2Go(k, at); }
  function wingAct(a) {
    if (a === 'nq_w_staff') { goWing('sentoU', [440, 1290, 3]); return true; }
    if (a === 'nq_w_back_sentoU') { goWing('sento', [1500, 440, 2]); return true; }
    if (a === 'nq_w_up') { if (!E().nqW || !E().nqW.uKey) { say([['aoi', 'Locked.']]); return true; } goWing('sentoK', [440, 1290, 3]); return true; }
    if (a === 'nq_w_back_sentoK') { goWing('sentoU', [180, 480, 2]); return true; }
    if (a === 'nq_w_chute') { var w = E().nqW = E().nqW || {}; if (!w.deck) { say([['aoi', 'A coal chute. Straight down to the boiler.'], ['ryo', 'Look around first.']]); return true; }
      w.chute = 1; sv(); talk([['ryo', 'Down the chute?'], ['aoi', 'Down the chute.']], function () { try { sfx('whoosh'); } catch (e) {} goWing('sento', [300, 640, 1]); }); return true; }
    if (a === 'nq_tome') { tomeTalk(); return true; }
    return false; }
  var act2 = c2ActC; c2ActC = function (k, a) { try { if (on() && /^nq_(w_|tome)/.test(a || '') && wingAct(a)) return true; } catch (e) { ev('world:nq:err:wing:' + (e && e.message)); } return act2.apply(this, arguments); };
  /* the altar gives the hatch key; the deck lets you take the chute */
  var lore0 = loreLook; loreLook = function (k) { var w = E().nqW = E().nqW || {}; if (k === 'altar' && !w.kKey) { w.kKey = 1; sv(); later(400, function () { toast('Brass key: the deck door is open.'); }); } if (k === 'deck') { w.deck = 1; sv(); } return lore0.apply(this, arguments); };
  NQ.loreLook = loreLook;
  alias('nq_tome', 'npc_clerk', 0.88, 'Tome-baa'); try { nqOwnLook('nq_tome', 'nq_tomeY', 'nami'); IMG.nq_tome_sit = wUrl('nq_tomeY_sit'); if (typeof SHC !== 'undefined') SHC.nq_tome_sit = 4; if (typeof SHR !== 'undefined') SHR.nq_tome_sit = 4; if (typeof BW_IDS !== 'undefined') BW_IDS.nq_tome = 1; } catch (eOwn) {}
  /* v6568-oldwoman: Tome sits in the kitchen; her idle is slower than the default 260ms breath. Reuses celTick. */
  (function () {
    var cio0 = celIdleOf;
    celIdleOf = function (s) { if (s && s.nqSit && IMG.nq_tome_sit) return 'nq_tome_sit'; return cio0(s); };
    var cl0 = celLoop;
    celLoop = function (s, sh, row, o) {
      o = o || {};
      if (s && (s.nqTome || s.nqSit || (s.el && s.el.dataset && s.el.dataset.npc === 'nq_tome')) && (!o.ms || o.ms === 260)) {
        o = Object.assign({}, o, { ms: 520 });
      }
      return cl0(s, sh, row, o);
    };
  })();
  /* ---- the painters ---- */
  function wingShell(g, floorTop, floorBot) { g.fillStyle = '#17141b'; g.fillRect(0, 0, WW, WH);
    floorTop(g); floorBot(g);
    function wallH(x0, x1, y) { g.fillStyle = '#e9dfc8'; g.fillRect(x0, y, x1 - x0, 70); g.fillStyle = '#3b2a22'; g.fillRect(x0, y, x1 - x0, 12); g.fillRect(x0, y + 62, x1 - x0, 8); for (var p = x0; p < x1; p += 60) { g.fillStyle = 'rgba(60,40,30,.25)'; g.fillRect(p, y + 12, 3, 50); } }
    function wallV(x, y0, y1) { g.fillStyle = '#3b2a22'; g.fillRect(x, y0, 40, y1 - y0); g.fillStyle = '#4a352a'; g.fillRect(x + 6, y0, 28, y1 - y0); }
    wallH(90, 1700, 830); wallH(1820, 2310, 830); [[1180, 300, 420], [1180, 540, 830], [1180, 900, 1100], [1180, 1220, 1340]].forEach(function (w) { wallV(w[0], w[1], w[2]); });
    g.fillStyle = '#1b1820'; g.fillRect(0, 0, 90, WH); g.fillRect(WW - 90, 0, 90, WH); g.fillRect(0, 1340, 380, 60); g.fillRect(500, 1340, WW - 500, 60); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(90, 2, WW - 180, 1338);
    g.fillStyle = 'rgba(255,220,160,.10)'; g.fillRect(380, 1340, 120, 60); }
  function noren2(g, x, y, c, t, vert) { for (var k = 0; k < 2; k++) { if (vert) { g.fillStyle = c; g.fillRect(x, y + 2 + k * 60, 40, 56); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y + 2 + k * 60, 40, 56); } else { g.fillStyle = c; g.fillRect(x + 2 + k * 60, y, 56, 60); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x + 2 + k * 60, y, 56, 60); } } jp(g, t, x + (vert ? 20 : 60), y + (vert ? 60 : 30), 18, '#f4efe2'); }
  function chainX(g, x, y0, y1) { g.strokeStyle = '#9aa1a8'; g.lineWidth = 5; for (var y = y0; y < y1; y += 16) { g.beginPath(); g.ellipse(x, y, 6, 9, (y / 16) % 2 ? 0 : Math.PI / 2, 0, 7); g.stroke(); } box(g, x - 12, (y0 + y1) / 2 - 10, 24, 20, '#c9a032', 3, 2); }
  PAINT.sentoU = function (g) {
    wingShell(g, function (g) {
      /* back walls: U4 stairwell plaster + the banzuke, U3 storeroom concrete */
      plankWall(g, 90, 0, 1090, 300, '#6b5a48', '#74624f', 44); plankWall(g, 1220, 0, 1090, 300, '#55585f', '#5d6068', 40);
      boards(g, 90, 300, 1090, 520, '#7a5a3c', '#83613f', 36); g.fillStyle = '#6a6c72'; g.fillRect(1220, 300, 1090, 520); for (var i = 0; i < 30; i++) { g.fillStyle = 'rgba(20,20,26,.12)'; g.beginPath(); g.ellipse(1260 + (i * 173) % 1040, 340 + (i * 89) % 460, 30, 10, 0, 0, 7); g.fill(); }
      /* U4: the stairs going up (top left), the banzuke on the wall */
      for (var st = 0; st < 7; st++) box(g, 100, 300 - st * 26 + 30, 170, 26, st % 2 ? '#8a6440' : '#936c47', 2, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(100, 120, 170, 40); tx(g, '\u2191 2F', 185, 140, 16, '#f4efe2', 900);
      box(g, 300, 60, 220, 170, '#efe6d2', 4, 4); g.fillStyle = '#2a211c'; for (var c = 0; c < 18; c++) for (var r2 = 0; r2 < 9; r2++) if ((c * 7 + r2 * 3) % 5) g.fillRect(312 + c * 11, 74 + r2 * 16, 7, 10 - (r2 % 3)); box(g, 296, 56, 228, 178, 'rgba(0,0,0,0)', 4, 5, '#5a3a26'); g.fillStyle = '#c0392b'; g.fillRect(392, 74, 34, 6); jp(g, '\u5927\u95a2', 409, 98, 15, '#7b2a22');
      box(g, 620, 620, 240, 100, '#6e4428', 6); for (var sh = 0; sh < 4; sh++) box(g, 632 + sh * 56, 630, 48, 30, ['#efe6d2', '#d6c9a8', '#efe6d2', '#c9b48a'][sh], 3, 2); /* a shoe shelf */
      box(g, 900, 330, 260, 70, '#5a3a26', 4); for (var bt = 0; bt < 6; bt++) box(g, 910 + bt * 41, 300, 34, 40, '#8a7a62', 3, 2); /* buckets on a shelf */
      /* U3: gray crates under tarps, the gray folder on a desk */
      box(g, 1280, 330, 440, 90, '#8e939c', 5); for (var cr = 0; cr < 4; cr++) { box(g, 1290 + cr * 108, 300, 100, 70, '#9aa1a8', 4); box(g, 1320 + cr * 108, 324, 40, 18, '#c9ccd2', 2, 2); tx(g, '\u25a0', 1340 + cr * 108, 334, 12, '#55585f', 900); }
      box(g, 1240, 600, 140, 160, '#5a5e66', 6); g.fillStyle = '#4a4f57'; g.beginPath(); g.moveTo(1236, 610); g.lineTo(1384, 596); g.lineTo(1388, 700); g.lineTo(1240, 716); g.closePath(); g.fill(); g.stroke();
      box(g, 1900, 560, 200, 140, '#6e4428', 5); box(g, 1930, 540, 90, 30, '#8a8d94', 3, 2); jp(g, '\u5951\u7d04', 1975, 556, 13, '#2a2b31'); g.fillStyle = '#efe6d2'; g.fillRect(2030, 560, 50, 36); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 1.2; for (var ln = 0; ln < 5; ln++) { g.beginPath(); g.moveTo(2034, 566 + ln * 6); g.lineTo(2076, 566 + ln * 6); g.stroke(); }
      glowAt(g, 2000, 620, 260, 'rgba(255,230,180,.10)');
    }, function (g) {
      /* U1 laundry: tiles + the washers + towel shelves; U2 staff kitchen: boards + stove, table, noren */
      tiles(g, 90, 900, 1090, 440, '#cfd8dc', '#c2ccd1', 40); boards(g, 1220, 900, 1090, 440, '#9a7550', '#a27c56', 40);
      for (var m = 0; m < 3; m++) { box(g, 100, 960 + m * 0, 70 + 0, 100, '#e9eef2', 8); } box(g, 100, 960, 230, 100, '#e9eef2', 8); [150, 260].forEach(function (x) { g.beginPath(); g.arc(x, 1010, 30, 0, 7); g.fillStyle = '#9ec7d8'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); });
      box(g, 560, 1180, 340, 80, '#7a5236', 4); for (var tw = 0; tw < 6; tw++) for (var tr = 0; tr < 2; tr++) { box(g, 570 + tw * 54, 1150 + tr * 0, 48, 32, '#f6f3ec', 4, 2); g.fillStyle = '#2a3f7a'; g.fillRect(578 + tw * 54, 1168, 32, 3); }
      g.strokeStyle = '#5a3a26'; g.lineWidth = 3; g.beginPath(); g.moveTo(380, 940); g.lineTo(1120, 940); g.stroke(); for (var hg = 0; hg < 10; hg++) box(g, 400 + hg * 70, 940, 44, 70, hg % 3 ? '#f6f3ec' : '#dfe8ec', 3, 2);
      plant(g, 1120, 1300, 0.9);
      box(g, 1240, 930, 360, 80, '#5a3a26', 5); [1290, 1400, 1510].forEach(function (x) { g.beginPath(); g.arc(x, 960, 22, 0, 7); g.fillStyle = '#2a2b31'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }); box(g, 1380, 920, 50, 30, '#9aa1a8', 4, 2); /* the stove, a kettle */
      box(g, 1900, 1150, 240, 90, '#b08a5a', 6); box(g, 1960, 1160, 40, 30, '#f2e8d6', 10, 2); box(g, 2040, 1166, 30, 24, '#f2e8d6', 8, 2); /* the low table, a teapot, a cup */
      glowAt(g, 2020, 1180, 260, 'rgba(255,220,160,.14)');
      /* the way back to the steam corridor */
      noren2(g, 380, 1290, '#5a5e66', '\u84b8', false);
    });
  };
  PAINT.sentoK = function (g) {
    wingShell(g, function (g) {
      /* K4 the drying deck (open sky + towels on lines), K3 the altar room */
      var sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#1a2140'); sky.addColorStop(1, '#3a4a78'); g.fillStyle = sky; g.fillRect(90, 0, 1090, 300);
      for (var lt = 0; lt < 14; lt++) { g.fillStyle = ['#ffd27a', '#ff9a5a', '#fff0c0'][lt % 3]; g.fillRect(120 + lt * 74, 200 + (lt % 3) * 18, 26, 34); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(120 + lt * 74, 200 + (lt % 3) * 18, 26, 34); }
      g.fillStyle = '#d6dbe4'; [[200, 40], [700, 70], [1000, 30]].forEach(function (s) { g.beginPath(); g.arc(s[0], s[1], 3, 0, 7); g.fill(); });
      boards(g, 90, 300, 1090, 520, '#6a5a4a', '#73624f', 30);
      g.strokeStyle = '#3b2a22'; g.lineWidth = 3; [460, 620].forEach(function (y) { g.beginPath(); g.moveTo(380, y); g.lineTo(1140, y); g.stroke(); for (var t = 0; t < 9; t++) { box(g, 400 + t * 82, y, 52, 70, t % 2 ? '#f6f3ec' : '#e3edf2', 3, 2); g.fillStyle = '#2a3f7a'; g.fillRect(404 + t * 82, y + 54, 44, 4); } });
      box(g, 100, 330, 200, 90, '#3b3c43', 6); g.fillStyle = '#16141a'; g.fillRect(124, 346, 150, 56); tx(g, '\u77f3\u70ad', 200, 374, 16, '#9aa1a8', 900); /* the coal chute hatch */
      box(g, 500, 240, 300, 60, '#5a3a26', 4); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(510, 248, 280, 44); /* the rail where you look down */
      /* K3 the altar room: tatami, the butsudan, incense */
      tiles(g, 1220, 300, 1090, 520, '#c9b884', '#bfae7a', 90); plankWall(g, 1220, 0, 1090, 300, '#7a5a3c', '#83613f', 50);
      box(g, 2120, 600, 180, 160, '#2a1a12', 8, 4); box(g, 2140, 612, 140, 100, '#5a3a26', 6); box(g, 2180, 626, 60, 74, '#efe6d2', 3, 2); g.fillStyle = '#e0b23a'; g.fillRect(2160, 720, 100, 10); g.strokeStyle = 'rgba(230,230,240,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(2210, 720); g.bezierCurveTo(2200, 690, 2224, 670, 2212, 640); g.stroke();
      glowAt(g, 2200, 680, 220, 'rgba(255,190,120,.16)');
      /* the trophy shelf in the corridor back wall (K2 runs across the bottom) */
      box(g, 1600, 60, 360, 170, '#2a211c', 5); box(g, 1616, 74, 328, 142, '#e0b23a', 4); g.fillStyle = '#f6f3ec'; g.beginPath(); g.moveTo(1780, 96); g.lineTo(1820, 150); g.lineTo(1800, 196); g.lineTo(1760, 196); g.lineTo(1740, 150); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#f6f3ec'; g.beginPath(); g.moveTo(1752, 110); g.lineTo(1762, 92); g.lineTo(1770, 112); g.fill(); g.beginPath(); g.moveTo(1790, 112); g.lineTo(1800, 92); g.lineTo(1808, 110); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; for (var sm = 0; sm < 6; sm++) { g.beginPath(); g.arc(1650 + sm * 52, 200 - (sm % 2) * 20, 18, 0, 7); g.fill(); }
      box(g, 1600, 330, 360, 90, '#5a3a26', 4); [[1640, 'gold'], [1720, '#c9ccd2'], [1800, '#e0b23a'], [1880, '#b87333']].forEach(function (t) { box(g, t[0] - 18, 300, 36, 44, t[1] === 'gold' ? '#e0b23a' : t[1], 6, 2); box(g, t[0] - 24, 340, 48, 10, '#2a211c', 2, 2); });
    }, function (g) {
      /* K1 his tatami room; K2 the trophy corridor of photos */
      tiles(g, 90, 900, 1090, 440, '#c9b884', '#bfae7a', 110); g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = 3; for (var tx2 = 90; tx2 < 1180; tx2 += 220) { g.beginPath(); g.moveTo(tx2, 900); g.lineTo(tx2, 1340); g.stroke(); }
      box(g, 860, 940, 300, 140, '#5a3a26', 6); box(g, 900, 850, 90, 110, '#cfe3ea', 8, 3); box(g, 1020, 950, 60, 20, '#8a6440', 3, 2); box(g, 1100, 952, 30, 22, '#c9a032', 5, 2); /* the low mirror, comb, oil tin */
      box(g, 100, 960, 320, 140, '#efe6d2', 10); box(g, 110, 970, 300, 40, '#2a3f7a', 8, 2); /* a rolled futon */
      box(g, 700, 1100, 300, 120, '#6e4428', 6); box(g, 790, 1120, 40, 30, '#f2e8d6', 10, 2); box(g, 870, 1126, 34, 24, '#f2e8d6', 8, 2); /* one cup, one bowl */
      boards(g, 1220, 900, 1090, 440, '#7a5a3c', '#83613f', 36);
      for (var ph = 0; ph < 4; ph++) { var px = 1250 + ph * 260; box(g, px, 930, 180, 80, '#2a211c', 4); box(g, px + 10, 938, 160, 64, '#d8cdb4', 3, 2); g.fillStyle = '#3a2a1e'; g.beginPath(); g.ellipse(px + 70 + ph * 6, 978, 24, 22, 0, 0, 7); g.fill(); g.beginPath(); g.arc(px + 70 + ph * 6, 950, 10, 0, 7); g.fill(); tx(g, ['1988', '1991', '1993', '1996'][ph], px + 150, 990, 11, '#2a211c', 900); }
      noren2(g, 380, 1290, '#5a5e66', '\u4e0b', false);
    });
  };
  var wingPop0 = NQ.roomPopX; NQ.wingPop = wingPop;
  /* ---- Kitsune-no-Yu set dressing: every bathhouse room gets props, clutter, wall detail, signs, steam, wear and light.
   * Painted once into the room canvas when you walk in (the same one-shot painters as the rooms); nothing runs per frame. ---- */
  var DZ = {};
  (function () {
    function rng(s) { s = s | 0 || 1; return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
    function sh(g, x, y, w, h, a) { g.fillStyle = 'rgba(0,0,0,' + (a || 0.22) + ')'; g.beginPath(); g.ellipse(x + w / 2, y + h, w / 2 + 6, Math.max(6, h * 0.12), 0, 0, 7); g.fill(); }
    function glow(g, x, y, r, col) { g.save(); g.globalCompositeOperation = 'lighter'; var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
    function pool(g, x, y, rx, ry, col) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / rx); var gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
    function vig(g, x0, y0, x1, y1, a) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2; var gr = g.createRadialGradient(cx, cy, r * 0.35, cx, cy, r); gr.addColorStop(0, 'rgba(10,8,14,0)'); gr.addColorStop(1, 'rgba(10,8,14,' + a + ')'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore(); }
    function steam(g, x, y, r, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(250,252,255,' + a + ')'); gr.addColorStop(0.6, 'rgba(240,246,250,' + a * 0.45 + ')'); gr.addColorStop(1, 'rgba(240,246,250,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    function wisp(g, x, y, h, a) { g.save(); g.strokeStyle = 'rgba(255,255,255,' + (a || 0.45) + ')'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 14, y - h * 0.35, x + 14, y - h * 0.65, x - 2, y - h); g.stroke(); g.restore(); }
    function wear(g, x0, y0, x1, y1, n, seed, dark) { var R = rng(seed); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      for (var i = 0; i < n; i++) { var x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), k = R();
        if (k < 0.45) { g.fillStyle = 'rgba(' + (dark || '30,20,14') + ',' + (0.04 + R() * 0.06) + ')'; g.beginPath(); g.ellipse(x, y, 10 + R() * 22, 4 + R() * 8, (R() - 0.5) * 0.6, 0, 7); g.fill(); }
        else if (k < 0.8) { g.strokeStyle = 'rgba(' + (dark || '30,20,14') + ',.22)'; g.lineWidth = 1.5 + R() * 1.5; g.beginPath(); g.arc(x, y, 8 + R() * 18, R() * 6, R() * 6 + 0.8 + R()); g.stroke(); }
        else { g.strokeStyle = 'rgba(20,14,10,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); var cx = x, cy = y; for (var s = 0; s < 4; s++) { cx += (R() - 0.3) * 22; cy += (R() - 0.5) * 16; g.lineTo(cx, cy); } g.stroke(); } }
      g.restore(); }
    function sign(g, x, y, w, h, bg, j, js, jc, en, enc, tilt) { g.save(); g.translate(x, y); if (tilt) g.rotate(tilt); sh(g, -w / 2 + 3, -h / 2 + 4, w, h, 0.18); box(g, -w / 2, -h / 2, w, h, bg, 3, 2.5); if (j) jp(g, j, 0, en ? -h * 0.16 : 0, js, jc); if (en) tx(g, en, 0, h * 0.28, Math.max(7, js * 0.42), enc || jc, 900); g.restore(); }
    function tape(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(r || 0.5); g.fillStyle = 'rgba(240,230,190,.75)'; g.fillRect(-9, -4, 18, 8); g.restore(); }
    function paper(g, x, y, w, h, tilt, lines, col) { g.save(); g.translate(x, y); g.rotate(tilt || 0); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-w / 2 + 3, -h / 2 + 3, w, h); g.fillStyle = col || '#f1ead8'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 1.3; for (var i = 0; i < (lines || 4); i++) { g.beginPath(); g.moveTo(-w / 2 + 5, -h / 2 + 8 + i * 6); g.lineTo(w / 2 - 5 - (i % 2) * 8, -h / 2 + 8 + i * 6); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 10, h / 2); g.lineTo(w / 2, h / 2 - 10); g.fill(); tape(g, 0, -h / 2, 0.2); g.restore(); }
    function bulb(g, x, y, len, col) { g.strokeStyle = '#1b1820'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - len); g.lineTo(x, y - 10); g.stroke(); g.fillStyle = '#2a2b31'; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 8, y - 12); g.lineTo(x + 8, y - 12); g.lineTo(x + 18, y); g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x, y + 4, 6, 0, 7); g.fill(); glow(g, x, y + 4, 60, col || 'rgba(255,210,140,.35)'); }
    function bucket(g, x, y, s) { s = s || 1; sh(g, x - 16 * s, y - 8 * s, 32 * s, 12 * s, 0.2); g.beginPath(); g.moveTo(x - 17 * s, y - 18 * s); g.lineTo(x + 17 * s, y - 18 * s); g.lineTo(x + 13 * s, y + 4 * s); g.lineTo(x - 13 * s, y + 4 * s); g.closePath(); g.fillStyle = '#f2c230'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(x, y - 18 * s, 17 * s, 5 * s, 0, 0, 7); g.fillStyle = '#d9a91c'; g.fill(); g.stroke(); tx(g, '\u30b1\u30ed\u30ea\u30f3', x, y - 6 * s, 6.5 * s, '#c0392b', 900); }
    function stool(g, x, y, c) { sh(g, x - 16, y - 4, 32, 10, 0.2); box(g, x - 16, y - 18, 32, 10, c || '#e9eef2', 4, 2); g.fillStyle = INK; g.fillRect(x - 13, y - 8, 4, 10); g.fillRect(x + 9, y - 8, 4, 10); }
    function crate(g, x, y, w, h, lab) { sh(g, x, y, w, h, 0.25); box(g, x, y, w, h, '#8e939c', 4, 2.5); g.strokeStyle = 'rgba(40,42,48,.5)'; g.lineWidth = 2; g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + w - 6, y + h - 6); g.stroke(); box(g, x + w / 2 - 16, y + h / 2 - 8, 32, 16, '#c9ccd2', 2, 1.5); tx(g, lab || '\u25a0', x + w / 2, y + h / 2, 10, '#55585f', 900); }
    function cbox(g, x, y, w, h, t) { sh(g, x, y, w, h, 0.22); box(g, x, y, w, h, '#b88a56', 2, 2.5); g.fillStyle = '#d8c79a'; g.fillRect(x + w / 2 - 6, y, 12, h); g.strokeStyle = 'rgba(60,40,20,.4)'; g.lineWidth = 1.5; g.strokeRect(x + w / 2 - 6, y, 12, h); if (t) jp(g, t, x + w * 0.27, y + h / 2, Math.min(14, h * 0.35), '#5a3a26'); }
    function sack(g, x, y, s) { s = s || 1; sh(g, x - 24 * s, y - 10 * s, 48 * s, 14 * s, 0.25); g.beginPath(); g.moveTo(x - 24 * s, y + 2 * s); g.quadraticCurveTo(x - 30 * s, y - 30 * s, x - 8 * s, y - 36 * s); g.lineTo(x + 8 * s, y - 36 * s); g.quadraticCurveTo(x + 30 * s, y - 30 * s, x + 24 * s, y + 2 * s); g.closePath(); g.fillStyle = '#8a7a5a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9 * s, y - 34 * s); g.lineTo(x + 9 * s, y - 32 * s); g.stroke(); }
    function bottle(g, x, y, c, h) { h = h || 30; box(g, x - 6, y - h, 12, h, c, 3, 1.8); box(g, x - 3, y - h - 9, 6, 10, c, 2, 1.5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 3, y - h + 4, 2, h - 10); }
    function can(g, x, y, c, lie) { g.save(); g.translate(x, y); if (lie) g.rotate(1.4); box(g, -5, -14, 10, 14, c, 2, 1.5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-5, -10, 10, 2); g.restore(); }
    function butt(g, x, y, R) { for (var i = 0; i < 5; i++) { var a = R() * 6, d = R() * 26; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.5); g.rotate(R() * 3); g.fillStyle = '#f1ead8'; g.fillRect(-4, -1.5, 6, 3); g.fillStyle = '#d0883a'; g.fillRect(2, -1.5, 3, 3); g.restore(); } }
    function ash(g, x, y) { g.beginPath(); g.ellipse(x, y, 14, 6, 0, 0, 7); g.fillStyle = '#9aa1a8'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#5a5e66'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.fill(); g.fillStyle = '#f1ead8'; g.fillRect(x - 4, y - 3, 10, 2); g.fillRect(x - 8, y - 1, 8, 2); wisp(g, x + 4, y - 4, 26, 0.3); }
    function cards(g, x, y, seed) { var R = rng(seed); for (var i = 0; i < 7; i++) { g.save(); g.translate(x + (R() - 0.5) * 60, y + (R() - 0.5) * 22); g.rotate((R() - 0.5) * 1.6); box(g, -5, -8, 10, 16, '#2a211c', 1.5, 1); g.fillStyle = ['#c0392b', '#f4efe2', '#e0b23a', '#3c8d4a'][i % 4]; g.fillRect(-3, -6, 6, 12); g.restore(); } }
    function clock(g, x, y, r, h, m) { sh(g, x - r, y - r, r * 2, r * 2, 0.15); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f4efe2'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#5a3a26'; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(h) * r * 0.5, y - Math.cos(h) * r * 0.5); g.moveTo(x, y); g.lineTo(x + Math.sin(m) * r * 0.8, y - Math.cos(m) * r * 0.8); g.stroke(); }
    function cal(g, x, y, yr, xs) { sh(g, x - 22, y - 30, 44, 60, 0.15); box(g, x - 22, y - 30, 44, 60, '#f4efe2', 2, 2); g.fillStyle = '#c0392b'; g.fillRect(x - 22, y - 30, 44, 12); tx(g, yr, x, y - 24, 8, '#fff', 900); g.strokeStyle = 'rgba(40,30,20,.35)'; g.lineWidth = 1; for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { g.strokeRect(x - 19 + c * 8, y - 14 + r * 10, 7, 9); if (r * 5 + c < (xs || 0)) { g.strokeStyle = '#c0392b'; g.beginPath(); g.moveTo(x - 18 + c * 8, y - 13 + r * 10); g.lineTo(x - 13 + c * 8, y - 6 + r * 10); g.stroke(); g.strokeStyle = 'rgba(40,30,20,.35)'; } } }
    function fan(g, x, y) { sh(g, x - 18, y - 6, 36, 10, 0.22); g.fillStyle = INK; g.fillRect(x - 2, y - 50, 4, 50); g.beginPath(); g.ellipse(x, y, 16, 5, 0, 0, 7); g.fillStyle = '#3a6fa0'; g.fill(); g.beginPath(); g.arc(x, y - 62, 20, 0, 7); g.fillStyle = '#cfe3ea'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); for (var i = 0; i < 3; i++) { g.save(); g.translate(x, y - 62); g.rotate(i * 2.1); g.fillStyle = 'rgba(58,111,160,.7)'; g.beginPath(); g.ellipse(0, -10, 6, 10, 0, 0, 7); g.fill(); g.restore(); } g.strokeStyle = 'rgba(40,40,50,.6)'; g.lineWidth = 1; for (var j = -16; j <= 16; j += 6) { g.beginPath(); g.moveTo(x + j, y - 80); g.lineTo(x + j, y - 44); g.stroke(); } }
    function tv(g, x, y, s) { s = s || 1; sh(g, x - 34 * s, y - 10, 68 * s, 12, 0.25); box(g, x - 34 * s, y - 52 * s, 68 * s, 52 * s, '#6e4428', 5, 2.5); box(g, x - 28 * s, y - 46 * s, 44 * s, 38 * s, '#2f3a42', 8, 2); g.fillStyle = 'rgba(170,220,255,.25)'; g.fillRect(x - 24 * s, y - 42 * s, 18 * s, 6 * s); g.fillStyle = '#c9a032'; g.beginPath(); g.arc(x + 24 * s, y - 38 * s, 4 * s, 0, 7); g.arc(x + 24 * s, y - 24 * s, 4 * s, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4 * s, y - 52 * s); g.lineTo(x - 20 * s, y - 80 * s); g.moveTo(x + 4 * s, y - 52 * s); g.lineTo(x + 22 * s, y - 78 * s); g.stroke(); }
    function radio(g, x, y) { sh(g, x - 20, y - 6, 40, 8, 0.2); box(g, x - 20, y - 24, 40, 24, '#7b2a22', 4, 2); g.fillStyle = '#d8cdb4'; g.fillRect(x - 15, y - 19, 18, 14); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 1; for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - 15, y - 16 + i * 3.5); g.lineTo(x + 3, y - 16 + i * 3.5); g.stroke(); } g.fillStyle = '#e0b23a'; g.beginPath(); g.arc(x + 11, y - 12, 4, 0, 7); g.fill(); g.strokeStyle = INK; g.beginPath(); g.moveTo(x + 14, y - 24); g.lineTo(x + 26, y - 46); g.stroke(); }
    function towels(g, x, y, n, cols) { for (var i = 0; i < n; i++) { box(g, x - 22, y - 9 - i * 9, 44, 10, cols[i % cols.length], 4, 1.8); } }
    function zab(g, x, y, c) { sh(g, x - 22, y - 16, 44, 32, 0.12); box(g, x - 22, y - 18, 44, 34, c, 8, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x, y - 1, 2.5, 0, 7); g.fill(); }
    function mop(g, x, y) { bucketGray(g, x + 14, y); g.strokeStyle = '#a27c56'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x - 18, y - 72); g.stroke(); g.fillStyle = '#d8d2c2'; g.beginPath(); g.ellipse(x - 2, y - 6, 12, 7, 0.4, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
    function bucketGray(g, x, y) { sh(g, x - 16, y - 6, 32, 10, 0.2); g.beginPath(); g.moveTo(x - 16, y - 24); g.lineTo(x + 16, y - 24); g.lineTo(x + 12, y); g.lineTo(x - 12, y); g.closePath(); g.fillStyle = '#9aa1a8'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(x, y - 24, 16, 5, 0, 0, 7); g.fillStyle = '#5b6f7a'; g.fill(); g.stroke(); }
    function pipeV(g, x, y0, y1, c) { g.fillStyle = c || '#8a5a36'; g.fillRect(x - 7, y0, 14, y1 - y0); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 7, y0, 14, y1 - y0); for (var y = y0 + 30; y < y1; y += 70) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 10, y, 20, 7); } }
    function wheel(g, x, y, r) { g.strokeStyle = '#c0392b'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 3; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + Math.cos(i * 2.09) * r, y + Math.sin(i * 2.09) * r); g.lineTo(x - Math.cos(i * 2.09) * r, y - Math.sin(i * 2.09) * r); g.stroke(); } g.fillStyle = '#2a2b31'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    function rust(g, x, y, h) { var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(150,70,30,.45)'); gr.addColorStop(1, 'rgba(150,70,30,0)'); g.fillStyle = gr; g.fillRect(x - 4, y, 8, h); }
    function puddle(g, x, y, rx, ry) { g.fillStyle = 'rgba(160,200,220,.22)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.2, rx * 0.4, ry * 0.25, 0, 3.4, 5.6); g.stroke(); }
    function ext(g, x, y) { sh(g, x - 12, y - 6, 24, 10, 0.2); box(g, x - 11, y - 46, 22, 46, '#c0392b', 8, 2.5); box(g, x - 6, y - 56, 12, 10, '#2a2b31', 2, 1.5); g.fillStyle = '#f4efe2'; g.fillRect(x - 8, y - 32, 16, 12); jp(g, '\u6d88', x, y - 26, 9, '#c0392b'); }
    function prints(g, x0, y0, x1, y1, n, col) { for (var i = 0; i <= n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, o = (i % 2 ? 9 : -9); var a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x + Math.cos(a + 1.57) * o, y + Math.sin(a + 1.57) * o); g.rotate(a + 1.57); g.fillStyle = col; g.fillRect(-5, -9, 10, 7); g.fillRect(-5, 1, 10, 7); g.restore(); } }
    function geta(g, x, y, r, big) { var k = big ? 1.5 : 1; g.save(); g.translate(x, y); g.rotate(r || 0); for (var i = 0; i < 2; i++) { box(g, -9 * k + i * 20 * k, -16 * k, 16 * k, 32 * k, '#c9a06a', 4, 1.8); g.fillStyle = '#7b2a22'; g.fillRect(-3 * k + i * 20 * k, -12 * k, 4 * k, 10 * k); } g.restore(); }
    function chain(g, x, y0, y1) { g.save(); g.strokeStyle = '#9aa1a8'; g.lineWidth = 5; for (var y = y0; y < y1; y += 16) { g.beginPath(); g.ellipse(x, y, 6, 9, ((y - y0) / 16) % 2 ? 0 : Math.PI / 2, 0, 7); g.stroke(); } g.restore(); box(g, x - 13, (y0 + y1) / 2 - 11, 26, 22, '#c9a032', 3, 2); g.fillStyle = INK; g.fillRect(x - 2, (y0 + y1) / 2 - 3, 4, 8); }
    function beams(g, xs, y0, y1, a) { g.save(); g.globalCompositeOperation = 'lighter'; xs.forEach(function (x) { var gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,250,230,' + a + ')'); gr.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 90, y0); g.lineTo(x + 260, y1); g.lineTo(x + 130, y1); g.closePath(); g.fill(); }); g.restore(); }
    function cat(g, x, y) { sh(g, x - 26, y - 8, 52, 12, 0.2); g.fillStyle = '#e8a050'; g.beginPath(); g.ellipse(x, y - 8, 26, 15, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x + 20, y - 16, 11, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 13, y - 24); g.lineTo(x + 15, y - 34); g.lineTo(x + 21, y - 26); g.moveTo(x + 23, y - 26); g.lineTo(x + 29, y - 33); g.lineTo(x + 30, y - 22); g.fill(); g.stroke(); g.strokeStyle = '#b86a2a'; g.lineWidth = 3; for (var i = -12; i < 12; i += 8) { g.beginPath(); g.moveTo(x + i, y - 22); g.lineTo(x + i + 3, y - 14); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 17, y - 16, 2.5, 0.2, 2.9); g.arc(x + 25, y - 16, 2.5, 0.2, 2.9); g.stroke(); g.strokeStyle = '#e8a050'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 24, y - 6); g.quadraticCurveTo(x - 30, y + 8, x - 6, y + 4); g.stroke(); g.lineCap = 'butt'; }
    function shoji(g, x, y, w, h) { box(g, x, y, w, h, '#f1ead8', 2, 3, '#5a3a26'); g.strokeStyle = '#7a5236'; g.lineWidth = 2; for (var i = x + w / 4; i < x + w; i += w / 4) { g.beginPath(); g.moveTo(i, y); g.lineTo(i, y + h); g.stroke(); } for (var j = y + h / 5; j < y + h; j += h / 5) { g.beginPath(); g.moveTo(x, j); g.lineTo(x + w, j); g.stroke(); } }
    function frame(g, x, y, w, h, inner) { sh(g, x, y, w, h, 0.15); box(g, x, y, w, h, '#2a211c', 3, 2); box(g, x + 5, y + 5, w - 10, h - 10, '#d8cdb4', 2, 1.5); if (inner) inner(x + 5, y + 5, w - 10, h - 10); }
    function hand(g, x, y, s) { g.fillStyle = '#b02a2a'; g.beginPath(); g.ellipse(x, y + 4 * s, 9 * s, 11 * s, 0, 0, 7); g.fill(); for (var i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x - 7 * s + i * 4.6 * s, y - 9 * s - (i % 3 ? 2 : 0) * s, 2.2 * s, 6 * s, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x + 10 * s, y + 1 * s, 2.4 * s, 5 * s, -0.7, 0, 7); g.fill(); }
    function noboriF(g, x, y0, y1, t, c) { g.fillStyle = '#5a3a26'; g.fillRect(x - 2, y0 - 10, 4, y1 - y0 + 10); box(g, x + 2, y0, 34, y1 - y0 - 20, c, 2, 2); var step = (y1 - y0 - 30) / t.length; for (var i = 0; i < t.length; i++) jp(g, t[i], x + 19, y0 + 16 + i * step, 15, '#f4efe2'); }
    function lantern(g, x, y, t) { glow(g, x, y, 90, 'rgba(255,180,90,.30)'); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(x, y, 16, 22, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(x - 10, y - 24, 20, 5); g.fillRect(x - 10, y + 19, 20, 5); if (t) jp(g, t, x, y, 13, '#f4efe2'); }
    DZ.h = { rng: rng, sh: sh, glow: glow, pool: pool, vig: vig, steam: steam, wisp: wisp, wear: wear, sign: sign, paper: paper, bulb: bulb, bucket: bucket, stool: stool, crate: crate, cbox: cbox, sack: sack, bottle: bottle, can: can, butt: butt, ash: ash, cards: cards, clock: clock, cal: cal, fan: fan, tv: tv, radio: radio, towels: towels, zab: zab, mop: mop, bucketGray: bucketGray, pipeV: pipeV, wheel: wheel, rust: rust, puddle: puddle, ext: ext, prints: prints, geta: geta, chain: chain, beams: beams, cat: cat, shoji: shoji, frame: frame, hand: hand, nobori: noboriF, lantern: lantern, tape: tape };
  })();
  /* ---- the bath side ---- */
  (function () { var H = DZ.h;
    function dressSento(g) { var R = H.rng(77), e = E(), w = e.nqW || {};
      /* A · genkan: muddy geta prints, the closed sign, a bench the crew lounge on, the pink phone, slippers, a pendant lamp */
      H.wear(g, 90, 900, 780, 1240, 46, 11); H.wear(g, 90, 1240, 780, 1340, 18, 12, '20,20,24');
      g.fillStyle = '#7b2a22'; g.fillRect(382, 1252, 116, 84); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(382, 1252, 116, 84); g.fillStyle = 'rgba(0,0,0,.18)'; for (var mt = 0; mt < 6; mt++) g.fillRect(386, 1258 + mt * 13, 108, 3); jp(g, '\u6e6f', 440, 1294, 30, '#f4efe2');
      H.prints(g, 440, 1240, 760, 1150, 16, 'rgba(60,40,24,.28)');
      [[250, 1300, 0.3], [300, 1290, -0.4], [580, 1305, 0.6], [640, 1282, -0.2], [700, 1300, 0.1]].forEach(function (p) { H.geta(g, p[0], p[1], p[2]); });
      H.sign(g, 230, 866, 70, 50, '#5a3a26', '\u6e96\u5099\u4e2d', 14, '#f4efe2', 'CLOSED', '#e0b23a', -0.06); g.strokeStyle = '#2a211c'; g.lineWidth = 2; g.beginPath(); g.moveTo(205, 838); g.lineTo(230, 828); g.lineTo(255, 838); g.stroke();
      H.clock(g, 520, 866, 24, 0.8, 4.2);
      H.sign(g, 690, 866, 110, 50, '#f4efe2', '\u5165\u308c\u58a8\u304a\u65ad\u308a', 13, '#2a211c', 'NO TATTOOS', '#7b2a22'); g.strokeStyle = 'rgba(192,57,43,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(640, 846); g.lineTo(740, 888); g.moveTo(740, 846); g.lineTo(640, 888); g.stroke(); tx(g, 'G\u014cDA', 704, 892, 9, '#c0392b', 900);
      for (var lk = 0; lk < 7; lk++) { var lr = (lk * 3 + 1) % 10, lc = lk % 2; g.fillStyle = 'rgba(192,57,43,.85)'; g.save(); g.translate(119 + lc * 38, 950 + lr * 29); g.rotate(-0.5); g.fillRect(-14, -3, 28, 6); g.restore(); }
      H.sh(g, 250, 1062, 220, 44); box(g, 250, 1062, 220, 26, '#a27c56', 4); box(g, 262, 1086, 14, 22, '#6e4428', 2, 2); box(g, 444, 1086, 14, 22, '#6e4428', 2, 2);
      H.paper(g, 300, 1072, 44, 30, 0.2, 4, '#e6dcc4'); H.ash(g, 380, 1075); H.can(g, 430, 1076, '#c9ccd2'); H.can(g, 490, 1120, '#c9ccd2', 1); H.can(g, 230, 1130, '#e0b23a', 1); H.butt(g, 360, 1130, R);
      H.sh(g, 520, 958, 60, 40); box(g, 520, 958, 60, 40, '#6e4428', 3); box(g, 528, 936, 44, 26, '#f2a5b8', 8, 2.5); g.fillStyle = '#e07a96'; g.fillRect(532, 932, 36, 7); g.fillStyle = INK; g.beginPath(); g.arc(550, 950, 6, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(570, 950); g.quadraticCurveTo(590, 990, 572, 996); g.stroke();
      box(g, 614, 912, 22, 26, '#f4efe2', 8, 2); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(625, 926, 4, 0, 7); g.fill(); box(g, 648, 920, 44, 14, '#8a6440', 2, 1.5); for (var ab = 0; ab < 6; ab++) { g.fillStyle = '#2a211c'; g.beginPath(); g.arc(653 + ab * 7, 927, 2.5, 0, 7); g.fill(); } H.radio(g, 740, 934);
      H.sh(g, 212, 1232, 40, 40); box(g, 212, 1232, 40, 40, '#5a5e66', 4); ['#c0392b', '#2a3f7a', '#3c5f2f'].forEach(function (c, i) { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(220 + i * 12, 1238); g.lineTo(214 + i * 16, 1196); g.stroke(); });
      H.bulb(g, 440, 980, 60); H.pool(g, 440, 1100, 260, 120, 'rgba(255,200,130,.16)'); H.pool(g, 690, 1060, 150, 60, 'rgba(255,200,130,.12)'); H.vig(g, 90, 900, 780, 1340, 0.42);
      /* B · changing room: a crew hangout. Hanafuda on the bench, a dropped happi, the fan, tonic bottles at the vanity, wet prints from the bath */
      H.wear(g, 820, 900, 1580, 1340, 54, 21);
      g.fillStyle = 'rgba(200,180,120,.35)'; g.fillRect(860, 1000, 460, 110); g.strokeStyle = 'rgba(90,70,40,.4)'; g.lineWidth = 1.5; for (var gz = 0; gz < 11; gz++) { g.beginPath(); g.moveTo(860, 1006 + gz * 10); g.lineTo(1320, 1006 + gz * 10); g.stroke(); }
      H.prints(g, 1580, 1160, 1220, 1260, 14, 'rgba(120,160,190,.35)');
      H.sign(g, 930, 866, 120, 54, '#f4efe2', '\u5927\u76f8\u64b2', 16, '#7b2a22', 'KY\u016aSH\u016a BASHO \u00b7 1993', '#2a211c', 0.04); g.fillStyle = '#2a211c'; g.beginPath(); g.arc(970, 870, 6, 0, 7); g.fill();
      H.cal(g, 1110, 864, '1996', 0); H.paper(g, 1180, 862, 50, 40, -0.12, 5); H.paper(g, 1240, 868, 40, 34, 0.18, 4, '#f4d9a0'); H.sign(g, 1530, 866, 70, 48, '#c0392b', '\u725b\u4e73', 16, '#f4efe2', 'MILK \u00a51', '#f4efe2');
      for (var bs = 0; bs < 7; bs += 2) { var bx = 915 + bs * 59; g.fillStyle = ['#2a3f7a', '#5a3a26', '#7b2a22', '#efe6d2'][bs % 4]; g.fillRect(bx - 16, 908, 32, 6); }
      H.sh(g, 935, 976, 60, 40); g.fillStyle = '#c9a06a'; g.beginPath(); g.ellipse(965, 1000, 30, 16, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#26262b'; g.beginPath(); g.ellipse(960, 994, 22, 10, 0.3, 0, 7); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(946, 988, 20, 4);
      H.cards(g, 1110, 1150, 5); H.ash(g, 1200, 1158); H.can(g, 1040, 1160, '#c9ccd2'); g.save(); g.translate(1150, 1166); g.rotate(-0.25); box(g, -50, -10, 100, 20, '#26262b', 6, 2); g.fillStyle = '#c0392b'; g.fillRect(-46, -8, 92, 4); g.restore(); H.can(g, 1290, 1210, '#e0b23a', 1); H.can(g, 980, 1210, '#c9ccd2', 1); H.butt(g, 1130, 1225, R);
      H.fan(g, 1290, 1000);
      H.sh(g, 1100, 1296, 160, 40); box(g, 1100, 1296, 160, 40, '#e9e1d0', 4); box(g, 1106, 1290, 148, 10, '#c9a06a', 3, 2); H.bottle(g, 1130, 1296, '#3c8d4a', 26); H.bottle(g, 1150, 1296, '#e0b23a', 22); H.bottle(g, 1240, 1296, '#cfe3ea', 28); box(g, 1180, 1278, 40, 16, '#5a5e66', 6, 2);
      H.bulb(g, 1050, 1060, 60); H.bulb(g, 1380, 1130, 60); H.pool(g, 1050, 1160, 240, 110, 'rgba(255,205,140,.14)'); H.pool(g, 1380, 1220, 200, 90, 'rgba(255,205,140,.12)'); H.vig(g, 820, 900, 1580, 1340, 0.4);
      /* C · bath hall: steam everywhere, sun through the high windows, yellow buckets, cracked tiles, puddles, a cat on the warm rim */
      H.wear(g, 1620, 300, 2310, 1340, 40, 31, '40,70,80');
      [[1660, 640], [1840, 1180], [2100, 760], [1660, 940], [2160, 1100], [1920, 700]].forEach(function (p, i) { g.fillStyle = 'rgba(40,60,70,.25)'; g.fillRect(p[0], p[1], 40, 40); g.strokeStyle = 'rgba(30,40,50,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0] + 4, p[1] + 4); g.lineTo(p[0] + 20, p[1] + 22); g.lineTo(p[0] + 36, p[1] + 14); g.stroke(); });
      g.fillStyle = 'rgba(60,90,60,.16)'; g.fillRect(1620, 300, 690, 12); g.fillRect(1620, 300, 12, 1040);
      H.puddle(g, 1830, 660, 70, 18); H.puddle(g, 2060, 1110, 90, 22); H.puddle(g, 2150, 860, 50, 14); H.puddle(g, 1760, 1120, 60, 14);
      g.fillStyle = '#9aa1a8'; g.fillRect(1640, 1318, 640, 14); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(1640, 1318, 640, 14); g.fillStyle = '#5a5e66'; for (var dr = 1650; dr < 2280; dr += 14) g.fillRect(dr, 1321, 7, 8);
      [[2120, 1290], [2160, 1290], [2140, 1262], [2080, 1290]].forEach(function (p) { H.bucket(g, p[0], p[1], 1.05); });
      for (var wr = 0; wr < 6; wr++) { var wy = 720 + wr * 100; H.stool(g, 2200, wy + 92, wr % 2 ? '#e9eef2' : '#f2c4cf'); g.fillStyle = '#f6f3ec'; g.fillRect(2232, wy + 24, 8, 26); }
      box(g, 1650, 1130, 80, 52, '#8e939c', 4, 2.5); tx(g, '\u25a0', 1690, 1156, 12, '#55585f', 900); g.strokeStyle = '#a27c56'; g.lineWidth = 3; g.beginPath(); g.moveTo(1650, 1150); g.lineTo(1745, 1220); g.moveTo(1745, 1150); g.lineTo(1650, 1220); g.stroke();
      H.sign(g, 1970, 618, 120, 30, '#efe6d2', '\u3042\u3064\u3044\u6e6f 44\u2103', 13, '#c0392b'); H.sign(g, 1830, 1076, 110, 28, '#efe6d2', '\u306c\u308b\u3044\u6e6f', 13, '#3a6fa0'); H.sign(g, 2140, 274, 150, 34, '#f2c230', '\u3059\u3079\u308a\u6ce8\u610f', 13, '#2a211c', 'SLIPPERY', '#2a211c');
      g.save(); g.fillStyle = '#ffe35a'; g.beginPath(); g.ellipse(1860, 470, 12, 9, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(1868, 460, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f08a2a'; g.fillRect(1873, 459, 7, 4); g.restore();
      H.cat(g, 2200, 598);
      H.beams(g, [1640, 1900, 2140], 250, 1100, 0.07);
      [[1800, 420, 160, 0.34], [2060, 400, 190, 0.3], [1960, 520, 150, 0.22], [1820, 930, 120, 0.3], [1760, 760, 110, 0.14], [2200, 980, 140, 0.12], [1700, 340, 120, 0.2]].forEach(function (s) { H.steam(g, s[0], s[1], s[2], s[3]); });
      H.vig(g, 1620, 300, 2310, 1340, 0.28);
      /* D · steam corridor: the staff door, warnings, hand wheels, leaks and rust, coal dust to the chained door, a caged work lamp */
      H.wear(g, 820, 340, 1580, 830, 50, 41, '20,20,24');
      box(g, 1446, 146, 108, 154, '#6e4428', 4, 3); box(g, 1458, 160, 84, 50, '#9fb8c2', 3, 2); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(1500, 160); g.lineTo(1500, 210); g.stroke(); g.fillStyle = '#c9a032'; g.beginPath(); g.arc(1532, 236, 6, 0, 7); g.fill(); g.stroke(); H.sign(g, 1500, 120, 150, 34, '#f4efe2', '\u5f93\u696d\u54e1\u4ee5\u5916\u7acb\u5165\u7981\u6b62', 11, '#c0392b', 'STAFF ONLY', '#2a211c');
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(1446, 298, 108, 8);
      H.sign(g, 1060, 120, 120, 60, '#f2c230', '\u5371\u967a', 22, '#2a211c', 'HIGH TEMP \u00b7 \u9ad8\u6e29', '#2a211c'); g.save(); g.beginPath(); g.rect(1000, 90, 120, 60); g.clip(); g.fillStyle = '#2a211c'; for (var hz = 990; hz < 1130; hz += 20) { g.beginPath(); g.moveTo(hz, 150); g.lineTo(hz + 10, 150); g.lineTo(hz + 16, 142); g.lineTo(hz + 6, 142); g.fill(); } g.restore();
      H.wheel(g, 900, 180, 20); H.wheel(g, 1320, 180, 16); H.pipeV(g, 900, 0, 160, '#9aa1a8'); H.pipeV(g, 1320, 0, 164, '#8a5a36');
      [880, 1000, 1120, 1240, 1360].forEach(function (x, i) { H.rust(g, x + 10, 290, 60 + (i % 2) * 40); });
      [[980, 244], [1220, 274], [1460, 244]].forEach(function (p) { H.wisp(g, p[0], p[1], 60, 0.5); H.steam(g, p[0], p[1] - 40, 60, 0.18); });
      H.puddle(g, 1000, 380, 60, 14); H.puddle(g, 1260, 400, 80, 16);
      g.fillStyle = 'rgba(20,18,20,.25)'; for (var cd = 0; cd < 40; cd++) { var cx = 1480 - cd * 16 + (R() - 0.5) * 10, cy = 470 + (R() - 0.5) * 60; g.beginPath(); g.ellipse(cx, cy, 6 + R() * 10, 3 + R() * 4, 0, 0, 7); g.fill(); }
      H.mop(g, 1120, 790); H.ext(g, 842, 790);
      g.strokeStyle = '#a27c56'; g.lineWidth = 5; g.beginPath(); g.moveTo(1376, 300); g.lineTo(1410, 30); g.moveTo(1416, 300); g.lineTo(1450, 30); g.stroke(); g.lineWidth = 4; for (var ld = 0; ld < 8; ld++) { var lyy = 280 - ld * 34; g.beginPath(); g.moveTo(1378 + ld * 4.2, lyy); g.lineTo(1418 + ld * 4.2, lyy); g.stroke(); }
      [[960, 560], [1300, 600]].forEach(function (c) { H.towels(g, c[0] + 30, c[1] - 14, 3, ['#f6f3ec', '#e3edf2', '#f2c4cf']); });
      box(g, 860, 130, 40, 40, '#2a2b31', 4, 2); g.strokeStyle = '#9aa1a8'; g.lineWidth = 2; for (var cg = 0; cg < 4; cg++) { g.beginPath(); g.moveTo(864 + cg * 10, 130); g.lineTo(864 + cg * 10, 170); g.stroke(); } g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(880, 150, 9, 0, 7); g.fill(); H.glow(g, 880, 150, 90, 'rgba(255,190,110,.4)'); H.pool(g, 900, 420, 220, 90, 'rgba(255,180,100,.16)');
      if (!(w.chute || e.seal_sento)) { H.chain(g, 800, 424, 536); H.sign(g, 870, 398, 70, 26, '#c0392b', '\u7acb\u5165\u7981\u6b62', 11, '#f4efe2'); }
      H.vig(g, 820, 300, 1580, 830, 0.46);
      /* E · boiler room: the CONDEMNED tag, his rope ring, the coal chute and spill, the power stone, a kettle and the sumo radio by his chair */
      H.wear(g, 90, 400, 780, 830, 40, 51, '10,8,8');
      H.pipeV(g, 210, 0, 124, '#3b3c43'); H.pipeV(g, 530, 0, 124, '#3b3c43'); H.wheel(g, 470, 168, 14);
      g.beginPath(); g.arc(250, 176, 20, 0, 7); g.fillStyle = '#f4efe2'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#c0392b'; g.lineWidth = 6; g.beginPath(); g.arc(250, 176, 15, -0.9, 0.2); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(250, 176); g.lineTo(264, 182); g.stroke();
      g.save(); g.translate(470, 250); g.rotate(0.08); g.strokeStyle = '#c9a032'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -16); g.stroke(); box(g, -34, -16, 68, 44, '#c0392b', 3, 2.5); jp(g, '\u4f7f\u7528\u7981\u6b62', 0, -2, 12, '#f4efe2'); tx(g, 'CONDEMNED', 0, 16, 8, '#f4efe2', 900); g.restore();
      box(g, 100, 120, 70, 180, '#4a4f57', 6, 3); g.fillStyle = '#16141a'; g.fillRect(110, 250, 50, 46); tx(g, '\u77f3\u70ad', 135, 140, 12, '#9aa1a8', 900); g.fillStyle = 'rgba(20,18,20,.55)'; for (var cs2 = 0; cs2 < 26; cs2++) { g.beginPath(); g.ellipse(130 + (R() - 0.3) * 90, 330 + R() * 120, 4 + R() * 7, 3 + R() * 4, 0, 0, 7); g.fill(); }
      g.save(); g.strokeStyle = 'rgba(200,170,110,.85)'; g.lineWidth = 10; g.setLineDash([46, 8]); g.beginPath(); g.ellipse(400, 600, 150, 92, 0, 0, 7); g.stroke(); g.restore(); g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(400, 600, 156, 98, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(400, 600, 144, 86, 0, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.75)'; for (var sl = 0; sl < 30; sl++) { g.beginPath(); g.arc(360 + R() * 80, 590 + R() * 30, 1.6, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(388, 600); g.lineTo(388, 618); g.moveTo(412, 600); g.lineTo(412, 618); g.stroke();
      H.sh(g, 690, 500, 60, 40, 0.3); g.fillStyle = '#7d7f86'; g.beginPath(); g.ellipse(720, 520, 30, 22, 0, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); jp(g, '\u529b', 720, 520, 18, '#3b3c43');
      box(g, 104, 430, 64, 50, '#8e939c', 4, 2.5); box(g, 104, 480, 64, 50, '#8e939c', 4, 2.5); box(g, 110, 530, 56, 30, '#9aa1a8', 4, 2.5); tx(g, '\u25a0', 136, 455, 10, '#55585f', 900); tx(g, '\u25a0', 136, 505, 10, '#55585f', 900);
      H.sh(g, 540, 700, 50, 56); box(g, 540, 700, 50, 56, '#6e4428', 3); box(g, 546, 676, 18, 30, '#c9ccd2', 4, 2); H.radio(g, 574, 704); box(g, 548, 730, 34, 10, '#efe6d2', 1, 1); box(g, 548, 740, 34, 10, '#c0392b', 1, 1); H.bottle(g, 600, 786, '#3a5a3a', 42); g.fillStyle = '#f4efe2'; g.fillRect(594, 762, 12, 14);
      H.cal(g, 740, 140, 'MAR', 17); H.prints(g, 300, 640, 360, 600, 3, 'rgba(10,8,8,.28)');
      H.glow(g, 260, 360, 140, 'rgba(255,120,40,.28)'); for (var em = 0; em < 14; em++) { g.fillStyle = em % 2 ? '#ffd23a' : '#ff8a2a'; g.beginPath(); g.arc(230 + R() * 100, 390 + R() * 50, 1.8 + R() * 1.6, 0, 7); g.fill(); }
      H.vig(g, 90, 300, 780, 830, 0.5);
    }
    var sp0 = PAINT.sento; PAINT.sento = function (g) { sp0(g); try { dressSento(g); } catch (eD) { ev('world:nq:err:dress:sento:' + (eD && eD.message)); } };
    [[210, 1225, 252, 1275], [250, 1062, 470, 1108], [520, 950, 580, 1000], [935, 975, 995, 1020], [1270, 960, 1310, 1010], [1100, 1286, 1260, 1340], [2070, 1230, 2180, 1300], [1650, 1130, 1745, 1180], [1095, 755, 1150, 800], [825, 735, 862, 795], [690, 495, 750, 545], [100, 425, 170, 562], [536, 690, 612, 790], [96, 120, 172, 310]].forEach(function (b) { S_BLOCK.push(b); });
  })();
  /* ---- the staff side and upstairs ---- */
  (function () { var H = DZ.h;
    function facTomeNoren() {
      /* z-sorted 厨 curtain. Rod sits at her shoulders so the bun and face peek over;
         Tome (y=1016) is behind the cloth; the walk-up (y=1120) is in front. */
      var c = cv(190, 112), g = c.getContext('2d');
      g.strokeStyle = '#5a3a26'; g.lineWidth = 5; g.beginPath(); g.moveTo(6, 12); g.lineTo(184, 12); g.stroke();
      box(g, 2, 6, 186, 10, '#7a5236', 3, 2);
      for (var k = 0; k < 3; k++) {
        var x = 8 + k * 60;
        g.fillStyle = '#7b2a22'; g.fillRect(x, 16, 56, 90);
        g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(x, 16, 56, 90);
        g.strokeStyle = 'rgba(40,20,16,.35)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x + 28, 20); g.lineTo(x + 28, 102); g.stroke();
      }
      jp(g, '\u53a8', 95, 64, 20, '#f4efe2');
      return c;
    }
    NQ.facTomeNoren = facTomeNoren;
    function dressU(g) { var R = H.rng(91);
      /* U4 · stairwell: the cracked third stair, the wall phone, fuse box and wires, lost-and-found, tied newspapers */
      H.wear(g, 90, 0, 1180, 300, 26, 61, '70,50,30'); H.wear(g, 90, 300, 1180, 820, 40, 62);
      g.strokeStyle = 'rgba(20,14,10,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(130, 282); g.lineTo(160, 292); g.lineTo(178, 284); g.lineTo(210, 296); g.lineTo(240, 286); g.stroke(); H.tape(g, 230, 283, -0.3); H.tape(g, 120, 290, 0.4); tx(g, '!', 186, 268, 14, '#c0392b', 900);
      g.strokeStyle = '#5a3a26'; g.lineWidth = 6; g.beginPath(); g.moveTo(276, 340); g.lineTo(276, 150); g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(272, 150, 8, 190);
      for (var st = 0; st < 7; st++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(150, 334 - st * 26, 70, 6); }
      H.geta(g, 170, 404, 0.1); H.geta(g, 220, 400, -0.2);
      H.paper(g, 300, 262, 54, 30, -0.05, 3, '#f4d9a0'); jp(g, '\u79c1\u5ba4', 300, 262, 11, '#7b2a22');
      box(g, 620, 110, 46, 70, '#2a2b31', 6, 2.5); g.fillStyle = '#9aa1a8'; g.beginPath(); g.arc(643, 150, 14, 0, 7); g.fill(); g.fillStyle = '#2a2b31'; g.beginPath(); g.arc(643, 150, 5, 0, 7); g.fill(); box(g, 626, 96, 34, 14, '#2a2b31', 6, 2); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(643, 180); g.quadraticCurveTo(660, 240, 630, 250); g.stroke(); H.paper(g, 700, 160, 40, 46, 0.1, 5);
      box(g, 760, 70, 70, 90, '#8a8d94', 3, 2.5); box(g, 770, 82, 50, 66, '#5a5e66', 2, 1.5); for (var fz = 0; fz < 4; fz++) { g.fillStyle = fz === 2 ? '#c0392b' : '#f4efe2'; g.fillRect(776 + fz * 11, 96, 7, 16); } g.strokeStyle = '#1b1820'; g.lineWidth = 2; [[830, 90, 1180, 40], [830, 110, 1180, 70], [795, 70, 795, 0]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.quadraticCurveTo((l[0] + l[2]) / 2, Math.max(l[1], l[3]) + 30, l[2], l[3]); g.stroke(); });
      g.strokeStyle = '#a27c56'; g.lineWidth = 4; g.beginPath(); g.moveTo(560, 300); g.lineTo(580, 190); g.stroke(); g.fillStyle = '#c9a06a'; g.beginPath(); g.moveTo(568, 300); g.lineTo(600, 300); g.lineTo(592, 262); g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); box(g, 596, 280, 30, 20, '#3a6fa0', 3, 2);
      H.sh(g, 265, 725, 75, 46); for (var np = 0; np < 4; np++) box(g, 266, 760 - np * 10, 72, 10, np % 2 ? '#d8d2c2' : '#e6e0d0', 2, 1.5); g.strokeStyle = '#a27c56'; g.lineWidth = 2; g.beginPath(); g.moveTo(302, 726); g.lineTo(302, 772); g.moveTo(266, 748); g.lineTo(338, 748); g.stroke();
      H.cbox(g, 850, 730, 100, 58, '\u5fd8'); tx(g, 'LOST & FOUND', 922, 740, 7, '#5a3a26', 900); box(g, 870, 716, 26, 18, '#c0392b', 6, 2); H.bottle(g, 920, 736, '#3a6fa0', 18);
      H.sh(g, 1080, 670, 50, 60); box(g, 1082, 680, 46, 50, '#6e4428', 4); ['#2a211c', '#7b2a22'].forEach(function (c, i) { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(1094 + i * 16, 686); g.lineTo(1088 + i * 22, 640); g.stroke(); });
      H.bulb(g, 640, 430, 70); H.pool(g, 640, 540, 300, 140, 'rgba(255,205,140,.14)'); H.vig(g, 90, 300, 1180, 820, 0.42);
      /* U3 · storeroom: the gray coats' pallets, empty PARTS boxes, a safe, a barred window, tire marks */
      H.wear(g, 1220, 0, 2310, 300, 30, 71, '20,20,24'); H.wear(g, 1220, 300, 2310, 820, 44, 72, '20,20,24');
      g.save(); g.font = '900 120px ' + JPF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,42,48,.45)'; g.fillText('\u7070', 2050, 150); g.restore(); for (var dp = 0; dp < 5; dp++) { g.fillStyle = 'rgba(40,42,48,.35)'; g.fillRect(2005 + dp * 22, 200, 4, 30 + (dp % 3) * 22); }
      box(g, 1460, 40, 130, 80, '#2a2b31', 3, 3); g.fillStyle = '#3a4a78'; g.fillRect(1468, 48, 114, 64); g.fillStyle = '#9aa1a8'; for (var br2 = 1478; br2 < 1590; br2 += 22) g.fillRect(br2, 48, 5, 64); H.beams(g, [1440], 110, 700, 0.06);
      box(g, 1780, 150, 60, 80, '#a27c56', 3, 2); H.paper(g, 1810, 196, 48, 60, 0, 8); g.fillStyle = '#9aa1a8'; g.fillRect(1798, 146, 24, 10);
      for (var pc = 0; pc < 2; pc++) for (var pr = 0; pr < 3; pr++) H.crate(g, 2150 + pc * 76, 470 - pr * 62, 72, 58);
      box(g, 2146, 520, 156, 10, '#a27c56', 2, 2);
      H.cbox(g, 1450, 700, 110, 60, '\u90e8\u54c1'); H.cbox(g, 1462, 652, 86, 50, '\u90e8\u54c1'); g.fillStyle = '#4a3a2a'; g.fillRect(1470, 655, 70, 10); tx(g, 'EMPTY', 1505, 690, 9, '#7b2a22', 900);
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(1410, 800); g.lineTo(1430, 730); g.moveTo(1430, 800); g.lineTo(1450, 730); g.stroke(); box(g, 1404, 792, 54, 10, '#5a5e66', 2, 2); g.strokeStyle = 'rgba(20,20,24,.25)'; g.lineWidth = 8; g.beginPath(); g.moveTo(1430, 810); g.bezierCurveTo(1600, 790, 1800, 700, 2100, 560); g.stroke();
      H.sh(g, 2120, 600, 80, 100, 0.3); box(g, 2120, 600, 80, 100, '#26262b', 6, 3); g.fillStyle = '#c9a032'; g.beginPath(); g.arc(2160, 640, 12, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillRect(2186, 640, 6, 18);
      H.ash(g, 1920, 556); box(g, 2060, 548, 30, 14, '#c0392b', 3, 1.5); H.bulb(g, 2000, 500, 80, 'rgba(255,220,160,.4)'); H.pool(g, 2000, 640, 220, 100, 'rgba(255,215,150,.16)');
      g.strokeStyle = '#a27c56'; g.lineWidth = 4; for (var rc = 0; rc < 4; rc++) { g.beginPath(); g.ellipse(1310, 790, 30 - rc * 6, 12 - rc * 2.4, 0, 0, 7); g.stroke(); }
      H.vig(g, 1220, 300, 2310, 820, 0.5);
      /* U1 · laundry: detergent shelf, the names notice, overflowing baskets, an ironing board, puddles and lint, a cool tube light */
      H.wear(g, 90, 900, 1180, 1340, 30, 81, '60,80,90');
      box(g, 140, 846, 200, 8, '#7a5236', 2, 2); ['\u6d17\u5264', '\u6d17\u5264', '\u6f02\u767d'].forEach(function (t, i) { box(g, 150 + i * 62, 852 - 40, 50, 40, ['#f2c230', '#3a6fa0', '#efe6d2'][i], 3, 2); jp(g, t, 175 + i * 62, 832, 12, i === 1 ? '#f4efe2' : '#2a211c'); });
      H.paper(g, 470, 866, 80, 50, 0.04, 6); jp(g, '\u304a\u540d\u524d', 470, 852, 10, '#2a3f7a'); H.clock(g, 1060, 866, 22, 2.6, 1.0);
      H.sh(g, 360, 1050, 92, 70); g.fillStyle = '#c9a06a'; g.beginPath(); g.ellipse(405, 1090, 44, 26, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); H.towels(g, 405, 1090, 4, ['#f6f3ec', '#e3edf2', '#f2c4cf', '#f6f3ec']); g.fillStyle = '#f6f3ec'; g.beginPath(); g.ellipse(440, 1110, 16, 6, 0.6, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(960, 1110); g.lineTo(1000, 1076); g.moveTo(1060, 1110); g.lineTo(1020, 1076); g.stroke(); g.beginPath(); g.moveTo(940, 1060); g.lineTo(1060, 1060); g.quadraticCurveTo(1090, 1070, 1060, 1082); g.lineTo(940, 1082); g.closePath(); g.fillStyle = '#e3edf2'; g.fill(); g.lineWidth = 2.5; g.stroke(); box(g, 1026, 1050, 34, 18, '#c9ccd2', 6, 2); H.wisp(g, 1043, 1050, 40, 0.5);
      H.puddle(g, 210, 1100, 70, 16); H.puddle(g, 700, 1300, 60, 12); g.fillStyle = 'rgba(200,200,210,.5)'; for (var lt2 = 0; lt2 < 18; lt2++) { g.beginPath(); g.arc(120 + R() * 700, 1080 + R() * 230, 2 + R() * 2, 0, 7); g.fill(); }
      g.strokeStyle = '#9aa1a8'; g.lineWidth = 10; g.beginPath(); g.moveTo(330, 990); g.quadraticCurveTo(360, 920, 340, 900); g.stroke(); H.steam(g, 340, 905, 50, 0.25);
      box(g, 500, 900, 220, 10, '#e9eef2', 4, 2); H.glow(g, 610, 905, 120, 'rgba(210,240,255,.3)'); H.pool(g, 610, 1100, 320, 140, 'rgba(200,235,255,.12)'); H.vig(g, 90, 900, 1180, 1340, 0.38);
      /* U2 · staff kitchen: ladles on a rail, menu tags, a dish rack, the mint fridge, beer crates, a TV on a crate, the cold miso pot */
      H.wear(g, 1220, 900, 2310, 1340, 46, 91);
      g.strokeStyle = '#5a5e66'; g.lineWidth = 3; g.beginPath(); g.moveTo(1250, 850); g.lineTo(1600, 850); g.stroke(); for (var ld = 0; ld < 7; ld++) { var lx = 1270 + ld * 48; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, 850); g.lineTo(lx, 868 + (ld % 2) * 6); g.stroke(); if (ld % 3 === 0) { g.beginPath(); g.arc(lx, 880, 10, 0, 7); g.fillStyle = '#9aa1a8'; g.fill(); g.stroke(); } else { g.beginPath(); g.ellipse(lx, 878 + (ld % 2) * 6, 6, 9, 0, 0, 7); g.fillStyle = '#c9a06a'; g.fill(); g.stroke(); } }
      ['\u5473\u564c\u6c41', '\u304a\u306b\u304e\u308a', '\u713c\u9b5a', '\u8336'].forEach(function (t, i) { box(g, 1650 + i * 44, 838, 36, 56, '#efe2c4', 2, 2); g.save(); g.translate(1668 + i * 44, 866); g.font = '900 11px ' + JPF; g.fillStyle = '#2a211c'; g.textAlign = 'center'; for (var c = 0; c < t.length; c++) g.fillText(t[c], 0, -18 + c * 12); g.restore(); });
      H.cal(g, 1880, 866, '1996', 0); box(g, 2150, 846, 90, 16, '#c9a06a', 2, 2); box(g, 2176, 826, 38, 22, '#efe6d2', 3, 2); g.fillStyle = '#c0392b'; g.fillRect(2190, 826, 10, 22);
      H.sh(g, 1640, 930, 140, 80); box(g, 1640, 930, 140, 80, '#9aa1a8', 4); for (var bw = 0; bw < 5; bw++) { g.beginPath(); g.ellipse(1660 + bw * 25, 950, 11, 16, 0.2, 0, 7); g.fillStyle = bw % 2 ? '#f2e8d6' : '#3a6fa0'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
      H.sh(g, 2232, 920, 72, 140, 0.3); box(g, 2232, 920, 72, 140, '#9fd6c2', 10, 3); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(2232, 980); g.lineTo(2304, 980); g.stroke(); box(g, 2292, 944, 6, 26, '#efe6d2', 3, 1.5); box(g, 2292, 996, 6, 30, '#efe6d2', 3, 1.5); H.paper(g, 2262, 1010, 30, 26, 0.2, 3, '#f4d9a0');
      box(g, 1250, 1240, 100, 90, '#e0b23a', 4, 3); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 2; g.strokeRect(1260, 1250, 80, 70); for (var bt2 = 0; bt2 < 6; bt2++) { g.fillStyle = '#7a4a1a'; g.beginPath(); g.arc(1270 + (bt2 % 3) * 30, 1262 + ((bt2 / 3) | 0) * 30, 9, 0, 7); g.fill(); } box(g, 1260, 1218, 80, 26, '#e0b23a', 4, 2.5);
      box(g, 2210, 1250, 90, 50, '#a27c56', 3); H.tv(g, 2255, 1250, 0.9);
      g.save(); g.beginPath(); g.ellipse(1932, 1166, 20, 10, 0, 0, 7); g.fillStyle = '#5a3a26'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); box(g, 1912, 1150, 40, 18, '#7a4a2a', 6, 2.5); box(g, 1924, 1144, 16, 8, '#5a3a26', 3, 2); g.restore(); H.paper(g, 1932, 1206, 26, 14, 0, 1); jp(g, '\u51b7', 1932, 1206, 9, '#3a6fa0');
      H.zab(g, 1870, 1284, '#7b2a22'); H.zab(g, 2170, 1284, '#2a3f7a'); H.zab(g, 2020, 1024, '#7b2a22'); g.fillStyle = 'rgba(90,58,40,.16)'; g.fillRect(1840, 900, 380, 140);
      g.beginPath(); g.ellipse(1290, 950, 30, 14, 0, 0, 7); g.fillStyle = '#9aa1a8'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); box(g, 1500, 924, 48, 36, '#efe6d2', 10, 2.5); g.fillStyle = '#c0392b'; g.fillRect(1512, 940, 24, 4);
      H.can(g, 1420, 1260, '#c9ccd2', 1); H.can(g, 1460, 1300, '#e0b23a', 1); H.butt(g, 1500, 1280, R); H.cards(g, 1640, 1290, 9);
      H.bulb(g, 1400, 1040, 50); H.pool(g, 1400, 1140, 260, 110, 'rgba(255,205,140,.12)'); H.vig(g, 1220, 900, 2310, 1340, 0.38);
    }
    function dressK(g) { var R = H.rng(101);
      /* K4 · drying deck: the bathhouse chimney, neighbours' roofs and wires, the moon, a rooftop tank, an old bench, rain puddles */
      g.fillStyle = '#121729'; [[90, 210, 160, 90], [250, 236, 120, 64], [370, 200, 110, 100], [820, 222, 140, 78], [1060, 196, 120, 104]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); }); g.fillStyle = '#ffd27a'; [[120, 240], [280, 260], [400, 232], [850, 250], [1090, 230]].forEach(function (p) { g.fillRect(p[0], p[1], 10, 12); });
      g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(300, 70, 26, 0, 7); g.fill(); H.glow(g, 300, 70, 110, 'rgba(220,230,255,.25)'); g.fillStyle = '#121729'; g.beginPath(); g.arc(312, 64, 22, 0, 7); g.fill();
      g.strokeStyle = 'rgba(10,10,20,.7)'; g.lineWidth = 2; [[90, 120, 1180, 150], [90, 140, 1180, 180]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.quadraticCurveTo(635, l[3] + 40, l[2], l[3]); g.stroke(); });
      box(g, 940, 0, 70, 250, '#7b3a2e', 2, 3); for (var cb = 0; cb < 250; cb += 16) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(940, cb, 70, 2); } g.save(); g.font = '900 22px ' + JPF; g.fillStyle = '#f4efe2'; g.textAlign = 'center'; '\u72d0\u306e\u6e6f'.split('').forEach(function (c, i) { g.fillText(c, 975, 60 + i * 30); }); g.restore(); [[990, -10, 70], [1040, -30, 60], [1100, -40, 50]].forEach(function (s) { H.steam(g, s[0], s[1] + 40, s[2], 0.22); });
      H.wear(g, 90, 300, 1180, 820, 30, 111); H.puddle(g, 560, 740, 80, 18); H.puddle(g, 860, 560, 60, 14); H.puddle(g, 300, 600, 50, 12);
      H.sh(g, 1000, 320, 160, 100, 0.3); box(g, 1000, 320, 160, 100, '#9aa1a8', 14, 3); g.strokeStyle = 'rgba(40,40,50,.4)'; g.lineWidth = 2; for (var tk = 0; tk < 4; tk++) { g.beginPath(); g.moveTo(1000, 340 + tk * 20); g.lineTo(1160, 340 + tk * 20); g.stroke(); } H.rust(g, 1040, 330, 80); jp(g, '\u6c34', 1080, 370, 20, '#3b3c43');
      H.sh(g, 140, 740, 160, 40); box(g, 140, 740, 160, 22, '#8a6440', 3); box(g, 150, 760, 12, 20, '#5a3a26', 2, 2); box(g, 278, 760, 12, 20, '#5a3a26', 2, 2); H.can(g, 200, 744, '#e0b23a'); H.ash(g, 250, 750);
      g.fillStyle = '#c9a06a'; g.beginPath(); g.ellipse(900, 760, 26, 14, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); for (var pg = 0; pg < 8; pg++) { g.fillStyle = ['#c0392b', '#3a6fa0', '#e0b23a'][pg % 3]; g.fillRect(884 + (pg % 4) * 9, 750 + ((pg / 4) | 0) * 8, 5, 8); }
      [400, 560, 720, 880, 1040].forEach(function (x, i) { g.fillStyle = '#efe6d2'; g.fillRect(x, 456, 4, 10); g.fillRect(x + 40, 616, 4, 10); });
      H.pool(g, 640, 340, 420, 120, 'rgba(255,190,110,.10)'); H.pool(g, 640, 600, 500, 200, 'rgba(150,170,230,.10)'); H.vig(g, 90, 300, 1180, 820, 0.42);
      /* K3 · altar room: shoji, the tokonoma scroll, an andon lamp, offerings and incense, a cushion before his father */
      H.shoji(g, 1240, 40, 340, 250); H.glow(g, 1410, 165, 160, 'rgba(200,210,255,.12)');
      box(g, 1990, 30, 300, 270, '#4a3424', 3, 3); box(g, 2090, 46, 100, 220, '#efe6d2', 3, 2.5); g.fillStyle = '#5a3a26'; g.fillRect(2084, 42, 112, 8); g.fillRect(2084, 262, 112, 8); jp(g, '\u6e6f', 2140, 120, 44, '#2a211c'); jp(g, '\u5fc3', 2140, 190, 30, '#7b2a22');
      H.sh(g, 2210, 320, 70, 70, 0.25); box(g, 2220, 360, 50, 40, '#3a5a3a', 8, 2.5); g.strokeStyle = '#3c5f2f'; g.lineWidth = 3; [[2230, 360, 2214, 320], [2245, 360, 2250, 310], [2258, 360, 2280, 330]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(2250, 312, 7, 0, 7); g.fill();
      H.sh(g, 1272, 730, 56, 60, 0.25); box(g, 1272, 730, 56, 60, '#f4e2b0', 4, 3, '#5a3a26'); g.strokeStyle = '#5a3a26'; g.lineWidth = 2; g.beginPath(); g.moveTo(1300, 730); g.lineTo(1300, 790); g.moveTo(1272, 760); g.lineTo(1328, 760); g.stroke(); H.glow(g, 1300, 760, 170, 'rgba(255,200,120,.32)');
      [[2168, 600], [2252, 600]].forEach(function (p) { g.fillStyle = '#f08a2a'; g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.arc(p[0] + 12, p[1] + 2, 8, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke(); }); box(g, 2196, 728, 20, 14, '#c9a032', 6, 2); H.wisp(g, 2232, 718, 60, 0.45);
      H.zab(g, 2060, 730, '#5a2a52'); H.wear(g, 1220, 300, 2310, 820, 16, 121, '90,70,30');
      H.vig(g, 1220, 300, 2310, 820, 0.4);
      /* K2 · trophy corridor: the red runner, hand-print boards, a trophy case, his shikona banner, a dead plant */
      g.fillStyle = '#8f2a2a'; g.fillRect(1230, 1120, 1070, 80); g.strokeStyle = '#e0b23a'; g.lineWidth = 3; g.strokeRect(1236, 1126, 1058, 68); H.wear(g, 1230, 1120, 2300, 1200, 20, 131, '30,10,10');
      for (var hp = 0; hp < 8; hp++) { var hx = 1270 + hp * 130; H.frame(g, hx, 836, 60, 56, function (x, y, w, h) { H.hand(g, x + w / 2, y + h / 2 + 2, 1.15); }); }
      H.sh(g, 1300, 1270, 310, 66, 0.25); box(g, 1300, 1270, 310, 66, '#5a3a26', 4, 3); box(g, 1310, 1252, 290, 40, 'rgba(200,230,240,.35)', 4, 2); [[1340, '#e0b23a'], [1400, '#c9ccd2'], [1460, '#e0b23a'], [1520, '#b87333'], [1570, '#c9ccd2']].forEach(function (t) { box(g, t[0] - 10, 1256, 20, 28, t[1], 6, 2); box(g, t[0] - 14, 1282, 28, 8, '#2a211c', 2, 1.5); });
      H.nobori(g, 2270, 930, 1180, '\u72d0\u5c71\u5927\u95a2', '#2a3f7a');
      H.sh(g, 1680, 1280, 44, 40); box(g, 1680, 1290, 40, 36, '#a0582e', 4, 2.5); g.strokeStyle = '#6a5a3a'; g.lineWidth = 3; [[1690, 1290, 1676, 1250], [1700, 1290, 1706, 1244], [1710, 1290, 1730, 1262]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }); g.fillStyle = '#8a7a4a'; g.beginPath(); g.ellipse(1720, 1320, 8, 3, 0.4, 0, 7); g.fill();
      g.fillStyle = 'rgba(220,220,230,.16)'; for (var ds = 0; ds < 4; ds++) g.fillRect(1260 + ds * 260, 936, 160, 6);
      H.bulb(g, 1500, 1030, 40); H.bulb(g, 2000, 1030, 40); H.pool(g, 1500, 1150, 240, 90, 'rgba(255,205,140,.12)'); H.pool(g, 2000, 1150, 240, 90, 'rgba(255,205,140,.12)'); H.vig(g, 1220, 900, 2310, 1340, 0.4);
      /* K1 · Gōda's room: his huge yukata on the wall, the TV, outsized geta, a knee brace and pain patches, iron training geta, sumo magazines */
      g.strokeStyle = '#5a3a26'; g.lineWidth = 4; g.beginPath(); g.moveTo(436, 842); g.lineTo(624, 842); g.stroke(); g.beginPath(); g.moveTo(450, 846); g.lineTo(610, 846); g.lineTo(630, 900); g.lineTo(600, 1010); g.lineTo(460, 1010); g.lineTo(430, 900); g.closePath(); g.fillStyle = '#2a3f7a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#f4efe2'; g.lineWidth = 3; g.beginPath(); g.moveTo(500, 846); g.lineTo(530, 940); g.lineTo(560, 846); g.stroke(); g.fillStyle = 'rgba(244,239,226,.8)'; for (var fx = 0; fx < 5; fx++) { g.beginPath(); g.arc(470 + (fx % 3) * 50, 930 + ((fx / 3) | 0) * 40, 6, 0, 7); g.fill(); } box(g, 460, 960, 140, 14, '#e0b23a', 3, 2);
      box(g, 622, 950, 80, 36, '#6e4428', 3); H.tv(g, 662, 950, 0.85);
      H.geta(g, 500, 1300, 0.15, 1); H.geta(g, 380, 1240, -0.3, 1); box(g, 330, 1266, 40, 26, '#3b3c43', 4, 2.5); box(g, 380, 1286, 40, 26, '#3b3c43', 4, 2.5);
      box(g, 440, 1060, 50, 26, '#efe6d2', 4, 2); jp(g, '\u6e7f\u5e03', 465, 1073, 10, '#c0392b'); g.fillStyle = '#26262b'; g.beginPath(); g.ellipse(520, 1090, 26, 12, 0.3, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#c9ccd2'; g.lineWidth = 2; g.beginPath(); g.moveTo(500, 1090); g.lineTo(540, 1090); g.stroke();
      for (var mg = 0; mg < 5; mg++) box(g, 104 + (mg % 2) * 3, 1166 - mg * 9, 64, 10, ['#c0392b', '#f4efe2', '#2a3f7a', '#e0b23a', '#f4efe2'][mg], 2, 1.5); tx(g, '\u76f8\u64b2', 136, 1130, 9, '#c0392b', 900);
      g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(940, 1150, 18, 10, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#5a3a26'; g.beginPath(); g.moveTo(924, 1140); g.lineTo(960, 1128); g.moveTo(926, 1146); g.lineTo(962, 1134); g.stroke();
      H.wear(g, 90, 900, 1180, 1340, 22, 141, '90,70,30');
      H.bulb(g, 640, 1060, 60); H.pool(g, 640, 1180, 280, 120, 'rgba(255,200,130,.14)'); H.vig(g, 90, 900, 1180, 1340, 0.52);
    }
    var pu0 = PAINT.sentoU, pk0 = PAINT.sentoK;
    PAINT.sentoU = function (g) { pu0(g); try { dressU(g); } catch (eD) { ev('world:nq:err:dress:sentoU:' + (eD && eD.message)); } };
    PAINT.sentoK = function (g) { pk0(g); try { dressK(g); } catch (eD) { ev('world:nq:err:dress:sentoK:' + (eD && eD.message)); } };
    [[265, 725, 340, 775], [850, 715, 950, 790], [1080, 670, 1130, 730], [2140, 320, 2305, 532], [1450, 648, 1562, 762], [2120, 600, 2200, 700], [360, 1050, 452, 1120], [940, 1050, 1080, 1100], [1640, 930, 1780, 1010], [2230, 920, 2305, 1062], [1250, 1216, 1352, 1332], [2208, 1200, 2302, 1302]].forEach(function (b) { UB.push(b); });
    [[1000, 315, 1162, 425], [140, 738, 302, 782], [876, 744, 928, 778], [2208, 318, 2292, 402], [1270, 728, 1330, 792], [1296, 1250, 1612, 1338], [2245, 925, 2308, 1185], [1676, 1276, 1724, 1330], [620, 916, 704, 990], [100, 1120, 172, 1180]].forEach(function (b) { KB.push(b); });
    /* two of Gōda's bath boys at work (the laundry, the storeroom): posed, not looking for a fight */
    var wp0 = wingPop; wingPop = function (k) { wp0(k); try { if (k === 'sentoU' && !(root.FFF_HPC && root.FFF_HPC.wingOwn('sentoU'))) { [[220, 1112], [2230, 580]].forEach(function (p) { var a = npc('c2_hustler', p[0], p[1], -Math.PI / 2); a.nqAmb = 1; WN.npc.push(a); }); } } catch (eA) {} }; NQ.wingPop = wingPop;
  })();
  /* ================= the hotel front: a glass lobby instead of the shop shelves ================= */
  function facHotel() { var c = cv(460, 80), g = c.getContext('2d'); g.fillStyle = '#2a2b31'; g.fillRect(0, 0, 460, 80);
    var gl = g.createLinearGradient(0, 0, 0, 80); gl.addColorStop(0, '#f6e2b8'); gl.addColorStop(1, '#d9b98a'); g.fillStyle = gl; g.fillRect(4, 4, 452, 74);
    tiles(g, 4, 52, 452, 26, '#e9e1d0', '#c9c2b4', 13); g.fillStyle = '#8f1f2a'; g.fillRect(206, 52, 48, 26);
    box(g, 300, 30, 110, 26, '#5a3a26', 3); box(g, 330, 8, 50, 20, '#3b2a22', 2); plant(g, 40, 70, 0.55); plant(g, 430, 70, 0.55); box(g, 70, 44, 70, 22, '#2f6b4f', 6);
    g.strokeStyle = INK; g.lineWidth = 3; for (var x = 4; x <= 456; x += 75) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 78); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.28)'; for (var s = 10; s < 456; s += 75) { g.beginPath(); g.moveTo(s, 6); g.lineTo(s + 18, 6); g.lineTo(s + 4, 76); g.lineTo(s - 10, 76); g.closePath(); g.fill(); }
    /* the revolving door */
    g.fillStyle = 'rgba(40,40,46,.85)'; g.beginPath(); g.arc(230, 80, 46, Math.PI, 0); g.fill(); g.strokeStyle = '#e0b23a'; g.lineWidth = 4; g.beginPath(); g.arc(230, 80, 46, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(230, 80); g.lineTo(200, 46); g.moveTo(230, 80); g.lineTo(266, 52); g.stroke();
    g.fillStyle = 'rgba(255,230,180,.35)'; g.beginPath(); g.arc(230, 80, 40, Math.PI, 0); g.fill();
    return c; }
  var facades0 = facades; facades = function () { facades0(); if (!on() || !inTown()) return; if (!FAC.hotel) FAC.hotel = facHotel(); propEl(FAC.hotel, 1660, 741, 760); };
  NQ.facades = facades2;
  /* the gray coats: Talk tags */
  (function () {
    var roof = INT.c2_roof; if (!roof) return;
    GRAYS.forEach(function (p, i) {
      var side = i === 0 ? -1 : 1;
      roof.spots.push({ id: 'nq_gray' + i, r: [p[0] - 30, p[1] - 80, p[0] + 30, p[1] + 8], at: [p[0] + side * 72, p[1] + 16], face: side < 0 ? 0 : Math.PI, lab: 'Talk' });
    });
    delete roof.G;
  })();
  var tagOk0 = tagOk; tagOk = function (id, key) { var a = key.split(':')[1] || ''; if (/^nq_gray\d$/.test(a)) return infHere() && LN.grays.length > 0; return tagOk0(id, key); };
  var act1 = c2ActC; c2ActC = function (k, a) { var m = /^nq_gray(\d)$/.exec(a); if (m && on()) { var s = LN.grays[+m[1]]; if (s) face(s, W.ryo.x, W.ryo.y); talk(GRAY_SAY[+m[1]] || GRAY_SAY[0]); return true; } return act1.apply(this, arguments); };
  /* ================= pop + frame ================= */
  var pop0 = c2Pop;
  c2Pop = function () { var r = pop0.apply(this, arguments); try { if (!on()) return r; var k = room();
      LN.grays = [];
      if (k === 'town') { facades2(); laneProps(); if (nailsRun()) { beatReset(false); chainRepair(); shutterOn(); udonResume(); } crewSync(); }
      if (k === 'roof') grayProps();
      else if (k === 'sento') sentoPop(); else if (INT[C2R[k]] && INT[C2R[k]].nq) { roomPop(k); if (INT[C2R[k]].nqWing) wingPop(k); }
    } catch (e) { ev('world:nq:err:pop:' + (e && e.message)); } return r; };
  var frN0 = c2Frame;
  c2Frame = function (dt) { frN0.apply(this, arguments); try { if (!on()) return; try { unstick(); } catch (eU) {} laneGate(); flowTick(); sealTick(); veilTick(); gateTick(); wingFightTick(); } catch (e) { if (!NQ.ferr) { NQ.ferr = 1; ev('world:nq:err:frame:' + (e && e.message)); } } };
  /* ================= styles ================= */
  (function css() { var s = document.createElement('style'); s.id = 'nqcss';
    s.textContent = '.nqprop{image-rendering:auto}' +
      '#nqsting{position:fixed;inset:0;z-index:99980;background:rgba(8,6,10,.82);display:flex;align-items:center;justify-content:center;flex-direction:column;animation:nqIn .25s ease-out;transition:opacity .35s}#nqsting.out{opacity:0}' +
      '#nqsting canvas{width:min(92vw,720px);height:auto;border:4px solid #2a211c;border-radius:10px;box-shadow:0 0 0 3px #f6f1e4,0 18px 40px rgba(0,0,0,.6)}' +
      '#nqsting.v2{background:none;animation:none;transition:none}#nqsting.v2 canvas{position:absolute;inset:0;width:100vw;height:100vh;border:0;border-radius:0;box-shadow:none}' +
      '.nqsban{margin-top:14px;text-align:center;transform:skewX(-8deg) scale(.6);opacity:0;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .2s}.nqsban.in{transform:skewX(-8deg) scale(1);opacity:1}' +
      '.nqsban b{display:block;font:900 22px/1.1 system-ui,sans-serif;color:#fff6ec;letter-spacing:.06em;text-shadow:3px 3px 0 #2a211c}.nqsban i{display:inline-block;margin-top:6px;padding:4px 14px;background:#d6243a;color:#fff;font:900 italic 20px/1 system-ui,sans-serif;letter-spacing:.12em;border:3px solid #2a211c;box-shadow:3px 3px 0 #2a211c}' +
      '@keyframes nqIn{from{opacity:0}to{opacity:1}}' +
      '.pmap .nqwon{position:absolute;pointer-events:none;border:2px solid rgba(255,240,240,.9);border-radius:3px;background:rgba(214,36,58,.42)}.pmap .nqwon b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;font:700 8px/1 Georgia,serif;color:#fff;text-shadow:0 1px 2px #000}' +
      '#nqeat,#nqbook,#nqcap{position:fixed;inset:0;z-index:99985;display:flex;align-items:center;justify-content:center;background:rgba(10,8,12,.55);animation:nqIn .18s ease-out;transition:opacity .25s}#nqeat.out,#nqbook.out,#nqcap.out{opacity:0}' +
      '#nqeat canvas{width:min(94vw,640px);height:auto;border:5px solid #2a211c;border-radius:12px;transform:rotate(-1.5deg);box-shadow:0 0 0 4px #fff6ec,0 20px 40px rgba(0,0,0,.6)}#nqbook canvas{width:min(92vw,560px);height:auto}#nqcap canvas{width:min(90vw,520px);height:auto}' +
      '#nqsoak{position:fixed;inset:0;z-index:99985;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(255,255,255,.75),rgba(200,225,235,.92));animation:nqIn .3s ease-out;transition:opacity .3s}#nqsoak.out{opacity:0}#nqsoak b{font-size:72px;color:#c0392b}#nqsoak i{font:900 italic 22px system-ui,sans-serif;color:#2a211c}' +
      '#nqlore{position:fixed;left:0;right:0;top:12%;z-index:99970;pointer-events:none;transition:opacity .25s}#nqlore.out{opacity:0}' +
      '#nqlore .nql1{margin-left:-4%;width:86%;background:#d6243a;transform:skewY(-4deg) translateX(-110%);animation:nqSl .32s cubic-bezier(.2,1,.3,1) forwards;border:4px solid #0d0b0e;box-shadow:6px 6px 0 #0d0b0e}' +
      '#nqlore .nql1 b{display:block;padding:10px 20px 10px 12%;font:900 italic clamp(18px,5vw,30px)/1 system-ui,sans-serif;color:#fff;letter-spacing:.04em;text-shadow:3px 3px 0 #0d0b0e}' +
      '#nqlore .nql2{margin:-6px 0 0 18%;width:62%;background:#0d0b0e;transform:skewY(-4deg) translateX(110%);animation:nqSl .32s .12s cubic-bezier(.2,1,.3,1) forwards}#nqlore .nql2 i{display:block;padding:8px 16px;font:800 italic 15px/1 system-ui,sans-serif;color:#fff}' +
      '#nqlore em{position:absolute;right:6%;top:-18px;padding:3px 10px;background:#fff;border:3px solid #0d0b0e;font:900 13px/1 system-ui,sans-serif;color:#d6243a;font-style:normal;transform:rotate(6deg)}' +
      '@keyframes nqSl{to{transform:skewY(-4deg) translateX(0)}}' +
      '.nqnp{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:3px;background:#d6243a;color:#fff;font:800 10px/1.4 system-ui,sans-serif;font-style:normal;vertical-align:1px}.nqnpl{margin:4px 0 0;font-size:11px;color:#f6d7d7}' +
      '#wdlg.nqmenu button s,#wshop.nqshop button s{opacity:.6;margin-right:4px}#wdlg.nqmenu .nqp{color:#ff6b7d}#wdlg.nqmenu .nqjp{display:inline-block;min-width:3.2em;font-weight:900}';
    document.head.appendChild(s); })();
  ev('world:nq:ready');
  } catch (eNQ) { try { ev('world:nq:err:init:' + (eNQ && eNQ.message) + ' @' + String(eNQ && eNQ.stack || '').slice(0, 160)); console.warn('NQ init', eNQ); } catch (e2) {} }
})();
