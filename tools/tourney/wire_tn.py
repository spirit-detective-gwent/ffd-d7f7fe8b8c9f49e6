#!/usr/bin/env python3
"""Idempotent: inline FFF_TN after FFF_UNISETS in index.html, UNI_COST=14, fresh/ngKeep
arcTok, HH win, Emi at karaoke. Does not touch s2p6.js (index is authority; no build.py)."""
from pathlib import Path
R = Path(__file__).resolve().parents[2]
IDX = Path(__import__('sys').argv[1]) if len(__import__('sys').argv) > 1 else R / 'index.html'
TN = Path(__file__).parent / 'tn.js'
s = IDX.read_text(encoding='utf8')
blk = TN.read_text(encoding='utf8').rstrip('\n')
B, E = '/* FFF_TN begin */\n', '\n/* FFF_TN end */\n'
if B in s:
    i = s.index(B); j = s.index(E, i) + len(E)
    s = s[:i] + B + blk + E + s[j:]
    print('replaced existing FFF_TN block')
else:
    k = '/* FFF_UNISETS end */\n'
    if k not in s:
        raise SystemExit('FFF_UNISETS end not found')
    i = s.index(k) + len(k)
    s = s[:i] + '\n' + B + blk + E + s[i:]
    print('inserted FFF_TN after FFF_UNISETS')

def once(old, new, name):
    global s
    n = s.count(old)
    if n == 0:
        if new in s or (name == 'fresh' and 'arcTok: null' in s):
            print('already applied:', name)
            return
        raise SystemExit('not found: ' + name + '\n' + old[:80])
    if n != 1:
        raise SystemExit('expected 1, got %d for %s' % (n, name))
    s = s.replace(old, new, 1)
    print('patched', name)

if "var UNI_COST = 14" not in s:
    once("var UNI_COST = 8;", "var UNI_COST = 14;", "UNI_COST")
else:
    print("already applied: UNI_COST")

once(
    "function fresh() { return { crewDown: {} /* fix: beaten Ch1 crews stay down */",
    "function fresh() { return { arcTok: null /* v6568-tourney: arcade tokens, listed so load() keeps them; NG+ via ngKeep */, crewDown: {} /* fix: beaten Ch1 crews stay down */",
    "fresh",
)

once(
    "ngKeep(['cx', 'cxNew', 'cxItem', 'cxFood', 'cxSeen', 'sodaSeen', 'gseen', 'tips', 'tipsV', 'icard', 'journalLog', 'craft', 'n9craft', 'phBag', 'phMig', 'bagUp', 'wins', 'losses', 'essV', 'enhIntro']); /* Codex, tutorial tips, taught recipes, bag size, counters: always stay */",
    "ngKeep(['cx', 'cxNew', 'cxItem', 'cxFood', 'cxSeen', 'sodaSeen', 'gseen', 'tips', 'tipsV', 'icard', 'journalLog', 'craft', 'n9craft', 'phBag', 'phMig', 'bagUp', 'wins', 'losses', 'essV', 'enhIntro', 'arcTok']); /* Codex, tutorial tips, taught recipes, bag size, counters, arcade tokens: always stay */",
    "ngKeep",
)

once(
    "if (wins[0] >= 2) { phase = 'done'; return G.stage >= 4 ? 'win' : 'clear'; }",
    "if (wins[0] >= 2) { phase = 'done'; return (HH || G.stage >= 4) ? 'win' : 'clear'; }",
    "HH-win",
)

once(
    "var HH_ORDER2 = ['mayu', 'gen', 'koji', 'dash', 'hayami'];",
    "var HH_ORDER2 = ['mayu', 'gen', 'koji', 'dash', 'hayami', 'emi'];",
    "HH_ORDER2",
)

once(
    "Object.assign(HH_PURSE, { mayu: 25, gen: 30, koji: 32, dash: 26, hayami: 35 });\n  Object.assign(HH_CAP, { mayu: 3, gen: 3, koji: 3, dash: 3, hayami: 3 });\n  Object.assign(HH_SHORT, { mayu: 'Mayu', gen: 'Gen', koji: 'K\\u014dji', dash: 'Dash', hayami: 'Hayami' });\n  Object.assign(HH_BETQ, { mayu: 'Coffee money. Small stakes, clean lines.', gen: 'Dango money on it. Loser buys the box.', koji: 'Expense it. I mean\\u2026 a small bet. Very small.',\n    dash: 'Tip money, fast. Name it.', hayami: 'A drink\\u2019s worth. Ponta keeps the tab honest.' });",
    "Object.assign(HH_PURSE, { mayu: 25, gen: 30, koji: 32, dash: 26, hayami: 35, emi: 30 });\n  Object.assign(HH_CAP, { mayu: 3, gen: 3, koji: 3, dash: 3, hayami: 3, emi: 3 });\n  Object.assign(HH_SHORT, { mayu: 'Mayu', gen: 'Gen', koji: 'K\\u014dji', dash: 'Dash', hayami: 'Hayami', emi: 'Emi' });\n  Object.assign(HH_BETQ, { mayu: 'Coffee money. Small stakes, clean lines.', gen: 'Dango money on it. Loser buys the box.', koji: 'Expense it. I mean\\u2026 a small bet. Very small.',\n    dash: 'Tip money, fast. Name it.', hayami: 'A drink\\u2019s worth. Ponta keeps the tab honest.', emi: 'Booth money. Loser buys the next song.' });",
    "HH purse/cap",
)

EMI = r"""
  HH_CH.emi = { ch: 2, n: 'Sakuraba Emi', npc: 'tn_emi', pre: 'tn_emiY', base: 'npc_clerk', k: 1.04, id: 'c2_j6_kara', where: 'Karaoke Kitsune \u00b7 between sets', f: 'aoi', st: 2.75, ai: 'rush', style: 'Showboat: struts, taunts, then lunges in',
    at: [960, 680], fa: Math.PI / 2, sit: 1, talk: [960, 762], th: 92,
    cond: function () { return true; },
    q: 'Booth 2 is mine after this drink. Blue Lotus, showboat rules. You singing or playing?',
    walk: [['tn_emi', 'Idol practice is a long break between songs. One match. I lunge, you panic.'], ['aoi', 'She telegraphs. Don\u2019t buy the taunt, punish the lunge.']],
    chat: [[['tn_emi', 'Kaede-san lets me sit out here if I don\u2019t belt in the lobby.'], ['ryo', 'Deal. We\u2019ll keep it to the handheld.']],
      [['tn_emi', 'I want my initials on the Sh\u014dnen board. You two have been collecting rumors.'], ['aoi', 'So have you, I take it.']],
      [['tn_emi', 'Next set is a duet I haven\u2019t learned. Hence the handheld.']]],
    first: [['tn_emi', 'Ah! I lunged too early. Again.']], rem: [['tn_emi', 'Encore. I owe the booth a better showing.']], loss: [['tn_emi', 'See? You bought the taunt. I\u2019ll be in Booth 2.']] };
"""

hayami_end = "    first: [['hc2_hayami', 'Heh. You answered. Been a long time since anyone answered.']], rem: [['hc2_hayami', 'You again. Good. Keeps me awake.']], loss: [['hc2_hayami', 'Patience, kid. The old men always wait.']] };\n  /* the tournament rumor"
if 'HH_CH.emi' in s:
    print('emi already present')
else:
    if hayami_end not in s:
        raise SystemExit('hayami end not found')
    s = s.replace(hayami_end, hayami_end.replace("};\n  /* the tournament rumor", "};\n" + EMI + "  /* the tournament rumor"), 1)
    print('inserted HH_CH.emi')

IDX.write_text(s, encoding='utf8')
print('wrote', IDX, 'len', len(s))
