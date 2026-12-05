# Canon (Erik t1231u): every spirit drain is fatal. A drained student is dead and never wakes. "Held" = on the list, not yet drained
# (stopping the march / the circle saves them); "lost" = drained = dead. Text + the one roll rule (Saki, already drained at her locker).
rep(r"""saki_look: [['', '<p class="dim">Murata stands at her locker. Eyes open. She doesn\u2019t hear you.</p>'], ['aoi', 'We can\u2019t wake her. Not while he\u2019s feeding.', { mood: 'sad' }], ['ryo', 'Then he stops feeding.', { mood: 'angry' }]],""",
    r"""saki_look: [['', '<p class="dim">Murata stands at her locker. Eyes open. Nothing behind them. She doesn\u2019t breathe.</p>'], ['aoi', 'She\u2019s not asleep, Kazan. There\u2019s nothing left to wake.', { mood: 'sad' }], ['ryo', 'Then nobody else ends up like this.', { mood: 'angry' }]],""", 1, 'dead:saki')
rep(r"""e3b: [['', '<p class="dim">The crack pulses once. All three sag together. Purple threads slide out of them, into the floor.</p>'],""",
    r"""e3b: [['', '<p class="dim">The crack pulses once. Purple threads rise out of the floor toward all three. Whatever the gate takes, it keeps.</p>'],""", 1, 'dead:e3b')
rep(r"""e3_obey: [['', '<p class="dim">The sealed gate opens for them. It shuts behind them.</p>'], ['ryo', '{slow}It opens for them. Not for us.{/slow}', { mood: 'angry' }], ['aoi', 'Then we take his trophies and make it open.', { mood: 'neutral' }]],""",
    r"""e3_obey: [['', '<p class="dim">The sealed gate opens for them. It shuts behind them. Nobody comes back through it.</p>'], ['aoi', '{quiet}They\u2019re gone, Ryo. All three.{/quiet}', { mood: 'sad' }], ['ryo', '{slow}No more. Not one more.{/slow}', { mood: 'angry' }], ['aoi', 'Then we take his trophies and make it open.', { mood: 'neutral' }]],""", 1, 'dead:e3obey')
rep(r"""e3_win: [['', '<p class="dim">The three get up off the tape. Their color is coming back.</p>'],""",
    r"""e3_win: [['', '<p class="dim">The threads snap back into the crack. The three stay on their feet, shaking. Not drained. Not yet.</p>'],""", 1, 'dead:e3win')
rep(r"""e3_win_late: [['', '<p class="dim">Not all of them made it back across the tape.</p>'],""",
    r"""e3_win_late: [['', '<p class="dim">The gate already took some. What it takes doesn\u2019t come back.</p>'],""", 1, 'dead:e3late')
rep(r"""haul_won: [['', '<p class="dim">The enforcers go down. {name} takes a breath like coming up from water.</p>'],""",
    r"""haul_won: [['', '<p class="dim">The enforcers go down. {name} stumbles back, shaking. The threads never reached them.</p>'],""", 1, 'dead:haulwon')
rep(r"""['aoi', 'The girl at the locker didn\u2019t even turn.', { mood: 'sad' }]],""",
    r"""['aoi', 'The girl at the locker never turned. She\u2019s already gone.', { mood: 'sad' }]],""", 1, 'dead:e2win')
rep(r"""' from tonight\u2019s roll walk out last, gray, holding the rail.</p>']""",
    r"""' from tonight\u2019s roll never leave their seats. Gray. Still. Nobody wakes them.</p>']""", 1, 'dead:tally')
# Gouki down: whoever was still on the list was never drained and is spared; Saki (drained at her locker) is dead, not "woken"
rep(r"""GK_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = 'saved'; }); gkTally(h); save(); } /* Gouki down: whoever is still here wakes */""",
    r"""GK_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = (id === 'saki' && h.def.e2) ? 'lost' : 'saved'; }); gkTally(h); save(); } /* Gouki down: whoever was still on the list, never drained, walks out. Saki was drained at her locker: she is dead (spirit drain is always fatal) */""", 1, 'dead:roll')
rep(r"""(scripted: Gouki himself; the boy is not on the roll and wakes when Gouki falls)""", r"""(scripted: Gouki himself; the boy is not on the roll; Gouki drains him on the spot and he never moves again)""", 1, 'dead:e4c')
