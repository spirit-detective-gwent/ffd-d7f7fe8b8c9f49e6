"""stealth harness: reuses tools/hotelpull/h.py (Game). Boots a Nails-run Ch2 save at a given takeover street."""
import sys, os, json
from pathlib import Path
HP = Path(__file__).resolve().parents[1] / 'hotelpull'
sys.path.insert(0, str(HP))
import h
from real import real_win
OUT = os.environ.get('SK_SHOTS', '/workspace/v6568/stealth_shots')
SETUP = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='balanced'; SAVE.bond.lock=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; st.e.sealKnown=1;
  st.q.cq2_arrive=9; st.q.cq2_hq=9; st.q.cq2_scout=9; st.q.cq2_locks=0; st.qa='cq2_locks';
  st.e.run_fac='arc'; st.e.n13='done'; st.e.n13r='bat';
  %s
  try { c2QSync(); save(); } catch(e){}
  return 1; })()"""
HOOK = """(function(){ if(window.__hk) return 1; window.__hk=1; window.__ctxs=[]; var f0=fight; fight=function(grp,boss,ctx){ try{ window.__ctxs.push({grp:grp,ctx:JSON.parse(JSON.stringify(ctx||{}))}) }catch(e){} return f0.apply(this,arguments) };
  window.__evs=[]; var e0=ev; ev=function(k){ try{ if(/world:(qs|c2v2|nq|s2|hp|ha|13u|sk|amb2|ac)/.test(k)) window.__evs.push(k)}catch(e){}; return e0.apply(this,arguments)}; return 1})()"""
W1 = "st.q.cq2_n_look=9; st.q.cq2_n_meet=9; st.q.cq2_n_tin=9; st.e.n13corner='bat'; st.e.nq={udon:1,won:{udon:1}};"
ST = {
 'look': "st.e.n13='look'; st.q.cq2_n_meet=9; st.q.cq2_n_tin=9; st.q.cq2_n_look=0; st.qa='cq2_n_look';",
 'west': W1 + "st.q.cq2_nq_west=0; st.e.nq.west='w1'; st.qa='cq2_nq_west';",
 'west2': W1 + "st.q.cq2_nq_west=0; st.e.nq.west='w2'; st.f.nq_w1_0=1; st.f.nq_w1_1=1; st.qa='cq2_nq_west';",
 'cold': W1 + "st.q.cq2_nq_west=9; st.e.nq.west='done'; st.e.nq.won.west=1; st.q.cq2_nq_cold=0; st.qa='cq2_nq_cold';",
 'paint': W1 + "st.q.cq2_nq_west=9; st.e.nq.west='done'; st.e.nq.won.west=1; st.q.cq2_nq_cold=9; st.e.nq.won.hotel=1; st.q.cq2_nq_paint=0; st.qa='cq2_nq_paint';",
 'door': W1 + "st.q.cq2_nq_west=9; st.e.nq.west='done'; st.e.nq.won.west=1; st.q.cq2_nq_cold=9; st.e.nq.won.hotel=1; st.q.cq2_nq_paint=9; st.e.nq.won.wall=1; st.q.cq2_nq_door=0; st.qa='cq2_nq_door';",
 'waga': W1 + "st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9; st.q.cq2_nq_seal=9; st.e.seal_sento=1; st.e.nq.west='done'; st.e.nq.won.west=1; st.e.nq.won.hotel=1; st.e.nq.won.wall=1; st.q.cq2_s2_waga=0; st.e.nq.waga='w1'; st.qa='cq2_s2_waga';",
 'waga2': W1 + "st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9; st.q.cq2_nq_seal=9; st.e.seal_sento=1; st.e.nq.west='done'; st.e.nq.won.west=1; st.e.nq.won.hotel=1; st.e.nq.won.wall=1; st.q.cq2_s2_waga=0; st.e.nq.waga='w2'; st.f.s2_w1_0=1; st.f.s2_w1_1=1; st.qa='cq2_s2_waga';",
 'taken': "st.q.cq2_n_look=9; st.e.n13corner='bat'; st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9; st.e.nq={udon:1,west:'done',won:{udon:1,west:1,hotel:1,wall:1,x3:1}};",
}
AT = {'look': (960, 3460), 'west': (1790, 1990), 'west2': (1790, 2200), 'cold': (1890, 1060), 'paint': (420, 1200), 'door': (335, 1040), 'waga': (2400, 3250), 'waga2': (2400, 3250), 'taken': (1790, 2260)}
FOES = """(W.dgF||[]).filter(function(o){return o.s&&o.s.el&&o.s.el.parentNode&&!o.gone}).map(function(o){return {k:o.key,crew:o.crew,id:o.id,x:Math.round(o.s.x),y:Math.round(o.s.y),fa:o.fa!=null?+o.fa.toFixed(2):null,face:o.face,post:o.skPost?o.skPost.pose:null,hold:!!o.qsHold}})"""
async def boot(g, key, foe=None, at=None):
    pg = g.pg
    await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await g.wait(1500); await g.skipall()
    await g.ev("root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await g.wait(2500); await g.skipall(); await g.hush()
    await g.ev(HOOK)
    if foe: await g.ev("SAVE.foeStr=%r; FFF_UI.ST.set.foeStr=%r; localStorage.setItem('fff_set', JSON.stringify(FFF_UI.ST.set)); 1" % (foe, foe))
    await g.ev(SETUP % ST[key]); x, y = at or AT[key]; await g.go('town', x, y, 0); await g.wait(1500)
    await g.ev("try{FFF_NQ.chainRepair(); FFF_NQ.crewSync()}catch(e){} try{FFF_S2&&FFF_S2.crewSync&&FFF_S2.crewSync()}catch(e){} try{FFF_QS.sweep()}catch(e){} 1"); await g.wait(1500); await g.hush()
