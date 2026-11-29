#!/workspace/pwenv/bin/python3
"""West Street: Rei stands on the sidewalk and talks; yankii looks sell only at the Game Center prize counter.
usage: test_stallfix.py   (FFD_INDEX=... for another index.html)
"""
import asyncio, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

ROOT = Path(os.environ.get('FFD_INDEX', str(Path(__file__).resolve().parents[2] / 'index.html'))).resolve()
WEST = dict(x0=1640, y0=1980, x1=1940, y1=2600)
ASPH = dict(x0=1700, y0=1980, x1=1880, y1=3300)
GYM_LANE = dict(x0=140, y0=2600, x1=1640, y1=2760)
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
    chk('keeper is Rei (npc_stall), not the Kampo Courier', who == 'npc_stall', who)
    chk('stand is on West Street sidewalk, off the asphalt lane',
        at[0] is not None and in_r(WEST, *at) and not in_r(ASPH, *at) and not in_r(GYM_LANE, *at), at)
    chk('stand is [1680, 2540]', at == NEW, at)
    chk('old Gym Lane coord is gone from yk_west', '[730, 2690]' not in blk, blk[:200])
    i = src.find('SHOPS.yk_west')
    chunk = src[i:i + 700] if i >= 0 else blk
    chk('yk_west has no yankii stock',
        all(s not in chunk for s in ('of_yankii', 'of_yankiis', 'of_yankiil')) and 'talkOnly: 1' in chunk and 'items: []' in chunk,
        chunk[:300])
    chk('no SHOPS item sells of_yankii', 'id: \'of_yankii\'' not in src and 'id: "of_yankii"' not in src)
    chk('toast does not promise a coat shop',
        "toast('West Street: Rei is at her stall.');" in src
        and "Rei\\u2019s coat stall is open" not in src
        and "Lantern Alley: the West Street stall is open." not in src)
    # prize counter keeps all three at the same token prices
    chk('prize UNI.arc still sells all three at 8/6/8 tokens',
        "['of_yankii', 'yankii', 8], ['of_yankiis', 'yankiis', 6], ['of_yankiil', 'yankiil', 8]" in src)
    chk('Kampo Courier quest stays at Lantern Alley [3300, 3360]',
        src.count("who: 'npc_courier', at: [3300, 3360]") >= 1)
    wt = ROOT.parent
    for k in ('npc_stall_map', 'npc_stall_walk', 'npc_stall_idle', 'npc_stall_fig'):
        chk(f'world/{k}.webp present', (wt / 'world' / (k + '.webp')).is_file())
    for k in ('rei_neutral', 'rei_angry'):
        chk(f'portraits/{k}.webp present', (wt / 'portraits' / (k + '.webp')).is_file())
    chk("PT_PAINT maps npc_stall to rei", "npc_stall:'rei'" in src)
    return who, at

async def live():
    async with h.Game(path='fierce', out='/workspace/v6568/review_stallfix') as g:
        await g.boot()
        st = await g.ev("""(function(){
          var st=c2S(); st.e=st.e||{}; st.e.vend_x2st=1; st.q=st.q||{}; st.q.cq2_nq_west=9;
          try { c2QSync(); save(); } catch(e){}
          return { vend: !!(st.e.vend_x2st), who: SHOPS.yk_west && SHOPS.yk_west.who,
                   at: SHOPS.yk_west && SHOPS.yk_west.at, items: (SHOPS.yk_west && SHOPS.yk_west.items) || [],
                   talkOnly: !!(SHOPS.yk_west && SHOPS.yk_west.talkOnly) };
        })()""")
        chk('runtime Rei at [1680,2540], empty items, talkOnly',
            st and st.get('who')=='npc_stall' and st.get('at')==[1680,2540]
            and st.get('items')==[] and st.get('talkOnly'), st)

        await g.go('town', 1710, 2540)
        info = await g.ev("""(function(){
          try { if (typeof c2PopC==='function') c2PopC('town'); } catch(e2){}
          try { if (typeof tagRefresh==='function') tagRefresh(); } catch(eR){}
          var Y = SHOPS.yk_west, s = W.c2shop && W.c2shop.yk_west;
          var built = [];
          try { if (typeof c2TagsC==='function') c2TagsC(built); } catch(e3){}
          var t = built.filter(function(q){ return q && q.key==='c2_town:shop:yk_west'; });
          if (!t.length) t = (W.tagL||[]).filter(function(q){ return q && (q.key==='c2_town:shop:yk_west' || (q.lab==='Talk' && Y && Math.hypot((q.ax||q.x)-Y.at[0],(q.ay||q.y)-Y.at[1])<80)); });
          var oldNear = (W.c2shop && Object.keys(W.c2shop).some(function(id){
            var q=W.c2shop[id]; return q && Math.hypot(q.x-730,q.y-2690)<40;
          }));
          var walk = (typeof walkableAt==='function') ? !!(Y && walkableAt(Y.at[0], Y.at[1])) : null;
          var hit = t[0] ? { R: t[0].R, ax: t[0].ax, ay: t[0].ay, lab: t[0].lab, key: t[0].key } : null;
          return {
            room: (typeof c2Room==='function')?c2Room():null,
            spawned: !!(s && s.el && s.el.parentNode),
            who: s && (s.el.dataset.npc || s.el.dataset.who),
            xy: s ? [Math.round(s.x), Math.round(s.y)] : null,
            walk: walk, oldNear: !!oldNear, tag: hit
          };
        })()""")
        chk('Rei spawned in town at [1680, 2540]', info and info.get('spawned') and info.get('who')=='npc_stall' and info.get('xy')==[1680,2540], info)
        chk('stand is walkable', info and info.get('walk') is not False, info)
        chk('no shop NPC mid Gym Lane at [730, 2690]', info and not info.get('oldNear'), info)
        tag = (info or {}).get('tag') or {}
        chk('Talk tag (not Shop), hit R >= 44, ay at least 44px below origin',
            tag.get('lab')=='Talk' and (tag.get('R') or 0) >= 44 and (tag.get('ay') or 0) - 2540 >= 44, tag)

        opened = await g.ev("""(function(){
          if (W.ryo) { W.ryo.x=1710; W.ryo.y=2540; try{place(W.ryo,0);camera(true);}catch(e){} }
          try { shopClose(); } catch(e0){}
          try { c2Shop('yk_west'); } catch(e){ return {err: String(e&&e.message||e)}; }
          var m=document.getElementById('wshop');
          var shopOn=!!(m && m.className && m.className.indexOf('on')>=0 && (m.querySelectorAll('.shit')||[]).length);
          return { shopOn: shopOn, buy: (typeof shopBuy==='function') ? shopBuy('yk_west','of_yankii') : 'nobuy', Wdlg: !!W.dlg };
        })()""")
        chk('talking to Rei does not open a shop UI', opened and not opened.get('shopOn') and opened.get('buy') is False, opened)
        talk = None
        for _ in range(20):
            await g.wait(200)
            # skip a typing beat if the line is still filling
            await g.pg.evaluate("""()=>{var d=document.getElementById('wdlg'); if(!d) return; d.click(); var b=d.querySelector('.tw'); if(b) b.click();}""")
            talk = await g.ev("""(function(){
              var d=document.getElementById('wdlg');
              var txt=((d&&d.innerText)||'');
              var nm=(d&&d.querySelector('.snm')&&d.querySelector('.snm').textContent)||'';
              var line=(d&&d.querySelector('.tw p')&&d.querySelector('.tw p').textContent)||'';
              return { dlg: !!(d && d.className && /\bon\b/.test(d.className)), txt: (txt+' '+line).slice(0,400), name: nm, line: line };
            })()""")
            if talk and 'Long coats' in ((talk.get('txt') or '') + (talk.get('line') or '')):
                break
        body = (((talk or {}).get('txt') or '') + ' ' + ((talk or {}).get('line') or '')).replace('\u2060','').replace('⁠','')
        chk('Rei says her coat line, no yen stock',
            talk and talk.get('name')=='Rei' and 'Long coats' in body
            and 'Need ¥' not in body and 'Tokk' not in body,
            talk)
        # close dialog
        await g.hush()

        # already-owned outfits stay owned; prize counter still sells all three at 8/6/8
        own = await g.ev("""(function(){
          var g=gearS(); g.of=g.of||{}; g.of.yankii=1; save();
          var before=ofOwned('yankii');
          var uni=(window.FFF_S2P6 && FFF_S2P6.UNI && FFF_S2P6.UNI.arc) || [];
          var prices=uni.map(function(u){return [u[1], u[2]];});
          var a=FFF_S2P6.A6(); a.tok=20; a.spent=0;
          var ownedShades=ofOwned('yankiis');
          FFF_S2P6.buyUni(['of_yankiis','yankiis',6]);
          var afterShades=ofOwned('yankiis');
          var spent=FFF_S2P6.A6().spent;
          // buying the already-owned tokkofuku must not clear it or spend again
          var spent0=spent; FFF_S2P6.buyUni(['of_yankii','yankii',8]);
          return { before: before, afterYankii: ofOwned('yankii'), prices: prices,
                   shadesBefore: ownedShades, shadesAfter: afterShades, spent: spent,
                   spentAfterOwned: FFF_S2P6.A6().spent, fac: c2S().e.run_fac,
                   strip: !!(FFF_S2P6.stripOpen && FFF_S2P6.stripOpen()) };
        })()""")
        chk('save that already owns tokkōfuku keeps it', own and own.get('before') and own.get('afterYankii'), own)
        chk('prize counter UNI.arc is yankii 8, shades 6, leopard 8',
            own and own.get('prices')==[['yankii',8],['yankiis',6],['yankiil',8]], own)
        chk('buyUni grants an unowned look and spends tokens',
            own and own.get('shadesBefore') is False and own.get('shadesAfter') is True and own.get('spent')==6, own)
        chk('buyUni on an already-owned look is a no-op (still owned, no extra spend)',
            own and own.get('afterYankii') and own.get('spentAfterOwned')==own.get('spent'), own)

        # prize() lists all three (even if tokkofuku already owned)
        prize = await g.ev("""(function(){
          try { FFF_S2P6.prize(); } catch(e){ return {err:String(e&&e.message||e)}; }
          var d=document.getElementById('wdlg');
          var txt=((d&&d.innerText)||'');
          return { dlg:!!(d&&/\\bon\\b/.test(d.className)), txt: txt.slice(0,600) };
        })()""")
        t = (prize or {}).get('txt') or ''
        chk('prize counter lists all three yankii looks',
            prize and prize.get('dlg') and 'Tokk' in t and 'Tinted Shades' in t and 'Leopard Hachimaki' in t, prize)
        await g.hush()

        await g.go('town', 730, 2690)
        empty = await g.ev("""(function(){
          var near=(W.c2shop&&W.c2shop.yk_west)?Math.hypot(W.c2shop.yk_west.x-730,W.c2shop.yk_west.y-2690):9999;
          var tags=(W.tagL||[]).filter(function(q){return q && (q.lab==='Shop'||q.lab==='Talk') && Math.hypot((q.ax||q.x)-730,(q.ay||q.y)-2690)<80;});
          return { near: Math.round(near), nTags: tags.length };
        })()""")
        chk('from Gym Lane mid-street Rei is far away', empty and empty.get('near',0) > 200, empty)
        chk('no Talk/Shop tag at the old mid-street stand', empty and empty.get('nTags')==0, empty)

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
