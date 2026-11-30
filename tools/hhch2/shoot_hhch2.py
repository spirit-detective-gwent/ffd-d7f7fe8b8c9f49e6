#!/workspace/pwenv/bin/python3
"""v6568-hhch2 review shots: each customer in their room, each talk box with their portrait, the Talk banter, the star display, the Rivals tab
and the Regular's quest offer. usage: shoot_hhch2.py OUT_DIR"""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix')); import h
OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/review_hhch2'
ROOM = {'mayu': 'gekko', 'koji': 'udon', 'dash': 'ramen', 'gen': 'waga', 'hayami': 'izak'}  # udon never right after waga: the harness teleport between two nq rooms keeps the old room canvas (same on live)
async def tapb(g, rx):
    c = await g.pg.evaluate("(r)=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>new RegExp(r).test(e.textContent.trim())&&e.offsetParent!==null);if(!b)return null;var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}", rx)
    if c: await g.tap(*c)
    return c
async def main():
    async with h.Game(out=OUT) as g:
        await g.boot(); J = g.ev
        await J("SAVE.hh={own:1,tip:1,beat:{sota:1,rin:1,kaito:1,haru:1,yuto:1,glitch:1},unl:{ryo:1,aoi:1,masa:1,nails:1,goda:1,jin:1},sel:'ryo',qs:{ryo:3},cheats:{dbl:1},rumor:1}; FFF_HH.S(); c2S().e.n13='done'; FFF_S2P6.setStg('ramen'); save(); 1")
        for k, room in ROOM.items():
            C = json.loads(await J(f"JSON.stringify({{at:FFF_HH.CH.{k}.at, talk:FFF_HH.CH.{k}.talk}})"))
            await g.go('town', 640, 720); await g.wait(800); await g.go(room, C['talk'][0], C['talk'][1]); await g.wait(2500); await g.hush()
            await J("W.tagSig=''; tagsBuild(); 1"); await g.wait(400)
            # Ryo a step to the side so the customer is in clear view; Aoi behind him
            dx = -110 if C['at'][0] > 640 else 110
            await J(f"W.ryo.x={C['talk'][0] + dx}; W.ryo.y={C['talk'][1]}; place(W.ryo,0); if (W.aoi) {{ W.aoi.x={C['talk'][0] + dx * 1.7}; W.aoi.y={C['talk'][1] + 26}; place(W.aoi,0); }} camera(true); W.tagSig=''; tagsBuild(); 1"); await g.wait(900)
            await g.shot(f'room_{k}', hush=False)
            await J(f"W.ryo.x={C['talk'][0]}; W.ryo.y={C['talk'][1]}; place(W.ryo,0); camera(true); FFF_HH.talk('{k}'); 1"); await g.wait(2800)
            if k == 'hayami':
                await g.shot('talk_hayami_ponta', hush=False); await g.adv(8); await g.wait(2500)
            await g.shot(f'talk_{k}', hush=False)
            if k in ('mayu', 'hayami'):
                await tapb(g, '^Talk$'); await g.wait(2600); await g.shot(f'talk_{k}_banter', hush=False)
            await g.hush()
        # Regular: three rumors heard -> his tournament offer
        await J("var h=FFF_HH.S(); ['mayu','gen','koji'].forEach(function(k,i){h.beat[k]=1; h.rum[k]=i+1;}); save(); 1")
        await g.go('town', 640, 720); await g.wait(800); await g.go('gc', 650, 400); await g.wait(2500); await g.hush()
        await J("FFF_HH.regHook(); FFF_S2P6.TALK.j6_gamer(); 1"); await g.wait(1500); await g.shot('regular_offer', hush=False)
        await tapb(g, 'The tournament'); await g.wait(2600); await g.shot('regular_tournament_line', hush=False); await g.adv(10); await g.wait(800); await g.shot('regular_after_toast', hush=False); await g.hush()
        # menu: star text + bar, rivals per chapter
        await J("W.hhTab='play'; pause('hh'); 1"); await g.wait(1200); await g.shot('stars_menu', hush=False)
        await J("(document.querySelector('#wpause .hh-fg')||document.body).scrollIntoView(); 1"); await g.wait(500); await g.shot('stars_cards', hush=False)
        await J("W.hhTab='riv'; pause('hh'); 1"); await g.wait(1200); await g.shot('rivals_menu', hush=False)
        await J("phClose(); 1"); await g.hush()
        await J("pause('journal'); 1"); await g.wait(1200); await g.shot('journal', hush=False); await J("phClose(); 1")
        print('errs', g.errs[:5])
asyncio.run(main())
