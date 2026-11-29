#!/workspace/pwenv/bin/python3
"""Kampo block is neutral; taken streets drop old-gang ambients and get crew posts.
usage: test_kampogoons.py   (FFD_INDEX=... for another index.html)
"""
import asyncio, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

ROOT = Path(os.environ.get('FFD_INDEX', str(Path(__file__).resolve().parents[2] / 'index.html'))).resolve()
OUT = Path(os.environ.get('KAMPO_OUT', '/workspace/v6568/review_kampogoons'))
R = []

KAMPO = dict(x0=140, y0=1980, x1=600, y1=2600)
FRONT = dict(x0=140, y0=2600, x1=600, y1=2760)
H1 = dict(x0=140, y0=1580, x1=640, y1=1980)
WEST = dict(x0=1640, y0=1980, x1=1940, y1=2600)

# crewpose / QS post coords (ported)
QS_POSTS = {
    'west':  [(1678, 2236), (1688, 2292)],
    'hotel': [(1696, 866), (1756, 878)],
    'waga':  [(2666, 3168), (2654, 3224)],
    'wall':  [(186, 1088), (208, 1264)],
    'door':  [(436, 866), (468, 886)],
}
OLD_QS = [(1735, 2225), (1840, 2232), (1690, 965), (1985, 965),
          (255, 1130), (255, 1290), (275, 955), (395, 955),
          (2640, 3190), (2700, 3192)]
GONE = ['H4W1', 'H4W2', 'H4K1', 'H4K2']


def chk(name, ok, info=''):
    R.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:400]), flush=True)


def in_r(r, x, y):
    return r['x0'] <= x < r['x1'] and r['y0'] <= y < r['y1']


def src():
    return ROOT.read_text(encoding='utf-8')


def static():
    s = src()
    for eid in GONE:
        chk('no event ' + eid, s.count("id: '%s'" % eid) == 0, s.count("id: '%s'" % eid))

    # Q.H no longer includes the Kampo lot
    q = s.split('var Q = {', 1)[1].split('var B = {', 1)[0]
    chk('Q.H drops Kampo lot', '[140, 1980, 600, 2600]' not in q)
    chk('Q.H keeps Machi Motors', '[140, 2760, 700, 3300]' in q)
    chk('Q.H bath row starts at 600', '[600, 2600, 880, 2760]' in q)

    chk('herb_front exclusion once', s.count("['herb_front', 140, 2600, 600, 2760]") == 1)
    chk('C2L hole punches herbalist', '[140, 1980, 800, 2760]' in s)
    chk('H4 area east of Kampo', "name: 'Bath Row (east of Kampo)'" in s)

    chk('playerHolds helper', 'function playerHolds(' in s)
    chk('leadDown helper', 'function leadDown(' in s)
    chk('spotOk gates playerHolds', 'if (playerHolds(x, y, E.g)) return false;' in s)
    chk('tick drops taken scenes', "dropLive(L, 'taken')" in s)
    chk('C2EV exports tick', 'now: now, tick: tick,' in s)
    chk('autoHoldPosts', 'function autoHoldPosts(' in s)
    chk('sweep posts when !act', 'posts(); autoHoldPosts(); postIdle(); if (!act()) return;' in s)

    for zid, pts in QS_POSTS.items():
        for x, y in pts:
            chk('qs post %s %s,%s' % (zid, x, y), ('x: %s, y: %s' % (x, y)) in s)
    for x, y in OLD_QS:
        chk('old mid-road post gone %s,%s' % (x, y), ('[%s, %s]' % (x, y)) not in s.split('var ZONES = [', 1)[1].split('QS.ZONES', 1)[0])

    # Masa (Riders) turf never included Kampo
    r = q  # wait, that's Q.H and all Q
    whole_q = s.split('var Q = {', 1)[1].split('var B = {', 1)[0]
    # Riders rects shouldn't cover 205,2628
    chk('Riders Q present', 'R: [[' in whole_q)

    m = re.search(r"FFF_BUILD\s*=\s*['\"]([^'\"]+)", s)
    chk('FFF_BUILD unbumped', m and 'v6567' not in (m.group(1) or '') and 'v6568' not in (m.group(1) or ''), m.group(1) if m else None)


EARLY = """(function(){
  var st=c2S(); st.e=st.e||{}; st.q=st.q||{};
  st.e.run_fac=''; st.e.seal_sento=0; st.e.down_bat=0; st.e.c2lMap=1; st.e.roam=1; st.e.called=1;
  st.q.cq2_nq_west=0; st.q.cq2_nq_cold=0; st.q.cq2_nq_paint=0; st.q.cq2_nq_door=0;
  try { c2QSync(); save(); } catch(e){}
  try { if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); } catch(e2){}
  return {
    qH: !!(FFF_C2TURF && FFF_C2TURF.inQ && FFF_C2TURF.inQ('H', 205, 2628)),
    qHshop: !!(FFF_C2TURF && FFF_C2TURF.inQ('H', 300, 2300)),
    qR: !!(FFF_C2TURF && FFF_C2TURF.inQ && FFF_C2TURF.inQ('R', 205, 2628)),
    qAt: FFF_C2TURF && FFF_C2TURF.quarterAt && FFF_C2TURF.quarterAt(205, 2628),
    ex: FFF_C2EV && FFF_C2EV.exclusionAt && FFF_C2EV.exclusionAt(205, 2628),
    exShop: FFF_C2EV && FFF_C2EV.exclusionAt && FFF_C2EV.exclusionAt(300, 2300),
    ids: (FFF_C2EV && FFF_C2EV.EVENTS || []).map(function(e){return e.id}),
    h1ok: !!(FFF_C2TURF && FFF_C2TURF.spotOk && FFF_C2EV && FFF_C2EV.EV_BY && FFF_C2EV.EV_BY.H1W1 && FFF_C2TURF.spotOk(FFF_C2EV.EV_BY.H1W1)),
    holds: !!(FFF_C2TURF && FFF_C2TURF.playerHolds && FFF_C2TURF.playerHolds(230, 1955, 'H')),
    down: !!(FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown('H'))
  };
})()"""

TAKEN = """(function(){
  var st=c2S(); st.e=st.e||{}; st.q=st.q||{}; st.e.nq=st.e.nq||{}; st.e.nq.won=st.e.nq.won||{};
  st.e.run_fac='arc'; st.e.seal_sento=1; st.e.down_bat=1; st.e.c2lMap=1; st.e.roam=1; st.e.called=1;
  st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
  st.q.cq2_s2_waga=9; st.e.nq.won.x3=1;
  try { c2QSync(); save(); } catch(e){}
  try { if (FFF_C2EV && FFF_C2EV.clear) FFF_C2EV.clear(); } catch(e0){}
  try { if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); } catch(e2){}
  var evs = (FFF_C2EV && FFF_C2EV.EVENTS) || [];
  var h1 = evs.filter(function(e){ return e.sec === 'H1'; });
  var posts = {};
  if (FFF_QS && FFF_QS.NP) Object.keys(FFF_QS.NP).forEach(function(k){
    posts[k] = (FFF_QS.NP[k]||[]).filter(function(s){ return s && s.el && s.el.parentNode && !s.gone; }).map(function(s){
      return { x: Math.round(s.x), y: Math.round(s.y), pose: s.qsPose || '', qsfr: s.qsfr, id: s.id };
    });
  });
  return {
    downH: !!(FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown('H')),
    downP: !!(FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown('P')),
    holdsH1: !!(FFF_C2TURF && FFF_C2TURF.playerHolds && FFF_C2TURF.playerHolds(230, 1955, 'H')),
    holdsWest: !!(FFF_C2TURF && FFF_C2TURF.playerHolds && FFF_C2TURF.playerHolds(1740, 2220)),
    holdsKampo: !!(FFF_C2TURF && FFF_C2TURF.playerHolds && FFF_C2TURF.playerHolds(205, 2628, 'H')),
    h1ok: !!(FFF_C2TURF && FFF_C2TURF.spotOk && FFF_C2EV && FFF_C2EV.EV_BY && FFF_C2EV.EV_BY.H1W1 && FFF_C2TURF.spotOk(FFF_C2EV.EV_BY.H1W1)),
    westWon: !!(FFF_QS && FFF_QS.zoneAt && FFF_QS.zoneAt(1740, 2220) && FFF_QS.zoneAt(1740, 2220).won()),
    forceH1: (function(){ try { return FFF_C2EV.force('H1W1', { ignoreEx:1, ignoreRoam:1, ignoreCap:1, ignoreMax:1, ignoreRegion:1, ignoreCd:1, ignoreDown:1 }); } catch(e){ return { ok:0, why:String(e) }; } })(),
    liveAfterTick: (function(){
      try { if (FFF_C2EV && FFF_C2EV.tick) FFF_C2EV.tick(16); else if (typeof c2Frame==='function') c2Frame(16); } catch(eT){}
      return (FFF_C2EV.live && FFF_C2EV.live()) || [];
    })(),
    posts: posts,
    h1wall: h1.filter(function(e){ return e.kind==='wall'; }).map(function(e){ return [e.id, e.x, e.y]; }),
    kampoNpc: (function(){
      var n=[];
      (W.npc||[]).concat(Object.keys(window).length?[]:[]).forEach(function(){});
      var els = document.querySelectorAll('.wsp');
      els.forEach(function(el){
        /* sprites near Kampo lantern */
      });
      var near=[];
      function add(s){
        if (!s || s.gone || s.x==null) return;
        if (s.x>=140 && s.x<600 && s.y>=2500 && s.y<2760 && !s.qsfr) near.push({id:s.id,x:Math.round(s.x),y:Math.round(s.y),qsfr:!!s.qsfr});
      }
      (W.dgF||[]).forEach(function(f){ if (f && f.s) add(f.s); });
      if (typeof c2Npcs==='function') {}
      if (W.npc) (Array.isArray(W.npc)?W.npc:[]).forEach(add);
      /* also scan QS.NP */
      if (FFF_QS && FFF_QS.NP) Object.keys(FFF_QS.NP).forEach(function(k){ (FFF_QS.NP[k]||[]).forEach(add); });
      return near;
    })()
  };
})()"""


async def live():
    async with h.Game(path='fierce', out=str(OUT), seal2=False) as g:
        await g.boot()
        early = await g.ev(EARLY)
        chk('early: Kampo street not in Q.H', early.get('qH') is False, early)
        chk('early: Kampo shop not in Q.H', early.get('qHshop') is False, early)
        chk('early: Masa/Riders do not own Kampo', early.get('qR') is False, early)
        chk('early: Kampo quarter is neutral', early.get('qAt') in ('neutral', '', None) or (early.get('qAt') not in ('H', 'R', 'P', 'S')), early.get('qAt'))
        chk('early: frontage excluded', early.get('ex') in ('herb_front', 'herb_door', 'herbalist'), early.get('ex'))
        chk('early: shop excluded', early.get('exShop') == 'herbalist', early.get('exShop'))
        ids = early.get('ids') or []
        for eid in GONE:
            chk('early: no ' + eid, eid not in ids, ids)
        chk('early: H1 still spawnable (Gōda holds)', early.get('h1ok') is True, early)
        chk('early: H1 not player-held', early.get('holds') is False, early)
        chk('early: Hustlers not down', early.get('down') is False, early)

        taken = await g.ev(TAKEN)
        chk('taken: Gōda/Hustlers down (seal_sento, not bat)', taken.get('downH') is True, taken)
        chk('taken: Nails not stood down on Nails run', taken.get('downP') is False, taken)
        chk('taken: H1 plaza player-held', taken.get('holdsH1') is True, taken)
        chk('taken: West Street player-held', taken.get('holdsWest') is True, taken)
        chk('taken: H1W1 spotOk false', taken.get('h1ok') is False, taken)
        chk('taken: West Street marked won', taken.get('westWon') is True, taken)
        # force may appear to spawn (ignore flags) but tick must drop it
        live_ids = taken.get('liveAfterTick') or []
        chk('taken: forced H1W1 does not stay live', 'H1W1' not in live_ids, {'force': taken.get('forceH1'), 'live': live_ids})

        posts = taken.get('posts') or {}
        west = posts.get('west') or []
        chk('taken: two West Street crew posts', len(west) == 2, west)
        if west:
            chk('taken: West posts are qsfr crew', all(p.get('qsfr') == 'west' for p in west), west)
            chk('taken: West posts off old mid-road', all((p['x'], p['y']) not in OLD_QS for p in west), west)

        hold_h1 = posts.get('hold_H1') or []
        chk('taken: H1 plaza filled with crew posts', len(hold_h1) >= 1, posts)
        if hold_h1:
            chk('taken: H1 posts at former wall spots', all(abs(p['x'] - 230) < 200 and 1900 <= p['y'] <= 2000 or 1580 <= p['y'] <= 1680 for p in hold_h1), hold_h1)
            chk('taken: H1 posts are player crew (qsfr)', all(p.get('qsfr') == 'hold_H1' for p in hold_h1), hold_h1)

        # no leftover non-crew gang guys on the Kampo frontage
        near = taken.get('kampoNpc') or []
        chk('taken: no old-gang NPCs on Kampo frontage', near == [], near)

        # walk to the two review streets so hooks have a world pos
        await g.go('town', 300, 2680)
        await g.wait(400)
        await g.ev("try{if(FFF_QS&&FFF_QS.sweep)FFF_QS.sweep()}catch(e){} 1")
        still = await g.ev("""(function(){
          var near=[];
          function add(s, tag){
            if(!s||s.gone||s.x==null) return;
            if(s.x>=140&&s.x<600&&s.y>=2500&&s.y<2760) near.push({tag:tag,id:s.id,x:Math.round(s.x),y:Math.round(s.y),qsfr:s.qsfr||null});
          }
          (W.dgF||[]).forEach(function(f){ if(f&&f.s) add(f.s,'dg'); });
          if(FFF_QS&&FFF_QS.NP) Object.keys(FFF_QS.NP).forEach(function(k){ (FFF_QS.NP[k]||[]).forEach(function(s){ add(s,'np-'+k); }); });
          return { near: near, live: (FFF_C2EV&&FFF_C2EV.live&&FFF_C2EV.live())||[], ex: FFF_C2EV.exclusionAt(205,2628) };
        })()""")
        chk('at Kampo: still no H4 scene', all(i not in (still.get('live') or []) for i in GONE), still)
        chk('at Kampo: frontage excluded', still.get('ex') in ('herb_front', 'herb_door', 'herbalist'), still)
        leftover = [n for n in (still.get('near') or []) if not n.get('qsfr')]
        chk('at Kampo: no ambient gang sprites on the shop front', leftover == [], still)


async def main():
    print('index', ROOT)
    static()
    await live()
    failed = R.count(False)
    print('%d/%d PASS' % (len(R) - failed, len(R)))
    if failed:
        sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())
