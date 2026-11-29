#!/workspace/pwenv/bin/python3
"""West Street stall: Rei stands on the West Street sidewalk, not the Kampo Courier mid Gym Lane.
usage: test_stallfix.py   (FFD_INDEX=... for another index.html)
"""
import asyncio, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

ROOT = Path(os.environ.get('FFD_INDEX', str(Path(__file__).resolve().parents[2] / 'index.html'))).resolve()
WEST = dict(x0=1640, y0=1980, x1=1940, y1=2600)
ASPH = dict(x0=1700, y0=1980, x1=1880, y1=3300)  # west-street asphalt lane
GYM_LANE = dict(x0=140, y0=2600, x1=1640, y1=2760)
OLD = (730, 2690)
NEW = (1680, 2540)
R = []

def chk(name, ok, info=''):
    R.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:400]), flush=True)

def in_r(r, x, y):
    return r['x0'] <= x < r['x1'] and r['y0'] <= y < r['y1']

def static():
    src = ROOT.read_text(encoding='utf-8')
    m = re.search(r"SHOPS\.yk_west\s*=\s*\{([^}]+)\}", src)
    chk('SHOPS.yk_west exists', bool(m), 'missing')
    blk = m.group(1) if m else ''
    who = re.search(r"who:\s*'([^']+)'", blk)
    at = re.search(r"at:\s*\[(\d+),\s*(\d+)\]", blk)
    who = who.group(1) if who else ''
    at = (int(at.group(1)), int(at.group(2))) if at else (None, None)
    chk('vendor is Rei (npc_stall), not the Kampo Courier', who == 'npc_stall', who)
    chk('stand is on West Street sidewalk, off the asphalt lane',
        at[0] is not None and in_r(WEST, *at) and not in_r(ASPH, *at) and not in_r(GYM_LANE, *at),
        at)
    chk('stand is the intended sidewalk mouth [1680, 2540]', at == NEW, at)
    chk('old Gym Lane mid-asphalt coord is gone from yk_west', '[730, 2690]' not in blk, blk[:200])
    chk('Kampo Courier is not the stall keeper', "who: 'npc_courier'" not in blk, blk[:200])
    chk('toast names West Street / Rei, not Lantern Alley',
        "toast('West Street: Rei\\u2019s coat stall is open.')" in src
        and "Lantern Alley: the West Street stall is open." not in src)
    # stock still the three yankii looks, yen prices unchanged
    chk('stall still sells the three yankii looks',
        all(s in blk for s in ("of_yankii", "of_yankiis", "of_yankiil")))
    # courier remains a lantern-alley character
    chk('Kampo Courier quest stay at Lantern Alley [3300, 3360]',
        src.count("who: 'npc_courier', at: [3300, 3360]") >= 1)
    # Rei art + portrait files
    wt = ROOT.parent
    for k in ('npc_stall_map', 'npc_stall_walk', 'npc_stall_idle', 'npc_stall_fig'):
        chk(f'world/{k}.webp present', (wt / 'world' / (k + '.webp')).is_file())
    for k in ('rei_neutral', 'rei_angry'):
        chk(f'portraits/{k}.webp present', (wt / 'portraits' / (k + '.webp')).is_file())
    chk("PT_PAINT maps npc_stall to rei", "npc_stall:'rei'" in src or 'npc_stall:"rei"' in src or "npc_stall: 'rei'" in src)
    return who, at

async def live():
    async with h.Game(path='fierce', out='/workspace/v6568/review_stallfix') as g:
        await g.boot()
        st = await g.ev("""(function(){
          var st=c2S(); st.e=st.e||{}; st.e.vend_x2st=1; st.q=st.q||{}; st.q.cq2_nq_west=9;
          try { c2QSync(); save(); } catch(e){}
          return { vend: !!(st.e.vend_x2st), shop: !!(typeof SHOPS!=='undefined' && SHOPS.yk_west),
                   who: SHOPS.yk_west && SHOPS.yk_west.who, at: SHOPS.yk_west && SHOPS.yk_west.at };
        })()""")
        chk('runtime shop who/at', st and st.get('who')=='npc_stall' and st.get('at')==[1680,2540], st)

        # pop shops on town and inspect
        info = await g.ev("""(function(){
          try { c2Go('town', [1680, 2620, 0]); } catch(e){}
          try { if (typeof c2Pop==='function') c2Pop(); if (typeof c2PopC==='function') c2PopC('town'); } catch(e2){}
          var Y = SHOPS.yk_west, s = W.c2shop && W.c2shop.yk_west;
          var tags = (typeof c2Tags==='function') ? (c2Tags('town')||[]) : [];
          if (typeof c2TagsC==='function') { try { var o=[]; c2TagsC('town'); } catch(e3){} }
          var t = (W.tagL||[]).filter(function(q){ return q && (q.key==='c2_town:shop:yk_west' || (q.lab==='Shop' && Y && Math.hypot((q.ax||q.x)-Y.at[0], (q.ay||q.y)-Y.at[1])<80)); });
          var oldNear = (W.c2shop && Object.keys(W.c2shop).some(function(id){
            var q=W.c2shop[id]; return q && Math.hypot(q.x-730,q.y-2690)<40;
          })) || (W.tagL||[]).some(function(q){ return q && q.lab==='Shop' && Math.hypot((q.ax||q.x)-730,(q.ay||q.y)-2690)<60; });
          var walk = (typeof walkableAt==='function') ? walkableAt(Y.at[0], Y.at[1]) : null;
          var hit = t[0] ? { R: t[0].R, ax: t[0].ax, ay: t[0].ay, lab: t[0].lab, key: t[0].key } : null;
          return {
            room: (typeof c2Room==='function')?c2Room():null,
            spawned: !!(s && s.el && s.el.parentNode),
            who: s && (s.el.dataset.npc || s.el.dataset.who),
            xy: s ? [Math.round(s.x), Math.round(s.y)] : null,
            walk: walk,
            oldNear: !!oldNear,
            shops: W.c2shop ? Object.keys(W.c2shop) : [],
            tag: hit,
            nTags: (W.tagL||[]).length
          };
        })()""")
        chk('stall NPC spawned in town', info and info.get('spawned'), info)
        chk('spawned character is npc_stall (Rei)', info and info.get('who')=='npc_stall', info)
        chk('spawned at [1680, 2540]', info and info.get('xy')==[1680,2540], info)
        chk('stand is walkable (player can approach)', info and info.get('walk') is not False, info)
        chk('no shop NPC or Shop tag mid Gym Lane at [730, 2690]', info and not info.get('oldNear'), info)
        tag = (info or {}).get('tag') or {}
        chk('Shop tag present, hit R >= 44 and ay offset >= 44',
            tag.get('lab')=='Shop' and (tag.get('R') or 0) >= 44 and True,
            tag)
        if tag:
            # ay is the approach / hit point; c2Tags sets ay: s.y+44
            chk('Shop hit ay is at least 44px below the sprite origin',
                (tag.get('ay') or 0) - 2540 >= 44, tag)

        # open the shop from next to her and read the header / stock / portrait
        shop = await g.ev("""(function(){
          if (W.ryo) { W.ryo.x=1710; W.ryo.y=2540; try{place(W.ryo,0);camera(true);}catch(e){} }
          try { c2Shop('yk_west'); } catch(e){ return {err: String(e&&e.message||e)}; }
          var m=document.getElementById('wshop');
          var hd=m && m.querySelector('.shhd');
          var b=hd && hd.querySelector('b');
          var p=hd && hd.querySelector('p');
          var pt=hd && hd.querySelector('.shpt');
          var bg=(pt && (pt.style.backgroundImage||'')) || '';
          var items=[].map.call(m?m.querySelectorAll('.shit b'):[], function(el){return el.textContent;});
          var buttons=[].map.call(m?m.querySelectorAll('.shit button'):[], function(el){return el.textContent;});
          return { on: !!(m && m.className.indexOf('on')>=0), title: b && b.textContent, hi: p && p.textContent,
                   bg: bg.slice(0,240), items: items, buttons: buttons,
                   ptPaint: (typeof ptPaintUrl==='function') ? (ptPaintUrl('npc_stall','neutral')||'') : '',
                   courierPt: (typeof ptPaintUrl==='function') ? (ptPaintUrl('npc_courier','neutral')||'') : '' };
        })()""")
        chk('shop UI opens as West Street Stall', shop and shop.get('on') and shop.get('title')=='West Street Stall', shop)
        hi = (shop or {}).get('hi') or ''
        chk('greeting is the coat-stall line', 'Long coats' in hi and "Nails" in hi, hi)
        items = ' | '.join((shop or {}).get('items') or [])
        chk('stock is the three yankii outfits (not moved off this stall)',
            'Tokk' in items and 'Tinted Shades' in items and 'Leopard Hachimaki' in items, items)
        pt = (shop or {}).get('ptPaint') or ''
        cpt = (shop or {}).get('courierPt') or ''
        bg = (shop or {}).get('bg') or ''
        chk('shop portrait is Rei, not the Kampo Courier',
            ('rei' in pt or 'rei' in bg) and 'courier' not in bg.lower() and pt != cpt,
            {'pt': pt, 'bg': bg[:180], 'courier': cpt})

        # Gym Lane mid-street should be empty of this vendor
        await g.go('town', 730, 2690)
        empty = await g.ev("""(function(){
          var near=(W.c2shop&&W.c2shop.yk_west)?Math.hypot(W.c2shop.yk_west.x-730,W.c2shop.yk_west.y-2690):9999;
          var tags=(W.tagL||[]).filter(function(q){return q && q.lab==='Shop' && Math.hypot((q.ax||q.x)-730,(q.ay||q.y)-2690)<80;});
          return { near: Math.round(near), nTags: tags.length };
        })()""")
        chk('from Gym Lane mid-street the stall is far away', empty and empty.get('near',0) > 200, empty)
        chk('no Shop tag at the old mid-street stand', empty and empty.get('nTags')==0, empty)

        chk('no page errors', not [e for e in g.errs if '404' not in str(e)], g.errs[:4])

async def main():
    print('INDEX', ROOT, flush=True)
    static()
    await live()
    failed = R.count(False)
    print(('PASS' if not failed else 'FAIL') + f' test_stallfix {len(R)-failed}/{len(R)}', flush=True)
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    asyncio.run(main())
