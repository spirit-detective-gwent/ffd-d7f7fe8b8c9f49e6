#!/workspace/pwenv/bin/python3
"""Before/after stills of Tome-baa's Talk bubble in sentoU.
usage: shots_oldwoman.py TAG [INDEX]
  TAG is 'before' or 'after'. INDEX defaults to FFD_INDEX / this worktree.
"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import h

async def main():
    tag = sys.argv[1] if len(sys.argv) > 1 else 'after'
    index = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('FFD_INDEX', '/workspace/fff-testenv/out/v6568/oldwoman/index.html')
    out = os.environ.get('OUT', '/workspace/fff-testenv/out/v6568/review_oldwoman')
    async with h.Game(index=index, out=out) as g:
        await g.boot_ch2()
        went = await g.go_sentoU()
        info = await g.inspect()
        # a second camera settle
        await g.ev("""(function(){
          var t=(W.ints||[]).find(function(s){return s&&s.el&&s.el.dataset&&s.el.dataset.npc==='nq_tome';});
          if(t && typeof g38CamAt==='function') g38CamAt(t.x, t.y-80);
          else if(t && W.cam){ W.cam.x=t.x-195; W.cam.y=t.y-80-320; }
          if(typeof tagsFrame==='function') tagsFrame();
          return t?[t.x,t.y]:null;
        })()""")
        await g.wait(500)
        info2 = await g.inspect()
        path = await g.shot(tag + '_tome_place')
        print('shot', path)
        print('went', went)
        print('info', info2 or info)
        # wider kitchen: back nook + living room
        await g.ev("""(function(){
          if(typeof g38CamAt==='function') g38CamAt(1700, 1080);
          else if(W.cam){ W.cam.x=1700-195; W.cam.y=1080-422; }
          if(typeof tagsFrame==='function') tagsFrame();
          return 1;
        })()""")
        await g.wait(400)
        path2 = await g.shot(tag + '_tome_wide')
        print('shot', path2)
        # guards still: put the door pair back and look from the west entrance
        await g.ev("""(function(){
          var st=c2S(); st.f=st.f||{}; st.f.nq_u_0=0; st.f.nq_u_1=0;
          try{ if(typeof wingPop==='function') wingPop('sentoU');
               else if(NQ && NQ.wingPop) NQ.wingPop('sentoU'); }catch(e){ return {err:String(e&&e.message||e)}; }
          if(W.ryo){ W.ryo.x=1280; W.ryo.y=1160; try{place(W.ryo,0);}catch(e){} }
          if(W.aoi){ W.aoi.x=1240; W.aoi.y=1180; try{place(W.aoi,0);}catch(e){} }
          if(typeof g38CamAt==='function') g38CamAt(1600, 1120);
          else if(W.cam){ W.cam.x=1600-195; W.cam.y=1120-422; }
          try{ if(typeof tagsBuild==='function'){ W.tagSig=''; tagsBuild(); } }catch(e){}
          if(typeof tagsFrame==='function') tagsFrame();
          var gs=(W.ints||[]).filter(function(s){return s&&s.nqGd&&!s.gone;}).map(function(s){return[s.nqGd,s.x,s.y];});
          var t=(W.ints||[]).find(function(s){return s&&s.nqTome;});
          return {guards:gs, tome:t?[t.x,t.y,!!t.nqSit]:null, noren:!!document.getElementById('nq_tome_noren')};
        })()""")
        await g.wait(500)
        path3 = await g.shot(tag + '_tome_guards')
        print('shot', path3)
        info3 = await g.inspect()
        print('guards-info', {k: (info3 or {}).get(k) for k in ('tome','guards','noren','spot')})
        if g.errs:
            print('errs', g.errs[:8])

if __name__ == '__main__':
    asyncio.run(main())
