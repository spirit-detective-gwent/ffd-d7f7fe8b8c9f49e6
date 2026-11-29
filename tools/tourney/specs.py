"""v6568-tourney: the new Shonen Showdown characters (handmade palette repaints of existing cel sheets; each gets its OWN files).
Rule keys (tools/tourney/recolor.py): h/s/v ranges pick pixels, y/x = fraction of the figure box, to = the new colour (the sheet's shading kept)."""
SKIN = {'h': (8, 40), 's': (0.18, 0.62), 'v': (0.5, 1)}
def cloth(y, to, x=None, v=(0.1, 1), s=(0, 1), h=None, gamma=1.0, notskin=True):
    r = dict(y=y, to=to, v=v, s=s, gamma=gamma)
    if x: r['x'] = x
    if h: r['h'] = h
    if notskin: r['ns'] = 1
    return r
# key characters: pre -> (base sheet, rules)
SPECS = {
  'tn_shinY': ('npc3_kid', [  # Ota Shin, 12, the cabinet kid: green bomber jacket, yellow tee, cargo shorts, red cap
     cloth((0.0, 0.085), '#c8302c', v=(0.05, 1)),
     cloth((0.17, 0.52), '#3f6b3a'),
     cloth((0.52, 0.80), '#6b5f45'),
  ]),
  'tn_takeruY': ('c2_hustlerY', [  # Mizushima Takeru, the top player: charcoal track jacket with cyan piping, black hair
     cloth((0.15, 0.55), '#33373f'),
     cloth((0.19, 0.50), '#3fd0e0', x=(0.42, 0.58), s=(0.0, 0.35), v=(0.5, 1)),
     cloth((0.55, 0.95), '#24262c'),
  ]),
  'tn_neneY': ('ayaf', [  # Oshiro Nene: pink hoodie, plaid-red skirt, teal hair clips
     cloth((0.16, 0.50), '#ec86b0'),
     cloth((0.50, 0.72), '#9c2d3c'),
  ]),
  'tn_ganY': ('tatsumi', [  # Tsukada Gan: maroon tracksuit, white stripes
     cloth((0.16, 0.56), '#7a2232'),
     cloth((0.56, 0.95), '#5e1a28'),
  ]),
  'tn_renY': ('enforcer', [  # Kirishima Ren: silver-gray knit beanie, black long coat, violet scarf
     cloth((0.0, 0.11), '#d8d8e4', v=(0.05, 1)),
     cloth((0.14, 0.22), '#7b46b8'),
     cloth((0.22, 0.97), '#202028'),
  ]),
  'tn_kyokoY': ('ck_hostessK', [  # Hanamura Kyoko "Queen": white shirt, crimson scarf, black skirt, dark hair with a burgundy cast
     cloth((0.0, 0.30), '#2e1418', v=(0.02, 0.45), notskin=True),
     cloth((0.16, 0.24), '#c0262e', v=(0.02, 1)),
     cloth((0.24, 0.48), '#e6e0d8', v=(0.02, 1)),
  ]),
  'tn_maxY': ('npc_fence', [  # Arisaka Jo "MAX": gold-and-black varsity jacket, green visor
     cloth((0.0, 0.09), '#38e070', v=(0.05, 1)),
     cloth((0.16, 0.56), '#d8a62a'),
     cloth((0.56, 0.95), '#1c1c22'),
  ]),
  'tn_emiY': ('mio', [  # Sakuraba Emi, karaoke idol-in-training: black hair, magenta stage top, white skirt
     dict(h=(10, 45), s=(0.3, 1), v=(0.12, 0.62), y=(0.0, 0.5), x=(0.0, 1.0), to='#221a1e', ns=0),
     cloth((0.17, 0.52), '#d43a8c'),
     cloth((0.52, 0.80), '#ece6ee'),
  ]),
}
# ambient customers (no lines, no fights): map + fig only, seated in the town shops (tools/tourney/tn.js SEATS)
AMB = {
  'tn_a_gk1Y': ('c2_suitK2', [cloth((0.15, 0.6), '#2e3e5c'), cloth((0.6, 0.97), '#2a2c34')]),      # Kissa Gekko: a writer in a navy blazer
  'tn_a_gk2Y': ('nq_mori', [cloth((0.15, 0.62), '#8e74b0')]),                                        # Kissa Gekko: a grandmother in a lavender cardigan
  'tn_a_gk3Y': ('rikuf', [cloth((0.15, 0.55), '#c49a3a'), cloth((0.55, 0.97), '#3a3430')]),          # Kissa Gekko: a student in an ochre coat
  'tn_a_wg1Y': ('nq_sada', [cloth((0.15, 0.6), '#6e4a32')]),                                         # Chiyo Wagashi: an old man in a brown haori
  'tn_a_wg2Y': ('npc3_ferry', [cloth((0.15, 0.5), '#9ccbb8'), cloth((0.5, 0.97), '#d8c8a8')]),       # Chiyo Wagashi: a mother in mint
  'tn_a_ud1Y': ('npc3_stall', [cloth((0.15, 0.55), '#2f5c9a')]),                                     # Kitsune Udon: a plumber in a blue work shirt
  'tn_a_ud2Y': ('c2_suitK1', [cloth((0.15, 0.6), '#5c5f66'), cloth((0.6, 0.97), '#3c3e44')]),        # Kitsune Udon: Koji's coworker, gray suit
  'tn_a_rm1Y': ('npc3_fish', [cloth((0.15, 0.5), '#4a6a9a'), cloth((0.5, 0.97), '#2c3550')]),        # Ramen Kitsuneya: a girl in denim
  'tn_a_rm2Y': ('nq_booksY', [cloth((0.15, 0.62), '#6e7076')]),                                      # Ramen Kitsuneya: an old regular in a gray cardigan
  'tn_a_iz1Y': ('npc_fence3', [cloth((0.15, 0.56), '#a88a5a'), cloth((0.56, 0.97), '#4a3a2a')]),     # Izakaya Tanuki: a carpenter in a tan jacket
  'tn_a_iz2Y': ('nq_drugY', [cloth((0.15, 0.6), '#3a4a6e')]),                                        # Izakaya Tanuki: Hayami's drinking buddy, navy cardigan
  'tn_a_kr1Y': ('hina', [cloth((0.15, 0.5), '#7fd0c8'), cloth((0.5, 0.8), '#2c2c3c')]),              # Karaoke Kitsune: Emi's friend, mint top
  'tn_a_kr2Y': ('cafe_stu', [cloth((0.15, 0.56), '#c23a3a'), cloth((0.56, 0.97), '#2a2a30')]),       # Karaoke Kitsune: a boy in a red hoodie
}
