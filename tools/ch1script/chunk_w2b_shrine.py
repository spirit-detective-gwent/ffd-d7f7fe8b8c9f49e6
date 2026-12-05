# chunk W2B-SHRINE: LOCKED_DECISIONS I2 (the kill scene itself is FINAL; only these beats change). The Wardens' SCENES.ending data stays untouched;
# chapterEnd() only plays it when sotaShrine is missing, which it never is.
T = 'W2B-SHRINE'
# I2-2 Aoi's seal exposition trimmed
rep(r"""    ['aoi', 'I\u2019ll take it to my family. They\u2019ll know what it\u2019s made of.'],
    ['aoi', 'Until then, lay low, Kazan. No fights you don\u2019t need.'], ['ryo', 'And the fire?'],
    ['aoi', 'The stone\u2019s quiet now. Maybe the fire goes quiet too.'], ['ryo', 'Maybe.'],""",
    r"""    ['aoi', 'My family will know what it\u2019s made of.'], ['ryo', 'And the fire?'],
    ['aoi', '{quiet}Quiet, for tonight.{/quiet}'],""", tag=T + ':I2-2')
# 'Kazan' -> 'Ryo' (the one time Sota uses his first name), then Ryo's promise and Sota's 'Deal.' (before Ban starts walking up)
rep(r"""    ['s_boy', 'Rematch tomorrow, Kazan. Winner keeps the medallion.', { mood: 'happy' }],""",
    r"""    ['s_boy', 'Rematch tomorrow, Ryo.', { mood: 'happy' }],
    ['ryo', '{quiet}Told you I\u2019d come back.{/quiet} Tomorrow. You\u2019re buying the soda.'], ['s_boy', 'Deal.', { mood: 'happy' }],""", tag=T + ':I2-2')
# the four start-up notes after the brother line (the music ducks under them and hard-cuts on the last one), then true silence before Ban
rep(r"""    ['s_boy', 'When I tell my brother about you two, he won\u2019t believe it.', { mood: 'happy' }],
    ['@fn', function (nx) {""",
    r"""    ['s_boy', 'When I tell my brother about you two, he won\u2019t believe it.', { mood: 'happy' }],
    ['@fn', function (nx) { sotaShrineTune(nx); }], /* W2B: the Kitsune BOY start-up tune, four notes; the bed cuts dead on the last one */
    ['@fn', function (nx) {""", tag=T + ':I2-4')
rep(r"""function sotaPush() { var s = W.sotaKid, b = W.sotaBan; if (!s) return; var k = cinK(); ev('world:sota:push'); sotaFade(2.6 * Math.max(0.1, k));""",
    r"""function sotaPush() { var s = W.sotaKid, b = W.sotaBan; if (!s) return; var k = cinK(); ev('world:sota:push'); sotaHush(); ev('world:sota:silence'); /* W2B: true silence (bus at 0), no fade back up to 0.1 */""", tag=T + ':I2-3')
rep(r"""['', '<p class="dim">A tall man in a long coat crouches, takes the medallion from Sota\u2019s fingers, and pockets it.</p>'],""",
    r"""['', '<p class="dim">A tall man in a long gray coat crouches, takes the medallion from Sota\u2019s fingers, and pockets it.</p>'],""", tag=T + ':I2-3')
# tune kind 'shrine': the handheld's square-wave start-up, a touch slower than the card chime so the four notes register
rep(r"""function sotaSndTune(kind) { var X = sotaAC(), broken = kind === 'broken', piano = kind === 'piano', st = broken ? 0.2 : piano ? 0.3 : 0.14,""",
    r"""function sotaSndTune(kind) { var X = sotaAC(), broken = kind === 'broken', piano = kind === 'piano', st = broken ? 0.2 : piano ? 0.3 : kind === 'shrine' ? 0.18 : 0.14,""", tag=T + ':tune')
# the broken handheld goes into Ryo's bag after the chase (key item, look line in the bag)
rep(r"""sotaShrine = function (done) { base(function () { if (root.FFF_BIKE_OFF) { if (done) done(); return; } bikeChase(done, { handoff: 1 }); }); }; sotaShrine._bk = 1; })();""",
    r"""sotaShrine = function (done) { base(function () { if (root.FFF_BIKE_OFF) { sotaKbKeyItem(); if (done) done(); return; } bikeChase(function () { sotaKbKeyItem(); if (done) done(); }, { handoff: 1 }); }); }; sotaShrine._bk = 1; })();
/* W2B: Sota's broken Kitsune BOY, a key item in Ryo's bag from the end of the chase on */
function sotaKbKeyItem() { var o = sotaS(); if (o.kbKey) return; o.kbKey = 1; save(); ev('world:sota:keyitem:kb'); try { toast('Got: \ud83c\udfae Sota\u2019s Kitsune BOY (broken)'); } catch (e) {} }""", tag=T + ':key')
rep(r"""  h += phUseBar();
  var g = gearS(), own = Object.keys(GEAR).filter(function (id) { return g.own[id]; });""",
    r"""  h += phUseBar();
  if (SAVE.sota && SAVE.sota.kbKey) h += '<h3 class="sec-h">Key items</h3><div class="item keyitem" data-k="kb_broken"><span><b>\ud83c\udfae Sota\u2019s Kitsune BOY (broken)</b><small>Taped corners. The screen won\u2019t come on.</small></span></div>'; /* W2B */
  var g = gearS(), own = Object.keys(GEAR).filter(function (id) { return g.own[id]; });""", tag=T + ':key')
