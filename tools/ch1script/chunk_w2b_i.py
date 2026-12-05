# chunk W2B-I: CH1_AUDIT I-3 / I-4 (LOCKED_DECISIONS I-3: Ban keeps the gray coat, Gouki keeps one mention, roof glimpse has no coat).
# Wardens' SCENES.ending data, the codex entry and the post-chapter quest card are deliberately left unchanged.
T = 'W2B-I'
rep(r"""      ['ryo', 'We\u2019ll look for the gray coat.', { mood: 'neutral' }]]""",
    r"""      ['ryo', '{quiet}Tanaka. Mori. Kimura.{/quiet} You say their names every day you\u2019re in there.', { mood: 'neutral' }]]""", tag=T + ':I-3')
rep(r"""      ['ryo', 'He won\u2019t stay down. And yeah, I can hear you thinking \u201cI told you.\u201d', { mood: 'sad' }]],""",
    r"""      ['ryo', 'He won\u2019t stay down. Every time he gets up, one of them doesn\u2019t.', { mood: 'sad' }]],""", tag=T + ':I-4')
rep(r"""var GK_POST = ['Enjoy it, Kazan. The gray coat\u2019s already a day ahead of you.', 'The man in the gray coat never told me his name. Only that the stone was the first door.', 'I\u2019d do it again.""",
    r"""var GK_POST = ['I\u2019d do it again.""", tag=T + ':I-3')
rep(r"""'<p class="dim">{slow}For a second, a man in a grey coat seems to be watching from the gym roof.{/slow}{p} Then nobody is there.</p>'""",
    r"""'<p class="dim">{slow}For a second, someone seems to be watching from the gym roof.{/slow}{p} Then nobody is there.</p>'""", n=2, tag=T + ':I-3')
