"""test_fg_audio: Shonen Showdown fighter themes + picked stings (v6568-sounds).

Usage: test_fg_audio.py [index.html]

Themes are keyed by fighter id (ryo, aoi, masa, nails, goda, jin).
v6568-hhsp keeps these ids and only renames the display names
(Tenma, Lotus, Ronin, Masque, Ironclad, Long Fang).
Does not overwrite battle_ryo / battle_aoi / victory / defeat.
"""
import asyncio, json, sys
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/out/shonen')
import h

if len(sys.argv) > 1:
    h.INDEX = Path(sys.argv[1])

R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info) if info != '' else ''), flush=True)

async def js(g, code):
    r = await g.ev(code)
    try:
        return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception:
        return r

MAP = {
    'ryo': 'fg_ryo', 'aoi': 'fg_aoi', 'masa': 'fg_masa',
    'nails': 'fg_nails', 'goda': 'fg_goda', 'jin': 'fg_jin',
}

async def main():
    async with h.Game(out='/workspace/fff-testenv/out/shonen/shots/fg_audio') as g:
        await g.boot()
        await g.ev("FFF_S2P6.setStg('done'); SAVE.items=999; save(); 1")
        await g.ev("FFF_S2P6.enterRoom('gc'); 1")
        await g.wait(2000)
        await g.adv(6)
        await g.hush()

        static = await js(g, """JSON.stringify((function(){
          var A=FFF_S2ARC, T=AUDIO.TRACKS||{}, L=(typeof LOOP!=='undefined')?LOOP:null;
          // LOOP is module-local; expose via AUDIO.st or re-read TRACKS only.
          return {
            theme: A.FG_THEME,
            cue: typeof A.cue==='function',
            fgMus: typeof A.fgMus==='function',
            tracks: ['fg_ryo','fg_aoi','fg_masa','fg_nails','fg_goda','fg_jin','battle_ryo','battle_aoi','victory','defeat'].map(function(k){return [k, !!T[k]];})
          };
        })())""")
        ok('theme API present', static['cue'] and static['fgMus'] and isinstance(static['theme'], dict), static)
        ok('FG_THEME keyed by fighter id', static['theme'] == MAP, static['theme'])
        missing = [k for k, v in static['tracks'] if not v]
        ok('fg_* registered in TRACKS; card-battle tracks kept', not missing, static['tracks'])

        # LOOP is not on window; confirm via source on the served page is already in TRACKS test.
        # Mute: sfx off should refuse the cue and not throw.
        await g.ev("FFF_S2ARC.cueClear(); AUDIO.setSfx(false); 1")
        muted = await js(g, """JSON.stringify({ok:FFF_S2ARC.cue('arc','start'), log:FFF_S2ARC.cueLog()})""")
        await g.ev("AUDIO.setSfx(true); 1")
        ok('cue respects sfx mute', muted['ok'] is False and any('mute' in str(x) for x in muted['log']), muted)

        # ---- cabinet: confirmSel plays coin-in + the chosen fighter theme ----
        await g.ev("FFF_S2ARC.cueClear(); 1")
        print('cab', await g.ev("FFF_S2P6.cab('fighter')"))
        await g.wait(1200)
        print('start', await g.ev("FFF_S2ARC.cabStart()"))
        await g.wait(500)
        # same select tap as test_shonen (first fighter, ryo)
        await g.tap(14+34+46, 92+280+40)
        await g.wait(400)
        await g.tap(14+34+46, 92+280+40)
        await g.wait(900)
        cab = await js(g, """JSON.stringify({
          want: AUDIO.st.want, track: AUDIO.st.track, musOn: AUDIO.st.musicOn, sfxOn: AUDIO.st.sfxOn,
          st: FFF_S2ARC.cabSt(), log: FFF_S2ARC.cueLog()
        })""")
        ok('cabinet plays Tenma theme (fg_ryo) after select', cab['want'] == 'fg_ryo', cab)
        ok('cabinet coin-in cue fired', any(x == 'cue:arc:start' for x in cab['log']), cab['log'])
        ok('cabinet did not request a card-battle track', cab['want'] not in ('battle_ryo', 'battle_aoi', 'victory', 'defeat'), cab['want'])

        # music setting: mute should keep want but stop the bed
        await g.ev("AUDIO.setMusic(false); 1")
        await g.wait(400)
        muted_m = await js(g, """JSON.stringify({want:AUDIO.st.want, track:AUDIO.st.track, src:!!AUDIO.st.src, musOn:AUDIO.st.musicOn})""")
        ok('theme want stays while music is muted', muted_m['want'] == 'fg_ryo' and not muted_m['src'] and muted_m['track'] in (None, '', 'fg_ryo') and (not muted_m['src']), muted_m)
        # if stopTrack already cleared track, good; if track name lingers without src, also ok
        ok('muted cabinet theme is not audibly playing', not muted_m['src'], muted_m)
        await g.ev("AUDIO.setMusic(true); 1")
        await g.wait(700)
        restored = await js(g, """JSON.stringify({want:AUDIO.st.want, musOn:AUDIO.st.musicOn})""")
        ok('unmuting restores the fighter theme want', restored['want'] == 'fg_ryo' and restored['musOn'] is True, restored)

        # leave cabinet: room music (ck_surf) comes back
        await g.ev("(function(){var C=FFF_S2ARC._cab; if(C&&C.kill) C.kill(true); return 1})()")
        await g.wait(800)
        after_cab = await js(g, """JSON.stringify({want:AUDIO.st.want, log:FFF_S2ARC.cueLog(), cab:!!FFF_S2ARC._cab})""")
        ok('leaving the cabinet restores room music', after_cab['want'] == 'ck_surf' and not after_cab['cab'], after_cab)
        ok('cabinet close stops the fighter theme', any(x == 'fgmus:off' for x in after_cab['log']), after_cab['log'])

        # ---- handheld: start sting at boot, theme at intro, win sting at end ----
        await g.ev("SAVE.hh=SAVE.hh||{}; SAVE.hh.sel='aoi'; SAVE.hh.own=SAVE.hh.own||{}; SAVE.hh.own.aoi=1; SAVE.hh.unl=SAVE.hh.unl||{}; SAVE.hh.unl.aoi=1; save(); FFF_S2ARC.cueClear(); 1")
        print('practice', await g.ev("FFF_HH.practice();1"))
        await g.wait(2000)  # boot 1.1s then theme starts on intro
        hh = await js(g, """JSON.stringify({
          st: FFF_HH.cur()&&FFF_HH.cur().st(), want: AUDIO.st.want, me: FFF_HH.cur()&&FFF_HH.cur().cfg&&FFF_HH.cur().cfg.me,
          log: FFF_S2ARC.cueLog(), ev: (FFF_UI.ST.events||[]).slice(-12)
        })""")
        ok('handheld match is past boot', hh['st'] in ('intro', 'play'), hh)
        ok('handheld plays Lotus theme (fg_aoi) for selected fighter', hh['want'] == 'fg_aoi' and hh['me'] == 'aoi', hh)
        ok('handheld start cue (logo sweep) fired', any(x == 'cue:hh:start' for x in hh['log']) or any('sfx:start' in str(x) for x in hh['ev']), hh)

        # win sting; music off; then close restores world music
        await g.ev("FFF_HH.cur().end(true); 1")
        await g.wait(400)
        ended = await js(g, """JSON.stringify({st:FFF_HH.cur()&&FFF_HH.cur().st(), want:AUDIO.st.want, log:FFF_S2ARC.cueLog()})""")
        ok('handheld win cue fired and theme stopped', any(x == 'cue:hh:win' for x in ended['log']) and ended['want'] in (None, ''), ended)
        await g.ev("FFF_HH.cur().kill(false); 1")
        await g.wait(700)
        after_hh = await js(g, """JSON.stringify({want:AUDIO.st.want, cur:!!FFF_HH.cur(), log:FFF_S2ARC.cueLog()})""")
        ok('closing the handheld restores room music', after_hh['want'] == 'ck_surf' and not after_hh['cur'], after_hh)

        # lose sting path (short open)
        await g.ev("SAVE.hh=SAVE.hh||{}; SAVE.hh.sel='jin'; SAVE.hh.own=SAVE.hh.own||{}; SAVE.hh.own.jin=1; SAVE.hh.unl=SAVE.hh.unl||{}; SAVE.hh.unl.jin=1; save(); FFF_S2ARC.cueClear(); FFF_HH.play({me:'jin', foe:'ryo', foeSt:1.5, title:'VS CPU'}); 1")
        await g.wait(2000)
        lose_open = await js(g, """JSON.stringify({want:AUDIO.st.want, me:FFF_HH.cur()&&FFF_HH.cur().cfg&&FFF_HH.cur().cfg.me})""")
        ok('handheld plays Long Fang theme (fg_jin)', lose_open['want'] == 'fg_jin' and lose_open['me'] == 'jin', lose_open)
        await g.ev("FFF_HH.cur().end(false); 1")
        await g.wait(400)
        lost = await js(g, """JSON.stringify({log:FFF_S2ARC.cueLog(), want:AUDIO.st.want})""")
        await g.ev("FFF_HH.cur()&&FFF_HH.cur().kill(true); 1")
        ok('handheld lose cue fired', any(x == 'cue:hh:lose' for x in lost['log']), lost['log'])

    n = sum(1 for _, c in R if c)
    print('\n%d / %d passed' % (n, len(R)))
    sys.exit(0 if n == len(R) else 1)

asyncio.run(main())
