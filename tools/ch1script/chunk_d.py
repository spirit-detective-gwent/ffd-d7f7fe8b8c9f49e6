# CHUNK D: the library (outside the locked foyer #10)
# D-1 reading hall
rep(r"""  hall: [['', '<p class="dim">The reading hall. Every chair pushed in exactly. Someone has taped a hand-lettered sheet over the north door: SILENCE IS RESPECT\u2026 OR ELSE.</p>'],
    ['ryo', 'Or else what?', { mood: 'neutral' }], ['aoi', 'Shh. Look at the scuffs on the floor. Somebody walks the same loop between these tables, over and over. Patrols.', { mood: 'neutral' }]],""",
    r"""  hall: [['', '<p class="dim">The reading hall. Every chair pushed in exactly. A sheet is taped over the north door: SILENCE IS RESPECT. Under it, a column of names, each with a purple X.</p>'],
    ['ryo', '{quiet}I know some of these names.{/quiet}', { mood: 'neutral' }], ['aoi', 'Look at the floor. Same scuffs, same loop between the tables. Patrols.', { mood: 'neutral' }], ['ryo', 'Then we stay off their loop.', { mood: 'neutral' }]],""", tag='D-1')
rep(r"""    ['ryo', '\u201cOr else.\u201d I\u2019d like to see him try.', { hype: 1, mood: 'neutral' }],""", r"""    ['ryo', '\u201cRespect.\u201d That\u2019s not respect.', { hype: 1, mood: 'neutral' }],""", tag='D-1')
rep(r"""    ['aoi', 'He will. Stop advertising where we are.', { obj: 1, mood: 'neutral' }],
    ['ryo', '{fast}If he wants me quiet, he can come make me.{/fast}', { obj: 1, mood: 'neutral' }]],
    late: [
    ['aoi', 'You can tear the sign down later. Right now you\u2019re giving them our position.', { mood: 'neutral' }]],""",
    r"""    ['aoi', 'No. And you\u2019re too loud. Stay off the loop.', { obj: 1, mood: 'neutral' }],
    ['ryo', 'Fine. For now.', { obj: 1, mood: 'neutral' }]],
    late: [
    ['aoi', 'The sign can wait. They can hear you.', { mood: 'neutral' }]],""", tag='D-1')
rep(r"""    ['ryo', 'Anyone in here needs us, I\u2019m not walking past. Patrols can try me.', { mood: 'neutral' }],""", r"""    ['ryo', 'If anyone in here needs us, I\u2019m not walking past.', { mood: 'neutral' }],""", tag='D-1')
# D-2 Hina
rep(r"""    ['ryo', 'Hey. My library rules: you leave her alone.', { hype: 1, mood: 'neutral' }]],""", r"""    ['ryo', 'Hey. Let her go. {slow}Now.{/slow}', { hype: 1, mood: 'neutral' }]],""", tag='D-2')
rep(r"""['hina', 'They pin a card on you for talking. Three cards, they take you east. {slow}Nobody comes back from east.{/slow}', { mood: 'sad' }]""",
    r"""['hina', 'They pin a Card on you if you talk. Three Cards, and they take you to Gouki\u2019s gym. {slow}Nobody comes back.{/slow}', { mood: 'sad' }]""", tag='D-2')
# D-3 choice prompts and outcomes
rep(r"""  ask_dim: { hina: 'Walk on: Daigo stamps her third card and she is taken east. The patrol here stands down. Take her card: one Card on you. Stop him: one Card, and a fight.',
    yuto: 'Let it be: Yuto is taken east, the pages go to Mizuno (+2 HP), and this patrol stands down. Stop the prefect: one Card, and a fight.',
    coll: 'Stand aside: anyone still wired and at risk is taken east. The gallery patrol stands down. Stop them: one Card, and a fight.' },""",
    r"""  ask_dim: { hina: 'Walk away: Hina is taken to Gouki. The patrol here leaves. Take her Card: it goes on you. Stop Daigo: you get a Card, and a fight.',
    yuto: 'Walk away: Yuto is taken to Gouki, and Mizuno gets his pages (+2 HP). The patrol here leaves. Stop the prefect: you get a Card, and a fight.',
    coll: 'Stand aside: every student still held is taken to Gouki. The gallery patrol leaves. Stop them: you get a Card, and a fight.' },""", tag='D-3')
rep(r"""['bully3', 'Card three was called, Kazan. Move.', { mood: 'neutral' }]""", r"""['bully3', 'That\u2019s three Cards. Step aside, Kazan.', { mood: 'neutral' }]""", tag='D-3')
rep(r"""Two prefects walk Hina toward the east door.""", r"""Two prefects walk Hina toward the far door.""", tag='D-3')
rep(r"""['ryo', 'Give it here. The third one\u2019s mine.', { mood: 'neutral' }]""", r"""['ryo', 'Give it here. It\u2019s mine now.', { mood: 'neutral' }]""", tag='D-3')
rep(r"""T.push(['aoi', 'The ones we kept are with us, Kazan. Feel that.', { mood: 'neutral' }]);""", r"""T.push(['aoi', 'The ones we kept are with us, Kazan.', { mood: 'neutral' }]);""", n=3, tag='D-3')
# D-4 "a line from the other side", the back-room key, the tape
rep(r"""    ['aoi', 'A line from the other side. Gouki ran it here.', { mood: 'neutral' }],
    ['aoi', 'The crack talked him into it. Gouki\u2019s crack, Gouki\u2019s lamp. The key cabinet: he\u2019d keep the archive key there.', { mood: 'neutral' }]],""",
    r"""    ['aoi', 'Gouki cut that crack. It runs from here to his gym.', { mood: 'neutral' }],
    ['aoi', 'The crack whispered to him. Gouki\u2019s crack, Gouki\u2019s lamp. He\u2019d keep the back-room key in the key cabinet.', { mood: 'neutral' }]],""", tag='D-4')
rep(r"""A card: <i>Archive key \u2192 Big Daigo. Hide it with the AV tapes. \u2014M</i>""", r"""A card: <i>Back-room key \u2192 Big Daigo. Hide it with the AV tapes. \u2014M</i>""", tag='D-4')
rep(r"""['aoi', 'Someone called Big Daigo has the archive key. Who\u2019s that?', { mood: 'neutral' }]""", r"""['aoi', 'Someone called Big Daigo has the back-room key. Who\u2019s that?', { mood: 'neutral' }]""", tag='K-7')
rep(r"""<p><b>Got the Archive key \ud83d\udd11</b></p>""", r"""<p><b>Got the back-room key \ud83d\udd11</b></p>""", tag='K-7')
rep(r"""['aoi', 'The building didn\u2019t settle like this. Somebody cut them to end here. A line from the other side.', { mood: 'neutral' }]""",
    r"""['aoi', 'These cracks didn\u2019t come from the building settling. Somebody cut them to end here.', { mood: 'neutral' }]""", tag='D-4')
rep(r"""<p>Daimon cut this line himself, a line from the other side that runs under the whole school, shrine to gym. The dark comes down it to me. What I gather goes up it to him. I know what that does to a man. I let it.</p>""",
    r"""<p>Daimon cut this crack himself. It runs under the whole school, from the shrine to his gym. The dark comes down it to me. What I take from the students goes up it to him. I know what that does to a man. I let it.</p>""", tag='D-4')
rep(r"""The line in the floor drinks whatever comes off them.""", r"""The crack in the floor drinks whatever comes off them.""", tag='K-7')
rep(r"""['aoi', 'Toward the gym\u2026 Remember how the energy sat on those doors?', { mood: 'neutral' }]""", r"""['aoi', 'Toward the gym\u2026 That\u2019s the pull on those doors.', { mood: 'neutral' }]""", tag='J-1')
rep(r"""Somebody ran the leak here. A line from the other side.', { mood: 'neutral' }]""", r"""Somebody cut these here. Gouki.', { mood: 'neutral' }]""", tag='J-1')
# D-5 Mizuno's confession; the lines around it (nurse rule: nobody reports to Shiraishi-sensei)
rep(r"""    ['mb_lib', '{quiet}You came through my library. You unplugged my readers.{/quiet}{p} Gouki will hear about that.', { mood: 'calm' }],
    ['ryo', 'Mizuno. Move. Kids are getting hurt.', { mood: 'neutral' }],""",
    r"""    ['mb_lib', '{quiet}You came through my library. You freed my readers.{/quiet}{p} Gouki will hear about that.', { mood: 'calm' }],
    ['ryo', 'Mizuno. Stop. They\u2019re kids.', { mood: 'neutral' }],""", tag='D-5')
rep(r"""    ['aoi', 'He\u2019s coming round, Kazan. One clear answer, before he shuts down. How?', { mood: 'neutral' }],""",
    r"""    ['aoi', 'He\u2019s coming round. One answer before he shuts down: how did Gouki get to you?', { mood: 'neutral' }],""", tag='D-5')
rep(r"""    ['ryo', '{slow}Twelve students.{/slow}', { mood: 'neutral' }],
    ['aoi', 'The students you wired are safe. Shiraishi-sensei needs to hear every word of this.', { mood: 'neutral' }],
    ['ryo', 'Nurse’s Office, then. You too, Mizuno. Move.', { hype: 1, mood: 'angry' }],
    ['mb_lib', 'I will. \u2026The old librarians hid a lampglass earring by the east wall. Take it.', { mood: 'calm' }],""",
    r"""    ['ryo', '{slow}Twelve kids.{/slow} You counted them.', { mood: 'neutral' }],
    ['aoi', 'You read their names out. Every one.', { mood: 'neutral' }],
    ['mb_lib', '{quiet}They were late.{/quiet}', { mood: 'calm' }],
    ['aoi', 'The students you held are safe.', { mood: 'neutral' }],
    ['ryo', 'Get up, Mizuno. You don\u2019t get the quiet.', { hype: 1, mood: 'angry' }],
    ['mb_lib', '\u2026I know.', { mood: 'calm' }],
    ['', '<p class="dim">Something glints by the east wall. An earring, old glass.</p>'],""", tag='D-5')
rep(r"""if (l[0] === 'ryo' && /^\{slow\}Twelve students\./.test(t) && n) return ['ryo', '{slow}Twelve. And ' + w + '.{/slow}', l[2]];
    if (l[0] === 'aoi' && /^The students you wired are safe/.test(t) && n) return ['aoi', 'The ones still here are safe. Shiraishi-sensei needs to hear every word of this.', l[2]];""",
    r"""if (l[0] === 'ryo' && /^\{slow\}Twelve kids\./.test(t) && n) return ['ryo', '{slow}Twelve. And ' + w + '.{/slow} You counted them.', l[2]];
    if (l[0] === 'aoi' && /^The students you held are safe/.test(t) && n) return ['aoi', 'The ones still here are safe.', l[2]];""", tag='D-5')
rep(r"""  mizuno2: [['mb_lib', '\u2026So tired. I\u2019ll go to the Nurse\u2019s Office. The earring\u2019s by the east wall.', { mood: 'calm' }]],""",
    r"""  mizuno2: [['mb_lib', '\u2026So tired. I\u2019ll go to the Nurse\u2019s Office.', { mood: 'calm' }]],""", tag='D-5')
# D-6 capital C
rep(r"""Nobody pins cards on anyone now.""", r"""Nobody pins Cards on anyone now.""", tag='D-6')
# B-2 journal: one wing name
rep(r"""carried in by a girl from the Arts and Crafts studio, humming.""", r"""carried in by a girl from the Art & Music Wing, humming a drumbeat.""", tag='B-2')
rep(r"""[['mb_lib', 'Nobody went east tonight. {slow}\u2026How?{/slow}', { mood: 'calm' }]""", r"""[['mb_lib', 'Nobody was taken to Gouki tonight. {slow}\u2026How?{/slow}', { mood: 'calm' }]""", tag='D-3')
rep(r"""'<p class="lost"><b>Sent east:</b> ' + lo.join(', ') + '</p>' : '<p><b>Sent east:</b> nobody</p>'""", r"""'<p class="lost"><b>Taken to the gym:</b> ' + lo.join(', ') + '</p>' : '<p><b>Taken to the gym:</b> nobody</p>'""", tag='J-1')
# K-7 library hints: back-room key, "unplug"
rep(r"""hooks: [R('Empty hooks. We already have the archive key.')],""", r"""hooks: [R('Empty hooks. We already have the back-room key.')],""", tag='K-7')
rep(r"""archive_open: [A('The archive key fits. Silent Study is open.')],""", r"""archive_open: [A('The key fits. The back room is open.')],""", tag='K-7')
rep(r"""R('We need the archive key.')],""", r"""R('We need the back-room key.')],""", tag='K-7')
rep(r"""unplug_need: [A('Cables still running under that door. Unplug the students first ({n}/3).'), R('Then we unplug the rest.')],""",
    r"""unplug_need: [A('Cables still run under that door. Get the headphones off them first ({n}/3).'), R('Then the rest.')],""", tag='K-7')
rep(r"""unplug_done: [A("The west door's clear. That's the way into the Archive.")],""", r"""unplug_done: [A("The west door's clear. Mizuno's back there.")],""", tag='K-7')
rep(r"""toast('Empty hooks. You already have the archive key.')""", r"""toast('Empty hooks. You already have the back-room key.')""", tag='K-7')
rep(r"""toast(D.lock === 'okey' ? 'Kenta\u2019s key turns. The office is open.' : 'The archive key fits. Click.')""", r"""toast(D.lock === 'okey' ? 'Kenta\u2019s key turns. The office is open.' : 'The key fits. The back room is open.')""", tag='K-7')
rep(r"""toast('The way into the Archive is clear: the west door.')""", r"""toast('The west door\u2019s clear. Mizuno\u2019s back there.')""", n=2, tag='K-7')
rep(r"""akey: { n: 'Archive key',""", r"""akey: { n: 'Back-room key',""", tag='K-7')
rep(r"""addOld('Empty hooks. You already have the archive key.', SAY.lib.hooks);""", r"""addOld('Empty hooks. You already have the back-room key.', SAY.lib.hooks);""", tag='K-7')
rep(r"""addOld('The archive key fits. Click.', SAY.lib.archive_open);""", r"""addOld('The key fits. The back room is open.', SAY.lib.archive_open);""", tag='K-7')
rep(r"""addOld('The way into the Archive is clear: the west door.', SAY.hint.unplug_done);""", r"""addOld('The west door\u2019s clear. Mizuno\u2019s back there.', SAY.hint.unplug_done);""", tag='K-7')
