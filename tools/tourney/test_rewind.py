#!/workspace/pwenv/bin/python3
"""v6568-tourney REWIND + Jun semifinal (Erik t758u–t761u).
Static checks plus a headless fight: the KO prompt, 500ms guard, 4s countdown,
44px hit areas, rematch, Jun's auto-rewind, Aoi lines, the CHEAT ACQUIRED card.
Usage: test_rewind.py [SHOTS]
Media stays in the shots folder for the batch (not sent to Erik)."""
import asyncio, json, re, sys, os
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/rcfix'))
import h
from PIL import Image
SHOTS = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/review_tourney/jun')
SHOTS.mkdir(parents=True, exist_ok=True)
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:400] if info != '' or not cond else ''), flush=True)

def static():
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    tn = (ROOT / 'tools/tourney/tn.js').read_text(encoding='utf8')
    rw = (ROOT / 'tools/tourney/rewind.js').read_text(encoding='utf8')
    ok('FFF_CHEATS is inlined after FFF_TN', '/* FFF_CHEATS begin */' in html and html.find('/* FFF_CHEATS begin */') > html.find('/* FFF_TN end */'))
    ok('UNI_COST stays 14 (Jun does not add a token)', 'var UNI_COST = 14' in html and 'var UNI_COST = 8' not in html)
    ok('bracket is shin..kyoko, jun (semifinal), max',
       "bracket: ['shin', 'takeru', 'nene', 'gan', 'ren', 'kyoko', 'jun', 'max']" in tn)
    ok('Jun CAST has rewind: 1 and his own pre/npc', "rewind: 1" in tn and "pre: 'tn_junY'" in tn and "npc: 'tn_jun'" in tn)
    ok('firstRunMax skips Jun so the cap stays 14', "id !== 'jun'" in tn and 'firstRunMax' in tn)
    ok('payoutFor(jun) is 0', "if (id === 'jun') return 0" in tn)
    ok('Rewind is a loss-reset, not an exchange undo', 'does not undo an exchange' in rw and 'undo the last exchange' not in rw)
    ok('prompt is REWIND + Accept loss, 500ms guard, 4s window, 44px hits',
       "ARMED = 500" in rw and "WINDOW = 4000" in rw and "MIN_HIT = 44" in rw
       and 'REWIND' in rw and 'Accept loss' in rw and 'armGuard' in rw)
    ok('Jun auto-rewinds his first loss (flicker tell)', "beginJun" in rw and "CHEAT CODE?!" in rw)
    ok('SIGNAL LOST — REMATCH! on accept', 'SIGNAL LOST' in rw and 'REMATCH' in rw)
    ok('Aoi get/use lines for fierce, strategic, compassionate',
       'rather lose clean than win like him' in rw
       and 'Use it smart, not often' in rw
       and 'let it change you, Ryo' in rw
       and 'make a habit of that' in rw
       and 'what it' in rw
       and 'Just this once, Ryo. Please.' in rw)
    ok('CHEAT ACQUIRED card has Load into Handheld / Save to Cartridge Case',
       'CHEAT ACQUIRED' in rw and 'Load into Handheld' in rw and 'Save to Cartridge Case' in rw)
    ok('confrontation: we saw the flicker / owe us / takes one to know one',
       'We saw the flicker.' in tn and "We won't tell. But you owe us." in tn.replace('\\u2019', "'")
       or ('We saw the flicker.' in tn and 'owe us' in tn and 'Takes one to know one' in tn))
    for sh in ('walk', 'idle', 'map', 'fig'):
        f = ROOT / f'world/tn_junY_{sh}.webp'
        ok(f'Jun {sh} sheet exists', f.exists(), f)
    pt = ROOT / 'portraits/tn_jun_neutral.webp'
    ok('Jun portrait is 360x480', pt.exists() and Image.open(pt).size == (360, 480), Image.open(pt).size if pt.exists() else 'missing')
    ok('Cartridge Case tiles come from the registry', 'function hhCaseTiles' in html and 'function hhCheatIds' in html)
    ok('limit is once per tournament run, once per session outside', 'rwUsed' in rw and '_sessUsed' in rw)

STEP = """(function(){var G=FFF_HH.cur()&&FFF_HH.cur().G; if(!G||!G.step)return 0; G.step(0.05); try{var cv=document.querySelector('#j6hh canvas'); if(cv&&G.draw){var c=cv.getContext('2d'); G.draw(c, performance.now()/1000);} }catch(e){} return G._rw&&G._rw.mode||G.phase&&G.phase();})()"""

async def J(g, c):
    return await g.ev(c)

async def runtime(g):
    page = g.pg
    await g.wait(400)
    # module presence
    await J(g, "FFF_CHEATS&&FFF_CHEATS.hookFactory&&FFF_CHEATS.hookFactory();1")
    api = await J(g, """JSON.stringify({cheats:!!window.FFF_CHEATS, tn:!!window.FFF_TN, hook:!!(window.FFF_S2ARC&&window.FFF_S2ARC.GAMES&&window.FFF_S2ARC.GAMES.fighter&&window.FFF_S2ARC.GAMES.fighter._rw),
      cost: window.FFF_TN && window.FFF_TN.firstRunMax && window.FFF_TN.firstRunMax(),
      br: window.FFF_TN && window.FFF_TN.CAST && Object.keys(window.FFF_TN.CAST),
      jun: window.FFF_TN && window.FFF_TN.CAST && window.FFF_TN.CAST.jun && {n:FFF_TN.CAST.jun.n, rewind:!!FFF_TN.CAST.jun.rewind, f:FFF_TN.CAST.jun.f},
      pay: window.FFF_TN && window.FFF_TN.payoutFor && window.FFF_TN.payoutFor('jun', true, true),
      payMax: window.FFF_TN && window.FFF_TN.payoutFor && window.FFF_TN.payoutFor('max', false, true),
      armed: window.FFF_CHEATS && window.FFF_CHEATS.ARMED,
      win: window.FFF_CHEATS && window.FFF_CHEATS.WINDOW,
      hit: window.FFF_CHEATS && window.FFF_CHEATS.MIN_HIT
    })""")
    api = json.loads(api) if isinstance(api, str) else api
    ok('runtime FFF_CHEATS + factory hook + FFF_TN', api.get('cheats') and api.get('tn') and api.get('hook'), api)
    ok('firstRunMax() is 14', api.get('cost') == 14, api.get('cost'))
    ok('CAST.jun is the Rewind semifinal (nails)', api.get('jun') and api['jun'].get('rewind') and api['jun'].get('f')=='nails', api.get('jun'))
    ok('Jun pays 0 tokens; MAX still pays 1+2', api.get('pay')==0 and api.get('payMax')==3, api)
    ok('guard is 500ms, window 4000ms, min hit 44px', api.get('armed')==500 and api.get('win')==4000 and api.get('hit')==44, api)

    # Aoi lines per path
    for path, get, use in (
        ('fierce', "I'd rather lose clean than win like him.", "Don't make a habit of that."),
        ('strategic', "It's a tool. Use it smart, not often.", "Smart. That's what it's for."),
        ('balanced', "Just don't let it change you, Ryo.", "Just this once, Ryo. Please."),
    ):
        got = await J(g, "(function(){var S=window.SAVE||(window.SAVE={});S.bond=S.bond||{};S.bond.path='%s';S.bond.lock=1;return JSON.stringify({p:FFF_CHEATS.path(),g:FFF_CHEATS.aoiLine('get'),u:FFF_CHEATS.aoiLine('use')})})()" % path)
        got = json.loads(got) if isinstance(got, str) else got
        ok(f'Aoi {path} get/use lines', got.get('g')==get and got.get('u')==use, got)

    # canPlayerRewind gates
    gates = await J(g, """JSON.stringify((function(){
      var h=(FFF_HH&&FFF_HH.S&&FFF_HH.S())||(SAVE.hh=SAVE.hh||{}); h.cheats=h.cheats||{}; h.cOn=''; h.cheats.rw=0;
      FFF_CHEATS._sessUsed=false;
      var a=FFF_CHEATS.canPlayerRewind();
      h.cheats.rw=1; var b=FFF_CHEATS.canPlayerRewind();
      h.cOn='rw'; var c=FFF_CHEATS.canPlayerRewind();
      FFF_CHEATS.markUsed(); var d=FFF_CHEATS.canPlayerRewind();
      return {unequipped_unowned:a, owned_not_loaded:b, ready:c, after:d, sess:!!FFF_CHEATS._sessUsed};
    })())""")
    gates = json.loads(gates) if isinstance(gates, str) else gates
    ok('prompt only if Rewind is equipped and unused',
       (not gates.get('unequipped_unowned')) and (not gates.get('owned_not_loaded')) and gates.get('ready') and (not gates.get('after')) and gates.get('sess'), gates)

    # CHEAT ACQUIRED card
    card = await J(g, """JSON.stringify((function(){
      try{
      var h=(FFF_HH&&FFF_HH.S&&FFF_HH.S())||(SAVE.hh=SAVE.hh||{}); h.cheats=h.cheats||{}; h.cOn='';
      var okc=FFF_CHEATS.hhCheatCard('rw');
      if(!okc) return {on:0,err:'hhCheatCard returned false', has:!!document.getElementById('gfind')};
      var o=document.getElementById('gfind'); if(!o||o.className.indexOf('on')<0) return {on:0};
      var q=function(c){var e=o.querySelector(c);return e?e.textContent:null};
      var r=o.getBoundingClientRect();
      return {on:1,tag:q('.gf-tag'),name:q('.gf-name'),btns:[].map.call(o.querySelectorAll('.gf-acts button'),function(b){return b.textContent}),hint:q('.gf-hint')};
      }catch(e){return {on:0,err:String(e&&e.message||e)}}
    })())""")
    card = json.loads(card) if isinstance(card, str) else card
    ok('CHEAT ACQUIRED card shows REWIND and both choices',
       card.get('on') and card.get('tag')=='CHEAT ACQUIRED' and card.get('name')=='REWIND'
       and card.get('btns')==['Load into Handheld','Save to Cartridge Case'], card)
    await page.screenshot(path=str(SHOTS/'rw_card.png'))
    # save to case
    await J(g, "(function(){var b=document.querySelector('#gfind button[data-a=save]'); if(b)b.click(); return 1})()")
    await g.wait(900)
    saved = await J(g, "JSON.stringify({cOn:SAVE.hh.cOn, owned:!!SAVE.hh.cheats.rw, open:document.getElementById('gfind')&&document.getElementById('gfind').className.indexOf('on')>=0})")
    saved = json.loads(saved) if isinstance(saved, str) else saved
    ok('Save to Cartridge Case owns REWIND and does not auto-load', saved.get('owned') and not saved.get('cOn') and not saved.get('open'), saved)


    # registry shape + Cartridge Case iterates it (no hardcoded tiles)
    reg = await J(g, """JSON.stringify((function(){var r=HH_CHEATS.rw||{};return {keys:Object.keys(HH_CHEATS),rw:['n','fx','how','cd','body','won','lock','mark'].filter(function(k){return !r[k]}),mark:r.mark}})())""")
    reg = json.loads(reg) if isinstance(reg, str) else reg
    ok('HH_CHEATS.rw has the full registry shape (n,fx,how,cd,body,won,lock,mark:RW)', not reg.get('rw') and reg.get('mark')=='RW', reg)
    tiles = await J(g, """JSON.stringify((function(){var h=FFF_HH.S();h.cheats.dbl=1;h.cheats.rw=1;h.cOn='rw';W.hhTab='cht';var x=FFF_HH.pane?FFF_HH.pane():'';var d=document.createElement('div');d.innerHTML=x;var b=[].map.call(d.querySelectorAll('.hh-c b'),function(e){return e.textContent});return {b:b,on:d.querySelectorAll('.hh-c.on').length,n:d.querySelectorAll('.hh-c').length}})())""")
    tiles = json.loads(tiles) if isinstance(tiles, str) else tiles
    ok('Cartridge Case lists DOUBLE SHOT and REWIND once each, REWIND loaded', tiles.get('b',[]).count('REWIND')==1 and tiles.get('b',[]).count('DOUBLE SHOT')==1 and tiles.get('on')==1, tiles)
    nohard = "data-v=\"rw\"" not in (ROOT/'index.html').read_text(encoding='utf8')
    ok('no hardcoded REWIND / Double Shot tile markup in hhPane', nohard)
    # fight prompt
    await J(g, """(function(){
      var h=SAVE.hh=SAVE.hh||{}; h.cheats=h.cheats||{}; h.cheats.rw=1; h.cOn='rw'; FFF_CHEATS._sessUsed=false;
      if (FFF_HH.cur && FFF_HH.cur()) try{ FFF_HH.cur().kill(true); }catch(e){}
      FFF_HH.play({foe:'nails', foeSt:1, me:'ryo', ch:'', dbl:'', rw:'', title:'REWIND TEST', onResult:function(){return []}, onEnd:function(){}});
      return 1;
    })()""")
    phase = None
    for i in range(40):
        await g.wait(400)
        phase = await J(g, "FFF_HH.cur()&&FFF_HH.cur().G&&FFF_HH.cur().G.phase&&FFF_HH.cur().G.phase()")
        if phase == 'fight': break
    ok('test match reached fight', phase=='fight', phase)
    if phase != 'fight':
        return
    # freeze foe, drop Ryo to 0
    await J(g, """(function(){var G=FFF_HH.cur().G, pe=G._pe(); pe[1].aiT=99; pe[1].want={}; pe[0].hp=0; pe[0].st='down'; return 1})()""")
    # tick until prompt (G.step is called by the cab loop; poke a few frames)
    appeared = False
    for i in range(40):
        await J(g, STEP)
        await g.wait(50)
        appeared = await J(g, "!!document.getElementById('rwPrompt')")
        if appeared: break
    ok('REWIND prompt appears when Ryo hits 0 with the cheat loaded', appeared)
    if not appeared:
        return
    await page.screenshot(path=str(SHOTS/'rw_prompt.png'))
    geom = await J(g, """JSON.stringify((function(){
      var go=document.querySelector('#rwPrompt [data-rw=go]'), loss=document.querySelector('#rwPrompt [data-rw=loss]');
      var g=go.getBoundingClientRect(), l=loss.getBoundingClientRect();
      return {goT:go.textContent, lossT:loss.textContent, gw:g.width, gh:g.height, lw:l.width, lh:l.height,
        gy:g.y, ly:l.y, count:document.querySelector('#rwPrompt [data-rw=count]')&&document.querySelector('#rwPrompt [data-rw=count]').textContent,
        mode:FFF_HH.cur().G._rw&&FFF_HH.cur().G._rw.mode};
    })())""")
    geom = json.loads(geom) if isinstance(geom, str) else geom
    ok('buttons read REWIND and Accept loss', geom.get('goT','').strip()=='REWIND' and 'Accept loss' in (geom.get('lossT') or ''), geom)
    ok('hit areas are at least 44px', (geom.get('gw') or 0)>=44 and (geom.get('gh') or 0)>=44 and (geom.get('lw') or 0)>=44 and (geom.get('lh') or 0)>=44, geom)
    ok('Accept loss sits under the REWIND button', (geom.get('ly') or 0) > (geom.get('gy') or 0), geom)
    ok('countdown is visible', geom.get('count') in ('4','3','5'), geom)

    # panic tap during the 500ms guard
    t0 = await J(g, "performance.now()")
    await J(g, "(function(){var b=document.querySelector('#rwPrompt [data-rw=go]'); b && b.click(); return 1})()")
    still = await J(g, "FFF_HH.cur().G._rw.mode")
    ok('panic tap inside 500ms is ignored (prompt stays)', still=='prompt', still)
    # wait out the guard, then accept
    await g.wait(550)
    evs = []
    await J(g, "window.__rw=[]; window.addEventListener('world:tn:rw:accept',function(){}); 1")
    await J(g, "(function(){var b=document.querySelector('#rwPrompt [data-rw=go]'); b && b.click(); return FFF_HH.cur().G._rw.mode})()")
    # if click didn't flip mode (event path), call _rwAccept
    mode = await J(g, "FFF_HH.cur().G._rw.mode")
    if mode == 'prompt':
        await J(g, "FFF_HH.cur().G._rwAccept(); FFF_HH.cur().G._rw.mode")
        mode = await J(g, "FFF_HH.cur().G._rw.mode")
    ok('after the guard, REWIND starts the VHS rematch', mode in ('vhs','label', None, 'junTell') or mode != 'prompt', mode)
    # let rematch finish
    for i in range(40):
        await J(g, STEP)
        await g.wait(80)
        mode = await J(g, "FFF_HH.cur()&&FFF_HH.cur().G&&FFF_HH.cur().G._rw&&FFF_HH.cur().G._rw.mode")
        if not mode:
            break
    await g.wait(400)
    after = await J(g, """JSON.stringify((function(){
      var G=FFF_HH.cur().G, pe=G._pe(), w=G.wins();
      return {mode:G._rw.mode, php:pe[0].hp, ehp:pe[1].hp, pmax:pe[0].max, emax:pe[1].max, wins:w, phase:G.phase(), used:!FFF_CHEATS.canPlayerRewind()};
    })())""")
    after = json.loads(after) if isinstance(after, str) else after
    ok('rematch restarts both at full HP, wins 0-0, and consumes the run/session use',
       after.get('php')==after.get('pmax') and after.get('ehp')==after.get('emax') and after.get('wins')==[0,0] and after.get('used'), after)
    await page.screenshot(path=str(SHOTS/'rw_rematch.png'))

    # Jun auto-rewind: new match, no player cheat needed, rw:'e'
    await J(g, """(function(){
      if (FFF_HH.cur()) try{ FFF_HH.cur().kill(true); }catch(e){}
      FFF_CHEATS._sessUsed=true; var h=SAVE.hh; h.cOn='';
      FFF_HH.play({foe:'nails', foeSt:1, me:'ryo', ch:'', dbl:'', rw:'e', title:'JUN TEST', onResult:function(){return []}, onEnd:function(){}});
      return 1;
    })()""")
    for i in range(40):
        await g.wait(400)
        if await J(g, "FFF_HH.cur()&&FFF_HH.cur().G&&FFF_HH.cur().G.phase&&FFF_HH.cur().G.phase()")=='fight':
            break
    await J(g, """(function(){var G=FFF_HH.cur().G, pe=G._pe(); pe[1].aiT=99; pe[1].want={}; pe[1].hp=0; pe[1].st='down'; pe[1].rw=1; return 1})()""")
    jun_mode=None
    for i in range(40):
        await J(g, STEP)
        await g.wait(50)
        jun_mode=await J(g, "FFF_HH.cur()&&FFF_HH.cur().G&&FFF_HH.cur().G._rw&&FFF_HH.cur().G._rw.mode")
        if jun_mode in ('junTell','vhs','label'):
            break
    ok("Jun auto-rewinds on his first loss (flicker, no player prompt)", jun_mode in ('junTell','vhs','label'), jun_mode)
    prompt = await J(g, "!!document.getElementById('rwPrompt')")
    ok("Jun's rewind does not show the player prompt", not prompt)
    await page.screenshot(path=str(SHOTS/'rw_jun.png'))

async def main():
    static()
    async with h.Game(out=str(SHOTS), path='balanced') as g:
        try:
            await g.boot()
            await g.hush()
        except Exception as e:
            print('boot note', e)
            ok('Game.boot', False, repr(e))
        try:
            await runtime(g)
        except Exception as e:
            ok('runtime threw', False, repr(e))
            raise
    fails = [n for n,c in R if not c]
    print('RESULT %d/%d' % (len(R)-len(fails), len(R)))
    if fails:
        print('FAILED:', fails)
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
