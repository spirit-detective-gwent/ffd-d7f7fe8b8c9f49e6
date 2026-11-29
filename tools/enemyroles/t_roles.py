#!/workspace/pwenv/bin/python3
"""v6568-enemyroles test (Erik t840u; v6568-noguard t902u: Shields start with NO Guard, like Ch2). usage: t_roles.py INDEX PORT [SHOTDIR]
 A. engine: role table, no opening Guard (Ch1 + Ch2 shields, mid-fight joiners), plain Cover Up, AI flavor, HP + decks untouched, sbType off in a first run / G,G,A,A in NG+,
    difficulty sim (Ryo AI vs each foe, roles on vs roles off).
 B. battle UI, first run and NG+: Shields open at Guard 0; the foe AI picks Cover Up over a Shove, then Ryo's Pierce breaks it; in NG+ that opens a Sync Break
    window (shield chip shown), in a first run it does not; attackers show the fist chip in NG+ and Ryo's Pierce opens nothing."""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright
INDEX = Path(sys.argv[1]).resolve(); PORT = int(sys.argv[2]); SHOTS = Path(sys.argv[3]) if len(sys.argv) > 3 else None
if SHOTS: SHOTS.mkdir(parents=True, exist_ok=True)
R = []
def chk(n, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ('' if ok else '  ' + str(info)[:600]), flush=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
srv = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(INDEX.parent))); threading.Thread(target=srv.serve_forever, daemon=True).start()
html = INDEX.read_text(encoding='utf-8').replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"""
SETUP = {'ngp': "S.ngp=1;S.c2les={assist:1,sneak:1,cover:1};", 'first': "S.ngp=0;S.c2les={assist:1,sneak:1,cover:1};"}
ENG = r"""(function(){
  var E=ENGINE,o={},CH=E.chars(),F=['bully1','bully1g','bully2','bully2g','bully3','bully3g','bully4','bully4g'];
  o.roles=F.map(function(c){return E.roleOf(c)}); o.hp=F.map(function(c){return CH[c].hp});
  o.open=F.map(function(c){var b=E.newGroup('ryo',[c]);return b.s[1].guard});
  o.openTrio=E.newGroup('ryo',['bully2','bully1g','bully3g']).grp.map(function(s){return s.guard});
  o.c2open={};Object.keys(E.SB_TYPE).forEach(function(c){if(E.SB_TYPE[c].indexOf('G')<0||!CH[c])return;try{o.c2open[c]=E.newGroup('ryo',[c]).s[1].guard}catch(e){o.c2open[c]='err'}});
  o.join={};['bully1','bully1g','bully2','bully2g','c2_suit','c2_boso'].forEach(function(c){if(!CH[c])return;var b=E.newGroup('ryo',['bully3']);b.turn=0;b.s[0].turns=5;b.joinIn={id:c,round:3};var n=E.dueJoin(b);o.join[c]=n==null?'none':b.grp[n].guard});
  o.cover=F.map(function(c){var b=E.newGroup('ryo',[c]);var s=b.s[1];s.guard=0;var all=s.deck.concat(s.hand);var k=all.filter(function(x){return x.id==='b_block'})[0];s.deck=all.filter(function(x){return x!==k});s.hand=[k];b.turn=1;var fx=E.applyMove(b,1,{u:k.u});return [s.guard,fx.log.join(' | ')]});
  o.sbFirst=F.map(function(c){var b=E.newGroup('ryo',[c]);return E.sbType(b,b.s[1])});
  o.sbNgp=F.map(function(c){var b=E.newGroup('ryo',[c]);b.sbC1=1;return E.sbType(b,b.s[1])});
  // AI flavor: first-move guard rate from a hand with Cover Up + an attack, foe at full HP, guard 0
  o.firstGuard={};
  ['bully1','bully2','bully3','bully4'].forEach(function(c){var n=0;for(var i=0;i<60;i++){var b=E.newGroup('ryo',[c]);var s=b.s[1];s.guard=0;var all=s.deck.concat(s.hand);var k=all.filter(function(x){return x.id==='b_block'})[0];var a=all.filter(function(x){return x.id==='b_shove'})[0];s.hand=[k,a];b.turn=1;var mv=E.aiMove(b,1,0.85);if(mv&&mv.u===k.u)n++;}o.firstGuard[c]=n/60;});
  // difficulty sim: seeded, Ryo AI (0.7) vs each main foe, roles on vs off
  function sim(on){var bak=Object.assign({},E.ROLE1);if(!on)Object.keys(E.ROLE1).forEach(function(k){delete E.ROLE1[k]});var rs=12345;E.setRng(function(){rs=(rs*1664525+1013904223)>>>0;return rs/4294967296;});var r={};
    ['bully1','bully2','bully3','bully4'].forEach(function(c){var w=0,t=0,hl=0,N=300,br=0;for(var f=0;f<N;f++){var b=E.newGroup('ryo',[c]);var n=0;while(!b.over&&n<400){var si=b.turn;var mv=E.aiMove(b,si,si===0?0.7:0.85);var fx=E.applyMove(b,si,mv);if(si===0&&fx.ev&&fx.ev.some(function(e){return e.t==='break'}))br++;n++;}if(b.winner===0){w++;hl+=b.s[0].max-b.s[0].hp;}t+=b.s[0].turns|0;}r[c]={win:w/N,turns:+(t/N).toFixed(2),hpLost:+(hl/Math.max(1,w)).toFixed(2),breaks:+(br/N).toFixed(2)};});
    E.setRng(Math.random);Object.assign(E.ROLE1,bak);return r;}
  o.simOn=sim(true); o.simOff=sim(false);
  return JSON.stringify(o);
})()"""
async def ev(pg, c): return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", c)
async def boot(b):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(2500)
    await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(1500)
    for i in range(6):
        c = await pg.evaluate(SK)
        if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
    await ev(pg, HUSH); await ev(pg, "root.FFF_NO_TUT=1")
    return ctx, pg, errs
async def battle(b, mode, foe):
    ctx, pg, errs = await boot(b)
    await ev(pg, "(function(){var S=SAVE;S.intro=1;S.chapter=1;W.tut=0;S.bond=S.bond||{};S.bond.path='fierce';S.bond.px=600;S.bond.lock=1;S.bond.ask=1;" + SETUP[mode] + "save();return 1})()")
    await ev(pg, "fight(%s,false,{_ru:1})" % json.dumps([foe]))
    for i in range(40):
        await pg.wait_for_timeout(500)
        if await pg.evaluate("()=>{var S=FFF_UI.ST;return S.b&&S.phase}") == 'mull': break
    await pg.wait_for_timeout(600); await pg.evaluate("()=>document.getElementById('btnAct').click()")
    for i in range(30):
        await pg.wait_for_timeout(500)
        if await pg.evaluate("()=>{var S=FFF_UI.ST;return S.phase==='play'&&S.b.turn===0&&!S.busy}"): break
    await pg.wait_for_timeout(800)
    info = await pg.evaluate("""()=>{var S=FFF_UI.ST,b=S.b,E=ENGINE,op=b.s[1];return {me:b.s[0].ch,sbC1:!!b.sbC1,sync:!!b.sync,foe:op.ch,hp:op.hp,guard:op.guard,
        type:E.sbType(b,op),icons:[...document.querySelectorAll('#fE .sbico, #foeRow .sbico')].map(e=>e.dataset.t)}}""")
    if SHOTS: await pg.screenshot(path=str(SHOTS / ('%s_%s_open.png' % (mode, foe))))
    # the foe takes a turn from a hand of Cover Up + Shove: the AI's own pick is applied (Shields pick Cover Up). No Guard is forced.
    info['aiPick'] = await pg.evaluate("""()=>{var S=FFF_UI.ST,b=S.b,E=ENGINE,s=b.s[1];var all=s.deck.concat(s.hand);var k=all.filter(x=>x.id==='b_block')[0],a=all.filter(x=>x.id==='b_shove')[0];
        if(!k||!a)return 'nocards';s.deck=all.filter(x=>x!==k&&x!==a);s.hand=[k,a];b.turn=1;var mv=E.aiMove(b,1,0.85);var pick=(mv&&mv.u===k.u)?'cover':'shove';E.applyMove(b,1,mv);b.turn=0;FFF_UI.render(false);return pick}""")
    await pg.wait_for_timeout(600); info['guardPre'] = await pg.evaluate("()=>FFF_UI.ST.b.s[1].guard")
    # Ryo plays Guard Crack (Pierce +2) into that Guard.
    r = await pg.evaluate("""()=>{var S=FFF_UI.ST,b=S.b;if(b.s[0].ch!=='ryo')return 'not ryo';var c=b.s[0].hand[0];
        c.id='r_gcrack';c.t='atk';c.v=3;c.pierce=1;c.brk=2;c.n='Guard Crack';delete c.hits;S.sel=c.u;S.combo=[];FFF_UI.render(false);return FFF_UI.playCommit()}""")
    w = None
    for i in range(16):
        await pg.wait_for_timeout(500)
        w = await pg.evaluate("()=>{var b=FFF_UI.ST.b;return b.sbWin?JSON.parse(JSON.stringify(b.sbWin)):null}")
        if w and w.get('shown'): break
    await pg.wait_for_timeout(500)
    info['play'] = r; info['sbWin'] = w; info['sbN'] = await pg.evaluate("()=>FFF_UI.ST.b.sbN|0")
    info['guardAfter'] = await pg.evaluate("()=>FFF_UI.ST.b.s[1].guard"); info['log'] = await pg.evaluate("()=>(FFF_UI.ST.b.log||[]).slice(-4)")
    if SHOTS: await pg.screenshot(path=str(SHOTS / ('%s_%s_break.png' % (mode, foe))))
    info['errs'] = [e for e in errs if '404' not in e][:3]
    await ctx.close(); return info
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx, pg, errs = await boot(b)
        o = json.loads(await ev(pg, ENG)); await ctx.close()
        print('ENG', json.dumps({k: o[k] for k in ('roles', 'hp', 'open', 'openTrio', 'c2open', 'join', 'sbFirst', 'sbNgp', 'firstGuard')}))
        print('COVER', json.dumps(o['cover'])); print('SIM on ', json.dumps(o['simOn'])); print('SIM off', json.dumps(o['simOff']))
        chk('A roles: Hothead + Bruiser Shield, Sukeban + Shun Attacker (grunt variants too)', o['roles'] == ['S', 'S', 'S', 'S', 'A', 'A', 'A', 'A'], o['roles'])
        chk('A HP untouched (18 main, 8 grunt)', o['hp'] == [18, 8, 18, 8, 18, 8, 18, 8], o['hp'])
        chk('A no opening Guard: all eight Ch1 types (Shields and grunts included) start at 0', o['open'] == [0] * 8, o['open'])
        chk('A no opening Guard in a mixed trio (Bruiser, Hothead grunt, Sukeban grunt) = 0,0,0', o['openTrio'] == [0, 0, 0], o['openTrio'])
        chk('A Ch2 shields (every SB_TYPE G with a deck) start at Guard 0 too: %s' % sorted(o['c2open']), len(o['c2open']) >= 3 and all(v == 0 for v in o['c2open'].values()), o['c2open'])
        chk('A mid-fight joiners (dueJoin: alley/lane joins) start at Guard 0, Shields included: %s' % sorted(o['join']), len(o['join']) >= 4 and all(v == 0 for v in o['join'].values()), o['join'])
        cv = [x[0] for x in o['cover']]
        chk('A Cover Up is a plain Guard 2 for everyone (no Shield bonus)', cv == [2] * 8 and not any('Shield' in x[1] for x in o['cover']), o['cover'])
        chk('A first run: no Sync Break types on any of the four', o['sbFirst'] == [''] * 8, o['sbFirst'])
        chk('A NG+: Sync Break types G,G (Shields) and A,A (Attackers)', o['sbNgp'] == ['G', 'G', 'G', 'G', 'A', 'A', 'A', 'A'], o['sbNgp'])
        fg = o['firstGuard']
        chk('A AI flavor: Shields open with Cover Up over a Shove, Attackers swing first', fg['bully1'] >= 0.8 and fg['bully2'] >= 0.8 and fg['bully3'] <= 0.2 and fg['bully4'] <= 0.2, fg)
        on, off = o['simOn'], o['simOff']
        for c in ('bully1', 'bully2', 'bully3', 'bully4'):
            chk('A difficulty %s: Ryo win rate %.2f (roles off %.2f), within 0.10; turns %.2f vs %.2f; Ryo HP lost %.2f vs %.2f (within 2)' % (c, on[c]['win'], off[c]['win'], on[c]['turns'], off[c]['turns'], on[c]['hpLost'], off[c]['hpLost']), abs(on[c]['win'] - off[c]['win']) <= 0.10 and abs(on[c]['hpLost'] - off[c]['hpLost']) <= 2.0, (on[c], off[c]))
        for c in ('bully1', 'bully2'):
            chk('A %s: Ryo breaks the Shield at least as often with roles on (%.2f vs %.2f per fight)' % (c, on[c]['breaks'], off[c]['breaks']), on[c]['breaks'] >= off[c]['breaks'], (on[c], off[c]))
        for mode in ('first', 'ngp'):
            for foe in ('bully1', 'bully2', 'bully3', 'bully4'):
                i = await battle(b, mode, foe); print('BATTLE', mode, foe, json.dumps(i))
                ok0 = i['me'] == 'ryo' and i['play'] is True and not i['errs']
                shield = foe in ('bully1', 'bully2')
                if shield:
                    chk('B %s %s: opens at Guard 0, AI picks Cover Up (Guard 2), Ryo\'s Pierce breaks it' % (mode, foe), ok0 and i['guard'] == 0 and i['aiPick'] == 'cover' and i['guardPre'] == 2 and i['guardAfter'] == 0 and any('guard broken' in x for x in i['log']), i)
                else:
                    chk('B %s %s: Attacker opens with no Guard and the AI swings (Shove) over Cover Up' % (mode, foe), ok0 and i['guard'] == 0 and i['aiPick'] == 'shove', i)
                if mode == 'ngp':
                    if shield: chk('B ngp %s: shield chip shown and Ryo\'s break opens a Sync Break window' % foe, i['sbC1'] and i['icons'] == ['G'] and i['sbWin'] and i['sbWin'].get('by') == 'ryo' and i['sbN'] == 1, i)
                    else: chk('B ngp %s: fist chip shown, Ryo\'s Pierce opens no window' % foe, i['sbC1'] and i['icons'] == ['A'] and not i['sbWin'] and i['sbN'] == 0, i)
                else:
                    chk('B first %s: no Sync Break in a first run (no chip, no window)' % foe, not i['sbC1'] and not i['icons'] and not i['sbWin'] and i['sbN'] == 0, i)
        await b.close()
    n = sum(R); print('\n%d/%d PASS' % (n, len(R))); sys.exit(0 if n == len(R) else 1)
asyncio.run(main())
