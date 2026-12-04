# CHUNK F: Cafeteria (+ locked F-1/F-4, I-2 PA after Kurata)
rep(r"""['aoi', '{slow}Too straight for a crack.{/slow} A conduit. He planted it.', { mood: 'neutral' }], ['ryo', '{quiet}Gouki.{/quiet}{p} {slow}A line from the other side.{/slow}', { mood: 'neutral' }], ['aoi', 'It runs toward the Dining Hall. Stamp it out, and Kurata loses it.', { mood: 'neutral' }]],""",
    r"""['aoi', '{slow}Too straight to be a crack.{/slow} Someone cut that.', { mood: 'neutral' }], ['ryo', '{quiet}Gouki.{/quiet}', { mood: 'neutral' }], ['aoi', 'That line feeds Kurata. Stamp it out and he\u2019s weaker when we reach him.', { mood: 'neutral' }]],""", tag='F-1')
rep(r"""['aoi', 'Staff Room. Go. Loud, Kazan, but Kurata just lost his line.', { mood: 'neutral' }]]""", r"""['aoi', 'Staff Room. Go. That was loud, Kazan, but Kurata just lost his line.', { mood: 'neutral' }]]""", tag='F-1')
rep(r"""Gouki\u2019s influence, drawn up a conduit he planted under the ovens, a line from the other side, turned Kurata\u2019s hunger into a rule""",
    r"""Gouki\u2019s hold, pulled up through a crack he cut under the ovens, turned Kurata\u2019s hunger into a rule""", tag='F-1')
rep(r"""Gouki planted a conduit under the track, a line from the other side, and set the toll""", r"""Gouki cut a crack under the track and set the toll""", tag='G-2')
rep(r"""Beaten, his hold on the energy loosens, and the path to the next corner clears.""", r"""Beaten, his hold on the pull loosens, and the path to the next corner clears.""", tag='J-1')
rep(r"""<b>Bando</b> is lapping the conduit Gouki planted on the Outdoor Track.""", r"""<b>Bando</b> is lapping the crack Gouki cut into the Outdoor Track.""", n=2, tag='F-1')
# F-2 board lines
rep(r"""  board: [['aoi', 'A fight in the open punches a ticket. Three, and they read a name.', { mood: 'neutral' }], ['aoi', 'Rest in the Staff Room, a bell rings. Three bells, the van leaves.', { mood: 'neutral' }]],""",
    r"""  board: [['aoi', 'A fight in the open puts a Ticket on you. Three Tickets and a name is read. That student goes out on the van to Gouki.', { mood: 'neutral' }], ['aoi', 'Resting in the Staff Room takes a Ticket off, but rings a Bell. Three Bells and the van leaves early.', { mood: 'neutral' }]],""", tag='F-2')
rep(r"""['aoi', 'Every one he fed tonight brings his lunch bell sooner.', { mood: 'neutral' }]""", r"""['aoi', 'Every kid he feeds makes the lunch bell ring sooner.', { mood: 'neutral' }]""", tag='F-2')
# F-3 library kids in the cafeteria
rep(r"""'I can taste food again. Real food. I don\u2019t remember sitting down. The counter\u2019s open, Kazan.'""", r"""'I can taste food again. Real food. The counter\u2019s open, Kazan.'""", tag='F-3')
rep(r"""'Lunch lady makes each of us one hot plate. Twelve yen. Clean it and you walk out brand new.'""", r"""'Hot plates at the counter. Twelve yen. Eat something, Kazan.'""", tag='F-3')
# F-4 (locked) Kurata down, the photo, the port line; I-2 PA after Kurata
rep(r"""['', '<p class="dim">{slow}Then nothing. He’s out cold.{/slow}</p>'], ['aoi', 'Let him sleep. Let\u2019s check the serving window.', { mood: 'neutral' }]],""",
    r"""['', '<p class="dim">Kurata is out cold, still holding an empty tray.</p>'], ['ryo', 'He fed them till they stopped fighting it.', { mood: 'angry' }], ['aoi', 'Leave him. The window.', { mood: 'neutral' }],
    ['', '<p class="dim">The PA clicks. Breathing.</p><p><b>\u201c{slow}Kurata. I\u2019ll eat without you.{/slow} Thirteen.\u201d</b></p>']], /* ch1-script I-2/I-5 */""", tag='F-4')
rep(r"""  clue: [['', '<p class="dim">The serving window. Empty trays.{p} {slow}No note this time.{/slow}</p>'], ['', '<p class="dim">Tucked under the window: a photo of two first-years in matching aprons. One is Kurata. The other is Gouki, years younger. The corner is torn off.</p>'], ['aoi', '{slow}Nothing.{/slow}{p} {quiet}Every other one left us a lead.{/quiet}', { mood: 'neutral' }], ['ryo', '{quiet}So where now?{/quiet}', { mood: 'neutral' }],
    ['aoi', '{slow}Think about the gym.{/slow}{p} That energy is still in the way.', { mood: 'neutral' }], ['ryo', '{quiet}So we still can\u2019t get to him.{/quiet}', { mood: 'neutral' }]],
  port: [['aoi', '{quiet}The nurse might see what we can’t.{/quiet}', { mood: 'neutral' }]],""",
    r"""  clue: [['', '<p class="dim">The serving window. Empty trays.</p>'], ['', '<p class="dim">Tucked under the window: a photo of two first-years in matching aprons. One is Kurata. The other is Gouki, years younger. The corner is torn off.</p>'], ['aoi', '{slow}No note this time.{/slow}', { mood: 'neutral' }], ['ryo', '{quiet}Fourteen kids tonight, for his best friend.{/quiet}', { mood: 'angry' }],
    ['aoi', 'And Gouki still threw him away. Neither of them gets a pass.', { mood: 'neutral' }]],
  port: [['aoi', 'Nothing here points anywhere. Get patched up. Then we think.', { mood: 'neutral' }]],""", tag='F-4')
