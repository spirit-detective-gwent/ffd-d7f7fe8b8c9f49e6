# CHUNK E: Art & Music Wing (+ locked E-3/E-5, I-2 PA after Mizuno and Mai)
# E-1 the Marks pass
rep(r"""  ask_dim: { e2: 'Let it run: Gouki\u2019s invitations go to the gym (Mai +2 HP) and Fujii Kaito carries them. He is gone for good. This room\u2019s patrol stands down. Stop the press: one Mark, and a fight. Win and Kaito is safe.',
    e3: 'Stay hidden: Daichi is marked. Free Kaede\u2019s mural before the next Walk-Out and he is safe; if the Walk-Out comes first, he is gone. Step in: one Mark, and a fight. Win and he is safe now.' },""",
    r"""  ask_dim: { e2: 'Let it run: the press keeps printing Gouki\u2019s invitations, Mai gets +2 HP, and Fujii Kaito carries them to the gym. He is gone for good. The patrol here leaves. Stop the press: you get a Mark, and a fight. Win and Kaito is safe.',
    e3: 'Stay hidden: Daichi has a purple X on his hand. Free Kaede\u2019s mural before the next Walk-Out and he is safe. If the Walk-Out comes first, he is gone. Step in: you get a Mark, and a fight. Win and he is safe now.' },""", tag='E-1')
rep(r"""'@tip', 'arthush', { t: 'Keep tempo', h: '<p>A fight in the open puts a <b>Mark</b> on Ryo. Hit a drummer <b>from behind</b> and win: it wipes one. At <b>three Marks</b> a name on the Tempo Board is called and marched to the gym, for good, unless you get between them.</p><p>Mai\u2019s <b>downbeat</b> freezes the patrols for a moment: cross on the beat. In the Kiln Lounge, the couch or a machine is a <b>rest</b>: one Mark off, one <b>Bell</b> on. Three Bells and the Count-off comes early. Tap MARKS to see the board.</p>' }]],""",
    r"""'@tip', 'arthush', { t: 'Keep tempo', h: '<p>Fighting where a drummer can see you adds a <b>Mark</b>. Sneak up from behind and win to remove one. At <b>3 Marks</b>, a student on the Tempo Board is marched to Gouki for good, unless you step in.</p><p>Mai\u2019s <b>downbeat</b> freezes the patrols: cross on the beat. Tap MARKS to see the board.</p>' }]],""", tag='E-1')
rep(r"""'@tip', 'artwalk', { t: 'Walk-Out', h: '<p>Walk into them to <b>step in</b>: one <b>Mark</b>, and a fight. Win and Iori is safe. Lose or run and he is gone.</p><p>Let them reach the doors and Iori is <b>gone for good</b>. This room\u2019s patrol stands down.</p>' }]],""",
    r"""'@tip', 'artwalk', { t: 'Walk-Out', h: '<p>Walk into them to step in: you get a <b>Mark</b>, and a fight. Win and Iori is safe. Lose or run and he is <b>gone for good</b>. The patrol in this room leaves.</p>' }]],""", tag='E-1')
rep(r"""  if (typeof comment === 'function') comment([['', '<span class="dim">One mark off. Out in the hall, a bell rings once.</span>'], ['aoi', t]]); else toast('One mark off. A bell rings (' + h.bells + '/3).');""",
    r"""  if (typeof comment === 'function') comment([['', '<span class="dim">One Mark off. Out in the hall, a bell rings once.</span>'], ['aoi', t]]); else toast('One Mark off. A bell rings (' + h.bells + '/3).');
  if (h.bells === 1 && typeof helpTip === 'function') helpTip('artrest', { t: 'Bells', h: '<p>Resting removes a Mark but rings a <b>Bell</b>. At <b>3 Bells</b>, the Count-off comes early and a name is called.</p>' }); /* ch1-script E-1 tip 2 */""", tag='E-1')
# E-2 Archive / wiring
rep(r"""['aoi', 'Like the Archive\u2019s. Gouki is wiring this school to himself.',""", r"""['aoi', 'Like the one in the library. Gouki is cutting these all over the school.',""", tag='E-2')
rep(r"""['aoi', 'A crack under that bench. Like the Archive\u2019s. Gouki is wiring this place.', { mood: 'neutral' }]""", r"""['aoi', 'A crack under that bench. Like the one in the library. Gouki is cutting them everywhere.', { mood: 'neutral' }]""", tag='E-2')
# E-3 (locked) Mai on the floor + I-2 PA after Mai
rep(r"""  post: [['', '<p class="dim">The last cymbal rings out. Mai drops. Her sticks roll off the stage.</p>'], ['ryo', 'Kurosawa. Hey. What did Gouki give you?', { mood: 'neutral' }],
    ['', '<p class="dim">Nothing. She\u2019s out cold.</p>'], ['ryo', 'Come on. Wake up.', { mood: 'neutral' }], ['aoi', 'She\u2019s breathing. Let her sleep it off.', { mood: 'neutral' }],""",
    r"""  post: [['', '<p class="dim">The last cymbal rings out. Mai drops.</p>'],
    ['', '<p class="dim">She\u2019s out cold. Her drumsticks are still in her hands.</p>'], ['ryo', 'Look at the board. She crossed off every name herself.', { mood: 'angry' }], ['aoi', 'Leave her. The drum\u2019s stopped. Listen.', { mood: 'neutral' }],
    ['', '<p class="dim">The PA clicks. Breathing.</p><p><b>\u201c{slow}Mai always did lose the beat.{/slow} Eleven.\u201d</b></p>'], /* ch1-script I-2/I-5 */""", tag='E-3')
rep(r"""['ryo', 'Just tired. We carried Mai in. She\u2019s still out.', { mood: 'neutral' }], """, r"""""", tag='E-3')
# E-4 light lines
rep(r"""['ryo', 'Can\u2019t punch sound.', { mood: 'neutral' }]""", r"""['ryo', 'Can\u2019t punch a wall of sound.', { mood: 'neutral' }]""", tag='E-4')
rep(r"""['ryo', 'Pads. I can hit things in order.', { mood: 'neutral' }]""", r"""['ryo', 'Pads. On the beat. Got it.', { mood: 'neutral' }]""", tag='E-4')
# E-5 (locked) the note
rep(r"""  clue: [['', '<p class="dim">A note, taped to the snare. Heavy block capitals: KURATA \u00b7 12:30. DROPPING SOMETHING OFF. KEEP THE BEAT GOING TILL I\u2019M BACK. \u2014 G.D.</p>'], ['aoi', '{slow}Gouki\u2019s hand.{/slow} He was going to the cafeteria. Kurata\u2019s kitchen.', { mood: 'neutral' }], ['ryo', 'Lunch was hours ago. Whatever he dropped off is still in there. Nurse first.', { mood: 'neutral' }]],
  port: [['aoi', 'The nurse started us on this. Let\u2019s tell her.', { mood: 'neutral' }], ['ryo', 'Nurse\u2019s office, now.', { mood: 'neutral' }]],""",
    r"""  clue: [['aoi', 'The drum\u2019s stopped. They\u2019re still walking.', { mood: 'sad' }], ['ryo', 'Slower.{p} {slow}\u2026So it was never her. It\u2019s him.{/slow}', { mood: 'angry' }],
    ['', '<p class="dim">A note, taped to the snare. Heavy block capitals: KURATA \u00b7 12:30. DROPPING SOMETHING OFF. KEEP THE BEAT GOING TILL I\u2019M BACK. \u2014 G.D.</p>'], ['aoi', '{slow}Gouki\u2019s hand\u2026{/slow}', { mood: 'neutral' }], ['ryo', '{quiet}Kurata. Twelve-thirty.{/quiet} Then that\u2019s where he went.', { mood: 'neutral' }]],
  port: [['ryo', 'Nurse\u2019s office. Then the cafeteria.', { mood: 'neutral' }]],""", tag='E-5')
# I-2/I-5 PA after Mizuno (end of the library post)
rep(r"""    ['', '<p class="dim">Out in the gallery, a chain clatters to the floor. Mizuno limps off toward the Nurse\u2019s Office.</p>']],""",
    r"""    ['', '<p class="dim">Out in the gallery, a chain clatters to the floor. Mizuno limps off toward the Nurse\u2019s Office.</p>'],
    ['', '<p class="dim">The PA clicks. Breathing.</p><p><b>\u201c{slow}One shelf down.{/slow} Nine in my bleachers.\u201d</b></p>']], /* ch1-script I-2/I-5 */""", tag='I-2')
