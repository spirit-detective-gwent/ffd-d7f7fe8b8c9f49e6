"""v6568-challengers: the challenger roster for the Codex Challengers tab + BACKSTORIES.md (one source: this file).
Per entry: id, n (name), ch (1|2), sub (one-line role), bio (2-4 sentences, school-delinquent tone), deck (fighter + style), cheat (or ''),
npc (the speaker / portrait key the game uses), sp (the overworld sheet prefix; '' = see the tourney branch), look (the handheld fighter's own colours).
Ch2 ids are the FFF_TN bracket ids (v6568-tourney: TN_ECON.bracket); their npc keys are tn_<id>."""
import json, sys
from pathlib import Path
CH1 = [
 dict(id='sota', n='Arai Sota', ch=1, sub='The tipster', npc='s_boy', sp='hc_sota', seat='lshp_boy_sit', paint='sota',
  bio='A quiet first-year who lived in his headphones until the Library hum got into them and put him under. Ryo and Aoi pulled them off his head, so now he sits in the Silent Study, tips off anyone who walks past, and takes a soda off whoever loses to him. The teachers boxed up his Kitsune BOY the week before, which only made him better at everything else.',
  deck='Blue Lotus \u00b7 quick pokes, never overreaches', cheat='',
  look=dict(skin='#f0c8a8', hair='#16161e', top='#7c808c', top2='#5a5e6a', shirt='#f2f2f2', pants='#1a1a24', shoe='#e8e8e8', trim='#d8d8e0', style='gakuran', hd='')),
 dict(id='rin', n='Ueda Rin', ch=1, sub='Silent Study regular', npc='s_pony', sp='hc_rin', seat='lshp_pony_sit', paint='rin',
  bio='Sota\u2019s seatmate and the only person in the Library who never has to raise her voice. She keeps a ledger of favours owed after a third-year \u201cborrowed\u201d her lunch money for a whole term and nobody noticed; half the room is in it now. She plays the handheld the way she collects: patient, quiet, and in full.',
  deck='The Ronin \u00b7 patient counters', cheat='',
  look=dict(skin='#f0c8a8', hair='#7a4a2c', top='#26335e', top2='#d9a63a', shirt='#f2f2f2', pants='#26335e', shoe='#e8e8e8', trim='#f2f2f2', style='sailor', hd='pony')),
 dict(id='kaito', n='Fujii Kaito', ch=1, sub='Print Studio first-year', npc='hc_kaito', sp='hc_kaito', paint='kaito',
  bio='Spends every free period in the Print Studio with ink to his elbows and a pencil behind his ear, running zines off the old press and selling them at cost. Ryo and Aoi got him out of a possessed art class, and he never stops telling people how much he owes them. He rushes the handheld in combos, the same way he rushes a deadline.',
  deck='Razor Rei \u00b7 rushdown combos', cheat='',
  look=dict(skin='#e0b088', hair='#7a4a2c', top='#1c1c28', top2='#2e2e3c', shirt='#f2f2f2', pants='#1c1c28', shoe='#e8e8e8', trim='#c6a248', style='suit', hd='curly')),
 dict(id='haru', n='Taniguchi Haru', ch=1, sub='Lunch-line first-year', npc='hc_haru', sp='hc_haru', paint='taniguchi',
  bio='Works the cafeteria line for free lunches and ties a bandana on to keep his hair out of the miso. A week of skipped meals made him a soft touch for \u201cjust one bite\u201d before the Cafeteria went wrong, and he has not skipped a lunch since. He plays Iron Daimyo because slow, heavy and impossible to push around is how he wants to feel.',
  deck='Iron Daimyo \u00b7 heavy hits, slow feet', cheat='',
  look=dict(skin='#e8b890', hair='#17141c', top='#2e8c84', top2='#40a89e', shirt='#f2f2f2', pants='#1a1a22', shoe='#e8e8e8', trim='#f0eee4', style='gakuran', hd='spiky')),
 dict(id='yuto', n='Sakai Yuto', ch=1, sub='Track team runner', npc='yuto', sp='yuto', paint='yuto',
  bio='A runner who keeps walking because standing still lets the hum back in; it found him in the Library after a night of cramming with his headphones on. Ryo and Aoi freed him, and now he logs laps for the track team and waits out the heat in the Coach\u2019s Office. He picks Kaze Tenma to see whether anyone plays the hero better than the hero.',
  deck='Kaze Tenma \u00b7 a mirror match, balanced', cheat='',
  look=dict(skin='#f0c8a8', hair='#b0824e', top='#6e7a8a', top2='#4a5566', shirt='#f2f2f2', pants='#1e2230', shoe='#e8e8e8', trim='#c8d0dc', style='openjack', hd='spiky')),
 dict(id='glitch', n='K\u014dno \u201cGlitch\u201d', ch=1, sub='Shady handheld modder', npc='hc_glitch', sp='hc_glitch', paint='glitch',
  bio='Nobody is sure what year K\u014dno is in, or whether \u201cGlitch\u201d is a nickname or a fault. He mods handhelds behind the stall wall in the Storehouse Showers, where the fans are the only sound, and passes the best code down the line. He plays Black Comet and plays dirty, and the cheat he hands over after a loss is his own Double Shot.',
  deck='Black Comet \u00b7 fast, plays dirty', cheat='Double Shot',
  look=dict(skin='#e8c0a0', hair='#0e0e12', top='#17181f', top2='#2a2c36', shirt='#101014', pants='#14141a', shoe='#76ff78', trim='#76ff78', style='hoodie', hd='shaggy')),
]
CH2 = [
 dict(id='shin', n='\u014cta Shin', ch=2, sub='The kid on the cabinet', npc='tn_shin', sp='',
  bio='Twelve years old and convinced the Neon Game Center\u2019s fighter cabinet is his. He has never lost, according to him, and the red cap is the proof. He mashes every button at once because it has worked so far.',
  deck='Kaze Tenma \u00b7 button masher', cheat=''),
 dict(id='takeru', n='Mizushima Takeru', ch=2, sub='Top of the board', npc='tn_takeru', sp='',
  bio='Has held first place since spring and wears it like the charcoal track jacket: quietly. He is fair, a little weary, and half hoping someone will finally make the board interesting. The high-score list is named after him; he would trade it for one match that scared him.',
  deck='The Ronin \u00b7 balanced all-rounder', cheat=''),
 dict(id='nene', n='\u014cshiro Nene', ch=2, sub='Rival \u00b7 the zoner', npc='tn_nene', sp='',
  bio='Pink hoodie, teal hair clips, and a firm rule about personal space, at the cabinet and everywhere else. She had next in the queue and does not forget a skipped turn. Keep your distance from her and she will make you pay for it from across the screen.',
  deck='Blue Lotus \u00b7 zoning', cheat=''),
 dict(id='gan', n='Tsukada Gan', ch=2, sub='Rival \u00b7 the turtle', npc='tn_gan', sp='',
  bio='A maroon tracksuit and more patience than anyone at the Game Center. His theory is that the whole game is making the other guy come to you, and he applies it to most things. He has been waiting since before you walked in.',
  deck='Iron Daimyo \u00b7 turtle', cheat=''),
 dict(id='ren', n='Kirishima Ren', ch=2, sub='Rival \u00b7 poke and spacing', npc='tn_ren', sp='',
  bio='Silver beanie, long black coat, violet scarf, and a nightly shift at the cabinet nobody has ever seen end. He plays no-block duels to the last drop and counts each hit like a pulse. Nobody knows when he sleeps.',
  deck='Razor Rei \u00b7 counter-poke', cheat=''),
 dict(id='kyoko', n='Hanamura Ky\u014dko', ch=2, sub='Rival \u00b7 rushdown', npc='tn_kyoko', sp='',
  bio='The crowd at the Game Center calls her Queen, and she lets them. Crimson scarf, white shirt, never starts a fight but finishes every one you start. The room goes quiet before she does.',
  deck='Black Comet \u00b7 rushdown', cheat=''),
 dict(id='jun', n='Kurosawa \u201cRewind\u201d Jun', ch=2, sub='Semifinal \u00b7 arcade regular', npc='tn_jun', sp='tn_junY', paint='tn_jun',
  bio='A bleached-blond arcade regular in a VHS-violet bomber and a rewind pin he swears is just fashion. The cabinet flickers around him mid-match, and he has been \u201crewinding\u201d his losses for months. When Ryo and Aoi call it, he laughs, says it takes one to know one, and hands over the trick.',
  deck='Razor Rei \u00b7 counter-poke', cheat='Rewind'),
 dict(id='max', n='Arisaka J\u014d \u201cMAX\u201d', ch=2, sub='The cheater', npc='tn_max', sp='',
  bio='Gold-and-black varsity jacket, green visor, and the best scores on the board that nobody has ever watched him earn. He cheats with a Double Shot of his own and swears the machine is crooked, not him. He is the tournament final, and he knows it.',
  deck='Kaze Tenma \u00b7 rushdown', cheat='Double Shot'),
]
ALL = CH1 + CH2

def md():
    L = ['# Challengers: backstories (internal reference)', '', 'Source of truth: tools/challengers/data.py (the Codex Challengers tab reads the same text). Erik does not need to review these (t766u).',
         '', 'Kept lines: the fifth challenger beaten tells Ryo about Glitch; Glitch waits in the Storehouse Showers; Sota\u2019s headphones were confiscated; Rin, Haru and Yuto\u2019s open backstory questions are answered below.', '']
    for ch, grp in ((1, CH1), (2, CH2)):
        L += [f'## Chapter {ch}', '']
        for c in grp:
            L += [f"### {c['n']} \u2014 {c['sub']}", c['bio'], '', f"- Deck: {c['deck']}" + (f" \u00b7 Cheat: {c['cheat']}" if c['cheat'] else ''), f"- Keys: npc `{c['npc']}`" + (f", sheets `{c['sp']}_*`" if c.get('sp') else ' (art lives on v6568-tourney)'), '']
    return '\n'.join(L)
if __name__ == '__main__':
    out = Path(__file__).resolve().parent
    (out / 'BACKSTORIES.md').write_text(md(), encoding='utf8'); (out / 'chal.json').write_text(json.dumps(ALL, ensure_ascii=True, separators=(',', ':')), encoding='utf8')
    print('wrote BACKSTORIES.md + chal.json', len(ALL))
