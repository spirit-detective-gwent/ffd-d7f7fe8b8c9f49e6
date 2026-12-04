# locked #3 (text known): the nurse-office comeback
rep(r"""    ['ryo', 'No. You\u2019re in the wrong place.', { hype: 1, mood: 'neutral' }]],""", r"""    ['ryo', 'Nah. Right office. Wrong day for you.', { hype: 1, mood: 'neutral' }]],""", tag='L-3')
# CHUNK C: pre-boss banter, last talk at the gym doors, walking into boss rooms
rep(r"""    ['aoi', '{fast}With no idea what that book does. Do you ever hear yourself?{/fast}', { obj: 1 }],
    ['ryo', 'I hear him using those students. That\u2019s enough.', { obj: 1 }]],
    strategic: [
    ['aoi', 'He reads a line, then Gouki\u2019s crack pulses.'],
    ['ryo', '{brisk}So we move between the line and the pulse.{/brisk}'],
    ['aoi', 'I\u2019ll count it. Watch for his next breath.']],
    balanced: [
    ['ryo', 'Every page is taking something from them. We need to stop it.'],
    ['aoi', 'I know. And I need to know when Gouki\u2019s crack will pulse.'],
    ['ryo', 'One gap. Then we move. They can\u2019t keep waiting.'],
    ['aoi', 'One clear gap. Not one you wish was there.']] },""",
    r"""    ['aoi', 'His book takes people. Look first.', { obj: 1 }],
    ['ryo', 'I\u2019ll look. Then I\u2019ll hit him.', { obj: 1 }]],
    strategic: [
    ['aoi', 'Every time he reads, the crack flares. Watch for it.'],
    ['ryo', 'Then I hit him when he stops to breathe.'],
    ['aoi', 'I\u2019ll call it.']],
    balanced: [
    ['ryo', 'Every page he reads takes something from them.'],
    ['aoi', 'I know. We stop him the moment he breathes.'],
    ['ryo', 'One gap. Then we move.'],
    ['aoi', 'A real gap. Not one you wish for.']] },""", tag='C-1')
rep(r"""    ['ryo', '{fast}That beat’s in my skull. I’m shutting her up.{/fast}', { hype: 1 }],
    ['aoi', 'Charge into her rhythm and you\u2019re playing her song.', { obj: 1 }],
    ['ryo', '{fast}I’m not asking you to like it. Stay out of my swing.{/fast}', { obj: 1 }]],
    strategic: [
    ['aoi', 'Every fourth beat, she looks down at Gouki\u2019s crack, like she\u2019s taking orders.'],
    ['ryo', '{brisk}Then she can’t see us change sides on that beat.{/brisk}'],
    ['aoi', 'Good. Leave her watching where we were.']],
    balanced: [
    ['ryo', 'One bar. Then we get her out of that rhythm.'],
    ['aoi', 'I want three. A wrong beat puts both of us under it.'],
    ['ryo', 'And waiting leaves her under it. One bar, then the opening.'],
    ['aoi', 'I\u2019ll count. You wait for the opening, not just the end of the bar.']] },""",
    r"""    ['ryo', 'That beat\u2019s in my head. I\u2019m shutting it off.', { hype: 1 }],
    ['aoi', 'Charge in on her beat and you play her song.', { obj: 1 }],
    ['ryo', 'Then stay out of my swing.', { obj: 1 }]],
    strategic: [
    ['aoi', 'Every fourth beat she looks at the crack, like she\u2019s taking orders.'],
    ['ryo', 'Then she won\u2019t see us switch sides.'],
    ['aoi', 'On the fourth beat.']],
    balanced: [
    ['ryo', 'She marched kids to the gym on that beat. We end it.'],
    ['aoi', 'On three. Not before.'],
    ['ryo', 'Fine. Three.']] },""", tag='C-2')
rep(r"""    ['ryo', '{fast}Then stop talking like I need permission.{/fast}', { obj: 1 }]],""", r"""    ['ryo', 'Then watch my back.', { obj: 1 }]],""", tag='C-3')
rep(r"""    ['ryo', '{fast}You done telling me what I can\u2019t do? Watch my back.{/fast}', { obj: 1, mood: 'neutral' }]],""",
    r"""    ['ryo', 'He\u2019s been running for days. I\u2019m ending it. Watch my back.', { obj: 1, mood: 'neutral' }]],""", tag='C-3')
rep(r"""    ['aoi', 'Tell me which side before you move. I\u2019m still trying to catch up.', { mood: 'neutral' }]] },""",
    r"""    ['aoi', 'Call your side before you move. I\u2019ll take the other.', { mood: 'neutral' }]] },""", tag='C-3')
# C-4 last talk before the gym doors (fierce.fierce, fierce.strategic, balanced.fierce)
rep(r"""    ['ryo', '{fast}No more waiting. We go through those doors.{/fast}', { hype: 1, mood: 'neutral' }],
    ['aoi', '{fast}Your temper isn’t a key.{/fast} I’m watching the sides because you won’t.', { mood: 'neutral' }],
    ['ryo', '{fast}Watch them, then. I’m done standing here.{/fast}', { mood: 'neutral' }]],""",
    r"""    ['ryo', 'That\u2019s the gym. Everyone we couldn\u2019t save is in there.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'Then we don\u2019t waste it. Sides, then doors.', { mood: 'neutral' }],
    ['ryo', 'Fine. Then I go through.', { mood: 'neutral' }]],""", tag='C-4')
rep(r"""    ['ryo', 'One look. Don\u2019t turn it into another lecture.', { mood: 'neutral' }]] },""", r"""    ['ryo', 'One look. Tanaka\u2019s in there.', { mood: 'neutral' }]] },""", tag='C-4')
rep(r"""    ['ryo', 'No more waiting. We go through those doors.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'Then go first. I\u2019ll watch the sides.', { mood: 'neutral' }],
    ['ryo', 'Deal. Anybody gets hit, it\u2019s me, not them.', { mood: 'neutral' }]],""",
    r"""    ['ryo', 'Tanaka, Mori, Kimura. They\u2019re in there.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'I know. Go first. I\u2019ve got the sides.', { mood: 'neutral' }],
    ['ryo', 'If anyone gets hit, it\u2019s me, not them.', { mood: 'neutral' }]],""", tag='C-4')
# C-5 walking into the boss rooms + approach lines
rep(r"""['aoi', 'That crack isn\u2019t natural. Gouki put it there to feed him. Careful.', { mood: 'neutral' }], ['ryo', 'Mizuno never even raised his voice in class. Now look at him.', { mood: 'neutral' }]],""",
    r"""['aoi', 'That crack is Gouki\u2019s. It feeds him through Mizuno. Careful.', { mood: 'neutral' }], ['ryo', '{quiet}He\u2019s reading names.{/quiet}', { mood: 'neutral' }]],""", tag='C-5')
rep(r"""['aoi', '{slow}A conduit. He planted it.{/slow}', { mood: 'neutral' }]""", r"""['aoi', '{slow}That purple line in the floor. Gouki put it there.{/slow}', { mood: 'neutral' }]""", tag='C-5')
rep(r"""    ['ryo', 'No sneaking. They should see this coming.', { hype: 1, mood: 'neutral' }],""", r"""    ['ryo', 'No sneaking. Let them see me coming.', { hype: 1, mood: 'neutral' }],""", n=3, tag='C-5')
rep(r"""    ['aoi', 'That was loud enough, Kazan. Everything in there heard you. Stay sharp.', { mood: 'neutral' }],
    ['ryo', 'Good. Saves me knocking.', { mood: 'neutral' }]],""",
    r"""    ['aoi', 'That was loud enough. Everything in there heard you. Stay sharp.', { mood: 'neutral' }],
    ['ryo', 'Good. Let them come.', { mood: 'neutral' }]],""", tag='C-5')
