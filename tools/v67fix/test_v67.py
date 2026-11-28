#!/workspace/pwenv/bin/python3
"""v6.5.67 fixes (Erik t641u-t643u). usage: test_v67.py   (FFD_INDEX=... for another index.html)
 1. LUCKY 7 has its own pachinko front beside Chiyo Wagashi; the old board over Chiyo is down (every DOM copy);
    a tap on the front says "Shutters down. Opens after dark." with no floating tag.
 3. Tsukikage Kampo: the YU noren + YU neon are down, the green 薬 noren and 漢方 neon are up.
 5. h_east dumpster: off the Sato Liquor roof, on the lantern lane; the hide stand spot is walkable and hides you.
 7. Quay garage: walking along the strip in front does not enter; a tap on the door does.
10. Masa's Seal: inside the depot yard the pin is on Masa, not the 'Yard gate'.
11. Karaoke: a Booth 4 tap during Kaede's welcome line queues and goes through after the line.
(2 south Wagashi door: tools/udonborder/test_udon.py; 6 Glitch: tools/hh/hh_test.py; 12 cabinet pills: test_cab.)"""
import asyncio, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix')); import h
R = []
def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:400]), flush=True)
VIS = """(function(k,x,y){var A=C2W.props.atlas[k];return [...document.querySelectorAll('i.c2prop[data-p="'+k+'"]')].filter(function(e){return Math.abs(parseFloat(e.style.left)-(x-A[4]))<6&&Math.abs(parseFloat(e.style.top)-(y-A[5]))<6&&e.style.display!=='none'}).length})"""
async def main():
    async with h.Game(path='balanced') as g:
        await g.boot()
        await g.go('town', 3370, 2700); await g.wait(1200)
        r = await g.ev("JSON.stringify({lk:!!(document.getElementById('v67_lucky')&&document.getElementById('v67_lucky').isConnected), old:(%s)('hsign_5',3080,2456), kn:!!document.getElementById('v67_kNoren'), kv:!!document.getElementById('v67_kNeon'), yu:[(%s)('noren_4',380,2526),(%s)('noren_5',380,2526),(%s)('vsign_7',564,2468),(%s)('vsign_8',564,2468)]})" % ((VIS,) * 5))
        import json; r = json.loads(r)
        chk('Lucky 7: own front drawn, old board over Chiyo down (all copies)', r['lk'] and r['old'] == 0, r)
        chk('Kampo: herbal noren + neon up, YU props down (all copies)', r['kn'] and r['kv'] and r['yu'] == [0, 0, 0, 0], r)
        t = await g.ev("JSON.stringify(tagDefs().filter(function(t){return /v67_lucky/.test(t.key)}).length)")
        chk('Lucky 7: no floating tag', t == '0', t)
        await g.ev("String(walkTo(3372,2520,true))")
        said = ''
        for i in range(30):
            await h.adv(g, 1)
            said = await g.ev("document.body.innerText.indexOf('Shutters down. Opens after dark.')>=0")
            if said: break
        chk('Lucky 7: a tap on the front says "Shutters down. Opens after dark."', said, await g.ev("c2Room()"))
        chk('Lucky 7: still in town (no room entered)', await g.ev("c2Room()") == 'town', await g.ev("c2Room()"))
        # 5. dumpster
        r = json.loads(await g.ev("""JSON.stringify((function(){var o={};o.old=[...document.querySelectorAll('i.c2prop[data-p="dumpster"]')].filter(function(e){return Math.abs(parseFloat(e.style.left)-3670)<6&&Math.abs(parseFloat(e.style.top)-2206)<6}).length;
          o.nw=[...document.querySelectorAll('i.c2prop[data-p="dumpster"]')].filter(function(e){return Math.abs(parseFloat(e.style.left)-3770)<6&&Math.abs(parseFloat(e.style.top)-2658)<6}).length;
          var hd=C2W.hides.filter(function(h){return h.id==='h_east'})[0];o.r=hd.r;var cx=(hd.r[0]+hd.r[2])/2,cy=(hd.r[1]+hd.r[3])/2;o.walk=WORLD_API.walkableAt(cx,cy);o.hide=(c2HideAt(cx,cy)||{}).id;
          o.can=WORLD_API.walkableAt(3840,2740);o.path=!!findPath(W.ryo.x,W.ryo.y,cx,cy);o.c=[cx,cy];return o})())"""))
        chk('h_east: dumpster off the roof, on the lantern lane', r['old'] == 0 and r['nw'] >= 1, r)
        chk('h_east: hide spot walkable, reachable, hides you; the can itself blocks', r['walk'] and r['path'] and r['hide'] == 'h_east' and not r['can'], r)
        await g.ev("String(walkTo(%d,%d,true))" % tuple(r['c']))
        for i in range(30):
            await h.adv(g, 1)
            if (await g.ev("(c2HideAt(W.ryo.x,W.ryo.y)||{}).id")) == 'h_east': break
        chk('h_east: walking there puts Ryo in the hide', (await g.ev("(c2HideAt(W.ryo.x,W.ryo.y)||{}).id")) == 'h_east', await g.ev("[W.ryo.x|0,W.ryo.y|0]"))
        chk('no page errors (town)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    # 7. garage
    async with h.Game(path='balanced') as g:
        await g.boot()
        o = await g.ev("(function(){var st=c2S(); st.q.cq2_s2_gar=0; st.qa='cq2_s2_gar'; c2QSync(); save(); return FFF_S2P4.roomOpen()})()")
        await g.go('town', 3900, 3745); await g.wait(800)
        await g.ev("(function(){var p=findPath(W.ryo.x,W.ryo.y,4180,3745); W.path=p; W.arrive=null; return 1})()")
        rooms = set()
        for i in range(14):
            await g.wait(400); rooms.add(await g.ev("c2Room()"))
        x = await g.ev("W.ryo.x|0")
        chk('garage: walking along the strip past the door stays in town', o and rooms == {'town'} and x > 4100, [o, rooms, x])
        await g.ev("String(walkTo(4040,3900,true))")
        for i in range(40):
            await h.adv(g, 1)
            if await g.ev("c2Room()==='gar'"): break
        chk('garage: a tap on the door walks in', await g.ev("c2Room()") == 'gar', await g.ev("c2Room()"))
        chk('no page errors (garage)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    # 10. depot pin
    async with h.Game(path='balanced') as g:
        await g.boot()
        await g.go('town', 4300, 3735); await g.wait(500)
        r = await g.ev("(function(){var st=c2S(); delete st.q.cq2_s2_depot; delete st.e.seal_depot; delete st.e.masaFate; st.qa='cq2_s2_depot'; FFF_S2P5.setStg('open'); if(FFF_S2P5.qOpen) FFF_S2P5.qOpen(); c2QSync(); save(); var t=FFF_S2P5.s2Tgt(); return JSON.stringify([FFF_S2P5.qOn(), FFF_S2P5.met(), t&&t.lab, t&&t.room])})()")
        chk('depot: in town the pin is the Yard gate', '"Yard gate","town"' in r, r)
        await g.ev("c2Go('dyard')")
        for i in range(10): await h.adv(g, 1)
        r = await g.ev("(function(){var t=FFF_S2P5.s2Tgt(), q=c2QT(); return JSON.stringify([c2Room(), t&&t.lab, t&&t.x, t&&t.y, q&&q.lab, W.c2n&&W.c2n.s2masa&&[W.c2n.s2masa.x|0,W.c2n.s2masa.y|0]])})()")
        chk('depot: inside the yard the pin (and journal target) is on Masa', '"dyard","Masa",540,590,"Masa"' in r, r)
        chk('no page errors (depot)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    # 11. karaoke Booth 4 queue
    async with h.Game(path='balanced') as g:
        await g.boot()
        await g.ev("FFF_S2P6.setStg('ramen'); 1")
        await g.go('town', 2650, 1700); await g.wait(500)
        await g.ev("FFF_S2P6.enterRoom('kara')")
        up = False
        for i in range(30):
            await g.wait(300)
            up = await g.ev("(function(){var d=document.getElementById('wdlg');return !!(d&&/\\bon\\b/.test(d.className))})()")
            if up: break
        # a real tap on the world at Booth 4 (world 1030,200), through the same onTap the pointer handler calls
        q = await g.ev("(function(){var r=view.getBoundingClientRect(); onTap({clientX:r.left+(1030-W.cam.x)*W.S, clientY:r.top+(200-W.cam.y)*W.S, preventDefault:function(){}, stopPropagation:function(){}}); return FFF_S2P6.b4Q()>0})()")
        chk('karaoke: a Booth 4 tap during Kaede\u2019s welcome line is queued', up and q, [up, q])
        fired = False
        for i in range(40):
            await h.adv(g, 1)
            st = await g.ev("JSON.stringify({room:c2Room(), q:FFF_S2P6.b4Q(), d:(document.getElementById('wdlg')||{}).innerText||''})")
            if '"room":"karaV"' in st or 'VIP booth' in st: fired = True; break
        st = await g.ev("JSON.stringify({room:c2Room(), q:FFF_S2P6.b4Q(), r:[W.ryo.x|0,W.ryo.y|0], d:((document.getElementById('wdlg')||{}).innerText||'').slice(0,80)})")
        chk('karaoke: after the line the queued Booth 4 tap goes through (walks over / opens the booth line)', fired, st)
        chk('no page errors (karaoke)', not [e for e in g.errs if '404' not in e], g.errs[:3])
    n = sum(R); print(f'RESULT {n}/{len(R)} passed'); sys.exit(0 if n == len(R) else 1)
asyncio.run(main())
