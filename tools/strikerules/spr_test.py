"""strike-rules harness: per Ch1 base, 4 cases on the real paths. argv: ROOT TAG [bases] ; PT_SPEED from env"""
import sys, os, json, asyncio
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/strike-rules/wt/tools/kboy')
from kb_h import *
ROOT, TAG = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
OUT = '/workspace/strike-rules/shots'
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
            # haulDue=1 keeps a 3rd strike from starting a Haul mid-test (counts stay <=2 here anyway)
            async def case(name, fn):
                L = []; await J(pg, "window.__SE=[];1")
                try: R[name] = await fn(L)
                except Exception as e: R[name] = {'exc': str(e)[:200]}
                R[name]['ev'] = await J(pg, "JSON.stringify(window.__SE)"); R[name]['log'] = L[-6:]
                print(k, name, json.dumps(R[name])[:600], flush=True)
            async def front(L, mode):
                await enter_room(pg, b); await setn(pg, b, 1); c0 = await cnt(pg, b); await shot(pg, f'{k}_front{mode}_before')
                await J(pg, "(function(){var f=W.dgF.filter(function(f){return !f.grd})[0];f.stun=0;f.st='scan';W.ryo.x=f.s.x+24;W.ryo.y=f.s.y;place(W.ryo);return 1})()")
                for i in range(30):
                    if await J(pg, INB): break
                    await pg.wait_for_timeout(150)
                started = await J(pg, INB); mid = await cnt(pg, b)
                await pump(pg, 60, mode, L); await pg.wait_for_timeout(800); await pump(pg, 10, 'none', L)
                c1 = await cnt(pg, b); await shot(pg, f'{k}_front{mode}_after')
                return {'started': started, 'before': c0, 'during': mid, 'after': c1, 'room': await J(pg, "W.inside&&W.inside.id")}
            await case('front_win', lambda L: front(L, 'win'))
            await case('front_esc', lambda L: front(L, 'esc'))
            async def back(L):
                out = {}
                for n0, path in ((1, 'ko'), (0, 'ko'), (1, 'fight'), (0, 'fight')):
                    await J(pg, "(function(){if(!window.__ambFx0)window.__ambFx0=ambFx;ambFx=%s;return 1})()" % ("window.__ambFx0" if path == 'ko' else "function(side,d){return side==='back'?{k:SNK.back.even}:window.__ambFx0(side,d)}"))
                    await enter_room(pg, b); await setn(pg, b, n0); c0 = await cnt(pg, b); await shot(pg, f'{k}_back_{path}{n0}_before')
                    await J(pg, "(function(){var f=W.dgF.filter(function(f){return !f.grd})[0];f.stun=0;f.fa=0;W.ryo.x=f.s.x-44;W.ryo.y=f.s.y;place(W.ryo);ambStrike(f,'tap','back');return 1})()")
                    for i in range(30):
                        if await J(pg, INB): break
                        await pg.wait_for_timeout(150)
                    st = await J(pg, INB); side = await J(pg, "(function(){var s=FFF_UI.ST.story;return s&&s.ctx&&s.ctx.amb?s.ctx.amb.side:null})()")
                    await pump(pg, 60, 'win', L); await pg.wait_for_timeout(800); await pump(pg, 10, 'none', L)
                    c1 = await cnt(pg, b); await shot(pg, f'{k}_back_{path}{n0}_after')
                    out['%s_from%d' % (path, n0)] = {'started': st, 'side': side, 'before': c0, 'after': c1}
                await J(pg, "(function(){ambFx=window.__ambFx0;return 1})()")
                return out
            await case('back', back)
            async def flee(L):
                await enter_room(pg, b); await setn(pg, b, 0); c0 = await cnt(pg, b)
                await J(pg, "(function(){var f=W.dgF.filter(function(f){return !f.grd})[0];f.stun=0;W.ryo.x=f.s.x+150;W.ryo.y=f.s.y;place(W.ryo);alertOn(f,W.dgF,'sight',okAt);return 1})()")
                await pg.wait_for_timeout(200); seen = await J(pg, "JSON.stringify(W.sprSeen)"); await shot(pg, f'{k}_flee_seen')
                await J(pg, "(function(){intFade(function(){%s('%s')});return 1})()" % (b['go'], b['other'])); await pg.wait_for_timeout(1500); await pump(pg, 10, 'none', L)
                c1 = await cnt(pg, b); await shot(pg, f'{k}_flee_after')
                await J(pg, "(function(){intFade(function(){%s('%s')});return 1})()" % (b['go'], b['cur'])); await pg.wait_for_timeout(1500); await pump(pg, 10, 'none', L)
                c2 = await cnt(pg, b); await shot(pg, f'{k}_flee_back')
                # control: seen, then a fight starts -> no flee strike on leaving (the fight decides)
                return {'before': c0, 'seen': seen, 'after_leave': c1, 'after_return': c2}
            await case('flee', flee)
            async def seenfight(L):
                await enter_room(pg, b); await setn(pg, b, 1); c0 = await cnt(pg, b)
                await J(pg, "(function(){var f=W.dgF.filter(function(f){return !f.grd})[0];f.stun=0;alertOn(f,W.dgF,'sight',okAt);W.ryo.x=f.s.x+24;W.ryo.y=f.s.y;place(W.ryo);return 1})()")
                for i in range(30):
                    if await J(pg, INB): break
                    await pg.wait_for_timeout(150)
                st = await J(pg, INB); await pump(pg, 60, 'win', L); await pg.wait_for_timeout(800); await pump(pg, 10, 'none', L)
                c1 = await cnt(pg, b)
                await J(pg, "(function(){intFade(function(){%s('%s')});return 1})()" % (b['go'], b['other'])); await pg.wait_for_timeout(1500); await pump(pg, 10, 'none', L)
                c2 = await cnt(pg, b)
                return {'started': st, 'before': c0, 'after_win': c1, 'after_leave': c2}
            await case('seen_then_fight_won', seenfight)
        res['errs'] = errs; print('ERRS', errs[:10], flush=True)
        json.dump(res, open(f'/workspace/strike-rules/test/{TAG}.json', 'w'), indent=1)
        await br.close()
asyncio.run(main())
