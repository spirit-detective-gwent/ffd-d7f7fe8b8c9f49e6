# chunk W2C-K: CH1_AUDIT K (object/look text, with LOCKED K-4 trophies / K-9), J-2, J-5, Idea 4, LOCKED #2 BOND_HALL/BOND_SHARE.
# Seal-lore (A-1, 'Knock them down and it lets go') is already fixed by chunk_a (A-1L); nothing to do here.
import re as _re
T = 'W2C'
# ---- K-1 On-Call Room box (Sota's handheld is NOT there)
rep(r"""cbox: 'A box marked \u6ca1\u53ce, locked. Sota\u2019s handheld is in there. The key went home with the teacher on call.' }""",
    r"""cbox: 'An empty box marked \u6ca1\u53ce. Taped on top: CONFISCATED ITEMS \u2192 STAFF ROOM.' }""", tag=T + ':K-1')
# ---- K-2 gym front door before the sub-bosses
rep(r"""      gouki_kneel: [R("Gouki's still kneeling at the doors."), A("We go in when we're ready.")],""",
    r"""      gouki_kneel: [A("Not yet. The pull's too strong this close."), R('Then we hurry.')],""", tag=T + ':K-2')
# ---- K-3 Staff Room locked lines
rep(r"""      staff: [A("Staff room's locked. Teachers went home hours ago."), R('Nurse moved south, by the pool.')],""",
    r"""      staff: [A("Staff Room's locked. Teachers left in a hurry."), R('Left us with it.')],""", tag=T + ':K-3')
rep(r"""'Staff Room. Locked tight. The janitor has every key in the school on one ring. Somebody might know where it is.'""",
    r"""'Staff Room. Locked tight. Only the janitor\u2019s ring opens it.'""", tag=T + ':K-3')
# ---- K-4 (LOCKED): Gouki's three red tokens are TROPHIES
rep(r"""      seal_none: [A('No marks yet. Press them in the Annex.')],
      seal_need: [A('Sealed by council order. Collect three marks and press them in the Annex ({n}/3).')],
      seal_done: [A("All three marks are in. The arena gate's open.")],""",
    r"""      seal_none: [A('No trophies yet. Place them in the Annex.')],
      seal_need: [A('Locked by council order. Find his three trophies and place them in the Annex ({n}/3).')],
      seal_done: [A("All three trophies are in. The arena gate's open.")],""", tag=T + ':K-4')
rep(r"""'Sealed by council order. Collect three marks and press them in the Annex (' + gymDone() + '/3).'""",
    r"""'Locked by council order. Find his three trophies and place them in the Annex (' + gymDone() + '/3).'""", tag=T + ':K-4')
rep(r"""<p>Eight cel rooms. Collect three <b>Council Marks</b>, press them in the Annex. Arena opens. Gouki waits on the Main Court.</p>""",
    r"""<p>Eight rooms. Find Gouki\u2019s three <b>trophies</b> and place them in the Annex. Arena opens. Gouki waits on the Main Court.</p>""", tag=T + ':K-4')
rep(r"""<p>Eight rooms. Collect three <b>Council Marks</b> and press them on the Annex board.</p>""",
    r"""<p>Eight rooms. Find Gouki\u2019s three <b>trophies</b> and place them on the Annex board.</p>""", tag=T + ':K-4')
rep(r"""title="Council Mark (' + GYMG[k]""", r"""title="Council trophy (' + GYMG[k]""", tag=T + ':K-4')
rep(r"""[['', '<p class="dim">Council Mark taken. (' + n + '/3)</p>'], ['aoi', 'Two more. Press them on the Annex board.', { mood: 'neutral' }]]""",
    r"""[['', '<p class="dim">Trophy taken. (' + n + '/3)</p>'], ['aoi', 'Two more. Place them on the Annex board.', { mood: 'neutral' }]]""", tag=T + ':K-4')
rep(r"""s.id === 'seal' ? 'Take mark' : s.id === 'slots' ? 'Press marks'""", r"""s.id === 'seal' ? 'Take trophy' : s.id === 'slots' ? 'Place trophies'""", tag=T + ':K-4')
rep(r"""'Take mark': 1, 'Press marks': 1,""", r"""'Take trophy': 1, 'Place trophies': 1,""", tag=T + ':K-4')
rep(r"""A red council token sits on a bench.</p>""", r"""A council trophy sits on a bench, Gouki\u2019s ring engraved on the base.</p>""", tag=T + ':K-4')
rep(r"""Iron and sweat. Another council mark, left like a dare.</p>""", r"""Iron and sweat. Another of his trophies, left like a dare.</p>""", tag=T + ':K-4')
rep(r"""<p class="dim">The Council Annex. Quiet. The bread smell of other bases never reaches here.</p>'], ['@tip', 'gymsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Press collected marks on the board.""",
    r"""<p class="dim">The Council Annex. Quiet. Even the hum stops at the door.</p>'], ['@tip', 'gymsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Place his trophies on the board.""", tag=T + ':K-4/K-8')
rep(r"""COUNCIL board. Three empty slots wait for red marks.</p>'], ['aoi', 'Bring his marks here. He left a trail on purpose.'""",
    r"""COUNCIL board. Three empty slots wait for his trophies.</p>'], ['aoi', 'Bring his trophies here. He left a trail on purpose.'""", tag=T + ':K-4')
rep(r"""Three marks burn on the board. The gray-coat letter is unlocked.</p>""", r"""Three trophies stand on the board. A drawer under it clicks open.</p>""", tag=T + ':K-4')
rep(r"""A Council Mark. A red token carved with Gouki\u2019s ring mark.</p>""", r"""A red council trophy, engraved with Gouki\u2019s ring.</p>""", tag=T + ':K-4')
rep(r"""Third mark. The Annex board will take them all.</p>""", r"""Third trophy. The Annex board will take them all.</p>""", tag=T + ':K-4')
rep(r"""Three marks bite the wood. Somewhere a bolt slides.</p>""", r"""Three trophies lock into the slots. Somewhere a bolt slides.</p>""", tag=T + ':K-4')
rep(r"""The letter under the marks. Gray ink. No name.</p>""", r"""The letter in the drawer. Gray ink. No name.</p>""", tag=T + ':K-4')
# ---- K-5 the piano remembers him (after the piano scene)
rep(r"""      cmus_piano: [A('One key sticks. It hums when you let go.')],""",
    r"""      cmus_piano: [A('One key sticks. It hums when you let go.')],
      cmus_piano2: [A('The four keys he played.'), R('{quiet}He\u2019ll play it again.{/quiet}')],""", tag=T + ':K-5')
rep(r"""if (!(typeof sayKey === 'function' && sayKey('cls', I.id + '_' + a))) sayLocked(CLS_LOOK[I.id][a]);""",
    r"""if (!(typeof sayKey === 'function' && sayKey('cls', I.id + '_' + a + (I.id === 'cmus' && a === 'piano' && SAVE.sota && SAVE.sota.s2 ? '2' : '')))) sayLocked(CLS_LOOK[I.id][a]);""", tag=T + ':K-5')
# ---- K-6 Ryo's object jokes
rep(r"""      ext: [A('Fire extinguisher, inspected last spring.'), R('Probably not rated for the dark.')],""",
    r"""      ext: [A('Fire extinguisher, inspected last spring.'), R('Wrong kind of fire.')],""", tag=T + ':K-6')
rep(r"""A fire extinguisher, inspected last spring. Probably not rated for the dark.'""", r"""A fire extinguisher, inspected last spring. Wrong kind of fire.'""", tag=T + ':K-6')
rep(r"""it whispered in your voice."), R("Don't like that.")],""", r"""it whispered in your voice."), R("Let it whisper. I'm still coming.")],""", tag=T + ':K-6')
# ---- K-8 the cafeteria's safe room is the Break Room (the Staff Room is the building with Sota's box); in_side line
a = s.index(" * (assets/cel_int/world/cf_*.webp, tools/v440/cafe.js)"); b = s.index("  in_staff: [['', '<p class=\"dim\">The Staff Room. Quiet.")
b = s.index('\n', b); seg = s[a:b]; c0 = seg.count('Staff Room')
assert 10 <= c0 <= 40, c0
s = s[:a] + seg.replace('Staff Room', 'Break Room') + s[b:]; LOG.append((T + ':K-8', c0))
rep(r"""['aoi', 'He practiced alone. Glad to.', { mood: 'neutral' }]""", r"""['aoi', 'He practiced alone. He liked it that way.', { mood: 'neutral' }]""", tag=T + ':K-8')
# ---- K-9 a: the lie, room by room; b: his name in the box
rep(r"""try { toast('Searched: ' + SRG.rooms[k].n + ' (' + kbRsN() + '/4)'); } catch (e) {} kbClear(0); return true; }""",
    r"""try { toast('Searched: ' + SRG.rooms[k].n + ' (' + kbRsN() + '/4)'); } catch (e) {} var rn = kbRsN(); setTimeout(function () { try { if (typeof comment === 'function') comment([['ryo', rn >= 4 ? '{quiet}Nobody at all.{/quiet}' : 'Nobody. He said he heard someone.']]); } catch (e) {} }, 700); /* W2C K-9a */ kbClear(0); return true; }""", tag=T + ':K-9')
rep(r"""  cbox: 'The \u6ca1\u53ce box. Comics, a yo-yo, somebody\u2019s phone charm. The electronics were moved out.',""",
    r"""  cbox: 'The \u6ca1\u53ce box. Comics, a yo-yo, somebody\u2019s phone charm. The electronics were moved out. A name tag on a cord: ARAI S., 1-B. Confiscated three times.',""", tag=T + ':K-9')
# ---- J-2 flat search lines: one rotating set, picked by zone
NOTH = [('lib', 'Nothing. Keep moving.'), ('art', 'Empty. The hum\\u2019s louder.'), ('caf', 'Not here. Somebody\\u2019s in the gym.'), ('fld', 'Nothing. Keep moving.'),
        ('gym', 'Empty. The hum\\u2019s louder.'), ('hint', 'Nothing. Keep moving.')]
old = "      nothing: [R('Nothing useful.')],"
for zone, line in NOTH:
    i = s.index(old); s = s[:i] + "      nothing: [R('" + line + "')], /* W2C J-2 " + zone + " */" + s[i + len(old):]; LOG.append((T + ':J-2', 1))
assert s.count(old) == 1  # the last one is the Ch2 Club Kitsune hint table: left alone
# ---- J-5 handheld chatter: each Ryo/Aoi pool cut to 3; challengers' openers short and tired, Sota's stays warm
i = s.index('var HH_BANTER = ') + len('var HH_BANTER = '); import json as _json
d, e = _json.JSONDecoder().raw_decode(s[i:]); nb = 0
for p in d:
    for k in ['walk', 'super', 'low', 'first', 'rematch', 'loss']:
        nb += max(0, len(d[p][k]) - 3); d[p][k] = d[p][k][:3]
s = s[:i] + _json.dumps(d, ensure_ascii=False, separators=(',', ':')) + s[i + e:]; LOG.append((T + ':J-5', nb))
rep(r"""q: 'You got us out. I\u2019ll pay you back with a beating. Kidding.' }""", r"""q: 'You got us out. One round. Then I\u2019m going back to the nurse.' }""", tag=T + ':J-5')
rep(r"""q: 'Ironclad hits like a vending machine. Want to feel it?' }""", r"""q: 'One round. I need my hands to stop shaking.' }""", tag=T + ':J-5')
# ---- Idea 4: Sota and the rescued side-quest kids (one time, the next Sota visit after any Ch1 side quest is turned in)
rep(r"""  var k = sotaSpotKey(h), P = k && SOTA_SPOTS[k]; if (!P) return false;
  var first = !o.spot[k];""",
    r"""  var k = sotaSpotKey(h), P = k && SOTA_SPOTS[k]; if (!P) return false;
  if (!o.bread && h.taught && ['sq_kenta', 'sq_aya', 'sq_riku', 'sq_yuto'].some(function (q) { var x = SAVE.sq && SAVE.sq[q]; return x && typeof x === 'object' && (x.st | 0) === 9; })) { o.bread = 1; save(); ev('world:sota:bread'); /* W2C Idea 4 */
    W.dlg = true; scene(null, sotaN([['', '<p class="dim">Sota nods down the hall, toward the nurse\u2019s door. The kids you brought back are in there.</p>'], ['s_boy', 'I gave her my bread. She stopped shaking.']]), function () { W.dlg = false; sotaTalk(next); }); return true; }
  var first = !o.spot[k];""", tag=T + ':Idea4')
# ---- LOCKED #2: BOND_SHARE / BOND_HALL (the separate 'It's the bond. Keep moving' line is merged into the last Aoi line)
rep(r"""  ['ryo', 'Back there, you dropped six of them with one swing. Can you pull the dark out of them too?'],
  ['aoi', 'No. I can put them down. Only your fire pulls it out of them. But I\u2019m bound up in this now: you, me and that fire. What runs through you reaches me.'],
  ['ryo', 'So we\u2019re tied together.'],
  ['aoi', 'It\u2019s the bond. Keep moving.']];""",
    r"""  ['ryo', 'You dropped six of \u2019em in one slash. You can knock that thing out of them too.'],
  ['aoi', 'I put them down. That\u2019s all my blade\u2019s ever done.'], ['', '<p class="dim">She looks at her sword.</p>'], ['aoi', '{slow}But the dark came out of them.{/slow}'],
  ['aoi', 'Your fire\u2026 you were right next to me.'],
  ['ryo', 'Great\u2026 so I\u2019m your battery now?'],
  ['aoi', 'The fire must have bonded with me too.'], ['', '<p class="dim">Behind them, a student groans.</p>'], ['aoi', '{fast}Move.{/fast}']];""", tag=T + ':#2')
rep(r"""  ['ryo', 'Back there. You dropped six of them with one swing.', { mood: 'neutral' }],
  ['ryo', '{fast}Can you pull the dark out of them too?{/fast}', { mood: 'neutral' }],
  ['aoi', 'No. I can put them down.{p} {slow}Only your fire pulls it out of them.{/slow} And what runs through you reaches me.', { mood: 'neutral' }],
  ['ryo', 'So it\u2019s a team thing. Fine.', { mood: 'neutral' }],
  ['aoi', '{fast}It\u2019s the bond. Keep moving!{/fast}', { mood: 'angry' }],""",
    r"""  ['ryo', 'You dropped six of \u2019em in one slash. You can knock that thing out of them too.', { mood: 'neutral' }],
  ['aoi', 'I put them down. That\u2019s all my blade\u2019s ever done.', { mood: 'neutral' }], ['', '<p class="dim">She looks at her sword.</p>'], ['aoi', '{slow}But the dark came out of them.{/slow}', { mood: 'neutral' }],
  ['aoi', 'Your fire\u2026 you were right next to me.', { mood: 'neutral' }],
  ['ryo', 'Great\u2026 so I\u2019m your battery now?', { mood: 'neutral' }],
  ['aoi', 'The fire must have bonded with me too.', { mood: 'neutral' }], ['', '<p class="dim">Behind them, a student groans.</p>'], ['aoi', '{fast}Move.{/fast}', { mood: 'angry' }],""", tag=T + ':#2')
rep(r"""where: 'the Cafeteria Staff Room'""", r"""where: 'the Cafeteria Break Room'""", tag=T + ':K-8')
rep(r"""'Staff Room. Locked. The teachers went home hours ago; the nurse moved south, by the pool.'""", r"""'Staff Room. Locked. The teachers left in a hurry.'""", n=2, tag=T + ':K-3')
