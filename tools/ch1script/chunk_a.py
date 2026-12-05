# CHUNK A: grounds, first lore, Ryo's barks, sub-boss talk, cards, partner talk at the gym
# A-1 m1 lore: no "knock them down and it lets go" rule
rep(r"""['aoi', 'Did you see that smoke leave?{p} That was <strong>the dark</strong>. A scrap of it, leaking out through the broken seal.', { mood: 'neutral' }],""",
    r"""['aoi', 'Did you see that smoke leave?{p} That was <strong>the dark</strong>. It\u2019s getting into people through the broken seal.', { mood: 'neutral' }],""", tag='A-1')
rep(r"""    ['aoi', '\u2026has a piece of it inside. Knock them down and it lets go. They won\u2019t remember a thing.', { mood: 'neutral' }],
    ['aoi', 'Most people can\u2019t see it at all. You can because of the flame. I can because of my family.', { mood: 'neutral' }],
    ['ryo', 'Then I knock them down until it lets go. Who else is in there?', { hype: 1, mood: 'neutral' }]],""",
    r"""    ['aoi', '\u2026has a piece of it inside. Whatever they did tonight, they won\u2019t remember.', { mood: 'neutral' }],
    ['ryo', 'Then it\u2019s not on them.', { mood: 'neutral' }],
    ['aoi', 'Most people can\u2019t even see the smoke. We both can.', { mood: 'neutral' }],
    ['ryo', 'Doesn\u2019t matter why. Who\u2019s still in there?', { hype: 1, mood: 'neutral' }]],""", tag='A-1')
# A-2 m3 seal lore, four short lines
rep(r"""    ['aoi', 'It was a <strong>seal</strong>. Two halves of one stone: the Blade and the Flame. Someone broke it last night, and the Flame went looking.', { mood: 'neutral' }],
    ['aoi', 'And he\u2019d have to know it was there. Nobody remembers that shrine.', { mood: 'neutral' }],
    ['ryo', 'Somebody did.', { mood: 'neutral' }],
    ['ryo', '{slow}…And came straight to me.{/slow}', { mood: 'neutral' }],
    ['aoi', 'Fire like that doesn\u2019t pick the strongest. It definitely doesn\u2019t pick a delinquent who sleeps through homeroom. Why you, Kazan?', { mood: 'neutral' }],
    ['ryo', 'Wish I knew. It hasn\u2019t said.', { mood: 'neutral' }], ['', '<p class="dim">A flicker of flame runs over Ryo\u2019s knuckles, then fades.</p>']],""",
    r"""    ['aoi', 'The <strong>seal</strong> was one stone in two halves. The Blade, and the Flame.', { mood: 'neutral' }],
    ['aoi', 'The Blade is mine. The Flame went looking, and found you.', { mood: 'neutral' }],
    ['ryo', 'Why me?', { mood: 'neutral' }],
    ['aoi', 'I don\u2019t know. It doesn\u2019t pick the strongest.{p} It picked you.', { mood: 'neutral' }],
    ['ryo', 'Wish it had said why.', { mood: 'neutral' }], ['', '<p class="dim">A flicker of flame runs over Ryo\u2019s knuckles, then fades.</p>']],""", tag='A-2')
# A-3 barks
rep(r"""var RYO_BARK = ['Finally, someone to hit.', 'Oh, you want some?', 'Bring it!', 'Come on, then!', 'Took you long enough.'];""",
    r"""var RYO_BARK = ['Let him go.', 'Get away from him!', 'Wake up!', 'Nobody goes to Gouki today.', 'Come on, then.'];""", tag='A-3')
# A-4 sub-boss talk (Ryo's side) + fallback + RYO_MINI
rep(r"""var RYO_MINI = ['Move. There\u2019s no time.', 'Whatever Gouki promised you, it ends here.', 'Get out of the way.', 'Gouki is pulling kids in. Step aside.'],""",
    r"""var RYO_MINI = ['Whatever Gouki promised you, it ends here.', 'Gouki is pulling kids in. Step aside.', 'Get out of the way.', 'You don\u2019t have to do this.'],""", tag='A-4')
rep(r"""ryo: ['Bando. Move.', """, r"""ryo: ['Bando. Stop running. I\u2019m not asking twice.', """, tag='A-4')
rep(r"""ryo: ['Kurata. Move.', """, r"""ryo: ['Kurata. Open the doors. They\u2019re not eating another bite.', """, tag='A-4')
rep(r"""ryo: ['Kurosawa. Move. There\u2019s no time.', """, r"""ryo: ['Kurosawa. Stop the drums. Now.', """, tag='A-4')
rep(r"""ryo: ['Mizuno. Drop the book. Move.', """, r"""ryo: ['Drop the book, Mizuno. Let them go.', """, tag='A-4')
rep(r"""l = t[me] || ['Move.', 'Make me.']""", r"""l = t[me] || ['Get out of my way.', 'Make me.']""", tag='A-4')
# A-5 cards / tags
rep('"quote":"...gimme your lunch money..."', '"quote":"...Gouki wants you..."', n=11, tag='A-5')
rep('"title":"Library Committee · Old Wing Archive"', '"title":"Library Committee · The Library"', tag='A-5')
rep(r"""tag: 'The archive is closed.', who: 'mizuno'""", r"""tag: 'Quiet, or he reads your name.', who: 'mizuno'""", tag='A-5')
rep(r"""mb_lib: 'Mizuno is still in the Old Wing Archive.'""", r"""mb_lib: 'Mizuno is still in the library.'""", tag='A-5')
# A-6 + B-1 partner talk at the gym (talkP1)
rep(r"""    if (o === 'ryo') return [['ryo', 'Warm-up? That\u2019s the gym, Captain. Gouki\u2019s in there. I\u2019ve been waiting on this all day.', { hype: 1 }],
      ['aoi', 'Not yet. That energy will overwhelm us if we walk it. Shiraishi-sensei sent us after Mizuno, in the library, west.'],
      ['ryo', 'Your call, though. I\u2019m right behind you.']];
    return [[o, 'Hold up, ' + SURNAME[SAVE.act] + '. That\u2019s the gym ahead. The energy off it is already thick.'],
      [SAVE.act, 'Warm-up? That\u2019s Gouki\u2019s gym. I\u2019ve been waiting on this all day.', { hype: 1 }],
      [o, 'We can\u2019t walk that yet. Shiraishi-sensei sent us after Mizuno, in the Library Archive, west.'],
      [o, 'Your call. I\u2019ll be right behind you either way.']]; }
  if (o === 'ryo') return [['ryo', 'Warm-up? That\u2019s the gym, Captain. I\u2019ve been waiting on this all day.', { hype: 1 }],
    ['aoi', 'Not yet. That energy hasn\u2019t thinned.'],
    ['ryo', 'Fine. Keep to the open path. Start with ' + mbName(m) + ' at the ' + m.b + '.', { hype: 1 }],
    ['ryo', 'Your call. I\u2019m right behind you.']];
  return [[o, 'Hold up, ' + SURNAME[SAVE.act] + '. That\u2019s the gym ahead. The energy hasn\u2019t thinned enough to walk.'],
    [SAVE.act, 'Warm-up? That\u2019s Gouki\u2019s gym. I\u2019ve been waiting on this all day.', { hype: 1 }],
    [o, 'If our hunch holds, clearing ' + mbName(m) + ' at the ' + m.b + ' thins the next stretch.'],
    [o, 'Your call. I\u2019ll be right behind you either way.']]; }""",
    r"""    if (o === 'ryo') return [['ryo', 'That\u2019s the gym. Gouki\u2019s in there. Every minute we wait, he takes another kid.', { hype: 1 }],
      ['aoi', 'Not yet. The closer we get, the harder it pulls us under. Shiraishi-sensei sent us to the library first. West.'],
      ['ryo', 'Fine. But I\u2019m not waiting long.']];
    return [[o, 'Hold up, ' + SURNAME[SAVE.act] + '. That\u2019s the gym. Something there is pulling at us already.'],
      [SAVE.act, 'That\u2019s Gouki\u2019s gym. Every minute we wait, he takes another kid.', { hype: 1 }],
      [o, 'Not yet. The closer we get, the harder it pulls us under. Shiraishi-sensei sent us to the library first. West.'],
      [SAVE.act, 'Fine. But I\u2019m not waiting long.']]; }
  if (o === 'ryo') return [['ryo', 'That\u2019s the gym. Every minute we wait, he takes another kid.', { hype: 1 }],
    ['aoi', 'Not yet. It still pulls too hard.'],
    ['ryo', 'Then we hit ' + mbName(m) + ' at the ' + m.b + '. Now.', { hype: 1 }]];
  return [[o, 'Hold up, ' + SURNAME[SAVE.act] + '. That\u2019s the gym. Something there is pulling at us already.'],
    [SAVE.act, 'That\u2019s Gouki\u2019s gym. Every minute we wait, he takes another kid.', { hype: 1 }],
    [o, 'Then we weaken the pull. ' + mbName(m) + ', at the ' + m.b + '. Now.']]; }""", tag='A-6')
