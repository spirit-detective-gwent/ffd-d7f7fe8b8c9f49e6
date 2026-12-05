# chunk W2D-GRAY (Erik, t1177u answer): Gouki's 'A man in a gray coat opened my eyes.' is the ONLY gray-coat mention in Ch1.
# Ban's shrine dim 'A tall man in a long gray coat' stays (kill scene). SCENES.ending (Wardens) data stays untouched.
T = 'W2D-GRAY'
# gym: the file (was 'GRAY COAT FILE')
rep(r"""<p class="dim">GRAY COAT FILE. A thin folder. One page: terms of a deal, signed G.D.</p>""",
    r"""<p class="dim">PRIVATE \u00b7 G.D. A thin folder. One page: terms of a deal, signed G.D.</p>""", tag=T + ':file')
rep(r"""/* v6.5.66 floorwalk: GRAY COAT FILE mat is floor (spot fl:1) */""", r"""/* v6.5.66 floorwalk: the G.D. file mat is floor (spot fl:1) */""", tag=T + ':file')
# gym: the Annex board unlock + the letter (was 'gray-coat letter' / 'Gray ink'); trophies wording
rep(r"""Three marks burn on the board. The gray-coat letter is unlocked.</p>""", r"""Three trophies stand on the board. A drawer under it clicks open.</p>""", tag=T + ':letter')
rep(r"""The letter under the marks. Gray ink. No name.</p>""", r"""The letter in the drawer. Plain paper. No name.</p>""", tag=T + ':letter')
# codex (Gouki, back side)
rep(r"""b: 'He was never possessed. A man in a gray coat opened his eyes and promised to make him unbeatable if he broke the school\u2019s seal.""",
    r"""b: 'He was never possessed. He made a deal: someone opened his eyes and promised to make him unbeatable if he broke the school\u2019s seal.""", tag=T + ':codex')
# post-chapter main quest card
rep(r"""<b>Chapter One Complete</b><p class="dim">The gray coat is still out there.</p>""",
    r"""<b>Chapter One Complete</b><p class="dim">The man from the shrine is still out there.</p>""", tag=T + ':qcard')
# source comments (not player-facing), so the Ch1 grep is clean
rep(r"""Gouki was never possessed: he made a deal with the man in the gray coat (the deal is why he can see spirits)""",
    r"""Gouki was never possessed: he made a deal with Ban (the deal is why he can see spirits)""", tag=T + ':cmt')
rep(r""" * Lore: he willingly allied with the gray-coat man — never possessed.""", r""" * Lore: he willingly made the deal — never possessed.""", tag=T + ':cmt')
# chase 'road' ending (Ch1, too slow): Ban is not named by his coat here
rep(r"""<p class="dim">Somewhere on it, a long gray coat.</p>""", r"""<p class="dim">Somewhere on it, the man from the shrine.</p>""", tag=T + ':chase')
# Wardens codex card (unlocks at SAVE.ch1, so it shows at the Ch1 end): role + quote made neutral; SCENES.ending data untouched
rep(r"""add('warden3', 'Yuki', 'Waits on the gray coat', foxed, 'Wardens');""", r"""add('warden3', 'Yuki', 'Keeps watch', foxed, 'Wardens');""", tag=T + ':codex')
rep(r"""if (sel.id === 'warden3') return '<div class="cxart"><p>Yuki. \u201cCome back when that gray coat falls.\u201d</p></div>';""",
    r"""if (sel.id === 'warden3') return '<div class="cxart"><p>Yuki. \u201cCome back when you\u2019re ready.\u201d</p></div>';""", tag=T + ':codex')
