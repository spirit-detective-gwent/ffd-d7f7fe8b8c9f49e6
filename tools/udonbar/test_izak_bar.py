"""v6.5.68 Izakaya Tanuki patrons: seven regulars with idle loops, clear of Order / Menu / Look / the door, tap-to-talk, barks, cleanup on leaving, no new loops.
usage: test_izak_bar.py [index.html]"""
import asyncio, sys, os, re, math
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
SPOTS = {'order': ((640, 430), 'Ponta'), 'menu': ((1000, 420), 'Paper tags'), 'look': ((240, 800), 'clay tanuki'), 'door': ((640, 870), None)}
PAT = "(function(){var P=FFF_S2P6.I_CAST.pat;return Object.keys(P).map(function(k){var s=P[k];return {id:k,x:s.x,y:s.y,alive:!!(s.el&&s.el.parentNode),loop:s.loop&&s.loop.sh,dir:s.loop&&s.loop.row}})})()"
async def calm(g):
    await g.skipall(10); await g.ev(HUSH)
    for i in range(40):
        if (await g.ev("W.scr|0")) == 0: return
        await g.wait(200)
async def cam_still(g):
    last = None; n = 0
    for i in range(60):
        r = await g.ev("(function(){var r=layer.getBoundingClientRect();return [Math.round(r.left*10),Math.round(r.top*10)]})()")
        n = n + 1 if r == last else 0; last = r
        if n >= 3: return
        await g.wait(150)
async def tap_world(g, wx, wy):
    await cam_still(g)
    r = await g.ev("(function(){var r=layer.getBoundingClientRect();return [r.left,r.top,r.width/layer.offsetWidth]})()")
    sx, sy = r[0] + wx * r[2], r[1] + wy * r[2]; await g.pg.touchscreen.tap(sx, sy); return sx, sy
async def main():
    index = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')
    src = open(index, encoding='utf-8').read(); index, port = serve(index)
    # ---- static: no new loops, the tick rides the c2Frame wrapper
    a = src.index('function izTick'); b = src.index('P6.popIzak = popIzak'); code = src[a:b]
    chk('izTick: no rAF / setInterval (only the 2.2 s bubble clean-up timeout)', not re.search(r'requestAnimationFrame|setInterval', code) and code.count('setTimeout') == 1)
    chk('izTick is called from the existing P6 c2Frame wrapper', "if (k === 'izak') izTick(dt || 0.016)" in src)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader']); g = G(index, port); await g.start(b)
        await g.ev("(function(){var st=c2S();st.e.seal_sento=1;st.e.seal_depot=1;try{c2QSync();save()}catch(e){}})()")
        await g.go('izak', 640, 800)
        pat = await g.ev(PAT)
        chk('seven patrons in the bar (plus Ponta)', len(pat) == 7 and all(x['alive'] for x in pat), pat)
        chk('each patron has its own idle loop (their sheet)', all(x['loop'] == x['id'] + '_idle' for x in pat), [(x['id'], x['loop']) for x in pat])
        srcs = await g.ev("FFF_S2P6.IZ_PAT.map(function(d){return d.src})"); chk('seven different looks', len(set(srcs)) == 7, srcs)
        chk('ids are unique and in the DOM once', await g.ev("document.querySelectorAll('[data-npc^=izp_]').length") == 7)
        # clearance from the interactables and the door
        for k, ((sx, sy), _) in SPOTS.items():
            mind = min(math.hypot(x['x'] - sx, x['y'] - sy) for x in pat); chk(f'clear of the {k} point (nearest patron {mind:.0f}px, need >= {150 if k == "door" else 100})', mind >= (150 if k == 'door' else 100), mind)
        # the corridor round the crates: nobody standing in x 300-520 / 760-980 between y 560 and 820
        chk('both corridors round the crates (x 300-520, 760-980) are empty', not [x for x in pat if (300 < x['x'] < 520 or 760 < x['x'] < 980) and 520 < x['y'] < 830], pat)
        # animation: the in-view ones step frames
        await g.ev("W.ryo.x=640;W.ryo.y=520;W.path=[]"); await g.wait(800); seen = {}
        for i in range(14):
            r = await g.ev("(function(){var P=FFF_S2P6.I_CAST.pat,o={};Object.keys(P).forEach(function(k){o[k]=getComputedStyle(P[k].el).backgroundPosition});return o})()")
            for k, v in r.items(): seen.setdefault(k, set()).add(v)
            await g.wait(140)
        anim = [k for k, v in seen.items() if len(v) >= 3]; chk('the patrons in view cycle their idle frames (>= 3)', len(anim) >= 3, {k: len(v) for k, v in seen.items()})
        # the real walks: tap the floor at each spot's standing point from across the room; Ryo gets there (nobody in the way), then the spot works
        for name, (start, at, want, sid) in {'order': ((640, 700), (640, 430), 'Yakitori', 'j6_izak_order'), 'menu': ((900, 700), (1000, 420), 'Paper tags', 'j6_izak_tags'), 'look': ((420, 700), (240, 800), 'clay tanuki', 'j6_izak_tanuki')}.items():
            await g.ev(HUSH); await g.ev("try{FFF_S2MENUS.close()}catch(e){}"); await g.ev("W.ryo.x=%d;W.ryo.y=%d;W.path=[];W.dlg=false;W.cut=false" % start); await g.wait(1500)
            await tap_world(g, at[0], at[1]); t = 0; d = 999
            while t < 12000:
                d = await g.ev("Math.hypot(W.ryo.x-%d,W.ryo.y-%d)" % at)
                if d < 25: break
                await g.wait(250); t += 250
            chk(f'walking to the {name} point: Ryo arrives ({d:.0f}px off after {t} ms)', d < 25, d)
            await g.ev("c2ActC('izak','%s')" % sid); await g.wait(900); txt = await g.ev("document.body.innerText")
            chk(f'the {name} spot opens once he is there', want in txt, txt[:80]); await calm(g)
        await g.ev(HUSH); await g.ev("try{FFF_S2MENUS.close()}catch(e){}")
        # tap-to-talk: a real tap on each patron's sprite
        async def tap_patron(k):
            await g.ev(HUSH); pos = await g.ev("(function(){var s=FFF_S2P6.I_CAST.pat.%s;W.ryo.x=s.x;W.ryo.y=s.y+150;W.path=[];return [s.x,s.y]})()" % k); await cam_still(g)
            c = await g.ev("(function(){var r=FFF_S2P6.I_CAST.pat.%s.el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*0.45]})()" % k); await g.pg.touchscreen.tap(*c); t = 0
            while t < 9000 and not await g.ev("W.dlg===true&&document.getElementById('wdlg').innerText.length>10"): await g.wait(300); t += 300
            await g.wait(300); return await g.ev("[W.dlg,document.getElementById('wdlg').innerText]")
        for k, key in [('izp_old', 'Old Regular'), ('izp_dock', 'Dock Hand'), ('izp_sal', 'Salaryman'), ('izp_gray', 'Quiet Drinker'), ('izp_fish', 'Fishmonger'), ('izp_net', 'Net Mender'), ('izp_hat', 'Site Worker')]:
            r = await tap_patron(k); chk(f'tapping {k}: a dialog with his/her lines opens', r[0] is True and key in r[1], r)
            if k == 'izp_old': await g.pg.screenshot(path='/tmp/ub_talk.png')
            await calm(g); await g.ev(HUSH)
            chk(f'{k}: closes cleanly and the world is free', not await g.ev("W.dlg||W.cut"))
        # barks: stand by the salaryman, one shows up within 15 s, goes away within 3 s; none during a dialog
        await g.ev("W.ryo.x=760;W.ryo.y=470;W.path=[];W.dlg=false;W.cut=false"); got = None; t = 0
        while t < 16000 and not got:
            got = await g.ev("(function(){var e=document.querySelector('.wsay span');return e?e.textContent:null})()"); await g.wait(250); t += 250
        chk(f'a bark appears when Ryo stands close ("{got}" after {t} ms)', bool(got), t)
        await g.wait(3000); chk('the bubble is gone again', not await g.ev("document.querySelectorAll('.wsay').length"))
        await g.ev("W.dlg=true"); await g.wait(9000); chk('no barks while a dialog is up', not await g.ev("document.querySelectorAll('.wsay').length")); await g.ev(HUSH)
        # leaving clears them; re-entering and repeated pops never duplicate
        await g.ev("(function(){c2Go('town',[3300,3000,0]);try{c2Pop()}catch(e){}})()"); await g.wait(1800)
        chk('leaving the bar removes the patrons', await g.ev("document.querySelectorAll('[data-npc^=izp_]').length") == 0 and await g.ev("Object.keys(FFF_S2P6.I_CAST.pat).length") == 0, await g.ev("c2Room()"))
        await g.go('izak', 640, 800); await g.ev("FFF_S2P6.popIzak();FFF_S2P6.popIzak();FFF_S2P6.popIzak()")
        chk('re-entering: seven again, no duplicates after repeated pops', await g.ev("document.querySelectorAll('[data-npc^=izp_]').length") == 7)
        txt = await g.ev("(function(){return FFF_S2P6.I_CAST.p?1:0})()"); chk("Ponta is still behind the counter", txt == 1)
        chk('no page errors', not g.errs, g.errs[:3]); await g.ctx.close(); await b.close()
    print(f'{sum(R)}/{len(R)} passed'); sys.exit(0 if all(R) else 1)
if __name__ == "__main__": asyncio.run(main())
