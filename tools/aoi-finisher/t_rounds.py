#!/workspace/pwenv/bin/python3
"""strike-rounds (Erik t1457u): head-on spotted fight, won in Ryo turn 1 (no strike) vs turn 2 / turn 3 (strike), per Ch1 base, REAL turns played through the battle UI. argv: ROOT TAG [bases] ; PT_SPEED from env"""
import sys, os, json, asyncio
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
ROOT, TAG = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
OUT = '/workspace/aoi-finisher/wt/shots'
WINB = """(function(){ var U=root.FFF_UI, ST=U&&U.ST; var b=ST&&ST.b; if(!b||b.over||b.__w) return 0; b.__w=1; (b.grp||[]).forEach(function(s){ if(s) s.hp=0 }); if(b.s[1]) b.s[1].hp=0; b.over=true; b.winner=0; try{ U.endMatch() }catch(e){ return 'err '+e.message } return 'ended' })()"""
INB = "(function(){var b=root.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b;return b&&!b.over&&!b.__w&&!W.on?1:0})()"
TAP = """()=>{ var vp=document.querySelector('#vPose.on'); if(vp){ vp.click(); return 'vpose' }
  var d=document.getElementById('wdlg'); if(d&&d.classList.contains('on')){ var bs=[...d.querySelectorAll('button')].filter(b=>b.offsetParent);
    var b=bs.find(b=>/Next|OK|Continue/i.test(b.innerText))||bs[0]; if(b){b.click(); return 'dlg:'+b.innerText.trim().slice(0,24)} }
  var b2=[...document.querySelectorAll('button')].filter(e=>/^(Next|Continue|OK|Nice|Tap|Back to map|Map|Collect|Take|Claim)/i.test((e.textContent||'').trim())&&e.offsetParent!==null);
  if(b2.length){ b2[0].click(); return 'btn:'+b2[0].textContent.trim().slice(0,20) }
  var rs=document.querySelector('#result.on'); if(rs){ rs.click(); return 'result' } return null }"""
B = {
 'lib':  dict(rooms=['stacks','hall','gallery','copy','carrels','av','peri','office'], other='safeA', go='libGo', h='libH', n='libCards', pill='#libhush', setup="SAVE.mb=SAVE.mb||{};delete SAVE.mb.mb_lib;save();1"),
 'art':  dict(rooms=['lobby','clay','hall','band','print'], other='kiln', go='artGo', h='artH', n='artCards', pill='#arthush', setup="SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=1;delete SAVE.mb.mb_art;save();1"),
 'cafe': dict(rooms=['line','kitchen','cooler','dock','bakery'], other='staff', go='cafGo', h='cafH', n='cafCards', pill='#cafhush', setup="SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=1;SAVE.mb.mb_art=1;delete SAVE.mb.mb_cafe;save();1"),
 'field':dict(rooms=['lockers','cage','showers','trainer'], other='coach', go='fldGo', h='raceH', n='raceCards', pill='#racehush', setup="SAVE.mb=SAVE.mb||{};SAVE.mb.mb_lib=1;SAVE.mb.mb_art=1;SAVE.mb.mb_cafe=1;delete SAVE.mb.mb_field;save();1"),
 'gym':  dict(rooms=['concourse','foyer','lockers','weight','side','trophy'], other='annex', go='gymGo', h='gkH', n='gkCards', pill='#gkhush', setup="SAVE.mb=SAVE.mb||{};['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(m){SAVE.mb[m]=1});SAVE.sc=SAVE.sc||{};SAVE.sc.gymArr=1;SAVE.ch1=0;SAVE.gouki=0;save();1"),
}
async def pump(pg, n=60, mode='win', L=None):
    idle = 0
    for i in range(n):
        if await J(pg, INB):
            if mode == 'win': r = await J(pg, WINB); L.append('WIN ' + str(r)); await pg.wait_for_timeout(1200); continue
            if mode == 'esc':
                r = await J(pg, """(function(){var ST=FFF_UI.ST,b=ST.b;root.FFF_ESC_ROLL=0;
                  var m=[...document.querySelectorAll('#game button')].filter(e=>e.offsetParent&&/^(Keep|Done|Ready|Start|Fight|OK|Confirm)/i.test((e.textContent||'').trim()));
                  if(ST.phase==='mull'&&m.length){m[0].click();return 'mull:'+m[0].textContent.trim()}
                  if(ST.phase==='mull'&&FFF_UI.mullPick){try{FFF_UI.mullPick(null)}catch(e){} }
                  var r=document.getElementById('btnRun'); if(r&&!r.hidden&&!r.disabled){ST._leaveGuard=0;r.click();return 'run'} return 'wait:'+ST.phase+':'+b.turn})()""")
                L.append('ESC ' + str(r)); await pg.wait_for_timeout(500); continue
        if mode == 'esc': await J(pg, "(function(){(W.dgF||[]).forEach(function(f){f.stun=1e9;f.path=[];f.st='scan';f.wait=1e9;f.sus=0;f.qm=0});return 1})()")
        t = await pg.evaluate(TAP)
        if t: L.append(t); idle = 0; await pg.wait_for_timeout(300); continue
        if await J(pg, "W.on&&!W.dlg&&!W.busy&&!W.cut&&!W.fading?1:0"):
            idle += 1
            if idle > 3: break
        await pg.wait_for_timeout(350)
async def enter_room(pg, b, room=None):
    if room is None:
        for r in b['rooms']:
            await enter_room(pg, b, r)
            if await J(pg, "(W.dgF||[]).filter(function(f){return !f.grd&&f.s&&f.s.el}).length"): b['cur'] = r; return r
        raise Exception('no patrol left')
    await J(pg, "(function(){(window.__DOWN||[]).forEach(function(d){try{delete dgS(d[0]).f[d[1]]}catch(e){}});window.__DOWN=[];save();return 1})()")
    await J(pg, HUSH); await J(pg, "(function(){%s('%s');return 1})()" % (b['go'], room)); await pg.wait_for_timeout(1400)
    await pump(pg, 10, 'none', [])
    await J(pg, HUSH); await J(pg, "(function(){(W.dgF||[]).forEach(function(f){f.stun=1e9;f.path=[];f.st='scan';f.wait=1e9;f.sus=0;f.qm=0});W.sprSeen=null;return 1})()")
async def setn(pg, b, n):
    await J(pg, "(function(){var h=%s();h.noise=%d;h.seen=1;h.haulDue=1;save();try{libHushHud();artHushHud();cafHushHud();raceHud();gkHud()}catch(e){}return 1})()" % (b['h'], n))
async def cnt(pg, b): return await J(pg, "%s()" % b['n'])
async def shot(pg, name):
    await J(pg, "(function(){var c=document.getElementById('wcomment');return 1})()")
    await pg.screenshot(path=f'{OUT}/{TAG}_{name}.png')
EVK = "(function(){window.__SE=window.__SE||[];if(!FFF_UI.__spr){FFF_UI.__spr=1;var f=FFF_UI.ev;FFF_UI.ev=function(k){try{k=String(k);if(/spr:|:noise:|:quiet:|fight:quiet/.test(k))window.__SE.push(k);if(/^world:dg:down:/.test(k))(window.__DOWN=window.__DOWN||[]).push(k.split(':').slice(3))}catch(e){}return f.apply(this,arguments)}}return 1})()"

REAL = """(async function(){ var U=root.FFF_UI, ST=U.ST, b=ST.b, log=[];
  if(!b||b.over) return 'noB';
  // fast-forward: no animations wait
  return 'ok' })()"""
PLAYTURN = """(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(!b||b.over) return 'over';
  if(ST.phase==='mull'){ var m=[...document.querySelectorAll('#game button')].filter(e=>e.offsetParent&&/^(Keep|Done|Ready|Start|Fight|OK|Confirm)/i.test((e.textContent||'').trim())); if(m.length){m[0].click(); return 'mull'} try{U.mullPick(null)}catch(e){} return 'mull2'}
  if(ST.phase!=='play') return 'ph:'+ST.phase;
  if(ST.busy||ST.anim) return 'busy';
  if(b.turn!==0) return 'foe';
  var cards=[...document.querySelectorAll('#hand .card')].filter(e=>e.offsetParent&&!e.classList.contains('dis')&&!e.classList.contains('off'));
  if(!ST.sel||!document.querySelector('#preview.live')){ if(!cards.length) return 'nocard'; var pick=cards[0];
    if(window.__WIN){ var hd=b.s[0].hand, best=-1, bi=-1; hd.forEach(function(c,i){ var d=(c.d|c.dmg|c.dam|c.p|0); if(c.t==='atk'&&d>=best&&cards[i]){best=d;bi=i} }); if(bi>=0) pick=cards[bi]; }
    pick.click(); return 'sel'}
  U.playCommit(); return 'play' })()"""
STATE = "(function(){var ST=FFF_UI.ST,b=ST.b;return b?JSON.stringify({n:b.n,t:b.s[0].turns,over:b.over,turn:b.turn,hp:[b.s[0].hp,b.s[1]&&b.s[1].hp],lab:(document.getElementById('roundLab')||{}).textContent,grp:(b.grp&&b.grp.length)||1}):null})()"""
async def jl(pg):
    r = await J(pg, STATE)
    return json.loads(r) if isinstance(r, str) else r
async def settle(pg, t0):
    """after a play: wait until Ryo's turn counter moved and the animation is done (or the fight ended)"""
    for i in range(80):
        await pg.wait_for_timeout(150)
        st = await jl(pg)
        if st is None or st['over']: return st
        if st['t'] > t0 and st['turn'] == 0 and not await J(pg, "(function(){var S=FFF_UI.ST;return (S.busy||S.anim)?1:0})()"): return st
    return await jl(pg)
async def real_turns(pg, k, L):
    """play real card turns until Ryo has made k turns (foe made unkillable), then end the fight as a win via the engine's own end"""
    await J(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[b.s[1]]).forEach(function(s){if(s){s.max=9999;s.hp=9999}});b.s[0].hp=b.s[0].max=9999;return 1})()")
    for i in range(400):
        st = await jl(pg)
        if st is None: return None
        if st['t'] >= k and st['turn'] == 0 and not st['over']: break
        r = await J(pg, PLAYTURN); L.append(r)
        if os.environ.get('RDV'): print('   loop', st, r, flush=True)
        if r == 'play': await settle(pg, st['t'])
        else: await pg.wait_for_timeout(250)
    st = await jl(pg)
    # now the winning blow: make the foe die on the NEXT real play? -> no: finish through the same endMatch the harness uses, with the REAL counters intact
    return st
async def main():
    errs = []; res = {}
    async with async_playwright() as p:
        br, ctx, pg = await open_game(p, ROOT, mobile=True, dsf=1, errs=errs)
        pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
        await J(pg, EVK)
        for k, b in B.items():
            if ONLY and k not in ONLY: continue
            R = res[k] = {}
            await J(pg, HUSH); await J(pg, "(function(){" + b['setup'] + "})()")
            for rounds in [int(x) for x in os.environ.get('RDR', '1,2,3').split(',')]:
                L = []; await J(pg, "window.__SE=[];1")
                try:
                    await enter_room(pg, b); await setn(pg, b, 1); c0 = await cnt(pg, b)
                    await J(pg, "(function(){var f=W.dgF.filter(function(f){return !f.grd})[0];f.stun=0;f.st='scan';alertOn(f,W.dgF,'sight',okAt);W.ryo.x=f.s.x+24;W.ryo.y=f.s.y;place(W.ryo);return 1})()")
                    for i in range(40):
                        if await J(pg, INB): break
                        await pg.wait_for_timeout(150)
                    started = await J(pg, INB)
                    side = await J(pg, "(function(){var s=FFF_UI.ST.story;return s&&s.ctx&&s.ctx.amb?s.ctx.amb.side:null})()")
                    st = await real_turns(pg, rounds - 1, L) if rounds > 1 else await jl(pg); 
                    # the winning turn: Ryo's k-th action ends the fight (foe hp 1 -> lethal), played through the real UI
                    await J(pg, "(function(){var b=FFF_UI.ST.b;window.__WIN=1;(b.grp||[b.s[1]]).forEach(function(s){if(s){s.hp=1;s.guard=0;s.guardHp=0}});return 1})()")
                    for i in range(200):
                        stx = await jl(pg)
                        if stx is None: break
                        if stx['over']: break
                        r = await J(pg, PLAYTURN); L.append(r)
                        if r == 'play': await settle(pg, stx['t'])
                        else: await pg.wait_for_timeout(250)
                    pre = stx
                    if os.environ.get('RDSHOT') and rounds == int(os.environ['RDSHOT']):
                        for i in range(80):
                            await pump(pg, 1, 'none', L); await pg.wait_for_timeout(300)
                            sh = await J(pg, "(function(){var d=document.getElementById('wdlg');return (W.on&&d&&d.classList.contains('on')&&/round one|mark|card|ticket|foul|strike/i.test(d.innerText))?1:0})()")
                            if sh: break
                        await pg.wait_for_timeout(400)
                        await pg.screenshot(path=f'{OUT}/{k}_backup_card_turn{rounds}.png')
                    await pg.wait_for_timeout(1500); await pump(pg, 40, 'none', L); await pg.wait_for_timeout(500)
                    c1 = await cnt(pg, b); ev = await J(pg, "JSON.stringify(window.__SE)")
                    R['r%d' % rounds] = {'started': started, 'side': side, 'before': c0, 'after': c1, 'delta': c1 - c0, 'endstate': pre, 'ev': ev}
                except Exception as e: R['r%d' % rounds] = {'exc': str(e)[:300]}
                print(k, 'rounds', rounds, json.dumps(R['r%d' % rounds])[:700], flush=True)
        print('ERRS', errs[:6]); print('RESULT', json.dumps({k: {r: (v.get('delta'), v.get('endstate', {}).get('t') if isinstance(v.get('endstate'), dict) else None) for r, v in x.items()} for k, x in res.items()}))
        await br.close()
asyncio.run(main())
