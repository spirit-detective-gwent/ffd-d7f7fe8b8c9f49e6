"""GG-241 (Ernest t4769u; Issue #9 #7854347437): Masa fight balance + Raid Clock / Overtime guardrails.
Live checks in a fresh 390x844 touch Chapter 2 page, Masa's Lift Shutter fight (ctx.s2k === 's2_sh'):
  masa_balance_level6_stats          Masa 46-48 HP, Guard cap 5, Pallet Ram 6 pierce; 2 Bosozoku Raiders 12-13 HP, Guard cap 2; all 3 start together
  masa_balance_heat_reinforcement_cap Heat 0-1: no reinforcement. Heat 2-3: one reinforcement only after a Raider slot opens; never more than 3 standing
  masa_balance_alarm_breaker_payoff  Bike Bay Alarm Breaker drops Heat by 1-2 and cancels the Heat reinforcement; callout 'ALARM CUT - NO REINFORCEMENTS'
  masa_balance_overtime_bonus        Raid Clock counts down; past the schedule the HUD reads 'OVERTIME · BONUS LOST'; Overtime: Masa opens prepped
                                     (Forklift Rev buff + 2 Guard); on schedule: 0 Guard, no pre-rev, On-Schedule Bonus +yen and +Spirit on the victory card;
                                     no hidden +3 HP x Sirens sponge and no Heat / Siren HP bonus on Masa
Static checks read index.html for the same rules. Every failure is a hard FAIL."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path: sys.path.insert(0, HERE)
import bclib as B
import masa_pose as MP

STATE = "(function(grp,boss,ctx){fight(grp,boss,ctx);return 1})"

def static_rows(html):
    out = []
    def add(n, ok, info): out.append(('masa_balance', n, 'PASS' if ok else 'FAIL', info))
    m = re.search(r'"id":"d_ram","ch":"mb2_depot".*?"v":(\d+)', html)
    g = re.search(r'"color2":"#26140a","hp":56,"gcap":(\d+)', html)
    add('static_pallet_ram_6_and_masa_guard_cap_5', bool(m) and m.group(1) == '6' and bool(g) and g.group(1) == '5',
        {'pallet_ram': m and m.group(1), 'masa_gcap': g and g.group(1)})
    add('static_no_overtime_hp_sponge', "ctx.nsBonus = grp.map(function () { return 3 * n; })" not in html and 'GG-241: the hidden +3 HP per Siren Overtime sponge is gone' in html,
        'depot crews no longer get +3 HP per Siren')
    add('static_no_heat_hp_bonus_on_masa', 'hBon = hNow * 5 + n * 3' not in html and 'g.hp = (g.hp | 0) + c.liftHp' not in html,
        'no Heat x5 / Siren x3 HP bonus and no lift-crate HP on Masa')
    add('static_clock_does_not_raise_heat', "setRaidHeat(raidHeat() + 1, 'timer')" not in html, 'Raid Clock no longer adds Heat')
    blk = html.split('@@MBAL_BEGIN', 1)[-1].split('@@MBAL_END', 1)[0]
    add('static_balance_module_present', 'FFF_MBAL' in blk and 'OVERTIME \\u00b7 BONUS LOST' in blk and 'ALARM CUT \\u2014 NO REINFORCEMENTS' in blk
        and 'ON-SCHEDULE BONUS' in blk, 'FFF_MBAL module with Overtime HUD text, breaker callout and On-Schedule Bonus row')
    return out

READ = """JSON.stringify((function(){var b=FFF_UI.ST.b, c=FFF_UI.ST.story&&FFF_UI.ST.story.ctx, CD=window.CARD_DATA, ram=null;
 (CD.cards||[]).forEach(function(x){ if(x.id==='d_ram') ram=x; });
 return {grp:b.grp.map(function(s){return {ch:s.ch,hp:s.hp,max:s.max,guard:s.guard|0,gcap:s.gcap,buff:s.buff|0}}), joinIn:b.joinIn?{id:b.joinIn.id,done:!!b.joinIn.done}:null,
  standing:FFF_MBAL.standing(b), reinf:b.mbReinf|0, over:!!(c&&c.mbOver), heat:c&&c.mbHeat, cut:c&&c.mbCut, ram:ram&&{v:ram.v,pierce:!!ram.pierce}, lv:FFF_HPC.lv(), log:FFF_MBAL.log.slice()}})())"""

async def enter_masa(pg, heat=0, raid=None, breaker=False, sirens=0):
    await B.J(pg, MP.SET); await B.J(pg, "SAVE.hp=46; SAVE.sp=10; 1")
    if raid is not None:
        await B.J(pg, "(function(){var e=c2S().e; e.dp=e.dp||{}; e.dp.raidSec=%d; return 1})()" % raid)
    if sirens:
        await B.J(pg, "(function(){var e=c2S().e; e.ns=e.ns||{}; e.ns.sirens=%d; return 1})()" % sirens)
    if heat:
        await B.J(pg, "FFF_NS.setHeat(%d,'check');1" % heat)
    if breaker:
        await B.J(pg, "c2Go('dbike',[170,340,3]); if(typeof c2Pop==='function') c2Pop(); 1")
        await pg.wait_for_timeout(2500); await B.skipall(pg, 4); await B.J(pg, B.HUSH); await B.J(pg, B.FREEZE)
        await B.J(pg, "c2Act('dp_breaker');1")
        call = None
        for j in range(60):
            await pg.wait_for_timeout(400)
            c = await pg.evaluate("() => { var e=document.getElementById('mbCall'); return e ? e.innerText : null }")
            if c and call is None: call = c
            d = await pg.evaluate("() => { var d=document.getElementById('wdlg'); return !!(d&&d.classList.contains('on')) }")
            if d and j % 3 == 0:
                await pg.evaluate("()=>{var d=document.getElementById('wdlg');var b=d&&(d.querySelector('.bt button.hot')||d.querySelector('.bt button'));if(b)b.click()}")
            if call and await B.J(pg, "!!c2S().e.dp.brkCut"): break
        await pg.wait_for_timeout(600)
        hb = int(await B.J(pg, "FFF_NS.heat()"))
        enter_masa.breaker = {'callout': call, 'heat_after': hb}
        await B.J(pg, B.HUSH)
    await B.J(pg, "c2Go('dshut',[800,980,3]); if(typeof c2Pop==='function') c2Pop(); 1")
    for j in range(60):
        await pg.wait_for_timeout(600)
        if await B.J(pg, "!!ST.inGame"): break
        await MP.taps(pg)
    await pg.wait_for_timeout(2500)

async def hud_text(pg):
    return await pg.evaluate("() => { var t=document.querySelector('#dpHud .tm'); return t ? t.textContent : null }")

async def win_and_card(pg):
    yen0 = int(await B.J(pg, "SAVE.items|0"))
    await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(B.GK.END) + " + ')(' + w + ')')", 'true')
    card = None
    for j in range(150):
        await pg.wait_for_timeout(300)
        card = await pg.evaluate("() => { var m=document.querySelector('#rSub .mbBonus'); var r=document.getElementById('result'); return m ? {t:m.innerText, cls:r&&r.className} : null }")
        if card and 'cine' not in (card['cls'] or ''): break
        if not card or 'cine' in (card['cls'] or ''):
            if j % 2 == 0: await MP.taps(pg)
    for j in range(60):
        await MP.taps(pg); await pg.wait_for_timeout(500)
        if await B.J(pg, "!ST.inGame && !document.querySelector('#result.on')"): break
    await pg.wait_for_timeout(9000)
    return {'card': card and card['t'], 'yen_before': yen0, 'yen_after': int(await B.J(pg, "SAVE.items|0")), 'sp_after': int(await B.J(pg, "SAVE.sp|0")),
            'log': await pg.evaluate("() => window.FFF_MBAL.log.slice()")}

async def session(site, fn):
    from playwright.async_api import async_playwright
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await B.boot_ch2(p, site, errs)
        try:
            return await fn(pg)
        finally:
            await b.close(); srv.shutdown()

async def run(site, outd=None):
    rows = []
    def add(n, ok, info): rows.append(('masa_balance', n, 'PASS' if ok else 'FAIL', info))
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    rows += static_rows(html)

    async def base(pg):
        h0 = await hud_text_pre(pg)
        await enter_masa(pg, heat=0)
        r = await MP.jl(pg, READ)
        if outd: await pg.screenshot(path=os.path.join(outd, 'masa_balance_start_heat0.png'))
        w = await win_and_card(pg)
        return h0, r, w
    async def hud_text_pre(pg):
        await B.J(pg, MP.SET)
        await B.J(pg, "c2Go('dbike',[170,340,3]); if(typeof c2Pop==='function') c2Pop(); 1")
        await pg.wait_for_timeout(2500); await B.skipall(pg, 4); await B.J(pg, B.HUSH)
        return await hud_text(pg)
    try:
        h0, r, w = await session(site, base)
        g = r['grp']; masa = [s for s in g if s['ch'] == 'mb2_depot']; raid = [s for s in g if s['ch'] != 'mb2_depot']
        ok = (len(g) == 3 and len(masa) == 1 and len(raid) == 2 and 46 <= masa[0]['max'] <= 48 and masa[0]['gcap'] == 5
              and all(12 <= s['max'] <= 13 and s['gcap'] == 2 for s in raid) and r['ram'] and r['ram']['v'] == 6 and r['ram']['pierce']
              and not (r['joinIn'] and not r['joinIn']['done']))
        add('masa_balance_level6_stats', ok, {'start': g, 'pallet_ram': r['ram'], 'joinIn': r['joinIn'], 'hpc_level': r['lv']})
        add('masa_balance_heat01_no_reinforcement', r['reinf'] == 0, {'heat': r['heat'], 'reinforcement_queued': r['reinf']})
        card = w['card'] or ''
        okb = ('ON-SCHEDULE BONUS' in card and '+¥25' in card and '+5 Spirit' in card and w['yen_after'] - w['yen_before'] >= 25 and w['sp_after'] == 25
               and masa[0]['guard'] == 0 and masa[0]['buff'] == 0)
        add('masa_balance_onschedule_bonus', okb, {'card': card, 'yen': [w['yen_before'], w['yen_after']], 'spirit_after': w['sp_after'],
                                                 'masa_start_guard': masa[0]['guard'], 'masa_start_buff': masa[0]['buff'], 'log': w['log']})
        add('masa_balance_clock_countdown_hud', bool(h0) and re.match(r'^\d\d:\d\d$', h0 or '') is not None and h0.startswith('09:'), {'hud_clock': h0})
    except Exception as e:
        add('masa_balance_base_session', False, 'check crashed: ' + repr(e)[:200])

    async def ot(pg):
        await B.J(pg, MP.SET)
        await B.J(pg, "(function(){var e=c2S().e; e.dp=e.dp||{}; e.dp.raidSec=650; return 1})()")
        await B.J(pg, "c2Go('dbike',[170,340,3]); if(typeof c2Pop==='function') c2Pop(); 1")
        await pg.wait_for_timeout(2500); await B.skipall(pg, 4); await B.J(pg, B.HUSH)
        h = await hud_text(pg)
        if outd: await pg.screenshot(path=os.path.join(outd, 'masa_balance_overtime_hud.png'))
        await enter_masa(pg, heat=0, sirens=2)
        r = await MP.jl(pg, READ)
        if outd: await pg.screenshot(path=os.path.join(outd, 'masa_balance_overtime_start.png'))
        w = await win_and_card(pg)
        return h, r, w
    try:
        h, r, w = await session(site, ot)
        masa = [s for s in r['grp'] if s['ch'] == 'mb2_depot'][0]
        card = w['card'] or ''
        ok = (h == 'OVERTIME · BONUS LOST' and r['over'] and masa['guard'] == 2 and masa['buff'] >= 2 and 46 <= masa['max'] <= 48
              and all(s['max'] <= 13 for s in r['grp'] if s['ch'] != 'mb2_depot') and 'BONUS LOST' in card and w['sp_after'] == 20
              and w['yen_after'] - w['yen_before'] < 25)
        add('masa_balance_overtime_bonus', ok, {'hud': h, 'overtime': r['over'], 'masa': masa, 'grp': r['grp'], 'card': card,
                                              'yen': [w['yen_before'], w['yen_after']], 'spirit_after': w['sp_after']})
    except Exception as e:
        add('masa_balance_overtime_bonus', False, 'check crashed: ' + repr(e)[:200])

    async def heat3(pg):
        await enter_masa(pg, heat=3)
        r0 = await MP.jl(pg, READ)
        await B.J(pg, "(function(){var b=FFF_UI.ST.b;var x=b.grp.filter(function(s){return /^c2_boso/.test(s.ch)})[0]; x.hp=0; return 1})()")
        ri = await B.J(pg, "FFF_MBAL.dueReinf(FFF_UI.ST.b)"); ri = None if ri in (None, 'null') else int(ri)
        r1 = await MP.jl(pg, READ)
        ri2 = await B.J(pg, "FFF_MBAL.dueReinf(FFF_UI.ST.b)"); ri2 = None if ri2 in (None, 'null') else int(ri2)
        r2 = await MP.jl(pg, READ)
        if outd: await pg.screenshot(path=os.path.join(outd, 'masa_balance_heat3_reinforcement.png'))
        return r0, ri, r1, ri2, r2
    try:
        r0, ri, r1, ri2, r2 = await session(site, heat3)
        ok = (len(r0['grp']) == 3 and r0['standing'] == 3 and r0['reinf'] == 1 and ri == 1 and r1['standing'] == 3 and len(r1['grp']) == 3
              and ri2 is None and r2['standing'] <= 3 and all(s['max'] == 47 for s in r0['grp'] if s['ch'] == 'mb2_depot'))
        add('masa_balance_heat_reinforcement_cap', ok, {'heat': r0['heat'], 'start_count': len(r0['grp']), 'queued': r0['reinf'], 'slot_filled': ri,
                                                      'standing_after': r1['standing'], 'second_reinforcement': ri2, 'standing_final': r2['standing']})
    except Exception as e:
        add('masa_balance_heat_reinforcement_cap', False, 'check crashed: ' + repr(e)[:200])

    async def brk(pg):
        await enter_masa(pg, heat=3, breaker=True)
        r = await MP.jl(pg, READ)
        await B.J(pg, "(function(){var b=FFF_UI.ST.b;var x=b.grp.filter(function(s){return /^c2_boso/.test(s.ch)})[0]; x.hp=0; return 1})()")
        ri = await B.J(pg, "FFF_MBAL.dueReinf(FFF_UI.ST.b)"); ri = None if ri in (None, 'null') else int(ri)
        return getattr(enter_masa, 'breaker', {}), r, ri
    try:
        bi, r, ri = await session(site, brk)
        call = bi.get('callout') or ''
        ok = ('ALARM CUT — NO REINFORCEMENTS' in call and bi.get('heat_after') in (1, 2) and r['reinf'] == 0 and r['cut'] == 1 and ri is None)
        add('masa_balance_alarm_breaker_payoff', ok, {'heat_before': 3, 'heat_after': bi.get('heat_after'), 'callout': call, 'reinforcement_queued': r['reinf'],
                                                    'reinforcement_after_slot_opened': ri})
    except Exception as e:
        add('masa_balance_alarm_breaker_payoff', False, 'check crashed: ' + repr(e)[:200])
    return rows

if __name__ == '__main__':
    import asyncio
    site = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(HERE, '..', '..'))
    rs = asyncio.run(run(site, sys.argv[2] if len(sys.argv) > 2 else None))
    for r in rs: print(r[2], r[1], json.dumps(r[3])[:400])
    nf = sum(1 for r in rs if r[2] == 'FAIL'); print('masa_balance rows', len(rs), 'fails', nf); sys.exit(1 if nf else 0)
