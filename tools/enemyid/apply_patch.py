#!/usr/bin/env python3
"""v6.5.67 enemy rename + signature cards: one-shot patcher (kept for the record; the edits are committed in index.html).
usage: apply_patch.py <index.html>"""
import sys
p = sys.argv[1]; s = open(p, encoding='utf8').read()
def rep(old, new, count=1):
    global s
    c = s.count(old)
    if c != count: raise SystemExit('COUNT MISMATCH %d != %d for %r' % (c, count, old[:100]))
    s = s.replace(old, new)

# ---------------- CARD_DATA: Ch1 type names + decks ----------------
rep('"bully1":{"name":"Tanaka \\"Pomp\\""', '"bully1":{"name":"Hothead"')
rep('"bully1g":{"name":"Tanaka \\"Pomp\\""', '"bully1g":{"name":"Hothead"')
rep('"bully2":{"name":"Big Daigo"', '"bully2":{"name":"Bruiser"')
rep('"bully2g":{"name":"Big Daigo"', '"bully2g":{"name":"Bruiser"')
rep('"bully3":{"name":"Sukeban Rika"', '"bully3":{"name":"Sukeban"')
rep('"bully3g":{"name":"Sukeban Rika"', '"bully3g":{"name":"Sukeban"')
rep('"bully4":{"name":"Masked Shun"', '"bully4":{"name":"Shun"')
rep('"bully4g":{"name":"Masked Shun"', '"bully4g":{"name":"Shun"')
DK = '"deck":{"b_shove":3,"b_punch":3,"b_kick":1,"b_block":2,"b_snack":1}'
rep(DK + ',"vox":"pomp"},"bully1g"', '"deck":{"b_shove":3,"b_punch":3,"b_kick":1,"b_block":1,"b_taunt":1,"b_snack":1},"vox":"pomp"},"bully1g"')
rep(DK + ',"vox":"daigo","dbl":2,"dblSp":10},"bully2g"', '"deck":{"b_shove":3,"b_punch":3,"b_haymaker":1,"b_block":2,"b_snack":1},"vox":"daigo","dbl":2,"dblSp":10},"bully2g"')
rep(DK + '},"bully3g"', '"deck":{"b_shove":2,"b_gang":1,"b_punch":3,"b_kick":1,"b_block":2,"b_snack":1}},"bully3g"')
rep(DK + ',"vox":"shun","dbl":3,"dblSp":10},"bully4g"', '"deck":{"b_shove":3,"b_punch":3,"b_dbljab":1,"b_block":2,"b_snack":1},"vox":"shun","dbl":3,"dblSp":10},"bully4g"')

# ---------------- CARD_DATA: cards (art per owner for the shared Taunt / Gang Up; two new cards) ----------------
rep('"fl":"Come on, then.","t":"taunt","v":2,"rarity":"common","art":["bully3",50,22,1.6]}',
    '"fl":"Come on, then.","t":"taunt","v":2,"rarity":"common","art":["bully3",50,22,1.6],"artBy":{"bully1":["bully1",50,8,1.15]}}')
i = s.index('{"id":"b_gang"'); j = s.index('}', i)  # first '}' closes the card (no nested object)
card = s[i:j + 1]
assert card.endswith('"art":["bully2",50,22,1.6]}'), card
s = s[:i] + card[:-1] + ',"artBy":{"bully3":["bully3",56,8,1.15]}},' + \
    '{"id":"b_haymaker","ch":"bully","n":"Haymaker","mv":"punch","fl":"Here comes the big one.","t":"atk","v":4,"rarity":"uncommon","art":["bully2",50,12,1.15]},' + \
    '{"id":"b_dbljab","ch":"bully","n":"Double Jab","mv":"punch","fl":"Left, right. Left, right.","t":"atk","v":2,"hits":2,"rarity":"uncommon","art":["bully4",50,8,1.15]}' + s[j + 1:]

# ---------------- CARD_DATA: Ch2 type names (record names; titles stay) ----------------
for old, new in (('Sukajan Punk', 'Punk Brawler'), ('Syndicate Suit', 'Syndicate Enforcer'), ('Alley Hustler', 'Hustler Runner')):
    rep('"name":"%s","title":"' % old, '"name":"%s","title":"' % new, 2)
rep('"name":"Bōsōzoku Rider","title":"', '"name":"Bōsōzoku Raider","title":"', 2)

# ---------------- engine: owner-specific card art; text for Taunt / Gang Up; Gang Up log ----------------
rep("function newSide(ch) {\n  var hp = CHARS[ch].hp || R.hp;", "function newSide(ch) {\n  var hp = CHARS[ch].hp || R.hp;")
rep("deck: deckIds(ch).map(mk), hand: [], spirit: 0, guard: 0, ctr: 0, buff: 0, mark: 0, turns: 0, hands: 1, mulled: false,",
    "deck: deckIds(ch).map(function (id) { var c = mk(id); if (c.artBy && c.artBy[ch]) c.art = c.artBy[ch]; return c; }) /* v6.5.67: Taunt / Gang Up wear their owner's face (artBy), outdoor packs keep the default */, hand: [], spirit: 0, guard: 0, ctr: 0, buff: 0, mark: 0, turns: 0, hands: 1, mulled: false,")
rep("  if (c.t === 'heal') { t.push('Heal ' + c.v + '.');",
    "  if (c.t === 'taunt') t.push('The foe\\u2019s next hit does ' + (c.v || 2) + ' less.');\n  if (c.t === 'atk' && c.gang) t.push('+1 for each ally still standing.');\n  if (c.t === 'heal') { t.push('Heal ' + c.v + '.');")
rep("var TYPEN = { atk: 'Attack', heal: 'Heal', guard: 'Guard', charge: 'Charge', sig: 'Signature' };",
    "var TYPEN = { atk: 'Attack', heal: 'Heal', guard: 'Guard', charge: 'Charge', sig: 'Signature', taunt: 'Taunt' };")
rep("k = c.t === 'atk' ? 'ATTACK' : c.t === 'heal' ? 'HEAL' : c.t === 'guard' ? 'GUARD' : c.t === 'charge' ? 'CHARGE' : 'SIGNATURE'; return k",
    "k = c.t === 'atk' ? 'ATTACK' : c.t === 'heal' ? 'HEAL' : c.t === 'guard' ? 'GUARD' : c.t === 'charge' ? 'CHARGE' : c.t === 'taunt' ? 'TAUNT' : 'SIGNATURE'; return k")
rep("function badge(c) { var hits = (c.hits || 1) + (c.extraHit || 0); return c.t === 'charge' ?",
    "function badge(c) { var hits = (c.hits || 1) + (c.extraHit || 0); return c.t === 'taunt' ? '\\u2212' + (c.v || 2) : c.t === 'charge' ?")
rep(".card.t-sig .pow{", ".card.t-taunt .pow{background:radial-gradient(circle at 35% 30%,#e6d4ff,#7a4cc0 70%);box-shadow:0 0 0 2px #25104a}\n.card.t-taunt .mvic{color:#c9a6ff}.card.t-taunt .kw{background:linear-gradient(180deg,#9a6ad8,#4a2a86);color:#fff}\n.card.t-sig .pow{")
# Gang Up: the battle log says what the allies added (both copies of the v6.5.37 wrapper)
GOLD = "if (cc.t === 'atk' && cc.gang && b && b.grp) { var al = 0; b.grp.forEach(function (s) { if (s && s !== me && (s.hp | 0) > 0) al++; }); if (al) cc = Object.assign({}, cc, { v: (cc.v | 0) + al }); }"
GNEW = "if (cc.t === 'atk' && cc.gang && b && b.grp) { var al = 0; b.grp.forEach(function (s) { if (s && s !== me && (s.hp | 0) > 0) al++; }); if (al) { cc = Object.assign({}, cc, { v: (cc.v | 0) + al }); fx.log = fx.log || []; fx.log.push(c.n + ': +' + al + ' (allies)'); } }"
k = s.count(GOLD); print('gang wrapper copies:', k)
assert k >= 1; s = s.replace(GOLD, GNEW)

# ---------------- heavy rig labels (Ch1): the generic heavy is a Bruiser; Big Daigo only in the periodicals scene ----------------
rep("/* Chapter 1 display only. The heavy rig's character record stays \"Big Daigo\" so the library periodicals\n * scene still speaks as him. Every other Chapter 1 use of that rig gets the place it actually stands.\n * Chapter 2 and 3 are left on the record name.",
    "/* Chapter 1 display only. The heavy rig's character record is now the generic \"Bruiser\" (v6.5.67); the named\n * Big Daigo is only the library periodicals scene (label below + the scene's own speaker override). Every other\n * Chapter 1 use of that rig gets the place it actually stands. Chapter 2 and 3 are left on the record name.")
rep("if (ctx.place) return ctx.place + ' Heavy';", "if (ctx.place) return ctx.place + ' Bruiser';")
rep("if (!ctx.dg) return 'Grounds Heavy';", "if (!ctx.dg) return 'Grounds Bruiser';")

# ---------------- dialogue speaker: a line can carry its own display name ({ nm: ... }) ----------------
rep("var nm = who ? (NM[who] || KN_NM[who] || (CD.chars[who] && CD.chars[who].name) || who) : '';",
    "var nm = who ? ((ln[2] && ln[2].nm) || NM[who] || KN_NM[who] || (CD.chars[who] && CD.chars[who].name) || who) : '';")
rep("['bully2', '{quiet}Shhh.{/quiet} Library rules. {slow}Say it with us: I will be quiet.{/slow}', { mood: 'neutral' }]",
    "['bully2', '{quiet}Shhh.{/quiet} Library rules. {slow}Say it with us: I will be quiet.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }]")


# ---------------- codex (Ch1 types) ----------------
rep("""  bully1: { k: 'Possessed bully', img: 'bully1' }, bully2: { k: 'Possessed bully', n: 'Heavy Delinquent', img: 'bully2', a: 'The heavy build. Big Daigo, who keeps the library periodicals, is this build. A heavy on the grounds, in the infirmary, or in another room is not him.' }, bully3: { k: 'Possessed bully', img: 'bully3' }, bully4: { k: 'Possessed bully', img: 'bully4' },""",
"""  bully1: { k: 'Possessed bully', n: 'Hothead', img: 'bully1', a: 'The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.' }, bully2: { k: 'Possessed bully', n: 'Bruiser', img: 'bully2', a: 'The bruiser build. Slow and heavy: Haymaker is one plain 4-damage swing. Big Daigo, who keeps the library periodicals, wears this same build, but he is a named student. A heavy anywhere else is a Bruiser.' }, bully3: { k: 'Possessed bully', n: 'Sukeban', img: 'bully3', a: 'The sukeban build. Fights for the gang: Gang Up hits for 2, +1 for every friend still standing beside her. A girl with a bat on the grounds is this build. A named student is not.' }, bully4: { k: 'Possessed bully', n: 'Shun', img: 'bully4', a: 'The masked build. Fast hands: Double Jab throws two 2-damage hits in a row. A mask on the grounds is this build. A named student is not.' },""")
rep("CXD.bully1.n = 'Tanaka \\u201cPomp\\u201d';", "CXD.bully1.n = 'Hothead';")
rep("CXD.bully1.a = CXD.bully1.a || 'A school delinquent build. Not Ishida Kenta, the library student.';", "CXD.bully1.a = CXD.bully1.a || 'The hothead build. Taunts first: your next hit does 2 less, so make it count. Not Ishida Kenta, the library student.';")
rep("CXD.bully3.a = CXD.bully3.a || 'The sukeban build. A girl with a bat on the grounds is this build. A named student is not.';", "CXD.bully3.a = CXD.bully3.a || 'The sukeban build. Gang Up hits for 2, +1 for every friend still standing beside her. A girl with a bat on the grounds is this build. A named student is not.';")
rep("CXD.bully3.n = CXD.bully3.n || 'Sukeban Rika';", "CXD.bully3.n = CXD.bully3.n || 'Sukeban';")
rep("they borrowed Yuto and Sukeban Rika", "they borrowed Yuto and Sukeban")

rep("CXD.bully4.a = CXD.bully4.a || 'The masked build. A mask on the grounds is this build. A named student is not.';", "CXD.bully4.a = CXD.bully4.a || 'The masked build. Double Jab throws two 2-damage hits in a row. A mask on the grounds is this build. A named student is not.';")
rep("CXD.bully4.n = CXD.bully4.n || 'Masked Shun';", "CXD.bully4.n = CXD.bully4.n || 'Shun';")

# ---------------- Ch2 type names, everywhere the type is labelled ----------------
rep("An Alley Hustler sits on the lockbox", "A Hustler Runner sits on the lockbox")
rep("<em>A Punk steps out of the alley.</em>", "<em>A Punk Brawler steps out of the alley.</em>")
rep("a Punk joins on round 3.", "a Punk Brawler joins on round 3.")
rep("Suits and bridge riders stack Guard five, six deep.", "Enforcers and bridge raiders stack Guard five, six deep.")
rep("Sukajan punks and alley hustlers throw strings.", "Punk brawlers and hustler runners throw strings.")
rep("Riders Rev Up: Guard three, next hit plus two.", "Raiders Rev Up: Guard three, next hit plus two.")
rep("'Beat 2 Hustlers at the alley mouth'", "'Beat 2 Hustler Runners at the alley mouth'")
rep("'Beat 2 Hustlers on Bath Row'", "'Beat 2 Hustler Runners on Bath Row'")
# protect the wearable jackets (shop items, not enemies)
for k, v in (('Dark Syndicate Suit', '\x00DSS\x00'), ('B\\u014ds\\u014dzoku Rider Jacket', '\x00BRJ\x00'), ('Neon Crew Sukajan', '\x00NCS\x00')):
    assert k in s, k; s = s.replace(k, v)
for old, new in (('Sukajan Punk', 'Punk Brawler'), ('Syndicate Suit', 'Syndicate Enforcer'), ('Alley Hustler', 'Hustler Runner'), ('B\\u014ds\\u014dzoku Rider', 'B\\u014ds\\u014dzoku Raider')):
    print('global', old, s.count(old)); s = s.replace(old, new)
for k, v in (('Dark Syndicate Suit', '\x00DSS\x00'), ('B\\u014ds\\u014dzoku Rider Jacket', '\x00BRJ\x00'), ('Neon Crew Sukajan', '\x00NCS\x00')):
    s = s.replace(v, k)

# ---------------- visible codex (v6.3.0 article): the 8 type pages list their Cards (it had no Cards line) ----------------
rep("  var E = CXD[sel.id];\n  if (E) return '<div class=\"cxart\"><p>' + (E.a || '') + '</p>' + (E.b ? '<p>' + E.b + '</p>' : '') + '</div>';",
    "  var E = CXD[sel.id];\n  if (E) return '<div class=\"cxart\"><p>' + (E.a || '') + '</p>' + (/^(bully[1-4]|c2_(punk|suit|boso|hustler))$/.test(sel.id) ? '<p class=\"cxc\"><b>Cards:</b> ' + cxCards(sel.id) + '</p>' : '') + (E.b ? '<p>' + E.b + '</p>' : '') + '</div>';")

open(p, 'w', encoding='utf8').write(s); print('ok', len(s))
