#!/workspace/pwenv/bin/python3
"""Reload (or Continue) during the Flip cutscene: the saved 'cut' state resumes cinematic 2 (no spokesman, Flip walks on, card, release)."""
import asyncio, json, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'corners'))
import h

async def ok(n, c, d=None):
    print('PASS' if c else 'FAIL', n, '' if d is None else json.dumps(d, default=str)[:300])
    if not c: raise AssertionError(n)

async def main():
    out = Path(os.environ.get('SHOTDIR', '/workspace/fff-testenv/out/v6568/alleyjoin_run/resume')); out.mkdir(parents=True, exist_ok=True)
    async with h.Game(out=str(out), index=os.environ.get('FFD_INDEX')) as g:
        await g.boot(); await g.gym_exit(); await g.go_xy(1790, 2165)
        await g.ev("""(function(){var e=c2S().e; e.run_fac='arc'; e.n13='cut'; e.n13b='X2'; e.n13r='bat'; e.g38win_X2=1; delete e.lockAsk; save(); try{c2Pop();}catch(x){} return 1;})()""")
        done = None
        for i in range(200):
            st = await g.ev("({n13:c2S().e.n13,cut:!!W.cut,dlg:!!W.dlg,intro:!!document.getElementById('wintro'),go:!!W.n13cutGo})")
            if st.get('n13') == 'meet': done = st; break
            await g.ev("""(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /^(OK|Next)/.test((x.textContent||'').trim())&&x.offsetParent!==null;})[0]; if(b) b.click(); var i=document.querySelector('#wintro .iskip'); return 1;})()""")
            await g.wait(400)
        await ok('resume reached meet (cinematic 2 played from the saved state)', bool(done), done)
        await g.wait(1200)
        f = await g.ev("({cut:!!W.cut,dlg:!!W.dlg,cutRun:!!W.cutRun,bars:document.getElementById('wcinb').classList.contains('on'),skip:!!document.getElementById('nalleyskip'),intro:!!document.getElementById('wintro'),wfade:!!document.getElementById('wfade'),cutGo:!!W.n13cutGo,man:document.querySelectorAll('.nalley').length,card:SAVE.icard&&SAVE.icard.n13flip||0})")
        await ok('released cleanly', not (f['cut'] or f['dlg'] or f['cutRun'] or f['bars'] or f['skip'] or f['intro'] or f['wfade'] or f['cutGo'] or f['man']), f)
        await ok('no page errors', not g.errs, g.errs[:3])
    print('t_resume ALL PASS')
asyncio.run(main())
