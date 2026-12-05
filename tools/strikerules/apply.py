#!/usr/bin/env python3
"""strike-rules (Erik t1282u): one set of rules for every Ch1 spotted-penalty counter (Library CARDS, Art & Music MARKS, Cafeteria TICKETS,
Storehouse FOULS, Gym STRIKES). Hand-edit patch, asserted exact-string replacements. usage: apply.py <index.html>   (idempotent: refuses a second run)
  1. head-on engagement: the strike is NOT given at the fight start any more; it is given when the fight ends without a win (lost or escaped).
     'Round 1' = the first round of the engagement: a plain fight is one round (the whole fight); in a chain fight (ctx.wave) it is wave 1 (ROUND 1 banner).
     Wave 2 never adds a strike.
  2. clean back ambush (the win of a fight that started from behind): -1, floor 0 (unchanged mechanism: xQuiet), now with a floor event for the gym too.
  3. seen then ran: a patrol going '!' (alertOn) latches 'seen' for the room; leaving that room (any door or the exit) before a fight starts = +1.
     Nothing resets on leaving: the counter lives in the save, only the room's patrol is re-seeded (as before)."""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if '/*STRIKERULES_BEGIN*/' in s: sys.exit('already applied')
def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, n, old[:90])
    s = s.replace(old, new)

# --- 1. fight start: no strike up front; mark the head-on engagement as pending (hooks in each base) ---
rep("else libNoise('fight', 1); }", "else sprFront(ctx); }")
rep("else artNoise('fight', 1); }", "else sprFront(ctx); }")
rep("else cafNoise('fight', 1); }", "else sprFront(ctx); }")
rep("else raceNoise('fight', 1);\n", "else sprFront(ctx);\n")
rep("else gkNoise('fight', 1); }", "else sprFront(ctx); }")
# a fight starting settles the room's 'seen' latch (the fight itself decides)
rep("if (typeof raceHushFight === 'function') raceHushFight(ctx, foes, n, boss); /* sun3-dread-race: Fouls, Bando HP from the Lost */",
    "if (typeof raceHushFight === 'function') raceHushFight(ctx, foes, n, boss); /* sun3-dread-race: Fouls, Bando HP from the Lost */ if (typeof sprFightStart === 'function') sprFightStart(ctx, boss); /* strike-rules */")

# --- fight end: the pending head-on strike lands when the fight was not won (before each base's own early returns) ---
rep("function libStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;\n  if (ok && c.libq) libQuiet('fight');",
    "function libStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;\n  if (ok && c.libq) libQuiet('fight'); sprFrontEnd(c, ok, libNoise); /* strike-rules */")
rep("function artStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h, N = W.libN || {};\n  if (ok && c.artq) artQuiet('fight');",
    "function artStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h, N = W.libN || {};\n  if (ok && c.artq) artQuiet('fight'); sprFrontEnd(c, ok, artNoise); /* strike-rules */")
rep("function cafStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;\n  if (ok && c.cafq) cafQuiet('fight');",
    "function cafStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;\n  if (ok && c.cafq) cafQuiet('fight'); sprFrontEnd(c, ok, cafNoise); /* strike-rules */")
rep("if (ok && c.raceq) raceQuiet('fight'); if (win && c.amb && c.amb.ko && c.dg === 'field') raceQuiet('ko');",
    "if (ok && c.raceq) raceQuiet('fight'); if (win && c.amb && c.amb.ko && c.dg === 'field') raceQuiet('ko'); sprFrontEnd(c, ok, raceNoise); /* strike-rules */")
rep("  if (ok && c.gkq) gkQuiet('fight'); if (!gkLive()) return false; h = gkH();",
    "  if (ok && c.gkq) gkQuiet('fight'); sprFrontEnd(c, ok, gkNoise); /* strike-rules */ if (!gkLive()) return false; h = gkH();")

# --- the 'why' on the first two strikes (what Aoi says) ---
rep("libSay('aoi', 'That\\u2019s a card on you. Patrols notice you faster now.')", "libSay('aoi', sprWhy(kind) + 'That\\u2019s a card on you. Patrols notice you faster now.')")
rep("libSay('aoi', 'Two cards. More patrols, and they call each other in.')", "libSay('aoi', sprWhy(kind) + 'Two cards. More patrols, and they call each other in.')")
rep("artSay('aoi', 'That\\u2019s a mark on you. Patrols notice you faster now.')", "artSay('aoi', sprWhy(kind) + 'That\\u2019s a mark on you. Patrols notice you faster now.')")
rep("artSay('aoi', 'Two marks. More drummers, and they call each other in.')", "artSay('aoi', sprWhy(kind) + 'Two marks. More drummers, and they call each other in.')")
rep("cafSay('aoi', 'That punched a ticket. The servers notice us faster now.')", "cafSay('aoi', sprWhy(kind) + 'That punched a ticket. The servers notice us faster now.')")
rep("cafSay('aoi', 'Two tickets. More of them, and they call each other in.')", "cafSay('aoi', sprWhy(kind) + 'Two tickets. More of them, and they call each other in.')")
rep("raceSay('aoi', kind === 'kick' ? 'He called that a foul. One on you.' : 'That\\u2019s a foul on you. They spot you faster now.')", "raceSay('aoi', kind === 'kick' ? 'He called that a foul. One on you.' : sprWhy(kind) + 'That\\u2019s a foul on you. They spot you faster now.')")
rep("raceSay('aoi', 'Two fouls. More of them on the floor, and they call each other.')", "raceSay('aoi', sprWhy(kind) + 'Two fouls. More of them on the floor, and they call each other.')")
rep("gkSay('aoi', 'That was a strike. His enforcers spot us faster now.')", "gkSay('aoi', sprWhy(kind) + 'That was a strike. His enforcers spot us faster now.')")
rep("gkSay('aoi', 'Two strikes. Now they call each other in.')", "gkSay('aoi', sprWhy(kind) + 'Two strikes. Now they call each other in.')")
# the gym's back-ambush wipe at 0 is silent: give it the same floor event as the other four bases
rep("function gkQuiet(kind) { if (!gkLive()) return; var h = gkH(); if (h.noise <= 0) return;", "function gkQuiet(kind) { if (!gkLive()) return; var h = gkH(); if (h.noise <= 0) { ev('world:gym:quiet:' + kind + ':0'); return; }")

# --- rule text: boards, tips, roll cards ---
rep("<p>Fight where my patrols can see you, you get a <b>Card</b>. Three Cards and I read a name. <b>That student goes to Gouki.</b></p>",
    "<p>Be seen by my patrols and don\\u2019t put them down in the first round, you get a <b>Card</b>. Run out after they see you, still a Card. Three Cards and I read a name. <b>That student goes to Gouki.</b></p>")
rep("<p>Fighting where a patrol can see you adds a <b>Card</b>. Sneak up from behind and win to remove one. At <b>3 Cards</b>, a student on the list is taken to Gouki for good, unless you step in. Tap CARDS to see the list.</p>",
    "<p>A patrol that sees you costs a <b>Card</b> if you don\\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Card. Win a fight you start from behind to remove one (never below 0). At <b>3 Cards</b>, a student on the list is taken to Gouki for good, unless you step in. Tap CARDS to see the list.</p>")
rep("['aoi', 'One card on you. Every fight in the open adds another.', { mood: 'neutral' }]", "['aoi', 'One card on you. Every time they see us and we don\\u2019t win round one, another.', { mood: 'neutral' }]")
rep("<p>Fighting where a drummer can see you adds a <b>Mark</b>. Sneak up from behind and win to remove one. At <b>3 Marks</b>,",
    "<p>A drummer who sees you costs a <b>Mark</b> if you don\\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Mark. Win a fight you start from behind to remove one (never below 0). At <b>3 Marks</b>,")
rep("'A fight in the open puts a Ticket on you. Three Tickets and a name is read. That student goes out on the van to Gouki.'",
    "'If they see you and you don\\u2019t win round one, or you run out after they see you, that\\u2019s a Ticket. Leaving never wipes one; a clean hit from behind takes one off. Three Tickets and a name is read. That student goes out on the van to Gouki.'")
rep("['aoi', 'Every fight we start in the open, they call a foul on you.', { mood: 'neutral' }]",
    "['aoi', 'They see us and we don\\u2019t win round one, or we run out after they see us, they call a foul on you.', { mood: 'neutral' }]")
rep("<p>Fighting in the open, stepping in on a pacer, or a hurdle Bando kicks adds a <b>Foul</b>. Win a fight you start from behind to remove one. At <b>3 Fouls</b>,",
    "<p>A runner who sees you costs a <b>Foul</b> if you don\\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Foul. Stepping in on a pacer, or a hurdle Bando kicks, adds one at once. Win a fight you start from behind to remove one (never below 0). At <b>3 Fouls</b>,")
RULE = " Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing."
rep("Bells ' + h.bells + '/3. At three Cards, a name is read.</p>'", "Bells ' + h.bells + '/3. At three Cards, a name is read." + RULE + "</p>'")
rep("Bells ' + h.bells + '/3. At three Marks, a name is called.</p>'", "Bells ' + h.bells + '/3. At three Marks, a name is called." + RULE + "</p>'")
rep("Bells ' + h.bells + '/3. At three tickets, a name is read.</p>'", "Bells ' + h.bells + '/3. At three tickets, a name is read." + RULE + "</p>'")
rep("Whistles ' + h.bells + '/3. At three Fouls, a name is scratched.</p>'", "Whistles ' + h.bells + '/3. At three Fouls, a name is scratched." + RULE + "</p>'")
rep("Buzzers ' + h.bells + '/3. At three strikes, the PA reads a name.</p>'", "Buzzers ' + h.bells + '/3. At three strikes, the PA reads a name." + RULE + "</p>'")

# --- header comments of the five systems ---
rep("A fight in the open (not from behind) or defying Daigo puts a Card on him. A quiet win from behind wipes one.",
    "strike-rules (t1282u): seen and NOT winning round one (lost / escaped; wave 2 never counts), or seen and running out of the room, or defying Daigo, puts a Card on him. A clean win from behind wipes one (floor 0). Leaving resets nothing.")
rep("MARKS (= the library's Cards: a fight in the open,", "MARKS (= the library's Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open,")
rep("TICKETS (= the library's Cards: a fight in the open,", "TICKETS (= the library's Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open,")
rep("FOULS (= Cards / Marks: a fight in the open,", "FOULS (= Cards / Marks, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open,")
rep("STRIKES (= Cards: a fight in the open or stepping in = +1,", "STRIKES (= Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open or stepping in = +1,")

# --- the shared block (after the Gym system) ---
BLOCK = r'''/*STRIKERULES_BEGIN*/
/* strike-rules (Erik t1282u): ONE rule set for the five Ch1 spotted-penalty counters (Library CARDS, Art & Music MARKS, Cafeteria TICKETS, Storehouse FOULS, Gym STRIKES).
 * 1. HEAD-ON: a patrol that sees you and the fight starts head-on gives the strike only if you do not WIN round 1. Round 1 = the first round of the engagement:
 *    a plain fight is one round (the whole fight); a chain fight (ctx.wave) is judged after wave 1 (the ROUND 1 banner), wave 2 never adds a strike.
 *    Not won = lost or escaped. The strike lands at the fight's end (sprFront marks it at the start, sprFrontEnd pays it from each base's StakeBack).
 * 2. BACK AMBUSH: a fight that starts from behind and is won takes one off (ctx.libq etc. -> xQuiet, unchanged); the counters floor at 0 (no banking).
 * 3. SEEN THEN RAN: a patrol going '!' (alertOn) latches 'seen' for the room; leaving that room by any door or the exit before a fight starts = +1.
 *    A fight starting settles the latch (the fight's own rules apply). Nothing resets on leaving: the counters live in the save.
 * Scripted events (xev: the Haul stops, Daigo's orders, E1/E2 staged fights, pacer / hurdle, the Gym side-door bar) keep their own penalties.
 * Event-driven only: no loop, one cheap check inside alertOn / intGo / intExit. */
var SPR_B = { lib: { live: function () { return libHushLive(); }, noise: function (k, w) { return libNoise(k, w); } }, art: { live: function () { return artHushLive(); }, noise: function (k, w) { return artNoise(k, w); } },
  cafe: { live: function () { return cafHushLive(); }, noise: function (k, w) { return cafNoise(k, w); } }, field: { live: function () { return raceLive(); }, noise: function (k, w) { return raceNoise(k, w); } },
  gym: { live: function () { return gkLive(); }, noise: function (k, w) { return gkNoise(k, w); } } };
function sprBase() { var I = W.inside, D = I && INT[I.id]; return D && D.dg && SPR_B[D.dg] ? SPR_B[D.dg] : null; }
function sprWhy(kind) { return kind === 'fight' ? 'Round one didn\u2019t go our way. ' : kind === 'flee' ? 'They saw us, and we ran. ' : ''; }
function sprFront(ctx) { if (ctx.wave && ctx.wave.n === 2) { ev('world:spr:front:r2'); return; } ctx.sprF = 1; ev('world:spr:front:pend'); }
function sprFrontEnd(c, ok, noise) { if (!c || !c.sprF) return; c.sprF = 0; if (ok) { ev('world:spr:front:won'); return; } ev('world:spr:front:strike'); noise('fight', 1); }
function sprFightStart(ctx, boss) { if (W.sprSeen) { ev('world:spr:seen:fight'); W.sprSeen = null; } }
function sprSeen(q, why) { if (!W.inside || why === 'wave' || !q || !q.s) return; var B = sprBase(); if (!B || !B.live() || q.fldEnt || q.ring === 'gouki' || (W.dgF || []).indexOf(q) < 0) return;
  if (W.sprSeen && W.sprSeen.id === W.inside.id) return; W.sprSeen = { id: W.inside.id, key: q.key || q.id, why: why }; ev('world:spr:seen:' + W.inside.id + ':' + (q.key || q.id)); }
function sprLeave(toId) { var s = W.sprSeen; if (!s) return; if (W.inside && W.inside.id === toId) return; W.sprSeen = null; var B = sprBase(); if (!W.inside || W.inside.id !== s.id || !B || !B.live()) return; ev('world:spr:flee:' + s.id); B.noise('flee', 1); }
var sprAlert0 = alertOn; alertOn = function (q, L, why) { var r = sprAlert0.apply(this, arguments); try { sprSeen(q, why); } catch (eSp) { ev('world:spr:err'); } return r; };
var sprGo0 = intGo; intGo = function (id, o) { try { sprLeave(id); } catch (eSp) { ev('world:spr:err'); } return sprGo0.apply(this, arguments); };
var sprExit0 = intExit; intExit = function (quiet) { try { if (!quiet) sprLeave(null); } catch (eSp) { ev('world:spr:err'); } return sprExit0.apply(this, arguments); };
/*STRIKERULES_END*/
'''
rep("/*GKHUSH_END*/\n", "/*GKHUSH_END*/\n" + BLOCK)
open(p, 'w', encoding='utf-8').write(s)
print('applied')
