# chunk W2E-TROPHY (LOCKED K-4 follow-up, found in the step-5 runtime check): the last gym 'marks' wording becomes trophies.
T = 'W2E-TROPHY'
rep(r"""['aoi', 'Press them in the Annex. He left three.', { mood: 'neutral' }]""", r"""['aoi', 'Place them in the Annex. He left three.', { mood: 'neutral' }]""", tag=T)
rep(r"""['aoi', 'Then we take his marks and make it open.', { mood: 'neutral' }]""", r"""['aoi', 'Then we take his trophies and make it open.', { mood: 'neutral' }]""", tag=T)
rep(r"""['aoi', 'The gate still won\u2019t open for us. Marks first.', { mood: 'neutral' }]""", r"""['aoi', 'The gate still won\u2019t open for us. Trophies first.', { mood: 'neutral' }]""", n=2, tag=T)
rep(r"""n3 ? 'Three marks. Good. Almost there.' : 'Two marks. You\u2019re slow, Kazan.'""", r"""n3 ? 'Three trophies. Good. Almost there.' : 'Two trophies. You\u2019re slow, Kazan.'""", tag=T)
rep(r"""toast('No marks yet.')""", r"""toast('No trophies yet.')""", tag=T)
rep(r"""toast('All three marks are pressed. The arena gate is open.')""", r"""toast('All three trophies are placed. The arena gate is open.')""", tag=T)
rep(r"""'/8 rooms seen \u00b7 marks ' + gymDone() + '/3""", r"""'/8 rooms seen \u00b7 trophies ' + gymDone() + '/3""", tag=T)
rep(r"""n3 ? 'I watched. Now the court.' : 'I watched. One more mark.'""", r"""n3 ? 'I watched. Now the court.' : 'I watched. One more trophy.'""", tag=T)
rep(r"""<p class="dim">You press a mark into the board. It locks into its slot. (' + n + '/3)</p>""", r"""<p class="dim">You place a trophy on the board. It locks into its slot. (' + n + '/3)</p>""", tag=T)
