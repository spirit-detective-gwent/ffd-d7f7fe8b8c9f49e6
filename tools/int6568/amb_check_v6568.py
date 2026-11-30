#!/workspace/pwenv/bin/python3
"""Part 2 music check: back ambush (Ryo/Aoi) / front / bosses, Ch1 safe rooms (enter/exit/restore), Ch1 post-fog street music, Ch2 untouched.
usage: amb_check.py <worktree> [port]"""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/live/tools/escint'); import harness as H
from playwright.async_api import async_playwright
ROOT = sys.argv[1]; PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 52810
RES = []
def ok(name, cond, extra=''):
    RES.append((bool(cond), name)); print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + json.dumps(extra)[:300]) if extra and not cond else ''), flush=True)
async def ev(pg, c): return await H.ev(pg, c)
STATE = "({want: AU.st.want, track: AU.st.track, inGame: !!FFF_UI.ST.inGame, me: FFF_UI.ST.me, wt: wTrack()})"
async def waitbattle(pg):
    got = None
    for i in range(30):
        await pg.wait_for_timeout(400)
        got = await ev(pg, STATE)
        if isinstance(got, dict) and got.get('inGame') and got.get('want') and str(got['want']).split('_')[0] in ('battle', 'amb'): break
    return got
async def fresh(p, ch2=False):
    b, ctx, pg, errs = await H.boot(p, PORT)
    await H.ch1_ready(pg, 1800, 2900)
    await ev(pg, "window.FFF_ESC_ROLL=0; window.FFF_AMB_BAN_MS=0")
    if ch2:
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await H.skipall(pg); await pg.wait_for_timeout(1000)
    return b, pg, errs
FIGHTS = [
 ('Ryo back ambush (ctx)', 'ryo', "fight(['bully1','bully2'],false,{amb:{k:0.7,side:'back'},place:'x'})", 'amb_ryo'),
 ('Aoi back ambush (ctx)', 'aoi', "fight(['bully1'],false,{amb:{k:0.7,side:'back'},place:'x'})", 'amb_aoi'),
 ('Ryo front ambush', 'ryo', "fight(['bully1'],false,{amb:{k:0.8,side:'front'},place:'x'})", 'battle_ryo'),
 ('Aoi front ambush', 'aoi', "fight(['bully1'],false,{amb:{k:0.8,side:'front'},place:'x'})", 'battle_aoi'),
 ('Ryo plain fight (no ambush)', 'ryo', "fight(['bully1','bully2'],false,{flv:1})", 'battle_ryo'),
 ('Aoi plain fight (no ambush)', 'aoi', "fight(['bully1'],false,{flv:1})", 'battle_aoi'),
 ('back ambush on a mini-boss keeps Kurata', 'ryo', "fight(['bully1'],false,{mini:'mb_cafe',flv:3,amb:{k:0.7,side:'back'}})", 'battle_kurata'),
 ('Gouki keeps his theme', 'aoi', "fight(['gouki'],true,{amb:{k:0.7,side:'back'}})", 'battle_gouki'),
]
async def fights(p):
    for nm, act, code, want in FIGHTS:
        b, pg, errs = await fresh(p)
        await ev(pg, "SAVE.act=%s; W.fightT=0" % json.dumps(act))
        await ev(pg, code); got = await waitbattle(pg)
        ok(f'{nm} -> {want}', isinstance(got, dict) and got.get('want') == want, got)
        ok(f'no page errors ({nm})', not errs, errs[:3]); await b.close()
    # real ambush path: ambStrike from behind / front through the world (Ryo and Aoi)
    MK = "window.__mk=function(dx,dy,id){var s=sprite((id||'bully1')+'_map',false);s.el.classList.add('foe','roam');s.x=W.ryo.x+dx;s.y=W.ryo.y+dy;place(s,0);var q={id:id||'bully1',s:s,hx:s.x,hy:s.y,path:[],wait:1,st:'wander',door:null,t:0};W.roam.push(q);return q}; 1"
    for who in ('ryo', 'aoi'):
        for side, want in (('back', 'amb_' + who), ('front', 'battle_' + who)):
            b, pg, errs = await fresh(p)
            await ev(pg, "SAVE.act=%s; SNK.koGap=999" % json.dumps(who))
            await ev(pg, MK)
            await ev(pg, "(function(){var q=__mk(90,0);ambStrike(q,'tap',%s);return 1})()" % json.dumps(side))
            got = await waitbattle(pg)
            ok(f'real ambStrike {side} as {who} -> {want}', isinstance(got, dict) and got.get('want') == want, got)
            ok(f'no page errors (ambStrike {side} {who})', not errs, errs[:3]); await b.close()
    # Ch2 boss fight under a back ambush context keeps the boss theme; Ch2 plain back ambush gets the ambush music
    for nm, code, want in [('Ch2 Nails with back-ambush ctx keeps battle_nails', "fight(['mb2_arcade'],false,{amb:{k:0.7,side:'back'}})", 'battle_nails'),
                           ('Ch2 plain back ambush (Ryo)', "fight(['bully1'],false,{amb:{k:0.7,side:'back'}})", 'amb_ryo')]:
        b, pg, errs = await fresh(p, ch2=True)
        await ev(pg, "SAVE.act='ryo'; W.fightT=0"); await ev(pg, code); got = await waitbattle(pg)
        ok(f'{nm}', isinstance(got, dict) and got.get('want') == want, got); ok(f'no page errors ({nm})', not errs, errs[:3]); await b.close()
async def after_battle(p):
    # music returns to the world track after a back-ambush fight ends through the real endMatch -> result -> map path (win and loss)
    for win in (True, False):
        b, pg, errs = await fresh(p)
        await ev(pg, "SAVE.act='ryo'; W.fightT=0"); await ev(pg, "fight(['bully1'],false,{amb:{k:0.7,side:'back'},place:'x'})"); got = await waitbattle(pg)
        ok('after_battle: in the ambush fight with amb_ryo', isinstance(got, dict) and got.get('want') == 'amb_ryo', got)
        await ev(pg, "window.FFF_VC_K=0.25")
        if win: await ev(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){s.hp=0});if(b.s[1])b.s[1].hp=0;b.over=true;b.winner=0;FFF_UI.endMatch();return 1})()")
        else: await ev(pg, "(function(){var b=FFF_UI.ST.b;b.s[0].hp=0;b.over=true;b.winner=1;FFF_UI.endMatch();return 1})()")
        got = None
        for i in range(70):
            await pg.wait_for_timeout(400)
            await ev(pg, "if(typeof VC!=='undefined'&&VC&&VC.tap&&!VC.over)VC.tap()")
            await pg.evaluate("(()=>{var g=document.querySelector('.smres .smr-go');if(g)g.click();var r=document.getElementById('rMap');if(r&&document.getElementById('result').classList.contains('on'))r.click()})()")
            await H.skipall(pg, 1)
            got = await ev(pg, "({want: AU.st.want, wt: wTrack(), ig: !!FFF_UI.ST.inGame})")
            if isinstance(got, dict) and not got.get('ig') and got.get('want') not in ('victory', 'defeat', 'amb_ryo'): break
        await pg.wait_for_timeout(1500); got = await ev(pg, "({want: AU.st.want, wt: wTrack(), ig: !!FFF_UI.ST.inGame})")
        ok('after the ambush fight (%s) the world track is back' % ('win' if win else 'loss'), isinstance(got, dict) and not got.get('ig') and got.get('want') == got.get('wt') and got.get('want') not in ('amb_ryo', 'victory', 'defeat'), got)
        ok('no page errors (after fight %s)' % win, not errs, errs[:3]); await b.close()
async def safe(p):
    b, pg, errs = await fresh(p)
    ids = await ev(pg, "Object.keys(INT).filter(function(k){var D=INT[k];return D.dg&&!D.c2&&D.safe}).map(function(k){return k+':'+D_(k)});function D_(k){return INT[k].dg}")
    ids = await ev(pg, "(function(){var o=[];Object.keys(INT).forEach(function(k){var D=INT[k];if(D.dg&&!D.c2)o.push([k,D.dg,!!D.safe,!!D.deep])});return o})()")
    ok('Ch1 interiors found (safe + normal)', isinstance(ids, list) and any(x[2] for x in ids) and any(not x[2] for x in ids), ids)
    safes = [x for x in ids if x[2]]; norm = [x for x in ids if not x[2] and x[3]]  # deep normal rooms (dh_* first bays are safe by position, by design)
    ok('six Ch1 safe rooms', len(safes) == 6, safes)
    # outside baseline
    base = await ev(pg, "({want: AU.st.want, wt: wTrack()})"); print('outside', base)
    for k, dg, _, _d in safes:
        # a normal room of the same building first, then the safe room, then back out
        sib = next((x for x in norm if x[1] == dg), None)
        await ev(pg, "(function(k){W.dlg=false;W.cut=false;W.busy=false;try{if(W.inside)intExit(true)}catch(e){}; intGo(k); return 1})(%s)" % json.dumps(sib[0]))
        await pg.wait_for_timeout(900); a = await ev(pg, "({want: AU.st.want, wt: wTrack(), safe: inSafe(), id: W.inside&&W.inside.id})")
        ok(f'{dg}: normal room {sib[0]} is not safe_room', isinstance(a, dict) and a.get('wt') != 'safe_room' and a.get('want') != 'safe_room' and not a.get('safe'), a)
        await ev(pg, "(function(k){W.dlg=false;W.cut=false;W.busy=false;intGo(k); return 1})(%s)" % json.dumps(k))
        await pg.wait_for_timeout(900); s = await ev(pg, "({want: AU.st.want, wt: wTrack(), safe: inSafe(), id: W.inside&&W.inside.id})")
        ok(f'{dg}: safe room {k} -> safe_room', isinstance(s, dict) and s.get('wt') == 'safe_room' and s.get('want') == 'safe_room' and s.get('safe'), s)
        c = await ev(pg, "(function(){musCred(); return (document.getElementById('wcred')||{}).textContent||''})()")
        ok(f'{dg}: safe room credit line shown', isinstance(c, str) and 'Stay the Course' in c, c)
        await ev(pg, "(function(k){W.dlg=false;W.cut=false;W.busy=false;intGo(k); return 1})(%s)" % json.dumps(sib[0]))
        await pg.wait_for_timeout(900); r = await ev(pg, "({want: AU.st.want, wt: wTrack()})")
        ok(f'{dg}: leaving the safe room restores {a.get("wt") if isinstance(a, dict) else "?"}', isinstance(r, dict) and r.get('want') == a.get('wt') and r.get('wt') == a.get('wt'), [r, a])
        await ev(pg, "(function(){W.dlg=false;W.cut=false;W.busy=false;intExit(true);return 1})()"); await pg.wait_for_timeout(900)
        o = await ev(pg, "({want: AU.st.want, wt: wTrack()})")
        ok(f'{dg}: back outside = street music', isinstance(o, dict) and o.get('want') == 'map' and o.get('wt') == 'map', o)
    # straight from the safe room out to the street
    await ev(pg, "(function(k){W.dlg=false;W.cut=false;W.busy=false;intGo(k); return 1})(%s)" % json.dumps(safes[0][0])); await pg.wait_for_timeout(900)
    await ev(pg, "(function(){W.dlg=false;W.cut=false;W.busy=false;intExit(true);return 1})()"); await pg.wait_for_timeout(900)
    o = await ev(pg, "({want: AU.st.want, wt: wTrack()})"); ok('safe room straight out to the street = map', isinstance(o, dict) and o.get('want') == 'map', o)
    ok('no page errors (safe rooms)', not errs, errs[:3]); await b.close()
    # Ch2 hubs are not Ch1 safe rooms
    b, pg, errs = await fresh(p, ch2=True)
    await ev(pg, "(function(){var S=c2S();S.e.genji=1;S.e.roam=1;S.e.arrive=1;S.e.gymIn=1})()")
    for k in ('clinic', 'gym'):
        r = await ev(pg, "(function(k){ if (!C2R[k]) return {miss:1}; W.dlg=false; W.cut=false; try{ if (W.inside) intExit(true); }catch(e){} c2Go(k); return 1; })(%s)" % json.dumps(k))
        await pg.wait_for_timeout(800); s = await ev(pg, "({want: AU.st.want, wt: wTrack(), safe: inSafe()})")
        ok(f'Ch2 {k} (safe hub) keeps its own track, not safe_room', isinstance(s, dict) and s.get('want') != 'safe_room' and s.get('wt') != 'safe_room', s)
    ok('no page errors (Ch2 hubs)', not errs, errs[:3]); await b.close()
async def postfog(p):
    b, pg, errs = await fresh(p)
    s0 = await ev(pg, "({left: minisLeft(), wt: wTrack(), want: AU.st.want})"); print('start', s0)
    ok('before the fog: street = map', isinstance(s0, dict) and s0.get('left') == 4 and s0.get('wt') == 'map', s0)
    for i, m in enumerate(['mb_lib', 'mb_art', 'mb_cafe', 'mb_field']):
        await ev(pg, "(function(m){SAVE.mb=SAVE.mb||{}; SAVE.mb[m]=1; try{wMus()}catch(e){}; return 1})(%s)" % json.dumps(m)); await pg.wait_for_timeout(500)
        s = await ev(pg, "({left: minisLeft(), wt: wTrack(), want: AU.st.want})")
        if i < 3: ok(f'{i+1} of 4 relay bosses down: still map', isinstance(s, dict) and s.get('wt') == 'map', s)
    await pg.wait_for_timeout(6500)  # wfxTick flips X.tg and calls wMus
    s = await ev(pg, "({left: minisLeft(), wt: wTrack(), want: AU.st.want})")
    ok('fourth relay boss down (minisLeft 0): street = map_post (Undaunted)', isinstance(s, dict) and s.get('left') == 0 and s.get('wt') == 'map_post' and s.get('want') == 'map_post', s)
    c = await ev(pg, "(function(){musCred(); return (document.getElementById('wcred')||{}).textContent||''})()")
    ok('Undaunted credit line shown', isinstance(c, str) and 'Undaunted' in c, c)
    ids = await ev(pg, "(function(){var o=[];Object.keys(INT).forEach(function(k){var D=INT[k];if(D.dg&&!D.c2)o.push([k,D.dg,!!D.safe,!!D.deep])});return o})()")
    for nm in (False, True):
        k = next(x for x in ids if x[2] == nm and (nm or x[3]))
        await ev(pg, "(function(k){W.dlg=false;W.cut=false;W.busy=False;intGo(k);return 1})(%s)".replace('False', 'false') % json.dumps(k[0])); await pg.wait_for_timeout(900)
        s = await ev(pg, "({want: AU.st.want, wt: wTrack()})")
        exp = 'safe_room' if nm else None
        ok(f'post-fog inside {"safe room" if nm else "normal room"} {k[0]}: ' + ('safe_room' if nm else 'building theme, not map_post'), isinstance(s, dict) and ((s.get('want') == 'safe_room') if nm else (s.get('want') not in ('map_post', 'safe_room', 'map'))), s)
        await ev(pg, "(function(){W.dlg=false;W.cut=false;W.busy=false;intExit(true);return 1})()"); await pg.wait_for_timeout(900)
        o = await ev(pg, "({want: AU.st.want, wt: wTrack()})"); ok(f'post-fog back outside = map_post (after {k[0]})', isinstance(o, dict) and o.get('want') == 'map_post', o)
    # post-fog back ambush still gets ambush music
    await ev(pg, "SAVE.act='aoi'; W.fightT=0"); await ev(pg, "fight(['bully1'],false,{amb:{k:0.7,side:'back'},place:'x'})"); got = await waitbattle(pg)
    ok('post-fog back ambush (Aoi) -> amb_aoi', isinstance(got, dict) and got.get('want') == 'amb_aoi', got)
    ok('no page errors (post-fog)', not errs, errs[:3]); await b.close()
async def credits(p):
    b, pg, errs = await fresh(p)
    r = await ev(pg, "(function(){var o={};['amb_ryo','amb_aoi','safe_room','map_post'].forEach(function(t){o[t]={t:1,c:MUS_CRED[t]||''}});return o})()")
    for t in ('amb_ryo','amb_aoi','safe_room','map_post'):
        st = await pg.evaluate("(t)=>fetch('music/'+t+'.mp3',{method:'HEAD'}).then(r=>r.status)", t)
        ok(f'music/{t}.mp3 served (200)', st == 200, st)
    src = await pg.evaluate("()=>fetch('index.html').then(r=>r.text())")
    for t in ('amb_ryo','amb_aoi','safe_room'):
        ok(f'{t} in credits list', ('<code>%s.mp3</code>' % t) in src)
    ok('map_post in credits list', '<code>map_post.mp3</code>' in src)
    for t, v in (r or {}).items(): ok(f'{t} registered + MUS_CRED CC BY', v.get('t') and 'CC BY 4.0' in v.get('c', '') and 'Kevin MacLeod' in v.get('c', ''), v)
    await b.close()
async def main():
    h = H.serve(ROOT, PORT)
    async with async_playwright() as p:
        for fn in [globals()[n] for n in (sys.argv[3].split(',') if len(sys.argv)>3 else ['credits','fights','after_battle','safe','postfog'])]: await fn(p)
    h.shutdown(); f = [n for c, n in RES if not c]
    print(('FAIL: ' + '; '.join(f)) if f else 'PASS: ambush / safe-room / post-fog music (%d checks)' % len(RES)); sys.exit(1 if f else 0)
asyncio.run(main())
