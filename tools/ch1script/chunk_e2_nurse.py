# Note (1), Dec 4 5:17 PM: no Mai confession or carry-in at the nurse. The Wing hand-in is a healing stop; E-5 carries the lead.
rep(r"""    ['aoi', 'She had a note from Gouki. Kurata, twelve-thirty. Dropping something off.', { mood: 'neutral' }], ['ryo', 'Then the cafeteria\u2019s next. Whatever he left, it\u2019s still there.', { mood: 'neutral' }], ['nurse', 'Kurata? The head server? I\u2019ve heard nothing odd from there.', { mood: 'neutral' }],
""", "", tag='E-N')
rep(r"""    ['mai', '{slow}\u2026Two hundred posters.{/slow} All of them said my name.', { mood: 'sad' }],
    ['ryo', 'Kurosawa. When did Gouki get to you?', { mood: 'neutral' }],
    ['mai', 'At the talent show sign-ups. He said nobody ever looked at me.{p} {slow}He was right.{/slow}', { mood: 'sad' }],
    ['mai', 'He said the whole school would hear me. Every kid, marching to my beat. All the way to his gym.', { mood: 'sad' }],
    ['aoi', 'He found what you wanted and sold it back to you.', { mood: 'neutral' }],
    ['mai', '{quiet}I just wanted someone to look.{/quiet}', { mood: 'sad' }],
""", "", tag='E-N')
rep(r"""    ['', '<p class="dim">He stops at Aya\u2019s cot. Two cots over, Mai tries to sit up.</p>'],
    ['mai', 'Gouki\u2014 no. Not her. You said\u2014', { mood: 'sad' }],
    ['gouki', 'You wanted them to hear you, Kurosawa. They did.{p} {slow}Now lie down.{/slow}', { mood: 'calm' }],
""", r"""    ['', '<p class="dim">He stops at Aya\u2019s cot.</p>'],
""", tag='E-N')
rep(r"""['nurse', 'More students, safe. Mizuno\u2019s behind the curtain. He won\u2019t say a word.', { mood: 'neutral' }]""", r"""['nurse', 'More students, safe. Sit down, both of you. Let me look at you.', { mood: 'neutral' }]""", tag='E-N')
