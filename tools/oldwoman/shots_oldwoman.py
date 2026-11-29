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
    index = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('FFD_INDEX', '/workspace/v6568/oldwoman/index.html')
    out = os.environ.get('OUT', '/workspace/v6568/review_oldwoman')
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
        path = await g.shot(tag + '_tome')
        print('shot', path)
        print('went', went)
        print('info', info2 or info)
        if g.errs:
            print('errs', g.errs[:8])

if __name__ == '__main__':
    asyncio.run(main())
