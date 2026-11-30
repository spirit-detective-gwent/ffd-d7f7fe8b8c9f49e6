#!/workspace/pwenv/bin/python3
"""v6568-saeki: Hall Monitor Saeki mini-boss HP + Write-Up (Erik t679u/t680u).
usage: test_saeki.py [shots_dir]   (FFD_INDEX=... for another index.html)

A. static: hall_mon stays 20 HP; deck swaps one Shove for Write-Up; hall_mong (hp 9, no Write-Up) is untouched
B. fight(): the Art & Music hallb 3-foe story fight uses hall_mon at 20, not hall_mong / GROUP3_HP 6;
   a plain 3-bully pack still gets GROUP3_HP; Write-Up plays, logs, and cuts the next hit by 2; the AI plays it
C. UI: battle HUD shows 20 / 20; codex Cards: line lists Write-Up; before/after shots in the review folder
"""
import asyncio, json, os, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / 'tools' / 'rcfix')); import h
INDEX = h.INDEX
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/workspace/fff-testenv/out/v6568/review_saeki')
OUT.mkdir(parents=True, exist_ok=True)
R = []
def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:500]), flush=True)

def cd_of(text):
    ln = [l for l in text.split('\n') if l.startswith('window.CARD_DATA=')][0]
    return json.JSONDecoder().raw_decode(ln[len('window.CARD_DATA='):])[0]

def static():
    src = INDEX.read_text(encoding='utf-8')
    CD = cd_of(src)
    CH, CA = CD['chars'], {c['id']: c for c in CD['cards']}
    hm, hg = CH['hall_mon'], CH['hall_mong']
    chk('A hall_mon HP is 20 (mini-boss, not 26)', hm['hp'] == 20, hm.get('hp'))
    chk('A hall_mon name is Hall Monitor Saeki', hm['name'] == 'Hall Monitor Saeki')
    want = {'b_shove': 2, 'b_punch': 3, 'b_block': 2, 'b_snack': 1, 'h_write': 1}
    chk('A hall_mon deck swaps one Shove for Write-Up', hm['deck'] == want, hm['deck'])
    chk('A Write-Up card exists (t=taunt, v=2)', CA.get('h_write', {}).get('t') == 'taunt' and CA['h_write'].get('v') == 2 and CA['h_write'].get('n') == 'Write-Up', CA.get('h_write'))
    chk('A hall_mong stays the weak twin: HP 9, no Write-Up, 2 Shove / 2 Punch / 2 Block',
        hg['hp'] == 9 and hg['name'] == 'Hall Monitor Saeki' and hg['deck'] == {'b_shove': 2, 'b_punch': 2, 'b_block': 2} and 'h_write' not in hg['deck'],
        hg['deck'])
    chk('A hallb fight() call marks mini + keepLead', "artev: 'hallb', mini: 'hall_mon', keepLead: 1" in src)
    chk('A fight() keeps the hallb / mini lead (no g-twin)', "ctx.keepLead || ctx.mini || ctx.artev === 'hallb'" in src)
    chk('A GROUP3_HP override is skipped for hallb / mini leads',
        "n === 3 && !ctx.mini && !ctx.keepLead && ctx.artev !== 'hallb' ? GROUP3_HP : 0" in src)
    chk('A GROUP3_HP is still 6 for plain 3-foe packs', 'var GROUP3_HP = 6' in src)

ENG = r"""(function(){
  var E=ENGINE, out={};
  function setup(foes, hp){ var b=foes.length>1?E.newGroup('ryo',foes,hp||0):E.newBattle('ryo',foes[0],0); b.turn=1; var p=b.s[0]; p.hp=p.max=999; p.guard=0; (b.grp||[b.s[1]]).forEach(function(x){x.guard=0}); return b; }
  function give(side,id){ var all=side.deck.concat(side.hand); var c=all.filter(function(x){return x.id===id})[0]; if(!c){ c=Object.assign({v:0,hits:1}, E.cards()[id]); c.u=900000+(give._n=(give._n||0)+1);} side.deck=all.filter(function(x){return x!==c}); side.hand=[c]; return c; }
  // Write-Up: logs, stacks tauntN=2, cuts the next jab by 2, once
  (function(){ var b=setup(['hall_mon']); var s=b.s[1]; var c=give(s,'h_write'); var fx=E.applyMove(b,1,{u:c.u});
    var o={log1:fx.log.join(' | '), tauntN:b.s[0].tauntN, ch:s.ch, deckHas: (s.deck.concat(s.hand).some(function(){return false}), true)};
    var proto=E.newSide('hall_mon'), protog=E.newSide('hall_mong');
    o.hasWrite = proto.deck.concat(proto.hand).some(function(x){return x.id==='h_write';});
    o.noWriteG = !protog.deck.concat(protog.hand).some(function(x){return x.id==='h_write';});
    var p=b.s[0]; var j=E.newSide('ryo'); var jab=j.deck.concat(j.hand).filter(function(x){return x.id==='r_jab'})[0];
    p.hand=[jab]; b.turn=0; var h0=s.hp; var fx2=E.applyMove(b,0,{u:jab.u}); o.dealt1=h0-s.hp; o.log2=fx2.log.join(' | '); o.jabV=jab.v;
    var jab2=Object.assign({},jab,{u:jab.u+1}); p.hand=[jab2]; b.turn=0; var h1=s.hp; var fx3=E.applyMove(b,0,{u:jab2.u}); o.dealt2=h1-s.hp; o.log3=fx3.log.join(' | ');
    out.write=o;
  })();
  // AI: with Write-Up + a Block in hand, aiMove (skill 1) picks Write-Up
  (function(){ var b=setup(['hall_mon']); var s=b.s[1];
    var w=give(s,'h_write');
    var blk=Object.assign({v:0,hits:1}, E.cards().b_block); blk.u=910001; s.hand=[w, blk];
    var mv=E.aiMove(b,1,1);
    out.ai={picked: mv && (mv.u===w.u), u:mv&&mv.u, wu:w.u, scoreW:E.cardScore(b,1,w), scoreB:E.cardScore(b,1,blk)};
  })();
  out.hmHp = E.chars().hall_mon.hp;
  out.hgHp = E.chars().hall_mong.hp;
  return out;
})()"""

FIGHT = r"""(function(){
  root.FFF_NO_TUT=1; root.FFF_SWIRL_MS=0; root.FFF_NO_VC=1;
  try { if (typeof commentHide==='function') commentHide(); } catch(e){}
  try { if (typeof lvDefer==='function') lvDefer(); } catch(e2){}
  W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[];
  fight(['hall_mon','drum','paint'], false, { artev:'hallb', mini:'hall_mon', keepLead:1, _ru:1 });
  return 1;
})()"""

PLAIN3 = r"""(function(){
  root.FFF_NO_TUT=1; root.FFF_SWIRL_MS=0; root.FFF_NO_VC=1;
  fight(['bully1','bully2','bully3'], false, { _ru:1 });
  return 1;
})()"""

READ = r"""(function(){
  return {
    foe: ST && ST.foe,
    foes: ST && ST.story && ST.story.foes,
    hpOpt: ST && ST.story && ST.story.hp,
    mini: ST && ST.story && ST.story.mini,
    grp: (ST && ST.b && ST.b.grp || []).map(function(s){ return {ch:s.ch,hp:s.hp,max:s.max}; }),
    hud: [].slice.call(document.querySelectorAll('.hpn')).map(function(e){ return e.textContent; }),
    inGame: !!(ST && ST.inGame)
  };
})()"""

async def wait_fight(g, n=16):
    info = None
    for i in range(n):
        info = await g.ev(READ)
        if isinstance(info, dict) and info.get('grp'):
            return info
        btn = await g.pg.evaluate("""()=>{var b=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&/^(Skip|Next|OK|Fight|Go)/.test((e.textContent||'').trim())); if(!b)return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2];}""")
        if btn:
            await g.pg.touchscreen.tap(*btn)
        await g.wait(350)
    return info

async def ch1_boot(g):
    await g.pg.touchscreen.tap(195, 420)
    await g.pg.evaluate("WORLD_API.enter(true)"); await g.wait(1800); await g.skipall()
    await g.ev("root.FFF_NO_TUT=1; root.FFF_SWIRL_MS=0; root.FFF_NO_VC=1;")
    await g.hush()

async def engine(g):
    out = await g.ev(ENG)
    chk('B engine returned', isinstance(out, dict) and 'write' in out, out)
    if not isinstance(out, dict) or 'write' not in out:
        return
    w = out['write']; ai = out.get('ai') or {}
    chk('B hall_mon fight HP in ENGINE.chars is 20', out.get('hmHp') == 20, out.get('hmHp'))
    chk('B hall_mong HP in ENGINE.chars is still 9', out.get('hgHp') == 9, out.get('hgHp'))
    chk('B hall_mon draws Write-Up; hall_mong does not', w.get('hasWrite') and w.get('noWriteG'), w)
    chk('B Write-Up log says "Write-Up: next hit −2"', 'Write-Up' in (w.get('log1') or '') and ('next hit' in (w.get('log1') or '')), w.get('log1'))
    chk('B Write-Up sets tauntN=2 on Ryo', w.get('tauntN') == 2, w)
    # r_jab is typically v=3, cut to 1
    chk('B the next jab is cut by 2 (once)', w.get('dealt1') == (w.get('jabV') or 0) - 2 and w.get('dealt2') == w.get('jabV'), w)
    chk('B the cut log names Write-Up', 'Write-Up' in (w.get('log2') or '') and 'hit' in (w.get('log2') or ''), w.get('log2'))
    chk('B AI (skill 1) plays Write-Up over Block', ai.get('picked') is True, ai)
    chk('B cardScore(Write-Up) > 0 and >= cardScore(Block) or close enough that it is picked', (ai.get('scoreW') or 0) > 0, ai)

async def fight_hud(g):
    await g.ev(FIGHT)
    info = await wait_fight(g)
    chk('C hallb fight started', isinstance(info, dict) and info.get('inGame'), info)
    foes = (info or {}).get('foes') or []
    grp = (info or {}).get('grp') or []
    chk('C hallb foes are hall_mon + drumg + paintg (lead is NOT hall_mong)',
        foes == ['hall_mon', 'drumg', 'paintg'] or (grp and grp[0].get('ch') == 'hall_mon' and [x.get('ch') for x in grp] == ['hall_mon','drumg','paintg']),
        info)
    chk('C no GROUP3_HP override (hpOpt is 0 or null)', not (info or {}).get('hpOpt'), info)
    chk('C ctx.mini is hall_mon', (info or {}).get('mini') == 'hall_mon', info)
    lead = grp[0] if grp else {}
    chk('C Saeki displayed HP is 20 / 20', lead.get('ch') == 'hall_mon' and lead.get('hp') == 20 and lead.get('max') == 20, lead)
    hud = (info or {}).get('hud') or []
    chk('C battle HUD text includes 20 / 20', any('20 / 20' in (t or '') or t.strip() == '20 / 20' for t in hud), hud)
    # adds keep their group-card HP (8), not GROUP3 6 and not solo 16/18
    adds = [x for x in grp[1:]]
    if adds:
        chk('C pack adds use their g-card HP (8), not GROUP3 6', all(x.get('max') == 8 and x.get('hp') == 8 for x in adds), adds)
    await g.shot('after_saeki_hud', hush=False)
    # copy as the review after name too if shot used a different helper path
    return info

async def plain_pack(g):
    # leave the previous match if any
    await g.ev("(function(){try{if(ST&&ST.b)ST.b.over=1; if(typeof show==='function') show('world'); ST.inGame=false; ST.inWorld=true; W.fightT=0;}catch(e){} return 1})()")
    await g.wait(400)
    await g.ev(PLAIN3)
    info = await wait_fight(g)
    grp = (info or {}).get('grp') or []
    foes = (info or {}).get('foes') or []
    chk('C a plain 3-bully pack still maps to g-twins', all(str(x).endswith('g') for x in (foes or [s.get('ch') for s in grp])), info)
    chk('C a plain 3-bully pack still uses GROUP3_HP 6', (info or {}).get('hpOpt') == 6 and grp and all(s.get('max') == 6 for s in grp), info)

async def codex(g):
    await g.ev("(function(){SAVE.cx=SAVE.cx||{};SAVE.cx['hall_mon']=2;return 1})()")
    await g.hush()
    await g.ev("W.cxCat='foes';W.cxDrill=1;W.cxKeep=1;W.cxSel='hall_mon';W.cxs='enc';pause('codex');1")
    await g.wait(1000)
    await g.pg.evaluate("()=>{var b=document.querySelector('.cxlist button.on');if(b)b.scrollIntoView({block:'center'})}")
    await g.wait(300)
    info = await g.pg.evaluate("()=>{var a=document.querySelector('.cxart')||document.querySelector('.cxinfo'),b=document.querySelector('.cxlist button.on');return a?{n:b&&b.innerText,t:a.innerText.replace(/\\n+/g,' | ')}:null}")
    text = (info or {}).get('t') or ''
    chk('C codex hall_mon entry lists Cards: and Write-Up',
        'Write-Up' in text and 'Cards:' in text, info)
    chk('C codex hall_mon mentions 20 HP', '20' in text and 'HP' in text, text[:400])
    if info: print('   codex hall_mon ->', (info.get('n') or '')[:80], '/', text[:240], flush=True)
    await g.shot('codex_saeki', hush=False)
    await g.hush(); await g.ev("(function(){try{phClose()}catch(e){}return 1})()")

async def main():
    static()
    async with h.Game(path='balanced', out=str(OUT)) as g:
        await ch1_boot(g)
        await engine(g)
        await fight_hud(g)
        await plain_pack(g)
        chk('C no page errors (battle)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    async with h.Game(path='balanced', out=str(OUT)) as g:
        await ch1_boot(g)
        await codex(g)
        chk('C no page errors (codex)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    n = sum(R); print('\n%d/%d PASS' % (n, len(R))); sys.exit(0 if n == len(R) else 1)

asyncio.run(main())
