"""sun1-faculty: a fresh full walkthrough of the built annex the way a player does it (real paths, real tag taps, enemies live).
Fights that start are noted and won through dgAfter so the walk can go on. -> /workspace/sun1/shots/faculty/walk2/"""
import asyncio, json, sys
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
OUT = '/workspace/sun1/shots/faculty/walk2/'; LOG = []; N = [0]
def note(s): LOG.append(s); print(s, flush=True)
async def shot(pg, name, wait=300):
    await pg.wait_for_timeout(wait); N[0] += 1; fn = '%02d_%s.png' % (N[0], name); await pg.screenshot(path=OUT + fn); note('shot ' + fn)
FIGHT = "!!W.dgFight || /on/.test((document.getElementById('battle')||{}).className||'')"
async def fightcheck(pg, where):
    if await J(pg, FIGHT):
        await shot(pg, 'fight_' + where, 200)
        k = await J(pg, "W.dgFight&&W.dgFight.key||''"); note('FIGHT started at %s (%s); resolving as a win' % (where, k))
        await J(pg, "(function(){try{var k=W.dgFight&&W.dgFight.key;if(typeof battleEnd==='function'){}dgAfter(true,{ctx:{dg:'staff',dgk:k}})}catch(e){}return 1})()")
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH); await pg.wait_for_timeout(800)
        return True
    return False
async def walk(pg, x, y, where, t=8000):
    await J(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return p?p.length:-1})()" % (x, y))
    for _ in range(t // 250):
        await pg.wait_for_timeout(250)
        if await fightcheck(pg, where): return False
        if await J(pg, "!W.path||!W.path.length"): return True
    return True
async def tap_tag(pg, key_rx, where):
    tags = await J(pg, TAGS); t = [x for x in tags if __import__('re').search(key_rx, x['key'])]
    if not t: note('no tag %s at %s; tags=%s' % (key_rx, where, [x['key'] for x in tags])); return False
    t = t[0]
    if t['r'] and 0 < t['r'][0] < 390 and 60 < t['r'][1] < 844: await pg.touchscreen.tap(t['r'][0], t['r'][1])
    else: await J(pg, "(function(){var t=(W.tagL||[]).find(function(t){return t.key==='%s'});return String(tagTap(t))})()" % t['key'])
    for i in range(40):
        await pg.wait_for_timeout(250)
        if await fightcheck(pg, where): return False
        if i > 3 and await J(pg, "(!W.path||!W.path.length)&&!W.arrive"): break
    return True
async def adv(pg, n=10):
    for _ in range(n):
        await pg.wait_for_timeout(500)
        if not (await J(pg, BUB))['dlgOn']: return
        await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&!/Auto/.test(e.textContent)})[0];if(b)b.click();else d.click();return 1})()")
async def door(pg, rx, where):
    tags = await J(pg, TAGS); d = [x for x in tags if __import__('re').search(rx, x['key'])]
    room0 = await J(pg, "W.inside&&W.inside.id")
    if d: await tap_tag(pg, rx, where)
    else:
        sid = rx.split(':')[-1].strip('$'); note('door %s has no tag at %s; using dgAct' % (rx, where)); await J(pg, "dgAct('%s');1" % sid)
    for _ in range(12):
        await pg.wait_for_timeout(300)
        if await J(pg, "W.inside&&W.inside.id") != room0: break
    await pg.wait_for_timeout(600)
    note('door %s: %s -> %s' % (rx, room0, await J(pg, "W.inside&&W.inside.id")))
async def main():
    ROOT = '/workspace/fff-testenv/live'; port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib'])  # just got Sota's key
        await J(pg, "(function(){var e0=FFF_UI.ev;root.__evl=[];FFF_UI.ev=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};return 1})()")
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0]-60;W.ryo.y=e.out[1]+40;place(W.ryo,0);camera(true);return 1})()")
        await shot(pg, 'staffwalk_west_door', 800)
        e = await J(pg, "JSON.stringify(entOf('staff_w').at)")
        await walk(pg, e[0] + 10, e[1], 'staffwalk')
        for _ in range(16):
            await pg.wait_for_timeout(300)
            if await J(pg, "!!W.inside"): break
        await shot(pg, 'enter_key_turns', 200); await shot(pg, 'entrance_banner', 3000); await shot(pg, 'entrance_phone_rings', 4200)
        await walk(pg, 330, 420, 'ent'); await shot(pg, 'entrance_rummager')
        await tap_tag(pg, r'sr_notice$', 'ent'); await shot(pg, 'entrance_notice_look', 400)
        await tap_tag(pg, r'sr_kitS$', 'ent'); await shot(pg, 'entrance_kit', 600)
        await door(pg, r'sr_ent:gN$', 'ent->staff'); await shot(pg, 'staff_arrive')
        await walk(pg, 1000, 330, 'staff'); await shot(pg, 'staff_patrols', 400)
        await tap_tag(pg, r'sr_cbox$', 'staff'); await shot(pg, 'staff_box_note', 500)
        if not await J(pg, "!!(SAVE.hh&&SAVE.hh.clue)"):
            note('box refused (a patrol had noticed Ryo): "Not with them on you." -> step away, wait, retry')
            await walk(pg, 1300, 300, 'staff'); await pg.wait_for_timeout(4000); await tap_tag(pg, r'sr_cbox$', 'staff'); await shot(pg, 'staff_box_note_retry', 500)
        await adv(pg); await shot(pg, 'staff_after_note', 600)
        await tap_tag(pg, r'sr_vphead$', 'staff'); await shot(pg, 'staff_vphead', 400)
        await door(pg, r'sr_staff:gW$', 'staff->prin'); await shot(pg, 'principal_arrive', 900); await shot(pg, 'principal_kid', 1500)
        await fightcheck(pg, 'prin')
        if await J(pg, "W.inside&&W.inside.id") == 'sr_prin':
            await tap_tag(pg, r'sr_vdesk$', 'prin'); await shot(pg, 'principal_sticky_note', 400)
            await door(pg, r'sr_prin:gE$', 'prin->staff')
        else: await J(pg, "if(W.inside)intExit(true);FFF_SR.go('staff');1"); await pg.wait_for_timeout(1200)
        await door(pg, r'sr_staff:gS$', 'staff->ent'); await shot(pg, 'entrance_from_staff')
        await door(pg, r'sr_ent:gE$', 'ent->print'); await shot(pg, 'print_arrive', 600)
        await tap_tag(pg, r'sr_pcab$', 'print'); await shot(pg, 'print_cabinet', 600); await adv(pg); await shot(pg, 'print_got_handheld', 500)
        await door(pg, r'sr_print:gW$', 'print->ent'); await door(pg, r'sr_ent:exit$', 'ent->out'); await shot(pg, 'staffwalk_out', 600)
        dq = await J(pg, "JSON.stringify(questDetail('hh_q'))"); note('journal: ' + dq.get('prog', ''))
        note('events: ' + json.dumps([e for e in (await J(pg, "JSON.stringify(root.__evl||[])") or []) if 'sr:' in e or 'hh:' in e or 'blocked' in e]))
        note('errs: %s' % errs[:4]); await b.close()
    open(OUT + 'walk_log.txt', 'w').write('\n'.join(LOG) + '\n')
asyncio.run(main())
