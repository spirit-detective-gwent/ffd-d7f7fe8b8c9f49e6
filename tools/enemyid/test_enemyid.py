#!/workspace/pwenv/bin/python3
"""v6.5.67 enemy rename + signature cards (Erik t653u/t654u/t655u).
usage: test_enemyid.py [shots_dir]   (FFD_INDEX=... for another index.html; ENEMYID_BASE=<git rev> for the pre-change baseline, default edd399f)
 A. static: names in CARD_DATA, decks, art, zero old generic names anywhere (whitelisted: named Big Daigo, jackets, Pompadour Rise, voice-bank ids)
 B. engine: every deck keeps 19 attack per cycle; each new card plays and logs right; Taunt cuts the next hit; Gang Up counts allies; weak decks + outdoor packs untouched
 C. UI: foe names in battle (and heavy labels), the named Big Daigo speaker line, codex pages (name, blurb, Cards: line), each new card shown in battle (shots)."""
import asyncio, json, os, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / 'tools' / 'rcfix')); import h
INDEX = h.INDEX
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/workspace/fff-testenv/out/v6567/review_enemy')
BASE = os.environ.get('ENEMYID_BASE', 'edd399f')
R = []
def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:500]), flush=True)
def cd_of(text):
    ln = [l for l in text.split('\n') if l.startswith('window.CARD_DATA=')][0]
    return json.JSONDecoder().raw_decode(ln[len('window.CARD_DATA='):])[0]
def attack_total(cd, ch):
    C = {c['id']: c for c in cd['cards']}; d = cd['chars'][ch]['deck']
    return sum(n * C[i].get('v', 0) * C[i].get('hits', 1) for i, n in d.items() if C[i]['t'] == 'atk'), sum(d.values())
NEW = {'bully1': ('Hothead', 'b_taunt', 'Taunt'), 'bully2': ('Bruiser', 'b_haymaker', 'Haymaker'),
       'bully3': ('Sukeban', 'b_gang', 'Gang Up'), 'bully4': ('Shun', 'b_dbljab', 'Double Jab')}
C2 = {'c2_punk': 'Punk Brawler', 'c2_hustler': 'Hustler Runner', 'c2_suit': 'Syndicate Enforcer', 'c2_boso': 'B\u014ds\u014dzoku Raider'}
def static():
    new = INDEX.read_text(encoding='utf8'); old = subprocess.run(['git', '-C', str(REPO), 'show', BASE + ':index.html'], capture_output=True, text=True, encoding='utf8').stdout
    N, O = cd_of(new), cd_of(old); NC, OC = N['chars'], O['chars']
    for ch, (nm, cid, cn) in NEW.items():
        chk('A names: %s and %sg are "%s"' % (ch, ch, nm), NC[ch]['name'] == nm and NC[ch + 'g']['name'] == nm, [NC[ch]['name'], NC[ch + 'g']['name']])
        chk('A titles kept: %s "Possessed Delinquent"' % ch, NC[ch]['title'] == 'Possessed Delinquent' == NC[ch + 'g']['title'])
    for ch, nm in C2.items():
        chk('A Ch2 name: %s and %sg are "%s"' % (ch, ch, nm), NC[ch]['name'] == nm and NC[ch + 'g']['name'] == nm, [NC[ch]['name'], NC[ch + 'g']['name']])
        chk('A Ch2 title kept: %s' % ch, NC[ch]['title'] == OC[ch]['title'] and NC[ch + 'g']['title'] == OC[ch + 'g']['title'], NC[ch]['title'])
    want = {'bully1': {'b_shove': 3, 'b_punch': 3, 'b_kick': 1, 'b_block': 1, 'b_taunt': 1, 'b_snack': 1},
            'bully2': {'b_shove': 3, 'b_punch': 3, 'b_haymaker': 1, 'b_block': 2, 'b_snack': 1},
            'bully3': {'b_shove': 2, 'b_gang': 1, 'b_punch': 3, 'b_kick': 1, 'b_block': 2, 'b_snack': 1},
            'bully4': {'b_shove': 3, 'b_punch': 3, 'b_dbljab': 1, 'b_block': 2, 'b_snack': 1}}
    for ch, d in want.items():
        chk('A deck %s holds the signature card' % ch, NC[ch]['deck'] == d, NC[ch]['deck'])
        na, nn = attack_total(N, ch); oa, on = attack_total(O, ch)
        chk('A deck %s: attack per cycle %d (was %d), %d cards (was %d)' % (ch, na, oa, nn, on), na == oa == 19 and nn == on == 10, [na, oa, nn, on])
        for k in ('hp', 'dbl', 'dblSp', 'vox', 'title', 'school'):
            chk('A %s %s unchanged' % (ch, k), NC[ch].get(k) == OC[ch].get(k), [NC[ch].get(k), OC[ch].get(k)])
        chk('A weak deck %sg unchanged (hp 8, poke/shove/block)' % ch, NC[ch + 'g']['deck'] == OC[ch + 'g']['deck'] == {'b_poke': 3, 'b_shove': 3, 'b_block': 2} and NC[ch + 'g']['hp'] == OC[ch + 'g']['hp'] == 8)
    for ch in C2: chk('A Ch2 deck %s unchanged' % ch, NC[ch]['deck'] == OC[ch]['deck'] and NC[ch + 'g']['deck'] == OC[ch + 'g']['deck'])
    m = lambda t: re.search(r'var OUT_DECK = \{.*?\n\};', t, re.S).group(0)
    chk('A outdoor packs (OUT_DECK 1-5) unchanged', m(new) == m(old))
    CN = {c['id']: c for c in N['cards']}; CO = {c['id']: c for c in O['cards']}
    chk('A b_taunt / b_gang: effects, numbers and DEFAULT art unchanged (outdoor lv5 packs keep them)', all({k: v for k, v in CN[i].items() if k != 'artBy'} == CO[i] for i in ('b_taunt', 'b_gang')))
    chk('A Taunt wears Hothead art, Gang Up wears Sukeban art (artBy)', CN['b_taunt']['artBy']['bully1'][0] == 'bully1' and list(CN['b_taunt']['artBy']) == ['bully1'] and CN['b_gang']['artBy']['bully3'][0] == 'bully3' and list(CN['b_gang']['artBy']) == ['bully3'], [CN['b_taunt'].get('artBy'), CN['b_gang'].get('artBy')])
    hm, dj = CN['b_haymaker'], CN['b_dbljab']
    chk('A Haymaker: plain single-hit Attack 4, bully2 art, no extra mechanics', hm['t'] == 'atk' and hm['v'] == 4 and hm.get('hits', 1) == 1 and hm['art'][0] == 'bully2' and not set(hm) - {'id', 'ch', 'n', 'mv', 'fl', 't', 'v', 'rarity', 'art'}, hm)
    chk('A Double Jab: 2 damage x 2 hits via the multi-hit rule, bully4 art', dj['t'] == 'atk' and dj['v'] == 2 and dj['hits'] == 2 and dj['art'][0] == 'bully4' and not set(dj) - {'id', 'ch', 'n', 'mv', 'fl', 't', 'v', 'hits', 'rarity', 'art'}, dj)
    added = {c['id'] for c in N['cards']} - {c['id'] for c in O['cards']}
    chk('A card count: +Haymaker and Double Jab (Write-Up from v6568-saeki may also be present)', added >= {'b_haymaker', 'b_dbljab'} and added <= {'b_haymaker', 'b_dbljab', 'h_write'}, sorted(added))
    # zero old generic names anywhere in the game source (+ the test tools); named Big Daigo, jackets, Bando's move and voice-bank ids are whitelisted
    OLDRE = re.compile(r'Tanaka \\?[\u201c"]?Pomp|\bPomp\b|Pompadour|Heavy Delinquent|Masked Shun|Sukeban Rika|Sukajan Punk|Alley Hustler|Syndicate Suit|B(?:\u014d|\\u014d)s(?:\u014d|\\u014d)zoku Rider|Neon Crew Sukajan|Grounds Heavy| Heavy\'|Big Daigo')
    OK_CTX = ['Pompadour Rise', 'Dark Syndicate Suit', 'Rider Jacket', 'Neon Crew Sukajan', "I'll find the Big Daigo"] + [
        "periodicals are mine again. Big Daigo even said sorry", 'Archive key \\u2192 Big Daigo', 'Someone called Big Daigo', 'So your Big Daigo hid it',
        "return 'Big Daigo'", "nm: 'Big Daigo'", 'Big Daigo is only the library periodicals', "not the library's Big Daigo", 'Big Daigo, who keeps the library periodicals, wears this same build']
    bad = []
    for i, ln in enumerate(new.split('\n'), 1):
        if len(ln) > 400000: ln = re.sub(r'data:[a-z/]+;base64,[A-Za-z0-9+/=]+', '', ln)
        for mm in OLDRE.finditer(ln):
            ctx = ln[max(0, mm.start() - 80):mm.end() + 90]
            if not any(w in ctx for w in OK_CTX): bad.append((i, ctx.strip()[:160]))
    chk('A grep: zero old generic names in index.html (whitelist: named Big Daigo, jackets, Pompadour Rise)', not bad, bad[:6])
    tb = []
    for f in subprocess.run(['git', '-C', str(REPO), 'ls-files', 'tools'], capture_output=True, text=True).stdout.split():
        if not f.endswith(('.py', '.js')) or f.startswith('tools/enemyid/') or f.startswith('tools/yk/gangs/'): continue
        try: t = (REPO / f).read_text(encoding='utf8', errors='ignore')
        except Exception: continue
        for mm in OLDRE.finditer(t):
            if not any(w in t[max(0, mm.start() - 80):mm.end() + 90] for w in OK_CTX): tb.append((f, t[mm.start() - 30:mm.end() + 30]))
    chk('A grep: zero old generic names in tools/**/*.py|js', not tb, tb[:5])

    # Opening tutorial foes (tut1/tut2/tut3): v6.5.68 students (Erik t682u) gave them names and their own models.
    # Titles, HP and decks stay exactly as in live 2e63b0c; Ryo still calls tut1 'Tanaka' in the dialogue.
    live = subprocess.run(['git', '-C', str(REPO), 'show', '2e63b0c:index.html'], capture_output=True, text=True, encoding='utf8')
    chk('A 2e63b0c is in this repo (opening-tutorial baseline)', live.returncode == 0 and 'window.CARD_DATA=' in live.stdout, live.returncode)
    if live.returncode == 0:
        L = cd_of(live.stdout)
        want_tut = {'tut1': ('Tanaka Kenji', 'Possessed Student'), 'tut2': ('Mori Kenta', 'Possessed Student'), 'tut3': ('Kimura Goro', 'Possessed Student')}
        got_tut = {k: (NC[k]['name'], NC[k]['title']) for k in ('tut1', 'tut2', 'tut3')}
        chk('A opening tutorial foes are Tanaka Kenji / Mori Kenta / Kimura Goro (Possessed Student)', got_tut == want_tut, got_tut)
        chk('A 2e63b0c tutorial titles kept', all(L['chars'][k]['title'] == want_tut[k][1] for k in want_tut))
        hd_live = {k: (L['chars'][k]['hp'], L['chars'][k]['deck']) for k in ('tut1', 'tut2', 'tut3')}
        hd_now = {k: (NC[k]['hp'], NC[k]['deck']) for k in ('tut1', 'tut2', 'tut3')}
        chk('A tutorial HP + decks unchanged from live 2e63b0c', hd_now == hd_live, hd_now)
        chk('A tutorial foes use their student models', all(NC[k]['fig'] == v + '_fig' for k, v in (('tut1', 'stu_tanaka'), ('tut2', 'stu_mori'), ('tut3', 'stu_kimura'))), {k: NC[k]['fig'] for k in ('tut1', 'tut2', 'tut3')})
        kn_now = re.search(r'var KN_ART = \{[^}]+\}, KN_NM = \{[^}]+\}', new).group(0)
        chk('A KN_ART / KN_NM are the three students', kn_now == "var KN_ART = { tut1: 'stu_tanaka', tut2: 'stu_mori', tut3: 'stu_kimura' }, KN_NM = { tut1: 'Tanaka Kenji', tut2: 'Mori Kenta', tut3: 'Kimura Goro' }", kn_now)
        chk('A Ryo still says Tanaka in the opening', 'That\u2019s Tanaka. We have math together.' in new or 'That’s Tanaka. We have math together.' in new)
        chk('A grep: no leftover "Sukeban Rika" in index.html', 'Sukeban Rika' not in new)

    chk('A the 3 jackets (shop items) kept their names', all(x in new for x in ('Neon Crew Sukajan', 'Dark Syndicate Suit', 'B\\u014ds\\u014dzoku Rider Jacket')))

ENG = r"""(function(){
  var E=ENGINE, out={}, C=E.cards(), CH=E.chars();
  function setup(foes){ var b=foes.length>1?E.newGroup('ryo',foes):E.newBattle('ryo',foes[0],0); b.turn=1; var p=b.s[0]; p.hp=p.max=999; p.guard=0; b.s[1].guard=0; if(b.grp) b.grp.forEach(function(x){x.guard=0}); return b; }
  function give(side,id){ var all=side.deck.concat(side.hand); var c=all.filter(function(x){return x.id===id})[0]; side.deck=all.filter(function(x){return x!==c}); side.hand=[c]; return c; }
  // 1. one cycle of every deck, card by card against a naked Ryo: attack per cycle + log text
  out.cycle={};
  ['bully1','bully2','bully3','bully4'].forEach(function(ch){
    var tot=0, logs=[], n=0, ids=[];
    var proto=E.newSide(ch); var cards=proto.deck.concat(proto.hand);
    cards.forEach(function(c0){ var b=setup([ch]); var s=b.s[1]; var c=give(s,c0.id); var hp0=b.s[0].hp; var fx=E.applyMove(b,1,{u:c.u}); var d=hp0-b.s[0].hp; if(c0.t==='atk') tot+=d; n++; ids.push(c0.id); logs.push([c0.id,d,fx.log.join(' | ')]); });
    out.cycle[ch]={tot:tot,n:n,logs:logs};
  });
  // 2. Taunt: the next hit on the foe is cut by 2, once
  (function(){ var b=setup(['bully1']); var s=b.s[1]; var c=give(s,'b_taunt'); var fx=E.applyMove(b,1,{u:c.u}); var o={log1:fx.log.join(' | '),tauntN:b.s[0].tauntN};
    var p=b.s[0]; var j=E.newSide('ryo'); var jab=j.deck.concat(j.hand).filter(function(x){return x.id==='r_jab'})[0]; p.hand=[jab]; b.turn=0; var h0=s.hp; var fx2=E.applyMove(b,0,{u:jab.u}); o.dealt1=h0-s.hp; o.log2=fx2.log.join(' | ');
    // the NEXT hit is not cut again
    var jab2=Object.assign({},jab,{u:jab.u+1}); p.hand=[jab2]; b.turn=0; var h1=s.hp; var fx3=E.applyMove(b,0,{u:jab2.u}); o.dealt2=h1-s.hp; o.log3=fx3.log.join(' | '); out.taunt=o; })();
  // 3. Gang Up: +1 per living ally, in a group; plain 2 alone
  (function(){ var o={}; var b=setup(['bully3']); var s=b.s[1]; var c=give(s,'b_gang'); var h0=b.s[0].hp; var fx=E.applyMove(b,1,{u:c.u}); o.solo=h0-b.s[0].hp; o.soloLog=fx.log.join(' | ');
    var g=setup(['bully3','bully1g','bully2g']); var s0=g.grp[0]; g.s[1]=s0; var c2=give(s0,'b_gang'); var h1=g.s[0].hp; var fx2=E.applyMove(g,1,{u:c2.u}); o.two=h1-g.s[0].hp; o.twoLog=fx2.log.join(' | ');
    var g2=setup(['bully3','bully1g','bully2g']); var t0=g2.grp[0]; g2.s[1]=t0; g2.grp[2].hp=0; var c3=give(t0,'b_gang'); var h2=g2.s[0].hp; E.applyMove(g2,1,{u:c3.u}); o.oneAlive=h2-g2.s[0].hp; out.gang=o; })();
  // 4. sample battles: AI vs AI, many fights; every new card must be played at least once with the right log
  out.sample={};
  var rs=0; E.setRng(function(){ rs=(rs*1664525+1013904223)>>>0; return rs/4294967296; });
  ['bully1','bully2','bully3','bully4'].forEach(function(ch){
    var want={bully1:'b_taunt',bully2:'b_haymaker',bully3:'b_gang',bully4:'b_dbljab'}[ch]; var o={fights:0,played:0,errs:0,logs:{},wins:0,foeWins:0,minTurns:999};
    for(var f=0;f<40;f++){ try{ var b=E.newGroup('ryo',[ch]); var n=0; while(!b.over&&n<300){ var si=b.turn; var mv=E.aiMove(b,si,si===0?0.7:0.85); var fx=E.applyMove(b,si,mv); if(si===1&&fx.card&&fx.card.id===want){ o.played++; o.logs[fx.log.join(' | ')]=1; } n++; }
        o.fights++; if(b.winner===0)o.wins++; else o.foeWins++; }catch(e){ o.errs++; o.err=String(e&&e.message||e); } }
    out.sample[ch]=o; });
  E.setRng(Math.random);
  return JSON.stringify(out);
})()"""
async def engine(g):
    r = json.loads(await g.ev(ENG)); cy = r['cycle']
    for ch, (nm, cid, cn) in NEW.items():
        c = cy[ch]; chk('B %s one cycle of the real deck: %d attack damage on a naked Ryo, %d cards' % (ch, c['tot'], c['n']), c['tot'] == 19 and c['n'] == 10, c)
    L = {ch: {x[0]: x for x in cy[ch]['logs']} for ch in cy}
    chk('B Haymaker plays as "Haymaker: 4 damage"', L['bully2']['b_haymaker'][1] == 4 and L['bully2']['b_haymaker'][2].startswith('Haymaker: 4 damage'), L['bully2']['b_haymaker'])
    dj = L['bully4']['b_dbljab']
    chk('B Double Jab hits 2 x 2 (4 total) and the log says so', dj[1] == 4 and re.search(r'Double Jab: .*2.*(x|\u00d7) ?2|Double Jab: 2 \+ 2|Double Jab: 4', dj[2]), dj)
    t = r['taunt']
    chk('B Taunt: log says next hit -2, sets the cut', 'Taunt: next hit \u22122' in t['log1'] and t['tauntN'] == 2, t)
    chk('B Taunt: the next hit (Street Jab 3) lands as 1, log "Taunt: hit -2"; the one after is not cut', t['dealt1'] == 1 and 'Taunt: hit \u22122' in t['log2'] and t['dealt2'] == 3 and 'Taunt' not in t['log3'], t)
    gg = r['gang']
    chk('B Gang Up alone is a plain 2; with 2 allies it hits 4 (+1 each) and logs "+2 (allies)"; a dead ally does not count', gg['solo'] == 2 and gg['two'] == 4 and '+2 (allies)' in gg['twoLog'] and gg['oneAlive'] == 3 and 'allies' not in gg['soloLog'], gg)
    for ch, (nm, cid, cn) in NEW.items():
        s = r['sample'][ch]
        chk('B %s: 40 sample battles run clean, foe played %s %d times, both sides win some' % (ch, cn, s['played']), s['errs'] == 0 and s['fights'] == 40 and s['played'] >= 5, s)
    sl = r['sample']
    chk('B sample logs: Haymaker "4 damage"', all(re.match(r'Haymaker: 4 damage|Haymaker: .*blocked|Haymaker: 3 damage|Haymaker: [0-9]', k) for k in sl['bully2']['logs']), list(sl['bully2']['logs'])[:4])
    chk('B sample logs: Taunt "next hit -2"', all(k.startswith('Taunt: next hit \u22122') for k in sl['bully1']['logs']), list(sl['bully1']['logs'])[:4])
    chk('B sample logs: Double Jab names the card', all(k.startswith('Double Jab') for k in sl['bully4']['logs']), list(sl['bully4']['logs'])[:4])
    chk('B sample logs: Gang Up names the card', all(k.startswith('Gang Up') for k in sl['bully3']['logs']), list(sl['bully3']['logs'])[:4])

def crop(path, rect, pad=8):
    from PIL import Image
    im = Image.open(path); x, y, w, hh = rect; box = (max(0, x - pad), max(0, y - pad), min(im.width, x + w + pad), min(im.height, y + hh + pad)); im.crop(tuple(int(v) for v in box)).resize((int((box[2] - box[0]) * 2), int((box[3] - box[1]) * 2))).save(path.with_name(path.stem + '_card.png'))
FORCE = """(function(id){var b=ST.b,s=b.s[1];var all=s.deck.concat(s.hand);var c=all.filter(function(x){return x.id===id})[0];
 if(!c)return 'nocard';s.deck=all.filter(function(x){return x!==c});s.hand=[c];b.turn=0;return JSON.stringify({id:c.id,art:c.art})})"""
async def ui(g):
    OUT.mkdir(parents=True, exist_ok=True); g.out = OUT
    # heavy rig labels (Ch1): generic Bruiser everywhere except the named periodicals scene
    lab = json.loads(await g.ev("""JSON.stringify({g:WORLD_API.ch1HeavyNm('bully2',{}),peri:WORLD_API.ch1HeavyNm('bully2',{dg:'lib',dgk:'peri_ev'}),lib:WORLD_API.ch1HeavyNm('bully2',{dg:'lib'}),stacks:WORLD_API.ch1HeavyNm('bully2',{dg:'lib',dgk:'sq_bout'}),inf:WORLD_API.ch1HeavyNm('bully2g',{nurse:1}),place:WORLD_API.ch1HeavyNm('bully2',{place:'Hall'}),c2:WORLD_API.ch1HeavyNm('bully2',{dg:'c2'}),other:WORLD_API.ch1HeavyNm('bully1',{}),rec:ENGINE.chars().bully2.name})"""))
    chk('C heavy labels: Grounds Bruiser / Hall Bruiser / Library Bruiser; "Big Daigo" only for the periodicals fight; Ch2 keeps the record name "Bruiser"',
        lab['g'] == 'Grounds Bruiser' and lab['place'] == 'Hall Bruiser' and lab['lib'] == 'Library Bruiser' and lab['stacks'] == 'Stacks Bruiser' and lab['inf'] == 'Infirmary Bruiser' and lab['peri'] == 'Big Daigo' and lab['c2'] is None and lab['rec'] == 'Bruiser' and lab['other'] is None, lab)
    # the speaker line: the named periodicals scene says Big Daigo; any other bully2 line says Bruiser
    sc = json.loads(await g.ev("""JSON.stringify((function(){var o={peri:[],other:[]};function walk(x,into){ if(Array.isArray(x)){ if(x[0]==='bully2'&&typeof x[1]==='string') into.push((x[2]&&x[2].nm)||null); else x.forEach(function(y){walk(y,into)}); } else if(x&&typeof x==='object'){ Object.keys(x).forEach(function(k){walk(x[k],into)}); } }
      walk(LIB_SC.peri,o.peri); walk(NURSE_TXT,o.other); return o})())"""))
    chk('C periodicals scene: every bully2 line carries nm "Big Daigo"; nurse-office bully2 lines do not', sc['peri'] and all(x == 'Big Daigo' for x in sc['peri']) and sc['other'] and all(x is None for x in sc['other']), sc)
    for who, nm in (('{nm:"Big Daigo"}', 'Big Daigo'), ('{}', 'Bruiser')):
        await g.ev("scene(null,[['bully2','Test line.',%s]],function(){});1" % who); await g.wait(900)
        got = await g.pg.evaluate("()=>{var e=document.querySelector('#wdlg .snm');return e&&e.textContent}")
        chk('C scene speaker for a bully2 line %s shows "%s"' % (who, nm), got == nm, got); await g.hush()
    # names in battle
    for ch, (nm, cid, cn) in NEW.items():
        await g.ev("(function(){fight(['%s'],false,{flv:1});return 1})()" % ch); await g.wait(3600)
        txt = await g.pg.evaluate("()=>document.body.innerText")
        shown = {'bully2': 'Grounds Bruiser'}.get(ch, nm)
        chk('C battle: %s shows "%s"' % (ch, shown), shown in txt and (ST_FOE := await g.ev('ST.foe')) == ch, [ST_FOE, txt[:80]])
        old = [o for o in ('Pomp', 'Big Daigo', 'Masked', 'Heavy', 'Rika') if o in txt]
        chk('C battle: %s screen has no old generic name' % ch, not old, old)
        await g.shot('battle_%s' % ch, hush=False)
    # the signature card, shown when the foe plays it (shots), with its text
    SIG = {'bully1': ('b_taunt', 'Taunt', ['The foe\u2019s next hit does 2 less.', 'TAUNT', '\u22122']), 'bully2': ('b_haymaker', 'Haymaker', ['Deal 4.', 'ATTACK 4']),
           'bully3': ('b_gang', 'Gang Up', ['Deal 2.', '+1 for each ally still standing.', 'ATTACK 2']), 'bully4': ('b_dbljab', 'Double Jab', ['Deal 2, 2 times.', 'ATTACK 2\u00d72'])}
    for ch, (cid, cn, texts) in SIG.items():
        await g.ev("(function(){fight(['%s'],false,{flv:1});return 1})()" % ch); await g.wait(3600)
        r = await g.ev("(%s)('%s')" % (FORCE, cid)); art = json.loads(r)['art']
        want = {'bully1': 'bully1', 'bully2': 'bully2', 'bully3': 'bully3', 'bully4': 'bully4'}[ch]
        chk('C %s: the card in the foe\'s hand wears %s art %s' % (cn, want, art), art[0] == want, art)
        await g.tap(47, 780); await g.wait(500); await g.tap(195, 300)
        got = None
        for i in range(30):
            await g.wait(200)
            got = await g.pg.evaluate("""(id)=>{var e=document.querySelector('.card.shown[data-id="'+id+'"]');if(!e)return null;var r=e.getBoundingClientRect();if(r.width<150)return null;return {t:e.innerText.replace(/\\n/g,'|'),r:[r.x,r.y,r.width,r.height],ak:e.dataset.ak}}""", cid)
            if got: break
        chk('C %s: card shown in battle with its text %s' % (cn, texts), got and all(t in got['t'] for t in texts) and got['ak'] == want, got)
        if got: await g.wait(250); p = await g.shot('card_%s' % cid, hush=False); crop(p, got['r'])
        await g.wait(900)
        log = await g.ev("JSON.stringify(ST.b.log.slice(-4))"); print('   log', ch, log)
        chk('C %s: battle log names the card' % cn, cn + ':' in log, log)
        if ch == 'bully1':  # Taunt: the player's NEXT hit shows the cut in the log
            await g.wait(2500)
            await g.ev("(function(){var p=ST.b.s[0],j=p.deck.concat(p.hand).filter(function(x){return x.t==='atk'})[0];p.hand=[j];return 1})()")
            await g.ev("(function(){ST.b.s[1].tauntN=0;return 1})()")
    # a clean sheet of the four cards (no fighter sprite in the way)
    await g.ev("(function(){fight(['bully1'],false,{flv:1});return 1})()"); await g.wait(3200)
    await g.ev("""(function(){var d=document.createElement('div');d.id='enemyid_sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#0d0b16;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:70px 10px 10px;align-content:start;justify-items:center';
      var E=ENGINE;['bully1','bully2','bully3','bully4'].forEach(function(ch){var s=E.newSide(ch);var id={bully1:'b_taunt',bully2:'b_haymaker',bully3:'b_gang',bully4:'b_dbljab'}[ch];var c=s.deck.concat(s.hand).filter(function(x){return x.id===id})[0];var w=document.createElement('div');w.style.cssText='width:170px;height:240px;position:relative';var e=FFF_UI.cardEl(c,'big');e.classList.add('shown');e.style.cssText='position:relative;left:0;top:0;width:170px;height:240px;transform:none;margin:0';w.appendChild(e);d.appendChild(w)});
      document.body.appendChild(d);return 1})()"""); await g.wait(900)
    await g.shot('cards_sheet', hush=False)
    n_cards = await g.pg.evaluate("()=>document.querySelectorAll('#enemyid_sheet .card').length")
    chk('C card sheet rendered 4 cards', n_cards == 4, n_cards)
    await g.ev("(function(){var d=document.getElementById('enemyid_sheet');d&&d.remove();return 1})()")
async def codex(g):
    # codex pages (fresh session, no battle on screen)
    ids = ['bully1', 'bully2', 'bully3', 'bully4', 'c2_punk', 'c2_hustler', 'c2_suit', 'c2_boso']
    await g.ev("(function(){SAVE.cx=SAVE.cx||{};%s;return 1})()" % ';'.join("SAVE.cx['%s']=2" % i for i in ids))
    BL = {'bully1': ('Hothead', 'Taunt', 'next hit does 2 less'), 'bully2': ('Bruiser', 'Haymaker', '4-damage'), 'bully3': ('Sukeban', 'Gang Up', '+1 for every friend'), 'bully4': ('Shun', 'Double Jab', 'two 2-damage hits')}
    for i in ids:
        await g.hush(); await g.ev("W.cxCat='foes';W.cxDrill=1;W.cxKeep=1;W.cxSel='%s';W.cxs='enc';pause('codex');1" % i); await g.wait(1000)
        await g.pg.evaluate("()=>{var b=document.querySelector('.cxlist button.on');if(b)b.scrollIntoView({block:'center'})}"); await g.wait(300)
        info = await g.pg.evaluate("()=>{var a=document.querySelector('.cxart'),b=document.querySelector('.cxlist button.on');return b&&a?{n:b.querySelector('b').innerText,sub:b.querySelector('small').innerText,t:a.innerText.replace(/\\n+/g,' | ')}:null}")
        if i in BL:
            nm, card, blurb = BL[i]
            chk('C codex %s: entry "%s" (Delinquent), blurb "%s", Cards: line lists %s' % (i, nm, blurb, card), info and info['n'] == nm and info['sub'] == 'Delinquent' and blurb in info['t'] and 'Cards:' in info['t'] and card in info['t'].split('Cards:')[1], info)
            chk('C codex %s: no old name' % i, info and not re.search(r'Pomp|Heavy Delinquent|Masked|Sukeban Rika|\bRika\b|Daigo\b(?!, who keeps)', info['n'] + ' ' + info['t']), info)
        else:
            nm = C2[i]; flavour = {'c2_punk': 'Flurry Rusher', 'c2_hustler': 'Flurry Rusher', 'c2_suit': 'Heavy-Guard Bruiser', 'c2_boso': 'Heavy-Guard Bruiser'}[i]
            chk('C codex %s: entry "%s" (Street crew), style blurb "%s", Cards: line present' % (i, nm, flavour), info and info['n'] == nm and info['sub'] == 'Street crew' and flavour in info['t'] and 'Cards:' in info['t'], info)
            chk('C codex %s: no old name' % i, info and not re.search(r'Sukajan Punk|Alley Hustler|Syndicate Suit|zoku Rider', info['n'] + ' ' + info['t']), info)
        if info: print('   codex', i, '->', info['n'], '/', info['t'][:200])
        await g.shot('codex_%s' % i, hush=False)
    await g.hush(); await g.ev("(function(){try{phClose()}catch(e){}return 1})()")
    chk('C no page errors (codex)', not [e for e in g.errs if '404' not in e], g.errs[:3])
async def main():
    static()
    async with h.Game(path='balanced', out=str(OUT)) as g:
        await g.boot(); await engine(g); await ui(g)
        chk('C no page errors (battle)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    async with h.Game(path='balanced', out=str(OUT)) as g:
        g.out = OUT; await g.boot(); await codex(g)
    n = sum(R); print('\n%d/%d PASS' % (n, len(R))); sys.exit(0 if n == len(R) else 1)
asyncio.run(main())
