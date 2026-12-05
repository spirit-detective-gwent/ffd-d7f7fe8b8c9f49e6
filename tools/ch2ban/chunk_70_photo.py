# Genji/Ban photo breather (draft D9), on the sendoff before the Tower.
rep(r"""[['kurogane', 'Go. Both of you. Come back.']]);""",
    r"""[D('Genji takes a photo down from the wall. Two boys in gloves, grinning. One of them is Ban. Fifteen, maybe.'), ['kurogane', 'First fight he ever lost, he cried on that cot.'], ['kurogane', 'He said, \u201cI\u2019ll never go down again.\u201d And he stopped.'], ['ryo', 'Stopped what?'], ['kurogane', 'Getting up.'], D('Genji puts the photo back on its nail.'), ['kurogane', 'Go. Both of you. Come back.']]);""", 1, 'photo')
# old saves armed under the old rule (any boss down) are re-checked against the count
rep(r"""  function armBan() { var e = E(), L = lessons(), n = bossN(); if (!e.hbDone || e.banDue) return;""",
    r"""  function armBan() { var e = E(), L = lessons(), n = bossN(); if (!e.hbDone) return;
    if ((e.banDue === 2 && n < 2) || (e.banDue === 3 && n < 4)) { evx('ban:due:reset:' + e.banDue + ':' + n); e.banDue = 0; save(); }
    if (e.banDue) return;""", 1, 'cnt:old')
