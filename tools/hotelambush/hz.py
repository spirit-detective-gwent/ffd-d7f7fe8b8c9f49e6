"""hotelambush harness: reuses tools/hotelpull/h.py (Game) and its boot/SETUP for the Ch2 'cold water' step."""
import sys, os
from pathlib import Path
HP = Path(__file__).resolve().parents[1] / 'hotelpull'
sys.path.insert(0, str(HP))
import h
from real import real_win
OUT = os.environ.get('HZ_SHOTS', '/workspace/fff-testenv/out/v6568/hotelambush_shots')
SETUP = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='balanced'; SAVE.bond.lock=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; st.e.sealKnown=1;
  st.q.cq2_arrive=9; st.q.cq2_hq=9; st.q.cq2_scout=9; st.q.cq2_locks=0; st.qa='cq2_locks';
  st.e.run_fac='arc'; st.e.n13='done';
  %s
  try { c2QSync(); save(); } catch(e){}
  return 1; })()"""
HOOK = """(function(){ if(window.__hk) return 1; window.__hk=1; window.__ctxs=[]; var f0=fight; fight=function(grp,boss,ctx){ try{ window.__ctxs.push({grp:grp,ctx:ctx}) }catch(e){} return f0.apply(this,arguments) };
  window.__evs=[]; var e0=ev; ev=function(k){ try{ if(/world:(qs|c2v2|nq|s2|hp|ha|13u)/.test(k)) window.__evs.push(k)}catch(e){}; return e0.apply(this,arguments)}; return 1})()"""
ST = {
 'cold': "st.q.cq2_n_look=9; st.e.n13corner='dep'; st.q.cq2_nq_west=9; st.e.nq={udon:1,won:{udon:1,west:1}};",
 'paint': "st.q.cq2_n_look=9; st.e.n13corner='dep'; st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.e.nq={udon:1,won:{udon:1,west:1,hotel:1}};",
}
async def boot(g, extra, x, y, foe=None):
    pg = g.pg
    await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await g.wait(1500); await g.skipall()
    await g.ev("root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await g.wait(2500); await g.skipall(); await g.hush()
    await g.ev(HOOK)
    if foe: await g.ev("SAVE.foeStr=%r; FFF_UI.ST.set.foeStr=%r; localStorage.setItem('fff_set', JSON.stringify(FFF_UI.ST.set)); 1" % (foe, foe))
    await g.ev(SETUP % extra); await g.go('town', x, y, 0); await g.wait(1500)
    await g.ev("try{FFF_NQ.chainRepair(); FFF_NQ.crewSync()}catch(e){}"); await g.wait(1500); await g.hush()
