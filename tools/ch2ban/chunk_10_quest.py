# Quest humbling (draft D1/D2): refusal lines, Q1 scripted Enforcer loss, Q2 Ryo wins untouched but Aoi goes down, cot/door beat.
# R1 refusal: Ryo answers Genji's "Stay. Learn. Then go." head on.
rep(r"""['kurogane', 'If you want to beat him, you need training.'], ['kurogane', 'Stay. Learn. Then go.']],""",
    r"""['kurogane', 'If you want to beat him, you need training.'], ['kurogane', 'Stay. Learn. Then go.'], ['ryo', 'I beat Gouki.'], ['kurogane', 'Gouki was a kid with a toy.']],""", 1, 'quest:refuse')
# Q1: the Enforcer fight is a scripted loss (enfDoom). Ryo's hits land until the man is at 60%, then they stop doing anything.
rep(r"""fight(['hb_enf'], false, { dg: 'c2', dgk: 'alley_enf', flv: 6, hbF: 'enf' });""",
    r"""fight(['hb_enf'], false, { dg: 'c2', dgk: 'alley_enf', flv: 6, hbF: 'enf', enfDoom: 1, enfThr: 0.6, enfX: 4, enfTry: 1 });""", 1, 'quest:q1doom')
rep(r"""if (k === 'enf') { e.hbE = win ? 1 : 2;""", r"""if (k === 'enf') { win = false; e.hbE = win ? 1 : 2;""", 1, 'quest:q1nowin')
rep(r"""sc([D('A dark flash, a heavy thud. Ryo goes to one knee, then down. Aoi calls his name.'), ['hb_enf', 'That\u2019s what it costs, kid.'], ['hb_enf', 'Take him home.']]""",
    r"""sc([D('Ryo lands a clean one. Then another. The man doesn\u2019t move. It\u2019s like hitting a wall.'), D('A dark flash, a heavy thud. Ryo goes to one knee, then down. Aoi calls his name.'), ['hb_enf', 'That\u2019s the dark, kid. Ban carries ten of me.'], ['hb_enf', 'Go home.']]""", 1, 'quest:q1lines')
rep(r"""D('Genji says nothing else. He finishes the tape and stands.'),""",
    r"""D('Genji says nothing else. He finishes the tape and stands.'), ['ryo', '{quiet}Fluke.{/quiet}'], ['aoi', 'Ryo.'], ['ryo', '{quiet}\u2026It was a fluke.{/quiet}'],""", 1, 'quest:q1fluke')
# Q2: soft guards. Win or lose, Aoi gets hurt while Ryo is busy, and the same gym cot scene plays.
rep(r"""if (k === 'blk1' || k === 'blk2') { e.hbB = win ? 1 : 2; if (!win) noteLoss();""",
    r"""if (k === 'blk1' || k === 'blk2') { var bWon = win; win = false; e.hbB = 2; if (!bWon) noteLoss();""", 1, 'quest:q2both')
rep(r"""lock(1); kneel(1); sc([D('A pair closes on Ryo while Aoi is pinned at the far end. A hard hit. Ryo hits the ground. Aoi cries out.')], function () {""",
    r"""lock(1); if (!bWon) kneel(1); sc(aoiDown(bWon), function () {""", 1, 'quest:q2aoi')
rep(r"""['aoi', 'And every time you fall, I\u2019m the one who carries you back.'], ['kurogane', 'Hayase. Enough for now.'],""",
    r"""['aoi', 'And every time you fall, I\u2019m the one who carries you back.']], bWon ? [['ryo', 'I won. I didn\u2019t get hit once.'], ['aoi', 'I did.'], D('Ryo looks at her hand. Then away.')] : [], [['kurogane', 'Hayase. Enough for now.'],""", 1, 'quest:q2cot')
rep(r"""[D('Genji picks up the tape. Puts it down again.'), ['kurogane', '\u2026The door is open. When you want it.'], D('Ryo says nothing. They both look at the ring.')]""",
    r"""[D('Genji picks up the tape. Puts it down again.'), ['kurogane', '\u2026The door is open. When you want it.'], ['ryo', '{quiet}\u2026Not yet.{/quiet}'], D('They both look at the ring.')]""", 1, 'quest:q2door')
# the guards are soft: Ryo can win clean
rep(r"""fight(['hb_guard', 'hb_guard2'], false, { dg: 'c2', dgk: 'alley_blk' + wave, flv: 6, hbF: 'blk' + wave });""",
    r"""fight(['hb_guard', 'hb_guard2'], false, { dg: 'c2', dgk: 'alley_blk' + wave, flv: 4, hbF: 'blk' + wave });""", 1, 'quest:q2soft')
# helper (lives inside CH2BAN, before R.after)
rep(r"""  R.after = function (k, win) { var e = E(); W.chbKeepEnf = W.chbKeepBlk = W.chbKeepBan = 1;""",
    r"""  /* ch2-ban v6.5.77: Q2 ends with Aoi down, whether or not Ryo won his side */
  function aoiDown(won) { return won ? [D('The last guard on Ryo\u2019s side drops. Not a mark on him.'), ['ryo', '{shout}Is that it?!{/shout}'], D('Behind him, a sound. Aoi is down on one knee, holding her ribs. Three of them got to her while he was busy winning.'), ['aoi', '{quiet}Ryo\u2026{/quiet}'], D('He was always ten steps away. The rest of them scatter. Ryo gets her arm over his shoulder.')]
      : [D('A pair closes on Ryo while Aoi is pinned at the far end. A hard hit. Ryo hits the ground. Aoi cries out.'), D('Then they turn on her.')]; }
  R.aoiDown = aoiDown;
  R.after = function (k, win) { var e = E(); W.chbKeepEnf = W.chbKeepBlk = W.chbKeepBan = 1;""", 1, 'quest:helper')
