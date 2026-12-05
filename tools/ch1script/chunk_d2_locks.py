# GGD-193 locked-text overrides for chunks A-D, plus locked #6, #7, #10 (applied after chunk_a..d)
# A-1 lock: 'Whatever they did, they won't remember it.'; Ryo's 21427 line deleted
rep(r"""    ['aoi', '\u2026has a piece of it inside. Whatever they did tonight, they won\u2019t remember.', { mood: 'neutral' }],""",
    r"""    ['aoi', '\u2026has a piece of it inside. Whatever they did, they won\u2019t remember it.', { mood: 'neutral' }],""", tag='A-1L')
rep(r"""    ['aoi', 'Most people can\u2019t even see the smoke. We both can.', { mood: 'neutral' }],
    ['ryo', 'Doesn\u2019t matter why. Who\u2019s still in there?', { hype: 1, mood: 'neutral' }]],""",
    r"""    ['aoi', 'Most people can\u2019t even see the smoke. We both can.', { mood: 'neutral' }]],""", tag='A-1L')
# C-2 balanced lock
rep(r"""    ['ryo', 'She marched kids to the gym on that beat. We end it.'],""", r"""    ['ryo', 'Every beat, another kid walks to Gouki.'],""", tag='C-2L')
# C-5: the approved Mizuno line (#7) in the library entrance
rep(r"""['ryo', '{quiet}He\u2019s reading names.{/quiet}', { mood: 'neutral' }]],""", r"""['ryo', '{quiet}Quiet ones always snap the hardest.{/quiet}', { mood: 'neutral' }]],""", tag='C-5L')
# D-4 lock (26014)
rep(r"""'The crack whispered to him. Gouki\u2019s crack, Gouki\u2019s lamp. He\u2019d keep the back-room key in the key cabinet.'""",
    r"""'The crack whispered to him. Gouki\u2019s crack. He\u2019d keep the back-room key in the key cabinet.'""", tag='D-4L')
# B-2 lock: the lamp is cut as a clue; the drum is the lead
DRUM = r"""    ['mb_lib', 'You hear them walking? That\u2019s Kurosawa\u2019s drum.{p} Every kid out there walks to her beat. {slow}Straight to Gouki.{/slow}', { mood: 'calm' }],"""
STOP = r"""    ['ryo', 'Then we stop the drum.', { hype: 1, mood: 'angry' }]]"""
FI = (r"""    ['ryo', 'The students you read off. Where did they go? {shout}Talk.{/shout}', { hype: 1, mood: 'rage' }],
    ['', '<p class="dim">Ryo grabs his collar. Mizuno flinches.</p>'],
""" + DRUM + r"""
    ['aoi', 'Let go of his collar.', { mood: 'neutral' }],
    ['ryo', 'He\u2019s talking.', { mood: 'neutral' }],
    ['aoi', '{slow}He\u2019s shaking.{/slow}', { mood: 'neutral' }],
""" + STOP)
BA = (r"""    ['ryo', 'Easy. Breathe.{p} {slow}The students you read off. Where did they go?{/slow}', { mood: 'neutral' }],
    ['', '<p class="dim">His shoulders drop. The shaking slows.</p>'],
""" + DRUM + "\n" + STOP)
ST = (r"""    ['aoi', 'The students you read off, Mizuno. Where did they go?', { mood: 'neutral' }],
""" + DRUM + "\n" + STOP)
blk = '    fierce: [\n' + FI + ',\n    balanced: [\n' + BA + ',\n    strategic: [\n' + ST + ' }'
i = s.index('BOND_Q.mini_mb_lib = {'); j = s.index('BOND_TXT.mini_mb_cafe = ', i)
rep(s[i:j], r"""BOND_Q.mini_mb_lib = { q: '<b>Aoi\u2019s call</b><p>The students he read off. Where did they go?</p>', /* ch1-script B-2 (GGD-193): the drum is the lead, no lamp */
  o: { fierce: ['Press him hard', 'Fierce'], strategic: ['Look for an angle', 'Strategic'], balanced: ['Calm him first', 'Compassionate'] } };
BOND_TXT.mini_mb_lib = { _mx: 1,
  fierce: {
""" + blk + ',\n  balanced: {\n' + blk + ',\n  strategic: {\n' + blk + ' };\n', tag='B-2L')
# QTALK_MZ: the nurse's locked line, the drum as the lead
NUR_OLD = r"""    ['nurse', 'Paint and drums? That\u2019s Kurosawa Mai. The Art & Music Wing, north-east.', { dest: 1, mood: 'neutral' }],"""
rep(NUR_OLD, r"""    ['nurse', 'Kurosawa Mai. The Art & Music Wing, north-east.{p} Every minute that drum plays, more of them walk.', { dest: 1, mood: 'sad' }],""", n=9, tag='B-2L')
rep(r"""    ['ryo', 'Mizuno talked. A girl ran things for Gouki. Paint on her sleeves, humming a drumbeat.', { mood: 'neutral' }],""",
    r"""    ['ryo', 'That drum out there. It walks the kids to Gouki.', { mood: 'neutral' }],""", n=3, tag='B-2L')
rep(r"""    ['aoi', 'Mizuno said a girl ran things for Gouki. Paint on her sleeves. She hummed a drumbeat.', { mood: 'neutral' }],""",
    r"""    ['aoi', 'The drum we keep hearing. Every kid walks to its beat, straight to Gouki.', { mood: 'neutral' }],""", n=6, tag='B-2L')
rep(r"""    ['aoi', 'Paint and drums. We look before we go in.', { mood: 'neutral' }],""", r"""    ['aoi', 'Then we find the drum. We look before we go in.', { mood: 'neutral' }],""", n=3, tag='B-2L')
rep(r"""    ['ryo', 'If she carried for him, she chose it.', { mood: 'neutral' }],
    ['aoi', 'Then we stop her. And get the students out.', { mood: 'neutral' }]]""",
    r"""    ['ryo', 'If she carried it for him, she\u2019s caught in it too.', { mood: 'neutral' }],
    ['aoi', 'Then we get her out.', { mood: 'neutral' }]]""", n=3, tag='B-2L')
rep(r"""    ['aoi', 'Gouki opens the cracks. Someone else carries for him. He breaks them one kid at a time.']],""",
    r"""    ['aoi', 'Gouki opens the cracks. The drum walks them up. He breaks them one kid at a time.']],""", tag='B-2L')
rep(r"""    ['aoi', 'Then we help who we can reach. Whoever carries for Gouki chose to.'],""", r"""    ['aoi', 'Then we help who we can reach. Starting with whoever plays that drum.'],""", tag='B-2L')
# codex (Mizuno) and journal: no lamp lead
rep(r"""Gouki opened a crack under it and had the lamp carried in from the Art & Music Wing. Mizuno broke his own rule for him. Beaten, his hold on the energy loosens, and the path to the next corner clears.""",
    r"""Gouki opened a crack under it, and Mizuno read names into it for him. Mizuno broke his own rule for him. Beaten, his hold on the pull loosens, and the path to the next corner clears.""", tag='B-2L')
rep(r"""Daimon\u2019s people brought a lamp, carried in by a girl from the Art & Music Wing, humming a drumbeat. A gift from G., she said. The Quiet Lamp.""",
    r"""Daimon\u2019s people brought a lamp. A gift from G. The Quiet Lamp.""", tag='B-2L')
# D-5 ending lock: confession, then the drum reveal (the Aoi's-call interrogation) after it
i = s.index("  post: [['', '<p class=\"dim\">The Quiet Lamp bursts in a shower of sparks."); j = s.index('  mizuno2: [[', i)
rep(s[i:j], r"""  post: [['', '<p class="dim">The Quiet Lamp bursts in a shower of sparks. The purple haze drains out of the crack.</p>'], /* ch1-script D-5 (GGD-193): confession, then the drum reveal */
    ['', '<p class="dim">Mizuno sags to his knees. He groans. His eyes start to focus.</p>'],
    ['mb_lib', '\u2026Nngh. My head. Where are the readers?', { mood: 'calm' }],
    ['mb_lib', 'Gouki came down here himself.{p} {slow}He put his hand on that crack, and it opened.{/slow}', { mood: 'calm' }],
    ['mb_lib', 'He said I could have all the quiet I wanted.{p} {slow}I only had to send them to his gym.{/slow}', { mood: 'calm' }],
    ['mb_lib', '{slow}Twelve.{/slow} I kept count. Every one was quiet. {slow}It was worth it.{/slow}', { mood: 'calm' }],
    ['ryo', '{slow}Twelve kids.{/slow} You counted them.', { mood: 'neutral' }],
    ['mb_lib', '{quiet}\u2026Every one.{/quiet}', { mood: 'calm' }],
    ['ryo', 'Then sit with that.', { mood: 'angry' }],
    ['aoi', 'Leave him, Kazan. The students first.', { mood: 'neutral' }],
    ['@bond', 'mini_mb_lib'],
    ['', '<p class="dim">Something glints by the east wall. An earring, old glass.</p>'],
    ['', '<p class="dim">Out in the gallery, a chain clatters to the floor. Mizuno limps off toward the Nurse\u2019s Office.</p>']],
""", tag='D-5L')
rep(r"""if (l[0] === 'ryo' && /^\{slow\}Twelve kids\./.test(t) && n) return ['ryo', '{slow}Twelve. And ' + w + '.{/slow} You counted them.', l[2]];""",
    r"""if (l[0] === 'ryo' && /^\{slow\}Twelve kids\./.test(t) && n) return ['ryo', '{slow}Twelve. And ' + w + ' tonight.{/slow} You counted them.', l[2]];""", tag='D-5L')
# nurse rule: no "report back" quest step
rep(r"""'Report back to ' + NURSE_NAME""", r"""'Back to the Nurse\u2019s Office'""", n=3, tag='D-5L')
# #10 library foyer, board, tips; taken east -> taken to Gouki; Roll -> list
rep(r"""    ['aoi', 'This place is huge. It\'s like a maze in here. The Archive could be behind any of these doors.', { mood: 'neutral' }], ['aoi', 'Look at the walls. Cracks, a whole wing from the shrine. The seal didn\u2019t crack these. Somebody cut these here. Gouki.', { mood: 'neutral' }], ['ryo', 'That voice is reading names. We go room by room.', { hype: 1, mood: 'neutral' }]],""",
    r"""    ['aoi', 'Mizuno\u2019s got students in here somewhere.', { mood: 'neutral' }], ['ryo', 'Someone\u2019s reading names\u2026{p} We find them before he gets to the end.', { hype: 1, mood: 'neutral' }]],""", tag='L-10')
i = s.index("  hush_board: [['', lnote('THE HUSH"); j = s.index('  haul_none: [[', i)
rep(s[i:j], r"""  hush_board: [['', lnote('LIBRARY RULES', '<p>Quiet.</p><p>Fight where my patrols can see you, you get a <b>Card</b>. Three Cards and I read a name. <b>That student goes to Gouki.</b></p><p class="sig">\u2014 Big Daigo, Floor Prefect</p>')],
    ['ryo', 'So if we\u2019re loud, somebody else pays for it.', { mood: 'neutral' }], ['aoi', 'Then we hit them from behind. Quietly.', { mood: 'neutral' }],
    ['@tip', 'libhush', { t: 'Cards', h: '<p>Fighting where a patrol can see you adds a <b>Card</b>. Sneak up from behind and win to remove one. At <b>3 Cards</b>, a student on the list is taken to Gouki for good, unless you step in. Tap CARDS to see the list.</p>' }]],
""", tag='L-10')
rep(r"""  if (typeof comment === 'function') comment([['', '<span class="dim">One Card off. Far off, a bell rings once.</span>'], ['aoi', t]]); else toast('One Card off. A bell rings (' + h.bells + '/3).');""",
    r"""  if (typeof comment === 'function') comment([['', '<span class="dim">One Card off. Far off, a bell rings once.</span>'], ['aoi', t]]); else toast('One Card off. A bell rings (' + h.bells + '/3).');
  if (h.bells === 1 && typeof helpTip === 'function') helpTip('librest', { t: 'Bells', h: '<p>Resting removes a Card but rings a <b>Bell</b>. At <b>3 Bells</b>, the Collection comes early: the patrol comes to take students.</p>' }); /* ch1-script #10 tip 2 */""", tag='L-10')
rep(r"""'Hush cards and bells: show the Roll'""", r"""'Hush cards and bells: show the list'""", tag='L-10')
rep(r"""lnote('THE ROLL \u00b7""", r"""lnote('THE LIST \u00b7""", n=3, tag='L-10')
rep(r"""<b>Taken to the gym:</b> ' + lo.join(', ') + '</p>' : '<p><b>Taken to the gym:</b> nobody</p>'""", r"""<b>Taken to Gouki:</b> ' + lo.join(', ') + '</p>' : '<p><b>Taken to Gouki:</b> nobody</p>'""", tag='L-10')
rep(r"""Missed \u2014 Yuto was taken east.""", r"""Missed \u2014 Yuto was taken to Gouki.""", tag='L-10')
rep(r"""Missed \u2014 Yuto was taken east before you could ask.""", r"""Missed \u2014 Yuto was taken to Gouki before you could ask.""", tag='L-10')
rep(r"""'They pin a Card on you if you talk. Three Cards, and they take you to Gouki\u2019s gym. {slow}Nobody comes back.{/slow}'""", r"""'They pin a Card on you if you talk. Three Cards, and they take you to Gouki. {slow}Nobody comes back.{/slow}'""", tag='L-10')
# #6 + #7 the nurse conversation after the fight
rep(r"""    ['nurse', 'I\u2019ve never seen anything like it. I don\u2019t know what\u2019s happening.', { mood: 'sad' }],
    ['aoi', 'You\u2019re safe now. I\u2019m Hayase Aoi.', { mood: 'neutral' }],
    ['nurse', 'Shiraishi. School nurse. Thank you. Both of you.', { mood: 'happy' }],
    ['@fn', function (next) { nurseReveal(next); }],
    ['aoi', 'Seen anyone else like them today?', { mood: 'neutral' }],
    ['@cin', 'memory'],
    ['nurse', 'Mizuno.{p} The student librarian. The same look in his eyes as those three.', { mood: 'neutral' }],
    ['@cin', 'point'],
    ['nurse', 'He went back to the library. Out the front, west along the plaza.', { mood: 'neutral' }],
    ['nurse', 'North up Gate Avenue to the ring road. Turn left, then north at the corner.', { mood: 'neutral' }],
    ['nurse', 'The red-brick building on your left. The <b>Library Archive</b> is inside.', { mood: 'neutral' }],
    ['aoi', 'Then let\u2019s go question him. He must know what\u2019s going on.', { mood: 'happy' }],
    ['ryo', 'Mizuno? He never even raises his voice. Library, then.', { hype: 1, mood: 'neutral' }],""",
    r"""    ['nurse', 'Aoi. Good, you found him.', { mood: 'happy' }],
    ['@fn', function (next) { nurseReveal(next); }],
    ['aoi', 'Didn\u2019t waste any time.', { mood: 'neutral' }],
    ['', '<p class="dim">Aoi nods at the bed.</p>'],
    ['aoi', 'And we got this one here before it got worse.', { mood: 'neutral' }],
    ['nurse', 'He\u2019ll pull through. Thank you, both of you.', { mood: 'happy' }],
    ['aoi', 'Where else have you seen students like this?', { mood: 'neutral' }],
    ['@cin', 'memory'],
    ['nurse', '\u2026The library. Mizuno was taking students in there this morning.{p} He had the same look in his eyes as the three you just put down.', { mood: 'neutral' }],
    ['@cin', 'point'],
    ['nurse', 'Out the front, west along the plaza.', { mood: 'neutral' }],
    ['nurse', 'North up Gate Avenue to the ring road. Turn left, then north at the corner.', { mood: 'neutral' }],
    ['nurse', 'The red-brick building on your left.', { mood: 'neutral' }],
    ['aoi', 'Then that\u2019s where the students are. We get them out.', { mood: 'neutral' }],
    ['', '<p class="dim">Ryo looks at his split knuckles.</p>'],
    ['ryo', 'Mizuno\u2026 Quiet ones always snap the hardest.', { mood: 'neutral' }],""", tag='L-6/7')
rep(r"""    ['ryo', 'The energy off the gym is too thick. We get near it, it starts to flood in.', { mood: 'neutral' }],
    ['aoi', 'That\u2019s what I warned you about. We can\u2019t just charge it.', { mood: 'neutral' }],""",
    r"""    ['ryo', 'Up at the gym, I saw Gouki dragging students inside. I should\u2019ve hit him right there.', { mood: 'angry' }],
    ['aoi', 'And he\u2019d have dragged you in next. Not like this. Not yet.', { mood: 'neutral' }],""", tag='L-7')
rep(r"""    ['ryo', 'That energy\u2019s a wall. We take a clear path and thin it a brick at a time.', { mood: 'neutral' }],
    ['aoi', '{brisk}Then we pull bricks. One student at a time.{/brisk}', { mood: 'neutral' }],""",
    r"""    ['ryo', 'Gouki\u2019s hauling students into the gym. Walking in now just hands him two more.', { mood: 'neutral' }],
    ['aoi', '{brisk}Then we take back what\u2019s his first. One student at a time.{/brisk}', { mood: 'neutral' }],""", tag='L-7')
rep(r"""    ['ryo', 'I\u2019m not walking us into that energy just to get to him.', { mood: 'neutral' }],
    ['aoi', 'Then we find another way. Wanting them safe isn\u2019t a way through.', { mood: 'neutral' }],""",
    r"""    ['ryo', 'Gouki\u2019s got students in that gym. I\u2019m not leaving them there.', { mood: 'neutral' }],
    ['aoi', 'We won\u2019t. But if we go in now, we\u2019re the next ones he drags.', { mood: 'neutral' }],""", tag='L-7')
