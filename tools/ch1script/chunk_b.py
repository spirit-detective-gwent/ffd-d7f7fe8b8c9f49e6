# CHUNK B: "the pull" for energy, one clue (the girl with paint and drums), library naming, Aoi's disclaimers
# B-1 the pull
rep(r"""['aoi', 'We still can\u2019t get near the gym.{p} {slow}That energy is still in the way.{/slow}', { mood: 'neutral' }], ['ryo', 'Weaker than it was, though.{p} Three of his are down.', { mood: 'neutral' }],""",
    r"""['aoi', 'We still can\u2019t get near the gym.{p} {slow}It pulls at us.{/slow}', { mood: 'neutral' }], ['ryo', 'Weaker than it was, though.{p} Three of his are down.', { mood: 'neutral' }],""", tag='B-1')
rep(r"""['ryo', '{slow}One more push, and that energy might give.{/slow}', { mood: 'neutral' }], ['aoi', '{slow}Then the way to Gouki may be free.{/slow}', { mood: 'neutral' }],""",
    r"""['ryo', '{slow}Three of his are down. The pull is weaker.{/slow}', { mood: 'neutral' }], ['aoi', '{slow}One more, and we might get through.{/slow}', { mood: 'neutral' }],""", tag='B-1')
rep(r"""['aoi', '{brisk}Then only the gym’s energy is left. That’s our path to Gouki.{/brisk}', { mood: 'neutral' }],""",
    r"""['aoi', '{brisk}Four down. The pull is almost gone. Now we go for Gouki.{/brisk}', { mood: 'neutral' }],""", tag='B-1')
rep(r"""    ['aoi', 'We still can\'t reach the gym. The energy hasn\'t thinned.'],
    ['nurse', 'It\'s grown since this morning.'],""",
    r"""    ['aoi', 'The pull is stronger than this morning.'],
    ['nurse', 'More of them every hour. Walking up there on their own.'],""", tag='B-1')
rep(r"""    ['ryo', 'Then we go faster. Who\'s handing out those lamps?'],""", r"""    ['ryo', 'Then we go faster.'],""", tag='B-2')
rep(r"""    ['aoi', 'Then we help who we can reach. Whoever carried that lamp for Gouki is still caught in it.'],""",
    r"""    ['aoi', 'Then we help who we can reach. Whoever carries for Gouki chose to.'],""", tag='B-2')
rep(r"""    ['aoi', 'Mizuno wasn\'t pulled in with the rest. Gouki picked him. Handed him a way in.'],""",
    r"""    ['aoi', 'Mizuno wasn\'t pulled in with the rest. Gouki picked him. Mizuno said yes.'],""", tag='I-1')
# B-2 the nurse hand-in after the library: one clue, nurse names Mai, one exchange per path
NUR = r"""    ['nurse', 'Paint and drums? That\u2019s Kurosawa Mai. The Art & Music Wing, north-east.', { dest: 1, mood: 'neutral' }],"""
RYO_IN = r"""    ['ryo', 'Mizuno talked. A girl ran things for Gouki. Paint on her sleeves, humming a drumbeat.', { mood: 'neutral' }],"""
AOI_IN = r"""    ['aoi', 'Mizuno said a girl ran things for Gouki. Paint on her sleeves. She hummed a drumbeat.', { mood: 'neutral' }],"""
PATH = {
  'fierce': r"""    ['ryo', 'Then that\u2019s next.', { mood: 'neutral' }],
    ['aoi', 'Eyes open. There might be students in there.', { mood: 'neutral' }]]""",
  'strategic': r"""    ['aoi', 'Paint and drums. We look before we go in.', { mood: 'neutral' }],
    ['ryo', 'Fine. Quick look.', { mood: 'neutral' }]]""",
  'balanced': r"""    ['ryo', 'If she carried for him, she chose it.', { mood: 'neutral' }],
    ['aoi', 'Then we stop her. And get the students out.', { mood: 'neutral' }]]""" }
def blk(path):
    return ('    fierce: [\n' + RYO_IN + '\n' + NUR + '\n' + PATH[path] + ',\n    balanced: [\n' + AOI_IN + '\n' + NUR + '\n' + PATH[path] +
            ',\n    strategic: [\n' + AOI_IN + '\n' + NUR + '\n' + PATH[path] + ' }')
i = s.index('var QTALK_MZ = { _mx: 1,'); j = s.index('var QTALK_MZ_TAIL = {', i)
old = s[i:j]
new = 'var QTALK_MZ = { _mx: 1, /* ch1-script B-2: one clue (the girl with paint and drums); no lamp, drum tape or box label */\n  fierce: {\n' + blk('fierce') + ',\n  balanced: {\n' + blk('balanced') + ',\n  strategic: {\n' + blk('strategic') + ' };\n'
rep(old, new, tag='B-2')
# B-2 the Mizuno interrogation: drop the box label / drum tape variants, keep the girl
LBL = r"""    ['mb_lib', '{slow}\u2026The lamp came in a box. Arts and Crafts label.{/slow}', { mood: 'calm' }],"""
rep(LBL, r"""    ['mb_lib', '{slow}\u2026A girl brought it. Paint on her sleeves. She hummed a drumbeat.{/slow}', { mood: 'calm' }],""", n=3, tag='B-2')
rep(r"""    ['aoi', 'Arts and Crafts. We have somewhere to start. Keep your voice down.', { mood: 'neutral' }],""", r"""    ['aoi', 'Paint and drums. That\u2019s somewhere to start.', { mood: 'neutral' }],""", tag='B-2')
rep(r"""    ['aoi', 'Arts and Crafts. We have a lead. Let him rest now.', { mood: 'neutral' }],""", r"""    ['aoi', 'Paint and drums. That\u2019s enough. Let him rest.', { mood: 'neutral' }],""", tag='B-2')
rep(r"""    ['aoi', 'Arts and Crafts label. A place, not a guess.', { mood: 'neutral' }],
    ['ryo', 'A labeled box means school mail. The nurse can trace it.', { mood: 'neutral' }]],""",
    r"""    ['aoi', 'Paint and drums. Two clubs, one wing.', { mood: 'neutral' }],
    ['ryo', 'Nurse\u2019ll know which.', { mood: 'neutral' }]],""", tag='B-2')
TAPE = r"""    ['mb_lib', 'They left his lamp on my desk. Drum tape round the base.', { mood: 'calm' }],"""
rep(TAPE, r"""    ['mb_lib', 'A girl carried his lamp in. Paint on her sleeves. She hummed a drumbeat.', { mood: 'calm' }],""", n=3, tag='B-2')
rep(r"""    ['ryo', 'Drum tape. Means nothing to me yet.', { mood: 'neutral' }],
    ['aoi', 'Then keep the detail instead of taking it out on him.', { mood: 'neutral' }],
    ['ryo', 'I heard you the first time. Drum tape. We find the drummer.', { mood: 'neutral' }]] },""",
    r"""    ['ryo', 'Paint and drums.', { mood: 'neutral' }],
    ['aoi', 'Then we find the drummer.', { mood: 'neutral' }]] },""", tag='B-2')
rep(r"""    ['ryo', 'Drum tape.{p} {slow}That\u2019s something.{/slow}', { mood: 'neutral' }],
    ['aoi', 'We don\u2019t need to push for more while he\u2019s shaking.', { mood: 'neutral' }],""",
    r"""    ['ryo', 'Paint and drums.{p} {slow}That\u2019s something.{/slow}', { mood: 'neutral' }],
    ['aoi', 'We don\u2019t push for more while he\u2019s shaking.', { mood: 'neutral' }],""", tag='B-2')
rep(r"""    ['ryo', '{brisk}Drum tape. No idea what it means yet.{/brisk}', { mood: 'neutral' }],""", r"""    ['ryo', '{brisk}Paint and drums.{/brisk}', { mood: 'neutral' }],""", tag='B-2')
rep(r"""    ['aoi', 'Paint and drums. We have the lead. Let go of his collar.', { mood: 'neutral' }],
    ['ryo', 'I got him talking.', { mood: 'neutral' }],
    ['aoi', '{slow}He’s shaking.{/slow} That isn’t an achievement.', { mood: 'neutral' }]],""",
    r"""    ['aoi', 'Let go of his collar.', { mood: 'neutral' }],
    ['ryo', 'He\u2019s talking.', { mood: 'neutral' }],
    ['aoi', '{slow}He’s shaking.{/slow}', { mood: 'neutral' }]],""", tag='B-2')
# B-3 one name: the library ("Archive" only for Mizuno's back room)
rep(r"""b: 'Library Archive', corner: 'W', chal: 'The archive is closed. Gouki\u2019s order. Leave.'""", r"""b: 'Library', corner: 'W', chal: 'The library is closed. Gouki\u2019s order. Leave.'""", tag='B-3')
rep(r"""if (id === 'q_mb_lib') return { n: 'Check Out the Library', steps: ['Check out the library (west: up Gate Avenue, left on the ring road, north at the corner)', 'Defeat Mizuno in the Library Archive', 'Report back to ' + NURSE_NAME] };""",
    r"""if (id === 'q_mb_lib') return { n: 'Stop Mizuno', steps: ['Go to the library (the red-brick building, west: up Gate Avenue, left on the ring road, north at the corner)', 'Free the students and stop Mizuno', 'Report back to ' + NURSE_NAME] };""", tag='B-3')
rep(r"""  mb_lib: 'Mizuno is still in the Library Archive. Up Gate Avenue to the ring road, left, then north at the corner: the red-brick building.',""",
    r"""  mb_lib: 'Mizuno went back to the library, the red-brick building in the west. Students are going in and not coming out.',""", tag='B-3')
rep(r"""'Find Mizuno in the Library Archive <small>""", r"""'Stop Mizuno in the library <small>""", tag='B-3')
rep(r"""board: { mb_lib: 'Library Archive (west): Mizuno.""", r"""board: { mb_lib: 'Library (west): Mizuno.""", tag='B-3')
rep(r"""lib: { mb: 'mb_lib', n: 'Library Archive', item""", r"""lib: { mb: 'mb_lib', n: 'Library', item""", tag='B-3')
rep(r"""Find the keys, free the students, then knock on the Archive door.' },""", r"""Find the keys, free the students, then face Mizuno in the back room.' },""", tag='B-3')
rep(r"""Beat Mizuno in the Library Archive and search the archive.'""", r"""Beat Mizuno in the library and search his back room.'""", tag='B-3')
rep(r"""'Found in the Library Archive after Mizuno.'""", r"""'Found in the library after Mizuno.'""", tag='B-3')
rep(r"""where: 'Library Archive', from: 'mb_lib'""", r"""where: 'The Library', from: 'mb_lib'""", tag='K-7')
rep(r"""aoi: ['Mizuno-kun. The archive isn\u2019t yours to close.',""", r"""aoi: ['Mizuno-kun. The library isn\u2019t yours to close.',""", tag='J-1')
rep(r"""aoi: 'Hayase\u2026 the archive was shut on Gouki\u2019s word. Not mine.' } };""", r"""aoi: 'Hayase\u2026 the library was shut on Gouki\u2019s word. Not mine.' } };""", tag='J-1')
# B-4 Aoi stops disclaiming
rep(r"""\u2026I\u2019m coming. Somebody has to keep you from burning up. Don\u2019t mistake that for agreeing with you.", { mood: 'neutral' }]],""",
    r"""\u2026I\u2019m coming. Somebody has to keep you from burning up.", { mood: 'neutral' }]],""", tag='B-4')
rep(r"""  ['aoi', 'I\u2019m taking the side because I won\u2019t let you drag me straight into it. Don\u2019t confuse that with approval.'],
  ['aoi', 'You\u2019re still rushing. I\u2019m still saying it. I\u2019ll cover what I can, not pretend this is clever.'],
  ['aoi', '{fast}I haven’t stopped arguing, Kazan. You’ve stopped listening.{/fast} Move, and I’ll keep us alive.']];""",
    r"""  ['aoi', 'You\u2019re rushing again. I\u2019ll cover you anyway.'],
  ['aoi', 'Still too fast. But I\u2019m with you.'],
  ['aoi', 'Fine. Fast. I\u2019ll watch your back.']];""", tag='B-4')
