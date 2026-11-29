"""v6568-hhch2: the five Chapter Two handheld customers. Each is a handmade palette repaint of an existing cel sheet (own look, own file)."""
NAVY = {'h': (195, 255), 's': (0.22, 1), 'v': (0.08, 1)}
NAVY2 = {'h': (185, 275), 's': (0.06, 1), 'v': (0.0, 1)}  # the whole dark-navy cloth incl. its near-black shade (no speckle)
LIGHT = {'s': (0, 0.16), 'v': (0.55, 1)}
SPECS = {
  'hc2_mayuY': ('npc_clerk', [  # Hoshino Mayu, illustrator: dark auburn hair, mustard cardigan, brown skirt
     dict(h=(270, 359), s=(0.12, 1), v=(0.05, 1), y=(0, 0.34), to='#4b2c25'),
     dict(h=(0, 12), s=(0.45, 1), v=(0.05, 0.62), y=(0, 0.16), to='#3f241f'),
     dict(h=(340, 16), s=(0.5, 1), v=(0.3, 1), y=(0.16, 0.5), to='#c9962f'),
     dict(NAVY2, y=(0.38, 0.92), to='#6b4a33'),
  ]),
  'hc2_genY': ('npc_fence2', [  # Ishida Gen, site foreman: orange knit cap, gray work jacket, khaki work trousers
     dict(h=(18, 60), s=(0.3, 1), v=(0.3, 1), y=(0, 0.1), to='#e2702a'),
     dict(h=(300, 359), s=(0.2, 1), v=(0.08, 1), y=(0.12, 0.6), to='#70747a'),
     dict(NAVY2, y=(0.5, 0.97), to='#3d3a31'),
  ]),
  'hc2_kojiY': ('kenta', [  # Nakamura Koji, salaryman: black hair, charcoal suit
     dict(h=(0, 45), s=(0.3, 0.9), v=(0.12, 0.62), y=(0, 0.2), to='#1f1d24'),
     dict(NAVY2, y=(0.14, 1), to='#2a2c33'),
  ]),
  'hc2_dashY': ('informant', [  # Sugimoto "Dash", night delivery rider: red cap, red-orange courier jacket, black trousers
     dict(s=(0, 0.2), v=(0.1, 0.75), y=(0, 0.085), to='#b8302a'),
     dict(h=(40, 90), s=(0.15, 1), v=(0.08, 1), y=(0.12, 0.56), to='#dc5a2c'),
     dict(NAVY2, y=(0.46, 1), to='#26252b'),
  ]),
  'hc2_hayamiY': ('npc3_net', [  # Hayami Shuzo, old Neon Game Center champ: tweed flat cap, gray hair, teal jacket, brown trousers
     dict(NAVY, y=(0, 0.075), to='#7c6c54'),
     dict(h=(18, 60), s=(0.2, 1), v=(0.3, 1), y=(0, 0.1), to='#a9a7aa', gamma=0.6),
     dict(h=(355, 22), s=(0.55, 1), v=(0.4, 1), y=(0.12, 0.56), to='#2f5c60'),
     dict(NAVY2, y=(0.5, 1), to='#4b3b2d'),
  ]),
}
