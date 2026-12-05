#!/usr/bin/env python3
"""music-cred (Erik t1240u): no in-game "Music: ..." track-name strip; every streamed track is credited on the
title Credits screen instead. Idempotent: python3 tools/musiccred/apply.py [index.html]"""
import sys, re
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf-8').read(); t0 = t
def rep(a, b, n=1, opt=False):
    global t
    if b in t and a not in t: return
    c = t.count(a)
    if c != n:
        if opt and c == 0: return
        raise SystemExit('anchor count %d != %d: %r' % (c, n, a[:90]))
    t = t.replace(a, b)
# 1) the overworld credit strip: element, its CSS and the 700 ms renderer
rep('#wcred{position:absolute;left:8px;bottom:calc(env(safe-area-inset-bottom) + 6px);font-size:10px;color:rgba(255,255,255,.75);text-shadow:0 1px 2px #000;pointer-events:none;z-index:10}\n', '')
rep('body.teachcine #whud,body.teachcine #wcred,body.teachcine #wquest', 'body.teachcine #whud,body.teachcine #wquest')
rep('#wcred.off{display:none}\n', '')
rep('  <div id="wcred">Music: &ldquo;Enrai (Distant Thunder)&rdquo; Tampa Taiko (live recording) &middot; CC0</div>\n', '')
a = t.find('function musCred() {')
if a >= 0:
    e = t.index('\n', a); t = t[:a] + t[e + 1:]
rep('setInterval(function () { musCred(); ofSync(); }, 700);', 'setInterval(function () { ofSync(); }, 700); /* music-cred: no on-screen track name (Erik t1240u); tracks are credited on the Credits screen, MUS_CRED kept as data */')
rep('/* ---------- the dynamic music credit (whatever is playing, named) ---------- */', '/* ---------- music credit data (shown on the Credits screen only; nothing is drawn in game) ---------- */')
# 2) Credits screen: full CC BY wording on every Kevin MacLeod line, and the tracks that were only named in game
cs = t.index(' <section id="credits" class="screen page">'); ce = t.index(' </section>', cs)
blk = t[cs:ce]
blk = blk.replace('Kevin MacLeod (incompetech.com) · CC BY 4.0. <a href="http://creativecommons.org/licenses/by/4.0/"',
                  'Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License <a href="http://creativecommons.org/licenses/by/4.0/"')
L = '<a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">http://creativecommons.org/licenses/by/4.0/</a>'
def a_(u): return '<a href="%s" target="_blank" rel="noopener">%s</a>' % (u, u)
def km(where, f, title):
    return '<li>%s (<code>%s</code>): "%s" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License %s Source: %s</li>' % (where, f, title, L, a_('https://incompetech.com/music/royalty-free/'))
def em(where, f, title):
    return '<li>%s (<code>%s</code>): "%s" by Eric Matyas, www.soundimage.org. Soundimage International Public License (attribution). %s</li>' % (where, f, title, a_('https://soundimage.org/attribution-info/'))
def um(where, f, title, url):
    return '<li>%s (<code>%s</code>): "%s" by Umplix, CC0 1.0 (public domain dedication). %s</li>' % (where, f, title, a_(url))
ADD = '\n'.join([
 '<!-- music-cred: every track the game streams, credited here (the in-game "Music:" strip is gone) -->',
 km('Opening text and courtyard scene', 'intro.mp3', 'Crypto'),
 km('Chapter One school grounds', 'map.mp3', 'Hitman'),
 km('Club Kitsune floor', 'ck_surf.mp3', 'Surf Inspector'),
 km('Club Kitsune, covert floor music', 'ck_covert.mp3', 'Covert Affair'),
 um('The Library', 'lib.mp3', 'Hunted by the Evil', 'https://opengameart.org/content/hunted-by-the-evil'),
 um('Fighting the librarian, Mizuno', 'battle_mizuno.mp3', 'Tension Theme', 'https://opengameart.org/content/tension-theme'),
 em('The Art &amp; Music Wing', 'art.mp3', 'Bounce Light'),
 em('Fighting Mai', 'battle_mai.mp3', 'Puzzle Clues'),
 em('The cafeteria', 'cafe.mp3', 'Monster Stake Out'),
 em('Fighting Kurata', 'battle_kurata.mp3', 'Beware of the Blob'),
 em('The sports field and storehouse', 'field.mp3', 'Wicked Dreams'),
 em('Fighting Bando', 'battle_bando.mp3', 'Steamtech Mayhem'),
 em('The gym', 'gym.mp3', 'The Island of Dr. Sinister'),
 em('Fighting Gouki', 'battle_gouki.mp3', 'Time Running Out'),
 '<li>Shōnen Showdown and Kitsune BOY fighter themes (<code>fg_ryo.mp3</code> "Foxfire Clash", <code>fg_aoi.mp3</code> "Lotus Veil", <code>fg_masa.mp3</code> "Honor Roll", <code>fg_nails.mp3</code> "Chuo Midnight", <code>fg_goda.mp3</code> "Cabinet Thunder", <code>fg_jin.mp3</code> "Neon Turf"): original music made for this game.</li>',
 '<li>Kitsune Bay harbor and the Tide-Gate fight (<code>c3harbor.mp3</code> "Kitsune Bay at Low Tide", <code>battle_hakuen.mp3</code> "The Preceptor of the Tide-Gate"): original music made for this game.</li>',
])
MARK = '<!-- music-cred: every track the game streams'
if MARK not in blk:
    anchor = '<li>"Funk Game Loop" (title), "Strength of the Titans" (victory)'
    assert blk.count(anchor) == 1
    blk = blk.replace(anchor, ADD + '\n' + anchor)
blk = blk.replace('<p>Floor music is <code>music/ck_surf.mp3</code> (Surf Inspector). The back room',
                  '<p>Floor music is <code>music/ck_surf.mp3</code> ("Surf Inspector" by Kevin MacLeod, credited under Music above). The back room')
t = t[:cs] + blk + t[ce:]
if t != t0: open(P, 'w', encoding='utf-8').write(t); print('patched', P)
else: print('unchanged', P)
