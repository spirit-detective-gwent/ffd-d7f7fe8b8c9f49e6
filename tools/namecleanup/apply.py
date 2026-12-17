#!/usr/bin/env python3
"""name-cleanup (Ernest t4451u, Dec 17 2026): the game is "The Blade and the Flame: Draw Your Fate".
Removes the old title and fox-fire wording from human-facing text (docs, credits headers, preview titles,
code comments, tool labels). Internal ids (fff_*, FFF_*, ryo_foxfirefist, nofoxfire, no-foxfire branch) stay.
Checker/test code that scans FOR the banned words, rule text that forbids them, and the frozen unshipped
old builds (preview/doubles.html, v1/, v2/, v640-review.html) are intentionally untouched.
Idempotent: each edit is skipped when its old text is gone."""
import glob, os, sys
T = 'The Blade and the Flame'
TF = 'The Blade and the Flame: Draw Your Fate'
ARC = [
 ('was "Fox Fire Fist II")', 'first shipped under an old working name)'),
 ('a spinning fox-fire uppercut', 'a spinning flame uppercut'),
 ('keeps the armored heavy out with fox fire', 'keeps the armored heavy out with Gale Fire'),
 ('invulnerable fox-fire dash', 'invulnerable flame dash'),
 ('a spinning rise wrapped in fox fire', 'a spinning rise wrapped in flame'),
 ('/* fox fire wrapped around the rising spin */', '/* flame wrapped around the rising spin */'),
]
E = {
 'HANDOFF.md': [
  ('# Fox Fire Fist — HANDOFF notes', '# ' + T + ' — HANDOFF notes'),
  ('the handoff doc Ernest shared (FoxFireFist_Handoff)', 'the original handoff doc Ernest shared (titled with the old game name)'),
  ("Ryo's Fox Fire Fist on Kimura", "Ryo's Ember Breaker on Kimura"),
  ('Ch3 card `r_harbor` "Harbor Fox Fist" -> "Harbor Flame Fist" (id unchanged).', 'Ch3 card `r_harbor` renamed to "Harbor Flame Fist" (old fox name dropped; id unchanged).'),
  ('Also rename the Ch3 card "Harbor Fox Fist" (r_harbor) to a non-fox name.', 'Also rename the Ch3 card r_harbor (it still had a fox name) to a non-fox name.'),
  ('p2battle src comments fox-fire -> flame;', 'p2battle src comments now say flame;'),
  ('No player-facing fox-spirit line or "Fox Fire Fist" text remains', 'No player-facing fox-spirit line or old-title text remains'),
  ('Ch3 card name "Harbor Fox Fist" kept;', 'Ch3 card r_harbor kept its fox name (renamed later to "Harbor Flame Fist", 6d105a6);'),
  ('Fox Fire Fist (`fff_charge`)', 'Ember Breaker (`fff_charge`)'),
  ('(Chuo Crisis light-gun, Fox Fire Fist II, Midnight Chuo', '(Chuo Crisis light-gun, the 2D fighter now called Shōnen Showdown, Midnight Chuo'),
 ],
 'docs/AMBUSH_SCRIPT.md': [('slash lines, fox fire, name cards', 'slash lines, flame FX, name cards')],
 'docs/P2_FIGURE_DESIGN.md': [('Fox Fire Fist cels', 'Ember Breaker cels'), ('fox-fire fists', 'flaming fists'), ('fox-fire', 'flame')],
 'docs/STORY_BIBLE.md': [('Its former name was Fox Fire Fist. The old two-word title is retired.', 'The old title is retired; the internal fff_* / FFF_* ids are left over from it and stay.')],
 'index.html': ARC + [
  ('<script>/* Ember Breaker: Delinquent Duel - rules engine v3', '<script>/* ' + T + ' - rules engine v3'),
  ('Fox Fire Fist lands on Kimura', 'Ember Breaker lands on Kimura'),
  ('close-up for the intro Fox Fire Fist */', 'close-up for the intro Ember Breaker */'),
  ('painted2 FOX FIRE FIST (r_fff)', 'painted2 EMBER BREAKER (r_fff)'),
  ('You are Ember, a little fox-fire spirit.', 'You are Ember, a little fire spirit.'),
  ('No fox fire, no name cards', 'No flame FX, no name cards'),
 ],
 'tools/s2/s2arc_fight.js': ARC,
 'tools/s2/s2arc_ember.js': [
  ('You are Ember, a little fox-fire spirit.', 'You are Ember, a little fire spirit.'),
  ("'You are Ember, a fox-fire spirit'", "'You are Ember, a fire spirit'"),
  ("'Run and jump Ember the fox-fire spirit'", "'Run and jump Ember the fire spirit'"),
 ],
 'tools/cheapshot/csc4.js': [('No fox fire, no name cards', 'No flame FX, no name cards')],
 'tools/cheapshot/csc4_a.js': [('No fox fire, no name cards', 'No flame FX, no name cards')],
 'silintro/intro.js': [('// Fox Fire Fist — silhouette intro', '// ' + T + ' — silhouette intro')],
 'fire-fist-tuner.html': [('live v6.3.5 Fox Fire Fist clock', 'live v6.3.5 Ember Breaker clock')],
 'ryo_sfx_audition_preview/index.html': [('Fox Fire Fist beam', 'Ember Breaker beam'), ('Fox Fire Fist', 'Ember Breaker')],
 'victory_preview/index.html': [('<title>Fox Fire Fist:', '<title>' + T + ':')],
 'victory_sfx_preview/index.html': [('<title>Fox Fire Fist:', '<title>' + T + ':')],
 'victory_sting_short_preview/index.html': [('<title>Fox Fire Fist:', '<title>' + T + ':')],
 'tools/audition_sounds/NOTES.md': [('Foxfire Clash', 'Gale Clash')],
 'tools/audition_sounds/index.txt': [('Foxfire Clash', 'Gale Clash')],
 'tools/audition_sounds/mp3/index.txt': [('Foxfire Clash', 'Gale Clash')],
 'tools/audition_sounds/make_audition.py': [('Foxfire Clash', 'Gale Clash')],
 'tools/musiccred/apply.py': [('"Foxfire Clash"', '"Gale Clash"')],
 'tools/baseexp/compose_followups.py': [('"Fox Fire Fist  ·  baseexp', '"' + T + '  ·  baseexp')],
 'tools/bond/comp_test.js': [("'<script>/* Fox Fire Fist: Delinquent Duel - rules engine'", "'<script>/* " + T + " - rules engine'")],
 'tools/cardsets/ANIM_LIST.txt': [('Fox Fire Fist', 'Ember Breaker')],
 'tools/cardsets/bake_first.py': [('Fox Fire Fist / Hundred Petal Cut', 'Ember Breaker / Hundred Petal Cut')],
 'tools/cardsets/cbsets.js': [('Fox Fire Fist cels', 'Ember Breaker cels')],
 'tools/cardsets/redraw/INVENTORY.md': [('Fox Fire Fist cels', 'Ember Breaker cels')],
 'tools/cardsets/redraw/mkvid2.py': [("'Ryo - Fox Fire Fist'", "'Ryo - Ember Breaker'")],
 'tools/students/shoot.py': [("'^Fox Fire Fist$'", "'^Ember Breaker$'")],
 'tools/students/shoot3.py': [("'^Fox Fire Fist$'", "'^Ember Breaker$'")],
 'tools/exitsfx/options.js': [('/* Fox Fire Fist - ONE', '/* ' + T + ' - ONE')],
 'tools/interactsfx/SOURCES.md': [('# Fox Fire Fist —', '# ' + T + ' —')],
 'tools/aoisfx2/render.py': [('(Fox Fire Fist).', '(' + T + ').')],
 'tools/hhsp/NOTES.md': [('hold Fox Fire,', 'hold Gale Fire,'), ('wrapped in fox fire', 'wrapped in flame'), ('Fox Fire+:', 'Gale Fire+:'), ('fox fire keeps Ironclad', 'Gale Fire keeps Ironclad'), ('SUPER Nine-Tail Barrage', 'SUPER Tempest Barrage')],
 'tools/s2/NOTES_JIN.md': [('Kitsune Blaster, Fox Fist, Ember Run', 'Kitsune Blaster, the fighter (now Shōnen Showdown), Ember Run'), ('Fox Fire Fist II is a 6-character', 'Shōnen Showdown is a 6-character'), ('overlaps: Fox Fire Fist foe pips', 'overlaps: Shōnen Showdown foe pips'), ('Two Foxes duet', 'One Road duet')],
 'tools/tourney/unisets/README.md': [('fox-fire flame', 'flame')],
 'tools/tourney/unisets/cinfix.py': [('fox-fire', 'flame')],
 'tools/tourney/unisets/sheetprev.py': [('fox-fire', 'flame')],
 'tools/tourney/unisets/unisets.js': [('fox-fire', 'flame')],
 'tools/tourney/unisets/test_unisets.py': [('fox-fire is Ryo', 'flame is Ryo')],
}
for f in glob.glob('tools/p2battle/src/*.js'):
  E[f] = [('fox-fire', 'flame')]
for f in sorted(glob.glob('music/*_ATTRIBUTION.txt')):
  E[f] = [('Fox Fire Fist: Delinquent Duel', TF), ('Fox Fire Fist / The Blade and the Flame', T)]
tot = 0
for f, eds in E.items():
  s = open(f, encoding='utf-8').read(); o = s
  for a, b in eds:
    n = s.count(a)
    if n: s = s.replace(a, b); tot += n
  if s != o:
    open(f, 'w', encoding='utf-8').write(s); print('edited', f)
print('replacements', tot)
