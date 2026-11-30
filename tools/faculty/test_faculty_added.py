"""sun1-faculty: the Erik-approved walk2 additions. Shots -> /workspace/sun1/shots/faculty/walk2/added_*.png
1 VP desk phone + Ryo's second-visit ring line, 2 Print Room pin after the note, 3 paper trail, 4 Aoi line in the Principal's office,
5 copier tournament flyer after the pickup, 6 rummager yen drop, 7 fight-start lines; plus every annex tag hit area >= 44px."""
import asyncio, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fh import *
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
OUT = '/workspace/sun1/shots/faculty/walk2/'
R = []
def ok(n, c, info=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('  ' + str(info)[:260] if info != '' else ''), flush=True)
HH = "{tip:1,key:1,ann:1,keyUsed:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
EVH = "(function(){var e0=FFF_UI.ev;if(e0.__w)return 1;root.__evl=[];var w=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};w.__w=1;FFF_UI.ev=w;return 1})()"
async def shot(pg, n, wait=250): await pg.wait_for_timeout(wait); await pg.screenshot(path=OUT + n)
async def until(pg, js, n=40, dt=100):
    for _ in range(n):
        v = await J(pg, js)
        if v: return v
        await pg.wait_for_timeout(dt)
    return None
async def adv(pg, n=12):
    for _ in range(n):
        await pg.wait_for_timeout(420)
        if not (await J(pg, BUB))['dlgOn']: return
        await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&!/Auto/.test(e.textContent)})[0];if(b)b.click();else d.click();return 1})()")
NOFOE = "(function(){(W.dgF||[]).forEach(function(f){f.s.el.remove()});W.dgF=[];return 1})()"
async def main():
    port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib'], HH); await J(pg, EVH)
        # 1a the phone on the VP desk
        await sr_room(pg, 'staff'); await J(pg, NOFOE); await put(pg, 690, 306, 3); await J(pg, "dgAct('sr_vphead');1"); await pg.wait_for_timeout(400)
        bb = await J(pg, BUB); ok('VP desk look mentions the phone note "DON\u2019T ANSWER" (plain text)', bb['on'] and 'DON\u2019T ANSWER' in bb['line'] and '<' not in bb['line'], bb['line'])
        await shot(pg, 'added_phone_handset.png')
        # 1b second visit: Ryo's line after the ring
        await J(pg, "dgS('staff').rang=1;save();if(W.inside)intExit(true);1"); await pg.wait_for_timeout(500)
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0];W.ryo.y=e.out[1];place(W.ryo,0);camera(true);entUse(e);return 1})()")
        got = await until(pg, "(function(){var b=document.getElementById('wcomment');var l=b&&b.querySelector('.line');return b&&/\\bon\\b/.test(b.className)&&l&&/Still ringing/.test(l.textContent)?l.textContent:''})()", 50, 100)
        await shot(pg, 'added_ring_second_visit.png', 50)
        ev1 = await J(pg, "JSON.stringify(root.__evl.filter(function(e){return /sr:ring/.test(e)}))")
        ok('second visit: one ring, then Ryo\u2019s "Still ringing" line (once)', got and 'world:sr:ring' in ev1 and 'world:sr:ring:line2' in ev1 and await J(pg, "dgS('staff').rang2") == 1, [got, ev1])
        # 4 Aoi's line, first time in the principal's office, before the kid's bark
        await J(pg, "if(W.inside)intExit(true);root.__evl.length=0;FFF_SR.go('prin');1")
        got = await until(pg, "(function(){var b=document.getElementById('wcomment');var l=b&&b.querySelector('.line');return b&&/\\bon\\b/.test(b.className)&&l&&/principal/.test(l.textContent)?l.textContent:''})()", 30, 100)
        await shot(pg, 'added_aoi_principal.png', 50)
        bark = await until(pg, "(function(){var b=document.querySelector('.srbark');return b?b.textContent:''})()", 40, 100)
        ok('Aoi: "...Is he sitting in the principal\u2019s chair?" first, then the kid\u2019s bark', got and 'chair' in got and bark == 'Detention. For you.', [got, bark])
        await shot(pg, 'added_aoi_then_bark.png', 50)
        await J(pg, "if(W.inside)intExit(true);FFF_SR.go('staff');1"); await pg.wait_for_timeout(800); await J(pg, "if(W.inside)intExit(true);FFF_SR.go('prin');root.__evl.length=0;1"); await pg.wait_for_timeout(1200)
        ok('Aoi\u2019s line is once only', 'world:sr:prin:aoi' not in await J(pg, "JSON.stringify(root.__evl)"))
        # 2 pin names the Print Room after the note
        await J(pg, "SAVE.hh.clue=1;save();if(W.inside)intExit(true);1"); await pg.wait_for_timeout(500)
        det = await J(pg, "JSON.stringify({d:questDetail('hh_q'),p:questTargets(true).filter(function(t){return t.qid==='hh_q'})})")
        ok('after the note: map pin "Print Room", journal place "... Staff Room \u00b7 Print Room"', det['p'] and det['p'][0]['lab'] == 'Print Room' and 'Print Room' in det['d']['loc'], [det['p'], det['d'].get('loc')])
        await J(pg, "W.jq='hh_q'; W.jtab='active'; pause('journal');1"); await pg.wait_for_timeout(900); await shot(pg, 'added_pin_journal_print_room.png')
        await J(pg, "try{phClose()}catch(e){}; W.paused=false; W.dlg=false; pause('map');1"); await pg.wait_for_timeout(1500); await shot(pg, 'added_pin_map_print_room.png')
        pins = await J(pg, "JSON.stringify([...document.querySelectorAll('#wpause .pmap .mk')].map(function(e){return (e.dataset.q||'')+'|'+e.textContent}))")
        ok('pause map pin reads Print Room', any('hh_q' in x and 'Print Room' in x for x in pins), pins)
        await J(pg, "try{phClose()}catch(e){}; var w=document.getElementById('wpause'); if(w) w.className=''; W.paused=false; W.dlg=false; 1"); await ev(pg, HUSH)
        # 3 the paper trail
        await sr_room(pg, 'print'); await J(pg, "W.dgF.forEach(function(f){f.stun=99});1"); await put(pg, 250, 380, 2); await shot(pg, 'added_paper_trail.png')
        # 5 the copier flyer after the pickup
        await J(pg, NOFOE); await put(pg, 516, 432, 0)
        ok('no flyer before the pickup', not await J(pg, "!!document.querySelector('.srfly')") and not any('flyer' in t['key'] for t in await J(pg, TAGS)))
        await J(pg, "dgAct('sr_pcab');1"); await adv(pg)
        fly = await until(pg, "!!document.querySelector('.srfly')", 40, 150)
        await shot(pg, 'added_flyer_out.png', 300)
        tags = await J(pg, TAGS); ft = [t for t in tags if t['key'].endswith('sr_flyer')]
        ok('after the pickup the copier prints a page (prop + "Read" tag + Ryo\u2019s line)', fly and ft and ft[0]['lab'] == 'Read' and 'world:sr:flyer:out' in await J(pg, "JSON.stringify(root.__evl)"), [fly, ft])
        await J(pg, "if(typeof commentHide==='function')commentHide();dgAct('sr_flyer');1"); await pg.wait_for_timeout(500)
        txt = ''
        for _ in range(4):
            txt += (await J(pg, BUB))['dlg'] + ' | '
            if 'SHOWDOWN' in txt: break
            await J(pg, "(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&/Next/.test(e.textContent)})[0];if(b)b.click();return 1})()"); await pg.wait_for_timeout(450)
        await shot(pg, 'added_flyer_read.png', 100); await adv(pg)
        ok('the page points to the arcade tournament (Neon Game Center)', 'SHOWDOWN' in txt and 'Neon Game Center' in txt, txt[:300])
        await J(pg, "W.tagSig='force';tagsBuild();1"); ft = [t for t in await J(pg, TAGS) if t['key'].endswith('sr_flyer')]
        ok('read flyer becomes a Look; it stays after leaving and coming back', ft and ft[0]['lab'] == 'Look', ft)
        await sr_room(pg, 'print'); ok('flyer still there on return', await J(pg, "!!document.querySelector('.srfly')"))
        # 6 the rummager's drop
        await sr_room(pg, 'ent'); await J(pg, "W.dgF.forEach(function(f){f.stun=99});1"); await put(pg, 420, 380, 3)
        ok('no drop while the rummager stands', not await J(pg, "!!document.querySelector('.srcoin')"))
        await J(pg, "(function(){try{dgAfter(true,{ctx:{dg:'staff',dgk:'sent0'}})}catch(e){} return 1})()"); await pg.wait_for_timeout(500); await J(pg, "W.tagSig='force';tagsBuild();1")
        tags = await J(pg, TAGS); dt = [t for t in tags if t['key'].endswith('sr_drop')]
        ok('beating him leaves yen on the floor ("Pick up")', await J(pg, "!!document.querySelector('.srcoin')") and dt and dt[0]['lab'] == 'Pick up', dt)
        await shot(pg, 'added_rummager_drop.png')
        y0 = await J(pg, "SAVE.items|0"); await J(pg, "dgAct('sr_drop');1"); await pg.wait_for_timeout(500)
        y1 = await J(pg, "SAVE.items|0"); bb = await J(pg, BUB)
        ok('picking it up: +\u00a510 (existing yen), Ryo\u2019s line, prop + tag gone', y1 - y0 == 10 and 'Finders keepers' in bb['line'] and not any(t['key'].endswith('sr_drop') for t in await J(pg, TAGS)), [y0, y1, bb['line']])
        await shot(pg, 'added_drop_picked.png', 300)
        await sr_room(pg, 'ent'); ok('the drop is one-time (not back on return)', not await J(pg, "!!document.querySelector('.srcoin')"))
        # 7 fight-start line: walk straight into the copier guy (he never noticed)
        await load_state(pg, ['mb_lib'], HH); await J(pg, EVH)
        await J(pg, "if(W.inside)intExit(true);FFF_SR.go('print');W.cool=0;1"); await pg.wait_for_timeout(1500)
        await J(pg, "(function(){var f=W.dgF[0];W.ryo.x=f.s.x-60;W.ryo.y=f.s.y+6;place(W.ryo,0);camera(true);var p=findPath(W.ryo.x,W.ryo.y,f.s.x,f.s.y+4);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()")
        bark = await until(pg, "(function(){var b=document.querySelector('.srbark');return b?b.textContent:''})()", 60, 60)
        await shot(pg, 'added_fight_line_copier.png', 0)
        await pg.wait_for_timeout(1600)
        evs = await J(pg, "JSON.stringify(root.__evl.filter(function(e){return /sr:say|world:fight:|dg:touch/.test(e)}))")
        si = [i for i, e in enumerate(evs) if 'sr:say' in e]; fi = [i for i, e in enumerate(evs) if e.startswith('world:fight:')]
        ok('back-turned copier guy says his line, then the fight starts', bark == 'You need a form for that.' and si and fi and si[0] < fi[0], [bark, evs[:6]])
        await shot(pg, 'added_fight_started.png', 200)
        # hit areas: every annex tag at least 44px each way on screen
        await load_state(pg, ['mb_lib'], "{tip:1,key:1,ann:1,keyUsed:1,own:1,clue:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}")
        await J(pg, "dgS('staff').f.sent0=1;dgS('staff').drop=0;save();1")
        small = []
        for k in ('staff', 'prin', 'ent', 'print'):
            await sr_room(pg, k); await J(pg, NOFOE)
            G = await J(pg, "JSON.stringify(INT[W.inside.id].spots.filter(function(s){return !s.dr}).map(function(s){return [s.id,s.at]}))")
            for sid, at in G:
                await put(pg, at[0], at[1], 3)
                t = [x for x in await J(pg, TAGS) if x['key'].endswith(':' + sid)]
                if t and t[0]['r']:
                    if t[0]['r'][2] < 44 or t[0]['r'][3] < 44: small.append((k, sid, t[0]['r'][2:]))
                elif not t: small.append((k, sid, 'no tag'))
        ok('every annex tag hit area >= 44x44 px', not small, small)
        ok('no page errors', not errs, errs[:3])
        await b.close()
    c = sum(1 for _, x in R if x); print('\n%d/%d passed' % (c, len(R))); sys.exit(0 if c == len(R) else 1)
if __name__ == '__main__': asyncio.run(main())
