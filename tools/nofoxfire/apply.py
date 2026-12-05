#!/usr/bin/env python3
"""no-foxfire (Erik t1289u, Dec 5 2026): the fox is gone from the game, so Ryo's power is never called
"fox fire" / foxfire / kitsune-bi / fox spirit anywhere a player can see it. Live naming: the Flame (Ryo's
power), Ember Breaker (his special, card r_fff), title "The Blade and the Flame: Draw Your Fate".
Place / shop / character names that only contain "Kitsune" stay (Kitsune-Chuo, Club Kitsune, Kitsune BOY,
Kitsune Ascent, Kitsune Anthem...), as do gang/shop fox decor (fox masks, Fox Mart, Lucky Fox slots, fox charm).
Internal ids (r_fff, ryo_foxfirefist, FFF_*, kind 'fox', AU 'fox', .pfox) and code comments are untouched.

Idempotent, safe on top of other branches: each edit is skipped if already applied, skipped if its anchor
is absent (branch without that feature), and refuses to run if an anchor is ambiguous.
usage: python3 tools/nofoxfire/apply.py [index.html] [more files...]
       (no args = index.html plus tools/s2/s2arc.js and tools/s2/s2arc_fight.js, the arcade sources)"""
import sys, os
EDITS = [
 # --- Credits screen (music-cred line): Kaze Tenma's arcade theme title
 ('<code>fg_ryo.mp3</code> "Foxfire Clash"', '<code>fg_ryo.mp3</code> "Gale Clash"'),
 # --- Ch3 side quest "The Fox Charm" (the kid's fox charm is local folklore and stays; Ryo no longer claims foxes)
 ("['npc3_kid', 'They said foxes are a lie. They laughed.'], ['ryo', 'Foxes are real, kid. Watch.',",
  "['npc3_kid', 'They said the charm is a lie. They laughed.'], ['ryo', 'Some old stories are real, kid. Watch.',"),
 # --- Ch3 surplus stall greeting (Ryo was "a fox")
 ("Fits a fox and a swordswoman.", "Fits a brawler and a swordswoman."),
 # --- Ch3 Preceptor rematch line (the pair were "children of fox and blade")
 ("Again, children of fox and blade.", "Again, children of blade and flame."),
 # --- Karaoke Kitsune: anthem subtitle was \u72d0\u706b (kitsune-bi = fox fire) Anthem; nine tails lyric
 ("n: 'Kitsune Anthem', jp: '\\u72d0\\u706b\\u30a2\\u30f3\\u30bb\\u30e0'", "n: 'Kitsune Anthem', jp: '\\u30ad\\u30c4\\u30cd\\u30fb\\u30a2\\u30f3\\u30bb\\u30e0'"),
 ("['Nine tails burning through the rain',", "['Lanterns burning through the rain',"),
 ("['Fox fire, never fade away',", "['Ember, never fade away',"),   # old lyric still in the tools/s2 source
 # --- Karaoke duet sung by Ryo and Aoi (they were "Two Foxes")
 ("n: 'Two Foxes', jp: '\\u4e8c\\u5339\\u306e\\u72d0'", "n: 'One Road', jp: '\\u4e00\\u672c\\u9053'"),
 ("['Two foxes, one road',", "['Two of us, one road',"),
 # --- Shonen Showdown cabinet: Kaze Tenma (the Ryo slot) loses the fox wording; Kitsune Ascent stays (tests + Kitsune rule)
 ("full: 'Hero of \\u201cFox Spirit Kaze\\u201d'", "full: 'Hero of \\u201cWind Spirit Kaze\\u201d'"),
 ("spf: ['Fox Fire', 8, 'proj']", "spf: ['Gale Fire', 8, 'proj']"),
 ("su: ['Nine-Tail Barrage', 30, 'fox']", "su: ['Tempest Barrage', 30, 'fox']"),
 ("ryo: ['Tailwind', 'Fox Fire+',", "ryo: ['Tailwind', 'Gale Fire+',"),
 ("ryo: [['Fox Spirit', { mg: 0.12 }]", "ryo: [['Wind Spirit', { mg: 0.12 }]"),
 ("['Nine Tails', { ud: 0.12 }]", "['Tempest', { ud: 0.12 }]"),
 # --- Ember Run cabinet: Ember is a fire spirit, not a fox-fire spirit (the Fox Shrine level is a place and stays)
 ("'You are Ember, a fox-fire spirit'", "'You are Ember, a fire spirit'"),
 ("'Run and jump Ember the fox-fire spirit'", "'Run and jump Ember the fire spirit'"),
]
def patch(P):
    t = open(P, encoding='utf-8').read(); t0 = t; done = skip = 0
    for a, b in EDITS:
        ca = t.count(a)
        if ca == 0:
            skip += 1; continue          # already applied, or this tree lacks the feature
        if ca != 1: raise SystemExit('%s: anchor count %d != 1: %r' % (P, ca, a[:80]))
        t = t.replace(a, b); done += 1
    if t != t0: open(P, 'w', encoding='utf-8').write(t)
    print('%s: %d edits applied, %d skipped (absent or already done)' % (P, done, skip))
args = sys.argv[1:] or [f for f in ('index.html', 'tools/s2/s2arc.js', 'tools/s2/s2arc_fight.js') if os.path.exists(f)]
for P in args: patch(P)
