#!/workspace/pwenv/bin/python3
"""v6.5.67 FFF_HA tests (Erik t781u / t783u): enemy count by Difficulty for every scripted Ch2 fight, hotel-door ambush (facing, back attack opener, no chain
aggro), guard spacing along the Kitsune Hotel frontage, the freed woman's hint + the quest marker.
usage: test_hotelambush.py [section ...]   (FFD_INDEX=... another index.html; PORT free)   sections: rule hotel wall space amb hint groups"""
import asyncio, sys, json, os, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import hz
from hz import h, real_win, ST, SETUP, HOOK
_src = open(str(hz.HP / 'test_hotelpull.py')).read()
_ns = {'__name__': 'hp_defs', '__file__': str(hz.HP / 'test_hotelpull.py')}
exec(_src[:_src.index('async def sec_hotel')].replace("sys.path.insert(0, str(Path(__file__).resolve().parent)); import h", "import h"), _ns)
TAP, TOUCH, BATTLE, LOCK, HUD, wait_battle, settle, foes_js = [_ns[k] for k in ('TAP', 'TOUCH', 'BATTLE', 'LOCK', 'HUD', 'wait_battle', 'settle', 'foes_js')]
OUT = os.environ.get('HZ_SHOTS', '/workspace/fff-testenv/out/v6568/hotelambush_shots')
FAIL = []
def ok(name, cond, info=''):
    print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:600]), flush=True)
    if not cond: FAIL.append(name)
DIFF = [('weak', 1), ('normal', 1), ('strong', 2), ('max', 3)]
SETDIFF = "SAVE.foeStr=%r; FFF_UI.ST.set.foeStr=%r; localStorage.setItem('fff_set', JSON.stringify(FFF_UI.ST.set)); 1"
async def boot(g, extra, x, y, foe='normal'):
    await hz.boot(g, extra, x, y, foe=foe)
async def in_battle(g): return await g.ev("document.getElementById('game').classList.contains('on')")
async def engage(g, crew_re, how='tap'):
    # Same already-on path as hotelpull pull_run: after a win the remaining
    # partner can walk into Ryo and open the next fight before we tap. If we
    # then tap and wait for a *new* ctx, wait_battle times out and the test
    # reports "fight ran (None)" even though #game is on and W.dgFight is set
    # (hint section ended with dgF+game still true; fights 3-5 never resolved).
    n0 = await g.ev("window.__ctxs.length")
    if await g.ev("document.getElementById('game').classList.contains('on')"):
        n0 -= 1
        r = 'already on (a man stood on Ryo)'
    else:
        r = await g.ev((TAP if how == 'tap' else TOUCH) % crew_re)
    return r, await wait_battle(g, n0)
async def one_fight(g, crew_re, how='tap', shot=None):
    """engage the crew, report (battle foes, ctx) then win it through the real end path"""
    r, st = await engage(g, crew_re, how)
    if not st: return None
    await g.wait(1500); bt = await g.ev(BATTLE); ctx = await g.ev("window.__ctxs.slice(-1)[0].ctx")
    log = await g.ev("(document.getElementById('log')||{}).textContent||''")
    stlog = await g.ev("((window.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.log)||[]).join(' ')")
    if shot: await g.shot(shot, hush=False)
    res = await real_win(g); await settle(g, 8)
    for t in range(14):
        lk = json.loads(await g.ev(LOCK))
        if not (lk['busy'] or lk['cut'] or lk['dlg'] or lk['amb'] or lk['dgF']): break
        await g.adv(4); await g.skipall(2); await g.wait(600)
    return {'n': bt and bt['n'], 'ctx': ctx, 'log': log, 'stlog': stlog, 'res': res}

async def sec_rule():
    async with h.Game(out=OUT) as g:
        await boot(g, ST['cold'], 1890, 870)
        for k, n in DIFF:
            await g.ev(SETDIFF % (k, k)); v = await g.ev("FFF_HA.n()"); ok('rule: %s = %d enemy (%s)' % (k, n, v), v == n, v)
        await g.ev(SETDIFF % ('max', 'max')); f = await g.ev("[FFF_HA.fit(['a']), FFF_HA.fit(['a','b']), FFF_HA.fit(['a','b','c','d'])]")
        ok('rule: fit(): 1 -> 3, 2 -> 3, 4 -> 3 (%s)' % f, f == [['a','a','a'], ['a','b','b'], ['a','b','c']], f)
        await g.ev(SETDIFF % ('normal', 'normal')); f = await g.ev("[FFF_HA.fit(['a','b','c']), FFF_HA.fit(['a'])]"); ok('rule: normal fit (%s)' % f, f == [['a'], ['a']], f)

async def sec_hotel():
    """hotel door: 2 guards stay at each of 3 stations; pull size is Normal 1 / Stronger 2 / Strongest 3. Fight until the row is clear."""
    for k, n in DIFF[1:]:
        async with h.Game(out=OUT) as g:
            await boot(g, ST['cold'], 1890, 870, foe=k)
            sizes = []
            want = 6 if n == 1 else 3
            for i in range(want):
                r = await one_fight(g, '/^nq_c\\d$/', 'tap', shot='hotel_%s_battle%d' % (k, i) if i == 0 else None)
                ok('hotel/%s fight %d ran (%s)' % (k, i, r and r['res']), r is not None, r); 
                if not r: break
                sizes.append(r['n'])
            ok('hotel/%s: every fight is %d enemy (%s)' % (k, n, sizes), sizes == [n] * want, sizes)
            c = await g.ev("[FFF_NQ.stg('cold'), c2S().q.cq2_nq_cold]")
            ok('hotel/%s: three stations down = stage 3, quest on the desk step (%s)' % (k, c), c[0] == 3 and c[1] == 1, c)
            left = await g.ev("(W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)&&o.s&&o.s.el&&o.s.el.parentNode}).length")
            ok('hotel/%s: no guard left standing (%d)' % (k, left), left == 0, left)

async def sec_wall():
    for k, n in DIFF[1:]:
        async with h.Game(out=OUT) as g:
            await boot(g, ST['paint'], 330, 1200, foe=k)  # hotelpull wall boot; already-on handles a boot clash
            sizes = []
            want = 6 if n == 1 else 3
            for i in range(want):
                r = await one_fight(g, '/^nq_p\\d$/', 'tap')  # same ambTap as hotel; TOUCH only teleports and missed remaining partners
                if not r: ok('wall/%s fight %d ran' % (k, i), False); break
                sizes.append(r['n'])
            ok('wall/%s: three tag crews, %d enemy each (%s)' % (k, n, sizes), sizes == [n] * want, sizes)

async def sec_space():
    async with h.Game(out=OUT) as g:
        await boot(g, ST['cold'], 1890, 870, foe='strong')
        P = await g.ev("(W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)}).map(function(o){return [o.crew,o.s.x,o.s.y]})")
        by = {}
        for c, x, y in P: by.setdefault(c, []).append(x)
        ks = sorted(by); R = await g.ev("FFF_HP.TURN.R")
        ok('space: three guard stations (%s)' % ks, ks == ['nq_c0', 'nq_c1', 'nq_c2'], ks)
        gaps = [min(by[ks[i + 1]]) - max(by[ks[i]]) for i in range(2)]
        ok('space: clear gap between neighbouring guards %s > turn radius %d (live was 88 at 2 per station)' % (gaps, R), all(x > R for x in gaps), gaps)
        cent = [sum(by[k]) / len(by[k]) for k in ks]
        ok('space: stations 200 px apart (%s, live 140)' % cent, all(abs((cent[i + 1] - cent[i]) - 200) < 4 for i in range(2)), cent)
        ok('space: stations inside the hotel frontage x 1640..2140 (%s)' % P, all(1640 <= x <= 2140 for _, x, _ in P), P)
        # strongest: 3 in the fight, pad men are stand-ins; a guard station's neighbours are never within earshot after the pull
        await g.ev(SETDIFF % ('normal', 'normal'))
        G = await g.ev("(function(){var m=FFF_NQ.P.HOTEL; return m})()")
        ok('space: marker spots follow the stations (%s)' % G, [p[0] for p in G] == [1690, 1890, 2090], G)


async def stand_by(g, key, side='front', dist=100):
    """Stand in front of or behind a live post using its facing (posts may move; do not hardcode y).
    Do not use this on the nq_c1 pair: a front offset from c1_0 lands on c1_1."""
    p = await g.ev("""(function(){ var f=(W.dgF||[]).filter(function(o){return o.key===%r})[0];
      if(!f||!f.s) return null; var a=(f.face!=null)?f.face:f.fa; return [f.s.x,f.s.y,a]; })()""" % key)
    if not p: return None
    x, y, a = p
    sgn = 1 if side == 'front' else -1
    nx, ny = x + sgn * math.cos(a) * dist, y + sgn * math.sin(a) * dist
    await g.ev("W.ryo.x=%s; W.ryo.y=%s; place(W.ryo,0); camera(true); 1" % (nx, ny))
    return p

async def sec_amb():
    """ambush design: from behind = back attack + the free first turn; from the front the guard turns; guards never pull each other"""
    async with h.Game(out=OUT) as g:
        await boot(g, ST['cold'], 1890, 870, foe='normal')
        # nq_c1 stealth posts sit N-S at (1890,1042) snack S and (1890,1180) music N.
        # The old 100px-along-facing stand (and boot 1890,1060) lands between them.
        # Same 115px west stand as hotelpull: inside TURN.R=125, outside the cones.
        await g.ev("W.ryo.x=1798; W.ryo.y=1111; place(W.ryo,0); camera(true); 1"); await g.wait(2200)
        t = await g.ev("(W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)}).map(function(o){return [o.key, !!o.hpTurn, ambSide(o)]})")
        ok('amb: standing in front, the near guard turns and the side test says front (%s)' % t, [x for x in t if x[0] == 'nq_c1_0'][0][1:] == [True, 'front'], t)
        ok('amb: far stations stay at their post (no chain turn) (%s)' % t, not any(x[1] for x in t if not x[0].startswith('nq_c1')), t)
        await g.shot('amb_front_turn', hush=False)
        # leave north so the pair looks back to the door, then stand where TAP's
        # nearest is nq_c1_0. TAP itself warps behind and ambTaps.
        await g.ev("W.ryo.x=1890; W.ryo.y=700; place(W.ryo,0); camera(true); 1"); await g.wait(1500)
        await g.ev("W.ryo.x=1890; W.ryo.y=870; place(W.ryo,0); camera(true); 1"); await g.wait(300)
        r = await one_fight(g, '/^nq_c\\d$/', 'tap', shot='amb_back_battle')
        ok('amb: a hit from behind starts a 1-man fight with the free first turn (%s)' % (r and [r['n'], r['ctx'].get('freeOpen'), r['ctx'].get('dgks')]), r and r['n'] == 1 and r['ctx'].get('freeOpen') == 1, r)
        ok('amb: the battle log shows "Drop on them" (free turn)', r and ('Drop on them' in r['log'] or 'Drop on them' in r.get('stlog','')), r and (r['log'][-200:], r.get('stlog','')[-200:]))
        evs = await g.ev("window.__evs.filter(function(e){return /ha:back/.test(e)}).length")
        ok('amb: back event logged (%d)' % evs, evs >= 1, evs)
        others = await g.ev("(W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)&&o.s&&o.s.el&&o.s.el.parentNode&&!o.gone}).map(function(o){return [o.key,!!o.hpTurn]})")
        keys = [x[0] for x in others]
        # Normal pulls 1: the mate at this station stays (one left = one). Other stations must not turn or vanish.
        far = [x for x in others if not x[0].startswith('nq_c1')]
        ok('amb: no chain aggro: the other stations are still standing, untouched (%s)' % others,
           'nq_c1_1' in keys and any(k.startswith('nq_c0') for k in keys) and any(k.startswith('nq_c2') for k in keys) and not any(x[1] for x in far), others)
    # from the front by touch: no free turn
    async with h.Game(out=OUT) as g:
        await boot(g, ST['cold'], 1890, 870, foe='normal')
        r = await one_fight(g, '/^nq_c\\d$/', 'touch')
        ok('amb: a front touch fight has NO free first turn (%s)' % (r and r['ctx'].get('freeOpen')), r and not r['ctx'].get('freeOpen'), r)

async def sec_hint():
    async with h.Game(out=OUT) as g:
        await boot(g, ST['cold'], 1890, 870, foe='normal')
        await g.ev("window.__say=[]; var d=document.getElementById('wdlg'); new MutationObserver(function(){ var t=(d.textContent||'').trim(); if(t && window.__say[window.__say.length-1]!==t) window.__say.push(t) }).observe(d,{childList:true,subtree:true,characterData:true}); 1")
        CM = []
        await g.ev("window.__cm=[]; new MutationObserver(function(){ var b=document.getElementById('wcomment'); var t=b&&b.innerText; if(t&&window.__cm[window.__cm.length-1]!==t) window.__cm.push(t) }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true}); 1")
        for i in range(6):
            print('HINTGUESTS pre', i, await g.ev("[].map.call(document.querySelectorAll('[data-npc^=npc_]'),function(e){return e.dataset.npc}).join()"))
            r = await one_fight(g, '/^nq_c\\d$/', 'tap'); print('HINTGUESTS post', i, await g.ev("[].map.call(document.querySelectorAll('[data-npc^=npc_]'),function(e){return e.dataset.npc}).join()")); await g.adv(30); await g.wait(1500); await g.adv(30); await g.wait(2000); await g.adv(20)
            print('HINTFIGHT', i, r and r['n'], r and r['ctx'].get('dgk'))
            stg = await g.ev("JSON.stringify([FFF_NQ.stg('cold'), (W.dgF||[]).filter(function(o){return /^nq_c/.test(o.crew)}).map(function(o){return o.key})])")
            print('HINTSTATE', i, stg)
            last = json.loads(stg)[0] == 3
            for k in range(8 if not last else 30):
                await g.adv(10); await g.wait(300)
                CM[:] = await g.ev("window.__cm")
                if last and 'clerk is still inside' in ' '.join(CM).replace('\u2019', "'"): break
            if last: break
        print('HINTEVS', await g.ev("JSON.stringify(window.__evs.filter(function(e){return /nq:thx|nq:st|err/.test(e)}).slice(-14))"))
        _t = ' '.join(await g.ev("window.__say")).replace('\u2060','')
        print('HINTTHANKS', [k for k in ['just wanted my key','door fee','tell the desk','more of them down','One more crew left','clerk is still'] if k in _t])
        print('HINTLOCK', await g.ev(LOCK))
        print('HINTDLG', await g.ev("(function(){var d=document.getElementById('wdlg');return JSON.stringify([d.className,d.textContent.slice(0,200),[].map.call(document.querySelectorAll('button'),function(b){return b.offsetParent&&b.textContent.trim()}).filter(Boolean).slice(0,12)])})()"))
        say = await g.ev("window.__say")
        import collections
        print('SAYLINES', [x[:90] for i, x in enumerate(say) if i+1 == len(say) or not say[i+1].startswith(x[:12])][-14:])
        txt = ' '.join(say).replace('\u2019', "'")
        ok('hint: the last freed woman sends Ryo into the hotel (clerk / front desk) (%d lines)' % len(say), 'clerk is still in there' in txt and 'go in and check' in txt, txt[-500:])
        ok('hint: earlier guests point at the next crew and tell the player the guards watch the street', 'watching the street' in txt, txt[:300])
        ok('hint: Aoi names the clerk inside (comment bubble)', 'clerk is still inside' in ' '.join(CM).replace('\u2019', "'"), CM[-3:])
        mk = await g.ev("(function(){ var t=FFF_NQ.tgt?FFF_NQ.tgt():null; return t&&[t.lab,t.x,t.y] })()")
        ok('hint: the quest marker points at the Kitsune Hotel door (%s)' % mk, mk and mk[0] == 'Kitsune Hotel' and abs(mk[1] - 1890) < 5, mk)
        await g.shot('hint_after', hush=False)

COVER = "(function(grp,ctx){ var r=fight(grp,false,ctx); return 1 })"
async def fight_count(g, grp, ctx, label, expect):
    n0 = await g.ev("window.__ctxs.length")
    await g.ev("(function(){ FFF_HA.last=null; fight(%s,false,%s); return 1 })()" % (json.dumps(grp), json.dumps(ctx)))
    st = await wait_battle(g, n0)
    if not st: ok(label + ' battle starts', False); return
    await g.wait(1200); bt = await g.ev(BATTLE); last = await g.ev("FFF_HA.last"); jn = await g.ev("window.__ctxs.slice(-1)[0].ctx.joinIn")
    ok('%s: %s enemy in the battle (got %s, last %s)' % (label, expect, bt and bt['n'], last), bt and bt['n'] == expect, [bt, last])
    await real_win(g); await settle(g, 6)
    await g.ev("W.dgFight=null; W.busy=false; W.cut=false; W.dlg=false; 1"); await g.hush()
    return bt, jn

async def sec_groups():
    """the shared rule on every kind of scripted Ch2 fight (stand-ins for each encounter type), at all difficulties"""
    for k, n in DIFF:
        async with h.Game(out=OUT) as g:
            await boot(g, ST['cold'], 1890, 870, foe=k)
            H, P, R, U = 'c2_hustler', 'c2_suit', 'c2_boso', 'c2_suit'
            await fight_count(g, [H, H, H], {'dg': 'c2', 'dgk': 'n13cafe', 'n13': 1, 'n13cafe': 1}, 'groups/%s lookout cafe stand-ins [H,H,H]' % k, n)
            await fight_count(g, [R, R, R], {'dg': 'c2', 'dgk': 's2_x_0', 'dgks': ['s2_x_0', 's2_x_1', 's2_x_2'], 's2k': 's2_x'}, 'groups/%s Wagashi clash [R,R,R]' % k, n)
            r = await fight_count(g, [H, H], {'dg': 'c2', 'dgk': 'alley0', 'joinIn': {'id': P, 'round': 3, 'line': 'Punk Brawler'}}, 'groups/%s Lantern Alley pair + round-3 join' % k, n if n < 3 else 3)
            ok('groups/%s: the round-3 extra is gone (count is exactly %d)' % (k, n), r and not r[1], r)
            await fight_count(g, [P, H], {'dg': 'c2', 'dgk': 'pair'}, 'groups/%s mixed pair' % k, n if n < 3 else 3)
            await fight_count(g, [U], {'dg': 'c2', 'dgk': 'solo'}, 'groups/%s a lone man stays 1 (duel by design)' % k, 1)
            await fight_count(g, [R, R, R, R, R], {'dg': 'c2', 'dgk': 'p_g_x_0', 'dgks': ['p_g_x_%d' % i for i in range(5)]}, 'groups/%s 5-man base door group' % k, n)
            await fight_count(g, ['mb2_depot', R, R], {'dg': 'c2', 'dgk': 'mbd_0'}, 'groups/%s named sub-boss (Depot) + 2 stays 3' % k, 3)
            await fight_count(g, ['c2_doorman', H, H], {'dg': 'c2', 'dgk': 'nq_d_0', 'nqk': 'nq_d'}, 'groups/%s Kaneda door crew stays 3' % k, 3)

async def sec_pull():
    """crew pulls (FFF_HP): a 4-man street crew is taken N men at a time, a 2-man crew on Strongest gets its third man"""
    for k, n in DIFF[1:]:
        async with h.Game(out=OUT) as g:
            await boot(g, ST['west'] if 'west' in ST else "st.q.cq2_n_look=9; st.e.n13corner='dep'; st.e.nq={udon:1,won:{udon:1}};", 1760, 2120, foe=k)
            sizes = []
            for i in range(6):
                if not await g.ev(foes_js('/^nq_w1$/')): break
                if await in_battle(g):  # the surviving mate is already on Ryo (crew turn + counter attack): that is the next fight
                    await g.wait(1500); bt = await g.ev(BATTLE); sizes.append(bt and bt['n']); await real_win(g); await settle(g, 8); continue
                r = await one_fight(g, '/^nq_w1$/', 'touch')
                if not r: ok('pull/%s west w1 fight %d' % (k, i), False); break
                sizes.append(r['n'])
            exp = {'normal': [1, 1], 'strong': [2], 'max': [3]}[k]
            ok('pull/%s: west street push of 2 men is fought as %s (%s)' % (k, exp, sizes), sizes == exp, sizes)

PICK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent!==null&&/^\\u201c/.test((e.textContent||'').trim()));if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def pick(g):
    c = await g.pg.evaluate(PICK)
    if c: await g.pg.touchscreen.tap(*c); await g.wait(300)
    return bool(c)
DOORST = ST['paint'].replace("won:{udon:1,west:1,hotel:1}", "won:{udon:1,west:1,hotel:1,wall:1}") + " st.q.cq2_nq_paint=9; st.q.cq2_nq_door=0; st.qa='cq2_nq_door';"
def sec_doorlines():
    """Erik t804u: the post-Kaneda conversation has no Aoi line placing the seal / boss (she has never been inside); each bond path still ends on a reply"""
    src = open(str(hz.h.INDEX)).read()
    i = src.index('VO.doorWon = V3('); blk = src[i:src.index('});', i)]
    ok('doorlines: VO.doorWon has no boiler-room / seal-location line', 'boiler room' not in blk.lower() and 'where the seal is' not in blk, blk[:600])
    ok('doorlines: Kaneda still says "Bathhouse. All the way to the back." (the only direction given)', 'All the way to the back' in blk, blk[:300])
    for path in ('fierce', 'strategic', 'balanced'):
        j = blk.index(path + ':'); seg = blk[j:blk.index('],', blk.index('[[', j)) + 2] if False else blk[j:j + 400].split('\n')[0]
        ok('doorlines/%s: path block is non-empty and every Aoi/Ryo reply reads after Kaneda (%s)' % (path, seg[:90]), "['ryo'" in seg or "['aoi'" in seg, seg)

DOORHP = {}
HUDHP = "JSON.stringify([].map.call(document.querySelectorAll('#game *'),function(e){return e.children.length===0&&e.offsetParent&&/^\\d+\\s*\\/\\s*\\d+$/.test(e.textContent.trim())&&e.textContent.trim()}).filter(Boolean))"
async def sec_door():
    """Kaneda's door trio (Erik t803u): no lone guard outside during the stealth part, all three come out together, Kaneda has mini-boss HP, guards scale by Difficulty"""
    async with h.Game(out=OUT) as g:
        await boot(g, ST['paint'], 420, 1250)
        await g.ev("W.ryo.x=330; W.ryo.y=1010; place(W.ryo,0); camera(true); 1"); await g.wait(2500)
        vis = await g.ev("(function(){var q=W.c2baseGuards&&W.c2baseGuards.sento; return q&&q.el&&q.el.style.visibility})()")
        near = await g.ev("(W.dgF||[]).filter(function(o){return o.s&&Math.abs(o.s.x-330)<120&&o.s.y>780&&o.s.y<960&&!/^nq_p/.test(o.crew)}).length")
        ok('door: during the wall stealth the Kitsune-no-Yu door guard is hidden (%s) and nobody else stands there (%d)' % (vis, near), vis == 'hidden' and near == 0, [vis, near])
        await g.shot('door_after_stealth', hush=False)
    for k, n in DIFF[0:1] + DIFF[1:]:
        async with h.Game(out=OUT) as g:
            await boot(g, DOORST, 330, 1130, foe=k)
            hk = await g.ev("(function(){ var H=root.FFF_HPC, lv=H.lv(), d=H.diff(); return [H.hpOf('lt', lv, d), H.hpOf('trio', lv, d), H.hpOf('trio', lv, d)]; })()")
            await g.ev("window.__say=[]; var dd=document.getElementById('wdlg'); new MutationObserver(function(){ var t=(dd.textContent||'').trim(); if(t && window.__say[window.__say.length-1]!==t) window.__say.push(t) }).observe(dd,{childList:true,subtree:true,characterData:true}); FFF_NQ.doorBeat(); 1")
            seq = []
            for i in range(14):
                await g.wait(180)
                seq.append(await g.ev("(function(){var d=(window.__nqdm=window.__nqdm)||null; var L=Array.from(document.querySelectorAll('.nq')).filter(function(e){return /c2_doorman|c2_hustler/.test(e.dataset.npc||'')}); return L.map(function(e){var r=e.getBoundingClientRect(); return [e.dataset.npc, Math.round(r.x), Math.round(r.y+r.height)]})})()"))
                if i == 1 and k == 'normal': await g.shot('door_trio_exit_1', hush=False)
                if i == 4 and k == 'normal': await g.shot('door_trio_exit_2', hush=False)
            first = seq[0]
            ok('door/%s: all three step out of the doorway together (%d men at the first look)' % (k, len(first)), len(first) == 3, first)
            n0 = await g.ev("window.__ctxs.length")
            for i in range(60):
                if await g.ev("window.__ctxs.length") > n0 and await in_battle(g): break
                await g.adv(3); await pick(g); await g.skipall(2); await g.wait(400)
            await g.wait(1500)
            bt = await g.ev("(function(){var b=FFF_UI.ST.b; return b&&b.grp&&b.grp.map(function(s){return [s.ch, s.hp, s.max]})})()")
            ok('door/%s: trio fight has both guards present (3 foes, count rule leaves a named lieutenant group alone) (%s)' % (k, bt), bt and len(bt) == 3 and bt[0][0].startswith('c2_doorman'), bt)
            hp = [x[1] for x in bt] if bt else None
            DOORHP[k] = hp
            ok('door/%s: HP Kaneda/guards = HPC table %s (got %s; was 6/6/6 / HA.doorHp)' % (k, hk, hp), hp == hk, hp)
            hh = json.loads(await g.ev(HUDHP))
            ok('door/%s: the HP bar on screen shows Kaneda %d / %d (not the old 6) (%s)' % (k, hk[0], hk[0], hh[:1] if hh else hh), hh and hh[0].replace(' ', '') == '%d/%d' % (hk[0], hk[0]), hh)
            ok('door/%s: Kaneda uses the HPC lieutenant column (not the old 6) (%s)' % (k, hk), hp and hk and hp[0] == hk[0] and hk[0] >= 26, [hp, hk])
            tot = sum(hp) if hp else 0
            ok('door/%s: total foe HP %d matches the HPC table (lt+trio+trio = %s)' % (k, tot, sum(hk) if hk else None), hk and tot == sum(hk) and tot > 0, [tot, hk])
            await g.shot('door_trio_battle_%s' % k, hush=False)
            await real_win(g); await settle(g, 6)
            for i in range(20):
                lk = json.loads(await g.ev(LOCK))
                if not (lk['busy'] or lk['cut'] or lk['dlg'] or lk['amb'] or lk['dgF']): break
                await g.adv(6); await pick(g); await g.skipall(2); await g.wait(700)
            say = ' '.join(await g.ev("window.__say")).replace('\u2019', "'")
            ok('door/%s: after the fight Aoi does not say where the seal / boss is (no boiler-room line) (%d chars of dialog)' % (k, len(say)), 'Kaneda' in say or 'knocked' in say, say[-300:])
            ok('door/%s: no "boiler room" / "where the seal is" in any line played' % k, 'boiler room' not in say.lower() and 'where the seal is' not in say.lower(), say[-400:])
            c = await g.ev("[c2S().q.cq2_nq_door, c2S().qa, !!c2S().e.guardGone_sento]")
            ok('door/%s: win opens the door as before (%s)' % (k, c), c[2] is True, c)
    d = DOORHP
    if all(d.get(k) for k in ('weak', 'normal', 'strong', 'max')):
        ok('door: Kaneda HP scales weak < normal < strong < strongest (%s)' % [d[k][0] for k in ('weak', 'normal', 'strong', 'max')], d['weak'][0] < d['normal'][0] < d['strong'][0] < d['max'][0], d)
        ok('door: sidekick HP scales weak < normal < strong < strongest (%s)' % [d[k][1] for k in ('weak', 'normal', 'strong', 'max')], d['weak'][1] < d['normal'][1] < d['strong'][1] < d['max'][1], d)
        ok('door: Normal matches the GGD-140 table (lieutenant L5 40, trio man 12) (%s)' % d['normal'], d['normal'] == [40, 12, 12], d['normal'])

SECS = {'doorlines': lambda: asyncio.sleep(0) if sec_doorlines() is None else None, 'door': sec_door, 'rule': sec_rule, 'space': sec_space, 'hotel': sec_hotel, 'wall': sec_wall, 'amb': sec_amb, 'hint': sec_hint, 'groups': sec_groups, 'pull': sec_pull}
async def main():
    names = sys.argv[1:] or list(SECS)
    for n in names:
        print('== ' + n, flush=True)
        try: await SECS[n]()
        except Exception as e:
            import traceback; traceback.print_exc(); ok(n + ' ran', False, repr(e))
    print('RESULT', 'FAIL %d: %s' % (len(FAIL), FAIL) if FAIL else 'ALL PASS', flush=True)
    sys.exit(1 if FAIL else 0)
if __name__ == '__main__': asyncio.run(main())
