# Round 2 KO is the named Cold Rain card (bs_ban): first card of the shrug chain when b.banRe is set.
rep(r"""  bankoGiveStrings(me);
  b.enfStrN = (b.enfStrN | 0) + 1;""",
    r"""  bankoGiveStrings(me);
  if (b.banRe && !b._reCR) { b._reCR = 1; var crc = bankoMkString('bs_ban', 4); crc.n = 'Cold Rain'; crc.v = 6; crc.sig = 0; me.hand.push(crc); ev('match:banre:coldrain:' + crc.u); return { u: crc.u }; }
  b.enfStrN = (b.enfStrN | 0) + 1;""", 1, 'cr:card')
# (Erik Dec 4 23:39: Ryo's playable Kitsune BOY is never shown cracked; no overlay on the handheld menu/minigame.)
