# The bottom (draft D2 cot/door beat): three days on the cot, a night at the door he doesn't open.
rep(r"""['aoi', 'Ryo.'], D('No answer.'), ['aoi', 'It\u2019s the second morning.'], ['aoi', 'Genji says you can stay as long as you want.'], D('A day passes. The light changes. The bowl is still full. The sound of the bag.'), D('{slow}Three days.{/slow}'), D('Ryo hasn\u2019t moved. His hand is closed. It opens.')]""",
    r"""['aoi', 'Ryo.'], D('No answer.'), ['aoi', 'It\u2019s the second morning.'], ['aoi', 'Genji says you can stay as long as you want.'],
        D('Night. Ryo is at the gym door with his shoes on. His hand is on the handle. It doesn\u2019t turn.'), D('Aoi finds him there.'),
        ['ryo', '{quiet}Sota had a rematch. Tomorrow.{/quiet}'], ['ryo', '{quiet}He was gonna make me buy the soda.{/quiet}'], ['ryo', '{quiet}\u2026And I can\u2019t even open a door.{/quiet}'],
        ['aoi', 'You opened it. You just didn\u2019t go.'], D('She walks him back to the cot.'),
        D('A day passes. The light changes. The bowl is still full. The sound of the bag.'), D('{slow}Three days.{/slow}'), D('Ryo hasn\u2019t moved. His hand is closed. It opens.')]""", 1, 'cot:door')
