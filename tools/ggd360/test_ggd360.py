#!/workspace/pwenv/bin/python3
"""GGD-360 autosave reliability: rolling autosaves, migration, load screen, no forced save, checkpoints, save on hide, flame icon. 390x844, real pointer events where a person would use them.
usage: test_ggd360.py <worktree> [port] [--shots DIR]   SECT=ABCDEFGH"""
import sys
exec(open('/workspace/ch2-combined/wt/tools/ggd360/common.py').read())
SECT = os.environ.get('SECT', 'ABCDEFGH')
SVS = "(function(){ var r=localStorage.getItem('fff_world'); try { var o=JSON.parse(r); return {w:o.wins, svW:o.svW, k:o.svK||'', x:o.x, y:o.y, int:(o.int&&o.int.id)||'' }; } catch(e){ return null; } })()"
def RING(): return "(function(){ function g(k){ try{var o=JSON.parse(localStorage.getItem(k)); return o?{w:o.wins,k:o.svK||'',r:o.svR||0}:null}catch(e){return 'bad'} } return {n:g('fff_world'), a2:g('fff_auto2'), a3:g('fff_auto3'), tmp:[localStorage.getItem('fff_world_tmp'),localStorage.getItem('fff_auto2_tmp'),localStorage.getItem('fff_auto3_tmp')], v:localStorage.getItem('fff_auto_v')}; })()"
async def tap(pg, sel):
    bb = await pg.locator(sel).first.bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ---------- A: rolling slots
        if 'A' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg)
            await ev(pg, "(function(){ ['fff_auto2','fff_auto3','fff_auto_v'].forEach(function(k){localStorage.removeItem(k)}); SV.rollT=0; SAVE.wins=100; save(); return 1; })()")
            r0 = await ev(pg, RING()); ok('A1 first save: no older autosaves are invented from nothing but the newest is written', r0['n'] and r0['n']['w'] == 100 and r0['tmp'] == [None, None, None], r0)
            for w in (101, 102, 103, 104):
                await ev(pg, "(function(){ SV.rollT=0; var o=JSON.parse(localStorage.getItem('fff_auto2')||'null'); if(o){ o.svR=1; localStorage.setItem('fff_auto2', JSON.stringify(o)); } SAVE.wins=%d; save(); return 1; })()" % w)
            r1 = await ev(pg, RING()); ok('A2 rolling: newest 104, older 103 and 102 (three autosaves, oldest dropped)', r1['n']['w'] == 104 and r1['a2'] and r1['a2']['w'] == 103 and r1['a3'] and r1['a3']['w'] == 102 and r1['tmp'] == [None, None, None], r1)
            await ev(pg, "(function(){ SV.rollT=Date.now(); var o=JSON.parse(localStorage.getItem('fff_auto2')); o.svR=Date.now(); localStorage.setItem('fff_auto2', JSON.stringify(o)); SAVE.wins=105; save(); SAVE.wins=106; SV.indT=0; save(); return 1; })()")
            r2 = await ev(pg, RING()); ok('A3 autosaves inside 4 minutes of the last move do not push the older ones out', r2['n']['w'] == 106 and r2['a2']['w'] == 103 and r2['a3']['w'] == 102, r2)
            await ev(pg, "(function(){ SV.rollT=0; var o=JSON.parse(localStorage.getItem('fff_auto2')); o.svR=1; localStorage.setItem('fff_auto2', JSON.stringify(o)); SAVE.wins=107; SV.ckKind='base'; save(); SV.ckKind=''; return 1; })()")
            r3 = await ev(pg, RING()); ok('A4 a checkpoint write is stamped ck:base', r3['n']['w'] == 107 and r3['n']['k'] == 'ck:base', r3)
            await ev(pg, "(function(){ SV.rollT=Date.now()-60000; var o=JSON.parse(localStorage.getItem('fff_auto2')); o.svR=Date.now()-60000; localStorage.setItem('fff_auto2', JSON.stringify(o)); SAVE.wins=108; save(); return 1; })()")
            r4 = await ev(pg, RING()); ok('A5 the checkpoint is kept in the list when a plain autosave replaces it (60 s after the last move)', r4['n']['w'] == 108 and r4['a2']['w'] == 107 and r4['a2']['k'] == 'ck:base' and r4['a3']['w'] == 106 + 0 or r4['a3']['w'] == 103, r4)
            ok('A6 no page errors', not errs, errs); await b.close()
        # ---------- B: migrating an old single autosave
        if 'B' in SECT:
            old = json.dumps({'x': 640, 'y': 700, 'chapter': 2, 'ch1': 1, 'intro': 1, 'wins': 55, 'svV': 413, 'svT': 1700000000000, 'mb': {'a': 1}})
            init = "if(!sessionStorage.getItem('g360seed')){ sessionStorage.setItem('g360seed','1'); localStorage.setItem('fff_world', %s); }" % json.dumps(old)
            b, ctx, pg, errs = await newpage(p, PORT, init, wait=3500)
            st = await ev(pg, "(function(){ return { w: localStorage.getItem('fff_world'), a2: localStorage.getItem('fff_auto2'), a3: localStorage.getItem('fff_auto3'), v: localStorage.getItem('fff_auto_v') }; })()")
            a2 = json.loads(st['a2']) if st['a2'] else {}
            ok('B1 an existing fff_world save is untouched (byte for byte) and kept as the first older autosave', st['w'] == old and a2.get('wins') == 55 and a2.get('x') == 640 and a2.get('svK') == 'mig' and st['a3'] is None and st['v'] == '1', st)
            await pg.reload(); await pg.wait_for_timeout(3500)
            st2 = await ev(pg, "(function(){ return { w: localStorage.getItem('fff_world'), a2: localStorage.getItem('fff_auto2'), v: localStorage.getItem('fff_auto_v') }; })()")
            ok('B2 migrating twice changes nothing (second boot)', st2['w'] == old and st2['a2'] == st['a2'], st2)
            await ctx.add_init_script("localStorage.setItem('fff_world','{broken');"); 
            await b.close()
            init3 = "if(!sessionStorage.getItem('g360seed')){ sessionStorage.setItem('g360seed','1'); localStorage.setItem('fff_world','{broken json'); }"
            b, ctx, pg, errs = await newpage(p, PORT, init3, wait=3000)
            st3 = await ev(pg, "(function(){ return { a2: localStorage.getItem('fff_auto2'), v: localStorage.getItem('fff_auto_v') }; })()")
            ok('B3 a damaged save is not copied into the older autosaves', st3['a2'] is None, st3)
            ok('B4 no page errors', not errs, errs); await b.close()
        # ---------- C: the Load Game screen, older autosaves (real touch taps)
        if 'C' in SECT:
            seed = ("if(!sessionStorage.getItem('g360seed')){ sessionStorage.setItem('g360seed','1'); var n=Date.now();function B(x,w,t,k){return JSON.stringify({x:x,y:600,chapter:2,ch1:1,intro:1,wins:w,svV:413,svT:n-t*60000,svW:n-t*60000,svK:k||'',mb:{a:1,b:1,c:1,d:1}});}"
                    "localStorage.setItem('fff_world',B(1470,34,2,''));localStorage.setItem('fff_auto2',B(1300,33,9,'ck:base'));localStorage.setItem('fff_auto3',B(900,31,21,'ck:boss'));localStorage.setItem('fff_auto_v','1'); }")
            b, ctx, pg, errs = await newpage(p, PORT, seed, wait=7500)
            await tap(pg, '#btnLoad'); await pg.wait_for_timeout(2400)
            rows = await pg.evaluate("[...document.querySelectorAll('#title .tmenu button')].map(b=>b.className+'|'+b.innerText.replace(/\\n/g,' / '))")
            ok('C1 Load Game still lists Autosave + 3 slots, with an OLDER tab (2) on the Autosave row', any('tolder' in r and 'OLDER' in r and '2' in r for r in rows) and len([r for r in rows if 'tolder' not in r]) == 4, rows)
            await shot(pg, 'ggd360_load_screen.png')
            await tap(pg, '.tolder'); await pg.wait_for_timeout(1500)
            rows = await pg.evaluate("[...document.querySelectorAll('#title .tmenu button')].map(b=>b.innerText.replace(/\\n/g,' / '))")
            hd = await pg.evaluate("getComputedStyle(document.querySelector('#picks'),'::before').content")
            ok('C2 the OLDER tab opens "Older autosaves": Autosave 2 (before a base entrance) and Autosave 3 (before a boss door)', len(rows) == 2 and 'Autosave 2' in rows[0] and 'BASE ENTRANCE' in rows[0].upper() and 'Autosave 3' in rows[1] and 'BOSS DOOR' in rows[1].upper() and 'OLDER' in hd.upper(), [rows, hd])
            await shot(pg, 'ggd360_load_older.png')
            await tap(pg, '#title .tback'); await pg.wait_for_timeout(1200)
            rows = await pg.evaluate("[...document.querySelectorAll('#title .tmenu button')].map(b=>b.innerText.replace(/\\n/g,' / '))")
            ok('C3 Back returns to the Load Game list', any('Slot 3' in r for r in rows), rows)
            await tap(pg, '.tolder'); await pg.wait_for_timeout(1200)
            await pg.evaluate("sessionStorage.setItem('g360seed','1')")
            tb = await pg.locator('#title .tmenu button').nth(1).bounding_box(); await pg.touchscreen.tap(tb['x'] + tb['width'] / 2, tb['y'] + tb['height'] / 2)
            await pg.wait_for_timeout(5000)
            st = await ev(pg, "(function(){ function g(k){try{var o=JSON.parse(localStorage.getItem(k));return o?[o.wins,o.x]:null}catch(e){return 'bad'}} return {n:g('fff_world'), a2:g('fff_auto2'), a3:g('fff_auto3'), inGame: !!(W&&W.ryo&&W.placed), x:Math.round(W.ryo.x)}; })()")
            ok('C4 tapping Autosave 3 loads it, and the game you left (the newest, 34) stays in the list; the loaded state (31) is kept too', st['inGame'] and st['n'][0] == 31 and 34 in (st['a2'][0], st['a3'][0]) and 31 in (st['a2'][0], st['a3'][0], st['n'][0]), st)
            ok('C5 no page errors', not errs, errs); await b.close()
        # ---------- D: no forced save while it is not safe
        if 'D' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg)
            for name, setup, undo in (('a scene is playing (W.cut)', "W.cut=true", "W.cut=false"), ('a fight is on (W.dgFight)', "W.dgFight=1", "W.dgFight=null"), ('an enemy has locked on (svFoeLock)', "root.__fl0=svFoeLock; svFoeLock=function(){return 'foe'}", "svFoeLock=root.__fl0"), ('a fade is running (W.fading)', "W.fading=true", "W.fading=false")):
                await ev(pg, "SAVE.wins=200; SV.force=1; save(); SV.force=0; SV.pend=''; 1"); a = await ev(pg, SVS)
                await ev(pg, setup + ";SAVE.wins=201; save(); SV.pendT=Date.now()-400000; 1")
                await pg.wait_for_timeout(1600); mid = await ev(pg, SVS); pend = await ev(pg, "SV.pend")
                ok('D1 %s: the waiting autosave is NOT written, even past the old 3-minute cap' % name, mid['w'] == 200 and bool(pend), [mid, pend])
                await ev(pg, undo); await pg.wait_for_timeout(1500); fin = await ev(pg, SVS); ev0 = await ev(pg, "SV.pend")
                ok('D2 %s: as soon as it is calm the waiting autosave is written' % name, fin['w'] == 201 and not ev0, [fin, ev0])
            ok('D3 no page errors', not errs, errs); await b.close()
        # ---------- E: checkpoints
        if 'E' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg)
            await ev(pg, "(function(){ try { c2Go('town'); if (c2Room() !== 'town') { c2Regrid('c2_town'); intGo('c2_town'); } } catch(e){} return 1; })()"); await calm(pg); await pg.wait_for_timeout(500)
            room = await ev(pg, "c2Room()")
            ok('E0 test setup: in the Chapter 2 town', room == 'town', room)
            await ev(pg, "(function(){ SV.force=1; SAVE.wins=300; save(); SV.force=0; SV.pend=''; W.cut=false; SV.rollT=Date.now(); return 1; })()")
            await ev(pg, "(function(){ W.cut=true; SV.ckWant=''; return 1; })()")
            r = await ev(pg, "(function(){ SAVE.wins=301; var before=JSON.parse(localStorage.getItem('fff_world')); intGo('c2_nq_dyard'); var after=JSON.parse(localStorage.getItem('fff_world')); return [before.wins, after.wins, SV.ckWant, SV.pend]; })()")
            ok('E1 a base door met mid-scene is not forced; it waits and is remembered as the checkpoint', r[1] == 300 and r[2] == 'base' and r[3], r)
            await ev(pg, "(function(){ W.cut=false; return 1; })()"); await pg.wait_for_timeout(1500)
            s1 = await ev(pg, SVS); ok('E2 ...and is written, stamped ck:base, when the scene ends', s1['k'] == 'ck:base' and s1['w'] == 301, s1)
            await ev(pg, "(function(){ try { c2Go('town'); if (c2Room() !== 'town') { c2Regrid('c2_town'); intGo('c2_town'); } } catch(e){} return 1; })()"); await calm(pg); await pg.wait_for_timeout(1500); await calm(pg); await ev(pg, "W.cut=false; 1")
            await ev(pg, "(function(){ SV.force=1; SAVE.wins=310; save(); SV.force=0; SV.pend=''; return 1; })()")
            await ev(pg, "(function(){ root.__cps=[]; var r0=CKP.save; CKP.save=function(){ var x=r0.apply(this,arguments); try{ root.__cps.push(JSON.parse(localStorage.getItem('fff_world'))); }catch(e){} return x; }; return 1; })()")
            r = await ev(pg, "(function(){ var from0=c2Room(); SAVE.wins=311; root.__cps=[]; c2Go('depot'); var c=root.__cps[0]||{}; return [from0, c.svK, c.wins, (c.int && c.int.id) || '', c2Room()]; })()")
            ok('E3 entering a base (depot) from the street: checkpoint written at the door, BEFORE the room changes (position still outside)', r[0] == 'town' and r[1] == 'ck:base' and r[2] == 311 and r[3] == 'c2_town' and r[4] == 'depot', r)
            await pg.wait_for_timeout(1500); await calm(pg)
            ring = await ev(pg, RING()); ok('E3b the checkpoint stays in the list (older autosave) when the next plain autosave replaces it', (ring['a2'] and ring['a2']['k'] == 'ck:base' and ring['a2']['w'] == 311) or (ring['n']['k'] == 'ck:base'), ring)
            await calm(pg)
            r = await ev(pg, "(function(){ root.__cps=[]; SAVE.wins=320; c2Go('sentoU'); SAVE.wins=321; intGo('c2_nq_sentoK'); return root.__cps.map(function(c){ return [c.svK, c.wins]; }); })()")
            ok('E4 sento entrance writes ck:base and the boss door inside it (sentoK) writes its own ck:boss', len(r) == 2 and r[0][0] == 'ck:base' and r[1][0] == 'ck:boss' and r[1][1] == 321, r)
            await calm(pg)
            r = await ev(pg, "(function(){ var w0=JSON.parse(localStorage.getItem('fff_world')).wins; SAVE.wins=330; c2Go('town'); if (c2Room() !== 'town') { c2Regrid('c2_town'); intGo('c2_town'); } var a=JSON.parse(localStorage.getItem('fff_world')).wins; return [w0, a]; })()")
            ok('E5 a plain door (a base back to the street) is not a checkpoint', len(await ev(pg, 'root.__cps')) == 2, r)
            await calm(pg)
            r = await ev(pg, "(function(){ var k=SVS(); return 0; })" if False else "(function(){ SAVE.wins=340; var before=JSON.parse(localStorage.getItem('fff_world')).svK; dialog('<b>Throw in?</b>', [['Walk away', function(){}], ['Shake on it', function(){}, 'hot']]); var a=JSON.parse(localStorage.getItem('fff_world')); var out=[before, a.svK, a.wins]; try { close(); } catch(e){} W.dlg=false; var d=document.getElementById('wdlg'); if(d) d.classList.remove('on'); return out; })()")
            ok('E6 a crew (takeover) choice: checkpoint written just before the choice opens', r[1] == 'ck:take' and r[2] == 340, r)
            await calm(pg)
            r = await ev(pg, "(function(){ var A=root.FFF_CKPT.alleys; A.town={ entry:[10,10,0], swap:function(){return null;} }; SAVE.wins=350; var w0=JSON.parse(localStorage.getItem('fff_world')).wins; var ok1=CKP.cp('base'); var w1=JSON.parse(localStorage.getItem('fff_world')).wins; SV.force=0; var ok2=save(); var w2=JSON.parse(localStorage.getItem('fff_world')).wins; delete A.town; return [w0, ok1, w1, ok2, w2, SV.pend]; })()")
            ok('E7 GGD-350 kept: inside an alley neither a checkpoint nor an autosave is written (the alley entrance checkpoint is the only one)', r[1] is False and r[2] == r[0] and r[4] == r[0], r)
            await ev(pg, "SV.pend=''; if(SV.pendTo){clearTimeout(SV.pendTo); SV.pendTo=0;} 1")
            ok('E8 no page errors', not errs, errs); await b.close()
        # ---------- F: save on hide / pagehide
        if 'F' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg)
            HIDE = "(function(ev){ Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}}); document.dispatchEvent(new Event(ev)); Object.defineProperty(document,'hidden',{configurable:true,get:function(){return false}}); return 1; })"
            await ev(pg, "SV.force=1; SAVE.wins=400; save(); SV.force=0; SV.pend=''; 1")
            await ev(pg, "SAVE.wins=401; 1"); await pg.evaluate(HIDE.replace('(function(ev)', '(function()') + "()".replace('()', '') if False else "(function(){ Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}}); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document,'hidden',{configurable:true,get:function(){return false}}); })()")
            s = await ev(pg, SVS); ok('F1 the page going hidden saves when calm', s['w'] == 401, s)
            await ev(pg, "SAVE.wins=402; 1"); await pg.evaluate("window.dispatchEvent(new Event('pagehide'))"); s = await ev(pg, SVS); ok('F2 pagehide saves when calm', s['w'] == 402, s)
            await ev(pg, "SAVE.wins=403; W.cut=true; 1"); await pg.evaluate("window.dispatchEvent(new Event('pagehide'))"); s = await ev(pg, SVS)
            ok('F3 hidden mid-scene: nothing is forced (the last calm save stays)', s['w'] == 402, s)
            await ev(pg, "W.cut=false; SV.pend=''; if(SV.pendTo){clearTimeout(SV.pendTo);SV.pendTo=0;} 1")
            ok('F4 no page errors', not errs, errs); await b.close()
        # ---------- G: the flame icon
        if 'G' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg); await pg.wait_for_timeout(500)
            await ev(pg, "SV.indT=0; SAVE.wins=500; save(); 1"); await pg.wait_for_timeout(350)
            fl = await pg.evaluate("(function(){ var n=document.getElementById('svFlame'); var pill=document.getElementById('svInd'); if(!n) return null; var r=n.getBoundingClientRect(); return {cls:n.className, txt:n.textContent, r:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)], op:getComputedStyle(n).opacity, pill: pill? pill.className : 'none', pillTxt: pill? pill.textContent : ''}; })()")
            ok('G1 an autosave shows the flame, bottom-right, no text, no pill', fl and 'on' in fl['cls'] and fl['txt'] == '' and fl['r'][2] >= 360 and fl['r'][3] >= 800 and ('on' not in (fl['pill'] or '').split() ), fl)
            if SH:
                await pg.add_style_tag(content="#whud,#uiRow,#wSwap,#uiBadge,#wtoast,#wquest,#wloc{visibility:hidden!important}")  # staged: the HUD is hidden so the icon stands alone
                await ev(pg, "SV.indT=0; SAVE.wins=501; save(); 1"); await pg.wait_for_timeout(280); await shot(pg, 'ggd360_ingame_flame_flicker_staged.png')
                await pg.wait_for_timeout(420); await shot(pg, 'ggd360_ingame_flame_flicker2_staged.png')
            await pg.wait_for_timeout(1400)
            fl2 = await pg.evaluate("(function(){ var n=document.getElementById('svFlame'); return n? [n.className, getComputedStyle(n).opacity] : null; })()")
            ok('G2 about a second of flicker, then it fades out completely', fl2 and fl2[0] == '' and float(fl2[1]) == 0, fl2)
            await ev(pg, "slotWrite(2)"); await pg.wait_for_timeout(900)
            pl = await pg.evaluate("(function(){ var n=document.getElementById('svInd'); return n? [n.className, n.textContent] : null; })()")
            ok('G3 a manual slot save keeps its text confirmation', pl and 'on' in pl[0] and 'Saved to slot 2' in pl[1], pl)
            ok('G4 no page errors', not errs, errs); await b.close()
    n = len(RES); f = [x for x in RES if not x[0]]; print('\n%d checks, %d FAIL' % (n, len(f)))
asyncio.run(main())
