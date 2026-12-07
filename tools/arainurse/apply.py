#!/usr/bin/env python3
"""tools/arainurse/apply.py [index.html]: the raid victim is Ota (the intro student, lower cot), not Kaede. Refuses to run twice (marker check).
Edits: script lines (q_mb_lib / q_mb_art / q_mb_cafe, RAID_TAIL), the raid block (lower cot staging, Ota overlay poses, fallback), the cots
(Ryo's wake bed moves to the top cot, Ota keeps the lower one), bookkeeping (rdDead = 'ota'), then inserts block.js after @@GOIKE_RAID_END."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
t = open(P, encoding='utf8').read()
assert '@@FFF_OTAR_BEGIN' not in t, 'already applied'
def rep(old, new, cnt=1):
    global t
    assert t.count(old) == cnt, (t.count(old), old[:90]); t = t.replace(old, new)
# ---------------- script ----------------
rep(r"""['nurse', 'Ota was up and talking in minutes. Mizuno\u2019s readers took the better part of an hour. Whatever put them under only knocked them out.', { mood: 'neutral' }]""",
    r"""['nurse', 'Ota came round in minutes, but he still can\u2019t stand. Mizuno\u2019s readers took the better part of an hour. Whatever put them under only knocked them out.', { mood: 'neutral' }]""")
rep(r"""['nurse', '{slow}I don\u2019t want to find out.{/slow}', { mood: 'sad' }], /* sun3-ch1: clock beat 1 */""",
    r"""['nurse', '{slow}I don\u2019t want to find out.{/slow}', { mood: 'sad' }], /* sun3-ch1: clock beat 1 */
    ['ota', '{quiet}I think I\u2019m getting better\u2026 I can feel my fingers again.{/quiet}', { mood: 'sad' }], /* arai-nurse: Ota, in the lower cot, after every cleared area */""")
i = t.index("    ['nurse', 'Kaede, bed. Now."); j = t.index("    ['aya', 'Mai kept saying the cafeteria")
t = t[:i] + r"""    ['@fn', rdBed], /* arai-nurse: Ota is already in the lower cot (the intro student); the lines wait until his overlay is up */
    ['ota', '{slow}I heard the drum stop. I think I\u2019m getting better\u2026{/slow}', { mood: 'sad' }],
    ['nurse', 'You are, Ota. Rest. Don\u2019t try to stand.', { mood: 'neutral' }],
""" + t[j:]
rep(r"He stops at the curtained cot, where Hoshino Kaede lies under a thin blanket, clay still dried on her sleeves.", r"He stops at the lower cot, where Ota lies under a thin blanket, a little color just back in his face.")
rep(r"He lays a hand on Kaede\u2019s shoulder. Purple light pulls out of her, thread by thread, into his fist. Her face goes gray. Her eyes go empty, then close, and she doesn\u2019t move again.", r"He lays a hand on Ota\u2019s shoulder. Purple light pulls out of him, thread by thread, into his fist. His face goes gray. His eyes go empty, then close, and he doesn\u2019t move again.")
rep(r"{shout}Get your hand off her!{/shout}", r"{shout}Get your hand off him!{/shout}")
rep(r"She presses two fingers to Kaede\u2019s neck, waits, and draws the sheet up over her face.", r"She presses two fingers to Ota\u2019s neck, waits, and draws the sheet up over his face.")
rep(r"['nurse', 'Kaede came in cold and weak, but she was breathing and talking. Ryo pulled her off that wheel himself.', { mood: 'sad' }]", r"['nurse', 'Ota came in cold and weak, but he was breathing and talking. You two got him out of that crowd alive.', { mood: 'sad' }]")
rep(r"['nurse', '{slow}She\u2019s gone. There\u2019s nothing left in her to wake.{/slow}', { mood: 'sad' }]", r"['nurse', '{slow}He\u2019s gone. There\u2019s nothing left in him to wake.{/slow}', { mood: 'sad' }]")
rep(r"['nurse', 'Kaede\u2019s gone. And those three boys he took", r"['nurse', 'Ota\u2019s gone. And those three boys he took")
rep("clock beat 3, tied to Kaede and the three", "clock beat 3, tied to Ota and the three")
rep(r"{slow}I couldn\u2019t even get to her.{/slow}", r"{slow}I couldn\u2019t even get to him.{/slow}")
# ---------------- the raid block ----------------
b0 = t.index('/* @@GOIKE_RAID_BEGIN'); b1 = t.index('/* @@GOIKE_RAID_END */')
B = t[b0:b1]
def brep(old, new, cnt=1):
    global B
    assert B.count(old) == cnt, (B.count(old), old[:90]); B = B.replace(old, new)
B = B.replace("goike-nurse (Erik t1221u/t1224u): the raid, restaged. Hoshino Kaede (freed in the Wing; no quest, not an opponent) rests on the top cot from the hand-in walk-in; Gouki walks AROUND everyone (rdPath), drains her (fatal), Ryo lands between the two vending machines, the nurse checks her and covers her. Art: tools/goike/paint_yuna.py. */",
              "goike-nurse (Erik t1221u/t1224u) + arai-nurse (Erik t1615u/t1617u): the raid, restaged. Ota, the intro student the nurse put in the LOWER cot, lies there from the intro until the Art Wing hand-in; Gouki walks AROUND everyone (rdPath), drains him (fatal), Ryo lands between the two vending machines, the nurse checks him and covers him. Art: tools/arainurse/ota.js (bed overlays ota_bed_*). */")
assert 'arai-nurse' in B
# drop the three Kaede bed bitmaps, keep the hospital sheet
B = re.sub(r"IMG\.kaede_rest = 'data:image/webp;base64,[A-Za-z0-9+/=]+'; IMG\.kaede_drain = 'data:image/webp;base64,[A-Za-z0-9+/=]+'; IMG\.kaede_dead = 'data:image/webp;base64,[A-Za-z0-9+/=]+'; ", "", B, count=1)
assert "IMG.kaede_rest" not in B and "IMG.kaede_sheet = 'data:image" in B
brep("var RDY = { seat: [455, 272], stand: [392, 266], hand: [418, 268], land: [283, 172], deadTop: 150, deadX: 483, bedAt: [440, 290], sheet: [430, 156, 107, 189] };",
     "/* the LOWER cot (the old top-cot numbers + 160); k scales the overlay up to the mattress */\nvar RDY = { seat: [455, 432], stand: [392, 426], hand: [418, 428], land: [283, 172], deadTop: 300, deadX: 483, k: 1.2, sheet: [440, 306, 86, 152], nurseAt: [394, 436] };")
brep("function rdPose(el, pose) { var s = SPH / 272 * 1.3, w = 130 * s, h = 275 * s;\n  el.style.backgroundImage = 'url(' + IMG['kaede_' + pose] + ')';",
     "function rdPose(el, pose) { var s = SPH / 272 * 1.3 * (RDY.k || 1), w = 130 * s, h = 275 * s;\n  el.style.backgroundImage = 'url(' + (pose === 'sheet' ? IMG.kaede_sheet : IMG['ota_bed_' + pose]) + ')';")
brep("e.dataset.who = 'kaede';", "e.dataset.who = 'ota';")
# Kaede no longer walks in: remove rdVicIn
i = B.index("/* Kaede (freed from the Wing's pottery wheel"); j = B.index("/* script hook: the lines wait")
B = B[:i] + B[j:]
brep("/* script hook: the lines wait until she is lying down", "/* script hook: the lines wait until he is lying down")
brep("if (!W.rdNoVic) SAVE.sc.rdDead = 'kaede';", "if (!W.rdNoVic) SAVE.sc.rdDead = 'ota';")
brep("/* the nurse walks to the cot, kneels, checks, draws the sheet over Kaede, and goes back to her spot; nobody wakes */", "/* the nurse walks to the cot, kneels, checks, draws the sheet over Ota, and goes back to her spot; nobody wakes */")
brep("opnPath(n, rdPath(n.x, n.y, 398, 300, rdAvoid()", "opnPath(n, rdPath(n.x, n.y, RDY.nurseAt[0], RDY.nurseAt[1], rdAvoid()")
brep("opnFace(n, RDY.deadX, 230);", "opnFace(n, RDY.deadX, RDY.deadTop + 80);")
i = B.index("/* if Kaede was already marched to the gym"); 
B = B[:i] + r"""/* if there is no Ota in the cot (a save that never got the intro bed scene) Gouki takes what is left of the cot, and the lines say so */
function rdFallbackLines(out) { W.rdBedNext = null; W.rdNoVic = !(SAVE.sc && SAVE.sc.otaBed); if (!W.rdNoVic) return out; W.raidVic = null; ev('world:raid:novic');
  return out.map(function (l) { var t = (l && l[1] && typeof l[1] === 'string') ? l[1] : '';
    if (l && l[0] === '@fn' && (l[1] === raidCheck || l[1] === rdBed)) return null;
    if (l && l[0] === 'ota') return null;
    if (l && l[0] === 'nurse' && /You are, Ota/.test(t)) return null;
    if (/Ota lies under/.test(t)) return ['', '<p class="dim">He stops at the lower cot. Nobody lies there now. The blanket still holds a dent where someone did.</p>'];
    if (/lays a hand on Ota/.test(t)) return ['', '<p class="dim">He lays a hand flat on the empty blanket. A last thread of purple light pulls out of it, into his fist, like he is collecting what is left of someone.</p>'];
    if (/kneels by the cot/.test(t)) return null;
    if (l && l[0] === 'ryo' && /Get your hand off him/.test(t)) return ['ryo', '{shout}Get away from that cot!{/shout}', l[2]];
    if (l && l[0] === 'nurse' && /Ota came in cold/.test(t)) return ['nurse', '{slow}He didn\u2019t come for anyone in this room. He came for what was left of the ones he already took.{/slow}', { mood: 'sad' }];
    if (l && l[0] === 'nurse' && /nothing left in him to wake/.test(t)) return null;
    return l; }).filter(Boolean); }
"""
t = t[:b0] + B + t[b1:]
# ---------------- Kaede is just a freed student again ----------------
rep("function stuWalkIn(id, done) { if (id === 'mb_art' && typeof rdVicIn === 'function') rdVicIn(); var D = INT.room, L = (QSTU[id] || []).filter(function (b) { return !(id === 'mb_art' && b[0] === 'kaedef') && !(b[0] === 'kenta'",
    "function stuWalkIn(id, done) { var D = INT.room, L = (QSTU[id] || []).filter(function (b) { return !(b[0] === 'kenta'")
rep("(SAVE.sc && SAVE.sc.rdDead === 'kaede' ? '<p class=\"lost\"><b>Drained in the nurse\\u2019s office:</b> Hoshino Kaede</p>' : '')", "(SAVE.sc && SAVE.sc.rdDead === 'ota' ? '<p class=\"lost\"><b>Drained in the nurse\\u2019s office:</b> Ota</p>' : '')")
rep("concat(SAVE.sc && SAVE.sc.rdDead === 'kaede' ? ['Kaede'] : [])", "concat(SAVE.sc && SAVE.sc.rdDead === 'ota' ? ['Ota'] : [])")
# ---------------- the cots ----------------
rep("function otaLeftBed() { return typeof beaten === 'function' && beaten('mb_lib'); }", "function otaLeftBed() { return !!(SAVE.sc && (SAVE.sc.raid || SAVE.sc.rdDead)); } /* arai-nurse: he stays in the lower cot until Gouki's raid; after it the cot is empty */")
rep("if (!mode.wake && SAVE.sc && SAVE.sc.otaBed && !otaLeftBed()) roomOtaBed(); }", "if (SAVE.sc && SAVE.sc.otaBed && !otaLeftBed()) roomOtaBed(); }")
rep("  ev('world:open:ota:bed:in'); return o; }", "  otaBedLook(o); ev('world:open:ota:bed:in'); return o; }")
# Ota's own bed numbers (the old BED), Ryo's wake bed moves to the top cot (-258 image px)
for old in ["e.style.top = Math.round((BED.bTop - 36) * RK)", "e.style.height = Math.round((BED.bH + 20) * RK)", "e.style.left = Math.round((BED.x + BED.bW / 2) * RK - 70)", "b.style.left = Math.round((BED.x - BED.bW / 2) * RK) + 'px'; b.style.top = Math.round((BED.bTop + 25) * RK)", "b.style.width = Math.round((BED.bW - 12) * RK)"]:
    rep(old, old.replace("BED.", "OBED."))
rep("var B = (typeof BED !== 'undefined' && BED) || null,", "var B = (typeof OBED !== 'undefined' && OBED) || null,")
rep("var BED = { x: 778, y: 708, bTop: 640, bH: 214, bW: 150, talkDx: 52, talkDy: 6, walkMax: 6000 }; // image px of the lower bed (x 2 RK below)",
    "var OBED = { x: 778, y: 708, bTop: 640, bH: 214, bW: 150 }; // image px of the LOWER cot: Ota's (the intro student; he stays here)\nvar BED = { x: 778, y: 450, bTop: 382, bH: 214, bW: 150, talkDx: 52, talkDy: 6, walkMax: 6000 }; // image px of the TOP cot: where Ryo / Aoi wake after a KO (arai-nurse: the lower cot is Ota's)")
rep("nurse: rk([238, 470]), nurseFirst: rk([132, 236]), cot: rk([772, 786]), cotStand: rk([612, 690]), wakeP: rk([610, 560]), wakeN: rk([520, 600]),",
    "nurse: rk([238, 470]), nurseFirst: rk([132, 236]), cot: rk([772, 528]), cotStand: rk([612, 432]), wakeP: rk([610, 302]), wakeN: rk([520, 342]),")
# Ota's sit sheet
rep("if (IMG.art_stu_sit && celLoop(o, 'art_stu_sit', 0, { ms: 430 }))", "if (IMG[OGM.ota + '_sit'] && celLoop(o, OGM.ota + '_sit', 0, { ms: 430 }))")
rep("if (on && IMG.art_stu_lie) {", "if (on && (IMG.ota_bed_rest || IMG.art_stu_lie)) {")
# nurse-office spot texts: the top cot is Ryo's, the lower cot is Ota's
rep("    cot: (SAVE.sc && SAVE.sc.otaBed && !(typeof otaLeftBed === 'function' && otaLeftBed())) ? 'Ota is still out. Gray, but breathing. She wants him left alone.' : (SAVE.sc && SAVE.sc.otaBed) ? 'The cot is empty. He got up after the Library.' : 'The other cot. If you get knocked out, this is where you wake up.',",
    "    get cot() { return (SAVE.sc && SAVE.sc.otaBed && !(typeof otaLeftBed === 'function' && otaLeftBed())) ? 'Ota is awake, pale, propped on the pillow. The nurse wants him left to rest.' : (SAVE.sc && SAVE.sc.otaBed) ? 'The lower cot is stripped. The sheet is folded at the foot, and nobody says his name.' : 'The lower cot. Empty.'; },")
rep("    curtain: 'Behind the drawn curtain: an empty cot and a blanket on the floor. This is where she hid.',", "    curtain: 'The top cot, behind the folding rail. If you get knocked out, this is where you wake up.',")
# ---------------- the block ----------------
k = t.index('/* @@GOIKE_RAID_END */') + len('/* @@GOIKE_RAID_END */')
t = t[:k] + '\n' + open(os.path.join(HERE, 'block.js'), encoding='utf8').read().rstrip('\n') + t[k:]
open(P, 'w', encoding='utf8').write(t); print('applied')
